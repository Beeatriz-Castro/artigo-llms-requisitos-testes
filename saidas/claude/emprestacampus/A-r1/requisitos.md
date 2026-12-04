# EmprestaCampus: análise de requisitos

## 1. Histórias de usuário

**Papéis:** Solicitante (estudante ou professor) e Técnico do setor.

### HU01: Solicitar empréstimo
**Como** solicitante (estudante ou professor), **quero** escolher um equipamento e os horários de retirada e devolução, **para** garantir o equipamento de que preciso.

- Dado um solicitante autenticado e um equipamento livre no horário, quando ele pede um empréstimo que cumpre todas as regras, então o empréstimo é registrado e aparece na lista dele.
- Dado um pedido em que a retirada e a devolução caem em dias diferentes, quando o solicitante confirma, então o sistema recusa, porque o empréstimo precisa ser no mesmo dia.
- Dado um pedido com duração menor que 1 hora, quando o solicitante confirma, então o sistema recusa e informa a duração mínima.
- Dado um professor que pede mais de 6 horas, quando ele confirma, então o sistema recusa.
- Dado um estudante que pede mais de 3 horas, quando ele confirma, então o sistema recusa e informa o limite de 3 horas para estudantes.

### HU02: Respeitar a antecedência
**Como** técnico, **quero** que os pedidos sigam limites de antecedência, **para** ter tempo de separar e testar o equipamento e para impedir reservas muito longas.

- Dado um pedido com retirada a menos de 1 hora do momento do pedido, quando o solicitante confirma, então o sistema recusa.
- Dado um pedido com retirada a mais de 15 dias do momento do pedido, quando o solicitante confirma, então o sistema recusa.

### HU03: Respeitar o horário do setor
**Como** técnico, **quero** que retiradas e devoluções fiquem dentro do horário de funcionamento, **para** que alguém esteja no balcão para atender.

- Dado um pedido para sábado ou domingo, quando o solicitante confirma, então o sistema recusa.
- Dado um pedido com retirada antes das 8h ou devolução depois das 20h, quando o solicitante confirma, então o sistema recusa.
- Dado um pedido de segunda a sexta, das 8h às 20h, quando o solicitante confirma e as outras regras são cumpridas, então o sistema aceita.

### HU04: Restringir projetor a professores
**Como** técnico, **quero** que só professores possam pegar projetores, **para** cumprir a política do setor.

- Dado um estudante, quando ele tenta pedir um projetor, então o sistema recusa.
- Dado um estudante, quando ele pede um notebook ou uma câmera, então o pedido segue as outras regras.
- Dado um professor, quando ele pede um projetor, então o pedido segue as outras regras.

### HU05: Impedir conflito de horário
**Como** técnico, **quero** que um equipamento nunca fique com duas pessoas ao mesmo tempo, **para** evitar conflitos no balcão.

- Dado um equipamento emprestado das 10h às 12h, quando alguém pede o mesmo equipamento das 11h às 13h, então o sistema recusa.
- Dado um equipamento emprestado até as 14h, quando alguém pede o mesmo equipamento a partir das 14h, então o sistema aceita, porque horários que só se encostam são permitidos.
- Dado um empréstimo cancelado, quando alguém pede aquele horário, então o horário é tratado como livre.

### HU06: Limitar empréstimos ativos por pessoa
**Como** técnico, **quero** limitar cada pessoa a 2 empréstimos ativos, **para** evitar que alguém prenda vários equipamentos.

- Dado um solicitante com 2 empréstimos ativos (em andamento ou futuros), quando ele faz um novo pedido, então o sistema recusa.
- Dado um solicitante com 2 empréstimos ativos, quando o horário de um deles termina ou ele cancela um, então ele pode pedir outro.

### HU07: Cancelar o próprio empréstimo
**Como** solicitante, **quero** cancelar meu empréstimo pelo sistema, **para** liberar o equipamento quando eu desistir.

- Dado um empréstimo com retirada daqui a 1 hora ou mais, quando o solicitante cancela, então o cancelamento é feito e nenhum e-mail é enviado.
- Dado um empréstimo com retirada daqui a menos de 1 hora, quando o solicitante tenta cancelar, então o sistema bloqueia e orienta a procurar um técnico.
- Dado um solicitante, quando ele tenta cancelar o empréstimo de outra pessoa, então o sistema não permite.

### HU08: Cancelamento pelo técnico
**Como** técnico, **quero** cancelar qualquer empréstimo a qualquer momento, **para** lidar com imprevistos, como um equipamento que estragou.

- Dado um empréstimo qualquer, quando o técnico cancela, então o cancelamento é feito, mesmo faltando menos de 1 hora para a retirada.
- Dado um cancelamento feito pelo técnico, quando ele é confirmado, então o sistema envia um e-mail avisando o solicitante.

### HU09: Agenda do dia por equipamento
**Como** técnico do balcão, **quero** ver a agenda do dia de cada equipamento em ordem de horário, **para** me preparar para as retiradas.

- Dado um dia com empréstimos, quando o técnico abre a agenda, então ele vê os empréstimos de cada equipamento em ordem crescente de horário, com o nome do solicitante.

### HU10: Consultar meus empréstimos
**Como** solicitante, **quero** ver os meus empréstimos, **para** acompanhar o que reservei.

- Dado um solicitante autenticado, quando ele abre seus empréstimos, então vê apenas os próprios.
- Dado um solicitante, quando ele consulta a disponibilidade de um equipamento, então vê os horários ocupados, mas não quem os ocupou.

### HU11: Técnico não solicita empréstimo
**Como** coordenadora, **quero** que os técnicos apenas acompanhem e gerenciem os empréstimos, **para** separar os papéis.

- Dado um usuário com perfil de técnico, quando ele tenta criar um pedido para si, então o sistema não oferece ou não permite essa ação.

## 2. Requisitos não funcionais

1. **Desempenho:** a consulta de disponibilidade responde em no máximo 2 segundos, inclusive nos picos da troca de aula.
2. **Privacidade e controle de acesso:** só técnicos veem quem pegou cada equipamento. Estudantes e professores veem apenas os próprios empréstimos.
3. **Retenção de dados:** o histórico de empréstimos fica guardado por pelo menos 2 anos, para o controle de patrimônio.
4. **Notificação:** o sistema envia e-mail ao solicitante quando um técnico cancela o empréstimo dele.
5. **Confiabilidade e consistência:** o sistema substitui o caderno e a planilha, e dois pedidos simultâneos não podem reservar o mesmo horário (controle de concorrência).
6. **Autenticação por perfil:** o sistema identifica estudante, professor e técnico, porque as regras mudam conforme o perfil.

## 3. Dúvidas para a próxima reunião

**Assuntos que a própria Cláudia deixou em aberto:**
1. **Atraso na devolução:** qual é a punição (bloqueio, suspensão por X dias, advertência)? Ela é automática? Quantos minutos de atraso contam como atraso?
2. **Renovação:** como funciona? Ela pode passar dos limites de 3 ou 6 horas? Pode ser feita pelo sistema ou só no balcão? O que acontece se houver outro empréstimo logo depois?
3. **Manutenção:** quem registra o defeito? O equipamento fica indisponível automaticamente? E os empréstimos futuros dele, são cancelados?
4. **Prioridade (TCC e eventos):** como se comprova o direito? A prioridade pode cancelar empréstimos já feitos? Ela muda os limites de tempo, antecedência ou quantidade?

**Pontos que ficaram ambíguos:**

5. Um empréstimo deixa de ser "ativo" no horário previsto de devolução ou na devolução real? E se a pessoa atrasar?
6. O sistema vai registrar a retirada e a devolução reais no balcão?
7. Quem cadastra, edita e desativa os equipamentos? Cada aparelho é identificado individualmente (por patrimônio)?
8. A pessoa escolhe um aparelho específico ou só o tipo, como "um notebook"?
9. Em feriados e recessos o setor fecha? Como eles serão informados ao sistema?
10. Os limites são inclusivos? Por exemplo: pedir com exatamente 1 hora de antecedência, cancelar exatamente 1 hora antes, reservar com exatamente 15 dias.
11. Quais são os intervalos de horário permitidos (minuto a minuto, a cada 15 ou 30 minutos)?
12. A pessoa pode editar um empréstimo ou precisa cancelar e pedir de novo?
13. Técnicos e outros perfis (servidores administrativos, por exemplo) podem pedir empréstimo? Como o perfil é obtido (login institucional)?
14. O e-mail de cancelamento deve informar o motivo? O sistema manda outros avisos, como confirmação ou lembrete?
15. Os dois empréstimos ativos podem ser no mesmo horário, com equipamentos diferentes?
16. O que acontece com o histórico depois de 2 anos (apagar, anonimizar)? Quem pode consultá-lo?
