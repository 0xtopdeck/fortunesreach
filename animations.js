/**
 * animations.js — Scroll Reveal & GSAP Animations
 * FortunesReach Studios
 *
 * Uses GSAP + ScrollTrigger for entrance animations.
 * Falls back to IntersectionObserver if GSAP is not loaded.
 */

(function () {
    'use strict';

    /* --- Nav pill + button glow tracking --- */
    function initNav() {
        const glowEls = document.querySelectorAll('.nav-pill, .btn-primary, .btn-secondary, .btn-select, .btn-order, .btn-place-order, .confirm-back, .pkg-card');
        document.addEventListener('mousemove', e => {
            glowEls.forEach(el => {
                const rect = el.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%';
                const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + '%';
                el.style.setProperty('--mx', x);
                el.style.setProperty('--my', y);
            });
        });
    }

    /* ——— GSAP Hero entrance ——— */
    function initHero() {
        if (typeof gsap === 'undefined') return;

        const tl = gsap.timeline({ delay: 0.15 });

        tl.to('.hero-eyebrow', {
            opacity: 1, y: 0, duration: 0.8,
            ease: 'power3.out'
        })
            .to('.hero-title', {
                opacity: 1, y: 0, duration: 1.0,
                ease: 'power4.out'
            }, '-=0.4')
            .to('.hero-sub', {
                opacity: 1, y: 0, duration: 0.85,
                ease: 'power3.out'
            }, '-=0.55')
            .to('.hero-actions', {
                opacity: 1, y: 0, duration: 0.7,
                ease: 'power2.out'
            }, '-=0.45')
            .to('.hero-scroll-hint', {
                opacity: 0.45, duration: 0.6,
                ease: 'power1.out'
            }, '-=0.2');
    }

    /* ——— GSAP ScrollTrigger reveals ——— */
    function initScrollTriggers() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            initFallbackReveal();
            return;
        }

        gsap.registerPlugin(ScrollTrigger);

        // About header
        gsap.to('.about-header', {
            opacity: 1, y: 0, duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.about-header', start: 'top 85%' }
        });

        // About panels — staggered vertical cascade
        gsap.to('.about-panel', {
            opacity: 1, y: 0, duration: 0.85,
            ease: 'power3.out',
            stagger: 0.14,
            scrollTrigger: { trigger: '.about-grid', start: 'top 80%' }
        });

        // Packages intro
        gsap.to('.packages-intro', {
            opacity: 1, y: 0, duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.packages-intro', start: 'top 85%' }
        });

        // Package cards — staggered
        gsap.to('.pkg-card', {
            opacity: 1, y: 0, duration: 0.9,
            ease: 'power3.out',
            stagger: 0.14,
            scrollTrigger: { trigger: '.packages-grid', start: 'top 80%' }
        });

        // Story section header
        gsap.to('#story .about-header', {
            opacity: 1, y: 0, duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: '#story', start: 'top 80%' }
        });

        // Story panels
        gsap.to('.story-panel', {
            opacity: 1, y: 0, rotate: 0, duration: 1.0,
            ease: 'power4.out',
            stagger: 0.18,
            scrollTrigger: { trigger: '.story-grid', start: 'top 78%' }
        });

        // Generic reveals
        document.querySelectorAll('.reveal').forEach(el => {
            gsap.to(el, {
                opacity: 1, y: 0, duration: 0.85,
                ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 85%' }
            });
        });
    }

    /* ——— Fallback: IntersectionObserver ——— */
    function initFallbackReveal() {
        const targets = document.querySelectorAll(
            '.hero-eyebrow, .hero-title, .hero-sub, .hero-actions, ' +
            '.about-header, .about-panel, .packages-intro, .pkg-card, .story-panel, .reveal'
        );

        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.style.transition = 'opacity 0.85s cubic-bezier(0.22,1,0.36,1), transform 0.85s cubic-bezier(0.22,1,0.36,1)';
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(0) rotate(0deg)';
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.12 });

        targets.forEach(el => io.observe(el));

        // Hero immediate
        setTimeout(() => {
            ['.hero-eyebrow', '.hero-title', '.hero-sub', '.hero-actions'].forEach((sel, i) => {
                const el = document.querySelector(sel);
                if (!el) return;
                setTimeout(() => {
                    el.style.transition = 'opacity 0.85s cubic-bezier(0.22,1,0.36,1), transform 0.85s cubic-bezier(0.22,1,0.36,1)';
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0)';
                }, i * 160);
            });
        }, 200);
    }

    /* ——— Floating elements parallax ——— */
    function initParallax() {
        const floaters = document.querySelectorAll('.hero-float');
        if (!floaters.length) return;

        window.addEventListener('scroll', () => {
            const sy = window.scrollY;
            floaters.forEach((el, i) => {
                const speed = (i % 3 + 1) * 0.12;
                el.style.transform = `translateY(${sy * speed}px)`;
            });
        }, { passive: true });
    }

    /* ——— Geometric floating shapes animation ——— */
    function initShapes() {
        const shapes = document.querySelectorAll('.hero-shape');
        shapes.forEach((shape, i) => {
            const delay = i * 0.4;
            const duration = 4 + i * 1.2;
            shape.style.animation = `floatShape ${duration}s ease-in-out ${delay}s infinite alternate`;
        });
    }

    /* ——— Init ——— */
    function init() {
        initNav();
        initHero();
        initScrollTriggers();
        initParallax();
        initShapes();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
