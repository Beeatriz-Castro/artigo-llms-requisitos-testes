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
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  // HU-01: Somente professores e monitores fazem reservas; coordenação não.
  describe("HU-01 — Perfis autorizados a reservar", () => {
    test("professor pode reservar um laboratório livre", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor pode reservar um laboratório de informática", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("coordenação não pode reservar", () => {
      const r = sistema.solicitarReserva("coord", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente não pode reservar", () => {
      const r = sistema.solicitarReserva("ninguem", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-02: Cada reserva tem no máximo quatro horas.
  describe("HU-02 — Limite de 4 horas", () => {
    test("reserva de exatamente 4 horas é aceita", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva de mais de 4 horas é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 10:00"), d("2027-03-02 14:01"));
      expect(r.ok).toBe(false);
    });

    test("reserva de 5 horas é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 10:00"), d("2027-03-02 15:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-03: Monitor reserva laboratório de informática por até duas horas.
  describe("HU-03 — Regras específicas de monitor", () => {
    test("monitor pode reservar exatamente 2 horas em laboratório de informática", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor não pode reservar mais de 2 horas", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:30"));
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar laboratório que não é de informática", () => {
      const r = sistema.solicitarReserva("mon1", "QUI", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("professor pode reservar 3 horas em laboratório que não é de informática", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-04: Antecedência de pelo menos 24 horas e no máximo 30 dias.
  describe("HU-04 — Antecedência da reserva", () => {
    test("reserva com exatamente 24 horas de antecedência é aceita", () => {
      // agora = 2027-03-01 08:00; início = 2027-03-02 08:00
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva com menos de 24 horas de antecedência é recusada", () => {
      // início = 2027-03-02 07:59
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:59"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva com exatamente 30 dias de antecedência é aceita", () => {
      // agora = 2027-03-01 08:00; 30 dias depois = 2027-03-31 08:00
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 10:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva com mais de 30 dias de antecedência é recusada", () => {
      // 2027-03-31 08:01
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:01"), d("2027-03-31 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-05: Reservas inteiras dentro do horário de funcionamento.
  describe("HU-05 — Horário de funcionamento", () => {
    test.skip("segunda a sexta: reserva das 7h às 9h é aceita", () => {
      // 2027-03-02 é terça-feira
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:00"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda a sexta: reserva das 20h às 22h é aceita", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 20:00"), d("2027-03-02 22:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda a sexta: reserva que começa antes das 7h é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 06:59"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta: reserva que termina depois das 22h é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 20:00"), d("2027-03-02 22:01"));
      expect(r.ok).toBe(false);
    });

    test("sábado: reserva das 8h ao meio-dia é aceita", () => {
      // 2027-03-06 é sábado
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado: reserva que termina depois do meio-dia é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 10:00"), d("2027-03-06 12:01"));
      expect(r.ok).toBe(false);
    });

    test("domingo: reserva em qualquer horário é recusada", () => {
      // 2027-03-07 é domingo
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva que começa em um dia e termina no dia seguinte é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 21:00"), d("2027-03-03 01:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-06: Conflitos de horário no mesmo laboratório.
  describe("HU-06 — Conflito de horários", () => {
    beforeEach(() => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva sobreposta no início é recusada", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 11:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva sobreposta no fim é recusada", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 09:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva que começa quando a outra termina é aceita", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 12:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva que termina quando a outra começa é aceita", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva em outro laboratório no mesmo horário é aceita", () => {
      const r = sistema.solicitarReserva("prof2", "INF2", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva no mesmo horário após cancelamento é aceita", () => {
      const original = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      expect(original.ok).toBe(true);
      if (!original.ok) return;
      const cancel = sistema.cancelarReserva("prof1", original.valor.id);
      expect(cancel.ok).toBe(true);
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-07: No máximo três reservas futuras por pessoa.
  describe("HU-07 — Limite de reservas futuras por pessoa", () => {
    const criarTresReservas = () => {
      const a = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      const b = sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const c = sistema.solicitarReserva("prof1", "QUI", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      expect(a.ok).toBe(true);
      expect(b.ok).toBe(true);
      expect(c.ok).toBe(true);
      return [a, b, c] as const;
    };

    test("quarta reserva futura é recusada", () => {
      criarTresReservas();
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r.ok).toBe(false);
    });

    test("limite é por pessoa: outro professor ainda pode reservar", () => {
      criarTresReservas();
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar uma reserva, pode pedir outra", () => {
      const [a] = criarTresReservas();
      if (!a.ok) return;
      const cancel = sistema.cancelarReserva("prof1", a.valor.id);
      expect(cancel.ok).toBe(true);
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva que já começou não conta para o limite", () => {
      criarTresReservas();
      // Avança o tempo para depois do início da primeira reserva (2027-03-02 08:00)
      agora = d("2027-03-02 09:00");
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-08: Cancelamento.
  describe("HU-08 — Cancelamento de reservas", () => {
    test("autor cancela com exatamente 2 horas de antecedência", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 08:00"); // exatamente 2 horas antes
      const c = sistema.cancelarReserva("prof1", r.valor.id);
      expect(c.ok).toBe(true);
    });

    test("autor não cancela com menos de 2 horas de antecedência", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 08:01"); // menos de 2 horas antes
      const c = sistema.cancelarReserva("prof1", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("professor não pode cancelar reserva de outro professor", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarReserva("prof2", r.valor.id);
      expect(c.ok).toBe(false);
    });

    test("coordenação pode cancelar com menos de 2 horas de antecedência", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 09:30");
      const c = sistema.cancelarReserva("coord", r.valor.id);
      expect(c.ok).toBe(true);
    });

    test("coordenação pode cancelar reserva já iniciada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 11:00"); // reserva em andamento
      const c = sistema.cancelarReserva("coord", r.valor.id);
      expect(c.ok).toBe(true);
    });
  });

  // HU-09: Notificação ao técnico em cancelamentos.
  describe("HU-09 — Notificação ao técnico", () => {
    test("técnico do laboratório é notificado quando a reserva é cancelada", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      notificador.notificar.mockClear();
      const c = sistema.cancelarReserva("prof1", r.valor.id);
      expect(c.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      expect(notificador.notificar.mock.calls.some(([email]) => email === "tec.qui@ufc.br")).toBe(true);
    });

    test("ninguém é notificado quando o cancelamento é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      agora = d("2027-03-02 09:30"); // menos de 2 horas
      notificador.notificar.mockClear();
      const c = sistema.cancelarReserva("prof1", r.valor.id);
      expect(c.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10: Consulta de reservas por laboratório e dia.
  describe("HU-10 — Consulta de reservas", () => {
    test("reservas aparecem em ordem de horário de início", () => {
      const a = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      const b = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      const c = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(a.ok && b.ok && c.ok).toBe(true);
      const lista = sistema.listarReservas("INF1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(3);
      for (let i = 1; i < lista.length; i++) {
        expect(lista[i - 1].inicio.getTime()).toBeLessThanOrEqual(lista[i].inicio.getTime());
      }
    });

    test("reserva cancelada não aparece na consulta", () => {
      const a = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      const b = sistema.solicitarReserva("prof2", "INF1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(a.ok && b.ok).toBe(true);
      if (!a.ok) return;
      const c = sistema.cancelarReserva("prof1", a.valor.id);
      expect(c.ok).toBe(true);
      const lista = sistema.listarReservas("INF1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].id).toBe(b.ok ? b.valor.id : "");
    });

    test("reservas de outros laboratórios ou dias não aparecem", () => {
      const a = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      const b = sistema.solicitarReserva("prof1", "INF2", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      const c = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(a.ok && b.ok && c.ok).toBe(true);
      const lista = sistema.listarReservas("INF1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].laboratorioId).toBe("INF1");
      expect(lista[0].inicio.getDate()).toBe(d("2027-03-02 00:00").getDate());
    });
  });
});
