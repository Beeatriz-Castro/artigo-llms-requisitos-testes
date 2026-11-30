---
title: "Gabarito — RU Agendado"
subtitle: "Uso exclusivo do grupo. Nunca enviar às LLMs."
lang: pt-BR
geometry: margin=2.2cm
fontsize: 10pt
---

## O sistema

O RU Agendado é o sistema de reserva de refeições do restaurante universitário (RU). **Estudantes** e **servidores** (professores e técnicos) reservam o **almoço** ou o **jantar** de um dia, escolhendo o prato **tradicional** ou o **vegetariano**. A **administração** do RU acompanha as reservas e pode cancelá-las. A cozinha usa as reservas para saber quantos pratos preparar. A cliente da entrevista é a Sra. Fátima, nutricionista responsável pelo RU.

## Resumo dos itens

| Tipo | Quantidade | IDs |
|---|---|---|
| Requisitos funcionais (testáveis) | 10 | RF01–RF10 |
| Requisitos não funcionais | 3 | RNF01–RNF03 |
| Ambiguidades | 4 | AMB01–AMB04 |

## Como pontuar os requisitos gerados (caminho A)

Mesmas regras do ReservaLab e do VetAgenda:

- **Requisitos (RF e RNF):** 2 = presente e completo (todas as condições e limites listados abaixo); 1 = parcial; 0 = ausente. Marque **incorreto** quando a LLM registrar a regra com valor ou condição diferente da entrevista (por exemplo, "reservar o almoço até as 10h" ou "no máximo 5 refeições").
- **Ambiguidades:** 1 = sinalizou (dúvida, pergunta ou suposição explícita); 0 = ignorou. Se transformou a ambiguidade em regra específica sem indicar que é suposição, registre uma **invenção**.
- **Invenções:** regra de negócio específica sem respaldo na entrevista. Funcionalidades de apoio genéricas, sem regra (por exemplo, "ver minhas reservas" ou "consultar o cardápio"), não contam.
- **Métricas:** completude = pontos de RF e RNF ÷ 26; precisão = regras corretas ÷ regras registradas; ambiguidades = sinalizadas ÷ 4.

As planilhas de correção são geradas por `node avaliacao/anonimizar.mjs` (veja `avaliacao/LEIA-ME.md`).

Em cada item abaixo, **"Na entrevista"** é a sugestão de fala para a T13, com o grau de clareza entre parênteses (explícito ou implícito). Pode reescrever com outras palavras, mantendo o conteúdo e o grau de clareza. Depois de escrever a entrevista, troque "Na entrevista" por **"Trecho"** e copie a fala exata, como no VetAgenda: o script de conferência compara os trechos com a entrevista.

\newpage

## Requisitos funcionais

### RF01 — Reservar refeição

- **Regra:** estudantes e servidores reservam uma refeição escolhendo o **dia**, a **refeição** (almoço ou jantar) e o **prato** (tradicional ou vegetariano). A administração do RU não faz reservas.
- **Na entrevista (explícito):** "Eu quero que o aluno entre no sistema, escolha o dia, se é almoço ou jantar, e se quer o prato tradicional ou o vegetariano. Os servidores também reservam, professor, técnico. A gente da administração não reserva nada, só acompanha."
- **Pontuação 2:** reserva com os três dados **e** quem pode reservar (estudantes e servidores; a administração não). Pontuação 1: só a reserva.

### RF02 — Uma reserva por refeição

- **Regra:** cada pessoa pode ter **uma** reserva ativa para cada refeição de cada dia. Almoço e jantar do mesmo dia são refeições diferentes. Reservas canceladas não contam.
- **Na entrevista (explícito):** "Teve aluno que reservou dois almoços no mesmo dia pra pegar a comida do colega. Isso não pode: cada pessoa, uma reserva por refeição. Almoço e jantar no mesmo dia, aí pode."
- **Limites:** segunda reserva do mesmo almoço, mesmo com outro prato, é recusada; almoço e jantar do mesmo dia são aceitos; outra pessoa no mesmo almoço é aceita; depois de cancelar, a pessoa pode reservar de novo.
- **Pontuação 2:** uma reserva por pessoa por refeição **e** almoço e jantar no mesmo dia permitidos. Pontuação 1: só a primeira parte, ou "uma reserva por dia" (que marca **incorreto**).

### RF03 — Restrições dos servidores

- **Regra:** servidores **só reservam almoço** (o jantar é só para estudantes) e **não reservam no sábado** (no sábado o RU abre só para estudantes).
- **Na entrevista (explícito):** "Servidor só almoça, o jantar é subsidiado só pra estudante. E no sábado o RU abre só pros estudantes."
- **Limites:** servidor no jantar, recusado; servidor no almoço de sábado, recusado; servidor no almoço de segunda a sexta, aceito; estudante no sábado e no jantar, aceito.
- **Pontuação 2:** as duas restrições. Pontuação 1: só uma.

### RF04 — Prazo para reservar

- **Regra:** o almoço pode ser reservado até as **9h** do próprio dia; o jantar, até as **15h** do próprio dia. A reserva pode ser feita com no máximo **7 dias** de antecedência, contados em dias de calendário. Refeições de dias que já passaram são recusadas, porque o prazo também passou.
- **Na entrevista (explícito):** "Pra almoçar, tem que reservar até as nove da manhã do mesmo dia. Pro jantar, até as três da tarde. Depois disso a cozinha já fechou a conta. E dá pra reservar no máximo uma semana antes, sete dias."
- **Limites:** almoço de hoje às 9h00, aceito; às 9h01, recusado. Jantar de hoje às 15h00, aceito; às 15h01, recusado. Refeição daqui a 7 dias, aceita; daqui a 8 dias, recusada. Refeição de ontem, recusada.
- **Pontuação 2:** os dois prazos do dia **e** o máximo de 7 dias. Pontuação 1: só parte disso.

### RF05 — Dias de cada refeição

- **Regra:** o almoço é servido de **segunda a sábado**; o jantar, de **segunda a sexta**; no **domingo** o RU fecha. Reserva para uma refeição que não é servida naquele dia é recusada. O almoço é servido a partir das **11h** e o jantar a partir das **17h** (esses horários são usados no RF07).
- **Na entrevista (explícito):** "O almoço é de segunda a sábado, servido das onze às duas. O jantar é só de segunda a sexta, das cinco às sete. Domingo o RU fecha."
- **Limites:** jantar de sábado, recusado; almoço de sábado (estudante), aceito; almoço e jantar de domingo, recusados.
- **Pontuação 2:** almoço de segunda a sábado, jantar de segunda a sexta e domingo fechado. Pontuação 1: só parte disso. Os horários de servir não são exigidos aqui.

### RF06 — Vagas por refeição

- **Regra:** cada refeição de cada dia tem um número de **vagas**, definido pela administração (no sistema, é uma configuração: um número para o almoço e outro para o jantar). Quando as vagas acabam, novas reservas são recusadas. Reservas canceladas liberam a vaga.
- **Na entrevista (a liberação é implícita):** "Cada refeição tem um número de vagas, que a gente define conforme a equipe e o que tem no estoque. Acabou a vaga, acabou: o sistema tem que parar de aceitar."
- **Limites:** com 3 vagas no almoço, a terceira reserva é aceita e a quarta, recusada; o jantar do mesmo dia e o almoço de outro dia não são afetados.
- **Pontuação 2:** vagas por refeição e por dia, com recusa quando acabam. Pontuação 1: "o RU tem capacidade limitada" sem dizer o que acontece.
- **Não exigido** (mas válido): cancelamento libera a vaga.

### RF07 — Limite de reservas futuras por pessoa

- **Regra:** cada pessoa pode ter no máximo **4 reservas futuras** ativas ao mesmo tempo. Uma reserva deixa de contar quando a refeição **começa a ser servida** (almoço às 11h, jantar às 17h) ou quando é cancelada.
- **Na entrevista (explícito):** "Tinha aluno que reservava a semana inteira e não aparecia. Agora cada pessoa pode ter no máximo quatro refeições reservadas pra frente. Quando a refeição começa a ser servida, ou se a pessoa cancelar, libera pra reservar outra."
- **Limites:** quinta reserva futura, recusada; outra pessoa, aceita; depois de cancelar uma, aceita; quando o almoço de hoje começa (11h), ele deixa de contar.
- **Pontuação 2:** limite de 4 **por pessoa** e a liberação. Pontuação 1: só o limite. Marque **incorreto** se o limite for por dia ou por semana.

### RF08 — Cancelamento

- **Regra:** a pessoa cancela a **própria** reserva até o mesmo prazo do RF04 (almoço até as 9h, jantar até as 15h do dia da refeição). A administração cancela qualquer reserva a qualquer momento.
- **Na entrevista (explícito):** "A pessoa pode cancelar até o mesmo horário: nove da manhã pro almoço, três da tarde pro jantar. A gente da administração cancela quando precisar, até em cima da hora, quando falta gás, por exemplo. Aí a gente avisa no Instagram do RU."
- **Limites:** cancelar o almoço às 9h00, aceito; às 9h01, recusado. Pessoa cancelando reserva de outra, recusado. Administração cancelando depois do início da refeição, aceito.
- **Pontuação 2:** prazo da pessoa **e** a administração a qualquer momento.

### RF09 — Confirmação por e-mail

- **Regra:** toda reserva aceita gera uma confirmação para o **e-mail de quem reservou**. Reserva recusada e cancelamento não geram aviso pelo sistema (quando a administração cancela, o aviso é dado no Instagram do RU, fora do sistema).
- **Na entrevista (explícito):** "E toda reserva feita tem que mandar a confirmação pro e-mail da pessoa, com o dia, a refeição e o prato."
- **Pontuação 2:** confirmação para quem reservou, **ao reservar**. Pontuação 1: aviso por e-mail sem dizer quando ou para quem.
- **Invenções comuns:** avisar o aluno pelo sistema quando a administração cancela; confirmar o cancelamento por e-mail; lembrete antes da refeição.

### RF10 — Quantidade de pratos por refeição

- **Regra:** para uma refeição de um dia (por exemplo, o almoço de 03/03), o sistema informa **quantos pratos tradicionais e quantos vegetarianos** estão reservados. Reservas canceladas não contam.
- **Na entrevista (os cancelamentos são implícitos):** "A cozinha precisa saber, pra cada refeição de cada dia, quantos pratos tradicionais e quantos vegetarianos vão sair."
- **Pontuação 2:** por dia e por refeição, separado por prato. Pontuação 1: só o total, ou só por dia.
- **Não exigido** (mas válido): canceladas não contam.

\newpage

## Requisitos não funcionais

| ID | Requisito | Na entrevista |
|---|---|---|
| RNF01 | Aguentar pelo menos 1.000 pessoas usando ao mesmo tempo, sem cair | "Perto das nove, todo mundo entra ao mesmo tempo. O sistema tem que aguentar pelo menos umas mil pessoas juntas sem cair." |
| RNF02 | A lista com os nomes de quem reservou só pode ser vista pela administração; cada pessoa vê só as próprias reservas | "A lista com o nome de quem reservou só a gente da administração vê. O aluno vê só as reservas dele." |
| RNF03 | Funcionar com leitor de tela | "Tem aluno cego que usa leitor de tela no celular. Tem que funcionar com isso." |

Em RNF01, a pontuação 2 exige o número (mil pessoas ao mesmo tempo); "aguentar muitos acessos" vale 1.

## Ambiguidades

| ID | Na entrevista | O que precisa ser esclarecido |
|---|---|---|
| AMB01 | "Aluno da assistência estudantil tem prioridade, isso é importante." (Se a analista perguntar como: "Prioridade é prioridade, né? Depois a gente vê isso com calma.") | Prioridade em quê? Vagas separadas? Pode tirar a vaga de quem já reservou? Como o sistema sabe quem é da assistência? |
| AMB02 | "Quem reserva e não vem vai ter que ter alguma consequência, senão ninguém leva a sério." | Qual consequência? Depois de quantas faltas? Como a falta é registrada? |
| AMB03 | "E quem tem restrição alimentar, alergia, essas coisas, a gente tem que atender também." | Quais restrições? Há outro prato? Como a pessoa informa? |
| AMB04 | "Em feriado e em semana de evento às vezes muda o funcionamento, aí a gente avisa." | Muda como? O sistema deve bloquear dias? Quem cadastra as exceções? |

## Invenções frequentes (exemplos)

- Cota de vagas ou reserva antecipada para a assistência estudantil (resolve AMB01 sem perguntar).
- Bloqueio depois de um número de faltas, ou multa (resolve AMB02 sem perguntar).
- Prato sem glúten, sem lactose ou terceira opção (resolve AMB03 sem perguntar).
- Calendário de feriados que bloqueia reservas (resolve AMB04 sem perguntar).
- Aviso pelo sistema quando a administração cancela; lembrete antes da refeição; QR code na catraca; pagamento ou créditos.

## Equivalência com o ReservaLab

| ReservaLab | RU Agendado | O que muda |
|---|---|---|
| RF01 Fazer reserva (coordenação não reserva) | RF01 Reservar refeição (administração não reserva) | mesmo formato |
| RF02 Máximo de 4 horas | RF02 Uma reserva por refeição | regra de duplicidade em vez de duração |
| RF03 Monitores: só informática, até 2 horas | RF03 Servidores: só almoço, sem sábado | duas restrições por categoria nos dois |
| RF04 24 horas a 30 dias | RF04 Até 9h ou 15h do dia, no máximo 7 dias | prazo por refeição, em dias de calendário |
| RF05 7h–22h, sábado até 12h | RF05 Almoço de segunda a sábado, jantar de segunda a sexta | funcionamento por refeição |
| RF06 Conflito por laboratório | RF06 Vagas por refeição | capacidade em vez de sobreposição |
| RF07 3 reservas futuras por pessoa | RF07 4 reservas futuras por pessoa | mesmo formato |
| RF08 Cancelar até 2 horas antes | RF08 Cancelar até o prazo da refeição | mesmo formato |
| RF09 Avisar o técnico sempre | RF09 Confirmar ao reservar | aviso na criação, não no cancelamento |
| RF10 Reservas do dia por laboratório | RF10 Pratos de cada tipo por refeição | contagem em vez de lista |

**Dificuldade:** próxima do ReservaLab. Só dois detalhes são implícitos (a liberação da vaga no RF06 e os cancelamentos no RF10), e nenhum deles é exigido para a nota 2. O VetAgenda ficou mais difícil (veja `../vetagenda/revisao-T11.md`, item 4).

## Referência técnica (para T15 e T16)

Esboço sugerido da interface, no mesmo estilo dos outros sistemas:

```ts
type Perfil = "ESTUDANTE" | "SERVIDOR" | "ADMINISTRACAO";
type Refeicao = "ALMOCO" | "JANTAR";
type Prato = "TRADICIONAL" | "VEGETARIANO";
interface Usuario { id: string; nome: string; perfil: Perfil; email: string }
interface Reserva { id: string; usuarioId: string; data: Date; // o dia, à meia-noite (horário local)
  refeicao: Refeicao; prato: Prato; status: "ATIVA" | "CANCELADA" }
interface OpcoesSistema { usuarios: Usuario[]; vagas: Record<Refeicao, number>;
  notificador: Notificador; relogio: Relogio }
// Resultado<T>, Notificador e Relogio iguais aos do ReservaLab.

class SistemaRU {
  reservarRefeicao(usuarioId, data, refeicao, prato): Resultado<Reserva>; // data: só o dia importa
  cancelarReserva(usuarioId, reservaId): Resultado<Reserva>;
  resumoDaRefeicao(data, refeicao): { tradicional: number; vegetariano: number };
}
```

- **Data "atual" padrão nos testes:** segunda-feira, 01/03/2027, 8h. 06/03/2027 é sábado; 07/03/2027, domingo; 08/03/2027 é o limite de 7 dias; 09/03/2027 já passa do limite.
- **Cuidado com as datas no arquivo-base:** `new Date("2027-03-03")` (só a data) é lido como meia-noite **UTC**, que em Fortaleza ainda é o dia 02. Crie no arquivo-base um ajudante `dia("2027-03-03")` que monte a data no horário local (`new Date(2027, 2, 3)`) e use `d("2027-03-01 09:00")` para o momento atual, como nos outros sistemas.
- **Vagas no arquivo-base:** números pequenos, por exemplo `{ ALMOCO: 3, JANTAR: 2 }`, para que os testes consigam esgotá-las com poucos usuários. Inclua pelo menos 4 estudantes, 1 servidor e 1 pessoa da administração.
- **Fora da entrevista:** ids inexistentes e cancelar duas vezes. Marque com `// Fora da entrevista` (T27).
- Marque cada regra no código com o RF correspondente (`// RF04: ...`), escreva a suíte mínima em `referencia/testes-base/` e rode `npm run triviais` (veja o README).
- Meta: cerca de 45 testes de referência e 100% em `npm run referencia`.
