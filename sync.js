// sync.js - Cross-window synchronization via BroadcastChannel("coffee-sql-lab")
const CHANNEL_NAME = "coffee-sql-lab";

export class LabSync {
  constructor() {
    this.senderId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    this.handlers = new Map();
    this.channel = (typeof BroadcastChannel !== "undefined")
      ? new BroadcastChannel(CHANNEL_NAME)
      : null;

    if (this.channel) {
      this.channel.onmessage = (event) => {
        const msg = event.data;
        if (!msg || msg.senderId === this.senderId) return; // ignore self-echo
        const list = this.handlers.get(msg.type) || [];
        for (const fn of list) fn(msg.payload, msg);
      };
    }
  }

  on(type, fn) {
    if (!this.handlers.has(type)) this.handlers.set(type, []);
    this.handlers.get(type).push(fn);
    return () => {
      const list = this.handlers.get(type) || [];
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    };
  }

  emit(type, payload = {}) {
    if (!this.channel) return;
    this.channel.postMessage({ type, payload, senderId: this.senderId, ts: Date.now() });
  }

  close() {
    if (this.channel) this.channel.close();
  }
}

export const MSG = {
  SCENARIO_CHANGED: "SCENARIO_CHANGED",
  LESSON_CHANGED: "LESSON_CHANGED",
  DB_MUTATED: "DB_MUTATED",
  HINTS_REVEALED: "HINTS_REVEALED",
};
