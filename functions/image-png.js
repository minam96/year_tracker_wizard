import { buildSvgResponse } from "./image.js";

const RASTERIZE_ENDPOINT = "https://raster.sh/";

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const svgResponse = await buildSvgResponse(url);
  const svgText = await svgResponse.text();

  const rasterUrl = new URL(RASTERIZE_ENDPOINT);
  rasterUrl.searchParams.set("svg", svgText);

  const pngResponse = await fetch(rasterUrl.toString());

  if (!pngResponse.ok) {
    return new Response("PNG render failed", { status: 502 });
  }

  return new Response(pngResponse.body, {
    status: pngResponse.status,
    headers: {
      "content-type": "image/png",
      "cache-control": "no-store",
    },
  });
}