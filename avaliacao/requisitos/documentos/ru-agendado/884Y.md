Com base estritamente nas informações fornecidas na transcrição da entrevista com a Sra. Fátima, segue o levantamento de requisitos para o sistema **RU Agendado**:

---

### (1) Histórias de Usuário

**HU-01 — Reservar refeição (Estudante)**

* **Como** estudante,
* **quero** reservar minha refeição escolhendo o dia, o turno (almoço ou jantar) e a opção de prato (tradicional ou vegetariano),
* **para** garantir minha alimentação no restaurante universitário.
* **Critérios de Aceitação:**
* **Dado** que sou um estudante e há vagas disponíveis para o almoço (segunda a sábado) ou jantar (segunda a sexta), **quando** solicito uma reserva respeitando o prazo limite (até 9h do mesmo dia para almoço; até 15h do mesmo dia para jantar) e a antecedência máxima de 7 dias, **então** o sistema registra minha reserva e contabiliza minha vaga.
* **Dado** que tento reservar uma refeição para domingo, ou fora do prazo limite do dia, ou com mais de 7 dias de antecedência, **quando** tento confirmar a reserva, **então** o sistema impede o agendamento.
* **Dado** que não há mais vagas disponíveis para a refeição desejada, **quando** tento realizar a reserva, **então** o sistema bloqueia a operação.



**HU-02 — Reservar almoço (Servidor)**

* **Como** servidor (professor ou técnico),
* **quero** reservar meu almoço de segunda a sexta-feira escolhendo entre prato tradicional ou vegetariano,
* **para** almoçar no restaurante universitário.
* **Critérios de Aceitação:**
* **Dado** que sou um servidor e há vagas disponíveis para o almoço entre segunda e sexta-feira, **quando** realizo uma reserva até as 9h do mesmo dia (com no máximo 7 dias de antecedência), **então** o sistema registra minha reserva.
* **Dado** que sou um servidor, **quando** tento reservar o jantar ou qualquer refeição no sábado ou domingo, **então** o sistema bloqueia a reserva informando que não é permitida para o meu perfil.



**HU-03 — Impedir reserva duplicada na mesma refeição**

* **Como** administradora do RU,
* **quero** que o sistema permita apenas uma reserva por pessoa em cada refeição,
* **para** evitar que um usuário reserve vagas extras para terceiros.
* **Critérios de Aceitação:**
* **Dado** que já possuo uma reserva ativa para o almoço de um determinado dia, **quando** tento fazer uma segunda reserva para o mesmo almoço, **então** o sistema bloqueia a tentativa.
* **Dado** que já possuo uma reserva ativa para o almoço de um dia, **quando** solicito uma reserva para o jantar do mesmo dia (sendo estudante), **então** o sistema permite a reserva normalmente.



**HU-04 — Limitar quantidade de reservas ativas simultâneas**

* **Como** administradora do RU,
* **quero** limitar a 4 o número máximo de reservas futuras ativas por usuário,
* **para** evitar reservas em excesso para a semana inteira seguidas de ausências.
* **Critérios de Aceitação:**
* **Dado** que já possuo 4 reservas futuras ativas, **quando** tento realizar uma quinta reserva, **então** o sistema impede o agendamento.
* **Dado** que possuo 4 reservas ativas e uma delas é cancelada ou chega ao horário de início do serviço (11h para almoço ou 17h para jantar), **quando** tento fazer uma nova reserva, **então** o sistema libera o limite e permite o novo agendamento.



**HU-05 — Definir limite de vagas por refeição**

* **Como** administradora do RU,
* **quero** configurar a quantidade de vagas disponíveis para cada refeição,
* **para** adequar o atendimento à disponibilidade da equipe e do estoque.
* **Critérios de Aceitação:**
* **Dado** que estou autenticada como administração, **quando** defino o número total de vagas para o almoço ou jantar de um dia específico, **então** o sistema passa a usar esse teto para aceitar ou encerrar reservas.



**HU-06 — Cancelar própria reserva**

* **Como** usuário (estudante ou servidor),
* **quero** cancelar uma reserva que fiz previamente,
* **para** liberar a vaga caso não possa comparecer.
* **Critérios de Aceitação:**
* **Dado** que possuo uma reserva ativa, **quando** solicito o cancelamento até as 9h do mesmo dia (para almoço) ou até as 15h do mesmo dia (para jantar), **então** o sistema cancela a reserva, devolve a vaga para a refeição e libera o meu limite de reservas ativas.
* **Dado** que já passou das 9h (para almoço) ou das 15h (para jantar) do dia da refeição, **quando** tento cancelar minha reserva, **então** o sistema impede o cancelamento.



**HU-07 — Cancelar refeição pela administração**

* **Como** administradora do RU,
* **quero** poder cancelar refeições ou reservas a qualquer momento, inclusive em cima da hora,
* **para** lidar com imprevistos operacionais (como falta de gás).
* **Critérios de Aceitação:**
* **Dado** que estou autenticada como administração, **quando** aciono o cancelamento de uma refeição (mesmo após o horário limite dos usuários), **então** o sistema cancela as reservas associadas àquela refeição.



**HU-08 — Receber confirmação de reserva por e-mail**

* **Como** usuário (estudante ou servidor),
* **quero** receber um e-mail de confirmação sempre que concluir uma reserva,
* **para** ter o comprovante com os dados do meu agendamento.
* **Critérios de Aceitação:**
* **Dado** que finalizei uma reserva com sucesso no sistema, **quando** o registro for concluído, **então** o sistema envia automaticamente um e-mail para o meu endereço cadastrado contendo o dia, a refeição (almoço/jantar) e o prato escolhido (tradicional/vegetariano).



**HU-09 — Visualizar minhas reservas**

* **Como** usuário (estudante ou servidor),
* **quero** visualizar minhas próprias reservas realizadas,
* **para** acompanhar meus agendamentos futuros.
* **Critérios de Aceitação:**
* **Dado** que estou autenticado como estudante ou servidor, **quando** acesso a área de reservas, **então** o sistema exibe apenas as minhas reservas, sem mostrar dados ou nomes de outros usuários.



**HU-10 — Visualizar lista nominal de reservas**

* **Como** administradora do RU,
* **quero** visualizar a lista com os nomes de todas as pessoas que reservaram cada refeição,
* **para** acompanhar a demanda e controlar o acesso.
* **Critérios de Aceitação:**
* **Dado** que estou autenticada como administração, **quando** consulto uma refeição específica, **então** o sistema exibe a lista completa com o nome dos usuários que possuem reserva.



**HU-11 — Consultar quantitativo de pratos para a cozinha**

* **Como** administradora do RU (ou equipe da cozinha),
* **quero** visualizar a contagem total de pratos tradicionais e vegetarianos reservados por refeição e por dia,
* **para** planejar a produção de alimentos e evitar desperdício ou falta de comida.
* **Critérios de Aceitação:**
* **Dado** que existem reservas para uma determinada data e turno, **quando** consulto o relatório da refeição, **então** o sistema exibe o total separado de pratos tradicionais e de pratos vegetarianos reservados.



---

### (2) Requisitos Não Funcionais

1. **Desempenho e Concorrência:** O sistema deve suportar pelo menos 1.000 usuários simultâneos realizando operações sem apresentar queda ou indisponibilidade (especialmente nos horários de pico, como próximo às 9h).
2. **Privacidade e Controle de Acesso:** A lista nominal de usuários com reservas deve ser visível exclusivamente para o perfil da administração; estudantes e servidores devem ter acesso apenas às suas próprias reservas.
3. **Acessibilidade:** A interface do sistema (especialmente em dispositivos móveis) deve ser compatível com leitores de tela utilizados por pessoas com deficiência visual (cegas).
4. **Responsividade / Compatibilidade Mobile:** O sistema deve funcionar adequadamente em celulares, dado que estudantes utilizam smartphones para acessar a plataforma.
5. **Integração com Serviço de E-mail:** O sistema deve integrar-se a um servidor de envio de e-mails para disparar confirmações automáticas a cada reserva efetuada.

---

### (3) Dúvidas para a Próxima Reunião

1. **Prioridade da Assistência Estudantil:** Como essa prioridade deve funcionar na prática? Os alunos da assistência estudantil terão uma janela de reserva antecipada (antes dos demais), uma cota exclusiva de vagas reservadas para eles ou preferência em uma fila de espera?
2. **Penalidade por Não Comparecimento (*No-Show*):** Que consequência deve ser aplicada a quem reserva e não comparece (ex.: bloqueio de novas reservas por X dias, advertência)? Além disso, como o sistema saberá que o usuário compareceu (haverá registro de presença/catraca/leitura na entrada do RU)?
3. **Atendimento a Restrições Alimentares e Alergias:** Como o sistema deve tratar alergias e restrições alimentares? Haverá um campo de observação livre no momento da reserva, um cadastro fixo no perfil do usuário ou uma terceira opção de prato específico para a cozinha?
4. **Alterações em Feriados e Semanas de Eventos:** O sistema precisa permitir que a administração bloqueie dias específicos (feriados), altere horários limites ou configure regras excepcionais para semanas de eventos diretamente na plataforma?
5. **Cancelamento pela Administração:** Quando a administração cancelar uma refeição em cima da hora, além do aviso manual no Instagram, o sistema também deve disparar um e-mail automático de cancelamento aos afetados? Essa reserva cancelada pela gestão libera imediatamente o limite de 4 reservas ativas do usuário?
6. **Autenticação e Cadastro de Perfis:** Como o sistema identificará e diferenciará estudantes regulares, estudantes da assistência estudantil, servidores (professores/técnicos) e administradores? Haverá integração com o sistema institucional da universidade (ex.: SIGAA/LDAP) ou cadastro próprio?
7. **Prazo de Abertura das Reservas:** Foi definido que o limite máximo de antecedência é de 7 dias, mas existe um horário específico do dia em que as vagas do 7º dia seguinte são liberadas (por exemplo, à meia-noite ou às 9h)?
