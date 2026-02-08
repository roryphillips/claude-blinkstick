# Claude Blinker (Node.js)

Node.js implementation of the Claude Code state indicator using BlinkStick LED.

## Installation

```bash
cd nodify
npm install
```

### Node.js Version

Requires Node.js 18+ (tested with v18.20.8). The `blinkstick` package depends on `node-hid` for USB communication. We use an npm override to get a newer `node-hid` version that compiles on modern systems.

If you see BlinkStick connection errors, ensure:
- You have a BlinkStick device connected via USB
- You have the necessary USB permissions (may need to run with sudo on some systems)

## Usage

### Start the Server

```bash
# Console output (default)
node bin/cli.js serve

# With BlinkStick (if available)
node bin/cli.js serve --blinkstick

# Custom socket path
node bin/cli.js serve --socket /tmp/my-socket.sock
```

### Send Events

```bash
# Send state events
node bin/cli.js send working
node bin/cli.js send waiting_for_input
node bin/cli.js send waiting_for_permission
node bin/cli.js send completed
node bin/cli.js send pending

# Send with blocked flag (for permission events)
node bin/cli.js send PreToolUse --blocked
```

## Project Structure

```
nodify/
├── bin/
│   └── cli.js              # CLI entry point
├── src/
│   ├── harness/
│   │   ├── state.js        # State enum
│   │   ├── handler.js      # Handler interface
│   │   ├── harness.js      # Socket server & state machine
│   │   └── index.js
│   ├── blinker/
│   │   ├── blinker.js      # Blinker interface & colors
│   │   ├── console.js      # Console mock implementation
│   │   ├── blinkstick.js   # BlinkStick implementation
│   │   ├── handler.js      # Maps states to LED actions
│   │   └── index.js
│   └── index.js
└── package.json
```

## States

| State | Trigger | LED Action |
|-------|---------|------------|
| `pending` | Initial / awaiting prompt | White steady |
| `working` | Tool execution | Pulsing blue |
| `waiting_for_input` | Needs user answers | Flash yellow → steady |
| `waiting_for_permission` | Needs permission | Flash purple → steady |
| `completed` | Stop hook | Flash green → steady |

## Programmatic Usage

```javascript
import { Harness, Handler } from './src/index.js';
import { ConsoleBlinker, BlinkerHandler } from './src/blinker/index.js';

// Create a handler
const blinker = new ConsoleBlinker();
const handler = new BlinkerHandler(blinker);

// Create and run the harness
const harness = new Harness(handler);
await harness.run();
```

## Custom Blinker Implementation

Extend the `Blinker` class to support other LED devices:

```javascript
import { Blinker } from './src/blinker/blinker.js';

class MyLED extends Blinker {
  async setColor(r, g, b) {
    // Set solid color
  }

  async pulse(r, g, b) {
    // Pulsing effect
  }

  async flash(r, g, b, times, interval) {
    // Flash then steady
  }

  async off() {
    // Turn off
  }
}
```
