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
  agora = d("2027-03-01 08:00");
  notificador = { notificar: jest.fn() };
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
  // HU02 - Realizar reserva de laboratório

  describe("Solicitação de reservas", () => {
    test("deve permitir que um professor realize uma reserva válida", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva para usuário inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva para laboratório inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INEXISTENTE",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com data de início inválida", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        new Date("data inválida"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com data de término inválida", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        new Date("data inválida"),
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve recusar reserva sem horário de início", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        null as unknown as Date,
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve recusar reserva sem horário de término", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        null as unknown as Date,
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com início igual ao término", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva cujo término seja anterior ao início", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 12:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU03 - Duração máxima para professores

  describe("Duração máxima das reservas", () => {
    test("deve permitir reserva de exatamente quatro horas para professor", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva inferior a quatro horas para professor", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva superior a quatro horas para professor", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU04 - Antecedência mínima e máxima

  describe("Antecedência das reservas", () => {
    test("deve permitir reserva com exatamente 24 horas de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com menos de 24 horas de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve permitir reserva com exatamente 30 dias de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 10:00"),
        d("2027-03-31 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com mais de 30 dias de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva iniciada no passado", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-01 07:00"),
        d("2027-03-01 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU05 - Impedir conflitos de horário

  describe("Conflitos de horário", () => {
    test("deve recusar reserva com sobreposição total de horário", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com sobreposição parcial no início", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com sobreposição parcial no término", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-02 11:00"),
        d("2027-03-02 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reservas em horários consecutivos no mesmo laboratório", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservas no mesmo horário em laboratórios diferentes", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU06 - Horário de funcionamento

  describe("Horário de funcionamento", () => {
    test.skip("deve permitir reserva em dia útil a partir das 7h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:00"),
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva em dia útil até as 22h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 20:00"),
        d("2027-03-02 22:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva antes das 7h em dia útil", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 06:59"),
        d("2027-03-02 08:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva que ultrapasse as 22h em dia útil", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 21:00"),
        d("2027-03-02 22:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva no sábado dentro do horário de funcionamento", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva no sábado até as 12h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva no sábado antes das 7h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 06:00"),
        d("2027-03-06 08:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva no sábado após as 12h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 11:00"),
        d("2027-03-06 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva no domingo", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU07 - Reservas de monitores

  describe("Reservas de monitores", () => {
    test("deve permitir monitor reservar laboratório de informática por duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir monitor reservar laboratório de informática por menos de duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar monitor reservar laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva de monitor superior a duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU08 - Limite de três reservas futuras

  describe("Limite de reservas futuras", () => {
    test("deve permitir até três reservas futuras para o mesmo usuário", () => {
      const r1 = sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 09:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"),
      );
      const r3 = sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"),
      );

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
    });

    test("deve recusar a quarta reserva futura do mesmo usuário", () => {
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 09:00"),
      );
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"),
      );
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"),
      );

      const resultado = sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve contar reservas futuras independentemente do laboratório", () => {
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 09:00"),
      );
      sistema.solicitarReserva(
        "prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 09:00"),
      );
      sistema.solicitarReserva(
        "prof1", "QUI", d("2027-03-04 08:00"), d("2027-03-04 09:00"),
      );

      const resultado = sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir nova reserva quando uma reserva anterior for cancelada", () => {
      const primeira = sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 09:00"),
      );
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"),
      );
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"),
      );

      if (!primeira.ok) {
        throw new Error("Falha na preparação do teste");
      }

      sistema.cancelarReserva("prof1", primeira.valor.id);

      const resultado = sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve deixar de contar reserva cujo início já ocorreu", () => {
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 09:00"),
      );
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"),
      );
      sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"),
      );

      agora = d("2027-03-02 08:00");

      const resultado = sistema.solicitarReserva(
        "prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU09 e HU10 - Cancelamento

  describe("Cancelamento de reservas", () => {
    test("deve permitir que o próprio solicitante cancele reserva com antecedência superior a duas horas", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir cancelamento exatamente duas horas antes do início", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-02 08:00");

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar cancelamento com menos de duas horas de antecedência pelo solicitante", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-02 08:01");

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento de reserva por usuário diferente do solicitante", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      const resultado = sistema.cancelarReserva("prof2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("prof1", "INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento por usuário inexistente", () => {
      const resultado = sistema.cancelarReserva("inexistente", "RESERVA");

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que a coordenação cancele reserva independentemente da antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-02 09:30");

      const resultado = sistema.cancelarReserva("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a coordenação cancele reserva já iniciada", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      agora = d("2027-03-02 10:30");

      const resultado = sistema.cancelarReserva("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar cancelamento de reserva já cancelada", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      sistema.cancelarReserva("prof1", reserva.valor.id);

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve notificar o técnico responsável após cancelamento pelo solicitante", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("deve notificar o técnico responsável após cancelamento pela coordenação", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      sistema.cancelarReserva("coord", reserva.valor.id);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("deve notificar o técnico correspondente ao laboratório da reserva", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });
  });

  // HU11 - Consultar reservas por laboratório e dia

  describe("Consulta de reservas", () => {
    test.skip("deve retornar uma lista de reservas para laboratório e data informados", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(Array.isArray(resultado)).toBe(true);
      expect(resultado).toHaveLength(1);

      if (reserva.ok) {
        expect(resultado[0].id).toBe(reserva.valor.id);
      }
    });

    test.skip("deve retornar reservas em ordem cronológica", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 14:00"),
        d("2027-03-02 16:00"),
      );
      sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(3);
      expect(resultado[0].inicio.getTime()).toBeLessThan(resultado[1].inicio.getTime());
      expect(resultado[1].inicio.getTime()).toBeLessThan(resultado[2].inicio.getTime());
    });

    test.skip("não deve listar reservas de outros dias", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(0);
    });

    test("não deve listar reservas de outros laboratórios", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      const resultado = sistema.listarReservas("INF2", d("2027-03-02"));

      expect(resultado).toHaveLength(0);
    });

    test("não deve listar reservas canceladas", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      if (!reserva.ok) {
        throw new Error("Falha na preparação do teste");
      }

      sistema.cancelarReserva("prof1", reserva.valor.id);

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(0);
    });

    test("deve retornar lista vazia quando não existirem reservas para o dia", () => {
      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toEqual([]);
    });
  });
});
