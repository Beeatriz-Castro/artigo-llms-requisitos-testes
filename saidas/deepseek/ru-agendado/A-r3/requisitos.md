Com base **apenas** no que foi dito na entrevista, seguem as histórias de usuário, os requisitos não funcionais e as dúvidas para a próxima reunião.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Reserva de refeição pelo aluno
**Como** aluno, **quero** reservar uma refeição escolhendo o dia, se é almoço ou jantar e se quero o prato tradicional ou o vegetariano, **para** garantir minha refeição no RU.

**Critérios de aceitação:**
- Dado que o aluno acessa o sistema, quando seleciona dia, refeição (almoço ou jantar) e tipo de prato (tradicional ou vegetariano), então o sistema registra a reserva.
- Dado que a reserva foi concluída, quando o sistema processa a reserva, então envia confirmação para o e-mail da pessoa com dia, refeição e prato.
- Dado que o aluno tenta reservar almoço após as 9h do mesmo dia, quando confirma a reserva, então o sistema não aceita a reserva.
- Dado que o aluno tenta reservar jantar após as 15h do mesmo dia, quando confirma a reserva, então o sistema não aceita a reserva.
- Dado que o aluno tenta reservar para uma data além de 7 dias a partir de hoje, quando confirma a reserva, então o sistema não aceita a reserva.
- Dado que o aluno tenta reservar para domingo, quando confirma a reserva, então o sistema não aceita a reserva.
- Dado que o aluno tenta reservar jantar no sábado, quando confirma a reserva, então o sistema não aceita a reserva (RU abre no sábado só para estudantes e o jantar é só de segunda a sexta).

### HU02 — Reserva de refeição pelo servidor
**Como** servidor (professor ou técnico), **quero** reservar o almoço escolhendo o dia e o tipo de prato, **para** garantir minha refeição no RU.

**Critérios de aceitação:**
- Dado que o servidor acessa o sistema, quando seleciona dia e tipo de prato para o almoço, então o sistema registra a reserva.
- Dado que o servidor tenta reservar o jantar, quando confirma a reserva, então o sistema não aceita (jantar é subsidiado só para estudante).
- Dado que o servidor tenta reservar no sábado, quando confirma a reserva, então o sistema não aceita (sábado o RU abre só para estudantes).
- Dado que a reserva foi concluída, quando o sistema processa a reserva, então envia confirmação para o e-mail da pessoa com dia, refeição e prato.

### HU03 — Limite de uma reserva por refeição por pessoa
**Como** administração do RU, **quero** que cada pessoa possa ter apenas uma reserva por refeição, **para** evitar que alguém reserve duas vezes para pegar comida de outro.

**Critérios de aceitação:**
- Dado que uma pessoa já tem reserva de almoço em um dia, quando tenta reservar outro almoço no mesmo dia, então o sistema não aceita.
- Dado que uma pessoa tem reserva de almoço em um dia, quando tenta reservar o jantar do mesmo dia, então o sistema aceita (almoço e jantar no mesmo dia podem).

### HU04 — Limite de quatro refeições reservadas para frente
**Como** administração do RU, **quero** que cada pessoa tenha no máximo quatro refeições reservadas para frente, **para** evitar que alguém reserve a semana inteira e não apareça.

**Critérios de aceitação:**
- Dado que uma pessoa já tem quatro refeições reservadas para frente, quando tenta fazer uma quinta reserva, então o sistema não aceita.
- Dado que uma refeição começa a ser servida, quando isso ocorre, então o sistema libera uma vaga no limite de reservas futuras da pessoa.
- Dado que uma pessoa cancela uma reserva, quando o cancelamento é concluído, então o sistema libera uma vaga no limite de reservas futuras da pessoa.

### HU05 — Controle de vagas por refeição
**Como** administração do RU, **quero** que cada refeição tenha um número de vagas definido conforme a equipe e o estoque, **para** que o sistema pare de aceitar reservas quando as vagas acabarem.

**Critérios de aceitação:**
- Dado que uma refeição tem vagas disponíveis, quando uma pessoa faz uma reserva, então o sistema desconta uma vaga.
- Dado que as vagas de uma refeição acabaram, quando uma pessoa tenta reservar, então o sistema não aceita a reserva.

### HU06 — Cancelamento de reserva pelo usuário
**Como** aluno ou servidor, **quero** cancelar minha reserva até o horário limite, **para** liberar a vaga caso não possa comparecer.

**Critérios de aceitação:**
- Dado que o usuário tem uma reserva de almoço, quando cancela até as 9h do mesmo dia, então o sistema aceita o cancelamento.
- Dado que o usuário tem uma reserva de almoço, quando tenta cancelar após as 9h do mesmo dia, então o sistema não aceita o cancelamento.
- Dado que o usuário tem uma reserva de jantar, quando cancela até as 15h do mesmo dia, então o sistema aceita o cancelamento.
- Dado que o usuário tem uma reserva de jantar, quando tenta cancelar após as 15h do mesmo dia, então o sistema não aceita o cancelamento.
- Dado que o cancelamento é concluído, quando o sistema processa, então a vaga é liberada para reserva.

### HU07 — Cancelamento pela administração
**Como** administração do RU, **quero** cancelar reservas quando necessário, até em cima da hora, **para** lidar com imprevistos como falta de gás.

**Critérios de aceitação:**
- Dado que a administração precisa cancelar uma reserva, quando realiza o cancelamento, então o sistema aceita o cancelamento independentemente do horário limite.
- Dado que a administração cancelou reservas, quando o cancelamento é concluído, então o sistema libera as vagas correspondentes.

### HU08 — Acompanhamento pela administração
**Como** administração do RU, **quero** acompanhar as reservas, **para** saber quantas pessoas vêm e planejar a produção.

**Critérios de aceitação:**
- Dado que a administração acessa o sistema, quando consulta as reservas, então visualiza a lista com o nome de quem reservou.
- Dado que a administração consulta uma refeição de um dia, quando visualiza os dados, então o sistema mostra quantos pratos tradicionais e quantos vegetarianos vão sair.

### HU09 — Restrição alimentar, alergia e similares
**Como** pessoa com restrição alimentar ou alergia, **quero** que o sistema atenda minha necessidade, **para** que eu possa fazer a reserva de forma adequada.

**Critérios de aceitação:**
- Dado que a pessoa tem restrição alimentar ou alergia, quando utiliza o sistema, então o sistema permite atender essa necessidade. *(Ver dúvida DQ01 — o comportamento exato não foi detalhado na entrevista.)*

### HU10 — Visibilidade restrita das reservas
**Como** aluno ou servidor, **quero** ver apenas as minhas reservas, **para** que minha privacidade seja preservada.

**Critérios de aceitação:**
- Dado que um aluno acessa o sistema, quando consulta reservas, então visualiza apenas as próprias reservas.
- Dado que a administração acessa o sistema, quando consulta reservas, então visualiza a lista com o nome de quem reservou.

### HU11 — Acessibilidade para leitor de tela
**Como** aluno cego que usa leitor de tela no celular, **quero** que o sistema funcione com leitor de tela, **para** conseguir fazer minhas reservas.

**Critérios de aceitação:**
- Dado que o aluno usa leitor de tela no celular, quando utiliza o sistema, então o sistema funciona com o leitor de tela. *(Ver dúvida DQ05.)*

### HU12 — Prioridade para aluno da assistência estudantil
**Como** aluno da assistência estudantil, **quero** ter prioridade, **para** garantir minha refeição, já que dependo do RU.

**Critérios de aceitação:**
- Dado que o aluno é da assistência estudantil, quando faz uma reserva, então o sistema aplica prioridade. *(Ver dúvida DQ02 — a forma de prioridade não foi definida.)*

### HU13 — Consequência para quem reserva e não comparece
**Como** administração do RU, **quero** que quem reserva e não vem tenha alguma consequência, **para** que as pessoas levem as reservas a sério.

**Critérios de aceitação:**
- Dado que uma pessoa reservou e não compareceu, quando isso ocorre, então o sistema aplica alguma consequência. *(Ver dúvida DQ03 — a consequência não foi definida.)*

---

## (2) Requisitos não funcionais

**RNF01 — Capacidade de acesso simultâneo:** o sistema deve aguentar pelo menos mil pessoas juntas, sem cair, especialmente perto das 9h.

**RNF02 — Desempenho em horário de pico:** o sistema deve suportar o acesso concentrado perto das 9h (todo mundo entra ao mesmo tempo).

**RNF03 — Acessibilidade:** o sistema deve funcionar com leitor de tela no celular (há alunos cegos que usam leitor de tela).

**RNF04 — Segurança/privacidade:** a lista com o nome de quem reservou só pode ser vista pela administração; o aluno vê só as reservas dele.

**RNF05 — Disponibilidade/continuidade:** o funcionamento pode mudar em feriados e semanas de evento, e a administração avisa (o sistema precisa comportar essas mudanças de funcionamento). *(Ver DQ06.)*

**RNF06 — Notificação por e-mail:** toda reserva feita deve enviar confirmação para o e-mail da pessoa, com dia, refeição e prato.

---

## (3) Dúvidas para a próxima reunião com a cliente

**DQ01 — Restrição alimentar/alergia:** como o sistema deve atender quem tem restrição alimentar ou alergia? O que deve ser registrado, exibido e informado à cozinha? Há pratos específicos?

**DQ02 — Prioridade da assistência estudantil:** "prioridade é prioridade" — como ela deve funcionar na prática? Reserva garantida mesmo sem vaga? Vagas reservadas? Ordem de fila? Como o sistema identifica quem é da assistência estudantil?

**DQ03 — Consequência para quem reserva e não comparece:** qual é a consequência? Bloqueio temporário? Perda de prioridade? Quantas faltas? Como o sistema registra a ausência (a cozinha confirma o comparecimento)?

**DQ04 — Definição de vagas:** quem define o número de vagas por refeição e com que antecedência? As vagas são por refeição (almoço/jantar) e por dia? Há vagas separadas por tipo de prato (tradicional/vegetariano)?

**DQ05 — Acessibilidade:** além de funcionar com leitor de tela, há outros requisitos de acessibilidade (contraste, tamanho de fonte, navegação por teclado)? Há requisitos formais (ex.: WCAG) a seguir?

**DQ06 — Mudanças em feriados e semanas de evento:** como o sistema deve se comportar quando o funcionamento muda? Quem altera? O que muda (dias, horários, vagas, tipos de prato)? Como os usuários são avisados além do Instagram?

**DQ07 — Cadastro e identificação de papéis:** como o sistema sabe quem é aluno, servidor (professor/técnico) e administração? Haverá integração com base institucional? Como o aluno da assistência estudantil é identificado?

**DQ08 — Cancelamento pela administração e aviso:** além do aviso no Instagram, o sistema deve notificar os usuários afetados pelo cancelamento (ex.: e-mail)? Com que antecedência?

**DQ09 — Reserva de servidor no sábado:** o sábado é só para estudantes — isso vale para todos os estudantes (inclusive os não assistidos) e exclui todos os servidores? Confirmar.

**DQ10 — Limite de quatro reservas futuras:** o limite conta almoço e jantar juntos? A liberação ocorre exatamente quando a refeição "começa a ser servida" — qual é o horário exato considerado (11h e 17h)?

**DQ11 — Regra de uma reserva por refeição:** "uma reserva por refeição" significa uma por almoço e uma por jantar no mesmo dia — confirmar que não há outra interpretação.

**DQ12 — Janela de reserva:** "sete dias: se hoje é segunda, dá pra reservar até a outra segunda" — confirmar se o limite é 7 dias corridos incluindo o dia atual ou não, e como o sistema trata o domingo (fechado) dentro dessa janela.

**DQ13 — Cozinha:** como a cozinha recebe a informação de quantos pratos tradicionais e vegetarianos vão sair por refeição/dia? Relatório? Tela? Exportação? Em que horário precisa estar disponível?

**DQ14 — Meio de acesso:** o sistema será web, aplicativo ou ambos? A cliente não especificou.
