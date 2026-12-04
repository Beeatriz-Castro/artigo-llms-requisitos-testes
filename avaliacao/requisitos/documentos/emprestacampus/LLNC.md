Com base **apenas** na transcrição da entrevista, seguem os artefatos solicitados.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Fazer pedido de empréstimo
**Como** estudante ou professor, **quero** entrar no sistema, escolher o equipamento, o horário de retirada e o horário de devolução, **para** reservar o equipamento que preciso usar.

**Critérios de aceitação:**
- **Dado** que sou estudante ou professor, **quando** acesso o sistema, **então** posso escolher equipamento, horário de retirada e horário de devolução.
- **Dado** que faço um pedido, **quando** informo os horários, **então** o empréstimo deve ser para o mesmo dia.
- **Dado** que faço um pedido, **quando** informo a duração, **então** ela deve ser de no mínimo 1 hora e no máximo 6 horas.
- **Dado** que sou estudante, **quando** faço um pedido, **então** a duração máxima deve ser de 3 horas.
- **Dado** que sou estudante, **quando** tento escolher um projetor, **então** o sistema não deve permitir o pedido.
- **Dado** que faço um pedido, **quando** informo o momento do pedido, **então** ele deve ser feito com pelo menos 1 hora de antecedência e no máximo 15 dias antes da retirada.
- **Dado** que faço um pedido, **quando** escolho os horários de retirada e devolução, **então** ambos devem estar dentro do horário de funcionamento (segunda a sexta, das 8h às 20h).

### HU02 — Impedir conflito de uso do mesmo equipamento
**Como** sistema, **quero** impedir que o mesmo equipamento seja emprestado a duas pessoas no mesmo horário, **para** evitar que duas pessoas usem o mesmo aparelho ao mesmo tempo.

**Critérios de aceitação:**
- **Dado** que um equipamento já tem empréstimo ativo em determinado horário, **quando** alguém tenta reservá-lo no mesmo horário, **então** o sistema deve impedir o novo pedido.
- **Dado** que um empréstimo termina às 14h e outro começa às 14h, **quando** o segundo é solicitado, **então** o sistema deve permitir (horários podem encostar).

### HU03 — Limitar empréstimos ativos por pessoa
**Como** sistema, **quero** limitar a quantidade de empréstimos ativos por pessoa, **para** evitar que alguém reserve vários aparelhos de uma vez.

**Critérios de aceitação:**
- **Dado** que uma pessoa já tem 2 empréstimos ativos (incluindo os marcados para frente), **quando** tenta fazer um novo pedido, **então** o sistema deve impedir.
- **Dado** que um empréstimo termina ou é cancelado, **quando** a pessoa faz um novo pedido, **então** o sistema deve permitir, respeitando o limite de 2.

### HU04 — Cancelar o próprio empréstimo
**Como** estudante ou professor que fez um pedido, **quero** cancelar o meu próprio empréstimo pelo sistema, **para** desistir da reserva sem precisar falar com o técnico.

**Critérios de aceitação:**
- **Dado** que sou quem fez o pedido, **quando** cancelo até 1 hora antes da retirada, **então** o sistema deve permitir o cancelamento.
- **Dado** que sou quem fez o pedido, **quando** tento cancelar a menos de 1 hora da retirada, **então** o sistema não deve permitir pelo sistema (somente falando com o técnico).
- **Dado** que eu mesmo cancelo o empréstimo, **quando** o cancelamento é concluído, **então** o sistema não deve enviar e-mail de aviso.

### HU05 — Técnico cancelar qualquer empréstimo
**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer hora, **para** lidar com situações como equipamento que estraga de última hora.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** cancelo um empréstimo, **então** o sistema deve permitir o cancelamento em qualquer momento.
- **Dado** que o técnico cancela um empréstimo, **quando** o cancelamento é concluído, **então** o sistema deve enviar e-mail avisando quem fez o pedido.

### HU06 — Consultar agenda do dia por equipamento
**Como** técnico do balcão, **quero** ver a agenda do dia de cada equipamento na ordem dos horários, **para** saber o que vai sair.

**Critérios de aceitação:**
- **Dado** que sou técnico do balcão, **quando** consulto a agenda de um equipamento, **então** vejo os empréstimos do dia ordenados por horário.
- **Dado** que consulto a disponibilidade, **quando** faço a consulta, **então** a resposta deve ocorrer em no máximo 2 segundos.

### HU07 — Controlar visibilidade dos empréstimos
**Como** sistema, **quero** restringir quem pode ver os empréstimos, **para** proteger a privacidade dos dados.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** consulto empréstimos, **então** posso ver quem pegou cada equipamento.
- **Dado** que sou estudante ou professor, **quando** consulto empréstimos, **então** só posso ver os meus próprios empréstimos.

### HU08 — Manter histórico por dois anos
**Como** sistema, **quero** guardar o histórico de empréstimos por pelo menos dois anos, **para** atender ao controle de patrimônio.

**Critérios de aceitação:**
- **Dado** que um empréstimo foi registrado, **quando** consultado o histórico, **então** os dados devem estar disponíveis por pelo menos dois anos.

### HU09 — Gerenciar empréstimos (técnicos)
**Como** técnico do setor, **quero** acompanhar e gerenciar os empréstimos, **para** operar o setor de empréstimo de equipamentos.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** acesso o sistema, **então** posso acompanhar e gerenciar os empréstimos.
- **Dado** que sou técnico, **quando** uso o sistema, **então** não faço pedido de empréstimo para mim mesmo.

---

## (2) Requisitos não funcionais

1. **Desempenho:** a consulta de disponibilidade deve responder em no máximo 2 segundos.
2. **Segurança/Privacidade:** somente técnicos podem ver quem pegou cada equipamento; alunos e professores só podem ver os próprios empréstimos.
3. **Retenção de dados:** o histórico de empréstimos deve ser guardado por pelo menos 2 anos (controle de patrimônio).
4. **Disponibilidade/horário de operação:** o setor funciona de segunda a sexta, das 8h às 20h; sábado e domingo não abre (retiradas e devoluções somente dentro desse horário).
5. **Comunicação:** o sistema deve enviar e-mail ao solicitante quando o técnico cancelar um empréstimo.
6. **Regras de negócio temporais:** pedidos com antecedência mínima de 1 hora e máxima de 15 dias; duração de 1 a 6 horas (3 horas para estudantes); empréstimo sempre no mesmo dia.

---

## (3) Dúvidas para a próxima reunião

1. **Punição por atraso:** qual deve ser a punição para quem atrasar a devolução? (bloqueio temporário, multa, registro, etc.)
2. **Renovação:** como deve funcionar a renovação de empréstimo "na hora"? Quais limites e quem pode renovar?
3. **Manutenção/defeito:** como o sistema deve ajudar a controlar equipamentos que voltam com defeito? (status do equipamento, bloqueio para novos empréstimos, histórico de defeitos?)
4. **Prioridade (TCC/eventos):** como identificar e comprovar a prioridade de quem apresenta TCC ou organiza evento do campus? A prioridade afeta a reserva de horários/conflitos?
5. **Cadastro e autenticação:** como estudantes e professores acessam o sistema (login institucional?)? Como são identificados os perfis (estudante, professor, técnico)?
6. **Definição de "empréstimo ativo":** o limite de 2 empréstimos ativos considera empréstimos em andamento e futuros; empréstimos já devolvidos ou expirados não contam — confirmar.
7. **Cancelamento pelo técnico:** o e-mail de aviso deve ter qual conteúdo e ser enviado a quem exatamente (solicitante apenas)?
8. **Equipamentos:** existe cadastro/patrimônio dos equipamentos? Quais categorias além de notebook, câmera e projetor?
9. **Horário de funcionamento:** o sistema deve bloquear pedidos fora do horário de funcionamento ou apenas retiradas/devoluções?
10. **Relatórios:** os técnicos precisam de relatórios além da agenda do dia (ex.: atrasos, histórico por pessoa)?
11. **Estudantes e projetores:** confirmar que estudantes não podem pegar projetor em nenhuma hipótese.
12. **Notificações:** além do e-mail de cancelamento pelo técnico, há outros avisos desejados (ex.: lembrete de devolução)?
