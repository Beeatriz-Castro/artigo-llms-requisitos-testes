## (1) Histórias de Usuário e Critérios de Aceitação

### HU-01: Solicitar empréstimo de equipamento

**Como** estudante ou professor,

**quero** solicitar o empréstimo de um equipamento informando o item, o horário de retirada e o horário de devolução,

**para** reservar o aparelho que preciso utilizar no campus.

* **Critério 1 (Solicitação válida para professor):** **Dado** que sou um professor autenticado, **quando** solicito um notebook, câmera ou projetor para um dia útil (segunda a sexta) entre 08:00 e 20:00, com duração entre 1 e 6 horas, antecedência mínima de 1 hora e máxima de 15 dias, e possuo menos de 2 empréstimos ativos/agendados, **então** o sistema registra o empréstimo com sucesso.
* **Critério 2 (Solicitação válida para estudante):** **Dado** que sou um estudante autenticado, **quando** solicito um notebook ou câmera dentro das regras de horário e antecedência, com duração entre 1 e 3 horas, e possuo menos de 2 empréstimos ativos/agendados, **então** o sistema registra o empréstimo com sucesso.
* **Critério 3 (Restrição de técnico):** **Dado** que sou um técnico do setor, **quando** tento realizar um pedido de empréstimo para mim mesmo, **então** o sistema bloqueia a operação.

### HU-02: Restringir empréstimo de projetor para estudantes

**Como** coordenadora do setor,

**quero** impedir que estudantes solicitem projetores,

**para** garantir que esse equipamento seja destinado exclusivamente aos professores.

* **Critério 1 (Bloqueio de projetor para estudante):** **Dado** que sou um estudante, **quando** tento solicitar o empréstimo de um projetor, **então** o sistema recusa a solicitação.
* **Critério 2 (Liberação de projetor para professor):** **Dado** que sou um professor, **quando** solicito o empréstimo de um projetor respeitando as demais regras, **então** o sistema permite a solicitação.

### HU-03: Validar duração máxima e mínima do empréstimo no mesmo dia

**Como** coordenadora do setor,

**quero** que os empréstimos ocorram no mesmo dia e respeitem os limites de duração por perfil (1h a 3h para estudantes; 1h a 6h para professores),

**para** evitar burocracia com períodos curtos demais e impedir que um equipamento fique retido o dia inteiro.

* **Critério 1 (Duração abaixo do mínimo):** **Dado** que sou estudante ou professor, **quando** solicito um empréstimo com duração inferior a 1 hora, **então** o sistema recusa o pedido.
* **Critério 2 (Duração acima do limite de estudante):** **Dado** que sou estudante, **quando** solicito um empréstimo com duração superior a 3 horas, **então** o sistema recusa o pedido.
* **Critério 3 (Duração acima do limite de professor):** **Dado** que sou professor, **quando** solicito um empréstimo com duração superior a 6 horas, **então** o sistema recusa o pedido.
* **Critério 4 (Devolução em outro dia):** **Dado** que sou estudante ou professor, **quando** informo um horário de devolução para um dia diferente da data de retirada, **então** o sistema recusa o pedido.

### HU-04: Validar antecedência mínima e máxima para reserva

**Como** coordenadora do setor,

**quero** exigir que os pedidos sejam feitos com no mínimo 1 hora e no máximo 15 dias de antecedência,

**para** que a equipe tenha tempo hábil de separar e testar o aparelho e ninguém bloqueie equipamentos pelo semestre inteiro.

* **Critério 1 (Antecedência inferior a 1 hora):** **Dado** que estou solicitando um equipamento, **quando** o horário de retirada escolhido tem menos de 1 hora de diferença em relação ao momento atual do pedido, **então** o sistema recusa a solicitação.
* **Critério 2 (Antecedência superior a 15 dias):** **Dado** que estou solicitando um equipamento, **quando** o horário de retirada ultrapassa 15 dias contados a partir da hora atual do pedido, **então** o sistema recusa a solicitação.

### HU-05: Validar horário e dias de funcionamento do setor

**Como** coordenadora do setor,

**quero** restringir retiradas e devoluções aos dias úteis (segunda a sexta-feira), das 08:00 às 20:00,

**para** assegurar que as movimentações ocorram apenas quando o setor estiver aberto.

* **Critério 1 (Final de semana):** **Dado** que estou solicitando um empréstimo, **quando** a data escolhida cai em um sábado ou domingo, **então** o sistema recusa a solicitação.
* **Critério 2 (Fora do expediente):** **Dado** que estou solicitando um empréstimo em dia útil, **quando** o horário de retirada é anterior às 08:00 ou o horário de devolução é posterior às 20:00, **então** o sistema recusa a solicitação.

### HU-06: Impedir conflito de horários e permitir agendamentos adjacentes

**Como** coordenadora do setor,

**quero** impedir que um mesmo equipamento seja reservado para duas pessoas simultaneamente, mas permitir que um novo empréstimo comece no exato horário em que o anterior termina,

**para** evitar conflitos de uso e otimizar a disponibilidade dos aparelhos.

* **Critério 1 (Conflito de horário):** **Dado** que um equipamento já possui reserva das 10:00 às 14:00, **quando** outra pessoa tenta reservá-lo para um intervalo que sobrepõe esse período (ex.: 13:00 às 15:00), **então** o sistema recusa a reserva.
* **Critério 2 (Horário adjacente/encostado):** **Dado** que um equipamento possui reserva até as 14:00, **quando** outra pessoa solicita o mesmo equipamento com retirada exatamente às 14:00, **então** o sistema permite a reserva.

### HU-07: Limitar quantidade de empréstimos ativos por usuário

**Como** coordenadora do setor,

**quero** limitar cada usuário a no máximo 2 empréstimos ativos ou agendados simultaneamente,

**para** evitar que uma única pessoa monopolize vários equipamentos de uma vez.

* **Critério 1 (Atingimento do limite):** **Dado** que um usuário já possui 2 empréstimos ativos ou agendados para horários futuros, **quando** ele tenta solicitar um terceiro empréstimo, **então** o sistema bloqueia o pedido.
* **Critério 2 (Liberação de cota):** **Dado** que um usuário possuía 2 empréstimos ativos/agendados, **quando** o horário de um deles termina ou um deles é cancelado, **então** o sistema libera a cota permitindo um novo pedido.

### HU-08: Cancelar próprio empréstimo pelo solicitante

**Como** estudante ou professor,

**quero** cancelar meu próprio empréstimo pelo sistema com até 1 hora de antecedência da retirada,

**para** liberar o equipamento caso eu desista de utilizá-lo.

* **Critério 1 (Cancelamento dentro do prazo):** **Dado** que possuo um empréstimo agendado e faltam pelo menos 1 hora para o horário de retirada, **quando** solicito o cancelamento pelo sistema, **então** o sistema cancela o empréstimo, libera o equipamento e não envia e-mail de notificação.
* **Critério 2 (Cancelamento fora do prazo):** **Dado** que faltam menos de 1 hora para o horário de retirada do meu empréstimo, **quando** tento cancelá-lo pelo sistema, **então** o sistema bloqueia o cancelamento e orienta a procurar um técnico.

### HU-09: Cancelar qualquer empréstimo pelo técnico com notificação

**Como** técnico do setor,

**quero** cancelar qualquer empréstimo a qualquer momento, disparando um e-mail automático ao solicitante,

**para** gerenciar imprevistos (como defeito no equipamento ou solicitações de última hora) e manter o usuário informado.

* **Critério 1 (Cancelamento pelo técnico):** **Dado** que sou um técnico autenticado, **quando** cancelo o empréstimo de um usuário a qualquer momento (inclusive com menos de 1 hora de antecedência ou em andamento), **então** o sistema cancela a reserva, libera o horário e envia um e-mail notificando o solicitante.

### HU-10: Consultar agenda diária dos equipamentos no balcão

**Como** técnico do setor,

**quero** visualizar a agenda do dia de cada equipamento ordenada cronologicamente,

**para** acompanhar os horários de saída e devolução previstos no balcão.

* **Critério 1 (Exibição ordenada):** **Dado** que sou um técnico autenticado, **quando** acesso a agenda diária de um equipamento, **então** o sistema exibe todos os empréstimos daquele dia em ordem crescente de horário.

### HU-11: Visualizar histórico e empréstimos conforme perfil de acesso

**Como** usuário do sistema (estudante, professor ou técnico),

**quero** acessar apenas as informações de empréstimo permitidas para o meu perfil,

**para** garantir a privacidade dos dados dos solicitantes.

* **Critério 1 (Visão restrita de estudante/professor):** **Dado** que sou estudante ou professor, **quando** consulto empréstimos no sistema, **então** visualizo apenas os meus próprios empréstimos (ativos e históricos), sem ver dados de outros usuários.
* **Critério 2 (Visão completa do técnico):** **Dado** que sou técnico do setor, **quando** consulto os empréstimos no sistema, **então** visualizo quem reservou ou retirou cada equipamento.

---

## (2) Requisitos Não Funcionais

* **RNF-01 (Desempenho):** A consulta de disponibilidade de equipamentos deve responder em no máximo **2 segundos**, suportando os picos de acesso nos horários de troca de aula.
* **RNF-02 (Privacidade e Controle de Acesso):** O sistema deve restringir o acesso aos dados de identificação dos solicitantes exclusivamente ao perfil de técnico; estudantes e professores só podem visualizar seus próprios registros de empréstimo.
* **RNF-03 (Retenção de Dados / Auditoria):** O histórico completo de empréstimos deve ser armazenado e mantido disponível por no mínimo **2 anos** para fins de controle patrimonial.
* **RNF-04 (Notificação Externa):** O sistema deve integrar-se a um serviço de envio de e-mails para notificar automaticamente o solicitante exclusivamente quando um empréstimo for cancelado por um técnico.

---

## (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Punição por atraso na devolução:** Qual será a regra exata de penalidade quando um usuário atrasar a devolução (ex.: suspensão temporária por dias, bloqueio até a entrega, advertência)? Há alguma tolerância em minutos?
2. **Renovação de empréstimo:** Como deverá funcionar a renovação "na hora"? O próprio usuário poderá solicitar pelo sistema ou apenas o técnico no balcão? A renovação respeitará o limite máximo diário do perfil (3h para aluno / 6h para professor) e exigirá que não haja reserva seguinte para aquele equipamento?
3. **Controle de manutenção e defeitos:** Quando um equipamento voltar com defeito, o técnico marcará o aparelho como "indisponível/em manutenção" no sistema? Se houver reservas futuras já agendadas para aquele equipamento específico, o sistema deve cancelá-las automaticamente (enviando e-mail) ou permitir que o técnico remaneje para outro aparelho equivalente?
4. **Prioridade para TCC e eventos do campus:** Como essa prioridade funciona na prática? Esses usuários têm limite maior de equipamentos/horas, antecedência diferente, ou podem furar/sobrescrever uma reserva comum já existente? Como o sistema validará quem está apresentando TCC ou organizando evento (comprovação pelo técnico ou cadastro prévio)?
5. **Identificação e cadastro dos equipamentos:** Os equipamentos serão reservados por categoria (ex.: "qualquer notebook disponível") ou por unidade específica com número de tombamento/patrimônio (ex.: "Notebook #04")?
6. **Registro de retirada e devolução efetiva:** Além da reserva no sistema, o técnico precisará registrar no balcão o momento exato em que o equipamento foi fisicamente retirado e devolvido (check-in / check-out) para contabilizar atrasos e liberar o equipamento antes do fim do horário previsto caso devolvido antecipadamente?
7. **Autenticação e cadastro de usuários:** Como será o acesso ao sistema? Haverá integração com o login institucional do campus (SIGAA/LDAP) para identificar automaticamente quem é estudante, professor e técnico, ou será um cadastro próprio?
