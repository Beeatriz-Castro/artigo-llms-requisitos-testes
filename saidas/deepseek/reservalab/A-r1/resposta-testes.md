```typescript
// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario, Reserva } from "../src/tipos";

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

// Helper: faz uma reserva bem-sucedida e devolve o valor.
function reservarComSucesso(
  usuarioId: string,
  laboratorioId: string,
  inicio: Date,
  fim: Date,
): Reserva {
  const r = sistema.solicitarReserva(usuarioId, laboratorioId, inicio, fim);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("reserva deveria ter sido aceita");
  return r.valor;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  // -------------------------------------------------------------------------
  // HU01 — Reserva de laboratório pelo professor
  // -------------------------------------------------------------------------
  describe("HU01 — Reserva pelo professor", () => {
    test("aceita reserva válida de professor com pelo menos 24h de antecedência", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva com duração superior a quatro horas", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:30"),
      );
      expect(r.ok).toBe(false);
    });

    test("aceita reserva com duração de exatamente quatro horas", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva com menos de vinte e quatro horas de antecedência", () => {
      // agora = 2027-03-01 08:00; início em 2027-03-02 07:00 (< 24h)
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:00"),
        d("2027-03-02 08:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva com mais de trinta dias de antecedência", () => {
      // agora = 2027-03-01 08:00; início em 2027-04-02 10:00 (> 30 dias)
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-04-02 10:00"),
        d("2027-04-02 11:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("aceita reserva com exatamente trinta dias de antecedência", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 09:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva em horário conflitante no mesmo laboratório", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const r = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("aceita reserva que termina exatamente quando outra começa", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const r = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 14:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("aceita reservas no mesmo horário em laboratórios diferentes", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const r = sistema.solicitarReserva(
        "prof2",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva que não cabe inteiramente no horário de funcionamento (antes das 7h)", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:00"),
        d("2027-03-03 08:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva que não cabe inteiramente no horário de funcionamento (após as 22h)", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-03 23:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("aceita reserva que termina exatamente às 22h em dia de semana", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("aceita reserva de sábado dentro do horário 7h–12h", () => {
      // 2027-03-06 é sábado
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 11:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva de sábado que ultrapassa as 12h", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 13:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva de domingo (fechado)", () => {
      // 2027-03-07 é domingo
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 10:00"),
        d("2027-03-07 11:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva com fim anterior ou igual ao início", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva para usuário inexistente", () => {
      const r = sistema.solicitarReserva(
        "nao-existe",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva para laboratório inexistente", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "NAO-EXISTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU02 — Reserva por monitor
  // -------------------------------------------------------------------------
  describe("HU02 — Reserva por monitor", () => {
    test("aceita reserva de monitor em laboratório de informática por até duas horas", () => {
      const r = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recusa reserva de monitor em laboratório que não seja de informática", () => {
      const r = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recusa reserva de monitor com mais de duas horas", () => {
      const r = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:30"),
      );
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU03 — Restrição de reservas futuras por pessoa
  // -------------------------------------------------------------------------
  describe("HU03 — Limite de três reservas futuras por pessoa", () => {
    test("recusa a quarta reserva futura do mesmo usuário", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("o limite é por pessoa: outro usuário ainda pode reservar", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));
      const r = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("reserva já iniciada não conta no limite de três reservas futuras", () => {
      // Três reservas futuras do prof1
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));
      // Avança o tempo para depois do início da primeira
      agora = d("2027-03-03 08:30");
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 11:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("reserva cancelada não conta no limite de três reservas futuras", () => {
      const r1 = reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));
      // Cancela a primeira (agora = 01/03 08:00, faltam mais de 2h)
      const c = sistema.cancelarReserva("prof1", r1.id);
      expect(c.ok).toBe(true);
      // Agora pode fazer nova reserva
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU04 — Cancelamento pelo próprio solicitante
  // -------------------------------------------------------------------------
  describe("HU04 — Cancelamento pelo solicitante", () => {
    test("solicitante cancela com mais de duas horas de antecedência", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      // agora = 01/03 08:00, faltam mais de 2h
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(true);
    });

    test("solicitante não consegue cancelar com duas horas ou menos de antecedência", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      // Avança para 08:30 do dia da reserva (faltam 1h30)
      agora = d("2027-03-03 08:30");
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(false);
    });

    test("monitor cancela com mais de duas horas de antecedência", () => {
      const reserva = reservarComSucesso(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      const r = sistema.cancelarReserva("mon1", reserva.id);
      expect(r.ok).toBe(true);
    });

    test("usuário não pode cancelar reserva de outra pessoa", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      const r = sistema.cancelarReserva("prof2", reserva.id);
      expect(r.ok).toBe(false);
    });

    test("cancelar reserva inexistente falha", () => {
      const r = sistema.cancelarReserva("prof1", "reserva-inexistente");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU05 — Cancelamento pela coordenação
  // -------------------------------------------------------------------------
  describe("HU05 — Cancelamento pela coordenação", () => {
    test("coordenação cancela reserva de outra pessoa a qualquer momento", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      // Avança para 09:00 do dia da reserva (faltam 1h)
      agora = d("2027-03-03 09:00");
      const r = sistema.cancelarReserva("coord", reserva.id);
      expect(r.ok).toBe(true);
    });

    test("coordenação cancela reserva já iniciada", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      agora = d("2027-03-03 10:30");
      const r = sistema.cancelarReserva("coord", reserva.id);
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 — Notificação do técnico em caso de cancelamento
  // -------------------------------------------------------------------------
  describe("HU06 — Notificação do técnico ao cancelar", () => {
    test("notifica o técnico do laboratório quando o solicitante cancela", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("notifica o técnico do laboratório quando a coordenação cancela", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      const r = sistema.cancelarReserva("coord", reserva.id);
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });

    test("não notifica quando o cancelamento falha", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );
      agora = d("2027-03-03 09:30"); // faltam 30min: solicitante não pode cancelar
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU07 — Visualização da agenda diária por laboratório
  // -------------------------------------------------------------------------
  describe("HU07 — Agenda diária por laboratório", () => {
    test("lista as reservas do laboratório no dia ordenadas por horário", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 15:00"));
      reservarComSucesso("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 11:00"), d("2027-03-03 12:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.inicio)).toEqual([
        d("2027-03-03 08:00"),
        d("2027-03-03 11:00"),
        d("2027-03-03 14:00"),
      ]);
    });

    test("não inclui reservas canceladas na agenda", () => {
      const r1 = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );
      reservarComSucesso("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      const c = sistema.cancelarReserva("prof1", r1.id);
      expect(c.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(1);
      expect(lista[0].inicio).toEqual(d("2027-03-03 10:00"));
    });

    test("não inclui reservas de outros dias", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-04 10:00"), d("2027-03-04 11:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(1);
      expect(lista[0].inicio).toEqual(d("2027-03-03 10:00"));
    });

    test("não inclui reservas de outros laboratórios", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservarComSucesso("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(1);
      expect(lista[0].laboratorioId).toBe("INF1");
    });

    test("agenda vazia para dia sem reservas", () => {
      const lista = sistema.listarReservas("INF1", d("2027-03-05 00:00"));
      expect(lista).toEqual([]);
    });
  });
});
```
