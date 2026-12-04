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

// Faz uma reserva que deve ser aceita e devolve a reserva criada.
function reservar(usuarioId: string, labId: string, inicio: string, fim: string): Reserva {
  const r = sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("reserva deveria ter sido aceita");
  return r.valor;
}

function pedir(usuarioId: string, labId: string, inicio: string, fim: string) {
  return sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));
}

// Datas de referência (agora = seg 01/03/2027 08:00):
// qua 03/03, qui 04/03, sex 05/03, sáb 06/03, dom 07/03, seg 08/03.

describe("ReservaLab", () => {
  describe("HU-01: quem pode reservar", () => {
    test("professor reserva laboratório livre e a reserva fica ativa", () => {
      const r = pedir("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.laboratorioId).toBe("INF1");
        expect(r.valor.usuarioId).toBe("prof1");
      }
    });

    test("coordenação não pode reservar", () => {
      expect(pedir("coord", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(false);
    });

    test("usuário inexistente não pode reservar", () => {
      expect(pedir("aluno1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(false);
    });

    test("laboratório inexistente é recusado", () => {
      expect(pedir("prof1", "FIS99", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(false);
    });
  });

  describe("HU-02: duração máxima de 4 horas", () => {
    test("reserva de exatamente 4 horas é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:00").ok).toBe(true);
    });

    test("reserva de mais de 4 horas é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:01").ok).toBe(false);
    });
  });

  describe("HU-03: regras de monitor", () => {
    test("monitor reserva exatamente 2 horas em laboratório de informática", () => {
      expect(pedir("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
    });

    test("monitor com mais de 2 horas é recusado", () => {
      expect(pedir("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:01").ok).toBe(false);
    });

    test("monitor em laboratório que não é de informática é recusado", () => {
      expect(pedir("mon1", "QUI", "2027-03-03 10:00", "2027-03-03 11:00").ok).toBe(false);
    });

    test("professor reserva 3 horas em laboratório que não é de informática", () => {
      expect(pedir("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 13:00").ok).toBe(true);
    });
  });

  describe("HU-04: antecedência", () => {
    test("exatamente 24 horas de antecedência é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 10:00").ok).toBe(true);
    });

    test("menos de 24 horas de antecedência é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-02 07:59", "2027-03-02 09:00").ok).toBe(false);
    });

    test("exatamente 30 dias de antecedência é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-31 08:00", "2027-03-31 10:00").ok).toBe(true);
    });

    test("mais de 30 dias de antecedência é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-31 08:01", "2027-03-31 10:00").ok).toBe(false);
    });

    test("reserva no passado é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-02-26 10:00", "2027-02-26 12:00").ok).toBe(false);
    });
  });

  describe("HU-05: horário de funcionamento", () => {
    test("dia útil das 7h às 9h é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 07:00", "2027-03-03 09:00").ok).toBe(true);
    });

    test("dia útil das 20h às 22h é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:00").ok).toBe(true);
    });

    test("dia útil começando antes das 7h é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 06:59", "2027-03-03 09:00").ok).toBe(false);
    });

    test("dia útil terminando depois das 22h é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:01").ok).toBe(false);
    });

    test("sábado das 8h ao meio-dia é aceita", () => {
      expect(pedir("prof1", "INF1", "2027-03-06 08:00", "2027-03-06 12:00").ok).toBe(true);
    });

    test("sábado terminando depois do meio-dia é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-06 10:00", "2027-03-06 12:01").ok).toBe(false);
    });

    test("domingo é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-07 10:00", "2027-03-07 12:00").ok).toBe(false);
    });

    test("reserva que atravessa a meia-noite é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 23:00", "2027-03-04 01:00").ok).toBe(false);
    });

    test("fim antes do início é recusada", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 12:00", "2027-03-03 10:00").ok).toBe(false);
    });
  });

  describe("HU-06: conflito de horários", () => {
    beforeEach(() => {
      reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("sobreposição no fim (11h–13h) é recusada", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 11:00", "2027-03-03 13:00").ok).toBe(false);
    });

    test("sobreposição no início (9h–11h) é recusada", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 11:00").ok).toBe(false);
    });

    test("mesmo horário exato é recusado", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(false);
    });

    test("intervalo contido na reserva existente é recusado", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 10:30", "2027-03-03 11:30").ok).toBe(false);
    });

    test("começar quando a outra termina (12h–13h) é aceita", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 12:00", "2027-03-03 13:00").ok).toBe(true);
    });

    test("terminar quando a outra começa (8h–10h) é aceita", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00").ok).toBe(true);
    });

    test("outro laboratório no mesmo horário é aceita", () => {
      expect(pedir("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
    });

    test("horário de reserva cancelada fica livre", () => {
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(1);
      expect(sistema.cancelarReserva("prof1", lista[0].id).ok).toBe(true);
      expect(pedir("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
    });
  });

  describe("HU-07: no máximo três reservas futuras por pessoa", () => {
    let reservas: Reserva[];

    beforeEach(() => {
      reservas = [
        reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"),
        reservar("prof1", "INF1", "2027-03-04 10:00", "2027-03-04 12:00"),
        reservar("prof1", "INF1", "2027-03-05 10:00", "2027-03-05 12:00"),
      ];
    });

    test("quarta reserva futura é recusada", () => {
      expect(pedir("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(false);
    });

    test("o limite é por pessoa: outro professor consegue reservar", () => {
      expect(pedir("prof2", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });

    test("após cancelar uma, nova reserva é aceita", () => {
      expect(sistema.cancelarReserva("prof1", reservas[0].id).ok).toBe(true);
      expect(pedir("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });

    test("reserva que já começou não conta como futura", () => {
      agora = d("2027-03-03 10:30");
      expect(pedir("prof1", "INF2", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });
  });

  describe("HU-08: cancelamento", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("dono cancela com exatamente 2 horas de antecedência", () => {
      agora = d("2027-03-03 08:00");
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("dono com menos de 2 horas de antecedência é recusado", () => {
      agora = d("2027-03-03 08:01");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
    });

    test("outro professor não pode cancelar", () => {
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
    });

    test("monitor não pode cancelar reserva de outra pessoa", () => {
      expect(sistema.cancelarReserva("mon1", reserva.id).ok).toBe(false);
    });

    test("coordenação cancela com menos de 2 horas de antecedência", () => {
      agora = d("2027-03-03 09:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
    });

    test("coordenação cancela reserva que já começou", () => {
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
    });

    test("reserva inexistente não pode ser cancelada", () => {
      expect(sistema.cancelarReserva("coord", "nao-existe").ok).toBe(false);
    });

    test("reserva já cancelada não pode ser cancelada de novo", () => {
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
    });
  });

  describe("HU-09: aviso ao técnico", () => {
    test("cancelamento avisa o técnico do laboratório", () => {
      const reserva = reservar("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("cancelamento pela coordenação também avisa o técnico", () => {
      const reserva = reservar("prof1", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf2@ufc.br", expect.any(String));
    });

    test("cancelamento recusado não avisa ninguém", () => {
      const reserva = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
      agora = d("2027-03-03 09:00");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: consulta de reservas", () => {
    test("lista as reservas do dia em ordem de horário de início", () => {
      const r3 = reservar("prof1", "INF1", "2027-03-03 15:00", "2027-03-03 17:00");
      const r1 = reservar("prof2", "INF1", "2027-03-03 07:00", "2027-03-03 09:00");
      const r2 = reservar("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([r1.id, r2.id, r3.id]);
    });

    test("reserva cancelada não aparece", () => {
      const r1 = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r2 = reservar("prof2", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(sistema.cancelarReserva("prof1", r1.id).ok).toBe(true);
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([r2.id]);
    });

    test("reservas de outros laboratórios ou outros dias não aparecem", () => {
      const alvo = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      reservar("prof2", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      reservar("prof2", "INF1", "2027-03-04 10:00", "2027-03-04 12:00");
      reservar("mon1", "INF1", "2027-03-02 10:00", "2027-03-02 12:00");
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.map((r) => r.id)).toEqual([alvo.id]);
    });

    test("dia sem reservas retorna lista vazia", () => {
      expect(sistema.listarReservas("QUI", d("2027-03-03 00:00"))).toEqual([]);
    });
  });
});
```
