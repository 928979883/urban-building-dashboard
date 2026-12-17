// 校验道路派生路线转弯连续性、首尾循环与反向车道，防止转弯跳跃和迎面重叠。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { createRoute, toThreeHeading } from '../src/scenes/traffic.js';
import { toThree } from '../src/data/state.js';
test('双向路线始终处于外围道路并连续循环', () => {
  const site = { parkSize: [400, 320], roadWidth: 16 },
    traffic = { laneOffsetM: 3.5, cornerRadiusM: 14 };
  for (const direction of [1, -1]) {
    const route = createRoute(site, traffic, direction);
    let last = route.sample(0).position;
    for (let d = 0.5; d < route.length; d += 0.5) {
      const p = route.sample(d).position;
      assert.ok(Math.hypot(p[0] - last[0], p[1] - last[1]) <= 0.501);
      assert.ok(Math.abs(p[0]) > 200 || Math.abs(p[1]) > 160);
      last = p;
    }
    const start = route.sample(0),
      end = route.sample(route.length);
    assert.deepEqual(start, end);
  }
  const outer = createRoute(site, traffic, 1).sample(0),
    inner = createRoute(site, traffic, -1).sample(0);
  assert.equal(Math.abs(outer.position[1] - inner.position[1]), 7);
  assert.ok(Math.abs(Math.cos(outer.heading) + Math.cos(inner.heading)) < 1e-9);
});
test('车辆朝向在 Three 坐标中与路线速度方向一致', () => {
  const site = { parkSize: [400, 320], roadWidth: 16 },
    traffic = { laneOffsetM: 3.5, cornerRadiusM: 14 };
  for (const direction of [1, -1]) {
    const route = createRoute(site, traffic, direction);
    for (const d of [10, 200, 600, 900, 1200, 1400]) {
      const a = route.sample(d),
        b = route.sample(d + 0.05),
        velocity = new THREE.Vector3(...toThree(b.position))
          .sub(new THREE.Vector3(...toThree(a.position)))
          .normalize(),
        forward = new THREE.Vector3(0, 0, 1).applyEuler(
          new THREE.Euler(0, toThreeHeading(a.heading), 0),
        );
      assert.ok(forward.dot(velocity) > 0.999, `方向 ${direction} 距离 ${d} 处车头与速度不一致`);
    }
  }
});
test('候选交通路线落在地图绘制道路走廊内', () => {
  const candidate = JSON.parse(
      fs.readFileSync(new URL('../work/wasion/project.json', import.meta.url), 'utf8'),
    ),
    site = candidate.production.site,
    traffic = candidate.production.traffic,
    mapFit = site.mapFit,
    toPlan = ([x, y]) => [
      (x - mapFit.centerPx[0]) * mapFit.scaleMPerPx,
      (mapFit.centerPx[1] - y) * mapFit.scaleMPerPx,
    ],
    widthOf = (kind) =>
      kind === 'ring'
        ? site.roadWidth
        : site[`${kind}RoadWidthM`] ?? site.localRoadWidthM;
  const corridors = [];
  for (const road of site.mapGeometry.roadsPx) {
    const pts = [...road.points];
    if (road.kind === 'ring') pts.push(road.points[0]);
    for (let i = 0; i < pts.length - 1; i++)
      corridors.push({ a: toPlan(pts[i]), b: toPlan(pts[i + 1]), half: widthOf(road.kind) / 2 });
  }
  const distanceToSegment = ([x, y], [ax, ay], [bx, by]) => {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
  };
  for (const direction of [1, -1]) {
    const route = createRoute(site, traffic, direction);
    for (let d = 0; d < route.length; d += 1) {
      const [x, y] = route.sample(d).position;
      const ok = corridors.some((c) => distanceToSegment([x, y], c.a, c.b) <= c.half + 1e-6);
      assert.ok(ok, `方向 ${direction} 距离 ${d} 处路线离开地图绘制道路`);
    }
  }
});
