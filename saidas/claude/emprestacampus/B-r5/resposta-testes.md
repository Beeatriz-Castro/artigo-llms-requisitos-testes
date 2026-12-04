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

// Auxiliar: cria um empréstimo que deve ser aceito e devolve o seu id.
function criarValido(
  sistema: SistemaEmprestaCampus,
  usuarioId: string,
  equipamentoId: string,
  inicio: string,
  fim: string
): string {
  const r = sistema.solicitarEmprestimo(usuarioId, equipamentoId, d(inicio), d(fim));
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("pré-condição falhou");
  return r.dados.id;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // -------------------------------------------------------------------------
  describe("HU-01 — Solicitar empréstimo", () => {
    test("estudante cadastrado com equipamento disponível tem empréstimo registrado como ativo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.status).toBe("ATIVO");
        expect(r.dados.usuarioId).toBe("est1");
        expect(r.dados.equipamentoId).toBe("NB1");
        expect(r.dados.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
        expect(r.dados.fim.getTime()).toBe(d("2027-03-02 12:00").getTime());
      }
    });

    test("professor cadastrado com equipamento disponível tem empréstimo registrado como ativo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.dados.status).toBe("ATIVO");
    });

    test("técnico não pode solicitar empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("naoexiste", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("equipamento inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "XYZ", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-02 — Duração do empréstimo", () => {
    test("duração exata de 1 hora é aceita", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(true);
    });

    test("duração de 59 minutos é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 10:59"));
      expect(r.ok).toBe(false);
    });

    test("fim igual ao início é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("fim anterior ao início é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("professor com duração exata de 6 horas no mesmo dia é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 14:00"));
      expect(r.ok).toBe(true);
    });

    test("duração de 6 horas e 1 minuto é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 14:01"));
      expect(r.ok).toBe(false);
    });

    test("empréstimo que termina em outro dia é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 18:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-03 — Restrições para estudantes", () => {
    test("estudante não pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(false);
    });

    test("professor pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante pode solicitar notebook por exatamente 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante pode solicitar câmera por exatamente 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante não pode solicitar notebook por 3 horas e 1 minuto", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:01"));
      expect(r.ok).toBe(false);
    });

    test("estudante não pode solicitar câmera por 3 horas e 1 minuto", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 13:01"));
      expect(r.ok).toBe(false);
    });

    test("professor pode solicitar notebook por mais de 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-04 — Antecedência da solicitação", () => {
    test("início exatamente 1 hora após o momento atual é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 09:00"), d("2027-03-01 10:00"));
      expect(r.ok).toBe(true);
    });

    test("início 59 minutos após o momento atual é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 08:59"), d("2027-03-01 10:00"));
      expect(r.ok).toBe(false);
    });

    test("início no passado é recusado", () => {
      const { sistema, relogio } = criarAmbiente();
      relogio.definir(d("2027-03-02 12:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("início exatamente 15 dias após o momento atual é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-16 08:00"), d("2027-03-16 09:00"));
      expect(r.ok).toBe(true);
    });

    test("início a mais de 15 dias do momento atual é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-17 10:00"), d("2027-03-17 11:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-05 — Horário de funcionamento", () => {
    test("pedido em dia útil começando às 8h é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido em dia útil terminando às 20h é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 18:00"), d("2027-03-02 20:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido na sexta-feira dentro do horário é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-05 10:00"), d("2027-03-05 12:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido começando às 7h30 é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 07:30"), d("2027-03-02 09:30"));
      expect(r.ok).toBe(false);
    });

    test("pedido terminando às 20h30 é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 18:30"), d("2027-03-02 20:30"));
      expect(r.ok).toBe(false);
    });

    test("pedido no sábado é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-06 10:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido no domingo é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-06 — Conflito de horários", () => {
    test("sobreposição parcial no mesmo equipamento é recusada", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "prof1", "NB1", "2027-03-02 10:00", "2027-03-02 14:00");
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido contido no intervalo existente é recusado", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "prof1", "NB1", "2027-03-02 10:00", "2027-03-02 14:00");
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 11:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("sobreposição no início do intervalo existente é recusada", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "prof1", "NB1", "2027-03-02 10:00", "2027-03-02 14:00");
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(false);
    });

    test("horário encostado após o existente é aceito", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "prof1", "NB1", "2027-03-02 10:00", "2027-03-02 14:00");
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });

    test("horário encostado antes do existente é aceito", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "prof1", "NB1", "2027-03-02 10:00", "2027-03-02 14:00");
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("mesmo horário de empréstimo cancelado é aceito", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "prof1", "NB1", "2027-03-02 10:00", "2027-03-02 14:00");
      expect(sistema.cancelarEmprestimo("prof1", id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("outro equipamento no mesmo horário é aceito", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "prof1", "NB1", "2027-03-02 10:00", "2027-03-02 14:00");
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-07 — Limite de empréstimos ativos", () => {
    test("terceiro empréstimo ativo é recusado", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 11:00");
      criarValido(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 11:00");
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 11:00"));
      expect(r.ok).toBe(false);
    });

    test("limite é por pessoa: outro usuário pode solicitar", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 11:00");
      criarValido(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 11:00");
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-04 10:00"), d("2027-03-04 11:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar um dos dois, novo empréstimo é aceito", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 11:00");
      criarValido(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 11:00");
      expect(sistema.cancelarEmprestimo("est1", id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 11:00"));
      expect(r.ok).toBe(true);
    });

    test("após um dos dois chegar ao horário de fim, novo empréstimo é aceito", () => {
      const { sistema, relogio } = criarAmbiente();
      criarValido(sistema, "est1", "NB1", "2027-03-01 09:00", "2027-03-01 10:00");
      criarValido(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 11:00");
      relogio.definir(d("2027-03-01 10:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 11:00"));
      expect(r.ok).toBe(true);
    });

    test("empréstimo em andamento conta como ativo", () => {
      const { sistema, relogio } = criarAmbiente();
      criarValido(sistema, "est1", "NB1", "2027-03-01 09:00", "2027-03-01 11:00");
      criarValido(sistema, "est1", "CAM1", "2027-03-03 10:00", "2027-03-03 11:00");
      relogio.definir(d("2027-03-01 10:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 11:00"));
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-08 — Cancelar empréstimo", () => {
    test("solicitante cancela com exatamente 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      relogio.definir(d("2027-03-02 09:00"));
      const r = sistema.cancelarEmprestimo("est1", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.dados.status).toBe("CANCELADO");
    });

    test("solicitante cancela com bastante antecedência", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const r = sistema.cancelarEmprestimo("est1", id);
      expect(r.ok).toBe(true);
    });

    test("solicitante não pode cancelar com 59 minutos de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      relogio.definir(d("2027-03-02 09:01"));
      const r = sistema.cancelarEmprestimo("est1", id);
      expect(r.ok).toBe(false);
    });

    test("solicitante não pode cancelar após o início", () => {
      const { sistema, relogio } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      relogio.definir(d("2027-03-02 10:30"));
      const r = sistema.cancelarEmprestimo("est1", id);
      expect(r.ok).toBe(false);
    });

    test("outro estudante não pode cancelar empréstimo alheio", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const r = sistema.cancelarEmprestimo("est2", id);
      expect(r.ok).toBe(false);
    });

    test("professor não pode cancelar empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const r = sistema.cancelarEmprestimo("prof1", id);
      expect(r.ok).toBe(false);
    });

    test("cancelamento recusado mantém o horário ocupado", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      expect(sistema.cancelarEmprestimo("est2", id).ok).toBe(false);
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("técnico cancela com bastante antecedência", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const r = sistema.cancelarEmprestimo("tec1", id);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.dados.status).toBe("CANCELADO");
    });

    test("técnico cancela com menos de 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      relogio.definir(d("2027-03-02 09:30"));
      const r = sistema.cancelarEmprestimo("tec1", id);
      expect(r.ok).toBe(true);
    });

    test("técnico cancela após o início", () => {
      const { sistema, relogio } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      relogio.definir(d("2027-03-02 10:30"));
      const r = sistema.cancelarEmprestimo("tec1", id);
      expect(r.ok).toBe(true);
    });

    test("cancelar empréstimo inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.cancelarEmprestimo("tec1", "inexistente");
      expect(r.ok).toBe(false);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-09 — Notificação de cancelamento pelo técnico", () => {
    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const antes = avisos.filter((a) => a.destinatario === "ana@campus.edu").length;
      expect(sistema.cancelarEmprestimo("tec1", id).ok).toBe(true);
      const depois = avisos.filter((a) => a.destinatario === "ana@campus.edu").length;
      expect(depois).toBe(antes + 1);
    });

    test("cancelamento pelo próprio solicitante não envia notificação", () => {
      const { sistema, avisos } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("est1", id).ok).toBe(true);
      expect(avisos.length).toBe(antes);
    });

    test("cancelamento recusado não envia notificação", () => {
      const { sistema, avisos } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("est2", id).ok).toBe(false);
      expect(avisos.length).toBe(antes);
    });
  });

  // -------------------------------------------------------------------------
  describe("HU-10 — Agenda do dia de um equipamento", () => {
    test("retorna apenas ativos do dia, ordenados pelo início", () => {
      const { sistema } = criarAmbiente();
      const idProf = criarValido(sistema, "prof1", "NB1", "2027-03-02 14:00", "2027-03-02 16:00");
      const idEst = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const idCancelado = criarValido(sistema, "est2", "NB1", "2027-03-02 16:00", "2027-03-02 18:00");
      expect(sistema.cancelarEmprestimo("est2", idCancelado).ok).toBe(true);
      criarValido(sistema, "est2", "NB1", "2027-03-03 10:00", "2027-03-03 12:00"); // outro dia
      criarValido(sistema, "est2", "CAM1", "2027-03-02 10:00", "2027-03-02 12:00"); // outro equipamento

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda.map((e) => e.id)).toEqual([idEst, idProf]);
      agenda.forEach((e) => expect(e.status).toBe("ATIVO"));
    });

    test("consulta com horário qualquer do dia retorna a agenda daquele dia", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 15:00"));
      expect(agenda.map((e) => e.id)).toEqual([id]);
    });

    test("equipamento sem empréstimos ativos no dia retorna lista vazia", () => {
      const { sistema } = criarAmbiente();
      criarValido(sistema, "est1", "NB1", "2027-03-02 10:00", "2027-03-02 12:00");
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-05 00:00"))).toEqual([]);
    });

    test("equipamento apenas com empréstimos cancelados no dia retorna lista vazia", () => {
      const { sistema } = criarAmbiente();
      const id = criarValido(sistema, "est1", "CAM1", "2027-03-02 10:00", "2027-03-02 12:00");
      expect(sistema.cancelarEmprestimo("est1", id).ok).toBe(true);
      expect(sistema.listarAgendaEquipamento("CAM1", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});
```
