/**
 * Public runtime configuration. Only `NEXT_PUBLIC_*` variables are readable in
 * the browser, and Next.js inlines them at build time.
 */
export const env = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Base URL of the shared Django REST API, e.g. https://api.driveoexclusive.com/api */
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, ""),
  /** When true (or when no API URL is set) requests are answered by local mocks. */
  apiMock:
    process.env.NEXT_PUBLIC_API_MOCK === "true" || !process.env.NEXT_PUBLIC_API_BASE_URL,
  /**
   * Where the content admin (/admin) reads and writes: "local" keeps demo content in this
   * browser; "api" uses the Django API above, with staff sign-in.
   */
  adminContentSource: process.env.NEXT_PUBLIC_ADMIN_CONTENT_SOURCE === "api" ? "api" : "local",
  /**
   * Browser key for Google Maps (Maps JavaScript API + Places API (New)), restricted to this
   * website's domains. Empty = no map and no address suggestions; booking works as before.
   */
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
  /** Map ID from the Google Cloud console (map style + markers). Google's demo ID works for testing. */
  googleMapsMapId: process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID",
} as const;
