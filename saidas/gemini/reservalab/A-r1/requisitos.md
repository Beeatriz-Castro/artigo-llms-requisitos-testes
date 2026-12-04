### 1. Histórias de Usuário e Critérios de Aceitação

**HU01 — Realizar reserva de laboratório (Professor)**

* **História:** Como professor, quero reservar um laboratório informando o espaço, a data, a hora de início e a hora de término, para garantir o local para minhas atividades sem depender de intermediários.
* **Critérios de Aceitação:**
* **Cenário 1 (Reserva válida):** Dado que sou um professor autenticado, quando solicito a reserva de um dos 6 laboratórios disponíveis (informática, química, física ou eletrônica) dentro do horário de funcionamento (segunda a sexta das 07h às 22h, sábado das 07h às 12h), com duração de até 4 horas, antecedência entre 24 horas e 30 dias, sem conflito de horário e possuindo menos de 3 reservas futuras ativas, então o sistema confirma a reserva.
* **Cenário 2 (Duração excedida):** Dado que sou um professor tentando fazer uma reserva, quando informo um intervalo superior a 4 horas, então o sistema bloqueia a operação e informa que a duração máxima permitida é de 4 horas.
* **Cenário 3 (Antecedência fora do prazo):** Dado que sou um professor tentando fazer uma reserva, quando seleciono uma data/hora com menos de 24 horas ou mais de 30 dias de antecedência em relação ao momento do pedido, então o sistema recusa a reserva.
* **Cenário 4 (Fora do horário de funcionamento):** Dado que sou um professor tentando fazer uma reserva, quando o horário de início ou término ultrapassa o expediente (segunda a sexta 07h–22h, sábado 07h–12h) ou cai em um domingo, então o sistema recusa a reserva.
* **Cenário 5 (Limite de reservas simultâneas):** Dado que já possuo 3 reservas futuras ativas (que ainda não começaram e não foram canceladas), quando tento realizar uma quarta reserva, então o sistema bloqueia a operação até que uma das reservas atuais seja iniciada ou cancelada.



**HU02 — Realizar reserva de laboratório de informática (Monitor)**

* **História:** Como monitor, quero reservar um laboratório de informática por até duas horas, para realizar meus plantões de dúvidas.
* **Critérios de Aceitação:**
* **Cenário 1 (Reserva válida de monitor):** Dado que sou um monitor autenticado, quando solicito a reserva de um laboratório de informática com duração de até 2 horas (respeitando o horário de funcionamento, antecedência de 24h a 30 dias, disponibilidade e limite de 3 reservas futuras), então o sistema confirma a reserva.
* **Cenário 2 (Tentativa em outro tipo de laboratório):** Dado que sou um monitor autenticado, quando tento reservar um laboratório de química, física ou eletrônica, então o sistema bloqueia a solicitação.
* **Cenário 3 (Duração excedida para monitor):** Dado que sou um monitor tentando reservar um laboratório de informática, quando informo uma duração superior a 2 horas, então o sistema recusa a reserva.



**HU03 — Impedir conflito de horários e permitir reservas consecutivas**

* **História:** Como sistema, quero bloquear reservas sobrepostas e permitir reservas imediatamente consecutivas, para evitar choque de uso e otimizar o aproveitamento dos laboratórios.
* **Critérios de Aceitação:**
* **Cenário 1 (Conflito de horário):** Dado que existe uma reserva ativa para um laboratório em um determinado intervalo, quando outro usuário solicita reserva para o mesmo laboratório com qualquer sobreposição de horário, então o sistema recusa a nova solicitação.
* **Cenário 2 (Reservas consecutivas):** Dado que existe uma reserva ativa terminando às 10h00 em um laboratório, quando outro usuário solicita reserva para o mesmo laboratório iniciando às 10h00, então o sistema permite a reserva.



**HU04 — Cancelar própria reserva (Solicitante)**

* **História:** Como professor ou monitor que realizou uma reserva, quero cancelar meu agendamento com antecedência, para liberar o laboratório e evitar que o técnico o prepare sem necessidade.
* **Critérios de Aceitação:**
* **Cenário 1 (Cancelamento dentro do prazo):** Dado que possuo uma reserva ativa com início previsto para daqui a mais de 2 horas, quando solicito o cancelamento, então o sistema cancela a reserva, libera meu limite de reservas futuras e envia uma notificação por e-mail ao técnico responsável pelo laboratório.
* **Cenário 2 (Cancelamento fora do prazo):** Dado que possuo uma reserva ativa com início previsto para daqui a 2 horas ou menos, quando tento cancelá-la, então o sistema bloqueia a ação e informa que o cancelamento só pode ser feito pela coordenação.



**HU05 — Cancelar qualquer reserva (Coordenação)**

* **História:** Como coordenadora de laboratórios, quero cancelar qualquer reserva a qualquer momento, para lidar com imprevistos como falta de energia.
* **Critérios de Aceitação:**
* **Cenário 1 (Cancelamento irrestrito pela coordenação):** Dado que sou a coordenadora autenticada, quando seleciono qualquer reserva ativa (independentemente do tempo restante para o início) e confirmo o cancelamento, então o sistema cancela a reserva, libera o limite de reservas do solicitante e notifica o técnico responsável pelo laboratório por e-mail.



**HU06 — Consultar agenda diária dos laboratórios**

* **História:** Como coordenadora ou técnico de laboratório, quero visualizar as reservas ativas de um laboratório para um dia específico em ordem cronológica, para acompanhar o uso e organizar o trabalho de preparação.
* **Critérios de Aceitação:**
* **Cenário 1 (Exibição ordenada e filtrada):** Dado que estou autenticado como coordenadora ou técnico e seleciono um laboratório e uma data, quando consulto a agenda, então o sistema exibe apenas as reservas não canceladas daquele dia, ordenadas pela hora de início.



**HU07 — Notificar sobre problemas em laboratórios**

* **História:** Como usuário do sistema (professor, monitor, técnico ou coordenadora), quero ser avisado quando ocorrer algum problema em um laboratório, para estar ciente de indisponibilidades ou imprevistos.
* **Critérios de Aceitação:**
* **Cenário 1 (Aviso de problema):** Dado que um problema é registrado em um laboratório no sistema, quando a ocorrência é confirmada, então o sistema dispara um aviso para os usuários envolvidos.



**HU08 — Autenticar com credenciais institucionais**

* **História:** Como usuário (professor, monitor, técnico ou coordenadora), quero acessar o sistema usando meu login da universidade, para não precisar criar ou memorizar uma nova senha.
* **Critérios de Aceitação:**
* **Cenário 1 (Login institucional válido):** Dado que estou na tela de acesso do sistema, quando insiro minhas credenciais institucionais válidas da universidade, então o sistema autentica meu acesso com as permissões do meu perfil.



---

### 2. Requisitos Não Funcionais

1. **Integração / Autenticação (SSO):** O sistema deve integrar-se ao serviço de autenticação institucional da universidade para validar o login dos usuários sem exigir cadastro de novas senhas.
2. **Usabilidade / Responsividade (Mobile-First):** A interface do sistema deve ser responsiva e otimizada para uso em dispositivos móveis (celulares), permitindo reservas rápidas entre aulas.
3. **Desempenho:** O sistema deve apresentar tempo de resposta rápido durante as operações de consulta e realização de reservas.
4. **Retenção e Disponibilidade de Dados:** O sistema deve armazenar e manter acessível o histórico de reservas por, no mínimo, 1 ano para consulta e prestação de contas à direção.
5. **Comunicação / Notificação:** O sistema deve realizar o envio automático de notificações por e-mail aos técnicos responsáveis quando ocorrerem cancelamentos (e emitir avisos em caso de problemas nos laboratórios).
6. **Controle de Acesso (Segurança):** O sistema deve restringir funcionalidades e regras de negócio conforme o perfil do usuário autenticado (professor, monitor, técnico, coordenadora e bloqueio para alunos comuns).

---

### 3. Dúvidas para a Próxima Reunião

1. **Regra de prioridade para provas:** Como funciona na prática a prioridade de "prova"? Uma reserva marcada como prova pode sobrepor/cancelar uma reserva comum já existente? Se sim, até quanto tempo antes o professor pode fazer isso e quem deve ser avisado?
2. **Fluxo de "problemas no laboratório":** Quem registra que houve um problema no laboratório (técnico, coordenação ou ambos)? Quem exatamente é "o pessoal" que precisa ser avisado (todos os usuários, apenas quem tem reserva futura naquele laboratório ou a coordenação)? E qual o canal de aviso (e-mail, alerta no sistema)?
3. **Professores de outros campus / minicursos:** Eles possuem o login institucional integrado ao sistema ou precisam de um cadastro temporário/manual? As reservas deles serão feitas por eles mesmos (com alguma regra específica) ou pela coordenação/outro professor?
4. **Notificações para os técnicos:** O técnico precisa ser avisado apenas quando uma reserva é *cancelada*, ou também quando uma nova reserva é *criada* (já que ele precisa preparar o laboratório com 24h de antecedência)?
5. **Relatório histórico:** Além de guardar os dados por pelo menos 1 ano, a coordenação precisa de alguma tela de relatório ou exportação (planilha/PDF) com filtros por período, laboratório ou professor para entregar à direção?
6. **Motivo do cancelamento e comunicação com o solicitante:** Quando a coordenação cancela uma reserva (ex.: falta de energia), é necessário registrar um motivo e notificar também o professor/monitor que havia reservado o espaço (além do técnico)?
7. **Permissões específicas dos técnicos e da coordenação:** A coordenadora mencionou que não vai fazer reservas, mas ela precisará de funcionalidades administrativas no sistema (como cadastrar novos laboratórios, vincular/alterar o e-mail dos técnicos ou gerenciar permissões de monitores)?
