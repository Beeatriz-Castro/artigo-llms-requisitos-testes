# ReservaLab — Requisitos

## Contexto

O ReservaLab é o sistema de reserva dos laboratórios do campus. Hoje há seis laboratórios: dois de informática, um de química, um de física e dois de eletrônica. Cada laboratório tem um técnico responsável, com seu próprio e-mail. Professores e monitores fazem as reservas; a coordenação de laboratórios acompanha e pode cancelar reservas.

## Histórias de usuário

**HU-01:** Como professor, quero reservar um laboratório escolhendo o laboratório, o dia, o horário de início e o horário de fim, para não depender de pedidos por e-mail à coordenação.

Somente professores e monitores fazem reservas; alunos comuns e a coordenação não.

- Dado um professor e um laboratório livre, quando ele pede uma reserva que cumpre todas as regras, então a reserva é aceita e fica ativa.
- Dado um membro da coordenação, quando ele tenta fazer uma reserva, então a reserva é recusada.

**HU-02:** Como coordenadora, quero que cada reserva tenha no máximo quatro horas, para que ninguém fique com o laboratório o dia todo.

- Dado um professor, quando ele pede uma reserva de exatamente 4 horas, então a reserva é aceita.
- Dado um professor, quando ele pede uma reserva de mais de 4 horas, então a reserva é recusada.

**HU-03:** Como monitor, quero reservar um laboratório de informática por até duas horas, para fazer plantões de dúvidas.

- Dado um monitor, quando ele pede uma reserva de exatamente 2 horas em um laboratório de informática, então a reserva é aceita.
- Dado um monitor, quando ele pede uma reserva de mais de 2 horas, então a reserva é recusada.
- Dado um monitor, quando ele pede uma reserva em um laboratório que não é de informática, então a reserva é recusada.
- Dado um professor, quando ele pede uma reserva de 3 horas em um laboratório que não é de informática, então a reserva é aceita, porque as regras de monitor não valem para professores.

**HU-04:** Como coordenadora, quero que as reservas sejam pedidas com pelo menos 24 horas e no máximo 30 dias de antecedência, para que o técnico possa preparar o laboratório e ninguém reserve e esqueça.

- Dado que faltam exatamente 24 horas para o início, quando o professor pede a reserva, então ela é aceita.
- Dado que faltam menos de 24 horas para o início, quando o professor pede a reserva, então ela é recusada.
- Dado que faltam exatamente 30 dias (contados a partir da hora do pedido) para o início, quando o professor pede a reserva, então ela é aceita.
- Dado que faltam mais de 30 dias para o início, quando o professor pede a reserva, então ela é recusada.

**HU-05:** Como coordenadora, quero que as reservas fiquem inteiras dentro do horário de funcionamento dos laboratórios, para que ninguém reserve um laboratório fechado.

O funcionamento é de segunda a sexta, das 7h às 22h; no sábado, das 7h ao meio-dia; no domingo, fechado.

- Dado um dia de segunda a sexta, quando o professor pede uma reserva das 7h às 9h, então ela é aceita.
- Dado um dia de segunda a sexta, quando o professor pede uma reserva das 20h às 22h, então ela é aceita.
- Dado um dia de segunda a sexta, quando o professor pede uma reserva que começa antes das 7h, então ela é recusada.
- Dado um dia de segunda a sexta, quando o professor pede uma reserva que termina depois das 22h, então ela é recusada.
- Dado um sábado, quando o professor pede uma reserva das 8h ao meio-dia, então ela é aceita.
- Dado um sábado, quando o professor pede uma reserva que termina depois do meio-dia, então ela é recusada.
- Dado um domingo, quando o professor pede uma reserva em qualquer horário, então ela é recusada.
- Dado um pedido que começa em um dia e termina no dia seguinte, quando o professor pede a reserva, então ela é recusada.

**HU-06:** Como professor, quero que o sistema recuse reservas em horários já ocupados no mesmo laboratório, para não haver duas turmas no mesmo lugar.

- Dado um laboratório reservado das 10h às 12h, quando outro professor pede o mesmo laboratório das 11h às 13h, então a reserva é recusada.
- Dado um laboratório reservado das 10h às 12h, quando outro professor pede o mesmo laboratório das 9h às 11h, então a reserva é recusada.
- Dado um laboratório reservado das 10h às 12h, quando outro professor pede o mesmo laboratório das 12h às 13h, então a reserva é aceita, porque começa quando a outra termina.
- Dado um laboratório reservado das 10h às 12h, quando outro professor pede o mesmo laboratório das 8h às 10h, então a reserva é aceita, porque termina quando a outra começa.
- Dado um laboratório reservado das 10h às 12h, quando outro professor pede outro laboratório no mesmo horário, então a reserva é aceita.
- Dado que a reserva das 10h às 12h foi cancelada, quando outro professor pede o mesmo laboratório nesse horário, então a reserva é aceita.

**HU-07:** Como coordenadora, quero que cada pessoa tenha no máximo três reservas futuras ao mesmo tempo, para evitar que alguém reserve o semestre inteiro e não use.

- Dado um professor com três reservas futuras, quando ele pede uma quarta, então ela é recusada.
- Dado um professor com três reservas futuras, quando outro professor pede uma reserva, então ela é aceita, porque o limite é por pessoa.
- Dado um professor com três reservas futuras, quando ele cancela uma delas e pede outra, então a nova reserva é aceita.
- Dado um professor com três reservas, quando uma delas já começou e ele pede outra, então a nova reserva é aceita.

**HU-08:** Como professor, quero cancelar minhas reservas até duas horas antes do início, para liberar o laboratório quando não for usá-lo.

Depois desse prazo, só a coordenação cancela, e ela pode cancelar qualquer reserva a qualquer momento (por exemplo, quando falta energia).

- Dado que faltam exatamente 2 horas para o início, quando quem fez a reserva pede o cancelamento, então a reserva é cancelada.
- Dado que faltam menos de 2 horas para o início, quando quem fez a reserva pede o cancelamento, então o cancelamento é recusado.
- Dado uma reserva feita por outro professor, quando um professor tenta cancelá-la, então o cancelamento é recusado.
- Dado que faltam menos de 2 horas para o início, ou que a reserva já começou, quando a coordenação pede o cancelamento, então a reserva é cancelada.

**HU-09:** Como técnico de laboratório, quero ser avisado sempre que uma reserva do meu laboratório for cancelada, para não preparar o laboratório à toa.

- Dado uma reserva em um laboratório, quando ela é cancelada, então o técnico daquele laboratório recebe um aviso no seu e-mail.
- Dado um pedido de cancelamento que é recusado, quando o sistema recusa o pedido, então ninguém é avisado.

**HU-10:** Como coordenadora, quero ver as reservas de um laboratório em um dia, em ordem de horário, para organizar o trabalho com os técnicos.

- Dado um laboratório com várias reservas em um dia, quando a coordenadora consulta esse laboratório nesse dia, então vê as reservas em ordem de horário de início.
- Dado um laboratório com uma reserva cancelada nesse dia, quando a coordenadora faz a consulta, então a reserva cancelada não aparece.
- Dado que há reservas de outros laboratórios ou de outros dias, quando a coordenadora consulta um laboratório em um dia, então essas reservas não aparecem.

## Requisitos não funcionais

**RNF-01:** O sistema deve poder ser usado pelo celular, já que a maioria dos professores vai reservar entre uma aula e outra.

**RNF-02:** O acesso deve usar o login institucional da universidade, sem exigir uma nova senha.

**RNF-03:** As reservas devem ficar guardadas por pelo menos um ano, para gerar o histórico de uso pedido pela direção.
