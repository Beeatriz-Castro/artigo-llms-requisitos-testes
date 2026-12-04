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

describe("ReservaLab - solicitação de reservas", () => {
  test("deve permitir que um professor solicite uma reserva válida", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(resultado.ok).toBe(true);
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
      "INEXISTENTE",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(resultado.ok).toBe(false);
  });

  test("deve recusar reserva com início igual ou posterior ao término", () => {
    const resultado1 = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 12:00"),
      d("2027-03-03 12:00"),
    );

    const resultado2 = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 13:00"),
      d("2027-03-03 12:00"),
    );

    expect(resultado1.ok).toBe(false);
    expect(resultado2.ok).toBe(false);
  });

  test("deve recusar reserva com dados de data inválidos", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      new Date("data inválida"),
      d("2027-03-03 12:00"),
    );

    expect(resultado.ok).toBe(false);
  });

  test("deve recusar reserva com duração superior a quatro horas para professor", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 08:00"),
      d("2027-03-03 12:01"),
    );

    expect(resultado.ok).toBe(false);
  });

  test("deve permitir reserva com duração exatamente quatro horas", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 08:00"),
      d("2027-03-03 12:00"),
    );

    expect(resultado.ok).toBe(true);
  });

  test("deve permitir reserva com duração inferior a quatro horas", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 08:00"),
      d("2027-03-03 10:00"),
    );

    expect(resultado.ok).toBe(true);
  });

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
      d("2027-03-03 08:00"),
      d("2027-03-03 10:00"),
    );

    expect(resultado.ok).toBe(true);
  });

  test.skip("deve recusar reserva para mais de 30 dias à frente", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-31 08:00"),
      d("2027-03-31 10:00"),
    );

    expect(resultado.ok).toBe(false);
  });

  test.skip("deve permitir reserva para exatamente 30 dias à frente", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-31 08:00"),
      d("2027-03-31 10:00"),
    );

    agora = d("2027-03-01 08:00");

    const resultadoCorrigido = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-31 08:00"),
      d("2027-03-31 10:00"),
    );

    expect(resultado.ok).toBe(false);
    expect(resultadoCorrigido.ok).toBe(true);
  });
});

describe("ReservaLab - horários de funcionamento", () => {
  test("deve permitir reserva de segunda a sexta dentro do horário de funcionamento", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 07:00"),
      d("2027-03-03 11:00"),
    );

    expect(resultado.ok).toBe(true);
  });

  test("deve permitir reserva que termine exatamente às 22h em dia útil", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 18:00"),
      d("2027-03-03 22:00"),
    );

    expect(resultado.ok).toBe(true);
  });

  test("deve recusar reserva que comece antes das 7h", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 06:59"),
      d("2027-03-03 09:00"),
    );

    expect(resultado.ok).toBe(false);
  });

  test("deve recusar reserva que termine depois das 22h em dia útil", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 19:00"),
      d("2027-03-03 22:01"),
    );

    expect(resultado.ok).toBe(false);
  });

  test("deve permitir reserva aos sábados dentro do horário de funcionamento", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-06 08:00"),
      d("2027-03-06 12:00"),
    );

    expect(resultado.ok).toBe(true);
  });

  test("deve recusar reserva aos sábados que termine depois das 12h", () => {
    const resultado = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-06 09:00"),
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

describe("ReservaLab - reservas de monitores", () => {
  test("deve permitir monitor reservar laboratório de informática por até duas horas", () => {
    const resultado = sistema.solicitarReserva(
      "mon1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(resultado.ok).toBe(true);
  });

  test("deve recusar reserva de monitor em laboratório que não seja de informática", () => {
    const resultado = sistema.solicitarReserva(
      "mon1",
      "QUI",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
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

  test("deve recusar reserva de coordenadora em nome próprio", () => {
    const resultado = sistema.solicitarReserva(
      "coord",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(resultado.ok).toBe(false);
  });
});

describe("ReservaLab - conflitos entre reservas", () => {
  test("deve recusar reservas com horários sobrepostos no mesmo laboratório", () => {
    const primeira = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    const segunda = sistema.solicitarReserva(
      "prof2",
      "INF1",
      d("2027-03-03 11:00"),
      d("2027-03-03 13:00"),
    );

    expect(primeira.ok).toBe(true);
    expect(segunda.ok).toBe(false);
  });

  test("deve permitir reservas em laboratórios diferentes no mesmo horário", () => {
    const primeira = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    const segunda = sistema.solicitarReserva(
      "prof2",
      "INF2",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(primeira.ok).toBe(true);
    expect(segunda.ok).toBe(true);
  });

  test("deve permitir reservas consecutivas sem sobreposição", () => {
    const primeira = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    const segunda = sistema.solicitarReserva(
      "prof2",
      "INF1",
      d("2027-03-03 12:00"),
      d("2027-03-03 14:00"),
    );

    expect(primeira.ok).toBe(true);
    expect(segunda.ok).toBe(true);
  });
});

describe("ReservaLab - limite de reservas futuras", () => {
  test("deve permitir até três reservas futuras para o mesmo usuário", () => {
    const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
    const r2 = sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 09:00"), d("2027-03-03 10:00"));
    const r3 = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);
    expect(r3.ok).toBe(true);
  });

  test("deve recusar a quarta reserva futura do mesmo usuário", () => {
    sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
    sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 09:00"), d("2027-03-03 10:00"));
    sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

    const quarta = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-04 08:00"),
      d("2027-03-04 09:00"),
    );

    expect(quarta.ok).toBe(false);
  });

  test("deve permitir nova reserva quando uma reserva anterior já começou", () => {
    sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 09:00"));
    sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
    sistema.solicitarReserva("prof1", "QUI", d("2027-03-04 08:00"), d("2027-03-04 09:00"));

    agora = d("2027-03-02 08:00");

    const nova = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-05 08:00"),
      d("2027-03-05 09:00"),
    );

    expect(nova.ok).toBe(true);
  });

  test("deve permitir nova reserva após cancelamento de uma reserva futura", () => {
    const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
    sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 09:00"), d("2027-03-03 10:00"));
    sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

    if (r1.ok) {
      const cancelamento = sistema.cancelarReserva("prof1", r1.valor.id);
      expect(cancelamento.ok).toBe(true);
    }

    const nova = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-04 08:00"),
      d("2027-03-04 09:00"),
    );

    expect(nova.ok).toBe(true);
  });
});

describe("ReservaLab - cancelamento de reservas", () => {
  test("deve permitir que o solicitante cancele sua própria reserva com antecedência superior a duas horas", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
    }
  });

  test("deve permitir cancelamento exatamente duas horas antes do início", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      agora = d("2027-03-03 08:00");
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
    }
  });

  test("deve recusar cancelamento com menos de duas horas de antecedência pelo solicitante", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      agora = d("2027-03-03 08:01");
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(cancelamento.ok).toBe(false);
    }
  });

  test("deve impedir que um usuário cancele a reserva de outra pessoa", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      const cancelamento = sistema.cancelarReserva("prof2", reserva.valor.id);
      expect(cancelamento.ok).toBe(false);
    }
  });

  test("deve permitir que a coordenação cancele uma reserva a qualquer momento", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      agora = d("2027-03-03 09:59");
      const cancelamento = sistema.cancelarReserva("coord", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
    }
  });

  test("deve recusar cancelamento de reserva inexistente", () => {
    const resultado = sistema.cancelarReserva("prof1", "RESERVA_INEXISTENTE");

    expect(resultado.ok).toBe(false);
  });

  test("deve recusar cancelamento por usuário inexistente", () => {
    const resultado = sistema.cancelarReserva("inexistente", "RESERVA_INEXISTENTE");

    expect(resultado.ok).toBe(false);
  });

  test("deve recusar cancelamento de reserva já cancelada", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      const primeiro = sistema.cancelarReserva("prof1", reserva.valor.id);
      const segundo = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(false);
    }
  });

  test("deve enviar notificação ao técnico quando o solicitante cancelar uma reserva", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    }
  });

  test("deve enviar notificação ao técnico quando a coordenação cancelar uma reserva", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      const cancelamento = sistema.cancelarReserva("coord", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    }
  });
});

describe("ReservaLab - consulta de reservas diárias", () => {
  test.skip("deve retornar as reservas de um laboratório em ordem cronológica", () => {
    const primeira = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 14:00"),
      d("2027-03-03 15:00"),
    );

    const segunda = sistema.solicitarReserva(
      "prof2",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 11:00"),
    );

    expect(primeira.ok).toBe(true);
    expect(segunda.ok).toBe(true);

    const reservas = sistema.listarReservas("INF1", d("2027-03-03"));

    expect(reservas).toHaveLength(2);
    expect(reservas[0].inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
    expect(reservas[1].inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
  });

  test("não deve apresentar reservas canceladas na consulta diária", () => {
    const reserva = sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    expect(reserva.ok).toBe(true);

    if (reserva.ok) {
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
    }

    const reservas = sistema.listarReservas("INF1", d("2027-03-03"));

    expect(reservas).toHaveLength(0);
  });

  test("deve retornar lista vazia quando não houver reservas no dia", () => {
    const reservas = sistema.listarReservas("INF1", d("2027-03-03"));

    expect(reservas).toEqual([]);
  });

  test.skip("não deve misturar reservas de laboratórios diferentes", () => {
    sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    sistema.solicitarReserva(
      "prof2",
      "INF2",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    const reservas = sistema.listarReservas("INF1", d("2027-03-03"));

    expect(reservas).toHaveLength(1);
    expect(reservas[0].laboratorioId).toBe("INF1");
  });

  test.skip("deve consultar somente as reservas da data informada", () => {
    sistema.solicitarReserva(
      "prof1",
      "INF1",
      d("2027-03-03 10:00"),
      d("2027-03-03 12:00"),
    );

    const reservas = sistema.listarReservas("INF1", d("2027-03-04"));

    expect(reservas).toHaveLength(0);
  });
});
