import type { TreeNode, Vec3 } from "./ISpaceColonization";

export class TreeSkeletonProcessor {
  private nodes: TreeNode[];

  constructor(nodes: TreeNode[]) {

    this.nodes = nodes.map((node) => ({
      ...node,
      position: [...node.position] as Vec3,
      direction: [...node.direction] as Vec3,
      children: [...node.children],
    }));
  }

  private Normalize(v: Vec3): Vec3 | null {
    const length = Math.hypot(...v);

    if (!Number.isFinite(length) || length < 1e-8) return null;

    return [v[0] / length, v[1] / length, v[2] / length];
  }

  private IsFixedNode(node: TreeNode): boolean {

    if (node.parent === -1) return true;

    if (node.children.length === 0) return true;

    if (node.children.length > 1) return true;

    return false;
  }

  public Smooth(iterations: number = 5, strength: number = 0.5): TreeNode[] {
    for (let iteration = 0; iteration < iterations; iteration++) {

      const positions: Vec3[] = this.nodes.map(
        (node) => [...node.position] as Vec3,
      );

      const newPositions: Vec3[] = [];

      for (let i = 0; i < this.nodes.length; i++) {
        const node = this.nodes[i];
        const current = positions[i];

        if (this.IsFixedNode(node)) {
          newPositions.push(current);
          continue;
        }

        const previous = positions[node.parent];
        const next = positions[node.children[0]];

        const average: Vec3 = [
          (previous[0] + next[0]) * 0.5,
          (previous[1] + next[1]) * 0.5,
          (previous[2] + next[2]) * 0.5,
        ];

        const position: Vec3 = [
          current[0] + (average[0] - current[0]) * strength,

          current[1] + (average[1] - current[1]) * strength,

          current[2] + (average[2] - current[2]) * strength,
        ];

        newPositions.push(position);
      }

      for (let i = 0; i < this.nodes.length; i++) {
        this.nodes[i].position = newPositions[i];
      }
    }

    this.RecalculateDirections();

    return this.nodes;
  }

  private RecalculateDirections(): void {
    for (const node of this.nodes) {
      if (node.parent === -1) {

        if (node.children.length === 1) {
          const child = this.nodes[node.children[0]];

          node.direction =
            this.Normalize([
              child.position[0] - node.position[0],
              child.position[1] - node.position[1],
              child.position[2] - node.position[2],
            ]) ?? node.direction;
        }

        continue;
      }

      const parent = this.nodes[node.parent];

      node.direction =
        this.Normalize([
          node.position[0] - parent.position[0],
          node.position[1] - parent.position[1],
          node.position[2] - parent.position[2],
        ]) ?? node.direction;
    }
  }

  public CalculateTapering(taperRate: number = 0.005): TreeNode[] {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i];

      if (node.children.length === 0) {
        continue;
      }

      let sum = 0;

      for (const childIndex of node.children) {
        const child = this.nodes[childIndex];

        const distance = Math.hypot(
          child.position[0] - node.position[0],
          child.position[1] - node.position[1],
          child.position[2] - node.position[2],
        );

        const radius = child.radius + taperRate * distance;

        sum += radius * radius;
      }

      node.radius = Math.sqrt(sum);
    }

    return this.nodes;
  }
}
