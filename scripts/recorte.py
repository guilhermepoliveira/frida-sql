# Recorta a Frida de um fundo liso: remove o fundo externo e os "buracos" grandes de fundo,
# e limpa a borda (sem halo claro), preservando bigodes e brilhos dos olhos.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd

def cutout(img, bg, tol=34, sat=26, keep_round=True, zone=3):
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    bgv = np.array(bg, np.float32)
    diff = np.abs(a - bgv).max(axis=2)
    spread = a.max(axis=2) - a.min(axis=2)
    bgspread = bgv.max() - bgv.min()
    near = (diff <= tol) & (np.abs(spread - bgspread) <= sat)
    lab, n = nd.label(near)
    H, W = near.shape
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = nd.sum(near, lab, range(1, n + 1))
    objs = nd.find_objects(lab)
    keep_bg = np.zeros(n + 1, bool)
    kept_round = 0
    for i in range(1, n + 1):
        sl = objs[i - 1]
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        fill = sizes[i - 1] / float(h * w)
        round_dot = (i not in border) and keep_round and h * w < 12000 and 0.6 <= fill <= 0.9 and 0.75 <= h / float(w) <= 1.33 and h >= 6
        if round_dot: kept_round += 1; continue
        keep_bg[i] = True
    bgmask = keep_bg[lab]
    edge = nd.binary_dilation(bgmask, iterations=zone) & ~bgmask
    # cor mais "distante" do fundo na vizinhança = estimativa da cor da frente
    d = np.abs(a - bgv).max(axis=2)
    dmax = nd.maximum_filter(d, size=2 * zone + 3)
    alpha = np.ones((H, W), np.float32)
    alpha[bgmask] = 0
    with np.errstate(divide='ignore', invalid='ignore'):
        ae = np.clip(d / np.maximum(dmax, 1), 0, 1)
    alpha[edge] = ae[edge]
    alpha[alpha < 0.06] = 0
    # remove a mistura com o fundo nas bordas (descontamina a cor)
    out = a.copy()
    m = edge & (alpha > 0)
    al = alpha[m][:, None]
    out[m] = np.clip((a[m] - (1 - al) * bgv) / al, 0, 255)
    out[bgmask] = 0
    rgba = np.dstack([out, alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA'), int(bgmask.sum()), kept_round

def resize_rgba(im, size):
    return im.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')

if __name__ == '__main__':
    src, dst, h = sys.argv[1], sys.argv[2], int(sys.argv[3])
    im = Image.open(src)
    c, nb, n = cutout(im, (255, 255, 255))
    bbox = c.getchannel('A').getbbox(); c = c.crop(bbox)
    c = resize_rgba(c, (round(c.width * h / c.height), h))
    c.save(dst, optimize=True)
    print(dst, c.size, 'bg px', nb, 'brilhos mantidos', n)
