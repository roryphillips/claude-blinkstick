#!/usr/bin/env node

import { Harness, DEFAULT_SOCKET_PATH, sendEvent } from '../src/harness/index.js';
import { ConsoleBlinker, BlinkSquareBlinker, BlinkerHandler } from '../src/blinker/index.js';

const args = process.argv.slice(2);

function printUsage() {
  console.log('Claude Code BlinkStick Harness');
  console.log();
  console.log('Usage:');
  console.log('  claude-blinker serve [options]    Start the harness daemon');
  console.log('  claude-blinker send <event>       Send an event to the harness');
  console.log();
  console.log('Serve options:');
  console.log('  --socket <path>    Unix socket path (default: /tmp/claude-blinker.sock)');
  console.log('  --blinkstick       Use real BlinkStick (default: console output)');
  console.log();
  console.log('Send options:');
  console.log('  --socket <path>    Unix socket path (default: /tmp/claude-blinker.sock)');
  console.log('  --blocked          Mark event as blocked (for permission events)');
  console.log();
  console.log('Events:');
  console.log('  PreToolUse        Tool is about to be used (blocked=true for permission)');
  console.log('  PostToolUse       Tool has finished executing');
  console.log('  UserPromptSubmit  User submitted a prompt');
  console.log('  Stop              Claude Code finished (triggers completed state)');
  console.log('  Notification      Claude Code needs user input');
  console.log();
  console.log('Direct state commands:');
  console.log('  pending, waiting_for_input, waiting_for_permission, working, completed');
}

function parseArgs(args) {
  const result = {
    command: null,
    socket: DEFAULT_SOCKET_PATH,
    blocked: false,
    useBlinkStick: false,
    event: null,
  };

  let i = 0;
  if (args.length > 0 && !args[0].startsWith('--')) {
    result.command = args[0];
    i = 1;
  }

  while (i < args.length) {
    const arg = args[i];
    if (arg === '--socket' && i + 1 < args.length) {
      result.socket = args[i + 1];
      i += 2;
    } else if (arg === '--blocked') {
      result.blocked = true;
      i += 1;
    } else if (arg === '--blinkstick') {
      result.useBlinkStick = true;
      i += 1;
    } else if (!arg.startsWith('--')) {
      result.event = arg;
      i += 1;
    } else {
      i += 1;
    }
  }

  return result;
}

async function createBlinker(useBlinkStick) {
  if (useBlinkStick) {
    try {
      const device = await BlinkSquareBlinker.connect();
      console.log('Connected to BlinkStick');
      return device;
    } catch (err) {
      console.error('Failed to connect to BlinkStick:', err.message);
      console.log('Falling back to console output');
      return new ConsoleBlinker();
    }
  }
  return new ConsoleBlinker();
}

async function runServer(options) {
  const blinker = await createBlinker(options.useBlinkStick);
  const handler = new BlinkerHandler(blinker);
  const harness = new Harness(handler).withSocketPath(options.socket);

  // Handle graceful shutdown
  const shutdown = async () => {
    console.log('\nShutting down...');
    harness.stop();
    await blinker.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  try {
    await harness.run();
  } catch (err) {
    console.error('Error:', err.message);
    await blinker.close();
    process.exit(1);
  }
}

async function runSend(options) {
  if (!options.event) {
    console.error('Error: event name required');
    console.error('Usage: claude-blinker send <event>');
    process.exit(1);
  }

  const event = {
    event: options.event,
    blocked: options.blocked,
  };

  try {
    await sendEvent(options.socket, event);
    console.log(`Sent event: ${options.event} (blocked=${options.blocked})`);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

async function main() {
  const options = parseArgs(args);

  switch (options.command) {
    case 'serve':
      await runServer(options);
      break;
    case 'send':
      await runSend(options);
      break;
    default:
      printUsage();
      process.exit(options.command ? 1 : 0);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
