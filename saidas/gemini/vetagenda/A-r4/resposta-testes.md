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
  describe("HU-01: Agendamento online pelo tutor e cálculo automático de duração", () => {
    test("permite que tutor agende CONSULTA (30 min) para seu próprio animal", () => {
      const inicio = d("2027-03-01 10:00");
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", inicio);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.animalId).toBe("rex");
        expect(res.valor.veterinarioId).toBe("CG1");
        expect(res.valor.tipo).toBe("CONSULTA");
        expect(res.valor.inicio).toEqual(inicio);
        expect(res.valor.fim).toEqual(d("2027-03-01 10:30"));
        expect(res.valor.status).toBe("AGENDADO");
      }
    });

    test("calcula duração automática de 15 minutos para VACINA", () => {
      const inicio = d("2027-03-01 10:00");
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", inicio);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-01 10:15"));
      }
    });

    test("calcula duração automática de 20 minutos para RETORNO", () => {
      const inicio = d("2027-03-01 10:00");
      const res = sistema.agendarAtendimento("tutor1", "mimi", "DERM", "RETORNO", inicio);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-01 10:20"));
      }
    });

    test("bloqueia tutor que tenta agendar para animal vinculado a outro tutor", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-02: Agendamento pela recepção", () => {
    test("permite que recepção agende para animal de qualquer tutor sem antecedência mínima", () => {
      agora = d("2027-03-01 09:50");
      const res = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "ORTO",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.animalId).toBe("thor");
        expect(res.valor.status).toBe("AGENDADO");
      }
    });
  });

  describe("HU-03: Restrição de especialidade e escala dos veterinários", () => {
    test("bloqueia VACINA com veterinário especialista (dermatologista e ortopedista)", () => {
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-01 10:00"),
      );
      const resOrto = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-01 10:30"),
      );

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });

    test("permite VACINA com clínico geral", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-01 10:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("permite agendamento aos sábados com clínico geral", () => {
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

    test("bloqueia agendamento aos sábados com dermatologista ou ortopedista", () => {
      // 2027-03-06 é sábado
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      const resOrto = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "ORTO",
        "CONSULTA",
        d("2027-03-06 10:00"),
      );

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });
  });

  describe("HU-04: Validação de horário de funcionamento e duração integral", () => {
    test("bloqueia agendamento antes das 08h00 em dia útil", () => {
      agora = d("2027-03-01 05:00");
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 07:30"),
      );

      expect(res.ok).toBe(false);
    });

    test("bloqueia agendamento que inicia no intervalo de almoço (entre 12h00 e 13h00)", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-01 12:00"),
      );

      expect(res.ok).toBe(false);
    });

    test("bloqueia agendamento cujo término ultrapassa 12h00 (horário de almoço)", () => {
      // 11h45 + 30 min = 12h15
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 11:45"),
      );

      expect(res.ok).toBe(false);
    });

    test("permite agendamento que termina exatamente às 12h00", () => {
      // 11h30 + 30 min = 12h00
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 11:30"),
      );

      expect(res.ok).toBe(true);
    });

    test("permite agendamento que inicia exatamente às 13h00", () => {
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 13:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("bloqueia agendamento cujo término ultrapassa 18h00 em dia útil", () => {
      // 17h45 + 30 min = 18h15
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 17:45"),
      );

      expect(res.ok).toBe(false);
    });

    test("permite agendamento que termina exatamente às 18h00 em dia útil", () => {
      // 17h30 + 30 min = 18h00
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 17:30"),
      );

      expect(res.ok).toBe(true);
    });

    test("bloqueia agendamento no sábado antes das 08h00 ou que ultrapasse 12h00", () => {
      // 2027-03-06 é sábado
      const antesDas8 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 07:30"),
      );
      const passaDas12 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );
      const apos12 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 13:00"),
      );

      expect(antesDas8.ok).toBe(false);
      expect(passaDas12.ok).toBe(false);
      expect(apos12.ok).toBe(false);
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
  });

  describe("HU-05: Validação de janelas de antecedência e prazo máximo", () => {
    test("bloqueia tutor que tenta agendar com menos de 2 horas de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );

      expect(res.ok).toBe(false);
    });

    test("permite tutor agendar com exatamente 2 horas de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      expect(res.ok).toBe(true);
    });

    test("bloqueia agendamento que ultrapassa 60 dias a partir de agora (tutor e recepção)", () => {
      agora = d("2027-03-01 08:00");
      // 60 dias após 2027-03-01 é 2027-04-30; 2027-05-03 (segunda) é 63 dias depois
      const resTutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-05-03 10:00"),
      );
      const resRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-05-03 10:30"),
      );

      expect(resTutor.ok).toBe(false);
      expect(resRecepcao.ok).toBe(false);
    });

    test("permite agendamento dentro do limite de 60 dias", () => {
      agora = d("2027-03-01 08:00");
      // 2027-04-29 (quinta-feira) está a 59 dias
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-29 10:00"),
      );

      expect(res.ok).toBe(true);
    });
  });

  describe("HU-06: Prevenção de conflitos de agenda do veterinário e do animal", () => {
    test("bloqueia sobreposição parcial ou total na agenda do mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"), // 10:00 às 10:30
      );
      expect(primeiro.ok).toBe(true);

      const sobrepostoDepois = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:15"),
      );
      const sobrepostoAntes = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:45"), // 09:45 às 10:15
      );

      expect(sobrepostoDepois.ok).toBe(false);
      expect(sobrepostoAntes.ok).toBe(false);
    });

    test("permite agendamento para o mesmo veterinário começando exatamente quando o anterior termina", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"), // termina às 10:30
      );
      const segundo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:30"),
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
        d("2027-03-01 10:00"), // 10:00 às 10:30
      );
      const simultaneoOutroVet = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "RETORNO",
        d("2027-03-01 10:10"),
      );

      expect(primeiro.ok).toBe(true);
      expect(simultaneoOutroVet.ok).toBe(false);
    });
  });

  describe("HU-07: Limite de agendamentos futuros por animal", () => {
    test("bloqueia o terceiro agendamento futuro ativo para o mesmo animal", () => {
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
        "RETORNO",
        d("2027-03-03 09:00"),
      );
      const ag3Tutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-04 09:00"),
      );
      const ag3Recepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-04 09:00"),
      );

      expect(ag1.ok).toBe(true);
      expect(ag2.ok).toBe(true);
      expect(ag3Tutor.ok).toBe(false);
      expect(ag3Recepcao.ok).toBe(false);
    });

    test("permite novo agendamento futuro após um dos anteriores ser cancelado ou já ter iniciado", () => {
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
        "RETORNO",
        d("2027-03-03 09:00"),
      );
      expect(ag1.ok).toBe(true);
      expect(ag2.ok).toBe(true);

      if (ag1.ok) {
        const cancelamento = sistema.cancelarAtendimento("tutor1", ag1.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const ag3 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-04 09:00"),
      );
      expect(ag3.ok).toBe(true);

      // Avança o relógio para depois do início de ag2 (2027-03-03 09:00)
      agora = d("2027-03-03 09:05");
      const ag4 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );
      expect(ag4.ok).toBe(true);
    });
  });

  describe("HU-08: Cancelamento de agendamento pelo tutor", () => {
    test("permite que tutor cancele com 24 horas ou mais de antecedência sem enviar e-mail", () => {
      agora = d("2027-03-01 08:00");
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );
      expect(ag.ok).toBe(true);

      if (ag.ok) {
        const res = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(res.ok).toBe(true);
        if (res.ok) {
          expect(res.valor.status).toBe("CANCELADO");
        }
        expect(notificador.notificar).not.toHaveBeenCalled();

        // Horário deve estar liberado para novo agendamento
        const novoNoMesmoHorario = sistema.agendarAtendimento(
          "tutor2",
          "thor",
          "CG1",
          "CONSULTA",
          d("2027-03-02 08:00"),
        );
        expect(novoNoMesmoHorario.ok).toBe(true);
      }
    });

    test("bloqueia tutor que tenta cancelar com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(ag.ok).toBe(true);

      // Avança para 23h59 antes do atendimento
      agora = d("2027-03-01 10:01");
      if (ag.ok) {
        const res = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(res.ok).toBe(false);
      }
    });

    test("bloqueia tutor que tenta cancelar agendamento de animal de outro tutor", () => {
      const ag = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(ag.ok).toBe(true);

      if (ag.ok) {
        const res = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(res.ok).toBe(false);
      }
    });
  });

  describe("HU-09: Cancelamento de agendamento pela recepção com notificação", () => {
    test("permite que recepção cancele mesmo com menos de 24h, libera horário e envia e-mail ao tutor", () => {
      agora = d("2027-03-01 08:00");
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 11:00"),
      );
      expect(ag.ok).toBe(true);

      agora = d("2027-03-01 10:30"); // apenas 30 min antes
      if (ag.ok) {
        const res = sistema.cancelarAtendimento("recepcao", ag.valor.id);
        expect(res.ok).toBe(true);
        if (res.ok) {
          expect(res.valor.status).toBe("CANCELADO");
        }
        expect(notificador.notificar).toHaveBeenCalledTimes(1);
        expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));

        // Horário liberado
        const novo = sistema.agendarAtendimento(
          "recepcao",
          "thor",
          "CG1",
          "CONSULTA",
          d("2027-03-01 11:00"),
        );
        expect(novo.ok).toBe(true);
      }
    });
  });

  describe("HU-10: Visualização da agenda diária do veterinário", () => {
    test("lista apenas atendimentos ativos do veterinário na data, ordenados cronologicamente", () => {
      const agTarde = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 15:00"),
      );
      const agManha = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );
      const agCancelado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "RETORNO",
        d("2027-03-02 11:00"),
      );
      const agOutroVet = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const agOutroDia = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(agTarde.ok).toBe(true);
      expect(agManha.ok).toBe(true);
      expect(agCancelado.ok).toBe(true);
      expect(agOutroVet.ok).toBe(true);
      expect(agOutroDia.ok).toBe(true);

      if (agCancelado.ok) {
        const canc = sistema.cancelarAtendimento("tutor2", agCancelado.valor.id);
        expect(canc.ok).toBe(true);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio).toEqual(d("2027-03-02 09:00"));
      expect(agenda[1].inicio).toEqual(d("2027-03-02 15:00"));
      expect(agenda.every((item) => item.status === "AGENDADO")).toBe(true);
    });
  });

  describe("RNF-01: Disponibilidade contínua (24/7)", () => {
    test("permite que tutor realize agendamento durante a madrugada para horário válido", () => {
      agora = d("2027-03-01 02:30");
      const res = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:00"),
      );

      expect(res.ok).toBe(true);
    });
  });
});

```
