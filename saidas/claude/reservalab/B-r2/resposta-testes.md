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

const pedir = (usuarioId: string, labId: string, inicio: string, fim: string): Resultado<Reserva> =>
  sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));

// Faz uma reserva que deve ser aceita e devolve a reserva criada.
const reservar = (usuarioId: string, labId: string, inicio: string, fim: string): Reserva => {
  const r = pedir(usuarioId, labId, inicio, fim);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("reserva de preparação recusada");
  return r.valor;
};

// Datas de referência (agora = segunda 01/03/2027 08h):
// 03/03 quarta, 04/03 quinta, 05/03 sexta, 06/03 sábado, 07/03 domingo, 08/03 segunda.

describe("ReservaLab", () => {
  // -------------------------------------------------------------------------
  describe("HU-01: quem pode reservar", () => {
    test("professor reserva laboratório livre e a reserva fica ativa", () => {
      const r = pedir("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.usuarioId).toBe("prof1");
        expect(r.valor.laboratorioId).toBe("INF1");
      }
    });

    test("coordenação não pode fazer reserva", () => {
      const r = pedir("coord", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-02: duração máxima de 4 horas", () => {
    test("reserva de exatamente 4 horas é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:00").ok).toBe(true);
    });

    test("reserva de mais de 4 horas é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:30").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-03: regras de monitor", () => {
    test("monitor reserva exatamente 2 horas em laboratório de informática", () => {
      expect(pedir("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00").ok).toBe(true);
    });

    test("monitor não pode reservar mais de 2 horas", () => {
      expect(pedir("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:30").ok).toBe(false);
    });

    test("monitor não pode reservar laboratório que não é de informática", () => {
      expect(pedir("mon1", "QUI", "2027-03-03 14:00", "2027-03-03 15:00").ok).toBe(false);
    });

    test("professor reserva 3 horas em laboratório que não é de informática", () => {
      expect(pedir("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 17:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04: antecedência entre 24 horas e 30 dias", () => {
    test("exatamente 24 horas de antecedência é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 10:00").ok).toBe(true);
    });

    test("menos de 24 horas de antecedência é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-02 07:00", "2027-03-02 09:00").ok).toBe(false);
    });

    test("exatamente 30 dias de antecedência é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-31 08:00", "2027-03-31 10:00").ok).toBe(true);
    });

    test("mais de 30 dias de antecedência é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-31 09:00", "2027-03-31 11:00").ok).toBe(false);
    });

    test("reserva no passado é recusada", () => {
      agora = d("2027-03-05 08:00");
      expect(pedir("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-05: horário de funcionamento", () => {
    test("dia útil das 7h às 9h é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 07:00", "2027-03-03 09:00").ok).toBe(true);
    });

    test("dia útil das 20h às 22h é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:00").ok).toBe(true);
    });

    test("dia útil começando antes das 7h é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 06:30", "2027-03-03 08:00").ok).toBe(false);
    });

    test("dia útil terminando depois das 22h é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 21:00", "2027-03-03 22:30").ok).toBe(false);
    });

    test("sábado das 8h ao meio-dia é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-06 08:00", "2027-03-06 12:00").ok).toBe(true);
    });

    test("sábado terminando depois do meio-dia é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-06 10:00", "2027-03-06 12:30").ok).toBe(false);
    });

    test("domingo é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-07 10:00", "2027-03-07 12:00").ok).toBe(false);
    });

    test("reserva que atravessa a meia-noite é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 21:00", "2027-03-04 01:00").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-06: conflito de horários", () => {
    beforeEach(() => {
      reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("sobreposição no final (11h–13h) é recusada", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 11:00", "2027-03-03 13:00").ok).toBe(false);
    });

    test("sobreposição no início (9h–11h) é recusada", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 11:00").ok).toBe(false);
    });

    test("mesmo horário exato é recusado", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(false);
    });

    test("começando quando a outra termina (12h–13h) é aceita", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 12:00", "2027-03-03 13:00").ok).toBe(true);
    });

    test("terminando quando a outra começa (8h–10h) é aceita", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00").ok).toBe(true);
    });

    test("outro laboratório no mesmo horário é aceita", () => {
      expect(pedir("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
    });
  });

  test("HU-06: horário de reserva cancelada fica livre", () => {
    const r = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    expect(sistema.cancelarReserva("prof1", r.id).ok).toBe(true);
    expect(pedir("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
  });

  // -------------------------------------------------------------------------
  describe("HU-07: no máximo três reservas futuras por pessoa", () => {
    let primeira: Reserva;

    beforeEach(() => {
      primeira = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      reservar("prof1", "INF1", "2027-03-04 10:00", "2027-03-04 12:00");
      reservar("prof1", "INF1", "2027-03-05 10:00", "2027-03-05 12:00");
    });

    test("quarta reserva futura é recusada", () => {
      expect(pedir("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(false);
    });

    test("o limite é por pessoa: outro professor consegue reservar", () => {
      expect(pedir("prof2", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });

    test("após cancelar uma, nova reserva é aceita", () => {
      expect(sistema.cancelarReserva("prof1", primeira.id).ok).toBe(true);
      expect(pedir("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });

    test("reserva que já começou não conta para o limite", () => {
      agora = d("2027-03-03 10:30");
      expect(pedir("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-08 e HU-09: cancelamento e aviso ao técnico", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
    });

    test("dono cancela com exatamente 2 horas de antecedência e o técnico é avisado", () => {
      agora = d("2027-03-03 08:00");
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("dono não pode cancelar com menos de 2 horas e ninguém é avisado", () => {
      agora = d("2027-03-03 08:30");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("professor não pode cancelar reserva de outro e ninguém é avisado", () => {
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("coordenação cancela com menos de 2 horas de antecedência", () => {
      agora = d("2027-03-03 08:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("coordenação cancela reserva que já começou", () => {
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("aviso vai para o técnico do laboratório correto", () => {
      const q = reservar("prof2", "QUI", "2027-03-04 10:00", "2027-03-04 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof2", q.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf1@ufc.br", expect.anything());
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-10: consulta de reservas por laboratório e dia", () => {
    test("reservas aparecem em ordem de horário de início", () => {
      const tarde = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const cedo = reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const meio = reservar("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([cedo.id, meio.id, tarde.id]);
    });

    test("reserva cancelada não aparece", () => {
      const ativa = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const cancelada = reservar("prof2", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(sistema.cancelarReserva("prof2", cancelada.id).ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([ativa.id]);
    });

    test("reservas de outros laboratórios ou de outros dias não aparecem", () => {
      const alvo = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      reservar("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      reservar("prof2", "INF1", "2027-03-04 10:00", "2027-03-04 12:00");

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([alvo.id]);
    });
  });
});
```
