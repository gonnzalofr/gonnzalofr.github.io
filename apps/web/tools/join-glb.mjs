// Puts the models of several GLBs in one file, as they are: each one's compressed geometry is copied byte for byte, so
// nothing is decoded, rounded or compressed again. For files made by gltfpack -cc. README has the whole recipe.
//
//   node tools/join-glb.mjs board.glb module.glb out.glb
import { readFileSync, writeFileSync } from 'node:fs';

const [out, ...from] = process.argv.slice(2).reverse();
if (from.length < 2) throw new Error('usage: node tools/join-glb.mjs board.glb module.glb out.glb');

const read = (path) => {
  const file = readFileSync(path), json = 20 + file.readUInt32LE(12);
  return { gltf: JSON.parse(file.toString('utf8', 20, json)), bin: file.subarray(json + 8, json + 8 + file.readUInt32LE(json)) };
};

const [{ gltf, bin }, ...rest] = from.reverse().map(read);
const bins = [bin];
for (const { gltf: more, bin: bytes } of rest) {
  const at = Object.fromEntries(['bufferViews', 'accessors', 'materials', 'meshes', 'nodes'].map((k) => [k, gltf[k].length]));
  // buffer 0 is the file's binary chunk; buffer 1 has no bytes, only the size of what the other decompresses to
  const packed = bins.reduce((n, b) => n + b.length, 0), unpacked = gltf.buffers[1].byteLength;
  for (const view of more.bufferViews) {
    view.byteOffset = (view.byteOffset ?? 0) + (view.buffer ? unpacked : packed);
    view.extensions.EXT_meshopt_compression.byteOffset = (view.extensions.EXT_meshopt_compression.byteOffset ?? 0) + packed;
  }
  for (const accessor of more.accessors) accessor.bufferView += at.bufferViews;
  for (const { primitives } of more.meshes) for (const p of primitives) {
    for (const key in p.attributes) p.attributes[key] += at.accessors;
    p.indices += at.accessors;
    p.material += at.materials;
  }
  for (const node of more.nodes) {
    if (node.mesh !== undefined) node.mesh += at.meshes;
    if (node.children) node.children = node.children.map((i) => i + at.nodes);
  }
  for (const key in at) gltf[key].push(...more[key]);
  gltf.scenes[0].nodes.push(...more.scenes[0].nodes.map((i) => i + at.nodes));
  for (const key of ['extensionsUsed', 'extensionsRequired']) gltf[key] = [...new Set([...gltf[key], ...more[key]])];
  gltf.buffers[1].byteLength += more.buffers[1].byteLength;
  bins.push(bytes);
}
gltf.buffers[0].byteLength = bins.reduce((n, b) => n + b.length, 0);

const chunk = (type, bytes, pad) => {
  const body = Buffer.concat([bytes, Buffer.alloc(-bytes.length & 3, pad)]), head = Buffer.alloc(8);
  head.writeUInt32LE(body.length, 0);
  head.write(type, 4, 'latin1');
  return Buffer.concat([head, body]);
};
const chunks = Buffer.concat([chunk('JSON', Buffer.from(JSON.stringify(gltf)), ' '), chunk('BIN\0', Buffer.concat(bins), 0)]);
const head = Buffer.from('glTF\x02\0\0\0\0\0\0\0', 'latin1');
head.writeUInt32LE(12 + chunks.length, 8);
writeFileSync(out, Buffer.concat([head, chunks]));
console.log(`${out}: ${12 + chunks.length} bytes, ${gltf.nodes.length} nodes`);
