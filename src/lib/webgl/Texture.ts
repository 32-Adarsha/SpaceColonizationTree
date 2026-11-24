import { Renderer } from "./Renderer";

export enum TextureWrapping {
  Repeat = WebGL2RenderingContext.REPEAT,
  ClampToEdge = WebGL2RenderingContext.CLAMP_TO_EDGE,
  MirroredRepeat = WebGL2RenderingContext.MIRRORED_REPEAT,
}

export class Texture {
  private readonly gl: WebGL2RenderingContext;
  private readonly texture: WebGLTexture;

  constructor(wrapping: TextureWrapping = TextureWrapping.Repeat) {
    this.gl = Renderer.getInstance().gl;
    const texture = this.gl.createTexture();
    if (!texture) throw new Error("Failed to create WebGL texture");
    this.texture = texture;

    this.bind();
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, wrapping);
    this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, wrapping);
    this.gl.texImage2D(
      this.gl.TEXTURE_2D,
      0,
      this.gl.RGBA,
      1,
      1,
      0,
      this.gl.RGBA,
      this.gl.UNSIGNED_BYTE,
      new Uint8Array([255, 255, 255, 255]),
    );
  }

  public bind(unit: number = 0): void {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
  }

  public setImage(image: TexImageSource): void {
    const gl = this.gl;
    this.bind();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }

  public loadUrl(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        this.setImage(image);
        resolve();
      };
      image.onerror = () => reject(new Error(`Failed to load texture: ${url}`));
      image.src = url;
    });
  }

  public static async fromUrl(
    url: string,
    wrapping: TextureWrapping = TextureWrapping.Repeat,
  ): Promise<Texture> {
    const texture = new Texture(wrapping);
    await texture.loadUrl(url);
    return texture;
  }

  public dispose(): void {
    this.gl.deleteTexture(this.texture);
  }
}
