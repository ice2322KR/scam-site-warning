const $ = function (i) { return document.getElementById(i); };
const esc = function (s) { const d = document.createElement("div"); d.textContent = String(s); return d.innerHTML; };
async function render() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const s = await SW.getSettings();
  $("on").checked = s.enabled;
  const box = $("box");
  if (!tab) { box.textContent = "탭 없음"; return; }
  const st = (await chrome.storage.session.get("t:" + tab.id))["t:" + tab.id];
  if (!st) { box.textContent = "이 페이지는 검사 정보가 없습니다. (내부 페이지이거나 아직 로딩 중)"; return; }
  let h = "";
  switch (st.status) {
    case "done": h = '<div class="risk" style="color:' + (st.warn ? "#b00020" : "#2e7d32") + '">위험도 ' + Math.round(st.result.risk_percent) + '%</div>' +
      "유형: " + esc(st.result.scam_type) + "<br>" +
      (st.result.image_text_found ? "<b>📷 이미지 속 문구에서 발견</b><br>" : "") +
      (st.warn ? "<b>[경고] 배너 표시됨</b><br>" : "기준값(" + s.threshold + "%) 미만 · 경고 없음<br>") + esc(st.result.summary) +
      (st.result.reasons && st.result.reasons.length ? "<ul>" + st.result.reasons.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>" : "") +
      (st.cached ? "<small>(캐시 결과)</small>" : ""); break;
    case "allowed": h = "✅ 허용 목록(신뢰 사이트)이라 검사를 건너뛰었습니다."; break;
    case "nopay": h = "결제·투자·부업 유인 등 의심 신호가 없어 AI 검사를 하지 않았습니다."; break;
    case "off": h = "사용이 꺼져 있습니다."; break;
    case "nokey": h = "⚠️ API 키가 없습니다. <a href='#' id='go'>설정에서 키 등록</a>"; break;
    case "checking": h = "AI 검사 중…"; break;
    case "error": h = "⚠️ 판단 실패: " + esc(st.error || "") + "<br><small>설정에서 키·모델을 확인하세요.</small>"; break;
  }
  box.innerHTML = h;
  const go = $("go"); if (go) go.onclick = function () { chrome.runtime.openOptionsPage(); };
}
$("on").onchange = function () { chrome.storage.local.set({ enabled: $("on").checked }); };
$("opt").onclick = function () { chrome.runtime.openOptionsPage(); };
$("scan").onclick = async function () {
  $("box").textContent = "검사 중…";
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try { await chrome.tabs.sendMessage(tab.id, { type: "scan" }); } catch (e) { $("box").textContent = "이 페이지는 검사할 수 없습니다(내부 페이지이거나 새로고침 필요)."; return; }
  render();
};
render();
