
const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2";

const KMA_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnStatus";

let scheduleCache = { expires: 0, data: null };
let shipCache = { expires: 0, data: null };
let weatherCache = { expires: 0, data: null };

// =============================================
// 목포운항관리센터 관리 선박 38척
// =============================================

const FLEET = [
  {
    company: "씨월드고속훼리(주)",
    name: "퀸제누비아",
    aliases: ["퀸제누비아"]
  },
  {
    company: "씨월드고속훼리(주)",
    name: "퀸제누비아2",
    aliases: ["퀸제누비아2"]
  },
  {
    company: "씨월드고속훼리(주)",
    name: "퀸메리",
    aliases: ["퀸메리"]
  },
  {
    company: "씨월드고속훼리(주)",
    name: "산타모니카",
    aliases: ["산타모니카"]
  },

  {
    company: "㈜남해고속",
    name: "뉴엔젤",
    aliases: ["뉴엔젤"]
  },
  {
    company: "㈜남해고속",
    name: "뉴퀸",
    aliases: ["뉴퀸"]
  },
  {
    company: "㈜남해고속",
    name: "뉴돌핀",
    aliases: ["뉴돌핀"]
  },

  {
    company: "㈜동양훼리",
    name: "썬라이즈호",
    aliases: ["썬라이즈호", "썬라이즈"]
  },

  {
    company: "(합)대흥",
    name: "대흥고속카페리",
    aliases: ["대흥고속카페리"]
  },

  {
    company: "비금농협",
    name: "섬드리비금농협고속페리",
    aliases: ["섬드리비금농협고속페리"]
  },

  {
    company: "(유)해진해운",
    name: "해진고속카페리",
    aliases: ["해진고속카페리"]
  },
  {
    company: "(유)해진해운",
    name: "뉴드림",
    aliases: ["뉴드림"]
  },

  {
    company: "(유)신진해운",
    name: "퍼스트엔젤",
    aliases: ["퍼스트엔젤"]
  },
  {
    company: "(유)신진해운",
    name: "우도랜드1호",
    aliases: ["우도랜드1호", "우도랜드"]
  },
  {
    company: "(유)신진해운",
    name: "영광사랑",
    aliases: ["영광사랑"]
  },
  {
    company: "(유)신진해운",
    name: "엔젤호",
    aliases: ["엔젤호", "엔젤"]
  },

  {
    company: "(재)신안교통재단",
    name: "천사1",
    aliases: ["천사1", "천사1호"]
  },
  {
    company: "(재)신안교통재단",
    name: "천사2",
    aliases: ["천사2", "천사2호"]
  },
  {
    company: "(재)신안교통재단",
    name: "천사3",
    aliases: ["천사3", "천사3호"]
  },
  {
    company: "(재)신안교통재단",
    name: "슬로시티",
    aliases: ["슬로시티", "슬로시티호"]
  },
  {
    company: "(재)신안교통재단",
    name: "슬로시티3",
    aliases: ["슬로시티3", "슬로시티3호"]
  },
  {
    company: "(재)신안교통재단",
    name: "슬로시티5",
    aliases: ["슬로시티5", "슬로시티5호"]
  },
  {
    company: "(재)신안교통재단",
    name: "슬로시티6",
    aliases: ["슬로시티6", "슬로시티6호"]
  },

  {
    company: "도초농협",
    name: "도초카훼리",
    aliases: ["도초카훼리", "도초카페리"]
  },

  {
    company: "에이치엘해운",
    name: "한림페리11",
    aliases: ["한림페리11", "한림페리11호"]
  },

  {
    company: "서진도농협",
    name: "가사페리",
    aliases: ["가사페리", "가사페리호"]
  },
  {
    company: "서진도농협",
    name: "새섬두레",
    aliases: ["새섬두레", "새섬두레호"]
  },
  {
    company: "서진도농협",
    name: "새섬관매",
    aliases: ["새섬관매", "새섬관매호"]
  },

  {
    company: "신안군",
    name: "섬사랑3",
    aliases: ["섬사랑3", "섬사랑3호"]
  },
  {
    company: "신안군",
    name: "섬사랑6",
    aliases: ["섬사랑6", "섬사랑6호"],
    routeMustContain: ["도초", "우이"]
  },
  {
    company: "신안군",
    name: "섬사랑11",
    aliases: ["섬사랑11", "섬사랑11호"]
  },
  {
    company: "신안군",
    name: "섬사랑17",
    aliases: ["섬사랑17", "섬사랑17호"]
  },
  {
    company: "신안군",
    name: "섬사랑15",
    aliases: ["섬사랑15", "섬사랑15호"]
  },

  {
    company: "㈜해광운수",
    name: "섬사랑9",
    aliases: ["섬사랑9", "섬사랑9호"]
  },
  {
    company: "㈜해광운수",
    name: "섬사랑10",
    aliases: ["섬사랑10", "섬사랑10호"]
  },
  {
    company: "㈜해광운수",
    name: "섬사랑12",
    aliases: ["섬사랑12", "섬사랑12호"]
  },
  {
    company: "㈜해광운수",
    name: "섬사랑13",
    aliases: ["섬사랑13", "섬사랑13호"]
  },
  {
    company: "㈜해광운수",
    name: "섬사랑16",
    aliases: ["섬사랑16", "섬사랑16호"]
  }
];

// =============================================
// 목포운항관리센터 관리 해역
// =============================================

const WEATHER_AREAS = [
  {
    group: "전남서해앞바다",
    areas: [
      {
        name: "전남북부서해앞바다",
        aliases: ["전남북부서해앞바다", "서해남부전해상"]
      },
      {
        name: "전남중부서해앞바다",
        aliases: ["전남중부서해앞바다", "서해남부전해상"]
      },
      {
        name: "전남남부서해앞바다",
        aliases: ["전남남부서해앞바다", "서해남부전해상"]
      }
    ]
  },
  {
    group: "서해남부먼바다",
    areas: [
      {
        name: "서해남부북쪽안쪽먼바다",
        aliases: ["서해남부북쪽안쪽먼바다", "서해남부전해상"]
      },
      {
        name: "서해남부남쪽안쪽먼바다",
        aliases: ["서해남부남쪽안쪽먼바다", "서해남부전해상"]
      }
    ]
  },
  {
    group: "남해서부해상",
    areas: [
      {
        name: "전남서부남해앞바다",
        aliases: ["전남서부남해앞바다", "남해서부앞바다"]
      },
      {
        name: "남해서부서쪽먼바다",
        aliases: ["남해서부서쪽먼바다"]
      }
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

// 한국 시간 기준 현재 시각을 분 단위로 반환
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

// KOMPAS 출항시간을 분 단위 숫자로 변환
// 예: "600" → 360, "1400" → 840
function getScheduleMinutes(row) {
  const raw = String(row.sail_tm || "").trim();

  if (!raw) return null;

  let digits;

  if (raw.includes(":")) {
    const parts = raw.split(":");
    const hour = Number(parts[0]);
    const minute = Number(parts[1]);

    if (
      !Number.isInteger(hour) ||
      !Number.isInteger(minute) ||
      hour < 0 ||
      hour > 23 ||
      minute < 0 ||
      minute > 59
    ) {
      return null;
    }

    return hour * 60 + minute;
  }

  digits = raw.replace(/\D/g, "");

  if (!digits) return null;

  digits = digits.padStart(4, "0");

  const hour = Number(digits.slice(0, 2));
  const minute = Number(digits.slice(2, 4));

  if (
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  return hour * 60 + minute;
}

// 화면에 표시할 출항시간
function formatSailTime(row) {
  const minutes = getScheduleMinutes(row);

  if (minutes === null) {
    return "시간 미확인";
  }

  const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
  const minute = String(minutes % 60).padStart(2, "0");

  return `${hour}:${minute}`;
}

// 항차 정렬: 날짜 우선, 출항시간은 숫자 기준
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

  // 섬사랑6은 도초-우이 항로만 허용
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
  const matchedRows = rows.filter(row =>
    matchesFleetShip(ship, row)
  );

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

  // 1. 선박별 항차를 날짜와 출항시간 순으로 정렬
  const sorted = [...matchedRows].sort(compareScheduleRows);

  const route = sorted
    .map(getApiRoute)
    .find(Boolean) || "";

  // 2. 한국 시간 기준 현재 시각 확인
  const today = koreaDate();
  const nowMinutes = getKoreaMinutesNow();

  // 3. 현재 시각에 해당하는 항차 찾기
  // 아직 첫 항차 출항시간 전이면 첫 항차를 적용
  let currentIndex = 0;

  for (let i = 0; i < sorted.length; i++) {
    const row = sorted[i];
    const rowDate = String(row.rlvt_ymd || today);
    const rowMinutes = getScheduleMinutes(row);

    if (rowDate < today) {
      currentIndex = i;
      continue;
    }

    if (rowDate === today && rowMinutes !== null) {
      if (rowMinutes <= nowMinutes) {
        currentIndex = i;
      }
    }
  }

  const currentRow = sorted[currentIndex];
  const currentStatus = getApiStatus(currentRow);

  // 4. 현재 항차까지의 통제 이력만 추출
  // 미래 항차의 통제 정보는 미리 표시하지 않음
  const controlHistory = sorted
    .slice(0, currentIndex + 1)
    .map((row, index) => {
      const status = getApiStatus(row);

      if (status.status !== "운항통제") {
        return null;
      }

      const time = formatSailTime(row);
      const port = String(row.oport_nm || "").trim();
      const departure = port
        ? `${time} ${port}출항`
        : `${time} 출항`;

      return `${index + 1}항차(${departure}) 통제-${status.reason || "운항통제"}`;
    })
    .filter(Boolean);

  // 5. 현재 항차 상태와 과거 통제 이력을 조합
  let finalStatus = currentStatus.status;
  let finalReason = "";

  if (currentStatus.status === "운항통제") {
    // 현재 항차가 통제라면 현재까지의 통제 이력을 모두 표시
    finalReason = controlHistory.join(" / ");
  } else if (currentStatus.status === "비운항") {
    // 현재 항차가 비운항이어도 과거 통제 이력은 유지
    const currentReason = currentStatus.reason || "비운항";

    if (controlHistory.length) {
      finalReason = [
        ...controlHistory,
        `현재 항차 비운항-${currentReason}`
      ].join(" / ");
    } else {
      finalReason = currentReason;
    }
  } else {
    // 현재 항차가 정상이라면 상태는 정상으로 표시
    // 과거 통제 이력만 사유란에 남김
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

  // 상태 전환 시 오래된 데이터가 오래 남지 않도록 10초 캐시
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

  const result = {
    success: true,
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
      raw: item
    })),
    raw: payload
  };

  weatherCache = {
    expires: Date.now() + 180000,
    data: result
  };

  return result;
}

// =============================================
// 관리 해역별 특보 분류
// =============================================

function extractAreaWarnings(weather) {
  const source = weather.warnings?.[0] || {};

  const currentText = source.current_status || "";
  const preliminaryText = source.preliminary_status || "";

  const currentLines = currentText
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const preliminaryLines = preliminaryText
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const currentNotices = currentLines.map(line => {
    const match = line.match(
      /^o\s*(풍랑경보|풍랑주의보)\s*:\s*(.*)$/
    );

    if (!match) return null;

    return {
      level: match[1],
      target: match[2],
      text: line
    };
  }).filter(Boolean);

  const preliminaryNotices = preliminaryLines.map(line => ({
    level: "예비특보",
    target: line,
    text: line
  }));

  const result = WEATHER_AREAS.map(group => ({
    group: group.group,
    areas: group.areas.map(area => {
      const current = currentNotices.filter(notice =>
        area.aliases.some(alias => notice.target.includes(alias))
      );

      const preliminary = preliminaryNotices.filter(notice =>
        area.aliases.some(alias => notice.target.includes(alias))
      );

      return {
        name: area.name,
        current_status: current.length
          ? current.map(item => item.level)
          : "특보 없음",
        preliminary_status: preliminary.length
          ? preliminary.map(item => item.text)
          : [],
        current_details: current.map(item => ({
          type: item.level,
          text: item.text,
          announce_time: weather.warnings?.[0]?.status_time || "",
          start_time: weather.warnings?.[0]?.effective_time || ""
        })),
        preliminary_details: preliminary.map(item => ({
          type: item.level,
          text: item.text,
          announce_time: weather.warnings?.[0]?.status_time || "",
          start_time: weather.warnings?.[0]?.effective_time || ""
        }))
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

    // 서버 연결 상태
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

    // 현황판 전용 선박 데이터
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

    // KOMPAS 전체 운항정보 원본 조회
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

    // 관리 해역별 기상특보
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

    // 기상청 특보 원본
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

    // 기존 HTML 및 정적 파일
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({
      success: false,
      message: "요청한 주소를 찾을 수 없습니다."
    }, 404);
  }
};
