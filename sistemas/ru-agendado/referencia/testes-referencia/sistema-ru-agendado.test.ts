// SUÍTE DE REFERÊNCIA — escrita a partir do gabarito do RU Agendado.
// Serve para: (1) confirmar que a implementação segue o gabarito;
// (2) mostrar o escore de mutação máximo possível; (3) identificar mutantes equivalentes.
// Cada "describe" corresponde a um requisito do gabarito (RF01–RF10).

import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Prato, Refeicao, Reserva, Usuario } from "../src/tipos";

// 01/03/2027 é segunda-feira; 02 é terça, 03 quarta, 06 sábado, 07 domingo, 08 segunda.
const d = (texto: string) => new Date(texto.replace(" ", "T"));
const dia = (texto: string) => {
  const [ano, mes, numero] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, numero);
};

const usuarios: Usuario[] = [
  { id: "est1", nome: "Lucas", perfil: "ESTUDANTE", email: "lucas@alu.ufc.br" },
  { id: "est2", nome: "Bia", perfil: "ESTUDANTE", email: "bia@alu.ufc.br" },
  { id: "est3", nome: "Caio", perfil: "ESTUDANTE", email: "caio@alu.ufc.br" },
  { id: "est4", nome: "Duda", perfil: "ESTUDANTE", email: "duda@alu.ufc.br" },
  { id: "srv1", nome: "Prof. Marcos", perfil: "SERVIDOR", email: "marcos@ufc.br" },
  { id: "adm", nome: "Fátima (administração)", perfil: "ADMINISTRACAO", email: "ru@ufc.br" },
];
const vagas = { ALMOCO: 3, JANTAR: 2 };

let agora: Date;
let notificador: Notificador & { notificar: jest.Mock };
let sistema: SistemaRU;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira
  notificador = { notificar: jest.fn() };
  sistema = new SistemaRU({ usuarios, vagas, notificador, relogio: { agora: () => agora } });
});

const reservar = (usuarioId: string, data: string, refeicao: Refeicao, prato: Prato = "TRADICIONAL") =>
  sistema.reservarRefeicao(usuarioId, dia(data), refeicao, prato);

// Reserva e exige sucesso; devolve a reserva criada.
function reservada(usuarioId: string, data: string, refeicao: Refeicao, prato: Prato = "TRADICIONAL"): Reserva {
  const r = reservar(usuarioId, data, refeicao, prato);
  if (!r.ok) throw new Error(`Preparação falhou: ${r.erro}`);
  return r.valor;
}

describe("RF01 - reservar refeição", () => {
  test("estudante reserva; a reserva fica ativa com os dados pedidos e só o dia", () => {
    const r = sistema.reservarRefeicao("est1", d("2027-03-03 15:30"), "ALMOCO", "VEGETARIANO");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valor.id).toEqual(expect.any(String));
    expect(r.valor.usuarioId).toBe("est1");
    expect(r.valor.data).toEqual(dia("2027-03-03"));
    expect(r.valor.refeicao).toBe("ALMOCO");
    expect(r.valor.prato).toBe("VEGETARIANO");
    expect(r.valor.status).toBe("ATIVA");
  });

  test("servidor reserva o almoço de um dia de semana", () => {
    expect(reservar("srv1", "2027-03-03", "ALMOCO").ok).toBe(true);
  });

  test("a administração não faz reservas", () => {
    expect(reservar("adm", "2027-03-03", "ALMOCO").ok).toBe(false);
  });

  test("recusa usuário inexistente", () => {
    expect(reservar("x", "2027-03-03", "ALMOCO").ok).toBe(false);
  });
});

describe("RF02 - uma reserva por refeição", () => {
  beforeEach(() => {
    reservada("est1", "2027-03-03", "ALMOCO", "TRADICIONAL");
  });

  test("segunda reserva do mesmo almoço, mesmo com outro prato: recusada", () => {
    expect(reservar("est1", "2027-03-03", "ALMOCO", "VEGETARIANO").ok).toBe(false);
  });

  test("almoço e jantar do mesmo dia: aceito", () => {
    expect(reservar("est1", "2027-03-03", "JANTAR").ok).toBe(true);
  });

  test("o almoço de outro dia: aceito", () => {
    expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(true);
  });

  test("outra pessoa no mesmo almoço: aceito", () => {
    expect(reservar("est2", "2027-03-03", "ALMOCO").ok).toBe(true);
  });

  test("depois de cancelar, a pessoa pode reservar o mesmo almoço de novo", () => {
    const outra = reservada("est2", "2027-03-04", "ALMOCO");
    expect(sistema.cancelarReserva("est2", outra.id).ok).toBe(true);
    expect(reservar("est2", "2027-03-04", "ALMOCO", "VEGETARIANO").ok).toBe(true);
  });
});

describe("RF03 - restrições dos servidores", () => {
  test("servidor não reserva jantar", () => {
    expect(reservar("srv1", "2027-03-03", "JANTAR").ok).toBe(false);
  });

  test("servidor não reserva no sábado", () => {
    expect(reservar("srv1", "2027-03-06", "ALMOCO").ok).toBe(false);
  });

  test("estudante reserva jantar e almoço de sábado", () => {
    expect(reservar("est1", "2027-03-03", "JANTAR").ok).toBe(true);
    expect(reservar("est1", "2027-03-06", "ALMOCO").ok).toBe(true);
  });
});

describe("RF04 - prazo para reservar", () => {
  test("almoço de hoje: até as 9h00 aceito, às 9h01 recusado", () => {
    agora = d("2027-03-03 09:00");
    expect(reservar("est1", "2027-03-03", "ALMOCO").ok).toBe(true);
    agora = d("2027-03-03 09:01");
    expect(reservar("est2", "2027-03-03", "ALMOCO").ok).toBe(false);
  });

  test("jantar de hoje: até as 15h00 aceito, às 15h01 recusado", () => {
    agora = d("2027-03-03 15:00");
    expect(reservar("est1", "2027-03-03", "JANTAR").ok).toBe(true);
    agora = d("2027-03-03 15:01");
    expect(reservar("est2", "2027-03-03", "JANTAR").ok).toBe(false);
  });

  test("depois das 9h ainda dá para reservar o jantar do mesmo dia", () => {
    agora = d("2027-03-03 14:00");
    expect(reservar("est1", "2027-03-03", "JANTAR").ok).toBe(true);
  });

  test("refeição daqui a exatamente 7 dias: aceita; daqui a 8 dias: recusada", () => {
    expect(reservar("est1", "2027-03-08", "ALMOCO").ok).toBe(true);
    expect(reservar("est2", "2027-03-09", "ALMOCO").ok).toBe(false);
  });

  test("os 7 dias são de calendário: o horário de agora não importa", () => {
    agora = d("2027-03-01 23:30");
    expect(reservar("est1", "2027-03-08", "JANTAR").ok).toBe(true);
  });

  test("refeição de um dia que já passou: recusada", () => {
    agora = d("2027-03-03 08:00");
    expect(reservar("est1", "2027-03-02", "ALMOCO").ok).toBe(false);
  });
});

describe("RF05 - dias de cada refeição", () => {
  test("jantar de sábado: recusado", () => {
    expect(reservar("est1", "2027-03-06", "JANTAR").ok).toBe(false);
  });

  test("jantar de sexta: aceito", () => {
    expect(reservar("est1", "2027-03-05", "JANTAR").ok).toBe(true);
  });

  test("domingo: almoço e jantar recusados", () => {
    expect(reservar("est1", "2027-03-07", "ALMOCO").ok).toBe(false);
    expect(reservar("est1", "2027-03-07", "JANTAR").ok).toBe(false);
  });
});

describe("RF06 - vagas por refeição", () => {
  test("com 3 vagas no almoço, a terceira reserva é aceita e a quarta recusada", () => {
    expect(reservar("est1", "2027-03-03", "ALMOCO").ok).toBe(true);
    expect(reservar("est2", "2027-03-03", "ALMOCO").ok).toBe(true);
    expect(reservar("est3", "2027-03-03", "ALMOCO").ok).toBe(true);
    expect(reservar("est4", "2027-03-03", "ALMOCO").ok).toBe(false);
  });

  test("o jantar tem as vagas dele (2)", () => {
    expect(reservar("est1", "2027-03-03", "JANTAR").ok).toBe(true);
    expect(reservar("est2", "2027-03-03", "JANTAR").ok).toBe(true);
    expect(reservar("est3", "2027-03-03", "JANTAR").ok).toBe(false);
  });

  test("almoço lotado não afeta o jantar do mesmo dia nem o almoço de outro dia", () => {
    reservada("est1", "2027-03-03", "ALMOCO");
    reservada("est2", "2027-03-03", "ALMOCO");
    reservada("est3", "2027-03-03", "ALMOCO");
    expect(reservar("est4", "2027-03-03", "JANTAR").ok).toBe(true);
    expect(reservar("est4", "2027-03-04", "ALMOCO").ok).toBe(true);
  });

  test("cancelar libera a vaga", () => {
    const primeira = reservada("est1", "2027-03-03", "ALMOCO");
    reservada("est2", "2027-03-03", "ALMOCO");
    reservada("est3", "2027-03-03", "ALMOCO");
    expect(sistema.cancelarReserva("est1", primeira.id).ok).toBe(true);
    expect(reservar("est4", "2027-03-03", "ALMOCO").ok).toBe(true);
  });
});

describe("RF07 - no máximo 4 reservas futuras por pessoa", () => {
  test("a quinta reserva futura é recusada; outra pessoa reserva normalmente", () => {
    reservada("est1", "2027-03-02", "ALMOCO");
    reservada("est1", "2027-03-02", "JANTAR");
    reservada("est1", "2027-03-03", "ALMOCO");
    reservada("est1", "2027-03-03", "JANTAR");
    expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(false);
    expect(reservar("est2", "2027-03-04", "ALMOCO").ok).toBe(true);
  });

  test("cancelar uma libera o limite", () => {
    const primeira = reservada("est1", "2027-03-02", "ALMOCO");
    reservada("est1", "2027-03-02", "JANTAR");
    reservada("est1", "2027-03-03", "ALMOCO");
    reservada("est1", "2027-03-03", "JANTAR");
    expect(sistema.cancelarReserva("est1", primeira.id).ok).toBe(true);
    expect(reservar("est1", "2027-03-04", "ALMOCO").ok).toBe(true);
  });

  test("o almoço deixa de contar às 11h, quando começa a ser servido", () => {
    reservada("est1", "2027-03-02", "ALMOCO");
    reservada("est1", "2027-03-03", "ALMOCO");
    reservada("est1", "2027-03-03", "JANTAR");
    reservada("est1", "2027-03-04", "ALMOCO");
    agora = d("2027-03-02 10:59");
    expect(reservar("est1", "2027-03-04", "JANTAR").ok).toBe(false);
    agora = d("2027-03-02 11:00");
    expect(reservar("est1", "2027-03-04", "JANTAR").ok).toBe(true);
  });

  test("o jantar deixa de contar às 17h, quando começa a ser servido", () => {
    reservada("est1", "2027-03-02", "JANTAR");
    reservada("est1", "2027-03-03", "ALMOCO");
    reservada("est1", "2027-03-03", "JANTAR");
    reservada("est1", "2027-03-04", "ALMOCO");
    agora = d("2027-03-02 16:59");
    expect(reservar("est1", "2027-03-04", "JANTAR").ok).toBe(false);
    agora = d("2027-03-02 17:00");
    expect(reservar("est1", "2027-03-04", "JANTAR").ok).toBe(true);
  });
});

describe("RF08 - cancelamento", () => {
  test("quem reservou cancela o almoço até as 9h00 do dia; o cancelado volta com o status certo", () => {
    const r = reservada("est1", "2027-03-03", "ALMOCO");
    agora = d("2027-03-03 09:00");
    const c = sistema.cancelarReserva("est1", r.id);
    expect(c.ok).toBe(true);
    if (!c.ok) return;
    expect(c.valor.id).toBe(r.id);
    expect(c.valor.status).toBe("CANCELADA");
  });

  test("às 9h01 quem reservou não cancela mais o almoço", () => {
    const r = reservada("est1", "2027-03-03", "ALMOCO");
    agora = d("2027-03-03 09:01");
    expect(sistema.cancelarReserva("est1", r.id).ok).toBe(false);
  });

  test("o jantar pode ser cancelado até as 15h00, não às 15h01", () => {
    const r1 = reservada("est1", "2027-03-03", "JANTAR");
    const r2 = reservada("est2", "2027-03-03", "JANTAR");
    agora = d("2027-03-03 15:00");
    expect(sistema.cancelarReserva("est1", r1.id).ok).toBe(true);
    agora = d("2027-03-03 15:01");
    expect(sistema.cancelarReserva("est2", r2.id).ok).toBe(false);
  });

  test("ninguém cancela a reserva de outra pessoa (nem servidor)", () => {
    const r = reservada("est1", "2027-03-03", "ALMOCO");
    expect(sistema.cancelarReserva("est2", r.id).ok).toBe(false);
    expect(sistema.cancelarReserva("srv1", r.id).ok).toBe(false);
  });

  test("a administração cancela a qualquer momento, mesmo durante a refeição", () => {
    const r = reservada("est1", "2027-03-03", "ALMOCO");
    agora = d("2027-03-03 12:00");
    expect(sistema.cancelarReserva("adm", r.id).ok).toBe(true);
  });

  test("não cancela duas vezes", () => {
    const r = reservada("est1", "2027-03-03", "ALMOCO");
    expect(sistema.cancelarReserva("est1", r.id).ok).toBe(true);
    expect(sistema.cancelarReserva("adm", r.id).ok).toBe(false);
  });

  test("recusa usuário ou reserva inexistente", () => {
    const r = reservada("est1", "2027-03-03", "ALMOCO");
    expect(sistema.cancelarReserva("x", r.id).ok).toBe(false);
    expect(sistema.cancelarReserva("adm", "R999").ok).toBe(false);
  });
});

describe("RF09 - confirmação por e-mail", () => {
  test("toda reserva aceita gera uma confirmação para quem reservou", () => {
    reservada("est1", "2027-03-03", "ALMOCO");
    expect(notificador.notificar).toHaveBeenCalledTimes(1);
    expect(notificador.notificar.mock.calls[0][0]).toBe("lucas@alu.ufc.br");
    reservada("est2", "2027-03-03", "JANTAR");
    expect(notificador.notificar).toHaveBeenCalledTimes(2);
    expect(notificador.notificar.mock.calls[1][0]).toBe("bia@alu.ufc.br");
  });

  test("reserva recusada não gera aviso", () => {
    expect(reservar("adm", "2027-03-03", "ALMOCO").ok).toBe(false);
    expect(reservar("est1", "2027-03-07", "ALMOCO").ok).toBe(false);
    expect(notificador.notificar).not.toHaveBeenCalled();
  });

  test("cancelamento não gera aviso pelo sistema", () => {
    const r1 = reservada("est1", "2027-03-03", "ALMOCO");
    const r2 = reservada("est2", "2027-03-03", "ALMOCO");
    notificador.notificar.mockClear();
    expect(sistema.cancelarReserva("est1", r1.id).ok).toBe(true);
    expect(sistema.cancelarReserva("adm", r2.id).ok).toBe(true);
    expect(notificador.notificar).not.toHaveBeenCalled();
  });
});

describe("RF10 - pratos de cada tipo por refeição", () => {
  beforeEach(() => {
    reservada("est1", "2027-03-03", "ALMOCO", "TRADICIONAL");
    reservada("est2", "2027-03-03", "ALMOCO", "VEGETARIANO");
    const cancelada = reservada("est3", "2027-03-03", "ALMOCO", "VEGETARIANO");
    sistema.cancelarReserva("est3", cancelada.id);
    reservada("est4", "2027-03-03", "ALMOCO", "TRADICIONAL");
    reservada("est1", "2027-03-03", "JANTAR", "VEGETARIANO"); // outra refeição
    reservada("srv1", "2027-03-04", "ALMOCO", "VEGETARIANO"); // outro dia
  });

  test("conta os pratos ativos daquele almoço, sem os cancelados", () => {
    expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({ tradicional: 2, vegetariano: 1 });
  });

  test("o horário da data consultada não importa", () => {
    expect(sistema.resumoDaRefeicao(d("2027-03-03 20:00"), "ALMOCO")).toEqual({ tradicional: 2, vegetariano: 1 });
  });

  test("outra refeição e outro dia têm a contagem deles", () => {
    expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "JANTAR")).toEqual({ tradicional: 0, vegetariano: 1 });
    expect(sistema.resumoDaRefeicao(dia("2027-03-04"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 1 });
  });

  test("mesmo dia em outro mês ou outro ano não conta", () => {
    expect(sistema.resumoDaRefeicao(dia("2027-04-03"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 0 });
    expect(sistema.resumoDaRefeicao(dia("2028-03-03"), "ALMOCO")).toEqual({ tradicional: 0, vegetariano: 0 });
  });
});
