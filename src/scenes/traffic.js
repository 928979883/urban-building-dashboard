// 示范交通沿外围双向车道匀速循环；由道路规格派生路线，不参与经营统计。
// 路线 heading 是规划平面 atan2(dy, dx)；车辆模板车头沿 Three 本地 +Z，
// 坐标映射 [x,y,z]→[x,z,-y] 后，本地 +Z 需旋转 heading+PI/2 才等于速度方向 (dx,0,-dy)。
export function toThreeHeading(heading) {
  return heading + Math.PI / 2;
}

function pxToPlan(site, [x, y]) {
  const { centerPx, scaleMPerPx } = site.mapFit;
  return [(x - centerPx[0]) * scaleMPerPx, (centerPx[1] - y) * scaleMPerPx];
}

function offsetClosedPolyline(points, offset) {
  const n = points.length;
  const norm = ([dx, dy]) => {
    const len = Math.hypot(dx, dy) || 1;
    return [dx / len, dy / len];
  };
  return points.map((curr, i) => {
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    const a = norm([curr[0] - prev[0], curr[1] - prev[1]]);
    const b = norm([next[0] - curr[0], next[1] - curr[1]]);
    let nx = -a[1] - b[1];
    let ny = a[0] + b[0];
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    return [curr[0] + nx * offset, curr[1] + ny * offset];
  });
}

function routeFromPixelRing(site, traffic, direction) {
  const centerline = site.mapGeometry.ringRoutePx.map((p) => pxToPlan(site, p));
  const offset = traffic.laneOffsetM * direction;
  const lane = offsetClosedPolyline(centerline, offset);
  const segments = [];
  for (let i = 0; i < lane.length; i++) {
    const a = lane[i];
    const b = lane[(i + 1) % lane.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    const ux = length ? dx / length : 0;
    const uy = length ? dy / length : 0;
    segments.push({
      length,
      sample: (d) => [a[0] + ux * d, a[1] + uy * d, Math.atan2(dy, dx) + (direction === -1 ? Math.PI : 0)],
    });
  }
  const length = segments.reduce((sum, s) => sum + s.length, 0);
  return {
    length,
    sample(distance) {
      let d = (((distance * direction) % length) + length) % length;
      for (const s of segments) {
        if (d <= s.length) {
          const [x, y, heading] = s.sample(d);
          return { position: [x, y, 0], heading };
        }
        d -= s.length;
      }
    },
  };
}

export function createRoute(site, traffic, direction) {
  if (site.mapGeometry?.ringRoutePx && site.mapFit) return routeFromPixelRing(site, traffic, direction);
  const inset = site.ringInsetM ?? -site.roadWidth / 2;
  const laneShift = (direction === 1 ? 1 : -1) * (traffic.laneOffsetM ?? 0);
  const a = site.parkSize[0] / 2 - inset + laneShift;
  const b = site.parkSize[1] / 2 - inset + laneShift;
  const r = traffic.cornerRadiusM;
  const segments = [];
  const line = (x, y, dx, dy, length) =>
    segments.push({ length, sample: (d) => [x + dx * d, y + dy * d, Math.atan2(dy, dx)] });
  const arc = (x, y, start) =>
    segments.push({
      length: (Math.PI * r) / 2,
      sample: (d) => {
        const t = start + d / r;
        return [x + r * Math.cos(t), y + r * Math.sin(t), t + Math.PI / 2];
      },
    });
  line(-a + r, -b, 1, 0, 2 * (a - r));
  arc(a - r, -b + r, -Math.PI / 2);
  line(a, -b + r, 0, 1, 2 * (b - r));
  arc(a - r, b - r, 0);
  line(a - r, b, -1, 0, 2 * (a - r));
  arc(-a + r, b - r, Math.PI / 2);
  line(-a, b - r, 0, -1, 2 * (b - r));
  arc(-a + r, -b + r, Math.PI);
  const length = segments.reduce((sum, s) => sum + s.length, 0);
  return {
    length,
    sample(distance) {
      let d = (((distance * direction) % length) + length) % length;
      for (const s of segments) {
        if (d <= s.length) {
          const [x, y, heading] = s.sample(d);
          return { position: [x, y, 0], heading: heading + (direction === -1 ? Math.PI : 0) };
        }
        d -= s.length;
      }
    },
  };
}
