# **VetAgenda — Especificação de Requisitos**

Com base exclusivamente nas informações fornecidas pela cliente na entrevista, segue uma primeira versão da especificação de requisitos do sistema VetAgenda.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Agendamento pelo tutor**

**Como** tutor, **quero** realizar agendamentos pelo site, **para** marcar atendimentos para meus animais sem precisar entrar em contato com a recepção.

**Critérios de aceitação:**

- Dado que o tutor está acessando o site, quando selecionar um animal de sua responsabilidade, um veterinário, o tipo de atendimento e um horário disponível, então o sistema deve permitir a realização do agendamento.
- Dado que o tutor tenta agendar para um animal pertencente a outra pessoa, quando solicitar o agendamento, então o sistema deve impedir a operação.
- Dado que o tutor seleciona um horário indisponível, quando tentar confirmar o agendamento, então o sistema deve impedir a marcação.

## **HU02 — Agendamento pela recepção**

**Como** recepcionista, **quero** realizar agendamentos para qualquer animal, **para** atender clientes que entram em contato por telefone ou comparecem presencialmente à clínica.

**Critérios de aceitação:**

- Dado que a recepcionista está realizando um agendamento, quando informar o animal, o veterinário, o tipo de atendimento e um horário disponível, então o sistema deve permitir a marcação.
- Dado que existe um horário vago no momento, quando a recepcionista realizar um agendamento, então o sistema deve permitir a marcação sem exigir antecedência mínima de duas horas.
- Dado que o animal já possui dois agendamentos futuros ativos, quando a recepcionista tentar marcar um terceiro, então o sistema deve impedir a operação.

## **HU03 — Seleção de veterinário conforme especialidade**

**Como** tutor ou recepcionista, **quero** selecionar veterinários compatíveis com o tipo de atendimento e com a disponibilidade da clínica, **para** garantir que o animal seja atendido por um profissional habilitado.

**Critérios de aceitação:**

- Dado que o atendimento selecionado é uma vacina, quando o sistema apresentar os veterinários disponíveis, então deve permitir apenas a seleção de clínicos gerais.
- Dado que o atendimento ocorrerá em um sábado, quando o sistema apresentar os veterinários disponíveis, então deve permitir apenas a seleção de clínicos gerais.
- Dado que o atendimento selecionado é uma consulta ou retorno, quando houver veterinários compatíveis disponíveis, então o sistema deve permitir a seleção desses profissionais.

## **HU04 — Definição automática da duração do atendimento**

**Como** tutor ou recepcionista, **quero** que o sistema determine automaticamente a duração do atendimento, **para** evitar conflitos na agenda dos veterinários.

**Critérios de aceitação:**

- Dado que o atendimento selecionado é uma consulta, quando o sistema calcular a duração, então deve considerar 30 minutos.
- Dado que o atendimento selecionado é uma vacina, quando o sistema calcular a duração, então deve considerar 15 minutos.
- Dado que o atendimento selecionado é um retorno, quando o sistema calcular a duração, então deve considerar 20 minutos.
- Dado que o tutor está realizando um agendamento, quando selecionar o atendimento, então não deve poder escolher ou alterar sua duração.

## **HU05 — Respeito ao horário de funcionamento**

**Como** tutor ou recepcionista, **quero** que os agendamentos respeitem os horários de funcionamento da clínica, **para** garantir que os atendimentos aconteçam dentro do expediente.

**Critérios de aceitação:**

- Dado que o dia é de segunda a sexta-feira, quando um agendamento for realizado, então o atendimento deverá ocorrer entre 8h e 12h ou entre 13h e 18h.
- Dado que o dia é sábado, quando um agendamento for realizado, então o atendimento deverá ocorrer entre 8h e 12h.
- Dado que o dia é domingo, quando alguém tentar realizar um agendamento, então o sistema deverá impedir a operação.
- Dado que o horário selecionado ultrapassa o início do intervalo de almoço ou o encerramento do expediente, quando o agendamento for solicitado, então o sistema deverá impedi-lo.
- Dado que um atendimento não cabe integralmente no período de funcionamento, quando o tutor ou recepcionista tentar agendá-lo, então o sistema deverá impedir a marcação.

## **HU06 — Controle de antecedência dos agendamentos**

**Como** tutor, **quero** que o sistema respeite os limites de antecedência para agendamentos, **para** permitir que a clínica organize sua rotina.

**Critérios de aceitação:**

- Dado que o tutor está realizando um agendamento pelo site, quando selecionar um horário com menos de duas horas de antecedência, então o sistema deverá impedir a marcação.
- Dado que a recepcionista está realizando um agendamento, quando selecionar um horário disponível no momento, então o sistema deverá permitir a marcação.
- Dado que um tutor ou recepcionista tenta agendar para uma data superior a 60 dias a partir do momento da solicitação, quando confirmar o agendamento, então o sistema deverá impedir a operação.
- Dado que o horário selecionado está dentro do limite de 60 dias, quando todas as demais regras forem atendidas, então o sistema poderá permitir o agendamento.

## **HU07 — Agendamento de emergências**

**Como** recepcionista, **quero** realizar encaixes de emergência, **para** garantir que animais em situações urgentes sejam atendidos sem espera.

**Critérios de aceitação:**

\- Dado que um animal necessita de atendimento de emergência, quando a clínica solicitar um encaixe, então o sistema deverá permitir o tratamento da emergência sem aplicar a espera normal de agendamento.

**Observação:** A cliente não detalhou como os encaixes de emergência devem funcionar. As regras específicas precisam ser definidas em reunião.

## **HU08 — Prevenção de conflitos na agenda**

**Como** tutor ou recepcionista, **quero** que o sistema verifique conflitos de horários, **para** evitar agendamentos simultâneos incompatíveis.

**Critérios de aceitação:**

- Dado que um veterinário já possui um atendimento agendado em determinado período, quando alguém tentar marcar outro atendimento que se sobreponha a esse período, então o sistema deverá impedir a operação.
- Dado que um atendimento termina exatamente no horário em que outro começa, quando o segundo agendamento for solicitado, então o sistema deverá permitir a marcação.
- Dado que um animal já possui um atendimento em determinado horário, quando alguém tentar agendar outro atendimento para o mesmo animal e horário, então o sistema deverá impedir a operação.

## **HU09 — Limite de agendamentos futuros por animal**

**Como** clínica veterinária, **quero** limitar a quantidade de agendamentos futuros por animal, **para** evitar reservas excessivas e faltas sem comparecimento.

**Critérios de aceitação:**

- Dado que um animal possui dois agendamentos futuros ativos, quando um novo agendamento for solicitado pelo tutor ou pela recepção, então o sistema deverá impedir a criação de um terceiro.
- Dado que um dos agendamentos do animal já começou, quando um novo agendamento for solicitado, então esse atendimento não deverá mais contar como agendamento futuro.
- Dado que um agendamento foi cancelado, quando um novo agendamento for solicitado, então o agendamento cancelado não deverá ser contabilizado no limite de dois.

## **HU10 — Cancelamento pelo tutor**

**Como** tutor, **quero** cancelar pelo site os agendamentos dos meus próprios animais, **para** liberar horários quando não puder comparecer.

**Critérios de aceitação:**

- Dado que o tutor possui um agendamento para um de seus animais com pelo menos 24 horas de antecedência, quando solicitar o cancelamento pelo site, então o sistema deverá permitir a operação.
- Dado que o tutor tenta cancelar pelo site um agendamento com menos de 24 horas de antecedência, quando solicitar o cancelamento, então o sistema deverá impedir a operação.
- Dado que o tutor tenta cancelar um agendamento de um animal pertencente a outra pessoa, quando solicitar o cancelamento, então o sistema deverá impedir a operação.
- Dado que o tutor realizou o cancelamento pelo site, quando a operação for concluída, então o sistema não deverá enviar e-mail de cancelamento ao tutor.

## **HU11 — Cancelamento pela recepção**

**Como** recepcionista, **quero** cancelar agendamentos quando necessário, **para** manter a agenda atualizada diante de imprevistos.

**Critérios de aceitação:**

- Dado que existe um agendamento ativo, quando a recepcionista solicitar seu cancelamento, então o sistema deverá permitir a operação, inclusive quando faltar menos de 24 horas para o atendimento.
- Dado que a recepcionista cancelar um agendamento, quando a operação for concluída, então o sistema deverá enviar um e-mail ao tutor responsável.
- Dado que um agendamento foi cancelado pela recepção, quando a agenda do veterinário for consultada, então o agendamento cancelado não deverá aparecer.

## **HU12 — Visualização da agenda do veterinário**

**Como** veterinário, **quero** visualizar minha agenda diária em ordem cronológica, **para** acompanhar os atendimentos programados.

**Critérios de aceitação:**

- Dado que o veterinário acessa sua agenda, quando consultar os compromissos de determinado dia, então o sistema deverá apresentar os agendamentos em ordem crescente de horário.
- Dado que existem agendamentos cancelados, quando o veterinário consultar sua agenda, então esses agendamentos não deverão aparecer.
- Dado que um veterinário acessa o sistema, quando consultar sua agenda, então deverá visualizar os atendimentos correspondentes à sua própria agenda.

## **HU13 — Atendimento de animais exóticos**

**Como** tutor de um animal exótico, **quero** encontrar veterinários que atendam a espécie do meu animal, **para** conseguir agendar um atendimento adequado.

**Critérios de aceitação:**

- Dado que o animal é exótico, como um coelho ou papagaio, quando o tutor ou a recepcionista tentar realizar um agendamento, então o sistema deverá considerar a compatibilidade do veterinário com o animal.
- Dado que um veterinário não atende determinada espécie, quando um agendamento para essa espécie for solicitado, então o sistema não deverá permitir a seleção desse profissional.

## **HU14 — Diferenciação de clientes antigos**

**Como** clínica veterinária, **quero** identificar clientes antigos e oferecer a eles um tratamento diferenciado, **para** manter um relacionamento adequado com clientes recorrentes.

**Critérios de aceitação:**

- Dado que um cliente é identificado como antigo, quando seus dados forem consultados pelo sistema, então deverá ser possível identificá-lo como cliente antigo.
- Dado que um cliente antigo realiza uma operação no sistema, quando as regras de diferenciação forem aplicadas, então o sistema deverá permitir o tratamento diferenciado definido pela clínica.

**Observação:** A cliente não especificou qual será o tratamento diferenciado.

## **HU15 — Restrição de acesso aos dados dos clientes**

**Como** clínica veterinária, **quero** restringir o acesso aos dados pessoais dos clientes, **para** garantir que informações como telefone e endereço sejam visualizadas somente por pessoas autorizadas.

**Critérios de aceitação:**

- Dado que um usuário possui perfil de recepcionista, quando consultar os dados de um cliente, então o sistema deverá permitir a visualização de telefone e endereço.
- Dado que um usuário possui perfil de veterinário, quando acessar informações de um cliente, então o sistema não deverá permitir a visualização de telefone e endereço.

## **HU16 — Armazenamento do histórico dos animais**

**Como** clínica veterinária, **quero** manter o histórico de cada animal armazenado por pelo menos cinco anos, **para** consultar informações importantes, especialmente sobre vacinação.

**Critérios de aceitação:**

- Dado que existem informações no histórico de um animal, quando o sistema armazená-las, então deverá mantê-las disponíveis por pelo menos cinco anos.
- Dado que a clínica precisa consultar o histórico de um animal, quando realizar a consulta, então o sistema deverá disponibilizar os registros armazenados.

## **HU17 — Lembretes de consultas**

**Como** tutor, **quero** receber lembretes sobre meus agendamentos, **para** não esquecer os atendimentos dos meus animais.

**Critérios de aceitação:**

- Dado que um animal possui um agendamento ativo, quando chegar o momento definido para o envio do lembrete, então o sistema deverá enviar uma notificação ao tutor.
- Dado que um agendamento foi cancelado, quando o sistema processar os lembretes, então não deverá enviar lembrete para aquele atendimento cancelado.

**Observação:** O canal e a antecedência dos lembretes não foram definidos.

# **2. Requisitos não funcionais**

Os requisitos não funcionais identificados na entrevista são:

| ID    | Requisito não funcional | Descrição                                                                                  |
| ----- | ----------------------- | ------------------------------------------------------------------------------------------ |
| RNF01 | Disponibilidade         | O site deverá permanecer disponível continuamente, inclusive durante a madrugada.          |
| RNF02 | Segurança               | O acesso aos dados pessoais dos clientes deverá ser restrito conforme o perfil do usuário. |
| RNF03 | Privacidade             | Apenas a recepção poderá visualizar telefone e endereço dos clientes.                      |
| RNF04 | Retenção de dados       | O histórico de cada animal deverá ser armazenado por pelo menos cinco anos.                |

**Observação:** A disponibilidade contínua foi expressamente solicitada pela cliente. Não foram definidos percentuais de disponibilidade, tempo máximo de indisponibilidade ou procedimentos de recuperação.

# **3. Dúvidas para a próxima reunião com a cliente**

As perguntas abaixo buscam esclarecer regras de negócio que ficaram incompletas ou ambíguas durante a entrevista.

## **3.1. Agendamento e cadastro**

1. O tutor precisará criar uma conta e fazer login para realizar agendamentos pelo site?
2. Como será feita a identificação do tutor e a comprovação de que ele é responsável pelo animal?
3. Como será realizado o cadastro de tutores e animais?
4. Quais informações deverão ser obrigatórias no cadastro de um animal?
5. A recepção poderá cadastrar novos tutores e animais diretamente no sistema?
6. O tutor poderá visualizar todos os seus animais cadastrados e seus respectivos históricos?

## **3.2. Veterinários e especialidades**

7. Como será definido quais veterinários atendem animais exóticos?
8. Quais espécies cada veterinário poderá atender?
9. Consultas e retornos poderão ser realizados por qualquer veterinário ou haverá restrições por especialidade?
10. Um veterinário poderá bloquear horários da própria agenda para compromissos pessoais, férias ou ausências?
11. Como será feito o cadastro dos cinco veterinários e de suas especialidades?

## **3.3. Horários e disponibilidade**

12. Os horários de atendimento poderão começar em qualquer minuto ou existirão intervalos fixos, como a cada 15 ou 30 minutos?
13. O horário de encerramento às 18h significa que o último atendimento precisa terminar até esse horário?
14. Existem feriados ou datas especiais em que a clínica não funciona?
15. O limite de 60 dias considera dias corridos ou dias úteis?
16. A antecedência mínima de duas horas para agendamento pelo site deverá considerar o horário de funcionamento ou o tempo corrido?

## **3.4. Emergências**

17. Como será realizado o encaixe de emergências no sistema?
18. Quem poderá cadastrar um atendimento de emergência: somente a recepção ou também os veterinários?
19. Emergências poderão ultrapassar os limites de horário de funcionamento?
20. Um atendimento de emergência poderá gerar conflito com agendamentos já existentes?
21. O sistema deverá permitir que a recepção reorganize outros agendamentos para acomodar uma emergência?
22. O atendimento de emergência deverá ser identificado de forma especial na agenda?

## **3.5. Limite de agendamentos e conflitos**

23. O limite de dois agendamentos futuros será aplicado por animal, independentemente do tutor que realizou a marcação?
24. O que acontece quando um tutor tenta realizar um terceiro agendamento, mas um dos dois existentes está prestes a começar?
25. Como o sistema deverá tratar dois agendamentos que começam no mesmo horário, mas possuem durações diferentes?
26. O limite de dois agendamentos também será aplicado aos encaixes de emergência?
27. Os agendamentos concluídos deixarão de contar automaticamente para o limite?

## **3.6. Cancelamentos**

28. O prazo de 24 horas para cancelamento pelo tutor será contado em horas corridas ou considerando o horário de funcionamento?
29. O tutor poderá cancelar somente o agendamento inteiro ou também poderá solicitar alterações de data e horário?
30. Quando o tutor não puder cancelar pelo site por estar dentro do prazo de 24 horas, o sistema deverá apresentar alguma orientação para entrar em contato com a recepção?
31. O que deverá acontecer se o envio do e-mail de cancelamento pela recepção falhar?
32. A recepção poderá cancelar agendamentos de qualquer veterinário?

## **3.7. Clientes antigos**

33. O que caracteriza um cliente antigo: tempo de cadastro, quantidade de consultas ou frequência de atendimento?
34. Qual será exatamente o tratamento diferenciado oferecido aos clientes antigos?
35. Esse tratamento diferenciado deverá ser aplicado automaticamente pelo sistema?
36. A recepção poderá alterar manualmente a classificação de um cliente?

## **3.8. Histórico dos animais**

37. Quais informações deverão compor o histórico do animal?
38. Quem poderá consultar e atualizar o histórico: recepcionistas, veterinários ou ambos?
39. O histórico deverá registrar consultas, vacinas, retornos, diagnósticos e procedimentos?
40. Após cinco anos, os registros poderão ser excluídos ou deverão continuar armazenados?
41. O tutor poderá visualizar o histórico do próprio animal pelo site?

## **3.9. Lembretes e notificações**

42. Os lembretes serão enviados por e-mail, SMS, WhatsApp ou outro canal?
43. Com quantas horas ou dias de antecedência o lembrete deverá ser enviado?
44. O tutor poderá escolher se deseja receber lembretes?
45. O sistema deverá enviar mais de um lembrete para o mesmo agendamento?
46. O que acontecerá se o endereço de e-mail do tutor estiver inválido?

## **3.10. Segurança e disponibilidade**

47. Quais perfis de usuário existirão além de tutor, recepcionista e veterinário?
48. Os veterinários poderão visualizar informações clínicas dos animais sem visualizar os dados pessoais dos tutores?
49. A recepção poderá consultar o histórico médico completo dos animais?
50. A cliente deseja estabelecer um percentual mínimo de disponibilidade do site, por exemplo, 99,9%?
51. Deverá existir uma rotina de backup dos dados?
52. Quais mecanismos de autenticação e recuperação de senha serão necessários?

# **4. Resumo da análise**

A entrevista permitiu identificar os principais processos e regras de negócio do VetAgenda.

**Visão geral dos requisitos identificados**

# **17**

Histórias de usuário

# **4**

Requisitos não funcionais

# **52**

Dúvidas para esclarecimento

# **3**

Perfis principais identificados: tutor, recepcionista e veterinário

**Pontos que merecem prioridade na próxima reunião:**

1. **Emergências:** definir como funcionam os encaixes e quais regras podem ser flexibilizadas.
2. **Clientes antigos:** estabelecer critérios objetivos para classificação e tratamento diferenciado.
3. **Animais exóticos:** definir a compatibilidade entre espécies e veterinários.
4. **Lembretes:** definir canal e antecedência das notificações.
5. **Segurança:** detalhar autenticação e permissões de cada perfil.

**Conclusão:** O VetAgenda possui regras de negócio bem identificadas para agendamento, disponibilidade, cancelamento e controle de conflitos. Entretanto, alguns requisitos ainda precisam de esclarecimento para evitar interpretações diferentes durante o desenvolvimento e os testes do sistema.

A especificação deverá ser revisada e validada com a cliente antes de ser considerada definitiva.
