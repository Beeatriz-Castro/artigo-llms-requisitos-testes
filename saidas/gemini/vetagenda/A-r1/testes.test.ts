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
// Testes automatizados baseados nas Histórias de Usuário e Critérios de Aceitação
// ---------------------------------------------------------------------------

describe("VetAgenda", () => {
  describe("HU-01 — Agendamento de atendimento pelo tutor via site", () => {
    test("agenda consulta (30 min), vacina (15 min) e retorno (20 min) para animal do próprio tutor com durações corretas", () => {
      const resConsulta = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(resConsulta.ok).toBe(true);
      if (resConsulta.ok) {
        expect(resConsulta.valor.inicio).toEqual(d("2027-03-02 09:00"));
        expect(resConsulta.valor.fim).toEqual(d("2027-03-02 09:30"));
        expect(resConsulta.valor.status).toBe("AGENDADO");
        expect(resConsulta.valor.animalId).toBe("rex");
        expect(resConsulta.valor.veterinarioId).toBe("CG1");
        expect(resConsulta.valor.tipo).toBe("CONSULTA");
      }

      const resVacina = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-02 10:00"),
      );
      expect(resVacina.ok).toBe(true);
      if (resVacina.ok) {
        expect(resVacina.valor.inicio).toEqual(d("2027-03-02 10:00"));
        expect(resVacina.valor.fim).toEqual(d("2027-03-02 10:15"));
        expect(resVacina.valor.status).toBe("AGENDADO");
      }

      const resRetorno = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "DERM",
        "RETORNO",
        d("2027-03-02 14:00"),
      );
      expect(resRetorno.ok).toBe(true);
      if (resRetorno.ok) {
        expect(resRetorno.valor.inicio).toEqual(d("2027-03-02 14:00"));
        expect(resRetorno.valor.fim).toEqual(d("2027-03-02 14:20"));
        expect(resRetorno.valor.status).toBe("AGENDADO");
      }
    });

    test("bloqueia agendamento pelo tutor para animal pertencente a outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(resultado.ok).toBe(false);
    });

    test("permite vacina apenas com clínico geral e bloqueia com dermatologista ou ortopedista", () => {
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 09:00"),
      );
      expect(resDerm.ok).toBe(false);

      const resOrto = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-02 10:00"),
      );
      expect(resOrto.ok).toBe(false);

      const resCG = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 11:00"),
      );
      expect(resCG.ok).toBe(true);
    });

    test("no sábado permite agendamento apenas com clínico geral e bloqueia especialistas", () => {
      // 2027-03-06 é sábado
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      expect(resDerm.ok).toBe(false);

      const resOrto = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-06 10:00"),
      );
      expect(resOrto.ok).toBe(false);

      const resCG = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      expect(resCG.ok).toBe(true);
    });

    test("recusa agendamento quando usuário, animal ou veterinário não existe", () => {
      const usuarioInexistente = sistema.agendarAtendimento(
        "inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(usuarioInexistente.ok).toBe(false);

      const animalInexistente = sistema.agendarAtendimento(
        "tutor1",
        "inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(animalInexistente.ok).toBe(false);

      const vetInexistente = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "inexistente",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(vetInexistente.ok).toBe(false);
    });
  });

  describe("HU-02 — Agendamento de atendimento pela recepção", () => {
    test("recepção pode agendar para qualquer animal cadastrado com duração padrão", () => {
      const res1 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(res1.ok).toBe(true);
      if (res1.ok) {
        expect(res1.valor.fim).toEqual(d("2027-03-02 09:30"));
      }

      const res2 = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-02 10:00"),
      );
      expect(res2.ok).toBe(true);
      if (res2.ok) {
        expect(res2.valor.fim).toEqual(d("2027-03-02 10:15"));
      }
    });

    test("recepção pode agendar horário vago imediato com menos de 2 horas de antecedência", () => {
      // agora = 2027-03-01 08:00; agendando para 08:30 (30 min de antecedência)
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-01 08:30"),
      );
      expect(resultado.ok).toBe(true);
    });
  });

  describe("HU-03 — Validação de horário de funcionamento e duração integral", () => {
    test("permite agendamentos que terminam exatamente no limite do turno (12:00 e 18:00)", () => {
      const resManha = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:30"), // 11:30 às 12:00
      );
      expect(resManha.ok).toBe(true);

      const resTarde = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "RETORNO",
        d("2027-03-02 17:40"), // 17:40 às 18:00
      );
      expect(resTarde.ok).toBe(true);
    });

    test("recusa agendamento em dia útil fora do expediente ou que invade almoço/encerramento", () => {
      // Antes das 08:00
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:45")).ok,
      ).toBe(false);

      // Invade horário de almoço (11:45 + 30min = 12:15)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45")).ok,
      ).toBe(false);

      // Dentro do horário de almoço (12:00 às 13:00)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 12:30")).ok,
      ).toBe(false);

      // Ultrapassa encerramento às 18:00 (17:45 + 30min = 18:15)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45")).ok,
      ).toBe(false);
    });

    test("no sábado valida expediente de 08:00 às 12:00 e recusa tarde ou ultrapassagem", () => {
      // 2027-03-06 é sábado
      // Cabe até 12:00 (11:45 + 15min = 12:00)
      expect(
        sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-06 11:45")).ok,
      ).toBe(true);

      // Ultrapassa 12:00 (11:45 + 30min = 12:15)
      expect(
        sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-06 11:45")).ok,
      ).toBe(false);

      // Período da tarde no sábado
      expect(
        sistema.agendarAtendimento("tutor1", "mimi", "CG2", "CONSULTA", d("2027-03-06 14:00")).ok,
      ).toBe(false);
    });

    test("recusa agendamento no domingo", () => {
      // 2027-03-07 é domingo
      const resTutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 09:00"),
      );
      expect(resTutor.ok).toBe(false);

      const resRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-07 10:00"),
      );
      expect(resRecepcao.ok).toBe(false);
    });
  });

  describe("HU-04 — Validação de prazos de antecedência mínima e máxima", () => {
    test("bloqueia tutor que tenta agendar com menos de 2 horas de antecedência", () => {
      // agora = 2027-03-01 08:00; 09:59 tem menos de 2h
      const resMenor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 09:59"),
      );
      expect(resMenor.ok).toBe(false);

      // Exatamente 2 horas de antecedência (10:00) deve ser permitido
      const resExato = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-01 10:00"),
      );
      expect(resExato.ok).toBe(true);
    });

    test("recusa agendamento no passado", () => {
      agora = d("2027-03-02 10:00");
      const resRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"),
      );
      expect(resRecepcao.ok).toBe(false);
    });

    test("recusa agendamento com antecedência superior a 60 dias para tutor e recepção", () => {
      // 2027-03-01 + 60 dias = 2027-04-30 (sexta-feira)
      const dentroDoLimite = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-04-30 08:00"),
      );
      expect(dentroDoLimite.ok).toBe(true);

      // 61 dias depois: 2027-05-01 (sábado) às 09:00 -> excede 60 dias
      const foraTutor = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-05-01 09:00"),
      );
      expect(foraTutor.ok).toBe(false);

      const foraRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-05-01 09:00"),
      );
      expect(foraRecepcao.ok).toBe(false);
    });
  });

  describe("HU-05 — Prevenção de conflitos de horário para veterinários e animais", () => {
    test("bloqueia sobreposição parcial ou total na agenda do mesmo veterinário", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"), // 09:30 às 10:00
      );
      expect(primeiro.ok).toBe(true);

      // Sobrepõe no meio (09:45 às 10:15)
      const sobrepostoDepois = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:45"),
      );
      expect(sobrepostoDepois.ok).toBe(false);

      // Começa antes e invade (09:15 às 09:45)
      const sobrepostoAntes = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:15"),
      );
      expect(sobrepostoAntes.ok).toBe(false);
    });

    test("permite agendamento consecutivo para o mesmo veterinário começando exatamente quando o anterior termina", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:30"), // termina 10:00
      );
      expect(primeiro.ok).toBe(true);

      const consecutivo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"), // começa 10:00
      );
      expect(consecutivo.ok).toBe(true);
    });

    test("bloqueia conflito de horário para o mesmo animal mesmo com veterinário diferente", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"), // 09:00 às 09:30
      );
      expect(primeiro.ok).toBe(true);

      const mesmoAnimalOutroVet = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 09:15"), // sobrepõe 09:00-09:30
      );
      expect(mesmoAnimalOutroVet.ok).toBe(false);
    });
  });

  describe("HU-06 — Limite de agendamentos futuros simultâneos por animal", () => {
    test("bloqueia o terceiro agendamento futuro ativo para o mesmo animal", () => {
      const a1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const a2 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(a1.ok).toBe(true);
      expect(a2.ok).toBe(true);

      // Terceiro agendamento para Rex deve falhar tanto pelo tutor quanto pela recepção
      const a3Tutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-04 11:00"),
      );
      expect(a3Tutor.ok).toBe(false);

      const a3Recepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-04 11:00"),
      );
      expect(a3Recepcao.ok).toBe(false);

      // Outro animal do mesmo tutor (Mimi) ainda pode agendar normalmente
      const outroAnimal = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-04 11:00"),
      );
      expect(outroAnimal.ok).toBe(true);
    });

    test("libera vaga no limite de 2 quando um agendamento é cancelado ou já iniciou", () => {
      const a1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      const a2 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );
      expect(a1.ok).toBe(true);
      expect(a2.ok).toBe(true);

      // Cancela o segundo agendamento -> volta a ter apenas 1 futuro ativo
      if (a2.ok) {
        const canc = sistema.cancelarAtendimento("tutor1", a2.valor.id);
        expect(canc.ok).toBe(true);
      }

      const a3 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "ORTO",
        "CONSULTA",
        d("2027-03-05 14:00"),
      );
      expect(a3.ok).toBe(true);

      // Avança o relógio para além do início de a1 (2027-03-02 09:00) -> a1 deixa de ser futuro
      agora = d("2027-03-02 09:05");
      const a4 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG2",
        "VACINA",
        d("2027-03-05 15:00"),
      );
      expect(a4.ok).toBe(true);
    });
  });

  describe("HU-07 — Cancelamento de agendamento pelo tutor via site", () => {
    test("cancela agendamento com 24h ou mais de antecedência, libera horário e não envia e-mail", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      // agora = 2027-03-02 10:00 -> exatamente 24h de antecedência
      agora = d("2027-03-02 10:00");
      const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
      expect(canc.ok).toBe(true);
      if (canc.ok) {
        expect(canc.valor.status).toBe("CANCELADO");
      }

      // Não deve enviar notificação quando cancelado pelo tutor
      expect(notificador.notificar).not.toHaveBeenCalled();

      // Horário deve estar liberado para outro agendamento
      const novoAg = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(novoAg.ok).toBe(true);
    });

    test("bloqueia cancelamento pelo tutor quando faltam menos de 24 horas", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      // Faltam 23h59min
      agora = d("2027-03-02 10:01");
      const canc = sistema.cancelarAtendimento("tutor1", ag.valor.id);
      expect(canc.ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("impede tutor de cancelar agendamento de animal pertencente a outro tutor", () => {
      const ag = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-04 10:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      const cancOutroTutor = sistema.cancelarAtendimento("tutor1", ag.valor.id);
      expect(cancOutroTutor.ok).toBe(false);
    });
  });

  describe("HU-08 — Cancelamento de agendamento pela recepção com notificação", () => {
    test("recepção cancela agendamento mesmo com menos de 24h, libera horário e notifica o tutor por e-mail", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      // Avança para 30 minutos antes do atendimento
      agora = d("2027-03-02 08:30");
      const canc = sistema.cancelarAtendimento("recepcao", ag.valor.id);
      expect(canc.ok).toBe(true);
      if (canc.ok) {
        expect(canc.valor.status).toBe("CANCELADO");
      }

      // Deve notificar o e-mail do tutor responsável (carla@email.com)
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("carla@email.com");

      // Horário liberado para novo agendamento imediato pela recepção
      const reuso = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );
      expect(reuso.ok).toBe(true);
    });

    test("recusa cancelamento de atendimento inexistente ou já cancelado", () => {
      const ag = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );
      expect(ag.ok).toBe(true);
      if (!ag.ok) return;

      expect(sistema.cancelarAtendimento("recepcao", "id-inexistente").ok).toBe(false);

      const primeiroCanc = sistema.cancelarAtendimento("recepcao", ag.valor.id);
      expect(primeiroCanc.ok).toBe(true);

      const segundoCanc = sistema.cancelarAtendimento("recepcao", ag.valor.id);
      expect(segundoCanc.ok).toBe(false);
    });
  });

  describe("HU-09 — Visualização da agenda diária do veterinário", () => {
    test("lista apenas atendimentos ativos do veterinário na data informada em ordem cronológica", () => {
      // Agendamentos fora de ordem cronológica para CG1 no dia 2027-03-03
      const agTarde = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 15:00"),
      );
      const agManha = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-03 08:30"),
      );
      const agCancelado = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "RETORNO",
        d("2027-03-03 11:00"),
      );
      // Outro veterinário no mesmo dia
      const agOutroVet = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      // Mesmo veterinário em outro dia
      const agOutroDia = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      expect(agTarde.ok && agManha.ok && agCancelado.ok && agOutroVet.ok && agOutroDia.ok).toBe(
        true,
      );

      if (agCancelado.ok) {
        const canc = sistema.cancelarAtendimento("tutor2", agCancelado.valor.id);
        expect(canc.ok).toBe(true);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 12:00"));
      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio).toEqual(d("2027-03-03 08:30"));
      expect(agenda[0].animalId).toBe("mimi");
      expect(agenda[1].inicio).toEqual(d("2027-03-03 15:00"));
      expect(agenda[1].animalId).toBe("rex");
    });
  });
});
