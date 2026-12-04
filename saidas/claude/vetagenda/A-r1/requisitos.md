# VetAgenda: análise de requisitos (1ª versão)

## 1. Histórias de usuário

**HU01. Agendamento pelo tutor**
Como **tutor**, quero agendar pelo site um atendimento para um dos meus animais, escolhendo o veterinário, o tipo (consulta, vacina ou retorno) e o horário, para não depender de telefone ou WhatsApp.

- Dado que estou logado e tenho animais cadastrados, quando inicio um agendamento, então só posso escolher entre os meus animais.
- Dado um horário livre, com o veterinário trabalhando e pelo menos 2 horas de antecedência, quando confirmo, então o agendamento é criado.
- Dado um horário que começa em menos de 2 horas, quando tento agendar pelo site, então o sistema recusa e informa o motivo.
- Dado um horário a mais de 60 dias do momento atual, quando tento agendar, então o sistema recusa.

**HU02. Agendamento pela recepção**
Como **recepcionista**, quero agendar atendimentos para qualquer animal, para atender quem liga ou vem ao balcão.

- Dado qualquer animal cadastrado, quando agendo em um horário livre e dentro do expediente, então o agendamento é criado, mesmo que comece em menos de 2 horas.
- Dado um horário que já passou, quando tento agendar, então o sistema recusa.
- Dado um horário a mais de 60 dias, quando tento agendar, então o sistema recusa.

**HU03. Duração definida pelo tipo**
Como **clínica**, quero que a duração seja definida pelo tipo de atendimento, para que a agenda seja realista.

- Dado um agendamento de consulta, quando ele é criado, então dura 30 minutos.
- Dado um agendamento de vacina, quando ele é criado, então dura 15 minutos.
- Dado um agendamento de retorno, quando ele é criado, então dura 20 minutos.
- Dado qualquer agendamento, quando o tutor ou a recepção o cria, então nenhum dos dois pode alterar a duração.

**HU04. Respeito ao horário de funcionamento**
Como **clínica**, quero que os atendimentos caibam inteiros no expediente, para não invadir o almoço nem o fechamento.

- Dado um dia de segunda a sexta, quando se agenda, então o atendimento precisa estar todo entre 8h e 12h ou entre 13h e 18h.
- Dado um sábado, quando se agenda, então o atendimento precisa estar todo entre 8h e 12h.
- Dado um domingo, quando se tenta agendar, então o sistema recusa.
- Dada uma consulta às 11h45 em dia útil, quando se tenta agendar, então o sistema recusa, porque ela terminaria às 12h15.

**HU05. Regras por especialidade**
Como **clínica**, quero que cada veterinário receba só os atendimentos compatíveis com a sua especialidade e escala, para evitar marcações inválidas.

- Dada uma vacina, quando se escolhe um especialista (dermatologista ou ortopedista), então o sistema recusa: vacina só com clínico geral.
- Dado um sábado, quando se escolhe o dermatologista ou o ortopedista, então o sistema recusa.

**HU06. Sem conflito de horário**
Como **clínica**, quero impedir sobreposição de horários, para que ninguém seja marcado em duplicidade.

- Dado que o veterinário tem um atendimento das 9h30 às 10h, quando se tenta marcar com ele às 9h45, então o sistema recusa.
- Dado que o veterinário tem um atendimento que termina às 10h, quando se marca outro com início às 10h, então o sistema aceita.
- Dado que um animal já tem um atendimento das 9h às 9h30, quando se tenta marcar o mesmo animal com outro veterinário às 9h15, então o sistema recusa.
- Dado um agendamento cancelado, quando se verifica conflito, então ele não bloqueia o horário.

**HU07. Limite de agendamentos por animal**
Como **clínica**, quero limitar cada animal a 2 agendamentos futuros, para reduzir faltas.

- Dado um animal com 2 agendamentos futuros ativos, quando o tutor ou a recepção tenta marcar um terceiro, então o sistema recusa.
- Dado que um desses agendamentos já começou ou foi cancelado, quando se tenta marcar outro, então o sistema aceita.

**HU08. Cancelamento pelo tutor**
Como **tutor**, quero cancelar pelo site os agendamentos dos meus animais, para liberar o horário quando não puder ir.

- Dado um agendamento do meu animal que começa em 24 horas ou mais, quando cancelo, então ele fica cancelado e nenhum e-mail é enviado.
- Dado um agendamento que começa em menos de 24 horas, quando tento cancelar pelo site, então o sistema recusa e orienta a ligar para a recepção.
- Dado um agendamento de animal de outro tutor, quando tento cancelar, então o sistema não permite.

**HU09. Cancelamento pela recepção**
Como **recepcionista**, quero cancelar qualquer agendamento a qualquer momento, para lidar com imprevistos como um veterinário doente.

- Dado qualquer agendamento futuro, quando a recepção cancela, mesmo em cima da hora, então ele fica cancelado.
- Dado um cancelamento feito pela recepção, quando ele é concluído, então o tutor recebe um e-mail avisando.

**HU10. Agenda do dia do veterinário**
Como **veterinário**, quero ver a minha agenda do dia em ordem de horário, para organizar meus atendimentos.

- Dado que sou veterinário, quando abro a agenda do dia, então vejo apenas os meus atendimentos, ordenados por horário de início.
- Dados agendamentos cancelados, quando a agenda é exibida, então eles não aparecem.
- Dado um atendimento na lista, quando o vejo, então não aparecem telefone nem endereço do tutor.

**HU11. Lembrete ao tutor**
Como **tutor**, quero receber um lembrete antes do atendimento, para não esquecer.

- Dado um agendamento ativo, quando chega o momento definido para o lembrete, então o tutor é avisado.
- Dado um agendamento cancelado, quando chegaria o momento do lembrete, então nenhum lembrete é enviado.

*O canal e a antecedência do lembrete ficam pendentes (ver dúvidas).*

## 2. Requisitos não funcionais

1. **Disponibilidade:** o site precisa ficar no ar 24 horas por dia, 7 dias por semana, porque muitos tutores marcam de madrugada.
2. **Privacidade e controle de acesso:** telefone, endereço e demais dados de contato dos clientes só podem ser vistos pela recepção. Veterinários não têm acesso a eles, e cada tutor vê apenas os próprios animais e agendamentos. Por envolver dados pessoais, é preciso seguir a LGPD.
3. **Retenção de dados:** o histórico de cada animal, incluindo as vacinas, deve ser guardado por pelo menos 5 anos.
4. **Autenticação:** tutores, recepcionistas e veterinários precisam se identificar, para que as regras de permissão funcionem.
5. **Notificação por e-mail:** o sistema precisa ter um canal de e-mail confiável para avisar sobre cancelamentos (e possivelmente lembretes).
6. **Consistência:** o sistema deve impedir que dois agendamentos sejam confirmados no mesmo horário quando houver pedidos simultâneos.
7. **Fuso horário:** todas as regras de antecedência (2 horas, 24 horas, 60 dias) devem usar o horário local da clínica.

## 3. Dúvidas para a próxima reunião

1. **Emergência:** como o sistema trata uma emergência? Ela pode passar por cima das regras de conflito, expediente, antecedência e limite por animal? Quem registra, só a recepção? Os outros agendamentos são remarcados?
2. **Animais exóticos:** quais veterinários atendem quais espécies? Essa restrição deve impedir o agendamento ou só servir de aviso?
3. **"Cliente antigo tem que ter um tratamento diferente":** o que isso significa na prática (prioridade, desconto, menos restrições, outro limite)? E o que define um cliente antigo?
4. **Lembrete:** por qual canal (e-mail, SMS) e com quanta antecedência? Mais de um lembrete?
5. **Cadastro:** quem cadastra tutores e animais? O tutor pode se cadastrar sozinho pelo site? Quais dados são obrigatórios?
6. **Histórico do animal:** o que entra no histórico (só agendamentos, ou também vacinas aplicadas, diagnósticos, prontuário)? O veterinário registra algo no sistema?
7. **Retorno:** um retorno precisa estar ligado a uma consulta anterior? Tem que ser com o mesmo veterinário ou dentro de um prazo?
8. **Escala dos veterinários:** todos trabalham o expediente inteiro de segunda a sexta? Os três clínicos ficam de plantão todo sábado, ou há rodízio? Como registrar férias e folgas?
9. **"Já começou":** um agendamento deixa de contar no limite de 2 quando o horário de início passa, ou só quando o atendimento é registrado como iniciado? É preciso registrar faltas (não comparecimento)?
10. **Remarcação:** o tutor pode remarcar pelo site, ou só cancelar e marcar de novo?
11. **Cancelamento pelo veterinário:** o veterinário pode cancelar ou bloquear horários na própria agenda, ou isso é sempre feito pela recepção?
12. **Outros perfis:** a Dra. Luiza precisa de uma visão de gestão (todas as agendas, relatórios)? Os veterinários podem ver a agenda de outros dias ou só a do dia?
13. **Recepção:** confirmar se a recepção também pode marcar horários de sábado com especialistas em casos excepcionais, ou se a regra vale sem exceção.
14. **Lista de espera:** quando não houver horário, deve haver lista de espera ou notificação quando uma vaga abrir?
15. **Feriados:** a clínica abre em feriados? Como cadastrá-los?
16. **Canal de contato com a cliente:** como prefere receber as dúvidas, já que o WhatsApp está lotado (e-mail, reunião presencial)?
