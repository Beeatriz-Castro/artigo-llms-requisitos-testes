# ReservaLab: análise de requisitos

## 1. Histórias de usuário

**HU01 – Fazer reserva (professor)**
Como professor, quero reservar um laboratório informando o laboratório, o dia, a hora de início e a hora de término, para não depender de e-mails à coordenação.
- Dado que estou autenticado como professor e o horário está livre e atende às regras, quando confirmo a reserva, então ela é registrada e fica visível na agenda do laboratório.
- Dado que estou autenticado, quando abro a tela de reserva, então posso escolher entre os seis laboratórios: Informática 1 e 2, Química, Física, Eletrônica 1 e 2.

**HU02 – Duração máxima**
Como coordenadora, quero que cada reserva dure no máximo 4 horas, para que ninguém ocupe o laboratório o dia todo.
- Dado um pedido de 4h exatas, quando o professor confirma, então a reserva é aceita.
- Dado um pedido de mais de 4h, quando o professor confirma, então o sistema recusa e informa o limite.

**HU03 – Antecedência mínima e máxima**
Como coordenadora, quero que as reservas sejam pedidas com pelo menos 24h e no máximo 30 dias de antecedência, contadas a partir do momento do pedido, para que o técnico tenha tempo de preparar o laboratório e ninguém reserve cedo demais e esqueça.
- Dado um início a menos de 24h do momento do pedido, quando o usuário confirma, então o sistema recusa.
- Dado um início a mais de 30 dias do momento do pedido, quando o usuário confirma, então o sistema recusa.
- Dado um início entre 24h e 30 dias à frente, quando o usuário confirma e as demais regras são atendidas, então a reserva é aceita.

**HU04 – Conflito de horário**
Como professor, quero que o sistema impeça duas reservas sobrepostas no mesmo laboratório, para ter garantia de que o horário é meu.
- Dada uma reserva ativa das 8h às 10h no Lab Química, quando alguém pede das 9h às 11h no mesmo laboratório, então o sistema recusa.
- Dada uma reserva ativa que termina às 10h, quando alguém pede o mesmo laboratório começando às 10h, então a reserva é aceita.
- Dada uma reserva cancelada das 8h às 10h, quando alguém pede esse horário, então a reserva é aceita.
- Dada uma reserva no Lab Física das 8h às 10h, quando alguém pede o Lab Química no mesmo horário, então a reserva é aceita.

**HU05 – Horário de funcionamento**
Como coordenadora, quero que as reservas caibam inteiras no horário de funcionamento, para que ninguém reserve com o laboratório fechado.
- Dado um pedido de segunda a sexta entre 7h e 22h, quando é confirmado, então é aceito.
- Dado um pedido de sábado que termina depois das 12h, quando é confirmado, então é recusado.
- Dado um pedido de domingo, quando é confirmado, então é recusado.
- Dado um pedido das 20h às 23h de segunda-feira, quando é confirmado, então é recusado, porque ultrapassa as 22h.

**HU06 – Reserva por monitor**
Como monitor, quero reservar laboratórios de informática, para fazer plantão de dúvidas.
- Dado que sou monitor, quando reservo um laboratório de informática por até 2h, então a reserva é aceita se as demais regras forem atendidas.
- Dado que sou monitor, quando tento reservar Química, Física ou Eletrônica, então o sistema recusa.
- Dado que sou monitor, quando peço mais de 2h, então o sistema recusa.
- Dado que sou aluno comum (não monitor), quando tento reservar, então o sistema não permite.

**HU07 – Limite de reservas futuras**
Como coordenadora, quero que cada pessoa tenha no máximo 3 reservas futuras ao mesmo tempo, para evitar reservas em massa que depois não são usadas.
- Dado que tenho 3 reservas que ainda não começaram e não foram canceladas, quando peço uma 4ª, então o sistema recusa.
- Dado que uma das minhas 3 reservas já começou ou foi cancelada, quando peço outra, então a reserva é aceita se as demais regras forem atendidas.

**HU08 – Cancelar a própria reserva**
Como professor ou monitor, quero cancelar uma reserva minha, para liberar o laboratório quando não for usá-lo.
- Dado que faltam 2h ou mais para o início, quando cancelo minha reserva, então ela fica cancelada.
- Dado que faltam menos de 2h para o início, quando tento cancelar, então o sistema recusa e orienta a procurar a coordenação.
- Dada uma reserva de outra pessoa, quando tento cancelá-la, então o sistema não permite.

**HU09 – Cancelamento pela coordenação**
Como coordenadora, quero cancelar qualquer reserva a qualquer momento, para lidar com imprevistos como falta de energia.
- Dada qualquer reserva ativa, independentemente do horário, quando eu cancelo, então ela fica cancelada.

**HU10 – Aviso ao técnico sobre cancelamento**
Como técnico, quero ser avisado por e-mail quando uma reserva do meu laboratório for cancelada, para não preparar o laboratório à toa.
- Dada uma reserva do Lab Física, quando ela é cancelada por quem reservou ou pela coordenação, então o técnico do Lab Física recebe um aviso no seu e-mail.
- Dado um cancelamento no Lab Física, quando o aviso é enviado, então os técnicos dos outros laboratórios não recebem nada.

**HU11 – Agenda diária por laboratório**
Como coordenadora ou técnico, quero ver as reservas de um laboratório em um dia, em ordem de horário, para organizar o trabalho.
- Dado um laboratório e uma data, quando consulto a agenda, então vejo as reservas ativas daquele dia em ordem crescente de horário de início.
- Dado que há reservas canceladas no dia, quando consulto a agenda, então elas não aparecem.

**HU12 – Acompanhamento sem reservar**
Como coordenadora, quero acompanhar as reservas sem fazer reservas eu mesma, para deixar de ser intermediária.
- Dado que estou autenticada como coordenadora, quando acesso o sistema, então consigo consultar e cancelar reservas.

**HU13 – Aviso de problema em laboratório (escopo a confirmar)**
Como coordenadora, quero que o sistema avise as pessoas afetadas quando um laboratório tiver problema, para que elas se reorganizem.
- Dado um laboratório com problema registrado, quando o problema é registrado, então as pessoas afetadas são avisadas. Quem registra, quem é avisado e por qual meio ainda precisam ser definidos (ver Dúvidas).

**HU14 – Histórico de uso**
Como coordenadora, quero consultar o histórico de reservas de pelo menos o último ano, para entregar à direção o relatório de uso.
- Dado um período dentro dos últimos 12 meses, quando consulto o histórico, então vejo todas as reservas do período.

## 2. Requisitos não funcionais

1. **Autenticação:** o acesso é feito com o login institucional da universidade (SSO), sem cadastro de outra senha.
2. **Uso no celular:** a interface é responsiva e boa de usar no celular. Uma reserva tem que poder ser feita em poucos passos, entre uma aula e outra.
3. **Desempenho:** o sistema tem que ser "rápido". O tempo de resposta ainda precisa ser quantificado.
4. **Retenção de dados:** as reservas ficam guardadas por pelo menos 1 ano, incluindo as canceladas, e não podem ser apagadas.
5. **Notificação:** os avisos aos técnicos são enviados para o e-mail de cada técnico, que fica cadastrado por laboratório.
6. **Configuração:** o cadastro de laboratórios e técnicos tem que poder ser mantido, pois Helena disse "hoje são seis".

## 3. Dúvidas para a próxima reunião

**Prova e prioridade**
1. O que significa, na prática, prova ter prioridade? Uma prova pode tirar uma reserva comum já feita? Prova pode ignorar alguma regra, como as 24h, os 30 dias, as 4h ou o limite de 3 reservas?
2. Quem pode marcar uma reserva como prova? Precisa de aprovação?
3. Se uma prova tirar uma reserva de alguém, essa pessoa e o técnico são avisados?

**Professores de outro campus**
4. Como esses professores entram no sistema se não têm o login desta universidade? Quem decide o "caso a caso"? A coordenação reserva por eles, mesmo tendo dito que não vai reservar nada?

**Problemas em laboratório**
5. O que conta como "problema"? Quem registra: o técnico, a coordenação ou qualquer usuário?
6. Quem é "o pessoal" que tem que ser avisado: técnico, coordenação ou quem tem reserva no laboratório? Por qual meio?
7. As reservas do laboratório com problema são canceladas automaticamente?

**Regras e limites**
8. O limite das 24h é inclusivo? Por exemplo, pedir às 10h de segunda uma reserva para as 10h de terça é aceito? Vale a mesma pergunta para os 30 dias e as 2h do cancelamento.
9. O limite de 3 reservas também vale para os monitores?
10. Existe duração mínima ou granularidade de horário, como blocos de 30 minutos?
11. Feriados e recessos devem bloquear reservas? Quem cadastra essas datas?
12. Uma reserva pode ser alterada, ou é preciso cancelar e criar outra? Existe reserva recorrente, por exemplo toda terça no semestre?

**Papéis e acesso**
13. Como o sistema sabe quem é professor, monitor ou técnico? Isso vem do sistema da universidade ou é cadastrado na mão? Quem mantém a lista de monitores?
14. O técnico vê só o laboratório dele ou todos? A coordenação é só a Helena?
15. Professores podem ver a agenda dos laboratórios para achar horários livres antes de pedir?

**Notificações e relatórios**
16. O professor deve ser avisado quando a coordenação cancelar a reserva dele? Deve receber confirmação quando reserva?
17. Que informações o relatório anual da direção precisa ter? Em qual formato, como PDF ou planilha? Inclui as reservas canceladas?
18. O técnico também deve ser avisado de reservas novas, e não só dos cancelamentos?

**Requisitos não funcionais**
19. Qual tempo de resposta é aceitável para "rápido"?
20. Mais de 1 ano de histórico é desejável? Por quanto tempo os dados devem ser guardados no máximo?
