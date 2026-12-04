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
  describe("HU-01 — Permissões de agendamento e validação de cadastros", () => {
    test("tutor agenda atendimento para o próprio animal cumprindo todas as regras", () => {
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
        expect(resultado.valor.inicio).toEqual(d("2027-03-02 10:00"));
        expect(resultado.valor.status).toBe("AGENDADO");
      }
    });

    test("tutor não pode agendar atendimento para o animal de outro tutor", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recepção agenda atendimento para o animal de qualquer tutor", () => {
      const res1 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const res2 = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG2",
        "VACINA",
        d("2027-03-02 10:00"),
      );

      expect(res1.ok).toBe(true);
      expect(res2.ok).toBe(true);
    });

    test("recusa agendamento quando usuário, animal ou veterinário não existem", () => {
      const resUsuarioInexistente = sistema.agendarAtendimento(
        "inexistente",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const resAnimalInexistente = sistema.agendarAtendimento(
        "tutor1",
        "inexistente",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      const resVetInexistente = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "inexistente",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resUsuarioInexistente.ok).toBe(false);
      expect(resAnimalInexistente.ok).toBe(false);
      expect(resVetInexistente.ok).toBe(false);
    });
  });

  describe("HU-02 — Duração de cada tipo de atendimento", () => {
    test("consulta termina 30 minutos depois do início", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:30"));
      }
    });

    test("vacina termina 15 minutos depois do início", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:15"));
      }
    });

    test("retorno termina 20 minutos depois do início", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-02 09:00"),
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.valor.fim).toEqual(d("2027-03-02 09:20"));
      }
    });
  });

  describe("HU-03 — Restrições de especialistas (vacinas e sábados)", () => {
    test("especialistas (dermatologia e ortopedia) não aplicam vacinas", () => {
      const resDerm = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "VACINA",
        d("2027-03-02 10:00"),
      );
      const resOrto = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "ORTO",
        "VACINA",
        d("2027-03-02 10:30"),
      );

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });

    test("clínico geral aplica vacinas normalmente", () => {
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("especialistas não atendem aos sábados", () => {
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
        "RETORNO",
        d("2027-03-06 10:00"),
      );

      expect(resDerm.ok).toBe(false);
      expect(resOrto.ok).toBe(false);
    });

    test("clínico geral atende no sábado e especialistas atendem de segunda a sexta", () => {
      const resSabadoCG = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 09:00"),
      );
      const resSemanaDerm = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "DERM",
        "CONSULTA",
        d("2027-03-03 14:00"),
      );
      const resSemanaOrto = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "ORTO",
        "RETORNO",
        d("2027-03-05 15:00"),
      );

      expect(resSabadoCG.ok).toBe(true);
      expect(resSemanaDerm.ok).toBe(true);
      expect(resSemanaOrto.ok).toBe(true);
    });
  });

  describe("HU-04 — Antecedência mínima e limite de 60 dias", () => {
    test("tutor agenda quando faltam exatamente 2 horas para o início", () => {
      agora = d("2027-03-02 08:00");
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(true);
    });

    test("tutor é recusado quando faltam menos de 2 horas para o início", () => {
      agora = d("2027-03-02 08:01");
      const resultado = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("recepção pode agendar sem antecedência mínima (menos de 2 horas e momento atual)", () => {
      agora = d("2027-03-02 09:50");
      const res10Min = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      agora = d("2027-03-02 11:00");
      const resImediato = sistema.agendarAtendimento(
        "recepcao",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-02 11:00"),
      );

      expect(res10Min.ok).toBe(true);
      expect(resImediato.ok).toBe(true);
    });

    test("recusa agendamento em horário que já passou mesmo para a recepção", () => {
      agora = d("2027-03-02 10:01");
      const resultado = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita agendamento com exatamente 60 dias de antecedência e recusa acima de 60 dias", () => {
      agora = d("2027-03-01 08:00");
      // Março tem 31 dias: +31 -> 1º abril; +29 -> 30 de abril de 2027 (sexta-feira), exatamente 60 dias
      const noLimite60Dias = d("2027-04-30 08:00");
      const alemDe60Dias = d("2027-04-30 08:01");

      const resNoLimite = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        noLimite60Dias,
      );
      const resTutorAlem = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        alemDe60Dias,
      );
      const resRecepcaoAlem = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG2",
        "CONSULTA",
        alemDe60Dias,
      );

      expect(resNoLimite.ok).toBe(true);
      expect(resTutorAlem.ok).toBe(false);
      expect(resRecepcaoAlem.ok).toBe(false);
    });
  });

  describe("HU-05 — Horário de funcionamento e pausa de almoço", () => {
    test("segunda a sexta: aceita às 8h e recusa antes das 8h", () => {
      const resAntes = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 07:45"),
      );
      const res8h = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 08:00"),
      );

      expect(resAntes.ok).toBe(false);
      expect(res8h.ok).toBe(true);
    });

    test("segunda a sexta: respeita a pausa do almoço (12h às 13h)", () => {
      // Termina exatamente às 12h -> aceito
      const res11h30 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 11:30"),
      );
      // Terminaria às 12h15 (invade almoço) -> recusado
      const res11h45 = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-02 11:45"),
      );
      // Começa no almoço -> recusado
      const res12h00 = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "VACINA",
        d("2027-03-02 12:00"),
      );
      const res12h30 = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "VACINA",
        d("2027-03-02 12:30"),
      );
      // Começa às 13h -> aceito
      const res13h00 = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-02 13:00"),
      );

      expect(res11h30.ok).toBe(true);
      expect(res11h45.ok).toBe(false);
      expect(res12h00.ok).toBe(false);
      expect(res12h30.ok).toBe(false);
      expect(res13h00.ok).toBe(true);
    });

    test("segunda a sexta: respeita o fechamento às 18h", () => {
      // Consulta às 17h30 termina às 18h -> aceita
      const resConsulta17h30 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 17:30"),
      );
      // Consulta às 17h45 terminaria às 18h15 -> recusada
      const resConsulta17h45 = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-02 17:45"),
      );
      // Vacina às 17h45 termina às 18h -> aceita
      const resVacina17h45 = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "VACINA",
        d("2027-03-02 17:45"),
      );
      // Após 18h -> recusado
      const res18h00 = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "VACINA",
        d("2027-03-02 18:00"),
      );

      expect(resConsulta17h30.ok).toBe(true);
      expect(resConsulta17h45.ok).toBe(false);
      expect(resVacina17h45.ok).toBe(true);
      expect(res18h00.ok).toBe(false);
    });

    test("sábado: funciona das 8h às 12h e recusa atendimentos que ultrapassem 12h", () => {
      // 2027-03-06 é sábado
      const res11h30 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-06 11:30"),
      );
      const res11h45Consulta = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-06 11:45"),
      );
      const resTarde = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "VACINA",
        d("2027-03-06 14:00"),
      );

      expect(res11h30.ok).toBe(true);
      expect(res11h45Consulta.ok).toBe(false);
      expect(resTarde.ok).toBe(false);
    });

    test("domingo: clínica fechada o dia inteiro", () => {
      // 2027-03-07 é domingo
      const resManha = sistema.agendarAtendimento(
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
        "VACINA",
        d("2027-03-07 10:00"),
      );

      expect(resManha.ok).toBe(false);
      expect(resRecepcao.ok).toBe(false);
    });
  });

  describe("HU-06 — Conflitos de horário (veterinário e animal)", () => {
    test("recusa sobreposição parcial ou total na agenda do mesmo veterinário", () => {
      // Consulta 10h00 - 10h30
      const base = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );
      expect(base.ok).toBe(true);

      // Começa no meio (10h15 - 10h45)
      const conflitoDepois = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:15"),
      );
      // Termina no meio (09h45 - 10h15)
      const conflitoAntes = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-02 09:45"),
      );

      expect(conflitoDepois.ok).toBe(false);
      expect(conflitoAntes.ok).toBe(false);
    });

    test("aceita agendamentos adjacentes para o mesmo veterinário e simultâneos com outro veterinário", () => {
      // Consulta 10h00 - 10h30 com CG1
      sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      // Vacina 09h45 - 10h00 com CG1 (termina quando a outra começa)
      const antesAdjacente = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-02 09:45"),
      );
      // Consulta 10h30 - 11h00 com CG1 (começa quando a outra termina)
      const depoisAdjacente = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:30"),
      );
      // Consulta 10h00 - 10h30 com CG2 (outro veterinário e outro animal)
      const outroVet = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG2",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      expect(antesAdjacente.ok).toBe(true);
      expect(depoisAdjacente.ok).toBe(true);
      expect(outroVet.ok).toBe(true);
    });

    test("recusa choque de horário do mesmo animal com veterinários diferentes, mas permite adjacente", () => {
      // Rex com CG1 das 10h00 às 10h30
      sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-02 10:00"),
      );

      // Rex com DERM às 10h15 (choque de horário do animal)
      const choqueAnimal = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 10:15"),
      );
      // Rex com DERM às 10h30 (logo após terminar a primeira)
      const sequenciaAnimal = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "DERM",
        "CONSULTA",
        d("2027-03-02 10:30"),
      );

      expect(choqueAnimal.ok).toBe(false);
      expect(sequenciaAnimal.ok).toBe(true);
    });

    test("horário liberado por cancelamento pode ser ocupado novamente", () => {
      const primeiro = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(primeiro.ok).toBe(true);

      if (primeiro.ok) {
        const cancelamento = sistema.cancelarAtendimento("tutor1", primeiro.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      const segundo = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(segundo.ok).toBe(true);
    });
  });

  describe("HU-07 — Limite de dois atendimentos futuros por animal", () => {
    test("recusa terceiro atendimento futuro para o mesmo animal (via tutor ou recepção) e permite para outro animal", () => {
      const a1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      const a2 = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-04 09:00"),
      );
      expect(a1.ok).toBe(true);
      expect(a2.ok).toBe(true);

      const terceiroTutor = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-05 09:00"),
      );
      const terceiroRecepcao = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-05 10:00"),
      );
      const outroAnimalMesmoTutor = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "CONSULTA",
        d("2027-03-05 09:00"),
      );

      expect(terceiroTutor.ok).toBe(false);
      expect(terceiroRecepcao.ok).toBe(false);
      expect(outroAnimalMesmoTutor.ok).toBe(true);
    });

    test("libera vaga na cota do animal quando um atendimento futuro é cancelado ou já começou", () => {
      const a1 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );
      const a2 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "VACINA",
        d("2027-03-04 09:00"),
      );
      expect(a1.ok).toBe(true);
      expect(a2.ok).toBe(true);

      // Cancela o segundo atendimento
      if (a2.ok) {
        expect(sistema.cancelarAtendimento("tutor1", a2.valor.id).ok).toBe(true);
      }

      // Consegue agendar outro
      const a3 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "RETORNO",
        d("2027-03-05 09:00"),
      );
      expect(a3.ok).toBe(true);

      // Avança o relógio para o início do primeiro atendimento (deixa de ser futuro)
      agora = d("2027-03-03 09:00");
      const a4 = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-08 09:00"),
      );
      expect(a4.ok).toBe(true);
    });
  });

  describe("HU-08 — Regras de cancelamento", () => {
    test("tutor cancela atendimento do próprio animal quando faltam exatamente 24 horas", () => {
      agora = d("2027-03-01 08:00");
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);

      agora = d("2027-03-02 10:00"); // exatamente 24h antes
      if (agendamento.ok) {
        const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADO");
        }
      }
    });

    test("tutor não pode cancelar quando faltam menos de 24 horas", () => {
      agora = d("2027-03-01 08:00");
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);

      agora = d("2027-03-02 10:01"); // 23h59 antes
      if (agendamento.ok) {
        const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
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

      if (agendamento.ok) {
        const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("tutor pode cancelar atendimento agendado pela recepção para seu animal com 24h ou mais de antecedência", () => {
      const agendamento = sistema.agendarAtendimento(
        "recepcao",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);

      if (agendamento.ok) {
        const cancelamento = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(cancelamento.ok).toBe(true);
      }
    });

    test("recepção pode cancelar qualquer atendimento mesmo com menos de 24 horas", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);

      agora = d("2027-03-03 09:30"); // 30 minutos antes
      if (agendamento.ok) {
        const cancelamento = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.valor.status).toBe("CANCELADO");
        }
      }
    });

    test("recusa cancelamento de atendimento inexistente ou já cancelado", () => {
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

      if (agendamento.ok) {
        expect(sistema.cancelarAtendimento("recepcao", agendamento.valor.id).ok).toBe(true);
        expect(sistema.cancelarAtendimento("recepcao", agendamento.valor.id).ok).toBe(false);
      }
    });
  });

  describe("HU-09 — Notificação por e-mail em cancelamentos", () => {
    test("envia e-mail ao tutor do animal quando a recepção cancela o atendimento", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      notificador.notificar.mockClear();

      if (agendamento.ok) {
        const cancelamento = sistema.cancelarAtendimento("recepcao", agendamento.valor.id);
        expect(cancelamento.ok).toBe(true);
      }

      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      expect(notificador.notificar.mock.calls[0][0]).toBe("carla@email.com");
    });

    test("não envia notificação quando o próprio tutor cancela ou quando o cancelamento é recusado", () => {
      const agendamento = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 10:00"),
      );
      expect(agendamento.ok).toBe(true);
      notificador.notificar.mockClear();

      if (agendamento.ok) {
        // Tentativa recusada (outro tutor)
        const falha = sistema.cancelarAtendimento("tutor2", agendamento.valor.id);
        expect(falha.ok).toBe(false);
        expect(notificador.notificar).not.toHaveBeenCalled();

        // Cancelamento feito pelo próprio tutor
        const sucessoTutor = sistema.cancelarAtendimento("tutor1", agendamento.valor.id);
        expect(sucessoTutor.ok).toBe(true);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });
  });

  describe("HU-10 — Consulta da agenda diária do veterinário", () => {
    test("lista atendimentos ativos do veterinário no dia em ordem cronológica, ignorando cancelados, outros dias e outros veterinários", () => {
      // Atendimentos do CG1 em 2027-03-03 (inseridos fora de ordem)
      const tarde = sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-03 15:00"),
      );
      const manha = sistema.agendarAtendimento(
        "tutor2",
        "thor",
        "CG1",
        "VACINA",
        d("2027-03-03 08:30"),
      );
      const meioDiaAntes = sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG1",
        "RETORNO",
        d("2027-03-03 11:00"),
      );
      const cancelado = sistema.agendarAtendimento(
        "recepcao",
        "thor",
        "CG1",
        "CONSULTA",
        d("2027-03-03 09:30"),
      );

      // Atendimento do CG1 em outro dia
      sistema.agendarAtendimento(
        "tutor1",
        "rex",
        "CG1",
        "CONSULTA",
        d("2027-03-04 09:00"),
      );

      // Atendimento de outro veterinário (CG2) no mesmo dia
      sistema.agendarAtendimento(
        "tutor1",
        "mimi",
        "CG2",
        "CONSULTA",
        d("2027-03-03 09:00"),
      );

      expect(tarde.ok && manha.ok && meioDiaAntes.ok && cancelado.ok).toBe(true);

      if (cancelado.ok) {
        sistema.cancelarAtendimento("recepcao", cancelado.valor.id);
      }

      const agenda = sistema.listarAgenda("CG1", d("2027-03-03 18:00"));

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio).toEqual(d("2027-03-03 08:30"));
      expect(agenda[1].inicio).toEqual(d("2027-03-03 11:00"));
      expect(agenda[2].inicio).toEqual(d("2027-03-03 15:00"));
      expect(agenda.every((a) => a.veterinarioId === "CG1" && a.status === "AGENDADO")).toBe(true);
    });
  });
});

```
