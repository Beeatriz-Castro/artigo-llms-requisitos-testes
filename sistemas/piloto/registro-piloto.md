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

Avaliação automática feita em 04/12/2026 (`npm run avaliar-todos`). "Escore" é o escore de mutação geral; a cobertura de requisitos deu 100% em todas as execuções (o piloto tem só 4 regras, pequeno demais para diferenciar os modelos).

| LLM | Modelo (nome na tela) | Caminho | Formato ok? | Compila? | Testes válidos / total | Escore | Problemas |
|---|---|---|---|---|---|---|---|
| Claude | Opus 5.5 | A | Sim | Sim | 33/33 | 89,4% | — |
| Claude | Opus 5.5 | B | Sim | Sim | 47/47 | 93,0% | — |
| Gemini | 4 Hydrogen | A | Sim | Sim | 16/16 | 91,5% | Poucos testes (16) |
| Gemini | 4 Hydrogen | B | Sim | Sim | 27/27 | 94,4% | — |
| DeepSeek | DeepSeek-V4.1-Flash-1017 | A | Sim | Sim | 28/30 | 86,6% | (1) contou os 7 dias por data, não por hora (teste do limite inválido); (2) transformou a regra de monopólio, que ele mesmo marcou como dúvida, num teste que falha |
| DeepSeek | DeepSeek-V4.1-Flash-1017 | B | Sim | Sim | 27/27 | 91,5% | — |
| ChatGPT | GPT-6 | A | Sim | Sim | 49/52 | 93,0% | (1) dois testes reservaram às 7h do "dia atual", que já passou (o relógio está em 8h); (2) inventou que a zeladoria não pode reservar |
| ChatGPT | GPT-6 | B | Sim | Sim | 34/34 | 94,4% | — |

Sobre o formato: os 4 modelos responderam só com o arquivo de testes. Claude, DeepSeek e ChatGPT mandaram o código sem bloco de ``` e o Gemini mandou dentro de um bloco; a extração funcionou nos dois casos. Claude e DeepSeek começaram o arquivo com a linha `// arquivo: testes/...`, copiada do prompt; é só um comentário e não atrapalha. Todos mantiveram a preparação do arquivo-base e nenhum testou o texto das mensagens.

Requisitos do caminho A (correção com o gabarito):

| LLM | Completude (÷ 10) | Incorretos | Ambiguidade sinalizada? | Invenções |
|---|---|---|---|---|
| Claude | | | Sim (história "Uso justo" com critérios pendentes + dúvida 1) | |
| Gemini | | | Sim (dúvida "Regra contra monopólio") | |
| DeepSeek | | | Sim (história US06 com critério genérico + dúvida 1) | |
| ChatGPT | | | Sim (história HU10 com critérios a definir + dúvidas 1 e 2) | |

Completude, incorretos e invenções ficam para a correção de treino do grupo: rodem `node avaliacao/anonimizar.mjs --sistema piloto` e corrijam os 4 documentos às cegas (veja `avaliacao/LEIA-ME.md`).

Os 4 documentos vieram com as 3 partes pedidas, nos formatos "Como..., quero..., para..." e "Dado..., quando..., então...", e nenhum inventou telas, banco de dados ou tecnologias.

## Decisões depois do piloto

1. **"a cliente" no P-R: fica como está.** As clientes dos 4 sistemas do estudo são mulheres (Helena, Luiza, Cláudia e Fátima); só o piloto tem um cliente homem, e nenhum modelo se confundiu por isso (o Gemini até chamou o cliente de "Sr. Antônio" nas dúvidas). Trocar o prompt agora obrigaria a refazer o piloto.

2. **Contagem dos dias de antecedência: corrigida nas entrevistas.** Claude e Gemini perguntaram como contar os 7 dias (até o mesmo horário ou até o fim do sétimo dia?), e o DeepSeek escolheu contar por data, o que gerou um teste inválido. Era uma ambiguidade que ninguém planejou e que derruba a validade dos testes. Nos sistemas que contam em horas, a fala da cliente passou a dizer como contar:
   - ReservaLab: "no máximo trinta dias antes, contando da hora do pedido";
   - VetAgenda: "no máximo sessenta dias, contando da hora em que marca";
   - EmprestaCampus: "no máximo quinze dias antes, contando da hora do pedido".

   Os gabaritos e os requisitos de referência foram ajustados. O RU Agendado conta em dias de calendário, mas lá a reserva é para um dia (não tem horário), então não há o que confundir. A entrevista do piloto não foi mudada, porque as conversas já foram feitas.

3. **Testes que dependem do "agora".** O ChatGPT reservou horários do próprio dia que já tinham passado. É um erro do modelo, não do prompt: o arquivo-base diz que o relógio está em 8h. Fica como resultado.

4. **Invenção que vira teste.** No caminho A, regras que o próprio modelo inventou (zeladoria não reserva; limite contra monopólio) viraram testes, que falharam na implementação de referência. É exatamente o efeito que a QP3 estuda: vale citar na Discussão.

## Ajustes nos prompts

| Data | Prompt | O que mudou | Por quê |
|---|---|---|---|
| 04/12/2026 | P-R e P-T | Nenhum | Os 4 modelos seguiram o formato pedido nos dois prompts; os problemas encontrados vieram dos materiais (contagem dos dias) ou dos próprios modelos |

## Congelamento (T26)

Fazer **depois** da conversa que falta (DeepSeek, caminho B), se ela também vier no formato certo:

- [x] Conversa do DeepSeek no caminho B feita e avaliada
- [ ] Prompts finais conferidos pelo grupo
- [ ] Commit "T26: prompts congelados" com a tag `prompts-v1`. Hash: `________`
- [x] Figura dos prompts no artigo conferida com a versão final
