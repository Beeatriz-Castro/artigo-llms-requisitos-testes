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

// Monta o sistema com os dados de exemplo.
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
// Testes automatizados
// ---------------------------------------------------------------------------

describe("EmprestaCampus", () => {
  describe("HU01 - Solicitar empréstimo de equipamento", () => {
    test.each([
      ["estudante", "est1", "NB1"],
      ["estudante", "est1", "CAM1"],
      ["professor", "prof1", "NB1"],
      ["professor", "prof1", "CAM1"],
      ["professor", "prof1", "PROJ1"],
    ])("deve permitir solicitação válida para %s", (_perfil, usuario, equipamento) => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        usuario,
        equipamento,
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir estudante de solicitar projetor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir técnico de solicitar empréstimo para si mesmo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "tec1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir solicitação para usuário inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "inexistente",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir solicitação para equipamento inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "inexistente",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU02 - Definir horários do empréstimo", () => {
    test("deve permitir empréstimo de exatamente uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir empréstimo de exatamente seis horas para professor", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir empréstimo de exatamente três horas para estudante", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir empréstimo inferior a uma hora", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir empréstimo superior a seis horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 16:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir estudante de solicitar empréstimo superior a três horas", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 13:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir empréstimo com retirada e devolução em dias diferentes", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 18:00"),
        d("2027-03-02 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir horário final anterior ao inicial", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir empréstimo com horários iguais", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU03 - Prazo de antecedência", () => {
    test("deve permitir retirada exatamente uma hora após o momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 09:00"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir retirada com menos de uma hora de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:59"),
        d("2027-03-01 10:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir retirada exatamente quinze dias após o momento atual", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:00"),
        d("2027-03-16 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir retirada com mais de quinze dias de antecedência", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-16 08:01"),
        d("2027-03-16 09:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir solicitação com retirada no passado", () => {
      const { sistema } = criarAmbiente(d("2027-03-01 08:00"));

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:00"),
        d("2027-03-01 08:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU04 - Horário de funcionamento", () => {
    test.skip("deve permitir empréstimo iniciado às 8h e encerrado às 9h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 08:00"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir devolução exatamente às 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 19:00"),
        d("2027-03-01 20:00")
      );

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir retirada antes das 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 07:59"),
        d("2027-03-01 09:00")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir retirada depois das 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 20:01"),
        d("2027-03-01 21:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir devolução antes das 8h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 08:00"),
        d("2027-03-01 08:59")
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir devolução depois das 20h", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-01 14:00"),
        d("2027-03-01 20:01")
      );

      expect(resultado.ok).toBe(false);
    });

    test.each([
      ["sábado", "2027-03-06"],
      ["domingo", "2027-03-07"],
    ])("deve impedir empréstimos no %s", (_dia, data) => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d(`${data} 10:00`),
        d(`${data} 11:00`)
      );

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir empréstimo quando a devolução ocorrer no sábado", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "prof1",
        "NB1",
        d("2027-03-05 18:00"),
        d("2027-03-06 10:00")
      );

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU05 - Disponibilidade e conflitos de horário", () => {
    test("deve permitir duas reservas consecutivas sem sobreposição", () => {
      const { sistema } = criarAmbiente();

      const primeira = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(segunda.ok).toBe(true);
    });

    test("deve impedir reservas com sobreposição parcial", () => {
      const { sistema } = criarAmbiente();

      const primeira = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );

      expect(segunda.ok).toBe(false);
    });

    test("deve impedir reservas quando uma começa antes e termina durante outra", () => {
      const { sistema } = criarAmbiente();

      const primeira = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 11:00"),
        d("2027-03-01 13:00")
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 12:00")
      );

      expect(segunda.ok).toBe(false);
    });

    test("deve permitir reservas simultâneas de equipamentos diferentes", () => {
      const { sistema } = criarAmbiente();

      const primeira = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeira.ok).toBe(true);

      const segunda = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(segunda.ok).toBe(true);
    });

    test("deve permitir nova reserva após cancelamento da reserva conflitante", () => {
      const { sistema } = criarAmbiente();

      const primeira = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeira.ok).toBe(true);

      if (!primeira.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", primeira.dados.id);
      expect(cancelamento.ok).toBe(true);

      const segunda = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(segunda.ok).toBe(true);
    });
  });

  describe("HU06 - Limite de empréstimos por pessoa", () => {
    test("deve permitir dois empréstimos ativos para a mesma pessoa", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(true);
    });

    test("deve impedir terceiro empréstimo ativo para a mesma pessoa", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test("deve contar empréstimos futuros no limite de dois", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-02 11:00"),
        d("2027-03-02 12:00")
      );

      expect(segundo.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-02 12:00"),
        d("2027-03-02 13:00")
      );

      expect(terceiro.ok).toBe(false);
    });

    test.skip("deve permitir novo empréstimo após cancelamento de um dos dois anteriores", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", primeiro.dados.id);
      expect(cancelamento.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00")
      );

      expect(terceiro.ok).toBe(true);
    });

    test.skip("deve permitir novo empréstimo após o término dos anteriores", () => {
      const { sistema, relogio } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(true);

      relogio.definir(d("2027-03-01 12:00"));

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 13:00"),
        d("2027-03-01 14:00")
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  describe("HU07 - Cancelamento pelo próprio usuário", () => {
    test("deve permitir usuário cancelar seu próprio empréstimo com antecedência", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo("est1", emprestimo.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir usuário de cancelar empréstimo de outra pessoa", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo("est2", emprestimo.dados.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir cancelamento pelo usuário com menos de uma hora de antecedência", () => {
      const { sistema, relogio } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      relogio.definir(d("2027-03-01 09:01"));

      const resultado = sistema.cancelarEmprestimo("est1", emprestimo.dados.id);

      expect(resultado.ok).toBe(false);
    });

    test("deve permitir cancelamento pelo usuário exatamente uma hora antes", () => {
      const { sistema, relogio } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      relogio.definir(d("2027-03-01 09:00"));

      const resultado = sistema.cancelarEmprestimo("est1", emprestimo.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("não deve enviar notificação quando o próprio usuário cancela", () => {
      const { sistema, avisos } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo("est1", emprestimo.dados.id);

      expect(resultado.ok).toBe(true);
      expect(avisos).toHaveLength(0);
    });

    test("deve impedir cancelamento de empréstimo inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo("est1", "inexistente");

      expect(resultado.ok).toBe(false);
    });
  });

  describe("HU08 - Cancelamento pelo técnico", () => {
    test("deve permitir técnico cancelar empréstimo de outro usuário", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve permitir técnico cancelar empréstimo com retirada em menos de uma hora", () => {
      const { sistema, relogio } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      relogio.definir(d("2027-03-01 09:59"));

      const resultado = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve enviar notificação ao usuário quando técnico cancela empréstimo", () => {
      const { sistema, avisos } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);

      expect(resultado.ok).toBe(true);
      expect(avisos.length).toBeGreaterThan(0);
      expect(avisos[0].destinatario).toBe("ana@campus.edu");
    });

    test("deve permitir técnico cancelar empréstimo de professor", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "prof1",
        "PROJ1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const resultado = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);

      expect(resultado.ok).toBe(true);
    });

    test("deve impedir cancelamento por usuário técnico inexistente", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.cancelarEmprestimo("tecnico-inexistente", "emprestimo-inexistente");

      expect(resultado.ok).toBe(false);
    });

    test("deve impedir que usuário comum cancele empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const primeiroCancelamento = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);
      expect(primeiroCancelamento.ok).toBe(true);

      const segundoCancelamento = sistema.cancelarEmprestimo("est1", emprestimo.dados.id);
      expect(segundoCancelamento.ok).toBe(false);
    });

    test.skip("deve liberar o limite de empréstimos após cancelamento pelo técnico", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est1",
        "CAM1",
        d("2027-03-01 11:00"),
        d("2027-03-01 12:00")
      );

      expect(segundo.ok).toBe(true);

      if (!primeiro.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", primeiro.dados.id);
      expect(cancelamento.ok).toBe(true);

      const terceiro = sistema.solicitarEmprestimo(
        "est1",
        "PROJ1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00")
      );

      expect(terceiro.ok).toBe(true);
    });
  });

  describe("HU09 - Agenda diária dos equipamentos", () => {
    test("deve retornar agenda vazia quando não houver empréstimos", () => {
      const { sistema } = criarAmbiente();

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01"));

      expect(agenda).toEqual([]);
    });

    test("deve listar empréstimos do equipamento na data consultada", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00")
      );

      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01"));

      expect(agenda).toHaveLength(2);
    });

    test("deve ordenar agenda por horário crescente", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 12:00"),
        d("2027-03-01 13:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01"));

      expect(agenda).toHaveLength(2);

      expect(agenda[0].inicio.getTime()).toBeLessThan(agenda[1].inicio.getTime());
    });

    test("deve listar somente empréstimos do equipamento consultado", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "CAM1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].equipamentoId).toBe("NB1");
    });

    test("deve listar somente empréstimos da data consultada", () => {
      const { sistema } = criarAmbiente();

      const primeiro = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(primeiro.ok).toBe(true);

      const segundo = sistema.solicitarEmprestimo(
        "est2",
        "NB1",
        d("2027-03-02 10:00"),
        d("2027-03-02 11:00")
      );

      expect(segundo.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01"));

      expect(agenda).toHaveLength(1);
      expect(agenda[0].inicio.getDate()).toBe(1);
    });

    test("deve excluir empréstimos cancelados da agenda ativa", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);
      expect(cancelamento.ok).toBe(true);

      const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01"));

      expect(agenda).toHaveLength(0);
    });
  });

  describe("Validações adicionais e integridade", () => {
    test("deve retornar empréstimo criado com status ativo", () => {
      const { sistema } = criarAmbiente();

      const resultado = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      expect(resultado.dados.status).toBe("ATIVO");
    });

    test("deve retornar empréstimo com os dados informados", () => {
      const { sistema } = criarAmbiente();

      const inicio = d("2027-03-01 10:00");
      const fim = d("2027-03-01 11:00");

      const resultado = sistema.solicitarEmprestimo("est1", "NB1", inicio, fim);

      expect(resultado.ok).toBe(true);

      if (!resultado.ok) return;

      expect(resultado.dados.usuarioId).toBe("est1");
      expect(resultado.dados.equipamentoId).toBe("NB1");
      expect(resultado.dados.inicio.getTime()).toBe(inicio.getTime());
      expect(resultado.dados.fim.getTime()).toBe(fim.getTime());
      expect(resultado.dados.id).toBeTruthy();
    });

    test("deve retornar status cancelado após cancelamento", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("est1", emprestimo.dados.id);

      expect(cancelamento.ok).toBe(true);

      if (!cancelamento.ok) return;

      expect(cancelamento.dados.status).toBe("CANCELADO");
    });

    test("deve preservar o registro cancelado no histórico retornado pelo cancelamento", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const cancelamento = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);

      expect(cancelamento.ok).toBe(true);

      if (!cancelamento.ok) return;

      expect(cancelamento.dados.id).toBe(emprestimo.dados.id);
      expect(cancelamento.dados.usuarioId).toBe("est1");
      expect(cancelamento.dados.equipamentoId).toBe("NB1");
    });

    test("deve impedir novo cancelamento de empréstimo já cancelado", () => {
      const { sistema } = criarAmbiente();

      const emprestimo = sistema.solicitarEmprestimo(
        "est1",
        "NB1",
        d("2027-03-01 10:00"),
        d("2027-03-01 11:00")
      );

      expect(emprestimo.ok).toBe(true);

      if (!emprestimo.ok) return;

      const primeiro = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);
      expect(primeiro.ok).toBe(true);

      const segundo = sistema.cancelarEmprestimo("tec1", emprestimo.dados.id);
      expect(segundo.ok).toBe(false);
    });
  });
});
