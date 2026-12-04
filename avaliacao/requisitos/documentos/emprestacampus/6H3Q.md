## (1) Histórias de Usuário e Critérios de Aceitação

### HU-01: Solicitar empréstimo de equipamento (Professor)

**Como** professor,
**quero** solicitar o empréstimo de notebooks, câmeras ou projetores informando os horários de retirada e devolução,
**para** utilizar os equipamentos do campus em minhas atividades.

**Critérios de Aceitação:**

* **Dado** que sou um professor autenticado, **quando** solicito o empréstimo de um notebook, câmera ou projetor dentro das regras de horário e antecedência, **então** o sistema registra a reserva com sucesso.
* **Dado** que sou um professor autenticado, **quando** solicito um empréstimo com duração menor que 1 hora ou maior que 6 horas, **então** o sistema rejeita a solicitação.
* **Dado** que sou um professor autenticado, **quando** solicito um empréstimo com retirada e devolução em dias diferentes, **então** o sistema rejeita a solicitação.

### HU-02: Solicitar empréstimo de equipamento (Estudante)

**Como** estudante,
**quero** solicitar o empréstimo de notebooks ou câmeras informando os horários de retirada e devolução,
**para** realizar minhas atividades acadêmicas no campus.

**Critérios de Aceitação:**

* **Dado** que sou um estudante autenticado, **quando** solicito o empréstimo de um notebook ou câmera com duração entre 1 e 3 horas dentro das regras vigentes, **então** o sistema registra a reserva com sucesso.
* **Dado** que sou um estudante autenticado, **quando** tento solicitar o empréstimo de um projetor, **então** o sistema bloqueia a solicitação informando que o equipamento é exclusivo para professores.
* **Dado** que sou um estudante autenticado, **quando** solicito um empréstimo com duração maior que 3 horas ou menor que 1 hora, **então** o sistema rejeita a solicitação.

### HU-03: Impedir solicitação de empréstimo por técnicos

**Como** sistema,
**quero** impedir que técnicos do setor realizem pedidos de empréstimo para si mesmos,
**para** garantir que o perfil técnico atue apenas no acompanhamento e gerenciamento do setor.

**Critérios de Aceitação:**

* **Dado** que estou autenticado com perfil de técnico do setor, **quando** tento realizar um pedido de empréstimo próprio, **então** o sistema bloqueia a operação.

### HU-04: Validar prazo de antecedência da solicitação

**Como** setor de empréstimo,
**quero** exigir que os pedidos sejam feitos com antecedência mínima de 1 hora e máxima de 15 dias,
**para** haver tempo de preparar e testar os aparelhos e evitar reservas de longo prazo.

**Critérios de Aceitação:**

* **Dado** que tento solicitar um equipamento, **quando** o horário de retirada está a menos de 1 hora do momento atual, **então** o sistema rejeita o pedido.
* **Dado** que tento solicitar um equipamento, **quando** o horário de retirada ultrapassa 15 dias a partir do momento do pedido, **então** o sistema rejeita o pedido.
* **Dado** que tento solicitar um equipamento, **quando** o horário de retirada está entre 1 hora e 15 dias a partir do momento do pedido, **então** o sistema aceita o prazo.

### HU-05: Restringir agendamentos ao horário de funcionamento do setor

**Como** setor de empréstimo,
**quero** permitir retiradas e devoluções apenas de segunda a sexta-feira, das 08:00 às 20:00,
**para** adequar os empréstimos ao expediente de atendimento do balcão.

**Critérios de Aceitação:**

* **Dado** que solicito um empréstimo para sábado ou domingo, **quando** envio o pedido, **então** o sistema rejeita a solicitação.
* **Dado** que solicito um empréstimo em dia útil, **quando** o horário de retirada for anterior às 08:00 ou o horário de devolução for posterior às 20:00, **então** o sistema rejeita a solicitação.

### HU-06: Impedir conflito de horário entre empréstimos do mesmo equipamento

**Como** setor de empréstimo,
**quero** impedir que um mesmo equipamento seja reservado por duas pessoas em horários sobrepostos, permitindo reservas imediatamente consecutivas,
**para** evitar conflitos de disponibilidade sem gerar ociosidade desnecessária.

**Critérios de Aceitação:**

* **Dado** que um equipamento já está reservado das 10:00 às 14:00, **quando** outro usuário solicita o mesmo equipamento para um intervalo que se sobrepõe (ex.: 13:00 às 15:00), **então** o sistema rejeita o pedido.
* **Dado** que um equipamento tem devolução agendada para as 14:00, **quando** outro usuário solicita o mesmo equipamento com retirada às 14:00, **então** o sistema permite a reserva.

### HU-07: Limitar quantidade de empréstimos ativos por usuário

**Como** setor de empréstimo,
**quero** limitar cada estudante ou professor a no máximo dois empréstimos ativos simultaneamente (incluindo agendamentos futuros),
**para** evitar o monopólio dos equipamentos do campus.

**Critérios de Aceitação:**

* **Dado** que possuo 2 empréstimos ativos ou agendados futuramente, **quando** tento solicitar um terceiro equipamento, **então** o sistema rejeita a solicitação.
* **Dado** que eu possuía 2 empréstimos ativos e um deles é finalizado pelo término do horário ou cancelado, **quando** solicito um novo empréstimo, **então** o sistema permite a nova reserva.

### HU-08: Cancelar próprio empréstimo (Estudante ou Professor)

**Como** estudante ou professor,
**quero** cancelar meu próprio empréstimo pelo sistema com até 1 hora de antecedência da retirada,
**para** liberar o equipamento caso eu desista de utilizá-lo.

**Critérios de Aceitação:**

* **Dado** que possuo um empréstimo agendado e faltam mais de 1 hora (ou exatamente 1 hora) para a retirada, **quando** cancelo o pedido pelo sistema, **então** o empréstimo é cancelado, a cota do usuário é liberada e nenhum e-mail é enviado.
* **Dado** que possuo um empréstimo agendado e falta menos de 1 hora para a retirada, **quando** tento cancelar pelo sistema, **então** o sistema bloqueia o cancelamento e orienta a procurar um técnico.

### HU-09: Cancelar qualquer empréstimo (Técnico do setor)

**Como** técnico do setor,
**quero** cancelar qualquer empréstimo a qualquer momento,
**para** lidar com imprevistos como defeitos nos equipamentos ou solicitações presenciais de última hora.

**Critérios de Aceitação:**

* **Dado** que sou um técnico autenticado, **quando** cancelo qualquer empréstimo ativo ou agendado (independentemente da antecedência), **então** o sistema registra o cancelamento e libera o equipamento.

### HU-10: Consultar agenda diária dos equipamentos no balcão

**Como** técnico do setor,
**quero** visualizar a agenda do dia de cada equipamento ordenada cronologicamente,
**para** acompanhar as retiradas e devoluções previstas no balcão.

**Critérios de Aceitação:**

* **Dado** que sou um técnico autenticado e acesso a agenda do dia de um equipamento, **quando** visualizo a listagem, **então** o sistema exibe os empréstimos daquele dia ordenados pelo horário.

### HU-11: Consultar próprios empréstimos (Estudante ou Professor)

**Como** estudante ou professor,
**quero** visualizar apenas os meus próprios empréstimos,
**para** acompanhar minhas reservas sem expor os dados de outros usuários.

**Critérios de Aceitação:**

* **Dado** que sou um estudante ou professor autenticado, **quando** consulto o histórico ou lista de empréstimos, **então** o sistema exibe exclusivamente as reservas vinculadas ao meu usuário.

---

## (2) Requisitos Não Funcionais

* **RNF-01 (Desempenho):** A consulta de disponibilidade de equipamentos deve responder em no máximo 2 segundos, garantindo agilidade no atendimento durante os horários de pico (troca de aula).
* **RNF-02 (Segurança e Privacidade):** O sistema deve restringir a visibilidade dos dados dos solicitantes: apenas técnicos do setor podem visualizar quem reservou cada equipamento; estudantes e professores têm acesso restrito apenas aos seus próprios registros.
* **RNF-03 (Armazenamento e Retenção de Dados):** O histórico de empréstimos deve ser armazenado por um período mínimo de 2 anos para fins de controle patrimonial.
* **RNF-04 (Notificações Externas / Comunicação):** Sempre que um empréstimo for cancelado por um técnico, o sistema deve disparar automaticamente uma notificação por e-mail ao solicitante (não devendo enviar e-mail quando o cancelamento for realizado pelo próprio solicitante).

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Punição por atraso na devolução:** Qual será o critério e o tipo de punição aplicados a quem atrasar a devolução (ex.: bloqueio temporário por dias, advertência, bloqueio até a devolução)? Existe alguma tolerância em minutos?
2. **Renovação de empréstimo:** Como deve funcionar a renovação na hora? Ela respeitará o limite máximo diário (3h para estudantes e 6h para professores), exigirá que não haja reserva seguinte para o equipamento e será feita pelo próprio usuário ou apenas pelo técnico no balcão?
3. **Controle de manutenção e defeitos:** Quando um equipamento voltar com defeito, o técnico marcará o aparelho como indisponível/em manutenção no sistema? O sistema deve cancelar automaticamente os empréstimos futuros daquele aparelho específico (e enviar e-mail) ou permitir realocar outro equipamento equivalente?
4. **Prioridade para TCC e eventos do campus:** Como essa prioridade funciona na prática? Esses usuários têm limites de tempo, antecedência ou quantidade diferenciados, ou podem passar à frente/desmarcar reservas comuns já existentes? Como o sistema validará quem tem direito à prioridade (aprovação prévia do técnico ou cadastro específico)?
5. **Identificação dos equipamentos:** Os empréstimos são escolhidos por *categoria/modelo* (ex.: "qualquer notebook disponível") ou por *patrimônio/unidade específica* (ex.: "Notebook #04")?
6. **Registro de retirada e devolução efetiva:** O técnico precisa registrar no sistema o momento exato em que o usuário retirou e devolveu o aparelho no balcão (check-in/check-out), ou o sistema assume apenas os horários agendados?
7. **Autenticação e perfis:** O acesso ao sistema será integrado ao login institucional do campus (para identificar automaticamente quem é estudante, professor ou técnico) ou haverá cadastro próprio?
