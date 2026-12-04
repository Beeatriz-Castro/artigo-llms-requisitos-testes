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
  describe("HU-01: Solicitação de reserva e perfis permitidos", () => {
    test("aceita reserva de professor em laboratório livre cumprindo todas as regras e marca como ATIVA", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.usuarioId).toBe("prof1");
        expect(resultado.valor.laboratorioId).toBe("INF1");
        expect(resultado.valor.inicio).toEqual(d("2027-03-03 10:00"));
        expect(resultado.valor.fim).toEqual(d("2027-03-03 12:00"));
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

    test("recusa reserva de usuário inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "aluno_inexistente",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva em laboratório inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "LAB_INEXISTENTE",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02: Duração máxima de 4 horas para professores", () => {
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

  describe("HU-03: Regras específicas para monitores", () => {
    test("aceita reserva de monitor de exatamente 2 horas em laboratório de informática", () => {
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

    test("aceita reserva de professor com 3 horas em laboratório que não é de informática", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 14:00"),
        d("2027-03-03 17:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU-04: Janela de antecedência (mínimo 24h, máximo 30 dias)", () => {
    test("aceita reserva quando faltam exatamente 24 horas para o início", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva quando faltam menos de 24 horas para o início", () => {
      agora = d("2027-03-01 08:00");
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 07:59"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva quando faltam exatamente 30 dias para o início", () => {
      agora = d("2027-03-01 08:00");
      // Março tem 31 dias; 30 dias após 01/03 08:00 é 31/03 08:00 (quarta-feira)
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva quando faltam mais de 30 dias para o início", () => {
      agora = d("2027-03-01 08:00");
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
    test("aceita reserva de segunda a sexta começando exatamente às 7h", () => {
      // 2027-03-03 é quarta-feira
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva de segunda a sexta terminando exatamente às 22h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva de segunda a sexta começando antes das 7h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:59"),
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva de segunda a sexta terminando depois das 22h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 20:00"),
        d("2027-03-03 22:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva no sábado das 8h ao meio-dia", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa reserva no sábado que termina depois do meio-dia", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:01"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva no domingo em qualquer horário", () => {
      // 2027-03-07 é domingo
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva que começa em um dia e termina no dia seguinte", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-04 08:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-06: Conflito de horários no mesmo laboratório", () => {
    test("recusa reserva com sobreposição parcial no fim de uma reserva existente", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa reserva com sobreposição parcial no início de uma reserva existente", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita reserva que começa exatamente quando a outra termina", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva que termina exatamente quando a outra começa", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva no mesmo horário em outro laboratório", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const resultado = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita reserva em horário que pertencia a uma reserva cancelada", () => {
      const inicial = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(inicial.ok).toBe(true);

      if (inicial.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", inicial.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const nova = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(nova.ok).toBe(true);
    });
  });

  describe("HU-07: Limite de 3 reservas futuras por pessoa", () => {
    test("recusa a quarta reserva futura da mesma pessoa", () => {
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00")).ok,
      ).toBe(true);
      expect(
        sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00")).ok,
      ).toBe(true);

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 09:00"),
      );

      expect(quarta.ok).toBe(false);
    });

    test("aceita reserva de outro professor mesmo quando o primeiro já tem 3 reservas futuras", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));

      const outro = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 09:00"),
      );

      expect(outro.ok).toBe(true);
    });

    test("aceita nova reserva após o usuário cancelar uma de suas 3 reservas futuras", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));

      if (r1.ok) {
        sistema.cancelarReserva("prof1", r1.valor.id);
      }

      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 09:00"),
      );

      expect(nova.ok).toBe(true);
    });

    test("aceita nova reserva quando uma das 3 reservas anteriores já começou", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 09:00"));
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-05 08:00"), d("2027-03-05 09:00"));

      // Avança o tempo para o início da primeira reserva (não é mais futura)
      agora = d("2027-03-03 08:00");

      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 09:00"),
      );

      expect(nova.ok).toBe(true);
    });
  });

  describe("HU-08: Regras de cancelamento de reserva", () => {
    test("aceita cancelamento pelo autor quando faltam exatamente 2 horas para o início", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      agora = d("2027-03-03 08:00"); // exatamente 2h antes

      if (res.ok) {
        const canc = sistema.cancelarReserva("prof1", res.valor.id);
        expect(canc.ok).toBe(true);
        if (canc.ok) {
          expect(canc.valor.status).toBe("CANCELADA");
        }
      }
    });

    test("recusa cancelamento pelo autor quando faltam menos de 2 horas para o início", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      agora = d("2027-03-03 08:01"); // menos de 2h antes

      if (res.ok) {
        const canc = sistema.cancelarReserva("prof1", res.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("recusa cancelamento feito por outro professor que não é o autor", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      if (res.ok) {
        const canc = sistema.cancelarReserva("prof2", res.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("aceita cancelamento pela coordenação mesmo com menos de 2 horas para o início ou após começar", () => {
      const res1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      const res2 = sistema.solicitarReserva(
        "prof2",
        "INF2",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      // Menos de 2h antes
      agora = d("2027-03-03 09:00");
      if (res1.ok) {
        const canc1 = sistema.cancelarReserva("coord", res1.valor.id);
        expect(canc1.ok).toBe(true);
      }

      // Reserva já em andamento
      agora = d("2027-03-03 10:30");
      if (res2.ok) {
        const canc2 = sistema.cancelarReserva("coord", res2.valor.id);
        expect(canc2.ok).toBe(true);
      }
    });
  });

  describe("HU-09: Notificação ao técnico em cancelamentos", () => {
    test("envia notificação para o e-mail do técnico do laboratório quando uma reserva é cancelada", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      if (res.ok) {
        const canc = sistema.cancelarReserva("prof1", res.valor.id);
        expect(canc.ok).toBe(true);
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("tec.qui@ufc.br", expect.any(String));
    });

    test("não envia notificação quando o cancelamento é recusado", () => {
      const res = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );
      expect(res.ok).toBe(true);

      agora = d("2027-03-03 09:00"); // fora do prazo para professor

      if (res.ok) {
        const canc = sistema.cancelarReserva("prof1", res.valor.id);
        expect(canc.ok).toBe(false);
      }

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Consulta de reservas de um laboratório em um dia", () => {
    test("lista as reservas ativas do laboratório no dia em ordem crescente de horário de início", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(lista).toHaveLength(3);
      expect(lista[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(lista[1].inicio).toEqual(d("2027-03-03 11:00"));
      expect(lista[2].inicio).toEqual(d("2027-03-03 14:00"));
    });

    test("não inclui reservas canceladas na listagem do dia", () => {
      const r1 = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));

      if (r1.ok) {
        sistema.cancelarReserva("prof1", r1.valor.id);
      }

      const lista = sistema.listarReservas("INF1", d("2027-03-03 12:00"));

      expect(lista).toHaveLength(1);
      expect(lista[0].inicio).toEqual(d("2027-03-03 14:00"));
    });

    test("não inclui reservas de outros laboratórios ou de outros dias", () => {
      // Mesmo dia, outro laboratório
      sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      // Mesmo laboratório, outro dia
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-04 08:00"), d("2027-03-04 10:00"));
      // Mesmo laboratório, mesmo dia
      sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));

      const lista = sistema.listarReservas("INF1", d("2027-03-03 00:00"));

      expect(lista).toHaveLength(1);
      expect(lista[0].laboratorioId).toBe("INF1");
      expect(lista[0].inicio).toEqual(d("2027-03-03 10:00"));
    });
  });
});

```
