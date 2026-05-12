const axios = require('axios');

const JSON_SERVER_URL = 'http://localhost:3000/api/db';

class User {
    static async findByEmail(email) {
        try {
            const response = await axios.get(`${JSON_SERVER_URL}/users?email=${email}`);
            return response.data[0] || null;
        } catch (error) {
            throw new Error('Error finding user');
        }
    }

    static async findById(id) {
        try {
            const response = await axios.get(`${JSON_SERVER_URL}/users/${id}`);
            return response.data;
        } catch (error) {
            return null;
        }
    }

    static async create(userData) {
        try {
            const response = await axios.post(`${JSON_SERVER_URL}/users`, userData);
            return response.data;
        } catch (error) {
            throw new Error('Error creating user');
        }
    }
}

module.exports = User;