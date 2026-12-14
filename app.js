(() => {
  const E = window.EVENT;
  const O = window.CONTENT;
  const ORDER_KEY = "ticketbox.orderId";
  const ORDERS_KEY = "ticketbox.orders";

  // ---------- helpers ----------
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => n.toLocaleString("vi-VN") + " ₫";
  const $ = (sel, root = document) => root.querySelector(sel);
  const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const NAV = [
    ["ve-su-kien", "Sự kiện"],
    ["hanh-trinh", "Hành trình"],
    ["khach-moi", "Chuyên gia"],
    ["dia-diem", "Địa điểm"],
    ["hang-ve", "Hạng vé"],
  ];

  const svg = (d, cls = "icon") =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = {
    calendar: () => svg("M7 2h2v2h6V2h2v2h3a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3V2Zm12 8H5v9h14v-9ZM5 6v2h14V6H5Z"),
    pin: () => svg("M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7Zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5Z"),
    users: () => svg("M9 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm8 0a3 3 0 1 1 0-6 3 3 0 0 1 0 6ZM2 20c0-3.3 3.1-6 7-6s7 2.7 7 6H2Zm15.5 0c0-2-.8-3.8-2.2-5.1.6-.1 1.1-.2 1.7-.2 3 0 5 2.1 5 5.3h-4.5Z"),
    check: () => svg("M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z"),
    phone: () => svg("M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.12.37 2.32.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1l-2.2 2.23Z"),
    mail: () => svg("M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm8 7 8-5H4l8 5Zm0 2L4 8v10h16V8l-8 5Z"),
  };

  const divider = (cls = "divider") => `
    <svg class="${cls}" viewBox="0 0 240 16" aria-hidden="true">
      <defs><linearGradient id="dg" x1="0" x2="1"><stop offset="0" stop-color="#d4af37" stop-opacity="0"/><stop offset=".5" stop-color="#f3dc8f"/><stop offset="1" stop-color="#d4af37" stop-opacity="0"/></linearGradient></defs>
      <rect x="0" y="7.5" width="240" height="1" fill="url(#dg)"/>
      <path d="M120 1l6 7-6 7-6-7z" fill="#d4af37"/><path d="M120 4.5l3 3.5-3 3.5-3-3.5z" fill="#09090b"/>
      <circle cx="100" cy="8" r="1.6" fill="#d4af37"/><circle cx="140" cy="8" r="1.6" fill="#d4af37"/>
    </svg>`;

  // Khung ảnh: có ảnh thì hiện ảnh, chưa có thì hiện placeholder
  const slot = (src, label, { ratio = "", cls = "" } = {}) => {
    if (Array.isArray(src)) src = src.length ? src[Math.floor(Math.random() * src.length)] : ""; // danh sách → chọn ngẫu nhiên
    const style = [ratio && `aspect-ratio:${ratio}`, src && `background-image:url('${esc(src)}')`].filter(Boolean).join(";");
    return `<div class="slot ${src ? "slot-ok" : "slot-ph"} ${cls}" role="img" aria-label="${esc(label)}" style="${style}">${
      src ? "" : `<span class="slot-label">${esc(label)}</span>`
    }</div>`;
  };
  const bi = (v, cls) =>
    !v?.zh && !v?.vi ? "" : `<span class="${cls}">${v.zh ? `<span class="zh" lang="zh-CN">${esc(v.zh)}</span>` : ""}${v.vi ? `<span class="vi">${esc(v.vi)}</span>` : ""}</span>`;
  const txt = (text, cls, tag = "p") => (text ? `<${tag} class="${cls}">${esc(text)}</${tag}>` : "");
  // data-reveal: up | down | left | right | zoom ; data-delay: 0..0.6 (trễ theo tiến độ cuộn)
  const rv = (type = "up", delay = 0) => `data-reveal="${type}"${delay ? ` data-delay="${delay}"` : ""}`;
  const sectionHead = ({ kicker, title, intro, split }) => `
    <header class="section-head${split && intro ? " split" : ""}" ${rv("up")}>
      <div>${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ""}<h2 class="display">${esc(title)}</h2>${divider()}</div>
      ${txt(intro, "section-intro")}
    </header>`;
  const dateText = () => {
    if (!E.date) return "Đang cập nhật";
    const [y, m, d] = E.date.split("-").map(Number);
    return `${d} Tháng ${m}, ${y}`;
  };
  const timeText = () => {
    const t = dateText();
    if (E.startTime && E.endTime) return `${E.startTime} - ${E.endTime}, ${t}`;
    if (E.startTime) return `${t} · Check-in ${E.startTime}`;
    return t;
  };
  const guestById = (id) => O.faculty.guests.find((g) => g.id === id);
  const logo = (cls) =>
    O.brand.logo ? `<img class="${cls}" src="${esc(O.brand.logo)}" alt="${esc(O.brand.name)}" />` : `<span class="${cls} logo-ph">LOGO</span>`;

  // ---------- sections ----------
  const Nav = () => `
    <nav class="nav"><div class="page nav-inner">
      <a class="brand" href="#">${logo("brand-logo")}</a>
      <div class="nav-links">${NAV.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("")}</div>
      <button class="primary nav-cta" data-go="hang-ve">Mua vé ngay</button>
    </div></nav>`;

  const SPARKLES = [[8, 12, 1], [47, 10, 0.7], [58, 30, 1.1], [52, 82, 0.8], [90, 14, 0.9], [64, 88, 0.6], [5, 60, 0.7], [95, 78, 1]];
  // Ảnh các lão sư (đã tách nền) đứng cạnh nhau, ngăn bởi các đường chéo → mỗi người một khung xiên
  const SPLIT_SLANT = 16; // độ xiên của đường chia (% bề ngang khung)
  const fit = (g) => O.hero.coverFit?.[g.id] || [1, 0];
  // Khách mời bí ẩn: chỉ một dấu "?" lớn phát sáng (thay bằng người thật khi công bố)
  const MysteryFigure = () => `
            <div class="split-mystery" aria-hidden="true">
              <svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMin meet">
                <text x="100" y="150" text-anchor="middle">?</text>
              </svg>
            </div>`;
  const splitPanels = (experts) => {
    const n = experts.length;
    const w = 100 / n;
    // đường chia thứ k: đỉnh lệch phải, đáy lệch trái; hai mép ngoài thẳng đứng
    const slant = Math.min(SPLIT_SLANT, w * 0.7); // nhiều người → khung hẹp → giảm độ xiên để khung đáy không quá nhỏ
    const top = (k) => (k === 0 || k === n ? k * w : k * w + slant / 2);
    const bot = (k) => (k === 0 || k === n ? k * w : k * w - slant / 2);
    const panels = experts
      .map((g, i) => {
        const clip = `polygon(${top(i)}% 0, ${top(i + 1)}% 0, ${bot(i + 1)}% 100%, ${bot(i)}% 100%)`;
        // tâm khung ở độ cao y (0 = đỉnh, 1 = đáy) — khung xiên nên tâm dịch dần sang trái khi xuống dưới
        const cx = ((top(i) + top(i + 1)) / 2) * 0.55 + ((bot(i) + bot(i + 1)) / 2) * 0.45;
        return `<figure class="split-panel" style="clip-path:${clip};--cx:${cx}%">
            ${g.mystery ? MysteryFigure() : ""}
            <div class="split-img${g.image ? "" : " empty"}" role="img" aria-label="${esc(g.name)}" style="--s:${fit(g)[0]};--t:${fit(g)[1]}${g.image ? `;background-image:url('${esc(g.image)}')` : ""}"></div>
          </figure>`;
      })
      .join("");
    const lines = Array.from({ length: n - 1 }, (_, j) => `<line x1="${top(j + 1)}" y1="0" x2="${bot(j + 1)}" y2="100"/>`).join("");
    // tên: chữ viết tay (giống slide) + tên tiếng Trung bên dưới
    const title = (t) => String(t).toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
    const zh = (g) => (String(g.nameZh || "").match(/[\u3400-\u9fff]+/g) || []).join("");
    const names = experts
      .map((g, i) => {
        if (g.mystery) return ""; // khách mời bí ẩn: không hiện tên
        // tâm đáy khung (khung ngoài cùng hẹp ở đáy → chặn để tên không lẹm ra mép)
        const nx = Math.min(92.5, Math.max(7.5, ((top(i) + top(i + 1)) / 2) * 0.13 + ((bot(i) + bot(i + 1)) / 2) * 0.87));
        return `<span class="split-name" style="--cx:${nx}%"><span class="sn-latin">${esc(title(g.name))}</span>${zh(g) ? `<span class="sn-zh" lang="zh-CN">${esc(zh(g))}</span>` : ""}</span>`;
      })
      .join("");
    return `<div class="split" style="--n:${n}">${panels}
          <svg class="split-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="split-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dc8f" stop-opacity="0"/><stop offset=".25" stop-color="#f3dc8f"/><stop offset=".75" stop-color="#d4af37"/><stop offset="1" stop-color="#d4af37" stop-opacity="0"/></linearGradient></defs>
            ${lines}
          </svg>
          ${names}
        </div>`;
  };

  const Cover = () => {
    const experts = O.hero.coverExperts
      .map(guestById)
      .filter(Boolean)
      .concat((O.hero.coverMystery || []).map((m, i) => ({ ...m, id: `mystery-${i + 1}`, mystery: true })));
    return `
      <div class="cover">
        ${SPARKLES.map(([x, y, s]) => `<svg class="sparkle" style="left:${x}%;top:${y}%;--s:${s}" viewBox="-6 -6 12 12" aria-hidden="true"><path d="M0-6C.6-1.2 1.2-.6 6 0 1.2.6.6 1.2 0 6-.6 1.2-1.2.6-6 0-1.2-.6-.6-1.2 0-6Z"/></svg>`).join("")}
        ${splitPanels(experts)}
        ${O.hero.bannerLabel || O.hero.bannerTitle ? `<div class="cover-caption">${txt(O.hero.bannerLabel, "kicker", "span")}${txt(O.hero.bannerTitle, "display", "h3")}</div>` : ""}
      </div>`;
  };

  // Logo "SIGNATURE DOUYIN III" theo mẫu chứng nhận: chữ đồng ánh kim + số La Mã nghiêng + nét lượn
  const SignatureLogo = (name, tag = "h1") => {
    const m = String(name).match(/^(.*?)\s+([IVX]+)$/);
    const word = m ? m[1] : name;
    const roman = m ? m[2] : "";
    return `
      <${tag} class="sig-logo" aria-label="${esc(name)}">
        <span class="sig-word" aria-hidden="true">${esc(word)}<svg class="sig-swoosh" viewBox="0 0 600 70" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="swg" x1="0" x2="1"><stop offset="0" stop-color="#b8862a" stop-opacity=".2"/><stop offset=".35" stop-color="#e2bd55"/><stop offset=".7" stop-color="#f3dc8f"/><stop offset="1" stop-color="#d4af37" stop-opacity=".3"/></linearGradient></defs>
          <path d="M4 66 C 120 30, 300 8, 596 18 C 330 16, 150 34, 4 66 Z" fill="url(#swg)"/>
        </svg></span>${roman ? `<span class="sig-roman" aria-hidden="true">${esc(roman)}</span>` : ""}
      </${tag}>`;
  };

  const Hero = () => {
    const guests = O.faculty.guests;
    const sorted = [...E.tiers].sort((a, b) => b.price - a.price);
    const soldOut = E.tiers.every((t) => t.remaining === 0);
    return `
    <section class="hero-band" id="su-kien">
      <div class="page">
        <div class="hero-head cert-frame" ${rv("down")}>
          <i class="cert-corner cert-tr" aria-hidden="true"></i><i class="cert-corner cert-bl" aria-hidden="true"></i>
          ${txt(O.hero.overline, "cert-overline")}
          ${SignatureLogo(E.name)}
          ${O.hero.kicker ? `<p class="cert-line"><span>${esc(O.hero.kicker)}</span></p>` : ""}
          ${txt(O.hero.subtitle, "hero-subtitle")}
        </div>
        <div class="hero" ${rv("zoom", 0.1)}>
          <div class="hero-info">
            <span class="chip chip-gold">Workshop giới hạn vé</span>
            <h3 class="hero-name">${esc(E.name)}</h3>
            <p class="meta">${I.calendar()}<span class="accent">${esc(timeText())}</span></p>
            ${E.venueName ? `<div class="meta">${I.pin()}<div><span class="accent">${esc(E.venueName)}</span>${E.venueAddress ? `<span class="address">${esc(E.venueAddress)}</span>` : ""}</div></div>` : ""}
            <p class="meta">${I.users()}<span>${guests.length} chuyên gia: ${guests.map((g) => esc(g.name)).join(" · ")}${
      O.mystery ? (O.mystery.revealed ? ` · Khách mời đặc biệt: ${esc(O.mystery.name)}` : " + 1 vị khách bí mật") : ""
    }</span></p>
            <div class="hero-buy">
              <span class="label">Giá vé</span>
              <ul class="price-list">${sorted.map((t) => `<li><span>${esc(t.name)}</span><strong>${money(t.price)}</strong></li>`).join("")}</ul>
              <button class="primary" data-go="hang-ve" ${soldOut ? "disabled" : ""}>${soldOut ? "Đã hết vé" : "Mua vé ngay"}</button>
            </div>
          </div>
          <div class="hero-media">${Cover()}</div>
          <i class="notch notch-top" aria-hidden="true"></i>
          <i class="notch notch-bottom" aria-hidden="true"></i>
        </div>
        ${O.highlights.some(Boolean) ? `<ul class="highlights" ${rv("up", 0.2)}>${O.highlights.filter(Boolean).map((h) => `<li>${I.check()}<span>${esc(h)}</span></li>`).join("")}</ul>` : ""}
      </div>
    </section>`;
  };

  const About = () => {
    const a = O.about;
    return `
    <section class="section about" id="ve-su-kien">
      <div class="about-photo" ${rv("right")}>${slot(a.image, "Ảnh khán phòng mùa trước")}<span class="about-photo-caption">${esc(a.imageCaption)}</span></div>
      <div class="page about-inner"><div class="about-copy" ${rv("left")}>
        <p class="kicker">${esc(a.kicker)}</p>
        <h2 class="display gold-text about-title">${esc(a.title)}</h2>
        ${divider("divider divider-start")}
        ${a.paragraphs.map((p) => `<p class="about-text">${esc(p)}</p>`).join("")}
        <dl class="about-facts" ${rv("up", 0.3)}>${a.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("")}</dl>
        ${txt(a.note, "about-note")}
        ${a.memory ? `<blockquote class="about-memory">${esc(a.memory)}</blockquote>` : ""}
      </div></div>
      <div class="page about-motto" ${rv("zoom")}>
        <p class="display gold-text motto">${a.motto.map(esc).join(" · ")}</p>
        <button class="primary about-cta" data-go="hang-ve">${esc(a.cta)}</button>
      </div>
    </section>`;
  };

  // Lấy ngẫu nhiên n phần tử (Fisher–Yates)
  const pickRandom = (arr, n) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  };
  const PLACEHOLDER_WORKS = Array.from({ length: 20 }, (_, i) => ({ src: "", label: `Tác phẩm ${i + 1}` }));


  const SHOW_CRED = 3;
  // Lưới tác phẩm so le: 6 cột (3 trái, 3 phải), mỗi cột lệch dọc khác nhau tạo đường chéo
  const STAGGER = { cols: 6, perCol: 5, off: [-40, -130, 10, 10, -130, -40], dur: [46, 58, 40, 44, 54, 50] }; // dur: giây cho 1 vòng chạy lên của từng cột
  const ExpertRow = (g, idx) => {
    const creds = g.credentials || [];
    const hasWorks = g.works?.length > 0; // không có ảnh tác phẩm → ẩn cột tác phẩm
    const pool = g.works?.length ? g.works.map((src, i) => ({ src, label: `Tác phẩm của ${g.name} ${i + 1}` })) : PLACEHOLDER_WORKS;
    const want = O.faculty.worksPerGuest || 10;
    let works = pickRandom(pool, want);
    // ít ảnh hơn số cần → lặp lại (xáo trộn) cho đủ, để vòng tác phẩm không bị thưa
    while (works.length < want) works = works.concat(pickRandom(pool, want - works.length));
    const photo = `
        <div class="expert-photo">
          ${slot(g.image, `Ảnh ${g.name}`, { ratio: "1 / 1", cls: "cutout" })}
          ${bi(g.badge, "guest-badge")}
        </div>`;
    const index = `<span class="expert-index display">${String(idx + 1).padStart(2, "0")}</span>`;
    const info = `
        <div class="expert-info" ${rv("up", 0.25)}>
          <div class="info-main">
          <h3 class="display guest-name">${esc(g.name)}</h3>
          ${g.nameZh || g.nameVi ? `<p class="expert-alias">${g.nameZh ? `<span lang="zh-CN">${esc(g.nameZh)}</span>` : ""}${g.nameZh && g.nameVi ? " · " : ""}${esc(g.nameVi || "")}</p>` : ""}
          ${bi(g.role, "guest-role")}
          ${txt(g.intro, "expert-intro")}
          ${g.strength ? `<p class="expert-strength"><span class="label">Thế mạnh</span>${esc(g.strength)}</p>` : ""}
          </div>
          <div class="info-cred">
          ${creds.length ? `<ul class="credentials">${creds.map((c, i) => `<li ${i >= SHOW_CRED ? "hidden data-extra" : ""}>${c.zh ? `<span class="zh" lang="zh-CN">${esc(c.zh)}</span>` : ""}<span class="vi">${esc(c.vi)}</span></li>`).join("")}</ul>` : ""}
          ${creds.length > SHOW_CRED ? `<button type="button" class="more" aria-expanded="false">Xem thêm</button>` : ""}
          ${g.quote ? `<blockquote class="guest-quote">${esc(g.quote)}</blockquote>` : ""}
          </div>
        </div>`;
    // Không có tác phẩm → thẻ ngang (ảnh trái, thông tin phải)
    if (!hasWorks)
      return `
    <article class="expert-row no-works" aria-label="${esc(g.name)}">
      <div class="expert-side" ${rv("left")}>${photo.replace('<div class="expert-photo">', `<div class="expert-photo">${index}`)}${info}</div>
    </article>`;
    // Có tác phẩm → lão sư ở chính giữa, tác phẩm xếp thành các cột so le (chéo) hai bên.
    // Ảnh lão sư được phép đè nhẹ lên 2 cột trong cùng.
    // ảnh ô (cột c, hàng k) = works[(k*cols + c) % n] → cùng hàng và cột kề nhau không trùng ảnh
    const colItems = (c) => Array.from({ length: STAGGER.perCol }, (_, k) => works[(k * STAGGER.cols + c) % works.length]);
    const col = (c) => `
          <div class="st-col" style="--off:${STAGGER.off[c]}px;--dir:${c % 2 ? -1 : 1}">
            <div class="st-track" style="--dur:${STAGGER.dur[c]}s">${colItems(c).concat(colItems(c)).map((w, k) => slot(w.src, w.label, { cls: "work" + (k >= STAGGER.perCol ? " dup" : "") })).join("")}</div>
          </div>`;
    const half = STAGGER.cols / 2;
    return `
    <article class="expert-row orbit-row" aria-label="${esc(g.name)}">
      <div class="orbit-stage" ${rv("zoom")}>
        <span class="kicker works-kicker">Tác phẩm của ${esc(g.name)}</span>
        ${index}
        <div class="st-grid">
          ${Array.from({ length: half }, (_, c) => col(c)).join("")}
          <div class="st-gap"></div>
          ${Array.from({ length: half }, (_, c) => col(half + c)).join("")}
        </div>
        <div class="orbit-center">${photo}</div>
      </div>
      ${info}
    </article>`;
  };
  const Mystery = (m) => `
    <article class="guest mystery" id="khach-bi-mat" ${rv("zoom")}>
      <div class="guest-photo">${slot(m.image, m.name, { ratio: "3 / 4" })}</div>
      <div class="mystery-body">
        ${txt(m.kicker, "kicker", "span")}
        <h3 class="display mystery-name">${esc(m.name)}</h3>
        ${bi(m.role, "guest-role mystery-role")}
        ${m.credentials?.length ? `<ul class="mystery-credentials">${m.credentials.map((c) => `<li>${I.check()}<span>${esc(c)}</span></li>`).join("")}</ul>` : ""}
        ${m.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
        ${m.closing ? `<p class="mystery-closing${m.revealed ? " revealed" : ""}">${esc(m.closing)}</p>` : ""}
      </div>
    </article>`;
  // ---------- Dấu ấn sự kiện ----------
  const Legacy = () => {
    const l = O.legacy;
    if (!l?.seasons?.length) return "";
    return `
    <section class="section" id="dau-an"><div class="page">
      ${sectionHead({ kicker: l.kicker, title: l.title })}
      <div class="legacy-grid">
        ${l.seasons
          .map(
            (s, i) => `
          <article class="legacy-card" ${rv(i % 2 ? "right" : "left")}>
            <div class="legacy-photo">${slot(s.image, `Ảnh ${s.name}`, { ratio: "16 / 9" })}<span class="legacy-label">${esc(s.label)}</span></div>
            <div class="legacy-body">
              <h3 class="display legacy-name">${esc(s.name)}</h3>
              ${s.slogan ? `<p class="legacy-slogan">“${esc(s.slogan)}”</p>` : ""}
              ${s.points?.length ? `<ul class="tier-perks legacy-points">${s.points.map((p) => `<li>${I.check()}<span>${esc(p)}</span></li>`).join("")}</ul>` : ""}
              ${s.experts?.length ? `<div class="chips">${s.experts.map((e) => `<span class="chip">${esc(e)}</span>`).join("")}</div>` : ""}
            </div>
          </article>`
          )
          .join("")}
      </div>
    </div></section>`;
  };

  // ---------- Hành trình (lịch sử phát triển) ----------
  // 3 ảnh ngẫu nhiên xếp chồng hình quạt; cuộn xuống thì xòe ra (theo --p của data-reveal="fan")
  const fan = (photos, title) => {
    if (!photos?.length) return "";
    const pool = [...photos];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return `<div class="tl-fan" ${rv("fan")} aria-hidden="true">${pool
      .slice(0, 3)
      .map((src, k) => `<div class="fan-card" style="--k:${k - 1}">${slot(src, title)}</div>`)
      .join("")}</div>`;
  };
  const Journey = () => {
    const j = O.journey;
    const items = (j?.items || []).filter((it) => !it.hidden);
    if (!items.length) return "";
    return `
    <section class="section" id="hanh-trinh"><div class="page">
      ${sectionHead({ kicker: j.kicker, title: j.title })}
      <ol class="timeline">
        ${items
          .map(
            (it, i) => `
          <li class="tl-item${i % 2 ? " tl-right" : " tl-left"}${it.current ? " tl-current" : ""}">
            <span class="tl-dot" aria-hidden="true"></span>
            ${fan(it.photos, it.title)}
            ${it.figure ? `<div class="tl-figure" ${rv("zoom")} role="img" aria-label="${esc(it.title)}" style="background-image:url('${esc(it.figure)}')"></div>` : ""}
            <div class="tl-card" ${rv(i % 2 ? "right" : "left")}>
              <span class="tl-when display">${esc(it.when)}</span>
              <h3 class="tl-title">${esc(it.title)}</h3>
              <ul>${it.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
            </div>
          </li>`
          )
          .join("")}
      </ol>
    </div></section>`;
  };

  const Faculty = () => {
    const f = O.faculty;
    return `
    <section class="section" id="khach-moi"><div class="page">
      ${sectionHead({ kicker: f.kicker, title: f.title, intro: f.intro })}
      <div class="expert-list">${f.guests.map((g, i) => (i ? divider("divider expert-divider") : "") + ExpertRow(g, i)).join("")}</div>
      ${O.mystery ? Mystery(O.mystery) : ""}
    </div></section>`;
  };

  const Venue = () => {
    const v = O.venue;
    return `
    <section class="section" id="dia-diem"><div class="page venue">
      <div class="venue-copy" ${rv("left")}>
        <p class="kicker">${esc(v.kicker)}</p>
        <h2 class="display gold-text venue-title">${esc(v.title)}</h2>
        ${divider("divider divider-start")}
        ${v.paragraphs.map((p) => `<p class="venue-text">${esc(p)}</p>`).join("")}
        ${E.venueName ? `<div class="meta venue-address">${I.pin()}<div><span class="accent">${esc(E.venueName)}</span>${E.venueAddress ? `<span class="address">${esc(E.venueAddress)}</span>` : ""}</div></div>` : ""}
        ${v.mapUrl ? `<a class="outline link-button venue-map" href="${esc(v.mapUrl)}" target="_blank" rel="noopener">${esc(v.mapLabel)}</a>` : ""}
      </div>
      ${v.photos.length ? `<div class="venue-photos">${v.photos.map((p, i) => slot(p.image, p.label, { cls: i === 0 ? "venue-photo venue-photo-main" : "venue-photo" }).replace("<div ", `<div ${rv(i === 0 ? "right" : "zoom", 0.1 + i * 0.08)} `)).join("")}</div>` : ""}
    </div></section>`;
  };

  const Tiers = () => {
    const t = O.tiers;
    // thứ tự hiển thị (Diamond ở giữa); thiếu cấu hình thì xếp theo giá
    const list = t.order?.length ? t.order.map((c) => E.tiers.find((e) => e.code === c)).filter(Boolean) : [...E.tiers].sort((a, b) => a.price - b.price);
    return `
    <section class="section" id="hang-ve"><div class="page">
      ${sectionHead({ kicker: t.kicker, title: t.title })}
      <div class="tickets">
        ${list
          .map((e, idx) => {
            const feat = e.code === t.featured;
            const perks = t.perks[e.code] || [];
            const [photo, inset] = t.photos?.[e.code] || t.ticketPhotos || [];
            const off = e.remaining === 0;
            return `
          <article class="tk tk-${e.code.toLowerCase()}${feat ? " featured" : ""}" ${rv(idx % 2 ? "right" : "left", 0.1)}>
            <div class="tk-art" aria-hidden="true">
              <div class="tk-photo"${photo ? ` style="background-image:url('${esc(photo)}')"` : ""}></div>
              <i class="tk-band tk-band-1"></i><i class="tk-band tk-band-2"></i>
              ${inset ? `<div class="tk-inset" style="background-image:url('${esc(inset)}')"></div>` : ""}
              <div class="tk-brand">${SignatureLogo(E.name, "p")}</div>
            </div>
            <div class="tk-main">
              <p class="tk-kicker">${esc(t.ticketKicker || "Workshop Makeup Quốc Tế")}</p>
              <h3 class="display tk-title">Hạng ${esc(e.name)}</h3>
              <p class="tk-area">${esc(e.area)}</p>
              ${perks.length ? `<ul class="tk-perks">${perks.map((p) => `<li>${I.check()}<span>${esc(p)}</span></li>`).join("")}</ul>` : ""}
              <p class="tk-meta"><span>${I.calendar()}${esc(E.date ? timeText() : "Thời gian: đang cập nhật")}</span><span>${I.pin()}${esc(E.venueName || "Địa điểm: đang cập nhật")}</span></p>
            </div>
            <div class="tk-stub">
              <p class="tk-stub-top"><b>${esc(e.code)}</b> · mỗi vé</p>
              <p class="tk-stub-price display">${money(e.price)}</p>
              <div class="tk-stub-name">${SignatureLogo(E.name, "p")}</div>
              <p class="tk-stub-left">${off ? "Đã hết vé" : `Còn ${e.remaining}/${e.quantity} vé`}</p>
              <button class="${feat ? "primary" : "outline"}" data-choose="${e.code}" ${off ? "disabled" : ""}>${off ? "Đã hết vé" : "Đặt vé"}</button>
            </div>
          </article>`;
          })
          .join("")}
      </div>
      ${t.policies?.length ? `<div class="policies" ${rv("up")}>
        <h3 class="footer-title">${esc(t.policiesTitle || "Ưu đãi & điều kiện")}</h3>
        <dl class="policy-list">${t.policies.map((p) => `<div><dt>${esc(p.label)}</dt><dd>${esc(p.text)}</dd></div>`).join("")}</dl>
      </div>` : ""}
    </div></section>`;
  };

  const Booking = () => `
    <section class="section" id="dat-ve"><div class="page">
      ${sectionHead({ kicker: "Đặt vé", title: "Hoàn Tất Đặt Vé" })}
      <div class="booking" ${rv("up")}><section class="card" id="booking-card"></section></div>
    </div></section>`;

  const Footer = () => {
    const f = O.footer;
    return `
    <footer class="footer">
      ${divider("divider divider-footer")}
      <div class="page footer-grid" ${rv("up")}>
        <div>
          <a href="${esc(O.brand.url)}">${logo("footer-logo")}</a>
          ${txt(f.about, "muted small")}
          ${f.address || f.contacts?.length || f.email ? `<ul class="contact">
            ${f.address ? `<li>${I.pin()}<span>${esc(f.address)}</span></li>` : ""}
            ${(f.contacts || [])
              .map((c) => `<li>${I.phone()}<span>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)} · <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></span></li>`)
              .join("")}
            ${f.email ? `<li>${I.mail()}<span>${esc(f.email)}</span></li>` : ""}
          </ul>` : ""}
        </div>
        <div>
          <h4 class="footer-title">Khám phá</h4>
          <ul class="footer-links">${NAV.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join("")}<li><a href="${esc(O.brand.url)}">${esc(O.brand.name)}</a></li></ul>
        </div>
        ${f.partners?.some(Boolean) ? `<div><h4 class="footer-title">Đối tác đồng hành</h4><div class="chips">${f.partners.filter(Boolean).map((p) => `<span class="chip">${esc(p)}</span>`).join("")}</div></div>` : ""}
        ${f.newsletter ? `<div><h4 class="footer-title">Bản tin</h4><p class="muted small">${esc(f.newsletter)}</p></div>` : ""}
      </div>
      ${f.copyright ? `<div class="page footer-bottom"><span class="muted small">${esc(f.copyright)}</span></div>` : ""}
    </footer>`;
  };

  // ---------- booking (giả lập – chưa nối backend) ----------
  const COMMON = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];
  const lev = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  const emailProblem = (raw) => {
    const e = raw.trim().toLowerCase();
    if (!e) return null;
    const at = e.lastIndexOf("@");
    if (at > 0) {
      const dom = e.slice(at + 1);
      if (!COMMON.includes(dom)) {
        const fix = dom.startsWith("gmail.") ? "gmail.com" : COMMON.find((c) => lev(dom, c) <= 2);
        if (fix) return { message: `Email có vẻ gõ nhầm, có phải bạn muốn nhập ${e.slice(0, at + 1) + fix}?`, fix: e.slice(0, at + 1) + fix };
      }
    }
    if (!/^[^@\s]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e)) return { message: "Email chưa đúng định dạng, ví dụ: ten@gmail.com" };
    return null;
  };
  const DEMO_PARTNER_CODES = ["DOITAC", "PARTNER25"]; // mã đối tác demo

  const loadOrders = () => JSON.parse(localStorage.getItem(ORDERS_KEY) || "{}");
  const saveOrder = (o) => {
    const all = loadOrders();
    all[o.id] = o;
    localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
    if (["CHO_THANH_TOAN", "DA_THANH_TOAN"].includes(o.status)) localStorage.setItem(ORDER_KEY, o.id);
    else localStorage.removeItem(ORDER_KEY);
  };
  let order = (() => {
    const id = localStorage.getItem(ORDER_KEY);
    return id ? loadOrders()[id] || null : null;
  })();
  let requestedTier = null;
  let holdTimer = null;

  const card = () => $("#booking-card");
  function renderBooking() {
    clearInterval(holdTimer);
    if (order && order.status === "CHO_THANH_TOAN" && Date.now() > order.holdUntil) {
      order.status = "HET_HAN";
      saveOrder(order);
    }
    if (!order) return renderForm();
    const views = {
      CHO_THANH_TOAN: renderPay,
      DA_PHAT_VE: renderSuccess,
      HET_HAN: () =>
        renderInfo("Đơn đã hết hạn", "Quá thời gian giữ chỗ mà chưa nhận được tiền nên ghế đã được nhả. Nếu bạn đã chuyển khoản, đừng lo: ban tổ chức sẽ kiểm tra và liên hệ."),
      DA_HUY: () => renderInfo("Đơn đã huỷ", "Vé đã được trả lại kho."),
    };
    (views[order.status] || renderForm)();
  }
  const resetOrder = () => {
    order = null;
    localStorage.removeItem(ORDER_KEY);
    renderBooking();
  };

  function renderForm() {
    const firstAvail = E.tiers.find((t) => t.remaining > 0);
    if (!firstAvail) {
      card().innerHTML = `<p class="soldout">Đã hết vé</p>`;
      return;
    }
    const st = { tier: requestedTier || firstAvail.code, partner: null, emailTouched: false };
    card().innerHTML = `
      <form id="order-form" novalidate>
        <h2>Đặt vé</h2>
        <fieldset class="tier-picker"><legend>Hạng vé</legend>
          ${E.tiers
            .map(
              (t) => `<label class="tier-option tier-${t.code.toLowerCase()} tk-${t.code.toLowerCase()}">
              <input type="radio" name="tier" value="${t.code}" ${t.remaining === 0 ? "disabled" : ""}/>
              <span class="tier-name display">Hạng ${esc(t.name)}</span><span class="tier-area">${esc(t.area)}</span>
              <span class="tier-price display">${money(t.price)}</span>${t.remaining === 0 ? `<span class="tier-left">Hết vé</span>` : ""}
            </label>`
            )
            .join("")}
        </fieldset>
        <label>Họ tên<input name="customerName" required placeholder="Nguyễn Văn A" autocomplete="name" /></label>
        <label>Số điện thoại/Zalo<input name="phone" required type="tel" placeholder="0901234567" autocomplete="tel" /></label>
        <label>Email nhận vé<input name="email" required type="email" placeholder="ten@gmail.com" autocomplete="email" /></label>
        <button type="button" class="email-suggest" hidden></button>
        <p class="error field-error" data-err="email" hidden></p>
        <label>Số lượng vé (tối đa ${E.maxPerOrder} vé mỗi đơn)<input name="quantity" required inputmode="numeric" value="1" placeholder="1" /></label>
        <p class="error field-error" data-err="qty" hidden></p>
        ${E.discounts.length ? `<ul class="combo-note" aria-label="Ưu đãi combo">${E.discounts
          .map((d, i) => {
            const n = E.discounts[i + 1];
            return `<li data-pct="${d.percent}">Combo ${n ? `${d.minQuantity} - ${n.minQuantity - 1} vé` : `từ ${d.minQuantity} vé trở lên`}: giảm ${d.percent}%</li>`;
          })
          .join("")}</ul>` : ""}
        <fieldset class="cert-names"><legend>Tên in trên chứng chỉ</legend>
          <p class="cert-hint">Mỗi vé là một người tham dự và một chứng chỉ. Ghi đúng họ tên, có dấu tiếng Việt.</p>
          <div class="cert-list" data-cert-list></div>
          <p class="error field-error" data-err="cert" hidden></p>
        </fieldset>
        ${E.partnerPercent > 0 ? `<label><span class="label-row">Mã đối tác <span class="optional">Không bắt buộc</span></span>
          <input name="partnerCode" placeholder="Nhập mã nếu có" autocomplete="off" maxlength="20" spellcheck="false" /></label>
          <p class="muted small field-note" data-partner="checking" hidden>Đang kiểm tra mã…</p>
          <p class="partner-ok field-note" data-partner="ok" hidden></p>
          <p class="error field-error" data-partner="bad" hidden></p>` : ""}
        <div class="total">
          <span>Tổng tiền<span class="total-discount" hidden></span></span>
          <span class="total-amount"><s hidden></s><strong></strong></span>
        </div>
        <p class="error" data-err="submit" hidden></p>
        <button class="primary" type="submit">Tiếp tục thanh toán</button>
        <p class="muted small demo-note">Bản demo: mã đối tác thử nghiệm <code>DOITAC</code>.</p>
      </form>`;

    const form = $("#order-form");
    const f = (n) => form.elements[n];
    const show = (el, on, text) => {
      if (!el) return;
      el.hidden = !on;
      if (text !== undefined) el.innerHTML = text;
    };

    // Tên in chứng chỉ: mỗi vé một ô. Giữ lại giá trị đã gõ khi đổi số lượng.
    st.certs = [];
    st.certEdited = [];
    const certList = $("[data-cert-list]", form);
    const certInputs = () => [...certList.querySelectorAll('input[name="certName"]')];
    const renderCerts = (n) => {
      if (certInputs().length === n) return;
      certInputs().forEach((inp, i) => (st.certs[i] = inp.value));
      certList.innerHTML = Array.from(
        { length: n },
        (_, i) => `<label class="cert-item"><span class="cert-no">Vé #${i + 1}</span>
          <input name="certName" data-i="${i}" required maxlength="50" autocomplete="${i === 0 ? "name" : "off"}" placeholder="Họ tên người tham dự" value="${esc(st.certs[i] || "")}" /></label>`
      ).join("");
    };
    const certError = (on) => {
      const empty = certInputs().filter((inp) => !inp.value.trim());
      certInputs().forEach((inp) => inp.setAttribute("aria-invalid", on && !inp.value.trim()));
      show($('[data-err="cert"]', form), on && empty.length > 0, `Còn ${empty.length} vé chưa nhập tên in trên chứng chỉ.`);
      return empty;
    };
    certList.addEventListener("input", (e) => {
      if (e.target.name !== "certName") return;
      st.certEdited[+e.target.dataset.i] = true;
      if (!$('[data-err="cert"]', form).hidden) certError(true);
    });
    f("customerName").addEventListener("input", () => {
      const first = certInputs()[0];
      if (first && !st.certEdited[0]) first.value = f("customerName").value;
    });

    const update = () => {
      form.querySelectorAll(".tier-option").forEach((l) => {
        const inp = $("input", l);
        inp.checked = inp.value === st.tier;
        l.classList.toggle("selected", inp.checked);
      });
      const tier = E.tiers.find((t) => t.code === st.tier);
      const raw = f("quantity").value;
      const q = Number(raw);
      const qErr =
        raw === "" ? "" : q < 1 ? "Số lượng tối thiểu là 1 vé" : q > E.maxPerOrder ? `Mỗi đơn tối đa ${E.maxPerOrder} vé` : q > tier.remaining ? `Hạng ${tier.name} không còn đủ ${q} vé` : "";
      const qOk = raw !== "" && !qErr;
      show($('[data-err="qty"]', form), !!qErr, esc(qErr));
      f("quantity").setAttribute("aria-invalid", !!qErr);
      renderCerts(qOk ? q : Math.max(1, certInputs().length));

      // email
      const email = f("email").value.trim();
      const noAt = email !== "" && !email.includes("@");
      const sug = $(".email-suggest", form);
      show(sug, noAt, `${esc(email)}<b>@gmail.com</b>`);
      const prob = noAt ? null : emailProblem(email);
      const errEl = $('[data-err="email"]', form);
      show(errEl, st.emailTouched && !!prob, prob ? esc(prob.message) + (prob.fix ? `<button type="button" class="email-fix">Sửa thành ${esc(prob.fix)}</button>` : "") : "");
      const fixBtn = $(".email-fix", errEl);
      if (fixBtn) fixBtn.onclick = () => ((f("email").value = prob.fix), update());

      // combo / partner
      const partnerOk = st.partner?.state === "ok";
      const combo = qOk ? E.discounts.filter((d) => q >= d.minQuantity).reduce((_, d) => d.percent, 0) : 0;
      const pct = partnerOk ? st.partner.percent : combo;
      const note = $(".combo-note", form);
      if (note) {
        note.classList.toggle("off", partnerOk);
        note.querySelectorAll("li").forEach((li) => li.classList.toggle("active", !partnerOk && combo > 0 && +li.dataset.pct === combo));
      }
      ["checking", "ok", "bad"].forEach((s) => show($(`[data-partner="${s}"]`, form), st.partner?.state === s));
      if (partnerOk)
        $('[data-partner="ok"]', form).innerHTML = `Đã áp dụng mã đối tác: giảm ${st.partner.percent}%${E.discounts.length ? "<span>Mã đối tác không áp dụng cùng ưu đãi combo</span>" : ""}`;
      if (st.partner?.state === "bad") $('[data-partner="bad"]', form).textContent = st.partner.message;

      const subtotal = tier.price * (qOk ? q : 0);
      const total = Math.floor((subtotal * (100 - pct)) / 100);
      show($(".total-discount", form), pct > 0, `Đã giảm ${pct}%`);
      show($(".total-amount s", form), pct > 0, money(subtotal));
      $(".total-amount strong", form).textContent = money(total);

      form.querySelector('[type="submit"]').disabled = !qOk || !!prob || noAt || st.partner?.state === "bad" || st.partner?.state === "checking";
      return { tier, q, total, pct, email };
    };

    form.addEventListener("change", (e) => {
      if (e.target.name === "tier") (st.tier = e.target.value), update();
    });
    f("quantity").addEventListener("input", (e) => ((e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3)), update()));
    f("email").addEventListener("input", update);
    f("email").addEventListener("blur", () => {
      const v = f("email").value.trim();
      if (v && !v.includes("@")) f("email").value = v + "@gmail.com";
      st.emailTouched = true;
      update();
    });
    const sug = $(".email-suggest", form);
    sug.addEventListener("mousedown", (e) => e.preventDefault());
    sug.addEventListener("click", () => ((f("email").value = f("email").value.trim() + "@gmail.com"), update()));

    const pc = f("partnerCode");
    if (pc) {
      const check = () => {
        const code = pc.value.replace(/[\s.-]/g, "").toUpperCase();
        if (!code) return (st.partner = null), update();
        if (st.partner?.code === code) return;
        st.partner = { code, state: "checking" };
        update();
        setTimeout(() => {
          if (st.partner?.code !== code) return;
          st.partner = DEMO_PARTNER_CODES.includes(code)
            ? { code, state: "ok", percent: E.partnerPercent }
            : { code, state: "bad", message: "Mã đối tác không hợp lệ hoặc đã hết lượt sử dụng" };
          update();
        }, 600);
      };
      pc.addEventListener("input", () => {
        pc.value = pc.value.toUpperCase();
        if (st.partner && st.partner.code !== pc.value.replace(/[\s.-]/g, "")) (st.partner = null), update();
      });
      pc.addEventListener("blur", check);
      pc.addEventListener("keydown", (e) => e.key === "Enter" && (e.preventDefault(), check()));
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      st.emailTouched = true;
      const r = update();
      const name = f("customerName").value.trim();
      const phone = f("phone").value.trim();
      const submitErr = $('[data-err="submit"]', form);
      if (!name || !/^0\d{9}$/.test(phone.replace(/\s/g, "")) || !r.email) {
        show(submitErr, true, "Vui lòng nhập đủ họ tên, số điện thoại (10 số) và email.");
        return;
      }
      const missingCert = certError(true);
      if (missingCert.length) {
        show(submitErr, true, "Vui lòng nhập tên in trên chứng chỉ cho tất cả các vé.");
        missingCert[0].focus();
        return;
      }
      const certNames = certInputs().map((inp) => inp.value.trim().replace(/\s+/g, " "));
      // Giới hạn vé theo số điện thoại (bản demo đếm trong localStorage; thật sự phải kiểm tra ở backend)
      const normPhone = phone.replace(/\s/g, "");
      const used = Object.values(loadOrders())
        .filter((o) => o.phone.replace(/\s/g, "") === normPhone && !["DA_HUY", "HET_HAN"].includes(o.status))
        .reduce((n, o) => n + o.quantity, 0);
      if (E.maxPerPhone && used + r.q > E.maxPerPhone) {
        show(submitErr, true, `Mỗi số điện thoại mua tối đa ${E.maxPerPhone} vé (số này đã đặt ${used} vé).`);
        return;
      }
      show(submitErr, false);
      const id = Date.now().toString(36);
      order = {
        id,
        status: "CHO_THANH_TOAN",
        customerName: name,
        phone,
        email: r.email,
        tier: r.tier.code,
        tierName: r.tier.name,
        quantity: r.q,
        certNames,
        amount: r.total,
        discountPercent: r.pct,
        partnerCode: st.partner?.state === "ok" ? st.partner.code : null,
        paymentCode: "SD3" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        holdUntil: Date.now() + E.holdMinutes * 60000,
      };
      r.tier.remaining -= r.q;
      saveOrder(order);
      renderBooking();
      scrollToId("dat-ve");
    });

    update();
  }

  const certNamesList = (o) =>
    o.certNames?.length
      ? `<dt>Tên in chứng chỉ</dt><dd><ol class="cert-names-out">${o.certNames.map((n) => `<li>${esc(n)}</li>`).join("")}</ol></dd>`
      : "";
  const copyBtn = (text, label = "Sao chép") => `<button type="button" class="copy" data-copy="${esc(text)}">${label}</button>`;
  const fmtLeft = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };

  function renderPay() {
    const o = order;
    const hasBank = !!(E.bank && E.bankAccount);
    const qrUrl = hasBank
      ? `https://qr.sepay.vn/img?${new URLSearchParams({ acc: E.bankAccount, bank: E.bank, amount: String(o.amount), des: o.paymentCode, template: "compact" })}`
      : "";
    card().innerHTML = `
      <h2>Chuyển khoản để nhận vé</h2>
      <p class="hold">Giữ chỗ còn <strong id="hold-left">${fmtLeft(o.holdUntil - Date.now())}</strong></p>
      <div class="email-check"><span>Sau khi chuyển khoản theo mã QR bên dưới, bạn đã đặt vé thành công. Vé điện tử sẽ được gửi đến email:</span><strong>${esc(o.email)}</strong></div>
      <div class="pay">
        ${hasBank ? `<div class="qr-box"><img class="qr" src="${qrUrl}" alt="Mã VietQR" /><a class="copy qr-save" href="${qrUrl}" target="_blank" rel="noopener">Tải mã QR</a></div>` : `<div class="qr qr-missing">Chưa cấu hình tài khoản nhận tiền<br/>(placeholder mã QR)</div>`}
        <div class="pay-info">
          <span class="label">Nội dung chuyển khoản</span>
          <div class="code-row"><strong class="paycode">${esc(o.paymentCode)}</strong>${copyBtn(o.paymentCode)}</div>
          <dl>
            <dt>Số tiền</dt><dd><span class="price">${money(o.amount)}</span> ${copyBtn(String(o.amount))}${
      o.discountPercent > 0 ? `<span class="muted small combo-paid">Đã giảm ${o.discountPercent}% ${o.partnerCode ? "mã đối tác" : "combo"}</span>` : ""
    }</dd>
            ${hasBank ? `<dt>Ngân hàng</dt><dd>${esc(E.bank)}</dd><dt>Số tài khoản</dt><dd>${esc(E.bankAccount)} ${copyBtn(E.bankAccount)}</dd>` : ""}
            ${E.accountName ? `<dt>Chủ tài khoản</dt><dd>${esc(E.accountName)}</dd>` : ""}
            <dt>Vé</dt><dd>${o.quantity} vé ${esc(o.tierName)}</dd>
            ${certNamesList(o)}
          </dl>
        </div>
      </div>
      <p class="muted small">Vui lòng <b>giữ nguyên nội dung chuyển khoản</b> để hệ thống tự động cập nhật và xuất vé.</p>
      <p class="waiting"><i></i> Đang chờ tiền về, trang sẽ tự cập nhật…</p>
      <button class="outline demo-pay" type="button">[Demo] Giả lập đã chuyển khoản</button>
      <button class="ghost" type="button" data-cancel>Huỷ đơn</button>`;
    holdTimer = setInterval(() => {
      const left = o.holdUntil - Date.now();
      const el = $("#hold-left");
      if (el) el.textContent = fmtLeft(left);
      if (left <= 0) renderBooking();
    }, 1000);
    $("[data-cancel]", card()).onclick = () => {
      const t = E.tiers.find((x) => x.code === o.tier);
      if (t) t.remaining += o.quantity;
      o.status = "DA_HUY";
      saveOrder(o);
      renderBooking();
    };
    $(".demo-pay", card()).onclick = () => {
      card().innerHTML = `<div class="center"><p class="waiting"><i></i> Đã nhận tiền, đang phát vé…</p></div>`;
      setTimeout(() => {
        o.status = "DA_PHAT_VE";
        saveOrder(o);
        renderBooking();
      }, 1500);
    };
  }

  function renderSuccess() {
    const o = order;
    card().innerHTML = `
      <div class="center">
        <div class="check">✓</div>
        <h2>Đặt vé thành công</h2>
        <p class="muted">Đơn ${esc(o.paymentCode)} · ${o.quantity} vé ${esc(o.tierName)} · ${money(o.amount)}</p>
        <p class="success-mail">Vé điện tử (mã QR) đang được gửi tới <strong>${esc(o.email)}</strong>.</p>
        ${o.certNames?.length ? `<dl class="cert-summary">${certNamesList(o)}</dl>` : ""}
        <div class="spam-tip"><strong>Không thấy email vé trong Hộp thư đến?</strong>
          <ol>
            <li>Mở mục <b>Spam</b> (Thư rác) và mục <b>Quảng cáo</b> (Promotions) trong hộp thư.</li>
            <li>Hoặc gõ vào ô tìm kiếm: <code>Vé ${esc(E.name)}</code></li>
            <li>Thấy thư trong Spam thì bấm <b>Không phải thư rác</b> để lần sau nhận đúng hộp thư.</li>
          </ol>
        </div>
        <button class="ghost" data-reset>Mua thêm vé</button>
      </div>`;
    $("[data-reset]", card()).onclick = resetOrder;
  }

  function renderInfo(title, text) {
    card().innerHTML = `<div class="center"><h2>${esc(title)}</h2><p class="muted">${esc(text)}</p><button class="ghost" data-reset>Đặt lại</button></div>`;
    $("[data-reset]", card()).onclick = resetOrder;
  }

  // ---------- mount ----------
  document.getElementById("root").innerHTML =
    Nav() + Hero() + `<main>${About()}${Legacy()}${Journey()}${Faculty()}${Venue()}${Tiers()}${Booking()}</main>` + Footer();
  renderBooking();
  initBackground();
  initScrollReveal();


  // ---------- Nền ảnh ngẫu nhiên ----------
  // Ảnh sự kiện nhỏ, đã làm mờ, xoay và rải ngẫu nhiên trên toàn trang.
  // Mỗi lượt vào trang có "hạt giống" ngẫu nhiên riêng → mỗi lần là một bản khác;
  // khi đổi kích thước cửa sổ thì xếp lại theo cùng hạt giống nên không nhảy lung tung.
  function initBackground() {
    const B = O.background;
    if (!B?.images?.length) return;
    const root = document.getElementById("root");
    const layer = document.createElement("div");
    layer.id = "bg-scatter";
    layer.setAttribute("aria-hidden", "true");
    document.body.prepend(layer);
    const seed = (Math.random() * 2 ** 32) >>> 0;
    const mulberry32 = (a) => () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    let lastW = 0, lastH = 0;
    const layout = () => {
      const W = document.documentElement.clientWidth;
      const H = Math.ceil(root.getBoundingClientRect().height);
      if (W === lastW && Math.abs(H - lastH) < 150) return;
      lastW = W; lastH = H;
      const rnd = mulberry32(seed);
      const R = (a, b) => a + rnd() * (b - a);
      const small = W < 700;
      const cell = small ? B.cell * 0.7 : B.cell;
      const [minS, maxS] = small ? B.size.map((v) => v * 0.75) : B.size;
      // xáo trộn danh sách ảnh, dùng lần lượt để ảnh cạnh nhau ít trùng
      const pool = [...B.images];
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      let k = 0;
      const html = [];
      for (let y = 0; y < H; y += cell)
        for (let x = -cell * 0.3; x < W; x += cell) {
          if (rnd() > B.fill) continue;
          const w = R(minS, maxS);
          const left = x + R(0, cell - w * 0.6);
          const top = y + R(0, cell * 0.7);
          const edge = Math.min(1, Math.abs(left + w / 2 - W / 2) / (W / 2)); // 0 = giữa, 1 = mép
          const op = R(B.opacity[0], B.opacity[1]) * (0.35 + 0.65 * edge);
          const rot = R(-B.rotate, B.rotate);
          const blur = R(0, 1.5).toFixed(1);
          html.push(`<img src="${pool[k++ % pool.length]}" alt="" loading="lazy" decoding="async" style="left:${left.toFixed(0)}px;top:${top.toFixed(0)}px;width:${w.toFixed(0)}px;--r:${rot.toFixed(1)}deg;--o:${op.toFixed(3)};filter:blur(${blur}px) grayscale(.15)">`);
        }
      layer.style.height = H + "px";
      layer.innerHTML = html.join("");
    };
    layout();
    let t;
    const later = () => (clearTimeout(t), (t = setTimeout(layout, 200)));
    addEventListener("resize", later);
    new ResizeObserver(later).observe(root);
  }

  // ---------- Hiệu ứng theo cuộn ----------
  // Tiến độ p (0 → 1) gắn trực tiếp với vị trí cuộn:
  //  p = 0 khi phần tử vừa ló khỏi mép dưới màn hình,
  //  p = 1 khi tâm phần tử chạm giữa màn hình → lúc đó mới vào đúng vị trí.
  // Cuộn ngược lên thì nội dung lùi ra lại.
  function initScrollReveal() {
    const els = [...document.querySelectorAll("[data-reveal]")];
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("reveal-on");
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let geo = []; // vị trí gốc (không tính transform) của từng phần tử
    let maxScroll = 0;

    // Đo vị trí thật: tạm tắt transform để không bị lệch bởi hiệu ứng đang chạy
    const measure = () => {
      root.classList.add("reveal-measure");
      const y = scrollY;
      geo = els.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + y, height: r.height };
      });
      root.classList.remove("reveal-measure");
      maxScroll = root.scrollHeight - innerHeight;
    };

    const update = () => {
      ticking = false;
      const vh = innerHeight;
      const y = scrollY;
      els.forEach((el, i) => {
        const g = geo[i];
        const h = Math.min(g.height, vh * 0.7); // phần tử rất cao: không bắt cuộn quá lâu
        const docCenter = g.top + h / 2;
        let p;
        if (docCenter < vh * 0.85) p = 1; // đã nằm trong màn hình đầu tiên → hiện bằng hiệu ứng mở đầu
        else {
          const center = docCenter - y; // tâm phần tử so với khung nhìn
          const start = vh + h / 2; // vừa ló khỏi mép dưới
          const end = Math.max(vh / 2, docCenter - maxScroll); // giữa màn hình (hoặc đáy trang nếu không tới được)
          p = end >= start ? 1 : (start - center) / (start - end);
          const d = +el.dataset.delay || 0;
          p = (p - d) / (1 - d);
        }
        const v = Math.round(ease(Math.min(1, Math.max(0, p))) * 1000) / 1000;
        if (v !== el._p) {
          el._p = v;
          el.style.setProperty("--p", v);
        }
      });
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) (ticking = true), requestAnimationFrame(update);
    };
    const remeasure = () => (measure(), update());
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", remeasure);
    addEventListener("load", remeasure); // font/ảnh tải xong làm đổi chiều cao
    new ResizeObserver(() => requestAnimationFrame(remeasure)).observe(document.body);
    remeasure();
    requestAnimationFrame(() => root.classList.add("reveal-ready"));
  }


  document.addEventListener("click", async (e) => {
    const go = e.target.closest("[data-go]");
    if (go) return scrollToId(go.dataset.go);

    const choose = e.target.closest("[data-choose]");
    if (choose) {
      requestedTier = choose.dataset.choose;
      if (!order || !["CHO_THANH_TOAN"].includes(order.status)) {
        if (order) order = null;
        renderBooking();
      }
      return scrollToId("dat-ve");
    }

    const more = e.target.closest(".more");
    if (more) {
      const open = more.getAttribute("aria-expanded") !== "true";
      more.setAttribute("aria-expanded", open);
      more.textContent = open ? "Thu gọn" : "Xem thêm";
      more.closest(".expert-info").querySelectorAll("[data-extra]").forEach((li) => (li.hidden = !open));
      return;
    }

    const cp = e.target.closest("[data-copy]");
    if (cp) {
      try {
        await navigator.clipboard.writeText(cp.dataset.copy);
        const old = cp.textContent;
        cp.textContent = "Đã chép ✓";
        setTimeout(() => (cp.textContent = old), 1500);
      } catch {}
    }
  });
})();
