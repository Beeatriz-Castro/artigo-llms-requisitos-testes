// Monta os prompts trocando os {{...}} de prompts/ pelos arquivos de cada sistema.
// Usado por montar-prompt.mjs (colar no chat) e por executar.mjs (APIs).
// Só lê a entrevista, a interface e os requisitos. Nunca lê o gabarito nem a pasta referencia/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export class ErroPrompt extends Error {}

// Lê um arquivo do sistema; se faltar, explica qual (o sistema provavelmente ainda não está pronto).
function ler(arquivo) {
  if (!fs.existsSync(arquivo)) {
    const relativo = path.relative(raiz, arquivo);
    const sistema = relativo.match(/^sistemas[\\/]([^\\/]+)/)?.[1];
    throw new ErroPrompt(
      sistema
        ? `o sistema "${sistema}" ainda não está pronto: falta ${relativo}. Rode só com os sistemas prontos (por exemplo, --sistema reservalab,vetagenda).`
        : `falta o arquivo ${relativo}.`,
    );
  }
  // \r\n -> \n: no Windows os arquivos ficam com CRLF; assim o prompt é igual em qualquer computador.
  return fs.readFileSync(arquivo, "utf8").replace(/\r\n/g, "\n").trimEnd();
}

// Troca o marcador por uma função para que "$" dentro do código não seja interpretado.
function trocar(texto, marcador, valor) {
  if (!texto.includes(marcador)) throw new ErroPrompt(`o marcador ${marcador} não está no prompt.`);
  return texto.replace(marcador, () => valor);
}

function unicoArquivo(pasta, filtro) {
  const arquivos = fs.existsSync(pasta) ? fs.readdirSync(pasta).filter(filtro) : [];
  if (arquivos.length !== 1) {
    throw new ErroPrompt(`esperava 1 arquivo em ${path.relative(raiz, pasta)}, achei ${arquivos.length}.`);
  }
  return arquivos[0];
}

function pastaDoSistema(sistema) {
  const pasta = path.join(raiz, "sistemas", sistema);
  if (!sistema || !fs.existsSync(pasta)) throw new ErroPrompt(`o sistema "${sistema}" não existe em sistemas/.`);
  return pasta;
}

function semMarcadorSobrando(prompt) {
  if (/\{\{[A-Z_]+\}\}/.test(prompt)) throw new ErroPrompt("sobrou algum marcador {{...}} sem trocar.");
  return prompt;
}

/** Prompt de requisitos (caminho A, conversa 1), com a entrevista do sistema. */
export function promptRequisitos(sistema) {
  const pasta = pastaDoSistema(sistema);
  return semMarcadorSobrando(
    trocar(
      ler(path.join(raiz, "prompts", "P-R.txt")),
      "{{ENTREVISTA}}",
      ler(path.join(pasta, "materiais", "entrevista.md")),
    ),
  );
}

/** Requisitos de referência do sistema (usados no caminho B). */
export function requisitosReferencia(sistema) {
  return ler(path.join(pastaDoSistema(sistema), "materiais", "requisitos-referencia.md"));
}

/** Prompt de testes, com a interface, o arquivo-base e os requisitos informados. */
export function promptTestes(sistema, requisitos) {
  const pasta = pastaDoSistema(sistema);
  const pastaSrc = path.join(pasta, "interface", "src");
  const pastaTestes = path.join(pasta, "interface", "testes");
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

  let prompt = ler(path.join(raiz, "prompts", "P-T.txt"));
  prompt = trocar(prompt, "{{INTERFACE}}", interfaceTexto);
  prompt = trocar(prompt, "{{ARQUIVO_BASE}}", baseTexto);
  prompt = trocar(prompt, "{{REQUISITOS}}", requisitos.trimEnd());
  return semMarcadorSobrando(prompt);
}

/** Garante que, no caminho A, os requisitos vêm da LLM e não do material do grupo. */
export function conferirRequisitosDaLLM(caminhoArquivo) {
  if (/gabarito|[\\/]referencia[\\/]|requisitos-referencia/i.test(caminhoArquivo)) {
    throw new ErroPrompt("no caminho A, use os requisitos da LLM, nunca o gabarito ou a referência.");
  }
  if (!fs.existsSync(caminhoArquivo)) throw new ErroPrompt(`o arquivo ${caminhoArquivo} não existe.`);
  return ler(caminhoArquivo);
}
