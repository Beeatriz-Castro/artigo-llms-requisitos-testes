# **Especificação de Requisitos — EmprestaCampus**

Com base exclusivamente nas informações apresentadas na entrevista com a cliente, foram identificadas as seguintes histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Solicitar empréstimo de equipamento**

**Como** estudante ou professor, **quero** solicitar o empréstimo de um equipamento pelo sistema, informando os horários de retirada e devolução, **para** utilizar os equipamentos do campus de maneira organizada.

**Critérios de aceitação:**

- **CA01:** Dado que o usuário seja estudante ou professor, quando acessar o sistema, então deverá poder escolher um equipamento e informar os horários de retirada e devolução.
- **CA02:** Dado que o usuário informe um período de empréstimo válido, quando enviar a solicitação, então o sistema deverá registrar o empréstimo.
- **CA03:** Dado que o usuário seja um técnico, quando acessar a funcionalidade de solicitação, então não deverá poder solicitar empréstimos para si mesmo.

## **HU02 — Validar o tipo de equipamento conforme o perfil**

**Como** usuário do sistema, **quero** visualizar somente os equipamentos permitidos para meu perfil, **para** respeitar as regras de empréstimo do campus.

**Critérios de aceitação:**

- **CA01:** Dado que o usuário seja estudante, quando consultar os equipamentos disponíveis, então poderá solicitar notebooks e câmeras, mas não projetores.
- **CA02:** Dado que o usuário seja professor, quando consultar os equipamentos disponíveis, então poderá solicitar notebooks, câmeras e projetores.

## **HU03 — Validar a duração do empréstimo**

**Como** usuário, **quero** que o sistema valide a duração do empréstimo, **para** garantir que os equipamentos sejam utilizados dentro dos limites estabelecidos.

**Critérios de aceitação:**

- **CA01:** Dado que o usuário solicite um empréstimo de pelo menos uma hora, quando o período informado for válido para seu perfil, então o sistema deverá aceitar a solicitação.
- **CA02:** Dado que o usuário solicite um empréstimo inferior a uma hora, quando enviar a solicitação, então o sistema deverá rejeitá-la.
- **CA03:** Dado que o usuário seja professor, quando solicitar um empréstimo superior a seis horas, então o sistema deverá rejeitar a solicitação.
- **CA04:** Dado que o usuário seja estudante, quando solicitar um empréstimo superior a três horas, então o sistema deverá rejeitar a solicitação.
- **CA05:** Dado que o usuário solicite um empréstimo com duração permitida, quando informar retirada e devolução em dias diferentes, então o sistema deverá rejeitar a solicitação.

## **HU04 — Validar antecedência da solicitação**

**Como** usuário, **quero** que o sistema valide a antecedência do pedido de empréstimo, **para** permitir que os técnicos tenham tempo de preparar os equipamentos.

**Critérios de aceitação:**

- **CA01:** Dado que o horário de retirada esteja a pelo menos uma hora do momento da solicitação e dentro dos próximos quinze dias, quando o usuário enviar o pedido, então o sistema deverá aceitá-lo se as demais regras forem atendidas.
- **CA02:** Dado que o horário de retirada esteja a menos de uma hora do momento da solicitação, quando o usuário enviar o pedido, então o sistema deverá rejeitá-lo.
- **CA03:** Dado que o horário de retirada esteja a mais de quinze dias do momento da solicitação, quando o usuário enviar o pedido, então o sistema deverá rejeitá-lo.

## **HU05 — Validar horário de funcionamento do setor**

**Como** usuário, **quero** realizar empréstimos somente dentro do horário de funcionamento do setor, **para** garantir que a retirada e a devolução ocorram quando houver atendimento.

**Critérios de aceitação:**

- **CA01:** Dado que a retirada e a devolução estejam entre 8h e 20h de segunda a sexta-feira, quando o usuário solicitar o empréstimo, então o sistema deverá aceitar os horários se as demais regras forem atendidas.
- **CA02:** Dado que a retirada ou a devolução esteja antes das 8h ou depois das 20h, quando o usuário solicitar o empréstimo, então o sistema deverá rejeitar a solicitação.
- **CA03:** Dado que a retirada ou a devolução esteja programada para sábado ou domingo, quando o usuário solicitar o empréstimo, então o sistema deverá rejeitar a solicitação.

## **HU06 — Consultar disponibilidade de equipamentos**

**Como** estudante ou professor, **quero** consultar a disponibilidade dos equipamentos, **para** escolher um equipamento que esteja livre no período desejado.

**Critérios de aceitação:**

- **CA01:** Dado que existam equipamentos cadastrados, quando o usuário consultar a disponibilidade para determinado período, então o sistema deverá apresentar os equipamentos disponíveis.
- **CA02:** Dado que um equipamento esteja emprestado durante determinado período, quando outro usuário consultar sua disponibilidade para um período com sobreposição, então o sistema não deverá apresentá-lo como disponível.
- **CA03:** Dado que um empréstimo termine às 14h, quando outro usuário solicitar a retirada do mesmo equipamento às 14h, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.

## **HU07 — Limitar empréstimos ativos por pessoa**

**Como** responsável pelo controle de empréstimos, **quero** limitar a quantidade de empréstimos ativos por pessoa, **para** evitar que poucos usuários reservem muitos equipamentos simultaneamente.

**Critérios de aceitação:**

- **CA01:** Dado que uma pessoa possua menos de dois empréstimos ativos, quando solicitar outro empréstimo, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **CA02:** Dado que uma pessoa possua dois empréstimos ativos, incluindo empréstimos futuros já agendados, quando solicitar outro empréstimo, então o sistema deverá rejeitar a solicitação.
- **CA03:** Dado que um empréstimo ativo tenha terminado, quando o usuário solicitar outro empréstimo, então o sistema deverá considerar a vaga liberada.
- **CA04:** Dado que um empréstimo tenha sido cancelado, quando o usuário solicitar outro empréstimo, então o sistema deverá considerar a vaga liberada.

## **HU08 — Cancelar o próprio empréstimo**

**Como** estudante ou professor, **quero** cancelar meu próprio empréstimo pelo sistema até uma hora antes da retirada, **para** liberar o equipamento caso não precise mais utilizá-lo.

**Critérios de aceitação:**

- **CA01:** Dado que o usuário possua um empréstimo agendado e falte mais de uma hora para a retirada, quando solicitar o cancelamento, então o sistema deverá cancelar o empréstimo.
- **CA02:** Dado que falte menos de uma hora para a retirada, quando o usuário tentar cancelar o empréstimo pelo sistema, então o sistema deverá rejeitar o cancelamento.
- **CA03:** Dado que o usuário tenha cancelado o próprio empréstimo, quando o cancelamento for concluído, então o sistema não deverá enviar e-mail de notificação.

## **HU09 — Cancelar empréstimo como técnico**

**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer momento, **para** resolver situações como defeitos ou indisponibilidade de equipamentos.

**Critérios de aceitação:**

- **CA01:** Dado que exista um empréstimo registrado, quando um técnico solicitar seu cancelamento, então o sistema deverá permitir o cancelamento independentemente do horário.
- **CA02:** Dado que um técnico tenha cancelado um empréstimo, quando o cancelamento for concluído, então o sistema deverá enviar um e-mail de notificação ao solicitante.
- **CA03:** Dado que um técnico tenha cancelado um empréstimo, quando o cancelamento for concluído, então o sistema deverá liberar a vaga correspondente nos limites de empréstimos ativos do solicitante.

## **HU10 — Consultar agenda dos equipamentos**

**Como** técnico do setor, **quero** visualizar a agenda diária de cada equipamento em ordem cronológica, **para** organizar as retiradas e devoluções no balcão.

**Critérios de aceitação:**

- **CA01:** Dado que existam empréstimos registrados para determinado equipamento, quando o técnico consultar sua agenda diária, então o sistema deverá apresentar os empréstimos daquele dia.
- **CA02:** Dado que existam vários empréstimos para o mesmo equipamento no dia, quando o técnico consultar a agenda, então o sistema deverá apresentá-los em ordem crescente de horário.

## **HU11 — Controlar o acesso às informações dos empréstimos**

**Como** responsável pelo setor, **quero** que o acesso às informações dos empréstimos seja restrito conforme o perfil do usuário, **para** proteger a privacidade dos solicitantes.

**Critérios de aceitação:**

- **CA01:** Dado que o usuário seja técnico, quando consultar os empréstimos, então poderá visualizar quem realizou cada empréstimo e qual equipamento foi emprestado.
- **CA02:** Dado que o usuário seja estudante, quando consultar seus empréstimos, então poderá visualizar somente os próprios registros.
- **CA03:** Dado que o usuário seja professor, quando consultar seus empréstimos, então poderá visualizar somente os próprios registros.
- **CA04:** Dado que um estudante ou professor tente acessar informações de empréstimos de outra pessoa, quando realizar a consulta, então o sistema deverá impedir o acesso.

## **HU12 — Manter histórico de empréstimos**

**Como** responsável pelo controle de patrimônio, **quero** que o sistema mantenha o histórico dos empréstimos por pelo menos dois anos, **para** possibilitar consultas e auditorias futuras.

**Critérios de aceitação:**

- **CA01:** Dado que um empréstimo tenha sido registrado, quando ele for concluído ou cancelado, então seu histórico deverá permanecer armazenado.
- **CA02:** Dado que existam registros históricos, quando forem consultados dentro do período de retenção, então o sistema deverá disponibilizá-los aos usuários autorizados.
- **CA03:** Dado que um registro tenha menos de dois anos, quando ocorrer uma rotina de manutenção dos dados, então o sistema não deverá excluí-lo.

# **2. Requisitos não funcionais**

Os requisitos não funcionais identificados na entrevista são:

| ID    | Requisito não funcional     | Descrição                                                                                                                                          |
| ----- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho                  | A consulta de disponibilidade dos equipamentos deve responder em, no máximo, dois segundos.                                                        |
| RNF02 | Segurança                   | O sistema deve restringir o acesso às informações de empréstimos conforme o perfil do usuário.                                                     |
| RNF03 | Privacidade                 | Somente os técnicos podem visualizar quem pegou cada equipamento. Estudantes e professores podem visualizar apenas seus próprios empréstimos.      |
| RNF04 | Retenção de dados           | O histórico de empréstimos deve permanecer armazenado por pelo menos dois anos.                                                                    |
| RNF05 | Disponibilidade operacional | O sistema deve considerar o horário de funcionamento do setor, de segunda a sexta-feira, das 8h às 20h, para as operações de retirada e devolução. |

**Observação:** O RNF05 representa uma restrição operacional identificada na entrevista. Embora também possa ser classificado como regra de negócio, foi incluído aqui por afetar a operação do sistema.

# **3. Dúvidas para a próxima reunião com a cliente**

Alguns pontos foram mencionados, mas não possuem informações suficientes para serem transformados em requisitos completos. As seguintes perguntas devem ser levadas à próxima reunião.

## **3.1. Atraso na devolução**

1. Qual será a punição aplicada ao usuário que devolver um equipamento com atraso?
2. A punição será uma multa, suspensão temporária ou bloqueio de novos empréstimos?
3. Como será calculado o tempo de atraso?
4. O sistema deverá bloquear automaticamente novos empréstimos de usuários penalizados?
5. Quem será responsável por aplicar ou retirar a punição?

## **3.2. Renovação de empréstimos**

1. O usuário poderá solicitar a renovação diretamente pelo sistema ou somente com autorização de um técnico?
2. Quantas vezes um empréstimo poderá ser renovado?
3. A renovação poderá ultrapassar o limite máximo de duração de três horas para estudantes e seis horas para professores?
4. A renovação dependerá da disponibilidade do equipamento?
5. A renovação poderá ser realizada após o horário previsto para devolução?

## **3.3. Manutenção dos equipamentos**

1. Quais informações deverão ser registradas quando um equipamento retornar com defeito?
2. O técnico poderá alterar o status do equipamento para indisponível ou em manutenção?
3. Quem poderá registrar, consultar e atualizar as informações de manutenção?
4. O sistema deverá impedir automaticamente novas reservas de equipamentos em manutenção?
5. Como será registrado que um equipamento está novamente disponível?

## **3.4. Prioridade de empréstimos**

1. Como será comprovado que o usuário está apresentando TCC ou organizando um evento do campus?
2. A prioridade será aplicada automaticamente ou dependerá da autorização de um técnico?
3. Quais equipamentos poderão receber prioridade?
4. Como será resolvido um conflito entre uma reserva prioritária e uma reserva já confirmada?
5. A prioridade poderá desconsiderar a ordem de solicitação ou outras regras de empréstimo?

## **3.5. Perfis e permissões**

1. Como será realizado o cadastro de estudantes, professores e técnicos?
2. O sistema deverá integrar-se a algum sistema institucional para identificar o perfil dos usuários?
3. Os técnicos poderão cadastrar, editar e excluir informações dos equipamentos?
4. Todos os técnicos terão as mesmas permissões?
5. Os usuários poderão consultar o histórico de seus empréstimos cancelados e concluídos?

## **3.6. Notificações**

1. O sistema deverá enviar e-mails além dos casos de cancelamento realizado por técnicos?
2. O usuário deverá receber confirmação por e-mail quando um empréstimo for solicitado?
3. Deverão ser enviadas notificações de lembrete antes do horário de devolução?
4. O usuário deverá ser avisado quando uma renovação for aprovada ou recusada?
5. Qual endereço ou serviço de e-mail será utilizado pelo sistema?

## **3.7. Regras de horário e cancelamento**

1. O cancelamento pelo próprio usuário poderá ser realizado exatamente uma hora antes da retirada ou somente quando faltar mais de uma hora?
2. A solicitação poderá ser realizada exatamente quinze dias antes da retirada?
3. Os horários de funcionamento incluem exatamente 8h e 20h?
4. Como o sistema deverá tratar feriados e recessos acadêmicos?
5. O que acontece quando um empréstimo é cancelado pelo técnico depois que o usuário já retirou o equipamento?

## **3.8. Histórico e relatórios**

1. Quais informações deverão compor o histórico de empréstimos?
2. Os técnicos precisarão gerar relatórios de utilização dos equipamentos?
3. Será necessário exportar os registros para Excel ou PDF?
4. Após os dois anos mínimos de retenção, os registros poderão ser excluídos automaticamente?
5. Quem poderá realizar consultas e exportações do histórico?

# **4. Considerações finais**

A entrevista permitiu identificar **12 histórias de usuário**, contemplando as principais funcionalidades do EmprestaCampus, além de **5 requisitos não funcionais** e dúvidas relacionadas às regras que ainda precisam ser definidas.

Os principais pontos já estabelecidos são:

- Solicitação de empréstimos por estudantes e professores.
- Restrição de equipamentos conforme o perfil do usuário.
- Limites de duração, antecedência e horário de funcionamento.
- Controle de disponibilidade e limite de dois empréstimos ativos por pessoa.
- Cancelamento pelo solicitante ou pelo técnico, com notificações específicas.
- Consulta de agendas pelos técnicos.
- Controle de acesso e retenção do histórico por pelo menos dois anos.

**Ponto de atenção:** atrasos, renovações, manutenção e prioridades foram mencionados pela cliente como necessidades reais, mas ainda não possuem regras suficientemente definidas. Portanto, devem permanecer como requisitos pendentes de detalhamento, evitando implementar comportamentos baseados em suposições.

Essas definições deverão ser discutidas na próxima reunião antes da finalização da especificação de requisitos.
