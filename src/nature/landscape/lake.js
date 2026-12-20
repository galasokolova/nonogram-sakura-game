import { landscapeConfig } from './landscapeConfig.js';

/**
 * Draw the lake surface below the horizon.
 */
export function drawLake(p) {
    const w = p.width;
    const h = p.height;

    const { horizon, lake } = landscapeConfig;

    const horizonY = h * horizon;

    const {
        horizonColor,
        foregroundColor,
    } = lake;

    const ctx = p.drawingContext;

    ctx.save();

    // Create a vertical water gradient.
    const gradient = ctx.createLinearGradient(
        0,
        horizonY,
        0,
        h
    );

    gradient.addColorStop(
        0,
        `rgb(${horizonColor.join(',')})`
    );

    gradient.addColorStop(
        1,
        `rgb(${foregroundColor.join(',')})`
    );

    ctx.fillStyle = gradient;

    // Fill the area below the horizon.
    ctx.fillRect(
        0,
        horizonY,
        w,
        h - horizonY
    );

    ctx.restore();
}
