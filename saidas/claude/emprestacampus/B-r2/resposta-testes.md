```typescript
// arquivo: testes/sistema-emprestacampus.test.ts
import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Emprestimo, Equipamento, Notificador, Relogio, Resultado, Usuario } from "../src/tipos";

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

// Extrai o empréstimo de um resultado de sucesso (falha o teste se não for sucesso).
function emprestimoDe(resultado: Resultado<Emprestimo>): Emprestimo {
  expect(resultado.ok).toBe(true);
  if (!resultado.ok) throw new Error("Resultado esperado era sucesso");
  return resultado.dados;
}

// ---------------------------------------------------------------------------
// Testes
// Datas de referência: 01/03/2027 = segunda; 02/03 = terça; 03/03 = quarta;
// 06/03 = sábado; 07/03 = domingo; 16/03 = terça.
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  describe("HU-01 — Solicitar empréstimo", () => {
    test("estudante solicita empréstimo válido e ele fica ativo", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      const e = emprestimoDe(r);
      expect(e.status).toBe("ATIVO");
      expect(e.usuarioId).toBe("est1");
      expect(e.equipamentoId).toBe("NB1");
      expect(e.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
      expect(e.fim.getTime()).toBe(d("2027-03-02 12:00").getTime());
    });

    test("professor solicita empréstimo válido e ele fica ativo", () => {
      const { sistema } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      expect(e.status).toBe("ATIVO");
    });

    test("técnico não pode solicitar empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });
  });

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

    test("professor com duração exata de 6 horas é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });

    test("professor com duração de 6 horas e 1 minuto é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 16:01"));
      expect(r.ok).toBe(false);
    });

    test("empréstimo que termina em outro dia é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 19:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-03 — Restrições para estudantes", () => {
    test("estudante não pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("professor pode solicitar projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante solicita notebook por exatamente 3 horas e é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante solicita câmera por exatamente 3 horas e é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante solicita notebook por 3 horas e 1 minuto e é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:01"));
      expect(r.ok).toBe(false);
    });

    test("estudante solicita câmera por 3 horas e 1 minuto e é recusado", () => {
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

  describe("HU-04 — Antecedência da solicitação", () => {
    test("início exatamente 1 hora após o momento atual é aceito", () => {
      const { sistema } = criarAmbiente(); // agora: 01/03 08:00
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
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(false);
    });

    test("início exatamente 15 dias após o momento atual é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-16 08:00"), d("2027-03-16 09:00"));
      expect(r.ok).toBe(true);
    });

    test("início a mais de 15 dias do momento atual é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-16 08:01"), d("2027-03-16 09:01"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-05 — Horário de funcionamento", () => {
    test("início às 8h em dia útil é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("fim às 20h em dia útil é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 18:00"), d("2027-03-02 20:00"));
      expect(r.ok).toBe(true);
    });

    test("sexta-feira em horário válido é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-05 10:00"), d("2027-03-05 12:00"));
      expect(r.ok).toBe(true);
    });

    test("início antes das 8h (7h30) é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 07:30"), d("2027-03-02 09:30"));
      expect(r.ok).toBe(false);
    });

    test("fim depois das 20h (20h30) é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 18:30"), d("2027-03-02 20:30"));
      expect(r.ok).toBe(false);
    });

    test("pedido para sábado é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-06 10:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido para domingo é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-06 — Conflito de horários", () => {
    test("sobreposição parcial no mesmo equipamento é recusada", () => {
      const { sistema } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00"));
      expect(r.ok).toBe(false);
    });

    test("intervalo contido no empréstimo existente é recusado", () => {
      const { sistema } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 11:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(false);
    });

    test("sobreposição no início do empréstimo existente é recusada", () => {
      const { sistema } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(false);
    });

    test("horário encostado depois do existente é aceito", () => {
      const { sistema } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });

    test("horário encostado antes do existente é aceito", () => {
      const { sistema } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("mesmo horário após cancelamento do empréstimo anterior é aceito", () => {
      const { sistema } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00"))
      );
      expect(sistema.cancelarEmprestimo("prof1", e.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("mesmo horário em outro equipamento é aceito", () => {
      const { sistema } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00")));
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 11:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU-07 — Limite de empréstimos ativos", () => {
    test("terceiro empréstimo ativo é recusado", () => {
      const { sistema } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      emprestimoDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });

    test("limite é por pessoa: outro usuário pode solicitar", () => {
      const { sistema } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      emprestimoDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar um dos dois, novo empréstimo é aceito", () => {
      const { sistema } = criarAmbiente();
      const e1 = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      emprestimoDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      expect(sistema.cancelarEmprestimo("est1", e1.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após o horário de fim de um deles, novo empréstimo é aceito", () => {
      const { sistema, relogio } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      emprestimoDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      relogio.definir(d("2027-03-02 12:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("empréstimo em andamento ainda conta para o limite", () => {
      const { sistema, relogio } = criarAmbiente();
      emprestimoDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      emprestimoDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      relogio.definir(d("2027-03-02 11:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU-08 — Cancelar empréstimo", () => {
    test("solicitante cancela com mais de 1 hora de antecedência", () => {
      const { sistema } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const r = sistema.cancelarEmprestimo("est1", e.id);
      const c = emprestimoDe(r);
      expect(c.status).toBe("CANCELADO");
    });

    test("solicitante cancela com exatamente 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      relogio.definir(d("2027-03-02 09:00"));
      expect(sistema.cancelarEmprestimo("est1", e.id).ok).toBe(true);
    });

    test("solicitante com 59 minutos de antecedência não pode cancelar", () => {
      const { sistema, relogio } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      relogio.definir(d("2027-03-02 09:01"));
      expect(sistema.cancelarEmprestimo("est1", e.id).ok).toBe(false);
    });

    test("outro usuário (não técnico) não pode cancelar empréstimo alheio", () => {
      const { sistema } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      expect(sistema.cancelarEmprestimo("est2", e.id).ok).toBe(false);
      expect(sistema.cancelarEmprestimo("prof1", e.id).ok).toBe(false);
    });

    test("técnico cancela qualquer empréstimo com antecedência", () => {
      const { sistema } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const c = emprestimoDe(sistema.cancelarEmprestimo("tec1", e.id));
      expect(c.status).toBe("CANCELADO");
    });

    test("técnico cancela com menos de 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      relogio.definir(d("2027-03-02 09:30"));
      expect(sistema.cancelarEmprestimo("tec1", e.id).ok).toBe(true);
    });

    test("técnico cancela após o início do empréstimo", () => {
      const { sistema, relogio } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      relogio.definir(d("2027-03-02 10:30"));
      expect(sistema.cancelarEmprestimo("tec1", e.id).ok).toBe(true);
    });

    test("empréstimo já cancelado não pode ser cancelado novamente", () => {
      const { sistema } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      expect(sistema.cancelarEmprestimo("est1", e.id).ok).toBe(true);
      expect(sistema.cancelarEmprestimo("tec1", e.id).ok).toBe(false);
    });
  });

  describe("HU-09 — Notificação de cancelamento pelo técnico", () => {
    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("tec1", e.id).ok).toBe(true);
      const novos = avisos.slice(antes);
      expect(novos).toHaveLength(1);
      expect(novos[0].destinatario).toBe("ana@campus.edu");
    });

    test("cancelamento pelo próprio solicitante não envia notificação", () => {
      const { sistema, avisos } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("est1", e.id).ok).toBe(true);
      expect(avisos.length).toBe(antes);
    });

    test("cancelamento recusado não envia notificação", () => {
      const { sistema, avisos } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("est2", e.id).ok).toBe(false);
      expect(avisos.length).toBe(antes);
    });
  });

  describe("HU-10 — Agenda do dia do equipamento", () => {
    test("retorna apenas ativos do dia, ordenados por início", () => {
      const { sistema } = criarAmbiente();
      const tarde = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 15:00"), d("2027-03-02 17:00"))
      );
      const manha = emprestimoDe(
        sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"))
      );
      const cancelado = emprestimoDe(
        sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 11:00"), d("2027-03-02 13:00"))
      );
      expect(sistema.cancelarEmprestimo("prof1", cancelado.id).ok).toBe(true);
      // empréstimo em outro dia e em outro equipamento não devem aparecer
      emprestimoDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      emprestimoDe(sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-02 12:00"), d("2027-03-02 14:00")));

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda.map((e) => e.id)).toEqual([manha.id, tarde.id]);
      agenda.forEach((e) => expect(e.status).toBe("ATIVO"));
    });

    test("data informada com horário no meio do dia retorna a agenda do dia inteiro", () => {
      const { sistema } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 15:00"));
      expect(agenda.map((x) => x.id)).toEqual([e.id]);
    });

    test("equipamento sem empréstimos no dia retorna lista vazia", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.listarAgendaEquipamento("CAM1", d("2027-03-02 00:00"))).toEqual([]);
    });

    test("equipamento só com empréstimo cancelado no dia retorna lista vazia", () => {
      const { sistema } = criarAmbiente();
      const e = emprestimoDe(
        sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      expect(sistema.cancelarEmprestimo("est1", e.id).ok).toBe(true);
      expect(sistema.listarAgendaEquipamento("CAM1", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});
```
