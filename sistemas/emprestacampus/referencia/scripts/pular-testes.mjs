// Marca como "skip" os testes que falharam na implementação de referência.
// Motivo: o Stryker só roda se todos os testes passarem na execução inicial.
// Os testes que falham já foram contados como inválidos (validade dos testes).
//
// Identifica cada teste pelo caminho de títulos (describe > ... > test), o mesmo que o Jest
// informa no relatório JSON. Casos não reconhecidos (títulos calculados, test.each, etc.)
// são devolvidos em "naoEncontrados" para ajuste manual.
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const NOMES_TESTE = new Set(["test", "it"]);
const NOMES_DESCRIBE = new Set(["describe"]);

function textoLiteral(no) {
  if (no && (ts.isStringLiteral(no) || ts.isNoSubstitutionTemplateLiteral(no))) return no.text;
  return null;
}

function nomeDaChamada(expressao) {
  if (ts.isIdentifier(expressao)) return { base: expressao.text, modificador: null };
  if (ts.isPropertyAccessExpression(expressao) && ts.isIdentifier(expressao.expression)) {
    return { base: expressao.expression.text, modificador: expressao.name.text };
  }
  return null;
}

export function chaveDoTeste(ancestrais, titulo) {
  return JSON.stringify([...ancestrais, titulo]);
}

export function marcarTestesComoSkip(arquivo, chavesQueFalharam) {
  const codigo = fs.readFileSync(arquivo, "utf8");
  const fonte = ts.createSourceFile(arquivo, codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edicoes = [];
  const encontrados = new Set();

  function visitar(no, ancestrais) {
    if (ts.isCallExpression(no)) {
      const chamada = nomeDaChamada(no.expression);
      const titulo = textoLiteral(no.arguments[0]);
      if (chamada && titulo !== null) {
        if (NOMES_DESCRIBE.has(chamada.base) && chamada.modificador !== "each") {
          for (const argumento of no.arguments) visitar(argumento, [...ancestrais, titulo]);
          return;
        }
        const ehTesteSimples = chamada.modificador === null || chamada.modificador === "only";
        if (NOMES_TESTE.has(chamada.base) && ehTesteSimples) {
          const chave = chaveDoTeste(ancestrais, titulo);
          if (chavesQueFalharam.has(chave)) {
            edicoes.push({
              inicio: no.expression.getStart(fonte),
              fim: no.expression.getEnd(),
              texto: `${chamada.base}.skip`,
            });
            encontrados.add(chave);
          }
        }
      }
    }
    ts.forEachChild(no, (filho) => visitar(filho, ancestrais));
  }

  visitar(fonte, []);

  let novoCodigo = codigo;
  for (const e of edicoes.sort((a, b) => b.inicio - a.inicio)) {
    novoCodigo = novoCodigo.slice(0, e.inicio) + e.texto + novoCodigo.slice(e.fim);
  }
  fs.writeFileSync(arquivo, novoCodigo);

  return {
    marcados: edicoes.length,
    naoEncontrados: [...chavesQueFalharam].filter((c) => !encontrados.has(c)),
  };
}
