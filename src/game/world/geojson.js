// Converts an Overpass Turbo GeoJSON export into game-space roads and building footprints.
export function convertGeoJSON(json) {
  if (!json || !Array.isArray(json.features)) throw new Error('This is not a GeoJSON FeatureCollection')
  const first = (g) => (g.type === 'LineString' ? g.coordinates[0] : g.type === 'Polygon' ? g.coordinates[0][0] : g.type === 'MultiPolygon' ? g.coordinates[0][0][0] : null)
  const pts = json.features.map((f) => f.geometry && first(f.geometry)).filter(Boolean)
  if (!pts.length) throw new Error('No roads or buildings found in this file')
  const lon0 = pts.reduce((s, p) => s + p[0], 0) / pts.length
  const lat0 = pts.reduce((s, p) => s + p[1], 0) / pts.length
  const mLat = 111320, mLon = 111320 * Math.cos((lat0 * Math.PI) / 180)
  const to = ([lon, lat]) => [(lon - lon0) * mLon, -(lat - lat0) * mLat]
  const roads = [], buildings = []
  for (const f of json.features) {
    const g = f.geometry, p = f.properties || {}
    if (!g) continue
    if (g.type === 'LineString' && p.highway) {
      const width = /primary|trunk/.test(p.highway) ? 14 : /secondary|tertiary/.test(p.highway) ? 10 : /foot|path|steps|pedestrian|cycle/.test(p.highway) ? 2.5 : 6
      roads.push({ name: p.name || '', width, pts: g.coordinates.map(to) })
    } else if ((g.type === 'Polygon' || g.type === 'MultiPolygon') && p.building) {
      for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
        const ring = poly[0].map(to)
        if (ring.length < 4) continue
        const height = parseFloat(p.height) || (parseFloat(p['building:levels']) || 2 + (buildings.length % 3)) * 3.4
        buildings.push({ ring, height: Math.min(80, height), name: p.name || '' })
      }
    }
  }
  if (!roads.length && !buildings.length) throw new Error('No features tagged "highway" or "building"')
  const near = (x, z) => Math.hypot(x, z) < 900
  return { roads: roads.filter((r) => r.pts.some(([x, z]) => near(x, z))).slice(0, 1500), buildings: buildings.filter((b) => near(...b.ring[0])).slice(0, 4000) }
}
