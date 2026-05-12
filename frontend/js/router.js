// Simple client-side router
class Router {
    constructor() {
        this.routes = {
            public: ['index.html', 'login.html', 'signup.html'],
            protected: ['dashboard.html']
        };
        
        this.init();
    }
    
    init() {
        // Check authentication on page load
        this.checkAuth();
        
        // Handle navigation
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-link]')) {
                e.preventDefault();
                this.navigate(e.target.href);
            }
        });
        
        // Handle browser back/forward buttons
        window.addEventListener('popstate', () => {
            this.checkAuth();
        });
    }
    
    checkAuth() {
        const token = localStorage.getItem('token');
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        // If on protected page and not authenticated
        if (this.routes.protected.includes(currentPage) && !token) {
            window.location.href = 'login.html';
            return false;
        }
        
        // If authenticated and on auth pages, redirect to dashboard
        if (this.routes.public.slice(1).includes(currentPage) && token) {
            window.location.href = 'dashboard.html';
            return false;
        }
        
        return true;
    }
    
    navigate(url) {
        window.history.pushState({}, '', url);
        this.checkAuth();
        window.location.href = url;
    }
}

// Initialize router
const router = new Router();

// Export for use in other files
window.router = router;