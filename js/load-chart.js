// js/load-chart.js — Canvas rendering for the load chart diagram

/**
 * Render the load chart diagram on a canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {object} opts
 * @param {Array<{radius: number, maxLoad: number}>} opts.entries - load chart data points
 * @param {number} opts.workingRadius - current working radius (m)
 * @param {number} opts.totalLift - total lift weight (kg)
 * @param {number} opts.effectiveCapacity - after reductions (kg)
 * @param {number} opts.windFactor - wind reduction factor
 * @param {number} opts.terrainFactor - terrain reduction factor
 * @param {boolean} opts.isWithinLimits
 * @param {boolean} [opts.printMode=false]
 */
export function renderLoadChart(canvas, opts) {
  const {
    entries,
    workingRadius,
    totalLift,
    effectiveCapacity,
    windFactor,
    terrainFactor,
    isWithinLimits,
    printMode = false,
  } = opts;

  if (!entries || entries.length === 0) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  // Colors
  const bgColor = printMode ? '#ffffff' : '#12121f';
  const gridColor = printMode ? '#ccc' : '#333';
  const textColor = printMode ? '#333' : '#999';
  const curveColor = '#4CAF50';
  const effectiveColor = '#FF9800';
  const safeAreaColor = printMode ? 'rgba(76,175,80,0.10)' : 'rgba(76,175,80,0.15)';

  // Margins
  const margin = { top: 15, right: 15, bottom: 35, left: 55 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;

  // Data ranges
  const maxRadius = entries[entries.length - 1].radius;
  const maxLoad = entries[0].maxLoad;
  const radiusMin = 0;
  const radiusMax = Math.ceil(maxRadius / 5) * 5;
  const loadMin = 0;
  const loadMax = Math.ceil(maxLoad / 10000) * 10000;

  // Coordinate conversion
  function toX(radius) { return margin.left + (radius - radiusMin) / (radiusMax - radiusMin) * plotW; }
  function toY(load) { return margin.top + plotH - (load - loadMin) / (loadMax - loadMin) * plotH; }

  // Clear
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Grid lines — vertical (radius)
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 0.5;
  ctx.font = '10px -apple-system, sans-serif';
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  const radiusStep = radiusMax <= 20 ? 2 : radiusMax <= 40 ? 5 : 10;
  for (let r = 0; r <= radiusMax; r += radiusStep) {
    const x = toX(r);
    ctx.beginPath();
    ctx.moveTo(x, margin.top);
    ctx.lineTo(x, margin.top + plotH);
    ctx.stroke();
    ctx.fillText(`${r}`, x, height - margin.bottom + 14);
  }

  // Grid lines — horizontal (load)
  ctx.textAlign = 'right';
  const loadStep = loadMax <= 30000 ? 5000 : loadMax <= 60000 ? 10000 : 20000;
  for (let l = 0; l <= loadMax; l += loadStep) {
    const y = toY(l);
    ctx.beginPath();
    ctx.moveTo(margin.left, y);
    ctx.lineTo(margin.left + plotW, y);
    ctx.stroke();
    if (l > 0) {
      ctx.fillText(`${(l / 1000).toFixed(0)}t`, margin.left - 5, y + 3);
    }
  }

  // Axis labels
  ctx.textAlign = 'center';
  ctx.fillText('m', margin.left + plotW / 2, height - 3);
  ctx.save();
  ctx.translate(12, margin.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('t', 0, 0);
  ctx.restore();

  // Safe zone fill — area under capacity curve
  ctx.beginPath();
  ctx.moveTo(toX(entries[0].radius), toY(0));
  for (const e of entries) {
    ctx.lineTo(toX(e.radius), toY(e.maxLoad));
  }
  ctx.lineTo(toX(entries[entries.length - 1].radius), toY(0));
  ctx.closePath();
  ctx.fillStyle = safeAreaColor;
  ctx.fill();

  // Capacity curve (solid green)
  ctx.beginPath();
  ctx.moveTo(toX(entries[0].radius), toY(entries[0].maxLoad));
  for (let i = 1; i < entries.length; i++) {
    ctx.lineTo(toX(entries[i].radius), toY(entries[i].maxLoad));
  }
  ctx.strokeStyle = curveColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Effective capacity curve (dashed orange) — only when reductions active
  const reductionFactor = windFactor * terrainFactor;
  if (reductionFactor < 1.0) {
    ctx.beginPath();
    ctx.moveTo(toX(entries[0].radius), toY(entries[0].maxLoad * reductionFactor));
    for (let i = 1; i < entries.length; i++) {
      ctx.lineTo(toX(entries[i].radius), toY(entries[i].maxLoad * reductionFactor));
    }
    ctx.strokeStyle = effectiveColor;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Vertical reference line at working radius
  if (workingRadius > 0 && workingRadius <= radiusMax) {
    const refX = toX(workingRadius);
    ctx.beginPath();
    ctx.moveTo(refX, margin.top);
    ctx.lineTo(refX, margin.top + plotH);
    ctx.strokeStyle = printMode ? '#999' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Planned lift point — triangle
  if (workingRadius > 0 && totalLift > 0) {
    const px = toX(workingRadius);
    const py = toY(totalLift);
    const pointColor = isWithinLimits ? curveColor : '#f44336';
    const size = 7;

    ctx.beginPath();
    ctx.moveTo(px, py - size);
    ctx.lineTo(px - size, py + size);
    ctx.lineTo(px + size, py + size);
    ctx.closePath();
    ctx.fillStyle = pointColor;
    ctx.fill();
    ctx.strokeStyle = printMode ? '#000' : '#fff';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Legend
  const legendY = height - 5;
  const legendStartX = margin.left;
  ctx.font = '9px -apple-system, sans-serif';
  ctx.fillStyle = textColor;

  // Max capacity legend
  ctx.strokeStyle = curveColor;
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(legendStartX, legendY - 3);
  ctx.lineTo(legendStartX + 15, legendY - 3);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillText('Max', legendStartX + 18, legendY);

  // Effective legend (only if reductions active)
  if (reductionFactor < 1.0) {
    ctx.strokeStyle = effectiveColor;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(legendStartX + 50, legendY - 3);
    ctx.lineTo(legendStartX + 65, legendY - 3);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText('Eff.', legendStartX + 68, legendY);
  }

  // Planned lift legend
  const triX = reductionFactor < 1.0 ? legendStartX + 100 : legendStartX + 50;
  ctx.beginPath();
  ctx.moveTo(triX + 4, legendY - 7);
  ctx.lineTo(triX, legendY);
  ctx.lineTo(triX + 8, legendY);
  ctx.closePath();
  ctx.fillStyle = curveColor;
  ctx.fill();
  ctx.fillStyle = textColor;
  ctx.fillText('Lift', triX + 12, legendY);
}
