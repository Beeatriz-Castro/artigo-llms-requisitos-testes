# **Especificação de Requisitos — VetAgenda**

Com base exclusivamente nas informações apresentadas na entrevista, seguem as histórias de usuário, os requisitos não funcionais e as dúvidas que deverão ser esclarecidas na próxima reunião com a cliente.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Agendamento pelo tutor**

**Como** tutor cadastrado, **quero** agendar um atendimento pelo site, **para** marcar consultas para meus animais sem depender da recepção.

Critérios de aceitação:

- **Dado** que o tutor esteja cadastrado e autenticado, quando acessar o agendamento, então deverá conseguir selecionar um animal pertencente a ele.
- **Dado** que o tutor tenha selecionado um animal, quando escolher o tipo de atendimento, então deverá poder selecionar consulta, vacina ou retorno.
- **Dado** que o tutor tenha selecionado o tipo de atendimento, quando escolher o veterinário e o horário, então o sistema deverá permitir a confirmação caso todas as regras de agendamento sejam atendidas.
- **Dado** que o animal pertença a outro tutor, quando alguém tentar agendar um atendimento para ele pelo site, então o sistema deverá impedir o agendamento.
- **Dado** que o tutor não esteja autenticado, quando tentar realizar um agendamento, então o sistema deverá impedir a operação.

## **HU02 — Agendamento pela recepção**

**Como** funcionário da recepção, **quero** realizar agendamentos para qualquer animal, **para** atender clientes que entram em contato por telefone ou presencialmente.

Critérios de aceitação:

- **Dado** que a recepção esteja realizando um agendamento, quando selecionar um animal, então o sistema deverá permitir o agendamento independentemente de quem seja seu tutor.
- **Dado** que exista um horário disponível, quando a recepção solicitar um agendamento, então o sistema deverá permitir a marcação sem exigir antecedência mínima de duas horas.
- **Dado** que não exista horário disponível, quando a recepção tentar realizar o agendamento, então o sistema deverá impedir a marcação regular.

## **HU03 — Seleção de veterinário conforme especialidade**

**Como** tutor ou funcionário da recepção, **quero** visualizar os veterinários habilitados para cada tipo de atendimento, **para** garantir que o animal seja atendido pelo profissional adequado.

Critérios de aceitação:

- **Dado** que o atendimento seja uma vacinação, quando forem apresentados os veterinários disponíveis, então somente clínicos gerais poderão ser selecionados.
- **Dado** que o atendimento seja realizado em um sábado, quando forem apresentados os veterinários disponíveis, então somente clínicos gerais poderão ser selecionados.
- **Dado** que o atendimento seja uma consulta ou retorno, quando o usuário selecionar um veterinário, então o sistema deverá respeitar as restrições de especialidade e disponibilidade do profissional.

## **HU04 — Duração dos atendimentos**

**Como** tutor ou funcionário da recepção, **quero** que o sistema determine automaticamente a duração do atendimento, **para** que os horários sejam organizados corretamente.

Critérios de aceitação:

- **Dado** que o atendimento seja uma consulta, quando o sistema calcular sua duração, então deverá considerar 30 minutos.
- **Dado** que o atendimento seja uma vacina, quando o sistema calcular sua duração, então deverá considerar 15 minutos.
- **Dado** que o atendimento seja um retorno, quando o sistema calcular sua duração, então deverá considerar 20 minutos.
- **Dado** que um usuário esteja realizando um agendamento, quando selecionar o atendimento, então não deverá poder escolher ou alterar sua duração.

## **HU05 — Respeito ao horário de funcionamento**

**Como** tutor ou funcionário da recepção, **quero** que os agendamentos respeitem o horário de funcionamento da clínica, **para** evitar marcações fora do expediente.

Critérios de aceitação:

- **Dado** que seja um dia de segunda a sexta-feira, quando um usuário realizar um agendamento, então o atendimento deverá ocorrer entre 8h e 12h ou entre 13h e 18h.
- **Dado** que seja sábado, quando um usuário realizar um agendamento, então o atendimento deverá ocorrer entre 8h e 12h.
- **Dado** que seja domingo, quando um usuário tentar realizar um agendamento, então o sistema deverá impedir a marcação.
- **Dado** que o atendimento não caiba integralmente no período de funcionamento, quando o usuário tentar agendá-lo, então o sistema deverá impedir a marcação.
- **Dado** que o horário escolhido esteja dentro do intervalo de almoço, quando o usuário tentar realizar o agendamento, então o sistema deverá impedir a marcação.

## **HU06 — Antecedência e limite de período para agendamento**

**Como** tutor, **quero** que o sistema controle os limites de antecedência para agendamentos pelo site, **para** que a clínica tenha tempo para se organizar.

Critérios de aceitação:

- **Dado** que o tutor esteja agendando pelo site, quando selecionar um horário com menos de duas horas de antecedência, então o sistema deverá impedir o agendamento.
- **Dado** que o tutor esteja agendando pelo site, quando selecionar um horário com pelo menos duas horas de antecedência, então o sistema poderá permitir o agendamento, desde que as demais regras sejam atendidas.
- **Dado** que qualquer usuário esteja realizando um agendamento, quando selecionar uma data superior a 60 dias contados do momento da marcação, então o sistema deverá impedir o agendamento.
- **Dado** que a recepção esteja realizando um agendamento, quando selecionar um horário disponível no momento, então o sistema deverá permitir a marcação sem aplicar a antecedência mínima de duas horas.

## **HU07 — Agendamento de emergências**

**Como** funcionário da recepção, **quero** registrar atendimentos de emergência sem aguardar a disponibilidade convencional, **para** garantir atendimento aos animais em situações urgentes.

Critérios de aceitação:

- **Dado** que exista uma situação de emergência, quando a recepção solicitar o encaixe do animal, então o sistema deverá permitir o registro da emergência sem exigir a antecedência mínima de duas horas.
- **Dado** que o atendimento seja classificado como emergência, quando o agendamento for realizado, então a regra de disponibilidade convencional não deverá impedir o encaixe.

*Observação: a cliente informou que emergências sempre são encaixadas, mas não detalhou como esse encaixe funciona. Os critérios acima representam apenas essa necessidade geral.*

## **HU08 — Controle de conflitos de horários**

**Como** tutor ou funcionário da recepção, **quero** que o sistema verifique conflitos de horários, **para** evitar agendamentos simultâneos incompatíveis.

Critérios de aceitação:

- **Dado** que um veterinário já tenha um atendimento agendado, quando alguém tentar agendar outro atendimento para o mesmo veterinário em horário sobreposto, então o sistema deverá impedir o novo agendamento.
- **Dado** que um atendimento termine exatamente no horário em que outro começa, quando o usuário realizar o segundo agendamento, então o sistema deverá permitir a marcação.
- **Dado** que um animal já tenha um atendimento agendado em determinado horário, quando alguém tentar agendar outro atendimento para o mesmo animal em horário sobreposto com outro veterinário, então o sistema deverá impedir a marcação.

## **HU09 — Limite de agendamentos por animal**

**Como** funcionário da clínica ou tutor, **quero** que o sistema limite a quantidade de agendamentos futuros por animal, **para** evitar reservas excessivas que não sejam utilizadas.

Critérios de aceitação:

- **Dado** que um animal possua dois agendamentos futuros ativos, quando o tutor ou a recepção tentar realizar um terceiro agendamento, então o sistema deverá impedir a operação.
- **Dado** que um animal possua um agendamento já iniciado, quando for solicitado um novo agendamento, então esse atendimento iniciado não deverá ser considerado no limite de dois agendamentos futuros.
- **Dado** que um agendamento tenha sido cancelado, quando for solicitado um novo agendamento para o mesmo animal, então o agendamento cancelado não deverá ser considerado no limite.
- **Dado** que um animal possua menos de dois agendamentos futuros ativos, quando for solicitado um novo agendamento, então o sistema deverá permitir a operação caso as demais regras sejam atendidas.

## **HU10 — Cancelamento pelo tutor**

**Como** tutor, **quero** cancelar pelo site os agendamentos dos meus animais com pelo menos 24 horas de antecedência, **para** liberar horários que não serão utilizados.

Critérios de aceitação:

- **Dado** que o tutor possua um agendamento para um de seus animais, quando solicitar o cancelamento pelo site com pelo menos 24 horas de antecedência, então o sistema deverá permitir o cancelamento.
- **Dado** que o tutor tente cancelar um agendamento com menos de 24 horas de antecedência, quando solicitar o cancelamento pelo site, então o sistema deverá impedir a operação.
- **Dado** que o tutor tente cancelar um agendamento de um animal que não pertença a ele, quando solicitar o cancelamento pelo site, então o sistema deverá impedir a operação.

## **HU11 — Cancelamento pela recepção**

**Como** funcionário da recepção, **quero** cancelar agendamentos a qualquer momento, **para** manter a agenda atualizada diante de imprevistos.

Critérios de aceitação:

- **Dado** que exista um agendamento ativo, quando a recepção solicitar seu cancelamento, então o sistema deverá permitir a operação mesmo que faltem menos de 24 horas para o atendimento.
- **Dado** que a recepção cancele um agendamento, quando o cancelamento for confirmado, então o sistema deverá enviar um e-mail ao tutor.
- **Dado** que um agendamento seja cancelado pela recepção, quando a agenda do veterinário for consultada, então o agendamento cancelado não deverá aparecer.

## **HU12 — Notificação de cancelamento**

**Como** tutor, **quero** receber um e-mail quando a recepção cancelar um agendamento, **para** ficar informado sobre alterações nos atendimentos dos meus animais.

Critérios de aceitação:

- **Dado** que a recepção tenha cancelado um agendamento, quando o cancelamento for confirmado, então o sistema deverá enviar um e-mail ao tutor.
- **Dado** que o próprio tutor tenha cancelado um agendamento pelo site, quando o cancelamento for confirmado, então o sistema não deverá enviar um e-mail de notificação de cancelamento.

## **HU13 — Consulta à agenda diária**

**Como** veterinário, **quero** visualizar minha agenda diária organizada por horário, **para** acompanhar os atendimentos programados.

Critérios de aceitação:

- **Dado** que o veterinário acesse sua agenda, quando consultar os atendimentos do dia, então o sistema deverá apresentar somente os agendamentos daquele veterinário.
- **Dado** que existam vários atendimentos no dia, quando a agenda for apresentada, então os agendamentos deverão estar ordenados cronologicamente.
- **Dado** que existam agendamentos cancelados, quando o veterinário consultar a agenda, então os cancelados não deverão ser apresentados.

## **HU14 — Atendimento de animais exóticos**

**Como** funcionário da recepção, **quero** identificar os veterinários que atendem animais exóticos, **para** direcionar esses animais aos profissionais adequados.

Critérios de aceitação:

- **Dado** que o animal seja exótico, quando a recepção realizar um agendamento, então deverá ser possível considerar se o veterinário selecionado atende esse tipo de animal.
- **Dado** que um veterinário não atenda determinada espécie exótica, quando for solicitado um agendamento para essa espécie, então o sistema deverá impedir a seleção desse profissional.

## **HU15 — Tratamento diferenciado para clientes antigos**

**Como** cliente antigo, **quero** receber um tratamento diferenciado no sistema, **para** ter as condições especiais oferecidas pela clínica.

Critérios de aceitação:

\- **Dado** que um cliente seja identificado como antigo, quando utilizar o sistema, então deverá ser possível identificá-lo como cliente antigo.

*Observação: a cliente não especificou quais benefícios, condições ou funcionalidades devem caracterizar esse tratamento diferenciado.*

## **HU16 — Consulta aos dados cadastrais dos clientes**

**Como** funcionário da recepção, **quero** consultar os dados cadastrais dos clientes, **para** realizar os atendimentos e agendamentos necessários.

Critérios de aceitação:

- **Dado** que um funcionário da recepção esteja autenticado, quando consultar o cadastro de um cliente, então deverá conseguir visualizar seus dados pessoais, incluindo telefone e endereço.
- **Dado** que um veterinário esteja autenticado, quando acessar o sistema, então não deverá conseguir visualizar telefone e endereço dos clientes.

## **HU17 — Armazenamento do histórico dos animais**

**Como** funcionário da clínica, **quero** que o histórico de cada animal seja armazenado por pelo menos cinco anos, **para** preservar informações importantes, especialmente relacionadas às vacinas.

Critérios de aceitação:

\- **Dado** que exista um histórico de um animal, quando o sistema armazenar essas informações, então deverá mantê-las disponíveis por pelo menos cinco anos.

## **HU18 — Lembrete de consultas**

**Como** tutor, **quero** receber lembretes dos atendimentos agendados para meus animais, **para** não esquecer os compromissos com a clínica.

Critérios de aceitação:

\- **Dado** que exista um agendamento ativo para um animal, quando chegar o momento definido para o envio do lembrete, então o sistema deverá enviar uma notificação ao tutor.

*Observação: o canal e a antecedência do lembrete não foram especificados.*

# **2. Requisitos não funcionais**

Os requisitos não funcionais representam características de qualidade, segurança, disponibilidade e operação do sistema mencionadas pela cliente.

| ID    | Requisito não funcional | Descrição                                                                                                                                          |
| ----- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Disponibilidade         | O site deverá permanecer disponível continuamente, inclusive durante a madrugada, pois os tutores realizam agendamentos fora do horário comercial. |
| RNF02 | Segurança e privacidade | Os dados pessoais dos clientes, incluindo telefone e endereço, deverão ser acessíveis somente à recepção.                                          |
| RNF03 | Controle de acesso      | O sistema deverá diferenciar as permissões de acesso de recepcionistas e veterinários.                                                             |
| RNF04 | Retenção de dados       | O histórico de cada animal deverá ser armazenado por pelo menos cinco anos.                                                                        |
| RNF05 | Notificações            | O sistema deverá oferecer suporte ao envio de e-mails para comunicar cancelamentos realizados pela recepção.                                       |
| RNF06 | Notificações            | O sistema deverá oferecer suporte ao envio de lembretes de consultas aos tutores.                                                                  |

**Observação:** a entrevista não apresentou metas quantitativas de disponibilidade, desempenho, tempo de resposta, capacidade de usuários simultâneos, segurança técnica ou recuperação de falhas. Esses aspectos precisam ser detalhados antes de serem transformados em requisitos verificáveis.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas abaixo foram identificadas a partir de regras incompletas, termos subjetivos ou situações que não foram suficientemente detalhadas durante a entrevista.

## **3.1. Cadastro e autenticação**

1. Como será realizado o cadastro dos tutores no sistema?
2. Quais informações serão obrigatórias no cadastro do tutor?
3. Como será realizado o cadastro dos animais?
4. Como o sistema verificará se determinado animal realmente pertence ao tutor?
5. O tutor poderá cadastrar mais de um animal?
6. Como será realizado o acesso ao site: e-mail e senha, telefone ou outro método?
7. A recepção poderá cadastrar tutores e animais diretamente no sistema?

## **3.2. Veterinários e especialidades**

8. Os cinco veterinários terão seus horários de trabalho cadastrados individualmente?
9. Os três clínicos gerais estarão disponíveis em todos os dias da semana?
10. Todos os clínicos gerais poderão realizar consultas, vacinas e retornos?
11. Dermatologista e ortopedista poderão realizar consultas e retornos normalmente?
12. Existem procedimentos específicos que somente determinados veterinários podem realizar?
13. Como será definida a compatibilidade entre veterinário e animal exótico?
14. Quais veterinários atendem coelhos, papagaios e outras espécies exóticas?
15. A clínica pretende cadastrar novas especialidades ou veterinários futuramente?

## **3.3. Agendamentos e emergências**

16. O limite de 60 dias será contado exatamente a partir do momento da solicitação do agendamento?
17. A regra de antecedência mínima de duas horas será aplicada somente aos tutores pelo site ou também a outros canais de agendamento?
18. Como deverá funcionar o encaixe de emergências?
19. Emergências poderão ser agendadas mesmo quando não houver horário disponível na agenda do veterinário?
20. Quem poderá classificar um atendimento como emergência?
21. O encaixe de emergência poderá gerar sobreposição de horários?
22. Como o sistema deverá identificar e tratar os horários de atendimento que ultrapassem o expediente?
23. A recepção poderá agendar um atendimento para começar imediatamente?
24. O sistema deverá permitir agendamentos para horários anteriores ao momento atual quando forem registrados como emergências?

## **3.4. Limites e conflitos**

25. O limite de dois agendamentos futuros por animal considera todos os tipos de atendimento?
26. Agendamentos de emergência também entram no limite de dois agendamentos?
27. Quando um atendimento estiver em andamento, ele deixará automaticamente de contar como agendamento futuro?
28. Como será determinado que um atendimento começou: pelo horário previsto ou pela confirmação do veterinário?
29. O sistema deverá impedir conflitos mesmo quando os atendimentos forem de tipos diferentes?
30. Caso dois usuários tentem reservar simultaneamente o mesmo horário, como deverá ser garantida a reserva de apenas um atendimento?

## **3.5. Cancelamentos**

31. O cancelamento pelo tutor poderá ser realizado exatamente 24 horas antes do atendimento?
32. Como o tutor deverá proceder quando quiser cancelar um atendimento com menos de 24 horas de antecedência?
33. A recepção poderá cancelar qualquer agendamento independentemente do tutor que o realizou?
34. O sistema deverá registrar o motivo do cancelamento?
35. O tutor deverá receber e-mail também quando a recepção alterar ou remarcar um agendamento, ou somente quando cancelar?
36. O que deverá acontecer se o envio do e-mail de cancelamento falhar?

## **3.6. Agenda dos veterinários**

37. O veterinário poderá visualizar somente sua agenda diária ou também consultar datas futuras?
38. O veterinário poderá visualizar informações sobre o animal, como nome, espécie e histórico?
39. A agenda deverá apresentar o tipo de atendimento e o horário de término?
40. Os veterinários poderão alterar o status dos atendimentos, indicando que foram iniciados ou concluídos?
41. A recepção terá acesso à agenda completa de todos os veterinários?

## **3.7. Clientes antigos**

42. O que caracteriza um cliente antigo?
43. Quais benefícios ou condições especiais deverão ser oferecidos a esses clientes?
44. Quem será responsável por identificar e classificar um cliente como antigo?
45. O tratamento diferenciado envolverá descontos, prioridade nos agendamentos ou outras condições?

## **3.8. Histórico dos animais**

46. Quais informações deverão compor o histórico de cada animal?
47. O histórico deverá registrar consultas, vacinas, retornos, diagnósticos e procedimentos?
48. Quem poderá consultar e atualizar o histórico dos animais?
49. O prazo de cinco anos será contado a partir da criação de cada registro ou do último atendimento do animal?
50. Após cinco anos, os registros poderão ser excluídos ou deverão continuar armazenados?

## **3.9. Lembretes e notificações**

51. Por qual canal os lembretes serão enviados: e-mail, SMS, WhatsApp ou outro?
52. Com quantas horas ou dias de antecedência o lembrete deverá ser enviado?
53. O tutor poderá escolher se deseja receber lembretes?
54. O sistema deverá enviar mais de um lembrete para o mesmo atendimento?
55. Os lembretes deverão ser cancelados automaticamente quando o agendamento for cancelado?
56. O sistema deverá registrar se o lembrete foi enviado ou se houve falha no envio?

## **3.10. Disponibilidade, desempenho e segurança**

57. Qual percentual de disponibilidade a clínica espera para o site?
58. Existe um tempo máximo aceitável para carregar as páginas e confirmar um agendamento?
59. Quantos tutores poderão acessar o sistema simultaneamente?
60. O sistema deverá possuir mecanismos de recuperação de dados em caso de falhas?
61. Será necessário realizar backups automáticos? Com qual frequência?
62. Como serão protegidos os dados pessoais dos tutores e as informações dos animais?
63. A clínica deseja algum mecanismo de auditoria para registrar quem realizou, alterou ou cancelou cada agendamento?

# **4. Considerações finais**

A entrevista permitiu identificar os principais objetivos do VetAgenda e estabelecer uma primeira versão dos requisitos funcionais e não funcionais.

Os principais processos identificados são:

1. Cadastro e identificação de tutores e animais.
2. Agendamento pelo site e pela recepção.
3. Verificação de disponibilidade e compatibilidade dos veterinários.
4. Controle de horários, antecedência e quantidade de agendamentos.
5. Registro e tratamento de emergências.
6. Cancelamento e notificação dos tutores.
7. Consulta à agenda diária dos veterinários.
8. Armazenamento do histórico dos animais.
9. Envio de lembretes aos tutores.

**Pontos prioritários para validação com a cliente:**

- Regras de encaixe para emergências, pois ainda não foram definidas operacionalmente.
- Tratamento diferenciado para clientes antigos, pois não há definição dos benefícios.
- Atendimento de animais exóticos, pois falta especificar a compatibilidade entre espécies e veterinários.
- Lembretes de consultas, pois faltam canal e antecedência de envio.
- Critérios de disponibilidade e segurança, que precisam de metas mensuráveis.

Também é importante destacar que a entrevista não especificou funcionalidades de pagamento, prontuário médico detalhado ou relatórios gerenciais. Portanto, esses itens não foram incluídos como requisitos do sistema.

A próxima reunião deverá priorizar essas dúvidas para evitar interpretações equivocadas durante o desenvolvimento e a validação do VetAgenda.
