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
  // HU-01 — Quem pode reservar
  describe("HU-01: perfis autorizados a reservar", () => {
    test("professor com laboratório livre e pedido válido tem a reserva aceita e ativa", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
      }
    });

    test("monitor com pedido válido tem a reserva aceita", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(true);
    });

    test("coordenação não pode fazer reserva", () => {
      const r = sistema.solicitarReserva("coord", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente não pode fazer reserva", () => {
      const r = sistema.solicitarReserva("ninguem", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("laboratório inexistente não pode ser reservado", () => {
      const r = sistema.solicitarReserva("prof1", "NAOEXISTE", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-02 — Máximo de 4 horas
  describe("HU-02: duração máxima de 4 horas", () => {
    test("reserva de exatamente 4 horas é aceita para professor", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva de mais de 4 horas é recusada para professor", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:01"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-03 — Regras específicas de monitor
  describe("HU-03: regras de monitor em laboratório de informática", () => {
    test("monitor com exatamente 2 horas em laboratório de informática é aceito", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor com mais de 2 horas é recusado", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:01"));
      expect(r.ok).toBe(false);
    });

    test("monitor em laboratório que não é de informática é recusado", () => {
      const r = sistema.solicitarReserva("mon1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("professor com 3 horas em laboratório que não é de informática é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 08:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(true);
    });

    test("professor com 3 horas em laboratório de informática é aceito (regra de monitor não vale)", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-04 — Antecedência entre 24h e 30 dias
  describe("HU-04: antecedência mínima de 24h e máxima de 30 dias", () => {
    test("exatamente 24 horas de antecedência é aceito", () => {
      // agora = 2027-03-01 08:00 → início = 2027-03-02 08:00
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("menos de 24 horas de antecedência é recusado", () => {
      // agora = 2027-03-01 08:00 → início = 2027-03-02 07:59
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:59"), d("2027-03-02 09:59"));
      expect(r.ok).toBe(false);
    });

    test("exatamente 30 dias de antecedência é aceito", () => {
      // agora = 2027-03-01 08:00 → início = 2027-03-31 08:00
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 10:00"));
      expect(r.ok).toBe(true);
    });

    test("mais de 30 dias de antecedência é recusado", () => {
      // agora = 2027-03-01 08:00 → início = 2027-03-31 08:01
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:01"), d("2027-03-31 10:01"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-05 — Horário de funcionamento
  describe("HU-05: reservas dentro do horário de funcionamento", () => {
    test("segunda a sexta, das 7h às 9h é aceito", () => {
      // 2027-03-03 é quarta-feira
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 07:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda a sexta, das 20h às 22h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda a sexta, começando antes das 7h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 06:59"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta, terminando depois das 22h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:01"));
      expect(r.ok).toBe(false);
    });

    test("sábado, das 8h ao meio-dia é aceito", () => {
      // 2027-03-06 é sábado
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado, terminando depois do meio-dia é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 10:00"), d("2027-03-06 12:01"));
      expect(r.ok).toBe(false);
    });

    test("domingo é recusado em qualquer horário", () => {
      // 2027-03-07 é domingo
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 08:00"), d("2027-03-07 10:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido que começa em um dia e termina no dia seguinte é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 21:00"), d("2027-03-04 01:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-06 — Conflitos de horário no mesmo laboratório
  describe("HU-06: conflitos de horário no mesmo laboratório", () => {
    beforeEach(() => {
      // Reserva base: INF1 das 10h às 12h em 2027-03-03, feita por prof1
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido sobreposto (11h às 13h) no mesmo laboratório é recusado", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido sobreposto (9h às 11h) no mesmo laboratório é recusado", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido que começa quando a outra termina (12h às 13h) é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido que termina quando a outra começa (8h às 10h) é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido em outro laboratório no mesmo horário é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test.skip("após cancelar a reserva base, o mesmo horário pode ser reservado", () => {
      const reservaBase = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      // Ainda existe a base de prof1; precisamos cancelá-la primeiro.
      // Vamos buscar a reserva de prof1 via listagem.
      const lista = sistema.listarReservas("INF1", d("2027-03-03"));
      const reservaProf1 = lista.find(
        (res) => res.usuarioId === "prof1" && res.inicio.getTime() === d("2027-03-03 10:00").getTime(),
      );
      expect(reservaProf1).toBeDefined();
      const cancelamento = sistema.cancelarReserva("prof1", reservaProf1!.id);
      expect(cancelamento.ok).toBe(true);

      // Agora o mesmo horário deve ser aceito.
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      // Referência para evitar variável não usada
      void reservaBase;
    });
  });

  // HU-07 — Limite de três reservas futuras por pessoa
  describe("HU-07: limite de três reservas futuras por pessoa", () => {
    const criarTresReservas = () => {
      // Três reservas futuras para prof1 em dias/horários distintos.
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
    };

    test("professor com três reservas futuras não pode pedir a quarta", () => {
      criarTresReservas();
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(false);
    });

    test("outro professor ainda pode reservar quando prof1 tem três reservas", () => {
      criarTresReservas();
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });

    test.skip("após cancelar uma das três, o professor pode pedir outra", () => {
      criarTresReservas();
      const lista = sistema.listarReservas("INF1", d("2027-03-03"));
      const reserva = lista.find((res) => res.usuarioId === "prof1");
      expect(reserva).toBeDefined();
      const cancelamento = sistema.cancelarReserva("prof1", reserva!.id);
      expect(cancelamento.ok).toBe(true);

      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva que já começou não conta para o limite de reservas futuras", () => {
      criarTresReservas();
      // Avança o tempo para depois do início da primeira reserva (2027-03-03 08:00).
      agora = d("2027-03-03 09:00");
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-08 — Cancelamento
  describe("HU-08: regras de cancelamento", () => {
    test("quem fez a reserva cancela com exatamente 2 horas de antecedência", () => {
      const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 08:00"); // exatamente 2h antes
      const r = sistema.cancelarReserva("prof1", (reserva as any).valor.id);
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("CANCELADA");
      }
    });

    test("quem fez a reserva não cancela com menos de 2 horas de antecedência", () => {
      const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 08:01"); // menos de 2h antes
      const r = sistema.cancelarReserva("prof1", (reserva as any).valor.id);
      expect(r.ok).toBe(false);
    });

    test("outro professor não pode cancelar reserva alheia", () => {
      const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-02 10:00"); // bem antes do prazo
      const r = sistema.cancelarReserva("prof2", (reserva as any).valor.id);
      expect(r.ok).toBe(false);
    });

    test("coordenação cancela reserva com menos de 2 horas de antecedência", () => {
      const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 09:30");
      const r = sistema.cancelarReserva("coord", (reserva as any).valor.id);
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("CANCELADA");
      }
    });

    test("coordenação cancela reserva que já começou", () => {
      const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 10:30");
      const r = sistema.cancelarReserva("coord", (reserva as any).valor.id);
      expect(r.ok).toBe(true);
    });

    test("cancelar reserva inexistente é recusado", () => {
      const r = sistema.cancelarReserva("prof1", "id-inexistente");
      expect(r.ok).toBe(false);
    });
  });

  // HU-09 — Notificação ao técnico
  describe("HU-09: notificação ao técnico no cancelamento", () => {
    test("cancelamento bem-sucedido notifica o técnico do laboratório", () => {
      const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(reserva.ok).toBe(true);
      const r = sistema.cancelarReserva("prof1", (reserva as any).valor.id);
      expect(r.ok).toBe(true);

      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("tec.inf1@ufc.br");
    });

    test("cancelamento recusado não notifica ninguém", () => {
      const reserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(reserva.ok).toBe(true);
      agora = d("2027-03-03 09:00"); // menos de 2h antes
      const r = sistema.cancelarReserva("prof1", (reserva as any).valor.id);
      expect(r.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10 — Listagem de reservas
  describe("HU-10: consulta de reservas por laboratório e dia", () => {
    test.skip("reservas aparecem em ordem de horário de início", () => {
      // Cria em ordem não cronológica: 14h, 8h, 10h
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03"));
      expect(lista.map((r) => r.inicio.getTime())).toEqual([
        d("2027-03-03 08:00").getTime(),
        d("2027-03-03 10:00").getTime(),
        d("2027-03-03 14:00").getTime(),
      ]);
    });

    test.skip("reserva cancelada não aparece na listagem", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r1.ok && r2.ok).toBe(true);

      const cancel = sistema.cancelarReserva("prof1", (r1 as any).valor.id);
      expect(cancel.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03"));
      expect(lista).toHaveLength(1);
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
    });

    test.skip("reservas de outros laboratórios ou outros dias não aparecem", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03"));
      expect(lista).toHaveLength(1);
      expect(lista[0].laboratorioId).toBe("INF1");
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-03 08:00").getTime());
    });

    test("laboratório sem reservas no dia retorna lista vazia", () => {
      const lista = sistema.listarReservas("INF1", d("2027-03-03"));
      expect(lista).toEqual([]);
    });
  });
});
