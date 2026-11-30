# Sistema piloto — LavaFácil

Reserva das máquinas de lavar da residência universitária. Serve **só** para testar e ajustar os prompts antes da execução de verdade (tarefas T24 e T26). Responsável: Maria Beatriz. As saídas do piloto **não** entram na análise do artigo.

- [x] `materiais/`: entrevista, gabarito (4 RF, 1 RNF, 1 ambiguidade) e requisitos de referência
- [x] `interface/`: tipos, classe `SistemaLavanderia` sem regras e arquivo-base de testes
- [x] `referencia/`: implementação, 29 testes, 143 mutantes (1 equivalente), 100% em `npm run referencia`
- [ ] Rodar o piloto nas 4 LLMs e preencher `registro-piloto.md` (T24)
- [ ] Ajustar os prompts, se precisar, e congelar (T26)

## Passo a passo do piloto

Faça uma vez (repetição 1) para cada LLM: Claude, Gemini, DeepSeek e ChatGPT. Dá 3 conversas por LLM, 12 no total.

**Antes de começar:** em cada LLM, desligue a memória e as instruções personalizadas, ou use uma conversa temporária. Cada prompt vai numa conversa **nova**. Anote o nome exato do modelo que aparece na tela.

Todos os comandos são rodados na raiz do repositório. Troque `claude` pelo nome de cada LLM.

**1. Caminho B (testes a partir dos requisitos certos)**

```
node execucao/montar-prompt.mjs piloto T-B
```

Abra `execucao/prompt-pronto.txt`, copie tudo e cole numa conversa nova. Salve o código da resposta em `saidas/claude/piloto/B-r1/testes.test.ts`. Salve só o código: se a resposta vier entre ```` ```ts ```` e ```` ``` ````, não copie essas marcas.

**2. Caminho A, conversa 1 (requisitos a partir da entrevista)**

```
node execucao/montar-prompt.mjs piloto R
```

Cole numa conversa nova e salve a resposta inteira em `saidas/claude/piloto/A-r1/requisitos.md`.

**3. Caminho A, conversa 2 (testes a partir dos requisitos que a LLM escreveu)**

```
node execucao/montar-prompt.mjs piloto T-A saidas/claude/piloto/A-r1/requisitos.md
```

Cole numa conversa **nova** (não na mesma da etapa 2) e salve o código em `saidas/claude/piloto/A-r1/testes.test.ts`.

**4. `meta.json`** em cada pasta (`A-r1` e `B-r1`):

```json
{ "llm": "claude", "modelo": "nome exato mostrado na tela", "data": "2026-12-01",
  "sistema": "piloto", "caminho": "A", "repeticao": 1, "observacoes": "" }
```

**5. Avaliar os testes.** Copie cada `testes.test.ts` para uma pasta própria em `referencia/testes-gerados/`, por exemplo `referencia/testes-gerados/claude-A-r1/testes.test.ts`. Depois:

```
cd sistemas/piloto/referencia
npm ci                  # só na primeira vez
npm run avaliar-todos   # avalia todas as pastas de testes-gerados/
```

O resultado de cada uma fica em `referencia/resultados/<pasta>/resumo.json`, e o resumo geral em `referencia/resultados/resumo.csv`.

**6. Corrigir os requisitos do caminho A** com o `materiais/gabarito.md`. É um bom treino da correção manual, com só 6 itens por resposta.

**7. Preencher `registro-piloto.md`** e decidir se os prompts precisam de ajuste. Se mudar algum prompt, rode de novo só o que deu problema. Quando estiver tudo certo, congele os prompts (T26).
