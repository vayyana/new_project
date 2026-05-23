const User = require('../models/User');
const Pin = require('../models/Pin');

const getProfileByUsername = async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username })
            .populate({
                path: 'savedPins',
                populate: { path: 'creator', select: 'username avatar' }
            })
            .select('-password');

        if (!user) return res.status(404).json({ message: 'User not found' });

        const createdPins = await Pin.find({ creator: user._id })
            .populate('creator', 'username avatar')
            .sort({ createdAt: -1 });

        res.json({
            user,
            createdPins,
            savedPins: user.savedPins
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProfileByUsername };
