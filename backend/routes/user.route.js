const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const { authenticateUser } = require('../middlewares/auth');
const controllers = require('../controllers/auth.controller');
const User = require('../models/user.model');

router.get('/me', authenticateUser, controllers.currentUserController);

router.post('/subscription', authenticateUser, async (req, res) => {
  try {
    const { plan } = req.body || {};
    const prices = { base: 199, standard: 399, pro: 1999 };
    if (!Object.hasOwn(prices, plan)) {
      return res.status(400).json({ message: 'Choose a valid subscription plan' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      {
        $set: {
          subscriptionPlan: plan,
          subscriptionStatus: 'active',
          subscriptionStartedAt: new Date(),
        },
      },
      { new: true, select: 'subscriptionPlan subscriptionStatus subscriptionStartedAt' },
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      message: 'Demo subscription activated',
      subscription: {
        plan: user.subscriptionPlan,
        status: user.subscriptionStatus,
        startedAt: user.subscriptionStartedAt,
        simulated: true,
        monthlyPrice: prices[user.subscriptionPlan],
      },
    });
  } catch (error) {
    console.error('Unable to activate demo subscription:', error);
    return res.status(500).json({ message: 'Unable to activate subscription' });
  }
});

router.post('/:userId/follow', authenticateUser, async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const currentUserId = req.user.userId;
    if (new mongoose.Types.ObjectId(userId).equals(currentUserId)) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const [currentUser, targetUser] = await Promise.all([
      User.findById(currentUserId).select('following'),
      User.findById(userId).select('followers'),
    ]);
    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (!targetUser) {
      return res.status(404).json({ message: 'User to follow not found' });
    }

    const alreadyFollowing = currentUser.following.some(
      (id) => id.toString() === targetUser._id.toString(),
    );
    if (!alreadyFollowing) {
      await Promise.all([
        User.updateOne(
          { _id: currentUserId },
          { $addToSet: { following: targetUser._id } },
        ),
        User.updateOne(
          { _id: targetUser._id },
          { $addToSet: { followers: currentUserId } },
        ),
      ]);
    }

    return res.status(200).json({
      message: 'User followed',
      data: {
        following: true,
        followingCount: currentUser.following.length + (alreadyFollowing ? 0 : 1),
        followersCount: targetUser.followers.length + (alreadyFollowing ? 0 : 1),
      },
    });
  } catch (error) {
    console.error('Unable to follow user:', error);
    return res.status(500).json({ message: 'Unable to follow user' });
  }
});

router.delete('/:userId/follow', authenticateUser, async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const currentUserId = req.user.userId;
    if (new mongoose.Types.ObjectId(userId).equals(currentUserId)) {
      return res.status(400).json({ message: 'You cannot unfollow yourself' });
    }

    const [currentUser, targetUser] = await Promise.all([
      User.findById(currentUserId).select('following'),
      User.findById(userId).select('followers'),
    ]);
    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (!targetUser) {
      return res.status(404).json({ message: 'User to unfollow not found' });
    }

    const alreadyFollowing = currentUser.following.some(
      (id) => id.toString() === targetUser._id.toString(),
    );
    if (alreadyFollowing) {
      await Promise.all([
        User.updateOne(
          { _id: currentUserId },
          { $pull: { following: targetUser._id } },
        ),
        User.updateOne(
          { _id: targetUser._id },
          { $pull: { followers: currentUserId } },
        ),
      ]);
    }

    return res.status(200).json({
      message: 'User unfollowed',
      data: {
        following: false,
        followingCount: currentUser.following.length - (alreadyFollowing ? 1 : 0),
        followersCount: targetUser.followers.length - (alreadyFollowing ? 1 : 0),
      },
    });
  } catch (error) {
    console.error('Unable to unfollow user:', error);
    return res.status(500).json({ message: 'Unable to unfollow user' });
  }
});

module.exports = router;