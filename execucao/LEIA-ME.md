# Execução das conversas com as LLMs

Há dois jeitos de rodar. O grupo usa o **gratuito**, pelos sites. O pago, pelas APIs, fica pronto caso o projeto consiga créditos um dia. Os dois salvam tudo no mesmo formato, então a avaliação é igual.

| Arquivo | Para que serve |
|---|---|
| `manual.mjs` | **modo gratuito**: prepara cada prompt, você cola no site e cola a resposta de volta |
| `executar.mjs`, `config.json`, `exemplo.env` | modo pago (APIs) |
| `preparar-avaliacao.mjs` | copia os testes salvos para a pasta de avaliação do sistema |
| `montar-prompt.mjs` | só monta um prompt avulso, sem registrar nada |
| `prompts.mjs`, `comum.mjs`, `provedores.mjs` | partes internas |

Todos os comandos são rodados na **raiz do repositório**.

## Modo gratuito (sites)

### Antes de começar (uma vez)

1. Crie uma conta gratuita no site da sua LLM: claude.ai, gemini.google.com, chat.deepseek.com ou chatgpt.com.
2. **Desligue a memória e as instruções personalizadas** nas configurações, ou use o modo de conversa temporária, se o site tiver. Assim uma conversa não influencia a outra.
3. Opcional (Fedora): `sudo dnf install wl-clipboard`. Com isso, o script já deixa o prompt copiado para você só colar.

### Como funciona cada conversa

Cada membro roda a sua LLM. Por exemplo, para o Claude no piloto:

```
node execucao/manual.mjs --llm claude --sistema piloto --rep 1
```

O script diz qual é a conversa da vez e o que fazer:

1. Abra uma conversa **nova** no site.
2. Cole o prompt. Ele já está copiado, ou está em `execucao/prompt-pronto.txt`.
3. Espere a resposta terminar e copie a resposta **inteira** pelo botão de copiar da própria resposta. Não selecione com o mouse, porque isso pode perder as marcas do código.
4. Cole no arquivo que o script indicou, por exemplo `saidas/claude/piloto/A-r1/requisitos.md`, e salve (Ctrl+S).
5. Rode o **mesmo comando** de novo. Ele pergunta o nome do modelo que aparece na tela, registra a resposta e já prepara a próxima conversa.

Repita até aparecer "Tudo pronto".

- **Nome do modelo:** escreva exatamente como o site mostra, por exemplo no seletor de modelo. Na conversa seguinte, basta apertar Enter para repetir o mesmo nome.
- **Ver o progresso:** acrescente `--status` ao comando.
- **Bateu o limite do site?** Pare e continue outro dia com o mesmo comando. O script lembra onde parou.
- **Colou errado?** Se ainda não registrou, apague o conteúdo do arquivo e cole de novo. Se já registrou, apague a pasta da rodada (por exemplo `saidas/claude/piloto/A-r1/`) e rode o comando de novo.
- O script recusa respostas que parecem erradas: o próprio prompt colado no lugar da resposta, uma mensagem curta de limite do site, ou testes sem código. Se a resposta estiver mesmo certa, rode com `--aceitar`.

### Quantas conversas

- Piloto: 3 por LLM (`--sistema piloto --rep 1`).
- Execução de verdade: 60 por LLM, que são 4 sistemas × 5 repetições × 3 conversas (2 no caminho A e 1 no caminho B):
  ```
  node execucao/manual.mjs --llm claude --sistema reservalab,vetagenda,ru-agendado,emprestacampus
  ```
  Tentem fazer tudo num período curto, de no máximo duas semanas, porque os sites podem trocar de modelo sem aviso.

## O que fica salvo

Cada rodada fica em `saidas/<llm>/<sistema>/<caminho>-r<repetição>/`:

| Arquivo | Conteúdo |
|---|---|
| `requisitos.md` | resposta inteira da conversa de requisitos (só no caminho A) |
| `resposta-testes.md` | resposta inteira da conversa de testes |
| `testes.test.ts` | arquivo de testes tirado da resposta |
| `prompt-requisitos.txt`, `prompt-testes.txt` | o texto exato enviado |
| `meta.json` | LLM, modelo (nome na tela), data e hora, sistema, caminho, repetição e commit do repositório |

## Avaliar os testes

```
node execucao/preparar-avaliacao.mjs piloto
cd sistemas/piloto/referencia
npm ci                  # só na primeira vez
npm run avaliar-todos
```

## Modo pago (APIs), se um dia houver créditos

1. `cp execucao/exemplo.env .env` e cole as chaves (o `.env` nunca vai para o GitHub).
2. Confira os modelos em `config.json` e teste com `node execucao/executar.mjs --testar`.
3. Rode com `node execucao/executar.mjs --sistema piloto --rep 1`. Use `--simular` antes para ver o plano sem gastar nada.

O `executar.mjs` faz as conversas sozinho, as 4 LLMs ao mesmo tempo, e salva também a resposta original da API e os tokens gastos.

## Regras fixas (descrever no artigo)

- Cada conversa é nova, com memória e personalização desligadas. Só se envia o prompt, sem outras mensagens.
- Versão gratuita de cada site, com as configurações padrão. O modelo registrado é o nome mostrado na tela.
- A resposta é copiada inteira pelo botão de copiar do site.
- Do texto da resposta de testes, salva-se o bloco de código. Se houver vários blocos, salva-se o maior, e o caso é marcado para conferência. Se não houver bloco, salva-se a resposta inteira.
- Ordem das rodadas: repetição, depois sistema, depois caminho. Assim as cinco repetições se espalham no tempo.
