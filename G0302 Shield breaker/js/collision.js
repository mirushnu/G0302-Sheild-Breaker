export function distanceSquared(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function circlesOverlap(a, b) {
  const radius = a.radius + b.radius;
  return distanceSquared(a.x, a.y, b.x, b.y) <= radius * radius;
}

export function pointInCircle(x, y, circle, extraRadius = 0) {
  const radius = circle.radius + extraRadius;
  return distanceSquared(x, y, circle.x, circle.y) <= radius * radius;
}