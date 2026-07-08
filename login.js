document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const message = document.getElementById('ddd');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const fieldName = document.getElementById('fieldName');
    const submitBtn = document.getElementById('submitBtn');
    const tabSignup = document.getElementById('tabSignup');
    const tabLogin = document.getElementById('tabLogin');

    let mode = 'signup';

    // ===== لو فيه حساب متسيف من قبل، منعملش دخول تلقائي، بس بنسهّلها عليه: =====
    // بنفتحله تبويب "Log In" على طول وبنحط الإيميل بتاعه جاهز، وهو بس يكتب الباسورد ويدوس دخول.
    function getSavedAccount() {
        try {
            const raw = localStorage.getItem('shadowAccount');
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            return null;
        }
    }

    const savedAccount = getSavedAccount();

    // ===== التبديل بين تبويب "Sign Up" و "Log In" =====
    function setMode(newMode) {
        mode = newMode;
        message.textContent = '';

        if (mode === 'signup') {
            tabSignup.classList.add('active');
            tabLogin.classList.remove('active');
            fieldName.classList.remove('collapsed');
            nameInput.required = true;
            submitBtn.textContent = 'SIGN UP';
        } else {
            tabLogin.classList.add('active');
            tabSignup.classList.remove('active');
            fieldName.classList.add('collapsed');
            nameInput.required = false;
            submitBtn.textContent = 'LOG IN';
        }
    }

    tabSignup.addEventListener('click', () => setMode('signup'));
    tabLogin.addEventListener('click', () => setMode('login'));

    if (savedAccount && savedAccount.email) {
        setMode('login');
        emailInput.value = savedAccount.email;
        passwordInput.focus();
    } else {
        setMode('signup');
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        if (mode === 'signup') {
            if (!name || !email || !password) {
                message.style.color = '';
                message.textContent = 'برجاء ملء كل الحقول';
                return;
            }

            if (password.length < 6) {
                message.style.color = '';
                message.textContent = 'الباسورد لازم يكون 6 أحرف على الأقل';
                return;
            }

            // نسيب بيانات الحساب محفوظة في المتصفح عشان في المرة الجاية يدخل على طول من غير ما يسجل تاني
            const account = { name, email, password };
            localStorage.setItem('shadowAccount', JSON.stringify(account));
            localStorage.setItem('shadowUserName', name);

            message.style.color = 'lightgreen';
            message.textContent = `hi ${name}`;

            setTimeout(() => {
                window.location.href = 'library.html';
            }, 900);

        } else {
            // وضع Log In: بنتأكد إن الإيميل والباسورد متطابقين مع الحساب المحفوظ
            if (!email || !password) {
                message.style.color = '';
                message.textContent = 'برجاء ملء كل الحقول';
                return;
            }

            const account = getSavedAccount();

            if (!account) {
                message.style.color = '';
                message.textContent = 'مفيش حساب متسجل على الجهاز ده، اعمل Sign Up الأول';
                return;
            }

            if (account.email !== email || account.password !== password) {
                message.style.color = '';
                message.textContent = 'الإيميل أو الباسورد غلط';
                return;
            }

            localStorage.setItem('shadowUserName', account.name || '');

            message.style.color = 'lightgreen';
            message.textContent = `hi ${account.name || ''}`;

            setTimeout(() => {
                window.location.href = 'library.html';
            }, 900);
        }
    });
});
