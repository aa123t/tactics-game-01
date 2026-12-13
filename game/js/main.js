import { createMap } from './maps.js';
import { createUnits, livingUnits, selectedUnit, nextAvailableUnit } from './units.js';
import { inside, unitAt, reachableCells, screenToCell } from './grid.js';
import { resolveAttack, enableOverwatch, enterHazard, triggerOverwatch, checkBattleEnd, feedback, addLog } from './combat.js';
import { useAbility } from './abilities.js';
import { refreshEnemyIntents, runEnemyTurn } from './ai.js';
import { createRenderer } from './renderer.js';
import { updateUI, updateHover, showResult } from './ui.js';
import { toggleAudio, playSound } from './audio.js';
const parameters=new URLSearchParams(location.search);
const canvas=document.getElementById('board');
export const state={map:null,units:[],selected:'a0',mode:'attack',phase:'ally',round:1,busy:false,result:null,hover:null,target:null,cursor:{x:2,y:3},effects:[],tracers:[],log:[],intents:{},seed:42,stats:{damage:0},capture:parameters.get('capture')==='1',fast:parameters.get('fast')==='1'};
export function startOperation(index=0) {
  state.map=createMap(index);state.units=createUnits(state.map);state.selected='a0';state.mode='attack';state.phase='ally';state.round=1;state.busy=false;state.result=null;state.effects=[];state.tracers=[];state.log=[];state.target=null;state.hover=null;state.cursor={x:state.units[0].x,y:state.units[0].y};state.stats={damage:0};state.seed=Number(parameters.get('seed')??42)>>>0;
  refreshEnemyIntents(state);addLog(state,state.map.briefing);addLog(state,'Squad deployed · 2 AP per operator · eliminate all hostiles');notify();
}
export function notify() {
  updateUI(state);
  if (state.result) showResult(state,()=>startOperation((state.map.index+1)%4),()=>startOperation(state.map.index));
}
export function selectOperator(id) {
  if (state.busy||state.result) return;
  const unit=state.units.find(unit=>unit.id===id&&unit.hp>0&&unit.team==='ally');if(!unit)return;
  state.selected=id;state.target=null;state.mode='attack';state.cursor={x:unit.x,y:unit.y};playSound('select');notify();
}
export async function moveUnit(unit,path,enemyMove=false) {
  if (!path.length||unit.ap<1) return false;
  unit.ap--;const previousBusy=state.busy;state.busy=true;
  for (const cell of path) {
    if (unit.hp<=0||state.result) break;
    unit.facing=Math.sign(cell.x-unit.x)||unit.facing;unit.x=cell.x;unit.y=cell.y;
    enterHazard(state,unit,unit);triggerOverwatch(state,unit);playSound('move');notify();
    await new Promise(resolve=>setTimeout(resolve,state.fast?20:95));
  }
  state.busy=previousBusy;checkBattleEnd(state);
  if (!enemyMove) { refreshEnemyIntents(state);addLog(state,`${unit.name} repositioned · ${unit.ap} AP remaining`); }
  notify();return true;
}
export async function actOnCell(cell) {
  if (state.busy||state.result||state.phase!=='ally'||!inside(state.map,cell.x,cell.y)) return;
  const unit=selectedUnit(state),target=unitAt(state,cell.x,cell.y);
  if (target?.team==='ally'&&state.mode!=='ability') { selectOperator(target.id);return; }
  if (!unit||unit.hp<=0||unit.ap<1) { addLog(state,'No AP left. Select another operator or end the squad turn.');notify();return; }
  if (state.mode==='move') {
    const entry=reachableCells(state,unit).get(`${cell.x},${cell.y}`);
    if (entry) await moveUnit(unit,entry.path);else { addLog(state,'Unreachable tile · occupied, blocked or outside movement range');notify(); }
  } else if (state.mode==='ability') {
    if (unit.shape==='mender'||state.target===target?.id) {
      if (!useAbility(state,unit,cell)) addLog(state,'Signature unavailable · check range, line of sight and cooldown');
      refreshEnemyIntents(state);notify();
    } else if (target?.team==='enemy') { state.target=target.id;notify(); }
  } else if (target?.team==='enemy') {
    if (state.target!==target.id) { state.target=target.id;notify();return; }
    if (!resolveAttack(state,unit,target)) addLog(state,'Shot unavailable · check firing range and line of sight');
    refreshEnemyIntents(state);notify();
  } else { state.mode='move';notify(); }
}
export async function endSquadTurn() {
  if (state.busy||state.result) return;
  await runEnemyTurn(state,notify,moveUnit);
  const next=nextAvailableUnit(state);if(next)state.selected=next.id;notify();
}
function setMode(mode) { if(state.busy||state.result)return;state.mode=mode;state.target=null;notify();canvas.focus({preventScroll:true}); }
canvas.addEventListener('pointermove',event=>{state.hover=screenToCell(canvas,event);updateHover(state);});
canvas.addEventListener('pointerleave',()=>{state.hover=null;updateHover(state);});
canvas.addEventListener('click',event=>{canvas.focus({preventScroll:true});const cell=screenToCell(canvas,event);state.cursor=cell;actOnCell(cell);});
for (const mode of ['move','attack','ability']) document.getElementById(mode).onclick=()=>setMode(mode);
document.getElementById('overwatch').onclick=()=>{if(!state.busy&&!state.result){enableOverwatch(state,selectedUnit(state));notify();}};
document.getElementById('end-turn').onclick=endSquadTurn;
document.getElementById('sound').onclick=event=>{event.currentTarget.textContent=toggleAudio()?'SOUND ON':'SOUND OFF';};
document.getElementById('help').onclick=()=>document.getElementById('manual').showModal();
document.querySelector('.close-dialog').onclick=()=>document.getElementById('manual').close();
document.addEventListener('keydown',event=>{
  if (document.querySelector('dialog[open]')) return;
  const key=event.key.toLowerCase();
  if (/^[1-4]$/.test(key)) selectOperator(`a${Number(key)-1}`);
  if (key==='m') setMode('move');if(key==='f')setMode('attack');if(key==='q')setMode('ability');
  if (key==='w') document.getElementById('overwatch').click();if(key==='e')endSquadTurn();
  if (key==='r'&&!state.busy) startOperation(state.map.index);
  if (key==='escape') { state.target=null;state.mode='attack';notify(); }
  const delta={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[key];
  if (delta) { event.preventDefault();state.hover=null;state.cursor={x:Math.max(0,Math.min(8,state.cursor.x+delta[0])),y:Math.max(0,Math.min(6,state.cursor.y+delta[1]))};updateHover(state); }
  if (key==='enter' && document.activeElement===canvas) { event.preventDefault();actOnCell(state.cursor); }
});
function fitViewport(){document.getElementById('app').style.transform=`scale(${Math.min(innerWidth/1280,innerHeight/720)})`;}
window.addEventListener('resize',fitViewport);fitViewport();
startOperation(Math.max(0,Math.min(3,(Number(parameters.get('map'))||1)-1)));
createRenderer(canvas,state);
