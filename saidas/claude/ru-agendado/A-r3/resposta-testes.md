```typescript
// arquivo: testes/sistema-ru-agendado.test.ts
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario, Resultado, Reserva } from "../src/tipos";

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

// Extrai o valor de um resultado de sucesso (falha o teste se não for sucesso).
function valor<T>(r: Resultado<T>): T {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("esperava sucesso");
  return r.valor;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  // -------------------------------------------------------------------------
  describe("HU01: Reservar refeição (estudante)", () => {
    test("estudante reserva almoço tradicional em dia útil dentro do prazo", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const reserva = valor(r);
      expect(reserva.usuarioId).toBe("est1");
      expect(reserva.refeicao).toBe("ALMOCO");
      expect(reserva.prato).toBe("TRADICIONAL");
      expect(reserva.status).toBe("ATIVA");
    });

    test("estudante reserva almoço vegetariano", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(valor(r).prato).toBe("VEGETARIANO");
    });

    test("estudante reserva almoço de sábado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("estudante reserva jantar de segunda a sexta", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-05"), "JANTAR", "VEGETARIANO").ok).toBe(true);
    });

    test("estudante reserva o almoço do próprio dia antes das 9h", () => {
      agora = d("2027-03-01 08:30");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("domingo não tem almoço", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("domingo não tem jantar", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("sábado não tem jantar", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente não consegue reservar", () => {
      const r = sistema.reservarRefeicao("ninguem", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("o horário informado na data é ignorado: só o dia importa", () => {
      const r = sistema.reservarRefeicao("est1", d("2027-03-02 14:30"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO").tradicional).toBe(1);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02: Reservar refeição (servidor)", () => {
    test("servidor reserva almoço de segunda a sexta", () => {
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });

    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03: Prazo de reserva", () => {
    test("às 9h01 não é mais possível reservar o almoço do dia", () => {
      agora = d("2027-03-02 09:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("às 9h01 ainda é possível reservar o jantar do dia", () => {
      agora = d("2027-03-02 09:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("às 14h59 ainda é possível reservar o jantar do dia", () => {
      agora = d("2027-03-02 14:59");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("às 15h01 não é mais possível reservar o jantar do dia", () => {
      agora = d("2027-03-02 15:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("não é possível reservar refeição de um dia que já passou", () => {
      agora = d("2027-03-03 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("na segunda é possível reservar para a segunda seguinte", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("na segunda não é possível reservar para a terça da semana seguinte", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04: Uma reserva por refeição", () => {
    test("não pode reservar dois almoços no mesmo dia", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("não pode reservar o mesmo almoço de novo com outro prato", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(false);
    });

    test("com o almoço reservado, pode reservar o jantar do mesmo dia", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("usuários diferentes podem reservar a mesma refeição", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05: Limite de vagas", () => {
    test("recusa reserva de almoço quando as vagas se esgotam", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      valor(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva de jantar quando as vagas se esgotam", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("as vagas valem por dia: outro dia continua com vagas", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est3", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("as vagas valem por refeição: jantar esgotado não afeta o almoço", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      const r = sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("cancelamento devolve a vaga", () => {
      const r1 = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      valor(sistema.cancelarReserva("est1", r1.id));
      const r = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06: Limite de 4 reservas futuras", () => {
    function fazerQuatroReservas() {
      return [
        valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL")),
        valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL")),
        valor(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL")),
        valor(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL")),
      ];
    }

    test("usuário pode ter 4 reservas futuras", () => {
      expect(fazerQuatroReservas()).toHaveLength(4);
    });

    test("com 4 reservas futuras, a 5ª é recusada", () => {
      fazerQuatroReservas();
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("o limite é por usuário: outro usuário pode reservar", () => {
      fazerQuatroReservas();
      const r = sistema.reservarRefeicao("est2", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("depois que uma das refeições começa a ser servida, pode fazer nova reserva", () => {
      fazerQuatroReservas();
      agora = d("2027-03-02 16:00"); // o almoço de terça já foi servido
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("depois de cancelar uma das reservas, pode fazer nova reserva", () => {
      const reservas = fazerQuatroReservas();
      valor(sistema.cancelarReserva("est1", reservas[3].id));
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07: Cancelar a própria reserva", () => {
    test("usuário cancela o próprio almoço antes das 9h do dia", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      agora = d("2027-03-02 08:30");
      const r = sistema.cancelarReserva("est1", reserva.id);
      expect(valor(r).status).toBe("CANCELADA");
    });

    test("usuário não pode cancelar o almoço depois das 9h do dia", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      agora = d("2027-03-02 09:01");
      const r = sistema.cancelarReserva("est1", reserva.id);
      expect(r.ok).toBe(false);
    });

    test("usuário cancela o próprio jantar antes das 15h do dia", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      agora = d("2027-03-02 14:00");
      const r = sistema.cancelarReserva("est1", reserva.id);
      expect(r.ok).toBe(true);
    });

    test("usuário não pode cancelar o jantar depois das 15h do dia", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      agora = d("2027-03-02 15:01");
      const r = sistema.cancelarReserva("est1", reserva.id);
      expect(r.ok).toBe(false);
    });

    test("servidor cancela a própria reserva dentro do prazo", () => {
      const reserva = valor(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.cancelarReserva("srv1", reserva.id).ok).toBe(true);
    });

    test("usuário não pode cancelar a reserva de outra pessoa", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      const r = sistema.cancelarReserva("est2", reserva.id);
      expect(r.ok).toBe(false);
    });

    test("não é possível cancelar uma reserva inexistente", () => {
      const r = sistema.cancelarReserva("est1", "reserva-que-nao-existe");
      expect(r.ok).toBe(false);
    });

    test("não é possível cancelar uma reserva já cancelada", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      valor(sistema.cancelarReserva("est1", reserva.id));
      const r = sistema.cancelarReserva("est1", reserva.id);
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08: Cancelamento pela administração", () => {
    test("administração cancela reserva de jantar mesmo depois das 15h", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      agora = d("2027-03-02 16:30");
      const r = sistema.cancelarReserva("adm", reserva.id);
      expect(valor(r).status).toBe("CANCELADA");
    });

    test("administração cancela reserva de almoço mesmo depois das 9h", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      agora = d("2027-03-02 11:00");
      const r = sistema.cancelarReserva("adm", reserva.id);
      expect(r.ok).toBe(true);
    });

    test("reservas canceladas pela administração saem do quantitativo", () => {
      const r1 = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      const r2 = valor(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      agora = d("2027-03-02 10:00");
      valor(sistema.cancelarReserva("adm", r1.id));
      valor(sistema.cancelarReserva("adm", r2.id));
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 0 });
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09: Confirmação por e-mail", () => {
    test("envia confirmação ao e-mail do usuário quando a reserva é registrada", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
    });

    test("envia confirmação para o servidor também", () => {
      valor(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(notificador.notificar).toHaveBeenCalledWith("marcos@ufc.br", expect.any(String));
    });

    test("envia uma confirmação para cada reserva feita", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO"));
      const paraLucas = notificador.notificar.mock.calls.filter((c) => c[0] === "lucas@alu.ufc.br");
      const paraBia = notificador.notificar.mock.calls.filter((c) => c[0] === "bia@alu.ufc.br");
      expect(paraLucas).toHaveLength(2);
      expect(paraBia).toHaveLength(1);
    });

    test("não envia confirmação quando a reserva é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU11: Quantitativo para a cozinha", () => {
    test("refeição sem reservas tem quantitativo zerado", () => {
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 0 });
    });

    test("mostra o total de pratos tradicionais e vegetarianos de uma refeição", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      valor(sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 2, vegetariano: 1 });
    });

    test("separa as contagens por refeição e por dia", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO"));
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "JANTAR")).toEqual({ tradicional: 0, vegetariano: 1 });
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("reservas canceladas não entram no quantitativo", () => {
      const reserva = valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      valor(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"));
      valor(sistema.cancelarReserva("est1", reserva.id));
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("reservas recusadas não entram no quantitativo", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(false);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
    });

    test("o horário da data consultada é ignorado", () => {
      valor(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL"));
      expect(sistema.resumoDaRefeicao(d("2027-03-02 18:45"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
    });
  });
});
```
