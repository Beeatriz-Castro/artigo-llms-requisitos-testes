# **Especificação de Requisitos — ReservaLab**

Com base exclusivamente nas informações fornecidas pela professora Helena durante a entrevista, segue uma primeira versão da especificação de requisitos do sistema ReservaLab.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Autenticação de usuários**

**Como** professor, monitor, técnico ou coordenador, **quero** acessar o sistema utilizando meu login institucional, **para** utilizar a plataforma sem precisar criar uma nova senha.

**Critérios de aceitação:**

- **Dado** que o usuário possui um login válido da universidade, quando tentar acessar o sistema, então deverá conseguir entrar utilizando suas credenciais institucionais.
- **Dado** que o usuário informa credenciais inválidas, quando tentar acessar o sistema, então o acesso deverá ser recusado.

## **HU02 — Realizar reserva de laboratório**

**Como** professor, **quero** selecionar um laboratório, uma data, um horário de início e um horário de término, **para** reservar um espaço para minhas atividades acadêmicas.

**Critérios de aceitação:**

- **Dado** que o professor está autenticado, quando informar laboratório, data e horários válidos, então o sistema deverá permitir a solicitação da reserva, desde que todas as regras sejam atendidas.
- **Dado** que o professor informa uma duração superior a quatro horas, quando tentar reservar, então o sistema deverá recusar a solicitação.
- **Dado** que o professor solicita uma reserva com menos de 24 horas de antecedência, quando tentar confirmar, então o sistema deverá recusar a solicitação.
- **Dado** que o professor solicita uma reserva com mais de 30 dias de antecedência, quando tentar confirmar, então o sistema deverá recusar a solicitação.
- **Dado** que o professor informa uma data ou horário fora do funcionamento do laboratório, quando tentar reservar, então o sistema deverá recusar a solicitação.

## **HU03 — Consultar disponibilidade de laboratórios**

**Como** professor, **quero** consultar a disponibilidade dos laboratórios, **para** escolher um horário em que o espaço esteja livre.

**Critérios de aceitação:**

- **Dado** que existem reservas cadastradas para determinado laboratório, quando o professor consultar sua disponibilidade, então o sistema deverá apresentar os horários ocupados e disponíveis.
- **Dado** que existe uma reserva em determinado horário, quando outro usuário tentar reservar o mesmo laboratório em um período conflitante, então o sistema deverá recusar a solicitação.
- **Dado** que uma reserva termina às 10h, quando outro usuário solicitar uma reserva para começar às 10h, então o sistema deverá permitir a solicitação, desde que não existam outros impedimentos.

## **HU04 — Realizar reserva como monitor**

**Como** monitor, **quero** reservar laboratórios de informática por até duas horas, **para** realizar meus plantões de dúvidas.

**Critérios de aceitação:**

- **Dado** que o usuário está autenticado como monitor, quando solicitar uma reserva em um laboratório de informática por até duas horas, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o monitor tenta reservar um laboratório que não seja de informática, quando enviar a solicitação, então o sistema deverá recusá-la.
- **Dado** que o monitor solicita uma reserva superior a duas horas, quando tentar confirmá-la, então o sistema deverá recusar a solicitação.

## **HU05 — Controlar quantidade de reservas por usuário**

**Como** usuário autorizado a reservar, **quero** ter um limite de três reservas futuras simultâneas, **para** evitar o bloqueio desnecessário dos laboratórios.

**Critérios de aceitação:**

- **Dado** que o usuário possui menos de três reservas futuras ativas, quando solicitar outra reserva, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o usuário já possui três reservas futuras ativas, quando tentar realizar uma quarta reserva, então o sistema deverá recusá-la.
- **Dado** que uma reserva do usuário já começou ou foi cancelada, quando ele solicitar uma nova reserva, então essa reserva não deverá mais contar no limite de três reservas futuras.

## **HU06 — Cancelar reserva pelo solicitante**

**Como** professor ou monitor que realizou uma reserva, **quero** cancelar minha reserva até duas horas antes do início, **para** liberar o laboratório caso não precise mais utilizá-lo.

**Critérios de aceitação:**

- **Dado** que o usuário possui uma reserva e faltam pelo menos duas horas para seu início, quando solicitar o cancelamento, então o sistema deverá permitir o cancelamento.
- **Dado** que faltam menos de duas horas para o início da reserva, quando o solicitante tentar cancelá-la, então o sistema deverá recusar o cancelamento.
- **Dado** que uma reserva foi cancelada, quando o cancelamento for efetivado, então o técnico responsável pelo laboratório deverá ser avisado.

## **HU07 — Cancelar reserva pela coordenação**

**Como** coordenadora, **quero** cancelar qualquer reserva a qualquer momento, **para** lidar com situações excepcionais, como problemas de infraestrutura ou falta de energia.

**Critérios de aceitação:**

- **Dado** que a coordenadora está autenticada, quando solicitar o cancelamento de uma reserva, independentemente do horário, então o sistema deverá permitir o cancelamento.
- **Dado** que a coordenação cancela uma reserva, quando o cancelamento for efetivado, então o técnico responsável pelo laboratório deverá ser avisado.

## **HU08 — Acompanhar reservas dos laboratórios**

**Como** coordenadora, **quero** consultar as reservas de cada laboratório por dia e em ordem cronológica, **para** acompanhar a utilização dos espaços.

**Critérios de aceitação:**

- **Dado** que existem reservas cadastradas para determinado laboratório e dia, quando a coordenadora consultar a agenda, então o sistema deverá apresentar as reservas daquele dia em ordem de horário.
- **Dado** que existem reservas canceladas, quando a coordenadora consultar a agenda, então essas reservas não deverão aparecer.

## **HU09 — Consultar agenda diária do laboratório**

**Como** técnico responsável por um laboratório, **quero** consultar as reservas do meu laboratório por dia e em ordem de horário, **para** organizar a preparação dos equipamentos e do espaço.

**Critérios de aceitação:**

- **Dado** que existem reservas cadastradas para o laboratório sob minha responsabilidade, quando consultar a agenda de determinado dia, então o sistema deverá apresentar as reservas em ordem cronológica.
- **Dado** que existem reservas canceladas, quando consultar a agenda, então essas reservas não deverão aparecer.

## **HU10 — Receber notificações de cancelamento**

**Como** técnico responsável por um laboratório, **quero** receber um aviso sempre que uma reserva do meu laboratório for cancelada, **para** evitar preparar o espaço desnecessariamente.

**Critérios de aceitação:**

\- **Dado** que uma reserva do laboratório foi cancelada, quando o cancelamento for efetivado, então o técnico responsável deverá receber uma notificação por e-mail.

## **HU11 — Comunicar problemas nos laboratórios**

**Como** coordenadora ou técnico, **quero** comunicar problemas relacionados aos laboratórios, **para** que as pessoas envolvidas sejam avisadas.

**Critérios de aceitação:**

\- **Dado** que existe um problema em determinado laboratório, quando o problema for registrado ou comunicado pelo sistema, então o sistema deverá avisar o pessoal envolvido.

*Observação: a entrevista não esclarece quem registra o problema, quem recebe o aviso nem como esse procedimento acontece.*

## **HU12 — Consultar histórico de utilização**

**Como** coordenadora, **quero** consultar o histórico de reservas dos laboratórios, **para** fornecer à direção informações sobre a utilização dos espaços durante o ano.

**Critérios de aceitação:**

- **Dado** que existem reservas realizadas no sistema, quando a coordenadora consultar o histórico, então o sistema deverá disponibilizar os registros de utilização.
- **Dado** que uma reserva foi cancelada, quando a coordenadora consultar o histórico, então o registro deverá continuar armazenado.
- **Dado** que uma reserva foi realizada há menos de um ano, quando a coordenadora consultar o histórico, então seus dados deverão continuar disponíveis.

## **HU13 — Gerenciar reservas de professores externos**

**Como** coordenadora, **quero** avaliar solicitações de reserva de professores de outros campi caso a caso, **para** permitir a realização de minicursos quando necessário.

**Critérios de aceitação:**

\- **Dado** que um professor de outro campus necessita de um laboratório para um minicurso, quando solicitar autorização, então a solicitação deverá poder ser avaliada pela coordenação.

*Observação: o processo de solicitação, aprovação e efetivação dessas reservas precisa ser detalhado com a cliente.*

# **2. Requisitos não funcionais**

Os requisitos não funcionais são apresentados com base nas características de qualidade e restrições mencionadas durante a entrevista.

| ID    | Categoria                   | Requisito não funcional                                                                                                                            |
| ----- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Segurança / Autenticação    | O sistema deverá utilizar o mecanismo de autenticação institucional da universidade.                                                               |
| RNF02 | Usabilidade                 | O sistema deverá oferecer uma interface adequada para utilização em dispositivos móveis.                                                           |
| RNF03 | Desempenho                  | O sistema deverá apresentar respostas rápidas às operações dos usuários.                                                                           |
| RNF04 | Disponibilidade operacional | O sistema deverá considerar os horários de funcionamento dos laboratórios: segunda a sexta, das 7h às 22h; sábado, das 7h às 12h; domingo fechado. |
| RNF05 | Armazenamento / Retenção    | O sistema deverá manter os registros de reservas por pelo menos um ano.                                                                            |
| RNF06 | Comunicação                 | O sistema deverá utilizar o e-mail dos técnicos responsáveis para enviar notificações de cancelamento.                                             |

**Observação:** o horário de funcionamento também estabelece uma regra funcional para a realização de reservas. Foi incluído aqui como restrição operacional, mas pode ser especificado também entre os requisitos funcionais.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas abaixo precisam ser esclarecidas antes da definição completa dos requisitos e do desenvolvimento.

## **3.1. Perfis e permissões**

1. Como será realizado o cadastro ou reconhecimento dos perfis de professor, monitor, técnico e coordenador?
2. Como será concedido o acesso dos professores de outros campi?
3. Professores de outros campi poderão realizar reservas diretamente ou precisarão de aprovação da coordenação?
4. Os técnicos poderão visualizar apenas o laboratório pelo qual são responsáveis ou todos os laboratórios?
5. A coordenação terá permissão para editar reservas ou somente acompanhar e cancelar?

## **3.2. Reservas e regras de horário**

6. O limite de quatro horas para professores também se aplica a professores de outros campi?
7. A duração máxima de duas horas dos monitores é obrigatória mesmo quando o laboratório fica disponível por mais tempo?
8. Uma reserva pode começar e terminar exatamente nos limites de funcionamento do laboratório, por exemplo, das 7h às 22h?
9. Como devem ser tratadas reservas que atravessam a meia-noite?
10. A antecedência mínima de 24 horas e máxima de 30 dias deve considerar os minutos e segundos exatos do momento da solicitação?
11. Uma reserva pode ser realizada para qualquer dia dentro dos 30 dias, inclusive feriados?
12. Existe algum intervalo obrigatório entre reservas para limpeza, organização ou preparação do laboratório?

## **3.3. Prioridade para provas**

13. Como funciona a prioridade das reservas destinadas a provas?
14. Uma prova poderá substituir uma reserva que já foi confirmada?
15. Quem poderá solicitar que uma reserva tenha prioridade de prova?
16. A prioridade deverá ser concedida automaticamente ou dependerá de autorização da coordenação?
17. O usuário cuja reserva for afetada deverá receber uma notificação?
18. Caso duas provas sejam solicitadas para o mesmo laboratório e horário, qual deverá ser o critério de decisão?

*Este é um dos pontos mais importantes a esclarecer, pois a cliente afirmou que provas têm prioridade, mas não definiu como essa regra deve funcionar.*

## **3.4. Limite de reservas por usuário**

19. O limite de três reservas futuras considera todos os laboratórios juntos ou cada laboratório separadamente?
20. Reservas canceladas deixam de contar imediatamente no limite?
21. Reservas que já começaram deixam de contar mesmo que ainda estejam em andamento?
22. Reservas realizadas pela coordenação em nome de terceiros também entram no limite do usuário?

## **3.5. Cancelamentos e notificações**

23. O cancelamento pelo solicitante pode ser realizado exatamente duas horas antes do início da reserva?
24. Como o sistema deverá tratar uma tentativa de cancelamento feita após o início da reserva?
25. A coordenação deverá informar um motivo ao cancelar uma reserva?
26. O técnico deverá receber somente um e-mail ou também uma notificação dentro do sistema?
27. O solicitante deverá receber uma confirmação quando sua reserva for cancelada pela coordenação?

## **3.6. Comunicação de problemas**

28. Quem poderá registrar problemas nos laboratórios: técnicos, coordenadora ou ambos?
29. Quem são as pessoas que deverão receber os avisos sobre problemas?
30. O aviso será enviado por e-mail ou aparecerá apenas no sistema?
31. Quando um laboratório apresentar problemas, ele deverá ficar automaticamente indisponível para novas reservas?
32. O que acontecerá com as reservas que já estiverem confirmadas para um laboratório que apresentar problemas?

## **3.7. Histórico e relatórios**

33. O histórico deverá armazenar também as reservas canceladas, identificando quem realizou o cancelamento?
34. A coordenadora precisa consultar o histórico de todos os laboratórios em conjunto?
35. A direção precisa receber relatórios em PDF, planilhas ou apenas visualizar as informações no sistema?
36. O período mínimo de armazenamento de um ano é contado a partir da realização da reserva ou do seu cancelamento?
37. Existe necessidade de manter o histórico por mais de um ano?

## **3.8. Laboratórios e administração**

38. Quem será responsável por cadastrar os seis laboratórios no sistema?
39. Os laboratórios possuem horários de funcionamento diferentes em feriados ou períodos de férias?
40. Como será feita a atualização dos técnicos responsáveis e de seus respectivos e-mails?
41. Existe necessidade de cadastrar características de cada laboratório, como capacidade de alunos, equipamentos e recursos disponíveis?

## **3.9. Desempenho e usabilidade**

42. Qual é o tempo máximo aceitável para o sistema responder às operações?
43. O sistema deverá funcionar também em computadores e tablets?
44. Existe alguma preferência de acessibilidade ou padrão visual institucional?
45. O sistema deverá enviar confirmação de reserva por e-mail ao solicitante?

# **4. Resumo dos principais pontos da entrevista**

**Regras de negócio identificadas**

| Regra | Definição                                                                              |
| ----- | -------------------------------------------------------------------------------------- |
| RN01  | Reserva de professor: máximo de 4 horas.                                               |
| RN02  | Antecedência mínima: 24 horas.                                                         |
| RN03  | Antecedência máxima: 30 dias.                                                          |
| RN04  | Não permitir conflitos de horários no mesmo laboratório.                               |
| RN05  | Reservas consecutivas são permitidas quando uma termina exatamente no início da outra. |
| RN06  | Provas possuem prioridade, ainda sem procedimento definido.                            |
| RN07  | Segunda a sexta: 7h às 22h.                                                            |
| RN08  | Sábado: 7h às 12h.                                                                     |
| RN09  | Domingo: fechado.                                                                      |
| RN10  | Monitores só reservam laboratórios de informática, por até 2 horas.                    |
| RN11  | Cada usuário pode ter até 3 reservas futuras simultâneas.                              |
| RN12  | Solicitante pode cancelar até 2 horas antes do início.                                 |
| RN13  | Coordenação pode cancelar a qualquer momento.                                          |
| RN14  | Todo cancelamento deve avisar o técnico responsável.                                   |
| RN15  | Reservas canceladas não aparecem na agenda diária.                                     |
| RN16  | Histórico deve ser mantido por pelo menos 1 ano.                                       |

As regras foram identificadas a partir da entrevista; não representam decisões adicionais sobre os pontos ainda indefinidos.

**Pontos que merecem maior atenção antes do desenvolvimento:**

1. Definição da prioridade de provas.
2. Processo de autorização para professores de outros campi.
3. Funcionamento da comunicação de problemas e bloqueio de laboratórios.
4. Detalhamento das permissões de cada perfil.
5. Definição dos relatórios e das informações do histórico.

**Conclusão:** a entrevista fornece uma boa base para a primeira versão do ReservaLab. As histórias de usuário representam as principais funcionalidades identificadas, enquanto os requisitos não funcionais registram as restrições de autenticação, desempenho, usabilidade e armazenamento. As dúvidas levantadas deverão ser discutidas com a cliente para evitar decisões equivocadas durante a implementação.
