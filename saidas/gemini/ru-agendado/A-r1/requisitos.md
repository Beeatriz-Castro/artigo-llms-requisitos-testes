### (1) Histórias de Usuário e Critérios de Aceitação

**HU-01: Realizar reserva de refeição**
**Como** estudante ou servidor (professor ou técnico), **quero** reservar uma refeição informando o dia, o turno (almoço ou jantar) e a opção de prato (tradicional ou vegetariano), **para** garantir minha alimentação no Restaurante Universitário (RU).

* **Critério 1:** **Dado** que sou um usuário elegível e há vagas disponíveis para a refeição desejada, **quando** seleciono um dia válido, o turno e o prato (tradicional ou vegetariano) e confirmo, **então** o sistema registra a reserva e envia uma confirmação por e-mail contendo o dia, a refeição e o prato escolhido.
* **Critério 2:** **Dado** que desejo reservar para o almoço (servido das 11h às 14h, de segunda a sábado), **quando** tento concluir a reserva após as 9h do mesmo dia, **então** o sistema bloqueia a operação.
* **Critério 3:** **Dado** que desejo reservar para o jantar (servido das 17h às 19h, de segunda a sexta), **quando** tento concluir a reserva após as 15h do mesmo dia, **então** o sistema bloqueia a operação.
* **Critério 4:** **Dado** que a data atual é um dia D, **quando** tento reservar uma refeição para uma data superior a D+7 dias ou para um domingo, **então** o sistema não permite o agendamento.
* **Critério 5:** **Dado** que as vagas definidas para aquela refeição já foram totalmente preenchidas, **quando** tento realizar uma nova reserva, **então** o sistema impede a conclusão por falta de vagas.

**HU-02: Restringir acesso de servidores às refeições**
**Como** servidor (professor ou técnico), **quero** visualizar e reservar apenas os almoços de segunda a sexta-feira, **para** cumprir as regras de subsídio e funcionamento exclusivo para estudantes.

* **Critério 1:** **Dado** que estou autenticado com perfil de servidor, **quando** tento reservar o jantar em qualquer dia da semana, **então** o sistema bloqueia a reserva.
* **Critério 2:** **Dado** que estou autenticado com perfil de servidor, **quando** tento reservar o almoço no sábado, **então** o sistema bloqueia a reserva.

**HU-03: Limitar reservas simultâneas e duplicadas por usuário**
**Como** administração do RU, **quero** impedir que um usuário faça mais de uma reserva para a mesma refeição ou acumule mais de quatro reservas futuras simultaneamente, **para** evitar desperdícios e reservas indevidas para terceiros.

* **Critério 1:** **Dado** que já possuo uma reserva ativa para o almoço de um determinado dia, **quando** tento reservar outro almoço para o mesmo dia, **então** o sistema bloqueia a segunda reserva, permitindo apenas que eu reserve o jantar daquele dia (caso elegível).
* **Critério 2:** **Dado** que já possuo 4 reservas futuras ativas, **quando** tento realizar uma 5ª reserva, **então** o sistema impede o agendamento.
* **Critério 3:** **Dado** que possuo 4 reservas ativas, **quando** uma das refeições reservadas atinge o horário de início do serviço (11h para almoço ou 17h para jantar) ou é cancelada, **então** o sistema libera o saldo para que eu possa fazer uma nova reserva.

**HU-04: Cancelar reserva pelo usuário**
**Como** estudante ou servidor, **quero** cancelar uma reserva que realizei anteriormente, **para** liberar a vaga e meu limite de reservas caso eu não possa comparecer.

* **Critério 1:** **Dado** que possuo uma reserva ativa para o almoço, **quando** solicito o cancelamento até as 9h do dia da refeição, **então** o sistema cancela a reserva e devolve a vaga ao saldo da refeição.
* **Critério 2:** **Dado** que possuo uma reserva ativa para o jantar, **quando** solicito o cancelamento até as 15h do dia da refeição, **então** o sistema cancela a reserva e devolve a vaga ao saldo da refeição.
* **Critério 3:** **Dado** que o horário limite de reserva/cancelamento já passou (após 9h para almoço ou após 15h para jantar), **quando** tento cancelar a reserva, **então** o sistema bloqueia o cancelamento.

**HU-05: Consultar minhas reservas**
**Como** estudante ou servidor, **quero** visualizar apenas as minhas próprias reservas, **para** acompanhar os dias, horários e pratos que agendei.

* **Critério 1:** **Dado** que estou autenticado como estudante ou servidor, **quando** acesso a área de reservas, **então** o sistema exibe exclusivamente as reservas vinculadas ao meu usuário, sem exibir dados de outros frequentadores.

**HU-06: Definir quantidade de vagas por refeição**
**Como** membro da administração do RU, **quero** configurar o número máximo de vagas disponíveis para cada refeição, **para** adequar o atendimento à capacidade da equipe e ao estoque disponível.

* **Critério 1:** **Dado** que estou autenticado como administração, **quando** defino ou atualizo o limite de vagas de uma refeição específica, **então** o sistema passa a respeitar esse limite máximo para aceitar novas reservas.

**HU-07: Cancelar refeição pela administração**
**Como** membro da administração do RU, **quero** cancelar uma refeição programada a qualquer momento, **para** lidar com imprevistos operacionais (como falta de gás) mesmo em cima da hora.

* **Critério 1:** **Dado** que estou autenticado como administração, **quando** aciono o cancelamento de uma refeição (mesmo após o horário limite de reservas dos usuários), **então** o sistema invalida as reservas daquela refeição e interrompe novos agendamentos para ela.

**HU-08: Acompanhar consolidado de pratos para a cozinha**
**Como** membro da administração do RU, **quero** visualizar a contagem total de pratos tradicionais e vegetarianos reservados por dia e refeição, **para** planejar a produção da cozinha e evitar sobras ou faltas.

* **Critério 1:** **Dado** que existem reservas para uma data e turno, **quando** acesso o painel de acompanhamento da cozinha, **então** o sistema exibe o quantitativo separado de pratos tradicionais e vegetarianos reservados para aquela refeição.

**HU-09: Visualizar lista nominal de reservas**
**Como** membro da administração do RU, **quero** acessar a lista com os nomes das pessoas que reservaram cada refeição, **para** acompanhar e controlar o acesso ao restaurante.

* **Critério 1:** **Dado** que estou autenticado com perfil de administração, **quando** consulto uma refeição, **então** o sistema exibe a lista nominal completa dos usuários com reserva ativa para aquele turno.

**HU-10: Registrar restrições alimentares e alergias**
**Como** estudante ou servidor, **quero** informar minhas restrições alimentares ou alergias no sistema, **para** que a equipe do RU possa atender às minhas necessidades nutricionais.

* **Critério 1:** **Dado** que possuo alguma alergia ou restrição alimentar, **quando** registro essa informação no meu cadastro ou reserva, **então** o sistema armazena o dado e o disponibiliza para acompanhamento da administração.

**HU-11: Priorizar estudantes da assistência estudantil**
**Como** estudante da assistência estudantil, **quero** ter prioridade na reserva de refeições, **para** garantir meu acesso à alimentação universitária da qual dependo.

* **Critério 1:** **Dado** que sou um estudante vinculado à assistência estudantil, **quando** acesso o sistema para reservar uma refeição, **então** o sistema aplica a regra de prioridade estabelecida pela administração *(regra detalhada pendente de definição)*.

---

### (2) Requisitos Não Funcionais

* **RNF-01 (Desempenho / Concorrência):** O sistema deve suportar pelo menos 1.000 usuários simultâneos sem apresentar queda ou indisponibilidade, especialmente nos horários de pico próximos às 9h.
* **RNF-02 (Acessibilidade):** A interface do sistema deve ser compatível com leitores de tela utilizados por pessoas cegas em dispositivos móveis (celulares).
* **RNF-03 (Segurança / Privacidade):** O sistema deve restringir a visualização da lista nominal de reservas exclusivamente ao perfil da administração; estudantes e servidores só podem visualizar suas próprias reservas.
* **RNF-04 (Disponibilidade / Responsividade Móvel):** O sistema deve funcionar adequadamente em smartphones (celulares), garantindo acesso aos estudantes fora de computadores.
* **RNF-05 (Confiabilidade / Integração de E-mail):** O envio do e-mail de confirmação deve ocorrer automaticamente após a efetivação de cada reserva.

---

### (3) Dúvidas para a Próxima Reunião

1. **Prioridade da assistência estudantil:** Como essa prioridade funcionará na prática? Será uma janela de reserva antecipada (ex.: abrir reservas antes para esse grupo), uma cota exclusiva de vagas reservadas ou preferência em uma lista de espera?
2. **Penalidade por não comparecimento (No-Show):** Qual será a punição exata para quem reserva e não comparece (ex.: bloqueio de reservas por X dias, redução no limite de 4 reservas, advertência)? E como o sistema saberá que a pessoa compareceu (haverá leitura de carteirinha/QR Code na catraca ou baixa manual)?
3. **Restrições alimentares e alergias:** Como o RU trata esses casos hoje? O usuário apenas preenche um campo de texto livre no perfil, seleciona opções pré-definidas ou a cozinha prepara um terceiro tipo de prato específico sob demanda?
4. **Feriados e semanas de evento:** O sistema precisa ter uma funcionalidade para a administração cadastrar exceções no calendário (bloqueando dias de feriado ou alterando horários/público em semanas de evento), ou a administração apenas ajusta as vagas para zero manualmente?
5. **Cancelamento pela administração:** Quando a administração cancela uma refeição em cima da hora (ex.: falta de gás), além do aviso manual no Instagram citado por você, o sistema também deve disparar um e-mail automático de cancelamento para os usuários que tinham reserva? Essas reservas canceladas pela administração ficam isentas de qualquer penalidade de falta?
6. **Identificação e autenticação dos usuários:** Como os alunos, servidores e bolsistas da assistência estudantil serão identificados no sistema? Haverá integração com a base institucional da universidade (SIGAA/LDAP) para saber automaticamente quem é estudante, servidor ou assistido, ou haverá cadastro manual?
7. **Perfil da administração:** Confirmar que usuários com perfil de administração não podem realizar reservas pessoais pelo mesmo perfil (ou se precisam ter uma conta separada de servidor caso queiram almoçar no RU).
