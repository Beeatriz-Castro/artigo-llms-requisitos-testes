# **Especificação de Requisitos — ReservaLab**

Com base exclusivamente na transcrição da entrevista, foram identificadas as seguintes histórias de usuário, seus critérios de aceitação, requisitos não funcionais e dúvidas para esclarecimento com a cliente.

Os requisitos foram organizados de maneira a separar as funcionalidades explicitamente solicitadas das regras que ainda precisam de detalhamento.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Realizar reserva de laboratório**

**Como professor, quero reservar um laboratório informando a data, o horário de início e o horário de término, para utilizar o espaço em uma atividade acadêmica.**

Critérios de aceitação:

- **Dado** que o professor está autenticado, quando acessar a funcionalidade de reserva, então deverá poder selecionar um laboratório, uma data, um horário de início e um horário de término.
- **Dado** que os dados da reserva são válidos e o laboratório está disponível, quando o professor confirmar a solicitação, então o sistema deverá registrar a reserva.
- **Dado** que os dados da reserva são inválidos, quando o professor tentar confirmá-la, então o sistema deverá recusar a solicitação.

## **HU02 — Restringir a duração das reservas**

**Como coordenadora, quero limitar a duração das reservas a quatro horas, para evitar que uma pessoa ocupe o laboratório durante um período excessivo.**

Critérios de aceitação:

- **Dado** que o professor está realizando uma reserva, quando solicitar um período de até quatro horas, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o professor está realizando uma reserva, quando solicitar um período superior a quatro horas, então o sistema deverá recusar a solicitação.

## **HU03 — Controlar a antecedência das reservas**

**Como coordenadora, quero estabelecer limites mínimo e máximo de antecedência para as reservas, para garantir tempo de preparação e evitar agendamentos muito distantes.**

Critérios de aceitação:

- **Dado** que o usuário está solicitando uma reserva com menos de 24 horas de antecedência, quando tentar confirmá-la, então o sistema deverá recusá-la.
- **Dado** que o usuário está solicitando uma reserva com pelo menos 24 horas e no máximo 30 dias de antecedência, quando tentar confirmá-la, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o usuário está solicitando uma reserva com mais de 30 dias de antecedência, quando tentar confirmá-la, então o sistema deverá recusá-la.

## **HU04 — Verificar disponibilidade do laboratório**

**Como usuário autorizado, quero que o sistema verifique a disponibilidade do laboratório no período solicitado, para evitar conflitos entre reservas.**

Critérios de aceitação:

- **Dado** que já existe uma reserva para determinado laboratório em um período, quando outro usuário solicitar um horário que tenha sobreposição com esse período, então o sistema deverá recusar a nova reserva.
- **Dado** que uma reserva termina exatamente no horário em que outra começa, quando o usuário solicitar a segunda reserva, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.

## **HU05 — Respeitar o horário de funcionamento dos laboratórios**

**Como coordenadora, quero que as reservas respeitem os horários de funcionamento dos laboratórios, para garantir que os espaços sejam utilizados somente nos períodos autorizados.**

Critérios de aceitação:

- **Dado** que a reserva está prevista para ocorrer de segunda a sexta-feira, quando seu período estiver integralmente entre 7h e 22h, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que a reserva está prevista para ocorrer no sábado, quando seu período estiver integralmente entre 7h e 12h, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que a reserva está prevista para ocorrer no domingo, quando o usuário tentar confirmá-la, então o sistema deverá recusá-la.
- **Dado** que qualquer parte do período solicitado estiver fora do horário de funcionamento, quando o usuário tentar confirmar a reserva, então o sistema deverá recusá-la.

## **HU06 — Reservar laboratório como monitor**

**Como monitor, quero reservar laboratórios de informática por até duas horas, para realizar meus plantões de dúvidas.**

Critérios de aceitação:

- **Dado** que o usuário possui o papel de monitor, quando selecionar um laboratório de informática e solicitar um período de até duas horas, então o sistema deverá permitir a reserva, desde que as demais regras sejam atendidas.
- **Dado** que o usuário possui o papel de monitor, quando selecionar um laboratório que não seja de informática, então o sistema deverá recusar a reserva.
- **Dado** que o usuário possui o papel de monitor, quando solicitar uma reserva com duração superior a duas horas, então o sistema deverá recusá-la.

## **HU07 — Controlar a quantidade de reservas futuras**

**Como coordenadora, quero limitar a três o número de reservas futuras simultâneas por pessoa, para evitar que os laboratórios sejam bloqueados por agendamentos excessivos.**

Critérios de aceitação:

- **Dado** que o usuário possui menos de três reservas futuras, quando realizar uma nova reserva, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o usuário já possui três reservas futuras, quando tentar realizar outra reserva, então o sistema deverá recusá-la.
- **Dado** que uma reserva do usuário já começou, quando o usuário solicitar uma nova reserva, então essa reserva iniciada não deverá ser contabilizada no limite de três.
- **Dado** que uma reserva do usuário foi cancelada, quando o usuário solicitar uma nova reserva, então essa reserva cancelada não deverá ser contabilizada no limite de três.

## **HU08 — Cancelar uma reserva pelo solicitante**

**Como usuário que realizou uma reserva, quero poder cancelá-la até duas horas antes do início, para liberar o laboratório caso não precise mais utilizá-lo.**

Critérios de aceitação:

- **Dado** que o usuário é o responsável pela reserva e faltam pelo menos duas horas para seu início, quando solicitar o cancelamento, então o sistema deverá cancelar a reserva.
- **Dado** que o usuário é o responsável pela reserva e faltam menos de duas horas para seu início, quando solicitar o cancelamento, então o sistema deverá recusar a operação.

## **HU09 — Cancelar reservas pela coordenação**

**Como coordenadora, quero cancelar reservas a qualquer momento, para resolver situações excepcionais, como problemas de infraestrutura.**

Critérios de aceitação:

- **Dado** que a coordenadora está autenticada, quando solicitar o cancelamento de uma reserva, independentemente do horário, então o sistema deverá realizar o cancelamento.
- **Dado** que uma reserva foi cancelada pela coordenação, quando o cancelamento for concluído, então o sistema deverá avisar o técnico responsável pelo laboratório.

## **HU10 — Notificar técnicos sobre cancelamentos**

**Como técnico responsável, quero receber uma notificação quando uma reserva do meu laboratório for cancelada, para evitar preparar um laboratório que não será utilizado.**

Critérios de aceitação:

- **Dado** que existe uma reserva associada a um laboratório, quando ela for cancelada, então o técnico responsável por esse laboratório deverá ser avisado.
- **Dado** que uma reserva foi cancelada, quando o sistema enviar a notificação, então deverá utilizar o e-mail cadastrado do técnico responsável.

## **HU11 — Consultar reservas diárias**

**Como coordenadora ou técnico, quero consultar as reservas de um laboratório em determinado dia, organizadas por horário, para planejar e organizar as atividades do laboratório.**

Critérios de aceitação:

- **Dado** que a coordenadora ou um técnico está autenticado, quando selecionar um laboratório e um dia, então o sistema deverá apresentar as reservas daquele laboratório.
- **Dado** que existem reservas para o laboratório no dia selecionado, quando o sistema apresentar os resultados, então deverá organizá-los em ordem cronológica de horário.
- **Dado** que existem reservas canceladas para o dia selecionado, quando o sistema apresentar os resultados, então não deverá exibi-las.

## **HU12 — Notificar problemas nos laboratórios**

**Como usuário do sistema, quero receber avisos quando houver problemas em algum laboratório, para ficar informado sobre situações que possam afetar sua utilização.**

Critérios de aceitação:

- **Dado** que ocorreu um problema em determinado laboratório, quando o sistema registrar ou receber a informação desse problema, então deverá avisar o pessoal.
- **Dado** que existe um aviso relacionado a um laboratório, quando o usuário receber a notificação, então deverá ser informado sobre o problema correspondente.

## **HU13 — Acessar o sistema com credenciais institucionais**

**Como usuário autorizado, quero acessar o sistema utilizando meu login da universidade, para não precisar criar outra senha.**

Critérios de aceitação:

- **Dado** que o usuário possui credenciais válidas da universidade, quando tentar acessar o sistema, então deverá conseguir se autenticar.
- **Dado** que o usuário informa credenciais inválidas, quando tentar acessar o sistema, então o acesso deverá ser recusado.

## **HU14 — Consultar histórico de utilização**

**Como coordenadora, quero consultar o histórico de reservas dos laboratórios, para fornecer à direção informações sobre a utilização dos espaços ao longo do ano.**

Critérios de aceitação:

- **Dado** que existem reservas registradas, quando a coordenadora consultar o histórico, então o sistema deverá apresentar os registros disponíveis.
- **Dado** que uma reserva foi cancelada, quando a coordenadora consultar o histórico, então o registro deverá continuar armazenado.
- **Dado** que uma reserva foi realizada há menos de um ano, quando a coordenadora consultar o histórico, então o sistema deverá manter o registro disponível.

# **2. Requisitos não funcionais**

Os requisitos não funcionais identificados estão relacionados principalmente à usabilidade, desempenho, segurança, compatibilidade e armazenamento.

| ID    | Requisito não funcional | Descrição                                                                                         |
| ----- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| RNF01 | Usabilidade             | O sistema deve oferecer uma interface adequada para utilização por professores e demais usuários. |
| RNF02 | Responsividade          | O sistema deve funcionar adequadamente em dispositivos móveis, especialmente celulares.           |
| RNF03 | Desempenho              | O sistema deve apresentar respostas rápidas às solicitações dos usuários.                         |
| RNF04 | Segurança               | O sistema deve utilizar a autenticação institucional da universidade.                             |
| RNF05 | Compatibilidade         | O sistema deve ser compatível com os dispositivos móveis utilizados pelos professores.            |
| RNF06 | Persistência dos dados  | Os registros de reservas não devem desaparecer após sua realização ou cancelamento.               |
| RNF07 | Retenção de dados       | O sistema deve armazenar o histórico de reservas por pelo menos um ano.                           |

**Observação:** alguns requisitos acima foram derivados de necessidades expressas pela cliente. A entrevista não apresenta métricas específicas para desempenho, disponibilidade, segurança ou compatibilidade. Esses parâmetros precisam ser definidos posteriormente.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas foram agrupadas por assunto para facilitar a validação dos requisitos e evitar interpretações equivocadas durante o desenvolvimento.

## **3.1. Perfis de usuários e permissões**

1. Quais são exatamente os perfis de usuários do sistema? Professor, monitor, coordenadora, técnico e administrador?
2. Os técnicos terão acesso somente às reservas dos laboratórios pelos quais são responsáveis ou poderão consultar todos os laboratórios?
3. A coordenadora poderá consultar e cancelar reservas de todos os laboratórios?
4. Como será identificado que determinado usuário é professor, monitor, técnico ou coordenador?
5. Professores de outros campi poderão utilizar o sistema? Quais critérios determinarão a autorização?
6. No caso dos professores visitantes que ministram minicursos, quem autorizará a reserva e quais regras deverão ser aplicadas?

## **3.2. Reservas e disponibilidade**

7. A duração máxima de quatro horas também se aplica às reservas realizadas por professores para provas?
8. Uma reserva pode começar e terminar em dias diferentes?
9. A antecedência mínima de 24 horas e a máxima de 30 dias devem ser calculadas considerando a hora exata da solicitação?
10. O sistema deve permitir reservas com início ou término exatamente no horário de abertura ou fechamento do laboratório?
11. Caso duas pessoas tentem reservar o mesmo laboratório simultaneamente, como o sistema deverá garantir que apenas uma reserva seja confirmada?
12. A disponibilidade deve considerar somente reservas confirmadas ou também solicitações pendentes?
13. É possível realizar reservas recorrentes, por exemplo, toda segunda-feira durante um semestre?

## **3.3. Prioridade para provas**

14. Como funcionará exatamente a prioridade das reservas destinadas a provas?
15. Uma reserva de prova poderá substituir uma reserva já confirmada por outro professor?
16. Quem poderá identificar uma reserva como prova?
17. Será necessário comprovar que a reserva é destinada a uma prova?
18. Caso uma prova tenha prioridade sobre uma reserva existente, como o responsável pela reserva original será comunicado?
19. Existe algum prazo mínimo para solicitar uma reserva destinada a provas?



Ponto crítico

&#x20;A prioridade das provas foi destacada pela cliente como importante, mas não foi definida operacionalmente. É necessário esclarecer essa regra antes da implementação.



## **3.4. Cancelamentos**

20. Quando a cliente diz que o cancelamento pelo solicitante pode ocorrer até duas horas antes, o limite inclui exatamente o instante em que faltam duas horas?
21. O cancelamento pela coordenação exige justificativa?
22. O usuário que realizou a reserva deve receber uma notificação quando a coordenação cancelar sua reserva?
23. O técnico deve ser notificado imediatamente após qualquer cancelamento?
24. O sistema deve armazenar quem realizou o cancelamento, quando ocorreu e o motivo?

## **3.5. Notificações e problemas nos laboratórios**

25. Quais pessoas compõem o grupo denominado "pessoal" que deve receber avisos sobre problemas nos laboratórios?
26. Como um problema em determinado laboratório será registrado no sistema?
27. Quem terá permissão para registrar problemas?
28. Quais canais de notificação serão utilizados: e-mail, notificações dentro do sistema ou ambos?
29. Quais informações devem constar nos avisos sobre problemas?
30. Um laboratório com problema deverá ficar automaticamente indisponível para novas reservas?
31. Caso existam reservas futuras para um laboratório com problema, os responsáveis deverão ser avisados?

## **3.6. Consultas e histórico**

32. A consulta diária das reservas deverá estar disponível apenas para coordenadora e técnicos ou também para professores?
33. A coordenadora precisa de filtros por laboratório, período, professor ou tipo de atividade?
34. A direção precisa de relatórios anuais em qual formato: PDF, Excel ou consulta diretamente no sistema?
35. O histórico deve incluir reservas canceladas, seus motivos e os responsáveis pelo cancelamento?
36. O período mínimo de armazenamento de um ano deve ser contado a partir da data da reserva ou da data em que ela foi realizada?
37. Existe necessidade de armazenar o histórico por mais de um ano?

## **3.7. Autenticação e requisitos técnicos**

38. Qual serviço de autenticação institucional deverá ser integrado ao sistema?
39. O sistema deverá funcionar nos principais navegadores de celulares e computadores?
40. Existe um tempo máximo aceitável para o carregamento das páginas e confirmação das reservas?
41. Existe uma expectativa de disponibilidade do sistema, inclusive aos finais de semana?
42. Há alguma política institucional de segurança e proteção de dados que deverá ser seguida?

# **4. Resumo da análise**

A entrevista permitiu identificar os principais objetivos do ReservaLab:

- Automatizar o processo de reserva, substituindo e-mails e planilhas.
- Permitir que professores e monitores realizem suas próprias reservas.
- Controlar disponibilidade, duração, antecedência e quantidade de reservas.
- Estabelecer regras específicas para monitores.
- Garantir prioridade para provas, cuja regra ainda precisa ser detalhada.
- Permitir cancelamentos conforme o perfil do usuário.
- Notificar técnicos sobre cancelamentos e comunicar problemas nos laboratórios.
- Permitir consultas diárias para coordenação e técnicos.
- Manter histórico de utilização por pelo menos um ano.
- Utilizar autenticação institucional e oferecer boa experiência em dispositivos móveis.

**Pontos que merecem maior atenção antes do desenvolvimento:**

1. Definição da prioridade das provas.
2. Regras de autorização para professores visitantes.
3. Funcionamento das notificações sobre problemas.
4. Definição dos relatórios e consultas do histórico.
5. Detalhamento dos requisitos de desempenho e segurança.

**Conclusão:** a entrevista fornece uma boa base para a primeira versão dos requisitos funcionais e não funcionais do ReservaLab. Entretanto, algumas regras de negócio ainda estão incompletas e precisam ser validadas com a cliente antes de serem transformadas em funcionalidades definitivas.
