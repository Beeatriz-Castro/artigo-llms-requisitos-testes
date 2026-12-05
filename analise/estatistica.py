"""Análise estatística dos testes gerados (QP2, QP3 e parte da QP4).

Uso (na raiz do repositório):
    python3 analise/estatistica.py
    python3 analise/estatistica.py --dados OUTRA/PASTA --figuras OUTRA/PASTA

Entrada: analise/resultados/testes-160.csv (uma linha por conjunto de testes; arquivo que não
compila já vem com validade, escore e cobertura zero, como diz o artigo).

Saídas (padrão):
    analise/resultados/estatistica-resumo.csv       mediana [IIQ] por modelo, caminho e métrica
    analise/resultados/estatistica-qp2.csv          Kruskal-Wallis no caminho B (e no A, exploratório)
    analise/resultados/estatistica-qp2-pares.csv    Dunn (Holm) e delta de Cliff, par a par
    analise/resultados/estatistica-qp3.csv          Wilcoxon A x B pareado por modelo e sistema
    analise/resultados/estatistica-qp4.csv          variação entre as cinco repetições
    artigo/figuras/escore-mutacao.png               figura do artigo (diagramas de caixa)
    artigo/figuras/metricas-testes.png              validade, MS_E e cobertura (material extra)

Pacotes: pandas, numpy, scipy, scikit-posthocs, matplotlib.
"""
import argparse
from pathlib import Path

import numpy as np
import pandas as pd
import scikit_posthocs as sp
from scipy import stats

RAIZ = Path(__file__).resolve().parent.parent
MODELOS = ["claude", "gemini", "deepseek", "chatgpt"]
NOMES = {"claude": "Claude", "gemini": "Gemini", "deepseek": "DeepSeek", "chatgpt": "ChatGPT"}
METRICAS = {  # coluna -> nome curto usado no artigo
    "validade": "Val_T",
    "escore_mutacao": "MS",
    "escore_mutacao_entrevista": "MS_E",
    "cobertura_requisitos": "Cov_R",
}
HIPOTESES_QP2 = ["validade", "escore_mutacao", "cobertura_requisitos"]  # H0,2a, H0,2b, H0,2c
HIPOTESES_QP3 = ["escore_mutacao", "cobertura_requisitos"]  # H0,3a, H0,3b
ALFA = 0.05


def holm(pvalores):
    """Correção de Holm-Bonferroni; devolve os valores-p ajustados na mesma ordem."""
    p = np.asarray(pvalores, dtype=float)
    ordem = np.argsort(p)
    m = len(p)
    ajust = np.empty(m)
    acumulado = 0.0
    for posicao, i in enumerate(ordem):
        acumulado = max(acumulado, min(1.0, (m - posicao) * p[i]))
        ajust[i] = acumulado
    return ajust


def delta_cliff(x, y):
    """Delta de Cliff: P(X > Y) - P(X < Y)."""
    x = np.asarray(x, dtype=float)
    y = np.asarray(y, dtype=float)
    maiores = (x[:, None] > y[None, :]).sum()
    menores = (x[:, None] < y[None, :]).sum()
    return (maiores - menores) / (len(x) * len(y))


def magnitude(d):
    """Limiares de Romano et al. (2006)."""
    d = abs(d)
    if d < 0.147:
        return "desprezível"
    if d < 0.33:
        return "pequeno"
    if d < 0.474:
        return "médio"
    return "grande"


def wilcoxon_exato(dif):
    """Wilcoxon de postos sinalizados com p bilateral exato: enumera os 2^n sinais possíveis.
    Vale também com empates (postos médios), onde a fórmula exata da scipy não se aplica.
    Devolve W = min(W+, W-) e o valor-p."""
    dif = np.asarray(dif, dtype=float)
    postos = stats.rankdata(np.abs(dif))
    n = len(dif)
    w_mais = postos[dif > 0].sum()
    esperado = postos.sum() / 2
    sinais = ((np.arange(2 ** n)[:, None] >> np.arange(n)) & 1).astype(float)
    distribuicao = sinais @ postos
    p = np.mean(np.abs(distribuicao - esperado) >= abs(w_mais - esperado) - 1e-9)
    return min(w_mais, postos.sum() - w_mais), float(p)


def mediana_iiq(serie):
    q1, q2, q3 = np.percentile(serie, [25, 50, 75])
    return q2, q1, q3


def resumo(df):
    linhas = []
    for (caminho, llm), g in df.groupby(["caminho", "llm"]):
        for col, curto in METRICAS.items():
            q2, q1, q3 = mediana_iiq(g[col])
            linhas.append({"caminho": caminho, "modelo": NOMES[llm], "metrica": curto, "n": len(g),
                           "mediana": q2, "q1": q1, "q3": q3, "iiq": q3 - q1,
                           "nao_compila": int((g["situacao"] == "não compila").sum())})
    return pd.DataFrame(linhas)


def qp2(df):
    """Kruskal-Wallis entre os quatro modelos; Dunn (Holm) e delta de Cliff onde há diferença."""
    linhas, pares = [], []
    for caminho in ["B", "A"]:
        sub = df[df["caminho"] == caminho]
        for col, curto in METRICAS.items():
            grupos = [sub.loc[sub["llm"] == m, col].values for m in MODELOS]
            h, p = stats.kruskal(*grupos)
            if caminho == "B" and col in HIPOTESES_QP2:
                familia = "QP2 (hipóteses, caminho B)"
            elif caminho == "B":
                familia = "complementar (caminho B)"
            else:
                familia = "exploratória (caminho A)"
            linhas.append({"caminho": caminho, "metrica": curto, "coluna": col, "familia": familia,
                           "H": h, "gl": len(MODELOS) - 1, "p": p,
                           "epsilon2": (h - len(MODELOS) + 1) / (len(sub) - len(MODELOS))})
    kw = pd.DataFrame(linhas)
    kw["p_holm"] = np.nan
    for familia, g in kw.groupby("familia"):
        kw.loc[g.index, "p_holm"] = holm(g["p"].values)
    kw["significativo"] = kw["p_holm"] < ALFA

    for _, linha in kw[kw["significativo"]].iterrows():
        sub = df[df["caminho"] == linha["caminho"]]
        dunn = sp.posthoc_dunn(sub, val_col=linha["coluna"], group_col="llm", p_adjust="holm")
        for i, a in enumerate(MODELOS):
            for b in MODELOS[i + 1:]:
                d = delta_cliff(sub.loc[sub["llm"] == a, linha["coluna"]], sub.loc[sub["llm"] == b, linha["coluna"]])
                pares.append({"caminho": linha["caminho"], "metrica": linha["metrica"], "familia": linha["familia"],
                              "modelo_1": NOMES[a], "modelo_2": NOMES[b],
                              "p_dunn_holm": dunn.loc[a, b], "delta_cliff": d, "efeito": magnitude(d)})
    return kw, pd.DataFrame(pares)


def qp3(df):
    """Wilcoxon de postos sinalizados, A x B, pareando por modelo e sistema a mediana das 5 repetições."""
    med = df.groupby(["llm", "sistema", "caminho"])[list(METRICAS)].median().unstack("caminho")
    linhas = []
    for col, curto in METRICAS.items():
        a = med[(col, "A")]
        b = med[(col, "B")]
        dif = b - a
        nz = dif[dif != 0].values  # pares iguais saem do teste (método de Wilcoxon)
        nao_zero = len(nz)
        if nao_zero > 0:
            estat, p = wilcoxon_exato(nz)
            metodo = "exato (permutação de sinais, postos médios nos empates)"
        else:
            estat, p, metodo = np.nan, 1.0, "-"
        d = delta_cliff(b, a)
        linhas.append({"metrica": curto, "coluna": col,
                       "familia": "QP3 (hipóteses)" if col in HIPOTESES_QP3 else "complementar",
                       "pares": len(dif), "pares_diferentes_de_zero": nao_zero,
                       "mediana_A": a.median(), "mediana_B": b.median(), "mediana_diferenca_B_menos_A": dif.median(),
                       "pares_B_maior": int((dif > 0).sum()), "pares_A_maior": int((dif < 0).sum()),
                       "W": estat, "metodo": metodo, "p": p, "delta_cliff_B_vs_A": d, "efeito": magnitude(d)})
    out = pd.DataFrame(linhas)
    out["p_holm"] = np.nan
    for familia, g in out.groupby("familia"):
        out.loc[g.index, "p_holm"] = holm(g["p"].values)
    out["significativo"] = out["p_holm"] < ALFA
    return out, med


def qp4(df):
    """Variação entre as cinco repetições de cada modelo, sistema e caminho."""
    linhas = []
    for (llm, sistema, caminho), g in df.groupby(["llm", "sistema", "caminho"]):
        cobertos = [set(filter(None, str(s).split(";"))) if isinstance(s, str) else set() for s in g["requisitos_cobertos"]]
        em_todas = set.intersection(*cobertos) if cobertos else set()
        em_alguma = set.union(*cobertos) if cobertos else set()
        linhas.append({"modelo": NOMES[llm], "sistema": sistema, "caminho": caminho, "repeticoes": len(g),
                       "ms_desvio_padrao": g["escore_mutacao"].std(ddof=1),
                       "ms_amplitude": g["escore_mutacao"].max() - g["escore_mutacao"].min(),
                       "requisitos_cobertos_em_todas": len(em_todas),
                       "requisitos_cobertos_em_alguma": len(em_alguma),
                       "requisitos_instaveis": ";".join(sorted(em_alguma - em_todas))})
    return pd.DataFrame(linhas)


# ---------------------------------------------------------------- figuras
COR = {"A": "#E69F00", "B": "#0072B2"}  # Okabe-Ito: laranja e azul (seguro para daltonismo)
ROTULO_CAMINHO = {"A": "Caminho A (requisitos do modelo)", "B": "Caminho B (requisitos de referência)"}


def estilo():
    import matplotlib as mpl
    mpl.rcParams.update({
        "font.size": 9, "axes.labelsize": 9, "axes.titlesize": 9, "legend.fontsize": 8,
        "xtick.labelsize": 7, "ytick.labelsize": 7, "axes.spines.top": False, "axes.spines.right": False,
        "xtick.direction": "out", "ytick.direction": "out", "legend.frameon": False,
        "axes.titlelocation": "left", "axes.titleweight": "normal",
        "savefig.dpi": 400, "savefig.bbox": "tight", "pdf.fonttype": 42, "ps.fonttype": 42,
    })


def _legenda(onde, **kw):
    from matplotlib.patches import Patch
    return onde.legend(handles=[Patch(facecolor=COR[c], alpha=0.5, edgecolor=COR[c], label=ROTULO_CAMINHO[c]) for c in "AB"], **kw)


def _caixas_quebradas(fig, celula, df, col, titulo=None, ylabel=None, faixa_alta=(70, 101), mostrar_legenda=False,
                      rotacao=0, pos_rotulo=-0.13):
    """Diagramas de caixa por modelo, caminhos A e B lado a lado, com eixo y quebrado:
    em cima a faixa onde está quase tudo; embaixo, o zero dos arquivos que não compilam."""
    sub = celula.subgridspec(2, 1, height_ratios=[5, 1], hspace=0.08)
    ax_alto = fig.add_subplot(sub[0])
    ax_baixo = fig.add_subplot(sub[1], sharex=ax_alto)
    rng = np.random.default_rng(7)
    for ax in (ax_alto, ax_baixo):
        for i, m in enumerate(MODELOS):
            for j, caminho in enumerate(["A", "B"]):
                v = df.loc[(df["llm"] == m) & (df["caminho"] == caminho), col].values * 100
                x = i + (j - 0.5) * 0.36
                ax.boxplot(v, positions=[x], widths=0.28, patch_artist=True, showfliers=False,
                           medianprops={"color": "black", "linewidth": 1.2},
                           boxprops={"facecolor": COR[caminho], "alpha": 0.35, "edgecolor": COR[caminho]},
                           whiskerprops={"color": COR[caminho]}, capprops={"color": COR[caminho]})
                ax.scatter(x + rng.uniform(-0.07, 0.07, len(v)), v, s=6, color=COR[caminho],
                           edgecolors="none", alpha=0.8, zorder=3)
    from matplotlib.ticker import MultipleLocator
    ax_alto.set_ylim(*faixa_alta)
    ax_alto.yaxis.set_major_locator(MultipleLocator(5))
    ax_baixo.set_ylim(-4, 4)
    ax_baixo.set_yticks([0])
    ax_alto.spines["bottom"].set_visible(False)
    ax_alto.tick_params(axis="x", bottom=False, labelbottom=False)
    ax_baixo.set_xticks(range(len(MODELOS)))
    ax_baixo.set_xticklabels([NOMES[m] for m in MODELOS], rotation=rotacao, ha="right" if rotacao else "center",
                             rotation_mode="anchor")
    ax_baixo.set_xlim(-0.6, len(MODELOS) - 0.4)
    # marcas de quebra do eixo
    k = dict(transform=ax_alto.transAxes, color="black", clip_on=False, linewidth=0.8)
    ax_alto.plot((-0.015, 0.015), (-0.012, 0.012), **k)
    k.update(transform=ax_baixo.transAxes)
    ax_baixo.plot((-0.015, 0.015), (0.94, 1.06), **k)
    if ylabel:
        ax_alto.set_ylabel(ylabel)
        ax_alto.yaxis.set_label_coords(pos_rotulo, 0.42)
    if titulo:
        ax_alto.set_title(titulo)
    if mostrar_legenda:
        _legenda(ax_alto, loc="lower left", bbox_to_anchor=(0, 1.0), ncol=1, borderaxespad=0.2)
    return ax_alto, ax_baixo


def figura_ms(df):
    import matplotlib.pyplot as plt
    fig = plt.figure(figsize=(3.5, 2.7))
    gs = fig.add_gridspec(1, 1)
    _caixas_quebradas(fig, gs[0], df, "escore_mutacao", ylabel="Escore de mutação (%)", mostrar_legenda=True)
    return fig


def figura_metricas(df):
    import matplotlib.pyplot as plt
    fig = plt.figure(figsize=(7.2, 2.9))
    gs = fig.add_gridspec(1, 3, wspace=0.42)
    _caixas_quebradas(fig, gs[0], df, "validade", ylabel="Validade dos testes (%)", faixa_alta=(80, 101), rotacao=30,
                      pos_rotulo=-0.2)
    _caixas_quebradas(fig, gs[1], df, "escore_mutacao_entrevista", ylabel="Escore da entrevista (%)", rotacao=30,
                      pos_rotulo=-0.2)
    _caixas_quebradas(fig, gs[2], df, "cobertura_requisitos", ylabel="Cobertura de requisitos (%)", faixa_alta=(80, 101),
                      rotacao=30, pos_rotulo=-0.2)
    _legenda(fig, loc="lower center", bbox_to_anchor=(0.5, 0.93), ncol=2)
    return fig


def principal(dados=None, figuras=None, salvar_figuras=True):
    dados = Path(dados) if dados else RAIZ / "analise" / "resultados"
    figuras = Path(figuras) if figuras else RAIZ / "artigo" / "figuras"
    dados.mkdir(parents=True, exist_ok=True)
    figuras.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(RAIZ / "analise" / "resultados" / "testes-160.csv")
    assert len(df) == 160, f"esperava 160 conjuntos, achei {len(df)}"

    tab = resumo(df)
    kw, pares = qp2(df)
    w, med = qp3(df)
    var = qp4(df)
    tab.to_csv(dados / "estatistica-resumo.csv", index=False)
    kw.to_csv(dados / "estatistica-qp2.csv", index=False)
    pares.to_csv(dados / "estatistica-qp2-pares.csv", index=False)
    w.to_csv(dados / "estatistica-qp3.csv", index=False)
    var.to_csv(dados / "estatistica-qp4.csv", index=False)

    figs = {}
    if salvar_figuras:
        estilo()
        figs["escore-mutacao.png"] = figura_ms(df)
        figs["metricas-testes.png"] = figura_metricas(df)
        for nome, fig in figs.items():
            fig.savefig(figuras / nome)
    return {"df": df, "resumo": tab, "kw": kw, "pares": pares, "wilcoxon": w, "medianas": med, "qp4": var, "figs": figs}


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--dados", help="pasta das tabelas (padrão: analise/resultados)")
    ap.add_argument("--figuras", help="pasta das figuras (padrão: artigo/figuras)")
    a = ap.parse_args()
    r = principal(a.dados, a.figuras)
    pd.set_option("display.width", 160)
    print(r["kw"].round(4).to_string(index=False))
    print(r["pares"].round(4).to_string(index=False))
    print(r["wilcoxon"].round(4).to_string(index=False))
