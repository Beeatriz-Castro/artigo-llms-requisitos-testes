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
// Auxiliares
// ---------------------------------------------------------------------------

// Cria uma reserva que deve ser aceita e devolve o id dela.
function reservarOk(usuarioId: string, labId: string, inicio: string, fim: string): string {
  const r = sistema.solicitarReserva(usuarioId, labId, d(inicio), d(fim));
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("reserva deveria ter sido aceita");
  return r.valor.id;
}

// Datas de referência (março de 2027):
// 02 = terça, 03 = quarta, 04 = quinta, 05 = sexta,
// 06 = sábado, 07 = domingo, 08 = segunda.

describe("ReservaLab", () => {
  // -------------------------------------------------------------------------
  describe("HU01 – Fazer reserva (professor)", () => {
    test("professor consegue reservar um horário livre que atende às regras", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.laboratorioId).toBe("QUI");
        expect(r.valor.usuarioId).toBe("prof1");
        expect(r.valor.status).toBe("ATIVA");
        expect(r.valor.inicio.getTime()).toBe(d("2027-03-03 08:00").getTime());
        expect(r.valor.fim.getTime()).toBe(d("2027-03-03 10:00").getTime());
      }
    });

    test("reserva aceita fica visível na agenda do laboratório", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      const agenda = sistema.listarReservas("QUI", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toContain(id);
    });

    test("reserva de laboratório inexistente é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "LAB_INEXISTENTE", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva com término antes do início é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 08:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU02 – Duração máxima de 4h", () => {
    test("reserva de exatamente 4h é aceita", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 08:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva de mais de 4h é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 08:00"), d("2027-03-03 12:01"));
      expect(r.ok).toBe(false);
    });

    test("reserva bem acima de 4h é recusada", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 08:00"), d("2027-03-03 14:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU03 – Antecedência mínima (24h) e máxima (30 dias)", () => {
    test("início a menos de 24h do pedido é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 07:00"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(false);
    });

    test("início no mesmo dia do pedido é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-01 14:00"), d("2027-03-01 16:00"));
      expect(r.ok).toBe(false);
    });

    test("início no passado é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-02-26 08:00"), d("2027-02-26 10:00"));
      expect(r.ok).toBe(false);
    });

    test("início pouco mais de 24h à frente é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 09:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(true);
    });

    test("início a mais de 30 dias do pedido é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-31 09:00"), d("2027-03-31 11:00"));
      expect(r.ok).toBe(false);
    });

    test("início bem além de 30 dias é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-04-14 08:00"), d("2027-04-14 10:00"));
      expect(r.ok).toBe(false);
    });

    test("início pouco menos de 30 dias à frente é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-30 10:00"), d("2027-03-30 12:00"));
      expect(r.ok).toBe(true);
    });

    test("antecedência é contada a partir do momento do pedido (relógio)", () => {
      // Recusado agora (menos de 24h)...
      const r1 = sistema.solicitarReserva("prof1", "QUI", d("2027-03-02 07:00"), d("2027-03-02 09:00"));
      expect(r1.ok).toBe(false);
      // ...mas um horário que estava a mais de 30 dias passa a ser aceito depois que o tempo avança.
      const r2 = sistema.solicitarReserva("prof1", "QUI", d("2027-04-05 08:00"), d("2027-04-05 10:00"));
      expect(r2.ok).toBe(false);
      agora = d("2027-03-10 08:00");
      const r3 = sistema.solicitarReserva("prof1", "QUI", d("2027-04-05 08:00"), d("2027-04-05 10:00"));
      expect(r3.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU04 – Conflito de horário", () => {
    test("reserva sobreposta no mesmo laboratório é recusada", () => {
      reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 09:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva contida dentro de outra no mesmo laboratório é recusada", () => {
      reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 12:00");
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 09:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva que envolve outra no mesmo laboratório é recusada", () => {
      reservarOk("prof1", "QUI", "2027-03-03 09:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 08:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("horário idêntico no mesmo laboratório é recusado", () => {
      reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });

    test("reserva que começa exatamente quando a outra termina é aceita", () => {
      reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("reserva que termina exatamente quando a outra começa é aceita", () => {
      reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("horário de reserva cancelada pode ser reservado novamente", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(true);
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("mesmo horário em laboratórios diferentes é aceito", () => {
      reservarOk("prof1", "INF1", "2027-03-03 08:00", "2027-03-03 10:00");
      const r = sistema.solicitarReserva("prof2", "QUI", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU05 – Horário de funcionamento", () => {
    test("pedido em dia útil entre 7h e 22h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido em dia útil começando às 7h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 07:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido em dia útil terminando às 22h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-08 18:00"), d("2027-03-08 22:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido em dia útil começando antes das 7h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 06:00"), d("2027-03-03 08:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido de segunda das 20h às 23h é recusado (ultrapassa 22h)", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-08 20:00"), d("2027-03-08 23:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido de sábado que termina até 12h é aceito", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-06 08:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido de sábado que termina depois das 12h é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-06 10:00"), d("2027-03-06 13:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido de sábado à tarde é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-06 14:00"), d("2027-03-06 16:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido de domingo é recusado", () => {
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-07 08:00"), d("2027-03-07 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU06 – Reserva por monitor", () => {
    test("monitor reserva laboratório de informática por 2h", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor reserva laboratório de informática por menos de 2h", () => {
      const r = sistema.solicitarReserva("mon1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(true);
    });

    test("monitor não pode reservar laboratório de Química", () => {
      const r = sistema.solicitarReserva("mon1", "QUI", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar mais de 2h", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:01"));
      expect(r.ok).toBe(false);
    });

    test("monitor não pode reservar 3h mesmo dentro do limite geral de 4h", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });

    test("monitor também precisa respeitar as demais regras (antecedência)", () => {
      const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-01 14:00"), d("2027-03-01 16:00"));
      expect(r.ok).toBe(false);
    });

    test("usuário não cadastrado (aluno comum) não pode reservar", () => {
      const r = sistema.solicitarReserva("aluno1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU07 – Limite de 3 reservas futuras", () => {
    test("4ª reserva futura ativa é recusada", () => {
      reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "QUI", "2027-03-04 08:00", "2027-03-04 10:00");
      reservarOk("prof1", "QUI", "2027-03-05 08:00", "2027-03-05 10:00");
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(false);
    });

    test("3ª reserva futura é aceita", () => {
      reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "QUI", "2027-03-04 08:00", "2027-03-04 10:00");
      const r = sistema.solicitarReserva("prof1", "QUI", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      expect(r.ok).toBe(true);
    });

    test("limite é por pessoa: outro professor ainda pode reservar", () => {
      reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "QUI", "2027-03-04 08:00", "2027-03-04 10:00");
      reservarOk("prof1", "QUI", "2027-03-05 08:00", "2027-03-05 10:00");
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar uma das 3, uma nova reserva é aceita", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      reservarOk("prof1", "QUI", "2027-03-04 08:00", "2027-03-04 10:00");
      reservarOk("prof1", "QUI", "2027-03-05 08:00", "2027-03-05 10:00");
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(true);
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r.ok).toBe(true);
    });

    test("após uma das 3 já ter começado, uma nova reserva é aceita", () => {
      reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      reservarOk("prof1", "QUI", "2027-03-04 10:00", "2027-03-04 12:00");
      reservarOk("prof1", "QUI", "2027-03-05 10:00", "2027-03-05 12:00");
      agora = d("2027-03-03 11:00"); // a primeira já começou
      const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 10:00"), d("2027-03-08 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU08 – Cancelar a própria reserva", () => {
    test("professor cancela a própria reserva com bastante antecedência", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.cancelarReserva("prof1", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("professor cancela faltando mais de 2h para o início", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      agora = d("2027-03-03 07:00"); // faltam 3h
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(true);
    });

    test("cancelamento faltando menos de 2h para o início é recusado", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      agora = d("2027-03-03 08:30"); // falta 1h30
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(false);
    });

    test("cancelamento após o início da reserva é recusado", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(false);
    });

    test("monitor cancela a própria reserva", () => {
      const id = reservarOk("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarReserva("mon1", id).ok).toBe(true);
    });

    test("professor não pode cancelar reserva de outra pessoa", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarReserva("prof2", id).ok).toBe(false);
    });

    test("monitor não pode cancelar reserva de outra pessoa", () => {
      const id = reservarOk("prof1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarReserva("mon1", id).ok).toBe(false);
    });

    test("reserva de outra pessoa continua ativa após tentativa indevida", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      sistema.cancelarReserva("prof2", id);
      const agenda = sistema.listarReservas("QUI", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toContain(id);
    });

    test("cancelar reserva inexistente falha", () => {
      expect(sistema.cancelarReserva("prof1", "reserva-que-nao-existe").ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU09 – Cancelamento pela coordenação", () => {
    test("coordenação cancela reserva de qualquer pessoa", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.cancelarReserva("coord", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.valor.status).toBe("CANCELADA");
    });

    test("coordenação cancela faltando menos de 2h para o início", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      agora = d("2027-03-03 09:30");
      expect(sistema.cancelarReserva("coord", id).ok).toBe(true);
    });

    test("coordenação cancela reserva já em andamento", () => {
      const id = reservarOk("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00");
      agora = d("2027-03-03 10:30");
      expect(sistema.cancelarReserva("coord", id).ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU10 – Aviso ao técnico sobre cancelamento", () => {
    test("técnico do laboratório é avisado quando quem reservou cancela", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof1", id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("técnico do laboratório é avisado quando a coordenação cancela", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("coord", id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("técnicos de outros laboratórios não são avisados", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      sistema.cancelarReserva("prof1", id);
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).not.toContain("tec.inf1@ufc.br");
      expect(emails).not.toContain("tec.inf2@ufc.br");
    });

    test("aviso vai para o técnico do laboratório correto (Informática 2)", () => {
      const id = reservarOk("prof1", "INF2", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      sistema.cancelarReserva("prof1", id);
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).toContain("tec.inf2@ufc.br");
      expect(emails).not.toContain("tec.inf1@ufc.br");
      expect(emails).not.toContain("tec.qui@ufc.br");
    });

    test("cancelamento recusado não gera aviso ao técnico", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");
      notificador.notificar.mockClear();
      expect(sistema.cancelarReserva("prof2", id).ok).toBe(false);
      const emails = notificador.notificar.mock.calls.map((c) => c[0]);
      expect(emails).not.toContain("tec.qui@ufc.br");
    });
  });

  // -------------------------------------------------------------------------
  describe("HU11 – Agenda diária por laboratório", () => {
    test("lista as reservas ativas do dia em ordem crescente de início", () => {
      const idTarde = reservarOk("prof1", "QUI", "2027-03-03 14:00", "2027-03-03 16:00");
      const idManha = reservarOk("prof2", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      const idMeio = reservarOk("mon1", "INF1", "2027-03-03 10:00", "2027-03-03 12:00"); // outro lab
      const idMeioQui = reservarOk("prof2", "QUI", "2027-03-03 10:00", "2027-03-03 12:00");

      const agenda = sistema.listarReservas("QUI", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([idManha, idMeioQui, idTarde]);
      expect(agenda.map((r) => r.id)).not.toContain(idMeio);
    });

    test("não lista reservas de outros dias", () => {
      const idDia3 = reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      const idDia4 = reservarOk("prof1", "QUI", "2027-03-04 08:00", "2027-03-04 10:00");
      const agenda = sistema.listarReservas("QUI", d("2027-03-03 12:00"));
      const ids = agenda.map((r) => r.id);
      expect(ids).toContain(idDia3);
      expect(ids).not.toContain(idDia4);
    });

    test("reservas canceladas não aparecem na agenda", () => {
      const idCancelada = reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      const idAtiva = reservarOk("prof2", "QUI", "2027-03-03 14:00", "2027-03-03 16:00");
      expect(sistema.cancelarReserva("prof1", idCancelada).ok).toBe(true);
      const agenda = sistema.listarReservas("QUI", d("2027-03-03 00:00"));
      expect(agenda.map((r) => r.id)).toEqual([idAtiva]);
      expect(agenda.every((r) => r.status === "ATIVA")).toBe(true);
    });

    test("dia sem reservas retorna agenda vazia", () => {
      expect(sistema.listarReservas("QUI", d("2027-03-03 00:00"))).toEqual([]);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU12 – Coordenação acompanha e cancela", () => {
    test("coordenação consegue consultar a agenda e cancelar reservas", () => {
      const id = reservarOk("prof1", "QUI", "2027-03-03 08:00", "2027-03-03 10:00");
      expect(sistema.listarReservas("QUI", d("2027-03-03 00:00")).map((r) => r.id)).toContain(id);
      expect(sistema.cancelarReserva("coord", id).ok).toBe(true);
      expect(sistema.listarReservas("QUI", d("2027-03-03 00:00")).map((r) => r.id)).not.toContain(id);
    });
  });
});
```
