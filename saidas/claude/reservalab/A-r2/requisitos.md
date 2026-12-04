# ReservaLab: análise de requisitos

## 1. Histórias de usuário

Papéis citados na entrevista: **professor**, **monitor**, **coordenação** (Profa. Helena) e **técnico de laboratório**.

**HU01: Reservar laboratório (professor)**
Como professor, quero reservar um laboratório informando o dia, a hora de início e a hora de término, para não depender de e-mails à coordenação.
- Dado um laboratório livre no horário pedido e um pedido que segue todas as regras, quando o professor confirma a reserva, então a reserva é registrada e ele vê a confirmação na hora.
- Dado um pedido com mais de 4 horas, quando o professor tenta confirmar, então o sistema recusa e informa o limite de 4 horas.
- Dado um início a menos de 24 horas do momento do pedido, quando o professor tenta confirmar, então o sistema recusa e informa a antecedência mínima.
- Dado um início a mais de 30 dias do momento do pedido, quando o professor tenta confirmar, então o sistema recusa e informa a antecedência máxima.

**HU02: Impedir conflito de horário**
Como professor, quero que o sistema não aceite reservas sobrepostas, para ter certeza de que o laboratório estará disponível.
- Dada uma reserva ativa das 8h às 10h no laboratório X, quando alguém pede o laboratório X das 9h às 11h no mesmo dia, então o sistema recusa por conflito.
- Dada uma reserva ativa das 8h às 10h no laboratório X, quando alguém pede o laboratório X das 10h às 12h no mesmo dia, então o sistema aceita, porque horários encostados não são conflito.
- Dada uma reserva cancelada das 8h às 10h, quando alguém pede o mesmo horário, então o sistema aceita.

**HU03: Respeitar o horário de funcionamento**
Como coordenadora, quero que as reservas fiquem dentro do horário de funcionamento, para que ninguém reserve um laboratório fechado.
- Dado um pedido de segunda a sexta entre 7h e 22h, quando o usuário confirma, então o horário é aceito.
- Dado um pedido para sábado que termina depois das 12h, quando o usuário confirma, então o sistema recusa.
- Dado um pedido para domingo, quando o usuário confirma, então o sistema recusa.
- Dado um pedido que começa antes das 7h ou termina depois das 22h, quando o usuário confirma, então o sistema recusa, porque a reserva precisa caber inteira no horário.

**HU04: Reserva por monitor**
Como monitor, quero reservar laboratórios de informática, para fazer plantão de dúvidas.
- Dado um monitor que pede um laboratório de informática por até 2 horas, cumprindo as demais regras, quando ele confirma, então a reserva é registrada.
- Dado um monitor que pede um laboratório de química, física ou eletrônica, quando ele confirma, então o sistema recusa.
- Dado um monitor que pede mais de 2 horas, quando ele confirma, então o sistema recusa.
- Dado um aluno que não é monitor, quando ele tenta reservar, então o sistema não permite.

**HU05: Limite de reservas futuras**
Como coordenadora, quero limitar cada pessoa a 3 reservas futuras ao mesmo tempo, para evitar que alguém bloqueie o semestre e não use.
- Dado um usuário com 3 reservas que ainda não começaram, quando ele tenta fazer a quarta, então o sistema recusa.
- Dado um usuário com 3 reservas, das quais uma já começou ou foi cancelada, quando ele faz uma nova, então o sistema aceita.

**HU06: Cancelar a própria reserva**
Como professor ou monitor, quero cancelar minha reserva, para liberar o laboratório quando não for usá-lo.
- Dada uma reserva própria que começa daqui a mais de 2 horas, quando o usuário cancela, então ela fica cancelada.
- Dada uma reserva própria que começa daqui a menos de 2 horas, quando o usuário tenta cancelar, então o sistema recusa e orienta a procurar a coordenação.
- Dada uma reserva de outra pessoa, quando o usuário tenta cancelar, então o sistema não permite.

**HU07: Cancelamento pela coordenação**
Como coordenadora, quero cancelar qualquer reserva a qualquer momento, para lidar com imprevistos como falta de energia.
- Dada uma reserva ativa de qualquer usuário, quando a coordenação cancela, então ela fica cancelada, sem restrição de prazo.

**HU08: Aviso de cancelamento ao técnico**
Como técnico, quero ser avisado quando uma reserva do meu laboratório for cancelada, para não preparar o laboratório à toa.
- Dada uma reserva do laboratório X, quando ela é cancelada por qualquer pessoa autorizada, então o técnico responsável pelo laboratório X recebe um aviso no seu e-mail.

**HU09: Agenda diária por laboratório**
Como coordenadora ou técnico, quero ver as reservas de um laboratório em um dia, ordenadas por horário, para organizar o trabalho.
- Dados um laboratório e um dia selecionados, quando a agenda é consultada, então aparecem as reservas daquele dia em ordem de horário de início.
- Dada uma reserva cancelada naquele dia, quando a agenda é consultada, então ela não aparece.

**HU10: Aviso de problema no laboratório**
Como coordenadora, quero que o sistema avise as pessoas envolvidas quando houver problema em um laboratório, para que elas possam se reorganizar.
- Dado um problema registrado no laboratório X, quando ele é registrado, então o sistema avisa as pessoas afetadas. Quem registra, quem é avisado e por qual canal ainda precisa ser definido (ver dúvidas).

## 2. Requisitos não funcionais

1. **Autenticação:** login pelo sistema da universidade (SSO), sem criar senha nova.
2. **Uso no celular:** interface responsiva, que funcione bem no celular para reservas rápidas entre aulas.
3. **Desempenho:** o sistema precisa responder rápido. Falta definir uma métrica, por exemplo um tempo máximo de resposta.
4. **Retenção de dados:** guardar as reservas por pelo menos 1 ano, inclusive as canceladas e as já realizadas, para o histórico de uso.
5. **Notificação:** os avisos aos técnicos vão para o e-mail de cada um.

## 3. Dúvidas para a próxima reunião

**Regras ainda indefinidas**
1. Como deve funcionar a prioridade de provas? Uma prova pode tirar uma reserva já feita? Ela fica livre dos limites de antecedência, duração ou quantidade? Como o sistema sabe que a reserva é para uma prova?
2. Como tratar professores de outro campus que dão minicurso? Eles têm login da universidade? Quem reserva para eles, e quais regras valem?
3. O que conta como "problema em um laboratório"? Quem registra o problema no sistema? Quem é "o pessoal" que deve ser avisado (técnico, coordenação, quem tem reserva)? O aviso é por e-mail? As reservas afetadas são canceladas automaticamente?

**Limites exatos**
4. Os limites incluem o valor exato? Por exemplo: um pedido feito com exatamente 24 h de antecedência, exatamente 30 dias, ou um cancelamento a exatamente 2 h do início são aceitos?
5. O limite de 3 reservas futuras também vale para os monitores?
6. "Reservas marcadas para a frente" quer dizer só as que ainda não começaram? Uma reserva em andamento já libera espaço para outra? (A entrevista indica que sim.)

**Papéis e permissões**
7. Como o sistema identifica quem é professor, monitor ou técnico? Isso vem do login da universidade ou a coordenação cadastra?
8. A coordenação não vai reservar, mas precisa cadastrar laboratórios, técnicos e e-mails, ou isso fica fixo?
9. Os técnicos podem cancelar reservas?

**Funcionalidades complementares**
10. Quem faz a reserva deve ser avisado quando a coordenação cancela a reserva dele?
11. É possível editar uma reserva, ou só cancelar e fazer outra?
12. Feriados e recesso fecham os laboratórios? Quem informa essas datas ao sistema?
13. O histórico anual para a direção deve ser um relatório gerado pelo sistema? Se sim, quais dados ele mostra e em qual formato (por exemplo, planilha)?
14. Os professores precisam consultar a disponibilidade antes de pedir, por exemplo em uma grade de horários livres?
15. O que significa "rápido" em números? Quantos usuários vão acessar ao mesmo tempo?

Quer que eu coloque isso em um documento para compartilhar com a equipe?
