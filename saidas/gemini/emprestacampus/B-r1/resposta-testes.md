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

describe("EmprestaCampus", () => {
  describe("HU-01 — Solicitar empréstimo de equipamento", () => {
    test("aceita empréstimo solicitado por estudante dentro das regras", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.dados.usuarioId).toBe("est1");
        expect(resultado.dados.equipamentoId).toBe("NB1");
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("aceita empréstimo solicitado por professor dentro das regras", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.dados.usuarioId).toBe("prof1");
        expect(resultado.dados.equipamentoId).toBe("CAM1");
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("recusa solicitação de empréstimo feita por técnico", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa solicitação para usuário inexistente", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa solicitação para equipamento inexistente", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "EQ_INEXISTENTE",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-02 — Validar duração do empréstimo", () => {
    test("aceita empréstimo com duração exata de 1 hora no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa empréstimo com duração inferior a 1 hora (59 minutos)", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa empréstimo com fim igual ou anterior ao início", () => {
      const { sistema } = criarAmbiente();
      const resIgual = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:00")
      );
      const resAnterior = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 10:00")
      );

      expect(resIgual.ok).toBe(false);
      expect(resAnterior.ok).toBe(false);
    });

    test("aceita empréstimo de professor com duração exata de 6 horas no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa empréstimo com duração superior a 6 horas (6 horas e 1 minuto)", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa empréstimo que termina em outro dia mesmo durando menos de 6 horas", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 19:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03 — Aplicar restrições para estudantes", () => {
    test("recusa solicitação de projetor feita por estudante", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita solicitação de projetor feita por professor", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita solicitação de notebook e câmera por estudante com duração de até 3 horas exatas", () => {
      const { sistema } = criarAmbiente();
      const resNotebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      const resCamera = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 14:00"),
        d("2027-03-01 17:00")
      );

      expect(resNotebook.ok).toBe(true);
      expect(resCamera.ok).toBe(true);
    });

    test("recusa solicitação de estudante com duração superior a 3 horas (3 horas e 1 minuto)", () => {
      const { sistema } = criarAmbiente();
      const resNotebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );
      const resCamera = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );

      expect(resNotebook.ok).toBe(false);
      expect(resCamera.ok).toBe(false);
    });
  });

  describe("HU-04 — Controlar antecedência da solicitação", () => {
    test("aceita pedido com início exatamente 1 hora após o momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa pedido com início a menos de 1 hora (59 minutos) ou no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 09:00"));
      const resCurto = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:59"),
        d("2027-03-01 11:59")
      );
      const resPassado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:00"),
        d("2027-03-01 10:00")
      );

      expect(resCurto.ok).toBe(false);
      expect(resPassado.ok).toBe(false);
    });

    test("aceita pedido com início exatamente 15 dias após o momento atual", () => {
      // 2027-03-01 08:00 (segunda) + 15 dias = 2027-03-16 08:00 (terça)
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa pedido com início a mais de 15 dias do momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 10:01")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-05 — Respeitar horário de funcionamento do setor", () => {
    test("aceita pedido de segunda a sexta que inicia às 8h e termina às 20h", () => {
      // 2027-03-05 é sexta-feira
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resInicio8 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-05 08:00"),
        d("2027-03-05 12:00")
      );
      const resFim20 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-05 15:00"),
        d("2027-03-05 20:00")
      );

      expect(resInicio8.ok).toBe(true);
      expect(resFim20.ok).toBe(true);
    });

    test("recusa pedido que inicia antes das 8h ou termina após as 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resAntes8 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 07:59"),
        d("2027-03-02 10:00")
      );
      const resDepois20 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 18:00"),
        d("2027-03-02 20:01")
      );

      expect(resAntes8.ok).toBe(false);
      expect(resDepois20.ok).toBe(false);
    });

    test("recusa pedido agendado para sábado ou domingo em qualquer horário", () => {
      // 2027-03-06 é sábado; 2027-03-07 é domingo
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resSabado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      const resDomingo = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );

      expect(resSabado.ok).toBe(false);
      expect(resDomingo.ok).toBe(false);
    });
  });

  describe("HU-06 — Impedir conflito de horários no mesmo equipamento", () => {
    test("recusa empréstimo com sobreposição de horário no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(primeiro.ok).toBe(true);

      const conflitoParcial = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      const conflitoContido = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(conflitoParcial.ok).toBe(false);
      expect(conflitoContido.ok).toBe(false);
    });

    test("aceita empréstimo em horário encostado no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(primeiro.ok).toBe(true);

      const encostadoDepois = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(encostadoDepois.ok).toBe(true);
    });

    test("aceita novo empréstimo no mesmo horário após o anterior ser cancelado", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(primeiro.ok).toBe(true);
      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("prof1", primeiro.dados.id);
      expect(cancelamento.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      expect(segundo.ok).toBe(true);
    });

    test("aceita empréstimos no mesmo horário para equipamentos diferentes", () => {
      const { sistema } = criarAmbiente();
      const resA = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      const resB = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );

      expect(resA.ok).toBe(true);
      expect(resB.ok).toBe(true);
    });
  });

  describe("HU-07 — Limitar empréstimos ativos por pessoa", () => {
    test("recusa terceiro empréstimo quando o usuário já possui 2 empréstimos ativos", () => {
      const { sistema } = criarAmbiente();
      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );

      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);
      expect(emp3.ok).toBe(false);
    });

    test("permite novo empréstimo após cancelar um dos 2 empréstimos ativos", () => {
      const { sistema } = criarAmbiente();
      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);
      if (!emp1.ok) return;

      const cancel = sistema.cancelarEmprestimo("prof1", emp1.dados.id);
      expect(cancel.ok).toBe(true);

      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(emp3.ok).toBe(true);
    });

    test("permite novo empréstimo quando um dos 2 empréstimos ativos chega ao horário de fim", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      // Avança o relógio para o horário de fim do primeiro empréstimo
      relogio.definir(d("2027-03-01 11:00"));

      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(emp3.ok).toBe(true);
    });
  });

  describe("HU-08 — Cancelar empréstimo", () => {
    test("aceita cancelamento pelo solicitante com pelo menos 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      // Exatamente 1 hora antes do início
      relogio.definir(d("2027-03-01 11:00"));
      const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.dados.status).toBe("CANCELADO");
      }
    });

    test("recusa cancelamento pelo solicitante com menos de 1 hora de antecedência (59 minutos)", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      relogio.definir(d("2027-03-01 11:01"));
      const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);

      expect(cancelamento.ok).toBe(false);
    });

    test("recusa cancelamento realizado por outro usuário que não é técnico", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      const cancelamentoOutroEstudante = sistema.cancelarEmprestimo("est2", emp.dados.id);
      const cancelamentoProfessor = sistema.cancelarEmprestimo("prof1", emp.dados.id);

      expect(cancelamentoOutroEstudante.ok).toBe(false);
      expect(cancelamentoProfessor.ok).toBe(false);
    });

    test("aceita cancelamento realizado por técnico mesmo com menos de 1 hora ou após o início", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      // Após o horário de início
      relogio.definir(d("2027-03-01 12:30"));
      const cancelamento = sistema.cancelarEmprestimo("tec1", emp.dados.id);

      expect(cancelamento.ok).toBe(true);
      if (cancelamento.ok) {
        expect(cancelamento.dados.status).toBe("CANCELADO");
      }
    });

    test("recusa cancelamento de empréstimo inexistente ou já cancelado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resInexistente = sistema.cancelarEmprestimo("tec1", "EMP_INEXISTENTE");
      expect(resInexistente.ok).toBe(false);

      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      expect(sistema.cancelarEmprestimo("est1", emp.dados.id).ok).toBe(true);
      expect(sistema.cancelarEmprestimo("tec1", emp.dados.id).ok).toBe(false);
    });
  });

  describe("HU-09 — Notificar solicitante quando o técnico cancelar", () => {
    test("envia notificação por e-mail ao solicitante quando técnico cancela empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", emp.dados.id);
      expect(cancelamento.ok).toBe(true);
      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("não envia notificação quando o próprio solicitante cancela o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);
      expect(cancelamento.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });
  });

  describe("HU-10 — Consultar agenda do dia de um equipamento", () => {
    test("retorna apenas empréstimos ativos do equipamento no dia ordenados pelo início", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      // Empréstimos fora de ordem no mesmo dia e equipamento
      const empTarde = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 15:00"),
        d("2027-03-02 17:00")
      );
      const empManha = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      const empMeioDiaCancelado = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );
      // Empréstimo em outro dia
      const empOutroDia = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      // Empréstimo em outro equipamento no mesmo dia
      const empOutroEquipamento = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(empTarde.ok).toBe(true);
      expect(empManha.ok).toBe(true);
      expect(empMeioDiaCancelado.ok).toBe(true);
      expect(empOutroDia.ok).toBe(true);
      expect(empOutroEquipamento.ok).toBe(true);
      if (!empTarde.ok || !empManha.ok || !empMeioDiaCancelado.ok) return;

      sistema.cancelarEmprestimo("est2", empMeioDiaCancelado.dados.id);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 18:30"));
      expect(agenda).toHaveLength(2);
      expect(agenda[0].id).toBe(empManha.dados.id);
      expect(agenda[1].id).toBe(empTarde.dados.id);
      expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
    });

    test("retorna lista vazia quando não há empréstimos ativos no dia consultado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      if (!emp.ok) return;

      sistema.cancelarEmprestimo("est1", emp.dados.id);

      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"))).toEqual([]);
      expect(sistema.listarAgendaEquipamento("NB1", d("2027-03-04 10:00"))).toEqual([]);
    });
  });
});

```
