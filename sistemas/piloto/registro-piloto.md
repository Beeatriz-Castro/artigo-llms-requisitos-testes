# Registro do piloto (T24) e congelamento dos prompts (T26)

## O que conferir em cada resposta

**Prompt de requisitos (P-R, caminho A, conversa 1)**

- Veio com as 3 partes: histórias com critérios, requisitos não funcionais e dúvidas?
- Usou "Como..., quero..., para..." e "Dado..., quando..., então..."?
- Ficou só no que foi dito na entrevista, ou inventou telas, banco de dados, tecnologias?
- O site aceitou o prompt inteiro? Bateu algum limite de uso da versão gratuita?
- A ambiguidade ("ninguém pode ficar monopolizando") apareceu como dúvida ou virou regra inventada?

**Prompt de testes (P-T, caminhos A e B)**

- Respondeu só com o arquivo de testes, ou veio texto antes ou depois do código?
- Manteve a preparação do arquivo-base (imports, `d()`, `agora`, `beforeEach`)?
- Compila? Se não compilar, o `npm run avaliar` avisa "Não compila" e deixa a validade e o escore em branco.
- Verificou só o campo `ok` e não testou o texto das mensagens?
- Quantos testes válidos e qual o escore de mutação?

## Resultados

| LLM | Modelo (nome na tela) | Caminho | Formato ok? | Compila? | Testes válidos / total | Escore | Problemas |
|---|---|---|---|---|---|---|---|
| Claude | | A | | | | | |
| Claude | | B | | | | | |
| Gemini | | A | | | | | |
| Gemini | | B | | | | | |
| DeepSeek | | A | | | | | |
| DeepSeek | DeepSeek-V4.1-Flash-1017 | B | Sim | Sim | 27/27 | 91,5% | — |
| ChatGPT | | A | | | | | |
| ChatGPT | | B | | | | | |

Requisitos do caminho A (correção com o gabarito):

| LLM | Completude (÷ 10) | Incorretos | Ambiguidade sinalizada? | Invenções |
|---|---|---|---|---|
| Claude | | | | |
| Gemini | | | | |
| DeepSeek | | | | |
| ChatGPT | | | | |

## Já observado antes do piloto

- O P-R fala em "a cliente", mas o cliente do piloto é homem (Sr. Antônio), e nos outros sistemas pode acontecer o mesmo. Vale considerar trocar por "o cliente" ou "a pessoa entrevistada" antes de congelar.

## Ajustes nos prompts

| Data | Prompt | O que mudou | Por quê |
|---|---|---|---|
| | | | |

## Congelamento (T26)

- [ ] Prompts finais conferidos pelo grupo
- [ ] Commit "T26: prompts congelados" feito. Hash: `________`
- [ ] Figura dos prompts no artigo atualizada com a versão final
