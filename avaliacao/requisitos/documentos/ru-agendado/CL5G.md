# RU Agendado: análise de requisitos

## 1. Histórias de usuário

**HU01: Reservar refeição (estudante)**
Como estudante, quero reservar almoço ou jantar escolhendo o dia e o prato (tradicional ou vegetariano), para garantir minha refeição no RU.
- Dado que sou estudante e há vagas, quando reservo um almoço de segunda a sábado ou um jantar de segunda a sexta, então a reserva é registrada com o dia, a refeição e o prato.
- Dado que escolho um domingo, quando tento reservar, então o sistema não permite, porque o RU está fechado.
- Dado que não escolhi o prato, quando tento confirmar, então o sistema pede que eu escolha entre tradicional e vegetariano.

**HU02: Reservar refeição (servidor)**
Como servidor (professor ou técnico), quero reservar almoço, para garantir minha refeição.
- Dado que sou servidor, quando reservo um almoço de segunda a sexta, então a reserva é registrada.
- Dado que sou servidor, quando tento reservar um jantar, então o sistema não permite, porque o jantar é só para estudantes.
- Dado que sou servidor, quando tento reservar um almoço de sábado, então o sistema não permite, porque no sábado o RU atende só estudantes.

**HU03: Respeitar prazos de reserva**
Como usuário, quero saber até quando posso reservar, para não perder o prazo.
- Dado que é dia D antes das 9h, quando reservo o almoço de D, então a reserva é aceita.
- Dado que já passou das 9h do dia D, quando tento reservar o almoço de D, então o sistema não permite.
- Dado que já passou das 15h do dia D, quando tento reservar o jantar de D, então o sistema não permite.
- Dado que hoje é segunda, quando tento reservar uma refeição depois da segunda seguinte, então o sistema não permite, porque a antecedência máxima é de 7 dias.

**HU04: Uma reserva por pessoa e por refeição**
Como administração, quero que cada pessoa tenha no máximo uma reserva por refeição, para evitar que alguém pegue comida para outra pessoa.
- Dado que já reservei o almoço de D, quando tento reservar outro almoço de D, então o sistema não permite.
- Dado que já reservei o almoço de D, quando reservo o jantar de D, então a reserva é aceita.

**HU05: Limite de reservas futuras**
Como administração, quero que cada pessoa tenha no máximo 4 refeições reservadas à frente, para reduzir reservas não utilizadas.
- Dado que tenho 4 reservas futuras, quando tento fazer a quinta, então o sistema não permite.
- Dado que tenho 4 reservas futuras, quando uma delas começa a ser servida, então posso fazer uma nova reserva.
- Dado que tenho 4 reservas futuras, quando cancelo uma delas, então posso fazer uma nova reserva.

**HU06: Definir vagas por refeição**
Como administração, quero definir o número de vagas de cada refeição, para ajustar a oferta à equipe e ao estoque.
- Dado que sou da administração, quando defino o número de vagas de uma refeição, então o sistema passa a usar esse limite.
- Dado que as vagas de uma refeição se esgotaram, quando alguém tenta reservar, então o sistema recusa e informa que não há vagas.

**HU07: Cancelar reserva (usuário)**
Como usuário, quero cancelar minha reserva, para liberar a vaga quando eu não puder ir.
- Dado que tenho um almoço reservado e são menos de 9h do dia, quando cancelo, então a reserva é cancelada e a vaga volta a ficar disponível.
- Dado que já passou das 9h (almoço) ou das 15h (jantar), quando tento cancelar, então o sistema não permite.

**HU08: Cancelar refeição (administração)**
Como administração, quero cancelar refeições a qualquer momento, para lidar com imprevistos como falta de gás.
- Dado que sou da administração, quando cancelo uma refeição, mesmo em cima da hora, então as reservas dela são canceladas.

**HU09: Confirmação por e-mail**
Como usuário, quero receber por e-mail a confirmação da reserva, para ter um registro dela.
- Dado que fiz uma reserva, quando ela é registrada, então recebo um e-mail com o dia, a refeição e o prato.

**HU10: Consultar minhas reservas**
Como usuário, quero ver minhas reservas, para acompanhar o que reservei.
- Dado que estou no sistema, quando consulto minhas reservas, então vejo só as minhas.

**HU11: Quantitativo para a cozinha**
Como cozinha, quero saber quantos pratos tradicionais e vegetarianos sairão em cada refeição, para preparar a quantidade certa.
- Dado que há reservas para uma refeição, quando consulto o quantitativo, então vejo o total de pratos tradicionais e de vegetarianos daquele dia e refeição.

**HU12: Lista nominal de reservas**
Como administração, quero ver a lista com o nome de quem reservou cada refeição, para acompanhar o atendimento.
- Dado que sou da administração, quando consulto uma refeição, então vejo a lista nominal.
- Dado que não sou da administração, quando tento acessar a lista, então o sistema não permite.

**HU13: Ajustar o funcionamento em feriados e eventos (a validar)**
Como administração, quero alterar o funcionamento em feriados e semanas de evento, para que as reservas sigam o calendário real.
- Dado que um dia é feriado, quando a administração marca o RU como fechado nesse dia, então ninguém consegue reservar para ele.

## 2. Requisitos não funcionais

- **Desempenho e disponibilidade:** o sistema deve aguentar pelo menos 1.000 usuários simultâneos sem cair, principalmente perto das 9h.
- **Acessibilidade:** o sistema deve funcionar com leitores de tela em celulares, pois há usuários cegos.
- **Privacidade e controle de acesso:** só a administração vê a lista nominal, e cada usuário vê apenas as próprias reservas.
- **Integridade da concorrência:** o número de vagas e o limite de uma reserva por refeição nunca podem ser ultrapassados, mesmo com acessos simultâneos. Isso é uma inferência a partir de "acabou a vaga, acabou" junto com o pico de 1.000 pessoas.
- **Uso em celular:** os usuários acessam pelo celular, como foi mencionado no caso do leitor de tela.

## 3. Dúvidas para a próxima reunião

**Prioridade e assistência estudantil**
1. Como funciona a "prioridade" dos alunos da assistência estudantil? Pode ser vagas reservadas para eles, um prazo maior, abertura das reservas antes dos outros ou isenção do limite de 4.
2. Como o sistema sabe quem é aluno da assistência? Existe uma lista ou um sistema da universidade de onde puxar essa informação?

**Quem não comparece**
3. Qual é a consequência para quem reserva e não vem? Pode ser bloqueio temporário, redução do limite ou advertência. Depois de quantas faltas?
4. Como se registra a presença? Há algum controle na entrada do RU, como catraca, QR code ou lista?

**Restrições alimentares**
5. Como atender restrições e alergias? A pessoa informa isso no cadastro ou na reserva? A cozinha precisa ver essa informação no quantitativo?
6. Existem outros pratos além do tradicional e do vegetariano, como sem glúten ou sem lactose?

**Vagas**
7. As vagas são por refeição no total ou separadas por tipo de prato (tradicional e vegetariano)?
8. Com quanta antecedência a administração define as vagas? É possível alterá-las depois que houver reservas?

**Cancelamentos e comunicação**
9. Quando a administração cancela uma refeição, o sistema também deve avisar os usuários por e-mail, ou o aviso continua só pelo Instagram?
10. Esse cancelamento conta como falta? Ele libera a pessoa para fazer outra reserva dentro do limite de 4?
11. O cancelamento pelo usuário também deve gerar e-mail?

**Calendário**
12. Como são definidos os feriados e as semanas de evento? A administração cadastra no sistema? O que pode mudar: os dias, os horários, os prazos ou o público?
13. A janela de 7 dias inclui a segunda seguinte? Ela vale tanto para o almoço quanto para o jantar desse dia?

**Acesso e usuários**
14. Como os usuários entram no sistema? Pode ser com o login institucional da universidade, matrícula ou SIAPE. Quem cadastra os usuários?
15. Uma pessoa que é servidor e estudante ao mesmo tempo segue qual regra?
16. A cozinha é um perfil separado ou usa o mesmo acesso da administração?
17. As refeições são gratuitas ou pagas? O sistema precisa lidar com pagamento?
18. A pessoa pode trocar o prato de uma reserva já feita, ou precisa cancelar e reservar de novo?

Quer que eu passe isso para um documento editável para levar à reunião?
