## (1) Histórias de Usuário

### HU-01 — Agendamento de atendimento pelo tutor via site

**Como** tutor,
**quero** agendar pelo site um atendimento (consulta, vacina ou retorno) para o meu próprio animal escolhendo o veterinário e o horário,
**para** marcar o atendimento sem depender do retorno da clínica por telefone ou WhatsApp.

**Critérios de Aceitação:**

* **Dado** que sou um tutor autenticado no site e informo um animal vinculado ao meu cadastro, **quando** seleciono o veterinário, o tipo de atendimento e um horário válido disponível, **então** o sistema registra o agendamento com a duração fixa correspondente (30 minutos para consulta, 15 minutos para vacina ou 20 minutos para retorno).
* **Dado** que sou um tutor tentando agendar pelo site, **quando** tento selecionar um animal cadastrado em nome de outro tutor, **então** o sistema bloqueia a seleção e impede o agendamento.
* **Dado** que seleciono o tipo de atendimento "vacina", **quando** escolho um veterinário especialista (dermatologista ou ortopedista), **então** o sistema impede o agendamento e restringe a opção apenas aos clínicos gerais.
* **Dado** que seleciono uma data que cai em um sábado, **quando** tento agendar com a dermatologista ou com o ortopedista, **então** o sistema impede o agendamento, permitindo apenas clínicos gerais.

---

### HU-02 — Agendamento de atendimento pela recepção

**Como** recepcionista,
**quero** agendar atendimentos para qualquer animal cadastrado na clínica,
**para** registrar os pedidos feitos por telefone ou presencialmente no balcão, inclusive para horários imediatos.

**Critérios de Aceitação:**

* **Dado** que sou recepcionista e recebo uma solicitação para um animal cadastrado, **quando** registro um agendamento para um horário vago imediato (com menos de 2 horas de antecedência), **então** o sistema permite a marcação.
* **Dado** que sou recepcionista registrando um atendimento, **quando** seleciono o tipo de serviço (consulta, vacina ou retorno), **então** o sistema aplica automaticamente a duração padrão (30, 15 ou 20 minutos) e respeita as restrições de especialidade por serviço e dia da semana.

---

### HU-03 — Validação de horário de funcionamento e janelas de agendamento

**Como** clínica veterinária,
**quero** que o sistema valide o horário de expediente, o intervalo de almoço, a antecedência mínima e o prazo máximo para marcação,
**para** garantir que todos os atendimentos caibam integralmente no funcionamento da clínica e dentro do prazo de planejamento.

**Critérios de Aceitação:**

* **Dado** que um agendamento está sendo realizado para segunda a sexta-feira, **quando** o horário de início somado à duração do atendimento ultrapassar 12h00 (entrando no almoço de 12h00 às 13h00) ou ultrapassar 18h00, **então** o sistema bloqueia o agendamento.
* **Dado** que um agendamento está sendo realizado para sábado, **quando** o horário de início somado à duração ultrapassar 12h00, **então** o sistema bloqueia o agendamento.
* **Dado** que o dia selecionado é domingo, **quando** alguém tenta realizar um agendamento, **então** o sistema bloqueia a operação.
* **Dado** que um tutor tenta agendar pelo site, **quando** o horário escolhido possui menos de 2 horas de antecedência em relação ao momento atual, **então** o sistema recusa o agendamento.
* **Dado** que um tutor ou recepcionista tenta agendar um atendimento, **quando** a data/hora escolhida ultrapassa 60 dias a partir do momento atual, **então** o sistema bloqueia o agendamento.

---

### HU-04 — Prevenção de conflitos de agenda e limite de agendamentos futuros por animal

**Como** clínica veterinária,
**quero** impedir conflitos de horário para veterinários e animais, além de limitar a quantidade de agendamentos futuros por animal,
**para** evitar sobreposição de atendimentos e prejuízos causados por faltas recorrentes.

**Critérios de Aceitação:**

* **Dado** que um veterinário já possui um agendamento das 09h30 às 10h00, **quando** tenta-se marcar outro atendimento para esse mesmo veterinário com início às 10h00, **então** o sistema permite o agendamento por não haver sobreposição.
* **Dado** que um veterinário ou um animal já possui um agendamento ativo em determinado intervalo de horário, **quando** tenta-se marcar um novo atendimento que se sobreponha parcial ou totalmente a esse intervalo (para o mesmo veterinário ou para o mesmo animal), **então** o sistema bloqueia o agendamento.
* **Dado** que um animal já possui 2 agendamentos futuros ativos (independentemente de terem sido feitos pelo site ou pela recepção), **quando** tenta-se criar um 3º agendamento futuro para esse mesmo animal, **então** o sistema bloqueia a marcação.
* **Dado** que um animal possuía 2 agendamentos futuros e um deles já começou ou foi cancelado, **quando** tenta-se realizar um novo agendamento para esse animal, **então** o sistema permite a marcação.

---

### HU-05 — Cancelamento de agendamento pelo tutor via site

**Como** tutor,
**quero** cancelar pelo site os agendamentos dos meus próprios animais com pelo menos 24 horas de antecedência,
**para** liberar o horário caso eu não possa comparecer.

**Critérios de Aceitação:**

* **Dado** que sou um tutor autenticado e faltam 24 horas ou mais para o início do atendimento de um dos meus animais, **quando** solicito o cancelamento pelo site, **então** o sistema cancela o agendamento, libera a vaga e não envia e-mail de notificação de cancelamento.
* **Dado** que faltam menos de 24 horas para o início do atendimento, **quando** tento cancelar pelo site, **então** o sistema bloqueia o cancelamento e orienta a entrar em contato por telefone com a recepção.
* **Dado** que sou um tutor autenticado, **quando** tento cancelar o agendamento de um animal pertencente a outro tutor, **então** o sistema bloqueia a ação.

---

### HU-06 — Cancelamento de agendamento pela recepção com notificação

**Como** recepcionista,
**quero** cancelar qualquer agendamento a qualquer momento (inclusive em cima da hora) e que o tutor seja avisado automaticamente por e-mail,
**para** lidar com imprevistos da clínica ou pedidos por telefone mantendo o cliente informado.

**Critérios de Aceitação:**

* **Dado** que sou recepcionista, **quando** cancelo um agendamento pelo sistema (mesmo com menos de 24 horas de antecedência ou em cima da hora), **então** o sistema efetiva o cancelamento e libera o horário.
* **Dado** que um agendamento foi cancelado pela recepção, **quando** o cancelamento é concluído, **então** o sistema dispara automaticamente um e-mail notificando o tutor responsável pelo animal.

---

### HU-07 — Consulta da agenda diária do veterinário

**Como** veterinário,
**quero** visualizar a minha agenda do dia ordenada cronologicamente sem os atendimentos cancelados,
**para** acompanhar a sequência dos meus atendimentos de forma clara.

**Critérios de Aceitação:**

* **Dado** que sou um veterinário autenticado, **quando** acesso minha agenda do dia, **então** o sistema exibe apenas os meus atendimentos daquela data em ordem crescente de horário.
* **Dado** que um atendimento agendado para o meu dia foi cancelado (pelo tutor ou pela recepção), **quando** visualizo minha agenda diária, **então** esse atendimento cancelado não é exibido.

---

### HU-08 — Lembrete automático de consulta para o tutor

**Como** tutor,
**quero** receber um lembrete do meu agendamento,
**para** não esquecer o dia e o horário do atendimento do meu animal.

**Critérios de Aceitação:**

* **Dado** que existe um agendamento futuro ativo para um animal, **quando** se aproximar a data/hora do atendimento, **então** o sistema envia um lembrete ao tutor responsável.

---

## (2) Requisitos Não Funcionais

* **RNF-01 — Disponibilidade (24/7):** O site de agendamento deve operar continuamente, inclusive durante a madrugada, para permitir que tutores marquem horários fora do expediente da clínica.
* **RNF-02 — Privacidade e Controle de Acesso (LGPD / Sigilo):** Dados pessoais de contato e localização dos tutores (como telefone e endereço) devem ser restritos exclusivamente ao perfil da recepção, permanecendo ocultos para os veterinários.
* **RNF-03 — Retenção de Dados / Histórico:** O histórico de atendimentos e vacinas de cada animal deve ser armazenado e mantido acessível no sistema por, no mínimo, 5 anos.
* **RNF-04 — Integração com Serviço de E-mail:** O sistema deve integrar-se a um serviço de envio de e-mails para disparar notificações automáticas aos tutores quando a recepção realizar cancelamentos.

---

## (3) Dúvidas para a Próxima Reunião

1. **Fluxo de Emergência:** Como exatamente deve funcionar o "encaixe" de emergência? Ele pode sobrepor horários já marcados (atrasando a agenda), ignora o horário de almoço/fechamento, ignora o limite de 2 agendamentos por animal e quem tem permissão para registrá-lo (apenas recepção ou também veterinários)?
2. **Animais Exóticos:** Quais dos cinco veterinários atendem animais exóticos (coelhos, papagaios, etc.) e para quais espécies específicas? O sistema deve bloquear o agendamento pelo site caso o tutor selecione uma espécie exótica com um veterinário que não a atende, ou esse tipo de agendamento só poderá ser feito pela recepção?
3. **Tratamento para "Cliente Antigo":** O que caracteriza um cliente antigo (tempo de cadastro, quantidade de visitas) e qual deve ser o tratamento diferenciado no sistema (ex.: prioridade na agenda, isenção do limite de 2 agendamentos futuros, prazo maior para cancelamento ou visualização de uma etiqueta de destaque para a recepção)?
4. **Lembrete ao Tutor:** Por qual canal o lembrete deve ser enviado (e-mail, SMS ou outro meio, já que não é pelo WhatsApp) e com quanto tempo de antecedência antes do atendimento ele deve ser disparado?
5. **Gestão de Ausências e Escalas dos Veterinários:** Além dos plantões fixos de sábado (apenas clínicos gerais), como o sistema deve lidar com férias, folgas ou imprevistos de saúde dos veterinários? A recepção precisa bloquear períodos na agenda de um veterinário para impedir novos agendamentos pelo site?
6. **Cadastro de Tutores e Animais:** O próprio tutor poderá criar sua conta e cadastrar seus animais livremente pelo site, ou o primeiro cadastro precisa ser validado/feito pela recepção (especialmente para vincular históricos antigos de até 5 anos)?
7. **E-mail Obrigatório no Cadastro:** Como o sistema envia e-mail quando a recepção cancela um agendamento, o e-mail será um campo obrigatório no cadastro de todo tutor (inclusive para clientes que ligam ou vão presencialmente ao balcão)?
