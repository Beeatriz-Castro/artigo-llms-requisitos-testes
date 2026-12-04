```typescript
// arquivo: testes/sistema-reservas.test.ts
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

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
// Testes
// ---------------------------------------------------------------------------

// Função auxiliar: cria uma reserva que deve dar certo e devolve o id dela.
function reservarOk(usuarioId: string, labId: string, inicio: string, fim: string): string {
  const r = sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("a reserva deveria ter sido aceita");
  return r.valor.id;
}

describe("ReservaLab", () => {
  // -------------------------------------------------------------------------
  describe("HU01: Fazer reserva (professor)", () => {
    test("professor reserva um horário livre e válido e a reserva fica ativa", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.usuarioId).toBe("prof1");
        expect(r.valor.laboratorioId).toBe("INF1");
        expect(r.valor.inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
        expect(r.valor.fim.getTime()).toBe(d("2027-03-03 16:00").getTime());
      }
    });

    test("professor pode reservar exatamente 4 horas", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 18:00"));
      expect(r.ok).toBe(true);
    });

    test("professor não pode reservar mais de 4 horas", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 18:30"));
      expect(r.ok).toBe(false);
    });

    test("reserva com menos de 24 horas de antecedência é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-01 14:00"), d("2027-03-01 16:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva para pouco menos de 24 horas depois é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:30"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva com pouco mais de 24 horas de antecedência é aceita", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 09:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva com início a mais de 30 dias é recusada", () => {
      // 1º/03 8h + 30 dias = 31/03 8h; 1º/04 (quinta) passa do limite
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-04-01 09:00"), d("2027-04-01 11:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva com início pouco antes de 30 dias é aceita", () => {
      // 30/03/2027 é terça-feira
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-30 09:00"), d("2027-03-30 11:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva no passado é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-02-24 09:00"), d("2027-02-24 11:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva com fim antes do início é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 16:00"), d("2027-03-03 14:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva de laboratório inexistente é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "XYZ", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02: Impedir conflito de horário", () => {
    test("pedido sobreposto a uma reserva ativa no mesmo laboratório é recusado", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido contido dentro de uma reserva existente é recusado", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 12:00");
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido que envolve uma reserva existente é recusado", () => {
      reservarOk("prof1", "INF1", "2027-03-03 09:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido com o mesmo horário exato é recusado", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido que começa quando a outra reserva termina é aceito", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido que termina quando a outra reserva começa é aceito", () => {
      reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("mesmo horário em outro laboratório é aceito", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("horário de uma reserva cancelada pode ser reservado de novo", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(true);
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03: Respeitar o horário de funcionamento", () => {
    test("dia útil das 7h às 9h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 07:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(true);
    });

    test("dia útil das 20h às 22h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:00"));
      expect(r.ok).toBe(true);
    });

    test("dia útil começando antes das 7h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 06:30"), d("2027-03-03 08:00"));
      expect(r.ok).toBe(false);
    });

    test("dia útil terminando depois das 22h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 21:00"), d("2027-03-03 22:30"));
      expect(r.ok).toBe(false);
    });

    test("sexta-feira dentro do horário é aceita", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 14:00"), d("2027-03-05 16:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado das 8h às 12h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado começando antes das 7h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 06:00"), d("2027-03-06 08:00"));
      expect(r.ok).toBe(false);
    });

    test("sábado terminando depois das 12h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 11:00"), d("2027-03-06 13:00"));
      expect(r.ok).toBe(false);
    });

    test("sábado à tarde é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 14:00"), d("2027-03-06 16:00"));
      expect(r.ok).toBe(false);
    });

    test("domingo é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 09:00"), d("2027-03-07 11:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04: Reserva por monitor", () => {
    test("monitor reserva laboratório de informática por 2 horas", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("ATIVA");
    });

    test("monitor reserva laboratório de informática por 1 hora", () => {
      const r = sistema.solicitarReserva("mon1", "INF2", d("2027-03-03 14:00"), d("2027-03-03 15:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor não pode reservar laboratório de química", () => {
      const r = sistema.solicitarReserva("mon1", "QUI", d("2027-03-03 14:00"), d("2027-03-03 15:00"));
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar mais de 2 horas", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:30"));
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar 3 horas", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 17:00"));
      expect(r.ok).toBe(false);
    });

    test("monitor também precisa respeitar as demais regras (antecedência)", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-01 14:00"), d("2027-03-01 15:00"));
      expect(r.ok).toBe(false);
    });

    test("usuário que não é professor nem monitor (não cadastrado) não pode reservar", () => {
      const r = sistema.solicitarReserva("aluno1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 15:00"));
      expect(r.ok).toBe(false);
    });

    test("professor pode reservar laboratório de química", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05: Limitar reservas futuras", () => {
    test("com 3 reservas ativas futuras, a quarta é recusada", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      reservarOk("prof1", "INF1", "2027-03-05 08:00", "2027-03-05 10:00");
      const r = sistema.solicitarReserva("prof1", "INF2", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(false);
    });

    test("o limite é por pessoa: outro professor ainda pode reservar", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      reservarOk("prof1", "INF1", "2027-03-05 08:00", "2027-03-05 10:00");
      const r = sistema.solicitarReserva("prof2", "INF2", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });

    test("com 3 reservas e uma cancelada, uma nova é aceita", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      reservarOk("prof1", "INF1", "2027-03-05 08:00", "2027-03-05 10:00");
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(true);
      const r = sistema.solicitarReserva("prof1", "INF2", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });

    test("com 3 reservas e uma já começada, uma nova é aceita", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      reservarOk("prof1", "INF1", "2027-03-05 08:00", "2027-03-05 10:00");
      agora = d("2027-03-03 09:00"); // a primeira já começou
      const r = sistema.solicitarReserva("prof1", "INF2", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06: Cancelar a própria reserva", () => {
    test("professor cancela a própria reserva com bastante antecedência", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const r = sistema.cancelarReserva("prof1", id);
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.id).toBe(id);
        expect(r.valor.status).toBe("CANCELADA");
      }
    });

    test("monitor cancela a própria reserva", () => {
      const id = reservarOk("mon1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const r = sistema.cancelarReserva("mon1", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("cancelamento com 3 horas de antecedência é aceito", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      agora = d("2027-03-03 11:00");
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(true);
    });

    test("cancelamento com menos de 2 horas de antecedência é recusado", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      agora = d("2027-03-03 13:00");
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(false);
    });

    test("após a recusa por menos de 2 horas, a reserva continua ativa", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      agora = d("2027-03-03 13:00");
      sistema.cancelarReserva("prof1", id);
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toContain(id);
    });

    test("cancelamento de reserva já iniciada pelo dono é recusado", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      agora = d("2027-03-03 15:00");
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(false);
    });

    test("professor não pode cancelar a reserva de outra pessoa", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(sistema.cancelarReserva("prof2", id).ok).toBe(false);
    });

    test("monitor não pode cancelar a reserva de um professor", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(sistema.cancelarReserva("mon1", id).ok).toBe(false);
    });

    test("tentativa de cancelar reserva alheia não muda o status dela", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      sistema.cancelarReserva("prof2", id);
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toContain(id);
    });

    test("cancelar reserva inexistente falha", () => {
      expect(sistema.cancelarReserva("prof1", "nao-existe").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07: Cancelamento pela coordenação", () => {
    test("coordenação cancela reserva de outra pessoa com antecedência", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const r = sistema.cancelarReserva("coord", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("coordenação cancela faltando menos de 2 horas", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      agora = d("2027-03-03 13:30");
      const r = sistema.cancelarReserva("coord", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("coordenação cancela reserva de monitor", () => {
      const id = reservarOk("mon1", "INF2", "2027-03-03 14:00", "2027-03-03 16:00");
      agora = d("2027-03-03 13:00");
      expect(sistema.cancelarReserva("coord", id).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08: Avisar o técnico sobre o cancelamento", () => {
    test("cancelamento pelo dono avisa o técnico do laboratório", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));
    });

    test("cancelamento pela coordenação avisa o técnico do laboratório", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 16:00");
      notificador.notificar.mockClear();
      agora = d("2027-03-03 13:30");
      expect(sistema.cancelarReserva("coord", id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("o aviso vai apenas para o técnico do laboratório da reserva", () => {
      const id = reservarOk("prof1", "INF2", "2027-03-03 14:00", "2027-03-03 16:00");
      notificador.notificar.mockClear();
      sistema.cancelarReserva("prof1", id);
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("tec.inf2@ufc.br");
      expect(emails).not.toContain("tec.inf1@ufc.br");
      expect(emails).not.toContain("tec.qui@ufc.br");
    });

    test("cancelamento recusado não avisa o técnico", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof2", id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalledWith("tec.inf1@ufc.br", expect.anything());
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09: Ver a agenda do dia", () => {
    test("lista as reservas ativas do dia ordenadas pela hora de início", () => {
      const idTarde = reservarOk("prof1", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      const idManha = reservarOk("prof2", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const idMeio = reservarOk("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([idManha, idMeio, idTarde]);
    });

    test("não mostra reservas canceladas", () => {
      const id1 = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const id2 = reservarOk("prof2", "INF1", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(sistema.cancelarReserva("prof1", id1).ok).toBe(true);
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([id2]);
      agenda.forEach((r) => expect(r.status).toBe("ATIVA"));
    });

    test("não mostra reservas de outros dias", () => {
      const idHoje = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof2", "INF1", "2027-03-04 08:00", "2027-03-04 10:00");
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([idHoje]);
    });

    test("não mostra reservas de outros laboratórios", () => {
      const idInf1 = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof2", "INF2", "2027-03-03 08:00", "2027-03-03 10:00");
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([idInf1]);
    });

    test("a data consultada pode ter qualquer horário do dia", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const agenda = sistema.listarReservas("INF1", d("2027-03-03 17:45"));
      expect(agenda.map((r) => r.id)).toEqual([id]);
    });

    test("dia sem reservas devolve lista vazia", () => {
      expect(sistema.listarReservas("INF1", d("2027-03-03 00:00"))).toEqual([]);
    });
  });
});
```
