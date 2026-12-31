const CACHE_TTL_MS = 5 * 60 * 1000;
const RESERVE_SHIPS = new Set(["엔젤호", "섬사랑17"]);

const AREA_GROUPS = {
  전남서해앞바다: ["전남북부서해앞바다", "전남중부서해앞바다", "전남남부서해앞바다"],
  서해남부먼바다: ["서해남부북쪽안쪽먼바다", "서해남부남쪽안쪽먼바다"],
  남해서부해상: ["전남서부남해앞바다", "남해서부서쪽먼바다"]
};

const TARGET_AREAS = Object.values(AREA_GROUPS).flat();

const FLEET = [
  { company: "신안군", name: "섬사랑17", reserve: true },
  { company: "신안군", name: "섬사랑1호" },
  { company: "신안군", name: "섬사랑2호" },
  { company: "신안군", name: "섬사랑5호" },
  { company: "신안군", name: "섬사랑6호" },
  { company: "신안군", name: "섬사랑7호" },
  { company: "신안군", name: "섬사랑8호" },
  { company: "신안군", name: "섬사랑9호" },
  { company: "(주)해광운수", name: "엔젤호", reserve: true }
];

let shipCache = { ts: 0, date: "", data: null };
let weatherCache = { ts: 0, data: null };

function koreaNow() {
  const now = new Date();
  const kst = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Seoul" }));
  const pad = n => String(n).padStart(2, "0");
  return {
    date: `${kst.getFullYear()}${pad(kst.getMonth() + 1)}${pad(kst.getDate())}`,
    minutes: kst.getHours() * 60 + kst.getMinutes(),
    month: kst.getMonth() + 1,
    day: kst.getDate()
  };
}

function normalizeName(v) {
  return String(v || "").replace(/\s+/g, "").trim();
}

function matchesFleetShip(ship, row) {
  const target = normalizeName(ship.name);
  const candidates = [row?.vssl_nm, row?.ship_nm, row?.vsslName, row?.name].map(normalizeName);
  return candidates.some(c => c && (c === target || c.includes(target)));
}

function getScheduleMinutes(row) {
  const raw = String(row?.sail_tm || row?.etd || "").replace(/\D/g, "");
  if (raw.length < 4) return null;
  const h = Number(raw.slice(0, 2));
  const m = Number(raw.slice(2, 4));
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function formatSailTime(row) {
  const raw = String(row?.sail_tm || row?.etd || "").replace(/\D/g, "");
  if (raw.length < 4) return "";
  return `${raw.slice(0, 2)}:${raw.slice(2, 4)}`;
}

function compareScheduleRows(a, b) {
  const ma = getScheduleMinutes(a);
  const mb = getScheduleMinutes(b);
  if (ma === null && mb === null) return 0;
  if (ma === null) return 1;
  if (mb === null) return -1;
  return ma - mb;
}

function getApiRoute(row) {
  return String(row?.rot_nm || row?.route_nm || row?.sect_nm || "").trim();
}

function getApiStatus(row) {
  const raw = String(row?.ctrl_yn || row?.stat_nm || row?.st_nm || row?.rmk || "").trim();
  const reason = String(row?.ctrl_rsn || row?.rmk || row?.reason || "").trim();
  if (/통제|결항|출항불가/.test(raw) || /통제|기상|풍랑/.test(reason)) {
    return { status: "운항통제", reason: reason || "기상/운항통제" };
  }
  if (/휴항|비운항|미운항|정비/.test(raw)) {
    return { status: "비운항", reason: reason || raw };
  }
  return { status: "운항 중", reason: "" };
}

function getEffectiveTripCount(ship, matchedRows, dateStr) {
  if (RESERVE_SHIPS.has(ship.name)) return 0;
  const todayRows = matchedRows.filter(r => !r.rlvt_ymd || String(r.rlvt_ymd) === dateStr);
  return todayRows.length || matchedRows.length;
}

function buildCompactReason(ship, matchedRows, targetItem, effectiveTrips) {
  if (RESERVE_SHIPS.has(ship.name)) return "예비선";
  const ctrlCount = matchedRows.filter(r => getApiStatus(r).status === "운항통제").length;
  const rsn = targetItem?.reason || "운항통제";
  if (effectiveTrips > 0 && ctrlCount >= effectiveTrips) {
    return `전항차 통제-${rsn}`;
  }
  return `일부 통제-${rsn}`;
}

function buildShipStatus(ship, rows, dateStr) {
  const matchedRows = rows.filter(r => matchesFleetShip(ship, r)).sort(compareScheduleRows);
  const kst = koreaNow();
  const today = dateStr || kst.date;
  const nowMinutes = kst.minutes;
  const effectiveTrips = getEffectiveTripCount(ship, matchedRows, today);

  const base = {
    company: ship.company,
    name: ship.name,
    route: matchedRows.map(getApiRoute).find(Boolean) || "",
    schedule_count: effectiveTrips
  };

  if (!matchedRows.length) {
    if (RESERVE_SHIPS.has(ship.name)) {
      return { ...base, status: "비운항", reason: "예비선" };
    }
    return { ...base, status: "비운항", reason: "금일 운항일정 없음" };
  }

  const annotated = matchedRows.map(row => ({
    row,
    minutes: getScheduleMinutes(row),
    ...getApiStatus(row)
  }));

  const controlled = annotated.filter(x => x.status === "운항통제");
  const activeControlled = controlled.filter(x => x.minutes === null || x.minutes <= nowMinutes);
  const upcomingControlled = controlled.filter(x => x.minutes !== null && x.minutes > nowMinutes);

  // 1) 통제 시각 도달(또는 시각 미기재) -> 빨간색 행(운항통제)
  if (activeControlled.length > 0) {
    const target = activeControlled[activeControlled.length - 1];
    return {
      ...base,
      status: "운항통제",
      reason: buildCompactReason(ship, matchedRows, target, effectiveTrips)
    };
  }

  // 2) 현재 시각 기준 대표 항차 계산
  let currentIndex = -1;
  matchedRows.forEach((row, idx) => {
    const m = getScheduleMinutes(row);
    if (m === null || m <= nowMinutes) currentIndex = idx;
  });
  if (currentIndex === -1) currentIndex = 0;

  const currentItem = annotated[currentIndex];

  // 3) 통제 시간이 아직 안 된 예정 통제 -> 행은 정상/비운항 유지, 비고에만 예고 표시
  if (upcomingControlled.length > 0 && !RESERVE_SHIPS.has(ship.name)) {
    const nextCtrl = upcomingControlled[0];
    const sailTime = formatSailTime(nextCtrl.row);
    const ctrlReason = nextCtrl.reason || "운항통제";
    return {
      ...base,
      status: currentItem.status === "비운항" ? "비운항" : "운항 중",
      reason: sailTime ? `통제예고 ${sailTime} - ${ctrlReason}` : `통제예고 - ${ctrlReason}`
    };
  }

  return {
    ...base,
    status: currentItem.status,
    reason: currentItem.status === "운항 중" ? "" : currentItem.reason
  };
}

function warningRank(levelText) {
  if (/경보/.test(levelText)) return 3;
  if (/주의보/.test(levelText)) return 2;
  if (/예비/.test(levelText)) return 1;
  return 0;
}

function extractExplicitReleaseNotice(text) {
  const s = String(text || "");
  const patterns = [
    /해제예고\s*[:：]?\s*([^\n·\r]+)/,
    /(\d{1,2}\s*일\s*(?:새벽|아침|오전|낮|오후|저녁|밤)?\s*\(?[0-9~시\s]+\)?)/
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m && m[1]) {
      return m[1].replace(/\s+/g, " ").trim();
    }
  }
  return "";
}

function isStaleYearBoundaryNotice(noticeText, kst) {
  const m = String(noticeText || "").match(/(?:^|\s)(\d{1,2})\s*일/);
  if (!m) return false;
  const noticeDay = Number(m[1]);
  if (kst.month === 1 && kst.day <= 3 && noticeDay >= 25) return true;
  if (kst.month === 12 && kst.day >= 28 && noticeDay <= 3) return false;
  return false;
}

function parseKmaRows(rawText, kst) {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean);

  const areaMap = new Map();
  for (const area of TARGET_AREAS) {
    areaMap.set(area, {
      area,
      level: "",
      rank: 0,
      announced_at: "",
      effective_at: "",
      release_notice: ""
    });
  }

  for (const line of lines) {
    const matchedAreas = TARGET_AREAS.filter(area => line.includes(area));
    if (!matchedAreas.length) continue;

    let level = "";
    if (/풍랑\s*경보|경보/.test(line)) level = "풍랑경보";
    else if (/풍랑\s*주의보|주의보/.test(line)) level = "풍랑주의보";
    else if (/예비특보|예비/.test(line)) level = "풍랑 예비특보";

    const rank = warningRank(level);
    if (!rank) continue;

    const releaseMatch = extractExplicitReleaseNotice(line);
    const releaseNotice = isStaleYearBoundaryNotice(releaseMatch, kst) ? "" : releaseMatch;
    const announcedMatch = line.match(/발표\s*([0-9.\-\s:]+)/)?.[1]?.trim() || "";
    const effectiveMatch = line.match(/발효\s*([0-9.\-\s:]+)/)?.[1]?.trim() || "";

    for (const area of matchedAreas) {
      const current = areaMap.get(area);
      // 상위 특보(경보 > 주의보 > 예비특보)가 있으면 하위 특보로 덮어쓰지 않음
      if (rank > current.rank) {
        areaMap.set(area, {
          area,
          level,
          rank,
          announced_at: announcedMatch || current.announced_at,
          effective_at: effectiveMatch || current.effective_at,
          release_notice: releaseNotice || ""
        });
      } else if (rank === current.rank && releaseNotice && !current.release_notice) {
        current.release_notice = releaseNotice;
      }
    }
  }

  return Array.from(areaMap.values())
    .filter(item => item.rank > 0)
    .map(({ rank, ...rest }) => rest);
}

async function fetchKompasRows(env, dateStr, forceRefresh) {
  if (!forceRefresh && shipCache.data && shipCache.date === dateStr && Date.now() - shipCache.ts < CACHE_TTL_MS) {
    return shipCache.data;
  }
  const url = env.KOMPAS_API_URL;
  if (!url) return [];
  const res = await fetch(`${url}?date=${encodeURIComponent(dateStr)}`, { cf: { cacheTtl: 0 } });
  if (!res.ok) throw new Error(`KOMPAS HTTP ${res.status}`);
  const json = await res.json();
  const rows = Array.isArray(json?.rows) ? json.rows : Array.isArray(json) ? json : [];
  shipCache = { ts: Date.now(), date: dateStr, data: rows };
  return rows;
}

async function fetchWeatherAreas(env, forceRefresh) {
  const kst = koreaNow();
  if (!forceRefresh && weatherCache.data && Date.now() - weatherCache.ts < CACHE_TTL_MS) {
    return weatherCache.data;
  }
  const url = env.KMA_WEATHER_URL;
  if (!url) return [];
  const res = await fetch(url, { cf: { cacheTtl: 0 } });
  if (!res.ok) throw new Error(`KMA HTTP ${res.status}`);
  const text = await res.text();
  const areas = parseKmaRows(text, kst);
  weatherCache = { ts: Date.now(), data: areas };
  return areas;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const forceRefresh = url.searchParams.get("refresh") === "1";

    if (url.pathname === "/api/ships") {
      const kst = koreaNow();
      const rows = await fetchKompasRows(env, kst.date, forceRefresh);
      const ships = FLEET.map(ship => buildShipStatus(ship, rows, kst.date));
      return Response.json({ updated_at: new Date().toISOString(), ships });
    }

    if (url.pathname === "/api/weather/areas") {
      const areas = await fetchWeatherAreas(env, forceRefresh);
      return Response.json({ updated_at: new Date().toISOString(), areas });
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  }
};
