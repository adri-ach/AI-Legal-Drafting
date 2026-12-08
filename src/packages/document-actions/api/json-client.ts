async function parseErrorMessage(response: Response): Promise<string> {
  const contentType = response.headers.get('content-type');
  try {
    if (contentType?.includes('application/json')) {
      const body = (await response.json()) as { message?: string; error?: string };
      return body.message ?? body.error ?? response.statusText;
    }
    const text = await response.text();
    if (text) return text;
  } catch {
    // fall through to default
  }
  return `${response.status} ${response.statusText}`;
}

/** Minimal GET-oriented JSON client for the standalone signing/quota services. */
export function createJsonClient(baseUrl: string) {
  return {
    async fetch<T>(path: string, init?: RequestInit): Promise<T> {
      const response = await fetch(`${baseUrl}${path}`, {
        credentials: 'include',
        ...init,
      });

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response));
      }

      return response.json() as Promise<T>;
    },
  };
}
