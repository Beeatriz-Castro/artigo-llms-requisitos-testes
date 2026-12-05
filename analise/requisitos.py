"""Qualidade dos requisitos (QP1), estabilidade (QP4) e ligação entre requisitos e testes (QP3).

Uso (na raiz do repositório, depois de abrir a chave da correção às cegas):
    python3 analise/requisitos.py
    python3 analise/requisitos.py --avaliador Ana

Entradas:
    avaliacao/requisitos/chave-anonimizacao.csv        código anônimo -> LLM, sistema, repetição
    avaliacao/requisitos/correcao-<sistema>.csv        correção do avaliador 1
    saidas/<llm>/<sistema>/A-r<n>/requisitos.md        requisitos gerados (contagem de critérios)
    saidas/claude/<sistema>/B-r1/prompt-testes.txt     requisitos de referência como foram enviados
    sistemas/<sistema>/referencia/resultados/requisitos.csv   mutantes por execução e requisito
    analise/resultados/testes-160.csv                  uma linha por conjunto de testes

Saídas, em analise/resultados/:
    requisitos-documentos.csv     uma linha por documento: Comp_R, Prec_R, Amb_R, Inv_R, critérios, testes
    requisitos-resumo.csv         mediana [IIQ] por modelo e métrica
    requisitos-qp1.csv            Kruskal-Wallis entre os modelos (Holm por família)
    requisitos-qp1-pares.csv      Dunn (Holm) e delta de Cliff, onde o Kruskal-Wallis deu diferença
    requisitos-estabilidade.csv   Est por modelo e sistema
    requisitos-profundidade.csv   escore dos mutantes não triviais de cada requisito, caminho A x B
    requisitos-criterios.csv      critérios de aceitação, testes e perda de escore por modelo e sistema

Definições (artigo, Tabela de métricas):
    Comp_R = soma das notas de RF e RNF (0, 1 ou 2) / pontuação máxima (26)
    Prec_R = regras registradas corretamente / regras registradas, contando invenções como erradas
    Amb_R  = ambiguidades sinalizadas / 4
    Inv_R  = regras inventadas (linhas INV preenchidas)
    Est    = itens encontrados nas cinco repetições / itens encontrados em pelo menos uma
             (RF e RNF com nota >= 1; ambiguidades sinalizadas)
    Critério de aceitação: ocorrência da palavra "Dado" (sem distinguir maiúsculas), que abre
    cada critério no formato Dado/quando/então.
"""
import argparse
import re
from pathlib import Path

import numpy as np
import pandas as pd
import scikit_posthocs as sp
from scipy import stats

from estatistica import ALFA, MODELOS, NOMES, delta_cliff, holm, magnitude, mediana_iiq

RAIZ = Path(__file__).resolve().parent.parent
SISTEMAS = ["reservalab", "vetagenda", "ru-agendado", "emprestacampus"]
METRICAS = {"comp": "Comp_R", "prec": "Prec_R", "amb": "Amb_R", "inv": "Inv_R"}
HIPOTESES = ["comp", "prec"]  # H0,1a e H0,1b; ambiguidades e invenções são complementares
DADO = re.compile(r"\bdado\b", re.IGNORECASE)


def ler_correcao(avaliador):
    pasta = RAIZ / "avaliacao" / "requisitos"
    chave = pd.read_csv(pasta / "chave-anonimizacao.csv", dtype=str)
    partes = [pd.read_csv(pasta / f"correcao-{s}.csv", dtype=str, keep_default_na=False) for s in SISTEMAS]
    cor = pd.concat(partes, ignore_index=True)
    if avaliador is None:
        avaliador = cor.loc[cor["avaliador"] != "", "avaliador"].value_counts().index[0]
    cor = cor[cor["avaliador"] == avaliador]
    cor = cor.merge(chave[["codigo_anonimo", "llm", "repeticao"]], on="codigo_anonimo", how="left")
    if cor["llm"].isna().any():
        raise SystemExit("há códigos na correção que não estão na chave")
    cor["repeticao"] = cor["repeticao"].astype(int)
    return cor, avaliador


def contar_criterios(caminho):
    return len(DADO.findall(Path(caminho).read_text(encoding="utf-8")))


def por_documento(cor, testes):
    linhas = []
    for (cod, llm, sistema, rep), g in cor.groupby(["codigo_anonimo", "llm", "sistema", "repeticao"]):
        req = g[g["tipo"].isin(["RF", "RNF"])]
        nota = req["pontuacao_0a2"].astype(int)
        incorreto = (req["incorreto_0ou1"] == "1") & (nota > 0)
        amb = g[g["tipo"] == "AMB"]["sinalizou_ambiguidade_0ou1"].astype(int)
        inv = int((g[g["tipo"] == "Invencao"]["observacoes"].str.strip() != "").sum())
        registradas = int((nota > 0).sum()) + inv
        corretas = int(((nota > 0) & ~incorreto).sum())
        rf = g[g["tipo"] == "RF"]["pontuacao_0a2"].astype(int)
        criterios = contar_criterios(RAIZ / "saidas" / llm / sistema / f"A-r{rep}" / "requisitos.md")
        linhas.append({
            "codigo_anonimo": cod, "llm": llm, "sistema": sistema, "repeticao": rep,
            "comp": nota.sum() / (2 * len(nota)), "prec": corretas / registradas if registradas else np.nan,
            "amb": amb.mean(), "inv": inv,
            "rf_completos": int((rf == 2).sum()), "rf_parciais": int((rf == 1).sum()), "rf_omitidos": int((rf == 0).sum()),
            "rnf_parciais": int((req[req["tipo"] == "RNF"]["pontuacao_0a2"].astype(int) == 1).sum()),
            "incorretos": int(incorreto.sum()), "criterios": criterios,
        })
    doc = pd.DataFrame(linhas)
    # Critérios dos requisitos de referência como foram enviados aos modelos: o prompt de testes do
    # caminho B (igual em todas as execuções B). O arquivo em materiais/ do RU Agendado foi revisado
    # depois das execuções e tem dois critérios a mais.
    ref = {s: contar_criterios(RAIZ / "saidas" / "claude" / s / "B-r1" / "prompt-testes.txt") for s in SISTEMAS}
    doc["criterios_referencia"] = doc["sistema"].map(ref)
    ta = testes[testes["caminho"] == "A"][["sistema", "llm", "rep", "testes_escritos", "escore_mutacao", "situacao"]]
    ta = ta.rename(columns={"rep": "repeticao", "testes_escritos": "testes_A", "escore_mutacao": "ms_A", "situacao": "situacao_A"})
    return doc.merge(ta, on=["sistema", "llm", "repeticao"], how="left"), ref


def qp1(doc):
    resumo, kw, pares = [], [], []
    for llm in MODELOS:
        g = doc[doc["llm"] == llm]
        for col, curto in METRICAS.items():
            q2, q1, q3 = mediana_iiq(g[col])
            resumo.append({"modelo": NOMES[llm], "metrica": curto, "n": len(g), "media": g[col].mean(),
                           "mediana": q2, "q1": q1, "q3": q3, "iiq": q3 - q1, "minimo": g[col].min()})
    for col, curto in METRICAS.items():
        grupos = [doc.loc[doc["llm"] == m, col].values for m in MODELOS]
        if len(np.unique(np.concatenate(grupos))) == 1:
            h, p = 0.0, 1.0  # todos os valores iguais: o teste não se aplica
        else:
            h, p = stats.kruskal(*grupos)
        kw.append({"metrica": curto, "coluna": col, "familia": "QP1 (hipóteses)" if col in HIPOTESES else "complementar",
                   "H": h, "gl": len(MODELOS) - 1, "p": p})
    kw = pd.DataFrame(kw)
    kw["p_holm"] = np.nan
    for _, g in kw.groupby("familia"):
        kw.loc[g.index, "p_holm"] = holm(g["p"].values)
    kw["significativo"] = kw["p_holm"] < ALFA
    for _, linha in kw[kw["significativo"]].iterrows():
        dunn = sp.posthoc_dunn(doc, val_col=linha["coluna"], group_col="llm", p_adjust="holm")
        for i, a in enumerate(MODELOS):
            for b in MODELOS[i + 1:]:
                d = delta_cliff(doc.loc[doc["llm"] == a, linha["coluna"]], doc.loc[doc["llm"] == b, linha["coluna"]])
                pares.append({"metrica": linha["metrica"], "modelo_1": NOMES[a], "modelo_2": NOMES[b],
                              "p_dunn_holm": dunn.loc[a, b], "delta_cliff": d, "efeito": magnitude(d)})
    return pd.DataFrame(resumo), kw, pd.DataFrame(pares)


def estabilidade(cor):
    itens = cor[cor["tipo"].isin(["RF", "RNF", "AMB"])].copy()
    nota = pd.to_numeric(itens["pontuacao_0a2"], errors="coerce")
    sinal = pd.to_numeric(itens["sinalizou_ambiguidade_0ou1"], errors="coerce")
    itens["encontrado"] = np.where(itens["tipo"] == "AMB", sinal == 1, nota >= 1)
    itens["completo"] = np.where(itens["tipo"] == "AMB", sinal == 1, nota == 2)
    linhas = []
    for (llm, sistema), g in itens.groupby(["llm", "sistema"]):
        por_item = g.groupby("item")[["encontrado", "completo"]].agg(["sum", "count"])
        linha = {"llm": llm, "sistema": sistema}
        for criterio in ["encontrado", "completo"]:
            soma, n = por_item[(criterio, "sum")], por_item[(criterio, "count")]
            alguma, todas = int((soma > 0).sum()), int((soma == n).sum())
            linha[f"itens_{criterio}_alguma"] = alguma
            linha[f"itens_{criterio}_todas"] = todas
            linha[f"est_{criterio}"] = todas / alguma if alguma else np.nan
        linhas.append(linha)
    return pd.DataFrame(linhas)


def profundidade(cor, testes):
    """Escore dos mutantes não triviais de cada requisito funcional: caminho A x mediana do caminho B
    (mesmo modelo, sistema e requisito), separado pela nota que o requisito recebeu no documento."""
    partes = []
    for s in SISTEMAS:
        r = pd.read_csv(RAIZ / "sistemas" / s / "referencia" / "resultados" / "requisitos.csv")
        r["sistema"] = s
        partes.append(r)
    req = pd.concat(partes, ignore_index=True)
    req = req[(req["situacao"] == "avaliado") & (req["mutantes_nao_triviais"] > 0)].copy()
    partes_exec = req["execucao"].str.extract(r"^(?P<llm>[a-z]+)-(?P<caminho>[AB])-r(?P<repeticao>\d+)$")
    req = pd.concat([req, partes_exec], axis=1)
    req["repeticao"] = req["repeticao"].astype(int)
    req["ms_req"] = req["mortos_nao_triviais"] / req["mutantes_nao_triviais"]
    b = (req[req["caminho"] == "B"].groupby(["llm", "sistema", "requisito"])["ms_req"].median()
         .rename("ms_req_B").reset_index())
    a = req[req["caminho"] == "A"][["llm", "sistema", "repeticao", "requisito", "ms_req"]].rename(columns={"ms_req": "ms_req_A"})
    notas = cor[cor["tipo"] == "RF"][["llm", "sistema", "repeticao", "item", "pontuacao_0a2", "observacoes"]]
    notas = notas.rename(columns={"item": "requisito", "pontuacao_0a2": "nota"})
    prof = a.merge(b, on=["llm", "sistema", "requisito"]).merge(notas, on=["llm", "sistema", "repeticao", "requisito"])
    prof["nota"] = prof["nota"].astype(int)
    prof["diferenca"] = prof["ms_req_A"] - prof["ms_req_B"]
    return prof


def criterios_por_par(doc, testes):
    linhas = []
    for (llm, sistema), g in doc.groupby(["llm", "sistema"]):
        t = testes[(testes["llm"] == llm) & (testes["sistema"] == sistema)]
        tb = t[t["caminho"] == "B"]
        linhas.append({"llm": llm, "sistema": sistema,
                       "criterios_A": g["criterios"].median(), "criterios_referencia": g["criterios_referencia"].iloc[0],
                       "testes_A": g["testes_A"].median(), "testes_B": tb["testes_escritos"].median(),
                       "ms_A": t[t["caminho"] == "A"]["escore_mutacao"].median(), "ms_B": tb["escore_mutacao"].median()})
    par = pd.DataFrame(linhas)
    par["perda_ms_pp"] = 100 * (par["ms_B"] - par["ms_A"])
    par["razao_criterios"] = par["criterios_A"] / par["criterios_referencia"]
    return par


def principal(avaliador=None, saida=None):
    saida = Path(saida) if saida else RAIZ / "analise" / "resultados"
    saida.mkdir(parents=True, exist_ok=True)
    cor, avaliador = ler_correcao(avaliador)
    testes = pd.read_csv(RAIZ / "analise" / "resultados" / "testes-160.csv")
    doc, ref = por_documento(cor, testes)
    resumo, kw, pares = qp1(doc)
    est = estabilidade(cor)
    prof = profundidade(cor, testes)
    par = criterios_por_par(doc, testes)
    doc.to_csv(saida / "requisitos-documentos.csv", index=False)
    resumo.to_csv(saida / "requisitos-resumo.csv", index=False)
    kw.to_csv(saida / "requisitos-qp1.csv", index=False)
    pares.to_csv(saida / "requisitos-qp1-pares.csv", index=False)
    est.to_csv(saida / "requisitos-estabilidade.csv", index=False)
    prof.to_csv(saida / "requisitos-profundidade.csv", index=False)
    par.to_csv(saida / "requisitos-criterios.csv", index=False)
    return {"avaliador": avaliador, "doc": doc, "ref": ref, "resumo": resumo, "kw": kw, "pares": pares,
            "est": est, "prof": prof, "par": par}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--avaliador", default=None, help="padrão: quem corrigiu mais itens")
    args = parser.parse_args()
    r = principal(args.avaliador)
    print(f"Avaliador: {r['avaliador']} · {len(r['doc'])} documentos")
    print(r["kw"].to_string(index=False))
