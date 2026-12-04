// Fuso horário fixo: os testes usam datas locais (d("2027-03-01 08:00")), e em fusos com horário
// de verão (EUA, Europa) a troca de horário muda a conta de dias. Fortaleza não tem horário de
// verão. Vale para a suíte de referência, a avaliação e o Stryker.
process.env.TZ = "America/Fortaleza";

// A pasta de testes vem da variável PASTA_TESTES:
//  - testes-referencia (padrão): suíte da pesquisadora
//  - testes-avaliacao: testes do participante, copiados pelo script de avaliação
const pasta = process.env.PASTA_TESTES || "testes-referencia";

module.exports = {
  testEnvironment: "node",
  transform: { "^.+\\.ts$": ["ts-jest", { diagnostics: { warnOnly: false } }] },
  roots: [`<rootDir>/${pasta}`],
  testMatch: ["**/*.test.ts"],
  // Os participantes importam "../src/..."; isto garante que o import aponte para
  // a implementação de referência, não importa onde o arquivo de teste esteja.
  moduleNameMapper: { "^\\.\\./src/(.*)$": "<rootDir>/src/$1" },
};
