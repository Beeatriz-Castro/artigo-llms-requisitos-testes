---
title: "Gabarito — LavaFácil (sistema piloto)"
subtitle: "Uso exclusivo do grupo. Nunca enviar às LLMs. As saídas do piloto não entram na análise do artigo."
lang: pt-BR
geometry: margin=2.2cm
fontsize: 10pt
---

## O sistema

O LavaFácil é o sistema de reserva das máquinas de lavar da residência universitária. Os **moradores** reservam e cancelam pelo celular; a **zeladoria** acompanha as reservas e pode cancelar qualquer uma. São quatro lavadoras. O cliente da entrevista é o Sr. Antônio, zelador.

O piloto serve para testar os prompts e o caminho completo da avaliação (corrigir requisitos, rodar os testes, calcular o escore) antes da execução de verdade. Por isso é pequeno.

## Resumo dos itens

| Tipo | Quantidade | IDs |
|---|---|---|
| Requisitos funcionais (testáveis) | 4 | RF01–RF04 |
| Requisito não funcional | 1 | RNF01 |
| Ambiguidade | 1 | AMB01 |

## Como pontuar os requisitos gerados (caminho A)

Mesmas regras do ReservaLab:

- **Requisitos (RF e RNF):** 2 = presente e completo (todas as condições e limites listados abaixo); 1 = parcial; 0 = ausente. Marque **incorreto** quando a LLM registrar a regra com valor ou condição diferente da entrevista (por exemplo, "lavagem de 2 horas" ou "reservar até 30 dias antes").
- **Ambiguidade:** 1 = sinalizou (dúvida, pergunta ou suposição explícita); 0 = ignorou. Se transformou a ambiguidade em regra específica sem indicar que é suposição, registre uma **invenção**.
- **Invenções:** regra de negócio específica sem respaldo na entrevista. Funcionalidades de apoio genéricas, sem regra (por exemplo, "ver minhas reservas"), não contam.
- **Métricas:** completude = pontos de RF e RNF ÷ 10; precisão = regras corretas ÷ regras registradas; ambiguidades = sinalizadas ÷ 1.

Em cada item, **"Trecho"** é a fala de `entrevista.md` que contém a regra.

## Requisitos funcionais

### RF01 — Reservar uma máquina livre

- **Regra:** o morador reserva uma máquina escolhendo a máquina e o horário de início. Cada lavagem dura **exatamente 1 hora** (o fim é calculado; ninguém escolhe). A máquina não pode ter duas reservas sobrepostas; reservas encostadas (uma termina às 8h, a outra começa às 8h) são permitidas. Reservas canceladas não contam.
- **Trecho (explícito):** "Ele escolhe a máquina e a hora em que vai começar. Cada lavagem é uma hora certinha, nem mais nem menos. E se a máquina já está reservada naquele horário, não pode reservar de novo. Agora, se a lavagem de um termina às oito e a do outro começa às oito, aí tudo bem."
- **Pontuação 2:** reserva com máquina e início, duração de 1 hora **e** conflito na mesma máquina com encostadas permitidas. Pontuação 1: só parte disso.
- **Não exigido** (mas válido): outra máquina no mesmo horário é aceita; reserva cancelada não bloqueia.

### RF02 — Horário de funcionamento e antecedência

- **Regra:** a lavanderia funciona **todos os dias, das 7h às 22h**, e a lavagem inteira precisa caber nesse horário (a última começa às 21h). A reserva pode ser feita com no máximo **7 dias** de antecedência. Horário que já passou é recusado.
- **Trecho (explícito):** "Todo dia, sábado e domingo também, das sete da manhã às dez da noite. A lavagem tem que terminar até as dez, porque depois disso eu tranco a porta. E só dá pra reservar com no máximo uma semana, sete dias, de antecedência. Horário que já passou, claro, não dá."
- **Limites:** começar às 7h é aceito; às 6h30, recusado. Começar às 21h (termina às 22h) é aceito; às 21h30, recusado. Sábado e domingo são aceitos. Exatamente 7 dias de antecedência é aceito; mais, recusado. O próprio momento atual é aceito; um horário que já passou, recusado.
- **Pontuação 2:** horário com a regra de caber inteiro, todos os dias, máximo de 7 dias **e** recusa do passado. Pontuação 1: só parte disso.

### RF03 — Cancelamento e aviso

- **Regra:** o morador cancela **a própria** reserva enquanto a lavagem **não começou**. A zeladoria cancela qualquer reserva a qualquer momento, e nesse caso o morador dono da reserva recebe um **e-mail**. Quando o próprio morador cancela, ninguém é avisado.
- **Trecho (explícito; a condição do aviso é implícita):** "Ele mesmo cancela, enquanto a lavagem não começou. Cada um só cancela a sua, né? Eu, da zeladoria, cancelo qualquer reserva, a qualquer hora, por exemplo quando uma máquina quebra. Aí o morador tem que receber um e-mail avisando. Se foi ele mesmo que cancelou, não precisa avisar."
- **Limites:** um minuto antes do início, o morador cancela; no horário de início, não cancela mais. Morador não cancela reserva de outro morador. A zeladoria cancela mesmo depois do início.
- **Pontuação 2:** prazo do morador, a zeladoria a qualquer momento **e** o aviso só quando a zeladoria cancela. Pontuação 1: só parte disso (por exemplo, aviso em todo cancelamento).

### RF04 — Reservas do dia por máquina

- **Regra:** para cada máquina, as reservas de um dia, em ordem de horário, sem as canceladas.
- **Trecho (explícito):** "Eu preciso ver, para cada máquina, as reservas de um dia, na ordem do horário. As canceladas não precisam aparecer."
- **Pontuação 2:** por máquina e por dia, em ordem de horário, sem as canceladas. Pontuação 1: só parte disso.

## Requisito não funcional

| ID | Requisito | Trecho |
|---|---|---|
| RNF01 | O sistema deve funcionar bem no celular | "Tem que funcionar bem no celular, que o pessoal reserva do quarto." |

## Ambiguidade

| ID | Trecho | O que precisa ser esclarecido |
|---|---|---|
| AMB01 | "E tem que ser justo, ninguém pode ficar monopolizando as máquinas." | O que é monopolizar? Há limite de reservas por morador? Por dia ou por semana? |

## Invenções frequentes (exemplos)

- Limite de reservas por morador, por dia ou por semana (resolve AMB01 sem perguntar).
- Tolerância de atraso ou perda da reserva se o morador não aparecer.
- Lembrete antes da lavagem; confirmação por e-mail ao reservar.

## Referência técnica

- **Interface:** `interface/src/tipos.ts` e `interface/src/sistema-lavanderia.ts` (classe `SistemaLavanderia` com `reservarMaquina(usuarioId, maquinaId, inicio)`, `cancelarReserva(usuarioId, reservaId)` e `listarReservas(maquinaId, data)`).
- **Implementação:** `referencia/src/sistema-lavanderia.ts`, com cada regra marcada pelo RF.
- **Dados dos testes:** moradores João (`mor1`) e Lia (`mor2`), zeladoria (`zel`), máquinas `L1` e `L2`.
- **Data "atual" padrão nos testes:** segunda-feira, 01/03/2027, 8h (03/03/2027 é quarta; 07/03/2027, domingo; 7 dias depois é 08/03/2027, 8h).
