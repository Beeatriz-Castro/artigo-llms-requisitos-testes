# ReservaLab: análise de requisitos

## 1. Histórias de usuário

**HU01. Fazer reserva (professor)**
Como **professor**, quero reservar um laboratório escolhendo o laboratório, o dia, a hora de início e a hora de término, para não depender de e-mails à coordenação.

- Dado um horário livre e dentro de todas as regras, quando o professor confirma a reserva, então ela é registrada como ativa.
- Dado que já existe uma reserva ativa no laboratório que se sobrepõe ao horário pedido, quando o professor tenta reservar, então o sistema recusa.
- Dado que uma reserva termina às 10h, quando o professor pede o mesmo laboratório a partir das 10h, então o sistema aceita, porque horários encostados não contam como conflito.
- Dado que uma reserva cancelada ocupava o horário, quando o professor pede esse horário, então o sistema aceita.

**HU02. Respeitar a duração máxima**
Como **coordenadora**, quero que cada reserva dure no máximo 4 horas, para que ninguém fique com o laboratório o dia todo.

- Dado um pedido de exatamente 4h, quando é enviado, então o sistema aceita.
- Dado um pedido de mais de 4h, quando é enviado, então o sistema recusa.

**HU03. Respeitar a antecedência**
Como **técnico de laboratório**, quero que as reservas sejam feitas com pelo menos 24h de antecedência, para ter tempo de preparar o laboratório.
Como **coordenadora**, quero que as reservas sejam feitas com no máximo 30 dias de antecedência, contados da hora do pedido, para evitar reservas esquecidas.

- Dado um início a menos de 24h do momento do pedido, quando o usuário reserva, então o sistema recusa.
- Dado um início a mais de 30 dias do momento do pedido, quando o usuário reserva, então o sistema recusa.
- Dado um início entre 24h e 30 dias, quando o usuário reserva e as demais regras são atendidas, então o sistema aceita.

**HU04. Respeitar o horário de funcionamento**
Como **coordenadora**, quero que a reserva caiba inteira no horário de funcionamento, para não haver uso com o laboratório fechado.

- Dado um pedido de segunda a sexta entre 7h e 22h, quando é enviado, então o sistema aceita.
- Dado um pedido no sábado que termina depois das 12h, quando é enviado, então o sistema recusa.
- Dado um pedido no domingo, quando é enviado, então o sistema recusa.
- Dado um pedido que começa antes das 7h ou termina depois das 22h (ou das 12h no sábado), quando é enviado, então o sistema recusa.

**HU05. Limitar reservas futuras por pessoa**
Como **coordenadora**, quero que cada pessoa tenha no máximo 3 reservas futuras ao mesmo tempo, para evitar que alguém bloqueie o semestre inteiro.

- Dado um usuário com 3 reservas ativas que ainda não começaram, quando ele tenta uma quarta, então o sistema recusa.
- Dado que uma dessas reservas já começou ou foi cancelada, quando ele tenta uma nova, então o sistema aceita, se as demais regras forem atendidas.

**HU06. Reservar como monitor**
Como **monitor**, quero reservar laboratórios de informática por até 2 horas, para fazer plantões de dúvidas.

- Dado um monitor, quando ele tenta reservar um laboratório que não é de informática, então o sistema recusa.
- Dado um monitor, quando ele pede mais de 2h, então o sistema recusa.
- Dado um aluno que não é monitor, quando ele tenta reservar, então o sistema não permite.

**HU07. Cancelar a própria reserva**
Como **quem fez a reserva**, quero cancelá-la até 2h antes do início, para liberar o laboratório.

- Dado que faltam 2h ou mais para o início, quando o autor cancela, então a reserva fica cancelada.
- Dado que faltam menos de 2h, quando o autor tenta cancelar, então o sistema recusa.
- Dado um usuário que não é o autor nem da coordenação, quando ele tenta cancelar, então o sistema recusa.

**HU08. Cancelar como coordenação**
Como **coordenação**, quero cancelar qualquer reserva a qualquer momento, para lidar com imprevistos como falta de energia.

- Dado qualquer reserva ativa, quando a coordenação cancela, então a reserva fica cancelada, independentemente do prazo.

**HU09. Avisar o técnico sobre cancelamentos**
Como **técnico**, quero ser avisado quando uma reserva do meu laboratório for cancelada, para não preparar o laboratório à toa.

- Dado um cancelamento feito pelo autor ou pela coordenação, quando ele é concluído, então o sistema envia um aviso para o e-mail do técnico responsável pelo laboratório.

**HU10. Ver a agenda do dia**
Como **coordenadora ou técnico**, quero ver as reservas de um laboratório em um dia, em ordem de horário, para organizar o trabalho.

- Dado um laboratório e uma data, quando consulto a agenda, então vejo as reservas ativas em ordem crescente de horário de início.
- Dado que há reservas canceladas nesse dia, quando consulto a agenda, então elas não aparecem.

**HU11. Avisar sobre problemas no laboratório**
Como **coordenação**, quero que o sistema avise as pessoas quando houver problema em um laboratório, para que elas saibam a tempo.

- Dado um problema registrado em um laboratório, quando ele é registrado, então o sistema avisa os interessados. *Quem registra, quem é avisado e por qual canal ainda está indefinido (ver dúvidas).*

**HU12. Consultar o histórico**
Como **coordenadora**, quero acessar o histórico de reservas de pelo menos um ano, para atender aos pedidos da direção.

- Dado reservas feitas nos últimos 12 meses, incluindo as canceladas, quando consulto o histórico, então todas estão disponíveis.

## 2. Requisitos não funcionais

- **RNF01. Autenticação:** o acesso usa o login institucional da universidade (SSO), sem cadastro de nova senha.
- **RNF02. Uso no celular:** a interface precisa funcionar bem em celulares (design responsivo, poucos toques para concluir uma reserva).
- **RNF03. Desempenho:** o sistema deve ser "rápido". O tempo de resposta ainda precisa ser quantificado.
- **RNF04. Retenção de dados:** as reservas ficam guardadas por no mínimo 1 ano, e não são apagadas fisicamente.
- **RNF05. Notificações por e-mail:** os avisos aos técnicos vão para o e-mail de cada laboratório. Cadastro inicial: 6 laboratórios (2 de informática, 1 de química, 1 de física, 2 de eletrônica).
- **RNF06. Controle de acesso por papel:** os papéis são professor, monitor, técnico e coordenação. A coordenação só acompanha e cancela; ela não reserva.

## 3. Dúvidas para a próxima reunião

1. **Prioridade de prova:** como ela funciona? Uma prova pode desalojar uma reserva existente? Quem marca a reserva como prova, e alguém confere? Prova ignora a antecedência de 24h, o limite de 3 reservas ou o máximo de 4h? A pessoa desalojada é avisada?
2. **Professores de outro campus:** eles têm login da universidade? Quem faz a reserva por eles, e quais regras se aplicam? A frase "caso a caso" vai virar uma exceção manual da coordenação?
3. **Problema em laboratório:** quem registra o problema (técnico ou coordenação)? Quem é "o pessoal" a ser avisado (quem tem reserva afetada, técnicos, coordenação)? As reservas afetadas são canceladas automaticamente? Os avisos saem por e-mail ou por outro canal?
4. **Coordenação:** é só a Helena ou há mais pessoas? A coordenação precisa ser avisada das reservas novas?
5. **Avisos:** o autor da reserva é avisado quando a coordenação cancela? Deve haver uma confirmação por e-mail quando a reserva é feita?
6. **Técnicos:** eles também podem cancelar ou bloquear horários, por exemplo para manutenção? Os técnicos são cadastrados por laboratório? Um técnico pode cuidar de mais de um laboratório?
7. **Monitores:** como o sistema sabe quem é monitor? A lista vem da universidade? O limite de 3 reservas também vale para eles?
8. **Feriados e recesso:** devem ser bloqueados? Quem cadastra?
9. **Edição:** é possível alterar uma reserva ou só cancelar e criar outra? Se for alteração, as regras de 24h e 2h se aplicam?
10. **Recorrência:** um professor com aula semanal precisa reservar toda semana? O limite de 3 reservas foi pensado com isso em mente?
11. **Granularidade de horário:** as reservas podem começar em qualquer minuto, ou só em intervalos de 30 ou 60 minutos?
12. **Desempenho:** o que é "rápido"? Por exemplo, a reserva confirmada em até 2 segundos? Quantos usuários simultâneos o sistema deve suportar?
13. **Histórico:** em que formato a direção quer o relatório (planilha, PDF)? Por quais filtros (laboratório, período, professor)? O histórico deve incluir as reservas canceladas?
14. **Visibilidade:** professores podem ver a agenda dos laboratórios antes de escolher o horário? Podem ver quem reservou?
15. **Não comparecimento:** o sistema deve registrar quando alguém reserva e não usa o laboratório?
