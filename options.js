const $ = function (i) { return document.getElementById(i); };
let list = [];
function drawList() {
  const ul = $("al"); ul.innerHTML = "";
  list.forEach(function (d, i) {
    const li = document.createElement("li"); li.className = "d";
    const sp = document.createElement("span"); sp.textContent = d;
    const b = document.createElement("button"); b.textContent = "삭제";
    b.onclick = function () { list.splice(i, 1); chrome.storage.local.set({ allowlist: list }); drawList(); };
    li.append(sp, b); ul.appendChild(li);
  });
}
async function load() {
  if (location.search.includes("welcome")) $("welcome").style.display = "block";
  const s = await SW.getSettings();
  $("enabled").checked = s.enabled; $("imageScan").checked = s.imageScan !== false;
  $("threshold").value = s.threshold; $("model").value = s.model; $("cache").value = s.cacheMinutes;
  $("key").value = s.apiKey; list = s.allowlist.slice(); drawList();
}
$("save").onclick = async function () {
  await chrome.storage.local.set({ apiKey: $("key").value.trim() });
  $("tmsg").textContent = "저장했습니다."; $("tmsg").style.color = "#2e7d32";
};
$("test").onclick = function () {
  $("tmsg").textContent = "테스트 중…"; $("tmsg").style.color = "#555";
  chrome.runtime.sendMessage({ type: "test", apiKey: $("key").value.trim(), model: $("model").value.trim() }, function (r) {
    if (r && r.ok) { $("tmsg").textContent = "✅ 연결 성공"; $("tmsg").style.color = "#2e7d32"; chrome.storage.local.set({ apiKey: $("key").value.trim() }); }
    else { $("tmsg").textContent = "❌ 실패: " + ((r && r.error) || "알 수 없음"); $("tmsg").style.color = "#b00020"; }
  });
};
$("save2").onclick = async function () {
  const t = Math.max(0, Math.min(100, Number($("threshold").value) || 0));
  await chrome.storage.local.set({
    enabled: $("enabled").checked, imageScan: $("imageScan").checked, threshold: t,
    model: $("model").value.trim() || SW.DEFAULTS.model, cacheMinutes: Math.max(0, Number($("cache").value) || 0)
  });
  $("msg").textContent = "저장했습니다.";
};
$("add").onclick = function () {
  const d = SW.normalizeDomain($("newd").value);
  if (!d) { $("amsg").textContent = "도메인 형식이 올바르지 않습니다."; return; }
  if (!list.includes(d)) list.push(d);
  chrome.storage.local.set({ allowlist: list }); $("newd").value = ""; $("amsg").textContent = d + " 추가됨"; drawList();
};
$("reset").onclick = function () { list = SW.DEFAULT_ALLOW.slice(); chrome.storage.local.set({ allowlist: list }); drawList(); };
load();
