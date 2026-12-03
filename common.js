// 공통 설정/유틸 (content, background, options, popup 공유)
var SW = (function () {
  const DEFAULT_ALLOW = ["naver.com","coupang.com","gmarket.co.kr","auction.co.kr","11st.co.kr","ssg.com","lotteon.com","kurly.com","musinsa.com","oliveyoung.co.kr","interpark.com","tmon.co.kr","wemakeprice.com","aliexpress.com","amazon.com","kakao.com","toss.im","kakaopay.com","payco.com","inicis.com","tosspayments.com","nicepay.co.kr","kcp.co.kr","danawa.com","yes24.com","kyobobook.co.kr","aladin.co.kr","google.com","apple.com","microsoft.com","sm-teacher.vercel.app","ryankoon.vercel.app","sen.hs.kr","sen.go.kr"];
  const PREV_DEFAULT_ALLOW = ["naver.com","coupang.com","gmarket.co.kr","auction.co.kr","11st.co.kr","ssg.com","lotteon.com","kurly.com","musinsa.com","oliveyoung.co.kr","interpark.com","tmon.co.kr","wemakeprice.com","aliexpress.com","amazon.com","kakao.com","toss.im","kakaopay.com","payco.com","inicis.com","tosspayments.com","nicepay.co.kr","kcp.co.kr","danawa.com","yes24.com","kyobobook.co.kr","aladin.co.kr","google.com","apple.com","microsoft.com"];

  const DEFAULT_KEYWORDS = ["리딩방","무료 리딩","종목 추천","종목추천","코인 리딩","주식 리딩","vip방","vip 방","원금 보장","원금보장","수익 보장","수익보장","수익률","일 수익","일당","월 천","월천","고수익","재택알바","재택 알바","재택근무","부업","리뷰 알바","리뷰알바","좋아요 알바","클릭 알바","미션 수행","미션수행","카카오톡 오픈채팅","오픈채팅","오픈 채팅","텔레그램","telegram","라인 문의","line id","카톡 상담","카톡상담","투자 권유","무료 체험 후 입금","당첨","긴급","오늘만","선착순","마감 임박","소액으로 시작","누구나 가능","하루 10분","1시간","처음","강의","매출","수익","자동수익","순수익","컴맹","재고","리스크","수강","수강생","단기간","시니어","초보자","오직 한번","무재고","guaranteed profit","double your","crypto signal","investment opportunity","passive income","미수령","환급금","대출 승인","저금리 대출","무직자 대출","검찰","금융감독원 사칭","본인 인증을 위해","계정이 정지","비밀번호 확인","보안 승급"];
  const DEFAULTS = { enabled: true, threshold: 10, model: "gemini-3.5-flash-lite", cacheMinutes: 30, allowlist: DEFAULT_ALLOW, apiKey: "", imageScan: true, keywords: DEFAULT_KEYWORDS };
  async function getSettings() {
    const s = await chrome.storage.local.get(Object.keys(DEFAULTS));
    return Object.assign({}, DEFAULTS, s);
  }
  // 호스트가 d 와 같거나 ".d" 로 끝날 때만 허용 (naver.com.evil.xyz 는 불일치)
  function isAllowed(hostname, list) {
    const h = String(hostname || "").toLowerCase().replace(/\.$/, "");
    return (list || []).some(function (d) {
      d = String(d).trim().toLowerCase();
      return d && (h === d || h.endsWith("." + d));
    });
  }
  function normalizeDomain(v) {
    v = String(v || "").trim().toLowerCase();
    try { if (/^https?:\/\//.test(v)) v = new URL(v).hostname; } catch (e) {}
    v = v.replace(/^\*\./, "").replace(/^www\./, "").replace(/\/.*$/, "").replace(/\.$/, "");
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v) ? v : "";
  }
  function normalizeKeyword(v) {
    return String(v || "").replace(/\s+/g, " ").trim();
  }
  async function mergeNewAllowDefaults() {
    const data = await chrome.storage.local.get(["allowlist", "allowlistSeeded"]);
    const seeded = Array.isArray(data.allowlistSeeded) ? data.allowlistSeeded : PREV_DEFAULT_ALLOW;
    const user = Array.isArray(data.allowlist) ? data.allowlist.slice() : DEFAULT_ALLOW.slice();
    const seededSet = {};
    seeded.forEach(function (d) { seededSet[String(d).toLowerCase()] = 1; });
    const userSet = {};
    user.forEach(function (d) { userSet[String(d).toLowerCase()] = 1; });
    DEFAULT_ALLOW.forEach(function (d) {
      const k = String(d).toLowerCase();
      if (!seededSet[k] && !userSet[k]) { user.push(d); userSet[k] = 1; }
    });
    await chrome.storage.local.set({ allowlist: user, allowlistSeeded: DEFAULT_ALLOW.slice() });
    return user;
  }
  return { DEFAULTS, DEFAULT_ALLOW, PREV_DEFAULT_ALLOW, DEFAULT_KEYWORDS, getSettings, isAllowed, normalizeDomain, normalizeKeyword, mergeNewAllowDefaults };
})();
if (typeof self !== "undefined") self.SW = SW;
