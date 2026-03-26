// js/crane-view.js — SVG crane visualization with animated boom

const SVG_NS = 'http://www.w3.org/2000/svg';

// Pivot points per crane type (x, y in SVG viewBox coordinates)
const PIVOT_POINTS = {
  LTM1100: { x: 220, y: 335, boomLength: 350, groundY: 430 },
  LTM1060: { x: 215, y: 345, boomLength: 300, groundY: 430 },
  GR1000XL: { x: 215, y: 330, boomLength: 330, groundY: 430 },
};

let currentSvgDoc = null;

/**
 * Load and display the crane SVG in the container.
 * @param {HTMLElement} container
 * @param {string} svgFile - path to SVG file (e.g. 'img/ltm1100.svg')
 * @returns {Promise<void>}
 */
export async function loadCraneSvg(container, svgFile) {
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
  } catch (e) {
    container.innerHTML = `<p style="color:#666;text-align:center;padding:40px;">SVG not found: ${svgFile}</p>`;
    currentSvgDoc = null;
  }
}

/**
 * Update the crane view: rotate boom, update hook line and dimension lines.
 * @param {string} craneId - e.g. 'LTM1100'
 * @param {number} workingRadius - meters
 * @param {number} boomLength - meters (selected boom length)
 */
export function updateCraneView(craneId, workingRadius, boomLength) {
  if (!currentSvgDoc) return;

  const pivot = PIVOT_POINTS[craneId];
  if (!pivot) return;

  const boomGroup = currentSvgDoc.querySelector('#boom');
  if (!boomGroup) return;

  // Calculate boom angle from horizontal
  // angle = arccos(radius / boomLength), clamped
  let angle = 0;
  if (boomLength > 0 && workingRadius > 0) {
    const ratio = Math.min(workingRadius / boomLength, 1);
    angle = -(Math.acos(ratio) * 180 / Math.PI);
  }

  boomGroup.setAttribute('transform', `rotate(${angle} ${pivot.x} ${pivot.y})`);

  // Calculate boom tip position after rotation
  const angleRad = angle * Math.PI / 180;
  const svgBoomLen = pivot.boomLength;
  const tipX = pivot.x + svgBoomLen * Math.cos(angleRad);
  const tipY = pivot.y + svgBoomLen * Math.sin(angleRad);

  // Update hook line
  const hookGroup = currentSvgDoc.querySelector('#hook-line');
  if (hookGroup) {
    hookGroup.innerHTML = '';
    // Cable from boom tip to ground
    const cable = document.createElementNS(SVG_NS, 'line');
    cable.setAttribute('x1', tipX);
    cable.setAttribute('y1', tipY + 6);
    cable.setAttribute('x2', tipX);
    cable.setAttribute('y2', pivot.groundY - 10);
    cable.setAttribute('stroke', '#aaa');
    cable.setAttribute('stroke-width', '1.5');
    hookGroup.appendChild(cable);

    // Hook block
    const block = document.createElementNS(SVG_NS, 'rect');
    block.setAttribute('x', tipX - 8);
    block.setAttribute('y', pivot.groundY - 15);
    block.setAttribute('width', '16');
    block.setAttribute('height', '12');
    block.setAttribute('rx', '2');
    block.setAttribute('fill', '#888');
    hookGroup.appendChild(block);

    // Hook curve
    const hook = document.createElementNS(SVG_NS, 'path');
    hook.setAttribute('d', `M${tipX - 4} ${pivot.groundY - 3} Q${tipX} ${pivot.groundY + 5} ${tipX + 4} ${pivot.groundY - 3}`);
    hook.setAttribute('stroke', '#888');
    hook.setAttribute('stroke-width', '2');
    hook.setAttribute('fill', 'none');
    hookGroup.appendChild(hook);
  }

  // Update radius dimension line
  const radiusGroup = currentSvgDoc.querySelector('#radius-line');
  if (radiusGroup) {
    radiusGroup.innerHTML = '';
    if (workingRadius > 0) {
      const y = pivot.groundY + 18;
      // Line
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', pivot.x);
      line.setAttribute('y1', y);
      line.setAttribute('x2', tipX);
      line.setAttribute('y2', y);
      line.setAttribute('stroke', '#fff');
      line.setAttribute('stroke-width', '1');
      line.setAttribute('stroke-dasharray', '4 3');
      radiusGroup.appendChild(line);

      // Arrowheads
      const arrow1 = document.createElementNS(SVG_NS, 'polygon');
      arrow1.setAttribute('points', `${pivot.x},${y} ${pivot.x + 6},${y - 3} ${pivot.x + 6},${y + 3}`);
      arrow1.setAttribute('fill', '#fff');
      radiusGroup.appendChild(arrow1);

      const arrow2 = document.createElementNS(SVG_NS, 'polygon');
      arrow2.setAttribute('points', `${tipX},${y} ${tipX - 6},${y - 3} ${tipX - 6},${y + 3}`);
      arrow2.setAttribute('fill', '#fff');
      radiusGroup.appendChild(arrow2);

      // Label
      const label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('x', (pivot.x + tipX) / 2);
      label.setAttribute('y', y + 14);
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('font-size', '12');
      label.setAttribute('fill', '#fff');
      label.textContent = `${workingRadius} m`;
      radiusGroup.appendChild(label);
    }
  }

  // Update height dimension line
  const heightGroup = currentSvgDoc.querySelector('#height-line');
  if (heightGroup) {
    heightGroup.innerHTML = '';
    if (workingRadius > 0 && boomLength > 0) {
      const hookY = pivot.groundY - 10;
      const x = tipX + 25;

      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', x);
      line.setAttribute('y1', pivot.groundY);
      line.setAttribute('x2', x);
      line.setAttribute('y2', tipY + 6);
      line.setAttribute('stroke', '#fff');
      line.setAttribute('stroke-width', '1');
      line.setAttribute('stroke-dasharray', '4 3');
      heightGroup.appendChild(line);

      // Height label
      const heightM = boomLength > 0 && workingRadius <= boomLength
        ? Math.sqrt(boomLength * boomLength - workingRadius * workingRadius)
        : 0;

      const label = document.createElementNS(SVG_NS, 'text');
      label.setAttribute('x', x + 5);
      label.setAttribute('y', (pivot.groundY + tipY + 6) / 2);
      label.setAttribute('font-size', '11');
      label.setAttribute('fill', '#fff');
      label.textContent = `${heightM.toFixed(1)} m`;
      heightGroup.appendChild(label);
    }
  }
}
