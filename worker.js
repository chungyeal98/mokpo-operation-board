const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2";

const KMA_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnStatus";

let shipCache = { expires: 0, data: null };
let weatherCache = { expires: 0, data: null };

// =============================================
// 목포운항관리센터 관리 선박 38척
// =============================================

const FLEET = [
  { company: "씨월드고속훼리(주)", name: "퀸제누비아", aliases: ["퀸제누비아"] },
  { company: "씨월드고속훼리(주)", name: "퀸제누비아2", aliases: ["퀸제누비아2"] },
  { company: "씨월드고속훼리(주)", name: "퀸메리", aliases: ["퀸메리"] },
  { company: "씨월드고속훼리(주)", name: "산타모니카", aliases: ["산타모니카"] },

  { company: "㈜남해고속", name: "뉴엔젤", aliases: ["뉴엔젤"] },
  { company: "㈜남해고속", name: "뉴퀸", aliases: ["뉴퀸"] },
  { company: "㈜남해고속", name: "뉴돌핀", aliases: ["뉴돌핀"] },

  { company: "㈜동양훼리", name: "썬라이즈호", aliases: ["썬라이즈호", "썬라이즈"] },

  { company: "(합)대흥", name: "대흥고속카페리", aliases: ["대흥고속카페리"] },

  { company: "비금농협", name: "섬드리비금농협고속페리", aliases: ["섬드리비금농협고속페리"] },

  { company: "(유)해진해운", name: "해진고속카페리", aliases: ["해진고속카페리"] },
  { company: "(유)해진해운", name: "뉴드림", aliases: ["뉴드림"] },

  { company: "(유)신진해운", name: "퍼스트엔젤", aliases: ["퍼스트엔젤"] },
  { company: "(유)신진해운", name: "우도랜드1호", aliases: ["우도랜드1호", "우도랜드"] },
  { company: "(유)신진해운", name: "영광사랑", aliases: ["영광사랑"] },
  { company: "(유)신진해운", name: "엔젤호", aliases: ["엔젤호", "엔젤"] },

  { company: "(재)신안교통재단", name: "천사1", aliases: ["천사1", "천사1호"] },
  { company: "(재)신안교통재단", name: "천사2", aliases: ["천사2", "천사2호"] },
  { company: "(재)신안교통재단", name: "천사3", aliases: ["천사3", "천사3호"] },
  { company: "(재)신안교통재단", name: "슬로시티", aliases: ["슬로시티", "슬로시티호"] },
  { company: "(재)신안교통재단", name: "슬로시티3", aliases: ["슬로시티3", "슬로시티3호"] },
  { company: "(재)신안교통재단", name: "슬로시티5", aliases: ["슬로시티5", "슬로시티5호"] },
  { company: "(재)신안교통재단", name: "슬로시티6", aliases: ["슬로시티6", "슬로시티6호"] },

  { company: "도초농협", name: "도초카훼리", aliases: ["도초카훼리", "도초카페리"] },

  { company: "에이치엘해운", name: "한림페리11", aliases: ["한림페리11", "한림페리11호"] },

  { company: "서진도농협", name: "가사페리", aliases: ["가사페리", "가사페리호"] },
  { company: "서진도농협", name: "새섬두레", aliases: ["새섬두레", "새섬두레호"] },
  { company: "서진도농협", name: "새섬관매", aliases: ["새섬관매", "새섬관매호"] },

  { company: "신안군", name: "섬사랑3", aliases: ["섬사랑3", "섬사랑3호"] },
  {
    company: "신안군",
    name: "섬사랑6",
    aliases: ["섬사랑6", "섬사랑6호"],
    routeMustContain: ["도초", "우이"]
  },
  { company: "신안군", name: "섬사랑11", aliases: ["섬사랑11", "섬사랑11호"] },
  { company: "신안군", name: "섬사랑17", aliases: ["섬사랑17", "섬사랑17호"] },
  { company: "신안군", name: "섬사랑15", aliases: ["섬사랑15", "섬사랑15호"] },

  { company: "㈜해광운수", name: "섬사랑9", aliases: ["섬사랑9", "섬사랑9호"] },
  { company: "㈜해광운수", name: "섬사랑10", aliases: ["섬사랑10", "섬사랑10호"] },
  { company: "㈜해광운수", name: "섬사랑12", aliases: ["섬사랑12", "섬사랑12호"] },
  { company: "㈜해광운수", name: "섬사랑13", aliases: ["섬사랑13", "섬사랑13호"] },
  { company: "㈜해광운수", name: "섬사랑16", aliases: ["섬사랑16", "섬사랑16호"] }
];

// =============================================
// 목포운항관리센터 관리 해역 7개
// 바깥먼바다 2개 해역 제외
// =============================================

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

// =============================================
// 공통 함수
// =============================================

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
    const parts = raw.split(":");
    const hour = Number(parts[0]);
    const minute = Number(parts[1]);

    if (
      !Number.isInteger(hour) ||
      !Number.isInteger(minute) ||
      hour < 0 || hour > 23 ||
      minute < 0 || minute > 59
    ) {
      return null;
    }

    return hour * 60 + minute;
  }

  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  digits = digits.padStart(4, "0");

  const hour = Number(digits.slice(0, 2));
  const minute = Number(digits.slice(2, 4));

  if (
    hour < 0 || hour > 23 ||
    minute < 0 || minute > 59
  ) {
    return null;
  }

  return hour * 60 + minute;
}

function formatSailTime(row) {
  const minutes = getScheduleMinutes(row);

  if (minutes === null) return "시간 미확인";

  const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
  const minute = String(minutes % 60).padStart(2, "0");

  return `${hour}:${minute}`;
}

function compareScheduleRows(a, b) {
  const dateA = String(a.rlvt_ymd || "");
  const dateB = String(b.rlvt_ymd || "");

  if (dateA !== dateB) {
    return dateA.localeCompare(dateB);
  }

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
    if (node && typeof node === "object" && key in node) {
      node = node[key];
    }
  }

  if (node && typeof node === "object" && "item" in node) {
    node = node.item;
  }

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

  if (!response.ok) {
    throw new Error(
      `외부 API HTTP ${response.status}: ${raw.slice(0, 1000)}`
    );
  }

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
    throw new Error(
      `외부 API 오류 ${code}: ${message || "응답 오류"}`
    );
  }

  return payload;
}

// =============================================
// KOMPAS 전체 페이지 조회
// =============================================

async function fetchAllKompasRows(env, requestUrl) {
  const serviceKey = String(env.KOMPAS_SERVICE_KEY || "").trim();

  if (!serviceKey) {
    throw new Error("KOMPAS_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  }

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

    if (pageNo === 1) {
      totalCount = Number(
        payload?.response?.body?.totalCount || rows.length
      );
    }

    allRows.push(...rows);

    if (
      rows.length === 0 ||
      allRows.length >= totalCount ||
      rows.length < numOfRows
    ) {
      break;
    }

    pageNo++;
  }

  return {
    date,
    totalCount,
    fetchedCount: allRows.length,
    rows: allRows
  };
}

// =============================================
// 선박명 매칭 및 상태 변환
// =============================================

function normalizeShipName(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .replace(/[·ㆍ\-_.()（）]/g, "")
    .replace(/호$/, "")
    .toLowerCase();
}

function getApiShipName(row) {
  return String(
    row.psnshp_nm ||
    row.ship_nm ||
    row.vsl_nm ||
    ""
  ).trim();
}

function getApiRoute(row) {
  return String(
    row.lcns_seawy_nm ||
    row.nvg_seawy_nm ||
    ""
  ).trim();
}

function matchesFleetShip(ship, row) {
  const apiName = normalizeShipName(getApiShipName(row));

  if (!apiName) return false;

  const nameMatched = ship.aliases.some(alias =>
    normalizeShipName(alias) === apiName
  );

  if (!nameMatched) return false;

  if (ship.routeMustContain) {
    const route = getApiRoute(row).replace(/\s+/g, "");

    return ship.routeMustContain.every(word =>
      route.includes(word)
    );
  }

  return true;
}

function getApiStatus(row) {
  const value = String(row.nvg_se_nm || "").trim();

  if (value.includes("통제")) {
    return {
      status: "운항통제",
      reason: String(
        row.cntrl_rsn_nm ||
        row.cnls_etc_rsn ||
        "운항통제"
      ).trim()
    };
  }

  if (value.includes("비운")) {
    return {
      status: "비운항",
      reason: String(
        row.nnavi_rsn_nm ||
        row.cnls_etc_rsn ||
        "비운항"
      ).trim()
    };
  }

  return {
    status: "운항 중",
    reason: ""
  };
}

// =============================================
// 항차별 현재 상태 판정
// =============================================

function buildShipStatus(ship, rows) {
  const matchedRows = rows
    .filter(row => matchesFleetShip(ship, row))
    .sort(compareScheduleRows);

  if (!matchedRows.length) {
    return {
      company: ship.company,
      name: ship.name,
      route: "",
      launch: "",
      tonnage: "",
      capacity: "",
      status: "비운항",
      reason: "금일 운항일정 없음",
      schedule_count: 0
    };
  }

  const route = matchedRows
    .map(getApiRoute)
    .find(Boolean) || "";

  const today = koreaDate();
  const nowMinutes = getKoreaMinutesNow();

  let currentIndex = -1;
  let firstTodayIndex = -1;
  let lastPastIndex = -1;

  matchedRows.forEach((row, index) => {
    const rowDate = String(row.rlvt_ymd || today);
    const rowMinutes = getScheduleMinutes(row);

    if (rowDate < today) {
      lastPastIndex = index;
      return;
    }

    if (rowDate > today) return;

    if (firstTodayIndex === -1) {
      firstTodayIndex = index;
    }

    if (rowMinutes === null || rowMinutes <= nowMinutes) {
      currentIndex = index;
    }
  });

  if (currentIndex === -1) {
    currentIndex = firstTodayIndex !== -1
      ? firstTodayIndex
      : lastPastIndex;
  }

  if (currentIndex === -1) {
    currentIndex = 0;
  }

  const currentRow = matchedRows[currentIndex];
  const currentStatus = getApiStatus(currentRow);

  const controlHistory = matchedRows
    .slice(0, currentIndex + 1)
    .map((row, index) => {
      const status = getApiStatus(row);

      if (status.status !== "운항통제") return null;

      const time = formatSailTime(row);
      const port = String(row.oport_nm || "").trim();
      const departure = port
        ? `${time} ${port}출항`
        : `${time} 출항`;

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

  return {
    company: ship.company,
    name: ship.name,
    route,
    launch: "",
    tonnage: "",
    capacity: "",
    status: finalStatus,
    reason: finalReason,
    schedule_count: matchedRows.length
  };
}

// =============================================
// 현황판용 38척 데이터
// =============================================

async function fetchShipBoard(env, requestUrl) {
  if (
    shipCache.data &&
    Date.now() < shipCache.expires &&
    !requestUrl.searchParams.has("refresh")
  ) {
    return shipCache.data;
  }

  const schedule = await fetchAllKompasRows(env, requestUrl);

  const ships = FLEET.map(ship =>
    buildShipStatus(ship, schedule.rows)
  );

  const result = {
    success: true,
    date: schedule.date,
    updated_at: new Date().toISOString(),
    total_count: ships.length,
    kompas_total_count: schedule.totalCount,
    kompas_fetched_count: schedule.fetchedCount,
    ships
  };

  shipCache = {
    expires: Date.now() + 10000,
    data: result
  };

  return result;
}

// =============================================
// 기상청 특보현황 원본 조회
// =============================================

async function fetchKmaWeather(env, requestUrl) {
  if (
    weatherCache.data &&
    Date.now() < weatherCache.expires &&
    !requestUrl.searchParams.has("refresh")
  ) {
    return weatherCache.data;
  }

  const serviceKey = String(env.WEATHER_SERVICE_KEY || "").trim();

  if (!serviceKey) {
    throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  }

  const apiUrl = new URL(KMA_API_URL);

  apiUrl.searchParams.set("serviceKey", serviceKey);
  apiUrl.searchParams.set("pageNo", "1");
  apiUrl.searchParams.set("numOfRows", "100");
  apiUrl.searchParams.set("dataType", "JSON");

  const payload = await callExternalApi(apiUrl.toString());
  const rows = rowsFromPayload(payload);

  const warnings = rows.map(item => ({
    title: item.t1 || item.title || "",
    affected_area: item.t2 || item.affected_area || "",
    effective_time: item.t3 || item.effective_time || "",
    content: item.t4 || item.content || "",
    status_time: item.t5 || item.status_time || "",
    current_status: item.t6 || item.current_status || "",
    preliminary_status: item.t7 || item.preliminary_status || "",
    announcement_time:
      item.tmFc ||
      item.tm_fc ||
      item.TM_FC ||
      item.announce_time ||
      item.announcement_time ||
      "",
    end_time:
      item.tmEd ||
      item.tm_ed ||
      item.TM_ED ||
      item.end_time ||
      item.release_time ||
      "",
    other: item.other || "",
    raw: item
  }));

  const result = {
    success: true,
    updated_at: new Date().toISOString(),
    total_count: Number(
      payload?.response?.body?.totalCount || rows.length
    ),
    warnings,
    raw: payload
  };

  weatherCache = {
    expires: Date.now() + 180000,
    data: result
  };

  return result;
}

// =============================================
// 기상특보 시각·문자열 처리
// =============================================

function weatherText(value) {
  if (value === undefined || value === null) return "";

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(weatherText).join("\n");
  }

  if (typeof value === "object") {
    return Object.values(value).map(weatherText).join("\n");
  }

  return "";
}

function normalizeWeatherText(value) {
  return String(value || "")
    .replace(/\s+/g, "")
    .replace(/[·ㆍ,，.。:：()（）［］【】]/g, "");
}

function parseWeatherTimestamp(value) {
  const text = String(value || "").trim();
  if (!text) return "";

  // YYYYMMDDHHmm
  const compact = text.match(/(?:19|20)\d{10}/);
  if (compact) return compact[0];

  // YYYY.MM.DD HH:mm 또는 YYYY-MM-DD HH:mm
  const separated = text.match(
    /((?:19|20)\d{2})[.\-/년]\s*(\d{1,2})[.\-/월]\s*(\d{1,2})일?\s*(\d{1,2})[:시]\s*(\d{1,2})/
  );

  if (separated) {
    return (
      separated[1] +
      separated[2].padStart(2, "0") +
      separated[3].padStart(2, "0") +
      separated[4].padStart(2, "0") +
      separated[5].padStart(2, "0")
    );
  }

  return "";
}

function getAnnouncementTime(source) {
  const direct =
    source.announcement_time ||
    source.tm_fc ||
    source.tmFc ||
    source.TM_FC ||
    "";

  const parsedDirect = parseWeatherTimestamp(direct);
  if (parsedDirect) return parsedDirect;

  // 제목에 포함된 발표시각 추출
  const title = String(source.title || "");
  const parsedTitle = parseWeatherTimestamp(title);

  if (parsedTitle) return parsedTitle;

  // 제목에 날짜가 분리된 형태로 들어오는 경우
  const titleDate = title.match(
    /((?:19|20)\d{2})[.\-/]\s*(\d{1,2})[.\-/]\s*(\d{1,2})\s*(\d{1,2})[:시]\s*(\d{1,2})/
  );

  if (titleDate) {
    return (
      titleDate[1] +
      titleDate[2].padStart(2, "0") +
      titleDate[3].padStart(2, "0") +
      titleDate[4].padStart(2, "0") +
      titleDate[5].padStart(2, "0")
    );
  }

  return "";
}

function getAreaSpecificTime(value, areaName) {
  const text = weatherText(value);
  if (!text.trim()) return "";

  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const normalizedArea = normalizeWeatherText(areaName);

  // 해당 해역명이 포함된 줄의 시각을 우선 사용
  for (const line of lines) {
    if (normalizeWeatherText(line).includes(normalizedArea)) {
      const timestamp = parseWeatherTimestamp(line);
      if (timestamp) return timestamp;
    }
  }

  // 해역명이 없이 시각만 내려오는 경우에 한해 단일 시각 사용
  const allTimes = [...new Set(
    (text.match(/(?:19|20)\d{10}/g) || [])
  )];

  if (allTimes.length === 1) return allTimes[0];

  const separatedTimes = [];
  const regex =
    /((?:19|20)\d{2}[.\-/]\s*\d{1,2}[.\-/]\s*\d{1,2}\s*\d{1,2}[:시]\s*\d{1,2})/g;

  let match;
  while ((match = regex.exec(text)) !== null) {
    const parsed = parseWeatherTimestamp(match[1]);
    if (parsed) separatedTimes.push(parsed);
  }

  const uniqueTimes = [...new Set(separatedTimes)];
  return uniqueTimes.length === 1 ? uniqueTimes[0] : "";
}

function getReleaseTime(source, areaName) {
  const direct =
    source.end_time ||
    source.tm_ed ||
    source.tmEd ||
    source.TM_ED ||
    source.release_time ||
    "";

  const directTime = parseWeatherTimestamp(direct);
  if (directTime) return directTime;

  const text = [
    weatherText(source.content),
    weatherText(source.other),
    weatherText(source.raw?.t4),
    weatherText(source.raw?.other)
  ].join("\n");

  const lines = text.split(/\r?\n/);
  const normalizedArea = normalizeWeatherText(areaName);

  for (const line of lines) {
    const normalizedLine = normalizeWeatherText(line);

    if (
      normalizedLine.includes(normalizedArea) ||
      normalizedLine.includes("해제") ||
      normalizedLine.includes("종료")
    ) {
      if (
        normalizedLine.includes("해제") ||
        normalizedLine.includes("종료")
      ) {
        const time = parseWeatherTimestamp(line);
        if (time) return time;
      }
    }
  }

  return "";
}

function lineContainsArea(line, area) {
  const normalizedLine = normalizeWeatherText(line);

  return area.aliases.some(alias =>
    normalizedLine.includes(normalizeWeatherText(alias))
  );
}

function getNoticeLines(value) {
  return weatherText(value)
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
}

function detectCurrentNotice(line) {
  const match = line.match(
    /(?:^|[\s※○●oO])\s*(풍랑경보|풍랑주의보)\s*[:：]?\s*(.*)/i
  );

  if (match) {
    return {
      type: match[1],
      text: line
    };
  }

  return null;
}

function detectPreliminaryNotice(line) {
  if (!line.includes("예비특보")) return null;

  return {
    type: "풍랑 예비특보",
    text: line
  };
}

// =============================================
// 관리 해역별 특보 분류
// 모든 KMA 응답 행을 대상으로 처리
// =============================================

function extractAreaWarnings(weather) {
  const warningRows = Array.isArray(weather.warnings)
    ? weather.warnings
    : [];

  const result = WEATHER_AREAS.map(group => ({
    group: group.group,
    areas: group.areas.map(area => {
      const currentDetails = [];
      const preliminaryDetails = [];

      const seen = new Set();

      function addNotice(targetList, notice, source, areaName) {
        const announceTime = getAnnouncementTime(source);

        const startTime = getAreaSpecificTime(
          source.effective_time || source.raw?.t3 || "",
          areaName
        );

        const endTime = getReleaseTime(source, areaName);

        const detail = {
          type: notice.type,
          text: notice.text || "",
          announce_time: announceTime,
          start_time: startTime,
          end_time: endTime
        };

        const key = [
          detail.type,
          detail.announce_time,
          detail.start_time,
          detail.end_time
        ].join("|");

        if (seen.has(key)) return;

        seen.add(key);
        targetList.push(detail);
      }

      // KMA 응답의 첫 번째 행만이 아니라 모든 행을 확인
      for (const source of warningRows) {
        const currentLines = getNoticeLines(source.current_status);
        const preliminaryLines = getNoticeLines(source.preliminary_status);

        // 현재 발효 중인 풍랑주의보·풍랑경보
        for (const line of currentLines) {
          const notice = detectCurrentNotice(line);
          if (!notice) continue;

          if (!lineContainsArea(line, area)) continue;

          addNotice(currentDetails, notice, source, area.name);
        }

        // 풍랑 예비특보
        for (const line of preliminaryLines) {
          const notice = detectPreliminaryNotice(line);
          if (!notice) continue;

          if (!lineContainsArea(line, area)) continue;

          addNotice(preliminaryDetails, notice, source, area.name);
        }

        // 일부 응답은 t2에 해역, t1에 특보 종류가 들어오는 경우가 있어 보완
        const affectedArea = weatherText(source.affected_area);
        const title = weatherText(source.title);

        const combinedText = `${affectedArea}\n${title}`;

        if (
          area.aliases.some(alias =>
            normalizeWeatherText(combinedText).includes(
              normalizeWeatherText(alias)
            )
          )
        ) {
          const titleText = `${title} ${weatherText(source.content)}`;

          if (titleText.includes("풍랑경보") || titleText.includes("풍랑주의보")) {
            const type = titleText.includes("풍랑경보")
              ? "풍랑경보"
              : "풍랑주의보";

            const notice = {
              type,
              text: title || `${type} : ${area.name}`
            };

            // 같은 공고가 이미 현재 상태에 있으면 중복 추가하지 않음
            const alreadyExists = currentDetails.some(item =>
              item.type === type &&
              item.announce_time === getAnnouncementTime(source)
            );

            if (!alreadyExists) {
              addNotice(currentDetails, notice, source, area.name);
            }
          }

          if (titleText.includes("예비특보")) {
            const notice = {
              type: "풍랑 예비특보",
              text: title || `풍랑 예비특보 : ${area.name}`
            };

            const alreadyExists = preliminaryDetails.some(item =>
              item.announce_time === getAnnouncementTime(source)
            );

            if (!alreadyExists) {
              addNotice(preliminaryDetails, notice, source, area.name);
            }
          }
        }
      }

      return {
        name: area.name,
        current_status: currentDetails.length
          ? [...new Set(currentDetails.map(item => item.type))]
          : "특보 없음",
        preliminary_status: preliminaryDetails.length
          ? preliminaryDetails.map(item => item.text)
          : [],
        current_details: currentDetails,
        preliminary_details: preliminaryDetails
      };
    })
  }));

  return {
    success: true,
    updated_at: weather.updated_at,
    source: "기상청 특보현황 조회서비스",
    areas: result
  };
}

// =============================================
// Cloudflare Worker
// =============================================

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (
      path.startsWith("/api/") &&
      request.method !== "GET"
    ) {
      return json({
        success: false,
        message: "GET 요청만 허용됩니다."
      }, 405);
    }

    if (path === "/api/health") {
      return json({
        success: true,
        service: "mokpo-operation-board",
        worker: "connected",
        kompasKey: Boolean(env.KOMPAS_SERVICE_KEY),
        weatherKey: Boolean(env.WEATHER_SERVICE_KEY),
        fleetCount: FLEET.length,
        time: new Date().toISOString()
      });
    }

    if (path === "/api/ships") {
      try {
        const result = await fetchShipBoard(env, url);
        return json(result);
      } catch (error) {
        console.error("KOMPAS 선박 현황 조회 오류:", error);

        return json({
          success: false,
          message: "KOMPAS 선박 현황 조회에 실패했습니다.",
          detail: error.message,
          ships: []
        }, 502);
      }
    }

    if (path === "/api/kompas") {
      try {
        const result = await fetchAllKompasRows(env, url);

        return json({
          success: true,
          date: result.date,
          total_count: result.totalCount,
          fetched_count: result.fetchedCount,
          items: result.rows
        });
      } catch (error) {
        console.error("KOMPAS API 오류:", error);

        return json({
          success: false,
          message: "KOMPAS 운항정보 조회에 실패했습니다.",
          detail: error.message
        }, 502);
      }
    }

    if (path === "/api/weather/areas") {
      try {
        const weather = await fetchKmaWeather(env, url);
        return json(extractAreaWarnings(weather));
      } catch (error) {
        console.error("기상청 해역별 특보 분류 오류:", error);

        return json({
          success: false,
          message: "해역별 기상특보 조회에 실패했습니다.",
          detail: error.message,
          areas: []
        }, 502);
      }
    }

    if (path === "/api/weather") {
      try {
        const result = await fetchKmaWeather(env, url);
        return json(result);
      } catch (error) {
        console.error("기상청 API 오류:", error);

        return json({
          success: false,
          message: "기상청 특보 조회에 실패했습니다.",
          detail: error.message,
          warnings: []
        }, 502);
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({
      success: false,
      message: "요청한 주소를 찾을 수 없습니다."
    }, 404);
  }
};
