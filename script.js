/* ==========================================================================
   Projexive Plastics — Interactive Landing Page Script
   ========================================================================== */

(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasThree = typeof window.THREE !== 'undefined';
    const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

    // Cohesive botanical & industrial palette for 3D scenes
    const BRAND_COLORS = [
        0x1f6b45, // Deep brand green
        0x4c9368, // Mid emerald
        0x8bb26a, // Botanical sage
        0xb8d4a0, // Soft flake green
        0x3c7ea6, // Recycled PET blue
        0xc98a49  // Warm amber accent
    ];

    /* ----------------------------------------------------------------------
       Loader (snappy, fail-safe)
       ---------------------------------------------------------------------- */
    const loader = document.getElementById('loader');
    const hideLoader = () => {
        if (!loader || loader.classList.contains('is-hidden')) return;
        loader.classList.add('is-hidden');
        setTimeout(() => {
            if (loader.parentNode) loader.style.display = 'none';
        }, 450);
    };

    if (document.readyState === 'complete') {
        setTimeout(hideLoader, 250);
    } else {
        window.addEventListener('load', () => setTimeout(hideLoader, 280), { once: true });
        // Safety net in case an external asset stalls
        setTimeout(hideLoader, 1600);
    }

    /* ----------------------------------------------------------------------
       Navigation, Mobile Menu & Scroll Progress
       ---------------------------------------------------------------------- */
    const navbar = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scrollProgress');
    const menuToggle = document.querySelector('.menu-toggle');
    const primaryNav = document.getElementById('primary-navigation');
    const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = navAnchors
        .map(a => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

    const setMenuOpen = (open) => {
        if (!menuToggle || !primaryNav) return;
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        primaryNav.classList.toggle('is-open', open);
    };

    if (menuToggle && primaryNav) {
        menuToggle.addEventListener('click', () => {
            const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
            setMenuOpen(!expanded);
        });

        primaryNav.addEventListener('click', (event) => {
            if (event.target.closest('a')) setMenuOpen(false);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') setMenuOpen(false);
        });

        document.addEventListener('click', (event) => {
            if (
                primaryNav.classList.contains('is-open') &&
                !primaryNav.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) setMenuOpen(false);
        });
    }

    let scrollTicking = false;
    const updateOnScroll = () => {
        const y = window.scrollY || window.pageYOffset;
        if (navbar) {
            navbar.classList.toggle('scrolled', y > 40);
        }
        if (scrollProgress) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
            scrollProgress.style.width = pct.toFixed(2) + '%';
        }
        if (sections.length) {
            const probe = y + 160;
            let activeId = '';
            sections.forEach(sec => {
                if (probe >= sec.offsetTop) activeId = sec.id;
            });
            navAnchors.forEach(a => {
                const match = a.getAttribute('href') === '#' + activeId;
                a.classList.toggle('is-active', match);
            });
        }
        scrollTicking = false;
    };

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateOnScroll);
        }
    }, { passive: true });
    updateOnScroll();

    /* ----------------------------------------------------------------------
       Smooth Scrolling & Back to Top
       ---------------------------------------------------------------------- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const selector = this.getAttribute('href');
            if (!selector || selector === '#') return;
            const target = document.querySelector(selector);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        });
    });

    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    /* ----------------------------------------------------------------------
       Polymer Filter Pills
       ---------------------------------------------------------------------- */
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const materialCards = Array.from(document.querySelectorAll('.material-card'));

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');
            filterButtons.forEach(b => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-pressed', String(active));
            });

            materialCards.forEach(card => {
                const category = card.getAttribute('data-category') || '';
                const show = filter === 'all' || category.split(' ').includes(filter);
                card.classList.toggle('is-hidden', !show);
            });

            if (hasGsap) {
                setTimeout(() => window.ScrollTrigger.refresh(), 80);
            }
        });
    });

    /* ----------------------------------------------------------------------
       FAQ Accordion (Accessible)
       ---------------------------------------------------------------------- */
    const faqItems = Array.from(document.querySelectorAll('.faq-item'));
    faqItems.forEach(item => {
        const trigger = item.querySelector('.faq-question');
        if (!trigger) return;
        trigger.addEventListener('click', () => {
            const isOpen = item.classList.contains('is-open');
            faqItems.forEach(other => {
                if (other !== item) {
                    other.classList.remove('is-open');
                    const otherBtn = other.querySelector('.faq-question');
                    if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                }
            });
            item.classList.toggle('is-open', !isOpen);
            trigger.setAttribute('aria-expanded', String(!isOpen));
        });
    });

    /* ----------------------------------------------------------------------
       Copy to Clipboard Utility
       ---------------------------------------------------------------------- */
    document.querySelectorAll('[data-copy]').forEach(btn => {
        const originalLabel = btn.textContent;
        btn.addEventListener('click', async () => {
            const value = btn.getAttribute('data-copy');
            if (!value) return;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(value);
                } else {
                    const temp = document.createElement('textarea');
                    temp.value = value;
                    temp.setAttribute('readonly', '');
                    temp.style.position = 'fixed';
                    temp.style.opacity = '0';
                    document.body.appendChild(temp);
                    temp.select();
                    document.execCommand('copy');
                    document.body.removeChild(temp);
                }
                btn.textContent = 'Copied';
                btn.classList.add('is-copied');
                setTimeout(() => {
                    btn.textContent = originalLabel;
                    btn.classList.remove('is-copied');
                }, 1800);
            } catch (_) {
                btn.textContent = 'Failed';
                setTimeout(() => {
                    btn.textContent = originalLabel;
                }, 1500);
            }
        });
    });

    /* ----------------------------------------------------------------------
       Quote / Supply Inquiry Form (Validation + Instant Email / WhatsApp)
       ---------------------------------------------------------------------- */
    const quoteForm = document.getElementById('quoteForm');
    const formSuccess = document.getElementById('formSuccess');
    const sendEmailLink = document.getElementById('sendEmailLink');
    const sendWhatsappLink = document.getElementById('sendWhatsappLink');
    const newInquiryBtn = document.getElementById('newInquiryBtn');

    if (quoteForm && formSuccess) {
        const setFieldError = (input, hasError) => {
            const group = input.closest('.form-group');
            if (!group) return;
            group.classList.toggle('has-error', hasError);
            input.setAttribute('aria-invalid', String(hasError));
        };

        const validateField = (input) => {
            const val = input.value.trim();
            if (input.hasAttribute('required') && !val) {
                setFieldError(input, true);
                return false;
            }
            if (input.type === 'email' && val) {
                const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
                setFieldError(input, !ok);
                return ok;
            }
            if (input.id === 'contactPhone' && val) {
                const digits = val.replace(/\D/g, '');
                const ok = digits.length >= 7;
                setFieldError(input, !ok);
                return ok;
            }
            setFieldError(input, false);
            return true;
        };

        const fields = Array.from(quoteForm.querySelectorAll('.form-control'));
        fields.forEach(field => {
            field.addEventListener('blur', () => validateField(field));
            field.addEventListener('input', () => {
                if (field.closest('.form-group')?.classList.contains('has-error')) {
                    validateField(field);
                }
            });
        });

        quoteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            let valid = true;
            let firstInvalid = null;

            fields.forEach(field => {
                const ok = validateField(field);
                if (!ok) {
                    valid = false;
                    if (!firstInvalid) firstInvalid = field;
                }
            });

            if (!valid) {
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            const name = document.getElementById('contactName').value.trim();
            const company = document.getElementById('contactCompany').value.trim();
            const phone = document.getElementById('contactPhone').value.trim();
            const email = document.getElementById('contactEmail').value.trim();
            const inquiryType = document.getElementById('inquiryType').value;
            const polymer = document.getElementById('polymerType').value;
            const volume = document.getElementById('estimatedVolume').value.trim();
            const message = document.getElementById('contactMessage').value.trim();

            const subject = `Quote Inquiry: ${inquiryType} — ${polymer} (${company || name})`;
            const lines = [
                'Hello Projexive Plastics Team,',
                '',
                `Name: ${name}`,
                company ? `Company: ${company}` : null,
                `Phone: ${phone}`,
                email ? `Email: ${email}` : null,
                `Inquiry Type: ${inquiryType}`,
                `Polymer Grade: ${polymer}`,
                volume ? `Estimated Volume: ${volume}` : null,
                '',
                message ? `Details:\n${message}` : 'Please share pricing and availability details.'
            ].filter(line => line !== null);

            const bodyText = lines.join('\n');

            if (sendEmailLink) {
                sendEmailLink.href = `mailto:info@projexiveplastics.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
            }
            if (sendWhatsappLink) {
                sendWhatsappLink.href = `https://wa.me/919916845703?text=${encodeURIComponent(bodyText)}`;
            }

            quoteForm.style.display = 'none';
            formSuccess.classList.add('is-visible');
            formSuccess.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
        });

        if (newInquiryBtn) {
            newInquiryBtn.addEventListener('click', () => {
                quoteForm.reset();
                fields.forEach(f => setFieldError(f, false));
                formSuccess.classList.remove('is-visible');
                quoteForm.style.display = 'block';
            });
        }
    }

    /* ----------------------------------------------------------------------
       Stats Counter Animation (clean, no duplicate units)
       ---------------------------------------------------------------------- */
    const statNumbers = Array.from(document.querySelectorAll('.stat-number'));
    const formatStat = (value, el) => {
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const formatted = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
        return prefix + formatted + suffix;
    };

    const animateCounter = (el) => {
        if (el.dataset.counted === 'true') return;
        el.dataset.counted = 'true';
        const target = parseFloat(el.getAttribute('data-target') || '0');
        if (prefersReducedMotion) {
            el.textContent = formatStat(target, el);
            return;
        }
        const duration = 1200;
        const start = performance.now();
        const tick = (now) => {
            const elapsed = now - start;
            const progress = Math.min(1, elapsed / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = formatStat(target * eased, el);
            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                el.textContent = formatStat(target, el);
            }
        };
        requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.35 });
        statNumbers.forEach(el => statsObserver.observe(el));
    } else {
        statNumbers.forEach(animateCounter);
    }

    /* ----------------------------------------------------------------------
       Three.js Visuals (Hero + 5 Process Steps)
       Cohesive daylight palette, visibility culling, graceful fallback
       ---------------------------------------------------------------------- */
    const markAllWebGLFallback = () => {
        document.querySelectorAll('.step-visual').forEach(v => v.classList.add('no-webgl'));
    };

    if (hasThree && !prefersReducedMotion) {
        let heroVisible = true;
        let heroRenderer, heroScene, heroCamera;
        const heroCanvas = document.getElementById('three-canvas');
        const plasticPieces = [];
        let mouseX = 0;

        try {
            if (heroCanvas) {
                heroScene = new THREE.Scene();
                const hw = heroCanvas.parentElement ? heroCanvas.parentElement.clientWidth : window.innerWidth;
                const hh = heroCanvas.parentElement ? heroCanvas.parentElement.clientHeight : window.innerHeight;
                heroCamera = new THREE.PerspectiveCamera(65, hw / Math.max(1, hh), 0.1, 100);
                heroRenderer = new THREE.WebGLRenderer({ canvas: heroCanvas, alpha: true, antialias: true, powerPreference: 'low-power' });
                heroRenderer.setSize(hw, hh, false);
                heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

                const pieceCount = window.innerWidth < 768 ? 48 : 85;
                for (let i = 0; i < pieceCount; i++) {
                    const size = Math.random() * 0.28 + 0.08;
                    const geo = Math.random() > 0.45
                        ? new THREE.BoxGeometry(size, size * 0.26, size * 0.78)
                        : new THREE.OctahedronGeometry(size * 0.48, 0);
                    const mat = new THREE.MeshStandardMaterial({
                        color: BRAND_COLORS[Math.floor(Math.random() * BRAND_COLORS.length)],
                        transparent: true,
                        opacity: 0.72,
                        roughness: 0.48,
                        metalness: 0.06,
                        flatShading: true
                    });
                    const mesh = new THREE.Mesh(geo, mat);
                    const origX = (Math.random() - 0.5) * 20;
                    const origY = (Math.random() - 0.5) * 14;
                    const origZ = (Math.random() - 0.5) * 10 - 4;
                    mesh.position.set(origX, origY, origZ);
                    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
                    mesh.userData = {
                        origX,
                        origY,
                        rotX: (Math.random() - 0.5) * 0.008,
                        rotY: (Math.random() - 0.5) * 0.01,
                        offset: Math.random() * Math.PI * 2
                    };
                    heroScene.add(mesh);
                    plasticPieces.push(mesh);
                }

                heroScene.add(new THREE.AmbientLight(0xffffff, 0.85));
                const sun = new THREE.DirectionalLight(0xf6faf2, 0.9);
                sun.position.set(6, 10, 8);
                heroScene.add(sun);
                const fill = new THREE.DirectionalLight(0x9fd095, 0.45);
                fill.position.set(-6, -4, 4);
                heroScene.add(fill);
                heroCamera.position.z = 9;

                document.addEventListener('mousemove', (e) => {
                    mouseX = (e.clientX / window.innerWidth - 0.5) * 0.7;
                }, { passive: true });

                const heroSection = document.getElementById('hero');
                if ('IntersectionObserver' in window && heroSection) {
                    const heroObs = new IntersectionObserver((entries) => {
                        heroVisible = entries[0].isIntersecting;
                    }, { threshold: 0.05 });
                    heroObs.observe(heroSection);
                }

                let heroTime = 0;
                const animateHero = () => {
                    requestAnimationFrame(animateHero);
                    if (!heroVisible) return;
                    heroTime += 0.01;
                    const scrollRatio = Math.min(1.5, (window.scrollY || 0) / Math.max(1, window.innerHeight));

                    for (let i = 0; i < plasticPieces.length; i++) {
                        const p = plasticPieces[i];
                        p.rotation.x += p.userData.rotX;
                        p.rotation.y += p.userData.rotY;
                        // Deterministic position (no runaway drift)
                        const spread = p.userData.origX >= 0 ? scrollRatio * 1.4 : -scrollRatio * 1.4;
                        p.position.x = p.userData.origX + spread;
                        p.position.y = p.userData.origY + Math.sin(heroTime * 1.4 + p.userData.offset) * 0.35;
                    }

                    heroCamera.position.x += (mouseX - heroCamera.position.x) * 0.04;
                    heroCamera.position.y = -scrollRatio * 0.8;
                    heroCamera.lookAt(0, 0, -2);
                    heroRenderer.render(heroScene, heroCamera);
                };
                animateHero();
            }
        } catch (_) {
            if (heroCanvas) heroCanvas.style.display = 'none';
        }

        // Step scene factory
        const originVec = new THREE.Vector3(0, 0, 0);
        const stepConfigs = [
            { id: 'canvas-step1', type: 'collection' },
            { id: 'canvas-step2', type: 'sorting' },
            { id: 'canvas-step3', type: 'shredding' },
            { id: 'canvas-step4', type: 'colorsort' },
            { id: 'canvas-step5', type: 'output' }
        ];

        const createStepScene = (canvasId, type) => {
            const canvas = document.getElementById(canvasId);
            if (!canvas || !canvas.parentElement) return null;
            const wrapper = canvas.parentElement;

            try {
                const w = Math.max(1, wrapper.clientWidth);
                const h = Math.max(1, wrapper.clientHeight);
                const scene = new THREE.Scene();
                const camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 60);
                const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
                renderer.setSize(w, h, false);
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
                camera.position.set(0, 0.6, 6.4);

                scene.add(new THREE.AmbientLight(0xffffff, 0.88));
                const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
                keyLight.position.set(4, 6, 5);
                scene.add(keyLight);
                const rimLight = new THREE.DirectionalLight(0x8bb26a, 0.48);
                rimLight.position.set(-4, -2, 4);
                scene.add(rimLight);

                const objects = [];

                if (type === 'collection') {
                    for (let i = 0; i < 18; i++) {
                        const r = Math.random();
                        const geo = r < 0.38
                            ? new THREE.CylinderGeometry(0.22, 0.22, 0.78, 12)
                            : r < 0.7
                                ? new THREE.BoxGeometry(0.52, 0.46, 0.46)
                                : new THREE.DodecahedronGeometry(0.32, 0);
                        const mat = new THREE.MeshStandardMaterial({
                            color: BRAND_COLORS[i % BRAND_COLORS.length],
                            roughness: 0.42,
                            metalness: 0.05,
                            transparent: true,
                            opacity: 0.9,
                            flatShading: true
                        });
                        const mesh = new THREE.Mesh(geo, mat);
                        mesh.position.set(
                            (Math.random() - 0.5) * 5.2,
                            (Math.random() - 0.5) * 3.0,
                            (Math.random() - 0.5) * 2.2
                        );
                        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
                        mesh.userData = {
                            origY: mesh.position.y,
                            rotX: (Math.random() - 0.5) * 0.01,
                            rotY: (Math.random() - 0.5) * 0.012,
                            offset: Math.random() * Math.PI * 2
                        };
                        scene.add(mesh);
                        objects.push(mesh);
                    }
                } else if (type === 'sorting') {
                    const groupColors = [0x1f6b45, 0x3c7ea6, 0xc98a49, 0x6b5b95];
                    groupColors.forEach((color, gi) => {
                        const angle = (gi / 4) * Math.PI * 2;
                        for (let i = 0; i < 7; i++) {
                            const geo = new THREE.BoxGeometry(0.36, 0.16, 0.3);
                            const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.08, flatShading: true });
                            const mesh = new THREE.Mesh(geo, mat);
                            mesh.position.set(
                                Math.cos(angle) * 1.9 + (Math.random() - 0.5) * 0.45,
                                (Math.random() - 0.5) * 1.9,
                                Math.sin(angle) * 1.9 + (Math.random() - 0.5) * 0.45
                            );
                            mesh.userData = {
                                angle,
                                origY: mesh.position.y,
                                offset: Math.random() * Math.PI * 2
                            };
                            scene.add(mesh);
                            objects.push(mesh);
                        }
                    });
                } else if (type === 'shredding') {
                    const cageGeo = new THREE.BoxGeometry(1.9, 1.9, 1.9);
                    const cageMat = new THREE.MeshBasicMaterial({ color: 0x1f6b45, wireframe: true, transparent: true, opacity: 0.42 });
                    const cage = new THREE.Mesh(cageGeo, cageMat);
                    scene.add(cage);
                    objects.push(cage);

                    for (let i = 0; i < 58; i++) {
                        const s = Math.random() * 0.18 + 0.07;
                        const geo = new THREE.BoxGeometry(s, s * 0.45, s * 0.8);
                        const mat = new THREE.MeshStandardMaterial({
                            color: BRAND_COLORS[i % BRAND_COLORS.length],
                            roughness: 0.45,
                            flatShading: true
                        });
                        const mesh = new THREE.Mesh(geo, mat);
                        mesh.userData = {
                            target: new THREE.Vector3(
                                (Math.random() - 0.5) * 4.8,
                                (Math.random() - 0.5) * 3.4,
                                (Math.random() - 0.5) * 2.6
                            ),
                            rotX: (Math.random() - 0.5) * 0.05,
                            rotY: (Math.random() - 0.5) * 0.05,
                            progress: Math.random()
                        };
                        scene.add(mesh);
                        objects.push(mesh);
                    }
                } else if (type === 'colorsort') {
                    const groups = [
                        { color: 0xdce5df, count: 12, x: -2.2 }, // Clear/Natural
                        { color: 0x3c7ea6, count: 11, x: -0.75 }, // Blue tint
                        { color: 0x2e8555, count: 11, x: 0.75 },  // Green
                        { color: 0xc98a49, count: 10, x: 2.2 }    // Amber/Mixed
                    ];
                    groups.forEach(group => {
                        for (let i = 0; i < group.count; i++) {
                            const geo = new THREE.BoxGeometry(0.26, 0.1, 0.22);
                            const mat = new THREE.MeshStandardMaterial({ color: group.color, roughness: 0.35, flatShading: true });
                            const mesh = new THREE.Mesh(geo, mat);
                            mesh.position.set(
                                (Math.random() - 0.5) * 5,
                                (Math.random() - 0.5) * 3.2,
                                (Math.random() - 0.5) * 1.5
                            );
                            mesh.userData = {
                                targetX: group.x + (Math.random() - 0.5) * 0.45,
                                targetY: (Math.random() - 0.5) * 2.6,
                                offset: Math.random() * Math.PI * 2
                            };
                            scene.add(mesh);
                            objects.push(mesh);
                        }
                    });
                } else if (type === 'output') {
                    const bins = [
                        { color: 0x1f6b45, x: -1.9 },
                        { color: 0x3c7ea6, x: 0 },
                        { color: 0x8bb26a, x: 1.9 }
                    ];
                    bins.forEach(bin => {
                        // Subtle base tray
                        const tray = new THREE.Mesh(
                            new THREE.CylinderGeometry(0.75, 0.68, 0.14, 18),
                            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
                        );
                        tray.position.set(bin.x, -1.25, 0);
                        scene.add(tray);

                        for (let i = 0; i < 18; i++) {
                            const geo = new THREE.BoxGeometry(0.22, 0.08, 0.18);
                            const mat = new THREE.MeshStandardMaterial({ color: bin.color, roughness: 0.4, flatShading: true });
                            const mesh = new THREE.Mesh(geo, mat);
                            const angle = Math.random() * Math.PI * 2;
                            const rad = Math.random() * 0.48;
                            mesh.position.set(
                                bin.x + Math.cos(angle) * rad,
                                -0.95 + Math.random() * 0.9,
                                Math.sin(angle) * rad
                            );
                            mesh.rotation.set(Math.random() * 0.4, Math.random() * Math.PI, Math.random() * 0.4);
                            mesh.userData = {
                                origY: mesh.position.y,
                                offset: Math.random() * Math.PI * 2
                            };
                            scene.add(mesh);
                            objects.push(mesh);
                        }
                    });
                }

                return { scene, camera, renderer, objects, type, wrapper, visible: true };
            } catch (_) {
                wrapper.classList.add('no-webgl');
                return null;
            }
        };

        const stepScenes = stepConfigs
            .map(cfg => createStepScene(cfg.id, cfg.type))
            .filter(Boolean);

        // Visibility culling for smooth 60fps
        if ('IntersectionObserver' in window && stepScenes.length) {
            const stepObs = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    const match = stepScenes.find(s => s.wrapper === entry.target);
                    if (match) match.visible = entry.isIntersecting;
                });
            }, { rootMargin: '120px 0px' });
            stepScenes.forEach(s => stepObs.observe(s.wrapper));
        }

        let stepTime = 0;
        const animateSteps = () => {
            requestAnimationFrame(animateSteps);
            stepTime += 0.016;

            for (let si = 0; si < stepScenes.length; si++) {
                const s = stepScenes[si];
                if (!s.visible) continue;

                for (let i = 0; i < s.objects.length; i++) {
                    const obj = s.objects[i];
                    if (s.type === 'collection') {
                        obj.rotation.x += obj.userData.rotX;
                        obj.rotation.y += obj.userData.rotY;
                        obj.position.y = obj.userData.origY + Math.sin(stepTime * 1.4 + obj.userData.offset) * 0.25;
                    } else if (s.type === 'sorting') {
                        obj.rotation.x += 0.006;
                        obj.rotation.y += 0.01;
                        const radius = 1.65 + Math.sin(stepTime * 0.8) * 0.45;
                        obj.position.x = Math.cos(obj.userData.angle + stepTime * 0.2) * radius;
                        obj.position.z = Math.sin(obj.userData.angle + stepTime * 0.2) * radius;
                        obj.position.y = obj.userData.origY + Math.sin(stepTime * 1.8 + obj.userData.offset) * 0.16;
                    } else if (s.type === 'shredding') {
                        if (i === 0) {
                            obj.rotation.x += 0.006;
                            obj.rotation.y += 0.009;
                            const scale = 1 + Math.sin(stepTime * 1.5) * 0.08;
                            obj.scale.set(scale, scale, scale);
                        } else {
                            obj.userData.progress += 0.004;
                            if (obj.userData.progress >= 1) obj.userData.progress = 0;
                            const ease = 1 - Math.pow(1 - obj.userData.progress, 3);
                            obj.position.lerpVectors(originVec, obj.userData.target, ease);
                            obj.rotation.x += obj.userData.rotX;
                            obj.rotation.y += obj.userData.rotY;
                        }
                    } else if (s.type === 'colorsort') {
                        obj.rotation.x += 0.009;
                        obj.rotation.y += 0.014;
                        obj.position.x += (obj.userData.targetX - obj.position.x) * 0.025;
                        obj.position.y += (obj.userData.targetY - obj.position.y) * 0.02;
                        if (Math.abs(obj.position.x - obj.userData.targetX) < 0.08) {
                            obj.position.x = (Math.random() - 0.5) * 5;
                            obj.position.y = (Math.random() - 0.5) * 3.4 + 1.4;
                        }
                    } else if (s.type === 'output') {
                        obj.rotation.y += 0.005;
                        obj.position.y = obj.userData.origY + Math.sin(stepTime * 1.4 + obj.userData.offset) * 0.06;
                    }
                }
                s.renderer.render(s.scene, s.camera);
            }
        };
        if (stepScenes.length) animateSteps();

        // Resize handling
        const resizeAll = () => {
            if (heroRenderer && heroCamera && heroCanvas && heroCanvas.parentElement) {
                const hw = Math.max(1, heroCanvas.parentElement.clientWidth);
                const hh = Math.max(1, heroCanvas.parentElement.clientHeight);
                heroCamera.aspect = hw / hh;
                heroCamera.updateProjectionMatrix();
                heroRenderer.setSize(hw, hh, false);
            }
            stepScenes.forEach(s => {
                const w = Math.max(1, s.wrapper.clientWidth);
                const h = Math.max(1, s.wrapper.clientHeight);
                s.camera.aspect = w / h;
                s.camera.updateProjectionMatrix();
                s.renderer.setSize(w, h, false);
            });
        };

        window.addEventListener('resize', resizeAll);
        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(resizeAll);
            stepScenes.forEach(s => ro.observe(s.wrapper));
        }
    } else {
        // Reduced motion or Three.js unavailable: show clean SVG fallbacks
        markAllWebGLFallback();
    }

    /* ----------------------------------------------------------------------
       GSAP ScrollTrigger Animations
       ---------------------------------------------------------------------- */
    if (hasGsap && !prefersReducedMotion) {
        gsap.registerPlugin(ScrollTrigger);

        // Reveal helper (plays once, never hides on reverse scroll)
        const revealStagger = (selector, yOffset = 32, stagger = 0.08) => {
            const elements = gsap.utils.toArray(selector);
            if (!elements.length) return;
            gsap.from(elements, {
                y: yOffset,
                opacity: 0,
                duration: 0.75,
                ease: 'power3.out',
                stagger,
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: elements[0],
                    start: 'top 86%',
                    once: true
                }
            });
        };

        revealStagger('.pillar-card', 28, 0.08);
        revealStagger('.stat-item', 26, 0.08);
        revealStagger('.material-card', 28, 0.06);

        gsap.utils.toArray('.process-step').forEach(step => {
            gsap.from(step, {
                y: 42,
                opacity: 0,
                duration: 0.85,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: step,
                    start: 'top 84%',
                    once: true
                }
            });
        });

        // Horizontal scroll showcase on desktop
        const horizontalWrapper = document.getElementById('horizontalWrapper');
        const horizontalSection = document.querySelector('.horizontal-section');
        if (horizontalWrapper && horizontalSection) {
            const mm = gsap.matchMedia();
            mm.add('(min-width: 769px)', () => {
                const getDistance = () => Math.max(0, horizontalWrapper.scrollWidth - window.innerWidth);
                const tween = gsap.to(horizontalWrapper, {
                    x: () => -getDistance(),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: horizontalSection,
                        start: 'top top',
                        end: () => `+=${getDistance()}`,
                        scrub: 0.8,
                        pin: true,
                        anticipatePin: 1,
                        invalidateOnRefresh: true
                    }
                });
                return () => {
                    tween.kill();
                };
            });
        }

        window.addEventListener('load', () => {
            ScrollTrigger.refresh();
        }, { once: true });
    }
})();
