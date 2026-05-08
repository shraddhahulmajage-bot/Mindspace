document.addEventListener('DOMContentLoaded', () => {
    const authForm = document.getElementById('auth-form');
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const signupFields = document.getElementById('signup-fields');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const submitBtn = document.getElementById('submit-btn');
    const toggleAuthBtn = document.getElementById('toggle-auth-btn');
    const toggleText = document.getElementById('toggle-text');
    const statusMsg = document.getElementById('status-message');

    let isLogin = true;

    const updateUI = () => {
        if (isLogin) {
            authTitle.textContent = 'Welcome back';
            authSubtitle.textContent = 'Continue your journey to emotional wellness.';
            submitBtn.textContent = 'Login';
            signupFields.classList.add('hidden');
            tabLogin.className = 'flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all bg-white shadow-sm text-primary';
            tabSignup.className = 'flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all text-zinc-500 hover:text-zinc-800';
            toggleText.innerHTML = `Don't have an account? <button id="toggle-auth-btn" class="text-primary font-bold hover:underline">Create account</button>`;
        } else {
            authTitle.textContent = 'Join Mindspace';
            authSubtitle.textContent = 'Start your journey to a calmer, clearer mind today.';
            submitBtn.textContent = 'Create Account';
            signupFields.classList.remove('hidden');
            tabSignup.className = 'flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all bg-white shadow-sm text-primary';
            tabLogin.className = 'flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all text-zinc-500 hover:text-zinc-800';
            toggleText.innerHTML = `Already have an account? <button id="toggle-auth-btn" class="text-primary font-bold hover:underline">Sign In</button>`;
        }
        
        // Re-attach listener to the newly created button in toggleText
        const newToggleBtn = document.getElementById('toggle-auth-btn');
        if (newToggleBtn) {
            newToggleBtn.onclick = (e) => {
                e.preventDefault();
                isLogin = !isLogin;
                updateUI();
            };
        }
    };

    tabLogin.addEventListener('click', () => { isLogin = true; updateUI(); });
    tabSignup.addEventListener('click', () => { isLogin = false; updateUI(); });

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const username = document.getElementById('username')?.value.trim();

        if (!email || !password || (!isLogin && !username)) {
            showStatus('Please fill all fields', 'error');
            return;
        }

        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
        const body = isLogin ? { email, password } : { email, password, username };

        submitBtn.disabled = true;
        submitBtn.textContent = isLogin ? 'Logging in...' : 'Creating account...';

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                showStatus(isLogin ? 'Login successful!' : 'Account created!', 'success');
                
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1000);
            } else {
                showStatus(data.message || 'Authentication failed', 'error');
            }
        } catch (error) {
            showStatus('Server connection failed', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = isLogin ? 'Login' : 'Create Account';
        }
    });

    const showStatus = (msg, type) => {
        statusMsg.textContent = msg;
        statusMsg.classList.remove('hidden', 'bg-error/10', 'text-error', 'bg-primary/10', 'text-primary');
        
        if (type === 'error') {
            statusMsg.classList.add('bg-error/10', 'text-error');
        } else {
            statusMsg.classList.add('bg-primary/10', 'text-primary');
        }
        
        setTimeout(() => statusMsg.classList.add('hidden'), 5000);
    };

    updateUI();
});
