Com base **apenas** na transcrição da entrevista, seguem os artefatos solicitados.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Reserva de laboratório pelo professor
**Como** professor, **quero** reservar um laboratório escolhendo laboratório, dia, hora de início e hora de término, **para** não depender da coordenação para marcar minhas aulas.

**Critérios de aceitação:**
- **Dado** que o professor está autenticado, **quando** ele informa laboratório, dia, hora de início e hora de término, **então** o sistema deve registrar a reserva, desde que atenda a todas as regras.
- **Dado** que a reserva solicitada tem duração superior a quatro horas, **quando** o professor tentar confirmá-la, **então** o sistema deve recusar a reserva.
- **Dado** que a solicitação é feita com menos de vinte e quatro horas de antecedência, **quando** o professor tentar confirmá-la, **então** o sistema deve recusar a reserva.
- **Dado** que a solicitação é feita com mais de trinta dias de antecedência contados da hora do pedido, **quando** o professor tentar confirmá-la, **então** o sistema deve recusar a reserva.
- **Dado** que já existe uma reserva para o mesmo laboratório em horário conflitante, **quando** o professor tentar confirmar a reserva, **então** o sistema deve recusá-la.
- **Dado** que uma reserva termina exatamente no horário em que outra começa (ex.: uma termina às 10h e outra começa às 10h), **quando** o professor tentar confirmar a segunda, **então** o sistema deve aceitá-la.
- **Dado** que a reserva não cabe inteiramente no horário de funcionamento do laboratório, **quando** o professor tentar confirmá-la, **então** o sistema deve recusá-la.

---

### HU02 — Reserva por monitor
**Como** monitor, **quero** reservar laboratório de informática por no máximo duas horas, **para** realizar meu plantão de dúvidas.

**Critérios de aceitação:**
- **Dado** que o usuário é monitor, **quando** ele tentar reservar um laboratório que não seja de informática, **então** o sistema deve recusar a reserva.
- **Dado** que o usuário é monitor, **quando** ele tentar reservar por mais de duas horas, **então** o sistema deve recusar a reserva.
- **Dado** que o usuário é monitor e a reserva atende às demais regras, **quando** ele confirmar uma reserva de laboratório de informática de até duas horas, **então** o sistema deve aceitá-la.

---

### HU03 — Restrição de reservas futuras por pessoa
**Como** coordenadora, **quero** limitar cada pessoa a no máximo três reservas futuras simultâneas, **para** evitar que alguém reserve o semestre inteiro e depois não use.

**Critérios de aceitação:**
- **Dado** que a pessoa já possui três reservas marcadas para a frente, **quando** ela tentar fazer uma nova reserva, **então** o sistema deve recusá-la.
- **Dado** que uma reserva da pessoa já começou, **quando** ela tentar fazer uma nova reserva, **então** o sistema deve permitir (a reserva iniciada deixa de contar no limite).
- **Dado** que uma reserva da pessoa foi cancelada, **quando** ela tentar fazer uma nova reserva, **então** o sistema deve permitir (a reserva cancelada deixa de contar no limite).

---

### HU04 — Cancelamento pelo próprio solicitante
**Como** professor ou monitor que fez a reserva, **quero** cancelar minha reserva até duas horas antes do início, **para** liberar o laboratório quando eu não puder usá-lo.

**Critérios de aceitação:**
- **Dado** que faltam mais de duas horas para o início da reserva, **quando** o solicitante cancelar, **então** o sistema deve efetivar o cancelamento.
- **Dado** que faltam duas horas ou menos para o início da reserva, **quando** o solicitante tentar cancelar, **então** o sistema deve recusar o cancelamento pelo solicitante.

---

### HU05 — Cancelamento pela coordenação
**Como** coordenadora, **quero** cancelar qualquer reserva a qualquer momento, **para** lidar com situações como falta de energia.

**Critérios de aceitação:**
- **Dado** que a coordenadora está autenticada, **quando** ela cancelar uma reserva, independentemente do prazo, **então** o sistema deve efetivar o cancelamento.

---

### HU06 — Notificação do técnico em caso de cancelamento
**Como** técnico responsável por um laboratório, **quero** ser avisado sempre que uma reserva do meu laboratório for cancelada, **para** não preparar o laboratório à toa.

**Critérios de aceitação:**
- **Dado** que uma reserva de um laboratório é cancelada (pelo solicitante ou pela coordenação), **quando** o cancelamento for efetivado, **então** o sistema deve notificar o técnico responsável daquele laboratório.
- **Dado** que o laboratório tem um técnico responsável com e-mail cadastrado, **quando** houver cancelamento, **então** a notificação deve ser enviada para o e-mail desse técnico.

---

### HU07 — Visualização da agenda diária por laboratório
**Como** coordenadora ou técnico, **quero** ver, para cada laboratório, as reservas de um dia em ordem de horário, **para** organizar o trabalho.

**Critérios de aceitação:**
- **Dado** que existem reservas para um laboratório em um dia, **quando** a coordenação ou o técnico consultar a agenda daquele dia, **então** o sistema deve exibir as reservas ordenadas por horário.
- **Dado** que existem reservas canceladas para aquele laboratório e dia, **quando** a agenda for consultada, **então** as reservas canceladas não devem aparecer.

---

### HU08 — Acompanhamento pela coordenação
**Como** coordenadora, **quero** acompanhar as reservas pelo sistema sem precisar reservar nada, **para** deixar de ser intermediária no processo.

**Critérios de aceitação:**
- **Dado** que a coordenadora está autenticada, **quando** ela acessar o sistema, **então** ela deve poder visualizar as reservas sem realizar reservas em nome próprio.
- **Dado** que a coordenadora acessa o sistema, **então** ela não deve ser obrigada a criar uma reserva para acompanhar as existentes.

---

### HU09 — Aviso de problemas em laboratório
**Como** coordenadora ou técnico, **quero** que o sistema avise o pessoal quando der problema em algum laboratório, **para** que todos sejam informados.

**Critérios de aceitação:**
- **Dado** que for registrado um problema em um laboratório, **quando** o registro for efetuado, **então** o sistema deve avisar o pessoal.
- *(Observação: a transcrição não detalha quem registra o problema, quem é "o pessoal" avisado, nem o canal de aviso — ver dúvidas.)*

---

### HU10 — Autenticação com login da universidade
**Como** professor, monitor, técnico ou coordenadora, **quero** acessar o sistema com o login que já tenho na universidade, **para** não precisar criar outra senha.

**Critérios de aceitação:**
- **Dado** que o usuário possui login da universidade, **quando** ele acessar o sistema, **então** deve autenticar-se com esse login, sem necessidade de criar nova senha.

---

### HU11 — Uso pelo celular
**Como** professor, **quero** usar o sistema pelo celular, **para** fazer reservas no corredor, entre uma aula e outra.

**Critérios de aceitação:**
- **Dado** que o professor acessa o sistema por um celular, **quando** ele utilizar as funções de reserva, **então** o sistema deve funcionar adequadamente nesse dispositivo.

---

### HU12 — Consulta de histórico anual pela direção
**Como** direção, **quero** consultar o histórico de uso do ano inteiro, **para** acompanhar a utilização dos laboratórios.

**Critérios de aceitação:**
- **Dado** que existem reservas registradas nos últimos doze meses, **quando** a direção consultar o histórico, **então** o sistema deve disponibilizar as reservas de pelo menos um ano.

---

## (2) Requisitos não funcionais

1. **Autenticação integrada:** o sistema deve usar o login já existente da universidade, sem exigir criação de nova senha.
2. **Compatibilidade móvel:** o sistema deve funcionar bem em celular (a maioria dos professores reservará pelo celular).
3. **Desempenho:** o sistema deve ser rápido ("tem que ser rápido").
4. **Retenção de dados:** as reservas não podem sumir; deve haver pelo menos um ano de histórico guardado.
5. **Notificação por e-mail:** os técnicos possuem e-mail cadastrado e devem ser avisados por esse canal em caso de cancelamento (e o sistema deve enviar avisos de problemas em laboratórios).
6. **Disponibilidade de horário como regra do domínio:** o sistema deve respeitar o horário de funcionamento — segunda a sexta das 7h às 22h, sábado das 7h às 12h, domingo fechado (a reserva deve caber inteira nesse intervalo).

> Observação: itens como "login da universidade" e "notificação por e-mail" foram citados na entrevista; não foram mencionados requisitos de segurança, disponibilidade (uptime), desempenho quantificado, acessibilidade, backup etc.

---

## (3) Dúvidas para a próxima reunião

1. **Prioridade de prova:** como a prioridade deve funcionar na prática? A prova sobrepõe uma reserva já existente? Se sim, com que antecedência? Quem cadastra a prova? A reserva deslocada é cancelada e o solicitante avisado?
2. **Cancelamento pela coordenação:** a coordenação pode cancelar reservas de qualquer laboratório ou apenas as que ela gerencia? O solicitante também é avisado além do técnico?
3. **Aviso de problemas em laboratório:** quem registra o problema (técnico, coordenação, qualquer usuário)? Quem é "o pessoal" que recebe o aviso? Qual o canal (e-mail, sistema)? O que acontece com as reservas do laboratório com problema — são canceladas automaticamente?
4. **Professor de outro campus / minicurso:** qual o critério para liberar essas reservas ("depende, a gente vê caso a caso")? Quem aprova? Há limite de horário/duração? Essas reservas contam no limite de três reservas futuras?
5. **Limite de três reservas futuras:** o limite é por pessoa em todos os laboratórios? Monitores e professores seguem a mesma regra? A coordenação está sujeita ao limite?
6. **Horário de funcionamento:** o horário é o mesmo para todos os seis laboratórios? Há exceções (ex.: laboratório de química/física)?
7. **Cadastro de laboratórios e técnicos:** quem mantém o cadastro dos seis laboratórios e dos técnicos responsáveis (e seus e-mails)? O sistema precisa permitir incluir/remover laboratórios?
8. **Notificação ao técnico:** o aviso de cancelamento deve ser apenas por e-mail ou também dentro do sistema? Com que antecedência mínima?
9. **Histórico anual:** a direção precisa de relatórios consolidados (ex.: taxa de uso por laboratório) ou apenas a listagem das reservas? Precisa de exportação?
10. **"Avisar o pessoal" sobre problemas:** qual o alcance (professores com reservas no laboratório, técnicos, coordenação, todos)?
11. **Cancelamento pelo solicitante:** o limite de "até duas horas antes" vale igualmente para monitores e professores? Há exceções?
12. **Reservas recorrentes:** a transcrição menciona "reservar o semestre inteiro de uma vez" como problema — o sistema deve permitir reservas recorrentes (com limite) ou apenas reservas individuais?
13. **Perfis de acesso:** além de professor, monitor, técnico, coordenação e direção, existe algum outro perfil? A direção tem apenas leitura?
14. **Desempenho:** "tem que ser rápido" — existe algum tempo de resposta alvo (ex.: segundos) para reserva e consulta?
