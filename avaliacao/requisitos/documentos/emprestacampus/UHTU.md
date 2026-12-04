# EmprestaCampus: análise de requisitos

## 1. Histórias de usuário

**HU01 – Solicitar empréstimo**
Como estudante ou professor, quero escolher um equipamento e informar o horário de retirada e o de devolução, para garantir que o equipamento esteja disponível quando eu precisar.

- Dado um equipamento livre no horário pedido e todas as regras atendidas, quando o solicitante confirma o pedido, então o empréstimo é registrado e o equipamento fica indisponível nesse intervalo.
- Dado um pedido com retirada em um dia e devolução em outro, quando o solicitante tenta confirmar, então o sistema recusa, porque o empréstimo deve começar e terminar no mesmo dia.
- Dado um pedido com duração menor que 1 hora, quando o solicitante tenta confirmar, então o sistema recusa e informa a duração mínima.

**HU02 – Regras por perfil**
Como coordenadora do setor, quero que o sistema aplique limites diferentes para estudantes e professores, para que cada perfil use os equipamentos conforme a política do setor.

- Dado um professor, quando ele pede um empréstimo de até 6 horas, então o pedido é aceito (se as demais regras forem cumpridas).
- Dado um professor, quando ele pede um empréstimo de mais de 6 horas, então o pedido é recusado.
- Dado um estudante, quando ele pede um empréstimo de mais de 3 horas, então o pedido é recusado e o sistema informa o limite de 3 horas.
- Dado um estudante, quando ele tenta pedir um projetor, então o pedido é recusado, porque projetores são só para professores.
- Dado um estudante, quando ele pede um notebook ou uma câmera, então o pedido pode ser aceito.

**HU03 – Antecedência do pedido**
Como técnico do setor, quero que os pedidos sejam feitos com pelo menos 1 hora de antecedência e no máximo 15 dias antes, para ter tempo de separar e testar o aparelho e evitar que alguém reserve o semestre inteiro.

- Dado um pedido cuja retirada começa daqui a menos de 1 hora, quando o solicitante confirma, então o sistema recusa.
- Dado um pedido cuja retirada está a mais de 15 dias da hora do pedido, quando o solicitante confirma, então o sistema recusa.
- Dado um pedido cuja retirada está entre 1 hora e 15 dias da hora do pedido, quando o solicitante confirma, então o pedido é aceito (se as demais regras forem cumpridas).

**HU04 – Horário de funcionamento**
Como técnico do setor, quero que retirada e devolução fiquem dentro do horário do setor, para não haver entregas com o setor fechado.

- Dado um pedido em sábado ou domingo, quando o solicitante confirma, então o sistema recusa.
- Dado um pedido em dia útil com retirada antes das 8h ou devolução depois das 20h, quando o solicitante confirma, então o sistema recusa.
- Dado um pedido de segunda a sexta entre 8h e 20h, quando o solicitante confirma, então o pedido é aceito (se as demais regras forem cumpridas).

**HU05 – Evitar conflito de horário**
Como solicitante, quero que o mesmo equipamento não seja emprestado a duas pessoas no mesmo horário, para ter certeza de que vou recebê-lo.

- Dado um equipamento emprestado das 12h às 14h, quando alguém pede o mesmo equipamento das 13h às 15h, então o sistema recusa por conflito.
- Dado um equipamento emprestado das 12h às 14h, quando alguém pede o mesmo equipamento das 14h às 16h, então o pedido é aceito, porque horários que só se encostam são permitidos.

**HU06 – Limite de empréstimos ativos**
Como coordenadora do setor, quero que cada pessoa tenha no máximo 2 empréstimos ativos, para que ninguém segure vários aparelhos ao mesmo tempo.

- Dado um solicitante com 2 empréstimos ativos (em andamento ou futuros), quando ele faz um novo pedido, então o sistema recusa.
- Dado um solicitante com 2 empréstimos ativos, quando o horário de um deles termina ou um deles é cancelado, então ele pode fazer um novo pedido.

**HU07 – Cancelamento pelo solicitante**
Como solicitante, quero cancelar meu próprio empréstimo, para liberar o equipamento quando desistir.

- Dado um empréstimo que começa daqui a pelo menos 1 hora, quando o solicitante cancela, então o empréstimo é cancelado, o horário fica livre e nenhum e-mail é enviado.
- Dado um empréstimo que começa daqui a menos de 1 hora, quando o solicitante tenta cancelar, então o sistema bloqueia e orienta a falar com um técnico.
- Dado um empréstimo de outra pessoa, quando um solicitante tenta cancelá-lo, então o sistema não permite.

**HU08 – Cancelamento pelo técnico**
Como técnico, quero cancelar qualquer empréstimo a qualquer momento, para lidar com imprevistos, como um equipamento que estragou.

- Dado qualquer empréstimo ativo, quando o técnico o cancela, então o empréstimo é cancelado e o horário fica livre, mesmo faltando menos de 1 hora para a retirada.
- Dado um empréstimo cancelado pelo técnico, quando o cancelamento é confirmado, então o sistema envia um e-mail avisando o solicitante.

**HU09 – Agenda do dia por equipamento**
Como técnico do balcão, quero ver a agenda do dia de cada equipamento em ordem de horário, para saber o que vai sair e quando.

- Dado um dia com empréstimos marcados, quando o técnico abre a agenda, então ele vê, para cada equipamento, os empréstimos daquele dia em ordem crescente de horário e com o nome do solicitante.

**HU10 – Consultar meus empréstimos**
Como estudante ou professor, quero ver os meus empréstimos, para acompanhar o que pedi.

- Dado um solicitante logado, quando ele abre a lista de empréstimos, então vê apenas os próprios empréstimos.

**HU11 – Consultar disponibilidade**
Como solicitante ou técnico, quero ver se um equipamento está livre em um horário, para decidir rápido, principalmente na troca de aula.

- Dado um equipamento e um intervalo, quando o usuário consulta, então o sistema mostra se há disponibilidade em até 2 segundos.

## 2. Requisitos não funcionais

- **Desempenho:** a consulta de disponibilidade responde em no máximo 2 segundos, inclusive nos picos de troca de aula.
- **Privacidade:** só técnicos veem quem pegou cada equipamento. Estudantes e professores veem apenas os próprios empréstimos.
- **Controle de acesso:** perfis distintos (estudante, professor, técnico). Técnicos não fazem pedidos para si mesmos.
- **Retenção de dados:** o histórico de empréstimos fica guardado por pelo menos 2 anos, para o controle de patrimônio.
- **Notificação:** o sistema precisa conseguir enviar e-mail (quando o técnico cancela um empréstimo).
- **Confiabilidade e concorrência:** o sistema deve impedir reservas duplicadas mesmo com pedidos simultâneos, porque o volume cresceu e o problema atual é uma planilha instável.

## 3. Dúvidas para a próxima reunião

**Pontos que a própria Cláudia deixou em aberto:**
1. Atraso na devolução: qual punição (bloqueio, suspensão, advertência)? Por quanto tempo? Como o atraso é registrado?
2. Renovação na hora: pode estender o empréstimo? Os limites de 3h/6h, o horário do setor e os conflitos continuam valendo? A extensão pode ser feita pelo solicitante ou só pelo técnico?
3. Manutenção: como registrar um defeito? O equipamento fica bloqueado para novas reservas? O que acontece com as reservas futuras dele?
4. Prioridade para TCC e eventos: como se comprova? A prioridade passa por cima de reservas já existentes? Muda limites de duração, antecedência ou quantidade?

**Regras que precisam de esclarecimento:**
5. A pessoa escolhe uma unidade específica (o "Notebook 07") ou só o tipo (um notebook qualquer) e o setor define qual?
6. Os limites são inclusivos? Exatamente 1h ou 15 dias de antecedência vale? Cancelar exatamente 1h antes vale? Devolver exatamente às 20h vale?
7. Feriados e recessos acadêmicos: o setor fecha? O sistema precisa de um calendário de dias sem funcionamento?
8. O empréstimo deixa de ser ativo no fim do horário mesmo que o aparelho não tenha sido devolvido? O sistema deve registrar a retirada e a devolução reais no balcão?
9. O que acontece se a pessoa não aparecer para retirar? O empréstimo é cancelado automaticamente depois de um tempo?
10. O técnico pode criar ou editar um empréstimo em nome de um estudante ou professor (por exemplo, atendimento presencial)?
11. O solicitante pode alterar um empréstimo (horário, equipamento) ou precisa cancelar e pedir de novo?
12. Como fica alguém com dois vínculos, como um professor que também é aluno de pós-graduação?
13. Existem outros tipos de equipamento hoje ou previstos para o futuro? Quem cadastra novos equipamentos?

**Pontos técnicos:**
14. Como será o login (conta institucional/SSO do campus)? Quem define o perfil de cada usuário?
15. Outros avisos por e-mail são desejados, como confirmação do pedido ou lembrete de devolução?
16. O que fazer com o histórico depois de 2 anos (apagar, anonimizar, manter)? Os dados do caderno e da planilha atuais precisam ser migrados?
17. Quantos usuários e empréstimos simultâneos são esperados nos picos, para dimensionar a meta de 2 segundos?
18. O sistema precisa funcionar no celular e no computador do balcão?
