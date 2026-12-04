Com base exclusivamente na transcrição da entrevista, seguem os artefatos solicitados.

---

## 1) Histórias de usuário com critérios de aceitação

### HU01 — Solicitar empréstimo
**Como** estudante ou professor, **quero** solicitar um empréstimo escolhendo o equipamento, o horário de retirada e o horário de devolução, **para** reservar o equipamento que preciso usar no campus.

**Critérios de aceitação:**
- **Dado** que sou estudante, **quando** escolho um equipamento, **então** só posso selecionar notebook ou câmera (projetor não é permitido para estudante).
- **Dado** que sou professor, **quando** escolho um equipamento, **então** posso selecionar notebook, câmera ou projetor.
- **Dado** que estou montando o pedido, **quando** informo os horários, **então** o empréstimo deve ser sempre para o mesmo dia, com duração mínima de 1 hora e máxima de 6 horas.
- **Dado** que sou estudante, **quando** informo os horários, **então** a duração máxima deve ser de 3 horas.
- **Dado** que faço o pedido, **quando** envio a solicitação, **então** ela deve ter pelo menos 1 hora de antecedência em relação à retirada.
- **Dado** que faço o pedido, **quando** envio a solicitação, **então** ela deve ser feita no máximo 15 dias antes da hora do pedido.
- **Dado** que informo retirada e devolução, **quando** envio a solicitação, **então** os horários devem estar dentro do funcionamento do setor (segunda a sexta, das 8h às 20h).

---

### HU02 — Reservar sem conflito de equipamento
**Como** estudante ou professor, **quero** que o sistema impeça reservas conflitantes do mesmo equipamento, **para** garantir que o equipamento não esteja com duas pessoas ao mesmo tempo.

**Critérios de aceitação:**
- **Dado** que um equipamento já está reservado em um intervalo, **quando** tento reservá-lo em horário sobreposto, **então** o sistema deve impedir a reserva.
- **Dado** que um equipamento é devolvido às 14h e outro empréstimo começa às 14h, **quando** avalio a disponibilidade, **então** deve ser permitido encostar os horários (sem conflito).

---

### HU03 — Limite de empréstimos ativos por pessoa
**Como** coordenadora do setor, **quero** limitar a quantidade de empréstimos ativos por pessoa, **para** evitar que alguém reserve vários aparelhos de uma vez.

**Critérios de aceitação:**
- **Dado** que uma pessoa já possui 2 empréstimos ativos (incluindo os marcados para frente), **quando** ela tenta solicitar um novo empréstimo, **então** o sistema deve impedir o pedido.
- **Dado** que um empréstimo termina ou é cancelado, **quando** a pessoa faz um novo pedido, **então** o sistema deve liberar a solicitação (respeitando o limite de 2).

---

### HU04 — Cancelar o próprio empréstimo
**Como** estudante ou professor que fez um pedido, **quero** cancelar o meu próprio empréstimo pelo sistema, **para** desistir da reserva sem precisar falar com um técnico.

**Critérios de aceitação:**
- **Dado** que sou o solicitante, **quando** cancelo o empréstimo até 1 hora antes da retirada, **então** o sistema deve permitir o cancelamento.
- **Dado** que sou o solicitante, **quando** tento cancelar a menos de 1 hora da retirada, **então** o sistema não deve permitir (somente falando com o técnico).
- **Dado** que eu mesmo cancelei o empréstimo, **quando** o cancelamento é concluído, **então** o sistema não deve enviar e-mail de aviso.

---

### HU05 — Técnico cancela qualquer empréstimo
**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer hora, **para** lidar com situações como equipamento que estraga de última hora.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** cancelo um empréstimo de outra pessoa, **então** o sistema deve permitir o cancelamento em qualquer momento.
- **Dado** que o técnico cancela um empréstimo, **quando** o cancelamento é concluído, **então** o sistema deve enviar e-mail avisando quem fez o pedido.

---

### HU06 — Técnico acompanha e gerencia empréstimos
**Como** técnico do setor, **quero** acompanhar e gerenciar os empréstimos, **para** organizar a operação do balcão (sem fazer pedidos de empréstimo para mim mesmo).

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** acesso o sistema, **então** não devo poder fazer pedido de empréstimo para mim mesmo.
- **Dado** que sou técnico, **quando** consulto os empréstimos, **então** devo poder acompanhá-los e gerenciá-los.

---

### HU07 — Consultar agenda do dia por equipamento
**Como** membro da equipe do balcão, **quero** ver a agenda do dia de cada equipamento na ordem dos horários, **para** saber o que vai sair.

**Critérios de aceitação:**
- **Dado** que sou da equipe do balcão, **quando** consulto a agenda do dia de um equipamento, **então** devo ver os empréstimos ordenados por horário.
- **Dado** que faço uma consulta de disponibilidade, **quando** a consulto na troca de aula, **então** a resposta deve ocorrer em no máximo 2 segundos.

---

### HU08 — Privacidade e visibilidade dos empréstimos
**Como** cliente do sistema, **quero** que o acesso aos empréstimos respeite o perfil do usuário, **para** proteger a privacidade de quem pegou cada equipamento.

**Critérios de aceitação:**
- **Dado** que sou técnico, **quando** consulto empréstimos, **então** posso ver quem pegou cada equipamento.
- **Dado** que sou aluno ou professor, **quando** consulto empréstimos, **então** só posso ver os meus próprios empréstimos.

---

### HU09 — Manter histórico de empréstimos
**Como** coordenadora do setor, **quero** que o histórico de empréstimos fique guardado por pelo menos dois anos, **para** atender ao controle de patrimônio.

**Critérios de aceitação:**
- **Dado** que um empréstimo foi registrado, **quando** consulto o histórico, **então** os dados devem estar disponíveis por pelo menos 2 anos.

---

## 2) Requisitos não funcionais

1. **Desempenho:** a consulta de disponibilidade deve responder em no máximo 2 segundos.
2. **Disponibilidade/horário de operação:** o setor funciona de segunda a sexta, das 8h às 20h; sábado e domingo não abre. Retiradas e devoluções devem ocorrer dentro desse horário (não é possível entregar depois das 20h).
3. **Segurança/privacidade e controle de acesso:** somente técnicos podem ver quem pegou cada equipamento; alunos e professores só podem ver os próprios empréstimos.
4. **Retenção de dados:** o histórico de empréstimos deve ser guardado por pelo menos 2 anos (controle de patrimônio).
5. **Notificação por e-mail:** o sistema deve enviar e-mail ao solicitante quando o técnico cancelar o empréstimo (e não enviar quando o próprio solicitante cancelar).
6. **Regras de negócio temporais (restrições do domínio):** duração de 1h a 6h (estudante: máx. 3h), antecedência mínima de 1h e máxima de 15 dias, todos no mesmo dia.
7. **Consistência/concorrência:** o sistema não pode permitir que o mesmo equipamento esteja com duas pessoas ao mesmo tempo (controle de conflitos de reserva).

> Observação: itens como usabilidade, tecnologia, backup, logs de auditoria e acessibilidade **não foram mencionados** na entrevista, portanto não foram incluídos.

---

## 3) Dúvidas para a próxima reunião

1. **Punição por atraso:** qual deve ser a punição para quem atrasar a devolução? Bloqueio temporário? Multa? Suspensão de novos empréstimos? Por quanto tempo?
2. **Renovação de empréstimo:** como funciona a renovação "na hora"? Quais limites (duração total, quantidade de renovações, antecedência) e quem pode renovar (o solicitante ou apenas o técnico)?
3. **Manutenção/defeito:** como o sistema deve "ajudar a controlar" equipamentos que voltam com defeito? Deve bloquear o equipamento para novos empréstimos? Registrar ocorrência? Notificar quem?
4. **Prioridade (TCC/evento):** como comprovar e registrar a prioridade? Ela vale para qualquer equipamento? Como o sistema deve tratar a prioridade em caso de conflito de reserva? Há limite de uso da prioridade?
5. **Cadastro/autenticação:** como alunos, professores e técnicos acessam o sistema (login institucional)? Quem cadastra e mantém os equipamentos?
6. **Cancelamento pelo técnico:** além do e-mail, é necessário registrar motivo do cancelamento? O cancelamento pelo técnico também conta para o limite de 2 empréstimos ativos da pessoa?
7. **Limite de 2 empréstimos ativos:** o limite vale também para professores? "Empréstimos ativos" inclui os que já foram devolvidos no mesmo dia? O técnico pode conceder exceções?
8. **Projetor para estudante:** existe alguma exceção (ex.: estudante representando professor/evento)? Como o sistema deve tratar tentativas de burlar essa regra?
9. **Horários e limites:** os horários são em faixas fixas ou livres? O que acontece se a devolução atrasar para depois das 20h ou em fim de semana — como o sistema registra?
10. **Feriados:** o funcionamento de segunda a sexta considera feriados? O sistema deve bloquear pedidos em feriados?
11. **Histórico de 2 anos:** após 2 anos, os dados devem ser excluídos ou apenas arquivados? Há requisito de anonimização?
12. **E-mail:** qual endereço/remetente e qual o conteúdo mínimo da mensagem de cancelamento pelo técnico?
