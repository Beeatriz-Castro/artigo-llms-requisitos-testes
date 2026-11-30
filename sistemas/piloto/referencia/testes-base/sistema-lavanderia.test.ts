// SUÍTE MÍNIMA DE USO NORMAL — define os mutantes "triviais" (npm run triviais).
// Usa cada operação uma vez, com dados válidos, e só confere que deu certo.
// Um mutante que ela mata quebra qualquer uso do sistema (por exemplo, uma regra que
// passa a recusar tudo); matar esse mutante não mostra que uma regra específica foi testada.
// Não acrescente testes de regras aqui.
import { SistemaLavanderia } from "../src/sistema-lavanderia";
import { Maquina, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

const usuarios: Usuario[] = [
  { id: "mor1", nome: "João", perfil: "MORADOR", email: "joao@email.com" },
  { id: "mor2", nome: "Lia", perfil: "MORADOR", email: "lia@email.com" },
  { id: "zel", nome: "Sr. Antônio (zeladoria)", perfil: "ZELADORIA", email: "zeladoria@residencia.br" },
];

const maquinas: Maquina[] = [
  { id: "L1", nome: "Lavadora 1" },
  { id: "L2", nome: "Lavadora 2" },
];

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaLavanderia;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() }; // registra as notificações enviadas
  sistema = new SistemaLavanderia({
    usuarios,
    maquinas,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

describe("uso normal", () => {
  test("reservar uma máquina livre", () => {
    expect(sistema.reservarMaquina("mor1", "L1", d("2027-03-03 10:00")).ok).toBe(true);
  });

  test("cancelar a própria reserva", () => {
    const r = sistema.reservarMaquina("mor1", "L1", d("2027-03-03 10:00"));
    if (!r.ok) throw new Error(r.erro);
    expect(sistema.cancelarReserva("mor1", r.valor.id).ok).toBe(true);
  });

  test("ver as reservas do dia", () => {
    const r = sistema.reservarMaquina("mor1", "L1", d("2027-03-03 10:00"));
    if (!r.ok) throw new Error(r.erro);
    expect(sistema.listarReservas("L1", d("2027-03-03 00:00")).map((x) => x.id)).toEqual([r.valor.id]);
  });
});
