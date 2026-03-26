// js/crane-view.js — Static crane SVG with dynamic dimension labels
// Uses a single crane illustration for all crane types.
// Only the radius and height dimension labels update.

const CRANE_SVG = 'img/crane.svg';
let currentSvgDoc = null;
let svgLoaded = false;

/**
 * Load the crane SVG into the container (once).
 * @param {HTMLElement} container
 */
export async function loadCraneSvg(container) {
  if (svgLoaded && currentSvgDoc) return;
  container.innerHTML = '';
  try {
    const response = await fetch(CRANE_SVG);
    const svgText = await response.text();
    container.innerHTML = svgText;
    currentSvgDoc = container.querySelector('svg');
    if (currentSvgDoc) {
      currentSvgDoc.style.width = '100%';
      currentSvgDoc.style.height = '100%';
    }
    svgLoaded = true;
  } catch (e) {
    container.innerHTML = '<p style="color:#666;text-align:center;padding:40px;">Crane SVG not found</p>';
    currentSvgDoc = null;
  }
}

/**
 * Update the dimension labels on the crane SVG.
 * @param {string} craneId - crane type id (unused — same SVG for all)
 * @param {number} workingRadius - meters
 * @param {number} boomLength - meters
 */
export function updateCraneView(craneId, workingRadius, boomLength) {
  if (!currentSvgDoc) return;

  // Update radius label
  const radiusLabel = currentSvgDoc.querySelector('#dim-radius-label');
  if (radiusLabel) {
    radiusLabel.textContent = workingRadius > 0 ? `${workingRadius} m` : '';
  }

  // Update height label
  const heightLabel = currentSvgDoc.querySelector('#dim-height-label');
  if (heightLabel) {
    if (workingRadius > 0 && boomLength > 0 && workingRadius <= boomLength) {
      const height = Math.sqrt(boomLength * boomLength - workingRadius * workingRadius);
      heightLabel.textContent = `${height.toFixed(1)} m`;
    } else {
      heightLabel.textContent = '';
    }
  }
}
