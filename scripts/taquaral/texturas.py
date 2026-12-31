# Junta as texturas do parque (Poly Haven, CC0; a grama é a do jogo) em duas imagens empilhadas: cor e relevo+brilho.
# uso: python3 -I scripts/taquaral/texturas.py <pasta com as fotos> <pasta mundo/texturas> <saida>
import sys
import numpy as np
from PIL import Image
P, G, S = sys.argv[1:4]
CAM = ['grama', 'forest_leaves_03', 'brown_mud_leaves_01', 'herringbone_pavement', 'worn_asphalt', 'weathered_planks', 'bark_brown_02', 'concrete_wall_008', 'red_dirt_mud_01', 'clay_roof_tiles_02']
L, R = 1024, 512
cor, rel = Image.new('RGB', (L, L * len(CAM))), Image.new('RGB', (R, R * len(CAM))); media = []
for i, n in enumerate(CAM):
    g = n == 'grama'
    a = Image.open(f'{G}/grama.jpg' if g else f'{P}/{n}_d.jpg').convert('RGB').resize((L, L), Image.LANCZOS)
    b = np.asarray(Image.open(f'{G}/grama-n.jpg' if g else f'{P}/{n}_nor_gl.jpg').convert('RGB').resize((R, R), Image.LANCZOS)).copy()
    b[..., 2] = 242 if g else np.asarray(Image.open(f'{P}/{n}_rough.jpg').convert('L').resize((R, R), Image.LANCZOS))
    cor.paste(a, (0, i * L)); rel.paste(Image.fromarray(b), (0, i * R)); media.append([round(float(v), 4) for v in ((np.asarray(a) / 255.0) ** 2.2).mean((0, 1))])
cor.save(f'{S}/chao.webp', quality=80, method=6); rel.save(f'{S}/chao-r.webp', quality=82, method=6); print(media)
