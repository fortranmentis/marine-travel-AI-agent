import {el,button} from './ui.js?v=0.9.0';
import {indexBadge} from './marine-index.js?v=0.9.0';

const legacy=['영종·용유','강화','송도·도심'];
export function initializeNational(form){
  let data=null,sequence=0,pendingRegion=null;
  const province=form.elements.province,region=form.elements.region,date=document.querySelector('#outlook-date');
  const topProvince=document.querySelector('#outlook-province');
  date.value=form.elements.start_date.value;date.min=form.elements.start_date.min;
  const note=document.querySelector('#national-status'),cards=document.querySelector('#national-cards');
  function activities(){
    const local=legacy.includes(region.value);
    for(const option of form.elements.activity.options)if(['mudflat','beach'].includes(option.value))option.disabled=!local;
    if(!local&&['mudflat','beach'].includes(form.elements.activity.value))form.elements.activity.value='seatrip';
    const scope=data?.regions.find(r=>r.id===region.value);
    document.querySelector('#island-scope-note').hidden=!scope?.island_title;
    document.querySelector('#island-scope-note').textContent=scope?.island_title?`${scope.title} 시범 관광 범위: ${scope.island_title}. ${scope.access_mode==='ferry'?'일별 시작·마침은 섬 내 관광 시간입니다. 입출도·출발항 접근·숙박·차량 선적은 미확정이며 선택 이동수단은 섬 안에만 적용합니다.':'교량 연결 관광 범위이며 출발지 접근은 별도 확인합니다.'}`:'';
  }
  function populate(preferred=region.value){
    if(!data)return;
    topProvince.value=province.value;
    const rows=data.regions.filter(r=>province.value==='all'||r.province===province.value);
    region.replaceChildren();
    for(const r of rows){const option=el('option',r.title+(r.island_title?' · '+r.island_title+' 초안':'')+(r.planning_enabled?'':' · 자료 준비 필요'));option.value=r.id;option.disabled=!r.planning_enabled;region.append(option);}
    if(['all','인천'].includes(province.value))for(const name of legacy){const option=el('option',name+' · 인천 세부 권역');option.value=name;region.append(option);}
    if([...region.options].some(o=>o.value===preferred&&!o.disabled))region.value=preferred;
    else {const first=[...region.options].find(o=>!o.disabled);if(first)region.value=first.value;}
    activities();
  }
  function selectRegion(name){
    if(!data){pendingRegion=name;return;}
    const row=data?.regions.find(r=>r.id===name);
    if(row){province.value=row.province;populate(name);}
    else if(legacy.includes(name)){province.value='인천';populate(name);region.value=name;}
    render();
  }
  function render(){
    if(!data)return;
    const rows=data.regions.filter(r=>province.value==='all'||r.province===province.value);
    cards.replaceChildren();
    for(const row of rows){
      const article=el('article',undefined,'national-region-card');
      const head=el('div',undefined,'national-region-title');head.append(el('span',row.province),el('h3',row.title));article.append(head,indexBadge(row.outlook.grade,row.outlook.status));
      const periods=el('div',undefined,'national-periods');
      if(row.outlook.temporal_resolution==='daily')periods.append(el('span','일 단위 예보 · 오전·오후 구분 없음'));
      else for(const period of ['오전','오후']){const evidence=row.outlook.rows.find(r=>r.predcNoonSeCd===period);periods.append(el('span',period+' · '+(row.outlook.status==='stale'?'갱신 필요':evidence?.totalIndex||'자료 없음')));}article.append(periods);
      if(row.island_title)article.append(el('p',row.island_title+' · '+row.reason,'national-disabled'));
      if(row.planning_enabled){article.append(button(row.planning_mode==='island_draft'?'섬 내 일정 만들기':'이 권역으로 일정 만들기',()=>{selectRegion(row.id);form.scrollIntoView({behavior:'smooth',block:'start'});},'national-select'));}
      else article.append(el('p',row.reason,'national-disabled'));
      cards.append(article);
    }
    const available=data.regions.filter(r=>r.planning_enabled),conditional=available.filter(r=>r.planning_mode==='island_draft').length;
    document.querySelector('#national-count').textContent=`${data.regions.length}개 예보 권역 · 육상·교량 ${available.length-conditional}개 · 섬 내 초안 ${conditional}개`;
  }
  async function load(){
    const request=++sequence;date.value=form.elements.start_date.value;
    data=null;
    note.textContent='전국 바다여행지수를 조회하고 있어요.';
    cards.replaceChildren();
    try{
      const response=await fetch('/api/regions?date='+encodeURIComponent(date.value));
      if(!response.ok)throw new Error();
      const value=await response.json();if(request!==sequence)return;
      data=value;
      const selected=province.value;province.replaceChildren(new Option('전국 해안 권역','all'));
      for(const name of [...new Set(data.regions.map(r=>r.province))])province.append(new Option(name,name));
      province.value=[...province.options].some(o=>o.value===selected)?selected:'all';
      topProvince.replaceChildren(...[...province.options].map(o=>new Option(o.textContent,o.value)));
      if(pendingRegion){const preferred=pendingRegion;pendingRegion=null;selectRegion(preferred);}else{populate();render();}
      const collected=data.collected_at?` · 수집 ${new Date(data.collected_at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})}`:'';
      const outlook=data.forecast_status==='stale'?'바다여행지수 갱신이 필요합니다. 이 날짜에 사용할 수 있는 예보가 없습니다.'
        :data.forecast_status==='available'?`09~18시 비교 · 예보 ${data.available_forecast_regions}/${data.regions.length}개 권역`
        :'선택한 날짜에 사용할 수 있는 바다여행지수가 없습니다.';
      note.textContent=`${data.date} · ${outlook}${collected}`;
      const range=data.forecast_status==='stale'?'이전 수집본의 예보 날짜':'수집본의 예보 날짜';
      document.querySelector('#forecast-range').textContent=data.forecast_dates.length?`${range}: ${data.forecast_dates[0]} ~ ${data.forecast_dates.at(-1)}`:'';
    }catch{if(request!==sequence)return;data=null;cards.replaceChildren();document.querySelector('#forecast-range').textContent='';note.textContent='전국 예보를 불러오지 못했습니다. 데이터 수집·연결 상태를 확인해 주세요.';}
  }
  province.addEventListener('change',()=>{populate();render();});
  topProvince.addEventListener('change',()=>{province.value=topProvince.value;populate();render();});
  region.addEventListener('change',activities);
  form.elements.start_date.addEventListener('change',load);
  date.addEventListener('change',()=>{form.elements.start_date.value=date.value;form.elements.start_date.dispatchEvent(new Event('change',{bubbles:true}));});
  load();
  return {selectRegion,refresh:load};
}
