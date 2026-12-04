```ts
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
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  describe("HU-01: Permissões de agendamento e validação de cadastros", () => {
    test("tutor agenda atendimento para o próprio animal cumprindo todas as regras", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.animalId).toBe("rex");
        expect(resultado.valor.veterinarioId).toBe("CG1");
        expect(resultado.valor.tipo).toBe("CONSULTA");
        expect(resultado.valor.status).toBe("AGENDADO");
        expect(resultado.valor.inicio).toEqual(d("2027-03-02 10:00"));
      }
    });

    test("tutor não pode agendar atendimento para animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recepção agenda atendimento para animal de qualquer tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.animalId).toBe("thor");
      }
    });

    test("recusa agendamento quando usuário, animal ou veterinário são inexistentes", () => {
      const usuarioInexistente = sistema.agendarAtendimento(
        "inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const animalInexistente = sistema.agendarAtendimento(
        "recepcao",
        "inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const vetInexistente = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "inexistente",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(usuarioInexistente.ok).toBe(false);
      expect(animalInexistente.ok).toBe(false);
      expect(vetInexistente.ok).toBe(false);
    });
  });

  describe("HU-02: Duração automática por tipo de atendimento", () => {
    test("consulta tem duração de 30 minutos", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:30"));
      }
    });

    test("vacina tem duração de 15 minutos", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:15"));
      }
    });

    test("retorno tem duração de 20 minutos", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:20"));
      }
    });
  });

  describe("HU-03: Regras dos especialistas (vacinas e sábados)", () => {
    test("recusa vacina com especialistas (dermatologia e ortopedia)", () => {
      const vacinaDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 10:00"),
      );
      const vacinaOrto = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-02 10:30"),
      );

      expect(vacinaDerm.ok).toBe(false);
      expect(vacinaOrto.ok).toBe(false);
    });

    test("aceita vacina com clínico geral", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa atendimento aos sábados com especialistas", () => {
      // 2027-03-06 é sábado
      const consultaDermSabado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      const retornoOrtoSabado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "RETORNO",
        d("2027-03-06 10:00"),
      );

      expect(consultaDermSabado.ok).toBe(false);
      expect(retornoOrtoSabado.ok).toBe(false);
    });

    test("aceita atendimento aos sábados com clínico geral", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita consulta e retorno de segunda a sexta com especialista", () => {
      const consultaDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 14:00"),
      );
      const retornoOrto = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "ORTO",
        "RETORNO",
        d("2027-03-04 15:00"),
      );

      expect(consultaDerm.ok).toBe(true);
      expect(retornoOrto.ok).toBe(true);
    });
  });

  describe("HU-04: Antecedência mínima e limite máximo de 60 dias", () => {
    test("tutor consegue agendar com exatamente 2 horas de antecedência", () => {
      agora = d("2027-03-02 08:00");
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("tutor não consegue agendar com menos de 2 horas de antecedência", () => {
      agora = d("2027-03-02 08:01");
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recepção consegue agendar com menos de 2 horas de antecedência", () => {
      agora = d("2027-03-02 09:50");
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recepção consegue agendar para exatamente o momento atual", () => {
      agora = d("2027-03-02 10:00");
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa agendamento para horário que já passou, inclusive para a recepção", () => {
      agora = d("2027-03-02 10:01");
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita agendamento com exatamente 60 dias de antecedência", () => {
      // 2027-03-01 08:00 + 60 dias = 2027-04-30 08:00 (sexta-feira)
      agora = d("2027-03-01 08:00");
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa agendamento com mais de 60 dias de antecedência para tutor e recepção", () => {
      agora = d("2027-03-01 08:00");
      const tutorAlemLimite = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );
      const recepcaoAlemLimite = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );

      expect(tutorAlemLimite.ok).toBe(false);
      expect(recepcaoAlemLimite.ok).toBe(false);
    });
  });

  describe("HU-05: Horário de funcionamento e pausa do almoço", () => {
    test("segunda a sexta: aceita início às 8h e recusa antes das 8h", () => {
      const antesAbertura = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 07:59"),
      );
      const naAbertura = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      expect(antesAbertura.ok).toBe(false);
      expect(naAbertura.ok).toBe(true);
    });

    test("segunda a sexta: aceita consulta às 11h30 (termina às 12h) e recusa às 11h45 (invade almoço)", () => {
      const terminaNoAlmoco = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:30"),
      );
      const invadeAlmoco = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-02 11:45"),
      );

      expect(terminaNoAlmoco.ok).toBe(true);
      expect(invadeAlmoco.ok).toBe(false);
    });

    test("segunda a sexta: recusa atendimento durante o almoço e aceita às 13h", () => {
      const noAlmoco = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 12:30"),
      );
      const aposAlmoco = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 13:00"),
      );

      expect(noAlmoco.ok).toBe(false);
      expect(aposAlmoco.ok).toBe(true);
    });

    test("segunda a sexta: respeita fechamento às 18h conforme duração do tipo de atendimento", () => {
      const consulta1730 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 17:30"),
      );
      const consulta1745 = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-02 17:45"),
      );
      const vacina1745 = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "VACINA",
        d("2027-03-02 17:45"),
      );
      const aposFechamento = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-02 18:00"),
      );

      expect(consulta1730.ok).toBe(true);
      expect(consulta1745.ok).toBe(false);
      expect(vacina1745.ok).toBe(true);
      expect(aposFechamento.ok).toBe(false);
    });

    test("sábado: funciona das 8h ao meio-dia e recusa atendimentos que ultrapassem 12h ou à tarde", () => {
      // 2027-03-06 é sábado
      const consulta1130 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );
      const consulta1145 = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );
      const tardeSabado = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-06 13:00"),
      );

      expect(consulta1130.ok).toBe(true);
      expect(consulta1145.ok).toBe(false);
      expect(tardeSabado.ok).toBe(false);
    });

    test("domingo: clínica fechada em qualquer horário", () => {
      // 2027-03-07 é domingo
      const domingo = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );

      expect(domingo.ok).toBe(false);
    });
  });

  describe("HU-06: Conflitos de horário de veterinário e de animal", () => {
    test("recusa sobreposição parcial de horário com o mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // 10:00 - 10:30
      );
      const conflitoDepois = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:15"), // 10:15 - 10:45
      );
      const conflitoAntes = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:45"), // 09:45 - 10:15
      );

      expect(primeiro.ok).toBe(true);
      expect(conflitoDepois.ok).toBe(false);
      expect(conflitoAntes.ok).toBe(false);
    });

    test("aceita agendamentos imediatamente adjacentes com o mesmo veterinário", () => {
      const consulta1000 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // 10:00 - 10:30
      );
      const logoApos = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:30"), // 10:30 - 11:00
      );
      const logoAntes = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-02 09:45"), // 09:45 - 10:00
      );

      expect(consulta1000.ok).toBe(true);
      expect(logoApos.ok).toBe(true);
      expect(logoAntes.ok).toBe(true);
    });

    test("aceita outro animal com outro veterinário no mesmo horário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const segundo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("recusa mesmo animal com veterinários diferentes em horários sobrepostos e aceita adjacente", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // 10:00 - 10:30
      );
      const sobreposto = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 10:15"),
      );
      const adjacente = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 10:30"),
      );

      expect(primeiro.ok).toBe(true);
      expect(sobreposto.ok).toBe(false);
      expect(adjacente.ok).toBe(true);
    });

    test("horário cancelado fica livre para novo agendamento com o mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(primeiro.ok).toBe(true);
      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", primeiro.valor.id);
      expect(cancelamento.ok).toBe(true);

      const novoNoMesmoHorario = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(novoNoMesmoHorario.ok).toBe(true);
    });
  });

  describe("HU-07: Limite de no máximo 2 atendimentos futuros por animal", () => {
    test("recusa terceiro atendimento futuro para o mesmo animal (tutor ou recepção)", () => {
      const a1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const a2 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 09:00"),
      );
      const terceiroTutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-04 09:00"),
      );
      const terceiroRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-04 09:00"),
      );

      expect(a1.ok).toBe(true);
      expect(a2.ok).toBe(true);
      expect(terceiroTutor.ok).toBe(false);
      expect(terceiroRecepcao.ok).toBe(false);
    });

    test("limite é por animal, permitindo agendar para outro animal do mesmo tutor", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 09:00"));

      const outroAnimal = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(outroAnimal.ok).toBe(true);
    });

    test("cancelar um atendimento futuro libera vaga para novo agendamento do mesmo animal", () => {
      const a1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      const a2 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-04 09:00"),
      );
      expect(a1.ok && a2.ok).toBe(true);
      if (!a1.ok) return;

      sistema.cancelarAtendimento("tutor1", a1.valor.id);

      const novo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-05 09:00"),
      );
      expect(novo.ok).toBe(true);
    });

    test("atendimento que já começou não conta mais como futuro no limite de 2", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 09:00"));

      // Avança o relógio para o início do primeiro atendimento
      agora = d("2027-03-02 09:00");

      const novoFuturo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-04 09:00"),
      );

      expect(novoFuturo.ok).toBe(true);
    });
  });

  describe("HU-08: Regras de cancelamento e prazos", () => {
    test("tutor cancela atendimento do próprio animal com exatamente 24h de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-02 10:00"); // faltam exatamente 24h
      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADO");
      }
    });

    test("tutor não consegue cancelar com menos de 24h de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-02 10:01"); // faltam 23h59
      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(cancelamento.ok).toBe(false);
    });

    test("tutor não pode cancelar atendimento de animal de outro tutor", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(cancelamento.ok).toBe(false);
    });

    test("tutor pode cancelar atendimento do seu animal mesmo que tenha sido agendado pela recepção", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(cancelamento.ok).toBe(true);
    });

    test("recepção pode cancelar qualquer atendimento mesmo com menos de 24h de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-03 09:30"); // faltam 30 minutos
      const cancelamento = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADO");
      }
    });

    test("recusa cancelar atendimento inexistente ou já cancelado", () => {
      const inexistente = sistema.cancelarAtendimento("recepcao", "id-inexistente");
      expect(inexistente.ok).toBe(false);

      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const primeiroCancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
      const segundoCancelamento = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

      expect(primeiroCancelamento.ok).toBe(true);
      expect(segundoCancelamento.ok).toBe(false);
    });
  });

  describe("HU-09: Notificação por e-mail ao tutor no cancelamento pela recepção", () => {
    test("envia e-mail ao tutor do animal quando a recepção cancela o atendimento", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "carla@email.com",
        expect.any(String),
      );
    });

    test("não envia notificação quando o próprio tutor cancela", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(cancelamento.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia notificação quando o pedido de cancelamento é recusado", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-03 08:00"); // menos de 24h para o tutor
      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(cancelamento.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Consulta da agenda diária do veterinário", () => {
    test("lista os atendimentos do veterinário no dia ordenados pelo horário de início", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 15:00"));
      sistema.agendarAtendimento("recepcao", "mimi", "CG1", "VACINA", d("2027-03-03 08:30"));
      sistema.agendarAtendimento("recepcao", "thor", "CG1", "RETORNO", d("2027-03-03 11:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 12:00"));

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio).toEqual(d("2027-03-03 08:30"));
      expect(agenda[1].inicio).toEqual(d("2027-03-03 11:00"));
      expect(agenda[2].inicio).toEqual(d("2027-03-03 15:00"));
    });

    test("não exibe atendimentos cancelados na agenda", () => {
      const a1 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      const a2 = sistema.agendarAtendimento(
        "recepcao",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(a1.ok && a2.ok).toBe(true);
      if (!a1.ok) return;

      sistema.cancelarAtendimento("recepcao", a1.valor.id);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].animalId).toBe("mimi");
    });

    test("filtra apenas atendimentos do veterinário e da data solicitada", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("recepcao", "mimi", "CG2", "CONSULTA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 18:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].veterinarioId).toBe("CG1");
      expect(agenda[0].animalId).toBe("rex");
    });
  });
});

```
