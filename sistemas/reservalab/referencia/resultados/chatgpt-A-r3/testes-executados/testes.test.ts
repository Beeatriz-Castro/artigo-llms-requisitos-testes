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
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  describe("Solicitação de reservas", () => {
    test("permite que um professor solicite uma reserva válida", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa solicitação de usuário inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa solicitação para laboratório inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INEXISTENTE",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva com duração superior a quatro horas para professor", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 13:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite reserva com duração exatamente igual a quatro horas para professor", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com duração igual a zero", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva cujo término é anterior ao início", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva com menos de 24 horas de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite reserva com exatamente 24 horas de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva com mais de 30 dias de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite reserva com exatamente 30 dias de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva iniciada fora do horário de funcionamento", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:00"),
        d("2027-03-03 08:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que termina depois do horário de funcionamento", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite reserva que termina exatamente às 22h em dia útil", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 18:00"),
        d("2027-03-03 22:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite reserva dentro do horário de funcionamento aos sábados", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva que ultrapassa o horário de funcionamento de sábado", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 11:00"),
        d("2027-03-06 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva aos domingos", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Reservas de monitores", () => {
    test("permite que monitor reserve laboratório de informática por até duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de monitor em laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de monitor com duração superior a duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de monitor com duração superior a duas horas mesmo em laboratório de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite reserva de monitor com duração exatamente igual a duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("Conflitos de horários", () => {
    test("recusa reservas com horários conflitantes no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(segunda.ok).toBe(false);
    });

    test("recusa reservas parcialmente sobrepostas no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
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

    test("permite reservas consecutivas quando a primeira termina no início da segunda", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );

      expect(segunda.ok).toBe(true);
    });

    test("permite reservas no mesmo horário em laboratórios diferentes", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(segunda.ok).toBe(true);
    });

    test("não considera reserva cancelada como conflito de horário", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);
      if (!primeira.ok) return;

      const cancelamento = sistema.cancelarReserva("prof1", primeira.valor.id);
      expect(cancelamento.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(segunda.ok).toBe(true);
    });
  });

  describe("Limite de reservas futuras", () => {
    test("permite até três reservas futuras ativas para o mesmo usuário", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 11:00"),
        d("2027-03-03 12:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
    });

    test("recusa uma quarta reserva futura ativa para o mesmo usuário", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 11:00"),
        d("2027-03-03 12:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 09:00"),
        d("2027-03-04 10:00"),
      );

      expect(quarta.ok).toBe(false);
    });

    test("permite nova reserva após cancelamento de uma reserva futura", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 11:00"),
        d("2027-03-03 12:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
      if (!primeira.ok) return;

      const cancelamento = sistema.cancelarReserva("prof1", primeira.valor.id);
      expect(cancelamento.ok).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 09:00"),
        d("2027-03-04 10:00"),
      );

      expect(quarta.ok).toBe(true);
    });

    test("não contabiliza reservas de outros usuários no limite individual", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 11:00"),
        d("2027-03-03 12:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);

      const reservaOutroUsuario = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-04 09:00"),
        d("2027-03-04 10:00"),
      );

      expect(reservaOutroUsuario.ok).toBe(true);
    });
  });

  describe("Cancelamento de reservas", () => {
    test("permite que o solicitante cancele sua reserva com antecedência superior a duas horas", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("permite que o solicitante cancele exatamente duas horas antes do início", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 07:00");

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("recusa cancelamento pelo solicitante com menos de duas horas de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 07:01");

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento de reserva por usuário que não é o solicitante", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("prof2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("permite que a coordenação cancele uma reserva a qualquer momento", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 08:30");

      const resultado = sistema.cancelarReserva("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("permite que a coordenação cancele uma reserva mesmo após seu início", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 10:00");

      const resultado = sistema.cancelarReserva("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("recusa cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("prof1", "RESERVA_INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });

    test("recusa cancelamento por usuário inexistente", () => {
      const resultado = sistema.cancelarReserva("inexistente", "RESERVA_INEXISTENTE");

      expect(resultado.ok).toBe(false);
    });

    test("recusa o cancelamento de uma reserva já cancelada", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const primeiroCancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(segundoCancelamento.ok).toBe(false);
    });

    test("envia notificação ao técnico responsável após cancelamento pelo solicitante", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("envia notificação ao técnico responsável após cancelamento pela coordenação", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("coord", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });

    test("envia notificação para o técnico do laboratório correspondente", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });

    test("não envia notificação quando o cancelamento é recusado", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-03 08:00");

      const resultado = sistema.cancelarReserva("prof2", reserva.valor.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("Consulta da agenda diária", () => {
    test("lista as reservas ativas de um laboratório em determinada data", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 12:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(2);
    });

    test("retorna as reservas em ordem cronológica", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(2);
      expect(reservas[0].inicio.getTime()).toBeLessThan(reservas[1].inicio.getTime());
    });

    test("não apresenta reservas canceladas na agenda diária", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(0);
    });

    test("não apresenta reservas de outros laboratórios", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(0);
    });

    test("não apresenta reservas de outras datas", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 09:00"),
        d("2027-03-04 11:00"),
      );

      expect(reserva.ok).toBe(true);

      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toHaveLength(0);
    });

    test("retorna uma lista vazia quando não existem reservas para o laboratório e data", () => {
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(reservas).toEqual([]);
    });
  });
});
