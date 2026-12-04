Com base **apenas** no que foi dito na entrevista, seguem as histórias de usuário, os requisitos não funcionais e as dúvidas para a próxima reunião.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Agendamento pelo tutor no site
**Como** tutor, **quero** marcar atendimento pelo site escolhendo meu animal, o veterinário, o tipo de atendimento (consulta, vacina ou retorno) e o horário, **para** não depender de telefone/WhatsApp e conseguir horário com mais facilidade.

**Critérios de aceitação:**
- **Dado** que o tutor está autenticado no site, **quando** ele seleciona seu animal, veterinário, tipo de atendimento e horário disponível, **então** o sistema registra o agendamento.
- **Dado** que o tutor tenta marcar para um animal que não é dele, **quando** ele confirma o agendamento, **então** o sistema impede a marcação.
- **Dado** que o tutor marca pelo site, **quando** ele confirma, **então** o horário deve ter pelo menos duas horas de antecedência.
- **Dado** que o tutor marca pelo site, **quando** ele confirma, **então** a data do agendamento não pode ultrapassar sessenta dias contados da hora da marcação.

---

### HU02 — Agendamento pela recepção
**Como** recepcionista, **quero** marcar atendimentos para qualquer animal, inclusive quando o cliente liga ou vem ao balcão, **para** atender tutores que não usam o site e permitir encaixes.

**Critérios de aceitação:**
- **Dado** que a recepção está marcando um atendimento, **quando** ela seleciona qualquer animal, veterinário, tipo e horário, **então** o sistema registra o agendamento.
- **Dado** que a recepção marca um atendimento, **quando** há horário vago no momento, **então** o sistema permite o encaixe, sem a exigência das duas horas de antecedência.
- **Dado** que a recepção tenta marcar para mais de sessenta dias contados da hora da marcação, **quando** confirma, **então** o sistema impede.

---

### HU03 — Duração automática por tipo de atendimento
**Como** sistema (ou como recepção/tutor no fluxo de agendamento), **quero** que a duração do atendimento seja definida automaticamente pelo tipo, **para** que os horários sejam blocados corretamente sem o tutor escolher a duração.

**Critérios de aceitação:**
- **Dado** que o tipo selecionado é consulta, **quando** o agendamento é criado, **então** o sistema reserva 30 minutos.
- **Dado** que o tipo selecionado é vacina, **quando** o agendamento é criado, **então** o sistema reserva 15 minutos.
- **Dado** que o tipo selecionado é retorno, **quando** o agendamento é criado, **então** o sistema reserva 20 minutos.
- **Dado** que o tutor está agendando, **quando** ele escolhe o tipo, **então** o sistema não permite que ele altere a duração.

---

### HU04 — Restrições de veterinário por tipo de atendimento e dia
**Como** clínica, **quero** que o sistema respeite as regras de quem pode realizar cada tipo de atendimento e quem trabalha em cada dia, **para** evitar agendamentos inválidos.

**Critérios de aceitação:**
- **Dado** que o tipo é vacina, **quando** o usuário escolhe o veterinário, **então** o sistema só permite clínicos gerais.
- **Dado** que o tipo é vacina e o veterinário escolhido é especialista, **quando** o usuário confirma, **então** o sistema impede o agendamento.
- **Dado** que o dia é sábado, **quando** o usuário escolhe o veterinário, **então** o sistema só permite clínico geral de plantão (dermatologista e ortopedista indisponíveis).

---

### HU05 — Respeito ao horário de funcionamento
**Como** clínica, **quero** que o sistema só permita agendamentos dentro do horário de funcionamento e que o atendimento caiba inteiro no expediente, **para** não haver atendimento invadindo almoço ou fechamento.

**Critérios de aceitação:**
- **Dado** que é segunda a sexta, **quando** o usuário escolhe horário, **então** o sistema só permite das 08:00 às 12:00 e das 13:00 às 18:00.
- **Dado** que é sábado, **quando** o usuário escolhe horário, **então** o sistema só permite das 08:00 às 12:00.
- **Dado** que é domingo, **quando** o usuário tenta agendar, **então** o sistema não permite.
- **Dado** um atendimento cuja duração ultrapassa o início do almoço ou o fim do expediente, **quando** o usuário tenta agendar, **então** o sistema impede (o atendimento deve caber inteiro).

---

### HU06 — Prevenção de conflito de horário do veterinário
**Como** clínica, **quero** impedir dois agendamentos no mesmo horário para o mesmo veterinário, **para** evitar overbooking.

**Critérios de aceitação:**
- **Dado** que o veterinário já tem atendimento em determinado horário, **quando** outro agendamento é tentado no mesmo intervalo, **então** o sistema impede.
- **Dado** que um atendimento termina às 10:00 e outro começa às 10:00, **quando** o segundo é agendado, **então** o sistema permite (sem sobreposição).

---

### HU07 — Prevenção de conflito do mesmo animal
**Como** clínica, **quero** impedir que o mesmo animal seja agendado com dois veterinários no mesmo horário, **para** evitar duplicidade incoerente.

**Critérios de aceitação:**
- **Dado** que o animal já tem agendamento em determinado horário com um veterinário, **quando** se tenta agendar o mesmo animal no mesmo horário com outro veterinário, **então** o sistema impede.

---

### HU08 — Limite de agendamentos futuros por animal
**Como** clínica, **quero** limitar a dois agendamentos futuros por animal, **para** reduzir faltas e reservas abusivas.

**Critérios de aceitação:**
- **Dado** que o animal já tem dois agendamentos futuros, **quando** se tenta criar um terceiro (pelo site ou pela recepção), **então** o sistema impede.
- **Dado** que um agendamento do animal já começou, **quando** se tenta criar outro, **então** o sistema permite (deixa de contar como futuro).
- **Dado** que um agendamento do animal foi cancelado, **quando** se tenta criar outro, **então** o sistema permite (não conta mais).

---

### HU09 — Cancelamento pelo tutor no site
**Como** tutor, **quero** cancelar os agendamentos dos meus animais pelo site até 24 horas antes, **para** liberar o horário sem precisar ligar.

**Critérios de aceitação:**
- **Dado** que faltam mais de 24 horas para o agendamento, **quando** o tutor cancela pelo site, **então** o sistema registra o cancelamento.
- **Dado** que faltam 24 horas ou menos, **quando** o tutor tenta cancelar pelo site, **então** o sistema não permite e orienta contato com a recepção.
- **Dado** que o tutor cancela um agendamento que não é de animal seu, **quando** tenta, **então** o sistema impede.

---

### HU10 — Cancelamento pela recepção e notificação ao tutor
**Como** recepcionista, **quero** cancelar agendamentos a qualquer momento, inclusive em cima da hora, e notificar o tutor por e-mail quando o cancelamento for feito pelo balcão, **para** que o tutor saiba que o atendimento foi desmarcado.

**Critérios de aceitação:**
- **Dado** que a recepção cancela um agendamento, **quando** confirma, **então** o sistema registra o cancelamento independentemente da antecedência.
- **Dado** que o cancelamento foi feito pela recepção, **quando** o cancelamento é concluído, **então** o sistema envia e-mail ao tutor.
- **Dado** que o cancelamento foi feito pelo próprio tutor no site, **quando** concluído, **então** o sistema não envia e-mail (o tutor já sabe).

---

### HU11 — Agenda diária do veterinário
**Como** veterinário, **quero** ver a agenda do meu dia na ordem dos horários, sem os cancelados, **para** organizar meus atendimentos.

**Critérios de aceitação:**
- **Dado** que o veterinário acessa sua agenda do dia, **quando** a tela carrega, **então** os atendimentos aparecem ordenados por horário.
- **Dado** que há agendamentos cancelados no dia, **quando** o veterinário visualiza a agenda, **então** eles não aparecem.

---

### HU12 — Controle de acesso aos dados dos clientes
**Como** clínica, **quero** que apenas a recepção veja os dados dos clientes (telefone, endereço), **para** proteger a privacidade.

**Critérios de aceitação:**
- **Dado** que o usuário é da recepção, **quando** acessa os dados do cliente, **então** o sistema exibe telefone e endereço.
- **Dado** que o usuário é veterinário, **quando** acessa dados do cliente, **então** o sistema não exibe telefone e endereço.

---

### HU13 — Lembrete de consulta ao tutor
**Como** tutor, **quero** receber lembrete da consulta, **para** não esquecer o agendamento.

**Critérios de aceitação:**
- **Dado** que existe um agendamento confirmado, **quando** se aproxima a data/hora da consulta, **então** o sistema envia lembrete ao tutor. *(Forma/canal/antecedência não definidos na entrevista — ver dúvidas.)*

---

### HU14 — Histórico do animal preservado
**Como** clínica, **quero** manter o histórico de cada animal guardado por pelo menos cinco anos, **para** atender à necessidade das vacinas.

**Critérios de aceitação:**
- **Dado** um histórico de animal registrado, **quando** consultado dentro de cinco anos, **então** o sistema mantém os dados disponíveis.
- **Dado** um histórico com mais de cinco anos, **quando** consultado, **então** o sistema ainda o mantém disponível (retenção mínima de cinco anos, podendo ser maior).

---

### HU15 — Atendimento de emergência
**Como** recepcionista, **quero** encaixar emergências sempre que necessário, **para** que animal em emergência não espere.

**Critérios de aceitação:**
- **Dado** que há uma emergência, **quando** a recepção realiza o encaixe, **então** o sistema permite o agendamento, ainda que fora das regras comuns de antecedência. *(Detalhes do encaixe não definidos — ver dúvidas.)*

---

### HU16 — Atendimento a animais exóticos
**Como** clínica, **quero** permitir o agendamento de animais exóticos (ex.: coelho, papagaio) conforme o veterinário, **para** atender esses clientes quando possível.

**Critérios de aceitação:**
- **Dado** que o animal é exótico, **quando** se tenta agendar, **então** o sistema permite conforme o veterinário habilitado. *(Regra exata de “depende do veterinário” não detalhada — ver dúvidas.)*

---

### HU17 — Tratamento diferenciado para cliente antigo
**Como** clínica, **quero** dar tratamento diferente ao cliente antigo, **para** reconhecê-lo no atendimento.

**Critérios de aceitação:** *(Não especificado na entrevista — ver dúvidas.)*

---

## (2) Requisitos não funcionais

1. **Disponibilidade:** o site deve estar sempre no ar (há marcações de madrugada).
2. **Segurança/privacidade:** dados de clientes (telefone, endereço) visíveis apenas para a recepção; veterinários não têm acesso a esses dados.
3. **Retenção de dados:** histórico de cada animal guardado por pelo menos 5 anos.
4. **Notificação:** envio de e-mail ao tutor quando a recepção cancela um agendamento; lembrete de consulta ao tutor (canal/formato a definir).
5. **Controle de acesso por perfil:** perfis distintos (tutor, recepção, veterinário) com permissões diferentes.
6. **Usabilidade/autoatendimento:** o próprio tutor deve conseguir agendar pelo site.
7. **Integridade/consistência:** o sistema deve impedir conflitos de horário (veterinário e animal) e respeitar limites de agendamento.
8. **Regras temporais:** antecedência mínima de 2h no site; limite de 60 dias; cancelamento pelo site até 24h antes.

---

## (3) Dúvidas para a próxima reunião

1. **Emergência:** como o encaixe de emergência deve funcionar no sistema? Ele ignora quais regras (antecedência, limite de 2 agendamentos, conflito de horário, duração)? Precisa de registro/alerta diferenciado? (“Depois a gente vê isso com calma.”)
2. **Cliente antigo:** o que significa “tratamento diferente”? Quais benefícios/regras (prioridade, desconto, marcação especial)?
3. **Animais exóticos:** quais veterinários atendem exóticos? A regra “depende do veterinário” deve ser configurável por veterinário/espécie? Quais espécies são consideradas exóticas?
4. **Lembrete de consulta:** por qual canal (e-mail, SMS, WhatsApp, notificação no site)? Com quanta antecedência? Quantos lembretes? Vale para todos os tipos de atendimento?
5. **Cancelamento pela recepção:** o e-mail de notificação é obrigatório sempre? Qual o conteúdo? E se o tutor não tiver e-mail cadastrado?
6. **Cadastro/autenticação do tutor:** como o tutor se cadastra e comprova que o animal é dele? Como é feito o vínculo tutor–animal para impedir marcar para animal de outra pessoa?
7. **“Quando um já começou”:** o limite de 2 agendamentos futuros deixa de contar quando o atendimento inicia. Como o sistema identifica o início (status “em andamento”/hora de início)? Quem atualiza esse status?
8. **Encaixe na recepção:** “se tiver horário vago agora” — o sistema deve permitir agendamento com início no passado/agora? Qual a janela permitida para encaixe imediato?
9. **Sábado — plantão:** quem é o “clínico geral de plantão” de cada sábado? É cadastrado por escala? Como o sistema sabe quem está de plantão?
10. **Feriados:** o sistema deve considerar feriados como domingo/fechado? Há regra específica?
11. **Histórico do animal:** quais informações compõem o histórico (vacinas, consultas, retornos)? Quem pode visualizar/editar?
12. **Veterinário — acesso:** o veterinário vê apenas a própria agenda ou a de todos? Vê o nome do tutor e do animal (sem telefone/endereço)?
13. **Limite de 2 agendamentos:** vale também para emergências e encaixes da recepção? A recepção pode ignorar o limite? Precisa de exceção/justificativa?
14. **Cancelamento pelo tutor:** o limite de 24h considera a hora de início do atendimento? Após esse prazo, o site bloqueia e orienta ligar — deseja exibir telefone da recepção?
15. **Tipos de atendimento:** “retorno” exige consulta anterior? Há prazo para retorno? Precisa de validação?
16. **Notificações de confirmação:** além do lembrete e do e-mail de cancelamento pela recepção, o tutor deve receber confirmação no ato do agendamento (site ou recepção)?
17. **“Sempre no ar”:** há janela de manutenção aceitável? Qual o nível de disponibilidade esperado (ex.: 24/7)?
18. **Dados dos clientes:** “só a recepção pode ver” — inclui administradores/donos da clínica? A Dra. Luiza tem acesso?
19. **Cinco anos de histórico:** após cinco anos, os dados podem ser excluídos ou devem ser mantidos indefinidamente? Há requisito legal além das vacinas?
20. **Regra “atendimento tem que caber inteiro”:** vale também para encaixes de emergência e para a recepção?
