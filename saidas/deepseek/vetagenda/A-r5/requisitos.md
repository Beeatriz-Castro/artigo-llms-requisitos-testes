A seguir, o resultado da análise com base **apenas** no que foi dito na entrevista.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Agendamento pelo tutor no site
**Como** tutor, **quero** marcar atendimento pelo site escolhendo o animal, o veterinário, o tipo de atendimento (consulta, vacina ou retorno) e o horário, **para** não depender de telefone/WhatsApp e garantir meu horário.

**Critérios de aceitação:**
- Dado que o tutor está autenticado no site, quando ele selecionar animal, veterinário, tipo e horário disponível, então o sistema deve registrar o agendamento.
- Dado que o tutor tenta agendar para um animal que não é dele, quando confirmar, então o sistema deve impedir o agendamento.
- Dado um agendamento pelo site, quando o tutor escolher o horário, então o sistema deve exigir antecedência mínima de 2 horas.
- Dado um agendamento pelo site, quando o tutor escolher a data, então o sistema deve permitir no máximo 60 dias a partir do momento da marcação.
- Dado que o tipo é vacina, quando o tutor escolher o veterinário, então o sistema deve permitir apenas clínico geral.
- Dado que o dia é sábado, quando o tutor escolher o veterinário, então o sistema deve permitir apenas clínico geral de plantão.

---

### HU02 — Agendamento pela recepção
**Como** recepcionista, **quero** marcar atendimentos para qualquer animal, inclusive em cima da hora e por emergência, **para** atender tutores que ligam ou vêm ao balcão.

**Critérios de aceitação:**
- Dado que a recepção está autenticada, quando ela agendar para qualquer animal, então o sistema deve permitir o registro.
- Dado que existe horário vago no momento, quando a recepção agendar, então o sistema deve permitir o encaixe sem a regra de 2 horas de antecedência.
- Dado um caso de emergência, quando a recepção registrar, então o sistema deve permitir o encaixe do atendimento.
- Dado um agendamento feito pela recepção, quando a data escolhida exceder 60 dias, então o sistema deve impedir o registro.

---

### HU03 — Regras de duração por tipo de atendimento
**Como** clínica, **quero** que o sistema aplique a duração padrão por tipo de atendimento, **para** que a agenda reflita o tempo real de cada serviço.

**Critérios de aceitação:**
- Dado um agendamento de consulta, quando registrado, então o sistema deve alocar 30 minutos.
- Dado um agendamento de vacina, quando registrado, então o sistema deve alocar 15 minutos.
- Dado um agendamento de retorno, quando registrado, então o sistema deve alocar 20 minutos.
- Dado que o tutor está agendando, quando ele escolher o tipo, então o sistema não deve permitir que ele altere a duração.

---

### HU04 — Respeito ao horário de funcionamento
**Como** clínica, **quero** que o sistema só permita agendamentos dentro do horário de funcionamento, **para** evitar marcações fora do expediente.

**Critérios de aceitação:**
- Dado um dia de segunda a sexta, quando o agendamento for registrado, então o sistema deve permitir apenas entre 08:00 e 12:00 e entre 13:00 e 18:00.
- Dado um sábado, quando o agendamento for registrado, então o sistema deve permitir apenas entre 08:00 e 12:00.
- Dado um domingo, quando o agendamento for tentado, então o sistema deve impedir o registro.
- Dado um atendimento que não caiba integralmente no período permitido (ex.: consulta que invadiria o almoço ou o fim do expediente), quando o agendamento for tentado, então o sistema deve impedir o registro.

---

### HU05 — Impedir conflito de horário do veterinário
**Como** clínica, **quero** que o sistema impeça dois agendamentos sobrepostos para o mesmo veterinário, **para** evitar que ele tenha dois atendimentos ao mesmo tempo.

**Critérios de aceitação:**
- Dado que um veterinário já tem atendimento em um intervalo, quando outro agendamento for tentado no mesmo intervalo, então o sistema deve impedir.
- Dado que um atendimento termina às 10:00 e outro começa às 10:00, quando o segundo for registrado, então o sistema deve permitir.
- Dado que o mesmo animal já tem agendamento com um veterinário em determinado horário, quando outro agendamento for tentado para o mesmo animal no mesmo horário (com qualquer veterinário), então o sistema deve impedir.

---

### HU06 — Limite de agendamentos futuros por animal
**Como** clínica, **quero** limitar a dois agendamentos futuros por animal, **para** reduzir faltas e reservas abusivas.

**Critérios de aceitação:**
- Dado um animal com dois agendamentos futuros ativos, quando um novo agendamento for tentado (site ou recepção), então o sistema deve impedir.
- Dado um animal com um agendamento já iniciado, quando um novo agendamento for tentado, então o sistema deve permitir (o iniciado não conta).
- Dado um animal com um agendamento cancelado, quando um novo agendamento for tentado, então o sistema deve permitir (o cancelado não conta).

---

### HU07 — Cancelamento pelo tutor no site
**Como** tutor, **quero** cancelar pelo site os agendamentos dos meus animais até 24 horas antes, **para** liberar o horário sem precisar ligar.

**Critérios de aceitação:**
- Dado um agendamento futuro do animal do tutor com mais de 24 horas de antecedência, quando o tutor cancelar pelo site, então o sistema deve registrar o cancelamento.
- Dado um agendamento com menos de 24 horas de antecedência, quando o tutor tentar cancelar pelo site, então o sistema deve impedir e orientar a ligar para a recepção.
- Dado que o tutor cancelou pelo site, quando o cancelamento for concluído, então o sistema não deve enviar e-mail de aviso (o tutor já sabe).

---

### HU08 — Cancelamento pela recepção com aviso ao tutor
**Como** recepcionista, **quero** cancelar agendamentos a qualquer momento e avisar o tutor por e-mail, **para** lidar com imprevistos (ex.: veterinário passar mal).

**Critérios de aceitação:**
- Dado que a recepção está autenticada, quando ela cancelar um agendamento, então o sistema deve permitir o cancelamento mesmo em cima da hora.
- Dado um cancelamento feito pela recepção, quando concluído, então o sistema deve enviar e-mail de aviso ao tutor.

---

### HU09 — Agenda diária do veterinário
**Como** veterinário, **quero** ver a agenda do dia na ordem dos horários, sem os cancelados, **para** organizar meus atendimentos.

**Critérios de aceitação:**
- Dado que o veterinário está autenticado, quando acessar sua agenda do dia, então o sistema deve exibir os atendimentos ordenados por horário.
- Dado que um agendamento foi cancelado, quando a agenda for exibida, então o sistema não deve mostrá-lo.
- Dado que o veterinário acessa a agenda, quando os dados forem exibidos, então o sistema não deve mostrar telefone e endereço dos tutores.

---

### HU10 — Restrição de visibilidade de dados dos clientes
**Como** clínica, **quero** que apenas a recepção veja telefone e endereço dos clientes, **para** proteger a privacidade dos tutores.

**Critérios de aceitação:**
- Dado que a recepção está autenticada, quando consultar os dados do cliente, então o sistema deve exibir telefone e endereço.
- Dado que um veterinário está autenticado, quando consultar os dados do cliente, então o sistema não deve exibir telefone e endereço.

---

### HU11 — Lembrete de consulta ao tutor
**Como** tutor, **quero** receber lembrete da consulta, **para** não esquecer o atendimento.

**Critérios de aceitação:**
- Dado um agendamento confirmado, quando se aproximar a data/hora definida para o lembrete, então o sistema deve enviar lembrete ao tutor.

---

### HU12 — Histórico do animal
**Como** clínica, **quero** manter o histórico de cada animal guardado por pelo menos cinco anos, **para** atender exigências relacionadas às vacinas.

**Critérios de aceitação:**
- Dado um atendimento registrado para um animal, quando o histórico for consultado, então o sistema deve exibi-lo.
- Dado um registro de histórico com menos de cinco anos, quando houver rotina de expurgo, então o sistema não deve excluí-lo.

---

### HU13 — Disponibilidade do site
**Como** tutor, **quero** acessar o site a qualquer momento, inclusive de madrugada, **para** marcar quando for conveniente.

**Critérios de aceitação:**
- Dado qualquer horário do dia, quando o tutor acessar o site, então o sistema deve estar disponível para uso.

---

## (2) Requisitos não funcionais

- **Disponibilidade:** o site deve estar sempre no ar (inclui madrugada).
- **Segurança/Privacidade:** telefone e endereço dos clientes visíveis apenas para a recepção; veterinários não têm acesso a esses dados.
- **Retenção de dados:** histórico de cada animal guardado por pelo menos 5 anos.
- **Notificação:** envio de e-mail ao tutor em cancelamentos feitos pela recepção; envio de lembrete de consulta ao tutor.
- **Desempenho implícito:** resposta ágil no agendamento pelo site (mencionado como problema atual: mensagens sem resposta e perda de tutores) — registrado como expectativa, sem métrica definida.

---

## (3) Dúvidas para a próxima reunião

1. **Emergência:** como o encaixe de emergência deve funcionar no sistema? Ele sobrepõe qualquer regra (limite de 2 agendamentos, conflito de horário, horário de funcionamento, antecedência)? Fica marcado como tipo “emergência”? Quem pode registrar (só recepção)?
2. **Bicho exótico:** quais veterinários atendem exóticos e como o sistema deve restringir a escolha? Existe lista de espécies atendidas?
3. **Cliente antigo:** o que significa “tratamento diferente” para cliente antigo? Quais benefícios/regras concretas?
4. **Lembrete de consulta:** por qual canal (e-mail, SMS, WhatsApp)? Com quanta antecedência? Quantos lembretes?
5. **Cancelamento pelo tutor:** o limite é “até 24 horas antes” — 24h exatas antes do início do atendimento? Após isso, o site bloqueia e orienta ligar?
6. **Limite de 2 agendamentos futuros por animal:** “quando um já começou” — conta como iniciado no horário exato ou a partir de algum status? O que é considerado “futuro” (a partir de agora)?
7. **Agendamento para animal de outra pessoa:** como o tutor cadastra/vê seus animais? Há vínculo tutor–animal no cadastro? A recepção pode vincular?
8. **Duração e tipos:** retorno exige agendamento prévio de consulta? Existe regra de janela para retorno? Vacina múltipla no mesmo horário?
9. **Sábado:** “clínico geral de plantão” — é um veterinário específico escalado? Como o sistema sabe quem é o plantonista?
10. **Horário de funcionamento:** feriados? Vésperas? O sistema deve permitir configuração de exceções?
11. **Conflito “mesmo animal com dois veterinários na mesma hora”:** vale para horários sobrepostos parciais ou apenas início idêntico?
12. **Notificação de cancelamento pela recepção:** e-mail é o canal definitivo? Se o tutor não tiver e-mail cadastrado, qual o procedimento?
13. **Histórico de 5 anos:** aplica-se a todos os registros do animal ou apenas vacinas? O que deve ser expurgado depois desse prazo?
14. **Acesso do tutor:** o tutor vê histórico do animal pelo site? Vê agendamentos futuros e passados?
15. **Métricas de disponibilidade e desempenho:** existe meta de uptime e tempo de resposta? Há expectativa de volume (quantos tutores/agendamentos por dia)?
16. **Cadastro e autenticação:** como o tutor se cadastra? Há verificação de identidade? Recuperação de senha?
17. **Reagendamento:** o tutor pode remarcar pelo site? Isso conta como novo agendamento no limite de 2?
18. **“Não adianta marcar o mesmo bicho com dois veterinários na mesma hora”:** o sistema deve bloquear também dois agendamentos do mesmo animal em horários sobrepostos (ex.: 10:00–10:30 e 10:15–10:45)?
