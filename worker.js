const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2";

const KMA_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnStatus";

const KMA_HISTORY_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnCd";

const KMA_MSG_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getWthrWrnMsg";

const WORKER_VERSION = "2027-01-02-control-history-only";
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
  { company: "(재)신안교통재단", name: "천사1", aliases: ["천사1", "천사1호"], tonnage: "486", capacity: "357", crew: "3", launch: "16.01.13", speed: "14.0" },
  { company: "(재)신안교통재단", name: "천사3", aliases: ["천사3", "천사3호"], tonnage: "720", capacity: "429", crew: "3", launch: "17.05.31", speed: "14.0" },
  { company: "(재)신안교통재단", name: "슬로시티3", aliases: ["슬로시티3", "슬로시티3호"], tonnage: "130", capacity: "125", crew: "3", launch: "14.06.17", speed: "12.0" },
  { company: "(재)신안교통재단", name: "슬로시티5", aliases: ["슬로시티5", "슬로시티5호"], tonnage: "167", capacity: "184", crew: "3", launch: "17.04.29", speed: "12.0" },
  { company: "신안군", name: "천사2", aliases: ["천사2", "천사2호"], tonnage: "364", capacity: "234", crew: "3", launch: "16.06.11", speed: "14.0" },
  { company: "신안군", name: "슬로시티", aliases: ["슬로시티", "슬로시티호"], tonnage: "281", capacity: "150", crew: "3", launch: "16.06.24", speed: "12.0" },
  { company: "신안군", name: "슬로시티6", aliases: ["슬로시티6", "슬로시티6호"], tonnage: "337", capacity: "250", crew: "3", launch: "24.02.28", speed: "12.0" },
  { company: "신안군", name: "섬사랑3", aliases: ["섬사랑3", "섬사랑3호"], tonnage: "156", capacity: "56", crew: "4", launch: "21.06.11", speed: "12.5" },
  { company: "신안군", name: "섬사랑6", aliases: ["섬사랑6", "섬사랑6호"], routeMustContain: ["도초", "우이"], tonnage: "185", capacity: "120", crew: "4", launch: "24.06.27", speed: "13.5" },
  { company: "신안군", name: "섬사랑11", aliases: ["섬사랑11", "섬사랑11호"], tonnage: "109", capacity: "60", crew: "3", launch: "12.11.19", speed: "12.5" },
  { company: "신안군", name: "섬사랑15", aliases: ["섬사랑15", "섬사랑15호"], tonnage: "118", capacity: "60", crew: "4", launch: "16.06.08", speed: "12.8" },
  { company: "(유)신진해운", name: "퍼스트엔젤", aliases: ["퍼스트엔젤"], tonnage: "170", capacity: "200", crew: "3", launch: "09.01.01", speed: "23.0" },
  { company: "(유)신진해운", name: "영광사랑", aliases: ["영광사랑"], tonnage: "166", capacity: "146", crew: "3", launch: "16.12.17", speed: "12.0" },
  { company: "(유)신진해운", name: "엔젤호", aliases: ["엔젤호", "엔젤"], tonnage: "280", capacity: "252", crew: "4", launch: "04.12.01", speed: "23.0" },
  { company: "(유)해진해운", name: "뉴드림", aliases: ["뉴드림"], tonnage: "2,103", capacity: "270", crew: "5", launch: "15.02.17", speed: "12.5" },
  { company: "(유)해진해운", name: "우도랜드1호", aliases: ["우도랜드1호", "우도랜드"], tonnage: "171", capacity: "200", crew: "3", launch: "13.06.03", speed: "12.0" },
  { company: "도초농업협동조합", name: "도초카훼리", aliases: ["도초카훼리", "도초카페리"], tonnage: "466", capacity: "250", crew: "3", launch: "14.10.28", speed: "13.5" },
  { company: "(주)해광운수", name: "섬사랑10", aliases: ["섬사랑10", "섬사랑10호"], tonnage: "158", capacity: "61", crew: "4", launch: "09.11.24", speed: "12.0" },
  { company: "(주)해광운수", name: "섬사랑12", aliases: ["섬사랑12", "섬사랑12호"], tonnage: "180", capacity: "96", crew: "4", launch: "14.04.18", speed: "13.5" },
  { company: "(주)해광운수", name: "섬사랑13", aliases: ["섬사랑13", "섬사랑13호"], tonnage: "155", capacity: "54", crew: "4", launch: "16.05.06", speed: "12.0" },
  { company: "(주)해광운수", name: "섬사랑16", aliases: ["섬사랑16", "섬사랑16호"], tonnage: "187", capacity: "120", crew: "4", launch: "17.04.27", speed: "14.5" },
  { company: "(주)해광운수", name: "섬사랑17", aliases: ["섬사랑17", "섬사랑17호"], tonnage: "125", capacity: "50", crew: "4", launch: "17.08.26", speed: "12.5" }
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
  const raw = String(row?.sail_tm ?? row?.sailTm ?? row?.etd ?? "").trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 4) {
    const p = digits.padStart(4, "0");
    return `${p.slice(0, 2)}:${p.slice(2, 4)}`;
  }
  const match = raw.match(/(\d{1,2}):(\d{2})/);
  return match ? `${match[1].padStart(2, "0")}:${match[2]}` : "";
}

function formatDeparturePort(row) {
  const port = String(row?.oport_nm ?? row?.oportNm ?? row?.departure ?? "")
    .replace(/출항$/g, "")
    .trim();
  return port ? `${port}출항` : "";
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

function compressTripNumbers(tripNos) {
  const nums = Array.from(new Set(tripNos)).filter(n => Number.isFinite(n)).sort((a, b) => a - b);
  if (!nums.length) return "1항차";
  const ranges = [];
  let start = nums[0];
  let prev = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === prev + 1) {
      prev = nums[i];
    } else {
      ranges.push(start === prev ? `${start}` : `${start}~${prev}`);
      start = nums[i];
      prev = nums[i];
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}~${prev}`);
  return `${ranges.join(",")}항차`;
}

function formatEntryLine(entries, actionLabel, reason) {
  if (!entries.length) return "";
  const tripNos = entries.map(({ row, idx }) => {
    const n = Number(row?.nvg_tme ?? row?.trip_no ?? idx + 1);
    return Number.isFinite(n) && n > 0 ? n : idx + 1;
  });
  const firstRow = entries[0]?.row || {};
  const timeStr = formatSailTime(firstRow);
  const portStr = formatDeparturePort(firstRow);
  const isMulti = new Set(tripNos).size > 1;
  const tripLabel = compressTripNumbers(tripNos);

  let prefix = tripLabel;
  if (timeStr && portStr) {
    const timePart = isMulti ? `${timeStr}~` : timeStr;
    prefix = `${tripLabel}(${timePart} ${portStr})`;
  } else if (timeStr) {
    const timePart = isMulti ? `${timeStr}~` : timeStr;
    prefix = `${tripLabel}(${timePart})`;
  } else if (portStr) {
    prefix = `${tripLabel}(${portStr})`;
  }

  return `${prefix}${actionLabel}-${reason}`;
}

function buildCompactReason(ship, matchedRows, currentStatus, effectiveTrips, today, nowMinutes) {
  if (RESERVE_SHIPS.has(ship.name)) {
    if (currentStatus.status === "운항통제") return currentStatus.reason || "운항통제";
    if (currentStatus.status === "비운항") return currentStatus.reason || "비운항";
    return "";
  }

  const eligibleRows = matchedRows.filter(row => {
    const rowDate = String(row.rlvt_ymd || today);
    if (rowDate < today) return true;
    if (rowDate > today) return false;
    const rowMinutes = getScheduleMinutes(row);
    return rowMinutes === null || rowMinutes <= nowMinutes;
  });

  const sourceRows = eligibleRows.length ? eligibleRows : matchedRows;
  const allEntries = sourceRows.map((row, idx) => ({ row, idx, st: getApiStatus(row) }));
  const nonNormalEntries = allEntries.filter(item => item.st.status !== "운항 중");

  // 통제/비운항 이력이 없으면 비고란 비움
  if (!nonNormalEntries.length) return "";

  const controlEntries = nonNormalEntries.filter(item => item.st.status === "운항통제");
  const stoppedEntries = nonNormalEntries.filter(item => item.st.status === "비운항");

  const isAllSameNonNormal =
    sourceRows.length > 0 &&
    (
      (controlEntries.length && !stoppedEntries.length && (controlEntries.length === sourceRows.length || (effectiveTrips > 0 && controlEntries.length >= effectiveTrips))) ||
      (stoppedEntries.length && !controlEntries.length && (stoppedEntries.length === sourceRows.length || (effectiveTrips > 0 && stoppedEntries.length >= effectiveTrips)))
    );

  if (isAllSameNonNormal) {
    const targetStatus = controlEntries.length ? "운항통제" : "비운항";
    const actionLabel = targetStatus === "운항통제" ? "통제" : "비운항";
    const reason = (controlEntries[0] || stoppedEntries[0])?.st.reason || targetStatus;
    return `전항차 ${actionLabel}-${reason}`;
  }

  const lines = [];
  if (controlEntries.length) {
    lines.push(formatEntryLine(controlEntries, "통제", controlEntries[0].st.reason || "운항통제"));
  }
  if (stoppedEntries.length) {
    lines.push(formatEntryLine(stoppedEntries, "비운항", stoppedEntries[0].st.reason || "비운항"));
  }

  return lines.join("\n");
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

  const currentRow = matchedRows[currentIndex];
  const currentStatus = getApiStatus(currentRow);
  const finalReason = buildCompactReason(ship, matchedRows, currentStatus, effectiveTrips, today, nowMinutes);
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

async function fetchReportBoard(env, requestUrl) {
  const board = await fetchShipBoard(env, requestUrl);
  const schedule = await fetchAllKompasRows(env, requestUrl);
  const ships = FLEET.map(ship => {
    const base = buildShipStatus(ship, schedule.rows, schedule.date);
    const trips = schedule.rows
      .filter(row => matchesFleetShip(ship, row))
      .sort(compareScheduleRows)
      .map((row, idx) => {
        const st = getApiStatus(row);
        return {
          trip_no: Number(row?.nvg_tme ?? row?.trip_no) || idx + 1,
          time: formatSailTime(row),
          origin: String(row?.oport_nm || row?.oportNm || "").replace(/출항$/g, "").trim(),
          destination: String(row?.dppt_nm || row?.arv_port_nm || row?.destination || "").trim(),
          route: getApiRoute(row),
          status: st.status,
          reason: st.reason
        };
      });
    return { ...base, trips };
  });

  const tripStats = ships.reduce((acc, s) => {
    for (const t of s.trips || []) {
      acc.total += 1;
      if (t.status === "운항통제") acc.control += 1;
      else if (t.status === "비운항") acc.stopped += 1;
      else acc.normal += 1;
    }
    return acc;
  }, { total: 0, control: 0, stopped: 0, normal: 0 });

  return {
    success: true,
    version: WORKER_VERSION,
    date: board.date,
    updated_at: board.updated_at,
    total_count: ships.length,
    trip_stats: tripStats,
    ships
  };
}

function normalizeWeatherText(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/gi, " ")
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

function findDateTime(text) {
  const m = String(text || "").match(/(\d{1,2}\s*월\s*\d{1,2}\s*일\s*(?:오전|오후)?\s*\d{1,2}\s*시(?:\s*\d{1,2}\s*분)?|\d{2,4}[-./]\d{1,2}[-./]\d{1,2}\s+\d{1,2}:\d{2})/);
  return m ? formatKmaDateTime(m[1]) || m[1].trim() : "";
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
  const serviceKey = String(env.WEATHER_SERVICE_KEY || env.KOMPAS_SERVICE_KEY || "").trim();
  if (!serviceKey) throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  const apiUrl = new URL(KMA_API_URL);
  apiUrl.searchParams.set("serviceKey", serviceKey);
  apiUrl.searchParams.set("pageNo", "1"); apiUrl.searchParams.set("numOfRows", "100"); apiUrl.searchParams.set("dataType", "JSON");
  const payload = await callExternalApi(apiUrl.toString());
  const rows = rowsFromPayload(payload);
  return { updated_at: new Date().toISOString(), total_count: Number(payload?.response?.body?.totalCount || rows.length), warnings: rows.map(mapWarningRow), raw: payload };
}

async function fetchKmaWarningMessages(env) {
  const serviceKey = String(env.WEATHER_SERVICE_KEY || env.KOMPAS_SERVICE_KEY || "").trim();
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
  const serviceKey = String(env.WEATHER_SERVICE_KEY || env.KOMPAS_SERVICE_KEY || "").trim();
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
    return { hasHistory: false, isReleased: false, latestTmFc: "", latestActiveTmFc: "", detail: null };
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

  const isReleaseRow = historyIsReleaseCommand(latestRow) || !historyIsActiveCommand(latestRow);
  if (isReleaseRow && (!activeTmFc || activeTmFc <= latestTmFc)) {
    return { hasHistory: true, isReleased: true, latestTmFc, latestActiveTmFc: activeTmFc, detail: null };
  }

  const looksExpired = Boolean(latestAllEnd && isPastDateTime(latestAllEnd) && !latestEnd);
  if (looksExpired) {
    return { hasHistory: true, isReleased: true, latestTmFc, latestActiveTmFc: activeTmFc, detail: null };
  }

  if (!latestLevel) {
    return { hasHistory: true, isReleased: false, latestTmFc, latestActiveTmFc: activeTmFc, detail: null };
  }

  return {
    hasHistory: true,
    isReleased: false,
    latestTmFc,
    latestActiveTmFc: activeTmFc || latestTmFc,
    detail: {
      type: latestLevel,
      text: `${latestLevel} : ${area.name}`,
      announce_time: historyAnnouncement(latestRow) || fallbackAnnounce,
      start_time: historyStart(latestRow) || fallbackStart,
      end_time: latestEnd,
      release_notice: "",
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

  const sortedStatusRows = [...warningRows].sort((a, b) =>
    getRowTmFcDigits(b).localeCompare(getRowTmFcDigits(a))
  );
  const sortedMessageRows = [...messageRows].sort((a, b) =>
    getRowTmFcDigits(b).localeCompare(getRowTmFcDigits(a))
  );

  const hasStatusSnapshot = sortedStatusRows.some(row => Boolean(row.current_status || row.raw?.t6));
  const textRowsForCurrent = hasStatusSnapshot ? sortedStatusRows : sortedMessageRows;

  const areaResults = new Map();
  for (const area of WEATHER_AREA_LIST) {
    areaResults.set(area.name, {
      name: area.name,
      group: area.group,
      latestActiveTmFc: "",
      latestReleaseTmFc: "",
      currentDetails: [],
      preliminaryDetails: []
    });
  }

  for (const row of textRowsForCurrent) {
    const rowTmFc = getRowTmFcDigits(row);
    const currentLines = splitWeatherLines(row.current_status || row.raw?.t6 || "");

    for (const area of WEATHER_AREA_LIST) {
      const target = areaResults.get(area.name);

      for (const line of currentLines) {
        if (!areaMentioned(line, area)) continue;

        if (/해제/.test(line) && !/예고/.test(line)) {
          if (!target.latestReleaseTmFc || rowTmFc > target.latestReleaseTmFc) {
            target.latestReleaseTmFc = rowTmFc;
          }
          continue;
        }

        const level = getWarningLevel(line);
        if (!level) continue;

        if (target.latestActiveTmFc && rowTmFc < target.latestActiveTmFc) continue;

        if (!target.latestActiveTmFc || rowTmFc > target.latestActiveTmFc) {
          target.latestActiveTmFc = rowTmFc;
          target.currentDetails = [];
        }
        if (!target.currentDetails.some(item => item.type === level)) {
          target.currentDetails.push({
            type: level,
            text: `${level} : ${area.name}`,
            announce_time: "",
            start_time: "",
            end_time: "",
            release_notice: ""
          });
        }
      }
    }
  }

  for (const row of [...sortedStatusRows, ...sortedMessageRows]) {
    const preliminaryLines = splitWeatherLines(row.preliminary_status || row.raw?.t7 || "");
    for (const area of WEATHER_AREA_LIST) {
      const target = areaResults.get(area.name);
      for (const line of preliminaryLines) {
        if (!/예비특보/.test(line) || !areaMentioned(line, area)) continue;
        if (!target.preliminaryDetails.some(item => item.type === "풍랑 예비특보")) {
          target.preliminaryDetails.push({
            type: "풍랑 예비특보",
            text: `풍랑 예비특보 : ${area.name}`,
            announce_time: "",
            start_time: findDateTime(line),
            end_time: "",
            release_notice: ""
          });
        }
      }
    }
  }

  const areas = [];

  for (const area of WEATHER_AREA_LIST) {
    const target = areaResults.get(area.name);
    const histState = getAreaHistoryState(historyRows, area);
    const latestHistory = histState.detail;

    if (histState.hasHistory) {
      if (histState.isReleased) {
        if (!(target.currentDetails.length && target.latestActiveTmFc > histState.latestTmFc)) {
          target.currentDetails = [];
          target.preliminaryDetails = [];
        }
      } else if (latestHistory) {
        target.currentDetails = [{
          type: latestHistory.type,
          text: `${latestHistory.type} : ${area.name}`,
          announce_time: latestHistory.announce_time,
          start_time: latestHistory.start_time,
          end_time: latestHistory.end_time,
          release_notice: ""
        }];
      }
    } else if (
      target.latestReleaseTmFc &&
      (!target.latestActiveTmFc || target.latestReleaseTmFc >= target.latestActiveTmFc)
    ) {
      target.currentDetails = [];
      target.preliminaryDetails = [];
    }

    if (target.currentDetails.length > 0) {
      target.currentDetails.sort((a, b) => warningPriority(b.type) - warningPriority(a.type));
      target.currentDetails = [target.currentDetails[0]];
      target.preliminaryDetails = [];
    } else if (target.preliminaryDetails.length > 1) {
      target.preliminaryDetails = [target.preliminaryDetails[0]];
    }

    areas.push({
      name: target.name,
      group: target.group,
      current_status: target.currentDetails.map(d => d.type).join(", ") || "특보 없음",
      current_details: target.currentDetails,
      preliminary_details: target.preliminaryDetails,
      release_notice: ""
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
      if (url.pathname === "/api/report" || url.pathname.endsWith("/report")) {
        return json(await fetchReportBoard(env, url));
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
      if (env.ASSETS && typeof env.ASSETS.fetch === "function") {
        return env.ASSETS.fetch(request);
      }
      return json({ success: false, error: "Not Found" }, 404);
    } catch (error) {
      return json({ success: false, error: error.message || String(error) }, 500);
    }
  }
};
