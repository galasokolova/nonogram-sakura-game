import init from 'canvaskit-wasm';
import wasm from 'canvaskit-wasm/bin/canvaskit.wasm?url';
export let K;
export async function initialize() {
  K = await init({ locateFile: () => wasm });
}

// Bind CanvasKit's path API to an existing GPU render target. MakeCanvas
// normally allocates a raster surface. Allocation here is synchronous.
function paths(surface, w, h) {
  const factory = K.MakeSurface;
  try {
    // The command stream owns its paths and gradients, never the framebuffer.
    K.MakeSurface = () => ({
      getCanvas: () => surface.getCanvas(),
      dispose() {},
    });
    return K.MakeCanvas(w, h);
  } finally {
    K.MakeSurface = factory;
  }
}

export class Device {
  constructor(element) {
    this.element = element;
    this.handle = K.GetWebGLContext(element, {
      majorVersion: 2,
      alpha: 1,
      antialias: 0,
      stencil: 1,
      preserveDrawingBuffer: 1,
    });
    if (!(this.handle > 0)) throw Error('WebGL 2 unavailable');
    this.gpu = K.MakeWebGLContext(this.handle);
    if (!this.gpu) throw Error('WebGL device initialization failed');
  }
  close() {
    this.gpu.delete();
    K.deleteContext(this.handle);
  }
}

export class Target {
  constructor(device, width, height, screen = false) {
    this.device = device;
    this.screen = screen;
    this.resizeCanvas(width, height);
  }
  resizeCanvas(w, h) {
    this.release();
    this.width = w;
    this.height = h;
    const { element, gpu } = this.device;
    if (this.screen) {
      element.width = w;
      element.height = h;
    }
    const surface = this.screen
      ? K.MakeOnScreenGLSurface(gpu, w, h, K.ColorSpace.SRGB)
      : K.MakeRenderTarget(gpu, w, h);
    if (!surface || !surface.reportBackendTypeIsGPU())
      throw Error('Cannot create WebGL surface');
    this.surface = surface;
    this.sk = surface.getCanvas();
    this.beginCommands();
    this.clear();
  }
  beginCommands() {
    this.api?.dispose();
    this.api = paths(this.surface, this.width, this.height);
    this.drawingContext = this.api.getContext('2d');
    const c = this.drawingContext;
    const draw = c.drawImage.bind(c);
    c.drawImage = (src, ...args) => draw(src.snapshot(), ...args);
  }
  invalidate() {
    this.imageCache?.delete();
    this.imageCache = null;
  }
  snapshot() {
    return (this.imageCache ??= this.surface.makeImageSnapshot());
  }
  clear() {
    this.invalidate();
    this.sk.clear(K.TRANSPARENT);
  }
  release() {
    this.invalidate();
    this.api?.dispose();
    this.api = null;
    this.surface?.dispose();
    this.surface = null;
  }
  remove() {
    this.release();
  }
}

// Event-driven screens only submit a frame when drawing commands arrive.
export function screen(element) {
  const device = new Device(element);
  let target,
    queued = false,
    disposed = false;
  function ensure() {
    if (
      target &&
      (target.width !== element.width || target.height !== element.height)
    ) {
      target.remove();
      target = null;
    }
    if (!target) {
      target = new Target(device, element.width, element.height, true);
    }
    return target.drawingContext;
  }
  function submit() {
    if (!queued) {
      queued = true;
      queueMicrotask(() => {
        queued = false;
        if (!disposed) target?.surface.flush();
      });
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    target?.remove();
    for (const entry of labels.values()) entry.image.delete();
    device.close();
  }
  const observer = new MutationObserver(() => {
    if (!element.isConnected) dispose();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  // Rasterize each distinct label once with browser fonts, then draw via WebGL.
  const labels = new Map();
  const scratch = document.createElement('canvas');
  const pen = scratch.getContext('2d');
  const style = {
    font: '16px Arial, sans-serif',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    fillStyle: '#000',
  };
  function drawLabel(text, x, y) {
    const key = JSON.stringify([text, style.font, style.fillStyle]);
    let label = labels.get(key);
    if (!label) {
      pen.font = style.font;
      const metrics = pen.measureText(text);
      const ascent = Math.ceil(metrics.actualBoundingBoxAscent) + 2;
      const descent = Math.ceil(metrics.actualBoundingBoxDescent) + 2;
      const pad =
        Math.ceil(
          Math.max(
            0,
            metrics.actualBoundingBoxLeft,
            metrics.actualBoundingBoxRight - metrics.width,
          ),
        ) + 2;
      scratch.width = Math.ceil(metrics.width) + pad * 2;
      scratch.height = ascent + descent;
      pen.font = style.font;
      pen.fillStyle = style.fillStyle;
      pen.fillText(text, pad, ascent);
      label = {
        image: K.MakeImageFromCanvasImageSource(scratch),
        width: metrics.width,
        pad,
        ascent,
        height: scratch.height,
      };
      if (labels.size >= 128) {
        const first = labels.keys().next().value;
        labels.get(first).image.delete();
        labels.delete(first);
      }
      labels.set(key, label);
    }
    if (style.textAlign === 'center') x -= label.width / 2;
    y -= style.textBaseline === 'middle' ? label.height / 2 : label.ascent;
    target.sk.drawImage(label.image, Math.round(x - label.pad), Math.round(y));
    submit();
  }
  return new Proxy(
    {},
    {
      get(_, key) {
        if (key === 'dispose') return dispose;
        const c = ensure();
        if (key === 'measureText')
          return (value) => {
            pen.font = style.font;
            return pen.measureText(String(value));
          };
        if (key === 'fillText')
          return (value, x, y) => drawLabel(String(value), x, y);
        if (Object.hasOwn(style, key)) return style[key];
        if (typeof c[key] !== 'function') return c[key];
        return (...args) => {
          submit();
          return c[key](...args);
        };
      },
      set(_, key, value) {
        if (Object.hasOwn(style, key)) {
          style[key] = value;
          if (key !== 'fillStyle') return true;
        }
        ensure()[key] = value;
        return true;
      },
    },
  );
}
