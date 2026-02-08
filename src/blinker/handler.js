import { Handler } from '../harness/handler.js';
import { Colors } from './blinker.js';

/**
 * Handler that maps Claude Code states to LED actions
 */
export class BlinkerHandler extends Handler {
  /**
   * @param {import('./blinker.js').Blinker} blinker - The blinker to use
   */
  constructor(blinker) {
    super();
    this.blinker = blinker;
  }

  onPending() {
    // White steady light
    const { r, g, b } = Colors.WHITE;
    this.blinker.setColor(r, g, b);
  }

  onWaitingForInput() {
    // Flash yellow, then steady
    const { r, g, b } = Colors.YELLOW;
    this.blinker.flash(r, g, b, 3, 200);
  }

  onWaitingForPermission() {
    // Flash purple, then steady
    const { r, g, b } = Colors.PURPLE;
    this.blinker.flash(r, g, b, 3, 200);
  }

  onWorking() {
    // Pulsing blue
    const { r, g, b } = Colors.BLUE;
    this.blinker.pulse(r, g, b);
  }

  onCompleted() {
    // Flash green, then steady
    const { r, g, b } = Colors.GREEN;
    this.blinker.flash(r, g, b, 3, 200);
  }

  onStateChange(oldState, newState) {
    console.log(`State: ${oldState} -> ${newState}`);
  }
}
