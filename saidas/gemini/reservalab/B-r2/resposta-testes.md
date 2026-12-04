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
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  describe("HU-01 — Solicitação básica e perfis permitidos", () => {
    test("aceita reserva de professor quando cumpre todas as regras e fica ativa", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.laboratorioId).toBe("INF1");
        expect(res.valor.usuarioId).toBe("prof1");
        expect(res.valor.status).toBe("ATIVA");
      }
    });

    test("recusa reserva feita por membro da coordenação", () => {
      const res = sistema.solicitarReserva(
        "coord",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(res.ok).toBe(false);
    });

    test("recusa reserva de usuário inexistente ou laboratório inexistente", () => {
      const resUsuarioInvalido = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const resLabInvalido = sistema.solicitarReserva(
        "prof1",
        "INEXISTENTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resUsuarioInvalido.ok).toBe(false);
      expect(resLabInvalido.ok).toBe(false);
    });
  });

  describe("HU-02 — Duração máxima para professores", () => {
    test("aceita reserva de professor com exatamente 4 horas", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("recusa reserva de professor com mais de 4 horas", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );

      expect(res.ok).toBe(false);
    });

    test("recusa reserva com fim igual ou anterior ao início", () => {
      const resIgual = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );
      const resInvertido = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 10:00"),
      );

      expect(resIgual.ok).toBe(false);
      expect(resInvertido.ok).toBe(false);
    });
  });

  describe("HU-03 — Regras específicas para monitores", () => {
    test("aceita reserva de monitor de exatamente 2 horas em laboratório de informática", () => {
      const res = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("recusa reserva de monitor com mais de 2 horas", () => {
      const res = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:01"),
      );

      expect(res.ok).toBe(false);
    });

    test("recusa reserva de monitor em laboratório que não é de informática", () => {
      const res = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      expect(res.ok).toBe(false);
    });

    test("aceita reserva de professor de 3 horas em laboratório que não é de informática", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 08:00"),
        d("2027-03-03 11:00"),
      );

      expect(res.ok).toBe(true);
    });
  });

  describe("HU-04 — Antecedência mínima e máxima", () => {
    test("aceita reserva quando faltam exatamente 24 horas para o início", () => {
      // agora = 2027-03-01 08:00
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("recusa reserva quando faltam menos de 24 horas para o início", () => {
      // agora = 2027-03-01 08:00
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:59"),
      );

      expect(res.ok).toBe(false);
    });

    test("aceita reserva quando faltam exatamente 30 dias para o início", () => {
      // agora = 2027-03-01 08:00 -> +30 dias = 2027-03-31 08:00 (quarta-feira)
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("recusa reserva quando faltam mais de 30 dias para o início", () => {
      // agora = 2027-03-01 08:00 -> > 30 dias
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:01"),
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-05 — Horário de funcionamento dos laboratórios", () => {
    test("aceita reserva de segunda a sexta das 7h às 9h e das 20h às 22h", () => {
      const resManha = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 09:00"),
      );
      const resNoite = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:00"),
      );

      expect(resManha.ok).toBe(true);
      expect(resNoite.ok).toBe(true);
    });

    test("recusa reserva de segunda a sexta antes das 7h ou depois das 22h", () => {
      const resAntes = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:59"),
        d("2027-03-03 09:00"),
      );
      const resDepois = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:01"),
      );

      expect(resAntes.ok).toBe(false);
      expect(resDepois.ok).toBe(false);
    });

    test("aceita reserva no sábado das 8h ao meio-dia", () => {
      // 2027-03-06 é sábado
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("recusa reserva no sábado que termina depois do meio-dia", () => {
      // 2027-03-06 é sábado
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:01"),
      );

      expect(res.ok).toBe(false);
    });

    test("recusa reserva no domingo em qualquer horário", () => {
      // 2027-03-07 é domingo
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 08:00"),
        d("2027-03-07 10:00"),
      );

      expect(res.ok).toBe(false);
    });

    test("recusa reserva que começa em um dia e termina no dia seguinte", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-04 01:00"),
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-06 — Conflito de horários no mesmo laboratório", () => {
    test("recusa sobreposição parcial posterior (10h-12h vs 11h-13h)", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r1.ok).toBe(true);

      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );
      expect(r2.ok).toBe(false);
    });

    test("recusa sobreposição parcial anterior (10h-12h vs 9h-11h)", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r1.ok).toBe(true);

      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );
      expect(r2.ok).toBe(false);
    });

    test("aceita reservas adjacentes no mesmo laboratório (10h-12h com 12h-13h e 8h-10h)", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const rDepois = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 13:00"),
      );
      const rAntes = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(r1.ok).toBe(true);
      expect(rDepois.ok).toBe(true);
      expect(rAntes.ok).toBe(true);
    });

    test("aceita reserva no mesmo horário em laboratório diferente", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });

    test("aceita nova reserva em horário previamente cancelado", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r1.ok).toBe(true);

      if (r1.ok) {
        const canc = sistema.cancelarReserva("prof1", r1.valor.id);
        expect(canc.ok).toBe(true);
      }

      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r2.ok).toBe(true);
    });
  });

  describe("HU-07 — Limite de três reservas futuras por pessoa", () => {
    test("recusa a quarta reserva futura da mesma pessoa", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(false);
    });

    test("permite que outro professor reserve mesmo quando um professor já tem três reservas futuras", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));

      const rOutro = sistema.solicitarReserva("prof2", "INF2", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(rOutro.ok).toBe(true);
    });

    test("libera vaga na cota quando uma das três reservas futuras é cancelada", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));

      expect(r1.ok).toBe(true);
      if (r1.ok) {
        const canc = sistema.cancelarReserva("prof1", r1.valor.id);
        expect(canc.ok).toBe(true);
      }

      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r4.ok).toBe(true);
    });

    test("permite nova reserva quando uma das três reservas já começou", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));

      // Avança o relógio para o momento em que a primeira reserva já começou
      agora = d("2027-03-03 08:00");

      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r4.ok).toBe(true);
    });
  });

  describe("HU-08 — Cancelamento de reservas", () => {
    test("aceita cancelamento pelo criador quando faltam exatamente 2 horas para o início", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);

      agora = d("2027-03-03 08:00"); // exatamente 2h antes

      if (r.ok) {
        const canc = sistema.cancelarReserva("prof1", r.valor.id);
        expect(canc.ok).toBe(true);
        if (canc.ok) {
          expect(canc.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento pelo criador quando faltam menos de 2 horas para o início", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);

      agora = d("2027-03-03 08:01"); // 1h59 antes

      if (r.ok) {
        const canc = sistema.cancelarReserva("prof1", r.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("recusa cancelamento feito por outro professor que não criou a reserva", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);

      if (r.ok) {
        const canc = sistema.cancelarReserva("prof2", r.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("aceita cancelamento pela coordenação com menos de 2 horas ou após o início da reserva", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);

      // Às 09:30, r2 já começou e falta 30min para r1
      agora = d("2027-03-03 09:30");

      if (r1.ok) {
        const canc1 = sistema.cancelarReserva("coord", r1.valor.id);
        expect(canc1.ok).toBe(true);
      }
      if (r2.ok) {
        const canc2 = sistema.cancelarReserva("coord", r2.valor.id);
        expect(canc2.ok).toBe(true);
      }
    });

    test("recusa cancelamento de reserva inexistente ou já cancelada", () => {
      const cancInexistente = sistema.cancelarReserva("coord", "nao-existe");
      expect(cancInexistente.ok).toBe(false);

      const r = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);

      if (r.ok) {
        expect(sistema.cancelarReserva("prof1", r.valor.id).ok).toBe(true);
        expect(sistema.cancelarReserva("coord", r.valor.id).ok).toBe(false);
      }
    });
  });

  describe("HU-09 — Notificação ao técnico em cancelamentos", () => {
    test("envia notificação para o e-mail do técnico do laboratório quando uma reserva é cancelada", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);

      notificador.notificar.mockClear();

      if (r.ok) {
        const canc = sistema.cancelarReserva("prof1", r.valor.id);
        expect(canc.ok).toBe(true);
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });

    test("não envia notificação quando o pedido de cancelamento é recusado", () => {
      const r = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r.ok).toBe(true);

      notificador.notificar.mockClear();

      if (r.ok) {
        const canc = sistema.cancelarReserva("prof2", r.valor.id);
        expect(canc.ok).toBe(false);
      }

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10 — Consulta diária ordenada de reservas por laboratório", () => {
    test("retorna as reservas do laboratório no dia ordenadas pelo horário de início", () => {
      const rTarde = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      const rManha = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const rNoite = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 18:00"),
        d("2027-03-03 20:00"),
      );

      expect(rTarde.ok && rManha.ok && rNoite.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(3);
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-03 08:00").getTime());
      expect(lista[1].inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
      expect(lista[2].inicio.getTime()).toBe(d("2027-03-03 18:00").getTime());
    });

    test("não inclui reservas canceladas na listagem do dia", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(r1.ok && r2.ok).toBe(true);

      if (r1.ok) {
        expect(sistema.cancelarReserva("prof1", r1.valor.id).ok).toBe(true);
      }

      const lista = sistema.listarReservas("INF1", d("2027-03-03 12:00"));
      expect(lista).toHaveLength(1);
      if (r2.ok) {
        expect(lista[0].id).toBe(r2.valor.id);
      }
    });

    test("não inclui reservas de outros laboratórios ou de outros dias", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );

      const lista = sistema.listarReservas("INF1", d("2027-03-03 15:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].laboratorioId).toBe("INF1");
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-03 08:00").getTime());
    });
  });
});

```
