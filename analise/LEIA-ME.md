# Análise

## Propagação de defeitos (QP3)

```
node analise/propagacao.mjs                         # todos os sistemas, menos o piloto
node analise/propagacao.mjs --sistema piloto        # só o piloto
node analise/propagacao.mjs --avaliador "Nome"      # escolher o avaliador (padrão: quem corrigiu mais documentos)
```

Ele junta três fontes:

- a correção manual: `avaliacao/requisitos/correcao-*.csv`;
- a chave dos códigos: `avaliacao/requisitos/chave-anonimizacao.csv`;
- a cobertura dos testes: `sistemas/<sistema>/referencia/resultados/requisitos.csv`.

E gera, em `analise/resultados/`:

- `propagacao.csv`: uma linha por documento do caminho A e requisito funcional, com a nota, o tipo de defeito (`omitido`, `incorreto` ou `nenhum`), se o requisito foi coberto no caminho A, a cobertura do mesmo requisito no caminho B (fração das repetições) e se o defeito se propagou;
- `propagacao-execucoes.csv`: uma linha por documento, com requisitos com defeito, propagados e a taxa de propagação (TP).

Definições:

- **Defeito:** pontuação 0 (omitido) ou `incorreto = 1`.
- **Propagou:** o requisito com defeito não foi coberto pelos testes da mesma execução do caminho A, ou seja, nenhum mutante não trivial dele foi morto. Arquivo de testes que não compila conta como não coberto, e a coluna `situacao_A` registra isso.
- **TP** = requisitos com defeito que se propagaram ÷ requisitos com defeito.
- **`cobertura_B`** mostra se o mesmo modelo testa aquela regra quando recebe os requisitos certos. Se ele também não testa no caminho B, a falha pode ser dificuldade do modelo, não propagação.

## Testes gerados: as 160 execuções numa tabela

`analise/resultados/testes-160.csv` junta os `sistemas/<sistema>/referencia/resultados/resumo.csv` dos quatro sistemas, uma linha por conjunto de testes (sistema, LLM, caminho, repetição).

- Segue a regra do artigo: arquivo que **não compila** recebe validade, escore de mutação e cobertura **zero**. A coluna `situacao` mostra quais são (`não compila`), para contá-los à parte.
- Duas execuções tinham testes inválidos que o script não conseguiu desativar sozinho (`test.each`). Elas foram desativadas à mão, numa cópia em `sistemas/<sistema>/referencia/testes-gerados/<execução>/ajuste-manual/`. A validade continua calculada com o arquivo original. A coluna `observacoes` indica essas execuções.
- O relatório HTML do Stryker (`mutacao.html`) não vai para o GitHub, por ser grande; o `mutacao.json` de cada execução tem os mesmos dados.
