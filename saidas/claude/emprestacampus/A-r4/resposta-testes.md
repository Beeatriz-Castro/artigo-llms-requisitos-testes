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
// Testes
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  // Terça-feira, 2 de março de 2027, é dia útil.

  describe("HU01 – Solicitar empréstimo", () => {
    test("estudante pede empréstimo válido e ele é registrado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.dados.usuarioId).toBe("est1");
        expect(r.dados.equipamentoId).toBe("NB1");
        expect(r.dados.inicio.getTime()).toBe(d("2027-03-02 10:00").getTime());
        expect(r.dados.fim.getTime()).toBe(d("2027-03-02 12:00").getTime());
        expect(r.dados.status).toBe("ATIVO");
      }
    });

    test("professor pede empréstimo válido", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 14:00"));
      expect(r.ok).toBe(true);
    });

    test("técnico não pode pedir empréstimo para si", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("usuário inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("xxx", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("equipamento inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "XXX", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("empréstimo aceito aparece na agenda do equipamento", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda).toHaveLength(1);
      expect(agenda[0].usuarioId).toBe("est1");
    });

    test("pedido recusado não é registrado na agenda", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("tec1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"))).toHaveLength(0);
    });
  });

  describe("HU02 – Duração permitida", () => {
    test("retirada e devolução em dias diferentes são recusadas", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 18:00"), d("2027-03-03 09:00"));
      expect(r.ok).toBe(false);
    });

    test("pedido com menos de 1 hora é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 10:59"));
      expect(r.ok).toBe(false);
    });

    test("pedido de exatamente 1 hora é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(true);
    });

    test("fim anterior ao início é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("professor com exatamente 6 horas é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 15:00"));
      expect(r.ok).toBe(true);
    });

    test("professor com mais de 6 horas é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 15:01"));
      expect(r.ok).toBe(false);
    });

    test("estudante com exatamente 3 horas é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante com mais de 3 horas é recusado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 12:01"));
      expect(r.ok).toBe(false);
    });

    test("estudante com 4 horas é recusado (limite de professor não vale para estudante)", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 09:00"), d("2027-03-02 13:00"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU03 – Projetores só para professores", () => {
    test("estudante não pode pedir projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(false);
    });

    test("estudante pode pedir notebook", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("estudante pode pedir câmera", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("professor pode pedir projetor", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
    });

    test("professor pedindo projetor ainda segue as demais regras (duração)", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 09:00"), d("2027-03-02 16:00"));
      expect(r.ok).toBe(false);
    });
  });

  describe("HU04 – Antecedência do pedido", () => {
    test("menos de 1 hora de antecedência é recusado", () => {
      const { sistema } = criarAmbiente(d("2027-03-02 09:01"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(false);
    });

    test("exatamente 1 hora de antecedência é aceito", () => {
      const { sistema } = criarAmbiente(d("2027-03-02 09:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r.ok).toBe(true);
    });

    test("retirada no passado é recusada", () => {
      const { sistema } = criarAmbiente(d("2027-03-02 12:00"));
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 09:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(false);
    });

    test("retirada mais de 15 dias depois do pedido é recusada", () => {
      const { sistema } = criarAmbiente();
      // 17/03/2027 é quarta-feira, 16 dias depois
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-17 09:00"), d("2027-03-17 10:00"));
      expect(r.ok).toBe(false);
    });

    test("retirada logo após 15 dias é recusada", () => {
      const { sistema } = criarAmbiente();
      // 16/03/2027 (terça) 08:01 = 15 dias e 1 minuto depois
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-16 08:01"), d("2027-03-16 09:01"));
      expect(r.ok).toBe(false);
    });

    test("retirada dentro de 15 dias é aceita", () => {
      const { sistema } = criarAmbiente();
      // 15/03/2027 é segunda-feira, 14 dias depois
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-15 09:00"), d("2027-03-15 10:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU05 – Horário de funcionamento", () => {
    test("retirada no sábado é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-06 10:00"), d("2027-03-06 12:00"));
      expect(r.ok).toBe(false);
    });

    test("retirada no domingo é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-07 10:00"), d("2027-03-07 12:00"));
      expect(r.ok).toBe(false);
    });

    test("retirada antes das 8h é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 07:59"), d("2027-03-02 09:30"));
      expect(r.ok).toBe(false);
    });

    test("retirada às 8h é aceita", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 08:00"), d("2027-03-02 10:00"));
      expect(r.ok).toBe(true);
    });

    test("devolução depois das 20h é recusada", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 18:30"), d("2027-03-02 20:01"));
      expect(r.ok).toBe(false);
    });

    test("pedido das 18h às 20h em dia útil é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 18:00"), d("2027-03-02 20:00"));
      expect(r.ok).toBe(true);
    });

    test("pedido na sexta-feira é aceito", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-05 10:00"), d("2027-03-05 12:00"));
      expect(r.ok).toBe(true);
    });
  });

  describe("HU06 – Conflito de equipamento", () => {
    test("pedido sobreposto ao mesmo equipamento é recusado", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00"));
      expect(r1.ok).toBe(true);
      const r2 = sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00"));
      expect(r2.ok).toBe(false);
    });

    test("pedido contido dentro de outro empréstimo é recusado", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 16:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 12:00"), d("2027-03-02 13:00")).ok).toBe(false);
    });

    test("pedido que começa antes e termina durante outro é recusado", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(false);
    });

    test("horários que encostam (fim = início) são aceitos", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00")).ok).toBe(true);
    });

    test("horários que encostam no início do existente são aceitos", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);
    });

    test("mesmo horário em equipamentos diferentes é aceito", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 13:00"), d("2027-03-02 15:00")).ok).toBe(true);
    });

    test("empréstimo cancelado libera o horário", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 13:00"), d("2027-03-02 15:00"));
      expect(r1.ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarEmprestimo("est1", r1.dados.id).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 14:00"), d("2027-03-02 16:00")).ok).toBe(true);
    });
  });

  describe("HU07 – Limite de empréstimos ativos", () => {
    test("terceiro empréstimo ativo/futuro é recusado", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 11:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 11:00")).ok).toBe(false);
    });

    test("limite vale para professor também", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("prof1", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 11:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 11:00")).ok).toBe(false);
    });

    test("limite é por pessoa: outro usuário ainda pode pedir", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 11:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-04 10:00"), d("2027-03-04 11:00")).ok).toBe(true);
    });

    test("após cancelar um, novo pedido é aceito", () => {
      const { sistema } = criarAmbiente();
      const r1 = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00"));
      expect(r1.ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-03 10:00"), d("2027-03-03 11:00")).ok).toBe(true);
      if (!r1.ok) return;
      expect(sistema.cancelarEmprestimo("est1", r1.dados.id).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-04 10:00"), d("2027-03-04 11:00")).ok).toBe(true);
    });

    test("após um empréstimo terminar, novo pedido é aceito", () => {
      const { sistema, relogio } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 11:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est1", "CAM1", d("2027-03-04 10:00"), d("2027-03-04 11:00")).ok).toBe(true);
      relogio.definir(d("2027-03-02 12:00"));
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-03 10:00"), d("2027-03-03 11:00")).ok).toBe(true);
    });
  });

  describe("HU08 – Cancelar o próprio empréstimo", () => {
    test("cancelamento com 1 hora ou mais de antecedência é aceito e não envia e-mail", () => {
      const { sistema, avisos } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarEmprestimo("est1", r.dados.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.dados.status).toBe("CANCELADO");
      expect(avisos).toHaveLength(0);
    });

    test("cancelamento com exatamente 1 hora de antecedência é aceito", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-02 09:00"));
      expect(sistema.cancelarEmprestimo("est1", r.dados.id).ok).toBe(true);
    });

    test("cancelamento com menos de 1 hora de antecedência é recusado", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-02 09:30"));
      expect(sistema.cancelarEmprestimo("est1", r.dados.id).ok).toBe(false);
    });

    test("empréstimo de outra pessoa não pode ser cancelado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarEmprestimo("est2", r.dados.id).ok).toBe(false);
      expect(sistema.cancelarEmprestimo("prof1", r.dados.id).ok).toBe(false);
    });

    test("cancelamento recusado mantém o horário ocupado", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarEmprestimo("est2", r.dados.id).ok).toBe(false);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 11:00"), d("2027-03-02 12:00")).ok).toBe(false);
    });

    test("cancelar empréstimo inexistente é recusado", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.cancelarEmprestimo("est1", "nao-existe").ok).toBe(false);
    });
  });

  describe("HU09 – Cancelamento pelo técnico", () => {
    test("técnico cancela empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const c = sistema.cancelarEmprestimo("tec1", r.dados.id);
      expect(c.ok).toBe(true);
      if (c.ok) expect(c.dados.status).toBe("CANCELADO");
    });

    test("técnico cancela mesmo a menos de 1 hora da retirada", () => {
      const { sistema, relogio } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      relogio.definir(d("2027-03-02 09:50"));
      expect(sistema.cancelarEmprestimo("tec1", r.dados.id).ok).toBe(true);
    });

    test("cancelamento pelo técnico envia e-mail ao solicitante", () => {
      const { sistema, avisos } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("prof1", "PROJ1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarEmprestimo("tec1", r.dados.id).ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("carlos@campus.edu");
    });

    test("cancelamento pelo técnico libera o equipamento", () => {
      const { sistema } = criarAmbiente();
      const r = sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00"));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(sistema.cancelarEmprestimo("tec1", r.dados.id).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
    });
  });

  describe("HU10 – Agenda do dia por equipamento", () => {
    test("agenda lista empréstimos do dia em ordem crescente de retirada", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 16:00"), d("2027-03-02 18:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-02 09:00"), d("2027-03-02 11:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("prof1", "NB1", d("2027-03-02 12:00"), d("2027-03-02 14:00")).ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda).toHaveLength(3);
      expect(agenda.map((e) => e.usuarioId)).toEqual(["est2", "prof1", "est1"]);
      for (let i = 1; i < agenda.length; i++) {
        expect(agenda[i - 1].inicio.getTime()).toBeLessThan(agenda[i].inicio.getTime());
      }
    });

    test("agenda não inclui empréstimos de outros dias", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "NB1", d("2027-03-03 10:00"), d("2027-03-03 12:00")).ok).toBe(true);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 15:00"));
      expect(agenda).toHaveLength(1);
      expect(agenda[0].usuarioId).toBe("est1");
    });

    test("agenda não inclui empréstimos de outros equipamentos", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.solicitarEmprestimo("est1", "NB1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      expect(sistema.solicitarEmprestimo("est2", "CAM1", d("2027-03-02 10:00"), d("2027-03-02 12:00")).ok).toBe(true);
      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));
      expect(agenda).toHaveLength(1);
      expect(agenda[0].equipamentoId).toBe("NB1");
    });

    test("agenda de dia sem empréstimos é vazia", () => {
      const { sistema } = criarAmbiente();
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"))).toEqual([]);
    });
  });
});
```
