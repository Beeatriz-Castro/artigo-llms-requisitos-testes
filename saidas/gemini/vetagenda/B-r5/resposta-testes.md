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
  describe("HU-01: Permissões e entidades no agendamento", () => {
    test("tutor agenda atendimento para seu próprio animal", () => {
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

    test("recusa agendamento quando usuário, animal ou veterinário não existe", () => {
      const usuarioInexistente = sistema.agendarAtendimento(
        "inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const animalInexistente = sistema.agendarAtendimento(
        "tutor1",
        "inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const vetInexistente = sistema.agendarAtendimento(
        "tutor1",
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
    test("consulta termina 30 minutos após o início", () => {
      const inicio = d("2027-03-02 09:00");
      const resultado = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", inicio);

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.inicio).toEqual(inicio);
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:30"));
      }
    });

    test("vacina termina 15 minutos após o início", () => {
      const inicio = d("2027-03-02 09:00");
      const resultado = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", inicio);

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.inicio).toEqual(inicio);
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:15"));
      }
    });

    test("retorno termina 20 minutos após o início", () => {
      const inicio = d("2027-03-02 09:00");
      const resultado = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", inicio);

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.inicio).toEqual(inicio);
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:20"));
      }
    });
  });

  describe("HU-03: Restrições de especialistas (vacinas e sábados)", () => {
    test("recusa vacina com especialista em dermatologia ou ortopedia", () => {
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

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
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

    test("recusa qualquer atendimento com especialista no sábado", () => {
      // 2027-03-06 é sábado
      const resConsultaDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      const resRetornoOrto = sistema.agendarAtendimento(
        "recepcao",
        "mimi",
        "ORTO",
        "RETORNO",
        d("2027-03-06 10:00"),
      );

      expect(resConsultaDerm.ok).toBe(false);
      expect(resRetornoOrto.ok).toBe(false);
    });

    test("aceita atendimento com clínico geral no sábado", () => {
      // 2027-03-06 é sábado
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita consulta e retorno com especialista de segunda a sexta", () => {
      const resConsulta = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 14:00"),
      );
      const resRetorno = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "ORTO",
        "RETORNO",
        d("2027-03-03 15:00"),
      );

      expect(resConsulta.ok).toBe(true);
      expect(resRetorno.ok).toBe(true);
    });
  });

  describe("HU-04: Antecedência mínima e limite máximo de 60 dias", () => {
    test("aceita quando faltam exatamente 2 horas para o início (pedido pelo tutor)", () => {
      // agora = 2027-03-01 08:00
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa quando faltam menos de 2 horas para o início (pedido pelo tutor)", () => {
      // agora = 2027-03-01 08:00 -> 09:59 tem 1h59 de antecedência
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita quando faltam menos de 2 horas se pedido pela recepção", () => {
      // agora = 2027-03-01 08:00 -> 10 minutos à frente
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:10"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita início exatamente no momento atual quando pedido pela recepção", () => {
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa horário de início no passado mesmo para a recepção", () => {
      agora = d("2027-03-01 10:00");
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita agendamento com exatamente 60 dias de antecedência", () => {
      // 2027-03-01 08:00 + 60 dias = 2027-04-30 08:00 (sexta-feira)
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
      // 2027-04-30 08:01 passa de 60 dias a partir de 2027-03-01 08:00
      const resTutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );
      const resRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );

      expect(resTutor.ok).toBe(false);
      expect(resRecepcao.ok).toBe(false);
    });
  });

  describe("HU-05: Horário de funcionamento e pausa do almoço", () => {
    test("aceita consulta às 08h00 de segunda a sexta", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa atendimento antes das 08h00", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 07:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita consulta às 11h30 (terminando exatamente às 12h00)", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:30"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa consulta às 11h45 porque invadiria o horário de almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:45"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa atendimento durante a pausa de almoço (12h00 às 12h59)", () => {
      const as12h = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 12:00"),
      );
      const as12h30 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 12:30"),
      );

      expect(as12h.ok).toBe(false);
      expect(as12h30.ok).toBe(false);
    });

    test("aceita consulta às 13h00 na volta do almoço", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 13:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita consulta às 17h30 (terminando às 18h00) e vacina às 17h45 (terminando às 18h00)", () => {
      const consulta1730 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 17:30"),
      );
      const vacina1745 = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "VACINA",
        d("2027-03-02 17:45"),
      );

      expect(consulta1730.ok).toBe(true);
      expect(vacina1745.ok).toBe(true);
    });

    test("recusa consulta às 17h45 (terminaria às 18h15) e atendimento às 18h00", () => {
      const consulta1745 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 17:45"),
      );
      const as18h = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "VACINA",
        d("2027-03-02 18:00"),
      );

      expect(consulta1745.ok).toBe(false);
      expect(as18h.ok).toBe(false);
    });

    test("no sábado aceita consulta às 11h30 (termina ao meio-dia) e recusa 11h45 ou tarde", () => {
      // 2027-03-06 é sábado
      const sabado1130 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );
      const sabado1145 = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );
      const sabadoTarde = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "VACINA",
        d("2027-03-06 14:00"),
      );

      expect(sabado1130.ok).toBe(true);
      expect(sabado1145.ok).toBe(false);
      expect(sabadoTarde.ok).toBe(false);
    });

    test("recusa qualquer atendimento no domingo", () => {
      // 2027-03-07 é domingo
      const domingo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 10:00"),
      );

      expect(domingo.ok).toBe(false);
    });
  });

  describe("HU-06: Conflitos de horário (veterinário e animal)", () => {
    test("recusa sobreposição parcial com outro atendimento do mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // 10:00 - 10:30
      );
      const iniciaDurante = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-02 10:15"), // 10:15 - 10:30
      );
      const terminaDurante = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:45"), // 09:45 - 10:15
      );

      expect(primeiro.ok).toBe(true);
      expect(iniciaDurante.ok).toBe(false);
      expect(terminaDurante.ok).toBe(false);
    });

    test("aceita agendamentos encostados no mesmo veterinário (sem sobreposição)", () => {
      const meio = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // 10:00 - 10:30
      );
      const logoDepois = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-02 10:30"), // 10:30 - 10:45
      );
      const logoAntes = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-02 09:45"), // 09:45 - 10:00
      );

      expect(meio.ok).toBe(true);
      expect(logoDepois.ok).toBe(true);
      expect(logoAntes.ok).toBe(true);
    });

    test("aceita mesmo horário para animais diferentes em veterinários diferentes", () => {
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

    test("recusa conflito de horário para o mesmo animal mesmo com outro veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // 10:00 - 10:30
      );
      const conflitoAnimal = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-02 10:15"), // 10:15 - 10:30
      );

      expect(primeiro.ok).toBe(true);
      expect(conflitoAnimal.ok).toBe(false);
    });

    test("aceita atendimento encostado para o mesmo animal em outro veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // 10:00 - 10:30
      );
      const seguinte = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-02 10:30"), // 10:30 - 10:45
      );

      expect(primeiro.ok).toBe(true);
      expect(seguinte.ok).toBe(true);
    });

    test("libera o horário quando um atendimento é cancelado", () => {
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

  describe("HU-07: Limite máximo de dois atendimentos futuros por animal", () => {
    test("recusa o terceiro atendimento futuro para o mesmo animal (via tutor ou recepção)", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      const segundo = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-04 09:00"),
      );
      const terceiroTutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );
      const terceiroRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
      expect(terceiroTutor.ok).toBe(false);
      expect(terceiroRecepcao.ok).toBe(false);
    });

    test("limite de dois atendimentos é por animal e não por tutor", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-04 09:00"));

      const paraOutroAnimalDoMesmoTutor = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(paraOutroAnimalDoMesmoTutor.ok).toBe(true);
    });

    test("permite novo agendamento quando um dos dois futuros é cancelado", () => {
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
        "CG1",
        "VACINA",
        d("2027-03-04 09:00"),
      );
      expect(primeiro.ok && segundo.ok).toBe(true);
      if (!primeiro.ok) return;

      sistema.cancelarAtendimento("tutor1", primeiro.valor.id);

      const terceiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-05 09:00"),
      );

      expect(terceiro.ok).toBe(true);
    });

    test("permite novo agendamento após um dos atendimentos já ter iniciado/passado", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const segundo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-04 09:00"),
      );
      expect(primeiro.ok && segundo.ok).toBe(true);

      // Avança o relógio para o momento em que o primeiro atendimento já começou
      agora = d("2027-03-02 09:00");

      const novo = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-05 09:00"),
      );

      expect(novo.ok).toBe(true);
    });
  });

  describe("HU-08: Cancelamento pelo tutor e pela recepção", () => {
    test("tutor cancela atendimento com exatamente 24 horas de antecedência", () => {
      // agora = 2027-03-01 08:00
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.valor.status).toBe("CANCELADO");
      }
    });

    test("tutor não pode cancelar com menos de 24 horas de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-01 10:01"); // faltam 23h59

      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
      expect(cancelamento.ok).toBe(false);
    });

    test("tutor não pode cancelar atendimento de animal de outro tutor", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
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
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
      expect(cancelamento.ok).toBe(true);
    });

    test("recepção pode cancelar atendimento a qualquer momento, mesmo com menos de 24 horas", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-02 09:50"); // 10 minutos antes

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
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      expect(sistema.cancelarAtendimento("recepcao", agendamento.valor.id).ok).toBe(true);
      expect(sistema.cancelarAtendimento("recepcao", agendamento.valor.id).ok).toBe(false);
    });
  });

  describe("HU-09: Notificação por e-mail ao tutor no cancelamento pela recepção", () => {
    test("envia e-mail ao tutor dono do animal quando a recepção cancela o atendimento", () => {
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
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
    });

    test("não envia e-mail quando o próprio tutor cancela o atendimento", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
      expect(cancelamento.ok).toBe(true);

      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("não envia e-mail quando o pedido de cancelamento é recusado", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      if (!agendamento.ok) return;

      agora = d("2027-03-01 12:00"); // menos de 24h
      const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
      expect(cancelamento.ok).toBe(false);

      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  describe("HU-10: Consulta da agenda diária do veterinário", () => {
    test("lista atendimentos do veterinário no dia ordenados pelo horário de início", () => {
      const tarde = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 15:00"),
      );
      const manhaCedo = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-03 08:30"),
      );
      const meioDiaAntesAlmoco = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "RETORNO",
        d("2027-03-03 11:00"),
      );

      expect(tarde.ok && manhaCedo.ok && meioDiaAntesAlmoco.ok).toBe(true);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 18:00"));

      expect(agenda).toHaveLength(3);
      expect(agenda.map((a) => a.inicio)).toEqual([
        d("2027-03-03 08:30"),
        d("2027-03-03 11:00"),
        d("2027-03-03 15:00"),
      ]);
    });

    test("não inclui atendimentos cancelados na agenda do veterinário", () => {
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
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(primeiro.ok && segundo.ok).toBe(true);
      if (!primeiro.ok) return;

      sistema.cancelarAtendimento("tutor1", primeiro.valor.id);

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].animalId).toBe("thor");
    });

    test("não mistura atendimentos de outros veterinários ou de outras datas", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-04 09:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].veterinarioId).toBe("CG1");
      expect(agenda[0].inicio).toEqual(d("2027-03-03 09:00"));
    });
  });

  describe("RNF-01: Disponibilidade do agendamento 24 horas por dia", () => {
    test("permite que tutor realize agendamento de madrugada fora do horário comercial da clínica", () => {
      agora = d("2027-03-02 02:30"); // 2h30 da madrugada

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
