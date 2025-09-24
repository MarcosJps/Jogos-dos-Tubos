// Config
const JARS = 8;       // número de potes na tela
const CAPACITY = 4;   // quantas bolinhas por pote
const COLORS = [
  '#ef4444', // vermelho
  '#f97316', // laranja
  '#f59e0b', // amarelo
  '#10b981', // verde
  '#3b82f6', // azul
  '#8b5cf6', // roxo
  '#ec4899', // rosa
  '#14b8a6'  // teal
];

// Estado do jogo
let jars = [];
let selected = null; // {jarIndex, color}
let moves = 0;
let history = [];

const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const undoBtn = document.getElementById('undo');
const shuffleBtn = document.getElementById('shuffle');
const newBtn = document.getElementById('new');

// Inicializador
function newGame(){
  moves = 0; history = []; selected = null; updateMoves();
  const numColors = Math.min(COLORS.length, JARS - 2);
  const colorList = [];
  for(let i=0;i<numColors;i++){
    for(let k=0;k<CAPACITY;k++) colorList.push(COLORS[i]);
  }
  while(colorList.length < (JARS * CAPACITY - 2*CAPACITY)){
    colorList.push(COLORS[Math.floor(Math.random()*COLORS.length)]);
  }
  shuffleArray(colorList);

  jars = Array.from({length:JARS}, ()=>[]);
  let idx = 0;
  for(let j=0;j<JARS;j++){
    for(let s=0;s<CAPACITY;s++){
      if(idx < colorList.length){
        jars[j].push(colorList[idx++]);
      }
    }
  }
  jars[JARS-1] = [];
  jars[JARS-2] = [];
  render();
}

function shuffleGame(){
  const all = jars.flat();
  shuffleArray(all);
  jars = Array.from({length:JARS}, ()=>[]);
  let idx=0;
  for(let j=0;j<JARS;j++){
    for(let s=0;s<CAPACITY;s++){
      if(idx < all.length){ jars[j].push(all[idx++]); }
    }
  }
  jars[JARS-1]=[]; jars[JARS-2]=[];
  selected=null; history=[]; moves=0; updateMoves(); render();
}

function shuffleArray(a){
  for(let i=a.length-1;i>0;i--){
    const r=Math.floor(Math.random()*(i+1));
    [a[i],a[r]]=[a[r],a[i]];
  }
}

function render(){
  board.innerHTML='';
  jars.forEach((jar,i)=>{
    const jarEl = document.createElement('div'); jarEl.className='jar';
    if(jar.length===0) jarEl.classList.add('empty');
    if(selected && selected.jarIndex===i) jarEl.classList.add('selected');

    const tube = document.createElement('div'); tube.className='tube';
    for(let s=0;s<CAPACITY;s++){
      const slot = document.createElement('div'); slot.className='slot';
      const color = jar[s];
      if(color){
        const ball = document.createElement('div'); ball.className='ball';
        ball.style.background = color;
        slot.appendChild(ball);
      }
      tube.appendChild(slot);
    }

    jarEl.appendChild(tube);
    jarEl.addEventListener('click', ()=> onJarClick(i, jarEl));
    board.appendChild(jarEl);
  });
}

function onJarClick(i, jarEl){
  const jar = jars[i];
  if(!selected){
    if(jar.length===0){ flash(jarEl); return; }
    const color = jar[jar.length-1];
    selected = {jarIndex:i, color};
    jarEl.classList.add('selected');
  } else {
    if(selected.jarIndex === i){
      selected = null; render(); return;
    }
    const from = selected.jarIndex;
    const to = i;
    const fromJar = jars[from];
    const toJar = jars[to];
    const movingColor = selected.color;
    if(toJar.length >= CAPACITY){ flash(jarEl); return; }
    if(toJar.length===0 || toJar[toJar.length-1] === movingColor){
      history.push(JSON.stringify(jars));
      const ball = fromJar.pop();
      toJar.push(ball);
      moves++; updateMoves(); selected=null; render();
      checkWin();
    } else {
      flash(jarEl);
    }
  }
}

function flash(el){
  el.animate([{transform:'translateY(0)'},{transform:'translateY(-6px)'},{transform:'translateY(0)'}],{duration:220});
}

function updateMoves(){ movesEl.textContent = `Jogadas: ${moves}`; }

undoBtn.addEventListener('click', ()=>{
  if(history.length===0) return;
  const last = history.pop();
  jars = JSON.parse(last);
  moves = Math.max(0,moves-1);
  selected=null; updateMoves(); render();
});

shuffleBtn.addEventListener('click', ()=>{
  shuffleGame();
});

newBtn.addEventListener('click', ()=>{
  newGame();
});

function checkWin(){
  const ok = jars.every(j=> j.length===0 || (j.length===CAPACITY && j.every(c=>c===j[0])));
  if(ok){
    setTimeout(()=>{
      alert(`Você venceu em ${moves} jogadas! Parabéns 🎉`);
    },80);
  }
}

newGame();
