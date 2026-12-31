export const MAX_LAT = 85.0511287798066;
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const wrapLongitude = lon => ((lon + 180) % 360 + 360) % 360 - 180;
export const worldSize = (zoom, tileSize = 256) => tileSize * 2 ** zoom;
export function project(lat, lon, zoom, tileSize = 256) {
  const size = worldSize(zoom, tileSize);
  const phi = clamp(lat, -MAX_LAT, MAX_LAT) * Math.PI / 180;
  return {x: (lon + 180) / 360 * size, y: (1 - Math.asinh(Math.tan(phi)) / Math.PI) / 2 * size};
}
export function unproject(x, y, zoom, tileSize = 256) {
  const size = worldSize(zoom, tileSize);
  return {lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * clamp(y, 0, size) / size))) * 180 / Math.PI, lon: wrapLongitude(x / size * 360 - 180)};
}
export function visibleTiles(center, width, height, zoom, tileSize = 256) {
  const {x, y} = project(center.lat, center.lon, zoom, tileSize);
  const left = x - width/2, top = y - height/2, side = 2 ** zoom;
  const firstX = Math.floor(left/tileSize), lastX = Math.ceil((left+width)/tileSize)-1;
  const firstY = Math.max(0, Math.floor(top/tileSize)), lastY = Math.min(side-1, Math.ceil((top+height)/tileSize)-1);
  const tiles=[];
  for(let iy=firstY; iy<=lastY; iy++) for(let ix=firstX; ix<=lastX; ix++) {
    const wrappedX=((ix%side)+side)%side;
    tiles.push({ key:zoom+"/"+ix+"/"+iy, z:zoom, x:wrappedX, y:iy, left:ix*tileSize-left, top:iy*tileSize-top });
  }
  return tiles;
}
