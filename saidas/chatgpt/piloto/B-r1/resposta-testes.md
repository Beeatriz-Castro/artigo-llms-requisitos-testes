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
// Testes
// ---------------------------------------------------------------------------

describe("LavaFácil", () => {
  describe("HU-01 - Reservar máquinas", () => {
    test("deve aceitar uma reserva válida, ativa e com duração de uma hora", () => {
      const inicio = d("2027-03-02 10:00");

      const resultado = sistema.reservarMaquina("mor1", "L1", inicio);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("mor1");
        expect(resultado.valor.maquinaId).toBe("L1");
        expect(resultado.valor.inicio.getTime()).toBe(inicio.getTime());
        expect(resultado.valor.fim.getTime()).toBe(inicio.getTime() + 60 * 60 * 1000);
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("deve recusar reserva com sobreposição parcial no final", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:30"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva que começa antes e termina durante outra reserva", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:30"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva que começa exatamente quando outra termina", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 11:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar reserva que termina exatamente quando outra começa", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservas simultâneas em máquinas diferentes", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reservar novamente após o cancelamento da reserva anterior", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(primeira.ok).toBe(true);

      if (primeira.ok) {
        const cancelamento = sistema.cancelarReserva("mor1", primeira.valor.id);

        expect(cancelamento.ok).toBe(true);

        const segunda = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00"));

        expect(segunda.ok).toBe(true);
      }
    });

    test("deve recusar reserva para usuário inexistente", () => {
      const resultado = sistema.reservarMaquina("inexistente", "L1", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva para máquina inexistente", () => {
      const resultado = sistema.reservarMaquina("mor1", "inexistente", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02 - Horários e antecedência", () => {
    test("deve aceitar reserva começando exatamente às 7h", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 07:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva começando antes das 7h", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 06:59"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva começando às 21h e terminando às 22h", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:00"));

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(d("2027-03-02 22:00").getTime());
      }
    });

    test("deve recusar reserva que ultrapassa o horário de fechamento", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:30"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reservas aos sábados", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-06 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar reservas aos domingos", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-07 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve aceitar reserva com exatamente sete dias de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 08:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com mais de sete dias de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 08:01"));

      expect(resultado.ok).toBe(false);
    });

    test("deve aceitar reserva começando exatamente no momento atual", () => {
      agora = d("2027-03-02 10:00");

      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com horário de início anterior ao momento atual", () => {
      agora = d("2027-03-02 10:00");

      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 09:59"));

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03 - Cancelamento de reservas", () => {
    test("deve permitir que o morador cancele sua reserva faltando um minuto para o início", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-02 09:59");

        const resultado = sistema.cancelarReserva("mor1", reserva.valor.id);

        expect(resultado.ok).toBe(true);

        if (resultado.ok) {
          expect(resultado.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("deve recusar cancelamento pelo morador quando a lavagem já começou", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-02 10:01");

        const resultado = sistema.cancelarReserva("mor1", reserva.valor.id);

        expect(resultado.ok).toBe(false);
      }
    });

    test("deve recusar que um morador cancele reserva de outro morador", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("mor2", reserva.valor.id);

        expect(resultado.ok).toBe(false);
      }
    });

    test("deve permitir que a zeladoria cancele reserva mesmo depois do início da lavagem", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-02 10:30");

        const resultado = sistema.cancelarReserva("zel", reserva.valor.id);

        expect(resultado.ok).toBe(true);

        if (resultado.ok) {
          expect(resultado.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("deve enviar notificação ao morador quando a zeladoria cancela sua reserva", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("zel", reserva.valor.id);

        expect(resultado.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalledWith(
          "joao@email.com",
          expect.any(String)
        );
      }
    });

    test("não deve enviar notificação quando o próprio morador cancela sua reserva", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("mor1", reserva.valor.id);

        expect(resultado.ok).toBe(true);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });

    test("não deve enviar notificação quando o cancelamento é recusado", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-02 10:01");

        const resultado = sistema.cancelarReserva("mor1", reserva.valor.id);

        expect(resultado.ok).toBe(false);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });

    test("deve recusar cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("mor1", "inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento por usuário inexistente", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("inexistente", reserva.valor.id);

        expect(resultado.ok).toBe(false);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });

    test("não deve permitir cancelar novamente uma reserva já cancelada", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const primeiroCancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);

        expect(primeiroCancelamento.ok).toBe(true);

        const segundoCancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);

        expect(segundoCancelamento.ok).toBe(false);
      }
    });
  });

  describe("HU-04 - Consulta de reservas", () => {
    test("deve listar reservas de uma máquina em ordem crescente de horário de início", () => {
      const terceira = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 12:00"));
      const primeira = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 08:00"));
      const segunda = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(terceira.ok).toBe(true);
      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      const reservas = sistema.listarReservas("L1", d("2027-03-02 00:00"));

      expect(reservas).toHaveLength(3);
      expect(reservas[0].inicio.getTime()).toBe(d("2027-03-02 08:00").getTime());
      expect(reservas[1].inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
      expect(reservas[2].inicio.getTime()).toBe(d("2027-03-02 12:00").getTime());
    });

    test("não deve listar reservas canceladas", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);

        expect(cancelamento.ok).toBe(true);

        const reservas = sistema.listarReservas("L1", d("2027-03-02 00:00"));

        expect(reservas).toHaveLength(0);
      }
    });

    test("deve retornar somente reservas da máquina consultada", () => {
      const reservaL1 = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const reservaL2 = sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00"));

      expect(reservaL1.ok).toBe(true);
      expect(reservaL2.ok).toBe(true);

      const reservas = sistema.listarReservas("L1", d("2027-03-02 00:00"));

      expect(reservas).toHaveLength(1);
      expect(reservas[0].maquinaId).toBe("L1");
    });

    test("deve retornar somente reservas do dia consultado", () => {
      const reservaDia1 = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const reservaDia2 = sistema.reservarMaquina("mor2", "L1", d("2027-03-03 10:00"));

      expect(reservaDia1.ok).toBe(true);
      expect(reservaDia2.ok).toBe(true);

      const reservas = sistema.listarReservas("L1", d("2027-03-02 00:00"));

      expect(reservas).toHaveLength(1);
      expect(reservas[0].inicio.getDate()).toBe(2);
    });

    test("deve retornar lista vazia quando não existem reservas para a máquina e o dia consultados", () => {
      const reservas = sistema.listarReservas("L2", d("2027-03-02 00:00"));

      expect(reservas).toEqual([]);
    });
  });
});
