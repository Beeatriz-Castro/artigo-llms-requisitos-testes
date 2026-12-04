Com base **apenas** na transcrição da entrevista, segue o levantamento.

---

## 1) Histórias de usuário com critérios de aceitação

### HU01 — Reservar refeição
**Como** aluno, **quero** reservar uma refeição escolhendo o dia, se é almoço ou jantar e se quero o prato tradicional ou vegetariano, **para** garantir minha refeição no RU.

**Critérios de aceitação**
- Dado que o aluno está autenticado, quando ele seleciona dia, tipo de refeição (almoço ou jantar) e tipo de prato (tradicional ou vegetariano), então o sistema registra a reserva.
- Dado que o aluno tenta reservar para domingo, quando confirma a reserva, então o sistema não permite (RU fechado).
- Dado que o aluno tenta reservar jantar, quando confirma, então o sistema só permite se ele for estudante.

---

### HU02 — Reservar como servidor
**Como** servidor (ou professor/técnico), **quero** reservar apenas o almoço, **para** garantir minha refeição no RU.

**Critérios de aceitação**
- Dado que o usuário é servidor, quando tenta reservar o almoço, então o sistema permite.
- Dado que o usuário é servidor, quando tenta reservar o jantar, então o sistema não permite.
- Dado que o usuário é servidor e é sábado, quando tenta reservar, então o sistema não permite (sábado é só para estudantes).

---

### HU03 — Acompanhar reservas (administração)
**Como** membro da administração do RU, **quero** acompanhar as reservas, **para** saber quantas pessoas virão em cada refeição.

**Critérios de aceitação**
- Dado que o usuário é da administração, quando acessa o sistema, então ele pode visualizar as reservas.
- Dado que o usuário é da administração, quando acessa, então ele não realiza reservas.

---

### HU04 — Limite de vagas por refeição
**Como** administração do RU, **quero** definir um número de vagas por refeição, **para** controlar a quantidade de comida conforme equipe e estoque.

**Critérios de aceitação**
- Dado que uma refeição tem número de vagas definido, quando as vagas se esgotam, então o sistema para de aceitar novas reservas para aquela refeição.

---

### HU05 — Uma reserva por refeição por pessoa
**Como** administração do RU, **quero** impedir que a mesma pessoa reserve duas vezes a mesma refeição, **para** evitar que alguém pegue comida para outra pessoa.

**Critérios de aceitação**
- Dado que uma pessoa já tem reserva para o almoço de um dia, quando tenta reservar novamente o almoço do mesmo dia, então o sistema não permite.
- Dado que uma pessoa tem reserva de almoço em um dia, quando reserva o jantar do mesmo dia, então o sistema permite.

---

### HU06 — Limite de quatro refeições futuras
**Como** administração do RU, **quero** limitar cada pessoa a no máximo quatro refeições reservadas para frente, **para** evitar reservas em excesso sem comparecimento.

**Critérios de aceitação**
- Dado que uma pessoa já tem quatro refeições futuras reservadas, quando tenta reservar uma quinta, então o sistema não permite.
- Dado que a refeição de uma reserva começa a ser servida, quando isso ocorre, então uma vaga no limite de reservas futuras é liberada.
- Dado que a pessoa cancela uma reserva, quando o cancelamento é feito, então uma vaga no limite é liberada.

---

### HU07 — Cancelar reserva (usuário)
**Como** usuário, **quero** cancelar minha reserva até o horário limite, **para** liberar a vaga caso não possa comparecer.

**Critérios de aceitação**
- Dado que é antes das 9h, quando o usuário cancela uma reserva de almoço do mesmo dia, então o sistema permite.
- Dado que é antes das 15h, quando o usuário cancela uma reserva de jantar do mesmo dia, então o sistema permite.
- Dado que o horário limite já passou, quando o usuário tenta cancelar, então o sistema não permite.

---

### HU08 — Cancelar reserva (administração)
**Como** administração do RU, **quero** cancelar reservas a qualquer momento, **para** lidar com imprevistos como falta de gás.

**Critérios de aceitação**
- Dado que o usuário é da administração, quando cancela uma reserva, então o sistema permite mesmo após o horário limite.

---

### HU09 — Confirmação por e-mail
**Como** usuário, **quero** receber e-mail de confirmação da reserva, **para** ter registro do dia, refeição e prato reservados.

**Critérios de aceitação**
- Dado que uma reserva é feita, quando ela é registrada, então o sistema envia e-mail de confirmação com dia, refeição e prato.

---

### HU10 — Relatório para a cozinha
**Como** equipe da cozinha, **quero** saber, para cada refeição de cada dia, quantos pratos tradicionais e quantos vegetarianos serão servidos, **para** produzir a quantidade correta.

**Critérios de aceitação**
- Dado que existem reservas para uma refeição em um dia, quando a cozinha consulta, então o sistema mostra a contagem de pratos tradicionais e vegetarianos daquela refeição.

---

### HU11 — Atender restrições alimentares
**Como** usuário com restrição alimentar/alergia, **quero** que minha restrição seja considerada, **para** que o RU possa me atender.

**Critérios de aceitação**
- Dado que o usuário informa restrição alimentar/alergia, quando faz a reserva, então o sistema registra essa informação.

*(Observação: a entrevista não detalha como o atendimento à restrição funciona — ver dúvidas.)*

---

### HU12 — Prioridade para assistência estudantil
**Como** aluno da assistência estudantil, **quero** ter prioridade na reserva, **para** garantir minha refeição, já que dependo do RU.

**Critérios de aceitação**
- Dado que o aluno é da assistência estudantil, quando concorre a uma vaga, então o sistema aplica prioridade a ele.

*(Observação: a forma exata da prioridade não foi definida — ver dúvidas.)*

---

### HU13 — Acesso restrito às listas
**Como** administração do RU, **quero** que somente a administração veja a lista de quem reservou, **para** preservar a privacidade dos usuários.

**Critérios de aceitação**
- Dado que o usuário é da administração, quando consulta, então ele vê a lista de reservas.
- Dado que o usuário é aluno, quando consulta, então ele vê apenas as próprias reservas.

---

### HU14 — Acessibilidade com leitor de tela
**Como** aluno cego, **quero** usar o sistema com leitor de tela no celular, **para** conseguir fazer minhas reservas.

**Critérios de aceitação**
- Dado que o usuário utiliza leitor de tela no celular, quando navega e realiza uma reserva, então o sistema é operável pelo leitor de tela.

---

### HU15 — Avisos de funcionamento especial
**Como** administração do RU, **quero** registrar/avisar mudanças de funcionamento em feriados e semanas de evento, **para** informar os usuários.

**Critérios de aceitação**
- Dado que há feriado ou semana de evento com funcionamento alterado, quando a administração registra o aviso, então o sistema apresenta essa informação.

*(Observação: o canal de aviso não foi definido na entrevista — ver dúvidas.)*

---

## 2) Requisitos não funcionais

- **Desempenho/capacidade:** o sistema deve suportar pelo menos mil pessoas acessando simultaneamente (pico próximo das 9h) sem cair.
- **Segurança/privacidade:** a lista com o nome de quem reservou deve ser visível apenas para a administração; o aluno vê apenas suas próprias reservas.
- **Acessibilidade:** o sistema deve funcionar com leitor de tela em celular (atender usuários cegos).
- **Disponibilidade/robustez:** o sistema não pode cair no horário de pico de acessos.
- **Canal de notificação:** envio de e-mail de confirmação a cada reserva.
- **Regras temporais (restrições de negócio):** horários-limite de reserva (9h almoço, 15h jantar) e janela máxima de 7 dias à frente.

---

## 3) Dúvidas para a próxima reunião

1. **Prioridade da assistência estudantil:** como ela deve funcionar na prática? Reserva antecipada? Percentual de vagas reservadas? Critério de desempate? A prioridade vale sobre o limite de vagas esgotadas?
2. **Consequência para quem reserva e não comparece:** qual deve ser a penalidade (bloqueio, advertência, perda de prioridade)? Por quanto tempo? Como o sistema identifica a falta (marcação na entrega)?
3. **Restrições alimentares/alergias:** como o sistema deve atender? Cadastro prévio da restrição? O prato é adaptado? Precisa avisar a cozinha separadamente? Quantos tipos de restrição?
4. **Cancelamento pela administração:** além de falta de gás, quais outros motivos? O usuário deve ser notificado? Por qual canal (além do Instagram)?
5. **Avisos de feriado/evento:** por qual canal o sistema deve avisar (e-mail, tela inicial, app)? Quem cadastra? Com quanta antecedência?
6. **Definição de vagas por refeição:** quem define e com que frequência? As vagas são por tipo de prato (tradicional/vegetariano) ou totais por refeição?
7. **Identificação do perfil do usuário:** como o sistema sabe quem é aluno, servidor, professor, técnico e aluno da assistência estudantil? Há integração com base institucional?
8. **Regra dos 7 dias:** "se hoje é segunda, dá pra reservar até a outra segunda" — confirmar se a janela é de 7 dias corridos contados a partir do dia atual, inclusive.
9. **E-mail:** qual remetente/domínio? Deve haver reenvio ou consulta da confirmação no sistema?
10. **Sábado:** confirmar que no sábado apenas estudantes podem reservar almoço, e que não há jantar.
11. **Público da administração:** quem exatamente são os usuários administrativos e quais perfis de acesso existem (só visualização ou também configuração de vagas/avisos)?
12. **Relatório da cozinha:** a cozinha acessa o sistema diretamente ou recebe o relatório por outro meio? Com que antecedência precisa da contagem?
