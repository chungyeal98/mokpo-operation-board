
const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2";

const KMA_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnStatus";

const KMA_HISTORY_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnCd";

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
// 관리 해역 정확히 7개
// 바깥먼바다 2개 제외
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

const WEATHER_AREA_LIST = WEATHER_AREAS.flatMap(group =>
  group.areas.map(area => ({ ...area, group: group.group }))
);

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
    ) return null;

    return hour * 60 + minute;
  }

  let digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  digits = digits.padStart(4, "0");

  const hour = Number(digits.slice(0, 2));
  const minute = Number(digits.slice(2, 4));

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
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
    ) break;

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

  return { status: "운항 중", reason: "" };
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

  const route = matchedRows.map(getApiRoute).find(Boolean) || "";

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

    if (firstTodayIndex === -1) firstTodayIndex = index;

    if (rowMinutes === null || rowMinutes <= nowMinutes) {
      currentIndex = index;
    }
  });

  if (currentIndex === -1) {
    currentIndex = firstTodayIndex !== -1
      ? firstTodayIndex
      : lastPastIndex;
  }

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
  ) return shipCache.data;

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
// 기상청 공통 시간 및 문자열 처리
// =============================================

function normalizeWeatherText(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function formatKmaDateTime(value) {
  const raw = String(value || "").trim();

  if (!raw) return "";

  let match = raw.match(
    /(\d{4})\s*[년./-]\s*(\d{1,2})\s*[월./-]\s*(\d{1,2})\s*일?\s*(\d{1,2})\s*시?\s*(\d{1,2})?\s*분?/
  );

  if (match) {
    const [, year, month, day, hour, minute = "00"] = match;

    return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")} ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }

  match = raw.match(
    /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/
  );

  if (match) {
    const [, year, month, day, hour, minute] = match;

    return `${year}.${month}.${day} ${hour}:${minute}`;
  }

  match = raw.match(
    /(\d{4})[-./](\d{2})[-./](\d{2})[ T](\d{2}):(\d{2})/
  );

  if (match) {
    const [, year, month, day, hour, minute] = match;

    return `${year}.${month}.${day} ${hour}:${minute}`;
  }

  return "";
}

function findDateTime(value) {
  const text = normalizeWeatherText(value);

  if (!text) return "";

  const patterns = [
    /\d{4}\s*[년./-]\s*\d{1,2}\s*[월./-]\s*\d{1,2}\s*일?\s*\d{1,2}\s*시?\s*\d{1,2}\s*분?/,
    /\d{4}\d{2}\d{2}\d{4}/,
    /\d{4}[-./]\d{2}[-./]\d{2}[ T]\d{2}:\d{2}/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      const formatted = formatKmaDateTime(match[0]);
      if (formatted) return formatted;
    }
  }

  return "";
}

function getFirstValue(row, keys) {
  for (const key of keys) {
    const value = row?.[key];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) return String(value).trim();
  }

  return "";
}

function splitWeatherLines(value) {
  return normalizeWeatherText(value)
    .split(/\n/)
    .map(line => line.trim())
    .filter(Boolean);
}

function normalizeAreaName(value) {
  return normalizeWeatherText(value)
    .replace(/\s+/g, "")
    .replace(/[(),.·ㆍ]/g, "");
}

function areaMentioned(text, area) {
  const normalized = normalizeAreaName(text);

  return area.aliases.some(alias =>
    normalized.includes(normalizeAreaName(alias))
  );
}

// =============================================
// 한국 날짜 계산
// =============================================

function getDateDaysAgo(days) {
  const today = koreaDate();

  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(4, 6));
  const day = Number(today.slice(6, 8));

  const date = new Date(Date.UTC(year, month - 1, day - days));

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0")
  ].join("");
}

function getKoreaDateTimeDigits() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date()).map(x => [x.type, x.value])
  );

  return `${parts.year}${parts.month}${parts.day}${parts.hour}${parts.minute}`;
}

// =============================================
// 기상청 특보현황 원본 조회
// =============================================

async function fetchKmaStatus(env) {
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

  return {
    updated_at: new Date().toISOString(),
    total_count: Number(
      payload?.response?.body?.totalCount || rows.length
    ),
    warnings: rows.map(item => ({
      title: item.t1 || item.title || "",
      affected_area: item.t2 || "",
      effective_time: item.t3 || "",
      content: item.t4 || "",
      status_time: item.t5 || "",
      current_status: item.t6 || "",
      preliminary_status: item.t7 || "",
      other: item.other || "",
      tmFc: item.tmFc || item.tm_fc || item.TM_FC || "",
      tmEf: item.tmEf || item.tm_ef || item.TM_EF || "",
      tmEd: item.tmEd || item.tm_ed || item.TM_ED || "",
      raw: item
    })),
    raw: payload
  };
}

// =============================================
// 기상청 특보코드 조회
// 개별 해역의 실제 발표·발효·해제 이력
// =============================================

async function fetchKmaWarningHistory(env) {
  const serviceKey = String(env.WEATHER_SERVICE_KEY || "").trim();

  if (!serviceKey) {
    throw new Error("WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다.");
  }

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

    // 6 = 풍랑
    apiUrl.searchParams.set("warningType", "6");

    // 기상청 특보 발표 지점코드
    apiUrl.searchParams.set("stnId", "108");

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
    ) break;

    pageNo++;
  }

  return {
    success: true,
    from_date: fromDate,
    to_date: toDate,
    total_count: totalCount,
    fetched_count: allRows.length,
    rows: allRows
  };
}

// =============================================
// 기상청 자료 통합 조회
// =============================================

async function fetchKmaWeather(env, requestUrl) {
  if (
    weatherCache.data &&
    Date.now() < weatherCache.expires &&
    !requestUrl.searchParams.has("refresh")
  ) return weatherCache.data;

  const [status, history] = await Promise.all([
    fetchKmaStatus(env),
    fetchKmaWarningHistory(env)
  ]);

  const result = {
    success: true,
    updated_at: new Date().toISOString(),
    total_count: status.total_count,
    warnings: status.warnings,
    warning_history: history.rows,
    warning_history_info: {
      from_date: history.from_date,
      to_date: history.to_date,
      total_count: history.total_count,
      fetched_count: history.fetched_count
    },
    raw: status.raw
  };

  weatherCache = {
    expires: Date.now() + 180000,
    data: result
  };

  return result;
}

// =============================================
// 특보코드 자료 시간 변환
// =============================================

function historyAnnouncement(row) {
  return formatKmaDateTime(
    getFirstValue(row, ["tmFc", "tm_fc", "TM_FC"])
  );
}

function historyStart(row) {
  return formatKmaDateTime(
    getFirstValue(row, ["startTime", "start_time", "STARTTIME"])
  );
}

function historyEnd(row) {
  return formatKmaDateTime(
    getFirstValue(row, ["endTime", "end_time", "ENDTIME"])
  );
}

function historyAllEnd(row) {
  return formatKmaDateTime(
    getFirstValue(row, ["allEndTime", "all_end_time", "ALLENDTIME"])
  );
}

function historyCommand(row) {
  return String(
    getFirstValue(row, ["command", "COMMAND"])
  ).trim();
}

function historyCancelled(row) {
  return String(
    getFirstValue(row, ["cancel", "CANCEL"])
  ).trim() === "1";
}

function historyWarningType(row) {
  return String(
    getFirstValue(row, ["warnVar", "warn_var", "WARNVAR"])
  ).trim();
}

function historyWarningLevel(row) {
  const stress = String(
    getFirstValue(row, ["warnStress", "warn_stress", "WARNSTRESS"])
  ).trim();

  if (stress === "1") return "풍랑경보";
  if (stress === "0") return "풍랑주의보";

  return "";
}

function historyAreaMatches(row, area) {
  const areaName = getFirstValue(row, [
    "areaName",
    "area_name",
    "AREANAME"
  ]);

  return areaMentioned(areaName, area);
}

function historyIsActiveCommand(row) {
  // 1 발표, 3 연장, 6 정정, 7 변경발표
  return ["1", "3", "6", "7"].includes(historyCommand(row));
}

function historyIsReleaseCommand(row) {
  // 2 해제, 8 변경해제
  return ["2", "8"].includes(historyCommand(row));
}

function historySortValue(row) {
  const tmFc = String(
    getFirstValue(row, ["tmFc", "tm_fc", "TM_FC"])
  ).replace(/\D/g, "");

  const tmSeq = String(
    getFirstValue(row, ["tmSeq", "tm_seq", "TMSEQ"])
  ).padStart(4, "0");

  return `${tmFc}${tmSeq}`;
}

// =============================================
// 해역별 최신 특보 이력 찾기
// =============================================

function getAreaHistoryDetails(historyRows, area) {
  const matched = historyRows.filter(row =>
    historyAreaMatches(row, area) &&
    historyWarningType(row) === "6" &&
    !historyCancelled(row)
  );

  // 같은 해역의 같은 특보 종류별 최신 명령만 남긴다.
  const latestByLevel = new Map();

  for (const row of matched) {
    const level = historyWarningLevel(row);
    if (!level) continue;

    const key = level;
    const old = latestByLevel.get(key);

    if (
      !old ||
      historySortValue(row) >= historySortValue(old)
    ) {
      latestByLevel.set(key, row);
    }
  }

  const details = [];

  for (const [level, row] of latestByLevel.entries()) {
    // 가장 최근 명령이 해제 또는 변경해제면 현재 특보가 아니다.
    if (historyIsReleaseCommand(row)) continue;

    // 발표·연장·정정·변경발표 자료만 현재 특보로 인정한다.
    if (!historyIsActiveCommand(row)) continue;

    const allEnd = historyAllEnd(row);
    const now = getKoreaDateTimeDigits();

    // 전체특보해제시각이 이미 지났으면 현재 특보에서 제외한다.
    if (allEnd) {
      const digits = allEnd.replace(/\D/g, "");

      if (digits.length >= 12 && digits <= now) continue;
    }

    details.push({
      type: level,
      announce_time: historyAnnouncement(row),
      start_time: historyStart(row),
      end_time: "",
      command: historyCommand(row),
      area_name: getFirstValue(row, ["areaName", "area_name"]),
      tm_seq: getFirstValue(row, ["tmSeq", "tm_seq"]),
      all_end_time: allEnd,
      source_type: "getPwnCd"
    });
  }

  return details;
}

// =============================================
// 특보 종류 판별
// =============================================

function getWarningLevel(text, preliminary = false) {
  const value = normalizeWeatherText(text);

  if (preliminary || /예비특보/.test(value)) {
    return "풍랑 예비특보";
  }

  if (/풍랑경보/.test(value)) return "풍랑경보";
  if (/풍랑주의보/.test(value)) return "풍랑주의보";

  return "";
}

// =============================================
// 화면용 특보 분류
// =============================================

function extractAreaWarnings(weather) {
  const warningRows = Array.isArray(weather.warnings)
    ? weather.warnings
    : [];

  const historyRows = Array.isArray(weather.warning_history)
    ? weather.warning_history
    : [];

  const areaResults = new Map();

  for (const area of WEATHER_AREA_LIST) {
    areaResults.set(area.name, {
      name: area.name,
      currentDetails: [],
      preliminaryDetails: []
    });
  }

  for (const row of warningRows) {
    const currentLines = splitWeatherLines(
      row.current_status || row.raw?.t6 || ""
    );

    const preliminaryLines = splitWeatherLines(
      row.preliminary_status || row.raw?.t7 || ""
    );

    for (const area of WEATHER_AREA_LIST) {
      const target = areaResults.get(area.name);

      // 현재 특보는 t6에서 상태만 확인한다.
      // 발표·발효시각은 getPwnCd 이력 자료에서만 가져온다.
      for (const line of currentLines) {
        const level = getWarningLevel(line);

        if (!level || !areaMentioned(line, area)) continue;

        if (
          !target.currentDetails.some(item => item.type === level)
        ) {
          target.currentDetails.push({
            type: level,
            text: `${level} : ${area.name}`,
            announce_time: "",
            start_time: "",
            end_time: "",
            source_type: "getPwnStatus"
          });
        }
      }

      // 예비특보는 t7에서 해역별 상태를 확인한다.
      for (const line of preliminaryLines) {
        if (!/예비특보/.test(line)) continue;
        if (!areaMentioned(line, area)) continue;

        const level = "풍랑 예비특보";

        if (
          !target.preliminaryDetails.some(item => item.type === level)
        ) {
          target.preliminaryDetails.push({
            type: level,
            text: `${level} : ${area.name}`,
            announce_time: "",
            start_time: findDateTime(line),
            end_time: "",
            source_type: "getPwnStatus"
          });
        }
      }
    }
  }

  // 개별 해역의 실제 특보 이력으로 발표·발효시각을 보완한다.
  for (const area of WEATHER_AREA_LIST) {
    const target = areaResults.get(area.name);
    const historyDetails = getAreaHistoryDetails(historyRows, area);

    for (const history of historyDetails) {
      const existing = target.currentDetails.find(
        item => item.type === history.type
      );

      if (existing) {
        existing.announce_time = history.announce_time;
        existing.start_time = history.start_time;
        existing.end_time = history.end_time;
        existing.source_type = "getPwnCd";
      } else {
        // t6 상태문에 해역명이 누락된 경우에도
        // 특보코드 이력에 해당 해역이 있으면 반영한다.
        target.currentDetails.push({
          type: history.type,
          text: `${history.type} : ${area.name}`,
          announce_time: history.announce_time,
          start_time: history.start_time,
          end_time: history.end_time,
          source_type: "getPwnCd"
        });
      }
    }
  }

  const result = WEATHER_AREAS.map(group => ({
    group: group.group,

    areas: group.areas.map(area => {
      const source = areaResults.get(area.name);

      const currentMap = new Map();

      for (const detail of source.currentDetails) {
        currentMap.set(detail.type, detail);
      }

      const preliminaryMap = new Map();

      for (const detail of source.preliminaryDetails) {
        preliminaryMap.set(detail.type, detail);
      }

      const currentDetails = [...currentMap.values()];
      const preliminaryDetails = [...preliminaryMap.values()];

      return {
        name: area.name,

        current_status: currentDetails.length
          ? [...new Set(currentDetails.map(item => item.type))]
          : "특보 없음",

        preliminary_status: preliminaryDetails.map(item => item.text),

        current_details: currentDetails.map(item => ({
          type: item.type,
          text: item.text,
          announce_time: item.announce_time,
          start_time: item.start_time,
          end_time: item.end_time
        })),

        preliminary_details: preliminaryDetails.map(item => ({
          type: item.type,
          text: item.text,
          announce_time: item.announce_time,
          start_time: item.start_time,
          end_time: item.end_time
        }))
      };
    })
  }));

  return {
    success: true,
    updated_at: weather.updated_at,
    source: "기상청 특보현황 및 특보코드 조회서비스",
    history_from_date: weather.warning_history_info?.from_date || "",
    history_to_date: weather.warning_history_info?.to_date || "",
    history_count: historyRows.length,
    total_area_count: 7,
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
        weatherAreaCount: WEATHER_AREA_LIST.length,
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
          total_area_count: 7,
          areas: []
        }, 502);
      }
    }

    // 특보코드 조회 결과만 확인하는 진단 주소
    if (path === "/api/weather/history") {
      try {
        const weather = await fetchKmaWeather(env, url);

        return json({
          success: true,
          source: "기상청 특보코드 조회서비스 getPwnCd",
          history_info: weather.warning_history_info,
          total_count: weather.warning_history?.length || 0,
          items: weather.warning_history || []
        });
      } catch (error) {
        console.error("기상청 특보 이력 조회 오류:", error);

        return json({
          success: false,
          message: "기상청 특보 이력 조회에 실패했습니다.",
          detail: error.message,
          items: []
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
