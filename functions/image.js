const TARGET_YEAR = 2026;
const TOTAL_DAYS = 365;
const VIEWBOX_WIDTH = 1179;
const VIEWBOX_HEIGHT = 2556;
const SEOUL_TIME_ZONE = "Asia/Seoul";

function getSeoulDateParts() {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: SEOUL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    year: Number(lookup.year),
    month: Number(lookup.month),
    day: Number(lookup.day),
  };
}

function buildSvg({ backgroundUrl, wizardUrl, width, height, fitMode }) {
  const { year, month, day } = getSeoulDateParts();
  const startOfYear = new Date(Date.UTC(TARGET_YEAR, 0, 1));
  const endOfYear = new Date(Date.UTC(TARGET_YEAR, 11, 31, 23, 59, 59, 999));
  const startOfToday = new Date(Date.UTC(year, month - 1, day));

  let dayOfYear;
  if (year < TARGET_YEAR) {
    dayOfYear = 1;
  } else if (year > TARGET_YEAR || startOfToday > endOfYear) {
    dayOfYear = TOTAL_DAYS;
  } else {
    const daysSinceStart = Math.floor((startOfToday - startOfYear) / (24 * 60 * 60 * 1000));
    dayOfYear = daysSinceStart + 1;
  }

  const dayIndex = dayOfYear - 1;
  const progress = Math.min(Math.max(dayIndex / (TOTAL_DAYS - 1), 0), 1);
  const daysLeft = TOTAL_DAYS - dayOfYear;
  const percentStr = ((dayOfYear / TOTAL_DAYS) * 100).toFixed(1);

  const startX = 104;
  const startY = 2240;
  const peakX = 583;
  const peakY = 934;
  const hikerX = startX + (peakX - startX) * progress;
  const hikerY = startY + (peakY - startY) * progress;

  const preserveAspectRatio = fitMode === "cover" ? "xMidYMid slice" : "xMidYMid meet";

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity="0.5"/>
        </filter>
        <filter id="textShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity="0.8"/>
        </filter>
      </defs>
      <rect width="100%" height="100%" fill="#ffffff" />
      <image href="${backgroundUrl}" x="0" y="0" width="${VIEWBOX_WIDTH}" height="${VIEWBOX_HEIGHT}" preserveAspectRatio="${preserveAspectRatio}" />
      <text x="589" y="350" text-anchor="middle"
            font-family="-apple-system, sans-serif"
            fill="#405069"
            font-size="96"
            font-weight="750"
            letter-spacing="4"
            filter="url(#textShadow)">
        2026 JOURNEY
      </text>
      <line x1="${startX}" y1="${startY}" x2="${peakX}" y2="${peakY}" stroke="#FFFFFF" stroke-width="10" stroke-dasharray="10 10" opacity="0.4" />
      <line x1="${startX}" y1="${startY}" x2="${hikerX}" y2="${hikerY}" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round" />
      <g transform="translate(${peakX}, ${peakY})">
        <line x1="0" y1="0" x2="0" y2="-80" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" filter="url(#shadow)" />
        <path d="M2,-80 L60,-55 L2,-30 Z" fill="#FF5252" stroke="none" filter="url(#shadow)" />
      </g>
      <g transform="translate(589, 1400)">
        <text x="0" y="0" text-anchor="middle"
              font-family="-apple-system, sans-serif"
              font-size="90"
              font-weight="800"
              fill="#ffffff"
              stroke="#000000"
              stroke-width="0"
              filter="url(#textShadow)">
          ${daysLeft}
          <tspan font-size="40" font-weight="400">days left</tspan>
        </text>
        <text x="0" y="70" text-anchor="middle"
              font-family="-apple-system, sans-serif"
              font-size="40"
              font-weight="500"
              fill="#FF9A9E"
              letter-spacing="2"
              filter="url(#textShadow)">
          ${percentStr}% PASSED
        </text>
      </g>
      <g transform="translate(${hikerX}, ${hikerY})">
        <image href="${wizardUrl}" x="-225" y="-175" width="500" height="500" filter="url(#shadow)" />
        <g transform="translate(0, -90)">
          <rect x="-84" y="-46" width="268" height="88" rx="30" fill="#FFFFFF" filter="url(#shadow)" />
          <rect x="-78" y="-40" width="256" height="76" rx="26" fill="#457AD5" />
          <text x="50" y="20"
                text-anchor="middle"
                font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Rounded', system-ui"
                font-size="46"
                font-weight="900"
                fill="#FFFFFF">
            Day ${dayOfYear}
          </text>
        </g>
      </g>
    </svg>
  `;
}

export async function onRequest({ request }) {
  const url = new URL(request.url);
  return buildSvgResponse(url);
}

export async function buildSvgResponse(url) {
  const width = Number(url.searchParams.get("width")) || VIEWBOX_WIDTH;
  const height = Number(url.searchParams.get("height")) || VIEWBOX_HEIGHT;
  const fit = url.searchParams.get("fit");
  const fitMode = fit === "cover" ? "cover" : "contain";

  const backgroundAssetUrl = `${url.origin}/background_mountain.png`;
  const wizardAssetUrl = `${url.origin}/wizard.png`;
  const [backgroundUrl, wizardUrl] = await Promise.all([
    fetchDataUri(backgroundAssetUrl),
    fetchDataUri(wizardAssetUrl),
  ]);

  const svg = buildSvg({
    backgroundUrl: backgroundUrl ?? backgroundAssetUrl,
    wizardUrl: wizardUrl ?? wizardAssetUrl,
    width,
    height,
    fitMode,
  });

  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

async function fetchDataUri(assetUrl) {
  try {
    const response = await fetch(assetUrl);
    if (!response.ok) {
      return null;
    }
    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const buffer = await response.arrayBuffer();
    const base64 = arrayBufferToBase64(buffer);
    return `data:${contentType};base64,${base64}`;
  } catch (error) {
    return null;
  }
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}