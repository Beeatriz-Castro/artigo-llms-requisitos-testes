# **EmprestaCampus — Especificação de Requisitos**

A seguir está a especificação de requisitos elaborada exclusivamente com base nas informações apresentadas na entrevista com a cliente. Os requisitos foram organizados em histórias de usuário, requisitos não funcionais e dúvidas para esclarecimento na próxima reunião.

# **1. Histórias de usuário e critérios de aceitação**

## **HU01 — Solicitar empréstimo de equipamento**

**Como** estudante ou professor, **quero** solicitar o empréstimo de um equipamento pelo sistema, informando os horários de retirada e devolução, **para** utilizar os equipamentos do campus de acordo com minha necessidade.

**Critérios de aceitação:**

- **Dado** que o usuário seja um estudante ou professor, quando acessar o sistema, então poderá solicitar um empréstimo de equipamento.
- **Dado** que o usuário selecione um equipamento disponível, quando informar os horários de retirada e devolução válidos, então o sistema deverá registrar a solicitação.
- **Dado** que o usuário seja um técnico, quando acessar a funcionalidade de solicitação de empréstimo, então não poderá solicitar empréstimos para si mesmo.

## **HU02 — Restringir equipamentos conforme o perfil do usuário**

**Como** coordenadora do setor de empréstimos, **quero** que o sistema controle quais equipamentos podem ser emprestados por cada perfil, **para** garantir o cumprimento das regras de utilização.

**Critérios de aceitação:**

- **Dado** que o usuário seja estudante, quando consultar os equipamentos disponíveis para empréstimo, então poderá selecionar apenas notebooks e câmeras.
- **Dado** que o usuário seja estudante, quando tentar solicitar um projetor, então o sistema deverá rejeitar a solicitação.
- **Dado** que o usuário seja professor, quando consultar os equipamentos, então poderá solicitar notebooks, câmeras e projetores.

## **HU03 — Validar a duração do empréstimo**

**Como** coordenadora do setor de empréstimos, **quero** que o sistema valide a duração dos empréstimos conforme o perfil do usuário, **para** evitar que os equipamentos fiquem reservados por períodos inadequados.

**Critérios de aceitação:**

- **Dado** que o usuário seja professor, quando solicitar um empréstimo com duração inferior a uma hora ou superior a seis horas, então o sistema deverá rejeitar a solicitação.
- **Dado** que o usuário seja professor, quando solicitar um empréstimo com duração entre uma e seis horas, inclusive, então o sistema deverá aceitar a duração.
- **Dado** que o usuário seja estudante, quando solicitar um empréstimo com duração inferior a uma hora ou superior a três horas, então o sistema deverá rejeitar a solicitação.
- **Dado** que o usuário seja estudante, quando solicitar um empréstimo com duração entre uma e três horas, inclusive, então o sistema deverá aceitar a duração.
- **Dado** que qualquer usuário solicite um empréstimo que ultrapasse o dia da retirada, quando enviar a solicitação, então o sistema deverá rejeitá-la.

## **HU04 — Validar antecedência da solicitação**

**Como** coordenadora do setor de empréstimos, **quero** que o sistema controle a antecedência das solicitações, **para** permitir a preparação dos equipamentos e evitar reservas muito distantes.

**Critérios de aceitação:**

- **Dado** que o usuário informe uma retirada com menos de uma hora de antecedência em relação ao momento da solicitação, quando enviar o pedido, então o sistema deverá rejeitá-lo.
- **Dado** que o usuário informe uma retirada com pelo menos uma hora de antecedência, quando enviar o pedido, então o sistema deverá aceitar esse critério.
- **Dado** que o usuário informe uma retirada para mais de quinze dias após o momento da solicitação, quando enviar o pedido, então o sistema deverá rejeitá-lo.
- **Dado** que o usuário informe uma retirada dentro do período máximo de quinze dias, quando enviar o pedido, então o sistema deverá aceitar esse critério.

## **HU05 — Restringir empréstimos ao horário de funcionamento**

**Como** coordenadora do setor de empréstimos, **quero** que o sistema valide os horários de retirada e devolução conforme o funcionamento do setor, **para** garantir que os equipamentos sejam entregues e recebidos durante o expediente.

**Critérios de aceitação:**

- **Dado** que o empréstimo esteja programado para um dia de segunda a sexta-feira, quando os horários de retirada e devolução estiverem entre 08h e 20h, então o sistema deverá aceitar os horários.
- **Dado** que o usuário informe retirada ou devolução antes das 08h ou depois das 20h, quando enviar a solicitação, então o sistema deverá rejeitá-la.
- **Dado** que o usuário solicite um empréstimo para sábado ou domingo, quando enviar a solicitação, então o sistema deverá rejeitá-la.

## **HU06 — Controlar conflitos de horários por equipamento**

**Como** coordenadora do setor de empréstimos, **quero** que o sistema impeça reservas simultâneas do mesmo equipamento, **para** evitar que duas pessoas utilizem o mesmo aparelho no mesmo período.

**Critérios de aceitação:**

- **Dado** que um equipamento já esteja reservado em determinado período, quando outro usuário tentar reservá-lo em um período que tenha sobreposição de horários, então o sistema deverá rejeitar a solicitação.
- **Dado** que um empréstimo termine às 14h, quando outro usuário solicitar o mesmo equipamento para retirada às 14h, então o sistema deverá permitir a solicitação.
- **Dado** que existam equipamentos diferentes disponíveis no mesmo horário, quando usuários solicitarem esses equipamentos, então o sistema deverá permitir as solicitações, respeitando os demais limites.

## **HU07 — Controlar a quantidade de empréstimos por pessoa**

**Como** coordenadora do setor de empréstimos, **quero** limitar a quantidade de empréstimos ativos por pessoa, **para** evitar que poucos usuários reservem equipamentos em excesso.

**Critérios de aceitação:**

- **Dado** que uma pessoa possua dois empréstimos ativos, incluindo reservas futuras, quando tentar solicitar um terceiro empréstimo, então o sistema deverá rejeitar a solicitação.
- **Dado** que uma pessoa possua menos de dois empréstimos ativos, quando solicitar outro empréstimo e atender às demais regras, então o sistema deverá permitir a solicitação.
- **Dado** que um empréstimo tenha atingido seu horário de término ou tenha sido cancelado, quando o usuário solicitar outro empréstimo, então o sistema deverá liberar a vaga correspondente no limite de empréstimos ativos.

## **HU08 — Cancelar empréstimo pelo próprio solicitante**

**Como** estudante ou professor, **quero** cancelar meu próprio empréstimo pelo sistema, **para** liberar o equipamento quando não precisar mais dele.

**Critérios de aceitação:**

- **Dado** que o usuário tenha solicitado um empréstimo e falte mais de uma hora ou exatamente uma hora para a retirada, quando solicitar o cancelamento pelo sistema, então o sistema deverá permitir o cancelamento.
- **Dado** que falte menos de uma hora para a retirada, quando o usuário tentar cancelar o empréstimo pelo sistema, então o sistema deverá rejeitar o cancelamento.
- **Dado** que o usuário cancele o próprio empréstimo, quando o cancelamento for realizado, então o sistema não deverá enviar e-mail de notificação.
- **Dado** que um usuário tente cancelar um empréstimo pertencente a outra pessoa, quando realizar a solicitação, então o sistema deverá rejeitá-la.

## **HU09 — Cancelar empréstimo como técnico**

**Como** técnico do setor de empréstimos, **quero** cancelar qualquer empréstimo a qualquer momento, **para** lidar com situações excepcionais, como defeitos nos equipamentos.

**Critérios de aceitação:**

- **Dado** que um técnico esteja autenticado, quando solicitar o cancelamento de qualquer empréstimo, independentemente do horário, então o sistema deverá permitir o cancelamento.
- **Dado** que um técnico cancele um empréstimo, quando o cancelamento for concluído, então o sistema deverá enviar um e-mail ao solicitante.
- **Dado** que um empréstimo seja cancelado por um técnico, quando o cancelamento for concluído, então o equipamento deverá ser liberado para novas solicitações, respeitando as demais regras.

## **HU10 — Consultar agenda diária dos equipamentos**

**Como** técnico do setor de empréstimos, **quero** consultar a agenda diária de cada equipamento em ordem cronológica, **para** acompanhar as retiradas e devoluções previstas.

**Critérios de aceitação:**

- **Dado** que um técnico esteja autenticado, quando consultar a agenda de um equipamento, então o sistema deverá apresentar os empréstimos daquele dia.
- **Dado** que existam vários empréstimos para o mesmo equipamento no dia, quando a agenda for exibida, então os empréstimos deverão aparecer em ordem crescente de horário.
- **Dado** que um equipamento não possua empréstimos para determinado dia, quando o técnico consultar sua agenda, então o sistema deverá apresentar a ausência de empréstimos.

## **HU11 — Consultar disponibilidade de equipamentos**

**Como** estudante ou professor, **quero** consultar a disponibilidade dos equipamentos, **para** identificar quais posso solicitar no período desejado.

**Critérios de aceitação:**

- **Dado** que o usuário consulte a disponibilidade de um equipamento, quando realizar a pesquisa, então o sistema deverá apresentar informações de disponibilidade considerando os empréstimos existentes.
- **Dado** que a consulta de disponibilidade seja realizada, quando o sistema processar a solicitação, então deverá apresentar a resposta em no máximo dois segundos.

## **HU12 — Controlar o acesso às informações dos empréstimos**

**Como** coordenadora do setor de empréstimos, **quero** restringir a visualização dos dados dos empréstimos conforme o perfil do usuário, **para** preservar a privacidade dos solicitantes.

**Critérios de aceitação:**

- **Dado** que um técnico esteja autenticado, quando consultar os empréstimos, então poderá visualizar quem solicitou cada equipamento.
- **Dado** que um estudante ou professor esteja autenticado, quando consultar seus empréstimos, então poderá visualizar apenas os próprios registros.
- **Dado** que um estudante ou professor tente consultar empréstimos de outra pessoa, quando realizar a consulta, então o sistema deverá impedir o acesso às informações.

## **HU13 — Manter histórico de empréstimos**

**Como** coordenadora do setor de empréstimos, **quero** manter o histórico dos empréstimos por pelo menos dois anos, **para** atender às necessidades de controle patrimonial do campus.

**Critérios de aceitação:**

- **Dado** que um empréstimo tenha sido registrado, quando ele deixar de estar ativo, então suas informações deverão permanecer no histórico.
- **Dado** que um empréstimo tenha sido concluído ou cancelado, quando o sistema armazenar seu registro histórico, então deverá mantê-lo por pelo menos dois anos.

# **2. Requisitos não funcionais**

Os requisitos não funcionais descrevem características de qualidade, desempenho, segurança e armazenamento mencionadas na entrevista.

| ID    | Categoria                   | Requisito não funcional                                                                                                                            |
| ----- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| RNF01 | Desempenho                  | A consulta de disponibilidade dos equipamentos deve responder em no máximo dois segundos.                                                          |
| RNF02 | Segurança                   | O sistema deve restringir o acesso às informações dos empréstimos conforme o perfil do usuário.                                                    |
| RNF03 | Privacidade                 | Somente os técnicos podem visualizar a identificação de quem realizou cada empréstimo.                                                             |
| RNF04 | Privacidade                 | Estudantes e professores devem visualizar exclusivamente seus próprios empréstimos.                                                                |
| RNF05 | Armazenamento               | O sistema deve manter o histórico dos empréstimos armazenado por pelo menos dois anos.                                                             |
| RNF06 | Disponibilidade operacional | O sistema deve considerar o horário de funcionamento do setor, de segunda a sexta-feira, das 08h às 20h, sem funcionamento aos sábados e domingos. |

**Observação:** O RNF06 também pode ser classificado como regra de negócio, pois estabelece restrições operacionais para as funcionalidades de empréstimo. Da mesma forma, os requisitos de segurança e privacidade possuem relação direta com regras de autorização do sistema.

# **3. Dúvidas para a próxima reunião com a cliente**

A entrevista apresentou algumas funcionalidades cujas regras ainda não foram suficientemente detalhadas. As perguntas abaixo buscam esclarecer esses pontos sem presumir comportamentos que não foram definidos.

## **3.1. Atrasos na devolução e penalidades**

1. Qual será a punição aplicada ao usuário que devolver um equipamento com atraso?
2. A punição será uma suspensão temporária, uma multa ou outro tipo de restrição?
3. Como será calculado o período ou valor da penalidade?
4. O usuário poderá realizar novos empréstimos enquanto estiver cumprindo uma penalidade?
5. O sistema deverá registrar os atrasos e o histórico de penalidades?

## **3.2. Renovação de empréstimos**

1. Quem poderá solicitar a renovação: estudantes, professores ou somente técnicos?
2. A renovação poderá ser realizada diretamente pelo usuário no sistema ou dependerá da aprovação de um técnico?
3. Qual será o tempo adicional permitido em cada renovação?
4. Quantas renovações poderão ser realizadas para um mesmo empréstimo?
5. A renovação será permitida quando existir outra reserva para o mesmo equipamento?
6. A renovação deverá respeitar os limites máximos de duração por perfil e o horário de funcionamento do setor?

## **3.3. Manutenção de equipamentos**

1. Quais informações deverão ser registradas quando um equipamento retornar com defeito?
2. Somente os técnicos poderão registrar ocorrências de manutenção?
3. O sistema deverá permitir alterar o status do equipamento para disponível, em manutenção ou indisponível?
4. Como será realizado o controle da liberação de um equipamento após a manutenção?
5. O sistema deverá impedir novas reservas de equipamentos que estejam em manutenção?
6. Será necessário manter um histórico de defeitos e manutenções de cada equipamento?

## **3.4. Prioridade para TCCs e eventos do campus**

1. Como será comprovado que o usuário está apresentando TCC ou organizando um evento do campus?
2. Quem será responsável por conceder ou validar a prioridade?
3. A prioridade permitirá reservar equipamentos mesmo quando o limite de dois empréstimos por pessoa já tiver sido atingido?
4. A prioridade poderá permitir reservas com menos de uma hora de antecedência?
5. Como o sistema deverá agir quando duas pessoas com prioridade solicitarem o mesmo equipamento no mesmo horário?
6. Haverá uma quantidade de equipamentos reservada exclusivamente para essas situações?

## **3.5. Cadastro e identificação dos usuários**

1. Como estudantes, professores e técnicos serão cadastrados no sistema?
2. O sistema utilizará alguma integração com o sistema acadêmico ou institucional do campus?
3. Quais informações dos usuários serão necessárias para realizar um empréstimo?
4. Como será feita a autenticação dos usuários?
5. O sistema deverá permitir o bloqueio de usuários?

## **3.6. Cadastro e controle dos equipamentos**

1. Quem será responsável pelo cadastro dos notebooks, câmeras e projetores?
2. Quais informações deverão ser armazenadas para cada equipamento, como número de patrimônio, descrição e identificação?
3. O sistema deverá permitir cadastrar mais de uma unidade de cada tipo de equipamento?
4. Como será realizada a identificação individual dos equipamentos?
5. Os técnicos poderão alterar ou desativar o cadastro de equipamentos?

## **3.7. Cancelamentos e notificações**

1. O sistema deverá enviar algum aviso ao usuário quando o empréstimo for confirmado?
2. O usuário receberá algum lembrete antes do horário de retirada ou devolução?
3. Quando um técnico cancelar um empréstimo, o e-mail deverá informar o motivo do cancelamento?
4. O que acontecerá se o envio do e-mail falhar?
5. O técnico poderá informar o motivo do cancelamento?

## **3.8. Agenda e consultas**

1. Os técnicos poderão consultar a agenda de todos os equipamentos em uma única tela ou deverão consultar cada equipamento individualmente?
2. Será possível filtrar a agenda por data, tipo de equipamento ou status do empréstimo?
3. Os estudantes e professores também poderão consultar a agenda ou somente a disponibilidade dos equipamentos?
4. Quais informações deverão aparecer na agenda diária?
5. Será necessário permitir a impressão ou exportação da agenda?

## **3.9. Histórico e relatórios**

1. Quais informações deverão ser armazenadas no histórico de empréstimos?
2. Os técnicos poderão consultar empréstimos antigos por usuário, equipamento ou período?
3. O sistema deverá gerar relatórios de utilização dos equipamentos?
4. Depois do período mínimo de dois anos, os registros poderão ser excluídos ou deverão continuar armazenados?
5. Será necessário manter também o histórico de cancelamentos, atrasos e manutenções?

# **4. Considerações finais**

A entrevista permitiu identificar um conjunto consistente de funcionalidades essenciais para o EmprestaCampus, principalmente relacionadas a:

- Solicitação e gerenciamento de empréstimos.
- Controle de permissões por perfil de usuário.
- Validação de horários, duração e antecedência.
- Controle de disponibilidade e conflitos de reservas.
- Limitação de empréstimos simultâneos por pessoa.
- Cancelamento de empréstimos por usuários e técnicos.
- Consulta à agenda diária dos equipamentos.
- Proteção dos dados pessoais e manutenção do histórico.

As funcionalidades de penalidades por atraso, renovação, manutenção e prioridade para TCCs e eventos foram identificadas como necessidades importantes, mas ainda dependem de decisões da cliente para que possam ser especificadas corretamente.

**Recomendação:** Na próxima reunião, é importante priorizar a definição dessas quatro funcionalidades pendentes, pois elas podem influenciar diretamente as regras de disponibilidade, cancelamento e controle de empréstimos do sistema.
