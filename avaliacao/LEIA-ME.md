# Correção dos requisitos (caminho A)

A correção é feita às cegas: o avaliador vê só um código (por exemplo `K7QF`), não a LLM.

## 1. Preparar (uma pessoa, de preferência quem NÃO vai corrigir)

Depois que as conversas do caminho A estiverem completas:

```
node avaliacao/anonimizar.mjs
```

Isso cria:

- `requisitos/documentos/<sistema>/<código>.md`: os documentos, com nomes de modelos trocados por `[modelo]`;
- `requisitos/correcao-<sistema>.csv`: uma linha por documento e item do gabarito, para preencher;
- `requisitos/chave-anonimizacao.csv`: qual LLM escreveu cada código. **Quem corrige não abre este arquivo.**

Rodar de novo só acrescenta documentos novos. Códigos e notas já preenchidas não mudam. Para treinar com o piloto: `node avaliacao/anonimizar.mjs --sistema piloto`.

## 2. Corrigir

Abra o documento e o `materiais/gabarito.md` do sistema e preencha a planilha `correcao-<sistema>.csv` (dá para abrir no LibreOffice Calc ou no Google Planilhas, salvando como CSV):

| Coluna | Como preencher |
|---|---|
| `avaliador` | seu nome, sempre escrito igual |
| `pontuacao_0a2` | RF e RNF: 2 = completo, 1 = parcial, 0 = ausente (regras do gabarito) |
| `incorreto_0ou1` | RF e RNF: 1 se a regra foi registrada com valor ou condição errada |
| `sinalizou_ambiguidade_0ou1` | AMB: 1 se o documento perguntou ou avisou que estava supondo |
| `observacoes` | livre; nas linhas INV, descreva a regra inventada (uma linha INV01, INV02... por invenção) |

O segundo avaliador faz uma cópia, por exemplo `correcao-vetagenda-membro3.csv`, só com os documentos sorteados, e preenche com o nome dele.

## 3. Depois

Com os testes avaliados (`npm run avaliar-todos` em cada sistema) e a correção pronta, rode `node analise/propagacao.mjs` (veja `analise/LEIA-ME.md`).
