# **Especificação de Requisitos — RU Agendado**

Com base exclusivamente na entrevista com a Sra. Fátima, a seguir estão as histórias de usuário, os requisitos não funcionais e as dúvidas que precisam ser esclarecidas na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Realizar reserva de refeição**

**Como** estudante ou servidor, **quero** realizar uma reserva informando o dia, a refeição e o tipo de prato, **para** garantir minha alimentação no restaurante universitário.

Critérios de aceitação:

- Dado que o usuário esteja autenticado, quando selecionar uma data, uma refeição e um tipo de prato, então o sistema deve permitir realizar a reserva, respeitando as regras estabelecidas.
- Dado que o usuário escolha almoço, quando selecionar um prato tradicional ou vegetariano, então o sistema deve registrar o tipo de prato escolhido.
- Dado que o usuário seja estudante, quando escolher almoço ou jantar em um dia permitido, então o sistema deve permitir a reserva.
- Dado que o usuário seja servidor, quando tentar reservar um jantar, então o sistema deve impedir a operação.
- Dado que o usuário seja servidor, quando tentar reservar uma refeição no sábado, então o sistema deve impedir a operação.
- Dado que o RU esteja fechado no domingo, quando qualquer usuário tentar reservar uma refeição nesse dia, então o sistema deve impedir a operação.

## **HU02 — Respeitar os dias e horários de funcionamento**

**Como** usuário do RU, **quero** realizar reservas somente nos dias e horários de funcionamento, **para** evitar reservas em períodos nos quais o restaurante esteja fechado.

Critérios de aceitação:

- Dado que seja um dia de segunda a sábado, quando um estudante tentar reservar almoço, então o sistema deve permitir a reserva, desde que os demais critérios sejam atendidos.
- Dado que seja de segunda a sexta, quando um estudante tentar reservar jantar, então o sistema deve permitir a reserva, desde que os demais critérios sejam atendidos.
- Dado que seja sábado, quando um estudante tentar reservar jantar, então o sistema deve impedir a operação.
- Dado que seja domingo, quando um usuário tentar reservar qualquer refeição, então o sistema deve impedir a operação.

## **HU03 — Respeitar os prazos de reserva**

**Como** usuário do RU, **quero** realizar reservas dentro dos prazos estabelecidos, **para** que a cozinha consiga planejar a preparação das refeições.

Critérios de aceitação:

- Dado que o usuário queira reservar almoço, quando realizar a reserva até as 9h do mesmo dia, então o sistema deve permitir a operação, caso existam vagas.
- Dado que o usuário queira reservar almoço, quando tentar reservar após as 9h, então o sistema deve impedir a operação.
- Dado que o usuário queira reservar jantar, quando realizar a reserva até as 15h do mesmo dia, então o sistema deve permitir a operação, caso existam vagas.
- Dado que o usuário queira reservar jantar, quando tentar reservar após as 15h, então o sistema deve impedir a operação.
- Dado que o usuário queira reservar uma refeição, quando selecionar uma data com mais de sete dias de antecedência, então o sistema deve impedir a reserva.
- Dado que o usuário queira reservar uma refeição para exatamente sete dias à frente, quando realizar a solicitação, então o sistema deve permitir a reserva, respeitando as demais regras.

## **HU04 — Impedir reservas duplicadas**

**Como** usuário do RU, **quero** ter apenas uma reserva por refeição em cada dia, **para** evitar duplicidade e desperdício de alimentos.

Critérios de aceitação:

- Dado que o usuário já tenha reservado um almoço em determinado dia, quando tentar reservar outro almoço na mesma data, então o sistema deve impedir a operação.
- Dado que o usuário já tenha reservado um jantar em determinado dia, quando tentar reservar outro jantar na mesma data, então o sistema deve impedir a operação.
- Dado que o usuário tenha reservado almoço em determinado dia, quando tentar reservar jantar na mesma data, então o sistema deve permitir a operação, caso os demais critérios sejam atendidos.

## **HU05 — Controlar a quantidade máxima de reservas futuras**

**Como** usuário do RU, **quero** que o sistema limite minhas reservas futuras a quatro refeições, **para** evitar reservas excessivas e desperdício de alimentos.

Critérios de aceitação:

- Dado que o usuário tenha menos de quatro reservas futuras, quando realizar uma nova reserva, então o sistema deve permitir a operação, caso os demais critérios sejam atendidos.
- Dado que o usuário já tenha quatro reservas futuras, quando tentar realizar outra reserva, então o sistema deve impedir a operação.
- Dado que uma refeição reservada comece a ser servida, quando esse momento chegar, então a reserva deve deixar de contar no limite de quatro reservas futuras.
- Dado que o usuário cancele uma reserva, quando o cancelamento for realizado, então a vaga deve ser liberada e o limite de reservas futuras deve ser atualizado.

## **HU06 — Controlar a capacidade de cada refeição**

**Como** administrador do RU, **quero** definir a quantidade de vagas disponíveis para cada refeição, **para** controlar a capacidade de atendimento do restaurante.

Critérios de aceitação:

- Dado que o administrador tenha definido a quantidade de vagas de uma refeição, quando os usuários realizarem reservas, então o sistema deve contabilizar as vagas ocupadas.
- Dado que ainda existam vagas disponíveis, quando um usuário realizar uma reserva válida, então o sistema deve permitir a operação.
- Dado que todas as vagas estejam ocupadas, quando um usuário tentar realizar uma nova reserva, então o sistema deve impedir a operação.
- Dado que uma reserva seja cancelada, quando a vaga for liberada, então o sistema deve disponibilizá-la para outra reserva.

## **HU07 — Priorizar estudantes da assistência estudantil**

**Como** estudante da assistência estudantil, **quero** ter prioridade nas reservas, **para** garantir meu acesso às refeições das quais dependo.

Critérios de aceitação:

- Dado que o usuário seja estudante da assistência estudantil, quando realizar uma reserva, então o sistema deve reconhecer sua condição de prioridade.
- Dado que existam estudantes da assistência estudantil realizando reservas, quando houver disputa por vagas, então o sistema deve aplicar a prioridade estabelecida para esse grupo.

*Observação: a forma de aplicação da prioridade ainda precisa ser definida com a cliente.*

## **HU08 — Cancelar reserva pelo usuário**

**Como** usuário do RU, **quero** cancelar minhas próprias reservas dentro do prazo permitido, **para** liberar vagas que não utilizarei.

Critérios de aceitação:

- Dado que o usuário possua uma reserva de almoço, quando solicitar o cancelamento até as 9h do dia da refeição, então o sistema deve permitir o cancelamento.
- Dado que o usuário possua uma reserva de jantar, quando solicitar o cancelamento até as 15h do dia da refeição, então o sistema deve permitir o cancelamento.
- Dado que o usuário tente cancelar uma reserva de almoço após as 9h, então o sistema deve impedir o cancelamento pelo usuário.
- Dado que o usuário tente cancelar uma reserva de jantar após as 15h, então o sistema deve impedir o cancelamento pelo usuário.
- Dado que uma reserva seja cancelada, quando o cancelamento for concluído, então a vaga deve ser liberada.

## **HU09 — Cancelar reservas pela administração**

**Como** administrador do RU, **quero** cancelar reservas a qualquer momento, **para** lidar com situações excepcionais que impeçam o funcionamento normal do restaurante.

Critérios de aceitação:

- Dado que exista uma reserva ativa, quando o administrador solicitar seu cancelamento, então o sistema deve permitir a operação independentemente do horário.
- Dado que o administrador cancele uma reserva, quando a operação for concluída, então a vaga correspondente deve ser liberada.
- Dado que ocorra uma situação que exija o cancelamento de reservas, quando o administrador realizar a operação, então o sistema deve atualizar as reservas afetadas.

## **HU10 — Receber confirmação por e-mail**

**Como** usuário do RU, **quero** receber uma confirmação por e-mail após realizar uma reserva, **para** ter um registro das refeições agendadas.

Critérios de aceitação:

- Dado que uma reserva tenha sido realizada com sucesso, quando o sistema concluir a operação, então deve enviar uma confirmação para o e-mail do usuário.
- Dado que o sistema envie a confirmação, quando o usuário receber o e-mail, então a mensagem deve conter o dia, a refeição e o tipo de prato reservado.

## **HU11 — Consultar minhas reservas**

**Como** estudante ou servidor, **quero** consultar minhas próprias reservas, **para** acompanhar as refeições que agendei.

Critérios de aceitação:

- Dado que o usuário esteja autenticado, quando acessar suas reservas, então o sistema deve apresentar somente as reservas pertencentes a ele.
- Dado que o usuário tenha realizado reservas, quando consultar sua lista, então o sistema deve apresentar as informações das respectivas refeições.

## **HU12 — Consultar quantidade de refeições por tipo de prato**

**Como** integrante da cozinha do RU, **quero** consultar a quantidade de pratos tradicionais e vegetarianos reservados para cada refeição de cada dia, **para** planejar a preparação dos alimentos.

Critérios de aceitação:

- Dado que existam reservas para determinada refeição, quando a cozinha consultar os dados do dia, então o sistema deve apresentar a quantidade de pratos tradicionais reservados.
- Dado que existam reservas para determinada refeição, quando a cozinha consultar os dados do dia, então o sistema deve apresentar a quantidade de pratos vegetarianos reservados.
- Dado que existam reservas para diferentes dias e refeições, quando a cozinha consultar os dados, então o sistema deve apresentar as quantidades separadamente para cada dia e refeição.

## **HU13 — Consultar reservas pela administração**

**Como** administrador do RU, **quero** acompanhar as reservas realizadas, **para** monitorar a demanda e organizar o funcionamento do restaurante.

Critérios de aceitação:

- Dado que existam reservas realizadas, quando o administrador acessar a área administrativa, então o sistema deve permitir a consulta das reservas.
- Dado que o administrador consulte a lista de reservas, quando visualizar os dados, então deve conseguir visualizar os nomes dos usuários que reservaram.
- Dado que um estudante ou servidor acesse sua área pessoal, quando consultar suas reservas, então o sistema não deve permitir a visualização da lista de reservas de outras pessoas.

## **HU14 — Informar restrições alimentares e alergias**

**Como** usuário com restrições alimentares ou alergias, **quero** informar minhas necessidades alimentares, **para** que o RU possa atender minhas condições.

Critérios de aceitação:

- Dado que o usuário possua alguma restrição alimentar ou alergia, quando informar essa condição ao sistema, então o sistema deve permitir o registro dessas informações.
- Dado que existam usuários com restrições alimentares cadastradas, quando o RU consultar essas informações, então deve conseguir identificar as necessidades alimentares dos usuários.

*Observação: a entrevista não esclarece como essas informações serão utilizadas no preparo das refeições.*

## **HU15 — Aplicar consequências para ausência em refeições reservadas**

**Como** administrador do RU, **quero** aplicar consequências aos usuários que reservam refeições e não comparecem, **para** reduzir reservas não utilizadas e o desperdício de alimentos.

Critérios de aceitação:

\- Dado que um usuário tenha realizado uma reserva e não compareça à refeição, quando a ausência for identificada, então o sistema deverá permitir a aplicação de uma consequência, conforme as regras definidas pelo RU.

*Observação: a consequência e o processo de identificação de ausência ainda precisam ser definidos.*

## **HU16 — Configurar funcionamento excepcional**

**Como** administrador do RU, **quero** ajustar o funcionamento do restaurante em feriados e semanas de eventos, **para** adequar as reservas às mudanças no calendário de atendimento.

Critérios de aceitação:

- Dado que exista um feriado ou uma semana de evento, quando o funcionamento do RU for alterado, então o sistema deve permitir adequar as condições de funcionamento.
- Dado que o funcionamento do RU tenha sido alterado para determinada data, quando um usuário realizar uma reserva, então o sistema deve respeitar as condições configuradas.

*Observação: a entrevista informa que o funcionamento pode mudar, mas não detalha como essas alterações serão cadastradas.*

# **2. Requisitos não funcionais**

Os requisitos não funcionais descrevem características de qualidade, segurança, acessibilidade e desempenho esperadas para o sistema.

| ID    | Categoria       | Requisito não funcional                                                                                       |
| ----- | --------------- | ------------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho      | O sistema deve suportar pelo menos 1.000 usuários acessando simultaneamente sem cair.                         |
| RNF02 | Segurança       | A lista completa com os nomes das pessoas que realizaram reservas deve ser acessível somente à administração. |
| RNF03 | Privacidade     | Cada aluno deve visualizar somente suas próprias reservas.                                                    |
| RNF04 | Acessibilidade  | O sistema deve ser compatível com leitores de tela utilizados por estudantes cegos em dispositivos móveis.    |
| RNF05 | Disponibilidade | O sistema deve permanecer operacional durante os períodos de acesso simultâneo, especialmente próximo das 9h. |

**Observação:** RNF05 é uma expectativa derivada da exigência de suportar acessos simultâneos sem cair. A entrevista não estabelece um percentual formal de disponibilidade.

# **3. Dúvidas para a próxima reunião com a cliente**

As perguntas abaixo buscam esclarecer pontos que ficaram incompletos ou ambíguos na entrevista.

## **3.1. Prioridade dos estudantes da assistência estudantil**

1. Como será aplicada a prioridade dos estudantes da assistência estudantil?
2. Eles terão acesso antecipado às reservas?
3. Terão vagas reservadas exclusivamente para esse grupo?
4. Caso as vagas sejam insuficientes, qual será o critério para decidir quem conseguirá reservar?
5. Como o sistema identificará se um estudante pertence à assistência estudantil?

## **3.2. Consequências por ausência**

6. Qual será a consequência aplicada ao usuário que reservar uma refeição e não comparecer?
7. A consequência será um bloqueio temporário de novas reservas ou outra penalidade?
8. Como será identificada a ausência do usuário?
9. Quem será responsável por registrar que o usuário não compareceu?
10. Haverá um limite de faltas antes da aplicação de alguma penalidade?
11. O usuário poderá justificar sua ausência?

## **3.3. Restrições alimentares e alergias**

12. Quais tipos de restrições alimentares poderão ser cadastrados?
13. O usuário poderá informar livremente suas alergias e restrições?
14. A cozinha terá acesso às informações de restrições alimentares de cada pessoa?
15. Como essas informações serão utilizadas para preparar as refeições?
16. O sistema deverá oferecer pratos específicos para pessoas com alergias ou restrições?

## **3.4. Capacidade e disponibilidade de vagas**

17. Quem será responsável por definir a quantidade de vagas de cada refeição?
18. O limite de vagas será definido separadamente para almoço e jantar?
19. A quantidade de vagas será dividida entre pratos tradicionais e vegetarianos?
20. Será possível alterar a quantidade de vagas depois que as reservas começarem?
21. Se uma reserva for cancelada, a vaga será disponibilizada imediatamente?

## **3.5. Limite de quatro reservas futuras**

22. O limite de quatro refeições futuras será aplicado igualmente a estudantes e servidores?
23. O limite será contabilizado considerando todas as refeições reservadas, independentemente do dia e do tipo?
24. Quando uma refeição começar a ser servida, a reserva será automaticamente retirada da contagem?
25. Reservas canceladas pela administração também liberarão espaço no limite de quatro reservas?
26. O que acontecerá com reservas futuras quando houver um cancelamento administrativo de uma refeição?

## **3.6. Cancelamentos administrativos**

27. Quando a administração cancelar uma refeição, todos os usuários com reservas serão notificados?
28. A notificação será enviada por e-mail ou haverá outro canal?
29. O sistema deverá permitir cancelar uma reserva individualmente ou cancelar todas as reservas de determinada refeição?
30. O sistema deverá registrar o motivo do cancelamento administrativo?

## **3.7. Confirmações por e-mail**

31. O e-mail será enviado somente quando a reserva for realizada ou também quando for cancelada?
32. O que acontecerá se o envio do e-mail falhar?
33. O sistema deverá permitir que o usuário altere seu endereço de e-mail?
34. Qual endereço de e-mail será utilizado: o institucional ou outro informado pelo usuário?

## **3.8. Funcionamento excepcional**

35. Quem poderá cadastrar feriados e semanas de eventos?
36. Como serão configuradas as alterações de funcionamento?
37. Será possível fechar o RU em datas específicas?
38. Será possível alterar os horários de almoço e jantar excepcionalmente?
39. Será possível alterar as regras de público permitido em determinados dias?
40. Como os usuários serão informados sobre essas alterações?

## **3.9. Perfis e permissões**

41. Quais funcionalidades estarão disponíveis para estudantes, servidores e administradores?
42. Os integrantes da cozinha terão um perfil próprio de acesso?
43. A cozinha poderá visualizar apenas os quantitativos ou também informações individuais dos usuários?
44. Quem poderá cadastrar, editar e remover usuários?
45. Como será realizado o login no sistema? Será utilizada a conta institucional?

## **3.10. Acessibilidade e desempenho**

46. Além da compatibilidade com leitores de tela, quais outros requisitos de acessibilidade deverão ser atendidos?
47. Quais leitores de tela e navegadores deverão ser suportados?
48. O acesso pelo celular deverá ser adaptado para diferentes tamanhos de tela?
49. O requisito de 1.000 usuários simultâneos deverá ser mantido mesmo durante operações de reserva e cancelamento?
50. Qual é o tempo máximo aceitável para concluir uma reserva durante os períodos de maior acesso?

# **4. Resumo dos pontos que exigem maior atenção**

Alguns requisitos precisam de validação antes que a especificação possa ser considerada completa.

| Prioridade | Ponto                                | Motivo                                                                         |
| ---------- | ------------------------------------ | ------------------------------------------------------------------------------ |
| Alta       | Prioridade da assistência estudantil | A cliente destacou sua importância, mas não definiu como será aplicada.        |
| Alta       | Consequências por ausência           | A regra foi mencionada, mas não existe definição da penalidade.                |
| Alta       | Restrições alimentares               | É necessário esclarecer como a cozinha receberá e utilizará essas informações. |
| Alta       | Capacidade de vagas                  | É necessário definir se haverá limites separados por tipo de prato.            |
| Alta       | Cancelamentos administrativos        | É necessário esclarecer como os usuários serão avisados.                       |
| Média      | Funcionamento excepcional            | É preciso detalhar como feriados e eventos serão configurados.                 |
| Média      | Perfis de acesso                     | É necessário definir as permissões da cozinha e da administração.              |
| Média      | Desempenho                           | A capacidade de 1.000 usuários simultâneos precisa de critérios de medição.    |

**Conclusão:** A entrevista fornece uma boa base para a primeira versão dos requisitos do RU Agendado. Entretanto, os critérios relacionados à prioridade da assistência estudantil, às penalidades por ausência e ao atendimento de restrições alimentares precisam ser detalhados, pois impactam diretamente as regras de negócio e o funcionamento do sistema.
