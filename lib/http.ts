export async function readJsonFromUpstream(res: Response) {
  const text = await res.text()
  const contentType = res.headers.get("content-type") || ""

  if (contentType.includes("application/json")) {
    return JSON.parse(text)
  }

  try {
    return JSON.parse(text)
  } catch {
    const summary = text
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 220)

    return {
      error: summary || `Upstream returned non-JSON response with status ${res.status}`,
    }
  }
}
