```typescript
// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Prato, Refeicao, Usuario } from "../src/tipos";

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
// Auxiliares
// ---------------------------------------------------------------------------

// Calendário de março de 2027:
// 01 seg, 02 ter, 03 qua, 04 qui, 05 sex, 06 sáb, 07 dom, 08 seg, 09 ter.

const reservar = (
  usuarioId: string,
  data: string,
  refeicao: Refeicao = "ALMOCO",
  prato: Prato = "TRADICIONAL",
) => sistema.reservarRefeicao(usuarioId, dia(data), refeicao, prato);

const mesmoDia = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  describe("HU01: reservar refeição (estudante)", () => {
    test("estudante reserva almoço em dia útil e a reserva guarda dia, refeição e prato", () => {
      const r = reservar("est1", "2027-03-03", "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.usuarioId).toBe("est1");
        expect(mesmoDia(r.valor.data, dia("2027-03-03"))).toBe(true);
        expect(r.valor.refeicao).toBe("ALMOCO");
        expect(r.valor.prato).toBe("VEGETARIANO");
        expect(r.valor.status).toBe("ATIVA");
        expect(typeof r.valor.id).toBe("string");
      }
    });

    test("estudante reserva jantar em dia útil", () => {
      const r = reservar("est1", "2027-03-03", "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("estudante reserva almoço de sábado", () => {
      const r = reservar("est1", "2027-03-06", "ALMOCO");
      expect(r.ok).toBe(true);
    });

    test("estudante não pode reservar jantar de sábado", () => {
      const r = reservar("est1", "2027-03-06", "JANTAR");
      expect(r.ok).toBe(false);
    });

    test("não é possível reservar almoço de domingo", () => {
      const r = reservar("est1", "2027-03-07", "ALMOCO");
      expect(r.ok).toBe(false);
    });

    test("não é possível reservar jantar de domingo", () => {
      const r = reservar("est1", "2027-03-07", "JANTAR");
      expect(r.ok).toBe(false);
    });

    test("reserva sem prato escolhido é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", undefined as unknown as Prato);
      expect(r.ok).toBe(false);
    });

    test("reserva com prato inválido é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "PEIXE" as unknown as Prato);
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente não consegue reservar", () => {
      const r = reservar("ninguem", "2027-03-03", "ALMOCO");
      expect(r.ok).toBe(false);
    });

    test("o horário informado na data é ignorado; só o dia importa", () => {
      const r = sistema.reservarRefeicao("est1", d("2027-03-03 18:45"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(mesmoDia(r.valor.data, dia("2027-03-03"))).toBe(true);
      }
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO").tradicional).toBe(1);
    });
  });

  describe("HU02: reservar refeição (servidor)", () => {
    test("servidor reserva almoço em dia útil", () => {
      const r = reservar("srv1", "2027-03-03", "ALMOCO");
      expect(r.ok).toBe(true);
    });

    test("servidor não pode reservar jantar", () => {
      const r = reservar("srv1", "2027-03-03", "JANTAR");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      const r = reservar("srv1", "2027-03-06", "ALMOCO");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de domingo", () => {
      const r = reservar("srv1", "2027-03-07", "ALMOCO");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU03: prazos de reserva", () => {
    test("antes das 9h do dia D, o almoço de D pode ser reservado", () => {
      agora = d("2027-03-01 08:59");
      const r = reservar("est1", "2027-03-01", "ALMOCO");
      expect(r.ok).toBe(true);
    });

    test("depois das 9h do dia D, o almoço de D não pode ser reservado", () => {
      agora = d("2027-03-01 09:30");
      const r = reservar("est1", "2027-03-01", "ALMOCO");
      expect(r.ok).toBe(false);
    });

    test("antes das 15h do dia D, o jantar de D pode ser reservado", () => {
      agora = d("2027-03-01 14:00");
      const r = reservar("est1", "2027-03-01", "JANTAR");
      expect(r.ok).toBe(true);
    });

    test("depois das 15h do dia D, o jantar de D não pode ser reservado", () => {
      agora = d("2027-03-01 15:30");
      const r = reservar("est1", "2027-03-01", "JANTAR");
      expect(r.ok).toBe(false);
    });

    test("não é possível reservar refeição de um dia que já passou", () => {
      agora = d("2027-03-03 08:00");
      const r = reservar("est1", "2027-03-02", "ALMOCO");
      expect(r.ok).toBe(false);
    });

    test("é possível reservar dentro da janela de 7 dias", () => {
      const r = reservar("est1", "2027-03-05", "ALMOCO");
      expect(r.ok).toBe(true);
    });

    test("não é possível reservar depois da segunda seguinte (mais de 7 dias)", () => {
      const r = reservar("est1", "2027-03-09", "ALMOCO");
      expect(r.ok).toBe(false);
    });

    test("não é possível reservar com muitos dias de antecedência", () => {
      const r = reservar("est1", "2027-03-17", "ALMOCO");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU04: uma reserva por pessoa e por refeição", () => {
    test("não é possível reservar dois almoços no mesmo dia", () => {
      expect(reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("não é possível reservar outro almoço do mesmo dia mudando o prato", () => {
      expect(reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(reservar("est1", "2027-03-03", "ALMOCO", "VEGETARIANO").ok).toBe(false);
    });

    test("quem reservou o almoço de D pode reservar o jantar de D", () => {
      expect(reservar("est1", "2027-03-03", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-03", "JANTAR").ok).toBe(true);
    });

    test("pessoas diferentes podem reservar a mesma refeição", () => {
      expect(reservar("est1", "2027-03-03", "ALMOCO").ok).toBe(true);
      expect(reservar("est2", "2027-03-03", "ALMOCO").ok).toBe(true);
    });

    test("depois de cancelar, a pessoa pode reservar a mesma refeição de novo", () => {
      const r = reservar("est1", "2027-03-03", "ALMOCO");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(reservar("est1", "2027-03-03", "ALMOCO").ok).toBe(true);
    });

    test("a recusa por duplicidade não altera o quantitativo", () => {
      reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL");
      reservar("est1", "2027-03-03", "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });
  });

  describe("HU05: limite de 4 reservas futuras", () => {
    test("com 4 reservas futuras, a quinta é recusada", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-02", "JANTAR").ok).toBe(true);
      expect(reservar("est1", "2027-03-03", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-03", "JANTAR").ok).toBe(true);
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(false);
    });

    test("o limite é por pessoa: outra pessoa ainda consegue reservar", () => {
      reservar("est1", "2027-03-02", "ALMOCO");
      reservar("est1", "2027-03-02", "JANTAR");
      reservar("est1", "2027-03-03", "ALMOCO");
      reservar("est1", "2027-03-03", "JANTAR");
      expect(reservar("est2", "2027-03-04", "ALMOCO").ok).toBe(true);
    });

    test("com 4 reservas futuras, cancelar uma permite fazer nova reserva", () => {
      const r1 = reservar("est1", "2027-03-02", "ALMOCO");
      reservar("est1", "2027-03-02", "JANTAR");
      reservar("est1", "2027-03-03", "ALMOCO");
      reservar("est1", "2027-03-03", "JANTAR");
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(false);

      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(true);
    });

    test("quando uma das 4 reservas já foi servida, é possível fazer nova reserva", () => {
      agora = d("2027-03-01 08:00");
      expect(reservar("est1", "2027-03-01", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-03", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-05", "ALMOCO").ok).toBe(false);

      // O almoço de 01/03 já foi servido.
      agora = d("2027-03-02 08:00");
      expect(reservar("est1", "2027-03-05", "ALMOCO").ok).toBe(true);
    });
  });

  describe("HU06: vagas por refeição", () => {
    test("o almoço aceita reservas até o limite de vagas e recusa a seguinte", () => {
      expect(reservar("est1", "2027-03-03", "ALMOCO").ok).toBe(true);
      expect(reservar("est2", "2027-03-03", "ALMOCO").ok).toBe(true);
      expect(reservar("est3", "2027-03-03", "ALMOCO").ok).toBe(true);
      expect(reservar("est4", "2027-03-03", "ALMOCO").ok).toBe(false);
    });

    test("o jantar usa o seu próprio limite de vagas", () => {
      expect(reservar("est1", "2027-03-03", "JANTAR").ok).toBe(true);
      expect(reservar("est2", "2027-03-03", "JANTAR").ok).toBe(true);
      expect(reservar("est3", "2027-03-03", "JANTAR").ok).toBe(false);
    });

    test("as vagas contam por refeição: almoço esgotado não afeta o jantar do mesmo dia", () => {
      reservar("est1", "2027-03-03", "ALMOCO");
      reservar("est2", "2027-03-03", "ALMOCO");
      reservar("est3", "2027-03-03", "ALMOCO");
      expect(reservar("est4", "2027-03-03", "JANTAR").ok).toBe(true);
    });

    test("as vagas contam por dia: almoço esgotado em D não afeta o almoço de outro dia", () => {
      reservar("est1", "2027-03-03", "ALMOCO");
      reservar("est2", "2027-03-03", "ALMOCO");
      reservar("est3", "2027-03-03", "ALMOCO");
      expect(reservar("est4", "2027-03-04", "ALMOCO").ok).toBe(true);
    });

    test("as vagas contam pratos tradicionais e vegetarianos juntos", () => {
      expect(reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(reservar("est2", "2027-03-03", "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(reservar("srv1", "2027-03-03", "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(reservar("est3", "2027-03-03", "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("um sistema configurado com outro número de vagas usa esse limite", () => {
      const outro = new SistemaRU({
        usuarios,
        vagas: { ALMOCO: 1, JANTAR: 1 },
        notificador: notificador as Notificador,
        relogio: { agora: () => agora },
      });
      expect(outro.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(outro.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });
  });

  describe("HU07: cancelar reserva (usuário)", () => {
    test("cancelar almoço antes das 9h do dia marca a reserva como cancelada", () => {
      const r = reservar("est1", "2027-03-03", "ALMOCO");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-03 08:30");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) {
        expect(c.valor.id).toBe(r.valor.id);
        expect(c.valor.status).toBe("CANCELADA");
      }
    });

    test("cancelar libera a vaga para outra pessoa", () => {
      const r1 = reservar("est1", "2027-03-03", "ALMOCO");
      reservar("est2", "2027-03-03", "ALMOCO");
      reservar("est3", "2027-03-03", "ALMOCO");
      expect(reservar("est4", "2027-03-03", "ALMOCO").ok).toBe(false);

      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(reservar("est4", "2027-03-03", "ALMOCO").ok).toBe(true);
    });

    test("não é possível cancelar almoço depois das 9h do dia", () => {
      const r = reservar("est1", "2027-03-03", "ALMOCO");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-03 09:30");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("é possível cancelar jantar antes das 15h do dia", () => {
      const r = reservar("est1", "2027-03-03", "JANTAR");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-03 14:00");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
    });

    test("não é possível cancelar jantar depois das 15h do dia", () => {
      const r = reservar("est1", "2027-03-03", "JANTAR");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-03 15:30");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("cancelamento recusado mantém a reserva no quantitativo", () => {
      const r = reservar("est1", "2027-03-03", "ALMOCO");
      if (!r.ok) throw new Error("reserva deveria ter sido aceita");
      agora = d("2027-03-03 10:00");
      sistema.cancelarReserva("est1", r.valor.id);
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO").tradicional).toBe(1);
    });

    test("um usuário não pode cancelar a reserva de outra pessoa", () => {
      const r = reservar("est1", "2027-03-03", "ALMOCO");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est2", r.valor.id).ok).toBe(false);
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO").tradicional).toBe(1);
    });

    test("não é possível cancelar uma reserva inexistente", () => {
      expect(sistema.cancelarReserva("est1", "reserva-que-nao-existe").ok).toBe(false);
    });
  });

  describe("HU09: confirmação por e-mail", () => {
    test("ao registrar a reserva, o usuário recebe um e-mail", () => {
      const r = reservar("est1", "2027-03-03", "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
      expect(typeof notificador.notificar.mock.calls[0][1]).toBe("string");
    });

    test("o e-mail vai para quem fez a reserva", () => {
      reservar("srv1", "2027-03-03", "ALMOCO");
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("marcos@ufc.br");
    });

    test("reserva recusada não envia e-mail de confirmação", () => {
      const r = reservar("est1", "2027-03-07", "ALMOCO");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("reserva recusada por falta de vagas não envia e-mail para quem tentou", () => {
      reservar("est1", "2027-03-03", "JANTAR");
      reservar("est2", "2027-03-03", "JANTAR");
      notificador.notificar.mockClear();
      expect(reservar("est3", "2027-03-03", "JANTAR").ok).toBe(false);
      const destinatarios = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(destinatarios).not.toContain("caio@alu.ufc.br");
    });
  });

  describe("HU11: quantitativo para a cozinha", () => {
    test("sem reservas, o quantitativo é zero", () => {
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("conta os pratos tradicionais e vegetarianos de uma refeição", () => {
      reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL");
      reservar("est2", "2027-03-03", "ALMOCO", "VEGETARIANO");
      reservar("srv1", "2027-03-03", "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("separa as refeições do mesmo dia", () => {
      reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL");
      reservar("est2", "2027-03-03", "JANTAR", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "JANTAR")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("separa a mesma refeição de dias diferentes", () => {
      reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL");
      reservar("est2", "2027-03-04", "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
      expect(sistema.resumoDaRefeicao(dia("2027-03-04"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("reservas canceladas não entram no quantitativo", () => {
      const r = reservar("est1", "2027-03-03", "ALMOCO", "VEGETARIANO");
      reservar("est2", "2027-03-03", "ALMOCO", "VEGETARIANO");
      if (!r.ok) throw new Error("reserva deveria ter sido aceita");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("reservas recusadas não entram no quantitativo", () => {
      reservar("est1", "2027-03-03", "JANTAR", "TRADICIONAL");
      reservar("est2", "2027-03-03", "JANTAR", "TRADICIONAL");
      reservar("est3", "2027-03-03", "JANTAR", "TRADICIONAL"); // sem vagas
      reservar("srv1", "2027-03-03", "JANTAR", "VEGETARIANO"); // servidor não janta
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "JANTAR")).toEqual({
        tradicional: 2,
        vegetariano: 0,
      });
    });

    test("o horário da data consultada é ignorado; só o dia importa", () => {
      reservar("est1", "2027-03-03", "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(d("2027-03-03 17:20"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });
  });
});
```
