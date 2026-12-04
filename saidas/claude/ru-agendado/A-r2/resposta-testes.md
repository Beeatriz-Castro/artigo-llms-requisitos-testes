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
// Calendário de referência (março de 2027):
// 01 seg | 02 ter | 03 qua | 04 qui | 05 sex | 06 sáb | 07 dom | 08 seg | 09 ter
// ---------------------------------------------------------------------------

describe("RU Agendado", () => {
  // -------------------------------------------------------------------------
  describe("HU01 – Reservar refeição", () => {
    test("estudante reserva almoço em dia útil com vagas e a reserva é registrada como ATIVA", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.usuarioId).toBe("est1");
        expect(r.valor.refeicao).toBe("ALMOCO");
        expect(r.valor.prato).toBe("TRADICIONAL");
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.data.getFullYear()).toBe(2027);
        expect(r.valor.data.getMonth()).toBe(2);
        expect(r.valor.data.getDate()).toBe(2);
      }
    });

    test("reservas diferentes recebem ids diferentes", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (r1.ok && r2.ok) {
        expect(r1.valor.id).not.toBe(r2.valor.id);
      }
    });

    test("o horário informado em 'data' é ignorado (só o dia importa)", () => {
      const r = sistema.reservarRefeicao("est1", d("2027-03-02 18:45"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.data.getDate()).toBe(2);
      }
    });

    test("estudante não consegue reservar almoço no domingo", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("estudante não consegue reservar jantar no domingo", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-07"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("estudante não consegue reservar jantar no sábado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente não consegue reservar", () => {
      const r = sistema.reservarRefeicao("ninguem", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("administração não reserva refeições (só estudante ou servidor)", () => {
      const r = sistema.reservarRefeicao("adm", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("não é possível reservar para um dia que já passou", () => {
      agora = d("2027-03-03 08:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02 – Regras por perfil", () => {
    test("servidor não pode reservar jantar", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor não pode reservar almoço de sábado", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("servidor pode reservar almoço de segunda a sexta", () => {
      const r = sistema.reservarRefeicao("srv1", dia("2027-03-05"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });

    test("estudante pode reservar almoço de sábado", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-06"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("estudante pode reservar jantar de sexta", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-05"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("estudante pode reservar jantar de segunda", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03 – Prazos de reserva", () => {
    test("antes das 9h é possível reservar o almoço do mesmo dia", () => {
      agora = d("2027-03-01 08:30");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("depois das 9h não é possível reservar o almoço do mesmo dia", () => {
      agora = d("2027-03-01 09:30");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("depois das 9h ainda é possível reservar o almoço do dia seguinte", () => {
      agora = d("2027-03-01 09:30");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("antes das 15h é possível reservar o jantar do mesmo dia", () => {
      agora = d("2027-03-01 14:00");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("depois das 15h não é possível reservar o jantar do mesmo dia", () => {
      agora = d("2027-03-01 15:30");
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("na segunda é possível reservar para dias da mesma semana", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-05"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("na segunda não é possível reservar para depois da segunda seguinte", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-09"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("não é possível reservar com muita antecedência", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-17"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04 – Uma reserva por refeição", () => {
    test("não é possível reservar dois almoços no mesmo dia", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(false);
    });

    test("não é possível reservar outro almoço no mesmo dia mesmo trocando o prato", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(false);
    });

    test("quem tem almoço reservado pode reservar o jantar do mesmo dia", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });

    test("a reserva duplicada recusada não altera o quantitativo", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });

    test("depois de cancelar o almoço, é possível reservar o almoço do mesmo dia de novo", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      const r2 = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r2.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05 – Limite de vagas", () => {
    test("aceita reservas de almoço até o limite de vagas configurado", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO").ok).toBe(true);
    });

    test("recusa reserva de almoço quando as vagas acabaram", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      const r = sistema.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("recusa reserva de jantar quando as vagas acabaram (limite próprio do jantar)", () => {
      expect(sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "VEGETARIANO").ok).toBe(true);
      const r = sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("vagas esgotadas no almoço não afetam o jantar do mesmo dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r = sistema.reservarRefeicao("est4", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("vagas esgotadas em um dia não afetam outro dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      const r = sistema.reservarRefeicao("est4", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("o sistema usa o limite de vagas definido na configuração", () => {
      const sistemaMaior = new SistemaRU({
        usuarios,
        vagas: { ALMOCO: 4, JANTAR: 1 },
        notificador: notificador as Notificador,
        relogio: { agora: () => agora },
      });
      expect(sistemaMaior.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistemaMaior.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistemaMaior.reservarRefeicao("est3", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistemaMaior.reservarRefeicao("est4", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
      expect(sistemaMaior.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      expect(sistemaMaior.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(true);
      expect(sistemaMaior.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06 – Limite de reservas futuras", () => {
    const fazerQuatroReservas = () => {
      const ids: string[] = [];
      for (const data of ["2027-03-02", "2027-03-03", "2027-03-04", "2027-03-05"]) {
        const r = sistema.reservarRefeicao("est1", dia(data), "ALMOCO", "TRADICIONAL");
        expect(r.ok).toBe(true);
        if (r.ok) ids.push(r.valor.id);
      }
      return ids;
    };

    test("é possível ter até quatro reservas futuras", () => {
      fazerQuatroReservas();
    });

    test("com quatro reservas futuras, a quinta é recusada", () => {
      fazerQuatroReservas();
      const r = sistema.reservarRefeicao("est1", dia("2027-03-05"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
    });

    test("o limite é por pessoa: outro usuário ainda pode reservar", () => {
      fazerQuatroReservas();
      const r = sistema.reservarRefeicao("est2", dia("2027-03-05"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("depois de cancelar uma das quatro, é possível fazer nova reserva", () => {
      const ids = fazerQuatroReservas();
      expect(sistema.cancelarReserva("est1", ids[3]).ok).toBe(true);
      const r = sistema.reservarRefeicao("est1", dia("2027-03-05"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });

    test("depois que uma reserva já foi servida (passou), é possível fazer nova reserva", () => {
      fazerQuatroReservas();
      agora = d("2027-03-03 08:00"); // o almoço de 02/03 já passou
      const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07 – Cancelar reserva", () => {
    test("até as 9h, o usuário cancela o almoço do dia e a reserva fica CANCELADA", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 08:50");
      const c = sistema.cancelarReserva("est1", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) {
        expect(c.valor.id).toBe(r.valor.id);
        expect(c.valor.status).toBe("CANCELADA");
      }
    });

    test("ao cancelar, a vaga é liberada para outra pessoa", () => {
      const r1 = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est3", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(sistema.reservarRefeicao("est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(false);

      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarReserva("est1", r1.valor.id).ok).toBe(true);
      expect(sistema.reservarRefeicao("est4", dia("2027-03-01"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
    });

    test("depois das 9h, não é possível cancelar o almoço do dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 09:30");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("antes das 15h, é possível cancelar o jantar do dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 14:00");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
    });

    test("depois das 15h, não é possível cancelar o jantar do dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-01"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-01 15:30");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });

    test("é possível cancelar com antecedência uma reserva de outro dia", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-04"), "JANTAR", "VEGETARIANO");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 20:00");
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
    });

    test("um usuário não pode cancelar a reserva de outro", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est2", r.valor.id).ok).toBe(false);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });

    test("não é possível cancelar uma reserva inexistente", () => {
      expect(sistema.cancelarReserva("est1", "reserva-que-nao-existe").ok).toBe(false);
    });

    test("não é possível cancelar a mesma reserva duas vezes", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
      expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09 – Confirmação por e-mail", () => {
    test("ao registrar a reserva, o usuário recebe notificação no próprio e-mail", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
      expect(typeof notificador.notificar.mock.calls[0][1]).toBe("string");
      expect(notificador.notificar.mock.calls[0][1].length).toBeGreaterThan(0);
    });

    test("cada reserva registrada gera uma notificação para o seu dono", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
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

    test("reserva recusada por falta de vagas não gera e-mail para quem tentou", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      notificador.notificar.mockClear();
      const r = sistema.reservarRefeicao("est3", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(r.ok).toBe(false);
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).not.toContain("caio@alu.ufc.br");
    });
  });

  // -------------------------------------------------------------------------
  describe("HU11 – Quantitativo para a cozinha", () => {
    test("sem reservas, o quantitativo é zero", () => {
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("mostra o total de pratos por tipo em uma refeição", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("srv1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 2,
        vegetariano: 1,
      });
    });

    test("separa as contagens por refeição e por dia", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "JANTAR", "VEGETARIANO");
      sistema.reservarRefeicao("est2", dia("2027-03-03"), "ALMOCO", "VEGETARIANO");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "JANTAR")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
      expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({
        tradicional: 0,
        vegetariano: 1,
      });
    });

    test("reservas canceladas não entram no quantitativo", () => {
      const r = sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "VEGETARIANO");
      sistema.reservarRefeicao("est2", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      sistema.cancelarReserva("est1", r.valor.id);
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });

    test("reservas recusadas não entram no quantitativo", () => {
      sistema.reservarRefeicao("srv1", dia("2027-03-02"), "JANTAR", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(dia("2027-03-02"), "JANTAR")).toEqual({
        tradicional: 0,
        vegetariano: 0,
      });
    });

    test("o horário da data consultada é ignorado (só o dia importa)", () => {
      sistema.reservarRefeicao("est1", dia("2027-03-02"), "ALMOCO", "TRADICIONAL");
      expect(sistema.resumoDaRefeicao(d("2027-03-02 13:00"), "ALMOCO")).toEqual({
        tradicional: 1,
        vegetariano: 0,
      });
    });
  });
});
```
