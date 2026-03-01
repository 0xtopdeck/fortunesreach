/**
 * packages.js — Package Selection & Price Calculator
 * FortunesReach Studios
 */

(function () {
    'use strict';

    /* 
       DATA
     */

    const PACKAGES = {
        basic: {
            tier: 'Basic',
            name: 'Kinetic Spark',
            desc: 'Single page, anti-grid aesthetic. Highly impactful visuals, GSAP motion, and mobile-ready.',
            price: 245,
            delivery: 3,
            features: [
                { label: 'Functional website', included: true },
                { label: '1 page', included: true },
                { label: '2 revisions', included: true },
                { label: 'Content upload', included: true },
                { label: '2 plugins / extensions', included: true },
                { label: 'Opt-in form', included: true },
                { label: 'Speed optimization', included: true },
                { label: 'Social media icons', included: true },
                { label: 'E-commerce functionality', included: false },
                { label: 'Payment integration', included: false },
                { label: 'Autoresponder integration', included: false },
                { label: 'Hosting setup', included: false },
            ],
            extras: [
                { id: 'basic_fast', label: 'Extra fast delivery', price: 90, days: 1, multi: false, desc: '1 day delivery' },
                { id: 'basic_page', label: 'Additional page', price: 85, days: 0, multi: true, desc: '+$85 per page' },
                { id: 'basic_revision', label: 'Additional revision', price: 30, days: 1, multi: true, desc: '+1 day' },
                { id: 'basic_plugin', label: 'Additional plugin', price: 40, days: 1, multi: true, desc: '+1 day' },
                { id: 'basic_ecom', label: 'E-commerce functionality', price: 195, days: 3, multi: false, desc: '+3 days' },
                { id: 'basic_product', label: 'Additional product', price: 20, days: 1, multi: true, desc: '+1 day per product' },
                { id: 'basic_payment', label: 'Payment integration', price: 110, days: 1, multi: false, desc: '+1 day' },
                { id: 'basic_autoresponder', label: 'Autoresponder integration', price: 55, days: 1, multi: false, desc: '+1 day' },
                { id: 'basic_hosting', label: 'Hosting setup', price: 65, days: 0, multi: false, desc: '' },
            ],
        },

        standard: {
            tier: 'Standard',
            name: 'Deep Dive',
            desc: 'A full multi-page site (up to 5) where we lean into the anti-grid aesthetic. More complex GSAP.',
            price: 475,
            delivery: 7,
            features: [
                { label: 'Functional website', included: true },
                { label: '5 pages', included: true },
                { label: '5 revisions', included: true },
                { label: 'Content upload', included: true },
                { label: '5 plugins / extensions', included: true },
                { label: 'E-commerce functionality', included: true },
                { label: '5 products', included: true },
                { label: 'Payment integration', included: true },
                { label: 'Opt-in form', included: true },
                { label: 'Autoresponder integration', included: true },
                { label: 'Speed optimization', included: true },
                { label: 'Social media icons', included: true },
                { label: 'Hosting setup', included: false },
            ],
            extras: [
                { id: 'std_fast', label: 'Extra fast delivery', price: 110, days: -4, multi: false, desc: '3-day delivery' },
                { id: 'std_page', label: 'Additional page', price: 85, days: 0, multi: true, desc: '+$85 per page' },
                { id: 'std_revision', label: 'Additional revision', price: 30, days: 1, multi: true, desc: '+1 day' },
                { id: 'std_plugin', label: 'Additional plugin', price: 40, days: 1, multi: true, desc: '+1 day' },
                { id: 'std_product', label: 'Additional product', price: 20, days: 1, multi: true, desc: '+1 day' },
                { id: 'std_autoresponder', label: 'Autoresponder integration', price: 55, days: 1, multi: false, desc: '+1 day' },
                { id: 'std_hosting', label: 'Hosting setup', price: 65, days: 0, multi: false, desc: '' },
            ],
        },

        premium: {
            tier: 'Premium',
            name: 'Atlas Build',
            desc: "The 'everything' package. Custom web app or dashboard with a backend. Architecture; Performance; Logic",
            price: 975,
            delivery: 14,
            features: [
                { label: 'Functional website', included: true },
                { label: '10 pages', included: true },
                { label: 'Unlimited revisions', included: true },
                { label: 'Content upload', included: true },
                { label: '5 plugins / extensions', included: true },
                { label: 'E-commerce functionality', included: true },
                { label: '5 products', included: true },
                { label: 'Payment integration', included: true },
                { label: 'Opt-in form', included: true },
                { label: 'Autoresponder integration', included: true },
                { label: 'Speed optimization', included: true },
                { label: 'Hosting setup', included: true },
                { label: 'Social media icons', included: true },
            ],
            extras: [
                { id: 'prem_fast', label: 'Extra fast delivery', price: 250, days: -7, multi: false, desc: '7-day delivery' },
                { id: 'prem_page', label: 'Additional page', price: 85, days: 0, multi: true, desc: '+$85 per page' },
                { id: 'prem_plugin', label: 'Additional plugin', price: 40, days: 1, multi: true, desc: '+1 day' },
                { id: 'prem_product', label: 'Additional product', price: 20, days: 1, multi: true, desc: '+1 day' },
                { id: 'prem_autoresponder', label: 'Autoresponder integration', price: 55, days: 1, multi: false, desc: '+1 day' },
                { id: 'prem_hosting', label: 'Hosting setup', price: 65, days: 0, multi: false, desc: '' },
            ],
        },
    };

    /* 
       STATE
     */
    let selectedTier = null;
    let totalPrice = 0;
    let totalDays = 0;

    /* 
       RENDER PACKAGE CARDS
     */
    function renderCards() {
        const grid = document.getElementById('packages-grid');
        if (!grid) return;
        grid.innerHTML = '';

        Object.entries(PACKAGES).forEach(([key, pkg]) => {
            const card = document.createElement('div');
            card.className = 'pkg-card';
            card.dataset.tier = key;
            card.id = `pkg-${key}`;

            card.innerHTML = `
        <span class="pkg-badge">${pkg.tier}</span>
        <div class="pkg-name">${pkg.name}</div>
        <p class="pkg-desc">${pkg.desc}</p>
        <div class="pkg-delivery">⏱ ${pkg.delivery} day${pkg.delivery !== 1 ? 's' : ''} delivery</div>
        <ul class="pkg-features">
          ${pkg.features.slice(0, 6).map(f => `
            <li class="pkg-feature">
              <span class="${f.included ? 'pkg-feature-check' : 'pkg-feature-cross'}">${f.included ? '✓' : '✕'}</span>
              ${f.label}
            </li>
          `).join('')}
        </ul>
        <div class="pkg-price"><sup>$</sup>${pkg.price.toLocaleString()}</div>
        <p class="pkg-price-sub">one-time · no recurring fees</p>
        <button class="btn-select" onclick="window.selectPackage('${key}')">Select ${pkg.name}</button>
      `;

            grid.appendChild(card);
        });

        // Trigger GSAP entrance if available
        if (typeof gsap !== 'undefined') {
            gsap.set('.pkg-card', { opacity: 0, y: 60 });
        }
    }

    /* 
       SELECT PACKAGE
     */
    window.selectPackage = function (tier) {
        if (!PACKAGES[tier]) return;
        selectedTier = tier;

        // Highlight card
        document.querySelectorAll('.pkg-card').forEach(c => {
            c.classList.toggle('selected', c.dataset.tier === tier);
        });

        // Match extras panel color to selected tier
        const tierGlowMap = {
            basic: 'panel-glow-blue',
            standard: 'panel-glow-emerald',
            premium: 'panel-glow-amber',
        };
        const extrasPanel = document.getElementById('extras-panel');
        if (extrasPanel) {
            extrasPanel.classList.remove('panel-glow-blue', 'panel-glow-emerald', 'panel-glow-amber',
                'panel-glow-rose', 'panel-glow-cyan', 'panel-glow-violet', 'panel-glow-orange');
            if (tierGlowMap[tier]) extrasPanel.classList.add(tierGlowMap[tier]);
        }

        // Render extras
        renderExtras(tier);

        // Scroll to extras
        const extrasSection = document.getElementById('extras');
        if (extrasSection) {
            extrasSection.classList.add('active');
            setTimeout(() => {
                extrasSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 80);
        }

        updatePriceBar();
    };

    /* 
       RENDER EXTRAS
     */
    function renderExtras(tier) {
        const pkg = PACKAGES[tier];
        const container = document.getElementById('extras-list');
        if (!container) return;

        // Update header
        const header = document.querySelector('.extras-header h3');
        if (header) header.textContent = `Optional Add-ons — ${pkg.name}`;

        container.innerHTML = '';
        pkg.extras.forEach(ex => {
            const row = document.createElement('div');
            row.className = 'extra-row';
            row.innerHTML = `
        <input type="checkbox" class="extra-check" id="${ex.id}" data-price="${ex.price}" data-days="${ex.days}" onchange="window.calculateTotal()">
        <label class="extra-label" for="${ex.id}">${ex.label}</label>
        ${ex.desc ? `<span class="extra-days">${ex.desc}</span>` : ''}
        <span class="extra-price">+$${ex.price}</span>
      `;
            container.appendChild(row);
        });
    }

    /* 
       CALCULATE TOTAL
     */
    window.calculateTotal = function () {
        if (!selectedTier) return;
        const pkg = PACKAGES[selectedTier];

        let price = pkg.price;
        let days = pkg.delivery;

        document.querySelectorAll('.extra-check:checked').forEach(ch => {
            price += parseInt(ch.dataset.price, 10) || 0;
            days += parseInt(ch.dataset.days, 10) || 0;
        });

        totalPrice = price;
        totalDays = Math.max(1, days);

        updatePriceBar();
    };

    /* 
       UPDATE PRICE BAR
     */
    function updatePriceBar() {
        if (!selectedTier) return;
        const pkg = PACKAGES[selectedTier];
        const bar = document.getElementById('price-bar');
        if (!bar) return;

        bar.classList.add('visible');

        const el = (id) => document.getElementById(id);
        if (el('bar-pkg')) el('bar-pkg').textContent = pkg.name;
        if (el('bar-total')) el('bar-total').textContent = `$${(totalPrice || pkg.price).toLocaleString()}`;
        if (el('bar-delivery')) el('bar-delivery').textContent = `${totalDays || pkg.delivery} day${(totalDays || pkg.delivery) !== 1 ? 's' : ''} delivery`;
    }

    /* 
       PLACE ORDER → save to sessionStorage + navigate
     */
    window.goToOrder = function () {
        if (!selectedTier) {
            alert('Please select a package first.');
            return;
        }

        const pkg = PACKAGES[selectedTier];
        const checkedExtras = [];
        document.querySelectorAll('.extra-check:checked').forEach(ch => {
            checkedExtras.push({
                label: ch.nextElementSibling.textContent.trim(),
                price: parseInt(ch.dataset.price, 10),
            });
        });

        const order = {
            tier: selectedTier,
            name: pkg.name,
            tierLabel: pkg.tier,
            basePrice: pkg.price,
            extras: checkedExtras,
            total: totalPrice || pkg.price,
            delivery: totalDays || pkg.delivery,
        };

        sessionStorage.setItem('fr_order', JSON.stringify(order));
        window.location.href = 'order.html';
    };

    /* 
       INIT
     */
    function init() {
        renderCards();

        // Wire "Place Order" button
        const orderBtn = document.getElementById('btn-place-order');
        if (orderBtn) orderBtn.addEventListener('click', window.goToOrder);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
