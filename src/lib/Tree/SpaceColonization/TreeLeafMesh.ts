import type { MeshGeometry } from "../../Scene/Mesh";
import type { TreeNode, Vec3 } from "./ISpaceColonization";
import { type ILeafMesh, LeafMesh } from "./Leaf";

export interface LeafMeshOptions {
  leafSize?: number;
  leafScaleX?: number;
  leafScaleZ?: number;
  leavesPerTip?: number;
}

function rotateXZY(
  x: number,
  y: number,
  z: number,
  cx: number,
  sx: number,
  cz: number,
  sz: number,
  cy: number,
  sy: number,
): Vec3 {
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;
  const x2 = x * cz - y1 * sz;
  const y2 = x * sz + y1 * cz;
  return [x2 * cy + z1 * sy, y2, -x2 * sy + z1 * cy];
}

export function buildTreeLeafGeometry(
  nodes: TreeNode[],
  options: LeafMeshOptions = {},
  leafMesh: ILeafMesh = new LeafMesh(),
): MeshGeometry {
  const leafSize = options.leafSize ?? 0.26;
  const leafScaleX = options.leafScaleX ?? 1.0;
  const leafScaleZ = options.leafScaleZ ?? 1.0;
  const leavesPerTip = Math.max(0, Math.floor(options.leavesPerTip ?? 5));
  const template = leafMesh.getGeometry();

  const vertices: number[] = [];
  const indices: number[] = [];

  for (const node of nodes) {
    if (node.children.length !== 0 || node.parent === -1) continue;

    const [x, y, z] = node.position;
    const offset = Math.random() * Math.PI * 2;

    for (let i = 0; i < leavesPerTip; i++) {
      const rx = (Math.random() - 0.5) * 1.4;
      const ry = offset + (i / leavesPerTip) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
      const rz = (Math.random() - 0.5) * 1.4;

      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const cz = Math.cos(rz), sz = Math.sin(rz);

      const base = vertices.length / 8;

      for (let v = 0; v < template.vertices.length; v += 8) {
        const [px, py, pz] = rotateXZY(
          template.vertices[v] * leafSize * leafScaleX,
          template.vertices[v + 1] * leafSize,
          template.vertices[v + 2] * leafSize * leafScaleZ,
          cx, sx, cz, sz, cy, sy,
        );

        const [nx, ny, nz] = rotateXZY(
          template.vertices[v + 3],
          template.vertices[v + 4],
          template.vertices[v + 5],
          cx, sx, cz, sz, cy, sy,
        );

        vertices.push(
          px + x, py + y, pz + z,
          nx, ny, nz,
          template.vertices[v + 6], template.vertices[v + 7],
        );
      }

      for (let idx = 0; idx < template.indices.length; idx++) {
        indices.push(base + template.indices[idx]);
      }
    }
  }

  return {
    vertices: new Float32Array(vertices),
    indices: new Uint32Array(indices),
    hasUV: template.hasUV,
  };
}
