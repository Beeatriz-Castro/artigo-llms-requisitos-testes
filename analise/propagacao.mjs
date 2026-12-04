// Taxa de propagação (QP3): junta a correção manual dos requisitos do caminho A com a cobertura
// de requisitos dos testes (caminhos A e B).
//
// Uso (na raiz do repositório), depois de corrigir os requisitos e avaliar os testes:
//   node analise/propagacao.mjs                         usa o avaliador que corrigiu mais documentos
//   node analise/propagacao.mjs --avaliador "Maria Beatriz"
//   node analise/propagacao.mjs --sistema piloto        só o piloto (padrão: todos, menos o piloto)
//
// Definições (artigo, seção de métricas):
// - Um requisito funcional tem DEFEITO no caminho A quando foi omitido (pontuação 0) ou
//   registrado de forma incorreta (incorreto = 1).
// - O defeito SE PROPAGA quando nenhum mutante não trivial daquele requisito é morto pelos testes
//   da mesma execução do caminho A (coberto_A = 0).
// - TP = requisitos com defeito que se propagaram / requisitos com defeito.
// - Para separar a propagação da dificuldade do próprio modelo em testar a regra, cada linha traz
//   a cobertura do mesmo requisito no caminho B (mesmo modelo e sistema), nas repetições avaliadas.
//
// Entradas:
//   avaliacao/requisitos/chave-anonimizacao.csv      código anônimo -> LLM, sistema, repetição
//   avaliacao/requisitos/correcao-<sistema>.csv      correção manual (pontuação, incorreto)
//   sistemas/<sistema>/referencia/resultados/requisitos.csv   cobertura por execução e requisito
// Saídas, em analise/resultados/:
//   propagacao.csv           uma linha por documento do caminho A e requisito funcional
//   propagacao-execucoes.csv uma linha por documento: defeitos, propagados e TP
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { escreverCsv, lerCsv } from "../avaliacao/csv.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pastaRequisitos = path.join(raiz, "avaliacao", "requisitos");
const pastaSaida = path.join(raiz, "analise", "resultados");

function parar(mensagem) {
  console.error(`Erro: ${mensagem}`);
  process.exit(1);
}

let avaliadorPedido = null;
let sistemasPedidos = null;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--avaliador" && args[i + 1]) avaliadorPedido = args[++i];
  else if (args[i] === "--sistema" && args[i + 1]) sistemasPedidos = args[++i].split(",").map((s) => s.trim());
  else parar(`opção desconhecida: ${args[i]}`);
}
const sistemaEscolhido = (s) => (sistemasPedidos ? sistemasPedidos.includes(s) : s !== "piloto");

// 1) Chave e correções.
const arquivoChave = path.join(pastaRequisitos, "chave-anonimizacao.csv");
if (!fs.existsSync(arquivoChave))
  parar(
    "falta avaliacao/requisitos/chave-anonimizacao.csv. Peça a chave a quem a guarda e coloque-a nessa pasta " +
      "(só depois que as correções estiverem prontas; veja avaliacao/LEIA-ME.md).",
  );
const chave = new Map(lerCsv(arquivoChave).map((c) => [c.codigo_anonimo, c]));

const correcoes = fs
  .readdirSync(pastaRequisitos)
  .filter((a) => /^correcao-.+\.csv$/.test(a))
  .flatMap((a) => lerCsv(path.join(pastaRequisitos, a)))
  .filter((l) => /^RF\d{2}$/.test(l.item) && sistemaEscolhido(l.sistema));

// Avaliador principal: o pedido, ou o que corrigiu mais documentos.
const docsPorAvaliador = {};
for (const l of correcoes) {
  if (!l.avaliador) continue;
  (docsPorAvaliador[l.avaliador] ??= new Set()).add(l.codigo_anonimo);
}
const avaliador =
  avaliadorPedido ??
  Object.entries(docsPorAvaliador).sort((a, b) => b[1].size - a[1].size)[0]?.[0];
if (!avaliador) parar("nenhuma correção preenchida (coluna avaliador vazia em todos os correcao-*.csv).");
if (!docsPorAvaliador[avaliador]) parar(`nenhuma correção do avaliador "${avaliador}".`);

// 2) Cobertura por execução e requisito, de todos os sistemas avaliados.
const cobertura = new Map(); // "sistema|execucao|RF" -> { coberto, situacao }
for (const sistema of fs.readdirSync(path.join(raiz, "sistemas"))) {
  const arquivo = path.join(raiz, "sistemas", sistema, "referencia", "resultados", "requisitos.csv");
  if (!fs.existsSync(arquivo) || !sistemaEscolhido(sistema)) continue;
  for (const l of lerCsv(arquivo)) cobertura.set(`${sistema}|${l.execucao}|${l.requisito}`, l);
}

// Não compila ou erro: sem cobertura medida; conta como não coberto (artigo), com a situação anotada.
function cobertoNa(sistema, execucao, requisito) {
  const l = cobertura.get(`${sistema}|${execucao}|${requisito}`);
  if (!l) return null;
  return { coberto: l.coberto === "1" ? 1 : 0, situacao: l.situacao };
}

function coberturaNoCaminhoB(sistema, llm, requisito) {
  const valores = [];
  for (const [k, l] of cobertura) {
    const [s, execucao, rf] = k.split("|");
    if (s === sistema && rf === requisito && new RegExp(`^${llm}-B-r\\d+$`).test(execucao)) {
      valores.push(l.coberto === "1" ? 1 : 0);
    }
  }
  return { proporcao: valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : null, n: valores.length };
}

// 3) Uma linha por documento e requisito.
const linhas = [];
const avisos = new Set();
for (const l of correcoes.filter((c) => c.avaliador === avaliador)) {
  const doc = chave.get(l.codigo_anonimo);
  if (!doc) {
    avisos.add(`código ${l.codigo_anonimo} não está na chave.`);
    continue;
  }
  if (l.pontuacao_0a2 === "" || !/^[012]$/.test(l.pontuacao_0a2)) {
    avisos.add(`${l.codigo_anonimo} ${l.item}: pontuação vazia ou inválida (linha ignorada).`);
    continue;
  }
  const pontuacao = Number(l.pontuacao_0a2);
  const incorreto = l.incorreto_0ou1 === "1" ? 1 : 0;
  const defeito = pontuacao === 0 ? "omitido" : incorreto ? "incorreto" : "nenhum";
  const execucaoA = `${doc.llm}-A-r${doc.repeticao}`;
  const a = cobertoNa(doc.sistema, execucaoA, l.item);
  if (!a) avisos.add(`${doc.sistema} ${execucaoA}: testes ainda não avaliados (rode preparar-avaliacao e avaliar-todos).`);
  const b = coberturaNoCaminhoB(doc.sistema, doc.llm, l.item);
  linhas.push({
    llm: doc.llm,
    sistema: doc.sistema,
    repeticao: doc.repeticao,
    codigo_anonimo: l.codigo_anonimo,
    requisito: l.item,
    pontuacao,
    incorreto,
    defeito,
    coberto_A: a ? a.coberto : "",
    situacao_A: a ? a.situacao : "não avaliado",
    cobertura_B: b.proporcao === null ? "" : Number(b.proporcao.toFixed(4)),
    repeticoes_B: b.n,
    propagou: defeito === "nenhum" || !a ? "" : a.coberto === 0 ? 1 : 0,
  });
}
linhas.sort((x, y) =>
  `${x.llm}|${x.sistema}|${x.repeticao.padStart(3, "0")}|${x.requisito}`.localeCompare(
    `${y.llm}|${y.sistema}|${y.repeticao.padStart(3, "0")}|${y.requisito}`,
  ),
);

// 4) Uma linha por documento (execução do caminho A).
const porDocumento = new Map();
for (const l of linhas) {
  const k = `${l.llm}|${l.sistema}|${l.repeticao}`;
  const d = porDocumento.get(k) ?? {
    llm: l.llm, sistema: l.sistema, repeticao: l.repeticao, codigo_anonimo: l.codigo_anonimo,
    requisitos_corrigidos: 0, com_defeito: 0, omitidos: 0, incorretos: 0, propagados: 0, taxa_propagacao: "",
  };
  d.requisitos_corrigidos++;
  if (l.defeito !== "nenhum" && l.propagou !== "") {
    d.com_defeito++;
    if (l.defeito === "omitido") d.omitidos++;
    else d.incorretos++;
    d.propagados += l.propagou;
  }
  porDocumento.set(k, d);
}
for (const d of porDocumento.values()) {
  d.taxa_propagacao = d.com_defeito ? Number((d.propagados / d.com_defeito).toFixed(4)) : "";
}

fs.mkdirSync(pastaSaida, { recursive: true });
escreverCsv(
  path.join(pastaSaida, "propagacao.csv"),
  ["llm", "sistema", "repeticao", "codigo_anonimo", "requisito", "pontuacao", "incorreto", "defeito",
    "coberto_A", "situacao_A", "cobertura_B", "repeticoes_B", "propagou"],
  linhas,
);
escreverCsv(
  path.join(pastaSaida, "propagacao-execucoes.csv"),
  ["llm", "sistema", "repeticao", "codigo_anonimo", "requisitos_corrigidos", "com_defeito", "omitidos",
    "incorretos", "propagados", "taxa_propagacao"],
  [...porDocumento.values()],
);

// 5) Resumo na tela, por LLM.
console.log(`Avaliador usado: ${avaliador} · ${porDocumento.size} documento(s) do caminho A\n`);
const porLlm = {};
for (const l of linhas) {
  if (l.defeito === "nenhum" || l.propagou === "") continue;
  const s = (porLlm[l.llm] ??= { defeitos: 0, propagados: 0, propagadosBCobre: 0 });
  s.defeitos++;
  if (l.propagou === 1) {
    s.propagados++;
    if (l.cobertura_B !== "" && l.cobertura_B > 0) s.propagadosBCobre++;
  }
}
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : "-");
for (const [llm, s] of Object.entries(porLlm).sort()) {
  console.log(
    `${llm.padEnd(9)} requisitos com defeito: ${String(s.defeitos).padStart(3)} · propagados: ${String(s.propagados).padStart(3)} ` +
      `(TP ${pct(s.propagados, s.defeitos)}) · dos propagados, o mesmo modelo testa a regra no caminho B: ${s.propagadosBCobre}`,
  );
}
if (!Object.keys(porLlm).length) console.log("Nenhum requisito com defeito encontrado (ou testes ainda não avaliados).");
for (const a of avisos) console.log(`aviso: ${a}`);
console.log("\nArquivos: analise/resultados/propagacao.csv e analise/resultados/propagacao-execucoes.csv");
