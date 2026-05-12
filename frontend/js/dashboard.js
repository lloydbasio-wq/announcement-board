// Dashboard specific functionality
async function initDashboard() {
    await loadDashboardData();
    setupFilterListener();
}

async function loadDashboardData() {
    try {
        const announcements = await API.getAnnouncements();
        const currentUser = JSON.parse(localStorage.getItem('user'));
        
        // Update statistics
        updateDashboardStats(announcements, currentUser);
        
        // Display announcements
        renderMyAnnouncements(announcements, currentUser);
        renderAllAnnouncements(announcements, currentUser);
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        const errorDiv = document.getElementById('error');
        if (errorDiv) {
            errorDiv.textContent = `Error loading dashboard: ${error.message}`;
            errorDiv.style.display = 'block';
        }
    }
}

function updateDashboardStats(announcements, currentUser) {
    // Total announcements
    const totalEl = document.getElementById('totalAnnouncements');
    if (totalEl) totalEl.textContent = announcements.length;
    
    // My announcements
    const myEl = document.getElementById('myAnnouncements');
    if (myEl && currentUser) {
        const myAnnouncements = announcements.filter(a => a.authorId === currentUser.id);
        myEl.textContent = myAnnouncements.length;
    }
    
    // Categories count
    const categoriesEl = document.getElementById('categoriesCount');
    if (categoriesEl) {
        const categories = new Set(announcements.map(a => a.category || 'General'));
        categoriesEl.textContent = categories.size;
    }
}

function renderMyAnnouncements(announcements, currentUser) {
    const container = document.getElementById('myAnnouncementsList');
    if (!container || !currentUser) return;
    
    const myAnnouncements = announcements.filter(a => a.authorId === currentUser.id);
    
    if (myAnnouncements.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">You haven\'t posted any announcements yet.</p>';
        return;
    }
    
    container.innerHTML = myAnnouncements.map(announcement => {
        const createdDate = new Date(announcement.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        return `
            <div class="announcement-card" data-id="${announcement.id}">
                <div class="announcement-header">
                    <h3 class="announcement-title">${escapeHtml(announcement.title)}</h3>
                    <span class="announcement-category category-${announcement.category || 'General'}">
                        ${escapeHtml(announcement.category || 'General')}
                    </span>
                </div>
                <p class="announcement-content">${escapeHtml(announcement.content)}</p>
                <div class="announcement-meta">
                    <span>📅 ${createdDate}</span>
                    <div class="announcement-actions">
                        <button class="btn btn-primary btn-sm edit-announcement" data-id="${announcement.id}">✏️ Edit</button>
                        <button class="btn btn-danger btn-sm delete-announcement" data-id="${announcement.id}">🗑️ Delete</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    // Add event listeners
    addAnnouncementActionListeners();
}

function renderAllAnnouncements(announcements, currentUser) {
    const container = document.getElementById('allAnnouncementsList');
    if (!container) return;
    
    const filterCategory = document.getElementById('filterCategory');
    const selectedCategory = filterCategory ? filterCategory.value : 'All';
    
    const filteredAnnouncements = selectedCategory === 'All' 
        ? announcements 
        : announcements.filter(a => (a.category || 'General') === selectedCategory);
    
    if (filteredAnnouncements.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No announcements found.</p>';
        return;
    }
    
    container.innerHTML = filteredAnnouncements.map(announcement => {
        const createdDate = new Date(announcement.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const isOwner = currentUser && currentUser.id === announcement.authorId;
        
        return `
            <div class="announcement-card" data-id="${announcement.id}">
                <div class="announcement-header">
                    <h3 class="announcement-title">${escapeHtml(announcement.title)}</h3>
                    <span class="announcement-category category-${announcement.category || 'General'}">
                        ${escapeHtml(announcement.category || 'General')}
                    </span>
                </div>
                <p class="announcement-content">${escapeHtml(announcement.content)}</p>
                <div class="announcement-meta">
                    <div class="meta-info">
                        <span>✍️ ${escapeHtml(announcement.author)}</span>
                        <span>📅 ${createdDate}</span>
                    </div>
                    ${isOwner ? `
                        <div class="announcement-actions">
                            <button class="btn btn-primary btn-sm edit-announcement" data-id="${announcement.id}">✏️ Edit</button>
                            <button class="btn btn-danger btn-sm delete-announcement" data-id="${announcement.id}">🗑️ Delete</button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
    
    // Add event listeners
    addAnnouncementActionListeners();
}

function setupFilterListener() {
    const filterSelect = document.getElementById('filterCategory');
    if (filterSelect) {
        filterSelect.addEventListener('change', () => {
            loadDashboardData();
        });
    }
}