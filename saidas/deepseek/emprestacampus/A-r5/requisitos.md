Com base exclusivamente no conteúdo da transcrição, seguem as histórias de usuário, requisitos não funcionais e dúvidas para a próxima reunião.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Solicitar empréstimo de equipamento
**Como** estudante ou professor, **quero** escolher um equipamento, o horário de retirada e o horário de devolução, **para** conseguir usar o aparelho no período desejado.

**Critérios de aceitação:**
- **Dado** que o solicitante é estudante ou professor, **quando** acessa o sistema, **então** deve poder escolher equipamento, horário de retirada e horário de devolução.
- **Dado** um pedido de empréstimo, **quando** o horário de retirada e devolução são informados, **então** o período deve ser de no mínimo 1 hora e no máximo 6 horas, no mesmo dia.
- **Dado** que o solicitante é estudante, **quando** informa o período do empréstimo, **então** o máximo deve ser de 3 horas.
- **Dado** que o solicitante é estudante, **quando** tenta escolher um projetor, **então** o sistema não deve permitir (projetor é exclusivo para professor).
- **Dado** um pedido, **quando** o horário de retirada é informado, **então** deve haver pelo menos 1 hora de antecedência em relação ao momento do pedido.
- **Dado** um pedido, **quando** o horário de retirada é informado, **então** o pedido deve ser feito no máximo 15 dias antes, contando da hora do pedido.
- **Dado** um pedido, **quando** o horário de retirada ou devolução está fora do funcionamento do setor (segunda a sexta, 8h às 20h), **então** o sistema não deve permitir.

### HU02 — Impedir conflito de uso do mesmo equipamento
**Como** sistema, **quero** impedir que o mesmo equipamento seja emprestado a duas pessoas no mesmo horário, **para** evitar que o mesmo aparelho esteja com duas pessoas ao mesmo tempo.

**Critérios de aceitação:**
- **Dado** um equipamento já emprestado em determinado intervalo, **quando** outro pedido tenta usar o mesmo equipamento com sobreposição de horário, **então** o sistema deve impedir o pedido.
- **Dado** que um empréstimo termina às 14h e outro começa às 14h no mesmo equipamento, **quando** o segundo pedido é feito, **então** o sistema deve permitir (horários podem encostar).

### HU03 — Limitar empréstimos ativos por pessoa
**Como** sistema, **quero** limitar a quantidade de empréstimos ativos por pessoa, **para** evitar que alguém reserve vários aparelhos de uma vez.

**Critérios de aceitação:**
- **Dado** que uma pessoa já possui 2 empréstimos ativos (incluindo os marcados para frente), **quando** tenta fazer novo pedido, **então** o sistema deve impedir.
- **Dado** que um empréstimo termina ou é cancelado, **quando** isso ocorre, **então** a vaga deve ser liberada para novos pedidos.

### HU04 — Cancelar o próprio empréstimo
**Como** estudante ou professor que fez um pedido, **quero** cancelar o próprio empréstimo pelo sistema, **para** desistir da reserva sem precisar falar com o técnico.

**Critérios de aceitação:**
- **Dado** um empréstimo próprio, **quando** o cancelamento é solicitado até 1 hora antes da retirada, **então** o sistema deve permitir o cancelamento.
- **Dado** um empréstimo próprio, **quando** o cancelamento é solicitado a menos de 1 hora da retirada, **então** o sistema não deve permitir pelo autoatendimento (somente com técnico).
- **Dado** que a própria pessoa cancelou o empréstimo, **quando** o cancelamento é concluído, **então** o sistema não deve enviar e-mail de aviso.

### HU05 — Cancelar qualquer empréstimo (técnico)
**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer momento, **para** lidar com situações como equipamento que estraga de última hora.

**Critérios de aceitação:**
- **Dado** que o usuário é técnico, **quando** solicita o cancelamento de um empréstimo, **então** o sistema deve permitir em qualquer momento.
- **Dado** que o técnico cancelou um empréstimo, **quando** o cancelamento é concluído, **então** o sistema deve enviar e-mail avisando quem fez o pedido.

### HU06 — Consultar agenda diária por equipamento
**Como** técnico do balcão, **quero** ver a agenda do dia de cada equipamento na ordem dos horários, **para** saber o que vai sair.

**Critérios de aceitação:**
- **Dado** que o usuário é técnico do balcão, **quando** consulta a agenda do dia de um equipamento, **então** o sistema deve exibir os empréstimos ordenados por horário.
- **Dado** que o usuário é técnico do balcão, **quando** consulta a disponibilidade, **então** a resposta deve ocorrer em no máximo 2 segundos.

### HU07 — Controlar visibilidade dos empréstimos
**Como** sistema, **quero** restringir a visibilidade dos empréstimos conforme o perfil, **para** proteger a privacidade dos dados.

**Critérios de aceitação:**
- **Dado** que o usuário é técnico, **quando** consulta empréstimos, **então** pode ver quem pegou o quê.
- **Dado** que o usuário é estudante ou professor, **quando** consulta empréstimos, **então** só pode ver os próprios empréstimos.

### HU08 — Manter histórico por pelo menos dois anos
**Como** sistema, **quero** guardar o histórico de empréstimos por pelo menos dois anos, **para** atender ao controle de patrimônio.

**Critérios de aceitação:**
- **Dado** um empréstimo registrado, **quando** consultado o histórico, **então** os dados devem estar disponíveis por pelo menos 2 anos.

### HU09 — Gerenciar empréstimos (técnico)
**Como** técnico do setor, **quero** acompanhar e gerenciar os empréstimos, **para** operar o setor sem fazer pedidos de empréstimo para mim mesmo.

**Critérios de aceitação:**
- **Dado** que o usuário é técnico, **quando** acessa o sistema, **então** não deve poder fazer pedido de empréstimo para si.
- **Dado** que o usuário é técnico, **quando** acessa o sistema, **então** deve poder acompanhar e gerenciar os empréstimos.

---

## (2) Requisitos não funcionais

1. **Desempenho:** a consulta de disponibilidade deve responder em no máximo 2 segundos (por causa da fila no balcão na troca de aula).
2. **Segurança/Privacidade:** somente técnicos podem ver quem pegou o quê; estudantes e professores só podem ver os próprios empréstimos.
3. **Retenção de dados:** o histórico de empréstimos deve ser guardado por pelo menos 2 anos (controle de patrimônio).
4. **Disponibilidade/horário de operação:** o sistema deve operar conforme o funcionamento do setor — segunda a sexta, das 8h às 20h; sem funcionamento aos sábados e domingos; retiradas e devoluções somente dentro desse horário.
5. **Notificação:** envio de e-mail ao solicitante quando o técnico cancelar o empréstimo.

*(Observação: os itens 4 e 5 têm natureza híbrida — expressam regras de negócio, mas foram listados por impactarem requisitos de operação e notificação do sistema.)*

---

## (3) Dúvidas para a próxima reunião

1. **Punição por atraso:** qual deve ser a punição para quem atrasar a devolução? (bloqueio temporário, registro, outro?)
2. **Renovação:** como deve funcionar a renovação do empréstimo "na hora"? Há limite de renovações, novo período permitido, necessidade de aprovação do técnico?
3. **Manutenção/defeito:** como o sistema deve ajudar a controlar equipamento que volta com defeito? Deve bloquear automaticamente o equipamento para novos empréstimos? Registrar ocorrência?
4. **Prioridade (TCC/evento):** como deve funcionar a prioridade para quem está apresentando TCC ou organizando evento do campus? Ela vale sobre o limite de 2 empréstimos ativos? Como é comprovada?
5. **Cadastro/perfis:** como estudantes e professores são identificados no sistema (login institucional)? Como é definido o perfil de técnico?
6. **Equipamentos:** há categorias além de notebook, câmera e projetor? Quantidades e identificação por patrimônio?
7. **Cancelamento pelo técnico:** além do e-mail, deve haver registro/motivo do cancelamento?
8. **Horário de funcionamento:** o sistema deve bloquear pedidos fora do horário de funcionamento ou apenas retiradas/devoluções?
9. **Retirada e devolução:** como será registrada a efetiva retirada e devolução no balcão (confirmação pelo técnico)?
10. **Atraso na devolução:** o sistema deve liberar automaticamente o equipamento ao fim do horário previsto ou apenas após confirmação da devolução?
