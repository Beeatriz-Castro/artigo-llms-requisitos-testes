## 1. Histórias de usuário

**HU01 – Reservar refeição**
Como **usuário (estudante ou servidor)**, quero reservar uma refeição escolhendo dia, tipo (almoço/jantar) e prato (tradicional/vegetariano), para garantir minha refeição e ajudar o RU a planejar a produção.
- Dado que estou autenticado e há vagas, quando escolho dia, refeição e prato e confirmo, então a reserva é registrada.
- Dado que escolho um domingo, quando tento reservar, então o sistema não oferece a opção.
- Dado que escolho um jantar de sábado, quando tento reservar, então o sistema não oferece a opção.

**HU02 – Regras por perfil**
Como **RU**, quero que cada perfil só reserve as refeições a que tem direito, para respeitar o subsídio.
- Dado que sou servidor (professor ou técnico), quando tento reservar um jantar, então o sistema recusa.
- Dado que sou servidor, quando tento reservar o almoço de sábado, então o sistema recusa.
- Dado que sou estudante, quando reservo almoço de segunda a sábado ou jantar de segunda a sexta, então o sistema aceita.

**HU03 – Prazos de reserva**
Como **cozinha**, quero que as reservas tenham prazo, para fechar a conta da produção a tempo.
- Dado que já passou das 9h, quando tento reservar o almoço do mesmo dia, então o sistema recusa.
- Dado que já passou das 15h, quando tento reservar o jantar do mesmo dia, então o sistema recusa.
- Dado que hoje é segunda, quando tento reservar uma data posterior à segunda seguinte, então o sistema recusa.

**HU04 – Uma reserva por refeição**
Como **RU**, quero impedir reservas duplicadas, para evitar que alguém pegue comida para outra pessoa.
- Dado que já tenho reserva para o almoço de um dia, quando tento reservar outro almoço no mesmo dia, então o sistema recusa.
- Dado que tenho reserva de almoço em um dia, quando reservo o jantar do mesmo dia, então o sistema aceita.

**HU05 – Limite de vagas**
Como **administração**, quero definir o número de vagas de cada refeição, para ajustar a oferta à equipe e ao estoque.
- Dado que sou da administração, quando defino as vagas de uma refeição, então o sistema passa a usar esse limite.
- Dado que as vagas de uma refeição acabaram, quando alguém tenta reservar, então o sistema recusa e informa que não há vagas.

**HU06 – Limite de reservas futuras**
Como **RU**, quero que cada pessoa tenha no máximo quatro reservas futuras, para reduzir reservas feitas sem compromisso.
- Dado que tenho 4 reservas futuras, quando tento fazer outra, então o sistema recusa.
- Dado que tenho 4 reservas futuras, quando uma delas começa a ser servida ou eu cancelo uma, então posso fazer uma nova reserva.

**HU07 – Cancelar reserva**
Como **usuário**, quero cancelar minha reserva, para liberar a vaga quando não puder ir.
- Dado que são até 9h, quando cancelo minha reserva de almoço do dia, então ela é cancelada e a vaga é liberada.
- Dado que já passou das 15h, quando tento cancelar o jantar do dia, então o sistema recusa.

**HU08 – Cancelamento pela administração**
Como **administração**, quero cancelar refeições a qualquer momento, para lidar com imprevistos (por exemplo, falta de gás).
- Dado que sou da administração, quando cancelo uma refeição, mesmo fora do prazo, então as reservas dela são canceladas.

**HU09 – Confirmação por e-mail**
Como **usuário**, quero receber a confirmação da reserva por e-mail, para ter um comprovante.
- Dado que fiz uma reserva, quando ela é registrada, então recebo um e-mail com o dia, a refeição e o prato.

**HU10 – Consultar minhas reservas**
Como **usuário**, quero ver minhas reservas, para acompanhar o que reservei.
- Dado que estou autenticado, quando acesso minhas reservas, então vejo só as minhas.

**HU11 – Quantitativo para a cozinha**
Como **cozinha**, quero saber quantos pratos tradicionais e vegetarianos sairão em cada refeição, para produzir na quantidade certa.
- Dado que existem reservas para uma refeição, quando consulto o quantitativo, então vejo o total por tipo de prato.

**HU12 – Lista de reservados**
Como **administração**, quero ver a lista nominal de quem reservou cada refeição, para acompanhar o atendimento.
- Dado que sou da administração, quando acesso uma refeição, então vejo os nomes de quem reservou.
- Dado que sou estudante ou servidor, quando tento acessar essa lista, então o acesso é negado.

*Mencionado, mas sem detalhe suficiente para critérios fechados (ver dúvidas):* prioridade da assistência estudantil, consequência para quem falta, restrições alimentares e funcionamento em feriados e eventos.

## 2. Requisitos não funcionais

- **Desempenho e disponibilidade:** suportar pelo menos 1.000 usuários simultâneos sem cair, principalmente perto das 9h.
- **Consistência:** não aceitar reservas acima das vagas nem reservas duplicadas, mesmo com acessos simultâneos.
- **Acessibilidade:** funcionar com leitor de tela em celular.
- **Privacidade e controle de acesso:** a lista nominal fica restrita à administração, e cada usuário vê apenas as próprias reservas.
- **Uso em celular:** a interface deve funcionar bem no celular. Isso é uma inferência, porque a cliente citou o uso de leitor de tela no celular.
- **Horários:** os prazos (9h e 15h) seguem o horário oficial local.

## 3. Dúvidas para a próxima reunião

1. **Assistência estudantil:** o que é "prioridade"? Vagas reservadas, prazo maior, reservar antes dos outros? Como o sistema identifica esses alunos?
2. **Não comparecimento:** qual é a consequência (bloqueio, suspensão, advertência)? Depois de quantas faltas? Como a presença será registrada?
3. **Restrições alimentares:** como devem ser atendidas? Haverá um campo no cadastro, outros pratos, aviso à cozinha?
4. **Feriados e eventos:** quem altera o calendário e como? O sistema deve bloquear datas e mudar horários?
5. **Antecedência:** "de segunda até a outra segunda" dá 8 dias. São 7 ou 8?
6. **Cancelamento pela administração:** o sistema deve avisar os afetados (por e-mail, por exemplo) ou só o Instagram basta? Esse cancelamento libera a cota das 4 reservas?
7. **Vagas:** quando e por quem são definidas? Podem mudar depois de abertas as reservas? Se forem reduzidas para menos do que o número de reservas já feitas, o que acontece?
8. **Liberação da cota:** a reserva deixa de contar às 11h (almoço) e às 17h (jantar), quando começa o serviço?
9. **Identificação:** como os usuários entram no sistema? Há integração com o cadastro acadêmico ou de servidores? Há cobrança ou pagamento?
10. **Troca de prato:** dá para trocar entre tradicional e vegetariano sem cancelar? Há vagas separadas por tipo de prato?
11. **Cancelamento por e-mail:** o cancelamento feito pelo usuário também gera e-mail?
12. **Acesso da cozinha:** a cozinha acessa o sistema como perfil próprio ou recebe o quantitativo da administração?

Se você for guardar ou compartilhar esse material, posso montar como documento.
