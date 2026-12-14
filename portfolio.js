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

function example(selector, alternatives) {
  const section = document.querySelector(selector);
  const choices = [...section.querySelectorAll('button')];
  const result = section.querySelector('strong');
  const answers = [[result.textContent, result.nextElementSibling.textContent], ...alternatives];
  choices.forEach((b,i) => b.onclick = () => {
    choices.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
    [result.textContent,result.nextElementSibling.textContent]=answers[i];
  });
}
example('.reissue',[
  ['기존 파일 반환','같은 요청을 다시 보내면 처음 만든 발주서를 돌려줍니다.'],
  ['한 건만 발행','두 요청이 겹치면 나머지 한 건은 차단합니다.']
]);
example('.routing',[
  ['B 산지에 15kg 배정','A 산지에 10kg만 남아 주문 전체를 B로 넘깁니다.'],
  ['A 산지 품절 · B 산지에 배정','같은 규격을 공급할 수 있는 B로 세 상자를 보냅니다.'],
  ['발주 보류 · 담당자 확인','A는 10kg만 남고 B는 품절이라 다른 산지를 찾습니다.']
]);
example('.board',[
  ['관련 기획과 검사','세공 옵션을 바꾸기 전에 다시 검사할 기능을 찾습니다.'],
  ['결정과 반영 여부','아직 게임에 반영되지 않은 결정을 따로 남깁니다.'],
  ['피드백을 작업 지시로','수정 후 같은 조건에서 다시 검증합니다.']
]);
document.getElementById('print').onclick=()=>window.print();
