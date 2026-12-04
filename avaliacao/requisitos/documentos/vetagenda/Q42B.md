## (1) Histórias de Usuário

### HU-01 — Agendamento de atendimento pelo tutor via site

**Como** tutor, **quero** agendar pelo site um atendimento (consulta, vacina ou retorno) escolhendo um dos meus animais, o veterinário e o horário disponível, **para** marcar o atendimento com autonomia e sem precisar esperar resposta por telefone ou WhatsApp.

* **Critérios de Aceitação:**
* **Dado** que sou um tutor autenticado e escolho um animal cadastrado sob minha responsabilidade, **quando** solicito o agendamento de uma consulta (30 min), vacina (15 min) ou retorno (20 min) com um veterinário disponível, **então** o sistema registra o agendamento com a duração correspondente ao tipo de atendimento.
* **Dado** que tento agendar pelo site para um animal vinculado a outro tutor, **quando** envio a solicitação, **então** o sistema bloqueia a operação.
* **Dado** que escolho o tipo de atendimento "vacina", **quando** seleciono o veterinário, **então** o sistema permite apenas os três clínicos gerais e impede a escolha da dermatologista ou do ortopedista.
* **Dado** que seleciono um sábado para o atendimento, **quando** busco veterinários disponíveis, **então** o sistema disponibiliza apenas os clínicos gerais, bloqueando agendamentos com dermatologista e ortopedista.



---

### HU-02 — Agendamento de atendimento pela recepção

**Como** recepcionista, **quero** agendar um atendimento para qualquer animal cadastrado quando o tutor entrar em contato por telefone ou comparecer ao balcão, **para** registrar os horários solicitados presencialmente ou por ligação.

* **Critérios de Aceitação:**
* **Dado** que estou na recepção, **quando** seleciono qualquer animal cadastrado no sistema, um veterinário disponível, o tipo de atendimento e um horário válido, **então** o sistema cria o agendamento com a duração padrão (consulta: 30 min; vacina: 15 min; retorno: 20 min).
* **Dado** que um tutor solicita agendamento presencial ou por telefone para um horário vago imediato (com menos de 2 horas de antecedência), **quando** registro o agendamento pela recepção, **então** o sistema permite a marcação.



---

### HU-03 — Validação de horário de funcionamento e duração integral do atendimento

**Como** sistema (ou dona da clínica), **quero** validar se o atendimento cabe integralmente dentro do expediente da clínica, **para** evitar que atendimentos invadam o horário de almoço ou o encerramento do expediente.

* **Critérios de Aceitação:**
* **Dado** que um agendamento é solicitado de segunda a sexta-feira, **quando** o horário de início somado à duração do serviço cai fora dos intervalos de 08:00 às 12:00 ou de 13:00 às 18:00 (como uma consulta de 30 min às 11:45), **então** o sistema recusa o agendamento.
* **Dado** que um agendamento é solicitado para um sábado, **quando** o horário de início somado à duração do serviço ultrapassa o intervalo de 08:00 às 12:00, **então** o sistema recusa o agendamento.
* **Dado** que um agendamento é solicitado para um domingo, **quando** a operação é submetida, **então** o sistema recusa o agendamento por a clínica estar fechada.



---

### HU-04 — Validação de prazos de antecedência mínima e máxima

**Como** dona da clínica, **quero** controlar os prazos mínimo e máximo para a realização de agendamentos, **para** garantir organização interna e evitar reservas excessivamente distantes.

* **Critérios de Aceitação:**
* **Dado** que um tutor tenta agendar pelo site para um horário com menos de 2 horas de antecedência em relação ao momento atual, **quando** confirma o agendamento, **então** o sistema bloqueia a operação.
* **Dado** que um tutor ou recepcionista tenta agendar para uma data/hora superior a 60 dias contados a partir do instante da marcação, **quando** submete o agendamento, **então** o sistema recusa a operação.



---

### HU-05 — Prevenção de conflitos de horário para veterinários e animais

**Como** dona da clínica, **quero** impedir sobreposições de horário tanto na agenda do veterinário quanto na do animal, **para** evitar choques de atendimento.

* **Critérios de Aceitação:**
* **Dado** que um veterinário já possui um agendamento ativo das 09:30 às 10:00, **quando** alguém tenta agendar outro atendimento para o mesmo veterinário que sobreponha esse intervalo, **então** o sistema bloqueia o novo agendamento.
* **Dado** que um veterinário possui um atendimento que termina exatamente às 10:00, **quando** alguém agenda outro atendimento para esse mesmo veterinário iniciando às 10:00, **então** o sistema permite o agendamento.
* **Dado** que um animal já possui um atendimento agendado em determinado intervalo, **quando** alguém tenta agendar outro atendimento para o mesmo animal com outro veterinário em horário sobreposto, **então** o sistema recusa o agendamento.



---

### HU-06 — Limite de agendamentos futuros simultâneos por animal

**Como** dona da clínica, **quero** limitar a quantidade de agendamentos futuros ativos por animal a no máximo dois, **para** evitar bloqueios indevidos de agenda por tutores faltosos.

* **Critérios de Aceitação:**
* **Dado** que um animal já possui 2 agendamentos futuros que ainda não iniciaram e não foram cancelados (independentemente de terem sido marcados pelo site ou pela recepção), **quando** o tutor ou a recepção tenta criar um terceiro agendamento para esse animal, **então** o sistema bloqueia a criação.
* **Dado** que um dos dois agendamentos anteriores do animal já atingiu o horário de início ou foi cancelado, **quando** o tutor ou a recepção solicita um novo agendamento para esse animal, **então** o sistema permite o registro.



---

### HU-07 — Cancelamento de agendamento pelo tutor via site

**Como** tutor, **quero** cancelar pelo site os agendamentos dos meus animais com pelo menos 24 horas de antecedência, **para** liberar o horário caso eu não possa comparecer.

* **Critérios de Aceitação:**
* **Dado** que sou tutor e faltam 24 horas ou mais para o início do atendimento de um animal meu, **quando** solicito o cancelamento pelo site, **então** o sistema cancela o agendamento, libera o horário e não envia e-mail de notificação.
* **Dado** que faltam menos de 24 horas para o início do atendimento, **quando** tento cancelar o agendamento pelo site, **então** o sistema bloqueia o cancelamento e orienta a entrar em contato com a recepção.
* **Dado** que tento cancelar pelo site o agendamento de um animal pertencente a outro tutor, **quando** acesso a operação, **então** o sistema impede o cancelamento.



---

### HU-08 — Cancelamento de agendamento pela recepção com notificação

**Como** recepcionista, **quero** cancelar qualquer agendamento a qualquer momento (inclusive em cima da hora) e notificar o tutor por e-mail, **para** gerenciar imprevistos da clínica ou pedidos feitos por telefone.

* **Critérios de Aceitação:**
* **Dado** que existe um agendamento ativo (mesmo com menos de 24 horas de antecedência), **quando** a recepção realiza o cancelamento no sistema, **então** o agendamento é cancelado e o horário fica vago.
* **Dado** que um agendamento foi cancelado pela recepção, **quando** o cancelamento é concluído, **então** o sistema envia automaticamente um e-mail informando o cancelamento ao tutor responsável pelo animal.



---

### HU-09 — Visualização da agenda diária do veterinário

**Como** veterinário, **quero** visualizar minha agenda do dia ordenada cronologicamente pelos horários, exibindo apenas os atendimentos ativos, **para** acompanhar meus atendimentos do dia sem poluição visual de horários cancelados.

* **Critérios de Aceitação:**
* **Dado** que sou um veterinário autenticado e acesso minha agenda do dia, **quando** o sistema carrega os atendimentos, **então** são exibidos apenas os meus agendamentos não cancelados daquela data, ordenados do horário mais cedo para o mais tarde.
* **Dado** que um agendamento do meu dia foi cancelado (pelo tutor ou pela recepção), **quando** visualizo minha agenda, **então** esse agendamento não é exibido.



---

### HU-10 — Envio de lembrete de consulta ao tutor

**Como** dona da clínica, **quero** que o sistema envie um lembrete ao tutor sobre o atendimento agendado, **para** reduzir faltas e esquecimentos.

* **Critérios de Aceitação:**
* **Dado** que existe um agendamento ativo futuro para um animal, **quando** chega o momento programado para o lembrete, **então** o sistema dispara uma notificação de lembrete ao tutor responsável.



---

## (2) Requisitos Não Funcionais

* **RNF-01 — Disponibilidade (24/7):** O site deve permanecer disponível ininterruptamente (24 horas por dia, 7 dias por semana), permitindo que tutores realizem agendamentos inclusive durante a madrugada.
* **RNF-02 — Segurança e Controle de Acesso (Privacidade de Dados):** Dados pessoais e de contato dos tutores (como telefone e endereço) devem ser restritos exclusivamente ao perfil da recepção, sendo ocultados do perfil dos veterinários. Cada tutor também só pode visualizar/gerenciar os próprios animais.
* **RNF-03 — Retenção e Armazenamento de Dados:** O histórico de atendimentos e vacinas de cada animal deve ser armazenado e mantido íntegro no sistema por, no mínimo, 5 anos.
* **RNF-04 — Confiabilidade de Notificações (Integração de E-mail):** O sistema deve ser capaz de disparar notificações automatizadas por e-mail de forma confiável para comunicar cancelamentos feitos pela recepção e lembretes de atendimento.

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Fluxo de Encaixe de Emergência:** Como o encaixe de emergência deve funcionar na prática dentro do sistema? Ele pode sobrepor um horário já ocupado por um veterinário, estender o horário de almoço/fechamento ou precisa apenas ignorar a antecedência mínima e o limite de 2 agendamentos por animal? Qual perfil registra a emergência (recepção, veterinário ou ambos)?
2. **Atendimento de Animais Exóticos:** Quais espécies são consideradas exóticas na clínica e quais dos cinco veterinários estão habilitados a atendê-las? Esse filtro deve impedir que o tutor agende um animal exótico com um veterinário que não atende aquela espécie?
3. **Tratamento Diferenciado para "Cliente Antigo":** O que caracteriza exatamente um "cliente antigo" (tempo de cadastro, quantidade de consultas anteriores) e qual será o tratamento diferenciado no sistema (ex.: maior limite de agendamentos simultâneos, maior prazo de antecedência, prioridade em encaixes, isenção de regra de cancelamento)?
4. **Regra do Lembrete ao Tutor:** Por qual canal o lembrete deve ser enviado (e-mail, SMS, WhatsApp) e com quanto tempo de antecedência antes do atendimento ele deve ser disparado? O lembrete vale para todos os tipos de atendimento (consulta, vacina e retorno)?
5. **Cadastro de Tutores, Animais e Veterinários:** O próprio tutor faz seu cadastro e o dos seus animais no site ou apenas a recepção realiza esse cadastro? Além disso, quem cadastra e gerencia os horários, férias ou ausências dos veterinários no sistema?
6. **Bloqueio de Agenda por Imprevistos:** Quando um veterinário passa mal ou precisa se ausentar, a recepção cancela agendamento por agendamento manualmente ou o sistema deve permitir bloquear um período inteiro da agenda do veterinário e cancelar/notificar todos os tutores afetados em lote?
7. **Detalhamento do Histórico de 5 Anos:** Quais informações exatas precisam ficar registradas no histórico do animal (apenas data, horário, tipo de atendimento e veterinário, ou também prontuário clínico, peso, diagnóstico e lote/tipo da vacina)? Quem tem permissão para visualizar e preencher esse histórico?
