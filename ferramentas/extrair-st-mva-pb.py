"""Transcrição conservadora das linhas completas do Anexo 05 (PDF oficial PB).

Requer PyMuPDF no ambiente local. Linhas que cruzam páginas, células mescladas
ambíguas e layouts sem sete colunas ficam para conferência manual.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path

import pymupdf


def extrair(pdf):
    linhas = []
    with pymupdf.open(pdf) as doc:
        for pagina in doc:
            if pagina.number == 0:
                continue
            regras = {}
            for desenho in pagina.get_drawings():
                r = desenho['rect']
                if r.height < 1 and r.width > 15:
                    regras.setdefault(round(r.y0, 1), set()).add((round(r.x0, 1), round(r.x1, 1)))
            limites = []
            for y, pedacos in sorted(regras.items()):
                partes = sorted(pedacos)
                if len(partes) != 7 or partes[-1][1] - partes[0][0] < 350:
                    continue
                if any(not 0 <= b[0] - a[1] < 2 for a, b in zip(partes, partes[1:])):
                    continue
                limites.append((y, partes))
            # A última linha pode continuar na página seguinte. As linhas internas
            # com duas regras completas e mesma grade têm limites verificáveis.
            for (inicio, a), (fim, b) in zip(limites, limites[1:-1]):
                if a != b or fim - inicio < 10:
                    continue
                colunas = [' '.join(pagina.get_text('text', clip=pymupdf.Rect(x0, inicio, x1, fim)).split()) for x0, x1 in a]
                item, cest, ncm, descricao, atos, mva, aliquota = colunas
                if not re.fullmatch(r'\d+(?:\.\d+)?', item) or not re.fullmatch(r'\d{2}\.\d{3}\.\d{2}', cest):
                    continue
                if not ncm or not descricao or not atos or not mva or not aliquota:
                    continue
                linhas.append({'pagina': pagina.number + 1, 'y': inicio, 'colunas': colunas})
    return linhas


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('pdf', type=Path)
    parser.add_argument('saida', type=Path)
    args = parser.parse_args()
    resultado = {'sha256': hashlib.sha256(args.pdf.read_bytes()).hexdigest(), 'linhas': extrair(args.pdf)}
    args.saida.write_text(json.dumps(resultado, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print(f"{len(resultado['linhas'])} linhas com limites reconhecidos")
