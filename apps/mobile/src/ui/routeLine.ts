/** `GET /v1/routes` e Leaflet usano entrambi `[lat, lng]`. Non scambiare. */
export function lineFromGeometry(geometry: [number, number][]): [number, number][] {
  return geometry;
}
