## 1. Histórias de Usuário e Critérios de Aceitação

**HU-01 — Solicitar empréstimo de equipamento**
Como estudante ou professor, quero selecionar um equipamento (notebook, câmera ou projetor), a data e os horários de retirada e devolução, para registrar meu pedido de empréstimo no sistema.

* **Dado** que sou um estudante ou professor autenticado e o equipamento está disponível no período desejado, **quando** preencho os dados de equipamento, data, horário de retirada e horário de devolução e confirmo o pedido, **então** o sistema registra o empréstimo.
* **Dado** que sou um técnico do setor, **quando** tento realizar um pedido de empréstimo para mim mesmo, **então** o sistema bloqueia a operação.

**HU-02 — Restringir acesso a projetores por perfil**
Como coordenadora do setor, quero que apenas professores possam solicitar o empréstimo de projetores, para impedir que estudantes reservem esse tipo de equipamento.

* **Dado** que estou autenticado com o perfil de estudante, **quando** tento solicitar o empréstimo de um projetor, **então** o sistema recusa o pedido.
* **Dado** que estou autenticado com o perfil de estudante, **quando** solicito o empréstimo de um notebook ou de uma câmera respeitando as demais regras, **então** o sistema permite o registro do pedido.
* **Dado** que estou autenticado com o perfil de professor, **quando** solicito o empréstimo de um projetor, notebook ou câmera respeitando as demais regras, **então** o sistema permite o registro do pedido.

**HU-03 — Validar duração mínima e máxima do empréstimo por perfil**
Como coordenadora do setor, quero que o empréstimo ocorra no mesmo dia com duração mínima de 1 hora e máxima de 3 horas para estudantes ou 6 horas para professores, para evitar burocracia desnecessária e impedir que um equipamento fique retido o dia inteiro.

* **Dado** que solicito um empréstimo com duração inferior a 1 hora ou com retirada e devolução em datas diferentes, **quando** submeto o pedido, **então** o sistema rejeita a solicitação.
* **Dado** que sou estudante e solicito um empréstimo com duração entre 1 hora e 3 horas no mesmo dia, **quando** submeto o pedido, **então** o sistema aceita a duração.
* **Dado** que sou estudante e solicito um empréstimo com duração superior a 3 horas, **quando** submeto o pedido, **então** o sistema rejeita a solicitação.
* **Dado** que sou professor e solicito um empréstimo com duração entre 1 hora e 6 horas no mesmo dia, **quando** submeto o pedido, **então** o sistema aceita a duração.
* **Dado** que sou professor e solicito um empréstimo com duração superior a 6 horas, **quando** submeto o pedido, **então** o sistema rejeita a solicitação.

**HU-04 — Validar antecedência mínima e máxima para reserva**
Como coordenadora do setor, quero que os pedidos sejam feitos com no mínimo 1 hora e no máximo 15 dias de antecedência em relação ao horário do pedido, para que a equipe tenha tempo de preparar o aparelho e ninguém reserve equipamentos para o semestre inteiro.

* **Dado** que faltam menos de 1 hora para o horário de retirada pretendido, **quando** tento registrar o pedido de empréstimo, **então** o sistema recusa a solicitação.
* **Dado** que o horário de retirada pretendido ultrapassa 15 dias contados a partir do momento do pedido, **quando** tento registrar o empréstimo, **então** o sistema recusa a solicitação.
* **Dado** que o horário de retirada está entre 1 hora e 15 dias a partir do momento do pedido, **quando** submeto a solicitação, **então** o sistema aceita o prazo de antecedência.

**HU-05 — Restringir retirada e devolução ao horário de funcionamento do setor**
Como coordenadora do setor, quero que as retiradas e devoluções ocorram apenas de segunda a sexta-feira, das 08h00 às 20h00, para que os atendimentos respeitem o expediente do setor.

* **Dado** que a data escolhida cai em um sábado ou domingo, **quando** tento solicitar um empréstimo, **então** o sistema recusa o pedido.
* **Dado** que o horário de retirada é anterior às 08h00 ou o horário de devolução é posterior às 20h00 em um dia útil, **quando** tento solicitar um empréstimo, **então** o sistema recusa o pedido.
* **Dado** que o pedido é para segunda a sexta-feira com retirada a partir das 08h00 e devolução até as 20h00, **quando** submeto o pedido, **então** o sistema valida o horário.

**HU-06 — Impedir conflito de horário para o mesmo equipamento**
Como coordenadora do setor, quero impedir que o mesmo equipamento seja emprestado a duas pessoas em horários sobrepostos, permitindo reservas consecutivas no mesmo horário de devolução e retirada, para evitar conflitos de uso.

* **Dado** que um equipamento já possui um empréstimo ativo das 10h00 às 14h00, **quando** outro usuário tenta reservar o mesmo equipamento entre 12h00 e 15h00, **então** o sistema bloqueia o pedido por conflito de horário.
* **Dado** que um equipamento já possui um empréstimo ativo das 10h00 às 14h00, **quando** outro usuário solicita o mesmo equipamento das 14h00 às 16h00, **então** o sistema permite o empréstimo sem considerar conflito.

**HU-07 — Limitar quantidade de empréstimos ativos por usuário**
Como coordenadora do setor, quero limitar cada solicitante a no máximo 2 empréstimos ativos simultaneamente (incluindo agendamentos futuros), para evitar o acúmulo de equipamentos por uma mesma pessoa.

* **Dado** que já possuo 2 empréstimos ativos ou agendados para o futuro, **quando** tento solicitar um terceiro empréstimo, **então** o sistema recusa o novo pedido.
* **Dado** que possuía 2 empréstimos ativos e um deles é finalizado ou cancelado, **quando** solicito um novo empréstimo, **então** o sistema libera a cota e permite o registro.

**HU-08 — Cancelar o próprio empréstimo**
Como estudante ou professor, quero cancelar um empréstimo que solicitei com até 1 hora de antecedência da retirada, para liberar o equipamento quando eu desistir do uso.

* **Dado** que sou o solicitante do empréstimo e falta pelo menos 1 hora para o horário de retirada, **quando** cancelo o pedido pelo sistema, **então** o empréstimo é cancelado, o equipamento volta a ficar disponível e nenhum e-mail é enviado.
* **Dado** que sou o solicitante do empréstimo e falta menos de 1 hora para o horário de retirada, **quando** tento cancelar o pedido pelo sistema, **então** o sistema impede o cancelamento e orienta a procurar um técnico.

**HU-09 — Cancelar empréstimo como técnico e notificar solicitante**
Como técnico do setor, quero cancelar qualquer empréstimo a qualquer momento e disparar um e-mail automático ao solicitante, para lidar com imprevistos como defeitos no equipamento e avisar o usuário.

* **Dado** que estou autenticado como técnico, **quando** cancelo um empréstimo (independentemente de quanto tempo falta para a retirada), **então** o sistema registra o cancelamento e envia um e-mail notificando o solicitante.

**HU-10 — Consultar agenda diária por equipamento**
Como técnico do setor, quero visualizar a agenda do dia de cada equipamento ordenada cronologicamente pelos horários, para organizar as retiradas e devoluções no balcão.

* **Dado** que estou autenticado como técnico, **quando** acesso a agenda diária de um equipamento, **então** o sistema exibe os empréstimos daquele dia ordenados pelo horário.

**HU-11 — Consultar os próprios empréstimos**
Como estudante ou professor, quero visualizar apenas os meus próprios empréstimos (ativos, futuros e passados), para acompanhar minhas reservas sem acessar dados de terceiros.

* **Dado** que estou autenticado como estudante ou professor, **quando** consulto a listagem de empréstimos, **então** o sistema exibe somente os registros vinculados ao meu usuário, ocultando quem reservou os demais equipamentos.

---

## 2. Requisitos Não Funcionais

* **RNF-01 (Desempenho):** A consulta de disponibilidade de equipamentos deve responder em no máximo 2 segundos, mesmo em horários de pico (como troca de aulas).
* **RNF-02 (Privacidade e Controle de Acesso):** Apenas usuários com perfil de técnico podem visualizar a identificação de quem solicitou cada empréstimo; estudantes e professores têm acesso restrito apenas aos dados dos seus próprios empréstimos.
* **RNF-03 (Retenção de Dados / Auditoria):** O histórico de empréstimos deve ser armazenado no sistema por no mínimo 2 anos para fins de controle patrimonial.
* **RNF-04 (Comunicação / Integração):** O sistema deve ser capaz de enviar notificações por e-mail automaticamente quando um técnico realizar o cancelamento de um empréstimo.

---

## 3. Dúvidas para a Próxima Reunião com a Cliente

1. **Punição por atraso na devolução:** Qual será o critério para caracterizar atraso (há tolerância em minutos?) e qual será a punição aplicada (bloqueio temporário de novos pedidos por dias/semanas, advertência, etc.)?
2. **Renovação de empréstimo:** Como funcionará a renovação "na hora"? O próprio usuário poderá renovar pelo sistema ou apenas o técnico no balcão? A renovação respeitará o teto máximo de horas (3h para aluno / 6h para professor) e só será permitida se não houver outra reserva encostada?
3. **Controle de manutenção e defeitos:** Quando um equipamento voltar com defeito, o técnico poderá marcá-lo como "em manutenção" para bloqueá-lo automaticamente para novos pedidos? O sistema deverá cancelar automaticamente os agendamentos futuros daquele equipamento defeituoso ou apenas alertar o técnico para realocar/cancelar manualmente?
4. **Prioridade para TCC e eventos do campus:** Como essa prioridade funciona na prática? Esses usuários têm limite maior de equipamentos/horas, antecedência maior que 15 dias, ou podem furar fila/sobrescrever reservas comuns? Quem valida se o pedido realmente é para TCC ou evento (o técnico aprova ou há um campo/perfil específico)?
5. **Identificação e cadastro dos equipamentos:** Os equipamentos serão controlados apenas por categoria (ex.: "um notebook qualquer") ou individualmente por código de patrimônio/tombamento (ex.: "Notebook #04")?
6. **Autenticação e perfis:** O acesso ao sistema será integrado ao login institucional do campus (SIGAA/LDAP) ou terá cadastro próprio? Existe algum usuário que acumule os papéis de estudante e técnico (ex.: bolsista do setor) e precise de regras específicas?
7. **Registro de retirada e devolução efetiva:** O técnico precisará registrar no sistema o momento exato em que o usuário retirou e devolveu o aparelho no balcão (check-in/check-out), ou o status muda apenas com base no horário agendado?
