# ReservaLab: análise de requisitos

## (1) Histórias de usuário

**HU01: Fazer reserva (professor)**
Como professor, quero reservar um laboratório informando o laboratório, o dia, a hora de início e a hora de término, para não depender da coordenação por e-mail.
- Dado que estou autenticado como professor e o horário está livre e atende a todas as regras, quando confirmo a reserva, então ela é registrada e aparece como confirmada para mim.
- Dado que estou autenticado como professor, quando peço uma reserva de mais de 4 horas, então o sistema a recusa e informa o limite.
- Dado que faltam menos de 24 horas para o início do horário pedido, quando tento reservar, então o sistema recusa e informa que a antecedência mínima é de 24 horas.
- Dado que o início pedido está a mais de 30 dias do momento do pedido, quando tento reservar, então o sistema recusa e informa que a antecedência máxima é de 30 dias.

**HU02: Impedir conflito de horário**
Como professor, quero que o sistema impeça reservas sobrepostas, para ter certeza de que o laboratório estará disponível.
- Dado que existe uma reserva ativa no laboratório X das 8h às 10h, quando peço o laboratório X das 9h às 11h, então o sistema recusa por conflito.
- Dado que existe uma reserva ativa no laboratório X que termina às 10h, quando peço o laboratório X a partir das 10h, então o sistema aceita.
- Dado que a reserva das 8h às 10h foi cancelada, quando peço o laboratório X das 8h às 10h, então o sistema aceita.

**HU03: Respeitar o horário de funcionamento**
Como coordenadora, quero que as reservas caibam inteiras no horário de funcionamento, para que ninguém reserve com o laboratório fechado.
- Dado um pedido de segunda a sexta, quando ele começa antes das 7h ou termina depois das 22h, então o sistema recusa.
- Dado um pedido para sábado, quando ele começa antes das 7h ou termina depois das 12h, então o sistema recusa.
- Dado um pedido para domingo, quando tento reservar, então o sistema recusa.

**HU04: Reserva por monitor**
Como monitor, quero reservar laboratório de informática por até 2 horas, para fazer plantão de dúvidas.
- Dado que estou autenticado como monitor, quando reservo um laboratório de informática por até 2 horas e o pedido atende às demais regras, então a reserva é aceita.
- Dado que estou autenticado como monitor, quando tento reservar um laboratório de química, física ou eletrônica, então o sistema recusa.
- Dado que estou autenticado como monitor, quando peço mais de 2 horas, então o sistema recusa.
- Dado que estou autenticado como aluno sem papel de monitor, quando tento reservar, então o sistema não permite.

**HU05: Limitar reservas futuras**
Como coordenadora, quero que cada pessoa tenha no máximo 3 reservas futuras ao mesmo tempo, para evitar que alguém reserve o semestre inteiro e não use.
- Dado que tenho 3 reservas ativas que ainda não começaram, quando tento fazer uma quarta, então o sistema recusa.
- Dado que tenho 3 reservas e uma delas já começou ou foi cancelada, quando faço uma nova, então o sistema aceita.

**HU06: Cancelar a própria reserva**
Como professor ou monitor, quero cancelar minha reserva, para liberar o laboratório quando não for usá-lo.
- Dado que faltam 2 horas ou mais para o início, quando cancelo minha reserva, então ela fica com o status de cancelada.
- Dado que faltam menos de 2 horas para o início, quando tento cancelar, então o sistema recusa e diz que só a coordenação pode cancelar.
- Dado que a reserva é de outra pessoa, quando tento cancelá-la, então o sistema não permite.

**HU07: Cancelamento pela coordenação**
Como coordenadora, quero cancelar qualquer reserva a qualquer momento, para lidar com imprevistos como falta de energia.
- Dado que sou da coordenação, quando cancelo qualquer reserva, mesmo faltando menos de 2 horas, então ela fica com o status de cancelada.

**HU08: Avisar o técnico sobre o cancelamento**
Como técnico, quero ser avisado quando uma reserva do meu laboratório for cancelada, para não preparar o laboratório à toa.
- Dado que uma reserva do laboratório X foi cancelada, seja por quem reservou ou pela coordenação, quando o cancelamento é registrado, então o técnico responsável pelo laboratório X recebe um aviso no seu e-mail.

**HU09: Ver a agenda do dia**
Como coordenadora ou técnico, quero ver as reservas de um laboratório num dia, em ordem de horário, para organizar o trabalho.
- Dado que escolho o laboratório X e uma data, quando abro a agenda, então vejo as reservas ativas daquele dia ordenadas pela hora de início, sem as canceladas.

**HU10: Avisar sobre problema no laboratório**
Como coordenadora ou técnico, quero registrar um problema num laboratório e avisar os envolvidos, para que todos saibam do problema a tempo. Esta história precisa ser detalhada com a cliente (ver dúvidas).
- Dado que foi registrado um problema no laboratório X, quando o registro é salvo, então as pessoas definidas recebem um aviso.

**HU11: Entrar com o login da universidade**
Como usuário, quero entrar com o login institucional, para não precisar criar outra senha.
- Dado que tenho conta na universidade, quando faço login, então entro com o meu papel (professor, monitor, técnico ou coordenação) sem criar cadastro novo.

## (2) Requisitos não funcionais

- **RNF01, autenticação:** login pela autenticação da universidade (SSO), sem senha própria do sistema.
- **RNF02, uso no celular:** interface responsiva que funcione bem no celular, já que a maior parte das reservas será feita assim.
- **RNF03, desempenho:** o sistema deve ser "rápido". Ainda falta definir uma meta mensurável, como o tempo de resposta.
- **RNF04, guarda de dados:** as reservas, inclusive as canceladas, ficam guardadas por pelo menos 1 ano, para o histórico pedido pela direção.
- **RNF05, notificação:** os avisos usam o e-mail do técnico de cada laboratório.

## (3) Dúvidas para a próxima reunião

1. **Prioridade de prova:** o que significa na prática? Uma prova pode tirar uma reserva já confirmada, quebrar as regras de antecedência e de duração, ou só ter preferência num pedido feito ao mesmo tempo? Como o sistema sabe que a reserva é de prova?
2. **Professores de outro campus:** eles têm login da universidade? Quem cria a reserva para eles e com quais regras? Isso contradiz a ideia de que a coordenação não reserva nada pelo sistema.
3. **Problema em laboratório:** quem registra o problema? Quem é "o pessoal" que deve ser avisado: o técnico, os professores com reserva afetada ou todos? As reservas afetadas são canceladas automaticamente?
4. **Contagem das antecedências:** os 30 dias são contados até o início da reserva? O limite exato de 24 horas, e de 2 horas no cancelamento, é aceito?
5. **Limite de 3 reservas:** vale também para monitores? Uma reserva cancelada pela coordenação libera a vaga na hora?
6. **Feriados e recessos:** o sistema deve bloquear esses dias? Quem os cadastra?
7. **Quem é "a coordenação":** só a Profa. Helena ou outras pessoas também? Os técnicos podem cancelar reservas?
8. **Papéis:** o login da universidade já informa quem é professor e quem é monitor, ou alguém precisa cadastrar isso? Os monitores mudam a cada semestre?
9. **Duração e granularidade:** existe duração mínima? Os horários seguem intervalos fixos, como 30 minutos, ou são livres?
10. **Alteração de reserva:** é possível alterar uma reserva ou só cancelar e fazer outra?
11. **Outros avisos:** quem reservou deve ser avisado quando a coordenação cancela? O técnico deve ser avisado também de novas reservas, já que precisa preparar o laboratório?
12. **Desempenho:** o que é "rápido" para ela, por exemplo uma reserva concluída em quantos segundos?
13. **Histórico:** em que formato a direção quer o histórico de uso (relatório, exportação)? Por quanto tempo além de 1 ano?
14. **Cadastros:** os laboratórios e técnicos podem mudar? Quem mantém esse cadastro?

Quer que eu passe isso para um documento editável que você possa compartilhar?
