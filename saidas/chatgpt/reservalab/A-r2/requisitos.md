# **Especificação de Requisitos — ReservaLab**

Com base exclusivamente nas informações apresentadas na entrevista, segue uma primeira versão da especificação de requisitos do sistema ReservaLab.

## **1. Histórias de usuário e critérios de aceitação**

### **HU01 — Realizar reserva de laboratório**

**Como professor**, quero reservar um laboratório informando o laboratório, a data, o horário de início e o horário de término, para garantir um espaço adequado para minhas atividades acadêmicas.

**Critérios de aceitação:**

- **Dado** que o professor esteja autenticado, quando informar um laboratório, uma data e horários válidos e solicitar uma reserva, então o sistema deve registrar a reserva.
- **Dado** que o professor não esteja autenticado, quando tentar realizar uma reserva, então o sistema deve impedir a operação.
- **Dado** que o professor informe dados obrigatórios incompletos, quando solicitar uma reserva, então o sistema deve recusar a operação.

### **HU02 — Consultar laboratórios disponíveis**

**Como professor**, quero consultar os laboratórios disponíveis, para escolher um espaço adequado ao horário desejado.

**Critérios de aceitação:**

- **Dado** que existam laboratórios cadastrados, quando o professor consultar os laboratórios, então o sistema deve apresentar as opções disponíveis.
- **Dado** que um laboratório já possua uma reserva no horário solicitado, quando o professor tentar reservá-lo, então o sistema deve recusar a reserva.
- **Dado** que uma reserva termine exatamente no horário em que outra começa, quando ambas forem solicitadas, então o sistema deve permitir as duas reservas.

### **HU03 — Respeitar a duração máxima da reserva**

**Como coordenadora**, quero que cada reserva respeite o limite máximo de quatro horas, para evitar que uma pessoa utilize o laboratório durante o dia inteiro.

**Critérios de aceitação:**

- **Dado** que um professor solicite uma reserva com duração de até quatro horas, quando enviar a solicitação, então o sistema deve permitir a reserva, desde que as demais regras sejam atendidas.
- **Dado** que um professor solicite uma reserva com duração superior a quatro horas, quando enviar a solicitação, então o sistema deve recusá-la.

### **HU04 — Respeitar o período de antecedência das reservas**

**Como coordenadora**, quero limitar a antecedência das reservas, para permitir que os técnicos preparem os laboratórios e evitar reservas realizadas com muita antecedência.

**Critérios de aceitação:**

- **Dado** que uma reserva seja solicitada com pelo menos 24 horas de antecedência, quando a solicitação for realizada, então o sistema deve permitir a reserva, desde que as demais regras sejam atendidas.
- **Dado** que uma reserva seja solicitada com menos de 24 horas de antecedência, quando a solicitação for realizada, então o sistema deve recusá-la.
- **Dado** que uma reserva seja solicitada para até 30 dias à frente, quando a solicitação for realizada, então o sistema deve permitir a reserva, desde que as demais regras sejam atendidas.
- **Dado** que uma reserva seja solicitada para mais de 30 dias à frente, quando a solicitação for realizada, então o sistema deve recusá-la.

### **HU05 — Respeitar o horário de funcionamento dos laboratórios**

**Como coordenadora**, quero que as reservas respeitem os horários de funcionamento dos laboratórios, para garantir que não sejam utilizados fora do expediente.

**Critérios de aceitação:**

- **Dado** que seja de segunda a sexta-feira, quando uma reserva estiver inteiramente entre 7h e 22h, então o sistema deve permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que seja sábado, quando uma reserva estiver inteiramente entre 7h e 12h, então o sistema deve permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que seja domingo, quando alguém tentar reservar um laboratório, então o sistema deve recusar a solicitação.
- **Dado** que uma reserva ultrapasse o horário de funcionamento, quando for solicitada, então o sistema deve recusá-la.

### **HU06 — Permitir reservas para monitores**

**Como monitor**, quero reservar laboratórios de informática por até duas horas, para realizar meus plantões de dúvidas.

**Critérios de aceitação:**

- **Dado** que o usuário esteja identificado como monitor, quando solicitar uma reserva em um laboratório de informática por até duas horas, então o sistema deve permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que um monitor tente reservar um laboratório que não seja de informática, quando solicitar a reserva, então o sistema deve recusá-la.
- **Dado** que um monitor solicite uma reserva superior a duas horas, quando enviar a solicitação, então o sistema deve recusá-la.
- **Dado** que um aluno comum tente realizar uma reserva, quando solicitar a operação, então o sistema deve impedir a reserva.

### **HU07 — Limitar a quantidade de reservas futuras**

**Como coordenadora**, quero limitar a três o número de reservas futuras de cada pessoa, para evitar que os laboratórios fiquem bloqueados por reservas que não serão utilizadas.

**Critérios de aceitação:**

- **Dado** que uma pessoa tenha menos de três reservas futuras, quando solicitar outra reserva, então o sistema deve permitir a operação, desde que as demais regras sejam atendidas.
- **Dado** que uma pessoa já tenha três reservas futuras, quando solicitar uma quarta reserva, então o sistema deve recusá-la.
- **Dado** que uma reserva de uma pessoa já tenha começado, quando essa situação ocorrer, então o sistema deve deixar de contabilizá-la no limite de reservas futuras.
- **Dado** que uma reserva seja cancelada, quando o cancelamento ocorrer, então o sistema deve liberar uma vaga no limite de reservas futuras da pessoa.

### **HU08 — Cancelar uma reserva pelo solicitante**

**Como professor ou monitor que realizou uma reserva**, quero cancelar minha reserva até duas horas antes do início, para liberar o laboratório caso não precise mais utilizá-lo.

**Critérios de aceitação:**

- **Dado** que o solicitante seja o responsável pela reserva e faltem pelo menos duas horas para o início, quando solicitar o cancelamento, então o sistema deve efetuar o cancelamento.
- **Dado** que faltem menos de duas horas para o início da reserva, quando o solicitante tentar cancelar, então o sistema deve recusar a operação.
- **Dado** que uma reserva seja cancelada pelo solicitante, quando o cancelamento for realizado, então o sistema deve avisar o técnico responsável pelo laboratório.

### **HU09 — Cancelar reservas pela coordenação**

**Como coordenadora**, quero cancelar reservas a qualquer momento, para resolver situações excepcionais, como problemas de energia ou indisponibilidade do laboratório.

**Critérios de aceitação:**

- **Dado** que a coordenadora esteja autenticada, quando solicitar o cancelamento de uma reserva, então o sistema deve permitir o cancelamento independentemente do horário.
- **Dado** que uma reserva seja cancelada pela coordenação, quando o cancelamento for realizado, então o sistema deve avisar o técnico responsável pelo laboratório.

### **HU10 — Consultar reservas diárias dos laboratórios**

**Como coordenadora ou técnico responsável**, quero consultar as reservas de um laboratório em determinado dia, organizadas por horário, para organizar as atividades e preparar os espaços.

**Critérios de aceitação:**

- **Dado** que existam reservas para determinado laboratório e dia, quando o técnico ou a coordenadora consultar a agenda, então o sistema deve apresentar as reservas em ordem cronológica.
- **Dado** que existam reservas canceladas, quando a agenda diária for consultada, então o sistema não deve apresentar as reservas canceladas.
- **Dado** que não existam reservas para o laboratório e dia selecionados, quando a consulta for realizada, então o sistema deve apresentar a agenda sem reservas.

### **HU11 — Receber notificações de cancelamento**

**Como técnico responsável por um laboratório**, quero receber uma notificação sempre que uma reserva do meu laboratório for cancelada, para evitar preparar um laboratório que não será utilizado.

**Critérios de aceitação:**

- **Dado** que exista uma reserva cancelada, quando o cancelamento for efetivado, então o sistema deve enviar uma notificação ao técnico responsável pelo laboratório.
- **Dado** que um laboratório possua um técnico responsável cadastrado com e-mail, quando ocorrer o cancelamento de uma reserva, então a notificação deve ser direcionada ao e-mail desse técnico.

### **HU12 — Comunicar problemas nos laboratórios**

**Como coordenadora ou técnico responsável**, quero que o sistema avise as pessoas envolvidas quando ocorrer um problema em um laboratório, para que possam tomar as providências necessárias.

**Critérios de aceitação:**

\- **Dado** que ocorra um problema em um laboratório, quando o sistema registrar ou receber essa informação, então deve avisar o pessoal envolvido.

### **HU13 — Consultar histórico de utilização**

**Como coordenadora**, quero consultar o histórico de utilização dos laboratórios, para fornecer à direção informações sobre o uso dos espaços ao longo do ano.

**Critérios de aceitação:**

- **Dado** que existam reservas registradas, quando a coordenadora consultar o histórico, então o sistema deve disponibilizar os registros de utilização.
- **Dado** que uma reserva tenha sido realizada ou cancelada, quando o histórico for consultado, então os registros correspondentes não devem desaparecer.
- **Dado** que existam registros dos últimos 12 meses, quando a coordenadora solicitar o histórico, então o sistema deve disponibilizar essas informações.

### **HU14 — Autenticar com a conta institucional**

**Como usuário autorizado**, quero acessar o ReservaLab utilizando meu login da universidade, para não precisar criar uma nova senha.

**Critérios de aceitação:**

- **Dado** que o usuário possua credenciais institucionais válidas, quando acessar o sistema, então deve conseguir se autenticar.
- **Dado** que o usuário informe credenciais institucionais inválidas, quando tentar acessar o sistema, então o acesso deve ser negado.

### **HU15 — Acompanhar reservas dos laboratórios**

**Como coordenadora**, quero acompanhar as reservas realizadas pelos professores e monitores, para supervisionar a utilização dos laboratórios sem precisar realizar as reservas.

**Critérios de aceitação:**

- **Dado** que existam reservas cadastradas, quando a coordenadora acessar o sistema, então deve conseguir consultar as reservas.
- **Dado** que a coordenadora utilize o sistema, quando tentar realizar uma reserva em seu próprio nome, então o sistema não deve disponibilizar essa funcionalidade para ela.

## **2. Requisitos não funcionais**

Os requisitos não funcionais representam características de qualidade, segurança, disponibilidade e desempenho do sistema mencionadas na entrevista.

| ID    | Requisito não funcional    | Descrição                                                                                             |
| ----- | -------------------------- | ----------------------------------------------------------------------------------------------------- |
| RNF01 | Autenticação institucional | O sistema deve utilizar o mecanismo de login da universidade, sem exigir a criação de uma nova senha. |
| RNF02 | Responsividade             | O sistema deve funcionar adequadamente em dispositivos móveis, especialmente celulares.               |
| RNF03 | Desempenho                 | O sistema deve apresentar respostas rápidas às operações realizadas pelos usuários.                   |
| RNF04 | Retenção de dados          | O sistema deve manter os registros de reservas por pelo menos um ano.                                 |
| RNF05 | Integridade dos registros  | Os registros históricos não devem desaparecer, inclusive quando uma reserva for cancelada.            |

## **3. Dúvidas para a próxima reunião com a cliente**

Alguns pontos da entrevista ficaram incompletos ou apresentam regras que precisam ser detalhadas antes da implementação.

### **3.1. Prioridade das provas**

1. Como funciona exatamente a prioridade das reservas destinadas a provas?
2. Uma prova pode substituir uma reserva já confirmada?
3. Quem tem autorização para solicitar ou aprovar uma reserva prioritária?
4. Como o sistema deve agir quando uma reserva de prova entrar em conflito com outra reserva?
5. A prioridade de prova também se aplica às reservas realizadas por monitores?

### **3.2. Professores de outros campi**

6. Como será realizado o cadastro ou reconhecimento dos professores de outros campi?
7. Quem autoriza esses professores a utilizar os laboratórios?
8. Quais regras de reserva serão aplicadas a eles?
9. Eles terão as mesmas permissões e limites dos professores da instituição?

### **3.3. Problemas nos laboratórios**

10. Quem poderá registrar um problema em determinado laboratório?
11. Quais pessoas devem receber os avisos sobre problemas?
12. Por qual meio os avisos devem ser enviados: e-mail, notificação no sistema ou ambos?
13. O registro de um problema deve bloquear automaticamente novas reservas?
14. O que acontece com as reservas já existentes quando um laboratório apresenta problemas?

### **3.4. Cancelamentos**

15. O cancelamento pelo solicitante pode ser realizado exatamente duas horas antes do início ou precisa ocorrer com mais de duas horas?
16. O solicitante pode cancelar somente suas próprias reservas?
17. A coordenação poderá cancelar qualquer reserva, independentemente de quem a realizou?
18. O usuário que realizou a reserva também deve receber uma notificação quando a coordenação cancelar?
19. O cancelamento deve exigir uma justificativa?

### **3.5. Limite de reservas**

20. O limite de três reservas futuras é individual por usuário, considerando todos os laboratórios?
21. Reservas canceladas deixam de ser contabilizadas imediatamente?
22. Reservas que já começaram deixam de ser contabilizadas automaticamente, mesmo que ainda estejam em andamento?
23. O limite de três reservas também se aplica aos monitores e aos professores de outros campi?

### **3.6. Cadastro e gerenciamento dos laboratórios**

24. Quem será responsável por cadastrar, editar e desativar laboratórios?
25. Os seis laboratórios atuais serão os únicos disponíveis ou poderão ser adicionados outros?
26. Quem será responsável por cadastrar e atualizar os técnicos responsáveis e seus respectivos e-mails?
27. Um laboratório poderá ter mais de um técnico responsável?

### **3.7. Histórico e relatórios**

28. O histórico deve armazenar os dados por exatamente um ano ou por um período maior?
29. A coordenadora precisa consultar o histórico de todos os laboratórios simultaneamente?
30. A direção precisa de relatórios com indicadores, como quantidade de reservas por laboratório, por professor ou por período?
31. Será necessário exportar os históricos para PDF ou planilhas?
32. Os registros de reservas canceladas devem apresentar quem realizou o cancelamento e quando ele ocorreu?

### **3.8. Autenticação e permissões**

33. Como o sistema identificará se o usuário é professor, monitor ou coordenadora?
34. Os técnicos também utilizarão o login institucional?
35. Os técnicos poderão consultar somente os laboratórios sob sua responsabilidade ou todos os laboratórios?
36. A coordenadora terá acesso a todas as informações e operações administrativas?

### **3.9. Notificações**

37. Além dos cancelamentos e problemas nos laboratórios, quais outros eventos devem gerar notificações?
38. O professor deve receber uma confirmação quando sua reserva for realizada?
39. O professor deve ser avisado quando sua reserva for recusada?
40. O sistema deverá enviar lembretes antes do início das reservas?

## **4. Pontos importantes para validação**

Antes de iniciar o desenvolvimento, recomendo priorizar a definição dos seguintes pontos:

| Prioridade | Assunto                       | Motivo                                                                    |
| ---------- | ----------------------------- | ------------------------------------------------------------------------- |
| Alta       | Prioridade das provas         | Pode gerar conflitos entre reservas já confirmadas.                       |
| Alta       | Professores de outros campi   | As permissões e regras ainda não estão definidas.                         |
| Alta       | Problemas nos laboratórios    | É necessário definir bloqueios e comunicação aos usuários.                |
| Alta       | Perfis e permissões           | É necessário determinar quem pode executar cada operação.                 |
| Média      | Histórico e relatórios        | É preciso definir quais informações serão armazenadas e disponibilizadas. |
| Média      | Notificações                  | É necessário estabelecer os eventos e os canais de comunicação.           |
| Média      | Gerenciamento de laboratórios | É preciso definir quem mantém os dados cadastrais atualizados.            |

**Observação:** as histórias de usuário representam as funcionalidades identificadas na entrevista. Os critérios de aceitação foram elaborados sem presumir regras ainda não confirmadas. Quando a cliente não forneceu detalhes suficientes, as questões foram direcionadas para a próxima reunião, evitando transformar suposições em requisitos definitivos.
