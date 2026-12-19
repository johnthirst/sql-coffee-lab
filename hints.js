// hints.js - 3-tier click-to-reveal hint controller with cross-window sync
import { MSG } from "./sync.js";

export class HintController {
  constructor(sync) {
    this.sync = sync;
    this.revealedByLesson = new Map(); // lessonId -> count (0..3)
    this.listeners = new Set();

    if (this.sync) {
      this.sync.on(MSG.HINTS_REVEALED, ({ lessonId, count }) => {
        this.revealedByLesson.set(lessonId, count);
        this._notify();
      });
    }
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    for (const fn of this.listeners) fn();
  }

  getCount(lessonId) {
    return this.revealedByLesson.get(lessonId) || 0;
  }

  revealNext(lessonId, totalHints = 3) {
    const cur = this.getCount(lessonId);
    const next = Math.min(totalHints, cur + 1);
    this.revealedByLesson.set(lessonId, next);
    if (this.sync) this.sync.emit(MSG.HINTS_REVEALED, { lessonId, count: next });
    this._notify();
    return next;
  }

  revealAll(lessonId, totalHints = 3) {
    this.revealedByLesson.set(lessonId, totalHints);
    if (this.sync) this.sync.emit(MSG.HINTS_REVEALED, { lessonId, count: totalHints });
    this._notify();
    return totalHints;
  }

  reset(lessonId) {
    this.revealedByLesson.set(lessonId, 0);
    if (this.sync) this.sync.emit(MSG.HINTS_REVEALED, { lessonId, count: 0 });
    this._notify();
    return 0;
  }
}
