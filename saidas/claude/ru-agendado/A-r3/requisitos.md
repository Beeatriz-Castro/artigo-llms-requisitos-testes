# RU Agendado: análise de requisitos

## 1. Histórias de usuário

**HU01: Reservar refeição (estudante)**
Como estudante, quero reservar almoço ou jantar em um dia escolhido, com prato tradicional ou vegetariano, para garantir minha refeição no RU.

- Dado um estudante logado, quando ele escolhe uma data de segunda a sábado, o almoço e o prato tradicional e confirma dentro do prazo, então a reserva é registrada.
- Dado um estudante logado, quando ele escolhe jantar de segunda a sexta dentro do prazo, então a reserva é registrada.
- Dado que o dia escolhido é domingo, quando o estudante tenta reservar, então o sistema não oferece nenhuma refeição.
- Dado que o dia escolhido é sábado, quando o estudante tenta reservar o jantar, então o sistema não oferece essa opção.

**HU02: Reservar refeição (servidor)**
Como servidor (professor ou técnico), quero reservar o almoço, para garantir minha refeição no RU.

- Dado um servidor logado, quando ele reserva almoço de segunda a sexta dentro do prazo, então a reserva é registrada.
- Dado um servidor logado, quando ele tenta reservar um jantar, então o sistema recusa a reserva.
- Dado um servidor logado, quando ele tenta reservar o almoço de sábado, então o sistema recusa a reserva.

**HU03: Respeitar o prazo de reserva**
Como nutricionista, quero que as reservas fechem em um horário fixo, para que a cozinha feche a conta a tempo.

- Dado que são 9h01 do dia, quando alguém tenta reservar o almoço desse dia, então o sistema recusa a reserva.
- Dado que são 15h01 do dia, quando alguém tenta reservar o jantar desse dia, então o sistema recusa a reserva.
- Dado que hoje é segunda, quando alguém tenta reservar para a segunda seguinte, então o sistema aceita.
- Dado que hoje é segunda, quando alguém tenta reservar para a terça da semana seguinte, então o sistema recusa, porque passa de 7 dias.

**HU04: Uma reserva por refeição**
Como nutricionista, quero que cada pessoa tenha no máximo uma reserva por refeição, para evitar que alguém pegue comida para outra pessoa.

- Dado um usuário que já tem reserva para o almoço de um dia, quando ele tenta reservar outro almoço no mesmo dia, então o sistema recusa.
- Dado um usuário que já tem o almoço reservado, quando ele reserva o jantar do mesmo dia, então o sistema aceita.

**HU05: Limite de vagas**
Como administração do RU, quero definir o número de vagas de cada refeição, para não passar da capacidade da equipe e do estoque.

- Dado um administrador, quando ele define as vagas de uma refeição de um dia, então esse limite passa a valer para aquela refeição.
- Dado que as vagas de uma refeição se esgotaram, quando alguém tenta reservar, então o sistema recusa e informa que não há vagas.
- Dado que uma reserva foi cancelada, quando ela é cancelada, então a vaga volta a ficar disponível.

**HU06: Limite de reservas futuras**
Como nutricionista, quero que cada pessoa tenha no máximo 4 refeições reservadas à frente, para reduzir as reservas feitas sem intenção de comparecer.

- Dado um usuário com 4 reservas futuras, quando ele tenta fazer a 5ª, então o sistema recusa.
- Dado um usuário com 4 reservas futuras, quando uma delas começa a ser servida, então ele pode fazer uma nova reserva.
- Dado um usuário com 4 reservas futuras, quando ele cancela uma delas, então ele pode fazer uma nova reserva.

**HU07: Cancelar a própria reserva**
Como estudante ou servidor, quero cancelar minha reserva, para liberar a vaga quando eu não puder ir.

- Dado uma reserva de almoço, quando o usuário cancela até as 9h do dia, então a reserva é cancelada.
- Dado uma reserva de jantar, quando o usuário tenta cancelar depois das 15h do dia, então o sistema recusa o cancelamento.

**HU08: Cancelamento pela administração**
Como administração do RU, quero cancelar reservas a qualquer momento, para lidar com imprevistos como falta de gás.

- Dado uma refeição com reservas, quando um administrador a cancela, mesmo em cima da hora, então as reservas são canceladas.

**HU09: Confirmação por e-mail**
Como usuário, quero receber a confirmação da reserva por e-mail, para ter um comprovante.

- Dado que a reserva foi registrada, quando ela é concluída, então o sistema envia ao e-mail do usuário o dia, a refeição e o prato.

**HU10: Consultar minhas reservas**
Como usuário, quero ver as minhas reservas, para saber o que tenho agendado.

- Dado um usuário logado, quando ele abre suas reservas, então o sistema mostra apenas as reservas dele.

**HU11: Quantitativo para a cozinha**
Como equipe da cozinha, quero saber quantos pratos tradicionais e quantos vegetarianos sairão em cada refeição de cada dia, para preparar a quantidade certa.

- Dado reservas registradas para uma refeição, quando a cozinha consulta essa refeição, então o sistema mostra o total de pratos tradicionais e o total de vegetarianos.

**HU12: Lista nominal de reservas**
Como administração do RU, quero ver a lista com o nome de quem reservou, para acompanhar as reservas.

- Dado um administrador, quando ele consulta uma refeição, então o sistema mostra os nomes de quem reservou.
- Dado um estudante ou servidor, quando ele tenta acessar essa lista, então o sistema nega o acesso.

**Necessidades citadas que ainda não viram histórias completas** (dependem das dúvidas da seção 3):
- Prioridade para alunos da assistência estudantil.
- Consequência para quem reserva e não comparece.
- Atendimento a quem tem restrição alimentar ou alergia.
- Funcionamento diferente em feriados e semanas de evento.

## 2. Requisitos não funcionais

- **Desempenho e disponibilidade:** o sistema deve aguentar pelo menos mil usuários simultâneos sem cair, principalmente perto das 9h.
- **Acessibilidade:** o sistema deve funcionar com leitor de tela no celular, para atender usuários cegos.
- **Compatibilidade com celular:** o sistema deve ser utilizável no celular, já que foi citado o uso de leitor de tela no aparelho.
- **Privacidade e controle de acesso:** só a administração vê os nomes de quem reservou, e cada usuário vê apenas as próprias reservas.
- **Consistência:** o sistema não pode aceitar reservas além das vagas, mesmo com muitos acessos ao mesmo tempo.
- **Precisão de horário:** os prazos (9h, 15h e 7 dias) devem ser aplicados com base no relógio do servidor.
- **Notificação:** a confirmação por e-mail deve ser enviada para toda reserva feita.

## 3. Dúvidas para a próxima reunião

**Prioridade e penalidade**
1. Como funciona a prioridade da assistência estudantil? Pode ser uma cota de vagas reservada, um prazo antecipado ou a garantia de vaga mesmo com a refeição esgotada?
2. Como o sistema identifica esses alunos? Existe alguma lista ou integração?
3. Qual é a consequência do não comparecimento (bloqueio, perda de prioridade)? Depois de quantas faltas? Por quanto tempo?
4. Como a presença será registrada? Haverá controle na entrada do RU?

**Vagas e cardápio**
5. As vagas são definidas para a refeição inteira ou separadas por tipo de prato?
6. Quem define as vagas e com que antecedência? O sistema pode abrir reservas antes de as vagas estarem definidas?
7. Como deve ser o atendimento a restrições alimentares e alergias? É um campo no cadastro, uma observação na reserva ou um terceiro tipo de prato? A cozinha precisa receber essa informação junto com os totais?

**Regras e prazos**
8. "Até as 9h" inclui 9h00 em ponto?
9. O usuário pode trocar o tipo de prato depois de reservar? Até quando?
10. A janela de 7 dias conta a partir de hoje ou de amanhã?
11. Servidor e estudante disputam as mesmas vagas do almoço?

**Cancelamento e comunicação**
12. Quando a administração cancela uma refeição, o sistema também deve avisar os usuários (por e-mail, por exemplo), ou o aviso fica só no Instagram?
13. A reserva cancelada pela administração conta como falta ou libera o limite de 4 reservas?
14. O cancelamento feito pelo próprio usuário também deve gerar um e-mail?

**Funcionamento especial**
15. Como a administração vai registrar feriados e eventos no sistema (fechar dias, mudar horários, liberar jantar para servidores)?
16. Com que antecedência isso é definido? O que acontece com reservas já feitas para um dia que depois é fechado?

**Acesso e perfis**
17. Como será o login? Pela matrícula ou SIAPE, com integração ao sistema da universidade?
18. Quem faz parte da "administração"? A cozinha tem um perfil próprio, que vê só os totais?
