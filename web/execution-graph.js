const labels={journey_build:'LangGraph 일정 구성',journey_validate:'LangGraph 조건 검증',journey_decision:'LangGraph 사용자 선택',journey_finish:'LangGraph 결과 준비',input:'조건 확인',data:'자료 조회',schedule:'일정 구성·검증',enrich:'지도·사진',result:'결과 완성',collect:'자료 수집',validate:'자료 검증',save:'저장',fallback:'규칙 기반 전환',ai_plan:'AI 일정',rules_plan:'규칙 일정',plan:'여행 일정',seatrip_sync:'바다여행지수 갱신',tourism_sync:'관광정보 갱신',started:'실행 중',running:'실행 중',queued:'대기',completed:'완료',success:'완료',warning:'일부 자료 확인 필요',failed:'실패',interrupted:'중단',skipped:'생략'};
export const graphLabel=value=>labels[value]||value||'실행';
export function graphModel(run={}){return {id:run.id||run.run_id||null,kind:run.kind||'plan',status:run.status||'running',steps:new Map(),truncated:false};}
const terminalStep = state => ['completed','warning','failed','skipped','interrupted'].includes(state);
export function mergeStep(previous,step){
 if(previous&&terminalStep(previous.state)&&step.state==='started')return previous;
 if(previous?.finished_at&&step.finished_at&&step.finished_at<previous.finished_at)return previous;
 const clean={};for(const k of ['id','parent_id','stage','tool','provider','state','duration_s','count','error_code','started_at','finished_at'])if(step[k]!=null)clean[k]=step[k];
 return {...previous,...clean};
}
export function putStep(model,step){if(!step?.id)return model;if(!model.steps.has(step.id)&&model.steps.size>=299){model.truncated=true;return model;}model.steps.set(step.id,mergeStep(model.steps.get(step.id),step));return model;}
export function putEvent(model,event){if(!event?.step_id)return model;if(model.id&&event.run_id&&model.id!==event.run_id)return model;model.id=event.run_id||model.id;putStep(model,{id:event.step_id,parent_id:event.parent_step_id,stage:event.stage,tool:event.type==='tool'?event.tool:null,provider:event.type==='provider'?event.provider:null,state:event.state,...(event.state==='started'?{started_at:event.at}:{finished_at:event.at}),duration_s:event.duration_seconds,count:event.count});return model;}
export function graphElements(model){const root='run-'+(model.id||'pending'),rows=[...model.steps.values()];const nodes=[{data:{id:root,label:graphLabel(model.kind)+'\n'+graphLabel(model.status),state:model.status},position:{x:150,y:50}}],edges=[];let previous=root;
 rows.forEach((s,i)=>{const title=graphLabel(s.tool||s.provider||s.stage),detail=graphLabel(s.state)+(s.duration_s!=null?' · '+s.duration_s.toFixed(2)+'초':'');nodes.push({data:{id:s.id,label:title+'\n'+detail,state:s.state},position:{x:150+(i%4)*250,y:190+Math.floor(i/4)*160}});
 const parent=s.parent_id&&model.steps.has(s.parent_id)?s.parent_id:root;
 edges.push({data:{id:'parent-'+s.id,source:parent,target:s.id,kind:'parent'}});
 if(previous!==parent)edges.push({data:{id:'order-'+s.id,source:previous,target:s.id,kind:'order'}});previous=s.id;});return [...nodes,...edges];}
let graphLibrary;
function loadGraphLibrary(){
 if(window.cytoscape)return Promise.resolve();
 graphLibrary??=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='/static/vendor/cytoscape/cytoscape.min.js';
  script.onload=()=>window.cytoscape?resolve():reject(new Error('Missing Cytoscape'));
  script.onerror=()=>reject(new Error('Failed to load Cytoscape'));
  document.head.append(script);
 }).catch(error=>{graphLibrary=null;throw error;});
 return graphLibrary;
}

export function createGraph(container){
 const title=document.createElement('p');title.className='graph-status';title.setAttribute('aria-live','polite');
 const controls=document.createElement('div');controls.className='graph-controls';const canvas=document.createElement('div');canvas.className='execution-canvas';canvas.setAttribute('aria-label','실행 단계 그래프');
 const legend=document.createElement('p');legend.className='graph-legend';legend.textContent='회색 대기 · 파랑 실행 · 초록 완료 · 주황 일부 미확보 · 빨강 실패. 실선은 상위 단계, 점선은 시작 순서입니다.';
 const selected=document.createElement('p');selected.className='graph-selected';const alt=document.createElement('details');const summary=document.createElement('summary');summary.textContent='단계 목록으로 보기';const list=document.createElement('ol');alt.append(summary,list);if(window.matchMedia('(max-width:600px)').matches)alt.open=true;container.replaceChildren(title,controls,canvas,legend,selected,alt);let model=graphModel(),cy=null,previousCount=-1,pulse=null;
 function select(id){const s=model.steps.get(id);selected.textContent=s?`${s.tool||s.provider||graphLabel(s.stage)} · ${graphLabel(s.state)} · 소요 ${s.duration_s??'미측정'}${s.duration_s!=null?'초':''}${s.count!=null?' · '+s.count+'건':''}${s.error_code?' · '+s.error_code:''}`:graphLabel(model.kind)+' · '+graphLabel(model.status);}
 function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;controls.append(b);}
 let disposed=false;
 function mount(){
 if(disposed)return;
 cy=window.cytoscape({container:canvas,elements:[],layout:{name:'preset'},minZoom:.25,maxZoom:2.5,style:[{selector:'node',style:{shape:'round-rectangle',width:205,height:66,label:'data(label)','text-wrap':'wrap','text-max-width':195,'font-size':16,'text-valign':'center','text-halign':'center','background-color':'#e8eeeb',color:'#264e54','border-width':2,'border-color':'#a9bbb6'}},{selector:'edge',style:{'target-arrow-shape':'triangle','curve-style':'bezier',width:1.5,'line-color':'#8aa69c','target-arrow-color':'#8aa69c',opacity:.65}},{selector:'edge[kind="order"]',style:{'line-style':'dashed','line-color':'#a9adb6','target-arrow-color':'#a9adb6'}},{selector:'node[state="started"],node[state="running"]',style:{'background-color':'#d9effb','border-color':'#2178ac'}},{selector:'node[state="completed"],node[state="success"]',style:{'background-color':'#e0f2e5','border-color':'#2a8a65'}},{selector:'node[state="warning"]',style:{'background-color':'#fff0d9','border-color':'#b87a2d'}},{selector:'node[state="failed"],node[state="interrupted"]',style:{'background-color':'#fbe1dd','border-color':'#b95848'}},{selector:'.pulse[state="started"],.pulse[state="running"]',style:{'border-width':5}},{selector:':selected',style:{'border-color':'#152b4e','border-width':4}}]});cy.on('tap','node',e=>select(e.target.id()));
 button('전체 보기',()=>{cy.resize();cy.fit(undefined,24);});button('확대',()=>cy.zoom({level:Math.min(2.5,cy.zoom()*1.25),renderedPosition:{x:canvas.clientWidth/2,y:canvas.clientHeight/2}}));button('축소',()=>cy.zoom(Math.max(.25,cy.zoom()/1.25)));
 pulse=setInterval(()=>{if(document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;cy.nodes('[state="started"],[state="running"]').toggleClass('pulse');},650);
 draw(true);
 }
 function draw(fit=false){title.textContent=model.id?`${graphLabel(model.kind)} · ${graphLabel(model.status)}${model.truncated?' · 최대 299개 단계 표시':''}`:'실행을 기다리고 있습니다.';const elements=graphElements(model);
 if(cy){cy.batch(()=>{const ids=new Set(elements.map(e=>e.data.id));cy.elements().filter(e=>!ids.has(e.id())).remove();for(const e of elements){const old=cy.getElementById(e.data.id);if(old.length)old.data(e.data);else cy.add(e);}});if(fit||previousCount!==model.steps.size){cy.resize();if(canvas.clientWidth<600){if(fit||previousCount<0){cy.zoom(.8);cy.pan({x:canvas.clientWidth/2-120,y:0});}}else{cy.fit(undefined,24);if(cy.zoom()>1){cy.zoom(1);cy.center();}}}previousCount=model.steps.size;}
 list.replaceChildren(...[...model.steps.values()].map(s=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=`${s.tool||s.provider||graphLabel(s.stage)} · ${graphLabel(s.state)} · ${s.duration_s??'—'}초`;b.onclick=()=>select(s.id);li.append(b);return li;}));}
 if(window.cytoscape)mount();
 else loadGraphLibrary().then(mount).catch(()=>{
  if(disposed)return;
  canvas.hidden=true;legend.hidden=true;alt.open=true;
  controls.textContent='그래프를 불러오지 못했습니다. 단계 목록을 확인하세요.';
 });
 return {reset(run={}){model=graphModel(run);previousCount=-1;selected.textContent='';draw(true);},event(e){putEvent(model,e);draw();},snapshot(run){model=graphModel(run);for(const s of run.steps||[])putStep(model,s);draw(true);},step(s){putStep(model,s);draw();},finish(status){model.status=status;for(const s of model.steps.values())if(s.state==='started')s.state=status==='failed'?'failed':'skipped';draw();},resize(){cy?.resize();cy?.fit(undefined,24);},destroy(){disposed=true;clearInterval(pulse);cy?.destroy();},model(){return model;}};
}
