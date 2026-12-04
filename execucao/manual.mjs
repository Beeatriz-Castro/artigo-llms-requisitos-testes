// Execução MANUAL, pelos sites gratuitos (claude.ai, gemini.google.com, chat.deepseek.com, chatgpt.com).
// Cada vez que roda, o script:
//   1. registra a resposta que você colou no arquivo indicado (se já tiver colado);
//   2. prepara o próximo prompt, copia para a área de transferência e diz onde colar a resposta.
// As respostas ficam em saidas/<llm>/<sistema>/<A|B>-r<n>/, no mesmo formato da execução por API,
// com um meta.json (modelo mostrado na tela, data, sistema, caminho, repetição).
//
//   node execucao/manual.mjs --llm claude --sistema piloto --rep 1
//   node execucao/manual.mjs --llm claude --sistema piloto --rep 1 --status
//
// Veja execucao/LEIA-ME.md.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline/promises";
import { spawnSync } from "node:child_process";
import { agoraISO, estadoDoRepositorio, extrairCodigo, sha256 } from "./comum.mjs";
import { ErroPrompt, promptRequisitos, promptTestes, raiz, requisitosReferencia } from "./prompts.mjs";

const SITES = {
  claude: { nome: "Claude", site: "claude.ai", fornecedor: "Anthropic" },
  gemini: { nome: "Gemini", site: "gemini.google.com", fornecedor: "Google" },
  deepseek: { nome: "DeepSeek", site: "chat.deepseek.com", fornecedor: "DeepSeek" },
  chatgpt: { nome: "ChatGPT", site: "chatgpt.com", fornecedor: "OpenAI" },
};

const ARQUIVOS = {
  requisitos: { prompt: "prompt-requisitos.txt", resposta: "requisitos.md" },
  testes: { prompt: "prompt-testes.txt", resposta: "resposta-testes.md" },
};

const TAMANHO_MINIMO = 300; // respostas menores costumam ser mensagens de erro ou de limite do site

function parar(mensagem) {
  console.error(`\nErro: ${mensagem}`);
  process.exit(1);
}

const lista = (texto) => texto.split(",").map((s) => s.trim()).filter(Boolean);

function repeticoes(texto) {
  const numeros = new Set();
  for (const parte of lista(texto)) {
    const m = parte.match(/^(\d+)(?:-(\d+))?$/);
    if (!m || Number(m[1]) < 1 || Number(m[2] ?? m[1]) < Number(m[1])) parar(`repetição inválida: "${parte}".`);
    for (let n = Number(m[1]); n <= Number(m[2] ?? m[1]); n++) numeros.add(n);
  }
  return [...numeros].sort((a, b) => a - b);
}

function lerArgumentos(argv) {
  const op = { llm: null, sistemas: null, caminhos: ["A", "B"], reps: [1, 2, 3, 4, 5], modelo: null, aceitar: false, status: false };
  for (let i = 0; i < argv.length; i++) {
    const opcao = argv[i];
    const valor = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith("--")) parar(`faltou o valor de ${opcao}.`);
      return v;
    };
    switch (opcao) {
      case "--llm": op.llm = valor().toLowerCase(); break;
      case "--sistema": op.sistemas = lista(valor()); break;
      case "--caminho": op.caminhos = lista(valor()).map((s) => s.toUpperCase()); break;
      case "--rep": op.reps = repeticoes(valor()); break;
      case "--modelo": op.modelo = valor().trim(); break;
      case "--aceitar": op.aceitar = true; break;
      case "--status": op.status = true; break;
      default: parar(`opção desconhecida: ${opcao}. Exemplo: node execucao/manual.mjs --llm claude --sistema piloto --rep 1`);
    }
  }
  if (!SITES[op.llm]) parar(`informe uma LLM com --llm: ${Object.keys(SITES).join(", ")}.`);
  if (!op.sistemas) parar("informe o sistema com --sistema (ex.: --sistema piloto).");
  for (const c of op.caminhos) if (!["A", "B"].includes(c)) parar(`caminho inválido: "${c}" (use A ou B).`);
  return op;
}

// O mesmo comando, para mostrar ao usuário (com aspas onde precisar).
function comandoAtual() {
  const args = process.argv.slice(2).filter((a, i, todos) => a !== "--modelo" && todos[i - 1] !== "--modelo" && a !== "--aceitar" && a !== "--status");
  return ["node", "execucao/manual.mjs", ...args].map((a) => (/\s/.test(a) ? `"${a}"` : a)).join(" ");
}

const etapasDoCaminho = (caminho) => (caminho === "A" ? ["requisitos", "testes"] : ["testes"]);

function lerMeta(pasta) {
  const arquivo = path.join(pasta, "meta.json");
  return fs.existsSync(arquivo) ? JSON.parse(fs.readFileSync(arquivo, "utf8")) : null;
}

function salvarMeta(pasta, meta) {
  fs.mkdirSync(pasta, { recursive: true });
  fs.writeFileSync(path.join(pasta, "meta.json"), JSON.stringify(meta, null, 2) + "\n", "utf8");
}

// Último nome de modelo usado com esta LLM (para sugerir na próxima pergunta).
function ultimoModelo(llm) {
  const base = path.join(raiz, "saidas", llm);
  let melhor = null;
  if (!fs.existsSync(base)) return null;
  for (const sistema of fs.readdirSync(base)) {
    const pastaSistema = path.join(base, sistema);
    if (!fs.statSync(pastaSistema).isDirectory()) continue;
    for (const rodada of fs.readdirSync(pastaSistema)) {
      const meta = lerMeta(path.join(pastaSistema, rodada));
      for (const etapa of Object.values(meta?.etapas ?? {})) {
        if (etapa.modelo_tela && (!melhor || etapa.registrado_em > melhor.quando)) {
          melhor = { nome: etapa.modelo_tela, quando: etapa.registrado_em };
        }
      }
    }
  }
  return melhor?.nome ?? null;
}

async function perguntarModelo(op, nomeLLM, sugestao) {
  if (op.modelo) return op.modelo;
  if (!process.stdin.isTTY) {
    if (sugestao) return sugestao;
    parar('informe o nome do modelo com --modelo "nome que aparece na tela".');
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    for (;;) {
      const extra = sugestao ? ` (Enter = ${sugestao})` : "";
      const resposta = (await rl.question(`Nome do modelo que aparece na tela do ${nomeLLM}${extra}: `)).trim();
      if (resposta || sugestao) return resposta || sugestao;
      console.log("Escreva o nome exatamente como aparece no site (por exemplo, no seletor de modelo).");
    }
  } finally {
    rl.close();
  }
}

// Tenta copiar o prompt para a área de transferência (Linux, macOS ou Windows).
function copiar(texto) {
  if (process.platform === "win32") {
    // O "clip" do Windows estraga os acentos (lê o texto na codificação antiga do console).
    // Por isso o texto vai para um arquivo UTF-8 e o PowerShell o coloca na área de transferência.
    const temporario = path.join(os.tmpdir(), "prompt-llm.txt");
    fs.writeFileSync(temporario, texto, "utf8");
    const comando = `Get-Content -LiteralPath '${temporario.replace(/'/g, "''")}' -Raw -Encoding UTF8 | Set-Clipboard`;
    const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", comando], {
      stdio: "ignore",
      timeout: 15000,
    });
    return r.status === 0;
  }
  const opcoes =
    process.platform === "darwin"
      ? [["pbcopy", []]]
      : [["wl-copy", []], ["xclip", ["-selection", "clipboard"]], ["xsel", ["--clipboard", "--input"]]];
  for (const [comando, args] of opcoes) {
    const r = spawnSync(comando, args, { input: texto, stdio: ["pipe", "ignore", "ignore"], timeout: 5000 });
    if (r.status === 0) return true;
  }
  return false;
}

// No terminal do VS Code, abre o arquivo onde a resposta deve ser colada.
function abrirNoVSCode(arquivo) {
  if (process.env.TERM_PROGRAM !== "vscode") return;
  const opcoes = { stdio: "ignore", timeout: 10000 };
  if (process.platform === "win32") {
    // No Windows o comando "code" é um .cmd, que precisa ser chamado pelo cmd.exe.
    spawnSync("cmd.exe", ["/d", "/s", "/c", `"code -r "${arquivo}""`], { ...opcoes, windowsVerbatimArguments: true });
  } else {
    spawnSync("code", ["-r", arquivo], opcoes);
  }
}

const relativo = (arquivo) => path.relative(raiz, arquivo);

function conferirResposta(resposta, prompt, etapa, op) {
  if (resposta.includes(prompt.slice(0, 80))) {
    return "parece que você colou o PROMPT, não a resposta. Apague o conteúdo do arquivo e cole a resposta da LLM.";
  }
  if (op.aceitar) return null;
  if (resposta.length < TAMANHO_MINIMO) {
    return `a resposta tem só ${resposta.length} caracteres. Confira se colou tudo (pode ser uma mensagem de limite do site). Se ela for mesmo curta, rode de novo com --aceitar.`;
  }
  if (etapa === "testes" && !resposta.includes("```") && !/\b(describe|test|it)\(/.test(resposta)) {
    return "a resposta não parece ter código de testes. Confira se colou a resposta certa. Se estiver certa, rode de novo com --aceitar.";
  }
  return null;
}

function mostrarInstrucoes(info, rodada, etapa, arquivoResposta, copiado, numero, total) {
  const novaConversa =
    etapa === "testes" && rodada.caminho === "A"
      ? "Abra outra conversa NOVA (não use a mesma da etapa de requisitos)"
      : "Abra uma conversa NOVA";
  console.log("\n" + "─".repeat(72));
  console.log(`Conversa ${numero} de ${total} · ${info.nome} · ${rodada.sistema} · caminho ${rodada.caminho}, repetição ${rodada.rep} · etapa: ${etapa}`);
  console.log("─".repeat(72));
  console.log(`1. ${novaConversa} em ${info.site} (conversa temporária ou memória desligada).`);
  console.log(
    copiado
      ? "2. Cole o prompt com Ctrl+V: ele já está copiado."
      : "2. Abra execucao/prompt-pronto.txt, copie tudo (Ctrl+A, Ctrl+C) e cole na conversa.",
  );
  console.log("3. Espere a resposta terminar e copie a resposta INTEIRA pelo botão de copiar da própria resposta.");
  console.log(`4. Cole em ${relativo(arquivoResposta)} e salve (Ctrl+S).`);
  console.log(`5. Rode de novo: ${comandoAtual()}`);
  console.log("   Ele vai pedir o nome do modelo que aparece na tela.\n");
}

async function principal() {
  const op = lerArgumentos(process.argv.slice(2));
  const info = SITES[op.llm];
  try {
    for (const s of op.sistemas) {
      promptRequisitos(s);
      promptTestes(s, requisitosReferencia(s));
    }
  } catch (erro) {
    if (erro instanceof ErroPrompt) parar(erro.message);
    throw erro;
  }

  // Mesma ordem da execução por API: repetição, depois sistema, depois caminho.
  const rodadas = [];
  for (const rep of op.reps)
    for (const sistema of op.sistemas)
      for (const caminho of op.caminhos)
        rodadas.push({ sistema, caminho, rep, pasta: path.join(raiz, "saidas", op.llm, sistema, `${caminho}-r${rep}`) });

  const total = rodadas.reduce((t, r) => t + etapasDoCaminho(r.caminho).length, 0);
  const feitas = () =>
    rodadas.reduce((t, r) => t + Object.keys(lerMeta(r.pasta)?.etapas ?? {}).length, 0);

  if (op.status) {
    console.log(`${info.nome}: ${feitas()} de ${total} conversas registradas.\n`);
    for (const r of rodadas) {
      const meta = lerMeta(r.pasta);
      const faltam = etapasDoCaminho(r.caminho).filter((e) => !meta?.etapas?.[e]);
      const estado = meta?.completa ? `pronta (${meta.versao})` : meta ? `falta: ${faltam.join(", ")}` : "não começou";
      console.log(`  ${r.sistema} ${r.caminho}-r${r.rep}: ${estado}`);
    }
    return;
  }

  for (;;) {
    const rodada = rodadas.find((r) => !lerMeta(r.pasta)?.completa);
    if (!rodada) {
      console.log(`\nTudo pronto: ${total === 1 ? "a conversa" : `as ${total} conversas`} do ${info.nome} ${total === 1 ? "está registrada" : "estão registradas"}.`);
      console.log(`Para avaliar os testes: node execucao/preparar-avaliacao.mjs ${op.sistemas[0]}`);
      return;
    }

    let meta = lerMeta(rodada.pasta);
    if (meta && meta.modo !== "manual") {
      parar(`${relativo(rodada.pasta)} foi feita pela API. Não misture os modos na mesma rodada.`);
    }
    meta ??= {
      llm: op.llm,
      fornecedor: info.fornecedor,
      modo: "manual",
      site: info.site,
      modelo: null,
      versao: null,
      sistema: rodada.sistema,
      caminho: rodada.caminho,
      repeticao: rodada.rep,
      data: agoraISO(),
      parametros: "padrão da versão gratuita do site",
      ...(({ commit, alteracoesSemCommit }) => ({ commit, alteracoes_sem_commit: alteracoesSemCommit }))(estadoDoRepositorio()),
      etapas: {},
      em_andamento: null,
      completa: false,
    };

    const etapa = etapasDoCaminho(rodada.caminho).find((e) => !meta.etapas[e]);
    const arquivoPrompt = path.join(rodada.pasta, ARQUIVOS[etapa].prompt);
    const arquivoResposta = path.join(rodada.pasta, ARQUIVOS[etapa].resposta);
    const numero = feitas() + 1;

    // Etapa já preparada: registrar a resposta, se já foi colada.
    if (meta.em_andamento?.etapa === etapa && fs.existsSync(arquivoPrompt)) {
      const prompt = fs.readFileSync(arquivoPrompt, "utf8").replace(/\r\n/g, "\n");
      const resposta = fs.existsSync(arquivoResposta)
        ? fs.readFileSync(arquivoResposta, "utf8").replace(/\r\n/g, "\n").trim()
        : "";
      if (!resposta) {
        const copiado = copiar(prompt);
        fs.writeFileSync(path.join(raiz, "execucao", "prompt-pronto.txt"), prompt, "utf8");
        console.log(`\nAinda não há resposta colada em ${relativo(arquivoResposta)}.`);
        mostrarInstrucoes(info, rodada, etapa, arquivoResposta, copiado, numero, total);
        abrirNoVSCode(arquivoResposta);
        return;
      }
      const problema = conferirResposta(resposta, prompt, etapa, op);
      if (problema) parar(`em ${relativo(arquivoResposta)}, ${problema}`);

      const modelo = await perguntarModelo(op, info.nome, ultimoModelo(op.llm));
      const registro = {
        arquivo: etapa === "testes" ? "testes.test.ts" : ARQUIVOS[etapa].resposta,
        preparado_em: meta.em_andamento.preparado_em,
        registrado_em: agoraISO(),
        modelo_tela: modelo,
        prompt_sha256: sha256(prompt.trimEnd()),
        caracteres_prompt: prompt.trimEnd().length,
        caracteres_resposta: resposta.length,
      };
      fs.writeFileSync(arquivoResposta, resposta + "\n", "utf8");
      if (etapa === "testes") {
        const extraido = extrairCodigo(resposta);
        fs.writeFileSync(path.join(rodada.pasta, "testes.test.ts"), extraido.codigo, "utf8");
        registro.extracao = extraido.descricao;
        if (extraido.descricao.includes("conferir")) console.log(`Aviso: ${extraido.descricao}.`);
      }
      meta.etapas[etapa] = registro;
      meta.em_andamento = null;
      meta.modelo ??= modelo;
      meta.versao = [...new Set(Object.values(meta.etapas).map((e) => e.modelo_tela))].join(" / ");
      meta.completa = etapasDoCaminho(rodada.caminho).every((e) => meta.etapas[e]);
      salvarMeta(rodada.pasta, meta);
      console.log(`✓ Registrada: ${rodada.sistema} ${rodada.caminho}-r${rodada.rep}, etapa ${etapa} (${modelo}).`);
      continue; // prepara a próxima conversa
    }

    // Preparar a etapa: montar o prompt, salvar, copiar e mostrar as instruções.
    const requisitos =
      etapa === "requisitos"
        ? null
        : rodada.caminho === "A"
          ? fs.readFileSync(path.join(rodada.pasta, "requisitos.md"), "utf8").replace(/\r\n/g, "\n")
          : requisitosReferencia(rodada.sistema);
    const prompt = etapa === "requisitos" ? promptRequisitos(rodada.sistema) : promptTestes(rodada.sistema, requisitos);
    fs.mkdirSync(rodada.pasta, { recursive: true });
    fs.writeFileSync(arquivoPrompt, prompt + "\n", "utf8");
    if (!fs.existsSync(arquivoResposta)) fs.writeFileSync(arquivoResposta, "", "utf8");
    else if (fs.readFileSync(arquivoResposta, "utf8").trim()) {
      console.log(`Atenção: ${relativo(arquivoResposta)} já tem texto. Se não for a resposta desta conversa, apague o conteúdo.`);
    }
    fs.writeFileSync(path.join(raiz, "execucao", "prompt-pronto.txt"), prompt + "\n", "utf8");
    meta.em_andamento = { etapa, preparado_em: agoraISO() };
    salvarMeta(rodada.pasta, meta);
    const copiado = copiar(prompt);
    mostrarInstrucoes(info, rodada, etapa, arquivoResposta, copiado, numero, total);
    abrirNoVSCode(arquivoResposta);
    return;
  }
}

await principal();
