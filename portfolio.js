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
    if (link.closest('dialog')) history.replaceState(history.state, '', '#' + id);
    else history.pushState({caseView:true}, '', '#' + id);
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
    if (history.state?.caseView) history.back();
    else history.replaceState(null, '', '#projects');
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

function example(selector, alternatives, select) {
  const section = document.querySelector(selector);
  const choices = [...section.querySelectorAll('button')];
  const result = section.querySelector('strong');
  const answers = [[result.textContent, result.nextElementSibling.textContent], ...alternatives];
  choices.forEach((b,i) => b.onclick = () => {
    choices.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
    [result.textContent,result.nextElementSibling.textContent]=answers[i];
    select?.(i);
  });
}
example('.reissue',[
  ['기존 파일 반환','발주서 생성에 성공했지만 파일을 받지 못한 경우입니다. 같은 요청을 다시 보내면 처음 만든 파일을 돌려줍니다.'],
  ['한 건만 발행','같은 주문에 서로 다른 발행 요청이 동시에 들어오면 하나만 처리합니다. 가상 주문으로 두 요청을 보냈을 때 나머지 한 건은 차단됐습니다.']
]);
example('.routing',[
  ['B 산지에 15kg 배정','A 산지의 오늘 한도 20kg 중 10kg을 이미 발주했습니다. 남은 10kg에 세 상자가 모두 들어가지 않아 주문 전체를 다음 순위인 B 산지로 넘깁니다.'],
  ['A 산지 품절 · B 산지에 배정','A 산지의 공급가가 더 낮아도 품절된 규격은 건너뜁니다. 같은 규격을 공급할 수 있는 B 산지에 세 상자를 배정합니다.'],
  ['발주 보류 · 담당자 확인','A 산지는 10kg만 남았고 B 산지는 품절입니다. 주문을 대기 목록에 남기고 담당자가 다른 매입처를 선택할 수 있게 합니다.']
], i => {
  document.getElementById('leftA').textContent=['20kg','10kg','품절','10kg'][i];
  document.getElementById('leftB').textContent=i===3?'품절':'30kg';
});
example('.board',[
  ['관련 기획과 구현·검사를 함께 찾습니다','‘검 세공·옵션’ 모듈을 열면 기준 기획서와 관련 구현 파일, 검사 항목이 연결됩니다. 변경을 요청할 때 어떤 기능까지 다시 확인할지 정하는 근거입니다.'],
  ['결정한 일과 반영한 일을 구별합니다','관련 결정을 열어 현재 동작과 맞는지 대조합니다. 아직 반영하지 않은 결정은 따로 남기고, 오래된 기준이 연결돼 있으면 그 이유와 수정 의견을 기록합니다.'],
  ['피드백이 다음 작업의 출발점이 됩니다','검토한 항목에 의견과 새 결정을 남깁니다. 다음 AI 작업에서는 그 기록을 바탕으로 수정 범위와 통과 조건을 정하고, 변경 뒤 같은 조건에서 결과를 다시 확인합니다.']
]);
const prior=document.getElementById('previous');
let restore;
window.addEventListener('beforeprint',()=>{restore=prior.open; prior.open=true;});
window.addEventListener('afterprint',()=>{prior.open=restore;});
document.getElementById('print').onclick=()=>window.print();
