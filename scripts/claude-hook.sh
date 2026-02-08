#!/bin/bash
# Claude Code Hook Script
# This script is called by Claude Code hooks and forwards events to the harness.
#
# Environment variables:
#   CLAUDE_BLINKER_SOCKET - Socket path (default: /tmp/claude-blinker.sock)
#   CLAUDE_HOOK_EVENT     - Set by Claude Code (PreToolUse, PostToolUse, etc.)
#
# Configure in your Claude Code settings (~/.claude/settings.json):
# See example-settings.json for the full configuration.

SOCKET_PATH="${CLAUDE_BLINKER_SOCKET:-/tmp/claude-blinker.sock}"

# Read the hook input from stdin (JSON from Claude Code)
INPUT=$(cat)

# Extract the hook event type from CLAUDE_HOOK_EVENT env var
EVENT="${CLAUDE_HOOK_EVENT:-unknown}"

# For debugging (uncomment to see hook data):
# echo "EVENT: $EVENT" >> /tmp/claude-blinker-debug.log
# echo "INPUT: $INPUT" >> /tmp/claude-blinker-debug.log

# Determine if this event indicates a permission is needed
# For PreToolUse, we check the session_id and tool_name from input
# Permission requirement depends on Claude Code's configuration
BLOCKED="false"

# Send the event to the harness if socket exists
if [ -S "$SOCKET_PATH" ]; then
    echo "{\"event\": \"$EVENT\", \"blocked\": $BLOCKED}" | nc -U "$SOCKET_PATH" 2>/dev/null &
fi

# Don't output anything - this lets the tool proceed normally
# To block a tool, you would output: {"decision": "block", "reason": "..."}
