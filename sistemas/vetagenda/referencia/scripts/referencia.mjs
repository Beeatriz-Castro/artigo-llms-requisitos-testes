// Roda o Stryker com a suíte de referência e mostra os mutantes não detectados.
// Use sempre que alterar a implementação de referência:
//  - mutante não detectado que muda o comportamento => falta teste na suíte de referência;
//  - mutante que não muda nada observável => registre em mutantes-equivalentes.json.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { calcularEscore, carregarEquivalentes } from "./mutacao.mjs";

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
);
console.log("\n=== Suíte de referência ===");
console.log(`Mutantes considerados: ${escore.considerados} | equivalentes descontados: ${escore.equivalentes}`);
console.log(`Escore de mutação (sem equivalentes): ${(escore.escore * 100).toFixed(1)}%`);
if (escore.naoDetectados.length === 0) {
  console.log("Nenhum mutante não detectado além dos equivalentes. Tudo certo.");
} else {
  console.log("Mutantes não detectados (decida: novo teste de referência ou equivalente):");
  for (const m of escore.naoDetectados) console.log(" -", JSON.stringify(m));
}
