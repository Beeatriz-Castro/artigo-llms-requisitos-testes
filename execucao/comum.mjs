// Funções usadas tanto pela execução por API (executar.mjs) quanto pela manual (manual.mjs).
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { raiz } from "./prompts.mjs";

// Data e hora locais com fuso, por exemplo 2026-12-01T14:03:22-03:00.
export function agoraISO(d = new Date()) {
  const minutos = -d.getTimezoneOffset();
  const dois = (n) => String(Math.floor(Math.abs(n))).padStart(2, "0");
  const local = new Date(d.getTime() + minutos * 60000).toISOString().slice(0, 19);
  return `${local}${minutos >= 0 ? "+" : "-"}${dois(minutos / 60)}:${dois(minutos % 60)}`;
}

export const sha256 = (texto) => crypto.createHash("sha256").update(texto, "utf8").digest("hex");

export function git(...args) {
  try {
    return execFileSync("git", args, { cwd: raiz, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/** Commit atual e se os prompts ou a configuração têm mudanças sem commit. */
export function estadoDoRepositorio() {
  return {
    commit: git("rev-parse", "HEAD"),
    alteracoesSemCommit: Boolean(git("status", "--porcelain", "--", "prompts", "execucao/config.json")),
  };
}

/**
 * Tira o arquivo de testes da resposta. Regra fixa (registrada em meta.json):
 * - um bloco ```...```: usa o bloco;
 * - vários blocos e a resposta já começa pelo código (sem texto antes): é o arquivo partido em
 *   pedaços pela cópia do site (aconteceu no Gemini); usa a resposta inteira sem as linhas ```;
 * - vários blocos depois de um texto: usa o maior e avisa para conferir;
 * - bloco sem fechamento (resposta cortada): remove só as linhas de ```;
 * - sem blocos: usa a resposta inteira.
 */
export function extrairCodigo(texto) {
  const blocos = [...texto.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]);
  if (blocos.length === 1) return { codigo: blocos[0].trimEnd() + "\n", descricao: "bloco de código" };
  const primeiraLinha = texto.split(/\r?\n/).find((l) => l.trim()) ?? "";
  if (blocos.length > 1 && /^\s*(\/\/|import\b)/.test(primeiraLinha)) {
    const codigo = texto.split(/\r?\n/).filter((l) => !/^\s*```/.test(l)).join("\n").trim();
    return { codigo: codigo + "\n", descricao: `código partido em ${blocos.length} blocos pela cópia: marcas \`\`\` removidas` };
  }
  if (blocos.length > 1) {
    const maior = blocos.reduce((a, b) => (b.length > a.length ? b : a));
    return { codigo: maior.trimEnd() + "\n", descricao: `maior de ${blocos.length} blocos de código (conferir)` };
  }
  if (texto.includes("```")) {
    const codigo = texto.split(/\r?\n/).filter((l) => !/^\s*```/.test(l)).join("\n").trim();
    return { codigo: codigo + "\n", descricao: "bloco sem fechamento: marcas ``` removidas (conferir)" };
  }
  return { codigo: texto.trim() + "\n", descricao: "resposta inteira (sem bloco de código)" };
}
