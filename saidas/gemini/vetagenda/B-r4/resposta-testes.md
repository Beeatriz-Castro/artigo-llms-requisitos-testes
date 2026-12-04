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
  describe("HU-01: Agendamento por tutor e recepção", () => {
    test("tutor agenda atendimento para o próprio animal", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(res.ok).toBe(true);
    });

    test("tutor não pode agendar atendimento para animal de outro tutor", () => {
      const res = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(res.ok).toBe(false);
    });

    test("recepção agenda atendimento para animal de qualquer tutor", () => {
      const res = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa agendamento quando usuário, animal ou veterinário é inexistente", () => {
      const resUsuario = sistema.agendarAtendimento("inexistente", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const resAnimal = sistema.agendarAtendimento("tutor1", "inexistente", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const resVet = sistema.agendarAtendimento("tutor1", "rex", "inexistente", "CONSULTA", d("2027-03-02 10:00"));

      expect(resUsuario.ok).toBe(false);
      expect(resAnimal.ok).toBe(false);
      expect(resVet.ok).toBe(false);
    });
  });

  describe("HU-02: Duração automática por tipo de atendimento", () => {
    test("consulta tem duração de 30 minutos", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-02 10:30"));
        expect(res.valor.status).toBe("AGENDADO");
      }
    });

    test("vacina tem duração de 15 minutos", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-02 10:15"));
      }
    });

    test("retorno tem duração de 20 minutos", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 10:00"));
      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.valor.fim).toEqual(d("2027-03-02 10:20"));
      }
    });
  });

  describe("HU-03: Restrições de especialistas", () => {
    test("recusa vacina com veterinário especialista (dermatologia e ortopedia)", () => {
      const resDerm = sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-02 10:00"));
      const resOrto = sistema.agendarAtendimento("tutor1", "mimi", "ORTO", "VACINA", d("2027-03-02 10:00"));

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });

    test("aceita vacina com clínico geral", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa atendimento com especialista aos sábados", () => {
      // 2027-03-06 é sábado
      const resDerm = sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00"));
      const resOrto = sistema.agendarAtendimento("tutor1", "mimi", "ORTO", "RETORNO", d("2027-03-06 10:00"));

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });

    test("aceita atendimento com clínico geral aos sábados", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));
      expect(res.ok).toBe(true);
    });

    test("aceita consulta e retorno com especialista de segunda a sexta", () => {
      const resConsulta = sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-02 10:00"));
      const resRetorno = sistema.agendarAtendimento("tutor1", "mimi", "ORTO", "RETORNO", d("2027-03-02 11:00"));

      expect(resConsulta.ok).toBe(true);
      expect(resRetorno.ok).toBe(true);
    });
  });

  describe("HU-04: Antecedência mínima e limite máximo de 60 dias", () => {
    test("tutor pode agendar com exatamente 2 horas de antecedência", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(res.ok).toBe(true);
    });

    test("tutor não pode agendar com menos de 2 horas de antecedência", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59"));
      expect(res.ok).toBe(false);
    });

    test("recepção pode agendar com menos de 2 horas de antecedência (ex.: 10 minutos)", () => {
      const res = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10"));
      expect(res.ok).toBe(true);
    });

    test("recepção pode agendar para o momento atual exato", () => {
      const res = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
      expect(res.ok).toBe(true);
    });

    test("recepção não pode agendar para horário no passado", () => {
      const res = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 07:59"));
      expect(res.ok).toBe(false);
    });

    test("aceita agendamento com exatamente 60 dias de antecedência", () => {
      // 2027-03-01 + 60 dias = 2027-04-30 (sexta-feira)
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa agendamento para mais de 60 dias à frente para tutor e recepção", () => {
      const resTutor = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));
      const resRecepcao = sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-05-03 10:00"));

      expect(resTutor.ok).toBe(false);
      expect(resRecepcao.ok).toBe(false);
    });
  });

  describe("HU-05: Horário de funcionamento e pausa do almoço", () => {
    test("aceita consulta às 8h em dia útil", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa atendimento antes das 8h em dia útil", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 07:45"));
      expect(res.ok).toBe(false);
    });

    test("aceita consulta às 11h30 que termina exatamente às 12h", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30"));
      expect(res.ok).toBe(true);
    });

    test("recusa consulta às 11h45 que invade o horário de almoço", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45"));
      expect(res.ok).toBe(false);
    });

    test("recusa atendimento que começa durante a pausa do almoço (12h às 13h)", () => {
      const res1200 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 12:00"));
      const res1230 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 12:30"));

      expect(res1200.ok).toBe(false);
      expect(res1230.ok).toBe(false);
    });

    test("aceita consulta às 13h em dia útil", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00"));
      expect(res.ok).toBe(true);
    });

    test("aceita consulta às 17h30 que termina exatamente às 18h", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30"));
      expect(res.ok).toBe(true);
    });

    test("recusa consulta às 17h45 que terminaria às 18h15", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45"));
      expect(res.ok).toBe(false);
    });

    test("aceita vacina às 17h45 que termina exatamente às 18h", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 17:45"));
      expect(res.ok).toBe(true);
    });

    test("recusa atendimento que começa depois das 18h", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 18:00"));
      expect(res.ok).toBe(false);
    });

    test("aceita consulta no sábado às 11h30 com clínico geral (termina às 12h)", () => {
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30"));
      expect(res.ok).toBe(true);
    });

    test("recusa consulta no sábado às 11h45 ou atendimento à tarde", () => {
      const res1145 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45"));
      const res1300 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-06 13:00"));

      expect(res1145.ok).toBe(false);
      expect(res1300.ok).toBe(false);
    });

    test("recusa atendimento aos domingos em qualquer horário", () => {
      // 2027-03-07 é domingo
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 10:00"));
      expect(res.ok).toBe(false);
    });
  });

  describe("HU-06: Conflito de horários de veterinário e animal", () => {
    test("recusa sobreposição parcial no meio da consulta do veterinário (10h15)", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const res = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 10:15"));
      expect(res.ok).toBe(false);
    });

    test("recusa sobreposição parcial antes da consulta do veterinário (9h45 às 10h15)", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const res = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:45"));
      expect(res.ok).toBe(false);
    });

    test("aceita agendamento exatamente quando o anterior do veterinário termina (10h30)", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const res = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 10:30"));
      expect(res.ok).toBe(true);
    });

    test("aceita vacina das 9h45 às 10h antes de consulta às 10h", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const res = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "VACINA", d("2027-03-02 09:45"));
      expect(res.ok).toBe(true);
    });

    test("aceita outro animal com outro veterinário no mesmo horário", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const res = sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-02 10:00"));
      expect(res.ok).toBe(true);
    });

    test("recusa agendamento do mesmo animal com outro veterinário em horário conflitante", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15"));
      expect(res.ok).toBe(false);
    });

    test("aceita agendamento do mesmo animal com outro veterinário logo após o término (10h30)", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:30"));
      expect(res.ok).toBe(true);
    });

    test("libera o horário quando o atendimento anterior é cancelado", () => {
      const primeiro = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(primeiro.ok).toBe(true);
      if (primeiro.ok) {
        sistema.cancelarAtendimento("tutor1", primeiro.valor.id);
      }

      const segundo = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(segundo.ok).toBe(true);
    });
  });

  describe("HU-07: Limite de dois atendimentos futuros por animal", () => {
    test("recusa terceiro atendimento futuro para o mesmo animal pedido pelo tutor", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 10:00")).ok).toBe(true);

      const terceiro = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-04 10:00"));
      expect(terceiro.ok).toBe(false);
    });

    test("recusa terceiro atendimento futuro para o mesmo animal pedido pela recepção", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-03 10:00")).ok).toBe(true);

      const terceiro = sistema.agendarAtendimento("recepcao", "rex", "CG1", "RETORNO", d("2027-03-04 10:00"));
      expect(terceiro.ok).toBe(false);
    });

    test("permite agendar para outro animal do mesmo tutor quando o primeiro já tem dois", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 10:00")).ok).toBe(true);

      const outroAnimal = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(outroAnimal.ok).toBe(true);
    });

    test("permite novo agendamento após cancelar um dos dois atendimentos futuros", () => {
      const primeiro = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(primeiro.ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 10:00")).ok).toBe(true);

      if (primeiro.ok) {
        expect(sistema.cancelarAtendimento("tutor1", primeiro.valor.id).ok).toBe(true);
      }

      const novo = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-04 10:00"));
      expect(novo.ok).toBe(true);
    });

    test("permite novo agendamento quando um dos dois atendimentos já começou", () => {
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
      expect(sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-03 10:00")).ok).toBe(true);

      agora = d("2027-03-02 10:00");

      const novo = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-04 10:00"));
      expect(novo.ok).toBe(true);
    });
  });

  describe("HU-08: Cancelamento de atendimentos", () => {
    test("tutor cancela atendimento com exatamente 24 horas de antecedência", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);

      agora = d("2027-03-01 10:00");
      if (ag.ok) {
        const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(canc.ok).toBe(true);
        if (canc.ok) {
          expect(canc.valor.status).toBe("CANCELADO");
        }
      }
    });

    test("tutor não pode cancelar com menos de 24 horas de antecedência", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);

      agora = d("2027-03-01 10:01");
      if (ag.ok) {
        const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("tutor não pode cancelar atendimento de animal de outro tutor", () => {
      const ag = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(ag.ok).toBe(true);

      if (ag.ok) {
        const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(canc.ok).toBe(false);
      }
    });

    test("tutor pode cancelar atendimento agendado pela recepção com mais de 24 horas", () => {
      const ag = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(ag.ok).toBe(true);

      if (ag.ok) {
        const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(canc.ok).toBe(true);
      }
    });

    test("recepção pode cancelar atendimento com menos de 24 horas de antecedência", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);

      agora = d("2027-03-02 09:30");
      if (ag.ok) {
        const canc = sistema.cancelarAtendimento("recepcao", ag.valor.id);
        expect(canc.ok).toBe(true);
      }
    });

    test("recusa cancelar atendimento inexistente ou já cancelado", () => {
      expect(sistema.cancelarAtendimento("recepcao", "inexistente").ok).toBe(false);

      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(ag.ok).toBe(true);
      if (ag.ok) {
        expect(sistema.cancelarAtendimento("tutor1", ag.valor.id).ok).toBe(true);
        expect(sistema.cancelarAtendimento("recepcao", ag.valor.id).ok).toBe(false);
      }
    });
  });

  describe("HU-09: Notificação por e-mail ao cancelar", () => {
    test("envia e-mail ao tutor do animal quando a recepção cancela o atendimento", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(ag.ok).toBe(true);

      if (ag.ok) {
        const canc = sistema.cancelarAtendimento("recepcao", ag.valor.id);
        expect(canc.ok).toBe(true);
        expect(notificador.notificar).toHaveBeenCalledTimes(1);
        expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
      }
    });

    test("não envia notificação quando o próprio tutor cancela o atendimento", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(ag.ok).toBe(true);

      if (ag.ok) {
        const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(canc.ok).toBe(true);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });

    test("não envia notificação quando o pedido de cancelamento é recusado", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);

      agora = d("2027-03-01 11:00");
      if (ag.ok) {
        const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(canc.ok).toBe(false);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });
  });

  describe("HU-10: Consulta da agenda diária do veterinário", () => {
    test("lista atendimentos do dia em ordem cronológica de início", () => {
      const a1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 15:00"));
      const a2 = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "VACINA", d("2027-03-03 08:30"));
      const a3 = sistema.agendarAtendimento("tutor2", "thor", "CG1", "RETORNO", d("2027-03-03 11:00"));

      expect(a1.ok && a2.ok && a3.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda).toHaveLength(3);
      expect(agenda.map((a) => a.inicio)).toEqual([
        d("2027-03-03 08:30"),
        d("2027-03-03 11:00"),
        d("2027-03-03 15:00"),
      ]);
    });

    test("não inclui atendimentos cancelados na agenda", () => {
      const a1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      const a2 = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "VACINA", d("2027-03-03 10:00"));

      expect(a1.ok && a2.ok).toBe(true);
      if (a1.ok) {
        sistema.cancelarAtendimento("tutor1", a1.valor.id);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 12:00"));
      expect(agenda).toHaveLength(1);
      if (a2.ok) {
        expect(agenda[0].id).toBe(a2.valor.id);
      }
    });

    test("filtra apenas atendimentos do veterinário e da data solicitada", () => {
      const mesmoVetMesmoDia = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      const outroVetMesmoDia = sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-03 09:00"));
      const mesmoVetOutroDia = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00"));

      expect(mesmoVetMesmoDia.ok && outroVetMesmoDia.ok && mesmoVetOutroDia.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(agenda).toHaveLength(1);
      if (mesmoVetMesmoDia.ok) {
        expect(agenda[0].id).toBe(mesmoVetMesmoDia.valor.id);
      }
    });
  });

  describe("RNF-01: Disponibilidade do sistema 24h", () => {
    test("tutor consegue realizar agendamento de madrugada para horário comercial válido", () => {
      agora = d("2027-03-02 02:30");
      const res = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      expect(res.ok).toBe(true);
    });
  });
});

```
