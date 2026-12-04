```typescript
// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Prato, Refeicao, Reserva, Resultado, Usuario } from "../src/tipos";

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

const reservaDe = (resultado: Resultado<Reserva>): Reserva => {
  if (!resultado.ok) {
    throw new Error("Era esperado que a reserva de preparação fosse aceita.");
  }
  return resultado.valor;
};

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  describe("HU-01: quem pode reservar", () => {
    test("estudante reserva com sucesso e a reserva fica ativa", () => {
      const r = reservar("est1", "2027-03-02", "ALMOCO");
      expect(r.ok).toBe(true);
      expect(reservaDe(r).status).toBe("ATIVA");
    });

    test("servidor reserva com sucesso e a reserva fica ativa", () => {
      const r = reservar("srv1", "2027-03-02", "ALMOCO");
      expect(r.ok).toBe(true);
      expect(reservaDe(r).status).toBe("ATIVA");
    });

    test("administração não pode reservar", () => {
      const r = reservar("adm", "2027-03-02", "ALMOCO");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-02: uma reserva ativa por refeição por pessoa", () => {
    test("segunda reserva do mesmo almoço (mesmo com outro prato) é recusada", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(reservar("est1", "2027-03-02", "ALMOCO", "VEGETARIANO").ok).toBe(false);
    });

    test("almoço e jantar do mesmo dia são refeições diferentes", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est1", "2027-03-02", "JANTAR").ok).toBe(true);
    });

    test("outra pessoa pode reservar o mesmo almoço", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est2", "2027-03-02", "ALMOCO").ok).toBe(true);
    });

    test("após cancelar, a pessoa pode reservar o mesmo almoço de novo", () => {
      const reserva = reservaDe(reservar("est1", "2027-03-02", "ALMOCO"));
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
      expect(reservar("srv1", "2027-03-03", "ALMOCO").ok).toBe(true);
      expect(reservar("srv1", "2027-03-05", "ALMOCO").ok).toBe(true);
    });

    test("estudante pode reservar jantar e almoço de sábado", () => {
      expect(reservar("est1", "2027-03-02", "JANTAR").ok).toBe(true);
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
      expect(reservar("est1", "2027-03-01", "ALMOCO").ok).toBe(false);
      expect(reservar("est1", "2027-03-01", "JANTAR").ok).toBe(false);
    });

    test("o horário informado em data é ignorado (só o dia importa)", () => {
      const r = sistema.reservarRefeicao("est1", d("2027-03-02 20:30"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(false);
    });
  });

  describe("HU-05: dias de funcionamento", () => {
    test("jantar de sábado é recusado", () => {
      expect(reservar("est1", "2027-03-06", "JANTAR").ok).toBe(false);
    });

    test("almoço de sábado para estudante é aceito", () => {
      expect(reservar("est1", "2027-03-06", "ALMOCO").ok).toBe(true);
    });

    test("domingo não tem almoço nem jantar", () => {
      expect(reservar("est1", "2027-03-07", "ALMOCO").ok).toBe(false);
      expect(reservar("est2", "2027-03-07", "JANTAR").ok).toBe(false);
      expect(reservar("srv1", "2027-03-07", "ALMOCO").ok).toBe(false);
    });
  });

  describe("HU-06: vagas por refeição e por dia", () => {
    test("terceira reserva com 3 vagas é aceita", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est2", "2027-03-02", "ALMOCO").ok).toBe(true);
      expect(reservar("est3", "2027-03-02", "ALMOCO").ok).toBe(true);
    });

    test("reserva com vagas esgotadas é recusada", () => {
      reservar("est1", "2027-03-02", "ALMOCO");
      reservar("est2", "2027-03-02", "ALMOCO");
      reservar("est3", "2027-03-02", "ALMOCO");
      expect(reservar("est4", "2027-03-02", "ALMOCO").ok).toBe(false);
    });

    test("vagas do jantar são independentes das do almoço", () => {
      reservar("est1", "2027-03-02", "ALMOCO");
      reservar("est2", "2027-03-02", "ALMOCO");
      reservar("est3", "2027-03-02", "ALMOCO");
      expect(reservar("est4", "2027-03-02", "JANTAR").ok).toBe(true);
    });

    test("vagas de outro dia são independentes", () => {
      reservar("est1", "2027-03-02", "ALMOCO");
      reservar("est2", "2027-03-02", "ALMOCO");
      reservar("est3", "2027-03-02", "ALMOCO");
      expect(reservar("est4", "2027-03-03", "ALMOCO").ok).toBe(true);
    });

    test("jantar com 2 vagas esgota na terceira reserva", () => {
      expect(reservar("est1", "2027-03-02", "JANTAR").ok).toBe(true);
      expect(reservar("est2", "2027-03-02", "JANTAR").ok).toBe(true);
      expect(reservar("est3", "2027-03-02", "JANTAR").ok).toBe(false);
    });

    test("cancelamento libera a vaga", () => {
      const reserva = reservaDe(reservar("est1", "2027-03-02", "ALMOCO"));
      reservar("est2", "2027-03-02", "ALMOCO");
      reservar("est3", "2027-03-02", "ALMOCO");
      expect(reservar("est4", "2027-03-02", "ALMOCO").ok).toBe(false);
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(true);
      expect(reservar("est4", "2027-03-02", "ALMOCO").ok).toBe(true);
    });
  });

  describe("HU-07: no máximo quatro reservas futuras ativas por pessoa", () => {
    const reservarQuatro = () => {
      const r1 = reservaDe(reservar("est1", "2027-03-02", "ALMOCO"));
      reservaDe(reservar("est1", "2027-03-02", "JANTAR"));
      reservaDe(reservar("est1", "2027-03-03", "ALMOCO"));
      reservaDe(reservar("est1", "2027-03-03", "JANTAR"));
      return r1;
    };

    test("quinta reserva futura é recusada", () => {
      reservarQuatro();
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(false);
    });

    test("o limite é por pessoa: outra pessoa pode reservar", () => {
      reservarQuatro();
      expect(reservar("est2", "2027-03-04", "ALMOCO").ok).toBe(true);
    });

    test("após cancelar uma, a pessoa pode fazer outra reserva", () => {
      const r1 = reservarQuatro();
      expect(sistema.cancelarReserva("est1", r1.id).ok).toBe(true);
      expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(true);
    });

    test("reserva cuja refeição começou a ser servida deixa de contar", () => {
      reservaDe(reservar("est1", "2027-03-01", "ALMOCO"));
      reservaDe(reservar("est1", "2027-03-02", "ALMOCO"));
      reservaDe(reservar("est1", "2027-03-02", "JANTAR"));
      reservaDe(reservar("est1", "2027-03-03", "ALMOCO"));
      expect(reservar("est1", "2027-03-01", "JANTAR").ok).toBe(false);

      agora = d("2027-03-01 11:00"); // almoço de hoje começa a ser servido
      expect(reservar("est1", "2027-03-01", "JANTAR").ok).toBe(true);
    });
  });

  describe("HU-08: cancelamento", () => {
    test("quem reservou cancela o almoço às 9h00", () => {
      const reserva = reservaDe(reservar("est1", "2027-03-01", "ALMOCO"));
      agora = d("2027-03-01 09:00");
      const r = sistema.cancelarReserva("est1", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("quem reservou não cancela o almoço às 9h01", () => {
      const reserva = reservaDe(reservar("est1", "2027-03-01", "ALMOCO"));
      agora = d("2027-03-01 09:01");
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(false);
    });

    test("quem reservou cancela o jantar às 15h00, mas não às 15h01", () => {
      const reserva1 = reservaDe(reservar("est1", "2027-03-01", "JANTAR"));
      const reserva2 = reservaDe(reservar("est2", "2027-03-01", "JANTAR"));
      agora = d("2027-03-01 15:00");
      expect(sistema.cancelarReserva("est1", reserva1.id).ok).toBe(true);
      agora = d("2027-03-01 15:01");
      expect(sistema.cancelarReserva("est2", reserva2.id).ok).toBe(false);
    });

    test("ninguém cancela a reserva de outra pessoa", () => {
      const reserva = reservaDe(reservar("est1", "2027-03-02", "ALMOCO"));
      expect(sistema.cancelarReserva("est2", reserva.id).ok).toBe(false);
      expect(sistema.cancelarReserva("srv1", reserva.id).ok).toBe(false);
    });

    test("administração cancela reserva cuja refeição já começou a ser servida", () => {
      const reserva = reservaDe(reservar("est1", "2027-03-01", "ALMOCO"));
      agora = d("2027-03-01 11:30");
      const r = sistema.cancelarReserva("adm", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("cancelamento de reserva inexistente é recusado", () => {
      expect(sistema.cancelarReserva("est1", "nao-existe").ok).toBe(false);
    });
  });

  describe("HU-09: confirmação por e-mail", () => {
    test("reserva aceita envia confirmação ao e-mail de quem reservou", () => {
      expect(reservar("est1", "2027-03-02", "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("lucas@alu.ufc.br", expect.any(String));
    });

    test("reserva recusada não envia aviso", () => {
      expect(reservar("adm", "2027-03-02", "ALMOCO").ok).toBe(false);
      expect(reservar("srv1", "2027-03-02", "JANTAR").ok).toBe(false);
      expect(reservar("est1", "2027-03-07", "ALMOCO").ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento não envia aviso", () => {
      const reserva = reservaDe(reservar("est1", "2027-03-02", "ALMOCO"));
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("est1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: resumo para a cozinha", () => {
    test("informa quantos pratos tradicionais e vegetarianos estão reservados", () => {
      reservar("est1", "2027-03-02", "ALMOCO", "TRADICIONAL");
      reservar("est2", "2027-03-02", "ALMOCO", "VEGETARIANO");
      reservar("est3", "2027-03-02", "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 2,
      });
    });

    test("reservas canceladas não entram na contagem", () => {
      reservar("est1", "2027-03-02", "ALMOCO", "TRADICIONAL");
      const reserva = reservaDe(reservar("est2", "2027-03-02", "ALMOCO", "VEGETARIANO"));
      reservar("est3", "2027-03-02", "ALMOCO", "VEGETARIANO");
      expect(sistema.cancelarReserva("est2", reserva.id).ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 1,
      });
    });

    test("reservas de outra refeição ou de outro dia não entram na contagem", () => {
      reservar("est1", "2027-03-02", "JANTAR", "VEGETARIANO");
      reservar("est2", "2027-03-03", "ALMOCO", "TRADICIONAL");
      reservar("est3", "2027-03-02", "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("refeição sem reservas tem contagem zero", () => {
      expect(sistema.resumoDaRefeicao(dia("2027-03-04"), "JANTAR")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });
  });
});
```
