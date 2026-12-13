import { BOARD, tileCenter, distance, reachableCells } from './grid.js';
import { terrainAt } from './maps.js';
import { livingUnits, selectedUnit } from './units.js';
import { attackPreview } from './combat.js';
import { abilityPreview } from './abilities.js';
const COLORS={ally:'#83dfc4',enemy:'#ef876e',gold:'#f5cb7d',dark:'#10292c'};
export function createRenderer(canvas,state) {
  const context=canvas.getContext('2d');
  function render(now) {
    context.clearRect(0,0,canvas.width,canvas.height);
    drawBackdrop(context,state);
    drawTerrain(context,state);
    drawRanges(context,state);
    drawIntentArrows(context,state);
    for (const unit of livingUnits(state).sort((first,second)=>first.y-second.y)) drawUnit(context,state,unit,now);
    drawEffects(context,state,now);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}
function path(context,points,fill,stroke,width=1) {
  context.beginPath();points.forEach((point,index)=>index?context.lineTo(...point):context.moveTo(...point));context.closePath();
  if (fill) { context.fillStyle=fill;context.fill(); }
  if (stroke) { context.strokeStyle=stroke;context.lineWidth=width;context.stroke(); }
}
function text(context,value,x,y,color='#d7e1cf',size=10,align='left',weight=400) {
  context.font=`${weight} ${size}px "Segoe UI",sans-serif`;context.fillStyle=color;context.textAlign=align;context.fillText(value,x,y);
}
function drawBackdrop(context,state) {
  context.fillStyle='#193638';context.fillRect(0,0,936,496);
  for (let index=0;index<39;index++) {
    const x=(index*197+29)%936,y=(index*97+31)%496;
    context.strokeStyle='#66807112';context.lineWidth=1;context.beginPath();context.moveTo(x,y);context.lineTo(x+25,y+6);context.stroke();
  }
  text(context,'N',52,55,'#c0bc8a',13,'center',700);
  path(context,[[52,65],[44,88],[52,82],[60,88]],'#c0bc8a');
  context.strokeStyle='#668071';context.beginPath();context.arc(52,82,23,0,Math.PI*2);context.stroke();
  text(context,'S E C T O R',27,137,'#77978a',9);
  text(context,`0${state.map.index+1}`,29,171,'#e3c58b',34,'left',300);
  text(context,'BRASSWAKE',22,202,'#79978a',8);
  text(context,'SURVEY DIVISION',22,217,'#79978a',8);
  text(context,'TERRAIN',826,85,'#d7c18d',10,'left',700);
  const keys=state.map.theme==='ridge'?['HIGH GROUND','+15% ACCURACY','+1 TILE RANGE','BRIDGE CHOKES']:state.map.theme==='oil'?['VOLATILE OIL','ENTRY: −3 HP','RAM: +4 DMG','BREAKABLE COVER']:['BRINE POOLS','ENTRY: −3 HP','HALF COVER','ACCURACY −25%'];
  keys.forEach((value,index)=>text(context,value,826,109+index*19,index%2?'#8ca99b':'#d3d6ba',8));
  text(context,'INTEL',826,271,'#e08f77',10,'left',700);
  text(context,'↗ ENEMY INTENT',826,293,'#cd9a80',8);
  text(context,'◇ MARKED',826,311,'#80cbb5',8);
  text(context,'◈ HIGH GROUND',826,329,'#cbbb88',8);
  for (let column=0;column<9;column++) text(context,String(column+1).padStart(2,'0'),BOARD.left+column*BOARD.cell+BOARD.cell/2,26,'#99ad96',9,'center');
  for (let row=0;row<7;row++) text(context,String.fromCharCode(65+row),BOARD.left-18,BOARD.top+row*BOARD.row+33,'#99ad96',9,'center');
  text(context,'THE FLOOD TOOK OUR CITIES. IT DOES NOT GET OUR CREW.',BOARD.left,478,'#809a8b',9);
}
function drawTerrain(context,state) {
  for (let y=0;y<7;y++) for (let x=0;x<9;x++) {
    const left=BOARD.left+x*BOARD.cell,top=BOARD.top+y*BOARD.row,type=state.map.tiles[y][x],terrain=terrainAt(state.map,x,y);
    context.fillStyle=terrain.color;context.fillRect(left+1,top+1,BOARD.cell-2,BOARD.row-2);
    context.fillStyle=(x+y)%2?'#c8cdad07':'#081d2011';context.fillRect(left+1,top+1,BOARD.cell-2,BOARD.row-2);
    context.strokeStyle='#96ad871d';context.lineWidth=1;context.strokeRect(left+.5,top+.5,BOARD.cell,BOARD.row);
    context.strokeStyle='#d0cba015';context.beginPath();context.moveTo(left+8,top+BOARD.row-10);context.lineTo(left+20,top+BOARD.row-11);context.moveTo(left+56,top+8);context.lineTo(left+62,top+10);context.stroke();
    if (type==='~'||type==='o') {
      for (let stripe=0;stripe<3;stripe++) { context.strokeStyle=type==='~'?'#6ba7a46b':'#c19d4b6b';context.beginPath();context.moveTo(left+9,top+14+stripe*13);context.bezierCurveTo(left+23,top+4+stripe*13,left+40,top+24+stripe*13,left+63,top+11+stripe*13);context.stroke(); }
      text(context,type==='~'?'≈ −3':'◆ −3',left+BOARD.cell/2,top+BOARD.row-5,type==='~'?'#9cc8b9':'#d3bd7c',8,'center');
    }
    if (type==='^') {
      path(context,[[left+4,top+12],[left+34,top+3],[left+68,top+11],[left+68,top+45],[left+4,top+45]],'#77755a','#c0b67a70');
      path(context,[[left+4,top+45],[left+68,top+45],[left+68,top+53],[left+4,top+53]],'#4d5444');
      text(context,'▲ +15%',left+37,top+52,'#e2d79b',8,'center');
    }
    if (type==='c') {
      context.fillStyle='#152b2b66';context.fillRect(left+13,top+33,50,15);
      path(context,[[left+12,top+33],[left+20,top+23],[left+61,top+23],[left+61,top+35],[left+53,top+43],[left+12,top+43]],'#b69e70','#d4c08c');
      context.strokeStyle='#6f6550';context.beginPath();context.moveTo(left+22,top+27);context.lineTo(left+52,top+27);context.moveTo(left+32,top+24);context.lineTo(left+32,top+40);context.stroke();
      text(context,'½',left+17,top+15,'#d5c396',10);
    }
    if (type==='#') {
      path(context,[[left+10,top+16],[left+22,top+7],[left+63,top+7],[left+63,top+42],[left+51,top+50],[left+10,top+50]],'#80735c','#b5a077');
      path(context,[[left+51,top+19],[left+63,top+7],[left+63,top+42],[left+51,top+50]],'#4a5144');
      path(context,[[left+10,top+16],[left+22,top+7],[left+63,top+7],[left+51,top+19]],'#aa9870');
      context.strokeStyle='#c7b784';context.strokeRect(left+17,top+23,26,18);text(context,'×',left+30,top+37,'#d2b883',18,'center');
    }
    if (type==='=') {
      for (let plank=0;plank<6;plank++) { context.fillStyle=plank%2?'#b19a69':'#92865c';context.fillRect(left+4+plank*11,top+8,9,42); }
      context.strokeStyle='#e1c388';context.lineWidth=3;context.beginPath();context.moveTo(left+3,top+6);context.lineTo(left+69,top+6);context.moveTo(left+3,top+52);context.lineTo(left+69,top+52);context.stroke();
    }
  }
  for (const cloud of state.map.smoke) {
    const center=tileCenter(cloud.x,cloud.y);context.fillStyle='#b3d4c026';context.beginPath();context.ellipse(center.x,center.y,87,49,0,0,Math.PI*2);context.fill();text(context,'SHELTER SMOKE −20%',center.x,center.y+43,'#a5d4bd',8,'center');
  }
}
function drawRanges(context,state) {
  const selected=selectedUnit(state);
  if (selected && selected.hp>0 && state.phase==='ally' && !state.result) {
    const movement=reachableCells(state,selected);
    for (let y=0;y<7;y++) for (let x=0;x<9;x++) {
      const left=BOARD.left+x*BOARD.cell,top=BOARD.top+y*BOARD.row;
      if (movement.has(`${x},${y}`) && selected.ap>0) {
        context.fillStyle='#69e6c30d';context.fillRect(left+3,top+3,BOARD.cell-6,BOARD.row-6);
        context.strokeStyle=state.mode==='move'?'#84e5c477':'#84e5c436';context.lineWidth=1;context.strokeRect(left+4.5,top+4.5,BOARD.cell-9,BOARD.row-9);
        context.fillStyle='#97e7c787';context.fillRect(left+7,top+BOARD.row-9,3,3);
      }
      if (distance(selected,{x,y})<=selected.range+(terrainAt(state.map,selected.x,selected.y).height?1:0) && state.mode!=='move') {
        context.strokeStyle='#f5cb7d49';context.lineWidth=1;context.setLineDash([3,5]);context.strokeRect(left+8.5,top+8.5,BOARD.cell-17,BOARD.row-17);context.setLineDash([]);
      }
    }
    const center=tileCenter(selected.x,selected.y);context.strokeStyle=COLORS.gold;context.lineWidth=2;context.strokeRect(center.x-33,center.y-26,66,52);
    const hover=state.hover??state.cursor;
    if (hover && movement.has(`${hover.x},${hover.y}`) && state.mode==='move') {
      const route=movement.get(`${hover.x},${hover.y}`).path;
      context.beginPath();context.moveTo(center.x,center.y);route.forEach(cell=>{const next=tileCenter(cell.x,cell.y);context.lineTo(next.x,next.y);});context.strokeStyle='#a9f3d0aa';context.setLineDash([4,6]);context.stroke();context.setLineDash([]);
    }
  }
  const cursor=state.hover??state.cursor;
  if (cursor && cursor.x>=0&&cursor.y>=0&&cursor.x<9&&cursor.y<7) {
    const center=tileCenter(cursor.x,cursor.y);context.strokeStyle='#f5e0a9b0';context.lineWidth=2;context.strokeRect(center.x-34,center.y-27,68,54);
  }
}
function drawIntentArrows(context,state) {
  for (const enemy of livingUnits(state,'enemy')) {
    const intent=state.intents[enemy.id];if (!intent||intent.x===undefined) continue;
    const from=tileCenter(enemy.x,enemy.y),to=tileCenter(intent.x,intent.y);
    const length=Math.hypot(to.x-from.x,to.y-from.y);if (!length) continue;
    const dx=(to.x-from.x)/length,dy=(to.y-from.y)/length,end={x:to.x-dx*30,y:to.y-dy*30};
    context.save();context.globalAlpha=state.activeEnemy===enemy.id?.9:.32;context.strokeStyle=COLORS.enemy;context.lineWidth=1.5;context.setLineDash([5,6]);context.beginPath();context.moveTo(from.x+dx*27,from.y+dy*27);context.lineTo(end.x,end.y);context.stroke();context.setLineDash([]);
    path(context,[[end.x,end.y],[end.x-dx*8-dy*4,end.y-dy*8+dx*4],[end.x-dx*8+dy*4,end.y-dy*8-dx*4]],COLORS.enemy);context.restore();
  }
}
function drawUnit(context,state,unit,now) {
  const center=tileCenter(unit.x,unit.y),color=COLORS[unit.team],selected=state.selected===unit.id;
  context.save();context.translate(center.x,center.y-3);
  context.fillStyle='#051d2399';context.beginPath();context.ellipse(2,19,25,8,0,0,Math.PI*2);context.fill();
  context.strokeStyle=color;context.lineWidth=2;context.lineJoin='round';
  path(context,[[-13,12],[-16,23],[-7,23],[-2,13],[4,13],[8,23],[17,23],[13,9]],'#172e30',color,1.5);
  if (unit.shape==='anchor') {
    path(context,[[-24,-7],[-14,-15],[14,-15],[23,-6],[15,12],[-15,12]],'#365956',color,2);
    path(context,[[-10,-15],[-6,-27],[6,-27],[11,-15],[4,-10],[-4,-10]],'#e0cb97',color,1.5);
    context.fillStyle='#193c3b';context.fillRect(-6,-21,12,4);
    context.strokeStyle='#efd5a0';context.lineWidth=4;context.beginPath();context.moveTo(22,-17);context.lineTo(22,18);context.moveTo(11,8);context.lineTo(15,18);context.lineTo(22,22);context.lineTo(30,17);context.lineTo(33,7);context.stroke();
    context.fillStyle=color;context.fillRect(-20,-7,7,9);
  } else if (unit.shape==='lantern') {
    path(context,[[-17,17],[-10,-8],[-7,-22],[0,-32],[8,-22],[10,-7],[17,17]],'#244947',color,2);
    path(context,[[-7,-18],[0,-25],[7,-18],[0,-10]],'#f1cf8c',color,1);
    context.strokeStyle='#e2c284';context.lineWidth=3;context.beginPath();context.moveTo(21,-24);context.lineTo(21,23);context.stroke();
    path(context,[[21,-33],[28,-23],[21,-13],[14,-23]],'#e6c583',color,1.5);
    context.strokeStyle=color;context.lineWidth=1;context.beginPath();context.moveTo(-8,2);context.lineTo(7,12);context.stroke();
  } else if (unit.shape==='cinder') {
    path(context,[[-20,-6],[-11,-18],[7,-18],[18,-5],[11,14],[-15,13]],'#4f5e4c',color,2);
    path(context,[[-11,-21],[-8,-28],[6,-28],[13,-20],[7,-11],[-7,-12]],'#d0bd8a',color,1.5);
    context.fillStyle='#193638';context.fillRect(-5,-22,14,4);
    for (const barrel of [-7,8]) { context.fillStyle='#253d3b';context.strokeStyle=color;context.lineWidth=2;context.fillRect(9,barrel,24,7);context.strokeRect(9,barrel,24,7);context.fillStyle='#eed18d';context.fillRect(27,barrel+1,7,5); }
    context.strokeStyle='#e6b169';context.beginPath();context.arc(-15,3,6,0,Math.PI*2);context.stroke();
  } else {
    path(context,[[-22,-9],[-12,-18],[12,-18],[21,-6],[13,15],[-16,15]],'#365956',color,2);
    path(context,[[-9,-20],[-6,-29],[7,-29],[11,-20],[5,-12],[-5,-12]],'#decba0',color,1.5);
    path(context,[[2,-10],[28,-14],[30,9],[16,25],[2,12]],'#294a48',color,2);
    path(context,[[14,-5],[20,-6],[21,1],[27,1],[27,7],[21,7],[21,14],[15,14],[15,7],[8,7],[8,1],[14,1]],'#d8c28b');
    context.strokeStyle='#e4cd96';context.lineWidth=4;context.beginPath();context.moveTo(-23,-2);context.lineTo(-23,16);context.stroke();
  }
  if (unit.marked) { text(context,'◇ MARKED',0,-39,'#b1f5cf',9,'center',700); }
  else if (unit.team==='enemy') text(context,state.intents[unit.id]?.type==='move'?'↗ ADVANCE':'↗ FIRE',0,-38,'#f2a087',8,'center',700);
  if (unit.overwatch) text(context,'⌖ WATCH',0,-39,'#a3efce',9,'center',700);
  context.fillStyle='#081c20';context.fillRect(-24,29,48,5);context.fillStyle=color;context.fillRect(-24,29,48*unit.hp/unit.maxHp,5);
  const attacker=selectedUnit(state),targetId=state.target;
  if (unit.team==='enemy'&&attacker&&(targetId===unit.id||(state.hover?.x===unit.x&&state.hover?.y===unit.y))) {
    const preview=state.mode==='ability'?abilityPreview(state,attacker,unit):attackPreview(state,attacker,unit);
    if (preview.valid&&preview.max) { const fraction=Math.min(unit.hp,preview.max)/unit.maxHp;context.fillStyle='#ffe6ab';context.fillRect(-24+48*Math.max(0,unit.hp-preview.max)/unit.maxHp,29,48*fraction,5);context.fillStyle='#ff8564';for(let stripe=0;stripe<48*fraction;stripe+=5)context.fillRect(-24+48*Math.max(0,unit.hp-preview.max)/unit.maxHp+stripe,29,2,5); }
  }
  if (unit.shield) { context.fillStyle='#9ccfe8';context.fillRect(-24,35,Math.min(48,unit.shield*5),2); }
  text(context,unit.name,-24,45,color,8,'left',selected?700:500);text(context,`${unit.hp}`,24,45,'#e8e4c8',8,'right',700);
  if (unit.team==='ally') { for(let point=0;point<2;point++){context.fillStyle=point<unit.ap?'#f5cb7d':'#557268';context.fillRect(-5+point*8,49,5,3);} }
  context.restore();
}
function drawEffects(context,state,now) {
  state.tracers=state.tracers.filter(tracer=>tracer.until>now);
  for (const tracer of state.tracers) {
    const from=tileCenter(tracer.from.x,tracer.from.y),to=tileCenter(tracer.to.x,tracer.to.y);context.strokeStyle=tracer.color;context.lineWidth=3;context.beginPath();context.moveTo(from.x,from.y-8);context.lineTo(to.x,to.y-8);context.stroke();
  }
  state.effects=state.effects.filter(effect=>effect.until>now).slice(-7);
  state.effects.forEach((effect,index)=>{
    const center=tileCenter(effect.x,effect.y),message=effect.text;
    context.font='700 11px "Segoe UI",sans-serif';const width=Math.min(600,context.measureText(message).width+22);
    const left=Math.max(5,Math.min(930-width,center.x-width/2)),top=Math.max(7,center.y-70-(index%3)*24);
    context.fillStyle='#10272bf2';context.fillRect(left,top,width,23);context.strokeStyle=effect.color;context.lineWidth=1;context.strokeRect(left+.5,top+.5,width-1,22);
    text(context,message,left+width/2,top+15,effect.color,11,'center',700);
  });
}
