// arquivo: testes/sistema-lavanderia.test.ts
import { SistemaLavanderia } from "../src/sistema-lavanderia";
import { Maquina, Notificador, Reserva, Resultado, Usuario } from "../src/tipos";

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
// Auxiliares
// ---------------------------------------------------------------------------

const UMA_HORA = 60 * 60 * 1000;

function reservaOk(resultado: Resultado<Reserva>): Reserva {
  expect(resultado.ok).toBe(true);
  if (!resultado.ok) throw new Error("reserva deveria ter sido aceita");
  return resultado.valor;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("LavaFácil", () => {
  describe("HU01: Reservar uma máquina", () => {
    test("reserva registrada com início escolhido e fim = início + 1 hora", () => {
      const reserva = reservaOk(sistema.reservarMaquina("mor1", "L2", d("2027-03-02 14:00")));
      expect(reserva.maquinaId).toBe("L2");
      expect(reserva.usuarioId).toBe("mor1");
      expect(reserva.inicio.getTime()).toBe(d("2027-03-02 14:00").getTime());
      expect(reserva.fim.getTime()).toBe(d("2027-03-02 15:00").getTime());
      expect(reserva.status).toBe("ATIVA");
    });

    test("duração é sempre exatamente uma hora, inclusive com início fora da hora cheia", () => {
      const reserva = reservaOk(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:30")));
      expect(reserva.fim.getTime() - reserva.inicio.getTime()).toBe(UMA_HORA);
    });

    test("qualquer máquina cadastrada pode ser reservada", () => {
      for (const maquina of maquinas) {
        const reserva = reservaOk(sistema.reservarMaquina("mor1", maquina.id, d("2027-03-02 14:00")));
        expect(reserva.maquinaId).toBe(maquina.id);
      }
    });
  });

  describe("HU02: Impedir conflito de horário", () => {
    beforeEach(() => {
      reservaOk(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00")));
    });

    test("recusa reserva que começa durante outra reserva da mesma máquina", () => {
      expect(sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:30")).ok).toBe(false);
    });

    test("recusa reserva que terminaria durante outra reserva da mesma máquina", () => {
      expect(sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:30")).ok).toBe(false);
    });

    test("recusa reserva exatamente no mesmo horário da mesma máquina", () => {
      expect(sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00")).ok).toBe(false);
    });

    test("aceita reserva encostada no fim de outra", () => {
      expect(sistema.reservarMaquina("mor2", "L1", d("2027-03-02 11:00")).ok).toBe(true);
    });

    test("aceita reserva encostada no início de outra", () => {
      expect(sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:00")).ok).toBe(true);
    });

    test("aceita reserva no mesmo horário em outra máquina", () => {
      expect(sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00")).ok).toBe(true);
    });

    test("aceita reserva no horário de uma reserva cancelada", () => {
      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(1);
      expect(sistema.cancelarReserva("mor1", lista[0].id).ok).toBe(true);
      expect(sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00")).ok).toBe(true);
    });
  });

  describe("HU03: Respeitar o horário de funcionamento", () => {
    test("aceita reserva às 7h em dia de semana", () => {
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 07:00")).ok).toBe(true);
    });

    test("aceita reserva às 7h no sábado", () => {
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-06 07:00")).ok).toBe(true);
    });

    test("aceita reserva às 7h no domingo", () => {
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-07 07:00")).ok).toBe(true);
    });

    test("recusa reserva com início às 6h30", () => {
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 06:30")).ok).toBe(false);
    });

    test("aceita reserva com início às 21h (termina às 22h)", () => {
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:00")).ok).toBe(true);
    });

    test("recusa reserva com início às 21h30 (terminaria depois das 22h)", () => {
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:30")).ok).toBe(false);
    });

    test("recusa reserva com início às 22h", () => {
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 22:00")).ok).toBe(false);
    });
  });

  describe("HU04: Limitar a antecedência", () => {
    test("aceita reserva para daqui a 7 dias, dentro do limite", () => {
      // agora: 01/03 8h; 08/03 7h está dentro do limite em qualquer forma de contagem
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-08 07:00")).ok).toBe(true);
    });

    test("recusa reserva para daqui a 8 dias", () => {
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-09 10:00")).ok).toBe(false);
    });

    test("recusa reserva para horário que já passou hoje", () => {
      agora = d("2027-03-01 15:00");
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-01 14:00")).ok).toBe(false);
    });

    test("recusa reserva para um dia que já passou", () => {
      agora = d("2027-03-03 10:00");
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 14:00")).ok).toBe(false);
    });

    test("aceita reserva para mais tarde no mesmo dia", () => {
      agora = d("2027-03-01 15:00");
      expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-01 16:00")).ok).toBe(true);
    });
  });

  describe("HU05: Cancelar a própria reserva", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservaOk(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 16:00")));
      notificador.notificar.mockClear();
    });

    test("morador cancela a própria reserva antes do início e o horário fica livre", () => {
      agora = d("2027-03-02 15:00");
      const resultado = sistema.cancelarReserva("mor1", reserva.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) expect(resultado.valor.status).toBe("CANCELADA");
      expect(sistema.reservarMaquina("mor2", "L1", d("2027-03-02 16:00")).ok).toBe(true);
    });

    test("recusa cancelamento pelo morador depois que a lavagem começou", () => {
      agora = d("2027-03-02 16:10");
      expect(sistema.cancelarReserva("mor1", reserva.id).ok).toBe(false);
      expect(sistema.listarReservas("L1", d("2027-03-02 00:00"))).toHaveLength(1);
    });

    test("recusa cancelamento de reserva de outro morador", () => {
      agora = d("2027-03-02 15:00");
      expect(sistema.cancelarReserva("mor2", reserva.id).ok).toBe(false);
      expect(sistema.listarReservas("L1", d("2027-03-02 00:00"))).toHaveLength(1);
    });

    test("nenhum e-mail é enviado quando o próprio morador cancela", () => {
      agora = d("2027-03-02 15:00");
      expect(sistema.cancelarReserva("mor1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU06: Cancelamento pela zeladoria", () => {
    let reserva: Reserva;

    beforeEach(() => {
      reserva = reservaOk(sistema.reservarMaquina("mor2", "L1", d("2027-03-02 16:00")));
      notificador.notificar.mockClear();
    });

    test("zelador cancela reserva de morador antes do início", () => {
      agora = d("2027-03-02 15:00");
      const resultado = sistema.cancelarReserva("zel", reserva.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) expect(resultado.valor.status).toBe("CANCELADA");
    });

    test("zelador cancela reserva mesmo com a lavagem em andamento", () => {
      agora = d("2027-03-02 16:10");
      expect(sistema.cancelarReserva("zel", reserva.id).ok).toBe(true);
      expect(sistema.listarReservas("L1", d("2027-03-02 00:00"))).toHaveLength(0);
    });

    test("morador recebe e-mail quando a zeladoria cancela sua reserva", () => {
      agora = d("2027-03-02 15:00");
      expect(sistema.cancelarReserva("zel", reserva.id).ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lia@email.com");
    });
  });

  describe("HU07: Consultar a agenda de uma máquina", () => {
    test("lista as reservas do dia em ordem de horário", () => {
      reservaOk(sistema.reservarMaquina("mor1", "L2", d("2027-03-02 15:00")));
      reservaOk(sistema.reservarMaquina("mor2", "L2", d("2027-03-02 08:00")));
      reservaOk(sistema.reservarMaquina("mor1", "L2", d("2027-03-02 11:00")));

      const lista = sistema.listarReservas("L2", d("2027-03-02 00:00"));
      expect(lista.map((r) => r.inicio.getTime())).toEqual([
        d("2027-03-02 08:00").getTime(),
        d("2027-03-02 11:00").getTime(),
        d("2027-03-02 15:00").getTime(),
      ]);
    });

    test("não mostra reservas de outras máquinas nem de outros dias", () => {
      reservaOk(sistema.reservarMaquina("mor1", "L2", d("2027-03-02 10:00")));
      reservaOk(sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00")));
      reservaOk(sistema.reservarMaquina("mor1", "L2", d("2027-03-03 10:00")));

      const lista = sistema.listarReservas("L2", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].maquinaId).toBe("L2");
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
    });

    test("reserva cancelada não aparece na agenda", () => {
      const r1 = reservaOk(sistema.reservarMaquina("mor1", "L2", d("2027-03-02 08:00")));
      reservaOk(sistema.reservarMaquina("mor2", "L2", d("2027-03-02 11:00")));
      expect(sistema.cancelarReserva("mor1", r1.id).ok).toBe(true);

      const lista = sistema.listarReservas("L2", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].id).not.toBe(r1.id);
      expect(lista.every((r) => r.status === "ATIVA")).toBe(true);
    });

    test("máquina sem reservas no dia retorna agenda vazia", () => {
      reservaOk(sistema.reservarMaquina("mor1", "L2", d("2027-03-02 10:00")));
      expect(sistema.listarReservas("L1", d("2027-03-02 00:00"))).toEqual([]);
    });
  });

  // HU08 (uso justo): critérios pendentes na análise de requisitos (dúvida 1).
  test.todo("HU08: limite de uso justo por morador (regra ainda não definida)");
});
