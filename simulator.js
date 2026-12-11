/* Pure memory model: no HTML or timers. */
class Simulator {
  constructor(references, frameCount, algorithm) {
    if (!Array.isArray(references) || !references.length || references.length > 80 || references.some(p => !Number.isInteger(p) || p < 0 || p > 99)) throw new Error('Enter 1–80 whole page numbers from 0 to 99.');
    if (!Number.isInteger(frameCount) || frameCount < 1 || frameCount > 8) throw new Error('Choose 1–8 frames.');
    if (!['FIFO', 'LRU'].includes(algorithm)) throw new Error('Choose FIFO or LRU.');
    this.references = references.slice();
    this.algorithm = algorithm;
    this.frames = Array(frameCount).fill(null);
    this.loadedAt = Array(frameCount).fill(-1);
    this.lastUsed = Array(frameCount).fill(-1);
    this.history = [];
    this.hits = 0;
    this.faults = 0;
  }
  get done() { return this.history.length === this.references.length; }
  step() {
    if (this.done) return null;
    const time = this.history.length;
    const page = this.references[time];
    let frame = this.frames.indexOf(page);
    const hit = frame !== -1;
    let evicted = null;
    if (hit) {
      this.hits++;
    } else {
      this.faults++;
      frame = this.frames.indexOf(null);
      if (frame === -1) {
        // FIFO: oldest arrival. LRU: oldest last access.
        const ages = this.algorithm === 'FIFO' ? this.loadedAt : this.lastUsed;
        frame = ages.indexOf(Math.min(...ages));
        evicted = this.frames[frame];
      }
      this.frames[frame] = page;
      this.loadedAt[frame] = time;
    }
    // Hits and faults both update recency, but hits do not change arrival time.
    this.lastUsed[frame] = time;
    const event = {step: time + 1, page, frame, hit, evicted, frames: this.frames.slice()};
    this.history.push(event);
    return event;
  }
  runAll() { while (!this.done) this.step(); return this; }
}
if (typeof module !== 'undefined') module.exports = Simulator;
