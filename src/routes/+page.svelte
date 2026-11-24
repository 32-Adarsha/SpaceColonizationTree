<script lang="ts">
  import { onMount } from "svelte";
  import { Renderer } from "$lib/webgl/Renderer";

  let canvas: HTMLCanvasElement;

  onMount(() => {
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const renderer = Renderer.getInstance(canvas);
      renderer.setViewport(0, 0, canvas.width, canvas.height);
      renderer.clear(0, 0, 0, 1);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  });
</script>

<canvas bind:this={canvas}></canvas>

<style>
  :global(body) {
    margin: 0;
    overflow: hidden;
    background: #000;
  }

  canvas {
    display: block;
    width: 100vw;
    height: 100vh;
  }
</style>
