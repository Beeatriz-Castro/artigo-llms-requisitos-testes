Com base apenas na transcrição da entrevista, seguem as histórias de usuário, os requisitos não funcionais e as dúvidas para a próxima reunião.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Solicitar empréstimo
**Como** estudante ou professor, **quero** escolher um equipamento, o horário de retirada e o horário de devolução no sistema, **para** reservar o equipamento que preciso usar.

**Critérios de aceitação:**
- **Dado** que sou estudante ou professor, **quando** acesso o sistema, **então** posso escolher equipamento, horário de retirada e horário de devolução.
- **Dado** que faço um pedido, **quando** informo os horários, **então** o empréstimo deve ser para o mesmo dia, com duração mínima de 1 hora e máxima de 6 horas.
- **Dado** que sou estudante, **quando** escolho um equipamento, **então** só posso escolher notebook ou câmera, não podendo escolher projetor.
- **Dado** que sou estudante, **quando** informo os horários, **então** a duração máxima do empréstimo é de 3 horas.
- **Dado** que faço um pedido, **quando** informo o horário de retirada, **então** ele deve ser com pelo menos 1 hora de antecedência em relação ao momento do pedido.
- **Dado** que faço um pedido, **quando** informo o horário de retirada, **então** ele deve ser no máximo 15 dias antes, contando da hora do pedido.
- **Dado** que faço um pedido, **quando** informo retirada e devolução, **então** ambos devem estar dentro do horário de funcionamento (segunda a sexta, das 8h às 20h).
- **Dado** que tento solicitar um empréstimo, **quando** já tenho 2 empréstimos ativos (incluindo os marcados para frente), **então** o sistema não permite novo pedido.

### HU02 — Consultar disponibilidade de equipamento
**Como** estudante ou professor, **quero** consultar a disponibilidade de um equipamento em determinado horário, **para** saber se posso reservá-lo.

**Critérios de aceitação:**
- **Dado** que consulto a disponibilidade, **quando** o equipamento já está emprestado em horário que se sobrepõe ao desejado, **então** o sistema indica indisponibilidade.
- **Dado** que consulto a disponibilidade, **quando** um empréstimo termina às 14h e outro começa às 14h, **então** o sistema considera que não há conflito (pode encostar).
- **Dado** que consulto a disponibilidade, **quando** faço a consulta, **então** a resposta deve ocorrer em no máximo 2 segundos.

### HU03 — Cancelar o próprio empréstimo
**Como** estudante ou professor que fez um pedido, **quero** cancelar meu próprio empréstimo pelo sistema, **para** liberar o equipamento caso eu desista.

**Critérios de aceitação:**
- **Dado** que sou quem fez o pedido, **quando** cancelo até 1 hora antes da retirada, **então** o sistema permite o cancelamento.
- **Dado** que sou quem fez o pedido, **quando** tento cancelar a menos de 1 hora da retirada, **então** o sistema não permite o cancelamento pelo sistema.
- **Dado** que cancelo meu próprio empréstimo, **quando** o cancelamento é concluído, **então** o sistema não envia e-mail de aviso.
- **Dado** que cancelo um empréstimo, **quando** o cancelamento é concluído, **então** o horário é liberado para novo pedido.

### HU04 — Cancelar qualquer empréstimo (técnico)
**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer hora, **para** lidar com situações como equipamento estragado de última hora.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** cancelo um empréstimo, **então** o sistema permite o cancelamento em qualquer momento.
- **Dado** que sou técnico e cancelo um empréstimo, **quando** o cancelamento é concluído, **então** o sistema envia e-mail avisando quem fez o pedido.
- **Dado** que um empréstimo é cancelado pelo técnico, **quando** o cancelamento é concluído, **então** o horário é liberado para novo pedido.

### HU05 — Consultar agenda do dia por equipamento (técnico)
**Como** técnico do balcão, **quero** ver a agenda do dia de cada equipamento, na ordem dos horários, **para** saber o que vai sair.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** consulto a agenda do dia de um equipamento, **então** vejo os empréstimos ordenados por horário.
- **Dado** que sou técnico, **quando** consulto a agenda, **então** vejo os empréstimos do dia para cada equipamento.

### HU06 — Visualizar empréstimos conforme perfil
**Como** usuário do sistema, **quero** que o acesso aos empréstimos respeite meu perfil, **para** preservar a privacidade dos dados.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** acesso o sistema, **então** posso ver quem pegou cada equipamento.
- **Dado** que sou estudante ou professor, **quando** acesso o sistema, **então** só posso ver meus próprios empréstimos.

### HU07 — Gerenciar empréstimos (técnico)
**Como** técnico do setor, **quero** acompanhar e gerenciar os empréstimos, **para** operar o setor de empréstimo de equipamentos.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** acesso o sistema, **então** posso acompanhar e gerenciar os empréstimos.
- **Dado** que sou técnico, **quando** uso o sistema, **então** não faço pedido de empréstimo para mim mesmo.

### HU08 — Manter histórico de empréstimos
**Como** técnico do setor, **quero** que o histórico de empréstimos fique guardado por pelo menos dois anos, **para** atender ao controle de patrimônio.

**Critérios de aceitação:**
- **Dado** que um empréstimo foi realizado, **quando** consulto o histórico, **então** os dados estão disponíveis por pelo menos dois anos.

---

## (2) Requisitos não funcionais

1. **Desempenho:** a consulta de disponibilidade deve responder em no máximo 2 segundos.
2. **Segurança/Privacidade:** somente técnicos podem ver quem pegou cada equipamento; alunos e professores só podem ver os próprios empréstimos.
3. **Retenção de dados:** o histórico de empréstimos deve ser guardado por pelo menos dois anos.
4. **Disponibilidade/horário de operação:** o sistema deve operar conforme o horário do setor (segunda a sexta, das 8h às 20h), impedindo retiradas e devoluções fora desse horário.
5. **Notificação:** o sistema deve enviar e-mail avisando quem pediu quando o técnico cancelar um empréstimo.

---

## (3) Dúvidas para a próxima reunião

1. **Punição por atraso:** qual deve ser a punição para quem atrasar a devolução? (bloqueio temporário, taxa, registro, outro?)
2. **Renovação:** como deve funcionar a renovação de empréstimo “na hora”? Quais regras de prazo, limite e disponibilidade?
3. **Manutenção/defeito:** como o sistema deve ajudar a controlar equipamento que volta com defeito? (bloquear novo empréstimo, registrar ocorrência, encaminhar para manutenção?)
4. **Prioridade:** como devem funcionar as prioridades para quem está apresentando TCC ou organizando evento do campus? (prioridade na fila, reserva antecipada, limite diferenciado?)
5. **Cadastro/autenticação:** como estudantes e professores acessam o sistema? (login institucional, cadastro próprio?)
6. **Cadastro de equipamentos:** quem cadastra e mantém os equipamentos (notebooks, câmeras, projetores) e seus identificadores de patrimônio?
7. **Empréstimos ativos:** “dois empréstimos ativos ao mesmo tempo” inclui empréstimos já devolvidos? A contagem considera apenas empréstimos futuros e em andamento?
8. **Cancelamento pelo técnico:** além do e-mail, o sistema deve registrar o motivo do cancelamento?
9. **Agenda do dia:** a agenda deve mostrar apenas retiradas ou também devoluções previstas?
10. **Horário de funcionamento:** o sistema deve bloquear pedidos para horários fora do funcionamento já no momento do pedido, ou apenas alertar?
11. **Projetor para professor:** há algum limite adicional para professor pegar projetor, ou apenas o limite geral de 6 horas?
12. **Histórico:** o histórico de dois anos deve incluir também cancelamentos e atrasos, ou apenas empréstimos concluídos?
