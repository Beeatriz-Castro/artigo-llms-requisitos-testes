Com base **apenas** no que foi dito na entrevista, segue o levantamento.

---

## (1) Histórias de usuário com critérios de aceitação

### HU01 — Solicitar empréstimo de equipamento
**Como** estudante ou professor, **quero** escolher um equipamento e informar o horário de retirada e de devolução, **para** reservar o equipamento que preciso usar.

Critérios de aceitação:
- Dado que o equipamento está disponível no período solicitado, quando eu faço o pedido com pelo menos 1 hora de antecedência e no máximo 15 dias antes, então o sistema registra o empréstimo.
- Dado que o empréstimo deve ser no mesmo dia, quando eu informo horários, então o sistema aceita apenas períodos de no mínimo 1 hora e no máximo 6 horas.
- Dado que sou estudante, quando solicito um empréstimo, então o sistema aceita apenas notebook ou câmera (não projetor) e limita o período a no máximo 3 horas.
- Dado que sou professor, quando solicito um projetor, então o sistema permite o empréstimo respeitando o limite de até 6 horas.
- Dado que o setor funciona de segunda a sexta, das 8h às 20h, quando eu informo retirada ou devolução, então o sistema só aceita horários dentro desse intervalo e em dias úteis.
- Dado que já tenho 2 empréstimos ativos (incluindo os marcados para frente), quando tento fazer novo pedido, então o sistema bloqueia a solicitação.
- Dado que o mesmo equipamento já está emprestado em horário conflitante, quando tento reservá-lo, então o sistema impede o pedido; se a devolução e a retirada ocorrem no mesmo horário, então o sistema permite.

### HU02 — Cancelar o próprio empréstimo
**Como** estudante ou professor que fez um pedido, **quero** cancelar meu empréstimo pelo sistema, **para** liberar o equipamento caso eu desista.

Critérios de aceitação:
- Dado que faltam mais de 1 hora para a retirada, quando eu cancelo meu empréstimo, então o sistema realiza o cancelamento e libera o equipamento para novos pedidos.
- Dado que faltam 1 hora ou menos para a retirada, quando tento cancelar pelo sistema, então o sistema não permite o cancelamento (deve ser tratado com o técnico).
- Dado que eu mesmo cancelei o empréstimo, quando o cancelamento é concluído, então o sistema não envia e-mail de aviso.

### HU03 — Cancelar qualquer empréstimo (técnico)
**Como** técnico do setor, **quero** cancelar qualquer empréstimo a qualquer momento, **para** tratar situações como equipamento que estraga de última hora.

Critérios de aceitação:
- Dado que sou técnico, quando cancelo um empréstimo, então o sistema permite o cancelamento independentemente do prazo.
- Dado que o técnico cancelou um empréstimo, quando o cancelamento é concluído, então o sistema envia e-mail avisando quem fez o pedido.
- Dado que um empréstimo foi cancelado (por qualquer via), quando o cancelamento ocorre, então o equipamento é liberado para novos pedidos.

### HU04 — Consultar agenda diária por equipamento (técnico)
**Como** técnico do balcão, **quero** ver a agenda do dia de cada equipamento na ordem dos horários, **para** saber o que vai sair.

Critérios de aceitação:
- Dado que sou técnico, quando consulto a agenda do dia de um equipamento, então o sistema exibe os empréstimos ordenados por horário.
- Dado que a consulta é feita na troca de aula, quando solicito a disponibilidade, então o sistema responde em no máximo 2 segundos.

### HU05 — Acompanhar e gerenciar empréstimos (técnico)
**Como** técnico do setor, **quero** acompanhar e gerenciar os empréstimos, **para** controlar a operação do balcão.

Critérios de aceitação:
- Dado que sou técnico, quando acesso o sistema, então não consigo fazer pedido de empréstimo para mim mesmo, apenas acompanhar e gerenciar.
- Dado que sou técnico, quando consulto empréstimos, então posso ver quem pegou cada equipamento.
- Dado que sou estudante ou professor, quando acesso o sistema, então só vejo os meus próprios empréstimos.

### HU06 — Consultar meus empréstimos (estudante/professor)
**Como** estudante ou professor, **quero** ver apenas os meus próprios empréstimos, **para** acompanhar minhas reservas.

Critérios de aceitação:
- Dado que sou estudante ou professor, quando consulto meus empréstimos, então o sistema exibe somente os meus.
- Dado que sou estudante ou professor, quando tento acessar empréstimos de outra pessoa, então o sistema não permite.

### HU07 — Manter histórico de empréstimos
**Como** técnico do setor, **quero** que o histórico de empréstimos fique guardado, **para** atender ao controle de patrimônio.

Critérios de aceitação:
- Dado que um empréstimo foi concluído, quando consulto o histórico, então os dados estão disponíveis por pelo menos 2 anos.

---

## (2) Requisitos não funcionais

1. **Desempenho:** a consulta de disponibilidade deve responder em no máximo 2 segundos.
2. **Segurança/Privacidade:** somente técnicos podem ver quem pegou cada equipamento; estudantes e professores só podem ver os próprios empréstimos.
3. **Retenção de dados:** o histórico de empréstimos deve ser guardado por pelo menos 2 anos (controle de patrimônio).
4. **Notificação:** o sistema deve enviar e-mail ao solicitante quando o cancelamento for feito pelo técnico (e não enviar quando o cancelamento for feito pelo próprio solicitante).
5. **Disponibilidade/Regra de negócio temporal:** o sistema deve operar respeitando o horário de funcionamento do setor (segunda a sexta, 8h–20h), não permitindo retirada/devolução fora desse intervalo nem em finais de semana.

> Observação: itens como “resposta em no máximo 2 segundos” e “retenção por 2 anos” foram citados explicitamente; os demais derivam diretamente de falas da entrevista.

---

## (3) Dúvidas para a próxima reunião

1. **Punição por atraso:** qual deve ser a punição para quem atrasar a devolução? Bloqueio temporário, registro, outro?
2. **Renovação:** como deve funcionar a renovação “na hora”? Há limite de renovaçõess, novo período, precisa passar pelo técnico?
3. **Manutenção/defeito:** como o sistema deve controlar equipamento que volta com defeito? Bloqueio automático, status de manutenção, quem altera?
4. **Prioridade (TCC/evento):** como identificar e comprovar a prioridade? A prioridade vale para qualquer equipamento e sobrepõe o limite de 2 empréstimos ativos?
5. **Limite de 2 empréstimos ativos:** o limite vale igualmente para estudantes e professores? “Ativos” inclui empréstimos já devolvidos no mesmo dia?
6. **Cancelamento pelo técnico:** além do e-mail, o solicitante precisa ser informado de outro modo? O e-mail é obrigatório no cadastro?
7. **Cadastro/autenticação:** como estudantes e professores acessam o sistema (login institucional)? Como são identificados os perfis (estudante, professor, técnico)?
8. **Equipamentos:** existe cadastro/patrimônio único por equipamento? Quantidades por tipo? O sistema controla estoque de cada modelo?
9. **Horário de retirada/devolução:** o horário informado é exato ou por faixa? O que acontece se a pessoa não retirar no horário?
10. **Consulta de agenda:** a agenda do dia deve considerar apenas o dia corrente ou também períodos futuros?
11. **Prioridade e conflitos:** em caso de conflito de reserva, a prioridade de TCC/evento deve sobrepor uma reserva já confirmada?
12. **Punição e histórico:** a punição por atraso deve considerar o histórico de 2 anos? Quem aplica/remove a punição?
