import { Target, Device, K } from './device.js';
import p5 from 'p5';

let current;
export function texture(w, h) {
  return new Layer(current, w, h);
}
function rgba([r, g = r, b = r, a = 255]) {
  return 'rgba(' + [r, g, b, a / 255].join(',') + ')';
}

class Layer extends Target {
  constructor(...args) {
    super(...args);
    this.canvas = this;
    this.stack = [];
    this.ROUND = 'round';
    this.TWO_PI = Math.PI * 2;
    this.device.layers.add(this);
  }
  remove() {
    super.remove();
    this.device.layers.delete(this);
  }
  createGraphics(w, h) {
    const layer = texture(w, h);
    layer.noise = this.noise;
    return layer;
  }
  pixelDensity() {
    return 1;
  }
  imageMode() {}
  ellipseMode() {}
  loadPixels() {
    this.pixels = new Uint8ClampedArray(this.width * this.height * 4);
  }
  updatePixels() {
    this.drawingContext.putImageData(
      new ImageData(this.pixels, this.width, this.height),
      0,
      0,
    );
    this.pixels = null;
  }
  push() {
    this.stack.push([this.skipStroke, this.skipFill]);
    this.drawingContext.save();
  }
  pop() {
    [this.skipStroke, this.skipFill] = this.stack.pop();
    this.drawingContext.restore();
  }
  translate(x, y) {
    this.drawingContext.translate(x, y);
  }
  rotate(a) {
    this.drawingContext.rotate(a);
  }
  fill(...args) {
    this.skipFill = false;
    this.drawingContext.fillStyle = rgba(args);
  }
  stroke(...args) {
    this.skipStroke = false;
    this.drawingContext.strokeStyle = rgba(args);
  }
  strokeWeight(w) {
    this.drawingContext.lineWidth = w;
  }
  strokeCap(v) {
    this.drawingContext.lineCap = v;
  }
  strokeJoin(v) {
    this.drawingContext.lineJoin = v;
  }
  noStroke() {
    this.skipStroke = true;
  }
  noFill() {
    this.skipFill = true;
  }
  beginShape() {
    this.drawingContext.beginPath();
    this.start = true;
  }
  vertex(x, y) {
    if (this.start) this.drawingContext.moveTo(x, y);
    else this.drawingContext.lineTo(x, y);
    this.start = false;
  }
  bezierVertex(...a) {
    this.drawingContext.bezierCurveTo(...a);
  }
  endShape() {
    const c = this.drawingContext;
    c.closePath();
    if (!this.skipFill) c.fill();
    if (!this.skipStroke) c.stroke();
  }
  ellipse(x, y, w, h = w) {
    this.beginShape();
    this.drawingContext.ellipse(
      x,
      y,
      Math.abs(w / 2),
      Math.abs(h / 2),
      0,
      0,
      Math.PI * 2,
    );
    this.endShape();
  }
  rect(...args) {
    if (!this.skipFill) this.drawingContext.fillRect(...args);
    if (!this.skipStroke) this.drawingContext.strokeRect(...args);
  }
  line(x, y, u, v) {
    const c = this.drawingContext;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  }
  oval(x, y, angle, w, h, [r, g, b, a = 255]) {
    const brush = this.device.oval;
    brush.setColor(K.Color(r, g, b, a / 255));
    this.sk.save();
    this.sk.translate(x, y);
    this.sk.rotate((angle * 180) / Math.PI, 0, 0);
    this.sk.drawOval(K.XYWHRect(-w / 2, -h / 2, w, h), brush);
    this.sk.restore();
  }
  image(layer, x, y) {
    this.drawingContext.drawImage(layer, x, y);
  }
  // A single GPU color matrix per layer, including during transitions.
  light(brightness, saturation) {
    const m = [];
    for (let row = 0; row < 3; row++) {
      for (const [col, weight] of [0.2126, 0.7152, 0.0722].entries())
        m.push(
          brightness *
            (weight * (1 - saturation) + (row === col ? saturation : 0)),
        );
      m.push(0, 0);
    }
    const filter = K.ColorFilter.MakeMatrix([...m, 0, 0, 0, 1, 0]);
    this.paint.setColorFilter(filter);
    filter.delete();
  }
  lit(layer) {
    this.sk.drawImage(layer.snapshot(), 0, 0, this.paint);
  }
  millis() {
    return performance.now() - this.origin;
  }
  get windowWidth() {
    return window.innerWidth;
  }
  get windowHeight() {
    return window.innerHeight;
  }
}

export function startScene(container, setup) {
  const el = document.createElement('canvas');
  container.append(el);
  current = new Device(el);
  current.layers = new Set();
  current.oval = new K.Paint();
  current.oval.setAntiAlias(true);
  const p = new Layer(current, innerWidth, innerHeight, true);
  // Only use p5's numeric utilities. No p5 renderer or animation loop.
  const math = Object.create(p5.prototype);
  for (const key of [
    'lerp',
    'map',
    'random',
    'randomSeed',
    'noise',
    'noiseSeed',
    'constrain',
  ])
    p[key] = math[key].bind(math);
  p.paint = new K.Paint();
  p.origin = performance.now();
  p.frameCount = 0;
  setup(p);
  p.setup();
  let last = performance.now(),
    id;
  const frame = (t) => {
    p.deltaTime = Math.max(0, t - last);
    last = t;
    p.frameCount++;
    // Dispose the previous frame's transient gradients while retaining the GL surface.
    p.beginCommands();
    p.clear();
    p.draw();
    p.surface.flush();
    id = requestAnimationFrame(frame);
  };
  id = requestAnimationFrame(frame);
  window.addEventListener('resize', p.windowResized);
  return {
    remove() {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', p.windowResized);
      p.paint.delete();
      for (const layer of current.layers) layer.remove();
      current.oval.delete();
      current.close();
      el.remove();
    },
  };
}
