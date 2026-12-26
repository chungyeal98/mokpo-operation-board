// =============================================
// 목포운항관리센터 여객선 운항 현황판 Worker
// =============================================

const KOMPAS_API_URL =
  "https://apis.data.go.kr/B554035/oprt-schd-info-v2/get-oprt-schd-info-v2/get-oprt-schd-info-v2";

const WEATHER_API_URL =
  "https://apis.data.go.kr/1360000/WthrWrnInfoService/getWthrWrnStatus";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

// JSON 응답
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS
  });
}

// API 요청 공통 처리
async function callApi(url, cacheSeconds = 60) {
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Accept": "application/json"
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
      detail: body.slice(0, 1000)
    }, 502);
  }

  // JSON 응답이면 JSON으로 반환
  try {
    return json(JSON.parse(body));
  } catch {
    // XML 등 원본 응답은 텍스트로 반환
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": response.headers.get("Content-Type") ||
          "text/plain; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }
}

// =============================================
// Worker
// =============================================

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // API는 GET만 허용
    if (path.startsWith("/api/") && request.method !== "GET") {
      return json({
        success: false,
        message: "GET 요청만 허용됩니다."
      }, 405);
    }

    // -----------------------------------------
    // 1. 연결 상태 확인
    // -----------------------------------------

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

    // -----------------------------------------
    // 2. KOMPAS 운항정보 API
    // -----------------------------------------

    if (path === "/api/kompas") {
      if (!env.KOMPAS_SERVICE_KEY) {
        return json({
          success: false,
          message: "KOMPAS_SERVICE_KEY 환경변수가 등록되지 않았습니다."
        }, 500);
      }

      const apiUrl = new URL(KOMPAS_API_URL);

      // 화면에서 전달한 조회조건 전달
      for (const [key, value] of url.searchParams.entries()) {
        if (
          key.toLowerCase() === "servicekey" ||
          key.toLowerCase() === "service_key"
        ) {
          continue;
        }

        apiUrl.searchParams.set(key, value);
      }

      // 인증키는 Worker 환경변수에서만 가져옴
      apiUrl.searchParams.set(
        "serviceKey",
        env.KOMPAS_SERVICE_KEY
      );

      // KOMPAS 원본 응답 중계
      return await callApi(apiUrl.toString(), 30);
    }

    // -----------------------------------------
    // 3. 기상청 기상특보 현황 API
    // -----------------------------------------

    if (path === "/api/weather") {
      if (!env.WEATHER_SERVICE_KEY) {
        return json({
          success: false,
          message: "WEATHER_SERVICE_KEY 환경변수가 등록되지 않았습니다."
        }, 500);
      }

      const apiUrl = new URL(WEATHER_API_URL);

      // 기상특보 현황 기본 조회조건
      apiUrl.searchParams.set("pageNo", "1");
      apiUrl.searchParams.set("numOfRows", "100");
      apiUrl.searchParams.set("dataType", "JSON");

      // 인증키
      apiUrl.searchParams.set(
        "ServiceKey",
        env.WEATHER_SERVICE_KEY
      );

      // 기상청 특보현황 원본 응답 중계
      return await callApi(apiUrl.toString(), 60);
    }

    // -----------------------------------------
    // 4. 그 외 요청은 기존 정적 파일로 전달
    // -----------------------------------------

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({
      success: false,
      message: "정적 파일 연결을 확인할 수 없습니다."
    }, 404);
  }
};
