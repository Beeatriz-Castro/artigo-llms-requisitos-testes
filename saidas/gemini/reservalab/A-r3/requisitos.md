## 1. Histórias de Usuário e Critérios de Aceitação

### HU01 — Realizar reserva de laboratório (Professor)

**Como** professor,

**quero** reservar um laboratório informando o laboratório desejado, o dia, o horário de início e o horário de término,

**para** agendar minhas aulas ou provas sem precisar solicitar por e-mail à coordenação.

**Critérios de Aceitação:**

* **Dado** que o professor está autenticado e o laboratório está livre no intervalo desejado, **quando** ele solicitar uma reserva dentro do horário de funcionamento (segunda a sexta, das 07h às 22h; sábado, das 07h às 12h), **então** o sistema deve registrar a reserva.
* **Dado** que o professor informa uma duração maior que 4 horas, **quando** ele tentar confirmar a reserva, **então** o sistema deve recusar a solicitação.
* **Dado** que o horário de início da reserva está a menos de 24 horas ou a mais de 30 dias do momento do pedido, **quando** o professor tentar confirmar a reserva, **então** o sistema deve recusar a solicitação.
* **Dado** que a reserva solicitada cai em um domingo ou ultrapassa o horário de funcionamento do dia, **quando** o professor tentar confirmar a reserva, **então** o sistema deve recusar a solicitação.
* **Dado** que o professor já possui 3 reservas futuras ativas (que ainda não começaram e não foram canceladas), **quando** ele tentar criar uma quarta reserva, **então** o sistema deve bloquear o novo agendamento até que uma das anteriores inicie ou seja cancelada.
* **Dado** que já existe uma reserva para o mesmo laboratório no horário solicitado, **quando** o professor tentar reservar, **então** o sistema deve recusar por conflito de horário.
* **Dado** que existe uma reserva que termina exatamente no horário em que a nova começa (ex.: uma termina às 10h e a outra começa às 10h), **quando** o professor solicitar a nova reserva, **então** o sistema deve permitir o agendamento sem acusar conflito.

---

### HU02 — Realizar reserva de laboratório de informática (Monitor)

**Como** monitor,

**quero** reservar um laboratório de informática por até duas horas,

**para** realizar meus plantões de dúvidas com os alunos.

**Critérios de Aceitação:**

* **Dado** que o monitor tenta reservar um laboratório que não seja de informática (química, física ou eletrônica), **quando** ele tentar confirmar a reserva, **então** o sistema deve recusar a solicitação.
* **Dado** que o monitor seleciona um laboratório de informática e informa uma duração superior a 2 horas, **quando** ele tentar confirmar a reserva, **então** o sistema deve recusar a solicitação.
* **Dado** que o monitor respeita o limite de 2 horas em laboratório de informática e demais regras gerais (antecedência de 24h a 30 dias, horário de funcionamento, limite de 3 reservas futuras ativas e ausência de conflito), **quando** ele confirmar a solicitação, **então** o sistema deve registrar a reserva.

---

### HU03 — Cancelar a própria reserva (Professor ou Monitor)

**Como** solicitante da reserva (professor ou monitor),

**quero** cancelar uma reserva que eu mesmo fiz,

**para** liberar o laboratório caso eu não vá mais utilizá-lo.

**Critérios de Aceitação:**

* **Dado** que faltam 2 horas ou mais para o início da reserva, **quando** o solicitante acionar o cancelamento, **então** o sistema deve cancelar a reserva e liberar a cota de reservas ativas do usuário.
* **Dado** que faltam menos de 2 horas para o início da reserva, **quando** o solicitante tentar cancelá-la, **então** o sistema deve impedir o cancelamento e informar que apenas a coordenação pode realizá-lo.

---

### HU04 — Cancelar qualquer reserva a qualquer momento (Coordenação)

**Como** coordenadora de laboratórios,

**quero** cancelar qualquer reserva ativa a qualquer momento,

**para** gerenciar imprevistos como falta de energia ou problemas nos laboratórios.

**Critérios de Aceitação:**

* **Dado** que a coordenadora está autenticada e seleciona uma reserva ativa (mesmo faltando menos de 2 horas para o início ou já em andamento), **quando** ela confirmar o cancelamento, **então** o sistema deve cancelar a reserva e liberar a cota de reservas ativas do solicitante original.

---

### HU05 — Notificar técnico sobre cancelamento de reserva

**Como** técnico responsável pelo laboratório,

**quero** ser avisado por e-mail sempre que uma reserva do meu laboratório for cancelada,

**para** não preparar o ambiente desnecessariamente.

**Critérios de Aceitação:**

* **Dado** que uma reserva foi cancelada (pelo solicitante ou pela coordenação), **quando** o cancelamento for confirmado no sistema, **então** o sistema deve enviar uma notificação para o e-mail do técnico responsável por aquele laboratório específico.

---

### HU06 — Consultar agenda diária por laboratório (Coordenação e Técnicos)

**Como** coordenadora ou técnico de laboratório,

**quero** visualizar as reservas ativas de um laboratório específico em um determinado dia, ordenadas por horário,

**para** acompanhar a ocupação e organizar o trabalho de preparação.

**Critérios de Aceitação:**

* **Dado** que a coordenadora ou o técnico seleciona um laboratório e uma data, **quando** consultar a agenda, **então** o sistema deve listar as reservas em ordem cronológica pelo horário de início.
* **Dado** que existem reservas canceladas para aquele laboratório na data consultada, **quando** a agenda for exibida, **então** as reservas canceladas não devem aparecer na listagem.

---

### HU07 — Avisar usuários sobre problemas em laboratório

**Como** coordenadora de laboratórios,

**quero** que o sistema avise os usuários quando ocorrer algum problema em um laboratório,

**para** que todos os envolvidos fiquem cientes da indisponibilidade ou falha.

**Critérios de Aceitação:**

* **Dado** que um problema é registrado/sinalizado em um laboratório, **quando** o aviso for disparado, **então** o sistema deve notificar o pessoal afetado. *(Nota: os detalhes de quem são os destinatários e o canal de envio dependem de esclarecimento na próxima reunião).*

---

### HU08 — Autenticar com login institucional

**Como** usuário do sistema (professor, monitor, técnico ou coordenadora),

**quero** acessar o ReservaLab utilizando meu login da universidade,

**para** não precisar criar e memorizar uma nova senha.

**Critérios de Aceitação:**

* **Dado** que o usuário possui credenciais válidas da universidade, **quando** ele tentar acessar o sistema com esse login, **então** o sistema deve autenticá-lo com o seu respectivo perfil de permissão (sem exigir cadastro de nova senha).
* **Dado** que a coordenadora está autenticada, **quando** ela acessar o sistema, **então** ela não deve ter opção de criar reservas para si, apenas acompanhar, cancelar e gerenciar exceções.

---

### HU09 — Consultar histórico anual de uso

**Como** coordenadora de laboratórios,

**quero** que os registros de reservas fiquem armazenados por pelo menos um ano,

**para** atender às solicitações da direção sobre o histórico de uso anual dos laboratórios.

**Critérios de Aceitação:**

* **Dado** que reservas foram realizadas no sistema, **quando** a coordenadora precisar consultar dados de uso de até 12 meses atrás, **então** os registros devem estar preservados e acessíveis no sistema.

---

## 2. Requisitos Não Funcionais

* **RNF01 — Autenticação Integrada (SSO/Login Institucional):** O sistema deve integrar-se ao serviço de autenticação já existente da universidade, proibindo a criação de senhas locais exclusivas para o sistema.
* **RNF02 — Responsividade / Compatibilidade Mobile:** A interface do sistema deve ser responsiva e otimizada para uso em dispositivos móveis (celulares), permitindo operação ágil em deslocamentos (ex.: nos corredores entre aulas).
* **RNF03 — Desempenho:** O sistema deve apresentar tempo de resposta rápido nas operações de consulta e reserva, adequando-se ao uso rápido via celular nos intervalos entre aulas.
* **RNF04 — Retenção e Armazenamento de Dados:** O sistema deve manter o histórico de reservas armazenado por, no mínimo, 1 ano (12 meses) para fins de prestação de contas à direção.
* **RNF05 — Concorrência / Integridade Transacional:** O sistema deve garantir que duas solicitações simultâneas para o mesmo laboratório e horário não resultem em dupla reserva (recusando uma delas).
* **RNF06 — Integração com Serviço de E-mail:** O sistema deve ser capaz de disparar notificações automáticas por e-mail para os técnicos responsáveis pelos laboratórios.
* **RNF07 — Controle de Acesso Baseado em Perfis:** O sistema deve restringir funcionalidades conforme o perfil do usuário (Professor, Monitor, Técnico, Coordenação), impedindo, por exemplo, que alunos comuns acessem ou que a coordenação crie reservas.

---

## 3. Dúvidas para a Próxima Reunião com a Cliente

1. **Prioridade de provas ("Depois a gente vê isso com calma"):**
* Como funciona na prática a prioridade de prova? Ela permite sobrescrever/cancelar automaticamente uma reserva comum já existente no mesmo horário, ou apenas dá preferência em algum fluxo de aprovação?
* Caso uma reserva comum seja derrubada por uma prova, o professor que perdeu o horário deve ser notificado? E isso libera imediatamente a cota de 3 reservas dele?
* Existe um limite de antecedência diferente para agendar provas (ex.: menos de 24h) ou vale a mesma regra geral?


2. **Professores de outros campi / Minicursos ("aí depende, a gente vê caso a caso"):**
* Como esse caso será tratado no sistema? A coordenadora poderá cadastrar/autorizar temporariamente um professor visitante, ou ela mesma lançará a reserva excepcionalmente no sistema (apesar de ter dito que não fará reservas)?
* Professores de outros campi possuem o mesmo login unificado da universidade ou precisariam de um acesso diferenciado?


3. **Aviso de problemas nos laboratórios ("quando der problema em algum laboratório, o sistema tem que avisar o pessoal"):**
* Quem registra que deu problema no laboratório: o técnico responsável, a coordenadora ou ambos?
* Quem é "o pessoal" que precisa ser avisado: apenas os professores/monitores que têm reservas futuras naquele laboratório ou todos os usuários cadastrados no sistema?
* Qual o meio de aviso esperado (e-mail, notificação na tela do sistema/celular)?
* Quando um laboratório está com problema, o sistema deve bloquear automaticamente novas reservas para ele até que seja liberado?


4. **Regras de cálculo de limites e horários:**
* O limite de **3 reservas ativas** vale por usuário independentemente do perfil, ou professores que ministram muitas disciplinas têm alguma exceção?
* Quando uma reserva já começou (ex.: aula das 08h às 10h, e agora são 08h05), a cota já é liberada naquele instante para ele fazer uma nova reserva futura?
* O prazo de **24 horas de antecedência** é contado em horas corridas (incluindo domingos e madrugadas) ou apenas em horas úteis de funcionamento dos laboratórios?
* Existe algum tempo mínimo de reserva (ex.: 30 minutos, 1 hora) ou intervalo padrão (ex.: blocos de 50 minutos de aula)?


5. **Histórico de uso para a direção:**
* Além de manter os dados guardados por pelo menos 1 ano, a coordenadora precisa de alguma tela de relatório, filtros específicos (por laboratório, por professor, por período) ou exportação de planilha/PDF para entregar à direção?
* As reservas canceladas também devem entrar no histórico guardado por 1 ano para fins de auditoria/relatório?


6. **Cadastro inicial e manutenção de laboratórios e técnicos:**
* Os 6 laboratórios iniciais e os e-mails dos respectivos técnicos serão configurados fixamente na implantação ou a coordenadora precisa de uma tela administrativa para editar técnicos, trocar e-mails ou cadastrar novos laboratórios no futuro?
* Como o sistema identificará quem é **Professor**, **Monitor**, **Técnico** ou **Coordenação** a partir do login da universidade? Essa informação já vem integrada do sistema acadêmico/RH da instituição?
