(function () {
  function track(eventName, payload) {
    var event = {
      event: eventName,
      payload: payload,
      at: new Date().toISOString(),
      path: window.location.pathname
    };
    window.dpcEvents = window.dpcEvents || [];
    window.dpcEvents.push(event);
    try {
      var stored = JSON.parse(localStorage.getItem("dpc_events") || "[]");
      stored.push(event);
      localStorage.setItem("dpc_events", JSON.stringify(stored.slice(-100)));
    } catch (error) {
      // Analytics storage is best-effort on the static v1 site.
    }
    sendEvent(event);
  }

  function sendEvent(event) {
    var body = JSON.stringify(event);
    if (navigator.sendBeacon) {
      try {
        var sent = navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
        if (sent) return;
      } catch (error) {
        // Fall back to fetch below when Beacon is unavailable or blocked.
      }
    }
    try {
      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true
      }).catch(function () {});
    } catch (error) {
      // Event collection must never block the user journey.
    }
  }

  function cleanAttribution(value, fallback) {
    var text = String(value || "").trim();
    if (!text) return fallback;
    return text.replace(/[^a-z0-9/_-]/gi, "").slice(0, 80) || fallback;
  }

  track("page_view", { title: document.title });

  document.addEventListener("click", function (event) {
    var link = event.target.closest("[data-track]");
    if (!link) return;
    var trackName = link.getAttribute("data-track");
    if (trackName === "affiliate-click") {
      track("affiliate_click", {
        offer: link.getAttribute("data-offer"),
        source: link.getAttribute("data-source"),
        placement: link.getAttribute("data-placement"),
        href: link.href
      });
    }
    if (trackName === "practice-plan-click") {
      track("practice_plan_click", {
        href: link.href,
        source: "assessment",
        placement: "result"
      });
    }
    if (trackName === "product-interest-click") {
      track("product_interest_click", {
        href: link.href,
        source: link.getAttribute("data-source") || "unknown",
        placement: link.getAttribute("data-placement") || "unknown"
      });
    }
    if (trackName === "product-sample-download") {
      track("product_sample_download", {
        href: link.href || window.location.href,
        source: link.getAttribute("data-source") || "unknown",
        placement: link.getAttribute("data-placement") || "unknown"
      });
    }
  });

  var form = document.getElementById("assessment-form");
  var result = document.getElementById("assessment-result");
  if (form && result) {
    var offerDataNode = document.getElementById("offer-data");
    var offers = JSON.parse(offerDataNode ? offerDataNode.textContent : "[]");
    var routeToOffer = {
      foundation: "beginner-foundations",
      alignment: "ballet-alignment",
      rhythm: "rhythm-confidence",
      mobility: "mobility-posture"
    };
    var routeToPlan = {
      foundation: "/practice-plans/#balance",
      alignment: "/practice-plans/#alignment",
      rhythm: "/practice-plans/#rhythm",
      mobility: "/practice-plans/#mobility"
    };
    var routeDetails = {
      foundation: {
        label: "Beginner foundation route",
        today: ["Film 20 seconds of basic steps.", "Circle the first moment your weight feels unclear.", "Repeat only that transition for five slow rounds."],
        week: "For seven days, practice one short phrase only after naming the weight change for each count.",
        metric: "Track whether you can start the same phrase without rewatching the tutorial."
      },
      alignment: {
        label: "Alignment reset route",
        today: ["Stand side-on and stack ears, ribs, pelvis, and feet.", "Mark eight counts while keeping breath easy.", "Add arms only after the neck stays relaxed."],
        week: "For seven days, use one posture cue before class and write whether it made movement calmer or stiffer.",
        metric: "Track shoulder lift, rib flare, and whether the video looks taller without forcing."
      },
      rhythm: {
        label: "Rhythm confidence route",
        today: ["Clap the beat before moving.", "Mark only weight shifts for one chorus.", "Add arms on the third repeat, not the first."],
        week: "For seven days, repeat the same eight-count phrase three times instead of browsing new routines.",
        metric: "Track whether the final repeat stays on count without shrinking the posture."
      },
      mobility: {
        label: "Mobility and tension route",
        today: ["Warm ankles, hips, ribs, and shoulders with small circles.", "Test one reach without momentum.", "Use the smaller range that stays pain-free."],
        week: "For seven days, pair one mobility primer with one posture check before any choreography.",
        metric: "Track whether range improves without shoulder gripping or lower-back bracing."
      }
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);
      var scores = { foundation: 0, alignment: 0, rhythm: 0, mobility: 0 };
      data.forEach(function (value) {
        scores[value] += 1;
      });
      var winner = Object.keys(scores).sort(function (a, b) {
        return scores[b] - scores[a];
      })[0];
      var offerId = routeToOffer[winner] || "beginner-foundations";
      var offer = offers.find(function (item) {
        return item.id === offerId;
      });
      if (!offer) return;
      var detail = routeDetails[winner] || routeDetails.foundation;
      var todaySteps = detail.today.map(function (step) {
        return "<li>" + step + "</li>";
      }).join("");
      result.innerHTML =
        '<p class="eyebrow">Personal practice route</p>' +
        "<h2>" + detail.label + "</h2>" +
        '<div class="result-block">' +
        "<h3>Today</h3>" +
        "<ol>" + todaySteps + "</ol>" +
        "<h3>7-day loop</h3>" +
        "<p>" + detail.week + "</p>" +
        "<h3>Progress metric</h3>" +
        "<p>" + detail.metric + "</p>" +
        "</div>" +
        "<h3>Course direction: " + offer.name + "</h3>" +
        "<p>" + offer.description + "</p>" +
        "<p><strong>Candidate platform:</strong> " + (offer.platform || "TBD") + "</p>" +
        "<p><strong>Why this match:</strong> " + (offer.trustNote || "This candidate matches your selected practice focus.") + "</p>" +
        "<p><strong>Launch status:</strong> " + (offer.affiliateStatus || "Needs an approved affiliate link before revenue launch.") + "</p>" +
        '<a class="button secondary" data-track="practice-plan-click" href="' + routeToPlan[winner] + '">Use the free practice plan first</a> ' +
        '<a class="button secondary" data-track="product-interest-click" data-source="assessment" data-placement="result" href="/posture-reset-kit/?source=assessment&placement=result&focus=' + winner + '">Join reset kit waitlist</a> ' +
        '<a class="button" data-track="affiliate-click" data-offer="' + offer.id + '" data-source="assessment" data-placement="result" href="' + offer.href + '">' + offer.cta + "</a>";
      track("assessment_result", { focus: winner, offer: offer.id });
    });
  }

  document.querySelectorAll(".newsletter-form").forEach(function (newsletterForm) {
    newsletterForm.addEventListener("submit", function (event) {
      if (newsletterForm.classList.contains("contact-form")) return;
      if (newsletterForm.classList.contains("product-waitlist-form")) return;
      event.preventDefault();
      var emailInput = newsletterForm.querySelector("input[type='email']");
      var status = newsletterForm.querySelector(".form-status");
      var source = newsletterForm.getAttribute("data-newsletter-source") || "unknown";
      var email = emailInput ? emailInput.value.trim() : "";
      var formData = new FormData(newsletterForm);
      track("newsletter_signup", {
        source: source,
        hasEmail: email.length > 0,
        offer: String(formData.get("offer") || ""),
        platform: String(formData.get("platform") || ""),
        intent: String(formData.get("intent") || "")
      });
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(formData).toString()
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Newsletter submission failed");
          if (status) status.textContent = "Subscribed. Check Netlify Forms for the captured lead.";
          newsletterForm.reset();
        })
        .catch(function () {
          if (status) status.textContent = "Saved locally. If this is production, check Netlify Forms setup.";
        });
    });
  });

  document.querySelectorAll(".product-waitlist-form").forEach(function (waitlistForm) {
    var params = new URLSearchParams(window.location.search);
    var attributionSource = cleanAttribution(params.get("source"), waitlistForm.getAttribute("data-product-source") || "unknown");
    var attributionPlacement = cleanAttribution(params.get("placement"), "waitlist-form");
    var focus = cleanAttribution(params.get("focus"), "");
    var sourceInput = waitlistForm.querySelector('input[name="source"]');
    if (sourceInput) sourceInput.value = attributionSource;
    waitlistForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = waitlistForm.querySelector(".form-status");
      var formData = new FormData(waitlistForm);
      track("product_waitlist_signup", {
        source: attributionSource,
        placement: attributionPlacement,
        focus: focus || "unknown",
        product: String(formData.get("product") || "unknown"),
        blocker: String(formData.get("blocker") || "unknown"),
        priceComfort: String(formData.get("price-comfort") || "unknown")
      });
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(formData).toString()
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Product waitlist submission failed");
          if (status) status.textContent = "You're on the waitlist. No payment has been collected.";
          waitlistForm.reset();
        })
        .catch(function () {
          if (status) status.textContent = "Interest saved locally. If this is production, check Netlify Forms setup.";
        });
    });
  });

  document.querySelectorAll(".contact-form").forEach(function (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = contactForm.querySelector(".form-status");
      var formData = new FormData(contactForm);
      var topic = formData.get("topic") || "unknown";
      track("contact_submit", {
        source: contactForm.getAttribute("data-contact-source") || "unknown",
        topic: String(topic)
      });
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(formData).toString()
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Contact submission failed");
          if (status) status.textContent = "Message sent. We will reply when a response is needed.";
          contactForm.reset();
        })
        .catch(function () {
          if (status) status.textContent = "Message saved locally. If this is production, check Netlify Forms setup.";
        });
    });
  });

  if (window.DPC_REDIRECT) {
    var params = new URLSearchParams(window.location.search);
    var target = new URL(window.DPC_REDIRECT.target);
    var source = params.get("source") || "redirect";
    var placement = params.get("placement") || "redirect";
    target.searchParams.set("utm_campaign", source);
    target.searchParams.set("utm_content", placement);
    track("affiliate_outbound", {
      offer: window.DPC_REDIRECT.offerId,
      source: source,
      placement: placement,
      target: target.toString()
    });
    var fallback = document.querySelector("[data-redirect-fallback]");
    if (fallback) fallback.href = target.toString();
    window.setTimeout(function () {
      window.location.href = target.toString();
    }, 450);
  }
})();
