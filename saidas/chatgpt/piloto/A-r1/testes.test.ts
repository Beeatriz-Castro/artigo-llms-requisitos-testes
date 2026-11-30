import { SistemaLavanderia } from "../src/sistema-lavanderia";
import { Maquina, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação
// ---------------------------------------------------------------------------

const d = (texto: string) => new Date(texto.replace(" ", "T"));

const usuarios: Usuario[] = [
  { id: "mor1", nome: "João", perfil: "MORADOR", email: "joao@email.com" },
  { id: "mor2", nome: "Lia", perfil: "MORADOR", email: "lia@email.com" },
  { id: "zel", nome: "Sr. Antônio (zeladoria)", perfil: "ZELADORIA", email: "zeladoria@residencia.br" },
];

const maquinas: Maquina[] = [
  { id: "L1", nome: "Lavadora 1" },
  { id: "L2", nome: "Lavadora 2" },
  { id: "L3", nome: "Lavadora 3" },
  { id: "L4", nome: "Lavadora 4" },
];

let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaLavanderia;

beforeEach(() => {
  agora = d("2027-03-01 08:00");
  notificador = { notificar: jest.fn() };
  sistema = new SistemaLavanderia({
    usuarios,
    maquinas,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Testes automatizados
// ---------------------------------------------------------------------------

describe("LavaFácil", () => {

  // HU01 e HU02 — Realização de reservas e duração

  describe("HU01 e HU02 — Realizar reserva e definir duração", () => {
    test("deve permitir que um morador reserve uma máquina", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve registrar corretamente a máquina, o usuário e o horário de início", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.maquinaId).toBe("L1");
        expect(resultado.valor.usuarioId).toBe("mor1");
        expect(resultado.valor.inicio.getTime()).toBe(
          d("2027-03-01 10:00").getTime()
        );
      }
    });

    test("deve calcular automaticamente o término uma hora após o início", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(
          d("2027-03-01 11:00").getTime()
        );
      }
    });

    test("deve calcular corretamente o término de uma lavagem iniciada às 7h", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 07:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(
          d("2027-03-01 08:00").getTime()
        );
      }
    });

    test("deve gerar um identificador para a reserva", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.id).toBeTruthy();
      }
    });

    test("deve criar a reserva com status ATIVA", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("deve permitir reservas em máquinas diferentes", () => {
      const primeira = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      const segunda = sistema.reservarMaquina(
        "mor2",
        "L2",
        d("2027-03-01 10:00")
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });

    test("deve permitir reservas para diferentes moradores", () => {
      const primeira = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      const segunda = sistema.reservarMaquina(
        "mor2",
        "L2",
        d("2027-03-01 11:00")
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });

    test("deve impedir reserva com usuário inexistente", () => {
      const resultado = sistema.reservarMaquina(
        "inexistente",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reserva com máquina inexistente", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L99",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que um usuário com perfil ZELADORIA realize reservas como morador", () => {
      const resultado = sistema.reservarMaquina(
        "zel",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU03 — Conflitos de horários

  describe("HU03 — Impedir conflitos de horários", () => {
    test("deve impedir duas reservas sobrepostas para a mesma máquina", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      const resultado = sistema.reservarMaquina(
        "mor2",
        "L1",
        d("2027-03-01 10:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reserva iniciada antes do término de outra reserva", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      const resultado = sistema.reservarMaquina(
        "mor2",
        "L1",
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva que começa exatamente no término da anterior", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      const resultado = sistema.reservarMaquina(
        "mor2",
        "L1",
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservas simultâneas em máquinas diferentes", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      const resultado = sistema.reservarMaquina(
        "mor2",
        "L2",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve considerar apenas reservas ativas para verificar conflitos", () => {
      const primeira = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!primeira.ok) {
        throw new Error("A reserva inicial deveria ter sido realizada.");
      }

      sistema.cancelarReserva("mor1", primeira.valor.id);

      const segunda = sistema.reservarMaquina(
        "mor2",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(segunda.ok).toBe(true);
    });
  });

  // HU04 — Horário de funcionamento

  describe("HU04 — Horário de funcionamento da lavanderia", () => {
    test("deve permitir reserva começando exatamente às 7h", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 07:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reserva iniciada antes das 7h", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 06:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva que termina exatamente às 22h", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 21:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reserva cujo término ultrapasse as 22h", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 21:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reservas aos sábados", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-06 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservas aos domingos", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-07 10:00")
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU05 — Limite de antecedência

  describe("HU05 — Limite de antecedência das reservas", () => {
    test("deve permitir reserva dentro dos próximos sete dias", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-05 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva exatamente sete dias após o momento atual", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-08 08:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir reserva com mais de sete dias de antecedência", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-08 08:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir reserva para horário anterior ao momento atual", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 07:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva para o horário atual, desde que ainda não tenha passado", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 08:00")
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // HU06 — Cancelamento pelo morador

  describe("HU06 — Cancelamento pelo morador", () => {
    test("deve permitir que o morador cancele sua própria reserva antes do início", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      const resultado = sistema.cancelarReserva(
        "mor1",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve atualizar o status da reserva para CANCELADA", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      const resultado = sistema.cancelarReserva(
        "mor1",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("deve impedir que um morador cancele a reserva de outro morador", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      const resultado = sistema.cancelarReserva(
        "mor2",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que o morador cancele uma reserva que já começou", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 09:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      agora = d("2027-03-01 09:00");

      const resultado = sistema.cancelarReserva(
        "mor1",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir cancelamento imediatamente antes do início", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      agora = d("2027-03-01 09:59");

      const resultado = sistema.cancelarReserva(
        "mor1",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve enviar e-mail quando o próprio morador cancelar a reserva", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      sistema.cancelarReserva("mor1", reserva.valor.id);

      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("deve impedir cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva(
        "mor1",
        "reserva-inexistente"
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir cancelamento de uma reserva já cancelada", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      sistema.cancelarReserva("mor1", reserva.valor.id);

      const resultado = sistema.cancelarReserva(
        "mor1",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU07 e HU08 — Cancelamento pela zeladoria e notificações

  describe("HU07 e HU08 — Cancelamento pela zeladoria e notificações", () => {
    test("deve permitir que a zeladoria cancele uma reserva de qualquer morador", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      const resultado = sistema.cancelarReserva(
        "zel",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a zeladoria cancele uma reserva já iniciada", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 09:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      agora = d("2027-03-01 09:30");

      const resultado = sistema.cancelarReserva(
        "zel",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que a zeladoria cancele uma reserva cujo horário já terminou", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 09:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      agora = d("2027-03-01 10:30");

      const resultado = sistema.cancelarReserva(
        "zel",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve enviar notificação ao e-mail do morador quando a zeladoria cancelar", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      const resultado = sistema.cancelarReserva(
        "zel",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "joao@email.com",
        expect.any(String)
      );
    });

    test("deve enviar somente uma notificação por cancelamento", () => {
      const reserva = sistema.reservarMaquina(
        "mor2",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      sistema.cancelarReserva("zel", reserva.valor.id);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
    });

    test("não deve enviar notificação quando a zeladoria não consegue cancelar", () => {
      const resultado = sistema.cancelarReserva(
        "zel",
        "reserva-inexistente"
      );

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("deve impedir que um usuário inexistente cancele uma reserva", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      const resultado = sistema.cancelarReserva(
        "inexistente",
        reserva.valor.id
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // HU09 — Consulta de reservas

  describe("HU09 — Consultar reservas por máquina e por dia", () => {
    test("deve listar as reservas de uma máquina em determinada data", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      const resultado = sistema.listarReservas(
        "L1",
        d("2027-03-01 00:00")
      );

      expect(resultado).toHaveLength(1);
      expect(resultado[0].maquinaId).toBe("L1");
    });

    test("deve apresentar as reservas em ordem crescente de horário", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 12:00")
      );

      sistema.reservarMaquina(
        "mor2",
        "L1",
        d("2027-03-01 10:00")
      );

      sistema.reservarMaquina(
        "zel",
        "L1",
        d("2027-03-01 14:00")
      );

      const resultado = sistema.listarReservas(
        "L1",
        d("2027-03-01 00:00")
      );

      expect(resultado).toHaveLength(3);
      expect(resultado[0].inicio.getTime()).toBe(
        d("2027-03-01 10:00").getTime()
      );
      expect(resultado[1].inicio.getTime()).toBe(
        d("2027-03-01 12:00").getTime()
      );
      expect(resultado[2].inicio.getTime()).toBe(
        d("2027-03-01 14:00").getTime()
      );
    });

    test("não deve apresentar reservas canceladas", () => {
      const reserva = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      if (!reserva.ok) {
        throw new Error("A reserva deveria ter sido realizada.");
      }

      sistema.cancelarReserva("mor1", reserva.valor.id);

      const resultado = sistema.listarReservas(
        "L1",
        d("2027-03-01 00:00")
      );

      expect(resultado).toHaveLength(0);
    });

    test("deve apresentar somente reservas da máquina consultada", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      sistema.reservarMaquina(
        "mor2",
        "L2",
        d("2027-03-01 10:00")
      );

      const resultado = sistema.listarReservas(
        "L1",
        d("2027-03-01 00:00")
      );

      expect(resultado).toHaveLength(1);
      expect(resultado.every(r => r.maquinaId === "L1")).toBe(true);
    });

    test("deve apresentar somente reservas da data consultada", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      sistema.reservarMaquina(
        "mor2",
        "L1",
        d("2027-03-02 10:00")
      );

      const resultado = sistema.listarReservas(
        "L1",
        d("2027-03-01 00:00")
      );

      expect(resultado).toHaveLength(1);
      expect(resultado[0].inicio.getDate()).toBe(1);
    });

    test("deve retornar uma lista vazia quando não existirem reservas para a máquina e data", () => {
      const resultado = sistema.listarReservas(
        "L1",
        d("2027-03-01 00:00")
      );

      expect(resultado).toEqual([]);
    });

    test("deve permitir identificar reservas de máquinas diferentes", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      sistema.reservarMaquina(
        "mor2",
        "L2",
        d("2027-03-01 10:00")
      );

      sistema.reservarMaquina(
        "mor1",
        "L3",
        d("2027-03-01 11:00")
      );

      sistema.reservarMaquina(
        "mor2",
        "L4",
        d("2027-03-01 11:00")
      );

      const l1 = sistema.listarReservas("L1", d("2027-03-01 00:00"));
      const l2 = sistema.listarReservas("L2", d("2027-03-01 00:00"));
      const l3 = sistema.listarReservas("L3", d("2027-03-01 00:00"));
      const l4 = sistema.listarReservas("L4", d("2027-03-01 00:00"));

      expect(l1).toHaveLength(1);
      expect(l2).toHaveLength(1);
      expect(l3).toHaveLength(1);
      expect(l4).toHaveLength(1);

      expect(l1[0].maquinaId).toBe("L1");
      expect(l2[0].maquinaId).toBe("L2");
      expect(l3[0].maquinaId).toBe("L3");
      expect(l4[0].maquinaId).toBe("L4");
    });

    test("deve permitir consultar uma máquina sem reservas mesmo quando outras possuem reservas", () => {
      sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      const resultado = sistema.listarReservas(
        "L2",
        d("2027-03-01 00:00")
      );

      expect(resultado).toEqual([]);
    });
  });

  // HU10 — Utilização justa

  describe("HU10 — Utilização justa das máquinas", () => {
    test("deve permitir que um morador realize uma reserva quando ainda não atingiu limites de utilização", () => {
      const resultado = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve presumir um limite de reservas não especificado nos requisitos", () => {
      const primeira = sistema.reservarMaquina(
        "mor1",
        "L1",
        d("2027-03-01 09:00")
      );

      const segunda = sistema.reservarMaquina(
        "mor1",
        "L2",
        d("2027-03-01 10:00")
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
    });
  });
});
