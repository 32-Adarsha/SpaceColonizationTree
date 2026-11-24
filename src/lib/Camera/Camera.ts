import { Mat4 } from "../math/Mat4";

export class Camera {
  public target: [number, number, number];
  public position: [number, number, number] = [0, 0, 0];
  public fov: number = Math.PI / 4;
  public near: number = 0.1;
  public far: number = 150;

  private distance: number;
  private angleX: number;
  private angleY: number;

  constructor(
    target: [number, number, number] = [0, 3, 0],
    distance: number = 11.0,
    angleX: number = 0.18,
    angleY: number = 0.35,
  ) {
    this.target = target;
    this.distance = distance;
    this.angleX = angleX;
    this.angleY = angleY;
    this.updatePosition();
  }

  private updatePosition(): void {
    const [tx, ty, tz] = this.target;
    const cosX = Math.cos(this.angleX);
    this.position = [
      tx - this.distance * cosX * Math.sin(this.angleY),
      ty + this.distance * Math.sin(this.angleX),
      tz + this.distance * cosX * Math.cos(this.angleY),
    ];
  }

  public getProjectionMatrix(aspect: number): Float32Array {
    return Mat4.perspective(this.fov, aspect, this.near, this.far);
  }

  public getViewMatrix(): Float32Array {
    return Mat4.lookAt(...this.position, ...this.target, 0, 1, 0);
  }

  public attachControls(canvas: HTMLCanvasElement): () => void {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e: MouseEvent) => {
      if (e.target !== canvas) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onMove = (e: MouseEvent) => {
      if (!dragging) return;
      this.angleY += (e.clientX - lastX) * 0.008;
      this.angleX = Math.max(-1.52, Math.min(1.52, this.angleX + (e.clientY - lastY) * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
      this.updatePosition();
    };

    const onUp = () => { dragging = false; };

    const onWheel = (e: WheelEvent) => {
      if (e.target !== canvas) return;
      e.preventDefault();
      this.distance = Math.max(1.5, Math.min(45.0, this.distance + e.deltaY * 0.008));
      this.updatePosition();
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mousedown", onDown);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("mousedown", onDown);
      canvas.removeEventListener("wheel", onWheel);
    };
  }
}
