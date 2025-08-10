import React, { useMemo, useState } from 'react'

// Toggle corner illustrations
const SHOW_ILLUS = false;

// Final Sapporo (paks_h) build: chapter boxes, themed corner illustrations, Susukino eats,
// Tips = "공항 → 스스키노", Day2: Junpei lunch & Yuuhi dinner, Day4: Cafe/Lunch/Depart
// NOTE: Avoid template literals in dayFlows titles to be extra safe for Vercel build.

const encode = (s) => encodeURIComponent(s)

const gmaps = {
  place: (q) => `https://www.google.com/maps/search/?api=1&query=${encode(q)}`,
  dir: (origin, destination, waypoints = [], travel = 'transit') => {
    const base = `https://www.google.com/maps/dir/?api=1`
    const wp = waypoints.length ? `&waypoints=${encode(waypoints.join('|'))}` : ''
    return `${base}&origin=${encode(origin)}&destination=${encode(destination)}&travelmode=${travel}${wp}`
  },
}

const originDefault = 'Sapporo Excel Hotel Tokyu'

const L = {
  ko: {
    headerMini: 'Sapporo · 3박4일 · paks_h',
    nav: { overview:'숙소', itinerary:'일정·동선', eats:'맛집', tours:'투어', tips:'팁' },
    title: '삿포로 3박4일 일정',
    subtitle: 'paks_h의 동선과 맛집 추천',
    viewHotel: '숙소 보기',
    hotelMap: '호텔 지도',
    originLabel: '출발지(경로 계산용)',
    toAirport: '공항 경로',
    toStation: '삿포로역 경로',
    itineraryTitle: '일정 & 동선',
    itinerarySub: '장소·시간·링크를 타임라인으로 간결하게',
    routeOpen: 'Google 지도 경로 열기',
    routeCopy: '링크 복사',
    eatsTitle: '핵심 맛집 (스스키노역 인근)',
    eatsSub: '가장 유명한 곳 위주',
    toursTitle: '투어 · 예약',
    tipsTitle: '팁',
    tipSection: '신치토세 공항 → 스스키노 가는 2가지',
    recommend: '추천: 피크시간엔 열차',
    train: '① 열차 (JR 공항열차 + 지하철)',
    bus: '② 공항버스 (중앙버스/북都교통)',
    routeTrain: '경로(열차)',
    routeBus: '경로(버스)',
    timetable: '시간표(영문)',
    fare: '요금/정류장 안내',
    icsTitle: '캘린더 추가 (.ics)',
    startDate: '여행 시작일',
    addCalendar: '전체 일정 .ics 저장',
    themeLight: '라이트',
    themeDark: '다크',
  },
  en: {
    headerMini: 'Sapporo · 3N4D · paks_h',
    nav: { overview:'Stay', itinerary:'Plan · Route', eats:'Eats', tours:'Tours', tips:'Tips' },
    title: 'Sapporo 3N4D',
    subtitle: 'paks_h’s routes & eateries',
    viewHotel: 'View Hotel',
    hotelMap: 'Hotel Map',
    originLabel: 'Origin (for route)',
    toAirport: 'To Airport',
    toStation: 'To Sapporo Station',
    itineraryTitle: 'Itinerary & Routes',
    itinerarySub: 'Timeline with places & links',
    routeOpen: 'Open Google Route',
    routeCopy: 'Copy Link',
    eatsTitle: 'Must-eats near Susukino',
    eatsSub: 'Famous places prioritized',
    toursTitle: 'Tours · Booking',
    tipsTitle: 'Tips',
    tipSection: 'Two ways: CTS Airport → Susukino',
    recommend: 'Tip: Train during peak hours',
    train: '① Train (JR Airport + Subway)',
    bus: '② Airport Bus',
    routeTrain: 'Route (Train)',
    routeBus: 'Route (Bus)',
    timetable: 'Timetable (EN)',
    fare: 'Fare/Stops',
    icsTitle: 'Add to Calendar (.ics)',
    startDate: 'Start Date',
    addCalendar: 'Save All Days .ics',
    themeLight: 'Light',
    themeDark: 'Dark',
  },
  ja: {
    headerMini: '札幌 · 3泊4日 · paks_h',
    nav: { overview:'宿泊', itinerary:'日程・動線', eats:'グルメ', tours:'ツアー', tips:'ヒント' },
    title: '札幌 3泊4日',
    subtitle: 'paks_h のルートとグルメ',
    viewHotel: '宿を見る',
    hotelMap: 'ホテル地図',
    originLabel: '出発地(経路用)',
    toAirport: '空港へ',
    toStation: '札幌駅へ',
    itineraryTitle: '日程 & ルート',
    itinerarySub: 'タイムラインで簡潔に',
    routeOpen: 'Google ルートを開く',
    routeCopy: 'リンクをコピー',
    eatsTitle: '必食（すすきの周辺）',
    eatsSub: '有名店中心',
    toursTitle: 'ツアー・予約',
    tipsTitle: 'ヒント',
    tipSection: '新千歳空港 → すすきの（2通り）',
    recommend: 'ピーク時は電車がおすすめ',
    train: '① 電車（JR空港快速＋地下鉄）',
    bus: '② 空港バス',
    routeTrain: '経路（電車）',
    routeBus: '経路（バス）',
    timetable: '時刻表（英語）',
    fare: '運賃/停留所',
    icsTitle: 'カレンダー追加 (.ics)',
    startDate: '開始日',
    addCalendar: '全日程 .ics 保存',
    themeLight: 'ライト',
    themeDark: 'ダーク',
  },
}


const EXT = {
  hotel: {
    name: '삿포로 엑셀 호텔 도큐',
    agoda: 'https://www.agoda.com/ko-kr/sapporo-excel-hotel-tokyu/hotel/sapporo-jp.html?cid=1719676',
    map: gmaps.place('Sapporo Excel Hotel Tokyu'),
    addr: '〒064-0808 北海道札幌市中央区南8条西5丁目420',
  },
  tours: {
    biei: { name: '흰그림자 투어 (비에이/후라노)', link: 'https://www.whiteshadowtour.co.kr/tour/TourView?code=1683532114' },
    otaru: { name: '라쿠투어 (샤코탄 & 오타루)', link: 'https://smartstore.naver.com/rakutour/products/10149171855' },
  },
  eats: {
    crab: { name: '氷雪の門 (Hyosetsu no Mon) · 게요리', site: 'https://www.hyosetsu.co.jp/', map: gmaps.place('Hyosetsu no Mon Susukino'), area: 'Susukino' },
    soupcurry: { name: 'GARAKU Soup Curry (가라쿠)', site: 'https://s-garaku.com/', map: gmaps.place('Soup Curry GARAKU Susukino'), area: 'Susukino' },
    jingisukan: { name: 'ジンギスカン ゆうひ (Yuuhi) · 징키스칸', site: '', map: gmaps.place('ジンギスカン ゆうひ すすきの'), area: 'Susukino' },
    kaisendon: { name: '海味 はちきょう 本店 (Hachikyo) · 해산물/이쿠라동', site: 'https://www.hachikyo.com/', map: gmaps.place('Hachikyo Honten Susukino'), area: 'Susukino' },
    izakaya: { name: '炭火居酒屋 炎(えん) · 노미호다이', site: 'https://www.hotpepper.jp/strJ000981454/', map: gmaps.place('炭火居酒屋 炎 すすきの'), area: 'Susukino' },
  },
}

// ---- Corner illustrations (subtle SVGs) ----
const IllusHotel = ({ className='' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect x="8" y="18" width="48" height="38" rx="6" className="fill-white/70 stroke-sky-300" strokeWidth="1.5"/>
    {[...Array(4)].map((_,i)=>(
      <rect key={i} x={14+i*10} y="24" width="8" height="8" rx="2" className="fill-sky-50 stroke-sky-200" strokeWidth="1"/>
    ))}
    <rect x="28" y="46" width="8" height="10" rx="1.5" className="fill-sky-100 stroke-sky-300" strokeWidth="1"/>
  </svg>
)
const IllusPlane = ({ className='' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M6 40l52-16-8 14-20 6 6 8-6 2-8-10-10 2 4-6z" className="fill-white/70 stroke-violet-300" strokeWidth="1.5"/>
  </svg>
)
const IllusFood = ({ className='' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M10 30a22 12 0 1 0 44 0H10z" className="fill-white/70 stroke-amber-300" strokeWidth="1.5"/>
    <path d="M20 46h24" className="stroke-amber-300" strokeWidth="1.5" />
  </svg>
)
const IllusCalendar = ({ className='' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect x="10" y="12" width="44" height="40" rx="6" className="fill-white/70 stroke-rose-300" strokeWidth="1.5"/>
    <path d="M18 10v10M46 10v10M10 24h44" className="stroke-rose-300" strokeWidth="1.5"/>
  </svg>
)
const IllusLight = ({ className='' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M32 10a16 16 0 0 0-8 30v6h16v-6a16 16 0 0 0-8-30z" className="fill-white/70 stroke-emerald-300" strokeWidth="1.5"/>
    <path d="M26 54h12" className="stroke-emerald-300" strokeWidth="1.5"/>
  </svg>
)

// ---- Small icons for Chapter labels ----
const IconCalendar = ({ className='' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="3" className="fill-white stroke-current" strokeWidth="1.5"/>
    <path d="M8 2v4M16 2v4M3 9h18" className="stroke-current" strokeWidth="1.5" fill="none"/>
  </svg>
)
const IconBowl = ({ className='' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M4 10a8 8 0 0 0 16 0H4Z" className="fill-white stroke-current" strokeWidth="1.5"/>
    <path d="M7 18h10" className="stroke-current" strokeWidth="1.5" fill="none"/>
  </svg>
)
const IconBus = ({ className='' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="4" y="5" width="16" height="11" rx="2" className="fill-white stroke-current" strokeWidth="1.5"/>
    <circle cx="8" cy="17" r="1.5" className="fill-current"/>
    <circle cx="16" cy="17" r="1.5" className="fill-current"/>
  </svg>
)
const IconLight = ({ className='' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11Z" className="fill-white stroke-current" strokeWidth="1.5"/>
    <path d="M10 20h4" className="stroke-current" strokeWidth="1.5" fill="none"/>
  </svg>
)

const IconIG = ({ className='' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" className="fill-white/0 stroke-white" strokeWidth="1.5"/>
    <circle cx="12" cy="12" r="4.5" className="fill-white/0 stroke-white" strokeWidth="1.5"/>
    <circle cx="17.5" cy="6.5" r="1.2" className="fill-white"/>
  </svg>
)

// ---- UI primitives ----
const Card = ({ children, className = '' }) => (
  <div className={'relative overflow-hidden rounded-2xl border bg-white p-5 md:p-6 shadow-[0_8px_28px_rgba(0,0,0,.06)] ' + className}>{children}</div>
)

const ChapterBox = ({ label, color='sky', icon }) => {
  const c = {
    rose: 'bg-rose-50 border-rose-200 text-rose-700',
    sky: 'bg-sky-50 border-sky-200 text-sky-700',
    amber: 'bg-amber-50 border-amber-200 text-amber-700',
    violet: 'bg-violet-50 border-violet-200 text-violet-700',
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  }[color]
  return (
    <div className={'flex items-center gap-2 px-3 py-2 rounded-xl border ' + c}>
      {icon}
      <span className="text-sm font-semibold">{label}</span>
    </div>
  )
}

const Badge = ({ children, color='sky' }) => {
  const cMap = {
    sky: 'bg-sky-50 text-sky-700 border border-sky-100',
    rose:'bg-rose-50 text-rose-700 border border-rose-100',
    amber:'bg-amber-50 text-amber-700 border border-amber-100',
    violet:'bg-violet-50 text-violet-700 border border-violet-100',
    emerald:'bg-emerald-50 text-emerald-700 border border-emerald-100',
  }
  return <span className={'px-2 py-[3px] rounded-lg text-[12px] md:text-[11px] font-semibold ' + cMap[color]}>{children}</span>
}

const Pill = ({ children }) => <span className="px-2 py-[3px] rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[12px] md:text-[11px]">{children}</span>

const Button = ({ href, children, color='sky', variant='solid' }) => {
  const solid = {
    sky:'bg-sky-600 text-white hover:bg-sky-700',
    rose:'bg-rose-600 text-white hover:bg-rose-700',
    amber:'bg-amber-600 text-white hover:bg-amber-700',
    violet:'bg-violet-600 text-white hover:bg-violet-700',
    emerald:'bg-emerald-600 text-white hover:bg-emerald-700',
  }
  const soft = {
    sky:'bg-sky-50 text-sky-700 border border-sky-100 hover:bg-sky-100/70',
    rose:'bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100/70',
    amber:'bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100/70',
    violet:'bg-violet-50 text-violet-700 border border-violet-100 hover:bg-violet-100/70',
    emerald:'bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100/70',
  }
  const ghost = 'bg-white border hover:bg-slate-50'
  const cls = variant === 'solid' ? solid[color] : (variant === 'soft' ? soft[color] : ghost)
  return (
    <a href={href} target="_blank" rel="noreferrer" className={'inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm ' + cls}>
      {children} ↗
    </a>
  )
}

const InstaButton = ({ href='https://instagram.com/paks_h' }) => (
  <a href={href} target="_blank" rel="noreferrer" aria-label="@paks_h 인스타그램 열기"
     className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-white bg-gradient-to-r from-pink-500 via-fuchsia-500 to-amber-400 shadow-[0_8px_18px_rgba(0,0,0,.08)] hover:brightness-110">
    <IconIG className="w-4 h-4" aria-hidden="true" />
    @paks_h
  </a>
)

const SectionTitle = ({ title, subtitle, color='sky', icon }) => (
  <div className="mb-4">
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-3">
        <ChapterBox label={title} color={color} icon={icon} />
      </div>
      {subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}
    </div>
  </div>
)

const Row = ({ label, children }) => (
  <div className="flex gap-3 items-start py-1.5">
    <div className="w-20 shrink-0 text-xs text-gray-500 font-medium">{label}</div>
    <div className="flex-1 text-[16px] md:text-[15px] leading-relaxed">{children}</div>
  </div>
)

const Node = ({ time, title, link, note, color='sky' }) => {
  const border = {
    sky:'border-sky-200/70',
    rose:'border-rose-200/70',
    amber:'border-amber-200/70',
    violet:'border-violet-200/70',
    emerald:'border-emerald-200/70',
  }[color]
  const dot = {
    sky:'bg-sky-500',
    rose:'bg-rose-500',
    amber:'bg-amber-500',
    violet:'bg-violet-500',
    emerald:'bg-emerald-500',
  }[color]
  return (
    <div className="relative pl-6">
      <div className={'absolute left-[6px] top-[10px] w-2 h-2 rounded-full ' + dot} />
      <div className={'border-l ' + border + ' pl-4 -ml-[2px] py-2'}>
        <div className="md:flex md:gap-3">
          {/* Mobile: time above */}
          <div className="md:hidden mb-1">{time && <span className="px-2 py-[3px] rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[12px]">{time}</span>}</div>
          {/* Desktop: time column */}
          {time && <div className="hidden md:block md:w-14 text-xs text-gray-500 mt-[2px]">{time}</div>}
          <div className="flex-1">
            <div className="text-[16px] md:text-[15px] font-medium">{title}</div>
            {note && <div className="text-[14px] md:text-[13px] text-gray-600 mt-0.5">{note}</div>}
            {link && <a href={link} target="_blank" rel="noreferrer" className="text-slate-800 underline decoration-2 underline-offset-4 text-[14px] md:text-[13px] mt-0.5 inline-block">자세히 보기</a>}
          </div>
        </div>
      </div>
    </div>
  )
}

// Anchored Section wrapper
const Section = ({ id, children }) => (
  <section id={id} className="scroll-mt-24">{children}</section>
)

// Corner illustration wrapper
const CornerIllus = ({ children, color='sky', type='hotel' }) => {
  if (!SHOW_ILLUS) return <>{children}</>;

  const colorBg = {
    rose:'from-rose-50 to-transparent',
    sky:'from-sky-50 to-transparent',
    amber:'from-amber-50 to-transparent',
    violet:'from-violet-50 to-transparent',
    emerald:'from-emerald-50 to-transparent',
  }[color]
  const Illus = type === 'hotel' ? IllusHotel
              : type === 'plane' ? IllusPlane
              : type === 'food' ? IllusFood
              : type === 'calendar' ? IllusCalendar
              : IllusLight
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -top-6 -right-6 w-28 h-28 opacity-60">
        <div className={'absolute inset-0 bg-gradient-to-br ' + colorBg + ' rounded-2xl'} />
        <Illus className="absolute right-2 top-2 w-20 h-20" />
      </div>
      {children}
    </div>
  )
}

export default function App() {
  const [lang, setLang] = useState('ko');
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  React.useEffect(() => {
    const savedLang = (typeof localStorage !== 'undefined') ? localStorage.getItem('lang') : null;
    if (savedLang) setLang(savedLang);

    // lang persistence disabled
  }, [lang]);
  React.useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  const copyLink = (url) => { try { navigator.clipboard && navigator.clipboard.writeText(url); } catch(e){} }
  const [origin, setOrigin] = useState(originDefault)
  const [startDate, setStartDate] = useState('')

  const dayFlows = useMemo(function() {
    return [
      {
        title: 'DAY 1 · 도착/스스키노/스프카레',
        badge: '도시 산책',
        color: 'rose',
        nodes: [
          { time:'오후', title:'체크인 – ' + EXT.hotel.name, link: EXT.hotel.agoda },
          { time:'저녁', title:'스프카레 – ' + EXT.eats.soupcurry.name, link: EXT.eats.soupcurry.site, note:'대기 많음 · 웨이팅 감안' },
          { time:'밤', title:'스스키노 야경 · 라멘요코초', link: gmaps.place('Susukino Ramen Alley') },
        ],
        route: gmaps.dir(origin, 'GARAKU Soup Curry Susukino', ['Susukino Ramen Alley']),
      },
      {
        title: 'DAY 2 · 비에이/후라노 (흰그림자)',
        badge: '투어',
        color: 'sky',
        nodes: [
          { time:'종일', title: EXT.tours.biei.name, link: EXT.tours.biei.link, note:'청의 연못 · 패치워크길 · 팜 토미타' },
          { time:'점심', title:'에비동 – じゅんぺい (Junpei)', link: gmaps.place('食事処 じゅんぺい 富良野'), note:'후라노 인기 에비동' },
          { time:'저녁', title:'징키스칸 – ' + EXT.eats.jingisukan.name, link: EXT.eats.jingisukan.map },
        ],
      },
      {
        title: 'DAY 3 · 샤코탄/오타루 (라쿠투어)',
        badge: '투어',
        color: 'violet',
        nodes: [
          { time:'주간', title: EXT.tours.otaru.name, link: EXT.tours.otaru.link, note:'샤코탄 곶 · 오타루 운하' },
          { time:'저녁', title:'이자카야 엔(炎) · 노미호다이', link: EXT.eats.izakaya.site },
        ],
      },
      {
        title: 'DAY 4 · 카페/점심/출국',
        badge: '귀국',
        color: 'emerald',
        nodes: [
          { time:'오전', title:'예쁜 카페 – BARISTART COFFEE', link: gmaps.place('BARISTART COFFEE SAPPORO'), note:'스페셜티 라떼 추천' },
          { time:'점심', title:'맛있는 점심 – 스스키노 인근', link: gmaps.place('Susukino lunch') },
          { time:'이동', title:'삿포로 → 신치토세 공항' },
        ],
        route: gmaps.dir(origin, 'BARISTART COFFEE SAPPORO'),
      },
    ]
  }, [origin])


  React.useEffect(() => {
    const ids = ['overview','itinerary','eats','tours','tips'];
    const linkMap = new Map(ids.map(id => [id, document.querySelector(`a[href="#${id}"]`)]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        const a = linkMap.get(e.target.id);
        if (!a) return;
        if (e.isIntersecting) {
          a.classList.add('ring-2','ring-slate-300','ring-offset-1');
        } else {
          a.classList.remove('ring-2','ring-slate-300','ring-offset-1');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0.01 });
    ids.forEach(id => { const el = document.getElementById(id); el && io.observe(el); });
    return () => io.disconnect();
  }, []);

  function pad(n){return n.toString().padStart(2,'0')}
  function formatICSDate(d){return d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+'T'+pad(d.getUTCHours())+pad(d.getUTCMinutes())+'00Z'}
  function makeICS(){
    if(!startDate){ alert('날짜를 먼저 선택해주세요'); return; }
    const base = new Date(startDate + 'T09:00:00');
    const days = [0,1,2,3];
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//paks_h Sapporo//EN'];
    const dayTitles = ['DAY1','DAY2','DAY3','DAY4'];
    days.forEach((off, idx) => {
      const d = new Date(base.getTime() + off*24*60*60*1000);
      const dtStart = new Date(d); const dtEnd = new Date(d.getTime()+3*60*60*1000);
      lines.push('BEGIN:VEVENT');
      lines.push('UID: sapporo-'+idx+'@paks_h');
      lines.push('DTSTAMP:'+formatICSDate(new Date()));
      lines.push('DTSTART:'+formatICSDate(dtStart));
      lines.push('DTEND:'+formatICSDate(dtEnd));
      lines.push('SUMMARY:'+dayTitles[idx]+' · Sapporo');
      lines.push('DESCRIPTION=Check itinerary: '+window.location.href);
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], {type:'text/calendar'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sapporo-3n4d.ics';
    a.click();
    URL.revokeObjectURL(a.href);
  }
  const nav = [
    { id: 'overview', label: L[lang].nav.overview, color:'rose' },
    { id: 'itinerary', label: L[lang].nav.itinerary, color:'sky' },
    { id: 'eats', label: L[lang].nav.eats, color:'amber' },
    { id: 'tours', label: L[lang].nav.tours, color:'violet' },
    { id: 'tips', label: L[lang].nav.tips, color:'emerald' },
  ]
  const navBtn = {
    rose: 'bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100/70',
    sky: 'bg-sky-50 text-sky-700 border border-sky-100 hover:bg-sky-100/70',
    amber: 'bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100/70',
    violet: 'bg-violet-50 text-violet-700 border border-violet-100 hover:bg-violet-100/70',
    emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100/70',
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* Sticky colorful quick nav */}
      <div className="sticky top-0 z-30 backdrop-blur bg-white/80 border-b">
        <div className="max-w-5xl mx-auto px-3 md:px-6 py-2 flex gap-2 items-center justify-between overflow-x-auto">
          <div className="flex items-center gap-2">
            <div className="text-sm font-semibold text-slate-700">Sapporo · 3박4일 · paks_h</div>
            <InstaButton />
          </div>
          <div className="flex items-center gap-2">
            <button onClick={()=>setTheme(theme==='dark'?'light':'dark')} className="px-2.5 py-1.5 text-sm rounded-xl border bg-white">
              {theme==='dark' ? '☀️ ' + L[lang].themeLight : '🌙 ' + L[lang].themeDark}
            </button>
          </div>
          <div className="flex gap-2 flex-wrap">
            {nav.map(function(n) {
              return <a key={n.id} href={'#' + n.id} className={'px-3 py-2 rounded-xl text-sm focus-visible:ring-2 focus-visible:ring-slate-300 ring-offset-1 ' + navBtn[n.color]} aria-label={n.label + ' 섹션으로 이동'}>{n.label}</a>
            })}
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-10">
        {/* 숙소 */}
        <section id="overview" className="scroll-mt-24">
          <Card className="border-rose-100">
            <CornerIllus color="rose" type="hotel">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <div className="text-[12px] md:text-[11px] text-gray-500">Sapporo · 3박4일 · Custom</div>
                  <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">{L[lang].title}</h1>
                  <p className="text-gray-600 text-[16px] md:text-[15px]">paks_h의 동선과 맛집 추천</p>
                </div>
                <div className="flex gap-2">
                  <Button href={EXT.hotel.agoda} color="rose" variant="solid">{L[lang].viewHotel}</Button>
                  <Button href={EXT.hotel.map} color="rose" variant="ghost">{L[lang].hotelMap}</Button>
                </div>
              </div>

              <div className="mt-4">
                <SectionTitle title="숙소" color="rose" icon={<IconCalendar className="w-4 h-4 text-rose-600" />} />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <Row label="숙소">{EXT.hotel.name}</Row>
                <Row label="주소">{EXT.hotel.addr}</Row>
              </div>
              <div className="grid sm:grid-cols-[1fr_auto] gap-3 mt-3">
                <div>
                  <label className="text-[12px] md:text-[11px] text-gray-500">출발지(경로 계산용)</label>
                  <input value={origin} onChange={function(e){setOrigin(e.target.value)}} placeholder="Sapporo Excel Hotel Tokyu"
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-200" />
                </div>
                <div className="flex items-end gap-2">
                  <Button href={gmaps.dir(origin,'New Chitose Airport')} color="rose" variant="soft">{L[lang].toAirport}</Button>
                  <Button href={gmaps.dir(origin,'Sapporo Station')} color="rose" variant="ghost">{L[lang].toStation}</Button>
                </div>
              </div>
            </CornerIllus>
          </Card>
        </section>

        {/* 일정 & 동선 */}
        <section id="itinerary" className="scroll-mt-24">
          <Card className="border-sky-100">
            <CornerIllus color="sky" type="plane">
              <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
  <SectionTitle title={L[lang].itineraryTitle} subtitle={L[lang].itinerarySub} color="sky" icon={<IconCalendar className="w-4 h-4 text-sky-600" />} />
  <div className="flex items-end gap-2">
    <div className="text-[12px] md:text-[11px] text-gray-500">{L[lang].icsTitle}</div>
    <input type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} aria-label={L[lang].startDate}
      className="rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-200" />
    <button onClick={makeICS} className="px-3 py-2 rounded-xl text-sm bg-sky-600 text-white hover:bg-sky-700">{L[lang].addCalendar}</button>
  </div>
</div>
              <div className="grid md:grid-cols-2 gap-6">
                {dayFlows.map(function(day, idx) {
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-lg font-semibold">{day.title}</div>
                        <Badge color={day.color}>{day.badge}</Badge>
                      </div>
                      {day.nodes.map(function(n,i){ return <Node key={i} {...n} color={day.color} /> })}
                      {day.route && (<><a href={day.route} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sky-800 underline underline-offset-4 text-sm">{L[lang].routeOpen}</a><button onClick={()=>copyLink(day.route)} className="ml-2 text-xs text-slate-600 underline underline-offset-4 hover:text-slate-800">{L[lang].routeCopy}</button></>)}
                    </div>
                  )
                })}
              </div>
            </CornerIllus>
          </Card>
        </section>

        {/* 맛집 */}
        <section id="eats" className="scroll-mt-24">
          <Card className="border-amber-100">
            <CornerIllus color="amber" type="food">
              <SectionTitle title={L[lang].eatsTitle} subtitle={L[lang].eatsSub} color="amber" icon={<IconBowl className="w-5 h-5 text-amber-600" />} />
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[EXT.eats.crab, EXT.eats.soupcurry, EXT.eats.jingisukan, EXT.eats.kaisendon, EXT.eats.izakaya].map(function(r, i) {
                  return (
                    <div key={i} className="rounded-xl border p-4">
                      <div className="text-[16px] md:text-[15px] font-medium">{r.name}</div>
                      <div className="text-[12px] text-gray-500 mt-0.5">{r.area}</div>
                      <div className="mt-2 flex gap-2 flex-wrap">
                        {r.site && <Button href={r.site} color="amber" variant="solid">공식 사이트</Button>}
                        <Button href={r.map} color="amber" variant="ghost">지도</Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CornerIllus>
          </Card>
        </section>

        {/* 투어 */}
        <section id="tours" className="scroll-mt-24">
          <Card className="border-violet-100">
            <CornerIllus color="violet" type="calendar">
              <SectionTitle title={L[lang].toursTitle} color="violet" icon={<IconBus className="w-5 h-5 text-violet-600" />} />
              <ul className="list-disc list-inside text-[16px] md:text-[15px] text-slate-800 space-y-2">
                <li><a className="text-violet-700 hover:text-violet-900 underline underline-offset-4" href={EXT.tours.biei.link} target="_blank" rel="noreferrer">{EXT.tours.biei.name}</a></li>
                <li><a className="text-violet-700 hover:text-violet-900 underline underline-offset-4" href={EXT.tours.otaru.link} target="_blank" rel="noreferrer">{EXT.tours.otaru.name}</a></li>
              </ul>
            </CornerIllus>
          </Card>
        </section>

        {/* 팁 */}
        <section id="tips" className="scroll-mt-24">
          <Card className="border-emerald-100">
            <CornerIllus color="emerald" type="light">
              <SectionTitle title={L[lang].tipsTitle} color="emerald" icon={<IconLight className="w-5 h-5 text-emerald-600" />} />
              <div className="grid sm:grid-cols-2 gap-3">
                <ul className="text-[16px] md:text-[15px] text-slate-800 space-y-2">
                  <li>JR 쾌속 에어포트: 공항 ↔ 삿포로역 약 37–40분</li>
                  <li>스스키노 이동은 지하철 난보쿠/도호/도자이선 환승 활용</li>
                  <li>눈·비 예보 시 여유 있는 이동시간 확보</li>
                </ul>
                <div className="text-[14px] md:text-[13px] text-slate-600 space-y-2">
                  <div><Pill>맛집 팁</Pill> 인기 매장은 오픈 시간대 방문 또는 미리 웨이팅</div>
                  <div><Pill>노미호다이</Pill> 이자카야 엔은 지점이 많아 가까운 지점으로</div>
                </div>
              </div>

              {/* 공항 → 스스키노 HOW-TO */}
              <div className="mt-5 rounded-xl border p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[16px] md:text-[15px] font-semibold">신치토세 공항 → 스스키노 가는 2가지</div>
                  <span className="text-[12px] md:text-[11px] text-gray-500">추천: 피크시간엔 열차</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-lg border p-3">
                    <div className="text-sm font-semibold mb-1">① 열차 (JR 공항열차 + 지하철)</div>
                    <ul className="text-[14px] md:text-[13px] text-slate-700 list-disc list-inside space-y-1">
                      <li>JR 쾌속 “에어포트” → JR 삿포로역</li>
                      <li>삿포로역 → 스스키노역(난보쿠선 · 2정거장)</li>
                      <li>약 37–40분(공항↔삿포로역) · 시간당 최대 6편</li>
                    </ul>
                    <div className="mt-2 flex gap-2 flex-wrap">
                      <Button href={gmaps.dir('New Chitose Airport','Susukino Station')} color="emerald" variant="soft">경로(열차)</Button>
                      <Button href="https://www.jrhokkaido.co.jp/global/english/travel/airport.html" color="emerald" variant="ghost">JR 공항열차 안내</Button>
                    </div>
                  </div>
                  <div className="rounded-lg border p-3">
                    <div className="text-sm font-semibold mb-1">② 공항버스 (중앙버스/북都교통)</div>
                    <ul className="text-[14px] md:text-[13px] text-slate-700 list-disc list-inside space-y-1">
                      <li>하차: 스스키노(南4西3) 등 도심 정류장</li>
                      <li>약 70–80분(교통 의존) · 요금 성인 1,300엔</li>
                      <li>교통계 터치결제/PayPay 가능</li>
                    </ul>
                    <div className="mt-2 flex gap-2 flex-wrap">
                      <Button href={gmaps.dir('New Chitose Airport Domestic Terminal','Susukino Minami 4 Nishi 3 bus stop')} color="emerald" variant="soft">경로(버스)</Button>
                      <Button href="https://transfer.navitime.biz/chuo-bus-eng/pc/diagram/BusDiagram?course=0005602352&orvCode=00301024&stopNo=2" color="emerald" variant="ghost">시간표(영문)</Button>
                      <Button href="https://www.hokto.co.jp/sapporo-chitose/" color="emerald" variant="ghost">요금/정류장 안내</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CornerIllus>
          </Card>
        </section>

        <footer className="text-center text-xs text-gray-400 py-8 flex items-center justify-center gap-3">
          <span>© {new Date().getFullYear()} Sapporo Trip · Built for <b>paks_h</b></span>
          <InstaButton />
        </footer>
      </main>
    </div>
  )
}
