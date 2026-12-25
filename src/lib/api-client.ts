function resolveGraphqlUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_GRAPHQL_URL?.trim().replace(/\/+$/, '');
  if (explicit) return explicit;

  const legacy = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
  if (legacy) {
    return legacy.replace(/\/api\/v1$/, '') + '/graphql';
  }

  return 'http://localhost:5000/graphql';
}

export const GRAPHQL_URL = resolveGraphqlUrl();

export class ApiError extends Error {
  status: number;
  errors?: unknown;

  constructor(message: string, status: number, errors?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

type TokenGetter = () => Promise<string | null>;

let tokenGetter: TokenGetter | null = null;

export function setAuthTokenGetter(getter: TokenGetter | null) {
  tokenGetter = getter;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function graphqlRequest<T>(
  query: string,
  variables: Record<string, unknown> = {}
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (tokenGetter) {
    const token = await tokenGetter();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ query, variables }),
  });

  const json = await response.json().catch(() => null);

  if (!response.ok || (json && Array.isArray(json.errors) && json.errors.length > 0)) {
    const firstErr = json?.errors?.[0];
    throw new ApiError(
      firstErr?.message || json?.message || `GraphQL request failed (${response.status})`,
      response.status || 400,
      json?.errors
    );
  }

  const dataObj = json?.data || {};
  const firstKey = Object.keys(dataObj)[0];
  const result = firstKey ? dataObj[firstKey] : null;

  return {
    success: true,
    message: 'OK',
    data: result as T,
  };
}
