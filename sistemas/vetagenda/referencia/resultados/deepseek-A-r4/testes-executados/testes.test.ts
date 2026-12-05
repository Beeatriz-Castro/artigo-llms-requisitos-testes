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
  // HU01 — Agendamento pelo tutor
  describe("HU01 — Agendamento pelo tutor", () => {
    test("tutor agenda um de seus animais com sucesso", () => {
      // agora = 2027-03-01 08:00 (segunda); agendamento em 02/03 10:00 (terça) -> ok
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não pode agendar para animal que não é dele", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("agendamento pelo site exige pelo menos 2 horas de antecedência", () => {
      // agora = 08:00; agendamento às 09:30 (1h30 de antecedência) -> falha
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:30"));
      expect(r.ok).toBe(false);
    });

    test("agendamento pelo site com exatamente 2 horas de antecedência é permitido", () => {
      // agora = 08:00; agendamento às 10:00 (2h) -> ok
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
    });

    test("agendamento pelo site não pode ultrapassar 60 dias", () => {
      // agora = 2027-03-01 08:00; 60 dias depois = 2027-04-30 08:00
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("agendamento pelo site dentro de 60 dias é permitido", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-29 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU02 — Agendamento pela recepção
  describe("HU02 — Agendamento pela recepção", () => {
    test("recepção agenda para qualquer animal", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção pode encaixar sem exigência de 2 horas de antecedência", () => {
      // agora = 08:00; agendamento às 08:30 (30min) -> ok para recepção
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:30"));
      expect(r.ok).toBe(true);
    });

    test("recepção não pode agendar além de 60 dias", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-05-02 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU03 — Duração automática por tipo de atendimento
  describe("HU03 — Duração automática por tipo de atendimento", () => {
    test("consulta bloqueia 30 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.inicio).toEqual(d("2027-03-02 10:00"));
        expect(r.valor.fim).toEqual(d("2027-03-02 10:30"));
      }
    });

    test("vacina bloqueia 15 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim).toEqual(d("2027-03-02 10:15"));
      }
    });

    test("retorno bloqueia 20 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim).toEqual(d("2027-03-02 10:20"));
      }
    });
  });

  // HU04 — Respeito ao horário de funcionamento
  describe("HU04 — Horário de funcionamento", () => {
    test("segunda a sexta: aceita horário entre 08:00 e 12:00", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda a sexta: aceita horário entre 13:00 e 18:00", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("segunda a sexta: rejeita horário antes das 08:00", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:30"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta: rejeita horário durante o almoço (12:00–13:00)", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta: rejeita atendimento que ultrapassa o início do almoço", () => {
      // 11:45 + 30min = 12:15 -> ultrapassa 12:00
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta: rejeita atendimento que ultrapassa o fim do expediente", () => {
      // 17:45 + 30min = 18:15 -> ultrapassa 18:00
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45"));
      expect(r.ok).toBe(false);
    });

    test("sábado: aceita horário entre 08:00 e 12:00", () => {
      // 2027-03-06 é sábado; agora 2027-03-01
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 08:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado: rejeita horário após 12:00", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 13:00"));
      expect(r.ok).toBe(false);
    });

    test("sábado: rejeita atendimento que ultrapassa 12:00", () => {
      // 11:45 + 30min = 12:15
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45"));
      expect(r.ok).toBe(false);
    });

    test("domingo: impede registro", () => {
      // 2027-03-07 é domingo
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU05 — Restrição de especialistas por dia e por tipo
  describe("HU05 — Restrição de especialistas", () => {
    test("vacina com dermatologista é impedida", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "DERM", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("vacina com ortopedista é impedida", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "ORTO", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("vacina com clínico geral é permitida", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado com dermatologista é impedido", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "DERM", "CONSULTA", d("2027-03-06 10:00"));
      expect(r.ok).toBe(false);
    });

    test("sábado com ortopedista é impedido", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "ORTO", "CONSULTA", d("2027-03-06 10:00"));
      expect(r.ok).toBe(false);
    });

    test("sábado com clínico geral é permitido", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU06 — Conflito de agenda do veterinário
  describe("HU06 — Conflito de agenda do veterinário", () => {
    test("não permite sobreposição para o mesmo veterinário", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-02 10:15"));
      expect(r2.ok).toBe(false);
    });

    test("permite horários adjacentes para o mesmo veterinário", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-02 10:30"));
      expect(r2.ok).toBe(true);
    });
  });

  // HU07 — Impedir o mesmo animal com dois veterinários no mesmo horário
  describe("HU07 — Mesmo animal em dois veterinários no mesmo horário", () => {
    test("não permite o mesmo animal em dois agendamentos simultâneos", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:00"));
      expect(r2.ok).toBe(false);
    });

    test("não permite sobreposição do mesmo animal com outro veterinário", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15"));
      expect(r2.ok).toBe(false);
    });
  });

  // HU08 — Limite de agendamentos futuros por animal
  describe("HU08 — Limite de agendamentos futuros por animal", () => {
    test("não permite terceiro agendamento futuro para o mesmo animal", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r2.ok).toBe(true);
      const r3 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r3.ok).toBe(false);
    });

    test("permite novo agendamento quando um dos dois futuros foi cancelado", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r2.ok).toBe(true);
      if (r1.ok) {
        const c = sistema.cancelarAtendimento("recepcao", r1.valor.id);
        expect(c.ok).toBe(true);
      }
      const r3 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r3.ok).toBe(true);
    });

    test("permite novo agendamento quando um dos dois futuros já começou", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r2.ok).toBe(true);
      // avança o tempo para depois do início do primeiro
      agora = d("2027-03-02 10:05");
      const r3 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r3.ok).toBe(true);
    });
  });

  // HU09 — Cancelamento pelo tutor
  describe("HU09 — Cancelamento pelo tutor", () => {
    test("tutor cancela com mais de 24h de antecedência", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
        expect(c.ok).toBe(true);
        if (c.ok) {
          expect(c.valor.status).toBe("CANCELADO");
        }
      }
    });

    test("tutor não pode cancelar com menos de 24h de antecedência", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        // avança para 2027-03-01 12:00 -> faltam 22h
        agora = d("2027-03-01 12:00");
        const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
        expect(c.ok).toBe(false);
      }
    });

    test("cancelamento pelo tutor não envia e-mail", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        notificador.notificar.mockClear();
        const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
        expect(c.ok).toBe(true);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });

    test("tutor não pode cancelar atendimento de animal que não é dele", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
        expect(c.ok).toBe(false);
      }
    });
  });

  // HU10 — Cancelamento pela recepção com notificação
  describe("HU10 — Cancelamento pela recepção", () => {
    test("recepção cancela a qualquer momento, inclusive em cima da hora", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        agora = d("2027-03-01 09:50");
        const c = sistema.cancelarAtendimento("recepcao", r.valor.id);
        expect(c.ok).toBe(true);
      }
    });

    test("cancelamento pela recepção envia e-mail ao tutor", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        notificador.notificar.mockClear();
        const c = sistema.cancelarAtendimento("recepcao", r.valor.id);
        expect(c.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalled();
      }
    });

    test("cancelamento pela recepção notifica o e-mail do tutor do animal", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        notificador.notificar.mockClear();
        const c = sistema.cancelarAtendimento("recepcao", r.valor.id);
        expect(c.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalled();
        const emails = notificador.notificar.mock.calls.map((chamada) => chamada[0]);
        expect(emails).toContain("diego@email.com");
      }
    });
  });

  // HU11 — Visualização da agenda do dia pelo veterinário
  describe("HU11 — Agenda do dia do veterinário", () => {
    test("atendimentos aparecem ordenados por horário", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 14:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(r2.ok).toBe(true);
      const r3 = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 11:00"));
      expect(r3.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBeLessThanOrEqual(agenda[1].inicio.getTime());
      expect(agenda[1].inicio.getTime()).toBeLessThanOrEqual(agenda[2].inicio.getTime());
      expect(agenda[0].inicio).toEqual(d("2027-03-02 09:00"));
      expect(agenda[1].inicio).toEqual(d("2027-03-02 11:00"));
      expect(agenda[2].inicio).toEqual(d("2027-03-02 14:00"));
    });

    test("atendimentos cancelados não aparecem na agenda", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r2.ok).toBe(true);
      if (r1.ok) {
        const c = sistema.cancelarAtendimento("recepcao", r1.valor.id);
        expect(c.ok).toBe(true);
      }
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda).toHaveLength(1);
      if (r2.ok) {
        expect(agenda[0].id).toBe(r2.valor.id);
      }
    });

    test("agenda de um dia não inclui atendimentos de outro dia", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r2.ok).toBe(true);
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda).toHaveLength(1);
    });

    test("agenda de outro veterinário não inclui atendimentos do primeiro", () => {
      const r1 = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      const agenda = sistema.listarAgenda("CG2", d("2027-03-02 00:00"));
      expect(agenda).toHaveLength(0);
    });
  });
});
