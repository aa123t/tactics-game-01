import { distance, inside, unitAt, lineOfSight } from './grid.js';
import { terrainAt } from './maps.js';
import { livingUnits } from './units.js';
import { applyDamage, feedback, enterHazard, damageCover, checkBattleEnd } from './combat.js';
import { playSound } from './audio.js';
export function ramDestination(state,unit,target) {
  const dx=Math.sign(target.x-unit.x),dy=dx?0:Math.sign(target.y-unit.y);
  const cell={x:target.x+dx,y:target.y+dy};
  return inside(state.map,cell.x,cell.y)&&terrainAt(state.map,cell.x,cell.y).walk&&!unitAt(state,cell.x,cell.y)?cell:null;
}
export function abilityPreview(state,unit,cell) {
  if (unit.cooldown>0) return {valid:false,reason:`COOLDOWN · ${unit.cooldown} rounds`};
  if (unit.ap<1) return {valid:false,reason:'NO ACTION POINTS'};
  const target=unitAt(state,cell.x,cell.y);
  if (unit.shape==='mender') return {valid:distance(unit,cell)<=3&&target?.team===unit.team,reason:'SHELTER · +4 HP / +5 SHIELD · radius 3',min:0,max:0,chance:100};
  if (distance(unit,cell)>(unit.shape==='anchor'?4:7) || !lineOfSight(state,unit,cell)) return {valid:false,reason:'NO CLEAR SKILL LINE'};
  if (!target || target.team===unit.team) return {valid:false,reason:'CHOOSE AN ENEMY'};
  if (unit.shape==='lantern') return {valid:true,reason:'BEACON MARK · +3 DMG / +10% for squad',min:0,max:0,chance:100};
  const damage=(unit.shape==='anchor'?5:6)+(target.marked?3:0);
  const destination=unit.shape==='anchor'?ramDestination(state,unit,target):null;
  const hazard=destination&&terrainAt(state.map,destination.x,destination.y).hazard?7:0;
  return {valid:true,min:damage+hazard,max:damage+hazard,chance:100,reason:unit.shape==='anchor'?`RAM · ${destination?'Push 1 tile':'Impact'}${hazard?' · Hazard +7':''}${target.marked?' · Beacon +3':''}`:`CASCADE · Cross blast${target.marked?' · Beacon +3':''}`};
}
export function useAbility(state,unit,cell) {
  const preview=abilityPreview(state,unit,cell);
  if (!preview.valid) return false;
  unit.ap--;unit.cooldown=2;
  const target=unitAt(state,cell.x,cell.y);
  if (unit.shape==='lantern') {
    target.marked=2;feedback(state,target,'BEACON MARK · SQUAD DMG +3','#75e5cc');playSound('mark');
  } else if (unit.shape==='mender') {
    for (const ally of livingUnits(state,unit.team).filter(ally=>distance(cell,ally)<=3)) {
      const restored=Math.min(4,ally.maxHp-ally.hp);ally.hp+=restored;ally.shield=Math.max(ally.shield,5);
      feedback(state,ally,`SHELTER · +${restored} HP / +5 SHIELD`,'#75e5cc');
    }
    state.map.smoke.push({x:cell.x,y:cell.y,turns:2});playSound('shield');
  } else if (unit.shape==='anchor') {
    const destination=ramDestination(state,unit,target);
    const marked=target.marked>0,impact=applyDamage(state,target,5+(marked?3:0),unit);
    let hazard=0;
    if (target.hp>0&&destination) { target.x=destination.x;target.y=destination.y;hazard=enterHazard(state,target,unit,true); }
    feedback(state,target,`−${impact+hazard} · RIPTIDE${marked?' + BEACON':''}${hazard?' + BRINE IMPACT':''}${target.hp<=0?' · DOWN':''}`,'#f5cb7d');playSound('blast');
  } else {
    for (const enemy of livingUnits(state).filter(enemy=>enemy.team!==unit.team&&distance(enemy,cell)<=1)) {
      const marked=enemy.marked>0,actual=applyDamage(state,enemy,6+(marked?3:0),unit);
      feedback(state,enemy,`−${actual} · CASCADE${marked?' + BEACON COMBO':''}${enemy.hp<=0?' · DOWN':''}`,'#f5cb7d');
    }
    for (let y=cell.y-1;y<=cell.y+1;y++) for (let x=cell.x-1;x<=cell.x+1;x++) if (distance({x,y},cell)<=1) { damageCover(state,x,y);damageCover(state,x,y); }
    playSound('blast');
  }
  checkBattleEnd(state);return true;
}
