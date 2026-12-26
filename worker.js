
const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2";

const WEATHER_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getWthrWrnMsg";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

// JSON 응답
function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: JSON_HEADERS
  });
}

// 한국 기준 날짜 YYYYMMDD
function getKSTDate(daysAgo = 0) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const year = Number(parts.find(p => p.type === "year").value);
  const month = Number(parts.find(p => p.type === "month").value);
  const day = Number(parts.find(p => p.type === "day").value);

  const date = new Date(Date.UTC(year, month - 1, day - daysAgo));

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0")
  ].join("");
}

// 외부 API 호출
async function callApi(apiUrl, cacheSeconds = 30) {
  try {
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Accept: "application/json"
      },
      cf: {
        cacheTtl: cacheSeconds,
        cacheEverything: true
      }
    });

    const body = await response.text();

    if (!response.ok) {
      return json({
        success: false,
        message: "외부 API 요청에 실패했습니다.",
        upstreamStatus: response.status,
        detail: body.slice(0, 3000)
      }, 502);
    }

    try {
      return json(JSON.parse(body));
    } catch {
      return new Response(body, {
        status: 200,
        headers: {
          "Content-Type":
            response.headers.get("Content-Type") ||
            "text/plain; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }
  } catch (error) {
    return json({
      success: false,
      message: "외부 API 연결 중 오류가 발생했습니다.",
      detail: String(error)
    }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // API 요청은 GET만 허용
    if (
      path.startsWith("/api/") &&
      request.method !== "GET"
    ) {
      return json({
        success: false,
        message: "GET 요청만 허용됩니다."
      }, 405);
    }

    // 1. 연결 상태 확인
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
      if (!env.KOMPAS_SERVICE_KEY) {
        return json({
          success: false,
          message: "KOMPAS_SERVICE_KEY가 등록되지 않았습니다."
        }, 500);
      }

      const apiUrl = new URL(KOMPAS_API_URL);

      // KOMPAS 공식 요청변수만 허용
      const allowedParams = [
        "pageNo",
        "numOfRows",
        "dataType",
        "filters",
        "rlvtYmd",
        "psnshpNm"
      ];

      for (const key of allowedParams) {
        const value = url.searchParams.get(key);

        if (value !== null && value !== "") {
          apiUrl.searchParams.set(key, value);
        }
      }

      // 기본 요청값
      if (!apiUrl.searchParams.has("pageNo")) {
        apiUrl.searchParams.set("pageNo", "1");
      }

      if (!apiUrl.searchParams.has("numOfRows")) {
        apiUrl.searchParams.set("numOfRows", "100");
      }

      apiUrl.searchParams.set("dataType", "JSON");

      if (!apiUrl.searchParams.has("rlvtYmd")) {
        apiUrl.searchParams.set("rlvtYmd", getKSTDate());
      }

      // 인증키는 Cloudflare Secret 사용
      apiUrl.searchParams.set(
        "serviceKey",
        env.KOMPAS_SERVICE_KEY
      );

      return await callApi(apiUrl.toString(), 30);
    }

    // 3. 기상청 기상특보
    if (path === "/api/weather") {
      if (!env.WEATHER_SERVICE_KEY) {
        return json({
          success: false,
          message: "WEATHER_SERVICE_KEY가 등록되지 않았습니다."
        }, 500);
      }

      const apiUrl = new URL(WEATHER_API_URL);

      // 최근 7일 특보 조회
      apiUrl.searchParams.set("pageNo", "1");
      apiUrl.searchParams.set("numOfRows", "100");
      apiUrl.searchParams.set("dataType", "JSON");

      apiUrl.searchParams.set(
        "fromTmFc",
        getKSTDate(7)
      );

      apiUrl.searchParams.set(
        "toTmFc",
        getKSTDate(0)
      );

      // 인증키는 Cloudflare Secret 사용
      apiUrl.searchParams.set(
        "ServiceKey",
        env.WEATHER_SERVICE_KEY
      );

      return await callApi(apiUrl.toString(), 60);
    }

    // 4. 기존 index.html 및 정적 파일 연결
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({
      success: false,
      message: "정적 파일 연결을 확인할 수 없습니다."
    }, 404);
  }
};
