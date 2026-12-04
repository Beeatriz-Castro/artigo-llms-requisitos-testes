# ReservaLab: análise de requisitos

## 1. Histórias de usuário

**HU01: Reservar laboratório (professor)**
Como professor, quero reservar um laboratório informando o laboratório, o dia e os horários de início e de término, para não depender de e-mail nem esperar a resposta da coordenação.

- Dado um laboratório livre no horário pedido e uma reserva que cumpre todas as regras, quando o professor confirma a reserva, então o sistema a registra como marcada.
- Dado um pedido com hora de término igual ou anterior à hora de início, quando o professor tenta confirmar, então o sistema recusa a reserva.

**HU02: Limitar a duração da reserva**
Como coordenadora, quero que cada reserva dure no máximo 4 horas, para que ninguém ocupe o laboratório o dia todo.

- Dada uma reserva de exatamente 4h, quando o usuário confirma, então o sistema aceita.
- Dada uma reserva de mais de 4h, quando o usuário tenta confirmar, então o sistema recusa e informa o limite.

**HU03: Respeitar a antecedência mínima e máxima**
Como técnico, quero que as reservas sejam feitas com pelo menos 24h de antecedência, para ter tempo de preparar o laboratório. Como coordenadora, quero que sejam feitas com no máximo 30 dias de antecedência, para evitar reservas esquecidas.

- Dado um início a menos de 24h do momento do pedido, quando o usuário tenta reservar, então o sistema recusa.
- Dado um início a mais de 30 dias do momento do pedido, quando o usuário tenta reservar, então o sistema recusa.
- Dado um início entre 24h e 30 dias a partir do pedido, quando o usuário reserva, então o sistema aceita (desde que as demais regras sejam atendidas).

**HU04: Impedir conflito de horário**
Como professor, quero que o sistema impeça duas reservas do mesmo laboratório em horários sobrepostos, para ter a garantia de que o laboratório estará disponível.

- Dada uma reserva marcada das 8h às 10h no laboratório X, quando alguém tenta reservar o laboratório X das 9h às 11h, então o sistema recusa.
- Dada uma reserva marcada das 8h às 10h no laboratório X, quando alguém tenta reservar o laboratório X das 10h às 12h, então o sistema aceita, porque horários encostados são permitidos.
- Dada uma reserva cancelada das 8h às 10h no laboratório X, quando alguém tenta reservar o laboratório X das 8h às 10h, então o sistema aceita.

**HU05: Respeitar o horário de funcionamento**
Como coordenadora, quero que as reservas caibam inteiras no horário de funcionamento, para que ninguém reserve com o laboratório fechado.

- Dada uma reserva de segunda a sexta entre 7h e 22h, quando o usuário confirma, então o sistema aceita.
- Dada uma reserva de sábado que termina depois das 12h, quando o usuário tenta confirmar, então o sistema recusa.
- Dada uma reserva em um domingo, quando o usuário tenta confirmar, então o sistema recusa.
- Dada uma reserva de dia útil que começa antes das 7h ou termina depois das 22h, quando o usuário tenta confirmar, então o sistema recusa.

**HU06: Reservar como monitor**
Como monitor, quero reservar laboratórios de informática para os meus plantões de dúvidas.

- Dado um monitor, quando ele tenta reservar um laboratório de informática por até 2h, então o sistema aceita (desde que as demais regras sejam atendidas).
- Dado um monitor, quando ele tenta reservar um laboratório de química, de física ou de eletrônica, então o sistema recusa.
- Dado um monitor, quando ele tenta reservar por mais de 2h, então o sistema recusa.
- Dado um aluno que não é monitor, quando ele tenta fazer uma reserva, então o sistema não permite.

**HU07: Limitar as reservas futuras por pessoa**
Como coordenadora, quero que cada pessoa tenha no máximo 3 reservas futuras ao mesmo tempo, para evitar que alguém reserve o semestre inteiro e não use.

- Dado um usuário com 3 reservas marcadas que ainda não começaram, quando ele tenta fazer a quarta, então o sistema recusa.
- Dado um usuário com 3 reservas, uma das quais já começou ou foi cancelada, quando ele faz uma nova reserva, então o sistema aceita.

**HU08: Cancelar a própria reserva**
Como professor ou monitor, quero cancelar uma reserva minha, para liberar o laboratório quando não for usá-lo.

- Dada uma reserva própria que começa daqui a mais de 2h, quando o usuário a cancela, então o sistema a marca como cancelada.
- Dada uma reserva própria que começa daqui a menos de 2h, quando o usuário tenta cancelá-la, então o sistema recusa e orienta a procurar a coordenação.
- Dada uma reserva de outra pessoa, quando o usuário tenta cancelá-la, então o sistema não permite.

**HU09: Cancelar qualquer reserva (coordenação)**
Como coordenadora, quero cancelar qualquer reserva a qualquer momento, para lidar com imprevistos como falta de energia.

- Dada qualquer reserva marcada, mesmo a menos de 2h do início, quando a coordenação a cancela, então o sistema a marca como cancelada.

**HU10: Avisar o técnico sobre cancelamentos**
Como técnico, quero ser avisado por e-mail quando uma reserva do meu laboratório for cancelada, para não preparar o laboratório à toa.

- Dada uma reserva do laboratório X, quando ela é cancelada por quem reservou ou pela coordenação, então o sistema envia um aviso para o e-mail do técnico responsável pelo laboratório X.

**HU11: Ver a agenda do dia por laboratório**
Como coordenadora ou técnico, quero ver as reservas de um laboratório em um dia, em ordem de horário, para organizar o trabalho.

- Dados um laboratório e um dia, quando o usuário consulta a agenda, então o sistema lista as reservas daquele dia ordenadas pela hora de início.
- Dada uma reserva cancelada naquele dia, quando o usuário consulta a agenda, então ela não aparece.

**HU12: Avisar sobre problemas em um laboratório**
Como coordenadora, quero que o sistema avise as pessoas afetadas quando houver um problema em um laboratório, para que elas possam se reorganizar.

- Dado um problema registrado no laboratório X, quando o registro é feito, então o sistema avisa os envolvidos. Quem registra e quem recebe o aviso ainda precisam ser definidos (veja a seção 3).

## 2. Requisitos não funcionais

- **RNF01, autenticação:** o acesso usa o login institucional da universidade. Ninguém precisa criar outra senha.
- **RNF02, uso no celular:** a interface precisa funcionar bem em celulares, porque a maioria dos professores vai reservar no corredor, entre uma aula e outra.
- **RNF03, desempenho:** o sistema precisa ser rápido. A cliente não deu uma meta mensurável.
- **RNF04, retenção de dados:** as reservas, inclusive as canceladas, precisam ficar guardadas por pelo menos 1 ano, para gerar o histórico anual pedido pela direção.

## 3. Dúvidas para a próxima reunião

1. **Prioridade de prova:** como ela funciona na prática? Uma prova pode tirar uma reserva que já existe? Quem marca uma reserva como prova, e alguém confere? Se uma reserva for derrubada, a pessoa afetada é avisada? Uma reserva de prova também precisa seguir as regras de 24h, de 4h e de 3 reservas?
2. **Professores de outros campi:** como eles acessam o sistema sem o login da universidade? A coordenação reserva por eles? Se sim, isso contraria a frase "eu não vou reservar nada". Quais regras valem para eles?
3. **Problemas em laboratório:** quem registra o problema (técnico ou coordenação)? Que tipo de problema entra aqui? Quem é "o pessoal" que deve ser avisado: quem tem reserva, o técnico, a coordenação? As reservas afetadas devem ser canceladas automaticamente?
4. **Coordenação:** só a Profa. Helena tem esse papel ou há outras pessoas? Os técnicos podem cancelar reservas?
5. **Avisos:** os avisos são enviados por e-mail? Quem reservou também deve ser avisado quando a coordenação cancela a reserva?
6. **"Rápido":** qual tempo de resposta é aceitável, por exemplo para concluir uma reserva?
7. **Monitores:** o limite de 3 reservas futuras também vale para eles? A regra de cancelamento até 2h antes também? Como o sistema sabe quem é monitor e de qual disciplina?
8. **Feriados e recessos:** os laboratórios fecham nesses dias? Quem cadastra essas datas?
9. **Alterar uma reserva:** é possível mudar uma reserva (horário ou laboratório) ou é preciso cancelar e reservar de novo?
10. **Técnicos:** onde ficam cadastrados os técnicos e os seus e-mails? Quem atualiza esses dados quando um técnico muda? Os técnicos também acessam o sistema para ver a agenda?
11. **Histórico anual:** em que formato a direção quer o relatório (por laboratório, por pessoa, por horas usadas)? As canceladas entram? É preciso exportar para planilha?
12. **Planilha atual:** as reservas que já estão na planilha devem ser migradas para o sistema?
13. **Reserva não usada:** é preciso registrar se a reserva foi usada de fato (presença ou ausência), já que a preocupação é com reservas feitas e não usadas?
14. **Novos laboratórios:** a coordenação precisa cadastrar ou desativar laboratórios pelo próprio sistema?
