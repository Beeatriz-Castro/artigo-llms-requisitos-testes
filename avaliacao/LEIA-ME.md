# Correção dos requisitos (caminho A)

A correção é feita às cegas: o avaliador vê só um código (por exemplo `K7QF`), não a LLM.

## Quem faz o quê

| Papel | Quem | O que faz |
|---|---|---|
| Preparação | quem roda o script | roda `anonimizar.mjs` uma vez, entrega a chave e apaga a própria cópia |
| Guarda da chave | alguém que **não** corrige (ex.: o orientador) | guarda `chave-anonimizacao.csv` sem abrir até a análise |
| Avaliador 1 | um membro da equipe | corrige os 80 documentos |
| Avaliador 2 | outro membro | corrige só a amostra sorteada (25%), sem ver as notas do avaliador 1 |

## 1. Preparar (já feito)

```
node avaliacao/anonimizar.mjs --amostra 0.25
```

Isso cria:

- `requisitos/documentos/<sistema>/<código>.md`: os documentos, com nomes de modelos trocados por `[modelo]`;
- `requisitos/correcao-<sistema>.csv`: uma linha por documento e item do gabarito, para o avaliador 1;
- `requisitos/correcao-<sistema>-avaliador2.csv`: as mesmas linhas, só para os documentos sorteados (5 de 20 por sistema, pelo menos um de cada LLM), para o avaliador 2;
- `requisitos/chave-anonimizacao.csv`: qual LLM escreveu cada código.

### A chave

- **Ela não vai para o GitHub.** Está no `.gitignore`, porque o repositório é público.
- Quem rodou o script envia o arquivo a quem guarda a chave, sem abrir, e apaga a própria cópia.
- Sem a chave, o script se recusa a rodar de novo (rodar daria códigos novos a tudo e estragaria a correção).
- Ninguém abre a chave até as duas correções estarem completas.

## 2. Corrigir

**Regra de ouro:** corrija só pelos arquivos de `avaliacao/requisitos/documentos/`. Não abra a pasta `saidas/` durante a correção, porque lá os mesmos documentos aparecem com o nome da LLM no caminho.

Abra o documento e o `materiais/gabarito.md` do sistema e preencha a planilha (dá para abrir no LibreOffice Calc ou no Google Planilhas, salvando como CSV):

| Coluna | Como preencher |
|---|---|
| `avaliador` | seu nome, sempre escrito igual |
| `pontuacao_0a2` | RF e RNF: 2 = completo, 1 = parcial, 0 = ausente (regras do gabarito) |
| `incorreto_0ou1` | RF e RNF: 1 se a regra foi registrada com valor ou condição errada |
| `sinalizou_ambiguidade_0ou1` | AMB: 1 se o documento perguntou ou avisou que estava supondo |
| `observacoes` | livre; nas linhas INV, descreva a regra inventada (uma linha INV01, INV02... por invenção) |

- Avaliador 1: `correcao-<sistema>.csv`.
- Avaliador 2: `correcao-<sistema>-avaliador2.csv`. Os dois não conversam sobre os documentos até terminar.
- Depois de terminar, discordâncias podem ser discutidas, mas as planilhas originais ficam como estão (a concordância é calculada sobre elas).

## 3. Abrir a chave (só na análise)

Com as duas correções prontas e enviadas ao GitHub:

```
cp ~/Downloads/chave-anonimizacao.csv avaliacao/requisitos/
git add -f avaliacao/requisitos/chave-anonimizacao.csv
git commit -m "Abre a chave da correção às cegas"
git push
```

O `-f` é necessário porque o arquivo está no `.gitignore`. A data desse commit mostra que a chave só entrou depois das correções.

Com os testes avaliados (`npm run avaliar-todos` em cada sistema), rode `node analise/propagacao.mjs` (veja `analise/LEIA-ME.md`).
