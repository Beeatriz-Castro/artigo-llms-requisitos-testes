# EmprestaCampus: análise de requisitos

## 1. Histórias de usuário

**Papéis identificados:** Solicitante, que pode ser **Estudante** ou **Professor**, e **Técnico do setor**. O técnico não faz pedidos de empréstimo para si.

### HU01: Solicitar empréstimo
**Como** solicitante (estudante ou professor), **quero** escolher um equipamento e informar o horário de retirada e o de devolução, **para** garantir o equipamento sem precisar ir ao balcão.

Critérios de aceitação:
- **Dado** um equipamento livre e um pedido que segue todas as regras, **quando** o solicitante confirma o pedido, **então** o empréstimo é registrado e aparece entre os empréstimos dele.
- **Dado** um pedido com retirada e devolução em dias diferentes, **quando** o solicitante tenta confirmar, **então** o sistema recusa e informa que o empréstimo tem que ser no mesmo dia.
- **Dado** um pedido com duração menor que 1 hora, **quando** o solicitante tenta confirmar, **então** o sistema recusa e informa a duração mínima.
- **Dado** um professor que pede mais de 6 horas, **quando** ele tenta confirmar, **então** o sistema recusa e informa a duração máxima de 6 horas.
- **Dado** um professor que pede exatamente 6 horas, **quando** ele confirma, **então** o empréstimo é aceito (desde que as demais regras sejam atendidas).

### HU02: Restrições do perfil estudante
**Como** estudante, **quero** que o sistema me mostre só o que eu posso pedir, **para** não fazer pedidos que serão recusados.

Critérios de aceitação:
- **Dado** um estudante logado, **quando** ele tenta pedir um projetor, **então** o sistema não permite e informa que projetores são só para professores.
- **Dado** um estudante logado, **quando** ele pede um notebook ou uma câmera, **então** o pedido segue para as demais validações.
- **Dado** um estudante que pede mais de 3 horas, **quando** ele tenta confirmar, **então** o sistema recusa e informa o limite de 3 horas para estudantes.
- **Dado** um professor logado, **quando** ele pede um projetor por até 6 horas, **então** o pedido é aceito (atendidas as demais regras).

### HU03: Antecedência do pedido
**Como** técnico, **quero** que os pedidos sejam feitos com antecedência mínima e máxima, **para** ter tempo de separar e testar o equipamento e evitar que alguém reserve o semestre inteiro.

Critérios de aceitação:
- **Dado** um pedido com retirada menos de 1 hora depois do momento do pedido, **quando** o solicitante tenta confirmar, **então** o sistema recusa e informa a antecedência mínima.
- **Dado** um pedido com retirada mais de 15 dias depois do momento do pedido, **quando** o solicitante tenta confirmar, **então** o sistema recusa e informa a antecedência máxima.
- **Dado** um pedido com retirada entre 1 hora e 15 dias depois do momento do pedido, **quando** o solicitante confirma, **então** essa regra é atendida.

### HU04: Horário de funcionamento
**Como** técnico, **quero** que retiradas e devoluções fiquem dentro do horário do setor, **para** que sempre haja alguém no balcão para atender.

Critérios de aceitação:
- **Dado** um pedido com retirada ou devolução em sábado ou domingo, **quando** o solicitante tenta confirmar, **então** o sistema recusa.
- **Dado** um pedido com retirada antes das 8h ou devolução depois das 20h, **quando** o solicitante tenta confirmar, **então** o sistema recusa e informa o horário de funcionamento.
- **Dado** um pedido de segunda a sexta com retirada às 8h e devolução às 20h ou antes, **quando** o solicitante confirma, **então** essa regra é atendida.

### HU05: Evitar conflito de horário do equipamento
**Como** solicitante, **quero** que o sistema não permita dois empréstimos sobrepostos do mesmo equipamento, **para** ter certeza de que ele estará disponível quando eu chegar.

Critérios de aceitação:
- **Dado** um equipamento emprestado das 10h às 12h, **quando** alguém pede o mesmo equipamento das 11h às 13h, **então** o sistema recusa por conflito de horário.
- **Dado** um equipamento emprestado até as 14h, **quando** alguém pede o mesmo equipamento a partir das 14h, **então** o pedido é aceito, porque horários encostados são permitidos.
- **Dado** um empréstimo cancelado, **quando** alguém pede o mesmo equipamento naquele horário, **então** o horário é considerado livre.

### HU06: Limite de empréstimos ativos por pessoa
**Como** técnico, **quero** limitar cada pessoa a no máximo 2 empréstimos ativos, **para** evitar que alguém reserve vários equipamentos de uma vez.

Critérios de aceitação:
- **Dado** um solicitante com 2 empréstimos ativos (em andamento ou agendados), **quando** ele tenta fazer um novo pedido, **então** o sistema recusa e informa o limite.
- **Dado** um solicitante com 2 empréstimos ativos, **quando** o horário de um deles termina, **então** ele pode fazer um novo pedido.
- **Dado** um solicitante com 2 empréstimos ativos, **quando** ele cancela um deles, **então** ele pode fazer um novo pedido.

### HU07: Cancelar o próprio empréstimo
**Como** solicitante, **quero** cancelar meu empréstimo pelo sistema, **para** liberar o equipamento quando eu desistir.

Critérios de aceitação:
- **Dado** um empréstimo cuja retirada é daqui a 1 hora ou mais, **quando** o solicitante o cancela, **então** o empréstimo é cancelado, o horário é liberado e nenhum e-mail é enviado.
- **Dado** um empréstimo cuja retirada é daqui a menos de 1 hora, **quando** o solicitante tenta cancelar, **então** o sistema não permite e orienta a procurar um técnico.
- **Dado** um empréstimo de outra pessoa, **quando** o solicitante tenta cancelá-lo, **então** o sistema não permite.

### HU08: Técnico cancela empréstimo
**Como** técnico, **quero** cancelar qualquer empréstimo a qualquer momento, **para** lidar com imprevistos, como um equipamento que estragou.

Critérios de aceitação:
- **Dado** qualquer empréstimo não encerrado, **quando** o técnico o cancela, mesmo faltando menos de 1 hora para a retirada, **então** o empréstimo é cancelado e o horário é liberado.
- **Dado** um empréstimo cancelado por um técnico, **quando** o cancelamento é confirmado, **então** o sistema envia um e-mail avisando o solicitante.

### HU09: Agenda do dia por equipamento
**Como** técnico do balcão, **quero** ver a agenda do dia de cada equipamento em ordem de horário, **para** saber o que vai sair e quando.

Critérios de aceitação:
- **Dado** um dia com empréstimos agendados, **quando** o técnico abre a agenda, **então** vê cada equipamento com seus empréstimos do dia em ordem crescente de horário de retirada, incluindo quem pediu.
- **Dado** um empréstimo cancelado, **quando** o técnico abre a agenda, **então** esse empréstimo não aparece como ativo.

### HU10: Consultar disponibilidade
**Como** solicitante ou técnico, **quero** consultar se um equipamento está livre em um horário, **para** decidir rápido, inclusive com fila no balcão.

Critérios de aceitação:
- **Dado** um equipamento e um intervalo de horário, **quando** o usuário consulta a disponibilidade, **então** o sistema mostra se está livre ou ocupado em até 2 segundos.

### HU11: Ver os próprios empréstimos
**Como** solicitante, **quero** ver a lista dos meus empréstimos, **para** acompanhar o que pedi.

Critérios de aceitação:
- **Dado** um solicitante logado, **quando** ele acessa "meus empréstimos", **então** vê apenas os empréstimos dele.
- **Dado** um solicitante logado, **quando** ele consulta a disponibilidade, **então** não vê quem está com o equipamento.

## 2. Requisitos não funcionais

1. **Desempenho:** a consulta de disponibilidade deve responder em no máximo 2 segundos, inclusive no pico da troca de aula.
2. **Privacidade e controle de acesso:** só técnicos podem ver quem pegou cada equipamento. Estudantes e professores veem apenas os próprios empréstimos. Isso exige autenticação e identificação do perfil de cada usuário.
3. **Retenção de dados:** o histórico de empréstimos deve ser guardado por pelo menos 2 anos, por causa do controle de patrimônio.
4. **Notificação:** o sistema deve enviar e-mail ao solicitante quando um técnico cancelar o empréstimo dele.
5. **Confiabilidade e integridade:** o sistema não pode permitir reservas sobrepostas do mesmo equipamento, nem mesmo quando dois pedidos chegam ao mesmo tempo. Ele substitui uma planilha que "vive dando problema".

## 3. Dúvidas para a próxima reunião

**Regras que ficaram vagas (a própria cliente disse que precisam ser acertadas):**
1. **Atraso:** qual é a punição (bloqueio, suspensão por quantos dias, advertência)? Ela é aplicada automaticamente ou pelo técnico? A partir de quantos minutos conta como atraso?
2. **Renovação:** quem pode renovar e por quanto tempo? A renovação continua sujeita ao máximo de 6h ou 3h, ao horário do setor e a conflitos com a próxima reserva?
3. **Manutenção:** como registrar um defeito? O equipamento fica indisponível até ser consertado? O que acontece com as reservas futuras dele?
4. **Prioridade (TCC e eventos):** como a prioridade funciona? Ela "derruba" uma reserva já feita? Como se comprova que a pessoa tem direito? Ignora o limite de 2 empréstimos ou o de duração?

**Regras que precisam ser detalhadas:**

5. **Limites exatos:** valores como exatamente 1h de antecedência, 15 dias, 1h ou 6h de duração e cancelamento faltando exatamente 1h são aceitos?
6. **Empréstimo ativo:** se a pessoa não devolve no horário, o empréstimo continua "ativo" e ocupando uma das 2 vagas? E quem não aparece para retirar?
7. **Registro de retirada e devolução:** o técnico confirma no sistema quando o equipamento sai e quando volta?
8. **Feriados e recessos:** o setor fecha? Como o sistema deve saber disso?
9. **Reserva por unidade ou por tipo:** o solicitante escolhe uma unidade específica (o "notebook 07") ou apenas o tipo ("um notebook")?
10. **Alterar reserva:** o solicitante ou o técnico pode mudar o horário de um empréstimo, ou só cancelar e pedir de novo?
11. **Pedido em nome de terceiros:** o técnico pode registrar um pedido em nome de um aluno ou professor que está no balcão?
12. **Perfis e login:** como o sistema identifica quem é estudante, professor ou técnico? Existe integração com o login institucional? E alguém que é estudante e professor ao mesmo tempo?
13. **E-mail de cancelamento:** o que a mensagem deve conter (motivo, sugestão de outro equipamento)? O técnico precisa informar o motivo?
14. **Histórico:** o que acontece com os dados depois de 2 anos? Quem pode consultar o histórico e com quais filtros?
15. **Desempenho:** quantos usuários fazem consultas ao mesmo tempo no horário de pico?
16. **Cadastro de equipamentos:** quem cadastra, edita ou desativa equipamentos no sistema?
