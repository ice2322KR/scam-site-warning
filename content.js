(function () {
  if (window.top !== window) return;
  const PAY = ["결제","카드번호","카드 번호","입금","계좌이체","무통장","주문","결제하기","구매하기","checkout","payment","pay now","credit card","card number","cvc","cvv","유효기간","송금","가상계좌","선입금","예약금","보증금","수수료"];
  const FIELD_RE = /(card|cc-?num|cardnumber|cvc|cvv|카드|결제|입금|계좌)/i;

  function matchKeyword(hay, hayNoSpace, w) {
    w = String(w || "").toLowerCase().trim();
    if (!w) return false;
    if (hay.indexOf(w) !== -1) return true;
    const wn = w.replace(/\s+/g, "");
    return wn.length > 0 && hayNoSpace.indexOf(wn) !== -1;
  }
  function findHits(all, words) {
    const hay = String(all).toLowerCase();
    const hayN = hay.replace(/\s+/g, "");
    return (words || []).filter(function (w) { return matchKeyword(hay, hayN, w); });
  }
  function collectHiddenText() {
    const parts = [], skip = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|IFRAME|svg)$/i;
    function take(el) {
      if (!el || skip.test(el.tagName)) return;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (t.length >= 2) parts.push(t);
    }
    document.querySelectorAll("[hidden], [aria-hidden='true'], details:not([open])").forEach(function (el) {
      if (el.closest("script,style,noscript,template")) return;
      take(el);
    });
    // display:none / visibility:hidden 루트만 (부모가 이미 숨김이면 생략)
    const all = document.body ? document.body.querySelectorAll("*") : [];
    for (let i = 0; i < all.length && parts.length < 80; i++) {
      const el = all[i];
      if (skip.test(el.tagName) || el.closest("script,style,noscript,template")) continue;
      const cs = getComputedStyle(el);
      if (cs.display !== "none" && cs.visibility !== "hidden") continue;
      const p = el.parentElement;
      if (p) {
        const ps = getComputedStyle(p);
        if (p.hasAttribute("hidden") || ps.display === "none" || ps.visibility === "hidden") continue;
      }
      take(el);
    }
    // [더보기] 버튼과 연결된 숨김/옆 내용
    document.querySelectorAll("a,button,span,div,summary,[role='button']").forEach(function (el) {
      const lab = (el.innerText || el.textContent || "").replace(/\s+/g, "");
      if (!/더보기|더알아보기|펼치기|showmore/i.test(lab)) return;
      const id = el.getAttribute("aria-controls") || ((el.getAttribute("href") || "").charAt(0) === "#" ? (el.getAttribute("href") || "").slice(1) : "");
      if (id) take(document.getElementById(id));
      take(el.nextElementSibling);
    });
    return parts.join(" ").slice(0, 4000);
  }
  function localDetect(extra, keywords) {
    const text = (document.body ? document.body.innerText : "").toLowerCase().slice(0, 30000);
    const title = (document.title || "").toLowerCase();
    const all = text + " " + title + " " + String(extra || "").toLowerCase();
    const pay = findHits(all, PAY);
    const scam = findHits(all, keywords || []);
    let cardField = false, pwField = false;
    document.querySelectorAll("input,select").forEach(function (el) {
      const s = [el.name, el.id, el.autocomplete, el.placeholder, el.getAttribute("aria-label")].join(" ");
      if (/^cc-/.test(el.autocomplete || "") || FIELD_RE.test(s)) cardField = true;
      if (el.type === "password") pwField = true;
    });
    const url = location.href.toLowerCase();
    if (/(checkout|payment|order|cart|결제)/.test(url)) pay.push("url");
    const hasLink = !!document.querySelector('a[href*="open.kakao.com"],a[href*="t.me/"],a[href*="line.me"],a[href*="telegram"]');
    if (hasLink) scam.push("메신저 유도 링크");
    const triggered = cardField || pay.length >= 2 || scam.length >= 2 || (scam.length >= 1 && (pay.length >= 1 || pwField));
    return { triggered: triggered, hits: pay.concat(scam).slice(0, 10), cardField: cardField };
  }

  function collectLargeImages() {
    const seen = {}, list = [];
    function add(src, w, h, top) {
      if (!src || src.indexOf("blob:") === 0 || src.indexOf("javascript:") === 0) return;
      if (w < 200 || h < 100) return;
      if (seen[src]) return;
      seen[src] = 1;
      list.push({ src: src, area: w * h, top: top, visible: top < innerHeight && top + h > 0 });
    }
    document.querySelectorAll("img").forEach(function (img) {
      const r = img.getBoundingClientRect();
      add(img.currentSrc || img.src || "", r.width, r.height, r.top);
    });
    document.querySelectorAll("div,section,a,header,main,figure").forEach(function (el) {
      if (list.length > 30) return;
      const r = el.getBoundingClientRect();
      if (r.width < 200 || r.height < 100) return;
      const bg = getComputedStyle(el).backgroundImage || "";
      const m = bg.match(/url\(["']?(https?:[^"')]+)["']?\)/i);
      if (m) add(m[1], r.width, r.height, r.top);
    });
    list.sort(function (a, b) { return (b.visible - a.visible) || (b.area - a.area); });
    return list.slice(0, 5).map(function (x) { return x.src; });
  }
  function textLen() {
    return ((document.body && document.body.innerText) || "").replace(/\s+/g, "").length;
  }
  function isImageCandidate(imgs) {
    const n = textLen(), c = imgs.length;
    return (c >= 1 && n < 800) || (c >= 2 && n < 1500);
  }


  const CAPTION_SEL = ".ytp-caption-segment,.ytp-caption-window-container,.caption-window,.ytp-captions-text,.vjs-text-track-cue,.vjs-text-track-display,.shaka-text-container,.jw-text-track-cue,[class*='caption-segment']";
  let captionBuf = "", capTimer = null;

  function appendCaption(s) {
    s = String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!s || captionBuf.indexOf(s) !== -1) return;
    captionBuf = (captionBuf + " " + s).trim().slice(0, 4000);
  }
  function harvestCaptionDom() {
    document.querySelectorAll(CAPTION_SEL).forEach(function (el) { appendCaption(el.innerText || el.textContent || ""); });
  }
  function startCaptionObserver() {
    harvestCaptionDom();
    const mo = new MutationObserver(function () {
      if (capTimer) clearTimeout(capTimer);
      capTimer = setTimeout(harvestCaptionDom, 250);
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }
  function parseSubtitles(raw) {
    return String(raw || "").replace(/\r/g, "").split("\n").filter(function (line) {
      line = line.trim();
      if (!line) return false;
      if (/^(WEBVTT|NOTE\b|STYLE\b|KIND\b|REGION\b)/.test(line)) return false;
      if (/^\d+$/.test(line)) return false;
      if (line.indexOf("-->") !== -1 || /^\d{2}:\d{2}/.test(line)) return false;
      return true;
    }).join(" ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  function cueTextFromVideos() {
    const parts = [];
    document.querySelectorAll("video").forEach(function (video) {
      const tracks = video.textTracks;
      if (!tracks) return;
      for (let i = 0; i < tracks.length; i++) {
        const tr = tracks[i];
        if (tr.mode === "disabled") tr.mode = "hidden";
        try {
          const cues = tr.cues;
          if (!cues) continue;
          for (let j = 0; j < cues.length; j++) parts.push(String(cues[j].text || "").replace(/<[^>]+>/g, " "));
        } catch (e) {}
      }
    });
    return parts.join(" ");
  }
  function trackUrls() {
    const urls = [], seen = {};
    document.querySelectorAll("track[src]").forEach(function (el) {
      try {
        const u = new URL(el.src, location.href).href;
        if (seen[u]) return;
        seen[u] = 1;
        urls.push(u);
      } catch (e) {}
    });
    return urls;
  }
  async function fetchTrackText(url) {
    try {
      const r = await fetch(url, { credentials: "omit" });
      if (r.ok) return await r.text();
    } catch (e) {}
    try {
      const r = await chrome.runtime.sendMessage({ type: "fetchText", url: url });
      if (r && r.text) return r.text;
    } catch (e) {}
    return "";
  }
  async function gatherCaptions() {
    let t = cueTextFromVideos();
    const urls = trackUrls();
    for (let i = 0; i < urls.length; i++) {
      const raw = await fetchTrackText(urls[i]);
      if (raw) t += " " + parseSubtitles(raw);
    }
    harvestCaptionDom();
    t += " " + captionBuf;
    return maskPII(String(t).replace(/\s+/g, " ").trim()).slice(0, 4000);
  }

  function maskPII(t) {
    return t
      .replace(/\b\d{6}[-\s]?[1-8]\d{6}\b/g, "[주민번호]")
      .replace(/\b(?:\d[ -]?){13,19}\b/g, "[카드/계좌번호]")
      .replace(/\b0\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4}\b/g, "[전화번호]")
      .replace(/\+?\d{2}[-\s]?1\d[-.\s]?\d{3,4}[-.\s]?\d{4}\b/g, "[전화번호]")
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[이메일]")
      .replace(/\b\d{2,6}-\d{2,6}-\d{2,8}(?:-\d{1,4})?\b/g, "[계좌번호]");
  }
  function extractText() {
    if (!document.body) return "";
    const c = document.body.cloneNode(true);
    c.querySelectorAll("input,textarea,select,script,style,noscript,svg,iframe").forEach(function (e) { e.remove(); });
    return maskPII((c.textContent || "").replace(/\s+/g, " ").trim()).slice(0, 6000);
  }
  function buildPayload(local, imgs, imageOnly, captions, needVideoCapture, hiddenText) {
    const u = new URL(location.href);
    return {
      url: maskPII(u.origin + u.pathname).slice(0, 300), domain: u.hostname,
      title: maskPII(document.title || "").slice(0, 200), text: extractText(),
      hasCardField: local.cardField, keywordHits: local.hits,
      imageUrls: imgs || [], imageOnly: !!imageOnly,
      captions: captions || "", needVideoCapture: !!needVideoCapture, hiddenText: hiddenText || ""
    };
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function removeBanner() { const b = document.getElementById("__sw_banner"); if (b) b.remove(); }
  function showBanner(r) {
    removeBanner();
    const host = document.createElement("div");
    host.id = "__sw_banner";
    host.style.cssText = "all:initial;position:fixed;top:0;left:0;right:0;z-index:2147483647;";
    const root = host.attachShadow({ mode: "open" });
    const reasons = (r.reasons || []).slice(0, 4).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    const a = 'style="color:#ffeb3b" target="_blank" rel="noopener noreferrer"';
    const imgNote = r.image_text_found ? '<div style="margin-top:2px;font-weight:bold">📷 이미지 속 문구에서 발견</div>' : "";
    root.innerHTML = '<div style="background:#b00020;color:#fff;font:14px/1.5 \'Malgun Gothic\',sans-serif;padding:10px 16px;box-shadow:0 2px 8px rgba(0,0,0,.4);border-bottom:3px solid #ffeb3b">' +
      '<button id="x" style="float:right;background:#fff;color:#b00020;border:0;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:bold">닫기 ✕</button>' +
      '<div style="font-size:16px;font-weight:bold">[경고] 사기 의심 사이트 · 유형: ' + esc(r.scam_type || "기타") + ' · 위험도 ' + Math.round(r.risk_percent) + '%</div>' +
      imgNote +
      '<div>' + esc(r.summary || "") + '</div>' + (reasons ? '<ul style="margin:4px 0 0 18px;padding:0">' + reasons + '</ul>' : "") +
      '<div style="margin-top:8px"><button id="trust" style="background:#fff;color:#111;border:0;border-radius:4px;padding:6px 12px;cursor:pointer;font-weight:bold">이 사이트 신뢰(허용 목록에 추가)</button></div>' +
      '<div style="font-size:12px;margin-top:4px">AI 판단이라 오탐일 수 있습니다. 송금·개인정보 입력 전에 꼭 확인하세요. ' +
      '<a ' + a + ' href="https://cyberbureau.police.go.kr/prevention/sub7.jsp?mid=020600">경찰청 사기 의심 전화·계좌 조회</a> · ' +
      '<a ' + a + ' href="https://ecrm.police.go.kr/">사이버범죄 신고(ECRM)</a></div></div>';
    root.getElementById("x").onclick = removeBanner;
    root.getElementById("trust").onclick = function () {
      chrome.runtime.sendMessage({ type: "trustSite", host: location.hostname }, function () {
        removeBanner();
        report({ status: "allowed" });
      });
    };
    document.documentElement.appendChild(host);
  }
  function report(state) {
    state.url = location.href; state.ts = Date.now();
    try { chrome.runtime.sendMessage({ type: "state", state: state }); } catch (e) {}
  }

  let savedFields = null, savedScroll = 0;
  function prepCapture() {
    savedFields = []; savedScroll = window.scrollY;
    document.querySelectorAll("input,textarea,select").forEach(function (el) {
      savedFields.push({ el: el, value: el.value });
      try { el.value = ""; } catch (e) {}
    });
    return { ok: true };
  }
  function restoreCapture() {
    if (savedFields) savedFields.forEach(function (x) { try { x.el.value = x.value; } catch (e) {} });
    savedFields = null;
    window.scrollTo(0, savedScroll);
    return { ok: true };
  }
  function scrollPage() {
    const before = window.scrollY;
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const next = Math.min(max, before + innerHeight * 0.9);
    if (next <= before + 20) return { moved: false };
    window.scrollTo(0, next);
    return { moved: true };
  }

  let running = false;
  async function scan(manual) {
    if (running) return { status: "busy" };
    running = true;
    try {
      const s = await SW.getSettings();
      if (!s.enabled && !manual) { report({ status: "off" }); return { status: "off" }; }
      if (!manual && SW.isAllowed(location.hostname, s.allowlist)) { report({ status: "allowed" }); return { status: "allowed" }; }
      const hidden = collectHiddenText();
      const captions = await gatherCaptions();
      const extra = (captions + " " + hidden).trim();
      const local = localDetect(extra, s.keywords && s.keywords.length ? s.keywords : SW.DEFAULT_KEYWORDS);
      const imgs = (s.imageScan || manual) ? collectLargeImages() : [];
      const imgCand = s.imageScan && isImageCandidate(imgs);
      const hasVideo = !!document.querySelector("video");
      const capShort = captions.replace(/\s+/g, "").length < 40;
      const needVideoCapture = !!(s.imageScan && hasVideo && capShort);
      const videoCand = needVideoCapture && textLen() < 800;
      if (!local.triggered && !imgCand && !videoCand && !manual) { report({ status: "nopay" }); return { status: "nopay" }; }
      if (!s.apiKey) { report({ status: "nokey", local: local }); return { status: "nokey" }; }
      report({ status: "checking", local: local });
      const useImgs = s.imageScan ? imgs : [];
      const resp = await chrome.runtime.sendMessage({ type: "analyze", payload: buildPayload(local, useImgs, !local.triggered && imgCand, captions, needVideoCapture, hidden) });
      if (!resp || !resp.ok) { report({ status: "error", error: (resp && resp.error) || "응답 없음", local: local }); return { status: "error" }; }
      const r = resp.result, warn = r.risk_percent >= s.threshold;
      if (warn) showBanner(r); else removeBanner();
      report({ status: "done", result: r, warn: warn, cached: !!resp.cached, local: local, usedImages: !!resp.usedImages });
      return { status: "done" };
    } catch (e) {
      report({ status: "error", error: String(e && e.message || e) });
      return { status: "error" };
    } finally { running = false; }
  }

  chrome.runtime.onMessage.addListener(function (m, _s, send) {
    if (!m || !m.type) return;
    if (m.type === "scan") { scan(true).then(send); return true; }
    if (m.type === "prepCapture") { send(prepCapture()); }
    if (m.type === "restoreCapture") { send(restoreCapture()); }
    if (m.type === "scrollPage") { send(scrollPage()); }
  });
  startCaptionObserver();
  const wait = document.querySelector("video") ? 3500 : 1500;
  setTimeout(function () { scan(false); }, wait);
})();
