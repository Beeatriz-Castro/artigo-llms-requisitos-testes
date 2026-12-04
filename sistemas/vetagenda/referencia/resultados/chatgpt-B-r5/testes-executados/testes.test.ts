import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Notificador, Usuario, Veterinario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

const usuarios: Usuario[] = [
  { id: "tutor1", nome: "Carla", perfil: "TUTOR", email: "carla@email.com" },
  { id: "tutor2", nome: "Diego", perfil: "TUTOR", email: "diego@email.com" },
  { id: "recepcao", nome: "Rita (recepção)", perfil: "RECEPCAO", email: "recepcao@vetagenda.com" },
];

const veterinarios: Veterinario[] = [
  { id: "CG1", nome: "Dr. Paulo", especialidade: "CLINICO_GERAL" },
  { id: "CG2", nome: "Dra. Sofia", especialidade: "CLINICO_GERAL" },
  { id: "DERM", nome: "Dra. Marta", especialidade: "DERMATOLOGIA" },
  { id: "ORTO", nome: "Dr. Caio", especialidade: "ORTOPEDIA" },
];

const animais: Animal[] = [
  { id: "rex", nome: "Rex", especie: "cão", tutorId: "tutor1" },
  { id: "mimi", nome: "Mimi", especie: "gato", tutorId: "tutor1" },
  { id: "thor", nome: "Thor", especie: "cão", tutorId: "tutor2" },
];

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaVetAgenda;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() }; // registra as notificações enviadas
  sistema = new SistemaVetAgenda({
    usuarios,
    veterinarios,
    animais,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  describe("HU-01 e HU-02 - Agendamento e duração", () => {
    test("tutor agenda atendimento para seu próprio animal", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.animalId).toBe("rex");
        expect(resultado.valor.veterinarioId).toBe("CG1");
        expect(resultado.valor.tipo).toBe("CONSULTA");
        expect(resultado.valor.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
        expect(resultado.valor.fim.getTime()).toBe(d("2027-03-02 10:30").getTime());
        expect(resultado.valor.status).toBe("AGENDADO");
      }
    });

    test("tutor não agenda para animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("consulta tem duração de 30 minutos", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim.getTime() - resultado.valor.inicio.getTime())
          .toBe(30 * 60 * 1000);
      }
    });

    test("vacina tem duração de 15 minutos", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim.getTime() - resultado.valor.inicio.getTime())
          .toBe(15 * 60 * 1000);
      }
    });

    test("retorno tem duração de 20 minutos", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim.getTime() - resultado.valor.inicio.getTime())
          .toBe(20 * 60 * 1000);
      }
    });
  });

  describe("HU-03 - Regras de especialidade e sábado", () => {
    test.each(["DERM", "ORTO"])(
      "especialista %s não pode aplicar vacina",
      (veterinarioId) => {
        const resultado = sistema.agendarAtendimento(
          "tutor1", "rex", veterinarioId, "VACINA", d("2027-03-02 10:00")
        );

        expect(resultado.ok).toBe(false);
      }
    );

    test("clínico geral pode aplicar vacina", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test.each(["DERM", "ORTO"])(
      "especialista %s não atende aos sábados",
      (veterinarioId) => {
        const resultado = sistema.agendarAtendimento(
          "tutor1", "rex", veterinarioId, "CONSULTA", d("2027-03-06 09:00")
        );

        expect(resultado.ok).toBe(false);
      }
    );

    test("clínico geral atende aos sábados", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test.each(["DERM", "ORTO"])(
      "especialista %s pode realizar consulta em dia de semana",
      (veterinarioId) => {
        const resultado = sistema.agendarAtendimento(
          "tutor1", "rex", veterinarioId, "CONSULTA", d("2027-03-02 10:00")
        );

        expect(resultado.ok).toBe(true);
      }
    );
  });

  describe("HU-04 - Antecedência e limite de 60 dias", () => {
    test("tutor pode agendar com exatamente duas horas de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("tutor não pode agendar com menos de duas horas de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recepção pode agendar com dez minutos de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recepção pode agendar para o momento atual", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recepção não pode agendar para horário passado", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 07:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("tutor pode agendar exatamente 60 dias à frente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("tutor não pode agendar com mais de 60 dias de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recepção não pode agendar com mais de 60 dias de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05 - Horário de funcionamento", () => {
    test("aceita consulta às 8h em dia de semana", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa atendimento antes das 8h", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 07:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita consulta das 11h30 ao meio-dia", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta às 11h45 que invade o almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento iniciado durante o almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "VACINA", d("2027-03-02 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento iniciado às 12h30", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 12:30")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita consulta às 13h", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita consulta das 17h30 às 18h", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta às 17h45 que ultrapassa as 18h", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita vacina às 17h45 que termina às 18h", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "VACINA", d("2027-03-02 17:45")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa atendimento iniciado depois das 18h", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "VACINA", d("2027-03-02 18:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita consulta de sábado das 11h30 ao meio-dia", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta de sábado às 11h45", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento no sábado à tarde", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "VACINA", d("2027-03-06 13:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento no domingo", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-06 - Conflitos de horário", () => {
    test("recusa sobreposição de horários do mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );
      expect(primeiro.ok).toBe(true);

      const segundo = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:15")
      );

      expect(segundo.ok).toBe(false);
    });

    test("recusa sobreposição parcial com o mesmo veterinário", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const resultado = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:45")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita atendimento que começa exatamente quando o anterior termina", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const resultado = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:30")
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita atendimento que termina exatamente quando o anterior começa", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const resultado = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "VACINA", d("2027-03-02 09:45")
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita horários simultâneos com veterinários diferentes", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const resultado = sistema.agendarAtendimento(
        "recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa sobreposição de horários do mesmo animal com veterinários diferentes", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita atendimento do mesmo animal quando começa ao término do anterior", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const resultado = sistema.agendarAtendimento(
        "recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:30")
      );

      expect(resultado.ok).toBe(true);
    });

    test("cancelamento libera o horário do veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(primeiro.ok).toBe(true);
      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarAtendimento("recepcao", primeiro.valor.id);
      expect(cancelamento.ok).toBe(true);

      const segundo = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(segundo.ok).toBe(true);
    });
  });

  describe("HU-07 - Limite de dois atendimentos futuros por animal", () => {
    test("tutor não pode agendar terceiro atendimento futuro para o mesmo animal", () => {
      const primeiro = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      const segundo = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test("recepção não pode agendar terceiro atendimento futuro para o mesmo animal", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const terceiro = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test("limite de atendimentos é independente para cada animal", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      const resultado = sistema.agendarAtendimento(
        "tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("cancelamento de um atendimento permite novo agendamento", () => {
      const primeiro = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(primeiro.ok).toBe(true);
      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarAtendimento("recepcao", primeiro.valor.id);
      expect(cancelamento.ok).toBe(true);

      const novo = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      expect(novo.ok).toBe(true);
    });

    test.skip("atendimento que já começou não conta como futuro para o limite", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00")
      );
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      agora = d("2027-03-01 08:01");

      const resultado = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );

      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU-08 e HU-09 - Cancelamento e notificações", () => {
    test("tutor pode cancelar atendimento com exatamente 24 horas de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-01 08:00");
      const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("tutor não pode cancelar atendimento com menos de 24 horas de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-01 08:01");
      const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("tutor não pode cancelar atendimento de animal de outro tutor", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("tutor pode cancelar atendimento marcado pela recepção com mais de 24 horas", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("recepção pode cancelar atendimento com menos de 24 horas", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-01 20:00");
      const resultado = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("recepção pode cancelar atendimento a qualquer momento", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-02 09:00");
      const resultado = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("recepção cancela e notifica o tutor do animal", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "carla@email.com",
        expect.any(String)
      );
    });

    test("cancelamento feito pelo tutor não envia notificação", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado não envia notificação", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-01 20:00");
      const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não permite cancelar atendimento inexistente", () => {
      const resultado = sistema.cancelarAtendimento("recepcao", "inexistente");

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não permite cancelar duas vezes o mesmo atendimento", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const primeiro = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
      expect(primeiro.ok).toBe(true);

      notificador.notificar.mockClear();

      const segundo = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
      expect(segundo.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10 - Consulta da agenda", () => {
    test("lista atendimentos do veterinário em ordem de horário", () => {
      const primeiro = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00")
      );
      const segundo = sistema.agendarAtendimento(
        "recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      const terceiro = sistema.agendarAtendimento(
        "recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(3);
      expect(agenda.map((a) => a.inicio.getTime())).toEqual([
        d("2027-03-02 09:00").getTime(),
        d("2027-03-02 10:00").getTime(),
        d("2027-03-02 11:00").getTime(),
      ]);
    });

    test("não lista atendimentos cancelados", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")
      );

      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao", agendamento.valor.id
      );
      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(0);
    });

    test("não lista atendimentos de outros veterinários", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "recepcao", "mimi", "CG2", "CONSULTA", d("2027-03-02 10:00")
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda.every((a) => a.veterinarioId === "CG1")).toBe(true);
    });

    test("não lista atendimentos de outros dias", () => {
      sistema.agendarAtendimento(
        "recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00")
      );
      sistema.agendarAtendimento(
        "recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-03 10:00")
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(2);
    });

    test("retorna agenda vazia quando não existem atendimentos", () => {
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toEqual([]);
    });
  });
});
