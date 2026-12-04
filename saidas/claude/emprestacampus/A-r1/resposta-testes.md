```typescript
// arquivo: testes/sistema-emprestacampus.test.ts
import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Equipamento, Notificador, Relogio, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
export function d(texto: string): Date {
  const [data, hora] = texto.split(" ");
  const [ano, mes, dia] = data.split("-").map(Number);
  const [h, m] = (hora ?? "00:00").split(":").map(Number);
  return new Date(ano, mes - 1, dia, h, m, 0, 0);
}

// Monta o sistema com os dados de exemplo. O momento atual começa em segunda-feira,
// 1º de março de 2027, 8h. Para "avançar o tempo", use relogio.definir(d("2027-03-02 10:00")).
// Os e-mails enviados ficam registrados em "avisos".
export function criarAmbiente(agoraInicial: Date = d("2027-03-01 08:00")) {
  let atual = new Date(agoraInicial.getTime());

  const relogio: Relogio & { definir(novaData: Date): void } = {
    agora: () => new Date(atual.getTime()),
    definir: (novaData: Date) => {
      atual = new Date(novaData.getTime());
    },
  };

  const avisos: Array<{ destinatario: string; assunto: string; mensagem: string }> = [];
  const notificador: Notificador = {
    enviar: (destinatario, assunto, mensagem) => {
      avisos.push({ destinatario, assunto, mensagem });
    },
  };

  const usuarios: Usuario[] = [
    { id: "est1", nome: "Ana", perfil: "ESTUDANTE", email: "ana@campus.edu" },
    { id: "est2", nome: "Bruno", perfil: "ESTUDANTE", email: "bruno@campus.edu" },
    { id: "prof1", nome: "Carlos", perfil: "PROFESSOR", email: "carlos@campus.edu" },
    { id: "tec1", nome: "Diego", perfil: "TECNICO", email: "diego@campus.edu" },
  ];

  const equipamentos: Equipamento[] = [
    { id: "NB1", nome: "Notebook Dell 01", categoria: "NOTEBOOK" },
    { id: "CAM1", nome: "Câmera Canon 01", categoria: "CAMERA" },
    { id: "PROJ1", nome: "Projetor Epson 01", categoria: "PROJETOR" },
  ];

  const sistema = new SistemaEmprestaCampus({
    usuarios,
    equipamentos,
    notificador,
    relogio,
  });

  return { sistema, relogio, avisos };
}

// ---------------------------------------------------------------------------
// Escreva seus testes abaixo.
// - Cada teste deve verificar um requisito ou critério que você escreveu na Tarefa 1.
// - Verifique sucesso ou falha pelo campo "ok":
//     expect(resultado.ok).toBe(true);   ou   expect(resultado.ok).toBe(false);
// - Não teste o texto das mensagens de erro (ele não é padronizado).
// ---------------------------------------------------------------------------

// Momento inicial: segunda-feira, 01/03/2027, 08h.
// 02/03 = terça, 03/03 = quarta, 04/03 = quinta, 05/03 = sexta,
// 06/03 = sábado, 07/03 = domingo.

function criarEmprestimo(
  sistema: SistemaEmprestaCampus,
  usuarioId: string,
  equipamentoId: string,
  inicio: string,
  fim: string
) {
  const r = sistema.solicitarEmprestimo(usuarioId, equipamentoId, d(inicio), d(fim));
  if (!r.ok) {
    throw new Error(`Falha na preparação do teste: ${inicio} - ${fim}`);
  }
  return r.dados;
}

describe("EmprestaCampus", () => {
  describe("HU01: Solicitar empréstimo", () => {
    test("aceita pedido válido de estudante e registra os dados do empréstimo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.usuarioId).toBe("est1");
        expect(r.dados.equipamentoId).toBe("NB1");
        expect(r.dados.inicio.getTime()).toBe(d("2027-03-03 10:00").getTime());
        expect(r.dados.fim.getTime()).toBe(d("2027-03-03 12:00").getTime());
        expect(r.dados.status).toBe("ATIVO");
      }
    });

    test("empréstimo aceito aparece na agenda do equipamento", () => {
      const { sistema } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 00:00"));
      expect(agenda.map((e) => e.id)).toContain(emp.id);
    });

    test("recusa pedido com retirada e devolução em dias diferentes", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-03 18:00"), d("2027-03-04 09:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido com duração menor que 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 10:30"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido com devolução antes da retirada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 12:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido com duração de 1 hora", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa professor que pede mais de 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-03 09:00"), d("2027-03-03 16:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita professor que pede 6 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-03 09:00"), d("2027-03-03 15:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa estudante que pede mais de 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 09:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita estudante que pede 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 09:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa usuário inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("ninguem", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa equipamento inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "XYZ", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU02: Respeitar a antecedência", () => {
    test("recusa retirada a menos de 1 hora do momento do pedido", () => {
      const { sistema } = criarAmbiente(d("2027-03-03 09:30"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa retirada no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-03 14:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita retirada com mais de 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-03 08:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("recusa retirada a mais de 15 dias do momento do pedido", () => {
      const { sistema } = criarAmbiente();
      // 17/03/2027 é quarta-feira, 16 dias depois
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-17 10:00"), d("2027-03-17 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita retirada dentro de 15 dias", () => {
      const { sistema } = criarAmbiente();
      // 15/03/2027 é segunda-feira, 14 dias depois
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-15 10:00"), d("2027-03-15 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU03: Respeitar o horário do setor", () => {
    test("recusa pedido para sábado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-06 10:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido para domingo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa retirada antes das 8h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 07:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa devolução depois das 20h", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 19:00"), d("2027-03-03 21:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido começando às 8h em dia útil", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita pedido terminando às 20h em dia útil", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-05 18:00"), d("2027-03-05 20:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU04: Restringir projetor a professores", () => {
    test("recusa estudante pedindo projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita estudante pedindo notebook", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita estudante pedindo câmera", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita professor pedindo projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("professor pedindo projetor continua sujeito às outras regras", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-06 10:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU05: Impedir conflito de horário", () => {
    test("recusa pedido que se sobrepõe a empréstimo existente", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 11:00"), d("2027-03-03 13:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido contido dentro de empréstimo existente", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "prof1", "NB1", "2027-03-03 09:00", "2027-03-03 14:00");
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido com horário idêntico", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("aceita pedido que começa exatamente quando o anterior termina", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 12:00", "2027-03-03 14:00");
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 14:00"), d("2027-03-03 16:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita pedido que termina exatamente quando o seguinte começa", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 14:00", "2027-03-03 16:00");
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 12:00"), d("2027-03-03 14:00"));
      expect(r.ok).toBe(true);
    });

    test("aceita mesmo horário em equipamento diferente", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });

    test("horário de empréstimo cancelado é tratado como livre", () => {
      const { sistema } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU06: Limitar empréstimos ativos por pessoa", () => {
    test("recusa terceiro empréstimo com 2 ativos", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      criarEmprestimo(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });

    test("limite vale também para professor", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "prof1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      criarEmprestimo(sistema, "prof1", "PROJ1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });

    test("limite é por pessoa: outro usuário pode pedir", () => {
      const { sistema } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      criarEmprestimo(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar um, pode pedir outro", () => {
      const { sistema } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      criarEmprestimo(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após o horário de um terminar, pode pedir outro", () => {
      const { sistema, relogio } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      criarEmprestimo(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 12:00");
      relogio.definir(d("2027-03-02 14:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("empréstimo em andamento conta como ativo", () => {
      const { sistema, relogio } = criarAmbiente();
      criarEmprestimo(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      criarEmprestimo(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 12:00");
      relogio.definir(d("2027-03-02 11:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU07: Cancelar o próprio empréstimo", () => {
    test("solicitante cancela com mais de 1 hora de antecedência, sem e-mail", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.cancelarEmprestimo("est1", emp.id);
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.status).toBe("CANCELADO");
      }
      expect(avisos).toHaveLength(0);
    });

    test("bloqueia cancelamento pelo solicitante a menos de 1 hora da retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      relogio.definir(d("2027-03-03 09:30"));
      const r = sistema.cancelarEmprestimo("est1", emp.id);
      expect(r.ok).toBe(false);
    });

    test("cancelamento bloqueado mantém o horário ocupado", () => {
      const { sistema, relogio } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 12:00", "2027-03-03 14:00");
      relogio.definir(d("2027-03-03 11:30"));
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(false);
      relogio.definir(d("2027-03-02 08:00"));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 12:00"), d("2027-03-03 14:00"));
      expect(r.ok).toBe(false);
    });

    test("solicitante não pode cancelar empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.cancelarEmprestimo("est2", emp.id);
      expect(r.ok).toBe(false);
    });

    test("professor não pode cancelar empréstimo de estudante", () => {
      const { sistema } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.cancelarEmprestimo("prof1", emp.id);
      expect(r.ok).toBe(false);
    });

    test("recusa cancelamento de empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.cancelarEmprestimo("est1", "nao-existe");
      expect(r.ok).toBe(false);
    });
  });

  describe("HU08: Cancelamento pelo técnico", () => {
    test("técnico cancela empréstimo com antecedência e solicitante recebe e-mail", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const r = sistema.cancelarEmprestimo("tec1", emp.id);
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.status).toBe("CANCELADO");
      }
      expect(avisos.length).toBeGreaterThanOrEqual(1);
      expect(avisos.some((a) => a.destinatario === "ana@campus.edu")).toBe(true);
    });

    test("técnico cancela mesmo faltando menos de 1 hora para a retirada", () => {
      const { sistema, relogio, avisos } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "prof1", "PROJ1", "2027-03-03 10:00", "2027-03-03 12:00");
      relogio.definir(d("2027-03-03 09:30"));
      const r = sistema.cancelarEmprestimo("tec1", emp.id);
      expect(r.ok).toBe(true);
      expect(avisos.some((a) => a.destinatario === "carlos@campus.edu")).toBe(true);
    });

    test("e-mail do cancelamento pelo técnico não vai para outro usuário", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est2", "CAM1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
      expect(avisos.some((a) => a.destinatario === "bruno@campus.edu")).toBe(true);
      expect(avisos.some((a) => a.destinatario === "ana@campus.edu")).toBe(false);
    });

    test("horário cancelado pelo técnico fica livre", () => {
      const { sistema } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU09: Agenda do dia por equipamento", () => {
    test("lista os empréstimos do dia em ordem crescente de horário", () => {
      const { sistema } = criarAmbiente();
      const e3 = criarEmprestimo(sistema, "prof1", "NB1", "2027-03-03 15:00", "2027-03-03 17:00");
      const e1 = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 08:00", "2027-03-03 10:00");
      const e2 = criarEmprestimo(sistema, "est2", "NB1", "2027-03-03 11:00", "2027-03-03 13:00");
      const agenda = sistema
        .listarAgendaEquipamento("NB1", d("2027-03-03 00:00"))
        .filter((e) => e.status === "ATIVO");
      expect(agenda.map((e) => e.id)).toEqual([e1.id, e2.id, e3.id]);
    });

    test("não inclui empréstimos de outros dias", () => {
      const { sistema } = criarAmbiente();
      const outroDia = criarEmprestimo(sistema, "est1", "NB1", "2027-03-04 10:00", "2027-03-04 12:00");
      const mesmoDia = criarEmprestimo(sistema, "est2", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const ids = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 00:00")).map((e) => e.id);
      expect(ids).toContain(mesmoDia.id);
      expect(ids).not.toContain(outroDia.id);
    });

    test("não inclui empréstimos de outros equipamentos", () => {
      const { sistema } = criarAmbiente();
      const doNotebook = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const daCamera = criarEmprestimo(sistema, "est2", "CAM1", "2027-03-03 10:00", "2027-03-03 12:00");
      const ids = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 00:00")).map((e) => e.id);
      expect(ids).toContain(doNotebook.id);
      expect(ids).not.toContain(daCamera.id);
    });

    test("agenda de dia sem empréstimos ativos não tem empréstimos ativos", () => {
      const { sistema } = criarAmbiente();
      const agenda = sistema
        .listarAgendaEquipamento("CAM1", d("2027-03-05 00:00"))
        .filter((e) => e.status === "ATIVO");
      expect(agenda).toHaveLength(0);
    });

    test("agenda aceita qualquer horário do dia como data de consulta", () => {
      const { sistema } = criarAmbiente();
      const emp = criarEmprestimo(sistema, "est1", "NB1", "2027-03-03 10:00", "2027-03-03 12:00");
      const ids = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 15:00")).map((e) => e.id);
      expect(ids).toContain(emp.id);
    });
  });

  describe("HU11: Técnico não solicita empréstimo", () => {
    test("recusa pedido de notebook feito por técnico", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });

    test("recusa pedido de projetor feito por técnico", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "PROJ1", d("2027-03-03 10:00"), d("2027-03-03 12:00"));
      expect(r.ok).toBe(false);
    });
  });
});
```
