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
  inicio = "2027-03-02 10:00",
  fim = "2027-03-02 11:00",
) => sistema.solicitarReserva(
  usuarioId,
  laboratorioId,
  d(inicio),
  d(fim),
);

const cancelar = (usuarioId: string, reservaId: string) =>
  sistema.cancelarReserva(usuarioId, reservaId);

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {

  // HU-01: Permissões para solicitar reservas

  describe("HU-01 - Permissões de reserva", () => {
    test("professor pode reservar um laboratório disponível", () => {
      const resultado = reservar("prof1");

      expect(resultado.ok).toBe(true);
    });

    test("monitor pode reservar um laboratório de informática", () => {
      const resultado = reservar("mon1");

      expect(resultado.ok).toBe(true);
    });

    test("coordenação não pode solicitar reservas", () => {
      const resultado = reservar("coord");

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-02: Duração máxima de quatro horas

  describe("HU-02 - Duração máxima das reservas", () => {
    test("aceita reserva de exatamente quatro horas", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 14:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com duração superior a quatro horas", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 14:01",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-03: Restrições específicas para monitores

  describe("HU-03 - Reservas de monitores", () => {
    test("monitor pode reservar laboratório de informática por duas horas", () => {
      const resultado = reservar(
        "mon1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("monitor não pode reservar laboratório de informática por mais de duas horas", () => {
      const resultado = reservar(
        "mon1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 12:01",
      );

      expect(resultado.ok).toBe(false);
    });

    test("monitor não pode reservar laboratório que não seja de informática", () => {
      const resultado = reservar(
        "mon1",
        "QUI",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("professor pode reservar laboratório que não seja de informática por três horas", () => {
      const resultado = reservar(
        "prof1",
        "QUI",
        "2027-03-02 10:00",
        "2027-03-02 13:00",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU-04: Antecedência mínima e máxima

  describe("HU-04 - Antecedência das reservas", () => {
    test("aceita reserva com exatamente 24 horas de antecedência", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 08:00",
        "2027-03-02 09:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com menos de 24 horas de antecedência", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 07:59",
        "2027-03-02 08:59",
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva com exatamente 30 dias de antecedência", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-31 08:00",
        "2027-03-31 09:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com mais de 30 dias de antecedência", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-31 08:01",
        "2027-03-31 09:01",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-05: Horário de funcionamento dos laboratórios

  describe("HU-05 - Horário de funcionamento", () => {
    test.skip("aceita reserva de segunda a sexta começando às 7h", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 07:00",
        "2027-03-02 09:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva de segunda a sexta terminando às 22h", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 20:00",
        "2027-03-02 22:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva que começa antes das 7h em dia de semana", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 06:59",
        "2027-03-02 08:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que termina depois das 22h em dia de semana", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 21:00",
        "2027-03-02 22:01",
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva de sábado dentro do horário de funcionamento", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-06 08:00",
        "2027-03-06 12:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de sábado que termina depois do meio-dia", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-06 11:00",
        "2027-03-06 12:01",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reservas aos domingos", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-07 08:00",
        "2027-03-07 09:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que começa em um dia e termina no seguinte", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 21:00",
        "2027-03-03 01:00",
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-06: Conflitos de horário

  describe("HU-06 - Conflitos entre reservas", () => {
    test("recusa reserva que se sobrepõe parcialmente a outra no mesmo laboratório", () => {
      reservar("prof1", "INF1", "2027-03-02 10:00", "2027-03-02 12:00");

      const resultado = reservar(
        "prof2",
        "INF1",
        "2027-03-02 11:00",
        "2027-03-02 13:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que começa antes de outra e termina durante ela", () => {
      reservar("prof1", "INF1", "2027-03-02 10:00", "2027-03-02 12:00");

      const resultado = reservar(
        "prof2",
        "INF1",
        "2027-03-02 09:00",
        "2027-03-02 11:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que começa durante outra e termina depois dela", () => {
      reservar("prof1", "INF1", "2027-03-02 10:00", "2027-03-02 12:00");

      const resultado = reservar(
        "prof2",
        "INF1",
        "2027-03-02 11:00",
        "2027-03-02 13:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva totalmente contida em outra", () => {
      reservar("prof1", "INF1", "2027-03-02 10:00", "2027-03-02 13:00");

      const resultado = reservar(
        "prof2",
        "INF1",
        "2027-03-02 11:00",
        "2027-03-02 12:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que contém integralmente outra", () => {
      reservar("prof1", "INF1", "2027-03-02 11:00", "2027-03-02 12:00");

      const resultado = reservar(
        "prof2",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 13:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva que começa exatamente quando a anterior termina", () => {
      reservar("prof1", "INF1", "2027-03-02 10:00", "2027-03-02 12:00");

      const resultado = reservar(
        "prof2",
        "INF1",
        "2027-03-02 12:00",
        "2027-03-02 13:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva que termina exatamente quando a anterior começa", () => {
      reservar("prof1", "INF1", "2027-03-02 10:00", "2027-03-02 12:00");

      const resultado = reservar(
        "prof2",
        "INF1",
        "2027-03-02 08:00",
        "2027-03-02 10:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita reservas simultâneas em laboratórios diferentes", () => {
      reservar("prof1", "INF1", "2027-03-02 10:00", "2027-03-02 12:00");

      const resultado = reservar(
        "prof2",
        "INF2",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita nova reserva no horário de uma reserva cancelada", () => {
      const primeira = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(primeira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = cancelar("prof1", primeira.valor.id);

      expect(cancelamento.ok).toBe(true);

      const segunda = reservar(
        "prof2",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 12:00",
      );

      expect(segunda.ok).toBe(true);
    });
  });

  // HU-07: Limite de três reservas futuras por pessoa

  describe("HU-07 - Limite de reservas futuras por usuário", () => {
    test("recusa a quarta reserva futura de um mesmo professor", () => {
      const primeira = reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 09:00");
      const segunda = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 09:00");
      const terceira = reservar("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 09:00");

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);

      const quarta = reservar("prof1", "INF1", "2027-03-05 08:00", "2027-03-05 09:00");

      expect(quarta.ok).toBe(false);
    });

    test("permite que outro professor reserve mesmo quando o primeiro atingiu o limite", () => {
      reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 09:00");
      reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 09:00");
      reservar("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 09:00");

      const resultado = reservar(
        "prof2",
        "INF1",
        "2027-03-05 08:00",
        "2027-03-05 09:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite nova reserva depois que o usuário cancela uma das três reservas", () => {
      const primeira = reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 09:00");
      reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 09:00");
      reservar("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 09:00");

      expect(primeira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = cancelar("prof1", primeira.valor.id);

      expect(cancelamento.ok).toBe(true);

      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-05 08:00",
        "2027-03-05 09:00",
      );

      expect(resultado.ok).toBe(true);
    });

    test("não conta reserva que já começou no limite de reservas futuras", () => {
      reservar("prof1", "INF1", "2027-03-02 09:00", "2027-03-02 10:00");
      reservar("prof1", "INF1", "2027-03-03 09:00", "2027-03-03 10:00");
      reservar("prof1", "INF1", "2027-03-04 09:00", "2027-03-04 10:00");

      agora = d("2027-03-02 09:30");

      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-05 09:00",
        "2027-03-05 10:00",
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU-08: Cancelamento de reservas

  describe("HU-08 - Cancelamento de reservas", () => {
    test("permite que o próprio solicitante cancele exatamente duas horas antes do início", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 08:00");

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("recusa cancelamento pelo solicitante com menos de duas horas de antecedência", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 08:01");

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento de reserva de outro professor", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("prof2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("permite que a coordenação cancele uma reserva com menos de duas horas de antecedência", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 08:30");

      const resultado = cancelar("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("permite que a coordenação cancele uma reserva que já começou", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 10:30");

      const resultado = cancelar("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("não permite que um professor cancele uma reserva depois que ela começou", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 10:01");

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });
  });

  // HU-09: Notificações aos técnicos

  describe("HU-09 - Notificações aos técnicos", () => {
    test("notifica o técnico do laboratório quando uma reserva é cancelada", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("notifica o técnico correto de acordo com o laboratório da reserva", () => {
      const reserva = reservar(
        "prof1",
        "QUI",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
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

    test("não envia notificação quando o cancelamento é recusado", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      agora = d("2027-03-02 08:30");

      const resultado = cancelar("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando outro professor tenta cancelar a reserva", () => {
      const reserva = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(reserva.ok).toBe(true);

      if (!reserva.ok) return;

      const resultado = cancelar("prof2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10: Consulta de reservas por laboratório e data

  describe("HU-10 - Consulta de reservas", () => {
    test.skip("lista as reservas de um laboratório em ordem crescente de horário de início", () => {
      reservar("prof1", "INF1", "2027-03-02 14:00", "2027-03-02 15:00");
      reservar("prof2", "INF1", "2027-03-02 08:00", "2027-03-02 09:00");
      reservar("prof1", "INF1", "2027-03-02 11:00", "2027-03-02 12:00");

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(3);
      expect(resultado[0].inicio.getTime()).toBe(d("2027-03-02 08:00").getTime());
      expect(resultado[1].inicio.getTime()).toBe(d("2027-03-02 11:00").getTime());
      expect(resultado[2].inicio.getTime()).toBe(d("2027-03-02 14:00").getTime());
    });

    test.skip("não apresenta reservas canceladas na consulta", () => {
      const primeira = reservar(
        "prof1",
        "INF1",
        "2027-03-02 08:00",
        "2027-03-02 09:00",
      );

      reservar(
        "prof2",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
      );

      expect(primeira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = cancelar("prof1", primeira.valor.id);

      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(1);
      expect(resultado[0].inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
    });

    test.skip("não apresenta reservas de outros laboratórios", () => {
      reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 09:00");
      reservar("prof2", "INF2", "2027-03-02 10:00", "2027-03-02 11:00");
      reservar("prof1", "QUI", "2027-03-02 12:00", "2027-03-02 13:00");

      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toHaveLength(1);
      expect(resultado[0].laboratorioId).toBe("INF1");
    });

    test.skip("não apresenta reservas de outros dias", () => {
      reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 09:00");
      reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 11:00");
      reservar("prof1", "INF1", "2027-03-04 12:00", "2027-03-04 13:00");

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
      expect(resultado[0].inicio.getDate()).toBe(3);
    });

    test("retorna uma lista vazia quando não existem reservas para o laboratório e a data", () => {
      const resultado = sistema.listarReservas("INF1", d("2027-03-02"));

      expect(resultado).toEqual([]);
    });

    test.skip("consulta corretamente reservas de um laboratório sem misturar com as de outro", () => {
      reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 09:00");
      reservar("prof2", "INF2", "2027-03-02 10:00", "2027-03-02 11:00");

      const resultado = sistema.listarReservas("INF2", d("2027-03-02"));

      expect(resultado).toHaveLength(1);
      expect(resultado[0].laboratorioId).toBe("INF2");
    });
  });

  // Validações adicionais da interface

  describe("Validações de dados e horários", () => {
    test("recusa reserva com horário de início igual ao horário de fim", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 10:00",
        "2027-03-02 10:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva cujo horário de fim seja anterior ao horário de início", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-03-02 12:00",
        "2027-03-02 10:00",
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva com data de início no passado", () => {
      const resultado = reservar(
        "prof1",
        "INF1",
        "2027-02-28 10:00",
        "2027-02-28 11:00",
      );

      expect(resultado.ok).toBe(false);
    });
  });
});
