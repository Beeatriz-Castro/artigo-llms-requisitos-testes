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
    test("aceita empréstimo válido de estudante e registra como ativo", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.dados.usuarioId).toBe("est1");
        expect(res.dados.equipamentoId).toBe("NB1");
        expect(res.dados.inicio).toEqual(d("2027-03-02 10:00"));
        expect(res.dados.fim).toEqual(d("2027-03-02 12:00"));
        expect(res.dados.status).toBe("ATIVO");
        expect(res.dados.id).toBeTruthy();
      }
    });

    test("aceita empréstimo válido de professor", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 14:00"),
        d("2027-03-02 17:00")
      );

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.dados.status).toBe("ATIVO");
      }
    });

    test("recusa solicitação feita por técnico", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(false);
    });

    test("recusa solicitação para usuário inexistente", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "usuario_inexistente",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(false);
    });

    test("recusa solicitação para equipamento inexistente", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "EQUIP_INEXISTENTE",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-02 — Validar duração do empréstimo", () => {
    test("aceita empréstimo com duração exata de 1 hora no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 10:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa empréstimo com duração inferior a 1 hora (59 minutos)", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 09:59")
      );

      expect(res.ok).toBe(false);
    });

    test("recusa empréstimo com fim igual ou anterior ao início", () => {
      const { sistema } = criarAmbiente();
      const resIgual = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 10:00")
      );
      const resAnterior = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 10:00")
      );

      expect(resIgual.ok).toBe(false);
      expect(resAnterior.ok).toBe(false);
    });

    test("aceita empréstimo de professor com duração exata de 6 horas no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 14:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa empréstimo com duração superior a 6 horas (6 horas e 1 minuto)", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 14:01")
      );

      expect(res.ok).toBe(false);
    });

    test("recusa empréstimo que termina em outro dia", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 18:00"),
        d("2027-03-03 10:00")
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-03 — Aplicar restrições para estudantes", () => {
    test("recusa solicitação de projetor feita por estudante", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(res.ok).toBe(false);
    });

    test("aceita solicitação de projetor feita por professor", () => {
      const { sistema } = criarAmbiente();
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-02 10:00"),
        d("2027-03-02 15:00")
      );

      expect(res.ok).toBe(true);
    });

    test("aceita estudante solicitando notebook ou câmera por até 3 horas exatas", () => {
      const { sistema } = criarAmbiente();
      const resNotebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 12:00")
      );
      const resCamera = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 14:00"),
        d("2027-03-02 17:00")
      );

      expect(resNotebook.ok).toBe(true);
      expect(resCamera.ok).toBe(true);
    });

    test("recusa estudante solicitando notebook ou câmera por mais de 3 horas (3h01min)", () => {
      const { sistema } = criarAmbiente();
      const resNotebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 12:01")
      );
      const resCamera = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 14:00"),
        d("2027-03-02 17:01")
      );

      expect(resNotebook.ok).toBe(false);
      expect(resCamera.ok).toBe(false);
    });
  });

  describe("HU-04 — Controlar antecedência da solicitação", () => {
    test("aceita pedido com início exatamente 1 hora após o momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const res = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa pedido com início a menos de 1 hora do momento atual (59 minutos) ou no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 09:00"));
      const res59min = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:59"),
        d("2027-03-01 11:59")
      );
      const resPassado = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 08:00"),
        d("2027-03-01 10:00")
      );

      expect(res59min.ok).toBe(false);
      expect(resPassado.ok).toBe(false);
    });

    test("aceita pedido com início exatamente 15 dias após o momento atual", () => {
      // 2027-03-01 (segunda) + 15 dias = 2027-03-16 (terça)
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );

      expect(res.ok).toBe(true);
    });

    test("recusa pedido com início a mais de 15 dias do momento atual", () => {
      // 15 dias + 1 minuto
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const res = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-16 08:01"),
        d("2027-03-16 10:01")
      );

      expect(res.ok).toBe(false);
    });
  });

  describe("HU-05 — Respeitar horário de funcionamento do setor", () => {
    test("aceita pedido de segunda a sexta que começa às 8h e termina às 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      // Sexta-feira, 05/03/2027
      const resInicio8 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-05 08:00"),
        d("2027-03-05 14:00")
      );
      const resFim20 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-05 14:00"),
        d("2027-03-05 20:00")
      );

      expect(resInicio8.ok).toBe(true);
      expect(resFim20.ok).toBe(true);
    });

    test("recusa pedido que começa antes das 8h ou termina depois das 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resAntes8 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 07:30"),
        d("2027-03-02 09:30")
      );
      const resDepois20 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 18:30"),
        d("2027-03-02 20:30")
      );
      const res20h01 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 18:00"),
        d("2027-03-02 20:01")
      );

      expect(resAntes8.ok).toBe(false);
      expect(resDepois20.ok).toBe(false);
      expect(res20h01.ok).toBe(false);
    });

    test("recusa pedido para sábado ou domingo em qualquer horário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      // 2027-03-06 é sábado; 2027-03-07 é domingo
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
    test("recusa empréstimos sobrepostos no mesmo equipamento", () => {
      const { sistema } = criarAmbiente();
      const base = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:00")
      );
      expect(base.ok).toBe(true);

      // Sobreposição parcial no fim
      const resParcialFim = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 13:00"),
        d("2027-03-02 15:00")
      );
      // Sobreposição parcial no início
      const resParcialInicio = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      // Contido no intervalo
      const resContido = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 11:00"),
        d("2027-03-02 13:00")
      );
      // Mesmo horário exato
      const resIdentico = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(resParcialFim.ok).toBe(false);
      expect(resParcialInicio.ok).toBe(false);
      expect(resContido.ok).toBe(false);
      expect(resIdentico.ok).toBe(false);
    });

    test("permite horários encostados no mesmo equipamento (fim de um igual ao início do próximo)", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 14:00")
      );
      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 14:00"),
        d("2027-03-02 16:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(segundo.ok).toBe(true);
    });

    test("permite reservar o mesmo horário após o empréstimo anterior ser cancelado", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(primeiro.ok).toBe(true);

      if (primeiro.ok) {
        const cancelamento = sistema.cancelarEmprestimo("est1", primeiro.dados.id);
        expect(cancelamento.ok).toBe(true);
      }

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(segundo.ok).toBe(true);
    });

    test("permite reservar equipamentos diferentes no mesmo horário", () => {
      const { sistema } = criarAmbiente();
      const empA = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const empB = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(empA.ok).toBe(true);
      expect(empB.ok).toBe(true);
    });
  });

  describe("HU-07 — Limitar empréstimos ativos por pessoa", () => {
    test("recusa terceiro empréstimo ativo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();
      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );

      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);
      expect(emp3.ok).toBe(false);
    });

    test("permite novo empréstimo após cancelamento de um dos 2 empréstimos ativos", () => {
      const { sistema } = criarAmbiente();
      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      if (emp1.ok) {
        const canc = sistema.cancelarEmprestimo("prof1", emp1.dados.id);
        expect(canc.ok).toBe(true);
      }

      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(emp3.ok).toBe(true);
    });

    test("permite novo empréstimo quando um dos 2 empréstimos chega ao horário de fim", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp1 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      // Avança o tempo para exatamente o horário de fim do primeiro empréstimo
      relogio.definir(d("2027-03-02 12:00"));

      const emp3 = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      expect(emp3.ok).toBe(true);
    });
  });

  describe("HU-08 — Cancelar empréstimo", () => {
    test("solicitante consegue cancelar com pelo menos 1 hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);

      // Exatamente 1 hora antes do início
      relogio.definir(d("2027-03-02 09:00"));

      if (emp.ok) {
        const res = sistema.cancelarEmprestimo("est1", emp.dados.id);
        expect(res.ok).toBe(true);
        if (res.ok) {
          expect(res.dados.status).toBe("CANCELADO");
        }
      }
    });

    test("recusa cancelamento pelo solicitante com menos de 1 hora de antecedência (59 minutos)", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);

      relogio.definir(d("2027-03-02 09:01"));

      if (emp.ok) {
        const res = sistema.cancelarEmprestimo("est1", emp.dados.id);
        expect(res.ok).toBe(false);
      }
    });

    test("recusa cancelamento por outro usuário comum que não é o solicitante nem técnico", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);

      if (emp.ok) {
        const resOutroEstudante = sistema.cancelarEmprestimo("est2", emp.dados.id);
        const resProfessor = sistema.cancelarEmprestimo("prof1", emp.dados.id);
        expect(resOutroEstudante.ok).toBe(false);
        expect(resProfessor.ok).toBe(false);
      }
    });

    test("técnico consegue cancelar qualquer empréstimo ativo mesmo com menos de 1 hora ou após o início", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 11:00"),
        d("2027-03-02 14:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      // Após início de emp1 (10h) e a 30 min de emp2 (11h)
      relogio.definir(d("2027-03-02 10:30"));

      if (emp1.ok && emp2.ok) {
        const canc1 = sistema.cancelarEmprestimo("tec1", emp1.dados.id);
        const canc2 = sistema.cancelarEmprestimo("tec1", emp2.dados.id);
        expect(canc1.ok).toBe(true);
        expect(canc2.ok).toBe(true);
        if (canc1.ok) expect(canc1.dados.status).toBe("CANCELADO");
        if (canc2.ok) expect(canc2.dados.status).toBe("CANCELADO");
      }
    });

    test("recusa cancelamento de empréstimo inexistente ou já cancelado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resInexistente = sistema.cancelarEmprestimo("tec1", "emp_inexistente");
      expect(resInexistente.ok).toBe(false);

      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      if (emp.ok) {
        const primeiroCanc = sistema.cancelarEmprestimo("est1", emp.dados.id);
        const segundoCanc = sistema.cancelarEmprestimo("tec1", emp.dados.id);
        expect(primeiroCanc.ok).toBe(true);
        expect(segundoCanc.ok).toBe(false);
      }
    });
  });

  describe("HU-09 — Notificar solicitante quando o técnico cancelar", () => {
    test("envia e-mail ao solicitante quando técnico cancela o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      avisos.length = 0;

      if (emp.ok) {
        const canc = sistema.cancelarEmprestimo("tec1", emp.dados.id);
        expect(canc.ok).toBe(true);
        expect(avisos.length).toBe(1);
        expect(avisos[0].destinatario).toBe("ana@campus.edu");
      }
    });

    test("não envia e-mail quando o próprio solicitante cancela o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp.ok).toBe(true);
      avisos.length = 0;

      if (emp.ok) {
        const canc = sistema.cancelarEmprestimo("est1", emp.dados.id);
        expect(canc.ok).toBe(true);
        expect(avisos.length).toBe(0);
      }
    });
  });

  describe("HU-10 — Consultar agenda do dia de um equipamento", () => {
    test("retorna apenas empréstimos ativos daquele equipamento e dia ordenados pelo horário de início", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      // Cria empréstimos fora de ordem cronológica no dia 2027-03-03
      const empTarde = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 15:00"),
        d("2027-03-03 17:00")
      );
      const empManha = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-03 08:00"),
        d("2027-03-03 10:00")
      );
      const empCancelado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-03 11:00"),
        d("2027-03-03 13:00")
      );
      // Empréstimo em outro dia no mesmo equipamento
      const empOutroDia = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-04 10:00"),
        d("2027-03-04 12:00")
      );
      // Empréstimo no mesmo dia em outro equipamento
      const empOutroEquip = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );

      expect(empTarde.ok && empManha.ok && empCancelado.ok && empOutroDia.ok && empOutroEquip.ok).toBe(true);

      if (empCancelado.ok) {
        const canc = sistema.cancelarEmprestimo("prof1", empCancelado.dados.id);
        expect(canc.ok).toBe(true);
      }

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 19:30"));
      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio).toEqual(d("2027-03-03 08:00"));
      expect(agenda[1].inicio).toEqual(d("2027-03-03 15:00"));
      expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
    });

    test("retorna lista vazia quando equipamento não possui empréstimos ativos no dia", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      if (emp.ok) {
        sistema.cancelarEmprestimo("est1", emp.dados.id);
      }

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-03 00:00"));
      expect(agenda).toEqual([]);
    });
  });
});

```
