# **Documento de Requisitos — EmprestaCampus**

Com base exclusivamente nas informações fornecidas na entrevista com a Sra. Cláudia, foram identificadas as seguintes histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Solicitar empréstimo de equipamento**

**Como** estudante ou professor, **quero** solicitar o empréstimo de um equipamento pelo sistema, **para** reservar os equipamentos necessários às minhas atividades acadêmicas.

**Critérios de aceitação:**

- Dado que o usuário seja estudante ou professor, quando acessar o sistema, então poderá solicitar um empréstimo.
- Dado que o usuário esteja solicitando um empréstimo, quando escolher um equipamento, então poderá selecionar notebook, câmera ou projetor, respeitando as permissões do seu perfil.
- Dado que o usuário seja estudante, quando tentar solicitar um projetor, então o sistema deverá impedir a solicitação.
- Dado que o usuário seja professor, quando solicitar qualquer um dos equipamentos disponíveis, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- Dado que o usuário seja técnico, quando acessar a funcionalidade de solicitação, então não poderá solicitar empréstimos para si mesmo.

## **HU02 — Definir horários do empréstimo**

**Como** estudante ou professor, **quero** informar os horários de retirada e devolução, **para** reservar o equipamento pelo período necessário.

**Critérios de aceitação:**

- Dado que o usuário esteja solicitando um empréstimo, quando informar os horários de retirada e devolução, então o período deverá ser de no mínimo uma hora e no máximo seis horas.
- Dado que o usuário seja estudante, quando informar um período superior a três horas, então o sistema deverá impedir a solicitação.
- Dado que o usuário informe horários em dias diferentes, quando tentar confirmar a solicitação, então o sistema deverá impedir o empréstimo.
- Dado que o usuário informe um período inferior a uma hora, quando tentar confirmar a solicitação, então o sistema deverá impedir o empréstimo.
- Dado que o usuário informe um período superior ao limite permitido para seu perfil, quando tentar confirmar a solicitação, então o sistema deverá impedir o empréstimo.

## **HU03 — Respeitar o prazo de antecedência das solicitações**

**Como** estudante ou professor, **quero** realizar reservas respeitando os prazos de antecedência, **para** garantir que o setor tenha tempo de preparar os equipamentos.

**Critérios de aceitação:**

- Dado que o usuário esteja solicitando um empréstimo, quando a retirada estiver a menos de uma hora do momento da solicitação, então o sistema deverá impedir a reserva.
- Dado que o usuário esteja solicitando um empréstimo, quando a retirada estiver a mais de quinze dias do momento da solicitação, então o sistema deverá impedir a reserva.
- Dado que a retirada esteja exatamente uma hora após a solicitação, quando o usuário confirmar a reserva, então o sistema deverá aceitar esse critério de antecedência.
- Dado que a retirada esteja exatamente quinze dias após a solicitação, quando o usuário confirmar a reserva, então o sistema deverá aceitar esse critério de antecedência.

## **HU04 — Respeitar o horário de funcionamento do setor**

**Como** estudante ou professor, **quero** realizar empréstimos dentro do horário de funcionamento do setor, **para** retirar e devolver equipamentos quando houver atendimento.

**Critérios de aceitação:**

- Dado que o setor funcione de segunda a sexta, das 8h às 20h, quando o usuário informar os horários de retirada e devolução, então ambos deverão estar dentro desse intervalo.
- Dado que o usuário escolha um horário de retirada antes das 8h ou depois das 20h, quando tentar confirmar a solicitação, então o sistema deverá impedir a reserva.
- Dado que o usuário escolha um horário de devolução antes das 8h ou depois das 20h, quando tentar confirmar a solicitação, então o sistema deverá impedir a reserva.
- Dado que o usuário escolha sábado ou domingo para retirada ou devolução, quando tentar confirmar a solicitação, então o sistema deverá impedir a reserva.

## **HU05 — Consultar disponibilidade dos equipamentos**

**Como** estudante ou professor, **quero** consultar a disponibilidade dos equipamentos, **para** escolher um equipamento que esteja livre no período desejado.

**Critérios de aceitação:**

- Dado que o usuário deseje solicitar um equipamento, quando consultar sua disponibilidade, então o sistema deverá apresentar se ele está disponível no período informado.
- Dado que um equipamento já esteja reservado em determinado período, quando outro usuário tentar reservar o mesmo equipamento em horários sobrepostos, então o sistema deverá impedir a solicitação.
- Dado que um empréstimo termine exatamente no horário em que outro começa, quando o segundo usuário solicitar o equipamento, então o sistema deverá permitir a reserva, desde que as demais regras sejam atendidas.

## **HU06 — Limitar a quantidade de empréstimos por pessoa**

**Como** coordenadora do setor, **quero** que o sistema limite a quantidade de empréstimos ativos por pessoa, **para** evitar que poucos usuários reservem muitos equipamentos simultaneamente.

**Critérios de aceitação:**

- Dado que uma pessoa possua dois empréstimos ativos, quando tentar solicitar um terceiro, então o sistema deverá impedir a solicitação.
- Dado que uma pessoa possua um empréstimo ativo, quando solicitar outro, então o sistema deverá permitir a solicitação, desde que as demais regras sejam atendidas.
- Dado que uma pessoa possua dois empréstimos futuros ou em andamento, quando tentar solicitar outro, então o sistema deverá impedir a solicitação.
- Dado que um empréstimo tenha terminado, quando o usuário solicitar outro equipamento, então o empréstimo encerrado não deverá mais ser contabilizado no limite de dois.
- Dado que um empréstimo tenha sido cancelado, quando o usuário solicitar outro equipamento, então o empréstimo cancelado não deverá mais ser contabilizado no limite de dois.

## **HU07 — Cancelar o próprio empréstimo**

**Como** estudante ou professor, **quero** cancelar meus próprios empréstimos pelo sistema, **para** liberar equipamentos quando não precisar mais deles.

**Critérios de aceitação:**

- Dado que o usuário possua um empréstimo solicitado por ele, quando solicitar o cancelamento com pelo menos uma hora de antecedência da retirada, então o sistema deverá permitir o cancelamento.
- Dado que o usuário possua um empréstimo cuja retirada ocorrerá em menos de uma hora, quando tentar cancelar pelo sistema, então o sistema deverá impedir o cancelamento.
- Dado que o usuário cancele seu próprio empréstimo, quando o cancelamento for realizado, então o sistema não deverá enviar e-mail de notificação.

## **HU08 — Gerenciar cancelamentos de empréstimos**

**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer momento, **para** lidar com situações excepcionais, como equipamentos que apresentem problemas.

**Critérios de aceitação:**

- Dado que exista um empréstimo registrado, quando um técnico solicitar seu cancelamento, então o sistema deverá permitir a operação independentemente do horário da retirada.
- Dado que um técnico tenha cancelado um empréstimo, quando o cancelamento for realizado, então o sistema deverá enviar um e-mail de notificação ao usuário que solicitou o empréstimo.
- Dado que um empréstimo tenha sido cancelado pelo técnico, quando o usuário solicitar outro empréstimo, então o empréstimo cancelado não deverá mais ser contabilizado no limite de empréstimos ativos.

## **HU09 — Consultar agenda diária dos equipamentos**

**Como** técnico do setor, **quero** visualizar a agenda diária de cada equipamento em ordem cronológica, **para** organizar as retiradas e devoluções no balcão.

**Critérios de aceitação:**

- Dado que o técnico esteja consultando a agenda de um equipamento, quando acessar a agenda de determinado dia, então o sistema deverá apresentar os empréstimos daquele equipamento.
- Dado que existam vários empréstimos para o mesmo equipamento em um dia, quando a agenda for exibida, então os empréstimos deverão estar organizados em ordem crescente de horário.

## **HU10 — Consultar os dados dos empréstimos conforme o perfil**

**Como** técnico do setor, **quero** visualizar quem realizou cada empréstimo e quais equipamentos foram emprestados, **para** acompanhar e gerenciar as operações do setor.

**Critérios de aceitação:**

- Dado que o usuário seja técnico, quando consultar os empréstimos, então poderá visualizar quem pegou cada equipamento.
- Dado que o usuário seja estudante, quando consultar seus empréstimos, então poderá visualizar somente os próprios empréstimos.
- Dado que o usuário seja professor, quando consultar seus empréstimos, então poderá visualizar somente os próprios empréstimos.
- Dado que um estudante ou professor tente consultar empréstimos de outras pessoas, quando realizar a consulta, então o sistema deverá impedir o acesso a esses dados.

## **HU11 — Manter histórico de empréstimos**

**Como** coordenadora do setor, **quero** manter o histórico dos empréstimos por pelo menos dois anos, **para** atender às necessidades de controle patrimonial do campus.

**Critérios de aceitação:**

- Dado que um empréstimo tenha sido realizado, quando seu registro deixar de estar ativo, então deverá permanecer armazenado no histórico.
- Dado que existam registros históricos de empréstimos, quando forem consultados pelos usuários autorizados, então deverão estar disponíveis por pelo menos dois anos.

# **2. Requisitos não funcionais**

Os requisitos não funcionais identificados na entrevista estão relacionados ao desempenho, segurança, privacidade e armazenamento dos dados.

| ID    | Categoria         | Requisito não funcional                                                                              |
| ----- | ----------------- | ---------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho        | A consulta de disponibilidade dos equipamentos deverá responder em, no máximo, dois segundos.        |
| RNF02 | Segurança         | O sistema deverá controlar o acesso às funcionalidades e aos dados conforme o perfil do usuário.     |
| RNF03 | Privacidade       | Somente os técnicos poderão visualizar informações sobre quem realizou cada empréstimo.              |
| RNF04 | Privacidade       | Estudantes e professores poderão visualizar exclusivamente seus próprios empréstimos.                |
| RNF05 | Retenção de dados | O histórico de empréstimos deverá ser armazenado por pelo menos dois anos.                           |
| RNF06 | Comunicação       | O sistema deverá enviar e-mails de notificação ao usuário quando um técnico cancelar seu empréstimo. |

**Observação:** Os requisitos de desempenho, segurança, privacidade e retenção foram identificados diretamente na entrevista. O requisito de comunicação foi incluído como requisito não funcional por envolver um mecanismo de notificação, embora também possa ser tratado como requisito funcional.

# **3. Dúvidas para a próxima reunião com a cliente**

Alguns pontos foram mencionados pela cliente, mas ainda não possuem regras suficientemente detalhadas para serem transformados em requisitos completos.

## **3.1. Atraso na devolução**

1. Qual será a punição aplicada ao usuário que devolver um equipamento com atraso?
2. A punição será uma suspensão temporária do direito de realizar novos empréstimos?
3. Como será calculada a duração da punição?
4. A punição será aplicada automaticamente pelo sistema?
5. O sistema deverá registrar a quantidade de atrasos de cada usuário?
6. O usuário será notificado quando estiver sujeito a uma punição?

## **3.2. Renovação de empréstimos**

1. O usuário poderá solicitar a renovação diretamente pelo sistema ou somente o técnico poderá realizá-la?
2. Quantas renovações serão permitidas por empréstimo?
3. Qual será o período máximo de cada renovação?
4. A renovação deverá respeitar os limites de duração de cada perfil?
5. A renovação dependerá da disponibilidade do equipamento?
6. Será possível renovar um empréstimo mesmo que outro usuário tenha reservado o equipamento para o horário seguinte?

## **3.3. Controle de manutenção dos equipamentos**

1. Quais informações deverão ser registradas quando um equipamento apresentar defeito?
2. Quem poderá registrar problemas de manutenção: técnicos ou também estudantes e professores?
3. O sistema deverá permitir alterar o status do equipamento para indisponível?
4. Como será registrado que o equipamento voltou a funcionar?
5. O equipamento em manutenção deverá ficar automaticamente indisponível para novas reservas?
6. Será necessário manter um histórico de manutenções?

## **3.4. Prioridade para TCC e eventos do campus**

1. Como será comprovado que o usuário está apresentando TCC ou organizando um evento do campus?
2. Quem será responsável por conceder a prioridade?
3. A prioridade será aplicada a estudantes e professores?
4. Quais equipamentos poderão receber prioridade?
5. Como o sistema deverá tratar duas solicitações prioritárias para o mesmo equipamento e horário?
6. A prioridade permitirá ultrapassar o limite de dois empréstimos ativos por pessoa?
7. A prioridade permitirá reservar equipamentos fora dos prazos normais de antecedência?

## **3.5. Cadastro e identificação dos usuários**

1. Como estudantes, professores e técnicos serão cadastrados no sistema?
2. O sistema utilizará alguma identificação institucional, como matrícula ou login do campus?
3. Como será definido o perfil de cada usuário?
4. Quem poderá cadastrar, alterar ou desativar usuários?
5. Quais dados pessoais deverão ser armazenados?

## **3.6. Cadastro e identificação dos equipamentos**

1. Quem será responsável pelo cadastro dos notebooks, câmeras e projetores?
2. Quais informações deverão ser armazenadas sobre cada equipamento?
3. Cada equipamento terá um código de patrimônio ou identificação única?
4. O sistema deverá permitir cadastrar novos tipos de equipamentos?
5. Quem poderá alterar os dados ou remover equipamentos do sistema?

## **3.7. Solicitações e gerenciamento de empréstimos**

1. O empréstimo será confirmado automaticamente após a solicitação ou dependerá da aprovação de um técnico?
2. O usuário poderá alterar os horários de uma reserva já confirmada?
3. O sistema deverá enviar e-mails de confirmação de empréstimos?
4. O sistema deverá enviar lembretes de retirada e devolução?
5. O técnico poderá consultar empréstimos de qualquer data ou somente os do dia?
6. O sistema deverá registrar quem realizou cada cancelamento e quando ele ocorreu?

## **3.8. Funcionamento e infraestrutura**

1. O sistema será acessado exclusivamente pelo navegador ou também deverá possuir versão para dispositivos móveis?
2. O sistema deverá funcionar somente dentro da rede do campus ou poderá ser acessado pela internet?
3. Haverá integração com algum sistema institucional existente?
4. Qual será a quantidade estimada de usuários simultâneos?
5. Existe alguma exigência de disponibilidade do sistema ou de realização de backups?

# **4. Resumo dos requisitos identificados**

# **11**

Histórias de usuário

# **6**

Requisitos não funcionais

# **8**

Grupos de dúvidas

# **2 s**

Tempo máximo de consulta de disponibilidade

**Conclusão:** O EmprestaCampus deverá permitir que estudantes e professores solicitem empréstimos de equipamentos, enquanto os técnicos serão responsáveis pelo acompanhamento e gerenciamento das operações. As principais regras já definidas envolvem duração, antecedência, horários de funcionamento, disponibilidade, limites por usuário, cancelamentos, privacidade e histórico.

Os temas de atraso, renovação, manutenção e prioridade foram identificados como necessidades reais, mas ainda precisam de detalhamento antes de serem especificados como funcionalidades definitivas.

As dúvidas levantadas deverão orientar a próxima reunião com a cliente, evitando que decisões importantes sejam tomadas por suposição.
