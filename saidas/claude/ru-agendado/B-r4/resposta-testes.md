```typescript
// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario, Reserva, Resultado } from "../src/tipos";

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
// ---------------------------------------------------------------------------

// Datas de referência (março de 2027):
// 01 seg (hoje), 02 ter, 03 qua, 04 qui, 05 sex, 06 sáb, 07 dom, 08 seg (+7), 09 ter (+8)

const idDe = (r: Resultado<Reserva>): string => {
  if (!r.ok) throw new Error("reserva esperada como aceita");
  return r.valor.id;
};

describe("RU Agendado", () => {
  describe("HU-01: quem pode reservar", () => {
    test("estudante reserva e a reserva fica ativa", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.usuarioId).toBe("est1");
        expect(r.valor.refeicao).toBe("ALMOCO");
        expect(r.valor.prato).toBe("TRADICIONAL");
      }
    });

    test("servidor reserva e a reserva fica ativa", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("ATIVA");
    });

    test("administração não pode reservar", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-02: uma reserva ativa por refeição por pessoa", () => {
    test("segunda reserva do mesmo almoço, mesmo com outro prato, é recusada", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(false);
    });

    test("almoço e jantar do mesmo dia são refeições diferentes", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("outra pessoa pode reservar o mesmo almoço", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("após cancelar, a pessoa pode reservar o mesmo almoço de novo", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.cancelarReserva("est1", idDe(r)).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });
  });

  describe("HU-03: restrições de servidor", () => {
    test("servidor não reserva jantar", () => {
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("servidor não reserva almoço de sábado", () => {
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("servidor reserva almoço de segunda a sexta", () => {
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("estudante reserva jantar", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("estudante reserva almoço de sábado", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-04: prazos e antecedência", () => {
    test("almoço de hoje reservado às 9h00 é aceito", () => {
      agora = d("2027-03-01 09:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("almoço de hoje reservado às 9h01 é recusado", () => {
      agora = d("2027-03-01 09:01");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("jantar de hoje reservado às 15h00 é aceito", () => {
      agora = d("2027-03-01 15:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("jantar de hoje reservado às 15h01 é recusado", () => {
      agora = d("2027-03-01 15:01");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("refeição daqui a exatamente 7 dias é aceita", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("refeição daqui a 8 dias é recusada", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("refeição de dia que já passou é recusada", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-02-26"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });
  });

  describe("HU-05: dias de funcionamento", () => {
    test("jantar de sábado é recusado", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("almoço de sábado para estudante é aceito", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });

    test("almoço de domingo é recusado", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("jantar de domingo é recusado", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });
  });

  describe("HU-06: vagas por refeição e por dia", () => {
    test("terceira vaga do almoço é aceita", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("com as vagas esgotadas, nova reserva é recusada", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("almoço esgotado não afeta o jantar do mesmo dia nem o almoço de outro dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("cancelamento libera a vaga", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.cancelarReserva("est1", idDe(r1)).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-07: no máximo quatro reservas futuras ativas", () => {
    const quatroReservas = (usuarioId: string) =>
      ["2027-03-02", "2027-03-03", "2027-03-04", "2027-03-05"].map((t) =>
        sistema.reservarRefeicao(usuarioId, dia(t), "ALMOCO", "TRADICIONAL"),
      );

    test("quinta reserva futura é recusada", () => {
      quatroReservas("est1").forEach((r) => expect(r.ok).toBe(true));
      expect(sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("o limite é por pessoa", () => {
      quatroReservas("est1");
      expect(sistema.reservarRefeicao("est2", dia("2027-03-08"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("após cancelar uma, a pessoa pode fazer outra", () => {
      const rs = quatroReservas("est1");
      expect(sistema.cancelarReserva("est1", idDe(rs[0])).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("reserva cuja refeição começou a ser servida deixa de contar", () => {
      ["2027-03-01", "2027-03-02", "2027-03-03", "2027-03-04"].forEach((t) =>
        expect(sistema.reservarRefeicao("est1", dia(t), "ALMOCO", "TRADICIONAL").ok).toBe(true),
      );
      expect(sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      agora = d("2027-03-01 11:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  describe("HU-08: cancelamento", () => {
    test("quem reservou cancela o almoço às 9h00", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      agora = d("2027-03-01 09:00");
      const c = sistema.cancelarReserva("est1", idDe(r));
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });

    test("quem reservou não cancela o almoço às 9h01", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      agora = d("2027-03-01 09:01");
      expect(sistema.cancelarReserva("est1", idDe(r)).ok).toBe(false);
    });

    test("ninguém cancela a reserva de outra pessoa", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.cancelarReserva("est2", idDe(r)).ok).toBe(false);
    });

    test("administração cancela reserva cuja refeição já começou a ser servida", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      agora = d("2027-03-01 12:00");
      const c = sistema.cancelarReserva("adm", idDe(r));
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });
  });

  describe("HU-09: confirmação por e-mail", () => {
    test("reserva aceita gera confirmação para o e-mail de quem reservou", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
    });

    test("reserva recusada não gera aviso", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento não gera aviso", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("est1", idDe(r)).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: resumo para a cozinha", () => {
    test("informa quantos pratos de cada tipo estão reservados", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 2, vegetariano: 1 });
    });

    test("reservas canceladas não são contadas", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      const r3 = sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.cancelarReserva("est3", idDe(r3));
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 1 });
    });

    test("reservas de outra refeição ou de outro dia não entram na contagem", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });
  });
});
```
