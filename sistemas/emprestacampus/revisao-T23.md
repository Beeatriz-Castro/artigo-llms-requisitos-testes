# Revisão T23 — EmprestaCampus (gabarito e entrevista)

**Pré-revisão** feita em 04/12/2026 com apoio do Claude. O material (entrevista, gabarito e código de referência) foi escrito pelo Membro 4. Ela **não substitui** a revisão independente de Maria Beatriz e do orientador.

## O que foi conferido

| Verificação | Resultado |
|---|---|
| Todas as falas citadas no gabarito existem na entrevista | OK (17 de 17) |
| Os valores do gabarito batem com o código: de 1 a 6 horas no mesmo dia; estudante sem projetor e com até 3 horas; de 1 hora a 15 dias de antecedência (contando da hora do pedido); segunda a sexta, 8h–20h; sem sobreposição por equipamento (encostados permitidos); 2 empréstimos ativos por pessoa; cancelamento até 1 hora antes; aviso só quando o técnico cancela | OK |
| Cada RF tem testes de referência, e todos os limites do gabarito têm teste | OK (10 blocos, 40 testes, 100% no Stryker) |
| Todo RF tem mutantes que só um teste da própria regra mata (não triviais) | OK (de 3 no RF01 a 23 no RF06) |
| Os requisitos de referência (caminho B) cobrem todos os limites, sem ambiguidades, marcações (RF, AMB) ou nomes do código | OK (corrigido na pré-revisão, item 2) |
| As 4 ambiguidades aparecem na entrevista sem resposta, e nenhuma está nos requisitos de referência | OK |
| A entrevista enviada às LLMs não tem marcações | OK |
| Tamanho parecido com o dos outros sistemas | OK nas palavras (727; ReservaLab 712), mas com menos falas (19; ReservaLab 26) — ver item 5 |
| Os testes passam em qualquer fuso horário | OK (conferido em Nova York e Tóquio) |

## Problemas encontrados

1. **Corrigido (T27): mensagens de erro e duas marcações.** As mensagens de erro contavam no Stryker (31 dos 262 mutantes) e o prompt pede às LLMs que não testem o texto das mensagens — o sistema sairia com nota menor por um motivo sem relação com as LLMs. Elas foram para um bloco ignorado pelo Stryker, como nos outros sistemas. A criação do empréstimo estava marcada como RF07 (o certo é RF01) e a devolução do cancelamento como RF09 (o certo é RF08). Agora são 243 mutantes, 1 equivalente.

2. **Corrigido: requisitos de referência.** O arquivo do caminho B tinha uma seção "Dúvidas em Aberto" com as 4 ambiguidades, os números do gabarito nos títulos (RF/RNF) e o título "Requisitos de Referência", que revela a condição do experimento. A seção foi removida e os títulos ficaram como nos outros sistemas ("HU-01", "RNF-01", "EmprestaCampus — Requisitos"). As regras não mudaram.

3. **Corrigido: arquivo-base de testes, interface e cabeçalho da entrevista.** O arquivo-base trazia um teste pronto ("exemplo de solicitação válida"), que as LLMs copiariam e que contaria como teste delas; ficou com o `test.todo` e as mesmas instruções dos outros sistemas (verificar só o campo `ok`, não testar mensagens). A interface ganhou o mesmo cabeçalho e a descrição de cada operação. A entrevista começava com o bloco de configuração do PDF (`geometry`, `fontsize`...), que ia junto no prompt; ficou com o mesmo cabeçalho dos outros sistemas.

4. **Corrigido depois do piloto: contagem dos 15 dias.** A fala passou a ser "no máximo quinze dias antes, contando da hora do pedido", como nos outros sistemas que contam em horas. O gabarito foi atualizado.

5. **Para decidir: as 4 ambiguidades estão juntas e "telegrafadas" numa única fala.** As quatro ambiguidades (AMB01–AMB04) aparecem todas na última fala da Cláudia, que ainda vem emoldurada dos dois lados: abre com "Tem algumas coisas que a gente ainda precisa acertar bem" e fecha com "Mas esses detalhes a gente vê com calma depois". Fica quase uma lista rotulada de pendências — bem mais fácil de achar do que nos outros sistemas, onde as ambiguidades aparecem soltas no meio da conversa. Isso também explica a entrevista ter menos falas (19 contra 26 do ReservaLab) com um número de palavras parecido. O risco é inflar a métrica de "ambiguidades sinalizadas" do EmprestaCampus e prejudicar a comparação entre os sistemas.
   **Sugestão:** espalhar as 4 falas pela conversa (por exemplo, a punição por atraso junto da fala de devolução/cancelamento, e a prioridade do TCC junto da fala de conflito de horário) e tirar a abertura "a gente ainda precisa acertar bem" e o fecho "esses detalhes a gente vê com calma depois". Se mudar, atualize os trechos de AMB01–AMB04 no gabarito.

6. **Observação: o RF03 junta duas restrições (sem projetor + até 3 horas) num requisito só.** Segue o padrão do ReservaLab (o RF03 de lá também junta duas), e a pontuação cobre isso (2 = as duas, 1 = só uma). Nada a mudar, mas os revisores precisam concordar, porque uma LLM que registre só uma das restrições fica com nota 1.

7. **Observação: no RF07 a liberação do limite é no fim, não no início.** A fala "quando o horário termina ou quando cancela, libera" faz o empréstimo deixar de contar no horário de **fim** — diferente do ReservaLab e do RU Agendado, onde a liberação é no início. Está coerente com a entrevista; é só não confundir com os outros sistemas na hora de revisar o gabarito e os testes.

8. **Observação: interface diferente dos outros sistemas.** O resultado usa `dados` (e não `valor`), e o notificador usa `enviar(destinatario, assunto, mensagem)`. Como as LLMs recebem a interface, isso não é problema. Além disso, o sistema devolve os próprios objetos internos, e não cópias; um teste que alterasse um empréstimo devolvido mudaria o estado do sistema. É improvável, então nada a mudar, mas vale saber.

## Revisão independente (Maria Beatriz e orientador)

Leiam primeiro **só a entrevista** (`materiais/entrevista.md`), como se fossem analistas, e anotem as regras e as dúvidas que encontrarem. Só depois abram o gabarito e comparem:

- [ ] Há alguma regra na entrevista que não está no gabarito?
- [ ] Alguma regra do gabarito ficou difícil ou fácil demais de encontrar?
- [ ] As 4 ambiguidades são de fato ambíguas? Alguma outra fala ficou ambígua sem querer?
- [ ] Concordam com a pontuação 2/1/0 de cada item?
- [ ] Decidiram sobre o item 5 (ambiguidades juntas no fim)?

Anotem as respostas e as mudanças pedidas abaixo.

### Comentários

-

### Aprovação

- Maria Beatriz: ____________________ Data: ________
- Orientador: ____________________ Data: ________
