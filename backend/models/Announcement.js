const axios = require('axios');

const JSON_SERVER_URL = 'http://localhost:3000/api/db';

class Announcement {
    static async getAll() {
        try {
            const response = await axios.get(`${JSON_SERVER_URL}/announcements`);
            return response.data;
        } catch (error) {
            throw new Error('Error fetching announcements');
        }
    }

    static async getById(id) {
        try {
            const response = await axios.get(`${JSON_SERVER_URL}/announcements/${id}`);
            return response.data;
        } catch (error) {
            throw new Error('Announcement not found');
        }
    }

    static async create(announcementData) {
        try {
            const response = await axios.post(`${JSON_SERVER_URL}/announcements`, {
                ...announcementData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            return response.data;
        } catch (error) {
            throw new Error('Error creating announcement');
        }
    }

    static async update(id, announcementData) {
        try {
            const response = await axios.put(`${JSON_SERVER_URL}/announcements/${id}`, {
                ...announcementData,
                updatedAt: new Date().toISOString()
            });
            return response.data;
        } catch (error) {
            throw new Error('Error updating announcement');
        }
    }

    static async delete(id) {
        try {
            await axios.delete(`${JSON_SERVER_URL}/announcements/${id}`);
            return { success: true };
        } catch (error) {
            throw new Error('Error deleting announcement');
        }
    }
}

module.exports = Announcement;