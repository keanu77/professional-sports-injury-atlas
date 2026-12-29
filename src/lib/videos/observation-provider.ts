export type ObservationProvider = "youtube" | "mlb";

const MLB_SOURCES = {
  "zack-kelly-leaves-with-injury": {
    canonicalUrl:
      "https://www.mlb.com/redsox/video/zack-kelly-leaves-with-injury",
  },
} as const;

export function observationProviderFor(
  provider: ObservationProvider | undefined,
): ObservationProvider {
  return provider ?? "youtube";
}

/** Approved MLB entries link directly to MLB.com and do not load an in-site embed. */
export function observationEmbedFor(
  _provider: ObservationProvider | undefined,
  _videoId: string,
): { provider: "mlb"; src: string } | null {
  return null;
}

export function observationCanonicalUrlFor(
  provider: ObservationProvider | undefined,
  videoId: string,
): string | null {
  if (provider !== "mlb" || !Object.hasOwn(MLB_SOURCES, videoId)) return null;
  return MLB_SOURCES[videoId as keyof typeof MLB_SOURCES].canonicalUrl;
}

/** Only governed external-link-only MLB entries are exempt from in-site playback. */
export function requiresObservationInSitePlayback(
  provider: ObservationProvider | undefined,
  videoId?: string,
): boolean {
  const resolved = observationProviderFor(provider);
  if (resolved === "youtube") return true;
  if (!videoId || observationCanonicalUrlFor(resolved, videoId) === null)
    return true;
  return observationEmbedFor(resolved, videoId) !== null;
}
