import { landscapeConfig } from './landscapeConfig.js';

/**
 * Draw the distant shoreline and forest layers.
 */
export function drawShoreline(p, g) {
    drawGround(p, g);

    drawForest(p, g, 'distant', 0);
    drawForest(p, g, 'near', 1);
}

/**
 * Calculate the procedural shoreline elevation.
 */
function getGroundY(p, g, x) {
    const { horizon, shoreline } = landscapeConfig;

    const variation =
        (p.noise(
            x * shoreline.frequency,
            shoreline.seed
        ) - 0.5) *
        shoreline.roughness;

    return g.height * (
        horizon - shoreline.height - variation
    );
}

/**
 * Draw the distant ground silhouette.
 */
function drawGround(p, g) {
    const { horizon, shoreline } = landscapeConfig;

    const w = g.width;
    const h = g.height;
    const horizonY = h * horizon;

    g.push();

    g.noStroke();
    g.fill(...shoreline.groundColor);

    g.beginShape();

    g.vertex(0, horizonY);

    const segments = 200;

    for (let i = 0; i <= segments; i++) {
        const x = i / segments;

        g.vertex(
            x * w,
            getGroundY(p, g, x)
        );
    }

    g.vertex(w, horizonY);

    g.endShape(g.CLOSE);

    g.pop();
}

/**
 * Draw a soft forest layer.
 */
function drawForest(p, g, layerName, layerIndex) {
    const { horizon, shoreline } = landscapeConfig;
    const layer = shoreline.forest[layerName];

    const w = g.width;
    const h = g.height;
    const horizonY = h * horizon;

    const ctx = g.drawingContext;

    g.push();
    g.noStroke();

    ctx.save();

    // Soften distant tree silhouettes.
    ctx.filter = `blur(${layer.blur}px)`;

    for (let i = 0; i < layer.count; i++) {
        const seed = shoreline.seed + layerIndex * 100;

        const positionNoise = p.noise(i * 1.73, seed);
        const heightNoise = p.noise(i * 0.93, seed + 1);
        const widthNoise = p.noise(i * 1.37, seed + 2);
        const shapeNoise = p.noise(i * 2.13, seed + 3);
        const colorNoise = p.noise(i * 1, seed + 4);

        // Create irregular spacing.
        const x = (
            i + positionNoise * 2
        ) / layer.count;

        const treeHeight = h * p.lerp(
            layer.minHeight,
            layer.maxHeight,
            heightNoise
        );

        const treeWidth = treeHeight * p.lerp(
            0.5,
            1.8,
            widthNoise
        );

        const baseY = layerIndex === 0
            ? getGroundY(p, g, x)
            : p.lerp(
                getGroundY(p, g, x),
                horizonY,
                positionNoise
            );

        // Introduce subtle color variations.
        const colorOffset =
            (colorNoise - 0.5) *
            layer.colorVariation * 2;

        const color = layer.color.map(
            value => p.constrain(
                value + colorOffset,
                0,
                255
            )
        );

        g.fill(...color);

        drawTreeSilhouette(
            g,
            x * w,
            baseY,
            treeWidth,
            treeHeight,
            shapeNoise
        );
    }

    ctx.restore();

    g.pop();
}

/**
 * Draw an irregular distant tree silhouette.
 */
function drawTreeSilhouette(g, x, y, w, h, variation) {
    const lean = (variation - 0.5) * w;

    g.beginShape();

    g.vertex(x - w * 0.5, y);

    g.bezierVertex(
        x - w * 0.8, y - h * 0.25,
        x - w * 0.6, y - h * 0.85,
        x + lean, y - h
    );

    g.bezierVertex(
        x + w * 0.3 + lean, y - h * 1.05,
        x + w * 0.8, y - h * 0.45,
        x + w * 0.5, y
    );

    g.endShape(g.CLOSE);
}
