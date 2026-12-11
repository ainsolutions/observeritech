(function () {
  var core = [
    "Observeri",
    "AI consultancy",
    "AI consulting",
    "artificial intelligence advisory",
    "AI strategy consulting",
    "responsible AI",
    "AI governance consulting",
    "generative AI adoption",
    "AI operating model",
    "AI agent development",
    "enterprise AI agents"
  ];

  var pages = {
    home: {
      title: "Observeri — AI Consultancy for Boards and Operating Teams",
      description: "Observeri advises leadership teams on where artificial intelligence creates value, how to adopt it, and how to govern it. We also develop the AI agents those decisions call for.",
      keywords: ["board AI advisory", "enterprise AI strategy", "AI investment portfolio", "AI value case", "AI readiness", "EU AI Act consulting", "AI productivity", "AI adoption", "AI customer service", "AI agent development", "enterprise AI agents"]
    },
    services: {
      title: "AI Consulting Services — Observeri",
      description: "Observeri advisory services for AI strategy, generative AI adoption, operating models, responsible AI, data readiness, pilot assurance, workforce change, and AI agent development.",
      keywords: ["AI consulting services", "generative AI consulting", "AI centre of excellence", "EU AI Act readiness", "ISO 42001 consulting", "AI build versus buy", "AI pilot assurance", "AI workforce change", "AI agent development", "custom AI agents"]
    },
    industries: {
      title: "Industries — Observeri AI Consultancy",
      description: "How Observeri advises financial services, healthcare, energy, the public sector, retail, and professional services on artificial intelligence.",
      keywords: ["AI consulting financial services", "AI consulting healthcare", "AI consulting energy", "public sector AI advisory", "retail AI consulting", "professional services AI"]
    },
    approach: {
      title: "Approach — Observeri AI Consultancy",
      description: "How an Observeri AI consulting engagement runs: discover, design, mobilise, and govern, with a decision at the end of each stage.",
      keywords: ["AI consulting approach", "AI engagement workflow", "AI strategy sprint", "AI diagnostic", "AI governance cadence", "AI mobilisation"]
    },
    insights: {
      title: "Insights — Observeri AI Consultancy",
      description: "Notes from Observeri on AI value cases, governing generative AI, and the operating model a leadership team needs in the first two quarters.",
      keywords: ["AI consulting insights", "AI value case", "generative AI governance", "AI operating model design"]
    },
    "insight-value": {
      title: "Write the value case before the vendor shortlist — Observeri",
      description: "Why an AI value case should be written before a vendor shortlist, and what belongs on that page.",
      type: "article",
      keywords: ["AI value case", "AI vendor selection", "AI business case", "AI investment decision"]
    },
    "insight-governance": {
      title: "Govern generative AI without stopping the work — Observeri",
      description: "A practical view of governing generative AI: classification, data rules, human review, and a stop condition teams can follow.",
      type: "article",
      keywords: ["generative AI governance", "EU AI Act readiness", "AI use case classification", "human oversight AI", "responsible generative AI"]
    },
    "insight-operating-model": {
      title: "The first two quarters of an AI operating model — Observeri",
      description: "What an AI operating model needs in its first two quarters: decision rights, a thin centre, and a forum that can stop a use case.",
      type: "article",
      keywords: ["AI operating model", "AI centre of excellence", "AI decision rights", "AI governance forum"]
    },
    about: {
      title: "About — Observeri AI Consultancy",
      description: "Observeri advises leadership teams on where artificial intelligence belongs, and develops the AI agents a use case needs when the decision is to build.",
      keywords: ["about Observeri", "AI advisory practice", "AI consulting firm", "leadership AI advice"]
    },
    team: {
      title: "How the work is staffed — Observeri",
      description: "Observeri staffs AI consulting engagements by practice: strategy, responsible AI, data and architecture, and adoption.",
      keywords: ["AI consulting team", "AI strategy practice", "responsible AI practice", "AI advisory staffing"]
    },
    careers: {
      title: "Careers — Observeri AI Consultancy",
      description: "Open roles at Observeri: AI strategy consultant, responsible AI advisor, data and architecture advisor, and adoption lead.",
      keywords: ["AI consulting jobs", "AI strategy consultant", "responsible AI advisor", "AI careers"]
    },
    contact: {
      title: "Start a briefing — Observeri",
      description: "Request an AI consulting briefing from Observeri. We reply within one business day.",
      keywords: ["AI consulting briefing", "contact Observeri", "hire AI consultancy", "AI advisory enquiry"]
    },
    privacy: {
      title: "Privacy policy — Observeri",
      description: "How Observeri handles personal information submitted through this AI consultancy website.",
      keywords: ["Observeri privacy policy", "AI consultancy privacy"]
    },
    terms: {
      title: "Terms of use — Observeri",
      description: "Terms of use for the Observeri AI consultancy website.",
      keywords: ["Observeri terms of use", "AI consultancy terms"]
    }
  };

  function unique(list) {
    var seen = {};
    return list.filter(function (item) {
      var key = item.toLowerCase();
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }

  function setMeta(attr, key, value) {
    var selector = "meta[" + attr + '="' + key + '"]';
    var el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", value);
  }

  function apply(id) {
    var page = pages[id];
    if (!page) return;
    var keywords = unique(core.concat(page.keywords));
    document.title = page.title;
    setMeta("name", "description", page.description);
    setMeta("name", "keywords", keywords.join(", "));
    setMeta("property", "og:title", page.title);
    setMeta("property", "og:description", page.description);
    setMeta("property", "og:type", page.type || "website");
    setMeta("name", "robots", "index, follow");
    var canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", window.location.origin + window.location.pathname);
  }

  var current = document.currentScript;
  var id = current && current.dataset.seo;
  if (id) apply(id);

  window.ObserveriSEO = {
    core: core,
    pages: pages,
    apply: apply
  };
})();
