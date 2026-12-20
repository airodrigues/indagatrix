"""Transcrição conferível dos PDFs oficiais da DeRE, identificados por SHA-256.

Uso local: python ferramentas/extrair-dere.py <pasta de downloads.json> <saída JSON>.
Requer PyMuPDF. Os arquivos de entrada são documentos oficiais, sem conteúdo do inventário.
"""
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

import pymupdf

VERSOES = ("1.0.0", "1.0.1", "1.1.0", "1.2.0", "1.3.0", "1.4.0")


def limpo(texto):
    return re.sub(r"\s+", " ", texto).strip()


def texto_palavras(palavras):
    """Ordem por linha visual e coordenada horizontal; conserva quebras de linha."""
    linhas = []
    for palavra in sorted(palavras, key=lambda w: (w[1], w[0])):
        if not linhas or abs(palavra[1] - linhas[-1][0][1]) > 2:
            linhas.append([palavra])
        else:
            linhas[-1].append(palavra)
    return "\n".join(" ".join(w[4] for w in sorted(linha, key=lambda w: w[0])) for linha in linhas)


def marcadores(doc):
    return [(titulo, pagina, destino["to"].y) for _, titulo, pagina, destino in doc.get_toc(simple=False)]


def trechos(doc, inicio, fim):
    """Destinos do sumário PDF delimitam as seções, inclusive duas na mesma página."""
    _, p0, y0 = inicio
    _, p1, y1 = fim
    for numero in range(p0, min(p1, len(doc)) + 1):
        pagina = doc[numero - 1]
        topo = y0 - 1 if numero == p0 else 49
        base = y1 - 1 if numero == p1 else 787
        if base > topo:
            yield numero, pagina, topo, base


def recorte(pagina, topo, base):
    texto=pagina.get_text(clip=pymupdf.Rect(0, topo, pagina.rect.width, base))
    return "\n".join(linha.rstrip() for linha in texto.splitlines()).strip()


def linhas_colunas(pagina, topo, base, limites, padrao, primeiro, cabecalho=None, agrupadores=False):
    """Delimita cada linha pelo número/código na coluna oficial, sem tabelas partidas por glifos."""
    palavras = [w for w in pagina.get_text("words") if topo <= w[1] < base]
    if cabecalho:
        hs = [w for w in palavras if w[4] == cabecalho]
        if hs:
            topo = hs[0][1] + 8
            palavras = [w for w in palavras if w[1] >= topo]
    marcas = [w for w in palavras if primeiro[0] <= w[0] < primeiro[1] and re.fullmatch(padrao, w[4])]
    marcas.sort(key=lambda w: w[1])
    for i, marca in enumerate(marcas):
        y0 = marca[1] - 3
        y1 = marcas[i + 1][1] - 3 if i + 1 < len(marcas) else base
        colunas = []
        for a, b in zip(limites, limites[1:]):
            colunas.append(texto_palavras(w for w in palavras if y0 <= w[1] < y1 and a <= w[0] < b))
        if agrupadores and len(marca[4]) < 9:
            colunas[1] = texto_palavras(w for w in palavras if y0 <= w[1] < y1 and limites[1] <= w[0] < limites[3])
            colunas[2] = ""
        yield marca[4], colunas, round(marca[1], 2)


def documento_eventos(doc, versao):
    atual = versao == "1.4.0"
    toc = marcadores(doc)
    eventos, campos = [], []
    marcador_evento = re.compile(r"^(?:[\d.]+\s+)?(?:Evento\s+)?(D-\d{4})\s*[–-]\s*(.+)$", re.I)
    for i, inicio in enumerate(toc):
        m = marcador_evento.match(inicio[0])
        if not m:
            continue
        evento, titulo = m.groups()
        proximo = next((j for j in range(i+1, len(toc)) if marcador_evento.match(toc[j][0])), len(toc))
        sub = toc[i+1:proximo]
        detalhe = next((x for x in sub if re.search(r"especificação técnica", x[0], re.I)), None)
        if detalhe is None:
            continue
        fim = next((x for x in toc[toc.index(detalhe)+1:] if x[1] > detalhe[1] or x[2] > detalhe[2]), (None,len(doc)+1,0))
        raiz = list(trechos(doc,inicio,detalhe))
        resumo = "\n".join(recorte(p,y0,y1) for _,p,y0,y1 in raiz)
        eventos.append(dict(evento=evento.upper(),titulo=titulo, pagina=str(inicio[1]), contexto=resumo))
        limites = [27,44,121,196,217,240,268,294,316,570]
        for num,p,y0,y1 in trechos(doc,detalhe,fim):
            if atual:
                palavras=p.get_text("words")
                header=next((w for w in palavras if w[4]=="Grupo/Tag" and y0<=w[1]<y1),None)
                if header:
                    linha=[w for w in palavras if abs(w[1]-header[1])<3]
                    rotulos=("Grupo/Tag","Grupo","Cat","Tipo","Ocorr","Tam","Dec","Descrição")
                    limites=[27]+[next(w[0] for w in linha if w[4]==nome)-2 for nome in rotulos]+[570]
            for numero,row,y in linhas_colunas(p,y0,y1,limites,r"\d{1,3}",(29,44),"Grupo/Tag"):
                if not row[1] or not row[3] or not re.fullmatch(r"(?:G|E|A|CG|CE)",limpo(row[3])):
                    continue
                campos.append(dict(evento=evento.upper(),pagina=str(num),numero=numero,tag=re.sub(r"\s+","",row[1]),
                    pai=re.sub(r"\s+","",row[2]),categoria=limpo(row[3]),tipo=limpo(row[4]),ocorrencia=limpo(row[5]),
                    tamanho=limpo(row[6]),decimais=limpo(row[7]),descricao=row[8],linha_fonte=f"y={y}"))
    return eventos,campos


def documento_tabelas(doc, versao):
    toc = marcadores(doc)
    tabelas, itens, codtrib = [], [], []
    atual = versao == "1.4.0"
    for i,inicio in enumerate(toc):
        m = re.match(r"^(?:[\d.]+\s+)?Tabela\s+(\d+(?:\.\d+)?)\s*[–-]\s*(.+)$",inicio[0],re.I)
        if not m:
            continue
        tabela,titulo = m.groups()
        fim=toc[i+1] if i+1<len(toc) else (None,len(doc)+1,0)
        tabelas.append(dict(tabela=tabela,titulo=titulo,pagina=str(inicio[1])))
        for num,p,y0,y1 in trechos(doc,inicio,fim):
            conteudo=recorte(p,y0,y1)
            if tabela != "11":
                if conteudo:
                    itens.append(dict(tabela=tabela,pagina=str(num),conteudo=conteudo))
                continue
            limites=[27,83,233,447,516,570] if atual else [27,76,260,499,570]
            for codigo,row,y in linhas_colunas(p,y0,y1,limites,r"\d{1,9}",(30,72),"codTrib",agrupadores=True):
                if not row[1] or len(codigo)>9:
                    continue
                codtrib.append(dict(codigo=codigo,titulo=limpo(row[1]),descricao=limpo(row[2]),dispositivo_legal=limpo(row[3]),
                    vigencia=limpo(row[4]) if atual else "",pagina=str(num),linha_fonte=f"y={y}"))
    return tabelas,itens,codtrib


def mensagens_pagina(p, pagina, topo, base):
    texto=recorte(p,topo,base)
    # A ordem de conteúdo publicada é código seguido do texto da célula.
    linhas=texto.splitlines()
    mensagens=[]
    codigo=None
    partes=[]
    for linha in linhas:
        linha=linha.strip()
        if re.fullmatch(r"MS\d{4}",linha):
            if codigo and partes:
                mensagens.append(dict(codigo=codigo,mensagem="\n".join(partes),pagina=str(pagina)))
            codigo,partes=linha,[]
        elif re.match(r"^(?:\d+(?:\.\d+)*\s+)?(?:MENSAGENS DE ERRO|Código da|Texto da [Mm]ensagem|Mensagem$)",linha,re.I):
            if codigo and partes:
                mensagens.append(dict(codigo=codigo,mensagem="\n".join(partes),pagina=str(pagina)))
            codigo,partes=None,[]
        elif codigo and linha:
            partes.append(linha)
    if codigo and partes:
        mensagens.append(dict(codigo=codigo,mensagem="\n".join(partes),pagina=str(pagina)))
    return mensagens


def regras_antigas(p, pagina, topo, base, secao, anterior):
    """As versões anteriores usam linhas da célula esquerda, inclusive nomes quebrados."""
    bordas=[d["rect"] for d in p.get_drawings() if 27<=d["rect"].x0<=30 and
        100<d["rect"].width<300 and d["rect"].height<4 and topo<d["rect"].y0<base]
    if not bordas:
        texto=recorte(p,topo,base)
        return ([dict(secao=secao,nome=anterior or secao,pagina=str(pagina),linha_fonte=f"y={topo:.2f}",
            conteudo=texto,codigos=";".join(sorted(set(re.findall(r"MS\d{4}",texto)))))] if texto else []),anterior
    limite=Counter(round(r.x1) for r in bordas).most_common(1)[0][0]
    niveis=[]
    for r in sorted(bordas,key=lambda r:r.y0):
        if abs(r.x1-limite)>3:
            continue
        if niveis and r.y0-niveis[-1][-1]<4:
            niveis[-1].append(r.y1)
        else:
            niveis.append([r.y1])
    limites_y=[topo]+[max(n) for n in niveis]+[base]
    registros=[]
    for y0,y1 in zip(limites_y,limites_y[1:]):
        texto=recorte(p,y0,y1)
        if not texto:
            continue
        coluna=p.get_text(clip=pymupdf.Rect(29,y0,limite,y1)).strip()
        compacto=re.sub(r"\s+","",coluna)
        if re.fullmatch(r"[A-Z][A-Z0-9_]{2,}",compacto):
            anterior=compacto
        elif coluna.startswith("RN -"):
            anterior=limpo(coluna)
        elif re.search(r"Nome da Regra|Anexo II",coluna,re.I):
            continue
        registros.append(dict(secao=secao,nome=anterior or secao,pagina=str(pagina),linha_fonte=f"y={y0:.2f}",
            conteudo=texto,codigos=";".join(sorted(set(re.findall(r"MS\d{4}",texto))))))
    return registros,anterior


def documento_regras(doc,versao):
    toc=marcadores(doc)
    regras,erros=[],[]
    # As seções oficiais de regras e mensagens possuem marcadores próprios.
    msg_inicio=next((i for i,x in enumerate(toc) if re.search(r"mensagens de erro do sistema",x[0],re.I)),None)
    if msg_inicio is None:
        msg_inicio=next((i for i,x in enumerate(toc) if re.search(r"mensagens (?:de )?erro",x[0],re.I) and x[1]>4),len(toc))
    if versao=="1.4.0":
        msg_inicio=next((i for i,x in enumerate(toc) if re.match(r"2\s+Mensagens",x[0],re.I)),msg_inicio)
    if not toc:
        for num,p in enumerate(doc,1):
            erros.extend(mensagens_pagina(p,num,35,790))
        return regras,erros
    nome_regra=""
    secao_negocio=""
    for i,inicio in enumerate(toc):
        fim=toc[i+1] if i+1<len(toc) else (None,len(doc)+1,0)
        if i>=msg_inicio:
            for num,p,y0,y1 in trechos(doc,inicio,fim):
                erros.extend(mensagens_pagina(p,num,y0,y1))
        elif re.search(r"regras de validação|\bRN\s*[-–]|regras de negócio",inicio[0],re.I) or secao_negocio:
            if re.search(r"\bRN\s*[-–]",inicio[0]):
                secao_negocio=inicio[0]
                nome_regra=secao_negocio
            for num,p,y0,y1 in trechos(doc,inicio,fim):
                if versao!="1.4.0":
                    registros,nome_regra=regras_antigas(p,num,y0,y1,inicio[0],nome_regra)
                    regras.extend(registros)
                    continue
                if secao_negocio:
                    texto=recorte(p,y0,y1)
                    if texto:
                        regras.append(dict(secao=inicio[0],nome=secao_negocio,pagina=str(num),linha_fonte=f"y={y0:.2f}",
                            conteudo=texto,codigos=";".join(sorted(set(re.findall(r"MS\d{4}",texto))))))
                    continue
                marcas=[]
                for bloco in p.get_text("dict")["blocks"]:
                    for linha in bloco.get("lines",[]):
                        x,y,*_=linha["bbox"]
                        if x>=48 or y<y0 or y>=y1:
                            continue
                        texto="".join(s["text"] for s in linha["spans"]).strip()
                        m=re.match(r"^([A-Z][A-Z0-9_]{2,})(?:\s|$)",texto)
                        if m and ("_" in m[1] or texto==m[1]) and m[1] not in ("ANEXO","TABELA","MS"):
                            marcas.append((y,m[1]))
                marcas=sorted(set(marcas))
                anterior=y0
                for y,nome in [*marcas,(y1,None)]:
                    t=recorte(p,anterior,y-1 if nome else y)
                    if t:
                        regras.append(dict(secao=inicio[0],nome=nome_regra or secao_negocio or inicio[0],pagina=str(num),
                            linha_fonte=f"y={anterior:.2f}",conteudo=t,codigos=";".join(sorted(set(re.findall(r"MS\d{4}",t))))))
                    if nome:
                        nome_regra=nome
                    anterior=y-1
    return regras,erros


def matriz_xsd(doc):
    """A matriz oficial relaciona o nome de esquema com as três versões publicadas."""
    resultado=[]
    toc=marcadores(doc)
    for num,p,y0,y1 in trechos(doc,toc[0],toc[1]):
        linhas=[s.strip() for s in recorte(p,y0,y1).splitlines() if s.strip()]
        evento=""
        for i,linha in enumerate(linhas):
            if re.fullmatch(r"D-\d{4}",linha):
                evento=linha
            if not re.fullmatch(r"(?:evt\w+|envioLoteDere|retornoLoteDere)",linha):
                continue
            versoes=linhas[i+1:i+4]
            if len(versoes)!=3 or any(not re.fullmatch(r"\d+\.\d+\.\d+|[—–-]",v) for v in versoes):
                raise ValueError(f"matriz não reconhecida: {num} {linha} {versoes}")
            resultado.append(dict(esquema=linha,evento=evento if linha.startswith("evt") else "",
                producao=versoes[0],restrita=versoes[1],documentacao=versoes[2],pagina=str(num)))
            evento=""
    if len(resultado)!=33:
        raise ValueError(f"matriz incompleta: {len(resultado)}")
    return resultado


def main(entrada,saida):
    d=Path(entrada)
    publicacoes=json.loads((d/"downloads.json").read_text(encoding="utf-8"))
    resultado=[]
    for pub in publicacoes:
        titulo=pub["titulo"]
        if not pub["nome"].endswith(".pdf"):
            continue
        v=re.search(r"\bv\s+(\d)\s+(\d)\s+(\d)\b",titulo,re.I)
        versao=".".join(v.groups()) if v else ""
        eh_matriz="Versões dos esquemas XSD" in titulo
        if versao not in VERSOES and not eh_matriz:
            continue
        arquivo=d/pub["nome"]
        assert hashlib.sha256(arquivo.read_bytes()).hexdigest()==pub["hash"]
        doc=pymupdf.open(arquivo)
        r={"url":pub["url"],"hash":pub["hash"],"titulo":titulo,"versao":versao,"paginas":len(doc)}
        if eh_matriz:
            r["versao"]="1.4.0"
            data=re.search(r"(\d{2}) (\d{2}) (\d{4})",titulo)
            r["data_indice"]=f"{data[3]}-{data[2]}-{data[1]}"
            r["matriz"]=matriz_xsd(doc)
        elif "Leiautes da DeRE Eventos" in titulo:
            r["eventos"],r["campos"]=documento_eventos(doc,versao)
        elif "Anexo I Tabelas" in titulo:
            r["tabelas"],r["itens"],r["codtrib"]=documento_tabelas(doc,versao)
        elif "Anexo II Regras" in titulo or "Mensagens de Erro do Sistema" in titulo:
            r["regras"],r["erros"]=documento_regras(doc,versao)
        else:
            continue
        print(pub["nome"],versao,{k:len(v) for k,v in r.items() if isinstance(v,list)},flush=True)
        resultado.append(r)
    Path(saida).write_text(json.dumps(resultado,ensure_ascii=False,indent=2)+"\n",encoding="utf-8",newline="\n")


if __name__=="__main__":
    main(*sys.argv[1:])
