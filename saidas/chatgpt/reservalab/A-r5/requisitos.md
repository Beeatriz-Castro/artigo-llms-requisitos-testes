# **Especificação de Requisitos — ReservaLab**

Com base exclusivamente nas informações apresentadas na entrevista, segue uma primeira versão da especificação de requisitos do sistema ReservaLab.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Consultar laboratórios disponíveis**

**Como** professor ou monitor, **quero** consultar os laboratórios disponíveis, **para** escolher aquele que atende à minha necessidade.

Critérios de aceitação:

- **Dado** que o usuário esteja autenticado, **quando** acessar a consulta de laboratórios, **então** o sistema deve apresentar os seis laboratórios cadastrados.
- **Dado** que existam diferentes tipos de laboratório, **quando** o usuário consultar a lista, **então** o sistema deve identificar os laboratórios de informática, química, física e eletrônica.

## **HU02 — Realizar reserva de laboratório**

**Como** professor, **quero** reservar um laboratório informando a data, o horário de início e o horário de término, **para** utilizá-lo em uma atividade acadêmica.

Critérios de aceitação:

- **Dado** que o professor esteja autenticado e existam horários disponíveis, **quando** solicitar uma reserva com informações válidas, **então** o sistema deve registrar a reserva.
- **Dado** que o professor informe um período superior a quatro horas, **quando** tentar realizar a reserva, **então** o sistema deve recusar a solicitação.
- **Dado** que o professor solicite uma reserva com menos de 24 horas de antecedência, **quando** tentar confirmar a solicitação, **então** o sistema deve recusá-la.
- **Dado** que o professor solicite uma reserva com mais de 30 dias de antecedência, **quando** tentar confirmar a solicitação, **então** o sistema deve recusá-la.
- **Dado** que o horário solicitado esteja ocupado por outra reserva, **quando** o professor tentar reservar o mesmo período, **então** o sistema deve recusar a solicitação.
- **Dado** que uma reserva termine às 10h e outra seja solicitada para começar às 10h, **quando** a segunda reserva for solicitada, **então** o sistema deve permitir a reserva, desde que as demais regras sejam atendidas.

## **HU03 — Respeitar o horário de funcionamento dos laboratórios**

**Como** professor ou monitor, **quero** realizar reservas somente dentro do horário de funcionamento dos laboratórios, **para** garantir que o espaço esteja disponível durante o período permitido.

Critérios de aceitação:

- **Dado** que seja um dia de segunda a sexta-feira, **quando** o usuário solicitar uma reserva entre 7h e 22h, **então** o sistema deve permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que seja sábado, **quando** o usuário solicitar uma reserva entre 7h e 12h, **então** o sistema deve permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que seja domingo, **quando** o usuário tentar reservar um laboratório, **então** o sistema deve recusar a solicitação.
- **Dado** que o período solicitado ultrapasse o horário de funcionamento, **quando** o usuário tentar realizar a reserva, **então** o sistema deve recusar a solicitação.

## **HU04 — Reservar laboratório como monitor**

**Como** monitor, **quero** reservar laboratórios de informática por até duas horas, **para** realizar meus plantões de dúvidas.

Critérios de aceitação:

- **Dado** que o usuário esteja autenticado como monitor, **quando** solicitar a reserva de um laboratório de informática por até duas horas, **então** o sistema deve permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o usuário esteja autenticado como monitor, **quando** solicitar a reserva de um laboratório que não seja de informática, **então** o sistema deve recusar a solicitação.
- **Dado** que o usuário esteja autenticado como monitor, **quando** solicitar uma reserva superior a duas horas, **então** o sistema deve recusar a solicitação.
- **Dado** que o usuário seja um aluno comum, **quando** tentar realizar uma reserva, **então** o sistema deve impedir a operação.

## **HU05 — Controlar a quantidade de reservas por usuário**

**Como** professor ou monitor, **quero** ter um limite de três reservas futuras simultâneas, **para** evitar reservas excessivas que não serão utilizadas.

Critérios de aceitação:

- **Dado** que o usuário tenha menos de três reservas futuras marcadas, **quando** solicitar uma nova reserva, **então** o sistema deve permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o usuário já tenha três reservas futuras marcadas, **quando** tentar realizar outra reserva, **então** o sistema deve recusá-la.
- **Dado** que uma reserva do usuário já tenha começado, **quando** ele solicitar uma nova reserva, **então** o sistema deve considerar liberada a vaga correspondente ao limite.
- **Dado** que uma reserva do usuário tenha sido cancelada, **quando** ele solicitar uma nova reserva, **então** o sistema deve considerar liberada a vaga correspondente ao limite.

## **HU06 — Cancelar reserva pelo solicitante**

**Como** professor ou monitor que realizou uma reserva, **quero** cancelar minha reserva até duas horas antes do início, **para** liberar o laboratório caso não precise mais utilizá-lo.

Critérios de aceitação:

- **Dado** que o usuário seja o responsável pela reserva e faltem mais de duas horas para seu início, **quando** solicitar o cancelamento, **então** o sistema deve efetuar o cancelamento.
- **Dado** que faltem menos de duas horas para o início da reserva, **quando** o solicitante tentar cancelá-la, **então** o sistema deve recusar o cancelamento.
- **Dado** que uma reserva seja cancelada pelo solicitante, **quando** o cancelamento for confirmado, **então** o sistema deve notificar o técnico responsável pelo laboratório.

## **HU07 — Cancelar reserva pela coordenação**

**Como** coordenadora, **quero** cancelar reservas a qualquer momento, **para** resolver situações excepcionais que comprometam o funcionamento dos laboratórios.

Critérios de aceitação:

- **Dado** que a coordenadora esteja autenticada, **quando** solicitar o cancelamento de uma reserva, independentemente do horário, **então** o sistema deve efetuar o cancelamento.
- **Dado** que uma reserva seja cancelada pela coordenação, **quando** o cancelamento for confirmado, **então** o sistema deve notificar o técnico responsável pelo laboratório.

## **HU08 — Consultar reservas diárias dos laboratórios**

**Como** coordenadora ou técnico responsável, **quero** visualizar as reservas de cada laboratório em um dia específico, ordenadas por horário, **para** organizar o trabalho e preparar os espaços.

Critérios de aceitação:

- **Dado** que o usuário seja coordenadora ou técnico, **quando** consultar as reservas de um laboratório em determinada data, **então** o sistema deve apresentar as reservas daquele dia.
- **Dado** que existam várias reservas para o laboratório na mesma data, **quando** a consulta for realizada, **então** o sistema deve apresentar as reservas em ordem crescente de horário.
- **Dado** que existam reservas canceladas, **quando** o usuário consultar a programação diária, **então** o sistema não deve apresentar as reservas canceladas.

## **HU09 — Notificar técnico sobre cancelamentos**

**Como** técnico responsável por um laboratório, **quero** receber uma notificação quando uma reserva do meu laboratório for cancelada, **para** evitar preparar um laboratório que não será utilizado.

Critérios de aceitação:

- **Dado** que uma reserva seja cancelada, **quando** o cancelamento for realizado, **então** o sistema deve enviar uma notificação ao técnico responsável pelo laboratório.
- **Dado** que cada laboratório possua um técnico responsável com endereço de e-mail cadastrado, **quando** ocorrer um cancelamento, **então** a notificação deve ser direcionada ao técnico daquele laboratório.

## **HU10 — Comunicar problemas nos laboratórios**

**Como** coordenadora ou técnico, **quero** que o sistema avise o pessoal quando ocorrer algum problema em um laboratório, **para** que os envolvidos sejam informados sobre a situação.

Critérios de aceitação:

\- **Dado** que ocorra um problema em um laboratório, **quando** o sistema receber essa informação, **então** deve avisar o pessoal envolvido.

## **HU11 — Consultar histórico de utilização**

**Como** coordenadora, **quero** consultar o histórico de reservas dos laboratórios, **para** fornecer à direção informações sobre a utilização dos espaços durante o ano.

Critérios de aceitação:

- **Dado** que existam reservas registradas no sistema, **quando** a coordenadora consultar o histórico, **então** o sistema deve disponibilizar os registros de utilização.
- **Dado** que uma reserva tenha sido realizada anteriormente, **quando** a coordenadora consultar o histórico, **então** o registro deve permanecer armazenado por pelo menos um ano.

## **HU12 — Acessar o sistema com credenciais institucionais**

**Como** usuário autorizado, **quero** acessar o sistema utilizando meu login da universidade, **para** não precisar criar outra senha.

Critérios de aceitação:

- **Dado** que o usuário possua credenciais institucionais válidas, **quando** realizar o acesso ao sistema, **então** o sistema deve permitir sua autenticação.
- **Dado** que o usuário não possua credenciais válidas, **quando** tentar acessar o sistema, **então** o sistema deve impedir o acesso.

## **HU13 — Acompanhar as reservas dos laboratórios**

**Como** coordenadora, **quero** acompanhar as reservas dos laboratórios pelo sistema, **para** ter visibilidade sobre sua utilização sem precisar realizar as reservas.

Critérios de aceitação:

- **Dado** que a coordenadora esteja autenticada, **quando** acessar o acompanhamento das reservas, **então** o sistema deve permitir a visualização das reservas realizadas.
- **Dado** que a coordenadora esteja utilizando o sistema, **quando** tentar realizar uma reserva, **então** o sistema não deve permitir essa operação.

# **2. Requisitos não funcionais**

Os requisitos não funcionais representam características de qualidade, restrições técnicas e condições operacionais mencionadas pela cliente.

| ID    | Requisito não funcional        | Descrição                                                                                                                            |
| ----- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| RNF01 | Autenticação institucional     | O sistema deve utilizar o login da universidade para autenticação dos usuários, sem exigir a criação de novas senhas.                |
| RNF02 | Responsividade                 | O sistema deve funcionar adequadamente em dispositivos móveis, especialmente celulares.                                              |
| RNF03 | Desempenho                     | O sistema deve apresentar respostas rápidas às operações dos usuários.                                                               |
| RNF04 | Retenção de dados              | O sistema deve armazenar os registros de reservas por pelo menos um ano.                                                             |
| RNF05 | Disponibilidade de informações | As informações sobre reservas devem permanecer armazenadas para permitir consultas históricas durante o período mínimo estabelecido. |

**Observação:** A entrevista não apresenta métricas objetivas de desempenho, disponibilidade, segurança ou compatibilidade. Esses aspectos precisam ser detalhados com a cliente antes de serem considerados requisitos verificáveis.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas abaixo representam pontos que ficaram ambíguos, incompletos ou que precisam de maior detalhamento para evitar interpretações incorretas durante o desenvolvimento.

## **3.1. Sobre reservas e disponibilidade**

1\. **Prioridade para provas:** Como funcionará a prioridade das provas? Uma reserva de prova poderá substituir uma reserva já confirmada? O que acontecerá com a reserva que perder o horário?

2\. **Identificação de provas:** Como o sistema identificará que uma reserva é destinada a uma prova? Será necessário informar essa finalidade no momento da solicitação?

3\. **Intervalos entre reservas:** É permitido que uma reserva termine exatamente no horário em que outra começa, sem intervalo para preparação ou organização do laboratório?

4\. **Antecedência mínima:** A antecedência de 24 horas será calculada exatamente em horas corridas ou considerará apenas dias e horários de funcionamento?

5\. **Antecedência máxima:** A regra de 30 dias será calculada em horas a partir do momento da solicitação ou em dias de calendário?

6\. **Limite de duração:** O limite de quatro horas para professores também se aplica a reservas de provas?

7\. **Horários de funcionamento:** Existem feriados, recessos acadêmicos ou períodos especiais em que os laboratórios não funcionam?

8\. **Quantidade de reservas:** O limite de três reservas futuras considera reservas de todos os laboratórios somadas ou existe um limite por laboratório?

9\. **Reservas simultâneas:** Uma mesma pessoa pode possuir reservas em laboratórios diferentes no mesmo horário?

## **3.2. Sobre os usuários e suas permissões**

10\. **Professores de outros campi:** Como será realizado o cadastro ou reconhecimento de professores visitantes? Quem autorizará essas reservas e quais regras serão aplicadas?

11\. **Monitores:** Como o sistema identificará os usuários que possuem o papel de monitor? Essa informação virá do sistema de login institucional?

12\. **Alunos comuns:** O aluno comum poderá acessar o sistema apenas para consultar informações ou também deverá ser impedido de acessá-lo completamente?

13\. **Técnicos:** Os técnicos poderão consultar apenas os laboratórios pelos quais são responsáveis ou poderão visualizar todos os laboratórios?

14\. **Coordenação:** Além de acompanhar as reservas e cancelar solicitações, a coordenadora poderá cadastrar laboratórios, técnicos ou alterar configurações?

## **3.3. Sobre cancelamentos e notificações**

15\. **Limite de cancelamento:** O cancelamento pelo solicitante será permitido exatamente até duas horas antes do início ou deverá ocorrer com antecedência superior a duas horas?

16\. **Notificação de cancelamento:** A notificação deverá ser enviada exclusivamente por e-mail ou também deverá aparecer dentro do sistema?

17\. **Avisos de problemas:** Quem poderá registrar um problema em um laboratório? Coordenadora, técnicos ou outros usuários?

18\. **Destinatários dos avisos:** Quando houver um problema em um laboratório, quem deverá receber a notificação? Apenas o técnico responsável, a coordenação, os professores com reservas ou todos os envolvidos?

19\. **Impacto dos problemas:** Quando um laboratório apresentar algum problema, o sistema deverá bloquear novas reservas e cancelar reservas existentes automaticamente?

20\. **Falha no envio de notificações:** O que deverá acontecer caso o envio do e-mail ao técnico falhe?

## **3.4. Sobre consultas e histórico**

21\. **Histórico de utilização:** Quais informações deverão aparecer no histórico? Apenas reservas realizadas ou também cancelamentos, solicitantes, horários e finalidade de uso?

22\. **Relatórios:** A direção precisa apenas consultar o histórico ou também gerar relatórios para download? Se sim, em quais formatos?

23\. **Filtros:** A consulta histórica deverá permitir filtros por laboratório, usuário, período e tipo de atividade?

24\. **Retenção:** O período de um ano é contado a partir da realização da reserva ou de seu cancelamento? Existe alguma necessidade de guardar os registros por mais tempo?

25\. **Reservas canceladas:** As reservas canceladas deverão permanecer disponíveis no histórico, mesmo não aparecendo na programação diária?

## **3.5. Sobre autenticação e requisitos técnicos**

26\. **Login institucional:** Qual mecanismo de autenticação a universidade utiliza? Existe integração disponível para o sistema?

27\. **Desempenho:** Qual seria um tempo de resposta aceitável para operações como consultar disponibilidade e confirmar uma reserva?

28\. **Dispositivos móveis:** Existe preferência ou necessidade de compatibilidade com algum navegador ou sistema operacional específico?

29\. **Disponibilidade do sistema:** O sistema deverá funcionar continuamente ou poderá ter períodos programados de manutenção?

30\. **Segurança:** Existem políticas institucionais específicas para proteção dos dados dos usuários e das reservas?

# **4. Pontos prioritários para validação**

Embora todas as dúvidas sejam importantes, alguns pontos precisam ser esclarecidos antes do início da implementação, pois podem alterar significativamente as regras de negócio.

| Prioridade | Assunto                 | Motivo                                                                                               |
| ---------- | ----------------------- | ---------------------------------------------------------------------------------------------------- |
| Alta       | Prioridade das provas   | Pode exigir alteração ou substituição de reservas já confirmadas.                                    |
| Alta       | Professores visitantes  | A autorização e as regras de reserva ainda não estão definidas.                                      |
| Alta       | Avisos de problemas     | Não estão definidos os responsáveis pelo registro, destinatários e consequências.                    |
| Alta       | Login institucional     | É necessário conhecer a integração disponível para autenticação.                                     |
| Alta       | Cancelamento            | É necessário definir o comportamento exato no limite de duas horas.                                  |
| Média      | Limite de três reservas | É necessário esclarecer como reservas simultâneas e em diferentes laboratórios serão contabilizadas. |
| Média      | Histórico               | É necessário definir quais dados serão armazenados e como serão consultados.                         |
| Média      | Desempenho              | É necessário estabelecer métricas objetivas para validar a rapidez do sistema.                       |

**Conclusão:** A entrevista permite identificar as principais funcionalidades e regras de negócio do ReservaLab. Entretanto, existem decisões importantes ainda pendentes, especialmente sobre prioridade das provas, professores visitantes e comunicação de problemas nos laboratórios. Recomenda-se validar esses pontos com a cliente antes de finalizar os requisitos e iniciar o desenvolvimento.
