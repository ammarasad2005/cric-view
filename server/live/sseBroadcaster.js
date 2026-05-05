class SSEBroadcaster {
  constructor() {
    this.clients = new Map(); // Map<userId, res>
  }

  register(userId, res) {
    this.clients.set(userId, res);
    console.log(`SSE Client connected: ${userId}. Total clients: ${this.clients.size}`);
  }

  unregister(userId) {
    this.clients.delete(userId);
    console.log(`SSE Client disconnected: ${userId}. Total clients: ${this.clients.size}`);
  }

  // broadcast(fixtureId, payload)
  // In a full implementation, this finds users following the teams in the fixture and sends only to them.
  // For now, broadcasts to all connected clients for simplicity.
  broadcast(fixtureId, payload) {
    const message = `data: ${JSON.stringify({ fixtureId, ...payload })}\n\n`;
    for (const [userId, res] of this.clients.entries()) {
      try {
        res.write(message);
      } catch (err) {
        console.error(`Error sending to client ${userId}:`, err);
        this.unregister(userId);
      }
    }
  }
}

const sseBroadcaster = new SSEBroadcaster();
module.exports = sseBroadcaster;
