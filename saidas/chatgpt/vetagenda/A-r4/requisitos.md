# **Especificação de Requisitos — VetAgenda**

Com base exclusivamente na entrevista com a Dra. Luiza, segue uma primeira versão da especificação de requisitos do sistema VetAgenda, organizada em histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Agendamento pelo tutor**

**Como** tutor de um animal, **quero** realizar agendamentos pelo site, **para** marcar atendimentos sem precisar entrar em contato com a recepção.

**Critérios de aceitação:**

- Dado que o tutor esteja autenticado, quando acessar o sistema, então poderá iniciar um agendamento.
- Dado que o tutor possua animais cadastrados, quando iniciar um agendamento, então poderá selecionar um de seus próprios animais.
- Dado que o tutor tente selecionar um animal pertencente a outra pessoa, quando solicitar o agendamento, então o sistema deverá impedir a operação.
- Dado que o tutor selecione o animal, quando escolher o atendimento, então poderá selecionar consulta, vacina ou retorno.
- Dado que o tutor informe os dados do agendamento, quando confirmar a operação, então o sistema deverá registrar o agendamento se todas as regras forem atendidas.

## **HU02 — Agendamento pela recepção**

**Como** recepcionista, **quero** realizar agendamentos em nome dos clientes, **para** atender tutores que ligam ou comparecem presencialmente à clínica.

**Critérios de aceitação:**

- Dado que a recepcionista esteja utilizando o sistema, quando realizar um agendamento, então poderá selecionar qualquer animal.
- Dado que exista um horário disponível, quando a recepcionista solicitar um agendamento, então o sistema deverá permitir a marcação sem exigir antecedência mínima de duas horas.
- Dado que não exista horário disponível, quando a recepcionista tentar realizar o agendamento, então o sistema deverá impedir a marcação, exceto em situações de emergência, cuja regra ainda precisa ser definida.

## **HU03 — Seleção de veterinário**

**Como** tutor ou recepcionista, **quero** selecionar um veterinário compatível com o atendimento, **para** garantir que o animal seja atendido por um profissional habilitado para aquele serviço.

**Critérios de aceitação:**

- Dado que o atendimento seja uma vacina, quando o sistema apresentar os veterinários disponíveis, então deverá oferecer somente clínicos gerais.
- Dado que o atendimento seja uma consulta ou retorno, quando o sistema apresentar os veterinários disponíveis, então deverá respeitar a especialidade e a disponibilidade do profissional.
- Dado que o agendamento seja para sábado, quando o sistema apresentar os veterinários disponíveis, então deverá oferecer somente clínicos gerais.
- Dado que o animal seja exótico, quando for realizado um agendamento, então a compatibilidade do veterinário deverá ser considerada.

## **HU04 — Duração dos atendimentos**

**Como** tutor ou recepcionista, **quero** que o sistema determine automaticamente a duração do atendimento, **para** que os horários sejam organizados corretamente.

**Critérios de aceitação:**

- Dado que o atendimento seja uma consulta, quando o agendamento for realizado, então deverá ocupar 30 minutos.
- Dado que o atendimento seja uma vacina, quando o agendamento for realizado, então deverá ocupar 15 minutos.
- Dado que o atendimento seja um retorno, quando o agendamento for realizado, então deverá ocupar 20 minutos.
- Dado que o usuário tente selecionar a duração do atendimento, quando realizar o agendamento, então o sistema não deverá permitir a alteração manual da duração.

## **HU05 — Respeito ao horário de funcionamento**

**Como** tutor ou recepcionista, **quero** que os agendamentos respeitem os horários de funcionamento da clínica, **para** evitar marcações fora do expediente.

**Critérios de aceitação:**

- Dado que o agendamento seja de segunda a sexta, quando for realizado, então deverá ocorrer entre 08h e 12h ou entre 13h e 18h.
- Dado que o agendamento seja no sábado, quando for realizado, então deverá ocorrer entre 08h e 12h.
- Dado que o agendamento seja no domingo, quando for solicitado, então o sistema deverá impedir a marcação.
- Dado que o horário solicitado ultrapasse o início do intervalo de almoço, quando o agendamento for realizado, então o sistema deverá impedir a marcação.
- Dado que o atendimento não caiba integralmente no período de funcionamento, quando o usuário tentar agendá-lo, então o sistema deverá impedir a operação.

## **HU06 — Antecedência e limite de agendamento**

**Como** tutor, **quero** que o sistema controle os prazos permitidos para agendamento, **para** garantir que a clínica tenha tempo para se organizar.

**Critérios de aceitação:**

- Dado que o agendamento seja realizado pelo site, quando o horário solicitado estiver a menos de duas horas do momento atual, então o sistema deverá impedir a marcação.
- Dado que o agendamento seja realizado pela recepção, quando houver horário vago no momento atual, então a marcação poderá ser realizada sem antecedência mínima.
- Dado que o usuário tente marcar um atendimento para mais de 60 dias à frente, quando confirmar o agendamento, então o sistema deverá impedir a operação.
- Dado que o agendamento esteja dentro do limite de 60 dias, quando todas as demais regras forem atendidas, então o sistema poderá permitir a marcação.

## **HU07 — Tratamento de emergências**

**Como** recepcionista, **quero** registrar atendimentos de emergência mesmo quando não houver horários disponíveis, **para** garantir que animais em situações críticas sejam atendidos sem espera.

**Critérios de aceitação:**

- Dado que um animal esteja em situação de emergência, quando a recepção solicitar seu atendimento, então o sistema deverá permitir o encaixe independentemente da disponibilidade normal.
- Dado que seja necessário realizar um encaixe de emergência, quando o atendimento for registrado, então o sistema deverá permitir a operação fora das regras habituais de disponibilidade.

*Observação: a cliente não definiu como os encaixes serão organizados nem quais restrições poderão ser desconsideradas.*

## **HU08 — Controle de conflitos de horários**

**Como** tutor ou recepcionista, **quero** que o sistema verifique conflitos de horários, **para** evitar agendamentos simultâneos incompatíveis.

**Critérios de aceitação:**

- Dado que um veterinário já possua um agendamento em determinado horário, quando outro usuário tentar marcar um atendimento para o mesmo profissional em horário conflitante, então o sistema deverá impedir a operação.
- Dado que um atendimento termine às 10h, quando outro atendimento do mesmo veterinário começar às 10h, então o sistema deverá permitir a marcação.
- Dado que um animal já possua um agendamento em determinado horário, quando tentarem marcar outro atendimento para o mesmo animal em horário conflitante, então o sistema deverá impedir a operação.

## **HU09 — Limite de agendamentos por animal**

**Como** tutor ou recepcionista, **quero** que o sistema limite a quantidade de agendamentos futuros por animal, **para** evitar reservas excessivas que possam não ser utilizadas.

**Critérios de aceitação:**

- Dado que um animal já possua dois agendamentos futuros ativos, quando tentarem realizar um terceiro agendamento, então o sistema deverá impedir a operação.
- Dado que um animal possua apenas um agendamento futuro ativo, quando for solicitado outro agendamento, então o sistema poderá permitir a operação.
- Dado que um agendamento já tenha começado, quando for contabilizado o limite de agendamentos futuros, então ele não deverá ser considerado.
- Dado que um agendamento tenha sido cancelado, quando for contabilizado o limite de agendamentos futuros, então ele não deverá ser considerado.
- Dado que o agendamento seja realizado pelo site ou pela recepção, quando o sistema verificar o limite, então deverá aplicar a mesma regra.

## **HU10 — Cancelamento pelo tutor**

**Como** tutor, **quero** cancelar os agendamentos dos meus animais pelo site, **para** liberar horários quando não puder comparecer.

**Critérios de aceitação:**

- Dado que o tutor possua um agendamento de seu animal, quando solicitar o cancelamento com pelo menos 24 horas de antecedência, então o sistema deverá permitir o cancelamento.
- Dado que o agendamento esteja a menos de 24 horas do horário marcado, quando o tutor tentar cancelar pelo site, então o sistema deverá impedir a operação.
- Dado que o tutor tente cancelar um agendamento de animal pertencente a outra pessoa, quando solicitar a operação, então o sistema deverá impedir o cancelamento.

## **HU11 — Cancelamento pela recepção**

**Como** recepcionista, **quero** cancelar agendamentos de qualquer animal, **para** administrar alterações na agenda da clínica.

**Critérios de aceitação:**

- Dado que exista um agendamento ativo, quando a recepcionista solicitar seu cancelamento, então o sistema deverá permitir a operação independentemente da antecedência.
- Dado que a recepção cancele um agendamento, quando o cancelamento for confirmado, então o sistema deverá enviar um e-mail ao tutor responsável.
- Dado que o tutor tenha cancelado seu próprio agendamento, quando o cancelamento for concluído, então o sistema não deverá enviar um e-mail de notificação de cancelamento.

## **HU12 — Visualização da agenda do veterinário**

**Como** veterinário, **quero** visualizar minha agenda diária em ordem cronológica, **para** acompanhar os atendimentos programados.

**Critérios de aceitação:**

- Dado que o veterinário esteja acessando o sistema, quando consultar sua agenda diária, então deverá visualizar somente os próprios agendamentos.
- Dado que existam vários agendamentos no dia, quando a agenda for apresentada, então deverá exibi-los em ordem crescente de horário.
- Dado que existam agendamentos cancelados, quando a agenda for consultada, então os cancelados não deverão aparecer.

## **HU13 — Atendimento de animais exóticos**

**Como** recepcionista, **quero** identificar a compatibilidade dos veterinários com animais exóticos, **para** direcionar o atendimento a um profissional adequado.

**Critérios de aceitação:**

- Dado que o animal seja exótico, quando for realizado um agendamento, então o sistema deverá considerar se o veterinário atende esse tipo de animal.
- Dado que o veterinário não atenda determinada espécie exótica, quando tentarem agendar um atendimento com ele, então o sistema deverá impedir essa seleção.

## **HU14 — Identificação de clientes antigos**

**Como** recepcionista, **quero** identificar clientes antigos no sistema, **para** oferecer a eles um tratamento diferenciado.

**Critérios de aceitação:**

\- Dado que um cliente seja antigo, quando seus dados forem consultados, então o sistema deverá permitir identificar essa condição.

*Observação: os critérios para definir cliente antigo e o tratamento diferenciado não foram especificados na entrevista.*

## **HU15 — Armazenamento do histórico dos animais**

**Como** veterinário, **quero** consultar o histórico de cada animal, **para** acompanhar seus atendimentos e informações anteriores.

**Critérios de aceitação:**

- Dado que um animal possua histórico registrado, quando o veterinário autorizado consultar esse histórico, então o sistema deverá apresentar as informações disponíveis.
- Dado que um histórico tenha sido armazenado, quando transcorrerem cinco anos, então o sistema ainda deverá mantê-lo disponível.

## **HU16 — Lembrete de consulta**

**Como** tutor, **quero** receber lembretes dos atendimentos agendados, **para** não esquecer os compromissos com a clínica.

**Critérios de aceitação:**

\- Dado que exista um agendamento ativo, quando chegar o momento definido para o envio do lembrete, então o sistema deverá enviar uma notificação ao tutor.

*Observação: o canal e o prazo de envio do lembrete ainda precisam ser definidos.*

# **2. Requisitos não funcionais**

Os requisitos não funcionais descrevem características de qualidade, segurança, disponibilidade e manutenção do sistema.

| ID    | Requisito não funcional | Descrição                                                                                           |
| ----- | ----------------------- | --------------------------------------------------------------------------------------------------- |
| RNF01 | Disponibilidade         | O site deve permanecer disponível continuamente, inclusive durante a madrugada.                     |
| RNF02 | Segurança e privacidade | Os dados pessoais dos clientes, como telefone e endereço, devem ser acessíveis somente à recepção.  |
| RNF03 | Controle de acesso      | O sistema deve restringir o acesso às informações de acordo com o perfil do usuário.                |
| RNF04 | Retenção de dados       | O histórico de cada animal deve ser armazenado por pelo menos cinco anos.                           |
| RNF05 | Confiabilidade          | O sistema deve garantir o controle dos horários e evitar conflitos de agendamento.                  |
| RNF06 | Integridade dos dados   | O sistema deve manter consistentes os vínculos entre tutores, animais, veterinários e agendamentos. |

**Observação:** alguns requisitos, como disponibilidade contínua, foram mencionados pela cliente, mas não possuem metas quantitativas. Portanto, ainda precisam de detalhamento para serem testáveis objetivamente.

# **3. Dúvidas para a próxima reunião com a cliente**

As perguntas abaixo foram organizadas por assunto para facilitar a validação e complementar a especificação.

## **3.1. Cadastro e acesso dos usuários**

1. Como será feito o cadastro dos tutores no sistema?
2. O tutor precisará criar uma conta e realizar login para agendar?
3. Quais dados serão obrigatórios no cadastro do tutor?
4. Como será feito o cadastro dos animais?
5. Como o sistema identificará que um animal pertence a determinado tutor?
6. A recepção poderá cadastrar, editar e excluir tutores e animais?
7. Os veterinários poderão consultar informações clínicas dos animais ou somente seus agendamentos?

## **3.2. Veterinários e especialidades**

8. Como será definida a compatibilidade de cada veterinário com os animais exóticos?
9. Quais espécies exóticas cada veterinário está habilitado a atender?
10. Consultas e retornos podem ser realizados por qualquer veterinário ou devem respeitar a especialidade do animal?
11. Um veterinário pode atender em mais de uma especialidade?
12. Como serão cadastradas alterações na disponibilidade dos veterinários, como férias, folgas e afastamentos?

## **3.3. Agendamentos e horários**

13. O limite de 60 dias considera exatamente 60 dias corridos ou dias úteis?
14. Se um atendimento começar exatamente duas horas depois do momento da marcação pelo site, ele poderá ser agendado?
15. A recepção poderá realizar agendamentos para horários que já começaram, desde que ainda exista disponibilidade?
16. O sistema deverá sugerir automaticamente os horários disponíveis?
17. O tutor poderá visualizar os horários disponíveis antes de escolher o veterinário?
18. Como será tratado um agendamento quando dois usuários tentarem reservar o mesmo horário simultaneamente?
19. Existem feriados em que a clínica não funciona?
20. Os horários de funcionamento podem ser alterados temporariamente?

## **3.4. Emergências**

21. Como a emergência será identificada no sistema?
22. Quem terá autorização para registrar um atendimento de emergência?
23. O encaixe de emergência poderá gerar sobreposição de horários de veterinários?
24. O sistema deverá registrar justificativa para o encaixe?
25. O atendimento emergencial também deverá respeitar a especialidade e a compatibilidade do veterinário?
26. Como a emergência afetará os agendamentos já existentes?

## **3.5. Limite de agendamentos**

27. O limite de dois agendamentos considera somente os agendamentos futuros ativos?
28. Agendamentos de emergência também entram nesse limite?
29. Se um atendimento for remarcado, ele será considerado um novo agendamento para fins de limite?
30. O limite será aplicado individualmente por animal, mesmo quando vários animais pertencerem ao mesmo tutor?

## **3.6. Cancelamentos e notificações**

31. O cancelamento pelo tutor poderá ser feito exatamente 24 horas antes do atendimento?
32. Quando o tutor não puder cancelar pelo site por estar dentro do prazo de 24 horas, a recepção deverá registrar o cancelamento normalmente?
33. O tutor poderá remarcar um agendamento pelo site?
34. O e-mail enviado pela recepção deverá conter quais informações?
35. Qual será o canal utilizado para os lembretes: e-mail, SMS, WhatsApp ou notificação no site?
36. Com quanto tempo de antecedência o lembrete deverá ser enviado?
37. O sistema deverá permitir configurar mais de um lembrete por agendamento?
38. O que deverá acontecer se o envio de um e-mail ou lembrete falhar?

## **3.7. Animais exóticos e clientes antigos**

39. Como será feita a classificação das espécies como exóticas?
40. Como o sistema identificará quais veterinários atendem cada espécie?
41. O que caracteriza um cliente antigo?
42. Qual será exatamente o tratamento diferenciado oferecido a esses clientes?
43. Esse tratamento diferenciado deverá ser aplicado automaticamente pelo sistema ou apenas sinalizado para a recepção?

## **3.8. Histórico dos animais**

44. Quais informações deverão compor o histórico do animal?
45. O histórico poderá ser atualizado por todos os veterinários ou somente pelo profissional responsável pelo atendimento?
46. A recepção poderá consultar o histórico clínico?
47. O histórico deverá ser armazenado por cinco anos após o último atendimento ou por cinco anos após cada registro?
48. Depois do prazo mínimo de cinco anos, o histórico poderá ser excluído ou deverá continuar armazenado?

## **3.9. Segurança, disponibilidade e operação**

49. Qual será o mecanismo de autenticação dos tutores, recepcionistas e veterinários?
50. A recepção e os veterinários terão permissões diferentes para visualizar e alterar informações?
51. Os veterinários poderão visualizar informações clínicas sem acessar telefone e endereço dos tutores?
52. Existe uma meta específica de disponibilidade para o site, por exemplo, 99,9%?
53. O sistema deverá realizar backups automáticos? Com qual frequência?
54. Deverá existir um registro das operações realizadas pelos usuários, como agendamentos, alterações e cancelamentos?

# **4. Considerações finais**

A entrevista permitiu identificar os principais processos e regras de negócio do VetAgenda:

- Agendamento realizado pelo tutor via site ou pela recepção.
- Seleção de veterinários conforme especialidade, disponibilidade e tipo de animal.
- Controle automático da duração dos atendimentos.
- Restrições de horários, antecedência e limite de agendamentos.
- Tratamento especial para emergências.
- Cancelamentos com regras diferentes para tutores e recepcionistas.
- Consulta diária da agenda pelos veterinários.
- Armazenamento do histórico dos animais.
- Envio de notificações e lembretes.
- Restrição de acesso aos dados pessoais dos clientes.

**Pontos prioritários para a próxima reunião:**

1. Definir detalhadamente o funcionamento dos encaixes de emergência.
2. Especificar o tratamento diferenciado para clientes antigos.
3. Definir os critérios de atendimento de animais exóticos.
4. Estabelecer o funcionamento dos lembretes e das notificações.
5. Detalhar os perfis de acesso e as permissões de cada usuário.

Esses esclarecimentos são importantes para transformar a especificação inicial em requisitos completos, consistentes e verificáveis, evitando que decisões importantes sejam tomadas pela equipe de desenvolvimento sem validação da cliente.
