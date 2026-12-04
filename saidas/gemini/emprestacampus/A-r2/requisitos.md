Com base exclusivamente na transcrição da entrevista do sistema **EmprestaCampus**, seguem os entregáveis solicitados:

---

### (1) Histórias de Usuário

#### **HU-01 — Solicitar empréstimo de equipamento (Estudante e Professor)**

**Como** estudante ou professor, **quero** solicitar o empréstimo de um equipamento informando o item, o horário de retirada e o horário de devolução, **para** garantir a disponibilidade do aparelho no período em que preciso.

* **Critérios de Aceitação:**
* **Dado** que sou um estudante ou professor autenticado, **quando** solicito um equipamento disponível (notebook ou câmera para estudante; notebook, câmera ou projetor para professor) dentro das regras vigentes, **então** o sistema registra o empréstimo.
* **Dado** que sou um técnico do setor, **quando** tento realizar um pedido de empréstimo para mim mesmo, **então** o sistema bloqueia a operação.



#### **HU-02 — Restringir tipos de equipamento por perfil**

**Como** coordenadora do setor, **quero** impedir que estudantes solicitem projetores, **para** assegurar que esse equipamento seja emprestado apenas a professores.

* **Critérios de Aceitação:**
* **Dado** que sou um estudante, **quando** tento solicitar o empréstimo de um projetor, **então** o sistema recusa a solicitação.
* **Dado** que sou um estudante, **quando** solicito um notebook ou uma câmera respeitando as demais regras, **então** o sistema permite a solicitação.
* **Dado** que sou um professor, **quando** solicito um projetor, notebook ou câmera respeitando as demais regras, **então** o sistema permite a solicitação.



#### **HU-03 — Validar duração mínima e máxima do empréstimo por perfil**

**Como** coordenadora do setor, **quero** que o sistema limite a duração dos empréstimos no mesmo dia conforme o perfil do solicitante, **para** evitar burocracia desnecessária e a retenção prolongada dos equipamentos.

* **Critérios de Aceitação:**
* **Dado** que o solicitante informa retirada e devolução em dias diferentes, **quando** tenta confirmar o empréstimo, **então** o sistema recusa o pedido.
* **Dado** que o solicitante informa uma duração inferior a 1 hora, **quando** tenta confirmar o empréstimo, **então** o sistema recusa o pedido.
* **Dado** que um estudante informa uma duração superior a 3 horas, **quando** tenta confirmar o empréstimo, **então** o sistema recusa o pedido.
* **Dado** que um professor informa uma duração superior a 6 horas, **quando** tenta confirmar o empréstimo, **então** o sistema recusa o pedido.



#### **HU-04 — Validar janela de antecedência para solicitação**

**Como** coordenadora do setor, **quero** exigir que os pedidos sejam feitos entre 1 hora e 15 dias de antecedência, **para** que a equipe tenha tempo de testar o equipamento e ninguém reserve o semestre inteiro.

* **Critérios de Aceitação:**
* **Dado** que faltam menos de 1 hora para o horário de retirada desejado, **quando** o usuário tenta solicitar o empréstimo, **então** o sistema recusa o pedido.
* **Dado** que o horário de retirada desejado está a mais de 15 dias do momento atual do pedido, **quando** o usuário tenta solicitar o empréstimo, **então** o sistema recusa o pedido.
* **Dado** que o horário de retirada está entre 1 hora e 15 dias a partir do momento do pedido, **quando** o usuário solicita o empréstimo, **então** o sistema aceita o prazo.



#### **HU-05 — Validar horário e dias de funcionamento do setor**

**Como** coordenadora do setor, **quero** restringir retiradas e devoluções aos dias úteis, das 08:00 às 20:00, **para** que os agendamentos respeitem o expediente do setor.

* **Critérios de Aceitação:**
* **Dado** que a data escolhida cai em um sábado ou domingo, **quando** o usuário tenta solicitar um empréstimo, **então** o sistema recusa o pedido.
* **Dado** que o horário de retirada é anterior às 08:00 ou o horário de devolução é posterior às 20:00 (de segunda a sexta), **quando** o usuário tenta solicitar o empréstimo, **então** o sistema recusa o pedido.
* **Dado** que a retirada e a devolução ocorrem entre 08:00 e 20:00 em um dia útil (segunda a sexta), **quando** o usuário solicita o empréstimo, **então** o sistema valida o horário.



#### **HU-06 — Impedir conflito de horários e permitir reservas consecutivas**

**Como** coordenadora do setor, **quero** impedir sobreposição de reservas para o mesmo equipamento, permitindo agendamentos encostados, **para** evitar empréstimos duplicados sem desperdiçar intervalos livres.

* **Critérios de Aceitação:**
* **Dado** que um equipamento já está reservado das 10:00 às 14:00, **quando** outro usuário tenta reservá-lo das 13:00 às 15:00 no mesmo dia, **então** o sistema recusa o pedido por conflito de horário.
* **Dado** que um equipamento já está reservado até as 14:00, **quando** outro usuário tenta reservá-lo com retirada exatamente às 14:00 no mesmo dia, **então** o sistema permite a reserva.



#### **HU-07 — Limitar empréstimos ativos simultâneos por pessoa**

**Como** coordenadora do setor, **quero** limitar cada usuário a no máximo 2 empréstimos ativos simultaneamente, **para** evitar que uma única pessoa monopolize vários equipamentos.

* **Critérios de Aceitação:**
* **Dado** que o usuário já possui 2 empréstimos ativos (em andamento ou agendados para o futuro), **quando** tenta solicitar um terceiro empréstimo, **então** o sistema bloqueia a nova solicitação.
* **Dado** que um dos 2 empréstimos ativos do usuário é concluído (horário encerrado) ou cancelado, **quando** ele solicita um novo empréstimo, **então** o sistema libera o limite e permite o pedido.



#### **HU-08 — Cancelar próprio empréstimo (Solicitante)**

**Como** estudante ou professor, **quero** cancelar meu próprio empréstimo pelo sistema até 1 hora antes da retirada, **para** liberar o equipamento e meu limite caso eu desista.

* **Critérios de Aceitação:**
* **Dado** que faltam 1 hora ou mais para o horário de retirada de um empréstimo meu, **quando** solicito o cancelamento pelo sistema, **então** o empréstimo é cancelado, o equipamento fica disponível e nenhum e-mail é enviado.
* **Dado** que falta menos de 1 hora para o horário de retirada, **quando** tento cancelar o empréstimo pelo sistema, **então** o sistema impede o cancelamento e orienta a procurar um técnico.



#### **HU-09 — Cancelar qualquer empréstimo e notificar solicitante (Técnico)**

**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer momento e disparar um aviso por e-mail ao solicitante, **para** tratar imprevistos como defeitos de última hora nos equipamentos.

* **Critérios de Aceitação:**
* **Dado** que sou um técnico do setor, **quando** cancelo o empréstimo de um usuário (independentemente de quanto tempo falta para a retirada), **então** o empréstimo é cancelado no sistema e um e-mail de aviso é enviado automaticamente ao solicitante.



#### **HU-10 — Consultar agenda diária por equipamento**

**Como** técnico do setor, **quero** visualizar a agenda do dia de cada equipamento ordenada cronologicamente, **para** organizar e acompanhar as retiradas e devoluções no balcão.

* **Critérios de Aceitação:**
* **Dado** que acesso a agenda diária de um equipamento específico, **quando** visualizo os agendamentos do dia, **então** o sistema exibe todos os empréstimos marcados para aquele equipamento em ordem crescente de horário.



#### **HU-11 — Consultar próprios empréstimos (Estudante e Professor)**

**Como** estudante ou professor, **quero** visualizar apenas os meus próprios empréstimos, **para** acompanhar meus agendamentos sem expor dados de outros usuários.

* **Critérios de Aceitação:**
* **Dado** que estou logado como estudante ou professor, **quando** acesso minha área de consultas, **então** visualizo exclusivamente os empréstimos vinculados ao meu usuário, sem acesso à identidade de quem reservou outros equipamentos.



---

### (2) Requisitos Não Funcionais

1. **Desempenho (Tempo de Resposta):** A consulta de disponibilidade de equipamentos deve responder em no máximo **2 segundos**, suportando os picos de acesso nos horários de troca de aula.
2. **Segurança e Privacidade (Controle de Acesso):** Apenas usuários com perfil de **técnico** podem visualizar a identificação de quem reservou cada equipamento. Estudantes e professores têm acesso restrito apenas aos seus próprios registros de empréstimo.
3. **Retenção de Dados e Auditoria:** O sistema deve armazenar o histórico completo de empréstimos por um período mínimo de **2 anos** para atender às exigências de controle de patrimônio.
4. **Comunicação / Integração de E-mail:** O sistema deve possuir capacidade de envio automático de notificações por e-mail exclusivamente quando um empréstimo for cancelado por um técnico.

---

### (3) Dúvidas para a Próxima Reunião

1. **Penalidades por atraso:** Quais serão exatamente as punições aplicadas a quem atrasar a devolução (ex.: suspensão temporária de novos pedidos, advertência, bloqueio progressivo) e como será feita a contagem do atraso?
2. **Renovação de empréstimo:** Em quais condições um empréstimo poderá ser renovado na hora? A renovação poderá ultrapassar o teto máximo do perfil (3h para aluno / 6h para professor), será feita apenas pelo técnico no balcão ou também pelo usuário no sistema, e exigirá que não haja reserva seguinte para o equipamento?
3. **Controle de manutenção e defeitos:** Como o fluxo de manutenção deve funcionar no sistema? Quando um equipamento voltar com defeito, o técnico deve marcá-lo como indisponível (cancelando automaticamente reservas futuras daquele aparelho) e registrar histórico de reparos?
4. **Prioridade para TCC e eventos do campus:** Como essa prioridade funcionará na prática? Esses usuários terão janelas de antecedência maiores, limites de equipamentos diferentes, duração estendida ou permissão para furar fila/sobrepor reservas comuns (e como será comprovado o vínculo com TCC ou evento)?
5. **Identificação individual dos equipamentos:** Os notebooks, câmeras e projetores possuem códigos de tombamento/patrimônio individuais para que o usuário ou técnico selecione uma unidade específica, ou o usuário pede apenas a categoria (ex.: "1 notebook") e o técnico aloca o aparelho no balcão?
6. **Registro efetivo de retirada e devolução:** O sistema precisa registrar a confirmação física no balcão (check-in/check-out de quando o usuário realmente pegou e entregou o equipamento), ou considera apenas os horários agendados?
7. **Autenticação e cadastro de usuários:** O acesso será integrado ao sistema institucional do campus (login único/SIGAA/LDAP) para identificar automaticamente quem é estudante, professor ou técnico, ou haverá cadastro interno?
