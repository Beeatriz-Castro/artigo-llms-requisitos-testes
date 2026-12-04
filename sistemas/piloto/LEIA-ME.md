# Sistema piloto — LavaFácil

Reserva das máquinas de lavar da residência universitária. Serve **só** para testar e ajustar os prompts antes da execução de verdade (tarefas T24 e T26). Responsável: Maria Beatriz. As saídas do piloto **não** entram na análise do artigo.

- [x] `materiais/`: entrevista, gabarito (4 RF, 1 RNF, 1 ambiguidade) e requisitos de referência
- [x] `interface/`: tipos, classe `SistemaLavanderia` sem regras e arquivo-base de testes
- [x] `referencia/`: implementação, 29 testes, 143 mutantes (1 equivalente), 100% em `npm run referencia`
- [x] Mapeamento mutante → requisito (T27) e suíte mínima em `referencia/testes-base/`
- [ ] Rodar o piloto nas 4 LLMs e preencher `registro-piloto.md` (T24): 7 de 8 conversas feitas e avaliadas; falta o DeepSeek no caminho B
- [ ] Ajustar os prompts, se precisar, e congelar (T26)

## Passo a passo do piloto

Feito pelos sites gratuitos. São 3 conversas por LLM (Claude, Gemini, DeepSeek e ChatGPT), 12 no total. Cada membro pode fazer as da sua LLM. Os comandos são rodados na raiz do repositório.

**1. Preparar o site** (uma vez). Crie a conta gratuita e desligue a memória e as instruções personalizadas, ou use a conversa temporária. Detalhes em `execucao/LEIA-ME.md`.

**2. Fazer as 3 conversas.** Troque `claude` pelo nome da sua LLM (`gemini`, `deepseek` ou `chatgpt`):

```
node execucao/manual.mjs --llm claude --sistema piloto --rep 1
```

O script mostra o que fazer: abrir uma conversa nova, colar o prompt, copiar a resposta para o arquivo indicado e rodar o mesmo comando de novo. Repita até aparecer "Tudo pronto". Ele pergunta o nome do modelo que aparece na tela, e é importante anotar certo.

**3. Avaliar os testes** (quando as 4 LLMs terminarem):

```
node execucao/preparar-avaliacao.mjs piloto
cd sistemas/piloto/referencia
npm ci                  # só na primeira vez
npm run avaliar-todos
cd ../../..
```

O resultado de cada rodada fica em `referencia/resultados/<llm>-<rodada>/resumo.json`, e o resumo geral em `referencia/resultados/resumo.csv`.

**4. Corrigir os requisitos do caminho A** (`saidas/<llm>/piloto/A-r1/requisitos.md`) com o `materiais/gabarito.md`. É um bom treino da correção manual, com só 6 itens por resposta.

**5. Preencher `registro-piloto.md`** e decidir se os prompts precisam de ajuste. Se mudar algum prompt, apague as pastas `saidas/<llm>/piloto/` e refaça o piloto. Quando estiver tudo certo, congele os prompts (T26).
