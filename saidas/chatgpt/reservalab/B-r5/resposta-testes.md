```ts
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

const cancelar = (usuarioId: string, reservaId: string) =>
  sistema.cancelarReserva(usuarioId, reservaId);

// ---------------------------------------------------------------------------
// Testes automatizados
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  // -------------------------------------------------------------------------
  // HU-01: Solicitação de reservas e permissões
  // -------------------------------------------------------------------------

  describe("HU-01 - Solicitação de reservas", () => {
    test("deve permitir que um professor reserve um laboratório livre", () => {
      const resultado = reservar();

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um monitor reserve um laboratório", () => {
      const resultado = reservar("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir que um membro da coordenação faça reservas", () => {
      const resultado = reservar("coord", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma solicitação de usuário inexistente", () => {
      const resultado = reservar(
        "usuario-inexistente",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma solicitação para laboratório inexistente", () => {
      const resultado = reservar(
        "prof1",
        "LAB-INEXISTENTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02: Duração máxima de quatro horas
  // -------------------------------------------------------------------------

  describe("HU-02 - Duração máxima das reservas", () => {
    test("deve aceitar uma reserva de exatamente quatro horas", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva com duração superior a quatro horas", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva com início igual ao fim", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 10:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva cujo fim seja anterior ao início", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 12:00"), d("2027-03-03 10:00"));

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-03: Restrições específicas para monitores
  // -------------------------------------------------------------------------

  describe("HU-03 - Reservas de monitores", () => {
    test("deve aceitar uma reserva de monitor de exatamente duas horas em laboratório de informática", () => {
      const resultado = reservar("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva de monitor superior a duas horas", () => {
      const resultado = reservar("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva de monitor em laboratório de química", () => {
      const resultado = reservar("mon1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva de monitor em laboratório de outro tipo", () => {
      const resultado = reservar("mon1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que um professor reserve laboratório de química por três horas", () => {
      const resultado = reservar("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 13:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que um professor reserve laboratório de informática por mais de duas horas, respeitando o limite geral", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 13:00"));

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04: Antecedência mínima de 24 horas e máxima de 30 dias
  // -------------------------------------------------------------------------

  describe("HU-04 - Antecedência das reservas", () => {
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
  // HU-05: Horário de funcionamento dos laboratórios
  // -------------------------------------------------------------------------

  describe("HU-05 - Horário de funcionamento", () => {
    test("deve aceitar uma reserva de segunda-feira das 7h às 9h", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-08 07:00"), d("2027-03-08 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar uma reserva de segunda a sexta das 20h às 22h", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva que começa antes das 7h em dia útil", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 06:59"), d("2027-03-03 08:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que termina depois das 22h em dia útil", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 21:00"), d("2027-03-03 22:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva no sábado das 8h ao meio-dia", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar uma reserva no sábado que termina depois do meio-dia", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-06 10:00"), d("2027-03-06 12:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva no sábado que começa antes das 7h", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-06 06:59"), d("2027-03-06 08:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva no domingo", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-07 08:00"), d("2027-03-07 10:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que começa em um dia e termina no dia seguinte", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-05 21:00"), d("2027-03-06 08:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que termina exatamente às 22h01", () => {
      const resultado = reservar("prof1", "INF1", d("2027-03-03 18:00"), d("2027-03-03 22:01"));

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06: Conflitos de horário
  // -------------------------------------------------------------------------

  describe("HU-06 - Conflitos entre reservas", () => {
    test("deve recusar uma reserva que se sobrepõe parcialmente a outra", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = reservar("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar uma reserva que começa antes e termina durante outra reserva", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = reservar("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar uma reserva que começa exatamente quando a anterior termina", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = reservar("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar uma reserva que termina exatamente quando a anterior começa", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = reservar("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservas simultâneas em laboratórios diferentes", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = reservar("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservar novamente o horário de uma reserva cancelada", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const cancelamento = cancelar("prof1", reserva.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = reservar("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(novaReserva.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07: Limite de três reservas futuras por pessoa
  // -------------------------------------------------------------------------

  describe("HU-07 - Limite de reservas futuras por usuário", () => {
    test("deve permitir que um professor faça três reservas futuras", () => {
      const primeira = reservar("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      const segunda = reservar("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      const terceira = reservar("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
    });

    test("deve recusar a quarta reserva futura do mesmo professor", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));

      const resultado = reservar("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 09:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que outro professor reserve mesmo quando o primeiro atingiu o limite", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));

      const resultado = reservar("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir nova reserva depois que o professor cancela uma das três reservas futuras", () => {
      const primeira = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );
      reservarComSucesso("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));

      const cancelamento = cancelar("prof1", primeira.id);
      expect(cancelamento.ok).toBe(true);

      const resultado = reservar("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve desconsiderar reservas que já começaram no limite de três reservas futuras", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      reservarComSucesso("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));

      agora = d("2027-03-03 08:30");

      const resultado = reservar("prof1", "INF2", d("2027-03-08 08:00"), d("2027-03-08 09:00"));

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08: Cancelamento de reservas
  // -------------------------------------------------------------------------

  describe("HU-08 - Cancelamento de reservas", () => {
    test("deve permitir que o próprio usuário cancele sua reserva com exatamente duas horas de antecedência", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 08:00");

      const resultado = cancelar("prof1", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar o cancelamento pelo próprio usuário quando faltar menos de duas horas", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 08:01");

      const resultado = cancelar("prof1", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que um professor cancele a reserva de outro professor", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = cancelar("prof2", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir que a coordenação cancele uma reserva com menos de duas horas de antecedência", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 09:00");

      const resultado = cancelar("coord", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a coordenação cancele uma reserva que já começou", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 10:30");

      const resultado = cancelar("coord", reserva.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar o cancelamento de uma reserva por usuário inexistente", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = cancelar("usuario-inexistente", reserva.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar o cancelamento de uma reserva inexistente", () => {
      const resultado = cancelar("prof1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar o cancelamento de uma reserva que já foi cancelada", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const primeiroCancelamento = cancelar("prof1", reserva.id);
      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = cancelar("prof1", reserva.id);

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09: Notificação ao técnico responsável
  // -------------------------------------------------------------------------

  describe("HU-09 - Notificações de cancelamento", () => {
    test("deve notificar o técnico do laboratório quando uma reserva é cancelada", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = cancelar("prof1", reserva.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("deve notificar o técnico correspondente ao laboratório cancelado", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const resultado = cancelar("prof1", reserva.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("não deve enviar notificação quando o cancelamento é recusado", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      agora = d("2027-03-03 09:00");

      const resultado = cancelar("prof2", reserva.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificação quando o cancelamento é feito para uma reserva inexistente", () => {
      const resultado = cancelar("coord", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU-10: Consulta de reservas por laboratório e data
  // -------------------------------------------------------------------------

  describe("HU-10 - Consulta de reservas", () => {
    test("deve retornar as reservas de um laboratório em ordem crescente de horário de início", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 15:00"));
      reservarComSucesso("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(3);
      expect(reservas[0].inicio.getTime()).toBe(d("2027-03-03 08:00").getTime());
      expect(reservas[1].inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
      expect(reservas[2].inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
    });

    test("não deve retornar reservas canceladas", () => {
      const reserva = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      const cancelamento = cancelar("prof1", reserva.id);
      expect(cancelamento.ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(0);
    });

    test("não deve retornar reservas de outros laboratórios", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      reservarComSucesso("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(1);
      expect(reservas[0].laboratorioId).toBe("INF1");
    });

    test("não deve retornar reservas de outros dias", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      reservarComSucesso("prof2", "INF1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(1);
      expect(reservas[0].inicio.getDate()).toBe(3);
    });

    test("deve retornar uma lista vazia quando não existem reservas para o laboratório e dia consultados", () => {
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toEqual([]);
    });

    test("deve retornar uma lista vazia quando o laboratório consultado não possui reservas ativas", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const reservas = sistema.listarReservas("QUI", d("2027-03-03 00:00"));

      expect(reservas).toEqual([]);
    });

    test("deve retornar somente as reservas ativas quando há reservas canceladas e ativas no mesmo dia", () => {
      const primeira = reservarComSucesso(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );
      reservarComSucesso("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

      const cancelamento = cancelar("prof1", primeira.id);
      expect(cancelamento.ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(1);
      expect(reservas[0].inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
    });

    test("deve permitir consultar reservas de diferentes laboratórios independentemente", () => {
      reservarComSucesso("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      reservarComSucesso("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      reservarComSucesso("mon1", "QUI", d("2027-03-03 14:00"), d("2027-03-03 15:00"));

      const reservasINF1 = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const reservasINF2 = sistema.listarReservas("INF2", d("2027-03-03 00:00"));
      const reservasQUI = sistema.listarReservas("QUI", d("2027-03-03 00:00"));

      expect(reservasINF1).toHaveLength(1);
      expect(reservasINF2).toHaveLength(1);
      expect(reservasQUI).toHaveLength(1);
    });
  });
});

```
