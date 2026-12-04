# **Especificação de Requisitos — EmprestaCampus**

Com base exclusivamente na entrevista com a cliente, os requisitos do sistema EmprestaCampus foram organizados em histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Solicitar empréstimo de equipamento**

**Como** estudante ou professor, **quero** escolher um equipamento, o horário de retirada e o horário de devolução, **para** realizar empréstimos de equipamentos do campus.

Critérios de aceitação:

- **Dado** que o usuário está autenticado como estudante ou professor, quando acessar a opção de empréstimo, então poderá escolher entre os equipamentos disponíveis para seu perfil.
- **Dado** que o usuário selecionou um equipamento disponível, quando informar os horários de retirada e devolução, então o sistema deverá registrar a solicitação se todas as regras forem atendidas.
- **Dado** que o usuário é um técnico, quando tentar solicitar um empréstimo para si mesmo, então o sistema deverá impedir a solicitação.

## **HU02 — Restringir equipamentos por perfil**

**Como** coordenadora do setor, **quero** restringir os equipamentos disponíveis conforme o perfil do usuário, **para** garantir que cada categoria de usuário utilize apenas os equipamentos permitidos.

Critérios de aceitação:

- **Dado** que o usuário é estudante, quando consultar os equipamentos disponíveis para empréstimo, então poderá solicitar apenas notebooks e câmeras.
- **Dado** que o usuário é estudante, quando tentar solicitar um projetor, então o sistema deverá impedir a solicitação.
- **Dado** que o usuário é professor, quando consultar os equipamentos disponíveis, então poderá solicitar notebooks, câmeras e projetores.

## **HU03 — Validar duração do empréstimo**

**Como** coordenadora do setor, **quero** que o sistema valide a duração dos empréstimos conforme o perfil do usuário, **para** garantir o uso adequado dos equipamentos.

Critérios de aceitação:

- **Dado** que um usuário solicita um empréstimo com duração inferior a uma hora, quando enviar a solicitação, então o sistema deverá rejeitá-la.
- **Dado** que um professor solicita um empréstimo com duração superior a seis horas, quando enviar a solicitação, então o sistema deverá rejeitá-la.
- **Dado** que um estudante solicita um empréstimo com duração superior a três horas, quando enviar a solicitação, então o sistema deverá rejeitá-la.
- **Dado** que um usuário solicita um empréstimo com duração entre uma e seis horas, respeitando o limite de seu perfil, quando enviar a solicitação, então o sistema deverá aceitar a duração.
- **Dado** que um usuário solicita um empréstimo, quando informar horários em dias diferentes, então o sistema deverá rejeitar a solicitação.

## **HU04 — Validar antecedência da solicitação**

**Como** coordenadora do setor, **quero** que o sistema controle a antecedência das solicitações, **para** permitir a preparação dos equipamentos e evitar reservas muito distantes.

Critérios de aceitação:

- **Dado** que o usuário solicita um empréstimo com menos de uma hora de antecedência, quando enviar a solicitação, então o sistema deverá rejeitá-la.
- **Dado** que o usuário solicita um empréstimo com pelo menos uma hora e no máximo quinze dias de antecedência, quando enviar a solicitação, então o sistema deverá aceitar a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o usuário solicita um empréstimo com mais de quinze dias de antecedência, quando enviar a solicitação, então o sistema deverá rejeitá-la.

## **HU05 — Restringir horários de funcionamento**

**Como** coordenadora do setor, **quero** que os empréstimos respeitem o horário de funcionamento do setor, **para** garantir que as retiradas e devoluções ocorram durante o expediente.

Critérios de aceitação:

- **Dado** que o usuário solicita um empréstimo de segunda a sexta-feira, com retirada e devolução entre 8h e 20h, quando enviar a solicitação, então o sistema deverá aceitá-la se as demais regras forem atendidas.
- **Dado** que o usuário informa retirada ou devolução antes das 8h, quando enviar a solicitação, então o sistema deverá rejeitá-la.
- **Dado** que o usuário informa retirada ou devolução depois das 20h, quando enviar a solicitação, então o sistema deverá rejeitá-la.
- **Dado** que o usuário solicita um empréstimo para sábado ou domingo, quando enviar a solicitação, então o sistema deverá rejeitá-la.

## **HU06 — Evitar conflitos de horários**

**Como** coordenadora do setor, **quero** impedir que um mesmo equipamento seja reservado por duas pessoas em horários sobrepostos, **para** garantir sua disponibilidade.

Critérios de aceitação:

- **Dado** que um equipamento já possui um empréstimo em determinado período, quando outro usuário solicitar o mesmo equipamento em um período sobreposto, então o sistema deverá rejeitar a solicitação.
- **Dado** que um empréstimo termina exatamente no horário em que outro começa, quando o segundo usuário solicitar o equipamento, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que um equipamento está disponível no período solicitado, quando o usuário solicitar seu empréstimo, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.

## **HU07 — Limitar empréstimos ativos por pessoa**

**Como** coordenadora do setor, **quero** limitar a quantidade de empréstimos ativos por pessoa, **para** evitar que poucos usuários reservem muitos equipamentos simultaneamente.

Critérios de aceitação:

- **Dado** que o usuário possui menos de dois empréstimos ativos, quando solicitar outro empréstimo, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- **Dado** que o usuário já possui dois empréstimos ativos, incluindo reservas futuras, quando solicitar outro empréstimo, então o sistema deverá rejeitar a solicitação.
- **Dado** que um empréstimo ativo termina ou é cancelado, quando o usuário solicitar outro equipamento, então o sistema deverá considerar a vaga liberada.
- **Dado** que o usuário possui empréstimos agendados para o futuro, quando solicitar um novo empréstimo, então esses empréstimos deverão ser considerados no limite de dois.

## **HU08 — Cancelar empréstimo pelo solicitante**

**Como** estudante ou professor, **quero** cancelar meus próprios empréstimos pelo sistema, **para** liberar equipamentos quando não precisar mais deles.

Critérios de aceitação:

- **Dado** que o usuário possui um empréstimo solicitado por ele e faltam pelo menos uma hora para a retirada, quando solicitar o cancelamento, então o sistema deverá permitir o cancelamento.
- **Dado** que falta menos de uma hora para a retirada, quando o solicitante tentar cancelar pelo sistema, então o sistema deverá impedir o cancelamento.
- **Dado** que o próprio solicitante cancelou seu empréstimo, quando o cancelamento for concluído, então o sistema não deverá enviar e-mail de notificação.
- **Dado** que o usuário tenta cancelar um empréstimo pertencente a outra pessoa, quando realizar a operação, então o sistema deverá impedir o cancelamento.

## **HU09 — Cancelar empréstimo pelo técnico**

**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer momento, **para** lidar com imprevistos, como defeitos nos equipamentos.

Critérios de aceitação:

- **Dado** que existe um empréstimo registrado, quando um técnico solicitar seu cancelamento, então o sistema deverá permitir o cancelamento independentemente do horário.
- **Dado** que um técnico cancelou um empréstimo, quando o cancelamento for concluído, então o sistema deverá enviar um e-mail ao solicitante.
- **Dado** que um empréstimo foi cancelado pelo técnico, quando o cancelamento for concluído, então o equipamento deverá ser considerado disponível naquele período, desde que não existam outros impedimentos.

## **HU10 — Consultar agenda diária dos equipamentos**

**Como** técnico do setor, **quero** consultar a agenda diária de cada equipamento em ordem cronológica, **para** organizar as retiradas e devoluções no balcão.

Critérios de aceitação:

- **Dado** que o técnico acessa a agenda de um equipamento, quando selecionar determinado dia, então o sistema deverá apresentar os empréstimos daquele dia.
- **Dado** que existem vários empréstimos para o mesmo equipamento no dia selecionado, quando a agenda for exibida, então os empréstimos deverão estar organizados em ordem de horário.

## **HU11 — Consultar disponibilidade de equipamentos**

**Como** estudante ou professor, **quero** consultar a disponibilidade dos equipamentos, **para** escolher um equipamento e horário adequados para meu empréstimo.

Critérios de aceitação:

- **Dado** que o usuário consulta a disponibilidade de um equipamento, quando realizar a consulta, então o sistema deverá apresentar os períodos disponíveis considerando os empréstimos existentes.
- **Dado** que o usuário realiza uma consulta de disponibilidade, quando o sistema processar a solicitação, então deverá apresentar a resposta em no máximo dois segundos.

## **HU12 — Controlar acesso às informações dos empréstimos**

**Como** coordenadora do setor, **quero** restringir a visualização dos dados dos empréstimos conforme o perfil do usuário, **para** preservar a privacidade dos solicitantes.

Critérios de aceitação:

- **Dado** que o usuário está autenticado como técnico, quando consultar os empréstimos, então poderá visualizar quem retirou cada equipamento.
- **Dado** que o usuário está autenticado como estudante ou professor, quando consultar seus empréstimos, então poderá visualizar somente os próprios registros.
- **Dado** que um estudante ou professor tenta visualizar empréstimos de outra pessoa, quando realizar a consulta, então o sistema deverá impedir o acesso.

## **HU13 — Manter histórico de empréstimos**

**Como** coordenadora do setor, **quero** que o sistema mantenha o histórico dos empréstimos, **para** atender às necessidades de controle patrimonial do campus.

Critérios de aceitação:

- **Dado** que um empréstimo foi registrado, quando seu período terminar ou ele for cancelado, então o sistema deverá manter seu registro no histórico.
- **Dado** que existem registros históricos de empréstimos, quando o sistema realizar a manutenção dos dados, então deverá preservar o histórico por pelo menos dois anos.

# **2. Requisitos não funcionais**

Os requisitos não funcionais identificados na entrevista são:

| ID    | Requisito não funcional     | Descrição                                                                                                                                      |
| ----- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho                  | A consulta de disponibilidade dos equipamentos deve responder em no máximo dois segundos.                                                      |
| RNF02 | Segurança                   | O sistema deve restringir o acesso às funcionalidades conforme o perfil do usuário.                                                            |
| RNF03 | Privacidade                 | Somente os técnicos podem visualizar quem pegou cada equipamento. Estudantes e professores podem visualizar somente seus próprios empréstimos. |
| RNF04 | Retenção de dados           | O histórico de empréstimos deve ser armazenado por pelo menos dois anos.                                                                       |
| RNF05 | Disponibilidade operacional | O sistema deve respeitar o horário de funcionamento do setor: de segunda a sexta-feira, das 8h às 20h.                                         |

**Observação:** O RNF05 representa uma restrição operacional explicitada na entrevista. Ainda é necessário esclarecer se o sistema também deverá ficar indisponível fora desse horário ou apenas impedir retiradas e devoluções nesses períodos.

# **3. Dúvidas para a próxima reunião com a cliente**

Alguns pontos foram mencionados, mas não possuem detalhes suficientes para serem transformados em requisitos completos.

## **3.1. Atrasos na devolução**

1. Qual será a punição aplicada ao usuário que devolver o equipamento com atraso?
2. A punição será uma suspensão temporária, uma multa ou um bloqueio de novos empréstimos?
3. Como será calculado o tempo de atraso?
4. A punição será aplicada automaticamente pelo sistema?
5. O usuário será notificado quando estiver atrasado?
6. A partir de quando o usuário poderá voltar a solicitar empréstimos?

## **3.2. Renovação de empréstimos**

1. Quem poderá solicitar a renovação: estudante, professor ou técnico?
2. A renovação poderá ser feita diretamente pelo sistema ou dependerá da aprovação de um técnico?
3. Quantas vezes um empréstimo poderá ser renovado?
4. Qual será o tempo máximo permitido para a renovação?
5. A renovação poderá ocorrer quando existir outra reserva para o mesmo equipamento?
6. A renovação deverá respeitar o limite de dois empréstimos ativos por pessoa?
7. Como será tratado o caso em que a renovação ultrapassar o horário de funcionamento do setor?

## **3.3. Controle de manutenção dos equipamentos**

1. Quais informações deverão ser registradas quando um equipamento retornar com defeito?
2. Quem poderá registrar problemas de manutenção: técnicos ou solicitantes?
3. O técnico poderá alterar o status de um equipamento para manutenção?
4. Quais serão os possíveis estados do equipamento? Por exemplo: disponível, emprestado, em manutenção ou indisponível.
5. Como o sistema deverá impedir reservas de equipamentos em manutenção?
6. Quem poderá liberar um equipamento após o conserto?
7. Será necessário manter um histórico das manutenções realizadas?

## **3.4. Prioridade para TCCs e eventos**

1. Como será comprovado que o usuário está apresentando TCC ou organizando um evento do campus?
2. Quem será responsável por aprovar a prioridade?
3. A prioridade permitirá reservar equipamentos que já possuem solicitações de outros usuários?
4. Como será feita a ordenação das solicitações prioritárias?
5. Haverá um limite de equipamentos ou de tempo para essas reservas?
6. Professores e estudantes terão o mesmo nível de prioridade?
7. A prioridade será aplicada automaticamente ou dependerá de autorização de um técnico?

## **3.5. Cadastro e autenticação de usuários**

1. Como os estudantes, professores e técnicos serão cadastrados no sistema?
2. O sistema utilizará as credenciais institucionais do campus?
3. Como será feita a identificação do perfil de cada usuário?
4. Quais dados pessoais deverão ser armazenados?
5. Quem poderá cadastrar, editar ou desativar usuários?

## **3.6. Cadastro e gerenciamento dos equipamentos**

1. Quem será responsável pelo cadastro dos notebooks, câmeras e projetores?
2. Quais informações deverão ser registradas para cada equipamento (patrimônio, modelo, número de série etc.)?
3. O sistema deverá permitir adicionar novos tipos de equipamentos?
4. Os técnicos poderão editar ou excluir equipamentos cadastrados?
5. Como será feito o controle de equipamentos que estiverem temporariamente indisponíveis?

## **3.7. Solicitações e notificações**

1. O empréstimo será confirmado automaticamente após a solicitação ou dependerá da aprovação de um técnico?
2. O sistema deverá enviar e-mail de confirmação quando uma solicitação for realizada?
3. O solicitante receberá lembretes antes do horário de retirada?
4. O sistema deverá enviar notificações quando o horário de devolução estiver próximo?
5. Além do cancelamento realizado pelo técnico, haverá outras situações que exigirão envio de e-mail?

## **3.8. Regras de horário e disponibilidade**

1. Os horários de retirada e devolução poderão incluir minutos ou serão limitados a horários fechados?
2. O que acontece quando um empréstimo termina exatamente às 20h?
3. Como serão tratados feriados e recessos acadêmicos?
4. O limite de quinze dias será calculado em horas corridas ou dias corridos?
5. O que acontece quando o setor estiver fechado excepcionalmente?
6. O sistema deverá considerar algum tempo de intervalo entre a devolução de um equipamento e seu próximo empréstimo para inspeção e preparação?

## **3.9. Histórico e relatórios**

1. Os técnicos precisarão consultar o histórico de empréstimos por usuário, equipamento ou período?
2. Será necessário gerar relatórios de utilização dos equipamentos?
3. O sistema deverá permitir exportar os dados para planilhas ou arquivos PDF?
4. Depois dos dois anos mínimos de retenção, os registros poderão ser excluídos ou deverão permanecer armazenados?
5. Quais informações dos empréstimos cancelados deverão permanecer no histórico?

# **4. Resumo dos requisitos identificados**

| Categoria                 | Quantidade | Identificação                                                                                           |
| ------------------------- | ---------- | ------------------------------------------------------------------------------------------------------- |
| Histórias de usuário      | 13         | HU01 a HU13                                                                                             |
| Requisitos não funcionais | 5          | RNF01 a RNF05                                                                                           |
| Grupos de dúvidas         | 9          | Atrasos, renovação, manutenção, prioridades, cadastro, equipamentos, notificações, horários e histórico |

**Conclusão:** A entrevista permitiu identificar as principais funcionalidades do EmprestaCampus, incluindo solicitação, cancelamento, consulta de disponibilidade, controle de horários, restrições por perfil e manutenção do histórico.

Os pontos relacionados a atrasos, renovações, manutenção e prioridades ainda precisam ser detalhados com a cliente antes de serem especificados como funcionalidades definitivas. Também é importante esclarecer as regras de autenticação, aprovação de solicitações e notificações para completar a especificação do sistema.
