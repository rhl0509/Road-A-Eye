import DOMPurify from "dompurify";

/**
 * 게시판 본문(quill 리치 HTML)을 dangerouslySetInnerHTML 에 넣기 전에 통과시킨다.
 *
 * 왜 필요한가: 백엔드는 content 를 검증 없이 그대로 저장한다. quill 이 만든 HTML 이라고
 * 신뢰할 수 없다 — API 를 직접 호출하면 임의 HTML 을 넣을 수 있다. 토큰이 httpOnly 쿠키가
 * 아니라 localStorage 에 있어(components/LoginForm.tsx) XSS 가 곧 계정 탈취이고,
 * 관리자가 그 글을 열람하면 관리자 토큰이 넘어간다.
 *
 * 기본 설정을 쓴다. DOMPurify 기본값은 script·이벤트 핸들러(onerror 등)·javascript: URL 을
 * 제거하고 p/strong/em/ul/ol/li/a/img/blockquote/pre 같은 표시용 태그와 class 속성은 남기므로
 * quill 출력(ql-* 클래스 포함)은 그대로 렌더된다.
 *
 * 주의: 이건 렌더 측 방어다. 신뢰 경계는 서버이므로 저장 시점 sanitize 가 따로 필요하다.
 * 지금은 이미 DB 에 저장된 페이로드까지 막으려고 렌더 측을 먼저 막았다.
 *
 * 클라이언트 전용: DOMPurify 는 DOM 이 필요하다. 호출하는 페이지들은 "use client" 이고
 * 본문을 useEffect 로 받아오므로 SSR 중에는 이 함수에 도달하지 않는다(로딩 분기에서 반환).
 */
export function sanitizeRichText(html: string): string {
  return DOMPurify.sanitize(html);
}
