// Avalia os testes gerados pelas LLMs contra a implementação de referência.
//
// Uso:
//   npm run avaliar -- P01          avalia testes-gerados/P01/*.test.ts
//   npm run avaliar -- P01 P02      avalia vários
//   npm run avaliar-todos           avalia todas as pastas em testes-gerados/
//
// Para cada execução, gera em resultados/<id>/:
//   resumo.json, jest-*.json, mutacao.json/.html, stryker.log e testes-executados/
// e reconstrói resultados/resumo.csv com todas as execuções avaliadas.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { calcularEscore, carregarEquivalentes } from "./mutacao.mjs";
import { chaveDoTeste, marcarTestesComoSkip } from "./pular-testes.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pastaExecucoes = path.join(raiz, "testes-gerados");
const pastaTrabalho = path.join(raiz, "testes-avaliacao");
const pastaResultados = path.join(raiz, "resultados");
const relatorioStryker = path.join(raiz, "reports", "mutation");
const usarShell = process.platform === "win32";
const ambiente = { ...process.env, PASTA_TESTES: "testes-avaliacao" };

function rodarJest(arquivoSaida) {
  spawnSync("npx", ["jest", "--json", `--outputFile=${arquivoSaida}`], {
    cwd: raiz,
    env: ambiente,
    stdio: "ignore",
    shell: usarShell,
  });
  return JSON.parse(fs.readFileSync(arquivoSaida, "utf8"));
}

function arquivosQueNaoCompilam(resultadoJest) {
  return resultadoJest.testResults
    .filter((t) => t.status === "failed" && t.assertionResults.length === 0)
    .map((t) => ({ arquivo: path.basename(t.name), mensagem: t.message }));
}

function avaliar(id) {
  const origem = path.join(pastaExecucoes, id);
  const destino = path.join(pastaResultados, id);
  const arquivos = fs.existsSync(origem)
    ? fs.readdirSync(origem).filter((a) => a.endsWith(".test.ts"))
    : [];
  if (arquivos.length === 0) {
    console.log(`[${id}] nenhum arquivo *.test.ts em testes-gerados/${id}; pulando.`);
    return;
  }

  console.log(`[${id}] avaliando ${arquivos.join(", ")}`);
  fs.rmSync(destino, { recursive: true, force: true });
  fs.mkdirSync(destino, { recursive: true });
  fs.rmSync(pastaTrabalho, { recursive: true, force: true });
  fs.mkdirSync(pastaTrabalho, { recursive: true });
  for (const a of arquivos) fs.copyFileSync(path.join(origem, a), path.join(pastaTrabalho, a));

  const resumo = {
    execucao: id,
    arquivos: arquivos.join(";"),
    testes_escritos: 0,
    testes_validos: 0,
    testes_invalidos: 0,
    validade: null,
    mutantes_considerados: null,
    mutantes_mortos: null,
    mutantes_sobreviventes: null,
    mutantes_sem_cobertura: null,
    escore_mutacao: null,
    observacoes: [],
  };

  // 1) Executa os testes na implementação de referência: validade dos testes.
  const execucao1 = rodarJest(path.join(destino, "jest-1-original.json"));
  const naoCompilam = arquivosQueNaoCompilam(execucao1);
  if (naoCompilam.length > 0) {
    resumo.observacoes.push(`Não compila: ${naoCompilam.map((n) => n.arquivo).join(", ")}. Avaliar manualmente.`);
    fs.writeFileSync(path.join(destino, "erro-compilacao.txt"), naoCompilam.map((n) => n.mensagem).join("\n\n"));
    return salvar(destino, resumo);
  }
  resumo.testes_validos = execucao1.numPassedTests;
  resumo.testes_invalidos = execucao1.numFailedTests;
  resumo.testes_escritos = resumo.testes_validos + resumo.testes_invalidos;
  resumo.validade = resumo.testes_escritos === 0 ? 0 : resumo.testes_validos / resumo.testes_escritos;
  resumo.testes_que_falharam = execucao1.testResults.flatMap((t) =>
    t.assertionResults
      .filter((a) => a.status === "failed")
      .map((a) => ({ arquivo: path.basename(t.name), teste: a.fullName })),
  );

  if (resumo.testes_validos === 0) {
    resumo.observacoes.push("Nenhum teste válido: escore de mutação = 0.");
    Object.assign(resumo, { mutantes_mortos: 0, escore_mutacao: 0 });
    return salvar(destino, resumo);
  }

  // 2) Marca os testes inválidos como "skip" (o Stryker exige que todos passem).
  if (resumo.testes_invalidos > 0) {
    for (const t of execucao1.testResults) {
      const falhas = new Set(
        t.assertionResults
          .filter((a) => a.status === "failed")
          .map((a) => chaveDoTeste(a.ancestorTitles, a.title)),
      );
      if (falhas.size === 0) continue;
      const { naoEncontrados } = marcarTestesComoSkip(path.join(pastaTrabalho, path.basename(t.name)), falhas);
      if (naoEncontrados.length > 0) {
        resumo.observacoes.push(`Testes falhos não localizados automaticamente: ${naoEncontrados.join(" | ")}`);
      }
    }
    const execucao2 = rodarJest(path.join(destino, "jest-2-sem-invalidos.json"));
    if (execucao2.numFailedTests > 0) {
      resumo.observacoes.push("Ainda há testes falhando após marcar os inválidos; ajuste manualmente e rode de novo.");
      return salvar(destino, resumo);
    }
  }

  // 3) Teste de mutação com os testes válidos.
  fs.rmSync(relatorioStryker, { recursive: true, force: true });
  const stryker = spawnSync("npx", ["stryker", "run"], {
    cwd: raiz,
    env: ambiente,
    encoding: "utf8",
    shell: usarShell,
  });
  fs.writeFileSync(path.join(destino, "stryker.log"), `${stryker.stdout}\n${stryker.stderr}`);
  const jsonStryker = path.join(relatorioStryker, "mutation.json");
  if (stryker.status !== 0 || !fs.existsSync(jsonStryker)) {
    resumo.observacoes.push("O Stryker falhou; veja stryker.log.");
    return salvar(destino, resumo);
  }
  fs.copyFileSync(jsonStryker, path.join(destino, "mutacao.json"));
  fs.copyFileSync(path.join(relatorioStryker, "mutation.html"), path.join(destino, "mutacao.html"));

  const escore = calcularEscore(JSON.parse(fs.readFileSync(jsonStryker, "utf8")), carregarEquivalentes(raiz));
  Object.assign(resumo, {
    mutantes_considerados: escore.considerados,
    mutantes_mortos: escore.mortos,
    mutantes_sobreviventes: escore.sobreviventes,
    mutantes_sem_cobertura: escore.semCobertura,
    escore_mutacao: escore.escore,
    mutantes_nao_detectados: escore.naoDetectados,
  });
  return salvar(destino, resumo);
}

function salvar(destino, resumo) {
  fs.cpSync(pastaTrabalho, path.join(destino, "testes-executados"), { recursive: true });
  fs.writeFileSync(path.join(destino, "resumo.json"), JSON.stringify(resumo, null, 2));
  const pct = (v) => (v === null ? "-" : `${(v * 100).toFixed(1)}%`);
  console.log(
    `[${resumo.execucao}] testes: ${resumo.testes_validos}/${resumo.testes_escritos} válidos ` +
      `(validade ${pct(resumo.validade)}) | escore de mutação: ${pct(resumo.escore_mutacao)}`,
  );
  for (const o of resumo.observacoes) console.log(`[${resumo.execucao}] ATENÇÃO: ${o}`);
}

function gerarCsv() {
  const colunas = [
    "execucao", "arquivos", "testes_escritos", "testes_validos", "testes_invalidos", "validade",
    "mutantes_considerados", "mutantes_mortos", "mutantes_sobreviventes", "mutantes_sem_cobertura",
    "escore_mutacao", "observacoes",
  ];
  const linhas = fs
    .readdirSync(pastaResultados, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(pastaResultados, e.name, "resumo.json")))
    .map((e) => JSON.parse(fs.readFileSync(path.join(pastaResultados, e.name, "resumo.json"), "utf8")))
    .sort((a, b) => a.execucao.localeCompare(b.execucao))
    .map((r) =>
      colunas
        .map((c) => {
          const v = c === "observacoes" ? r.observacoes.join(" / ") : r[c];
          const texto = v === null || v === undefined ? "" : String(v);
          return /[",;\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
        })
        .join(","),
    );
  fs.writeFileSync(path.join(pastaResultados, "resumo.csv"), [colunas.join(","), ...linhas].join("\n") + "\n");
  console.log(`Resumo geral: resultados/resumo.csv (${linhas.length} execução(ões)).`);
}

const argumentos = process.argv.slice(2);
const ids = argumentos.includes("--todos")
  ? fs.readdirSync(pastaExecucoes, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
  : argumentos;

if (ids.length === 0) {
  console.log("Uso: npm run avaliar -- P01 [P02 ...]   ou   npm run avaliar-todos");
  process.exit(1);
}
fs.mkdirSync(pastaResultados, { recursive: true });
for (const id of ids) avaliar(id);
fs.rmSync(pastaTrabalho, { recursive: true, force: true });
gerarCsv();
