// SUÍTE MÍNIMA DE USO NORMAL — define os mutantes "triviais" (npm run triviais).
// Usa cada operação uma vez, com dados válidos, e só confere que deu certo.
// Um mutante que ela mata quebra qualquer uso do sistema (por exemplo, uma regra que
// passa a recusar tudo); matar esse mutante não mostra que uma regra específica foi testada.
// Não acrescente testes de regras aqui.
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

// ---------------------------------------------------------------------------
// Preparação (pode usar e adaptar à vontade)
// ---------------------------------------------------------------------------

// Cria datas no horário local: d("2027-03-03 14:30") = 3 de março de 2027, 14h30.
const d = (texto: string) => new Date(texto.replace(" ", "T"));

const laboratorios: Laboratorio[] = [
  { id: "INF1", nome: "Informática 1", tipo: "INFORMATICA", emailTecnico: "tec.inf1@ufc.br" },
  { id: "INF2", nome: "Informática 2", tipo: "INFORMATICA", emailTecnico: "tec.inf2@ufc.br" },
  { id: "QUI", nome: "Química", tipo: "QUIMICA", emailTecnico: "tec.qui@ufc.br" },
];

const usuarios: Usuario[] = [
  { id: "prof1", nome: "Prof. Ana", perfil: "PROFESSOR" },
  { id: "prof2", nome: "Prof. Bruno", perfil: "PROFESSOR" },
  { id: "mon1", nome: "Carla (monitora)", perfil: "MONITOR" },
  { id: "coord", nome: "Profa. Helena", perfil: "COORDENACAO" },
];

// Momento atual para o sistema. Para "avançar o tempo" dentro de um teste,
// basta mudar esta variável (ex.: agora = d("2027-03-02 10:00");).
let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaReservas;

beforeEach(() => {
  agora = d("2027-03-01 08:00"); // segunda-feira, 1º de março de 2027, 8h
  notificador = { notificar: jest.fn() }; // registra as notificações enviadas
  sistema = new SistemaReservas({
    laboratorios,
    usuarios,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

describe("uso normal", () => {
  test("reservar um laboratório", () => {
    expect(sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00")).ok).toBe(true);
  });

  test("cancelar a própria reserva", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
    if (!r.ok) throw new Error(r.erro);
    expect(sistema.cancelarReserva("prof1", r.valor.id).ok).toBe(true);
  });

  test("ver as reservas do dia", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
    if (!r.ok) throw new Error(r.erro);
    expect(sistema.listarReservas("INF1", d("2027-03-03 00:00")).map((x) => x.id)).toEqual([r.valor.id]);
  });
});
