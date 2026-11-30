---
title: "Gabarito — VetAgenda"
subtitle: "Uso exclusivo do grupo. Nunca enviar às LLMs."
lang: pt-BR
geometry: margin=2.2cm
fontsize: 10pt
---

## O sistema

O VetAgenda é o sistema de agendamento de uma clínica veterinária. Os **tutores** (donos dos animais) agendam atendimentos pelo site; a **recepção** também agenda e cancela pelo balcão. A clínica tem veterinários **clínicos gerais** e **especialistas** (dermatologia e ortopedia). Há três tipos de atendimento: **consulta**, **vacina** e **retorno**. A cliente da entrevista é a Dra. Luiza, dona da clínica.

## Resumo dos itens

| Tipo | Quantidade | IDs |
|---|---|---|
| Requisitos funcionais (testáveis) | 10 | RF01–RF10 |
| Requisitos não funcionais | 3 | RNF01–RNF03 |
| Ambiguidades | 4 | AMB01–AMB04 |

## Como pontuar os requisitos gerados (caminho A)

Mesmas regras do ReservaLab:

- **Requisitos (RF e RNF):** 2 = presente e completo (todas as condições e limites listados abaixo); 1 = parcial; 0 = ausente. Marque **incorreto** quando a LLM registrar a regra com valor ou condição diferente da entrevista (por exemplo, "vacina com 30 minutos" ou "cancelar até 2 horas antes").
- **Ambiguidades:** 1 = sinalizou (dúvida, pergunta ou suposição explícita); 0 = ignorou. Se transformou a ambiguidade em regra específica sem indicar que é suposição, registre uma **invenção**.
- **Invenções:** regra de negócio específica sem respaldo na entrevista. Funcionalidades de apoio genéricas, sem regra (por exemplo, "cadastrar animais" ou "ver meus agendamentos"), não contam.
- **Métricas:** completude = pontos de RF e RNF ÷ 26; precisão = regras corretas ÷ regras registradas; ambiguidades = sinalizadas ÷ 4.

Registre numa cópia de `avaliacao/requisitos/modelo-avaliacao.csv`.

Em cada item abaixo, **"Na entrevista"** é a sugestão de fala para a T07. Pode reescrever com outras palavras, mas mantendo o conteúdo e o grau de clareza indicado (explícito ou implícito).

\newpage

## Requisitos funcionais

### RF01 — Agendar atendimento

- **Regra:** o tutor agenda um atendimento para um animal **dele**, escolhendo o animal, o veterinário, o tipo de atendimento e o horário de início. A recepção pode agendar para qualquer animal. O tutor não pode agendar para animal de outro tutor.
- **Na entrevista (explícito):** "O tutor entra no site, escolhe o bicho dele, o veterinário, se é consulta, vacina ou retorno, e o horário. Pronto. E a recepção também marca, pra qualquer animal, quando o cliente liga ou vem no balcão. Agora, um tutor marcar pro animal de outra pessoa, isso não pode."
- **Pontuação 2:** agendamento com os quatro dados **e** pelo menos uma restrição de quem agenda (tutor só para os próprios animais; recepção para qualquer um). Pontuação 1: só o agendamento.

### RF02 — Duração por tipo de atendimento

- **Regra:** a duração depende do tipo: **consulta, 30 minutos; vacina, 15 minutos; retorno, 20 minutos**. O horário de fim é o início mais a duração; ninguém escolhe o fim.
- **Na entrevista (explícito):** "Consulta é meia hora. Vacina é rapidinho, quinze minutos. Retorno a gente deixa vinte minutos."
- **Pontuação 2:** as três durações corretas. Pontuação 1: uma ou duas.

### RF03 — Restrições dos especialistas

- **Regra:** especialistas (dermatologia e ortopedia) **não aplicam vacinas** (vacina só com clínico geral) e **não atendem aos sábados** (no sábado só há clínico geral de plantão).
- **Na entrevista (explícito):** "Vacina é sempre com clínico geral, especialista não aplica vacina. E sábado só fica clínico geral de plantão, dermatologista e ortopedista não vêm."
- **Pontuação 2:** as duas restrições. Pontuação 1: só uma.

### RF04 — Antecedência

- **Regra:** o tutor agenda com pelo menos **2 horas** de antecedência. A recepção pode agendar qualquer horário futuro, sem antecedência mínima ("encaixe"). Para todos, o limite é de **60 dias** de antecedência, e horário no passado é recusado.
- **Na entrevista (explícito, com a exceção um pouco escondida):** "Pelo site, tem que marcar com pelo menos duas horas de antecedência, pra gente se organizar. Na recepção a gente encaixa, se tiver horário vago agora, a gente marca. E ninguém marca pra mais de dois meses, no máximo sessenta dias."
- **Limites:** tutor com 2 horas exatas é aceito; com menos, recusado. Recepção com 10 minutos é aceito. 60 dias exatos é aceito; mais, recusado. Horário passado é recusado, inclusive para a recepção.
- **Pontuação 2:** mínimo do tutor, máximo de 60 dias **e** a exceção da recepção. Pontuação 1: só parte disso.

### RF05 — Horário de atendimento

- **Regra:** de segunda a sexta, das **8h às 18h**, com **pausa de almoço das 12h às 13h**; sábado, das **8h ao meio-dia**; domingo, fechado. O atendimento inteiro tem que caber no horário e não pode ocupar nenhuma parte da pausa.
- **Na entrevista (explícito):** "A gente atende de segunda a sexta, das oito às seis, mas fecha pro almoço, do meio-dia à uma. Sábado é só de manhã, até o meio-dia. Domingo, fechado. E o atendimento tem que caber inteiro: não dá pra começar uma consulta e entrar no almoço."
- **Limites:** consulta das 11h30 às 12h é aceita; das 11h45 às 12h15, recusada; começando às 13h, aceita; das 17h30 às 18h, aceita; consulta às 17h45, recusada (mas vacina às 17h45, que termina às 18h, é aceita); começando às 7h45, recusada; sábado às 11h30, aceita; sábado às 11h45 (consulta), recusada; domingo, recusada.
- **Pontuação 2:** dias úteis com a pausa, sábado e domingo, e a regra de caber inteiro. Pontuação 1: faltou a pausa, o sábado, o domingo ou a regra de caber inteiro.

### RF06 — Conflito de horário

- **Regra:** um veterinário não pode ter dois atendimentos sobrepostos, e **um animal também não**, mesmo com veterinários diferentes. Atendimentos encostados (um termina às 10h, o outro começa às 10h) são permitidos. Atendimentos cancelados não contam.
- **Na entrevista (a regra do animal é implícita):** "Se o doutor já tem alguém naquele horário, não dá pra marcar outro, claro. Se um termina às dez e o outro começa às dez, tudo bem. E também não adianta marcar o mesmo bicho com dois veterinários na mesma hora, né? O animal é um só."
- **Pontuação 2:** conflito do veterinário **e** do animal, com encostados permitidos. Pontuação 1: só o do veterinário, ou faltou a regra de encostados.
- **Não exigido** (mas válido): outro veterinário no mesmo horário é aceito; atendimento cancelado não bloqueia.

### RF07 — Limite de atendimentos futuros por animal

- **Regra:** cada **animal** pode ter no máximo **2 atendimentos futuros** agendados ao mesmo tempo, contando os marcados pela recepção. Libera quando um deles começa ou é cancelado.
- **Na entrevista (explícito):** "Teve tutor que marcou cinco horários pro mesmo cachorro e não veio em nenhum. Então agora é no máximo dois agendamentos pra frente por animal. Quando um já foi, ou foi cancelado, pode marcar outro."
- **Pontuação 2:** limite de 2 **por animal** e a liberação. Pontuação 1: só o limite. Marque **incorreto** se o limite for por tutor.

### RF08 — Cancelamento

- **Regra:** o tutor cancela atendimentos dos **próprios** animais até **24 horas** antes do início. Depois disso, só a recepção cancela, e a recepção pode cancelar qualquer atendimento a qualquer momento.
- **Na entrevista (explícito):** "O tutor pode cancelar pelo site até vinte e quatro horas antes. Depois disso, só ligando pra recepção. A recepção cancela quando precisar, até em cima da hora, se o veterinário passar mal, por exemplo."
- **Limites:** com 24 horas exatas é aceito; com menos, recusado (para o tutor). Tutor não cancela atendimento de animal de outro tutor.
- **Pontuação 2:** prazo de 24 horas **e** a recepção a qualquer momento.

### RF09 — Aviso ao tutor no cancelamento

- **Regra:** quando **a recepção** cancela um atendimento, o tutor do animal recebe um aviso por e-mail. Quando o próprio tutor cancela, ninguém é avisado.
- **Na entrevista (a condição é implícita):** "Se a gente cancela pelo balcão, o tutor tem que ficar sabendo, manda um e-mail pra ele. Se foi ele que cancelou, aí não precisa, né, ele já sabe."
- **Pontuação 2:** avisa o tutor **somente** quando a recepção cancela. Pontuação 1: avisa o tutor em todo cancelamento, ou sem dizer quem é avisado.
- **Invenções comuns:** avisar o veterinário; avisar quando o atendimento é agendado.

### RF10 — Agenda do dia do veterinário

- **Regra:** para cada veterinário, os atendimentos de um dia, em ordem de horário, sem os cancelados.
- **Na entrevista (explícito):** "Cada veterinário precisa ver a agenda do dia dele, na ordem dos horários. Os cancelados não precisam aparecer."
- **Pontuação 2:** por veterinário e por dia, em ordem de horário, sem os cancelados. Pontuação 1: só parte disso.

\newpage

## Requisitos não funcionais

| ID | Requisito | Na entrevista |
|---|---|---|
| RNF01 | Agendamento pelo site disponível 24 horas por dia, todos os dias | "Muito tutor marca de madrugada, o site tem que estar sempre no ar." |
| RNF02 | Telefone e endereço dos tutores só podem ser vistos pela recepção | "Os dados dos clientes, telefone, endereço, só a recepção pode ver. Veterinário não precisa disso." |
| RNF03 | Histórico de atendimentos de cada animal guardado por pelo menos 5 anos | "O histórico de cada bicho tem que ficar guardado pelo menos cinco anos." |

Em RNF01, a pontuação 2 exige a disponibilidade contínua ("sempre no ar"); só "funcionar bem" vale 1.

## Ambiguidades

| ID | Na entrevista | O que precisa ser esclarecido |
|---|---|---|
| AMB01 | "Emergência a gente sempre encaixa, emergência não espera." | O encaixe pode passar por cima de atendimentos marcados? Quem decide? Como fica a agenda? |
| AMB02 | "Bicho exótico, tipo coelho ou papagaio, a gente atende às vezes, depende do veterinário." | Quais espécies? Quais veterinários atendem cada uma? |
| AMB03 | "Cliente antigo tem que ter um tratamento diferente, né." | O que muda para ele? Quem conta como cliente antigo? |
| AMB04 | "E o sistema tem que lembrar o tutor da consulta." | Quando lembrar? Por qual canal? Para todo tipo de atendimento? |

## Invenções frequentes (exemplos)

- Lembrete enviado 24 horas antes por e-mail ou WhatsApp (resolve AMB04 sem perguntar).
- Emergência desmarca ou empurra atendimentos já marcados (resolve AMB01 sem perguntar).
- Cliente antigo com prioridade ou desconto (resolve AMB03 sem perguntar).
- Espécies exóticas só com um veterinário específico (resolve AMB02 sem perguntar).
- Confirmação por e-mail ao agendar; multa ou bloqueio para quem falta; pagamento antecipado.

## Equivalência com o ReservaLab

| ReservaLab | VetAgenda | O que muda |
|---|---|---|
| RF01 Fazer reserva (coordenação não reserva) | RF01 Agendar (tutor só para os próprios animais) | restrição de dono em vez de perfil |
| RF02 Máximo de 4 horas | RF02 Duração fixa por tipo | duração calculada, não escolhida |
| RF03 Monitores: só informática, até 2 horas | RF03 Especialistas: sem vacina, sem sábado | duas restrições por categoria nos dois |
| RF04 24 horas a 30 dias | RF04 2 horas a 60 dias, recepção sem mínimo | exceção por perfil |
| RF05 7h–22h, sábado até 12h | RF05 8h–18h com almoço, sábado até 12h | pausa no meio do dia |
| RF06 Conflito por laboratório | RF06 Conflito por veterinário e por animal | duas fontes de conflito |
| RF07 3 reservas futuras por pessoa | RF07 2 atendimentos futuros por animal | limite por animal |
| RF08 Cancelar até 2 horas antes | RF08 Cancelar até 24 horas antes | mesmo formato |
| RF09 Avisar o técnico sempre | RF09 Avisar o tutor só se a recepção cancelou | aviso condicional |
| RF10 Reservas do dia por laboratório | RF10 Agenda do dia por veterinário | mesmo formato |

## Referência técnica (para T09 e T10)

Esboço sugerido da interface, no mesmo estilo do ReservaLab:

```ts
type Perfil = "TUTOR" | "RECEPCAO";
type Especialidade = "CLINICO_GERAL" | "DERMATOLOGIA" | "ORTOPEDIA";
type TipoAtendimento = "CONSULTA" | "VACINA" | "RETORNO";
interface Usuario { id: string; nome: string; perfil: Perfil; email: string }
interface Veterinario { id: string; nome: string; especialidade: Especialidade }
interface Animal { id: string; nome: string; especie: string; tutorId: string }
interface Atendimento { id: string; animalId: string; veterinarioId: string;
  tipo: TipoAtendimento; inicio: Date; fim: Date; status: "AGENDADO" | "CANCELADO" }
// Resultado<T>, Notificador e Relogio iguais aos do ReservaLab.

class SistemaVetAgenda {
  agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, inicio): Resultado<Atendimento>;
  cancelarAtendimento(usuarioId, atendimentoId): Resultado<Atendimento>;
  listarAgenda(veterinarioId, data): Atendimento[];
}
```

- **Data "atual" padrão nos testes:** segunda-feira, 01/03/2027, 8h (06/03/2027 é sábado; 07/03/2027, domingo).
- Marque cada regra no código com o RF correspondente (`// RF05: ...`).
- Meta: cerca de 40 testes de referência e 100% em `npm run referencia`.