// Illustrative response traces for the interactive Watchtower case study.
const scenarios = {
  healthy: ['200', 'Healthy', 'The endpoint returned its expected status in 186 ms.', 'M0 59 L45 59 55 48 67 60 103 60 112 54 124 57 160 57 175 32 186 63 198 53 257 53 270 42 281 54 330 54 342 47 356 56 400 56'],
  slow: ['200', 'Degraded', 'The endpoint responded successfully, but took 2.6 seconds.', 'M0 59 L40 59 60 45 80 55 110 39 130 43 150 16 175 36 192 12 213 31 240 18 260 25 280 8 307 30 330 15 351 20 370 12 400 18'],
  down: ['503', 'Unavailable', 'The endpoint returned HTTP 503. The check failed because it expected HTTP 200.', 'M0 58 L43 58 58 50 76 59 125 59 139 39 154 57 194 57 206 12 220 74 400 74']
};
const controls = document.querySelector('#scenarios');
controls.hidden = false;
controls.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const [code, state, outcome, trace] = scenarios[button.dataset.scenario];
  for (const item of controls.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === button));
  document.querySelector('#code').textContent = code;
  document.querySelector('#state').textContent = state;
  document.querySelector('#outcome').textContent = outcome;
  const chartTrace = document.querySelector('#trace');
  chartTrace.setAttribute('d', trace);
  if (!motionPreference.matches && chartTrace.animate) {
    const length = chartTrace.getTotalLength();
    chartTrace.getAnimations().forEach(animation => animation.cancel());
    chartTrace.animate([
      {strokeDasharray: String(length), strokeDashoffset: length},
      {strokeDasharray: String(length), strokeDashoffset: 0}
    ], {duration: 550, easing: 'ease-out'});
  }
  document.querySelector('.console').dataset.mode = button.dataset.scenario;
});
const printButton = document.querySelector('#print');
printButton.hidden = false;
printButton.addEventListener('click', () => window.print());

// Draw the topology illustration once. The canvas scales with its container.
const ctx = document.querySelector('#terrain').getContext('2d');
function project(x, y, height = 0) {
  const ridge = (cx, cy, h, width) => h * Math.exp(-((x-cx)**2 + (y-cy)**2) / width);
  const elevation = ridge(-5,-2,85,24) + ridge(6,-5,85,14) + ridge(2,6,48,15);
  return [380 + (x-y)*15, 222 + (x+y)*7 - elevation - height];
}
function line(points, color, width = 1) {
  ctx.beginPath();
  points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
if (ctx) {
  for (let x=-11; x<=11; x++) {
    for (let y=-11; y<=11; y++) {
      const a=project(x,y), b=project(x+1,y), c=project(x+1,y+1), d=project(x,y+1);
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...d);ctx.closePath();
      ctx.fillStyle='#121e29';ctx.fill();line([a,b,c,d,a],'#375865');line([a,c],'#263e49',0.7);
    }
  }
  const relays=[[-6,-2],[5,-5],[2,6]];
  const tops=relays.map(([x,y])=>project(x,y,60));
  // Each packet follows one of the same projected links as the canvas.
  const overlay = document.querySelector('.relay-overlay');
  tops.forEach(([x, y], index) => {
    const [nextX, nextY] = tops[(index + 1) % tops.length];
    const packet = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    packet.setAttribute('cx', x);
    packet.setAttribute('cy', y);
    packet.setAttribute('r', 3.5);
    packet.style.setProperty('--dx', (nextX - x) + 'px');
    packet.style.setProperty('--dy', (nextY - y) + 'px');
    packet.style.animationDelay = (0.45 + index * 0.8) + 's';
    overlay.append(packet);
  });
  line([...tops,tops[0]],'#95b766',1.6);
  relays.forEach(([x,y],i)=>{
    const [bx,by]=project(x,y),[tx,ty]=tops[i];
    line([[bx-9,by],[tx,ty],[bx+9,by],[bx-9,by]],'#bcf778',2);
    for(let k=1;k<=3;k++) line([[bx-2*k,ty+14*k],[bx+2*k,ty+14*k]],'#bcf778',1.5);
    for(const r of [9,17]){ctx.beginPath();ctx.arc(tx,ty,r,0,Math.PI*2);ctx.strokeStyle='#9edc744f';ctx.stroke();}
    ctx.fillStyle='#c7ff80';ctx.fillRect(tx-3,ty-3,6,6);ctx.font='15px monospace';ctx.fillText('R'+(i+1),tx+20,ty-9);
  });
}

// Briefly highlight the selected networking stage.
const networkLab = document.querySelector('#networking');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
networkLab.addEventListener('toggle', event => {
  if (!event.target.open || motionPreference.matches) return;
  const indicator = event.target.querySelector('small');
  if (indicator && typeof indicator.animate === 'function') {
    indicator.animate([
      {textShadow:'0 0 0 transparent'},
      {textShadow:'0 0 10px #c3fb80'},
      {textShadow:'0 0 0 transparent'}
    ], {duration:600});
  }
}, true);

// Animate each section heading once when it first enters the viewport.
if ('IntersectionObserver' in window) {
  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('heading-in-view');
      entrances.unobserve(entry.target);
    }
  }, {threshold: 0.35});
  document.querySelectorAll('main section h2').forEach(title => entrances.observe(title));
}
