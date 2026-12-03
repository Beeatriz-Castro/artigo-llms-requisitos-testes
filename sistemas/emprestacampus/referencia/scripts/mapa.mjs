// Mostra a implementação de referência com o requisito de cada linha, para revisão do mapeamento.
// Se já houver um relatório da suíte de referência (npm run referencia), mostra também
// quantos mutantes ficaram em cada requisito.
//
// Uso: npm run mapa
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FORA, GERAL, criarRotulador } from "./mapa-requisitos.mjs";
import { calcularEscore, carregarEquivalentes, carregarTriviais } from "./mutacao.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(fs.readFileSync(path.join(raiz, "stryker.config.json"), "utf8"));

for (const arquivo of config.mutate) {
  const rotulador = criarRotulador(fs.readFileSync(path.join(raiz, arquivo), "utf8"), arquivo);
  console.log(`\n=== ${arquivo} ===`);
  console.log(`Requisitos marcados: ${rotulador.requisitos.join(", ")}\n`);
  for (const l of rotulador.linhas()) {
    const rotulo = l.rotulo === FORA ? "fora" : l.rotulo === GERAL ? "geral" : l.rotulo ?? "";
    console.log(`${rotulo.padEnd(5)} ${String(l.numero).padStart(4)}  ${l.conteudo}`);
  }
}

const relatorio = path.join(raiz, "reports", "mutation", "mutation.json");
if (fs.existsSync(relatorio)) {
  const escore = calcularEscore(
    JSON.parse(fs.readFileSync(relatorio, "utf8")),
    carregarEquivalentes(raiz),
    carregarTriviais(raiz),
  );
  console.log("\nMutantes por requisito (último relatório do Stryker, sem os equivalentes):");
  for (const [rotulo, n] of Object.entries(escore.porRequisito)) {
    console.log(`  ${rotulo.padEnd(6)} ${String(n.considerados).padStart(4)} mutantes (${n.nao_triviais} não triviais)`);
  }
} else {
  console.log("\n(Rode npm run referencia para ver quantos mutantes ficam em cada requisito.)");
}
