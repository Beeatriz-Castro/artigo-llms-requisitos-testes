# Execução pelas APIs (T25)

O `executar.mjs` envia os prompts às quatro LLMs e salva cada resposta com modelo, versão, data, sistema, caminho e repetição. Não precisa instalar nada além do Node (versão 18 ou mais nova).

| Arquivo | Para que serve |
|---|---|
| `executar.mjs` | envia os prompts e salva as respostas em `saidas/` |
| `config.json` | modelos e parâmetros de cada LLM (congelar junto com os prompts na T26) |
| `exemplo.env` | modelo do arquivo de chaves |
| `preparar-avaliacao.mjs` | copia os testes salvos para a pasta de avaliação do sistema |
| `montar-prompt.mjs` | alternativa manual: monta o prompt para colar no chat |
| `prompts.mjs`, `provedores.mjs` | partes internas (montagem dos prompts e chamadas às APIs) |

Todos os comandos abaixo são rodados na **raiz do repositório**.

## 1. Chaves de API (uma vez)

1. Crie uma chave em cada plataforma: Anthropic (platform.claude.com), Google AI Studio (aistudio.google.com), DeepSeek (platform.deepseek.com) e OpenAI (platform.openai.com). Coloque créditos e, se der, um limite de gasto. Cada membro pode cuidar da chave da sua LLM.
2. Crie o arquivo de chaves e preencha:
   ```
   cp execucao/exemplo.env .env
   ```
   O `.env` **nunca** vai para o GitHub (o `.gitignore` bloqueia). Não cole chaves em nenhum outro arquivo.
3. Confira se tudo responde:
   ```
   node execucao/executar.mjs --testar
   ```
   Cada LLM deve mostrar "funcionou" e o nome do modelo que respondeu.

## 2. Modelos

Estão em `config.json`. Escolha do grupo, conferida nas páginas oficiais em 30/11/2026: o modelo mais capaz de uso geral de cada fornecedor.

| LLM | Modelo no `config.json` | Alternativa mais barata |
|---|---|---|
| Claude | `claude-fable-5-2` | `claude-opus-5-5` |
| Gemini | `gemini-4-argon` | `gemini-3.8-flash` |
| DeepSeek | `deepseek-v4-pro` | `deepseek-flash` |
| ChatGPT | `gpt-6.2-astra` | `gpt-6.2-sol` |

Para trocar, mude o `"modelo"` no `config.json` **antes do piloto**. Depois do piloto, não mude mais. O `meta.json` de cada rodada guarda os tokens gastos, então dá para calcular o custo real depois do piloto.

## 3. Rodar

Sempre olhe o plano antes (não gasta nada):

```
node execucao/executar.mjs --sistema piloto --rep 1 --simular
```

Piloto (12 chamadas):

```
node execucao/executar.mjs --sistema piloto --rep 1
```

Execução de verdade, depois de congelar os prompts (240 chamadas):

```
node execucao/executar.mjs --sistema reservalab,vetagenda,ru-agendado,emprestacampus
```

- Só uma LLM: `--llm gemini`. Só um caminho: `--caminho B`. Só algumas repetições: `--rep 1-2`.
- As quatro LLMs rodam ao mesmo tempo, cada uma com uma rodada por vez.
- **Parou no meio** (internet caiu, Ctrl+C, erro)? Rode o mesmo comando de novo. Rodadas prontas são puladas, e uma rodada pela metade continua de onde parou.
- `--refazer` apaga e refaz as rodadas escolhidas. Só use se tiver certeza (por exemplo, no piloto depois de mudar um prompt).

## 4. O que fica salvo

Cada rodada fica em `saidas/<llm>/<sistema>/<caminho>-r<repetição>/`:

| Arquivo | Conteúdo |
|---|---|
| `requisitos.md` | resposta inteira da conversa 1 (só no caminho A) |
| `testes.test.ts` | arquivo de testes tirado da resposta da conversa de testes |
| `resposta-testes.md` | resposta inteira da conversa de testes, sem cortes |
| `prompt-requisitos.txt`, `prompt-testes.txt` | o texto exato enviado |
| `resposta-*.json` | resposta original da API, completa |
| `meta.json` | modelo pedido, versão que respondeu, data e hora, sistema, caminho, repetição, parâmetros, tokens, tempo, tentativas, se a resposta foi cortada e o commit do repositório |

No `meta.json`, `"modelo"` é o que foi pedido e `"versao"` é o que a API informou ter usado.

## 5. Avaliar os testes

```
node execucao/preparar-avaliacao.mjs piloto
cd sistemas/piloto/referencia
npm ci                  # só na primeira vez
npm run avaliar-todos
```

## Regras fixas (descrever no artigo)

- Cada chamada é uma conversa nova: uma única mensagem com o prompt, sem histórico e sem mensagem de sistema.
- Parâmetros no padrão de cada fornecedor. Única exceção: `max_tokens` = 32000 no Claude, porque a API da Anthropic exige esse valor.
- Do texto da resposta de testes, salva-se o bloco de código. Se houver vários blocos, salva-se o maior, e o caso é marcado para conferência. Se não houver bloco, salva-se a resposta inteira.
- Erros temporários (limite de uso, servidor ocupado) têm até 4 tentativas, com esperas de 15 s, 1 min e 3 min. Respostas cortadas não são refeitas; ficam marcadas no `meta.json` (`"truncada": true`).
- Ordem das rodadas: repetição, depois sistema, depois caminho. Assim as cinco repetições se espalham no tempo.
