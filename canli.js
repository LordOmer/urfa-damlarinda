// Anonim ziyaret sayacı ve canlı oyun durumu (admin.html okur). Hata verirse oyunu etkilemez.
(() => {
  if (new URLSearchParams(location.search).has("sina")) return;
  const SAYAC = "https://abacus.jasoncameron.dev/hit/urfa-damlarinda/";
  const KONU = "urfa-damlarinda-7k3q9x/o/";
  const SUNUCU = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
  const say = k => fetch(SAYAC + k).catch(() => {});
  const gun = new Date().toLocaleDateString("sv", { timeZone: "Europe/Istanbul" });
  say("tik"); say("gun-" + gun);
  try { if (!localStorage.getItem("urfadam_ziyaret")) { localStorage.setItem("urfadam_ziyaret", "1"); say("kisi"); } } catch {}

  const id = Math.random().toString(36).slice(2, 10), bas = Date.now();
  const mobil = matchMedia("(pointer:coarse)").matches ? 1 : 0;
  function durum() {
    const d = { s: Math.round((Date.now() - bas) / 1000), m: mobil, g: document.hidden ? 1 : 0, h: "yukle" };
    try {
      const O = window.__O; if (!O || !O.hal) return d;
      d.h = O.hal();
      const v = O.gorev; if (!v || d.h === "baslik" || d.h === "sec") return d;
      d.k = v.d && v.d.kim;
      d.a = v.h && v.h.akce;
      d.c = O.sinema ? 1 : 0;
      d.t = O.tehdit > 0 ? 1 : 0;
      d.v = v.h && v.h.B ? +v.h.B.hiz().toFixed(1) : 0;
      const e = document.querySelector("#hed b"); d.n = e ? e.textContent.slice(0, 90) : "";
    } catch {}
    return d;
  }
  const s = document.createElement("script");
  s.src = "mqtt.min.js"; s.async = true;
  s.onload = () => {
    let n = 0, c;
    const yolla = x => c && c.connected && c.publish(KONU + id, JSON.stringify(x || durum()));
    const baglan = () => {
      let hata = 0;
      c = mqtt.connect(SUNUCU[n % SUNUCU.length], { reconnectPeriod: 5000, connectTimeout: 8000, will: { topic: KONU + id, payload: '{"x":1}' } });
      c.on("connect", () => { hata = 0; yolla(); });
      c.on("error", () => {});
      c.on("close", () => { if (++hata >= 3) { c.end(true); n++; baglan(); } });
    };
    baglan();
    setInterval(yolla, 4000, null);
    document.addEventListener("visibilitychange", () => yolla());
    addEventListener("pagehide", () => yolla({ x: 1 }));
  };
  document.head.append(s);
})();
