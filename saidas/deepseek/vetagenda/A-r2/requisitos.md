# Análise de Requisitos — Sistema VetAgenda

## 1. Histórias de Usuário

**US01 — Agendamento pelo tutor**
Como tutor, quero agendar uma consulta, vacina ou retorno pelo site escolhendo meu animal, o veterinário e o horário, para não precisar ligar ou esperar resposta da recepção.
- Dado que o tutor está logado no site, quando ele escolhe animal, tipo de atendimento, veterinário e horário disponível, então o sistema registra o agendamento e confirma para o tutor.
- Dado que o horário escolhido já está ocupado pelo veterinário, quando o tutor tenta confirmar, então o sistema não permite o agendamento e informa o conflito.
- Dado que o tutor tenta agendar para um animal que não é dele, quando ele acessa a seleção de animais, então o sistema não permite selecionar esse animal.
- Dado que o tutor tenta agendar com menos de duas horas de antecedência, quando ele confirma, então o sistema bloqueia o agendamento.
- Dado que o tutor tenta agendar para data superior a sessenta dias a partir do momento atual, quando ele confirma, então o sistema bloqueia o agendamento.

**US02 — Agendamento pela recepção**
Como recepcionista, quero marcar atendimentos para qualquer animal, inclusive no balcão ou por telefone, para atender tutores que ligam ou vêm presencialmente.
- Dado que a recepção está registrando um agendamento para qualquer animal, quando ela escolhe tipo, veterinário e horário vago, então o sistema registra o agendamento.
- Dado que a recepção marca um horário vago no momento atual, quando confirma, então o sistema permite o encaixe mesmo com menos de duas horas de antecedência.
- Dado que o veterinário já tem atendimento no mesmo horário, quando a recepção tenta marcar, então o sistema bloqueia o agendamento.

**US03 — Duração automática por tipo de atendimento**
Como sistema, quero atribuir automaticamente a duração conforme o tipo de atendimento, para que os horários sejam calculados corretamente sem escolha do tutor.
- Dado que o tipo é consulta, quando o horário é gerado, então o sistema reserva trinta minutos.
- Dado que o tipo é vacina, quando o horário é gerado, então o sistema reserva quinze minutos.
- Dado que o tipo é retorno, quando o horário é gerado, então o sistema reserva vinte minutos.

**US04 — Restrições de especialidade e dia**
Como recepcionista ou tutor, quero que o sistema respeite as regras de especialidade e de funcionamento, para não gerar agendamentos inválidos.
- Dado que o tipo de atendimento é vacina, quando o usuário seleciona veterinário, então o sistema só permite clínicos gerais.
- Dado que o dia é sábado, quando o usuário seleciona veterinário, então o sistema só permite clínicos gerais de plantão.
- Dado que o dia é domingo, quando o usuário tenta agendar, então o sistema não permite.
- Dado que o horário solicitado está fora do funcionamento (seg–sex 8h–12h e 13h–18h; sábado 8h–12h), quando o usuário tenta agendar, então o sistema bloqueia.
- Dado que o atendimento não caberia inteiro antes do almoço ou do fim do expediente, quando o usuário tenta agendar, então o sistema bloqueia.

**US05 — Limite de agendamentos por animal**
Como clínica, quero limitar a dois agendamentos futuros por animal, para reduzir faltas e reservas excessivas.
- Dado que o animal já tem dois agendamentos futuros não iniciados e não cancelados, quando o tutor ou a recepção tenta marcar outro, então o sistema bloqueia.
- Dado que um agendamento do animal já começou ou foi cancelado, quando o usuário tenta marcar outro, então o sistema permite, respeitando os demais limites.

**US06 — Cancelamento pelo tutor**
Como tutor, quero cancelar os agendamentos dos meus animais pelo site até 24 horas antes, para ter autonomia sem ligar para a clínica.
- Dado que faltam 24 horas ou mais para o atendimento, quando o tutor cancela pelo site, então o sistema registra o cancelamento.
- Dado que faltam menos de 24 horas, quando o tutor tenta cancelar pelo site, então o sistema bloqueia e orienta a ligar para a recepção.

**US07 — Cancelamento pela recepção com notificação**
Como recepcionista, quero cancelar qualquer agendamento a qualquer momento e notificar o tutor por e-mail, para avisar sobre imprevistos como doença do veterinário.
- Dado que a recepção cancela um agendamento, quando a operação é concluída, então o sistema envia e-mail ao tutor.
- Dado que o próprio tutor cancelou pelo site, quando o cancelamento é concluído, então o sistema não envia e-mail.

**US08 — Agenda diária do veterinário**
Como veterinário, quero ver minha agenda do dia em ordem de horário, sem os cancelados, para me organizar para os atendimentos.
- Dado que o veterinário acessa sua agenda, quando a página carrega, então os atendimentos aparecem ordenados por horário.
- Dado que existem agendamentos cancelados, quando a agenda é exibida, então eles não aparecem.

**US09 — Privacidade dos dados do tutor**
Como clínica, quero restringir o acesso a telefone e endereço do tutor somente à recepção, para proteger dados pessoais.
- Dado que um veterinário está autenticado, quando ele acessa dados do tutor, então telefone e endereço não são exibidos.
- Dado que a recepção está autenticada, quando acessa os dados do tutor, então telefone e endereço são exibidos.

**US10 — Retenção do histórico do animal**
Como clínica, quero manter o histórico de cada animal por pelo menos cinco anos, para atender exigências relacionadas a vacinas.
- Dado um animal com histórico registrado, quando se passam cinco anos, então o histórico continua disponível no sistema.

**US11 — Lembrete de consulta**
Como tutor, quero receber lembrete da consulta, para não esquecer o atendimento.
- Dado que o tutor tem consulta agendada, quando se aproxima a data/horário, então o sistema envia um lembrete ao tutor. *(Canal e antecedência a definir — ver dúvidas.)*

**US12 — Atendimento de emergência**
Como recepcionista, quero encaixar emergências imediatamente, para que animais em risco não esperem.
- Dado um caso de emergência, quando a recepção registra o encaixe, então o sistema permite o atendimento imediato, independentemente das regras de antecedência. *(Detalhamento pendente — ver dúvidas.)*

---

## 2. Requisitos Não Funcionais

- **Disponibilidade:** o site deve estar sempre no ar, inclusive de madrugada (alta disponibilidade).
- **Segurança/Privacidade:** telefone e endereço do tutor visíveis apenas para a recepção; controle de acesso por perfil.
- **Retenção de dados:** histórico de cada animal guardado por no mínimo 5 anos.
- **Desempenho/Concorrência:** impedir double booking mesmo com acessos simultâneos (dois tutores no mesmo horário).
- **Notificação:** envio de e-mail ao tutor em cancelamentos feitos pela recepção; lembrete de consulta.
- **Usabilidade:** agendamento pelo site simples o suficiente para o tutor fazer sozinho.
- **Integridade de agenda:** cálculo automático de duração e respeito aos horários de funcionamento e almoço.

---

## 3. Dúvidas para a Próxima Reunião

1. **Emergência:** como deve funcionar o encaixe? Sobrepõe a agenda? Qualquer veterinário? Como fica o registro e a duração?
2. **Lembrete:** por qual canal (e-mail, SMS, WhatsApp)? Com quanta antecedência? Quantos lembretes?
3. **"Cliente antigo tem tratamento diferente":** o que exatamente significa? Prioridade? Desconto? Regra de agendamento?
4. **Bicho exótico:** "depende do veterinário" — quais veterinários atendem quais espécies? Como o sistema deve restringir?
5. **Cadastro/login do tutor:** como o tutor se identifica no site? Cadastro próprio? Confirmação de vínculo com o animal?
6. **Vínculo tutor–animal:** como é garantido que o tutor só marca para os próprios animais?
7. **Dados do tutor:** veterinário não vê telefone/endereço — e o nome do tutor? O que mais é restrito?
8. **Notificação de confirmação:** o tutor recebe confirmação no ato do agendamento pelo site?
9. **Reagendamento:** existe? Quais regras (antecedência, limite de dois agendamentos)?
10. **No-show:** o sistema deve registrar faltas? Impacta o limite de agendamentos?
11. **Feriados:** o sistema deve considerar feriados no funcionamento?
12. **Retorno:** exige vínculo com consulta anterior? Prazo máximo para ser considerado retorno?
13. **Histórico:** quais dados compõem o histórico (vacinas, consultas, observações)? Quem pode editar?
14. **Perfis de acesso:** além de recepção e veterinário, há administrador/gestão?
