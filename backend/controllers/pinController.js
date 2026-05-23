const Pin = require('../models/Pin');
const User = require('../models/User');

const getPins = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const skip = (page - 1) * limit;

        let keyword = {};
        if (req.query.search) {
            keyword.title = { $regex: req.query.search, $options: 'i' };
        }
        if (req.query.category && req.query.category !== 'All') {
            keyword.category = req.query.category;
        }

        const pins = await Pin.find(keyword)
            .populate('creator', 'username avatar')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json(pins);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createPin = async (req, res) => {
    try {
        const { title, description, category } = req.body || {};
        let imageUrl = req.body?.imageUrl;

        if (req.file) {
            imageUrl = `/uploads/${req.file.filename}`;
        }

        if (!title || !imageUrl) {
            return res.status(400).json({ message: 'Title and image are required' });
        }

        const pin = await Pin.create({
            title,
            description,
            imageUrl,
            category,
            creator: req.user._id
        });

        res.status(201).json(pin);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getPinById = async (req, res) => {
    try {
        const pin = await Pin.findById(req.params.id)
            .populate('creator', 'username avatar')
            .populate('comments.user', 'username avatar');

        if (pin) {
            res.json(pin);
        } else {
            res.status(404).json({ message: 'Pin not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const toggleLike = async (req, res) => {
    try {
        const pin = await Pin.findById(req.params.id);
        if (!pin) return res.status(404).json({ message: 'Pin not found' });

        const isLiked = pin.likes.includes(req.user._id);
        if (isLiked) {
            pin.likes = pin.likes.filter((id) => id.toString() !== req.user._id.toString());
        } else {
            pin.likes.push(req.user._id);
        }

        await pin.save();
        res.json(pin.likes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const pin = await Pin.findById(req.params.id);
        if (!pin) return res.status(404).json({ message: 'Pin not found' });

        const comment = { text, user: req.user._id };
        pin.comments.push(comment);
        await pin.save();

        const updatedPin = await Pin.findById(req.params.id).populate('comments.user', 'username avatar');
        res.json(updatedPin.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const toggleSave = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const pinId = req.params.id;

        const isSaved = user.savedPins.includes(pinId);
        if (isSaved) {
            user.savedPins = user.savedPins.filter((id) => id.toString() !== pinId.toString());
        } else {
            user.savedPins.push(pinId);
        }

        await user.save();
        res.json(user.savedPins);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deletePin = async (req, res) => {
    try {
        const pin = await Pin.findById(req.params.id);
        if (!pin) {
            return res.status(404).json({ message: 'Pin not found' });
        }

        // Check ownership
        if (pin.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'User not authorized to delete this pin' });
        }

        // Delete local image file if exists
        if (pin.imageUrl && pin.imageUrl.startsWith('/uploads')) {
            const fs = require('fs');
            const path = require('path');
            const filePath = path.join(__dirname, '..', pin.imageUrl);
            fs.unlink(filePath, (err) => {
                if (err) console.error('Failed to delete image file:', err.message);
            });
        }

        await pin.deleteOne();
        res.json({ message: 'Pin removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getPins, createPin, getPinById, toggleLike, addComment, toggleSave, deletePin };
