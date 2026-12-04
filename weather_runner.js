// ===== \u041f\u043e\u0433\u043e\u0434\u0430: \u0441\u0440\u0430\u0432\u043d\u0435\u043d\u0438\u0435 \u00ab\u0437\u0430\u0432\u0442\u0440\u0430\u00bb \u0438 \u00ab\u0441\u0435\u0433\u043e\u0434\u043d\u044f\u00bb \u043f\u043e \u043e\u043a\u043d\u0443 7\u201318 \u0447 (\u0434\u043e\u0440\u043e\u0433\u0430 \u0432 \u0441\u0430\u0434\u0438\u043a/\u0448\u043a\u043e\u043b\u0443 \u0438 \u043f\u0440\u043e\u0433\u0443\u043b\u043a\u0438) =====
const WX = { T_DIFF: 5, GUST: 15 };
const wxMinus = "\u2212", wxDeg = "\u00b0";
function wxAvg(a) { const v = a.filter(x => x != null && !isNaN(x)); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; }
function wxT(v) { if (v == null) return "?"; const r = Math.round(v); return (r > 0 ? "+" : r < 0 ? wxMinus : "") + Math.abs(r) + wxDeg; }
function wxDay(h, day) {
  const A = k => h[k] || [], ix = [];
  h.time.forEach((t, i) => { if (t.slice(0, 10) === day) ix.push([+t.slice(11, 13), i]); });
  const pick = (k, a, b) => ix.filter(p => p[0] >= a && p[0] <= b).map(p => A(k)[p[1]]).filter(x => x != null);
  const mx = v => v.length ? Math.max.apply(null, v) : 0, sm = v => v.reduce((s, x) => s + x, 0);
  const w = pick("temperature_2m", 7, 18), codes = pick("weather_code", 7, 18);
  return {
    day, tm: wxAvg(pick("temperature_2m", 7, 9)), td: wxAvg(pick("temperature_2m", 12, 15)), te: wxAvg(pick("temperature_2m", 16, 18)),
    tmin: w.length ? Math.min.apply(null, w) : 0, tmax: w.length ? Math.max.apply(null, w) : 0,
    pr: sm(pick("precipitation", 7, 18)), sn: sm(pick("snowfall", 7, 18)), prob: mx(pick("precipitation_probability", 7, 18)),
    gust: mx(pick("wind_gusts_10m", 7, 18)), wind: mx(pick("wind_speed_10m", 7, 18)),
    thunder: codes.some(c => c >= 95), icy: codes.some(c => c === 56 || c === 57 || c === 66 || c === 67)
  };
}
function wxPrecip(d) {
  const wet = d.pr >= 1 || (d.pr >= 0.3 && d.prob >= 70);
  if (!wet) return { wet: false, kind: "none", txt: "\u0431\u0435\u0437 \u043e\u0441\u0430\u0434\u043a\u043e\u0432", short: "" };
  const snowy = d.sn >= 0.3 || d.tmax <= 0;
  const kind = snowy ? (d.tmax > 1 ? "sleet" : "snow") : "rain";
  let txt, short;
  if (kind === "snow") { const cm = Math.max(1, Math.round(d.sn)); txt = (d.sn >= 3 ? "\u0441\u0438\u043b\u044c\u043d\u044b\u0439 \u0441\u043d\u0435\u0433" : d.sn >= 1 ? "\u0441\u043d\u0435\u0433" : "\u043d\u0435\u0431\u043e\u043b\u044c\u0448\u043e\u0439 \u0441\u043d\u0435\u0433") + " (~" + cm + " \u0441\u043c)"; short = "\u0441\u043d\u0435\u0433"; }
  else if (kind === "sleet") { txt = "\u0434\u043e\u0436\u0434\u044c \u0441\u043e \u0441\u043d\u0435\u0433\u043e\u043c (~" + Math.max(1, Math.round(d.pr)) + " \u043c\u043c)"; short = "\u0434\u043e\u0436\u0434\u044c \u0441\u043e \u0441\u043d\u0435\u0433\u043e\u043c"; }
  else { txt = (d.pr >= 8 ? "\u0441\u0438\u043b\u044c\u043d\u044b\u0439 \u0434\u043e\u0436\u0434\u044c" : d.pr >= 2.5 ? "\u0434\u043e\u0436\u0434\u044c" : "\u043d\u0435\u0431\u043e\u043b\u044c\u0448\u043e\u0439 \u0434\u043e\u0436\u0434\u044c") + " (~" + Math.max(1, Math.round(d.pr)) + " \u043c\u043c)"; short = d.pr >= 8 ? "\u0441\u0438\u043b\u044c\u043d\u044b\u0439 \u0434\u043e\u0436\u0434\u044c" : "\u0434\u043e\u0436\u0434\u044c"; }
  return { wet: true, kind, txt, short };
}
function wxGen(w) { return { "\u0434\u043e\u0436\u0434\u044c": "\u0434\u043e\u0436\u0434\u044f", "\u0441\u0438\u043b\u044c\u043d\u044b\u0439 \u0434\u043e\u0436\u0434\u044c": "\u0441\u0438\u043b\u044c\u043d\u043e\u0433\u043e \u0434\u043e\u0436\u0434\u044f", "\u0441\u043d\u0435\u0433": "\u0441\u043d\u0435\u0433\u0430", "\u0434\u043e\u0436\u0434\u044c \u0441\u043e \u0441\u043d\u0435\u0433\u043e\u043c": "\u0434\u043e\u0436\u0434\u044f \u0441\u043e \u0441\u043d\u0435\u0433\u043e\u043c" }[w] || w; }
function wxDress(T, pt) {
  const a = (T.tm == null || T.td == null) ? (T.tm == null ? T.td : T.tm) : (T.tm + T.td) / 2;
  if (a == null) return "";
  let s;
  if (a >= 22) s = "\u043b\u0451\u0433\u043a\u0430\u044f \u043e\u0434\u0435\u0436\u0434\u0430, \u0433\u043e\u043b\u043e\u0432\u043d\u043e\u0439 \u0443\u0431\u043e\u0440 \u043e\u0442 \u0441\u043e\u043b\u043d\u0446\u0430";
  else if (a >= 16) s = "\u0444\u0443\u0442\u0431\u043e\u043b\u043a\u0430 \u0438 \u043b\u0451\u0433\u043a\u0430\u044f \u043a\u043e\u0444\u0442\u0430 \u0438\u043b\u0438 \u0432\u0435\u0442\u0440\u043e\u0432\u043a\u0430";
  else if (a >= 10) s = "\u043b\u0451\u0433\u043a\u0430\u044f \u043a\u0443\u0440\u0442\u043a\u0430 \u0438 \u043a\u043e\u0444\u0442\u0430";
  else if (a >= 5) s = "\u0434\u0435\u043c\u0438\u0441\u0435\u0437\u043e\u043d\u043d\u0430\u044f \u043a\u0443\u0440\u0442\u043a\u0430, \u0448\u0430\u043f\u043a\u0430";
  else if (a >= 0) s = "\u0442\u0451\u043f\u043b\u0430\u044f \u043a\u0443\u0440\u0442\u043a\u0430, \u0448\u0430\u043f\u043a\u0430, \u043f\u0435\u0440\u0447\u0430\u0442\u043a\u0438";
  else if (a >= -8) s = "\u0437\u0438\u043c\u043d\u044f\u044f \u043a\u0443\u0440\u0442\u043a\u0430 \u0438\u043b\u0438 \u043a\u043e\u043c\u0431\u0438\u043d\u0435\u0437\u043e\u043d, \u0448\u0430\u043f\u043a\u0430, \u0432\u0430\u0440\u0435\u0436\u043a\u0438, \u0448\u0430\u0440\u0444";
  else if (a >= -15) s = "\u0442\u0451\u043f\u043b\u044b\u0439 \u043a\u043e\u043c\u0431\u0438\u043d\u0435\u0437\u043e\u043d, \u0442\u0435\u0440\u043c\u043e\u0431\u0435\u043b\u044c\u0451, \u0448\u0430\u043f\u043a\u0430, \u0432\u0430\u0440\u0435\u0436\u043a\u0438, \u0448\u0430\u0440\u0444";
  else s = "\u043e\u0447\u0435\u043d\u044c \u0442\u0451\u043f\u043b\u0430\u044f \u043e\u0434\u0435\u0436\u0434\u0430, \u0437\u0430\u043a\u0440\u044b\u0442\u044c \u043b\u0438\u0446\u043e \u0438 \u0448\u0435\u044e, \u0442\u0435\u0440\u043c\u043e\u0431\u0435\u043b\u044c\u0451";
  if (pt.wet) s += pt.kind === "rain" ? "; \u0434\u043e\u0436\u0434\u0435\u0432\u0438\u043a \u0438 \u0440\u0435\u0437\u0438\u043d\u043e\u0432\u044b\u0435 \u0441\u0430\u043f\u043e\u0433\u0438" : "; \u043d\u0435\u043f\u0440\u043e\u043c\u043e\u043a\u0430\u0435\u043c\u0430\u044f \u043e\u0431\u0443\u0432\u044c";
  if (T.gust >= WX.GUST) s += "; \u0432\u0435\u0442\u0440\u043e\u0437\u0430\u0449\u0438\u0442\u043d\u0430\u044f \u043e\u0434\u0435\u0436\u0434\u0430";
  return s;
}
function wxLine(d, p) {
  return "\u0443\u0442\u0440\u043e " + wxT(d.tm) + ", \u0434\u0435\u043d\u044c " + wxT(d.td) + ", \u0432\u0435\u0447\u0435\u0440 " + wxT(d.te) + "; " + p.txt + "; \u043f\u043e\u0440\u044b\u0432\u044b \u0432\u0435\u0442\u0440\u0430 \u0434\u043e " + Math.round(d.gust) + " \u043c/\u0441";
}
function wxAnalyze(r, idx) {
  const h = r.hourly, days = [];
  h.time.forEach(t => { const d = t.slice(0, 10); if (days.indexOf(d) < 0) days.push(d); });
  const k = idx || 0, S = wxDay(h, days[k]), T = wxDay(h, days[k + 1]);
  const ps = wxPrecip(S), pt = wxPrecip(T);
  const parts = [], dm = T.tm - S.tm, dd = T.td - S.td;
  const bm = Math.abs(dm) >= WX.T_DIFF, bd = Math.abs(dd) >= WX.T_DIFF;
  const cross = ((T.tmin <= 0) !== (S.tmin <= 0)) && Math.max(Math.abs(dm), Math.abs(dd)) >= 2;
  const cw = (v, n) => (v < 0 ? "\u0445\u043e\u043b\u043e\u0434\u043d\u0435\u0435 \u043d\u0430 " : "\u0442\u0435\u043f\u043b\u0435\u0435 \u043d\u0430 ") + n + wxDeg;
  const special = [];
  if (T.thunder && !S.thunder) special.push("\u0433\u0440\u043e\u0437\u0430");
  if (T.icy && !S.icy) special.push("\u043b\u0435\u0434\u044f\u043d\u043e\u0439 \u0434\u043e\u0436\u0434\u044c");
  const tempParts = [];
  if (bm && bd && dm * dd > 0) tempParts.push(cw(dm + dd, Math.round(Math.abs(dm + dd) / 2)));
  else { if (bm) tempParts.push("\u0443\u0442\u0440\u043e\u043c " + cw(dm, Math.round(Math.abs(dm)))); if (bd) tempParts.push("\u0434\u043d\u0451\u043c " + cw(dd, Math.round(Math.abs(dd)))); }
  if (!tempParts.length && cross) tempParts.push(T.tmin <= 0 ? "\u043e\u043a\u043e\u043b\u043e \u043d\u0443\u043b\u044f, \u0432\u043e\u0437\u043c\u043e\u0436\u0435\u043d \u0433\u043e\u043b\u043e\u043b\u0451\u0434" : "\u043e\u0442\u0442\u0435\u043f\u0435\u043b\u044c");
  const precipParts = [];
  if (pt.wet && !ps.wet) precipParts.push(pt.short);
  else if (pt.wet && ps.wet && pt.kind !== ps.kind) precipParts.push("\u0432\u043c\u0435\u0441\u0442\u043e " + wxGen(ps.short) + " " + pt.short);
  else if (pt.wet && ps.wet && T.pr - S.pr >= 3) precipParts.push("\u043e\u0441\u0430\u0434\u043a\u0438 \u0441\u0438\u043b\u044c\u043d\u0435\u0435");
  const wind = T.gust >= WX.GUST && S.gust < WX.GUST;
  special.concat(tempParts, precipParts).forEach(x => parts.push(x));
  if (wind) parts.push("\u0441\u0438\u043b\u044c\u043d\u044b\u0439 \u0432\u0435\u0442\u0435\u0440");
  const notable = parts.length > 0;
  const title = notable ? "\u0417\u0430\u0432\u0442\u0440\u0430: " + parts.slice(0, 3).join(", ") : "\u0417\u0430\u0432\u0442\u0440\u0430 \u0431\u0435\u0437 \u0440\u0435\u0437\u043a\u0438\u0445 \u043f\u0435\u0440\u0435\u043c\u0435\u043d";
  let body = "\u0423\u0442\u0440\u043e " + wxT(T.tm) + ", \u0434\u0435\u043d\u044c " + wxT(T.td) + " (\u0441\u0435\u0433\u043e\u0434\u043d\u044f " + wxT(S.tm) + " / " + wxT(S.td) + ").";
  if (pt.wet) body += " " + pt.txt.charAt(0).toUpperCase() + pt.txt.slice(1) + ".";
  else if (ps.wet) body += " \u041e\u0441\u0430\u0434\u043a\u043e\u0432 \u043d\u0435 \u043e\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044f.";
  if (T.gust >= 10) body += " \u041f\u043e\u0440\u044b\u0432\u044b \u0434\u043e " + Math.round(T.gust) + " \u043c/\u0441.";
  const dress = wxDress(T, pt);
  if (dress && (body + dress).length < 165) body += " \u041e\u0434\u0435\u0442\u044c: " + dress + ".";
  const lines = [
    "\u0421\u0435\u0433\u043e\u0434\u043d\u044f: " + wxLine(S, ps) + ".",
    "\u0417\u0430\u0432\u0442\u0440\u0430: " + wxLine(T, pt) + ".",
    notable ? "\u0427\u0442\u043e \u043c\u0435\u043d\u044f\u0435\u0442\u0441\u044f: " + parts.join(", ") + "." : "\u0420\u0435\u0437\u043a\u0438\u0445 \u0438\u0437\u043c\u0435\u043d\u0435\u043d\u0438\u0439 \u043d\u0435\u0442.",
    dress ? "\u0412\u043e \u0447\u0442\u043e \u043e\u0434\u0435\u0442\u044c: " + dress + "." : ""
  ].filter(Boolean);
  return { notable, title, body, lines, S, T };
}
const WX_FIELDS = "temperature_2m,precipitation,snowfall,precipitation_probability,wind_speed_10m,wind_gusts_10m,weather_code";

// ===== \u0424\u043e\u043d\u043e\u0432\u044b\u0439 \u0437\u0430\u043f\u0443\u0441\u043a (Capacitor Background Runner) =====
// \u0418\u0434\u0435\u044f: \u043a\u0430\u0436\u0434\u044b\u0435 ~15 \u043c\u0438\u043d\u0443\u0442 Android \u0431\u0443\u0434\u0438\u0442 \u044d\u0442\u043e\u0442 \u0441\u043a\u0440\u0438\u043f\u0442. \u041e\u043d \u0440\u0435\u0434\u043a\u043e \u0445\u043e\u0434\u0438\u0442 \u0432 \u0441\u0435\u0442\u044c (\u0440\u0430\u0437 \u0432 \u0447\u0430\u0441, \u0430 \u043f\u0435\u0440\u0435\u0434 \u043d\u0430\u0437\u043d\u0430\u0447\u0435\u043d\u043d\u044b\u043c
// \u0432\u0440\u0435\u043c\u0435\u043d\u0435\u043c \u0447\u0430\u0449\u0435), \u0433\u043e\u0442\u043e\u0432\u0438\u0442 \u0443\u0432\u0435\u0434\u043e\u043c\u043b\u0435\u043d\u0438\u0435 \u0438 \u0441\u0442\u0430\u0432\u0438\u0442 \u0435\u0433\u043e \u043d\u0430 \u0422\u041e\u0427\u041d\u041e\u0415 \u0432\u0440\u0435\u043c\u044f \u0431\u0443\u0434\u0438\u043b\u044c\u043d\u0438\u043a\u043e\u043c Android.
function kvGet(k) { try { const r = CapacitorKV.get(k); return r && r.value ? r.value : null; } catch (e) { return null; } }
function kvSet(k, v) { CapacitorKV.set(k, v); }
async function getJson(url) { const r = await fetch(url); if (typeof r.json === "function") return await r.json(); return JSON.parse(await r.text()); }
function p2(n) { return (n < 10 ? "0" : "") + n; }
function diag(msg) { try { kvSet("diag", JSON.stringify({ t: new Date().toISOString(), msg: String(msg) })); } catch (e) {} }
function wxPlan(now, off, atH, atM) {
  const loc = now + off * 1000, ld = new Date(loc);
  const idx = ld.getUTCHours() * 60 + ld.getUTCMinutes() < atH * 60 + atM ? 0 : 1;
  const dd = new Date(loc + idx * 86400000);
  const target = Date.UTC(dd.getUTCFullYear(), dd.getUTCMonth(), dd.getUTCDate(), atH, atM) - off * 1000;
  return { idx: idx, target: target, day: dd.getUTCFullYear() + "-" + p2(dd.getUTCMonth() + 1) + "-" + p2(dd.getUTCDate()) };
}
addEventListener("setConfig", (resolve, reject, args) => {
  try { kvSet("cfg", JSON.stringify(args || {})); kvSet("lastFetch", "0"); resolve(); } catch (e) { reject(e); }
});
addEventListener("getStatus", (resolve, reject, args) => {
  try { resolve({ diag: kvGet("diag"), sched: kvGet("schedFor") }); } catch (e) { reject(e); }
});
addEventListener("weatherCheck", async (resolve, reject, args) => {
  try {
    const cfg = JSON.parse(kvGet("cfg") || "null");
    if (!cfg || !cfg.on || cfg.lat == null) { diag("off or no city"); resolve(); return; }
    const hm = String(cfg.at || "19:00").split(":"), atH = +hm[0], atM = +hm[1], now = Date.now();
    const offS = kvGet("off"); let off = offS == null ? null : +offS;
    const last = +(kvGet("lastFetch") || 0);
    let need = off == null || now - last >= 55 * 60000;
    if (!need) { const q = wxPlan(now, off, atH, atM); if ((q.target - now) / 60000 <= 35 && now - last >= 14 * 60000) need = true; }
    if (!need) { diag("skip (forecast is fresh)"); resolve(); return; }
    const url = "https://api.open-meteo.com/v1/forecast?latitude=" + cfg.lat + "&longitude=" + cfg.lon + "&timezone=auto&hourly=" + WX_FIELDS + "&forecast_days=3&wind_speed_unit=ms";
    const r = await getJson(url);
    off = +r.utc_offset_seconds; kvSet("off", String(off)); kvSet("lastFetch", String(now));
    const p = wxPlan(now, off, atH, atM), res = wxAnalyze(r, p.idx), when = new Date(p.target).toISOString();
    if (res.notable || cfg.always) {
      CapacitorNotifications.schedule([{ id: 7001, title: res.title, body: res.body, scheduleAt: when, autoCancel: true }]);
      kvSet("schedFor", p.day); diag("scheduled for " + when + ": " + res.title);
    } else if (kvGet("schedFor") === p.day) {
      CapacitorNotifications.schedule([{ id: 7001, title: "\u041f\u0440\u043e\u0433\u043d\u043e\u0437 \u0443\u0442\u043e\u0447\u043d\u0438\u043b\u0441\u044f: " + res.title, body: res.body, scheduleAt: when, autoCancel: true }]);
      diag("forecast calmed down, notification updated for " + when);
    } else {
      diag("no sharp changes for " + p.day + ", nothing scheduled");
    }
    resolve();
  } catch (e) { diag("error: " + e); reject(e); }
});
