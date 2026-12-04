// Aplica de novo a regra de extração (comum.mjs) a todas as respostas de testes salvas em saidas/.
// Só muda o testes.test.ts (e a descrição da extração no meta.json) quando o resultado da regra mudou.
// Uso (na raiz do repositório): node execucao/reextrair.mjs            mostra o que mudaria
//                              node execucao/reextrair.mjs --gravar   grava as mudanças
import fs from "node:fs";
import path from "node:path";
import { extrairCodigo } from "./comum.mjs";
import { raiz } from "./prompts.mjs";

const gravar = process.argv.includes("--gravar");
const base = path.join(raiz, "saidas");
let mudancas = 0;
for (const llm of fs.readdirSync(base)) {
  const pastaLlm = path.join(base, llm);
  if (!fs.statSync(pastaLlm).isDirectory()) continue;
  for (const sistema of fs.readdirSync(pastaLlm)) {
    const pastaSistema = path.join(pastaLlm, sistema);
    if (!fs.statSync(pastaSistema).isDirectory()) continue;
    for (const rodada of fs.readdirSync(pastaSistema)) {
      const pasta = path.join(pastaSistema, rodada);
      const arqResposta = path.join(pasta, "resposta-testes.md");
      const arqTestes = path.join(pasta, "testes.test.ts");
      const arqMeta = path.join(pasta, "meta.json");
      if (!fs.existsSync(arqResposta) || !fs.existsSync(arqTestes) || !fs.existsSync(arqMeta)) continue;
      const meta = JSON.parse(fs.readFileSync(arqMeta, "utf8").replace(/^﻿/, ""));
      if (!meta.etapas?.testes) continue;
      const resposta = fs.readFileSync(arqResposta, "utf8").replace(/\r\n/g, "\n").trim();
      const { codigo, descricao } = extrairCodigo(resposta);
      const atual = fs.readFileSync(arqTestes, "utf8").replace(/\r\n/g, "\n");
      if (atual === codigo) continue;
      mudancas++;
      console.log(`${path.relative(raiz, pasta)}: ${meta.etapas.testes.extracao} -> ${descricao}`);
      if (gravar) {
        fs.writeFileSync(arqTestes, codigo, "utf8");
        meta.etapas.testes.extracao = descricao;
        meta.etapas.testes.reextraido_em = new Date().toISOString();
        fs.writeFileSync(arqMeta, JSON.stringify(meta, null, 2) + "\n", "utf8");
      }
    }
  }
}
console.log(mudancas ? `${mudancas} arquivo(s) ${gravar ? "atualizado(s)" : "mudariam (rode com --gravar)"}.` : "Nada a mudar.");
