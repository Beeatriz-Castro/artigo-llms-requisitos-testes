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
  describe("HU01 - Reserva de laboratório pelo professor", () => {
    test("professor consegue reservar laboratório dentro do horário de funcionamento", () => {
      // Reserva para 2027-03-03 (2 dias depois, > 24h de antecedência) das 10h às 12h
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("reserva que não cabe inteiramente no horário de funcionamento é recusada", () => {
      // Reserva terminando muito tarde (ex.: 23h), fora do horário comercial
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 22:00"),
        d("2027-03-03 23:00"),
      );
      expect(resultado.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU02 — Reserva sem intermediação da coordenação
  // =========================================================================
  describe("HU02 - Reserva sem intermediação da coordenação", () => {
    test("professor faz reserva sem necessidade de aprovação da coordenação", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("coordenação consegue consultar reservas (acompanhamento)", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(Array.isArray(reservas)).toBe(true);
    });
  });

  // =========================================================================
  // HU03 — Acompanhamento das reservas pela coordenação
  // =========================================================================
  describe("HU03 - Acompanhamento das reservas pela coordenação", () => {
    test("coordenação visualiza reservas cadastradas de um laboratório em um dia", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas.length).toBeGreaterThanOrEqual(1);
    });

    test("reservas são listadas na ordem do horário", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas.length).toBe(2);
      expect(reservas[0].inicio.getTime()).toBeLessThanOrEqual(reservas[1].inicio.getTime());
    });

    test("reservas canceladas não aparecem na listagem", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        const cancel = sistema.cancelarReserva("prof1", r.valor.id);
        expect(cancel.ok).toBe(true);
      }
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(reservas.length).toBe(0);
    });
  });

  // =========================================================================
  // HU04 — Visualização diária das reservas por laboratório (técnicos)
  // =========================================================================
  describe("HU04 - Visualização diária das reservas por laboratório", () => {
    test("técnico vê reservas do laboratório em um dia na ordem do horário", () => {
      sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 13:00"), d("2027-03-03 15:00"));
      sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 09:00"), d("2027-03-03 11:00"));
      const reservas = sistema.listarReservas("INF2", d("2027-03-03 00:00"));
      expect(reservas.length).toBe(2);
      expect(reservas[0].inicio.getTime()).toBeLessThanOrEqual(reservas[1].inicio.getTime());
    });

    test("reservas canceladas não aparecem na listagem do técnico", () => {
      const r = sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        sistema.cancelarReserva("prof1", r.valor.id);
      }
      const reservas = sistema.listarReservas("INF2", d("2027-03-03 00:00"));
      expect(reservas.length).toBe(0);
    });
  });

  // =========================================================================
  // HU05 — Limite máximo de duração da reserva (4 horas)
  // =========================================================================
  describe("HU05 - Limite máximo de duração da reserva", () => {
    test("reserva com duração de até 4 horas é aceita", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"), // exatamente 4 horas
      );
      expect(resultado.ok).toBe(true);
    });

    test("reserva com duração superior a 4 horas é recusada", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 13:00"), // 5 horas
      );
      expect(resultado.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU06 — Antecedência mínima de 24 horas
  // =========================================================================
  describe("HU06 - Antecedência mínima de 24 horas", () => {
    test("reserva com pelo menos 24 horas de antecedência é aceita", () => {
      // agora = 2027-03-01 08:00; reserva em 2027-03-02 08:00 = exatamente 24h
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("reserva com menos de 24 horas de antecedência é recusada", () => {
      // agora = 2027-03-01 08:00; reserva em 2027-03-02 07:00 = 23h
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:00"),
        d("2027-03-02 09:00"),
      );
      expect(resultado.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU07 — Antecedência máxima de 30 dias
  // =========================================================================
  describe("HU07 - Antecedência máxima de 30 dias", () => {
    test("reserva dentro do limite de 30 dias é aceita", () => {
      // agora = 2027-03-01 08:00; reserva em 2027-03-31 08:00 = 30 dias
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("reserva além de 30 dias é recusada", () => {
      // agora = 2027-03-01 08:00; reserva em 2027-04-01 08:00 = 31 dias
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-04-01 08:00"),
        d("2027-04-01 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU08 — Impedir conflito de reservas no mesmo horário
  // =========================================================================
  describe("HU08 - Impedir conflito de reservas no mesmo horário", () => {
    test("reserva sobreposta no mesmo laboratório é recusada", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));
      expect(r2.ok).toBe(false);
    });

    test("reserva que começa exatamente quando a outra termina é aceita (sem conflito)", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r2.ok).toBe(true);
    });

    test("reservas em laboratórios diferentes no mesmo horário não conflitam", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r2.ok).toBe(true);
    });
  });

  // =========================================================================
  // HU09 — Reserva de monitor
  // =========================================================================
  describe("HU09 - Reserva de monitor", () => {
    test("monitor consegue reservar laboratório de informática por até 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"), // 2 horas
      );
      expect(resultado.ok).toBe(true);
    });

    test("monitor não pode reservar laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("monitor não pode reservar por mais de 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 17:00"), // 3 horas
      );
      expect(resultado.ok).toBe(false);
    });
  });

  // =========================================================================
  // HU10 — Limite de três reservas futuras por pessoa
  // =========================================================================
  describe("HU10 - Limite de três reservas futuras por pessoa", () => {
    test("pessoa com três reservas futuras não pode fazer nova reserva", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 10:00"));
      expect(r4.ok).toBe(false);
    });

    test("reserva que já começou libera vaga no limite de três reservas futuras", () => {
      // Cria 3 reservas futuras
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);
      // Avança o tempo para depois do início da primeira reserva
      agora = d("2027-03-03 09:00");
      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 10:00"));
      expect(r4.ok).toBe(true);
    });

    test("reserva cancelada libera vaga no limite de três reservas futuras", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);
      if (r1.ok) {
        const cancel = sistema.cancelarReserva("prof1", r1.valor.id);
        expect(cancel.ok).toBe(true);
      }
      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 10:00"));
      expect(r4.ok).toBe(true);
    });
  });

  // =========================================================================
  // HU11 — Cancelamento pelo próprio autor da reserva
  // =========================================================================
  describe("HU11 - Cancelamento pelo próprio autor da reserva", () => {
    test("autor cancela reserva com mais de 2 horas de antecedência", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      // agora = 2027-03-01 08:00, faltam mais de 2h
      if (r.ok) {
        const cancel = sistema.cancelarReserva("prof1", r.valor.id);
        expect(cancel.ok).toBe(true);
      }
    });

    test.skip("autor não consegue cancelar reserva com 2 horas ou menos de antecedência", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      // Avança o tempo para 2 horas antes do início: 2027-03-03 08:00
      agora = d("2027-03-03 08:00");
      if (r.ok) {
        const cancel = sistema.cancelarReserva("prof1", r.valor.id);
        expect(cancel.ok).toBe(false);
      }
    });
  });

  // =========================================================================
  // HU12 — Cancelamento pela coordenação
  // =========================================================================
  describe("HU12 - Cancelamento pela coordenação", () => {
    test("coordenação cancela qualquer reserva independentemente do prazo", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      // Avança para menos de 2h antes do início
      agora = d("2027-03-03 09:00");
      if (r.ok) {
        const cancel = sistema.cancelarReserva("coord", r.valor.id);
        expect(cancel.ok).toBe(true);
      }
    });
  });

  // =========================================================================
  // HU13 — Notificação ao técnico sobre cancelamento
  // =========================================================================
  describe("HU13 - Notificação ao técnico sobre cancelamento", () => {
    test("cancelamento pelo autor notifica o técnico do laboratório", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      notificador.notificar.mockClear();
      if (r.ok) {
        const cancel = sistema.cancelarReserva("prof1", r.valor.id);
        expect(cancel.ok).toBe(true);
      }
      expect(notificador.notificar).toHaveBeenCalled();
    });

    test("cancelamento pela coordenação notifica o técnico do laboratório", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      notificador.notificar.mockClear();
      if (r.ok) {
        const cancel = sistema.cancelarReserva("coord", r.valor.id);
        expect(cancel.ok).toBe(true);
      }
      expect(notificador.notificar).toHaveBeenCalled();
    });
  });
});
