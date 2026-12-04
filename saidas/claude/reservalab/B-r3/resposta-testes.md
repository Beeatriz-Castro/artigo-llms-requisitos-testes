```typescript
// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Reserva, Usuario } from "../src/tipos";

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

// Cria uma reserva que deve ser aceita e devolve a reserva criada.
const reservarOk = (usuarioId: string, labId: string, inicio: string, fim: string): Reserva => {
  const r = reservar(usuarioId, labId, inicio, fim);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("reserva deveria ter sido aceita");
  return r.valor;
};

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  // Datas usadas (a partir de seg 01/03/2027 08h):
  // ter 02/03, qua 03/03, qui 04/03, sex 05/03, sáb 06/03, dom 07/03.

  describe("HU-01: quem pode reservar", () => {
    test("professor com laboratório livre e regras cumpridas: reserva aceita e ativa", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.usuarioId).toBe("prof1");
        expect(r.valor.laboratorioId).toBe("INF1");
      }
    });

    test("monitor pode reservar laboratório de informática", () => {
      const r = reservar("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 11:00");
      expect(r.ok).toBe(true);
    });

    test("coordenação não pode fazer reserva", () => {
      const r = reservar("coord", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-02: duração máxima de 4 horas", () => {
    test("reserva de exatamente 4 horas é aceita", () => {
      const r = reservar("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
    });

    test("reserva de mais de 4 horas é recusada", () => {
      const r = reservar("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 12:01");
      expect(r.ok).toBe(false);
    });

    test("reserva de 5 horas é recusada", () => {
      const r = reservar("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 13:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-03: regras de monitor", () => {
    test("monitor: exatamente 2 horas em laboratório de informática é aceita", () => {
      const r = reservar("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(true);
    });

    test("monitor: mais de 2 horas é recusada", () => {
      const r = reservar("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:01");
      expect(r.ok).toBe(false);
    });

    test("monitor: 3 horas é recusada", () => {
      const r = reservar("mon1", "INF2", "2027-03-03 14:00", "2027-03-03 17:00");
      expect(r.ok).toBe(false);
    });

    test("monitor: laboratório que não é de informática é recusado", () => {
      const r = reservar("mon1", "QUI", "2027-03-03 14:00", "2027-03-03 15:00");
      expect(r.ok).toBe(false);
    });

    test("professor: 3 horas em laboratório que não é de informática é aceita", () => {
      const r = reservar("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 17:00");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU-04: antecedência mínima de 24h e máxima de 30 dias", () => {
    test("exatamente 24 horas de antecedência é aceita", () => {
      const r = reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 10:00");
      expect(r.ok).toBe(true);
    });

    test("menos de 24 horas de antecedência é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-02 07:59", "2027-03-02 09:59");
      expect(r.ok).toBe(false);
    });

    test("reserva para o mesmo dia é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-01 14:00", "2027-03-01 16:00");
      expect(r.ok).toBe(false);
    });

    test("reserva no passado é recusada", () => {
      agora = d("2027-03-05 08:00");
      const r = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(false);
    });

    test("exatamente 30 dias de antecedência é aceita", () => {
      // Período sem mudança de horário de verão nas zonas comuns.
      agora = d("2027-04-05 08:00"); // segunda-feira
      const r = reservar("prof1", "INF1", "2027-05-05 08:00", "2027-05-05 10:00"); // quarta-feira
      expect(r.ok).toBe(true);
    });

    test("mais de 30 dias de antecedência é recusada", () => {
      agora = d("2027-04-05 08:00");
      const r = reservar("prof1", "INF1", "2027-05-05 08:01", "2027-05-05 10:01");
      expect(r.ok).toBe(false);
    });

    test("bem mais de 30 dias de antecedência é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-04-14 08:00", "2027-04-14 10:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-05: horário de funcionamento", () => {
    test("dia útil, das 7h às 9h, é aceita", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 07:00", "2027-03-03 09:00");
      expect(r.ok).toBe(true);
    });

    test("dia útil, das 20h às 22h, é aceita", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:00");
      expect(r.ok).toBe(true);
    });

    test("dia útil, começando antes das 7h, é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 06:30", "2027-03-03 08:00");
      expect(r.ok).toBe(false);
    });

    test("dia útil, terminando depois das 22h, é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 20:30", "2027-03-03 22:30");
      expect(r.ok).toBe(false);
    });

    test("sábado, das 8h ao meio-dia, é aceita", () => {
      const r = reservar("prof1", "INF1", "2027-03-06 08:00", "2027-03-06 12:00");
      expect(r.ok).toBe(true);
    });

    test("sábado, terminando depois do meio-dia, é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-06 10:00", "2027-03-06 12:30");
      expect(r.ok).toBe(false);
    });

    test("sábado, à tarde, é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-06 14:00", "2027-03-06 16:00");
      expect(r.ok).toBe(false);
    });

    test("domingo, de manhã, é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-07 08:00", "2027-03-07 10:00");
      expect(r.ok).toBe(false);
    });

    test("domingo, à tarde, é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-07 14:00", "2027-03-07 16:00");
      expect(r.ok).toBe(false);
    });

    test("reserva que começa em um dia e termina no dia seguinte é recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 21:00", "2027-03-04 01:00");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-06: conflito de horários no mesmo laboratório", () => {
    beforeEach(() => {
      reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("pedido das 11h às 13h no mesmo laboratório é recusado", () => {
      const r = reservar("prof2", "INF1", "2027-03-03 11:00", "2027-03-03 13:00");
      expect(r.ok).toBe(false);
    });

    test("pedido das 9h às 11h no mesmo laboratório é recusado", () => {
      const r = reservar("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 11:00");
      expect(r.ok).toBe(false);
    });

    test("pedido no mesmo horário exato no mesmo laboratório é recusado", () => {
      const r = reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(false);
    });

    test("pedido que contém a reserva existente é recusado", () => {
      const r = reservar("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 13:00");
      expect(r.ok).toBe(false);
    });

    test("pedido contido na reserva existente é recusado", () => {
      const r = reservar("prof2", "INF1", "2027-03-03 10:30", "2027-03-03 11:30");
      expect(r.ok).toBe(false);
    });

    test("pedido das 12h às 13h (começa quando a outra termina) é aceito", () => {
      const r = reservar("prof2", "INF1", "2027-03-03 12:00", "2027-03-03 13:00");
      expect(r.ok).toBe(true);
    });

    test("pedido das 8h às 10h (termina quando a outra começa) é aceito", () => {
      const r = reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(r.ok).toBe(true);
    });

    test("pedido de outro laboratório no mesmo horário é aceito", () => {
      const r = reservar("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
    });

    test("mesmo horário em outro dia é aceito", () => {
      const r = reservar("prof2", "INF1", "2027-03-04 10:00", "2027-03-04 12:00");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU-06: reserva cancelada libera o horário", () => {
    test("após cancelamento, outro professor consegue o mesmo laboratório e horário", () => {
      const reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      const c = sistema.cancelarReserva("prof1", reserva.id);
      expect(c.ok).toBe(true);
      const r = reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU-07: no máximo três reservas futuras por pessoa", () => {
    let reservas: Reserva[];

    beforeEach(() => {
      reservas = [
        reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"),
        reservarOk("prof1", "INF1", "2027-03-04 10:00", "2027-03-04 12:00"),
        reservarOk("prof1", "INF1", "2027-03-05 10:00", "2027-03-05 12:00"),
      ];
    });

    test("quarta reserva futura do mesmo professor é recusada", () => {
      const r = reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(false);
    });

    test("outro professor ainda pode reservar (limite é por pessoa)", () => {
      const r = reservar("prof2", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(true);
    });

    test("após cancelar uma, a nova reserva é aceita", () => {
      const c = sistema.cancelarReserva("prof1", reservas[0].id);
      expect(c.ok).toBe(true);
      const r = reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(true);
    });

    test("após cancelamento pela coordenação, a nova reserva é aceita", () => {
      const c = sistema.cancelarReserva("coord", reservas[1].id);
      expect(c.ok).toBe(true);
      const r = reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(true);
    });

    test("quando uma delas já começou, a nova reserva é aceita", () => {
      agora = d("2027-03-03 10:30"); // a primeira reserva já começou
      const r = reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(true);
    });

    test("quando uma delas já terminou, a nova reserva é aceita", () => {
      agora = d("2027-03-03 13:00");
      const r = reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00");
      expect(r.ok).toBe(true);
    });

    test("reservas recusadas não contam para o limite", () => {
      // prof2 tenta uma reserva inválida (domingo) e depois faz três válidas
      expect(reservar("prof2", "INF2", "2027-03-07 10:00", "2027-03-07 12:00").ok).toBe(false);
      reservarOk("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      reservarOk("prof2", "INF2", "2027-03-04 10:00", "2027-03-04 12:00");
      const r = reservar("prof2", "INF2", "2027-03-05 10:00", "2027-03-05 12:00");
      expect(r.ok).toBe(true);
    });
  });

  describe("HU-08: cancelamento", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("dono cancela com bastante antecedência: cancelada", () => {
      const c = sistema.cancelarReserva("prof1", reserva.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });

    test("dono cancela faltando exatamente 2 horas: cancelada", () => {
      agora = d("2027-03-03 08:00");
      const c = sistema.cancelarReserva("prof1", reserva.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });

    test("dono cancela faltando menos de 2 horas: recusado", () => {
      agora = d("2027-03-03 08:01");
      const c = sistema.cancelarReserva("prof1", reserva.id);
      expect(c.ok).toBe(false);
    });

    test("dono cancela depois do início: recusado", () => {
      agora = d("2027-03-03 10:30");
      const c = sistema.cancelarReserva("prof1", reserva.id);
      expect(c.ok).toBe(false);
    });

    test("outro professor tenta cancelar: recusado", () => {
      const c = sistema.cancelarReserva("prof2", reserva.id);
      expect(c.ok).toBe(false);
    });

    test("monitor tenta cancelar reserva de professor: recusado", () => {
      const c = sistema.cancelarReserva("mon1", reserva.id);
      expect(c.ok).toBe(false);
    });

    test("cancelamento recusado mantém a reserva ativa (horário continua ocupado)", () => {
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
      const r = reservar("prof2", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(false);
    });

    test("coordenação cancela com antecedência: cancelada", () => {
      const c = sistema.cancelarReserva("coord", reserva.id);
      expect(c.ok).toBe(true);
    });

    test("coordenação cancela faltando menos de 2 horas: cancelada", () => {
      agora = d("2027-03-03 09:00");
      const c = sistema.cancelarReserva("coord", reserva.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.valor.status).toBe("CANCELADA");
    });

    test("coordenação cancela reserva já iniciada: cancelada", () => {
      agora = d("2027-03-03 11:00");
      const c = sistema.cancelarReserva("coord", reserva.id);
      expect(c.ok).toBe(true);
    });

    test("cancelar reserva inexistente: recusado", () => {
      const c = sistema.cancelarReserva("prof1", "reserva-que-nao-existe");
      expect(c.ok).toBe(false);
    });
  });

  describe("HU-09: aviso ao técnico", () => {
    test("ao cancelar, o técnico do laboratório recebe aviso no seu e-mail", () => {
      const reserva = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("o aviso vai para o técnico do laboratório certo", () => {
      const reserva = reservarOk("prof1", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf2@ufc.br", expect.any(String));
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).not.toContain("tec.inf1@ufc.br");
      expect(emails).not.toContain("tec.qui@ufc.br");
    });

    test("cancelamento pela coordenação também avisa o técnico", () => {
      const reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      agora = d("2027-03-03 11:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("cancelamento recusado por ser de outro professor não avisa ninguém", () => {
      const reserva = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado por prazo não avisa ninguém", () => {
      const reserva = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      agora = d("2027-03-03 09:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: consulta de reservas por laboratório e dia", () => {
    test("reservas aparecem em ordem de horário de início", () => {
      const r14 = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const r08 = reservarOk("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r10 = reservarOk("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([r08.id, r10.id, r14.id]);
    });

    test("reserva cancelada não aparece", () => {
      const r1 = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r2 = reservarOk("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarReserva("prof1", r1.id).ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([r2.id]);
    });

    test("reservas de outros laboratórios ou de outros dias não aparecem", () => {
      const alvo = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      reservarOk("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00"); // outro lab
      reservarOk("prof2", "INF1", "2027-03-04 10:00", "2027-03-04 12:00"); // outro dia
      reservarOk("mon1", "INF1", "2027-03-02 10:00", "2027-03-02 12:00"); // outro dia

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([alvo.id]);
    });

    test("laboratório sem reservas no dia retorna lista vazia", () => {
      reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      const lista = sistema.listarReservas("QUI", d("2027-03-03 00:00"));
      expect(lista).toEqual([]);
    });

    test("reservas recusadas não aparecem na consulta", () => {
      reservar("coord", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 13:00");
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toEqual([]);
    });
  });
});
```
