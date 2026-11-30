// Leitura e escrita de CSV simples (vírgula, aspas duplas), sem bibliotecas extras.
import fs from "node:fs";

export function lerCsv(arquivo) {
  const texto = fs.readFileSync(arquivo, "utf8").replace(/^﻿/, "");
  const linhas = [];
  let campo = "";
  let linha = [];
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') {
        campo += '"';
        i++;
      } else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ",") {
      linha.push(campo);
      campo = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo);
      linhas.push(linha);
      linha = [];
      campo = "";
    } else campo += c;
  }
  if (campo !== "" || linha.length) {
    linha.push(campo);
    linhas.push(linha);
  }
  const [cabecalho, ...dados] = linhas.filter((l) => l.some((v) => v.trim() !== ""));
  return dados.map((l) => Object.fromEntries(cabecalho.map((c, i) => [c.trim(), (l[i] ?? "").trim()])));
}

function celula(v) {
  const texto = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function escreverCsv(arquivo, colunas, registros) {
  const linhas = registros.map((r) => colunas.map((c) => celula(r[c])).join(","));
  fs.writeFileSync(arquivo, [colunas.join(","), ...linhas].join("\n") + "\n", "utf8");
}
