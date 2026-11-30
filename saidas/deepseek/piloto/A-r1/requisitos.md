Com base **apenas** na transcrição, segue o levantamento.

---

## (1) Histórias de usuário e critérios de aceitação

### US01 — Reservar lavagem pelo celular
**Como** morador, **quero** reservar uma máquina de lavar pelo celular, **para** não precisar usar a folha pendurada na porta da lavanderia.

**Critérios de aceitação:**
- **Dado** que o morador está reservando uma lavagem, **quando** ele escolhe a máquina e o horário de início, **então** o sistema deve registrar a reserva.
- **Dado** que o morador está reservando, **quando** ele escolhe o horário, **então** o sistema deve considerar cada lavagem como uma hora exata de duração.
- **Dado** que o morador está reservando, **quando** o horário escolhido já passou, **então** o sistema não deve permitir a reserva.
- **Dado** que o morador está reservando, **quando** a data escolhida estiver a mais de sete dias de antecedência, **então** o sistema não deve permitir a reserva.
- **Dado** que o morador está reservando, **quando** o horário escolhido estiver fora do funcionamento da lavanderia (antes das 7h ou com término após as 22h), **então** o sistema não deve permitir a reserva.

### US02 — Impedir reserva de horário já ocupado
**Como** morador, **quero** que o sistema impeça reservar um horário já reservado para a mesma máquina, **para** que eu não tenha conflito com outro morador.

**Critérios de aceitação:**
- **Dado** que uma máquina já tem reserva em determinado horário, **quando** o morador tentar reservar a mesma máquina nesse horário, **então** o sistema não deve permitir a reserva.
- **Dado** que a lavagem de um morador termina às 8h, **quando** outro morador tentar reservar a mesma máquina começando às 8h, **então** o sistema deve permitir a reserva.
- **Dado** que o morador reserva uma lavagem, **quando** a reserva é registrada, **então** ela deve durar exatamente uma hora.

### US03 — Cancelar a própria reserva
**Como** morador, **quero** cancelar a minha reserva, **para** liberar a máquina caso eu desista da lavagem.

**Critérios de aceitação:**
- **Dado** que o morador tem uma reserva ainda não iniciada, **quando** ele solicitar o cancelamento, **então** o sistema deve cancelar a reserva.
- **Dado** que a lavagem do morador já começou, **quando** ele solicitar o cancelamento, **então** o sistema não deve permitir o cancelamento.
- **Dado** que o morador tem uma reserva, **quando** ele tentar cancelar a reserva de outro morador, **então** o sistema não deve permitir o cancelamento.
- **Dado** que o morador cancelou a própria reserva, **quando** o cancelamento for concluído, **então** o sistema não deve enviar e-mail de aviso.

### US04 — Cancelar qualquer reserva (zeladoria)
**Como** zelador, **quero** cancelar qualquer reserva a qualquer hora, **para** lidar com situações como quebra de máquina.

**Critérios de aceitação:**
- **Dado** que existe uma reserva de qualquer morador, **quando** o zelador solicitar o cancelamento, **então** o sistema deve cancelar a reserva, independentemente do horário.
- **Dado** que o zelador cancelou uma reserva, **quando** o cancelamento for concluído, **então** o sistema deve enviar um e-mail avisando o morador.

### US05 — Consultar reservas do dia por máquina
**Como** zelador, **quero** ver, para cada máquina, as reservas de um dia em ordem de horário, **para** acompanhar a organização da lavanderia.

**Critérios de aceitação:**
- **Dado** que o zelador consulta as reservas de um dia, **quando** a consulta é exibida, **então** o sistema deve mostrar as reservas agrupadas por máquina, em ordem de horário.
- **Dado** que existem reservas canceladas, **quando** o zelador consulta as reservas do dia, **então** as canceladas não devem aparecer na listagem.

### US06 — Evitar monopólio das máquinas
**Como** zelador, **quero** que o sistema impeça que um morador monopolize as máquinas, **para** que o uso seja justo entre os moradores.

**Critérios de aceitação:**
- **Dado** que um morador já possui reservas, **quando** ele tentar fazer novas reservas que caracterizem monopólio das máquinas, **então** o sistema deve impedir.

> **Observação:** a entrevista não define o que é “monopolizar” (quantidade limite de reservas por morador, por período, etc.), por isso o critério acima ficou genérico — ver dúvida D1.

### US07 — Usar o sistema no celular
**Como** morador, **quero** usar o sistema bem no celular, **para** reservar as máquinas do meu quarto.

**Critérios de aceitação:**
- **Dado** que o morador acessa o sistema pelo celular, **quando** ele utiliza as funcionalidades de reserva, **então** o sistema deve funcionar adequadamente nesse dispositivo.

> **Observação:** “funcionar bem” não foi detalhado; ver dúvida D4.

---

## (2) Requisitos não funcionais

1. **Compatibilidade/dispositivo:** o sistema deve funcionar bem em celular, já que os moradores reservam do quarto.
2. **Disponibilidade de uso:** a lavanderia (e, por consequência, as reservas) funciona todos os dias, incluindo sábado e domingo, das 7h às 22h.
3. **Notificação:** o sistema deve enviar e-mail ao morador quando uma reserva for cancelada pela zeladoria.
4. **Janela de reserva:** o sistema deve limitar reservas a no máximo 7 dias de antecedência.
5. **Granularidade temporal:** cada lavagem corresponde a exatamente uma hora.
6. **Integridade de dados:** o sistema não pode permitir duas reservas conflitantes para a mesma máquina no mesmo horário.

---

## (3) Dúvidas para a próxima reunião

1. **Monopólio:** o que exatamente significa “ninguém pode ficar monopolizando as máquinas”? Há limite de reservas por morador (por dia/semana)? Quantas?
2. **Identificação do morador:** como o morador é identificado no sistema (login, matrícula, e-mail)? O cancelamento “cada um só cancela a sua” depende disso.
3. **Cancelamento pelo morador:** o cancelamento pelo próprio morador gera algum registro/notificação para a zeladoria, mesmo sem e-mail para ele?
4. **“Funcionar bem no celular”:** há requisitos específicos (aplicativo, site responsivo, sistemas operacionais suportados)?
5. **E-mail de aviso:** qual endereço é usado? O sistema já tem os e-mails dos moradores cadastrados? E se o morador não tiver e-mail cadastrado?
6. **Reservas canceladas e reuso do horário:** quando uma reserva é cancelada, o horário volta a ficar disponível para reserva por outros moradores?
7. **Antecedência mínima:** existe alguma regra de antecedência mínima para reservar (ex.: não pode reservar para daqui a 5 minutos)? A entrevista só fala em horário que já passou.
8. **Visualização do zelador:** a listagem por máquina/dia precisa ser impressa ou exportada, ou basta na tela?
9. **Máquina quebrada:** quando o zelador cancela por quebra, a máquina fica indisponível para novas reservas até conserto, ou apenas aquela reserva é cancelada?
10. **Histórico:** o zelador precisa consultar dias passados ou apenas o dia corrente/futuros?
