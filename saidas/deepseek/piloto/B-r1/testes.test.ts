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
  // HU-01: Reserva de máquina livre
  describe("HU-01: Reservar máquina livre", () => {
    test("máquina livre: reserva aceita, ativa e termina 1 hora depois do início", () => {
      const inicio = d("2027-03-02 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", inicio);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("ATIVA");
        expect(resultado.valor.inicio.getTime()).toBe(inicio.getTime());
        expect(resultado.valor.fim.getTime()).toBe(d("2027-03-02 11:00").getTime());
      }
    });

    test("conflito: pedido às 10h30 quando já há reserva das 10h às 11h é recusado", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:30"));
      expect(resultado.ok).toBe(false);
    });

    test("conflito: pedido às 9h30 quando já há reserva das 10h às 11h é recusado", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:30"));
      expect(resultado.ok).toBe(false);
    });

    test("sem conflito: pedido às 11h quando reserva termina às 11h é aceito", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 11:00"));
      expect(resultado.ok).toBe(true);
    });

    test("sem conflito: pedido às 9h quando reserva começa às 10h é aceito", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:00"));
      expect(resultado.ok).toBe(true);
    });

    test("sem conflito: mesma hora em outra máquina é aceito", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      const resultado = sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("sem conflito: reserva cancelada libera o horário", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
      }
      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00"));
      expect(resultado.ok).toBe(true);
    });
  });

  // HU-02: Horário de funcionamento e antecedência
  describe("HU-02: Horário da lavanderia e antecedência", () => {
    test("reserva às 7h é aceita", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 07:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva que começa antes das 7h é recusada", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 06:30"));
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

    test("reserva em sábado dentro do horário é aceita", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-06 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva em domingo dentro do horário é aceita", () => {
      // 2027-03-07 é domingo
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-07 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva com exatamente 7 dias de antecedência é aceita", () => {
      agora = d("2027-03-01 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva com mais de 7 dias de antecedência é recusada", () => {
      agora = d("2027-03-01 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 10:01"));
      expect(resultado.ok).toBe(false);
    });

    test("reserva com início exatamente no momento atual é aceita", () => {
      agora = d("2027-03-02 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(resultado.ok).toBe(true);
    });

    test("reserva com início no passado é recusada", () => {
      agora = d("2027-03-02 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 09:59"));
      expect(resultado.ok).toBe(false);
    });
  });

  // HU-03: Cancelamento
  describe("HU-03: Cancelamento de reservas", () => {
    test("dono cancela 1 minuto antes do início: aceito", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;
      agora = d("2027-03-02 09:59");
      const resultado = sistema.cancelarReserva("mor1", reserva.valor.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("dono tenta cancelar após o início: recusado", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;
      agora = d("2027-03-02 10:00");
      const resultado = sistema.cancelarReserva("mor1", reserva.valor.id);
      expect(resultado.ok).toBe(false);
    });

    test("morador tenta cancelar reserva de outro: recusado", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;
      const resultado = sistema.cancelarReserva("mor2", reserva.valor.id);
      expect(resultado.ok).toBe(false);
    });

    test("zeladoria cancela após o início: aceito", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;
      agora = d("2027-03-02 10:30");
      const resultado = sistema.cancelarReserva("zel", reserva.valor.id);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADA");
      }
    });

    test("zeladoria cancela: dono recebe aviso no e-mail", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;
      notificador.notificar.mockClear();
      const resultado = sistema.cancelarReserva("zel", reserva.valor.id);
      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("joao@email.com", expect.any(String));
    });

    test("próprio morador cancela: ninguém é avisado", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;
      notificador.notificar.mockClear();
      const resultado = sistema.cancelarReserva("mor1", reserva.valor.id);
      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado: ninguém é avisado", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;
      agora = d("2027-03-02 10:30"); // já começou
      notificador.notificar.mockClear();
      const resultado = sistema.cancelarReserva("mor1", reserva.valor.id);
      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-04: Listagem de reservas
  describe("HU-04: Listagem de reservas por máquina e dia", () => {
    test("reservas aparecem em ordem de horário de início", () => {
      const r1 = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 14:00"));
      const r2 = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:00"));
      const r3 = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 11:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(3);
      const inicios = lista.map((r) => r.inicio.getTime());
      const ordenados = [...inicios].sort((a, b) => a - b);
      expect(inicios).toEqual(ordenados);
    });

    test("reserva cancelada não aparece na listagem", () => {
      const r1 = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      sistema.reservarMaquina("mor2", "L1", d("2027-03-02 14:00"));
      sistema.cancelarReserva("mor1", r1.valor.id);

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].id).not.toBe(r1.valor.id);
    });

    test("reservas de outras máquinas ou de outros dias não aparecem", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      sistema.reservarMaquina("mor1", "L2", d("2027-03-02 10:00")); // outra máquina
      sistema.reservarMaquina("mor2", "L1", d("2027-03-03 10:00")); // outro dia

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));
      expect(lista).toHaveLength(1);
      expect(lista[0].maquinaId).toBe("L1");
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
    });
  });
});
