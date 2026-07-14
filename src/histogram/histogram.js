export function renderHistogram(ctx, values, bins = 50) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  ctx.clearRect(0, 0, width, height);

  if (!values || values.length === 0) return;

  let min = Infinity;
  let max = -Infinity;

  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }

  const range = max - min || 1;

  const counts = new Array(bins).fill(0);

  for (const v of values) {
    const normalized = (v - min) / range;
    const index = Math.min(bins - 1, Math.floor(normalized * bins));
    counts[index]++;
  }

  const maxCount = Math.max(...counts);
  const barWidth = width / bins;

  ctx.fillStyle = "#4fc3f7";

  for (let i = 0; i < bins; i++) {
    const h = maxCount ? (counts[i] / maxCount) * height : 0;
    ctx.fillRect(i * barWidth, height - h, barWidth - 1, h);
  }

  const padding = 8;
  const lineHeight = 14;

  ctx.font = "12px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  const textMin = `Min: ${min.toFixed(4)}`;
  const textMax = `Max: ${max.toFixed(4)}`;

  const textWidth = Math.max(
    ctx.measureText(textMin).width,
    ctx.measureText(textMax).width
  );

  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(
    padding - 4,
    padding - 2,
    textWidth + 8,
    lineHeight * 2 + 6
  );

  ctx.fillStyle = "#ffffff";
  ctx.fillText(textMin, padding, padding);
  ctx.fillText(textMax, padding, padding + lineHeight);
}