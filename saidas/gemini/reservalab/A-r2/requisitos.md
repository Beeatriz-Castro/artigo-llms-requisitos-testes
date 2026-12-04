Abaixo está o levantamento técnico estruturado exclusivamente a partir dos fatos relatados pela Profa. Helena na entrevista.

---

## (1) Histórias de Usuário e Critérios de Aceitação

### US01 — Realizar reserva de laboratório (Professor)

**Como** professor, **quero** reservar um laboratório informando o laboratório desejado, o dia, a hora de início e a hora de término, **para** agendar minhas aulas sem depender da intermediação da coordenação.

* **Cenário 1: Reserva válida dentro das regras**
* **Dado** que sou um professor autenticado no sistema e possuo menos de 3 reservas futuras ativas,
* **Quando** solicito a reserva de um laboratório livre, para um dia útil entre 07:00 e 22:00 (ou sábado entre 07:00 e 12:00), com duração de até 4 horas e antecedência entre 24 horas e 30 dias a partir do momento do pedido,
* **Então** o sistema confirma a reserva e vincula o agendamento ao laboratório e ao meu usuário.


* **Cenário 2: Reserva fora do horário de funcionamento**
* **Dado** que estou preenchendo uma solicitação de reserva,
* **Quando** seleciono um domingo ou um intervalo de horário que ultrapasse 07:00–22:00 (segunda a sexta) ou 07:00–12:00 (sábado),
* **Então** o sistema recusa a reserva e informa que o horário está fora do funcionamento dos laboratórios.


* **Cenário 3: Duração superior ao limite permitido para professor**
* **Dado** que sou um professor solicitando uma reserva,
* **Quando** informo um intervalo com duração superior a 4 horas,
* **Então** o sistema recusa a reserva por exceder o limite máximo de duração.


* **Cenário 4: Antecedência fora da janela permitida**
* **Dado** que estou solicitando uma reserva,
* **Quando** o horário de início informado tem menos de 24 horas ou mais de 30 dias de antecedência em relação ao momento do pedido,
* **Então** o sistema recusa a reserva por estar fora do prazo permitido.


* **Cenário 5: Conflito de horário e reservas consecutivas**
* **Dado** que existe uma reserva confirmada para um laboratório das 08:00 às 10:00,
* **Quando** solicito uma reserva para o mesmo laboratório no mesmo dia das 09:00 às 11:00,
* **Então** o sistema recusa a reserva por conflito de horário;
* **Mas quando** solicito uma reserva para o mesmo laboratório e dia das 10:00 às 12:00,
* **Então** o sistema permite a reserva.


* **Cenário 6: Limite de reservas simultâneas atingido**
* **Dado** que já possuo 3 reservas futuras ativas (ainda não iniciadas e não canceladas),
* **Quando** tento realizar uma quarta reserva,
* **Então** o sistema bloqueia a operação;
* **Mas quando** uma das reservas existentes inicia ou é cancelada,
* **Então** o sistema libera minha cota para uma nova reserva.



---

### US02 — Realizar reserva de laboratório de informática (Monitor)

**Como** monitor, **quero** reservar um laboratório de informática por até 2 horas, **para** realizar plantões de dúvidas com os alunos.

* **Cenário 1: Reserva válida de monitor**
* **Dado** que sou um monitor autenticado no sistema e tenho menos de 3 reservas futuras ativas,
* **Quando** solicito a reserva de um dos laboratórios de informática livre, respeitando o horário de funcionamento e a janela de antecedência (24h a 30 dias), com duração de até 2 horas,
* **Então** o sistema registra a reserva com sucesso.


* **Cenário 2: Tentativa de reservar laboratório de outra área**
* **Dado** que sou um monitor autenticado no sistema,
* **Quando** tento reservar um laboratório de química, física ou eletrônica,
* **Então** o sistema bloqueia a reserva por falta de permissão para esse tipo de laboratório.


* **Cenário 3: Duração superior ao limite de monitor**
* **Dado** que sou um monitor solicitando um laboratório de informática,
* **Quando** informo uma duração superior a 2 horas,
* **Então** o sistema recusa a reserva por exceder o limite de 2 horas para monitores.



---

### US03 — Cancelar própria reserva (Solicitante)

**Como** professor ou monitor que realizou uma reserva, **quero** cancelar meu agendamento no sistema, **para** liberar o laboratório quando não precisar mais utilizá-lo.

* **Cenário 1: Cancelamento dentro do prazo permitido**
* **Dado** que possuo uma reserva ativa cujo horário de início ocorrerá em mais de 2 horas,
* **Quando** aciono a opção de cancelar essa reserva,
* **Então** o sistema altera o status da reserva para cancelada, libera o horário na agenda e libera minha cota de reservas futuras.


* **Cenário 2: Tentativa de cancelamento com menos de 2 horas de antecedência**
* **Dado** que possuo uma reserva ativa cujo horário de início ocorrerá em 2 horas ou menos,
* **Quando** tento cancelar essa reserva,
* **Então** o sistema impede o cancelamento e informa que apenas a coordenação pode cancelar nesse prazo.



---

### US04 — Cancelar qualquer reserva a qualquer momento (Coordenação)

**Como** coordenadora de laboratórios, **quero** cancelar qualquer reserva a qualquer momento, **para** gerir imprevistos como falta de energia ou indisponibilidade emergencial.

* **Cenário 1: Cancelamento administrativo a qualquer tempo**
* **Dado** que estou autenticada como coordenadora e existe uma reserva ativa (mesmo faltando menos de 2 horas para começar),
* **Quando** cancelo essa reserva no sistema,
* **Então** o sistema efetiva o cancelamento imediatamente e libera o horário e a cota do solicitante.



---

### US05 — Notificar técnico responsável sobre cancelamentos

**Como** técnico responsável por um laboratório, **quero** ser avisado por e-mail sempre que uma reserva do meu laboratório for cancelada, **para** evitar preparar o espaço desnecessariamente.

* **Cenário 1: Disparo automático de aviso ao técnico**
* **Dado** que cada laboratório está associado ao e-mail do seu técnico responsável,
* **Quando** uma reserva de determinado laboratório é cancelada (pelo solicitante ou pela coordenação),
* **Então** o sistema envia uma notificação por e-mail ao técnico responsável por aquele laboratório.



---

### US06 — Consultar agenda diária por laboratório

**Como** coordenadora de laboratórios ou técnico responsável, **quero** visualizar as reservas ativas de um laboratório específico em um determinado dia ordenadas por horário, **para** acompanhar o uso e organizar a preparação do espaço.

* **Cenário 1: Exibição ordenada sem reservas canceladas**
* **Dado** que existem reservas confirmadas e reservas canceladas para um laboratório em uma data específica,
* **Quando** consulto a agenda desse laboratório para aquela data,
* **Então** o sistema exibe apenas as reservas ativas, ordenadas cronologicamente pelo horário de início.



---

### US07 — Notificar sobre problemas nos laboratórios

**Como** coordenadora de laboratórios ou técnico, **quero** que o sistema avise os envolvidos quando ocorrer algum problema em um laboratório, **para** que todos sejam informados rapidamente.

* **Cenário 1: Aviso de problema no laboratório**
* **Dado** que ocorreu um problema em um dos laboratórios cadastrados,
* **Quando** o problema é registrado/sinalizado no sistema,
* **Então** o sistema dispara um aviso para o pessoal envolvido.



---

### US08 — Consultar histórico anual de uso

**Como** coordenadora de laboratórios, **quero** acessar o histórico de reservas de pelo menos um ano completo, **para** atender às solicitações de relatório da direção.

* **Cenário 1: Retenção e consulta de registros passados**
* **Dado** que ocorreram reservas nos últimos 12 meses,
* **Quando** consulto o histórico de uso de um período dentro desse intervalo de 1 ano,
* **Então** o sistema exibe os registros armazenados sem que tenham sido apagados.



---

## (2) Requisitos Não Funcionais (RNF)

* **RNF01 — Autenticação Integrada (SSO / Institucional):** O sistema deve utilizar o login institucional já existente da universidade, sem exigir a criação de novas senhas pelos usuários.
* **RNF02 — Responsividade / Compatibilidade Mobile:** A interface do sistema deve ser responsiva e oferecer boa usabilidade em smartphones (navegadores móveis), permitindo reservas rápidas em trânsito.
* **RNF03 — Desempenho:** O sistema deve ter tempo de resposta rápido durante o fluxo de consulta e realização de reservas.
* **RNF04 — Retenção e Persistência de Dados:** O sistema deve armazenar e manter acessível o histórico de reservas por, no mínimo, 1 (um) ano.
* **RNF05 — Integração com Serviço de E-mail:** O sistema deve integrar-se a um serviço de envio de e-mails para notificar os técnicos responsáveis sobre cancelamentos.
* **RNF06 — Controle de Acesso Baseado em Perfis:** O sistema deve restringir funcionalidades e regras de negócio conforme o perfil do usuário institucional (Professor, Monitor, Técnico, Coordenação e Aluno comum bloqueado).

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Prioridade de Provas:** Como a prioridade de prova deve funcionar na prática? Uma reserva marcada como "prova" pode sobrescrever/cancelar uma reserva comum já existente no mesmo horário, ou serve apenas para dispensar alguma restrição (como antecedência mínima ou limite de 3 reservas)?
2. **Professores de Outros Campi (Minicursos):** Como será o acesso e a reserva para professores visitantes de outros campi? Eles possuem login institucional integrado ao sistema ou a própria coordenação fará a reserva em nome deles (apesar de você ter dito que não pretende fazer reservas)?
3. **Fluxo de "Problema no Laboratório":** Quem registra que deu problema em um laboratório (técnico ou coordenação)? Quem exatamente é "o pessoal" que deve receber o aviso (apenas quem tem reserva naquele dia, todos os professores ou a coordenação) e por qual canal (e-mail ou alerta no sistema)?
4. **Regra de Antecedência Máxima (30 dias):** Os 30 dias máximos de antecedência são contados até a data/hora de **início** da reserva ou até o **término** dela?
5. **Relatório Histórico para a Direção:** Para atender aos pedidos da direção sobre o histórico de 1 ano, basta visualizar os dados na tela ou é necessário exportar relatórios (ex.: CSV/PDF) com métricas consolidadas (horas usadas por laboratório, por curso/professor, etc.)?
6. **Bloqueio de Feriados e Recessos:** Além dos domingos e horários fora do expediente, o sistema precisa permitir que a coordenação bloqueie datas específicas como feriados nacionais/acadêmicos ou períodos de manutenção?
7. **Notificação ao Professor em Caso de Cancelamento pela Coordenação:** Quando a coordenação cancela uma reserva (ex.: falta de energia), além de avisar o técnico, o sistema também deve enviar e-mail avisando o professor/monitor que teve a reserva cancelada?
8. **Cadastro e Manutenção de Laboratórios e Técnicos:** O sistema precisa de uma tela administrativa para a coordenação cadastrar novos laboratórios, editar horários ou trocar o e-mail do técnico responsável, ou esses 6 laboratórios e seus técnicos são fixos por enquanto?
