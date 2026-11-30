// Monta um prompt pronto para colar no chat de uma LLM, trocando os {{...}} de prompts/
// pelos arquivos do sistema. O resultado vai para execucao/prompt-pronto.txt.
//
// Uso (na raiz do repositório):
//   node execucao/montar-prompt.mjs <sistema> R
//       prompt de requisitos (caminho A, conversa 1), com a entrevista
//   node execucao/montar-prompt.mjs <sistema> T-B
//       prompt de testes do caminho B, com os requisitos de referência
//   node execucao/montar-prompt.mjs <sistema> T-A <arquivo-de-requisitos-da-llm>
//       prompt de testes do caminho A (conversa 2), com os requisitos que a LLM escreveu
//
// Exemplo: node execucao/montar-prompt.mjs piloto T-A saidas/claude/piloto/A-r1/requisitos.md
//
// Só lê a entrevista, a interface e os requisitos. Nunca lê o gabarito nem a pasta referencia/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const saida = path.join(raiz, "execucao", "prompt-pronto.txt");
const [sistema, tipo, arquivoRequisitos] = process.argv.slice(2);

function parar(mensagem) {
  console.error(`Erro: ${mensagem}`);
  console.error("Uso: node execucao/montar-prompt.mjs <sistema> R | T-B | T-A <requisitos.md>");
  process.exit(1);
}

const ler = (arquivo) => fs.readFileSync(arquivo, "utf8").trimEnd();
// Troca o marcador por uma função para que "$" dentro do código não seja interpretado.
const trocar = (texto, marcador, valor) => {
  if (!texto.includes(marcador)) parar(`o marcador ${marcador} não está no prompt.`);
  return texto.replace(marcador, () => valor);
};

// Um único arquivo .ts numa pasta (ignorando o que for excluído).
function unicoArquivo(pasta, filtro) {
  const arquivos = fs.readdirSync(pasta).filter(filtro);
  if (arquivos.length !== 1) parar(`esperava 1 arquivo em ${path.relative(raiz, pasta)}, achei ${arquivos.length}.`);
  return arquivos[0];
}

if (!sistema || !tipo) parar("faltou o sistema ou o tipo de prompt.");
const pastaSistema = path.join(raiz, "sistemas", sistema);
if (!fs.existsSync(pastaSistema)) parar(`o sistema "${sistema}" não existe em sistemas/.`);

let prompt;
if (tipo === "R") {
  prompt = trocar(
    ler(path.join(raiz, "prompts", "P-R.txt")),
    "{{ENTREVISTA}}",
    ler(path.join(pastaSistema, "materiais", "entrevista.md")),
  );
} else if (tipo === "T-A" || tipo === "T-B") {
  const pastaSrc = path.join(pastaSistema, "interface", "src");
  const pastaTestes = path.join(pastaSistema, "interface", "testes");
  const classe = unicoArquivo(pastaSrc, (a) => a.endsWith(".ts") && a !== "tipos.ts");
  const base = unicoArquivo(pastaTestes, (a) => a.endsWith(".test.ts"));
  const interfaceTexto = [
    "// arquivo: src/tipos.ts",
    ler(path.join(pastaSrc, "tipos.ts")),
    "",
    `// arquivo: src/${classe}`,
    ler(path.join(pastaSrc, classe)),
  ].join("\n");
  const baseTexto = `// arquivo: testes/${base}\n${ler(path.join(pastaTestes, base))}`;

  let requisitos;
  if (tipo === "T-B") {
    requisitos = ler(path.join(pastaSistema, "materiais", "requisitos-referencia.md"));
  } else {
    if (!arquivoRequisitos) parar("no caminho A, informe o arquivo de requisitos escrito pela LLM.");
    const caminho = path.resolve(process.cwd(), arquivoRequisitos);
    const proibido = /gabarito|[\\/]referencia[\\/]|requisitos-referencia/i;
    if (proibido.test(caminho)) parar("no caminho A, use os requisitos da LLM, nunca o gabarito ou a referência.");
    if (!fs.existsSync(caminho)) parar(`o arquivo ${arquivoRequisitos} não existe.`);
    requisitos = ler(caminho);
  }

  prompt = ler(path.join(raiz, "prompts", "P-T.txt"));
  prompt = trocar(prompt, "{{INTERFACE}}", interfaceTexto);
  prompt = trocar(prompt, "{{ARQUIVO_BASE}}", baseTexto);
  prompt = trocar(prompt, "{{REQUISITOS}}", requisitos);
} else {
  parar(`tipo "${tipo}" desconhecido.`);
}

if (/\{\{[A-Z_]+\}\}/.test(prompt)) parar("sobrou algum marcador {{...}} sem trocar.");
fs.writeFileSync(saida, prompt + "\n", "utf8");
console.log(`Prompt pronto em ${path.relative(raiz, saida)} (${prompt.length} caracteres).`);
console.log("Abra o arquivo, copie tudo (Ctrl+A, Ctrl+C) e cole numa conversa NOVA da LLM.");
