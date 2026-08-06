(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateHeader = () => {
    if (!header) return;
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 12);
    if (hero) {
      const heroBottom = hero.offsetTop + hero.offsetHeight - 80;
      header.classList.toggle("is-over-hero", y < heroBottom);
    }
  };
  updateHeader();

  const reveals = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  if (reduceMotion) {
    window.addEventListener("scroll", updateHeader, { passive: true });
    return;
  }

  const layers = Array.from(document.querySelectorAll("[data-parallax]")).map((el) => ({
    el,
    speed: Number(el.getAttribute("data-parallax")) || 0.2,
    current: 0,
    target: 0,
  }));

  const innerLayers = Array.from(document.querySelectorAll("[data-parallax-inner]")).map((el) => ({
    el,
    speed: Number(el.getAttribute("data-parallax-inner")) || 0.1,
    current: 0,
    target: 0,
  }));

  let ticking = false;
  let scrollY = window.scrollY;

  const measureInnerTargets = () => {
    const vh = window.innerHeight;
    innerLayers.forEach((layer) => {
      const rect = layer.el.parentElement.getBoundingClientRect();
      const centerOffset = rect.top + rect.height / 2 - vh / 2;
      layer.target = -centerOffset * layer.speed;
    });
  };

  const onScroll = () => {
    scrollY = window.scrollY;
    updateHeader();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(tick);
    }
  };

  const tick = () => {
    ticking = false;

    layers.forEach((layer) => {
      layer.target = scrollY * layer.speed;
      layer.current += (layer.target - layer.current) * 0.12;
      layer.el.style.transform = `translate3d(0, ${layer.current.toFixed(2)}px, 0)`;
    });

    measureInnerTargets();
    innerLayers.forEach((layer) => {
      layer.current += (layer.target - layer.current) * 0.1;
      layer.el.style.transform = `translate3d(0, ${layer.current.toFixed(2)}px, 0)`;
    });

    const stillMoving =
      layers.some((l) => Math.abs(l.target - l.current) > 0.15) ||
      innerLayers.some((l) => Math.abs(l.target - l.current) > 0.15);

    if (stillMoving) {
      ticking = true;
      requestAnimationFrame(tick);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    measureInnerTargets();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(tick);
    }
  }, { passive: true });

  requestAnimationFrame(tick);
})();
