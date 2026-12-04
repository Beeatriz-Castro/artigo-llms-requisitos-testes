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
  describe("US01 - Realizar reserva de laboratório (Professor)", () => {
    test("permite reserva válida de professor em dia útil dentro do horário, duração e antecedência", () => {
      // 2027-03-03 é quarta-feira (48h de antecedência a partir de 2027-03-01 08:00)
      const resultado = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.laboratorioId).toBe("QUI");
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("permite reserva válida nos limites de funcionamento de dia útil (07:00 às 22:00) e sábado (07:00 às 12:00)", () => {
      // Quarta-feira às 07:00 e terminando às 22:00
      const resManha = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 10:00"),
      );
      const resNoite = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 18:00"),
        d("2027-03-03 22:00"),
      );
      // 2027-03-06 é sábado
      const resSabado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );

      expect(resManha.ok).toBe(true);
      expect(resNoite.ok).toBe(true);
      expect(resSabado.ok).toBe(true);
    });

    test("recusa reserva aos domingos ou fora do horário de funcionamento", () => {
      // 2027-03-07 é domingo
      const domingo = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00"),
      );
      // Dia útil antes das 07:00
      const antesAbertura = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:30"),
        d("2027-03-03 08:30"),
      );
      // Dia útil após as 22:00
      const aposFechamentoUtil = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:30"),
      );
      // Sábado após as 12:00
      const aposFechamentoSabado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 13:00"),
      );

      expect(domingo.ok).toBe(false);
      expect(antesAbertura.ok).toBe(false);
      expect(aposFechamentoUtil.ok).toBe(false);
      expect(aposFechamentoSabado.ok).toBe(false);
    });

    test("recusa reserva de professor com duração superior a 4 horas ou inválida", () => {
      const maisDe4Horas = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );
      const fimAntesDoInicio = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 09:00"),
      );
      const duracaoZero = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );

      expect(maisDe4Horas.ok).toBe(false);
      expect(fimAntesDoInicio.ok).toBe(false);
      expect(duracaoZero.ok).toBe(false);
    });

    test("valida antecedência mínima de 24 horas e máxima de 30 dias", () => {
      // Menos de 24h (agora = 2027-03-01 08:00)
      const menos24h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:59"),
      );
      // Exatamente 24h
      const exato24h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );
      // Exatamente 30 dias (2027-03-01 + 30 dias = 2027-03-31, quarta-feira)
      const exato30Dias = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );
      // Mais de 30 dias
      const mais30Dias = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:01"),
      );

      expect(menos24h.ok).toBe(false);
      expect(exato24h.ok).toBe(true);
      expect(exato30Dias.ok).toBe(true);
      expect(mais30Dias.ok).toBe(false);
    });

    test("recusa conflito de horário no mesmo laboratório mas permite reservas consecutivas", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(primeira.ok).toBe(true);

      // Sobreposição parcial
      const conflito = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );
      expect(conflito.ok).toBe(false);

      // Consecutiva (início exatamente no fim da anterior)
      const consecutiva = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(consecutiva.ok).toBe(true);

      // Mesmo horário em outro laboratório deve ser permitido
      const outroLab = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      expect(outroLab.ok).toBe(true);
    });

    test("bloqueia a 4ª reserva futura ativa e libera cota quando uma inicia ou é cancelada", () => {
      const r1 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r2 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      const r3 = sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00"));

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);

      // 4ª reserva simultânea deve falhar
      const r4Bloqueada = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(r4Bloqueada.ok).toBe(false);

      // Ao cancelar r3, a cota deve ser liberada
      if (r3.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", r3.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const r4LiberadaPorCancelamento = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(r4LiberadaPorCancelamento.ok).toBe(true);

      // Novamente com 3 reservas futuras ativas (r1, r2, r4LiberadaPorCancelamento)
      const r5Bloqueada = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-09 08:00"),
        d("2027-03-09 10:00"),
      );
      expect(r5Bloqueada.ok).toBe(false);

      // Avança o tempo para o início de r1 (2027-03-03 08:00) — r1 deixa de ser futura
      agora = d("2027-03-03 08:00");

      const r5LiberadaPorInicio = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-09 08:00"),
        d("2027-03-09 10:00"),
      );
      expect(r5LiberadaPorInicio.ok).toBe(true);
    });
  });

  describe("US02 - Realizar reserva de laboratório de informática (Monitor)", () => {
    test("permite reserva válida de monitor em laboratório de informática com até 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("mon1");
        expect(resultado.valor.laboratorioId).toBe("INF1");
      }
    });

    test("recusa reserva de monitor em laboratório que não seja de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de monitor com duração superior a 2 horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aplica também ao monitor o limite de 3 reservas futuras ativas", () => {
      const r1 = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      const r2 = sistema.solicitarReserva("mon1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      const r3 = sistema.solicitarReserva("mon1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));
      const r4 = sistema.solicitarReserva("mon1", "INF1", d("2027-03-08 08:00"), d("2027-03-08 09:00"));

      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(true);
      expect(r4.ok).toBe(false);
    });
  });

  describe("US03 e US04 - Cancelamento de reservas (Solicitante e Coordenação)", () => {
    test("permite que o solicitante cancele a própria reserva com mais de 2 horas de antecedência e libera horário", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // Avança para 2027-03-03 07:59 (2h01min antes do início)
      agora = d("2027-03-03 07:59");
      const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADA");
      }

      // Outro usuário consegue reservar o horário liberado (com antecedência >= 24h)
      agora = d("2027-03-01 09:00");
      const novaReserva = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(novaReserva.ok).toBe(true);
    });

    test("impede que o solicitante cancele com 2 horas ou menos de antecedência ou cancele reserva de outro usuário", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // Outro professor tentando cancelar com antecedência válida
      const porOutroUsuario = sistema.cancelarReserva("prof2", reserva.valor.id);
      expect(porOutroUsuario.ok).toBe(false);

      // Solicitante tentando cancelar faltando exatamente 2 horas
      agora = d("2027-03-03 08:00");
      const faltando2h = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(faltando2h.ok).toBe(false);

      // Solicitante tentando cancelar faltando 30 minutos
      agora = d("2027-03-03 09:30");
      const faltando30min = sistema.cancelarReserva("prof1", reserva.valor.id);
      expect(faltando30min.ok).toBe(false);
    });

    test("permite que a coordenação cancele qualquer reserva a qualquer momento (mesmo com menos de 2h)", () => {
      const reserva = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(reserva.ok).toBe(true);
      if (!reserva.ok) return;

      // Faltando 15 minutos para o início
      agora = d("2027-03-03 13:45");
      const cancelamentoCoord = sistema.cancelarReserva("coord", reserva.valor.id);

      expect(cancelamentoCoord.ok).toBe(true);
      if (cancelamentoCoord.ok) {
        expect(cancelamentoCoord.valor.status).toBe("CANCELADA");
      }
    });

    test("recusa cancelamento de reserva inexistente ou já cancelada", () => {
      const inexistente = sistema.cancelarReserva("coord", "id-inexistente");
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

  describe("US05 - Notificar técnico responsável sobre cancelamentos", () => {
    test("envia notificação ao e-mail do técnico do laboratório quando uma reserva é cancelada", () => {
      const reservaQui = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      expect(reservaQui.ok).toBe(true);
      if (!reservaQui.ok) return;

      expect(notificador.notificar).not.toHaveBeenCalled();

      const cancelamento = sistema.cancelarReserva("prof1", reservaQui.valor.id);
      expect(cancelamento.ok).toBe(true);

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.qui@ufc.br",
        expect.any(String),
      );
    });

    test("notifica técnico também quando cancelamento é feito pela coordenação e não notifica em tentativa falha", () => {
      const reservaInf1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reservaInf1.ok).toBe(true);
      if (!reservaInf1.ok) return;

      // Tentativa falha de cancelamento (menos de 2h pelo professor) não deve notificar
      agora = d("2027-03-03 09:00");
      const falha = sistema.cancelarReserva("prof1", reservaInf1.valor.id);
      expect(falha.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();

      // Cancelamento pela coordenação deve notificar o técnico da INF1
      const sucessoCoord = sistema.cancelarReserva("coord", reservaInf1.valor.id);
      expect(sucessoCoord.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "tec.inf1@ufc.br",
        expect.any(String),
      );
    });
  });

  describe("US06 e US08 - Consultar agenda diária por laboratório e retenção de histórico", () => {
    test("lista apenas as reservas ativas do laboratório na data informada, ordenadas pelo horário de início", () => {
      // Cria reservas fora de ordem cronológica no mesmo dia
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
      const rMeioDiaCancelada = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00"),
      );
      // Reserva em outro dia e outra em outro laboratório
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 08:00"),
        d("2027-03-05 10:00"),
      );
      sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );

      expect(rTarde.ok && rManha.ok && rMeioDiaCancelada.ok).toBe(true);
      if (rMeioDiaCancelada.ok) {
        sistema.cancelarReserva("mon1", rMeioDiaCancelada.valor.id);
      }

      const agenda = sistema.listarReservas("INF1", d("2027-03-04 00:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio).toEqual(d("2027-03-04 08:00"));
      expect(agenda[1].inicio).toEqual(d("2027-03-04 14:00"));
      expect(agenda.every((r) => r.status === "ATIVA")).toBe(true);
    });

    test("mantém registros de reservas passadas acessíveis mesmo meses depois", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );
      expect(reserva.ok).toBe(true);

      // Avança o relógio 10 meses no futuro
      agora = d("2028-01-15 10:00");

      const historico = sistema.listarReservas("QUI", d("2027-03-03 15:00"));
      expect(historico).toHaveLength(1);
      expect(historico[0].usuarioId).toBe("prof1");
    });
  });

  describe("Validações gerais de entrada", () => {
    test("recusa solicitação para usuário ou laboratório inexistente", () => {
      const usuarioInexistente = sistema.solicitarReserva(
        "desconhecido",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const labInexistente = sistema.solicitarReserva(
        "prof1",
        "LAB_INEXISTENTE",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(usuarioInexistente.ok).toBe(false);
      expect(labInexistente.ok).toBe(false);
    });
  });
});

```
