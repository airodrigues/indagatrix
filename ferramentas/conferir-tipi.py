"""Confronto local da tabela versionada com o PDF oficial da TIPI.

Requer PyMuPDF; não participa da importação nem do build.
"""

import argparse
import csv
import json
import re
import unicodedata
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

import pymupdf


def normalizar_descricao(texto):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", texto)).translate(str.maketrans("‐–", "--"))


def linhas_pdf(caminho):
    encontrados = defaultdict(list)
    ncm = ""
    pendente = None
    descricao = []
    with pymupdf.open(caminho) as pdf:
        for numero, pagina in enumerate(pdf, 1):
            for bloco in pagina.get_text("dict")["blocks"]:
                for linha in bloco.get("lines", []):
                    texto = "".join(s["text"] for s in linha["spans"]).strip()
                    x = linha["bbox"][0]
                    # Código, descrição e taxa ocupam colunas distintas.
                    if x < 100 and re.fullmatch(r"\d{4}\.\d{2}\.\d{2}", texto):
                        ncm = texto.replace(".", "")
                        pendente, descricao = (ncm, ""), []
                    elif 130 < x < 200 and (ex := re.match(r"^Ex\s+(\d{2})\s*[-‐–]", texto)):
                        pendente, descricao = (ncm, ex[1]), [texto]
                    elif x > 500 and pendente and re.fullmatch(r"NT|\d+(?:,\d+)?", texto):
                        taxa = texto if texto == "NT" else format(Decimal(texto.replace(",", ".")).normalize(), "f")
                        encontrados[pendente].append({"aliquota": taxa, "descricao": " ".join(descricao), "pagina": numero})
                        pendente, descricao = None, []
                    elif pendente and 130 <= x < 500:
                        descricao.append(texto)
    return encontrados


def conferir(pdf, tabela):
    with open(tabela, encoding="utf-8", newline="") as arquivo:
        linhas = {(r["ncm"], r["ex"]): r for r in csv.DictReader(arquivo)
                  if r["fonte"] == "rfb-tipi" and not r["visto_ate"]}
    encontrados = linhas_pdf(pdf)
    divergencias = []
    for chave, linha in linhas.items():
        candidatos = encontrados.get(chave, [])
        # As notas condicionais também podem conter NCM e números. A taxa e a
        # descrição precisam corresponder juntas à mesma linha da tabela.
        if not any(c["aliquota"] == linha["aliquota"] and
                   normalizar_descricao(c["descricao"]) == normalizar_descricao(linha["descricao"])
                   for c in candidatos):
            divergencias.append({"chave": chave, "csv": linha, "pdf": candidatos})
    return {
        "registros_csv": len(linhas),
        "chaves_pdf": len(encontrados),
        "divergencias": divergencias,
        "extras_pdf": sorted(encontrados.keys() - linhas.keys()),
        "candidatos_multiplos": [{"chave": k, "linhas": v}
                                 for k, v in encontrados.items() if len(v) > 1],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--csv", type=Path, default=Path("dados/tipi.csv"))
    parser.add_argument("--saida", type=Path, default=Path("saida/conferencia-tipi.json"))
    args = parser.parse_args()
    resultado = conferir(args.pdf, args.csv)
    args.saida.parent.mkdir(parents=True, exist_ok=True)
    args.saida.write_text(json.dumps(resultado, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{resultado['registros_csv']} registros CSV, {resultado['chaves_pdf']} chaves PDF, "
          f"{len(resultado['divergencias'])} divergências, {len(resultado['extras_pdf'])} extras")
    raise SystemExit(1 if not resultado["registros_csv"] or resultado["divergencias"] or resultado["extras_pdf"] else 0)
