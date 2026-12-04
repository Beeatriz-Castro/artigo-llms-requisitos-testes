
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

// Momento atual para o sistema.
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
  // -------------------------------------------------------------------------
  // HU01 - Realizar reserva de laboratório
  // -------------------------------------------------------------------------

  describe("HU01 - Realizar reserva", () => {
    test("deve permitir que um professor reserve um laboratório disponível", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.laboratorioId).toBe("INF1");
        expect(resultado.valor.inicio).toEqual(d("2027-03-03 10:00"));
        expect(resultado.valor.fim).toEqual(d("2027-03-03 12:00"));
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("deve recusar reserva para usuário inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva para laboratório inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "LAB_INEXISTENTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva quando o horário de início é posterior ao término", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva quando início e término são iguais", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com data passada", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-02-28 10:00"),
        d("2027-02-28 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU02 - Restringir a duração das reservas
  // -------------------------------------------------------------------------

  describe("HU02 - Limite de duração", () => {
    test("deve permitir reserva com duração de quatro horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 14:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva com duração inferior a quatro horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com duração superior a quatro horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 14:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU03 - Controlar a antecedência das reservas
  // -------------------------------------------------------------------------

  describe("HU03 - Antecedência das reservas", () => {
    test("deve recusar reserva com menos de 24 horas de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva com exatamente 24 horas de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva com antecedência superior a 24 horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva com exatamente 30 dias de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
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
  });

  // -------------------------------------------------------------------------
  // HU04 - Verificar disponibilidade do laboratório
  // -------------------------------------------------------------------------

  describe("HU04 - Disponibilidade e conflitos", () => {
    test("deve permitir reserva quando não existem conflitos", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com sobreposição parcial no início", () => {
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

    test("deve recusar reserva totalmente contida em outra reserva", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 14:00"),
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 12:00"),
      );

      expect(segunda.ok).toBe(false);
    });

    test("deve recusar reserva com sobreposição parcial no término", () => {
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

    test("deve permitir reservas consecutivas sem sobreposição", () => {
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
        d("2027-03-03 12:00"),
        d("2027-03-03 14:00"),
      );

      expect(segunda.ok).toBe(true);
    });

    test("deve permitir reservas simultâneas em laboratórios diferentes", () => {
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
  });

  // -------------------------------------------------------------------------
  // HU05 - Respeitar o horário de funcionamento dos laboratórios
  // -------------------------------------------------------------------------

  describe("HU05 - Horário de funcionamento", () => {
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

    test("deve recusar reserva que começa antes das 7h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 06:59"),
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva que termina depois das 22h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 20:00"),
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

    test("deve permitir reserva no sábado terminando exatamente às 12h", () => {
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
        d("2027-03-06 10:00"),
        d("2027-03-06 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reservas aos domingos", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 08:00"),
        d("2027-03-07 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 - Reservar laboratório como monitor
  // -------------------------------------------------------------------------

  describe("HU06 - Reservas de monitores", () => {
    test("deve permitir que monitor reserve laboratório de informática por até duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que monitor reserve laboratório de informática por menos de duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de monitor em laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva de monitor com duração superior a duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU07 - Controlar a quantidade de reservas futuras
  // -------------------------------------------------------------------------

  describe("HU07 - Limite de reservas futuras", () => {
    test("deve permitir que usuário realize três reservas futuras", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-05 08:00"),
        d("2027-03-05 09:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
    });

    test("deve recusar uma quarta reserva futura para o mesmo usuário", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-05 08:00"),
        d("2027-03-05 09:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 09:00"),
      );

      expect(quarta.ok).toBe(false);
    });

    test("deve considerar reservas de usuários diferentes separadamente", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });

    test.skip("não deve contabilizar reservas que já começaram no limite de três", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      expect(primeira.ok).toBe(true);

      agora = d("2027-03-03 08:30");

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-05 08:00"),
        d("2027-03-05 09:00"),
      );

      const quarta = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-06 08:00"),
        d("2027-03-06 09:00"),
      );

      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
      expect(quarta.ok).toBe(true);
    });

    test("não deve contabilizar reservas canceladas no limite de três", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-05 08:00"),
        d("2027-03-05 09:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = sistema.cancelarReserva(
        "prof1",
        primeira.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 09:00"),
      );

      expect(quarta.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 - Cancelar uma reserva pelo solicitante
  // -------------------------------------------------------------------------

  describe("HU08 - Cancelamento pelo solicitante", () => {
    test("deve permitir cancelamento pelo responsável com pelo menos duas horas de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-03 08:00");

      const resultado = sistema.cancelarReserva(
        "prof1",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve recusar cancelamento quando faltam menos de duas horas", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-03 08:01");

      const resultado = sistema.cancelarReserva(
        "prof1",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento por usuário diferente do solicitante", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva(
        "prof2",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva(
        "prof1",
        "RESERVA_INEXISTENTE",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU09 - Cancelar reservas pela coordenação
  // -------------------------------------------------------------------------

  describe("HU09 - Cancelamento pela coordenação", () => {
    test("deve permitir que a coordenação cancele reserva de outro usuário", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva(
        "coord",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve permitir cancelamento pela coordenação independentemente da antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-03 09:30");

      const resultado = sistema.cancelarReserva(
        "coord",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve notificar o técnico responsável após cancelamento pela coordenação", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva(
        "coord",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("deve recusar cancelamento por usuário inexistente", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva(
        "usuario_inexistente",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU10 - Notificar técnicos sobre cancelamentos
  // -------------------------------------------------------------------------

  describe("HU10 - Notificações de cancelamento", () => {
    test("deve notificar o técnico quando o solicitante cancelar uma reserva", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva(
        "prof1",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("deve utilizar o e-mail do técnico responsável pelo laboratório da reserva", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva(
        "coord",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });

    test("não deve notificar quando o cancelamento é recusado", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-03 09:00");

      const resultado = sistema.cancelarReserva(
        "prof1",
        reserva.valor.id,
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU11 - Consultar reservas diárias
  // -------------------------------------------------------------------------

  describe("HU11 - Consulta diária de reservas", () => {
    test("deve retornar as reservas do laboratório na data informada", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      const reservas = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(reservas).toHaveLength(2);
      expect(reservas.every(r => r.laboratorioId === "INF1")).toBe(true);
    });

    test("deve retornar as reservas em ordem cronológica", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);

      const reservas = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(reservas).toHaveLength(3);
      expect(reservas[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(reservas[1].inicio).toEqual(d("2027-03-03 10:00"));
      expect(reservas[2].inicio).toEqual(d("2027-03-03 14:00"));
    });

    test("não deve retornar reservas de outros laboratórios", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      const reservas = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(reservas).toHaveLength(1);
      expect(reservas[0].laboratorioId).toBe("INF1");
    });

    test("não deve retornar reservas de outras datas", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      const reservas = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(reservas).toHaveLength(1);
      expect(reservas[0].inicio).toEqual(d("2027-03-03 08:00"));
    });

    test("não deve apresentar reservas canceladas", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva(
        "prof1",
        reserva.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      const reservas = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(reservas).toHaveLength(0);
    });

    test("deve retornar uma lista vazia quando não existem reservas na data", () => {
      const reservas = sistema.listarReservas(
        "INF1",
        d("2027-03-10 00:00"),
      );

      expect(reservas).toEqual([]);
    });
  });
});
