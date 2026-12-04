```typescript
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
// ---------------------------------------------------------------------------

// Datas de referência (março de 2027):
// 01 seg (hoje), 02 ter, 03 qua, 04 qui, 05 sex, 06 sáb, 07 dom, 08 seg (+7), 09 ter (+8)

describe("RU Agendado", () => {
  // ------------------------------------------------------------------ HU-01
  describe("HU-01: quem pode reservar", () => {
    test("estudante reserva com sucesso e a reserva fica ativa", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.usuarioId).toBe("est1");
        expect(r.valor.refeicao).toBe("ALMOCO");
        expect(r.valor.prato).toBe("TRADICIONAL");
      }
    });

    test("servidor reserva com sucesso e a reserva fica ativa", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("ATIVA");
    });

    test("administração não pode reservar", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // ------------------------------------------------------------------ HU-02
  describe("HU-02: uma reserva ativa por refeição por dia", () => {
    test("segunda reserva do mesmo almoço é recusada, mesmo com outro prato", () => {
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
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });
  });

  // ------------------------------------------------------------------ HU-03
  describe("HU-03: restrições de servidor", () => {
    test("servidor não pode reservar jantar", () => {
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test.each(["2027-03-01", "2027-03-02", "2027-03-03", "2027-03-04", "2027-03-05"])(
      "servidor pode reservar almoço de segunda a sexta (%s)",
      (data) => {
        expect(sistema.reservarRefeicao("srv1", dia(data), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      },
    );

    test("estudante pode reservar jantar", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("estudante pode reservar almoço de sábado", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // ------------------------------------------------------------------ HU-04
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

    test("refeição de um dia que já passou é recusada", () => {
      agora = d("2027-03-02 08:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });
  });

  // ------------------------------------------------------------------ HU-05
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

  // ------------------------------------------------------------------ HU-06
  describe("HU-06: vagas por refeição e por dia", () => {
    test("terceira vaga do almoço é aceita", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });

    test("com as vagas esgotadas, nova reserva é recusada", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("jantar esgotado (2 vagas) recusa a terceira reserva", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("almoço esgotado não impede o jantar do mesmo dia nem o almoço de outro dia", () => {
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
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // ------------------------------------------------------------------ HU-07
  describe("HU-07: no máximo quatro reservas futuras ativas", () => {
    const quatroReservas = () =>
      ["2027-03-01", "2027-03-02", "2027-03-03", "2027-03-04"].map((data) =>
        sistema.reservarRefeicao("est1", dia(data), "ALMOCO", "TRADICIONAL"),
      );

    test("quinta reserva futura é recusada", () => {
      quatroReservas().forEach((r) => expect(r.ok).toBe(true));
      expect(sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("o limite é por pessoa", () => {
      quatroReservas();
      expect(sistema.reservarRefeicao("est2", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("após cancelar uma, a nova reserva é aceita", () => {
      const rs = quatroReservas();
      const r = rs[3];
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("quando uma refeição começa a ser servida, ela deixa de contar", () => {
      quatroReservas().forEach((r) => expect(r.ok).toBe(true));
      agora = d("2027-03-01 11:00"); // almoço de hoje começou a ser servido
      expect(sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // ------------------------------------------------------------------ HU-08
  describe("HU-08: cancelamento", () => {
    test("quem reservou cancela o almoço às 9h00", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 09:00");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });

    test("quem reservou não cancela o almoço às 9h01", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 09:01");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("quem reservou cancela o jantar às 15h00, mas não às 15h01", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r1.ok && r2.ok).toBe(true);
      if (!r1.ok || !r2.ok) return;
      agora = d("2027-03-01 15:00");
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      agora = d("2027-03-01 15:01");
      expect(sistema.cancelarReserva("est2", r2.valor.id).ok).toBe(false);
    });

    test("ninguém cancela a reserva de outra pessoa", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est2", r.valor.id).ok).toBe(false);
    });

    test("administração cancela reserva cuja refeição já começou a ser servida", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 11:30");
      const c = sistema.cancelarReserva("adm", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });
  });

  // ------------------------------------------------------------------ HU-09
  describe("HU-09: confirmação por e-mail", () => {
    test("reserva aceita envia confirmação ao e-mail de quem reservou", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
    });

    test("reserva recusada não gera aviso", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r2.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento não gera aviso", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // ------------------------------------------------------------------ HU-10
  describe("HU-10: resumo para a cozinha", () => {
    test("informa quantos pratos tradicionais e vegetarianos estão reservados", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("reservas canceladas não são contadas", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      sistema.cancelarReserva("est1", r.valor.id);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("reservas de outra refeição ou de outro dia não entram na contagem", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("refeição sem reservas tem contagem zero", () => {
      expect(sistema.resumoDaRefeicao(dia("2027-03-04"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });
  });
});
```
