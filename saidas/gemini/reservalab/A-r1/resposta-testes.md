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
  describe("HU01 — Realizar reserva de laboratório (Professor)", () => {
    test("confirma reserva válida de professor dentro das regras (segunda a sexta 07h-22h, até 4h, 24h a 30d)", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.laboratorioId).toBe("QUI");
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("confirma reserva válida de professor no sábado até 12h", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("bloqueia reserva de professor quando duração excede 4 horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva com antecedência inferior a 24 horas", () => {
      // agora = 2027-03-01 08:00 -> menos de 24h: 2027-03-02 07:59
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva com antecedência superior a 30 dias", () => {
      // agora = 2027-03-01 08:00 -> 30 dias depois = 2027-03-31 08:00
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-04-01 08:00"),
        d("2027-04-01 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva antes das 07h em dia útil", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:30"),
        d("2027-03-03 08:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva após as 22h em dia útil", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva no sábado após as 12h", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva em um domingo", () => {
      // 2027-03-07 é domingo
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 08:00"),
        d("2027-03-07 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("bloqueia a quarta reserva futura ativa do mesmo professor", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(false);
    });

    test("permite nova reserva quando uma das 3 reservas anteriores já iniciou", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);

      // Avança o tempo para o momento em que r1 já começou
      agora = d("2027-03-03 08:00");

      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r4.ok).toBe(true);
    });
  });

  describe("HU02 — Realizar reserva de laboratório de informática (Monitor)", () => {
    test("confirma reserva válida de monitor em laboratório de informática com até 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("mon1");
        expect(resultado.valor.laboratorioId).toBe("INF1");
      }
    });

    test("bloqueia tentativa de monitor reservar laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de monitor com duração superior a 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU03 — Impedir conflito de horários e permitir reservas consecutivas", () => {
    test("recusa reserva com sobreposição parcial ou total no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(primeira.ok).toBe(true);

      const sobrepostaFim = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:30"),
        d("2027-03-03 11:30"),
      );
      expect(sobrepostaFim.ok).toBe(false);

      const sobrepostaInicio = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 08:30"),
      );
      expect(sobrepostaInicio.ok).toBe(false);
    });

    test("permite reservas imediatamente consecutivas no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(primeira.ok).toBe(true);

      const consecutiva = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(consecutiva.ok).toBe(true);
    });

    test("permite reservas no mesmo horário em laboratórios diferentes", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });
  });

  describe("HU04 — Cancelar própria reserva (Solicitante)", () => {
    test("cancela reserva com mais de 2 horas de antecedência, libera limite e notifica o técnico", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 10:00"), d("2027-03-05 12:00"));

      expect(r1.ok && r2.ok && r3.ok).toBe(true);
      if (!r1.ok) return;

      // Avança para 07:59 do dia da reserva (2h01 antes das 10:00)
      agora = d("2027-03-03 07:59");
      const cancelamento = sistema.cancelarReserva("prof1", r1.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.inf1@ufc.br", expect.any(String));

      // Libera o limite de 3 reservas futuras ativas
      const r4 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 10:00"), d("2027-03-08 12:00"));
      expect(r4.ok).toBe(true);
    });

    test("bloqueia cancelamento pelo próprio solicitante com 2 horas ou menos de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // Exatamente 2 horas antes
      agora = d("2027-03-03 08:00");
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(cancelamento.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("bloqueia cancelamento de reserva de outro usuário por professor ou monitor", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamentoOutroProf = sistema.cancelarReserva("prof2", reserva.valor.id);
      const cancelamentoMonitor = sistema.cancelarReserva("mon1", reserva.valor.id);

      expect(cancelamentoOutroProf.ok).toBe(false);
      expect(cancelamentoMonitor.ok).toBe(false);
    });
  });

  describe("HU05 — Cancelar qualquer reserva (Coordenação)", () => {
    test("permite que a coordenação cancele qualquer reserva a qualquer momento e notifica técnico", () => {
      const r1 = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      const r2 = sistema.solicitarReserva("prof1", "QUI", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      const r3 = sistema.solicitarReserva("prof1", "QUI", d("2027-03-05 10:00"), d("2027-03-05 12:00"));

      expect(r1.ok && r2.ok && r3.ok).toBe(true);
      if (!r1.ok) return;

      // 15 minutos antes da reserva (prazo menor que 2h)
      agora = d("2027-03-03 09:45");
      const cancelamento = sistema.cancelarReserva("coord", r1.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));

      // Libera o limite de reservas do professor solicitante
      const r4 = sistema.solicitarReserva("prof1", "QUI", d("2027-03-08 10:00"), d("2027-03-08 12:00"));
      expect(r4.ok).toBe(true);
    });
  });

  describe("HU06 — Consultar agenda diária dos laboratórios", () => {
    test("lista apenas reservas ativas do laboratório e data informados, ordenadas pelo horário de início", () => {
      // Reservas no INF1 em 2027-03-03 (inseridas fora de ordem cronológica)
      const tarde = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      const manha = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const meioDia = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      // Reserva em outro laboratório no mesmo dia
      const outroLab = sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 09:00"), d("2027-03-03 11:00"));

      // Reserva no mesmo laboratório em outro dia
      const outroDia = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));

      expect(tarde.ok && manha.ok && meioDia.ok && outroLab.ok && outroDia.ok).toBe(true);
      if (!meioDia.ok) return;

      // Cancela a reserva das 10h às 12h para garantir que não aparece na agenda
      const cancelada = sistema.cancelarReserva("mon1", meioDia.valor.id);
      expect(cancelada.ok).toBe(true);

      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(agenda[1].inicio).toEqual(d("2027-03-03 14:00"));
      expect(agenda.every((r) => r.status === "ATIVA")).toBe(true);
    });
  });

  describe("Validações gerais de entrada e permissões", () => {
    test("recusa reserva para usuário ou laboratório inexistente", () => {
      const usuarioInvalido = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const labInvalido = sistema.solicitarReserva(
        "prof1",
        "LAB_X",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(usuarioInvalido.ok).toBe(false);
      expect(labInvalido.ok).toBe(false);
    });

    test("recusa reserva com horário de término igual ou anterior ao início", () => {
      const mesmoHorario = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );
      const fimAntesInicio = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 09:00"),
      );

      expect(mesmoHorario.ok).toBe(false);
      expect(fimAntesInicio.ok).toBe(false);
    });
  });
});

```
