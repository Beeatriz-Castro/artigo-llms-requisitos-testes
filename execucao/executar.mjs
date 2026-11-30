// Envia os prompts às quatro LLMs pelas APIs e salva as respostas em saidas/.
//
//   node execucao/executar.mjs --testar                       confere chaves e modelos (custo quase zero)
//   node execucao/executar.mjs --sistema piloto --rep 1 --simular   mostra o que seria feito, sem chamar nada
//   node execucao/executar.mjs --sistema piloto --rep 1       roda de verdade
//
// Cada rodada fica em saidas/<llm>/<sistema>/<A|B>-r<n>/ com as respostas e um meta.json
// (modelo, versão, data, sistema, caminho, repetição, parâmetros, tokens, tempo).
// Rodadas já completas são puladas; se a execução parar no meio, é só rodar de novo.
// Veja execucao/LEIA-ME.md.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ErroPrompt, promptRequisitos, promptTestes, raiz, requisitosReferencia } from "./prompts.mjs";
import { APIS_CONHECIDAS, ErroAPI, chamarLLM, parametrosEnviados } from "./provedores.mjs";

const AJUDA = `
Uso: node execucao/executar.mjs [opções]

  --sistema <nomes>   sistemas, separados por vírgula (ex.: piloto ou reservalab,vetagenda)
  --llm <nomes>       claude, gemini, deepseek, chatgpt (padrão: as quatro)
  --caminho <A,B>     caminhos (padrão: A,B)
  --rep <n>           repetições: 1, 1-5 ou 1,3 (padrão: 1-5)
  --simular           só mostra o plano: nada é enviado nem salvo
  --testar            manda uma mensagem curta a cada LLM para conferir chave e modelo
  --refazer           apaga e refaz as rodadas escolhidas, mesmo as completas (cuidado!)
  --config <arquivo>  outro arquivo de configuração (padrão: execucao/config.json)
`;

function parar(mensagem) {
  console.error(`Erro: ${mensagem}`);
  console.error("Use --ajuda para ver as opções.");
  process.exit(1);
}

const lista = (texto) => texto.split(",").map((s) => s.trim()).filter(Boolean);

function repeticoes(texto) {
  const numeros = new Set();
  for (const parte of lista(texto)) {
    const m = parte.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) parar(`repetição inválida: "${parte}".`);
    const [de, ate] = [Number(m[1]), Number(m[2] ?? m[1])];
    if (de < 1 || ate < de) parar(`repetição inválida: "${parte}".`);
    for (let n = de; n <= ate; n++) numeros.add(n);
  }
  return [...numeros].sort((a, b) => a - b);
}

function lerArgumentos(argv) {
  const op = {
    sistemas: null,
    llms: null,
    caminhos: ["A", "B"],
    reps: [1, 2, 3, 4, 5],
    simular: false,
    testar: false,
    refazer: false,
    config: path.join(raiz, "execucao", "config.json"),
  };
  for (let i = 0; i < argv.length; i++) {
    const opcao = argv[i];
    const valor = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith("--")) parar(`faltou o valor de ${opcao}.`);
      return v;
    };
    switch (opcao) {
      case "--sistema": op.sistemas = lista(valor()); break;
      case "--llm": op.llms = lista(valor()).map((s) => s.toLowerCase()); break;
      case "--caminho": op.caminhos = lista(valor()).map((s) => s.toUpperCase()); break;
      case "--rep": op.reps = repeticoes(valor()); break;
      case "--simular": op.simular = true; break;
      case "--testar": op.testar = true; break;
      case "--refazer": op.refazer = true; break;
      case "--config": op.config = path.resolve(valor()); break;
      case "--ajuda": case "--help": case "-h": console.log(AJUDA); process.exit(0); break;
      default: parar(`opção desconhecida: ${opcao}`);
    }
  }
  return op;
}

// Lê o .env da raiz do repositório (CHAVE=valor), sem sobrescrever variáveis já definidas.
function carregarEnv() {
  const arquivo = path.join(raiz, ".env");
  if (!fs.existsSync(arquivo)) return;
  for (const linha of fs.readFileSync(arquivo, "utf8").split(/\r?\n/)) {
    if (/^\s*#/.test(linha)) continue;
    const m = linha.match(/^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let valor = m[2];
    if (/^(["']).*\1$/.test(valor)) valor = valor.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = valor;
  }
}

function carregarConfig(arquivo) {
  if (!fs.existsSync(arquivo)) parar(`não achei a configuração ${arquivo}.`);
  const config = JSON.parse(fs.readFileSync(arquivo, "utf8"));
  for (const [nome, cfg] of Object.entries(config.llms ?? {})) {
    for (const campo of ["api", "url", "modelo", "chave"]) {
      if (!cfg[campo]) parar(`em config.json, falta "${campo}" em ${nome}.`);
    }
    if (!APIS_CONHECIDAS.includes(cfg.api)) parar(`em config.json, api "${cfg.api}" desconhecida em ${nome}.`);
    cfg.parametros ??= {};
  }
  return config;
}

// Data e hora locais com fuso, por exemplo 2026-12-01T14:03:22-03:00.
function agoraISO(d = new Date()) {
  const minutos = -d.getTimezoneOffset();
  const dois = (n) => String(Math.floor(Math.abs(n))).padStart(2, "0");
  const local = new Date(d.getTime() + minutos * 60000).toISOString().slice(0, 19);
  return `${local}${minutos >= 0 ? "+" : "-"}${dois(minutos / 60)}:${dois(minutos % 60)}`;
}

const sha256 = (texto) => crypto.createHash("sha256").update(texto, "utf8").digest("hex");

function git(...args) {
  try {
    return execFileSync("git", args, { cwd: raiz, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/**
 * Tira o arquivo de testes da resposta. Regra fixa (registrada em meta.json):
 * - um bloco ```...```: usa o bloco;
 * - vários blocos: usa o maior e avisa para conferir;
 * - bloco sem fechamento (resposta cortada): remove só as linhas de ```;
 * - sem blocos: usa a resposta inteira.
 */
export function extrairCodigo(texto) {
  const blocos = [...texto.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]);
  if (blocos.length === 1) return { codigo: blocos[0].trimEnd() + "\n", descricao: "bloco de código" };
  if (blocos.length > 1) {
    const maior = blocos.reduce((a, b) => (b.length > a.length ? b : a));
    return { codigo: maior.trimEnd() + "\n", descricao: `maior de ${blocos.length} blocos de código (conferir)` };
  }
  if (texto.includes("```")) {
    const codigo = texto.split(/\r?\n/).filter((l) => !/^\s*```/.test(l)).join("\n").trim();
    return { codigo: codigo + "\n", descricao: "bloco sem fechamento: marcas ``` removidas (conferir)" };
  }
  return { codigo: texto.trim() + "\n", descricao: "resposta inteira (sem bloco de código)" };
}

function estadoDaRodada(rodada) {
  const arquivo = path.join(rodada.pasta, "meta.json");
  if (!fs.existsSync(arquivo)) return { estado: "nova", meta: null };
  const meta = JSON.parse(fs.readFileSync(arquivo, "utf8"));
  return { estado: meta.completa ? "pronta" : "parcial", meta };
}

function chamadasPendentes(rodada, meta) {
  if (meta?.completa) return 0;
  const faltaTestes = meta?.etapas?.testes ? 0 : 1;
  const faltaRequisitos = rodada.caminho === "A" && !meta?.etapas?.requisitos ? 1 : 0;
  return faltaTestes + faltaRequisitos;
}

async function executarEtapa(rodada, cfg, chave, geral, prompt, nome) {
  const inicio = new Date();
  const r = await chamarLLM(cfg, chave, prompt, geral, (msg) =>
    console.log(`[${rodada.llm}] ${rodada.rotulo} ${nome}: ${msg}`),
  );
  const info = {
    inicio: agoraISO(inicio),
    duracao_s: Math.round((Date.now() - inicio.getTime()) / 100) / 10,
    modelo_respondido: r.modeloRespondido,
    ...(r.impressaoDigital ? { impressao_digital: r.impressaoDigital } : {}),
    id_resposta: r.idResposta,
    motivo_fim: r.motivoFim,
    truncada: r.truncada,
    tentativas: r.tentativas,
    uso: r.uso,
    prompt_sha256: sha256(prompt),
    caracteres_prompt: prompt.length,
    caracteres_resposta: r.texto.length,
  };
  return { r, info };
}

async function executarRodada(rodada, cfg, chave, geral, contexto) {
  const { pasta } = rodada;
  if (contexto.refazer) fs.rmSync(pasta, { recursive: true, force: true });
  let { meta } = estadoDaRodada(rodada);
  if (meta?.completa) return { situacao: "pulada" };
  if (meta && meta.modelo !== cfg.modelo) {
    throw new ErroPrompt(`a parte já feita usou ${meta.modelo}, e a configuração agora pede ${cfg.modelo}. Use --refazer.`);
  }
  fs.mkdirSync(pasta, { recursive: true });
  const escrever = (arquivo, conteudo) => fs.writeFileSync(path.join(pasta, arquivo), conteudo, "utf8");
  const salvarMeta = () => escrever("meta.json", JSON.stringify(meta, null, 2) + "\n");

  meta ??= {
    llm: rodada.llm,
    fornecedor: cfg.fornecedor ?? null,
    modelo: cfg.modelo,
    versao: null,
    sistema: rodada.sistema,
    caminho: rodada.caminho,
    repeticao: rodada.rep,
    data: agoraISO(),
    api: cfg.api,
    endpoint: cfg.url,
    versao_api: cfg.versao_api ?? null,
    parametros: parametrosEnviados(cfg),
    commit: contexto.commit,
    alteracoes_sem_commit: contexto.alteracoesSemCommit,
    etapas: {},
    completa: false,
  };
  salvarMeta();
  const avisos = [];

  let requisitos;
  if (rodada.caminho === "A") {
    if (!meta.etapas.requisitos) {
      const prompt = promptRequisitos(rodada.sistema);
      const { r, info } = await executarEtapa(rodada, cfg, chave, geral, prompt, "requisitos");
      escrever("prompt-requisitos.txt", prompt + "\n");
      escrever("requisitos.md", r.texto.trimEnd() + "\n");
      escrever("resposta-requisitos.json", JSON.stringify(r.json, null, 2) + "\n");
      meta.etapas.requisitos = { arquivo: "requisitos.md", ...info };
      salvarMeta();
      console.log(`[${rodada.llm}] ${rodada.rotulo} requisitos: ok em ${info.duracao_s} s`);
      if (info.truncada) avisos.push("requisitos cortados no limite de tamanho");
    }
    requisitos = fs.readFileSync(path.join(pasta, "requisitos.md"), "utf8");
  } else {
    requisitos = requisitosReferencia(rodada.sistema);
  }

  if (!meta.etapas.testes) {
    const prompt = promptTestes(rodada.sistema, requisitos);
    const { r, info } = await executarEtapa(rodada, cfg, chave, geral, prompt, "testes");
    const extraido = extrairCodigo(r.texto);
    escrever("prompt-testes.txt", prompt + "\n");
    escrever("resposta-testes.md", r.texto.trimEnd() + "\n");
    escrever("testes.test.ts", extraido.codigo);
    escrever("resposta-testes.json", JSON.stringify(r.json, null, 2) + "\n");
    meta.etapas.testes = { arquivo: "testes.test.ts", extracao: extraido.descricao, ...info };
    console.log(`[${rodada.llm}] ${rodada.rotulo} testes: ok em ${info.duracao_s} s (${extraido.descricao})`);
    if (info.truncada) avisos.push("testes cortados no limite de tamanho");
    if (extraido.descricao.includes("conferir")) avisos.push(`testes: ${extraido.descricao}`);
  }

  const versoes = [...new Set(Object.values(meta.etapas).map((e) => e.modelo_respondido).filter(Boolean))];
  meta.versao = versoes.join(" / ") || null;
  meta.completa = true;
  salvarMeta();
  return { situacao: "concluida", avisos };
}

async function executarFaixa(llm, rodadas, cfg, chave, geral, contexto, resumo) {
  for (const rodada of rodadas) {
    try {
      const { situacao, avisos = [] } = await executarRodada(rodada, cfg, chave, geral, contexto);
      if (situacao === "pulada") {
        resumo.puladas++;
        continue;
      }
      resumo.concluidas++;
      for (const aviso of avisos) resumo.avisos.push(`${llm} ${rodada.rotulo}: ${aviso}`);
    } catch (erro) {
      if (!(erro instanceof ErroAPI || erro instanceof ErroPrompt)) throw erro;
      resumo.falhas.push(`${llm} ${rodada.rotulo}: ${erro.message}`);
      console.log(`[${llm}] ${rodada.rotulo}: FALHOU (${erro.message.slice(0, 200)})`);
      // Chave errada, modelo inexistente ou parâmetro inválido: todas as próximas também falhariam.
      if (erro instanceof ErroAPI && erro.status && !erro.repetivel) {
        console.log(`[${llm}] parando ${llm}: confira a chave e o modelo em config.json (use --testar).`);
        resumo.falhas.push(`${llm}: ${rodadas.length - rodadas.indexOf(rodada) - 1} rodada(s) não tentada(s)`);
        return;
      }
    }
  }
}

async function testarConexao(llms, config) {
  console.log("Testando cada LLM com uma mensagem curta (custo quase zero)...\n");
  let falhou = false;
  await Promise.all(
    llms.map(async (llm) => {
      const cfg = config.llms[llm];
      const chave = process.env[cfg.chave];
      if (!chave) {
        falhou = true;
        return console.log(`[${llm}] sem chave: preencha ${cfg.chave} no arquivo .env`);
      }
      try {
        const r = await chamarLLM(cfg, chave, "Responda apenas com a palavra: ok", config, (msg) =>
          console.log(`[${llm}] ${msg}`),
        );
        console.log(`[${llm}] funcionou · modelo pedido: ${cfg.modelo} · modelo que respondeu: ${r.modeloRespondido} · resposta: "${r.texto.trim().slice(0, 40)}"`);
      } catch (erro) {
        falhou = true;
        console.log(`[${llm}] ERRO: ${erro.message.slice(0, 300)}`);
      }
    }),
  );
  process.exit(falhou ? 1 : 0);
}

async function principal() {
  if (Number(process.versions.node.split(".")[0]) < 18) parar("é preciso o Node 18 ou mais novo.");
  const op = lerArgumentos(process.argv.slice(2));
  carregarEnv();
  const config = carregarConfig(op.config);
  const llms = op.llms ?? Object.keys(config.llms);
  for (const llm of llms) if (!config.llms[llm]) parar(`LLM "${llm}" não está em config.json.`);

  if (op.testar) return testarConexao(llms, config);

  if (!op.sistemas) parar("informe o sistema com --sistema (ex.: --sistema piloto).");
  for (const c of op.caminhos) if (!["A", "B"].includes(c)) parar(`caminho inválido: "${c}" (use A ou B).`);
  // Confere já no início se os arquivos dos sistemas existem e os prompts montam.
  try {
    for (const s of op.sistemas) {
      promptRequisitos(s);
      promptTestes(s, requisitosReferencia(s));
    }
  } catch (erro) {
    if (erro instanceof ErroPrompt) parar(erro.message);
    throw erro;
  }

  // Ordem: repetição, depois sistema, depois caminho. Assim as repetições se espalham no tempo.
  const rodadas = [];
  for (const rep of op.reps)
    for (const sistema of op.sistemas)
      for (const caminho of op.caminhos)
        for (const llm of llms)
          rodadas.push({
            llm,
            sistema,
            caminho,
            rep,
            rotulo: `${sistema} ${caminho}-r${rep}`,
            pasta: path.join(raiz, "saidas", llm, sistema, `${caminho}-r${rep}`),
          });

  const contexto = {
    refazer: op.refazer,
    commit: git("rev-parse", "HEAD"),
    alteracoesSemCommit: Boolean(git("status", "--porcelain", "--", "prompts", "execucao/config.json")),
  };

  // Plano por LLM.
  console.log(`Sistemas: ${op.sistemas.join(", ")} · caminhos: ${op.caminhos.join(", ")} · repetições: ${op.reps.join(", ")}\n`);
  let totalChamadas = 0;
  const semChave = [];
  for (const llm of llms) {
    const cfg = config.llms[llm];
    const minhas = rodadas.filter((r) => r.llm === llm);
    const estados = minhas.map((r) => estadoDaRodada(r));
    const contagem = (e) => estados.filter((x) => x.estado === e).length;
    const chamadas = op.refazer
      ? minhas.reduce((t, r) => t + (r.caminho === "A" ? 2 : 1), 0)
      : minhas.reduce((t, r, i) => t + chamadasPendentes(r, estados[i].meta), 0);
    totalChamadas += chamadas;
    const temChave = Boolean(process.env[cfg.chave]);
    if (chamadas > 0 && !temChave) semChave.push(`${llm} (${cfg.chave})`);
    console.log(
      `[${llm}] ${cfg.modelo} · ${minhas.length} rodadas (${contagem("nova")} novas, ${contagem("parcial")} pela metade, ${contagem("pronta")} prontas) · ${chamadas} chamadas · chave: ${temChave ? "ok" : "FALTANDO"}`,
    );
  }
  console.log(`\nTotal: ${totalChamadas} chamadas às APIs.`);
  if (op.refazer) console.log("ATENÇÃO: --refazer apaga e refaz as rodadas escolhidas, inclusive as prontas.");
  if (contexto.alteracoesSemCommit) {
    console.log("ATENÇÃO: prompts/ ou execucao/config.json têm mudanças sem commit. Na execução de verdade, faça o commit antes (T26).");
  }

  if (op.simular) {
    console.log("\nSimulação: nada foi enviado nem salvo.");
    for (const s of op.sistemas) {
      console.log(`  ${s}: prompt de requisitos com ${promptRequisitos(s).length} caracteres; prompt de testes (caminho B) com ${promptTestes(s, requisitosReferencia(s)).length}.`);
    }
    return;
  }
  if (semChave.length) parar(`faltam chaves no arquivo .env: ${semChave.join(", ")}.`);
  if (totalChamadas === 0) return console.log("Nada a fazer: todas as rodadas escolhidas já estão prontas.");

  console.log("\nComeçando. As quatro LLMs rodam ao mesmo tempo, cada uma com uma rodada por vez.\n");
  const resumo = { concluidas: 0, puladas: 0, falhas: [], avisos: [] };
  await Promise.all(
    llms.map((llm) => {
      const cfg = config.llms[llm];
      const minhas = rodadas.filter((r) => r.llm === llm);
      return executarFaixa(llm, minhas, cfg, process.env[cfg.chave], config, contexto, resumo);
    }),
  );

  console.log(`\nResumo: ${resumo.concluidas} rodada(s) concluída(s), ${resumo.puladas} já estavam prontas, ${resumo.falhas.length} problema(s).`);
  for (const a of resumo.avisos) console.log(`  aviso: ${a}`);
  for (const f of resumo.falhas) console.log(`  falha: ${f}`);
  if (resumo.falhas.length) {
    console.log("Rode o mesmo comando de novo para tentar só o que faltou.");
    process.exitCode = 1;
  }
}

await principal();
