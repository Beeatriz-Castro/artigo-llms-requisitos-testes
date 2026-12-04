Segue a análise com base apenas no que a Dra. Luiza disse na entrevista. Quando algo ficou aberto, não inventei regra: o ponto foi para a lista de dúvidas.

---

## 1. Histórias de usuário

**Papéis identificados:** Tutor, Recepção, Veterinário.

### HU01 – Agendar atendimento pelo site
**Como** tutor, **quero** agendar um atendimento para um dos meus animais pelo site, **para** não depender de resposta por telefone ou WhatsApp.

- **CA1:** **Dado** que estou logado e tenho animais cadastrados, **quando** inicio um agendamento, **então** posso escolher o animal (só entre os meus), o veterinário, o tipo (consulta, vacina ou retorno) e o horário.
- **CA2:** **Dado** que tento agendar para um animal que não é meu, **quando** confirmo, **então** o sistema recusa o agendamento.
- **CA3:** **Dado** um horário que começa a menos de 2 horas do momento atual, **quando** tento agendar pelo site, **então** o sistema recusa e informa a antecedência mínima.
- **CA4:** **Dado** um horário que começa a 2 horas ou mais do momento atual e cumpre as demais regras, **quando** confirmo, **então** o agendamento é criado.

### HU02 – Agendar atendimento pela recepção
**Como** recepcionista, **quero** agendar atendimento para qualquer animal, **para** atender quem liga ou vem ao balcão.

- **CA1:** **Dado** um animal de qualquer tutor, **quando** a recepção faz o agendamento, **então** o sistema permite, se as regras de agenda forem cumpridas.
- **CA2:** **Dado** um horário vago que começa daqui a menos de 2 horas, **quando** a recepção agenda, **então** o sistema aceita, porque a antecedência mínima vale só para o site.

### HU03 – Duração automática por tipo de atendimento
**Como** tutor ou recepcionista, **quero** que a duração seja definida pelo tipo de atendimento, **para** não precisar calcular quanto tempo reservar.

- **CA1:** **Dado** que escolhi "consulta", **quando** confirmo, **então** o atendimento ocupa 30 minutos.
- **CA2:** **Dado** que escolhi "vacina", **quando** confirmo, **então** o atendimento ocupa 15 minutos.
- **CA3:** **Dado** que escolhi "retorno", **quando** confirmo, **então** o atendimento ocupa 20 minutos.
- **CA4:** **Dado** qualquer agendamento, **quando** ele é feito, **então** o usuário não consegue informar a duração por conta própria.

### HU04 – Respeitar o horário de funcionamento
**Como** dona da clínica, **quero** que só seja possível agendar dentro do horário de funcionamento, **para** a agenda bater com a operação real.

- **CA1:** **Dado** um dia de segunda a sexta, **quando** se agenda, **então** o atendimento precisa caber inteiro entre 08:00 e 12:00 ou entre 13:00 e 18:00.
- **CA2:** **Dado** uma consulta às 11:45 num dia útil, **quando** se tenta agendar, **então** o sistema recusa, porque ela invadiria o almoço.
- **CA3:** **Dado** uma vacina às 11:45 num dia útil (termina às 12:00), **quando** se agenda, **então** o sistema aceita.
- **CA4:** **Dado** um sábado, **quando** se agenda, **então** o atendimento precisa caber inteiro entre 08:00 e 12:00.
- **CA5:** **Dado** um domingo, **quando** se tenta agendar, **então** o sistema recusa.
- **CA6:** **Dado** uma consulta às 17:45 num dia útil, **quando** se tenta agendar, **então** o sistema recusa, porque passaria das 18:00.

### HU05 – Respeitar especialidade e escala dos veterinários
**Como** dona da clínica, **quero** que o sistema respeite quem faz cada atendimento e quem trabalha em cada dia, **para** não marcar algo que não pode ser cumprido.

- **CA1:** **Dado** que o tipo escolhido é "vacina", **quando** se escolhe o veterinário, **então** só os clínicos gerais ficam disponíveis.
- **CA2:** **Dado** um sábado, **quando** se tenta agendar com a dermatologista ou com o ortopedista, **então** o sistema recusa.
- **CA3:** **Dado** um sábado, **quando** se agenda com um clínico geral dentro do horário, **então** o sistema aceita.

### HU06 – Limite máximo de antecedência (60 dias)
**Como** dona da clínica, **quero** limitar agendamentos a no máximo 60 dias à frente, **para** manter a agenda gerenciável.

- **CA1:** **Dado** um horário até 60 dias após o momento em que se agenda, **quando** se confirma, **então** o sistema aceita.
- **CA2:** **Dado** um horário a mais de 60 dias do momento em que se agenda, **quando** se tenta confirmar pelo site ou pela recepção, **então** o sistema recusa.

### HU07 – Impedir conflitos de horário
**Como** dona da clínica, **quero** que não haja sobreposição de horários, **para** evitar dois atendimentos ao mesmo tempo.

- **CA1:** **Dado** que o veterinário já tem um atendimento ativo que se sobrepõe ao horário pedido, **quando** se tenta agendar, **então** o sistema recusa.
- **CA2:** **Dado** um atendimento do veterinário que termina às 10:00, **quando** se agenda outro começando às 10:00, **então** o sistema aceita.
- **CA3:** **Dado** que o animal já tem um atendimento ativo que se sobrepõe ao horário pedido, com qualquer veterinário, **quando** se tenta agendar, **então** o sistema recusa.
- **CA4:** **Dado** um agendamento cancelado naquele horário, **quando** se agenda outro no mesmo horário, **então** o cancelado não conta como conflito.

### HU08 – Limite de 2 agendamentos futuros por animal
**Como** dona da clínica, **quero** limitar cada animal a 2 agendamentos futuros, **para** evitar reservas em excesso e faltas.

- **CA1:** **Dado** um animal com 2 agendamentos que ainda não começaram e não foram cancelados, **quando** se tenta criar um terceiro pelo site ou pela recepção, **então** o sistema recusa.
- **CA2:** **Dado** um animal com 2 agendamentos, sendo que um deles já começou, **quando** se agenda outro, **então** o sistema aceita.
- **CA3:** **Dado** um animal com 2 agendamentos, sendo que um deles foi cancelado, **quando** se agenda outro, **então** o sistema aceita.

### HU09 – Cancelamento pelo tutor
**Como** tutor, **quero** cancelar pelo site agendamentos dos meus animais, **para** liberar o horário quando não puder ir.

- **CA1:** **Dado** um agendamento de animal meu que começa daqui a 24 horas ou mais, **quando** cancelo pelo site, **então** ele passa a "cancelado".
- **CA2:** **Dado** um agendamento que começa daqui a menos de 24 horas, **quando** tento cancelar pelo site, **então** o sistema recusa e orienta a ligar para a recepção.
- **CA3:** **Dado** um agendamento de animal que não é meu, **quando** tento cancelar, **então** o sistema recusa.
- **CA4:** **Dado** que eu mesmo cancelei, **quando** o cancelamento é concluído, **então** nenhum e-mail é enviado.

### HU10 – Cancelamento pela recepção com aviso ao tutor
**Como** recepcionista, **quero** cancelar qualquer agendamento a qualquer momento, **para** lidar com imprevistos, como um veterinário doente.

- **CA1:** **Dado** qualquer agendamento ativo, mesmo a minutos do início, **quando** a recepção cancela, **então** ele passa a "cancelado".
- **CA2:** **Dado** que a recepção cancelou, **quando** o cancelamento é concluído, **então** o tutor do animal recebe um e-mail avisando.

### HU11 – Agenda do dia do veterinário
**Como** veterinário, **quero** ver minha agenda do dia em ordem de horário, **para** organizar meus atendimentos.

- **CA1:** **Dado** que tenho atendimentos hoje, **quando** abro minha agenda, **então** vejo só os meus, ordenados por horário de início.
- **CA2:** **Dado** que há atendimentos cancelados hoje, **quando** abro a agenda, **então** eles não aparecem.
- **CA3:** **Dado** que abro a agenda, **quando** vejo um atendimento, **então** não aparecem telefone nem endereço do tutor.

### HU12 – Lembrete de consulta
**Como** tutor, **quero** receber um lembrete do meu agendamento, **para** não esquecer de ir.

- **CA1:** **Dado** um agendamento ativo, **quando** se aproxima a data, **então** o sistema envia um lembrete ao tutor. *Antecedência e canal ainda precisam ser definidos (ver dúvidas).*
- **CA2:** **Dado** um agendamento cancelado, **quando** chegaria a hora do lembrete, **então** nenhum lembrete é enviado. *Inferência lógica, a confirmar.*

---

## 2. Requisitos não funcionais

| ID | Requisito | Origem na fala |
|---|---|---|
| RNF01 | **Disponibilidade:** o site deve ficar disponível 24 horas, 7 dias por semana, inclusive de madrugada. | "o site tem que estar sempre no ar" |
| RNF02 | **Privacidade e controle de acesso:** telefone, endereço e outros dados pessoais do tutor são visíveis só para a recepção. Veterinários não têm acesso. | "só a recepção pode ver" |
| RNF03 | **Autorização por dono:** o tutor só vê, agenda e cancela para os próprios animais. | "um tutor marcar pro animal de outra pessoa, isso não pode" |
| RNF04 | **Retenção de dados:** o histórico de cada animal deve ser guardado por no mínimo 5 anos. | "pelo menos cinco anos, por causa das vacinas" |
| RNF05 | **Integridade e concorrência:** dois agendamentos simultâneos não podem gerar conflito de horário, por exemplo quando dois tutores reservam o mesmo horário ao mesmo tempo. | Decorre de "não dá pra marcar outro" diante de muitos acessos |
| RNF06 | **Notificação por e-mail:** o sistema deve conseguir enviar e-mails aos tutores. | Aviso de cancelamento pela recepção |
| RNF07 | **Canal de contato:** o sistema não deve depender do WhatsApp para comunicação. | "não me manda pelo WhatsApp, que já está lotado" (a confirmar se vale para o sistema) |
| RNF08 | **Conformidade com a LGPD:** tratamento de dados pessoais de clientes. | Implícito por haver dados pessoais (a confirmar) |

---

## 3. Dúvidas para a próxima reunião

**Emergências**
1. Como funciona o "encaixe" de emergência? Ela fura conflito de horário, horário de almoço e o limite de 2 por animal? Quem registra, só a recepção? Qual a duração? E o que acontece com os atendimentos já marcados naquele horário?

**Animais exóticos**
2. Quais veterinários atendem exóticos e quais espécies? O sistema deve bloquear o agendamento de um exótico com quem não atende?
3. Quais espécies o cadastro de animal deve aceitar?

**Cliente antigo**
4. O que é "tratamento diferente"? Prioridade, regras mais flexíveis (mais de 2 agendamentos, sem antecedência mínima), desconto? E o que define um cliente como "antigo"?

**Lembrete**
5. Com quanta antecedência o lembrete é enviado, e por qual canal (e-mail, SMS, WhatsApp)? Vale para vacina e retorno também, ou só para consulta?

**Histórico de 5 anos**
6. O que é o "histórico" do animal: só os agendamentos, ou também registros clínicos e carteira de vacinação? O sistema deve registrar qual vacina foi aplicada?
7. Os 5 anos contam a partir de quê? O que acontece depois desse prazo?

**Cadastro e acesso**
8. Como o tutor se cadastra e cadastra os animais? Ele mesmo pelo site, ou a recepção? Um animal pode ter mais de um tutor?
9. Quais dados do animal e do tutor são obrigatórios?
10. Quem cadastra os veterinários e mantém a escala? A dona da clínica precisa de um perfil de administração?

**Agenda e escala**
11. Os horários oferecidos seguem uma grade fixa (de 15 em 15 minutos, por exemplo) ou podem começar em qualquer minuto?
12. Os clínicos gerais fazem plantão todo sábado, ou há revezamento? Como registrar férias, folgas e feriados?
13. Feriados contam como dia fechado?
14. A recepção pode agendar para um horário que já passou, para registrar um atendimento feito?
15. Retorno precisa estar ligado a uma consulta anterior? Tem que ser com o mesmo veterinário ou dentro de um prazo?

**Status e faltas**
16. Como o sistema sabe que um atendimento "começou"? É pelo horário, ou alguém marca? Existem status como "realizado" ou "faltou"?
17. Faltas devem ser registradas ou penalizadas (contexto: o tutor que marcou 5 horários e não veio)?

**Cancelamento e comunicação**
18. O tutor deve receber e-mail de confirmação ao agendar? E quando o cancelamento é feito pela recepção a pedido do próprio tutor (depois do prazo de 24 horas), o e-mail ainda é enviado?
19. Existe remarcação, ou é sempre cancelar e agendar de novo?
20. O veterinário deve ver a agenda de outros dias, ou só a do dia atual? Que dados do animal ele precisa ver?

**Técnico**
21. A clínica tem um único fuso horário (a base para as regras de 2 h, 24 h e 60 dias)?
22. Os dados atuais do caderno e do WhatsApp precisam ser migrados?

---

Se quiser, transformo isso num documento formatado para levar à reunião com a cliente.
