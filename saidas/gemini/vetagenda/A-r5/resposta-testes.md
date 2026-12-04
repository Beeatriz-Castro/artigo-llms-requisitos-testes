```typescript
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
  describe("HU-01 — Agendamento pelo site pelo tutor", () => {
    test("permite ao tutor agendar consulta, vacina ou retorno para seu próprio animal", () => {
      const rConsulta = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(rConsulta.ok).toBe(true);
      if (rConsulta.ok) {
        expect(rConsulta.valor.animalId).toBe("rex");
        expect(rConsulta.valor.veterinarioId).toBe("CG1");
        expect(rConsulta.valor.tipo).toBe("CONSULTA");
        expect(rConsulta.valor.status).toBe("AGENDADO");
      }

      const rVacina = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 10:00"),
      );
      expect(rVacina.ok).toBe(true);

      const rRetorno = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "DERM",
        "RETORNO",
        d("2027-03-02 11:00"),
      );
      expect(rRetorno.ok).toBe(true);
    });

    test("bloqueia tutor que tenta agendar para animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("bloqueia agendamento com usuário, animal ou veterinário inexistente", () => {
      const rUsuario = sistema.agendarAtendimento(
        "inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(rUsuario.ok).toBe(false);

      const rAnimal = sistema.agendarAtendimento(
        "tutor1",
        "inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(rAnimal.ok).toBe(false);

      const rVet = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "inexistente",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(rVet.ok).toBe(false);
    });
  });

  describe("HU-02 — Agendamento pela recepção", () => {
    test("permite à recepção agendar para qualquer animal cadastrado", () => {
      const r1 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(r1.ok).toBe(true);

      const r2 = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "ORTO",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(r2.ok).toBe(true);
    });

    test("permite à recepção agendar sem a antecedência mínima de 2 horas", () => {
      agora = d("2027-03-02 09:00");
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"),
      );
      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU-03 — Restrição de especialidade e dias de atendimento", () => {
    test("permite vacina apenas com clínico geral e bloqueia com especialistas", () => {
      const rClinico = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-02 09:00"),
      );
      expect(rClinico.ok).toBe(true);

      const rDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 10:00"),
      );
      expect(rDerm.ok).toBe(false);

      const rOrto = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-02 11:00"),
      );
      expect(rOrto.ok).toBe(false);
    });

    test("permite consulta e retorno com especialistas em dias úteis", () => {
      const rDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(rDerm.ok).toBe(true);

      const rOrto = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "ORTO",
        "RETORNO",
        d("2027-03-02 10:00"),
      );
      expect(rOrto.ok).toBe(true);
    });

    test("no sábado permite apenas clínicos gerais e bloqueia especialistas", () => {
      // 2027-03-06 é sábado
      const rClinico = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      expect(rClinico.ok).toBe(true);

      const rDerm = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      expect(rDerm.ok).toBe(false);

      const rOrto = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "ORTO",
        "RETORNO",
        d("2027-03-06 10:00"),
      );
      expect(rOrto.ok).toBe(false);
    });
  });

  describe("HU-04 — Cálculo automático da duração do atendimento", () => {
    test("define duração de 30 minutos para CONSULTA", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.inicio).toEqual(d("2027-03-02 09:00"));
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:30"));
      }
    });

    test("define duração de 15 minutos para VACINA", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.inicio).toEqual(d("2027-03-02 09:00"));
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:15"));
      }
    });

    test("define duração de 20 minutos para RETORNO", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 09:00"),
      );
      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.inicio).toEqual(d("2027-03-02 09:00"));
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:20"));
      }
    });
  });

  describe("HU-05 — Validação de horário de funcionamento da clínica", () => {
    test("bloqueia agendamentos no domingo", () => {
      // 2027-03-07 é domingo
      const rTutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );
      expect(rTutor.ok).toBe(false);

      const rRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );
      expect(rRecepcao.ok).toBe(false);
    });

    test("segunda a sexta: bloqueia antes das 08:00, no almoço (12:00-13:00) e após 18:00", () => {
      // Antes das 08:00
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:30")).ok,
      ).toBe(false);

      // Invade almoço (11:45 + 30min = 12:15)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45")).ok,
      ).toBe(false);

      // Dentro do almoço
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 12:00")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 12:45")).ok,
      ).toBe(false);

      // Ultrapassa 18:00 (17:45 + 30min = 18:15)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")).ok,
      ).toBe(false);
    });

    test("segunda a sexta: permite horários nos limites exatos (08:00, fim 12:00, início 13:00, fim 18:00)", () => {
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00")).ok,
      ).toBe(true);

      // 11:30 + 30min = 12:00
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30")).ok,
      ).toBe(true);

      // 13:00 início pós-almoço
      expect(
        sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 13:00")).ok,
      ).toBe(true);

      // 17:30 + 30min = 18:00
      expect(
        sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 17:30")).ok,
      ).toBe(true);
    });

    test("sábado: bloqueia antes das 08:00 ou término após 12:00 e permite dentro de 08:00-12:00", () => {
      // 2027-03-06 é sábado
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 07:45")).ok,
      ).toBe(false);

      // 11:50 + 20min = 12:10 (ultrapassa 12:00)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-06 11:50")).ok,
      ).toBe(false);

      // 08:00 válido
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 08:00")).ok,
      ).toBe(true);

      // 11:40 + 20min = 12:00 válido
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-06 11:40")).ok,
      ).toBe(true);
    });
  });

  describe("HU-06 — Regras de antecedência mínima e máxima", () => {
    test("bloqueia tutor que agenda com menos de 2 horas de antecedência ou no passado", () => {
      agora = d("2027-03-02 08:00");

      // 1h59 de antecedência -> bloqueado
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:59")).ok,
      ).toBe(false);

      // Passado -> bloqueado
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 15:00")).ok,
      ).toBe(false);

      // Exatamente 2 horas -> permitido
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok,
      ).toBe(true);
    });

    test("bloqueia agendamentos com mais de 60 dias de antecedência para tutor e recepção", () => {
      // agora = 2027-03-01 08:00 -> 60 dias depois é 2027-04-30 (sexta-feira)
      // 61 dias depois: 2027-05-01 (sábado)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-05-01 09:00")).ok,
      ).toBe(false);

      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-05-01 09:00")).ok,
      ).toBe(false);

      // Dentro de 60 dias: 2027-04-29 (quinta-feira)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-29 09:00")).ok,
      ).toBe(true);
    });
  });

  describe("HU-07 — Prevenção de conflitos de horário", () => {
    test("bloqueia sobreposição de horário para o mesmo veterinário e permite encaixe imediato", () => {
      const r1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"),
      );
      expect(r1.ok).toBe(true);

      // Sobreposição parcial (09:45 - 10:00 com 09:30 - 10:00) -> bloqueado
      const rConflito = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-02 09:45"),
      );
      expect(rConflito.ok).toBe(false);

      // Encaixe exato às 10:00 -> permitido
      const rSeguida = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(rSeguida.ok).toBe(true);
    });

    test("bloqueia sobreposição de horário para o mesmo animal mesmo com veterinários diferentes", () => {
      const r1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(r1.ok).toBe(true);

      // Mesmo horário para Rex com outro veterinário -> bloqueado
      const rConflitoAnimal = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 09:15"),
      );
      expect(rConflitoAnimal.ok).toBe(false);
    });
  });

  describe("HU-08 — Limite de agendamentos futuros por animal", () => {
    test("bloqueia o 3º agendamento futuro ativo para o mesmo animal e libera após início ou cancelamento", () => {
      const r1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const r2 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 09:00"),
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);

      // 3º agendamento futuro -> bloqueado (para tutor e para recepção)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-04 09:00")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("recepcao", "rex", "CG1", "RETORNO", d("2027-03-04 09:00")).ok,
      ).toBe(false);

      // Avança o tempo para depois do início do 1º agendamento -> libera vaga futura
      agora = d("2027-03-02 09:05");
      const r3 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-04 09:00"),
      );
      expect(r3.ok).toBe(true);

      // Cancela um agendamento futuro -> libera vaga para novo agendamento
      if (r2.ok) {
        expect(sistema.cancelarAtendimento("tutor1", r2.valor.id).ok).toBe(true);
      }
      const r4 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );
      expect(r4.ok).toBe(true);
    });
  });

  describe("HU-09 — Cancelamento pelo tutor via site", () => {
    test("permite cancelar com 24h ou mais de antecedência sem enviar e-mail e libera o horário", () => {
      const agendado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendado.ok).toBe(true);
      if (!agendado.ok) return;

      // Exatamente 24h antes
      agora = d("2027-03-02 10:00");
      const cancelado = sistema.cancelarAtendimento("tutor1", agendado.valor.id);
      expect(cancelado.ok).toBe(true);
      if (cancelado.ok) {
        expect(cancelado.valor.status).toBe("CANCELADO");
      }
      expect(notificador.notificar).not.toHaveBeenCalled();

      // Horário liberado para outro agendamento
      const novoNoMesmoHorario = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(novoNoMesmoHorario.ok).toBe(true);
    });

    test("bloqueia cancelamento pelo tutor com menos de 24h de antecedência ou de animal de outro tutor", () => {
      const agendado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendado.ok).toBe(true);
      if (!agendado.ok) return;

      // Outro tutor tentando cancelar -> bloqueado
      expect(sistema.cancelarAtendimento("tutor2", agendado.valor.id).ok).toBe(false);

      // Menos de 24h antes -> bloqueado
      agora = d("2027-03-02 10:01");
      expect(sistema.cancelarAtendimento("tutor1", agendado.valor.id).ok).toBe(false);
    });
  });

  describe("HU-10 — Cancelamento pela recepção com notificação por e-mail", () => {
    test("permite à recepção cancelar a qualquer momento, libera horário e notifica o tutor por e-mail", () => {
      const agendado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendado.ok).toBe(true);
      if (!agendado.ok) return;

      // Menos de 24h antes (ex.: 30 minutos antes)
      agora = d("2027-03-03 09:30");
      const cancelado = sistema.cancelarAtendimento("recepcao", agendado.valor.id);
      expect(cancelado.ok).toBe(true);
      if (cancelado.ok) {
        expect(cancelado.valor.status).toBe("CANCELADO");
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));

      // Horário liberado
      const reocupado = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(reocupado.ok).toBe(true);
    });

    test("bloqueia cancelamento de atendimento inexistente ou já cancelado", () => {
      expect(sistema.cancelarAtendimento("recepcao", "id-inexistente").ok).toBe(false);

      const agendado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendado.ok).toBe(true);
      if (!agendado.ok) return;

      expect(sistema.cancelarAtendimento("recepcao", agendado.valor.id).ok).toBe(true);
      expect(sistema.cancelarAtendimento("recepcao", agendado.valor.id).ok).toBe(false);
    });
  });

  describe("HU-11 — Visualização da agenda diária pelo veterinário", () => {
    test("lista apenas atendimentos ativos do veterinário na data informada em ordem cronológica", () => {
      const rTarde = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 15:00"),
      );
      const rManha = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-03 08:30"),
      );
      const rCancelado = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "RETORNO",
        d("2027-03-03 10:00"),
      );
      // Outro veterinário no mesmo dia
      sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );
      // Mesmo veterinário em outro dia
      sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(rTarde.ok && rManha.ok && rCancelado.ok).toBe(true);
      if (!rTarde.ok || !rManha.ok || !rCancelado.ok) return;

      sistema.cancelarAtendimento("tutor1", rCancelado.valor.id);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda).toHaveLength(2);
      expect(agenda[0].id).toBe(rManha.valor.id);
      expect(agenda[1].id).toBe(rTarde.valor.id);
    });
  });

  describe("RNF-01 — Disponibilidade contínua (24/7) para realização do agendamento", () => {
    test("permite que tutor registre agendamento durante a madrugada para horário válido futuro", () => {
      agora = d("2027-03-02 02:30");
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(resultado.ok).toBe(true);
    });
  });
});

```
