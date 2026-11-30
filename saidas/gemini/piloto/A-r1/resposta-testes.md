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
  describe("HU01 — Reservar lavadora", () => {
    test("CA1: deve registrar reserva válida de 1 hora dentro do horário de funcionamento e do limite de 7 dias", () => {
      const inicio = d("2027-03-01 09:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", inicio);

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("mor1");
        expect(resultado.valor.maquinaId).toBe("L1");
        expect(resultado.valor.inicio).toEqual(d("2027-03-01 09:00"));
        expect(resultado.valor.fim).toEqual(d("2027-03-01 10:00"));
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("CA1: deve permitir reserva começando às 07:00 e reserva encerrando exatamente às 22:00 (início às 21:00)", () => {
      agora = d("2027-03-01 06:30");

      const reservaManha = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 07:00"));
      const reservaNoite = sistema.reservarMaquina("mor2", "L1", d("2027-03-01 21:00"));

      expect(reservaManha.ok).toBe(true);
      expect(reservaNoite.ok).toBe(true);
      if (reservaNoite.ok) {
        expect(reservaNoite.valor.fim).toEqual(d("2027-03-01 22:00"));
      }
    });

    test("CA1: deve permitir reserva no limite máximo de 7 dias de antecedência", () => {
      const inicio = d("2027-03-08 08:00");
      const resultado = sistema.reservarMaquina("mor1", "L1", inicio);

      expect(resultado.ok).toBe(true);
    });

    test("CA2: não deve permitir reserva em máquina que já possui reserva ativa no mesmo horário ou sobreposto", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(primeira.ok).toBe(true);

      const mesmoHorario = sistema.reservarMaquina("mor2", "L1", d("2027-03-01 10:00"));
      const sobreposto = sistema.reservarMaquina("mor2", "L1", d("2027-03-01 10:30"));

      expect(mesmoHorario.ok).toBe(false);
      expect(sobreposto.ok).toBe(false);
    });

    test("CA2: deve permitir reservar outra máquina no mesmo horário", () => {
      const resL1 = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      const resL2 = sistema.reservarMaquina("mor2", "L2", d("2027-03-01 10:00"));

      expect(resL1.ok).toBe(true);
      expect(resL2.ok).toBe(true);
    });

    test("CA3: deve permitir reservas contíguas na mesma máquina (uma começa exatamente quando a anterior termina)", () => {
      const primeira = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 08:00"));
      const contigua = sistema.reservarMaquina("mor2", "L1", d("2027-03-01 09:00"));

      expect(primeira.ok).toBe(true);
      expect(contigua.ok).toBe(true);
    });

    test("CA4: não deve permitir reserva que comece antes das 07:00 ou ultrapasse as 22:00", () => {
      agora = d("2027-03-01 05:00");

      const antesAbertura = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 06:30"));
      const aposEncerramento = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 21:01"));
      const as22 = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 22:00"));

      expect(antesAbertura.ok).toBe(false);
      expect(aposEncerramento.ok).toBe(false);
      expect(as22.ok).toBe(false);
    });

    test("CA4: não deve permitir reserva em horário que já passou", () => {
      const passado = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 07:59"));

      expect(passado.ok).toBe(false);
    });

    test("CA4: não deve permitir reserva com mais de 7 dias de antecedência", () => {
      const alemDeSeteDias = sistema.reservarMaquina("mor1", "L1", d("2027-03-08 08:01"));

      expect(alemDeSeteDias.ok).toBe(false);
    });
  });

  describe("HU02 — Cancelar a própria reserva", () => {
    test("CA1: deve permitir ao morador cancelar sua própria reserva antes do início sem enviar e-mail", () => {
      const criada = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(criada.ok).toBe(true);
      if (!criada.ok) return;

      agora = d("2027-03-01 09:59");
      const cancelamento = sistema.cancelarReserva("mor1", criada.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("CA1: deve liberar o horário para outro morador após o cancelamento", () => {
      const criada = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(criada.ok).toBe(true);
      if (!criada.ok) return;

      const cancelamento = sistema.cancelarReserva("mor1", criada.valor.id);
      expect(cancelamento.ok).toBe(true);

      const novaReserva = sistema.reservarMaquina("mor2", "L1", d("2027-03-01 10:00"));
      expect(novaReserva.ok).toBe(true);
    });

    test("CA2: não deve permitir que um morador cancele a reserva de outro morador", () => {
      const criada = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(criada.ok).toBe(true);
      if (!criada.ok) return;

      const cancelamento = sistema.cancelarReserva("mor2", criada.valor.id);

      expect(cancelamento.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("CA3: não deve permitir que o morador cancele sua reserva quando a lavagem já iniciou", () => {
      const criada = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 10:00"));
      expect(criada.ok).toBe(true);
      if (!criada.ok) return;

      agora = d("2027-03-01 10:00");
      const noInicio = sistema.cancelarReserva("mor1", criada.valor.id);
      expect(noInicio.ok).toBe(false);

      agora = d("2027-03-01 10:15");
      const durante = sistema.cancelarReserva("mor1", criada.valor.id);
      expect(durante.ok).toBe(false);
    });
  });

  describe("HU03 — Cancelar qualquer reserva e notificar morador", () => {
    test("CA1: deve permitir à zeladoria cancelar reserva de qualquer morador e enviar e-mail ao morador", () => {
      const criada = sistema.reservarMaquina("mor1", "L1", d("2027-03-01 14:00"));
      expect(criada.ok).toBe(true);
      if (!criada.ok) return;

      const cancelamento = sistema.cancelarReserva("zel", criada.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("joao@email.com", expect.any(String));
    });

    test("CA1: deve permitir à zeladoria cancelar reserva mesmo após o início da lavagem e notificar por e-mail", () => {
      const criada = sistema.reservarMaquina("mor2", "L2", d("2027-03-01 11:00"));
      expect(criada.ok).toBe(true);
      if (!criada.ok) return;

      agora = d("2027-03-01 11:20");
      const cancelamento = sistema.cancelarReserva("zel", criada.valor.id);

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("lia@email.com", expect.any(String));
    });
  });

  describe("HU04 — Consultar reservas ativas por máquina e dia", () => {
    test("CA1: deve listar apenas reservas ativas da máquina no dia solicitado, ordenadas por horário de início", () => {
      const r15 = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 15:00"));
      const r09 = sistema.reservarMaquina("mor2", "L1", d("2027-03-02 09:00"));
      const r11Cancelada = sistema.reservarMaquina("mor1", "L1", d("2027-03-02 11:00"));
      const rOutroDia = sistema.reservarMaquina("mor1", "L1", d("2027-03-03 10:00"));
      const rOutraMaquina = sistema.reservarMaquina("mor2", "L2", d("2027-03-02 10:00"));

      expect(r15.ok && r09.ok && r11Cancelada.ok && rOutroDia.ok && rOutraMaquina.ok).toBe(true);
      if (!r11Cancelada.ok) return;

      const cancelada = sistema.cancelarReserva("mor1", r11Cancelada.valor.id);
      expect(cancelada.ok).toBe(true);

      const lista = sistema.listarReservas("L1", d("2027-03-02 00:00"));

      expect(lista).toHaveLength(2);
      expect(lista[0].inicio).toEqual(d("2027-03-02 09:00"));
      expect(lista[1].inicio).toEqual(d("2027-03-02 15:00"));
      expect(lista.every((r) => r.status === "ATIVA")).toBe(true);
      expect(lista.every((r) => r.maquinaId === "L1")).toBe(true);
    });
  });
});

```
