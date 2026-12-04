// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação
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
// Funções auxiliares
// ---------------------------------------------------------------------------

const reservar = (
  usuarioId = "prof1",
  laboratorioId = "INF1",
  inicio = d("2027-03-03 10:00"),
  fim = d("2027-03-03 12:00"),
) => sistema.solicitarReserva(usuarioId, laboratorioId, inicio, fim);

const reservarComSucesso = (
  usuarioId = "prof1",
  laboratorioId = "INF1",
  inicio = d("2027-03-03 10:00"),
  fim = d("2027-03-03 12:00"),
) => {
  const resultado = reservar(usuarioId, laboratorioId, inicio, fim);
  expect(resultado.ok).toBe(true);

  if (!resultado.ok) {
    throw new Error("Não foi possível preparar a reserva.");
  }

  return resultado.valor;
};

const cancelarComSucesso = (usuarioId: string, reservaId: string) => {
  const resultado = sistema.cancelarReserva(usuarioId, reservaId);
  expect(resultado.ok).toBe(true);

  if (!resultado.ok) {
    throw new Error("Não foi possível preparar o cancelamento.");
  }

  return resultado.valor;
};

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  // -------------------------------------------------------------------------
  // HU-01 — Solicitação de reservas e permissões
  // -------------------------------------------------------------------------

  describe("HU-01 — Solicitação de reservas", () => {
    test("deve permitir que um professor reserve um laboratório disponível", () => {
      const resultado = reservar();

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.laboratorioId).toBe("INF1");
      }
    });

    test("deve permitir que um monitor solicite uma reserva válida", () => {
      const resultado = reservar("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma solicitação de reserva feita pela coordenação", () => {
      const resultado = reservar("coord", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02 — Duração máxima de quatro horas
  // -------------------------------------------------------------------------

  describe("HU-02 — Duração máxima das reservas", () => {
    test("deve aceitar uma reserva de exatamente quatro horas", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 14:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva com duração superior a quatro horas", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 14:01"));

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-03 — Regras específicas para monitores
  // -------------------------------------------------------------------------

  describe("HU-03 — Reservas realizadas por monitores", () => {
    test("deve aceitar uma reserva de exatamente duas horas para um monitor em laboratório de informática", () => {
      const resultado = reservar("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva superior a duas horas para um monitor", () => {
      const resultado = reservar("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva de monitor em laboratório que não seja de informática", () => {
      const resultado = reservar("mon1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que um professor reserve por três horas um laboratório que não seja de informática", () => {
      const resultado = reservar("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 13:00"));

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04 — Antecedência mínima e máxima
  // -------------------------------------------------------------------------

  describe("HU-04 — Antecedência das reservas", () => {
    test("deve aceitar uma reserva solicitada com exatamente 24 horas de antecedência", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva solicitada com menos de 24 horas de antecedência", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-02 07:59"), d("2027-03-02 09:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva solicitada com exatamente 30 dias de antecedência", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva solicitada com mais de 30 dias de antecedência", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-31 08:01"), d("2027-03-31 10:00"));

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05 — Horário de funcionamento dos laboratórios
  // -------------------------------------------------------------------------

  describe("HU-05 — Horário de funcionamento", () => {
    test("deve aceitar uma reserva de segunda a sexta iniciada às 7h", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 07:00"), d("2027-03-03 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar uma reserva de segunda a sexta encerrada às 22h", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva de segunda a sexta iniciada antes das 7h", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 06:59"), d("2027-03-03 09:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva de segunda a sexta encerrada depois das 22h", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva no sábado das 8h ao meio-dia", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva no sábado que termine depois do meio-dia", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-06 10:00"), d("2027-03-06 12:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar qualquer reserva solicitada para domingo", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-07 08:00"), d("2027-03-07 10:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que comece em um dia e termine no dia seguinte", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-04 08:00"));

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06 — Conflitos de horários
  // -------------------------------------------------------------------------

  describe("HU-06 — Conflitos entre reservas", () => {
    beforeEach(() => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
    });

    test("deve recusar uma reserva que se sobreponha parcialmente ao início de outra", () => {
      const resultado = reservar("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que se sobreponha parcialmente ao final de outra", () => {
      const resultado = reservar("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva que comece exatamente quando a anterior termina", () => {
      const resultado = reservar("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar uma reserva que termine exatamente quando a anterior começa", () => {
      const resultado = reservar("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar uma reserva em outro laboratório no mesmo horário", () => {
      const resultado = reservar("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test.skip("deve aceitar uma nova reserva no mesmo horário após o cancelamento da anterior", () => {
      const reserva = sistema.listarReservas("INF1", d("2027-03-03"))[0];
      const cancelamento = sistema.cancelarReserva("prof1", reserva.id);

      expect(cancelamento.ok).toBe(true);

      const resultado = reservar("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07 — Limite de três reservas futuras por pessoa
  // -------------------------------------------------------------------------

  describe("HU-07 — Limite de reservas futuras por usuário", () => {
    beforeEach(() => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));
    });

    test("deve recusar uma quarta reserva futura do mesmo professor", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 09:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que outro professor faça uma reserva mesmo que o primeiro tenha três reservas futuras", () => {
      const resultado = reservar("prof2", "INF1", d("2027-03-06 08:00"), d("2027-03-06 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test.skip("deve permitir uma nova reserva após o cancelamento de uma das três reservas futuras", () => {
      const reservas = sistema.listarReservas("INF1", d("2027-03-03"));
      const primeiraReserva = reservas.find(
        (reserva) => reserva.inicio.getTime() === d("2027-03-03 08:00").getTime(),
      );

      expect(primeiraReserva).toBeDefined();

      if (!primeiraReserva) {
        throw new Error("Reserva de preparação não encontrada.");
      }

      const cancelamento = sistema.cancelarReserva("prof1", primeiraReserva.id);
      expect(cancelamento.ok).toBe(true);

      const resultado = reservar("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir uma nova reserva quando uma das três reservas anteriores já começou", () => {
      agora = d("2027-03-03 08:30");

      const resultado = reservar("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 09:00"));

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08 — Cancelamento de reservas
  // -------------------------------------------------------------------------

  describe("HU-08 — Cancelamento de reservas", () => {
    test("deve permitir que o proprietário cancele uma reserva com exatamente duas horas de antecedência", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      agora = d("2027-03-03 08:00");

      const resultado = sistema.cancelarReserva("prof1", reserva.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve recusar o cancelamento pelo proprietário com menos de duas horas de antecedência", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      agora = d("2027-03-03 08:01");

      const resultado = sistema.cancelarReserva("prof1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar o cancelamento de uma reserva por outro professor", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.cancelarReserva("prof2", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que a coordenação cancele uma reserva com menos de duas horas de antecedência", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      agora = d("2027-03-03 09:30");

      const resultado = sistema.cancelarReserva("coord", reserva.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve permitir que a coordenação cancele uma reserva que já começou", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      agora = d("2027-03-03 10:30");

      const resultado = sistema.cancelarReserva("coord", reserva.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU-09 — Notificação ao técnico responsável
  // -------------------------------------------------------------------------

  describe("HU-09 — Notificações de cancelamento", () => {
    test("deve notificar o técnico responsável quando uma reserva é cancelada pelo proprietário", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.cancelarReserva("prof1", reserva.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("deve notificar o técnico responsável quando a coordenação cancela uma reserva", () => {
      const reserva = reservarComSucesso("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.cancelarReserva("coord", reserva.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("deve notificar somente o técnico do laboratório da reserva cancelada", () => {
      const reserva = reservarComSucesso("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.cancelarReserva("prof1", reserva.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf2@ufc.br", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("não deve enviar notificações quando o cancelamento é recusado", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.cancelarReserva("prof2", reserva.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificações quando o proprietário tenta cancelar após o prazo permitido", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      agora = d("2027-03-03 08:01");

      const resultado = sistema.cancelarReserva("prof1", reserva.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU-10 — Consulta de reservas por laboratório e data
  // -------------------------------------------------------------------------

  describe("HU-10 — Consulta de reservas", () => {
    test.skip("deve listar as reservas de um laboratório em ordem crescente de horário de início", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      reservarComSucesso("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(3);
      expect(resultado[0].inicio.getTime()).toBe(d("2027-03-03 08:00").getTime());
      expect(resultado[1].inicio.getTime()).toBe(d("2027-03-03 11:00").getTime());
      expect(resultado[2].inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
    });

    test.skip("não deve listar reservas canceladas", () => {
      const reserva = reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      cancelarComSucesso("prof1", reserva.id);

      reservarComSucesso("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 14:00"));

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
      expect(resultado.every((item) => item.status === "ATIVA")).toBe(true);
    });

    test.skip("não deve listar reservas pertencentes a outros laboratórios", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      reservarComSucesso("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
      expect(resultado.every((item) => item.laboratorioId === "INF1")).toBe(true);
    });

    test.skip("não deve listar reservas pertencentes a outros dias", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      reservarComSucesso("prof2", "INF1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
      expect(
        resultado.every(
          (item) =>
            item.inicio.getFullYear() === 2027 &&
            item.inicio.getMonth() === 2 &&
            item.inicio.getDate() === 3,
        ),
      ).toBe(true);
    });

    test("deve retornar uma lista vazia quando não existem reservas para o laboratório e dia consultados", () => {
      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toEqual([]);
    });

    test.skip("deve retornar somente reservas ativas do laboratório e dia consultados, mesmo quando existem reservas de outros dias e laboratórios", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      reservarComSucesso("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
      expect(resultado[0].laboratorioId).toBe("INF1");
      expect(resultado[0].status).toBe("ATIVA");
      expect(resultado[0].inicio.getDate()).toBe(3);
    });
  });
});
