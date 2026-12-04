## (1) Histórias de Usuário e Critérios de Aceitação

**HU-01 — Solicitar empréstimo de equipamento**
**Como** estudante ou professor, **quero** solicitar o empréstimo de um equipamento informando o item desejado e os horários de retirada e devolução, **para** garantir a reserva do aparelho pelo sistema.

* **Dado** que estou autenticado como estudante ou professor e preencho um pedido válido (equipamento disponível, horários dentro das regras e limite de empréstimos respeitado), **quando** confirmo a solicitação, **então** o sistema registra o empréstimo.
* **Dado** que estou autenticado como técnico do setor, **quando** tento solicitar um empréstimo para mim mesmo, **então** o sistema bloqueia a operação.

**HU-02 — Restringir tipo de equipamento por perfil**
**Como** coordenadora do setor, **quero** que o sistema permita o empréstimo de projetores apenas para professores e libere notebooks e câmeras para estudantes e professores, **para** respeitar as regras de uso dos equipamentos do campus.

* **Dado** que sou estudante, **quando** tento solicitar o empréstimo de um projetor, **então** o sistema rejeita o pedido.
* **Dado** que sou estudante, **quando** solicito o empréstimo de um notebook ou de uma câmera dentro das demais regras, **então** o sistema permite a solicitação.
* **Dado** que sou professor, **quando** solicito o empréstimo de um projetor, notebook ou câmera dentro das demais regras, **então** o sistema permite a solicitação.

**HU-03 — Validar duração mínima e máxima do empréstimo no mesmo dia**
**Como** coordenadora do setor, **quero** que os empréstimos ocorram no mesmo dia com duração mínima de 1 hora e máxima de 3 horas para estudantes ou 6 horas para professores, **para** evitar burocracia desnecessária e impedir que os equipamentos fiquem bloqueados por tempo excessivo.

* **Dado** que solicito um empréstimo com data de devolução diferente da data de retirada, **quando** submeto o pedido, **então** o sistema recusa a solicitação.
* **Dado** que solicito um empréstimo com duração inferior a 1 hora, **quando** submeto o pedido, **então** o sistema recusa a solicitação.
* **Dado** que sou estudante e solicito um empréstimo com duração superior a 3 horas, **quando** submeto o pedido, **então** o sistema recusa a solicitação.
* **Dado** que sou professor e solicito um empréstimo com duração superior a 6 horas, **quando** submeto o pedido, **então** o sistema recusa a solicitação.

**HU-04 — Validar antecedência mínima e máxima da reserva**
**Como** coordenadora do setor, **quero** que os pedidos sejam feitos com no mínimo 1 hora e no máximo 15 dias de antecedência em relação ao horário da solicitação, **para** que a equipe tenha tempo de preparar o equipamento e ninguém reserve o semestre inteiro.

* **Dado** que tento solicitar um empréstimo cuja retirada ocorrerá em menos de 1 hora a partir do momento atual, **quando** submeto o pedido, **então** o sistema recusa a solicitação.
* **Dado** que tento solicitar um empréstimo cuja retirada ocorrerá em mais de 15 dias contados a partir da hora do pedido, **quando** submeto o pedido, **então** o sistema recusa a solicitação.
* **Dado** que solicito um empréstimo com retirada entre 1 hora e 15 dias a partir do momento do pedido, **quando** submeto o pedido, **então** o sistema aceita a solicitação (respeitadas as demais regras).

**HU-05 — Restringir retiradas e devoluções ao horário de funcionamento**
**Como** coordenadora do setor, **quero** que retiradas e devoluções só possam ser agendadas de segunda a sexta-feira, entre 08h00 e 20h00, **para** garantir que ocorram enquanto o setor está aberto.

* **Dado** que escolho retirada ou devolução em um sábado ou domingo, **quando** submeto o pedido, **então** o sistema recusa a solicitação.
* **Dado** que escolho retirada antes das 08h00 ou devolução após as 20h00 em um dia útil, **quando** submeto o pedido, **então** o sistema recusa a solicitação.
* **Dado** que escolho retirada a partir das 08h00 e devolução até as 20h00 de segunda a sexta-feira, **quando** submeto o pedido, **então** o sistema aceita os horários.

**HU-06 — Impedir conflito de horário no mesmo equipamento**
**Como** coordenadora do setor, **quero** que o mesmo equipamento não seja emprestado a duas pessoas em horários sobrepostos, permitindo reservas consecutivas no mesmo minuto de devolução e retirada, **para** evitar conflitos de agenda sem desperdiçar intervalos.

* **Dado** que um equipamento já possui reserva das 10h00 às 12h00, **quando** outro usuário tenta reservar o mesmo equipamento das 11h00 às 13h00, **então** o sistema bloqueia o pedido por conflito de horário.
* **Dado** que um equipamento possui reserva até as 14h00, **quando** outro usuário solicita o mesmo equipamento com retirada às 14h00, **então** o sistema permite a reserva consecutiva.

**HU-07 — Limitar quantidade de empréstimos ativos por pessoa**
**Como** coordenadora do setor, **quero** que cada estudante ou professor tenha no máximo 2 empréstimos ativos ou futuros simultaneamente, **para** impedir que uma única pessoa monopolize vários equipamentos.

* **Dado** que já possuo 2 empréstimos ativos (em andamento ou agendados para frente), **quando** tento solicitar um terceiro empréstimo, **então** o sistema bloqueia o pedido.
* **Dado** que eu possuía 2 empréstimos ativos e um deles é finalizado ou cancelado, **quando** solicito um novo empréstimo, **então** o sistema libera a solicitação.

**HU-08 — Cancelar próprio empréstimo pelo solicitante**
**Como** estudante ou professor, **quero** cancelar meu próprio empréstimo pelo sistema até 1 hora antes do horário de retirada, **para** liberar o equipamento caso eu desista sem precisar ir ao balcão.

* **Dado** que possuo um empréstimo agendado e faltam pelo menos 1 hora para a retirada, **quando** cancelo o pedido pelo sistema, **então** o empréstimo é cancelado, o equipamento fica livre e nenhum e-mail é enviado.
* **Dado** que faltam menos de 1 hora para o horário de retirada, **quando** tento cancelar o empréstimo pelo sistema, **então** o sistema bloqueia o cancelamento.

**HU-09 — Cancelar qualquer empréstimo pelo técnico e notificar solicitante**
**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer momento e que o sistema envie um e-mail automático ao solicitante, **para** lidar com imprevistos como defeitos no aparelho e avisar o usuário imediatamente.

* **Dado** que estou autenticado como técnico, **quando** cancelo qualquer empréstimo (independentemente do horário), **então** o sistema registra o cancelamento, libera a vaga e envia um e-mail de aviso ao solicitante.

**HU-10 — Consultar agenda diária por equipamento**
**Como** técnico do setor, **quero** visualizar a agenda do dia de cada equipamento ordenada cronologicamente pelos horários, **para** organizar as retiradas e devoluções no balcão.

* **Dado** que acesso a agenda diária de um equipamento como técnico, **quando** visualizo os empréstimos do dia, **então** os registros são exibidos em ordem crescente de horário.

**HU-11 — Consultar próprios empréstimos**
**Como** estudante ou professor, **quero** visualizar apenas os meus próprios empréstimos, **para** acompanhar minhas reservas e histórico pessoal.

* **Dado** que estou autenticado como estudante ou professor, **quando** consulto a lista de empréstimos no sistema, **então** visualizo exclusivamente os pedidos feitos por mim.

---

## (2) Requisitos Não Funcionais

* **RNF-01 (Desempenho):** A consulta de disponibilidade de equipamentos deve responder em no máximo 2 segundos, suportando o fluxo de pico no balcão durante as trocas de aula.
* **RNF-02 (Privacidade e Controle de Acesso):** Apenas usuários com perfil de técnico podem visualizar quem solicitou cada equipamento; estudantes e professores têm acesso restrito somente aos seus próprios registros de empréstimo.
* **RNF-03 (Retenção de Dados / Auditoria):** O histórico de empréstimos deve ser armazenado e mantido no sistema por pelo menos 2 anos para fins de controle patrimonial.
* **RNF-04 (Comunicação / Notificação):** O sistema deve integrar-se a um serviço de envio de e-mails para notificar o solicitante sempre que um técnico cancelar seu empréstimo.

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Punição por atraso na devolução:** Qual penalidade deve ser aplicada a quem atrasar a devolução (ex.: suspensão temporária de novos empréstimos por X dias, advertência)? O bloqueio deve ser automático pelo sistema ou aplicado manualmente pelo técnico?
2. **Renovação de empréstimo:** Como funcionará a renovação "na hora"? Pode ser feita pelo próprio usuário no sistema ou apenas pelo técnico no balcão? Qual o limite máximo de renovações e de tempo total (pode ultrapassar o teto inicial de 3h para estudantes ou 6h para professores)? A renovação só ocorre se não houver reserva encostada logo em seguida?
3. **Controle de manutenção e defeitos:** Quando um equipamento voltar com defeito, o técnico deve marcá-lo como "em manutenção" para bloqueá-lo automaticamente para novos empréstimos? O que acontece com as reservas futuras já agendadas para aquele equipamento específico (o sistema cancela e envia e-mail ou realoca para outro aparelho igual)?
4. **Prioridade para TCC e eventos do campus:** Como a prioridade funciona na prática? Ela permite reservar com mais de 15 dias de antecedência, pegar mais de 2 equipamentos, estender a duração ou passar na frente de reservas comuns? Como o sistema valida que o usuário está apresentando TCC ou organizando um evento (ex.: aprovação manual do técnico)?
5. **Cadastro e autenticação de usuários:** O login será integrado ao sistema institucional do campus (ex.: SIGAA/LDAP) para identificar automaticamente se o usuário é estudante, professor ou técnico, ou haverá cadastro próprio?
6. **Identificação dos equipamentos:** Os equipamentos serão controlados por unidade específica (ex.: código de tombamento/patrimônio individual como "Notebook #04") ou por categoria genérica no momento da reserva?
7. **Tolerância na retirada (no-show):** Se o usuário não comparecer no horário agendado para retirar o equipamento, existe um tempo de tolerância após o qual o empréstimo é cancelado automaticamente para liberar o aparelho?
