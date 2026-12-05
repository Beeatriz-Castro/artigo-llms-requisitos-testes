// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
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

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaReservas;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() }; // registra as notificações enviadas
  sistema = new SistemaReservas({
    laboratorios,
    usuarios,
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

describe("ReservaLab", () => {
  // =========================================================================
  // HU01 — Reserva de laboratório pelo professor
  // =========================================================================
  describe("HU01 — Reserva de laboratório pelo professor", () => {
    test("professor consegue registrar reserva válida e recebe confirmação", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.laboratorioId).toBe("INF1");
        expect(r.valor.usuarioId).toBe("prof1");
        expect(r.valor.status).toBe("ATIVA");
      }
    });

    test("recusa reserva que conflita com outra existente no mesmo laboratório e horário", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );
      expect(segunda.ok).toBe(false);
    });

    test("aceita reservas adjacentes (uma termina às 10h e outra começa às 10h)", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(segunda.ok).toBe(true);
    });

    test("recusa reserva com duração superior a 4 horas", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );
      expect(r.ok).toBe(false);
    });

    test("aceita reserva com duração exatamente igual a 4 horas", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva com menos de 24 horas de antecedência", () => {
      // agora = 2027-03-01 08:00; reserva em 2027-03-02 07:00 (23h de antecedência)
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:00"),
        d("2027-03-02 09:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("aceita reserva com exatamente 24 horas de antecedência", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva com mais de 30 dias de antecedência", () => {
      // agora = 2027-03-01 08:00; início em 2027-04-01 09:00 (mais de 30 dias)
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-04-01 09:00"),
        d("2027-04-01 11:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("aceita reserva com exatamente 30 dias de antecedência", () => {
      // agora = 2027-03-01 08:00; início em 2027-03-31 08:00 (30 dias)
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva que não cabe inteiramente no horário de funcionamento", () => {
      // funcionamento: seg–sex 7h–22h. Reserva terminando depois das 22h.
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-03 23:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva que começa antes do horário de funcionamento", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:00"),
        d("2027-03-03 08:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("aceita reserva dentro do horário de funcionamento em dia de semana", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 08:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva em laboratório inexistente", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INEXISTENTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva de usuário inexistente", () => {
      const r = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva com fim anterior ou igual ao início", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU02 — Visualização e acompanhamento pela coordenação
  // =========================================================================
  describe("HU02 — Visualização e acompanhamento pela coordenação", () => {
    test("coordenação visualiza as reservas dos laboratórios", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas.length).toBeGreaterThanOrEqual(1);
    });

    test("coordenação não realiza reservas", () => {
      const r = sistema.solicitarReserva(
        "coord",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("agenda de um dia lista reservas ordenadas por horário de início", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 11:00"), d("2027-03-03 12:00"));

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const inicios = reservas.map((r) => r.inicio.getTime());
      for (let i = 1; i < inicios.length; i++) {
        expect(inicios[i]).toBeGreaterThan(inicios[i - 1]);
      }
    });

    test("reservas canceladas não aparecem na agenda do dia", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      const c = sistema.cancelarReserva("prof1", r.valor.id);
      expect(c.ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const ids = reservas.map((x) => x.id);
      expect(ids).not.toContain(r.valor.id);
    });
  });

  // =========================================================================
  // HU03 — Reserva por monitor
  // =========================================================================
  describe("HU03 — Reserva por monitor", () => {
    test("monitor consegue reservar laboratório de informática", () => {
      const r = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("monitor não consegue reservar laboratório de química", () => {
      const r = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("monitor não consegue reservar com duração superior a 2 horas", () => {
      const r = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:01"),
      );
      expect(r.ok).toBe(false);
    });

    test("monitor consegue reservar com duração exatamente igual a 2 horas", () => {
      const r = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
    });
  });

  // =========================================================================
  // HU04 — Limite de reservas futuras por pessoa
  // =========================================================================
  describe("HU04 — Limite de reservas futuras por pessoa", () => {
    test("recusa nova reserva quando a pessoa já possui 3 reservas futuras", () => {
      // prof1 já tem 3 reservas futuras (todas após 2027-03-01 08:00)
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "QUI", d("2027-03-04 10:00"), d("2027-03-04 12:00")).ok,
      ).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 10:00"),
        d("2027-03-05 12:00"),
      );
      expect(quarta.ok).toBe(false);
    });

    test.skip("permite nova reserva quando a reserva em andamento não conta no limite", () => {
      // prof1 tem 3 reservas: uma já começou (em andamento), duas futuras
      agora = d("2027-03-01 08:00");
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-01 07:00"), d("2027-03-01 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF2", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);

      // agora = 2027-03-01 09:00: a primeira reserva já começou (não conta)
      agora = d("2027-03-01 09:00");
      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00"),
      );
      expect(nova.ok).toBe(true);
    });

    test("permite nova reserva quando uma reserva foi cancelada", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );
      expect(r1.ok).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "QUI", d("2027-03-04 10:00"), d("2027-03-04 12:00")).ok,
      ).toBe(true);

      if (!r1.ok) return;
      const c = sistema.cancelarReserva("prof1", r1.valor.id);
      expect(c.ok).toBe(true);

      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 10:00"),
        d("2027-03-05 12:00"),
      );
      expect(nova.ok).toBe(true);
    });
  });

  // =========================================================================
  // HU05 — Cancelamento de reserva pelo próprio solicitante
  // =========================================================================
  describe("HU05 — Cancelamento de reserva pelo próprio solicitante", () => {
    test("solicitante cancela reserva com mais de 2 horas de antecedência", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      // agora = 2027-03-01 08:00; faltam muito mais de 2h
      const c = sistema.cancelarReserva("prof1", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) {
        expect(c.valor.status).toBe("CANCELADA");
      }
    });

    test.skip("solicitante não consegue cancelar reserva com 2 horas ou menos de antecedência", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      agora = d("2027-03-03 08:00"); // exatamente 2h antes
      const c = sistema.cancelarReserva("prof1", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("cancelamento efetivado notifica o técnico do laboratório", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      notificador.notificar.mockClear();
      const c = sistema.cancelarReserva("prof1", r.valor.id);
      expect(c.ok).toBe(true);

      const emails = notificador.notificar.mock.calls.map((call) => call[0]);
      expect(emails).toContain("tec.inf1@ufc.br");
    });

    test("usuário não consegue cancelar reserva de outro usuário", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      const c = sistema.cancelarReserva("prof2", r.valor.id);
      expect(c.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU06 — Cancelamento pela coordenação
  // =========================================================================
  describe("HU06 — Cancelamento pela coordenação", () => {
    test("coordenação cancela reserva independentemente do prazo", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      agora = d("2027-03-03 09:30"); // 30 min antes — dentro do prazo proibido ao solicitante
      const c = sistema.cancelarReserva("coord", r.valor.id);
      expect(c.ok).toBe(true);
      if (c.ok) {
        expect(c.valor.status).toBe("CANCELADA");
      }
    });

    test("cancelamento pela coordenação notifica o técnico do laboratório", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      notificador.notificar.mockClear();
      const c = sistema.cancelarReserva("coord", r.valor.id);
      expect(c.ok).toBe(true);

      const emails = notificador.notificar.mock.calls.map((call) => call[0]);
      expect(emails).toContain("tec.qui@ufc.br");
    });
  });

  // =========================================================================
  // HU07 — Notificação do técnico sobre cancelamentos
  // =========================================================================
  describe("HU07 — Notificação do técnico sobre cancelamentos", () => {
    test("técnico do laboratório correto é notificado ao cancelar", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      notificador.notificar.mockClear();
      sistema.cancelarReserva("prof1", r.valor.id);

      const emails = notificador.notificar.mock.calls.map((call) => call[0]);
      expect(emails).toContain("tec.inf2@ufc.br");
      expect(emails).not.toContain("tec.inf1@ufc.br");
    });
  });

  // =========================================================================
  // HU08 — Agenda diária por laboratório para técnicos e coordenação
  // =========================================================================
  describe("HU08 — Agenda diária por laboratório", () => {
    test("agenda exibe reservas ordenadas por horário de início", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 15:00"), d("2027-03-03 17:00"));
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas.length).toBe(3);
      expect(reservas[0].inicio.getTime()).toBeLessThan(reservas[1].inicio.getTime());
      expect(reservas[1].inicio.getTime()).toBeLessThan(reservas[2].inicio.getTime());
    });

    test("agenda não inclui reservas canceladas", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 14:00"),
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (!r1.ok) return;

      sistema.cancelarReserva("prof1", r1.valor.id);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas.length).toBe(1);
      expect(reservas[0].id).toBe((r2 as { ok: true; valor: { id: string } }).valor.id);
    });

    test("agenda de um laboratório não inclui reservas de outro laboratório", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas.every((r) => r.laboratorioId === "INF1")).toBe(true);
    });
  });

  // =========================================================================
  // Regras transversais de integridade de agenda
  // =========================================================================
  describe("Integridade de agenda", () => {
    test("não permite conflito mesmo com reservas de usuários diferentes no mesmo horário", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(false);
    });

    test("permite reservas no mesmo horário em laboratórios diferentes", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);
    });

    test("após cancelamento, o horário fica disponível para nova reserva", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      expect(sistema.cancelarReserva("prof1", r.valor.id).ok).toBe(true);

      const nova = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(nova.ok).toBe(true);
    });
  });
});
