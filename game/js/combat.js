import { terrainAt } from './maps.js';
import { distance, lineOfSight } from './grid.js';
import { livingUnits } from './units.js';
import { playSound } from './audio.js';
export function randomRoll(state) {
  state.seed=(Math.imul(state.seed,1664525)+1013904223)>>>0;
  return state.seed/4294967296;
}
export function addLog(state,text) { state.log.unshift(text);state.log=state.log.slice(0,12); }
export function feedback(state,target,text,color='#f5cb7d') {
  state.effects.push({x:target.x,y:target.y,text,color,until:performance.now()+(state.capture?600000:2600)});
  addLog(state,text);
}
export function attackPreview(state,attacker,target) {
  const source=terrainAt(state.map,attacker.x,attacker.y),ground=terrainAt(state.map,target.x,target.y);
  const range=attacker.range+(source.height?1:0);
  if (distance(attacker,target)>range) return {valid:false,reason:`OUT OF RANGE · ${range} tiles`,min:0,max:0,chance:0};
  if (!lineOfSight(state,attacker,target)) return {valid:false,reason:'BLOCKED · Full barricade',min:0,max:0,chance:0};
  let chance=90,damage=attacker.damage;
  const reasons=[];
  if (source.height && !ground.height) { chance+=15;reasons.push('High Ground +15%'); }
  const flanking=(attacker.x-target.x)*target.facing<=0 && attacker.x!==target.x;
  let cover=ground.cover;
  if (flanking) { cover=0;damage=Math.ceil(damage*1.3);reasons.push('Flank Crit +30%'); }
  if (cover) { chance-=cover;reasons.push(`${cover===25?'Half Cover':'Full Cover'} -${cover}%`); }
  if (target.marked) { damage+=3;chance+=10;reasons.push('Beacon +3 DMG / +10%'); }
  if (state.map.smoke.some(cloud=>distance(cloud,target)<=1 || distance(cloud,attacker)<=1)) { chance-=20;reasons.push('Smoke -20%'); }
  if (!reasons.length) reasons.push('Clear firing lane');
  return {valid:true,min:Math.max(1,damage-1),max:damage+1,chance:Math.max(15,Math.min(100,chance)),reason:reasons.join(' · '),cover,flanking};
}
export function applyDamage(state,target,amount,source) {
  const absorbed=Math.min(target.shield,amount);target.shield-=absorbed;
  const actual=Math.min(target.hp,Math.max(0,amount-absorbed));target.hp-=actual;
  if (source?.team==='ally') state.stats.damage+=actual;
  if (absorbed) feedback(state,target,`SHIELD BLOCK ${absorbed}`,'#75e5cc');
  if (target.hp<=0) { target.ap=0;target.overwatch=false; }
  return actual;
}
export function damageCover(state,x,y) {
  if (!['c','#'].includes(state.map.tiles[y]?.[x])) return false;
  const key=`${x},${y}`;state.map.broken[key]=(state.map.broken[key]??0)+1;
  if (state.map.broken[key]>=2) { state.map.tiles[y][x]='.';feedback(state,{x,y},'COVER SHATTERED','#d8c8a4');return true; }
  return false;
}
export function resolveAttack(state,attacker,target,{reaction=false}={}) {
  const preview=attackPreview(state,attacker,target);
  if (!preview.valid || attacker.hp<=0 || target.hp<=0 || (!reaction && attacker.ap<1)) return false;
  if (!reaction) attacker.ap--;
  attacker.facing=Math.sign(target.x-attacker.x)||attacker.facing;
  state.tracers.push({from:{x:attacker.x,y:attacker.y},to:{x:target.x,y:target.y},color:attacker.team==='ally'?'#f5cb7d':'#ff8068',until:performance.now()+350});
  if (randomRoll(state)*100>=preview.chance) {
    const cause=preview.cover?`${preview.cover===25?'Half Cover':'Full Cover'} -${preview.cover}%`:preview.reason;
    feedback(state,target,`MISS · ${cause}`,'#ccd9d0');playSound('miss');
  } else {
    const damage=preview.min+Math.floor(randomRoll(state)*(preview.max-preview.min+1));
    const actual=applyDamage(state,target,damage,attacker);
    const cause=target.marked?'BEACON COMBO +3':preview.flanking?'FLANK CRIT +30%':preview.reason;
    feedback(state,target,`${reaction?'OVERWATCH · ':''}−${actual} · ${cause}${target.hp<=0?' · DOWN':''}`,attacker.team==='ally'?'#f5cb7d':'#ff8068');
    playSound('fire');
  }
  damageCover(state,target.x,target.y);checkBattleEnd(state);return true;
}
export function enterHazard(state,unit,source,pushed=false) {
  const ground=terrainAt(state.map,unit.x,unit.y);
  if (!ground.hazard) return 0;
  const amount=ground.hazard+(pushed?4:0);const actual=applyDamage(state,unit,amount,source);
  feedback(state,unit,`−${actual} · ${pushed?'RAM + ':''}${ground.name.toUpperCase()}${unit.hp<=0?' · DOWN':''}`,'#ffad6e');
  return actual;
}
export function triggerOverwatch(state,moving) {
  for (const guard of livingUnits(state).filter(unit=>unit.team!==moving.team&&unit.overwatch)) {
    if (moving.hp<=0) break;
    if (attackPreview(state,guard,moving).valid) { guard.overwatch=false;resolveAttack(state,guard,moving,{reaction:true}); }
  }
}
export function checkBattleEnd(state) {
  if (state.result) return state.result;
  if (!livingUnits(state,'enemy').length) { state.result='victory';state.busy=false;playSound('victory'); }
  if (!livingUnits(state,'ally').length) { state.result='defeat';state.busy=false; }
  return state.result;
}
export function enableOverwatch(state,unit) {
  if (!unit || unit.ap<=0) return false;
  unit.ap=0;unit.overwatch=true;feedback(state,unit,'OVERWATCH · REACTION READY','#75e5cc');return true;
}
