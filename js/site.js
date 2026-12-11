(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  const page = document.body.dataset.page;

  if (page && nav) {
    nav.querySelectorAll("a[data-nav]").forEach((link) => {
      if (link.dataset.nav === page) link.setAttribute("aria-current", "page");
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 4);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.querySelectorAll("[data-roles]").forEach((root) => {
    const buttons = [...root.querySelectorAll(".role-btn")];
    const panels = [...root.querySelectorAll(".role-panel")];
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.role;
        buttons.forEach((item) => {
          const selected = item === button;
          item.setAttribute("aria-selected", selected ? "true" : "false");
        });
        panels.forEach((panel) => {
          const on = panel.dataset.role === id;
          panel.classList.toggle("hidden", !on);
          if (on) replay(panel, "from-left");
        });
      });
    });
  });

  document.querySelectorAll("[data-filters]").forEach((root) => {
    const buttons = [...root.querySelectorAll(".filter-btn")];
    const cards = [...document.querySelectorAll("[data-kind]")];
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        buttons.forEach((item) => item.setAttribute("aria-pressed", item === button ? "true" : "false"));
        const kind = button.dataset.filter;
        cards.forEach((card) => {
          const show = kind === "all" || card.dataset.kind.split(" ").includes(kind);
          card.classList.toggle("hidden", !show);
        });
      });
    });
  });

  const params = new URLSearchParams(window.location.search);
  const interest = params.get("interest");
  const role = params.get("role");
  document.querySelectorAll("[data-prefill='interest']").forEach((select) => {
    if (interest && [...select.options].some((option) => option.value === interest)) {
      select.value = interest;
    }
  });
  document.querySelectorAll("[data-prefill='role']").forEach((input) => {
    if (role) input.value = role;
  });

  document.querySelectorAll("form[data-form]").forEach((form) => {
    const note = document.createElement("p");
    note.className = "send-note";
    note.hidden = true;
    form.append(note);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      let valid = true;
      form.querySelectorAll("[required]").forEach((field) => {
        const wrap = field.closest(".field");
        const value = field.value.trim();
        let ok = value.length > 0;
        if (field.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        if (wrap) wrap.classList.toggle("invalid", !ok);
        if (!ok) valid = false;
      });
      if (!valid) {
        const first = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
        if (first) first.focus();
        return;
      }
      const data = Object.fromEntries(new FormData(form).entries());
      const interest = form.querySelector("[name='interest']");
      if (interest && interest.selectedOptions && interest.selectedOptions[0]) {
        data.interestLabel = interest.selectedOptions[0].textContent.trim();
      }
      const button = form.querySelector("[type='submit']");
      const previous = button ? button.textContent : "";
      note.hidden = true;
      if (button) {
        button.disabled = true;
        button.textContent = "Sending…";
      }
      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ form: form.dataset.form, ...data }),
        });
        if (!response.ok) throw new Error("send failed");
        form.classList.add("hidden");
        const success = form.parentElement.querySelector(".form-success");
        if (success) {
          success.classList.add("show");
          const name = success.querySelector("[data-name]");
          if (name) name.textContent = data.name || "there";
          success.focus();
        }
      } catch {
        note.textContent = "We could not send that just now. Email connect@observeri.com and we will reply within one business day.";
        note.hidden = false;
        if (button) {
          button.disabled = false;
          button.textContent = previous;
        }
      }
    });
  });

  const cookie = document.querySelector(".cookie");
  if (cookie) {
    const stored = localStorage.getItem("observeri-cookie");
    if (!stored) cookie.classList.remove("hidden");
    const save = (value) => {
      localStorage.setItem("observeri-cookie", JSON.stringify(value));
      cookie.classList.add("hidden");
    };
    cookie.querySelector("[data-cookie='accept']")?.addEventListener("click", () => {
      save({ essential: true, analytics: true });
    });
    cookie.querySelector("[data-cookie='reject']")?.addEventListener("click", () => {
      save({ essential: true, analytics: false });
    });
    const panel = cookie.querySelector(".cookie-panel");
    cookie.querySelector("[data-cookie='customize']")?.addEventListener("click", () => {
      panel?.classList.toggle("hidden");
    });
    cookie.querySelector("[data-cookie='save']")?.addEventListener("click", () => {
      const analytics = cookie.querySelector("#analytics");
      save({ essential: true, analytics: Boolean(analytics && analytics.checked) });
    });
  }

  const guideToggle = document.querySelector(".guide-toggle");
  const guide = document.querySelector(".guide");
  const log = document.querySelector(".guide-log");
  const answers = {
    engagement:
      "A typical first engagement is a six-week strategy sprint: a portfolio of use cases, a value and cost view, a governance baseline, and a decision for the board on what to fund, pause, or stop.",
    fit:
      "If leadership is still choosing where AI belongs, start with strategy. If tools are already in use without rules, start with responsible AI. If pilots cannot reach production, start with data readiness or the operating model. If the use case should be built, start with AI agents.",
    start:
      "Use Start a briefing. Tell us the decision you need in the next quarter. We reply within one business day with a proposed scope, team shape, and whether a shorter diagnostic is enough."
  };
  if (guideToggle && guide && log) {
    guideToggle.addEventListener("click", () => {
      const open = guide.classList.toggle("hidden") === false;
      guideToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".guide-prompts button").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.q;
        const question = document.createElement("div");
        question.className = "bubble user";
        question.textContent = button.textContent;
        const answer = document.createElement("div");
        answer.className = "bubble";
        answer.textContent = answers[key];
        log.append(question, answer);
        log.scrollTop = log.scrollHeight;
      });
    });
  }

  document.querySelectorAll("[data-workflow]").forEach((root) => {
    const buttons = [...root.querySelectorAll("[data-step]")];
    const panels = [...root.querySelectorAll("[data-step-panel]")];
    const show = (id) => {
      buttons.forEach((button) => {
        button.setAttribute("aria-pressed", button.dataset.step === id ? "true" : "false");
      });
      panels.forEach((panel) => {
        const on = panel.dataset.stepPanel === id;
        panel.classList.toggle("hidden", !on);
        if (on) replay(panel, "from-right");
      });
    };
    buttons.forEach((button) => {
      button.addEventListener("click", () => show(button.dataset.step));
    });
  });

  const chevron = () => {
    const mark = document.createElement("span");
    mark.className = "fold-chevron";
    mark.setAttribute("aria-hidden", "true");
    return mark;
  };

  const foldFrom = (label, nodes, plain) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "fold-btn";
    button.setAttribute("aria-expanded", "false");
    const text = document.createElement("span");
    if (typeof label === "string") text.textContent = label;
    else text.append(label);
    button.append(text, chevron());
    const inner = document.createElement("div");
    inner.className = "fold-inner";
    nodes.forEach((node) => inner.append(node));
    const panel = document.createElement("div");
    panel.className = "fold-panel";
    panel.append(inner);
    const fold = document.createElement("div");
    fold.className = plain ? "fold plain" : "fold";
    fold.append(button, panel);
    return fold;
  };

  const replay = (node, name) => {
    node.classList.remove(name);
    void node.offsetWidth;
    node.classList.add(name);
  };

  const paint = (panel, open) => {
    panel.classList.toggle("open", open);
    panel.toggleAttribute("inert", !open);
  };

  document.querySelectorAll(".role-panel").forEach((panel) => {
    const help = [...panel.querySelectorAll(".kicker")].find((item) => /how we help/i.test(item.textContent));
    const answer = help && help.nextElementSibling;
    if (!help || !answer) return;
    help.remove();
    panel.append(foldFrom("How we help", [answer], true));
  });

  document.querySelectorAll("article.service").forEach((article) => {
    const heading = article.querySelector("h2");
    if (!heading) return;
    const label = document.createElement("span");
    const eyebrow = article.querySelector(".eyebrow");
    if (eyebrow) {
      const small = document.createElement("small");
      small.textContent = eyebrow.textContent.trim();
      label.append(small);
      eyebrow.remove();
    }
    const title = document.createElement("strong");
    title.textContent = heading.textContent.trim();
    label.append(title);
    heading.remove();
    article.append(foldFrom(label, [...article.childNodes], true));
  });

  document.querySelectorAll("[data-card-fold] > .card").forEach((card) => {
    if (card.tagName === "A") return;
    const heading = card.querySelector("h3");
    if (!heading) return;
    const label = document.createElement("span");
    const kicker = card.querySelector(".kicker");
    if (kicker) {
      const small = document.createElement("small");
      small.textContent = kicker.textContent.trim();
      label.append(small);
      kicker.remove();
    }
    const title = document.createElement("strong");
    title.textContent = heading.textContent.trim();
    label.append(title);
    heading.remove();
    card.append(foldFrom(label, [...card.childNodes], true));
  });

  document.querySelectorAll("article.job").forEach((job) => {
    const extra = [...job.children].filter((node) => !node.classList.contains("job-top"));
    if (!extra.length) return;
    job.append(foldFrom("The work", extra, true));
  });

  document.querySelectorAll("[data-collapse]").forEach((root) => {
    [...root.querySelectorAll(":scope > h2")].forEach((heading) => {
      const nodes = [];
      let next = heading.nextElementSibling;
      while (next && next.tagName !== "H2" && !next.hasAttribute("data-keep")) {
        const following = next.nextElementSibling;
        nodes.push(next);
        next = following;
      }
      heading.replaceWith(foldFrom(heading.textContent.trim(), nodes, false));
    });
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".fold-btn");
    if (!button) return;
    const panel = button.nextElementSibling;
    if (!panel || !panel.classList.contains("fold-panel")) return;
    const open = button.getAttribute("aria-expanded") !== "true";
    const group = button.closest("[data-accordion]");
    if (group && open) {
      group.querySelectorAll(".fold-btn").forEach((item) => {
        if (item === button) return;
        item.setAttribute("aria-expanded", "false");
        const other = item.nextElementSibling;
        if (other && other.classList.contains("fold-panel")) paint(other, false);
      });
    }
    button.setAttribute("aria-expanded", open ? "true" : "false");
    paint(panel, open);
  });

  const openHashed = () => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    const fold = target && (target.classList.contains("fold") ? target : target.querySelector(".fold"));
    const button = fold && fold.querySelector(".fold-btn");
    const panel = button && button.nextElementSibling;
    if (!button || !panel) return;
    button.setAttribute("aria-expanded", "true");
    paint(panel, true);
  };
  openHashed();
  window.addEventListener("hashchange", openHashed);

  document.querySelectorAll("[data-stats]").forEach((root) => {
    const buttons = [...root.querySelectorAll("[data-stat]")];
    const panels = [...root.querySelectorAll("[data-stat-panel]")];
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.stat;
        const wasOpen = button.getAttribute("aria-expanded") === "true";
        buttons.forEach((item) => item.setAttribute("aria-expanded", "false"));
        panels.forEach((panel) => paint(panel, false));
        if (wasOpen) return;
        button.setAttribute("aria-expanded", "true");
        const panel = panels.find((item) => item.dataset.statPanel === id);
        if (panel) paint(panel, true);
      });
    });
  });

  document.querySelectorAll("[data-moves]").forEach((root) => {
    const buttons = [...root.querySelectorAll("[data-move]")];
    const panels = [...root.querySelectorAll("[data-move-panel]")];
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.move;
        const wasOpen = button.getAttribute("aria-pressed") === "true";
        buttons.forEach((item) => item.setAttribute("aria-pressed", "false"));
        panels.forEach((panel) => paint(panel, false));
        if (wasOpen) return;
        button.setAttribute("aria-pressed", "true");
        const panel = panels.find((item) => item.dataset.movePanel === id);
        if (panel) paint(panel, true);
      });
    });
  });

  document.querySelectorAll("[data-side]").forEach((root) => {
    const buttons = [...root.querySelectorAll("[data-side-item]")];
    const panels = [...root.querySelectorAll("[data-side-panel]")];
    const empty = root.querySelector("[data-side-empty]");
    const show = (id) => {
      buttons.forEach((button) => {
        button.setAttribute("aria-pressed", button.dataset.sideItem === id ? "true" : "false");
      });
      panels.forEach((panel) => {
        const on = panel.dataset.sidePanel === id;
        panel.classList.toggle("hidden", !on);
        if (on) replay(panel, "slide-play");
      });
      if (empty) empty.classList.add("hidden");
    };
    buttons.forEach((button) => {
      button.addEventListener("click", () => show(button.dataset.sideItem));
    });
  });

  document.querySelectorAll(".fold-panel").forEach((panel) => {
    panel.toggleAttribute("inert", !panel.classList.contains("open"));
  });

  document.querySelectorAll("[data-apply]").forEach((button) => {
    button.addEventListener("click", () => {
      const form = document.querySelector("#apply");
      const roleInput = document.querySelector("[data-prefill='role']");
      if (roleInput) roleInput.value = button.dataset.apply;
      if (form) {
        form.classList.remove("hidden");
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        const name = form.querySelector("input[name='name']");
        if (name) name.focus();
      }
    });
  });
})();
