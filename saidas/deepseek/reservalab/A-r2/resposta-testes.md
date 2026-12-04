```typescript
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
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  // HU01 — Reserva de laboratório pelo professor
  describe("HU01 — Reserva de laboratório pelo professor", () => {
    test("professor registra reserva válida (duração <= 4h, antecedência >= 24h, <= 30 dias, dentro do horário)", () => {
      // 3 de março de 2027 (quarta), 10h-12h — 2h de duração, ~2 dias de antecedência
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.laboratorioId).toBe("INF1");
      }
    });

    test("recusa reserva com duração superior a quatro horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva com exatamente quatro horas de duração", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com menos de vinte e quatro horas de antecedência", () => {
      // agora = 2027-03-01 08:00; início em 2027-03-02 07:00 → menos de 24h
      agora = d("2027-03-01 08:00");
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:00"),
        d("2027-03-02 08:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva com exatamente vinte e quatro horas de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com mais de trinta dias de antecedência", () => {
      // agora = 2027-03-01 08:00; início em 2027-04-01 08:00 → 31 dias
      agora = d("2027-03-01 08:00");
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-04-01 08:00"),
        d("2027-04-01 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva com exatamente trinta dias de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva que não cabe inteiramente no horário de funcionamento (fora do horário de semana)", () => {
      // Quarta-feira: funcionamento 7h–22h. Reserva 21h–23h extrapola.
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-03 23:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que começa antes do horário de funcionamento", () => {
      // Quarta-feira: funcionamento 7h–22h. Reserva 06h–08h começa antes das 7h.
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:00"),
        d("2027-03-03 08:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva que cabe inteiramente no horário de funcionamento de sábado (7h–12h)", () => {
      // 6 de março de 2027 é sábado.
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva em domingo (fechado)", () => {
      // 7 de março de 2027 é domingo.
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 08:00"),
        d("2027-03-07 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva com fim anterior ao início", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva para laboratório inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "LAB_INEXISTENTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva para usuário inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "usuario_inexistente",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(resultado.ok).toBe(false);
    });
  });

  // HU02 — Recusa de reserva em horário já ocupado
  describe("HU02 — Recusa de reserva em horário já ocupado", () => {
    test("recusa reserva sobreposta no mesmo laboratório", () => {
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

    test("aceita reserva que termina exatamente quando outra começa (sem sobreposição)", () => {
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

    test("aceita reserva no mesmo horário em laboratório diferente", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(segunda.ok).toBe(true);
    });

    test("reserva cancelada libera o horário para nova reserva", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(primeira.ok).toBe(true);
      if (!primeira.ok) return;

      // Cancela com mais de 2h de antecedência (agora = 1º/03 08:00, início = 3/03 10:00)
      const cancelamento = sistema.cancelarReserva("prof1", primeira.valor.id);
      expect(cancelamento.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(segunda.ok).toBe(true);
    });
  });

  // HU04 — Reserva por monitor
  describe("HU04 — Reserva por monitor", () => {
    test("monitor reserva laboratório de informática por até duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de monitor em laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de monitor com mais de duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:01"),
      );
      expect(resultado.ok).toBe(false);
    });
  });

  // HU05 — Limite de reservas futuras por pessoa
  describe("HU05 — Limite de três reservas futuras por pessoa", () => {
    test("recusa quarta reserva futura para a mesma pessoa", () => {
      // Três reservas futuras válidas em dias/horários distintos
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00")).ok,
      ).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 09:00"),
      );
      expect(quarta.ok).toBe(false);
    });

    test("cancelamento libera vaga para nova reserva", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00")).ok,
      ).toBe(true);
      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );
      expect(segunda.ok).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00")).ok,
      ).toBe(true);

      if (!segunda.ok) return;
      expect(sistema.cancelarReserva("prof1", segunda.valor.id).ok).toBe(true);

      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 09:00"),
      );
      expect(nova.ok).toBe(true);
    });

    test("reserva que já começou não conta para o limite de futuras", () => {
      // Cria três reservas: uma no passado (já iniciada) e duas futuras
      agora = d("2027-03-01 08:00");

      // Reserva que já começou: início antes de "agora"
      // (precisa ter sido criada antes; simulamos avançando o tempo depois de criar)
      const passada = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 09:00"),
      );
      expect(passada.ok).toBe(true);

      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00")).ok,
      ).toBe(true);

      // Avança o tempo para depois do início da primeira reserva
      agora = d("2027-03-02 10:00");

      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 09:00"),
      );
      expect(nova.ok).toBe(true);
    });
  });

  // HU06 — Cancelamento pelo próprio solicitante
  describe("HU06 — Cancelamento pelo próprio solicitante", () => {
    test("solicitante cancela com mais de duas horas de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 07:00"); // 3h antes
      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("recusa cancelamento com duas horas ou menos de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 08:00"); // exatamente 2h antes
      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento por usuário que não é o solicitante (não coordenação)", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 07:00");
      const resultado = sistema.cancelarReserva("prof2", reserva.valor.id);
      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("prof1", "reserva_inexistente");
      expect(resultado.ok).toBe(false);
    });
  });

  // HU07 — Cancelamento pela coordenação
  describe("HU07 — Cancelamento pela coordenação", () => {
    test("coordenação cancela qualquer reserva a qualquer momento (mesmo com menos de 2h)", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 09:30"); // 30min antes
      const resultado = sistema.cancelarReserva("coord", reserva.valor.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("coordenação cancela reserva de qualquer laboratório", () => {
      const reserva = sistema.solicitarReserva(
        "prof2",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("coord", reserva.valor.id);
      expect(resultado.ok).toBe(true);
    });
  });

  // HU08 — Notificação ao técnico em caso de cancelamento
  describe("HU08 — Notificação ao técnico em caso de cancelamento", () => {
    test("notifica o técnico do laboratório quando reserva é cancelada pelo solicitante", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      notificador.notificar.mockClear();
      agora = d("2027-03-03 07:00");
      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(resultado.ok).toBe(true);

      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("tec.inf1@ufc.br");
    });

    test("notifica o técnico do laboratório quando reserva é cancelada pela coordenação", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      notificador.notificar.mockClear();
      const resultado = sistema.cancelarReserva("coord", reserva.valor.id);
      expect(resultado.ok).toBe(true);

      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("tec.qui@ufc.br");
    });
  });

  // HU09 — Visualização da agenda diária por laboratório
  describe("HU09 — Agenda diária por laboratório", () => {
    test("lista reservas do dia ordenadas por horário de início", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 11:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas).toHaveLength(3);
      expect(reservas[0].inicio.getTime()).toBeLessThanOrEqual(reservas[1].inicio.getTime());
      expect(reservas[1].inicio.getTime()).toBeLessThanOrEqual(reservas[2].inicio.getTime());
      expect(reservas[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(reservas[1].inicio).toEqual(d("2027-03-03 11:00"));
      expect(reservas[2].inicio).toEqual(d("2027-03-03 14:00"));
    });

    test("não lista reservas canceladas", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      expect(
        sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00")).ok,
      ).toBe(true);

      agora = d("2027-03-03 07:00");
      expect(sistema.cancelarReserva("prof1", reserva.valor.id).ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas).toHaveLength(1);
      expect(reservas[0].inicio).toEqual(d("2027-03-03 14:00"));
    });

    test("não lista reservas de outro dia", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof2", "INF1", d("2027-03-04 10:00"), d("2027-03-04 12:00")).ok,
      ).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas).toHaveLength(1);
      expect(reservas[0].inicio).toEqual(d("2027-03-03 10:00"));
    });

    test("não lista reservas de outro laboratório", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok,
      ).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas).toHaveLength(1);
      expect(reservas[0].laboratorioId).toBe("INF1");
    });

    test("retorna lista vazia quando não há reservas no dia", () => {
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas).toHaveLength(0);
    });
  });
});
```
