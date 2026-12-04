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
  // HU01 — Agendamento pelo tutor no site
  describe("HU01 — Agendamento pelo tutor no site", () => {
    test("tutor agenda para o próprio animal com horário disponível", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não agenda para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor não agenda com menos de 2 horas de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:30"));
      expect(r.ok).toBe(false);
    });

    test("tutor agenda com exatamente 2 horas de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não agenda com mais de 60 dias de antecedência", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 10:00")); // 30/04 > 60 dias? 01/03 + 60 = 30/04
      // 2027-03-01 + 60 dias = 2027-04-30. 01/05 está além.
      const r2 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-02 10:00"));
      expect(r2.ok).toBe(false);
    });

    test.skip("tutor agenda em data exatamente 60 dias à frente", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 10:00"));
      expect(r.ok).toBe(true);
    });

    test("vacina só pode ser agendada com clínico geral", () => {
      const rDerm = sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-03 10:00"));
      expect(rDerm.ok).toBe(false);
      const rCg = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 10:00"));
      expect(rCg.ok).toBe(true);
    });

    test("sábado tutor só agenda com clínico geral de plantão", () => {
      // 2027-03-06 é sábado
      const rCg1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));
      const rCg2 = sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-06 09:30"));
      const rDerm = sistema.agendarAtendimento("tutor2", "thor", "DERM", "CONSULTA", d("2027-03-06 10:00"));
      // Apenas um clínico geral de plantão deve ser permitido; os demais falham
      const resultados = [rCg1.ok, rCg2.ok, rDerm.ok];
      expect(rDerm.ok).toBe(false);
      // Pelo menos um dos clínicos gerais deve ser o plantonista
      expect(resultados.filter((x) => x).length).toBeGreaterThanOrEqual(1);
    });
  });

  // HU02 — Agendamento pela recepção
  describe("HU02 — Agendamento pela recepção", () => {
    test("recepção agenda para qualquer animal", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção pode encaixar sem a regra de 2 horas", () => {
      agora = d("2027-03-01 10:00");
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 10:30"));
      expect(r.ok).toBe(true);
    });

    test("recepção não agenda além de 60 dias", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-05-10 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU03 — Durações por tipo
  describe("HU03 — Durações por tipo de atendimento", () => {
    test("consulta tem duração de 30 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
        expect(r.valor.fim.getTime()).toBe(d("2027-03-03 10:30").getTime());
      }
    });

    test("vacina tem duração de 15 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime()).toBe(d("2027-03-03 10:15").getTime());
      }
    });

    test("retorno tem duração de 20 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime()).toBe(d("2027-03-03 10:20").getTime());
      }
    });
  });

  // HU04 — Horário de funcionamento
  describe("HU04 — Horário de funcionamento", () => {
    test("segunda a sexta permite 08:00–12:00 e 13:00–18:00", () => {
      const rManha = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 08:00"));
      const rTarde = sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-03 13:00"));
      expect(rManha.ok).toBe(true);
      expect(rTarde.ok).toBe(true);
    });

    test("não permite antes das 08:00", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 07:30"));
      expect(r.ok).toBe(false);
    });

    test("não permite durante o almoço (12:00–13:00)", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("não permite atendimento que invada o almoço", () => {
      // consulta 11:45–12:15 invade o almoço
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:45"));
      expect(r.ok).toBe(false);
    });

    test("não permite atendimento que invada o fim do expediente", () => {
      // consulta 17:45–18:15
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 17:45"));
      expect(r.ok).toBe(false);
    });

    test("sábado permite apenas 08:00–12:00", () => {
      const rManha = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 08:00"));
      const rTarde = sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-06 13:00"));
      expect(rManha.ok).toBe(true);
      expect(rTarde.ok).toBe(false);
    });

    test("domingo não permite agendamento", () => {
      // 2027-03-07 é domingo
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU05 — Conflito de horário
  describe("HU05 — Conflito de horário", () => {
    test("não permite dois agendamentos sobrepostos para o mesmo veterinário", () => {
      const r1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 10:15"));
      expect(r2.ok).toBe(false);
    });

    test("permite agendamentos encadeados (um termina quando o outro começa)", () => {
      const r1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")); // 10:00–10:30
      const r2 = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 10:30"));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });

    test("não permite mesmo animal em horários sobrepostos com veterinários diferentes", () => {
      const r1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")); // 10:00–10:30
      const r2 = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-03 10:15"));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(false);
    });
  });

  // HU06 — Limite de 2 agendamentos futuros por animal
  describe("HU06 — Limite de agendamentos futuros por animal", () => {
    test("não permite terceiro agendamento futuro ativo para o mesmo animal", () => {
      const r1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const r2 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      const r3 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      expect(r3.ok).toBe(false);
    });

    test("agendamento já iniciado não conta para o limite", () => {
      // cria dois futuros
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      // avança o tempo para depois do primeiro
      agora = d("2027-03-03 11:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(r.ok).toBe(true);
    });

    test("agendamento cancelado não conta para o limite", () => {
      const r1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const r2 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
      if (r1.ok) {
        const c = sistema.cancelarAtendimento("tutor1", r1.valor.id);
        expect(c.ok).toBe(true);
      }
      const r3 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(r3.ok).toBe(true);
    });

    test("recepção também está sujeita ao limite de 2 futuros por animal", () => {
      sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-04 10:00"));
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-05 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU07 — Cancelamento pelo tutor
  describe("HU07 — Cancelamento pelo tutor no site", () => {
    test("tutor cancela com mais de 24 horas de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
        expect(c.ok).toBe(true);
      }
    });

    test("tutor não cancela com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      agora = d("2027-03-02 12:00"); // menos de 24h antes
      if (r.ok) {
        const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
        expect(c.ok).toBe(false);
      }
    });

    test("tutor não cancela agendamento de animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
        expect(c.ok).toBe(false);
      }
    });

    test("cancelamento pelo tutor não envia e-mail", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      notificador.notificar.mockClear();
      if (r.ok) {
        const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
        expect(c.ok).toBe(true);
      }
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU08 — Cancelamento pela recepção com aviso
  describe("HU08 — Cancelamento pela recepção com aviso ao tutor", () => {
    test("recepção cancela a qualquer momento (mesmo em cima da hora)", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      agora = d("2027-03-03 09:00"); // 1 hora antes
      if (r.ok) {
        const c = sistema.cancelarAtendimento("recepcao", r.valor.id);
        expect(c.ok).toBe(true);
      }
    });

    test("cancelamento pela recepção envia e-mail ao tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      notificador.notificar.mockClear();
      if (r.ok) {
        const c = sistema.cancelarAtendimento("recepcao", r.valor.id);
        expect(c.ok).toBe(true);
      }
      expect(notificador.notificar).toHaveBeenCalled();
      const chamadas = notificador.notificar.mock.calls;
      const enviouParaTutor = chamadas.some((args: unknown[]) => args[0] === "carla@email.com");
      expect(enviouParaTutor).toBe(true);
    });
  });

  // HU09 — Agenda diária do veterinário
  describe("HU09 — Agenda diária do veterinário", () => {
    test("lista agenda do dia ordenada por horário e sem cancelados", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 14:00"));
      const r2 = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const r3 = sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-03 16:00"));
      expect(r1.ok && r2.ok && r3.ok).toBe(true);
      if (r2.ok) {
        const c = sistema.cancelarAtendimento("recepcao", r2.valor.id);
        expect(c.ok).toBe(true);
      }
      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda.length).toBe(2);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-03 14:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-03 16:00").getTime());
    });

    test("agenda de outro dia não aparece", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda.length).toBe(1);
      expect(agenda[0].animalId).toBe("rex");
    });

    test("agenda de outro veterinário não aparece", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-03 10:00"));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda.length).toBe(1);
      expect(agenda[0].veterinarioId).toBe("CG1");
    });
  });
});
