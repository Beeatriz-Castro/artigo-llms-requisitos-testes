# EmprestaCampus: análise de requisitos

## 1. Histórias de usuário

**Papéis:** Solicitante (estudante ou professor) e Técnico do setor. O técnico não faz pedidos de empréstimo para si.

---

**HU01: Solicitar empréstimo**
Como solicitante (estudante ou professor), quero escolher um equipamento e informar o horário de retirada e o de devolução, para garantir o equipamento sem depender do caderno e da planilha.

- Dado um equipamento livre no período pedido e um pedido que cumpre todas as regras, quando o solicitante confirma, então o empréstimo é registrado como agendado.
- Dado que a retirada e a devolução cairiam em dias diferentes, quando o solicitante confirma, então o pedido é recusado com a mensagem de que o empréstimo deve ser no mesmo dia.
- Dado um usuário com perfil de técnico, quando ele tenta criar um pedido para si mesmo, então o sistema não oferece essa opção.

**HU02: Respeitar a duração permitida**
Como coordenadora do setor, quero que a duração dos empréstimos tenha limites, para que o esforço do atendimento compense e o equipamento não fique preso o dia todo.

- Dado um pedido com menos de 1 hora, quando o solicitante confirma, então o pedido é recusado.
- Dado um professor que pede mais de 6 horas, quando ele confirma, então o pedido é recusado.
- Dado um estudante que pede mais de 3 horas, quando ele confirma, então o pedido é recusado.
- Dado um professor que pede exatamente 6 horas, ou um estudante que pede exatamente 3 horas, quando confirma, então o pedido é aceito (se cumprir as demais regras).

**HU03: Restringir equipamentos por perfil**
Como coordenadora do setor, quero que projetores fiquem disponíveis apenas para professores, para seguir a política do setor.

- Dado um estudante, quando ele tenta pedir um projetor, então o pedido é recusado (ou o projetor nem aparece como opção).
- Dado um estudante, quando ele pede um notebook ou uma câmera, então o pedido segue para as demais validações.
- Dado um professor, quando ele pede um projetor, notebook ou câmera, então o pedido segue para as demais validações.

**HU04: Respeitar a antecedência do pedido**
Como técnico, quero que os pedidos cheguem com antecedência mínima, para ter tempo de separar e testar o aparelho, e com antecedência máxima, para que ninguém reserve o semestre inteiro.

- Dado um pedido cuja retirada é em menos de 1 hora a partir do momento do pedido, quando o solicitante confirma, então o pedido é recusado.
- Dado um pedido cuja retirada é em mais de 15 dias a partir do momento do pedido, quando o solicitante confirma, então o pedido é recusado.
- Dado um pedido cuja retirada fica entre 1 hora e 15 dias depois do momento do pedido, quando o solicitante confirma, então essa regra é considerada cumprida.

**HU05: Respeitar o horário de funcionamento**
Como técnico, quero que retirada e devolução aconteçam dentro do expediente, para que haja sempre alguém no balcão para atender.

- Dado um pedido com retirada ou devolução no sábado ou no domingo, quando o solicitante confirma, então o pedido é recusado.
- Dado um pedido com retirada antes das 8h ou devolução depois das 20h, quando o solicitante confirma, então o pedido é recusado.
- Dado um pedido de segunda a sexta, entre 8h e 20h (por exemplo, das 18h às 20h), quando o solicitante confirma, então essa regra é considerada cumprida.

**HU06: Impedir conflito de horário no mesmo equipamento**
Como solicitante, quero ter certeza de que o equipamento estará livre no horário que escolhi, para não encontrar o aparelho com outra pessoa.

- Dado um empréstimo do mesmo equipamento que se sobrepõe ao período pedido, quando o solicitante confirma, então o pedido é recusado.
- Dado um empréstimo do mesmo equipamento que termina às 14h, quando outro solicitante pede o equipamento a partir das 14h, então o pedido é aceito.
- Dado um empréstimo cancelado naquele período, quando outro solicitante pede o mesmo horário, então o cancelamento não impede o novo pedido.

**HU07: Limitar empréstimos simultâneos por pessoa**
Como coordenadora do setor, quero limitar a quantidade de empréstimos por pessoa, para evitar que alguém reserve vários aparelhos de uma vez.

- Dado um solicitante com 2 empréstimos ativos (em andamento ou agendados para o futuro), quando ele tenta fazer um novo pedido, então o pedido é recusado.
- Dado um solicitante com 1 empréstimo ativo, quando ele faz um novo pedido válido, então o pedido é aceito.
- Dado um solicitante com 2 empréstimos ativos, quando um deles é cancelado ou chega ao fim do horário, então ele pode fazer um novo pedido.

**HU08: Cancelar o próprio empréstimo**
Como solicitante, quero cancelar o meu empréstimo pelo sistema, para liberar o equipamento quando eu desistir.

- Dado um empréstimo do próprio solicitante com retirada em 1 hora ou mais, quando ele cancela, então o empréstimo é cancelado e nenhum e-mail é enviado.
- Dado um empréstimo com retirada em menos de 1 hora, quando o solicitante tenta cancelar, então o sistema bloqueia e o orienta a procurar um técnico.
- Dado um empréstimo de outra pessoa, quando o solicitante tenta cancelá-lo, então a ação não é permitida.

**HU09: Cancelamento pelo técnico, com aviso**
Como técnico, quero cancelar qualquer empréstimo a qualquer momento, para lidar com imprevistos, como um equipamento que estragou.

- Dado qualquer empréstimo ativo, quando o técnico o cancela (mesmo a menos de 1 hora da retirada), então o empréstimo é cancelado.
- Dado um cancelamento feito pelo técnico, quando ele é concluído, então o sistema envia um e-mail avisando o solicitante.

**HU10: Agenda do dia por equipamento**
Como técnico do balcão, quero ver a agenda do dia de cada equipamento em ordem de horário, para saber o que vai sair e quando.

- Dado que há empréstimos no dia, quando o técnico consulta a agenda, então ela mostra para cada equipamento os empréstimos em ordem crescente de horário de retirada, com o nome do solicitante.
- Dado um empréstimo cancelado, quando o técnico consulta a agenda, então ele não aparece como saída prevista.

**HU11: Consultar a disponibilidade**
Como solicitante ou técnico, quero consultar a disponibilidade dos equipamentos, para escolher um horário livre.

- Dado um equipamento e uma data, quando o usuário consulta a disponibilidade, então o sistema mostra os horários livres e os ocupados.
- Dado um estudante que faz a consulta, quando ele vê o resultado, então não aparece quem pegou os horários ocupados.

**HU12: Ver os próprios empréstimos**
Como solicitante, quero ver a lista dos meus empréstimos, para acompanhar o que tenho agendado.

- Dado um solicitante autenticado, quando ele abre "Meus empréstimos", então só aparecem os empréstimos feitos por ele.

---

## 2. Requisitos não funcionais

- **RNF01 – Desempenho:** a consulta de disponibilidade deve responder em no máximo 2 segundos, inclusive nos picos da troca de aula.
- **RNF02 – Privacidade e controle de acesso:** só os técnicos podem ver quem pegou cada equipamento. Estudantes e professores veem apenas os próprios empréstimos. Isso exige que cada pessoa se identifique no sistema com o seu perfil.
- **RNF03 – Retenção de dados:** o histórico de empréstimos deve ser guardado por no mínimo 2 anos, para o controle de patrimônio.
- **RNF04 – Notificação:** o sistema deve enviar e-mail ao solicitante quando um técnico cancelar o empréstimo dele.
- **RNF05 – Integridade e concorrência:** dois pedidos simultâneos nunca podem resultar em duas reservas sobrepostas do mesmo equipamento.

## 3. Dúvidas para a próxima reunião

**Regras já definidas, mas que precisam de detalhe**
1. Ao escolher, a pessoa escolhe uma **unidade específica** (por exemplo, "Notebook 07") ou um **tipo** de equipamento, com o setor atribuindo a unidade?
2. Os limites são **inclusivos**? Por exemplo: um pedido feito exatamente 1h antes da retirada é aceito? E um feito exatamente 15 dias antes? E o cancelamento exatamente 1h antes?
3. Os horários são livres (por exemplo, 9h17) ou em intervalos fixos (de hora em hora, de meia em meia hora)?
4. Feriados e recessos acadêmicos também bloqueiam pedidos? Quem cadastra essas datas?
5. O limite de 2 empréstimos ativos considera o fim do **horário agendado** ou a **devolução de fato**? Se alguém atrasar a devolução, o empréstimo continua contando como ativo?
6. Quando o técnico cancela, o e-mail deve trazer o motivo? Deve sugerir outro equipamento?
7. Um técnico pode registrar um pedido **em nome** de um estudante ou professor (por exemplo, no balcão)? Nesse caso, as regras de antecedência e limites valem?
8. O sistema deve registrar a retirada e a devolução reais (check-in e check-out no balcão) ou apenas o agendamento?
9. Como estudantes, professores e técnicos entram no sistema? Usa-se o login institucional (matrícula/SIAPE)? Quem cadastra os técnicos?
10. Quem cadastra, edita ou desativa equipamentos? Um equipamento pode ficar indisponível temporariamente?
11. Os 2 anos de histórico incluem os empréstimos cancelados? O que acontece com os dados depois desse prazo?
12. Quantos equipamentos e usuários existem hoje, e quantos pedidos chegam no pico? Isso serve para dimensionar o requisito de 2 segundos.

**Temas que a cliente levantou e deixou para depois**
13. **Atraso:** qual é a punição (bloqueio por X dias, advertência, outra)? Ela é automática? Há tolerância de alguns minutos? O sistema deve avisar a pessoa antes do fim do prazo?
14. **Renovação:** a renovação pode ser feita pelo próprio usuário ou só pelo técnico? Ela precisa respeitar os limites de 3h/6h somando o tempo original? E se houver outra reserva logo depois?
15. **Manutenção:** o técnico registra o defeito na devolução? O equipamento fica bloqueado para novos pedidos? O que acontece com as reservas futuras dele? Há histórico de manutenção?
16. **Prioridade (TCC e eventos):** como a pessoa comprova essa condição? A prioridade permite passar por cima de uma reserva já feita, ou só flexibilizar regras (antecedência, duração, quantidade)? Quem aprova?
