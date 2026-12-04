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
  inicio = d("2027-03-02 10:00"),
  fim = d("2027-03-02 12:00"),
) => sistema.solicitarReserva(usuarioId, laboratorioId, inicio, fim);

const criarReserva = (
  usuarioId: string,
  inicio: string,
  fim: string,
  laboratorioId = "INF1",
) => reservar(usuarioId, laboratorioId, d(inicio), d(fim));

const cancelar = (usuarioId: string, reservaId: string) =>
  sistema.cancelarReserva(usuarioId, reservaId);

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  // HU-01: Solicitação de reservas e perfis autorizados.

  describe("HU-01 - Solicitação de reservas", () => {
    test("deve permitir que um professor reserve um laboratório livre", () => {
      const resultado = reservar();

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.laboratorioId).toBe("INF1");
      }
    });

    test("deve permitir que um monitor reserve um laboratório de informática", () => {
      const resultado = reservar("mon1");

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva solicitada pela coordenação", () => {
      const resultado = reservar("coord");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva solicitada por usuário inexistente", () => {
      const resultado = reservar("usuario-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva para laboratório inexistente", () => {
      const resultado = reservar("prof1", "LAB-INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-02: Duração máxima de quatro horas.

  describe("HU-02 - Duração máxima de quatro horas", () => {
    test("deve aceitar uma reserva de exatamente quatro horas", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva com duração superior a quatro horas", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva cuja data final seja anterior à inicial", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 12:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva com início e fim iguais", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-03: Restrições específicas para monitores.

  describe("HU-03 - Reservas de monitores", () => {
    test("deve aceitar uma reserva de exatamente duas horas para monitor", () => {
      const resultado = reservar(
        "mon1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva de monitor superior a duas horas", () => {
      const resultado = reservar(
        "mon1",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva de monitor em laboratório de química", () => {
      const resultado = reservar(
        "mon1",
        "QUI",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que um professor reserve laboratório não relacionado à informática por três horas", () => {
      const resultado = reservar(
        "prof1",
        "QUI",
        d("2027-03-02 10:00"),
        d("2027-03-02 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU-04: Antecedência mínima de 24 horas e máxima de 30 dias.

  describe("HU-04 - Antecedência das reservas", () => {
    test("deve aceitar uma reserva com exatamente 24 horas de antecedência", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva com menos de 24 horas de antecedência", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva com exatamente 30 dias de antecedência", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva com mais de 30 dias de antecedência", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-04-01 08:00"),
        d("2027-04-01 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-05: Horário de funcionamento dos laboratórios.

  describe("HU-05 - Horário de funcionamento", () => {
    // AJUSTE MANUAL (avaliação): segunda e terça falham na implementação de referência e
    // foram contadas como inválidas; ficam em skip. As outras três linhas seguem ativas.
    test.skip.each([
      ["segunda-feira", "2027-03-01 07:00", "2027-03-01 09:00"],
      ["terça-feira", "2027-03-02 07:00", "2027-03-02 09:00"],
    ])("deve aceitar reserva dentro do funcionamento em %s", () => {});

    test.each([
      ["quarta-feira", "2027-03-03 20:00", "2027-03-03 22:00"],
      ["quinta-feira", "2027-03-04 10:00", "2027-03-04 12:00"],
      ["sexta-feira", "2027-03-05 10:00", "2027-03-05 12:00"],
    ])("deve aceitar reserva dentro do funcionamento em %s", (_, inicio, fim) => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d(inicio),
        d(fim),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva que começa antes das 7h", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 06:59"),
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva que termina depois das 22h", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 20:00"),
        d("2027-03-02 22:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva no sábado das 8h ao meio-dia", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva no sábado que termina depois do meio-dia", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar qualquer reserva no domingo", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-07 08:00"),
        d("2027-03-07 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que começa em um dia e termina no seguinte", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        d("2027-03-02 20:00"),
        d("2027-03-03 08:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-06: Conflitos entre reservas.

  describe("HU-06 - Conflitos de horários", () => {
    beforeEach(() => {
      const resultado = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva que se sobrepõe parcialmente ao início de outra", () => {
      const resultado = reservar(
        "prof2",
        "INF1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva que se sobrepõe parcialmente ao final de outra", () => {
      const resultado = reservar(
        "prof2",
        "INF1",
        d("2027-03-02 11:00"),
        d("2027-03-02 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva que começa exatamente quando outra termina", () => {
      const resultado = reservar(
        "prof2",
        "INF1",
        d("2027-03-02 12:00"),
        d("2027-03-02 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar reserva que termina exatamente quando outra começa", () => {
      const resultado = reservar(
        "prof2",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservas simultâneas em laboratórios diferentes", () => {
      const resultado = reservar(
        "prof2",
        "INF2",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test.skip("deve permitir reservar o horário de uma reserva cancelada", () => {
      const reservas = sistema.listarReservas("INF1", d("2027-03-02"));
      const reservaId = reservas[0].id;

      const cancelamento = cancelar("prof1", reservaId);

      expect(cancelamento.ok).toBe(true);

      const resultado = reservar(
        "prof2",
        "INF1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU-07: Limite de três reservas futuras por usuário.

  describe("HU-07 - Limite de reservas futuras por pessoa", () => {
    test("deve recusar uma quarta reserva futura do mesmo usuário", () => {
      expect(criarReserva("prof1", "2027-03-02 10:00", "2027-03-02 11:00").ok).toBe(true);
      expect(criarReserva("prof1", "2027-03-03 10:00", "2027-03-03 11:00").ok).toBe(true);
      expect(criarReserva("prof1", "2027-03-04 10:00", "2027-03-04 11:00").ok).toBe(true);

      const resultado = criarReserva(
        "prof1",
        "2027-03-05 10:00",
        "2027-03-05 11:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que outro professor reserve mesmo quando o primeiro atingiu seu limite", () => {
      criarReserva("prof1", "2027-03-02 10:00", "2027-03-02 11:00");
      criarReserva("prof1", "2027-03-03 10:00", "2027-03-03 11:00");
      criarReserva("prof1", "2027-03-04 10:00", "2027-03-04 11:00");

      const resultado = criarReserva(
        "prof2",
        "2027-03-05 10:00",
        "2027-03-05 11:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir nova reserva depois que o usuário cancela uma das três reservas futuras", () => {
      const primeira = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      criarReserva("prof1", "2027-03-03 10:00", "2027-03-03 11:00");
      criarReserva("prof1", "2027-03-04 10:00", "2027-03-04 11:00");

      expect(primeira.ok).toBe(true);

      if (primeira.ok) {
        const resultadoCancelamento = cancelar("prof1", primeira.valor.id);
        expect(resultadoCancelamento.ok).toBe(true);
      }

      const resultado = criarReserva(
        "prof1",
        "2027-03-05 10:00",
        "2027-03-05 11:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir nova reserva quando uma das três reservas já começou", () => {
      criarReserva("prof1", "2027-03-02 10:00", "2027-03-02 11:00");
      criarReserva("prof1", "2027-03-03 14:00", "2027-03-03 15:00");
      criarReserva("prof1", "2027-03-04 10:00", "2027-03-04 11:00");

      agora = d("2027-03-02 10:30");

      const resultado = criarReserva(
        "prof1",
        "2027-03-03 15:00",
        "2027-03-03 16:00",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU-08: Cancelamento de reservas.

  describe("HU-08 - Cancelamento de reservas", () => {
    test("deve permitir que o próprio usuário cancele exatamente duas horas antes do início", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 08:00");

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve recusar cancelamento pelo próprio usuário com menos de duas horas de antecedência", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 08:01");

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento de reserva pertencente a outro professor", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("prof2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que a coordenação cancele uma reserva com menos de duas horas de antecedência", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 09:00");

      const resultado = cancelar("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve permitir que a coordenação cancele uma reserva que já começou", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 10:30");

      const resultado = cancelar("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve recusar cancelamento de reserva inexistente", () => {
      const resultado = cancelar("prof1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar que um usuário sem autorização cancele uma reserva", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("usuario-inexistente", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar o cancelamento de uma reserva já cancelada", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const primeiroCancelamento = cancelar("prof1", reserva.valor.id);

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = cancelar("prof1", reserva.valor.id);

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  // HU-09: Notificação ao técnico responsável pelo laboratório.

  describe("HU-09 - Notificações ao técnico", () => {
    test("deve notificar o técnico do laboratório quando uma reserva é cancelada pelo responsável", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("deve notificar o técnico quando a coordenação cancela uma reserva", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("deve notificar o técnico responsável pelo laboratório correto", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
        "QUI",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });

    test("não deve enviar notificação quando o cancelamento é recusado", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 09:00");

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando um professor tenta cancelar reserva de outro", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("prof2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10: Consulta das reservas de um laboratório em determinada data.

  describe("HU-10 - Consulta de reservas", () => {
    test.skip("deve listar as reservas de um laboratório em ordem crescente de horário de início", () => {
      criarReserva(
        "prof1",
        "2027-03-02 14:00",
        "2027-03-02 15:00",
      );

      criarReserva(
        "prof2",
        "2027-03-02 08:00",
        "2027-03-02 09:00",
      );

      criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(3);
      expect(resultado[0].inicio.getTime()).toBe(d("2027-03-02 08:00").getTime());
      expect(resultado[1].inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
      expect(resultado[2].inicio.getTime()).toBe(d("2027-03-02 14:00").getTime());
    });

    test("não deve listar reservas canceladas", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const cancelamento = cancelar("prof1", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(0);
    });

    test.skip("deve listar somente reservas do laboratório consultado", () => {
      criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
        "INF1",
      );

      criarReserva(
        "prof2",
        "2027-03-02 12:00",
        "2027-03-02 13:00",
        "INF2",
      );

      criarReserva(
        "prof1",
        "2027-03-02 14:00",
        "2027-03-02 15:00",
        "QUI",
      );

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(1);
      expect(resultado[0].laboratorioId).toBe("INF1");
    });

    test.skip("deve listar somente reservas da data consultada", () => {
      criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      criarReserva(
        "prof2",
        "2027-03-03 10:00",
        "2027-03-03 11:00",
      );

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(1);
      expect(resultado[0].inicio.getDate()).toBe(2);
    });

    test("deve retornar uma lista vazia quando não existem reservas para o laboratório na data", () => {
      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toEqual([]);
    });

    test("deve retornar uma lista vazia quando todas as reservas do dia estão canceladas", () => {
      const reserva = criarReserva(
        "prof1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      cancelar("prof1", reserva.valor.id);

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toEqual([]);
    });
  });
});
