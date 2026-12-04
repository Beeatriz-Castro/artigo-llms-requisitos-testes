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
  describe("HU-01 — Agendamento de atendimento pelo tutor via site", () => {
    test("agenda consulta para o próprio animal com duração de 30 minutos", () => {
      const inicio = d("2027-03-02 09:00");
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", inicio);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.animalId).toBe("rex");
        expect(res.valor.veterinarioId).toBe("CG1");
        expect(res.valor.tipo).toBe("CONSULTA");
        expect(res.valor.status).toBe("AGENDADO");
        expect(res.valor.inicio).toEqual(d("2027-03-02 09:00"));
        expect(res.valor.fim).toEqual(d("2027-03-02 09:30"));
      }
    });

    test("agenda vacina para o próprio animal com clínico geral e duração de 15 minutos", () => {
      const inicio = d("2027-03-02 10:00");
      const res = sistema.agendarAtendimento("tutor1", "mimi", "CG2", "VACINA", inicio);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-02 10:15"));
      }
    });

    test("agenda retorno para o próprio animal com especialista e duração de 20 minutos", () => {
      const inicio = d("2027-03-02 14:00");
      const res = sistema.agendarAtendimento("tutor1", "rex", "DERM", "RETORNO", inicio);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-02 14:20"));
      }
    });

    test("impede que tutor agende atendimento para animal de outro tutor", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(res.ok).toBe(false);
    });

    test("impede agendamento de vacina com dermatologista ou ortopedista", () => {
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 09:00"),
      );
      const resOrto = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "ORTO",
        "VACINA",
        d("2027-03-02 10:00"),
      );

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });

    test("impede agendamento no sábado com dermatologista ou ortopedista", () => {
      // 2027-03-06 é sábado
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      const resOrto = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "ORTO",
        "RETORNO",
        d("2027-03-06 10:00"),
      );

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });

    test("permite agendamento no sábado com clínico geral", () => {
      // 2027-03-06 é sábado
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("falha ao informar usuário, animal ou veterinário inexistente", () => {
      expect(
        sistema.agendarAtendimento("inexistente", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"))
          .ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("tutor1", "inexistente", "CG1", "CONSULTA", d("2027-03-02 09:00"))
          .ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "inexistente", "CONSULTA", d("2027-03-02 09:00"))
          .ok,
      ).toBe(false);
    });
  });

  describe("HU-02 — Agendamento de atendimento pela recepção", () => {
    test("permite que recepção agende para qualquer animal mesmo com menos de 2 horas de antecedência", () => {
      // agora = 2027-03-01 08:00; início em 30 minutos
      const res = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "ORTO",
        "CONSULTA",
        d("2027-03-01 08:30"),
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-01 09:00"));
      }
    });

    test("aplica durações padrão e respeita restrições de especialidade e sábado também para a recepção", () => {
      const vacinaEspecialista = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 09:00"),
      );
      const sabadoEspecialista = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      const retornoValido = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "RETORNO",
        d("2027-03-02 10:00"),
      );

      expect(vacinaEspecialista.ok).toBe(false);
      expect(sabadoEspecialista.ok).toBe(false);
      expect(retornoValido.ok).toBe(true);
      if (retornoValido.ok) {
        expect(retornoValido.valor.fim).toEqual(d("2027-03-02 10:20"));
      }
    });
  });

  describe("HU-03 — Validação de horário de funcionamento e janelas de agendamento", () => {
    test("permite atendimentos nos limites exatos dos turnos de segunda a sexta (08:00-12:00 e 13:00-18:00)", () => {
      const antesAlmoco = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:30"), // termina 12:00
      );
      const inicioTarde = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 13:00"), // começa 13:00
      );
      const fimTarde = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-02 17:30"), // termina 18:00
      );

      expect(antesAlmoco.ok).toBe(true);
      expect(inicioTarde.ok).toBe(true);
      expect(fimTarde.ok).toBe(true);
    });

    test("bloqueia agendamento de segunda a sexta antes das 08:00, no almoço (12:00-13:00) ou que ultrapasse 18:00", () => {
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:30")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 12:00")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 12:45")).ok,
      ).toBe(false);
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")).ok,
      ).toBe(false);
    });

    test("valida horário de sábado (08:00 às 12:00) e bloqueia se ultrapassar 12:00", () => {
      // 2027-03-06 é sábado
      const limiteSabado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );
      const ultrapassaSabado = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-06 11:40"),
      );
      const tardeSabado = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "VACINA",
        d("2027-03-06 13:00"),
      );

      expect(limiteSabado.ok).toBe(true);
      expect(ultrapassaSabado.ok).toBe(false);
      expect(tardeSabado.ok).toBe(false);
    });

    test("bloqueia qualquer agendamento aos domingos", () => {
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

    test("exige antecedência mínima de 2 horas para agendamentos feitos pelo tutor", () => {
      // agora = 2027-03-01 08:00
      const menosDe2h = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );
      const exatas2h = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      expect(menosDe2h.ok).toBe(false);
      expect(exatas2h.ok).toBe(true);
    });

    test("bloqueia agendamentos no passado ou que ultrapassem 60 dias a partir de agora", () => {
      // agora = 2027-03-01 08:00 -> 60 dias = 2027-04-30 08:00
      const noPassado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 07:30"),
      );
      const dentroDe60Dias = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-29 10:00"),
      );
      const acimaDe60DiasTutor = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-05-03 10:00"),
      );
      const acimaDe60DiasRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-05-03 11:00"),
      );

      expect(noPassado.ok).toBe(false);
      expect(dentroDe60Dias.ok).toBe(true);
      expect(acimaDe60DiasTutor.ok).toBe(false);
      expect(acimaDe60DiasRecepcao.ok).toBe(false);
    });
  });

  describe("HU-04 — Prevenção de conflitos de agenda e limite de agendamentos futuros por animal", () => {
    test("permite agendamentos encostados sem sobreposição (ex.: 09:30-10:00 e 10:00-10:30)", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"),
      );
      const segundo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("bloqueia sobreposição parcial ou total de horário para o mesmo veterinário", () => {
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:30")).ok,
      ).toBe(true);

      // Mesmo horário exato
      expect(
        sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:30")).ok,
      ).toBe(false);
      // Começa no meio do atendimento existente
      expect(
        sistema.agendarAtendimento("tutor2", "thor", "CG1", "VACINA", d("2027-03-02 09:45")).ok,
      ).toBe(false);
      // Termina dentro do atendimento existente
      expect(
        sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:15")).ok,
      ).toBe(false);
    });

    test("bloqueia sobreposição de horário para o mesmo animal mesmo com veterinários diferentes", () => {
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok,
      ).toBe(true);

      const conflitoAnimal = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "RETORNO",
        d("2027-03-02 10:15"),
      );

      expect(conflitoAnimal.ok).toBe(false);
    });

    test("bloqueia o 3º agendamento futuro ativo para o mesmo animal", () => {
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

    test("permite novo agendamento quando um dos 2 anteriores é cancelado ou já começou/passou", () => {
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
        d("2027-03-05 09:00"),
      );
      expect(ag1.ok && ag2.ok).toBe(true);

      // Cancelando ag2 libera vaga no limite de futuros
      if (ag2.ok) {
        expect(sistema.cancelarAtendimento("tutor1", ag2.valor.id).ok).toBe(true);
      }

      const ag3 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-08 09:00"),
      );
      expect(ag3.ok).toBe(true);

      // Avança o relógio para além de ag1 (2027-03-02 09:00), deixando apenas 1 futuro ativo (ag3)
      agora = d("2027-03-02 10:00");
      const ag4 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-09 09:00"),
      );
      expect(ag4.ok).toBe(true);
    });
  });

  describe("HU-05 — Cancelamento de agendamento pelo tutor via site", () => {
    test("cancela agendamento do próprio animal com >= 24h de antecedência, libera vaga e não envia e-mail", () => {
      // agora = 2027-03-01 08:00; atendimento em 2027-03-02 08:00 (exatas 24h)
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", ag.valor.id);
      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADO");
      }
      expect(notificador.notificar).not.toHaveBeenCalled();

      // Horário deve estar liberado para outro agendamento
      const novoAg = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );
      expect(novoAg.ok).toBe(true);
    });

    test("bloqueia cancelamento pelo tutor com menos de 24 horas de antecedência", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      // Avança relógio para faltar 23h59m
      agora = d("2027-03-01 10:01");
      const cancelamento = sistema.cancelarAtendimento("tutor1", ag.valor.id);

      expect(cancelamento.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("bloqueia cancelamento pelo tutor de agendamento pertencente a outro tutor", () => {
      const ag = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", ag.valor.id);
      expect(cancelamento.ok).toBe(false);
    });
  });

  describe("HU-06 e RNF-04 — Cancelamento de agendamento pela recepção com notificação", () => {
    test("permite recepção cancelar qualquer agendamento mesmo em cima da hora, libera horário e notifica tutor por e-mail", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      // Avança para faltar apenas 15 minutos
      agora = d("2027-03-02 09:45");
      const cancelamento = sistema.cancelarAtendimento("recepcao", ag.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADO");
      }
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("carla@email.com");

      // Horário liberado imediatamente para recepção
      const reencaixe = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(reencaixe.ok).toBe(true);
    });

    test("falha ao tentar cancelar agendamento inexistente ou já cancelado", () => {
      expect(sistema.cancelarAtendimento("recepcao", "id-inexistente").ok).toBe(false);

      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      expect(sistema.cancelarAtendimento("recepcao", ag.valor.id).ok).toBe(true);
      expect(sistema.cancelarAtendimento("recepcao", ag.valor.id).ok).toBe(false);
    });
  });

  describe("HU-07 — Consulta da agenda diária do veterinário", () => {
    test("retorna apenas os atendimentos do veterinário na data em ordem cronológica crescente, omitindo cancelados", () => {
      // Agendamentos fora de ordem cronológica para CG1 em 2027-03-03
      const tarde = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 15:00"),
      );
      const manhaCedo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-03 08:30"),
      );
      const manhaMeio = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "RETORNO",
        d("2027-03-03 10:00"),
      );

      // Outro veterinário no mesmo dia
      const outroVet = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      // Mesmo veterinário em outro dia
      const outroDia = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(
        tarde.ok && manhaCedo.ok && manhaMeio.ok && outroVet.ok && outroDia.ok,
      ).toBe(true);
      if (!manhaCedo.ok || !manhaMeio.ok || !tarde.ok) return;

      // Cancela o atendimento das 10:00
      expect(sistema.cancelarAtendimento("tutor1", manhaMeio.valor.id).ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda.map((a) => a.id)).toEqual([manhaCedo.valor.id, tarde.valor.id]);
    });

    test("retorna lista vazia quando não há atendimentos ativos na data", () => {
      const agenda = sistema.listarAgenda("ORTO", d("2027-03-05 12:00"));
      expect(agenda).toEqual([]);
    });
  });
});

```
