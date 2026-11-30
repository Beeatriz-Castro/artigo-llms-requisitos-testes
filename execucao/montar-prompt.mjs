// Monta um prompt pronto para colar no chat de uma LLM (uso manual, sem API).
// O resultado vai para execucao/prompt-pronto.txt.
//
// Uso (na raiz do repositório):
//   node execucao/montar-prompt.mjs <sistema> R
//       prompt de requisitos (caminho A, conversa 1), com a entrevista
//   node execucao/montar-prompt.mjs <sistema> T-B
//       prompt de testes do caminho B, com os requisitos de referência
//   node execucao/montar-prompt.mjs <sistema> T-A <arquivo-de-requisitos-da-llm>
//       prompt de testes do caminho A (conversa 2), com os requisitos que a LLM escreveu
//
// Para a execução pelas APIs, use executar.mjs (veja execucao/LEIA-ME.md).
import fs from "node:fs";
import path from "node:path";
import {
  ErroPrompt,
  conferirRequisitosDaLLM,
  promptRequisitos,
  promptTestes,
  raiz,
  requisitosReferencia,
} from "./prompts.mjs";

const saida = path.join(raiz, "execucao", "prompt-pronto.txt");
const [sistema, tipo, arquivoRequisitos] = process.argv.slice(2);

try {
  let prompt;
  if (tipo === "R") {
    prompt = promptRequisitos(sistema);
  } else if (tipo === "T-B") {
    prompt = promptTestes(sistema, requisitosReferencia(sistema));
  } else if (tipo === "T-A") {
    if (!arquivoRequisitos) throw new ErroPrompt("no caminho A, informe o arquivo de requisitos escrito pela LLM.");
    const requisitos = conferirRequisitosDaLLM(path.resolve(process.cwd(), arquivoRequisitos));
    prompt = promptTestes(sistema, requisitos);
  } else {
    throw new ErroPrompt(tipo ? `tipo "${tipo}" desconhecido.` : "faltou o sistema ou o tipo de prompt.");
  }
  fs.writeFileSync(saida, prompt + "\n", "utf8");
  console.log(`Prompt pronto em ${path.relative(raiz, saida)} (${prompt.length} caracteres).`);
  console.log("Abra o arquivo, copie tudo (Ctrl+A, Ctrl+C) e cole numa conversa NOVA da LLM.");
} catch (erro) {
  if (!(erro instanceof ErroPrompt)) throw erro;
  console.error(`Erro: ${erro.message}`);
  console.error("Uso: node execucao/montar-prompt.mjs <sistema> R | T-B | T-A <requisitos.md>");
  process.exit(1);
}
