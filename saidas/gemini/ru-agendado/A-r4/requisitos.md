### (1) Histórias de Usuário

#### HU-01 — Realizar reserva de refeição

**Como** estudante ou servidor, **quero** reservar uma refeição informando o dia, o turno (almoço ou jantar) e a opção de prato (tradicional ou vegetariano), **para** garantir minha alimentação no RU e evitar desperdício ou falta de comida.

* **Dado** que sou um estudante, **quando** solicito uma reserva de almoço (de segunda a sábado) ou de jantar (de segunda a sexta) escolhendo o tipo de prato dentro do prazo permitido e havendo vagas, **então** o sistema registra a reserva com sucesso.
* **Dado** que sou um servidor (professor ou técnico), **quando** solicito uma reserva de almoço de segunda a sexta-feira dentro do prazo permitido e havendo vagas, **então** o sistema registra a reserva com sucesso.
* **Dado** que sou um servidor, **quando** tento reservar um jantar ou qualquer refeição aos sábados, **então** o sistema bloqueia a operação e informa que a refeição é exclusiva para estudantes.
* **Dado** que o dia selecionado é domingo, **quando** tento realizar uma reserva, **então** o sistema bloqueia a operação porque o RU não funciona aos domingos.
* **Dado** que sou um membro da administração, **quando** tento realizar uma reserva de refeição, **então** o sistema não permite o agendamento para esse perfil.

#### HU-02 — Validar prazos e antecedência máxima de reserva

**Como** estudante ou servidor, **quero** reservar refeições apenas dentro da janela de antecedência e dos horários-limite estabelecidos, **para** que a cozinha consiga fechar a produção diária no tempo certo.

* **Dado** que desejo reservar o almoço do dia atual, **quando** confirmo a reserva até as 09h00, **então** o sistema aceita a solicitação.
* **Dado** que já passou das 09h00 do dia atual, **quando** tento reservar o almoço para o mesmo dia, **então** o sistema rejeita a reserva.
* **Dado** que desejo reservar o jantar do dia atual, **quando** confirmo a reserva até as 15h00, **então** o sistema aceita a solicitação.
* **Dado** que já passou das 15h00 do dia atual, **quando** tento reservar o jantar para o mesmo dia, **então** o sistema rejeita a reserva.
* **Dado** que hoje é segunda-feira, **quando** tento reservar uma refeição para até a próxima segunda-feira (7 dias de antecedência), **então** o sistema permite a reserva.
* **Dado** que hoje é segunda-feira, **quando** tento reservar uma refeição para a terça-feira da semana seguinte (mais de 7 dias de antecedência), **então** o sistema bloqueia a reserva.

#### HU-03 — Impedir reservas duplicadas na mesma refeição

**Como** administração do RU, **quero** impedir que uma mesma pessoa faça mais de uma reserva para a mesma refeição do mesmo dia, **para** evitar que usuários reservem vagas extras para terceiros.

* **Dado** que já possuo uma reserva ativa para o almoço de hoje, **quando** tento reservar outro almoço para o mesmo dia, **então** o sistema bloqueia a nova reserva.
* **Dado** que já possuo uma reserva ativa para o almoço de hoje, **quando** solicito uma reserva para o jantar do mesmo dia, **então** o sistema permite a reserva normalmente.

#### HU-04 — Controlar limite de vagas por refeição

**Como** membro da administração, **quero** definir a quantidade de vagas disponíveis para cada refeição conforme a equipe e o estoque, **para** que o sistema encerre automaticamente os agendamentos quando a capacidade máxima for atingida.

* **Dado** que sou da administração, **quando** configuro o número de vagas para uma refeição específica, **então** o sistema salva esse limite de capacidade.
* **Dado** que todas as vagas de uma refeição já foram preenchidas, **quando** um usuário tenta fazer uma nova reserva para essa refeição, **então** o sistema bloqueia o agendamento por falta de vagas.

#### HU-05 — Limitar reservas simultâneas futuras por pessoa

**Como** administração do RU, **quero** limitar cada usuário a no máximo 4 reservas futuras simultâneas, **para** evitar que reservem a semana inteira sem comparecer.

* **Dado** que possuo 4 reservas ativas para refeições futuras, **quando** tento fazer uma 5ª reserva, **então** o sistema bloqueia a operação.
* **Dado** que possuo 4 reservas ativas e o horário de servir de uma delas se inicia (11h00 para almoço ou 17h00 para jantar), **quando** solicito uma nova reserva futura, **então** o sistema libera o saldo e permite o novo agendamento.
* **Dado** que possuo 4 reservas ativas e cancelo uma delas dentro do prazo, **quando** solicito uma nova reserva futura, **então** o sistema libera o saldo e permite o novo agendamento.

#### HU-06 — Cancelar própria reserva dentro do prazo

**Como** estudante ou servidor, **quero** cancelar uma reserva que realizei antes do horário-limite da refeição, **para** liberar minha vaga e meu limite de reservas caso eu não possa comparecer.

* **Dado** que possuo uma reserva de almoço para hoje, **quando** solicito o cancelamento até as 09h00, **então** o sistema cancela a reserva e libera a vaga.
* **Dado** que possuo uma reserva de jantar para hoje, **quando** solicito o cancelamento até as 15h00, **então** o sistema cancela a reserva e libera a vaga.
* **Dado** que já passou das 09h00 (para almoço) ou das 15h00 (para jantar), **quando** tento cancelar minha reserva pelo sistema, **então** o sistema impede o cancelamento.

#### HU-07 — Cancelar refeições pela administração (emergências e alterações)

**Como** membro da administração, **quero** cancelar refeições agendadas a qualquer momento, inclusive em cima da hora, **para** gerenciar imprevistos operacionais como falta de gás.

* **Dado** que sou da administração e ocorreu um imprevisto operacional (como falta de gás), **quando** cancelo uma refeição mesmo após o horário-limite dos usuários (09h00 ou 15h00), **então** o sistema cancela a refeição e as respectivas reservas.

#### HU-08 — Enviar confirmação de reserva por e-mail

**Como** estudante ou servidor, **quero** receber um e-mail de confirmação sempre que concluir uma reserva, **para** ter o comprovante com os dados do meu agendamento.

* **Dado** que concluí uma reserva com sucesso, **quando** o sistema registra o agendamento, **então** um e-mail de confirmação é enviado para o meu endereço cadastrado contendo o dia, a refeição (almoço ou jantar) e o tipo de prato (tradicional ou vegetariano).

#### HU-09 — Visualizar quantitativo de pratos para a cozinha

**Como** membro da administração/cozinha, **quero** consultar a quantidade total de pratos tradicionais e vegetarianos reservados por dia e por refeição, **para** planejar a produção exata de alimentos sem desperdício ou falta.

* **Dado** que existem reservas registradas para um determinado dia, **quando** acesso o consolidado da cozinha para o almoço ou jantar, **então** o sistema exibe o total de pratos tradicionais e o total de pratos vegetarianos reservados para aquela refeição.

#### HU-10 — Consultar próprias reservas

**Como** estudante ou servidor, **quero** visualizar apenas as minhas próprias reservas no sistema, **para** acompanhar os dias, refeições e pratos que agendei.

* **Dado** que estou autenticado como estudante ou servidor, **quando** acesso minha área de reservas, **então** o sistema exibe exclusivamente os meus agendamentos, sem mostrar dados de outros usuários.

#### HU-11 — Consultar lista nominal de reservantes

**Como** membro da administração, **quero** visualizar a lista com os nomes de todas as pessoas que reservaram cada refeição, **para** acompanhar a demanda e controlar o acesso ao RU.

* **Dado** que estou autenticado como membro da administração, **quando** acesso os detalhes de uma refeição, **então** o sistema exibe a lista completa com os nomes dos usuários que fizeram reserva.

---

### (2) Requisitos Não Funcionais

* **RNF-01 — Desempenho e Concorrência:** O sistema deve suportar pelo menos 1.000 usuários acessando e realizando operações simultaneamente sem apresentar falhas ou queda de serviço (especialmente nos horários de pico, próximo às 09h00).
* **RNF-02 — Privacidade e Controle de Acesso:** O sistema deve restringir a visualização da lista nominal de reservas exclusivamente ao perfil da administração; estudantes e servidores só podem visualizar suas próprias reservas.
* **RNF-03 — Acessibilidade:** O sistema deve ser compatível com leitores de tela utilizados em dispositivos móveis, garantindo o uso autônomo por estudantes cegos.
* **RNF-04 — Confiabilidade de Notificação:** O sistema deve garantir o disparo automático de e-mail de confirmação a cada reserva concluída com sucesso.

---

### (3) Dúvidas para a Próxima Reunião com a Cliente

1. **Prioridade da assistência estudantil:** Na entrevista, foi dito que *"aluno da assistência estudantil tem prioridade"* e que isso seria visto depois com calma. Como essa prioridade deve funcionar na prática? Eles terão uma cota exclusiva de vagas reservadas, abertura antecipada do agendamento (antes dos demais estudantes) ou preferência em fila de espera?
2. **Penalidade por não comparecimento (no-show):** Foi mencionado que *"quem reserva e não vem vai ter que ter alguma consequência"*. Qual será a regra exata da punição? Haverá suspensão de reservas por determinado número de dias, advertência após *X* faltas ou redução no limite de 4 reservas simultâneas? Além disso, como será registrado o comparecimento na catraca/fila para saber quem faltou?
3. **Restrições alimentares e alergias:** Foi comentado que *"quem tem restrição alimentar, alergia, essas coisas, a gente tem que atender também"*. O usuário deve informar a alergia/restrição no momento de cada reserva (em um campo aberto ou lista predefinida) ou isso fica salvo no cadastro do usuário? A cozinha precisa ver a quantidade/detalhes dessas restrições junto ao relatório de pratos?
4. **Feriados, semanas de evento e funcionamento excepcional:** Foi mencionado que *"em feriado e em semana de evento às vezes muda o funcionamento, aí a gente avisa"*. A administração precisa cadastrar dias fechados (feriados) ou horários/vagas especiais diretamente no sistema para bloquear ou alterar reservas nessas datas? E quando a administração cancela uma refeição em cima da hora (ex.: falta de gás), o sistema também deve enviar e-mail aos afetados ou o aviso continuará sendo apenas via Instagram do RU?
5. **Gestão de vagas e horário de abertura:** O limite de vagas é definido diariamente pela administração antes de abrir para reserva, ou existe um valor padrão que é ajustado apenas quando necessário? Além disso, a liberação do 7º dia futuro acontece à meia-noite ou em um horário específico?
6. **Identificação e autenticação dos usuários:** Como o sistema distinguirá automaticamente estudantes, estudantes da assistência estudantil, servidores (professores/técnicos) e membros da administração? Haverá integração com alguma base institucional da universidade (como SIGAA/LDAP) ou cadastro próprio com validação de vínculo?
7. **Controle de acesso no refeitório:** Como a equipe do RU conferirá na entrada se o aluno ou servidor possui reserva ativa (leitura de carteirinha/QR Code, conferência manual pela lista nominal no sistema ou outra forma)?
