import { attackPreview, resolveAttack, enterHazard, triggerOverwatch, checkBattleEnd, addLog } from './combat.js';
import { reachableCells, distance } from './grid.js';
import { livingUnits } from './units.js';
import { terrainAt } from './maps.js';
export function planEnemyIntent(state,enemy) {
  const targets=livingUnits(state,'ally');
  const shots=targets.map(target=>({target,preview:attackPreview(state,enemy,target)})).filter(shot=>shot.preview.valid).sort((first,second)=>(second.preview.chance*second.preview.min/Math.max(8,second.target.hp))-(first.preview.chance*first.preview.min/Math.max(8,first.target.hp)));
  if (shots.length) return {type:'attack',target:shots[0].target.id,x:shots[0].target.x,y:shots[0].target.y,label:`FIRE → ${shots[0].target.name}`};
  if (!targets.length) return {type:'hold',label:'HOLD'};
  const nearest=[...targets].sort((first,second)=>distance(enemy,first)-distance(enemy,second))[0];
  const cells=[...reachableCells(state,enemy).values()].sort((first,second)=>scorePosition(state,enemy,second,nearest)-scorePosition(state,enemy,first,nearest));
  const destination=cells[0];
  return destination?{type:'move',x:destination.x,y:destination.y,path:destination.path,label:'ADVANCE → FIRING LANE'}:{type:'hold',label:'HOLD POSITION'};
}
export function scorePosition(state,enemy,cell,target) {
  const terrain=terrainAt(state.map,cell.x,cell.y);
  const preview=attackPreview(state,{...enemy,...cell},target);
  return (preview.valid?25:0)-distance(cell,target)*3+(terrain.cover??0)*.2+(terrain.height?8:0)-(terrain.hazard?30:0);
}
export function refreshEnemyIntents(state) {
  state.intents={};
  for (const enemy of livingUnits(state,'enemy')) state.intents[enemy.id]=planEnemyIntent(state,enemy);
}
export async function runEnemyTurn(state,notify,moveUnit) {
  state.busy=true;state.phase='enemy';state.target=null;state.hover=null;
  addLog(state,'DREDGER PHASE · enemy intentions resolving');notify();
  for (const enemy of livingUnits(state,'enemy')) {
    enemy.ap=2;
    for (let action=0;action<2 && enemy.hp>0 && !state.result;action++) {
      const intent=planEnemyIntent(state,enemy);state.activeEnemy=enemy.id;state.intents[enemy.id]=intent;notify();
      await new Promise(resolve=>setTimeout(resolve,state.fast?80:430));
      if (intent.type==='attack') {
        const target=state.units.find(unit=>unit.id===intent.target);
        resolveAttack(state,enemy,target);
      } else if (intent.type==='move') {
        await moveUnit(enemy,intent.path,true);
      } else enemy.ap=0;
      notify();
      if (checkBattleEnd(state)) break;
    }
    enemy.ap=0;
    if (state.result) break;
  }
  if (!state.result) {
    state.round++;state.phase='ally';
    for (const unit of livingUnits(state)) {
      unit.ap=unit.team==='ally'?2:0;
      unit.cooldown=Math.max(0,unit.cooldown-1);unit.marked=Math.max(0,unit.marked-1);
      if (unit.team==='ally') unit.overwatch=false;
    }
    state.map.smoke=state.map.smoke.map(cloud=>({...cloud,turns:cloud.turns-1})).filter(cloud=>cloud.turns>0);
    refreshEnemyIntents(state);addLog(state,`ROUND ${state.round} · squad action points restored`);
  }
  state.busy=false;state.activeEnemy=null;notify();
}
