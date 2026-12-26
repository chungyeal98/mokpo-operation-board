
const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2";

const KMA_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getPwnStatus";

// 캐시
let scheduleCache = {
  expires: 0,
  data: null
};

let weatherCache = {
  expires: 0,
  data: null
};

// JSON 응답
function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

// 한국 기준 날짜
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

// 응답 데이터 배열 변환
function rowsFromPayload(payload) {
  let node = payload;

  for (const key of ["response", "body", "items"]) {
    if (
      node &&
      typeof node === "object" &&
      key in node
    ) {
      node = node[key];
    }
  }

  if (
    node &&
    typeof node === "object" &&
    "item" in node
  ) {
    node = node.item;
  }

  if (node == null) return [];

  if (Array.isArray(node)) return node;

  if (typeof node === "object") return [node];

  return [];
}

// 외부 API 공통 호출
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
    throw new Error(
      "외부 API 응답을 JSON으로 해석하지 못했습니다."
    );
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

// --------------------------------------------------
// KOMPAS 운항정보
// --------------------------------------------------

async function fetchKompasSchedule(env, requestUrl) {
  if (
    scheduleCache.data &&
    Date.now() < scheduleCache.expires &&
    !requestUrl.searchParams.has("refresh")
  ) {
    return scheduleCache.data;
  }

  const serviceKey = String(
    env.KOMPAS_SERVICE_KEY || ""
  ).trim();

  if (!serviceKey) {
    throw new Error(
      "KOMPAS_SERVICE_KEY Secret이 등록되어 있지 않습니다."
    );
  }

  const apiUrl = new URL(KOMPAS_API_URL);

  const allowedParams = [
    "pageNo",
    "numOfRows",
    "dataType",
    "filters",
    "rlvtYmd",
    "psnshpNm"
  ];

  for (const key of allowedParams) {
    const value = requestUrl.searchParams.get(key);

    if (value !== null && value !== "") {
      apiUrl.searchParams.set(key, value);
    }
  }

  if (!apiUrl.searchParams.has("pageNo")) {
    apiUrl.searchParams.set("pageNo", "1");
  }

  if (!apiUrl.searchParams.has("numOfRows")) {
    apiUrl.searchParams.set("numOfRows", "100");
  }

  apiUrl.searchParams.set("dataType", "JSON");

  if (!apiUrl.searchParams.has("rlvtYmd")) {
    apiUrl.searchParams.set("rlvtYmd", koreaDate());
  }

  apiUrl.searchParams.set("serviceKey", serviceKey);

  const payload = await callExternalApi(apiUrl.toString());

  scheduleCache = {
    expires: Date.now() + 60000,
    data: payload
  };

  return payload;
}

// --------------------------------------------------
// 기상청 특보현황
// --------------------------------------------------

async function fetchKmaWeather(env, requestUrl) {
  if (
    weatherCache.data &&
    Date.now() < weatherCache.expires &&
    !requestUrl.searchParams.has("refresh")
  ) {
    return weatherCache.data;
  }

  const serviceKey = String(
    env.WEATHER_SERVICE_KEY || ""
  ).trim();

  if (!serviceKey) {
    throw new Error(
      "WEATHER_SERVICE_KEY Secret이 등록되어 있지 않습니다."
    );
  }

  const apiUrl = new URL(KMA_API_URL);

  // 지난번 밴드 도우미에서 사용한 요청 방식
  apiUrl.searchParams.set("serviceKey", serviceKey);
  apiUrl.searchParams.set("pageNo", "1");
  apiUrl.searchParams.set("numOfRows", "100");
  apiUrl.searchParams.set("dataType", "JSON");

  const payload = await callExternalApi(apiUrl.toString());

  const rows = rowsFromPayload(payload);

  const result = {
    success: true,
    updated_at: new Date().toISOString(),

    total_count:
      Number(payload?.response?.body?.totalCount || rows.length),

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

// --------------------------------------------------
// Cloudflare Worker
// --------------------------------------------------

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // GET 이외의 API 요청 차단
    if (
      path.startsWith("/api/") &&
      request.method !== "GET"
    ) {
      return json({
        success: false,
        message: "GET 요청만 허용됩니다."
      }, 405);
    }

    // 1. 서버 연결 상태
    if (path === "/api/health") {
      return json({
        success: true,
        service: "mokpo-operation-board",
        worker: "connected",
        kompasKey: Boolean(env.KOMPAS_SERVICE_KEY),
        weatherKey: Boolean(env.WEATHER_SERVICE_KEY),
        time: new Date().toISOString()
      });
    }

    // 2. KOMPAS 운항정보
    if (path === "/api/kompas") {
      try {
        const result = await fetchKompasSchedule(env, url);

        return json(result);

      } catch (error) {
        console.error("KOMPAS API 오류:", error);

        return json({
          success: false,
          message: "KOMPAS 운항정보 조회에 실패했습니다.",
          detail: error.message
        }, 502);
      }
    }

    // 3. 기상청 특보현황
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

    // 4. 기존 HTML 및 정적 파일 연결
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({
      success: false,
      message: "요청한 주소를 찾을 수 없습니다."
    }, 404);
  }
};
