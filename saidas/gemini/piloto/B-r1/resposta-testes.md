```typescript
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
  describe("HU-01: Reserva de máquina", () => {
    test("aceita reserva em máquina livre, deixa ativa e define fim 1 hora após o início", () => {
      const inicio = d("2027-03-02 10:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", inicio);

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.maquinaId).toBe("L1");
        expect(resultado.valor.usuarioId).toBe("mor1");
        expect(resultado.valor.inicio).toEqual(inicio);
        expect(resultado.valor.fim).toEqual(d("2027-03-02 11:00"));
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("recusa reserva na mesma máquina quando começa durante uma reserva existente (10h30 sobre 10h-11h)", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:30"));

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva na mesma máquina quando termina durante uma reserva existente (9h30 sobre 10h-11h)", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:30"));

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva na mesma máquina começando exatamente no fim da anterior (11h após 10h-11h)", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 11:00"));

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva na mesma máquina terminando exatamente no início da seguinte (9h antes de 10h-11h)", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:00"));

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva no mesmo horário em outra máquina livre", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));

      const resultado = sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva no mesmo horário e máquina após a reserva anterior ser cancelada", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(primeira.ok).toBe(true);
      if (primeira.ok) {
        sistema.cancelarReserva("mor1", primeira.valor.id);
      }

      const segunda = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 10:00"));

      expect(segunda.ok).toBe(true);
    });

    test("recusa reserva para usuário inexistente", () => {
      const resultado = sistema.reservarMaquina("inexistente", "L1", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva para máquina inexistente", () => {
      const resultado = sistema.reservarMaquina("mor1", "L99", d("2027-03-02 10:00"));

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02: Horário de funcionamento e antecedência máxima", () => {
    test("aceita reserva começando exatamente às 7h", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 07:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva começando antes das 7h", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 06:59"));

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva começando às 21h (termina exatamente às 22h)", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva começando às 21h30 (terminaria após as 22h)", () => {
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 21:30"));

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva no sábado e no domingo dentro do horário de funcionamento", () => {
      // 2027-03-01 é segunda-feira; 2027-03-06 é sábado; 2027-03-07 é domingo
      const sabado = sistema.reservarMaquina("mor1", "L1", d("2027-03-06 14:00"));
      const domingo = sistema.reservarMaquina("mor2", "L1", d("2027-03-07 14:00"));

      expect(sabado.ok).toBe(true);
      expect(domingo.ok).toBe(true);
    });

    test("aceita reserva quando faltam exatamente 7 dias para o início", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 08:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva quando faltam mais de 7 dias para o início", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 08:01"));

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva quando o início é exatamente o momento atual", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 08:00"));

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva quando o horário de início já passou", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 07:59"));

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03: Cancelamento de reserva e notificações", () => {
    test("aceita cancelamento pelo dono quando falta 1 minuto para o início e não envia e-mail", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 09:59");
      const cancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("recusa cancelamento pelo dono quando a lavagem já começou e não notifica ninguém", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 10:00");
      const cancelamento = sistema.cancelarReserva("mor1", reserva.valor.id);

      expect(cancelamento.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("recusa cancelamento quando um morador tenta cancelar reserva de outro morador e não notifica", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("mor2", reserva.valor.id);

      expect(cancelamento.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("permite que a zeladoria cancele reserva mesmo após o início e notifica o dono por e-mail", () => {
      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      agora = d("2027-03-01 10:15");
      const cancelamento = sistema.cancelarReserva("zel", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("joao@email.com", expect.any(String));
    });

    test("notifica o morador dono da reserva quando a zeladoria cancela antes do início", () => {
      const reserva = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 14:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("zel", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("lia@email.com", expect.any(String));
    });

    test("recusa cancelamento de reserva inexistente ou já cancelada e não notifica", () => {
      const inexistente = sistema.cancelarReserva("mor1", "reserva-inexistente");
      expect(inexistente.ok).toBe(false);

      const reserva = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      sistema.cancelarReserva("mor1", reserva.valor.id);
      const duplicado = sistema.cancelarReserva("mor1", reserva.valor.id);

      expect(duplicado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-04: Consulta de reservas por máquina e dia", () => {
    test("lista as reservas ativas da máquina no dia em ordem crescente de horário de início", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 16:00"));
      sistema.reservarMaquina("mor2", "L1", d("2027-03-02 08:00"));
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 12:00"));

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));

      expect(lista).toHaveLength(3);
      expect(lista[0].inicio).toEqual(d("2027-03-02 08:00"));
      expect(lista[1].inicio).toEqual(d("2027-03-02 12:00"));
      expect(lista[2].inicio).toEqual(d("2027-03-02 16:00"));
    });

    test("não inclui reservas canceladas na listagem do dia", () => {
      const r1 = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 09:00"));
      const r2 = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 11:00"));
      expect(r1.ok && r2.ok).toBe(true);
      if (r1.ok) {
        sistema.cancelarReserva("mor1", r1.valor.id);
      }

      const lista = sistema.listarReservas("L1", d("2027-03-02 15:00"));

      expect(lista).toHaveLength(1);
      expect(lista[0].inicio).toEqual(d("2027-03-02 11:00"));
    });

    test("não inclui reservas de outras máquinas ou de outros dias", () => {
      sistema.reservarMaquina("mor1", "L1", d("2027-03-02 10:00"));
      sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00"));
      sistema.reservarMaquina("mor1", "L1", d("2027-03-03 10:00"));

      const lista = sistema.listarReservas("L1", d("2027-03-02 12:00"));

      expect(lista).toHaveLength(1);
      expect(lista[0].maquinaId).toBe("L1");
      expect(lista[0].inicio).toEqual(d("2027-03-02 10:00"));
    });
  });
});

```
