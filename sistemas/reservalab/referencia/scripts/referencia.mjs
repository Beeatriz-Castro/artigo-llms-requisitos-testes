// Roda o Stryker com a suíte de referência e mostra os mutantes não detectados.
// Use sempre que alterar a implementação de referência:
//  - mutante não detectado que muda o comportamento => falta teste na suíte de referência;
//  - mutante que não muda nada observável => registre em mutantes-equivalentes.json.
// Mostra também quantos mutantes ficaram em cada requisito (veja npm run mapa).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { calcularEscore, carregarEquivalentes, carregarTriviais } from "./mutacao.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const relatorio = path.join(raiz, "reports", "mutation");
const ambiente = { ...process.env };
delete ambiente.PASTA_TESTES;

fs.rmSync(relatorio, { recursive: true, force: true });
const r = spawnSync("npx", ["stryker", "run"], {
  cwd: raiz,
  env: ambiente,
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (r.status !== 0) process.exit(r.status ?? 1);

const escore = calcularEscore(
  JSON.parse(fs.readFileSync(path.join(relatorio, "mutation.json"), "utf8")),
  carregarEquivalentes(raiz),
  carregarTriviais(raiz),
);
const pct = (v) => (v === null ? "-" : `${(v * 100).toFixed(1)}%`);
console.log("\n=== Suíte de referência ===");
console.log(`Mutantes considerados: ${escore.considerados} | equivalentes descontados: ${escore.equivalentes}`);
console.log(`Escore de mutação (sem equivalentes): ${pct(escore.escore)}`);
console.log(`Escore só das regras da entrevista (sem os "fora da entrevista"): ${pct(escore.escoreEntrevista)}`);
console.log(`Cobertura de requisitos: ${escore.requisitosCobertos.length} de ${escore.requisitos.length} (${pct(escore.cobertura)})`);
if (escore.semTriviais) console.log("ATENÇÃO: falta mutantes-triviais.json. Rode npm run triviais.");
console.log("\nMutantes por requisito (não triviais = só um teste da regra mata):");
for (const [rotulo, n] of Object.entries(escore.porRequisito)) {
  const nome = rotulo === "GERAL" ? "geral" : rotulo === "FORA" ? "fora da entrevista" : rotulo;
  console.log(
    `  ${nome.padEnd(19)} ${String(n.considerados).padStart(4)} mutantes (${String(n.nao_triviais).padStart(3)} não triviais), ${n.mortos} mortos`,
  );
}
const semMutantes = escore.requisitos.filter((rf) => escore.porRequisito[rf].nao_triviais === 0);
if (semMutantes.length) {
  console.log(`ATENÇÃO: requisitos sem mutante não trivial: ${semMutantes.join(", ")}. Confira as marcações.`);
}

if (escore.naoDetectados.length === 0) {
  console.log("\nNenhum mutante não detectado além dos equivalentes. Tudo certo.");
} else {
  console.log("\nMutantes não detectados (decida: novo teste de referência ou equivalente):");
  for (const m of escore.naoDetectados) console.log(" -", JSON.stringify(m));
}
