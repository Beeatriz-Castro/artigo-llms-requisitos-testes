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
  // -------------------------------------------------------------------------
  // HU-01: Agendamento por tutor (próprios animais) e por recepção (qualquer)
  // -------------------------------------------------------------------------
  describe("HU-01 — permissões de agendamento", () => {
    test("tutor agenda para o próprio animal com sucesso", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-02: Duração por tipo de atendimento
  // -------------------------------------------------------------------------
  describe("HU-02 — duração por tipo", () => {
    test("consulta termina 30 minutos depois do início", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime() - r.valor.inicio.getTime()).toBe(30 * 60 * 1000);
      }
    });

    test("vacina termina 15 minutos depois do início", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime() - r.valor.inicio.getTime()).toBe(15 * 60 * 1000);
      }
    });

    test("retorno termina 20 minutos depois do início", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime() - r.valor.inicio.getTime()).toBe(20 * 60 * 1000);
      }
    });
  });

  // -------------------------------------------------------------------------
  // HU-03: Especialistas não aplicam vacina e não atendem sábado
  // -------------------------------------------------------------------------
  describe("HU-03 — restrições de especialistas", () => {
    test("especialista (dermatologia) não pode aplicar vacina", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("especialista (ortopedia) não pode aplicar vacina", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("clínico geral pode aplicar vacina", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("sábado: especialista não atende", () => {
      // 2027-03-06 é sábado
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("sábado: clínico geral atende", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("dia de semana: especialista pode atender consulta", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-04: Antecedência mínima (tutor) e limite de 60 dias
  // -------------------------------------------------------------------------
  describe("HU-04 — antecedência e limite de 60 dias", () => {
    // agora = 2027-03-01 08:00 (segunda)
    test("tutor: exatamente 2 horas de antecedência é aceito", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("tutor: menos de 2 horas de antecedência é recusado", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );
      expect(r.ok).toBe(false);
    });

    test("recepção: 10 minutos de antecedência é aceito", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:10"),
      );
      expect(r.ok).toBe(true);
    });

    test("recepção: início exatamente no momento atual é aceito", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("recepção: início no passado é recusado", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 07:59"),
      );
      expect(r.ok).toBe(false);
    });

    test("tutor: exatamente 60 dias de antecedência é aceito", () => {
      // 2027-03-01 08:00 + 60 dias = 2027-04-30 08:00 (sexta)
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("tutor: mais de 60 dias de antecedência é recusado", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );
      expect(r.ok).toBe(false);
    });

    test("recepção: mais de 60 dias de antecedência é recusado", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:01"),
      );
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-05: Horário de funcionamento e pausa de almoço
  // -------------------------------------------------------------------------
  describe("HU-05 — horário de funcionamento", () => {
    // 2027-03-03 é quarta-feira
    test("dia de semana: consulta às 8h é aceita", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 08:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("dia de semana: começa antes das 8h é recusado", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 07:45"),
      );
      expect(r.ok).toBe(false);
    });

    test("dia de semana: consulta às 11h30 (termina 12h) é aceita", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:30"),
      );
      expect(r.ok).toBe(true);
    });

    test("dia de semana: consulta às 11h45 (entra no almoço) é recusada", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:45"),
      );
      expect(r.ok).toBe(false);
    });

    test("dia de semana: início durante o almoço é recusado", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 12:15"),
      );
      expect(r.ok).toBe(false);
    });

    test("dia de semana: consulta às 13h é aceita", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 13:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("dia de semana: consulta às 17h30 (termina 18h) é aceita", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:30"),
      );
      expect(r.ok).toBe(true);
    });

    test("dia de semana: consulta às 17h45 (termina 18h15) é recusada", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 17:45"),
      );
      expect(r.ok).toBe(false);
    });

    test("dia de semana: vacina às 17h45 (termina 18h) é aceita", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 17:45"),
      );
      expect(r.ok).toBe(true);
    });

    test("dia de semana: início depois das 18h é recusado", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-03 18:15"),
      );
      expect(r.ok).toBe(false);
    });

    // 2027-03-06 é sábado
    test("sábado: consulta às 11h30 com clínico geral é aceita", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );
      expect(r.ok).toBe(true);
    });

    test("sábado: consulta às 11h45 é recusada", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );
      expect(r.ok).toBe(false);
    });

    test("sábado: atendimento à tarde é recusado", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 14:00"),
      );
      expect(r.ok).toBe(false);
    });

    // 2027-03-07 é domingo
    test("domingo: qualquer atendimento é recusado", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  // HU-06: Conflitos de horário (veterinário e animal)
  // -------------------------------------------------------------------------
  describe("HU-06 — conflitos de horário", () => {
    beforeEach(() => {
      // consulta base: rex com CG1 das 10h às 10h30 em 2027-03-03
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("veterinário ocupado: sobreposição no início é recusada", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:15"),
      );
      expect(r.ok).toBe(false);
    });

    test("veterinário ocupado: sobreposição no fim é recusada", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:45"),
      );
      expect(r.ok).toBe(false);
    });

    test("veterinário: começa quando o outro termina é aceito", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:30"),
      );
      expect(r.ok).toBe(true);
    });

    test("veterinário: vacina que termina quando o outro começa é aceita", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-03 09:45"),
      );
      expect(r.ok).toBe(true);
    });

    test("veterinário diferente no mesmo horário é aceito", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("animal ocupado: mesmo animal com outro veterinário em sobreposição é recusado", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:15"),
      );
      expect(r.ok).toBe(false);
    });

    test("animal: começa quando o outro termina é aceito", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-03 10:30"),
      );
      expect(r.ok).toBe(true);
    });

    test("consulta cancelada libera o horário do veterinário", () => {
      // cancela a consulta base (recepção pode cancelar a qualquer momento)
      const lista = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(1);
      const cancelamento = sistema.cancelarAtendimento("recepcao", lista[0].id);
      expect(cancelamento.ok).toBe(true);

      const r = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:15"),
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-07: Limite de dois atendimentos futuros por animal
  // -------------------------------------------------------------------------
  describe("HU-07 — limite de dois atendimentos futuros por animal", () => {
    beforeEach(() => {
      const r1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      const r2 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(true);
    });

    test("tutor: terceiro atendimento futuro para o mesmo animal é recusado", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("recepção: terceiro atendimento futuro para o mesmo animal é recusado", () => {
      const r = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );
      expect(r.ok).toBe(false);
    });

    test("limite é por animal: outro animal do mesmo tutor é aceito", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("cancelar um dos dois libera espaço para um novo", () => {
      const lista = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(1);
      const c = sistema.cancelarAtendimento("recepcao", lista[0].id);
      expect(c.ok).toBe(true);

      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );
      expect(r.ok).toBe(true);
    });

    test("atendimento que já começou não conta para o limite", () => {
      // avança o tempo para depois do primeiro atendimento
      agora = d("2027-03-03 10:05");
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-05 10:00"),
      );
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-08: Cancelamento (prazos e permissões)
  // -------------------------------------------------------------------------
  describe("HU-08 — cancelamento", () => {
    let atendimentoId: string;

    beforeEach(() => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
      if (r.ok) atendimentoId = r.valor.id;
    });

    test("tutor: exatamente 24 horas de antecedência pode cancelar", () => {
      agora = d("2027-03-02 10:00");
      const r = sistema.cancelarAtendimento("tutor1", atendimentoId);
      expect(r.ok).toBe(true);
    });

    test("tutor: menos de 24 horas de antecedência não pode cancelar", () => {
      agora = d("2027-03-02 10:01");
      const r = sistema.cancelarAtendimento("tutor1", atendimentoId);
      expect(r.ok).toBe(false);
    });

    test("tutor não pode cancelar atendimento de animal de outro tutor", () => {
      agora = d("2027-03-01 10:00");
      const r = sistema.cancelarAtendimento("tutor2", atendimentoId);
      expect(r.ok).toBe(false);
    });

    test("tutor pode cancelar atendimento marcado pela recepção", () => {
      const r2 = sistema.agendarAtendimento(
        "recepcao",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-03 11:00"),
      );
      expect(r2.ok).toBe(true);
      if (!r2.ok) return;
      agora = d("2027-03-01 10:00");
      const c = sistema.cancelarAtendimento("tutor1", r2.valor.id);
      expect(c.ok).toBe(true);
    });

    test("recepção pode cancelar com menos de 24 horas de antecedência", () => {
      agora = d("2027-03-03 09:00");
      const r = sistema.cancelarAtendimento("recepcao", atendimentoId);
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  // HU-09: Notificação ao tutor quando a recepção cancela
  // -------------------------------------------------------------------------
  describe("HU-09 — notificações de cancelamento", () => {
    test("recepção cancela: tutor do animal recebe aviso no e-mail", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      const c = sistema.cancelarAtendimento("recepcao", r.valor.id);
      expect(c.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar).toHaveBeenCalledWith(
        "carla@email.com",
        expect.any(String),
      );
    });

    test("tutor cancela: ninguém é notificado", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      agora = d("2027-03-01 10:00");
      const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
      expect(c.ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado: ninguém é notificado", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      agora = d("2027-03-03 09:00");
      const c = sistema.cancelarAtendimento("tutor1", r.valor.id);
      expect(c.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // HU-10: Agenda do veterinário por dia
  // -------------------------------------------------------------------------
  describe("HU-10 — listar agenda", () => {
    test("atendimentos aparecem em ordem de horário de início", () => {
      // agenda fora de ordem de criação
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 14:00"));
      sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 09:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 11:00"));

      const lista = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(3);
      expect(lista[0].inicio.getTime()).toBeLessThan(lista[1].inicio.getTime());
      expect(lista[1].inicio.getTime()).toBeLessThan(lista[2].inicio.getTime());
    });

    test("atendimento cancelado não aparece na agenda", () => {
      const r = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(r.ok).toBe(true);
      if (!r.ok) return;

      const c = sistema.cancelarAtendimento("recepcao", r.valor.id);
      expect(c.ok).toBe(true);

      const lista = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(0);
    });

    test("não inclui atendimentos de outros veterinários ou de outros dias", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-03 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));

      const lista = sistema.listarAgenda("CG1", d("2027-03-03 00:00"));
      expect(lista.length).toBe(1);
      expect(lista[0].veterinarioId).toBe("CG1");
    });
  });
});
