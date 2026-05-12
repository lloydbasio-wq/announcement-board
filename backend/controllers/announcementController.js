const Announcement = require('../models/Announcement');

class AnnouncementController {
    static async getAll(req, res) {
        try {
            const announcements = await Announcement.getAll();
            res.json(announcements);
        } catch (error) {
            console.error('Error fetching announcements:', error);
            res.status(500).json({ error: 'Error fetching announcements' });
        }
    }

    static async getById(req, res) {
        try {
            const announcement = await Announcement.getById(req.params.id);
            res.json(announcement);
        } catch (error) {
            console.error('Error fetching announcement:', error);
            res.status(404).json({ error: 'Announcement not found' });
        }
    }

    static async create(req, res) {
        try {
            const { title, content, category } = req.body;

            if (!title || !content) {
                return res.status(400).json({ error: 'Title and content are required' });
            }

            const announcement = await Announcement.create({
                title,
                content,
                category: category || 'General',
                authorId: req.user.id,
                author: req.user.email
            });

            res.status(201).json(announcement);
        } catch (error) {
            console.error('Error creating announcement:', error);
            res.status(500).json({ error: 'Error creating announcement' });
        }
    }

    static async update(req, res) {
        try {
            const { title, content, category } = req.body;
            const announcementId = req.params.id;

            // Check if announcement exists
            const existingAnnouncement = await Announcement.getById(announcementId);
            if (!existingAnnouncement) {
                return res.status(404).json({ error: 'Announcement not found' });
            }

            // Check ownership
            if (existingAnnouncement.authorId !== req.user.id) {
                return res.status(403).json({ error: 'Not authorized to update this announcement' });
            }

            const updatedAnnouncement = await Announcement.update(announcementId, {
                title: title || existingAnnouncement.title,
                content: content || existingAnnouncement.content,
                category: category || existingAnnouncement.category,
                authorId: existingAnnouncement.authorId,
                author: existingAnnouncement.author
            });

            res.json(updatedAnnouncement);
        } catch (error) {
            console.error('Error updating announcement:', error);
            res.status(500).json({ error: 'Error updating announcement' });
        }
    }

    static async delete(req, res) {
        try {
            const announcementId = req.params.id;

            // Check if announcement exists
            const existingAnnouncement = await Announcement.getById(announcementId);
            if (!existingAnnouncement) {
                return res.status(404).json({ error: 'Announcement not found' });
            }

            // Check ownership
            if (existingAnnouncement.authorId !== req.user.id) {
                return res.status(403).json({ error: 'Not authorized to delete this announcement' });
            }

            await Announcement.delete(announcementId);
            res.json({ message: 'Announcement deleted successfully' });
        } catch (error) {
            console.error('Error deleting announcement:', error);
            res.status(500).json({ error: 'Error deleting announcement' });
        }
    }
}

module.exports = AnnouncementController;