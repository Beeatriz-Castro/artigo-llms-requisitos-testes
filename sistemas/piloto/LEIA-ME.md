# Sistema piloto — LavaFácil

Reserva das máquinas de lavar da residência universitária. Serve **só** para testar e ajustar os prompts antes da execução de verdade (tarefas T24 e T26). Responsável: Maria Beatriz. As saídas do piloto **não** entram na análise do artigo.

- [x] `materiais/`: entrevista, gabarito (4 RF, 1 RNF, 1 ambiguidade) e requisitos de referência
- [x] `interface/`: tipos, classe `SistemaLavanderia` sem regras e arquivo-base de testes
- [x] `referencia/`: implementação, 29 testes, 143 mutantes (1 equivalente), 100% em `npm run referencia`
- [ ] Rodar o piloto nas 4 LLMs e preencher `registro-piloto.md` (T24)
- [ ] Ajustar os prompts, se precisar, e congelar (T26)

## Passo a passo do piloto

Uma repetição para cada LLM (Claude, Gemini, DeepSeek e ChatGPT), nos dois caminhos: 12 chamadas no total. Os comandos são rodados na raiz do repositório.

**1. Preparar as chaves e conferir os modelos** (uma vez). Veja `execucao/LEIA-ME.md`, partes 1 e 2, e rode:

```
node execucao/executar.mjs --testar
```

**2. Rodar o piloto:**

```
node execucao/executar.mjs --sistema piloto --rep 1
```

As respostas ficam em `saidas/<llm>/piloto/A-r1/` e `B-r1/`. Os avisos no fim mostram o que precisa ser conferido, como uma resposta cortada ou com vários blocos de código.

**3. Avaliar os testes:**

```
node execucao/preparar-avaliacao.mjs piloto
cd sistemas/piloto/referencia
npm ci                  # só na primeira vez
npm run avaliar-todos
```

O resultado de cada rodada fica em `referencia/resultados/<llm>-<rodada>/resumo.json`, e o resumo geral em `referencia/resultados/resumo.csv`.

**4. Corrigir os requisitos do caminho A** (`saidas/<llm>/piloto/A-r1/requisitos.md`) com o `materiais/gabarito.md`. É um bom treino da correção manual, com só 6 itens por resposta.

**5. Preencher `registro-piloto.md`** e decidir se os prompts precisam de ajuste. Se mudar algum prompt, refaça o piloto com `--refazer`. Quando estiver tudo certo, congele os prompts e o `execucao/config.json` (T26).

Sem chave de API, dá para fazer o piloto à mão: `node execucao/montar-prompt.mjs piloto R` (ou `T-B`, ou `T-A <requisitos.md>`) gera o prompt em `execucao/prompt-pronto.txt` para colar numa conversa nova.
