# **Especificação de Requisitos — EmprestaCampus**

Com base exclusivamente na transcrição da entrevista com a cliente, foram identificadas as seguintes histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Solicitar empréstimo de equipamento**

**Como** estudante ou professor, **quero** solicitar o empréstimo de um equipamento pelo sistema, informando os horários de retirada e devolução, **para** reservar os equipamentos de que preciso para minhas atividades acadêmicas.

**Critérios de aceitação:**

- Dado que o usuário seja estudante ou professor, quando acessar o sistema e selecionar um equipamento, então poderá informar os horários de retirada e devolução.
- Dado que o usuário informe os dados de uma solicitação válida, quando confirmar o pedido, então o sistema deverá registrar o empréstimo.
- Dado que o usuário seja técnico, quando acessar a funcionalidade de solicitação de empréstimo para si próprio, então não poderá realizar um pedido em nome próprio.

## **HU02 — Restringir equipamentos conforme o perfil**

**Como** responsável pelo setor de empréstimos, **quero** que o sistema restrinja os equipamentos disponíveis conforme o perfil do usuário, **para** garantir que as regras de utilização sejam respeitadas.

**Critérios de aceitação:**

- Dado que o usuário seja estudante, quando consultar os equipamentos disponíveis para empréstimo, então poderá selecionar notebooks e câmeras, mas não projetores.
- Dado que o usuário seja professor, quando consultar os equipamentos disponíveis para empréstimo, então poderá selecionar notebooks, câmeras e projetores.

## **HU03 — Validar a duração do empréstimo**

**Como** responsável pelo setor de empréstimos, **quero** que o sistema valide a duração dos empréstimos conforme o perfil do usuário, **para** garantir a disponibilidade dos equipamentos.

**Critérios de aceitação:**

- Dado que o usuário seja estudante, quando solicitar um empréstimo com duração inferior a uma hora, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário seja estudante, quando solicitar um empréstimo com duração superior a três horas, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário seja estudante, quando solicitar um empréstimo com duração entre uma e três horas, então o sistema deverá aceitar a duração informada, desde que as demais regras sejam atendidas.
- Dado que o usuário seja professor, quando solicitar um empréstimo com duração inferior a uma hora, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário seja professor, quando solicitar um empréstimo com duração superior a seis horas, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário seja professor, quando solicitar um empréstimo com duração entre uma e seis horas, então o sistema deverá aceitar a duração informada, desde que as demais regras sejam atendidas.

## **HU04 — Validar antecedência da solicitação**

**Como** responsável pelo setor de empréstimos, **quero** que o sistema valide a antecedência dos pedidos, **para** permitir tempo adequado para a preparação dos equipamentos e evitar reservas muito distantes.

**Critérios de aceitação:**

- Dado que o usuário solicite um empréstimo com menos de uma hora de antecedência em relação à retirada, quando confirmar o pedido, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário solicite um empréstimo com exatamente uma hora de antecedência, quando confirmar o pedido, então o sistema deverá aceitar a antecedência.
- Dado que o usuário solicite um empréstimo com mais de quinze dias de antecedência, quando confirmar o pedido, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário solicite um empréstimo com exatamente quinze dias de antecedência, quando confirmar o pedido, então o sistema deverá aceitar a antecedência.

## **HU05 — Restringir empréstimos ao horário de funcionamento**

**Como** responsável pelo setor de empréstimos, **quero** que o sistema permita retiradas e devoluções somente durante o horário de funcionamento, **para** garantir que a equipe esteja disponível para atender aos usuários.

**Critérios de aceitação:**

- Dado que o usuário solicite um empréstimo de segunda a sexta-feira, quando informar retirada e devolução entre 8h e 20h, então o sistema deverá aceitar os horários, desde que as demais regras sejam atendidas.
- Dado que o usuário informe retirada ou devolução antes das 8h, quando confirmar o pedido, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário informe retirada ou devolução depois das 20h, quando confirmar o pedido, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário solicite um empréstimo para sábado ou domingo, quando confirmar o pedido, então o sistema deverá rejeitar a solicitação.

## **HU06 — Impedir conflitos de agendamento**

**Como** responsável pelo setor de empréstimos, **quero** que o sistema impeça reservas simultâneas do mesmo equipamento, **para** evitar que um equipamento seja emprestado a mais de uma pessoa no mesmo período.

**Critérios de aceitação:**

- Dado que um equipamento já esteja reservado em determinado período, quando outro usuário solicitar o mesmo equipamento em um período que se sobreponha ao existente, então o sistema deverá rejeitar a solicitação.
- Dado que um empréstimo termine exatamente no horário em que outro começa, quando o segundo usuário solicitar o equipamento, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- Dado que um equipamento esteja disponível no período solicitado, quando o usuário realizar uma solicitação válida, então o sistema deverá permitir a reserva.

## **HU07 — Limitar a quantidade de empréstimos por pessoa**

**Como** responsável pelo setor de empréstimos, **quero** limitar a quantidade de empréstimos ativos por pessoa, **para** evitar que poucos usuários reservem equipamentos em excesso.

**Critérios de aceitação:**

- Dado que o usuário possua dois empréstimos ativos, quando tentar solicitar um terceiro empréstimo, então o sistema deverá rejeitar a solicitação.
- Dado que o usuário possua um empréstimo ativo, quando solicitar um segundo empréstimo, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- Dado que o usuário possua dois empréstimos ativos e um deles seja cancelado, quando solicitar outro empréstimo, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- Dado que o usuário possua dois empréstimos ativos e um deles tenha chegado ao horário de término, quando solicitar outro empréstimo, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- Dado que o usuário possua empréstimos agendados para datas futuras, quando solicitar outro empréstimo, então o sistema deverá considerar esses empréstimos no limite de dois empréstimos ativos.

## **HU08 — Cancelar próprio empréstimo**

**Como** estudante ou professor, **quero** cancelar meu próprio empréstimo pelo sistema até uma hora antes da retirada, **para** liberar o equipamento caso não precise mais utilizá-lo.

**Critérios de aceitação:**

- Dado que o usuário tenha um empréstimo agendado e falte mais de uma hora para a retirada, quando solicitar o cancelamento, então o sistema deverá permitir o cancelamento.
- Dado que falte exatamente uma hora para a retirada, quando o usuário solicitar o cancelamento, então o sistema deverá permitir o cancelamento.
- Dado que falte menos de uma hora para a retirada, quando o usuário tentar cancelar pelo sistema, então o sistema deverá rejeitar o cancelamento.
- Dado que o usuário tenha cancelado seu próprio empréstimo, quando o cancelamento for concluído, então o sistema não deverá enviar e-mail de notificação.

## **HU09 — Cancelar empréstimo como técnico**

**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer momento, **para** lidar com situações como defeitos ou indisponibilidade de equipamentos.

**Critérios de aceitação:**

- Dado que exista um empréstimo registrado, quando um técnico solicitar seu cancelamento, então o sistema deverá permitir o cancelamento independentemente do horário.
- Dado que um técnico cancele um empréstimo, quando o cancelamento for concluído, então o sistema deverá enviar um e-mail ao usuário que realizou a solicitação.
- Dado que um usuário não seja técnico, quando tentar cancelar um empréstimo de outra pessoa, então o sistema deverá impedir a operação.

## **HU10 — Consultar agenda diária dos equipamentos**

**Como** técnico do setor, **quero** consultar a agenda diária de cada equipamento em ordem cronológica, **para** organizar as retiradas e devoluções no balcão.

**Critérios de aceitação:**

- Dado que existam empréstimos registrados para determinado equipamento em um dia, quando o técnico consultar sua agenda, então o sistema deverá apresentar os empréstimos daquele dia.
- Dado que a agenda diária contenha vários empréstimos, quando for exibida, então os empréstimos deverão estar organizados em ordem crescente de horário.
- Dado que não existam empréstimos para determinado equipamento em um dia, quando o técnico consultar sua agenda, então o sistema deverá apresentar a ausência de empréstimos agendados.

## **HU11 — Consultar disponibilidade de equipamentos**

**Como** estudante ou professor, **quero** consultar a disponibilidade dos equipamentos, **para** identificar quais posso reservar no período desejado.

**Critérios de aceitação:**

- Dado que existam equipamentos disponíveis em determinado período, quando o usuário consultar a disponibilidade, então o sistema deverá apresentar os equipamentos disponíveis.
- Dado que um equipamento esteja reservado no período consultado, quando o usuário consultar a disponibilidade, então o sistema não deverá apresentá-lo como disponível naquele período.
- Dado que o usuário realize uma consulta de disponibilidade, quando o sistema processar a solicitação, então deverá apresentar a resposta em no máximo dois segundos.

## **HU12 — Consultar os próprios empréstimos**

**Como** estudante ou professor, **quero** consultar meus próprios empréstimos, **para** acompanhar minhas reservas e seus horários.

**Critérios de aceitação:**

- Dado que o usuário possua empréstimos registrados, quando consultar seu histórico, então o sistema deverá apresentar somente seus próprios empréstimos.
- Dado que o usuário tente consultar empréstimos de outra pessoa, quando realizar a operação, então o sistema deverá impedir o acesso.

## **HU13 — Consultar empréstimos dos usuários**

**Como** técnico do setor, **quero** consultar quem realizou cada empréstimo e qual equipamento foi emprestado, **para** acompanhar e gerenciar as operações do setor.

**Critérios de aceitação:**

- Dado que existam empréstimos registrados, quando o técnico consultar os empréstimos, então o sistema deverá permitir visualizar os usuários e os equipamentos associados a cada empréstimo.
- Dado que um estudante ou professor tente consultar quem realizou um empréstimo de outra pessoa, quando acessar os dados, então o sistema deverá impedir a visualização dessas informações.

## **HU14 — Manter histórico de empréstimos**

**Como** responsável pelo controle de patrimônio, **quero** que o sistema mantenha o histórico dos empréstimos por pelo menos dois anos, **para** possibilitar consultas e auditorias relacionadas ao patrimônio do campus.

**Critérios de aceitação:**

- Dado que um empréstimo tenha sido registrado, quando seu período de retenção estiver dentro dos dois anos exigidos, então o sistema deverá manter seu registro histórico.
- Dado que um empréstimo tenha sido cancelado ou concluído, quando seu registro histórico for consultado por um técnico, então o sistema deverá preservar as informações do empréstimo.

# **2. Requisitos não funcionais**

Os requisitos não funcionais identificados na entrevista estão relacionados ao desempenho, à segurança, à privacidade e à retenção de dados.

| ID    | Categoria         | Requisito não funcional                                                                                                             |
| ----- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho        | A consulta de disponibilidade dos equipamentos deverá responder em no máximo dois segundos.                                         |
| RNF02 | Segurança         | O sistema deverá restringir o acesso às informações de identificação dos usuários que realizaram empréstimos aos técnicos do setor. |
| RNF03 | Privacidade       | Estudantes e professores deverão visualizar somente seus próprios empréstimos.                                                      |
| RNF04 | Segurança         | O sistema deverá impedir que usuários sem perfil de técnico acessem informações de empréstimos de terceiros.                        |
| RNF05 | Retenção de dados | O histórico de empréstimos deverá ser armazenado por pelo menos dois anos.                                                          |

# **3. Dúvidas para a próxima reunião com a cliente**

A entrevista apresentou algumas regras bem definidas, mas também deixou pontos em aberto que precisam ser esclarecidos antes do desenvolvimento.

## **3.1. Sobre atrasos na devolução**

1. Qual será a punição aplicada ao usuário que devolver um equipamento com atraso?
2. A punição será uma suspensão temporária, uma multa ou um bloqueio de novos empréstimos?
3. Como será calculado o período de punição?
4. O sistema deverá bloquear automaticamente novos empréstimos quando houver atraso?
5. Haverá algum procedimento para justificar ou contestar um atraso?

## **3.2. Sobre renovação de empréstimos**

6. Quem poderá solicitar a renovação: estudantes, professores ou somente técnicos?
7. A renovação poderá ser realizada diretamente pelo sistema ou dependerá da autorização de um técnico?
8. Qual será o tempo máximo permitido para a renovação?
9. Quantas renovações poderão ser realizadas para um mesmo empréstimo?
10. A renovação será permitida quando existir outra reserva para o mesmo equipamento?
11. A renovação poderá ultrapassar o horário de funcionamento do setor?

## **3.3. Sobre manutenção dos equipamentos**

12. Como deverá ser registrado um equipamento que retornar com defeito?
13. Quem poderá registrar problemas de manutenção: técnicos ou também estudantes e professores?
14. O equipamento com defeito deverá ficar automaticamente indisponível para novos empréstimos?
15. Como será registrado que o equipamento passou por manutenção e está novamente disponível?
16. O sistema deverá manter um histórico das manutenções realizadas?

## **3.4. Sobre prioridades de empréstimo**

17. Como será comprovado que o usuário está apresentando um TCC ou organizando um evento do campus?
18. Quem será responsável por aprovar a prioridade?
19. A prioridade permitirá que o usuário reserve um equipamento já solicitado por outra pessoa?
20. A prioridade terá preferência sobre todas as demais solicitações ou somente sobre solicitações comuns?
21. Como será definido o prazo de antecedência para pedidos prioritários?

## **3.5. Sobre usuários e permissões**

22. Como será realizado o cadastro dos estudantes, professores e técnicos?
23. O sistema deverá integrar-se ao sistema acadêmico do campus para identificar os perfis?
24. Como será feita a autenticação dos usuários?
25. Os técnicos poderão consultar e alterar todos os empréstimos?
26. Será necessário registrar qual técnico realizou cada operação?

## **3.6. Sobre equipamentos**

27. Como os equipamentos serão cadastrados no sistema?
28. Cada equipamento terá um código de patrimônio ou identificação individual?
29. O sistema deverá permitir cadastrar novos tipos de equipamentos além de notebooks, câmeras e projetores?
30. Será necessário registrar o estado de conservação dos equipamentos antes e depois dos empréstimos?

## **3.7. Sobre notificações**

31. Além dos cancelamentos realizados por técnicos, o sistema deverá enviar e-mails em outras situações, como confirmação de empréstimo, lembrete de devolução ou atraso?
32. Como será obtido e validado o endereço de e-mail dos usuários?
33. O sistema deverá informar ao técnico caso o envio do e-mail de cancelamento falhe?

## **3.8. Sobre regras operacionais e consultas**

34. O limite de dois empréstimos por pessoa considera dois equipamentos diferentes ou duas solicitações, independentemente da quantidade de equipamentos?
35. Um empréstimo cancelado pelo técnico libera imediatamente o limite de empréstimos do usuário?
36. A consulta de disponibilidade deverá permitir filtros por tipo de equipamento, data e horário?
37. A agenda diária deverá apresentar também os dados dos usuários ou somente os horários de retirada e devolução?
38. O horário de funcionamento das 8h às 20h inclui retiradas exatamente às 20h ou esse horário já representa o encerramento do atendimento?
39. Como deverão ser tratados feriados e recessos acadêmicos?

## **3.9. Sobre histórico e auditoria**

40. Quais informações deverão ser armazenadas no histórico de cada empréstimo?
41. Após os dois anos mínimos de retenção, os registros poderão ser excluídos automaticamente?
42. Será necessário manter um histórico de alterações, cancelamentos, renovações e manutenções?
43. Quem poderá consultar os registros históricos?

# **4. Considerações finais**

A entrevista permitiu identificar **14 histórias de usuário**, **5 requisitos não funcionais** e **43 dúvidas** para aprofundamento na próxima reunião.

As funcionalidades principais do EmprestaCampus estão relacionadas a:

- Solicitação e gerenciamento de empréstimos.
- Controle de permissões conforme o perfil do usuário.
- Validação de horários, duração e antecedência.
- Controle de disponibilidade e conflitos de agendamento.
- Limitação da quantidade de empréstimos por pessoa.
- Cancelamento de solicitações.
- Consulta de agendas e históricos.
- Controle de acesso e privacidade dos dados.

**Pontos que exigem maior atenção:** atrasos, renovações, manutenção e prioridades ainda não possuem regras suficientemente detalhadas para serem especificados como funcionalidades completas. Devem ser tratados como requisitos pendentes de definição, evitando assumir comportamentos que a cliente ainda não confirmou.

Também é importante destacar que a integração com sistemas acadêmicos, o cadastro de equipamentos e a autenticação foram incluídos como dúvidas, e não como requisitos confirmados, pois não foram definidos na entrevista.
