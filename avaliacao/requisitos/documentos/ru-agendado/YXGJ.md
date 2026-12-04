# **Especificação de Requisitos — RU Agendado**

Com base exclusivamente nas informações fornecidas na entrevista com a nutricionista Fátima, segue uma primeira versão da especificação de requisitos do sistema RU Agendado.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Realizar reserva de refeição**

**Como** aluno ou servidor, **quero** realizar uma reserva de refeição escolhendo data, tipo de refeição e tipo de prato, **para** garantir minha alimentação no restaurante universitário.

**Critérios de aceitação:**

- Dado que o usuário esteja autenticado e existam vagas disponíveis, quando selecionar uma data, uma refeição e um tipo de prato, então o sistema deverá registrar a reserva.
- Dado que o usuário tente reservar uma refeição para domingo, quando solicitar a reserva, então o sistema deverá impedir a operação.
- Dado que o usuário tente reservar um almoço fora dos dias de funcionamento, quando solicitar a reserva, então o sistema deverá impedir a operação.
- Dado que o usuário tente reservar um jantar no sábado, quando solicitar a reserva, então o sistema deverá impedir a operação.
- Dado que o usuário seja servidor, quando tentar reservar um jantar, então o sistema deverá impedir a operação.
- Dado que o usuário seja servidor, quando tentar reservar uma refeição no sábado, então o sistema deverá impedir a operação.
- Dado que o usuário seja aluno, quando tentar reservar uma refeição em um dia e horário de funcionamento, então o sistema deverá permitir a operação, respeitando as demais regras.

## **HU02 — Respeitar os prazos de reserva**

**Como** aluno ou servidor, **quero** realizar reservas dentro dos prazos estabelecidos, **para** garantir que a cozinha tenha tempo de organizar a produção.

**Critérios de aceitação:**

- Dado que o usuário queira reservar um almoço, quando realizar a reserva até as 9h do mesmo dia, então o sistema deverá permitir a operação, respeitando as demais regras.
- Dado que o usuário queira reservar um almoço, quando tentar reservar após as 9h, então o sistema deverá impedir a operação.
- Dado que o usuário queira reservar um jantar, quando realizar a reserva até as 15h do mesmo dia, então o sistema deverá permitir a operação, respeitando as demais regras.
- Dado que o usuário queira reservar um jantar, quando tentar reservar após as 15h, então o sistema deverá impedir a operação.
- Dado que o usuário tente reservar uma refeição com mais de sete dias de antecedência, quando solicitar a reserva, então o sistema deverá impedir a operação.
- Dado que o usuário tente reservar uma refeição com até sete dias de antecedência, quando solicitar a reserva, então o sistema deverá permitir a operação, respeitando as demais regras.

## **HU03 — Garantir prioridade aos alunos da assistência estudantil**

**Como** aluno da assistência estudantil, **quero** ter prioridade nas reservas, **para** garantir meu acesso à alimentação no restaurante universitário.

**Critérios de aceitação:**

- Dado que um aluno pertença à assistência estudantil, quando realizar uma reserva, então o sistema deverá reconhecer sua condição de prioridade.
- Dado que existam alunos da assistência estudantil e outros usuários disputando vagas, quando ocorrer a distribuição das vagas, então o sistema deverá considerar a prioridade desses alunos.

*Observação: a forma de aplicação da prioridade não foi definida na entrevista e precisa ser esclarecida.*

## **HU04 — Impedir reservas duplicadas**

**Como** usuário, **quero** que o sistema impeça reservas duplicadas para a mesma refeição, **para** evitar que uma pessoa ocupe vagas desnecessariamente.

**Critérios de aceitação:**

- Dado que o usuário já possua uma reserva de almoço em determinada data, quando tentar reservar novamente o almoço dessa mesma data, então o sistema deverá impedir a operação.
- Dado que o usuário já possua uma reserva de jantar em determinada data, quando tentar reservar novamente o jantar dessa mesma data, então o sistema deverá impedir a operação.
- Dado que o usuário possua uma reserva de almoço em determinada data, quando tentar reservar o jantar dessa mesma data, então o sistema deverá permitir a operação, respeitando as demais regras.

## **HU05 — Controlar a quantidade de vagas**

**Como** nutricionista responsável, **quero** definir a quantidade de vagas disponíveis para cada refeição, **para** adequar as reservas à capacidade da equipe e ao estoque.

**Critérios de aceitação:**

- Dado que uma refeição tenha uma quantidade de vagas definida, quando um usuário realizar uma reserva, então o sistema deverá contabilizar a vaga ocupada.
- Dado que todas as vagas de uma refeição estejam ocupadas, quando outro usuário tentar realizar uma reserva, então o sistema deverá impedir a operação.
- Dado que ainda existam vagas disponíveis, quando um usuário realizar uma reserva válida, então o sistema deverá permitir a operação.
- Dado que uma reserva seja cancelada, quando o cancelamento for confirmado, então o sistema deverá liberar a vaga correspondente.

## **HU06 — Limitar a quantidade de reservas futuras**

**Como** usuário, **quero** ter um limite de quatro refeições reservadas para datas futuras, **para** evitar o desperdício de vagas por reservas que não serão utilizadas.

**Critérios de aceitação:**

- Dado que o usuário possua menos de quatro refeições reservadas para datas futuras, quando realizar uma nova reserva válida, então o sistema deverá permitir a operação.
- Dado que o usuário já possua quatro refeições reservadas para datas futuras, quando tentar realizar outra reserva, então o sistema deverá impedir a operação.
- Dado que uma refeição reservada comece a ser servida, quando isso ocorrer, então o sistema deverá deixar de contabilizá-la no limite de reservas futuras.
- Dado que o usuário cancele uma reserva, quando o cancelamento for confirmado, então o sistema deverá liberar uma posição no limite de reservas futuras.

## **HU07 — Cancelar uma reserva**

**Como** aluno ou servidor, **quero** cancelar uma reserva dentro do prazo permitido, **para** liberar a vaga caso não possa comparecer.

**Critérios de aceitação:**

- Dado que o usuário possua uma reserva de almoço, quando solicitar o cancelamento até as 9h do dia da refeição, então o sistema deverá permitir o cancelamento.
- Dado que o usuário possua uma reserva de almoço, quando solicitar o cancelamento após as 9h, então o sistema deverá impedir o cancelamento pelo próprio usuário.
- Dado que o usuário possua uma reserva de jantar, quando solicitar o cancelamento até as 15h do dia da refeição, então o sistema deverá permitir o cancelamento.
- Dado que o usuário possua uma reserva de jantar, quando solicitar o cancelamento após as 15h, então o sistema deverá impedir o cancelamento pelo próprio usuário.

## **HU08 — Cancelar reservas administrativamente**

**Como** administrador, **quero** cancelar reservas a qualquer momento, **para** lidar com situações excepcionais que impeçam o funcionamento normal do restaurante.

**Critérios de aceitação:**

- Dado que exista uma reserva ativa, quando o administrador solicitar seu cancelamento, mesmo após o prazo normal, então o sistema deverá permitir a operação.
- Dado que uma reserva seja cancelada pelo administrador, quando o cancelamento for confirmado, então o sistema deverá liberar a vaga correspondente.

## **HU09 — Consultar as próprias reservas**

**Como** aluno ou servidor, **quero** visualizar minhas reservas, **para** acompanhar as refeições que agendei.

**Critérios de aceitação:**

- Dado que o usuário esteja autenticado e possua reservas, quando acessar a área de reservas, então o sistema deverá apresentar somente suas próprias reservas.
- Dado que o usuário não possua reservas, quando acessar a área de reservas, então o sistema deverá apresentar que não existem reservas registradas para ele.

## **HU10 — Enviar confirmação por e-mail**

**Como** usuário, **quero** receber uma confirmação por e-mail após realizar uma reserva, **para** ter um registro das refeições agendadas.

**Critérios de aceitação:**

- Dado que uma reserva seja realizada com sucesso, quando o sistema confirmar seu registro, então deverá enviar um e-mail ao usuário.
- Dado que o sistema envie a confirmação, quando o usuário receber o e-mail, então a mensagem deverá conter o dia, a refeição e o tipo de prato reservado.

## **HU11 — Consultar a quantidade de pratos por refeição**

**Como** integrante da cozinha, **quero** consultar a quantidade de pratos tradicionais e vegetarianos reservados para cada refeição de cada dia, **para** organizar a preparação dos alimentos.

**Critérios de aceitação:**

- Dado que existam reservas para determinada refeição, quando a cozinha consultar os dados dessa refeição, então o sistema deverá apresentar a quantidade de pratos tradicionais reservados.
- Dado que existam reservas para determinada refeição, quando a cozinha consultar os dados dessa refeição, então o sistema deverá apresentar a quantidade de pratos vegetarianos reservados.
- Dado que existam reservas para diferentes dias e refeições, quando a cozinha consultar os dados, então o sistema deverá apresentar as quantidades separadas por dia e refeição.

## **HU12 — Consultar a relação de pessoas que reservaram**

**Como** administrador, **quero** visualizar a lista de pessoas que realizaram reservas, **para** acompanhar e administrar o funcionamento do restaurante.

**Critérios de aceitação:**

- Dado que existam reservas registradas, quando o administrador acessar a lista de reservas, então o sistema deverá apresentar os nomes das pessoas que reservaram.
- Dado que um aluno tente acessar a lista geral de pessoas que reservaram, quando solicitar a consulta, então o sistema deverá impedir o acesso.

## **HU13 — Atender pessoas com restrições alimentares**

**Como** usuário com restrição alimentar ou alergia, **quero** que minhas necessidades alimentares sejam consideradas, **para** receber uma alimentação adequada às minhas restrições.

**Critérios de aceitação:**

- Dado que um usuário possua restrições alimentares ou alergias, quando utilizar o sistema para realizar uma reserva, então suas necessidades deverão ser consideradas no atendimento.
- Dado que exista uma necessidade alimentar registrada, quando a cozinha consultar as informações necessárias ao atendimento, então deverá conseguir identificar essa necessidade.

*Observação: a entrevista não esclarece como as restrições serão cadastradas, consultadas ou atendidas.*

## **HU14 — Aplicar consequências para faltas**

**Como** administrador, **quero** que o sistema permita aplicar consequências aos usuários que reservam refeições e não comparecem, **para** reduzir o desperdício de vagas e alimentos.

**Critérios de aceitação:**

\- Dado que um usuário tenha realizado uma reserva e não comparecido à refeição, quando sua ausência for identificada, então o sistema deverá permitir que essa ocorrência seja considerada para aplicação de uma consequência.

*Observação: a consequência, a identificação da ausência e as regras de aplicação não foram definidas na entrevista.*

## **HU15 — Alterar o funcionamento em feriados e eventos**

**Como** administrador, **quero** ajustar o funcionamento do restaurante em feriados e semanas de eventos, **para** adequar as reservas aos horários e dias especiais de atendimento.

**Critérios de aceitação:**

- Dado que exista um feriado ou evento que altere o funcionamento do RU, quando o administrador configurar uma alteração, então o sistema deverá considerar essa configuração nas reservas.
- Dado que exista uma alteração de funcionamento cadastrada, quando um usuário consultar ou tentar realizar uma reserva, então o sistema deverá respeitar as condições configuradas.

## **HU16 — Garantir acesso administrativo sem realizar reservas**

**Como** administrador, **quero** acompanhar as informações do restaurante sem precisar realizar reservas, **para** administrar o serviço sem ocupar vagas destinadas aos usuários.

**Critérios de aceitação:**

- Dado que o usuário possua perfil de administrador, quando acessar o sistema, então deverá conseguir acompanhar as informações administrativas.
- Dado que o usuário possua perfil de administrador, quando tentar realizar uma reserva, então o sistema deverá impedir essa operação.

# **2. Requisitos não funcionais**

Os requisitos não funcionais descrevem características de qualidade, segurança e desempenho que o sistema deverá atender.

| ID    | Requisito não funcional | Descrição                                                                                                               |
| ----- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho              | O sistema deverá suportar pelo menos 1.000 pessoas acessando simultaneamente, especialmente próximo das 9h, sem cair.   |
| RNF02 | Disponibilidade         | O sistema deverá permanecer disponível durante os períodos de maior acesso, evitando interrupções.                      |
| RNF03 | Segurança               | O sistema deverá controlar o acesso às informações de acordo com o perfil do usuário.                                   |
| RNF04 | Privacidade             | A lista com os nomes das pessoas que realizaram reservas deverá ser acessível somente à administração.                  |
| RNF05 | Restrição de acesso     | Cada aluno deverá visualizar somente suas próprias reservas.                                                            |
| RNF06 | Acessibilidade          | O sistema deverá ser compatível com leitores de tela utilizados por pessoas cegas em dispositivos móveis.               |
| RNF07 | Compatibilidade         | O sistema deverá funcionar adequadamente em celulares, considerando o uso de leitores de tela mencionado na entrevista. |

**Observação:** os requisitos RNF02 e RNF03 detalham necessidades implícitas na entrevista. Os demais estão diretamente relacionados às características explicitamente mencionadas pela cliente.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas abaixo precisam ser esclarecidas para evitar interpretações incorretas durante o desenvolvimento.

## **3.1. Prioridade dos alunos da assistência estudantil**

1. Como exatamente funcionará a prioridade dos alunos da assistência estudantil?
2. Esses alunos terão vagas reservadas exclusivamente para eles?
3. Terão preferência apenas quando as vagas estiverem acabando?
4. Como o sistema identificará se um aluno pertence à assistência estudantil?
5. A prioridade será aplicada tanto no almoço quanto no jantar?

## **3.2. Consequências por não comparecimento**

6. Qual será a consequência para quem reservar uma refeição e não comparecer?
7. O usuário receberá advertências antes de sofrer alguma penalidade?
8. Quantas faltas serão necessárias para aplicar uma consequência?
9. A penalidade será um bloqueio temporário de novas reservas?
10. Como será identificado que o usuário não compareceu: por leitura de QR Code, conferência de lista ou outro método?
11. O usuário poderá justificar sua ausência?

## **3.3. Restrições alimentares e alergias**

12. Como o usuário deverá informar suas restrições alimentares e alergias?
13. Essas informações serão cadastradas no perfil do usuário ou informadas a cada reserva?
14. Quais tipos de restrições alimentares deverão ser considerados?
15. Como a cozinha receberá essas informações?
16. O sistema deverá oferecer opções de pratos específicos para pessoas com restrições alimentares?
17. Como será garantido que uma restrição alimentar ou alergia seja respeitada?

## **3.4. Capacidade e controle de vagas**

18. Quem será responsável por definir a quantidade de vagas de cada refeição?
19. A quantidade de vagas será definida separadamente para pratos tradicionais e vegetarianos?
20. A administração poderá alterar a quantidade de vagas depois que as reservas começarem?
21. Se a quantidade de vagas for reduzida e já existirem mais reservas do que o novo limite, o que deverá acontecer?
22. Quando uma reserva for cancelada, a vaga deverá ficar imediatamente disponível para outro usuário?

## **3.5. Reservas e cancelamentos**

23. O limite de quatro refeições futuras será aplicado igualmente a alunos e servidores?
24. Uma reserva para almoço e outra para jantar no mesmo dia contarão como duas refeições no limite de quatro?
25. O limite considera reservas de todos os tipos ou somente reservas ainda não atendidas?
26. Quando exatamente uma refeição deixa de ser considerada futura: no horário de início do serviço ou em outro momento?
27. O usuário poderá alterar uma reserva já realizada ou precisará cancelá-la e fazer outra?
28. O cancelamento administrativo poderá ser feito individualmente ou também em massa?
29. Quando a administração cancelar uma reserva, o usuário receberá uma notificação por e-mail?

## **3.6. Funcionamento em feriados e eventos**

30. Quem poderá cadastrar alterações no funcionamento do RU?
31. Será possível alterar dias de funcionamento, horários, tipos de refeição e quantidade de vagas?
32. As alterações poderão ser programadas antecipadamente?
33. O que acontecerá com as reservas já realizadas quando houver uma alteração no funcionamento?
34. O sistema deverá enviar notificações aos usuários quando uma reserva for afetada por uma alteração?

## **3.7. Perfis e permissões**

35. Quais informações a administração poderá consultar além da lista de nomes?
36. A cozinha terá um perfil próprio de acesso ao sistema?
37. A cozinha poderá consultar somente as quantidades de pratos ou também os dados individuais dos usuários com restrições alimentares?
38. Como será realizado o cadastro e o reconhecimento dos perfis de aluno, servidor e administrador?
39. Professores e técnicos utilizarão o mesmo perfil de servidor?

## **3.8. E-mails e notificações**

40. O e-mail deverá ser enviado somente após a criação da reserva ou também após cancelamentos?
41. O que deverá acontecer se o envio do e-mail falhar?
42. O usuário poderá consultar ou reenviar a confirmação da reserva pelo sistema?
43. O sistema deverá enviar lembretes antes do horário da refeição?

## **3.9. Funcionamento e acessibilidade**

44. O sistema deverá funcionar em quais navegadores e sistemas operacionais?
45. A compatibilidade com leitores de tela deverá contemplar quais tecnologias, como TalkBack e VoiceOver?
46. Existe alguma meta de tempo de resposta para as operações de reserva?
47. O sistema deverá continuar funcionando caso a quantidade de acessos ultrapasse 1.000 usuários simultâneos?
48. Existe necessidade de funcionamento em períodos de manutenção ou indisponibilidade de internet?

# **4. Considerações finais**

A entrevista permitiu identificar os principais objetivos do RU Agendado:

- Organizar antecipadamente a quantidade de refeições.
- Reduzir desperdícios e falta de alimentos.
- Controlar vagas e impedir reservas duplicadas.
- Garantir prioridade aos alunos da assistência estudantil.
- Facilitar o planejamento da cozinha.
- Permitir o gerenciamento administrativo do restaurante.
- Considerar restrições alimentares e acessibilidade.

**Pontos que exigem maior atenção antes do desenvolvimento:**

1. **Prioridade:** a cliente deixou explícito que existe prioridade para alunos da assistência estudantil, mas não definiu como ela funcionará.
2. **Faltas:** existe a necessidade de aplicar consequências, mas não foram estabelecidas as penalidades nem a forma de identificar ausências.
3. **Restrições alimentares:** a necessidade foi mencionada, mas ainda não existe uma definição de como será implementada.
4. **Capacidade:** é necessário esclarecer se as vagas serão controladas por refeição ou também por tipo de prato.
5. **Alterações administrativas:** é importante definir o tratamento das reservas existentes quando houver mudanças no funcionamento.

Esses pontos devem ser priorizados na próxima reunião, pois podem impactar diretamente as regras de negócio, a estrutura do banco de dados e a implementação do sistema.
