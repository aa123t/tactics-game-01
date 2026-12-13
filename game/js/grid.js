import { terrainAt } from './maps.js';
export const BOARD = { left: 138, top: 43, cell: 73, width: 9, height: 7, row: 58 };
export function distance(first, second) { return Math.abs(first.x - second.x) + Math.abs(first.y - second.y); }
export function inside(map, x, y) { return x >= 0 && y >= 0 && x < map.width && y < map.height; }
export function unitAt(state, x, y) { return state.units.find(unit => unit.hp > 0 && unit.x === x && unit.y === y); }
export function neighbors(map, position) {
  return [[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy]) => ({x: position.x + dx, y: position.y + dy})).filter(cell => inside(map,cell.x,cell.y));
}
export function reachableCells(state, unit) {
  const found = new Map([[`${unit.x},${unit.y}`, { x:unit.x, y:unit.y, cost:0, path:[] }]]);
  const queue = [...found.values()];
  for (const cell of queue) {
    if (cell.cost >= unit.move) continue;
    for (const next of neighbors(state.map, cell)) {
      const key = `${next.x},${next.y}`;
      if (found.has(key) || !terrainAt(state.map,next.x,next.y).walk || unitAt(state,next.x,next.y)) continue;
      const entry = {...next,cost:cell.cost+1,path:[...cell.path,next]};
      found.set(key,entry); queue.push(entry);
    }
  }
  found.delete(`${unit.x},${unit.y}`);
  return found;
}
export function lineCells(first, second) {
  const steps = Math.max(Math.abs(second.x-first.x),Math.abs(second.y-first.y));
  const cells = [];
  for (let step=1; step<steps; step++) {
    const cell = {x: Math.round(first.x+(second.x-first.x)*step/steps), y: Math.round(first.y+(second.y-first.y)*step/steps)};
    if (!cells.some(other => other.x===cell.x && other.y===cell.y)) cells.push(cell);
  }
  return cells;
}
export function lineOfSight(state, first, second) { return !lineCells(first,second).some(cell => state.map.tiles[cell.y]?.[cell.x] === '#'); }
export function tileCenter(x,y) { return {x:BOARD.left+x*BOARD.cell+BOARD.cell/2,y:BOARD.top+y*BOARD.row+BOARD.row/2}; }
export function screenToCell(canvas,event) {
  const bounds=canvas.getBoundingClientRect();
  return {x:Math.floor(((event.clientX-bounds.left)*canvas.width/bounds.width-BOARD.left)/BOARD.cell), y:Math.floor(((event.clientY-bounds.top)*canvas.height/bounds.height-BOARD.top)/BOARD.row)};
}
