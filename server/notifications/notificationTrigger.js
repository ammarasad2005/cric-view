const Notification = require('../models/Notification');
const emailSender = require('./emailSender');

const trigger = async (fixtureId, eventType) => {
  try {
    // Find all active notifications for this fixture (match or parent series)
    // Needs complex querying in full implementation. This is simplified.
    const notifications = await Notification.find({ 
      isActive: true, 
      $or: [
        { type: 'match', targetId: fixtureId },
        // { type: 'series', targetId: seriesId } // require finding the seriesId first
      ]
    }).populate('user');

    for (const notif of notifications) {
      // Check user's specific preference for this event type
      if (notif.preferences && notif.preferences[eventType]) {
        // Enqueue the email
        emailSender.enqueue(notif.user, eventType, { _id: fixtureId, matchNumber: 'Current Match' });
      }
    }
  } catch (error) {
    console.error(`Notification trigger failed for ${fixtureId} (${eventType}):`, error);
  }
};

module.exports = { trigger };
