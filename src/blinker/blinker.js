/**
 * Colors for different states
 */
export const Colors = {
  WHITE: { r: 255, g: 255, b: 255 },
  YELLOW: { r: 255, g: 200, b: 0 },
  PURPLE: { r: 128, g: 0, b: 255 },
  BLUE: { r: 0, g: 100, b: 255 },
  GREEN: { r: 0, g: 255, b: 0 },
};

/**
 * Blinker interface for LED control.
 * Implement this interface for your LED device.
 */
export class Blinker {
  /**
   * Set the LED to a solid color
   * @param {number} r - Red value (0-255)
   * @param {number} g - Green value (0-255)
   * @param {number} b - Blue value (0-255)
   * @returns {Promise<void>}
   */
  async setColor(r, g, b) {
    throw new Error('Not implemented');
  }

  /**
   * Start a pulsing effect with the given color
   * @param {number} r - Red value (0-255)
   * @param {number} g - Green value (0-255)
   * @param {number} b - Blue value (0-255)
   * @returns {Promise<void>}
   */
  async pulse(r, g, b) {
    throw new Error('Not implemented');
  }

  /**
   * Flash the color a specified number of times, then hold steady
   * @param {number} r - Red value (0-255)
   * @param {number} g - Green value (0-255)
   * @param {number} b - Blue value (0-255)
   * @param {number} times - Number of times to flash
   * @param {number} interval - Interval between flashes in milliseconds
   * @returns {Promise<void>}
   */
  async flash(r, g, b, times, interval) {
    throw new Error('Not implemented');
  }

  /**
   * Turn off the LED
   * @returns {Promise<void>}
   */
  async off() {
    throw new Error('Not implemented');
  }

  /**
   * Close/cleanup the blinker
   * @returns {Promise<void>}
   */
  async close() {}
}
