export type PlayStoreIconResponse = {
  appId?: string;
  iconUrl: string | null;
};

export async function fetchPlayStoreIcon(
  playStoreId: string,
): Promise<string | null> {
  const trimmed = playStoreId.trim();
  if (!trimmed) return null;

  const params = new URLSearchParams({ appId: trimmed });
  const res = await fetch(`/api/play-store-icon?${params.toString()}`, {
    method: "GET",
  });

  if (!res.ok) return null;

  const data = (await res.json()) as PlayStoreIconResponse;
  return typeof data.iconUrl === "string" && data.iconUrl.length > 0
    ? data.iconUrl
    : null;
}
