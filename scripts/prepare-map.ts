import { writeFile } from 'node:fs/promises';

type Point = [number, number];
type Feature = { properties: { ST_NM: string }; geometry: { coordinates: Point[][][] } };
function project([lon, lat]: Point): Point { return [(lon - 67) * 16.5, (38.5 - lat) * 19]; }
function simplify(points: Point[], tolerance = 0.65): Point[] {
  if (points.length < 3) return points;
  const a = points[0], b = points[points.length - 1];
  const dx = b[0] - a[0], dy = b[1] - a[1], length = dx*dx + dy*dy;
  function distance(p: Point) {
    const t = length ? Math.max(0, Math.min(1, ((p[0]-a[0])*dx + (p[1]-a[1])*dy) / length)) : 0;
    return Math.hypot(p[0]-a[0]-t*dx, p[1]-a[1]-t*dy);
  }
  let index = 1;
  for (let i = 2; i < points.length - 1; i++) if (distance(points[i]) > distance(points[index])) index = i;
  if (distance(points[index]) <= tolerance) return [a,b];
  return [...simplify(points.slice(0,index+1),tolerance).slice(0,-1), ...simplify(points.slice(index),tolerance)];
}
async function main() {
  const response = await fetch('https://raw.githubusercontent.com/india-in-data/india-states-2019/master/india_states.geojson');
  if (!response.ok) throw new Error('Could not download map data.');
  const data = await response.json() as { features: Feature[] };
  const states = new Map<string,string[]>();
  for (const feature of data.features) {
    const name = feature.properties.ST_NM, paths = states.get(name) || [];
    for (const polygon of feature.geometry.coordinates) for (const ring of polygon) {
      const points = simplify(ring.map(project));
      if (points.length < 4) continue;
      paths.push('M' + points.map(([x,y]) => x.toFixed(1)+','+y.toFixed(1)).join('L') + 'Z');
    }
    states.set(name,paths);
  }
  await writeFile('lib/india-map.json', JSON.stringify([...states].map(([name,paths]) => ({name,path:paths.join('')}))));
}
void main();
