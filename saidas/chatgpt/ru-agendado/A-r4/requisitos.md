# **Especificação de Requisitos — RU Agendado**

Com base exclusivamente na entrevista com a Sra. Fátima, foram identificadas as seguintes histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Realizar reserva de refeição**

**Como** estudante ou servidor da universidade, **quero** realizar reservas de refeições informando o dia, o tipo de refeição e o tipo de prato, **para** garantir minha alimentação no restaurante universitário.

Critérios de aceitação:

- **Dado** que o usuário seja estudante, quando selecionar uma data válida, almoço ou jantar e prato tradicional ou vegetariano, então o sistema deve permitir a realização da reserva, desde que as demais regras sejam atendidas.
- **Dado** que o usuário seja servidor, quando tentar reservar um almoço em um dia permitido, então o sistema deve permitir a reserva, desde que existam vagas.
- **Dado** que o usuário seja servidor, quando tentar reservar um jantar, então o sistema deve impedir a reserva.
- **Dado** que o usuário seja administrador, quando acessar as funcionalidades de reserva, então o sistema não deve permitir que ele realize reservas.

## **HU02 — Respeitar os dias e horários de funcionamento**

**Como** usuário do RU, **quero** visualizar e reservar refeições somente nos dias e horários de funcionamento, **para** evitar reservas em períodos nos quais o restaurante está fechado.

Critérios de aceitação:

- **Dado** que seja domingo, quando o usuário tentar realizar uma reserva, então o sistema deve impedir a operação.
- **Dado** que seja sábado, quando um servidor tentar reservar uma refeição, então o sistema deve impedir a operação.
- **Dado** que seja sábado, quando um estudante tentar reservar almoço, então o sistema deve permitir a operação, desde que as demais regras sejam atendidas.
- **Dado** que seja de segunda a sexta, quando um estudante tentar reservar almoço ou jantar, então o sistema deve permitir a operação, desde que as demais regras sejam atendidas.
- **Dado** que seja de segunda a sexta, quando um servidor tentar reservar almoço, então o sistema deve permitir a operação, desde que as demais regras sejam atendidas.

## **HU03 — Respeitar os prazos para reserva**

**Como** usuário do RU, **quero** realizar reservas dentro dos prazos estabelecidos, **para** que a cozinha consiga planejar a preparação das refeições.

Critérios de aceitação:

- **Dado** que seja antes das 9h do dia da refeição, quando um usuário tentar reservar almoço, então o sistema deve permitir a operação, desde que existam vagas e as demais regras sejam atendidas.
- **Dado** que sejam 9h ou mais, quando um usuário tentar reservar almoço para o mesmo dia, então o sistema deve impedir a reserva.
- **Dado** que seja antes das 15h do dia da refeição, quando um usuário tentar reservar jantar, então o sistema deve permitir a operação, desde que existam vagas e as demais regras sejam atendidas.
- **Dado** que sejam 15h ou mais, quando um usuário tentar reservar jantar para o mesmo dia, então o sistema deve impedir a reserva.
- **Dado** que a data escolhida esteja dentro dos próximos sete dias, incluindo o sétimo dia, quando o usuário tentar reservar, então o sistema deve permitir a operação, desde que as demais regras sejam atendidas.
- **Dado** que a data escolhida esteja a mais de sete dias, quando o usuário tentar reservar, então o sistema deve impedir a operação.

## **HU04 — Garantir prioridade aos estudantes da assistência estudantil**

**Como** estudante beneficiário da assistência estudantil, **quero** ter prioridade nas reservas, **para** garantir meu acesso à alimentação no restaurante universitário.

Critérios de aceitação:

- **Dado** que o usuário seja estudante da assistência estudantil, quando realizar uma tentativa de reserva, então o sistema deve considerar sua condição de prioridade.
- **Dado** que existam estudantes beneficiários e não beneficiários tentando reservar a mesma refeição, quando o sistema processar as solicitações, então deve respeitar a prioridade dos estudantes beneficiários.

*Observação: a forma de aplicação da prioridade não foi definida na entrevista e precisa ser esclarecida.*

## **HU05 — Impedir reservas duplicadas**

**Como** usuário do RU, **quero** que o sistema impeça reservas duplicadas para a mesma refeição no mesmo dia, **para** evitar o uso indevido das vagas.

Critérios de aceitação:

- **Dado** que o usuário já tenha reservado um almoço em determinada data, quando tentar reservar novamente o almoço da mesma data, então o sistema deve impedir a operação.
- **Dado** que o usuário já tenha reservado um jantar em determinada data, quando tentar reservar novamente o jantar da mesma data, então o sistema deve impedir a operação.
- **Dado** que o usuário tenha reservado almoço em determinada data, quando tentar reservar jantar na mesma data, então o sistema deve permitir a operação, desde que as demais regras sejam atendidas.

## **HU06 — Controlar a quantidade de vagas**

**Como** administrador do RU, **quero** definir a quantidade de vagas disponíveis para cada refeição, **para** controlar a capacidade de atendimento do restaurante.

Critérios de aceitação:

- **Dado** que o administrador tenha definido a quantidade de vagas de uma refeição, quando os usuários realizarem reservas, então o sistema deve contabilizar as vagas utilizadas.
- **Dado** que ainda existam vagas disponíveis, quando um usuário realizar uma reserva válida, então o sistema deve aceitar a reserva.
- **Dado** que todas as vagas tenham sido preenchidas, quando outro usuário tentar reservar a mesma refeição, então o sistema deve impedir a operação.

## **HU07 — Limitar a quantidade de reservas futuras por pessoa**

**Como** usuário do RU, **quero** ter um limite de quatro refeições futuras reservadas, **para** evitar reservas excessivas e desperdício de alimentos.

Critérios de aceitação:

- **Dado** que o usuário tenha menos de quatro refeições futuras reservadas, quando realizar uma nova reserva válida, então o sistema deve permitir a operação.
- **Dado** que o usuário já tenha quatro refeições futuras reservadas, quando tentar realizar outra reserva, então o sistema deve impedir a operação.
- **Dado** que uma refeição reservada comece a ser servida, quando isso ocorrer, então ela deve deixar de contar no limite de reservas futuras.
- **Dado** que o usuário cancele uma reserva, quando o cancelamento for realizado, então a vaga correspondente deve ser liberada e a reserva deve deixar de contar no limite de reservas futuras.

## **HU08 — Cancelar reserva pelo usuário**

**Como** usuário do RU, **quero** cancelar minhas reservas até o horário limite estabelecido, **para** liberar vagas quando não puder comparecer.

Critérios de aceitação:

- **Dado** que o usuário tenha uma reserva de almoço, quando solicitar o cancelamento antes das 9h do dia da refeição, então o sistema deve permitir o cancelamento.
- **Dado** que o usuário tenha uma reserva de almoço, quando solicitar o cancelamento às 9h ou depois, então o sistema deve impedir o cancelamento pelo usuário.
- **Dado** que o usuário tenha uma reserva de jantar, quando solicitar o cancelamento antes das 15h do dia da refeição, então o sistema deve permitir o cancelamento.
- **Dado** que o usuário tenha uma reserva de jantar, quando solicitar o cancelamento às 15h ou depois, então o sistema deve impedir o cancelamento pelo usuário.
- **Dado** que o cancelamento seja realizado com sucesso, quando a operação for concluída, então a vaga deve ser liberada.

## **HU09 — Cancelar reservas pela administração**

**Como** administrador do RU, **quero** cancelar reservas mesmo após os horários limites estabelecidos, **para** lidar com situações excepcionais que impeçam o funcionamento normal do restaurante.

Critérios de aceitação:

- **Dado** que exista uma reserva ativa, quando o administrador solicitar seu cancelamento, mesmo em cima da hora, então o sistema deve permitir a operação.
- **Dado** que o administrador cancele uma reserva, quando a operação for concluída, então a vaga correspondente deve ser liberada.

## **HU10 — Aplicar consequências para ausência do usuário**

**Como** administrador do RU, **quero** que o sistema registre os usuários que reservam refeições e não comparecem, **para** evitar reservas sem compromisso e reduzir o desperdício.

Critérios de aceitação:

- **Dado** que um usuário tenha realizado uma reserva e não compareça à refeição, quando a ausência for identificada, então o sistema deve permitir o registro dessa ocorrência.
- **Dado** que um usuário tenha uma ausência registrada, quando for aplicada a política de consequências, então o sistema deve considerar essa ocorrência.

*Observação: o mecanismo de identificação de ausência e as consequências não foram especificados pela cliente.*

## **HU11 — Enviar confirmação por e-mail**

**Como** usuário do RU, **quero** receber uma confirmação por e-mail após realizar uma reserva, **para** ter um comprovante das informações da refeição reservada.

Critérios de aceitação:

- **Dado** que o usuário tenha realizado uma reserva com sucesso, quando o sistema concluir a operação, então deve enviar uma confirmação para o e-mail do usuário.
- **Dado** que uma reserva tenha sido realizada, quando o e-mail de confirmação for enviado, então deve conter o dia, a refeição e o prato escolhido.

## **HU12 — Consultar quantitativos de refeições pela cozinha**

**Como** funcionário responsável pela cozinha, **quero** consultar a quantidade de pratos tradicionais e vegetarianos reservados para cada refeição de cada dia, **para** planejar a preparação dos alimentos.

Critérios de aceitação:

- **Dado** que existam reservas para determinada refeição, quando a cozinha consultar os quantitativos, então o sistema deve apresentar a quantidade de pratos tradicionais.
- **Dado** que existam reservas para determinada refeição, quando a cozinha consultar os quantitativos, então o sistema deve apresentar a quantidade de pratos vegetarianos.
- **Dado** que sejam consultadas diferentes refeições e datas, quando os quantitativos forem exibidos, então devem estar separados por dia e refeição.

## **HU13 — Atender pessoas com restrições alimentares**

**Como** usuário com restrição alimentar ou alergia, **quero** informar minhas restrições alimentares, **para** que o restaurante possa considerar minhas necessidades no atendimento.

Critérios de aceitação:

- **Dado** que o usuário possua alguma restrição alimentar ou alergia, quando utilizar o sistema, então deve existir uma forma de informar essa condição.
- **Dado** que o usuário tenha informado uma restrição alimentar, quando o restaurante consultar as informações necessárias ao atendimento, então deve conseguir considerar essa restrição.

*Observação: os procedimentos de cadastro, consulta e tratamento das restrições precisam ser esclarecidos.*

## **HU14 — Consultar as próprias reservas**

**Como** estudante ou servidor, **quero** visualizar minhas reservas, **para** acompanhar as refeições que agendei.

Critérios de aceitação:

- **Dado** que o usuário esteja autenticado, quando consultar suas reservas, então o sistema deve apresentar somente as reservas vinculadas a ele.
- **Dado** que existam reservas de outros usuários, quando o usuário consultar suas próprias reservas, então o sistema não deve exibir essas informações.

## **HU15 — Consultar reservas pela administração**

**Como** administrador do RU, **quero** visualizar a lista de pessoas que realizaram reservas, **para** acompanhar e administrar o funcionamento do restaurante.

Critérios de aceitação:

- **Dado** que o administrador esteja autenticado, quando consultar as reservas, então o sistema deve apresentar a lista de pessoas que reservaram.
- **Dado** que um estudante ou servidor esteja autenticado, quando tentar acessar a lista geral de pessoas que reservaram, então o sistema deve impedir o acesso.

## **HU16 — Alterar o funcionamento em situações especiais**

**Como** administrador do RU, **quero** ajustar o funcionamento do restaurante em feriados e semanas de eventos, **para** adequar as reservas às alterações excepcionais do calendário.

Critérios de aceitação:

- **Dado** que exista um feriado ou uma semana de evento com funcionamento diferenciado, quando o administrador atualizar o funcionamento, então o sistema deve considerar as novas condições nas reservas.
- **Dado** que o funcionamento de determinada data tenha sido alterado, quando um usuário tentar reservar uma refeição, então o sistema deve respeitar as condições configuradas para aquela data.

# **2. Requisitos não funcionais**

Os requisitos não funcionais identificados na entrevista são:

| ID    | Requisito não funcional | Descrição                                                                                                                        |
| ----- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho              | O sistema deve suportar pelo menos 1.000 usuários acessando simultaneamente, especialmente próximo às 9h.                        |
| RNF02 | Disponibilidade         | O sistema deve permanecer disponível durante os períodos de acesso, sem cair diante do volume de acessos simultâneos mencionado. |
| RNF03 | Segurança               | A lista geral de pessoas que realizaram reservas deve ser acessível somente à administração.                                     |
| RNF04 | Controle de acesso      | Cada estudante deve visualizar somente suas próprias reservas.                                                                   |
| RNF05 | Acessibilidade          | O sistema deve ser compatível com leitores de tela utilizados por estudantes cegos em dispositivos móveis.                       |
| RNF06 | Compatibilidade         | O sistema deve funcionar em celulares, considerando o uso de leitores de tela nesses dispositivos.                               |
| RNF07 | Confiabilidade          | O sistema deve controlar corretamente as vagas, evitando aceitar reservas além da capacidade definida.                           |

**Observação:** Os requisitos de segurança, controle de acesso e confiabilidade também possuem características funcionais, mas foram destacados aqui por representarem atributos de qualidade do sistema.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas estão organizadas por assunto para facilitar a validação dos requisitos e evitar decisões baseadas em suposições.

## **3.1. Prioridade dos estudantes da assistência estudantil**

1. Como será aplicada a prioridade dos estudantes da assistência estudantil?
2. Esses estudantes terão vagas reservadas exclusivamente para eles?
3. A prioridade será aplicada durante todo o período de reservas ou somente em um período inicial?
4. Como o sistema identificará se um estudante pertence à assistência estudantil?
5. O que acontecerá se as vagas prioritárias não forem utilizadas?

## **3.2. Cadastro e identificação dos usuários**

6. Como será realizado o cadastro dos estudantes e servidores?
7. O acesso será feito por matrícula, e-mail institucional ou outro método?
8. Como o sistema identificará o perfil do usuário (estudante, professor, técnico ou administrador)?
9. Quem será responsável por cadastrar e gerenciar os administradores?
10. Os professores e técnicos terão exatamente as mesmas permissões dos demais servidores?

## **3.3. Reservas e controle de vagas**

11. Quem poderá definir a quantidade de vagas de cada refeição?
12. A quantidade de vagas poderá ser alterada depois que as reservas começarem?
13. Caso a quantidade de vagas seja reduzida abaixo do total de reservas já realizadas, como o sistema deverá agir?
14. O limite de quatro reservas futuras será contabilizado separadamente para almoço e jantar ou considerando todas as refeições juntas?
15. Quando exatamente uma refeição deixa de contar como reserva futura: no início do horário de atendimento ou em outro momento?
16. O sistema deverá impedir reservas simultâneas que ultrapassem a última vaga disponível?
17. Quando uma vaga for liberada por cancelamento, outro usuário poderá reservá-la imediatamente?

## **3.4. Consequências por ausência**

18. Como será identificado que um usuário reservou uma refeição e não compareceu?
19. Será necessário algum mecanismo de confirmação de presença, como leitura de QR Code ou validação por funcionário?
20. Quais consequências serão aplicadas a quem não comparecer?
21. Quantas ausências serão permitidas antes da aplicação de uma consequência?
22. Por quanto tempo uma eventual penalidade deverá permanecer ativa?
23. O usuário poderá justificar sua ausência?
24. Quem será responsável por registrar ou validar as ausências?

## **3.5. Restrições alimentares e alergias**

25. Quais tipos de restrições alimentares deverão ser cadastrados?
26. O usuário poderá informar livremente suas alergias ou deverá selecionar opções predefinidas?
27. As restrições serão cadastradas no perfil do usuário ou em cada reserva?
28. Quem terá acesso às informações sobre alergias e restrições alimentares?
29. Como a cozinha será informada sobre essas restrições?
30. O sistema deverá impedir a reserva de pratos incompatíveis com as restrições informadas?

## **3.6. Cancelamentos e notificações**

31. Quando a administração cancelar uma reserva, o usuário deverá receber uma notificação por e-mail?
32. O sistema deverá enviar e-mail também quando uma reserva for cancelada pelo próprio usuário?
33. Caso o envio do e-mail de confirmação falhe, a reserva continuará válida?
34. A administração poderá cancelar uma refeição inteira ou somente reservas individuais?
35. Quando a administração cancelar uma refeição inteira, como os usuários afetados serão comunicados?
36. Além do e-mail, haverá notificações dentro do próprio sistema?

## **3.7. Funcionamento especial**

37. Quem será responsável por cadastrar feriados e semanas de eventos?
38. O sistema deverá possuir um calendário de feriados previamente cadastrado?
39. Será possível configurar horários diferentes para almoço e jantar em datas especiais?
40. Será possível fechar o restaurante em uma data específica?
41. Quando houver alteração no funcionamento, os usuários com reservas já realizadas deverão ser notificados?
42. O sistema deverá permitir que a administração altere o funcionamento mesmo depois que as reservas estiverem abertas?

## **3.8. Cozinha e relatórios**

43. A cozinha terá um perfil de acesso próprio?
44. A cozinha poderá visualizar somente os quantitativos ou também os nomes dos usuários?
45. Os quantitativos deverão ser atualizados em tempo real conforme novas reservas e cancelamentos?
46. Será necessário exportar os quantitativos para Excel ou PDF?
47. A cozinha precisará consultar relatórios históricos de refeições servidas e reservadas?
48. Será necessário apresentar separadamente os quantitativos de estudantes e servidores?

## **3.9. Segurança, acessibilidade e desempenho**

49. Além da lista de reservas, quais outras informações deverão ser restritas à administração?
50. O sistema deverá atender a algum padrão específico de acessibilidade, como WCAG?
51. Quais leitores de tela e sistemas operacionais móveis deverão ser suportados?
52. O requisito de 1.000 usuários simultâneos deverá ser garantido em todas as funcionalidades ou especificamente nas operações de reserva?
53. Qual é o tempo máximo aceitável para concluir uma reserva durante os horários de pico?
54. Existe alguma exigência de disponibilidade mensal ou percentual mínimo de funcionamento?
55. Será necessário manter cópias de segurança dos dados? Com qual frequência?

# **4. Considerações finais**

A entrevista permitiu identificar os principais processos e regras de negócio do RU Agendado. O sistema deverá atender estudantes, servidores e administradores, controlando reservas, vagas, horários, cancelamentos e quantitativos necessários à cozinha.

Os pontos que considero mais importantes para esclarecer antes do desenvolvimento são:

1. **Prioridade da assistência estudantil:** a cliente enfatizou sua importância, mas não definiu como deverá funcionar.
2. **Consequências por ausência:** existe a necessidade de aplicar penalidades, mas não foram definidos os mecanismos de identificação nem as regras de punição.
3. **Restrições alimentares:** é necessário compreender como as informações serão cadastradas, acessadas e utilizadas pela cozinha.
4. **Limite de quatro reservas:** é importante confirmar como será feita a contagem das refeições futuras.
5. **Perfis e permissões:** é necessário detalhar os níveis de acesso de estudantes, servidores, administração e cozinha.
6. **Desempenho:** o suporte a pelo menos 1.000 usuários simultâneos precisa ser acompanhado de critérios mensuráveis de tempo de resposta e disponibilidade.

**Recomendação:** antes de iniciar a implementação, realizar uma reunião de validação com a cliente para resolver essas dúvidas, principalmente as que envolvem regras de negócio. Isso evitará interpretações equivocadas e reduzirá a necessidade de alterações posteriores no sistema.
