# Especificação de Requisitos — Sistema LavaFácil

Com base exclusivamente na transcrição da entrevista, foram identificados os requisitos funcionais, os requisitos não funcionais e os pontos que precisam ser esclarecidos com a cliente.

# 1. Histórias de usuário e critérios de aceitação

As histórias foram organizadas por funcionalidades e pelos papéis identificados na entrevista: morador e zelador (zeladoria).

## HU01 — Realizar reserva de lavagem

Como morador, quero reservar uma máquina de lavar pelo celular, escolhendo a máquina e o horário de início, para garantir meu horário de utilização da lavanderia.

Critérios de aceitação:

- Dado que o morador esteja utilizando o sistema pelo celular, quando acessar a funcionalidade de reservas, então deverá poder iniciar uma nova reserva.
- Dado que o morador esteja realizando uma reserva, quando selecionar uma máquina e um horário de início, então o sistema deverá considerar essas informações para a reserva.
- Dado que uma reserva seja realizada com sucesso, quando o sistema confirmar a operação, então a reserva deverá ficar registrada.

## HU02 — Definir duração da lavagem

Como morador, quero que cada reserva tenha duração fixa de uma hora, para garantir a organização dos horários de utilização das máquinas.

Critérios de aceitação:

- Dado que o morador selecione um horário de início, quando realizar a reserva, então o sistema deverá definir automaticamente o horário de término para uma hora depois.
- Dado que uma lavagem comece às 7h, quando o sistema calcular seu término, então deverá considerar 8h como horário final.

## HU03 — Impedir conflitos de horários

Como morador, quero que o sistema impeça reservas sobrepostas para a mesma máquina, para evitar conflitos de utilização.

Critérios de aceitação:

- Dado que uma máquina já esteja reservada em determinado intervalo, quando outro morador tentar reservar um horário que se sobreponha a esse intervalo, então o sistema deverá impedir a reserva.
- Dado que uma lavagem termine às 8h, quando outro morador reservar a mesma máquina para começar às 8h, então o sistema deverá permitir a reserva.
- Dado que uma máquina esteja reservada em determinado horário, quando outro morador tentar reservar outra máquina no mesmo horário, então o sistema deverá permitir a reserva.

## HU04 — Respeitar os horários de funcionamento da lavanderia

Como morador, quero realizar reservas somente dentro do horário de funcionamento da lavanderia, para utilizar as máquinas nos períodos permitidos.

Critérios de aceitação:

- Dado que a lavanderia funcione diariamente das 7h às 22h, quando o morador consultar os horários disponíveis, então o sistema deverá considerar esse período.
- Dado que o morador tente reservar uma lavagem antes das 7h, quando confirmar a reserva, então o sistema deverá impedir a operação.
- Dado que o morador tente reservar uma lavagem cujo término ultrapasse as 22h, quando confirmar a reserva, então o sistema deverá impedir a operação.
- Dado que a lavanderia funcione aos sábados e domingos, quando o morador consultar esses dias, então o sistema deverá permitir reservas dentro do horário de funcionamento.

## HU05 — Respeitar o limite de antecedência das reservas

Como morador, quero reservar máquinas com até sete dias de antecedência, para planejar a utilização da lavanderia.

Critérios de aceitação:

- Dado que o morador tente realizar uma reserva para uma data dentro dos próximos sete dias, quando selecionar um horário disponível, então o sistema deverá permitir a reserva, desde que os demais critérios sejam atendidos.
- Dado que o morador tente realizar uma reserva para uma data com mais de sete dias de antecedência, quando confirmar a operação, então o sistema deverá impedir a reserva.
- Dado que o morador tente reservar um horário que já passou, quando confirmar a operação, então o sistema deverá impedir a reserva.

## HU06 — Cancelar a própria reserva

Como morador, quero cancelar minhas próprias reservas antes do início da lavagem, para liberar o horário caso não precise mais utilizar a máquina.

Critérios de aceitação:

- Dado que o morador possua uma reserva ainda não iniciada, quando solicitar seu cancelamento, então o sistema deverá cancelar a reserva.
- Dado que o morador tente cancelar uma reserva de outro morador, quando solicitar o cancelamento, então o sistema deverá impedir a operação.
- Dado que a lavagem já tenha começado, quando o morador tentar cancelar a reserva, então o sistema deverá impedir o cancelamento.
- Dado que o morador cancele sua própria reserva, quando o cancelamento for realizado, então o sistema não deverá enviar e-mail de notificação.

## HU07 — Cancelar qualquer reserva pela zeladoria

Como zelador, quero cancelar qualquer reserva a qualquer momento, para resolver situações excepcionais, como a quebra de uma máquina.

Critérios de aceitação:

- Dado que exista uma reserva ativa, quando o zelador solicitar seu cancelamento, então o sistema deverá permitir a operação.
- Dado que uma reserva seja cancelada pelo zelador, quando o cancelamento for concluído, então o sistema deverá enviar um e-mail ao morador responsável pela reserva.
- Dado que o zelador cancele uma reserva de uma lavagem já iniciada, quando realizar a operação, então o sistema deverá permitir o cancelamento, conforme a autorização de cancelar a qualquer hora.
- Dado que uma reserva seja cancelada pela zeladoria, quando o sistema atualizar seu estado, então ela não deverá aparecer na consulta de reservas do dia.

## HU08 — Notificar o morador sobre cancelamentos realizados pela zeladoria

Como morador, quero receber um e-mail quando a zeladoria cancelar minha reserva, para ficar informado sobre alterações no meu agendamento.

Critérios de aceitação:

- Dado que o zelador cancele uma reserva vinculada ao morador, quando o cancelamento for confirmado, então o sistema deverá enviar um e-mail de notificação ao morador.
- Dado que o próprio morador cancele sua reserva, quando o cancelamento for confirmado, então o sistema não deverá enviar e-mail de notificação.

## HU09 — Consultar reservas por máquina e por dia

Como zelador, quero consultar as reservas de cada máquina em um determinado dia, organizadas por horário, para acompanhar e organizar a utilização da lavanderia.

Critérios de aceitação:

- Dado que existam reservas para determinada máquina em um dia, quando o zelador consultar esse dia, então o sistema deverá apresentar as reservas daquela máquina.
- Dado que existam várias reservas para uma máquina no mesmo dia, quando o zelador consultar a agenda, então o sistema deverá apresentar as reservas em ordem crescente de horário.
- Dado que existam reservas canceladas, quando o zelador consultar a agenda, então o sistema não deverá exibir as reservas canceladas.
- Dado que existam quatro lavadoras cadastradas, quando o zelador consultar as reservas, então deverá ser possível identificar as reservas correspondentes a cada máquina.

## HU10 — Garantir a utilização justa das máquinas

Como zelador, quero que o sistema controle a quantidade de reservas realizadas por cada morador, para evitar que alguém monopolize a utilização das máquinas.

Critérios de aceitação:

- Dado que um morador realize reservas, quando atingir algum limite de utilização estabelecido pelo sistema, então o sistema deverá impedir novas reservas conforme as regras de utilização.
- Dado que um morador tente realizar uma reserva, quando ainda estiver dentro dos limites permitidos, então o sistema deverá permitir a operação, desde que os demais critérios sejam atendidos.

Observação: a necessidade de controle de utilização justa foi identificada na entrevista, mas não foram especificadas as regras para determinar o limite de reservas. Portanto, os critérios dessa história ainda dependem de esclarecimento.

# 2. Requisitos não funcionais

Os requisitos não funcionais identificados diretamente ou derivados das declarações da entrevista são:

| ID | Requisito não funcional | Descrição |
| --- | --- | --- |
| RNF01 | Usabilidade | O sistema deve oferecer uma experiência de utilização adequada para reservas realizadas pelo celular. |
| RNF02 | Responsividade | A interface deve adaptar-se às telas de dispositivos móveis, permitindo que os moradores façam reservas pelo celular. |

Observação: a entrevista apresenta poucas informações sobre requisitos não funcionais. Não foram mencionados explicitamente requisitos de segurança, desempenho, disponibilidade, acessibilidade, compatibilidade com navegadores ou proteção de dados. Esses aspectos não devem ser considerados requisitos confirmados sem validação com a cliente.

# 3. Dúvidas para a próxima reunião com a cliente

As dúvidas foram agrupadas por assunto para facilitar a validação dos requisitos.

## 3.1. Regras de utilização e reservas

1. Existe um limite de reservas que cada morador pode realizar por dia, semana ou mês?
2. O limite de utilização será baseado na quantidade de reservas futuras, na quantidade de lavagens realizadas ou no tempo total de utilização?
3. Um morador poderá reservar mais de uma máquina no mesmo horário?
4. O morador poderá manter várias reservas futuras simultaneamente?
5. A reserva será confirmada imediatamente ou dependerá de alguma aprovação?
6. O sistema deverá apresentar os horários disponíveis antes de o morador escolher a máquina?

## 3.2. Cancelamentos

7. O morador poderá cancelar uma reserva até exatamente o horário de início ou o cancelamento deverá ocorrer alguns minutos antes?
8. Quando a zeladoria cancelar uma reserva já iniciada, o que deverá acontecer com o tempo restante da lavagem?
9. O sistema deverá registrar o motivo do cancelamento realizado pela zeladoria?
10. O morador poderá visualizar o histórico de reservas canceladas?

## 3.3. Notificações

11. Como será obtido e validado o endereço de e-mail dos moradores?
12. O e-mail de cancelamento deverá informar o motivo do cancelamento?
13. O sistema deverá enviar outras notificações, como confirmação de reserva, lembrete de lavagem ou aviso de início próximo?
14. O que deverá acontecer se o envio do e-mail falhar?

## 3.4. Máquinas e funcionamento da lavanderia

15. As quatro lavadoras terão identificação própria, como número ou nome?
16. A zeladoria poderá cadastrar, editar ou remover máquinas?
17. Quando uma máquina quebrar, será possível bloqueá-la temporariamente para impedir novas reservas?
18. O horário de funcionamento será sempre das 7h às 22h, inclusive em feriados?
19. A zeladoria poderá alterar excepcionalmente o horário de funcionamento da lavanderia?

## 3.5. Usuários e permissões

20. Como será feito o cadastro dos moradores no sistema?
21. O acesso será realizado por login e senha, e-mail institucional ou outro método?
22. Como o sistema identificará quem é morador e quem pertence à zeladoria?
23. Existirá mais de um usuário com perfil de zelador?
24. O morador poderá consultar apenas suas próprias reservas ou também visualizar as reservas dos demais moradores?

## 3.6. Interface e requisitos não funcionais

25. Além dos celulares, o sistema também deverá funcionar em computadores e tablets?
26. Existe preferência por algum navegador ou sistema operacional?
27. O sistema deverá oferecer algum recurso de acessibilidade?
28. Existe um tempo máximo esperado para carregar as páginas e confirmar uma reserva?
29. O sistema deverá estar disponível 24 horas por dia, mesmo fora do horário de funcionamento da lavanderia?
30. Existem requisitos específicos de segurança e privacidade para proteger os dados dos moradores?

# 4. Resumo da análise

A partir da entrevista, foram identificadas 10 histórias de usuário, 2 requisitos não funcionais e 30 dúvidas para refinamento.

| Categoria | Quantidade | Situação |
| --- | --- | --- |
| Histórias de usuário | 10 | Identificadas |
| Requisitos não funcionais | 2 | Identificados |
| Dúvidas para próxima reunião | 30 | Pendentes de esclarecimento |

## Regras de negócio consolidadas

Para facilitar a validação com a cliente, as principais regras identificadas são:

| ID | Regra de negócio |
| --- | --- |
| RN01 | O sistema deve considerar quatro lavadoras. |
| RN02 | Cada lavagem deve durar exatamente uma hora. |
| RN03 | Não são permitidas reservas com horários sobrepostos para a mesma máquina. |
| RN04 | Uma lavagem pode começar exatamente no horário em que outra termina. |
| RN05 | A lavanderia funciona todos os dias, das 7h às 22h. |
| RN06 | A lavagem deve terminar até as 22h. |
| RN07 | As reservas podem ser realizadas com até sete dias de antecedência. |
| RN08 | Não são permitidas reservas para horários passados. |
| RN09 | O morador só pode cancelar suas próprias reservas antes do início da lavagem. |
| RN10 | A zeladoria pode cancelar qualquer reserva a qualquer momento. |
| RN11 | Cancelamentos realizados pela zeladoria devem gerar notificação por e-mail ao morador. |
| RN12 | Cancelamentos realizados pelo próprio morador não devem gerar e-mail. |
| RN13 | A consulta da zeladoria deve apresentar as reservas por máquina, em ordem cronológica, sem exibir as canceladas. |
| RN14 | Deve existir um mecanismo que impeça a monopolização das máquinas pelos moradores, cuja regra ainda precisa ser definida. |

Recomendação como analista de requisitos: antes de iniciar o desenvolvimento, eu priorizaria a definição da política de utilização justa (RN14), das regras de cadastro e autenticação e do comportamento de bloqueio de máquinas quebradas. São pontos que afetam diretamente as funcionalidades centrais e ainda não possuem detalhamento suficiente para implementação.
