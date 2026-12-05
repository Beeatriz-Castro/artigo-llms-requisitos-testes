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

## Estatística dos testes (QP2, QP3 e QP4)

```
pip install pandas scipy scikit-posthocs matplotlib
python3 analise/estatistica.py
```

Lê `analise/resultados/testes-160.csv` e gera:

| Arquivo | Conteúdo |
|---|---|
| `analise/resultados/estatistica-resumo.csv` | mediana, quartis e IIQ por modelo, caminho e métrica |
| `analise/resultados/estatistica-qp2.csv` | Kruskal-Wallis entre os modelos, com Holm por família |
| `analise/resultados/estatistica-qp2-pares.csv` | Dunn (Holm) e delta de Cliff, par a par, onde o Kruskal-Wallis deu diferença |
| `analise/resultados/estatistica-qp3.csv` | Wilcoxon A × B, 16 pares (modelo × sistema, mediana das 5 repetições), com Holm |
| `analise/resultados/estatistica-qp4.csv` | desvio-padrão e amplitude do escore de mutação entre repetições, e requisitos cobertos só em algumas |
| `artigo/figuras/escore-mutacao.png` | figura do artigo |
| `artigo/figuras/metricas-testes.png` | validade, escore da entrevista e cobertura (material extra) |

Famílias da correção de Holm:
- **QP2:** validade, escore de mutação e cobertura no caminho B.
- **QP3:** escore de mutação e cobertura.
- O escore da entrevista (`MS_E`) e o caminho A na QP2 são complementares ou exploratórios, cada um corrigido à parte.

O Wilcoxon usa o valor-p exato por permutação dos sinais, porque há empates. A QP1, a taxa de propagação e a estabilidade dos requisitos dependem da correção manual e ainda não estão aqui.
