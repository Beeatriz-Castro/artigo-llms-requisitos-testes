// Funções compartilhadas para ler o relatório do Stryker e calcular o escore de mutação,
// descontando os mutantes equivalentes listados em mutantes-equivalentes.json.
import fs from "node:fs";
import path from "node:path";

export function carregarEquivalentes(raiz) {
  const arquivo = path.join(raiz, "mutantes-equivalentes.json");
  return JSON.parse(fs.readFileSync(arquivo, "utf8"));
}

function ehEquivalente(arquivo, mutante, equivalentes) {
  return equivalentes.some(
    (e) =>
      e.arquivo === arquivo &&
      e.mutador === mutante.mutatorName &&
      e.linha === mutante.location.start.line &&
      e.coluna === mutante.location.start.column &&
      e.substituicao === mutante.replacement,
  );
}

// Escore = (mortos + timeout) / (mortos + timeout + sobreviventes + sem cobertura),
// ignorando mutantes desativados no código ("Ignored"), erros de compilação/execução
// e os equivalentes.
export function calcularEscore(relatorio, equivalentes) {
  const contagem = { mortos: 0, sobreviventes: 0, semCobertura: 0, equivalentes: 0, invalidos: 0 };
  const naoDetectados = [];
  for (const [arquivo, dados] of Object.entries(relatorio.files)) {
    for (const m of dados.mutants) {
      if (m.status === "Ignored") continue;
      if (ehEquivalente(arquivo, m, equivalentes)) {
        contagem.equivalentes++;
        continue;
      }
      if (m.status === "Killed" || m.status === "Timeout") contagem.mortos++;
      else if (m.status === "Survived") contagem.sobreviventes++;
      else if (m.status === "NoCoverage") contagem.semCobertura++;
      else contagem.invalidos++;
      if (m.status === "Survived" || m.status === "NoCoverage") {
        naoDetectados.push({
          arquivo,
          mutador: m.mutatorName,
          linha: m.location.start.line,
          coluna: m.location.start.column,
          substituicao: m.replacement,
          status: m.status,
        });
      }
    }
  }
  const considerados = contagem.mortos + contagem.sobreviventes + contagem.semCobertura;
  const escore = considerados === 0 ? 0 : contagem.mortos / considerados;
  return { ...contagem, considerados, escore, naoDetectados };
}
