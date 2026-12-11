const User = require('../models/user.model');

async function awardCoins(userId, amount) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { coinPoints: amount } },
    { new: true, select: 'coinPoints' },
  );
  if (!user) {
    throw new Error('Unable to find user while awarding coins');
  }
  return user.coinPoints;
}

module.exports = { awardCoins };
