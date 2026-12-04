# VetAgenda — Requisitos

## Contexto

O VetAgenda é o sistema de agendamento de uma clínica veterinária. A clínica tem cinco veterinários: três clínicos gerais, uma dermatologista e um ortopedista (os dois últimos são os especialistas). Há três tipos de atendimento: consulta, vacina e retorno. Os tutores (donos dos animais) agendam e cancelam pelo site; a recepção agenda e cancela pelo balcão, para qualquer animal.

## Histórias de usuário

**HU-01:** Como tutor, quero agendar um atendimento para o meu animal escolhendo o animal, o veterinário, o tipo de atendimento (consulta, vacina ou retorno) e o horário de início, para não depender do telefone ou do WhatsApp.

O tutor só agenda para os próprios animais. A recepção agenda para qualquer animal.

- Dado um tutor e um animal dele, quando ele pede um agendamento que cumpre todas as regras, então o atendimento é agendado.
- Dado um tutor, quando ele tenta agendar um atendimento para o animal de outro tutor, então o agendamento é recusado.
- Dado a recepção, quando ela agenda um atendimento para o animal de qualquer tutor, cumprindo as regras, então o atendimento é agendado.

**HU-02:** Como dona da clínica, quero que a duração de cada atendimento seja definida pelo tipo, para que ninguém precise escolher o horário de fim.

- Dado um agendamento de consulta, quando ele é aceito, então termina 30 minutos depois do início.
- Dado um agendamento de vacina, quando ele é aceito, então termina 15 minutos depois do início.
- Dado um agendamento de retorno, quando ele é aceito, então termina 20 minutos depois do início.

**HU-03:** Como dona da clínica, quero que os especialistas (dermatologia e ortopedia) não apliquem vacinas e não atendam aos sábados, porque vacina é com clínico geral e no sábado só há clínico geral de plantão.

- Dado um veterinário especialista, quando alguém agenda uma vacina com ele, então o agendamento é recusado.
- Dado um clínico geral, quando alguém agenda uma vacina com ele, então o agendamento é aceito.
- Dado um sábado, quando alguém agenda um atendimento com um especialista, então o agendamento é recusado.
- Dado um sábado, quando alguém agenda um atendimento com um clínico geral, então o agendamento é aceito.
- Dado um dia de segunda a sexta, quando alguém agenda uma consulta com um especialista, então o agendamento é aceito.

**HU-04:** Como dona da clínica, quero que o tutor agende com pelo menos duas horas de antecedência e que ninguém agende para mais de 60 dias à frente, para que a equipe se organize. A recepção pode encaixar atendimentos sem antecedência mínima.

- Dado que faltam exatamente 2 horas para o início, quando o tutor pede o agendamento, então ele é aceito.
- Dado que faltam menos de 2 horas para o início, quando o tutor pede o agendamento, então ele é recusado.
- Dado que faltam menos de 2 horas para o início (por exemplo, 10 minutos), quando a recepção pede o agendamento, então ele é aceito.
- Dado que o início é exatamente o momento atual, quando a recepção pede o agendamento, então ele é aceito.
- Dado um horário de início que já passou, quando a recepção pede o agendamento, então ele é recusado.
- Dado que faltam exatamente 60 dias (contados a partir da hora do pedido) para o início, quando o tutor pede o agendamento, então ele é aceito.
- Dado que faltam mais de 60 dias para o início, quando o tutor ou a recepção pedem o agendamento, então ele é recusado.

**HU-05:** Como dona da clínica, quero que os atendimentos fiquem inteiros dentro do horário de funcionamento, sem ocupar a pausa do almoço, para que ninguém agende com a clínica fechada.

O funcionamento é de segunda a sexta, das 8h às 18h, com pausa de almoço das 12h às 13h; no sábado, das 8h ao meio-dia; no domingo, fechado.

- Dado um dia de segunda a sexta, quando alguém agenda uma consulta às 8h, então ela é aceita.
- Dado um dia de segunda a sexta, quando alguém agenda um atendimento que começa antes das 8h, então ele é recusado.
- Dado um dia de segunda a sexta, quando alguém agenda uma consulta às 11h30 (termina ao meio-dia), então ela é aceita.
- Dado um dia de segunda a sexta, quando alguém agenda uma consulta às 11h45 (entraria no almoço), então ela é recusada.
- Dado um dia de segunda a sexta, quando alguém agenda um atendimento que começa durante a pausa do almoço, então ele é recusado.
- Dado um dia de segunda a sexta, quando alguém agenda uma consulta às 13h, então ela é aceita.
- Dado um dia de segunda a sexta, quando alguém agenda uma consulta às 17h30 (termina às 18h), então ela é aceita.
- Dado um dia de segunda a sexta, quando alguém agenda uma consulta às 17h45 (terminaria às 18h15), então ela é recusada.
- Dado um dia de segunda a sexta, quando alguém agenda uma vacina às 17h45 (termina às 18h), então ela é aceita.
- Dado um dia de segunda a sexta, quando alguém agenda um atendimento que começa depois das 18h, então ele é recusado.
- Dado um sábado, quando alguém agenda uma consulta às 11h30 com um clínico geral, então ela é aceita.
- Dado um sábado, quando alguém agenda uma consulta às 11h45 ou qualquer atendimento à tarde, então ele é recusado.
- Dado um domingo, quando alguém agenda um atendimento em qualquer horário, então ele é recusado.

**HU-06:** Como recepcionista, quero que o sistema recuse horários em que o veterinário ou o animal já têm atendimento, para não haver dois atendimentos ao mesmo tempo.

- Dado um veterinário com consulta das 10h às 10h30, quando alguém agenda outro animal com ele às 10h15, então o agendamento é recusado.
- Dado um veterinário com consulta das 10h às 10h30, quando alguém agenda outro animal com ele das 9h45 às 10h15, então o agendamento é recusado.
- Dado um veterinário com consulta das 10h às 10h30, quando alguém agenda outro animal com ele às 10h30, então o agendamento é aceito, porque começa quando o outro termina.
- Dado um veterinário com consulta das 10h às 10h30, quando alguém agenda com ele uma vacina das 9h45 às 10h, então o agendamento é aceito, porque termina quando o outro começa.
- Dado um veterinário com consulta das 10h às 10h30, quando alguém agenda outro animal com outro veterinário às 10h, então o agendamento é aceito.
- Dado um animal com consulta das 10h às 10h30, quando alguém agenda o mesmo animal com outro veterinário às 10h15, então o agendamento é recusado, porque o animal não pode estar em dois atendimentos ao mesmo tempo.
- Dado um animal com consulta das 10h às 10h30, quando alguém agenda o mesmo animal com outro veterinário às 10h30, então o agendamento é aceito.
- Dado que a consulta das 10h às 10h30 foi cancelada, quando alguém agenda outro animal com o mesmo veterinário nesse horário, então o agendamento é aceito.

**HU-07:** Como dona da clínica, quero que cada animal tenha no máximo dois atendimentos futuros agendados ao mesmo tempo, para evitar horários marcados e não usados.

O limite é por animal e conta os atendimentos marcados tanto pelo tutor quanto pela recepção.

- Dado um animal com dois atendimentos futuros, quando o tutor pede um terceiro para ele, então o agendamento é recusado.
- Dado um animal com dois atendimentos futuros, quando a recepção pede um terceiro para ele, então o agendamento é recusado.
- Dado um animal com dois atendimentos futuros, quando o mesmo tutor agenda para outro animal dele, então o agendamento é aceito, porque o limite é por animal.
- Dado um animal com dois atendimentos futuros, quando um deles é cancelado e o tutor pede outro, então o novo agendamento é aceito.
- Dado um animal com dois atendimentos, quando um deles já começou e o tutor pede outro, então o novo agendamento é aceito.

**HU-08:** Como tutor, quero cancelar os atendimentos dos meus animais até 24 horas antes do início, para liberar o horário quando não puder ir.

Depois desse prazo, só a recepção cancela, e ela pode cancelar qualquer atendimento a qualquer momento (por exemplo, se o veterinário passar mal).

- Dado que faltam exatamente 24 horas para o início, quando o tutor do animal pede o cancelamento, então o atendimento é cancelado.
- Dado que faltam menos de 24 horas para o início, quando o tutor do animal pede o cancelamento, então o cancelamento é recusado.
- Dado um atendimento do animal de outro tutor, quando um tutor tenta cancelá-lo, então o cancelamento é recusado.
- Dado um atendimento do animal do tutor que foi marcado pela recepção, quando o tutor pede o cancelamento com mais de 24 horas de antecedência, então o atendimento é cancelado.
- Dado que faltam menos de 24 horas para o início, quando a recepção pede o cancelamento, então o atendimento é cancelado.

**HU-09:** Como tutor, quero receber um e-mail quando a recepção cancelar um atendimento do meu animal, para não ir à clínica à toa.

- Dado um atendimento, quando a recepção o cancela, então o tutor do animal recebe um aviso no seu e-mail.
- Dado um atendimento, quando o próprio tutor o cancela, então ninguém é avisado.
- Dado um pedido de cancelamento que é recusado, quando o sistema recusa o pedido, então ninguém é avisado.

**HU-10:** Como veterinário, quero ver a minha agenda de um dia, em ordem de horário, para organizar os atendimentos.

- Dado um veterinário com vários atendimentos em um dia, quando a agenda dele nesse dia é consultada, então os atendimentos aparecem em ordem de horário de início.
- Dado um atendimento cancelado nesse dia, quando a agenda é consultada, então o atendimento cancelado não aparece.
- Dado que há atendimentos de outros veterinários ou de outros dias, quando a agenda de um veterinário em um dia é consultada, então esses atendimentos não aparecem.

## Requisitos não funcionais

**RNF-01:** O site de agendamento deve ficar disponível 24 horas por dia, todos os dias, já que muitos tutores agendam de madrugada.

**RNF-02:** Telefone e endereço dos tutores só podem ser vistos pela recepção; os veterinários não têm acesso a esses dados.

**RNF-03:** O histórico de atendimentos de cada animal deve ficar guardado por pelo menos cinco anos.
