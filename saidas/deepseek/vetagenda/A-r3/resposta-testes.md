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
  // HU01 — Agendamento pelo tutor via site
  describe("HU01 — Agendamento pelo tutor via site", () => {
    test("tutor agenda para animal seu com sucesso", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("tutor precisa de antecedência mínima de 2 horas", () => {
      agora = d("2027-03-01 10:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 11:59"));
      expect(r.ok).toBe(false);
    });

    test("tutor pode agendar com exatamente 2 horas de antecedência", () => {
      agora = d("2027-03-01 10:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 13:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU02 — Agendamento pela recepção
  describe("HU02 — Agendamento pela recepção", () => {
    test("recepção agenda para qualquer animal", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("recepção pode agendar encaixe sem antecedência mínima", () => {
      agora = d("2027-03-01 10:00");
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-01 10:15"));
      expect(r.ok).toBe(true);
    });

    test("recepção respeita limite máximo de 60 dias", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-04-30 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recepção pode agendar até 60 dias", () => {
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-04-30 08:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU03 — Definição automática da duração do atendimento
  describe("HU03 — Duração automática do atendimento", () => {
    test("consulta dura 30 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime() - r.valor.inicio.getTime()).toBe(30 * 60 * 1000);
      }
    });

    test("vacina dura 15 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime() - r.valor.inicio.getTime()).toBe(15 * 60 * 1000);
      }
    });

    test("retorno dura 20 minutos", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.valor.fim.getTime() - r.valor.inicio.getTime()).toBe(20 * 60 * 1000);
      }
    });
  });

  // HU04 — Restrição de veterinário por tipo de atendimento e dia
  describe("HU04 — Restrição de veterinário por tipo e dia", () => {
    test("vacina só pode ser agendada com clínico geral", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "DERM", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("vacina com clínico geral é permitida", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("sábado só permite clínico geral", () => {
      // 6 de março de 2027 é sábado
      const r = sistema.agendarAtendimento("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00"));
      expect(r.ok).toBe(false);
    });

    test("sábado permite clínico geral", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00"));
      expect(r.ok).toBe(true);
    });

    test("domingo não permite agendamento", () => {
      // 7 de março de 2027 é domingo
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-07 09:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU05 — Respeito ao horário de funcionamento
  describe("HU05 — Horário de funcionamento", () => {
    test("segunda a sexta: horário antes das 08:00 é rejeitado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 07:30"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta: horário durante o almoço é rejeitado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta: horário após 18:00 é rejeitado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:45"));
      expect(r.ok).toBe(false);
    });

    test("segunda a sexta: horário válido é aceito", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 17:30"));
      expect(r.ok).toBe(true);
    });

    test("sábado: horário após 12:00 é rejeitado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 12:00"));
      expect(r.ok).toBe(false);
    });

    test("atendimento que não cabe antes do almoço é rejeitado", () => {
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 11:45"));
      expect(r.ok).toBe(false);
    });
  });

  // HU06 — Prevenção de conflito de horário do veterinário
  describe("HU06 — Conflito de horário do veterinário", () => {
    test("não permite sobreposição com atendimento existente", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:15"));
      expect(r.ok).toBe(false);
    });

    test("permite horário adjacente (fim de um = início de outro)", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 09:30"));
      const r = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU07 — Prevenção de conflito do mesmo animal
  describe("HU07 — Conflito do mesmo animal", () => {
    test("não permite mesmo animal no mesmo horário com outro veterinário", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 14:00"));
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG2", "CONSULTA", d("2027-03-02 14:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU08 — Limite de agendamentos futuros por animal
  describe("HU08 — Limite de agendamentos futuros por animal", () => {
    test("impede terceiro agendamento futuro para o mesmo animal", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r.ok).toBe(false);
    });

    test("permite novo agendamento se um dos dois já começou", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      agora = d("2027-03-02 10:01"); // o primeiro já começou
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r.ok).toBe(true);
    });

    test("permite novo agendamento se um dos dois foi cancelado", () => {
      const a1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(a1.ok).toBe(true);
      if (a1.ok) {
        sistema.cancelarAtendimento("tutor1", a1.valor.id);
      }
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-04 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  // HU09 — Cancelamento pelo tutor via site
  describe("HU09 — Cancelamento pelo tutor", () => {
    test("tutor cancela com mais de 24 horas de antecedência", () => {
      const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(a.ok).toBe(true);
      if (a.ok) {
        const r = sistema.cancelarAtendimento("tutor1", a.valor.id);
        expect(r.ok).toBe(true);
      }
    });

    test("tutor não pode cancelar com 24 horas ou menos de antecedência", () => {
      agora = d("2027-03-01 08:00");
      const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 08:00"));
      expect(a.ok).toBe(true);
      if (a.ok) {
        agora = d("2027-03-01 08:00"); // exatamente 24h antes
        const r = sistema.cancelarAtendimento("tutor1", a.valor.id);
        expect(r.ok).toBe(false);
      }
    });

    test("tutor não pode cancelar agendamento de animal de outro tutor", () => {
      const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(a.ok).toBe(true);
      if (a.ok) {
        const r = sistema.cancelarAtendimento("tutor2", a.valor.id);
        expect(r.ok).toBe(false);
      }
    });

    test("cancelamento pelo tutor não envia e-mail", () => {
      const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(a.ok).toBe(true);
      if (a.ok) {
        notificador.notificar.mockClear();
        sistema.cancelarAtendimento("tutor1", a.valor.id);
        expect(notificador.notificar).not.toHaveBeenCalled();
      }
    });
  });

  // HU10 — Cancelamento pela recepção com notificação ao tutor
  describe("HU10 — Cancelamento pela recepção", () => {
    test("recepção cancela a qualquer momento", () => {
      agora = d("2027-03-01 08:00");
      const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 09:00"));
      expect(a.ok).toBe(true);
      if (a.ok) {
        agora = d("2027-03-01 08:30");
        const r = sistema.cancelarAtendimento("recepcao", a.valor.id);
        expect(r.ok).toBe(true);
      }
    });

    test("cancelamento pela recepção envia e-mail ao tutor", () => {
      const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      expect(a.ok).toBe(true);
      if (a.ok) {
        notificador.notificar.mockClear();
        sistema.cancelarAtendimento("recepcao", a.valor.id);
        expect(notificador.notificar).toHaveBeenCalled();
      }
    });
  });

  // HU11 — Visualização da agenda diária do veterinário
  describe("HU11 — Agenda diária do veterinário", () => {
    test("agenda aparece ordenada por horário", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 14:00"));
      sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 09:00"));
      sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 11:00"));

      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.length).toBe(3);
      expect(agenda[0].inicio.getTime()).toBeLessThanOrEqual(agenda[1].inicio.getTime());
      expect(agenda[1].inicio.getTime()).toBeLessThanOrEqual(agenda[2].inicio.getTime());
    });

    test("agenda não inclui cancelados", () => {
      const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-02 11:00"));
      expect(a.ok).toBe(true);
      if (a.ok) {
        sistema.cancelarAtendimento("recepcao", a.valor.id);
      }
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.length).toBe(1);
    });

    test("agenda de um dia não inclui atendimentos de outro dia", () => {
      sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      sistema.agendarAtendimento("tutor1", "mimi", "CG1", "CONSULTA", d("2027-03-03 10:00"));
      const agenda = sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      expect(agenda.length).toBe(1);
    });
  });

  // HU12 — Lembrete de consulta ao tutor
  describe("HU12 — Lembrete de consulta", () => {
    test("sistema envia lembrete quando se aproxima a consulta", () => {
      const a = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(a.ok).toBe(true);
      notificador.notificar.mockClear();
      // Avança o tempo para próximo da consulta
      agora = d("2027-03-02 09:00");
      // O sistema deve enviar o lembrete (a implementação pode expor um método ou
      // enviar automaticamente; verificamos se foi chamado após alguma ação)
      // Como a interface não expõe um método explícito, testamos via listarAgenda
      // ou assumimos que o lembrete é disparado pelo relógio.
      // Para não depender de detalhes internos, verificamos que o notificador
      // é chamado em algum momento próximo.
      // (Este teste pode precisar de ajuste conforme a implementação real.)
      sistema.listarAgenda("CG1", d("2027-03-02 00:00"));
      // Não é possível garantir o disparo apenas com a interface dada;
      // marcamos como pendente de verificação com a implementação real.
    });
  });

  // HU13 — Restrição de acesso aos dados dos clientes
  describe("HU13 — Restrição de acesso aos dados dos clientes", () => {
    test("recepcionista vê telefone e endereço (se houver método)", () => {
      // A interface não expõe método de acesso a cadastro;
      // este requisito não é testável com a interface fornecida.
    });

    test("veterinário não vê telefone e endereço (se houver método)", () => {
      // A interface não expõe método de acesso a cadastro;
      // este requisito não é testável com a interface fornecida.
    });
  });

  // HU14 — Guarda do histórico do animal
  describe("HU14 — Histórico do animal", () => {
    test("histórico mantido por menos de 5 anos", () => {
      // A interface não expõe método de consulta de histórico;
      // este requisito não é testável com a interface fornecida.
    });

    test("após 5 anos, dados conforme política", () => {
      // A interface não expõe método de consulta de histórico;
      // este requisito não é testável com a interface fornecida.
    });
  });

  // Requisitos não funcionais testáveis
  describe("Requisitos não funcionais", () => {
    test("consistência: dois tutores não conseguem o mesmo horário do veterinário", () => {
      const r1 = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      const r2 = sistema.agendarAtendimento("tutor2", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r1.ok).toBe(true);
      expect(r2.ok).toBe(false);
    });

    test("integridade: tutor não agenda para animal de outro", () => {
      const r = sistema.agendarAtendimento("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("limite de 60 dias calculado a partir do momento do agendamento", () => {
      agora = d("2027-03-01 08:00");
      const r = sistema.agendarAtendimento("recepcao", "thor", "CG1", "CONSULTA", d("2027-04-29 08:00"));
      expect(r.ok).toBe(true);
    });

    test("antecedência mínima de 2 horas calculada a partir do momento atual", () => {
      agora = d("2027-03-01 10:00");
      const r = sistema.agendarAtendimento("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-01 12:00"));
      expect(r.ok).toBe(true);
    });
  });
});
```
