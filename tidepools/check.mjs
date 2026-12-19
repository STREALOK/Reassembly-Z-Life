// SPDX-License-Identifier: AGPL-3.0-only
// Check only the data-table formats used by Z-Life. No Lua execution.
import {readFileSync} from 'node:fs';

const root = new URL("../Rook's%20Z-Life/", import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');

const designs = {
  90: ['Keel Comb', 'Fiddler', 'Bell Buoy', 'Low Water Mill'],
  91: ['Nailfly', 'Lantern Louse', 'Crownsplitter'],
  92: ['Ribbon Calf', 'Evening Star'],
  93: ['Ebb Clock', 'Split Horizon', 'Widow Net']
};

function assert(ok, reason) {
  if (!ok) throw new Error(reason);
}

function pairs(line) {
  return [...line.matchAll(/\{(-?[\d.]+),\s*(-?[\d.]+)\}/g)].map(m => [+m[1], +m[2]]);
}

function definitions() {
  const shapes = new Map();
  for (const body of read('shapes.lua').split(/\n  \{(?=\d+, \{ -- )/).slice(1)) {
    let scale = 0;
    for (const [, v, p] of body.matchAll(/verts=(\{.*\}),\s*ports=(\{.*\})/g)) {
      shapes.set(parseInt(body) + '/' + ++scale, {verts:pairs(v), ports:pairs(p)});
    }
  }
  const blocks = new Map();
  for (const line of read('blocks.lua').split('\n')) {
    const data = line.match(/^  \{(\d+), group=(\d+), shape=(\d+), scale=(\d+),/);
    if (!data) continue;
    const [, id, faction, shape, scale] = data;
    const polygon = shapes.get(shape + '/' + scale);
    assert(polygon?.verts.length >= 3 && polygon.ports.length, 'Missing shape for ' + id);
    blocks.set(+id, {...polygon, faction:+faction, command:/features=[A-Z_|]*COMMAND/.test(line)});
  }
  return blocks;
}

const blocks = definitions();

function geometry({id, x, y, angle}) {
  const spec = blocks.get(id);
  assert(spec, 'Unknown block ' + id);
  const c = Math.cos(angle), s = Math.sin(angle);
  const verts = spec.verts.map(([u,v]) => [x + c*u - s*v, y + s*u + c*v]);
  const ports = spec.ports.map(([i, t]) => {
    const [u,v] = verts[i], [a,b] = verts[(i+1) % verts.length];
    const dx = a-u, dy = b-v, len = Math.hypot(dx, dy);
    return {x:u+t*dx, y:v+t*dy, nx:-dy/len, ny:dx/len};
  });
  return {verts, ports, faction:spec.faction, command:spec.command};
}

// Separating axis test. A common edge is a valid join.
function intersects(a, b, tolerance) {
  for (const poly of [a,b]) {
    for (let i=0; i<poly.length; ++i) {
      const [x,y] = poly[i], [u,v] = poly[(i+1) % poly.length];
      const dx = u-x, dy = v-y, len = Math.hypot(dx, dy);
      const project = ([p,q]) => (q*dx - p*dy) / len;
      const left = a.map(project), right = b.map(project);
      const upper = Math.min(Math.max(...left), Math.max(...right));
      const lower = Math.max(Math.min(...left), Math.min(...right));
      if (upper - lower <= tolerance) return false;
    }
  }
  return true;
}

function validate(parts, faction, tolerance=0.0001) {
  const mesh = parts.map(geometry);
  assert(mesh[0]?.command && mesh.filter(g => g.command).length === 1, 'Expected one command block first');
  assert(mesh.every(g => g.faction === faction), 'Unexpected faction');
  const links = mesh.map(() => new Set());
  const used = new Set();
  for (let i=0; i<mesh.length; ++i) {
    for (let j=0; j<i; ++j) {
      const a = mesh[i], b = mesh[j];
      assert(!intersects(a.verts, b.verts, tolerance), 'Overlap at blocks ' + (j+1) + ' and ' + (i+1));
      for (const p of a.ports) for (const q of b.ports) {
        if (Math.hypot(p.x - q.x, p.y - q.y) > tolerance) continue;
        if (Math.hypot(p.nx + q.nx, p.ny + q.ny) > tolerance) continue;
        assert(!used.has(p) && !used.has(q), 'Port reused');
        used.add(p);
        used.add(q);
        links[i].add(j);
        links[j].add(i);
      }
    }
  }
  const seen = new Set([0]);
  for (const i of seen) for (const j of links[i]) seen.add(j);
  assert(seen.size === mesh.length, 'Disconnected block ' + (links.findIndex((_,i) => !seen.has(i)) + 1));
  return used.size / 2;
}

function parse(file, name, faction) {
  const lines = read('ships/' + file).trim().split(/\r?\n/).map(x => x.trim());
  const heading = lines.shift().match(/^\{data=\{name="([^"]+)", author="[^"]+"\},$/);
  assert(heading?.[1] === name, 'Invalid name or header');
  assert(lines.shift() === 'blocks={' && lines.pop() === '}}', 'Invalid table');
  return lines.map((line,i) => {
    const data = line.match(/^\{(\d+), \{(-?\d+\.\d+), (-?\d+\.\d+)\}, (-?\d+\.\d+)(?:, command=\{faction=(\d+)(?:, flags=CAUTIOUS, resourceCapacity=(\d+))?\})?\},$/);
    assert(data, 'Invalid row ' + (i+1));
    const [,id,x,y,angle,group,capacity] = data;
    assert(i ? !group : +group === faction, 'Unexpected command data');
    if (capacity) assert(faction === 90 && +capacity > 0, 'Invalid resource capacity');
    return {id:+id, x:+x, y:+y, angle:+angle};
  });
}

let total = 0, count = 0;
for (const [group, names] of Object.entries(designs)) {
  for (const name of names) {
    const file = group + '_' + name + '.lua';
    try {
      const parts = parse(file, name, +group);
      const joins = validate(parts, +group);
      total += parts.length;
      count++;
      console.log(file + '  ' + parts.length + ' blocks, ' + joins + ' joins');
    } catch (error) {
      throw new Error(file + '  ' + error.message);
    }
  }
}
console.log('Checked ' + count + ' designs and ' + total + ' blocks.');
