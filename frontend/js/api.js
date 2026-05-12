const API_BASE_URL = 'http://localhost:3000/api';

class API {
    static async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers,
            },
            ...options,
        };

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            return data;
        } catch (error) {
            if (error.message === 'Failed to fetch') {
                throw new Error('Unable to connect to server. Please check your connection.');
            }
            throw error;
        }
    }

    // Auth endpoints
    static async login(credentials) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
    }

    static async signup(userData) {
        return this.request('/auth/signup', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }

    static async getProfile() {
        return this.request('/auth/profile');
    }

    // Forgot Password
    static async forgotPassword(data) {
        return this.request('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // Announcement endpoints
    static async getAnnouncements() {
        return this.request('/announcements');
    }

    static async getAnnouncement(id) {
        return this.request(`/announcements/${id}`);
    }

    static async createAnnouncement(announcementData) {
        return this.request('/announcements', {
            method: 'POST',
            body: JSON.stringify(announcementData),
        });
    }

    static async updateAnnouncement(id, announcementData) {
        return this.request(`/announcements/${id}`, {
            method: 'PUT',
            body: JSON.stringify(announcementData),
        });
    }

    static async deleteAnnouncement(id) {
        return this.request(`/announcements/${id}`, {
            method: 'DELETE',
        });
    }
}