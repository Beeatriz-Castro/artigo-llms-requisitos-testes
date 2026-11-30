// Funções compartilhadas para ler o relatório do Stryker e calcular as métricas,
// descontando os mutantes equivalentes (mutantes-equivalentes.json) e separando os
// triviais (mutantes-triviais.json, gerado por npm run triviais).
import fs from "node:fs";
import path from "node:path";
import { FORA, GERAL, criarRotulador } from "./mapa-requisitos.mjs";

export function carregarEquivalentes(raiz) {
  const arquivo = path.join(raiz, "mutantes-equivalentes.json");
  return JSON.parse(fs.readFileSync(arquivo, "utf8"));
}

/** Mutantes mortos pela suíte mínima de uso normal. Sem o arquivo, devolve null. */
export function carregarTriviais(raiz) {
  const arquivo = path.join(raiz, "mutantes-triviais.json");
  return fs.existsSync(arquivo) ? JSON.parse(fs.readFileSync(arquivo, "utf8")) : null;
}

export function estaNaLista(arquivo, mutante, lista) {
  return lista.some(
    (e) =>
      e.arquivo === arquivo &&
      e.mutador === mutante.mutatorName &&
      e.linha === mutante.location.start.line &&
      e.coluna === mutante.location.start.column &&
      e.substituicao === mutante.replacement,
  );
}

const proporcao = (parte, todo) => (todo === 0 ? null : parte / todo);
const vazio = () => ({ considerados: 0, mortos: 0, nao_triviais: 0, mortos_nao_triviais: 0 });

/**
 * Métricas de um relatório do Stryker:
 * - escore: (mortos + timeout) / (mortos + timeout + sobreviventes + sem cobertura),
 *   ignorando mutantes desativados no código ("Ignored"), erros e equivalentes;
 * - escoreEntrevista: o mesmo escore sem os mutantes "fora da entrevista";
 * - porRequisito: em cada requisito (RFxx), em GERAL e em FORA, os mutantes e os mortos,
 *   no total e só entre os não triviais;
 * - cobertura: requisitos com pelo menos um mutante NÃO TRIVIAL morto / requisitos marcados.
 *   Sem a lista de triviais (triviais = null), usa todos os mutantes e avisa.
 */
export function calcularEscore(relatorio, equivalentes, triviais = null) {
  const contagem = { mortos: 0, sobreviventes: 0, semCobertura: 0, equivalentes: 0, invalidos: 0 };
  const naoDetectados = [];
  const porRequisito = {};
  const requisitos = new Set();
  for (const [arquivo, dados] of Object.entries(relatorio.files)) {
    const rotulador = criarRotulador(dados.source, arquivo);
    rotulador.requisitos.forEach((r) => requisitos.add(r));
    for (const m of dados.mutants) {
      if (m.status === "Ignored") continue;
      if (estaNaLista(arquivo, m, equivalentes)) {
        contagem.equivalentes++;
        continue;
      }
      const morto = m.status === "Killed" || m.status === "Timeout";
      const conta = morto || m.status === "Survived" || m.status === "NoCoverage";
      if (morto) contagem.mortos++;
      else if (m.status === "Survived") contagem.sobreviventes++;
      else if (m.status === "NoCoverage") contagem.semCobertura++;
      else contagem.invalidos++;
      if (!conta) continue;
      const rotulo = rotulador.rotular(m.location.start.line, m.location.start.column);
      const trivial = triviais ? estaNaLista(arquivo, m, triviais) : false;
      porRequisito[rotulo] ??= vazio();
      porRequisito[rotulo].considerados++;
      if (morto) porRequisito[rotulo].mortos++;
      if (!trivial) {
        porRequisito[rotulo].nao_triviais++;
        if (morto) porRequisito[rotulo].mortos_nao_triviais++;
      }
      if (!morto) {
        naoDetectados.push({
          arquivo,
          requisito: rotulo,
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
  const fora = porRequisito[FORA] ?? vazio();
  const listaRequisitos = [...requisitos].sort();
  const cobertos = listaRequisitos.filter((r) => (porRequisito[r]?.mortos_nao_triviais ?? 0) > 0);

  // Ordem fixa: RF01..RFnn, depois GERAL e FORA.
  const ordenado = {};
  for (const r of [...listaRequisitos, GERAL, FORA]) ordenado[r] = porRequisito[r] ?? vazio();

  return {
    ...contagem,
    considerados,
    escore: considerados === 0 ? 0 : contagem.mortos / considerados,
    escoreEntrevista: proporcao(contagem.mortos - fora.mortos, considerados - fora.considerados) ?? 0,
    requisitos: listaRequisitos,
    requisitosCobertos: cobertos,
    cobertura: proporcao(cobertos.length, listaRequisitos.length),
    semTriviais: triviais === null,
    porRequisito: ordenado,
    naoDetectados,
  };
}
