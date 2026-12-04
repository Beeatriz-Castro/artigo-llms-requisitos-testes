```typescript
// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario, Prato, Refeicao, Reserva, Resultado } from "../src/tipos";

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

// Datas de referência (março de 2027):
// 01 seg, 02 ter, 03 qua, 04 qui, 05 sex, 06 sáb, 07 dom, 08 seg, 09 ter.

const reservar = (
  usuarioId: string,
  data: string,
  refeicao: Refeicao,
  prato: Prato = "TRADICIONAL",
) => sistema.reservarRefeicao(usuarioId, dia(data), refeicao, prato);

function valor(resultado: Resultado<Reserva>): Reserva {
  if (!resultado.ok) {
    throw new Error("Era esperado sucesso na operação de preparação do teste.");
  }
  return resultado.valor;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  describe("HU-01: quem pode reservar", () => {
    test("estudante faz reserva válida e ela fica ativa", () => {
      const r = reservar("est1", "2027-03-02", "ALMOCO");
      expect(r.ok).toBe(true);
      expect(valor(r).status).toBe("ATIVA");
    });

    test("servidor faz reserva válida e ela fica ativa", () => {
      const r = reservar("srv1", "2027-03-02", "ALMOCO");
      expect(r.ok).toBe(true);
      expect(valor(r).status).toBe("ATIVA");
    });

    test("administração não pode reservar", () => {
      const r = reservar("adm", "2027-03-02", "ALMOCO");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-02: uma reserva ativa por pessoa por refeição", () => {
    test("segunda reserva do mesmo almoço, mesmo com outro prato, é recusada", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(reservar("est1", "2027-03-02", "ALMOCO", "VEGETARIANO").ok).toBe(false);
    });

    test("reserva do jantar do mesmo dia é aceita", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-02", "JANTAR").ok).toBe(true);
    });

    test("outra pessoa pode reservar o mesmo almoço", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est2", "2027-03-02", "ALMOCO").ok).toBe(true);
    });

    test("após cancelar, a pessoa pode reservar o mesmo almoço de novo", () => {
      const reserva = valor(reservar("est1", "2027-03-02", "ALMOCO"));
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(true);
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
    });
  });

  describe("HU-03: restrições de servidor", () => {
    test("servidor não pode reservar jantar", () => {
      expect(reservar("srv1", "2027-03-02", "JANTAR").ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      expect(reservar("srv1", "2027-03-06", "ALMOCO").ok).toBe(false);
    });

    test("servidor pode reservar almoço de segunda a sexta", () => {
      expect(reservar("srv1", "2027-03-01", "ALMOCO").ok).toBe(true);
      expect(reservar("srv1", "2027-03-05", "ALMOCO").ok).toBe(true);
    });

    test("estudante pode reservar jantar", () => {
      expect(reservar("est1", "2027-03-02", "JANTAR").ok).toBe(true);
    });

    test("estudante pode reservar almoço de sábado", () => {
      expect(reservar("est1", "2027-03-06", "ALMOCO").ok).toBe(true);
    });
  });

  describe("HU-04: prazos e antecedência", () => {
    test("almoço de hoje reservado às 9h00 é aceito", () => {
      agora = d("2027-03-01 09:00");
      expect(reservar("est1", "2027-03-01", "ALMOCO").ok).toBe(true);
    });

    test("almoço de hoje reservado às 9h01 é recusado", () => {
      agora = d("2027-03-01 09:01");
      expect(reservar("est1", "2027-03-01", "ALMOCO").ok).toBe(false);
    });

    test("jantar de hoje reservado às 15h00 é aceito", () => {
      agora = d("2027-03-01 15:00");
      expect(reservar("est1", "2027-03-01", "JANTAR").ok).toBe(true);
    });

    test("jantar de hoje reservado às 15h01 é recusado", () => {
      agora = d("2027-03-01 15:01");
      expect(reservar("est1", "2027-03-01", "JANTAR").ok).toBe(false);
    });

    test("refeição daqui a exatamente 7 dias é aceita", () => {
      expect(reservar("est1", "2027-03-08", "ALMOCO").ok).toBe(true);
    });

    test("refeição daqui a 8 dias é recusada", () => {
      expect(reservar("est1", "2027-03-09", "ALMOCO").ok).toBe(false);
    });

    test("refeição de um dia que já passou é recusada", () => {
      agora = d("2027-03-02 08:00");
      expect(reservar("est1", "2027-03-01", "JANTAR").ok).toBe(false);
      expect(reservar("est2", "2027-03-01", "ALMOCO").ok).toBe(false);
    });
  });

  describe("HU-05: dias de funcionamento", () => {
    test("jantar de sábado é recusado", () => {
      expect(reservar("est1", "2027-03-06", "JANTAR").ok).toBe(false);
    });

    test("almoço de sábado para estudante é aceito", () => {
      expect(reservar("est1", "2027-03-06", "ALMOCO").ok).toBe(true);
    });

    test("almoço de domingo é recusado", () => {
      expect(reservar("est1", "2027-03-07", "ALMOCO").ok).toBe(false);
      expect(reservar("srv1", "2027-03-07", "ALMOCO").ok).toBe(false);
    });

    test("jantar de domingo é recusado", () => {
      expect(reservar("est1", "2027-03-07", "JANTAR").ok).toBe(false);
    });
  });

  describe("HU-06: vagas por refeição e por dia", () => {
    test("terceira reserva de um almoço com 3 vagas é aceita", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est2", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est3", "2027-03-02", "ALMOCO").ok).toBe(true);
    });

    test("reserva em almoço com vagas esgotadas é recusada", () => {
      reservar("est1", "2027-03-02", "ALMOCO");
      reservar("est2", "2027-03-02", "ALMOCO");
      reservar("est3", "2027-03-02", "ALMOCO");
      expect(reservar("est4", "2027-03-02", "ALMOCO").ok).toBe(false);
    });

    test("jantar do mesmo dia e almoço de outro dia continuam disponíveis", () => {
      reservar("est1", "2027-03-02", "ALMOCO");
      reservar("est2", "2027-03-02", "ALMOCO");
      reservar("est3", "2027-03-02", "ALMOCO");
      expect(reservar("est4", "2027-03-02", "JANTAR").ok).toBe(true);
      expect(reservar("est4", "2027-03-03", "ALMOCO").ok).toBe(true);
    });

    test("cancelamento libera a vaga", () => {
      const r1 = valor(reservar("est1", "2027-03-02", "ALMOCO"));
      reservar("est2", "2027-03-02", "ALMOCO");
      reservar("est3", "2027-03-02", "ALMOCO");
      expect(reservar("est4", "2027-03-02", "ALMOCO").ok).toBe(false);
      expect(sistema.cancelarReserva("est1", r1.id).ok).toBe(true);
      expect(reservar("est4", "2027-03-02", "ALMOCO").ok).toBe(true);
    });

    test("jantar respeita suas próprias vagas (2)", () => {
      expect(reservar("est1", "2027-03-02", "JANTAR").ok).toBe(true);
      expect(reservar("est2", "2027-03-02", "JANTAR").ok).toBe(true);
      expect(reservar("est3", "2027-03-02", "JANTAR").ok).toBe(false);
    });
  });

  describe("HU-07: no máximo quatro reservas futuras ativas por pessoa", () => {
    const quatroReservas = (usuarioId: string) => [
      valor(reservar(usuarioId, "2027-03-02", "ALMOCO")),
      valor(reservar(usuarioId, "2027-03-02", "JANTAR")),
      valor(reservar(usuarioId, "2027-03-03", "ALMOCO")),
      valor(reservar(usuarioId, "2027-03-03", "JANTAR")),
    ];

    test("quinta reserva futura é recusada", () => {
      quatroReservas("est1");
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(false);
    });

    test("outra pessoa pode reservar", () => {
      quatroReservas("est1");
      expect(reservar("est2", "2027-03-04", "ALMOCO").ok).toBe(true);
    });

    test("após cancelar uma, a pessoa pode reservar outra", () => {
      const reservas = quatroReservas("est1");
      expect(sistema.cancelarReserva("est1", reservas[0].id).ok).toBe(true);
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(true);
    });

    test("reserva cuja refeição começou a ser servida deixa de contar", () => {
      valor(reservar("est1", "2027-03-01", "ALMOCO"));
      valor(reservar("est1", "2027-03-02", "ALMOCO"));
      valor(reservar("est1", "2027-03-02", "JANTAR"));
      valor(reservar("est1", "2027-03-03", "ALMOCO"));

      agora = d("2027-03-01 10:59");
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(false);

      agora = d("2027-03-01 11:00");
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(true);
    });
  });

  describe("HU-08: cancelamento", () => {
    test("quem reservou cancela o almoço às 9h00", () => {
      const reserva = valor(reservar("est1", "2027-03-01", "ALMOCO"));
      agora = d("2027-03-01 09:00");
      const r = sistema.cancelarReserva("est1", reserva.id);
      expect(r.ok).toBe(true);
      expect(valor(r).status).toBe("CANCELADA");
    });

    test("quem reservou não cancela o almoço às 9h01", () => {
      const reserva = valor(reservar("est1", "2027-03-01", "ALMOCO"));
      agora = d("2027-03-01 09:01");
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(false);
    });

    test("quem reservou cancela o jantar às 15h00", () => {
      const reserva = valor(reservar("est1", "2027-03-01", "JANTAR"));
      agora = d("2027-03-01 15:00");
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(true);
    });

    test("quem reservou não cancela o jantar às 15h01", () => {
      const reserva = valor(reservar("est1", "2027-03-01", "JANTAR"));
      agora = d("2027-03-01 15:01");
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(false);
    });

    test("ninguém cancela a reserva de outra pessoa", () => {
      const reserva = valor(reservar("est1", "2027-03-02", "ALMOCO"));
      expect(sistema.cancelarReserva("est2", reserva.id).ok).toBe(false);
      expect(sistema.cancelarReserva("srv1", reserva.id).ok).toBe(false);
    });

    test("administração cancela reserva cuja refeição já começou a ser servida", () => {
      const reserva = valor(reservar("est1", "2027-03-01", "ALMOCO"));
      agora = d("2027-03-01 11:30");
      const r = sistema.cancelarReserva("adm", reserva.id);
      expect(r.ok).toBe(true);
      expect(valor(r).status).toBe("CANCELADA");
    });

    test("administração cancela reserva antes do prazo também", () => {
      const reserva = valor(reservar("est1", "2027-03-02", "ALMOCO"));
      expect(sistema.cancelarReserva("adm", reserva.id).ok).toBe(true);
    });
  });

  describe("HU-09: confirmação por e-mail", () => {
    test("reserva aceita gera confirmação para o e-mail de quem reservou", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("lucas@alu.ufc.br", expect.any(String));
    });

    test("reserva recusada não gera aviso", () => {
      expect(reservar("adm", "2027-03-02", "ALMOCO").ok).toBe(false);
      expect(reservar("srv1", "2027-03-02", "JANTAR").ok).toBe(false);
      expect(reservar("est1", "2027-03-07", "ALMOCO").ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento não gera aviso", () => {
      const reserva = valor(reservar("est1", "2027-03-02", "ALMOCO"));
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: resumo para a cozinha", () => {
    test("informa quantos pratos tradicionais e vegetarianos estão reservados", () => {
      reservar("est1", "2027-03-02", "ALMOCO", "TRADICIONAL");
      reservar("est2", "2027-03-02", "ALMOCO", "VEGETARIANO");
      reservar("srv1", "2027-03-02", "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("reservas canceladas não são contadas", () => {
      reservar("est1", "2027-03-02", "ALMOCO", "TRADICIONAL");
      const veg = valor(reservar("est2", "2027-03-02", "ALMOCO", "VEGETARIANO"));
      expect(sistema.cancelarReserva("est2", veg.id).ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });

    test("reservas de outra refeição ou de outro dia não entram na contagem", () => {
      reservar("est1", "2027-03-02", "ALMOCO", "VEGETARIANO");
      reservar("est2", "2027-03-02", "JANTAR", "VEGETARIANO");
      reservar("est3", "2027-03-03", "ALMOCO", "TRADICIONAL");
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
