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
  // HU-01: tutor agenda para o próprio animal; tutor não agenda para animal de outro; recepção agenda para qualquer animal
  describe("HU-01 — permissões de agendamento", () => {
    test("tutor agenda para o próprio animal com sucesso", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-02: duração por tipo
  describe("HU-02 — duração definida pelo tipo", () => {
    test("consulta termina 30 minutos depois do início", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime()).toBe(d("2027-03-02 10:30").getTime());
      }
    });

    test("vacina termina 15 minutos depois do início", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime()).toBe(d("2027-03-02 10:15").getTime());
      }
    });

    test("retorno termina 20 minutos depois do início", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime()).toBe(d("2027-03-02 10:20").getTime());
      }
    });
  });

  // HU-03: especialistas não aplicam vacinas e não atendem sábado
  describe("HU-03 — restrições de especialistas", () => {
    test("especialista não pode aplicar vacina", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("clínico geral pode aplicar vacina", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("especialista não atende no sábado", () => {
      // 2027-03-06 é sábado
      const r = sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00"));
      expect(r.ok).toBe(false);
    });

    test("clínico geral atende no sábado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));
      expect(r.ok).toBe(true);
    });

    test("especialista atende consulta em dia de semana", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "ORTO", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-04: antecedência mínima do tutor (2h), limite de 60 dias, recepção sem antecedência
  describe("HU-04 — antecedência e limite de 60 dias", () => {
    test("tutor com exatamente 2 horas de antecedência é aceito", () => {
      // agora = 2027-03-01 08:00, início = 10:00
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor com menos de 2 horas de antecedência é recusado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:59"));
      expect(r.ok).toBe(false);
    });

    test("recepção com menos de 2 horas de antecedência é aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:10"));
      expect(r.ok).toBe(true);
    });

    test("recepção com início exatamente no momento atual é aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 08:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção com início no passado é recusada", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-01 07:59"));
      expect(r.ok).toBe(false);
    });

    test("tutor com exatamente 60 dias de antecedência é aceito", () => {
      // agora = 2027-03-01 08:00, +60 dias = 2027-04-30 08:00
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor com mais de 60 dias de antecedência é recusado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));
      expect(r.ok).toBe(false);
    });

    test("recepção com mais de 60 dias de antecedência é recusada", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-04-30 08:01"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-05: horário de funcionamento
  describe("HU-05 — horário de funcionamento", () => {
    test("consulta às 8h em dia de semana é aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));
      expect(r.ok).toBe(true);
    });

    test("atendimento começando antes das 8h é recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 07:59"));
      expect(r.ok).toBe(false);
    });

    test("consulta às 11h30 (termina ao meio-dia) é aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:30"));
      expect(r.ok).toBe(true);
    });

    test("consulta às 11h45 (entraria no almoço) é recusada", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45"));
      expect(r.ok).toBe(false);
    });

    test("atendimento começando durante a pausa do almoço é recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("consulta às 13h é aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("consulta às 17h30 (termina às 18h) é aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30"));
      expect(r.ok).toBe(true);
    });

    test("consulta às 17h45 (terminaria às 18h15) é recusada", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45"));
      expect(r.ok).toBe(false);
    });

    test("vacina às 17h45 (termina às 18h) é aceita", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "VACINA", d("2027-03-02 17:45"));
      expect(r.ok).toBe(true);
    });

    test("atendimento começando depois das 18h é recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 18:00"));
      expect(r.ok).toBe(false);
    });

    test("sábado: consulta às 11h30 com clínico geral é aceita", () => {
      // 2027-03-06 é sábado; 11h30 + 30min = 12h (fim do expediente)
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:30"));
      expect(r.ok).toBe(true);
    });

    test("sábado: consulta às 11h45 é recusada", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 11:45"));
      expect(r.ok).toBe(false);
    });

    test("sábado: atendimento à tarde é recusado", () => {
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-06 14:00"));
      expect(r.ok).toBe(false);
    });

    test("domingo: qualquer atendimento é recusado", () => {
      // 2027-03-07 é domingo
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-07 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-06: conflitos de veterinário e animal
  describe("HU-06 — conflitos de agenda", () => {
    test("veterinário ocupado: novo agendamento sobreposto é recusado", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:15"));
      expect(r.ok).toBe(false);
    });

    test("veterinário ocupado: agendamento que começa antes e sobrepõe é recusado", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 09:45"));
      expect(r.ok).toBe(false);
    });

    test("veterinário livre: agendamento começando quando o outro termina é aceito", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:30"));
      expect(r.ok).toBe(true);
    });

    test("veterinário livre: vacina terminando quando o outro começa é aceita", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG1", "VACINA", d("2027-03-02 09:45"));
      expect(r.ok).toBe(true);
    });

    test("veterinários diferentes: mesmo horário é aceito", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("animal ocupado: mesmo animal em outro veterinário sobreposto é recusado", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:15"));
      expect(r.ok).toBe(false);
    });

    test("animal livre: mesmo animal começando quando o outro termina é aceito", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 10:30"));
      expect(r.ok).toBe(true);
    });

    test("atendimento cancelado libera o horário do veterinário", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);
      if (ag.ok) {
        sistema.cancelarAtendimento("recepcao", ag.valor.id);
      }
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-07: máximo de dois atendimentos futuros por animal
  describe("HU-07 — limite de dois atendimentos futuros por animal", () => {
    test("tutor recusado ao pedir terceiro atendimento futuro para o mesmo animal", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recepção recusada ao pedir terceiro atendimento futuro para o mesmo animal", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const r = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r.ok).toBe(false);
    });

    test("limite é por animal: outro animal do mesmo tutor pode ter atendimentos", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const r = sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r.ok).toBe(true);
    });

    test("cancelamento libera vaga no limite", () => {
      const a1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(a1.ok).toBe(true);
      if (a1.ok) {
        sistema.cancelarAtendimento("recepcao", a1.valor.id);
      }
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r.ok).toBe(true);
    });

    test("atendimento que já começou não conta para o limite", () => {
      // agenda dois e depois avança o tempo para depois do primeiro
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      agora = d("2027-03-01 11:00"); // primeiro já começou
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU-08: cancelamento
  describe("HU-08 — cancelamento", () => {
    test("tutor cancela com exatamente 24h de antecedência", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));
      expect(ag.ok).toBe(true);
      if (ag.ok) {
        const r = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(r.ok).toBe(true);
      }
    });

    test("tutor não cancela com menos de 24h de antecedência", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:59"));
      expect(ag.ok).toBe(true);
      if (ag.ok) {
        const r = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(r.ok).toBe(false);
      }
    });

    test("tutor não pode cancelar atendimento de animal de outro tutor", () => {
      const ag = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);
      if (ag.ok) {
        const r = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(r.ok).toBe(false);
      }
    });

    test("tutor cancela atendimento marcado pela recepção com mais de 24h", () => {
      const ag = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);
      if (ag.ok) {
        const r = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(r.ok).toBe(true);
      }
    });

    test("recepção cancela com menos de 24h de antecedência", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);
      agora = d("2027-03-02 09:00"); // menos de 24h
      if (ag.ok) {
        const r = sistema.cancelarAtendimento("recepcao", ag.valor.id);
        expect(r.ok).toBe(true);
      }
    });
  });

  // HU-09: notificações
  describe("HU-09 — notificações de cancelamento", () => {
    test("recepção cancela: tutor do animal é notificado", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);
      notificador.notificar.mockClear();
      if (ag.ok) {
        sistema.cancelarAtendimento("recepcao", ag.valor.id);
      }
      expect(notificador.notificar).toHaveBeenCalledWith("carla@email.com", expect.any(String));
    });

    test("tutor cancela: ninguém é notificado", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);
      notificador.notificar.mockClear();
      if (ag.ok) {
        sistema.cancelarAtendimento("tutor1", ag.valor.id);
      }
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado: ninguém é notificado", () => {
      const ag = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(ag.ok).toBe(true);
      notificador.notificar.mockClear();
      agora = d("2027-03-02 09:00"); // menos de 24h para tutor
      if (ag.ok) {
        const r = sistema.cancelarAtendimento("tutor1", ag.valor.id);
        expect(r.ok).toBe(false);
      }
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10: listagem da agenda
  describe("HU-10 — listagem da agenda", () => {
    test("atendimentos aparecem em ordem de horário de início", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 15:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-02 11:00"));
      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista.length).toBe(3);
      expect(lista[0].inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
      expect(lista[1].inicio.getTime()).toBe(d("2027-03-02 11:00").getTime());
      expect(lista[2].inicio.getTime()).toBe(d("2027-03-02 15:00").getTime());
    });

    test("atendimento cancelado não aparece na agenda", () => {
      const ag = sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 11:00"));
      expect(ag.ok).toBe(true);
      if (ag.ok) {
        sistema.cancelarAtendimento("recepcao", ag.valor.id);
      }
      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista.length).toBe(1);
      expect(lista[0].animalId).toBe("thor");
    });

    test("agenda não inclui atendimentos de outros veterinários nem de outros dias", () => {
      sistema.agendarAtendimento("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("recepcao", "thor", "CG2", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("recepcao", "mimi", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const lista = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(lista.length).toBe(1);
      expect(lista[0].veterinarioId).toBe("CG1");
      expect(lista[0].inicio.getDate()).toBe(d("2027-03-02 00:00").getDate());
    });
  });
});
```
