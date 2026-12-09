'use strict';

/* =========================================================
   v1.7 Premium UI Override
   UI only: 기존 AI 계산 로직 및 점수 산식 변경 없음
========================================================= */
function v170WeightPanel(){
  const rows=[
    ['Frequency',40],['Continuity',20],['Replay',15],
    ['Flow',10],['Pattern Quality',10],['Dream',5]
  ];
  return `<section class="ai-weight-panel" aria-label="AI Score 산출 비율">
    <div><h3>AI Score 산출 비율</h3><small>총 100%</small></div>
    ${rows.map(([label,value])=>`<div class="ai-weight-row"><span>${label}</span><div class="ai-weight-track"><i style="width:${value*2.5}%"></i></div><b>${value}%</b></div>`).join('')}
    <p class="ai-weight-note">※ 현재 AI Score는 위 6개 요소를 종합하여 계산됩니다.</p>
  </section>`;
}
function v170Accordion(label,icon,html,id){
  return `<div class="premium-accordion">
    <button type="button" class="premium-accordion-toggle" aria-expanded="false" aria-controls="${id}">
      <span class="acc-icon"><span>${icon}</span>${label}</span><span class="acc-arrow">⌄</span>
    </button>
    <div class="premium-accordion-panel" id="${id}"><div><div class="premium-accordion-content">${html}</div></div></div>
  </div>`;
}
function renderAIScoreCard(c,maxes){
  try{
    const companion=pctOf(c.parts.companion,maxes.companion), trend=pctOf((c.parts.recent||0)+(c.parts.long||0),maxes.trend), structure=pctOf((c.parts.balance||0)+(c.parts.oddEven||0),maxes.structure), learning=pctOf((c.parts.historical||0)+(c.parts.learned||0),maxes.longlearn), p=v168ReadPatternReference(c.nums);
    const total=v168Clamp(c.trust,55,98), grade=aiScoreGrade(total), confidence=v168Clamp(total*.70+((companion+trend+structure+learning)/4)*.30,55,98), confGrade=aiScoreGrade(confidence);
    const key=(c.nums||[]).join('-');
    const aiReason=`<p class="combo-guide"><b>Classic AI Score ${total}점</b> · ${grade}</p><p class="combo-guide">Companion ${companion}점 · Trend ${trend}점 · Structure ${structure}점 · Learning ${learning}점</p><p class="combo-guide">Confidence ${confidence}%는 당첨 확률이 아니라 현재 분석 근거의 일관성 표시입니다.</p><p class="combo-guide">기존 추천 알고리즘과 점수 산식은 변경하지 않았습니다.</p>`;
    const patternReason=`<p class="combo-guide"><b>우세계열:</b> ${v168Text(p.mode)} · 샘플 ${p.sampleCount}회 · 비교 ${p.comparisons}회</p><p class="combo-guide"><b>Pattern:</b> ${p.reasons.pattern}</p><p class="combo-guide"><b>Replay:</b> ${p.reasons.replay}</p><p class="combo-guide"><b>Flow:</b> ${p.reasons.flow}</p><p class="combo-guide"><b>Dream:</b> ${p.reasons.dream}</p><p class="combo-guide">Pattern Engine은 참고값이며 현재 최종 AI Score에는 영향을 주지 않습니다.</p>`;
    return `<div class="ai-score-card ai-score-v168"><div class="ai-score-head"><b>AI Score Card</b><span>${c.grade} · ${total}점</span></div><div class="ai-core-summary"><div><b>${grade}</b><span>Classic AI Score</span></div><div><b>${confidence}%</b><span>Confidence ${confGrade}</span></div><div><b>${aiScoreJudge(total)}</b><span>AI 판단</span></div></div><div class="ai-core-title">기존 AI 엔진</div><div class="ai-core-grid">${v168Metric('Companion',companion,'동반번호·쌍번호 강도')}${v168Metric('Trend',trend,'최근 흐름과 장기 출현')}${v168Metric('Structure',structure,'구간균형·홀짝구성')}${v168Metric('Learning',learning,'과거 적중·구조학습')}</div><div class="ai-core-title">Pattern Engine 참고값</div><div class="ai-core-grid">${v168Metric('Pattern',p.pattern,p.patternNote)}${v168Metric('Replay',p.replay,p.replayNote)}${v168Metric('Flow',p.flow,p.flowNote)}${v168Metric('Dream',p.dream,p.dreamNote)}</div>${v170Accordion('AI 계산 근거','🧠',aiReason,`ai-reason-${key}`)}${v170Accordion('Pattern 산출 근거','📈',patternReason,`pattern-reason-${key}`)}</div>`;
  }catch(e){console.error('v1.7 Premium AI Score Card 오류',e);return `<div class="ai-score-card"><div class="ai-score-head"><b>AI Score Card</b><span>안정화 모드</span></div><p class="combo-guide">AI Score Card 표시 중 오류가 있었지만 조합 분석은 계속 표시됩니다.</p></div>`}
}
function renderRankedCombos(data){
  try{
    const combos=makeRankedCombos(data);
    if(!combos.length)return`<div class="combo-card ai-ranking-shell"><b>🏆 AI 조합 랭킹</b><p class="combo-guide">추천조합을 만들 만큼 동반번호가 부족합니다. 전체 회차로 바꿔보세요.</p></div>`;
    const maxes={companion:Math.max(...combos.map(c=>c.parts.companion||0),1),trend:Math.max(...combos.map(c=>(c.parts.recent||0)+(c.parts.long||0)),1),structure:Math.max(...combos.map(c=>(c.parts.balance||0)+(c.parts.oddEven||0)),1),longlearn:Math.max(...combos.map(c=>(c.parts.historical||0)+(c.parts.learned||0)),1)};
    return `<div class="combo-card ai-ranking-shell"><div class="ai-ranking-title"><b>🏆 AI 조합 랭킹 TOP 10</b><span>Explainable AI</span></div><p class="combo-guide">기존 AI Score는 유지하고 Pattern Engine은 참고값으로 분리해 표시합니다. ${window.CandidatePool25&&window.CandidatePool25.isActive()?'현재 후보풀 25개 제한 모드입니다.':'현재 기존 탐색 모드입니다.'}</p>${v170WeightPanel()}${combos.map(c=>`<section class="premium-rank-item"><div class="premium-rank-head"><b>${c.rank}위 · ${c.grade}</b><span>종합 ${c.trust}점</span></div><div class="combo-selected">${c.nums.map(n=>ball(n,true,selectedNums.includes(n)?'selected-ball':'')).join('')}</div>${renderAIScoreCard(c,maxes)}${renderComboReport(c.nums)}<div class="combo-btn-row" style="margin-top:8px"><button onclick="saveRecommendedCombo('${c.nums.join(',')}','${c.grade}',${c.trust})">저장</button><button onclick="analyzeSavedCombo('${c.nums.join(',')}')">적중분석</button></div></section>`).join('')}${window.ScoreOptimizerPreview?window.ScoreOptimizerPreview.shell():''}</div>`;
  }catch(e){console.error('v1.7 Premium 랭킹 표시 오류',e);return `<div class="combo-card" style="background:#fff7e6"><b>AI 랭킹 안정화 모드</b><p class="combo-guide">랭킹 표시 중 오류가 발생했습니다. 입력번호와 출현이력은 계속 표시됩니다.</p></div>`}
}
(function bindV170Accordion(){
  if(window.__v170AccordionBound)return;
  window.__v170AccordionBound=true;
  document.addEventListener('click',function(e){
    const btn=e.target.closest('.premium-accordion-toggle');
    if(!btn)return;
    const panel=document.getElementById(btn.getAttribute('aria-controls'));
    if(!panel)return;
    const open=btn.getAttribute('aria-expanded')==='true';
    btn.setAttribute('aria-expanded',String(!open));
    panel.classList.toggle('is-open',!open);
  });
})();

/* =========================================================
   AI Score 번호교체 최적해 Preview v1.0
   - 기존 엔진/점수 산식 변경 없음
   - 1개 교체는 전체 탐색, 2~3개 교체는 단계형 후보 탐색
========================================================= */
(function scoreOptimizerPreview(global){
  'use strict';
  if(global.ScoreOptimizerPreview)return;

  const state={running:false,target:70,maxReplace:3,last:null,cache:new Map()};
  const clamp=n=>Math.max(0,Math.min(100,Math.round(Number(n)||0)));
  const clean=nums=>[...new Set((nums||[]).map(Number).filter(n=>n>=1&&n<=45))].sort((a,b)=>a-b);
  const keyOf=nums=>clean(nums).join(',');
  const sleep=()=>new Promise(resolve=>setTimeout(resolve,0));

  function selected(){
    try{return clean(selectedNums);}catch(e){return [];}
  }
  function activePool(){
    try{const p=global.CandidatePool25&&global.CandidatePool25.get();return Array.isArray(p)&&p.length===25?clean(p):null;}catch(e){return null;}
  }
  function companionData(){
    try{return global.CompanionEngine?global.CompanionEngine.analyze():companionAnalysis();}
    catch(e){return {rows:[],top:[],recommend:[],counts:{},max:1};}
  }
  function optimizerRows(){
    const pools=[global.LOTTO_DATA,global.lottoData];
    for(const rows of pools){if(Array.isArray(rows)&&rows.length)return rows;}
    try{if(typeof lottoData!=='undefined'&&Array.isArray(lottoData))return lottoData;}catch(e){}
    return [];
  }
  function normalizedMap(map){
    const vals=[];for(let n=1;n<=45;n++)vals.push(Number(map[n])||0);
    const min=Math.min(...vals),max=Math.max(...vals),out={};
    for(let n=1;n<=45;n++)out[n]=clamp(((Number(map[n])||0)-min)/(max-min||1)*100);
    return out;
  }
  function frequencyMapLocal(rows){
    const out={};for(let n=1;n<=45;n++)out[n]=0;
    (rows||[]).forEach(r=>(r.numbers||[]).forEach(n=>{n=Number(n);if(n>=1&&n<=45)out[n]++;}));
    return out;
  }
  function optimizerFallbackScore(nums,data){
    const rows=optimizerRows(),recent=rows.slice(0,50),prior=rows.slice(50,100);
    const allFreq=normalizedMap(frequencyMapLocal(rows));
    const recentFreq=normalizedMap(frequencyMapLocal(recent));
    const priorFreq=normalizedMap(frequencyMapLocal(prior));
    const companion={};for(let n=1;n<=45;n++)companion[n]=0;
    ((data&&data.top)||[]).forEach(x=>companion[Number(x.n)]=clamp(x.index));

    let series=null,replay=null,flow=null,dream=null;
    try{series=typeof global.patternSeriesScores==='function'?global.patternSeriesScores(nums):null;}catch(e){}
    try{replay=typeof global.replayScoreFor==='function'?global.replayScoreFor(nums):null;}catch(e){}
    try{flow=typeof global.flowScoreFor==='function'?global.flowScoreFor(nums):null;}catch(e){}
    try{dream=typeof global.dreamScoreFor==='function'?global.dreamScoreFor(nums):null;}catch(e){}

    const patternBy={},replayBy={},flowBy={};
    const pList=(series&&series.candidateScores)||[];
    const pMax=Math.max(...pList.map(x=>Number(x.score)||0),1);
    pList.forEach(x=>patternBy[Number(x.n)]=clamp((Number(x.score)||0)/pMax*100));
    const rList=(replay&&replay.top)||[];
    const rMax=Math.max(...rList.map(x=>Number(x.count)||0),1);
    rList.forEach(x=>replayBy[Number(x.n)]=clamp((Number(x.count)||0)/rMax*100));
    const fList=(flow&&flow.list)||[];const fRaw={};
    fList.forEach(x=>(x.chain||[]).forEach(n=>fRaw[Number(n)]=(fRaw[Number(n)]||0)+(Number(x.count)||0)));
    const fMax=Math.max(...Object.values(fRaw),1);Object.entries(fRaw).forEach(([n,v])=>flowBy[Number(n)]=clamp(v/fMax*100));

    const details=nums.map(n=>{
      const frequency=allFreq[n]||0;
      const continuity=clamp(50+(recentFreq[n]-priorFreq[n])*.55);
      const pattern=patternBy[n]||0,replayScore=replayBy[n]||0,flowScore=flowBy[n]||0;
      const dreamScore=clamp((pattern*.35)+(replayScore*.35)+(flowScore*.20)+(companion[n]||0)*.10);
      const score=clamp(frequency*.40+continuity*.20+replayScore*.15+flowScore*.10+pattern*.10+dreamScore*.05);
      const scores={frequency,continuity,replay:replayScore,flow:flowScore,pattern,dream:dreamScore,companion:companion[n]||0};
      const supporters=Object.keys(scores).filter(k=>scores[k]>=60);
      return {number:n,score,supporters,scores};
    });
    const score=clamp(details.reduce((s,x)=>s+x.score,0)/(details.length||1));
    return {score,label:'Optimizer local score',details,mode:'optimizer-local',sourceRows:rows.length};
  }
  // Optimizer-only companion index. Rebuilt once per run/diagnosis.
  const evalWeights={companion:.24,frequency:.18,continuity:.12,pattern:.16,replay:.12,flow:.10,dream:.08};
  const companionWeights={2:.40,3:.35,4:.25};
  let companionIndex=null;
  function subsets(a,k,visit,start=0,pick=[]){
    if(pick.length===k){visit(pick);return;}
    for(let i=start;i<=a.length-(k-pick.length);i++)subsets(a,k,visit,i+1,[...pick,a[i]]);
  }
  function buildCompanionIndex(){
    const rows=optimizerRows();
    if(!rows.length)throw Error('동반성 평가에 필요한 회차 데이터가 없습니다.');
    const bonus=typeof includeBonus==='function'?includeBonus():false;
    const maps={2:new Map(),3:new Map(),4:new Map()}, maxima={2:0,3:0,4:0};
    for(const row of rows){
      const nums=clean([...(row.numbers||[]),...(bonus?[row.bonus]:[])]);
      for(const k of [2,3,4])subsets(nums,k,a=>{const key=a.join(',');const v=(maps[k].get(key)||0)+1;maps[k].set(key,v);maxima[k]=Math.max(maxima[k],v);});
    }
    return {maps,maxima,bonus,rows:rows.length};
  }
  function correctedConsensus(nums,original){
    if(!original||original.mode!=='weight-only'||!Array.isArray(original.details)||original.details.length!==nums.length)throw Error('7항목 Consensus 계산 결과를 사용할 수 없습니다. 기존 6항목 보조 계산으로 대체하지 않습니다.');
    const idx=companionIndex;
    const details=nums.map(n=>{
      const old=original.details.find(x=>Number(x.number)===n);
      if(!old?.scores||Object.keys(evalWeights).some(k=>!Number.isFinite(Number(old.scores[k]))))throw Error('Consensus 세부 원점수가 누락되었습니다.');
      const groups=[2,3,4].map(k=>{
        const combinations=[];subsets(nums.filter(x=>x!==n),k-1,a=>{const group=clean([n,...a]);combinations.push({nums:group,count:idx.maps[k].get(group.join(','))||0});});
        const average=combinations.reduce((sum,x)=>sum+x.count,0)/(combinations.length||1);
        return {k,average,max:idx.maxima[k],score:idx.maxima[k]?average/idx.maxima[k]*100:0,combinations};
      });
      const companion=clamp(groups.reduce((sum,g)=>sum+g.score*companionWeights[g.k],0));
      const scores={...old.scores,companion};
      const supporters=Object.keys(evalWeights).filter(k=>scores[k]>=60);
      const weighted=Object.keys(evalWeights).reduce((sum,k)=>sum+scores[k]*evalWeights[k],0);
      return {...old,scores,supporters,score:clamp(weighted+Math.max(0,supporters.length-2)*2.5),companionEvidence:{groups,bonus:idx.bonus,rows:idx.rows}};
    });
    const engineScores={};for(const k of Object.keys(evalWeights))engineScores[k]=clamp(details.reduce((sum,d)=>sum+d.scores[k],0)/details.length);
    const score=clamp(details.reduce((sum,d)=>sum+d.score,0)/details.length);
    return {...original,details,engineScores,score,agreement:Math.round(details.reduce((sum,d)=>sum+d.supporters.length,0)/details.length*10)/10,agreementCount:Object.values(engineScores).filter(v=>v>=60).length,engineCount:7,label:score>=85?'매우 높은 합의':score>=72?'높은 합의':score>=58?'보통 합의':score>=42?'낮은 합의':'매우 낮은 합의',optimizerCompanion:'v1'};
  }

  function evaluate(nums,data,target){
    const normalized=clean(nums), key=keyOf(normalized);
    const cacheKey=`${target}|${key}`;
    if(state.cache.has(cacheKey))return state.cache.get(cacheKey);
    let consensus=null;
    try{consensus=global.ConsensusEngine&&global.ConsensusEngine.scoreCombo(normalized,data);}catch(e){console.warn('Optimizer consensus score error',e);}
    consensus=correctedConsensus(normalized,consensus);
    const details=(consensus&&Array.isArray(consensus.details)?consensus.details:normalized.map(n=>({number:n,score:0,supporters:[]})))
      .map(x=>({number:Number(x.number),score:clamp(x.score),supporters:x.supporters||[]}))
      .sort((a,b)=>a.number-b.number);
    const scores=details.map(x=>x.score);
    const result={
      nums:normalized,
      details,
      min:scores.length?Math.min(...scores):0,
      avg:scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):0,
      combo:clamp(consensus&&consensus.score),
      failures:scores.filter(x=>x<target).length,
      targetMet:scores.length===6&&scores.every(x=>x>=target),
      consensus
    };
    state.cache.set(cacheKey,result);
    return result;
  }
  function compare(a,b){
    return a.failures-b.failures || b.min-a.min || b.avg-a.avg || b.combo-a.combo || a.replaceCount-b.replaceCount || keyOf(a.nums).localeCompare(keyOf(b.nums));
  }
  function sameOptimal(a,b){
    return !!a&&!!b&&a.failures===b.failures&&a.min===b.min&&a.avg===b.avg&&a.combo===b.combo&&a.replaceCount===b.replaceCount;
  }
  function diff(base,next){
    return {out:base.filter(n=>!next.includes(n)),in:next.filter(n=>!base.includes(n))};
  }
  function candidateAdds(base,data,stageOne){
    const pool=[];
    ((data&&data.top)||[]).forEach(x=>pool.push(Number(x.n)));
    (stageOne||[]).slice(0,60).forEach(x=>diff(base,x.nums).in.forEach(n=>pool.push(n)));
    const bounded=activePool();
    (bounded||Array.from({length:45},(_,i)=>i+1)).forEach(n=>pool.push(n));
    return [...new Set(pool)].filter(n=>!base.includes(n)&&n>=1&&n<=45&&(!bounded||bounded.includes(n)));
  }
  function decorate(base,entry,replaceCount){
    const d=diff(base,entry.nums);
    return {...entry,replaceCount,out:d.out,in:d.in};
  }
  async function exhaustiveOne(base,data,target,onProgress){
    const out=[];let done=0;const bounded=activePool(),adds=(bounded||Array.from({length:45},(_,i)=>i+1)).filter(n=>!base.includes(n));let total=base.length*adds.length;
    for(const remove of base){
      for(const add of adds){
        if(base.includes(add))continue;
        const nums=clean([...base.filter(n=>n!==remove),add]);
        out.push(decorate(base,evaluate(nums,data,target),1));
        done++;
        if(done%24===0){onProgress(`1개 교체 탐색 ${done}/${total}`);await sleep();}
      }
    }
    return out.sort(compare);
  }
  async function expandStage(base,seeds,adds,data,target,replaceCount,onProgress){
    const map=new Map();let done=0;
    const seedLimit=replaceCount===2?36:42;
    const addLimit=replaceCount===2?16:12;
    const chosenAdds=adds.slice(0,addLimit);
    for(const seed of seeds.slice(0,seedLimit)){
      const removable=base.filter(n=>seed.nums.includes(n));
      for(const remove of removable){
        for(const add of chosenAdds){
          if(seed.nums.includes(add))continue;
          const nums=clean([...seed.nums.filter(n=>n!==remove),add]);
          if(nums.length!==6||diff(base,nums).out.length!==replaceCount)continue;
          const k=keyOf(nums);
          if(!map.has(k))map.set(k,decorate(base,evaluate(nums,data,target),replaceCount));
          done++;
          if(done%30===0){onProgress(`${replaceCount}개 교체 탐색 ${map.size}개 후보`);await sleep();}
        }
      }
    }
    return [...map.values()].sort(compare);
  }
  function bestSet(results){
    if(!results.length)return {best:null,ties:[]};
    const sorted=[...results].sort(compare),best=sorted[0];
    return {best,ties:sorted.filter(x=>sameOptimal(x,best)).slice(0,10),tieCount:sorted.filter(x=>sameOptimal(x,best)).length};
  }
  function setProgress(text,error=false){
    const el=document.getElementById('scoreOptimizerResult');
    if(el)el.innerHTML=`<div class="score-opt-progress ${error?'is-error':''}">${text}</div>`;
  }
  function scoreBalls(item,target){
    return item.details.map(x=>`<div class="score-opt-number ${x.score>=target?'pass':'fail'}">${ball(x.number,true)}<b>${x.score}</b></div>`).join('');
  }
  function changesHtml(item){
    return item.out.map((n,i)=>`<span>${ball(n,true)} <i>→</i> ${item.in[i]!=null?ball(item.in[i],true):''}</span>`).join('');
  }
  function resultCard(payload){
    const {base,target,maxReplace,original,chosen,ties,tieCount,stages}=payload;
    const success=chosen.targetMet;
    const stageRows=stages.map(s=>`<div><span>${s.replaceCount}개 교체</span><b>${s.best?`${s.best.min}점 · ${s.best.targetMet?'달성':'미달'}`:'후보 없음'}</b></div>`).join('');
    const tiesHtml=ties.length>1?`<details class="score-opt-ties"><summary>공동 최적해 ${tieCount}개 ${tieCount>10?'· 상위 10개 표시':''}</summary>${ties.map((x,i)=>`<section><b>${i+1}안 · 최저 ${x.min} · 평균 ${x.avg}</b><div class="combo-selected">${x.nums.map(n=>ball(n,true,base.includes(n)?'selected-ball':'')).join('')}</div><div class="score-opt-change">${changesHtml(x)}</div><button type="button" data-opt-apply="${x.nums.join(',')}">이 번호 적용</button></section>`).join('')}</details>`:'';
    return `<div class="score-opt-result ${success?'is-success':'is-best'}">
      <div class="score-opt-result-head"><b>${success?'✅ 목표 달성 최적해':'🔎 최고 가능한 탐색 결과'}</b><span>${chosen.replaceCount}개 교체</span></div>
      <p class="combo-guide">${success?`${target}점 이상을 만족하는 가장 적은 교체 수의 결과입니다.`:`최대 ${maxReplace}개 교체 범위에서 모든 번호가 ${target}점 이상인 조합을 찾지 못했습니다.`}</p>
      <div class="score-opt-stage">${stageRows}</div>
      <div class="score-opt-label">현재 조합 · 최저 ${original.min}점 · 평균 ${original.avg}점</div>
      <div class="score-opt-scoreballs">${scoreBalls(original,target)}</div>
      <div class="score-opt-change">${changesHtml(chosen)}</div>
      <div class="score-opt-label">대표 최적해 · 최저 ${chosen.min}점 · 평균 ${chosen.avg}점 · 합의 ${chosen.combo}점</div>
      <div class="score-opt-scoreballs">${scoreBalls(chosen,target)}</div>
      <div class="combo-selected score-opt-final">${chosen.nums.map(n=>ball(n,true,base.includes(n)?'selected-ball':'')).join('')}</div>
      <button type="button" class="combo-btn score-opt-apply" data-opt-apply="${chosen.nums.join(',')}">대표 최적해 적용</button>
      ${tiesHtml}
      <p class="combo-guide score-opt-note">※ 번호별 점수는 현재 AI 데이터와 Pattern·Replay·Flow 신호를 종합한 최적화 점수이며 당첨 확률이 아닙니다. 후보풀 25개가 설정되면 새 번호는 그 25개 안에서만 탐색합니다. 1개 교체는 전체 탐색, 2~3개 교체는 iPhone 성능을 고려한 단계형 후보 탐색입니다.</p>
    </div>`;
  }
  async function run(){
    if(state.running)return;
    const base=selected();
    if(base.length!==6){setProgress('최적해 번호교체는 번호 6개를 입력한 경우에 사용할 수 있습니다.',true);return;}
    const bounded=activePool();
    if(bounded&&base.some(n=>!bounded.includes(n))){setProgress('후보풀 25개 제한 모드에서는 현재 6개 분석번호도 모두 후보풀에 포함되어야 합니다.',true);return;}
    const target=Number(document.getElementById('scoreOptTarget')?.value||70);
    const maxReplace=Number(document.getElementById('scoreOptMax')?.value||3);
    state.running=true;state.target=target;state.maxReplace=maxReplace;state.cache.clear();
    const btn=document.getElementById('scoreOptimizerRun');if(btn){btn.disabled=true;btn.textContent='탐색 중...';}
    try{
      companionIndex=buildCompanionIndex();
      const data=companionData();
      const original={...evaluate(base,data,target),replaceCount:0,out:[],in:[]};
      setProgress(activePool()?'1개 교체: 25개 후보풀 안에서 전체 탐색 중...':'1개 교체 후보를 전체 탐색하고 있습니다...');
      const one=await exhaustiveOne(base,data,target,setProgress);
      const stages=[{replaceCount:1,...bestSet(one)}];
      let chosenPool=one,met=one.filter(x=>x.targetMet);
      if(!met.length&&maxReplace>=2){
        const adds=candidateAdds(base,data,one);
        setProgress('2개 교체 후보를 단계형으로 탐색하고 있습니다...');
        const two=await expandStage(base,one,adds,data,target,2,setProgress);
        stages.push({replaceCount:2,...bestSet(two)});chosenPool=two;met=two.filter(x=>x.targetMet);
        if(!met.length&&maxReplace>=3){
          setProgress('3개 교체 후보를 단계형으로 탐색하고 있습니다...');
          const three=await expandStage(base,two,adds,data,target,3,setProgress);
          stages.push({replaceCount:3,...bestSet(three)});chosenPool=three;met=three.filter(x=>x.targetMet);
        }
      }
      const finalPool=met.length?met:stages.flatMap(s=>s.best?[s.best]:[]);
      const optimum=bestSet(finalPool);
      if(!optimum.best)throw new Error('유효한 교체 후보를 만들지 못했습니다.');
      const payload={base,target,maxReplace,original,chosen:optimum.best,ties:optimum.ties,tieCount:optimum.tieCount||1,stages};
      state.last=payload;
      const el=document.getElementById('scoreOptimizerResult');if(el)el.innerHTML=resultCard(payload);
    }catch(e){console.error('Score Optimizer error',e);setProgress(`최적해 탐색 중 오류가 발생했습니다: ${e.message||e}`,true);}
    finally{state.running=false;if(btn){btn.disabled=false;btn.textContent='최적해 번호교체 실행';}}
  }
  function apply(numsText){
    const nums=clean(String(numsText||'').split(',')).slice(0,6);
    if(nums.length!==6)return;
    const input=document.getElementById('comboInput');if(input)input.value=nums.join(' ');
    const analyze=document.getElementById('analyzeBtn');if(analyze)analyze.click();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function shell(){
    const base=selected();
    return `<section class="score-optimizer-card" id="scoreOptimizerCard">
      <div class="score-opt-title"><b>🧩 AI Score 최적해 번호교체</b><span>Preview</span></div>
      <p class="combo-guide">현재 6개 번호를 유지하면서 1개 교체부터 시작해 필요하면 최대 3개까지 탐색합니다. 후보풀 25개가 설정되면 추가번호는 후보풀 밖에서 가져오지 않습니다.</p>
      <div class="score-opt-controls"><label>목표점수<select id="scoreOptTarget"><option value="60">60점 이상</option><option value="70" selected>70점 이상</option><option value="80">80점 이상</option></select></label><label>최대 교체<select id="scoreOptMax"><option value="1">1개</option><option value="2">2개</option><option value="3" selected>3개</option></select></label></div>
      <button type="button" id="scoreOptimizerRun" class="combo-btn" ${base.length===6?'':'disabled'}>최적해 번호교체 실행</button>
      <button type="button" id="scoreDiagRun" class="combo-btn" style="margin-top:10px" onclick="if(window.AIScoreDiagnosticRun){window.AIScoreDiagnosticRun()}else{var h=document.getElementById('scoreDiagPanel');if(h)h.textContent='진단 기능을 불러오지 못했습니다. combo.html의 스크립트 버전과 캐시를 확인해 주세요.'}">🔬 AI Score 진단 · 점수 근거 보기</button><div id="scoreDiagPanel" style="margin-top:10px"></div><div id="scoreOptimizerResult">${base.length===6?'<p class="combo-guide">실행하면 대표 최적해와 공동 최적해를 표시합니다.</p>':'<p class="combo-guide">번호 6개를 입력한 뒤 사용할 수 있습니다.</p>'}</div>
    </section>`;
  }

  document.addEventListener('click',e=>{
    if(e.target.closest('#scoreOptimizerRun'))run();
    const applyBtn=e.target.closest('[data-opt-apply]');
    if(applyBtn)apply(applyBtn.getAttribute('data-opt-apply'));
  });
  global.ScoreOptimizerPreview=Object.freeze({run,apply,shell,diagnose:()=>{const nums=selected();if(nums.length!==6)throw Error("분석번호 6개를 먼저 분석해 주세요.");if(state.running)throw Error("최적화 완료 후 진단해 주세요.");state.cache.clear();companionIndex=buildCompanionIndex();return evaluate(nums,companionData(),Number(document.getElementById("scoreOptTarget")?.value||70));},getState:()=>({...state})});
})(window);

/* v1.9.5 Candidate Pool 25 dedicated analysis render bridge */
(function bindPool25DedicatedRender(global){
  function render(){try{global.Pool25DedicatedAnalysis&&global.Pool25DedicatedAnalysis.render()}catch(e){console.error('Pool25 dedicated analysis UI error',e)}}
  document.addEventListener('click',e=>{if(e.target.closest('#analyzeBtn')||e.target.closest('#candidatePool25Card'))setTimeout(render,0)});
  global.addEventListener('combo:legacy-ready',()=>setTimeout(render,0));
  const oldRenderAll=global.ComboUI&&global.ComboUI.renderAll;
  if(oldRenderAll&&!global.__pool25ComboUIWrapped){
    const descriptor=Object.getOwnPropertyDescriptor(global.ComboUI,"renderAll");
    if(descriptor && descriptor.writable){
      global.ComboUI.renderAll=function(){const r=oldRenderAll.apply(this,arguments);setTimeout(render,0);return r;};
      global.__pool25ComboUIWrapped=true;
    }
  }
  setTimeout(render,250);
})(window);


/* AI Score diagnostic add-on: read-only; no scoring/optimizer modifications. */
(function(global){
 'use strict';
 const $=id=>document.getElementById(id);
 const escapeHtml=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const names={companion:'Companion',frequency:'Frequency',continuity:'Continuity',pattern:'Pattern',replay:'Replay',flow:'Flow',dream:'Dream'};
 const weights={companion:24,frequency:18,continuity:12,pattern:16,replay:12,flow:10,dream:8};
 const fallbackWeights={frequency:40,continuity:20,replay:15,flow:10,pattern:10,dream:5};
 const getRows=()=>{const a=[global.LOTTO_DATA,global.lottoData];return (a.find(x=>Array.isArray(x)&&x.length)||[]).slice().sort((a,b)=>(Number(b.round)||0)-(Number(a.round)||0));};
 const numbers=row=>{const a=(row.numbers||row.nums||[]).map(Number);const b=Number(row.bonus);if($('diagBonus')?.checked&&b>=1&&b<=45)a.push(b);return [...new Set(a)];};
 const chosenRows=(n,k,anchor)=>{
  const arr=getRows().filter(r=>numbers(r).includes(n));
  const counts=new Map();
  for(const r of arr){const other=numbers(r).filter(x=>x!==n).sort((a,b)=>a-b);
   const rec=(start,sel)=>{if(sel.length===k-1){const a=[n,...sel].sort((a,b)=>a-b),key=a.join(',');let x=counts.get(key);if(!x){x={nums:a,rows:[]};counts.set(key,x)}x.rows.push(r);return;}
    for(let i=start;i<other.length;i++)rec(i+1,[...sel,other[i]]);};rec(0,[]);
  }
  return [...counts.values()].sort((a,b)=>b.rows.length-a.rows.length||Number(b.rows[0]?.round||0)-Number(a.rows[0]?.round||0)).slice(0,15);
 };
 let state=null;
 function render(){
  const host=$('scoreDiagPanel');if(!host)return;
  const optimizer=global.ScoreOptimizerPreview;
  if(!optimizer?.diagnose)throw Error('최신 최적화 진단 연결이 필요합니다.');
  const original=optimizer.diagnose();
  const p=optimizer.getState().last;
  const payload={original,chosen:null};
  // Saved optimization results are snapshots, not fresh scores.
  if(p?.original?.nums.join(',')===original.nums.join(',') && JSON.stringify(p.original.consensus)===JSON.stringify(original.consensus))payload.chosen=p.chosen;
  state=payload;
  const entries=[['현재 조합',payload.original]];
  if(payload.chosen)entries.push(['대표 최적해',payload.chosen]);
  let html='<section class="combo-card" style="padding:12px"><b>🔬 최적해 번호교체 실제 점수 진단</b><p class="combo-guide">랭킹 카드의 Classic AI Score와는 별도의 최적화 점수입니다. 표의 점수 칸을 누르면 해당 번호의 계산 항목과 과거 동반 조합을 볼 수 있습니다. 아래 출현 이력은 참고자료이며 해당 항목의 직접 산출근거와 구분됩니다.</p>';
  entries.forEach(([label,e],idx)=>{
   const source=e.consensus?.mode==='optimizer-local'?'보조 계산 (Optimizer Local)':e.consensus?.mode==='weight-only'?'Consensus (7항목 · Companion 개선)':'계산 경로 미확인';
   html+=`<div style="margin-top:12px"><b>${label}</b><p class="combo-guide">${e.nums.join(' · ')} · ${escapeHtml(source)} · 최저 ${e.min} · 평균 ${e.avg} · 조합 ${e.combo}</p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px">`;
   for(const d of e.details){html+=`<button type="button" data-diag="${idx}:${d.number}" style="border:1px solid #cbd5e1;border-radius:9px;padding:10px 3px;background:transparent"><b>${d.number}번</b><div>${d.score}점</div><small>상세 보기 ›</small></button>`;}
   html+='</div></div>';
  });
  html+='<label style="display:block;margin-top:12px"><input id="diagBonus" type="checkbox"> 참고 출현이력에서 보너스 포함</label><div id="scoreDiagDetail" style="margin-top:12px"></div></section>';
  host.innerHTML=html;
  host.scrollIntoView({behavior:'smooth',block:'start'});
 }
 function showDetail(which,n){
  const el=$('scoreDiagDetail');if(!el||!state)return;
  const e=which===0?state.original:state.chosen;
  if(!e)return;
  const c=e.consensus||{};
  const d=(c.details||[]).find(x=>Number(x.number)===n);
  const keys=c.mode==='optimizer-local'?['frequency','continuity','replay','flow','pattern','dream']:Object.keys(weights);
  const ws=c.mode==='optimizer-local'?fallbackWeights:weights;
  let html=`<div style="border:1px solid #cbd5e1;border-radius:12px;padding:12px"><b>${n}번 · ${which===0?'현재 조합':'대표 최적해'} 상세</b><p class="combo-guide">계산 경로: ${escapeHtml(c.mode||'미확인')} · 최종 ${e.details.find(x=>x.number===n)?.score??'-'}점</p>`;
  if(d?.scores){
   html+='<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th>항목</th><th>원점수</th><th>가중치</th><th>기여점수</th></tr></thead><tbody>';
   for(const k of keys){const v=Number(d.scores[k]||0),w=ws[k]||0;html+=`<tr><td>${names[k]||k}</td><td style="text-align:center">${v}</td><td style="text-align:center">${w}%</td><td style="text-align:center">${(v*w/100).toFixed(2)}</td></tr>`;}
   html+='</tbody></table></div>';
   if(c.mode==='weight-only'){const supporters=d.supporters||[];const bonus=Math.max(0,supporters.length-2)*2.5;html+=`<p class="combo-guide">60점 이상 신호 ${supporters.length}개 (${escapeHtml(supporters.join(', ')||'없음')}) · 합의 보너스 ${bonus}점 · 반올림 후 ${d.score}점</p>`;}
   else html+='<p class="combo-guide">보조 계산 경로: 위 6개 항목 가중합을 반올림한 점수입니다. Dream 값은 보조 산식에서 다른 신호로 계산됩니다.</p>';
  }else html+='<p class="combo-guide">현재 저장된 결과에는 항목별 세부점수가 없습니다. 최적화 재실행 후 확인해 주세요.</p>';
  if(d?.companionEvidence){const ev=d.companionEvidence;
   html+=`<p class="combo-guide"><b>Companion 직접 산출근거</b> · 전체 ${ev.rows}회 · 보너스 ${ev.bonus?'포함':'제외'} · 현재 평가 조합 내부만 사용</p>`;
   for(const g of ev.groups){html+=`<details><summary>${g.k}개 조합 · ${g.score.toFixed(2)}점 × ${g.k===2?40:g.k===3?35:25}%</summary><p class="combo-guide">평균 ${g.average.toFixed(2)}회 / 전체 동일 크기 최대 ${g.max}회</p>${g.combinations.map(x=>`<div>${x.nums.join(' · ')} — ${x.count}회</div>`).join('')}</details>`;}
  }
  html+='<p class="combo-guide"><b>과거 동반 패턴 (참고 출현이력)</b> · 아래 조합은 출현횟수 기준이며 Consensus 점수의 직접 근거를 뜻하지 않습니다.</p>';
  for(const k of [2,3,4]){
   const list=chosenRows(n,k);
   html+=`<details ${k===2?'open':''}><summary>${k}개 조합 · 상위 ${list.length}개</summary>`;
   if(!list.length)html+='<p>출현 기록 없음</p>';
   for(const item of list){html+=`<details style="margin:6px 0;padding:5px;border-bottom:1px solid #ddd"><summary>${item.nums.join(' · ')} — ${item.rows.length}회</summary><div style="font-size:13px;line-height:1.7">${item.rows.map(r=>`${escapeHtml(r.round)}회 (${escapeHtml(r.date||'날짜 미상')})`).join(' · ')}</div></details>`;}
   html+='</details>';
  }
  html+='</div>';el.innerHTML=html;
  el.scrollIntoView({behavior:'smooth',block:'nearest'});
 }
 global.AIScoreDiagnosticRun=function(){try{render();}catch(err){const host=$('scoreDiagPanel');if(host){host.textContent='진단 표시 오류: '+String(err.message||err);host.scrollIntoView({behavior:'smooth',block:'center'});}console.error('AI Score 진단 오류',err);}};
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-diag]');if(b){const [i,n]=b.dataset.diag.split(':').map(Number);showDetail(i,n);}
 });
 document.addEventListener('change',ev=>{if(ev.target.id==='diagBonus'&&state){const current=$('scoreDiagDetail');if(current)current.innerHTML='<p class="combo-guide">보너스 설정이 변경되었습니다. 번호를 다시 선택해 주세요.</p>';}});
})(window);
