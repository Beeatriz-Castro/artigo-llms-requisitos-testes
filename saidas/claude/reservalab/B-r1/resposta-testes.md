```typescript
// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Reserva, Resultado, Usuario } from "../src/tipos";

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
// Auxiliares
// ---------------------------------------------------------------------------

const reservar = (usuarioId: string, labId: string, inicio: string, fim: string) =>
  sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));

function valor(resultado: Resultado<Reserva>): Reserva {
  expect(resultado.ok).toBe(true);
  if (!resultado.ok) throw new Error("esperava sucesso");
  return resultado.valor;
}

// Datas de referência (agora = segunda 01/03/2027 08:00):
// 02/03 terça, 03/03 quarta, 04/03 quinta, 05/03 sexta, 06/03 sábado, 07/03 domingo.

describe("ReservaLab", () => {
  // -------------------------------------------------------------------------
  describe("HU-01: quem pode reservar", () => {
    test("professor reserva laboratório livre e a reserva fica ativa", () => {
      const r = valor(reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"));
      expect(r.status).toBe("ATIVA");
      expect(r.laboratorioId).toBe("INF1");
      expect(r.usuarioId).toBe("prof1");
    });

    test("monitor pode reservar laboratório de informática", () => {
      const r = reservar("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 11:00");
      expect(r.ok).toBe(true);
    });

    test("coordenação não pode fazer reservas", () => {
      const r = reservar("coord", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente não pode reservar", () => {
      const r = reservar("aluno1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(false);
    });

    test("reserva em laboratório inexistente é recusada", () => {
      const r = reservar("prof1", "FIS9", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-02: duração máxima de 4 horas", () => {
    test("reserva de exatamente 4 horas é aceita", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
    });

    test("reserva de mais de 4 horas é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:01");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-03: regras de monitor", () => {
    test("monitor reserva exatamente 2 horas em laboratório de informática", () => {
      const r = reservar("mon1", "INF2", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(true);
    });

    test("monitor não pode reservar mais de 2 horas", () => {
      const r = reservar("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:01");
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar laboratório que não é de informática", () => {
      const r = reservar("mon1", "QUI", "2027-03-03 14:00", "2027-03-03 15:00");
      expect(r.ok).toBe(false);
    });

    test("professor reserva 3 horas em laboratório que não é de informática", () => {
      const r = reservar("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 17:00");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04: antecedência entre 24 horas e 30 dias", () => {
    test("exatamente 24 horas de antecedência é aceita", () => {
      const r = reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 10:00");
      expect(r.ok).toBe(true);
    });

    test("menos de 24 horas de antecedência é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-02 07:59", "2027-03-02 09:00");
      expect(r.ok).toBe(false);
    });

    test("reserva no passado é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-02-26 10:00", "2027-02-26 12:00");
      expect(r.ok).toBe(false);
    });

    test("exatamente 30 dias de antecedência é aceita", () => {
      // 01/03 08:00 + 30 dias = 31/03 08:00 (quarta-feira)
      const r = reservar("prof1", "INF1", "2027-03-31 08:00", "2027-03-31 10:00");
      expect(r.ok).toBe(true);
    });

    test("mais de 30 dias de antecedência é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-31 08:01", "2027-03-31 10:00");
      expect(r.ok).toBe(false);
    });

    test("a antecedência é contada a partir do momento do pedido", () => {
      agora = d("2027-03-02 10:00");
      expect(reservar("prof1", "INF1", "2027-03-03 09:00", "2027-03-03 10:00").ok).toBe(false);
      expect(reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 11:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-05: horário de funcionamento", () => {
    test("dia útil das 7h às 9h é aceita", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 07:00", "2027-03-03 09:00").ok).toBe(true);
    });

    test("dia útil das 20h às 22h é aceita", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:00").ok).toBe(true);
    });

    test("dia útil começando antes das 7h é recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 06:59", "2027-03-03 09:00").ok).toBe(false);
    });

    test("dia útil terminando depois das 22h é recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:01").ok).toBe(false);
    });

    test("sábado das 8h ao meio-dia é aceita", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 08:00", "2027-03-06 12:00").ok).toBe(true);
    });

    test("sábado terminando depois do meio-dia é recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 10:00", "2027-03-06 12:01").ok).toBe(false);
    });

    test("sábado começando antes das 7h é recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 06:00", "2027-03-06 08:00").ok).toBe(false);
    });

    test.each([
      ["2027-03-07 08:00", "2027-03-07 10:00"],
      ["2027-03-07 14:00", "2027-03-07 16:00"],
      ["2027-03-07 19:00", "2027-03-07 21:00"],
    ])("domingo (%s a %s) é recusada", (inicio, fim) => {
      expect(reservar("prof1", "INF1", inicio, fim).ok).toBe(false);
    });

    test("reserva que começa em um dia e termina no seguinte é recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 21:00", "2027-03-04 01:00").ok).toBe(false);
    });

    test("reserva com fim antes do início é recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 12:00", "2027-03-03 10:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-06: conflito de horários", () => {
    beforeEach(() => {
      valor(reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"));
    });

    test("sobreposição no fim (11h-13h) é recusada", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 11:00", "2027-03-03 13:00").ok).toBe(false);
    });

    test("sobreposição no início (9h-11h) é recusada", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 11:00").ok).toBe(false);
    });

    test("mesmo horário exato é recusado", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(false);
    });

    test("intervalo contido (10h30-11h30) é recusado", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 10:30", "2027-03-03 11:30").ok).toBe(false);
    });

    test("intervalo que envolve o existente (9h-13h) é recusado", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 13:00").ok).toBe(false);
    });

    test("começar quando a outra termina (12h-13h) é aceita", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 12:00", "2027-03-03 13:00").ok).toBe(true);
    });

    test("terminar quando a outra começa (8h-10h) é aceita", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00").ok).toBe(true);
    });

    test("outro laboratório no mesmo horário é aceita", () => {
      expect(reservar("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
    });

    test("mesmo laboratório e horário em outro dia é aceita", () => {
      expect(reservar("prof2", "INF1", "2027-03-04 10:00", "2027-03-04 12:00").ok).toBe(true);
    });
  });

  test("HU-06: após cancelamento, o horário fica livre novamente", () => {
    const r = valor(reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"));
    expect(sistema.cancelarReserva("prof1", r.id).ok).toBe(true);
    expect(reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
  });

  // -------------------------------------------------------------------------
  describe("HU-07: no máximo três reservas futuras por pessoa", () => {
    let reservas: Reserva[];

    beforeEach(() => {
      reservas = [
        valor(reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 10:00")),
        valor(reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00")),
        valor(reservar("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00")),
      ];
    });

    test("a quarta reserva futura é recusada", () => {
      expect(reservar("prof1", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(false);
    });

    test("outro professor ainda pode reservar", () => {
      expect(reservar("prof2", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(true);
    });

    test("após cancelar uma, pode fazer outra", () => {
      expect(sistema.cancelarReserva("prof1", reservas[2].id).ok).toBe(true);
      expect(reservar("prof1", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(true);
    });

    test("quando uma já começou, deixa de contar como futura", () => {
      agora = d("2027-03-02 09:00"); // a primeira reserva já começou
      expect(reservar("prof1", "INF2", "2027-03-05 10:00", "2027-03-05 12:00").ok).toBe(true);
    });

    test("uma reserva recusada não conta para o limite de outra pessoa", () => {
      expect(reservar("prof1", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(false);
      expect(reservar("prof2", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-08 e HU-09: cancelamento e aviso ao técnico", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = valor(reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"));
      notificador.notificar.mockClear();
    });

    test("dono cancela com bastante antecedência e a reserva fica cancelada", () => {
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("dono cancela faltando exatamente 2 horas", () => {
      agora = d("2027-03-03 08:00");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
    });

    test("dono não pode cancelar faltando menos de 2 horas", () => {
      agora = d("2027-03-03 08:01");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
    });

    test("dono não pode cancelar reserva que já começou", () => {
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
    });

    test("outro professor não pode cancelar a reserva", () => {
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
    });

    test("monitor não pode cancelar reserva de outra pessoa", () => {
      expect(sistema.cancelarReserva("mon1", reserva.id).ok).toBe(false);
    });

    test("coordenação cancela faltando menos de 2 horas", () => {
      agora = d("2027-03-03 09:00");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
    });

    test("coordenação cancela reserva que já começou", () => {
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
    });

    test("cancelar reserva inexistente é recusado", () => {
      expect(sistema.cancelarReserva("prof1", "nao-existe").ok).toBe(false);
    });

    test("cancelar duas vezes a mesma reserva: a segunda é recusada", () => {
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento pelo dono avisa o técnico do laboratório", () => {
      sistema.cancelarReserva("prof1", reserva.id);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("tec.inf1@ufc.br");
    });

    test("cancelamento pela coordenação avisa o técnico do laboratório", () => {
      agora = d("2027-03-03 10:30");
      sistema.cancelarReserva("coord", reserva.id);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("tec.inf1@ufc.br");
    });

    test("o aviso vai para o técnico do laboratório certo", () => {
      const q = valor(reservar("prof2", "QUI", "2027-03-04 10:00", "2027-03-04 12:00"));
      notificador.notificar.mockClear();
      sistema.cancelarReserva("prof2", q.id);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("tec.qui@ufc.br");
    });

    test("cancelamento recusado por prazo não avisa ninguém", () => {
      agora = d("2027-03-03 09:00");
      sistema.cancelarReserva("prof1", reserva.id);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado por não ser o dono não avisa ninguém", () => {
      sistema.cancelarReserva("prof2", reserva.id);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-10: listagem de reservas", () => {
    test("lista em ordem de início, sem canceladas, outros laboratórios ou outros dias", () => {
      const tarde = valor(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const manha = valor(reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00"));
      const meio = valor(reservar("mon1", "INF1", "2027-03-03 11:00", "2027-03-03 12:00"));
      const cancelada = valor(reservar("prof1", "INF1", "2027-03-03 18:00", "2027-03-03 20:00"));
      expect(sistema.cancelarReserva("prof1", cancelada.id).ok).toBe(true);
      const outroLab = valor(reservar("prof2", "INF2", "2027-03-03 09:00", "2027-03-03 10:00"));
      const outroDia = valor(reservar("prof2", "INF1", "2027-03-04 09:00", "2027-03-04 10:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const ids = lista.map((r) => r.id);

      expect(ids).toEqual([manha.id, meio.id, tarde.id]);
      expect(ids).not.toContain(cancelada.id);
      expect(ids).not.toContain(outroLab.id);
      expect(ids).not.toContain(outroDia.id);
    });

    test("a data consultada pode ter qualquer horário do dia", () => {
      const r = valor(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      const lista = sistema.listarReservas("INF1", d("2027-03-03 23:00"));
      expect(lista.map((x) => x.id)).toEqual([r.id]);
    });

    test("laboratório sem reservas no dia retorna lista vazia", () => {
      valor(reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00"));
      expect(sistema.listarReservas("INF1", d("2027-03-05 00:00"))).toEqual([]);
      expect(sistema.listarReservas("QUI", d("2027-03-03 00:00"))).toEqual([]);
    });

    test("reservas recusadas não aparecem na listagem", () => {
      reservar("coord", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      reservar("prof1", "INF1", "2027-03-03 06:00", "2027-03-03 08:00");
      expect(sistema.listarReservas("INF1", d("2027-03-03 00:00"))).toEqual([]);
    });
  });
});
```
