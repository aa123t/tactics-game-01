let context;
let enabled=false;
export function toggleAudio() {
  enabled=!enabled;
  if (enabled) { context ??= new AudioContext(); context.resume(); playSound('select'); }
  return enabled;
}
export function playSound(kind) {
  if (!enabled || !context) return;
  const patterns={select:[430,640,.07,'sine'],move:[180,260,.1,'triangle'],fire:[150,40,.18,'sawtooth'],mark:[480,960,.3,'sine'],blast:[70,25,.45,'sawtooth'],shield:[290,720,.35,'triangle'],victory:[520,1040,.7,'triangle'],miss:[220,120,.16,'triangle']};
  const [start,end,duration,wave]=patterns[kind]??patterns.select;
  const oscillator=context.createOscillator(),gain=context.createGain();
  oscillator.type=wave;oscillator.frequency.setValueAtTime(start,context.currentTime);oscillator.frequency.exponentialRampToValueAtTime(end,context.currentTime+duration);
  gain.gain.setValueAtTime(.08,context.currentTime);gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+duration);
  oscillator.connect(gain);gain.connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+duration);
}
