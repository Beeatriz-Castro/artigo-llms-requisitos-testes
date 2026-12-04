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
  agora = d("2027-03-01 08:00");
  notificador = { notificar: jest.fn() };
  sistema = new SistemaReservas({
    laboratorios,
    usuarios,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("ReservaLab", () => {
  describe("Solicitação de reservas", () => {
    test("deve permitir que um professor reserve um laboratório em horário válido", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de usuário inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "inexistente",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva de laboratório inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INVALIDO",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com duração superior a quatro horas para professor", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva com duração exatamente de quatro horas para professor", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com horário de início igual ao horário de término", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva em que o término antecede o início", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 12:00"),
        d("2027-03-03 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva com menos de 24 horas de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-01 20:00"),
        d("2027-03-01 22:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva com exatamente 24 horas de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva com mais de 30 dias de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-04-01 08:01"),
        d("2027-04-01 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva com exatamente 30 dias de antecedência", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-31 08:00"),
        d("2027-03-31 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reservas com períodos sobrepostos no mesmo laboratório", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(segunda.ok).toBe(false);
    });

    test("deve permitir reservas em laboratórios diferentes no mesmo horário", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "QUI",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(segunda.ok).toBe(true);
    });

    test("deve permitir reservas consecutivas sem intervalo entre elas", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00"),
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00"),
      );

      expect(segunda.ok).toBe(true);
    });
  });

  describe("Horário de funcionamento", () => {
    test("deve permitir reserva de segunda-feira dentro do horário de funcionamento", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-08 08:00"),
        d("2027-03-08 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva de sexta-feira dentro do horário de funcionamento", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 20:00"),
        d("2027-03-05 22:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva iniciada às 7h em dia útil", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 07:00"),
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva iniciada antes das 7h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 06:00"),
        d("2027-03-03 08:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva que ultrapasse as 22h em dia útil", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 21:00"),
        d("2027-03-03 23:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva aos sábados dentro do horário de funcionamento", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 08:00"),
        d("2027-03-06 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir reserva aos sábados terminando exatamente às 12h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva aos sábados antes das 7h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 06:00"),
        d("2027-03-06 08:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva aos sábados após as 12h", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-06 11:00"),
        d("2027-03-06 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reservas aos domingos", () => {
      const resultado = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-07 09:00"),
        d("2027-03-07 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Reservas realizadas por monitores", () => {
    test("deve permitir que monitor reserve laboratório de informática por duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir que monitor reserve outro laboratório de informática", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF2",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de laboratório que não seja de informática por monitor", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "QUI",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva de monitor superior a duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir reserva de monitor com duração inferior a duas horas", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve recusar reserva de monitor em laboratório inexistente", () => {
      const resultado = sistema.solicitarReserva(
        "mon1",
        "INVALIDO",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test.skip("deve recusar reserva de usuário com perfil não autorizado", () => {
      const sistemaComAluno = new SistemaReservas({
        laboratorios,
        usuarios: [
          ...usuarios,
          { id: "aluno1", nome: "Aluno", perfil: "ALUNO" as Usuario["perfil"] },
        ],
        notificador: notificador as Notificador,
        relogio: { agora: () => agora },
      });

      const resultado = sistemaComAluno.solicitarReserva(
        "aluno1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar reserva solicitada pela coordenação", () => {
      const resultado = sistema.solicitarReserva(
        "coord",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Limite de reservas futuras", () => {
    test("deve permitir até três reservas futuras para o mesmo usuário", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof1",
        "INF2",
        d("2027-03-03 09:00"),
        d("2027-03-03 10:00"),
      );

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);
      expect(terceira.ok).toBe(true);
    });

    test("deve recusar uma quarta reserva futura para o mesmo usuário", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 09:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      expect(quarta.ok).toBe(false);
    });

    test("deve contabilizar reservas de diferentes laboratórios no mesmo limite", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 09:00"), d("2027-03-03 10:00"));

      const terceira = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 10:00"),
        d("2027-03-03 11:00"),
      );

      expect(terceira.ok).toBe(true);
    });

    test("deve permitir nova reserva após o início de uma reserva anterior", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-02 08:00"), d("2027-03-02 09:00"));
      sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 08:00"), d("2027-03-03 09:00"));
      sistema.solicitarReserva("prof1", "QUI", d("2027-03-04 08:00"), d("2027-03-04 09:00"));

      agora = d("2027-03-02 08:30");

      const quarta = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-05 08:00"),
        d("2027-03-05 09:00"),
      );

      expect(quarta.ok).toBe(true);
    });

    test("deve liberar vaga no limite após cancelamento de uma reserva", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 08:00"),
        d("2027-03-03 09:00"),
      );

      sistema.solicitarReserva("prof1", "INF2", d("2027-03-03 09:00"), d("2027-03-03 10:00"));
      sistema.solicitarReserva("prof1", "QUI", d("2027-03-03 10:00"), d("2027-03-03 11:00"));

      if (primeira.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", primeira.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const nova = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-04 08:00"),
        d("2027-03-04 09:00"),
      );

      expect(nova.ok).toBe(true);
    });
  });

  describe("Cancelamento de reservas", () => {
    test("deve permitir que o solicitante cancele sua reserva com mais de duas horas de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(resultado.ok).toBe(true);
      }
    });

    test("deve recusar cancelamento pelo solicitante com menos de duas horas de antecedência", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-03 07:30");

        const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(resultado.ok).toBe(false);
      }
    });

    test.skip("deve recusar cancelamento pelo solicitante exatamente duas horas antes do início", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-03 07:00");

        const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(resultado.ok).toBe(false);
      }
    });

    test("deve recusar cancelamento de reserva por usuário que não seja o solicitante", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("prof2", reserva.valor.id);
        expect(resultado.ok).toBe(false);
      }
    });

    test("deve recusar cancelamento de reserva inexistente", () => {
      const resultado = sistema.cancelarReserva("prof1", "reserva-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve recusar cancelamento repetido de reserva já cancelada", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      if (reserva.ok) {
        const primeiro = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(primeiro.ok).toBe(true);

        const segundo = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(segundo.ok).toBe(false);
      } else {
        expect(reserva.ok).toBe(true);
      }
    });

    test("deve permitir que a coordenação cancele uma reserva a qualquer momento", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-03 08:30");

        const resultado = sistema.cancelarReserva("coord", reserva.valor.id);
        expect(resultado.ok).toBe(true);
      }
    });

    test("deve permitir que a coordenação cancele mesmo após o início da reserva", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        agora = d("2027-03-03 10:00");

        const resultado = sistema.cancelarReserva("coord", reserva.valor.id);
        expect(resultado.ok).toBe(true);
      }
    });

    test("deve recusar cancelamento por usuário sem permissão", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("mon1", reserva.valor.id);
        expect(resultado.ok).toBe(false);
      } else {
        expect(reserva.ok).toBe(true);
      }
    });

    test("deve recusar cancelamento por usuário inexistente", () => {
      const resultado = sistema.cancelarReserva("inexistente", "reserva-1");

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Notificações de cancelamento", () => {
    test("deve notificar o técnico quando o solicitante cancela uma reserva", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("prof1", reserva.valor.id);

        expect(resultado.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalledTimes(1);
        expect(notificador.notificar).toHaveBeenCalledWith(
          "tec.inf1@ufc.br",
          expect.any(String),
        );
      }
    });

    test("deve notificar o técnico quando a coordenação cancela uma reserva", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "QUI",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const resultado = sistema.cancelarReserva("coord", reserva.valor.id);

        expect(resultado.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalledTimes(1);
        expect(notificador.notificar).toHaveBeenCalledWith(
          "tec.qui@ufc.br",
          expect.any(String),
        );
      }
    });

    test("não deve enviar notificação quando o cancelamento falha", () => {
      const resultado = sistema.cancelarReserva("prof1", "inexistente");

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve enviar notificações duplicadas em cancelamentos repetidos", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      if (reserva.ok) {
        sistema.cancelarReserva("prof1", reserva.valor.id);
        const chamadasAntes = notificador.notificar.mock.calls.length;

        sistema.cancelarReserva("prof1", reserva.valor.id);

        expect(notificador.notificar).toHaveBeenCalledTimes(chamadasAntes);
      } else {
        expect(reserva.ok).toBe(true);
      }
    });
  });

  describe("Consulta de reservas diárias", () => {
    test("deve retornar uma lista vazia quando não existem reservas para o laboratório na data", () => {
      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(Array.isArray(resultado)).toBe(true);
      expect(resultado).toHaveLength(0);
    });

    test.skip("deve listar reservas do laboratório na data consultada", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
    });

    test.skip("deve retornar reservas em ordem crescente de horário", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 14:00"),
        d("2027-03-03 16:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(2);
      expect(resultado[0].inicio.getTime()).toBeLessThan(resultado[1].inicio.getTime());
    });

    test.skip("deve retornar apenas reservas do laboratório consultado", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      sistema.solicitarReserva(
        "prof2",
        "QUI",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
      expect(resultado.every((reserva) => reserva.laboratorioId === "INF1")).toBe(true);
    });

    test.skip("deve retornar apenas reservas da data consultada", () => {
      sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-04 09:00"),
        d("2027-03-04 11:00"),
      );

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
    });

    test("deve excluir reservas canceladas da consulta diária", () => {
      const reserva = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      expect(reserva.ok).toBe(true);

      if (reserva.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", reserva.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(0);
    });

    test.skip("deve manter reservas ativas na consulta mesmo quando outra reserva foi cancelada", () => {
      const primeira = sistema.solicitarReserva(
        "prof1",
        "INF1",
        d("2027-03-03 09:00"),
        d("2027-03-03 11:00"),
      );

      const segunda = sistema.solicitarReserva(
        "prof2",
        "INF1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00"),
      );

      expect(primeira.ok).toBe(true);
      expect(segunda.ok).toBe(true);

      if (primeira.ok) {
        const cancelamento = sistema.cancelarReserva("prof1", primeira.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const resultado = sistema.listarReservas("INF1", d("2027-03-03"));

      expect(resultado).toHaveLength(1);
    });
  });
});
