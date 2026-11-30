// SUÍTE DE REFERÊNCIA — escrita a partir do gabarito do LavaFácil (sistema piloto).
// Serve para: (1) confirmar que a implementação segue o gabarito;
// (2) mostrar o escore de mutação máximo possível; (3) identificar mutantes equivalentes.
// Cada "describe" corresponde a um requisito do gabarito (RF01–RF04).

import { SistemaLavanderia } from "../src/sistema-lavanderia";
import { Maquina, Notificador, Reserva, Usuario } from "../src/tipos";

// "2027-03-01 08:00" -> Date no fuso local. 01/03/2027 é uma segunda-feira;
// 03/03 é quarta, 06/03 é sábado e 07/03 é domingo.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

const usuarios: Usuario[] = [
  { id: "mor1", nome: "João", perfil: "MORADOR", email: "joao@email.com" },
  { id: "mor2", nome: "Lia", perfil: "MORADOR", email: "lia@email.com" },
  { id: "zel", nome: "Sr. Antônio (zeladoria)", perfil: "ZELADORIA", email: "zeladoria@residencia.br" },
];

const maquinas: Maquina[] = [
  { id: "L1", nome: "Lavadora 1" },
  { id: "L2", nome: "Lavadora 2" },
];

let agora: Date;
let notificador: Notificador & { notificar: jest.Mock };
let sistema: SistemaLavanderia;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira
  notificador = { notificar: jest.fn() };
  sistema = new SistemaLavanderia({
    usuarios,
    maquinas,
    notificador,
    relogio: { agora: () => agora },
  });
});

const reservar = (usuarioId: string, maquinaId: string, inicio: string) =>
  sistema.reservarMaquina(usuarioId, maquinaId, d(inicio));

// Reserva e exige sucesso; devolve a reserva criada.
function reservada(usuarioId: string, maquinaId: string, inicio: string): Reserva {
  const r = reservar(usuarioId, maquinaId, inicio);
  if (!r.ok) throw new Error(`Preparação falhou: ${r.erro}`);
  return r.valor;
}

describe("RF01 - reservar uma máquina livre", () => {
  test("morador reserva; a reserva fica ativa e dura 1 hora", () => {
    const r = reservar("mor1", "L1", "2027-03-03 10:00");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valor.id).toEqual(expect.any(String));
    expect(r.valor.maquinaId).toBe("L1");
    expect(r.valor.usuarioId).toBe("mor1");
    expect(r.valor.inicio).toEqual(d("2027-03-03 10:00"));
    expect(r.valor.fim).toEqual(d("2027-03-03 11:00"));
    expect(r.valor.status).toBe("ATIVA");
  });

  test("recusa usuário ou máquina inexistente", () => {
    expect(reservar("x", "L1", "2027-03-03 10:00").ok).toBe(false);
    expect(reservar("mor1", "x", "2027-03-03 10:00").ok).toBe(false);
  });

  describe("com a L1 reservada das 10h às 11h", () => {
    let primeira: Reserva;
    beforeEach(() => {
      primeira = reservada("mor1", "L1", "2027-03-03 10:00");
    });

    test("mesma máquina em horário sobreposto: recusado", () => {
      expect(reservar("mor2", "L1", "2027-03-03 10:30").ok).toBe(false);
      expect(reservar("mor2", "L1", "2027-03-03 09:30").ok).toBe(false);
    });

    test("começar quando a outra termina: aceito", () => {
      expect(reservar("mor2", "L1", "2027-03-03 11:00").ok).toBe(true);
    });

    test("terminar quando a outra começa: aceito", () => {
      expect(reservar("mor2", "L1", "2027-03-03 09:00").ok).toBe(true);
    });

    test("outra máquina no mesmo horário: aceito", () => {
      expect(reservar("mor2", "L2", "2027-03-03 10:00").ok).toBe(true);
    });

    test("reserva cancelada não bloqueia a máquina", () => {
      expect(sistema.cancelarReserva("mor1", primeira.id).ok).toBe(true);
      expect(reservar("mor2", "L1", "2027-03-03 10:00").ok).toBe(true);
    });
  });
});

describe("RF02 - horário de funcionamento e antecedência", () => {
  test("começar às 7h é aceito", () => {
    expect(reservar("mor1", "L1", "2027-03-03 07:00").ok).toBe(true);
  });

  test("começar antes das 7h é recusado", () => {
    expect(reservar("mor1", "L1", "2027-03-03 06:30").ok).toBe(false);
  });

  test("começar às 21h (termina às 22h) é aceito", () => {
    expect(reservar("mor1", "L1", "2027-03-03 21:00").ok).toBe(true);
  });

  test("começar às 21h30 (terminaria às 22h30) é recusado", () => {
    expect(reservar("mor1", "L1", "2027-03-03 21:30").ok).toBe(false);
  });

  test("sábado e domingo funcionam no mesmo horário", () => {
    expect(reservar("mor1", "L1", "2027-03-06 07:00").ok).toBe(true);
    expect(reservar("mor1", "L1", "2027-03-07 21:00").ok).toBe(true);
  });

  test("exatamente 7 dias de antecedência: aceito", () => {
    expect(reservar("mor1", "L1", "2027-03-08 08:00").ok).toBe(true);
  });

  test("mais de 7 dias de antecedência: recusado", () => {
    expect(reservar("mor1", "L1", "2027-03-08 08:01").ok).toBe(false);
  });

  test("o momento atual é aceito; um horário que já passou é recusado", () => {
    agora = d("2027-03-01 10:00");
    expect(reservar("mor1", "L1", "2027-03-01 10:00").ok).toBe(true);
    expect(reservar("mor1", "L2", "2027-03-01 09:30").ok).toBe(false);
  });
});

describe("RF03 - cancelamento e aviso", () => {
  let reserva: Reserva; // do João (mor1), na L1, quarta das 10h às 11h
  beforeEach(() => {
    reserva = reservada("mor1", "L1", "2027-03-03 10:00");
  });

  test("o dono cancela até 1 minuto antes do início", () => {
    agora = d("2027-03-03 09:59");
    const r = sistema.cancelarReserva("mor1", reserva.id);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valor.id).toBe(reserva.id);
    expect(r.valor.status).toBe("CANCELADA");
  });

  test("o dono não cancela depois que a lavagem começou", () => {
    agora = d("2027-03-03 10:00");
    expect(sistema.cancelarReserva("mor1", reserva.id).ok).toBe(false);
  });

  test("morador não cancela reserva de outro morador", () => {
    expect(sistema.cancelarReserva("mor2", reserva.id).ok).toBe(false);
  });

  test("a zeladoria cancela mesmo depois do início", () => {
    agora = d("2027-03-03 10:30");
    expect(sistema.cancelarReserva("zel", reserva.id).ok).toBe(true);
  });

  test("a zeladoria cancela: o dono da reserva recebe um e-mail", () => {
    sistema.cancelarReserva("zel", reserva.id);
    expect(notificador.notificar).toHaveBeenCalledTimes(1);
    expect(notificador.notificar.mock.calls[0][0]).toBe("joao@email.com");
  });

  test("o e-mail vai para o dono da reserva, não para um endereço fixo", () => {
    const daLia = reservada("mor2", "L2", "2027-03-03 10:00");
    sistema.cancelarReserva("zel", daLia.id);
    expect(notificador.notificar).toHaveBeenCalledTimes(1);
    expect(notificador.notificar.mock.calls[0][0]).toBe("lia@email.com");
  });

  test("o próprio morador cancela: ninguém é avisado", () => {
    expect(sistema.cancelarReserva("mor1", reserva.id).ok).toBe(true);
    expect(notificador.notificar).not.toHaveBeenCalled();
  });

  test("cancelamento recusado: ninguém é avisado", () => {
    expect(sistema.cancelarReserva("mor2", reserva.id).ok).toBe(false);
    expect(notificador.notificar).not.toHaveBeenCalled();
  });

  test("recusa usuário ou reserva inexistente", () => {
    expect(sistema.cancelarReserva("x", reserva.id).ok).toBe(false);
    expect(sistema.cancelarReserva("zel", "R999").ok).toBe(false);
  });

  test("não cancela duas vezes a mesma reserva", () => {
    expect(sistema.cancelarReserva("mor1", reserva.id).ok).toBe(true);
    expect(sistema.cancelarReserva("zel", reserva.id).ok).toBe(false);
  });
});

describe("RF04 - reservas do dia por máquina", () => {
  // Criadas fora de ordem; ids esperados R1..R6 na ordem de criação.
  beforeEach(() => {
    reservada("mor1", "L1", "2027-03-03 14:00"); // R1
    reservada("mor2", "L1", "2027-03-03 08:00"); // R2
    reservada("mor1", "L1", "2027-03-03 11:00"); // R3
    reservada("mor2", "L2", "2027-03-03 08:00"); // R4: outra máquina
    reservada("mor1", "L1", "2027-03-04 08:00"); // R5: outro dia
    reservada("mor2", "L1", "2027-03-03 16:00"); // R6: será cancelada
    sistema.cancelarReserva("zel", "R6");
  });

  test("mostra só as reservas ativas da máquina no dia, em ordem de horário", () => {
    const lista = sistema.listarReservas("L1", d("2027-03-03 00:00"));
    expect(lista.map((r) => r.id)).toEqual(["R2", "R3", "R1"]);
    expect(lista.map((r) => r.inicio)).toEqual([
      d("2027-03-03 08:00"),
      d("2027-03-03 11:00"),
      d("2027-03-03 14:00"),
    ]);
  });

  test("a hora da data consultada não importa, só o dia", () => {
    expect(sistema.listarReservas("L1", d("2027-03-03 20:00")).map((r) => r.id)).toEqual([
      "R2",
      "R3",
      "R1",
    ]);
  });

  test("outra máquina mostra só as reservas dela", () => {
    expect(sistema.listarReservas("L2", d("2027-03-03 00:00")).map((r) => r.id)).toEqual(["R4"]);
  });

  test("mesmo dia em outro mês ou outro ano não aparece", () => {
    expect(sistema.listarReservas("L1", d("2027-04-03 00:00"))).toEqual([]);
    expect(sistema.listarReservas("L1", d("2028-03-03 00:00"))).toEqual([]);
  });
});
