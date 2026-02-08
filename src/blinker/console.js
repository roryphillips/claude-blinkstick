import { Blinker } from './blinker.js';

/**
 * Console blinker that prints to stdout.
 * Use this for testing or as a reference implementation.
 */
export class ConsoleBlinker extends Blinker {
  async setColor(r, g, b) {
    console.log(`LED: solid color RGB(${r}, ${g}, ${b})`);
  }

  async pulse(r, g, b) {
    console.log(`LED: pulsing RGB(${r}, ${g}, ${b})`);
  }

  async flash(r, g, b, times, interval) {
    console.log(`LED: flash RGB(${r}, ${g}, ${b}) x${times}, then steady`);
  }

  async off() {
    console.log('LED: off');
  }
}
