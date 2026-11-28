# Gera o ícone (adesivo com carinha e canto descolando) e as telas de abertura do iPhone:
#   python3 scripts/gerar-icones.py
# O iPhone arredonda os cantos do ícone sozinho.
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

raiz = Path(__file__).resolve().parent.parent
publico = raiz / 'public'
FUNDO = (7, 6, 13)
TINTA = (42, 23, 96)


def degrade(tam):
    """Diagonal violeta -> rosa -> âmbar."""
    cores = [(109, 60, 255), (255, 61, 154), (255, 154, 61)]
    pequeno = Image.new('RGB', (256, 256))
    px = pequeno.load()
    for y in range(256):
        for x in range(256):
            t = (x + y) / 510
            t2 = t * 2
            i = min(int(t2), 1)
            f = t2 - i
            a, b = cores[i], cores[i + 1]
            px[x, y] = tuple(round(a[k] + (b[k] - a[k]) * f) for k in range(3))
    return pequeno.resize((tam, tam), Image.BICUBIC)


def adesivo(tam):
    """Adesivo branco com carinha, sombra e canto inferior direito descolando (fundo transparente)."""
    s = tam * 2
    lado = s * 0.62
    x0 = (s - lado) / 2
    y0 = (s - lado) / 2
    raio = lado * 0.27
    cx, cy = s / 2, s / 2

    corpo = Image.new('L', (s, s), 0)
    ImageDraw.Draw(corpo).rounded_rectangle([x0, y0, x0 + lado, y0 + lado], raio, fill=255)

    # Canto descolado: tira um triângulo do canto inferior direito
    corte = lado * 0.30
    tri = Image.new('L', (s, s), 0)
    ImageDraw.Draw(tri).polygon([(x0 + lado, y0 + lado - corte), (x0 + lado, y0 + lado + 4), (x0 + lado - corte, y0 + lado + 4)], fill=255)
    # alarga o triângulo para engolir o arredondado do canto
    tri = tri.filter(ImageFilter.MaxFilter(3))
    corpo_cortado = ImageChops.subtract(corpo, tri)

    camada = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    branco = Image.new('RGBA', (s, s), (255, 255, 255, 255))
    camada.paste(branco, (0, 0), corpo_cortado)

    # Carinha
    d = ImageDraw.Draw(camada)
    olho = lado * 0.062
    for dx in (-0.17, 0.17):
        ex, ey = cx + lado * dx, cy - lado * 0.08
        d.ellipse([ex - olho, ey - olho * 1.45, ex + olho, ey + olho * 1.45], fill=TINTA + (255,))
        d.ellipse([ex - olho * 0.38, ey - olho * 0.95, ex + olho * 0.1, ey - olho * 0.35], fill=(255, 255, 255, 255))
    for dx in (-0.29, 0.29):
        bx, by = cx + lado * dx, cy + lado * 0.07
        d.ellipse([bx - lado * 0.07, by - lado * 0.045, bx + lado * 0.07, by + lado * 0.045], fill=(255, 61, 154, 120))
    d.arc([cx - lado * 0.2, cy - lado * 0.04, cx + lado * 0.2, cy + lado * 0.26], 20, 160, fill=TINTA + (255,), width=round(lado * 0.045))

    # Dobra do canto (o verso do adesivo, mais claro)
    dobra = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dobra)
    bx, by = x0 + lado, y0 + lado
    dd.polygon([(bx, by - corte), (bx - corte, by), (bx - corte * 0.98, by - corte * 0.98)], fill=(226, 218, 255, 255))
    dd.polygon([(bx, by - corte), (bx - corte, by), (bx - corte * 1.0, by - corte * 1.0)], fill=(206, 194, 250, 255))
    sombra_dobra = dobra.filter(ImageFilter.GaussianBlur(s * 0.008))
    camada = Image.alpha_composite(camada, Image.eval(sombra_dobra, lambda v: v))
    camada = Image.alpha_composite(camada, dobra)

    # Sombra do adesivo
    alfa = camada.split()[3]
    sombra = Image.new('RGBA', (s, s), (20, 6, 60, 0))
    sombra.putalpha(alfa.filter(ImageFilter.GaussianBlur(s * 0.025)).point(lambda v: int(v * 0.55)))
    sombra = ImageChops.offset(sombra, 0, round(s * 0.022))
    pronto = Image.alpha_composite(sombra, camada).rotate(-8, resample=Image.BICUBIC, center=(cx, cy))
    return pronto.resize((tam, tam), Image.LANCZOS)


def brilho(larg, alt, cy=0.5):
    img = Image.new('RGB', (larg, alt), FUNDO)
    luz = Image.new('RGB', (larg, alt), FUNDO)
    d = ImageDraw.Draw(luz)
    raio = min(larg, alt) * 0.42
    cx, cyy = larg / 2, alt * cy
    d.ellipse([cx - raio, cyy - raio, cx + raio, cyy + raio], fill=(86, 34, 160))
    luz = luz.filter(ImageFilter.GaussianBlur(raio * 0.6))
    return Image.blend(img, luz, 0.95)


def icone(tam, escala=1.0):
    img = degrade(tam).convert('RGBA')
    # vinheta suave nos cantos para dar profundidade
    sombra = Image.new('L', (tam, tam), 0)
    ImageDraw.Draw(sombra).ellipse([-tam * 0.1, -tam * 0.1, tam * 1.1, tam * 1.1], fill=255)
    sombra = sombra.filter(ImageFilter.GaussianBlur(tam * 0.18))
    escuro = Image.new('RGBA', (tam, tam), (20, 6, 50, 150))
    escuro.putalpha(ImageChops.invert(sombra).point(lambda v: int(v * 0.55)))
    img = Image.alpha_composite(img, escuro)
    a = adesivo(round(tam * escala))
    img.alpha_composite(a, ((tam - a.width) // 2, (tam - a.height) // 2))
    return img.convert('RGB')


base = icone(1024)
for nome, tam in [('icone-512.png', 512), ('icone-192.png', 192), ('apple-touch-icon.png', 180)]:
    base.resize((tam, tam), Image.LANCZOS).save(publico / nome, optimize=True)
icone(512, 0.82).save(publico / 'icone-maskable-512.png', optimize=True)

TAMANHOS = [
    (1320, 2868), (1290, 2796), (1260, 2736), (1206, 2622), (1179, 2556), (1284, 2778),
    (1170, 2532), (1125, 2436), (1242, 2688), (828, 1792), (1242, 2208), (750, 1334),
]
(publico / 'abertura').mkdir(exist_ok=True)
arte = adesivo(1024)
for larg, alt in TAMANHOS:
    img = brilho(larg, alt, 0.48).convert('RGBA')
    lado = round(larg * 0.56)
    a = arte.resize((lado, lado), Image.LANCZOS)
    img.alpha_composite(a, ((larg - lado) // 2, (alt - lado) // 2))
    img.convert('RGB').save(publico / 'abertura' / f'abertura-{larg}x{alt}.png', optimize=True)

print('ícones e aberturas gerados')
