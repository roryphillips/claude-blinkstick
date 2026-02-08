import { Blinker } from './blinker.js';

/**
 * Helper to delay execution
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * BlinkStick implementation using the official npm package.
 * Note: The blinkstick package requires native compilation and may not work
 * on all Node.js versions. It's an optional dependency.
 */
export class StickHandle extends Blinker {
  constructor(device, idx = 0) {
    super();
    this.device = device;
    this.idx = idx;
    this.pulseInterval = null;
  }

  /**
   * Stop any running pulse animation
   */
  stopPulse() {
    if (this.pulseInterval) {
      clearInterval(this.pulseInterval);
      this.pulseInterval = null;
    }
  }

  async setColor(r, g, b) {
    this.stopPulse();
    return new Promise((resolve, reject) => {
      this.device.setColor(r, g, b, {
        index: this.idx,
      }, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async pulse(r, g, b) {
    this.stopPulse();

    // Implement a simple pulse effect
    let brightness = 0;
    let increasing = true;
    const step = 0.05;

    this.pulseInterval = setInterval(() => {
      if (increasing) {
        brightness += step;
        if (brightness >= 1) {
          brightness = 1;
          increasing = false;
        }
      } else {
        brightness -= step;
        if (brightness <= 0.1) {
          brightness = 0.1;
          increasing = true;
        }
      }

      const adjustedR = Math.round(r * brightness);
      const adjustedG = Math.round(g * brightness);
      const adjustedB = Math.round(b * brightness);

      this.device.setColor(adjustedR, adjustedG, adjustedB, () => {});
    }, 50);
  }

  async flash(r, g, b, times, interval) {
    this.stopPulse();

    for (let i = 0; i < times; i++) {
      await this.setColor(r, g, b);
      await delay(interval);
      await this.setColor(0, 0, 0);
      await delay(interval);
    }

    // End with steady color
    await this.setColor(r, g, b);
  }

  async off() {
    this.stopPulse();
    return this.setColor(0, 0, 0);
  }

  async close() {
    this.stopPulse();
    await this.off();
  }
}
