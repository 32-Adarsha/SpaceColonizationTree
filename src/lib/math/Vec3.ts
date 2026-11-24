export type Vec3Tuple = [number, number, number];

export class Vec3 {
  public static create(x: number = 0, y: number = 0, z: number = 0): Vec3Tuple {
    return [x, y, z];
  }

  public static add(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }

  public static sub(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  public static mul(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
    return [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
  }

  public static scale(a: Vec3Tuple, s: number): Vec3Tuple {
    return [a[0] * s, a[1] * s, a[2] * s];
  }

  public static dot(a: Vec3Tuple, b: Vec3Tuple): number {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  public static cross(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  public static lengthSq(a: Vec3Tuple): number {
    return a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
  }

  public static length(a: Vec3Tuple): number {
    return Math.sqrt(this.lengthSq(a));
  }

  public static normalize(a: Vec3Tuple): Vec3Tuple {
    const len = this.length(a);
    if (len > 1e-7) {
      return [a[0] / len, a[1] / len, a[2] / len];
    }
    return [0, 0, 0];
  }

  public static reflect(v: Vec3Tuple, n: Vec3Tuple): Vec3Tuple {
    const d = this.dot(v, n) * 2;
    return [v[0] - d * n[0], v[1] - d * n[1], v[2] - d * n[2]];
  }

  public static lerp(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ];
  }
}
