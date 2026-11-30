// Chamadas às APIs das quatro LLMs, sem bibliotecas extras (usa o fetch do Node).
// Cada chamada é uma conversa nova: uma única mensagem do usuário, sem histórico
// e sem mensagem de sistema. Só os parâmetros de config.json são enviados; o resto
// fica no padrão de cada fornecedor.

export class ErroAPI extends Error {
  constructor(mensagem, { status = null, repetivel = false } = {}) {
    super(mensagem);
    this.status = status;
    this.repetivel = repetivel;
  }
}

// Erros temporários (limite de uso, servidor sobrecarregado) valem nova tentativa.
const STATUS_REPETIVEIS = new Set([408, 409, 425, 429, 500, 502, 503, 504, 529]);

const adaptadores = {
  // Anthropic (Claude): Messages API.
  anthropic: {
    requisicao: (cfg, chave, prompt) => ({
      url: cfg.url,
      headers: {
        "x-api-key": chave,
        "anthropic-version": cfg.versao_api,
        "content-type": "application/json",
      },
      corpo: { model: cfg.modelo, ...cfg.parametros, messages: [{ role: "user", content: prompt }] },
    }),
    resposta: (j) => ({
      texto: (j.content ?? []).filter((c) => c.type === "text").map((c) => c.text).join(""),
      modeloRespondido: j.model ?? null,
      idResposta: j.id ?? null,
      motivoFim: j.stop_reason ?? null,
      truncada: j.stop_reason === "max_tokens",
      uso: j.usage ?? null,
    }),
  },

  // OpenAI (ChatGPT): Responses API.
  "openai-responses": {
    requisicao: (cfg, chave, prompt) => ({
      url: cfg.url,
      headers: { authorization: `Bearer ${chave}`, "content-type": "application/json" },
      corpo: { model: cfg.modelo, ...cfg.parametros, input: prompt },
    }),
    resposta: (j) => ({
      // A saída pode ter vários itens (raciocínio, mensagem); o texto está nos itens "message".
      texto: (j.output ?? [])
        .filter((o) => o.type === "message")
        .flatMap((o) => o.content ?? [])
        .filter((c) => c.type === "output_text")
        .map((c) => c.text)
        .join(""),
      modeloRespondido: j.model ?? null,
      idResposta: j.id ?? null,
      motivoFim: j.incomplete_details?.reason ?? j.status ?? null,
      truncada: j.status === "incomplete",
      uso: j.usage ?? null,
    }),
  },

  // DeepSeek: formato de chat do OpenAI (chat/completions).
  "openai-chat": {
    requisicao: (cfg, chave, prompt) => ({
      url: cfg.url,
      headers: { authorization: `Bearer ${chave}`, "content-type": "application/json" },
      corpo: {
        model: cfg.modelo,
        ...cfg.parametros,
        messages: [{ role: "user", content: prompt }],
        stream: false,
      },
    }),
    resposta: (j) => {
      const escolha = j.choices?.[0];
      return {
        texto: escolha?.message?.content ?? "",
        modeloRespondido: j.model ?? null,
        impressaoDigital: j.system_fingerprint ?? null,
        idResposta: j.id ?? null,
        motivoFim: escolha?.finish_reason ?? null,
        truncada: escolha?.finish_reason === "length",
        uso: j.usage ?? null,
      };
    },
  },

  // Google (Gemini): generateContent.
  gemini: {
    requisicao: (cfg, chave, prompt) => ({
      url: `${cfg.url}/${encodeURIComponent(cfg.modelo)}:generateContent`,
      headers: { "x-goog-api-key": chave, "content-type": "application/json" },
      corpo: { ...cfg.parametros, contents: [{ role: "user", parts: [{ text: prompt }] }] },
    }),
    resposta: (j) => {
      const candidato = j.candidates?.[0];
      if (!candidato) {
        const motivo = j.promptFeedback?.blockReason ?? "sem candidatos";
        throw new ErroAPI(`o Gemini não devolveu resposta (${motivo}).`, { repetivel: false });
      }
      return {
        // Partes marcadas como "thought" são o raciocínio do modelo, não a resposta.
        texto: (candidato.content?.parts ?? [])
          .filter((p) => !p.thought && typeof p.text === "string")
          .map((p) => p.text)
          .join(""),
        modeloRespondido: j.modelVersion ?? null,
        idResposta: j.responseId ?? null,
        motivoFim: candidato.finishReason ?? null,
        truncada: candidato.finishReason === "MAX_TOKENS",
        uso: j.usageMetadata ?? null,
      };
    },
  },
};

export const APIS_CONHECIDAS = Object.keys(adaptadores);

/** Parâmetros enviados, sem o prompt e sem a chave (para registrar em meta.json). */
export function parametrosEnviados(cfg) {
  const { corpo } = adaptadores[cfg.api].requisicao(cfg, "", "");
  // eslint-disable-next-line no-unused-vars
  const { model, messages, input, contents, stream, ...outros } = corpo;
  return { modelo: cfg.modelo, ...outros };
}

/** Uma chamada, sem novas tentativas. */
async function chamarUmaVez(cfg, chave, prompt, tempoLimiteMs) {
  const adaptador = adaptadores[cfg.api];
  const { url, headers, corpo } = adaptador.requisicao(cfg, chave, prompt);
  let resposta;
  try {
    resposta = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(tempoLimiteMs),
    });
  } catch (erro) {
    const causa = erro.name === "TimeoutError" ? "tempo esgotado" : erro.cause?.code ?? erro.message;
    throw new ErroAPI(`falha de conexão (${causa}).`, { repetivel: true });
  }
  const bruto = await resposta.text();
  if (!resposta.ok) {
    throw new ErroAPI(`HTTP ${resposta.status}: ${bruto.slice(0, 400)}`, {
      status: resposta.status,
      repetivel: STATUS_REPETIVEIS.has(resposta.status),
    });
  }
  let json;
  try {
    json = JSON.parse(bruto);
  } catch {
    throw new ErroAPI("a resposta não é um JSON válido.", { repetivel: true });
  }
  const resultado = adaptador.resposta(json);
  if (!resultado.texto.trim()) {
    throw new ErroAPI(`resposta sem texto (motivo do fim: ${resultado.motivoFim}).`, { repetivel: true });
  }
  return { ...resultado, json };
}

const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

/**
 * Chama a LLM com novas tentativas em erros temporários.
 * Devolve { texto, modeloRespondido, idResposta, motivoFim, truncada, uso, json, tentativas }.
 */
export async function chamarLLM(cfg, chave, prompt, geral, aviso = () => {}) {
  const esperas = geral.espera_entre_tentativas_s ?? [15, 60, 180];
  const total = geral.tentativas ?? 4;
  for (let tentativa = 1; ; tentativa++) {
    try {
      const r = await chamarUmaVez(cfg, chave, prompt, (geral.tempo_limite_s ?? 900) * 1000);
      return { ...r, tentativas: tentativa };
    } catch (erro) {
      if (!(erro instanceof ErroAPI) || !erro.repetivel || tentativa >= total) throw erro;
      const s = esperas[Math.min(tentativa - 1, esperas.length - 1)];
      aviso(`tentativa ${tentativa} falhou (${erro.message.slice(0, 120)}); nova tentativa em ${s} s`);
      await esperar(s * 1000);
    }
  }
}
