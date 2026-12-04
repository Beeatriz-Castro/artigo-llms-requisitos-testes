# **Documento de Requisitos — Sistema de Reservas do Restaurante Universitário (RU)**

Com base exclusivamente na entrevista com a Sra. Fátima, foram identificadas as seguintes histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Realizar reserva de refeição**

**Como** estudante, quero reservar uma refeição escolhendo o dia, o horário (almoço ou jantar) e o tipo de prato (tradicional ou vegetariano), **para** garantir minha alimentação no restaurante universitário.

Critérios de aceitação:

- Dado que o estudante esteja autenticado, quando acessar o sistema, então deverá poder selecionar uma data, uma refeição e um tipo de prato.
- Dado que exista vaga disponível, quando o estudante confirmar a reserva, então o sistema deverá registrar a reserva.
- Dado que não existam vagas disponíveis, quando o estudante tentar reservar, então o sistema deverá impedir a reserva.
- Dado que a data escolhida esteja fora do período permitido de sete dias, quando o estudante tentar reservar, então o sistema deverá impedir a operação.
- Dado que o estudante tente reservar almoço ou jantar em um domingo, quando solicitar a reserva, então o sistema deverá impedir a operação.
- Dado que o estudante tente reservar almoço de segunda a sábado, quando solicitar a reserva, então o sistema deverá permitir a operação, respeitando os demais critérios.
- Dado que o estudante tente reservar jantar de segunda a sexta, quando solicitar a reserva, então o sistema deverá permitir a operação, respeitando os demais critérios.

## **HU02 — Realizar reserva como servidor**

**Como** servidor (professor ou técnico), quero reservar refeições permitidas, **para** garantir minha alimentação no restaurante universitário.

Critérios de aceitação:

- Dado que o servidor esteja autenticado, quando acessar o sistema, então deverá poder realizar reservas de almoço.
- Dado que o servidor tente reservar um jantar, quando solicitar a reserva, então o sistema deverá impedir a operação.
- Dado que o servidor tente reservar uma refeição no sábado, quando solicitar a reserva, então o sistema deverá impedir a operação.
- Dado que o servidor tente reservar um almoço de segunda a sexta, quando solicitar a reserva, então o sistema deverá permitir a operação, respeitando os demais critérios.

## **HU03 — Respeitar os horários limite de reserva**

**Como** usuário do RU, quero realizar reservas dentro dos horários estabelecidos, **para** garantir que a cozinha tenha tempo de organizar a produção.

Critérios de aceitação:

- Dado que seja um dia de funcionamento do RU, quando o usuário tentar reservar almoço até as 9h do mesmo dia, então o sistema deverá permitir a reserva, caso as demais condições sejam atendidas.
- Dado que sejam 9h01 ou mais, quando o usuário tentar reservar almoço para o mesmo dia, então o sistema deverá impedir a operação.
- Dado que seja um dia de funcionamento do RU, quando o usuário tentar reservar jantar até as 15h do mesmo dia, então o sistema deverá permitir a reserva, caso as demais condições sejam atendidas.
- Dado que sejam 15h01 ou mais, quando o usuário tentar reservar jantar para o mesmo dia, então o sistema deverá impedir a operação.

## **HU04 — Garantir prioridade aos estudantes da assistência estudantil**

**Como** estudante da assistência estudantil, quero ter prioridade nas reservas, **para** garantir meu acesso à alimentação no restaurante universitário.

Critérios de aceitação:

- Dado que o estudante pertença à assistência estudantil, quando realizar uma reserva, então o sistema deverá reconhecer sua condição de prioridade.
- Dado que existam estudantes da assistência estudantil e outros estudantes disputando vagas, quando o sistema aplicar a prioridade, então deverá favorecer os estudantes prioritários.

*Observação: a forma de aplicação da prioridade não foi definida na entrevista e precisa ser detalhada.*

## **HU05 — Impedir reservas duplicadas**

**Como** usuário do RU, quero que o sistema impeça reservas duplicadas para a mesma refeição no mesmo dia, **para** evitar que uma pessoa reserve mais de uma vaga na mesma refeição.

Critérios de aceitação:

- Dado que o usuário já tenha uma reserva de almoço em determinado dia, quando tentar reservar outro almoço para o mesmo dia, então o sistema deverá impedir a operação.
- Dado que o usuário já tenha uma reserva de jantar em determinado dia, quando tentar reservar outro jantar para o mesmo dia, então o sistema deverá impedir a operação.
- Dado que o usuário tenha reservado almoço em determinado dia, quando tentar reservar jantar para o mesmo dia, então o sistema deverá permitir a operação, caso as demais condições sejam atendidas.

## **HU06 — Limitar a quantidade de reservas futuras**

**Como** usuário do RU, quero ter um limite de quatro refeições reservadas antecipadamente, **para** evitar reservas excessivas que não serão utilizadas.

Critérios de aceitação:

- Dado que o usuário tenha menos de quatro refeições futuras reservadas, quando solicitar uma nova reserva, então o sistema deverá permitir a operação, caso as demais condições sejam atendidas.
- Dado que o usuário já tenha quatro refeições futuras reservadas, quando tentar realizar outra reserva, então o sistema deverá impedir a operação.
- Dado que uma refeição reservada comece a ser servida, quando esse momento ocorrer, então ela deverá deixar de contar no limite de reservas futuras.
- Dado que o usuário cancele uma reserva, quando o cancelamento for realizado, então a vaga deverá ser liberada e a reserva deixará de contar no limite.

## **HU07 — Cancelar uma reserva**

**Como** usuário do RU, quero cancelar minhas reservas até o horário limite estabelecido, **para** liberar vagas que não serão utilizadas.

Critérios de aceitação:

- Dado que o usuário tenha uma reserva de almoço, quando solicitar o cancelamento até as 9h do mesmo dia, então o sistema deverá permitir o cancelamento.
- Dado que o usuário tenha uma reserva de jantar, quando solicitar o cancelamento até as 15h do mesmo dia, então o sistema deverá permitir o cancelamento.
- Dado que o horário limite de cancelamento tenha passado, quando o usuário tentar cancelar sua reserva, então o sistema deverá impedir a operação.
- Dado que o cancelamento seja realizado, quando a reserva for removida, então a vaga deverá ser disponibilizada novamente.

## **HU08 — Cancelar reservas administrativamente**

**Como** administrador do RU, quero cancelar reservas a qualquer momento, **para** lidar com situações excepcionais que afetem o funcionamento do restaurante.

Critérios de aceitação:

- Dado que exista uma reserva registrada, quando o administrador solicitar seu cancelamento, então o sistema deverá permitir a operação independentemente do horário.
- Dado que o administrador cancele uma reserva, quando a operação for concluída, então a vaga deverá ser liberada.
- Dado que ocorra uma situação que impeça o funcionamento de uma refeição, quando o administrador cancelar as reservas correspondentes, então o sistema deverá atualizar os registros afetados.

## **HU09 — Consultar as próprias reservas**

**Como** estudante ou servidor, quero visualizar minhas reservas, **para** acompanhar as refeições que agendei.

Critérios de aceitação:

- Dado que o usuário esteja autenticado, quando acessar a área de reservas, então o sistema deverá exibir somente as reservas pertencentes a ele.
- Dado que existam reservas cadastradas para o usuário, quando consultar suas reservas, então o sistema deverá apresentar as informações correspondentes.

## **HU10 — Receber confirmação por e-mail**

**Como** usuário do RU, quero receber uma confirmação por e-mail após realizar uma reserva, **para** ter um registro das refeições agendadas.

Critérios de aceitação:

- Dado que uma reserva seja realizada com sucesso, quando o sistema concluir o registro, então deverá enviar uma confirmação para o e-mail do usuário.
- Dado que a confirmação seja enviada, quando o usuário receber o e-mail, então a mensagem deverá apresentar o dia, a refeição e o tipo de prato reservado.

## **HU11 — Consultar quantitativos de refeições**

**Como** funcionário responsável pela cozinha, quero consultar a quantidade de pratos tradicionais e vegetarianos reservados por refeição e por dia, **para** planejar a preparação dos alimentos.

Critérios de aceitação:

- Dado que existam reservas para determinada data, quando a cozinha consultar os quantitativos, então o sistema deverá apresentar a quantidade de pratos tradicionais.
- Dado que existam reservas para determinada data, quando a cozinha consultar os quantitativos, então o sistema deverá apresentar a quantidade de pratos vegetarianos.
- Dado que existam reservas de almoço e jantar, quando os quantitativos forem consultados, então o sistema deverá apresentar os dados separadamente por refeição e por dia.

## **HU12 — Gerenciar a capacidade de vagas**

**Como** administrador do RU, quero definir a quantidade de vagas disponíveis para cada refeição, **para** controlar a capacidade de atendimento de acordo com a equipe e o estoque.

Critérios de aceitação:

- Dado que o administrador esteja configurando uma refeição, quando informar a quantidade de vagas disponíveis, então o sistema deverá registrar esse limite.
- Dado que todas as vagas de uma refeição tenham sido preenchidas, quando outro usuário tentar realizar uma reserva, então o sistema deverá impedir a operação.
- Dado que uma reserva seja cancelada, quando a vaga for liberada, então o sistema deverá permitir uma nova reserva, respeitando os demais critérios.

## **HU13 — Gerenciar alterações no funcionamento**

**Como** administrador do RU, quero ajustar o funcionamento do restaurante em feriados e semanas de eventos, **para** adequar as reservas aos dias e horários especiais.

Critérios de aceitação:

- Dado que exista um feriado ou evento que altere o funcionamento do RU, quando o administrador configurar a alteração, então o sistema deverá considerar as novas condições de funcionamento.
- Dado que exista uma alteração cadastrada, quando um usuário consultar ou tentar realizar uma reserva, então o sistema deverá respeitar as condições configuradas.

## **HU14 — Restringir o acesso às informações de reservas**

**Como** administrador do RU, quero visualizar a lista com os nomes das pessoas que realizaram reservas, **para** acompanhar e administrar os agendamentos.

Critérios de aceitação:

- Dado que o administrador esteja autenticado, quando acessar a lista de reservas, então o sistema deverá permitir a visualização dos nomes dos usuários.
- Dado que um estudante esteja autenticado, quando acessar suas reservas, então o sistema deverá exibir somente os próprios agendamentos.
- Dado que um estudante tente acessar a lista geral de reservas, quando solicitar essa informação, então o sistema deverá impedir o acesso.

## **HU15 — Atender pessoas com restrições alimentares**

**Como** pessoa com restrição alimentar ou alergia, quero informar minhas necessidades alimentares, **para** que o restaurante possa considerar essas condições no atendimento.

Critérios de aceitação:

- Dado que um usuário possua uma restrição alimentar ou alergia, quando informar essa condição ao sistema, então o sistema deverá registrar a informação.
- Dado que existam restrições alimentares registradas, quando a equipe responsável consultar as informações, então deverá conseguir identificar as necessidades dos usuários.

*Observação: a entrevista não detalha como as restrições serão cadastradas, consultadas ou utilizadas pela cozinha.*

## **HU16 — Aplicar consequências por ausência**

**Como** administrador do RU, quero identificar usuários que reservam refeições e não comparecem, **para** aplicar consequências e evitar reservas não utilizadas.

Critérios de aceitação:

- Dado que um usuário tenha realizado uma reserva e não compareça à refeição, quando a ausência for identificada, então o sistema deverá permitir o registro dessa ocorrência.
- Dado que existam ocorrências de ausência registradas, quando o administrador consultar o histórico, então deverá conseguir identificar os usuários envolvidos.

*Observação: a entrevista não define quais consequências serão aplicadas nem como será confirmada a ausência.*

## **HU17 — Utilizar o sistema como administrador sem realizar reservas**

**Como** administrador do RU, quero acompanhar as reservas sem precisar realizar agendamentos, **para** administrar o funcionamento do restaurante.

Critérios de aceitação:

- Dado que o usuário possua perfil de administrador, quando acessar o sistema, então deverá conseguir acompanhar as informações de reservas.
- Dado que o usuário possua perfil de administrador, quando utilizar o sistema, então não deverá precisar realizar reservas para acompanhar o RU.

# **2. Requisitos não funcionais**

Os requisitos não funcionais identificados na entrevista estão relacionados a desempenho, disponibilidade, segurança, acessibilidade e confiabilidade.

| ID    | Categoria       | Requisito não funcional                                                                                                   |
| ----- | --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho      | O sistema deve suportar pelo menos mil usuários acessando simultaneamente, especialmente próximo das 9h.                  |
| RNF02 | Disponibilidade | O sistema deve permanecer disponível durante os períodos de maior acesso, sem cair com a quantidade de usuários prevista. |
| RNF03 | Segurança       | O sistema deve restringir a visualização da lista geral de nomes dos usuários que realizaram reservas à administração.    |
| RNF04 | Segurança       | Cada estudante deve visualizar somente suas próprias reservas.                                                            |
| RNF05 | Acessibilidade  | O sistema deve ser compatível com leitores de tela utilizados por estudantes cegos em dispositivos móveis.                |
| RNF06 | Confiabilidade  | O sistema deve manter informações consistentes sobre reservas, vagas disponíveis e cancelamentos.                         |
| RNF07 | Usabilidade     | O sistema deve permitir que os usuários realizem reservas escolhendo data, refeição e tipo de prato.                      |

**Observação:** RNF06 e RNF07 são requisitos derivados das necessidades operacionais descritas na entrevista. A cliente não estabeleceu métricas específicas para eles.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas estão organizadas por assunto para facilitar a validação dos requisitos e evitar interpretações equivocadas durante o desenvolvimento.

## **3.1. Prioridade dos estudantes da assistência estudantil**

1. Como exatamente funcionará a prioridade dos estudantes da assistência estudantil?
2. Esses estudantes terão vagas reservadas exclusivamente para eles?
3. A prioridade será aplicada antes da abertura das reservas para os demais estudantes ou durante todo o período?
4. Caso sobrem vagas prioritárias, elas serão disponibilizadas aos demais estudantes?
5. Como o sistema identificará quais estudantes pertencem à assistência estudantil?

## **3.2. Limite de reservas**

6. O limite de quatro refeições considera almoço e jantar juntos ou quatro reservas de cada tipo?
7. O limite de quatro reservas vale para todos os usuários ou apenas para estudantes?
8. Quando uma refeição começa a ser servida, a reserva deixa automaticamente de contar no limite?
9. Uma reserva cancelada libera imediatamente uma vaga e uma possibilidade de nova reserva?
10. Caso o usuário tenha quatro reservas e uma delas esteja prestes a começar, ele poderá realizar outra reserva imediatamente após o início do serviço?

## **3.3. Faltas e consequências**

11. Como será identificada a ausência de uma pessoa que realizou uma reserva?
12. Será necessário algum procedimento de confirmação de presença, como leitura de QR Code ou apresentação de identificação?
13. Quais consequências serão aplicadas a quem reservar e não comparecer?
14. Quantas faltas serão permitidas antes da aplicação de uma penalidade?
15. Por quanto tempo a penalidade permanecerá válida?
16. O usuário poderá apresentar justificativa para uma ausência?

## **3.4. Restrições alimentares e alergias**

17. Quais tipos de restrições alimentares deverão ser cadastrados?
18. O próprio usuário poderá cadastrar e atualizar suas restrições?
19. A cozinha terá acesso às informações individuais de restrições alimentares?
20. O sistema deverá impedir reservas de pratos incompatíveis com as restrições cadastradas?
21. Como serão tratadas alergias graves e situações que exigem cuidados especiais?
22. Será necessário oferecer opções de pratos específicos além do tradicional e do vegetariano?

## **3.5. Capacidade e disponibilidade das refeições**

23. A quantidade de vagas será definida separadamente para almoço e jantar?
24. As vagas serão divididas entre pratos tradicionais e vegetarianos ou haverá um limite geral por refeição?
25. Quem poderá cadastrar e alterar a quantidade de vagas?
26. Será possível alterar a capacidade depois que as reservas começarem?
27. Se a capacidade for reduzida e o número de reservas já ultrapassar o novo limite, como o sistema deverá agir?

## **3.6. Cancelamentos e notificações**

28. Quando a administração cancelar uma reserva, o usuário deverá receber um e-mail informando o cancelamento?
29. O sistema deverá enviar notificações quando houver alterações no funcionamento?
30. O sistema deverá registrar quem realizou cada cancelamento administrativo e o motivo?
31. Em caso de cancelamento de uma refeição inteira, todos os usuários reservados deverão ser notificados?
32. A divulgação pelo Instagram continuará sendo realizada manualmente ou a cliente espera alguma integração?

## **3.7. Funcionamento em feriados e eventos**

33. Como serão cadastradas as alterações de funcionamento em feriados e semanas de eventos?
34. Será possível definir horários e capacidades diferentes para datas especiais?
35. O administrador poderá fechar apenas uma refeição de determinado dia, mantendo a outra funcionando?
36. Como serão tratadas as reservas que já foram realizadas antes de uma alteração no funcionamento?
37. O usuário deverá ser avisado quando uma reserva for afetada por uma alteração?

## **3.8. Usuários e permissões**

38. Como será realizado o cadastro dos estudantes e servidores?
39. O sistema utilizará login institucional?
40. Quais perfis de acesso existirão além de estudante, servidor e administrador?
41. A cozinha terá um perfil próprio para consultar os quantitativos de refeições?
42. Os servidores também poderão consultar somente as próprias reservas, assim como os estudantes?
43. A administração poderá consultar informações individuais sobre restrições alimentares?

## **3.9. E-mails e relatórios**

44. O que deverá acontecer caso o envio do e-mail de confirmação falhe?
45. O usuário poderá solicitar novamente o envio da confirmação?
46. A cozinha precisará consultar os quantitativos em tempo real ou em horários específicos?
47. Será necessário exportar os quantitativos para PDF, Excel ou outro formato?
48. A administração precisará de relatórios históricos de reservas, cancelamentos, faltas e consumo?

## **3.10. Requisitos não funcionais**

49. As mil pessoas simultâneas são o mínimo esperado ou existe uma previsão de crescimento?
50. Existe um tempo máximo aceitável para concluir uma reserva?
51. O sistema deverá funcionar em quais navegadores e sistemas operacionais?
52. Além dos leitores de tela em celulares, existem outras necessidades de acessibilidade?
53. O sistema deverá estar disponível 24 horas por dia ou apenas nos períodos de funcionamento do RU?
54. Existe alguma exigência institucional relacionada à proteção de dados pessoais e à LGPD?
55. Será necessário manter histórico e cópias de segurança das reservas?

# **4. Considerações finais**

A entrevista permitiu identificar os principais objetivos do sistema: controlar reservas, organizar a produção de refeições, evitar desperdícios e garantir maior previsibilidade para o restaurante universitário.

Entretanto, alguns pontos ainda precisam ser esclarecidos antes de iniciar o desenvolvimento.

**Pontos que merecem maior prioridade na próxima reunião:**

1. **Prioridade da assistência estudantil:** a cliente considera esse requisito importante, mas não definiu sua regra de funcionamento.
2. **Consequências por ausência:** é necessário estabelecer como as faltas serão identificadas e quais penalidades serão aplicadas.
3. **Restrições alimentares:** é preciso detalhar como as informações serão cadastradas e utilizadas pela cozinha.
4. **Limite de quatro reservas:** falta esclarecer se o limite é individual para cada tipo de refeição ou conjunto.
5. **Capacidade das refeições:** é necessário definir se as vagas serão separadas por tipo de prato.
6. **Perfis de acesso:** é importante estabelecer as permissões específicas da administração e da cozinha.

Também será importante validar os critérios de desempenho, principalmente a capacidade de suportar mil acessos simultâneos, e estabelecer critérios mensuráveis para os requisitos de disponibilidade e acessibilidade.

**Conclusão:** os requisitos levantados fornecem uma boa base para a primeira versão do sistema, mas as dúvidas identificadas precisam ser discutidas com a cliente para evitar ambiguidades, retrabalho e comportamentos diferentes dos esperados durante a implementação.
