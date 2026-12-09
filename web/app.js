import {initializeJourney} from './journey-session.js?v=0.9.0';
import {initializeNational} from './national.js?v=0.9.1';
import {marineIndexCard,indexBadge} from './marine-index.js?v=0.9.0';
import {initializeTripForm} from './trip-form.js?v=0.9.0';
import {$,el,button,plainText} from './ui.js?v=0.9.0';
import {beginProgress,finishProgress,initializeProgress,readNDJSON,executionSummary,update as updateProgress} from './progress.js?v=0.9.1';
import {weatherCard} from './weather.js?v=0.9.1';
import {initializeMap,setMapPlan,showOnMap,showRouteSegment,highlightSlot} from './maps.js?v=0.9.0';
import {transfersFor,transferCard} from './journey-transfers.js?v=0.9.0';
import {initializeFerries} from './ferries.js?v=0.9.0';
import {initializeTransport} from './public-transport.js?v=0.9.0';
import {initializeTimetable} from './ferry-timetable.js?v=0.9.0';

const form=$('#trip-form');
let ferryPanel=null;
const state={history:[],plan:null,locked:[],excluded:[],busy:false,alternative:null,lastRequest:null,retryJourney:false};
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
form.elements.start_date.value=today;form.elements.start_date.min=today;
const tripForm=initializeTripForm(form);
const transportUI=initializeTransport(form),timetableUI=initializeTimetable(form);
const national=initializeNational(form);
api('/api/config').then(config=>{ferryPanel=initializeFerries(form,config);for(const island of config.islands||[]){const option=el('option',island.title);option.value=island.id;form.elements.island_id.append(option);}const option=form.elements.transport.querySelector('[value=transit]');option.textContent=config.mobility?.transit?'대중교통 + 도보 (지도 참고 경로)':'대중교통 + 도보 (조회 준비 필요)';option.title=config.mobility?.transit_reason||'조회 시점 참고 경로 · 여행일 시간표 미확인';}).catch(()=>{});
function status(text,error=false){$('#status').textContent=text;$('#status').className=error?'error':'';}
function busy(value){state.busy=value;document.querySelectorAll('button:not([data-always-enabled])').forEach(b=>b.disabled=value);journey.restrictions();}
const journey=initializeJourney({stream:streamRequest,display:displayResult,busy,status,isBusy:()=>state.busy});
function mutationButton(text,action){const b=button(text,()=>{if(!journey.blocked())action();});b.dataset.planMutation='';return b;}
function trip(){const f=new FormData(form);return {region:f.get('region'),start_date:f.get('start_date'),days:Number(f.get('days')),...tripForm.read(),activity:f.get('activity'),excluded_ids:state.excluded,locked:state.locked};}
async function api(path,body){const response=await fetch(path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});const data=await response.json();if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:'날짜·인원·고정 일정 등 입력 조건을 확인해 주세요.');return data;}
function edits(){const box=$('#edits');box.replaceChildren();if(state.locked.length||state.excluded.length){box.append(el('div',`고정 ${state.locked.length}개 · 제외 ${state.excluded.length}개`));box.append(button('다음 생성의 고정·제외 조건 초기화',()=>{state.locked=[];state.excluded=[];edits();status('다시 생성하면 초기화한 조건이 반영됩니다.');}));}}
function syncForm(plan){const previousDate=form.elements.start_date.value;national.selectRegion(plan.trip.region);state.locked=plan.trip.locked;state.excluded=plan.trip.excluded_ids;for(const key of ['region','start_date','days','adults','activity'])form.elements[key].value=plan.trip[key];tripForm.sync(plan.trip);if(previousDate!==plan.trip.start_date)national.refresh();edits();}
function photo(contentId){
  const value=state.plan?.media?.[contentId],figure=el('figure',undefined,'place-photo');
  const empty=()=>{figure.replaceChildren(el('div','사진 준비 중이거나 제공된 사진이 없어요.','photo-empty'));};
  if(value?.status!=='available'){empty();return figure;}
  const image=el('img');image.src=value.url;image.alt=value.title||'관광지 사진';image.loading='lazy';image.decoding='async';image.onerror=empty;
  figure.append(image);return figure;
}
function render(plan){
  $('#download-pdf').hidden=false;
  state.plan=plan;$('#empty').hidden=true;$('#result-title').textContent=`${plan.trip.region} · ${plan.trip.days}일의 바다`;const box=$('#plan');box.replaceChildren();
  if(plan.island_access){
    const a=plan.island_access,card=el('section',undefined,'island-access note');card.setAttribute('aria-label','섬 접근 확인 상태');
    card.append(el('h3',a.island+(a.mode==='ferry'?' · 왕복 배편 미확정':' · 교량 연결 관광')),el('p',a.note));
    if(a.mode==='ferry'){
      if(a.timetable){card.append(el('p',`KOMSA + TAGO API · ${a.timetable.rows.length}편 · 참고 왕복 조합 ${a.timetable.pair_count||0}개`,'api-summary'),
        button('여행일 배편 시간표(API) 확인',()=>timetableUI.show(plan.trip.region,plan.trip.start_date,a.timetable),'secondary'));}
      card.append(el('p',a.operation_note||'당일 운항정보 미조회'));
      if(a.as_of)card.append(el('p','공식 운항 기준: '+new Date(a.as_of).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})));
      if(a.rows.length){
        card.append(el('p',`관련 면허항로 ${a.matching_count}편 관측 · 아래 ${Math.min(6,a.rows.length)}편은 입출도 확정편이 아닙니다.`));
        const list=el('ul');for(const row of a.rows.slice(0,6))list.append(el('li',`${row.departure} ${row.vessel} · ${row.origin} 출항 · ${row.route} · ${row.operation||'미확인'}`));card.append(list);
      }
      card.append(button('오늘 배편 전체 확인',()=>ferryPanel?.show(a.office),'secondary'));
    }box.append(card);
  }
  const notices=el('details',undefined,'notices');notices.append(el('summary','검토용 초안 · 운영·연령·현장 조건 확인 필요'));plan.notices.forEach(t=>notices.append(el('p',t)));box.append(notices);
  if(plan.travel_index)box.append(marineIndexCard(plan.travel_index,{overall:true}));
  $('#undo').hidden=!plan.can_undo;$('#messages').classList.toggle('outdated',!!plan.explanation_outdated);
  if(plan.explanation_outdated)box.append(el('p','방문을 교체했습니다. 아래 AI 설명은 변경 전 일정을 기준으로 합니다.','explanation-note'));
  for(const day of plan.days){
    const section=el('section',undefined,'day'),title=el('h3',day.date,'day-title');title.append(el('span',day.marine.status==='available'?'해양예보 조회됨':day.marine.status==='stale'?'해양자료 갱신 필요':day.marine.status==='not_requested'?'관광 중심':'해당 날짜·권역 해양예보 없음'));section.append(title,weatherCard(day.weather,day.day_start||plan.trip.day_start,day.day_end||plan.trip.day_end));
    if(day.travel_index)section.append(marineIndexCard(day.travel_index));
    if(day.search_reference)section.append(el('p',`관광 탐색 기준: ${day.search_reference.title}. 주변 후보를 찾기 위한 기준점이며 숙소·실제 출발지가 아닙니다.`,'search-reference'));
    section.append(el('p',`관광·체험 ${day.actual_visits??'—'} / 요청 ${day.requested_visits??'—'}곳`,'forecast'));
    for(const warning of day.warnings||[])section.append(el('p',warning,'route-warning'));
    const transfers=transfersFor(day,plan.routes?.[day.date]);
    for(const item of day.items){
      if(transfers.has(item.slot_id))section.append(transferCard(transfers.get(item.slot_id),day.date,showRouteSegment,p=>transportUI.nearby(p)));
      const compact=['break','buffer','rest'].includes(item.kind),slot=el('div',undefined,'slot'+(compact?' compact':''));slot.append(el('div',item.start+'\n'+item.end,'time'));
      const card=el('article',undefined,'card slot-card '+item.kind);card.dataset.slot=item.slot_id;const info=el('div',undefined,'card-content');info.append(el('h4',item.title));
      if(item.kind==='locked')info.append(el('span','시간 고정됨','lock-badge'));
      if(item.rule_evidence){
        const fact=item.rule_evidence;
        info.append(el('p','장소 유형: '+({indoor:'실내 확인',outdoor:'야외 확인',mixed:'실내·야외 혼합'}[fact.environment]||'실내 여부 미확인'),'checks'));
        const hours=fact.visit_hours?.map(period=>period.join('~')).join(', ')||fact.visitor_hours||'미확인';
        info.append(el('p','운영시간 안내: '+hours,'checks'));
        const age=fact.min_age!=null?`최소 만 ${fact.min_age}세`:fact.audience_note||'미확인';
        info.append(el('p','이용 연령·동행 조건: '+age,'checks'));
        if(fact.source_url){
          const checked=fact.checked_at?` · ${new Date(fact.checked_at).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})} 확인`:'';
          const link=el('a',`장소 조건 출처${checked} ↗`);
          link.href=fact.source_url;link.target='_blank';link.rel='noopener noreferrer';info.append(link);
        }
      }
      if(item.cuisine_label)info.append(el('span','TourAPI 분류: '+item.cuisine_label,'food-badge'));
      if(item.food_details?.menu)info.append(el('p','대표 메뉴: '+plainText(item.food_details.menu)));
      if(item.food_details?.hours)info.append(el('p','안내 영업시간: '+plainText(item.food_details.hours)));
      if(item.food_details?.rest_days)info.append(el('p','안내 휴무: '+plainText(item.food_details.rest_days)));
      if(item.vessel)info.append(el('p',item.vessel));
      if(item.reason)info.append(el('p',item.reason));if(item.address)info.append(el('p',item.address));
      if(item.forecast){const forecast=el('div',undefined,'activity-index');forecast.append(el('span','갯벌체험지수'),indexBadge(item.forecast.totalIndex),el('p',`체험 가능 시간 ${item.forecast.mdftExprnBgngTm} ~ ${item.forecast.mdftExprnEndTm}`));info.append(forecast);}
      if(item.checks)info.append(el('p','확인 필요: '+item.checks.join(' · '),'checks'));
      const actions=el('div',undefined,'actions');
      if(item.lat!=null&&item.lon!=null){
        actions.append(button('지도에서 보기 ↗',()=>showOnMap(day.date,item.slot_id)));
        actions.append(button('주변 교통(API)',()=>transportUI.nearby(item)));
        card.tabIndex=0;
        card.addEventListener('mouseenter',()=>highlightSlot(item.slot_id,false));
        card.addEventListener('click',event=>{if(!event.target.closest('button,a'))showOnMap(day.date,item.slot_id);});
        card.addEventListener('keydown',event=>{if(event.target===card&&['Enter',' '].includes(event.key)){event.preventDefault();showOnMap(day.date,item.slot_id);}});
      }
      if(['tourism','marine'].includes(item.kind)||item.kind==='locked'&&item.original_kind){actions.append(mutationButton(item.kind==='locked'?'고정 해제':'시간 고정',()=>setLock(item)));}
      if(item.kind==='tourism')actions.append(mutationButton('다른 관광지로 바꾸기',()=>showAlternatives(day,item)));
      if(item.id&&item.kind!=='locked')actions.append(mutationButton('다음 일정에서 제외',()=>{if(!state.excluded.includes(item.id))state.excluded.push(item.id);edits();status('다음 생성에서 제외할 조건을 추가했습니다.');}));
      if(actions.childNodes.length)info.append(actions);card.append(info);
      if(!compact)card.append(photo(item.id));slot.append(card);section.append(slot);
    }
    for(const recommendation of day.food_recommendations||[]){if(!recommendation.candidates.length)continue;const details=el('details',undefined,'nearby-food');details.append(el('summary',`${recommendation.start} ${recommendation.kind==='cafe'?'주변 카페':'주변 식당'} 후보`));for(const candidate of recommendation.candidates){const row=el('div',undefined,'food-candidate');row.append(photo(candidate.id),el('p',candidate.title+' · '+candidate.cuisine_label+' · '+candidate.distance_km+'km (직선거리)'));details.append(row);}details.append(el('small','TourAPI 분류 기준 후보입니다. 실제 메뉴·영업시간·이동 경로·단체 수용 여부를 확인하세요.'));section.append(details);}
    box.append(section);
  }
  const credits=el('details',undefined,'photo-credits');credits.append(el('summary','사진 이용정보'));
  for(const value of Object.values(plan.media||{}).filter(v=>v.status==='available')){
    const row=el('p',value.title+' · '+value.source+' · ');
    const link=el('a',value.license==='Type3'?'공공누리 3유형':'공공누리 1유형');link.href=value.license_url;link.target='_blank';link.rel='noopener noreferrer';row.append(link);credits.append(row);
  }
  if(credits.childNodes.length>1)box.append(credits);
  box.append(el('p','자료 수집: '+plan.collected_at,'forecast'));$('#chat-panel').hidden=false;setMapPlan(plan);journey.restrictions();
}
async function setLock(item){if(state.busy)return;busy(true);try{const p=state.plan;const updated=await api(`/api/plans/${p.plan_id}/lock`,{revision:p.revision,slot_id:item.slot_id,locked:item.kind!=='locked'});syncForm(updated);render(updated);status(item.kind==='locked'?'고정을 해제했습니다.':'시간을 고정했습니다. 지도 좌표도 유지됩니다.');}catch(error){status(error.message,true);}finally{busy(false);}}
function showAlternatives(day,item){
  state.alternative={day:day.date,slot:item.slot_id};$('#alternative-target').textContent=`${item.title} · ${item.start}~${item.end}`;$('#alternative-status').textContent='';const list=$('#alternative-candidates');list.replaceChildren();
  const candidates=day.alternatives.filter(p=>!state.excluded.includes(p.id));
  if(!candidates.length)list.append(el('p','현재 선택할 수 있는 대체 후보가 없습니다.'));
  for(const candidate of candidates){const card=el('div',undefined,'alternative-card');card.append(photo(candidate.id));const b=button(candidate.title,()=>replace(candidate.id),'alternative-select');b.append(el('small',candidate.address||'주소 미확인'));card.append(b);list.append(card);}
  $('#alternatives-dialog').showModal();
}
async function replace(candidateId){if(state.busy)return;busy(true);$('#alternative-status').textContent='인접 도로 경로와 이동 여유 시간을 확인하고 있어요…';try{const p=state.plan;const result=await api(`/api/plans/${p.plan_id}/replace`,{revision:p.revision,slot_id:state.alternative.slot,candidate_id:candidateId});render(result);$('#alternatives-dialog').close();showOnMap(state.alternative.day,state.alternative.slot);status('선택한 방문만 교체했습니다. 지도·사진도 갱신했습니다.');}catch(error){$('#alternative-status').textContent=error.message;}finally{busy(false);}}
$('#alternatives-close').onclick=()=>$('#alternatives-dialog').close();
$('#download-pdf').onclick=async()=>{
  if(state.busy||!state.plan)return;const plan=state.plan;busy(true);status('현재 버전의 일정을 PDF로 준비하고 있어요…');
  try{
    const response=await fetch(`/api/plans/${plan.plan_id}/pdf?revision=${plan.revision}`);
    if(!response.ok){const data=await response.json();throw new Error(typeof data.detail==='string'?data.detail:'PDF를 생성하지 못했습니다.');}
    const url=URL.createObjectURL(await response.blob()),link=el('a');link.href=url;link.download=`바다결_${plan.trip.region}_${plan.trip.start_date}_r${plan.revision}.pdf`;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status('일정 PDF 다운로드를 요청했습니다. 브라우저 다운로드 목록에서 확인하세요.');
  }catch(error){status(error.message,true);}finally{busy(false);}
};
$('#undo').dataset.planMutation='';$('#chat-form button').dataset.planMutation='';
$('#undo').onclick=async()=>{if(state.busy||journey.blocked())return;busy(true);try{const p=state.plan;render(await api(`/api/plans/${p.plan_id}/undo`,{revision:p.revision}));status('직전 교체를 되돌렸습니다.');}catch(error){status(error.message,true);}finally{busy(false);}};
async function streamRequest(path,request,token){
  if(token)state.retryJourney=true;
  beginProgress();
  try{const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{'X-Journey-Token':token}:{})},body:JSON.stringify(request)});const result=await readNDJSON(response,event=>{
    if(event.type==='journey'){journey.remember(event);state.retryJourney=true;}
    updateProgress(event);
  });finishProgress(result);return result;}
  catch(error){finishProgress(null,true);throw error;}
}
async function aiRequest(request){
  state.lastRequest=request;
  state.retryJourney=false;
  if(request.trip){journey.prepare();return streamRequest('/api/journeys/stream',{trip:request.trip,use_ai:request.use_ai??true});}
  return streamRequest('/api/chat/stream',request);
}
function displayResult(data){
  journey.update(data);
  if(data.plan){syncForm(data.plan);render(data.plan);}
  $('#messages').replaceChildren(el('div',data.answer||'저장된 여행 진행입니다.','answer'));
  $('#chat-panel').hidden=false;
  $('#trace').textContent=(data.trace||[]).map(t=>`${t.tool}: ${t.status}`).join(' → ');
  if(data.execution)executionSummary(data.execution);
  if(data.recovery_saved===false){
    const previous=journey.hasTicket()?' 새로고침하면 이전 일정이 열립니다.':'';
    status('수정 초안을 표시했지만 복구 정보를 저장하지 못했습니다.'+previous,true);return;
  }
  if(data.journey?.status==='expired'){status(data.answer,true);return;}
  if(data.status==='waiting'){status('선택을 기다리고 있습니다. 위에서 진행 방법을 선택해 주세요.');return;}
  if(!data.plan){status(state.plan?'답변을 확인해 주세요. 기존 일정이 유지됩니다.':'답변과 처리 상태를 확인해 주세요.');return;}
  status(data.status==='ok'?'초안을 만들었습니다. 미확인 항목을 확인해 주세요.':'데이터 기반 초안과 처리 상태를 확인해 주세요.');
}
async function generate(useAI){
  if(state.busy||!form.reportValidity())return;busy(true);status('여행 조건을 검토하고 있습니다.');
  try{const input=trip();const message='입력한 여행 조건으로 검토용 일정을 만들어 주세요.';const data=await aiRequest({message,trip:input,use_ai:useAI});state.history=useAI?[{role:'user',content:message},{role:'assistant',content:data.answer}]:[];displayResult(data);}
  catch(error){status(error.message,true);}finally{busy(false);}
}
form.onsubmit=e=>{e.preventDefault();generate(true);};$('#rules').onclick=()=>generate(false);
initializeProgress(async()=>{if(state.busy)return;if(state.retryJourney&&journey.hasTicket()){$('#progress-dialog').close();await journey.restore();return;}if(!state.lastRequest)return;busy(true);try{const data=await aiRequest(state.lastRequest);displayResult(data);}catch(error){status(error.message,true);}finally{busy(false);}},()=>generate(false));
$('#chat-form').onsubmit=async e=>{
  e.preventDefault();if(state.busy||journey.blocked())return;const message=$('#chat-input').value;busy(true);status('수정 요청을 검토하고 있습니다…');$('#messages').append(el('div',message,'user-message'));
  try{const context=state.plan?`현재 여행 조건: ${JSON.stringify({...state.plan.trip,locked:state.locked,excluded_ids:state.excluded})}\n요청: ${message}`:message;const data=await aiRequest({message:context,history:state.history.slice(-6),locked:state.locked,excluded_ids:state.excluded});displayResult(data);state.history.push({role:'user',content:message},{role:'assistant',content:data.answer});$('#chat-input').value='';}
  catch(error){status(error.message,true);}finally{busy(false);}
};
initializeMap();
if(journey.hasTicket())journey.restore();
api('/api/health').then(d=>{
  const collected=d.tourism_collected_at?` · 수집 ${new Date(d.tourism_collected_at).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})}`:'';
  const label=d.tourism_status==='stale'?' · 갱신 필요':'';
  $('#health').textContent=d.places?`${d.scope==='coastal'?'전국':'인천'} 관광정보 ${d.places.toLocaleString('ko-KR')}건${collected}${label}`:'관광정보를 먼저 수집해 주세요.';
  $('#health-dot').style.color=d.tourism_status==='current'?'#308a68':'#a47d39';
}).catch(()=>{$('#health').textContent='관광정보 상태를 확인할 수 없습니다.';});
