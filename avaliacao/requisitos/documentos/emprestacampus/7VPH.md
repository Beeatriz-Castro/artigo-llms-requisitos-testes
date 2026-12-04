Segue a análise com base apenas no que foi dito na entrevista. Os pontos que a Cláudia deixou em aberto entram como dúvidas, e não como histórias de usuário.

---

## 1. Histórias de usuário

**Papéis:** Estudante, Professor e Técnico do setor. O técnico não faz pedido de empréstimo para si mesmo.

### HU01 – Solicitar empréstimo
**Como** estudante ou professor, **quero** escolher um equipamento, o horário de retirada e o horário de devolução, **para** garantir o equipamento sem depender do caderno ou da planilha.

- **Dado** um solicitante autenticado e um equipamento livre no período, **quando** ele pede um empréstimo que cumpre todas as regras, **então** o empréstimo é registrado e aparece em "meus empréstimos".
- **Dado** um usuário com perfil de técnico, **quando** ele tenta pedir um empréstimo para si, **então** o sistema não permite.

### HU02 – Respeitar a duração permitida
**Como** setor de empréstimo, **quero** que cada empréstimo tenha duração limitada e termine no mesmo dia, **para** que os equipamentos não fiquem presos o dia todo.

- **Dado** um pedido com retirada e devolução em dias diferentes, **quando** é enviado, **então** é recusado.
- **Dado** um pedido de menos de 1 hora, **quando** é enviado, **então** é recusado.
- **Dado** um professor que pede exatamente 6 horas, **quando** envia, **então** o pedido é aceito. Com mais de 6 horas, é recusado.
- **Dado** um estudante que pede exatamente 3 horas, **quando** envia, **então** o pedido é aceito. Com mais de 3 horas, é recusado.

### HU03 – Restringir projetores a professores
**Como** setor, **quero** que só professores possam pegar projetores, **para** cumprir a regra do setor.

- **Dado** um estudante, **quando** ele tenta pedir um projetor, **então** o pedido é recusado.
- **Dado** um estudante, **quando** ele pede um notebook ou uma câmera, **então** o pedido segue as demais regras.
- **Dado** um professor, **quando** ele pede um projetor, **então** o pedido segue as demais regras.

### HU04 – Respeitar a antecedência do pedido
**Como** técnico, **quero** que os pedidos sejam feitos com antecedência mínima e máxima, **para** ter tempo de separar e testar o aparelho e evitar reservas para o semestre inteiro.

- **Dado** que faltam menos de 1 hora para a retirada, **quando** o pedido é enviado, **então** é recusado. Com exatamente 1 hora, é aceito.
- **Dado** uma retirada mais de 15 dias depois do momento do pedido, **quando** o pedido é enviado, **então** é recusado.

### HU05 – Respeitar o horário de funcionamento
**Como** setor, **quero** que a retirada e a devolução aconteçam dentro do expediente, **para** que sempre haja alguém no balcão.

- **Dado** uma retirada ou devolução no sábado ou no domingo, **quando** o pedido é enviado, **então** é recusado.
- **Dado** uma retirada antes das 8h ou uma devolução depois das 20h, **quando** o pedido é enviado, **então** é recusado.
- **Dado** um pedido das 18h às 20h em um dia útil, **quando** é enviado, **então** é aceito.

### HU06 – Evitar conflito de equipamento
**Como** solicitante, **quero** que o sistema impeça dois empréstimos do mesmo equipamento ao mesmo tempo, **para** ter certeza de que ele estará disponível.

- **Dado** um equipamento emprestado das 13h às 15h, **quando** alguém pede das 14h às 16h, **então** o pedido é recusado.
- **Dado** um equipamento emprestado até as 14h, **quando** alguém pede com retirada às 14h, **então** o pedido é aceito, porque os horários podem encostar.

### HU07 – Limitar os empréstimos ativos por pessoa
**Como** setor, **quero** que cada pessoa tenha no máximo 2 empréstimos ativos, **para** que ninguém reserve vários aparelhos de uma vez.

- **Dado** um solicitante com 2 empréstimos ativos ou futuros, **quando** ele faz um terceiro pedido, **então** o pedido é recusado.
- **Dado** que um desses empréstimos terminou ou foi cancelado, **quando** ele faz um novo pedido, **então** o pedido é aceito, se cumprir as demais regras.

### HU08 – Cancelar o próprio empréstimo
**Como** estudante ou professor, **quero** cancelar meu empréstimo pelo sistema, **para** liberar o equipamento quando eu desistir.

- **Dado** que faltam 1 hora ou mais para a retirada, **quando** o solicitante cancela, **então** o empréstimo é cancelado e nenhum e-mail é enviado.
- **Dado** que faltam menos de 1 hora para a retirada, **quando** ele tenta cancelar, **então** o sistema não permite e orienta a falar com um técnico.
- **Dado** um empréstimo de outra pessoa, **quando** ele tenta cancelar, **então** o sistema não permite.

### HU09 – Cancelamento pelo técnico
**Como** técnico, **quero** cancelar qualquer empréstimo a qualquer momento, **para** lidar com imprevistos, como um equipamento que estragou.

- **Dado** qualquer empréstimo, **quando** o técnico o cancela, **então** o empréstimo é cancelado mesmo a menos de 1 hora da retirada.
- **Dado** um cancelamento feito pelo técnico, **quando** ele é concluído, **então** o sistema envia um e-mail avisando o solicitante.

### HU10 – Agenda do dia por equipamento
**Como** técnico do balcão, **quero** ver a agenda do dia de cada equipamento em ordem de horário, **para** saber o que vai sair e preparar os aparelhos.

- **Dado** um dia com vários empréstimos, **quando** o técnico abre a agenda de um equipamento, **então** os empréstimos aparecem em ordem crescente de retirada, com o nome de quem pediu.

### HU11 – Consultar disponibilidade
**Como** usuário, **quero** consultar se um equipamento está livre em um período, **para** decidir o que pedir.

- **Dado** um equipamento e um período, **quando** a consulta é feita, **então** o sistema informa se o equipamento está livre ou ocupado.

### HU12 – Ver meus empréstimos
**Como** estudante ou professor, **quero** ver os meus empréstimos, **para** acompanhar meus horários.

- **Dado** um solicitante autenticado, **quando** ele abre a lista, **então** vê apenas os próprios empréstimos e não vê quem pegou os outros equipamentos.

---

## 2. Requisitos não funcionais

- **RNF01 – Desempenho:** a consulta de disponibilidade deve responder em até 2 segundos, inclusive nos picos de troca de aula.
- **RNF02 – Privacidade e controle de acesso:** só técnicos podem ver quem pegou cada equipamento. Estudantes e professores veem apenas os próprios empréstimos.
- **RNF03 – Retenção:** o histórico de empréstimos deve ser guardado por pelo menos 2 anos, para o controle de patrimônio.
- **RNF04 – Notificação:** o sistema deve conseguir enviar e-mails, por exemplo no cancelamento feito pelo técnico.
- **RNF05 – Autenticação por perfil:** o sistema deve identificar o usuário e o seu perfil (estudante, professor ou técnico), porque as regras dependem disso. Este requisito está implícito na entrevista.

---

## 3. Dúvidas para a próxima reunião

**Pontos que a Cláudia deixou em aberto:**
1. **Atraso:** que punição se aplica, por quanto tempo e quem a aplica? O sistema aplica automaticamente ou é o técnico que decide?
2. **Renovação:** como deve funcionar? Ela precisa seguir as regras de duração, de expediente e de conflito? E a regra de 1 hora de antecedência vale para renovação?
3. **Manutenção:** como se registra um equipamento com defeito? Ele fica bloqueado para novos pedidos? O que acontece com os empréstimos já marcados para ele?
4. **Prioridade (TCC e eventos):** como se comprova esse caso? A prioridade permite tirar o empréstimo de outra pessoa? Ela muda os limites de duração, de antecedência ou de quantidade?

**Regras que precisam ser confirmadas:**
5. Quando um empréstimo deixa de ser "ativo": no horário previsto de devolução ou na devolução de fato? E se o equipamento não for devolvido?
6. O sistema registra a retirada e a devolução reais no balcão? Quem faz esse registro?
7. Os feriados e os recessos acadêmicos fecham o setor? Quem cadastra esses dias?
8. Os horários de retirada e devolução seguem algum intervalo fixo, como de 15 em 15 ou de 30 em 30 minutos?
9. O solicitante escolhe uma unidade específica (por exemplo, o notebook nº 3) ou apenas o tipo de equipamento?
10. Quem cadastra, edita e desativa os equipamentos?
11. O solicitante pode alterar um empréstimo já feito, ou precisa cancelar e pedir de novo?
12. O técnico pode cancelar um empréstimo que já foi retirado? O e-mail de cancelamento precisa trazer o motivo?
13. Pessoas que são estudantes e professores ao mesmo tempo (por exemplo, alunos de pós-graduação que dão aula) seguem qual perfil?
14. O limite de 2 segundos vale para qual volume de acessos simultâneos? A consulta de disponibilidade é feita por todos os usuários ou só no balcão?
15. Depois dos 2 anos, o histórico deve ser apagado ou anonimizado?
16. Como os usuários fazem login? Existe integração com o sistema acadêmico ou com o e-mail institucional?
