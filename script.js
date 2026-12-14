/* ===== Sathyaruba N - Portfolio | Week 3 JavaScript ===== */

/* ---------- 1. Dark / Light theme ---------- */
(function () {
    const root = document.documentElement;
    const button = document.getElementById('theme-toggle');
    const STORAGE_KEY = 'theme';

    function currentTheme() {
        return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    function updateButton() {
        const isLight = currentTheme() === 'light';
        button.textContent = isLight ? '\u{1F319}' : '\u2600\uFE0F';
        button.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
        button.setAttribute('aria-pressed', String(isLight));
    }

    button.addEventListener('click', function () {
        const next = currentTheme() === 'light' ? 'dark' : 'light';

        root.classList.add('theme-transition');
        root.setAttribute('data-theme', next);

        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch (e) { /* storage blocked: theme still works for this visit */ }

        updateButton();
        setTimeout(function () { root.classList.remove('theme-transition'); }, 450);
    });

    updateButton();
})();

/* ---------- 2. Mobile menu ---------- */
(function () {
    const menuButton = document.getElementById('menu-toggle');
    const navbar = document.getElementById('navbar');

    function setMenu(open) {
        navbar.classList.toggle('open', open);
        menuButton.classList.toggle('open', open);
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    menuButton.addEventListener('click', function () {
        setMenu(!navbar.classList.contains('open'));
    });

    navbar.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () { setMenu(false); });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setMenu(false);
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 700) setMenu(false);
    });
})();

/* ---------- 3. Active navigation link ---------- */
(function () {
    const links = document.querySelectorAll('.navbar a');
    const sections = document.querySelectorAll('main section[id]');

    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            links.forEach(function (link) {
                const active = link.getAttribute('href') === '#' + entry.target.id;
                link.classList.toggle('active', active);
                if (active) link.setAttribute('aria-current', 'page');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-40% 0px -55% 0px' });

    sections.forEach(function (section) { observer.observe(section); });
})();

/* ---------- 4. Reading progress bar ---------- */
(function () {
    const bar = document.getElementById('progress-bar');
    let ticking = false;

    function update() {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
        bar.style.transform = 'scaleX(' + Math.min(Math.max(progress, 0), 1) + ')';
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            requestAnimationFrame(update);
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', update);
    update();
})();

/* ---------- 5. Contact form validation ---------- */
(function () {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const success = document.getElementById('form-success');
    const MIN_MESSAGE = 10;

    const fields = {
        name: {
            input: form.elements['name'],
            error: document.getElementById('name-error'),
            check: function (value) {
                if (value === '') return 'Please enter your name.';
                if (value.length < 2) return 'Name must be at least 2 characters.';
                if (!/^\p{L}[\p{L} .'-]*$/u.test(value)) return "Name can contain only letters, spaces, . ' and -";
                return '';
            }
        },
        email: {
            input: form.elements['email'],
            error: document.getElementById('email-error'),
            check: function (value) {
                if (value === '') return 'Please enter your email address.';
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
                    return 'Please enter a valid email address (for example, name@example.com).';
                }
                return '';
            }
        },
        message: {
            input: form.elements['message'],
            error: document.getElementById('message-error'),
            check: function (value) {
                if (value === '') return 'Please write a message.';
                if (value.length < MIN_MESSAGE) {
                    return 'Message must be at least ' + MIN_MESSAGE + ' characters (now ' + value.length + ').';
                }
                return '';
            }
        }
    };

    function validateField(field) {
        const message = field.check(field.input.value.trim());
        field.error.textContent = message;
        field.input.classList.toggle('invalid', message !== '');
        field.input.setAttribute('aria-invalid', String(message !== ''));
        return message === '';
    }

    Object.keys(fields).forEach(function (key) {
        const field = fields[key];

        field.input.addEventListener('blur', function () {
            if (field.input.value !== '') validateField(field);
        });

        field.input.addEventListener('input', function () {
            success.hidden = true;
            if (field.input.classList.contains('invalid')) validateField(field);
        });
    });

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        success.hidden = true;

        let firstInvalid = null;
        Object.keys(fields).forEach(function (key) {
            if (!validateField(fields[key]) && !firstInvalid) {
                firstInvalid = fields[key].input;
            }
        });

        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }

        const name = fields.name.input.value.trim();
        success.textContent = 'Thank you, ' + name + '! Your message was validated successfully.';
        success.hidden = false;
        form.reset();
        Object.keys(fields).forEach(function (key) {
            fields[key].input.removeAttribute('aria-invalid');
        });
    });
})();

/* ---------- 6. Back to top button ---------- */
(function () {
    const button = document.getElementById('back-to-top');
    const SHOW_AFTER = 300;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function toggleButton() {
        button.classList.toggle('show', window.scrollY > SHOW_AFTER);
    }

    window.addEventListener('scroll', toggleButton, { passive: true });

    button.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });

    toggleButton();
})();

/* ---------- 7. Particle network background ---------- */
(function () {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // orange tones (light theme uses darker versions)
    const PALETTES = {
        dark: {
            colors: ['251,157,116', '251,170,116', '251,184,116', '251,197,116', '251,211,116'],
            line: '255,140,0', lineAlpha: 0.24, fillAlpha: 0.035, dotAlpha: 0.8, glowAlpha: 0.12
        },
        light: {
            colors: ['189,60,5', '189,79,5', '189,97,5', '189,115,5', '189,134,5'],
            line: '190,92,12', lineAlpha: 0.2, fillAlpha: 0.03, dotAlpha: 0.6, glowAlpha: 0.06
        }
    };
    const COLOR_WEIGHTS = [0.2, 0.2, 0.2, 0.2, 0.2];
    const MAX_TRIANGLES = 40;

    let width = 0, height = 0, linkDist = 140;
    let particles = [], linked = null;
    let frameId = null, lastTime = 0, resizeTimer = null;

    function pickColor() {
        let roll = Math.random(), sum = 0;
        for (let i = 0; i < COLOR_WEIGHTS.length; i++) {
            sum += COLOR_WEIGHTS[i];
            if (roll < sum) return i;
        }
        return 0;
    }

    function createParticle() {
        const speed = 5 + Math.random() * 10;      // pixels per second
        const angle = Math.random() * Math.PI * 2;
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 0.7 + Math.random() * 1.5,
            c: pickColor()
        };
    }

    // fewer particles on small screens to save battery
    function targetCount() {
        const count = Math.round((width * height) / 14500);
        return width < 700 ? Math.min(Math.max(count, 20), 32)
                           : Math.min(Math.max(count, 28), 95);
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        linkDist = width < 700 ? 95 : 135;

        const target = targetCount();
        while (particles.length < target) particles.push(createParticle());
        particles.length = target;
        particles.forEach(function (p) {
            p.x = Math.min(p.x, width);
            p.y = Math.min(p.y, height);
        });
        linked = new Uint8Array(target * target);
        draw();
    }

    function update(dt) {
        particles.forEach(function (p) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.x < 0 || p.x > width) { p.vx *= -1; p.x = Math.min(Math.max(p.x, 0), width); }
            if (p.y < 0 || p.y > height) { p.vy *= -1; p.y = Math.min(Math.max(p.y, 0), height); }
        });
    }

    function draw() {
        const pal = PALETTES[root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'];
        const n = particles.length;
        const maxD2 = linkDist * linkDist;
        const neighbours = [];

        ctx.clearRect(0, 0, width, height);
        linked.fill(0);
        ctx.lineWidth = 0.7;

        // connecting lines (fade out with distance)
        for (let i = 0; i < n; i++) {
            neighbours[i] = [];
            for (let j = i + 1; j < n; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const d2 = dx * dx + dy * dy;
                if (d2 >= maxD2) continue;

                const alpha = (1 - Math.sqrt(d2) / linkDist) * pal.lineAlpha;
                ctx.strokeStyle = 'rgba(' + pal.line + ',' + alpha.toFixed(3) + ')';
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();

                linked[i * n + j] = 1;
                neighbours[i].push(j);
            }
        }

        // faint triangles where three particles are all connected
        let triangles = 0;
        for (let i = 0; i < n && triangles < MAX_TRIANGLES; i++) {
            const nb = neighbours[i];
            for (let a = 0; a < nb.length - 1 && triangles < MAX_TRIANGLES; a++) {
                for (let b = a + 1; b < nb.length && triangles < MAX_TRIANGLES; b++) {
                    const j = nb[a], k = nb[b];
                    if (!linked[j * n + k]) continue;

                    ctx.fillStyle = 'rgba(' + pal.colors[particles[i].c] + ',' + pal.fillAlpha + ')';
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.lineTo(particles[k].x, particles[k].y);
                    ctx.closePath();
                    ctx.fill();
                    triangles++;
                }
            }
        }

        // glowing dots
        particles.forEach(function (p) {
            const color = pal.colors[p.c];
            ctx.fillStyle = 'rgba(' + color + ',' + pal.glowAlpha + ')';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(' + color + ',' + pal.dotAlpha + ')';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function frame(time) {
        frameId = requestAnimationFrame(frame);

        const minGap = width < 700 ? 33 : 0;          // about 30 fps on phones
        if (time - lastTime < minGap) return;

        const dt = Math.min((time - lastTime) / 1000, 0.05);
        lastTime = time;
        update(dt);
        draw();
    }

    function start() {
        if (frameId || reduceMotion.matches || document.hidden) return;
        lastTime = performance.now();
        frameId = requestAnimationFrame(frame);
    }

    function stop() {
        if (frameId) {
            cancelAnimationFrame(frameId);
            frameId = null;
        }
    }

    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            // ignore small height changes (mobile address bar showing/hiding)
            if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 150) return;
            resize();
        }, 200);
    });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else start();
    });

    reduceMotion.addEventListener('change', function () {
        if (reduceMotion.matches) { stop(); draw(); } else { start(); }
    });

    // redraw colours when the theme changes (needed when animation is paused)
    new MutationObserver(function () {
        if (!frameId) draw();
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    resize();
    start();
})();
