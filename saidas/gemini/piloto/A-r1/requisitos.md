## (1) Histórias de usuário e critérios de aceitação

### HU01 — Reservar lavadora

Como **morador**, quero **reservar uma das quatro lavadoras escolhendo a máquina e o horário de início (com duração fixa de uma hora)**, para **evitar confusões, folhas sumindo ou nomes riscados no uso da lavanderia**.

* **Critério de aceitação 1 (Reserva válida):**
* **Dado** que a lavanderia funciona todos os dias das 7h às 22h, uma lavadora está disponível no horário escolhido (com término até as 22h), o horário não passou e a data está dentro do limite de até sete dias de antecedência,
* **quando** o morador confirma a reserva de uma hora pelo celular,
* **então** a reserva é registrada para aquela máquina no horário solicitado.


* **Critério de aceitação 2 (Conflito de horário):**
* **Dado** que uma máquina já possui reserva ativa em um horário,
* **quando** outro morador tenta reservar a mesma máquina no mesmo horário,
* **então** a nova reserva não é permitida.


* **Critério de aceitação 3 (Horários contíguos):**
* **Dado** que uma lavagem termina em um horário (por exemplo, às 8h),
* **quando** outro morador tenta reservar a mesma máquina começando no mesmo horário (às 8h),
* **então** a reserva é permitida, respeitando o funcionamento até as 22h.


* **Critério de aceitação 4 (Horário encerramento, passado ou além de sete dias):**
* **Dado** que o horário escolhido faz a lavagem ultrapassar as 22h, já passou ou está a mais de sete dias de antecedência,
* **quando** o morador tenta realizar a reserva,
* **então** a reserva não é permitida.



### HU02 — Cancelar a própria reserva

Como **morador**, quero **cancelar a minha própria reserva antes de a lavagem começar**, para **liberar o horário caso eu desista da lavagem**.

* **Critério de aceitação 1 (Cancelamento dentro do prazo):**
* **Dado** que o morador possui uma reserva ativa cujo horário de início ainda não começou,
* **quando** o morador cancela a sua própria reserva,
* **então** a reserva é cancelada e nenhum e-mail de aviso é enviado.


* **Critério de aceitação 2 (Tentativa de cancelar reserva de outro morador):**
* **Dado** que existe uma reserva ativa pertencente a outro morador,
* **quando** o morador tenta cancelar essa reserva,
* **então** o cancelamento não é permitido.


* **Critério de aceitação 3 (Lavagem já iniciada):**
* **Dado** que o horário de início da reserva do morador já começou,
* **quando** o morador tenta cancelar a reserva,
* **então** o cancelamento pelo morador não é permitido.



### HU03 — Cancelar qualquer reserva e notificar morador

Como **zeladoria**, quero **cancelar qualquer reserva a qualquer hora (como em caso de quebra de máquina)**, para **garantir que o morador seja avisado por e-mail quando a reserva for cancelada pela zeladoria**.

* **Critério de aceitação 1 (Cancelamento pela zeladoria com envio de e-mail):**
* **Dado** que existe uma reserva registrada,
* **quando** a zeladoria cancela essa reserva a qualquer hora,
* **então** a reserva é cancelada e o morador recebe um e-mail avisando sobre o cancelamento.



### HU04 — Consultar reservas ativas por máquina e dia

Como **zeladoria**, quero **visualizar, para cada máquina, as reservas de um dia ordenadas por horário, sem exibir as canceladas**, para **acompanhar a organização do uso diário das lavadoras**.

* **Critério de aceitação 1 (Listagem ordenada sem canceladas):**
* **Dado** que existem reservas registradas para um dia específico em uma máquina, incluindo reservas ativas e reservas canceladas,
* **quando** a zeladoria consulta as reservas daquela máquina para o dia,
* **então** são exibidas apenas as reservas não canceladas, ordenadas pelo horário.



---

## (2) Requisitos não funcionais

* **Usabilidade / Responsividade móvel:** O sistema deve funcionar bem no celular, pois os moradores realizam reservas a partir do quarto.
* **Equidade / Justiça no uso:** O sistema deve promover um uso justo das máquinas, evitando que alguém monopolize o recurso (a entrevista cita a necessidade de ser justo e ninguém monopolizar, sem detalhar regras numéricas ou mecânicas).

---

## (3) Dúvidas para a próxima reunião com a cliente

* **Regra contra monopólio:** O que significa, na prática, "ninguém pode ficar monopolizando as máquinas" (por exemplo, limite de reservas por morador por dia, por semana, simultâneas ou de horas consecutivas)?
* **E-mail dos moradores:** O sistema já possui cadastro de e-mail dos moradores ou o morador informa/cadastra o e-mail para receber o aviso de cancelamento feito pela zeladoria?
* **Identificação e autenticação:** Como o morador e a zeladoria são identificados no sistema para garantir que cada morador cancele apenas a própria reserva e que somente a zeladoria cancele qualquer reserva a qualquer hora?
* **Cancelamento pela zeladoria após o início:** Quando o Sr. Antônio diz que a zeladoria cancela "a qualquer hora", isso inclui reservas cujo horário já começou ou já passou, e o e-mail é enviado nesses casos também?
* **Horário limite de início e término:** Como o funcionamento vai das 7h às 22h e cada lavagem dura uma hora exata com término até as 22h, o último horário de início permitido é às 21h?
* **Contagem dos 7 dias de antecedência:** Os sete dias de antecedência são contados a partir da data/hora atual até o horário da reserva desejada?
* **Reativação ou histórico:** Uma vez cancelada uma reserva, o horário volta a ficar disponível imediatamente para outros moradores? O histórico de canceladas fica oculto apenas na visão diária da zeladoria ou não é exibido em lugar nenhum?
* **Outras informações na consulta da zeladoria:** Além do horário e da máquina, quais dados o Sr. Antônio precisa ver em cada reserva na consulta diária (por exemplo, nome do morador)?
