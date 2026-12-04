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

// Extrai os dados de um resultado de sucesso (falha o teste se não houver sucesso).
function dadosDe<T>(r: Resultado<T>): T {
  expect(r.ok).toBe(true);
  if (!r.ok) throw new Error("resultado inesperado de falha");
  return r.dados;
}

// ---------------------------------------------------------------------------
// Testes
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // Terça-feira, 2 de março de 2027, é o dia padrão dos pedidos.

  describe("HU-01 — Solicitar empréstimo", () => {
    test("estudante cadastrado consegue empréstimo válido, registrado como ATIVO", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      const emp = dadosDe(r);
      expect(emp.status).toBe("ATIVO");
      expect(emp.usuarioId).toBe("est1");
      expect(emp.equipamentoId).toBe("NB1");
    });

    test("professor cadastrado consegue empréstimo válido, registrado como ATIVO", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
      expect(dadosDe(r).status).toBe("ATIVO");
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
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });

    test("duração de 6 horas e 1 minuto é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 16:01"));
      expect(r.ok).toBe(false);
    });

    test("empréstimo que termina em outro dia é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 19:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });
  });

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

    test("estudante pode pegar notebook por exatamente 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante pode pegar câmera por exatamente 3 horas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante não pode pegar notebook por 3 horas e 1 minuto", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:01"));
      expect(r.ok).toBe(false);
    });

    test("estudante não pode pegar câmera por 3 horas e 1 minuto", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 13:01"));
      expect(r.ok).toBe(false);
    });
  });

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

  describe("HU-05 — Horário de funcionamento", () => {
    test("pedido começando às 8h em dia útil é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 09:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido terminando às 20h em dia útil é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-05 14:00"), d("2027-03-05 20:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido começando às 7h30 é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 07:30"), d("2027-03-02 09:00"));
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

  describe("HU-06 — Conflito de horários", () => {
    function comReservaDas10As14() {
      const amb = criarAmbiente();
      dadosDe(amb.sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 14:00")));
      return amb;
    }

    test("sobreposição parcial no fim (13h–15h) é recusada", () => {
      const { sistema } = comReservaDas10As14();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00"));
      expect(r.ok).toBe(false);
    });

    test("sobreposição parcial no início (9h–11h) é recusada", () => {
      const { sistema } = comReservaDas10As14();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(false);
    });

    test("intervalo contido no existente (11h–12h) é recusado", () => {
      const { sistema } = comReservaDas10As14();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 11:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("horário encostado depois (14h–16h) é aceito", () => {
      const { sistema } = comReservaDas10As14();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(true);
    });

    test("horário encostado antes (8h–10h) é aceito", () => {
      const { sistema } = comReservaDas10As14();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("mesmo horário após cancelamento do empréstimo anterior é aceito", () => {
      const { sistema } = criarAmbiente();
      const emp = dadosDe(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00")));
      expect(sistema.cancelarEmprestimo("prof1", emp.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });

    test("outro equipamento no mesmo horário é aceito", () => {
      const { sistema } = comReservaDas10As14();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU-07 — Limite de empréstimos ativos", () => {
    test("terceiro empréstimo ativo é recusado", () => {
      const { sistema } = criarAmbiente();
      dadosDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      dadosDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(false);
    });

    test("limite é por pessoa: outro usuário ainda pode solicitar", () => {
      const { sistema } = criarAmbiente();
      dadosDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      dadosDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      const r = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após cancelar um dos dois, pode solicitar novo empréstimo", () => {
      const { sistema } = criarAmbiente();
      const e1 = dadosDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      dadosDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      expect(sistema.cancelarEmprestimo("est1", e1.id).ok).toBe(true);
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });

    test("após um dos dois chegar ao horário de fim, pode solicitar novo empréstimo", () => {
      const { sistema, relogio } = criarAmbiente();
      dadosDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-01 09:00"), d("2027-03-01 10:00")));
      dadosDe(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      relogio.definir(d("2027-03-01 10:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU-08 — Cancelar empréstimo", () => {
    function comEmprestimoDaAna() {
      const amb = criarAmbiente();
      const emp = dadosDe(
        amb.sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"))
      );
      return { ...amb, emp };
    }

    test("solicitante cancela com exatamente 1 hora de antecedência", () => {
      const { sistema, relogio, emp } = comEmprestimoDaAna();
      relogio.definir(d("2027-03-02 09:00"));
      const r = sistema.cancelarEmprestimo("est1", emp.id);
      expect(dadosDe(r).status).toBe("CANCELADO");
    });

    test("solicitante cancela com bastante antecedência", () => {
      const { sistema, emp } = comEmprestimoDaAna();
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(true);
    });

    test("solicitante não pode cancelar com 59 minutos de antecedência", () => {
      const { sistema, relogio, emp } = comEmprestimoDaAna();
      relogio.definir(d("2027-03-02 09:01"));
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(false);
    });

    test("usuário que não é solicitante nem técnico não pode cancelar", () => {
      const { sistema, emp } = comEmprestimoDaAna();
      expect(sistema.cancelarEmprestimo("est2", emp.id).ok).toBe(false);
      expect(sistema.cancelarEmprestimo("prof1", emp.id).ok).toBe(false);
    });

    test("técnico cancela com antecedência normal", () => {
      const { sistema, emp } = comEmprestimoDaAna();
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
    });

    test("técnico cancela com menos de 1 hora de antecedência", () => {
      const { sistema, relogio, emp } = comEmprestimoDaAna();
      relogio.definir(d("2027-03-02 09:30"));
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
    });

    test("técnico cancela após o início do empréstimo", () => {
      const { sistema, relogio, emp } = comEmprestimoDaAna();
      relogio.definir(d("2027-03-02 11:00"));
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
    });

    test("cancelar empréstimo inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.cancelarEmprestimo("tec1", "nao-existe").ok).toBe(false);
    });
  });

  describe("HU-09 — Notificação de cancelamento pelo técnico", () => {
    test("cancelamento por técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = dadosDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("tec1", emp.id).ok).toBe(true);
      const novos = avisos.slice(antes);
      expect(novos.some((a) => a.destinatario === "ana@campus.edu")).toBe(true);
    });

    test("cancelamento pelo próprio solicitante não envia notificação", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = dadosDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      const antes = avisos.length;
      expect(sistema.cancelarEmprestimo("est1", emp.id).ok).toBe(true);
      expect(avisos.length).toBe(antes);
    });
  });

  describe("HU-10 — Agenda do dia de um equipamento", () => {
    test("retorna apenas ativos do dia, ordenados por início", () => {
      const { sistema } = criarAmbiente();
      const tarde = dadosDe(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00")));
      const manha = dadosDe(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")));
      const cancelado = dadosDe(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 11:00"), d("2027-03-02 13:00")));
      expect(sistema.cancelarEmprestimo("est2", cancelado.id).ok).toBe(true);
      dadosDe(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00")));
      dadosDe(sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));

      const agenda: Emprestimo[] = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda.map((e) => e.id)).toEqual([manha.id, tarde.id]);
      expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
    });

    test("equipamento sem empréstimos ativos no dia retorna lista vazia", () => {
      const { sistema } = criarAmbiente();
      const emp = dadosDe(sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00")));
      expect(sistema.cancelarEmprestimo("prof1", emp.id).ok).toBe(true);
      expect(sistema.listarAgendaEquipamento("PROJ1", d("2027-03-02 00:00"))).toEqual([]);
      expect(sistema.listarAgendaEquipamento("CAM1", d("2027-03-04 00:00"))).toEqual([]);
    });
  });
});
```
