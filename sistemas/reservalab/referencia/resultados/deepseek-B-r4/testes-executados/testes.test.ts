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
  // -------------------------------------------------------------------------
  // HU-01: Professores e monitores fazem reservas; coordenação não.
  // -------------------------------------------------------------------------
  describe("HU-01 — quem pode reservar", () => {
    test("professor com laboratório livre e pedido válido tem reserva aceita e ativa", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.laboratorioId).toBe("INF1");
        expect(r.valor.usuarioId).toBe("prof1");
      }
    });

    test("coordenação não pode fazer reserva", () => {
      const r = sistema.solicitarReserva("coord", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02: no máximo 4 horas por reserva.
  // -------------------------------------------------------------------------
  describe("HU-02 — limite de 4 horas", () => {
    test("professor pode reservar exatamente 4 horas", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 14:00"));
      expect(r.ok).toBe(true);
    });

    test("professor não pode reservar mais de 4 horas", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 14:01"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-03: monitores só em informática e no máximo 2 horas.
  // -------------------------------------------------------------------------
  describe("HU-03 — regras de monitor", () => {
    test("monitor pode reservar exatamente 2 horas em laboratório de informática", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor não pode reservar mais de 2 horas", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:01"));
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar laboratório que não é de informática", () => {
      const r = sistema.solicitarReserva("mon1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("professor pode reservar 3 horas em laboratório que não é de informática", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04: antecedência entre 24h e 30 dias.
  // -------------------------------------------------------------------------
  describe("HU-04 — antecedência", () => {
    // agora = 2027-03-01 08:00
    test("exatamente 24 horas de antecedência é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("menos de 24 horas de antecedência é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:59"), d("2027-03-02 09:59"));
      expect(r.ok).toBe(false);
    });

    test("exatamente 30 dias de antecedência é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 10:00"));
      expect(r.ok).toBe(true);
    });

    test("mais de 30 dias de antecedência é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:01"), d("2027-03-31 10:01"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05: horário de funcionamento.
  // Seg-Sex 7h-22h; Sáb 7h-12h; Dom fechado. Não pode atravessar dias.
  // -------------------------------------------------------------------------
  describe("HU-05 — horário de funcionamento", () => {
    // 2027-03-03 é quarta-feira; 2027-03-06 é sábado; 2027-03-07 é domingo.
    test("segunda a sexta: 7h às 9h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 07:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda a sexta: 20h às 22h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda a sexta: começar antes das 7h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 06:59"), d("2027-03-03 08:59"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta: terminar depois das 22h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 21:00"), d("2027-03-03 22:01"));
      expect(r.ok).toBe(false);
    });

    test("sábado: 8h ao meio-dia é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado: terminar depois do meio-dia é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 11:00"), d("2027-03-06 12:01"));
      expect(r.ok).toBe(false);
    });

    test("domingo: qualquer horário é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva que atravessa dias é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 21:00"), d("2027-03-04 08:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06: conflito de horários no mesmo laboratório.
  // -------------------------------------------------------------------------
  describe("HU-06 — conflitos de horário", () => {
    beforeEach(() => {
      const base = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(base.ok).toBe(true);
    });

    test("sobreposição no início (11h-13h) é recusada", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(false);
    });

    test("sobreposição no fim (9h-11h) é recusada", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("começar quando a outra termina (12h-13h) é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(true);
    });

    test("terminar quando a outra começa (8h-10h) é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("outro laboratório no mesmo horário é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelamento, o horário fica livre", () => {
      const listar = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const reservaId = listar[0].id;
      const cancel = sistema.cancelarReserva("prof1", reservaId);
      expect(cancel.ok).toBe(true);

      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07: limite de 3 reservas futuras por pessoa.
  // -------------------------------------------------------------------------
  describe("HU-07 — limite de reservas futuras", () => {
    const criarTres = (usuarioId: string) => {
      const pedidos: Array<[string, string, string]> = [
        ["2027-03-03 08:00", "2027-03-03 09:00", "INF1"],
        ["2027-03-03 09:00", "2027-03-03 10:00", "INF1"],
        ["2027-03-03 10:00", "2027-03-03 11:00", "INF1"],
      ];
      for (const [ini, fim, lab] of pedidos) {
        const r = sistema.solicitarReserva(usuarioId, lab, d(ini), d(fim));
        expect(r.ok).toBe(true);
      }
    };

    test("quarta reserva futura do mesmo professor é recusada", () => {
      criarTres("prof1");
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 11:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("outro professor ainda pode reservar", () => {
      criarTres("prof1");
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar uma, o professor pode pedir outra", () => {
      criarTres("prof1");
      const listar = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const cancel = sistema.cancelarReserva("prof1", listar[0].id);
      expect(cancel.ok).toBe(true);

      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 11:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test.skip("reserva que já começou não conta para o limite", () => {
      criarTres("prof1");
      // Avança o tempo para depois do início da primeira reserva (08:00).
      agora = d("2027-03-03 08:30");

      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 11:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08: cancelamento.
  // -------------------------------------------------------------------------
  describe("HU-08 — cancelamento", () => {
    const criarReserva = (usuarioId: string, ini: string, fim: string, lab = "INF1"): string => {
      const r = sistema.solicitarReserva(usuarioId, lab, d(ini), d(fim));
      expect(r.ok).toBe(true);
      if (!r.ok) throw new Error("reserva deveria ter sido criada");
      return r.valor.id;
    };

    test("autor cancela com exatamente 2 horas de antecedência", () => {
      const id = criarReserva("prof1", "2027-03-03 10:00", "2027-03-03 11:00");
      agora = d("2027-03-03 08:00");
      const r = sistema.cancelarReserva("prof1", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("autor não cancela com menos de 2 horas de antecedência", () => {
      const id = criarReserva("prof1", "2027-03-03 10:00", "2027-03-03 11:00");
      agora = d("2027-03-03 08:01");
      const r = sistema.cancelarReserva("prof1", id);
      expect(r.ok).toBe(false);
    });

    test("outro professor não pode cancelar reserva alheia", () => {
      const id = criarReserva("prof1", "2027-03-03 10:00", "2027-03-03 11:00");
      agora = d("2027-03-03 07:00");
      const r = sistema.cancelarReserva("prof2", id);
      expect(r.ok).toBe(false);
    });

    test("coordenação cancela mesmo com menos de 2 horas", () => {
      const id = criarReserva("prof1", "2027-03-03 10:00", "2027-03-03 11:00");
      agora = d("2027-03-03 09:30");
      const r = sistema.cancelarReserva("coord", id);
      expect(r.ok).toBe(true);
    });

    test("coordenação cancela reserva já iniciada", () => {
      const id = criarReserva("prof1", "2027-03-03 10:00", "2027-03-03 11:00");
      agora = d("2027-03-03 10:30");
      const r = sistema.cancelarReserva("coord", id);
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09: notificação ao técnico em cancelamentos.
  // -------------------------------------------------------------------------
  describe("HU-09 — notificação do técnico", () => {
    test("cancelamento bem-sucedido notifica o técnico do laboratório", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      const cancel = sistema.cancelarReserva("prof1", r.valor.id);
      expect(cancel.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });

    test("cancelamento recusado não gera notificação", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      agora = d("2027-03-03 09:30");
      const cancel = sistema.cancelarReserva("prof1", r.valor.id);
      expect(cancel.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU-10: listagem por laboratório e dia.
  // -------------------------------------------------------------------------
  describe("HU-10 — listagem de reservas", () => {
    test("reservas aparecem em ordem de horário de início", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 13:00"), d("2027-03-03 14:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.inicio.getTime())).toEqual([
        d("2027-03-03 08:00").getTime(),
        d("2027-03-03 10:00").getTime(),
        d("2027-03-03 13:00").getTime(),
      ]);
    });

    test("reserva cancelada não aparece na listagem", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      sistema.cancelarReserva("prof1", r.valor.id);
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(0);
    });

    test("reservas de outros laboratórios ou de outros dias não aparecem", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-04 10:00"), d("2027-03-04 11:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].laboratorioId).toBe("INF1");
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
    });
  });
});
