# **VetAgenda — Levantamento de requisitos**

A seguir, apresento a análise dos requisitos do sistema VetAgenda, considerando **exclusivamente as informações mencionadas pela cliente na entrevista**. Os pontos que não foram suficientemente esclarecidos foram separados como dúvidas para a próxima reunião, sem assumir comportamentos que não foram definidos.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Agendamento pelo tutor**

**Como** tutor, **quero** realizar agendamentos pelo site para meus próprios animais, **para** conseguir marcar atendimentos sem depender da recepção.

**Critérios de aceitação:**

- Dado que o tutor esteja autenticado e possua animais cadastrados, quando acessar a funcionalidade de agendamento, então deverá visualizar os animais vinculados à sua conta.
- Dado que o tutor selecione um animal, quando escolher o atendimento, então deverá poder selecionar entre consulta, vacina e retorno.
- Dado que o tutor esteja realizando um agendamento, quando selecionar um veterinário e um horário disponível, então o sistema deverá permitir a confirmação do agendamento.
- Dado que um animal pertença a outro tutor, quando um tutor tentar agendar um atendimento para esse animal, então o sistema deverá impedir o agendamento.

## **HU02 — Agendamento pela recepção**

**Como** funcionário da recepção, **quero** realizar agendamentos para qualquer animal, **para** atender clientes que agendam por telefone ou presencialmente.

**Critérios de aceitação:**

- Dado que o funcionário da recepção esteja utilizando o sistema, quando selecionar um animal, então deverá poder realizar um agendamento independentemente de quem seja seu tutor.
- Dado que exista um horário disponível, quando a recepção realizar o agendamento, então o sistema deverá permitir sua confirmação.
- Dado que o agendamento seja realizado pela recepção, quando não houver disponibilidade para o horário solicitado, então o sistema deverá impedir a confirmação.

## **HU03 — Seleção de veterinário conforme especialidade**

**Como** tutor ou funcionário da recepção, **quero** visualizar veterinários compatíveis com o atendimento solicitado, **para** garantir que o animal seja atendido por um profissional habilitado para aquele serviço.

**Critérios de aceitação:**

- Dado que o atendimento seja uma vacina, quando o usuário selecionar o veterinário, então somente clínicos gerais deverão estar disponíveis para seleção.
- Dado que o dia seja sábado, quando o usuário consultar os veterinários disponíveis, então somente clínicos gerais deverão estar disponíveis.
- Dado que o atendimento seja uma consulta ou retorno, quando o usuário selecionar o veterinário, então o sistema deverá considerar a disponibilidade e as regras de atendimento do profissional.

## **HU04 — Duração automática dos atendimentos**

**Como** tutor ou funcionário da recepção, **quero** que o sistema determine automaticamente a duração do atendimento, **para** evitar conflitos na agenda dos veterinários.

**Critérios de aceitação:**

- Dado que o atendimento seja uma consulta, quando o agendamento for realizado, então sua duração deverá ser de 30 minutos.
- Dado que o atendimento seja uma vacina, quando o agendamento for realizado, então sua duração deverá ser de 15 minutos.
- Dado que o atendimento seja um retorno, quando o agendamento for realizado, então sua duração deverá ser de 20 minutos.
- Dado que o usuário esteja realizando um agendamento, quando selecionar o atendimento, então não deverá poder escolher ou alterar sua duração.

## **HU05 — Respeito aos horários de funcionamento**

**Como** tutor ou funcionário da recepção, **quero** que o sistema disponibilize horários conforme o funcionamento da clínica, **para** evitar agendamentos fora do expediente.

**Critérios de aceitação:**

- Dado que seja de segunda a sexta-feira, quando o usuário consultar os horários, então deverão ser considerados os períodos das 08h às 12h e das 13h às 18h.
- Dado que seja sábado, quando o usuário consultar os horários, então deverão ser considerados os horários entre 08h e 12h.
- Dado que seja domingo, quando o usuário tentar realizar um agendamento, então o sistema não deverá permitir o agendamento.
- Dado que um atendimento não caiba integralmente no período de funcionamento, quando o usuário tentar agendá-lo, então o sistema deverá impedir a confirmação.
- Dado que o horário solicitado esteja dentro do intervalo de almoço, quando o usuário tentar agendar, então o sistema deverá impedir o agendamento.

## **HU06 — Regras de antecedência dos agendamentos**

**Como** tutor ou funcionário da recepção, **quero** que o sistema aplique regras de antecedência, **para** garantir a organização da agenda da clínica.

**Critérios de aceitação:**

- Dado que o agendamento esteja sendo realizado pelo site, quando o horário solicitado tiver menos de duas horas de antecedência, então o sistema deverá impedir a confirmação.
- Dado que o agendamento esteja sendo realizado pela recepção, quando houver um horário vago no momento da solicitação, então deverá ser permitido o encaixe.
- Dado que o usuário tente agendar um atendimento para mais de 60 dias a partir da data e hora da solicitação, quando confirmar o agendamento, então o sistema deverá impedir a operação.
- Dado que o usuário solicite um agendamento para até 60 dias, quando todas as demais condições forem atendidas, então o sistema deverá permitir a operação.

## **HU07 — Agendamento de emergências**

**Como** funcionário da recepção, **quero** realizar encaixes de emergência, **para** garantir que animais em situações urgentes sejam atendidos sem esperar por horários convencionais.

**Critérios de aceitação:**

- Dado que exista uma situação de emergência, quando a recepção solicitar um encaixe, então o sistema deverá permitir o tratamento diferenciado do agendamento.
- Dado que o atendimento seja classificado como emergência, quando for necessário realizar o encaixe, então o sistema deverá considerar que a emergência não pode esperar.

*Observação: a cliente não explicou como funcionará o encaixe de emergência. Os critérios acima representam apenas a necessidade identificada, e as regras operacionais precisam ser definidas.*

## **HU08 — Controle de conflitos na agenda**

**Como** funcionário da recepção, **quero** que o sistema impeça conflitos de horários, **para** evitar agendamentos simultâneos incompatíveis.

**Critérios de aceitação:**

- Dado que um veterinário já possua um agendamento em determinado horário, quando outro agendamento for solicitado para o mesmo veterinário e período conflitante, então o sistema deverá impedir a confirmação.
- Dado que um atendimento termine exatamente no horário de início de outro, quando o segundo agendamento for solicitado, então o sistema deverá permitir a operação, desde que não existam outros conflitos.
- Dado que um animal já possua um agendamento em determinado horário, quando for solicitado outro agendamento para o mesmo animal em horário conflitante, então o sistema deverá impedir a confirmação.

## **HU09 — Limite de agendamentos por animal**

**Como** funcionário da recepção ou tutor, **quero** que o sistema limite a quantidade de agendamentos futuros por animal, **para** evitar reservas excessivas que não são utilizadas.

**Critérios de aceitação:**

- Dado que um animal possua dois agendamentos futuros ativos, quando o tutor ou a recepção tentar realizar um terceiro agendamento, então o sistema deverá impedir a operação.
- Dado que um animal possua um agendamento que já começou, quando for solicitado outro agendamento, então esse atendimento não deverá contar como futuro para fins do limite.
- Dado que um agendamento tenha sido cancelado, quando um novo agendamento for solicitado, então o agendamento cancelado não deverá ser contabilizado no limite.
- Dado que um animal possua menos de dois agendamentos futuros ativos, quando um novo agendamento for solicitado, então o sistema poderá permitir a operação, desde que as demais regras sejam atendidas.
- Dado que o agendamento seja realizado pelo site ou pela recepção, quando o sistema verificar o limite, então deverá aplicar a mesma regra independentemente do canal utilizado.

## **HU10 — Cancelamento pelo tutor**

**Como** tutor, **quero** cancelar pelo site os agendamentos dos meus animais, **para** liberar horários quando não puder comparecer.

**Critérios de aceitação:**

- Dado que exista um agendamento de um animal vinculado ao tutor, quando ele solicitar o cancelamento pelo site com pelo menos 24 horas de antecedência, então o sistema deverá permitir o cancelamento.
- Dado que o agendamento tenha menos de 24 horas para começar, quando o tutor tentar cancelá-lo pelo site, então o sistema deverá impedir o cancelamento.
- Dado que um tutor tente cancelar um agendamento de um animal que não esteja vinculado a ele, quando solicitar a operação, então o sistema deverá impedir o cancelamento.

## **HU11 — Cancelamento pela recepção**

**Como** funcionário da recepção, **quero** cancelar agendamentos quando necessário, **para** manter a agenda atualizada diante de imprevistos.

**Critérios de aceitação:**

- Dado que exista um agendamento ativo, quando a recepção solicitar seu cancelamento, então o sistema deverá permitir a operação.
- Dado que o agendamento esteja próximo do horário de atendimento, quando a recepção solicitar o cancelamento, então o sistema deverá permitir a operação mesmo em cima da hora.
- Dado que a recepção cancele um agendamento, quando a operação for concluída, então o sistema deverá enviar um e-mail ao tutor informando o cancelamento.
- Dado que o tutor cancele seu próprio agendamento, quando a operação for concluída, então o sistema não deverá enviar um e-mail de notificação de cancelamento.

## **HU12 — Visualização da agenda do veterinário**

**Como** veterinário, **quero** visualizar minha agenda diária em ordem cronológica, **para** acompanhar os atendimentos programados.

**Critérios de aceitação:**

- Dado que o veterinário esteja autenticado, quando acessar sua agenda, então deverá visualizar os agendamentos do próprio dia.
- Dado que existam vários agendamentos para o dia, quando a agenda for exibida, então os atendimentos deverão aparecer em ordem crescente de horário.
- Dado que existam agendamentos cancelados, quando o veterinário visualizar a agenda, então os cancelados não deverão aparecer.
- Dado que um veterinário acesse a agenda, quando consultar os atendimentos, então deverá visualizar apenas os agendamentos correspondentes à sua própria agenda.

## **HU13 — Atendimento de animais exóticos**

**Como** tutor ou funcionário da recepção, **quero** identificar veterinários que atendam animais exóticos, **para** conseguir agendar atendimentos adequados para esses animais.

**Critérios de aceitação:**

- Dado que o animal seja exótico, como um coelho ou papagaio, quando for solicitado um agendamento, então o sistema deverá considerar que o atendimento depende do veterinário.
- Dado que um veterinário não atenda determinada espécie exótica, quando o usuário tentar selecioná-lo, então o sistema deverá impedir ou não disponibilizar essa opção.

## **HU14 — Tratamento diferenciado para clientes antigos**

**Como** funcionário da recepção, **quero** identificar clientes antigos, **para** oferecer a eles um tratamento diferenciado.

**Critérios de aceitação:**

- Dado que um cliente seja antigo, quando seus dados forem consultados, então o sistema deverá permitir sua identificação.
- Dado que um cliente antigo seja identificado, quando for realizado um atendimento ou agendamento, então o sistema deverá considerar seu tratamento diferenciado.

*Observação: a cliente não especificou quais benefícios ou regras compõem esse tratamento diferenciado.*

## **HU15 — Restrição de acesso aos dados pessoais**

**Como** funcionário da recepção, **quero** consultar os dados pessoais dos clientes, **para** realizar o atendimento e manter os cadastros atualizados.

**Critérios de aceitação:**

- Dado que um funcionário da recepção esteja autenticado, quando acessar o cadastro de um cliente, então deverá poder visualizar informações como telefone e endereço.
- Dado que um veterinário esteja autenticado, quando acessar o sistema, então não deverá ter acesso ao telefone e endereço dos clientes.

## **HU16 — Histórico dos animais**

**Como** funcionário da clínica, **quero** que o histórico de cada animal seja armazenado, **para** manter informações importantes sobre seus atendimentos e vacinas.

**Critérios de aceitação:**

- Dado que um animal possua registros de atendimentos, quando o sistema armazenar seu histórico, então essas informações deverão permanecer disponíveis por pelo menos cinco anos.
- Dado que um animal tenha recebido uma vacina, quando seu histórico for consultado, então o registro correspondente deverá estar preservado.

## **HU17 — Lembrete de consulta**

**Como** tutor, **quero** receber lembretes dos meus agendamentos, **para** não esquecer os atendimentos marcados para meus animais.

**Critérios de aceitação:**

\- Dado que exista um agendamento ativo para um animal do tutor, quando chegar o momento definido para o envio do lembrete, então o sistema deverá enviar uma notificação ao tutor.

*Observação: o canal e a antecedência do lembrete não foram especificados.*

# **2. Requisitos não funcionais**

Os requisitos não funcionais representam características de qualidade, segurança, disponibilidade e armazenamento do sistema identificadas durante a entrevista.

| ID    | Requisito não funcional        | Descrição                                                                                                                      |
| ----- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| RNF01 | Disponibilidade                | O site deverá estar sempre disponível, inclusive durante a madrugada, quando os tutores costumam realizar agendamentos.        |
| RNF02 | Segurança e controle de acesso | Somente funcionários da recepção poderão visualizar os dados pessoais dos clientes, como telefone e endereço.                  |
| RNF03 | Privacidade                    | Os veterinários não deverão ter acesso aos dados pessoais dos clientes que não sejam necessários para suas atividades.         |
| RNF04 | Retenção de dados              | O histórico de cada animal deverá ser armazenado por pelo menos cinco anos.                                                    |
| RNF05 | Integridade dos dados          | O sistema deverá manter a consistência dos agendamentos, impedindo conflitos de horários para veterinários e animais.          |
| RNF06 | Usabilidade                    | O sistema deverá permitir que os tutores realizem agendamentos diretamente pelo site, sem depender do atendimento da recepção. |
| RNF07 | Comunicação                    | O sistema deverá enviar e-mails aos tutores quando a recepção cancelar um agendamento.                                         |

**Observação:** alguns requisitos acima são características técnicas ou de qualidade, enquanto outros são regras de integridade e segurança. Foram classificados como não funcionais por representarem restrições e atributos do sistema, e não funcionalidades isoladas.

# **3. Dúvidas para a próxima reunião com a cliente**

Alguns pontos da entrevista ficaram incompletos ou ambíguos. As perguntas abaixo precisam ser esclarecidas antes de fechar os requisitos.

## **3.1. Cadastro e autenticação**

1. Como será feito o cadastro dos tutores no sistema?
2. Como o tutor comprovará que determinado animal pertence a ele?
3. Quais informações deverão ser armazenadas no cadastro do tutor?
4. Quais informações deverão ser armazenadas no cadastro do animal?
5. A recepção poderá cadastrar tutores e animais diretamente no sistema?
6. O sistema terá recuperação de senha?
7. Os veterinários e funcionários da recepção terão usuários e senhas individuais?

## **3.2. Veterinários e especialidades**

8. Como será definido quais veterinários atendem cada espécie de animal exótico?
9. Quais tipos de atendimento cada veterinário poderá realizar além das restrições já mencionadas?
10. Os três clínicos gerais terão agendas independentes?
11. Como serão definidos os horários de trabalho e as folgas dos veterinários?
12. O sistema deverá permitir cadastrar novos veterinários ou alterar suas especialidades?

## **3.3. Agendamentos e emergências**

13. Como deverá funcionar exatamente o encaixe de emergência?
14. Quem poderá registrar uma emergência: somente a recepção ou também os veterinários?
15. O encaixe de emergência poderá gerar sobreposição de horários?
16. Como o sistema deverá diferenciar uma emergência de um agendamento convencional?
17. A emergência deverá respeitar as regras de funcionamento da clínica?
18. O limite de dois agendamentos futuros por animal também se aplica às emergências?
19. A antecedência mínima de duas horas para agendamentos pelo site também se aplica aos retornos e vacinas?
20. O limite de 60 dias deverá considerar exatamente 60 dias corridos ou dois meses de calendário?
21. O tutor poderá escolher qualquer horário disponível ou o sistema apresentará horários previamente definidos?

## **3.4. Cancelamentos**

22. O limite de 24 horas para cancelamento pelo tutor deverá ser contado em horas corridas?
23. Quando o tutor não puder cancelar pelo site, o sistema deverá apresentar uma orientação para entrar em contato com a recepção?
24. A recepção poderá cancelar qualquer agendamento, inclusive os já iniciados?
25. O sistema deverá registrar quem realizou cada cancelamento e o motivo?
26. Caso o envio do e-mail de cancelamento falhe, o sistema deverá tentar enviá-lo novamente?

## **3.5. Agenda dos veterinários**

27. O veterinário poderá visualizar somente a agenda do dia atual ou também consultar datas futuras e anteriores?
28. Quais informações deverão aparecer em cada agendamento na agenda?
29. O veterinário poderá alterar ou cancelar seus próprios agendamentos?
30. A recepção poderá visualizar a agenda de todos os veterinários?

## **3.6. Animais exóticos e clientes antigos**

31. Como será identificado um animal exótico no cadastro?
32. A cliente poderá fornecer uma lista de espécies consideradas exóticas?
33. Como será definido quais veterinários atendem cada espécie?
34. O que caracteriza um cliente antigo: tempo de cadastro, quantidade de consultas ou outro critério?
35. Qual será exatamente o tratamento diferenciado oferecido aos clientes antigos?
36. Esse tratamento diferenciado afetará preços, prioridade de atendimento, horários ou alguma outra funcionalidade?

## **3.7. Histórico e lembretes**

37. Quais informações deverão compor o histórico do animal?
38. Os veterinários poderão consultar e atualizar o histórico dos animais?
39. A recepção também poderá consultar o histórico?
40. Após cinco anos, o histórico poderá ser excluído ou deverá continuar armazenado?
41. Como serão enviados os lembretes: por e-mail, SMS, WhatsApp ou outro canal?
42. Com quanto tempo de antecedência o lembrete deverá ser enviado?
43. O tutor poderá escolher se deseja receber lembretes?
44. O sistema deverá enviar lembretes também para vacinas e retornos?

## **3.8. Disponibilidade e aspectos técnicos**

45. O que a cliente entende por site sempre disponível? É necessário estabelecer uma meta de disponibilidade, como 99,9%?
46. O sistema deverá realizar backups automáticos?
47. Qual será o procedimento caso ocorra uma falha no sistema durante um agendamento?
48. O sistema deverá funcionar adequadamente em celulares, tablets e computadores?
49. Existe alguma preferência tecnológica ou infraestrutura já utilizada pela clínica?

# **4. Resumo dos pontos mais críticos**

Os pontos abaixo merecem prioridade na próxima reunião, pois podem alterar significativamente o funcionamento do sistema.

| Prioridade | Assunto                                | Motivo                                                                                    |
| ---------- | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| Alta       | Encaixes de emergência                 | A cliente afirmou que emergências não podem esperar, mas não definiu como serão tratadas. |
| Alta       | Autenticação e propriedade dos animais | Necessário para impedir que tutores agendem para animais de outras pessoas.               |
| Alta       | Clientes antigos                       | Existe uma necessidade de tratamento diferenciado, mas não há critérios definidos.        |
| Alta       | Cancelamentos                          | É necessário esclarecer regras de prazo, notificações e registros.                        |
| Alta       | Animais exóticos                       | É necessário definir a compatibilidade entre espécies e veterinários.                     |
| Média      | Lembretes                              | O canal e a antecedência dos lembretes não foram definidos.                               |
| Média      | Histórico                              | É necessário definir quais informações serão armazenadas e quem poderá consultá-las.      |
| Média      | Disponibilidade                        | É necessário estabelecer uma meta mensurável para a disponibilidade do site.              |

## **5. Considerações finais**

A entrevista permitiu identificar os principais processos do VetAgenda: agendamento pelo tutor, agendamento pela recepção, controle de disponibilidade, cancelamento, visualização de agendas, armazenamento de histórico e comunicação com os tutores.

Entretanto, existem três pontos especialmente importantes para a continuidade da análise:

1. **Regras de negócio incompletas:** emergências, clientes antigos e animais exóticos precisam de definições mais precisas.
2. **Segurança e permissões:** é necessário detalhar autenticação, cadastro e níveis de acesso.
3. **Requisitos não funcionais mensuráveis:** disponibilidade, backups e desempenho precisam de critérios objetivos.

**Recomendação:** antes de iniciar a implementação, validar as histórias de usuário com a cliente, principalmente as regras de emergência, cancelamento e limite de agendamentos. Isso reduzirá ambiguidades e evitará que a equipe desenvolva funcionalidades com comportamentos diferentes dos esperados pela clínica.
