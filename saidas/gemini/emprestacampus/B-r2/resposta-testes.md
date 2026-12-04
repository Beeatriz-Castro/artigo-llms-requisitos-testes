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
    test("aceita empréstimo válido de estudante e registra como ATIVO", () => {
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

    test("aceita empréstimo válido de professor e registra como ATIVO", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("recusa empréstimo solicitado por técnico", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa empréstimo para usuário ou equipamento inexistente", () => {
      const { sistema } = criarAmbiente();
      const usuarioInexistente = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const equipamentoInexistente = sistema.solicitarEmprestimo(
        "est1",
        "INEXISTENTE",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(usuarioInexistente.ok).toBe(false);
      expect(equipamentoInexistente.ok).toBe(false);
    });
  });

  describe("HU-02 — Validar duração do empréstimo", () => {
    test("aceita pedido com duração exata de 1 hora no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa pedido com duração inferior a 1 hora (59 minutos)", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa pedido com horário de fim igual ou anterior ao início", () => {
      const { sistema } = criarAmbiente();
      const igual = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:00")
      );
      const anterior = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 10:00")
      );

      expect(igual.ok).toBe(false);
      expect(anterior.ok).toBe(false);
    });

    test("aceita pedido de professor com duração exata de 6 horas no mesmo dia", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("recusa pedido com duração superior a 6 horas (6 horas e 1 minuto)", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa pedido que termine em outro dia", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU-03 — Aplicar restrições para estudantes", () => {
    test("recusa empréstimo de projetor para estudante", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita empréstimo de projetor para professor dentro das demais regras", () => {
      const { sistema } = criarAmbiente();
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("aceita estudante solicitando notebook ou câmera por até 3 horas exatas", () => {
      const { sistema } = criarAmbiente();
      const notebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      const camera = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 14:00"),
        d("2027-03-01 17:00")
      );

      expect(notebook.ok).toBe(true);
      expect(camera.ok).toBe(true);
    });

    test("recusa estudante solicitando notebook ou câmera por mais de 3 horas (3h01)", () => {
      const { sistema } = criarAmbiente();
      const notebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );
      const camera = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );

      expect(notebook.ok).toBe(false);
      expect(camera.ok).toBe(false);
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
      const { sistema } = criarAmbiente(d("2027-03-01 10:00"));
      const poucaAntecedencia = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:59"),
        d("2027-03-01 12:00")
      );
      const passado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );

      expect(poucaAntecedencia.ok).toBe(false);
      expect(passado.ok).toBe(false);
    });

    test("aceita pedido com início exatamente 15 dias após o momento atual", () => {
      // 2027-03-01 é segunda-feira; +15 dias = 2027-03-16 (terça-feira)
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
    test("aceita pedido de segunda a sexta-feira que comece às 8h e termine até às 20h", () => {
      // 2027-03-02 é terça-feira
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const inicioNoLimite = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 08:00"),
        d("2027-03-02 10:00")
      );
      const fimNoLimite = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 18:00"),
        d("2027-03-02 20:00")
      );

      expect(inicioNoLimite.ok).toBe(true);
      expect(fimNoLimite.ok).toBe(true);
    });

    test("recusa pedido que comece antes das 8h ou termine depois das 20h", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const antesDasOito = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 07:30"),
        d("2027-03-02 09:30")
      );
      const depoisDasVinte = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 18:30"),
        d("2027-03-02 20:30")
      );

      expect(antesDasOito.ok).toBe(false);
      expect(depoisDasVinte.ok).toBe(false);
    });

    test("recusa pedido para sábado ou domingo em qualquer horário", () => {
      // 2027-03-06 é sábado e 2027-03-07 é domingo
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const sabado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      const domingo = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );

      expect(sabado.ok).toBe(false);
      expect(domingo.ok).toBe(false);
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
      const sobreposto = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(sobreposto.ok).toBe(false);
    });

    test("aceita empréstimo no mesmo equipamento com horário encostado", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      const encostado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );

      expect(primeiro.ok).toBe(true);
      expect(encostado.ok).toBe(true);
    });

    test("aceita empréstimo no mesmo horário quando o empréstimo anterior foi cancelado", () => {
      const { sistema } = criarAmbiente();
      const primeiro = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      expect(primeiro.ok).toBe(true);
      if (primeiro.ok) {
        const cancelamento = sistema.cancelarEmprestimo("prof1", primeiro.dados.id);
        expect(cancelamento.ok).toBe(true);
      }

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(segundo.ok).toBe(true);
    });

    test("aceita empréstimo no mesmo horário em equipamento diferente", () => {
      const { sistema } = criarAmbiente();
      const empA = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );
      const empB = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(empA.ok).toBe(true);
      expect(empB.ok).toBe(true);
    });
  });

  describe("HU-07 — Limitar empréstimos ativos por pessoa", () => {
    test("recusa terceiro empréstimo ativo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente();
      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      const emp3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);
      expect(emp3.ok).toBe(false);
    });

    test("permite novo empréstimo após cancelamento de um dos 2 empréstimos ativos", () => {
      const { sistema } = criarAmbiente();
      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      if (emp1.ok) {
        const cancelamento = sistema.cancelarEmprestimo("est1", emp1.dados.id);
        expect(cancelamento.ok).toBe(true);
      }

      const emp3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp3.ok).toBe(true);
    });

    test("permite novo empréstimo quando um dos 2 empréstimos chega ao horário de fim", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 14:00"),
        d("2027-03-02 16:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      relogio.definir(d("2027-03-01 11:00"));

      const emp3 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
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

      relogio.definir(d("2027-03-01 11:00"));
      if (emp.ok) {
        const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);
        expect(cancelamento.ok).toBe(true);
        if (cancelamento.ok) {
          expect(cancelamento.dados.status).toBe("CANCELADO");
        }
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

      relogio.definir(d("2027-03-01 11:01"));
      if (emp.ok) {
        const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);
        expect(cancelamento.ok).toBe(false);
      }
    });

    test("recusa cancelamento por outro usuário que não seja o solicitante nem técnico", () => {
      const { sistema } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);

      if (emp.ok) {
        const porOutroEstudante = sistema.cancelarEmprestimo("est2", emp.dados.id);
        const porProfessor = sistema.cancelarEmprestimo("prof1", emp.dados.id);
        expect(porOutroEstudante.ok).toBe(false);
        expect(porProfessor.ok).toBe(false);
      }
    });

    test("aceita cancelamento por técnico mesmo com menos de 1 hora de antecedência ou após início", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(emp1.ok).toBe(true);
      expect(emp2.ok).toBe(true);

      relogio.definir(d("2027-03-01 11:30"));
      if (emp1.ok && emp2.ok) {
        const cancelaAntes = sistema.cancelarEmprestimo("tec1", emp1.dados.id);
        const cancelaEmAndamento = sistema.cancelarEmprestimo("tec1", emp2.dados.id);
        expect(cancelaAntes.ok).toBe(true);
        expect(cancelaEmAndamento.ok).toBe(true);
      }
    });
  });

  describe("HU-09 — Notificar solicitante quando o técnico cancelar", () => {
    test("envia e-mail ao solicitante quando um técnico cancela o empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();
      const emp = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(emp.ok).toBe(true);

      if (emp.ok) {
        const cancelamento = sistema.cancelarEmprestimo("tec1", emp.dados.id);
        expect(cancelamento.ok).toBe(true);
      }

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

      if (emp.ok) {
        const cancelamento = sistema.cancelarEmprestimo("est1", emp.dados.id);
        expect(cancelamento.ok).toBe(true);
      }

      expect(avisos).toHaveLength(0);
    });
  });

  describe("HU-10 — Consultar agenda do dia de um equipamento", () => {
    test("retorna apenas empréstimos ativos do equipamento no dia ordenados por horário de início", () => {
      const { sistema } = criarAmbiente();

      // Empréstimos no mesmo dia (2027-03-02) fora de ordem cronológica de solicitação
      const tarde = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 15:00"),
        d("2027-03-02 17:00")
      );
      const manha = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      const almocoParaCancelar = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );
      // Empréstimo em outro dia
      const outroDia = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      // Empréstimo em outro equipamento no mesmo dia
      const outroEquip = sistema.solicitarEmprestimo(
        "prof1",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(tarde.ok && manha.ok && almocoParaCancelar.ok && outroDia.ok && outroEquip.ok).toBe(
        true
      );

      if (almocoParaCancelar.ok) {
        sistema.cancelarEmprestimo("prof1", almocoParaCancelar.dados.id);
      }

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 18:30"));

      expect(agenda).toHaveLength(2);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-02 15:00").getTime());
      expect(agenda.every((e) => e.status === "ATIVO")).toBe(true);
    });

    test("retorna lista vazia quando equipamento não possui empréstimos ativos na data", () => {
      const { sistema } = criarAmbiente();
      const agenda = sistema.listarAgendaEquipamento("PROJ1", d("2027-03-05 10:00"));

      expect(agenda).toEqual([]);
    });
  });
});

```
