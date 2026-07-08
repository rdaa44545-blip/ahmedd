document.addEventListener('DOMContentLoaded', () => {

    const shelf = document.getElementById('shelf');
    const introTitle = document.getElementById('introTitle');
    const ambientLayer = document.getElementById('ambientLayer');

    const overlay = document.getElementById('zoomOverlay');
    const zoomBook = document.getElementById('zoomBook');
    const pageLeft = document.getElementById('pageLeft');
    const turnPage1 = document.getElementById('turnPage1');
    const turnPage2 = document.getElementById('turnPage2');
    const coverFront = document.getElementById('coverFront');
    const pageTwoFront = document.getElementById('pageTwoFront');
    const zoomTitle = document.getElementById('zoomTitle');
    const zoomMood = document.getElementById('zoomMood');
    const zoomMechanics = document.getElementById('zoomMechanics');
    const zoomClose = document.getElementById('zoomClose');

    const userName = localStorage.getItem('shadowUserName') || '';

    if (userName) {
        introTitle.textContent = `يلا يا ${userName}، اختار لعبة من المكتبة`;
    }

    // ===== بناء الرف كأنه رف أفلام/ألعاب حقيقي =====
    games.forEach((game) => {
        const spine = document.createElement('div');
        spine.className = 'spine';
        spine.style.setProperty('--spine-color', game.accent);
        spine.style.setProperty('--spine-bg', game.bg);
        spine.setAttribute('tabindex', '0');
        spine.setAttribute('role', 'button');
        spine.setAttribute('aria-label', game.name);

        if (game.special === 'dirt') {
            // بلوكة تراب مايكرافت (تصميم CSS، مش صورة حقيقية)
            spine.classList.add('dirt-block');
        } else if (game.image) {
            spine.style.backgroundImage = `url(${game.image})`;
            spine.classList.add('has-image');
        }

        // كابشن باسم اللعبة بيبان لما الكتاب يتحول مربع عند الـ hover
        const caption = document.createElement('span');
        caption.className = 'spine-caption';
        caption.textContent = game.name;
        spine.appendChild(caption);

        spine.addEventListener('click', () => openZoom(game, spine));
        spine.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openZoom(game, spine);
            }
        });

        shelf.appendChild(spine);
    });

    // ===== عناصر طايرة في خلفية الشاشة تعبّر عن جو كل لعبة =====
    function buildAmbientLayer() {
        if (!ambientLayer) return;

        const perGame = 9; // عدد العناصر الطايرة لكل لعبة

        games.forEach((game) => {
            if (!game.ambient) return;

            for (let i = 0; i < perGame; i++) {
                const el = document.createElement('div');
                el.classList.add('ambient-item');

                if (game.ambient === 'blocks') {
                    el.classList.add('ambient-block');
                } else if (game.ambient === 'rings') {
                    el.classList.add('ambient-ring');
                } else if (game.ambient === 'leaves') {
                    el.classList.add('ambient-leaf');
                    el.textContent = '🍃';
                } else if (game.ambient === 'webs') {
                    el.classList.add('ambient-web');
                    el.textContent = '🕸️';
                } else if (game.ambient === 'embers') {
                    el.classList.add('ambient-ember');
                } else if (game.ambient === 'static') {
                    el.classList.add('ambient-static');
                } else if (game.ambient === 'mist') {
                    el.classList.add('ambient-mist');
                }

                // موقع وتوقيت عشوائي لكل عنصر عشان الحركة تبان طبيعية
                const left = Math.random() * 100;
                const delay = (Math.random() * 8).toFixed(2);
                const duration = (14 + Math.random() * 10).toFixed(2);
                const size = 10 + Math.random() * 14;
                const drift = (Math.random() * 60 - 30).toFixed(0);

                el.style.left = left + '%';
                el.style.animationDelay = delay + 's';
                el.style.animationDuration = duration + 's';
                el.style.setProperty('--drift', drift + 'px');

                if (game.ambient !== 'leaves') {
                    el.style.width = size + 'px';
                    el.style.height = size + 'px';
                }

                ambientLayer.appendChild(el);
            }
        });
    }

    buildAmbientLayer();

    // ===== تفاعل التكبير (الكتاب بيكبر، وبعدين صفحاته بتتقلب واحدة ورا التانية زي كتاب حقيقي) =====
    let openTimeout1 = null;
    let openTimeout2 = null;

    function setCoverVisual(el, game) {
        el.classList.remove('dirt-block');
        el.textContent = '';
        el.style.background = '';

        if (game.special === 'dirt') {
            el.classList.add('dirt-block');
        } else if (game.image) {
            el.style.background = `url(${game.image}) center / cover no-repeat`;
        } else {
            el.textContent = game.name;
            el.style.background = game.bg;
        }
    }

    function openZoom(game, spineEl) {
        const rect = spineEl.getBoundingClientRect();
        const fromX = rect.left + rect.width / 2 - window.innerWidth / 2;
        const fromY = rect.top + rect.height / 2 - window.innerHeight / 2;

        zoomBook.style.setProperty('--from-x', fromX + 'px');
        zoomBook.style.setProperty('--from-y', fromY + 'px');
        zoomBook.style.setProperty('--accent', game.accent);

        // الصفحة الشمال ثابتة وبتوري فن الغلاف طول الوقت
        setCoverVisual(pageLeft, game);

        // الصفحة الأولى اللي بتتقلب (الغلاف)، بتوري نفس فن الغلاف برضه
        setCoverVisual(coverFront, game);

        // الصفحة التانية اللي بتتقلب بعدها (صفحة عنوان انتقالية)
        pageTwoFront.textContent = game.name;
        pageTwoFront.style.color = game.accent;
        pageTwoFront.style.background = 'linear-gradient(135deg, #141414, #050505)';

        zoomTitle.textContent = game.name;

        const greeting = userName ? `بص يا ${userName}، ` : '';
        zoomMood.textContent = greeting + game.mood;

        zoomMechanics.innerHTML = game.mechanics.map(m => `<li>${m}</li>`).join('');

        turnPage1.classList.remove('flip');
        turnPage2.classList.remove('flip');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        // نستنى الكتاب يوصل لحجمه في النص الأول، وبعدين نقلب الصفحة الأولى (الغلاف)
        clearTimeout(openTimeout1);
        clearTimeout(openTimeout2);

        openTimeout1 = setTimeout(() => {
            turnPage1.classList.add('flip');
        }, 450);

        // وبعد ما الصفحة الأولى تخلص تقليبها، تيجي الصفحة الثانية تتقلب هي كمان
        openTimeout2 = setTimeout(() => {
            turnPage2.classList.add('flip');
        }, 1150);
    }

    function closeZoom() {
        clearTimeout(openTimeout1);
        clearTimeout(openTimeout2);
        overlay.classList.remove('active');
        turnPage1.classList.remove('flip');
        turnPage2.classList.remove('flip');
        document.body.style.overflow = '';
    }

    zoomClose.addEventListener('click', closeZoom);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeZoom();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeZoom();
    });

});
