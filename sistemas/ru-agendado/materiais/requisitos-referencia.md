# RU Agendado — Requisitos

## Contexto

O RU Agendado é o sistema de reserva de refeições do restaurante universitário (RU). Estudantes e servidores (professores e técnicos) reservam o almoço ou o jantar de um dia, escolhendo o prato tradicional ou o vegetariano. A administração do RU acompanha as reservas e pode cancelá-las, mas não faz reservas. A cozinha usa as reservas para saber quantos pratos de cada tipo preparar.

## Histórias de usuário

**HU-01:** Como estudante ou servidor, quero reservar uma refeição escolhendo o dia, a refeição (almoço ou jantar) e o prato (tradicional ou vegetariano), para garantir minha comida no RU.

Somente estudantes e servidores fazem reservas; a administração não.

- Dado um estudante, quando ele pede uma reserva que cumpre todas as regras, então a reserva é aceita e fica ativa.
- Dado um servidor, quando ele pede uma reserva que cumpre todas as regras, então a reserva é aceita e fica ativa.
- Dado um membro da administração, quando ele tenta fazer uma reserva, então a reserva é recusada.

**HU-02:** Como nutricionista responsável pelo RU, quero que cada pessoa tenha no máximo uma reserva ativa para cada refeição de cada dia, para que ninguém reserve a mesma refeição duas vezes.

O almoço e o jantar do mesmo dia são refeições diferentes. Reservas canceladas não contam.

- Dado uma pessoa com uma reserva ativa de um almoço, quando ela pede uma segunda reserva do mesmo almoço (mesmo com outro prato), então a reserva é recusada.
- Dado uma pessoa com uma reserva ativa de um almoço, quando ela reserva o jantar do mesmo dia, então a reserva é aceita.
- Dado uma pessoa com uma reserva ativa de um almoço, quando outra pessoa reserva o mesmo almoço, então a reserva é aceita, porque o limite é por pessoa.
- Dado uma pessoa que cancelou a sua reserva de um almoço, quando ela reserva o mesmo almoço de novo, então a reserva é aceita.

**HU-03:** Como nutricionista, quero que os servidores só reservem almoço e não reservem no sábado, porque o jantar é subsidiado só para estudantes e no sábado o RU abre só para estudantes.

- Dado um servidor, quando ele reserva um jantar, então a reserva é recusada.
- Dado um servidor, quando ele reserva o almoço de um sábado, então a reserva é recusada.
- Dado um servidor, quando ele reserva o almoço de um dia de segunda a sexta, então a reserva é aceita.
- Dado um estudante, quando ele reserva um jantar ou o almoço de um sábado, então a reserva é aceita, porque as restrições de servidor não valem para estudantes.

**HU-04:** Como nutricionista, quero que o almoço seja reservado até as 9h do próprio dia e o jantar até as 15h, e que ninguém reserve com mais de 7 dias de antecedência, para que a cozinha feche a conta a tempo.

Os 7 dias são contados em dias de calendário. Refeições de dias que já passaram são recusadas.

- Dado o almoço de hoje, quando a pessoa reserva às 9h00, então a reserva é aceita.
- Dado o almoço de hoje, quando a pessoa reserva às 9h01, então a reserva é recusada.
- Dado o jantar de hoje, quando a pessoa reserva às 15h00, então a reserva é aceita.
- Dado o jantar de hoje, quando a pessoa reserva às 15h01, então a reserva é recusada.
- Dado uma refeição daqui a exatamente 7 dias, quando a pessoa a reserva, então a reserva é aceita.
- Dado uma refeição daqui a 8 dias, quando a pessoa a reserva, então a reserva é recusada.
- Dado uma refeição de um dia que já passou, quando a pessoa a reserva, então a reserva é recusada.

**HU-05:** Como nutricionista, quero que o almoço seja servido de segunda a sábado e o jantar de segunda a sexta, com o RU fechado no domingo, para que ninguém reserve uma refeição que não vai ser servida.

O almoço é servido a partir das 11h e o jantar a partir das 17h.

- Dado um sábado, quando alguém reserva o jantar, então a reserva é recusada.
- Dado um sábado, quando um estudante reserva o almoço, então a reserva é aceita.
- Dado um domingo, quando alguém reserva o almoço ou o jantar, então a reserva é recusada.

**HU-06:** Como nutricionista, quero que cada refeição de cada dia tenha um número de vagas e que o sistema pare de aceitar reservas quando elas acabam, para não reservar mais pratos do que a cozinha e o estoque permitem.

A administração define as vagas: um número para o almoço e outro para o jantar. Uma reserva cancelada libera a vaga.

- Dado um almoço com 3 vagas e 2 reservas ativas, quando uma pessoa reserva esse almoço, então a reserva é aceita (terceira vaga).
- Dado um almoço com as 3 vagas esgotadas, quando outra pessoa reserva esse almoço, então a reserva é recusada.
- Dado um almoço com as vagas esgotadas, quando alguém reserva o jantar do mesmo dia ou o almoço de outro dia, então a reserva é aceita, porque as vagas são por refeição e por dia.
- Dado um almoço com as vagas esgotadas, quando uma reserva desse almoço é cancelada e outra pessoa reserva, então a reserva é aceita, porque o cancelamento liberou a vaga.

**HU-07:** Como nutricionista, quero que cada pessoa tenha no máximo quatro reservas futuras ativas ao mesmo tempo, para evitar que alguém reserve vários dias e não apareça.

Uma reserva deixa de contar quando a refeição começa a ser servida (almoço às 11h, jantar às 17h) ou quando é cancelada.

- Dado uma pessoa com quatro reservas futuras, quando ela pede uma quinta, então a reserva é recusada.
- Dado uma pessoa com quatro reservas futuras, quando outra pessoa pede uma reserva, então a reserva é aceita, porque o limite é por pessoa.
- Dado uma pessoa com quatro reservas futuras, quando ela cancela uma delas e pede outra, então a nova reserva é aceita.
- Dado uma pessoa com quatro reservas futuras, quando uma delas começa a ser servida (por exemplo, o almoço às 11h) e ela pede outra, então a nova reserva é aceita.

**HU-08:** Como pessoa que reservou, quero cancelar a minha própria reserva até o mesmo prazo da reserva (almoço até as 9h, jantar até as 15h do dia), para liberar a vaga quando eu não for.

Depois desse prazo, só a administração cancela, e ela pode cancelar qualquer reserva a qualquer momento (por exemplo, quando falta gás).

- Dado o almoço, quando quem reservou pede o cancelamento às 9h00, então a reserva é cancelada.
- Dado o almoço, quando quem reservou pede o cancelamento às 9h01, então o cancelamento é recusado.
- Dado o jantar, quando quem reservou pede o cancelamento às 15h00, então a reserva é cancelada.
- Dado o jantar, quando quem reservou pede o cancelamento às 15h01, então o cancelamento é recusado.
- Dado uma reserva de outra pessoa, quando alguém tenta cancelá-la, então o cancelamento é recusado.
- Dado uma reserva cuja refeição já começou a ser servida, quando a administração pede o cancelamento, então a reserva é cancelada.

**HU-09:** Como pessoa que reservou, quero receber uma confirmação no meu e-mail quando a reserva é aceita, com o dia, a refeição e o prato, para ter certeza de que a reserva deu certo.

Reservas recusadas e cancelamentos não geram aviso pelo sistema.

- Dado uma reserva aceita, quando o sistema a registra, então quem reservou recebe uma confirmação no seu e-mail.
- Dado um pedido de reserva recusado, quando o sistema recusa o pedido, então ninguém é avisado.
- Dado uma reserva cancelada, quando o cancelamento é feito, então o sistema não envia aviso.

**HU-10:** Como responsável pela cozinha, quero saber, para cada refeição de cada dia, quantos pratos tradicionais e quantos vegetarianos estão reservados, para preparar a quantidade certa.

Reservas canceladas não entram na contagem.

- Dado um almoço de um dia com reservas de pratos tradicionais e vegetarianos, quando a cozinha consulta esse almoço, então o sistema informa quantos pratos tradicionais e quantos vegetarianos estão reservados.
- Dado uma reserva cancelada nesse almoço, quando a cozinha faz a consulta, então essa reserva não é contada.
- Dado que há reservas de outra refeição ou de outro dia, quando a cozinha consulta um almoço de um dia, então essas reservas não entram na contagem.

## Requisitos não funcionais

**RNF-01:** O sistema deve aguentar pelo menos mil pessoas usando ao mesmo tempo sem cair, porque perto das 9h quase todo mundo entra junto.

**RNF-02:** A lista com os nomes de quem reservou só pode ser vista pela administração; cada pessoa vê apenas as próprias reservas.

**RNF-03:** O sistema deve funcionar com leitor de tela, para atender quem tem deficiência visual.