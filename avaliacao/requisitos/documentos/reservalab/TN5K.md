Com base apenas na transcrição da entrevista, seguem os artefatos solicitados.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Reserva de laboratório pelo professor
**Como** professor, **quero** reservar um laboratório escolhendo laboratório, dia, hora de início e hora de término, **para** não precisar mais passar pela coordenação nem esperar resposta por e-mail.

**Critérios de aceitação:**
- Dado que o professor está autenticado com o login da universidade, quando ele informa laboratório, dia, hora de início e hora de término, então o sistema registra a reserva se todas as regras forem atendidas.
- Dado que a reserva solicitada tem duração superior a quatro horas, quando o professor tenta confirmá-la, então o sistema recusa a reserva.
- Dado que a reserva solicitada começa com menos de vinte e quatro horas de antecedência, quando o professor tenta confirmá-la, então o sistema recusa a reserva.
- Dado que a reserva solicitada começa com mais de trinta dias de antecedência contados da hora do pedido, quando o professor tenta confirmá-la, então o sistema recusa a reserva.
- Dado que a reserva solicitada não cabe inteiramente no horário de funcionamento do laboratório, quando o professor tenta confirmá-la, então o sistema recusa a reserva.

### HU02 — Recusa de reserva em horário já ocupado
**Como** professor, **quero** que o sistema recuse uma reserva em horário já ocupado, **para** evitar conflito de uso do laboratório.

**Critérios de aceitação:**
- Dado que já existe uma reserva para o mesmo laboratório em horário sobreposto, quando o professor tenta reservar, então o sistema recusa a nova reserva.
- Dado que uma reserva termina às 10h e outra começa às 10h no mesmo laboratório, quando o professor tenta a segunda reserva, então o sistema aceita, por não haver sobreposição.

### HU03 — Prioridade de prova
**Como** coordenadora de laboratórios, **quero** que reservas para prova tenham prioridade, **para** garantir que aulas de prova não fiquem sem laboratório.

**Critérios de aceitação:**
- Dado que existe uma solicitação de reserva marcada como prova, quando ela conflita com outra reserva, então o sistema aplica a prioridade à reserva de prova. *(Observação: a forma exata de aplicação da prioridade não foi detalhada na entrevista — ver dúvidas.)*

### HU04 — Reserva por monitor
**Como** monitor, **quero** reservar laboratório de informática por no máximo duas horas, **para** realizar plantão de dúvidas.

**Critérios de aceitação:**
- Dado que o usuário é monitor, quando ele tenta reservar um laboratório que não seja de informática, então o sistema recusa a reserva.
- Dado que o usuário é monitor, quando ele tenta reservar por mais de duas horas, então o sistema recusa a reserva.
- Dado que o usuário é monitor e a reserva é de laboratório de informática com duração de até duas horas e demais regras atendidas, quando ele confirma, então o sistema registra a reserva.

### HU05 — Limite de reservas futuras por pessoa
**Como** coordenadora de laboratórios, **quero** limitar cada pessoa a três reservas futuras simultâneas, **para** evitar que alguém reserve o semestre inteiro e não use.

**Critérios de aceitação:**
- Dado que a pessoa já possui três reservas futuras marcadas, quando ela tenta fazer uma nova reserva, então o sistema recusa.
- Dado que uma das reservas da pessoa já começou ou foi cancelada, quando ela tenta fazer uma nova reserva, então o sistema permite, pois a vaga foi liberada.

### HU06 — Cancelamento pelo próprio solicitante
**Como** professor, **quero** cancelar minha reserva até duas horas antes do início, **para** liberar o laboratório quando não puder usá-lo.

**Critérios de aceitação:**
- Dado que faltam mais de duas horas para o início da reserva, quando o solicitante cancela, então o sistema efetiva o cancelamento.
- Dado que faltam duas horas ou menos para o início da reserva, quando o solicitante tenta cancelar, então o sistema recusa o cancelamento.

### HU07 — Cancelamento pela coordenação
**Como** coordenadora de laboratórios, **quero** cancelar qualquer reserva a qualquer momento, **para** lidar com imprevistos como falta de energia.

**Critérios de aceitação:**
- Dado que a coordenação está autenticada, quando ela cancela uma reserva, então o sistema efetiva o cancelamento independentemente do prazo.
- Dado que uma reserva foi cancelada, quando o cancelamento é concluído, então o sistema notifica o técnico responsável pelo laboratório.

### HU08 — Notificação ao técnico em caso de cancelamento
**Como** técnico responsável pelo laboratório, **quero** ser avisado sempre que uma reserva for cancelada, **para** não preparar o laboratório à toa.

**Critérios de aceitação:**
- Dado que uma reserva de um laboratório foi cancelada, quando o cancelamento é registrado, então o sistema envia aviso ao e-mail do técnico responsável por aquele laboratório.

### HU09 — Visualização da agenda diária por laboratório
**Como** coordenadora ou técnico, **quero** ver as reservas de cada laboratório em um dia, ordenadas por horário, **para** organizar o trabalho.

**Critérios de aceitação:**
- Dado que existem reservas para um laboratório em um dia, quando a coordenação ou o técnico consulta a agenda daquele dia, então o sistema exibe as reservas em ordem de horário.
- Dado que existem reservas canceladas, quando a agenda é exibida, então as reservas canceladas não aparecem.

### HU10 — Acompanhamento pela coordenação sem intermediação
**Como** coordenadora de laboratórios, **quero** apenas acompanhar as reservas feitas pelos professores, **para** não precisar mais intermediar o processo.

**Critérios de aceitação:**
- Dado que a coordenação está autenticada, quando ela acessa o sistema, então ela consegue visualizar as reservas sem precisar criá-las. *(Observação: a entrevista diz que ela "só quer acompanhar", mas não detalha o que exatamente deve visualizar — ver dúvidas.)*

### HU11 — Aviso de problema em laboratório
**Como** coordenadora/técnico, **quero** que o sistema avise o pessoal quando houver problema em algum laboratório, **para** que todos sejam informados.

**Critérios de aceitação:**
- Dado que um problema em laboratório é registrado, quando o registro é feito, então o sistema envia aviso ao pessoal. *(Observação: destinatários, canal e quem registra o problema não foram definidos — ver dúvidas.)*

### HU12 — Acesso com login da universidade
**Como** usuário do sistema, **quero** acessar com o login da universidade, **para** não precisar criar outra senha.

**Critérios de aceitação:**
- Dado que o usuário possui login da universidade, quando ele acessa o sistema, então a autenticação é feita com esse login, sem criação de nova senha.

### HU13 — Uso pelo celular
**Como** professor, **quero** usar o sistema pelo celular, **para** fazer reservas no corredor, entre uma aula e outra.

**Critérios de aceitação:**
- Dado que o professor acessa o sistema por um celular, quando ele navega e realiza uma reserva, então o sistema funciona adequadamente nesse dispositivo.

### HU14 — Histórico de reservas por um ano
**Como** direção/coordenação, **quero** consultar o histórico de uso do ano inteiro, **para** atender às solicitações da direção.

**Critérios de aceitação:**
- Dado que uma reserva foi registrada há até um ano, quando a coordenação consulta o histórico, então a reserva ainda está disponível no sistema.

### HU15 — Cadastro de laboratórios e técnicos responsáveis
**Como** coordenadora de laboratórios, **quero** que o sistema contemple os seis laboratórios e seus técnicos responsáveis com seus e-mails, **para** que as reservas e avisos sejam direcionados corretamente.

**Critérios de aceitação:**
- Dado que existem seis laboratórios (dois de informática, um de química, um de física e dois de eletrônica), quando o sistema é utilizado, então cada laboratório está associado ao seu técnico responsável e respectivo e-mail.

---

## (2) Requisitos não funcionais

1. **Autenticação integrada:** o sistema deve usar o login já existente da universidade, sem exigir criação de nova senha.
2. **Compatibilidade com celular:** o sistema deve funcionar bem em dispositivos móveis, pois a maioria dos professores reservará pelo celular.
3. **Desempenho/rapidez:** o sistema deve ser rápido ("tem que ser rápido").
4. **Retenção de dados:** as reservas não podem sumir; deve haver pelo menos um ano de histórico guardado.
5. **Disponibilidade de notificação:** o sistema deve enviar avisos por e-mail ao técnico responsável quando houver cancelamento (e avisos ao pessoal em caso de problema no laboratório).
6. **Escala de uso:** o sistema deve suportar o volume atual de solicitações (cerca de cinquenta e-mails por semana só para a coordenação), substituindo o processo por e-mail/planilha.

---

## (3) Dúvidas para a próxima reunião

1. **Prioridade de prova:** como exatamente a prioridade deve funcionar? A reserva de prova sobrepõe/desloca uma reserva já existente, ou apenas tem preferência em caso de solicitações simultâneas? Como o sistema identifica que uma reserva é "prova"?
2. **Cancelamento pela coordenação:** a coordenação pode cancelar qualquer reserva de qualquer laboratório, ou apenas as dos laboratórios que coordena?
3. **Aviso de problema em laboratório:** quem registra o problema? Quem deve ser avisado (técnicos, coordenação, professores com reserva no dia)? Por qual canal (e-mail, sistema)?
4. **Acompanhamento pela coordenação:** o que exatamente a coordenação precisa visualizar? Todas as reservas de todos os laboratórios? Relatórios? Filtros por período/laboratório?
5. **Professor de outro campus:** qual a regra para esses casos ("depende, a gente vê caso a caso")? Precisa de aprovação da coordenação? Quais laboratórios e limites se aplicam?
6. **Quem pode reservar:** além de professores e monitores, algum outro perfil (ex.: técnicos, coordenação) pode reservar? A coordenação realmente não fará reservas?
7. **Definição de "monitor":** como o sistema identifica que um usuário é monitor (vínculo com a universidade)? O limite de duas horas e a restrição a laboratórios de informática valem também para reservas de prova?
8. **Limite de três reservas futuras:** o limite vale por pessoa independentemente do papel (professor, monitor)? Reservas canceladas pela coordenação também liberam vaga?
9. **Horário de funcionamento:** as regras de segunda a sexta (7h–22h), sábado (7h–12h) e domingo fechado valem para todos os laboratórios, inclusive os de informática usados por monitores?
10. **Notificação de cancelamento:** o aviso ao técnico deve ocorrer também quando o cancelamento é feito pela própria coordenação? Por qual canal (e-mail é o único citado)?
11. **Histórico:** "pelo menos um ano guardado" significa que reservas com mais de um ano podem ser excluídas? A direção precisa de relatórios exportáveis?
12. **Cadastro de laboratórios/técnicos:** quem mantém os dados dos seis laboratórios e dos técnicos responsáveis (a coordenação)? O que acontece se um técnico mudar?
13. **Conflito de horário:** a regra de "termina às 10 e começa às 10" vale para qualquer laboratório e qualquer tipo de usuário?
14. **Rapidez:** existe algum tempo de resposta alvo (ex.: segundos) para reservas e consultas?
