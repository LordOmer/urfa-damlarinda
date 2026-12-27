// Anonim ziyaret sayacı ve canlı oyun durumu (admin.html okur). Hata verirse oyunu etkilemez.
(() => {
  if (new URLSearchParams(location.search).has("sina")) return;
  const SAYAC = "https://abacus.jasoncameron.dev/hit/urfa-damlarinda/";
  const ADMIN = "2ccd9c38b41866744373d548dcbb2000f580029c9f0f816cb5f93543188edf23"; // açık anahtar: durumu yalnızca admin çözebilir
  const SUNUCU = ["wss://nos.lol", "wss://relay.primal.net"];
  const say = k => fetch(SAYAC + k).catch(() => {});
  const gun = new Date().toLocaleDateString("sv", { timeZone: "Europe/Istanbul" });
  say("tik"); say("gun-" + gun);
  try { if (!localStorage.getItem("urfadam_ziyaret")) { localStorage.setItem("urfadam_ziyaret", "1"); say("kisi"); } } catch {}

  const bas = Date.now();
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
  s.src = "canli-kutuphane.js"; s.async = true;
  s.onload = () => {
    const N = NostrTools, sk = N.generateSecretKey(), ortak = N.nip44.getConversationKey(sk, ADMIN), ag = [];
    let son = "", sonZ = 0;
    const yolla = x => {
      const ev = JSON.stringify(["EVENT", N.finalizeEvent({ kind: 21817, created_at: Math.floor(Date.now() / 1000), tags: [["p", ADMIN]], content: N.nip44.encrypt(JSON.stringify(x), ortak) }, sk)]);
      for (const w of ag) if (w && w.readyState === 1) w.send(ev);
    };
    const bak = zorla => {
      const d = durum(), iz = [d.h, d.g, d.k, d.c, d.t, d.n].join("|"), z = Date.now();
      if (zorla === true || iz !== son || z - sonZ > 9500) { son = iz; sonZ = z; yolla(d); }
    };
    SUNUCU.forEach((u, i) => {
      let bekle = 3000;
      const ac = () => {
        const w = ag[i] = new WebSocket(u);
        w.onopen = () => { bekle = 3000; bak(true); };
        w.onclose = () => { setTimeout(ac, bekle); bekle = Math.min(bekle * 2, 120000); };
      };
      ac();
    });
    setInterval(bak, 3000);
    document.addEventListener("visibilitychange", () => bak(true));
    addEventListener("pagehide", () => yolla({ x: 1 }));
  };
  document.head.append(s);
})();
