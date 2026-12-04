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
// Testes automatizados
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  describe("HU-01: Solicitação básica e permissão por perfil", () => {
    test("aceita reserva válida de professor e mantém status ATIVA", () => {
      const inicio = d("2027-03-03 10:00");
      const fim = d("2027-03-03 12:00");
      const res = sistema.solicitarReserva("prof1", "INF1", inicio, fim);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.status).toBe("ATIVA");
        expect(res.valor.usuarioId).toBe("prof1");
        expect(res.valor.laboratorioId).toBe("INF1");
        expect(res.valor.inicio).toEqual(inicio);
        expect(res.valor.fim).toEqual(fim);
        expect(res.valor.id).toBeTruthy();
      }
    });

    test("recusa reserva solicitada por membro da coordenação", () => {
      const res = sistema.solicitarReserva(
        "coord",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(false);
    });

    test("recusa reserva para usuário inexistente", () => {
      const res = sistema.solicitarReserva(
        "usuario-inexistente",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(false);
    });

    test("recusa reserva para laboratório inexistente", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "LAB-INEXISTENTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(false);
    });

    test("recusa reserva quando fim é igual ou anterior ao início", () => {
      const resIgual = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );
      expect(resIgual.ok).toBe(false);

      const resAnterior = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 10:00"),
      );
      expect(resAnterior.ok).toBe(false);
    });
  });

  describe("HU-02: Duração máxima de 4 horas para reservas", () => {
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
  });

  describe("HU-03: Regras específicas para monitores", () => {
    test("aceita reserva de monitor de exatamente 2 horas em laboratório de informática", () => {
      const res = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("recusa reserva de monitor com mais de 2 horas em laboratório de informática", () => {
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
        d("2027-03-03 14:00"),
        d("2027-03-03 17:00"),
      );
      expect(res.ok).toBe(true);
    });
  });

  describe("HU-04: Antecedência mínima de 24 horas e máxima de 30 dias", () => {
    test("aceita reserva com exatamente 24 horas de antecedência", () => {
      // agora = 2027-03-01 08:00
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("recusa reserva com menos de 24 horas de antecedência", () => {
      // agora = 2027-03-01 08:00
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 10:00"),
      );
      expect(res.ok).toBe(false);
    });

    test("aceita reserva com exatamente 30 dias de antecedência", () => {
      // agora = 2027-03-01 08:00 -> +30 dias = 2027-03-31 08:00 (quarta-feira)
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("recusa reserva com mais de 30 dias de antecedência", () => {
      // agora = 2027-03-01 08:00 -> >30 dias = 2027-03-31 08:01
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:00"),
      );
      expect(res.ok).toBe(false);
    });
  });

  describe("HU-05: Horário de funcionamento dos laboratórios", () => {
    test("aceita reserva de segunda a sexta começando às 07:00", () => {
      // 2027-03-03 é quarta-feira
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 09:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("aceita reserva de segunda a sexta terminando às 22:00", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("recusa reserva de segunda a sexta que começa antes das 07:00", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:59"),
        d("2027-03-03 09:00"),
      );
      expect(res.ok).toBe(false);
    });

    test("recusa reserva de segunda a sexta que termina depois das 22:00", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:01"),
      );
      expect(res.ok).toBe(false);
    });

    test("aceita reserva no sábado das 08:00 às 12:00", () => {
      // 2027-03-06 é sábado
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("recusa reserva no sábado que termina depois das 12:00", () => {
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
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00"),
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

  describe("HU-06: Conflito de horários no mesmo laboratório", () => {
    beforeEach(() => {
      const base = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(base.ok).toBe(true);
    });

    test("recusa reserva com sobreposição parcial no final (11h às 13h)", () => {
      const res = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );
      expect(res.ok).toBe(false);
    });

    test("recusa reserva com sobreposição parcial no início (9h às 11h)", () => {
      const res = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );
      expect(res.ok).toBe(false);
    });

    test("aceita reserva que começa exatamente quando a outra termina (12h às 13h)", () => {
      const res = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 13:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("aceita reserva que termina exatamente quando a outra começa (8h às 10h)", () => {
      const res = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("aceita reserva no mesmo horário em outro laboratório", () => {
      const res = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);
    });

    test("aceita reserva no mesmo horário após cancelamento da reserva anterior", () => {
      const reservas = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      const cancelamento = sistema.cancelarReserva("prof1", reservas[0].id);
      expect(cancelamento.ok).toBe(true);

      const nova = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(nova.ok).toBe(true);
    });
  });

  describe("HU-07: Limite máximo de três reservas futuras por pessoa", () => {
    test("recusa quarta reserva futura do mesmo usuário", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok,
      ).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(quarta.ok).toBe(false);
    });

    test("aceita reserva de outro usuário mesmo quando o primeiro já tem três reservas futuras", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok,
      ).toBe(true);

      const outroUsuario = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(outroUsuario.ok).toBe(true);
    });

    test("aceita nova reserva após cancelar uma das três reservas futuras", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(r1.ok).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok,
      ).toBe(true);

      if (r1.ok) {
        expect(sistema.cancelarReserva("prof1", r1.valor.id).ok).toBe(true);
      }

      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(nova.ok).toBe(true);
    });

    test("aceita nova reserva quando uma das três reservas do usuário já começou", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok,
      ).toBe(true);

      // Avança o tempo para que a primeira reserva já tenha começado
      agora = d("2027-03-03 08:30");

      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(nova.ok).toBe(true);
    });
  });

  describe("HU-08: Cancelamento de reservas", () => {
    test("aceita cancelamento pelo próprio autor com exatamente 2 horas de antecedência", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      agora = d("2027-03-03 08:00");
      if (res.ok) {
        const canc = sistema.cancelarReserva("prof1", res.valor.id);
        expect(canc.ok).toBe(true);
        if (canc.ok) {
          expect(canc.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento pelo próprio autor com menos de 2 horas de antecedência", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      agora = d("2027-03-03 08:01");
      if (res.ok) {
        const canc = sistema.cancelarReserva("prof1", res.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("recusa cancelamento feito por outro professor", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      if (res.ok) {
        const canc = sistema.cancelarReserva("prof2", res.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("aceita cancelamento pela coordenação com menos de 2 horas ou após o início da reserva", () => {
      const res1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const res2 = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(res1.ok).toBe(true);
      expect(res2.ok).toBe(true);

      // Reserva 1 já começou (10:30), Reserva 2 falta mais de 2h; depois avançamos para <2h da Reserva 2
      agora = d("2027-03-03 10:30");
      if (res1.ok) {
        const canc1 = sistema.cancelarReserva("coord", res1.valor.id);
        expect(canc1.ok).toBe(true);
        if (canc1.ok) {
          expect(canc1.valor.status).toBe("CANCELADA");
        }
      }

      agora = d("2027-03-03 13:30");
      if (res2.ok) {
        const canc2 = sistema.cancelarReserva("coord", res2.valor.id);
        expect(canc2.ok).toBe(true);
        if (canc2.ok) {
          expect(canc2.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento de reserva inexistente ou já cancelada", () => {
      const cancInexistente = sistema.cancelarReserva("coord", "id-inexistente");
      expect(cancInexistente.ok).toBe(false);

      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      if (res.ok) {
        expect(sistema.cancelarReserva("prof1", res.valor.id).ok).toBe(true);
        expect(sistema.cancelarReserva("coord", res.valor.id).ok).toBe(false);
      }
    });
  });

  describe("HU-09: Notificação ao técnico do laboratório no cancelamento", () => {
    test("envia notificação para o e-mail do técnico do laboratório quando uma reserva é cancelada", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      notificador.notificar.mockClear();

      if (res.ok) {
        const canc = sistema.cancelarReserva("prof1", res.valor.id);
        expect(canc.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalledTimes(1);
        expect(notificador.notificar.mock.calls[0][0]).toBe("tec.qui@ufc.br");
      }
    });

    test("não envia notificação quando o pedido de cancelamento é recusado", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      notificador.notificar.mockClear();

      if (res.ok) {
        const canc = sistema.cancelarReserva("prof2", res.valor.id);
        expect(canc.ok).toBe(false);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });
  });

  describe("HU-10: Consulta de reservas por laboratório e data", () => {
    test("retorna as reservas ativas do laboratório no dia ordenadas pelo horário de início", () => {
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
      const rMeio = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(rTarde.ok && rManha.ok && rMeio.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 15:30"));
      expect(lista).toHaveLength(3);
      expect(lista[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(lista[1].inicio).toEqual(d("2027-03-03 10:00"));
      expect(lista[2].inicio).toEqual(d("2027-03-03 14:00"));
    });

    test("não inclui reservas canceladas na listagem", () => {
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

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(1);
      if (r2.ok) {
        expect(lista[0].id).toBe(r2.valor.id);
      }
    });

    test("não inclui reservas de outros laboratórios nem de outras datas", () => {
      const rAlvo = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const rOutroLab = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const rOutroDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00"),
      );

      expect(rAlvo.ok && rOutroLab.ok && rOutroDia.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(1);
      if (rAlvo.ok) {
        expect(lista[0].id).toBe(rAlvo.valor.id);
      }
    });
  });
});

```
