// SUÍTE DE REFERÊNCIA — escrita pela pesquisadora a partir do gabarito.
// Serve para: (1) confirmar que a implementação segue o gabarito;
// (2) mostrar o escore de mutação máximo possível; (3) identificar mutantes equivalentes.
// Cada "describe" corresponde a um requisito do gabarito (RF01–RF10).

import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

// "2027-03-01 08:00" -> Date no fuso local. 01/03/2027 é uma segunda-feira.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

const laboratorios: Laboratorio[] = [
  { id: "INF1", nome: "Informática 1", tipo: "INFORMATICA", emailTecnico: "tec.inf1@ufc.br" },
  { id: "INF2", nome: "Informática 2", tipo: "INFORMATICA", emailTecnico: "tec.inf2@ufc.br" },
  { id: "QUI", nome: "Química", tipo: "QUIMICA", emailTecnico: "tec.qui@ufc.br" },
  { id: "ELE1", nome: "Eletrônica 1", tipo: "ELETRONICA", emailTecnico: "tec.ele1@ufc.br" },
];

const usuarios: Usuario[] = [
  { id: "prof1", nome: "Prof. Ana", perfil: "PROFESSOR" },
  { id: "prof2", nome: "Prof. Bruno", perfil: "PROFESSOR" },
  { id: "mon1", nome: "Carla (monitora)", perfil: "MONITOR" },
  { id: "coord", nome: "Profa. Helena", perfil: "COORDENACAO" },
];

let agora: Date;
let notificador: Notificador & { notificar: jest.Mock };
let sistema: SistemaReservas;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira
  notificador = { notificar: jest.fn() };
  sistema = new SistemaReservas({
    laboratorios,
    usuarios,
    notificador,
    relogio: { agora: () => agora },
  });
});

describe("RF01 - solicitar reserva", () => {
  test("professor faz uma reserva válida, que fica ativa", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valor.status).toBe("ATIVA");
    expect(r.valor.usuarioId).toBe("prof1");
    expect(r.valor.laboratorioId).toBe("INF1");
    expect(r.valor.inicio).toEqual(d("2027-03-03 08:00"));
    expect(r.valor.fim).toEqual(d("2027-03-03 10:00"));
  });

  test("a coordenação não faz reservas", () => {
    const r = sistema.solicitarReserva("coord", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
    expect(r.ok).toBe(false);
  });

  test("recusa usuário inexistente", () => {
    expect(sistema.solicitarReserva("x", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(false);
  });

  test("recusa laboratório inexistente", () => {
    expect(sistema.solicitarReserva("prof1", "X", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(false);
  });

  test("recusa fim antes do início ou igual ao início", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 08:00")).ok).toBe(false);
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 10:00")).ok).toBe(false);
  });
});

describe("RF02 - duração máxima de 4 horas", () => {
  test("aceita exatamente 4 horas", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:00")).ok).toBe(true);
  });

  test("recusa mais de 4 horas", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 12:01")).ok).toBe(false);
  });
});

describe("RF03 - regras para monitores", () => {
  test("monitor reserva laboratório de informática por 2 horas", () => {
    expect(sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
  });

  test("monitor não reserva mais de 2 horas", () => {
    expect(sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:01")).ok).toBe(false);
  });

  test("monitor não reserva laboratório que não é de informática", () => {
    expect(sistema.solicitarReserva("mon1", "QUI", d("2027-03-03 08:00"), d("2027-03-03 09:00")).ok).toBe(false);
  });

  test("as regras de monitor não se aplicam a professores", () => {
    expect(sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 08:00"), d("2027-03-03 11:00")).ok).toBe(true);
  });
});

describe("RF04 - antecedência mínima de 24 horas e máxima de 30 dias", () => {
  test("aceita exatamente 24 horas de antecedência", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 09:00")).ok).toBe(true);
  });

  test("recusa menos de 24 horas de antecedência", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:59"), d("2027-03-02 09:00")).ok).toBe(false);
  });

  test("aceita exatamente 30 dias de antecedência", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 09:00")).ok).toBe(true);
  });

  test("recusa mais de 30 dias de antecedência", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:01"), d("2027-03-31 09:00")).ok).toBe(false);
  });
});

describe("RF05 - horário de funcionamento", () => {
  test("dia de semana: aceita de 7h a 9h e de 20h a 22h", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 07:00"), d("2027-03-03 09:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:00")).ok).toBe(true);
  });

  test("dia de semana: recusa início antes das 7h", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 06:30"), d("2027-03-03 08:00")).ok).toBe(false);
  });

  test("dia de semana: recusa fim depois das 22h", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 21:00"), d("2027-03-03 22:01")).ok).toBe(false);
  });

  test("recusa reserva que atravessa a meia-noite", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 21:00"), d("2027-03-04 01:00")).ok).toBe(false);
  });

  test("sábado: aceita das 8h ao meio-dia", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00")).ok).toBe(true);
  });

  test("sábado: recusa fim depois do meio-dia", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 11:00"), d("2027-03-06 12:01")).ok).toBe(false);
  });

  test("domingo: recusa qualquer horário", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 08:00"), d("2027-03-07 10:00")).ok).toBe(false);
  });
});

describe("RF06 - conflito de horário", () => {
  beforeEach(() => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
  });

  test("recusa horário sobreposto no mesmo laboratório", () => {
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00")).ok).toBe(false);
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00")).ok).toBe(false);
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 13:00")).ok).toBe(false);
  });

  test("aceita reserva que começa quando a outra termina", () => {
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00")).ok).toBe(true);
  });

  test("aceita reserva que termina quando a outra começa", () => {
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
  });

  test("aceita o mesmo horário em outro laboratório", () => {
    expect(sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
  });

  test("reserva cancelada não bloqueia o horário", () => {
    expect(sistema.cancelarReserva("prof1", "R1").ok).toBe(true);
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
  });
});

describe("RF07 - no máximo 3 reservas futuras por pessoa", () => {
  beforeEach(() => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 09:00"), d("2027-03-02 10:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 09:00"), d("2027-03-03 10:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 09:00"), d("2027-03-04 10:00")).ok).toBe(true);
  });

  test("recusa a quarta reserva futura", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 09:00"), d("2027-03-05 10:00")).ok).toBe(false);
  });

  test("o limite é por pessoa", () => {
    expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-05 09:00"), d("2027-03-05 10:00")).ok).toBe(true);
  });

  test("cancelar uma reserva libera o limite", () => {
    expect(sistema.cancelarReserva("prof1", "R1").ok).toBe(true);
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 09:00"), d("2027-03-05 10:00")).ok).toBe(true);
  });

  test("reserva que já começou deixa de contar", () => {
    agora = d("2027-03-02 09:00"); // início exato da primeira reserva
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 09:00"), d("2027-03-05 10:00")).ok).toBe(true);
  });
});

describe("RF08 - cancelamento", () => {
  beforeEach(() => {
    expect(sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00")).ok).toBe(true);
  });

  test("quem reservou cancela com exatamente 2 horas de antecedência", () => {
    agora = d("2027-03-03 08:00");
    const r = sistema.cancelarReserva("prof1", "R1");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.valor.status).toBe("CANCELADA");
  });

  test("quem reservou não cancela com menos de 2 horas", () => {
    agora = d("2027-03-03 08:01");
    expect(sistema.cancelarReserva("prof1", "R1").ok).toBe(false);
  });

  test("outra pessoa não pode cancelar", () => {
    expect(sistema.cancelarReserva("prof2", "R1").ok).toBe(false);
  });

  test("a coordenação cancela a qualquer momento", () => {
    agora = d("2027-03-03 10:30");
    expect(sistema.cancelarReserva("coord", "R1").ok).toBe(true);
  });

  test("não cancela reserva já cancelada", () => {
    expect(sistema.cancelarReserva("prof1", "R1").ok).toBe(true);
    expect(sistema.cancelarReserva("prof1", "R1").ok).toBe(false);
  });

  test("recusa reserva ou usuário inexistente", () => {
    expect(sistema.cancelarReserva("prof1", "R99").ok).toBe(false);
    expect(sistema.cancelarReserva("x", "R1").ok).toBe(false);
  });
});

describe("RF09 - aviso ao técnico no cancelamento", () => {
  beforeEach(() => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00")).ok).toBe(true);
    expect(sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00")).ok).toBe(true);
  });

  test("avisa o técnico do laboratório da reserva cancelada", () => {
    expect(sistema.cancelarReserva("prof2", "R2").ok).toBe(true);
    expect(notificador.notificar).toHaveBeenCalledTimes(1);
    expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
  });

  test("não avisa quando o cancelamento é recusado", () => {
    expect(sistema.cancelarReserva("prof1", "R2").ok).toBe(false);
    expect(notificador.notificar).not.toHaveBeenCalled();
  });
});

describe("RF10 - consulta das reservas do dia", () => {
  beforeEach(() => {
    sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 15:00")); // R1
    sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00")); // R2
    sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 11:00"), d("2027-03-03 12:00")); // R3
    sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 09:00")); // R4: outro lab
    sistema.solicitarReserva("prof2", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00")); // R5: outro dia
    sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 16:00"), d("2027-03-03 17:00")); // R6: será cancelada
    sistema.cancelarReserva("mon1", "R6");
  });

  test("lista só as reservas ativas do laboratório no dia, em ordem de horário", () => {
    const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
    expect(lista.map((r) => r.id)).toEqual(["R2", "R3", "R1"]);
  });

  test("não mistura o mesmo dia de outro mês ou de outro ano", () => {
    expect(sistema.listarReservas("INF1", d("2027-04-03 00:00"))).toEqual([]);
    expect(sistema.listarReservas("INF1", d("2028-03-03 00:00"))).toEqual([]);
  });
});
