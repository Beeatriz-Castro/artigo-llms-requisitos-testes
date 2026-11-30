# LavaFácil — Requisitos

## Contexto

O LavaFácil é o sistema de reserva das quatro máquinas de lavar da residência universitária. Os moradores reservam e cancelam pelo celular; a zeladoria acompanha as reservas e pode cancelar qualquer uma.

## Histórias de usuário

**HU-01:** Como morador, quero reservar uma máquina livre escolhendo a máquina e o horário de início, para não depender da folha na porta da lavanderia.

Cada lavagem dura exatamente 1 hora; o horário de fim é calculado pelo sistema.

- Dado uma máquina livre, quando o morador pede uma reserva que cumpre todas as regras, então a reserva é aceita, fica ativa e termina 1 hora depois do início.
- Dado uma máquina reservada das 10h às 11h, quando outro morador pede a mesma máquina às 10h30, então a reserva é recusada.
- Dado uma máquina reservada das 10h às 11h, quando outro morador pede a mesma máquina às 9h30, então a reserva é recusada.
- Dado uma máquina reservada das 10h às 11h, quando outro morador pede a mesma máquina às 11h, então a reserva é aceita, porque começa quando a outra termina.
- Dado uma máquina reservada das 10h às 11h, quando outro morador pede a mesma máquina às 9h, então a reserva é aceita, porque termina quando a outra começa.
- Dado uma máquina reservada das 10h às 11h, quando outro morador pede outra máquina às 10h, então a reserva é aceita.
- Dado que a reserva das 10h às 11h foi cancelada, quando outro morador pede a mesma máquina às 10h, então a reserva é aceita.

**HU-02:** Como zelador, quero que as lavagens fiquem inteiras dentro do horário da lavanderia e sejam reservadas com no máximo 7 dias de antecedência, para poder trancar a porta às 22h e evitar reservas esquecidas.

A lavanderia funciona todos os dias, inclusive sábado e domingo, das 7h às 22h.

- Dado um dia qualquer, quando o morador pede uma reserva às 7h, então ela é aceita.
- Dado um dia qualquer, quando o morador pede uma reserva que começa antes das 7h, então ela é recusada.
- Dado um dia qualquer, quando o morador pede uma reserva às 21h (termina às 22h), então ela é aceita.
- Dado um dia qualquer, quando o morador pede uma reserva às 21h30 (terminaria às 22h30), então ela é recusada.
- Dado um sábado ou um domingo, quando o morador pede uma reserva dentro do horário, então ela é aceita.
- Dado que faltam exatamente 7 dias para o início, quando o morador pede a reserva, então ela é aceita.
- Dado que faltam mais de 7 dias para o início, quando o morador pede a reserva, então ela é recusada.
- Dado que o início é exatamente o momento atual, quando o morador pede a reserva, então ela é aceita.
- Dado um horário de início que já passou, quando o morador pede a reserva, então ela é recusada.

**HU-03:** Como morador, quero cancelar a minha reserva enquanto a lavagem não começou, para liberar a máquina quando desistir.

A zeladoria cancela qualquer reserva a qualquer momento (por exemplo, quando uma máquina quebra), e então o morador dono da reserva recebe um e-mail.

- Dado que falta 1 minuto para o início, quando o dono da reserva pede o cancelamento, então a reserva é cancelada.
- Dado que a lavagem já começou, quando o dono da reserva pede o cancelamento, então o cancelamento é recusado.
- Dado uma reserva de outro morador, quando um morador tenta cancelá-la, então o cancelamento é recusado.
- Dado que a lavagem já começou, quando a zeladoria pede o cancelamento, então a reserva é cancelada.
- Dado uma reserva, quando a zeladoria a cancela, então o morador dono da reserva recebe um aviso no seu e-mail.
- Dado uma reserva, quando o próprio morador a cancela, então ninguém é avisado.
- Dado um pedido de cancelamento que é recusado, quando o sistema recusa o pedido, então ninguém é avisado.

**HU-04:** Como zelador, quero ver as reservas de uma máquina em um dia, em ordem de horário, para acompanhar o uso da lavanderia.

- Dado uma máquina com várias reservas em um dia, quando o zelador consulta essa máquina nesse dia, então vê as reservas em ordem de horário de início.
- Dado uma reserva cancelada nesse dia, quando o zelador faz a consulta, então a reserva cancelada não aparece.
- Dado que há reservas de outras máquinas ou de outros dias, quando o zelador consulta uma máquina em um dia, então essas reservas não aparecem.

## Requisito não funcional

**RNF-01:** O sistema deve funcionar bem no celular, já que os moradores reservam do quarto.
