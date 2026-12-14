'use strict';
const play = document.querySelector('#play');
const views = document.querySelector('.screens');
const cuts = [...document.querySelectorAll('.frames button')];
let frame = 3;
let timer;
function setFrame(index) {
  frame = index;
  views.style.setProperty('--frame', (frame * 20) + '%');
  views.setAttribute('aria-label', '옥발 두더지 공격 동작 ' + (frame+1) + '번 컷, 왼쪽 수정 전과 오른쪽 수정 후');
  cuts.forEach((b, i) => b.setAttribute('aria-pressed', String(i === frame)));
}
function stop() {
  clearInterval(timer);
  timer = undefined;
  play.textContent = '▶ 느리게 재생';
  play.setAttribute('aria-pressed','false');
}
play.onclick = () => {
  if (timer) return stop();
  play.textContent = 'Ⅱ 일시 정지';
  play.setAttribute('aria-pressed','true');
  setFrame(0);
  timer = setInterval(() => setFrame((frame + 1) % cuts.length), 420);
};
cuts.forEach((b,i) => b.onclick = () => { stop(); setFrame(i); });
document.addEventListener('visibilitychange', () => { if(document.hidden) stop(); });
new IntersectionObserver(([entry])=>{ if(!entry.isIntersecting) stop(); }).observe(views);

const cases = [...document.querySelectorAll('dialog')];
let opener;
function showCase(id, link) {
  stop();
  const next = document.getElementById(id);
  if (link && !link.closest('dialog')) opener = link;
  cases.forEach(d => {if(d.open && d!==next) d.close();});
  if(next && cases.includes(next)) {
    if (!next.open) next.showModal();
    next.scrollTop = 0;
  }
}
document.querySelectorAll('[data-case]').forEach(link => {
  link.onclick = e => {
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const id = link.dataset.case;
    history.replaceState(null, '', '#' + id);
    showCase(id, link);
  };
});
cases.forEach(d => {
  d.onclick = e => {
    if(e.target !== d) return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) d.close();
  };
  d.onclose = () => {
    if (location.hash !== '#' + d.id) return;
    history.replaceState(null, '', '#projects');
    if (opener) opener.focus({preventScroll:true});
    else document.getElementById('projects').scrollIntoView();
  };
});
const motionLink=document.querySelector('a[href="#motion"]');
motionLink.onclick = e => {
  e.preventDefault();
  history.replaceState(null,'','#motion');
  document.getElementById('game').close();
  document.getElementById('motion').scrollIntoView({block:'center'});
  play.focus({preventScroll:true});
};
function fromHash() {
  const id=location.hash.slice(1);
  if (cases.some(d=>d.id===id)) showCase(id);
  else cases.forEach(d=>d.close());
}
fromHash();
window.addEventListener('hashchange',fromHash);

const choices = [...document.querySelectorAll('.decision button')];
const result=document.querySelector('.decision strong');
const answers=[
  [result.textContent,result.nextElementSibling.textContent],
  ['기존 파일 반환','발주서 생성에 성공했지만 파일을 받지 못한 경우입니다. 같은 요청을 다시 보내면 처음 만든 파일을 돌려줍니다.'],
  ['한 건만 발행','같은 주문에 서로 다른 발행 요청이 동시에 들어오면 하나만 처리합니다. 가상 주문으로 두 요청을 보냈을 때 나머지 한 건은 차단됐습니다.']
];
choices.forEach((b,i) => b.onclick=()=>{
  choices.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
  [result.textContent,result.nextElementSibling.textContent]=answers[i];
});
const prior=document.getElementById('previous');
let restore;
window.addEventListener('beforeprint',()=>{restore=prior.open; prior.open=true;});
window.addEventListener('afterprint',()=>{prior.open=restore;});
document.getElementById('print').onclick=()=>window.print();
