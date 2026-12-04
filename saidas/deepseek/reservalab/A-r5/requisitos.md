Com base **apenas** no conteúdo da transcrição, segue a análise de requisitos.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Reserva de laboratório pelo professor
**Como** professor, **quero** reservar um laboratório escolhendo laboratório, dia, hora de início e hora de término, **para** não depender mais do e-mail e da planilha da coordenação.

**Critérios de aceitação:**
- Dado que o professor está autenticado no sistema, quando informar laboratório, dia, hora de início e hora de término e confirmar, então a reserva deve ser registrada se atender às regras.
- Dado que a reserva solicitada cabe inteiramente no horário de funcionamento do laboratório, quando o professor confirmar, então o sistema deve aceitar a reserva.
- Dado que a reserva solicitada não cabe inteiramente no horário de funcionamento, quando o professor confirmar, então o sistema deve recusar a reserva.

---

### HU02 — Reserva sem intermediação da coordenação
**Como** professora coordenadora, **quero** que os próprios professores façam as reservas pelo sistema, **para** deixar de ser intermediária no processo.

**Critérios de aceitação:**
- Dado que o professor está autenticado, quando fizer uma reserva, então o sistema deve registrar a reserva sem necessidade de aprovação ou intermediação da coordenação.
- Dado que a coordenação acessa o sistema, quando consultar as reservas, então deve poder apenas acompanhá-las, sem precisar reservar.

---

### HU03 — Acompanhamento das reservas pela coordenação
**Como** professora coordenadora, **quero** acompanhar as reservas feitas no sistema, **para** saber como os laboratórios estão sendo usados.

**Critérios de aceitação:**
- Dado que existem reservas cadastradas, quando a coordenação acessar o sistema, então deve conseguir visualizá-las.
- Dado que a coordenação acessa o sistema, quando consultar as reservas de um laboratório em um dia, então deve vê-las na ordem do horário.
- Dado que existem reservas canceladas, quando a coordenação consultar as reservas de um laboratório em um dia, então as canceladas não devem aparecer.

---

### HU04 — Visualização diária das reservas por laboratório (técnicos)
**Como** técnico responsável por laboratório, **quero** ver as reservas do meu laboratório em um dia, na ordem do horário, **para** organizar o trabalho de preparação.

**Critérios de aceitação:**
- Dado que o técnico está autenticado, quando consultar as reservas de seu laboratório em um dia, então deve vê-las na ordem do horário.
- Dado que existem reservas canceladas, quando o técnico consultar as reservas do dia, então as canceladas não devem aparecer.

---

### HU05 — Limite máximo de duração da reserva
**Como** professora coordenadora, **quero** limitar cada reserva a no máximo quatro horas, **para** impedir que alguém fique com o laboratório o dia todo.

**Critérios de aceitação:**
- Dado que o professor solicita uma reserva com duração de até quatro horas, quando confirmar, então o sistema deve aceitar a reserva (desde que as demais regras sejam atendidas).
- Dado que o professor solicita uma reserva com duração superior a quatro horas, quando confirmar, então o sistema deve recusar a reserva.

---

### HU06 — Antecedência mínima de 24 horas
**Como** professora coordenadora, **quero** exigir pelo menos 24 horas de antecedência na reserva, **para** que o técnico tenha tempo de preparar o laboratório.

**Critérios de aceitação:**
- Dado que o professor solicita uma reserva com pelo menos 24 horas de antecedência, quando confirmar, então o sistema deve aceitar a reserva (desde que as demais regras sejam atendidas).
- Dado que o professor solicita uma reserva com menos de 24 horas de antecedência, quando confirmar, então o sistema deve recusar a reserva.

---

### HU07 — Antecedência máxima de 30 dias
**Como** professora coordenadora, **quero** limitar a reserva a no máximo 30 dias antes, contando da hora do pedido, **para** evitar reservas muito antecipadas que depois são esquecidas.

**Critérios de aceitação:**
- Dado que o professor solicita uma reserva para data dentro do limite de 30 dias contados da hora do pedido, quando confirmar, então o sistema deve aceitar a reserva (desde que as demais regras sejam atendidas).
- Dado que o professor solicita uma reserva para data além de 30 dias contados da hora do pedido, quando confirmar, então o sistema deve recusar a reserva.

---

### HU08 — Impedir conflito de reservas no mesmo horário
**Como** professora coordenadora, **quero** que o sistema recuse reservas sobrepostas no mesmo laboratório, **para** evitar que duas pessoas usem o mesmo laboratório no mesmo horário.

**Critérios de aceitação:**
- Dado que já existe uma reserva para um laboratório em determinado horário, quando outro professor tentar reservar o mesmo laboratório em horário sobreposto, então o sistema deve recusar a nova reserva.
- Dado que uma aula termina às 10h e outra começa às 10h no mesmo laboratório, quando o professor solicitar a reserva que começa às 10h, então o sistema deve aceitar a reserva (sem conflito).

---

### HU09 — Reserva de monitor
**Como** monitor, **quero** reservar laboratório de informática por no máximo duas horas, **para** realizar plantão de dúvidas.

**Critérios de aceitação:**
- Dado que o monitor está autenticado, quando solicitar reserva de laboratório de informática com duração de até duas horas, então o sistema deve aceitar a reserva (desde que as demais regras sejam atendidas).
- Dado que o monitor solicita reserva de laboratório que não seja de informática, quando confirmar, então o sistema deve recusar a reserva.
- Dado que o monitor solicita reserva com duração superior a duas horas, quando confirmar, então o sistema deve recusar a reserva.
- Dado que um aluno comum (não monitor) tenta reservar, quando acessar a função de reserva, então o sistema não deve permitir a reserva.

---

### HU10 — Limite de três reservas futuras por pessoa
**Como** professora coordenadora, **quero** limitar cada pessoa a no máximo três reservas marcadas para a frente ao mesmo tempo, **para** evitar reservas em excesso que depois não são usadas.

**Critérios de aceitação:**
- Dado que a pessoa já possui três reservas futuras marcadas, quando tentar fazer uma nova reserva, então o sistema deve recusar a reserva.
- Dado que a pessoa possui três reservas futuras e uma delas já começou, quando tentar fazer uma nova reserva, então o sistema deve permitir (pois a reserva iniciada libera vaga).
- Dado que a pessoa possui três reservas futuras e uma delas foi cancelada, quando tentar fazer uma nova reserva, então o sistema deve permitir.

---

### HU11 — Cancelamento pelo próprio autor da reserva
**Como** professor que fez a reserva, **quero** cancelar minha reserva até duas horas antes do início, **para** liberar o laboratório caso não possa comparecer.

**Critérios de aceitação:**
- Dado que faltam mais de duas horas para o início da reserva, quando o autor cancelar, então o sistema deve efetuar o cancelamento.
- Dado que faltam duas horas ou menos para o início da reserva, quando o autor tentar cancelar, então o sistema deve recusar o cancelamento.

---

### HU12 — Cancelamento pela coordenação
**Como** professora coordenadora, **quero** cancelar qualquer reserva a qualquer momento, **para** lidar com situações como falta de energia.

**Critérios de aceitação:**
- Dado que existe uma reserva, quando a coordenação solicitar o cancelamento, então o sistema deve efetuar o cancelamento independentemente do prazo.
- Dado que a coordenação cancelou uma reserva, quando o cancelamento for concluído, então o sistema deve notificar o técnico do laboratório.

---

### HU13 — Notificação ao técnico sobre cancelamento
**Como** técnico responsável por laboratório, **quero** ser avisado sempre que uma reserva do meu laboratório for cancelada, **para** não preparar o laboratório à toa.

**Critérios de aceitação:**
- Dado que uma reserva de um laboratório é cancelada (pelo autor ou pela coordenação), quando o cancelamento for efetuado, então o sistema deve enviar aviso ao técnico responsável por aquele laboratório.

---

### HU14 — Aviso de problema em laboratório
**Como** professora coordenadora, **quero** que o sistema avise o pessoal quando der problema em algum laboratório, **para** que todos sejam informados.

**Critérios de aceitação:**
- Dado que foi registrado um problema em um laboratório, quando o registro for efetuado, então o sistema deve avisar o pessoal.
- *(Pendente: não foi detalhado quem é “o pessoal”, por qual canal e com que conteúdo — ver dúvidas.)*

---

### HU15 — Login com credenciais da universidade
**Como** usuário do sistema, **quero** acessar com o login da universidade, **para** não precisar criar outra senha.

**Critérios de aceitação:**
- Dado que o usuário possui login da universidade, quando acessar o sistema, então deve autenticar-se com essas credenciais.
- Dado que o usuário acessa o sistema, quando for solicitado login, então não deve ser exigida a criação de nova senha.

---

### HU16 — Uso pelo celular
**Como** professor, **quero** usar o sistema pelo celular, **para** fazer reservas no corredor, entre uma aula e outra.

**Critérios de aceitação:**
- Dado que o usuário acessa o sistema por um celular, quando navegar e realizar uma reserva, então o sistema deve funcionar adequadamente nesse dispositivo.
- Dado que o usuário está no celular, quando realizar uma operação, então o sistema deve ser rápido.

---

### HU17 — Histórico de reservas por um ano
**Como** professora coordenadora, **quero** que as reservas fiquem guardadas por pelo menos um ano, **para** atender ao pedido da direção de histórico de uso do ano inteiro.

**Critérios de aceitação:**
- Dado que uma reserva foi registrada há menos de um ano, quando a coordenação consultar o histórico, então a reserva deve estar disponível.
- Dado que a direção solicita o histórico de uso do ano inteiro, quando a coordenação consultar, então o sistema deve fornecer os dados das reservas do período.

---

## (2) Requisitos não funcionais

1. **Autenticação integrada:** o sistema deve usar o login já existente da universidade, sem exigir criação de nova senha.
2. **Responsividade / uso em celular:** o sistema deve funcionar bem em dispositivos móveis, pois a maioria dos professores reservará pelo celular.
3. **Desempenho:** o sistema deve ser rápido nas operações.
4. **Retenção de dados:** as reservas devem ser guardadas por pelo menos um ano.
5. **Notificação por e-mail:** os técnicos têm e-mail cadastrado e devem ser avisados por esse canal (o e-mail é mencionado como canal de contato dos técnicos).
6. **Disponibilidade de consulta organizada:** as reservas devem ser apresentáveis por laboratório e por dia, na ordem do horário (requisito de organização da informação).
7. **Escalabilidade de volume:** o sistema deve comportar o volume atual de solicitações (cerca de cinquenta e-mails por semana só de reservas), substituindo esse fluxo.

---

## (3) Dúvidas para a próxima reunião

1. **Prioridade de prova:** como exatamente a prova tem prioridade? Ela sobrepõe reservas já existentes? Quem cadastra a prova e com que antecedência? A prioridade vale sobre qualquer reserva ou só em caso de conflito?
2. **Professor de outro campus:** qual o critério para permitir a reserva? Precisa de aprovação da coordenação? Há limite de horário/duração? Como o sistema deve tratar esse caso “a gente vê caso a caso”?
3. **Cadastro e identificação de monitores:** como o sistema saberá quem é monitor? Quem mantém esse cadastro? O monitor pode reservar qualquer laboratório de informática ou apenas alguns?
4. **“Pessoal” a ser avisado em caso de problema no laboratório:** quem exatamente deve ser avisado (técnicos, coordenação, professores com reserva no dia)? Por qual canal (e-mail, sistema)? Qual o conteúdo do aviso?
5. **Cancelamento pela coordenação:** a coordenação pode cancelar reservas de qualquer laboratório ou só as que ela gerencia? O autor da reserva também deve ser avisado do cancelamento feito pela coordenação?
6. **Notificação ao técnico:** o aviso de cancelamento deve ser por e-mail? Deve incluir quais dados (laboratório, data, horário, quem cancelou)?
7. **Limite de três reservas futuras:** o limite vale por pessoa em todos os laboratórios ou por laboratório? Monitor e professor entram no mesmo limite? Reservas de prova contam no limite?
8. **Regra de antecedência máxima de 30 dias:** “contando da hora do pedido” — confirmar se o cálculo é em horas corridas (30 × 24h) ou em dias corridos.
9. **Horário de funcionamento:** confirmar se as regras valem para todos os laboratórios igualmente (inclusive sábado só pela manhã) e se feriados devem ser considerados.
10. **Conflito de horário:** confirmar a regra de encostamento (fim de uma reserva = início de outra) para todos os casos, inclusive entre laboratórios diferentes (não há conflito entre laboratórios distintos, correto?).
11. **Histórico de um ano:** o histórico deve estar disponível para consulta pela coordenação e/ou pela direção? Em que formato (tela, exportação)?
12. **Quem são os usuários do sistema:** além de professores, monitores, coordenação e técnicos, há outros perfis (ex.: direção) que precisam de acesso?
13. **“Avisar o pessoal” quando der problema:** confirmar se é uma funcionalidade de registro de problema por laboratório e quais os perfis que podem registrá-lo.
14. **Cancelamento pelo autor:** depois de cancelada, a reserva some da listagem do dia (como dito para coordenação/técnicos) — confirmar se o autor também deixa de vê-la ou se mantém histórico.
