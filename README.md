# Impacto de LLMs na qualidade de requisitos e casos de teste

Repositório do grupo para o estudo empírico com quatro LLMs (Claude, Gemini, DeepSeek e ChatGPT).
A divisão de tarefas está na planilha do grupo (abas Tarefas, Equipe e Execuções).

## Estrutura

```
artigo/                 artigo em LaTeX (.tex e .bib) — o Overleaf é a versão de trabalho
prompts/                P-R (requisitos) e P-T (testes): NÃO alterar depois do piloto
sistemas/
  reservalab/           pronto (falta a revisão T05)
  vetagenda/            pronto (falta a revisão T11)
  ru-agendado/          a fazer
  emprestacampus/       a fazer
  piloto/               LavaFácil: pronto; sistema pequeno, só para testar os prompts
execucao/               manual.mjs (sites gratuitos) e executar.mjs (APIs): veja execucao/LEIA-ME.md
saidas/                 respostas das LLMs, uma pasta por LLM
avaliacao/requisitos/   planilhas da correção manual dos requisitos
analise/                scripts de estatística e gráficos
```

## O que cada sistema precisa ter

Use `sistemas/reservalab/` como modelo. Cada sistema tem três pastas:

| Pasta | Conteúdo | Quem vê |
|---|---|---|
| `materiais/` | `entrevista.md` (só a conversa), `gabarito.md` e `requisitos-referencia.md` | A entrevista vai para a LLM no caminho A; os requisitos de referência, no caminho B; o gabarito fica só com o grupo |
| `interface/` | `src/tipos.ts`, a classe só com as assinaturas (sem regras) e o arquivo-base de testes em `testes/` | Vai para a LLM no prompt de testes |
| `referencia/` | implementação real, suíte de referência, Stryker e scripts de avaliação | Só o grupo. **Nunca** enviar para a LLM |

Regras para os sistemas novos:

- 10 requisitos funcionais, 3 não funcionais e 4 ambiguidades, como no ReservaLab.
- A classe principal tem 3 operações, como `solicitarReserva`, `cancelarReserva` e `listarReservas`.
- Em `referencia/src`, marque o código com comentários. Eles ligam cada mutante ao seu requisito:
  - `// RF04: ...` para a regra RF04;
  - `// Fora da entrevista: ...` para validações que o cliente não pediu (ids inexistentes, por exemplo);
  - `// Geral: ...` para código usado por vários requisitos.

  A marcação acima de uma função vale para a função inteira. Dentro de um método, vale até a próxima marcação. Confira o resultado linha por linha com `npm run mapa`.
- A suíte de referência precisa chegar a 100% em `npm run referencia`. Mutante que sobrar e não mudar nada no comportamento vai para `mutantes-equivalentes.json`, com o motivo.
- Em `referencia/testes-base/`, escreva a suíte mínima de uso normal: cada operação uma vez, com dados válidos, conferindo só que deu certo. Depois rode `npm run triviais`. Todo RF precisa ter pelo menos um mutante não trivial, e o `npm run referencia` avisa se faltar.
- `src/tipos.ts` é igual em `interface/` e em `referencia/`.

## Como rodar a avaliação de um sistema

```
cd sistemas/reservalab/referencia
npm install
npm run referencia               # confere a implementação e a suíte de referência
npm run mapa                     # mostra o requisito de cada linha do código
npm run avaliar -- P00-exemplo   # avalia o exemplo em testes-gerados/P00-exemplo
```

Os resultados vão para `resultados/`:

- `resumo.csv`: uma linha por execução, com validade, escore de mutação (geral e só das regras da entrevista) e cobertura de requisitos;
- `requisitos.csv`: uma linha por execução e requisito, dizendo se o requisito foi coberto.

## Métricas por requisito (cobertura e propagação)

- **Mutantes triviais** são os que a suíte mínima de uso normal (`testes-base/`) já mata, por exemplo uma regra que passa a recusar tudo. Matá-los não mostra que a regra foi testada.
- **Cobertura de requisitos:** um requisito está coberto quando os testes matam pelo menos um mutante **não trivial** dele. Mutantes "fora da entrevista" e "geral" não entram na cobertura, só no escore de mutação geral.
- **Propagação:** um requisito com defeito no caminho A (omitido ou incorreto na correção manual) se propaga quando não fica coberto pelos testes da mesma execução.

Passo a passo depois que os testes forem avaliados:

```
node avaliacao/anonimizar.mjs      # documentos anônimos e planilhas de correção (veja avaliacao/LEIA-ME.md)
# ... corrigir os requisitos nas planilhas avaliacao/requisitos/correcao-<sistema>.csv ...
node analise/propagacao.mjs        # taxa de propagação (veja analise/LEIA-ME.md)
```

## Nomes das respostas das LLMs

Cada execução fica em `saidas/<llm>/<sistema>/<caminho>-r<repeticao>/`, por exemplo `saidas/gemini/vetagenda/A-r3/`, com:

- `requisitos.md` (só no caminho A);
- `testes.test.ts`;
- `meta.json`: modelo, versão, data, sistema, caminho, repetição, parâmetros e tokens;
- o texto exato dos prompts e as respostas completas (`prompt-*.txt`, `resposta-*`).

Essas pastas são criadas pelo `execucao/manual.mjs` (sites gratuitos) ou pelo `execucao/executar.mjs` (APIs).

`<llm>` é `claude`, `gemini`, `deepseek` ou `chatgpt`; `<caminho>` é `A` ou `B`; a repetição vai de 1 a 5.
As saídas do piloto ficam em `saidas/<llm>/piloto/` e **não** entram na análise.

Para usar o chat em vez da API (só para conferências manuais): `node execucao/montar-prompt.mjs <sistema> R`, `T-B` ou `T-A <requisitos.md>` gera o prompt em `execucao/prompt-pronto.txt`.

## Combinados do grupo

- Cada pessoa trabalha na pasta do próprio sistema. Faça `git pull` antes de começar e `git push` ao terminar.
- **Nunca suba chaves de API.** Guarde-as num arquivo `.env`, que o `.gitignore` já bloqueia.
- Não suba `node_modules/`: cada um roda `npm install` na própria máquina.
- Os prompts em `prompts/` não mudam depois do piloto (tarefa T26).
