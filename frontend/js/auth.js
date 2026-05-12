// Check authentication state
function checkAuthState() {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    const loginLink = document.getElementById('loginLink');
    const logoutBtn = document.getElementById('logoutBtn');
    const createForm = document.getElementById('createForm');
    const dashboardLink = document.getElementById('dashboardLink');
    const signupLink = document.getElementById('signupLink');
    
    if (token && userData) {
        if (loginLink) loginLink.style.display = 'none';
        if (signupLink) signupLink.style.display = 'none';
        if (logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            logoutBtn.textContent = 'Logout';
            logoutBtn.addEventListener('click', logout);
        }
        if (createForm) createForm.style.display = 'block';
        if (dashboardLink) dashboardLink.style.display = 'inline-block';
        
        const welcomeBanner = document.getElementById('welcomeBanner');
        if (welcomeBanner) welcomeBanner.style.display = 'none';
        
        displayUserInfo();
    } else {
        if (loginLink) loginLink.style.display = 'inline-block';
        if (signupLink) signupLink.style.display = 'inline-block';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (createForm) createForm.style.display = 'none';
        if (dashboardLink) dashboardLink.style.display = 'none';
        
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage === 'dashboard.html') {
            window.location.href = 'login.html';
        }
    }
}

// Display user information
function displayUserInfo() {
    const userInfo = document.getElementById('userInfo');
    if (userInfo) {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            userInfo.innerHTML = `
                <div class="user-welcome">
                    <span><i class="fas fa-user-circle"></i> Welcome, ${user.username}</span>
                    <small>${user.email}</small>
                </div>
            `;
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Login form handler
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorDiv = document.getElementById('loginError');
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            
            try {
                errorDiv.style.display = 'none';
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
                
                const response = await API.login({ email, password });
                
                localStorage.setItem('token', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                
                window.location.href = 'dashboard.html';
            } catch (error) {
                errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${error.message}`;
                errorDiv.style.display = 'block';
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
            }
        });
    }

    // Signup form handler
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorDiv = document.getElementById('signupError');
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            
            try {
                errorDiv.style.display = 'none';
                
                if (password.length < 6) {
                    throw new Error('Password must be at least 6 characters');
                }
                
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
                
                await API.signup({ username, email, password });
                
                errorDiv.className = 'success-message';
                errorDiv.innerHTML = '<i class="fas fa-check-circle"></i> Account created successfully! Redirecting to login...';
                errorDiv.style.display = 'block';
                
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
                
            } catch (error) {
                errorDiv.className = 'error-message';
                errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${error.message}`;
                errorDiv.style.display = 'block';
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-user-plus"></i> Sign Up';
            }
        });
    }

    // ============ FORGOT PASSWORD ============
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    const forgotPasswordModal = document.getElementById('forgotPasswordModal');
    
    if (forgotPasswordLink && forgotPasswordModal) {
        // Open modal
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            forgotPasswordModal.style.display = 'block';
            document.getElementById('forgotPasswordMessage').style.display = 'none';
            document.getElementById('forgotEmail').value = '';
        });
        
        // Close modal
        forgotPasswordModal.querySelector('.close').addEventListener('click', () => {
            forgotPasswordModal.style.display = 'none';
        });
        
        document.querySelector('.cancel-forgot').addEventListener('click', () => {
            forgotPasswordModal.style.display = 'none';
        });
        
        // Close on outside click
        window.addEventListener('click', (e) => {
            if (e.target === forgotPasswordModal) {
                forgotPasswordModal.style.display = 'none';
            }
        });
        
        // Handle forgot password form
        const forgotPasswordForm = document.getElementById('forgotPasswordForm');
        forgotPasswordForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('forgotEmail').value;
            const messageDiv = document.getElementById('forgotPasswordMessage');
            const submitBtn = forgotPasswordForm.querySelector('button[type="submit"]');
            
            try {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
                
                const response = await API.forgotPassword({ email });
                
                messageDiv.className = 'success-message';
                messageDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${response.message}`;
                messageDiv.style.display = 'block';
                
            } catch (error) {
                messageDiv.className = 'error-message';
                messageDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${error.message}`;
                messageDiv.style.display = 'block';
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-search"></i> Find Account';
            }
        });
    }
});