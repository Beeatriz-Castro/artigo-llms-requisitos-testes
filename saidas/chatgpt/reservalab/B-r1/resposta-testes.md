```

import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação
// ---------------------------------------------------------------------------

// Cria datas no horário local.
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
// Funções auxiliares
// ---------------------------------------------------------------------------

const solicitar = (
  usuarioId = "prof1",
  laboratorioId = "INF1",
  inicio = d("2027-03-03 10:00"),
  fim = d("2027-03-03 12:00"),
) => sistema.solicitarReserva(usuarioId, laboratorioId, inicio, fim);

const reservar = (
  usuarioId = "prof1",
  laboratorioId = "INF1",
  inicio = d("2027-03-03 10:00"),
  fim = d("2027-03-03 12:00"),
) => {
  const resultado = solicitar(usuarioId, laboratorioId, inicio, fim);
  expect(resultado.ok).toBe(true);

  if (!resultado.ok) {
    throw new Error("Não foi possível preparar a reserva do teste.");
  }

  return resultado.valor;
};

const cancelar = (usuarioId: string, reservaId: string) =>
  sistema.cancelarReserva(usuarioId, reservaId);

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {

  // -------------------------------------------------------------------------
  // HU-01 - Solicitação de reservas e permissões
  // -------------------------------------------------------------------------

  describe("HU-01 - Solicitação de reservas", () => {
    test("deve permitir que um professor reserve um laboratório disponível", () => {
      const resultado = solicitar();

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.laboratorioId).toBe("INF1");
      }
    });

    test("deve permitir que um monitor reserve um laboratório disponível", () => {
      const resultado = solicitar("mon1");

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva solicitada pela coordenação", () => {
      const resultado = solicitar("coord");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva solicitada por um usuário inexistente", () => {
      const resultado = solicitar("aluno1");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva para um laboratório inexistente", () => {
      const resultado = solicitar("prof1", "LAB_INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02 - Duração máxima de quatro horas
  // -------------------------------------------------------------------------

  describe("HU-02 - Duração máxima das reservas", () => {
    test("deve aceitar uma reserva de exatamente quatro horas", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 14:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva com duração superior a quatro horas", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 14:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-03 - Restrições específicas para monitores
  // -------------------------------------------------------------------------

  describe("HU-03 - Reservas de monitores", () => {
    test("deve aceitar uma reserva de exatamente duas horas em informática", () => {
      const resultado = solicitar(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva de monitor superior a duas horas", () => {
      const resultado = solicitar(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva de monitor em laboratório que não seja de informática", () => {
      const resultado = solicitar(
        "mon1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva de professor de três horas em laboratório que não seja de informática", () => {
      const resultado = solicitar(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04 - Antecedência mínima e máxima
  // -------------------------------------------------------------------------

  describe("HU-04 - Antecedência das reservas", () => {
    test("deve aceitar uma reserva com exatamente 24 horas de antecedência", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva com menos de 24 horas de antecedência", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva com exatamente 30 dias de antecedência", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva com mais de 30 dias de antecedência", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05 - Horários de funcionamento
  // -------------------------------------------------------------------------

  describe("HU-05 - Horários de funcionamento dos laboratórios", () => {
    test("deve aceitar uma reserva de segunda a sexta começando às 7h", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar uma reserva de segunda a sexta terminando às 22h", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva que começa antes das 7h em dia útil", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-03 06:59"),
        d("2027-03-03 08:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que termina depois das 22h em dia útil", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-03 22:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva no sábado dentro do horário de funcionamento", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva no sábado que termina depois do meio-dia", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar qualquer reserva no domingo", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que começa em um dia e termina no seguinte", () => {
      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-04 01:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06 - Conflitos de horário
  // -------------------------------------------------------------------------

  describe("HU-06 - Conflitos entre reservas", () => {
    test("deve recusar uma reserva com sobreposição parcial no início", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = solicitar(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva com sobreposição parcial no final", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = solicitar(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva que começa exatamente quando a anterior termina", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = solicitar(
        "prof2",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar uma reserva que termina exatamente quando a anterior começa", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = solicitar(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar reservas simultâneas em laboratórios diferentes", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = solicitar(
        "prof2",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir uma nova reserva no horário de uma reserva cancelada", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const cancelamento = cancelar("prof1", reserva.id);
      expect(cancelamento.ok).toBe(true);

      const resultado = solicitar(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07 - Limite de três reservas futuras por pessoa
  // -------------------------------------------------------------------------

  describe("HU-07 - Limite de reservas futuras por usuário", () => {
    test("deve recusar uma quarta reserva futura para o mesmo professor", () => {
      reservar("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservar("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservar("prof1", "QUI", d("2027-03-03 12:00"), d("2027-03-03 13:00"));

      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que outro professor reserve mesmo quando o primeiro atingiu o limite", () => {
      reservar("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservar("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservar("prof1", "QUI", d("2027-03-03 12:00"), d("2027-03-03 13:00"));

      const resultado = solicitar(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir uma nova reserva após o cancelamento de uma das três reservas futuras", () => {
      const reserva1 = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      reservar("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservar("prof1", "QUI", d("2027-03-03 12:00"), d("2027-03-03 13:00"));

      const cancelamento = cancelar("prof1", reserva1.id);
      expect(cancelamento.ok).toBe(true);

      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir uma nova reserva quando uma das três reservas já começou", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00"),
      );

      agora = d("2027-03-02 10:00");

      reservar(
        "prof1",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      reservar(
        "prof1",
        "QUI",
        d("2027-03-04 10:00"),
        d("2027-03-04 11:00"),
      );

      const resultado = solicitar(
        "prof1",
        "INF1",
        d("2027-03-05 10:00"),
        d("2027-03-05 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08 - Cancelamento de reservas
  // -------------------------------------------------------------------------

  describe("HU-08 - Cancelamento de reservas", () => {
    test("deve permitir que o responsável cancele sua reserva exatamente duas horas antes do início", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 08:00");

      const resultado = cancelar("prof1", reserva.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve recusar o cancelamento pelo responsável com menos de duas horas de antecedência", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 08:01");

      const resultado = cancelar("prof1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar o cancelamento por outro professor", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = cancelar("prof2", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que a coordenação cancele uma reserva com menos de duas horas de antecedência", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 09:00");

      const resultado = cancelar("coord", reserva.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve permitir que a coordenação cancele uma reserva que já começou", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 10:30");

      const resultado = cancelar("coord", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar o cancelamento de uma reserva inexistente", () => {
      const resultado = cancelar("prof1", "RESERVA_INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar o cancelamento de uma reserva já cancelada pelo responsável", () => {
      const reserva = reservar();

      const primeiroCancelamento = cancelar("prof1", reserva.id);
      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = cancelar("prof1", reserva.id);

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09 - Notificação ao técnico
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações de cancelamento", () => {
    test("deve notificar o técnico responsável pelo laboratório após um cancelamento", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = cancelar("prof1", reserva.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("deve notificar o técnico correspondente ao laboratório da reserva", () => {
      const reserva = reservar(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = cancelar("coord", reserva.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });

    test("não deve enviar notificações quando o cancelamento é recusado", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 09:00");

      const resultado = cancelar("prof1", reserva.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve notificar o técnico quando outro professor tenta cancelar a reserva", () => {
      const reserva = reservar();

      const resultado = cancelar("prof2", reserva.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU-10 - Consulta e ordenação das reservas
  // -------------------------------------------------------------------------

  describe("HU-10 - Consulta de reservas por laboratório e data", () => {
    test("deve retornar as reservas de um laboratório em ordem crescente de horário de início", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      reservar(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      const resultado = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(resultado).toHaveLength(3);
      expect(resultado[0].inicio.getTime()).toBe(d("2027-03-03 08:00").getTime());
      expect(resultado[1].inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
      expect(resultado[2].inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
    });

    test("não deve retornar reservas canceladas", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      reservar(
        "prof2",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      const cancelamento = cancelar("prof1", reserva.id);
      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(resultado).toHaveLength(1);
      expect(resultado[0].status).toBe("ATIVA");
    });

    test("não deve retornar reservas de outros laboratórios", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      reservar(
        "prof2",
        "INF2",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      const resultado = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(resultado).toHaveLength(1);
      expect(resultado[0].laboratorioId).toBe("INF1");
    });

    test("não deve retornar reservas de outros dias", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      reservar(
        "prof2",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00"),
      );

      const resultado = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(resultado).toHaveLength(1);
      expect(resultado[0].inicio.getDate()).toBe(3);
    });

    test("deve retornar uma lista vazia quando não existem reservas para o laboratório e dia consultados", () => {
      const resultado = sistema.listarReservas(
        "INF1",
        d("2027-03-03 00:00"),
      );

      expect(resultado).toEqual([]);
    });

    test("não deve retornar reservas de um laboratório diferente mesmo que estejam no mesmo dia e horário", () => {
      reservar(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = sistema.listarReservas(
        "QUI",
        d("2027-03-03 00:00"),
      );

      expect(resultado).toHaveLength(0);
    });
  });

});

```
