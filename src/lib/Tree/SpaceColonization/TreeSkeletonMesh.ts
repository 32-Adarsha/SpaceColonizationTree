import type { MeshGeometry } from "../../Scene/Mesh";
import type { TreeNode } from "./ISpaceColonization";
import { type BranchPath, extractBranchPaths } from "./BranchPath";

export function buildTreeSkeletonGeometry(
  nodes: TreeNode[],
  branches: BranchPath[] = extractBranchPaths(nodes),
): MeshGeometry {
  if (nodes.length === 0) {
    return {
      vertices: new Float32Array(0),
      indices: new Uint32Array(0),
      hasUV: false,
    };
  }

  const vertices = new Float32Array(nodes.length * 6);
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const base = i * 6;

    vertices[base] = node.position[0];
    vertices[base + 1] = node.position[1];
    vertices[base + 2] = node.position[2];
    vertices[base + 3] = 0;
    vertices[base + 4] = 0;
    vertices[base + 5] = 0;
  }

  const indexList: number[] = [];
  for (const branch of branches) {
    const ids = branch.nodeIndices;
    for (let i = 1; i < ids.length; i++) {
      indexList.push(ids[i - 1], ids[i]);
    }
  }

  return {
    vertices,
    indices: new Uint32Array(indexList),
    hasUV: false,
  };
}
