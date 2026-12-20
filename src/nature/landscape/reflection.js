import { landscapeConfig } from './landscapeConfig.js';

/**
 * Render an animated reflection of a graphics buffer.
 */
export function drawReflection(p, buffer) {
    if (!buffer) {
        return;
    }

    const w = p.width;
    const h = p.height;

    const { horizon, lake } = landscapeConfig;

    const {
        opacity,
        verticalScale,
        distortion,
    } = lake.reflection;

    const {
        amplitude,
        frequency,
        speed,
        stripHeight,
    } = distortion;

    const horizonY = h * horizon;
    const lakeHeight = h - horizonY;

    const time = p.millis() / 1000;

    const ctx = p.drawingContext;

    const source = buffer.canvas;

    // Account for the graphics buffer pixel density.
    const densityX = source.width / buffer.width;
    const densityY = source.height / buffer.height;

    ctx.save();

    // Restrict rendering to the lake.
    ctx.beginPath();
    ctx.rect(0, horizonY, w, lakeHeight);
    ctx.clip();

    ctx.globalAlpha = opacity;

    // Limit the reflection to the available source image.
    const reflectionHeight = Math.min(
        lakeHeight,
        horizonY * verticalScale
    );

    for (
        let y = 0;
        y < reflectionHeight;
        y += stripHeight
    ) {
        const height = Math.min(
            stripHeight,
            reflectionHeight - y
        );

        const depth = y / lakeHeight;

        // Increase distortion toward the foreground.
        const strength = Math.pow(depth, 1.5);

        const noiseValue = p.noise(
            depth * frequency,
            time * speed,
            73
        );

        const offset =
            (noiseValue - 0.5) *
            2 *
            w *
            amplitude *
            strength;

        const sourceHeight = height / verticalScale;

        const sourceY =
            horizonY -
            (y + height) / verticalScale;

        ctx.save();

        // Flip the current reflection strip vertically.
        ctx.translate(offset, horizonY + y + height);
        ctx.scale(1, -1);

        ctx.drawImage(
            source,
            0,
            sourceY * densityY,
            w * densityX,
            sourceHeight * densityY,
            0,
            0,
            w,
            height
        );

        ctx.restore();
    }

    ctx.restore();
}
