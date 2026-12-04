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

// Datas de referência (a partir de segunda, 1º/03/2027):
// 02/03 terça, 03/03 quarta, 04/03 quinta, 05/03 sexta, 06/03 sábado, 07/03 domingo.

const reservar = (usuarioId: string, labId: string, inicio: string, fim: string) =>
  sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));

function valorDe<T>(resultado: Resultado<T>): T {
  expect(resultado.ok).toBe(true);
  if (!resultado.ok) throw new Error("operação deveria ter tido sucesso");
  return resultado.valor;
}

const reservarOk = (usuarioId: string, labId: string, inicio: string, fim: string): Reserva =>
  valorDe(reservar(usuarioId, labId, inicio, fim));

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  describe("HU01: reservar laboratório (professor)", () => {
    test("aceita reserva válida e a registra como ativa com os dados pedidos", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const reserva = valorDe(resultado);
      expect(reserva.status).toBe("ATIVA");
      expect(reserva.usuarioId).toBe("prof1");
      expect(reserva.laboratorioId).toBe("INF1");
      expect(reserva.inicio.getTime()).toBe(d("2027-03-03 08:00").getTime());
      expect(reserva.fim.getTime()).toBe(d("2027-03-03 10:00").getTime());
    });

    test("reserva aceita aparece na agenda do laboratório", () => {
      const reserva = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toContain(reserva.id);
    });

    test("recusa reserva com término igual ao início", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 10:00");
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva com término anterior ao início", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 08:00");
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva em laboratório inexistente", () => {
      const resultado = reservar("prof1", "LAB_X", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(resultado.ok).toBe(false);
    });

    test("reserva recusada não aparece na agenda", () => {
      reservar("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 08:00");
      expect(sistema.listarReservas("INF1", d("2027-03-03 00:00"))).toHaveLength(0);
    });
  });

  describe("HU02: duração máxima de 4 horas", () => {
    test("aceita reserva de exatamente 4h", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:00");
      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de 4h e 1 minuto", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:01");
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de 6h", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 14:00");
      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU03: antecedência mínima de 24h e máxima de 30 dias", () => {
    test("recusa início a menos de 24h do pedido", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-02 07:30", "2027-03-02 09:00");
      expect(resultado.ok).toBe(false);
    });

    test("recusa início no mesmo dia do pedido", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-01 14:00", "2027-03-01 16:00");
      expect(resultado.ok).toBe(false);
    });

    test("recusa início no passado", () => {
      const resultado = reservar("prof1", "INF1", "2027-02-26 08:00", "2027-02-26 10:00");
      expect(resultado.ok).toBe(false);
    });

    test("aceita início exatamente 24h após o pedido", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 10:00");
      expect(resultado.ok).toBe(true);
    });

    test("aceita início entre 24h e 30 dias", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-15 08:00", "2027-03-15 10:00");
      expect(resultado.ok).toBe(true);
    });

    test("aceita início exatamente 30 dias após o pedido", () => {
      const resultado = reservar("prof1", "INF1", "2027-03-31 08:00", "2027-03-31 10:00");
      expect(resultado.ok).toBe(true);
    });

    test("recusa início a mais de 30 dias do pedido", () => {
      const resultado = reservar("prof1", "INF1", "2027-04-01 08:00", "2027-04-01 10:00");
      expect(resultado.ok).toBe(false);
    });

    test("a antecedência é medida em relação ao momento atual do relógio", () => {
      agora = d("2027-03-03 07:00");
      const resultado = reservar("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU04: conflito de horário", () => {
    beforeEach(() => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
    });

    test("recusa reserva que se sobrepõe ao fim de outra (9h às 11h)", () => {
      const resultado = reservar("prof2", "INF1", "2027-03-03 09:00", "2027-03-03 11:00");
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que se sobrepõe ao início de outra (7h às 9h)", () => {
      const resultado = reservar("prof2", "INF1", "2027-03-03 07:00", "2027-03-03 09:00");
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva contida em outra", () => {
      const resultado = reservar("prof2", "INF1", "2027-03-03 08:30", "2027-03-03 09:30");
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que contém outra", () => {
      const resultado = reservar("prof2", "INF1", "2027-03-03 07:00", "2027-03-03 11:00");
      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva no mesmo horário exato", () => {
      const resultado = reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva encostada no fim (10h às 12h)", () => {
      const resultado = reservar("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva encostada no início (7h às 8h)", () => {
      const resultado = reservar("prof2", "INF1", "2027-03-03 07:00", "2027-03-03 08:00");
      expect(resultado.ok).toBe(true);
    });

    test("aceita o mesmo horário em outro laboratório", () => {
      const resultado = reservar("prof2", "INF2", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(resultado.ok).toBe(true);
    });

    test("aceita o mesmo horário em outro dia", () => {
      const resultado = reservar("prof2", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU04: reserva cancelada não gera conflito", () => {
    test("aceita reservar o horário de uma reserva cancelada", () => {
      const reserva = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
      const resultado = reservar("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU05: horário de funcionamento", () => {
    test("aceita reserva em dia útil entre 7h e 22h", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 13:00", "2027-03-03 15:00").ok).toBe(true);
    });

    test("aceita reserva em dia útil começando exatamente às 7h", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 07:00", "2027-03-03 09:00").ok).toBe(true);
    });

    test("aceita reserva em dia útil terminando exatamente às 22h", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:00").ok).toBe(true);
    });

    test("recusa reserva em dia útil que começa antes das 7h", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 06:30", "2027-03-03 08:00").ok).toBe(false);
    });

    test("recusa reserva em dia útil que termina depois das 22h", () => {
      expect(reservar("prof1", "INF1", "2027-03-03 20:00", "2027-03-03 22:30").ok).toBe(false);
    });

    test("aceita reserva de sábado que termina até as 12h", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 08:00", "2027-03-06 12:00").ok).toBe(true);
    });

    test("recusa reserva de sábado que termina depois das 12h", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 10:00", "2027-03-06 13:00").ok).toBe(false);
    });

    test("recusa reserva de sábado que começa depois das 12h", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 14:00", "2027-03-06 16:00").ok).toBe(false);
    });

    test("recusa reserva de sábado que começa antes das 7h", () => {
      expect(reservar("prof1", "INF1", "2027-03-06 06:00", "2027-03-06 08:00").ok).toBe(false);
    });

    test("recusa reserva em domingo", () => {
      expect(reservar("prof1", "INF1", "2027-03-07 08:00", "2027-03-07 10:00").ok).toBe(false);
    });
  });

  describe("HU06: reservas de monitor", () => {
    test("aceita monitor reservando laboratório de informática por 2h", () => {
      expect(reservar("mon1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00").ok).toBe(true);
    });

    test("aceita monitor reservando laboratório de informática por menos de 2h", () => {
      expect(reservar("mon1", "INF2", "2027-03-03 08:00", "2027-03-03 09:00").ok).toBe(true);
    });

    test("recusa monitor reservando laboratório de química", () => {
      expect(reservar("mon1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00").ok).toBe(false);
    });

    test("recusa monitor reservando por mais de 2h", () => {
      expect(reservar("mon1", "INF1", "2027-03-03 08:00", "2027-03-03 10:30").ok).toBe(false);
    });

    test("recusa monitor reservando por 4h, mesmo dentro do limite geral", () => {
      expect(reservar("mon1", "INF1", "2027-03-03 08:00", "2027-03-03 12:00").ok).toBe(false);
    });

    test("professor pode reservar laboratório de química por mais de 2h", () => {
      expect(reservar("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 11:00").ok).toBe(true);
    });

    test("recusa usuário não cadastrado (aluno que não é monitor)", () => {
      expect(reservar("aluno1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00").ok).toBe(false);
    });
  });

  describe("HU07: no máximo 3 reservas futuras por pessoa", () => {
    beforeEach(() => {
      reservarOk("prof1", "INF1", "2027-03-02 08:00", "2027-03-02 10:00");
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
    });

    test("recusa a quarta reserva futura", () => {
      expect(reservar("prof1", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(false);
    });

    test("o limite é por pessoa: outro usuário ainda pode reservar", () => {
      expect(reservar("prof2", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(true);
    });

    test("aceita nova reserva se uma das 3 foi cancelada", () => {
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const reserva = agenda.find((r) => r.usuarioId === "prof1");
      expect(reserva).toBeDefined();
      expect(sistema.cancelarReserva("prof1", reserva!.id).ok).toBe(true);
      expect(reservar("prof1", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(true);
    });

    test("aceita nova reserva se uma das 3 já começou", () => {
      agora = d("2027-03-02 09:00"); // a reserva de 02/03 8h já começou
      expect(reservar("prof1", "INF2", "2027-03-05 08:00", "2027-03-05 10:00").ok).toBe(true);
    });
  });

  describe("HU08: cancelar a própria reserva", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("aceita cancelar reserva própria a mais de 2h do início e a marca como cancelada", () => {
      const resultado = sistema.cancelarReserva("prof1", reserva.id);
      const cancelada = valorDe(resultado);
      expect(cancelada.id).toBe(reserva.id);
      expect(cancelada.status).toBe("CANCELADA");
    });

    test("aceita cancelar reserva própria pouco mais de 2h antes do início", () => {
      agora = d("2027-03-03 07:30");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(true);
    });

    test("monitor pode cancelar a própria reserva", () => {
      const doMonitor = reservarOk("mon1", "INF2", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(sistema.cancelarReserva("mon1", doMonitor.id).ok).toBe(true);
    });

    test("recusa cancelar reserva própria a menos de 2h do início", () => {
      agora = d("2027-03-03 09:00");
      expect(sistema.cancelarReserva("prof1", reserva.id).ok).toBe(false);
    });

    test("reserva continua ativa após cancelamento recusado por prazo", () => {
      agora = d("2027-03-03 09:00");
      sistema.cancelarReserva("prof1", reserva.id);
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toContain(reserva.id);
    });

    test("recusa cancelar reserva de outra pessoa", () => {
      expect(sistema.cancelarReserva("prof2", reserva.id).ok).toBe(false);
    });

    test("monitor não pode cancelar reserva de outra pessoa", () => {
      expect(sistema.cancelarReserva("mon1", reserva.id).ok).toBe(false);
    });

    test("reserva continua ativa após tentativa de cancelamento por outra pessoa", () => {
      sistema.cancelarReserva("prof2", reserva.id);
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toContain(reserva.id);
    });

    test("recusa cancelar reserva inexistente", () => {
      expect(sistema.cancelarReserva("prof1", "nao-existe").ok).toBe(false);
    });
  });

  describe("HU09: coordenação cancela qualquer reserva", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
    });

    test("coordenação cancela reserva de outra pessoa com antecedência", () => {
      const cancelada = valorDe(sistema.cancelarReserva("coord", reserva.id));
      expect(cancelada.status).toBe("CANCELADA");
    });

    test("coordenação cancela reserva a menos de 2h do início", () => {
      agora = d("2027-03-03 09:30");
      const cancelada = valorDe(sistema.cancelarReserva("coord", reserva.id));
      expect(cancelada.status).toBe("CANCELADA");
    });

    test("reserva cancelada pela coordenação deixa de aparecer na agenda", () => {
      sistema.cancelarReserva("coord", reserva.id);
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).not.toContain(reserva.id);
    });
  });

  describe("HU10: aviso ao técnico sobre cancelamentos", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
    });

    test("avisa o técnico do laboratório quando quem reservou cancela", () => {
      sistema.cancelarReserva("prof1", reserva.id);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("avisa o técnico do laboratório quando a coordenação cancela", () => {
      sistema.cancelarReserva("coord", reserva.id);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("avisa o técnico do laboratório correto", () => {
      const naQuimica = reservarOk("prof2", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      notificador.notificar.mockClear();
      sistema.cancelarReserva("prof2", naQuimica.id);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf1@ufc.br", expect.anything());
    });

    test("não avisa o técnico quando o cancelamento é recusado", () => {
      sistema.cancelarReserva("prof2", reserva.id);
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf1@ufc.br", expect.anything());
    });

    test("não avisa o técnico ao criar uma reserva", () => {
      reservarOk("prof2", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf1@ufc.br", expect.anything());
    });
  });

  describe("HU11: agenda do dia por laboratório", () => {
    test("lista as reservas do dia ordenadas pela hora de início", () => {
      const r3 = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const r1 = reservarOk("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r2 = reservarOk("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");

      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([r1.id, r2.id, r3.id]);
    });

    test("não lista reservas de outro dia nem de outro laboratório", () => {
      const doDia = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      reservarOk("prof2", "INF2", "2027-03-03 08:00", "2027-03-03 10:00");

      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([doDia.id]);
    });

    test("não lista reservas canceladas", () => {
      const cancelada = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const ativa = reservarOk("prof2", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarReserva("prof1", cancelada.id).ok).toBe(true);

      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([ativa.id]);
    });

    test("retorna lista vazia para dia sem reservas", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(sistema.listarReservas("INF1", d("2027-03-05 00:00"))).toEqual([]);
    });
  });
});
```
