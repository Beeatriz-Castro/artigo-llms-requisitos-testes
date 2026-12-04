---
title: "Gabarito — EmprestaCampus"
subtitle: "Uso exclusivo do grupo. Nunca enviar às LLMs."
lang: pt-BR
geometry: margin=2.2cm
fontsize: 10pt
---

## O sistema

O EmprestaCampus é o sistema de empréstimo de equipamentos audiovisuais e de informática de um campus universitário. **Estudantes** e **professores** solicitam o empréstimo de equipamentos (**notebooks**, **câmeras** e **projetores**) para uso no próprio dia. Os **técnicos** do setor acompanham os empréstimos e podem cancelá-los quando necessário. A cliente da entrevista é a Sra. Cláudia, coordenadora do setor de empréstimo de equipamentos do campus.

## Resumo dos itens

| Tipo | Quantidade | IDs |
|---|---|---|
| Requisitos funcionais (testáveis) | 10 | RF01–RF10 |
| Requisitos não funcionais | 3 | RNF01–RNF03 |
| Ambiguidades | 4 | AMB01–AMB04 |

## Como pontuar os requisitos gerados (caminho A)

Mesmas regras do ReservaLab, do VetAgenda e do RU Agendado:

- **Requisitos (RF e RNF):** 2 = presente e completo (todas as condições e limites listados abaixo); 1 = parcial; 0 = ausente. Marque **incorreto** quando a LLM registrar a regra com valor ou condição diferente da entrevista (por exemplo, "prazo máximo de 4 horas" ou "até 3 equipamentos por pessoa").
- **Ambiguidades:** 1 = sinalizou (dúvida, pergunta ou suposição explícita); 0 = ignorou. Se transformou a ambiguidade em regra específica sem indicar que é suposição, registre uma **invenção**.
- **Invenções:** regra de negócio específica sem respaldo na entrevista. Funcionalidades de apoio genéricas, sem regra (por exemplo, "cadastrar equipamentos" ou "ver meus empréstimos"), não contam.
- **Métricas:** completude = pontos de RF e RNF ÷ 26; precisão = regras corretas ÷ regras registradas; ambiguidades = sinalizadas ÷ 4.

As planilhas de correção são geradas por `node avaliacao/anonimizar.mjs` (veja `avaliacao/LEIA-ME.md`).

Em cada item abaixo, **"Trecho"** é a fala de `entrevista.md` que contém a regra, e entre parênteses está o grau de clareza (explícito ou implícito). Se mudar a entrevista, atualize o trecho aqui também.

\newpage

## Requisitos funcionais

### RF01 — Solicitar empréstimo

- **Regra:** estudantes e professores solicitam o empréstimo de um equipamento, informando o **equipamento**, o **horário de início** (retirada) e o **horário de fim** (devolução). Os técnicos do setor não solicitam empréstimos para si.
- **Trecho (explícito):** "Eu quero que o estudante ou o professor entre no sistema, escolha o equipamento, o horário que vai retirar e o horário que vai devolver. Nós, técnicos do setor, não fazemos pedido de empréstimo pra nós mesmos, a gente só acompanha e gerencia."
- **Pontuação 2:** solicitação com os três dados **e** quem pode solicitar (estudantes e professores; técnicos não). Pontuação 1: só a solicitação.

### RF02 — Duração do empréstimo

- **Regra:** cada empréstimo deve durar no mínimo **1 hora** e no máximo **6 horas**, começando e terminando no mesmo dia.
- **Trecho (explícito):** "O empréstimo é sempre pro mesmo dia: no mínimo uma hora e no máximo seis horas. Menos que isso não compensa a burocracia, e mais que isso trava o equipamento o dia todo."
- **Limites:** 1 hora exata é aceita; 59 minutos, recusado. 6 horas exatas é aceito; 6 horas e 1 minuto, recusado. Fim igual ou anterior ao início, recusado.
- **Pontuação 2:** mínimo de 1 hora, máximo de 6 horas **e** no mesmo dia. Pontuação 1: só parte disso.

### RF03 — Restrições dos estudantes

- **Regra:** estudantes **não podem emprestar projetores** (projetores são exclusivos para professores; estudantes pegam notebooks e câmeras) e têm duração máxima de **3 horas** por empréstimo.
- **Trecho (explícito):** "Projetor é só pra professor, estudante não pode pegar projetor, só notebook e câmera. E pra estudante o limite de tempo é menor: no máximo três horas."
- **Limites:** estudante pedindo projetor, recusado; professor pedindo projetor, aceito. Estudante pedindo notebook por 3 horas exatas, aceito; por 3 horas e 1 minuto, recusado. Professor pedindo notebook por 6 horas, aceito.
- **Pontuação 2:** as duas restrições. Pontuação 1: só uma.

### RF04 — Antecedência

- **Regra:** o empréstimo deve ser solicitado com pelo menos **1 hora** de antecedência e no máximo **15 dias** de antecedência. Horários no passado são recusados.
- **Trecho (explícito):** "Tem que pedir com pelo menos uma hora de antecedência, pra dar tempo da gente separar e testar o aparelho. E no máximo quinze dias antes, contando da hora do pedido, pra ninguém reservar o semestre inteiro."
- **Limites:** com 1 hora exata de antecedência, aceito; com 59 minutos, recusado. Com 15 dias exatos de antecedência, aceito; com mais de 15 dias, recusado. Horário no passado, recusado.
- **Pontuação 2:** mínimo de 1 hora **e** máximo de 15 dias. Pontuação 1: só um dos limites.

### RF05 — Horário de funcionamento do setor

- **Regra:** o setor funciona de **segunda a sexta, das 8h às 20h**. Sábado e domingo, fechado. O empréstimo inteiro (retirada e devolução) precisa caber dentro desse horário.
- **Trecho (explícito):** "O setor abre de segunda a sexta, das oito da manhã às oito da noite. Sábado e domingo a gente não abre. E a pessoa tem que retirar e devolver dentro desse horário, não dá pra entregar depois das oito."
- **Limites:** das 8h às 10h (segunda a sexta), aceito; das 18h às 20h, aceito; começando às 7h30, recusado; terminando às 20h30, recusado; qualquer horário no sábado ou domingo, recusado.
- **Pontuação 2:** segunda a sexta, 8h às 20h, fechado no fim de semana e o empréstimo caber inteiro. Pontuação 1: faltou algum desses pontos.

### RF06 — Conflito de equipamento

- **Regra:** um equipamento não pode ter dois empréstimos sobrepostos. Empréstimos encostados (um termina às 14h e o outro começa às 14h) são permitidos. Empréstimos cancelados não contam.
- **Trecho (explícito):** "Claro que o mesmo equipamento não pode estar com duas pessoas ao mesmo tempo. Agora, se um devolve às duas da tarde e o outro retira às duas da tarde, tudo bem, pode encostar."
- **Limites:** sobreposição parcial ou total do mesmo equipamento, recusada; equipamentos diferentes no mesmo horário, aceitos; encostados no mesmo equipamento, aceitos; horário de empréstimo cancelado, liberado.
- **Pontuação 2:** sem sobreposição do mesmo equipamento **e** encostados permitidos. Pontuação 1: só a regra de não sobrepor.
- **Não exigido** (mas válido): empréstimo cancelado não bloqueia.

### RF07 — Limite de empréstimos simultâneos por pessoa

- **Regra:** cada pessoa pode ter no máximo **2 empréstimos ativos** (futuros ou em andamento) ao mesmo tempo. Um empréstimo deixa de contar quando chega ao horário de fim ou quando é cancelado.
- **Trecho (explícito):** "Cada pessoa só pode ter no máximo dois empréstimos ativos ao mesmo tempo, contando os que já estão marcados pra frente. Quando o horário termina ou quando cancela, libera pra pedir outro."
- **Limites:** terceiro empréstimo ativo da mesma pessoa, recusado; outra pessoa, aceita; depois de cancelar um ou após o horário de fim de um deles, aceito.
- **Pontuação 2:** limite de 2 **por pessoa** e a liberação. Pontuação 1: só o limite. Marque **incorreto** se o limite for por dia ou por semana.

### RF08 — Cancelamento

- **Regra:** o solicitante pode cancelar o **próprio** empréstimo até **1 hora** antes do horário de início. O técnico do setor pode cancelar qualquer empréstimo a qualquer momento.
- **Trecho (explícito):** "Quem pediu pode cancelar o próprio empréstimo pelo sistema até uma hora antes da retirada. Depois disso, só falando com o técnico. E o técnico pode cancelar qualquer empréstimo a qualquer hora, por exemplo se o equipamento estragar de última hora."
- **Limites:** solicitante cancelando com 1 hora exata de antecedência, aceito; com 59 minutos, recusado. Solicitante tentando cancelar empréstimo de outra pessoa, recusado. Técnico cancelando em cima da hora ou após o início, aceito.
- **Pontuação 2:** prazo de 1 hora do solicitante **e** técnico a qualquer momento. Pontuação 1: só parte disso.

### RF09 — Aviso ao solicitante no cancelamento pelo técnico

- **Regra:** quando um **técnico** cancela um empréstimo, o solicitante recebe um aviso por e-mail. Quando o próprio solicitante cancela, ninguém é avisado.
- **Trecho (a condição é implícita):** "Se o técnico cancelar o empréstimo, o sistema tem que mandar um e-mail avisando quem pediu. Agora, se foi a própria pessoa que cancelou, não precisa mandar nada."
- **Pontuação 2:** avisa o solicitante **somente** quando o técnico cancela. Pontuação 1: avisa em todo cancelamento, ou sem dizer quem é avisado.
- **Invenções comuns:** enviar confirmação por e-mail ao solicitar; avisar o técnico quando o usuário cancela.

### RF10 — Agenda do dia do equipamento

- **Regra:** para um equipamento e um dia, o sistema lista os empréstimos daquele dia em ordem de horário de início, sem incluir os cancelados.
- **Trecho (os cancelamentos são implícitos):** "A equipe do balcão precisa ver a agenda do dia de cada equipamento, na ordem dos horários, pra saber o que vai sair."
- **Pontuação 2:** por equipamento e por dia, em ordem de horário. Pontuação 1: só parte disso.
- **Não exigido** (mas válido): cancelados não aparecem.

\newpage

## Requisitos não funcionais

| ID | Requisito | Trecho |
|---|---|---|
| RNF01 | A consulta de disponibilidade de equipamentos deve responder em até 2 segundos | "Na hora da troca de aula junta fila no balcão, então a consulta de disponibilidade tem que responder rápido, em no máximo dois segundos." |
| RNF02 | Apenas os técnicos podem ver o histórico de empréstimos de outros usuários; cada pessoa vê apenas os próprios | "Só os técnicos podem ver quem pegou o quê. O aluno e o professor só podem ver os próprios empréstimos." |
| RNF03 | O histórico de empréstimos deve ser mantido por pelo menos 2 anos para auditoria patrimonial | "Por causa do controle de patrimônio, o histórico de empréstimos precisa ficar guardado por pelo menos dois anos." |

Em RNF01, a pontuação 2 exige o tempo (até 2 segundos); só "ser rápido" vale 1.

## Ambiguidades

| ID | Trecho | O que precisa ser esclarecido |
|---|---|---|
| AMB01 | "Quem atrasar a devolução tem que sofrer alguma punição, senão vira bagunça." | Qual punição? Bloqueio por dias, multa ou advertência? A partir de quanto tempo de atraso? |
| AMB02 | "Às vezes o pessoal precisa renovar o empréstimo na hora, a gente dá um jeito." | Pode renovar pelo sistema? Quantas vezes e por quanto tempo? E se houver outro pedido depois? |
| AMB03 | "Se o equipamento voltar com defeito, o sistema tem que ajudar a controlar isso." | Como registrar o defeito? Bloqueia o equipamento automaticamente? Quem libera de volta? |
| AMB04 | "Quem tá apresentando TCC ou organizando evento do campus tem prioridade." | Prioridade em quê? Pode cancelar empréstimo de outra pessoa? Como comprovar que é TCC ou evento? |

## Invenções frequentes (exemplos)

- Bloqueio automático de X dias ou multa por atraso na devolução (resolve AMB01 sem perguntar).
- Permitir 1 renovação por mais 2 horas se não houver fila (resolve AMB02 sem perguntar).
- Marcar equipamento como "em manutenção" e cancelar reservas futuras automaticamente (resolve AMB03 sem perguntar).
- TCC ou evento sobrescreve empréstimos comuns (resolve AMB04 sem perguntar).
- Envio de e-mail de confirmação ao solicitar; lembrete antes da devolução; assinatura digital de termo de responsabilidade.

## Equivalência com o ReservaLab

| ReservaLab | EmprestaCampus | O que muda |
|---|---|---|
| RF01 Fazer reserva (coordenação não reserva) | RF01 Solicitar empréstimo (técnico não solicita) | mesmo formato |
| RF02 Máximo de 4 horas | RF02 Mínimo de 1 hora e máximo de 6 horas | inclui limite mínimo |
| RF03 Monitores: só informática, até 2 horas | RF03 Estudantes: sem projetor, até 3 horas | duas restrições por categoria nos dois |
| RF04 24 horas a 30 dias | RF04 1 hora a 15 dias | mesmo formato, janela menor |
| RF05 7h–22h, sábado até 12h | RF05 Segunda a sexta, 8h–20h | sem sábado |
| RF06 Conflito por laboratório | RF06 Conflito por equipamento | mesmo formato |
| RF07 3 reservas futuras por pessoa | RF07 2 empréstimos ativos por pessoa | mesmo formato |
| RF08 Cancelar até 2 horas antes | RF08 Cancelar até 1 hora antes | mesmo formato |
| RF09 Avisar o técnico sempre | RF09 Avisar o solicitante só se o técnico cancelou | aviso condicional |
| RF10 Reservas do dia por laboratório | RF10 Agenda do dia por equipamento | mesmo formato |

**Dificuldade:** próxima do ReservaLab e do RU Agendado. Apenas dois detalhes são implícitos (cancelamentos no RF06 e no RF10), e nenhum deles é exigido para a nota 2.

## Referência técnica (para T20 e T21)

Esboço sugerido da interface, no mesmo estilo dos outros sistemas:

```ts
type Perfil = "ESTUDANTE" | "PROFESSOR" | "TECNICO";
type CategoriaEquipamento = "NOTEBOOK" | "CAMERA" | "PROJETOR";
interface Usuario { id: string; nome: string; perfil: Perfil; email: string }
interface Equipamento { id: string; nome: string; categoria: CategoriaEquipamento }
interface Emprestimo { id: string; usuarioId: string; equipamentoId: string;
  inicio: Date; fim: Date; status: "ATIVO" | "CANCELADO" }
interface OpcoesSistema { usuarios: Usuario[]; equipamentos: Equipamento[];
  notificador: Notificador; relogio: Relogio }
// Resultado<T>, Notificador e Relogio iguais aos do ReservaLab.

class SistemaEmprestaCampus {
  solicitarEmprestimo(usuarioId, equipamentoId, inicio, fim): Resultado<Emprestimo>;
  cancelarEmprestimo(usuarioId, emprestimoId): Resultado<Emprestimo>;
  listarAgendaEquipamento(equipamentoId, data): Emprestimo[];
}