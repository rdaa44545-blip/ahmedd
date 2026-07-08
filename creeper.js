document.addEventListener('DOMContentLoaded', () => {

    const creeperWrap = document.getElementById('creeperWrap');
    const creeper = document.getElementById('creeper');
    const boomBtn = document.getElementById('boomBtn');
    const pupilLeft = document.getElementById('pupilLeft');
    const pupilRight = document.getElementById('pupilRight');
    const eyeLeft = document.getElementById('eyeLeft');

    if (!creeper || !creeperWrap) return;

    /*
        نمط جسم الكريبر (8×8) — تصميم بيكسلي بسيط عملته بنفسي، من غير عينين
        لأن العينين بقوا عنصرين منفصلين بيتحركوا لوحدهم (creeper-eye).
        0 = خلفية خضرا، 1 = بيكسل غامق (الفم).
    */
    const pattern = [
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 1, 1, 0, 0, 0,
        0, 0, 1, 1, 1, 1, 0, 0,
        0, 0, 1, 0, 0, 1, 0, 0,
        0, 0, 1, 1, 1, 1, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0
    ];

    pattern.forEach((cell) => {
        const px = document.createElement('div');
        px.className = cell ? 'creeper-px creeper-px-dark' : 'creeper-px';
        creeper.appendChild(px);
    });

    // ===== العينين بس بتتبع الماوس، الكريبر نفسه ثابت في مكانه =====
    function updateEyes(mouseX, mouseY) {
        [
            { eye: eyeLeft, pupil: pupilLeft },
            { eye: document.getElementById('eyeRight'), pupil: pupilRight }
        ].forEach(({ eye, pupil }) => {
            if (!eye || !pupil) return;
            const rect = eye.getBoundingClientRect();
            const eyeCenterX = rect.left + rect.width / 2;
            const eyeCenterY = rect.top + rect.height / 2;

            const angle = Math.atan2(mouseY - eyeCenterY, mouseX - eyeCenterX);
            const radius = 2.5; // أقصى مسافة تتحرك بيها حدقة العين جوه العين

            const px = Math.cos(angle) * radius;
            const py = Math.sin(angle) * radius;

            pupil.style.transform = `translate(${px}px, ${py}px)`;
        });
    }

    document.addEventListener('mousemove', (e) => {
        updateEyes(e.clientX, e.clientY);
        checkProximity(e.clientX, e.clientY);
    });

    // ===== الكريبر يبدأ "يشحن" لما الماوس يقرب من زرار BOOM =====
    let charging = false;
    let exploded = false;

    function checkProximity(mouseX, mouseY) {
        if (!boomBtn || exploded) return;

        const rect = boomBtn.getBoundingClientRect();
        const btnCenterX = rect.left + rect.width / 2;
        const btnCenterY = rect.top + rect.height / 2;

        const distance = Math.hypot(mouseX - btnCenterX, mouseY - btnCenterY);
        const threshold = 160;

        if (distance < threshold && !charging) {
            charging = true;
            creeper.classList.add('charging');
            startChargeSound();
        } else if (distance >= threshold && charging) {
            charging = false;
            creeper.classList.remove('charging');
            stopChargeSound();
        }
    }

    // ===== إدارة الـ AudioContext (نفس السياق بيتشارك بين صوت الشحن وصوت الانفجار) =====
    let audioCtx = null;

    function getAudioContext() {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    // بنولّد بفر ضجيج (white noise) مرة واحدة ونعيد استخدامه في كل الأصوات
    function createNoiseBuffer(ctx, duration) {
        const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    // ===== صوت الشحن (charge): بيبّات إلكترونية متسارعة بتتصاعد في الحدة، زي عد تنازلي لقنبلة =====
    let chargeNoiseSource = null;
    let chargeNoiseGain = null;
    let chargeBeepTimeout = null;
    let chargeStartTime = 0;

    function playBeep(freq) {
        if (!audioCtx) return;
        const ctx = audioCtx;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now);

        const beepFilter = ctx.createBiquadFilter();
        beepFilter.type = 'lowpass';
        beepFilter.frequency.value = freq * 2.2;

        const beepGain = ctx.createGain();
        beepGain.gain.setValueAtTime(0.0001, now);
        beepGain.gain.linearRampToValueAtTime(0.16, now + 0.012);
        beepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(beepFilter);
        beepFilter.connect(beepGain);
        beepGain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.1);
    }

    function scheduleBeep() {
        if (!audioCtx) return;

        const elapsed = audioCtx.currentTime - chargeStartTime;

        // الحدة والسرعة بيزيدوا كل ما الوقت يعدي، عشان تحس إن العد التنازلي قرب يخلص
        const freq = Math.min(520 + elapsed * 380, 1500);
        playBeep(freq);

        const nextDelay = Math.max(90, 340 - elapsed * 110);
        chargeBeepTimeout = setTimeout(scheduleBeep, nextDelay);
    }

    function startChargeSound() {
        try {
            stopChargeSound();
            const ctx = getAudioContext();

            // فحيح خفيف مستمر تحت البيبات عشان يدي إحساس التوتر
            const noise = ctx.createBufferSource();
            noise.buffer = createNoiseBuffer(ctx, 2);
            noise.loop = true;

            const noiseFilter = ctx.createBiquadFilter();
            noiseFilter.type = 'highpass';
            noiseFilter.frequency.value = 4500;

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.0001, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.15);

            noise.connect(noiseFilter);
            noiseFilter.connect(gain);
            gain.connect(ctx.destination);
            noise.start();

            chargeNoiseSource = noise;
            chargeNoiseGain = gain;
            chargeStartTime = ctx.currentTime;

            scheduleBeep();
        } catch (err) {
            console.warn('تعذر تشغيل صوت الشحن', err);
        }
    }

    function stopChargeSound() {
        if (chargeBeepTimeout) {
            clearTimeout(chargeBeepTimeout);
            chargeBeepTimeout = null;
        }
        if (chargeNoiseSource && audioCtx) {
            try {
                const now = audioCtx.currentTime;
                chargeNoiseGain.gain.cancelScheduledValues(now);
                chargeNoiseGain.gain.setValueAtTime(chargeNoiseGain.gain.value, now);
                chargeNoiseGain.gain.linearRampToValueAtTime(0.0001, now + 0.1);
                chargeNoiseSource.stop(now + 0.12);
            } catch (err) {
                // تجاهل لو المصدر اتوقف قبل كده
            }
            chargeNoiseSource = null;
            chargeNoiseGain = null;
        }
    }

    // ===== صوت الانفجار: قرقعة قصيرة + دوي عميق + شظايا متساقطة، كله من غير ملف صوت خارجي =====
    function playDebrisTick() {
        if (!audioCtx) return;
        const ctx = audioCtx;
        const now = ctx.currentTime;

        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(ctx, 0.05);

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 800 + Math.random() * 1200;
        filter.Q.value = 4;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        src.start(now);
        src.stop(now + 0.08);
    }

    function playExplosionSound() {
        try {
            const ctx = getAudioContext();
            const now = ctx.currentTime;

            // 1) ضربة الارتطام الأولى (impact): طرقة قوية وقصيرة تحس بيها قبل أي حاجة تانية
            const impact = ctx.createBufferSource();
            impact.buffer = createNoiseBuffer(ctx, 0.12);

            const impactFilter = ctx.createBiquadFilter();
            impactFilter.type = 'lowpass';
            impactFilter.frequency.setValueAtTime(1200, now);
            impactFilter.frequency.exponentialRampToValueAtTime(200, now + 0.1);

            const impactGain = ctx.createGain();
            impactGain.gain.setValueAtTime(1, now);
            impactGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

            impact.connect(impactFilter);
            impactFilter.connect(impactGain);
            impactGain.connect(ctx.destination);

            // 2) دبة باص عميقة وتقيلة عشان ثقل الانفجار، بتنزل بسرعة أكبر عشان تحس بضربة قوية أول ما تفرقع
            const thump = ctx.createOscillator();
            thump.type = 'sine';
            thump.frequency.setValueAtTime(150, now);
            thump.frequency.exponentialRampToValueAtTime(15, now + 0.45);

            const thumpGain = ctx.createGain();
            thumpGain.gain.setValueAtTime(1.3, now + 0.005);
            thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

            thump.connect(thumpGain);
            thumpGain.connect(ctx.destination);

            // 3) دوي الانفجار (rumble) بيبدأ عالي وبيهبط ببطء وبيفضل شوية بعد الدبة
            const boom = ctx.createBufferSource();
            boom.buffer = createNoiseBuffer(ctx, 1.1);

            const boomFilter = ctx.createBiquadFilter();
            boomFilter.type = 'lowpass';
            boomFilter.frequency.setValueAtTime(2200, now);
            boomFilter.frequency.exponentialRampToValueAtTime(70, now + 1.0);

            const boomGain = ctx.createGain();
            boomGain.gain.setValueAtTime(0.8, now + 0.03);
            boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

            boom.connect(boomFilter);
            boomFilter.connect(boomGain);
            boomGain.connect(ctx.destination);

            // 4) رنة معدنية خفيفة (metallic ring) عشان تدي الانفجار طابع مميز
            const ring1 = ctx.createOscillator();
            ring1.type = 'triangle';
            ring1.frequency.setValueAtTime(520, now);

            const ring2 = ctx.createOscillator();
            ring2.type = 'triangle';
            ring2.frequency.setValueAtTime(527, now);

            const ringGain = ctx.createGain();
            ringGain.gain.setValueAtTime(0.18, now + 0.02);
            ringGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

            ring1.connect(ringGain);
            ring2.connect(ringGain);
            ringGain.connect(ctx.destination);

            impact.start(now);
            impact.stop(now + 0.13);
            thump.start(now);
            thump.stop(now + 0.7);
            boom.start(now);
            boom.stop(now + 1.15);
            ring1.start(now + 0.02);
            ring1.stop(now + 0.36);
            ring2.start(now + 0.02);
            ring2.stop(now + 0.36);

            // 5) شظايا متساقطة بعد الانفجار مباشرة
            [0.15, 0.3, 0.45, 0.62].forEach((t) => {
                setTimeout(playDebrisTick, t * 1000);
            });
        } catch (err) {
            // لو الـ Web Audio مش متاح لأي سبب، نكمل من غير صوت بدل ما نوقف الموقع
            console.warn('تعذر تشغيل صوت الانفجار', err);
        }
    }

    // ===== زرار BOOM بيفرقع الكريبر =====
    if (boomBtn) {
        boomBtn.addEventListener('click', () => {
            if (exploded) return;

            exploded = true;
            charging = false;
            creeper.classList.remove('charging');
            creeper.classList.add('exploding');
            creeperWrap.classList.add('screen-shake');

            stopChargeSound();
            playExplosionSound();

            setTimeout(() => {
                creeper.classList.remove('exploding');
                creeperWrap.classList.remove('screen-shake');
                exploded = false;
            }, 750);
        });
    }

});
