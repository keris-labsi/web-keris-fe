import { NextResponse, type NextRequest } from "next/server";
import {
  getPlayStoreAppIcon,
  normalizePlayStoreId,
} from "@/shared/services/play-store-icon.server";

export async function GET(request: NextRequest) {
  const rawAppId = request.nextUrl.searchParams.get("appId");
  const appId = normalizePlayStoreId(rawAppId);

  if (!appId) {
    return NextResponse.json(
      { error: "Parameter appId tidak valid", iconUrl: null },
      {
        status: 400,
        headers: {
          "Cache-Control": "public, max-age=3600",
        },
      },
    );
  }

  const iconUrl = await getPlayStoreAppIcon(appId);

  return NextResponse.json(
    { appId, iconUrl },
    {
      status: 200,
      headers: {
        "Cache-Control": iconUrl
          ? "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800"
          : "public, max-age=300, s-maxage=300",
      },
    },
  );
}
