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

// Datas de referência (agora = segunda 01/03/2027 08h):
// 02/03 terça, 03/03 quarta, 04/03 quinta, 05/03 sexta, 06/03 sábado, 07/03 domingo, 08/03 segunda.

function pedir(usuarioId: string, labId: string, inicio: string, fim: string): Resultado<Reserva> {
  return sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));
}

function reservar(usuarioId: string, labId: string, inicio: string, fim: string): Reserva {
  const r = pedir(usuarioId, labId, inicio, fim);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("reserva deveria ter sido aceita");
  return r.valor;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  describe("HU01: reservar laboratório (professor)", () => {
    test("aceita pedido válido e registra reserva ativa", () => {
      const r = pedir("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.laboratorioId).toBe("INF1");
        expect(r.valor.usuarioId).toBe("prof1");
        expect(r.valor.inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
        expect(r.valor.fim.getTime()).toBe(d("2027-03-03 16:00").getTime());
      }
    });

    test("reserva aceita aparece na agenda do laboratório", () => {
      const reserva = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((x) => x.id)).toContain(reserva.id);
    });

    test("aceita reserva de exatamente 4 horas", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:00").ok).toBe(true);
    });

    test("recusa reserva com mais de 4 horas", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 13:00").ok).toBe(false);
    });

    test("recusa reserva com início a menos de 24 horas", () => {
      expect(pedir("prof1", "INF1", "2027-03-01 14:00", "2027-03-01 16:00").ok).toBe(false);
      expect(pedir("prof1", "INF1", "2027-03-02 07:00", "2027-03-02 09:00").ok).toBe(false);
    });

    test("aceita reserva com início um pouco mais de 24 horas depois", () => {
      expect(pedir("prof1", "INF1", "2027-03-02 09:00", "2027-03-02 11:00").ok).toBe(true);
    });

    test("recusa reserva com início a mais de 30 dias", () => {
      expect(pedir("prof1", "INF1", "2027-04-05 08:00", "2027-04-05 10:00").ok).toBe(false);
    });

    test("aceita reserva com início um pouco antes de 30 dias", () => {
      expect(pedir("prof1", "INF1", "2027-03-29 08:00", "2027-03-29 10:00").ok).toBe(true);
    });

    test("recusa reserva de laboratório inexistente", () => {
      expect(pedir("prof1", "XYZ", "2027-03-03 14:00", "2027-03-03 16:00").ok).toBe(false);
    });

    test("pedido recusado não gera reserva na agenda", () => {
      pedir("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 13:00");
      expect(sistema.listarReservas("INF1", d("2027-03-03 00:00"))).toHaveLength(0);
    });
  });

  describe("HU02: conflito de horário", () => {
    beforeEach(() => {
      reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
    });

    test("recusa reserva sobreposta no mesmo laboratório", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 11:00").ok).toBe(false);
    });

    test("recusa reserva contida dentro de outra", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 08:30", "2027-03-03 09:30").ok).toBe(false);
    });

    test("recusa reserva que envolve outra", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 07:00", "2027-03-03 11:00").ok).toBe(false);
    });

    test("recusa reserva que termina dentro de outra", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 07:00", "2027-03-03 09:00").ok).toBe(false);
    });

    test("aceita horário encostado depois", () => {
      expect(pedir("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00").ok).toBe(true);
    });

    test("aceita horário encostado antes", () => {
      reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(pedir("prof2", "INF1", "2027-03-03 07:00", "2027-03-03 08:00").ok).toBe(true);
    });

    test("aceita mesmo horário em outro laboratório", () => {
      expect(pedir("prof2", "INF2", "2027-03-03 09:00", "2027-03-03 11:00").ok).toBe(true);
    });

    test("aceita mesmo horário em outro dia", () => {
      expect(pedir("prof2", "INF1", "2027-03-04 08:00", "2027-03-04 10:00").ok).toBe(true);
    });
  });

  test("HU02: aceita o horário de uma reserva cancelada", () => {
    const reserva = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
    expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
    expect(pedir("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00").ok).toBe(true);
  });

  describe("HU03: horário de funcionamento", () => {
    test("aceita reserva em dia útil entre 7h e 22h", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 07:00", "2027-03-03 09:00").ok).toBe(true);
      expect(pedir("prof1", "INF2", "2027-03-05 20:00", "2027-03-05 22:00").ok).toBe(true);
    });

    test("recusa reserva que começa antes das 7h", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 06:00", "2027-03-03 08:00").ok).toBe(false);
    });

    test("recusa reserva que termina depois das 22h", () => {
      expect(pedir("prof1", "INF1", "2027-03-03 21:00", "2027-03-03 23:00").ok).toBe(false);
    });

    test("aceita reserva no sábado pela manhã até 12h", () => {
      expect(pedir("prof1", "INF1", "2027-03-06 08:00", "2027-03-06 11:00").ok).toBe(true);
    });

    test("recusa reserva no sábado que termina depois das 12h", () => {
      expect(pedir("prof1", "INF1", "2027-03-06 10:00", "2027-03-06 13:00").ok).toBe(false);
    });

    test("recusa reserva no sábado à tarde", () => {
      expect(pedir("prof1", "INF1", "2027-03-06 14:00", "2027-03-06 16:00").ok).toBe(false);
    });

    test("recusa reserva no domingo", () => {
      expect(pedir("prof1", "INF1", "2027-03-07 09:00", "2027-03-07 11:00").ok).toBe(false);
    });
  });

  describe("HU04: reserva por monitor", () => {
    test("aceita monitor em laboratório de informática por até 2 horas", () => {
      expect(pedir("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00").ok).toBe(true);
    });

    test("recusa monitor em laboratório de química", () => {
      expect(pedir("mon1", "QUI", "2027-03-03 14:00", "2027-03-03 15:00").ok).toBe(false);
    });

    test("recusa monitor com mais de 2 horas", () => {
      expect(pedir("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 17:00").ok).toBe(false);
    });

    test("recusa usuário que não está cadastrado (aluno que não é monitor)", () => {
      expect(pedir("aluno1", "INF1", "2027-03-03 14:00", "2027-03-03 15:00").ok).toBe(false);
    });

    test("professor pode reservar laboratório de química", () => {
      expect(pedir("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 16:00").ok).toBe(true);
    });
  });

  describe("HU05: limite de 3 reservas futuras", () => {
    let primeira: Reserva;

    beforeEach(() => {
      primeira = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservar("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      reservar("prof1", "INF1", "2027-03-05 08:00", "2027-03-05 10:00");
    });

    test("recusa a quarta reserva futura", () => {
      expect(pedir("prof1", "INF1", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(false);
    });

    test("o limite é por pessoa: outro professor ainda pode reservar", () => {
      expect(pedir("prof2", "INF1", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });

    test("aceita nova reserva depois de cancelar uma", () => {
      expect(sistema.cancelarReserva("prof1", primeira.id).ok).toBe(true);
      expect(pedir("prof1", "INF1", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });

    test("aceita nova reserva quando uma já começou", () => {
      agora = d("2027-03-03 09:00");
      expect(pedir("prof1", "INF1", "2027-03-08 10:00", "2027-03-08 12:00").ok).toBe(true);
    });
  });

  describe("HU06: cancelar a própria reserva", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
    });

    test("cancela reserva própria com mais de 2 horas de antecedência", () => {
      const r = sistema.cancelarReserva("prof1", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("monitor cancela a própria reserva", () => {
      const m = reservar("mon1", "INF2", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(sistema.cancelarReserva("mon1", m.id).ok).toBe(true);
    });

    test("recusa cancelamento com menos de 2 horas do início", () => {
      agora = d("2027-03-03 13:00");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
      expect(sistema.listarReservas("INF1", d("2027-03-03 00:00"))).toHaveLength(1);
    });

    test("recusa cancelamento de reserva de outra pessoa", () => {
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
      expect(sistema.listarReservas("INF1", d("2027-03-03 00:00"))).toHaveLength(1);
    });

    test("recusa cancelamento de reserva inexistente", () => {
      expect(sistema.cancelarReserva("prof1", "nao-existe").ok).toBe(false);
    });
  });

  describe("HU07: cancelamento pela coordenação", () => {
    test("coordenação cancela reserva de qualquer usuário", () => {
      const reserva = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const r = sistema.cancelarReserva("coord", reserva.id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("coordenação cancela mesmo com menos de 2 horas do início", () => {
      const reserva = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      agora = d("2027-03-03 13:30");
      expect(sistema.cancelarReserva("coord", reserva.id).ok).toBe(true);
    });
  });

  describe("HU08: aviso de cancelamento ao técnico", () => {
    test("técnico do laboratório recebe aviso quando o dono cancela", () => {
      const reserva = reservar("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 16:00");
      sistema.cancelarReserva("prof1", reserva.id);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("técnico do laboratório recebe aviso quando a coordenação cancela", () => {
      const reserva = reservar("prof1", "INF2", "2027-03-03 14:00", "2027-03-03 16:00");
      sistema.cancelarReserva("coord", reserva.id);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf2@ufc.br", expect.any(String));
    });

    test("técnico de outro laboratório não recebe aviso", () => {
      const reserva = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      sistema.cancelarReserva("prof1", reserva.id);
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf2@ufc.br", expect.anything());
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.qui@ufc.br", expect.anything());
    });

    test("cancelamento recusado não gera aviso ao técnico", () => {
      const reserva = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      sistema.cancelarReserva("prof2", reserva.id);
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf1@ufc.br", expect.anything());
    });
  });

  describe("HU09: agenda diária por laboratório", () => {
    test("lista as reservas do dia em ordem de início", () => {
      const tarde = reservar("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const manha = reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const meio = reservar("mon1", "INF1", "2027-03-03 11:00", "2027-03-03 12:00");
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([manha.id, meio.id, tarde.id]);
    });

    test("não lista reservas de outro dia nem de outro laboratório", () => {
      const certa = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservar("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      reservar("prof2", "INF2", "2027-03-03 08:00", "2027-03-03 10:00");
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([certa.id]);
    });

    test("não lista reservas canceladas", () => {
      const cancelada = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const ativa = reservar("prof2", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      sistema.cancelarReserva("prof1", cancelada.id);
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((x) => x.id)).toEqual([ativa.id]);
    });

    test("dia sem reservas retorna lista vazia", () => {
      expect(sistema.listarReservas("INF1", d("2027-03-03 00:00"))).toEqual([]);
    });
  });
});
```
