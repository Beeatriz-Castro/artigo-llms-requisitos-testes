## 1. Histórias de Usuário

### HU-01: Realizar reserva de refeição

**Como** estudante ou servidor,

**quero** reservar uma refeição informando o dia, o turno (almoço ou jantar) e a opção de prato (tradicional ou vegetariano),

**para** garantir minha alimentação no RU e evitar filas ou falta de comida.

* **Critério de Aceitação 1 (Antecedência máxima):**
**Dado** que desejo fazer uma reserva,
**quando** eu selecionar uma data até 7 dias corridos à frente da data atual,
**então** o sistema deve permitir o prosseguimento da reserva.
* **Critério de Aceitação 2 (Antecedência excedida):**
**Dado** que desejo fazer uma reserva,
**quando** eu tentar selecionar uma data superior a 7 dias à frente,
**então** o sistema deve bloquear a seleção.
* **Critério de Aceitação 3 (Horário limite para almoço):**
**Dado** que desejo reservar o almoço para o dia atual,
**quando** eu confirmar a reserva até as 09h00,
**então** o sistema deve registrar a reserva com sucesso (caso seja após as 09h00, deve recusar).
* **Critério de Aceitação 4 (Horário limite para jantar):**
**Dado** que desejo reservar o jantar para o dia atual,
**quando** eu confirmar a reserva até as 15h00,
**então** o sistema deve registrar a reserva com sucesso (caso seja após as 15h00, deve recusar).
* **Critério de Aceitação 5 (Disponibilidade de vagas):**
**Dado** que todas as vagas definidas para uma refeição específica já foram preenchidas,
**quando** eu tentar realizar uma reserva para essa refeição,
**então** o sistema deve impedir a reserva e informar que não há mais vagas.

---

### HU-02: Restringir dias e turnos por perfil de usuário

**Como** administrador do RU,

**quero** que o sistema aplique as regras de funcionamento e subsídio conforme o perfil do usuário (estudante ou servidor),

**para** garantir que apenas os públicos autorizados reservem cada refeição.

* **Critério de Aceitação 1 (Dias e horários de funcionamento):**
**Dado** que o calendário de reservas está aberto,
**quando** um usuário visualizar as opções,
**então** o almoço deve estar disponível de segunda a sábado (servido das 11h00 às 14h00), o jantar de segunda a sexta (servido das 17h00 às 19h00) e os domingos devem estar fechados para todos.
* **Critério de Aceitação 2 (Restrição de turno para servidores):**
**Dado** que estou logado com perfil de servidor (professor ou técnico),
**quando** eu tentar reservar o jantar,
**então** o sistema deve bloquear a ação, permitindo apenas reservas para o almoço.
* **Critério de Aceitação 3 (Restrição de sábado para servidores):**
**Dado** que estou logado com perfil de servidor,
**quando** eu tentar reservar o almoço de sábado,
**então** o sistema deve bloquear a ação, pois o sábado é exclusivo para estudantes.

---

### HU-03: Limitar quantidade de reservas por usuário

**Como** administrador do RU,

**quero** limitar o número de reservas simultâneas e por turno de cada usuário,

**para** evitar reservas duplicadas para terceiros e o bloqueio indevido de vagas da semana.

* **Critério de Aceitação 1 (Uma reserva por turno):**
**Dado** que já possuo uma reserva ativa para o almoço de um determinado dia,
**quando** eu tentar fazer outra reserva para o mesmo almoço,
**então** o sistema deve impedir a duplicidade (mas deve permitir que eu reserve o jantar do mesmo dia).
* **Critério de Aceitação 2 (Limite máximo de 4 reservas futuras):**
**Dado** que já possuo 4 reservas futuras ativas no sistema,
**quando** eu tentar realizar uma 5ª reserva,
**então** o sistema deve bloquear a operação.
* **Critério de Aceitação 3 (Liberação de cota):**
**Dado** que atingi o limite de 4 reservas ativas,
**quando** uma dessas refeições atingir o horário de início do atendimento (11h00 para almoço ou 17h00 para jantar) ou for cancelada por mim,
**então** o sistema deve liberar uma vaga na minha cota para novas reservas.

---

### HU-04: Cancelar própria reserva

**Como** estudante ou servidor,

**quero** cancelar uma reserva que realizei anteriormente,

**para** liberar minha vaga na cota pessoal e permitir que outra pessoa utilize o espaço no RU.

* **Critério de Aceitação 1 (Prazo de cancelamento do almoço):**
**Dado** que possuo uma reserva para o almoço,
**quando** eu solicitar o cancelamento até as 09h00 do dia da refeição,
**então** o sistema deve cancelar a reserva e liberar a vaga (após as 09h00, o cancelamento deve ser bloqueado).
* **Critério de Aceitação 2 (Prazo de cancelamento do jantar):**
**Dado** que possuo uma reserva para o jantar,
**quando** eu solicitar o cancelamento até as 15h00 do dia da refeição,
**então** o sistema deve cancelar a reserva e liberar a vaga (após as 15h00, o cancelamento deve ser bloqueado).

---

### HU-05: Receber comprovante de reserva por e-mail

**Como** estudante ou servidor,

**quero** receber uma confirmação no meu e-mail logo após concluir uma reserva,

**para** ter o registro comprovando o dia, o turno e o prato escolhidos.

* **Critério de Aceitação 1 (Envio de confirmação):**
**Dado** que concluí uma reserva com sucesso no sistema,
**quando** o registro for salvo,
**então** o sistema deve disparar um e-mail para o meu endereço cadastrado contendo o dia, a refeição (almoço/jantar) e o tipo de prato (tradicional/vegetariano).

---

### HU-06: Consultar próprias reservas

**Como** estudante ou servidor,

**quero** visualizar a lista das minhas próprias reservas,

**para** acompanhar os dias, horários e pratos que agendei.

* **Critério de Aceitação 1 (Visualização restrita):**
**Dado** que estou autenticado como estudante ou servidor,
**quando** eu acessar a área de minhas reservas,
**então** o sistema deve exibir apenas os meus agendamentos, sem mostrar dados ou listas de outros usuários.

---

### HU-07: Definir limite de vagas por refeição

**Como** administrador do RU,

**quero** configurar a quantidade máxima de vagas disponíveis para cada refeição,

**para** adequar o atendimento à capacidade da equipe e ao estoque disponível na cozinha.

* **Critério de Aceitação 1 (Configuração de capacidade):**
**Dado** que estou autenticado como administrador,
**quando** eu definir ou alterar o número de vagas de uma refeição específica,
**então** o sistema deve atualizar o limite e encerrar automaticamente novas reservas assim que esse total for atingido.

---

### HU-08: Consultar quantitativo de pratos para a cozinha

**Como** administrador do RU,

**quero** visualizar o total de pratos tradicionais e vegetarianos reservados por dia e por refeição,

**para** orientar a produção da cozinha e evitar desperdício ou falta de comida.

* **Critério de Aceitação 1 (Consolidado por tipo de prato):**
**Dado** que existem reservas registradas para um dia e turno,
**quando** eu acessar o painel administrativo de acompanhamento,
**então** o sistema deve exibir o somatório exato de pratos tradicionais e de pratos vegetarianos daquela refeição.

---

### HU-09: Consultar lista nominal de reservantes

**Como** administrador do RU,

**quero** visualizar a lista com o nome das pessoas que reservaram cada refeição,

**para** acompanhar quem está agendado para o atendimento.

* **Critério de Aceitação 1 (Acesso exclusivo à lista nominal):**
**Dado** que estou autenticado com perfil de administração,
**quando** eu consultar os detalhes de uma refeição,
**então** o sistema deve exibir a lista nominal dos usuários que fizeram reserva (essa visualização não pode estar acessível a estudantes ou servidores).

---

### HU-10: Cancelar refeição em caso de imprevisto

**Como** administrador do RU,

**quero** poder cancelar uma refeição ou suas reservas a qualquer momento, inclusive em cima da hora,

**para** gerenciar emergências operacionais como falta de gás.

* **Critério de Aceitação 1 (Cancelamento irrestrito pela administração):**
**Dado** que estou autenticado como administrador,
**quando** eu acionar o cancelamento de uma refeição (mesmo após as 09h00 ou 15h00),
**então** o sistema deve cancelar o evento/reservas sem restrição de horário limite.

---

## 2. Requisitos Não Funcionais

* **RNF-01 (Desempenho e Concorrência):** O sistema deve suportar pelo menos 1.000 usuários simultâneos sem apresentar queda ou indisponibilidade, especialmente nos horários de pico próximos às 09h00.
* **RNF-02 (Privacidade e Controle de Acesso):** A lista nominal de pessoas que realizaram reservas deve ser restrita exclusivamente ao perfil de administração; estudantes e servidores devem ter acesso apenas às suas próprias reservas. Além disso, o perfil de administração não deve ter permissão para realizar reservas de refeição.
* **RNF-03 (Acessibilidade e Compatibilidade Mobile):** O sistema deve funcionar em dispositivos móveis e ser totalmente compatível com leitores de tela para atender estudantes cegos.
* **RNF-04 (Confiabilidade de Notificação):** O sistema deve garantir o envio automático de e-mails de confirmação no momento em que cada reserva for efetivada.

---

## 3. Dúvidas para a Próxima Reunião

1. **Prioridade da Assistência Estudantil:** Como exatamente funcionará a prioridade para alunos da assistência estudantil? Eles terão uma cota exclusiva de vagas reservadas, poderão reservar com maior antecedência que os 7 dias, terão janela de horário antecipada ou furam fila em caso de lotação?
2. **Penalidade por Não Comparecimento (No-show):** Qual será a consequência aplicada a quem reserva e não comparece (ex.: bloqueio temporário de novas reservas por X dias, advertência, limite reduzido)? Quem e como será feito o controle de presença na entrada do RU para registrar que o usuário compareceu?
3. **Restrições Alimentares e Alergias:** Como o sistema deve tratar restrições alimentares e alergias? Haverá um campo no cadastro do usuário, uma observação livre na reserva, uma terceira opção de prato ou apenas um alerta para a cozinha preparar algo separado?
4. **Feriados e Semanas de Evento:** Quando o funcionamento mudar em feriados ou semanas de evento, a própria administração precisa cadastrar essas exceções/bloqueios de calendário no sistema, ou apenas o aviso externo continuará sendo usado?
5. **Comunicação de Cancelamento Emergencial:** Quando a administração cancelar uma refeição em cima da hora (ex.: falta de gás), o aviso será feito apenas manualmente no Instagram do RU (como hoje) ou o sistema também deve disparar um e-mail automático para todos os usuários que tinham reserva naquela refeição?
6. **Cadastro e Autenticação:** Como os usuários (estudantes, servidores e administração) acessarão o sistema? Haverá integração com o sistema acadêmico/institucional da universidade (para validar automaticamente quem é estudante, servidor ou beneficiário da assistência estudantil) ou haverá cadastro próprio?
7. **Listagem para a Cozinha e Portaria:** Além da quantidade total de pratos tradicionais e vegetarianos, a cozinha ou a recepção do RU precisa exportar ou imprimir alguma lista de controle (ou fazer check-in na entrada) durante o horário de atendimento?
