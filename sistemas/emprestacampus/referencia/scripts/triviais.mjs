// Identifica os mutantes "triviais": os que a suíte mínima de uso normal (testes-base/) já mata.
// Eles quebram qualquer uso do sistema (por exemplo, uma regra que passa a recusar tudo), então
// matá-los não mostra que uma regra específica foi testada. A cobertura de requisitos conta só
// os mutantes NÃO triviais. O escore de mutação continua usando todos.
//
// Rode uma vez por sistema, depois que a implementação de referência estiver pronta
// (e de novo se ela mudar): npm run triviais. O resultado vai para mutantes-triviais.json.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { criarRotulador } from "./mapa-requisitos.mjs";
import { carregarEquivalentes, estaNaLista } from "./mutacao.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const relatorio = path.join(raiz, "reports", "mutation");

fs.rmSync(relatorio, { recursive: true, force: true });
const r = spawnSync("npx", ["stryker", "run"], {
  cwd: raiz,
  env: { ...process.env, PASTA_TESTES: "testes-base" },
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (r.status !== 0) process.exit(r.status ?? 1);

const dados = JSON.parse(fs.readFileSync(path.join(relatorio, "mutation.json"), "utf8"));
const equivalentes = carregarEquivalentes(raiz);
const triviais = [];
const contagem = {};
for (const [arquivo, conteudo] of Object.entries(dados.files)) {
  const rotulador = criarRotulador(conteudo.source, arquivo);
  for (const m of conteudo.mutants) {
    if (m.status === "Ignored" || estaNaLista(arquivo, m, equivalentes)) continue;
    const requisito = rotulador.rotular(m.location.start.line, m.location.start.column);
    contagem[requisito] ??= { total: 0, triviais: 0 };
    contagem[requisito].total++;
    if (m.status !== "Killed" && m.status !== "Timeout") continue;
    contagem[requisito].triviais++;
    triviais.push({
      arquivo,
      requisito,
      mutador: m.mutatorName,
      linha: m.location.start.line,
      coluna: m.location.start.column,
      substituicao: m.replacement,
    });
  }
}
fs.writeFileSync(path.join(raiz, "mutantes-triviais.json"), JSON.stringify(triviais, null, 2) + "\n");
fs.rmSync(relatorio, { recursive: true, force: true }); // não confundir com o relatório da suíte de referência

console.log(`\n${triviais.length} mutantes triviais gravados em mutantes-triviais.json.`);
console.log("Por requisito (triviais / total, sem equivalentes):");
for (const [requisito, n] of Object.entries(contagem).sort()) {
  const aviso = /^RF/.test(requisito) && n.triviais === n.total ? "  <- ATENÇÃO: nenhum mutante não trivial" : "";
  console.log(`  ${requisito.padEnd(6)} ${String(n.triviais).padStart(3)} / ${n.total}${aviso}`);
}
