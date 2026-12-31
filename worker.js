const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2";

const KMA_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnStatus";

const KMA_HISTORY_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnCd";

const KMA_MSG_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getWthrWrnMsg";

const WORKER_VERSION = "2027-01-01-fixed-release-and-priority";
const SHIP_CACHE_TTL_MS = 5 * 60 * 1000;
const WEATHER_CACHE_TTL_MS = 5 * 60 * 1000;

let shipCache = { expires: 0, data: null };
let weatherCache = { expires: 0, data: null };

const RESERVE_SHIPS = new Set(["엔젤호", "섬사랑17"]);

const TRIP_OVERRIDES = {
  "퀸제누비아": { mode: "fixed", trips: 2 },
  "퀸제누비아2": { mode: "fixed", trips: 2 },
  "퀸메리": { mode: "fixed", trips: 2 },
  "뉴퀸": { mode: "direction", port: "목포", trips: 2 },
  "뉴돌핀": { mode: "direction", port: "목포", trips: 2, swapGroup: "fast3" },
  "썬라이즈호": { mode: "direction", port: "목포", trips: 1, swapGroup: "fast3" },
  "뉴엔젤": { mode: "rotation", group: "fast3" },
  "대흥고속카페리": { mode: "direction", port: "남강", trips: 4 },
  "섬드리비금농협고속페리": { mode: "direction", port: "남강", trips: 6 },
  "뉴드림": { mode: "fixed", trips: 1 },
  "우도랜드1호": { mode: "fixed", trips: 4 },
  "퍼스트엔젤": { mode: "fixed", trips: 2 },
  "영광사랑": { mode: "fixed", trips: 4 },
  "천사1": { mode: "direction", port: "목포", trips: 3 },
  "천사3": { mode: "direction", port: "목포", trips: 3 },
  "천사2": { mode: "direction", port: "송도", trips: 5 },
  "슬로시티": { mode: "direction", port: "증도", trips: 4 },
  "슬로시티3": { mode: "direction", port: "하의", trips: 4 },
  "슬로시티5": { mode: "fixed", trips: 4 },
  "슬로시티6": { mode: "fixed", trips: 4 },
  "섬사랑3": { mode: "fixed", trips: 2 },
  "섬사랑6": { mode: "fixed", trips: 2 },
  "섬사랑11": { mode: "fixed", trips: 2 },
  "섬사랑15": { mode: "fixed", trips: 2 },
  "섬사랑12": { mode: "direction", port: "향화", trips: 3 },
  "섬사랑16": { mode: "variable", port: "계마", candidates: [1, 2] },
  "섬사랑10": { mode: "daily_swap", pair: "섬사랑13", trips: 1 },
  "섬사랑13": { mode: "daily_swap", pair: "섬사랑10", trips: 1 },
  "도초카훼리": { mode: "weekday_table", thuFriTrips: 7, defaultTrips: 6, excludeThirdSaturday: true },
  "엔젤호": { mode: "reserve_fallback" },
  "섬사랑17": { mode: "reserve_fallback" }
};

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
  { company: "신안군", name: "섬사랑6", aliases: ["섬사랑6", "섬사랑6호"], routeMustContain: ["도초", "우이"], tonnage: "185", capacity: "120", crew: "4", launch: "24.06.27", speed: "13.5" },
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
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function koreaDate() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date()).map(x => [x.type, x.value])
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
  if (kst < anniv) { years -= 1; anniv.setFullYear(kst.getFullYear() - 1); }
  const days = Math.floor((kst - anniv) / 86400000);
  return `${Math.max(0, years)}년 ${Math.max(0, days)}일`;
}

function getKoreaMinutesNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).map(x => [x.type, x.value])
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
  const mins = getScheduleMinutes(row);
  if (mins === null) return "";
  const h = String(Math.floor(mins / 60)).padStart(2, "0");
  const m = String(mins % 60).padStart(2, "0");
  return `${h}:${m}`;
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
    headers: { "Accept": "application/json", "User-Agent": "KOMSA-Mokpo-Operation-Board/1.0" }
  });
  const raw = await response.text();
  if (!response.ok) throw new Error(`외부 API HTTP ${response.status}: ${raw.slice(0, 1000)}`);
  let payload;
  try { payload = JSON.parse(raw.replace(/^\uFEFF/, "")); }
  catch { throw new Error("외부 API 응답을 JSON으로 해석하지 못했습니다."); }
  const header = payload?.response?.header || {};
  const code = String(header.resultCode || "");
  const message = String(header.resultMsg || "");
  if (!["", "00", "0", "0000"].includes(code) && !(code === "200" && message.toUpperCase() === "NORMAL_SERVICE")) {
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
  return String(value || "").replace(/\s+/g, "").replace(/[·ㆍ\-_.()（）]/g, "").replace(/호$/, "").toLowerCase();
}
function getApiShipName(row) { return String(row.psnshp_nm || row.ship_nm || row.vsl_nm || "").trim(); }
function getApiRoute(row) { return String(row.lcns_seawy_nm || row.nvg_seawy_nm || "").trim(); }
function matchesFleetShip(ship, row) {
  const apiName = normalizeShipName(getApiShipName(row));
  if (!apiName) return false;
  if (!ship.aliases.some(alias => normalizeShipName(alias) === apiName)) return false;
  if (ship.routeMustContain) {
    const route = getApiRoute(row).replace(/\s+/g, "");
    return ship.routeMustContain.every(word => route.includes(word));
  }
  return true;
}
function getApiStatus(row) {
  const value = String(row.nvg_se_nm || "").trim();
  if (value.includes("통제")) return { status: "운항통제", reason: String(row.cntrl_rsn_nm || row.cnls_etc_rsn || "운항통제").trim() };
  if (value.includes("비운")) return { status: "비운항", reason: String(row.nnavi_rsn_nm || row.cnls_etc_rsn || "비운항").trim() };
  return { status: "운항 중", reason: "" };
}

function getEffectiveTripCount(ship, matchedRows, dateStr) {
  const ov = TRIP_OVERRIDES[ship.name];
  if (!ov) return matchedRows.length;
  if (ov.mode === "fixed" || ov.mode === "daily_swap") return ov.trips;
  if (ov.mode === "direction") {
    const dirCount = matchedRows.filter(r => String(r.oport_nm || "").includes(ov.port)).length;
    return dirCount || ov.trips;
  }
  if (ov.mode === "weekday_table") {
    const y = Number(dateStr.slice(0, 4));
    const m = Number(dateStr.slice(4, 6)) - 1;
    const d = Number(dateStr.slice(6, 8));
    const dow = new Date(Date.UTC(y, m, d)).getUTCDay();
    if (dow === 4 || dow === 5) return ov.thuFriTrips;
    const weekOfMonth = Math.ceil((d + new Date(Date.UTC(y, m, 1)).getUTCDay()) / 7);
    if (dow === 6 && ov.excludeThirdSaturday && weekOfMonth === 3) return ov.defaultTrips;
    return ov.defaultTrips;
  }
  return matchedRows.length;
}

function buildCompactReason(ship, matchedRows, currentStatus, effectiveTrips) {
  if (RESERVE_SHIPS.has(ship.name)) {
    if (currentStatus.status === "운항통제") return currentStatus.reason || "운항통제";
    if (currentStatus.status === "비운항") return currentStatus.reason || "비운항";
    return "";
  }
  if (currentStatus.status === "운항 중") return "";
  if (currentStatus.status === "비운항") return currentStatus.reason || "비운항";
  const statuses = matchedRows.map(r => getApiStatus(r));
  const controlledCount = statuses.filter(s => s.status === "운항통제").length;
  const reason = currentStatus.reason || "운항통제";
  const isAllControlled =
    matchedRows.length > 0 &&
    (controlledCount === matchedRows.length || (effectiveTrips > 0 && controlledCount >= effectiveTrips));
  return isAllControlled ? `전항차 통제-${reason}` : `일부 통제-${reason}`;
}

function buildShipStatus(ship, rows, dateStr) {
  const matchedRows = rows.filter(row => matchesFleetShip(ship, row)).sort(compareScheduleRows);
  const baseSpec = {
    company: ship.company, name: ship.name, launch: ship.launch || "", tonnage: ship.tonnage || "",
    capacity: ship.capacity || "", crew: ship.crew || "", speed: ship.speed || "", age: calcShipAge(ship.launch)
  };
  if (!matchedRows.length) {
    return { ...baseSpec, route: "", status: "비운항", reason: "금일 운항일정 없음", schedule_count: 0 };
  }
  const route = matchedRows.map(getApiRoute).find(Boolean) || "";
  const today = dateStr || koreaDate();
  const nowMinutes = getKoreaMinutesNow();
  const effectiveTrips = getEffectiveTripCount(ship, matchedRows, today);

  const annotated = matchedRows.map(row => ({
    row,
    date: String(row.rlvt_ymd || today),
    minutes: getScheduleMinutes(row),
    ...getApiStatus(row)
  }));

  const controlled = annotated.filter(item => item.status === "운항통제");
  const activeControlled = controlled.filter(item =>
    item.date < today || (item.date === today && (item.minutes === null || item.minutes <= nowMinutes))
  );
  const upcomingControlled = controlled.filter(item =>
    item.date > today || (item.date === today && item.minutes !== null && item.minutes > nowMinutes)
  );

  // 통제 시각 도달(또는 시각 미기재) -> 빨간 행 전환
  if (activeControlled.length > 0) {
    const target = activeControlled[activeControlled.length - 1];
    return {
      ...baseSpec,
      route,
      status: "운항통제",
      reason: buildCompactReason(ship, matchedRows, target, effectiveTrips),
      schedule_count: effectiveTrips
    };
  }

  let currentIndex = -1, firstTodayIndex = -1, lastPastIndex = -1;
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

  const currentStatus = getApiStatus(matchedRows[currentIndex]);

  // 통제 시각 도래 전 -> 정상(또는 비운항) 행 유지 + 비고에 예고 표시
  if (upcomingControlled.length > 0 && !RESERVE_SHIPS.has(ship.name)) {
    const nextCtrl = upcomingControlled[0];
    const sailTime = formatSailTime(nextCtrl.row);
    const rsn = nextCtrl.reason || "운항통제";
    return {
      ...baseSpec,
      route,
      status: currentStatus.status === "비운항" ? "비운항" : "운항 중",
      reason: sailTime ? `통제예고 ${sailTime} - ${rsn}` : `통제예고 - ${rsn}`,
      schedule_count: effectiveTrips
    };
  }

  const finalReason = buildCompactReason(ship, matchedRows, currentStatus, effectiveTrips);
  return { ...baseSpec, route, status: currentStatus.status, reason: finalReason, schedule_count: effectiveTrips };
}

async function fetchShipBoard(env, requestUrl) {
  const forceRefresh = requestUrl.searchParams.has("refresh");
  if (shipCache.data && Date.now() < shipCache.expires && !forceRefresh) return shipCache.data;
  const schedule = await fetchAllKompasRows(env, requestUrl);
  const ships = FLEET.map(ship => buildShipStatus(ship, schedule.rows, schedule.date));
  const result = {
    success: true, version: WORKER_VERSION, date: schedule.date, updated_at: new Date().toISOString(),
    total_count: ships.length, kompas_total_count: schedule.totalCount, kompas_fetched_count: schedule.fetchedCount, ships
  };
  shipCache = { expires: Date.now() + SHIP_CACHE_TTL_MS, data: result };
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
  if (m) return `${m[1]}.${String(m[2]).padStart(2,"0")}.${String(m[3]).padStart(2,"0")} ${m[4]}:${m[5]}`;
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
  if (/^해제\s*예고/.test(raw)) return raw.replace(/^해제\s*예고\s*[:：]?\s*/, "해제예고 ");
  if (/해제\s*예정/.test(raw)) {
    const cleaned = raw.replace(/\s*해제\s*예정$/, "").trim();
    return cleaned ? `해제예고 ${cleaned}` : "해제예고";
  }
  return `해제예고 ${raw}`;
}

function isPastKoreanDayNotice(notice) {
  const m = String(notice || "").match(/(\d{1,2})\s*일/);
  if (!m) return false;
  const noticeDay = Number(m[1]);
  const today = koreaDate();
  const todayMonth = Number(today.slice(4, 6));
  const todayDay = Number(today.slice(6, 8));

  // 연초(1월 1~3일)에 지난달 말(25~31일) 예고는 과거로 판단
  if (todayMonth === 1 && todayDay <= 3 && noticeDay >= 25) return true;
  // 연말(12월 28~31일)에 다음달 초(1~3일) 예고는 미래로 판단
  if (todayMonth === 12 && todayDay >= 28 && noticeDay <= 3) return false;

  if (Math.abs(todayDay - noticeDay) > 20) return false;
  return noticeDay < todayDay;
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
    if (match) { const formatted = formatKmaDateTime(match[0]); if (formatted) return formatted; }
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
          const label = normalizeReleaseLabel(val);
          if (isPastKoreanDayNotice(label)) continue;
          return label;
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

function splitWeatherLines(value) { return normalizeWeatherText(value).split(/\n/).map(s => s.trim()).filter(Boolean); }
function normalizeAreaName(value) { return normalizeWeatherText(value).replace(/\s+/g, "").replace(/[(),.·ㆍ]/g, ""); }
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
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).map(x => [x.type, x.value])
  );
  return `${parts.year}${parts.month}${parts.day}${parts.hour}${parts.minute}`;
}

function mapWarningRow(item) {
  return {
    title: item.t1 || item.title || "", affected_area: item.t2 || "", effective_time: item.t3 || "",
    content: item.t4 || item.content || "", status_time: item.t5 || "", current_status: item.t6 || "",
    preliminary_status: item.t7 || "", other: item.other || "",
    tmFc: item.tmFc || item.tm_fc || item.TM_FC || "", tmEf: item.tmEf || item.tm_ef || item.TM_EF || "",
    tmEd: item.tmEd || item.tm_ed || item.TM_ED || "", raw: item
  };
}

async function fetchKmaStatus(env) {
  const serviceKey = String(env.WEATHER_SERVICE_KEY || "").trim();
  if (!serviceKey) throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  const apiUrl = new URL(KMA_API_URL);
  apiUrl.searchParams.set("serviceKey", serviceKey);
  apiUrl.searchParams.set("pageNo", "1"); apiUrl.searchParams.set("numOfRows", "100"); apiUrl.searchParams.set("dataType", "JSON");
  const payload = await callExternalApi(apiUrl.toString());
  const rows = rowsFromPayload(payload);
  return { updated_at: new Date().toISOString(), total_count: Number(payload?.response?.body?.totalCount || rows.length), warnings: rows.map(mapWarningRow), raw: payload };
}

async function fetchKmaWarningMessages(env) {
  const serviceKey = String(env.WEATHER_SERVICE_KEY || "").trim();
  if (!serviceKey) throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  const fromDate = getDateDaysAgo(2), toDate = koreaDate();
  const apiUrl = new URL(KMA_MSG_API_URL);
  apiUrl.searchParams.set("serviceKey", serviceKey);
  apiUrl.searchParams.set("pageNo", "1"); apiUrl.searchParams.set("numOfRows", "100"); apiUrl.searchParams.set("dataType", "JSON");
  apiUrl.searchParams.set("fromTmFc", fromDate); apiUrl.searchParams.set("toTmFc", toDate); apiUrl.searchParams.set("stnId", "108");
  try {
    const payload = await callExternalApi(apiUrl.toString());
    const rows = rowsFromPayload(payload);
    return { ok: true, from_date: fromDate, to_date: toDate, total_count: Number(payload?.response?.body?.totalCount || rows.length), messages: rows.map(mapWarningRow), raw: payload };
  } catch (error) {
    return { ok: false, error: error.message, from_date: fromDate, to_date: toDate, total_count: 0, messages: [], raw: null };
  }
}

async function fetchKmaWarningHistory(env) {
  const serviceKey = String(env.WEATHER_SERVICE_KEY || "").trim();
  if (!serviceKey) throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  const fromDate = getDateDaysAgo(2), toDate = koreaDate();
  const allRows = [];
  const numOfRows = 100;
  let pageNo = 1, totalCount = 0;
  while (pageNo <= 50) {
    const apiUrl = new URL(KMA_HISTORY_API_URL);
    apiUrl.searchParams.set("serviceKey", serviceKey);
    apiUrl.searchParams.set("pageNo", String(pageNo)); apiUrl.searchParams.set("numOfRows", String(numOfRows));
    apiUrl.searchParams.set("dataType", "JSON"); apiUrl.searchParams.set("fromTmFc", fromDate); apiUrl.searchParams.set("toTmFc", toDate);
    apiUrl.searchParams.set("warningType", "6"); apiUrl.searchParams.set("stnId", "108");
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
  const forceRefresh = requestUrl.searchParams.has("refresh");
  if (weatherCache.data && Date.now() < weatherCache.expires && !forceRefresh) return weatherCache.data;
  const [status, history, messages] = await Promise.all([
    fetchKmaStatus(env),
    fetchKmaWarningHistory(env),
    fetchKmaWarningMessages(env)
  ]);
  const result = {
    success: true, updated_at: new Date().toISOString(), cache_ttl_ms: WEATHER_CACHE_TTL_MS,
    total_count: status.total_count, warnings: status.warnings, warning_messages: messages.messages,
    warning_message_info: { ok: messages.ok, error: messages.error || "", from_date: messages.from_date, to_date: messages.to_date, total_count: messages.total_count },
    warning_history: history.rows,
    warning_history_info: { from_date: history.from_date, to_date: history.to_date, total_count: history.total_count, fetched_count: history.fetched_count },
    raw: status.raw
  };
  weatherCache = { expires: Date.now() + WEATHER_CACHE_TTL_MS, data: result };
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
function historyAreaMatches(row, area) { return areaMentioned(getFirstValue(row, ["areaName", "area_name", "AREANAME"]), area); }
function historyIsActiveCommand(row) { return ["1", "3", "6", "7"].includes(historyCommand(row)); }
function historyIsReleaseCommand(row) { return ["2", "8"].includes(historyCommand(row)); }
function historyTmFcDigits(row) { return String(getFirstValue(row, ["tmFc", "tm_fc", "TM_FC"])).replace(/\D/g, ""); }
function historySortValue(row) {
  const tmFc = historyTmFcDigits(row);
  const tmSeq = String(getFirstValue(row, ["tmSeq", "tm_seq", "TMSEQ"])).padStart(4, "0");
  return `${tmFc}${tmSeq}`;
}
function isPastDateTime(formatted) {
  if (!formatted) return false;
  const digits = formatted.replace(/\D/g, "");
  if (digits.length < 12) return false;
  return digits.slice(0, 12) <= getKoreaDateTimeDigits();
}

function getRowTmFcDigits(row) {
  return String(
    getFirstValue(row, ["tmFc", "tm_fc", "TM_FC"]) ||
    row?.raw?.tmFc ||
    row?.raw?.tm_fc ||
    ""
  ).replace(/\D/g, "");
}

function getAreaHistoryState(historyRows, area) {
  const matched = historyRows
    .filter(row => historyAreaMatches(row, area) && historyWarningType(row) === "6" && !historyCancelled(row))
    .sort((a, b) => historySortValue(a).localeCompare(historySortValue(b)));

  if (!matched.length) {
    return { hasHistory: false, isReleased: false, latestTmFc: "", detail: null };
  }

  const latestRow = matched[matched.length - 1];
  const latestTmFc = historyTmFcDigits(latestRow);
  const latestLevel = historyWarningLevel(latestRow);
  const latestEnd = historyEnd(latestRow);
  const latestAllEnd = historyAllEnd(latestRow);
  const cmd = historyCommand(latestRow);

  const latestActiveRow = [...matched]
    .reverse()
    .find(row => historyIsActiveCommand(row) && (historyStart(row) || historyAnnouncement(row)));

  const activeTmFc = latestActiveRow ? historyTmFcDigits(latestActiveRow) : "";
  const fallbackAnnounce = latestActiveRow ? historyAnnouncement(latestActiveRow) : "";
  const fallbackStart = latestActiveRow ? historyStart(latestActiveRow) : "";

  if (historyIsReleaseCommand(latestRow) && (!activeTmFc || activeTmFc <= latestTmFc)) {
    return { hasHistory: true, isReleased: true, latestTmFc, detail: null };
  }

  if (!historyIsActiveCommand(latestRow)) {
    return { hasHistory: true, isReleased: true, latestTmFc, detail: null };
  }

  if (isPastDateTime(latestAllEnd) || (latestEnd && isPastDateTime(latestEnd))) {
    return { hasHistory: true, isReleased: true, latestTmFc, detail: null };
  }

  if (!latestLevel) {
    return { hasHistory: true, isReleased: false, latestTmFc, detail: null };
  }

  const futureEnd = latestEnd && !isPastDateTime(latestEnd) ? latestEnd : "";
  return {
    hasHistory: true,
    isReleased: false,
    latestTmFc,
    detail: {
      type: latestLevel,
      text: `${latestLevel} : ${area.name}`,
      announce_time: historyAnnouncement(latestRow) || fallbackAnnounce,
      start_time: historyStart(latestRow) || fallbackStart,
      end_time: latestEnd,
      release_notice: futureEnd ? formatShortReleaseDateTime(futureEnd) : "",
      command: cmd,
      is_release_pending: false,
      source_type: "getPwnCd"
    }
  };
}

function getWarningLevel(text, preliminary = false) {
  const value = normalizeWeatherText(text);
  if (preliminary || /예비특보/.test(value)) return "풍랑 예비특보";
  if (/풍랑경보/.test(value)) return "풍랑경보";
  if (/풍랑주의보/.test(value)) return "풍랑주의보";
  return "";
}

function warningPriority(type) {
  if (/경보/.test(type)) return 3;
  if (/주의보/.test(type)) return 2;
  if (/예비/.test(type)) return 1;
  return 0;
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
      explicitReleased: false,
      explicitReleaseTmFc: "",
      directReleaseNotice: "",
      directNoticeTmFc: "",
      currentDetails: [],
      preliminaryDetails: []
    });
  }

  const allTextRows = [...warningRows, ...messageRows].sort((a, b) =>
    getRowTmFcDigits(b).localeCompare(getRowTmFcDigits(a))
  );
  const latestGlobalTmFc = allTextRows[0] ? getRowTmFcDigits(allTextRows[0]) : "";
  const latestDayPrefix = latestGlobalTmFc.slice(0, 8) || koreaDate();

  for (const row of allTextRows) {
    const rowTmFc = getRowTmFcDigits(row);
    const isRecentRow = !rowTmFc || rowTmFc.slice(0, 8) >= latestDayPrefix || rowTmFc >= getDateDaysAgo(1) + "0000";

    const currentLines = splitWeatherLines(row.current_status || row.raw?.t6 || "");
    const preliminaryLines = splitWeatherLines(row.preliminary_status || row.raw?.t7 || "");
    const combinedText = [
      row.title, row.affected_area, row.content, row.other, row.current_status, row.preliminary_status
    ].filter(Boolean).join("\n");
    const noticeFromRow = isRecentRow ? extractReleaseNotice(combinedText) : "";

    for (const area of WEATHER_AREA_LIST) {
      const target = areaResults.get(area.name);
      let mentioned = false;

      for (const line of currentLines) {
        if (!areaMentioned(line, area)) continue;
        mentioned = true;

        if (/해제/.test(line) && !/예고/.test(line)) {
          if (!target.explicitReleaseTmFc || rowTmFc >= target.explicitReleaseTmFc) {
            target.explicitReleased = true;
            target.explicitReleaseTmFc = rowTmFc;
          }
          continue;
        }

        const level = getWarningLevel(line);
        if (!level) continue;
        target.statusLevels.add(level);
        if (!target.currentDetails.some(item => item.type === level)) {
          target.currentDetails.push({
            type: level, text: `${level} : ${area.name}`,
            announce_time: "", start_time: "", end_time: "", release_notice: ""
          });
        }
      }

      for (const line of preliminaryLines) {
        if (!/예비특보/.test(line) || !areaMentioned(line, area)) continue;
        mentioned = true;
        if (!target.preliminaryDetails.some(item => item.type === "풍랑 예비특보")) {
          target.preliminaryDetails.push({
            type: "풍랑 예비특보", text: `풍랑 예비특보 : ${area.name}`,
            announce_time: "", start_time: findDateTime(line), end_time: "", release_notice: ""
          });
        }
      }

      if (!mentioned && areaMentioned(combinedText, area)) mentioned = true;
      if (mentioned && noticeFromRow && (!target.directReleaseNotice || rowTmFc > target.directNoticeTmFc)) {
        target.directReleaseNotice = noticeFromRow;
        target.directNoticeTmFc = rowTmFc;
      }
    }
  }

  const hasStatusSnapshot = warningRows.some(row => Boolean(row.current_status || row.raw?.t6));
  const areas = [];

  for (const area of WEATHER_AREA_LIST) {
    const target = areaResults.get(area.name);
    const histState = getAreaHistoryState(historyRows, area);
    const latestHistory = histState.detail;

    const releasedByHistory = histState.hasHistory && histState.isReleased;
    const releasedBySnapshot =
      target.explicitReleased &&
      (!histState.latestTmFc || target.explicitReleaseTmFc >= histState.latestTmFc);

    if (releasedByHistory || releasedBySnapshot) {
      target.currentDetails = [];
      target.preliminaryDetails = [];
    } else if (hasStatusSnapshot) {
      target.currentDetails = target.currentDetails.filter(item => target.statusLevels.has(item.type));
      if (latestHistory) {
        const existing = target.currentDetails.find(item => item.type === latestHistory.type);
        if (existing) {
          existing.announce_time = latestHistory.announce_time || existing.announce_time;
          existing.start_time = latestHistory.start_time || existing.start_time;
          existing.end_time = latestHistory.end_time || existing.end_time;
        } else if (!target.currentDetails.length) {
          target.currentDetails.push({
            type: latestHistory.type, text: `${latestHistory.type} : ${area.name}`,
            announce_time: latestHistory.announce_time, start_time: latestHistory.start_time, end_time: latestHistory.end_time, release_notice: ""
          });
        }
      }
    } else if (latestHistory) {
      target.currentDetails = [{
        type: latestHistory.type, text: `${latestHistory.type} : ${area.name}`,
        announce_time: latestHistory.announce_time, start_time: latestHistory.start_time, end_time: latestHistory.end_time, release_notice: ""
      }];
    } else {
      target.currentDetails = [];
    }

    // 해역별 최상위 특보 1개만 유지 (경보 > 주의보 > 예비특보)
    if (target.currentDetails.length > 0) {
      target.currentDetails.sort((a, b) => warningPriority(b.type) - warningPriority(a.type));
      target.currentDetails = [target.currentDetails[0]];
      target.preliminaryDetails = [];
    } else if (target.preliminaryDetails.length > 1) {
      target.preliminaryDetails = [target.preliminaryDetails[0]];
    }

    const hasAnyAlert = target.currentDetails.length > 0 || target.preliminaryDetails.length > 0;
    // 통보문 명시 예고(directReleaseNotice) 우선, 없을 때만 getPwnCd 종료시각 사용 (그룹 폴백 교차 오염 차단)
    const finalNotice = hasAnyAlert
      ? normalizeReleaseLabel(target.directReleaseNotice || latestHistory?.release_notice || "")
      : "";

    areas.push({
      name: target.name,
      group: target.group,
      current_status: target.currentDetails.map(d => d.type).join(", ") || "특보 없음",
      current_details: target.currentDetails,
      preliminary_details: target.preliminaryDetails,
      release_notice: finalNotice
    });
  }

  return areas;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/ships" || url.pathname.endsWith("/ships")) {
        return json(await fetchShipBoard(env, url));
      }
      if (
        url.pathname === "/api/weather" ||
        url.pathname === "/api/weather/areas" ||
        url.pathname.endsWith("/weather") ||
        url.pathname.endsWith("/areas")
      ) {
        const weather = await fetchKmaWeather(env, url);
        return json({
          success: true, version: WORKER_VERSION, updated_at: weather.updated_at,
          cache_ttl_ms: WEATHER_CACHE_TTL_MS, areas: extractAreaWarnings(weather)
        });
      }
      return json({ success: false, error: "Not Found" }, 404);
    } catch (error) {
      return json({ success: false, error: error.message || String(error) }, 500);
    }
  }
};
