## (1) Histórias de Usuário e Critérios de Aceitação

**HU-01: Agendamento online pelo tutor**

* **História:** Como tutor, quero agendar um atendimento pelo site escolhendo meu animal, o veterinário, o tipo de atendimento e o horário, para marcar sem depender de resposta por telefone ou WhatsApp.
* **Critérios de Aceitação:**
* **Dado** que sou um tutor autenticado no site, **quando** tento agendar um atendimento selecionando um animal cadastrado em meu nome, **então** o sistema permite continuar o agendamento.
* **Dado** que sou um tutor autenticado no site, **quando** tento agendar para um animal vinculado a outro tutor, **então** o sistema bloqueia a operação.
* **Dado** que seleciono o tipo de atendimento no agendamento, **quando** escolho Consulta, Vacina ou Retorno, **então** o sistema define automaticamente a duração como 30 minutos, 15 minutos ou 20 minutos, respectivamente, sem permitir edição manual pelo tutor.



**HU-02: Agendamento pela recepção**

* **História:** Como recepcionista, quero agendar atendimentos para o animal de qualquer tutor no sistema, para registrar solicitações feitas por telefone ou presencialmente no balcão.
* **Critérios de Aceitação:**
* **Dado** que estou logado como recepcionista, **quando** realizo um agendamento informando qualquer animal cadastrado, o veterinário, o tipo de atendimento e um horário livre disponível no momento, **então** o sistema confirma o agendamento imediatamente, sem exigir antecedência mínima.



**HU-03: Restrição de especialidade e escala dos veterinários**

* **História:** Como gestora da clínica, quero que o sistema respeite as especialidades e os dias de trabalho dos veterinários, para evitar agendamentos incompatíveis com a escala da equipe.
* **Critérios de Aceitação:**
* **Dado** que um agendamento do tipo Vacina está sendo criado, **quando** o usuário seleciona um veterinário especialista (dermatologista ou ortopedista), **então** o sistema impede o agendamento e permite apenas clínicos gerais.
* **Dado** que a data escolhida para o agendamento é um sábado, **quando** o usuário visualiza ou seleciona os veterinários disponíveis, **então** o sistema disponibiliza apenas os clínicos gerais de plantão, bloqueando dermatologista e ortopedista.



**HU-04: Validação de horário de funcionamento e duração integral**

* **História:** Como gestora da clínica, quero que os agendamentos respeitem o horário de expediente e o intervalo de almoço de forma integral, para que nenhum atendimento invada períodos em que a clínica está fechada.
* **Critérios de Aceitação:**
* **Dado** que um agendamento é solicitado de segunda a sexta-feira, **quando** o horário de início somado à duração do atendimento ultrapassa 12h00 (horário de almoço) ou 18h00 (encerramento), ou inicia antes das 08h00 ou entre 12h00 e 13h00, **então** o sistema bloqueia o agendamento.
* **Dado** que um agendamento é solicitado para sábado, **quando** o horário de início é anterior às 08h00 ou o término ultrapassa 12h00, **então** o sistema bloqueia o agendamento.
* **Dado** que a data escolhida é um domingo, **quando** o usuário tenta realizar um agendamento, **então** o sistema bloqueia a operação.



**HU-05: Validação de janelas de antecedência e prazo máximo**

* **História:** Como gestora da clínica, quero que o sistema aplique regras de antecedência mínima para o site e limite máximo de dias futuros para todos os canais, para manter a organização da agenda.
* **Critérios de Aceitação:**
* **Dado** que um tutor realiza um agendamento pelo site, **quando** o horário escolhido tem menos de 2 horas de antecedência em relação ao momento atual, **então** o sistema bloqueia o agendamento.
* **Dado** que um tutor ou recepcionista realiza um agendamento, **quando** a data escolhida ultrapassa 60 dias contados a partir da data e hora atuais, **então** o sistema bloqueia o agendamento.



**HU-06: Prevenção de conflitos de agenda do veterinário e do animal**

* **História:** Como gestora da clínica, quero que o sistema impeça sobreposição de horários tanto para o veterinário quanto para o animal, para evitar atendimentos simultâneos impossíveis.
* **Critérios de Aceitação:**
* **Dado** que um veterinário já possui um agendamento ativo das 09h30 às 10h00, **quando** é solicitado um novo agendamento para o mesmo veterinário que comece antes das 10h00 e sobreponha esse intervalo, **então** o sistema bloqueia o agendamento.
* **Dado** que um veterinário possui um agendamento que termina às 10h00, **quando** é solicitado um novo agendamento para o mesmo veterinário com início exatamente às 10h00, **então** o sistema permite o agendamento.
* **Dado** que um animal já possui um agendamento ativo em determinado intervalo de horário, **quando** é solicitado outro agendamento para o mesmo animal no mesmo horário (mesmo com outro veterinário), **então** o sistema bloqueia o agendamento.



**HU-07: Limite de agendamentos futuros por animal**

* **História:** Como gestora da clínica, quero limitar a quantidade de agendamentos futuros por animal, para evitar bloqueios indevidos da agenda por tutores que faltam aos horários marcados.
* **Critérios de Aceitação:**
* **Dado** que um animal já possui 2 agendamentos futuros ativos (independentemente de terem sido marcados pelo site ou pela recepção), **quando** o tutor ou a recepção tenta marcar um terceiro agendamento futuro para esse mesmo animal, **então** o sistema bloqueia o novo agendamento.
* **Dado** que um animal possuía 2 agendamentos futuros e um deles já iniciou ou foi cancelado, **quando** o tutor ou a recepção solicita um novo agendamento futuro para esse animal, **então** o sistema permite a marcação.



**HU-08: Cancelamento de agendamento pelo tutor**

* **História:** Como tutor, quero cancelar os agendamentos dos meus animais pelo site dentro do prazo permitido, para liberar o horário quando eu não puder comparecer.
* **Critérios de Aceitação:**
* **Dado** que sou um tutor autenticado e faltam 24 horas ou mais para o início do atendimento de um animal meu, **quando** solicito o cancelamento pelo site, **então** o sistema cancela o agendamento, libera o horário e não envia e-mail de notificação de cancelamento ao tutor.
* **Dado** que faltam menos de 24 horas para o início do atendimento, **quando** o tutor tenta cancelar pelo site, **então** o sistema bloqueia o cancelamento e orienta a entrar em contato com a recepção.



**HU-09: Cancelamento de agendamento pela recepção com notificação**

* **História:** Como recepcionista, quero cancelar qualquer agendamento a qualquer momento e notificar o tutor por e-mail, para gerenciar imprevistos da clínica ou pedidos feitos por telefone.
* **Critérios de Aceitação:**
* **Dado** que estou logado como recepcionista, **quando** cancelo um agendamento (mesmo com menos de 24 horas de antecedência), **então** o sistema efetiva o cancelamento, libera o horário e dispara automaticamente um e-mail informando o cancelamento ao tutor responsável pelo animal.



**HU-10: Visualização da agenda diária do veterinário**

* **História:** Como veterinário, quero visualizar a minha agenda do dia ordenada cronologicamente sem os atendimentos cancelados, para acompanhar meus atendimentos de forma clara.
* **Critérios de Aceitação:**
* **Dado** que estou logado como veterinário, **quando** acesso minha agenda do dia, **então** o sistema exibe apenas os meus atendimentos ativos (excluindo os cancelados), ordenados pelo horário de início do mais cedo para o mais tarde.



---

## (2) Requisitos Não Funcionais

* **RNF-01 (Disponibilidade):** O site deve operar em regime contínuo (24 horas por dia, 7 dias por semana), permitindo que tutores realizem agendamentos inclusive durante a madrugada.
* **RNF-02 (Privacidade e Controle de Acesso):** Dados pessoais dos tutores (como telefone e endereço) devem ser restritos exclusivamente ao perfil da recepção, sendo ocultados do perfil dos veterinários.
* **RNF-03 (Retenção de Dados):** O histórico de atendimentos e vacinas de cada animal deve ser armazenado e mantido disponível no sistema por, no mínimo, 5 anos.
* **RNF-04 (Notificações Automáticas):** O sistema deve enviar notificações por e-mail ao tutor em caso de cancelamento realizado pela recepção e emitir lembretes automáticos sobre agendamentos futuros.

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Encaixe de emergência:** Como o encaixe de emergência deve funcionar na prática dentro do sistema? Ele pode ignorar o limite de 2 agendamentos futuros por animal, ultrapassar o horário de almoço/fechamento ou sobrepor o horário de um veterinário já ocupado?
2. **Atendimento a animais exóticos:** Quais veterinários da equipe (entre os clínicos gerais e especialistas) atendem animais exóticos (como coelhos e papagaios) e quais espécies exóticas a clínica aceita? Esse atendimento tem duração diferente dos padrões (15, 20 ou 30 minutos)?
3. **Tratamento diferenciado para clientes antigos:** O que define um "cliente antigo" (tempo de cadastro, quantidade de consultas anteriores) e qual será exatamente o tratamento diferenciado no sistema (prioridade de horário, prazo maior de agendamento, isenção de regras)?
4. **Lembretes de consulta:** Por qual canal o sistema deve lembrar o tutor da consulta (e-mail, SMS, WhatsApp) e com quanto tempo de antecedência o lembrete deve ser enviado?
5. **Escala individual dos veterinários:** Os três clínicos gerais trabalham todos os dias de segunda a sexta em horário integral e todos fazem plantão aos sábados, ou cada veterinário possui dias e turnos específicos configuráveis na agenda?
6. **Cadastro e autenticação de tutores e animais:** O próprio tutor pode criar sua conta e cadastrar seus animais diretamente pelo site, ou o cadastro inicial precisa ser feito ou validado pela recepção?
7. **Reagendamento e faltas:** Existe alguma regra de bloqueio ou penalidade automática para tutores que faltam sem cancelar (no-show), ou apenas o limite de 2 agendamentos futuros simultâneos?
