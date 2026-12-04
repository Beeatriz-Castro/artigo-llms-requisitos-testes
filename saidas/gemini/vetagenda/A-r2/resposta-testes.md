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
  describe("HU-01 — Realizar agendamento pelo site (Tutor)", () => {
    test("tutor agenda atendimento para seu próprio animal com sucesso", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.animalId).toBe("rex");
        expect(res.valor.veterinarioId).toBe("CG1");
        expect(res.valor.tipo).toBe("CONSULTA");
        expect(res.valor.inicio).toEqual(d("2027-03-02 09:00"));
        expect(res.valor.status).toBe("AGENDADO");
      }
    });

    test("tutor não pode agendar atendimento para animal de outro tutor", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(res.ok).toBe(false);
    });

    test("falha ao tentar agendar com usuário, animal ou veterinário inexistente", () => {
      const resUsuario = sistema.agendarAtendimento(
        "inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const resAnimal = sistema.agendarAtendimento(
        "tutor1",
        "inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const resVet = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "inexistente",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resUsuario.ok).toBe(false);
      expect(resAnimal.ok).toBe(false);
      expect(resVet.ok).toBe(false);
    });
  });

  describe("HU-02 — Realizar agendamento pela recepção", () => {
    test("recepção pode agendar atendimento para qualquer animal cadastrado", () => {
      const resRex = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const resThor = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "DERM",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resRex.ok).toBe(true);
      expect(resThor.ok).toBe(true);
    });
  });

  describe("HU-03 — Aplicar duração automática por tipo de atendimento", () => {
    test("consulta tem duração automática de 30 minutos", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-02 09:30"));
      }
    });

    test("vacina tem duração automática de 15 minutos", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-02 09:15"));
      }
    });

    test("retorno tem duração automática de 20 minutos", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 09:00"),
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-02 09:20"));
      }
    });
  });

  describe("HU-04 — Validar regras de especialidade e escala dos veterinários", () => {
    test("vacina pode ser agendada com clínico geral, mas não com dermatologista ou ortopedista", () => {
      const resClinico = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 10:00"),
      );
      const resOrto = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "ORTO",
        "VACINA",
        d("2027-03-02 11:00"),
      );

      expect(resClinico.ok).toBe(true);
      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });

    test("no sábado, apenas clínicos gerais atendem; especialistas são bloqueados", () => {
      // 2027-03-06 é sábado
      const resClinico = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      const resOrto = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "ORTO",
        "RETORNO",
        d("2027-03-06 10:00"),
      );

      expect(resClinico.ok).toBe(true);
      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });
  });

  describe("HU-05 — Validar horário de funcionamento e intervalo de almoço", () => {
    test("segunda a sexta: aceita horários válidos no limite dos turnos (08:00, término às 12:00, 13:00 e término às 18:00)", () => {
      const resInicioManha = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );
      const resFimManha = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:30"), // termina 12:00
      );
      const resInicioTarde = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-02 13:00"),
      );
      const resFimTarde = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-02 17:30"), // termina 18:00
      );

      expect(resInicioManha.ok).toBe(true);
      expect(resFimManha.ok).toBe(true);
      expect(resInicioTarde.ok).toBe(true);
      expect(resFimTarde.ok).toBe(true);
    });

    test("segunda a sexta: bloqueia início antes das 08:00, durante o almoço, invadindo o almoço ou passando das 18:00", () => {
      const antesAbertura = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 07:45"),
      );
      const invadeAlmoco = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:45"), // termina 12:15
      );
      const noAlmoco = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 12:00"),
      );
      const fimAlmoco = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 12:50"), // termina 13:05
      );
      const passaFechamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 17:45"), // termina 18:05
      );

      expect(antesAbertura.ok).toBe(false);
      expect(invadeAlmoco.ok).toBe(false);
      expect(noAlmoco.ok).toBe(false);
      expect(fimAlmoco.ok).toBe(false);
      expect(passaFechamento.ok).toBe(false);
    });

    test("sábado: funciona das 08:00 às 12:00 e bloqueia fora desse intervalo", () => {
      // 2027-03-06 é sábado
      const validoLimite = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"), // termina 12:00
      );
      const antesAbertura = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-06 07:45"),
      );
      const invadeMeioDia = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:45"), // termina 12:15
      );
      const tardeSabado = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-06 14:00"),
      );

      expect(validoLimite.ok).toBe(true);
      expect(antesAbertura.ok).toBe(false);
      expect(invadeMeioDia.ok).toBe(false);
      expect(tardeSabado.ok).toBe(false);
    });

    test("domingo: bloqueia qualquer agendamento", () => {
      // 2027-03-07 é domingo
      const resTutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );
      const resRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 10:00"),
      );

      expect(resTutor.ok).toBe(false);
      expect(resRecepcao.ok).toBe(false);
    });
  });

  describe("HU-06 — Validar prazos mínimo e máximo de antecedência", () => {
    test("tutor precisa de no mínimo 2 horas de antecedência", () => {
      // agora = 2027-03-01 08:00
      const menosDe2h = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );
      const exatamente2h = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      expect(menosDe2h.ok).toBe(false);
      expect(exatamente2h.ok).toBe(true);
    });

    test("recepção pode agendar com menos de 2 horas de antecedência (encaixe imediato), mas não no passado", () => {
      // agora = 2027-03-01 08:00
      const imediato = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:30"),
      );
      const passado = sistema.agendarAtendimento(
        "recepcao",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-01 07:59"),
      );

      expect(imediato.ok).toBe(true);
      expect(passado.ok).toBe(false);
    });

    test("bloqueia agendamentos com mais de 60 dias de antecedência para tutor e recepção", () => {
      // agora = 2027-03-01 08:00 -> +60 dias = 2027-04-30 08:00 (sexta-feira)
      const dentro60Dias = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:00"),
      );
      const alem60DiasTutor = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-04-30 09:00"),
      );
      const alem60DiasRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-05-03 09:00"),
      );

      expect(dentro60Dias.ok).toBe(true);
      expect(alem60DiasTutor.ok).toBe(false);
      expect(alem60DiasRecepcao.ok).toBe(false);
    });
  });

  describe("HU-07 — Impedir conflito de horário para veterinário e para animal", () => {
    test("bloqueia sobreposição parcial ou total para o mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"), // 09:30 às 10:00
      );
      const conflitoMeio = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:45"), // 09:45 às 10:15
      );
      const conflitoAntes = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:15"), // 09:15 às 09:45
      );

      expect(primeiro.ok).toBe(true);
      expect(conflitoMeio.ok).toBe(false);
      expect(conflitoAntes.ok).toBe(false);
    });

    test("permite agendamento imediatamente adjacente para o mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"), // 09:30 às 10:00
      );
      const segundo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // 10:00 às 10:30
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("bloqueia agendamento simultâneo para o mesmo animal mesmo com veterinário diferente", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"), // 09:00 às 09:30
      );
      const conflitoAnimal = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 09:15"), // 09:15 às 09:45
      );

      expect(primeiro.ok).toBe(true);
      expect(conflitoAnimal.ok).toBe(false);
    });
  });

  describe("HU-08 — Limitar agendamentos futuros ativos por animal", () => {
    test("bloqueia o 3º agendamento futuro ativo para o mesmo animal, independente de quem marca", () => {
      const ag1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const ag2 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      const ag3 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(ag1.ok).toBe(true);
      expect(ag2.ok).toBe(true);
      expect(ag3.ok).toBe(false);
    });

    test("permite novo agendamento quando um dos dois anteriores é cancelado ou já ocorreu", () => {
      const ag1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const ag2 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );
      expect(ag1.ok && ag2.ok).toBe(true);

      if (ag1.ok) {
        const cancelamento = sistema.cancelarAtendimento("tutor1", ag1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const ag3AposCancelar = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );
      expect(ag3AposCancelar.ok).toBe(true);

      // Avança o tempo para depois do atendimento do dia 04/03 (ag2 já passou)
      agora = d("2027-03-04 10:00");

      const ag4AposPassar = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-08 09:00"),
      );
      expect(ag4AposPassar.ok).toBe(true);
    });
  });

  describe("HU-09 — Cancelar agendamento pelo site (Tutor)", () => {
    test("tutor cancela agendamento do próprio animal com 24h ou mais de antecedência, libera horário e não dispara notificação", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"), // exatamente 24h a partir de 2027-03-01 08:00
      );
      expect(ag.ok).toBe(true);
      notificador.notificar.mockClear();

      if (ag.ok) {
        const resCancel = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(resCancel.ok).toBe(true);
        if (resCancel.ok) {
          expect(resCancel.valor.status).toBe("CANCELADO");
        }
      }

      expect(notificador.notificar).not.toHaveBeenCalled();

      // Horário liberado para outro agendamento
      const novoAg = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );
      expect(novoAg.ok).toBe(true);
    });

    test("tutor não pode cancelar com menos de 24 horas de antecedência", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(ag.ok).toBe(true);

      // Avança para faltar 23h59min
      agora = d("2027-03-01 09:01");

      if (ag.ok) {
        const resCancel = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(resCancel.ok).toBe(false);
      }
    });

    test("tutor não pode cancelar agendamento de animal pertencente a outro tutor", () => {
      const ag = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      expect(ag.ok).toBe(true);

      if (ag.ok) {
        const resCancel = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(resCancel.ok).toBe(false);
      }
    });
  });

  describe("HU-10 — Cancelar agendamento pela recepção e notificar tutor", () => {
    test("recepção cancela agendamento mesmo com menos de 24h de antecedência, libera horário e notifica tutor por e-mail", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 14:00"), // 6h de antecedência
      );
      expect(ag.ok).toBe(true);
      notificador.notificar.mockClear();

      if (ag.ok) {
        const resCancel = sistema.cancelarAtendimento("recepcao", ag.valor.id);
        expect(resCancel.ok).toBe(true);
        if (resCancel.ok) {
          expect(resCancel.valor.status).toBe("CANCELADO");
        }
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("carla@email.com");

      // Horário liberado
      const novoAg = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-01 14:00"),
      );
      expect(novoAg.ok).toBe(true);
    });

    test("falha ao tentar cancelar atendimento inexistente ou já cancelado", () => {
      const resInexistente = sistema.cancelarAtendimento("recepcao", "id-inexistente");
      expect(resInexistente.ok).toBe(false);

      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(ag.ok).toBe(true);

      if (ag.ok) {
        expect(sistema.cancelarAtendimento("recepcao", ag.valor.id).ok).toBe(true);
        expect(sistema.cancelarAtendimento("recepcao", ag.valor.id).ok).toBe(false);
      }
    });
  });

  describe("HU-11 — Consultar agenda diária do veterinário", () => {
    test("lista apenas atendimentos ativos do veterinário na data informada, ordenados cronologicamente", () => {
      const agTarde = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 15:00"),
      );
      const agManha = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-03 08:30"),
      );
      const agCancelado = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "RETORNO",
        d("2027-03-03 10:00"),
      );
      const agOutroVet = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      const agOutroDia = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(
        agTarde.ok && agManha.ok && agCancelado.ok && agOutroVet.ok && agOutroDia.ok,
      ).toBe(true);

      if (agCancelado.ok) {
        expect(sistema.cancelarAtendimento("tutor1", agCancelado.valor.id).ok).toBe(true);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio).toEqual(d("2027-03-03 08:30"));
      expect(agenda[1].inicio).toEqual(d("2027-03-03 15:00"));
      expect(agenda.every((item) => item.status === "AGENDADO")).toBe(true);
    });
  });
});

```
