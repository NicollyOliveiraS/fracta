import re

with open(r"d:\fracta\templates\atividade.html", "rb") as f:
    raw = f.read()

text = raw.decode("utf-8", errors="surrogateescape")

# Localizar DADOS_TRILHA_7ANO
pos_7ano = text.find("const DADOS_TRILHA_7ANO =")
if pos_7ano != -1:
    header = text[:pos_7ano]
    block_7ano = text[pos_7ano:]
    
    # 1. Capa Cap 4 7º Ano
    block_7ano = block_7ano.replace(
        'tag: "Estoque de Provisões • 7º Ano",\n                imagem: "",',
        'tag: "Estoque de Provisões • 7º Ano",\n                imagem: "../img/trilha/capas/estoquecapa.jfif",',
        1
    )
    if 'tag: "Estoque de Provisões' not in block_7ano:
        # tentar com regex para whitespace flexível
        block_7ano = re.sub(
            r'(tag:\s*"Estoque de Provis.*?7.*?Ano",\s*imagem:\s*)"",',
            r'\1"../img/trilha/capas/estoquecapa.jfif",',
            block_7ano,
            count=1
        )
    
    # 2. Capa Cap 5 7º Ano
    block_7ano = re.sub(
        r'(tag:\s*"Reta & Porcentagem.*?7.*?Ano",\s*imagem:\s*)"",',
        r'\1"../img/trilha/capas/retacapa.jfif",',
        block_7ano,
        count=1
    )

    text = header + block_7ano

with open(r"d:\fracta\templates\atividade.html", "wb") as f:
    f.write(text.encode("utf-8", errors="surrogateescape"))

print("Atualizacao das capas do 7º ano realizada com sucesso!")
