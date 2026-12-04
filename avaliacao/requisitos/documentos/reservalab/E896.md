# Análise de Requisitos — Sistema ReservaLab

## 1. Histórias de Usuário com Critérios de Aceitação

### HU01 — Reserva de laboratório pelo professor
**Como** professor, **quero** reservar um laboratório informando laboratório, dia, hora de início e hora de término, **para** garantir o uso do espaço sem depender da coordenação.

**Critérios de aceitação:**
- Dado que o professor está autenticado, quando informar laboratório, data e horário válidos, então o sistema deve registrar a reserva.
- Dado que a reserva solicitada tenha duração superior a 4 horas, quando o professor tentar confirmá-la, então o sistema deve recusar a reserva.
- Dado que a reserva seja solicitada com menos de 24 horas de antecedência, quando o professor tentar confirmá-la, então o sistema deve recusar a reserva.
- Dado que a reserva seja solicitada com mais de 30 dias de antecedência (contando da hora do pedido), quando o professor tentar confirmá-la, então o sistema deve recusar a reserva.
- Dado que a reserva não caiba inteiramente no horário de funcionamento do laboratório, quando o professor tentar confirmá-la, então o sistema deve recusar a reserva.
- Dado que já exista reserva no mesmo laboratório em horário conflitante, quando o professor tentar confirmar, então o sistema deve recusar a reserva (horários adjacentes, como término às 10h e início às 10h, são permitidos).

### HU02 — Reserva por monitor
**Como** monitor, **quero** reservar laboratórios de informática por no máximo duas horas, **para** realizar plantões de dúvidas.

**Critérios de aceitação:**
- Dado que o monitor está autenticado, quando selecionar um laboratório que não seja de informática, então o sistema deve impedir a reserva.
- Dado que a reserva do monitor tenha duração superior a 2 horas, quando ele tentar confirmá-la, então o sistema deve recusar a reserva.
- Dado que a reserva atenda às demais regras (antecedência, janela de 30 dias, horário de funcionamento, conflito), quando o monitor confirmar, então o sistema deve registrar a reserva.

### HU03 — Limite de reservas futuras por pessoa
**Como** coordenadora, **quero** que cada pessoa tenha no máximo três reservas futuras simultâneas, **para** evitar que alguém reserve o semestre inteiro e não use.

**Critérios de aceitação:**
- Dado que a pessoa já possui três reservas futuras marcadas, quando tentar criar uma nova reserva, então o sistema deve recusar.
- Dado que uma reserva da pessoa já tenha começado ou sido cancelada, quando ela tentar criar nova reserva, então o sistema deve permitir (liberando a vaga no limite).

### HU04 — Cancelamento pelo próprio solicitante
**Como** professor ou monitor que fez a reserva, **quero** cancelá-la até duas horas antes do início, **para** liberar o laboratório quando não puder usá-lo.

**Critérios de aceitação:**
- Dado que faltem mais de duas horas para o início da reserva, quando o solicitante cancelar, então o sistema deve registrar o cancelamento.
- Dado que faltem duas horas ou menos para o início, quando o solicitante tentar cancelar, então o sistema deve impedir o cancelamento.
- Dado que uma reserva seja cancelada, quando o cancelamento for concluído, então o sistema deve notificar o técnico responsável pelo laboratório.

### HU05 — Cancelamento pela coordenação
**Como** coordenadora, **quero** cancelar qualquer reserva a qualquer momento, **para** lidar com imprevistos (ex.: falta de energia).

**Critérios de aceitação:**
- Dado que a coordenação está autenticada, quando cancelar uma reserva (independentemente do prazo), então o sistema deve registrar o cancelamento.
- Dado que uma reserva seja cancelada pela coordenação, quando o cancelamento for concluído, então o sistema deve notificar o técnico responsável pelo laboratório.

### HU06 — Visualização da agenda diária por laboratório
**Como** coordenadora ou técnico, **quero** ver as reservas de cada laboratório em um dia, ordenadas por horário, **para** organizar o trabalho.

**Critérios de aceitação:**
- Dado que a coordenação ou o técnico acesse a agenda de um laboratório em um dia, quando a consulta for feita, então o sistema deve exibir as reservas ordenadas por horário de início.
- Dado que existam reservas canceladas, quando a agenda for exibida, então o sistema não deve exibi-las.

### HU07 — Acompanhamento pela coordenação
**Como** coordenadora, **quero** acompanhar as reservas sem precisar criá-las, **para** monitorar o uso dos laboratórios.

**Critérios de aceitação:**
- Dado que a coordenação está autenticada, quando acessar o sistema, então deve ser possível consultar as reservas dos laboratórios.
- Dado que a coordenação acesse o sistema, quando tentar criar uma reserva, então o sistema não deve oferecer essa funcionalidade a ela.

### HU08 — Notificação de problemas em laboratório
**Como** coordenação/técnicos, **quero** que o sistema avise o pessoal quando houver problema em algum laboratório, **para** que todos sejam informados.

**Critérios de aceitação:**
- Dado que um problema seja registrado em um laboratório, quando o registro for concluído, então o sistema deve enviar aviso ao pessoal envolvido.

### HU09 — Autenticação com login da universidade
**Como** usuário do sistema (professor, monitor, técnico, coordenação), **quero** acessar com o login da universidade, **para** não precisar criar outra senha.

**Critérios de aceitação:**
- Dado que o usuário possua login da universidade, quando acessar o sistema, então deve autenticar-se com essas credenciais, sem cadastro de nova senha.

### HU10 — Acesso pelo celular
**Como** professor, **quero** usar o sistema pelo celular, **para** reservar no corredor entre uma aula e outra.

**Critérios de aceitação:**
- Dado que o usuário acesse o sistema por um dispositivo móvel, quando navegar pelas funcionalidades, então a interface deve funcionar adequadamente nesse dispositivo.

### HU11 — Histórico de reservas
**Como** coordenação, **quero** consultar o histórico de uso do ano inteiro, **para** atender às solicitações da direção.

**Critérios de aceitação:**
- Dado que a coordenação solicite o histórico, quando consultar reservas do último ano, então o sistema deve exibir os dados preservados por pelo menos um ano.

### HU12 — Prioridade para provas
**Como** professor, **quero** que reservas para provas tenham prioridade, **para** não ficar sem laboratório em avaliações.

**Critérios de aceitação:**
- *Pendente de definição — ver dúvidas (item 3).* A história não pode ser detalhada sem que a cliente esclareça o que significa "prioridade" (ver D01).

### HU13 — Reserva por professor de outro campus (minicurso)
**Como** professor de outro campus, **quero** reservar laboratório para minicurso, **para** realizar a atividade.

**Critérios de aceitação:**
- *Pendente de definição — ver dúvidas (item 3).* A cliente indicou que "depende, a gente vê caso a caso" (ver D02).

---

## 2. Requisitos Não Funcionais

| ID | Categoria | Requisito |
|----|-----------|-----------|
| RNF01 | Usabilidade / Responsividade | O sistema deve funcionar bem em dispositivos móveis (celular). |
| RNF02 | Desempenho | O sistema deve ser rápido (resposta ágil nas operações). |
| RNF03 | Segurança / Integração | Autenticação integrada ao login institucional da universidade (sem senha própria). |
| RNF04 | Persistência / Retenção de dados | As reservas devem ser mantidas por pelo menos um ano (histórico anual). |
| RNF05 | Notificação | O sistema deve enviar avisos por e-mail: ao técnico do laboratório em caso de cancelamento e ao "pessoal" em caso de problema no laboratório. |
| RNF06 | Disponibilidade / Capacidade | O sistema deve suportar o volume de uso (ex.: ~50 e-mails/semana hoje, com tendência a crescer com autoatendimento). *(Derivado da fala sobre volume; ver D08.)* |

---

## 3. Dúvidas para a Próxima Reunião

**Sobre prioridade de provas (D01):**
- O que significa "prova tem prioridade"? Uma reserva de prova pode sobrepor uma reserva já existente? Se sim, com que antecedência? A reserva preterida é cancelada automaticamente e o solicitante avisado? Como o sistema identifica que a reserva é para prova?

**Sobre professores de outro campus (D02):**
- Quais são os critérios para autorizar a reserva de professor de outro campus? Quem autoriza (coordenação)? Quais laboratórios e limites se aplicam? O professor externo usa o mesmo login institucional?

**Sobre papéis e permissões (D03):**
- Os técnicos têm apenas acesso de visualização da agenda ou também podem cancelar reservas? A coordenação é representada por quantas pessoas/contas?

**Sobre o cadastro de laboratórios (D04):**
- Quem mantém o cadastro dos seis laboratórios e dos técnicos responsáveis (e seus e-mails)? Haverá inclusão de novos laboratórios?

**Sobre o "aviso ao pessoal" em caso de problema (D05):**
- Quem exatamente deve ser avisado (coordenação, técnicos, professores com reserva no laboratório)? Por qual canal (e-mail, notificação no sistema)?

**Sobre cancelamento e notificação (D06):**
- O aviso ao técnico em caso de cancelamento deve ser por e-mail? Há prazo máximo para o aviso?

**Sobre a regra de antecedência e a janela de 30 dias (D07):**
- A antecedência mínima de 24h e o máximo de 30 dias valem também para monitores e para a coordenação? A coordenação pode criar reservas fora dessas regras?

**Sobre volume e desempenho (D08):**
- Qual o número estimado de usuários simultâneos e de reservas por dia, para calibrarmos o requisito de desempenho?

**Sobre histórico (D09):**
- "Pelo menos um ano guardado" significa que dados mais antigos podem ser descartados? Há exigência de relatórios/exportação para a direção?

**Sobre conflito de horários (D10):**
- Confirmar: reservas no mesmo laboratório com horários adjacentes (término = início) são permitidas; apenas sobreposição é bloqueada. Reservas em laboratórios diferentes no mesmo horário são permitidas, correto?

**Sobre o limite de três reservas futuras (D11):**
- O limite de três reservas futuras se aplica a todos os papéis (professor, monitor)? Reservas já iniciadas mas não encerradas contam para o limite?

---

**Observação:** As histórias HU12 e HU13 foram mantidas como esboços propositalmente, pois a entrevista não fornece informação suficiente para critérios de aceitação verificáveis — o detalhamento depende das respostas às dúvidas D01 e D02.
