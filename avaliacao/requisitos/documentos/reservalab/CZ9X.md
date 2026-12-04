Com base exclusivamente nas informações fornecidas na transcrição da entrevista do sistema **ReservaLab**, seguem os entregáveis solicitados.

---

## (1) Histórias de Usuário e Critérios de Aceitação

### US01 — Realizar reserva de laboratório (Professor)

**Como** professor,

**quero** reservar um laboratório informando o laboratório desejado, o dia, a hora de início e a hora de término,

**para** agendar minhas aulas diretamente sem depender da intermediação da coordenação.

* **Critério de Aceitação 1 (Sucesso e limite de duração):**
**Dado** que estou autenticado como professor e possuo menos de 3 reservas futuras ativas,
**quando** solicito uma reserva para um laboratório disponível com duração de até 4 horas, dentro do horário de funcionamento e da janela de antecedência permitida,
**então** o sistema confirma e registra a reserva.
* **Critério de Aceitação 2 (Recusa por duração excedida):**
**Dado** que estou autenticado como professor,
**quando** tento realizar uma reserva com duração superior a 4 horas,
**então** o sistema recusa a solicitação e informa o limite máximo permitido.
* **Critério de Aceitação 3 (Conflito e adjacência de horários):**
**Dado** que existe uma reserva confirmada para um laboratório das 08:00 às 10:00,
**quando** tento reservar o mesmo laboratório das 09:00 às 11:00,
**então** o sistema recusa por conflito de horário;
**mas quando** tento reservar das 10:00 às 12:00,
**então** o sistema permite a reserva.

### US02 — Realizar reserva de laboratório de informática (Monitor)

**Como** monitor,

**quero** reservar um laboratório de informática por até duas horas,

**para** realizar meus plantões de dúvidas com os alunos.

* **Critério de Aceitação 1 (Restrição de tipo de laboratório):**
**Dado** que estou autenticado como monitor,
**quando** tento reservar um laboratório de química, física ou eletrônica,
**então** o sistema bloqueia a operação, permitindo seleção apenas dos laboratórios de informática.
* **Critério de Aceitação 2 (Limite de duração para monitor):**
**Dado** que estou autenticado como monitor e seleciono um laboratório de informática disponível,
**quando** solicito uma reserva com duração superior a 2 horas,
**então** o sistema recusa a reserva;
**mas quando** solicito com duração de até 2 horas (respeitando as demais regras),
**então** o sistema confirma a reserva.

### US03 — Validar janela de antecedência da reserva

**Como** sistema (regra de negócio definida pela coordenação),

**quero** validar a antecedência do pedido de reserva em relação ao horário de início da utilização,

**para** garantir tempo hábil de preparação pelos técnicos e evitar agendamentos esquecidos a longo prazo.

* **Critério de Aceitação 1 (Antecedência mínima):**
**Dado** que um usuário tenta reservar um laboratório disponível,
**quando** o horário de início da reserva está a menos de 24 horas do momento atual do pedido,
**então** o sistema recusa a solicitação.
* **Critério de Aceitação 2 (Antecedência máxima):**
**Dado** que um usuário tenta reservar um laboratório disponível,
**quando** o horário de início da reserva está a mais de 30 dias contados a partir da data/hora do pedido,
**então** o sistema recusa a solicitação.

### US04 — Validar horário de funcionamento dos laboratórios

**Como** sistema (regra de negócio definida pela coordenação),

**quero** restringir as reservas aos dias e horários de funcionamento dos laboratórios,

**para** impedir agendamentos em períodos em que o espaço está fechado.

* **Critério de Aceitação 1 (Segunda a sexta-feira):**
**Dado** que o usuário seleciona um dia entre segunda e sexta-feira,
**quando** o horário de início for anterior às 07:00 ou o horário de término ultrapassar as 22:00,
**então** o sistema recusa a reserva.
* **Critério de Aceitação 2 (Sábado):**
**Dado** que o usuário seleciona um sábado,
**quando** o horário de início for anterior às 07:00 ou o horário de término ultrapassar as 12:00,
**então** o sistema recusa a reserva.
* **Critério de Aceitação 3 (Domingo):**
**Dado** que o usuário seleciona um domingo,
**quando** tenta realizar qualquer reserva,
**então** o sistema recusa a operação por ser dia fechado.

### US05 — Limitar reservas futuras simultâneas por usuário

**Como** coordenadora de laboratórios,

**quero** limitar cada usuário a no máximo três reservas futuras ativas simultaneamente,

**para** evitar que uma mesma pessoa bloqueie horários por todo o semestre sem utilizá-los.

* **Critério de Aceitação 1 (Bloqueio ao atingir o limite):**
**Dado** que o usuário já possui 3 reservas ativas agendadas para horários futuros,
**quando** tenta criar uma quarta reserva,
**então** o sistema recusa a solicitação.
* **Critério de Aceitação 2 (Liberação de vaga):**
**Dado** que o usuário possuía 3 reservas futuras ativas,
**quando** uma dessas reservas é cancelada ou atinge seu horário de início,
**então** o saldo do usuário volta a ter vaga disponível e ele pode realizar uma nova reserva.

### US06 — Cancelar própria reserva

**Como** usuário solicitante (professor ou monitor),

**quero** cancelar uma reserva feita por mim com até duas horas de antecedência do início,

**para** liberar o laboratório quando não precisar mais utilizá-lo.

* **Critério de Aceitação 1 (Cancelamento no prazo):**
**Dado** que possuo uma reserva ativa cujo início ocorrerá em 2 horas ou mais,
**quando** solicito o cancelamento no sistema,
**então** a reserva é cancelada e o horário volta a ficar disponível.
* **Critério de Aceitação 2 (Bloqueio fora do prazo):**
**Dado** que possuo uma reserva ativa cujo início ocorrerá em menos de 2 horas,
**quando** tento cancelá-la pelo sistema,
**então** o sistema bloqueia a ação e informa que o cancelamento só pode ser feito pela coordenação.

### US07 — Cancelar qualquer reserva a qualquer momento (Coordenação)

**Como** coordenadora de laboratórios,

**quero** cancelar qualquer reserva ativa a qualquer momento,

**para** gerenciar imprevistos (como falta de energia) ou demandas após o prazo limite do solicitante.

* **Critério de Aceitação 1 (Cancelamento irrestrito pela coordenação):**
**Dado** que estou autenticada como coordenação,
**quando** seleciono qualquer reserva ativa (independentemente de faltar menos de 2 horas para o início ou de quem a criou) e confirmo o cancelamento,
**então** a reserva é cancelada imediatamente.

### US08 — Notificar técnico sobre cancelamento de reserva

**Como** técnico responsável pelo laboratório,

**quero** ser avisado sempre que uma reserva do meu laboratório for cancelada,

**para** não preparar o ambiente e os equipamentos sem necessidade.

* **Critério de Aceitação 1 (Disparo de aviso no cancelamento):**
**Dado** que existe uma reserva ativa em um laboratório que possui um técnico responsável cadastrado com e-mail,
**quando** essa reserva é cancelada (pelo solicitante ou pela coordenação),
**então** o sistema envia automaticamente uma notificação ao técnico responsável por aquele laboratório.

### US09 — Consultar agenda diária por laboratório

**Como** coordenadora de laboratórios ou técnico responsável,

**quero** visualizar as reservas ativas de um laboratório específico em um determinado dia ordenadas cronologicamente,

**para** acompanhar o uso e organizar o trabalho diário de preparação.

* **Critério de Aceitação 1 (Ordenação e filtro de canceladas):**
**Dado** que acesso a agenda diária de um laboratório para uma data escolhida,
**quando** o sistema exibe a listagem,
**então** as reservas confirmadas aparecem ordenadas pelo horário de início (da mais cedo para a mais tarde) e as reservas canceladas não são exibidas.

### US10 — Alertar sobre problemas em laboratório

**Como** coordenadora de laboratórios,

**quero** que o sistema avise os envolvidos quando ocorrer algum problema em um laboratório,

**para** comunicar rapidamente indisponibilidades ou falhas.

* **Critério de Aceitação 1 (Notificação de ocorrência):**
**Dado** que seja registrado ou identificado um problema em um laboratório,
**quando** o alerta é acionado no sistema,
**então** o sistema notifica o pessoal afetado/responsável. *(Nota: os detalhes exatos do fluxo de disparo e destinatários constam nas dúvidas da Seção 3).*

### US11 — Consultar histórico anual de uso

**Como** coordenadora de laboratórios,

**quero** acessar o histórico das reservas realizadas ao longo de pelo menos um ano,

**para** atender às solicitações de prestação de contas e relatórios de uso pedidas pela direção.

* **Critério de Aceitação 1 (Consulta retroativa):**
**Dado** que estou autenticada como coordenação e solicito o histórico de uso,
**quando** filtro ou consulto registros de reservas dos últimos 12 meses,
**então** o sistema exibe os dados preservados das reservas do período.

---

## (2) Requisitos Não Funcionais (RNFs)

1. **Autenticação e Integração (Segurança / Usabilidade):** O sistema deve utilizar o login institucional já existente da universidade (autenticação única/integrada), sem exigir que os usuários criem uma nova senha.
2. **Responsividade / Compatibilidade Mobile (Usabilidade):** A interface do sistema deve ser responsiva e funcionar adequadamente em dispositivos móveis (celulares), permitindo reservas rápidas entre aulas.
3. **Desempenho (Performance):** O sistema deve ser rápido no carregamento e na efetivação das operações de reserva.
4. **Retenção e Persistência de Dados (Confiabilidade / Disponibilidade):** O sistema deve armazenar e manter disponível o histórico de reservas por, no mínimo, 1 (um) ano.
5. **Controle de Acesso por Perfil (Segurança):** O sistema deve restringir funcionalidades e regras de negócio conforme o perfil do usuário autenticado (Professor, Monitor, Técnico, Coordenação e bloqueio para Aluno comum).
6. **Comunicação / Notificações:** O sistema deve ser capaz de enviar avisos automatizados (como via e-mail dos técnicos cadastrados).

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

### Regras de Negócio sobre Prioridade e Exceções

1. **Prioridade de provas:** Você mencionou que *"prova tem prioridade"* e que veríamos isso com calma. Como essa prioridade deve funcionar na prática?
* A reserva de prova permite sobrepor/derrubar uma reserva comum já existente?
* Caso derrube, o professor que perdeu a reserva é notificado automaticamente e a reserva dele volta para o limite de 3 disponíveis?
* Existe algum prazo mínimo para solicitar uma reserva de prova ou restrição de quem pode marcá-la como "prova"?


2. **Professores de outros campi (minicursos):** Você disse que o acesso de professores externos/de outro campus para minicursos é visto *"caso a caso"*.
* Eles possuem login institucional da universidade ou a coordenação fará a reserva em nome deles (mesmo você tendo dito que não pretende fazer reservas pelo sistema)?
* Para minicursos, aplicam-se as mesmas regras (máximo 4h, até 3 reservas futuras, 24h de antecedência)?



### Alertas de Problemas e Notificações

3. **Avisos de problemas no laboratório:** Quando você mencionou *"quando der problema em algum laboratório, o sistema tem que avisar o pessoal"*:
* Quem registra o problema no sistema (o técnico, o professor, a coordenação ou há integração com algum sensor/sistema)?
* Quem exatamente é "o pessoal" que deve ser avisado (todos os professores com reservas futuras naquele laboratório, apenas os do dia, a coordenação, o técnico)?
* Por qual canal esse aviso deve ser enviado (e-mail, notificação no próprio sistema)?


4. **Canal de notificação de cancelamento:** O aviso ao técnico quando uma reserva é cancelada deve ser enviado exclusivamente para o e-mail cadastrado dele ou também exibido dentro do sistema?

### Cadastros, Perfis e Relatórios

5. **Identificação de perfis no login da universidade:** O sistema de login da universidade já informa automaticamente quem é professor, técnico, monitor ou aluno comum, ou será necessário cadastrar/autorizar manualmente quem são os monitores e técnicos no ReservaLab?
6. **Gestão de laboratórios:** Hoje são 6 laboratórios fixos (2 informática, 1 química, 1 física, 2 eletrônica). O sistema precisa de uma tela administrativa para você cadastrar novos laboratórios, editar os existentes ou alterar o técnico responsável no futuro?
7. **Formato do histórico anual para a direção:** Para o histórico de pelo menos 1 ano que a direção solicita, basta visualizar na tela ou você precisa exportar esses dados (ex.: planilha Excel/CSV ou PDF) e filtrar por laboratório, professor ou período?
8. **Cancelamento pela coordenação:** Quando a coordenação cancela uma reserva (ex.: falta de energia), é necessário informar um motivo e notificar também o professor/monitor que havia reservado, além do técnico?
