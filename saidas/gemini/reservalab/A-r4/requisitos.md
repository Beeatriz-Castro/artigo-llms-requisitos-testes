### 1. Histórias de Usuário e Critérios de Aceitação

**HU01 — Realizar reserva de laboratório (Professor)**

* **História:** Como **professor**, quero **reservar um laboratório informando o laboratório desejado, a data, a hora de início e a hora de término**, para **garantir o espaço para minhas atividades sem depender de aprovação manual por e-mail**.
* **Critérios de Aceitação:**
* **Cenário 1 (Reserva válida):** **Dado** que sou um professor autenticado, possuo menos de 3 reservas futuras ativas e o laboratório está livre no horário desejado, **quando** solicito uma reserva com duração de até 4 horas, feita com antecedência mínima de 24 horas e máxima de 30 dias (a partir da hora do pedido), dentro do horário de funcionamento (segunda a sexta das 07h às 22h; sábado das 07h às 12h), **então** o sistema registra a reserva com sucesso.
* **Cenário 2 (Duração excedida):** **Dado** que sou um professor tentando reservar um laboratório, **quando** informo um intervalo superior a 4 horas, **então** o sistema recusa a reserva e informa que o limite máximo é de 4 horas.
* **Cenário 3 (Fora da janela de antecedência):** **Dado** que sou um professor tentando reservar um laboratório, **quando** solicito uma reserva com menos de 24 horas ou mais de 30 dias de antecedência em relação à hora atual do pedido, **então** o sistema recusa a solicitação.
* **Cenário 4 (Fora do horário de funcionamento):** **Dado** que sou um professor tentando reservar um laboratório, **quando** escolho um domingo ou um horário que ultrapasse o funcionamento (07h–22h de seg. a sex.; 07h–12h aos sábados), **então** o sistema recusa a reserva.
* **Cenário 5 (Conflito de horário):** **Dado** que já existe uma reserva ativa para um laboratório em determinado período, **quando** solicito uma nova reserva que se sobrepõe a esse horário, **então** o sistema recusa a solicitação.
* **Cenário 6 (Horários consecutivos sem sobreposição):** **Dado** que existe uma reserva que termina exatamente às 10h00 em um laboratório, **quando** solicito uma reserva para o mesmo laboratório iniciando às 10h00, **então** o sistema permite a reserva normalmente.
* **Cenário 7 (Limite de reservas simultâneas):** **Dado** que já possuo 3 reservas futuras marcadas (que ainda não começaram e não foram canceladas), **quando** tento realizar uma quarta reserva, **então** o sistema impede a operação até que uma das reservas existentes seja iniciada ou cancelada.



---

**HU02 — Realizar reserva de laboratório de informática (Monitor)**

* **História:** Como **monitor**, quero **reservar um laboratório de informática**, para **realizar meus plantões de dúvidas com os alunos**.
* **Critérios de Aceitação:**
* **Cenário 1 (Reserva válida de monitor):** **Dado** que sou um monitor autenticado e possuo menos de 3 reservas futuras ativas, **quando** solicito a reserva de um laboratório de informática com duração de até 2 horas (respeitando as regras gerais de antecedência, horário de funcionamento e disponibilidade), **então** o sistema confirma a reserva.
* **Cenário 2 (Tentativa de reservar laboratório não permitido):** **Dado** que sou um monitor autenticado, **quando** tento reservar um laboratório de química, física ou eletrônica, **então** o sistema bloqueia a operação.
* **Cenário 3 (Duração acima do limite para monitor):** **Dado** que sou um monitor tentando reservar um laboratório de informática, **quando** solicito um período superior a 2 horas, **então** o sistema recusa a reserva.



---

**HU03 — Cancelar própria reserva**

* **História:** Como **usuário que realizou uma reserva (professor ou monitor)**, quero **cancelar minha reserva**, para **liberar o laboratório caso não precise mais utilizá-lo e liberar meu limite de reservas futuras**.
* **Critérios de Aceitação:**
* **Cenário 1 (Cancelamento dentro do prazo):** **Dado** que possuo uma reserva ativa cujo horário de início ocorrerá em mais de 2 horas, **quando** solicito o cancelamento no sistema, **então** a reserva é cancelada, deixa de contar no meu limite de 3 reservas ativas e o técnico responsável pelo laboratório é notificado.
* **Cenário 2 (Tentativa de cancelamento fora do prazo):** **Dado** que possuo uma reserva ativa que começará em 2 horas ou menos, **quando** tento cancelá-la pelo sistema, **então** o sistema impede o cancelamento e informa que apenas a coordenação pode realizá-lo nesse prazo.



---

**HU04 — Cancelar qualquer reserva a qualquer momento (Coordenação)**

* **História:** Como **coordenadora de laboratórios**, quero **cancelar qualquer reserva a qualquer momento**, para **gerenciar imprevistos como falta de energia ou indisponibilidade emergencial do espaço**.
* **Critérios de Aceitação:**
* **Cenário 1 (Cancelamento pela coordenação):** **Dado** que estou autenticada como coordenadora e existe uma reserva agendada (independentemente de faltar mais ou menos de 2 horas para o início), **quando** cancelo essa reserva, **então** o status da reserva é alterado para cancelada e o técnico responsável pelo laboratório é notificado.



---

**HU05 — Consultar agenda diária por laboratório**

* **História:** Como **coordenadora de laboratórios ou técnico responsável**, quero **visualizar as reservas ativas de um dia específico para cada laboratório, ordenadas por horário**, para **acompanhar a ocupação e organizar a preparação dos espaços**.
* **Critérios de Aceitação:**
* **Cenário 1 (Visualização da agenda):** **Dado** que estou autenticado como coordenadora ou técnico e seleciono um laboratório e uma data, **quando** consulto a agenda do dia, **então** o sistema exibe apenas as reservas não canceladas daquele laboratório e data, ordenadas cronologicamente pelo horário de início.



---

**HU06 — Notificar técnico sobre cancelamento**

* **História:** Como **técnico responsável por um laboratório**, quero **ser avisado sempre que uma reserva do meu laboratório for cancelada**, para **não preparar o espaço desnecessariamente**.
* **Critérios de Aceitação:**
* **Cenário 1 (Envio de aviso):** **Dado** que existe uma reserva vinculada a um laboratório que possui um técnico responsável com e-mail cadastrado, **quando** essa reserva é cancelada (pelo solicitante ou pela coordenação), **então** o sistema dispara uma notificação (ex.: por e-mail) ao técnico daquele laboratório.



---

**HU07 — Notificar usuários sobre problemas em laboratório**

* **História:** Como **usuário com reserva ou envolvido no uso dos laboratórios**, quero **ser avisado quando ocorrer algum problema em um laboratório**, para **tomar ciência da indisponibilidade ou falha no espaço**.
* **Critérios de Aceitação:**
* **Cenário 1 (Alerta de problema):** **Dado** que um problema é registrado ou identificado em um dos laboratórios, **quando** o evento ocorre no sistema, **então** o sistema envia um aviso aos usuários afetados ("o pessoal"). *(Nota: detalhamento pendente de esclarecimento com a cliente).*



---

**HU08 — Consultar histórico de uso anual**

* **História:** Como **coordenadora de laboratórios**, quero **consultar o histórico de uso dos laboratórios de pelo menos um ano**, para **atender às solicitações de prestação de contas da direção**.
* **Critérios de Aceitação:**
* **Cenário 1 (Acesso ao histórico):** **Dado** que estou autenticada como coordenadora, **quando** consulto os registros de reservas realizadas nos últimos 12 meses, **então** o sistema mantém e exibe os dados armazenados sem exclusão automática nesse período.



---

### 2. Requisitos Não Funcionais (RNF)

* **RNF01 — Autenticação Integrada (Single Sign-On / Institucional):** O sistema deve utilizar o login institucional já existente da universidade, sem exigir que os usuários criem uma nova senha exclusiva para o ReservaLab.
* **RNF02 — Responsividade / Compatibilidade Mobile:** A interface do sistema deve ser responsiva e otimizada para acesso via smartphones/celulares, garantindo boa usabilidade em telas pequenas.
* **RNF03 — Desempenho / Tempo de Resposta:** O sistema deve ser rápido no carregamento e no processamento das reservas, permitindo que professores realizem agendamentos brevemente entre uma aula e outra.
* **RNF04 — Retenção e Persistência de Dados:** O sistema deve armazenar e manter acessível o histórico de reservas e uso dos laboratórios por, no mínimo, 1 ano (12 meses).
* **RNF05 — Restrição de Perfil / Controle de Acesso:** O sistema deve diferenciar permissões por perfil de usuário (Professor, Monitor, Técnico e Coordenação), impedindo que alunos comuns acessem a funcionalidade de reserva e impedindo que a coordenação realize reservas (atuando apenas no acompanhamento e cancelamento).

---

### 3. Dúvidas para a Próxima Reunião com a Cliente

1. **Prioridade de provas:** Como exatamente funcionará a prioridade para provas? Uma reserva marcada como "prova" pode sobrescrever/cancelar automaticamente uma reserva comum já existente no mesmo horário, ou o professor precisa solicitar à coordenação para cancelar a anterior? Além disso, provas ignoram alguma regra (como antecedência mínima de 24h ou limite de 3 reservas)?
2. **Professores de outro campus (minicursos):** Como será tratado o acesso de professores externos/de outro campus? Eles possuem o login institucional da universidade ou precisarão de um cadastro temporário? Quem fará a reserva para eles (eles mesmos após liberação ou a própria coordenação, apesar de ela ter dito que não pretende fazer reservas)?
3. **Aviso de "problema em algum laboratório":** Quem registra que deu problema no laboratório (o técnico ou a coordenação)? Como esse aviso deve ser enviado (e-mail, notificação no sistema) e exatamente quem é "o pessoal" que precisa ser avisado (apenas quem tem reserva naquele laboratório/dia ou todos os professores e técnicos)?
4. **Comunicação com o solicitante quando a coordenação cancela:** Quando a coordenação cancela uma reserva (ex.: falta de energia), além de avisar o técnico, o sistema também deve enviar um aviso automático ao professor ou monitor que havia feito a reserva?
5. **Escopo do histórico anual para a direção:** Quais informações precisam constar no histórico de 1 ano pedido pela direção? Basta listar as reservas passadas na tela ou ela precisa exportar um relatório (ex.: planilha/PDF) com dados consolidados (taxa de ocupação, reservas efetivadas vs. canceladas, uso por curso/professor)?
6. **Dados iniciais e cadastro de laboratórios/técnicos:** Os 6 laboratórios atuais (2 de informática, 1 de química, 1 de física, 2 de eletrônica) e os e-mails dos respectivos técnicos serão cadastrados previamente pela equipe de TI ou a coordenação precisa de uma tela para gerenciar (adicionar/editar) laboratórios e trocar o técnico responsável no futuro?
7. **Identificação de perfis no login da universidade:** O sistema de login da universidade já distingue automaticamente quem é professor, aluno comum, monitor e técnico, ou será necessário importar/gerenciar uma lista de monitores autorizados a cada semestre?
