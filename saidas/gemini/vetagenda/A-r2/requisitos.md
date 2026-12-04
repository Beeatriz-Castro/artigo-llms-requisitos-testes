## (1) Histórias de Usuário e Critérios de Aceitação

### HU-01 — Realizar agendamento pelo site (Tutor)

**Como** tutor, **quero** agendar um atendimento pelo site escolhendo meu animal, o veterinário, o tipo de atendimento e o horário, **para** marcar sem depender de resposta por telefone ou WhatsApp.

* **Dado** que sou um tutor acessando o site e selecionei um animal de minha titularidade, **quando** escolho um veterinário, o tipo de atendimento (consulta, vacina ou retorno) e um horário disponível válido, **então** o sistema registra o agendamento com sucesso.
* **Dado** que sou um tutor acessando o site, **quando** tento agendar um atendimento para um animal cadastrado em nome de outro tutor, **então** o sistema bloqueia o agendamento.

---

### HU-02 — Realizar agendamento pela recepção

**Como** recepcionista, **quero** agendar um atendimento para qualquer animal cadastrado quando o tutor entrar em contato por telefone ou no balcão, **para** atender clientes que não marcam diretamente pelo site.

* **Dado** que sou recepcionista e o horário escolhido é válido e está livre, **quando** registro um agendamento informando o animal, o veterinário e o tipo de atendimento, **então** o sistema confirma o agendamento mesmo que falte menos de 2 horas para o início.

---

### HU-03 — Aplicar duração automática por tipo de atendimento

**Como** sistema, **quero** definir automaticamente a duração do agendamento conforme o tipo de atendimento selecionado, **para** padronizar o tempo ocupado na agenda sem depender de escolha manual do tutor.

* **Dado** que um agendamento está sendo realizado, **quando** o tipo selecionado for **consulta**, **então** o sistema reserva 30 minutos na agenda.
* **Dado** que um agendamento está sendo realizado, **quando** o tipo selecionado for **vacina**, **então** o sistema reserva 15 minutos na agenda.
* **Dado** que um agendamento está sendo realizado, **quando** o tipo selecionado for **retorno**, **então** o sistema reserva 20 minutos na agenda.

---

### HU-04 — Validar regras de especialidade e escala dos veterinários

**Como** sistema, **quero** restringir os agendamentos conforme a especialidade do veterinário e os dias em que ele atende, **para** evitar marcações incompatíveis com a equipe disponível.

* **Dado** que o tipo de atendimento escolhido é **vacina**, **quando** o agendamento for vinculado a um especialista (dermatologista ou ortopedista), **então** o sistema impede a marcação e permite apenas clínicos gerais.
* **Dado** que a data escolhida cai em um **sábado**, **quando** tenta-se agendar com a dermatologista ou o ortopedista, **então** o sistema bloqueia a marcação, permitindo apenas clínicos gerais de plantão.

---

### HU-05 — Validar horário de funcionamento e intervalo de almoço

**Como** sistema, **quero** validar se todo o período do atendimento cabe dentro do horário de expediente da clínica, **para** evitar atendimentos durante o almoço ou fora do horário de funcionamento.

* **Dado** que o atendimento ocorre de **segunda a sexta-feira**, **quando** o horário de início for antes das 08:00, durante o intervalo de almoço (12:00 às 13:00), ou fizer o atendimento invadir o período das 12:00–13:00 ou ultrapassar as 18:00, **então** o sistema recusa o agendamento.
* **Dado** que o atendimento ocorre no **sábado**, **quando** o horário de início for antes das 08:00 ou o término ultrapassar as 12:00, **então** o sistema recusa o agendamento.
* **Dado** que a data selecionada é um **domingo**, **quando** tenta-se realizar um agendamento, **então** o sistema bloqueia a operação.

---

### HU-06 — Validar prazos mínimo e máximo de antecedência

**Como** sistema, **quero** controlar a antecedência mínima e máxima permitida para marcações, **para** garantir organização operacional da clínica.

* **Dado** que um agendamento é feito **pelo site**, **quando** o horário escolhido tiver menos de 2 horas de antecedência em relação ao momento da marcação, **então** o sistema bloqueia o agendamento.
* **Dado** que um agendamento é feito **pela recepção**, **quando** houver horário livre imediato (menos de 2 horas de antecedência), **então** o sistema permite o encaixe no horário disponível.
* **Dado** que um agendamento é feito pelo site ou pela recepção, **quando** a data escolhida ultrapassar 60 dias contados a partir da data e hora da marcação, **então** o sistema bloqueia o agendamento.

---

### HU-07 — Impedir conflito de horário para veterinário e para animal

**Como** sistema, **quero** bloquear agendamentos simultâneos para o mesmo veterinário ou para o mesmo animal, **para** evitar sobreposição de atendimentos.

* **Dado** que um veterinário já possui um agendamento das 09:30 às 10:00, **quando** tenta-se marcar outro atendimento para esse mesmo veterinário começando às 09:45, **então** o sistema recusa por conflito de horário.
* **Dado** que um veterinário possui um agendamento que termina às 10:00, **quando** tenta-se marcar outro atendimento para esse mesmo veterinário começando exatamente às 10:00, **então** o sistema permite o agendamento.
* **Dado** que um animal já possui um agendamento em determinado intervalo de horário, **quando** tenta-se marcar outro atendimento para esse mesmo animal em horário sobreposto com outro veterinário, **então** o sistema recusa o agendamento.

---

### HU-08 — Limitar agendamentos futuros ativos por animal

**Como** sistema, **quero** limitar a quantidade de agendamentos futuros por animal a no máximo dois, **para** evitar bloqueios indevidos da agenda por faltas recorrentes.

* **Dado** que um animal já possui 2 agendamentos futuros ainda não iniciados e não cancelados (feitos pelo site ou recepção), **quando** tenta-se criar um 3º agendamento para esse animal, **então** o sistema bloqueia a nova marcação.
* **Dado** que um animal possuía 2 agendamentos futuros e um deles já iniciou ou foi cancelado, **quando** tenta-se criar um novo agendamento para esse animal, **então** o sistema permite a marcação.

---

### HU-09 — Cancelar agendamento pelo site (Tutor)

**Como** tutor, **quero** cancelar agendamentos dos meus próprios animais pelo site com até 24 horas de antecedência, **para** liberar o horário caso eu não possa comparecer.

* **Dado** que sou tutor e faltam 24 horas ou mais para o início do atendimento de um animal meu, **quando** solicito o cancelamento pelo site, **então** o sistema cancela o agendamento, libera o horário e não envia e-mail de notificação ao tutor.
* **Dado** que sou tutor e faltam menos de 24 horas para o início do atendimento, **quando** tento cancelar pelo site, **então** o sistema bloqueia o cancelamento e orienta a entrar em contato com a recepção.

---

### HU-10 — Cancelar agendamento pela recepção e notificar tutor

**Como** recepcionista, **quero** cancelar qualquer agendamento a qualquer momento (inclusive em cima da hora) e disparar aviso por e-mail ao tutor, **para** gerenciar imprevistos da clínica e manter o cliente informado.

* **Dado** que sou recepcionista, **quando** cancelo um agendamento (independentemente do tempo restante até o horário marcado), **então** o sistema efetiva o cancelamento, libera o horário e envia um e-mail notificando o tutor.

---

### HU-11 — Consultar agenda diária do veterinário

**Como** veterinário, **quero** visualizar a minha agenda do dia ordenada cronologicamente e sem os atendimentos cancelados, **para** acompanhar meus atendimentos previstos no dia.

* **Dado** que sou veterinário e acesso minha agenda de um dia específico, **quando** o sistema exibe os agendamentos, **então** são listados apenas os meus atendimentos ativos daquele dia, ordenados por horário de início, omitindo os cancelados.

---

### HU-12 — Enviar lembrete de atendimento ao tutor

**Como** sistema, **quero** enviar lembretes ao tutor sobre seus agendamentos futuros, **para** reduzir esquecimentos e faltas na clínica.

* **Dado** que existe um agendamento ativo próximo da data marcada, **quando** atingir o momento programado de aviso, **então** o sistema envia uma notificação de lembrete ao tutor.

---

## (2) Requisitos Não Funcionais

* **RNF-01 (Disponibilidade):** O site deve permanecer disponível continuamente (24 horas por dia, 7 dias por semana), permitindo que tutores realizem agendamentos inclusive durante a madrugada.
* **RNF-02 (Privacidade e Controle de Acesso):** Dados pessoais dos tutores (como telefone e endereço) devem ser restritos ao perfil de recepção; veterinários não devem ter acesso a essas informações.
* **RNF-03 (Retenção de Dados / Histórico):** O sistema deve armazenar o histórico de atendimentos/vacinas de cada animal por, no mínimo, 5 anos.

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Encaixe de emergência:** Como o encaixe de emergência deve funcionar no sistema? Ele pode sobrepor horários já ocupados de um veterinário, ignora o limite de 2 agendamentos futuros por animal, pode ocorrer no horário de almoço ou precisa apenas de uma marcação especial pela recepção?
2. **Atendimento de animais exóticos:** Quais espécies exóticas a clínica atende e quais dos cinco veterinários realizam esse atendimento? O sistema deve bloquear automaticamente o agendamento de um animal exótico com um veterinário que não atende aquela espécie?
3. **Tratamento diferenciado para cliente antigo:** O que define um "cliente antigo" (tempo de cadastro, quantidade de consultas anteriores) e qual benefício ou regra diferenciada ele deve ter no sistema (prioridade de horário, isenção de limite, desconto, atendimento específico)?
4. **Lembrete da consulta:** Por qual canal o lembrete deve ser enviado (e-mail, SMS, WhatsApp) e com quanto tempo de antecedência antes do atendimento ele deve ser disparado?
5. **Cadastro de tutores e animais:** O próprio tutor poderá criar sua conta e cadastrar seus animais pelo site, ou o cadastro inicial precisa ser feito/validado pela recepção?
6. **Feriados e indisponibilidades pontuais:** Além dos domingos e tardes de sábado, o sistema precisa permitir que a recepção bloqueie feriados, férias ou folgas pontuais de cada veterinário?
7. **Gestão da equipe veterinária:** A clínica pretende cadastrar novos veterinários ou alterar especialidades e escalas de plantão no futuro, exigindo uma tela administrativa para isso?
