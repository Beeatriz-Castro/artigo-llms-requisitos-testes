```typescript
// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Notificador, Usuario, Veterinario, Atendimento } from "../src/tipos";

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
    test("tutor agenda para seu próprio animal com sucesso", () => {
      // 2027-03-03 10:00 é mais de 2h no futuro e dentro de 60 dias
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.animalId).toBe("rex");
        expect(resultado.valor.veterinarioId).toBe("CG1");
        expect(resultado.valor.tipo).toBe("CONSULTA");
        expect(resultado.valor.status).toBe("AGENDADO");
      }
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "thor", // pertence a tutor2
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("tutor não pode agendar com menos de 2h de antecedência", () => {
      // agora = 2027-03-01 08:00, início = 09:30 (1h30 de antecedência)
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:30"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("tutor pode agendar com exatamente 2h de antecedência", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("tutor não pode agendar além de 60 dias", () => {
      // agora = 2027-03-01 08:00; 60 dias depois = 2027-04-30 08:00
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-01 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("tutor pode agendar no limite de 60 dias", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });
  });

  // HU02 — Agendamento pela recepção
  describe("HU02 — Agendamento pela recepção", () => {
    test("recepção pode agendar para qualquer animal", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("recepção pode fazer encaixe sem antecedência mínima de 2h", () => {
      // agora = 2027-03-01 08:00, início = 08:30 (30min)
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:30"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("recepção não pode agendar além de 60 dias", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-01 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("recepção pode agendar no limite de 60 dias", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });
  });

  // HU03 — Duração automática por tipo de atendimento
  describe("HU03 — Duração automática por tipo", () => {
    test("consulta tem duração de 30 minutos", () => {
      const inicio = d("2027-03-03 10:00");
      const resultado = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", inicio);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.inicio).toEqual(inicio);
        expect(resultado.valor.fim).toEqual(d("2027-03-03 10:30"));
      }
    });

    test("vacina tem duração de 15 minutos", () => {
      const inicio = d("2027-03-03 10:00");
      const resultado = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", inicio);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim).toEqual(d("2027-03-03 10:15"));
      }
    });

    test("retorno tem duração de 20 minutos", () => {
      const inicio = d("2027-03-03 10:00");
      const resultado = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", inicio);
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim).toEqual(d("2027-03-03 10:20"));
      }
    });
  });

  // HU04 — Restrições de veterinário por tipo e dia
  describe("HU04 — Restrições de veterinário", () => {
    test("vacina só pode ser realizada por clínico geral", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1", // clínico geral
        "VACINA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("vacina com especialista é impedida", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM", // dermatologista
        "VACINA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("sábado só permite clínico geral de plantão", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "DERM", // especialista indisponível no sábado
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("sábado permite clínico geral", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      expect(resultado.ok).toBe(true);
    });
  });

  // HU05 — Horário de funcionamento
  describe("HU05 — Horário de funcionamento", () => {
    test("segunda a sexta permite das 08:00 às 12:00", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:30"), // termina 12:00
      );
      expect(resultado.ok).toBe(true);
    });

    test("segunda a sexta permite das 13:00 às 18:00", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:30"), // termina 18:00
      );
      expect(resultado.ok).toBe(true);
    });

    test("não permite agendamento durante o almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 12:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("não permite atendimento que ultrapasse o início do almoço", () => {
      // 11:45 + 30min = 12:15, ultrapassa 12:00
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:45"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("não permite atendimento que ultrapasse o fim do expediente", () => {
      // 17:45 + 30min = 18:15
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:45"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("sábado permite apenas das 08:00 às 12:00", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("sábado não permite após 12:00", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 13:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("domingo não permite agendamento", () => {
      // 2027-03-07 é domingo
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );
      expect(resultado.ok).toBe(false);
    });
  });

  // HU06 — Conflito de horário do veterinário
  describe("HU06 — Conflito de horário do veterinário", () => {
    test("não permite dois agendamentos no mesmo horário para o mesmo veterinário", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("não permite sobreposição parcial para o mesmo veterinário", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")); // 10:00-10:30
      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:15"), // 10:15-10:45
      );
      expect(resultado.ok).toBe(false);
    });

    test("permite agendamento consecutivo sem sobreposição", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")); // 10:00-10:30
      const resultado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:30"), // 10:30-11:00
      );
      expect(resultado.ok).toBe(true);
    });
  });

  // HU07 — Conflito do mesmo animal
  describe("HU07 — Conflito do mesmo animal", () => {
    test("não permite mesmo animal em dois veterinários no mesmo horário", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("permite mesmo animal com veterinários diferentes em horários distintos", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );
      expect(resultado.ok).toBe(true);
    });
  });

  // HU08 — Limite de agendamentos futuros por animal
  describe("HU08 — Limite de 2 agendamentos futuros por animal", () => {
    test("não permite terceiro agendamento futuro para o mesmo animal", () => {
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00")).ok,
      ).toBe(true);
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("agendamento que já começou não conta como futuro", () => {
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00")).ok,
      ).toBe(true);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00")).ok,
      ).toBe(true);
      // Avança o tempo para depois do primeiro agendamento
      agora = d("2027-03-03 11:00");
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });

    test("agendamento cancelado não conta para o limite", () => {
      const r1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(r1.ok).toBe(true);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00")).ok,
      ).toBe(true);
      // Cancela o primeiro (mais de 24h de antecedência)
      if (r1.ok) {
        expect(sistema.cancelarAtendimento("tutor1", r1.valor.id).ok).toBe(true);
      }
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );
      expect(resultado.ok).toBe(true);
    });
  });

  // HU09 — Cancelamento pelo tutor
  describe("HU09 — Cancelamento pelo tutor", () => {
    test("tutor pode cancelar com mais de 24h de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (agendamento.ok) {
        const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(resultado.ok).toBe(true);
        if (resultado.ok) {
          expect(resultado.valor.status).toBe("CANCELADO");
        }
      }
    });

    test("tutor não pode cancelar com 24h ou menos de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (agendamento.ok) {
        agora = d("2027-03-02 10:00"); // exatamente 24h antes
        const resultado = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(resultado.ok).toBe(false);
      }
    });

    test("tutor não pode cancelar agendamento de animal que não é seu", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (agendamento.ok) {
        const resultado = sistema.cancelarAtendimento("tutor2", agendamento.valor.id);
        expect(resultado.ok).toBe(false);
      }
    });
  });

  // HU10 — Cancelamento pela recepção e notificação
  describe("HU10 — Cancelamento pela recepção e notificação", () => {
    test("recepção pode cancelar a qualquer momento", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (agendamento.ok) {
        agora = d("2027-03-03 09:00"); // 1h antes
        const resultado = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        expect(resultado.ok).toBe(true);
        if (resultado.ok) {
          expect(resultado.valor.status).toBe("CANCELADO");
        }
      }
    });

    test("recepção cancela e notifica o tutor por e-mail", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (agendamento.ok) {
        sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        expect(notificador.notificar).toHaveBeenCalledWith(
          "carla@email.com",
          expect.any(String),
        );
      }
    });

    test("cancelamento pelo tutor não envia e-mail", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (agendamento.ok) {
        sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });
  });

  // HU11 — Agenda diária do veterinário
  describe("HU11 — Agenda diária do veterinário", () => {
    test("agenda do dia é ordenada por horário", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 14:00"));
      sistema.agendarAtendimento("recepcao", "mimi", "CG1", "VACINA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG1", "RETORNO", d("2027-03-03 11:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio).toEqual(d("2027-03-03 09:00"));
      expect(agenda[1].inicio).toEqual(d("2027-03-03 11:00"));
      expect(agenda[2].inicio).toEqual(d("2027-03-03 14:00"));
    });

    test("agenda não mostra atendimentos cancelados", () => {
      const a1 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      sistema.agendarAtendimento("recepcao", "mimi", "CG1", "VACINA", d("2027-03-03 11:00"));

      if (a1.ok) {
        sistema.cancelarAtendimento("recepcao", a1.valor.id);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda).toHaveLength(1);
      expect(agenda[0].status).toBe("AGENDADO");
    });

    test("agenda mostra apenas atendimentos do veterinário na data solicitada", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("recepcao", "mimi", "CG2", "CONSULTA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda).toHaveLength(1);
      expect(agenda[0].veterinarioId).toBe("CG1");
    });
  });

  // HU13 — Lembrete de consulta (comportamento mínimo observável: notificação)
  describe("HU13 — Lembrete de consulta", () => {
    test("sistema registra agendamento confirmado que pode ser lembrado", () => {
      // A forma/antecedência do lembrete não foi definida na entrevista.
      // Verificamos apenas que o agendamento é criado com status AGENDADO.
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.status).toBe("AGENDADO");
      }
    });
  });

  // HU15 — Atendimento de emergência (encaixe pela recepção)
  describe("HU15 — Atendimento de emergência", () => {
    test("recepção pode encaixar emergência sem antecedência mínima", () => {
      // agora = 2027-03-01 08:00, início = 08:00 (agora)
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:00"),
      );
      expect(resultado.ok).toBe(true);
    });
  });

  // Validações gerais de entrada
  describe("Validações gerais", () => {
    test("agendamento com usuário inexistente falha", () => {
      const resultado = sistema.agendarAtendimento(
        "inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("agendamento com animal inexistente falha", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("agendamento com veterinário inexistente falha", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "inexistente",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("cancelamento de atendimento inexistente falha", () => {
      const resultado = sistema.cancelarAtendimento("recepcao", "inexistente");
      expect(resultado.ok).toBe(false);
    });

    test("cancelamento de atendimento já cancelado falha", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (agendamento.ok) {
        expect(sistema.cancelarAtendimento("tutor1", agendamento.valor.id).ok).toBe(true);
        const resultado = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        expect(resultado.ok).toBe(false);
      }
    });
  });
});
```
