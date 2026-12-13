import './style.css';

const $ = (id) => document.getElementById(id);
const START_SECONDS = 45 * 60;
const BONUS_MS = 5000;
const CORRECT_DELAY_MS = 300;

// Each level expands the question pool as the player answers correctly.
const LEVELS = [
  { name: 'LEVEL 1 · FOUNDATIONS', threshold: 0, angles: [0, 30, 45, 60, 90], functions: ['sin', 'cos'] },
  { name: 'LEVEL 2 · INTERMEDIATE', threshold: 5, angles: [0, 30, 45, 60, 90, 120, 135, 150, 180], functions: ['sin', 'cos', 'tan'] },
  { name: 'LEVEL 3 · ADVANCED', threshold: 12, angles: [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330], functions: ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'] },
  { name: 'LEVEL 4 · EXPERT', threshold: 20, angles: null, functions: ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'] }
];

// Exact special-angle values; all question displays and inputs use radians.
const BASE = {
  0: ['0','1','0'], 30:['1/2','√3/2','√3/3'], 45:['√2/2','√2/2','1'],
  60:['√3/2','1/2','√3'], 90:['1','0','undefined'],
  120:['√3/2','−1/2','−√3'], 135:['√2/2','−√2/2','−1'],
  150:['1/2','−√3/2','−√3/3'], 180:['0','−1','0'],
  210:['−1/2','−√3/2','√3/3'], 225:['−√2/2','−√2/2','1'],
  240:['−√3/2','−1/2','√3'], 270:['−1','0','undefined'],
  300:['−√3/2','1/2','−√3'], 315:['−√2/2','√2/2','−1'],
  330:['−1/2','√3/2','−√3/3']
};
const EXPERT_ANGLES = [0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360,
 -30,-45,-60,-90,-120,-135,-150,-180,-210,-225,-240,-270,-300,-315,-330,
 390,405,420,450,480,495,510,540,570,585,600,630,660,675,690,720];
const VALUE_POOL = ['0','1','−1','1/2','−1/2','√2/2','−√2/2','√3/2','−√3/2',
 '√3','−√3','√3/3','−√3/3','2','−2','√2','−√2','2√3/3','−2√3/3','undefined'];

function mod(n,m){return ((n%m)+m)%m;}
function gcd(a,b){return b?gcd(b,a%b):Math.abs(a);}
function radiansLabel(deg){
 if(deg===0)return '0';
 const g=gcd(Math.abs(deg),180),n=deg/g,d=180/g;
 const numerator=Math.abs(n)===1?'π':`${Math.abs(n)}π`;
 return (n<0?'−':'')+(d===1?numerator:`${numerator}/${d}`);
}
function reciprocal(value){
 const map={'0':'undefined','1':'1','−1':'−1','1/2':'2','−1/2':'−2',
 '√2/2':'√2','−√2/2':'−√2','√3/2':'2√3/3','−√3/2':'−2√3/3',
 '√3':'√3/3','−√3':'−√3/3','√3/3':'√3','−√3/3':'−√3',
 'undefined':'0'};
 return map[value]??'undefined';
}
function exactValue(fn,degrees){
 const [sin,cos,tan]=BASE[mod(degrees,360)];
 if(fn==='sin')return sin;if(fn==='cos')return cos;if(fn==='tan')return tan;
 if(fn==='csc')return reciprocal(sin);if(fn==='sec')return reciprocal(cos);
 if(fn==='cot')return reciprocal(tan);return 'undefined';
}
function shuffle(items){
 const copy=[...items];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
 return copy;
}
function currentLevel(){
 for(let i=LEVELS.length-1;i>=0;i--)if(state.correctAnswers>=LEVELS[i].threshold)return i;
 return 0;
}
function makeQuestion(){
 const level=LEVELS[currentLevel()];
 const angles=level.angles??EXPERT_ANGLES;
 const degrees=angles[Math.floor(Math.random()*angles.length)];
 const fn=level.functions[Math.floor(Math.random()*level.functions.length)];
 const answer=exactValue(fn,degrees);
 return {prompt:`${fn}(${radiansLabel(degrees)})`,answer,options:shuffle([answer,...shuffle(VALUE_POOL.filter(v=>v!==answer)).slice(0,3)])};
}
const state={active:false,deadline:0,remainingMs:START_SECONDS*1000,score:0,streak:0,bestStreak:0,
 questionNumber:0,correctAnswers:0,currentQuestion:null,locked:false,usedQuestions:new Set(),tickId:null,nextId:null};

function formatTime(ms){
 const totalSeconds=Math.ceil(Math.max(0,ms)/1000);
 const minutes=Math.floor(totalSeconds/60);
 const seconds=totalSeconds%60;
 return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
}
function renderTimer(){
 const ms=state.active?Math.max(0,state.deadline-Date.now()):state.remainingMs;
 const seconds=Math.ceil(ms/1000);
 $('time').textContent=formatTime(ms);$('timer-label').textContent=`${formatTime(ms)} / 45:00`;
 $('timer-bar').style.width=`${Math.min(100,ms/(START_SECONDS*1000)*100)}%`;
 $('timer-bar').classList.toggle('danger',seconds<=60);
 $('time').classList.toggle('danger-text',seconds<=60);
 $('score').textContent=state.score;$('streak').textContent=state.streak;
}
function setScreen(screen){
 $('start-screen').classList.toggle('hidden',screen!=='start');
 $('game-screen').classList.toggle('hidden',screen!=='game');
 $('end-screen').classList.toggle('hidden',screen!=='end');
}
function getUniqueQuestion(){
 for(let attempt=0;attempt<150;attempt++){
  const q=makeQuestion();
  if(!state.usedQuestions.has(q.prompt)){state.usedQuestions.add(q.prompt);return q;}
 }
 state.usedQuestions.clear();const q=makeQuestion();state.usedQuestions.add(q.prompt);return q;
}
function renderQuestion(){
 if(!state.active)return;
 state.locked=false;state.questionNumber++;state.currentQuestion=getUniqueQuestion();
 $('question-number').textContent=state.questionNumber;
 $('level-pill').textContent=LEVELS[currentLevel()].name;
 $('question').textContent=state.currentQuestion.prompt;$('feedback').textContent='';$('feedback').className='feedback';
 $('options').replaceChildren();
 state.currentQuestion.options.forEach((value,index)=>{
  const button=document.createElement('button');button.type='button';button.className='choice';button.dataset.value=value;
  const letter=document.createElement('span');letter.className='choice-letter';letter.textContent=String(index+1);
  const answer=document.createElement('span');answer.className='choice-value';answer.textContent=value;
  button.append(letter,answer);button.addEventListener('click',()=>submitAnswer(value,button));$('options').append(button);
 });
}
function submitAnswer(value,selectedButton){
 if(!state.active||state.locked)return;
 if(Date.now()>=state.deadline){endGame('time');return;}
 state.locked=true;const isCorrect=value===state.currentQuestion.answer;
 [...$('options').children].forEach(button=>{
  button.disabled=true;
  if(button.dataset.value===state.currentQuestion.answer)button.classList.add('correct');
 });
 if(isCorrect){
  state.score++;state.correctAnswers++;state.streak++;state.bestStreak=Math.max(state.bestStreak,state.streak);
  state.deadline+=BONUS_MS;
  const newLevel=LEVELS[currentLevel()];
  $('feedback').textContent=`✓ CORRECT! +5 SECONDS · ${newLevel.name}`;$('feedback').classList.add('good');
  renderTimer();state.nextId=window.setTimeout(()=>{if(state.active)renderQuestion();},CORRECT_DELAY_MS);
 }else{
  state.streak=0;selectedButton.classList.add('wrong');
  $('feedback').textContent=`✕ WRONG ANSWER · Correct answer: ${state.currentQuestion.answer}`;
  $('feedback').classList.add('bad');renderTimer();
  state.nextId=window.setTimeout(()=>endGame('wrong'),550);
 }
}
function endGame(reason){
 if(!state.active)return;state.active=false;state.remainingMs=Math.max(0,state.deadline-Date.now());
 window.clearInterval(state.tickId);window.clearTimeout(state.nextId);renderTimer();
 $('end-icon').textContent=reason==='wrong'?'💥':'⏰';$('end-title').textContent='GAME OVER';
 $('end-reason').textContent=reason==='wrong'?'An incorrect answer ended your run. Accuracy is everything!':'Your countdown reached zero. Try to beat your score!';
 $('final-score').textContent=state.score;$('final-correct').textContent=state.correctAnswers;
 $('final-streak').textContent=state.bestStreak;$('final-time').textContent=formatTime(state.remainingMs);
 setScreen('end');
}
function startGame(){
 window.clearInterval(state.tickId);window.clearTimeout(state.nextId);
 Object.assign(state,{active:true,deadline:Date.now()+START_SECONDS*1000,remainingMs:START_SECONDS*1000,score:0,streak:0,bestStreak:0,
 questionNumber:0,correctAnswers:0,currentQuestion:null,locked:false,usedQuestions:new Set()});
 setScreen('game');renderTimer();renderQuestion();
 state.tickId=window.setInterval(()=>{
  if(!state.active)return;state.remainingMs=Math.max(0,state.deadline-Date.now());renderTimer();
  if(state.remainingMs<=0)endGame('time');
 },100);
}
$('start-button').addEventListener('click',startGame);
$('restart-button').addEventListener('click',startGame);
document.addEventListener('keydown',event=>{
 if(!state.active||state.locked)return;
 const index=Number(event.key)-1;
 if(index>=0&&index<4){const button=$('options').children[index];if(button&&!button.disabled)button.click();}
});
renderTimer();
