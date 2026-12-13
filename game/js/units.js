export const CLASSES = [
  { name:'KEEL', role:'ANCHOR VANGUARD', icon:'⬟', shape:'anchor', hp:24, damage:7, range:4, move:4, ability:'RIPTIDE RAM', description:'Push an enemy 1 tile. Hazard impact adds 4 damage. A marked target takes +3.', },
  { name:'LANTERN', role:'PRISM SURVEYOR', icon:'◇', shape:'lantern', hp:17, damage:6, range:7, move:4, ability:'BEACON MARK', description:'Mark a visible enemy for 2 rounds. Every hit gains +3 damage and +10% accuracy.', },
  { name:'CINDER', role:'COIL DEMOLITIONIST', icon:'ϟ', shape:'cinder', hp:19, damage:8, range:5, move:3, ability:'COIL CASCADE', description:'Blast a cross around a target. 6 damage, +3 to marked targets; shatters cover.', },
  { name:'MENDER', role:'BULWARK ARTIFICER', icon:'▰', shape:'mender', hp:22, damage:5, range:4, move:4, ability:'TIDE SHELTER', description:'Repair 4 HP and grant 5 shield to allies within 3 tiles. Choose any allied tile.', },
];
export function createUnits(map) {
  const allies = CLASSES.map((definition,index) => ({...definition,id:`a${index}`,team:'ally',x:map.allies[index][0],y:map.allies[index][1],maxHp:definition.hp,ap:2,cooldown:0,shield:0,marked:0,overwatch:false,facing:1}));
  const enemies = CLASSES.map((definition,index) => ({...definition,id:`e${index}`,name:['RIVET','GLOAM','FLINT','BASTION'][index],team:'enemy',x:map.enemies[index][0],y:map.enemies[index][1],hp:[15,12,14,18][index]+map.index*2,maxHp:[15,12,14,18][index]+map.index*2,damage:Math.max(3,definition.damage-3),ap:2,cooldown:0,shield:0,marked:0,overwatch:false,facing:-1}));
  return [...allies,...enemies];
}
export function livingUnits(state, team) { return state.units.filter(unit => unit.hp>0 && (!team || unit.team===team)); }
export function selectedUnit(state) { return state.units.find(unit=>unit.id===state.selected); }
export function nextAvailableUnit(state) { return livingUnits(state,'ally').find(unit=>unit.ap>0); }
