# VetAgenda: análise de requisitos

## 1. Histórias de usuário

**HU01: Agendar atendimento pelo site (tutor)**
Como tutor, quero marcar pelo site um atendimento para um animal meu, escolhendo o veterinário, o tipo (consulta, vacina ou retorno) e o horário, para não depender de telefone ou WhatsApp.

- Dado que estou logado como tutor, quando escolho um animal, um veterinário, um tipo e um horário válidos, então o agendamento é criado.
- Dado que o animal não está cadastrado no meu nome, quando tento agendar para ele, então o sistema recusa o agendamento.
- Dado que falta menos de 2 horas para o horário escolhido, quando tento agendar pelo site, então o sistema recusa e informa a antecedência mínima de 2 horas.
- Dado que o horário está a mais de 60 dias do momento da marcação, quando tento agendar, então o sistema recusa.

**HU02: Agendar atendimento pela recepção**
Como recepcionista, quero marcar atendimento para qualquer animal, para atender quem liga ou vai ao balcão.

- Dado que estou logada como recepcionista, quando agendo para qualquer animal em um horário válido e livre, então o agendamento é criado.
- Dado que existe um horário vago começando agora ou em menos de 2 horas, quando agendo pela recepção, então o agendamento é aceito, porque a regra das 2 horas não vale para a recepção.
- Dado que o horário está a mais de 60 dias do momento da marcação, quando tento agendar, então o sistema recusa.

**HU03: Duração definida pelo tipo de atendimento**
Como clínica, quero que a duração do atendimento seja definida pelo tipo, para que a agenda reflita o tempo real.

- Dado um agendamento de consulta, quando ele é criado, então ocupa 30 minutos.
- Dado um agendamento de vacina, quando ele é criado, então ocupa 15 minutos.
- Dado um agendamento de retorno, quando ele é criado, então ocupa 20 minutos.
- Dado o formulário de agendamento, quando o usuário o preenche, então não existe campo para escolher a duração.

**HU04: Respeitar o horário de funcionamento**
Como clínica, quero que os atendimentos caibam inteiros no horário de funcionamento, para não haver atendimento durante o almoço nem com a clínica fechada.

- Dado um dia de segunda a sexta, quando o atendimento começa às 8h ou depois e termina até 12h, ou começa às 13h ou depois e termina até 18h, então o horário é aceito.
- Dado uma consulta marcada para as 11h45, quando ela é avaliada, então é recusada, porque terminaria às 12h15, já no almoço.
- Dado um sábado, quando o atendimento fica entre 8h e 12h, então é aceito. Fora dessa faixa, é recusado.
- Dado um domingo, quando alguém tenta agendar, então o sistema recusa.

**HU05: Regras por especialidade do veterinário**
Como clínica, quero que o sistema respeite o que cada veterinário faz e quando ele trabalha, para evitar agendamentos impossíveis.

- Dado um agendamento de vacina, quando é escolhida a dermatologista ou o ortopedista, então o sistema recusa, porque vacina é só com clínico geral.
- Dado um sábado, quando é escolhida a dermatologista ou o ortopedista, então o sistema recusa.
- Dado um sábado, quando é escolhido um clínico geral, então o agendamento segue as demais regras.

**HU06: Impedir conflitos de horário**
Como clínica, quero impedir sobreposição de agendamentos, para que nenhum veterinário nem animal fique em dois lugares ao mesmo tempo.

- Dado que o veterinário tem um atendimento ativo das 9h30 às 10h, quando alguém tenta marcar com ele às 9h45, então o sistema recusa.
- Dado que o veterinário tem um atendimento que termina às 10h, quando alguém marca com ele às 10h, então o agendamento é aceito.
- Dado que o animal tem atendimento com um veterinário em certo horário, quando alguém tenta marcar o mesmo animal com outro veterinário em horário que se sobrepõe, então o sistema recusa.
- Dado que um agendamento foi cancelado, quando alguém marca no mesmo horário, então o cancelado não gera conflito.

**HU07: Limite de agendamentos futuros por animal**
Como clínica, quero limitar a 2 os agendamentos futuros de cada animal, para evitar faltas em horários bloqueados.

- Dado que o animal já tem 2 agendamentos que não começaram nem foram cancelados, quando alguém tenta marcar o terceiro pelo site ou pela recepção, então o sistema recusa.
- Dado que um dos 2 agendamentos já começou ou foi cancelado, quando alguém marca um novo, então o agendamento é aceito.

**HU08: Cancelamento pelo tutor**
Como tutor, quero cancelar pelo site os agendamentos dos meus animais, para liberar o horário quando não puder ir.

- Dado que faltam 24 horas ou mais para o atendimento de um animal meu, quando eu o cancelo, então ele fica cancelado.
- Dado que faltam menos de 24 horas, quando tento cancelar pelo site, então o sistema recusa e orienta a ligar para a recepção.
- Dado um agendamento de animal que não é meu, quando tento cancelá-lo, então o sistema recusa.
- Dado que eu mesmo cancelei, quando o cancelamento é concluído, então nenhum e-mail é enviado.

**HU09: Cancelamento pela recepção**
Como recepcionista, quero cancelar qualquer agendamento a qualquer momento, para lidar com imprevistos, como um veterinário doente.

- Dado qualquer agendamento ativo, mesmo com menos de 24 horas de antecedência, quando a recepção o cancela, então ele fica cancelado.
- Dado que a recepção cancelou, quando o cancelamento é concluído, então o tutor recebe um e-mail avisando.

**HU10: Agenda do dia do veterinário**
Como veterinário, quero ver minha agenda do dia em ordem de horário, para me organizar.

- Dado que estou logado como veterinário, quando abro minha agenda do dia, então vejo só os meus atendimentos daquele dia, em ordem crescente de horário.
- Dado que há agendamentos cancelados no dia, quando abro a agenda, então eles não aparecem.
- Dado que estou vendo a agenda, quando olho os dados do atendimento, então não vejo telefone nem endereço do tutor (ver RNF03).

**HU11: Lembrete de atendimento**
Como tutor, quero ser lembrado do meu agendamento, para não esquecer.

- Dado um agendamento ativo, quando chega o momento do lembrete, então o tutor é avisado. O momento e o canal ainda precisam ser definidos (ver dúvidas).

## 2. Requisitos não funcionais

- **RNF01, disponibilidade:** o site precisa ficar no ar o tempo todo, inclusive de madrugada. A meta exata ainda não foi definida.
- **RNF02, retenção de dados:** o histórico de cada animal fica guardado por pelo menos 5 anos.
- **RNF03, privacidade e controle de acesso:** telefone, endereço e outros dados de contato do cliente só podem ser vistos pela recepção. Os veterinários não têm acesso a eles.
- **RNF04, perfis de acesso:** há pelo menos três perfis (tutor, recepção e veterinário), e cada um só faz o que lhe é permitido. Por exemplo, o tutor só mexe nos próprios animais.
- **RNF05, acesso web:** os tutores agendam pelo site.
- **RNF06, notificação por e-mail:** o sistema precisa enviar e-mails, no mínimo quando a recepção cancela um agendamento.

## 3. Dúvidas para a próxima reunião

**Emergências**
1. Como funciona o encaixe de emergência? Ela passa por cima das regras de conflito, horário de funcionamento e limite de 2 agendamentos? Quem registra, só a recepção? Ela empurra ou cancela outros atendimentos? A emergência é um quarto tipo de atendimento? Qual a duração?

**Animais exóticos**
2. Quais veterinários atendem exóticos e quais espécies? O sistema precisa impedir que um exótico seja marcado com quem não atende? Como o sistema sabe a espécie do animal?

**Clientes antigos**
3. O que é "tratamento diferente" para cliente antigo: prioridade, limite maior, antecedência menor, desconto? E quem conta como cliente antigo?

**Lembretes**
4. Com quanto tempo de antecedência o lembrete é enviado e por qual canal (e-mail, SMS, WhatsApp)? Pode haver mais de um?

**Histórico**
5. O que entra no "histórico do animal": só os agendamentos ou também vacinas aplicadas, diagnósticos e prontuário? O registro clínico está no escopo?
6. Os 5 anos contam a partir de quando? Depois disso os dados são apagados?

**Cadastros e perfis**
7. Quem cadastra tutores e animais? O tutor pode se cadastrar sozinho pelo site? Um animal pode ter mais de um tutor?
8. O veterinário vê só a própria agenda ou também a dos colegas? Pode ver a agenda de outros dias? A recepção vê a agenda de todos?
9. Os veterinários atendem todos os dias e horários da clínica, ou cada um tem escala própria (folgas, férias, meio período)? Quem cadastra essas ausências?
10. Em dia de semana, os especialistas também fazem consulta e retorno? Retorno precisa ser com o mesmo veterinário da consulta original?

**Regras de agenda**
11. Os horários seguem uma grade fixa (de 15 em 15 minutos, por exemplo) ou podem começar em qualquer minuto?
12. A clínica tem feriados ou dias fechados que precisam ser bloqueados?
13. A recepção pode marcar para um horário que já passou, por exemplo para registrar um atendimento que já aconteceu?
14. O que conta como atendimento que "já começou": basta passar o horário de início, ou alguém marca o início no sistema? Existe registro de falta (não comparecimento)?
15. O tutor pode remarcar, ou precisa cancelar e marcar de novo? A recepção pode alterar um agendamento existente?

**Notificações e disponibilidade**
16. O tutor deve ser avisado por e-mail quando a recepção marca um atendimento para ele? E quando o próprio tutor marca pelo site, ele recebe confirmação?
17. "Sempre no ar" significa o quê na prática? Que tempo de indisponibilidade é aceitável, por exemplo para manutenção?
18. Que canal a cliente prefere para tirar dúvidas, já que pediu para não usar WhatsApp: e-mail ou reunião?

Posso transformar isso em um documento para você editar e compartilhar com a equipe, se quiser.
