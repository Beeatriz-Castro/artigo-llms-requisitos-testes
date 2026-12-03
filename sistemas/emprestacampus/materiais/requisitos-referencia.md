# Requisitos de Referência — EmprestaCampus

## Histórias de Usuário

### HU01 — Solicitar empréstimo de equipamento (RF01)
**Como** estudante ou professor,  
**quero** solicitar o empréstimo de um equipamento informando o equipamento, o horário de retirada e o horário de devolução,  
**para** utilizar o recurso do campus nas minhas atividades acadêmicas.

**Critérios de aceitação:**
- **Dado** um estudante ou professor cadastrado e um equipamento disponível, **quando** solicita um empréstimo informando equipamento, horário de início e horário de fim dentro das regras do sistema, **então** o empréstimo é registrado como ativo.
- **Dado** um técnico do setor, **quando** tenta solicitar um empréstimo para si, **então** a operação é recusada.

---

### HU02 — Validar duração do empréstimo (RF02)
**Como** coordenadora do setor de empréstimos,  
**quero** que cada empréstimo dure no mínimo 1 hora e no máximo 6 horas no mesmo dia,  
**para** evitar solicitações curtas demais ou que travem o equipamento o dia inteiro.

**Critérios de aceitação:**
- **Dado** um pedido de empréstimo com duração exata de 1 hora no mesmo dia, **quando** a solicitação é enviada, **então** é aceita.
- **Dado** um pedido com duração inferior a 1 hora (ex.: 59 minutos) ou com horário de fim igual ou anterior ao início, **quando** a solicitação é enviada, **então** é recusada.
- **Dado** um pedido de professor com duração exata de 6 horas no mesmo dia, **quando** a solicitação é enviada, **então** é aceita.
- **Dado** um pedido com duração superior a 6 horas (ex.: 6 horas e 1 minuto) ou que termine em outro dia, **quando** a solicitação é enviada, **então** é recusada.

---

### HU03 — Aplicar restrições para estudantes (RF03)
**Como** coordenadora do setor de empréstimos,  
**quero** restringir estudantes a notebooks e câmeras com duração máxima de 3 horas,  
**para** garantir que projetores fiquem disponíveis para professores e aumentar a rotatividade dos demais equipamentos.

**Critérios de aceitação:**
- **Dado** um estudante, **quando** tenta solicitar um projetor, **então** a solicitação é recusada.
- **Dado** um professor, **quando** solicita um projetor dentro das demais regras, **então** a solicitação é aceita.
- **Dado** um estudante solicitando um notebook ou uma câmera por até 3 horas exatas, **quando** envia o pedido, **então** é aceito.
- **Dado** um estudante solicitando um notebook ou uma câmera por mais de 3 horas (ex.: 3 horas e 1 minuto), **quando** envia o pedido, **então** é recusado.

---

### HU04 — Controlar antecedência da solicitação (RF04)
**Como** coordenadora do setor de empréstimos,  
**quero** exigir pelo menos 1 hora e no máximo 15 dias de antecedência para solicitar um empréstimo,  
**para** que a equipe tenha tempo de preparar o aparelho e ninguém reserve equipamentos para o semestre inteiro.

**Critérios de aceitação:**
- **Dado** um pedido com início exatamente 1 hora após o momento atual, **quando** é enviado, **então** é aceito.
- **Dado** um pedido com início a menos de 1 hora do momento atual (ex.: 59 minutos) ou no passado, **quando** é enviado, **então** é recusado.
- **Dado** um pedido com início exatamente 15 dias após o momento atual, **quando** é enviado, **então** é aceito.
- **Dado** um pedido com início a mais de 15 dias do momento atual, **quando** é enviado, **então** é recusado.

---

### HU05 — Respeitar horário de funcionamento do setor (RF05)
**Como** coordenadora do setor de empréstimos,  
**quero** que retiradas e devoluções ocorram apenas de segunda a sexta-feira, das 8h às 20h,  
**para** que todos os empréstimos aconteçam dentro do expediente do setor.

**Critérios de aceitação:**
- **Dado** um pedido de segunda a sexta-feira que comece às 8h ou depois e termine até às 20h, **quando** é enviado, **então** é aceito.
- **Dado** um pedido que comece antes das 8h (ex.: 7h30) ou termine depois das 20h (ex.: 20h30), **quando** é enviado, **então** é recusado.
- **Dado** um pedido para sábado ou domingo, em qualquer horário, **quando** é enviado, **então** é recusado.

---

### HU06 — Impedir conflito de horários no mesmo equipamento (RF06)
**Como** usuário do sistema,  
**quero** que o sistema impeça empréstimos sobrepostos para o mesmo equipamento, permitindo horários encostados,  
**para** garantir que o aparelho esteja disponível na hora da retirada.

**Critérios de aceitação:**
- **Dado** um equipamento com empréstimo ativo das 10h às 14h, **quando** outra pessoa tenta solicitar o mesmo equipamento com qualquer sobreposição (ex.: 13h às 15h), **então** a solicitação é recusada.
- **Dado** um equipamento com empréstimo ativo das 10h às 14h, **quando** outra pessoa solicita o mesmo equipamento das 14h às 16h (horário encostado), **então** a solicitação é aceita.
- **Dado** um equipamento cujo empréstimo anterior foi cancelado, **quando** outra pessoa solicita o mesmo horário, **então** a solicitação é aceita.
- **Dado** um empréstimo ativo no equipamento A das 10h às 14h, **quando** outra pessoa solicita o equipamento B no mesmo horário, **então** a solicitação é aceita.

---

### HU07 — Limitar empréstimos ativos por pessoa (RF07)
**Como** coordenadora do setor de empréstimos,  
**quero** limitar cada pessoa a no máximo 2 empréstimos ativos simultaneamente,  
**para** evitar que um único usuário acumule vários equipamentos.

**Critérios de aceitação:**
- **Dado** um usuário com 2 empréstimos ativos (em andamento ou futuros), **quando** tenta solicitar um terceiro empréstimo, **então** a solicitação é recusada.
- **Dado** um usuário com 2 empréstimos ativos, **quando** um deles é cancelado ou chega ao horário de fim, **então** o usuário pode solicitar um novo empréstimo.

---

### HU08 — Cancelar empréstimo (RF08)
**Como** solicitante ou técnico do setor,  
**quero** poder cancelar empréstimos conforme as regras de perfil e prazo,  
**para** liberar equipamentos que não serão mais utilizados ou tratar imprevistos.

**Critérios de aceitação:**
- **Dado** o solicitante de um empréstimo ativo, **quando** solicita o cancelamento com pelo menos 1 hora de antecedência em relação ao início, **então** o empréstimo é cancelado.
- **Dado** o solicitante de um empréstimo ativo, **quando** tenta cancelar com menos de 1 hora de antecedência (ex.: 59 minutos), **então** o cancelamento é recusado.
- **Dado** um usuário que não é o solicitante e não é técnico, **quando** tenta cancelar o empréstimo de outra pessoa, **então** o cancelamento é recusado.
- **Dado** um técnico do setor, **quando** cancela qualquer empréstimo ativo, mesmo com menos de 1 hora de antecedência ou após o início, **então** o cancelamento é aceito.

---

### HU09 — Notificar solicitante quando o técnico cancelar (RF09)
**Como** solicitante de um empréstimo,  
**quero** receber um aviso por e-mail quando um técnico cancelar o meu empréstimo,  
**para** ficar ciente de que o equipamento não estará mais disponível.

**Critérios de aceitação:**
- **Dado** um empréstimo ativo, **quando** um técnico realiza o cancelamento, **então** o sistema envia uma notificação por e-mail ao solicitante.
- **Dado** um empréstimo ativo, **quando** o próprio solicitante realiza o cancelamento, **então** nenhuma notificação é enviada.

---

### HU10 — Consultar agenda do dia de um equipamento (RF10)
**Como** técnico do setor,  
**quero** visualizar a agenda do dia de cada equipamento em ordem de horário de início, sem os cancelados,  
**para** acompanhar o que será retirado ao longo do dia.

**Critérios de aceitação:**
- **Dado** um equipamento com empréstimos ativos e cancelados em um dia, **quando** a agenda daquele equipamento e dia é consultada, **então** o sistema retorna apenas os empréstimos ativos daquele dia, ordenados pelo horário de início.
- **Dado** um equipamento sem empréstimos ativos naquele dia, **quando** a agenda é consultada, **então** o sistema retorna uma lista vazia.

---

## Requisitos Não Funcionais

- **RNF01 (Desempenho):** A consulta de disponibilidade de equipamentos deve responder em no máximo 2 segundos.
- **RNF02 (Privacidade e Controle de Acesso):** Apenas técnicos do setor podem visualizar o histórico de empréstimos de outros usuários; estudantes e professores podem visualizar apenas os próprios empréstimos.
- **RNF03 (Retenção de Dados):** O histórico de empréstimos deve ser mantido por pelo menos 2 anos para fins de controle patrimonial.

---

## Dúvidas em Aberto (Fora de Escopo Atual)

- **Atraso na devolução:** Qual punição deve ser aplicada (bloqueio, multa, advertência) e a partir de quanto tempo de atraso?
- **Renovação:** A renovação será feita pelo sistema? Quantas vezes e por quanto tempo? O que ocorre se houver outro empréstimo agendado em seguida?
- **Equipamento com defeito:** Como registrar o defeito, se o equipamento deve ser bloqueado automaticamente e quem pode liberá-lo novamente?
- **Prioridade para TCC e eventos:** Como funciona essa prioridade na prática (fila, cancelamento de pedidos comuns) e como o sistema valida que o pedido é de TCC ou evento?