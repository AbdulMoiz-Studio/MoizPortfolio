/***************************************************
==================== JS INDEX ======================
****************************************************

01. Smooth Scroll Js
02. Char SplitText Js
03. Text Invart Js
04. Button Hover Js
05. Banner Title
06. Footer Title
07. Portfolio Panel Js
08. Image Cliping Effect
09. Hover Reveal
10. Tesimonial Two Shape Effect
11. Portfolio Three Effect


****************************************************/

(function ($) {
  "use strict";

  ////////////////////////////////////////////////////
  // 01. Smooth Scroll Js
  let smoother = null;
  if ($("#smooth-wrapper").length && $("#smooth-content").length) {
    gsap.registerPlugin(
      ScrollTrigger,
      ScrollSmoother,
      TweenMax,
      ScrollToPlugin,
    );
    gsap.config({
      nullTargetWarn: false,
    });
    smoother = ScrollSmoother.create({
      smoothTouch: 0.1,
      smooth: 0.8,
      effects: true,
      normalizeScroll: false,
      ignoreMobileResize: true,
    });
  }

  ////////////////////////////////////////////////////
  // Clean Professional URL Router & Scroll Manager
  // Formats URLs cleanly without index.html and without #
  // e.g., /about, /services, /work, /process, /testimonials, /contact, /
  const sectionRouteMap = {
    about: "/about",
    services: "/services",
    process: "/process",
    testimonials: "/testimonials",
    contact: "/contact"
  };

  const routeSectionMap = {
    "/about": "#about",
    "/services": "#services",
    "/process": "#process",
    "/testimonials": "#testimonials",
    "/contact": "#contact"
  };

  let isAutoScrolling = false;

  function getCleanPath() {
    let path = window.location.pathname || "/";
    if (path.toLowerCase().endsWith("index.html")) {
      path = path.slice(0, -10);
      if (!path.startsWith("/")) path = "/" + path;
    }
    if (path.length > 1 && path.endsWith("/")) {
      path = path.slice(0, -1);
    }
    return path || "/";
  }

  function updateActiveNav(path) {
    $(".main-menu a, .tw-main-menu-mobile a").removeClass("active-nav-link text-main-two-600");
    if (!path || path === "/") return;
    if (path === "/work" || path.startsWith("/work") || path.startsWith("/projects/")) {
      $(".main-menu a, .tw-main-menu-mobile a").each(function () {
        const sec = $(this).attr("data-section") || "";
        const href = $(this).attr("href") || "";
        if (sec === "work" || href === "/work" || href === "#work") {
          $(this).addClass("active-nav-link text-main-two-600");
        }
      });
      return;
    }
    const cleanSection = path.replace(/^\//, "");
    $(".main-menu a, .tw-main-menu-mobile a").each(function () {
      const href = $(this).attr("href") || "";
      const sec = $(this).attr("data-section") || "";
      if (sec === cleanSection || href === path || href === "#" + cleanSection) {
        $(this).addClass("active-nav-link text-main-two-600");
      }
    });
  }

  function scrollToTargetElement(targetEl, isSmooth) {
    if (!targetEl) return;
    const headerHeight = $(".header").outerHeight() || 80;
    if (smoother) {
      smoother.scrollTo(targetEl, isSmooth !== false, "top " + (headerHeight + 10) + "px");
    } else {
      const offsetTop = $(targetEl).offset().top - headerHeight - 10;
      if (isSmooth !== false) {
        $("html, body").stop().animate({ scrollTop: offsetTop }, 600);
      } else {
        window.scrollTo(0, offsetTop);
      }
    }
  }

  function scrollToPageTop(isSmooth) {
    if (smoother) {
      smoother.scrollTo(0, isSmooth !== false);
    } else {
      if (isSmooth !== false) {
        $("html, body").stop().animate({ scrollTop: 0 }, 500);
      } else {
        window.scrollTo(0, 0);
      }
    }
  }

  function initUrlAndRouting() {
    // 1. Initial URL cleanup: strip index.html and convert legacy hash (#) to clean path
    let initialPath = getCleanPath();
    const initialHash = window.location.hash ? window.location.hash.replace(/^#/, "") : "";

    if (initialHash && sectionRouteMap[initialHash]) {
      initialPath = sectionRouteMap[initialHash];
    }

    if (window.history && window.history.replaceState) {
      window.history.replaceState({ path: initialPath }, "", initialPath);
    }

    updateActiveNav(initialPath);

    // 2. Direct landing navigation: scroll to target section if path is e.g. /about, /testimonials
    if (initialPath && routeSectionMap[initialPath]) {
      const targetSelector = routeSectionMap[initialPath];
      const targetEl = document.querySelector(targetSelector);
      if (targetEl) {
        setTimeout(() => {
          scrollToTargetElement(targetEl, true);
        }, 1200);
      }
    }

    // 3. Click handler for navigation, logo, buttons, and in-page links
    $(document).on("click", 'a[href^="/"], a[href^="#"], a[data-section], a[data-route]', function (event) {
      const $this = $(this);
      const href = $this.attr("href") || "";
      const dataSec = $this.attr("data-section") || "";
      const dataRoute = $this.attr("data-route") || "";

      // Skip external, new tab, tel, mailto, asset links
      if ($this.attr("target") === "_blank") return;
      if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) return;
      if (href.startsWith("http://") || href.startsWith("https://")) return;
      if (href.startsWith("/assets/") || href.startsWith("assets/")) return;

      let destinationSection = null;
      let cleanUrl = "/";

      if (dataRoute === "/" || href === "/" || href === "index.html" || href === "/index.html" || href === "#") {
        destinationSection = "TOP";
        cleanUrl = "/";
      } else if (dataSec && sectionRouteMap[dataSec]) {
        destinationSection = "#" + dataSec;
        cleanUrl = sectionRouteMap[dataSec];
      } else if (href.startsWith("#")) {
        const hashId = href.replace(/^#/, "");
        if (sectionRouteMap[hashId]) {
          destinationSection = href;
          cleanUrl = sectionRouteMap[hashId];
        } else if ($(href).length) {
          destinationSection = href;
          cleanUrl = "/" + hashId;
        }
      } else if (href.startsWith("/")) {
        const routePath = href.replace(/\/$/, "");
        if (routeSectionMap[routePath]) {
          destinationSection = routeSectionMap[routePath];
          cleanUrl = routePath;
        }
      }

      if (destinationSection) {
        if (destinationSection === "TOP") {
          const currentNorm = (window.location.pathname || "/").replace(/\/$/, "") || "/";
          if (currentNorm !== "/" && currentNorm !== "/index.html") {
            window.location.href = "/";
            return;
          }
          event.preventDefault();
          isAutoScrolling = true;
          scrollToPageTop(true);
        } else {
          const $target = $(destinationSection);
          if ($target.length) {
            event.preventDefault();
            isAutoScrolling = true;
            scrollToTargetElement($target[0], true);
          } else {
            // Target is on another page (e.g. browsing from /projects/ back to home)
            event.preventDefault();
            const secId = destinationSection.replace(/^#/, "");
            if (secId && sectionRouteMap[secId]) {
              window.location.href = "/#" + secId;
            } else {
              window.location.href = cleanUrl;
            }
            return;
          }
        }

        if (window.history && window.history.pushState) {
          if (window.location.pathname !== cleanUrl) {
            window.history.pushState({ path: cleanUrl }, "", cleanUrl);
          }
        }

        updateActiveNav(cleanUrl);

        setTimeout(() => {
          isAutoScrolling = false;
        }, 900);
      }
    });

    // 4. Browser Back/Forward buttons (popstate)
    window.addEventListener("popstate", function () {
      const cleanPath = getCleanPath();
      isAutoScrolling = true;

      if (cleanPath === "/" || !cleanPath) {
        scrollToPageTop(true);
        updateActiveNav("/");
      } else if (routeSectionMap[cleanPath]) {
        const targetEl = document.querySelector(routeSectionMap[cleanPath]);
        if (targetEl) {
          scrollToTargetElement(targetEl, true);
          updateActiveNav(cleanPath);
        }
      }

      setTimeout(() => {
        isAutoScrolling = false;
      }, 700);
    });

    // 5. ScrollSpy with ScrollTrigger: sync URL & active nav as user scrolls on homepage only
    const isHomePage = document.querySelector(".banner-three-area") !== null;

    if (isHomePage) {
      const sectionList = [
        { id: "about", path: "/about" },
        { id: "services", path: "/services" },
        { id: "work", path: "/work" },
        { id: "process", path: "/process" },
        { id: "testimonials", path: "/testimonials" },
        { id: "contact", path: "/contact" }
      ];

      sectionList.forEach((item) => {
        const el = document.getElementById(item.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onEnter: () => syncScrollSection(item.path),
          onEnterBack: () => syncScrollSection(item.path)
        });
      });

      // Top hero area trigger to reset URL to "/"
      const bannerArea = document.querySelector(".banner-three-area");
      if (bannerArea) {
        ScrollTrigger.create({
          trigger: bannerArea,
          start: "top top",
          end: "bottom 50%",
          onEnterBack: () => syncScrollSection("/")
        });
      }
    }

    function syncScrollSection(path) {
      if (isAutoScrolling || !isHomePage) return;
      const current = getCleanPath();
      if (current !== path) {
        if (window.history && window.history.replaceState) {
          window.history.replaceState({ path: path }, "", path);
        }
      }
      updateActiveNav(path);
    }
  }
  initUrlAndRouting();

  ////////////////////////////////////////////////////
  // 02. Char SplitText Js
  if ($(window).width() > 576 && $(".tw-char-animation").length > 0) {
    let char_come = gsap.utils.toArray(".tw-char-animation");
    char_come.forEach((splitTextLine) => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: splitTextLine,
          start: "top 90%",
          end: "bottom 60%",
          scrub: false,
          markers: false,
          toggleActions: "play none none none",
        },
      });
      const itemSplitted = new SplitText(splitTextLine, {
        type: "chars, words",
      });
      gsap.set(splitTextLine, {
        perspective: 300,
      });
      itemSplitted.split({
        type: "chars, words",
      });
      tl.from(itemSplitted.chars, {
        duration: 1,
        delay: 0.5,
        x: 100,
        autoAlpha: 0,
        stagger: 0.05,
      });
    });
  }

  /////////////////////////////////////////////////////////////
  // 03. Text Invert / Character Scroll-Fill Animation
  function initTitleSplit(el) {
    if (!el) return;
    if (el.split && typeof el.split.revert === 'function') {
      try { el.split.revert(); } catch (e) {}
    }
    el.split = new SplitText(el, {
      type: "lines,words,chars",
      linesClass: "split-line",
    });
    if ($(el).hasClass("tw-itm-anim")) {
      gsap.set(el.split.chars, {
        opacity: 0.3,
        x: "-7",
      });
    }
    el.anim = gsap.to(el.split.chars, {
      scrollTrigger: {
        trigger: el,
        start: "top 92%",
        end: "top 60%",
        markers: false,
        scrub: 1,
      },
      x: "0",
      y: "0",
      rotateX: "0",
      opacity: 1,
      duration: 1,
      ease: "power2.out",
      stagger: 0.2,
    });
  }
  window.reinitScrollTextAnim = initTitleSplit;

  if ($(".tw-itm-title").length) {
    var txtheading = $(".tw-itm-title");
    gsap.registerPlugin(SplitText);
    txtheading.each(function (index, el) {
      initTitleSplit(el);
    });
  }

  ////////////////////////////////////////////////////
  // 04. Button Hover Js
  $(".tw-hover-btn").on("mouseenter", function (e) {
    var x = e.pageX - $(this).offset().left;
    var y = e.pageY - $(this).offset().top;
    $(this).find(".tw-hover-btn-circle-dot").css({
      top: y,
      left: x,
    });
  });
  $(".tw-hover-btn").on("mouseout", function (e) {
    var x = e.pageX - $(this).offset().left;
    var y = e.pageY - $(this).offset().top;
    $(this).find(".tw-hover-btn-circle-dot").css({
      top: y,
      left: x,
    });
  });
  $(".tw-hover-btn").on("mouseenter", function (e) {
    var x = e.pageX - $(this).offset().left;
    var y = e.pageY - $(this).offset().top;
    $(this).find(".tw-btn-circle-dot").css({
      top: y,
      left: x,
    });
  });
  $(".tw-hover-btn").on("mouseout", function (e) {
    var x = e.pageX - $(this).offset().left;
    var y = e.pageY - $(this).offset().top;
    $(this).find(".tw-btn-circle-dot").css({
      top: y,
      left: x,
    });
  });
  var hoverBtns = gsap.utils.toArray(".tw-hover-btn-wrapper");
  const hoverBtnItem = gsap.utils.toArray(".tw-hover-btn-item");
  hoverBtns.forEach((btn, i) => {
    $(btn).mousemove(function (e) {
      callParallax(e);
    });
    function callParallax(e) {
      parallaxIt(e, hoverBtnItem[i], 60);
    }
    function parallaxIt(e, target, movement) {
      var $this = $(btn);
      var relX = e.pageX - $this.offset().left;
      var relY = e.pageY - $this.offset().top;
      gsap.to(target, 1, {
        x: ((relX - $this.width() / 2) / $this.width()) * movement,
        y: ((relY - $this.height() / 2) / $this.height()) * movement,
        ease: Power2.easeOut,
      });
    }
    $(btn).mouseleave(function (e) {
      gsap.to(hoverBtnItem[i], 1, {
        x: 0,
        y: 0,
        ease: Power2.easeOut,
      });
    });
  });

  ////////////////////////////////////////////////////
  // 05. Banner Title
  const mm = gsap.matchMedia();
  mm.add(
    {
      desktop: "(max-width: 1920px)",
      desktop_one: "(min-width: 1700px) and (max-width: 1800px)",
      desktop_two: "((min-width: 1600px) and (max-width: 1699px))",
      desktop_three: "((min-width: 1400px) and (max-width: 1599px)",
      desktop_four: "((min-width: 1200px) and (max-width: 1399px))",
      desktop_five: "((min-width: 992px) and (max-width: 1199px))",
      desktop_six: "((min-width: 768px) and (max-width: 991px))",
      desktop_seven: "((min-width: 576px) and (max-width: 767px))",
      desktop_eight: "((min-width: 425px) and (max-width: 575px))",
      desktop_nine: "((min-width: 375px) and (max-width: 424px))",
    },
    (context) => {
      const {
        desktop,
        desktop_one,
        desktop_two,
        desktop_three,
        desktop_four,
        desktop_five,
        desktop_six,
        desktop_seven,
        desktop_eight,
        desktop_nine,
      } = context.conditions;
      if (document.querySelector(".banner-area")) {
        const isDarkMode = document.body.classList.contains("dark");
        const bigtextColor = isDarkMode ? "#FFFFFF" : "#FF5101";
        let scaleVal, yVal, xVal;

        if (desktop) {
          scaleVal = 0.095;
          yVal = "39.5%";
          xVal = "-11.5%";
        }

        if (desktop_one) {
          scaleVal = 0.105;
          yVal = "41.5%";
          xVal = "-11.5%";
        }

        if (desktop_two) {
          scaleVal = 0.11;
          yVal = "44%";
          xVal = "-11%";
        }

        if (desktop_three) {
          scaleVal = 0.125;
          yVal = "51%";
          xVal = "-10%";
        }

        if (desktop_four) {
          scaleVal = 0.105;
          yVal = "55%";
          xVal = "-11%";
        }

        if (desktop_five) {
          scaleVal = 0.125;
          yVal = "66%";
          xVal = "-44%";
        }

        if (desktop_six) {
          scaleVal = 0.165;
          yVal = "71%";
          xVal = "-42%";
        }

        if (desktop_seven) {
          scaleVal = 0.225;
          yVal = "98%";
          xVal = "-39%";
        }

        if (desktop_eight) {
          scaleVal = 0.285;
          yVal = "119%";
          xVal = "-36%";
        }

        if (desktop_nine) {
          scaleVal = 0.305;
          yVal = "136%";
          xVal = "-35%";
        }
        const ab2 = gsap.timeline({
          duration: 5,
          scrollTrigger: {
            trigger: ".banner-area",
            scrub: 2,
            start: "top 100%",
            end: "bottom 0%",
          },
        });
        ab2.to(".big-text-wrapper .big-text", {
          scale: scaleVal,
          color: bigtextColor,
          duration: 2,
          y: yVal,
          x: xVal,
          transformOrigin: "bottom center",
        });
      }
    },
  );

  ////////////////////////////////////////////////////
  // 06. Footer Title
  if ($(".animated-title").length > 0) {
    let cta = gsap.timeline({
      repeat: -1,
      delay: 0.5,
      scrollTrigger: {
        trigger: ".animated-title",
        start: "bottom 100%-=50px",
      },
    });
    gsap.set(".animated-title", {
      opacity: 0,
    });
    gsap.to(".animated-title", {
      opacity: 1,
      duration: 1,
      ease: "power1.out",
      scrollTrigger: {
        trigger: ".animated-title",
        start: "bottom 100%-=50px",
        once: true,
      },
    });
    let mySplitText = new SplitText(".animated-title", { type: "words,chars" });
    let chars = mySplitText.chars;
    let endGradient = chroma.scale([
      "#ffff",
      "#ffff",
      "#ffff",
      "#ffff",
      "#ffff",
    ]);
    cta.to(chars, {
      duration: 0.5,
      scaleY: 0.6,
      ease: "power1.out",
      stagger: 0.04,
      transformOrigin: "center bottom",
    });
    cta.to(
      chars,
      {
        yPercent: -10,
        ease: "elastic",
        stagger: 0.03,
        duration: 0.8,
      },
      0.5,
    );
    cta.to(
      chars,
      {
        scaleY: 1,
        ease: "elastic.out",
        stagger: 0.03,
        duration: 1.5,
      },
      0.5,
    );
    cta.to(
      chars,
      {
        color: (i, el, arr) => {
          return endGradient(i / arr.length).hex();
        },
        ease: "power1.out",
        stagger: 0.03,
        duration: 0.3,
      },
      0.5,
    );
    cta.to(
      chars,
      {
        yPercent: 0,
        ease: "back",
        stagger: 0.03,
        duration: 0.8,
      },
      0.7,
    );
    cta.to(chars, {
      color: "#ffff",
      duration: 1.4,
      stagger: 0.05,
    });
  }

  ////////////////////////////////////////////////////
  // 07. Portfolio Panel Js
  let otherSections = document.querySelectorAll(".portfolio-panel");
  gsap.set(otherSections, {
    scale: 1,
  });
  otherSections.forEach((section) => {
    gsap.to(section, {
      scale: 0.8,
      scrollTrigger: {
        trigger: section,
        pin: true,
        scrub: 1,
        start: "top 20%",
        end: "bottom 100%",
        endTrigger: ".portfolio-panel-area",
        pinSpacing: false,
        markers: false,
      },
    });
  });

  ///////////////////////
  // 08. Image Cliping Effect
  document.addEventListener("DOMContentLoaded", () => {
    const initialClipPaths = [
      "polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)",
      "polygon(33.33% 0%, 33.33% 0%, 33.33% 0%, 33.33% 0%)",
      "polygon(65.66% 0%, 66.66% 0%, 66.66% 0%, 66.66% 0%)",
      "polygon(0% 33.33%, 0% 33.33%, 0% 33.33%, 0% 33.33%)",
      "polygon(33.33% 33.33%, 33.33% 33.33%, 33.33% 33.33%, 33.33% 33.33%)",
      "polygon(65.66% 33.33%, 66.66% 33.33%, 66.66% 33.33%, 66.66% 33.33%)",
      "polygon(0% 66.66%, 0% 66.66%, 0% 66.66%, 0% 66.66%)",
      "polygon(33.33% 66.66%, 33.33% 66.66%, 33.33% 66.66%, 33.33% 66.66%)",
      "polygon(65.66% 66.66%, 66.66% 66.66%, 66.66% 66.66%, 66.66% 66.66%)",
    ];
    const finalClipPaths = [
      "polygon(0% 0%, 34.33% 0%, 34.33% 34.33%, 0% 34.33%)",
      "polygon(32.33% 0%, 66.66% 0%, 66.66% 33.33%, 33.33% 34.33%)",
      "polygon(65.66% 0%, 100% 0%, 100% 33.33%, 65.66% 34.33%)",
      "polygon(0% 33.33%, 33.33% 33.33%, 33.33% 66.66%, 0% 66.66%)",
      "polygon(30.33% 33.33%, 66.66% 33.33%, 66.66% 66.66%, 33.33% 66.66%)",
      "polygon(65.66% 33.33%, 100% 32.33%, 100% 66.66%, 65.66% 66.66%)",
      "polygon(0% 65.66%, 33.33% 66.66%, 33.33% 100%, 0% 100%)",
      "polygon(30.33% 66.66%, 66.66% 65.66%, 66.66% 100%, 33.33% 100%)",
      "polygon(65.66% 66.66%, 100% 65.66%, 100% 100%, 65.66% 100%)",
    ];
    // Create mask divs for each wrapper
    document.querySelectorAll(".tw-clip-anim").forEach((wrapper) => {
      const img = wrapper.querySelector(".tw-anim-img[data-animate='true']");
      if (!img) return;
      const url = img.src;
      // Remove old masks if any (reuse safe)
      wrapper.querySelectorAll(".mask").forEach((m) => m.remove());
      for (let i = 0; i < 9; i++) {
        const mask = document.createElement("div");
        mask.className = `mask mask-${i + 1}`;
        Object.assign(mask.style, {
          backgroundImage: `url(${url})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          position: "absolute",
          inset: "0",
        });
        wrapper.appendChild(mask);
      }
    });
    // Animate masks
    gsap.utils.toArray(".tw-clip-anim").forEach((wrapper) => {
      const masks = wrapper.querySelectorAll(".mask");
      if (!masks.length) return;
      gsap.set(masks, { clipPath: (i) => initialClipPaths[i] });
      const order = [
        [".mask-1"],
        [".mask-2", ".mask-4"],
        [".mask-3", ".mask-5", ".mask-7"],
        [".mask-6", ".mask-8"],
        [".mask-9"],
      ];
      const tl = gsap.timeline({
        scrollTrigger: { trigger: wrapper, start: "top 75%" },
      });
      order.forEach((targets, i) => {
        const validTargets = targets
          .map((c) => wrapper.querySelector(c))
          .filter((el) => el); // filter out nulls

        if (validTargets.length) {
          tl.to(
            validTargets,
            {
              clipPath: (j, el) =>
                finalClipPaths[Array.from(masks).indexOf(el)],
              duration: 1,
              ease: "power4.out",
              stagger: 0.1,
            },
            i * 0.125,
          );
        }
      });
    });
  });

  ///////////////////////
  // 09. Hover Reveal
  const hoverItem = document.querySelectorAll(".hover__reveal-item");
  function moveImage(e, hoverItem, index) {
    const item = hoverItem.getBoundingClientRect();
    const x = e.clientX - item.x;
    const y = e.clientY - item.y;
    if (hoverItem.children[index]) {
      hoverItem.children[index].style.transform = `translate(${x}px, ${y}px)`;
    }
  }
  hoverItem.forEach((item, i) => {
    item.addEventListener("mousemove", (e) => {
      setInterval(moveImage(e, item, 1), 50);
    });
  });

  ///////////////////////
  // 10. Tesimonial Two child (2) Effect
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.matchMedia({
    // only run on 1200px and above
    "(min-width: 1199px)": function () {
      gsap.fromTo(
        ".testimonial-two-main .testimonial-wrapper:nth-child(2)",
        {
          y: 300,
        },
        {
          y: 0,
          ease: "power9.out",
          scrollTrigger: {
            trigger: ".testimonial-two-main",
            start: "top 80%",
            end: "top 40%",
            scrub: 5.5, // рџ‘€ add smooth transition delay
            markers: false,
          },
        },
      );
    },
    // below 1199px в†’ do nothing (animation OFF)
    "(max-width: 1198px)": function () {
      // optional cleanup if needed
    },
  });

  ///////////////////////
  // 10. Tesimonial Two Shape Effect
  let nn = gsap.matchMedia();
  nn.add("(min-width: 1199px)", () => {
    gsap.fromTo(
      ".testimonial-two-shape",
      { y: "0%" },
      {
        y: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: ".testimonial-two-shape",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      },
    );
  });

  ///////////////////////
  // 11. Portfolio Three Effect
  gsap.to(".portfolio-three-shape", {
    scrollTrigger: {
      trigger: ".portfolio-three-area",
      start: "top center-=200",
      pin: ".portfolio-three-shape",
      end: "bottom bottom-=200",
      markers: false,
      pinSpacing: false,
      scrub: 1,
    },
  });

  ///////////////////////
  // 12. Interactive Process Curved Flow (two26 inspired)
  function initTwo26ProcessAnimation() {
    const processSection = document.querySelector("#process");
    if (!processSection) return;

    // Desktop SVG Path Draw (>= 768px)
    const deskPath = document.querySelector("#process-draw-path-desktop");
    if (deskPath && typeof deskPath.getTotalLength === "function") {
      const lenDesk = deskPath.getTotalLength();
      gsap.set(deskPath, {
        strokeDasharray: lenDesk,
        strokeDashoffset: lenDesk,
      });

      gsap.to(deskPath, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".two26-desktop-flow",
          start: "top 75%",
          end: "bottom 85%",
          scrub: 0.2,
          invalidateOnRefresh: true,
        },
      });
    }

    // Mobile SVG Path Draw (< 768px)
    const mobPath = document.querySelector("#process-draw-path-mobile");
    if (mobPath && typeof mobPath.getTotalLength === "function") {
      const lenMob = mobPath.getTotalLength();
      gsap.set(mobPath, {
        strokeDasharray: lenMob,
        strokeDashoffset: lenMob,
      });

      gsap.to(mobPath, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".two26-mobile-flow",
          start: "top 75%",
          end: "bottom 85%",
          scrub: 0.1,
          invalidateOnRefresh: true,
        },
      });
    }

    // Animate each step node on reveal
    const stepNodes = document.querySelectorAll(".two26-step-node");
    stepNodes.forEach((node) => {
      gsap.fromTo(
        node,
        { opacity: 0.3, y: 24, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: node,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  }

  // Run on load and whenever ScrollTrigger refreshes
  $(window).on("load", function () {
    initTwo26ProcessAnimation();
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  });

  // Also run immediately if window is already loaded
  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(initTwo26ProcessAnimation, 100);
  }
})(jQuery);
