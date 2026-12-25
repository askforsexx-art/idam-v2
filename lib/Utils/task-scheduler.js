// Clean-room implementation (semantics from baileys-antiban scheduler, MIT)
// for IDAM-Baileys Batch J-13. Generic named-task scheduler with delays,
// intervals, cancellation, and a concurrency gate.
'use strict';

const { randomUUID } = require('crypto');

class Scheduler {
  constructor(config = {}) {
    this.maxConcurrent = config.maxConcurrent ?? 10;
    this.logger = config.logger || {};
    this.tasks = new Map();
    this.running = 0;
    this.queue = [];
    this.stats = { scheduled: 0, started: 0, completed: 0, failed: 0, cancelled: 0 };
  }

  schedule(nameOrFn, maybeFn, options = {}) {
    const fn = typeof nameOrFn === 'function' ? nameOrFn : maybeFn;
    if (typeof fn !== 'function')
      throw new Error('Scheduler.schedule: a function is required');
    const name = typeof nameOrFn === 'string' ? nameOrFn : (options.name || 'task');
    const id = options.id || randomUUID();
    const task = {
      id,
      name,
      fn,
      delayMs: options.delayMs ?? 0,
      intervalMs: options.intervalMs ?? 0,
      args: options.args || [],
      state: 'scheduled',
      timer: null,
      intervalTimer: null,
    };
    this.tasks.set(id, task);
    this.stats.scheduled++;
    if (task.delayMs > 0) {
      task.timer = setTimeout(() => this.run(task.id), task.delayMs);
      if (typeof task.timer.unref === 'function')
        task.timer.unref();
    } else {
      this.queue.push(id);
      this.pump();
    }
    if (task.intervalMs > 0) {
      task.intervalTimer = setInterval(() => this.run(task.id), task.intervalMs);
      if (typeof task.intervalTimer.unref === 'function')
        task.intervalTimer.unref();
    }
    return id;
  }

  async run(id) {
    const task = this.tasks.get(id);
    if (!task || task.state === 'running')
      return false;
    if (this.running >= this.maxConcurrent) {
      if (!this.queue.includes(id))
        this.queue.push(id);
      return false;
    }
    task.state = 'running';
    this.running++;
    this.stats.started++;
    try {
      await task.fn(...task.args);
      this.stats.completed++;
    } catch (err) {
      this.stats.failed++;
      this.logger.warn?.(`[task-scheduler] task ${task.name} failed: ${err?.message || err}`);
    } finally {
      this.running--;
      if (task.intervalMs > 0) {
        task.state = 'scheduled';
      } else {
        this.tasks.delete(id);
      }
      this.pump();
    }
    return true;
  }

  pump() {
    while (this.running < this.maxConcurrent && this.queue.length) {
      const id = this.queue.shift();
      const task = this.tasks.get(id);
      if (task && task.state === 'scheduled')
        void this.run(id);
    }
  }

  cancel(id) {
    const task = this.tasks.get(id);
    if (!task)
      return false;
    if (task.timer)
      clearTimeout(task.timer);
    if (task.intervalTimer)
      clearInterval(task.intervalTimer);
    this.tasks.delete(id);
    this.queue = this.queue.filter((q) => q !== id);
    this.stats.cancelled++;
    return true;
  }

  stopAll() {
    for (const id of [...this.tasks.keys()])
      this.cancel(id);
  }

  get(id) {
    const task = this.tasks.get(id);
    return task ? { id: task.id, name: task.name, state: task.state, delayMs: task.delayMs, intervalMs: task.intervalMs } : null;
  }

  list() {
    return [...this.tasks.values()].map((t) => ({ id: t.id, name: t.name, state: t.state }));
  }

  getStats() {
    return { ...this.stats, active: this.tasks.size, running: this.running, queued: this.queue.length };
  }
}

module.exports = { Scheduler };
