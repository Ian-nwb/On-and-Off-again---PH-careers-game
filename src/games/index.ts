export interface GameInfo {
  id: string;
  name: string;
  line: string;
}

/** What you can play in the breakroom. */
export const GAMES: GameInfo[] = [
  { id: 'phish', name: 'Phish or fine', line: 'Ten mails. Which ones would you report?' },
  { id: 'ports', name: 'Port sprint', line: 'Numbers and services against the clock' },
  { id: 'crimp', name: 'Crimp it', line: 'Eight wires, one right order' },
  { id: 'subnet', name: 'Same network?', line: 'Two addresses, one second' },
  { id: 'words', name: 'Alphabet soup', line: 'What do all these letters mean?' },
  { id: 'plugs', name: "What's that plug?", line: 'Name it before somebody trips over it' },
  { id: 'rush', name: 'Priority rush', line: 'P1 or P5? The phone keeps ringing' },
  { id: 'tenkey', name: 'Ten keys', line: 'Numbers with one hand, like a real encoder' },
  { id: 'typing', name: 'Type it', line: 'One minute. How fast, and how clean?' },
];
