// SUÍTE MÍNIMA DE USO NORMAL — define os mutantes "triviais" (npm run triviais).
// Usa cada operação uma vez, com dados válidos, e só confere que deu certo.
// Um mutante que ela mata quebra qualquer uso do sistema (por exemplo, uma regra que
// passa a recusar tudo); matar esse mutante não mostra que uma regra específica foi testada.
// Não acrescente testes de regras aqui.
import { SistemaRU } from "../src/sistema-ru-agendado";
import { Notificador, Usuario } from "../src/tipos";

const d = (texto: string) => new Date(texto.replace(" ", "T"));
const dia = (texto: string) => {
  const [ano, mes, numero] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, numero);
};

const usuarios: Usuario[] = [
  { id: "est1", nome: "Lucas", perfil: "ESTUDANTE", email: "lucas@alu.ufc.br" },
  { id: "adm", nome: "Fátima (administração)", perfil: "ADMINISTRACAO", email: "ru@ufc.br" },
];

let agora: Date;
let sistema: SistemaRU;

beforeEach(() => {
  agora = d("2027-03-01 08:00");
  sistema = new SistemaRU({
    usuarios,
    vagas: { ALMOCO: 3, JANTAR: 2 },
    notificador: { notificar: jest.fn() } as Notificador,
    relogio: { agora: () => agora },
  });
});

describe("uso normal", () => {
  test("reservar uma refeição", () => {
    expect(sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL").ok).toBe(true);
  });

  test("cancelar a própria reserva", () => {
    const r = sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
    if (!r.ok) throw new Error(r.erro);
    expect(sistema.cancelarReserva("est1", r.valor.id).ok).toBe(true);
  });

  test("ver o resumo da refeição", () => {
    sistema.reservarRefeicao("est1", dia("2027-03-03"), "ALMOCO", "TRADICIONAL");
    expect(sistema.resumoDaRefeicao(dia("2027-03-03"), "ALMOCO")).toEqual({ tradicional: 1, vegetariano: 0 });
  });
});
