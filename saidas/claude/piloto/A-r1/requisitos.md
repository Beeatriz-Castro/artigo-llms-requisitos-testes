# LavaFácil: análise de requisitos

## 1. Histórias de usuário

**HU01: Reservar uma máquina**
Como morador, quero reservar uma lavadora pelo celular, escolhendo a máquina e o horário de início, para não depender da folha de papel na porta da lavanderia.

- Dado que a máquina 2 está livre das 14h às 15h de amanhã, quando eu reservo a máquina 2 com início às 14h, então a reserva é registrada para as 14h às 15h, com exatamente uma hora de duração.
- Dado que estou fazendo uma reserva, quando informo o horário de início, então o sistema calcula o fim como início + 1 hora, e eu não consigo escolher outra duração.
- Dado que as 4 lavadoras estão cadastradas, quando vou reservar, então posso escolher qualquer uma delas.

**HU02: Impedir conflito de horário**
Como morador, quero que o sistema não aceite duas reservas da mesma máquina no mesmo horário, para não haver briga pela máquina.

- Dado que a máquina 1 está reservada das 10h às 11h, quando tento reservar a máquina 1 às 10h30, então a reserva é recusada por conflito de horário.
- Dado que a máquina 1 está reservada das 10h às 11h, quando tento reservar a máquina 1 às 9h30, então a reserva é recusada, porque iria até as 10h30.
- Dado que a máquina 1 está reservada das 7h às 8h, quando tento reservar a máquina 1 às 8h, então a reserva é aceita, já que horários encostados são permitidos.
- Dado que a máquina 1 está reservada das 10h às 11h, quando tento reservar a máquina 3 às 10h, então a reserva é aceita, porque o conflito só vale para a mesma máquina.
- Dado que uma reserva da máquina 1 das 10h às 11h foi cancelada, quando tento reservar a máquina 1 às 10h, então a reserva é aceita.

**HU03: Respeitar o horário de funcionamento**
Como zelador, quero que as reservas só caibam entre 7h e 22h, todos os dias, para que nenhuma lavagem fique rodando depois que eu tranco a porta.

- Dado qualquer dia da semana, sábado e domingo incluídos, quando reservo às 7h, então a reserva é aceita.
- Dado qualquer dia, quando tento reservar com início às 6h30, então a reserva é recusada.
- Dado qualquer dia, quando reservo com início às 21h, então a reserva é aceita, porque termina às 22h.
- Dado qualquer dia, quando tento reservar com início às 21h30, então a reserva é recusada, porque terminaria depois das 22h.

**HU04: Limitar a antecedência**
Como zelador, quero que as reservas só possam ser feitas para os próximos 7 dias e nunca para um horário que já passou, para manter a agenda organizada.

- Dado que hoje é dia 10, quando tento reservar para o dia 17 dentro do limite de 7 dias, então a reserva é aceita.
- Dado que hoje é dia 10, quando tento reservar para o dia 18, então a reserva é recusada.
- Dado que agora são 15h, quando tento reservar hoje às 14h, então a reserva é recusada por ser horário passado.

**HU05: Cancelar a própria reserva**
Como morador, quero cancelar minha reserva enquanto a lavagem não começou, para liberar a máquina para outra pessoa.

- Dado que tenho uma reserva às 16h e agora são 15h, quando eu cancelo, então a reserva fica cancelada e o horário fica livre.
- Dado que minha reserva começou às 16h e agora são 16h10, quando tento cancelar, então o cancelamento é recusado.
- Dado que existe uma reserva de outro morador, quando tento cancelá-la, então o cancelamento é recusado.
- Dado que eu mesmo cancelei minha reserva, quando o cancelamento é concluído, então nenhum e-mail é enviado.

**HU06: Cancelamento pela zeladoria**
Como zelador, quero cancelar qualquer reserva a qualquer hora, para lidar com situações como uma máquina quebrada.

- Dado que existe uma reserva de qualquer morador, quando eu, zelador, a cancelo, então a reserva fica cancelada, mesmo que a lavagem já tenha começado.
- Dado que cancelei a reserva de um morador, quando o cancelamento é concluído, então o morador recebe um e-mail avisando.

**HU07: Consultar a agenda de uma máquina**
Como zelador, quero ver as reservas de uma máquina em um dia, em ordem de horário, para acompanhar o uso da lavanderia.

- Dado que a máquina 2 tem reservas às 15h, 8h e 11h, quando consulto a máquina 2 nesse dia, então vejo as reservas na ordem 8h, 11h, 15h.
- Dado que uma das reservas foi cancelada, quando consulto a agenda, então a reserva cancelada não aparece.
- Dado que a máquina 3 não tem reservas no dia, quando a consulto, então vejo a agenda vazia.

**HU08: Uso justo**
Como zelador, quero que nenhum morador monopolize as máquinas, para que todos consigam lavar roupa.

- Critérios pendentes: a regra concreta não foi definida na entrevista (ver dúvida 1).

## 2. Requisitos não funcionais

- **RNF01, usabilidade:** o sistema deve funcionar bem no celular (interface responsiva ou mobile-first), já que os moradores reservam do quarto.
- **RNF02, notificação:** o aviso de cancelamento feito pela zeladoria deve ser enviado por e-mail.
- **RNF03, integridade:** o sistema não pode permitir reservas sobrepostas na mesma máquina, mesmo que dois moradores tentem reservar ao mesmo tempo. Isso vem da dor descrita na entrevista: hoje a folha some e nomes são riscados.
- **RNF04, segurança e autorização:** cada morador só pode cancelar as próprias reservas, e só a zeladoria pode cancelar reservas de outras pessoas. Para isso, os usuários precisam ser identificados.

## 3. Dúvidas para a próxima reunião

1. **Justiça:** qual é a regra para ninguém monopolizar as máquinas? Por exemplo, um limite de reservas ativas por morador, de reservas por dia ou por semana, ou de máquinas simultâneas.
2. **Horários de início:** a lavagem pode começar em qualquer minuto (8h17) ou só em horários cheios ou de meia em meia hora?
3. **Limite de 7 dias:** como contar? Vale até o mesmo horário daqui a 7 dias ou até o fim do sétimo dia?
4. **Usuários:** como o morador se identifica (cadastro, matrícula, quarto)? Quem cadastra os moradores? Existe mais de uma pessoa na zeladoria?
5. **Zelador:** pode fazer reservas também, em nome dele ou de algum morador?
6. **Cancelamento "a qualquer hora":** inclui lavagem em andamento ou já terminada? Ao cancelar uma reserva em andamento, o horário restante fica liberado?
7. **Máquina quebrada:** além de cancelar as reservas, é preciso bloquear a máquina para novas reservas até o conserto?
8. **E-mail:** o que a mensagem deve conter (máquina, horário, motivo)? O zelador informa o motivo?
9. **Consulta:** o morador também precisa ver a agenda das máquinas e as próprias reservas, ou só o zelador vê a agenda?
10. **Ausência:** o que acontece se o morador reservar e não aparecer? Deve haver alguma consequência?
11. **Outras notificações:** o morador quer lembrete antes da lavagem ou confirmação da reserva?
12. **Equipamentos:** existem secadoras ou outras máquinas que também devem ser reservadas?
13. **Feriados e fechamentos:** há dias em que a lavanderia fecha ou muda de horário?
