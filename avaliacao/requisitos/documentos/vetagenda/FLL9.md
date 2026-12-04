Segue a análise, baseada só no que foi dito na entrevista. Onde a cliente foi vaga, deixei o ponto como dúvida e não inventei regra.

---

## 1. Histórias de usuário

**HU01 – Tutor agenda atendimento pelo site**
Como **tutor**, quero agendar um atendimento para um dos meus animais pelo site, escolhendo o animal, o veterinário, o tipo de atendimento (consulta, vacina ou retorno) e o horário, para não depender do WhatsApp nem do telefone.

- Dado um tutor logado com um animal cadastrado e um horário livre que atende a todas as regras, quando ele confirma o agendamento, então o agendamento é criado para aquele animal, veterinário, tipo e horário.
- Dado um tutor logado, quando ele tenta agendar para um animal que não é dele, então o sistema recusa o agendamento.
- Dado um horário que começa daqui a menos de 2 horas, quando o tutor tenta agendá-lo pelo site, então o sistema recusa e informa a antecedência mínima de 2 horas.

**HU02 – Recepção agenda para qualquer animal**
Como **recepcionista**, quero agendar atendimentos para qualquer animal, para atender quem liga ou vem ao balcão.

- Dado um animal de qualquer tutor e um horário livre que atende às regras, quando a recepcionista confirma, então o agendamento é criado.
- Dado um horário vago que começa daqui a menos de 2 horas (inclusive agora), quando a recepcionista agenda, então o sistema aceita, porque a antecedência mínima vale só para o site.

**HU03 – Duração definida pelo tipo de atendimento**
Como **dona da clínica**, quero que a duração seja definida pelo tipo de atendimento, para que a agenda reflita o tempo real de cada atendimento.

- Dado um agendamento do tipo consulta, quando ele é criado, então ocupa 30 minutos.
- Dado um agendamento do tipo vacina, quando ele é criado, então ocupa 15 minutos.
- Dado um agendamento do tipo retorno, quando ele é criado, então ocupa 20 minutos.
- Dado qualquer agendamento, quando o usuário preenche os dados, então o sistema não permite que ele escolha ou altere a duração.

**HU04 – Atendimento dentro do horário de funcionamento**
Como **dona da clínica**, quero que só seja possível agendar dentro do horário de funcionamento, com o atendimento inteiro cabendo no período, para não haver atendimento no almoço nem com a clínica fechada.

- Dado um dia de segunda a sexta, quando alguém agenda um atendimento que começa e termina entre 8h e 12h, ou entre 13h e 18h, então o sistema aceita.
- Dado um dia de segunda a sexta, quando alguém tenta agendar uma consulta às 11h45 (que terminaria às 12h15), então o sistema recusa, porque o atendimento entraria no almoço.
- Dado um sábado, quando alguém tenta agendar um atendimento que termina depois das 12h, então o sistema recusa.
- Dado um domingo, quando alguém tenta agendar, então o sistema recusa.

**HU05 – Restrições por especialidade e dia**
Como **dona da clínica**, quero que o sistema respeite o que cada veterinário faz e em que dia atende, para não marcar atendimentos impossíveis.

- Dado um veterinário especialista (dermatologista ou ortopedista), quando alguém tenta agendar uma vacina com ele, então o sistema recusa.
- Dado um clínico geral, quando alguém agenda uma vacina com ele, então o sistema aceita.
- Dado um sábado, quando alguém tenta agendar com a dermatologista ou com o ortopedista, então o sistema recusa.

**HU06 – Sem conflito de horário**
Como **dona da clínica**, quero impedir agendamentos sobrepostos para o mesmo veterinário ou para o mesmo animal, para evitar choque de horários.

- Dado um veterinário com um agendamento ativo das 9h30 às 10h, quando alguém tenta agendar com ele um atendimento que comece antes das 10h e termine depois das 9h30, então o sistema recusa.
- Dado um veterinário com um agendamento que termina às 10h, quando alguém agenda com ele um atendimento que começa às 10h, então o sistema aceita.
- Dado um animal com um agendamento ativo em certo horário, quando alguém tenta agendá-lo com outro veterinário num horário sobreposto, então o sistema recusa.
- Dado um agendamento cancelado, quando alguém tenta usar aquele mesmo horário, então o cancelado não conta como conflito.

**HU07 – Janela máxima de 60 dias**
Como **dona da clínica**, quero limitar os agendamentos a no máximo 60 dias à frente, para manter a agenda sob controle.

- Dado um horário que começa mais de 60 dias depois do momento da marcação, quando alguém tenta agendá-lo (pelo site ou pela recepção), então o sistema recusa.
- Dado um horário dentro de 60 dias contados do momento da marcação, quando alguém agenda, então o sistema aceita (se as demais regras forem atendidas).

**HU08 – Limite de dois agendamentos futuros por animal**
Como **dona da clínica**, quero limitar cada animal a no máximo dois agendamentos futuros, para evitar que marquem vários horários e não compareçam.

- Dado um animal que já tem dois agendamentos ainda não iniciados e não cancelados, quando alguém tenta criar um terceiro (pelo site ou pela recepção), então o sistema recusa.
- Dado um animal com dois agendamentos, sendo que um deles já começou ou foi cancelado, quando alguém cria um novo, então o sistema aceita.

**HU09 – Tutor cancela pelo site**
Como **tutor**, quero cancelar os agendamentos dos meus animais pelo site, para liberar o horário quando não puder ir.

- Dado um agendamento de um animal do tutor que começa daqui a 24 horas ou mais, quando o tutor cancela, então o agendamento fica cancelado.
- Dado um agendamento que começa daqui a menos de 24 horas, quando o tutor tenta cancelar pelo site, então o sistema recusa e orienta a ligar para a recepção.
- Dado um agendamento de um animal de outro tutor, quando o tutor tenta cancelá-lo, então o sistema recusa.
- Dado um cancelamento feito pelo próprio tutor, quando ele é concluído, então nenhum e-mail é enviado.

**HU10 – Recepção cancela a qualquer momento**
Como **recepcionista**, quero cancelar qualquer agendamento a qualquer momento, para lidar com imprevistos, como um veterinário que passou mal.

- Dado qualquer agendamento ativo, mesmo em cima da hora, quando a recepcionista cancela, então o agendamento fica cancelado.
- Dado um cancelamento feito pela recepção, quando ele é concluído, então o tutor do animal recebe um e-mail avisando do cancelamento.

**HU11 – Agenda do dia do veterinário**
Como **veterinário**, quero ver a minha agenda do dia em ordem de horário, para me organizar.

- Dado um veterinário com agendamentos no dia, quando ele abre a agenda do dia, então vê só os próprios agendamentos daquele dia, em ordem crescente de horário.
- Dado um agendamento cancelado naquele dia, quando o veterinário abre a agenda, então ele não aparece.
- Dado o tutor de um agendamento, quando o veterinário vê a agenda, então telefone e endereço do tutor não são exibidos.

**HU12 – Lembrete ao tutor**
Como **tutor**, quero receber um lembrete do meu agendamento, para não esquecer.

- Dado um agendamento ativo, quando chega o momento definido para o lembrete, então o sistema envia um lembrete ao tutor. (O meio e a antecedência do lembrete estão nas dúvidas.)

---

## 2. Requisitos não funcionais

- **RNF01 – Disponibilidade:** o site de agendamento deve ficar no ar 24 horas por dia, 7 dias por semana, inclusive de madrugada, quando muitos tutores agendam. A meta de disponibilidade ainda precisa ser definida.
- **RNF02 – Privacidade e controle de acesso:** telefone, endereço e demais dados de contato dos clientes só podem ser vistos pela recepção. Veterinários não têm acesso a eles.
- **RNF03 – Autorização por perfil:** o tutor só vê, agenda e cancela para os próprios animais. A recepção atua sobre todos.
- **RNF04 – Retenção de dados:** o histórico de cada animal deve ficar guardado por pelo menos 5 anos, por causa do controle de vacinas.
- **RNF05 – Notificações por e-mail:** o sistema deve conseguir enviar e-mails aos tutores, no mínimo para avisar cancelamentos feitos pela recepção.
- **RNF06 – Consistência sob concorrência:** dois agendamentos simultâneos para o mesmo horário não podem ser aceitos ao mesmo tempo. Isso decorre da regra de não haver conflito, num cenário em que site e recepção agendam em paralelo.

---

## 3. Dúvidas para a próxima reunião

**Emergência**
1. Como funciona o "encaixe" de emergência? Ela ignora conflito de horário, horário de funcionamento, limite por animal e antecedência?
2. Emergência é um quarto tipo de atendimento? Qual a duração? Quem pode registrá-la, só a recepção? O que acontece com quem já estava agendado naquele horário?

**Animais exóticos**
3. Quais espécies são consideradas exóticas? Quais veterinários atendem cada uma? O sistema deve impedir o agendamento com quem não atende?

**"Cliente antigo"**
4. O que significa "tratamento diferente"? Prioridade, mais agendamentos, outra antecedência, desconto? E a partir de quando um cliente passa a ser antigo?

**Lembrete**
5. Por qual meio (e-mail, SMS, WhatsApp) e com quanta antecedência o lembrete deve ser enviado? Precisa de confirmação de presença?

**Histórico**
6. O que compõe o "histórico" do animal: só os agendamentos, ou também vacinas aplicadas, diagnósticos e prontuário? O sistema deve registrar o que foi feito no atendimento?
7. O histórico deve guardar também os agendamentos cancelados? Quem pode consultá-lo?

**Cadastros e acesso**
8. Como o tutor se cadastra e cadastra os animais: sozinho pelo site ou pela recepção? Um animal pode ter mais de um tutor?
9. O tutor escolhe um veterinário específico ou pode pedir "qualquer clínico disponível"?
10. Os veterinários têm horários individuais (folgas, férias, meio período), ou todos atendem durante todo o horário da clínica? Quais clínicos fazem o plantão de sábado?
11. Feriados: a clínica fecha? Quem os cadastra?

**Regras de agendamento**
12. Os horários de início seguem uma grade fixa (por exemplo, de 15 em 15 minutos) ou são livres?
13. É possível remarcar, ou remarcar significa cancelar e agendar de novo?
14. Retorno precisa estar ligado a uma consulta anterior? Precisa ser com o mesmo veterinário?
15. O que acontece quando o tutor não comparece? Existe registro de falta ou alguma penalidade?
16. O tutor cancelou com menos de 24 horas pela recepção: isso tem alguma consequência?

**Outros**
17. Além do cancelamento pela recepção, o tutor deve receber e-mail de confirmação quando agenda?
18. A recepção pode agendar fora do horário de funcionamento ou com especialista no sábado em algum caso excepcional?
19. Que meta de disponibilidade é aceitável (por exemplo, 99,5%)? E qual é a janela de manutenção?
