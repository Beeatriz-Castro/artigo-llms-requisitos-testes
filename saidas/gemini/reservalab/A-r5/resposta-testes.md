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
  describe("US01 — Realizar reserva de laboratório (Professor)", () => {
    test("deve confirmar reserva para professor com duração de até 4 horas", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.usuarioId).toBe("prof1");
        expect(res.valor.laboratorioId).toBe("QUI");
        expect(res.valor.status).toBe("ATIVA");
      }
    });

    test("deve recusar reserva para professor com duração superior a 4 horas", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );

      expect(res.ok).toBe(false);
    });

    test("deve recusar reserva quando houver conflito de horário no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(primeira.ok).toBe(true);

      const sobreposta = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );
      expect(sobreposta.ok).toBe(false);
    });

    test("deve permitir reserva em horário imediatamente adjacente no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(primeira.ok).toBe(true);

      const adjacente = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(adjacente.ok).toBe(true);
    });

    test("deve permitir reservas simultâneas no mesmo horário em laboratórios diferentes", () => {
      const lab1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const lab2 = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(lab1.ok).toBe(true);
      expect(lab2.ok).toBe(true);
    });

    test("deve recusar reserva quando o horário de fim for igual ou anterior ao início", () => {
      const igual = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );
      const anterior = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 10:00"),
      );

      expect(igual.ok).toBe(false);
      expect(anterior.ok).toBe(false);
    });
  });

  describe("US02 — Realizar reserva de laboratório de informática (Monitor)", () => {
    test("deve permitir monitor reservar laboratório de informática por até 2 horas", () => {
      const res = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("deve recusar reserva de monitor com duração superior a 2 horas", () => {
      const res = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:01"),
      );

      expect(res.ok).toBe(false);
    });

    test("deve recusar reserva de monitor em laboratório que não seja de informática", () => {
      const res = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("US03 — Validar janela de antecedência da reserva", () => {
    test("deve recusar reserva com antecedência inferior a 24 horas", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:59"),
      );

      expect(res.ok).toBe(false);
    });

    test("deve permitir reserva com exatamente 24 horas de antecedência", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("deve permitir reserva dentro do limite máximo de 30 dias de antecedência", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("deve recusar reserva com antecedência superior a 30 dias", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:01"),
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("US04 — Validar horário de funcionamento dos laboratórios", () => {
    test("deve permitir reserva nos limites de segunda a sexta-feira (07:00 às 22:00)", () => {
      const inicioDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 09:00"),
      );
      const fimDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:00"),
      );

      expect(inicioDia.ok).toBe(true);
      expect(fimDia.ok).toBe(true);
    });

    test("deve recusar reserva antes das 07:00 ou após as 22:00 de segunda a sexta-feira", () => {
      const muitoCedo = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:59"),
        d("2027-03-03 08:59"),
      );
      const muitoTarde = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:01"),
      );

      expect(muitoCedo.ok).toBe(false);
      expect(muitoTarde.ok).toBe(false);
    });

    test("deve permitir reserva no sábado entre 07:00 e 12:00", () => {
      // 2027-03-06 é sábado
      const sabadoValido = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );

      expect(sabadoValido.ok).toBe(true);
    });

    test("deve recusar reserva no sábado antes das 07:00 ou após as 12:00", () => {
      // 2027-03-06 é sábado
      const sabadoCedo = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 06:59"),
        d("2027-03-06 08:00"),
      );
      const sabadoTarde = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:01"),
      );

      expect(sabadoCedo.ok).toBe(false);
      expect(sabadoTarde.ok).toBe(false);
    });

    test("deve recusar qualquer reserva aos domingos", () => {
      // 2027-03-07 é domingo
      const domingo = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00"),
      );

      expect(domingo.ok).toBe(false);
    });
  });

  describe("US05 — Limitar reservas futuras simultâneas por usuário", () => {
    test("deve bloquear a quarta reserva futura ativa de um mesmo usuário", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );
      const r3 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 08:00"),
        d("2027-03-05 10:00"),
      );
      const r4 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(false);
    });

    test("deve liberar vaga no limite de 3 reservas após cancelamento de uma reserva futura", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );
      const r3 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 08:00"),
        d("2027-03-05 10:00"),
      );

      expect(r1.ok && r2.ok && r3.ok).toBe(true);
      if (!r1.ok) return;

      const cancelamento = sistema.cancelarReserva("prof1", r1.valor.id);
      expect(cancelamento.ok).toBe(true);

      const r4 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(r4.ok).toBe(true);
    });

    test("deve liberar vaga no limite de 3 reservas quando uma reserva atingir seu horário de início", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );
      const r3 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 08:00"),
        d("2027-03-05 10:00"),
      );

      expect(r1.ok && r2.ok && r3.ok).toBe(true);

      // Avança o relógio para o início da primeira reserva
      agora = d("2027-03-03 08:00");

      const r4 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(r4.ok).toBe(true);
    });
  });

  describe("US06, US07 e US08 — Cancelamento de reservas e notificação ao técnico", () => {
    test("deve permitir solicitante cancelar própria reserva com 2 horas ou mais de antecedência e liberar horário", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // Exatamente 2 horas antes do início
      agora = d("2027-03-03 08:00");
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }

      // Horário liberado para novo agendamento (respeitando 24h de antecedência a partir de agora)
      const novaReserva = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00"),
      );
      expect(novaReserva.ok).toBe(true);
    });

    test("deve bloquear cancelamento pelo solicitante com menos de 2 horas de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // 1h59min antes do início
      agora = d("2027-03-03 08:01");
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(cancelamento.ok).toBe(false);
    });

    test("deve impedir que um professor ou monitor cancele a reserva de outro usuário", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamentoTerceiro = sistema.cancelarReserva("prof2", reserva.valor.id);
      expect(cancelamentoTerceiro.ok).toBe(false);
    });

    test("deve permitir que a coordenação cancele qualquer reserva mesmo com menos de 2 horas de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // 30 minutos antes do início
      agora = d("2027-03-03 09:30");
      const cancelamentoCoord = sistema.cancelarReserva("coord", reserva.valor.id);

      expect(cancelamentoCoord.ok).toBe(true);
      if (cancelamentoCoord.ok) {
        expect(cancelamentoCoord.valor.status).toBe("CANCELADA");
      }
    });

    test("deve notificar o técnico do laboratório quando uma reserva for cancelada", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(cancelamento.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("tec.qui@ufc.br");
    });

    test("deve recusar o cancelamento de uma reserva já cancelada ou inexistente", () => {
      const inexistente = sistema.cancelarReserva("coord", "reserva-inexistente");
      expect(inexistente.ok).toBe(false);

      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      const primeiroCancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarReserva("coord", reserva.valor.id);
      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  describe("US09 — Consultar agenda diária por laboratório", () => {
    test("deve listar reservas ativas do dia ordenadas por horário de início e ocultar canceladas", () => {
      const rTarde = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 14:00"),
        d("2027-03-04 16:00"),
      );
      const rManha = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );
      const rCancelada = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00"),
      );
      // Reserva em outro laboratório no mesmo dia
      const rOutroLab = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-04 09:00"),
        d("2027-03-04 11:00"),
      );
      // Reserva no mesmo laboratório em outro dia
      const rOutroDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 08:00"),
        d("2027-03-05 10:00"),
      );

      expect(rTarde.ok && rManha.ok && rCancelada.ok && rOutroLab.ok && rOutroDia.ok).toBe(true);
      if (!rTarde.ok || !rManha.ok || !rCancelada.ok) return;

      const cancelamento = sistema.cancelarReserva("mon1", rCancelada.valor.id);
      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarReservas("INF1", d("2027-03-04 00:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].id).toBe(rManha.valor.id);
      expect(agenda[1].id).toBe(rTarde.valor.id);
    });
  });

  describe("Validações gerais de entrada e entidades", () => {
    test("deve recusar reserva para usuário ou laboratório inexistente", () => {
      const usuarioInvalido = sistema.solicitarReserva(
        "nao-existe",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const labInvalido = sistema.solicitarReserva(
        "prof1",
        "LAB-INEXISTENTE",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(usuarioInvalido.ok).toBe(false);
      expect(labInvalido.ok).toBe(false);
    });
  });
});

```
