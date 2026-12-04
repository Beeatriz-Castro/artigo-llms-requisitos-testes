# **Especificação de Requisitos — RU Agendado**

Com base exclusivamente nas informações apresentadas na entrevista com a Sra. Fátima, segue uma primeira versão da especificação de requisitos do sistema RU Agendado.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Realizar reserva de refeição**

**Como** estudante ou servidor da universidade, **quero** reservar uma refeição no restaurante universitário, **para** garantir minha alimentação no dia desejado.

**Critérios de aceitação:**

- Dado que o usuário esteja autenticado, quando selecionar uma data disponível, o tipo de refeição e o prato desejado, então o sistema deve permitir a realização da reserva.
- Dado que o usuário seja estudante, quando escolher almoço ou jantar em um dia de funcionamento, então o sistema deve permitir a reserva, respeitando as demais regras.
- Dado que o usuário seja servidor, quando tentar reservar um jantar, então o sistema deve impedir a operação.
- Dado que o usuário seja servidor, quando tentar reservar uma refeição no sábado, então o sistema deve impedir a operação.
- Dado que o RU esteja fechado no domingo, quando qualquer usuário tentar reservar uma refeição nesse dia, então o sistema deve impedir a operação.

## **HU02 — Consultar dias e horários de funcionamento**

**Como** usuário do RU, **quero** visualizar os dias e horários de funcionamento, **para** saber quando posso realizar minhas refeições.

**Critérios de aceitação:**

- Dado que seja de segunda a sábado, quando o usuário consultar os horários, então o sistema deve apresentar o almoço das 11h às 14h.
- Dado que seja de segunda a sexta, quando o usuário consultar os horários, então o sistema deve apresentar o jantar das 17h às 19h.
- Dado que seja domingo, quando o usuário consultar o funcionamento, então o sistema deve informar que o RU está fechado.

## **HU03 — Respeitar os prazos de reserva**

**Como** usuário do RU, **quero** realizar reservas dentro dos prazos estabelecidos, **para** garantir que minha refeição seja contabilizada pela cozinha.

**Critérios de aceitação:**

- Dado que o usuário queira reservar um almoço, quando realizar a reserva até as 9h do mesmo dia, então o sistema deve permitir a operação, desde que as demais condições sejam atendidas.
- Dado que o usuário queira reservar um almoço, quando tentar reservar após as 9h, então o sistema deve impedir a operação.
- Dado que o usuário queira reservar um jantar, quando realizar a reserva até as 15h do mesmo dia, então o sistema deve permitir a operação, desde que as demais condições sejam atendidas.
- Dado que o usuário queira reservar um jantar, quando tentar reservar após as 15h, então o sistema deve impedir a operação.
- Dado que o usuário queira reservar uma refeição com mais de sete dias de antecedência, quando tentar realizar a reserva, então o sistema deve impedir a operação.
- Dado que o usuário queira reservar uma refeição para exatamente sete dias à frente, quando realizar a reserva, então o sistema deve permitir a operação, desde que as demais condições sejam atendidas.

## **HU04 — Garantir prioridade aos alunos da assistência estudantil**

**Como** aluno da assistência estudantil, **quero** ter prioridade nas reservas, **para** garantir meu acesso à alimentação no restaurante universitário.

**Critérios de aceitação:**

- Dado que um aluno pertença à assistência estudantil, quando realizar uma reserva, então o sistema deve reconhecer sua condição de prioridade.
- Dado que existam alunos da assistência estudantil e outros usuários disputando vagas, quando ocorrer a distribuição das vagas, então o sistema deve considerar a prioridade desses alunos.

**Observação:** A forma de aplicação da prioridade não foi definida na entrevista e precisa ser detalhada com a cliente.

## **HU05 — Impedir reservas duplicadas**

**Como** usuário do RU, **quero** que o sistema impeça reservas duplicadas para a mesma refeição, **para** evitar o uso indevido das vagas.

**Critérios de aceitação:**

- Dado que o usuário já tenha uma reserva de almoço em determinado dia, quando tentar reservar outro almoço na mesma data, então o sistema deve impedir a operação.
- Dado que o usuário já tenha uma reserva de jantar em determinado dia, quando tentar reservar outro jantar na mesma data, então o sistema deve impedir a operação.
- Dado que o usuário tenha uma reserva de almoço, quando reservar um jantar no mesmo dia, então o sistema deve permitir a operação, desde que as demais condições sejam atendidas.

## **HU06 — Controlar a quantidade de vagas disponíveis**

**Como** responsável pela administração do RU, **quero** definir a quantidade de vagas por refeição, **para** controlar a capacidade de atendimento conforme a equipe e o estoque.

**Critérios de aceitação:**

- Dado que uma refeição tenha uma quantidade de vagas definida, quando um usuário realizar uma reserva válida, então o sistema deve contabilizar a vaga utilizada.
- Dado que todas as vagas de uma refeição estejam ocupadas, quando outro usuário tentar reservar, então o sistema deve impedir a operação.
- Dado que uma reserva seja cancelada, quando o cancelamento for efetivado, então o sistema deve liberar a vaga correspondente.

## **HU07 — Limitar a quantidade de reservas futuras por pessoa**

**Como** usuário do RU, **quero** ter um limite de quatro refeições reservadas para datas futuras, **para** evitar reservas excessivas que possam prejudicar outros usuários.

**Critérios de aceitação:**

- Dado que o usuário tenha menos de quatro refeições reservadas para datas futuras, quando realizar uma nova reserva válida, então o sistema deve permitir a operação.
- Dado que o usuário já tenha quatro refeições reservadas para datas futuras, quando tentar realizar outra reserva, então o sistema deve impedir a operação.
- Dado que uma refeição reservada comece a ser servida, quando esse momento ocorrer, então a reserva não deve mais contar para o limite de quatro refeições futuras.
- Dado que o usuário cancele uma reserva, quando o cancelamento for efetivado, então a reserva deve deixar de contar para o limite.

## **HU08 — Cancelar reserva pelo usuário**

**Como** usuário do RU, **quero** cancelar minhas reservas dentro do prazo permitido, **para** liberar vagas quando não puder comparecer.

**Critérios de aceitação:**

- Dado que o usuário tenha uma reserva de almoço, quando solicitar o cancelamento até as 9h do mesmo dia, então o sistema deve permitir o cancelamento.
- Dado que o usuário tenha uma reserva de jantar, quando solicitar o cancelamento até as 15h do mesmo dia, então o sistema deve permitir o cancelamento.
- Dado que o usuário tenha uma reserva de almoço, quando tentar cancelar após as 9h, então o sistema deve impedir o cancelamento.
- Dado que o usuário tenha uma reserva de jantar, quando tentar cancelar após as 15h, então o sistema deve impedir o cancelamento.
- Dado que o cancelamento seja efetivado, quando a operação for concluída, então o sistema deve liberar a vaga e atualizar a quantidade de reservas do usuário.

## **HU09 — Cancelar reservas pela administração**

**Como** administrador do RU, **quero** cancelar reservas de refeições a qualquer momento, **para** lidar com situações excepcionais que impeçam o funcionamento normal do restaurante.

**Critérios de aceitação:**

- Dado que exista uma reserva ativa, quando o administrador solicitar seu cancelamento, então o sistema deve permitir a operação independentemente do horário.
- Dado que o administrador cancele uma reserva, quando a operação for concluída, então o sistema deve atualizar a disponibilidade de vagas.
- Dado que uma refeição seja cancelada pela administração, quando a operação for efetivada, então o sistema deve atualizar os dados utilizados pela cozinha.

## **HU10 — Receber confirmação da reserva por e-mail**

**Como** usuário do RU, **quero** receber uma confirmação por e-mail após realizar uma reserva, **para** ter um registro das informações da refeição escolhida.

**Critérios de aceitação:**

- Dado que uma reserva tenha sido realizada com sucesso, quando o sistema concluir a operação, então deve enviar uma confirmação para o e-mail do usuário.
- Dado que o usuário receba a confirmação, quando consultar o e-mail, então deve encontrar o dia, o tipo de refeição e o prato escolhido.

## **HU11 — Consultar informações das reservas pela cozinha**

**Como** equipe da cozinha, **quero** consultar a quantidade de pratos tradicionais e vegetarianos reservados para cada refeição de cada dia, **para** planejar a preparação dos alimentos.

**Critérios de aceitação:**

- Dado que existam reservas para determinado dia e refeição, quando a cozinha consultar os dados, então o sistema deve apresentar a quantidade de pratos tradicionais reservados.
- Dado que existam reservas para determinado dia e refeição, quando a cozinha consultar os dados, então o sistema deve apresentar a quantidade de pratos vegetarianos reservados.
- Dado que existam cancelamentos, quando a cozinha consultar os dados, então as quantidades apresentadas devem refletir as reservas válidas.

## **HU12 — Consultar reservas pessoais**

**Como** estudante ou servidor, **quero** visualizar minhas próprias reservas, **para** acompanhar as refeições que agendei.

**Critérios de aceitação:**

- Dado que o usuário esteja autenticado, quando acessar sua área de reservas, então o sistema deve apresentar somente as reservas pertencentes a ele.
- Dado que existam reservas de outros usuários, quando o usuário consultar suas reservas, então o sistema não deve apresentar os dados pessoais dessas outras pessoas.

## **HU13 — Consultar lista geral de reservas**

**Como** administrador do RU, **quero** consultar a lista de pessoas que realizaram reservas, **para** acompanhar e administrar a demanda do restaurante.

**Critérios de aceitação:**

- Dado que o administrador esteja autenticado, quando acessar a lista de reservas, então o sistema deve apresentar os nomes das pessoas que reservaram.
- Dado que um estudante ou servidor tente acessar a lista geral, quando solicitar a consulta, então o sistema deve impedir o acesso.

## **HU14 — Gerenciar restrições alimentares e alergias**

**Como** usuário com restrição alimentar ou alergia, **quero** informar minhas necessidades alimentares, **para** que o RU possa considerar essas necessidades no atendimento.

**Critérios de aceitação:**

- Dado que um usuário possua restrição alimentar ou alergia, quando informar essa condição ao sistema, então o sistema deve disponibilizar essa informação para consideração no atendimento.
- Dado que existam usuários com restrições alimentares, quando a equipe responsável consultar as informações necessárias, então deve conseguir identificar as necessidades desses usuários.

**Observação:** A entrevista não esclarece como as restrições serão cadastradas, consultadas ou atendidas.

## **HU15 — Aplicar consequências para ausência em refeições reservadas**

**Como** administrador do RU, **quero** registrar ou controlar as ausências de usuários que realizaram reservas, **para** evitar reservas sem comparecimento.

**Critérios de aceitação:**

- Dado que um usuário tenha realizado uma reserva e não compareça à refeição, quando a ausência for identificada, então o sistema deve permitir que essa ocorrência seja considerada.
- Dado que um usuário acumule ausências, quando forem aplicadas as regras administrativas, então o sistema deve permitir a aplicação das consequências estabelecidas.

**Observação:** A consequência pelo não comparecimento não foi definida pela cliente.

## **HU16 — Alterar o funcionamento em feriados e semanas de evento**

**Como** administrador do RU, **quero** configurar alterações excepcionais no funcionamento, **para** adaptar o sistema aos horários e dias especiais de atendimento.

**Critérios de aceitação:**

- Dado que exista um feriado ou uma semana de evento, quando o administrador informar uma alteração no funcionamento, então o sistema deve considerar a configuração excepcional.
- Dado que exista uma alteração de funcionamento cadastrada, quando o usuário consultar as opções de reserva, então o sistema deve apresentar a disponibilidade conforme a configuração excepcional.

# **2. Requisitos não funcionais**

Os requisitos não funcionais representam características de qualidade, segurança, desempenho e acessibilidade que o sistema deve atender.

| ID    | Requisito não funcional | Descrição                                                                                                   |
| ----- | ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho              | O sistema deve suportar pelo menos 1.000 usuários acessando simultaneamente, especialmente próximo das 9h.  |
| RNF02 | Disponibilidade         | O sistema não deve cair durante os períodos de acesso simultâneo dos usuários.                              |
| RNF03 | Segurança               | A lista geral com os nomes dos usuários que realizaram reservas deve ser acessível somente à administração. |
| RNF04 | Privacidade             | Cada aluno deve visualizar somente suas próprias reservas.                                                  |
| RNF05 | Acessibilidade          | O sistema deve ser compatível com leitores de tela utilizados por alunos cegos em dispositivos móveis.      |
| RNF06 | Compatibilidade         | O sistema deve funcionar em dispositivos móveis, considerando o uso de leitores de tela nesses aparelhos.   |

**Observação:** Não foram informados requisitos específicos de disponibilidade percentual, tempo máximo de resposta, criptografia, recuperação de falhas ou tecnologias obrigatórias. Esses pontos devem ser esclarecidos posteriormente.

# **3. Dúvidas para a próxima reunião com a cliente**

As perguntas abaixo foram organizadas por assunto para facilitar a validação dos requisitos e evitar interpretações incorretas durante o desenvolvimento.

## **3.1. Prioridade dos alunos da assistência estudantil**

1. Como a prioridade dos alunos da assistência estudantil deve funcionar na prática?
2. Esses alunos terão vagas reservadas exclusivamente para eles ou terão preferência apenas quando houver disputa por vagas?
3. Como o sistema identificará quem pertence à assistência estudantil?
4. A prioridade será aplicada igualmente para almoço e jantar?

## **3.2. Consequências pelo não comparecimento**

5. Qual consequência será aplicada ao usuário que reservar uma refeição e não comparecer?
6. Quantas faltas serão necessárias para aplicar uma penalidade?
7. A penalidade será uma suspensão temporária das reservas ou outra medida?
8. Por quanto tempo o usuário ficará sujeito à penalidade?
9. Como será registrado o comparecimento dos usuários?
10. O usuário poderá justificar uma ausência?

## **3.3. Restrições alimentares e alergias**

11. Como o usuário deverá informar suas restrições alimentares e alergias?
12. Quais tipos de restrições deverão ser cadastrados?
13. A cozinha deverá receber uma lista individual dos usuários com restrições ou apenas a quantidade de refeições especiais necessárias?
14. O sistema deverá impedir reservas de pratos que contenham ingredientes aos quais o usuário seja alérgico?
15. Quem será responsável por analisar e atender às restrições alimentares?

## **3.4. Capacidade e quantidade de vagas**

16. Quem será responsável por cadastrar e alterar a quantidade de vagas de cada refeição?
17. A quantidade de vagas será definida separadamente para almoço e jantar?
18. Haverá limites diferentes para pratos tradicionais e vegetarianos?
19. A administração poderá aumentar ou diminuir a quantidade de vagas depois que as reservas começarem?
20. Caso a quantidade de vagas seja reduzida abaixo do número de reservas já realizadas, como o sistema deverá proceder?

## **3.5. Cancelamentos**

21. Quando a administração cancelar uma refeição ou uma reserva, o usuário deverá receber um e-mail de aviso?
22. Quando a administração cancelar uma refeição inteira, todas as reservas daquela refeição deverão ser canceladas automaticamente?
23. O usuário poderá realizar uma nova reserva depois de ter uma reserva cancelada pela administração?
24. A administração precisará informar o motivo do cancelamento?

## **3.6. Funcionamento excepcional**

25. Como serão cadastradas as alterações de funcionamento em feriados e semanas de evento?
26. Quem poderá realizar essas alterações?
27. As alterações poderão modificar os horários, os dias de funcionamento e os tipos de refeições disponíveis?
28. Os usuários deverão receber notificações quando houver mudanças no funcionamento?
29. As alterações excepcionais poderão ser cadastradas com antecedência?

## **3.7. Cadastro e acesso dos usuários**

30. Como os estudantes e servidores serão cadastrados no sistema?
31. O acesso será realizado utilizando matrícula institucional, CPF, e-mail ou outro identificador?
32. O sistema deverá integrar-se ao sistema acadêmico ou administrativo da universidade?
33. Como será identificado se um usuário é estudante, professor ou técnico?
34. A administração terá diferentes níveis de acesso ou todos os administradores terão as mesmas permissões?

## **3.8. E-mails e notificações**

35. O e-mail será enviado apenas quando uma reserva for realizada ou também em cancelamentos e alterações?
36. O que deverá acontecer se o envio do e-mail falhar?
37. O usuário poderá alterar o endereço de e-mail cadastrado?
38. A confirmação deverá conter outras informações além do dia, da refeição e do prato escolhido?

## **3.9. Relatórios e informações da cozinha**

39. A cozinha precisará visualizar somente a quantidade de pratos ou também uma lista de pessoas com reservas?
40. A administração precisará de relatórios sobre quantidade de reservas, cancelamentos e ausências?
41. Será necessário exportar os dados para planilhas ou arquivos PDF?
42. A cozinha deverá visualizar os dados atualizados em tempo real?

## **3.10. Segurança, acessibilidade e desempenho**

43. Quais funcionários poderão consultar os nomes dos usuários que realizaram reservas?
44. Será necessário registrar o histórico de ações realizadas pelos administradores?
45. Quais leitores de tela e sistemas operacionais móveis precisam ser suportados?
46. Existe alguma exigência específica de acessibilidade que o sistema deverá seguir?
47. Além de suportar 1.000 usuários simultâneos, existe um tempo máximo esperado para concluir uma reserva?
48. O sistema deverá continuar funcionando caso ocorra alguma falha temporária de conexão ou servidor?

# **4. Considerações finais**

A entrevista permitiu identificar os principais objetivos do RU Agendado: organizar as reservas, controlar a quantidade de refeições, reduzir desperdícios, evitar falta de alimentos e garantir maior previsibilidade para a cozinha.

Entretanto, alguns pontos ainda precisam de esclarecimento antes de iniciar o desenvolvimento.

**Pontos que exigem maior atenção:**

1. **Prioridade da assistência estudantil:** a cliente considera esse requisito importante, mas ainda não definiu como será aplicado.
2. **Ausência dos usuários:** existe a necessidade de penalizar faltas, mas não há definição das consequências.
3. **Restrições alimentares:** é necessário detalhar como serão registradas e como a cozinha receberá essas informações.
4. **Capacidade das refeições:** é preciso definir como serão administradas as vagas e os limites por tipo de prato.
5. **Segurança e privacidade:** é necessário estabelecer os perfis e as permissões de acesso.
6. **Funcionamento excepcional:** devem ser detalhadas as regras para feriados e semanas de evento.

**Conclusão:** as histórias de usuário apresentadas representam uma primeira versão dos requisitos funcionais e não funcionais. Os pontos identificados como dúvidas devem ser discutidos com a cliente na próxima reunião para evitar decisões baseadas em suposições e garantir que o sistema atenda às necessidades reais do restaurante universitário.
