# Análise de Requisitos — VetAgenda

## (1) Histórias de Usuário com Critérios de Aceitação

### HU01 — Agendamento pelo tutor
**Como** tutor, **quero** agendar consulta, vacina ou retorno pelo site escolhendo meu animal, o veterinário e o horário, **para** não precisar ligar nem esperar resposta no WhatsApp.

**Critérios de aceitação:**
- Dado que o tutor está logado no site, quando ele seleciona um de seus animais, um tipo de atendimento (consulta, vacina ou retorno), um veterinário e um horário disponível, então o sistema registra o agendamento.
- Dado que o tutor tenta agendar para um animal que não é dele, quando ele conclui a seleção, então o sistema impede o agendamento.
- Dado um agendamento pelo site, quando o tutor confirma, então o horário deve ter pelo menos 2 horas de antecedência da hora atual.
- Dado um agendamento pelo site, quando o tutor escolhe a data, então o sistema só permite datas dentro de no máximo 60 dias contados da hora do agendamento.

### HU02 — Agendamento pela recepção
**Como** recepcionista, **quero** agendar atendimentos para qualquer animal, **para** atender tutores que ligam ou vêm ao balcão.

**Critérios de aceitação:**
- Dado que a recepcionista está no sistema, quando ela seleciona qualquer animal cadastrado, o tipo de atendimento, o veterinário e um horário vago, então o sistema registra o agendamento.
- Dado que a recepcionista está agendando, quando existe horário vago no momento atual, então o sistema permite o encaixe sem a exigência das 2 horas de antecedência.
- Dado que a recepcionista está agendando, quando a data escolhida ultrapassa 60 dias da hora do agendamento, então o sistema impede o registro.

### HU03 — Duração automática por tipo de atendimento
**Como** sistema, **quero** definir automaticamente a duração de cada atendimento, **para** que os horários sejam calculados corretamente sem escolha do tutor.

**Critérios de aceitação:**
- Dado um agendamento do tipo consulta, quando o horário é reservado, então o sistema bloqueia 30 minutos.
- Dado um agendamento do tipo vacina, quando o horário é reservado, então o sistema bloqueia 15 minutos.
- Dado um agendamento do tipo retorno, quando o horário é reservado, então o sistema bloqueia 20 minutos.
- Dado que o tutor está agendando pelo site, quando ele escolhe o tipo de atendimento, então o sistema não permite que ele altere a duração.

### HU04 — Respeito ao horário de funcionamento
**Como** sistema, **quero** validar os horários de atendimento da clínica, **para** que nenhum agendamento seja feito fora do funcionamento.

**Critérios de aceitação:**
- Dado um agendamento de segunda a sexta, quando o horário é selecionado, então o sistema só aceita horários entre 08:00 e 12:00 e entre 13:00 e 18:00.
- Dado um agendamento de sábado, quando o horário é selecionado, então o sistema só aceita horários entre 08:00 e 12:00.
- Dado um agendamento em um domingo, quando o horário é selecionado, então o sistema impede o registro.
- Dado um atendimento cuja duração ultrapasse o início do almoço (12:00) ou o fim do expediente, quando o agendamento é tentado, então o sistema impede o registro (o atendimento deve caber inteiro).

### HU05 — Restrição de especialistas por dia e por tipo
**Como** sistema, **quero** aplicar as regras de atuação dos veterinários, **para** que agendamentos inválidos não sejam feitos.

**Critérios de aceitação:**
- Dado um agendamento do tipo vacina, quando o veterinário selecionado é especialista (dermatologista ou ortopedista), então o sistema impede o registro (vacina é sempre com clínico geral).
- Dado um agendamento em um sábado, quando o veterinário selecionado é dermatologista ou ortopedista, então o sistema impede o registro (sábado só clínico geral de plantão).

### HU06 — Conflito de agenda do veterinário
**Como** sistema, **quero** impedir dois agendamentos no mesmo horário para o mesmo veterinário, **para** evitar sobreposição de atendimentos.

**Critérios de aceitação:**
- Dado que um veterinário já tem atendimento das 10:00 às 10:30, quando outro agendamento é tentado para o mesmo veterinário às 10:15, então o sistema impede o registro.
- Dado que um veterinário termina um atendimento às 10:00 e outro começa às 10:00, quando o segundo é registrado, então o sistema permite (horários adjacentes são válidos).

### HU07 — Impedir o mesmo animal com dois veterinários no mesmo horário
**Como** sistema, **quero** impedir que o mesmo animal tenha dois agendamentos simultâneos, **para** evitar duplicidade de atendimento ao mesmo bicho.

**Critérios de aceitação:**
- Dado que um animal já tem agendamento às 10:00 com um veterinário, quando se tenta agendar o mesmo animal às 10:00 com outro veterinário, então o sistema impede o registro.

### HU08 — Limite de agendamentos futuros por animal
**Como** sistema, **quero** limitar a dois agendamentos futuros por animal, **para** evitar que tutores marquem horários e não compareçam.

**Critérios de aceitação:**
- Dado um animal com dois agendamentos futuros ainda não iniciados e não cancelados, quando se tenta um terceiro agendamento (pelo site ou pela recepção), então o sistema impede o registro.
- Dado um animal com dois agendamentos futuros, quando um deles já começou ou foi cancelado, então o sistema permite um novo agendamento.

### HU09 — Cancelamento pelo tutor
**Como** tutor, **quero** cancelar os agendamentos dos meus animais pelo site, **para** liberar o horário sem precisar ligar.

**Critérios de aceitação:**
- Dado um agendamento futuro do animal do tutor, quando faltam mais de 24 horas para o atendimento, então o tutor consegue cancelar pelo site.
- Dado um agendamento com menos de 24 horas para o atendimento, quando o tutor tenta cancelar pelo site, então o sistema impede o cancelamento (deve ligar para a recepção).
- Dado um cancelamento feito pelo próprio tutor pelo site, quando o cancelamento é concluído, então o sistema não envia e-mail de aviso ao tutor.

### HU10 — Cancelamento pela recepção com notificação
**Como** recepcionista, **quero** cancelar agendamentos a qualquer momento, **para** lidar com imprevistos como o veterinário passar mal.

**Critérios de aceitação:**
- Dado que a recepcionista está no sistema, quando ela cancela um agendamento (inclusive em cima da hora), então o sistema registra o cancelamento.
- Dado um cancelamento realizado pela recepção, quando o cancelamento é concluído, então o sistema envia um e-mail de aviso ao tutor.

### HU11 — Visualização da agenda do dia pelo veterinário
**Como** veterinário, **quero** ver a agenda do meu dia em ordem de horário, **para** me organizar para os atendimentos.

**Critérios de aceitação:**
- Dado que o veterinário acessa sua agenda, quando a tela é exibida, então os atendimentos aparecem ordenados por horário.
- Dado que existem agendamentos cancelados no dia, quando a agenda é exibida, então os cancelados não aparecem.

### HU12 — Lembrete de consulta ao tutor
**Como** tutor, **quero** ser lembrado da consulta, **para** não esquecer o atendimento marcado.

**Critérios de aceitação:**
- Dado um agendamento confirmado, quando se aproxima a data do atendimento, então o sistema envia um lembrete ao tutor (canal e antecedência a definir — ver dúvidas).

### HU13 — Restrição de acesso aos dados do cliente
**Como** clínica, **quero** restringir a visualização dos dados dos clientes (telefone, endereço) à recepção, **para** proteger a privacidade dos tutores.

**Critérios de aceitação:**
- Dado um usuário com perfil de recepção, quando ele acessa o cadastro do tutor, então o sistema exibe telefone e endereço.
- Dado um usuário com perfil de veterinário, quando ele acessa o cadastro do tutor, então o sistema não exibe telefone e endereço.

### HU14 — Histórico do animal
**Como** clínica, **quero** manter o histórico de cada animal guardado por pelo menos 5 anos, **para** atender exigências relativas às vacinas.

**Critérios de aceitação:**
- Dado um animal cadastrado, quando seu histórico é registrado, então o sistema o mantém armazenado por no mínimo 5 anos.
- Dado um histórico com mais de 5 anos, quando consultado, então o sistema ainda o mantém disponível (retenção mínima).

### HU15 — Atendimento de animais exóticos
**Como** recepcionista, **quero** registrar o agendamento de animais exóticos (ex.: coelho, papagaio) conforme o veterinário habilitado, **para** atender esses tutores quando possível.

**Critérios de aceitação:**
- Dado um animal exótico, quando o agendamento é tentado com um veterinário que atende a espécie, então o sistema permite o registro.
- Dado um animal exótico, quando o agendamento é tentado com veterinário não habilitado para a espécie, então o sistema impede o registro (regra de habilitação a definir — ver dúvidas).

### HU16 — Encaixe de emergência
**Como** recepcionista, **quero** encaixar emergências independentemente das regras de antecedência e limite, **para** que o animal seja atendido imediatamente.

**Critérios de aceitação:**
- Dado um caso de emergência, quando a recepcionista registra o encaixe, então o sistema permite o agendamento mesmo com menos de 2 horas de antecedência e mesmo que o animal já tenha 2 agendamentos futuros.
- Dado um encaixe de emergência, quando registrado, então o sistema não bloqueia o atendimento por conflito de horário do veterinário (regra de sobreposição em emergência a definir — ver dúvidas).

---

## (2) Requisitos Não Funcionais

1. **Disponibilidade:** o site deve estar sempre no ar, inclusive de madrugada (tutores marcam nesse período).
2. **Segurança/Privacidade:** dados pessoais dos clientes (telefone, endereço) devem ser visíveis apenas para a recepção; veterinários não têm acesso.
3. **Retenção de dados:** o histórico de cada animal deve ser mantido por no mínimo 5 anos (motivo: vacinas).
4. **Notificação:** o sistema deve enviar e-mail ao tutor quando a recepção cancela um agendamento; deve também enviar lembrete da consulta ao tutor.
5. **Controle de acesso por perfil:** perfis distintos (tutor, recepção, veterinário) com permissões diferentes.
6. **Integridade/Consistência:** o sistema deve impedir conflitos de agenda (mesmo veterinário no mesmo horário) e duplicidade do mesmo animal no mesmo horário — implicando validação transacional no momento do agendamento.
7. **Regras de tempo:** validação de antecedência mínima (2h no site), janela máxima de 60 dias e regras de cancelamento (24h) devem ser aplicadas de forma consistente.
8. **Usabilidade (implícita):** o tutor deve conseguir concluir o agendamento pelo site de forma autônoma ("Pronto"), sem intervenção da recepção.
9. **Canal de comunicação:** a clínica não usa WhatsApp para dúvidas internas do projeto (observação da cliente) — relevante para definição de canais de notificação.

> Observação: a transcrição não menciona volumes, tempos de resposta, tecnologia, idioma, acessibilidade nem requisitos legais (LGPD) explicitamente — ver dúvidas.

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Emergência:** como o encaixe de emergência deve funcionar no sistema? Ele ignora o conflito de agenda do veterinário? Fica registrado como tipo de atendimento próprio? Qual duração considerar?
2. **"Cliente antigo tem tratamento diferente":** o que exatamente significa esse tratamento diferenciado? Prioridade? Desconto? Regras de agendamento distintas? Precisa ser definido.
3. **Lembrete da consulta:** por qual canal (e-mail, SMS, WhatsApp)? Com quanta antecedência? Quantos lembretes?
4. **Cancelamento pela recepção:** o e-mail de aviso ao tutor é obrigatório em todos os casos? E se o tutor não tiver e-mail cadastrado?
5. **Cadastro e login do tutor:** como o tutor se identifica no site? Cadastro próprio? O que é necessário para vincular um animal ao tutor?
6. **Animais exóticos:** quais espécies são atendidas e por quais veterinários? Como o sistema saberá qual veterinário é habilitado para cada espécie?
7. **Limite de 2 agendamentos futuros:** o limite considera o momento atual ("já começou") com base em quê — horário de início do atendimento? O que acontece com agendamentos não comparecidos (no-show)?
8. **Regra dos 60 dias:** vale igualmente para recepção e site? Há exceções (ex.: vacinas anuais)?
9. **Horário de almoço e fechamento:** a regra "o atendimento tem que caber inteiro" vale também para o fim do expediente (18:00) e para o sábado (12:00)? Confirmar.
10. **Sábado — clínico geral de plantão:** quem é o plantonista de cada sábado? O sistema precisa controlar essa escala?
11. **Feriados:** o sistema deve considerar feriados como domingo (fechado) ou há regras específicas?
12. **Notificação de cancelamento pela recepção:** além do e-mail, deve haver registro/confirmação de que o tutor foi avisado?
13. **Retenção de 5 anos:** após 5 anos, o histórico pode ser excluído ou deve ser mantido indefinidamente? Há requisito de anonimização (LGPD)?
14. **Disponibilidade:** "sempre no ar" implica alguma meta de disponibilidade (ex.: 99,9%) e janela de manutenção permitida?
15. **Perfis de acesso:** além de recepção e veterinário, existe perfil de administrador/dono da clínica? Quem gerencia cadastros de veterinários e horários?
16. **Cancelamento pelo tutor com menos de 24h:** o sistema apenas bloqueia e orienta a ligar, ou deve registrar a solicitação?
17. **Histórico do animal:** quais informações o histórico deve conter (vacinas aplicadas, atendimentos, observações clínicas)? Quem pode visualizá-lo?
18. **No-show:** há alguma consequência registrada no sistema para tutores que marcam e não comparecem (além do limite de 2 agendamentos)?
