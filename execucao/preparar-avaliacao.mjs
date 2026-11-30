// Copia os testes gerados pelas LLMs (saidas/<llm>/<sistema>/<rodada>/testes.test.ts)
// para sistemas/<sistema>/referencia/testes-gerados/<llm>-<rodada>/, onde o
// "npm run avaliar-todos" os encontra. Só copia rodadas completas.
//
// Uso (na raiz do repositório): node execucao/preparar-avaliacao.mjs <sistema>
import fs from "node:fs";
import path from "node:path";
import { raiz } from "./prompts.mjs";

const sistema = process.argv[2];
const destinoBase = path.join(raiz, "sistemas", sistema ?? "", "referencia", "testes-gerados");
if (!sistema || !fs.existsSync(destinoBase)) {
  console.error("Uso: node execucao/preparar-avaliacao.mjs <sistema>   (ex.: piloto)");
  process.exit(1);
}

let copiados = 0;
const incompletas = [];
const pastaSaidas = path.join(raiz, "saidas");
for (const llm of fs.existsSync(pastaSaidas) ? fs.readdirSync(pastaSaidas) : []) {
  const pastaSistema = path.join(pastaSaidas, llm, sistema);
  if (!fs.existsSync(pastaSistema)) continue;
  for (const rodada of fs.readdirSync(pastaSistema)) {
    const origem = path.join(pastaSistema, rodada);
    const meta = path.join(origem, "meta.json");
    const testes = path.join(origem, "testes.test.ts");
    if (!fs.existsSync(meta) || !JSON.parse(fs.readFileSync(meta, "utf8")).completa || !fs.existsSync(testes)) {
      incompletas.push(`${llm}/${rodada}`);
      continue;
    }
    const destino = path.join(destinoBase, `${llm}-${rodada}`);
    fs.mkdirSync(destino, { recursive: true });
    fs.copyFileSync(testes, path.join(destino, "testes.test.ts"));
    copiados++;
  }
}

console.log(`${copiados} arquivo(s) de testes copiado(s) para ${path.relative(raiz, destinoBase)}/.`);
if (incompletas.length) console.log(`Rodadas incompletas (não copiadas): ${incompletas.join(", ")}`);
console.log(`Agora: cd sistemas/${sistema}/referencia && npm run avaliar-todos`);
