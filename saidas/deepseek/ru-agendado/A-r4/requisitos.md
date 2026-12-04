Com base apenas no que foi dito na entrevista, seguem os artefatos solicitados.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Reserva de refeição pelo aluno
**Como** aluno, **quero** reservar uma refeição escolhendo o dia, se é almoço ou jantar e se quero o prato tradicional ou vegetariano, **para** garantir minha refeição no RU.

**Critérios de aceitação:**
- Dado que sou aluno, quando acesso o sistema, então posso escolher o dia, o tipo de refeição (almoço ou jantar) e o prato (tradicional ou vegetariano).
- Dado que escolhi uma refeição disponível, quando confirmo a reserva, então o sistema registra minha reserva.
- Dado que a refeição escolhida não tem mais vagas, quando tento reservar, então o sistema não aceita a reserva.

---

### HU02 — Reserva de almoço pelo servidor
**Como** servidor (professor ou técnico), **quero** reservar apenas o almoço, **para** garantir minha refeição no RU.

**Critérios de aceitação:**
- Dado que sou servidor, quando acesso o sistema, então posso reservar apenas o almoço.
- Dado que sou servidor, quando tento reservar o jantar, então o sistema não permite a reserva.
- Dado que sou servidor e é sábado, quando tento reservar, então o sistema não permite a reserva.

---

### HU03 — Acompanhamento pela administração
**Como** membro da administração do RU, **quero** acompanhar as reservas, **para** saber quantas pessoas virão em cada refeição.

**Critérios de aceitação:**
- Dado que sou da administração, quando acesso o sistema, então não posso fazer reservas.
- Dado que sou da administração, quando acesso o sistema, então posso acompanhar as reservas feitas.

---

### HU04 — Limite de uma reserva por refeição por pessoa
**Como** administração do RU, **quero** impedir que a mesma pessoa reserve duas vezes a mesma refeição no mesmo dia, **para** evitar que alguém pegue comida para outra pessoa.

**Critérios de aceitação:**
- Dado que já tenho uma reserva de almoço para um dia, quando tento reservar outro almoço no mesmo dia, então o sistema não permite.
- Dado que tenho reserva de almoço em um dia, quando reservo o jantar do mesmo dia, então o sistema permite.

---

### HU05 — Limite de quatro refeições futuras por pessoa
**Como** administração do RU, **quero** limitar cada pessoa a no máximo quatro refeições reservadas para frente, **para** evitar que alguém reserve a semana inteira e não apareça.

**Critérios de aceitação:**
- Dado que já tenho quatro refeições futuras reservadas, quando tento fazer uma nova reserva, então o sistema não permite.
- Dado que tenho quatro refeições futuras reservadas e uma delas começa a ser servida, quando tento fazer uma nova reserva, então o sistema permite.
- Dado que tenho quatro refeições futuras reservadas e cancelo uma delas, quando tento fazer uma nova reserva, então o sistema permite.

---

### HU06 — Janela de antecedência para reserva
**Como** aluno ou servidor, **quero** reservar com no máximo sete dias de antecedência e dentro do horário limite, **para** que a cozinha consiga fechar a conta.

**Critérios de aceitação:**
- Dado que hoje é segunda-feira, quando tento reservar para a próxima segunda-feira, então o sistema permite.
- Dado que hoje é segunda-feira, quando tento reservar para uma data além de sete dias, então o sistema não permite.
- Dado que quero reservar o almoço, quando tento reservar após as nove da manhã do mesmo dia, então o sistema não permite.
- Dado que quero reservar o jantar, quando tento reservar após as três da tarde do mesmo dia, então o sistema não permite.

---

### HU07 — Cancelamento de reserva pelo usuário
**Como** aluno ou servidor, **quero** cancelar minha reserva até o horário limite, **para** liberar a vaga para outra pessoa.

**Critérios de aceitação:**
- Dado que tenho uma reserva de almoço, quando cancelo até as nove da manhã do mesmo dia, então o sistema cancela a reserva e libera a vaga.
- Dado que tenho uma reserva de jantar, quando cancelo até as três da tarde do mesmo dia, então o sistema cancela a reserva e libera a vaga.
- Dado que tenho uma reserva de almoço, quando tento cancelar após as nove da manhã do mesmo dia, então o sistema não permite o cancelamento.

---

### HU08 — Cancelamento pela administração
**Como** membro da administração do RU, **quero** cancelar reservas a qualquer momento, inclusive em cima da hora, **para** lidar com imprevistos como falta de gás.

**Critérios de aceitação:**
- Dado que sou da administração, quando cancelo uma reserva, então o sistema permite o cancelamento independentemente do horário.
- Dado que a administração cancelou reservas por imprevisto, quando o cancelamento é feito, então a administração avisa no Instagram do RU (processo externo ao sistema).

---

### HU09 — Confirmação por e-mail
**Como** pessoa que fez a reserva, **quero** receber um e-mail de confirmação com dia, refeição e prato, **para** ter comprovação da minha reserva.

**Critérios de aceitação:**
- Dado que faço uma reserva, quando a reserva é registrada, então o sistema envia e-mail de confirmação para o meu e-mail com dia, refeição e prato.

---

### HU10 — Informação para a cozinha
**Como** cozinha do RU, **quero** saber, para cada refeição de cada dia, quantos pratos tradicionais e quantos vegetarianos vão sair, **para** planejar o preparo.

**Critérios de aceitação:**
- Dado que existem reservas para uma refeição em um dia, quando a cozinha consulta, então o sistema informa a quantidade de pratos tradicionais e de pratos vegetarianos dessa refeição.

---

### HU11 — Prioridade para aluno da assistência estudantil
**Como** aluno da assistência estudantil, **quero** ter prioridade na reserva, **para** garantir minha refeição, já que dependo do RU.

**Critérios de aceitação:**
- Dado que sou aluno da assistência estudantil, quando faço uma reserva, então o sistema aplica prioridade sobre os demais (regra de prioridade a definir — ver dúvidas).

---

### HU12 — Controle de vagas por refeição
**Como** administração do RU, **quero** definir um número de vagas por refeição, **para** limitar as reservas conforme equipe e estoque.

**Critérios de aceitação:**
- Dado que uma refeição tem um número de vagas definido, quando as vagas se esgotam, então o sistema para de aceitar reservas para essa refeição.

---

### HU13 — Restrição alimentar / alergia
**Como** pessoa com restrição alimentar ou alergia, **quero** que minha restrição seja considerada, **para** que o RU possa me atender.

**Critérios de aceitação:**
- Dado que tenho restrição alimentar ou alergia, quando faço uma reserva, então o sistema registra essa informação (fluxo a detalhar — ver dúvidas).

---

### HU14 — Visibilidade das reservas
**Como** aluno, **quero** ver apenas as minhas reservas, **para** acompanhar o que reservei.

**Critérios de aceitação:**
- Dado que sou aluno, quando acesso o sistema, então vejo apenas as minhas reservas.
- Dado que sou da administração, quando acesso o sistema, então vejo a lista com o nome de quem reservou.

---

### HU15 — Acessibilidade com leitor de tela
**Como** aluno cego que usa leitor de tela no celular, **quero** usar o sistema com o leitor de tela, **para** conseguir fazer minhas reservas.

**Critérios de aceitação:**
- Dado que uso leitor de tela no celular, quando acesso o sistema, então consigo navegar e concluir uma reserva com o leitor de tela.

---

### HU16 — Funcionamento em feriados e semanas de evento
**Como** administração do RU, **quero** que o funcionamento do sistema possa mudar em feriados e semanas de evento, **para** refletir o funcionamento do RU nesses períodos.

**Critérios de aceitação:**
- Dado que é feriado ou semana de evento, quando o funcionamento do RU muda, então o sistema reflete essa mudança (regra a detalhar — ver dúvidas).

---

## (2) Requisitos não funcionais

1. **Desempenho / escalabilidade:** o sistema deve suportar pelo menos mil pessoas acessando simultaneamente perto das nove da manhã, sem cair.
2. **Segurança / controle de acesso:** a lista com o nome de quem reservou deve ser visível apenas para a administração; o aluno vê apenas as próprias reservas.
3. **Acessibilidade:** o sistema deve funcionar com leitor de tela no celular (para alunos cegos).
4. **Disponibilidade / confiabilidade:** o sistema não pode cair no pico de acessos (implícito no requisito de aguentar mil pessoas juntas).
5. **Usabilidade em dispositivos móveis:** o sistema deve funcionar no celular (mencionado o uso de leitor de tela no celular).
6. **Notificação por e-mail:** envio de e-mail de confirmação a cada reserva (pode ser tratado como funcional ou não funcional; aqui listado como requisito de comunicação).
7. **Flexibilidade de configuração:** o sistema deve permitir refletir mudanças de funcionamento em feriados e semanas de evento.

---

## (3) Dúvidas para a próxima reunião com a cliente

1. **Prioridade da assistência estudantil:** como exatamente a prioridade deve funcionar? (reserva garantida? percentual de vagas reservadas? prioridade na fila quando as vagas acabam? o que acontece se a prioridade não for suficiente?)
2. **Consequência para quem reserva e não comparece:** qual deve ser a consequência (bloqueio temporário, perda de prioridade, registro de faltas)? Por quantas faltas? Como o sistema saberá que a pessoa não compareceu?
3. **Restrição alimentar / alergia:** como o sistema deve tratar? (campo no cadastro? aviso à cozinha? restrição por prato? necessidade de prato especial?)
4. **Definição de vagas por refeição:** quem define e com que antecedência? As vagas podem ser diferentes entre almoço e jantar, dias da semana e pratos (tradicional/vegetariano)?
5. **Feriados e semanas de evento:** como o sistema deve se comportar? (bloquear reservas? mudar horários? mudar cardápio? quem configura?)
6. **Cancelamento pela administração:** o usuário deve ser notificado do cancelamento? Por qual canal (e-mail, sistema)?
7. **Comunicação no Instagram:** o aviso no Instagram é feito manualmente pela administração ou o sistema deve se integrar? (confirmar que é processo externo)
8. **Cadastro e autenticação:** como os usuários são identificados (aluno, servidor, administração, assistência estudantil)? Haverá integração com base institucional?
9. **Janela de sete dias:** confirmar se a regra é "hoje + 7 dias" incluindo o dia atual ou não (exemplo: segunda até a outra segunda).
10. **Limite de quatro refeições futuras:** confirmar se o limite conta apenas refeições ainda não iniciadas e se o cancelamento libera vaga imediatamente.
11. **E-mail:** qual remetente, e o que fazer se o e-mail falhar? Haverá reenvio?
12. **Pratos:** o cardápio (tradicional/vegetariano) é fixo por refeição ou varia por dia? O sistema precisa exibir o cardápio?
13. **Acessibilidade:** há outros requisitos de acessibilidade além do leitor de tela (contraste, fontes, navegação por teclado)?
14. **Mil usuários simultâneos:** esse número é o pico real esperado ou uma margem de segurança? Há expectativa de crescimento?
