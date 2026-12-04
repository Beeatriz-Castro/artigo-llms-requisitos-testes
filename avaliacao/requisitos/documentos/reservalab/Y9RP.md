# Análise de Requisitos — ReservaLab

## (1) Histórias de Usuário com Critérios de Aceitação

### HU01 — Reserva de laboratório pelo professor
**Como** professor, **quero** reservar um laboratório escolhendo laboratório, dia, hora de início e hora de término, **para** não depender mais de e-mail e planilha da coordenação.

**Critérios de aceitação:**
- Dado que o professor está autenticado, quando ele seleciona laboratório, dia e horários, então o sistema registra a reserva e exibe confirmação.
- Dado que a reserva solicitada conflita com outra já existente no mesmo laboratório e horário, quando o professor tenta confirmar, então o sistema recusa a reserva.
- Dado que uma aula termina às 10h e outra começa às 10h no mesmo laboratório, quando o professor solicita a reserva, então o sistema aceita (horários adjacentes não conflitam).
- Dado que a reserva solicitada ultrapassa 4 horas, quando o professor tenta confirmar, então o sistema recusa.
- Dado que o professor solicita reserva com menos de 24 horas de antecedência, quando tenta confirmar, então o sistema recusa.
- Dado que o professor solicita reserva com mais de 30 dias de antecedência (contados da hora do pedido), quando tenta confirmar, então o sistema recusa.
- Dado que a reserva não cabe inteiramente no horário de funcionamento do laboratório, quando o professor tenta confirmar, então o sistema recusa.

### HU02 — Visualização e acompanhamento pela coordenação
**Como** coordenadora de laboratórios, **quero** acompanhar as reservas sem precisar intermediá-las, **para** reduzir o trabalho manual e o volume de e-mails.

**Critérios de aceitação:**
- Dado que a coordenação está autenticada, quando acessa o sistema, então visualiza as reservas dos laboratórios.
- Dado que a coordenação não realiza reservas, quando acessa o sistema, então não há funcionalidade de reserva disponível para ela (apenas acompanhamento).
- Dado que a coordenação acessa a agenda de um laboratório, quando consulta um dia, então vê as reservas ordenadas por horário.
- Dado que existem reservas canceladas, quando a coordenação consulta a agenda do dia, então as canceladas não aparecem.

### HU03 — Reserva por monitor
**Como** monitor, **quero** reservar laboratórios de informática para plantão de dúvidas, **para** atender os alunos.

**Critérios de aceitação:**
- Dado que o monitor está autenticado, quando seleciona um laboratório de informática, então o sistema permite a reserva.
- Dado que o monitor seleciona laboratório de química, física ou eletrônica, quando tenta reservar, então o sistema recusa.
- Dado que o monitor solicita reserva com duração superior a 2 horas, quando tenta confirmar, então o sistema recusa.

### HU04 — Limite de reservas futuras por pessoa
**Como** coordenadora, **quero** limitar o número de reservas futuras por pessoa, **para** evitar que alguém reserve o semestre inteiro e não use.

**Critérios de aceitação:**
- Dado que uma pessoa já possui 3 reservas futuras marcadas, quando tenta fazer uma nova reserva, então o sistema recusa.
- Dado que uma reserva da pessoa já começou, quando ela tenta fazer nova reserva, então o sistema permite (a reserva em andamento não conta no limite).
- Dado que uma reserva da pessoa foi cancelada, quando ela tenta fazer nova reserva, então o sistema permite (a cancelada libera vaga no limite).

### HU05 — Cancelamento de reserva pelo próprio solicitante
**Como** professor/monitor que fez a reserva, **quero** cancelar minha reserva, **para** liberar o laboratório quando não puder usá-lo.

**Critérios de aceitação:**
- Dado que faltam mais de 2 horas para o início da reserva, quando o solicitante cancela, então o sistema efetiva o cancelamento.
- Dado que faltam 2 horas ou menos para o início da reserva, quando o solicitante tenta cancelar, então o sistema recusa.
- Dado que uma reserva é cancelada, quando o cancelamento é efetivado, então o técnico responsável pelo laboratório é notificado.

### HU06 — Cancelamento pela coordenação
**Como** coordenação, **quero** cancelar qualquer reserva a qualquer momento, **para** lidar com situações imprevistas (ex.: falta de energia).

**Critérios de aceitação:**
- Dado que a coordenação está autenticada, quando cancela uma reserva (independentemente do prazo), então o sistema efetiva o cancelamento.
- Dado que a coordenação cancela uma reserva, quando o cancelamento é efetivado, então o técnico responsável pelo laboratório é notificado.

### HU07 — Notificação do técnico sobre cancelamentos
**Como** técnico responsável pelo laboratório, **quero** ser avisado sempre que uma reserva for cancelada, **para** não preparar o laboratório à toa.

**Critérios de aceitação:**
- Dado que uma reserva é cancelada (por solicitante ou coordenação), quando o cancelamento ocorre, então o técnico do laboratório recebe notificação.
- Dado que o técnico possui e-mail cadastrado, quando a notificação é enviada, então ela chega ao e-mail do técnico responsável por aquele laboratório.

### HU08 — Agenda diária por laboratório para técnicos e coordenação
**Como** técnica/coordenação, **quero** ver as reservas de cada laboratório em um dia, na ordem do horário, **para** organizar o trabalho.

**Critérios de aceitação:**
- Dado que o técnico ou a coordenação está autenticado, quando seleciona um laboratório e um dia, então o sistema exibe as reservas ordenadas por horário de início.
- Dado que existem reservas canceladas naquele dia, quando a agenda é exibida, então as canceladas não aparecem.

### HU09 — Aviso de problemas em laboratório
**Como** coordenação/técnico, **quero** que o sistema avise o pessoal quando houver problema em algum laboratório, **para** que todos sejam informados.

**Critérios de aceitação:**
- Dado que um problema é registrado em um laboratório, quando o registro é feito, então o sistema envia aviso ao pessoal envolvido.
- *(Detalhamento pendente — ver dúvidas.)*

### HU10 — Login com credenciais da universidade
**Como** usuário do sistema (professor, monitor, técnico, coordenação), **quero** acessar com o login da universidade, **para** não precisar criar outra senha.

**Critérios de aceitação:**
- Dado que o usuário possui login da universidade, quando acessa o sistema, então autentica-se com essas credenciais, sem cadastro de nova senha.
- Dado que o usuário não possui login da universidade, quando tenta acessar, então o sistema não permite a autenticação.

### HU11 — Uso pelo celular
**Como** professor, **quero** usar o sistema pelo celular de forma adequada, **para** reservar no corredor, entre uma aula e outra.

**Critérios de aceitação:**
- Dado que o professor acessa o sistema por um celular, quando navega e realiza a reserva, então a interface funciona adequadamente no dispositivo móvel.
- Dado que o professor realiza uma reserva pelo celular, quando conclui a operação, então o sistema responde com rapidez (ver RNF de desempenho).

### HU12 — Histórico de uso para a direção
**Como** direção, **quero** consultar o histórico de uso dos laboratórios do ano inteiro, **para** acompanhar a utilização.

**Critérios de aceitação:**
- Dado que a direção solicita o histórico, quando consulta o período de um ano, então o sistema disponibiliza as reservas desse período.
- Dado que uma reserva ocorreu há até um ano, quando o histórico é consultado, então a reserva está disponível (não foi excluída).

### HU13 — Prioridade para provas
**Como** professor, **quero** que reservas para prova tenham prioridade, **para** garantir laboratório para avaliações.

**Critérios de aceitação:**
- *(Pendente — a cliente não detalhou o funcionamento da prioridade; ver dúvidas.)*

---

## (2) Requisitos Não Funcionais

1. **Autenticação integrada:** o sistema deve usar o login institucional da universidade, sem exigir criação de nova senha.
2. **Responsividade / mobile:** o sistema deve funcionar bem em celular (acesso por navegador móvel), pois a maioria dos professores reservará pelo celular.
3. **Desempenho:** o sistema deve ser rápido nas operações de reserva (a cliente enfatizou "tem que ser rápido").
4. **Retenção de dados:** as reservas devem ser mantidas por pelo menos um ano (histórico de uso anual solicitado pela direção), sem sumirem.
5. **Escalabilidade de volume:** o sistema deve suportar o volume atual de demanda (cerca de 50 e-mails/semana só de reservas, hoje), substituindo esse fluxo.
6. **Notificações:** o sistema deve enviar notificações por e-mail (técnicos possuem e-mail cadastrado; notificação de cancelamento é obrigatória).
7. **Disponibilidade de acesso:** o sistema deve estar acessível nos horários de uso (laboratórios funcionam seg–sex 7h–22h e sábado 7h–12h), para reservas e consultas.
8. **Controle de acesso por perfil:** o sistema deve restringir funcionalidades conforme o papel (professor, monitor, técnico, coordenação, direção) — ex.: monitor só reserva laboratório de informática; coordenação não reserva, apenas acompanha.
9. **Integridade de agenda:** o sistema deve impedir conflitos de reserva no mesmo laboratório/horário (regra de negócio com impacto de confiabilidade dos dados).
10. **Rastreabilidade/histórico:** o sistema deve manter registro das reservas e cancelamentos para consulta e auditoria (histórico anual).

---

## (3) Dúvidas para a Próxima Reunião

1. **Prioridade de prova:** como deve funcionar exatamente? A prova sobrepõe uma reserva já existente? Há prazo/limite? Quem marca a reserva como "prova"? O que acontece com a reserva preterida?
2. **Professor de outro campus (minicurso):** qual o critério para autorizar? Quem aprova? Ele usa o mesmo login institucional? Há limite de reservas/duração para ele?
3. **Cadastro e manutenção de laboratórios/técnicos:** quem cadastra os 6 laboratórios e seus técnicos responsáveis? Como atualizar e-mails dos técnicos?
4. **Notificação de cancelamento:** qual o canal (e-mail)? Deve notificar também quem reservou? A coordenação deve ser copiada? Há notificação para o solicitante quando a coordenação cancela?
5. **"Aviso de problema em laboratório":** quem registra o problema? Quem é "o pessoal" notificado (técnicos, coordenação, professores com reserva no dia)? Qual o canal?
6. **Perfis e permissões:** a direção tem acesso somente leitura ao histórico? Técnicos veem agenda de todos os laboratórios ou só do seu? Monitores são cadastrados por quem?
7. **Regra dos 30 dias:** conta da hora do pedido até o **início** da reserva? Exemplo: reserva para daqui a 30 dias às 8h pode ser feita hoje às 7h?
8. **Limite de 3 reservas futuras:** vale por pessoa em qualquer laboratório? O que conta como "reserva futura" (inclui a que está em andamento)? O limite é igual para monitor e professor?
9. **Cancelamento pelo solicitante:** a regra "até 2 horas antes" é contada do início da reserva? Após esse prazo, o solicitante não tem nenhuma ação (só coordenação)?
10. **Horário de funcionamento:** as regras de funcionamento valem para todos os laboratórios igualmente? Feriados e recessos são considerados? O sistema deve bloquear reservas nesses dias?
11. **Conflito de horário:** a regra "termina às 10 e começa às 10" vale para todos os casos, inclusive prova? Há tolerância (ex.: 10h05)?
12. **Histórico anual:** a direção precisa de relatórios exportáveis? Com quais filtros (por laboratório, período, usuário)?
13. **Autenticação:** qual tecnologia de login institucional será usada (SSO, LDAP)? Há necessidade de integração técnica com a TI da universidade?
14. **Duração máxima de 4 horas:** vale também para monitores (que já têm limite de 2h) e para professores de outro campus?
15. **Notificação por e-mail:** usar o e-mail institucional? Há restrição de servidor de e-mail da universidade?
