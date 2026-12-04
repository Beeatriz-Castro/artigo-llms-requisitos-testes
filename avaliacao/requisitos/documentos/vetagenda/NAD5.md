# VetAgenda — Análise de Requisitos

## (1) Histórias de Usuário com Critérios de Aceitação

### HU01 — Agendamento pelo tutor via site
**Como** tutor, **quero** agendar uma consulta, vacina ou retorno pelo site, **para** não depender do telefone ou WhatsApp da recepção.

**Critérios de aceitação:**
- **Dado** que o tutor está logado no site, **quando** ele seleciona um animal seu, o tipo de atendimento (consulta, vacina ou retorno), o veterinário e um horário disponível, **então** o sistema registra o agendamento.
- **Dado** que o tutor tenta agendar para um animal que não é dele, **quando** ele tenta concluir o agendamento, **então** o sistema impede a operação.
- **Dado** que o tutor agenda pelo site, **quando** ele escolhe o horário, **então** o sistema exige antecedência mínima de 2 horas em relação ao horário atual.

---

### HU02 — Agendamento pela recepção
**Como** recepcionista, **quero** agendar para qualquer animal quando o cliente liga ou vem ao balcão, **para** atender tutores que não usam o site ou precisam de encaixe.

**Critérios de aceitação:**
- **Dado** que a recepcionista está agendando, **quando** ela seleciona qualquer animal (inclusive de outro tutor) e um horário vago, **então** o sistema permite o agendamento.
- **Dado** que a recepcionista agenda um horário vago imediato (encaixe), **quando** ela confirma, **então** o sistema aceita o agendamento sem a antecedência mínima de 2 horas.
- **Dado** que a recepcionista agenda, **quando** ela confirma, **então** o sistema respeita o limite máximo de 60 dias a partir do momento do agendamento.

---

### HU03 — Definição automática da duração do atendimento
**Como** sistema, **quero** definir a duração do atendimento conforme o tipo, **para** que o tutor não escolha durações indevidas e a agenda fique correta.

**Critérios de aceitação:**
- **Dado** que o tipo de atendimento é consulta, **quando** o agendamento é criado, **então** a duração é de 30 minutos.
- **Dado** que o tipo de atendimento é vacina, **quando** o agendamento é criado, **então** a duração é de 15 minutos.
- **Dado** que o tipo de atendimento é retorno, **quando** o agendamento é criado, **então** a duração é de 20 minutos.
- **Dado** que o tutor está agendando, **quando** ele escolhe o tipo de atendimento, **então** o sistema não oferece opção de escolha de duração.

---

### HU04 — Restrição de veterinário por tipo de atendimento e dia
**Como** sistema, **quero** restringir quais veterinários podem realizar cada tipo de atendimento e em quais dias, **para** respeitar a organização da clínica.

**Critérios de aceitação:**
- **Dado** que o tipo de atendimento é vacina, **quando** o tutor ou a recepção escolhe o veterinário, **então** o sistema só oferece clínicos gerais.
- **Dado** que o dia é sábado, **quando** o agendamento é criado, **então** o sistema só permite clínicos gerais de plantão (dermatologista e ortopedista não estão disponíveis).
- **Dado** que o dia é domingo, **quando** o usuário tenta agendar, **então** o sistema não oferece horários.

---

### HU05 — Respeito ao horário de funcionamento
**Como** sistema, **quero** limitar os agendamentos ao horário de funcionamento da clínica, **para** que nenhum atendimento seja marcado fora do expediente ou invada o almoço.

**Critérios de aceitação:**
- **Dado** que é segunda a sexta, **quando** o usuário escolhe um horário, **então** o sistema só oferece horários entre 08:00 e 12:00 e entre 13:00 e 18:00.
- **Dado** que é sábado, **quando** o usuário escolhe um horário, **então** o sistema só oferece horários entre 08:00 e 12:00.
- **Dado** que o atendimento tem duração de 30 minutos e começa às 11:45, **quando** o usuário tenta agendar, **então** o sistema impede, pois o atendimento não caberia inteiro antes do almoço (12:00).

---

### HU06 — Prevenção de conflito de horário do veterinário
**Como** sistema, **quero** impedir dois agendamentos simultâneos para o mesmo veterinário, **para** evitar sobreposição de atendimentos.

**Critérios de aceitação:**
- **Dado** que o veterinário já tem um atendimento das 10:00 às 10:30, **quando** outro usuário tenta agendar às 10:15, **então** o sistema não oferece esse horário.
- **Dado** que o veterinário tem um atendimento que termina às 10:00, **quando** outro usuário agenda às 10:00, **então** o sistema permite (horários adjacentes são válidos).

---

### HU07 — Prevenção de conflito do mesmo animal
**Como** sistema, **quero** impedir que o mesmo animal tenha dois agendamentos no mesmo horário, **para** evitar duplicidade.

**Critérios de aceitação:**
- **Dado** que o animal já tem um agendamento às 14:00, **quando** o usuário tenta agendar o mesmo animal às 14:00 com outro veterinário, **então** o sistema impede o agendamento.

---

### HU08 — Limite de agendamentos futuros por animal
**Como** sistema, **quero** limitar a dois agendamentos futuros por animal, **para** evitar que tutores reservem horários e não compareçam.

**Critérios de aceitação:**
- **Dado** que o animal já tem dois agendamentos futuros não iniciados e não cancelados, **quando** o usuário tenta criar um terceiro (pelo site ou pela recepção), **então** o sistema impede.
- **Dado** que um dos agendamentos do animal já começou, **quando** o usuário tenta criar outro, **então** o sistema permite.
- **Dado** que um dos agendamentos do animal foi cancelado, **quando** o usuário tenta criar outro, **então** o sistema permite.

---

### HU09 — Cancelamento pelo tutor via site
**Como** tutor, **quero** cancelar os agendamentos dos meus animais pelo site até 24 horas antes, **para** liberar o horário sem precisar ligar.

**Critérios de aceitação:**
- **Dado** que faltam mais de 24 horas para o agendamento, **quando** o tutor cancela pelo site, **então** o sistema registra o cancelamento.
- **Dado** que faltam 24 horas ou menos para o agendamento, **quando** o tutor tenta cancelar pelo site, **então** o sistema impede e orienta a ligar para a recepção.
- **Dado** que o tutor cancela pelo site, **quando** o cancelamento é concluído, **então** o sistema não envia e-mail de aviso (o tutor já sabe).

---

### HU10 — Cancelamento pela recepção com notificação ao tutor
**Como** recepcionista, **quero** cancelar agendamentos a qualquer momento, **para** lidar com imprevistos como falta de veterinário, e notificar o tutor por e-mail.

**Critérios de aceitação:**
- **Dado** que a recepcionista cancela um agendamento (inclusive em cima da hora), **quando** ela confirma, **então** o sistema registra o cancelamento.
- **Dado** que o cancelamento foi feito pela recepção, **quando** ele é concluído, **então** o sistema envia um e-mail de aviso ao tutor.

---

### HU11 — Visualização da agenda diária do veterinário
**Como** veterinário, **quero** ver a agenda do meu dia na ordem dos horários, sem os cancelados, **para** organizar meu atendimento.

**Critérios de aceitação:**
- **Dado** que o veterinário acessa sua agenda, **quando** a tela é exibida, **então** os agendamentos aparecem ordenados por horário.
- **Dado** que há agendamentos cancelados no dia, **quando** a agenda é exibida, **então** eles não aparecem.

---

### HU12 — Lembrete de consulta ao tutor
**Como** tutor, **quero** receber um lembrete da consulta, **para** não esquecer o agendamento.

**Critérios de aceitação:**
- **Dado** que o tutor tem um agendamento futuro, **quando** se aproxima a data/hora da consulta, **então** o sistema envia um lembrete ao tutor.

---

### HU13 — Restrição de acesso aos dados dos clientes
**Como** recepcionista, **quero** que apenas a recepção veja telefone e endereço dos clientes, **para** proteger a privacidade dos tutores.

**Critérios de aceitação:**
- **Dado** que o usuário é da recepção, **quando** ele acessa o cadastro do cliente, **então** o sistema exibe telefone e endereço.
- **Dado** que o usuário é veterinário, **quando** ele acessa o cadastro do cliente, **então** o sistema não exibe telefone e endereço.

---

### HU14 — Guarda do histórico do animal
**Como** clínica, **quero** manter o histórico de cada animal por pelo menos 5 anos, **para** atender exigências de vacinas.

**Critérios de aceitação:**
- **Dado** que um animal tem histórico registrado, **quando** se passam menos de 5 anos, **então** o sistema mantém os dados disponíveis.
- **Dado** que um animal tem histórico registrado, **quando** se passam 5 anos ou mais, **então** o sistema só elimina os dados conforme política a definir (mínimo de 5 anos garantido).

---

## (2) Requisitos Não Funcionais

1. **Disponibilidade:** o site deve estar sempre no ar, incluindo madrugada (tutores marcam de madrugada).
2. **Segurança/Privacidade:** telefone e endereço dos clientes visíveis apenas para a recepção; veterinários não têm acesso a esses dados.
3. **Retenção de dados:** histórico de cada animal guardado por pelo menos 5 anos.
4. **Notificação:** envio de e-mail ao tutor quando a recepção cancela um agendamento; lembrete de consulta ao tutor.
5. **Consistência/Concorrência:** o sistema deve impedir conflitos de horário do veterinário e do mesmo animal mesmo com acessos simultâneos (dois tutores querendo o mesmo horário).
6. **Regras temporais:** antecedência mínima de 2 horas (site), limite de 60 dias para agendamento, cancelamento pelo site até 24 horas antes — o sistema deve calcular essas janelas com base na hora do agendamento/solicitação.
7. **Usabilidade:** agenda do veterinário ordenada por horário, ocultando cancelados.
8. **Integridade de cadastro:** vínculo animal–tutor que impeça um tutor de agendar para animal de outra pessoa.

*(Observação: a entrevista não menciona volumes, tempo de resposta, plataformas etc. — ver dúvidas.)*

---

## (3) Dúvidas para a Próxima Reunião

1. **Emergência:** como o encaixe de emergência deve funcionar no sistema? Ele ignora todas as regras (antecedência, limite de 2 agendamentos, conflito de horário)? Precisa de um tipo de atendimento próprio? Quem pode registrar (só recepção)?
2. **"Cliente antigo tem tratamento diferente":** o que exatamente é esse tratamento diferenciado? Prioridade? Desconto? Regras de agendamento distintas? Como o sistema identifica um cliente antigo?
3. **Animais exóticos:** "depende do veterinário" — quais veterinários atendem quais espécies? O sistema deve restringir a escolha do veterinário por espécie do animal? Como cadastrar essa compatibilidade?
4. **Lembrete de consulta:** por qual canal (e-mail, SMS, WhatsApp)? Com quanta antecedência? Quantos lembretes?
5. **Cadastro e login do tutor:** como o tutor se cadastra e prova que o animal é dele? O cadastro de animais é feito por quem (tutor, recepção)? O tutor pode ter mais de um animal? Pode haver mais de um tutor por animal?
6. **Cancelamento pela recepção:** o e-mail de aviso é obrigatório sempre? E se o tutor não tiver e-mail cadastrado? Há prazo mínimo antes do horário para cancelar?
7. **Definição de "agendamento em andamento/concluído":** como o sistema sabe que "um já começou" (para liberar o limite de 2 agendamentos)? Há check-in/status do atendimento? Quem atualiza esse status?
8. **Histórico do animal:** o que deve conter (vacinas, consultas, retornos)? Após 5 anos, os dados devem ser eliminados ou apenas podem ser arquivados? Há requisito legal específico?
9. **Feriados:** a clínica funciona em feriados? O sistema deve bloquear feriados?
10. **Reagendamento:** o tutor pode remarcar em vez de cancelar? Isso conta no limite de 2 agendamentos?
11. **Duração e tipos futuros:** os tempos (30/15/20 min) e tipos (consulta, vacina, retorno) são fixos ou a clínica precisará cadastrar novos tipos/durações?
12. **Requisitos não funcionais:** volume esperado de tutores/agendamentos, tempo de resposta aceitável, necessidade de app mobile, idioma, acessibilidade, backup e LGPD (consentimento para e-mail/lembretes).
13. **Sábado — plantão:** "clínico geral de plantão" é um veterinário específico escalado por sábado? Como o sistema sabe quem é o plantonista de cada sábado?
14. **Especialistas:** dermatologista e ortopedista atendem somente consultas/retornos? Confirmar que não fazem vacina nem em dias de semana.
