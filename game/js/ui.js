import { livingUnits, selectedUnit } from './units.js';
import { terrainAt, MAPS } from './maps.js';
import { unitAt } from './grid.js';
import { attackPreview } from './combat.js';
import { abilityPreview } from './abilities.js';
const element=id=>document.getElementById(id);
export function updateUI(state) {
  const selected=selectedUnit(state);
  element('chapter').textContent=`OPERATION ${String(state.map.index+1).padStart(2,'0')} / 04`;
  element('map-title').textContent=state.map.title;element('map-subtitle').textContent=state.map.subtitle;
  element('objective').textContent=state.map.objective;
  element('remaining').textContent=`${livingUnits(state,'enemy').length} HOSTILES REMAINING · ${livingUnits(state,'ally').length} CREW ALIVE`;
  element('round').textContent=`ROUND ${String(state.round).padStart(2,'0')}`;
  element('phase').textContent=state.phase==='enemy'?'DREDGER PHASE / INTENTS RESOLVING':'YOUR SQUAD / PLAN & EXECUTE';
  element('unit-counter').textContent=`${livingUnits(state,'ally').length} OPERATORS`;
  element('turn-order').innerHTML=livingUnits(state).map(unit=>`<div class="turn-chip ${unit.team==='enemy'?'enemy':''} ${unit.team==='ally'&&unit.ap===0?'spent':''} ${state.selected===unit.id||state.activeEnemy===unit.id?'active':''}"><span class="chip-icon">${unit.icon}</span><div class="chip-name">${unit.name}<span class="chip-ap">${unit.team==='ally'?`${unit.ap} AP · ${unit.hp} HP`:state.intents[unit.id]?.type==='move'?'↗ ADVANCE':'⌖ FIRE'}</span></div></div>`).join('');
  if (selected) {
    element('unit-panel').innerHTML=`<div class="unit-name">${selected.name}</div><div class="unit-class">${selected.role}</div><div class="ap-badge">${selected.ap} AP</div><div class="health-track"><div class="health-fill" style="width:${selected.hp/selected.maxHp*100}%"></div></div><div class="unit-stats"><span>${selected.hp} / ${selected.maxHp} HP${selected.shield?` +${selected.shield} SHIELD`:''}</span><span>${selected.damage-1}–${selected.damage+1} DMG</span></div><div class="unit-stats"><span>RANGE ${selected.range}</span><span>MOVE ${selected.move}</span><span>⌖ ${selected.overwatch?'WATCHING':'READY'}</span></div>`;
    element('ability-note').innerHTML=`<b style="color:#f5cb7d">${selected.ability}${selected.cooldown?` · ${selected.cooldown} ROUNDS`:' · 1 AP'}</b><br>${selected.description}`;
  }
  for (const id of ['move','attack','ability','overwatch']) {
    element(id).disabled=state.busy||!!state.result||!selected||selected.hp<=0||selected.ap<=0||(id==='ability'&&selected.cooldown>0);
    element(id).classList.toggle('selected',state.mode===(id==='attack'?'attack':id));
  }
  element('end-turn').disabled=state.busy||!!state.result;
  element('combat-log').innerHTML=state.log.slice(0,6).map(entry=>`<div class="log-entry">${entry}</div>`).join('');
  element('campaign').innerHTML=MAPS.map((map,index)=>`<span class="chapter-pip ${index===state.map.index?'current':index<state.map.index?'complete':''}" title="${map.title}"></span>`).join('');
  updateHover(state);
}
export function updateHover(state) {
  const selected=selectedUnit(state),cell=state.hover??state.cursor;
  const target=cell?unitAt(state,cell.x,cell.y):state.units.find(unit=>unit.id===state.target);
  if (cell) element('terrain-hint').textContent=terrainAt(state.map,cell.x,cell.y).name.toUpperCase();
  const card=element('hover-card');
  if (!selected||!target||target.team==='ally'||state.busy||state.result) { card.classList.remove('visible');return; }
  const preview=state.mode==='ability'?abilityPreview(state,selected,target):attackPreview(state,selected,target);
  card.innerHTML=`<div class="target-title">${target.name} / ${target.hp} HP ${target.marked?'◇ BEACON MARKED':''}</div>${preview.valid?`<strong>${preview.min===preview.max?preview.min:`${preview.min}–${preview.max}`} DMG <span style="color:#83dfc4">· ${preview.chance}%</span></strong><small>${preview.reason}</small><small>${state.target===target.id?'CLICK AGAIN / ENTER TO EXECUTE':'CLICK TO LOCK TARGET'} · 1 AP</small>`:`<strong class="blocked">${preview.reason}</strong><small>Reposition for a clear firing lane.</small>`}`;
  card.classList.add('visible');
}
export function showResult(state,onNext,onRestart) {
  const victory=state.result==='victory';
  const dialog=element('result');if(dialog.open)return;
  element('result-body').innerHTML=`<div class="victory-emblem">${victory?'◈':'◇'}</div><div class="result-kicker">${victory?'OPERATION COMPLETE':'EXPEDITION LOST'}</div><h2>${victory?'SECTOR SECURED':'THE TIDE RETURNS'}</h2><p>${victory?`${state.map.title} is quiet. Your crew holds the line.`:'The crew fell fighting. Rebuild your plan and try another angle.'}</p><div class="result-stats"><div><strong>${String(state.round).padStart(2,'0')}</strong><span>ROUNDS</span></div><div><strong>${livingUnits(state,'ally').length} / 4</strong><span>CREW SURVIVED</span></div><div><strong>${state.stats.damage}</strong><span>DAMAGE DEALT</span></div></div><div class="result-route">${MAPS.map((map,index)=>index<=state.map.index?`<b>0${index+1} ${map.title}</b>`:`0${index+1} ${map.title}`).join(' · ')}</div><button class="next-sector" id="next-sector">${victory?(state.map.index===3?'CAMPAIGN COMPLETE · PLAY AGAIN':'NEXT SECTOR → '+MAPS[state.map.index+1].title):'RETRY OPERATION →'}</button><p>${victory?'A little brass. A little nerve. One more shore.':'Cover, mark, flank. Every action matters.'}</p>`;
  element('next-sector').onclick=()=>{dialog.close();victory?onNext():onRestart();};dialog.showModal();
}
