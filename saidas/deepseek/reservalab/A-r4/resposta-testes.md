```typescript
// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação
// ---------------------------------------------------------------------------

const d = (texto: string) => new Date(texto.replace(" ", "T"));

const laboratorios: Laboratorio[] = [
  { id: "INF1", nome: "Informática 1", tipo: "INFORMATICA", emailTecnico: "tec.inf1@ufc.br" },
  { id: "INF2", nome: "Informática 2", tipo: "INFORMATICA", emailTecnico: "tec.inf2@ufc.br" },
  { id: "QUI", nome: "Química", tipo: "QUIMICA", emailTecnico: "tec.qui@ufc.br" },
];

const usuarios: Usuario[] = [
  { id: "prof1", nome: "Prof. Ana", perfil: "PROFESSOR" },
  { id: "prof2", nome: "Prof. Bruno", perfil: "PROFESSOR" },
  { id: "mon1", nome: "Carla (monitora)", perfil: "MONITOR" },
  { id: "coord", nome: "Profa. Helena", perfil: "COORDENACAO" },
];

let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaReservas;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() };
  sistema = new SistemaReservas({
    laboratorios,
    usuarios,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Cria uma reserva válida para o professor prof1 no INF1 (3 de março, 10h-12h). */
function criarReservaValida(): string {
  const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
  expect(r.ok).toBe(true);
  if (r.ok) return r.valor.id;
  throw new Error("reserva deveria ter sido criada");
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  // HU01 — Reserva de laboratório pelo professor
  describe("HU01 — Reserva pelo professor", () => {
    test("registra reserva com laboratório, data e horários válidos", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.laboratorioId).toBe("INF1");
        expect(r.valor.usuarioId).toBe("prof1");
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
        expect(r.valor.fim.getTime()).toBe(d("2027-03-03 12:00").getTime());
      }
    });

    test("recusa reserva com duração superior a 4 horas", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:01"));
      expect(r.ok).toBe(false);
    });

    test("aceita reserva com exatamente 4 horas de duração", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa reserva com menos de 24 horas de antecedência", () => {
      // agora = 01/03 08:00; reserva em 02/03 07:00 => 23h de antecedência
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:00"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita reserva com exatamente 24 horas de antecedência", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa reserva com mais de 30 dias de antecedência", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-04-01 10:00"), d("2027-04-01 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita reserva com exatamente 30 dias de antecedência", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 10:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa reserva que não cabe inteiramente no horário de funcionamento", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 06:00"), d("2027-03-03 08:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa reserva com sobreposição de horário no mesmo laboratório", () => {
      criarReservaValida(); // INF1 03/03 10h-12h
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(false);
    });

    test("permite horários adjacentes (término = início)", () => {
      criarReservaValida(); // INF1 03/03 10h-12h
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 14:00"));
      expect(r.ok).toBe(true);
    });

    test("permite reservas no mesmo horário em laboratórios diferentes", () => {
      criarReservaValida(); // INF1 03/03 10h-12h
      const r = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU02 — Reserva por monitor
  describe("HU02 — Reserva pelo monitor", () => {
    test("monitor não pode reservar laboratório que não seja de informática", () => {
      const r = sistema.solicitarReserva("mon1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar por mais de 2 horas", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:01"));
      expect(r.ok).toBe(false);
    });

    test("monitor pode reservar laboratório de informática por até 2 horas", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor respeita as demais regras (antecedência mínima)", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-02 07:00"), d("2027-03-02 08:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU03 — Limite de reservas futuras por pessoa
  describe("HU03 — Limite de 3 reservas futuras", () => {
    test("recusa a quarta reserva futura da mesma pessoa", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00")).ok).toBe(true);
      const quarta = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 09:00"));
      expect(quarta.ok).toBe(false);
    });

    test("cancelar uma reserva libera vaga no limite", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00")).ok).toBe(true);
      const terceira = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));
      expect(terceira.ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 09:00")).ok).toBe(false);

      if (terceira.ok) {
        expect(sistema.cancelarReserva("prof1", terceira.valor.id).ok).toBe(true);
      }
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 09:00")).ok).toBe(true);
    });

    test("reserva já iniciada não conta para o limite", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00")).ok).toBe(true);

      // avança o tempo para depois do início da primeira reserva
      agora = d("2027-03-03 10:00");
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 09:00")).ok).toBe(true);
    });
  });

  // HU04 — Cancelamento pelo próprio solicitante
  describe("HU04 — Cancelamento pelo solicitante", () => {
    test("permite cancelar com mais de 2 horas de antecedência", () => {
      const id = criarReservaValida(); // 03/03 10h, agora 01/03 08h
      const r = sistema.cancelarReserva("prof1", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("impede cancelar com 2 horas ou menos de antecedência", () => {
      const id = criarReservaValida(); // 03/03 10h
      agora = d("2027-03-03 08:00"); // exatamente 2h antes
      const r = sistema.cancelarReserva("prof1", id);
      expect(r.ok).toBe(false);
    });

    test("impede cancelar com menos de 2 horas de antecedência", () => {
      const id = criarReservaValida(); // 03/03 10h
      agora = d("2027-03-03 09:00");
      const r = sistema.cancelarReserva("prof1", id);
      expect(r.ok).toBe(false);
    });

    test("notifica o técnico do laboratório ao cancelar", () => {
      const id = criarReservaValida();
      sistema.cancelarReserva("prof1", id);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("não permite que outro usuário cancele a reserva", () => {
      const id = criarReservaValida();
      const r = sistema.cancelarReserva("prof2", id);
      expect(r.ok).toBe(false);
    });
  });

  // HU05 — Cancelamento pela coordenação
  describe("HU05 — Cancelamento pela coordenação", () => {
    test("coordenação cancela reserva independentemente do prazo", () => {
      const id = criarReservaValida(); // 03/03 10h
      agora = d("2027-03-03 09:30"); // menos de 2h antes
      const r = sistema.cancelarReserva("coord", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("cancelamento pela coordenação notifica o técnico do laboratório", () => {
      const id = criarReservaValida();
      sistema.cancelarReserva("coord", id);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });
  });

  // HU06 — Visualização da agenda diária por laboratório
  describe("HU06 — Agenda diária por laboratório", () => {
    test("lista as reservas do laboratório no dia ordenadas por início", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      const r2 = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r3 = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.inicio.getTime())).toEqual([
        d("2027-03-03 08:00").getTime(),
        d("2027-03-03 10:00").getTime(),
        d("2027-03-03 14:00").getTime(),
      ]);
    });

    test("não lista reservas canceladas", () => {
      const id = criarReservaValida(); // INF1 03/03 10h-12h
      const outra = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      expect(outra.ok).toBe(true);
      sistema.cancelarReserva("prof1", id);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
    });

    test("não inclui reservas de outros dias nem de outros laboratórios", () => {
      criarReservaValida(); // INF1 03/03
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].laboratorioId).toBe("INF1");
    });
  });

  // HU07 — Acompanhamento pela coordenação
  describe("HU07 — Acompanhamento pela coordenação", () => {
    test("coordenação consulta as reservas dos laboratórios", () => {
      criarReservaValida();
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.length).toBeGreaterThan(0);
    });

    test("coordenação não pode criar reserva", () => {
      const r = sistema.solicitarReserva("coord", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });
  });
});
```
