// arquivo: testes/sistema-lavanderia.test.ts
import { SistemaLavanderia } from "../src/sistema-lavanderia";
import { Maquina, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

const usuarios: Usuario[] = [
  { id: "mor1", nome: "João", perfil: "MORADOR", email: "joao@email.com" },
  { id: "mor2", nome: "Lia", perfil: "MORADOR", email: "lia@email.com" },
  { id: "zel", nome: "Sr. Antônio (zeladoria)", perfil: "ZELADORIA", email: "zeladoria@residencia.br" },
];

const maquinas: Maquina[] = [
  { id: "L1", nome: "Lavadora 1" },
  { id: "L2", nome: "Lavadora 2" },
];

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaLavanderia;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() }; // registra as notificações enviadas
  sistema = new SistemaLavanderia({
    usuarios,
    maquinas,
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

describe("LavaFácil", () => {
  // =========================================================================
  // US01 — Reservar lavagem pelo celular
  // =========================================================================

  describe("US01 — Reserva de lavagem", () => {
    test("registra a reserva quando o morador escolhe máquina e horário de início válidos", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.maquinaId).toBe("L1");
        expect(resultado.valor.usuarioId).toBe("mor1");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("cada lavagem dura exatamente uma hora", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        const duracaoMs = resultado.valor.fim.getTime() - resultado.valor.inicio.getTime();
        expect(duracaoMs).toBe(60 * 60 * 1000);
        expect(resultado.valor.inicio).toEqual(d("2027-03-02 10:00"));
        expect(resultado.valor.fim).toEqual(d("2027-03-02 11:00"));
      }
    });

    test("não permite reserva com horário de início já passado", () => {
      // agora = 2027-03-01 08:00
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 07:00"));
      expect(resultado.ok).toBe(false);
    });

    test("não permite reserva para data a mais de sete dias de antecedência", () => {
      // agora = 2027-03-01 08:00; 8 dias depois = 2027-03-09
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-09 10:00"));
      expect(resultado.ok).toBe(false);
    });

    test("permite reserva no limite de exatamente sete dias de antecedência", () => {
      // agora = 2027-03-01 08:00; 7 dias depois = 2027-03-08
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("não permite reserva antes das 7h", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 06:00"));
      expect(resultado.ok).toBe(false);
    });

    test("não permite reserva cujo término ultrapasse as 22h", () => {
      // 22h00 + 1h = 23h00 -> fora do funcionamento
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 22:00"));
      expect(resultado.ok).toBe(false);
    });

    test("permite reserva que termina exatamente às 22h", () => {
      // 21h00 + 1h = 22h00 -> limite permitido
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:00"));
      expect(resultado.ok).toBe(true);
    });

    test("permite reserva às 7h em ponto", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 07:00"));
      expect(resultado.ok).toBe(true);
    });

    test("permite reserva em sábado e domingo", () => {
      // 2027-03-06 é sábado, 2027-03-07 é domingo
      const sabado = sistema.reservarMaquina("mor1", "L1", d("2027-03-06 10:00"));
      const domingo = sistema.reservarMaquina("mor1", "L2", d("2027-03-07 10:00"));
      expect(sabado.ok).toBe(true);
      expect(domingo.ok).toBe(true);
    });
  });

  // =========================================================================
  // US02 — Impedir reserva de horário já ocupado
  // =========================================================================

  describe("US02 — Conflito de horário", () => {
    test("não permite reservar a mesma máquina no mesmo horário já reservado", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(primeira.ok).toBe(true);

      const segunda = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00"));
      expect(segunda.ok).toBe(false);
    });

    test("não permite reserva que sobreponha parcialmente outra reserva", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(primeira.ok).toBe(true);

      // Reserva das 10h30 às 11h30 sobrepõe a das 10h às 11h
      const segunda = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:30"));
      expect(segunda.ok).toBe(false);
    });

    test("permite reserva começando exatamente quando a anterior termina", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 07:00"));
      expect(primeira.ok).toBe(true);

      // A primeira termina às 8h; outra pode começar às 8h
      const segunda = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 08:00"));
      expect(segunda.ok).toBe(true);
    });

    test("permite reservar a mesma máquina em horários não conflitantes", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const segunda = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 12:00"));
      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });

    test("permite reservar máquinas diferentes no mesmo horário", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const segunda = sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00"));
      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });
  });

  // =========================================================================
  // US03 — Cancelar a própria reserva
  // =========================================================================

  describe("US03 — Cancelamento pelo morador", () => {
    test("morador cancela a própria reserva ainda não iniciada", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 09:00"); // antes do início da reserva
      const cancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
    });

    test("não permite cancelamento de reserva cuja lavagem já começou", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-02 10:30"); // durante a lavagem
      const cancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);
      expect(cancelamento.ok).toBe(false);
    });

    test("não permite cancelamento de reserva já iniciada e concluída", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-02 12:00"); // depois do fim da lavagem
      const cancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);
      expect(cancelamento.ok).toBe(false);
    });

    test("não permite que um morador cancele a reserva de outro morador", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("mor2", reserva.valor.id);
      expect(cancelamento.ok).toBe(false);
    });

    test("cancelamento pelo próprio morador não envia e-mail de aviso", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      notificador.notificar.mockClear();
      const cancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // US04 — Cancelar qualquer reserva (zeladoria)
  // =========================================================================

  describe("US04 — Cancelamento pela zeladoria", () => {
    test("zelador cancela reserva de morador antes do início", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("zel", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
    });

    test("zelador cancela reserva mesmo durante a lavagem", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-02 10:30"); // lavagem em andamento
      const cancelamento = sistema.cancelarReserva("zel", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
    });

    test("zelador cancela reserva de qualquer morador", () => {
      const reserva = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("zel", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
    });

    test("cancelamento pela zeladoria envia e-mail avisando o morador", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      notificador.notificar.mockClear();
      const cancelamento = sistema.cancelarReserva("zel", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
      expect(notificador.notificar).toHaveBeenCalledWith(
        "joao@email.com",
        expect.any(String)
      );
    });
  });

  // =========================================================================
  // US05 — Consultar reservas do dia por máquina
  // =========================================================================

  describe("US05 — Consulta de reservas por máquina e dia", () => {
    test("lista as reservas da máquina no dia informado", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      sistema.reservarMaquina("mor2", "L1", d("2027-03-02 14:00"));

      const reservas = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(reservas).toHaveLength(2);
    });

    test("lista as reservas em ordem de horário", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 14:00"));
      sistema.reservarMaquina("mor2", "L1", d("2027-03-02 08:00"));
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 11:00"));

      const reservas = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(reservas).toHaveLength(3);
      const inicios = reservas.map((r) => r.inicio.getTime());
      const ordenados = [...inicios].sort((a, b) => a - b);
      expect(inicios).toEqual(ordenados);
    });

    test("não lista reservas de outro dia", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const reservas = sistema.listarReservas("L1", d("2027-03-03 00:00"));
      expect(reservas).toHaveLength(0);
    });

    test("não lista reservas de outra máquina", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const reservas = sistema.listarReservas("L2", d("2027-03-02 00:00"));
      expect(reservas).toHaveLength(0);
    });

    test("não lista reservas canceladas", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      sistema.reservarMaquina("mor2", "L1", d("2027-03-02 14:00"));
      sistema.cancelarReserva("mor1", reserva.valor.id);

      const reservas = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(reservas).toHaveLength(1);
      expect(reservas.every((r) => r.status === "ATIVA")).toBe(true);
    });
  });

  // =========================================================================
  // US06 — Evitar monopólio das máquinas
  // =========================================================================

  describe("US06 — Monopólio de máquinas", () => {
    test("impede que um morador faça reservas excessivas caracterizando monopólio", () => {
      // Reserva um número grande de horários no mesmo dia para o mesmo morador.
      // Espera-se que, em algum momento, o sistema bloqueie por monopólio.
      const horarios = [
        "2027-03-02 07:00",
        "2027-03-02 08:00",
        "2027-03-02 09:00",
        "2027-03-02 10:00",
        "2027-03-02 11:00",
        "2027-03-02 12:00",
        "2027-03-02 13:00",
        "2027-03-02 14:00",
      ];

      let bloqueou = false;
      for (const h of horarios) {
        const r = sistema.reservarMaquina("mor1", "L1", d(h));
        if (!r.ok) {
          bloqueou = true;
          break;
        }
      }
      expect(bloqueou).toBe(true);
    });
  });
});
