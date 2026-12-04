// Prepara a correção manual dos requisitos do caminho A, sem que o avaliador saiba qual LLM
// escreveu cada documento.
//
// Uso (na raiz do repositório):
//   node avaliacao/anonimizar.mjs                      todos os sistemas, menos o piloto
//   node avaliacao/anonimizar.mjs --sistema piloto     só o piloto (para treinar a correção)
//
// Para cada saidas/<llm>/<sistema>/A-r<n>/requisitos.md completo:
//   - sorteia um código (ex.: K7QF) e copia o documento para
//     avaliacao/requisitos/documentos/<sistema>/<código>.md, trocando nomes de modelos por [modelo];
//   - acrescenta as linhas desse documento em avaliacao/requisitos/correcao-<sistema>.csv,
//     uma por item do gabarito (RF, RNF, AMB), para o avaliador preencher;
//   - guarda a ligação código -> LLM em avaliacao/requisitos/chave-anonimizacao.csv.
// Rodar de novo só acrescenta os documentos novos: códigos e notas já preenchidas não mudam.
//
//   --amostra 0.25   sorteia 25% dos documentos de cada sistema (pelo menos um de cada LLM) para o
//                    segundo avaliador e cria avaliacao/requisitos/correcao-<sistema>-avaliador2.csv.
//                    O sorteio usa a chave, por isso é feito aqui, sem ninguém precisar abri-la.
//
// A chave fica no .gitignore: ela NÃO vai para o GitHub até a análise (veja avaliacao/LEIA-ME.md).
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { escreverCsv, lerCsv } from "./csv.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pastaRequisitos = path.join(raiz, "avaliacao", "requisitos");
const arquivoChave = path.join(pastaRequisitos, "chave-anonimizacao.csv");
const COLUNAS_CHAVE = ["codigo_anonimo", "llm", "sistema", "repeticao", "origem", "nomes_trocados"];
const COLUNAS_CORRECAO = [
  "codigo_anonimo", "sistema", "avaliador", "item", "tipo",
  "pontuacao_0a2", "incorreto_0ou1", "sinalizou_ambiguidade_0ou1", "observacoes",
];
const NOMES_DE_MODELOS = /\b(Claude|Anthropic|ChatGPT|GPT[-\w.]*|OpenAI|Gemini|DeepSeek)\b/gi;
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem I, O, 0 e 1, que se confundem

function parar(mensagem) {
  console.error(`Erro: ${mensagem}`);
  process.exit(1);
}

let sistemasPedidos = null;
let fracaoAmostra = null;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--sistema" && args[i + 1]) sistemasPedidos = args[++i].split(",").map((s) => s.trim());
  else if (args[i] === "--amostra" && args[i + 1]) {
    fracaoAmostra = Number(args[++i]);
    if (!(fracaoAmostra > 0 && fracaoAmostra <= 1)) parar("--amostra precisa ser um número entre 0 e 1 (ex.: 0.25).");
  } else parar(`opção desconhecida: ${args[i]}. Uso: node avaliacao/anonimizar.mjs [--sistema nome1,nome2] [--amostra 0.25]`);
}

// Itens do gabarito: RF, RNF e AMB, em ordem.
function itensDoGabarito(sistema) {
  const arquivo = path.join(raiz, "sistemas", sistema, "materiais", "gabarito.md");
  if (!fs.existsSync(arquivo)) parar(`não achei ${path.relative(raiz, arquivo)}.`);
  const texto = fs.readFileSync(arquivo, "utf8");
  const itens = new Set();
  for (const m of texto.matchAll(/(?:^###\s+|^\|\s*)((?:RF|RNF|AMB)\d{2})\b/gm)) itens.add(m[1]);
  const ordem = { RF: 0, RNF: 1, AMB: 2 };
  return [...itens].sort((a, b) => {
    const [, ta, na] = a.match(/^([A-Z]+)(\d+)$/);
    const [, tb, nb] = b.match(/^([A-Z]+)(\d+)$/);
    return ordem[ta] - ordem[tb] || Number(na) - Number(nb);
  });
}

function linhasDeCorrecao(codigo, sistema) {
  const linhas = itensDoGabarito(sistema).map((item) => {
    const tipo = item.replace(/\d+$/, "");
    const ehAmbiguidade = tipo === "AMB";
    return {
      codigo_anonimo: codigo,
      sistema,
      avaliador: "",
      item,
      tipo,
      pontuacao_0a2: ehAmbiguidade ? "n/a" : "",
      incorreto_0ou1: ehAmbiguidade ? "n/a" : "",
      sinalizou_ambiguidade_0ou1: ehAmbiguidade ? "" : "n/a",
      observacoes: "",
    };
  });
  linhas.push({
    codigo_anonimo: codigo, sistema, avaliador: "", item: "INV01", tipo: "Invencao",
    pontuacao_0a2: "n/a", incorreto_0ou1: "n/a", sinalizou_ambiguidade_0ou1: "n/a",
    observacoes: "descreva cada regra inventada numa linha INVnn (copie esta linha)",
  });
  return linhas;
}

// Documentos completos do caminho A.
const pastaSaidas = path.join(raiz, "saidas");
const documentos = [];
for (const llm of fs.existsSync(pastaSaidas) ? fs.readdirSync(pastaSaidas) : []) {
  const pastaLlm = path.join(pastaSaidas, llm);
  if (!fs.statSync(pastaLlm).isDirectory()) continue;
  for (const sistema of fs.readdirSync(pastaLlm)) {
    if (sistemasPedidos ? !sistemasPedidos.includes(sistema) : sistema === "piloto") continue;
    const pastaSistema = path.join(pastaLlm, sistema);
    if (!fs.statSync(pastaSistema).isDirectory()) continue;
    for (const rodada of fs.readdirSync(pastaSistema)) {
      const m = rodada.match(/^A-r(\d+)$/);
      const meta = path.join(pastaSistema, rodada, "meta.json");
      const requisitos = path.join(pastaSistema, rodada, "requisitos.md");
      if (!m || !fs.existsSync(meta) || !fs.existsSync(requisitos)) continue;
      if (!JSON.parse(fs.readFileSync(meta, "utf8")).etapas?.requisitos) continue;
      documentos.push({ llm, sistema, repeticao: m[1], origem: path.relative(raiz, requisitos) });
    }
  }
}

// Proteção: se já existem documentos anonimizados mas a chave não está aqui (ela não vai para o
// GitHub), rodar de novo daria códigos novos a tudo e estragaria a correção. Então para.
const pastaDocumentos = path.join(pastaRequisitos, "documentos");
const jaAnonimizou =
  fs.existsSync(pastaDocumentos) &&
  fs.readdirSync(pastaDocumentos).some((s) => {
    const p = path.join(pastaDocumentos, s);
    return fs.statSync(p).isDirectory() && fs.readdirSync(p).some((a) => a.endsWith(".md"));
  });
if (jaAnonimizou && !fs.existsSync(arquivoChave)) {
  parar(
    "os documentos já foram anonimizados, mas a chave (avaliacao/requisitos/chave-anonimizacao.csv) não está aqui.\n" +
      "Ela fica com quem guarda a chave e só volta na análise. Não rode este script sem ela.",
  );
}

const chave = fs.existsSync(arquivoChave) ? lerCsv(arquivoChave) : [];
const jaFeitos = new Set(chave.map((c) => c.origem));
const usados = new Set(chave.map((c) => c.codigo_anonimo));
const novos = documentos.filter((d) => !jaFeitos.has(d.origem));

// Ordem aleatória, para que a sequência dos códigos não revele a LLM.
for (let i = novos.length - 1; i > 0; i--) {
  const j = crypto.randomInt(i + 1);
  [novos[i], novos[j]] = [novos[j], novos[i]];
}

function novoCodigo() {
  for (;;) {
    const codigo = Array.from({ length: 4 }, () => LETRAS[crypto.randomInt(LETRAS.length)]).join("");
    if (!usados.has(codigo)) {
      usados.add(codigo);
      return codigo;
    }
  }
}

const porSistema = {};
for (const doc of novos) {
  const codigo = novoCodigo();
  let trocas = 0;
  const texto = fs.readFileSync(path.join(raiz, doc.origem), "utf8").replace(NOMES_DE_MODELOS, () => {
    trocas++;
    return "[modelo]";
  });
  const pastaDocs = path.join(pastaRequisitos, "documentos", doc.sistema);
  fs.mkdirSync(pastaDocs, { recursive: true });
  fs.writeFileSync(path.join(pastaDocs, `${codigo}.md`), texto, "utf8");
  chave.push({ codigo_anonimo: codigo, ...doc, nomes_trocados: trocas });
  (porSistema[doc.sistema] ??= []).push(codigo);
}

for (const [sistema, codigos] of Object.entries(porSistema)) {
  const arquivo = path.join(pastaRequisitos, `correcao-${sistema}.csv`);
  const existentes = fs.existsSync(arquivo) ? lerCsv(arquivo) : [];
  const novasLinhas = codigos.sort().flatMap((c) => linhasDeCorrecao(c, sistema));
  escreverCsv(arquivo, COLUNAS_CORRECAO, [...existentes, ...novasLinhas]);
  console.log(`${sistema}: ${codigos.length} documento(s) novo(s) em avaliacao/requisitos/documentos/${sistema}/ e linhas em correcao-${sistema}.csv`);
}
escreverCsv(arquivoChave, COLUNAS_CHAVE, chave);

// Amostra do segundo avaliador: por sistema, um documento de cada LLM e o resto ao acaso.
if (fracaoAmostra) {
  const sistemas = [...new Set(chave.map((c) => c.sistema))].filter((s) =>
    sistemasPedidos ? sistemasPedidos.includes(s) : s !== "piloto",
  );
  for (const sistema of sistemas) {
    const arquivo2 = path.join(pastaRequisitos, `correcao-${sistema}-avaliador2.csv`);
    if (fs.existsSync(arquivo2)) {
      console.log(`${sistema}: a amostra do segundo avaliador já existe (correcao-${sistema}-avaliador2.csv); não foi sorteada de novo.`);
      continue;
    }
    const docs = chave.filter((c) => c.sistema === sistema);
    const total = Math.max(1, Math.round(docs.length * fracaoAmostra));
    const embaralhar = (lista) => {
      for (let i = lista.length - 1; i > 0; i--) {
        const j = crypto.randomInt(i + 1);
        [lista[i], lista[j]] = [lista[j], lista[i]];
      }
      return lista;
    };
    const escolhidos = [];
    for (const llm of embaralhar([...new Set(docs.map((d) => d.llm))])) {
      if (escolhidos.length < total) escolhidos.push(embaralhar(docs.filter((d) => d.llm === llm))[0]);
    }
    for (const d of embaralhar(docs.filter((d) => !escolhidos.includes(d)))) {
      if (escolhidos.length < total) escolhidos.push(d);
    }
    const codigos = escolhidos.map((d) => d.codigo_anonimo).sort();
    escreverCsv(arquivo2, COLUNAS_CORRECAO, codigos.flatMap((c) => linhasDeCorrecao(c, sistema)));
    console.log(`${sistema}: ${codigos.length} de ${docs.length} documentos sorteados para o segundo avaliador (correcao-${sistema}-avaliador2.csv)`);
  }
}

if (novos.length === 0) console.log("Nenhum documento novo para anonimizar.");
const comNomes = chave.filter((c) => Number(c.nomes_trocados) > 0 && novos.some((n) => n.origem === c.origem));
if (comNomes.length) console.log(`Em ${comNomes.length} documento(s), nomes de modelos foram trocados por [modelo].`);
console.log("A chave (código -> LLM) está em avaliacao/requisitos/chave-anonimizacao.csv.");
console.log("Ela não vai para o GitHub (.gitignore). Entregue a quem guarda a chave e apague a sua cópia; quem corrige não abre.");
