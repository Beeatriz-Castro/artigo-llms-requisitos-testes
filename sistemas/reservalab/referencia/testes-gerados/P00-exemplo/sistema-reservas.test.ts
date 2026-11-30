// EXEMPLO FICTÍCIO de conjunto de testes gerado, para testar o script de avaliação.
// Tem acertos, um teste inválido (regra errada para monitor: "até 3 horas") e omissões
// (não testa funcionamento no sábado, limite de 3 reservas, aviso ao técnico nem consulta).
import { SistemaReservas } from "../src/sistema-reservas";
import { Laboratorio, Notificador, Usuario } from "../src/tipos";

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

let agora: Date;
let notificador: { notificar: jest.Mock };
let sistema: SistemaReservas;

beforeEach(() => {
  agora = d("2027-03-01 08:00");
  notificador = { notificar: jest.fn() };
  sistema = new SistemaReservas({
    laboratorios,
    usuarios,
    notificador: notificador as Notificador,
    relogio: { agora: () => agora },
  });
});

describe("Reservas", () => {
  test("professor reserva laboratório livre", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
    expect(r.ok).toBe(true);
  });

  test("não pode reservar mais de 4 horas", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 13:00"));
    expect(r.ok).toBe(false);
  });

  test("precisa de 24 horas de antecedência", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-01 20:00"), d("2027-03-01 21:00"));
    expect(r.ok).toBe(false);
  });

  test("não pode reservar no domingo", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-07 08:00"), d("2027-03-07 10:00"));
    expect(r.ok).toBe(false);
  });

  describe("conflitos", () => {
    test("não pode reservar horário ocupado", () => {
      sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
      const r = sistema.solicitarReserva("prof2", "INF1", d("2027-03-03 09:00"), d("2027-03-03 11:00"));
      expect(r.ok).toBe(false);
    });
  });

  test("monitor pode reservar até 3 horas", () => {
    const r = sistema.solicitarReserva("mon1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 11:00"));
    expect(r.ok).toBe(true);
  });
});

describe("Cancelamento", () => {
  test("professor cancela a própria reserva", () => {
    const r = sistema.solicitarReserva("prof1", "INF1", d("2027-03-03 08:00"), d("2027-03-03 10:00"));
    if (!r.ok) throw new Error("a reserva deveria ter sido criada");
    expect(sistema.cancelarReserva("prof1", r.valor.id).ok).toBe(true);
  });
});
