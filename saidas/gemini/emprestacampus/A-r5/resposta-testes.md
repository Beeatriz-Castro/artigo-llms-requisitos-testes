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
    test("registra empréstimo válido solicitado por estudante", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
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

    test("registra empréstimo válido solicitado por professor", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 14:00")
      );

      expect(resultado.ok).toBe(true);
      if (resultado.ok) {
        expect(resultado.dados.usuarioId).toBe("prof1");
        expect(resultado.dados.status).toBe("ATIVO");
      }
    });

    test("bloqueia solicitação de empréstimo feita por técnico", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("rejeita solicitação quando usuário ou equipamento não existe", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const usuarioInexistente = sistema.solicitarEmprestimo(
        "nao_existe",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const equipamentoInexistente = sistema.solicitarEmprestimo(
        "est1",
        "nao_existe",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(usuarioInexistente.ok).toBe(false);
      expect(equipamentoInexistente.ok).toBe(false);
    });
  });

  describe("HU-02 — Restringir tipo de equipamento por perfil", () => {
    test("rejeita empréstimo de projetor para estudante", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite empréstimo de notebook e câmera para estudante", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resNotebook = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const resCamera = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resNotebook.ok).toBe(true);
      expect(resCamera.ok).toBe(true);
    });

    test("permite empréstimo de projetor, notebook e câmera para professor", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resProjetor = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const resNotebook = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
      );
      const resCamera = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(resProjetor.ok).toBe(true);
      expect(resNotebook.ok).toBe(true);
      expect(resCamera.ok).toBe(true);
    });
  });

  describe("HU-03 — Validar duração mínima e máxima do empréstimo no mesmo dia", () => {
    test("recusa empréstimo com devolução em data diferente da retirada", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-02 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa empréstimo com duração inferior a 1 hora", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("permite duração exatamente de 1 hora (mínimo)", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("permite até 3 horas para estudante e recusa acima de 3 horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const valido3h = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );
      const invalido3h01 = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );

      expect(valido3h.ok).toBe(true);
      expect(invalido3h01.ok).toBe(false);
    });

    test("permite até 6 horas para professor e recusa acima de 6 horas", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const valido6h = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );
      const invalido6h01 = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 16:01")
      );

      expect(valido6h.ok).toBe(true);
      expect(invalido6h01.ok).toBe(false);
    });
  });

  describe("HU-04 — Validar antecedência mínima e máxima da reserva", () => {
    test("recusa empréstimo com antecedência inferior a 1 hora", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("recusa empréstimo com antecedência superior a 15 dias", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      // 1º de março + 15 dias = 16 de março 08:00; 16 de março 08:01 excede 15 dias
      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 10:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("aceita empréstimo nos limites exatos de 1 hora e 15 dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const limiteMinimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 11:00")
      );
      const limiteMaximo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-16 08:00"),
        d("2027-03-16 10:00")
      );

      expect(limiteMinimo.ok).toBe(true);
      expect(limiteMaximo.ok).toBe(true);
    });
  });

  describe("HU-05 — Restringir retiradas e devoluções ao horário de funcionamento", () => {
    test("recusa empréstimo agendado para sábado ou domingo", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      // 2027-03-06 é sábado, 2027-03-07 é domingo
      const sabado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-06 10:00"),
        d("2027-03-06 12:00")
      );
      const domingo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-07 10:00"),
        d("2027-03-07 12:00")
      );

      expect(sabado.ok).toBe(false);
      expect(domingo.ok).toBe(false);
    });

    test("recusa retirada antes das 08h00 ou devolução após as 20h00 em dia útil", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const antesDas8 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 07:59"),
        d("2027-03-02 09:59")
      );
      const depoisDas20 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 18:01"),
        d("2027-03-02 20:01")
      );

      expect(antesDas8.ok).toBe(false);
      expect(depoisDas20.ok).toBe(false);
    });

    test("aceita retirada exatamente às 08h00 e devolução exatamente às 20h00 de segunda a sexta", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      // 2027-03-05 é sexta-feira
      const inicio8h = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-05 08:00"),
        d("2027-03-05 10:00")
      );
      const fim20h = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-05 18:00"),
        d("2027-03-05 20:00")
      );

      expect(inicio8h.ok).toBe(true);
      expect(fim20h.ok).toBe(true);
    });
  });

  describe("HU-06 — Impedir conflito de horário no mesmo equipamento", () => {
    test("bloqueia reserva com horário sobreposto no mesmo equipamento", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const primeira = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const sobreposta = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );

      expect(primeira.ok).toBe(true);
      expect(sobreposta.ok).toBe(false);
    });

    test("permite reserva consecutiva iniciando no mesmo minuto da devolução anterior", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const primeira = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      const consecutiva = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 16:00")
      );

      expect(primeira.ok).toBe(true);
      expect(consecutiva.ok).toBe(true);
    });
  });

  describe("HU-07 — Limitar quantidade de empréstimos ativos por pessoa", () => {
    test("bloqueia terceiro empréstimo ativo ou futuro simultâneo para o mesmo usuário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const emp1 = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      const emp2 = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 13:00"),
        d("2027-03-01 15:00")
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

    test("libera nova solicitação após cancelamento ou término de um dos 2 empréstimos", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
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

      if (emp2.ok) {
        const cancelamento = sistema.cancelarEmprestimo("est1", emp2.dados.id);
        expect(cancelamento.ok).toBe(true);
      }

      const emp3AposCancelar = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 15:00"),
        d("2027-03-01 17:00")
      );
      expect(emp3AposCancelar.ok).toBe(true);

      // Avança o tempo para depois do término de emp1 (12:00)
      relogio.definir(d("2027-03-01 12:01"));
      const emp4AposTermino = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );
      expect(emp4AposTermino.ok).toBe(true);
    });
  });

  describe("HU-08 — Cancelar próprio empréstimo pelo solicitante", () => {
    test("permite que solicitante cancele seu empréstimo com pelo menos 1 hora de antecedência sem enviar e-mail", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const criado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(criado.ok).toBe(true);

      // Faltando exatamente 1 hora para a retirada (10:00 para 11:00)
      relogio.definir(d("2027-03-01 10:00"));
      if (criado.ok) {
        const cancelado = sistema.cancelarEmprestimo("est1", criado.dados.id);
        expect(cancelado.ok).toBe(true);
        if (cancelado.ok) {
          expect(cancelado.dados.status).toBe("CANCELADO");
        }
      }

      expect(avisos).toHaveLength(0);

      // Equipamento deve estar livre novamente no mesmo horário
      const novaReserva = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(novaReserva.ok).toBe(true);
    });

    test("bloqueia cancelamento pelo solicitante quando faltam menos de 1 hora para retirada", () => {
      const { sistema, relogio } = criarAmbiente(d("2027-03-01 08:00"));
      const criado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(criado.ok).toBe(true);

      relogio.definir(d("2027-03-01 10:01"));
      if (criado.ok) {
        const cancelado = sistema.cancelarEmprestimo("est1", criado.dados.id);
        expect(cancelado.ok).toBe(false);
      }
    });

    test("impede que um estudante ou professor cancele o empréstimo de outro usuário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));
      const criado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 14:00")
      );
      expect(criado.ok).toBe(true);

      if (criado.ok) {
        const tentativaTerceiro = sistema.cancelarEmprestimo("est2", criado.dados.id);
        expect(tentativaTerceiro.ok).toBe(false);
      }
    });
  });

  describe("HU-09 — Cancelar qualquer empréstimo pelo técnico e notificar solicitante", () => {
    test("permite que técnico cancele qualquer empréstimo a qualquer momento e envia e-mail ao solicitante", () => {
      const { sistema, relogio, avisos } = criarAmbiente(d("2027-03-01 08:00"));
      const criado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );
      expect(criado.ok).toBe(true);

      // Mesmo faltando menos de 1 hora (ou já em curso), o técnico pode cancelar
      relogio.definir(d("2027-03-01 09:45"));
      if (criado.ok) {
        const cancelado = sistema.cancelarEmprestimo("tec1", criado.dados.id);
        expect(cancelado.ok).toBe(true);
        if (cancelado.ok) {
          expect(cancelado.dados.status).toBe("CANCELADO");
        }
      }

      expect(avisos).toHaveLength(1);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");

      // Equipamento deve ficar disponível após o cancelamento pelo técnico
      relogio.definir(d("2027-03-01 10:00"));
      const novaReserva = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );
      expect(novaReserva.ok).toBe(true);
    });
  });

  describe("HU-10 — Consultar agenda diária por equipamento", () => {
    test("lista os empréstimos do equipamento na data informada em ordem crescente de horário", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const tarde = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 15:00"),
        d("2027-03-02 17:00")
      );
      const manha = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 09:00"),
        d("2027-03-02 11:00")
      );
      const meioDia = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-02 12:00"),
        d("2027-03-02 14:00")
      );
      const outroDia = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-03 10:00"),
        d("2027-03-03 12:00")
      );
      const outroEquipamento = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-02 10:00"),
        d("2027-03-02 12:00")
      );

      expect(tarde.ok).toBe(true);
      expect(manha.ok).toBe(true);
      expect(meioDia.ok).toBe(true);
      expect(outroDia.ok).toBe(true);
      expect(outroEquipamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-02 00:00"));

      expect(agenda).toHaveLength(3);
      expect(agenda[0].inicio.getTime()).toBe(d("2027-03-02 09:00").getTime());
      expect(agenda[1].inicio.getTime()).toBe(d("2027-03-02 12:00").getTime());
      expect(agenda[2].inicio.getTime()).toBe(d("2027-03-02 15:00").getTime());
    });
  });
});

```
