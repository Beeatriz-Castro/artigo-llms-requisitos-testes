# VetAgenda: análise de requisitos

## 1. Histórias de usuário

**HU01: Agendar pelo site (tutor)**
Como **tutor**, quero agendar um atendimento para o meu animal pelo site, escolhendo o animal, o veterinário, o tipo de atendimento e o horário, para não depender do telefone ou do WhatsApp.

- Dado um tutor logado com animais cadastrados, quando ele inicia um agendamento, então o sistema mostra apenas os animais dele.
- Dado um tutor, quando ele tenta agendar para um animal de outro tutor, então o sistema recusa.
- Dado um horário livre que respeita todas as regras (HU03 a HU07), quando o tutor confirma, então o agendamento é criado.
- Dado um horário que começa a menos de 2 horas do momento atual, quando o tutor tenta agendar pelo site, então o sistema recusa.

**HU02: Agendar pela recepção**
Como **recepcionista**, quero agendar para qualquer animal, para atender quem liga ou vem ao balcão.

- Dado um animal de qualquer tutor, quando a recepção agenda, então o sistema permite.
- Dado um horário vago que começa em menos de 2 horas, quando a recepção agenda, então o sistema permite, porque a antecedência mínima vale só para o site.
- Dado um agendamento feito pela recepção, quando ele é avaliado, então todas as outras regras valem do mesmo jeito: horário de funcionamento, conflitos, limite por animal e prazo de 60 dias.

**HU03: Duração definida pelo tipo**
Como **clínica**, quero que a duração seja definida pelo tipo de atendimento, para que a agenda fique correta.

- Dado o tipo "consulta", quando o atendimento é agendado, então ele ocupa 30 minutos. Vacina ocupa 15 minutos e retorno ocupa 20 minutos.
- Dado qualquer agendamento, quando ele é criado, então o usuário não consegue alterar a duração.

**HU04: Respeitar o horário de funcionamento**
Como **clínica**, quero que os agendamentos só caibam inteiros no horário de funcionamento, para não haver atendimento fora do expediente.

- Dado um dia de segunda a sexta, quando o atendimento é agendado, então ele precisa estar inteiro entre 8h e 12h ou entre 13h e 18h.
- Dado uma consulta às 11h45, quando alguém tenta agendar, então o sistema recusa, porque ela terminaria às 12h15, já no almoço.
- Dado um sábado, quando o atendimento é agendado, então ele precisa estar inteiro entre 8h e 12h.
- Dado um domingo, quando alguém tenta agendar, então o sistema recusa.

**HU05: Restrições por veterinário**
Como **clínica**, quero que o sistema respeite a especialidade e a escala de cada veterinário, para que cada atendimento fique com o profissional certo.

- Dado uma vacina, quando o veterinário escolhido não é clínico geral, então o sistema recusa.
- Dado um sábado, quando o veterinário escolhido é a dermatologista ou o ortopedista, então o sistema recusa.

**HU06: Impedir conflitos de horário**
Como **clínica**, quero impedir que os horários se sobreponham, para evitar atendimentos simultâneos.

- Dado um veterinário com atendimento das 9h30 às 10h, quando alguém tenta agendar com ele às 9h45, então o sistema recusa.
- Dado um atendimento que termina às 10h, quando alguém agenda outro com o mesmo veterinário começando às 10h, então o sistema permite.
- Dado um animal com atendimento das 9h às 9h30 com um veterinário, quando alguém tenta agendar o mesmo animal com outro veterinário às 9h15, então o sistema recusa.
- Dado um agendamento cancelado, quando a disponibilidade é verificada, então ele não ocupa o horário.

**HU07: Limites de quantidade e de prazo**
Como **clínica**, quero limitar quantos agendamentos cada animal pode ter e até quando se pode marcar, para reduzir as faltas.

- Dado um animal com 2 agendamentos futuros que não começaram e não foram cancelados, quando alguém tenta um terceiro, então o sistema recusa, seja pelo site ou pela recepção.
- Dado que um desses 2 agendamentos já começou ou foi cancelado, quando alguém agenda de novo, então o sistema permite.
- Dado um horário que começa mais de 60 dias depois do momento em que se está agendando, quando alguém tenta agendar, então o sistema recusa.

**HU08: Cancelamento pelo tutor**
Como **tutor**, quero cancelar pelo site os agendamentos dos meus animais, para liberar o horário quando eu não puder ir.

- Dado um agendamento de um animal do tutor que começa daqui a pelo menos 24 horas, quando o tutor cancela, então o cancelamento é feito e nenhum e-mail é enviado.
- Dado um agendamento que começa em menos de 24 horas, quando o tutor tenta cancelar pelo site, então o sistema recusa e orienta a ligar para a recepção.
- Dado um agendamento de um animal de outro tutor, quando o tutor tenta cancelar, então o sistema recusa.

**HU09: Cancelamento pela recepção**
Como **recepcionista**, quero cancelar qualquer agendamento a qualquer momento antes do atendimento, para lidar com imprevistos, como um veterinário doente.

- Dado qualquer agendamento futuro, mesmo que comece logo, quando a recepção cancela, então o cancelamento é feito.
- Dado um cancelamento feito pela recepção, quando ele é concluído, então o tutor recebe um e-mail avisando.

**HU10: Agenda do dia do veterinário**
Como **veterinário**, quero ver a minha agenda do dia, para me organizar.

- Dado um veterinário logado, quando ele abre a agenda do dia, então vê só os próprios atendimentos, em ordem de horário e sem os cancelados.
- Dado a agenda do veterinário, quando ela é exibida, então não mostra telefone nem endereço do tutor.

**HU11: Lembrete de consulta**
Como **tutor**, quero receber um lembrete do agendamento, para não esquecer.

- Dado um agendamento ativo, quando chega o momento definido para o lembrete, então o sistema envia o lembrete ao tutor. O canal e a antecedência ainda precisam ser definidos (veja a seção de dúvidas).
- Dado um agendamento cancelado, quando chegaria o momento do lembrete, então nada é enviado.

## 2. Requisitos não funcionais

- **RNF01, disponibilidade:** o site deve ficar no ar 24 horas por dia, 7 dias por semana, porque muitos tutores agendam de madrugada. A meta de disponibilidade ainda precisa ser definida.
- **RNF02, privacidade e controle de acesso:** os dados de contato dos tutores, como telefone e endereço, só podem ser vistos pela recepção. O veterinário não tem acesso a eles, e cada tutor só acessa os próprios animais e agendamentos. Esses dados pessoais também estão sujeitos à LGPD.
- **RNF03, retenção de dados:** o histórico de cada animal deve ser guardado por pelo menos 5 anos, por causa das vacinas.
- **RNF04, concorrência:** dois agendamentos simultâneos não podem ocupar o mesmo horário. A clínica tem picos de demanda, então essa regra precisa valer mesmo quando dois usuários confirmam ao mesmo tempo.
- **RNF05, autenticação:** cada perfil (tutor, recepção e veterinário) precisa se identificar, porque as permissões são diferentes.
- **RNF06, notificações por e-mail:** o sistema precisa enviar e-mails, no mínimo nos cancelamentos feitos pela recepção.
- **RNF07, fuso horário e calendário:** as regras de 2 horas, 24 horas e 60 dias devem ser calculadas no horário local da clínica.

## 3. Dúvidas para a próxima reunião

**Sobre o que ficou vago**
1. **Emergência:** como funciona o encaixe? Ela pode passar por cima de conflitos, do horário de funcionamento, do limite por animal ou do almoço? Quem registra, e com qual duração? Os outros pacientes são remarcados?
2. **Animais exóticos:** quais veterinários atendem cada espécie? O sistema deve bloquear um agendamento de espécie exótica com quem não atende? O que significa "às vezes"?
3. **Cliente antigo:** o que é o "tratamento diferente"? Prioridade, outros limites, desconto? E como se define quem é cliente antigo?
4. **Lembrete:** por qual canal (e-mail, SMS, WhatsApp)? Com quanta antecedência? Vale também para agendamentos feitos pela recepção?

**Regras a confirmar**
5. O limite de 60 dias vale também para a recepção? A fala sugere que sim ("ninguém marca").
6. A recepção pode agendar um horário que já começou ou já passou, por exemplo para registrar um atendimento feito na hora?
7. O prazo de 24 horas para o tutor cancelar inclui o limite exato (por exemplo, cancelar com exatamente 24h de antecedência)? Vale o mesmo para as 2 horas de antecedência?
8. Os 5 veterinários trabalham em todos os dias e horários de funcionamento? Existem folgas, férias e plantões de sábado com escala definida? Quantos clínicos gerais ficam no sábado?
9. Um retorno precisa ser com o mesmo veterinário da consulta original, ou dentro de algum prazo depois dela?
10. Existe tempo de intervalo entre um atendimento e outro?
11. Feriados funcionam como domingo?

**Escopo e processo**
12. Quem cadastra tutores e animais? O tutor se cadastra sozinho pelo site?
13. O que acontece quando o tutor falta? É preciso registrar presença e falta, e isso tem alguma penalidade?
14. O que compõe o "histórico do animal" que deve ser guardado por 5 anos? São só os agendamentos, ou também vacinas aplicadas e prontuário?
15. O tutor pode remarcar um agendamento, ou precisa cancelar e marcar de novo?
16. O tutor recebe alguma confirmação quando agenda?
17. Um animal pode ter mais de um tutor, por exemplo um casal?
18. O que a Dra. Luiza (como gestora) precisa ver? Relatórios, ou a agenda de todos os veterinários?
19. Qual é o melhor canal para enviar estas dúvidas, já que ela pediu para não usar o WhatsApp? E-mail?
