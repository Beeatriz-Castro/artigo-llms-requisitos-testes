Com base **apenas** no que foi dito na entrevista, segue a análise de requisitos.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Reserva de refeição pelo aluno
**Como** aluno, **quero** reservar uma refeição escolhendo o dia, se é almoço ou jantar e se quero o prato tradicional ou vegetariano, **para** garantir que haverá comida para mim no RU.

**Critérios de aceitação:**
- **Dado** que estou logado no sistema, **quando** seleciono dia, refeição (almoço ou jantar) e tipo de prato (tradicional ou vegetariano), **então** o sistema registra minha reserva e me envia confirmação por e-mail com dia, refeição e prato.
- **Dado** que já possuo uma reserva para a mesma refeição do mesmo dia, **quando** tento reservar novamente, **então** o sistema impede a segunda reserva da mesma refeição no mesmo dia.
- **Dado** que possuo uma reserva de almoço, **quando** tento reservar o jantar do mesmo dia, **então** o sistema permite (são refeições distintas).

---

### HU02 — Reserva pelo servidor
**Como** servidor (professor ou técnico), **quero** reservar o almoço, **para** garantir minha refeição no RU.

**Critérios de aceitação:**
- **Dado** que sou servidor, **quando** acesso o sistema, **então** só posso reservar almoço (o jantar não me é disponibilizado).
- **Dado** que sou servidor e é sábado, **quando** tento reservar, **então** o sistema não permite (no sábado o RU abre só para estudantes).

---

### HU03 — Reserva pelo aluno no sábado
**Como** aluno, **quero** reservar o almoço de sábado, **para** garantir minha refeição no dia em que o RU abre apenas para estudantes.

**Critérios de aceitação:**
- **Dado** que sou aluno e escolho um sábado, **quando** faço a reserva de almoço, **então** o sistema aceita a reserva.
- **Dado** que sou servidor e escolho um sábado, **quando** tento reservar, **então** o sistema bloqueia a reserva.

---

### HU04 — Respeito aos prazos de reserva
**Como** aluno ou servidor, **quero** que o sistema respeite os prazos de reserva, **para** que a cozinha possa fechar a conta a tempo.

**Critérios de aceitação:**
- **Dado** que quero reservar o almoço, **quando** tento reservar após as 9h do mesmo dia, **então** o sistema não aceita a reserva.
- **Dado** que quero reservar o jantar, **quando** tento reservar após as 15h do mesmo dia, **então** o sistema não aceita a reserva.
- **Dado** que hoje é segunda-feira, **quando** tento reservar para uma data além da próxima segunda (mais de 7 dias), **então** o sistema não permite.

---

### HU05 — Limite de refeições futuras reservadas
**Como** gestora do RU, **quero** que cada pessoa tenha no máximo quatro refeições reservadas para frente, **para** evitar que alunos reservem a semana inteira e não apareçam.

**Critérios de aceitação:**
- **Dado** que já tenho quatro refeições futuras reservadas, **quando** tento fazer uma nova reserva, **então** o sistema bloqueia.
- **Dado** que tenho quatro reservas futuras e uma refeição começa a ser servida, **quando** isso ocorre, **então** uma vaga se libera e posso reservar outra.
- **Dado** que tenho quatro reservas futuras e cancelo uma, **quando** o cancelamento é feito, **então** posso fazer uma nova reserva.

---

### HU06 — Cancelamento de reserva pelo usuário
**Como** aluno ou servidor, **quero** cancelar minha reserva até o horário limite, **para** liberar a vaga caso não possa comparecer.

**Critérios de aceitação:**
- **Dado** que tenho reserva de almoço, **quando** cancelo até as 9h do mesmo dia, **então** o sistema aceita o cancelamento e libera a vaga.
- **Dado** que tenho reserva de jantar, **quando** cancelo até as 15h do mesmo dia, **então** o sistema aceita o cancelamento e libera a vaga.
- **Dado** que o prazo já passou, **quando** tento cancelar, **então** o sistema não permite.

---

### HU07 — Cancelamento pela administração
**Como** membro da administração do RU, **quero** cancelar reservas a qualquer momento, inclusive em cima da hora, **para** lidar com imprevistos como falta de gás.

**Critérios de aceitação:**
- **Dado** que sou da administração, **quando** cancelo uma reserva fora do prazo normal, **então** o sistema permite o cancelamento.
- **Dado** que a administração cancela reservas, **então** o sistema registra o cancelamento (e a cliente informa que o aviso aos usuários é feito pelo Instagram do RU).

---

### HU08 — Controle de vagas por refeição
**Como** gestora do RU, **quero** que cada refeição tenha um número de vagas definido por mim, **para** que o sistema pare de aceitar reservas quando acabar a vaga.

**Critérios de aceitação:**
- **Dado** que defino um número de vagas para uma refeição, **quando** as vagas se esgotam, **então** o sistema para de aceitar novas reservas para aquela refeição.
- **Dado** que uma vaga é liberada (cancelamento ou início do serviço), **quando** isso ocorre, **então** o sistema volta a aceitar reserva para aquela refeição.

---

### HU09 — Prioridade para alunos da assistência estudantil
**Como** aluno da assistência estudantil, **quero** ter prioridade na reserva, **para** garantir minha refeição, já que dependo do RU.

**Critérios de aceitação:**
- **Dado** que sou aluno da assistência estudantil, **quando** faço uma reserva, **então** o sistema me confere prioridade (forma de prioridade a definir — ver dúvidas).
- *Critério pendente de detalhamento:* a cliente não especificou como a prioridade se manifesta (reserva garantida? vaga reservada? ordem na fila?).

---

### HU10 — Confirmação por e-mail
**Como** usuário do sistema, **quero** receber e-mail de confirmação de toda reserva, **para** ter registro do dia, refeição e prato reservados.

**Critérios de aceitação:**
- **Dado** que faço uma reserva com sucesso, **quando** ela é registrada, **então** o sistema envia e-mail de confirmação contendo dia, refeição e prato.

---

### HU11 — Relatório para a cozinha
**Como** equipe da cozinha, **quero** saber, para cada refeição de cada dia, quantos pratos tradicionais e quantos vegetarianos vão sair, **para** preparar a quantidade correta.

**Critérios de aceitação:**
- **Dado** um dia e uma refeição, **quando** consulto o relatório, **então** o sistema mostra a quantidade de pratos tradicionais e de pratos vegetarianos reservados.

---

### HU12 — Atendimento a restrições alimentares
**Como** usuário com restrição alimentar ou alergia, **quero** que o sistema atenda minha restrição, **para** que eu possa me alimentar com segurança no RU.

**Critérios de aceitação:**
- **Dado** que possuo restrição alimentar/alergia, **quando** faço minha reserva, **então** o sistema registra/considera essa informação (forma de atendimento a definir — ver dúvidas).

---

### HU13 — Visibilidade restrita das reservas
**Como** membro da administração, **quero** ver a lista com o nome de quem reservou, **para** acompanhar as reservas do RU.

**Critérios de aceitação:**
- **Dado** que sou da administração, **quando** acesso a lista de reservas, **então** vejo os nomes de quem reservou.
- **Dado** que sou aluno ou servidor, **quando** acesso o sistema, **então** vejo apenas as minhas próprias reservas.

---

### HU14 — Acessibilidade para leitor de tela
**Como** aluno cego, **quero** usar o sistema com leitor de tela no celular, **para** conseguir fazer minhas reservas de forma autônoma.

**Critérios de aceitação:**
- **Dado** que uso leitor de tela no celular, **quando** navego e faço uma reserva, **então** o sistema funciona corretamente com o leitor de tela.

---

### HU15 — Acompanhamento pela administração (sem reserva)
**Como** membro da administração, **quero** acompanhar as reservas sem fazer reservas, **para** gerir o funcionamento do RU.

**Critérios de aceitação:**
- **Dado** que sou da administração, **quando** acesso o sistema, **então** não me é oferecida a opção de reservar, apenas de acompanhar.

---

### HU16 — Consequência para quem reserva e não comparece
**Como** gestora do RU, **quero** que quem reserva e não vem sofra alguma consequência, **para** que as reservas sejam levadas a sério.

**Critérios de aceitação:**
- *Pendente de definição:* a cliente afirmou que "vai ter que ter alguma consequência", mas não especificou qual. Não é possível escrever critério de aceitação concreto sem essa definição (ver dúvidas).

---

## (2) Requisitos não funcionais

1. **Desempenho / escalabilidade:** o sistema deve suportar pelo menos **mil pessoas simultâneas** (pico próximo das 9h) sem cair.
2. **Acessibilidade:** o sistema deve funcionar com **leitor de tela** em celular (atender alunos cegos).
3. **Segurança / controle de acesso:** a lista com nome de quem reservou é visível **apenas para a administração**; o aluno vê **apenas as próprias reservas**.
4. **Disponibilidade / operação em dias especiais:** o funcionamento pode mudar em **feriados e semanas de evento**, com aviso feito pela administração (via Instagram do RU) — o sistema precisa acomodar essas mudanças.
5. **Plataforma:** uso no **celular** (mencionado no contexto do leitor de tela).
6. **Notificação:** envio de **e-mail de confirmação** a cada reserva.

*(Observação: itens como "não cair" e "aguentar mil pessoas" foram citados de forma qualitativa; métricas mais precisas não foram dadas.)*

---

## (3) Dúvidas para a próxima reunião

1. **Prioridade da assistência estudantil:** como ela deve funcionar na prática? (vaga garantida mesmo com lotação? reserva separada? ordem de preferência? o que acontece se as vagas acabarem?)
2. **Consequência para quem reserva e não comparece:** qual é a consequência concreta? (bloqueio temporário? perda de prioridade? registro? por quantos dias?)
3. **Restrições alimentares/alergias:** como o sistema deve atendê-las? (campo de observação? cadastro de restrição? cardápio adaptado? a cozinha precisa de relatório específico?)
4. **Definição de vagas:** quem define o número de vagas por refeição e com que antecedência? As vagas podem ser diferentes entre prato tradicional e vegetariano?
5. **Cancelamento pela administração:** além do cancelamento, o sistema deve disparar algum aviso aos usuários, ou o aviso continua sendo só pelo Instagram do RU?
6. **Feriados e semanas de evento:** como o sistema deve se comportar? (bloquear reservas? mudar horários? alterar cardápio?) Quem configura isso e com quanta antecedência?
7. **Cadastro/autenticação:** como o usuário é identificado como aluno, servidor ou administração? Há integração com base institucional? (não foi falado na entrevista)
8. **E-mail:** qual endereço é usado (institucional)? O que fazer se o e-mail falhar — a reserva vale mesmo assim?
9. **"Uma reserva por refeição":** confirma que o limite é por pessoa por refeição por dia, e que almoço + jantar no mesmo dia são permitidos? (a cliente disse isso, mas vale confirmar a regra exata)
10. **Limite de quatro reservas futuras:** o limite conta apenas reservas futuras ainda não iniciadas? Reservas do dia em andamento contam?
11. **Relatório da cozinha:** com que frequência e em que formato a cozinha precisa desse relatório (por dia? por refeição? tempo real ou consolidado após o prazo)?
12. **Mil usuários simultâneos:** esse número é o pico real esperado ou uma margem de segurança? Há expectativa de crescimento?

---

Se quiser, posso formatar as histórias em uma tabela ou priorizá-las (ex.: MoSCoW) para a próxima reunião.
