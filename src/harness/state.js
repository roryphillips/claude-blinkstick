/**
 * State represents the current state of Claude Code
 */
export const State = {
  PENDING: 'pending',
  WAITING_FOR_INPUT: 'waiting_for_input',
  WAITING_FOR_PERMISSION: 'waiting_for_permission',
  WORKING: 'working',
  COMPLETED: 'completed',
};

/**
 * Parse a string to a State value
 * @param {string} s - The string to parse
 * @returns {string} The corresponding state
 */
export function parseState(s) {
  const states = Object.values(State);
  if (states.includes(s)) {
    return s;
  }
  return State.PENDING;
}
