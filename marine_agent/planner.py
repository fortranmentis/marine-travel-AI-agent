import datetime as dt
import math
import os
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator
from . import providers, progress, regions
from .browser_transit import budgeted

REGIONS = list(regions.SPECS)


class Lock(BaseModel):
    model_config = ConfigDict(extra='forbid')
    date: dt.date
    start: str = Field(pattern=r'^(?:[01]\d|2[0-3]):[0-5]\d$')
    end: str = Field(pattern=r'^(?:[01]\d|2[0-3]):[0-5]\d$')
    title: str = Field(min_length=1, max_length=100)
    id: str | None = Field(default=None, max_length=20)
    lat: float | None = Field(default=None, ge=-90, le=90)
    lon: float | None = Field(default=None, ge=-180, le=180)
    original_kind: Literal['tourism', 'marine'] | None = None


class Trip(BaseModel):
    model_config = ConfigDict(extra='forbid')
    region: regions.RegionName = '영종·용유'
    start_date: dt.date
    days: int = Field(default=2, ge=1, le=3)
    adults: int = Field(default=2, ge=1, le=50)
    party_type: Literal['family', 'solo', 'couple', 'group'] = 'family'
    child_count: int | None = Field(default=None, ge=0, le=8)
    child_ages: list[int] = Field(default_factory=list, max_length=8)
    activity: Literal['seatrip', 'mudflat', 'beach', 'none'] = 'mudflat'
    transport: Literal['car', 'walk', 'transit'] = 'car'
    visits_per_day: int = Field(default=2, ge=1, le=6)
    cuisines: list[Literal['korean', 'chinese', 'japanese', 'western', 'other']] = Field(default_factory=list, max_length=5)
    cafes: bool = True
    pace: Literal['relaxed', 'normal', 'active'] = 'normal'
    daily_times: list['DayTime'] = Field(default_factory=list, max_length=3)
    island_id: str | None = Field(default=None, max_length=60)
    day_start: str = Field(default='09:00', pattern=r'^(?:[01]\d|2[0-3]):[0-5]\d$')
    day_end: str = Field(default='18:00', pattern=r'^(?:[01]\d|2[0-3]):[0-5]\d$')
    excluded_ids: list[str] = Field(default_factory=list, max_length=100)
    locked: list[Lock] = Field(default_factory=list, max_length=12)

    @model_validator(mode='after')
    def validate_trip(self):
        definition=regions.get(self.region)
        if definition.get('planning_mode') in ('island_draft','bridge') and self.island_id:
            raise ValueError('도서 권역의 관광 초안과 별도 검증 섬을 함께 지정할 수 없습니다.')
        if self.region not in regions.LEGACY and 'activity' not in self.model_fields_set:
            self.activity='seatrip'
        if not definition['planning_enabled'] and not self.island_id:
            raise ValueError('도서 권역은 예보 조회만 제공합니다. 검증된 왕복 배편 자료가 필요합니다.')
        if self.region not in regions.LEGACY and self.activity not in ('seatrip','none'):
            raise ValueError('전국 권역은 우선 바다여행지수 기반 관광 일정을 지원합니다.')
        if self.start_date < dt.datetime.now(providers.KST).date():
            raise ValueError('여행 시작일은 오늘 이후여야 합니다.')
        if any(age < 0 or age > 17 for age in self.child_ages):
            raise ValueError('자녀 나이는 0~17세로 입력하세요.')
        if self.island_id and self.days != 1:
            raise ValueError('섬 여행은 검증된 당일 왕복부터 지원합니다.')
        if self.child_count is None:
            self.child_count = len(self.child_ages)
        if self.child_count != len(self.child_ages):
            raise ValueError('자녀 인원수와 나이 입력 개수가 다릅니다.')
        if len({t.date for t in self.daily_times}) != len(self.daily_times):
            raise ValueError('일별 시간 날짜가 중복됩니다.')
        if any(not self.start_date <= t.date < self.start_date + dt.timedelta(days=self.days) for t in self.daily_times):
            raise ValueError('일별 시간 날짜가 여행 기간 밖입니다.')
        for offset in range(self.days):
            start, end = self.hours(self.start_date + dt.timedelta(days=offset))
            if minutes(end) <= minutes(start):
                raise ValueError('하루 마침은 시작보다 늦어야 합니다. 자정 넘김은 지원하지 않습니다.')
        for lock in self.locked:
            if not self.start_date <= lock.date < self.start_date + dt.timedelta(days=self.days):
                raise ValueError('고정 일정 날짜가 여행 기간 밖입니다.')
            start, end = self.hours(lock.date)
            if not minutes(start) <= minutes(lock.start) < minutes(lock.end) <= minutes(end):
                raise ValueError('고정 일정이 하루 여행 시간 밖이거나 역전되어 있습니다.')
        for i, lock in enumerate(self.locked):
            if any(other.date == lock.date and overlaps(minutes(lock.start), minutes(lock.end), minutes(other.start), minutes(other.end))
                   for other in self.locked[i + 1:]):
                raise ValueError('고정 일정 시간이 겹칩니다.')
        return self

    def hours(self, date):
        value = next((t for t in self.daily_times if t.date == date), None)
        return (value.start, value.end) if value else (self.day_start, self.day_end)


class DayTime(BaseModel):
    model_config = ConfigDict(extra='forbid')
    date: dt.date
    start: str = Field(pattern=r'^(?:[01]\d|2[0-3]):[0-5]\d$')
    end: str = Field(pattern=r'^(?:[01]\d|2[0-3]):[0-5]\d$')


def minutes(value):
    h, m = str(value).split(':')[:2]
    return int(h) * 60 + int(m)


def hhmm(value):
    return f'{value // 60:02d}:{value % 60:02d}'


def overlaps(a, b, c, d):
    return a < d and c < b


def in_region(lat, lon, region):
    if region == '영종·용유':
        return 37.38 <= lat <= 37.57 and 126.34 <= lon <= 126.62
    if region == '강화':
        return 37.58 <= lat <= 37.86 and 126.25 <= lon <= 126.55
    if region == '송도·도심':
        return 37.35 <= lat <= 37.57 and 126.60 <= lon <= 126.83
    return False


def coords(row, marine=False):
    try:
        lat, lon = float(row['lat' if marine else 'mapy']), float(row['lot' if marine else 'mapx'])
        return (lat, lon) if math.isfinite(lat) and math.isfinite(lon) and 33 <= lat <= 39 and 124 <= lon <= 132 else None
    except (KeyError, ValueError, TypeError):
        return None


def distance(a, b):
    lat1, lon1, lat2, lon2 = map(math.radians, (*a, *b))
    v = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2
    return 6371 * 2 * math.asin(min(1, math.sqrt(v)))


def tourism_candidates(region, keyword='', limit=30):
    from .attractions import eligible
    regions.get(region)
    c = providers.catalog()
    rows = [p for p in c['places'] if regions.matches(p, region, c)
            and eligible(p) and keyword.casefold() in p['title'].casefold()]
    if region not in regions.LEGACY:
        rows=[p for p in rows if not any(word in p['title'] for word in
              ('유람선','크루즈','여객선','요트','스쿠버','낚시','서핑','카약','패들보드','수상레저'))]
    return [dict(id=str(p['contentid']), title=p['title'], address=p.get('addr1'),
                 lat=coords(p)[0], lon=coords(p)[1], content_type=str(p['contenttypeid']),
                 family_suitability='unverified', operating_hours='unverified', source='TourAPI') for p in rows[:limit]]


def marine_conditions(region, activity, date):
    dt.date.fromisoformat(date)
    c = providers.catalog()
    data = c['marine'].get(activity, {})
    definition=regions.get(region)
    rows = [r for r in data.get('rows', []) if
            (r.get('sareaDtlNm') == definition['forecast_area'] if activity == 'seatrip' else
             coords(r, True) and in_region(*coords(r, True), region))
            and str(r.get('predcYmd', '')).replace('-', '') == date.replace('-', '')]
    collected=data.get('collected_at',c['collected_at'])
    stale = dt.datetime.fromisoformat(collected).date() != dt.datetime.now(providers.KST).date()
    return dict(status='stale' if stale else ('available' if rows else 'no_forecast'), rows=rows,
                collected_at=collected, source=data.get('source'),
                spatial_match='exact selected forecast region; not a venue forecast' if activity == 'seatrip' else 'regional bounding box; no point-to-point forecast transfer',
                warning='지수는 현장 운영·통제 여부나 어린이 이용 가능 여부를 보장하지 않습니다.')


def eligible_marine(row):
    return row.get('totalIndex') in ('매우좋음', '좋음') and row.get('opnStat') != '폐장'


def validate_schedule(days):
    for day in days:
        slots = sorted(day['items'], key=lambda r: r['start'])
        for slot in slots:
            if minutes(slot['start']) >= minutes(slot['end']):
                raise ValueError('Invalid schedule interval')
        for a, b in zip(slots, slots[1:]):
            if minutes(a['end']) > minutes(b['start']):
                raise ValueError('Schedule overlap')
    return True


def major_visit(item):
    return item['kind'] in ('tourism', 'marine') or item['kind'] == 'locked' and item.get('original_kind') in ('tourism', 'marine')


def summarize_plan(plan):
    """Describe the structured result without introducing travel claims."""
    days = plan['days']
    visits = ', '.join(f"{day['date']} {day['actual_visits']}/{day['requested_visits']}곳" for day in days)
    lines = [f"{plan['trip']['region']} 검토용 초안입니다. 관광·체험 배치: {visits}."]
    if any(day['actual_visits'] < day['requested_visits'] for day in days):
        lines.append('요청보다 방문이 적은 날짜의 제약은 일정 카드에서 확인할 수 있습니다.')
    if (plan.get('island_access') or {}).get('mode') == 'ferry':
        lines.append('섬 내 일정입니다. 왕복 배편과 항구 접근은 미확정입니다.')
    lines.append('장소별 운영·동행 조건과 날씨 확인 범위는 일정 카드에 표시했습니다.')
    return ' '.join(lines)


@budgeted
def build_plan(trip):
    if isinstance(trip, dict):
        trip = Trip.model_validate(trip)
    from . import travel, islands, rules
    from .mobility import route_between
    island = islands.resolve(trip.island_id) if trip.island_id else None
    progress.emit('data', '선택 권역의 관광 후보와 바다여행예보를 확인하고 있어요.')
    c = providers.catalog()
    gateway=regions.gateway(trip.region,c) if trip.region not in regions.LEGACY and not island else None
    if trip.region not in regions.LEGACY and not island and gateway is None:
        raise ValueError('관광 탐색 기준점이 준비되지 않았습니다. 전국 관광정보를 수집하세요.')
    candidates = [p for p in tourism_candidates(trip.region, limit=200) if p['id'] not in trip.excluded_ids]
    reviews = rules.reviewed_venues()
    pace = rules.profile(trip)
    if island:
        candidates = islands.candidates(island, trip.excluded_ids)
    if not candidates:
        raise ValueError('해당 권역에 사용할 관광 후보가 없습니다. 먼저 데이터를 수집하세요.')
    if regions.get(trip.region).get('island_title') and any(
        not any((lock.id==p['id'] if lock.id else lock.title==p['title']) for p in candidates) for lock in trip.locked):
        raise ValueError('도서 초안의 고정 방문은 선택한 섬의 관광 후보에서 지정해 주세요.')
    locked_titles = {lock.title for lock in trip.locked}
    used = {p['id'] for p in candidates if p['title'] in locked_titles or p['id'] in {l.id for l in trip.locked}}
    days, marine_used = [], False
    source_age = dt.datetime.now(providers.KST) - dt.datetime.fromisoformat(c.get('tourism_collected_at',c['collected_at']))
    if source_age > dt.timedelta(days=8 if c.get('tourism_collected_at') else 1):
        raise ValueError('관광정보 유효기간이 지났습니다. 관광정보 수집을 다시 실행하세요.' if c.get('tourism_collected_at') else '데이터가 24시간 이상 지났습니다. 데이터 수집을 다시 실행하세요.')
    prepared = {}
    for offset in range(trip.days):
        date = trip.start_date + dt.timedelta(days=offset)
        progress.emit('data', f'{date.month}월 {date.day}일 날씨와 해양 활동 시간을 조회하고 있어요.', event='activity')
        conditions = marine_conditions(trip.region, trip.activity, date.isoformat()) if trip.activity != 'none' else dict(status='not_requested', rows=[])
        weather = dict(status='unavailable', warnings_checked=False)
        try:
            weather = providers.weather_for_place(gateway['id'] if gateway else candidates[0]['id'], date.isoformat())
        except Exception:
            pass
        prepared[offset] = (conditions, weather)
    progress.emit('data', '예보·관광 자료 조회를 마쳤어요.', state='completed')
    progress.emit('schedule', '바다여행지수와 이동·식사·고정 일정을 비교하고 있어요.' if trip.activity=='seatrip' else '갯벌체험 가능 시간과 점심·고정 일정을 비교하고 있어요.')
    for offset in range(trip.days):
        date = trip.start_date + dt.timedelta(days=offset)
        day_start, day_end = trip.hours(date)
        ferry = islands.day_crossings(island, date.isoformat(), day_start, day_end) if island else None
        if ferry:
            day_start, day_end = ferry['island_start'], ferry['island_end']
        ground_mode = 'walk' if island else trip.transport
        outlook=travel.sea_outlook('island' if island else trip.region,date.isoformat(),*trip.hours(date))
        items = [dict(kind='locked', title=l.title, start=l.start, end=l.end, source='사용자 고정 일정',
                      id=l.id, lat=l.lat, lon=l.lon, original_kind=l.original_kind)
                 for l in trip.locked if l.date == date]
        for item in items:
            match = next((p for p in candidates if (item.get('id') and p['id'] == item['id']) or p['title'] == item['title']), None)
            if match:
                item.update(id=match['id'], lat=match['lat'], lon=match['lon'], original_kind='tourism')
        conditions, weather = prepared[offset]
        rejected = set()
        if island:
            conditions = dict(status='not_requested', rows=[])
            if any(i['start'] < day_start or i['end'] > day_end for i in items):
                raise ValueError('고정 일정이 왕복 여객선의 섬 체류시간 밖입니다.')
        if trip.activity == 'mudflat' and not marine_used and conditions['status'] == 'available':
            for row in conditions['rows']:
                if not eligible_marine(row):
                    continue
                if trip.activity == 'beach':
                    # No swimming slot without site-level operating and age checks.
                    continue
                try:
                    begin = max(minutes(row['mdftExprnBgngTm']) + 30, minutes(day_start) + 30)
                    latest_end = min(minutes(row['mdftExprnEndTm']) - 30, minutes(day_end) - 30)
                except (KeyError, ValueError):
                    continue
                # Preserve lunch and one-hour buffers around fixed reservations.
                blocked = [(minutes(i['start']) - 60, minutes(i['end']) + 60) for i in items] + [(720, 780)]
                starts = [s for s in range(begin, latest_end - 59, 10)
                          if not any(overlaps(s - 30, s + 90, a, b) for a, b in blocked)]
                if not starts:
                    continue
                begin, end = starts[0], starts[0] + 60
                forecasts = weather.get('forecasts', {})
                adverse = any(begin <= minutes(t[:2] + ':' + t[2:]) < end and
                              (str(v.get('PTY', '0')) != '0' or float(v.get('WSD', 0)) >= 8)
                              for t, v in forecasts.items())
                if adverse:
                    continue
                lat, lon = coords(row, True)
                items.extend([
                    dict(kind='buffer', title='체험 준비·현장 확인', start=hhmm(begin - 30), end=hhmm(begin)),
                    dict(kind='marine', title=row['mdftExpcnVlgNm'] + ' 갯벌체험 후보', start=hhmm(begin), end=hhmm(end),
                         lat=lat, lon=lon, forecast=row, source=conditions['source'],
                         reason='좋음 이상 지수와 예보상 체험 시간 범위 안에 배치',
                         checks=['현장 통제·특보', '체험장 운영·예약', '자녀 이용 연령', '입장·퇴장 시간']),
                    dict(kind='buffer', title='환복·휴식', start=hhmm(end), end=hhmm(end + 30))])
                marine_used = True
                break
        # Explicit lunch; skip when a user reservation already occupies the interval.
        lunch = max(720, minutes(day_start))
        if lunch + 60 <= min(840, minutes(day_end)) and not any(overlaps(lunch, lunch + 60, minutes(i['start']), minutes(i['end'])) for i in items):
            items.append(dict(kind='break', title='점심·휴식 (장소 미정)', start=hhmm(lunch), end=hhmm(lunch + 60)))
        dinner = max(1080, minutes(day_start))
        if dinner + 60 <= min(1200, minutes(day_end)) and not any(overlaps(dinner, dinner + 60, minutes(i['start']), minutes(i['end'])) for i in items):
            items.append(dict(kind='break', title='저녁·휴식 (장소 미정)', start=hhmm(dinner), end=hhmm(dinner + 60)))
        last_point = next(((i['lat'], i['lon']) for i in items if i.get('lat') is not None and i.get('lon') is not None), (gateway['lat'],gateway['lon']) if gateway else None)
        count = 0
        tourism_budget = max(0, trip.visits_per_day - sum(major_visit(i) for i in items))
        visit_minutes = pace['visit_minutes']
        for start in range(max(minutes(day_start), minutes(day_start) + (60 if ground_mode == 'car' else 15)), minutes(day_end) - visit_minutes + 1, 30):
            if count >= tourism_budget:
                break
            end = start + visit_minutes
            if any(overlaps(start - 60, end + 60, minutes(i['start']), minutes(i['end'])) for i in items if i['kind'] != 'break'):
                continue
            if any(overlaps(start, end, minutes(i['start']), minutes(i['end'])) for i in items):
                continue
            if any(i['kind'] in ('tourism','marine','locked') and overlaps(start-pace['rest_minutes'],end+pace['rest_minutes'],minutes(i['start']),minutes(i['end'])) for i in items):
                continue
            available = [p for p in candidates if p['id'] not in used and (last_point is None or distance(last_point, (p['lat'], p['lon'])) <= (2 if ground_mode == 'walk' else 12))]
            if not available:
                continue
            evaluated = [(p,rules.assess(p,trip,date.isoformat(),start,end,weather,reviews,ground_mode)) for p in available]
            for _,check in evaluated: rejected.update(check['codes'])
            assessments = {p['id']:check for p,check in evaluated}
            available = [p for p,check in evaluated if check['allowed']]
            available.sort(key=lambda p: (assessments[p['id']]['rank'],0 if outlook.get('grade') in ('나쁨','매우나쁨') and p.get('content_type')=='14' else 1,
                                         distance(last_point, (p['lat'], p['lon'])) if last_point else 0, p['title']))
            place = None
            for proposed in available[:12]:
                if gateway:
                    access=route_between(gateway,proposed,'car')
                    if access['status'] != 'available':
                        continue
                ordered = sorted([i for i in items if i.get('lat') is not None], key=lambda i: i['start'])
                neighbors = [(i, proposed, start - minutes(i['end'])) for i in ordered if minutes(i['end']) <= start][-1:]
                neighbors += [(proposed, i, minutes(i['start']) - end) for i in ordered if minutes(i['start']) >= end][:1]
                if ferry:
                    if not [i for i in ordered if minutes(i['end']) <= start]:
                        neighbors.append((ferry['port'], proposed, start - minutes(day_start)))
                    if not [i for i in ordered if minutes(i['start']) >= end]:
                        neighbors.append((proposed, ferry['port'], minutes(day_end) - end))
                feasible = True
                for a, b, gap in neighbors:
                    lower = end if a is proposed else minutes(a.get('end', day_start))
                    upper = start if b is proposed else minutes(b.get('start', day_end))
                    gap -= sum(max(0, min(upper, minutes(i['end'])) - max(lower, minutes(i['start'])))
                               for i in items if i is not a and i is not b)
                    route = route_between(a, b, ground_mode)
                    if route['status'] != 'available' or route['duration_s'] > max(0,gap-pace['route_buffer_minutes']) * 60:
                        rejected.add('route_unavailable' if route['status'] != 'available' else 'route_time')
                        feasible = False
                        break
                if feasible and not rules.walk_fits([*items,dict(proposed,start=hhmm(start),end=hhmm(end))],trip,weather,ground_mode):
                    rejected.add('walk_budget')
                    feasible = False
                if feasible:
                    place = proposed
                    break
            if place is None:
                continue
            used.add(place['id'])
            last_point = (place['lat'], place['lon'])
            items.append(dict(place, kind='tourism', start=hhmm(start), end=hhmm(end), source=c['tourism_source'],
                              rule_evidence=assessments[place['id']],
                              reason='시간대별 날씨·확인된 이용 조건·이동 여유를 비교한 관광 후보; 방문 시간은 가정값', checks=['운영시간·휴무', '동행 이용 조건', '실제 경로·이동시간']))
            if pace['rest_minutes'] and end+pace['rest_minutes']<=minutes(day_end) and not any(overlaps(end,end+pace['rest_minutes'],minutes(i['start']),minutes(i['end'])) for i in items):
                items.append(dict(kind='rest',title='이동 준비·휴식',start=hhmm(end),end=hhmm(end+pace['rest_minutes'])))
            count += 1
            if count >= tourism_budget:
                break
        if ferry:
            items.extend(ferry['items'])
        alternatives = [p for p in candidates if p['id'] not in used][:6]
        days.append(dict(date=date.isoformat(), items=sorted(items, key=lambda i: i['start']), marine=conditions,
                         weather=weather, alternatives=alternatives,
                         day_start=trip.hours(date)[0], day_end=trip.hours(date)[1], transport='walk' if island else trip.transport,
                         travel_index=outlook,
                         requested_visits=trip.visits_per_day,
                         actual_visits=sum(major_visit(i) for i in items),
                         warnings=[], search_reference=gateway,
                         alternative_note='같은 권역의 대체 후보입니다. 실내 여부·운영시간·가족 적합성은 개별 확인 필요'))
        rules.explain(days[-1],trip,reviews,rejected)
    for day in days:
        if source_age > dt.timedelta(days=7):day['warnings'].append('관광정보 수집 후 7일이 지났습니다. 운영정보와 최신 관광정보 갱신을 확인하세요.')
        if not island:
            travel.add_food(day, trip)
        if day['actual_visits'] < day['requested_visits']:
            day['warnings'].append(f"요청한 {day['requested_visits']}곳 중 {day['actual_visits']}곳을 배치했습니다. 시간·경로·후보가 부족한 방문은 억지로 추가하지 않았습니다.")
        if trip.activity == 'seatrip':
            grade=day['travel_index'].get('grade')
            if grade in ('나쁨','매우나쁨'):
                day['warnings'].append(f'바다여행지수 {grade}: 해상 활동은 배치하지 않고 문화시설 후보를 우선했습니다. 실내 여부·운영시간·육상 날씨는 별도 확인하세요.')
            elif not grade:
                day['warnings'].append('여행 시간대 바다여행지수를 확보하지 못했습니다. 해양 활동 가능 여부를 판단하지 않고 관광 초안만 제공합니다.')
        if trip.transport == 'transit':
            day['warnings'].append('대중교통은 조회 시점의 참고 경로입니다. 여행일 출발시각·막차·배차는 미확인입니다. 경로 미확보 구간은 원본 지도에서 확인하세요.')
        day['alternatives'] = [p for p in candidates if p['id'] not in used][:6]
    validate_schedule(days)
    progress.emit('schedule', '시간대별 날씨·장소 조건·도보 부담과 고정 일정을 확인했어요.', state='completed')
    from .island_drafts import access_info
    access=access_info(trip.region,trip.start_date.isoformat())
    if access:
        for day in days:
            day['warnings'].insert(0,access['note'])
            if trip.days>1 and access['mode']=='ferry':
                day['warnings'].append('섬 숙박·입도일·출도일의 왕복 시간은 미확정입니다. 섬 내 일정만 제공합니다.')
        progress.emit('data','섬 관광 범위와 배편 확인 상태를 구분했어요.',state='completed')
    return dict(status='conditional_island' if access and access['mode']=='ferry' else 'provisional',
                island_access=access,trip=trip.model_dump(mode='json'), days=days, travel_index=travel.overall_outlook(days),
                generated_at=dt.datetime.now(providers.KST).isoformat(), collected_at=c['collected_at'],
                marine_scheduled=marine_used,
                notices=['검토용 초안입니다. 특보·현장 통제·체험장 운영·자녀 연령 조건은 미확인입니다.',
                         '이동수단별 조회 결과를 확인하세요. 대중교통·여객선은 별도 데이터 연결과 운항 확인이 필요합니다.',
                         '초기 방문 배치는 직선거리와 이동·휴식 가정을 사용합니다. 지도에 표시된 도로 경로·시간과 여유 시간 경고를 확인하세요.',
                         '바다여행지수는 선택한 해상 권역의 전망입니다. 육상 관광·안전·여객선 운항을 판정하지 않습니다.',
                         '예보 없음·나쁨·폐장·보통 지수는 체험 추천 근거로 사용하지 않습니다.',
                         '해수욕은 개장·연령·현장 조건 검증 전까지 자동 배치하지 않습니다.'])
