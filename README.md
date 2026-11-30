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
execucao/               executar.mjs: envia os prompts às 4 APIs e salva as respostas (veja execucao/LEIA-ME.md)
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
- Em `referencia/src`, marque cada regra com o requisito do gabarito em um comentário (`// RF04: ...`). Isso permite ligar cada mutante ao seu requisito.
- A suíte de referência precisa chegar a 100% em `npm run referencia`. Mutante que sobrar e não mudar nada no comportamento vai para `mutantes-equivalentes.json`, com o motivo.
- `src/tipos.ts` é igual em `interface/` e em `referencia/`.

## Como rodar a avaliação de um sistema

```
cd sistemas/reservalab/referencia
npm install
npm run referencia               # confere a implementação e a suíte de referência
npm run avaliar -- P00-exemplo   # avalia o exemplo em testes-gerados/P00-exemplo
```

Os resultados vão para `resultados/` (o `resumo.csv` reúne todas as execuções avaliadas).

## Nomes das respostas das LLMs

Cada execução fica em `saidas/<llm>/<sistema>/<caminho>-r<repeticao>/`, por exemplo `saidas/gemini/vetagenda/A-r3/`, com:

- `requisitos.md` (só no caminho A);
- `testes.test.ts`;
- `meta.json`: modelo, versão, data, sistema, caminho, repetição, parâmetros e tokens;
- o texto exato dos prompts e as respostas completas (`prompt-*.txt`, `resposta-*`).

Essas pastas são criadas pelo `execucao/executar.mjs`.

`<llm>` é `claude`, `gemini`, `deepseek` ou `chatgpt`; `<caminho>` é `A` ou `B`; a repetição vai de 1 a 5.
As saídas do piloto ficam em `saidas/<llm>/piloto/` e **não** entram na análise.

Para usar o chat em vez da API (só para conferências manuais): `node execucao/montar-prompt.mjs <sistema> R`, `T-B` ou `T-A <requisitos.md>` gera o prompt em `execucao/prompt-pronto.txt`.

## Combinados do grupo

- Cada pessoa trabalha na pasta do próprio sistema. Faça `git pull` antes de começar e `git push` ao terminar.
- **Nunca suba chaves de API.** Guarde-as num arquivo `.env`, que o `.gitignore` já bloqueia.
- Não suba `node_modules/`: cada um roda `npm install` na própria máquina.
- Os prompts em `prompts/` não mudam depois do piloto (tarefa T26).
