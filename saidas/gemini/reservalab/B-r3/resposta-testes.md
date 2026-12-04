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
  describe("HU-01: Solicitação de reserva e permissão por perfil", () => {
    test("aceita reserva válida de professor e a deixa ativa", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.laboratorioId).toBe("INF1");
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.status).toBe("ATIVA");
      }
    });

    test("recusa reserva feita por membro da coordenação", () => {
      const resultado = sistema.solicitarReserva(
        "coord",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva quando usuário ou laboratório não existem, ou fim não é posterior ao início", () => {
      const usuarioInexistente = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const labInexistente = sistema.solicitarReserva(
        "prof1",
        "LAB_INEXISTENTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const fimIgualInicio = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );
      const fimAntesInicio = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 10:00"),
      );

      expect(usuarioInexistente.ok).toBe(false);
      expect(labInexistente.ok).toBe(false);
      expect(fimIgualInicio.ok).toBe(false);
      expect(fimAntesInicio.ok).toBe(false);
    });
  });

  describe("HU-02: Duração máxima da reserva para professores", () => {
    test("aceita reserva de professor com exatamente 4 horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de professor com mais de 4 horas", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03: Regras de reserva para monitores", () => {
    test("aceita reserva de monitor com exatamente 2 horas em laboratório de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de monitor com mais de 2 horas em laboratório de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de monitor em laboratório que não é de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 15:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva de professor de 3 horas em laboratório que não é de informática", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 17:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU-04: Antecedência mínima de 24h e máxima de 30 dias", () => {
    test("aceita reserva quando faltam exatamente 24 horas para o início", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva quando faltam menos de 24 horas para o início", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva quando faltam exatamente 30 dias para o início", () => {
      // 2027-03-01 08:00 + 30 dias = 2027-03-31 08:00
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva quando faltam mais de 30 dias para o início", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:01"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05: Horário de funcionamento dos laboratórios", () => {
    test("aceita reserva de segunda a sexta começando às 7h e outra terminando às 22h", () => {
      // 2027-03-03 é quarta-feira
      const inicio7h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 09:00"),
      );
      const fim22h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:00"),
      );

      expect(inicio7h.ok).toBe(true);
      expect(fim22h.ok).toBe(true);
    });

    test("recusa reserva de segunda a sexta antes das 7h ou depois das 22h", () => {
      const antes7h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:59"),
        d("2027-03-03 09:00"),
      );
      const depois22h = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:01"),
      );

      expect(antes7h.ok).toBe(false);
      expect(depois22h.ok).toBe(false);
    });

    test("aceita reserva no sábado das 8h ao meio-dia e recusa após meio-dia", () => {
      // 2027-03-06 é sábado
      const ateMeioDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );
      const aposMeioDia = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:01"),
      );

      expect(ateMeioDia.ok).toBe(true);
      expect(aposMeioDia.ok).toBe(false);
    });

    test("recusa reserva no domingo em qualquer horário", () => {
      // 2027-03-07 é domingo
      const domingo = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 09:00"),
        d("2027-03-07 10:00"),
      );

      expect(domingo.ok).toBe(false);
    });

    test("recusa reserva que começa em um dia e termina no dia seguinte", () => {
      const viraDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-04 08:00"),
      );

      expect(viraDia.ok).toBe(false);
    });
  });

  describe("HU-06: Conflito de horários no mesmo laboratório", () => {
    test("recusa reservas que se sobrepõem no mesmo laboratório", () => {
      const inicial = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(inicial.ok).toBe(true);

      const sobreposicaoDepois = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );
      const sobreposicaoAntes = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );
      const sobreposicaoInterna = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:30"),
        d("2027-03-03 11:30"),
      );

      expect(sobreposicaoDepois.ok).toBe(false);
      expect(sobreposicaoAntes.ok).toBe(false);
      expect(sobreposicaoInterna.ok).toBe(false);
    });

    test("aceita reservas imediatamente adjacentes no mesmo laboratório", () => {
      const inicial = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(inicial.ok).toBe(true);

      const logoDepois = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 13:00"),
      );
      const logoAntes = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(logoDepois.ok).toBe(true);
      expect(logoAntes.ok).toBe(true);
    });

    test("aceita reserva no mesmo horário em outro laboratório ou após cancelamento", () => {
      const inicial = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(inicial.ok).toBe(true);

      const outroLab = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(outroLab.ok).toBe(true);

      if (inicial.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", inicial.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const mesmoHorarioAposCancelamento = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(mesmoHorarioAposCancelamento.ok).toBe(true);
    });
  });

  describe("HU-07: Limite de três reservas futuras simultâneas por usuário", () => {
    test("recusa a quarta reserva futura de um mesmo professor", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok,
      ).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(quarta.ok).toBe(false);
    });

    test("permite que outro professor faça reserva mesmo quando o primeiro atingiu o limite", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 10:00")).ok,
      ).toBe(true);

      const outroProf = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(outroProf.ok).toBe(true);
    });

    test("libera vaga no limite após cancelar uma reserva futura ou quando uma reserva já começou", () => {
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

      if (r3.ok) {
        expect(sistema.cancelarReserva("prof1", r3.valor.id).ok).toBe(true);
      }

      const novaAposCancelar = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );
      expect(novaAposCancelar.ok).toBe(true);

      // Avança o tempo para o início de r1 (não é mais futura)
      agora = d("2027-03-03 08:00");

      const novaAposIniciar = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-09 08:00"),
        d("2027-03-09 10:00"),
      );
      expect(novaAposIniciar.ok).toBe(true);
    });
  });

  describe("HU-08: Cancelamento de reservas por prazo e perfil", () => {
    test("aceita cancelamento pelo autor quando faltam exatamente 2 horas para o início", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);

      agora = d("2027-03-03 08:00");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento pelo autor quando faltam menos de 2 horas para o início", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);

      agora = d("2027-03-03 08:01");
      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("recusa cancelamento feito por outro professor", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("prof2", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("aceita cancelamento pela coordenação mesmo com menos de 2 horas ou após início da reserva", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const r2 = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );
      expect(r1.ok && r2.ok).toBe(true);

      agora = d("2027-03-03 09:30");

      if (r1.ok) {
        expect(sistema.cancelarReserva("coord", r1.valor.id).ok).toBe(true);
      }
      if (r2.ok) {
        expect(sistema.cancelarReserva("coord", r2.valor.id).ok).toBe(true);
      }
    });

    test("recusa cancelar uma reserva inexistente ou já cancelada", () => {
      expect(sistema.cancelarReserva("coord", "id-inexistente").ok).toBe(false);

      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        expect(sistema.cancelarReserva("prof1", reserva.valor.id).ok).toBe(true);
        expect(sistema.cancelarReserva("coord", reserva.valor.id).ok).toBe(false);
      }
    });
  });

  describe("HU-09: Notificação ao técnico em cancelamentos", () => {
    test("notifica o técnico do laboratório reservado quando a reserva é cancelada", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("tec.qui@ufc.br");
    });

    test("não envia notificação quando o pedido de cancelamento é recusado", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("prof2", reserva.valor.id);
        expect(cancelamento.ok).toBe(false);
      }

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Consulta das reservas de um laboratório em um dia", () => {
    test("retorna as reservas ativas do laboratório no dia ordenadas pelo horário de início", () => {
      const tarde = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      const manha = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const noite = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 19:00"),
        d("2027-03-03 21:00"),
      );
      expect(tarde.ok && manha.ok && noite.ok).toBe(true);

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));
      expect(lista).toHaveLength(3);
      expect(lista[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(lista[1].inicio).toEqual(d("2027-03-03 14:00"));
      expect(lista[2].inicio).toEqual(d("2027-03-03 19:00"));
    });

    test("omite reservas canceladas, de outros laboratórios e de outros dias", () => {
      const ativaNoDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const canceladaNoDia = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );
      const outroLab = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      const outroDia = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 10:00"),
      );
      expect(ativaNoDia.ok && canceladaNoDia.ok && outroLab.ok && outroDia.ok).toBe(true);

      if (canceladaNoDia.ok) {
        expect(sistema.cancelarReserva("prof2", canceladaNoDia.valor.id).ok).toBe(true);
      }

      const lista = sistema.listarReservas("INF1", d("2027-03-03 12:00"));
      expect(lista).toHaveLength(1);
      if (ativaNoDia.ok) {
        expect(lista[0].id).toBe(ativaNoDia.valor.id);
      }
    });
  });
});

```
