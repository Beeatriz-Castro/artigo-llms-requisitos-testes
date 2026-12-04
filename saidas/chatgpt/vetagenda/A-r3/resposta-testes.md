```
// arquivo: testes/sistema-vetagenda.test.ts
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
  notificador = { notificar: jest.fn() };
  sistema = new SistemaVetAgenda({
    usuarios,
    veterinarios,
    animais,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

// ---------------------------------------------------------------------------
// Funções auxiliares
// ---------------------------------------------------------------------------

const agendar = (
  usuarioId = "tutor1",
  animalId = "rex",
  veterinarioId = "CG1",
  tipo: "CONSULTA" | "VACINA" | "RETORNO" = "CONSULTA",
  inicio = d("2027-03-02 09:00"),
) => sistema.agendarAtendimento(
  usuarioId,
  animalId,
  veterinarioId,
  tipo,
  inicio,
);

const cancelar = (
  usuarioId = "tutor1",
  atendimentoId: string,
) => sistema.cancelarAtendimento(usuarioId, atendimentoId);

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {

  // -------------------------------------------------------------------------
  // HU01 - Agendamento pelo tutor
  // -------------------------------------------------------------------------

  describe("HU01 - Agendamento pelo tutor", () => {
    test("deve permitir que o tutor agende atendimento para seu próprio animal", () => {
      const resultado = agendar();

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.animalId).toBe("rex");
        expect(resultado.valor.veterinarioId).toBe("CG1");
        expect(resultado.valor.tipo).toBe("CONSULTA");
        expect(resultado.valor.status).toBe("AGENDADO");
      }
    });

    test("deve permitir que o tutor agende atendimento para qualquer um de seus animais", () => {
      const resultado = agendar(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir que o tutor agende atendimento para animal de outro tutor", () => {
      const resultado = agendar(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU02 - Agendamento pela recepção
  // -------------------------------------------------------------------------

  describe("HU02 - Agendamento pela recepção", () => {
    test("deve permitir que a recepção agende atendimento para animal de qualquer tutor", () => {
      const resultado = agendar(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir agendamento pela recepção sem antecedência mínima de duas horas", () => {
      agora = d("2027-03-02 09:00");

      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir agendamento pela recepção para animal inexistente", () => {
      const resultado = agendar(
        "recepcao",
        "animal-inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento pela recepção para veterinário inexistente", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "veterinario-inexistente",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU03 - Seleção de veterinário conforme especialidade
  // -------------------------------------------------------------------------

  describe("HU03 - Especialidades dos veterinários", () => {
    test("deve permitir vacina com veterinário clínico geral", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir vacina com veterinário dermatologista", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir vacina com veterinário ortopedista", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir consulta com veterinário clínico geral", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir consulta com veterinário de outra especialidade quando compatível", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir retorno com veterinário clínico geral", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir veterinário de outra especialidade em sábado", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir clínico geral em sábado", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU04 - Duração automática dos atendimentos
  // -------------------------------------------------------------------------

  describe("HU04 - Duração automática dos atendimentos", () => {
    test("deve definir duração de 30 minutos para consulta", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
        expect(resultado.valor.fim.getTime()).toBe(d("2027-03-02 09:30").getTime());
      }
    });

    test("deve definir duração de 15 minutos para vacina", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(d("2027-03-02 09:15").getTime());
      }
    });

    test("deve definir duração de 20 minutos para retorno", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(d("2027-03-02 09:20").getTime());
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU05 - Horário de funcionamento
  // -------------------------------------------------------------------------

  describe("HU05 - Horário de funcionamento", () => {
    test("deve permitir agendamento em dia útil no início do expediente", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir agendamento no período da tarde em dia útil", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir atendimento que termina exatamente ao meio-dia", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:30"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(d("2027-03-02 12:00").getTime());
      }
    });

    test("não deve permitir atendimento que ultrapassa o início do almoço", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir atendimento durante o intervalo de almoço", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 12:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir atendimento que termina exatamente às 18h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 17:30"),
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.fim.getTime()).toBe(d("2027-03-02 18:00").getTime());
      }
    });

    test("não deve permitir atendimento que ultrapassa as 18h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 17:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento antes das 8h", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 07:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir atendimento no sábado dentro do expediente", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir atendimento no sábado que termina exatamente ao meio-dia", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir atendimento no sábado após o meio-dia", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir atendimento no sábado à tarde", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 13:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento aos domingos", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU06 - Antecedência dos agendamentos
  // -------------------------------------------------------------------------

  describe("HU06 - Antecedência dos agendamentos", () => {
    test("deve permitir agendamento pelo tutor com pelo menos duas horas de antecedência", () => {
      agora = d("2027-03-02 08:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir agendamento pelo tutor com menos de duas horas de antecedência", () => {
      agora = d("2027-03-02 08:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir agendamento pela recepção com menos de duas horas de antecedência", () => {
      agora = d("2027-03-02 08:00");

      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("não deve permitir agendamento pelo tutor para horário passado", () => {
      agora = d("2027-03-02 10:00");

      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento para data superior a 60 dias", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-04 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir agendamento dentro do limite de 60 dias", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-15 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve aplicar o limite de 60 dias também aos agendamentos da recepção", () => {
      const resultado = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-04 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU08 - Prevenção de conflitos na agenda
  // -------------------------------------------------------------------------

  describe("HU08 - Prevenção de conflitos", () => {
    test("não deve permitir dois atendimentos sobrepostos para o mesmo veterinário", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:15"),
      );

      expect(segundo.ok).toBe(false);
    });

    test("deve permitir atendimentos consecutivos quando o primeiro termina exatamente no início do segundo", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve permitir atendimentos simultâneos com veterinários diferentes", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("não deve permitir atendimentos sobrepostos para o mesmo animal com veterinários diferentes", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-02 09:15"),
      );

      expect(segundo.ok).toBe(false);
    });

    test("deve permitir atendimentos simultâneos para animais diferentes com veterinários diferentes", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve liberar o horário do veterinário após o cancelamento do atendimento", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = cancelar("recepcao", primeiro.valor.id);

      expect(cancelamento.ok).toBe(true);

      const segundo = agendar(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(segundo.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU09 - Limite de dois agendamentos futuros por animal
  // -------------------------------------------------------------------------

  describe("HU09 - Limite de agendamentos futuros por animal", () => {
    test("deve permitir dois agendamentos futuros para o mesmo animal", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("não deve permitir um terceiro agendamento futuro para o mesmo animal", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(segundo.ok).toBe(true);

      const terceiro = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve aplicar o limite de dois agendamentos também às marcações da recepção", () => {
      const primeiro = agendar(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = agendar(
        "recepcao",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(segundo.ok).toBe(true);

      const terceiro = agendar(
        "recepcao",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve considerar separadamente o limite de agendamentos de animais diferentes", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendar("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00"));

      const resultado = agendar(
        "tutor1",
        "mimi",
        "DERM",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve deixar de contabilizar atendimento que já começou", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendar("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00"));

      agora = d("2027-03-02 09:01");

      const resultado = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve deixar de contabilizar agendamento cancelado", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      if (!primeiro.ok) return;

      agendar("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 09:00"));

      const cancelamento = cancelar("recepcao", primeiro.valor.id);

      expect(cancelamento.ok).toBe(true);

      const terceiro = agendar(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU10 - Cancelamento pelo tutor
  // -------------------------------------------------------------------------

  describe("HU10 - Cancelamento pelo tutor", () => {
    test("deve permitir que o tutor cancele seu próprio agendamento com pelo menos 24 horas de antecedência", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      agora = d("2027-03-02 09:00");

      const resultado = cancelar("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
    });

    test("não deve permitir que o tutor cancele agendamento com menos de 24 horas de antecedência", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      agora = d("2027-03-02 09:01");

      const resultado = cancelar("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir que o tutor cancele agendamento de outro tutor", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = cancelar("tutor2", agendamento.valor.id);

      expect(resultado.ok).toBe(false);
    });

    test("não deve enviar notificação quando o tutor cancelar seu próprio agendamento", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      agora = d("2027-03-02 09:00");

      const resultado = cancelar("tutor1", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não deve permitir cancelar um atendimento inexistente", () => {
      const resultado = cancelar("tutor1", "atendimento-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir cancelar novamente um atendimento já cancelado", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const primeiroCancelamento = cancelar("recepcao", agendamento.valor.id);

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = cancelar("recepcao", agendamento.valor.id);

      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU11 - Cancelamento pela recepção
  // -------------------------------------------------------------------------

  describe("HU11 - Cancelamento pela recepção", () => {
    test("deve permitir que a recepção cancele um agendamento ativo", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = cancelar("recepcao", agendamento.valor.id);

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
    });

    test("deve permitir cancelamento pela recepção com menos de 24 horas de antecedência", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      agora = d("2027-03-03 08:30");

      const resultado = cancelar("recepcao", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve enviar notificação ao tutor quando a recepção cancelar o agendamento", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = cancelar("recepcao", agendamento.valor.id);

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "carla@email.com",
        expect.any(String),
      );
    });

    test("não deve enviar notificação quando o cancelamento pela recepção falhar", () => {
      const resultado = cancelar("recepcao", "atendimento-inexistente");

      expect(resultado.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("deve remover o atendimento cancelado da agenda do veterinário", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const cancelamento = cancelar("recepcao", agendamento.valor.id);

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda.some((item) => item.id === agendamento.valor.id)).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU12 - Visualização da agenda do veterinário
  // -------------------------------------------------------------------------

  describe("HU12 - Visualização da agenda", () => {
    test("deve retornar os atendimentos do veterinário na data consultada", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendar("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(2);
    });

    test("deve apresentar os atendimentos em ordem cronológica crescente", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:00"));
      agendar("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendar("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(3);

      expect(agenda.map((item) => item.inicio.getTime())).toEqual([
        d("2027-03-02 09:00").getTime(),
        d("2027-03-02 10:00").getTime(),
        d("2027-03-02 11:00").getTime(),
      ]);
    });

    test("não deve apresentar atendimentos cancelados na agenda", () => {
      const agendamento = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      cancelar("recepcao", agendamento.valor.id);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda.some((item) => item.id === agendamento.valor.id)).toBe(false);
    });

    test("deve apresentar somente os atendimentos do veterinário consultado", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendar("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-02 10:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda.every((item) => item.veterinarioId === "CG1")).toBe(true);
    });

    test("não deve apresentar atendimentos de outras datas", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      agendar("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 09:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(2);
    });

    test("deve retornar uma lista vazia quando não existirem atendimentos na data", () => {
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toEqual([]);
    });

    test("deve retornar uma lista vazia quando não existirem atendimentos para o veterinário informado", () => {
      agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));

      const agenda = sistema.listarAgenda("CG2", d("2027-03-02 00:00"));

      expect(agenda).toEqual([]);
    });
  });

  // -------------------------------------------------------------------------
  // Testes adicionais de validação e integridade
  // -------------------------------------------------------------------------

  describe("Validação dos dados e integridade dos agendamentos", () => {
    test("não deve permitir agendamento por usuário inexistente", () => {
      const resultado = agendar(
        "usuario-inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento com animal inexistente", () => {
      const resultado = agendar(
        "tutor1",
        "animal-inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("não deve permitir agendamento com veterinário inexistente", () => {
      const resultado = agendar(
        "tutor1",
        "rex",
        "veterinario-inexistente",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve gerar identificadores diferentes para atendimentos distintos", () => {
      const primeiro = agendar(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      const segundo = agendar(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      if (primeiro.ok && segundo.ok) {
        expect(primeiro.valor.id).not.toBe(segundo.valor.id);
      }
    });

    test("deve registrar o status AGENDADO na criação do atendimento", () => {
      const resultado = agendar();

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("AGENDADO");
      }
    });

    test("deve manter o atendimento agendado na agenda até seu cancelamento", () => {
      const resultado = agendar();

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      const agenda = sistema.listarAgenda(
        "CG1",
        d("2027-03-02 00:00"),
      );

      expect(agenda.some((item) => item.id === resultado.valor.id)).toBe(true);
    });
  });
});
```
