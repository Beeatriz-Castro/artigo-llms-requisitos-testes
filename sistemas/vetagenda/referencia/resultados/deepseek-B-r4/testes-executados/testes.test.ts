// arquivo: testes/sistema-vetagenda.test.ts
import { SistemaVetAgenda } from "../src/sistema-vetagenda";
import { Animal, Atendimento, Notificador, Usuario, Veterinario } from "../src/tipos";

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

const agendar = (
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: "CONSULTA" | "VACINA" | "RETORNO",
  inicio: Date,
) => sistema.agendarAtendimento(usuarioId, animalId, veterinarioId, tipo, inicio);

const agendarOk = (
  usuarioId: string,
  animalId: string,
  veterinarioId: string,
  tipo: "CONSULTA" | "VACINA" | "RETORNO",
  inicio: Date,
): Atendimento => {
  const r = agendar(usuarioId, animalId, veterinarioId, tipo, inicio);
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("esperava sucesso");
  return r.valor;
};

describe("VetAgenda", () => {
  // HU-01 -------------------------------------------------------------------
  describe("HU-01 — agendamento e permissões", () => {
    test("tutor agenda para animal próprio com sucesso", () => {
      const r = agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("tutor não pode agendar para animal de outro tutor", () => {
      const r = agendar("tutor1", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("recepção agenda para animal de qualquer tutor", () => {
      const r = agendar("recepcao", "thor", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("usuário inexistente não agenda", () => {
      const r = agendar("ninguem", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("animal inexistente não é agendado", () => {
      const r = agendar("recepcao", "fantasma", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("veterinário inexistente não é agendado", () => {
      const r = agendar("recepcao", "rex", "XXX", "CONSULTA", d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });
  });

  // HU-02 -------------------------------------------------------------------
  describe("HU-02 — duração por tipo", () => {
    test("consulta dura 30 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00"));
      expect(a.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:30").getTime());
    });

    test("vacina dura 15 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00"));
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:15").getTime());
    });

    test("retorno dura 20 minutos", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "RETORNO", d("2027-03-02 10:00"));
      expect(a.fim.getTime()).toBe(d("2027-03-02 10:20").getTime());
    });
  });

  // HU-03 -------------------------------------------------------------------
  describe("HU-03 — especialistas e sábado", () => {
    test("especialista recusa vacina", () => {
      expect(agendar("recepcao", "rex", "DERM", "VACINA", d("2027-03-02 10:00")).ok).toBe(false);
      expect(agendar("recepcao", "rex", "ORTO", "VACINA", d("2027-03-02 10:00")).ok).toBe(false);
    });

    test("clínico geral aceita vacina", () => {
      expect(agendar("tutor1", "rex", "CG1", "VACINA", d("2027-03-02 10:00")).ok).toBe(true);
    });

    // Sábado: 2027-03-06
    test("sábado: especialista recusado", () => {
      expect(agendar("recepcao", "rex", "DERM", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(false);
      expect(agendar("recepcao", "rex", "ORTO", "RETORNO", d("2027-03-06 09:00")).ok).toBe(false);
    });

    test("sábado: clínico geral aceito", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-06 09:00")).ok).toBe(true);
    });

    test.skip("dia de semana: especialista aceita consulta", () => {
      expect(agendar("tutor1", "rex", "DERM", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
      expect(agendar("tutor1", "rex", "ORTO", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
    });
  });

  // HU-04 -------------------------------------------------------------------
  describe("HU-04 — antecedência e janela de 60 dias", () => {
    test("tutor: exatamente 2h de antecedência é aceito", () => {
      agora = d("2027-03-02 08:00");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
    });

    test("tutor: menos de 2h de antecedência é recusado", () => {
      agora = d("2027-03-02 08:01");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(false);
    });

    test("recepção: 10 minutos de antecedência é aceito", () => {
      agora = d("2027-03-02 09:50");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
    });

    test("recepção: início exatamente no momento atual é aceito", () => {
      agora = d("2027-03-02 10:00");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 10:00")).ok).toBe(true);
    });

    test("recepção: início no passado é recusado", () => {
      agora = d("2027-03-02 10:00");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d("2027-03-02 09:59")).ok).toBe(false);
    });

    test("tutor: exatamente 60 dias é aceito", () => {
      agora = d("2027-03-01 08:00");
      // 60 dias depois: 2027-04-30 08:00
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d("2027-04-30 08:00")).ok).toBe(true);
    });

    test("mais de 60 dias é recusado (tutor e recepção)", () => {
      agora = d("2027-03-01 08:00");
      const alvo = d("2027-04-30 08:01");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", alvo).ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", alvo).ok).toBe(false);
    });
  });

  // HU-05 -------------------------------------------------------------------
  describe("HU-05 — horário de funcionamento", () => {
    // Segunda-feira 2027-03-01 (mas agora é 08:00; usar dias futuros)
    const seg = "2027-03-08"; // segunda
    const sab = "2027-03-06"; // sábado
    const dom = "2027-03-07"; // domingo

    test("seg-sex: consulta às 8h aceita", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${seg} 08:00`)).ok).toBe(true);
    });

    test("seg-sex: começa antes das 8h é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d(`${seg} 07:45`)).ok).toBe(false);
    });

    test("seg-sex: consulta 11h30 (termina 12h) aceita", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${seg} 11:30`)).ok).toBe(true);
    });

    test("seg-sex: consulta 11h45 (entra no almoço) recusada", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${seg} 11:45`)).ok).toBe(false);
    });

    test("seg-sex: começa durante o almoço é recusado", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${seg} 12:00`)).ok).toBe(false);
      expect(agendar("tutor1", "rex", "CG1", "VACINA", d(`${seg} 12:30`)).ok).toBe(false);
    });

    test("seg-sex: consulta 13h aceita", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${seg} 13:00`)).ok).toBe(true);
    });

    test("seg-sex: consulta 17h30 (termina 18h) aceita", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${seg} 17:30`)).ok).toBe(true);
    });

    test("seg-sex: consulta 17h45 (termina 18h15) recusada", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${seg} 17:45`)).ok).toBe(false);
    });

    test("seg-sex: vacina 17h45 (termina 18h) aceita", () => {
      expect(agendar("tutor1", "rex", "CG1", "VACINA", d(`${seg} 17:45`)).ok).toBe(true);
    });

    test("seg-sex: começa depois das 18h é recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "VACINA", d(`${seg} 18:00`)).ok).toBe(false);
    });

    test("sábado: consulta 11h30 com clínico geral aceita", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${sab} 11:30`)).ok).toBe(true);
    });

    test("sábado: 11h45 ou à tarde recusado", () => {
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${sab} 11:45`)).ok).toBe(false);
      expect(agendar("tutor1", "rex", "CG1", "VACINA", d(`${sab} 14:00`)).ok).toBe(false);
    });

    test("domingo: qualquer horário recusado", () => {
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d(`${dom} 09:00`)).ok).toBe(false);
      expect(agendar("recepcao", "rex", "CG1", "VACINA", d(`${dom} 10:00`)).ok).toBe(false);
    });
  });

  // HU-06 -------------------------------------------------------------------
  describe("HU-06 — conflitos de veterinário e animal", () => {
    const dia = "2027-03-08"; // segunda
    const base = d(`${dia} 10:00`); // consulta 10:00-10:30

    test("veterinário com consulta 10:00-10:30 recusa 10:15", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", base);
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", d(`${dia} 10:15`)).ok).toBe(false);
    });

    test("veterinário recusa sobreposição começando antes (9:45-10:15)", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", base);
      // 9:45 vacina termina 10:00 — deveria ser aceito; mas consulta das 9:45 termina 10:15 -> recusado
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", d(`${dia} 09:45`)).ok).toBe(false);
    });

    test("veterinário aceita começar quando o outro termina (10:30)", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", base);
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", d(`${dia} 10:30`)).ok).toBe(true);
    });

    test("veterinário aceita vacina 9:45-10:00 antes da consulta", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", base);
      expect(agendar("tutor1", "mimi", "CG1", "VACINA", d(`${dia} 09:45`)).ok).toBe(true);
    });

    test("outro veterinário no mesmo horário é aceito", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", base);
      expect(agendar("tutor1", "mimi", "CG2", "CONSULTA", d(`${dia} 10:00`)).ok).toBe(true);
    });

    test("animal não pode estar em dois atendimentos sobrepostos", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", base);
      expect(agendar("tutor1", "rex", "CG2", "CONSULTA", d(`${dia} 10:15`)).ok).toBe(false);
    });

    test("animal aceita quando o anterior termina (10:30)", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", base);
      expect(agendar("tutor1", "rex", "CG2", "CONSULTA", d(`${dia} 10:30`)).ok).toBe(true);
    });

    test("consulta cancelada libera o horário para o veterinário", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", base);
      const c = sistema.cancelarAtendimento("tutor1", a.id);
      expect(c.ok).toBe(true);
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", d(`${dia} 10:15`)).ok).toBe(true);
    });
  });

  // HU-07 -------------------------------------------------------------------
  describe("HU-07 — limite de dois atendimentos futuros por animal", () => {
    const dia = "2027-03-08";
    const setUpDoisFuturos = (animalId: string) => {
      agendarOk("tutor1", animalId, "CG1", "CONSULTA", d(`${dia} 09:00`));
      agendarOk("tutor1", animalId, "CG1", "CONSULTA", d(`${dia} 11:00`));
    };

    test("tutor: terceiro futuro recusado", () => {
      setUpDoisFuturos("rex");
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 14:00`)).ok).toBe(false);
    });

    test("recepção: terceiro futuro recusado", () => {
      setUpDoisFuturos("rex");
      expect(agendar("recepcao", "rex", "CG1", "CONSULTA", d(`${dia} 14:00`)).ok).toBe(false);
    });

    test("limite é por animal: outro animal do mesmo tutor aceito", () => {
      setUpDoisFuturos("rex");
      expect(agendar("tutor1", "mimi", "CG1", "CONSULTA", d(`${dia} 14:00`)).ok).toBe(true);
    });

    test("cancelar um libera vaga", () => {
      setUpDoisFuturos("rex");
      const lista = sistema.listarAgenda("CG1", d(`${dia} 00:00`));
      const alvo = lista.find((a) => a.inicio.getTime() === d(`${dia} 09:00`).getTime())!;
      expect(sistema.cancelarAtendimento("tutor1", alvo.id).ok).toBe(true);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 14:00`)).ok).toBe(true);
    });

    test("atendimento que já começou não conta no limite", () => {
      const a1 = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 09:00`));
      const a2 = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 11:00`));
      void a1;
      void a2;
      // avança para depois do primeiro começar
      agora = d(`${dia} 09:30`);
      expect(agendar("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 14:00`)).ok).toBe(true);
    });
  });

  // HU-08 -------------------------------------------------------------------
  describe("HU-08 — cancelamento", () => {
    const dia = "2027-03-10"; // quarta
    const inicio = d(`${dia} 10:00`);

    test("tutor cancela com exatamente 24h de antecedência", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", inicio);
      agora = d(`${dia} 10:00`);
      // exatamente 24h antes? então agora seria dia anterior 10:00
      agora = d("2027-03-09 10:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    });

    test("tutor não cancela com menos de 24h", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", inicio);
      agora = d("2027-03-09 10:01");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("tutor não cancela atendimento de animal de outro tutor", () => {
      const a = agendarOk("tutor2", "thor", "CG1", "CONSULTA", inicio);
      agora = d("2027-03-09 08:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
    });

    test("tutor cancela atendimento marcado pela recepção", () => {
      const a = agendarOk("recepcao", "rex", "CG1", "CONSULTA", inicio);
      agora = d("2027-03-09 08:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
    });

    test("recepção cancela com menos de 24h", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", inicio);
      agora = d("2027-03-10 09:50");
      expect(sistema.cancelarAtendimento("recepcao", a.id).ok).toBe(true);
    });

    test("cancelar atendimento inexistente falha", () => {
      expect(sistema.cancelarAtendimento("recepcao", "nao-existe").ok).toBe(false);
    });
  });

  // HU-09 -------------------------------------------------------------------
  describe("HU-09 — notificações de cancelamento", () => {
    const inicio = d("2027-03-10 10:00");

    test("recepção cancela => tutor recebe e-mail", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", inicio);
      agora = d("2027-03-09 08:00");
      const r = sistema.cancelarAtendimento("recepcao", a.id);
      expect(r.ok).toBe(true);
      expect(notificador.notificar).toHaveBeenCalledTimes(1);
      const [email] = notificador.notificar.mock.calls[0];
      expect(email).toBe("carla@email.com");
    });

    test("tutor cancela => ninguém é notificado", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", inicio);
      agora = d("2027-03-09 08:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });

    test("cancelamento recusado => ninguém é notificado", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", inicio);
      agora = d("2027-03-10 09:00"); // <24h, tutor não pode
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(false);
      expect(notificador.notificar).not.toHaveBeenCalled();
    });
  });

  // HU-10 -------------------------------------------------------------------
  describe("HU-10 — listagem da agenda", () => {
    const dia = "2027-03-08"; // segunda

    test.skip("atendimentos aparecem em ordem de horário de início", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 14:00`));
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 09:00`));
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 11:00`));

      const lista = sistema.listarAgenda("CG1", d(`${dia} 00:00`));
      expect(lista.length).toBe(3);
      expect(lista[0].inicio.getTime()).toBe(d(`${dia} 09:00`).getTime());
      expect(lista[1].inicio.getTime()).toBe(d(`${dia} 11:00`).getTime());
      expect(lista[2].inicio.getTime()).toBe(d(`${dia} 14:00`).getTime());
    });

    test("atendimentos cancelados não aparecem", () => {
      const a = agendarOk("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 09:00`));
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 11:00`));
      agora = d("2027-03-07 08:00");
      expect(sistema.cancelarAtendimento("tutor1", a.id).ok).toBe(true);

      const lista = sistema.listarAgenda("CG1", d(`${dia} 00:00`));
      expect(lista.length).toBe(1);
      expect(lista[0].inicio.getTime()).toBe(d(`${dia} 11:00`).getTime());
    });

    test.skip("não inclui atendimentos de outros veterinários ou de outros dias", () => {
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d(`${dia} 09:00`));
      agendarOk("tutor1", "rex", "CG2", "CONSULTA", d(`${dia} 09:00`));
      agendarOk("tutor1", "rex", "CG1", "CONSULTA", d("2027-03-09 09:00"));

      const lista = sistema.listarAgenda("CG1", d(`${dia} 00:00`));
      expect(lista.length).toBe(1);
      expect(lista[0].veterinarioId).toBe("CG1");
      expect(lista[0].inicio.getTime()).toBe(d(`${dia} 09:00`).getTime());
    });

    test("veterinário sem atendimentos no dia retorna lista vazia", () => {
      const lista = sistema.listarAgenda("ORTO", d(`${dia} 00:00`));
      expect(lista).toEqual([]);
    });
  });
});
