# Revisão T17 — RU Agendado (gabarito e entrevista)

**Pré-revisão** feita em 04/12/2026 com apoio do Claude, que também escreveu a entrevista, o gabarito e o código de referência. Ela **não substitui** a revisão independente do Membro 4 e do orientador.

## O que foi conferido

| Verificação | Resultado |
|---|---|
| Todas as falas citadas no gabarito existem na entrevista | OK (19 de 19) |
| Os valores do gabarito batem com o código: almoço até 9h e jantar até 15h; no máximo 7 dias de calendário; almoço de segunda a sábado, jantar de segunda a sexta; vagas por refeição; 4 reservas futuras por pessoa; servidor só almoça e não reserva no sábado | OK |
| Cada RF tem testes de referência, e todos os limites do gabarito têm teste | OK (10 blocos, 43 testes, 100% no Stryker) |
| Todo RF tem mutantes que só um teste da própria regra mata (não triviais) | OK (de 1 no RF09 a 18 no RF02 e no RF07) |
| Os requisitos de referência (escritos pelo grupo) cobrem todos os limites, sem ambiguidades, marcações (RF, AMB) ou nomes do código | OK (10 histórias, 39 critérios, 3 RNF) |
| As 4 ambiguidades aparecem na entrevista sem resposta, e nenhuma está nos requisitos de referência | OK |
| A entrevista enviada às LLMs não tem marcações | OK |
| Tamanho parecido com o dos outros sistemas | OK (660 palavras e 26 falas; ReservaLab 701 e 26) |
| Os testes passam em qualquer fuso horário | OK (conferido em Nova York e Tóquio) |

## Problemas encontrados

1. **Corrigido depois do piloto: contagem dos 7 dias.** No piloto, os modelos tiveram dúvida sobre como contar os dias de antecedência. No RU a reserva é para um dia inteiro, então a regra é por data, e a fala passou a dar um exemplo: "sete dias: se hoje é segunda, dá pra reservar até a outra segunda." O gabarito foi atualizado.

2. **Corrigido: RF09 sem mutante próprio.** O envio do e-mail de confirmação não tinha nada que o Stryker pudesse alterar. Os dois mutantes atribuídos ao RF09 eram, na verdade, do `return` logo abaixo. O envio foi para um método próprio, como no ReservaLab, e agora o RF09 tem um mutante que só um teste da confirmação mata.

3. **Observação: dois mutantes equivalentes.** O de sempre (a lista vazia no começo) e um novo: contar os ids para trás (R1, R0, R-1...) não muda nada, porque eles continuam únicos e o formato do id não é especificado. Os dois estão em `referencia/mutantes-equivalentes.json`, com o motivo.

4. **Observação: o RF04 e o RF08 usam o mesmo horário (9h e 15h).** No código são duas constantes separadas, para que um teste de cancelamento não conte como cobertura do prazo de reserva, e vice-versa.

## Revisão independente (Membro 4 e orientador)

Leiam primeiro **só a entrevista** (`materiais/entrevista.md`), como se fossem analistas, e anotem as regras e as dúvidas que encontrarem. Só depois abram o gabarito e comparem:

- [ ] Há alguma regra na entrevista que não está no gabarito?
- [ ] Alguma regra do gabarito ficou difícil ou fácil demais de encontrar?
- [ ] As 4 ambiguidades são de fato ambíguas? Alguma outra fala ficou ambígua sem querer?
- [ ] Concordam com a pontuação 2/1/0 de cada item?
- [ ] A dificuldade está próxima da do ReservaLab?

Anotem as respostas e as mudanças pedidas abaixo.

### Comentários

-

### Aprovação

- Membro 4: ____________________ Data: ________
- Orientador: ____________________ Data: ________
