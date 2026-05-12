async function loadAnnouncements() {
    const announcementsList = document.getElementById('announcementsList');
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const emptyState = document.getElementById('emptyState');
    
    if (!announcementsList) return;
    
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        if (emptyState) emptyState.style.display = 'none';
        announcementsList.style.display = 'none';
        
        const announcements = await API.getAnnouncements();
        
        loading.style.display = 'none';
        
        const filterCategory = document.getElementById('filterCategory');
        const selectedCategory = filterCategory ? filterCategory.value : 'All';
        
        const filteredAnnouncements = selectedCategory === 'All' 
            ? announcements 
            : announcements.filter(a => (a.category || 'General') === selectedCategory);
        
        if (filteredAnnouncements.length === 0) {
            if (emptyState) {
                emptyState.style.display = 'block';
                emptyState.innerHTML = selectedCategory !== 'All' 
                    ? `<i class="fas fa-search" style="font-size:4rem;color:#6C63FF;margin-bottom:1rem;display:block;"></i><h3>No Announcements Found</h3><p>No announcements in the "${selectedCategory}" category.</p>`
                    : `<i class="fas fa-inbox" style="font-size:4rem;color:#6C63FF;margin-bottom:1rem;display:block;"></i><h3>No Announcements Yet</h3><p>Be the first to post an announcement!</p>`;
            }
            announcementsList.innerHTML = '';
        } else {
            if (emptyState) emptyState.style.display = 'none';
            announcementsList.style.display = 'grid';
            announcementsList.innerHTML = filteredAnnouncements.map(a => createAnnouncementCard(a)).join('');
            addAnnouncementActionListeners();
        }
    } catch (err) {
        loading.style.display = 'none';
        error.innerHTML = `<i class="fas fa-exclamation-circle"></i> Error loading announcements: ${err.message}`;
        error.style.display = 'block';
    }
}

function createAnnouncementCard(announcement) {
    const createdDate = new Date(announcement.createdAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const isOwner = currentUser && currentUser.id === announcement.authorId;
    
    return `
        <div class="announcement-card" data-id="${announcement.id}">
            <div class="announcement-header">
                <h3 class="announcement-title">${escapeHtml(announcement.title)}</h3>
                <span class="announcement-category category-${announcement.category || 'General'}">${escapeHtml(announcement.category || 'General')}</span>
            </div>
            <p class="announcement-content">${escapeHtml(announcement.content)}</p>
            <div class="announcement-meta">
                <div class="meta-info">
                    <span><i class="fas fa-user"></i> ${escapeHtml(announcement.author)}</span>
                    <span><i class="fas fa-clock"></i> ${createdDate}</span>
                </div>
                ${isOwner ? `
                    <div class="announcement-actions">
                        <button class="btn btn-primary btn-sm edit-announcement" data-id="${announcement.id}"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-danger btn-sm delete-announcement" data-id="${announcement.id}"><i class="fas fa-trash-alt"></i> Delete</button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function showDeleteConfirmation(id) {
    const modal = document.getElementById('deleteModal');
    if (!modal) {
        if (confirm('Are you sure you want to delete this announcement?')) {
            deleteAnnouncement(id);
        }
        return;
    }
    
    modal.style.display = 'block';
    
    document.getElementById('confirmDelete').onclick = async () => {
        modal.style.display = 'none';
        await deleteAnnouncement(id);
    };
    
    document.getElementById('cancelDelete').onclick = () => {
        modal.style.display = 'none';
    };
}

async function openEditModal(id) {
    try {
        const announcement = await API.getAnnouncement(id);
        const modal = document.getElementById('editModal');
        if (modal) {
            document.getElementById('editId').value = announcement.id;
            document.getElementById('editTitle').value = announcement.title;
            document.getElementById('editCategory').value = announcement.category || 'General';
            document.getElementById('editContent').value = announcement.content;
            modal.style.display = 'block';
        }
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }
}

async function deleteAnnouncement(id) {
    try {
        await API.deleteAnnouncement(id);
        showToast('Announcement deleted successfully!', 'success');
        loadAnnouncements();
    } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
    }
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = type === 'success' 
        ? `<i class="fas fa-check-circle"></i> ${message}` 
        : `<i class="fas fa-exclamation-circle"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function addAnnouncementActionListeners() {
    document.querySelectorAll('.edit-announcement').forEach(button => {
        button.addEventListener('click', async (e) => {
            e.preventDefault();
            await openEditModal(e.target.closest('.edit-announcement').dataset.id);
        });
    });
    
    document.querySelectorAll('.delete-announcement').forEach(button => {
        button.addEventListener('click', async (e) => {
            e.preventDefault();
            showDeleteConfirmation(e.target.closest('.delete-announcement').dataset.id);
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const filterSelect = document.getElementById('filterCategory');
    if (filterSelect) filterSelect.addEventListener('change', loadAnnouncements);
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').style.display = 'none';
        });
    });
    
    document.querySelectorAll('.cancel-edit').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('editModal').style.display = 'none';
        });
    });
    
    const editForm = document.getElementById('editForm');
    if (editForm) {
        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('editId').value;
            try {
                await API.updateAnnouncement(id, {
                    title: document.getElementById('editTitle').value,
                    category: document.getElementById('editCategory').value,
                    content: document.getElementById('editContent').value
                });
                document.getElementById('editModal').style.display = 'none';
                showToast('Updated successfully!', 'success');
                loadAnnouncements();
            } catch (error) {
                showToast(`Error: ${error.message}`, 'error');
            }
        });
    }
    
    const announcementForm = document.getElementById('announcementForm');
    if (announcementForm) {
        announcementForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                await API.createAnnouncement({
                    title: document.getElementById('title').value,
                    category: document.getElementById('category').value,
                    content: document.getElementById('content').value
                });
                announcementForm.reset();
                showToast('Posted successfully!', 'success');
                loadAnnouncements();
            } catch (error) {
                showToast(`Error: ${error.message}`, 'error');
            }
        });
    }
});