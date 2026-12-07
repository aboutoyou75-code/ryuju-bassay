const SITE_CONFIG = {
  // 変更する際はHTML側のフォールバックURLも同時に更新してください。
  phone: "090-2014-7439",
  lineUrl: "https://lin.ee/TZgVX8v",
  email: "ryuzyuchop@gmail.com"
};


// GA4 / GTMを運用側で有効化した場合にのみ、個人情報を含まない操作イベントを送ります。
// LINE/メールを開いた操作は、問い合わせ成立とは異なります。
const trackInteraction = (eventName, method = "", placement = "") => {
  const eventParams = { contact_method: method };
  if (placement) eventParams.cta_placement = placement;
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, eventParams);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...eventParams });
  }
};

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("a[data-line-link],a[data-phone-link],a[data-mail-link]");
  if (!link) return;
  const method = link.hasAttribute("data-line-link") ? "line" :
    link.hasAttribute("data-phone-link") ? "phone" : "email";
  trackInteraction("contact_intent", method);
});

const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const phoneHref = SITE_CONFIG.phone ? SITE_CONFIG.phone.replace(/[^\d+]/g, "") : "";

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
      navToggle.focus();
    }
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    }
  });
}

document.querySelectorAll("[data-phone-link]").forEach((link) => {
  if (!(link instanceof HTMLAnchorElement)) return;
  if (SITE_CONFIG.phone) {
    link.href = `tel:${phoneHref}`;
  } else {
    link.href = "#estimate-form";
    link.setAttribute("title", "電話番号をSITE_CONFIGに設定してください");
  }
});

document.querySelectorAll("[data-line-link]").forEach((link) => {
  if (!(link instanceof HTMLAnchorElement)) return;
  if (SITE_CONFIG.lineUrl) {
    link.href = SITE_CONFIG.lineUrl;
    link.target = "_blank";
    link.rel = "noopener";
  } else {
    link.href = "#estimate-form";
    link.setAttribute("title", "LINE URLをSITE_CONFIGに設定してください");
  }
});

const form = document.querySelector("[data-estimate-form]");
const resultPanel = document.querySelector("[data-contact-result]");
const messageOutput = document.querySelector("[data-message-output]");
const copyMessageButton = document.querySelector("[data-copy-message]");
const mailMessageButton = document.querySelector("[data-mail-message]");
const copyPhoneButton = document.querySelector("[data-copy-phone]");
let latestConsultationMessage = "";

const copyText = async (text) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const fallbackTextarea = document.createElement("textarea");
  fallbackTextarea.value = text;
  fallbackTextarea.setAttribute("readonly", "");
  fallbackTextarea.style.position = "fixed";
  fallbackTextarea.style.inset = "0 auto auto 0";
  fallbackTextarea.style.opacity = "0";
  document.body.appendChild(fallbackTextarea);
  fallbackTextarea.focus();
  fallbackTextarea.select();
  document.execCommand("copy");
  fallbackTextarea.remove();
};

const buildConsultationMessage = (data) => {
  const lines = [
    "竜樹伐採への概算見積相談",
    "",
    `お名前: ${data.get("name") || ""}`,
    `連絡先: ${data.get("contact") || ""}`,
    `現場住所または市町村: ${data.get("address") || ""}`,
    `木の本数: ${data.get("count") || ""}`,
    `処分希望: ${data.get("disposal") || ""}`,
    `周辺状況: ${data.get("risk") || ""}`,
    "",
    "お困りごと:",
    `${data.get("message") || ""}`,
    "",
    "写真はこの画面から自動送信されません。LINEまたはメール送信時に写真を添付して送ります。"
  ];

  return lines.join("\n");
};

if (form instanceof HTMLFormElement) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    latestConsultationMessage = buildConsultationMessage(data);
    trackInteraction("consultation_draft_created", "form");

    if (messageOutput instanceof HTMLTextAreaElement) {
      messageOutput.value = latestConsultationMessage;
    }

    if (resultPanel instanceof HTMLElement) {
      resultPanel.hidden = false;
      resultPanel.focus({ preventScroll: true });
      resultPanel.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
    }
  });
}

if (copyMessageButton instanceof HTMLButtonElement) {
  copyMessageButton.addEventListener("click", () => {
    if (!latestConsultationMessage) return;

    copyText(latestConsultationMessage).then(() => {
      copyMessageButton.textContent = "コピーしました";
      window.setTimeout(() => {
        copyMessageButton.textContent = "相談内容をコピー";
      }, 1800);
    }).catch(() => {
      alert(latestConsultationMessage);
    });
  });
}

if (mailMessageButton instanceof HTMLButtonElement) {
  if (SITE_CONFIG.email) {
    mailMessageButton.addEventListener("click", () => {
      if (!latestConsultationMessage) return;
      const subject = encodeURIComponent("竜樹伐採への概算見積相談");
      const body = encodeURIComponent(latestConsultationMessage);
      trackInteraction("contact_intent", "email");
      window.location.href = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`;
    });
  } else {
    mailMessageButton.disabled = true;
    mailMessageButton.setAttribute("title", "送信先メールをSITE_CONFIGに設定してください");
  }
}

if (copyPhoneButton instanceof HTMLButtonElement) {
  if (SITE_CONFIG.phone) {
    copyPhoneButton.addEventListener("click", () => {
      copyText(SITE_CONFIG.phone).then(() => {
        copyPhoneButton.textContent = "電話番号をコピーしました";
        window.setTimeout(() => {
          copyPhoneButton.textContent = "電話番号をコピー";
        }, 1800);
      }).catch(() => {
        alert(SITE_CONFIG.phone);
      });
    });
  } else {
    copyPhoneButton.disabled = true;
    copyPhoneButton.setAttribute("title", "電話番号をSITE_CONFIGに設定してください");
  }
}


// Google アナリティクス（GA4）[竜樹伐採 公式サイト]
// 測定 ID: G-B3BPZ2SNN5
(function () {
  var GA_MEASUREMENT_ID = "G-B3BPZ2SNN5";
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;
  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID);
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_MEASUREMENT_ID;
  document.head.appendChild(script);
})();

// Article-only LINE actions. Existing service pages and contact settings stay unchanged.
(function addGuideLineActions() {
  if (!/^\/guides\/(?:[^/]+\/)?(?:index\.html)?$/.test(location.pathname)) return;
  const main = document.querySelector("main");
  if (!main || main.querySelector(".guide-line-actions")) return;

  // This short link resolves to the verified business LINE @498yeapp and
  // offers a QR code on desktop. LINE's prefilled chat works on iOS/Android.
  const friendUrl = "https://lin.ee/thISnveh";
  const isLineMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const estimateUrl = isLineMobile
    ? "https://line.me/R/oaMessage/%40498yeapp/?" +
      encodeURIComponent("写真で概算見積をお願いします")
    : friendUrl;

  function action(label, kind, buttonClass, placement) {
    const link = document.createElement("a");
    link.href = kind === "estimate" ? estimateUrl : friendUrl;
    link.textContent = label;
    if (buttonClass) link.className = "button " + buttonClass;
    link.addEventListener("click", () => {
      // Button clicks express intent. They do not count as chats or new friends.
      trackInteraction(kind === "estimate" ? "guide_line_estimate_click" : "guide_line_add_click", "line", placement);
    });
    return link;
  }

  const style = document.createElement("style");
  style.textContent = `
    .guide-line-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
    .reading-end.guide-line-end .guide-line-actions .button{white-space:normal;text-align:center;min-height:46px}
    @media(max-width:680px){
      .reading-end.guide-line-end .guide-line-actions{display:grid;grid-template-columns:minmax(0,1fr)}
    }
    @media(max-width:600px){
      .mobile-cta.guide-line-bar{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 44px}
      .mobile-cta.guide-line-bar a{white-space:nowrap}
    }`;
  document.head.appendChild(style);

  let end = main.querySelector(".reading-end");
  if (!end) {
    end = document.createElement("section");
    end.className = "reading-end";
    const copy = document.createElement("div");
    const title = document.createElement("h2");
    title.textContent = "伐採のご相談・お見積";
    const description = document.createElement("p");
    description.textContent = "木全体と周りの写真、市町村をLINEでお送りください。";
    copy.append(title, description);
    end.appendChild(copy);
    main.appendChild(end);
  }
  end.classList.add("guide-line-end");
  const actions = document.createElement("div");
  actions.className = "guide-line-actions";
  actions.append(action("写真を送って概算見積", "estimate", "primary", "article_end"),
    action("LINE友だち追加", "add", "secondary", "article_end"));
  const oldAction = end.querySelector("a[data-line-link]")?.parentElement;
  if (oldAction?.parentElement === end) oldAction.replaceWith(actions);
  else end.appendChild(actions);

  const bar = document.querySelector(".mobile-cta");
  if (bar) {
    const phone = bar.querySelector("[data-phone-link]");
    bar.classList.add("guide-line-bar");
    bar.replaceChildren(action("写真見積", "estimate", "", "mobile_bar"),
      action("LINE友だち追加", "add", "", "mobile_bar"));
    if (phone) bar.appendChild(phone);
  }
})();
