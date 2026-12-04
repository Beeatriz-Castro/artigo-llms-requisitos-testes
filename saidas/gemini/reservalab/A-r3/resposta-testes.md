```ts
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
    test("deve registrar reserva válida de professor em dia útil dentro do horário de funcionamento", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.laboratorioId).toBe("QUI");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("deve registrar reserva de professor no sábado dentro do horário (07h às 12h)", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 07:00"),
        d("2027-03-06 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de professor com duração maior que 4 horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com antecedência menor que 24 horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com antecedência maior que 30 dias", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-04-01 08:00"),
        d("2027-04-01 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva no domingo", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 08:00"),
        d("2027-03-07 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva que ultrapasse o horário de funcionamento (segunda a sexta 07h-22h)", () => {
      const antesAbertura = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:30"),
        d("2027-03-03 08:30"),
      );
      const aposFechamento = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:30"),
      );

      expect(antesAbertura.ok).toBe(false);
      expect(aposFechamento.ok).toBe(false);
    });

    test("deve recusar reserva no sábado após as 12h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve bloquear a quarta reserva futura ativa do mesmo professor e liberar após o início de uma anterior", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));
      const r4Bloqueada = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4Bloqueada.ok).toBe(false);

      // Avança o tempo para depois do início da primeira reserva
      agora = d("2027-03-03 08:05");
      const r4Liberada = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 10:00"));
      expect(r4Liberada.ok).toBe(true);
    });

    test("deve recusar reserva quando houver conflito de horário no mesmo laboratório", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const rConflito = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));

      expect(r1.ok).toBe(true);
      expect(rConflito.ok).toBe(false);
    });

    test("deve permitir reserva que começa exatamente no horário de término de outra reserva", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });
  });

  describe("HU02 — Realizar reserva de laboratório de informática (Monitor)", () => {
    test("deve recusar reserva de monitor em laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva de monitor em laboratório de informática com duração maior que 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve registrar reserva válida de monitor em laboratório de informática por até 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU03 e HU04 — Cancelar reserva", () => {
    test("deve permitir que o solicitante cancele a própria reserva com 2 horas ou mais de antecedência e liberar sua cota", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 10:00"), d("2027-03-05 12:00"));

      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      // Exatamente 2 horas antes
      agora = d("2027-03-03 08:00");
      const cancelamento = sistema.cancelarReserva("prof1", r1.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }

      // Cota liberada permite nova reserva
      const novaReserva = sistema.solicitarReserva("prof1", "INF1", d("2027-03-08 10:00"), d("2027-03-08 12:00"));
      expect(novaReserva.ok).toBe(true);
    });

    test("deve impedir que o solicitante cancele a própria reserva faltando menos de 2 horas para o início", () => {
      const r1 = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      agora = d("2027-03-03 08:01");
      const cancelamento = sistema.cancelarReserva("mon1", r1.valor.id);

      expect(cancelamento.ok).toBe(false);
    });

    test("deve impedir que um professor ou monitor cancele a reserva de outro usuário", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      const cancelamentoIndevido = sistema.cancelarReserva("prof2", r1.valor.id);
      expect(cancelamentoIndevido.ok).toBe(false);
    });

    test("deve permitir que a coordenação cancele qualquer reserva ativa a qualquer momento (inclusive faltando menos de 2h)", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      agora = d("2027-03-03 09:30");
      const cancelamentoCoord = sistema.cancelarReserva("coord", r1.valor.id);

      expect(cancelamentoCoord.ok).toBe(true);
      if (cancelamentoCoord.ok) {
        expect(cancelamentoCoord.valor.status).toBe("CANCELADA");
      }
    });
  });

  describe("HU05 — Notificar técnico sobre cancelamento de reserva", () => {
    test("deve notificar o e-mail do técnico responsável pelo laboratório quando uma reserva for cancelada", () => {
      const r1 = sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;

      notificador.notificar.mockClear();
      const cancelamento = sistema.cancelarReserva("prof1", r1.valor.id);

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("tec.qui@ufc.br");
    });
  });

  describe("HU06 — Consultar agenda diária por laboratório", () => {
    test("deve listar apenas reservas ativas do laboratório na data consultada em ordem cronológica pelo horário de início", () => {
      const rTarde = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      const rManha = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const rCancelada = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));

      expect(rTarde.ok && rManha.ok && rCancelada.ok).toBe(true);
      if (rCancelada.ok) {
        sistema.cancelarReserva("mon1", rCancelada.valor.id);
      }

      const agenda = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(agenda[1].inicio).toEqual(d("2027-03-03 14:00"));
      expect(agenda.every((r) => r.status === "ATIVA")).toBe(true);
    });
  });

  describe("HU08 e RNF07 — Controle de acesso baseado em perfis", () => {
    test("deve impedir que a coordenação crie reservas", () => {
      const resultado = sistema.solicitarReserva(
        "coord",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar solicitação de usuário inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "usuario_invalido",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });
});

```
