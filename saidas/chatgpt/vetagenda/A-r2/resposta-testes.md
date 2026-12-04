```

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
  agora = d("2027-03-01 08:00");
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
// Testes automatizados
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  describe("HU01 e HU02 - Agendamento", () => {
    test("permite que um tutor agende atendimento para seu próprio animal", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede que um tutor agende atendimento para animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite que a recepção agende atendimento para animal de qualquer tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede agendamento por usuário inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "usuario-inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento para animal inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "animal-inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento para veterinário inexistente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "veterinario-inexistente",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento por tutor para animal de outro tutor mesmo com veterinário válido", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-04 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite encaixe pela recepção no horário atual", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede agendamento para data superior a sessenta dias pela recepção", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-01 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento para data superior a sessenta dias pelo tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-01 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("Antecedência mínima de agendamento", () => {
    test("impede agendamento pelo tutor com menos de duas horas de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento pelo tutor com exatamente duas horas de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite agendamento pela recepção com menos de duas horas de antecedência", () => {
      agora = d("2027-03-01 08:00");

      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede agendamento para horário passado", () => {
      agora = d("2027-03-03 10:00");

      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU03 - Especialidade do veterinário", () => {
    test("permite vacina com veterinário clínico geral", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede vacina com veterinário dermatologista", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede vacina com veterinário ortopedista", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite consulta com veterinário de especialidade não clínica geral durante a semana", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite consulta com clínico geral no sábado", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede consulta com especialista que não seja clínico geral no sábado", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede retorno com especialista que não seja clínico geral no sábado", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "RETORNO",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU04 - Duração dos atendimentos", () => {
    test.each([
      ["CONSULTA", "09:30"],
      ["VACINA", "09:15"],
      ["RETORNO", "09:20"],
    ] as const)(
      "calcula corretamente o horário final de %s",
      (tipo, fimEsperado) => {
        const resultado = sistema.agendarAtendimento(
          "tutor1",
          "rex",
          "CG1",
          tipo,
          d("2027-03-03 09:00"),
        );

        expect(resultado.ok).toBe(true);

        if (resultado.ok) {
          expect(resultado.valor.fim.getTime()).toBe(
            d(`2027-03-03 ${fimEsperado}`).getTime(),
          );
        }
      },
    );
  });

  describe("HU05 - Horário de funcionamento", () => {
    test("permite agendamento na abertura da clínica durante a semana", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite agendamento no período da manhã durante a semana", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede consulta que ultrapasse o início do intervalo de almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento após o intervalo de almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite atendimento que termina exatamente no encerramento do expediente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede atendimento que ultrapasse o encerramento do expediente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento no sábado dentro do expediente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede agendamento no sábado que ultrapasse o meio-dia", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento no domingo", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento antes da abertura", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 07:30"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede agendamento durante o intervalo de almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 12:00"),
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU06 - Conflitos de horários", () => {
    test("impede dois atendimentos simultâneos para o mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:15"),
      );

      expect(segundo.ok).toBe(false);
    });

    test("permite atendimentos consecutivos quando o primeiro termina exatamente no início do segundo", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:30"),
      );

      expect(segundo.ok).toBe(true);
    });

    test("impede atendimentos simultâneos para o mesmo animal com veterinários diferentes", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:15"),
      );

      expect(segundo.ok).toBe(false);
    });

    test("permite atendimentos simultâneos para animais diferentes com veterinários diferentes", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const segundo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });
  });

  describe("HU07 - Limite de agendamentos por animal", () => {
    test("impede um terceiro agendamento futuro ativo para o mesmo animal", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(terceiro.ok).toBe(false);
    });

    test("permite novo agendamento quando um atendimento anterior já começou", () => {
      agora = d("2027-03-03 09:00");

      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(segundo.ok).toBe(true);

      const terceiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(terceiro.ok).toBe(true);
    });

    test("permite novo agendamento quando um dos anteriores foi cancelado", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao",
        primeiro.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      const terceiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(terceiro.ok).toBe(true);
    });

    test("considera agendamentos feitos pela recepção no limite por animal", () => {
      const primeiro = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const segundo = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(terceiro.ok).toBe(false);
    });

    test("aplica o limite de agendamentos independentemente do tutor que solicitou", () => {
      const primeiro = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);

      const terceiro = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(terceiro.ok).toBe(false);
    });

    test("controla o limite separadamente para cada animal", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const segundo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      const terceiro = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiro.ok).toBe(true);
    });
  });

  describe("HU08 e HU09 - Cancelamento", () => {
    test("permite que o tutor cancele o atendimento de seu próprio animal com mais de 24 horas de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede que o tutor cancele atendimento com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-02 10:00");

      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede que o tutor cancele atendimento de animal que não lhe pertence", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "tutor1",
        agendamento.valor.id,
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite que a recepção cancele atendimento mesmo com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-02 10:00");

      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite que a recepção cancele atendimento com menos de duas horas de antecedência", () => {
      agora = d("2027-03-03 08:00");

      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id,
      );

      expect(resultado.ok).toBe(true);
    });

    test("impede cancelamento de atendimento inexistente", () => {
      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        "atendimento-inexistente",
      );

      expect(resultado.ok).toBe(false);
    });

    test("impede cancelamento de atendimento já cancelado", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const primeiroCancelamento = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id,
      );

      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id,
      );

      expect(segundoCancelamento.ok).toBe(false);
    });

    test("não envia notificação quando o tutor cancela pelo site", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("envia notificação quando a recepção cancela um atendimento", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id,
      );

      expect(resultado.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalled();
    });

    test("envia a notificação de cancelamento ao e-mail do tutor do animal", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

      expect(notificador.notificar).toHaveBeenCalledWith(
        "carla@email.com",
        expect.any(String),
      );
    });

    test("atualiza o status do atendimento para CANCELADO", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const resultado = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id,
      );

      expect(resultado.ok).toBe(true);

      if (resultado.ok) {
        expect(resultado.valor.status).toBe("CANCELADO");
      }
    });
  });

  describe("HU10 - Visualização da agenda", () => {
    test("retorna os atendimentos do veterinário na data consultada", () => {
      sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
    });

    test("retorna os atendimentos em ordem cronológica crescente", () => {
      sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );

      sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBe(
        d("2027-03-03 09:00").getTime(),
      );
      expect(agenda[1].inicio.getTime()).toBe(
        d("2027-03-03 10:00").getTime(),
      );
      expect(agenda[2].inicio.getTime()).toBe(
        d("2027-03-03 11:00").getTime(),
      );
    });

    test("não apresenta atendimentos cancelados na agenda", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agendamento.ok).toBe(true);

      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento(
        "recepcao",
        agendamento.valor.id,
      );

      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(0);
    });

    test("não apresenta atendimentos de outros veterinários", () => {
      sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].veterinarioId).toBe("CG1");
    });

    test("não apresenta atendimentos de outras datas", () => {
      sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
    });

    test("retorna uma lista vazia quando não existem atendimentos na data", () => {
      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toEqual([]);
    });
  });
});

```
