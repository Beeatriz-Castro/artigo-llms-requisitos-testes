# RU Agendado: análise de requisitos

## 1. Histórias de usuário

**Papéis citados na entrevista:** estudante, servidor (professor ou técnico) e administração do RU. Quando uma história vale para estudantes e servidores, uso **"usuário"**.

### HU01 – Reservar refeição
**Como** usuário, **quero** reservar uma refeição escolhendo o dia, o tipo (almoço ou jantar) e o prato (tradicional ou vegetariano), **para** ter minha refeição garantida e ajudar o RU a não desperdiçar comida.

- **Dado** um usuário dentro do prazo e com vaga disponível, **quando** ele escolhe dia, refeição e prato e confirma, **então** a reserva é registrada.
- **Dado** um domingo, **quando** o usuário tenta reservar, **então** o sistema não oferece refeições, porque o RU está fechado.
- **Dado** um sábado, **quando** o usuário tenta reservar, **então** só o almoço aparece, porque não há jantar no sábado.

### HU02 – Respeitar o prazo de reserva
**Como** administração, **quero** que as reservas só sejam aceitas dentro dos prazos, **para** que a cozinha feche a conta a tempo.

- **Dado** um almoço de hoje, **quando** o usuário tenta reservar depois das 9h, **então** o sistema recusa.
- **Dado** um jantar de hoje, **quando** o usuário tenta reservar depois das 15h, **então** o sistema recusa.
- **Dado** que hoje é segunda, **quando** o usuário tenta reservar uma refeição posterior à segunda seguinte, **então** o sistema recusa. O limite é de 7 dias.

### HU03 – Restringir o que cada perfil pode reservar
**Como** administração, **quero** que servidores reservem apenas almoços de segunda a sexta, **para** cumprir a regra de que o jantar e o sábado são subsidiados só para estudantes.

- **Dado** um servidor, **quando** ele tenta reservar um jantar, **então** o sistema recusa.
- **Dado** um servidor, **quando** ele tenta reservar o almoço de sábado, **então** o sistema recusa.
- **Dado** um estudante, **quando** ele reserva um jantar ou o almoço de sábado, **então** o sistema aceita, desde que as demais regras sejam cumpridas.

### HU04 – Impedir reservas duplicadas
**Como** administração, **quero** que cada pessoa tenha no máximo uma reserva por refeição, **para** impedir que alguém pegue comida para terceiros.

- **Dado** um usuário que já reservou o almoço de um dia, **quando** ele tenta reservar outro almoço para o mesmo dia, **então** o sistema recusa.
- **Dado** um estudante que reservou o almoço de um dia, **quando** ele reserva o jantar do mesmo dia, **então** o sistema aceita.

### HU05 – Definir vagas por refeição
**Como** administração, **quero** definir o número de vagas de cada refeição, **para** adequar a oferta à equipe e ao estoque.

- **Dado** um membro da administração, **quando** ele define as vagas de uma refeição, **então** esse número passa a valer como limite.
- **Dado** uma refeição com todas as vagas ocupadas, **quando** um usuário tenta reservar, **então** o sistema recusa e informa que as vagas acabaram.

### HU06 – Limitar reservas futuras
**Como** administração, **quero** que cada pessoa tenha no máximo 4 refeições reservadas à frente, **para** evitar que alguém reserve muitas refeições e não apareça.

- **Dado** um usuário com 4 reservas futuras, **quando** ele tenta fazer a 5ª, **então** o sistema recusa.
- **Dado** um usuário com 4 reservas, **quando** uma delas começa a ser servida (11h para o almoço, 17h para o jantar), **então** ele pode fazer uma nova reserva.
- **Dado** um usuário com 4 reservas, **quando** ele cancela uma delas, **então** ele pode fazer uma nova reserva.

### HU07 – Cancelar a própria reserva
**Como** usuário, **quero** cancelar minha reserva, **para** liberar a vaga quando eu não puder ir.

- **Dado** uma reserva de almoço, **quando** o usuário cancela até as 9h do dia, **então** a reserva é cancelada e a vaga é liberada.
- **Dado** uma reserva de jantar, **quando** o usuário tenta cancelar depois das 15h do dia, **então** o sistema recusa.

### HU08 – Cancelar uma refeição pela administração
**Como** administração, **quero** cancelar uma refeição a qualquer momento, inclusive em cima da hora, **para** lidar com imprevistos como falta de gás.

- **Dado** uma refeição com reservas, **quando** a administração a cancela, mesmo depois do prazo dos usuários, **então** a refeição e as reservas dela ficam canceladas.

### HU09 – Receber confirmação por e-mail
**Como** usuário, **quero** receber a confirmação da reserva no meu e-mail, **para** ter um comprovante com os dados da refeição.

- **Dado** uma reserva concluída, **quando** ela é registrada, **então** o usuário recebe um e-mail com o dia, a refeição e o prato.

### HU10 – Consultar as próprias reservas
**Como** usuário, **quero** ver as minhas reservas, **para** acompanhar o que reservei.

- **Dado** um usuário autenticado, **quando** ele acessa suas reservas, **então** vê só as dele, nunca as de outras pessoas.

### HU11 – Ver a quantidade de pratos por refeição
**Como** cozinha/administração, **quero** saber quantos pratos tradicionais e vegetarianos sairão em cada refeição de cada dia, **para** planejar a produção.

- **Dado** uma refeição de um dia, **quando** a administração consulta, **então** o sistema mostra o total de pratos tradicionais e o total de vegetarianos.

### HU12 – Ver a lista nominal de reservas
**Como** administração, **quero** ver a lista com o nome de quem reservou, **para** acompanhar as reservas.

- **Dado** um membro da administração, **quando** ele consulta uma refeição, **então** vê os nomes de quem reservou.
- **Dado** um estudante ou servidor, **quando** ele tenta acessar essa lista, **então** o acesso é negado.

> **Histórias ainda incompletas, a confirmar com a cliente:** prioridade para alunos da assistência estudantil, consequência para quem reserva e não comparece, atendimento de restrições alimentares e funcionamento em feriados e semanas de evento. A cliente pediu essas coisas, mas não explicou como devem funcionar. Por isso não escrevi critérios de aceitação para elas; estão na seção 3.

## 2. Requisitos não funcionais

- **RNF01 – Desempenho e disponibilidade:** o sistema deve aguentar pelo menos 1.000 usuários simultâneos sem cair, principalmente perto das 9h.
- **RNF02 – Privacidade e controle de acesso:** só a administração vê a lista nominal de reservas. Cada usuário vê apenas as próprias reservas.
- **RNF03 – Acessibilidade:** o sistema deve funcionar com leitores de tela em celulares, porque há alunos cegos entre os usuários.
- **RNF04 – Uso em celular:** derivado do RNF03, já que os alunos acessam pelo celular.
- **RNF05 – Correção sob concorrência:** o limite de vagas não pode ser ultrapassado, mesmo com muitas reservas ao mesmo tempo. Isso decorre da frase "acabou a vaga, acabou", somada ao pico das 9h.
- **RNF06 – Horário de referência:** os prazos (9h, 15h, 11h e 17h) devem seguir o horário oficial local do servidor, e não o relógio do aparelho do usuário.

## 3. Dúvidas para a próxima reunião

**Prioridade da assistência estudantil**
1. Como funciona a prioridade? Seria uma cota de vagas reservada, um prazo de reserva antecipado, uma isenção do limite de 4 refeições ou outra coisa?
2. Como o sistema fica sabendo quem é da assistência estudantil? Há alguma base de dados que possamos consultar?

**Quem reserva e não comparece**
3. Que consequência deve ser aplicada: bloqueio temporário, advertência, perda de prioridade?
4. Como o comparecimento será registrado? Existe alguma forma de validação na entrada, como QR code, carteirinha ou lista?

**Restrições alimentares**
5. O usuário informa a restrição no cadastro ou em cada reserva?
6. Haverá pratos específicos para essas pessoas ou a informação só vai para a cozinha?

**Vagas e prazos**
7. As vagas são contadas por refeição no total ou separadamente para o prato tradicional e o vegetariano?
8. O limite de 7 dias inclui a segunda-feira seguinte? O exemplo citado sugere que sim, mas isso daria 8 dias de calendário.
9. A reserva pode ser feita até o fim do dia limite ou só até o mesmo horário de hoje?
10. Quem define as vagas, com que antecedência e o que acontece se o número diminuir depois de já haver reservas?

**Cancelamento pela administração**
11. Além do Instagram, os usuários afetados devem receber e-mail quando a administração cancelar uma refeição?
12. Uma reserva cancelada pela administração libera a pessoa no limite de 4 refeições?
13. Há outros cancelamentos além da refeição inteira, como cancelar a reserva de uma única pessoa?

**Feriados e eventos**
14. A administração vai configurar no sistema os dias fechados, horários diferentes e vagas especiais? Com quanta antecedência isso acontece?

**Acesso e cadastro**
15. Como os usuários fazem login? Há integração com o sistema acadêmico ou institucional, de onde viria o perfil de estudante ou servidor?
16. Qual e-mail recebe as confirmações: o institucional ou um informado pelo usuário?
17. Quem faz parte da "administração" e todos têm as mesmas permissões?

**Outros pontos**
18. O usuário pode trocar o prato de uma reserva já feita?
19. O e-mail deve ser enviado também quando a reserva é cancelada?
20. Há outras restrições de perfil? Por exemplo, existem outros tipos de usuário, como visitantes ou terceirizados?
21. Os relatórios da cozinha precisam ser exportados ou impressos? Precisam de algum histórico, como estatísticas de desperdício ou de faltas?

Quer que eu transforme isto em um documento compartilhável para levar à reunião com a Sra. Fátima?
