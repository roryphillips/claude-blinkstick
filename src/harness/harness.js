import net from 'net';
import fs from 'fs';
import { State } from './state.js';

export const DEFAULT_SOCKET_PATH = '/tmp/claude-blinker.sock';

/**
 * Harness manages the state machine and dispatches to handlers
 */
export class Harness {
  /**
   * @param {import('./handler.js').Handler} handler - The handler for state changes
   */
  constructor(handler) {
    this.handler = handler;
    this.currentState = State.PENDING;
    this.socketPath = DEFAULT_SOCKET_PATH;
    this.server = null;
  }

  /**
   * Set a custom socket path
   * @param {string} path - The socket path
   * @returns {Harness} this for chaining
   */
  withSocketPath(path) {
    this.socketPath = path;
    return this;
  }

  /**
   * Get the current state
   * @returns {string} The current state
   */
  getCurrentState() {
    return this.currentState;
  }

  /**
   * Set the state and notify the handler
   * @param {string} newState - The new state
   */
  setState(newState) {
    const oldState = this.currentState;
    if (oldState === newState) {
      return;
    }
    this.currentState = newState;

    // Notify handler
    this.handler.onStateChange(oldState, newState);

    switch (newState) {
      case State.PENDING:
        this.handler.onPending();
        break;
      case State.WAITING_FOR_INPUT:
        this.handler.onWaitingForInput();
        break;
      case State.WAITING_FOR_PERMISSION:
        this.handler.onWaitingForPermission();
        break;
      case State.WORKING:
        this.handler.onWorking();
        break;
      case State.COMPLETED:
        this.handler.onCompleted();
        break;
    }
  }

  /**
   * Process an event from Claude Code hooks
   * @param {Object} event - The event object
   * @param {string} event.event - The event name
   * @param {boolean} [event.blocked] - Whether the event is blocked
   */
  processEvent(event) {
    const newState = this.mapEventToState(event);
    this.setState(newState);
  }

  /**
   * Map a Claude Code hook event to a state
   * @param {Object} event - The event object
   * @returns {string} The corresponding state
   */
  mapEventToState(event) {
    switch (event.event) {
      // Tool use events
      case 'PreToolUse':
        return event.blocked ? State.WAITING_FOR_PERMISSION : State.WORKING;
      case 'PostToolUse':
        return State.WORKING;

      // User input events
      case 'UserPromptSubmit':
        return State.WORKING;
      case 'Stop':
        return State.COMPLETED;

      // Notification that input is needed
      case 'Notification':
        return State.WAITING_FOR_INPUT;

      // Direct state commands (for manual/testing use)
      case 'pending':
        return State.PENDING;
      case 'waiting_for_input':
        return State.WAITING_FOR_INPUT;
      case 'waiting_for_permission':
        return State.WAITING_FOR_PERMISSION;
      case 'working':
        return State.WORKING;
      case 'completed':
        return State.COMPLETED;

      default:
        return this.currentState;
    }
  }

  /**
   * Start the harness, listening on a Unix socket for events
   * @returns {Promise<void>}
   */
  run() {
    return new Promise((resolve, reject) => {
      // Clean up any existing socket
      if (fs.existsSync(this.socketPath)) {
        fs.unlinkSync(this.socketPath);
      }

      this.server = net.createServer((socket) => {
        this.handleConnection(socket);
      });

      this.server.on('error', (err) => {
        reject(err);
      });

      this.server.listen(this.socketPath, () => {
        // Set socket permissions
        fs.chmodSync(this.socketPath, 0o600);
        console.log(`Harness listening on ${this.socketPath}`);
        console.log(`Initial state: ${this.currentState}`);

        // Notify handler of initial state
        this.handler.onPending();
      });
    });
  }

  /**
   * Stop the harness
   */
  stop() {
    if (this.server) {
      this.server.close();
      if (fs.existsSync(this.socketPath)) {
        fs.unlinkSync(this.socketPath);
      }
    }
  }

  /**
   * Handle an incoming socket connection
   * @param {net.Socket} socket - The socket connection
   */
  handleConnection(socket) {
    let buffer = '';

    socket.on('data', (data) => {
      buffer += data.toString();
      const lines = buffer.split('\n');
      buffer = lines.pop(); // Keep incomplete line in buffer

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const event = JSON.parse(line);
          console.log('Received event:', event);
          this.processEvent(event);
          console.log('Current state:', this.currentState);
        } catch (err) {
          console.error('Invalid event JSON:', line);
        }
      }
    });

    socket.on('error', (err) => {
      console.error('Socket error:', err.message);
    });
  }
}

/**
 * Send an event to a running harness
 * @param {string} socketPath - The socket path
 * @param {Object} event - The event to send
 * @returns {Promise<void>}
 */
export function sendEvent(socketPath, event) {
  return new Promise((resolve, reject) => {
    const client = net.createConnection(socketPath, () => {
      client.write(JSON.stringify(event) + '\n');
      client.end();
      resolve();
    });

    client.on('error', (err) => {
      reject(new Error(`Failed to connect to harness: ${err.message}`));
    });
  });
}
