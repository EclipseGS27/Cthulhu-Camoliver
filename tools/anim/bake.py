"""Adds hand-posed clips to the creatures without touching their mesh, textures or existing clips.
   python tools/anim/bake.py            bake every clip in clips.py into assets/models/*.glb
   python tools/anim/bake.py --check    rebuild the four original clips and compare them with what is stored in each file
Needs numpy. The poses are played through the same springs as the originals (kit/tools/moves.py); this file only does what
Blender did in kit/tools/creature.py: plant the feet, turn pose words into bone rotations, and write them down.
Pose axes: X forward, Y the creature's left, Z up. In the file: Z forward, X left, Y up."""
import json, math, os, struct, sys
from multiprocessing import Pool
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); MODELS = ROOT + '/assets/models/'
sys.path[:0] = [HERE, ROOT + '/kit/tools']
import moves
FPS = 60

# quaternions are (x, y, z, w)
def mul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return np.array([aw*bx + ax*bw + ay*bz - az*by, aw*by - ax*bz + ay*bw + az*bx, aw*bz + ax*by - ay*bx + az*bw, aw*bw - ax*bx - ay*by - az*bz])
inv = lambda q: np.array([-q[0], -q[1], -q[2], q[3]])
def turn(q, v): return mul(mul(q, np.array([*v, 0.])), inv(q))[:3]
def rot(x, y, z):
    """Degrees about the pose axes: X first, then Y, then Z. Returned in the file's axes."""
    a, b, c = (math.radians(d) / 2 for d in (x, y, z)); s, k = math.sin, math.cos
    qx, qy, qz = np.array([0, 0, s(a), k(a)]), np.array([s(b), 0, 0, k(b)]), np.array([0, s(c), 0, k(c)])
    return mul(qz, mul(qy, qx))
moves.SPRING['_relax'] = (30, 1)
def between(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); q = np.array([*np.cross(a, b), 1 + a @ b]); return q / np.linalg.norm(q)
def part(q, w):
    a = math.acos(max(-1, min(1, q[3]))) * w; n = np.linalg.norm(q[:3]); return np.array([0, 0, 0, 1.]) if n < 1e-6 else np.array([*(q[:3] / n * math.sin(a)), math.cos(a)])
file_axes = lambda v: np.array([v[1], v[2], v[0]], float)

class Glb:
    def __init__(s, path):
        b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; s.path = path; s.j = json.loads(b[20:20+n]); s.bin = bytearray(b[28+n:]); s.nodes = s.j['nodes']; s.id = {x.get('name'): i for i, x in enumerate(s.nodes)}
        s.R, s.P, s.S = {}, {}, {}
        def walk(i, q, p, k):
            x = s.nodes[i]; s.S[i] = k; t = np.array(x.get('translation', (0, 0, 0)), float); r = np.array(x.get('rotation', (0, 0, 0, 1)), float); r /= np.linalg.norm(r)
            s.P[i] = p + turn(q, t * k); s.R[i] = mul(q, r); kk = k * float(np.mean(x.get('scale', (1, 1, 1))))
            for c in x.get('children', ()): walk(c, s.R[i], s.P[i], kk)
        for i in s.j['scenes'][s.j.get('scene', 0)]['nodes']: walk(i, np.array([0, 0, 0, 1.]), np.zeros(3), 1.)
    def read(s, a):
        a = s.j['accessors'][a]; v = s.j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        t = {5126: '<f4', 5122: '<i2'}[a['componentType']]; d = np.frombuffer(bytes(s.bin[o:o + a['count'] * n * int(t[2])]), t).reshape(a['count'], n).astype(float); return d / 32767 if t == '<i2' else d
    def put(s, data, kind, short=False):
        while len(s.bin) % 4: s.bin.append(0)
        d = np.round(np.clip(data, -1, 1) * 32767).astype('<i2') if short else np.asarray(data, '<f4'); o = len(s.bin); s.bin += d.tobytes()
        s.j['bufferViews'].append({'buffer': 0, 'byteOffset': o, 'byteLength': d.nbytes}); a = {'bufferView': len(s.j['bufferViews']) - 1, 'componentType': 5122 if short else 5126, 'count': len(d), 'type': kind}
        if short: a['normalized'] = True
        if kind == 'SCALAR': a['min'], a['max'] = [float(d.min())], [float(d.max())]
        s.j['accessors'].append(a); return len(s.j['accessors']) - 1
    def drop(s, names):
        """Forget clips baked before, and cut their data off the end of the file, so baking twice changes nothing."""
        old = s.j.get('extras', {}).get('original')
        if old:
            s.bin = s.bin[:old['bytes']]; s.j['accessors'] = s.j['accessors'][:old['accessors']]; s.j['bufferViews'] = s.j['bufferViews'][:old['views']]; s.j['animations'] = s.j['animations'][:old['clips']]
        else: s.j.setdefault('extras', {})['original'] = {'bytes': len(s.bin), 'accessors': len(s.j['accessors']), 'views': len(s.j['bufferViews']), 'clips': len(s.j['animations'])}
    def save(s):
        while len(s.bin) % 4: s.bin.append(0)
        s.j['buffers'][0]['byteLength'] = len(s.bin); t = json.dumps(s.j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
        open(s.path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(s.bin)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(s.bin), 0x004E4942) + s.bin)

def tracks(g, frames):
    """Pose frames to node tracks: {(node, path): array}."""
    out, last, idn = {}, {}, g.id; head = {n: (g.P[i][2], g.P[i][0], g.P[i][1]) for n, i in idn.items()}; legs = {s: f'{s}_Thigh' in head for s in 'LR'}
    ground = idn['Ground']; m = [turn(g.R[ground], e) for e in np.eye(3)]; up = max(range(3), key=lambda i: abs(m[i][1]))
    def plant(s, T, step):
        h, k, a = head[f'{s}_Thigh'], head[f'{s}_Calf'], head[f'{s}_Foot']; hx, hz = h[0] + T[0], h[2] + T[2]; l1, l2 = math.hypot(k[0]-h[0], k[2]-h[2]), math.hypot(a[0]-k[0], a[2]-k[2])
        dx, dz = a[0] + step[0] - hx, a[2] + step[1] - hz; D = min(math.hypot(dx, dz), (l1 + l2) * .999); ang = lambda x, z: math.atan2(x, -z)
        th = ang(dx, dz) + math.acos(max(-1, min(1, (l1*l1 + D*D - l2*l2) / (2 * l1 * max(D, 1e-6))))); kx, kz = hx + l1 * math.sin(th), hz - l1 * math.cos(th)
        return -math.degrees(th - ang(k[0]-h[0], k[2]-h[2])), -math.degrees(ang(a[0]-kx, a[2]-kz) - ang(a[0]-k[0], a[2]-k[2]))
    # Every figure was sculpted with its arms somewhere else. `_relax` first hangs them by the sides, so a pose means the same on everybody
    ease = {}
    for s, k in (('L', 1), ('R', -1)):
        a, b, c = (g.P.get(idn.get(f'{s}_{n}')) for n in ('Upperarm', 'Forearm', 'Hand'))
        if c is not None: ease[s] = between(b - a, file_axes((.05, .30 * k, -.95))), between(c - b, file_axes((.32, .06 * k, -.94)))
    def eased(b, q, w):
        s, n = b[0], b[2:]
        if w is None or s not in ease or n not in ('Upperarm', 'Forearm', 'Hand') or not w['LR'.index(s)]: return q
        U, F = (part(x, w['LR'.index(s)]) for x in ease[s]); return mul(q, U) if n == 'Upperarm' else mul(inv(U), mul(q, F)) if n == 'Forearm' else mul(inv(F), mul(q, F))
    for p in frames:
        T, feet, F = p['_move'], p['_feet'], p['_fall']; on = min(1, max(0, 1 - p['_loose'][0])); sq = max(.05, p['_sq'][0]); thin = 1 - min(.99, max(0, p['_thin'][0])); q = {b: v for b, v in p.items() if b[0] != '_'}
        for s, st in (('L', feet[:2]), ('R', feet[2:])):
            if legs[s]:
                a1, a2 = plant(s, T, st); o = 1 - on
                for n, y in ((f'{s}_Thigh', a1 * on - (30 if s == 'L' else 8) * o), (f'{s}_Calf', (a2 - a1) * on + (44 if s == 'L' else 16) * o), (f'{s}_Foot', -a2 * on)): v = q.get(n, (0, 0, 0)); q[n] = (v[0], v[1] + y, v[2])
            for j, k in (('Forearm', 'ElbowShareBone'), ('Calf', 'KneeShareBone')):
                if f'{s}_{j}' in q and f'{s}_{k}' in idn: q[f'{s}_{k}'] = tuple(-.5 * v for v in q[f'{s}_{j}'])
        q['Ground'] = (F[0], F[1], 0); r = rot(F[0], F[1], 0); h = g.P[ground]; piv = file_axes((F[2], 0, 0)); loc = {'Hip': file_axes(T), 'Ground': piv + turn(r, h - piv) - h + file_axes((0, 0, F[3]))}
        wide = min(1.9, sq ** -.5) * thin; sc = [wide] * 3; sc[up] = sq * (thin if thin < .5 else 1); out.setdefault((ground, 'scale'), []).append(np.array(g.nodes[ground].get('scale', (1, 1, 1))) * sc)
        for b, a in q.items():
            if b not in idn: continue
            i = idn[b]; w = g.R[i]; rest = np.array(g.nodes[i].get('rotation', (0, 0, 0, 1)), float); z = mul(rest, mul(inv(w), mul(eased(b, rot(*a), p.get('_relax')), w))); z /= np.linalg.norm(z)
            if i in last and last[i] @ z < 0: z = -z
            last[i] = z; out.setdefault((i, 'rotation'), []).append(z)
        for b, v in loc.items():
            i = idn[b]; rest = np.array(g.nodes[i].get('rotation', (0, 0, 0, 1)), float); out.setdefault((i, 'translation'), []).append(np.array(g.nodes[i].get('translation', (0, 0, 0)), float) + turn(rest, turn(inv(g.R[i]), v)) / g.S[i])
    return {k: np.array(v) for k, v in out.items()}

def frames_of(name, dur, fn, loop=False):
    m = moves.M[name]
    def f(t):
        p = fn(t); b = moves.bones(p, m['reach']); b['_thin'] = (p.get('thin', 0), 0, 0); b['_relax'] = (*p.get('relax', (0, 0)), 0); return b
    out = moves.finish(f, dur, FPS, loop, m['soft']); buzz = m.get('buzz')
    if buzz:
        for i, b in enumerate(out):
            for s, k in (('L', 1), ('R', -1)):
                for w, a, lag in (('Wing1', 30, 0), ('Wing2', 17, .8)): x, y, z = b[f'{s}_{w}']; b[f'{s}_{w}'] = (x + k * a * math.sin(i / FPS * moves.TAU * buzz - lag), y, z)
    return out

def add_clip(g, clip, dur, fn, loop):
    tr = tracks(g, frames_of(g.name, dur, fn, loop)); n = len(next(iter(tr.values()))); time = {}; ch, sm = [], []
    def clock(step):
        if step not in time: time[step] = g.put(np.append(np.arange(0, n - 1, step), n - 1) / FPS, 'SCALAR')
        return time[step]
    for (node, path), v in tr.items():
        still = np.abs(v - v[0]).max() < 1e-4; rest = np.array(g.nodes[node].get(path, {'rotation': (0, 0, 0, 1), 'translation': (0, 0, 0), 'scale': (1, 1, 1)}[path]))
        if still and min(np.abs(v[0] - rest).max(), np.abs(v[0] + rest).max()) < 1e-3: continue          # never leaves its place
        pick = np.append(np.arange(0, n - 1, 2), n - 1); full = np.stack([np.interp(np.arange(n), pick, v[pick, c]) for c in range(v.shape[1])], 1)
        step = 2 if np.abs(full - v).max() < .004 else 1                                                    # half the keys where nobody could tell
        sm.append({'input': clock(step), 'interpolation': 'LINEAR', 'output': g.put(v[pick] if step == 2 else v, 'VEC4' if path == 'rotation' else 'VEC3', path == 'rotation')}); ch.append({'sampler': len(sm) - 1, 'target': {'node': node, 'path': path}})
    g.j['animations'].append({'name': clip, 'channels': ch, 'samplers': sm})

def check(name):
    """Largest gap between a rebuilt original clip and the one stored in the file: degrees, and body heights."""
    g = Glb(MODELS + name + '.glb'); worst = [0, 0]
    for an in g.j['animations'][:4]:
        c = an['name']; dur, fr = moves.sampled(name, c, FPS); slow = 4 if c == 'Idle' and 'buzz' not in moves.M[name] else 1; tr = tracks(g, fr)
        for ch in an['channels']:
            k = (ch['target']['node'], ch['target']['path'])
            if k not in tr: continue
            sa = an['samplers'][ch['sampler']]; t, v = g.read(sa['input'])[:, 0], g.read(sa['output']); f = np.clip(np.round(t * FPS * slow).astype(int), 0, len(fr) - 1)
            if k[1] == 'rotation': worst[0] = max(worst[0], np.degrees(2 * np.arccos(np.clip(np.abs((tr[k][f] * v / np.linalg.norm(v, axis=1, keepdims=True)).sum(1)), 0, 1))).max())
            elif k[1] == 'translation': worst[1] = max(worst[1], np.abs(tr[k][f] - v).max() * g.S[k[0]])
    return name, worst

def bake(name):
    import clips
    g = Glb(MODELS + name + '.glb'); g.name = name; g.drop(clips.NAMES); info = {}
    for clip, c in clips.for_creature(name).items(): add_clip(g, clip, c['dur'], c['fn'], c.get('loop', False)); info[clip] = {k: c[k] for k in ('dur', 'loop', 'cue') if k in c}
    g.save(); return name, info

if __name__ == '__main__':
    with Pool(max(2, (os.cpu_count() or 4) - 1)) as pool:
        if '--check' in sys.argv:
            r = pool.map(check, sorted(moves.M), 1)
            for n, (a, d) in r: print(f'{n:14} {a:7.3f} deg {d:8.5f}')
            print('worst', max(a for _, (a, _) in r), max(d for _, (_, d) in r))
        else:
            r = dict(pool.map(bake, sorted(moves.M), 1)); json.dump(r, open(MODELS + 'clips.json', 'w'), separators=(',', ':')); print(sum(len(x) for x in r.values()), 'clips in', len(r), 'creatures,', sum(os.path.getsize(MODELS + n + '.glb') for n in r) // 1048576, 'MB')
