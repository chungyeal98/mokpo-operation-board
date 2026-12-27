const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2";

const KMA_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnStatus";

const KMA_HISTORY_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnCd";

const KMA_MSG_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getWthrWrnMsg";

const WORKER_VERSION = "2026-12-28-fix4";

let shipCache = { expires: 0, data: null };
let weatherCache = { expires: 0, data: null };

// =============================================
// 목포운항관리센터 관리 선박 31척
// (산타모니카, 해진고속카페리, 가사페리, 새섬두레,
//  새섬관매, 한림페리11호, 섬사랑9호 제외)
// =============================================

const FLEET = [
  { company: "씨월드고속훼리(주)", name: "퀸제누비아", aliases: ["퀸제누비아"], tonnage: "27,391", capacity: "1,284", crew: "13", launch: "20.03.20", speed: "22.0" },
  { company: "씨월드고속훼리(주)", name: "퀸제누비아2", aliases: ["퀸제누비아2"], tonnage: "26,546", capacity: "1,010", crew: "13", launch: "21.04.27", speed: "22.7" },
  { company: "씨월드고속훼리(주)", name: "퀸메리", aliases: ["퀸메리"], tonnage: "14,919", capacity: "756", crew: "12", launch: "20.02.14", speed: "21.0" },

  { company: "(주)남해고속", name: "뉴퀸", aliases: ["뉴퀸"], tonnage: "254", capacity: "337", crew: "4", launch: "06.04.01", speed: "34.0" },
  { company: "(주)남해고속", name: "뉴엔젤", aliases: ["뉴엔젤"], tonnage: "320", capacity: "337", crew: "4", launch: "02.06.10", speed: "33.0" },
  { company: "(주)남해고속", name: "뉴돌핀", aliases: ["뉴돌핀"], tonnage: "375", capacity: "340", crew: "4", launch: "03.01.01", speed: "34.0" },

  { company: "㈜동양훼리", name: "썬라이즈호", aliases: ["썬라이즈호", "썬라이즈"], tonnage: "388", capacity: "447", crew: "4", launch: "11.10.11", speed: "38.0" },

  { company: "(합)대흥", name: "대흥고속카페리", aliases: ["대흥고속카페리"], tonnage: "424", capacity: "350", crew: "4", launch: "11.07.15", speed: "14.5" },

  { company: "비금농업협동조합", name: "섬드리비금농협고속페리", aliases: ["섬드리비금농협고속페리"], tonnage: "580", capacity: "290", crew: "3", launch: "16.06.30", speed: "13.5" },

  { company: "(유)해진해운", name: "뉴드림", aliases: ["뉴드림"], tonnage: "2,103", capacity: "270", crew: "5", launch: "15.02.17", speed: "12.5" },
  { company: "(유)해진해운", name: "우도랜드1호", aliases: ["우도랜드1호", "우도랜드"], tonnage: "171", capacity: "200", crew: "3", launch: "13.06.03", speed: "12.0" },

  { company: "(유)신진해운", name: "퍼스트엔젤", aliases: ["퍼스트엔젤"], tonnage: "170", capacity: "200", crew: "3", launch: "09.01.01", speed: "23.0" },
  { company: "(유)신진해운", name: "영광사랑", aliases: ["영광사랑"], tonnage: "166", capacity: "146", crew: "3", launch: "16.12.17", speed: "12.0" },
  { company: "(유)신진해운", name: "엔젤호", aliases: ["엔젤호", "엔젤"], tonnage: "280", capacity: "252", crew: "4", launch: "04.12.01", speed: "23.0" },

  { company: "(재)신안교통재단", name: "천사1", aliases: ["천사1", "천사1호"], tonnage: "486", capacity: "357", crew: "3", launch: "16.01.13", speed: "14.0" },
  { company: "(재)신안교통재단", name: "천사3", aliases: ["천사3", "천사3호"], tonnage: "720", capacity: "429", crew: "3", launch: "17.05.31", speed: "14.0" },
  { company: "(재)신안교통재단", name: "슬로시티3", aliases: ["슬로시티3", "슬로시티3호"], tonnage: "130", capacity: "125", crew: "3", launch: "14.06.17", speed: "12.0" },
  { company: "(재)신안교통재단", name: "슬로시티5", aliases: ["슬로시티5", "슬로시티5호"], tonnage: "167", capacity: "184", crew: "3", launch: "17.04.29", speed: "12.0" },

  { company: "도초농업협동조합", name: "도초카훼리", aliases: ["도초카훼리", "도초카페리"], tonnage: "466", capacity: "250", crew: "3", launch: "14.10.28", speed: "13.5" },

  { company: "신안군", name: "천사2", aliases: ["천사2", "천사2호"], tonnage: "364", capacity: "234", crew: "3", launch: "16.06.11", speed: "14.0" },
  { company: "신안군", name: "슬로시티", aliases: ["슬로시티", "슬로시티호"], tonnage: "281", capacity: "150", crew: "3", launch: "16.06.24", speed: "12.0" },
  { company: "신안군", name: "슬로시티6", aliases: ["슬로시티6", "슬로시티6호"], tonnage: "337", capacity: "250", crew: "3", launch: "24.02.28", speed: "12.0" },
  { company: "신안군", name: "섬사랑3", aliases: ["섬사랑3", "섬사랑3호"], tonnage: "156", capacity: "56", crew: "4", launch: "21.06.11", speed: "12.5" },
  {
    company: "신안군",
    name: "섬사랑6",
    aliases: ["섬사랑6", "섬사랑6호"],
    routeMustContain: ["도초", "우이"],
    tonnage: "185", capacity: "120", crew: "4", launch: "24.06.27", speed: "13.5"
  },
  { company: "신안군", name: "섬사랑11", aliases: ["섬사랑11", "섬사랑11호"], tonnage: "109", capacity: "60", crew: "3", launch: "12.11.19", speed: "12.5" },
  { company: "신안군", name: "섬사랑15", aliases: ["섬사랑15", "섬사랑15호"], tonnage: "118", capacity: "60", crew: "4", launch: "16.06.08", speed: "12.8" },
  { company: "신안군", name: "섬사랑17", aliases: ["섬사랑17", "섬사랑17호"], tonnage: "125", capacity: "50", crew: "4", launch: "17.08.26", speed: "12.5" },

  { company: "(주)해광운수", name: "섬사랑10", aliases: ["섬사랑10", "섬사랑10호"], tonnage: "158", capacity: "61", crew: "4", launch: "09.11.24", speed: "12.0" },
  { company: "(주)해광운수", name: "섬사랑12", aliases: ["섬사랑12", "섬사랑12호"], tonnage: "180", capacity: "96", crew: "4", launch: "14.04.18", speed: "13.5" },
  { company: "(주)해광운수", name: "섬사랑13", aliases: ["섬사랑13", "섬사랑13호"], tonnage: "155", capacity: "54", crew: "4", launch: "16.05.06", speed: "12.0" },
  { company: "(주)해광운수", name: "섬사랑16", aliases: ["섬사랑16", "섬사랑16호"], tonnage: "187", capacity: "120", crew: "4", launch: "17.04.27", speed: "14.5" }
];

const WEATHER_AREAS = [
  {
    group: "전남서해앞바다",
    areas: [
      { name: "전남북부서해앞바다", aliases: ["전남북부서해앞바다"] },
      { name: "전남중부서해앞바다", aliases: ["전남중부서해앞바다"] },
      { name: "전남남부서해앞바다", aliases: ["전남남부서해앞바다"] }
    ]
  },
  {
    group: "서해남부먼바다",
    areas: [
      { name: "서해남부북쪽안쪽먼바다", aliases: ["서해남부북쪽안쪽먼바다"] },
      { name: "서해남부남쪽안쪽먼바다", aliases: ["서해남부남쪽안쪽먼바다"] }
    ]
  },
  {
    group: "남해서부해상",
    areas: [
      { name: "전남서부남해앞바다", aliases: ["전남서부남해앞바다"] },
      { name: "남해서부서쪽먼바다", aliases: ["남해서부서쪽먼바다"] }
    ]
  }
];

const WEATHER_AREA_LIST = WEATHER_AREAS.flatMap(group =>
  group.areas.map(area => ({ ...area, group: group.group }))
);

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function koreaDate() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date()).map(x => [x.type, x.value])
  );
  return `${p.year}${p.month}${p.day}`;
}

function calcShipAge(launchStr) {
  const digits = String(launchStr || "").replace(/\D/g, "");
  if (digits.length < 6) return "";
  let year = Number(digits.slice(0, 2));
  if (digits.length >= 8) year = Number(digits.slice(0, 4));
  else year += year >= 70 ? 1900 : 2000;
  const month = Number(digits.slice(digits.length === 8 ? 4 : 2, digits.length === 8 ? 6 : 4));
  const day = Number(digits.slice(-2));
  if (!month || !day) return "";

  const now = new Date();
  const kst = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Seoul" }));
  const birth = new Date(year, month - 1, day);
  if (Number.isNaN(birth.getTime()) || birth > kst) return "";

  let years = kst.getFullYear() - birth.getFullYear();
  const anniv = new Date(kst.getFullYear(), birth.getMonth(), birth.getDate());
  if (kst < anniv) {
    years -= 1;
    anniv.setFullYear(kst.getFullYear() - 1);
  }
  const days = Math.floor((kst - anniv) / 86400000);
  return `${Math.max(0, years)}년 ${Math.max(0, days)}일`;
}

function getKoreaMinutesNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Seoul",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date()).map(x => [x.type, x.value])
  );
  return Number(parts.hour) * 60 + Number(parts.minute);
}

function getScheduleMinutes(row) {
  const raw = String(row.sail_tm || "").trim();
  if (!raw) return null;
  if (raw.includes(":")) {
    const [h, m] = raw.split(":").map(Number);
    if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }
  const digits = raw.replace(/\D/g, "").padStart(4, "0");
  const h = Number(digits.slice(0, 2));
  const m = Number(digits.slice(2, 4));
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function formatSailTime(row) {
  const minutes = getScheduleMinutes(row);
  if (minutes === null) return "시간 미확인";
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function compareScheduleRows(a, b) {
  const dateA = String(a.rlvt_ymd || "");
  const dateB = String(b.rlvt_ymd || "");
  if (dateA !== dateB) return dateA.localeCompare(dateB);
  const timeA = getScheduleMinutes(a);
  const timeB = getScheduleMinutes(b);
  if (timeA === null && timeB === null) return 0;
  if (timeA === null) return 1;
  if (timeB === null) return -1;
  return timeA - timeB;
}

function rowsFromPayload(payload) {
  let node = payload;
  for (const key of ["response", "body", "items"]) {
    if (node && typeof node === "object" && key in node) node = node[key];
  }
  if (node && typeof node === "object" && "item" in node) node = node.item;
  if (node == null) return [];
  if (Array.isArray(node)) return node;
  if (typeof node === "object") return [node];
  return [];
}

async function callExternalApi(apiUrl) {
  const response = await fetch(apiUrl, {
    method: "GET",
    headers: {
      "Accept": "application/json",
      "User-Agent": "KOMSA-Mokpo-Operation-Board/1.0"
    }
  });
  const raw = await response.text();
  if (!response.ok) throw new Error(`외부 API HTTP ${response.status}: ${raw.slice(0, 1000)}`);

  let payload;
  try {
    payload = JSON.parse(raw.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("외부 API 응답을 JSON으로 해석하지 못했습니다.");
  }

  const header = payload?.response?.header || {};
  const code = String(header.resultCode || "");
  const message = String(header.resultMsg || "");
  if (
    !["", "00", "0", "0000"].includes(code) &&
    !(code === "200" && message.toUpperCase() === "NORMAL_SERVICE")
  ) {
    throw new Error(`외부 API 오류 ${code}: ${message || "응답 오류"}`);
  }
  return payload;
}

async function fetchAllKompasRows(env, requestUrl) {
  const serviceKey = String(env.KOMPAS_SERVICE_KEY || "").trim();
  if (!serviceKey) throw new Error("KOMPAS_SERVICE_KEY Secret이 등록되어 있지 않습니다.");

  const date = requestUrl.searchParams.get("rlvtYmd") || koreaDate();
  const numOfRows = 100;
  const allRows = [];
  let totalCount = 0;
  let pageNo = 1;

  while (pageNo <= 50) {
    const apiUrl = new URL(KOMPAS_API_URL);
    apiUrl.searchParams.set("serviceKey", serviceKey);
    apiUrl.searchParams.set("pageNo", String(pageNo));
    apiUrl.searchParams.set("numOfRows", String(numOfRows));
    apiUrl.searchParams.set("dataType", "JSON");
    apiUrl.searchParams.set("rlvtYmd", date);

    const payload = await callExternalApi(apiUrl.toString());
    const rows = rowsFromPayload(payload);
    if (pageNo === 1) totalCount = Number(payload?.response?.body?.totalCount || rows.length);
    allRows.push(...rows);
    if (rows.length === 0 || allRows.length >= totalCount || rows.length < numOfRows) break;
    pageNo++;
  }
  return { date, totalCount, fetchedCount: allRows.length, rows: allRows };
}

function normalizeShipName(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .replace(/[·ㆍ\-_.()（）]/g, "")
    .replace(/호$/, "")
    .toLowerCase();
}

function getApiShipName(row) {
  return String(row.psnshp_nm || row.ship_nm || row.vsl_nm || "").trim();
}

function getApiRoute(row) {
  return String(row.lcns_seawy_nm || row.nvg_seawy_nm || "").trim();
}

function matchesFleetShip(ship, row) {
  const apiName = normalizeShipName(getApiShipName(row));
  if (!apiName) return false;
  const nameMatched = ship.aliases.some(alias => normalizeShipName(alias) === apiName);
  if (!nameMatched) return false;
  if (ship.routeMustContain) {
    const route = getApiRoute(row).replace(/\s+/g, "");
    return ship.routeMustContain.every(word => route.includes(word));
  }
  return true;
}

function getApiStatus(row) {
  const value = String(row.nvg_se_nm || "").trim();
  if (value.includes("통제")) {
    return { status: "운항통제", reason: String(row.cntrl_rsn_nm || row.cnls_etc_rsn || "운항통제").trim() };
  }
  if (value.includes("비운")) {
    return { status: "비운항", reason: String(row.nnavi_rsn_nm || row.cnls_etc_rsn || "비운항").trim() };
  }
  return { status: "운항 중", reason: "" };
}

function buildShipStatus(ship, rows) {
  const matchedRows = rows.filter(row => matchesFleetShip(ship, row)).sort(compareScheduleRows);
  const baseSpec = {
    company: ship.company,
    name: ship.name,
    launch: ship.launch || "",
    tonnage: ship.tonnage || "",
    capacity: ship.capacity || "",
    crew: ship.crew || "",
    speed: ship.speed || "",
    age: calcShipAge(ship.launch)
  };

  if (!matchedRows.length) {
    return { ...baseSpec, route: "", status: "비운항", reason: "금일 운항일정 없음", schedule_count: 0 };
  }

  const route = matchedRows.map(getApiRoute).find(Boolean) || "";
  const today = koreaDate();
  const nowMinutes = getKoreaMinutesNow();

  let currentIndex = -1;
  let firstTodayIndex = -1;
  let lastPastIndex = -1;

  matchedRows.forEach((row, index) => {
    const rowDate = String(row.rlvt_ymd || today);
    const rowMinutes = getScheduleMinutes(row);
    if (rowDate < today) { lastPastIndex = index; return; }
    if (rowDate > today) return;
    if (firstTodayIndex === -1) firstTodayIndex = index;
    if (rowMinutes === null || rowMinutes <= nowMinutes) currentIndex = index;
  });

  if (currentIndex === -1) currentIndex = firstTodayIndex !== -1 ? firstTodayIndex : lastPastIndex;
  if (currentIndex === -1) currentIndex = 0;

  const currentRow = matchedRows[currentIndex];
  const currentStatus = getApiStatus(currentRow);

  const controlHistory = matchedRows
    .slice(0, currentIndex + 1)
    .map((row, index) => {
      const status = getApiStatus(row);
      if (status.status !== "운항통제") return null;
      const time = formatSailTime(row);
      const port = String(row.oport_nm || "").trim();
      const departure = port ? `${time} ${port}출항` : `${time} 출항`;
      return `${index + 1}항차(${departure}) 통제-${status.reason || "운항통제"}`;
    })
    .filter(Boolean);

  let finalStatus = currentStatus.status;
  let finalReason = "";

  if (currentStatus.status === "운항통제") {
    finalReason = controlHistory.join(" / ");
  } else if (currentStatus.status === "비운항") {
    const currentReason = currentStatus.reason || "비운항";
    finalReason = controlHistory.length
      ? [...controlHistory, `현재 항차 비운항-${currentReason}`].join(" / ")
      : currentReason;
  } else {
    finalStatus = "운항 중";
    finalReason = controlHistory.join(" / ");
  }

  return { ...baseSpec, route, status: finalStatus, reason: finalReason, schedule_count: matchedRows.length };
}

async function fetchShipBoard(env, requestUrl) {
  if (shipCache.data && Date.now() < shipCache.expires && !requestUrl.searchParams.has("refresh")) {
    return shipCache.data;
  }
  const schedule = await fetchAllKompasRows(env, requestUrl);
  const ships = FLEET.map(ship => buildShipStatus(ship, schedule.rows));
  const result = {
    success: true,
    date: schedule.date,
    updated_at: new Date().toISOString(),
    total_count: ships.length,
    kompas_total_count: schedule.totalCount,
    kompas_fetched_count: schedule.fetchedCount,
    ships
  };
  shipCache = { expires: Date.now() + 10000, data: result };
  return result;
}

function normalizeWeatherText(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, " ")
    .replace(/\u00a0/g, " ").replace(/\r/g, "\n").replace(/[ \t]+/g, " ").trim();
}

function formatKmaDateTime(value) {
  const raw = String(value || "").trim();
  if (!raw || raw === "0") return "";
  let m = raw.match(/(\d{4})\s*[년./-]\s*(\d{1,2})\s*[월./-]\s*(\d{1,2})\s*일?\s*(\d{1,2})\s*시?\s*(\d{1,2})?\s*분?/);
  if (m) return `${m[1]}.${String(m[2]).padStart(2,"0")}.${String(m[3]).padStart(2,"0")} ${String(m[4]).padStart(2,"0")}:${String(m[5]||"00").padStart(2,"0")}`;
  m = raw.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/);
  if (m) return `${m[1]}.${m[2]}.${m[3]} ${m[4]}:${m[5]}`;
  m = raw.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})[ T](\d{1,2}):(\d{2})/);
  if (m) return `${m[1]}.${String(m[2]).padStart(2,"0")}.${String(m[3]).padStart(2,"0")} ${String(m[4]).padStart(2,"0")}:${String(m[5])}`;
  return "";
}

function formatShortReleaseDateTime(formatted) {
  const m = String(formatted || "").match(/^\d{4}\.(\d{2}\.\d{2})\s+(\d{2}:\d{2})$/);
  if (!m) return formatted || "";
  return `해제예고 ${m[1]} ${m[2]}`;
}

function normalizeReleaseLabel(notice) {
  const raw = String(notice || "").trim();
  if (!raw) return "";
  if (/^해제\s*예고/.test(raw)) {
    return raw.replace(/^해제\s*예고\s*[:：]?\s*/, "해제예고 ");
  }
  if (/해제\s*예정/.test(raw)) {
    const cleaned = raw.replace(/\s*해제\s*예정$/, "").trim();
    return cleaned ? `해제예고 ${cleaned}` : "해제예고";
  }
  return `해제예고 ${raw}`;
}

function findDateTime(value) {
  const text = normalizeWeatherText(value);
  if (!text) return "";
  for (const p of [
    /\d{4}\s*[년./-]\s*\d{1,2}\s*[월./-]\s*\d{1,2}\s*일?\s*\d{1,2}\s*시?\s*\d{1,2}\s*분?/,
    /\d{4}\d{2}\d{2}\d{4}/,
    /\d{4}[-./]\d{1,2}[-./]\d{1,2}[ T]\d{1,2}:\d{2}/
  ]) {
    const match = text.match(p);
    if (match) {
      const formatted = formatKmaDateTime(match[0]);
      if (formatted) return formatted;
    }
  }
  return "";
}

function extractReleaseNotice(text) {
  const normalized = normalizeWeatherText(text);
  if (!normalized) return "";
  const patterns = [
    /해제\s*(?:예고|예정)\s*(?:시각|시간)?\s*[:：\-]?\s*([^\n]+)/i,
    /(\d{1,2}\s*일\s*(?:오전|오후|새벽|아침|낮|저녁|밤)?\s*\(?\s*\d{1,2}\s*시?\s*~\s*\d{1,2}\s*시?\s*\)?)\s*해제/i
  ];
  for (const line of normalized.split(/\n/)) {
    const cleaned = line.replace(/^[\sㅇ•·\-*※o(（\d.)]+/i, "");
    for (const p of patterns) {
      const m = cleaned.match(p);
      if (m && m[1]) {
        const val = m[1].replace(/\s+/g, " ").trim().slice(0, 80);
        if (/해제|~\s*\d{1,2}|시/.test(val)) {
          return normalizeReleaseLabel(val);
        }
      }
    }
  }
  return "";
}

function getFirstValue(row, keys) {
  for (const k of keys) {
    const v = row?.[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
  }
  return "";
}

function splitWeatherLines(value) {
  return normalizeWeatherText(value).split(/\n/).map(s => s.trim()).filter(Boolean);
}

function normalizeAreaName(value) {
  return normalizeWeatherText(value).replace(/\s+/g, "").replace(/[(),.·ㆍ]/g, "");
}

function areaMentioned(text, area) {
  const normalized = normalizeAreaName(text);
  return area.aliases.some(alias => normalized.includes(normalizeAreaName(alias)));
}

function getDateDaysAgo(days) {
  const today = koreaDate();
  const date = new Date(Date.UTC(Number(today.slice(0,4)), Number(today.slice(4,6)) - 1, Number(today.slice(6,8)) - days));
  return `${date.getUTCFullYear()}${String(date.getUTCMonth()+1).padStart(2,"0")}${String(date.getUTCDate()).padStart(2,"0")}`;
}

function getKoreaDateTimeDigits() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date()).map(x => [x.type, x.value])
  );
  return `${parts.year}${parts.month}${parts.day}${parts.hour}${parts.minute}`;
}

function mapWarningRow(item) {
  return {
    title: item.t1 || item.title || "",
    affected_area: item.t2 || "",
    effective_time: item.t3 || "",
    content: item.t4 || item.content || "",
    status_time: item.t5 || "",
    current_status: item.t6 || "",
    preliminary_status: item.t7 || "",
    other: item.other || "",
    tmFc: item.tmFc || item.tm_fc || item.TM_FC || "",
    tmEf: item.tmEf || item.tm_ef || item.TM_EF || "",
    tmEd: item.tmEd || item.tm_ed || item.TM_ED || "",
    raw: item
  };
}

async function fetchKmaStatus(env) {
  const serviceKey = String(env.WEATHER_SERVICE_KEY || "").trim();
  if (!serviceKey) throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  const apiUrl = new URL(KMA_API_URL);
  apiUrl.searchParams.set("serviceKey", serviceKey);
  apiUrl.searchParams.set("pageNo", "1");
  apiUrl.searchParams.set("numOfRows", "100");
  apiUrl.searchParams.set("dataType", "JSON");

  const payload = await callExternalApi(apiUrl.toString());
  const rows = rowsFromPayload(payload);
  return {
    updated_at: new Date().toISOString(),
    total_count: Number(payload?.response?.body?.totalCount || rows.length),
    warnings: rows.map(mapWarningRow),
    raw: payload
  };
}

async function fetchKmaWarningMessages(env) {
  const serviceKey = String(env.WEATHER_SERVICE_KEY || "").trim();
  if (!serviceKey) throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  const fromDate = getDateDaysAgo(6);
  const toDate = koreaDate();
  const apiUrl = new URL(KMA_MSG_API_URL);
  apiUrl.searchParams.set("serviceKey", serviceKey);
  apiUrl.searchParams.set("pageNo", "1");
  apiUrl.searchParams.set("numOfRows", "100");
  apiUrl.searchParams.set("dataType", "JSON");
  apiUrl.searchParams.set("fromTmFc", fromDate);
  apiUrl.searchParams.set("toTmFc", toDate);
  apiUrl.searchParams.set("stnId", "108");

  try {
    const payload = await callExternalApi(apiUrl.toString());
    const rows = rowsFromPayload(payload);
    return {
      ok: true,
      from_date: fromDate,
      to_date: toDate,
      total_count: Number(payload?.response?.body?.totalCount || rows.length),
      messages: rows.map(mapWarningRow),
      raw: payload
    };
  } catch (error) {
    return {
      ok: false,
      error: error.message,
      from_date: fromDate,
      to_date: toDate,
      total_count: 0,
      messages: [],
      raw: null
    };
  }
}

async function fetchKmaWarningHistory(env) {
  const serviceKey = String(env.WEATHER_SERVICE_KEY || "").trim();
  if (!serviceKey) throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  const fromDate = getDateDaysAgo(6);
  const toDate = koreaDate();
  const allRows = [];
  const numOfRows = 100;
  let pageNo = 1;
  let totalCount = 0;

  while (pageNo <= 50) {
    const apiUrl = new URL(KMA_HISTORY_API_URL);
    apiUrl.searchParams.set("serviceKey", serviceKey);
    apiUrl.searchParams.set("pageNo", String(pageNo));
    apiUrl.searchParams.set("numOfRows", String(numOfRows));
    apiUrl.searchParams.set("dataType", "JSON");
    apiUrl.searchParams.set("fromTmFc", fromDate);
    apiUrl.searchParams.set("toTmFc", toDate);
    apiUrl.searchParams.set("warningType", "6");
    apiUrl.searchParams.set("stnId", "108");

    const payload = await callExternalApi(apiUrl.toString());
    const rows = rowsFromPayload(payload);
    if (pageNo === 1) totalCount = Number(payload?.response?.body?.totalCount || rows.length);
    allRows.push(...rows);
    if (rows.length === 0 || allRows.length >= totalCount || rows.length < numOfRows) break;
    pageNo++;
  }
  return { success: true, from_date: fromDate, to_date: toDate, total_count: totalCount, fetched_count: allRows.length, rows: allRows };
}

async function fetchKmaWeather(env, requestUrl) {
  if (weatherCache.data && Date.now() < weatherCache.expires && !requestUrl.searchParams.has("refresh")) {
    return weatherCache.data;
  }
  const [status, history, messages] = await Promise.all([
    fetchKmaStatus(env),
    fetchKmaWarningHistory(env),
    fetchKmaWarningMessages(env)
  ]);
  const result = {
    success: true,
    updated_at: new Date().toISOString(),
    total_count: status.total_count,
    warnings: status.warnings,
    warning_messages: messages.messages,
    warning_message_info: {
      ok: messages.ok,
      error: messages.error || "",
      from_date: messages.from_date,
      to_date: messages.to_date,
      total_count: messages.total_count
    },
    warning_history: history.rows,
    warning_history_info: {
      from_date: history.from_date,
      to_date: history.to_date,
      total_count: history.total_count,
      fetched_count: history.fetched_count
    },
    raw: status.raw
  };
  weatherCache = { expires: Date.now() + 180000, data: result };
  return result;
}

function historyAnnouncement(row) { return formatKmaDateTime(getFirstValue(row, ["tmFc", "tm_fc", "TM_FC"])); }
function historyStart(row) { return formatKmaDateTime(getFirstValue(row, ["startTime", "start_time", "STARTTIME"])); }
function historyEnd(row) { return formatKmaDateTime(getFirstValue(row, ["endTime", "end_time", "ENDTIME"])); }
function historyAllEnd(row) { return formatKmaDateTime(getFirstValue(row, ["allEndTime", "all_end_time", "ALLENDTIME"])); }
function historyCommand(row) { return String(getFirstValue(row, ["command", "COMMAND"])).trim(); }
function historyCancelled(row) { return String(getFirstValue(row, ["cancel", "CANCEL"])).trim() === "1"; }
function historyWarningType(row) { return String(getFirstValue(row, ["warnVar", "warn_var", "WARNVAR"])).trim(); }
function historyWarningLevel(row) {
  const s = String(getFirstValue(row, ["warnStress", "warn_stress", "WARNSTRESS"])).trim();
  return s === "1" ? "풍랑경보" : s === "0" ? "풍랑주의보" : "";
}
function historyAreaMatches(row, area) {
  return areaMentioned(getFirstValue(row, ["areaName", "area_name", "AREANAME"]), area);
}
function historyIsActiveCommand(row) { return ["1", "3", "6", "7"].includes(historyCommand(row)); }
function historyIsReleaseCommand(row) { return ["2", "8"].includes(historyCommand(row)); }
function historySortValue(row) {
  const tmFc = String(getFirstValue(row, ["tmFc", "tm_fc", "TM_FC"])).replace(/\D/g, "");
  const tmSeq = String(getFirstValue(row, ["tmSeq", "tm_seq", "TMSEQ"])).padStart(4, "0");
  return `${tmFc}${tmSeq}`;
}

function isPastDateTime(formatted) {
  if (!formatted) return false;
  const digits = formatted.replace(/\D/g, "");
  if (digits.length < 12) return false;
  return digits.slice(0, 12) <= getKoreaDateTimeDigits();
}

function getAreaHistoryDetails(historyRows, area) {
  const matched = historyRows
    .filter(row => historyAreaMatches(row, area) && historyWarningType(row) === "6" && !historyCancelled(row))
    .sort((a, b) => historySortValue(a).localeCompare(historySortValue(b)));

  if (!matched.length) return [];

  const latestRow = matched[matched.length - 1];
  const latestEnd = historyEnd(latestRow);
  const latestAllEnd = historyAllEnd(latestRow);
  const latestLevel = historyWarningLevel(latestRow);
  if (!latestLevel) return [];

  // 해제/조정(command 2/8) 시 startTime이 0이면 직전 활성 이력의 발표/발효 시각을 보조로 가져옴
  const latestActiveRow = [...matched]
    .reverse()
    .find(row => historyIsActiveCommand(row) && (historyStart(row) || historyAnnouncement(row)));
  const fallbackAnnounce = latestActiveRow ? historyAnnouncement(latestActiveRow) : "";
  const fallbackStart = latestActiveRow ? historyStart(latestActiveRow) : "";

  if (historyIsReleaseCommand(latestRow)) {
    const futureEnd = latestEnd && !isPastDateTime(latestEnd)
      ? latestEnd
      : (latestAllEnd && !isPastDateTime(latestAllEnd) ? latestAllEnd : "");
    if (!futureEnd) return [];
    return [{
      type: latestLevel,
      announce_time: historyAnnouncement(latestRow) || fallbackAnnounce,
      start_time: historyStart(latestRow) || fallbackStart,
      end_time: futureEnd,
      release_notice: formatShortReleaseDateTime(futureEnd),
      command: historyCommand(latestRow),
      is_release_pending: true,
      area_name: getFirstValue(latestRow, ["areaName", "area_name"]),
      tm_seq: getFirstValue(latestRow, ["tmSeq", "tm_seq"]),
      all_end_time: latestAllEnd,
      sort_value: historySortValue(latestRow),
      source_type: "getPwnCd"
    }];
  }

  if (!historyIsActiveCommand(latestRow)) return [];
  if (isPastDateTime(latestAllEnd) || (latestEnd && isPastDateTime(latestEnd))) {
    return [];
  }

  return [{
    type: latestLevel,
    announce_time: historyAnnouncement(latestRow) || fallbackAnnounce,
    start_time: historyStart(latestRow) || fallbackStart,
    end_time: latestEnd,
    release_notice: latestEnd && !isPastDateTime(latestEnd) ? formatShortReleaseDateTime(latestEnd) : "",
    command: historyCommand(latestRow),
    is_release_pending: false,
    area_name: getFirstValue(latestRow, ["areaName", "area_name"]),
    tm_seq: getFirstValue(latestRow, ["tmSeq", "tm_seq"]),
    all_end_time: latestAllEnd,
    sort_value: historySortValue(latestRow),
    source_type: "getPwnCd"
  }];
}

function getWarningLevel(text, preliminary = false) {
  const value = normalizeWeatherText(text);
  if (preliminary || /예비특보/.test(value)) return "풍랑 예비특보";
  if (/풍랑경보/.test(value)) return "풍랑경보";
  if (/풍랑주의보/.test(value)) return "풍랑주의보";
  return "";
}

function extractAreaWarnings(weather) {
  const warningRows = Array.isArray(weather.warnings) ? weather.warnings : [];
  const messageRows = Array.isArray(weather.warning_messages) ? weather.warning_messages : [];
  const historyRows = Array.isArray(weather.warning_history) ? weather.warning_history : [];
  const areaResults = new Map();

  for (const area of WEATHER_AREA_LIST) {
    areaResults.set(area.name, {
      name: area.name,
      group: area.group,
      statusLevels: new Set(),
      directReleaseNotice: "",
      fallbackReleaseNotice: "",
      currentDetails: [],
      preliminaryDetails: []
    });
  }

  const groupFallbackNotices = new Map();
  const combinedBulletinRows = [...warningRows, ...messageRows];

  for (const row of combinedBulletinRows) {
    const currentLines = splitWeatherLines(row.current_status || row.raw?.t6 || "");
    const preliminaryLines = splitWeatherLines(row.preliminary_status || row.raw?.t7 || "");
    const combinedText = [row.title, row.affected_area, row.content, row.other, row.current_status, row.preliminary_status]
      .filter(Boolean)
      .join("\n");
    const noticeFromRow = extractReleaseNotice(combinedText);

    if (noticeFromRow) {
      for (const group of WEATHER_AREAS) {
        if (normalizeAreaName(combinedText).includes(normalizeAreaName(group.group)) && !groupFallbackNotices.has(group.group)) {
          groupFallbackNotices.set(group.group, noticeFromRow);
        }
      }
    }

    for (const area of WEATHER_AREA_LIST) {
      const target = areaResults.get(area.name);
      let areaMentionedInRow = false;

      for (const line of currentLines) {
        if (/해제/.test(line) && !/예고/.test(line)) continue;
        const level = getWarningLevel(line);
        if (!level || !areaMentioned(line, area)) continue;
        areaMentionedInRow = true;
        target.statusLevels.add(level);
        if (!target.currentDetails.some(item => item.type === level)) {
          target.currentDetails.push({
            type: level,
            text: `${level} : ${area.name}`,
            announce_time: "",
            start_time: "",
            end_time: "",
            release_notice: "",
            source_type: "getPwnStatus"
          });
        }
      }
      for (const line of preliminaryLines) {
        if (!/예비특보/.test(line) || !areaMentioned(line, area)) continue;
        areaMentionedInRow = true;
        if (!target.preliminaryDetails.some(item => item.type === "풍랑 예비특보")) {
          target.preliminaryDetails.push({
            type: "풍랑 예비특보",
            text: `풍랑 예비특보 : ${area.name}`,
            announce_time: "",
            start_time: findDateTime(line),
            end_time: "",
            release_notice: "",
            source_type: "getPwnStatus"
          });
        }
      }
      if (!areaMentionedInRow && areaMentioned(combinedText, area)) {
        areaMentionedInRow = true;
      }
      if (areaMentionedInRow && noticeFromRow && !target.directReleaseNotice) {
        target.directReleaseNotice = noticeFromRow;
      }
    }
  }

  const hasStatusSnapshot = warningRows.some(row => Boolean(row.current_status || row.raw?.t6));

  for (const area of WEATHER_AREA_LIST) {
    const target = areaResults.get(area.name);
    const historyDetails = getAreaHistoryDetails(historyRows, area);
    const latestHistory = historyDetails[0] || null;

    if (hasStatusSnapshot && target.statusLevels.size > 0) {
      target.currentDetails = target.currentDetails.filter(item => target.statusLevels.has(item.type));
      if (latestHistory) {
        if (latestHistory.type === "풍랑주의보") {
          target.currentDetails = target.currentDetails.filter(item => item.type !== "풍랑경보");
        }
        const existing = target.currentDetails.find(item => item.type === latestHistory.type);
        if (existing) {
          existing.announce_time = latestHistory.announce_time || existing.announce_time;
          existing.start_time = latestHistory.start_time || existing.start_time;
          existing.end_time = latestHistory.end_time || existing.end_time;
          existing.source_type = "getPwnCd";
        } else if (latestHistory.is_release_pending) {
          target.currentDetails.push({
            type: latestHistory.type,
            text: `${latestHistory.type} : ${area.name}`,
            announce_time: latestHistory.announce_time,
            start_time: latestHistory.start_time,
            end_time: latestHistory.end_time,
            release_notice: latestHistory.release_notice || "",
            source_type: "getPwnCd"
          });
        }
      }
    } else if (latestHistory) {
      target.currentDetails = [{
        type: latestHistory.type,
        text: `${latestHistory.type} : ${area.name}`,
        announce_time: latestHistory.announce_time,
        start_time: latestHistory.start_time,
        end_time: latestHistory.end_time,
        release_notice: latestHistory.release_notice || "",
        source_type: "getPwnCd"
      }];
    } else {
      target.currentDetails = [];
    }

    target.currentDetails = target.currentDetails.filter(item => {
      if (item.type !== "풍랑경보") return true;
      return Boolean(item.announce_time || item.start_time || item.end_time);
    });

    const historyNotice = latestHistory?.release_notice || "";
    const groupNotice = groupFallbackNotices.get(target.group) || "";
    const rawNotice = target.directReleaseNotice || groupNotice || historyNotice || "";
    const finalNotice = normalizeReleaseLabel(rawNotice);

    target.fallbackReleaseNotice = groupNotice;
    target.currentDetails.forEach(item => {
      item.release_notice = finalNotice;
    });
    target.finalReleaseNotice = finalNotice;
  }

  return {
    success: true,
    worker_version: WORKER_VERSION,
    updated_at: weather.updated_at,
    source: "기상청 특보현황·통보문 및 특보코드 조회서비스",
    history_from_date: weather.warning_history_info?.from_date || "",
    history_to_date: weather.warning_history_info?.to_date || "",
    history_count: historyRows.length,
    message_count: messageRows.length,
    total_area_count: 7,
    areas: WEATHER_AREAS.map(group => ({
      group: group.group,
      areas: group.areas.map(area => {
        const source = areaResults.get(area.name);
        const currentDetails = [...new Map(source.currentDetails.map(d => [d.type, d])).values()];
        const preliminaryDetails = [...new Map(source.preliminaryDetails.map(d => [d.type, d])).values()];
        return {
          name: area.name,
          release_notice: source.finalReleaseNotice || "",
          current_status: currentDetails.length ? [...new Set(currentDetails.map(d => d.type))] : "특보 없음",
          preliminary_status: preliminaryDetails.map(d => d.text),
          current_details: currentDetails.map(({ type, text, announce_time, start_time, end_time, release_notice }) => ({
            type, text, announce_time, start_time, end_time, release_notice
          })),
          preliminary_details: preliminaryDetails.map(({ type, text, announce_time, start_time, end_time, release_notice }) => ({
            type, text, announce_time, start_time, end_time, release_notice
          }))
        };
      })
    }))
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path.startsWith("/api/") && request.method !== "GET") {
      return json({ success: false, message: "GET 요청만 허용됩니다." }, 405);
    }
    if (path === "/api/health") {
      return json({
        success: true,
        worker_version: WORKER_VERSION,
        service: "mokpo-operation-board",
        worker: "connected",
        kompasKey: Boolean(env.KOMPAS_SERVICE_KEY),
        weatherKey: Boolean(env.WEATHER_SERVICE_KEY),
        fleetCount: FLEET.length,
        weatherAreaCount: WEATHER_AREA_LIST.length,
        time: new Date().toISOString()
      });
    }
    if (path === "/api/ships") {
      try { return json(await fetchShipBoard(env, url)); }
      catch (error) { return json({ success: false, message: "KOMPAS 선박 현황 조회에 실패했습니다.", detail: error.message, ships: [] }, 502); }
    }
    if (path === "/api/kompas") {
      try {
        const result = await fetchAllKompasRows(env, url);
        return json({ success: true, date: result.date, total_count: result.totalCount, fetched_count: result.fetchedCount, items: result.rows });
      } catch (error) { return json({ success: false, message: "KOMPAS 운항정보 조회에 실패했습니다.", detail: error.message }, 502); }
    }
    if (path === "/api/weather/areas") {
      try { return json(extractAreaWarnings(await fetchKmaWeather(env, url))); }
      catch (error) { return json({ success: false, message: "해역별 기상특보 조회에 실패했습니다.", detail: error.message, total_area_count: 7, areas: [] }, 502); }
    }
    if (path === "/api/weather/history") {
      try {
        const weather = await fetchKmaWeather(env, url);
        return json({
          success: true, source: "기상청 특보코드 조회서비스 getPwnCd",
          info: weather.warning_history_info, rows: weather.warning_history
        });
      } catch (error) { return json({ success: false, message: "기상특보 이력 조회에 실패했습니다.", detail: error.message }, 502); }
    }
    if (path === "/api/weather/debug") {
      try {
        const weather = await fetchKmaWeather(env, url);
        const extracted = extractAreaWarnings(weather);
        const southWestArea = WEATHER_AREA_LIST.find(a => a.name === "남해서부서쪽먼바다");
        const southWestHistory = (weather.warning_history || [])
          .filter(row => historyAreaMatches(row, southWestArea) && historyWarningType(row) === "6")
          .sort((a, b) => historySortValue(b).localeCompare(historySortValue(a)))
          .slice(0, 5);

        return json({
          success: true,
          worker_version: WORKER_VERSION,
          status_count: weather.warnings?.length || 0,
          message_info: weather.warning_message_info,
          msg_count: weather.warning_messages?.length || 0,
          status_samples: (weather.warnings || []).map(w => ({
            t1: w.title, t2: w.affected_area, t3: w.effective_time, t5: w.status_time,
            t6: w.current_status, t7: w.preliminary_status,
            t4_notice: extractReleaseNotice(w.content),
            other_notice: extractReleaseNotice(w.other),
            t4_preview: String(w.content || "").slice(0, 400),
            other_preview: String(w.other || "").slice(0, 400)
          })),
          msg_samples: (weather.warning_messages || []).slice(0, 3).map(m => ({
            title: m.title,
            affected_area: m.affected_area,
            notice: extractReleaseNotice([m.title, m.affected_area, m.content, m.other].join("\n")),
            content_preview: String(m.content || "").slice(0, 400)
          })),
          south_west_sea_history: southWestHistory,
          extracted_areas: extracted.areas
        });
      } catch (error) {
        return json({ success: false, message: "디버그 조회 실패", detail: error.message }, 502);
      }
    }
    return json({ success: false, message: "Not Found" }, 404);
  }
};
