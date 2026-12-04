### 1. Histórias de Usuário e Critérios de Aceitação

**HU-01 — Agendamento pelo site pelo tutor**

* **História:** Como tutor, quero agendar um atendimento pelo site escolhendo meu animal, o veterinário, o tipo de atendimento (consulta, vacina ou retorno) e o horário, para não depender de telefone ou WhatsApp.
* **Critérios de Aceitação:**
* **Dado** que estou autenticado como tutor e possuo um animal cadastrado em meu nome, **quando** seleciono meu animal, um veterinário, o tipo de atendimento (consulta, vacina ou retorno) e um horário disponível válido, **então** o sistema registra o agendamento com sucesso.
* **Dado** que sou um tutor autenticado, **quando** tento agendar um atendimento para um animal que pertence a outro tutor, **então** o sistema bloqueia a operação.



**HU-02 — Agendamento pela recepção**

* **História:** Como recepcionista, quero agendar atendimentos para qualquer animal cadastrado, para atender tutores que ligam ou comparecem ao balcão.
* **Critérios de Aceitação:**
* **Dado** que estou logado como recepcionista, **quando** seleciono qualquer animal cadastrado, um veterinário, o tipo de atendimento e um horário válido, **então** o sistema registra o agendamento.
* **Dado** que estou logado como recepcionista e há um horário vago imediato, **quando** realizo o agendamento sem antecedência mínima de 2 horas, **então** o sistema permite o registro normalmente.



**HU-03 — Restrição de especialidade e dias de atendimento dos veterinários**

* **História:** Como gestora da clínica, quero que o sistema respeite as especialidades e dias de trabalho de cada veterinário, para evitar agendamentos incompatíveis com a equipe disponível.
* **Critérios de Aceitação:**
* **Dado** que o tipo de atendimento escolhido é "vacina", **quando** o usuário seleciona um veterinário especialista (dermatologista ou ortopedista), **então** o sistema impede o agendamento (permitindo apenas clínicos gerais).
* **Dado** que a data escolhida cai em um sábado, **quando** o usuário busca ou seleciona um veterinário especialista (dermatologista ou ortopedista), **então** o sistema não permite o agendamento (permitindo apenas clínicos gerais de plantão).



**HU-04 — Cálculo automático da duração do atendimento**

* **História:** Como gestora da clínica, quero que a duração do agendamento seja definida automaticamente pelo tipo de atendimento, para padronizar o tempo de agenda dos veterinários.
* **Critérios de Aceitação:**
* **Dado** que o tipo selecionado é "consulta", **quando** o agendamento é criado, **então** o sistema reserva 30 minutos na agenda.
* **Dado** que o tipo selecionado é "vacina", **quando** o agendamento é criado, **então** o sistema reserva 15 minutos na agenda.
* **Dado** que o tipo selecionado é "retorno", **quando** o agendamento é criado, **então** o sistema reserva 20 minutos na agenda.



**HU-05 — Validação de horário de funcionamento da clínica**

* **História:** Como gestora da clínica, quero que os agendamentos respeitem o horário de funcionamento e o intervalo de almoço, para que nenhum atendimento ultrapasse o expediente ou invada a pausa.
* **Critérios de Aceitação:**
* **Dado** que a data escolhida é um domingo, **quando** o usuário tenta realizar um agendamento, **então** o sistema bloqueia a operação.
* **Dado** que a data escolhida é de segunda a sexta-feira, **quando** o atendimento iniciar antes das 08:00, terminar após as 18:00 ou invadir o intervalo das 12:00 às 13:00 (ex.: consulta de 30 min às 11:45), **então** o sistema bloqueia o agendamento.
* **Dado** que a data escolhida é um sábado, **quando** o atendimento iniciar antes das 08:00 ou terminar após as 12:00 (ex.: retorno de 20 min às 11:50), **então** o sistema bloqueia o agendamento.



**HU-06 — Regras de antecedência mínima e máxima**

* **História:** Como gestora da clínica, quero controlar a janela de antecedência para marcações, para garantir organização interna e evitar reservas muito distantes.
* **Critérios de Aceitação:**
* **Dado** que um tutor está agendando pelo site, **quando** escolhe um horário com menos de 2 horas de antecedência em relação ao momento atual, **então** o sistema impede o agendamento.
* **Dado** que um tutor ou recepcionista está agendando, **quando** escolhe uma data/hora superior a 60 dias a partir do momento da marcação, **então** o sistema impede o agendamento.



**HU-07 — Prevenção de conflitos de horário**

* **História:** Como gestora da clínica, quero que o sistema impeça sobreposição de horários para o mesmo veterinário ou para o mesmo animal, para evitar choques na agenda.
* **Critérios de Aceitação:**
* **Dado** que um veterinário já possui um atendimento ativo das 09:30 às 10:00, **quando** alguém tenta marcar outro atendimento para esse mesmo veterinário das 09:45 às 10:00, **então** o sistema bloqueia por conflito de horário.
* **Dado** que um veterinário possui um atendimento que termina exatamente às 10:00, **quando** alguém marca outro atendimento para esse veterinário iniciando às 10:00, **então** o sistema permite o agendamento.
* **Dado** que um animal já possui um atendimento ativo em determinado horário com um veterinário, **quando** alguém tenta marcar outro atendimento no mesmo intervalo de horário para o mesmo animal com outro veterinário, **então** o sistema bloqueia o agendamento.



**HU-08 — Limite de agendamentos futuros por animal**

* **História:** Como gestora da clínica, quero limitar o número de agendamentos futuros ativos por animal, para reduzir o impacto de faltas consecutivas.
* **Critérios de Aceitação:**
* **Dado** que um animal já possui 2 agendamentos futuros ainda não iniciados (feitos pelo site ou recepção), **quando** o tutor ou a recepção tenta criar um 3º agendamento futuro para esse animal, **então** o sistema bloqueia a operação.
* **Dado** que um animal possuía 2 agendamentos futuros e um deles já iniciou ou foi cancelado, **quando** o tutor ou a recepção solicita um novo agendamento futuro para esse animal, **então** o sistema permite a marcação.



**HU-09 — Cancelamento pelo tutor via site**

* **História:** Como tutor, quero cancelar agendamentos dos meus animais pelo site dentro do prazo permitido, para liberar o horário caso eu não possa comparecer.
* **Critérios de Aceitação:**
* **Dado** que faltam 24 horas ou mais para o horário agendado do meu animal, **quando** solicito o cancelamento pelo site, **então** o sistema cancela o agendamento e libera o horário sem enviar e-mail de notificação ao tutor.
* **Dado** que faltam menos de 24 horas para o horário agendado, **quando** tento cancelar pelo site, **então** o sistema bloqueia o cancelamento e orienta a entrar em contato com a recepção.



**HU-10 — Cancelamento pela recepção com notificação por e-mail**

* **História:** Como recepcionista, quero cancelar qualquer agendamento a qualquer momento e notificar o tutor por e-mail, para lidar com imprevistos da clínica ou pedidos por telefone.
* **Critérios de Aceitação:**
* **Dado** que estou logado como recepcionista, **quando** cancelo um agendamento (mesmo com menos de 24 horas de antecedência), **então** o sistema cancela o agendamento, libera o horário e dispara automaticamente um e-mail informando o tutor.



**HU-11 — Visualização da agenda diária pelo veterinário**

* **História:** Como veterinário, quero visualizar minha agenda do dia ordenada por horário e sem os atendimentos cancelados, para acompanhar meus atendimentos de forma clara.
* **Critérios de Aceitação:**
* **Dado** que estou logado como veterinário, **quando** acesso minha agenda do dia, **então** o sistema exibe apenas meus atendimentos ativos do dia atual ordenados cronologicamente do mais cedo para o mais tarde.
* **Dado** que um agendamento do meu dia foi cancelado, **quando** visualizo minha agenda do dia, **então** o agendamento cancelado não é exibido.



**HU-12 — Envio de lembrete de consulta ao tutor**

* **História:** Como gestora da clínica, quero que o sistema envie lembretes dos agendamentos aos tutores, para diminuir o índice de esquecimentos e faltas.
* **Critérios de Aceitação:**
* **Dado** que existe um agendamento ativo próximo da data/hora marcada, **quando** o prazo configurado para lembrete for atingido, **então** o sistema envia uma notificação de lembrete ao tutor.



---

### 2. Requisitos Não Funcionais

* **RNF-01 (Disponibilidade):** O site deve operar em regime contínuo (24/7, sempre no ar), permitindo que tutores realizem agendamentos inclusive durante a madrugada.
* **RNF-02 (Segurança e Privacidade / Controle de Acesso):** Dados pessoais dos tutores (como telefone e endereço) devem ser restritos exclusivamente ao perfil da recepção, sendo ocultados dos perfis de veterinários.
* **RNF-03 (Retenção de Dados):** O histórico de atendimentos e vacinas de cada animal deve ser armazenado e mantido acessível no sistema por no mínimo 5 anos.
* **RNF-04 (Confiabilidade de Notificações):** O sistema deve integrar-se a um serviço de envio de e-mails para notificar tutores em casos de cancelamento feito pela recepção (e envio de lembretes).

---

### 3. Dúvidas para a Próxima Reunião com a Cliente

1. **Encaixe de emergência:** Como o encaixe de emergência deve funcionar no sistema? Ele pode sobrepor um horário já ocupado de um veterinário, ultrapassar o horário de almoço/fechamento, ignorar o limite de 2 agendamentos futuros do animal e ser registrado apenas pela recepção?
2. **Animais exóticos:** Quais espécies são consideradas exóticas e quais dos cinco veterinários estão habilitados a atendê-las? Esse atendimento exige duração diferenciada ou bloqueio automático para veterinários que não atendem exóticos?
3. **Tratamento para "cliente antigo":** O que define um cliente antigo (ex.: tempo de cadastro ou número de atendimentos) e qual será exatamente o tratamento diferenciado no sistema (ex.: prioridade de horário, prazo maior de agendamento, desconto ou selo visual na recepção)?
4. **Lembrete de consulta:** Com quanto tempo de antecedência o lembrete deve ser enviado ao tutor (ex.: 24 horas antes, no dia anterior) e por qual canal (e-mail, SMS ou outro)?
5. **Cadastro de tutores e animais:** O próprio tutor poderá criar sua conta e cadastrar seus animais pelo site, ou o cadastro inicial precisa ser feito/validado pela recepção?
6. **Atendimentos em andamento e faltas:** Como o sistema saberá que um atendimento "já começou" (mudança de status manual pela recepção/veterinário ou apenas pela passagem do relógio)? Caso o tutor falte sem cancelar, há alguma penalidade além do limite de 2 agendamentos?
7. **Ausências e férias dos veterinários:** A recepção precisa de uma funcionalidade no sistema para bloquear dias ou turnos específicos de um veterinário (férias, folgas ou atestados) antes que os tutores marquem horários?
