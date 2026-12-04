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
// Calendário usado nos testes (março de 2027):
// seg 01 | ter 02 | qua 03 | qui 04 | sex 05 | sáb 06 | dom 07 | seg 08 | ter 09
// ---------------------------------------------------------------------------

const mesmoDia = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

describe("RU Agendado", () => {
  // -------------------------------------------------------------------------
  describe("HU01: Reservar refeição", () => {
    test("reserva de almoço vegetariano em dia de funcionamento é registrada com dia, refeição e prato", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.usuarioId).toBe("est1");
        expect(mesmoDia(r.valor.data, dia("2027-03-02"))).toBe(true);
        expect(r.valor.refeicao).toBe("ALMOCO");
        expect(r.valor.prato).toBe("VEGETARIANO");
        expect(r.valor.status).toBe("ATIVA");
      }
    });

    test("reserva de almoço tradicional é aceita", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.prato).toBe("TRADICIONAL");
    });

    test("cada reserva recebe um id diferente", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (r1.ok && r2.ok) expect(r1.valor.id).not.toBe(r2.valor.id);
    });

    test("o horário informado em data é ignorado: só o dia importa", () => {
      const r1 = sistema.reservarRefeicao("est1", d("2027-03-02 18:30"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (r1.ok) expect(mesmoDia(r1.valor.data, dia("2027-03-02"))).toBe(true);
      // o mesmo almoço, informado só pelo dia, é duplicado
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(false);
    });

    test("domingo: reserva de almoço é recusada (RU fechado)", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("domingo: reserva de jantar é recusada (RU fechado)", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("sábado: reserva de jantar é recusada (só há almoço)", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("sábado: estudante pode reservar o almoço", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });

    test("usuário inexistente não consegue reservar", () => {
      const r = sistema.reservarRefeicao("ninguem", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("perfil da administração não reserva refeição (reserva é para estudante ou servidor)", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("reserva para um dia que já passou é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-02-26"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02: Respeitar o prazo de reserva", () => {
    test("às 8h59 do dia, a reserva do almoço desse dia é aceita", () => {
      agora = d("2027-03-01 08:59");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("às 9h01 do dia, a reserva do almoço desse dia é recusada", () => {
      agora = d("2027-03-01 09:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("às 9h01 do dia, o almoço do dia seguinte ainda pode ser reservado", () => {
      agora = d("2027-03-01 09:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("às 14h59, estudante reserva o jantar do dia", () => {
      agora = d("2027-03-01 14:59");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("às 15h01, a reserva do jantar do dia é recusada", () => {
      agora = d("2027-03-01 15:01");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("depois das 9h, o jantar do mesmo dia ainda pode ser reservado", () => {
      agora = d("2027-03-01 12:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03: Limitar a antecedência a 7 dias", () => {
    test("na segunda-feira, reservar para a segunda-feira seguinte é aceito", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-08"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("na segunda-feira, reservar para a terça-feira da semana seguinte é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("com o passar do tempo, a terça-feira seguinte passa a ser permitida", () => {
      agora = d("2027-03-02 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04: Restringir as refeições de servidores", () => {
    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor reserva o almoço de uma quarta-feira dentro do prazo e com vaga", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });

    test("servidor reserva o almoço de uma sexta-feira", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05: Impedir reserva duplicada", () => {
    test("segunda reserva para o mesmo almoço é recusada", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("segunda reserva para o mesmo almoço com outro prato também é recusada", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(false);
    });

    test("estudante com almoço reservado pode reservar o jantar do mesmo dia", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });

    test("pessoas diferentes podem reservar a mesma refeição", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("depois de cancelar, o usuário pode reservar de novo a mesma refeição", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06: Controlar vagas por refeição", () => {
    test("o almoço aceita no máximo o número de vagas definido (3)", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("o jantar aceita no máximo o número de vagas definido (2)", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });

    test("vagas são contadas por refeição e por dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      // almoço do dia 2 lotado, mas o jantar do dia 2 e o almoço do dia 3 têm vagas
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("vaga liberada por cancelamento pode ser ocupada por outro usuário", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07: Limitar as reservas futuras a 4", () => {
    const fazerQuatro = () => {
      const ids: string[] = [];
      for (const [data, refeicao] of [
        ["2027-03-02", "ALMOCO"],
        ["2027-03-02", "JANTAR"],
        ["2027-03-03", "ALMOCO"],
        ["2027-03-03", "JANTAR"],
      ] as const) {
        const r = sistema.reservarRefeicao("est1", dia(data), refeicao, "TRADICIONAL");
        expect(r.ok).toBe(true);
        if (r.ok) ids.push(r.valor.id);
      }
      return ids;
    };

    test("com 4 reservas futuras, a 5ª é recusada", () => {
      fazerQuatro();
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(false);
    });

    test("o limite é por pessoa: outro usuário continua podendo reservar", () => {
      fazerQuatro();
      expect(sistema.reservarRefeicao("est2", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("com 4 reservas futuras, cancelar uma permite nova reserva", () => {
      const ids = fazerQuatro();
      expect(sistema.cancelarReserva("est1", ids[3]).ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("quando o almoço de hoje começa a ser servido (11h), ele deixa de contar como reserva futura", () => {
      agora = d("2027-03-01 08:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);

      agora = d("2027-03-01 10:59");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(false);

      agora = d("2027-03-01 11:00");
      expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08: Cancelar minha reserva", () => {
    test("às 8h59, cancelar a reserva de almoço do dia é aceito e a vaga volta a ficar disponível", () => {
      agora = d("2027-03-01 07:00");
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      agora = d("2027-03-01 08:59");
      const c = sistema.cancelarReserva("est1", r1.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
      expect(sistema.reservarRefeicao("est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("às 9h01, cancelar a reserva de almoço do dia é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 09:01");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("às 14h59, cancelar a reserva de jantar do dia é aceito", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 14:59");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
    });

    test("às 15h01, cancelar a reserva de jantar do dia é recusado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 15:01");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("cancelar reserva de um dia futuro é aceito", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 16:00");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
    });

    test("um usuário não pode cancelar a reserva de outro", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est2", r.valor.id).ok).toBe(false);
    });

    test("cancelar reserva inexistente é recusado", () => {
      expect(sistema.cancelarReserva("est1", "reserva-que-nao-existe").ok).toBe(false);
    });

    test("cancelar duas vezes a mesma reserva: a segunda é recusada", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU10: Receber confirmação por e-mail", () => {
    test("uma reserva concluída gera um e-mail para o usuário", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
      expect(typeof notificador.notificar.mock.calls[0][1]).toBe("string");
    });

    test("cada reserva concluída gera seu próprio e-mail, para o usuário certo", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("srv1", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(notificador.notificar).toHaveBeenCalledTimes(2);
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("lucas@alu.ufc.br");
      expect(emails).toContain("marcos@ufc.br");
    });

    test("reserva recusada não gera e-mail de confirmação", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU13: Ver a quantidade de pratos por refeição", () => {
    test("sem reservas, o resumo é zero", () => {
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("depois do prazo das 9h, o resumo do almoço de hoje mostra os totais por prato", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("srv1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      agora = d("2027-03-01 09:30");
      expect(sistema.resumoDaRefeicao(dia("2027-03-01"), "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("o resumo separa refeições e dias", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est3", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "JANTAR")).toEqual({ tradicional: 0, vegetariano: 1 });
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("reservas canceladas não entram no resumo", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      sistema.cancelarReserva("est1", r.valor.id);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
    });

    test("reservas recusadas não entram no resumo", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO"); // duplicada
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
    });

    test("o horário informado na consulta é ignorado: só o dia importa", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(d("2027-03-02 13:45"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });
  });
});
```
