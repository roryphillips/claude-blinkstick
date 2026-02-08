import {StickHandle} from "./blinkstick.js";
import {Blinker} from "./blinker.js";

export class BlinkSquareBlinker extends Blinker {
    constructor(device) {
        super()
        this.device = device;
        this.defaultIdx = new StickHandle(device);
    }

    /**
     * Find and connect to the first available BlinkStick
     * @returns {Promise<BlinkSquareBlinker>}
     */
    static async connect() {
        let blinkstick;
        try {
            blinkstick = (await import('blinkstick')).default;
        } catch (err) {
            throw new Error(
                'BlinkStick package not available. Install with: npm install blinkstick\n' +
                'Note: Requires Node.js with native module support and may need older Node.js version.'
            );
        }

        return new Promise((resolve, reject) => {
            const device = blinkstick.findFirst();
            if (!device) {
                reject(new Error('No BlinkStick devices found'));
                return;
            }
            const blinker = new BlinkSquareBlinker(device);
            // Turn off on connect (will be set to proper state by handler)
            blinker.off().then(() => resolve(blinker)).catch(reject);
        });
    }

    index(idx) {
        return new StickHandle(this.device, idx)
    }

    async setColor(r, g, b) {
        return await this.defaultIdx.setColor(r, g, b);
    }

    async pulse(r, g, b) {
        return await this.defaultIdx.pulse(r, g, b);
    }

    async flash(r, g, b, times, interval) {
        return await this.defaultIdx.flash(r, g, b, times, interval);
    }

    async off() {
        return await this.defaultIdx.off();
    }

    async close() {
        return await this.defaultIdx.close();
    }
}