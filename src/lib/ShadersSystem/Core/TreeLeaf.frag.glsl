#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uLeafAlbedo;

void main() {
  vec4 albedoSample = texture(uLeafAlbedo, vUv);
  if (albedoSample.a < 0.5) discard;
  vec3 albedo = albedoSample.rgb;
  float light = 0.4 + 0.6 * abs(dot(normalize(vNormal), normalize(vec3(0.5, 0.8, 0.4))));
  fragColor = vec4(albedo * light, 1.0);
}
