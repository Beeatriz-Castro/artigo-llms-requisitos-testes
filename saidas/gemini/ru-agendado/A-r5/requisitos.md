## 1. Histórias de Usuário

**HU01 — Realizar reserva de refeição**
Como usuário (estudante ou servidor), quero reservar uma refeição escolhendo o dia, o turno (almoço ou jantar) e o tipo de prato (tradicional ou vegetariano), para garantir minha alimentação no RU.

* **Critérios de aceitação:**
* **Dado** que sou um estudante, **quando** tento reservar o almoço de segunda a sábado ou o jantar de segunda a sexta dentro do prazo permitido e havendo vagas, **então** o sistema registra a reserva com o prato escolhido (tradicional ou vegetariano).
* **Dado** que sou um servidor (professor ou técnico), **quando** tento reservar o almoço de segunda a sexta dentro do prazo permitido e havendo vagas, **então** o sistema registra a reserva.
* **Dado** que sou um servidor (professor ou técnico), **quando** tento reservar o jantar ou qualquer refeição no sábado, **então** o sistema bloqueia a operação.
* **Dado** que o dia selecionado é domingo, **quando** qualquer usuário tenta fazer uma reserva, **então** o sistema não permite o agendamento.
* **Dado** que sou da administração do RU, **quando** acesso o sistema, **então** não tenho opção de realizar reservas pessoais.



**HU02 — Validar prazos de antecedência e limite de horário para reserva**
Como administração do RU, quero que o sistema respeite a janela máxima de antecedência e os horários-limite de fechamento da cozinha, para que o planejamento de produção não seja prejudicado.

* **Critérios de aceitação:**
* **Dado** que um usuário deseja reservar uma refeição, **quando** seleciona uma data superior a 7 dias corridos a partir da data atual, **então** o sistema impede a reserva.
* **Dado** que um usuário deseja reservar o almoço do dia atual, **quando** tenta confirmar após as 09:00, **então** o sistema bloqueia a reserva.
* **Dado** que um usuário deseja reservar o jantar do dia atual, **quando** tenta confirmar após as 15:00, **então** o sistema bloqueia a reserva.



**HU03 — Impedir reservas duplicadas no mesmo turno**
Como administração do RU, quero que cada usuário possa fazer apenas uma reserva por refeição em cada dia, para evitar que pessoas reservem vagas extras para terceiros.

* **Critérios de aceitação:**
* **Dado** que já possuo uma reserva ativa para o almoço de um determinado dia, **quando** tento reservar outro almoço para o mesmo dia, **então** o sistema rejeita a nova reserva.
* **Dado** que já possuo uma reserva ativa para o almoço de um determinado dia, **quando** tento reservar o jantar para o mesmo dia, **então** o sistema permite a reserva.



**HU04 — Limitar o total de reservas futuras simultâneas por usuário**
Como administração do RU, quero limitar o número de reservas ativas futuras por pessoa, para evitar agendamentos em excesso seguidos de ausências.

* **Critérios de aceitação:**
* **Dado** que já possuo 4 reservas futuras ativas, **quando** tento realizar uma quinta reserva, **então** o sistema bloqueia o agendamento.
* **Dado** que possuo 4 reservas ativas e o horário de início de uma delas chega (11:00 para almoço ou 17:00 para jantar), **quando** tento fazer uma nova reserva, **então** o sistema libera o saldo e permite o novo agendamento.
* **Dado** que possuo 4 reservas ativas e cancelo uma delas dentro do prazo, **quando** tento fazer uma nova reserva, **então** o sistema permite o agendamento.



**HU05 — Definir limite de vagas por refeição**
Como administração do RU, quero configurar a quantidade máxima de vagas disponíveis para cada refeição, para adequar o atendimento à capacidade da equipe e ao estoque disponível.

* **Critérios de aceitação:**
* **Dado** que estou logado como administração, **quando** defino o limite de vagas de uma refeição, **então** o sistema passa a controlar a disponibilidade com base nesse valor.
* **Dado** que o número de reservas confirmadas atingiu o limite de vagas configurado para aquela refeição, **quando** outro usuário tenta reservar, **então** o sistema informa que não há mais vagas e impede a reserva.



**HU06 — Cancelar reserva pelo usuário**
Como usuário (estudante ou servidor), quero cancelar uma reserva previamente feita dentro do prazo limite, para liberar a vaga e meu limite de agendamentos caso não possa comparecer.

* **Critérios de aceitação:**
* **Dado** que possuo uma reserva de almoço para o dia atual, **quando** solicito o cancelamento até as 09:00, **então** o sistema cancela a reserva, devolve a vaga ao saldo da refeição e libera meu limite de reservas futuras.
* **Dado** que possuo uma reserva de jantar para o dia atual, **quando** solicito o cancelamento até as 15:00, **então** o sistema cancela a reserva, devolve a vaga ao saldo da refeição e libera meu limite de reservas futuras.
* **Dado** que já passou das 09:00 (para almoço) ou das 15:00 (para jantar) do dia da refeição, **quando** tento cancelar a reserva, **então** o sistema bloqueia o cancelamento.



**HU07 — Cancelar refeições pela administração**
Como administração do RU, quero poder cancelar reservas ou refeições a qualquer momento, inclusive em cima da hora, para lidar com imprevistos operacionais como falta de gás.

* **Critérios de aceitação:**
* **Dado** que estou autenticado como administração, **quando** cancelo uma refeição ou reservas específicas mesmo após o horário-limite (09:00 ou 15:00), **então** o sistema efetiva o cancelamento imediatamente.



**HU08 — Enviar confirmação de reserva por e-mail**
Como usuário (estudante ou servidor), quero receber um e-mail de confirmação sempre que concluir uma reserva, para ter o comprovante com os detalhes do meu agendamento.

* **Critérios de aceitação:**
* **Dado** que concluí uma reserva com sucesso, **quando** o sistema registra o agendamento, **então** um e-mail é enviado automaticamente para o meu endereço cadastrado contendo o dia, a refeição (almoço ou jantar) e o tipo de prato (tradicional ou vegetariano).



**HU09 — Consultar quantitativo de pratos para a cozinha**
Como administração do RU (equipe/cozinha), quero visualizar o total de pratos tradicionais e vegetarianos reservados por dia e por refeição, para preparar a quantidade exata de comida sem desperdício nem falta.

* **Critérios de aceitação:**
* **Dado** que existem reservas confirmadas para um dia e turno, **quando** acesso o painel administrativo, **então** o sistema exibe a contagem consolidada separada entre pratos tradicionais e pratos vegetarianos para aquela refeição.



**HU10 — Consultar lista de reservas por perfil de acesso**
Como administração do RU, quero visualizar a lista nominal de todas as pessoas que reservaram cada refeição, enquanto os usuários comuns veem apenas suas próprias reservas, para manter o controle operacional e a privacidade dos dados.

* **Critérios de aceitação:**
* **Dado** que estou autenticado como administração, **quando** consulto uma refeição, **então** visualizo a lista completa com o nome de todos os usuários que reservaram.
* **Dado** que estou autenticado como estudante ou servidor, **quando** acesso minha área de reservas, **então** visualizo apenas as minhas próprias reservas, sem acesso aos dados de outros usuários.



**HU11 — Registrar e atender restrições alimentares e alergias**
Como usuário com restrição alimentar ou alergia, quero informar essa condição no sistema, para que a equipe do RU possa me atender adequadamente.

* **Critérios de aceitação:**
* **Dado** que possuo alguma restrição alimentar ou alergia, **quando** realizo meu cadastro ou reserva, **então** o sistema permite registrar essa informação e exibi-la para a administração do RU.



**HU12 — Gerenciar calendário especial (feriados e eventos)**
Como administração do RU, quero alterar os dias ou horários de funcionamento em feriados e semanas de eventos, para refletir o calendário excepcional do restaurante no sistema.

* **Critérios de aceitação:**
* **Dado** que há um feriado ou semana de evento, **quando** configuro uma exceção de funcionamento no sistema, **então** o sistema passa a permitir ou bloquear reservas conforme as regras definidas para aquela data.



---

## 2. Requisitos Não Funcionais

* **RNF01 — Desempenho e Concorrência:** O sistema deve suportar pelo menos 1.000 usuários simultâneos realizando acessos e reservas sem apresentar indisponibilidade ou queda, especialmente próximo aos horários-limite (como às 09:00).
* **RNF02 — Acessibilidade:** A interface do sistema deve ser compatível com leitores de tela em dispositivos móveis (celulares), garantindo o uso autônomo por estudantes cegos.
* **RNF03 — Segurança e Controle de Acesso (Privacidade):** O acesso às informações deve ser segregado por perfil de usuário; apenas a administração pode visualizar a lista nominal completa de reservas, enquanto estudantes e servidores têm acesso restrito exclusivamente às suas próprias reservas.
* **RNF04 — Confiabilidade de Notificações:** O envio de e-mail de confirmação deve ocorrer de forma automática e confiável a cada reserva efetivada.

---

## 3. Dúvidas para a Próxima Reunião com a Cliente

1. **Prioridade da assistência estudantil:** Como essa prioridade deve funcionar na prática? Os alunos da assistência estudantil terão uma cota reservada de vagas, acesso antecipado para reservar antes dos demais estudantes ou prioridade automática em caso de fila de espera?
2. **Penalidade por não comparecimento (no-show):** Qual deve ser a consequência exata para quem reserva e não comparece à refeição (por exemplo: bloqueio para reservar por alguns dias, redução do limite de 4 reservas, advertência)? Como será controlado quem realmente compareceu na catraca/fila do RU?
3. **Atendimento a restrições alimentares e alergias:** O usuário deve apenas informar suas alergias/restrições em um campo de texto livre no perfil ou no momento da reserva, ou existe uma terceira opção de cardápio específico que precisa ser contabilizada separadamente para a cozinha?
4. **Comunicação de cancelamentos administrativos e calendário especial:** Além do aviso manual que a equipe publica no Instagram do RU, o sistema também deve disparar um e-mail automático avisando os usuários afetados quando a administração cancelar uma refeição ou alterar o funcionamento em feriados/eventos?
5. **Regras de feriados e semanas de eventos:** Quando houver alteração no funcionamento (ex.: abrir no jantar de sábado ou fechar em uma quarta-feira), as regras de perfil (como servidor só almoçar) e de horários-limite (09:00 e 15:00) continuam as mesmas ou também precisam ser configuráveis por exceção?
6. **Autenticação e vínculo institucional:** Como o sistema saberá diferenciar automaticamente quem é estudante, estudante da assistência estudantil, servidor (professor/técnico) e administração? Haverá integração com o sistema acadêmico/institucional da universidade ou cadastro manual aprovado pela equipe do RU?
7. **Controle de entrada no restaurante:** O sistema servirá apenas para o planejamento da cozinha e envio do comprovante por e-mail, ou a equipe do RU também precisa de uma funcionalidade no sistema para dar baixa (check-in) na entrada do restaurante e conferir quem reservou?
