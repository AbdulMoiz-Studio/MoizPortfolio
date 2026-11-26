/***************************************************
==================== JS INDEX ======================
****************************************************

01. Brand Js
02. Testimonial Js
03. Service Js
04. Marquee Js
05. Testimonial Two Js
06. Testimonial Three Js

****************************************************/

(function ($) {
  "use strict";

  ////////////////////////////////////////////////////
  // 01. Brand Js
  if ($(".brand-active").length) {
    var slider = new Swiper(".brand-active", {
      slidesPerView: 1,
      spaceBetween: 30,
      loop: true,
      speed: 2500,
      autoplay: true,
      breakpoints: {
        380: {
          slidesPerView: 1,
        },
        576: {
          slidesPerView: 2,
        },
        768: {
          slidesPerView: 2,
        },
        992: {
          slidesPerView: 3,
        },
        1200: {
          slidesPerView: 5,
        },
        1600: {
          slidesPerView: 6,
        },
      },
    });
  }

  ////////////////////////////////////////////////////
  // 02. Testimonial Js
  if ($(".testimonial-active").length) {
    var slider = new Swiper(".testimonial-active", {
      slidesPerView: 3,
      spaceBetween: 10,
      autoplay: true,
      speed: 1500,
      loop: true,
      breakpoints: {
        1200: {
          slidesPerView: 3,
        },
        992: {
          slidesPerView: 2,
        },
        768: {
          slidesPerView: 1,
        },
        576: {
          slidesPerView: 1,
        },
        0: {
          slidesPerView: 1,
        },
      },
      // Navigation arrows
      navigation: {
        nextEl: ".slider-next",
        prevEl: ".slider-prev",
      },
    });
  }

  ////////////////////////////////////////////////////
  // 03. Service Js
  if ($(".service-active").length) {
    var slider = new Swiper(".service-active", {
      slidesPerView: 1,
      spaceBetween: 30,
      loop: true,
      speed: 3500,
      autoplay: true,
      pagination: {
        el: "#paginations",
        type: "custom",
        renderCustom: function (swiper, current, total) {
          return `[${current}/${total}]`;
        },
      },
    });
  }

  ////////////////////////////////////////////////////
  // 04. Marquee Js
  if ($(".marquee_left").length) {
    $(".marquee_left").marquee({
      speed: 50,
      gap: 0,
      delayBeforeStart: 0,
      direction: $("html").attr("dir") === "rtl" ? "right" : "left",
      duplicated: true,
      pauseOnHover: true,
      startVisible: true,
      direction: "left",
      loop: -1,
    });
  }

  ////////////////////////////////////////////////////
  // 06. Testimonial Three Js
  window.initTestimonialSlider = function () {
    if (!$(".testimonial-three-active").length) return;
    if (window.testimonialSwiperInstance && typeof window.testimonialSwiperInstance.destroy === 'function') {
      try {
        window.testimonialSwiperInstance.destroy(true, true);
      } catch (e) {}
      window.testimonialSwiperInstance = null;
    }
    var slideCount = $(".testimonial-three-active .swiper-slide").length;
    if (slideCount === 0) return;

    window.testimonialSwiperInstance = new Swiper(".testimonial-three-active", {
      slidesPerView: 1,
      spaceBetween: 24,
      speed: 600,
      loop: slideCount > 2,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      navigation: {
        nextEl: ".testimonial-slider-next",
        prevEl: ".testimonial-slider-prev",
      },
      breakpoints: {
        0: {
          slidesPerView: 1,
          spaceBetween: 16,
        },
        768: {
          slidesPerView: 2,
          spaceBetween: 24,
        },
        992: {
          slidesPerView: 2,
          spaceBetween: 24,
        },
        1200: {
          slidesPerView: Math.min(3, slideCount),
          spaceBetween: 30,
        },
      },
    });
  };

  window.initTestimonialSlider();

  ////////////////////////////////////////////////////
  // 07. Case Study Visuals Slider Js
  if ($(".case-study-visuals-slider").length) {
    var slideCount = $(".case-study-visuals-slider .swiper-slide").length;
    var visualsSlider = new Swiper(".case-study-visuals-slider", {
      slidesPerView: "auto",
      centeredSlides: true,
      spaceBetween: 28,
      speed: 700,
      loop: slideCount > 1,
      grabCursor: true,
      keyboard: {
        enabled: true,
      },
      navigation: {
        nextEl: ".visuals-slider-next",
        prevEl: ".visuals-slider-prev",
      },
      pagination: {
        el: ".visuals-slider-pagination",
        clickable: true,
      },
      breakpoints: {
        0: {
          spaceBetween: 14,
        },
        768: {
          spaceBetween: 20,
        },
        1200: {
          spaceBetween: 28,
        },
      },
    });
  }
})(jQuery);
