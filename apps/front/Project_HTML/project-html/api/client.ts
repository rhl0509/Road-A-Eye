const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// 로그인 토큰 만료 처리: 안내 후 로그인 페이지로 이동 (중복 실행 방지)
let sessionExpiredHandled = false;
export function handleSessionExpired() {
  if (sessionExpiredHandled || typeof window === "undefined") return;
  sessionExpiredHandled = true;
  localStorage.removeItem("access_token");
  localStorage.removeItem("user");
  alert("로그인이 만료되었습니다. 다시 로그인해 주세요.");
  window.location.href = "/login";
}

/** 저장된 액세스 토큰. 서버 렌더 중이거나 로그인 전이면 null. */
export function getAccessToken(): string | null {
  return typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
}

/**
 * 저장된 액세스 토큰을 Authorization 헤더 객체로 만든다. 토큰이 없으면 빈 객체.
 *
 * apiCall 을 쓸 수 없는 생 fetch 용이다. apiCall 은 options 를 headers 뒤에 spread 하므로
 * options.headers 를 넘기면 Authorization 이 통째로 덮여 사라진다 — Content-Type 이 필요한
 * POST 는 그래서 apiCall 로 못 옮기고, 이 헬퍼로 헤더를 직접 합쳐야 한다.
 *
 * WebSocket 은 브라우저 API 가 커스텀 헤더를 못 붙이므로 이걸 쓸 수 없다.
 * getAccessToken() 으로 토큰을 받아 쿼리 파라미터(?token=)로 넘길 것.
 */
export function authHeaders(): Record<string, string> {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiCall(path: any, options: any = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  // 🔥 [핵심 추가] 만약 주소가 /api/auth 처럼 Next.js 내부 API를 가리킨다면 BASE_URL을 붙이지 않습니다.
  const isNextAuth = path.startsWith('/api/');
  const fullUrl = isNextAuth ? path : `${BASE_URL}${path}`;

  const res = await fetch(fullUrl, {
    headers: {
      "Content-Type": "application/json",
      // NextAuth 요청이 아닐 때만 Flask 토큰을 동봉합니다.
      ...(!isNextAuth && token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json();
    const detail = err.detail;
    const message = typeof detail === "string" ? detail : (detail?.message || "요청 실패");
    // 토큰 만료 → 로그인 페이지로 안내 후 이동
    if (typeof message === "string" && message.includes("토큰")) {
      handleSessionExpired();
      return new Promise(() => {}); // 로그인 페이지로 이동하므로 이후 처리 중단
    }
    throw Object.assign(new Error(message), { status: res.status, detail });
  }

  return res.json();
}