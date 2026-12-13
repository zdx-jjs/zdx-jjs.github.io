/* 交互脚本：主题切换 / 移动端菜单 / 滚动显现 / 数字动画 / 技能条动画 / 导航高亮 */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 主题切换（主题已在 head 内联脚本中初始化，这里只处理点击） ---------- */
  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- 移动端菜单 ---------- */
  var navToggle = document.getElementById("nav-toggle");
  var navMenu = document.getElementById("nav-menu");
  if (navToggle && navMenu) {
    var closeMenu = function () {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    };
    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navMenu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { closeMenu(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeMenu(); }
    });
  }

  /* ---------- 滚动显现 ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });

    /* 兜底：无论观察器是否触发，页面加载后全部内容都必须可见 */
    window.setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.add("visible"); });
    }, 1500);
  }

  /* ---------- 关键数字滚动动画 ---------- */
  function animateCount(el, target) {
    if (reduceMotion) { el.textContent = target; return; }
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); /* easeOutCubic */
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var countEls = document.querySelectorAll(".count");
  if ("IntersectionObserver" in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target, parseInt(entry.target.dataset.target, 10) || 0);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    countEls.forEach(function (el) { countObserver.observe(el); });
  } else {
    countEls.forEach(function (el) { el.textContent = el.dataset.target; });
  }

  /* ---------- 技能条填充 ---------- */
  var skillEls = document.querySelectorAll(".skill-fill");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    skillEls.forEach(function (el) { el.style.width = (el.dataset.level || 0) + "%"; });
  } else {
    var skillObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.width = (parseInt(entry.target.dataset.level, 10) || 0) + "%";
          skillObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    skillEls.forEach(function (el) { skillObserver.observe(el); });
  }

  /* ---------- 打印 / 导出 PDF 前展开所有折叠的职责列表 ---------- */
  var allDetails = document.querySelectorAll("details");
  window.addEventListener("beforeprint", function () {
    allDetails.forEach(function (d) { d.open = true; });
  });

  /* ---------- 导航当前区块高亮 ---------- */
  var sections = document.querySelectorAll("section[id], header[id]");
  var navLinks = navMenu ? navMenu.querySelectorAll('a[href^="#"]') : [];
  if ("IntersectionObserver" in window && navLinks.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = "#" + entry.target.id;
        navLinks.forEach(function (a) {
          if (a.getAttribute("href") === id) {
            a.setAttribute("aria-current", "true");
          } else {
            a.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { if (s.id) navObserver.observe(s); });
  }
})();
