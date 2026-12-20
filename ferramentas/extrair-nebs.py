"""Auxílio local à transcrição do Anexo II (NEBS 2.0); requer PyMuPDF.

Uso: python -X utf8 ferramentas/extrair-nebs.py NBS.csv Anexo_II.pdf
Receba o JSON da saída padrão em UTF-8 e confira-o contra o PDF antes de preencher a planilha manual.
"""

import collections
import hashlib
import json
import re
import sys

import pymupdf


def extrair(csv, pdf):
    with open(pdf, 'rb') as arquivo:
        if hashlib.sha256(arquivo.read()).hexdigest() != '71d3e9653e96ade18f2d6268d4f3ee84dc2beb5b56576558f09a8aab548abc98':
            raise ValueError('Confira o ato, a vigência e os cabeçalhos da nova edição NEBS')
    with open(csv, encoding='cp1252') as arquivo:
        codigos = {linha.split(';', 1)[0].strip().replace('.', '')
                   for linha in arquivo.readlines()[1:] if linha.strip()}

    documento = pymupdf.open(pdf)
    if len(documento) != 346 or '2000/2018' not in documento[0].get_text():
        raise ValueError('Confira a edição do Anexo II antes de transcrever')

    registros = []
    vistos = set()
    atual = None
    corpo = False
    geral = []

    def fechar():
        if atual and corpo:
            registros.append({**atual, 'texto': '\n'.join(atual['texto'])})

    for numero, pagina in enumerate(documento, 1):
        # O sumário repete os títulos; as notas começam na fl. 10.
        if numero < 5:
            continue
        for bloco in pagina.get_text('dict')['blocks']:
            for linha in bloco.get('lines', []):
                spans = [s for s in linha['spans'] if s['text'].strip()]
                texto = ''.join(s['text'] for s in linha['spans']).strip()
                if not texto or texto.startswith('(Fl. '):
                    continue
                if 5 <= numero <= 9:
                    if geral or texto.startswith('REGRAS GERAIS PARA INTERPRETAÇÃO'):
                        geral.append(texto)
                    continue
                escopo = 'codigo'
                fonte = None
                if spans and 'Bold' in spans[0]['font']:
                    secao = re.match(r'^SEÇÃO (I|II|III|IV|V)\s*-', texto)
                    capitulo = re.match(r'^Capítulo (\d+)\s*-', texto)
                    codigo = re.match(r'^(1\.\d{4}(?:\.\d{1,2}){0,2})\s+\S', texto)
                    if secao:
                        escopo, fonte = 'secao', secao[1]
                        destino = fonte
                    elif capitulo:
                        fonte = f'1.{int(capitulo[1]):02}'
                        destino = fonte.replace('.', '')
                    elif codigo:
                        fonte = codigo[1]
                        abreviado = fonte.replace('.', '')
                        destino = abreviado if abreviado in codigos else abreviado.ljust(9, '0')

                if fonte:
                    fechar()
                    if escopo == 'codigo' and destino not in codigos:
                        raise ValueError(f'Código NEBS sem NBS na fl. {numero}: {fonte}')
                    chave = (escopo, destino)
                    if chave in vistos:
                        raise ValueError(f'Cabeçalho NEBS duplicado: {chave}')
                    vistos.add(chave)
                    atual = dict(codigo=destino, codigo_fonte=fonte, escopo=escopo,
                                 pagina_inicio=str(numero), pagina_fim=str(numero), texto=[])
                    corpo = False
                if atual is None:
                    raise ValueError(f'Texto sem cabeçalho na fl. {numero}')
                atual['texto'].append(texto)
                if any('Bold' not in s['font'] for s in spans):
                    corpo = True
                atual['pagina_fim'] = str(numero)
    fechar()
    if len(vistos) != 1034 or not geral:
        raise ValueError(f'Conjunto de cabeçalhos NEBS inesperado: {len(vistos)}')
    registros.insert(0, dict(codigo='RGS', codigo_fonte='RGS', escopo='geral',
                             pagina_inicio='5', pagina_fim='9', texto='\n'.join(geral)))
    if any(len(r['texto'].encode('utf-16-le')) // 2 > 32767 for r in registros):
        raise ValueError('Há texto acima do limite de uma célula Excel; dividir antes de transcrever')
    print(collections.Counter(r['escopo'] for r in registros), file=sys.stderr)
    return registros


if __name__ == '__main__':
    print(json.dumps(extrair(sys.argv[1], sys.argv[2]), ensure_ascii=False))
