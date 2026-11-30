// arquivo: testes/sistema-lavanderia.test.ts
import { SistemaLavanderia } from "../src/sistema-lavanderia";
import { Maquina, Notificador, Reserva, Usuario } from "../src/tipos";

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

const UMA_HORA_MS = 60 * 60 * 1000;

/** Faz uma reserva que deve ser aceita e devolve a reserva criada. */
function reservarComSucesso(usuarioId: string, maquinaId: string, inicio: Date): Reserva {
  const resultado = sistema.reservarMaquina(usuarioId, maquinaId, inicio);
  expect(resultado.ok).toBe(true);
  if (!resultado.ok) {
    throw new Error("A reserva de preparação deveria ter sido aceita.");
  }
  return resultado.valor;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("LavaFácil", () => {
  // -------------------------------------------------------------------------
  describe("HU-01: reservar uma máquina livre", () => {
    test("reserva válida em máquina livre é aceita, fica ativa e termina 1 hora depois", () => {
      const inicio = d("2027-03-02 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", inicio);

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.usuarioId).toBe("mor1");
        expect(resultado.valor.maquinaId).toBe("L1");
        expect(resultado.valor.inicio.getTime()).toBe(inicio.getTime());
        expect(resultado.valor.fim.getTime()).toBe(inicio.getTime() + UMA_HORA_MS);
      }
    });

    test("reserva aceita aparece na consulta da máquina no dia", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));

      expect(lista.map((r) => r.id)).toContain(reserva.id);
    });

    test("pedido às 10h30 na mesma máquina reservada das 10h às 11h é recusado", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:30"));
      expect(resultado.ok).toBe(false);
    });

    test("pedido às 9h30 na mesma máquina reservada das 10h às 11h é recusado", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:30"));
      expect(resultado.ok).toBe(false);
    });

    test("pedido exatamente no mesmo horário (10h) na mesma máquina é recusado", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00"));
      expect(resultado.ok).toBe(false);
    });

    test("pedido às 11h, quando a outra reserva termina, é aceito", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 11:00"));
      expect(resultado.ok).toBe(true);
    });

    test("pedido às 9h, terminando quando a outra começa, é aceito", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:00"));
      expect(resultado.ok).toBe(true);
    });

    test("pedido às 10h em outra máquina é aceito", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("após cancelar a reserva das 10h, outro morador consegue reservar a mesma máquina às 10h", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const cancelamento = sistema.cancelarReserva("mor1", reserva.id);
      expect(cancelamento.ok).toBe(true);

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("pedido recusado por conflito não aparece na consulta", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      const recusada = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:30"));
      expect(recusada.ok).toBe(false);

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista.map((r) => r.id)).toEqual([reserva.id]);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-02: horário de funcionamento e antecedência", () => {
    test("reserva às 7h é aceita", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 07:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva que começa antes das 7h (6h59) é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 06:59"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva que começa às 6h é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 06:00"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva às 21h (termina às 22h) é aceita", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva às 21h30 (terminaria às 22h30) é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:30"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva às 21h01 (terminaria depois das 22h) é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:01"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva às 22h é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 22:00"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva no sábado dentro do horário é aceita", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-06 14:00")); // sábado
      expect(resultado.ok).toBe(true);
    });

    test("reserva no domingo dentro do horário é aceita", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-07 14:00")); // domingo
      expect(resultado.ok).toBe(true);
    });

    test("reserva com exatamente 7 dias de antecedência é aceita", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 08:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva com mais de 7 dias de antecedência (1 minuto a mais) é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 08:01"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva com muito mais de 7 dias de antecedência é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-10 10:00"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva cujo início é exatamente o momento atual é aceita", () => {
      agora = d("2027-03-01 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva com início que já passou (1 minuto atrás) é recusada", () => {
      agora = d("2027-03-01 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 09:59"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva com início em um dia que já passou é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-02-28 10:00"));
      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-03: cancelar reservas", () => {
    test("dono cancela quando falta 1 minuto para o início e a reserva é cancelada", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      agora = d("2027-03-02 09:59");

      const resultado = sistema.cancelarReserva("mor1", reserva.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("dono não consegue cancelar quando a lavagem começa exatamente agora", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      agora = d("2027-03-02 10:00");

      const resultado = sistema.cancelarReserva("mor1", reserva.id);
      expect(resultado.ok).toBe(false);
    });

    test("dono não consegue cancelar quando a lavagem já está em andamento", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      agora = d("2027-03-02 10:30");

      const resultado = sistema.cancelarReserva("mor1", reserva.id);
      expect(resultado.ok).toBe(false);
    });

    test("cancelamento recusado mantém a reserva ativa na consulta", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      agora = d("2027-03-02 10:30");
      expect(sistema.cancelarReserva("mor1", reserva.id).ok).toBe(false);

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista.map((r) => r.id)).toEqual([reserva.id]);
    });

    test("morador não consegue cancelar a reserva de outro morador", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.cancelarReserva("mor2", reserva.id);
      expect(resultado.ok).toBe(false);

      // a reserva continua ocupando o horário
      const outra = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00"));
      expect(outra.ok).toBe(false);
    });

    test("cancelamento de reserva inexistente é recusado", () => {
      const resultado = sistema.cancelarReserva("mor1", "reserva-que-nao-existe");
      expect(resultado.ok).toBe(false);
    });

    test("zeladoria cancela antes do início e a reserva é cancelada", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.cancelarReserva("zel", reserva.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("zeladoria cancela mesmo depois que a lavagem começou", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      agora = d("2027-03-02 10:30");

      const resultado = sistema.cancelarReserva("zel", reserva.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("quando a zeladoria cancela, o morador dono recebe aviso no seu e-mail", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.cancelarReserva("zel", reserva.id);
      expect(resultado.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("joao@email.com");
    });

    test("quando a zeladoria cancela uma lavagem em andamento, o dono também é avisado", () => {
      const reserva = reservarComSucesso("mor2", "L2", d("2027-03-02 10:00"));
      agora = d("2027-03-02 10:15");

      expect(sistema.cancelarReserva("zel", reserva.id).ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("lia@email.com");
    });

    test("quando o próprio morador cancela, ninguém é avisado", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));

      expect(sistema.cancelarReserva("mor1", reserva.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado por ser de outro morador não avisa ninguém", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));

      expect(sistema.cancelarReserva("mor2", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado por a lavagem já ter começado não avisa ninguém", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      agora = d("2027-03-02 10:30");

      expect(sistema.cancelarReserva("mor1", reserva.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("reservar não envia notificação", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04: consultar reservas de uma máquina em um dia", () => {
    test("reservas aparecem em ordem de horário de início, mesmo criadas fora de ordem", () => {
      const r15 = reservarComSucesso("mor1", "L1", d("2027-03-02 15:00"));
      const r08 = reservarComSucesso("mor2", "L1", d("2027-03-02 08:00"));
      const r11 = reservarComSucesso("mor1", "L1", d("2027-03-02 11:00"));

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista.map((r) => r.id)).toEqual([r08.id, r11.id, r15.id]);
    });

    test("consulta feita com qualquer horário do dia retorna as reservas daquele dia", () => {
      const r1 = reservarComSucesso("mor1", "L1", d("2027-03-02 09:00"));
      const r2 = reservarComSucesso("mor2", "L1", d("2027-03-02 20:00"));

      const lista = sistema.listarReservas("L1", d("2027-03-02 13:45"));
      expect(lista.map((r) => r.id)).toEqual([r1.id, r2.id]);
    });

    test("reserva cancelada no dia não aparece na consulta", () => {
      const ativa = reservarComSucesso("mor1", "L1", d("2027-03-02 09:00"));
      const cancelada = reservarComSucesso("mor2", "L1", d("2027-03-02 12:00"));
      expect(sistema.cancelarReserva("mor2", cancelada.id).ok).toBe(true);

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista.map((r) => r.id)).toEqual([ativa.id]);
    });

    test("reserva cancelada pela zeladoria não aparece na consulta", () => {
      const reserva = reservarComSucesso("mor1", "L1", d("2027-03-02 09:00"));
      expect(sistema.cancelarReserva("zel", reserva.id).ok).toBe(true);

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(0);
    });

    test("reservas de outras máquinas não aparecem na consulta", () => {
      const daL1 = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      reservarComSucesso("mor2", "L2", d("2027-03-02 10:00"));
      reservarComSucesso("mor2", "L2", d("2027-03-02 14:00"));

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista.map((r) => r.id)).toEqual([daL1.id]);
    });

    test("reservas de outros dias não aparecem na consulta", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-01 21:00"));
      const doDia = reservarComSucesso("mor1", "L1", d("2027-03-02 10:00"));
      reservarComSucesso("mor2", "L1", d("2027-03-03 07:00"));

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista.map((r) => r.id)).toEqual([doDia.id]);
    });

    test("consulta de máquina sem reservas no dia retorna lista vazia", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-03 10:00"));

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(0);
    });

    test("todas as reservas listadas são ativas", () => {
      reservarComSucesso("mor1", "L1", d("2027-03-02 08:00"));
      const cancelada = reservarComSucesso("mor2", "L1", d("2027-03-02 10:00"));
      reservarComSucesso("mor1", "L1", d("2027-03-02 12:00"));
      expect(sistema.cancelarReserva("zel", cancelada.id).ok).toBe(true);

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(2);
      lista.forEach((r) => expect(r.status).toBe("ATIVA"));
    });
  });
});
