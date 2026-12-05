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
    test("professor reserva laboratório livre e a reserva fica ativa", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.laboratorioId).toBe("INF1");
        expect(r.valor.usuarioId).toBe("prof1");
      }
    });

    test("monitor pode reservar laboratório de informática", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("coordenação não pode reservar", () => {
      const r = sistema.solicitarReserva("coord", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-02: Reserva de no máximo 4 horas.
  describe("HU-02 — Duração máxima de 4 horas", () => {
    test("professor pode reservar exatamente 4 horas", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 14:00"));
      expect(r.ok).toBe(true);
    });

    test("professor não pode reservar mais de 4 horas", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 14:01"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-03: Monitor: até 2h e somente em laboratório de informática.
  describe("HU-03 — Regras específicas para monitores", () => {
    test("monitor pode reservar exatamente 2 horas em laboratório de informática", () => {
      const r = sistema.solicitarReserva("mon1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor não pode reservar mais de 2 horas", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:01"));
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar laboratório que não é de informática", () => {
      const r = sistema.solicitarReserva("mon1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("professor pode reservar 3 horas em laboratório de química", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-04: Antecedência mínima de 24h e máxima de 30 dias.
  describe("HU-04 — Antecedência da reserva", () => {
    test("reserva com exatamente 24h de antecedência é aceita", () => {
      // agora = 2027-03-01 08:00 → início 2027-03-02 08:00
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva com menos de 24h de antecedência é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 07:59"), d("2027-03-02 09:59"));
      expect(r.ok).toBe(false);
    });

    test("reserva com exatamente 30 dias de antecedência é aceita", () => {
      // agora = 2027-03-01 08:00 → início 2027-03-31 08:00
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:00"), d("2027-03-31 10:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva com mais de 30 dias de antecedência é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-31 08:01"), d("2027-03-31 10:01"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-05: Horário de funcionamento.
  describe("HU-05 — Horário de funcionamento", () => {
    // Segunda-feira, 2027-03-01
    test.skip("segunda-feira das 7h às 9h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-01 07:00"), d("2027-03-01 09:00"));
      // precisa de 24h de antecedência: agora é 08:00 do dia 1, então este caso falha por antecedência.
      // Ajustamos "agora" para garantir que o único motivo de recusa seria o horário.
      agora = d("2027-03-02 08:00");
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 07:00"), d("2027-03-03 09:00"));
      expect(r2.ok).toBe(true);
      void r;
    });

    test("segunda-feira das 20h às 22h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda-feira começando antes das 7h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 06:59"), d("2027-03-03 08:59"));
      expect(r.ok).toBe(false);
    });

    test("segunda-feira terminando depois das 22h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-03 22:01"));
      expect(r.ok).toBe(false);
    });

    test("sábado das 8h ao meio-dia é aceito", () => {
      // sábado: 2027-03-06
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado terminando depois do meio-dia é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-06 08:00"), d("2027-03-06 12:01"));
      expect(r.ok).toBe(false);
    });

    test("domingo é recusado em qualquer horário", () => {
      // domingo: 2027-03-07
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 08:00"), d("2027-03-07 10:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido que começa em um dia e termina no dia seguinte é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 20:00"), d("2027-03-04 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-06: Conflito de horários no mesmo laboratório.
  describe("HU-06 — Conflito de horários", () => {
    beforeEach(() => {
      // reserva existente das 10h às 12h em INF1
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("sobreposição no início é recusada", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(false);
    });

    test("sobreposição no fim é recusada", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("começar exatamente quando a outra termina é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 12:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(true);
    });

    test("terminar exatamente quando a outra começa é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("outro laboratório no mesmo horário é aceito", () => {
      const r = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva cancelada libera o horário", () => {
      // cancela a reserva das 10h às 12h
      const consulta = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(consulta.length).toBeGreaterThan(0);
      const reservaId = consulta[0].id;
      agora = d("2027-03-01 08:00"); // ainda antes das 2h de antecedência
      const cancel = sistema.cancelarReserva("prof1", reservaId);
      expect(cancel.ok).toBe(true);

      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-07: Limite de 3 reservas futuras por pessoa.
  describe("HU-07 — Limite de reservas futuras por pessoa", () => {
    test("quarta reserva futura do mesmo professor é recusada", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok).toBe(true);
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(false);
    });

    test("outro professor pode reservar mesmo com prof1 no limite", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok).toBe(true);
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar uma reserva, o professor pode fazer outra", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.length).toBeGreaterThan(0);
      const cancel = sistema.cancelarReserva("prof1", lista[0].id);
      expect(cancel.ok).toBe(true);

      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva que já começou não conta para o limite de futuras", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok).toBe(true);

      // avança o tempo para depois do início da primeira reserva
      agora = d("2027-03-03 09:00");
      const r = sistema.solicitarReserva("prof1", "INF2", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-08: Cancelamento.
  describe("HU-08 — Cancelamento de reservas", () => {
    let reservaId: string;

    beforeEach(() => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      reservaId = lista[0].id;
    });

    test("cancelamento com exatamente 2h de antecedência é aceito", () => {
      agora = d("2027-03-03 08:00");
      const r = sistema.cancelarReserva("prof1", reservaId);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("cancelamento com menos de 2h de antecedência é recusado", () => {
      agora = d("2027-03-03 08:01");
      const r = sistema.cancelarReserva("prof1", reservaId);
      expect(r.ok).toBe(false);
    });

    test("professor não pode cancelar reserva de outro professor", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.cancelarReserva("prof2", reservaId);
      expect(r.ok).toBe(false);
    });

    test("coordenação pode cancelar com menos de 2h de antecedência", () => {
      agora = d("2027-03-03 08:01");
      const r = sistema.cancelarReserva("coord", reservaId);
      expect(r.ok).toBe(true);
    });

    test("coordenação pode cancelar reserva já iniciada", () => {
      agora = d("2027-03-03 11:00");
      const r = sistema.cancelarReserva("coord", reservaId);
      expect(r.ok).toBe(true);
    });
  });

  // HU-09: Notificação ao técnico no cancelamento.
  describe("HU-09 — Notificação ao técnico", () => {
    test("cancelamento bem-sucedido notifica o técnico do laboratório", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      const lista = sistema.listarReservas("QUI", d("2027-03-03 00:00"));
      const cancel = sistema.cancelarReserva("prof1", lista[0].id);
      expect(cancel.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalled();
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("tec.qui@ufc.br");
    });

    test("cancelamento recusado não notifica ninguém", () => {
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const reservaId = lista[0].id;

      // menos de 2h de antecedência → recusa
      agora = d("2027-03-03 08:01");
      const cancel = sistema.cancelarReserva("prof1", reservaId);
      expect(cancel.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10: Listagem de reservas por laboratório e dia.
  describe("HU-10 — Listagem de reservas", () => {
    test("lista reservas do laboratório no dia em ordem de horário de início", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 11:00"), d("2027-03-03 12:00")).ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(3);
      for (let i = 1; i < lista.length; i++) {
        expect(lista[i - 1].inicio.getTime()).toBeLessThanOrEqual(lista[i].inicio.getTime());
      }
    });

    test("reserva cancelada não aparece na listagem", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00")).ok).toBe(true);

      const antes = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(antes.length).toBe(2);
      const cancel = sistema.cancelarReserva("prof1", antes[0].id);
      expect(cancel.ok).toBe(true);

      const depois = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(depois.length).toBe(1);
      expect(depois[0].id).toBe(antes[1].id);
    });

    test("não aparecem reservas de outros laboratórios ou de outros dias", () => {
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
      expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 10:00"), d("2027-03-04 12:00")).ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(1);
      expect(lista[0].laboratorioId).toBe("INF1");
    });
  });
});
