// Shared read-only formatter for a normalized {x,y,width,height} rect - used
// anywhere a mapped region needs to be shown to the publisher. Deliberately
// percentage-based, never raw pixel/coordinate inputs (mapping stays fully visual).
export function formatRegion(rect) {
  if (!rect) return null;
  return {
    x: `${(rect.x * 100).toFixed(1)}%`,
    y: `${(rect.y * 100).toFixed(1)}%`,
    width: `${(rect.width * 100).toFixed(1)}%`,
    height: `${(rect.height * 100).toFixed(1)}%`,
  };
}
