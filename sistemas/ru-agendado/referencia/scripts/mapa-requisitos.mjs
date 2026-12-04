// Liga cada trecho da implementação de referência ao requisito do gabarito, a partir
// das marcações em comentário. Assim cada mutante pode ser atribuído a um requisito.
//
// Marcações (comentário de linha, no começo do comentário):
//   // RF05: ...              o trecho é da regra RF05
//   // Fora da entrevista: ...  validação que a cliente não pediu (fica fora da cobertura)
//   // Geral: ...              código usado por vários requisitos (só entra no escore geral)
// Um comentário com dois ou mais requisitos (// RF02 e RF03: ...) conta como "Geral".
//
// Onde cada marcação vale:
//   - acima de uma declaração (constante, função, método): vale para a declaração inteira;
//   - no fim da linha (const X = 2; // RF04): vale só para aquela declaração;
//   - dentro de um bloco de código: vale para o comando abaixo e para os seguintes,
//     até a próxima marcação no mesmo bloco.
// Trecho sem marcação é "Geral".
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

export const FORA = "FORA";
export const GERAL = "GERAL";

function rotuloDoComentario(comentario) {
  const texto = comentario.replace(/^\/\/\s*/, "");
  if (/^fora da entrevista\b/i.test(texto)) return FORA;
  if (/^geral\b/i.test(texto)) return GERAL;
  const m = texto.match(/^RF\d{2}(?:\s*(?:,|e)\s*RF\d{2})*/);
  if (!m) return null;
  const requisitos = m[0].match(/RF\d{2}/g);
  return requisitos.length === 1 ? requisitos[0] : GERAL;
}

function rotuloDasFaixas(texto, faixas) {
  for (const f of faixas ?? []) {
    if (f.kind !== ts.SyntaxKind.SingleLineCommentTrivia) continue;
    const rotulo = rotuloDoComentario(texto.slice(f.pos, f.end));
    if (rotulo) return rotulo;
  }
  return null;
}

/**
 * Lê o código-fonte e devolve:
 *   requisitos: lista dos RF marcados no arquivo (ex.: ["RF01", ..., "RF10"]);
 *   rotular(linha, coluna): rótulo do trecho naquela posição (linha e coluna começam em 1,
 *     como no relatório do Stryker): "RF05", "FORA" ou "GERAL".
 */
export function criarRotulador(texto, nomeArquivo = "fonte.ts") {
  const fonte = ts.createSourceFile(nomeArquivo, texto, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const faixas = [];

  function marcarLista(elementos, propagar) {
    let atual = null;
    for (const elemento of elementos) {
      const acima = rotuloDasFaixas(texto, ts.getLeadingCommentRanges(texto, elemento.getFullStart()));
      const aoLado = rotuloDasFaixas(texto, ts.getTrailingCommentRanges(texto, elemento.end));
      if (acima) atual = acima;
      const rotulo = acima ?? aoLado ?? (propagar ? atual : null);
      if (rotulo) faixas.push({ inicio: elemento.getStart(fonte), fim: elemento.end, rotulo });
    }
  }

  function visitar(no) {
    if (ts.isSourceFile(no)) marcarLista(no.statements, false);
    else if (ts.isBlock(no) || ts.isModuleBlock(no) || ts.isCaseClause(no) || ts.isDefaultClause(no)) {
      marcarLista(no.statements, true);
    } else if (ts.isClassDeclaration(no) || ts.isClassExpression(no)) marcarLista(no.members, false);
    ts.forEachChild(no, visitar);
  }
  visitar(fonte);

  // A faixa marcada mais interna que contém a posição decide o rótulo.
  function rotuloNaPosicao(posicao) {
    let melhor = null;
    for (const f of faixas) {
      if (f.inicio <= posicao && posicao < f.fim && (!melhor || f.fim - f.inicio < melhor.fim - melhor.inicio)) {
        melhor = f;
      }
    }
    return melhor ? melhor.rotulo : GERAL;
  }

  const requisitos = [...new Set(faixas.map((f) => f.rotulo).filter((r) => /^RF\d{2}$/.test(r)))].sort();
  const totalLinhas = fonte.getLineStarts().length;

  return {
    requisitos,
    rotular(linha, coluna) {
      const l = Math.min(Math.max(linha, 1), totalLinhas) - 1;
      return rotuloNaPosicao(fonte.getPositionOfLineAndCharacter(l, Math.max(coluna - 1, 0)));
    },
    // Para a listagem de revisão: rótulo de cada linha com código.
    linhas() {
      return texto.split("\n").map((conteudo, i) => {
        const inicio = conteudo.search(/\S/);
        const ehCodigo = inicio >= 0 && !/^\s*(\/\/|\/\*|\*)/.test(conteudo);
        return {
          numero: i + 1,
          conteudo,
          rotulo: ehCodigo ? rotuloNaPosicao(fonte.getPositionOfLineAndCharacter(i, inicio)) : null,
        };
      });
    },
  };
}
