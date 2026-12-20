import { drawMountains } from './mountains.js';
import { drawReflection } from './reflection.js';
import { drawShoreline } from './shoreline.js';

let distantLandscapeBuffer = null;

/**
 * Generate and cache the distant landscape.
 */
export function generateDistantLandscape(p) {
    if (!distantLandscapeBuffer) {
        distantLandscapeBuffer = p.createGraphics(
            p.width,
            p.height
        );
    } else {
        distantLandscapeBuffer.resizeCanvas(
            p.width,
            p.height
        );
    }

    distantLandscapeBuffer.clear();

    drawMountains(p, distantLandscapeBuffer);
    drawShoreline(p, distantLandscapeBuffer);
}

/**
 * Render the cached distant landscape.
 */
export function drawDistantLandscape(p) {
    if (distantLandscapeBuffer) {
        p.image(distantLandscapeBuffer, 0, 0);
    }
}

/**
 * Render the reflection of the entire distant landscape.
 */
export function drawDistantReflection(p) {
    drawReflection(p, distantLandscapeBuffer);
}

/**
 * Release distant landscape graphics resources.
 */
export function destroyDistantLandscape() {
    if (distantLandscapeBuffer) {
        distantLandscapeBuffer.remove();
        distantLandscapeBuffer = null;
    }
}
