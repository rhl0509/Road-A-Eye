// 알림 데이터 공유 모듈
// - 헤더(종 아이콘 배지)와 알림 이력 페이지가 같은 데이터를 보도록 localStorage에 저장
// - 역할(role)에 따라 보이는 알림이 다름:
//   · 관리자(admin) → 도로 위 위험 감지 + CCTV·시스템 알림
//   · 일반 사용자(user) → 새 공지 등록, 개인정보·환경설정 변경 알림
// - 백엔드 알림 API 연동 전까지 임시 더미 데이터(SEED) 사용
//   → 추후 백엔드 API가 생기면 이 모듈만 교체하면 됨

import { loadNotificationPrefs } from "./settings";

export interface AppNotification {
  id: number;
  type: "danger" | "info";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

// 관리자용 시드 — 도로 안전 관제 알림
const SEED_ADMIN: AppNotification[] = [
  { id: 1,  type: "danger", title: "낙하물 감지",            body: "서해안선 김제분기점2 구간에서 도로 위 낙하물이 감지되었습니다.", time: "2026-05-23 14:32", read: false },
  { id: 2,  type: "danger", title: "역주행 차량 감지",        body: "영동선 강릉 방향에서 역주행 차량이 감지되었습니다.",            time: "2026-05-23 13:05", read: false },
  { id: 3,  type: "danger", title: "과속 차량 다수 감지",      body: "경부선 천안IC 부근에서 과속 차량이 다수 감지되었습니다.",        time: "2026-05-23 11:48", read: false },
  { id: 4,  type: "info",   title: "CCTV 연결 복구",          body: "서해안선 부안지사 CCTV 연결이 정상 복구되었습니다.",            time: "2026-05-23 10:20", read: false },
  { id: 5,  type: "danger", title: "사고 의심 상황 감지",      body: "중부선 하행선에서 사고로 의심되는 정지 차량이 감지되었습니다.",   time: "2026-05-22 22:14", read: true },
  { id: 6,  type: "info",   title: "정체 구간 발생",          body: "경부선 수원~기흥 구간에 정체가 발생했습니다.",                  time: "2026-05-22 18:40", read: true },
  { id: 7,  type: "danger", title: "보행자 감지",             body: "고속도로 본선에서 보행자가 감지되었습니다.",                    time: "2026-05-22 16:02", read: true },
  { id: 8,  type: "info",   title: "AI 모델 점검 완료",        body: "차량 인식 AI 모델 정기 점검이 완료되었습니다.",                 time: "2026-05-22 09:00", read: true },
  { id: 9,  type: "danger", title: "위험물 적재 차량 감지",    body: "위험물 표지 차량이 감지되어 관제 센터에 통보되었습니다.",       time: "2026-05-21 20:33", read: true },
  { id: 10, type: "info",   title: "CCTV 일시 끊김",          body: "영동선 일부 CCTV 연결이 일시적으로 끊겼습니다.",                time: "2026-05-21 15:11", read: true },
  { id: 11, type: "info",   title: "야간 감지 정상 동작",      body: "야간 시간대 차량 인식이 정상 범위로 동작 중입니다.",            time: "2026-05-21 03:25", read: true },
  { id: 12, type: "info",   title: "시스템 정기 점검 안내",    body: "2026-05-25 새벽 시스템 정기 점검이 예정되어 있습니다.",         time: "2026-05-20 17:00", read: true },
  { id: 13, type: "info",   title: "신규 CCTV 연동 완료",      body: "고속도로 CCTV 5개소가 신규 연동되었습니다.",                    time: "2026-05-20 11:30", read: true },
  { id: 14, type: "info",   title: "감지 통계 리포트 생성",       body: "전일 감지 통계 리포트가 생성되었습니다.",                                     time: "2026-05-20 08:00", read: true },
  { id: 15, type: "danger", title: "연속 과속 구간 경보",          body: "서해안선 군산IC~목포 구간에서 과속 차량이 30분 내 5회 이상 감지되었습니다.",  time: "2026-05-19 21:47", read: true },
  { id: 16, type: "danger", title: "터널 내 정지 차량 감지",       body: "경부선 양재IC 인근 터널 내에서 정지 차량이 감지되었습니다.",                   time: "2026-05-19 18:30", read: true },
  { id: 17, type: "info",   title: "야간 안개 감지 알림",          body: "영동선 강릉 방향 일부 구간에 짙은 안개가 감지되었습니다. 시인성 저하 주의.",  time: "2026-05-19 04:12", read: true },
  { id: 18, type: "danger", title: "적재물 낙하 위험 감지",        body: "중부내륙선 북상 방향에서 적재물 낙하가 우려되는 차량이 감지되었습니다.",      time: "2026-05-18 16:55", read: true },
  { id: 19, type: "info",   title: "CCTV 화질 저하 감지",         body: "남해선 순천 부근 CCTV 2기에서 화질 저하가 감지되었습니다. 점검이 필요합니다.", time: "2026-05-18 13:20", read: true },
  { id: 20, type: "danger", title: "2차 사고 위험 — 갓길 정차",   body: "경부선 상행 기흥IC 인근 갓길에서 비상등 없는 정차 차량이 감지되었습니다.",   time: "2026-05-18 09:03", read: true },
  { id: 21, type: "info",   title: "모델 자동 재학습 완료",        body: "야간 저조도 환경 데이터를 반영한 AI 모델 재학습이 완료되었습니다.",           time: "2026-05-17 23:00", read: true },
  { id: 22, type: "danger", title: "오토바이 고속도로 진입 감지",  body: "서해안선 서평택IC 부근에서 이륜차의 고속도로 진입이 감지되었습니다.",         time: "2026-05-17 14:38", read: true },
];

// 일반 사용자용 시드 — 공지 등록·계정/설정 변경 알림
const SEED_USER: AppNotification[] = [
  { id: 1, type: "info", title: "[새 공지] Road A Eye 시스템 점검 안내",       body: "2026-05-25 새벽 시스템 점검이 예정되어 있습니다. 자세한 내용은 공지사항에서 확인해 주세요.", time: "2026-05-23 09:00", read: false },
  { id: 2, type: "info", title: "[새 공지] CCTV 차량 인식 모델 v2.0 업데이트", body: "차량 인식 모델이 v2.0으로 업데이트되었습니다. 자세한 내용은 공지사항에서 확인해 주세요.",      time: "2026-05-22 18:00", read: false },
  { id: 3, type: "info", title: "환경설정이 변경되었습니다",                   body: "알림 수신 설정이 업데이트되었습니다.",                                                          time: "2026-05-22 14:32", read: false },
  { id: 4, type: "info", title: "[새 공지] AI 챗봇 서비스 정식 오픈",          body: "AI 챗봇 서비스가 정식 오픈했습니다. 자세한 내용은 공지사항에서 확인해 주세요.",                time: "2026-05-21 10:15", read: true },
  { id: 5, type: "info", title: "개인정보가 변경되었습니다",                   body: "이메일·연락처 등 개인정보가 변경되었습니다. 본인이 변경한 것이 아니라면 문의해 주세요.",       time: "2026-05-20 16:45", read: true },
  { id: 6, type: "info", title: "비밀번호가 변경되었습니다",                   body: "계정 비밀번호가 변경되었습니다.",                                                              time: "2026-05-19 11:20", read: true },
];

type Role = "admin" | "user";

function getCurrentRole(): Role {
  if (typeof window === "undefined") return "user";
  try {
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    return u.role === "admin" ? "admin" : "user";
  } catch {
    return "user";
  }
}

function storageKey(role: Role): string {
  return `notifications:${role}`;
}

// 알림 목록 로드 — 현재 로그인 역할에 맞는 데이터. localStorage가 비어 있으면 시드로 초기화
export function loadNotifications(): AppNotification[] {
  if (typeof window === "undefined") return [];
  const role = getCurrentRole();
  const key = storageKey(role);
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw) as AppNotification[];
  } catch {
    /* 파싱 실패 시 시드로 폴백 */
  }
  const seed = role === "admin" ? SEED_ADMIN : SEED_USER;
  try {
    localStorage.setItem(key, JSON.stringify(seed));
  } catch {
    /* 저장 실패는 무시 */
  }
  return seed;
}

// 알림 목록 저장 + 변경 이벤트 발생 (현재 역할의 키에 저장)
export function saveNotifications(list: AppNotification[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(storageKey(getCurrentRole()), JSON.stringify(list));
  } catch {
    /* 저장 실패는 무시 */
  }
  window.dispatchEvent(new Event("notifications-changed"));
}

// 읽지 않은 알림 개수 — 환경설정(알림 받기/유형별 수신) 반영
export function getUnreadCount(): number {
  const prefs = loadNotificationPrefs();
  if (!prefs.enabled) return 0;
  return loadNotifications().filter((n) => {
    if (n.read) return false;
    return n.type === "danger" ? prefs.danger : prefs.info;
  }).length;
}
