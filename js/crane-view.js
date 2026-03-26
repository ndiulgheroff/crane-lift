// js/crane-view.js — Static crane SVG with dynamic dimension labels
// Loads the correct SVG based on crane type's svgFile field.
// Only the radius and height dimension labels update.

let currentSvgDoc = null;
let currentSvgFile = null;

/**
 * Load the crane SVG into the container.
 * Only reloads if the svgFile changes (different crane type category).
 * @param {HTMLElement} container
 * @param {string} [svgFile='img/crane.svg'] - path to SVG file
 */
export async function loadCraneSvg(container, svgFile) {
  svgFile = svgFile || 'img/crane.svg';
  if (currentSvgFile === svgFile && currentSvgDoc) return;
  container.innerHTML = '';
  try {
    const response = await fetch(svgFile);
    const svgText = await response.text();
    container.innerHTML = svgText;
    currentSvgDoc = container.querySelector('svg');
    if (currentSvgDoc) {
      currentSvgDoc.style.width = '100%';
      currentSvgDoc.style.height = '100%';
    }
    currentSvgFile = svgFile;
  } catch (e) {
    container.innerHTML = '<p style="color:#666;text-align:center;padding:40px;">Crane SVG not found</p>';
    currentSvgDoc = null;
    currentSvgFile = null;
  }
}

/**
 * Update the dimension labels on the crane SVG.
 * @param {string} craneId - crane type id (unused)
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
