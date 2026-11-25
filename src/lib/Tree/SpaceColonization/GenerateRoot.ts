import type { TreeNode, Vec3 } from "./ISpaceColonization";

function distanceSquared(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return dx * dx + dy * dy + dz * dz;
}

function normalize(v: Vec3): Vec3 | null {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len < 1e-8) return null;
  return [v[0] / len, v[1] / len, v[2] / len];
}

export function generateRoots(
  count: number,
  radius: number,
  spread: number = 0.5,
): TreeNode[] {
  const roots: TreeNode[] = [];
  const minDistanceSquared = (radius * 0.4) ** 2;
  let attempts = 0;

  while (roots.length < count && attempts < 200) {
    attempts++;

    const angle = Math.random() * 2 * Math.PI;
    const r = radius * Math.sqrt(Math.random());

    const position: Vec3 =
      count === 1 ? [0, 0, 0] : [r * Math.cos(angle), 0, r * Math.sin(angle)];

    const valid = roots.every(
      (node) => distanceSquared(node.position, position) >= minDistanceSquared,
    );

    if (!valid) continue;

    const direction: Vec3 = normalize([
      radius > 0 ? (position[0] / radius) * spread : 0,
      1,
      radius > 0 ? (position[2] / radius) * spread : 0,
    ]) ?? [0, 1, 0];

    roots.push({
      position,
      direction,
      parent: -1,
      children: [],
      radius: 0,
    });
  }

  return roots;
}
