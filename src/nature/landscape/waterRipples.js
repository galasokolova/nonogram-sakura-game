import { landscapeConfig } from './landscapeConfig.js';

let ripples = [];

/**
 * Represent an individual animated water ripple.
 */
class WaterRipple {
    constructor(p, index) {
        this.x = p.random(0, 1);
        this.depth = p.random(0, 1);
        this.phase = p.random(0, Math.PI * 2);
        this.size = p.random(0, 1);
        this.isLight = index % 3 !== 0;
    }

    /**
     * Render the ripple using perspective and time.
     */
    draw(p, time) {
        const { horizon, lake } = landscapeConfig;

        const {
            minWidth,
            maxWidth,
            minThickness,
            maxThickness,
            speed,
            opacity,
            lightColor,
            shadowColor,
        } = lake.ripples;

        const w = p.width;
        const h = p.height;

        const horizonY = h * horizon;
        const lakeHeight = h - horizonY;

        // Increase ripple size toward the foreground.
        const perspective = Math.pow(this.depth, 1.5);

        const movement = Math.sin(
            time * speed + this.phase
        );

        const x =
            this.x * w +
            movement * w * 0.035 * perspective;

        const y =
            horizonY +
            this.depth * lakeHeight +
            Math.sin(time * speed + this.phase + 1.5) *
            lakeHeight * 0.012 * perspective;

        const width =
            w *
            p.lerp(minWidth, maxWidth, perspective) *
            (0.5 + this.size) *
            (1 + movement * 0.2);

        const thickness = p.lerp(
            minThickness,
            maxThickness,
            perspective
        );

        const alpha =
            opacity *
            (0.2 + perspective * 0.8) *
            (0.6 + movement * 0.4);

        const color = this.isLight
            ? lightColor
            : shadowColor;

        const ctx = p.drawingContext;

        // Create a soft elliptical ripple.
        ctx.save();

        ctx.translate(x, y);
        ctx.scale(width / 2, thickness);

        const gradient = ctx.createRadialGradient(
            0, 0, 0,
            0, 0, 1
        );

        gradient.addColorStop(
            0,
            `rgba(${color.join(',')}, ${alpha})`
        );

        gradient.addColorStop(
            0.35,
            `rgba(${color.join(',')}, ${alpha * 0.75})`
        );

        gradient.addColorStop(
            0.7,
            `rgba(${color.join(',')}, ${alpha * 0.2})`
        );

        gradient.addColorStop(
            1,
            `rgba(${color.join(',')}, 0)`
        );

        ctx.fillStyle = gradient;

        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

/**
 * Generate the water ripple collection.
 */
export function initWaterRipples(p) {
    const { count, seed } = landscapeConfig.lake.ripples;

    p.randomSeed(seed);

    ripples = Array.from(
        { length: count },
        (_, index) => new WaterRipple(p, index)
    );
}

/**
 * Render all animated water ripples.
 */
export function drawWaterRipples(p) {
    const horizonY =
        p.height * landscapeConfig.horizon;

    const time = p.millis() / 1000;

    const ctx = p.drawingContext;

    ctx.save();

    // Restrict ripples to the lake surface.
    ctx.beginPath();

    ctx.rect(
        0,
        horizonY,
        p.width,
        p.height - horizonY
    );

    ctx.clip();

    for (const ripple of ripples) {
        ripple.draw(p, time);
    }

    ctx.restore();
}

/**
 * Clear the water ripple collection.
 */
export function destroyWaterRipples() {
    ripples = [];
}
