import { SistemaEmprestaCampus } from "../src/sistema-emprestacampus";
import { Equipamento, Notificador, Relogio, Usuario } from "../src/tipos";

function d(texto: string): Date {
  const [data, hora] = texto.split(" ");
  const [ano, mes, dia] = data.split("-").map(Number);
  const [h, m] = (hora ?? "00:00").split(":").map(Number);
  return new Date(ano, mes - 1, dia, h, m, 0, 0);
}

function criarAmbiente(agoraInicial: Date = d("2027-03-01 08:00")) {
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

describe("Suíte mínima — EmprestaCampus", () => {
  test("solicitar empréstimo válido", () => {
    const { sistema } = criarAmbiente();
    const res = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-01 09:00"),
      d("2027-03-01 11:00")
    );
    expect(res.ok).toBe(true);
  });

  test("cancelar empréstimo válido", () => {
    const { sistema } = criarAmbiente();
    const res = sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-01 10:00"),
      d("2027-03-01 12:00")
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      const canc = sistema.cancelarEmprestimo("est1", res.dados.id);
      expect(canc.ok).toBe(true);
    }
  });

  test("listar agenda do equipamento", () => {
    const { sistema } = criarAmbiente();
    sistema.solicitarEmprestimo(
      "est1",
      "NB1",
      d("2027-03-01 10:00"),
      d("2027-03-01 12:00")
    );
    const agenda = sistema.listarAgendaEquipamento("NB1", d("2027-03-01 00:00"));
    expect(agenda.length).toBe(1);
  });
});