import type { TreeNode } from "./ISpaceColonization";

export interface BranchPath {
  nodeIndices: number[];
  isSideBranch: boolean;
}

export function extractBranchPaths(nodes: TreeNode[]): BranchPath[] {
  const branches: BranchPath[] = [];
  const pending: number[][] = [];

  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].parent === -1) {
      pending.push([i]);
    }
  }

  while (pending.length > 0) {
    const path = pending.pop()!;
    const isSideBranch = path.length > 1;

    let current = path[path.length - 1];

    while (nodes[current].children.length > 0) {
      const children = nodes[current].children;
      let mainChild = children[0];

      for (const child of children) {
        if (nodes[child].radius > nodes[mainChild].radius) {
          mainChild = child;
        }
      }

      for (const child of children) {
        if (child !== mainChild) {
          pending.push([current, child]);
        }
      }

      path.push(mainChild);
      current = mainChild;
    }

    if (path.length >= 2) {
      branches.push({
        nodeIndices: path,
        isSideBranch,
      });
    }
  }

  return branches;
}
