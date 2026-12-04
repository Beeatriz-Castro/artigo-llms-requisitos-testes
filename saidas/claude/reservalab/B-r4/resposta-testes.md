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

// Faz uma reserva que precisa ser aceita e devolve a reserva criada.
const reservarOk = (usuarioId: string, labId: string, inicio: string, fim: string): Reserva => {
  const r: Resultado<Reserva> = reservar(usuarioId, labId, inicio, fim);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("reserva deveria ter sido aceita");
  return r.valor;
};

// Datas de referência (agora = seg 01/03/2027 08:00):
// qua 03/03, qui 04/03, sex 05/03, sáb 06/03, dom 07/03, seg 08/03.

describe("ReservaLab", () => {
  // -------------------------------------------------------------------------
  describe("HU-01: quem pode reservar", () => {
    test("professor reserva laboratório livre e a reserva fica ativa", () => {
      const r = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.laboratorioId).toBe("INF1");
        expect(r.valor.usuarioId).toBe("prof1");
      }
    });

    test("monitor pode reservar laboratório de informática", () => {
      const r = reservar("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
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

    test("laboratório inexistente é recusado", () => {
      const r = reservar("prof1", "LAB-X", "2027-03-03 10:00", "2027-03-03 12:00");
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
    test("monitor reserva exatamente 2 horas em informática: aceita", () => {
      const r = reservar("mon1", "INF2", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(true);
    });

    test("monitor reserva mais de 2 horas: recusada", () => {
      const r = reservar("mon1", "INF2", "2027-03-03 14:00", "2027-03-03 16:01");
      expect(r.ok).toBe(false);
    });

    test("monitor reserva laboratório que não é de informática: recusada", () => {
      const r = reservar("mon1", "QUI", "2027-03-03 14:00", "2027-03-03 15:00");
      expect(r.ok).toBe(false);
    });

    test("professor reserva 3 horas em laboratório que não é de informática: aceita", () => {
      const r = reservar("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 17:00");
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04: antecedência mínima de 24h e máxima de 30 dias", () => {
    test("exatamente 24 horas de antecedência: aceita", () => {
      const r = reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 10:00");
      expect(r.ok).toBe(true);
    });

    test("menos de 24 horas de antecedência: recusada", () => {
      const r = reservar("prof1", "INF1", "2027-03-02 07:59", "2027-03-02 10:00");
      expect(r.ok).toBe(false);
    });

    test("reserva no passado: recusada", () => {
      const r = reservar("prof1", "INF1", "2027-02-26 10:00", "2027-02-26 12:00");
      expect(r.ok).toBe(false);
    });

    // Usa maio/junho para que a janela de 30 dias não atravesse horário de verão.
    test("exatamente 30 dias de antecedência: aceita", () => {
      agora = d("2027-05-03 08:00"); // segunda-feira
      const r = reservar("prof1", "INF1", "2027-06-02 08:00", "2027-06-02 10:00"); // quarta
      expect(r.ok).toBe(true);
    });

    test("mais de 30 dias de antecedência: recusada", () => {
      agora = d("2027-05-03 08:00");
      const r = reservar("prof1", "INF1", "2027-06-02 08:01", "2027-06-02 10:00");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-05: horário de funcionamento", () => {
    test("dia útil, das 7h às 9h: aceita", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 07:00", "2027-03-03 09:00").ok).toBe(true);
    });

    test("dia útil, das 20h às 22h: aceita", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:00").ok).toBe(true);
    });

    test("dia útil, começa antes das 7h: recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 06:59", "2027-03-03 09:00").ok).toBe(false);
    });

    test("dia útil, termina depois das 22h: recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:01").ok).toBe(false);
    });

    test("sábado, das 8h ao meio-dia: aceita", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 08:00", "2027-03-06 12:00").ok).toBe(true);
    });

    test("sábado, termina depois do meio-dia: recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 10:00", "2027-03-06 12:01").ok).toBe(false);
    });

    test("sábado, começa antes das 7h: recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 06:00", "2027-03-06 08:00").ok).toBe(false);
    });

    test("domingo, de manhã: recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-07 08:00", "2027-03-07 10:00").ok).toBe(false);
    });

    test("domingo, à tarde: recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-07 14:00", "2027-03-07 16:00").ok).toBe(false);
    });

    test("reserva que começa em um dia e termina no seguinte: recusada", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 21:00", "2027-03-04 01:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-06: conflito de horários", () => {
    beforeEach(() => {
      reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("sobreposição no fim (11h–13h): recusada", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 11:00", "2027-03-03 13:00").ok).toBe(false);
    });

    test("sobreposição no início (9h–11h): recusada", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 11:00").ok).toBe(false);
    });

    test("mesmo horário exato: recusada", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(false);
    });

    test("intervalo que contém a reserva existente (9h–13h): recusada", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 13:00").ok).toBe(false);
    });

    test("começa quando a outra termina (12h–13h): aceita", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 12:00", "2027-03-03 13:00").ok).toBe(true);
    });

    test("termina quando a outra começa (8h–10h): aceita", () => {
      expect(reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00").ok).toBe(true);
    });

    test("outro laboratório no mesmo horário: aceita", () => {
      expect(reservar("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
    });
  });

  test("HU-06: reserva cancelada libera o horário", () => {
    const r = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    expect(sistema.cancelarReserva("prof1", r.id).ok).toBe(true);
    expect(reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
  });

  // -------------------------------------------------------------------------
  describe("HU-07: no máximo três reservas futuras por pessoa", () => {
    let reservas: Reserva[];

    beforeEach(() => {
      reservas = [
        reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"),
        reservarOk("prof1", "INF1", "2027-03-04 10:00", "2027-03-04 12:00"),
        reservarOk("prof1", "INF1", "2027-03-05 10:00", "2027-03-05 12:00"),
      ];
    });

    test("quarta reserva futura: recusada", () => {
      expect(reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(false);
    });

    test("outro professor ainda pode reservar: aceita", () => {
      expect(reservar("prof2", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });

    test("após cancelar uma, nova reserva é aceita", () => {
      expect(sistema.cancelarReserva("prof1", reservas[0].id).ok).toBe(true);
      expect(reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });

    test("se uma delas já começou, nova reserva é aceita", () => {
      agora = d("2027-03-03 11:00"); // a reserva de 03/03 10h já começou
      expect(reservar("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-08: cancelamento", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("dono cancela com exatamente 2 horas de antecedência: cancelada", () => {
      agora = d("2027-03-03 08:00");
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("dono cancela com mais de 2 horas de antecedência: cancelada", () => {
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
    });

    test("dono cancela com menos de 2 horas de antecedência: recusado", () => {
      agora = d("2027-03-03 08:01");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
    });

    test("dono cancela depois que a reserva começou: recusado", () => {
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
    });

    test("outro professor tenta cancelar: recusado", () => {
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
    });

    test("monitor tenta cancelar reserva de professor: recusado", () => {
      expect(sistema.cancelarReserva("mon1", reserva.id).ok).toBe(false);
    });

    test("coordenação cancela com menos de 2 horas de antecedência: cancelada", () => {
      agora = d("2027-03-03 09:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
    });

    test("coordenação cancela reserva já iniciada: cancelada", () => {
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
    });

    test("cancelar reserva inexistente: recusado", () => {
      expect(sistema.cancelarReserva("prof1", "nao-existe").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-09: aviso ao técnico", () => {
    test("cancelamento avisa o técnico do laboratório", () => {
      const reserva = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("cancelamento pela coordenação também avisa o técnico", () => {
      const reserva = reservarOk("prof1", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf2@ufc.br", expect.any(String));
    });

    test("só o técnico daquele laboratório é avisado", () => {
      const reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      sistema.cancelarReserva("prof1", reserva.id);
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("tec.inf1@ufc.br");
      expect(emails).not.toContain("tec.inf2@ufc.br");
      expect(emails).not.toContain("tec.qui@ufc.br");
    });

    test("cancelamento recusado não avisa ninguém", () => {
      const reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento fora do prazo recusado não avisa ninguém", () => {
      const reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      agora = d("2027-03-03 09:00");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-10: consulta de reservas", () => {
    test("lista as reservas do dia em ordem de horário de início", () => {
      const r3 = reservarOk("prof1", "INF1", "2027-03-03 16:00", "2027-03-03 18:00");
      const r1 = reservarOk("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r2 = reservarOk("mon1", "INF1", "2027-03-03 12:00", "2027-03-03 14:00");
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([r1.id, r2.id, r3.id]);
    });

    test("reserva cancelada não aparece", () => {
      const r1 = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r2 = reservarOk("prof2", "INF1", "2027-03-03 12:00", "2027-03-03 14:00");
      expect(sistema.cancelarReserva("prof1", r1.id).ok).toBe(true);
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([r2.id]);
    });

    test("reservas de outros laboratórios ou de outros dias não aparecem", () => {
      const alvo = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      reservarOk("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      reservarOk("prof2", "INF1", "2027-03-04 10:00", "2027-03-04 12:00");
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([alvo.id]);
    });

    test("dia sem reservas retorna lista vazia", () => {
      reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.listarReservas("INF1", d("2027-03-05 00:00"))).toEqual([]);
    });
  });
});
```
