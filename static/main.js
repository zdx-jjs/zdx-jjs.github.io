/* 交互脚本：主题切换 / 移动端菜单 / 三页面切换 / 重点项目下拉选择 / 技能条动画 / 打印展开 */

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
  var closeMenu = function () {};
  if (navToggle && navMenu) {
    closeMenu = function () {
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

  /* ---------- 打印 / 导出 PDF 前展开所有折叠的职责列表 ---------- */
  var allDetails = document.querySelectorAll("details");
  window.addEventListener("beforeprint", function () {
    allDetails.forEach(function (d) { d.open = true; });
  });

  /* ---------- 三个页面切换（个人介绍 / 项目经历 / 重点项目详情） ---------- */
  var pages = Array.prototype.slice.call(document.querySelectorAll(".page"));
  var mainLinks = Array.prototype.slice.call(document.querySelectorAll(
    '.nav-links a[href="#about"], .nav-links a[href="#experience"], .nav-links a[href="#highlights"]'
  ));
  var PAGE_TITLES = {
    about: "张东鑫 · 大数据开发工程师 / 数仓开发工程师",
    experience: "项目经历 · 张东鑫",
    highlights: "重点项目详情 · 张东鑫"
  };
  var DEFAULT_PAGE = "about";
  var pageIds = pages.map(function (p) { return p.id; });
  var currentPage = "";

  /* 重点项目：通过顶部导航「重点项目详情」下拉切换 */
  var PROJECT_IDS = { leader: "hl-panel-1", cep: "hl-panel-2" };
  var PROJECT_TITLES = {
    leader: "重点项目详情 · 市政府领导驾驶舱 · 张东鑫",
    cep: "重点项目详情 · 对公营销平台 CEP · 张东鑫"
  };
  var panels = Array.prototype.slice.call(document.querySelectorAll(".hl-panel"));
  var projectLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-dropdown a[data-project]"));
  var currentProject = "leader";

  function scrollToTop() {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    } catch (e) {
      window.scrollTo(0, 0);
    }
  }

  function animateSkills(page) {
    if (!page) return;
    var fills = page.querySelectorAll(".skill-fill");
    fills.forEach(function (el) {
      var level = (parseInt(el.dataset.level, 10) || 0) + "%";
      if (reduceMotion) {
        el.style.width = level;
        return;
      }
      el.style.width = "0%";
      window.requestAnimationFrame(function () {
        window.setTimeout(function () { el.style.width = level; }, 30);
      });
    });
  }

  function showProject(key) {
    if (!PROJECT_IDS[key]) { key = "leader"; }
    currentProject = key;
    panels.forEach(function (p) {
      p.hidden = p.id !== PROJECT_IDS[key];
    });
    projectLinks.forEach(function (a) {
      if (a.getAttribute("data-project") === key) {
        a.setAttribute("aria-current", "true");
      } else {
        a.removeAttribute("aria-current");
      }
    });
    var panel = document.getElementById(PROJECT_IDS[key]);
    if (panel && !reduceMotion) {
      panel.style.animation = "none";
      void panel.offsetWidth;
      panel.style.animation = "";
    }
    if (currentPage === "highlights") {
      document.title = PROJECT_TITLES[key] || PAGE_TITLES.highlights;
    }
  }

  function showPage(id, opts) {
    opts = opts || {};
    if (pageIds.indexOf(id) === -1) { id = DEFAULT_PAGE; }
    var same = id === currentPage;
    currentPage = id;

    pages.forEach(function (p) {
      p.classList.toggle("is-current", p.id === id);
    });
    mainLinks.forEach(function (a) {
      if (a.getAttribute("href") === "#" + id) {
        a.setAttribute("aria-current", "true");
      } else {
        a.removeAttribute("aria-current");
      }
    });
    document.title = PAGE_TITLES[id] || PAGE_TITLES[DEFAULT_PAGE];

    if (id === "highlights") {
      showProject(opts.project || currentProject || "leader");
    }

    var page = document.getElementById(id);
    if (!same) {
      /* 重放页面进场动画（减弱动效时不做动画） */
      if (page && !reduceMotion) {
        page.style.animation = "none";
        void page.offsetWidth;
        page.style.animation = "";
      }
      animateSkills(page);
    }
    if (opts.scrollTop !== false) { scrollToTop(); }
  }

  function parseHash(hash) {
    var raw = (hash || "").replace(/^#\/?/, "");
    var parts = raw.split("/");
    return { page: parts[0] || DEFAULT_PAGE, project: parts[1] || "" };
  }

  function navigate(page, project, push) {
    if (pageIds.indexOf(page) === -1) { page = DEFAULT_PAGE; }
    var hash = "#" + page + (page === "highlights" && project ? "/" + project : "");
    if (push && location.hash !== hash) {
      try { history.pushState(null, "", hash); }
      catch (e) { location.hash = hash; }
    }
    showPage(page, { project: project, scrollTop: true });
  }

  mainLinks.forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = (a.getAttribute("href") || "").slice(1);
      if (pageIds.indexOf(id) === -1) { return; }
      e.preventDefault();
      navigate(id, id === "highlights" ? currentProject : "", true);
      closeMenu();
    });
  });

  projectLinks.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      navigate("highlights", a.getAttribute("data-project"), true);
      closeMenu();
    });
  });

  window.addEventListener("hashchange", function () {
    var r = parseHash(location.hash);
    showPage(r.page, { project: r.project, scrollTop: true });
  });
  window.addEventListener("popstate", function () {
    var r = parseHash(location.hash);
    showPage(r.page, { project: r.project, scrollTop: true });
  });

  var initial = parseHash(location.hash);
  showPage(initial.page, { project: initial.project, scrollTop: false });
})();
