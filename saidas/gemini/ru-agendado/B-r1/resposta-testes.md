// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Momento no horário local: d("2027-03-01 08:00") = 1º de março de 2027, 8h.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

// Só o dia, no horário local: dia("2027-03-03") = 3 de março de 2027.
// (Não use new Date("2027-03-03"): sem horário, o JavaScript lê como meia-noite UTC,
// que no Brasil ainda é o dia anterior.)
const dia = (texto: string) => {
const [ano, mes, numero] = texto.split("-").map(Number);
return new Date(ano, mes - 1, numero);
};

const usuarios: Usuario[] = [
{ id: "est1", nome: "Lucas", perfil: "ESTUDANTE", email: "lucas@alu.ufc.br" },
{ id: "est2", nome: "Bia", perfil: "ESTUDANTE", email: "bia@alu.ufc.br" },
{ id: "est3", nome: "Caio", perfil: "ESTUDANTE", email: "caio@alu.ufc.br" },
{ id: "est4", nome: "Duda", perfil: "ESTUDANTE", email: "duda@alu.ufc.br" },
{ id: "srv1", nome: "Prof. Marcos", perfil: "SERVIDOR", email: "marcos@ufc.br" },
{ id: "adm", nome: "Fátima (administração)", perfil: "ADMINISTRACAO", email: "ru@ufc.br" },
];

// Vagas pequenas para os testes: 3 no almoço e 2 no jantar de cada dia.
const vagas = { ALMOCO: 3, JANTAR: 2 };

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaRU;

beforeEach(() => {
agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
notificador = { notificar: jest.fn() }; // registra as notificações enviadas
sistema = new SistemaRU({
usuarios,
vagas,
notificador: notificador as Notificador,
relogio: { agora: () => agora },
});
});

// ---------------------------------------------------------------------------
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
describe("HU-01: Perfis autorizados a reservar", () => {
test("estudante consegue reservar uma refeição cumprindo todas as regras", () => {
const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

```
  expect(resultado.ok).toBe(true);
  if (resultado.ok) {
    expect(resultado.valor.usuarioId).toBe("est1");
    expect(resultado.valor.refeicao).toBe("ALMOCO");
    expect(resultado.valor.prato).toBe("TRADICIONAL");
    expect(resultado.valor.status).toBe("ATIVA");
  }
});

test("servidor consegue reservar uma refeição cumprindo todas as regras", () => {
  const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");

  expect(resultado.ok).toBe(true);
  if (resultado.ok) {
    expect(resultado.valor.usuarioId).toBe("srv1");
    expect(resultado.valor.refeicao).toBe("ALMOCO");
    expect(resultado.valor.prato).toBe("VEGETARIANO");
    expect(resultado.valor.status).toBe("ATIVA");
  }
});

test("membro da administração não pode fazer reserva", () => {
  const resultado = sistema.reservarRefeicao("adm", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(false);
});

```

});

describe("HU-02: No máximo uma reserva ativa por refeição e por dia", () => {
test("recusa segunda reserva do mesmo almoço pela mesma pessoa, mesmo trocando o prato", () => {
const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
const segunda = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

```
  expect(primeira.ok).toBe(true);
  expect(segunda.ok).toBe(false);
});

test("aceita reserva do jantar no mesmo dia em que a pessoa já reservou o almoço", () => {
  const almoco = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  const jantar = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");

  expect(almoco.ok).toBe(true);
  expect(jantar.ok).toBe(true);
});

test("aceita reserva do mesmo almoço por outra pessoa", () => {
  const resEst1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  const resEst2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

  expect(resEst1.ok).toBe(true);
  expect(resEst2.ok).toBe(true);
});

test("aceita nova reserva do mesmo almoço após a pessoa cancelar a anterior", () => {
  const primeira = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  expect(primeira.ok).toBe(true);
  if (!primeira.ok) return;

  const cancelamento = sistema.cancelarReserva("est1", primeira.valor.id);
  expect(cancelamento.ok).toBe(true);

  const segunda = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
  expect(segunda.ok).toBe(true);
});

```

});

describe("HU-03: Restrições específicas de servidores", () => {
test("recusa reserva de jantar feita por servidor", () => {
const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

```
  expect(resultado.ok).toBe(false);
});

test("recusa reserva de almoço no sábado feita por servidor", () => {
  // 2027-03-06 é sábado
  const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(false);
});

test("aceita reserva de almoço de segunda a sexta feita por servidor", () => {
  // 2027-03-05 é sexta-feira
  const resultado = sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(true);
});

test("aceita jantar e almoço de sábado para estudantes", () => {
  const jantar = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
  const almocoSabado = sistema.reservarRefeicao(
    "est1",
    dia("2027-03-06"),
    "ALMOCO",
    "TRADICIONAL",
  );

  expect(jantar.ok).toBe(true);
  expect(almocoSabado.ok).toBe(true);
});

```

});

describe("HU-04: Prazos de antecedência e horários-limite para reserva", () => {
test("aceita reserva do almoço de hoje exatamente às 9h00", () => {
agora = d("2027-03-01 09:00");
const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

```
  expect(resultado.ok).toBe(true);
});

test("recusa reserva do almoço de hoje às 9h01", () => {
  agora = d("2027-03-01 09:01");
  const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(false);
});

test("aceita reserva do jantar de hoje exatamente às 15h00", () => {
  agora = d("2027-03-01 15:00");
  const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

  expect(resultado.ok).toBe(true);
});

test("recusa reserva do jantar de hoje às 15h01", () => {
  agora = d("2027-03-01 15:01");
  const resultado = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");

  expect(resultado.ok).toBe(false);
});

test("aceita reserva para exatamente 7 dias à frente", () => {
  // Hoje é 2027-03-01; 7 dias depois é 2027-03-08 (segunda-feira)
  const resultado = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(true);
});

test("recusa reserva para 8 dias à frente", () => {
  // Hoje é 2027-03-01; 8 dias depois é 2027-03-09 (terça-feira)
  const resultado = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(false);
});

test("recusa reserva para dia que já passou", () => {
  agora = d("2027-03-03 08:00");
  const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(false);
});

```

});

describe("HU-05: Dias e turnos de funcionamento do RU", () => {
test("recusa reserva de jantar no sábado", () => {
// 2027-03-06 é sábado
const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");

```
  expect(resultado.ok).toBe(false);
});

test("aceita reserva de almoço no sábado para estudante", () => {
  // 2027-03-06 é sábado
  const resultado = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(true);
});

test("recusa reserva de almoço e jantar no domingo", () => {
  // 2027-03-07 é domingo
  const almoco = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
  const jantar = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");

  expect(almoco.ok).toBe(false);
  expect(jantar.ok).toBe(false);
});

```

});

describe("HU-06: Limite de vagas por refeição e por dia", () => {
test("aceita reserva até completar o limite de vagas (terceira vaga do almoço)", () => {
const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
const r3 = sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

```
  expect(r1.ok).toBe(true);
  expect(r2.ok).toBe(true);
  expect(r3.ok).toBe(true);
});

test("recusa reserva quando todas as vagas daquela refeição já estão ocupadas", () => {
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

  const quarta = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  expect(quarta.ok).toBe(false);
});

test("esgotar vagas do almoço não impede reservas no jantar do mesmo dia nem no almoço de outro dia", () => {
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

  const jantarMesmoDia = sistema.reservarRefeicao(
    "est4",
    dia("2027-03-02"),
    "JANTAR",
    "TRADICIONAL",
  );
  const almocoOutroDia = sistema.reservarRefeicao(
    "est4",
    dia("2027-03-03"),
    "ALMOCO",
    "TRADICIONAL",
  );

  expect(jantarMesmoDia.ok).toBe(true);
  expect(almocoOutroDia.ok).toBe(true);
});

test("cancelamento libera vaga para outra pessoa reservar", () => {
  const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

  expect(r1.ok).toBe(true);
  if (!r1.ok) return;

  const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
  expect(cancelamento.ok).toBe(true);

  const r4 = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  expect(r4.ok).toBe(true);
});

```

});

describe("HU-07: Limite de 4 reservas futuras ativas por pessoa", () => {
test("recusa a quinta reserva futura ativa da mesma pessoa", () => {
const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
const r2 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
const r3 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
const r4 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
const r5 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");

```
  expect(r1.ok).toBe(true);
  expect(r2.ok).toBe(true);
  expect(r3.ok).toBe(true);
  expect(r4.ok).toBe(true);
  expect(r5.ok).toBe(false);
});

test("ter quatro reservas ativas não bloqueia outra pessoa de reservar", () => {
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

  const outraPessoa = sistema.reservarRefeicao(
    "est2",
    dia("2027-03-03"),
    "ALMOCO",
    "TRADICIONAL",
  );
  expect(outraPessoa.ok).toBe(true);
});

test("cancelar uma das quatro reservas futuras permite fazer outra", () => {
  const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

  expect(r1.ok).toBe(true);
  if (!r1.ok) return;

  const cancelamento = sistema.cancelarReserva("est1", r1.valor.id);
  expect(cancelamento.ok).toBe(true);

  const r5 = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
  expect(r5.ok).toBe(true);
});

test("reserva deixa de contar no limite de 4 quando a refeição começa a ser servida", () => {
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");

  // Almoço de 2027-03-01 começa às 11h00
  agora = d("2027-03-01 11:00");

  const novaReserva = sistema.reservarRefeicao(
    "est1",
    dia("2027-03-03"),
    "ALMOCO",
    "TRADICIONAL",
  );
  expect(novaReserva.ok).toBe(true);
});

```

});

describe("HU-08: Cancelamento pelo titular e pela administração", () => {
test("titular consegue cancelar reserva do almoço exatamente às 9h00", () => {
const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
expect(reserva.ok).toBe(true);
if (!reserva.ok) return;

```
  agora = d("2027-03-01 09:00");
  const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);

  expect(cancelamento.ok).toBe(true);
  if (cancelamento.ok) {
    expect(cancelamento.valor.status).toBe("CANCELADA");
  }
});

test("recusa cancelamento do almoço pelo titular às 9h01", () => {
  const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  expect(reserva.ok).toBe(true);
  if (!reserva.ok) return;

  agora = d("2027-03-01 09:01");
  const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);

  expect(cancelamento.ok).toBe(false);
});

test("recusa cancelamento de reserva pertencente a outro usuário comum", () => {
  const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  expect(reserva.ok).toBe(true);
  if (!reserva.ok) return;

  const cancelamento = sistema.cancelarReserva("est2", reserva.valor.id);
  expect(cancelamento.ok).toBe(false);
});

test("administração consegue cancelar qualquer reserva mesmo após o início do serviço", () => {
  const reserva = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
  expect(reserva.ok).toBe(true);
  if (!reserva.ok) return;

  agora = d("2027-03-01 11:30");
  const cancelamento = sistema.cancelarReserva("adm", reserva.valor.id);

  expect(cancelamento.ok).toBe(true);
  if (cancelamento.ok) {
    expect(cancelamento.valor.status).toBe("CANCELADA");
  }
});

```

});

describe("HU-09: Notificação por e-mail", () => {
test("envia confirmação para o e-mail de quem reservou quando a reserva é aceita", () => {
const resultado = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

```
  expect(resultado.ok).toBe(true);
  expect(notificador.notificar).toHaveBeenCalledTimes(1);
  expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
});

test("não envia e-mail quando o pedido de reserva é recusado", () => {
  const resultado = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");

  expect(resultado.ok).toBe(false);
  expect(notificador.notificar).not.toHaveBeenCalled();
});

test("não envia e-mail ao cancelar uma reserva", () => {
  const reserva = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  expect(reserva.ok).toBe(true);
  if (!reserva.ok) return;

  notificador.notificar.mockClear();

  const cancelamento = sistema.cancelarReserva("est1", reserva.valor.id);
  expect(cancelamento.ok).toBe(true);
  expect(notificador.notificar).not.toHaveBeenCalled();
});

```

});

describe("HU-10: Resumo de pratos para a cozinha", () => {
test("conta corretamente pratos tradicionais e vegetarianos ativos da refeição consultada", () => {
sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

```
  const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
  expect(resumo).toEqual({ tradicional: 2, vegetariano: 1 });
});

test("desconsidera reservas canceladas na contagem da cozinha", () => {
  const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");

  expect(r1.ok).toBe(true);
  if (!r1.ok) return;

  sistema.cancelarReserva("est1", r1.valor.id);

  const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
  expect(resumo).toEqual({ tradicional: 0, vegetariano: 1 });
});

test("não mistura reservas de outra refeição ou de outro dia no resumo", () => {
  sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
  sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
  sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");

  const resumo = sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO");
  expect(resumo).toEqual({ tradicional: 1, vegetariano: 0 });
});

```

});
});
