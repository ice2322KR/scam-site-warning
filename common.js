// 공통 설정/유틸 (content, background, options, popup 공유)
var SW = (function () {
  const DEFAULT_ALLOW = ["naver.com","coupang.com","gmarket.co.kr","auction.co.kr","11st.co.kr","ssg.com","lotteon.com","kurly.com","musinsa.com","oliveyoung.co.kr","interpark.com","tmon.co.kr","wemakeprice.com","aliexpress.com","amazon.com","kakao.com","toss.im","kakaopay.com","payco.com","inicis.com","tosspayments.com","nicepay.co.kr","kcp.co.kr","danawa.com","yes24.com","kyobobook.co.kr","aladin.co.kr","google.com","apple.com","microsoft.com"];
  const DEFAULTS = { enabled: true, threshold: 10, model: "gemini-3.5-flash-lite", cacheMinutes: 30, allowlist: DEFAULT_ALLOW, apiKey: "", imageScan: true };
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
  return { DEFAULTS, DEFAULT_ALLOW, getSettings, isAllowed, normalizeDomain };
})();
if (typeof self !== "undefined") self.SW = SW;
