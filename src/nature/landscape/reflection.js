import { landscapeConfig } from './landscapeConfig.js';
import { K } from '../../gpu/device.js';

let effect;
// One SkSL pass on the WebGL framebuffer per reflection.
const source = `
uniform shader scene;
uniform float waterline, depth, width, vertical, amplitude, frequency, phase, opacity;
half4 main(float2 p) {
 float y=p.y-waterline;
 float d=clamp(y/depth,0.,1.);
 float t=d*frequency;
 float wave=0.56*sin(3.1*t+phase)+0.29*sin(7.7*t-phase*1.6)+0.15*sin(18.9*t+phase*2.);
 float dx=amplitude*width*d*sqrt(d)*wave;
 return scene.eval(float2(p.x+dx,waterline-y/vertical))*opacity;
}`;

export function drawReflection(
  p,
  buffer,
  settings = landscapeConfig.lake.reflection,
) {
  if (!buffer) return;
  effect ??= K.RuntimeEffect.Make(source, (msg) => {
    throw Error(msg);
  });
  const {
    opacity,
    verticalScale,
    distortion: { amplitude, frequency, speed },
  } = settings;
  const y = p.height * landscapeConfig.horizon;
  const image = buffer
    .snapshot()
    .makeShaderOptions(
      K.TileMode.Clamp,
      K.TileMode.Clamp,
      K.FilterMode.Linear,
      K.MipmapMode.None,
    );
  const shader = effect.makeShaderWithChildren(
    [
      y,
      p.height - y,
      p.width,
      verticalScale,
      amplitude,
      frequency,
      p.millis() * 0.001 * speed,
      opacity,
    ],
    [image],
  );
  const paint =
    settings === landscapeConfig.lake.reflection ? p.paint : new K.Paint();
  paint.setShader(shader);
  p.sk.drawRect(
    K.XYWHRect(0, y, p.width, Math.min(p.height - y, y * verticalScale)),
    paint,
  );
  paint.setShader(null);
  if (paint !== p.paint) paint.delete();
  shader.delete();
  image.delete();
}
