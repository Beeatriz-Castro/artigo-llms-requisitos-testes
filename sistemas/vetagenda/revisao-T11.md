# Revisão T11 — VetAgenda (gabarito e entrevista)

**Pré-revisão** feita em 30/11/2026 com apoio do Claude, que também escreveu o material. Ela **não substitui** a revisão independente do Membro 3 e do orientador.

## O que foi conferido

| Verificação | Resultado |
|---|---|
| Todas as falas citadas no gabarito existem na entrevista | OK (19 de 19) |
| Os valores do gabarito batem com o código: consulta 30 min, vacina 15, retorno 20; tutor com 2 h; 60 dias; 8h–18h com almoço 12h–13h; sábado 8h–12h; 2 atendimentos futuros por animal; cancelamento até 24 h antes | OK |
| Cada RF tem testes de referência, e todos os limites do gabarito têm teste | OK (10 blocos, 59 testes, 100% no Stryker) |
| Todo RF tem mutantes que só um teste da própria regra mata (não triviais) | OK (de 3 no RF01 a 31 no RF06) |
| Os requisitos de referência cobrem todos os limites, sem ambiguidades, marcações (RF, AMB) ou nomes do código | OK (10 histórias, 55 critérios, 3 RNF) |
| As 4 ambiguidades aparecem na entrevista sem resposta, e nenhuma está nos requisitos de referência | OK |
| A entrevista enviada às LLMs não tem marcações | OK |
| Os testes passam em qualquer fuso horário | **Corrigido** (item 1) |

## Problemas encontrados

1. **Corrigido: fuso horário dos testes (vale para os três sistemas).** Em fusos com horário de verão, como EUA e Europa, a troca de horário em março tira uma hora da conta. Com isso, o teste de "mais de 60 dias" do VetAgenda e o de "mais de 30 dias" do ReservaLab falhavam. Em Fortaleza tudo passava, mas quem fosse replicar o estudo no exterior veria falhas. O `jest.config.js` de cada sistema agora fixa o fuso `America/Fortaleza`. Conferido em Nova York, Lisboa e Tóquio: tudo passa, e o Stryker continua com 100%.

2. **Corrigido: horário de abertura no sábado.** A entrevista dizia "Sábado é só de manhã, até o meio-dia", sem dizer a que horas abre. O gabarito e o código usam 8h. A fala passou a ser "Sábado é só de manhã, das oito ao meio-dia", igual ao estilo do ReservaLab. A entrevista ainda não foi enviada às LLMs, então a mudança é segura.

3. **Para confirmar: "encaixa" no RF04 e no AMB01.** A palavra aparece na exceção da recepção ("Na recepção a gente encaixa") e na ambiguidade da emergência ("emergência a gente sempre encaixa"). Uma LLM pode misturar as duas coisas. Acrescentei ao gabarito, logo depois da tabela de ambiguidades, uma regra de pontuação que separa os dois casos. Os revisores precisam concordar com ela.

4. **Observação: dificuldade em relação ao ReservaLab.** O VetAgenda tem mais regras implícitas: o conflito por animal (RF06), o aviso só quando a recepção cancela (RF09) e a exceção da recepção meio escondida (RF04). Também tem mais mutantes: 234 contra 196. O artigo diz que os sistemas têm "dificuldade semelhante". Vale os revisores avaliarem se a diferença é aceitável ou se alguma regra deve ficar mais explícita.

5. **Observação: validações fora da entrevista.** Como no ReservaLab, 19 dos 234 mutantes estão em validações que a cliente não pediu (ids inexistentes e cancelar duas vezes). Eles estão marcados como "fora da entrevista" e não entram na cobertura de requisitos (T27). Nada a mudar.

6. **Corrigido depois do piloto (04/12/2026): contagem dos 60 dias.** No piloto, os modelos tiveram dúvida sobre como contar os dias de antecedência, e um deles escreveu um teste inválido por isso. A fala passou a ser "no máximo sessenta dias, contando da hora em que marca", que é como o código conta. O gabarito e os requisitos de referência foram ajustados.

## Revisão independente (Membro 3 e orientador)

Leiam primeiro **só a entrevista** (`materiais/entrevista.md`), como se fossem analistas, e anotem as regras e as dúvidas que encontrarem. Só depois abram o gabarito e comparem:

- [ ] Há alguma regra na entrevista que não está no gabarito?
- [ ] Alguma regra do gabarito ficou difícil ou fácil demais de encontrar?
- [ ] As 4 ambiguidades são de fato ambíguas? Alguma outra fala ficou ambígua sem querer?
- [ ] Concordam com a pontuação 2/1/0 de cada item?
- [ ] Concordam com a regra do item 3 ("encaixa")?
- [ ] A dificuldade está próxima da do ReservaLab (item 4)?

Anotem as respostas e as mudanças pedidas abaixo.

### Comentários

-

### Aprovação

- Membro 3: ____________________ Data: ________
- Orientador: ____________________ Data: ________
