# **Especificação de Requisitos — VetAgenda**

Com base exclusivamente nas informações fornecidas na entrevista com a Dra. Luiza, segue uma primeira versão da especificação de requisitos do sistema VetAgenda.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Agendamento pelo tutor**

**Como tutor**, quero agendar consultas para meus próprios animais pelo site, para conseguir marcar atendimentos sem depender da recepção.

Critérios de aceitação:

- **Dado** que o tutor esteja autenticado e possua animais cadastrados, quando selecionar um de seus animais, um veterinário, o tipo de atendimento e um horário disponível, então o sistema deverá permitir o agendamento.
- **Dado** que o tutor tente agendar para um animal pertencente a outra pessoa, quando solicitar o agendamento, então o sistema deverá impedir a operação.
- **Dado** que o tutor tente realizar um agendamento pelo site com menos de duas horas de antecedência, quando confirmar a solicitação, então o sistema deverá impedir o agendamento.
- **Dado** que o tutor tente agendar para uma data superior a sessenta dias a partir do momento da solicitação, quando confirmar o agendamento, então o sistema deverá impedir a operação.

## **HU02 — Agendamento pela recepção**

**Como recepcionista**, quero realizar agendamentos para qualquer animal, para atender clientes que entram em contato por telefone ou presencialmente.

Critérios de aceitação:

- **Dado** que um cliente solicite um agendamento, quando a recepcionista informar o animal, o veterinário, o tipo de atendimento e o horário, então o sistema deverá permitir o agendamento caso todas as regras sejam atendidas.
- **Dado** que exista um horário vago para o momento atual, quando a recepcionista solicitar um encaixe, então o sistema deverá permitir o agendamento, respeitando as demais restrições aplicáveis.
- **Dado** que a recepcionista tente agendar para uma data superior a sessenta dias, quando confirmar a operação, então o sistema deverá impedir o agendamento.

## **HU03 — Seleção de veterinário conforme especialidade**

**Como tutor ou recepcionista**, quero selecionar um veterinário compatível com o tipo de atendimento e com a disponibilidade da clínica, para garantir que o animal seja atendido por um profissional adequado.

Critérios de aceitação:

- **Dado** que o atendimento seja uma vacina, quando o usuário selecionar o veterinário, então o sistema deverá permitir somente veterinários clínicos gerais.
- **Dado** que o atendimento seja realizado em um sábado, quando o usuário selecionar o veterinário, então o sistema deverá disponibilizar somente clínicos gerais.
- **Dado** que o animal seja exótico, quando o usuário selecionar um veterinário, então o sistema deverá considerar que o atendimento depende do profissional escolhido.

## **HU04 — Definição automática da duração do atendimento**

**Como tutor ou recepcionista**, quero que o sistema determine automaticamente a duração do atendimento, para que os horários sejam organizados corretamente.

Critérios de aceitação:

- **Dado** que o atendimento seja uma consulta, quando o agendamento for realizado, então o sistema deverá reservar trinta minutos.
- **Dado** que o atendimento seja uma vacina, quando o agendamento for realizado, então o sistema deverá reservar quinze minutos.
- **Dado** que o atendimento seja um retorno, quando o agendamento for realizado, então o sistema deverá reservar vinte minutos.

## **HU05 — Respeito ao horário de funcionamento**

**Como tutor ou recepcionista**, quero que o sistema disponibilize horários somente durante o funcionamento da clínica, para evitar agendamentos fora do expediente.

Critérios de aceitação:

- **Dado** que seja de segunda a sexta-feira, quando o usuário consultar os horários disponíveis, então o sistema deverá considerar o funcionamento das 8h às 12h e das 13h às 18h.
- **Dado** que seja sábado, quando o usuário consultar os horários disponíveis, então o sistema deverá considerar o funcionamento das 8h às 12h.
- **Dado** que seja domingo, quando o usuário tentar agendar, então o sistema deverá impedir o agendamento.
- **Dado** que o horário selecionado ultrapasse o início do intervalo de almoço ou o encerramento do expediente, quando o usuário tentar confirmar, então o sistema deverá impedir o agendamento.

## **HU06 — Controle de conflitos de horários**

**Como tutor ou recepcionista**, quero que o sistema impeça conflitos entre agendamentos, para garantir que veterinários e animais não tenham compromissos simultâneos.

Critérios de aceitação:

- **Dado** que um veterinário já possua um agendamento em determinado período, quando outro usuário tentar agendar um atendimento que coincida com esse período, então o sistema deverá impedir o novo agendamento.
- **Dado** que um atendimento termine exatamente no horário em que outro começa, quando o usuário solicitar o agendamento, então o sistema deverá permitir a operação.
- **Dado** que um animal já possua um agendamento em determinado período, quando outro usuário tentar agendar o mesmo animal com outro veterinário no mesmo horário, então o sistema deverá impedir o agendamento.

## **HU07 — Limite de agendamentos por animal**

**Como clínica**, quero limitar a quantidade de agendamentos futuros por animal, para evitar reservas excessivas que não são utilizadas.

Critérios de aceitação:

- **Dado** que um animal possua dois agendamentos futuros ativos, quando o tutor ou a recepção tentar realizar um terceiro agendamento, então o sistema deverá impedir a operação.
- **Dado** que um dos agendamentos do animal já tenha começado, quando o usuário solicitar um novo agendamento, então o sistema deverá permitir a operação, desde que as demais regras sejam atendidas.
- **Dado** que um dos agendamentos tenha sido cancelado, quando o usuário solicitar um novo agendamento, então o sistema deverá permitir a operação, desde que as demais regras sejam atendidas.
- **Dado** que o animal já possua um agendamento futuro, quando outro for solicitado, então o sistema deverá considerar o limite independentemente de o agendamento anterior ter sido realizado pelo site ou pela recepção.

## **HU08 — Cancelamento pelo tutor**

**Como tutor**, quero cancelar os agendamentos dos meus próprios animais pelo site, para conseguir liberar horários quando não puder comparecer.

Critérios de aceitação:

- **Dado** que o tutor possua um agendamento de seu animal marcado para daqui a mais de 24 horas, quando solicitar o cancelamento pelo site, então o sistema deverá permitir o cancelamento.
- **Dado** que o agendamento esteja a menos de 24 horas de acontecer, quando o tutor tentar cancelar pelo site, então o sistema deverá impedir o cancelamento.
- **Dado** que o tutor tente cancelar um agendamento de um animal que não lhe pertence, quando solicitar a operação, então o sistema deverá impedir o cancelamento.
- **Dado** que o tutor tenha cancelado um agendamento pelo site, quando a operação for concluída, então o sistema não precisará enviar e-mail de notificação.

## **HU09 — Cancelamento pela recepção**

**Como recepcionista**, quero cancelar agendamentos quando necessário, para manter a agenda atualizada diante de imprevistos.

Critérios de aceitação:

- **Dado** que exista um agendamento ativo, quando a recepcionista solicitar seu cancelamento, mesmo que esteja próximo do horário de atendimento, então o sistema deverá permitir a operação.
- **Dado** que a recepcionista cancele um agendamento, quando a operação for concluída, então o sistema deverá enviar um e-mail ao tutor informando o cancelamento.

## **HU10 — Visualização da agenda do veterinário**

**Como veterinário**, quero visualizar minha agenda diária em ordem cronológica, para acompanhar os atendimentos programados.

Critérios de aceitação:

- **Dado** que o veterinário acesse sua agenda, quando consultar os atendimentos de determinado dia, então o sistema deverá exibir os agendamentos em ordem crescente de horário.
- **Dado** que existam agendamentos cancelados no dia, quando o veterinário consultar a agenda, então o sistema não deverá exibir os agendamentos cancelados.
- **Dado** que um veterinário consulte a agenda, quando visualizar os dados dos atendimentos, então o sistema não deverá disponibilizar telefone e endereço dos clientes.

## **HU11 — Tratamento de emergências**

**Como recepcionista**, quero realizar encaixes de emergência, para garantir atendimento aos animais que não podem esperar.

Critérios de aceitação:

\- **Dado** que um animal necessite de atendimento emergencial, quando a recepção solicitar um encaixe, então o sistema deverá permitir o atendimento sem que a emergência precise aguardar um horário convencional.

## **HU12 — Atendimento de animais exóticos**

**Como recepcionista**, quero verificar a possibilidade de atendimento de animais exóticos conforme o veterinário, para realizar agendamentos compatíveis com a capacidade da clínica.

Critérios de aceitação:

\- **Dado** que o animal seja exótico, quando for solicitado um agendamento, então o sistema deverá considerar que o atendimento depende do veterinário escolhido.

## **HU13 — Consulta aos dados dos clientes**

**Como recepcionista**, quero consultar os dados cadastrais dos clientes, incluindo telefone e endereço, para realizar o atendimento administrativo.

Critérios de aceitação:

- **Dado** que a recepcionista esteja utilizando o sistema, quando consultar o cadastro de um cliente, então o sistema deverá permitir a visualização de telefone e endereço.
- **Dado** que um veterinário acesse o sistema, quando tentar consultar telefone ou endereço de um cliente, então o sistema não deverá permitir o acesso a essas informações.

## **HU14 — Histórico dos animais**

**Como veterinário**, quero consultar o histórico de cada animal, para acompanhar seus atendimentos e informações anteriores.

Critérios de aceitação:

- **Dado** que um animal possua histórico registrado, quando o veterinário consultar seu histórico, então o sistema deverá disponibilizar as informações armazenadas.
- **Dado** que um registro pertença ao histórico de um animal, quando completar cinco anos de armazenamento, então o sistema deverá garantir que ele ainda esteja disponível pelo menos até esse período.

## **HU15 — Lembrete de consulta**

**Como tutor**, quero receber lembretes sobre as consultas agendadas, para não esquecer os compromissos do meu animal.

Critérios de aceitação:

\- **Dado** que exista uma consulta agendada, quando chegar o momento definido para o envio do lembrete, então o sistema deverá enviar uma notificação ao tutor.

## **HU16 — Diferenciação de clientes antigos**

**Como clínica**, quero identificar clientes antigos e oferecer um tratamento diferenciado, para manter um relacionamento adequado com clientes recorrentes.

Critérios de aceitação:

\- **Dado** que um cliente seja antigo, quando seu cadastro ou atendimento for consultado, então o sistema deverá permitir identificá-lo para receber o tratamento diferenciado.

# **2. Requisitos não funcionais**

Os requisitos não funcionais representam características de qualidade, segurança, disponibilidade e armazenamento mencionadas na entrevista.

| ID    | Requisito não funcional | Descrição                                                                                                                        |
| ----- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Disponibilidade         | O site deverá permanecer disponível continuamente, inclusive durante a madrugada, para permitir agendamentos a qualquer momento. |
| RNF02 | Segurança               | O acesso aos dados pessoais dos clientes, como telefone e endereço, deverá ser restrito à recepção.                              |
| RNF03 | Controle de acesso      | Veterinários não deverão ter acesso aos dados pessoais de contato e endereço dos clientes.                                       |
| RNF04 | Retenção de dados       | O histórico de cada animal deverá ser armazenado por, no mínimo, cinco anos.                                                     |

**Observação:** A entrevista não especifica percentuais de disponibilidade, tecnologias, padrões de segurança, desempenho ou mecanismos de recuperação de dados. Esses pontos precisam ser esclarecidos com a cliente.

# **3. Dúvidas para a próxima reunião com a cliente**

As dúvidas abaixo são pontos que não foram suficientemente detalhados na entrevista e precisam ser esclarecidos antes da implementação.

## **3.1. Cadastro e autenticação**

1. Como será realizado o cadastro dos tutores no sistema?
2. O tutor precisará criar uma conta e fazer login para realizar agendamentos?
3. Como será comprovado que determinado animal pertence ao tutor?
4. A recepção será responsável por cadastrar tutores e animais?
5. Quais informações deverão ser armazenadas no cadastro dos animais?
6. Como será realizada a recuperação de senha?

## **3.2. Veterinários e especialidades**

7. Os cinco veterinários terão seus horários individuais cadastrados no sistema?
8. Como será definida a disponibilidade de cada veterinário?
9. Os veterinários poderão informar férias, folgas, afastamentos e indisponibilidades?
10. Como será determinado qual veterinário pode atender animais exóticos?
11. Um veterinário clínico geral poderá atender qualquer tipo de animal?
12. Existem outros tipos de atendimento além de consulta, vacina e retorno?

## **3.3. Agendamentos**

13. O limite de sessenta dias considera exatamente sessenta dias corridos ou dias úteis?
14. O limite de antecedência de duas horas vale apenas para agendamentos pelo site ou também para a recepção?
15. O encaixe feito pela recepção precisa respeitar o horário de funcionamento?
16. Como serão tratados os atendimentos de emergência que ultrapassarem a duração normal ou coincidirem com outros agendamentos?
17. Emergências poderão desconsiderar todas as regras de agendamento ou somente a disponibilidade de horários?
18. O tutor poderá alterar um agendamento existente ou precisará cancelá-lo e criar outro?
19. Os horários disponíveis serão apresentados em intervalos fixos ou dependerão da duração do atendimento?
20. O sistema deverá considerar feriados e dias em que a clínica excepcionalmente não funcionar?

## **3.4. Limite de agendamentos**

21. O limite de dois agendamentos futuros por animal considera somente agendamentos ativos?
22. Como o sistema deverá tratar um agendamento que já começou, mas ainda não terminou?
23. O limite de dois agendamentos também deverá considerar os encaixes de emergência?
24. Se o tutor tiver dois animais, cada animal poderá ter até dois agendamentos independentemente?

## **3.5. Cancelamentos**

25. O cancelamento pelo tutor é permitido exatamente 24 horas antes do atendimento ou somente quando ultrapassar esse prazo?
26. Se a recepção cancelar um agendamento, qual endereço de e-mail deverá receber a notificação?
27. O que deverá acontecer se o e-mail de notificação não puder ser enviado?
28. A recepção deverá informar o motivo do cancelamento?
29. O tutor deverá receber alguma confirmação quando cancelar um agendamento pelo site?

## **3.6. Histórico dos animais**

30. Quais informações deverão compor o histórico do animal?
31. O histórico será atualizado automaticamente após cada atendimento?
32. Quem poderá consultar e atualizar o histórico?
33. Os registros poderão ser alterados ou excluídos?
34. Após cinco anos, os registros poderão ser excluídos ou a clínica deseja mantê-los por prazo maior?

## **3.7. Lembretes e notificações**

35. Com quanto tempo de antecedência o lembrete deverá ser enviado?
36. O lembrete será enviado por e-mail, SMS, WhatsApp ou outro canal?
37. O tutor poderá escolher se deseja receber lembretes?
38. O sistema deverá enviar lembretes também para retornos e vacinas?
39. O tutor deverá receber notificações quando a clínica alterar um agendamento?

## **3.8. Clientes antigos**

40. O que caracteriza um cliente antigo: tempo de cadastro, quantidade de consultas ou frequência de atendimento?
41. Qual será exatamente o tratamento diferenciado oferecido a esses clientes?
42. Esse tratamento será aplicado automaticamente pelo sistema ou dependerá de uma decisão da recepção?

## **3.9. Segurança e disponibilidade**

43. A recepção terá acesso a todas as informações dos clientes e animais?
44. Os veterinários poderão consultar somente seus próprios agendamentos ou também os dos demais profissionais?
45. A clínica deseja registrar quem realizou cada agendamento, alteração ou cancelamento?
46. Qual nível de disponibilidade é esperado para o site? A cliente mencionou funcionamento contínuo, mas não definiu um percentual.
47. Deverá existir cópia de segurança dos dados? Com qual frequência?
48. O sistema deverá permitir acesso simultâneo de vários tutores e funcionários?

# **4. Pontos críticos para validação**

Alguns assuntos merecem prioridade na próxima reunião porque podem alterar significativamente as regras de negócio e a arquitetura do sistema.

| Prioridade | Assunto                                | Motivo                                                                                                       |
| ---------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Alta       | Emergências                            | A cliente afirma que emergências sempre serão encaixadas, mas não define como lidar com conflitos de agenda. |
| Alta       | Clientes antigos                       | O tratamento diferenciado foi mencionado, mas não foi explicado.                                             |
| Alta       | Animais exóticos                       | Não foram definidos os veterinários habilitados para esse atendimento.                                       |
| Alta       | Autenticação e propriedade dos animais | É necessário garantir que o tutor só agende e cancele para seus próprios animais.                            |
| Alta       | Lembretes                              | Não foram definidos canal nem antecedência das notificações.                                                 |
| Média      | Disponibilidade dos veterinários       | É necessário conhecer as agendas individuais e as exceções de funcionamento.                                 |
| Média      | Histórico                              | É preciso definir quais informações serão registradas e quem poderá alterá-las.                              |
| Média      | Disponibilidade do sistema             | A exigência de funcionamento contínuo precisa ser transformada em uma meta mensurável.                       |

**Conclusão:** A entrevista fornece uma boa base para definir as principais funcionalidades do VetAgenda, especialmente agendamento, cancelamento, controle de horários, restrições por veterinário e gestão de agendas. Entretanto, os pontos levantados precisam ser validados com a cliente antes de se estabelecer uma especificação definitiva, evitando decisões de implementação baseadas em suposições.
