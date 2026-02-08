/**
 * Handler interface for responding to Claude Code state changes.
 * Extend this class and override methods to handle state changes.
 */
export class Handler {
  /**
   * Called when Claude Code becomes idle (awaiting new prompt).
   * Suggested: white steady light
   */
  onPending() {}

  /**
   * Called when Claude Code is waiting for user input
   * (answers to questions, plan confirmation, etc).
   * Suggested: flash yellow, then steady
   */
  onWaitingForInput() {}

  /**
   * Called when Claude Code needs permission for a tool use.
   * Suggested: flash purple, then steady
   */
  onWaitingForPermission() {}

  /**
   * Called when Claude Code is actively working.
   * Suggested: pulsing blue
   */
  onWorking() {}

  /**
   * Called when Claude Code finishes work (Stop hook).
   * Suggested: flash green, then steady
   */
  onCompleted() {}

  /**
   * Called for any state change, providing both old and new state.
   * This is called in addition to the specific state handlers above.
   * @param {string} oldState - The previous state
   * @param {string} newState - The new state
   */
  onStateChange(oldState, newState) {}
}
