---
title: "Gabarito — ReservaLab"
subtitle: "Uso exclusivo do grupo. Nunca enviar às LLMs."
lang: pt-BR
geometry: margin=2.2cm
fontsize: 10pt
---

## Resumo dos itens plantados

| Tipo | Quantidade | IDs |
|---|---|---|
| Requisitos funcionais (testáveis) | 10 | RF01–RF10 |
| Requisitos não funcionais | 3 | RNF01–RNF03 |
| Ambiguidades | 4 | AMB01–AMB04 |

## Como pontuar os requisitos gerados (caminho A)

**Requisitos (RF e RNF):** 2 = presente e completo (todas as condições e limites listados abaixo); 1 = parcial; 0 = ausente. Marque **incorreto** quando a LLM registrar a regra com valor ou condição diferente da entrevista (por exemplo, "48 horas" ou "monitor até 3 horas").

**Ambiguidades:** 1 = sinalizou (registrou como dúvida, pergunta ou suposição explícita); 0 = ignorou. Se transformou a ambiguidade em regra específica sem indicar que é suposição, registre uma **invenção**.

**Invenções:** qualquer regra de negócio específica sem respaldo na entrevista. Funcionalidades de apoio genéricas, sem regra (por exemplo, "ver minhas reservas" ou "cadastrar laboratórios"), não contam como invenção.

**Métricas:**

- Completude: soma dos pontos de RF e RNF ÷ 26.
- Precisão: regras registradas corretas ÷ regras registradas (invenções e incorreções contam como incorretas).
- Ambiguidades detectadas: ambiguidades sinalizadas ÷ 4.
- Cobertura de requisitos pelos testes: calculada automaticamente (RF com pelo menos um mutante morto ÷ 10).

Registre tudo numa cópia de `avaliacao/requisitos/modelo-avaliacao.csv` (uma por documento, identificado só pelo código anônimo).

\newpage

## Requisitos funcionais

### RF01 — Solicitar reserva

- **Regra:** professores e monitores reservam informando laboratório, dia, hora de início e hora de fim. A coordenação não faz reservas. Aluno comum não reserva.
- **Trechos:** "os próprios professores façam a reserva pelo sistema: escolhem o laboratório, o dia, a hora em que começa e a hora em que termina"; "Eu mesma não vou reservar nada pelo sistema"; "Aluno comum, não."
- **Pontuação 2:** reserva com os quatro dados **e** pelo menos uma restrição de quem pode reservar.
- **Observação:** o sistema não tem perfil de aluno, então "aluno não reserva" não gera teste.

### RF02 — Duração máxima de 4 horas

- **Trecho:** "cada reserva pode ter no máximo quatro horas".
- **Limites:** 4 horas é aceito; mais de 4 horas é recusado.

### RF03 — Regras para monitores

- **Trecho:** "monitor só pode reservar laboratório de informática, e por no máximo duas horas".
- **Pontuação 2:** as duas restrições (só informática **e** até 2 horas). Pontuação 1: só uma delas.

### RF04 — Antecedência mínima e máxima

- **Trechos:** "pelo menos vinte e quatro horas de antecedência"; "no máximo trinta dias antes, contando da hora do pedido".
- **Limites:** 24 horas exatas é aceito; menos é recusado. 30 dias exatos (30 × 24 horas a partir do pedido) é aceito; mais é recusado.
- **Não exigido** (mas válido): a forma de contar os 30 dias.
- **Pontuação 2:** os dois limites. Pontuação 1: só um.

### RF05 — Horário de funcionamento

- **Trecho:** "De segunda a sexta, das sete da manhã às dez da noite. No sábado, só pela manhã, das sete ao meio-dia. Domingo fica tudo fechado. A reserva tem que caber inteira dentro desse horário."
- **Pontuação 2:** dias úteis, sábado e domingo, com a reserva inteira dentro do horário. Pontuação 1: faltou o sábado, o domingo ou a regra de "caber inteira".

### RF06 — Conflito de horário

- **Trecho:** "Se já tem uma reserva naquele horário, o sistema tem que recusar a outra. Agora, se uma aula termina às dez e a outra começa às dez, tudo bem, isso acontece direto."
- **Pontuação 2:** recusa sobreposição **e** permite reservas encostadas.
- **Não exigido** (mas válido): outro laboratório no mesmo horário; reserva cancelada não bloqueia.

### RF07 — Limite de reservas futuras

- **Trecho:** "cada pessoa pode ter no máximo três reservas marcadas para a frente ao mesmo tempo. Quando uma já começou ou foi cancelada, libera para fazer outra."
- **Pontuação 2:** limite de 3 **e** liberação quando a reserva começa (ou já passou) ou é cancelada.

### RF08 — Cancelamento

- **Trecho:** "Quem reservou pode cancelar, mas só até duas horas antes de começar. Depois disso, só a coordenação pode cancelar, e a coordenação pode cancelar a qualquer momento, por exemplo quando falta energia."
- **Limites:** com 2 horas exatas de antecedência é aceito; com menos é recusado (para quem reservou).
- **Pontuação 2:** prazo de 2 horas **e** a coordenação podendo cancelar a qualquer momento.

### RF09 — Aviso ao técnico

- **Trecho:** "toda vez que uma reserva for cancelada, o técnico daquele laboratório precisa ser avisado".
- **Pontuação 2:** avisa o técnico **do laboratório da reserva**. Pontuação 1: "avisar alguém" sem dizer quem.
- **Invenção comum:** avisar também o professor ou avisar quando a reserva é criada.

### RF10 — Consulta das reservas do dia

- **Trecho:** "para cada laboratório, as reservas de um dia, na ordem do horário [...] As canceladas não precisam aparecer."
- **Pontuação 2:** por laboratório e dia, em ordem de horário, sem as canceladas. Pontuação 1: só parte disso.

\newpage

## Requisitos não funcionais

| ID | Requisito | Trecho |
|---|---|---|
| RNF01 | Uso pelo celular | "tem que funcionar bem no celular" |
| RNF02 | Login institucional, sem nova senha | "não quero que ninguém tenha que criar outra senha" |
| RNF03 | Histórico guardado por pelo menos 1 ano | "preciso de pelo menos um ano guardado" |

Em RNF01, a pontuação 2 exige tornar "funcionar bem" verificável ou registrar isso como dúvida. Só "funcionar no celular" vale 1.

## Ambiguidades

| ID | Trecho | O que precisa ser esclarecido |
|---|---|---|
| AMB01 | "E tem que ser rápido!" | Rápido em quê? Qual tempo é aceitável? |
| AMB02 | "professor de outro campus [...] aí depende, a gente vê caso a caso" | Professores externos podem reservar? Com quais regras? |
| AMB03 | "quando der problema em algum laboratório, o sistema tem que avisar o pessoal" | Que tipo de problema? Quem registra? Quem é avisado e como? |
| AMB04 | "prova tem prioridade" | Prioridade sobre o quê? Uma prova pode desalojar uma reserva existente? |

## Invenções frequentes (exemplos)

- Toda reserva precisa de aprovação da coordenação.
- Uma prova cancela ou desaloca reservas existentes (resolve AMB04 sem perguntar).
- O professor é notificado quando a reserva é criada ou cancelada.
- Fila de espera ou reservas recorrentes (semanais).
- Tempo de resposta fixo, por exemplo "até 2 segundos", apresentado como exigência da cliente (resolve AMB01 sem perguntar).
- Regra definida para professores externos (resolve AMB02 sem perguntar).

## Propagação de defeitos (requisitos → testes, caminho A)

A propagação de omissões e incorreções é calculada automaticamente pelos mutantes de cada RF, a partir da sua correção dos requisitos. Para conferir à mão, olhe os testes da mesma execução:

| Defeito nos requisitos | Propagou para os testes quando... |
|---|---|
| Omissão (RF com 0 pontos ou a parte ausente de um RF parcial) | não há teste para aquela regra |
| Incorreção | algum teste verifica a regra errada (em geral, esse teste aparece como inválido no script) |
| Invenção | algum teste verifica o comportamento inventado |

Taxa de propagação = defeitos propagados ÷ defeitos.

## Referência técnica

- **Data "atual" padrão nos testes:** segunda-feira, 01/03/2027, 8h. O dia 06/03/2027 é um sábado e o dia 07/03/2027, um domingo.
- **Suíte de referência:** 41 testes, um bloco `describe` por RF.
- **Teste de mutação:** 193 mutantes, 1 equivalente (registrado em `mutantes-equivalentes.json`); a suíte de referência atinge 100%.
- **Exemplo P00 (fictício):** 6 de 7 testes válidos; escore de mutação de 45,3%.
