# **Especificação de Requisitos — ReservaLab**

Com base exclusivamente na entrevista com a Profa. Helena, foram identificadas as seguintes histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Autenticação no sistema**

**Como** professor, monitor, técnico ou coordenadora, **quero** acessar o sistema utilizando meu login da universidade, **para** utilizar a plataforma sem precisar criar outra senha.

**Critérios de aceitação:**

- Dado que o usuário possui um login válido da universidade, quando acessar o sistema e realizar a autenticação, então deverá conseguir entrar no sistema.
- Dado que o usuário informa credenciais inválidas, quando tentar acessar o sistema, então o acesso deverá ser recusado.

## **HU02 — Realizar reserva de laboratório**

**Como** professor, **quero** selecionar um laboratório, uma data, um horário de início e um horário de término, **para** reservar o espaço necessário para minhas atividades acadêmicas.

**Critérios de aceitação:**

- Dado que o professor está autenticado, quando informar um laboratório, uma data e horários válidos, então o sistema deverá registrar a reserva.
- Dado que o professor não informa algum dos dados obrigatórios da reserva, quando tentar confirmá-la, então o sistema deverá recusar a operação.
- Dado que o usuário é um aluno comum, quando tentar realizar uma reserva, então o sistema deverá recusar a operação.

## **HU03 — Respeitar a duração máxima da reserva**

**Como** professor, **quero** realizar reservas com duração máxima de quatro horas, **para** permitir que outros professores também utilizem os laboratórios.

**Critérios de aceitação:**

- Dado que o professor solicita uma reserva com duração de até quatro horas, quando confirmar a solicitação, então o sistema deverá permitir a reserva, desde que as demais regras sejam atendidas.
- Dado que o professor solicita uma reserva com duração superior a quatro horas, quando tentar confirmá-la, então o sistema deverá recusar a reserva.

## **HU04 — Respeitar o prazo mínimo e máximo de antecedência**

**Como** professor, **quero** realizar reservas entre 24 horas e 30 dias de antecedência, **para** garantir tempo de preparação aos técnicos e evitar reservas feitas com antecedência excessiva.

**Critérios de aceitação:**

- Dado que a reserva começa com pelo menos 24 horas de antecedência, quando o professor solicitar a reserva, então o sistema deverá permitir a operação, respeitando as demais regras.
- Dado que a reserva começa com menos de 24 horas de antecedência, quando o professor solicitar a reserva, então o sistema deverá recusá-la.
- Dado que a reserva começa a mais de 30 dias da data e hora do pedido, quando o professor solicitar a reserva, então o sistema deverá recusá-la.
- Dado que a reserva começa dentro do intervalo permitido, quando o professor solicitar a reserva, então o sistema deverá aceitar a antecedência, respeitando as demais regras.

## **HU05 — Impedir conflitos de horário**

**Como** professor, **quero** que o sistema verifique a disponibilidade do laboratório, **para** evitar conflitos com outras reservas.

**Critérios de aceitação:**

- Dado que existe uma reserva ativa para determinado laboratório em um horário, quando outro usuário solicitar uma reserva com horários sobrepostos, então o sistema deverá recusá-la.
- Dado que existe uma reserva que termina às 10h, quando outro usuário solicitar uma reserva que começa às 10h no mesmo laboratório, então o sistema deverá permitir a reserva, desde que as demais regras sejam atendidas.

## **HU06 — Respeitar o horário de funcionamento dos laboratórios**

**Como** professor, **quero** realizar reservas somente dentro do horário de funcionamento dos laboratórios, **para** garantir que as atividades aconteçam durante o período permitido.

**Critérios de aceitação:**

- Dado que a reserva ocorre de segunda a sexta-feira, quando estiver integralmente entre 7h e 22h, então o sistema deverá permitir a solicitação, respeitando as demais regras.
- Dado que a reserva ocorre no sábado, quando estiver integralmente entre 7h e 12h, então o sistema deverá permitir a solicitação, respeitando as demais regras.
- Dado que a reserva ocorre no domingo, quando o usuário tentar confirmá-la, então o sistema deverá recusá-la.
- Dado que a reserva ultrapassa o horário de funcionamento, quando o usuário tentar confirmá-la, então o sistema deverá recusá-la.

## **HU07 — Realizar reservas como monitor**

**Como** monitor, **quero** reservar laboratórios de informática por até duas horas, **para** realizar meus plantões de dúvidas.

**Critérios de aceitação:**

- Dado que o monitor está autenticado, quando solicitar uma reserva em um laboratório de informática por até duas horas, então o sistema deverá permitir a reserva, respeitando as demais regras.
- Dado que o monitor solicita uma reserva em um laboratório que não seja de informática, quando tentar confirmá-la, então o sistema deverá recusar a reserva.
- Dado que o monitor solicita uma reserva com duração superior a duas horas, quando tentar confirmá-la, então o sistema deverá recusá-la.

## **HU08 — Controlar a quantidade de reservas futuras**

**Como** usuário autorizado a reservar, **quero** ter no máximo três reservas futuras simultâneas, **para** evitar bloqueios desnecessários dos laboratórios.

**Critérios de aceitação:**

- Dado que o usuário possui menos de três reservas futuras, quando solicitar uma nova reserva, então o sistema deverá permitir a operação, respeitando as demais regras.
- Dado que o usuário já possui três reservas futuras, quando solicitar outra reserva, então o sistema deverá recusá-la.
- Dado que uma reserva do usuário já começou, quando o sistema atualizar sua situação, então ela não deverá mais contar no limite de reservas futuras.
- Dado que uma reserva do usuário foi cancelada, quando ele solicitar outra reserva, então a vaga deverá estar liberada no limite de três reservas.

## **HU09 — Cancelar uma reserva pelo próprio solicitante**

**Como** professor ou monitor que realizou uma reserva, **quero** cancelar minha reserva até duas horas antes do início, **para** liberar o laboratório caso não precise mais utilizá-lo.

**Critérios de aceitação:**

- Dado que o usuário possui uma reserva e faltam pelo menos duas horas para o início, quando solicitar o cancelamento, então o sistema deverá realizar o cancelamento.
- Dado que faltam menos de duas horas para o início da reserva, quando o solicitante tentar cancelá-la, então o sistema deverá recusar a operação.
- Dado que uma reserva foi cancelada pelo solicitante, quando o cancelamento for concluído, então o técnico responsável pelo laboratório deverá ser avisado.

## **HU10 — Cancelar reservas pela coordenação**

**Como** coordenadora, **quero** cancelar qualquer reserva a qualquer momento, **para** lidar com situações excepcionais, como falta de energia ou problemas nos laboratórios.

**Critérios de aceitação:**

- Dado que a coordenadora está autenticada, quando solicitar o cancelamento de uma reserva, então o sistema deverá permitir o cancelamento independentemente do horário.
- Dado que uma reserva foi cancelada pela coordenação, quando o cancelamento for concluído, então o técnico responsável pelo laboratório deverá ser avisado.

## **HU11 — Consultar reservas por laboratório e dia**

**Como** coordenadora ou técnico responsável, **quero** visualizar as reservas de um laboratório em determinado dia, organizadas por horário, **para** organizar o trabalho e preparar os laboratórios.

**Critérios de aceitação:**

- Dado que o usuário é coordenadora ou técnico, quando consultar um laboratório e uma data, então o sistema deverá apresentar as reservas daquele dia.
- Dado que existem várias reservas para o laboratório no dia consultado, quando a consulta for realizada, então o sistema deverá apresentá-las em ordem cronológica.
- Dado que existem reservas canceladas para o laboratório no dia consultado, quando a consulta for realizada, então o sistema não deverá exibir essas reservas.

## **HU12 — Notificar o técnico sobre cancelamentos**

**Como** técnico responsável por um laboratório, **quero** receber uma notificação sempre que uma reserva do meu laboratório for cancelada, **para** evitar preparar o laboratório desnecessariamente.

**Critérios de aceitação:**

- Dado que existe uma reserva associada a um laboratório, quando ela for cancelada, então o técnico responsável por esse laboratório deverá receber uma notificação.
- Dado que o cancelamento foi realizado pela coordenação, quando for concluído, então o técnico responsável também deverá receber a notificação.

## **HU13 — Notificar sobre problemas nos laboratórios**

**Como** coordenadora ou técnico, **quero** que o sistema avise o pessoal quando ocorrer algum problema em um laboratório, **para** que todos sejam informados sobre a situação.

**Critérios de aceitação:**

- Dado que foi identificado um problema em um laboratório, quando o sistema registrar ou receber essa informação, então deverá avisar o pessoal.
- Dado que existe um problema registrado em determinado laboratório, quando a notificação for enviada, então as pessoas abrangidas pelo aviso deverão ser informadas.

## **HU14 — Consultar histórico anual de utilização**

**Como** coordenadora, **quero** consultar o histórico de utilização dos laboratórios, **para** atender às solicitações da direção e acompanhar o uso dos espaços.

**Critérios de aceitação:**

- Dado que existem reservas registradas no sistema, quando a coordenadora consultar o histórico de utilização, então o sistema deverá disponibilizar os registros correspondentes.
- Dado que uma reserva foi cancelada, quando a coordenadora consultar o histórico, então o registro da reserva deverá permanecer armazenado.
- Dado que uma reserva foi realizada há menos de um ano, quando a coordenadora consultar o histórico, então o registro deverá estar disponível.

## **HU15 — Gerenciar informações dos laboratórios e técnicos responsáveis**

**Como** coordenadora, **quero** que o sistema mantenha os laboratórios e seus respectivos técnicos responsáveis, **para** permitir a organização das reservas e o envio correto das notificações.

**Critérios de aceitação:**

- Dado que existem seis laboratórios cadastrados, quando o professor acessar a funcionalidade de reserva, então deverá conseguir selecionar um dos laboratórios disponíveis.
- Dado que cada laboratório possui um técnico responsável e um e-mail associado, quando uma reserva for cancelada, então o sistema deverá direcionar a notificação ao técnico correspondente.

# **2. Requisitos não funcionais**

Os requisitos não funcionais representam características de qualidade, segurança, desempenho e disponibilidade mencionadas ou identificadas na entrevista.

| ID    | Requisito não funcional        | Descrição                                                                                                               |
| ----- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Autenticação                   | O sistema deve utilizar o login institucional da universidade, sem exigir a criação de uma nova senha.                  |
| RNF02 | Usabilidade                    | O sistema deve apresentar uma interface simples e fácil de utilizar pelos professores e monitores.                      |
| RNF03 | Responsividade                 | O sistema deve funcionar adequadamente em dispositivos móveis, especialmente celulares.                                 |
| RNF04 | Desempenho                     | O sistema deve apresentar respostas rápidas às solicitações dos usuários.                                               |
| RNF05 | Retenção de dados              | O sistema deve manter os registros das reservas por pelo menos um ano.                                                  |
| RNF06 | Integridade dos dados          | O sistema deve manter os registros das reservas, inclusive quando forem canceladas, para permitir consultas históricas. |
| RNF07 | Disponibilidade de informações | As informações das reservas devem estar disponíveis para consulta pela coordenação e pelos técnicos responsáveis.       |

**Observação:** A entrevista não especifica métricas de desempenho, disponibilidade, segurança ou usabilidade. Esses requisitos precisam ser detalhados para que possam ser efetivamente testados.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas abaixo foram identificadas a partir de regras incompletas, exceções mencionadas ou funcionalidades que ainda não foram detalhadas.

## **3.1. Perfis e permissões**

1. Quais são exatamente os perfis de acesso do sistema? Professor, monitor, técnico e coordenadora?
2. Os técnicos poderão apenas consultar reservas ou também poderão realizar outras operações?
3. A coordenadora poderá cadastrar, editar e excluir laboratórios e técnicos?
4. Como será concedido o acesso aos professores e monitores?
5. Alunos comuns terão acesso ao sistema apenas para consulta ou não poderão acessá-lo?

## **3.2. Professores de outros campi**

6. Como será realizada a autorização para professores de outros campi que desejam reservar laboratórios?
7. Quem será responsável por aprovar essas solicitações?
8. Esses professores terão as mesmas regras de duração, antecedência e quantidade máxima de reservas dos professores da instituição?
9. A autorização será concedida individualmente para cada reserva ou poderá ser permanente?

## **3.3. Prioridade das provas**

10. Como funcionará a prioridade das provas em relação às reservas comuns?
11. Uma prova poderá ocupar um laboratório que já esteja reservado por outro professor?
12. Quem poderá solicitar uma reserva com prioridade de prova?
13. Será necessário comprovar que a reserva é destinada a uma prova?
14. Caso duas provas solicitem o mesmo laboratório e horário, qual terá prioridade?
15. O sistema poderá cancelar automaticamente uma reserva comum para dar lugar a uma prova ou a coordenação deverá intervir?

## **3.4. Regras de reserva**

16. O limite de quatro horas para professores também se aplica às reservas destinadas a provas?
17. O limite de duas horas para monitores é o único limite específico ou existem outras restrições?
18. Os horários de funcionamento informados são iguais para todos os laboratórios?
19. Como serão tratados feriados e recessos acadêmicos?
20. Uma reserva pode começar exatamente às 7h ou terminar exatamente às 22h durante a semana e às 12h no sábado?
21. A antecedência mínima de 24 horas e a máxima de 30 dias serão calculadas considerando a data e a hora exatas da solicitação?
22. O sistema deverá permitir reservas recorrentes, como aulas semanais?

## **3.5. Limite de reservas futuras**

23. O limite de três reservas futuras será individual por usuário, independentemente do laboratório?
24. Reservas canceladas e reservas que já começaram deixarão de contar imediatamente no limite?
25. Como será tratado o limite quando uma reserva estiver em andamento, mas ainda não tiver terminado?

## **3.6. Cancelamentos**

26. O cancelamento pelo próprio solicitante poderá ser realizado exatamente duas horas antes do início?
27. A coordenadora poderá cancelar qualquer reserva, inclusive aquelas que já começaram?
28. O sistema deverá exigir uma justificativa para cancelamentos realizados pela coordenação?
29. O solicitante deverá receber uma notificação quando a coordenação cancelar sua reserva?
30. Será possível desfazer um cancelamento realizado por engano?

## **3.7. Notificações e problemas nos laboratórios**

31. As notificações aos técnicos serão enviadas por e-mail, pelo próprio sistema ou pelos dois meios?
32. O técnico receberá notificações apenas sobre cancelamentos ou também sobre novas reservas?
33. Quem será considerado o "pessoal" que deverá receber avisos sobre problemas nos laboratórios?
34. Como os problemas serão registrados no sistema? A coordenadora ou os técnicos poderão cadastrá-los?
35. Quais tipos de problemas deverão gerar notificações?
36. O sistema deverá bloquear automaticamente novas reservas de um laboratório que apresente algum problema?
37. Os usuários que já possuem reservas nesse laboratório deverão ser avisados?

## **3.8. Consultas e histórico**

38. A consulta das reservas deverá permitir filtros adicionais, além do laboratório e da data?
39. Os professores e monitores também poderão consultar suas próprias reservas?
40. O histórico anual deverá incluir reservas canceladas?
41. A coordenadora precisa gerar relatórios ou exportar o histórico para Excel ou PDF?
42. O período mínimo de armazenamento de um ano será contado a partir da data da reserva ou da data do cancelamento?
43. Depois de um ano, os registros poderão ser excluídos ou deverão continuar armazenados?

## **3.9. Desempenho, segurança e acesso**

44. Qual é o tempo máximo aceitável para o sistema responder às operações de reserva e consulta?
45. Existe uma expectativa de disponibilidade do sistema, inclusive fora do horário de funcionamento dos laboratórios?
46. O login institucional será integrado a qual serviço de autenticação da universidade?
47. O sistema deverá manter um registro de auditoria indicando quem criou, cancelou ou alterou cada reserva?
48. Há requisitos específicos de acessibilidade para usuários com deficiência?
49. O sistema deverá funcionar nos principais navegadores utilizados pela universidade?

# **4. Pontos de atenção para a definição do escopo**

Alguns assuntos merecem atenção especial antes do início da implementação:

| Prioridade | Assunto                     | Motivo                                                                                            |
| ---------- | --------------------------- | ------------------------------------------------------------------------------------------------- |
| Alta       | Prioridade das provas       | A cliente destacou sua importância, mas não definiu como será aplicada.                           |
| Alta       | Professores de outros campi | Existe uma exceção de acesso ainda sem regras definidas.                                          |
| Alta       | Conflitos de reservas       | É necessário esclarecer como a prioridade das provas interage com reservas existentes.            |
| Alta       | Notificações de problemas   | Não foram definidos os destinatários, os canais nem o fluxo de registro.                          |
| Média      | Gestão de laboratórios      | Não ficou claro quem poderá cadastrar e alterar informações.                                      |
| Média      | Relatórios históricos       | A necessidade de consultar o histórico foi informada, mas não foram definidos formatos e filtros. |
| Média      | Feriados e recessos         | Não foi especificado se haverá restrições adicionais nesses períodos.                             |
| Média      | Auditoria                   | É importante esclarecer se as alterações e os cancelamentos precisam ser rastreáveis.             |

**Conclusão:** A entrevista fornece uma boa base para definir a primeira versão do ReservaLab. As funcionalidades principais estão relacionadas à autenticação institucional, realização e controle de reservas, cancelamentos, consultas e notificações. Entretanto, as regras de prioridade das provas, as exceções para professores de outros campi e o tratamento de problemas nos laboratórios precisam ser esclarecidos antes da implementação definitiva.
