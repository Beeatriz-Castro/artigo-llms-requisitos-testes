# Análise de Requisitos — Sistema "RU Agendado"

## (1) Histórias de Usuário com Critérios de Aceitação

### HU01 — Reserva de refeição pelo aluno
**Como** aluno, **quero** reservar uma refeição escolhendo dia, tipo de refeição (almoço/jantar) e prato (tradicional/vegetariano), **para** garantir minha refeição sem depender da fila.

**Critérios de aceitação:**
- Dado que estou autenticado como aluno, quando seleciono dia, refeição e prato, então o sistema registra a reserva e me envia confirmação por e-mail com dia, refeição e prato.
- Dado que escolho almoço, quando tento reservar após as 09h do mesmo dia, então o sistema recusa a reserva.
- Dado que escolho jantar, quando tento reservar após as 15h do mesmo dia, então o sistema recusa a reserva.
- Dado que hoje é segunda-feira, quando tento reservar para uma data além da próxima segunda-feira (mais de 7 dias), então o sistema recusa a reserva.
- Dado que escolho almoço em um domingo, quando tento reservar, então o sistema recusa a reserva (RU fechado).
- Dado que escolho jantar em um sábado, quando tento reservar, então o sistema recusa a reserva (RU não abre à noite no sábado).

### HU02 — Reserva de refeição pelo servidor
**Como** servidor (professor ou técnico), **quero** reservar apenas o almoço, **para** garantir minha refeição no RU.

**Critérios de aceitação:**
- Dado que estou autenticado como servidor, quando tento reservar jantar, então o sistema recusa a reserva (jantar é subsidiado apenas para estudantes).
- Dado que estou autenticado como servidor, quando tento reservar almoço em um sábado, então o sistema recusa a reserva (sábado é exclusivo para estudantes).
- Dado que estou autenticado como servidor, quando reservo almoço em dia útil dentro do prazo, então o sistema registra a reserva e envia confirmação por e-mail.

### HU03 — Restrição a uma reserva por refeição por pessoa
**Como** administração do RU, **quero** impedir que a mesma pessoa reserve duas vezes a mesma refeição no mesmo dia, **para** evitar que alguém pegue comida para terceiros.

**Critérios de aceitação:**
- Dado que já tenho uma reserva de almoço para um dia, quando tento reservar outro almoço para o mesmo dia, então o sistema recusa a reserva.
- Dado que tenho reserva de almoço para um dia, quando reservo jantar para o mesmo dia, então o sistema permite a reserva.

### HU04 — Limite de reservas futuras por pessoa
**Como** administração do RU, **quero** limitar cada pessoa a no máximo quatro refeições reservadas para frente, **para** reduzir o desperdício e o absenteísmo.

**Critérios de aceitação:**
- Dado que tenho quatro reservas futuras ativas, quando tento fazer uma quinta reserva, então o sistema recusa a reserva.
- Dado que tenho quatro reservas futuras e uma refeição começa a ser servida, quando tento fazer nova reserva, então o sistema permite (a vaga foi liberada).
- Dado que tenho quatro reservas futuras e cancelo uma, quando tento fazer nova reserva, então o sistema permite.

### HU05 — Controle de vagas por refeição
**Como** administração do RU, **quero** definir o número de vagas de cada refeição, **para** que o sistema pare de aceitar reservas quando a capacidade for atingida.

**Critérios de aceitação:**
- Dado que uma refeição tem N vagas e N reservas confirmadas, quando alguém tenta reservar essa refeição, então o sistema recusa e informa que não há vagas.
- Dado que uma vaga é liberada por cancelamento, quando alguém tenta reservar, então o sistema permite a reserva.

### HU06 — Cancelamento de reserva pelo usuário
**Como** usuário (aluno ou servidor), **quero** cancelar minha reserva até o horário-limite, **para** liberar a vaga caso não possa comparecer.

**Critérios de aceitação:**
- Dado que tenho reserva de almoço, quando cancelo antes das 09h do dia da refeição, então o sistema cancela e libera a vaga.
- Dado que tenho reserva de jantar, quando cancelo antes das 15h do dia da refeição, então o sistema cancela e libera a vaga.
- Dado que tenho reserva de almoço e já passou das 09h, quando tento cancelar, então o sistema recusa o cancelamento.

### HU07 — Cancelamento pela administração
**Como** administração do RU, **quero** cancelar reservas a qualquer momento, inclusive em cima da hora, **para** lidar com imprevistos (ex.: falta de gás).

**Critérios de aceitação:**
- Dado que sou administração, quando cancelo uma reserva fora do horário-limite do usuário, então o sistema permite o cancelamento e libera a vaga.
- Dado que a administração cancela reservas de uma refeição, quando isso ocorre, então o sistema registra o cancelamento (e o aviso aos usuários é feito pelo Instagram do RU, conforme informado).

### HU08 — Prioridade para alunos da assistência estudantil
**Como** aluno da assistência estudantil, **quero** ter prioridade na reserva, **para** garantir minha refeição por depender do RU.

**Critérios de aceitação:**
- *(Pendente de definição — ver dúvidas. Critério provisório:)* Dado que sou aluno da assistência estudantil, quando as vagas de uma refeição se esgotam, então o sistema preserva/prioriza meu acesso à vaga conforme regra a ser definida pela cliente.

### HU09 — Confirmação de reserva por e-mail
**Como** usuário, **quero** receber e-mail de confirmação com dia, refeição e prato, **para** ter comprovação e lembrete da minha reserva.

**Critérios de aceitação:**
- Dado que faço uma reserva com sucesso, quando ela é registrada, então o sistema envia e-mail com dia, refeição e prato.
- Dado que o e-mail é enviado, quando o usuário o recebe, então ele contém a identificação do prato (tradicional ou vegetariano).

### HU10 — Relatório de quantidades para a cozinha
**Como** equipe da cozinha, **quero** saber, para cada refeição de cada dia, quantos pratos tradicionais e quantos vegetarianos serão servidos, **para** dimensionar a produção e reduzir desperdício.

**Critérios de aceitação:**
- Dado que existem reservas para uma refeição em um dia, quando consulto o relatório, então vejo a contagem de pratos tradicionais e vegetarianos daquela refeição.
- Dado que uma reserva é feita ou cancelada, quando consulto o relatório, então a contagem reflete o estado atualizado.

### HU11 — Registro de restrições alimentares
**Como** usuário com restrição alimentar/alergia, **quero** informar minha restrição, **para** que o RU possa me atender adequadamente.

**Critérios de aceitação:**
- Dado que sou usuário, quando informo minha restrição alimentar, então o sistema registra a informação associada ao meu perfil. *(Detalhamento pendente — ver dúvidas.)*

### HU12 — Visualização de reservas pelo usuário
**Como** usuário, **quero** ver apenas as minhas reservas, **para** acompanhar e gerenciar o que reservei.

**Critérios de aceitação:**
- Dado que estou autenticado como aluno ou servidor, quando acesso minhas reservas, então vejo somente as reservas do meu próprio perfil.

### HU13 — Visualização da lista de reservas pela administração
**Como** administração, **quero** ver a lista com o nome de quem reservou cada refeição, **para** operar e fiscalizar o RU.

**Critérios de aceitação:**
- Dado que estou autenticado como administração, quando acesso a lista de uma refeição, então vejo os nomes de todos que reservaram.
- Dado que estou autenticado como aluno ou servidor, quando tento acessar a lista de reservas de terceiros, então o sistema nega o acesso.

### HU14 — Consequência por não comparecimento (no-show)
**Como** administração do RU, **quero** que quem reserva e não comparece tenha alguma consequência, **para** que as reservas sejam levadas a sério.

**Critérios de aceitação:**
- *(Pendente de definição — ver dúvidas. A cliente afirmou a necessidade, mas não definiu a consequência nem como o comparecimento é registrado.)*

---

## (2) Requisitos Não Funcionais

| ID | Categoria | Requisito |
|----|-----------|-----------|
| RNF01 | Desempenho/Escalabilidade | O sistema deve suportar pelo menos 1.000 usuários simultâneos no pico (próximo das 09h) sem cair. |
| RNF02 | Acessibilidade | O sistema deve funcionar com leitores de tela em celular (usuários cegos). |
| RNF03 | Segurança/Privacidade | A lista nominal de reservas deve ser visível apenas para a administração; o aluno vê apenas as próprias reservas. |
| RNF04 | Disponibilidade/Operação | O funcionamento pode variar em feriados e semanas de evento, com aviso prévio pela administração (comunicação via Instagram do RU). |
| RNF05 | Plataforma | Deve ser acessível pelo celular (uso de leitor de tela no celular citado pela cliente). *(Inferido do contexto de uso mobile.)* |

---

## (3) Dúvidas para a Próxima Reunião

1. **Prioridade da assistência estudantil:** como ela deve funcionar na prática? Reserva antecipada exclusiva? Percentual de vagas reservadas? Critério de desempate quando as vagas acabam? Como o sistema identifica quem é da assistência estudantil?
2. **Consequência por não comparecimento (no-show):** qual é a penalidade (bloqueio temporário, perda de prioridade etc.)? Como o sistema saberá que a pessoa não compareceu — haverá registro de presença na catraca/balcão?
3. **Restrições alimentares/alergias:** quais restrições precisam ser tratadas? O sistema deve filtrar/adequar o prato? Precisa haver prato específico? A cozinha precisa de relatório de restrições por refeição?
4. **Definição de vagas:** quem cadastra o número de vagas por refeição e com que antecedência? As vagas são por tipo de prato (tradicional vs. vegetariano) ou por refeição como um todo?
5. **Cancelamento pela administração:** além do Instagram, o sistema deve notificar os usuários afetados (e-mail/app)? Com que antecedência mínima?
6. **Autenticação e perfis:** como os usuários se autenticam (credenciais institucionais)? Como a administração é cadastrada? Há distinção entre aluno, servidor e assistência estudantil no cadastro?
7. **Feriados e eventos:** a administração precisa cadastrar no sistema os dias de funcionamento especial, ou o aviso é apenas externo (Instagram)?
8. **Confirmação por e-mail:** qual é o remetente/SMTP institucional? Deve haver lembrete antes da refeição ou apenas a confirmação no ato da reserva?
9. **Relatório da cozinha:** com que frequência e em que formato a cozinha precisa da contagem (tempo real, fechamento por horário-limite, exportação)? Quem tem acesso?
10. **Regra dos 7 dias:** confirmar se a contagem é sempre "hoje + 7 dias corridos" incluindo o dia atual, e como fica em semanas com feriado.
