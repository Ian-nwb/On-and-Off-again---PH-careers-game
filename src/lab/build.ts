import type { Defect, PartId, PcView, SpotId, WireId } from '../world/pc';

export interface BuildStep {
  id: string;
  /** Written on the key. */
  name: string;
  /** What it is, in one line, for people who tap the wrong thing. */
  what: string;
  /** Which model or cable moves. */
  part?: PartId;
  wire?: WireId;
  view: PcView;
  /** What Mags says before. */
  take: string;
  /** What to do once it is in your hand. */
  where?: string;
  /** Right places. Memory has two of them. */
  spots?: SpotId[];
  /** Other places you could tap, and why not. */
  not?: Partial<Record<SpotId, string>>;
  /** Asked instead of a place. */
  ask?: { q: string; options: { text: string; why: string; ok?: boolean }[] };
  /** What Mags says afterwards. */
  why: string;
  /** Has to be in first. The text is what you hear otherwise. */
  needs?: Record<string, string>;
  /** Possible in another order, but not clever. No penalty. */
  better?: Record<string, string>;
}

export const BUILD: BuildStep[] = [
  {
    id: 'touch',
    name: 'My hands',
    what: 'Your hands come first',
    view: 'board',
    take: 'This is a motherboard, the floor plan of the whole PC. Everything gets plugged into it. But before you touch it: you are charged.',
    ask: {
      q: 'How do you get rid of the static electricity?',
      options: [
        { text: 'Touch bare metal, or wear the wrist strap', why: '', ok: true },
        { text: 'Rub your hands on your sweater', why: 'Now you are a thunderstorm. That makes it much worse.' },
        { text: 'Put on rubber gloves', why: 'They do not take the charge away. And you cannot feel anything.' },
      ],
    },
    why: 'You only feel a spark above about 3,000 volts. A chip can die from less than 100. So touch metal every time you come back to the table.',
  },
  {
    id: 'cpu',
    name: 'Processor',
    what: 'The processor does the thinking. The small square chip with the metal lid.',
    part: 'cpu',
    view: 'socket',
    take: 'Take the processor. That is the small square chip with a metal lid, the part that does all the thinking.',
    where: 'See the golden triangle in the corner? There is one on the socket, too. Turn the chip until they meet, and then tap the socket.',
    spots: ['socket'],
    why: 'It drops in by its own weight. If a processor needs force, it is turned the wrong way, and you are about to bend tiny pins.',
    needs: { touch: 'Zap. You felt nothing, but the chip did. Ground yourself first.' },
  },
  {
    id: 'ram',
    name: 'Memory',
    what: 'Memory holds what is open right now. The long sticks with golden contacts.',
    part: 'ram1',
    view: 'slots',
    take: 'Now the memory, also called RAM. Two long sticks with golden contacts at the edge.',
    where: 'Two sticks, four slots. Count from the processor, and use the second and the fourth. Tap them.',
    spots: ['slot2', 'slot4'],
    not: { slot1: 'The PC might start, but the two sticks could not work as a team. With two sticks you use slot 2 and slot 4.', slot3: 'Not this one. Slots 2 and 4 belong together, the manual calls them A2 and B2.' },
    why: 'Click on both sides. In the right slots, the processor reads from both sticks at the same time. That is called dual channel, and it is free speed.',
    needs: { touch: 'Zap. Memory hates that. Ground yourself first.' },
  },
  {
    id: 'ssd',
    name: 'SSD',
    what: 'The SSD keeps your files when the power is off. The tiny stick, much shorter than memory.',
    part: 'ssd',
    view: 'lower',
    take: 'The SSD keeps your files, even without power. This kind is called M.2. It looks like a stick of chewing gum.',
    where: 'It slides in flat, right on the board. Which slot has "M.2" written next to it?',
    spots: ['m2'],
    not: { pcie2: 'That is a slot for expansion cards. An SSD of this shape does not fit.', sata: 'SATA is for disks with a cable. This one has no cable at all.', pcie1: 'That is the place for the graphics card.' },
    why: 'In at an angle, down flat, one tiny screw. Every technician in the world has lost that screw at least once.',
    needs: { touch: 'Zap. Goodbye, data. Ground yourself first.' },
  },
  {
    id: 'board',
    name: 'Motherboard',
    what: 'The motherboard connects everything. The big green one.',
    part: 'board',
    view: 'case',
    take: 'That was easier on the table, right? Now the motherboard moves into the case.',
    where: 'The case has small brass posts that keep the board away from the metal. Tap the place for the board.',
    spots: ['tray'],
    why: 'One screw for every post. If the back of the board touches metal in the wrong place, you get a short circuit. That is what the posts are for.',
    needs: { touch: 'Zap. Ground yourself first, then touch the board.' },
  },
  {
    id: 'psu',
    name: 'Power supply',
    what: 'The power supply turns the power from the wall into something parts can use. The heavy black box.',
    part: 'psu',
    view: 'case',
    take: 'The heavy black box is the power supply. It turns the power from the wall into the small voltages that the parts need.',
    where: 'It has its own corner, at the bottom.',
    spots: ['bay'],
    why: 'It is the only part that you never open, not even a dead one. Everything else in here is harmless when the plug is out.',
    better: { board: 'Possible. But first the board, or you have to work around this box all the time.' },
  },
  {
    id: 'atx',
    name: '24-pin cable',
    what: 'The widest cable of all. It feeds the motherboard.',
    wire: 'atx',
    view: 'right',
    take: 'Power for everybody. Take the thickest cable first, the one with 24 pins. It feeds the motherboard.',
    where: 'Look for a socket that is just as long.',
    spots: ['atx24'],
    not: { sata: 'Those are for the data of disks. Much too small.', slot4: 'That is a slot for memory.' },
    why: 'It has to click. Half plugged in is one of the classic reasons for a PC that is completely dead.',
    needs: { board: 'Where to? The motherboard is not in the case yet.', psu: 'This cable comes out of the power supply. There is none yet.' },
  },
  {
    id: 'eps',
    name: '8-pin cable for the processor',
    what: 'Power for the processor alone. Eight pins.',
    wire: 'eps',
    view: 'top',
    take: 'The processor is hungry, so it gets its own cable with eight pins. It is the one that everybody forgets.',
    where: 'It goes to the socket at the very top, close to the processor.',
    spots: ['eps8'],
    not: { cpufan: 'Those are the pins for the fan. Far too small.' },
    why: 'If you forget it, the fans spin and the lights are on, but there is no picture. Now you know where to look first.',
    needs: { board: 'Where to? The motherboard is not in the case yet.', psu: 'This cable comes out of the power supply. There is none yet.' },
  },
  {
    id: 'paste',
    name: 'Thermal paste',
    what: 'Thermal paste carries the heat from the processor to the cooler. The small tube.',
    part: 'paste',
    view: 'socket',
    take: 'The processor gets as hot as a stove, and the cooler has to take that heat away. Between the two goes a grey paste.',
    ask: {
      q: 'How much paste?',
      options: [
        { text: 'A drop like a pea, in the middle', why: '', ok: true },
        { text: 'The whole tube, to be safe', why: 'It squeezes out at the sides and makes a mess of the socket. Thick paste also keeps the heat in.' },
        { text: 'None, metal on metal is best', why: 'Both sides have tiny scratches with air in them, and air keeps heat in. The PC would switch itself off after two minutes.' },
      ],
    },
    why: 'The cooler presses it flat. It only has to fill the tiny scratches, so a layer as thin as paper is enough.',
    needs: { cpu: 'Paste on what? There is no processor yet.' },
  },
  {
    id: 'cooler',
    name: 'Cooler',
    what: 'The cooler takes the heat away from the processor. Metal ribs with a fan on top.',
    part: 'cooler',
    view: 'socket',
    take: 'And now the cooler: metal ribs with a fan.',
    where: 'Straight down onto the processor. Then the four screws, crosswise, a bit at a time.',
    spots: ['socket'],
    why: 'Crosswise, so that it presses evenly. It is the same as changing a wheel on a car.',
    needs: { cpu: 'There is no processor under it yet.', paste: 'Stop. What belongs between the processor and the cooler?' },
  },
  {
    id: 'fan',
    name: 'Fan cable',
    what: 'The thin cable of the fan on the cooler.',
    wire: 'fan',
    view: 'top',
    take: 'The fan on the cooler has a thin cable of its own.',
    where: 'The board has several pins for fans. This one is for the processor. Read the labels.',
    spots: ['cpufan'],
    not: { sysfan: 'SYS_FAN is for fans of the case. The board would think that the processor has no fan, and stop with "CPU fan error".', eps8: 'That is the power socket of the processor.' },
    why: 'The board watches this fan. If it does not turn, the PC says so at the start, before anything gets too hot.',
    needs: { cooler: 'Which fan? The cooler is not on yet.' },
  },
  {
    id: 'gpu',
    name: 'Graphics card',
    what: 'The graphics card makes the picture. The biggest part of all.',
    part: 'gpu',
    view: 'inside',
    take: 'The biggest part: the graphics card. It makes the picture. Many office PCs do not have one, their processor does that on the side.',
    where: 'It needs the long slot that is closest to the processor.',
    spots: ['pcie1'],
    not: { pcie2: 'Too short. The card is much longer than this slot.', pcie3: 'It fits, but this slot is often slower. The top one has a direct line to the processor.' },
    why: 'A small hook clicks at the end of the slot. Remember it: whoever pulls the card out without opening the hook breaks the slot.',
    needs: { board: 'The card gets screwed to the case. So the motherboard has to be in there first.' },
    better: { ssd: 'Wait. The slot for the SSD is hidden under this card. First the SSD, then the card.' },
  },
  {
    id: 'pcie',
    name: 'Cable for the graphics card',
    what: 'Extra power for the graphics card. It says PCIe on the plug.',
    wire: 'pcie',
    view: 'inside',
    take: 'A card like this needs more power than the slot can give. The cable has "PCIe" written on the plug.',
    where: 'It goes into the top edge of the card.',
    spots: ['gpupower'],
    not: { eps8: 'That is for the processor. The plugs look alike, but the wires inside are in a different order.', sysfan: 'Those are pins for a fan.' },
    why: 'Never swap it with the cable of the processor. They look like twins, but they are not. That mistake smells.',
    needs: { gpu: 'There is no card yet that could need it.', psu: 'This cable comes out of the power supply. There is none yet.' },
  },
  {
    id: 'front',
    name: 'Front panel wires',
    what: 'Tiny wires from the power button and the lights at the front.',
    wire: 'front',
    view: 'lower',
    take: 'The last ones in here are the most annoying: tiny wires from the power button and the lights.',
    where: 'They go to the bottom right corner. The label says F_PANEL.',
    spots: ['panel'],
    not: { sysfan: 'Those pins are for a fan.' },
    why: 'If you are one pin off, the button does nothing. No panic, nothing is broken. Look into the manual and move it.',
    needs: { board: 'Where to? The motherboard is not in the case yet.' },
  },
  {
    id: 'video',
    name: 'Monitor cable',
    what: 'The cable to the monitor.',
    wire: 'video',
    view: 'back',
    take: 'Turn it around. This is the back. Now the monitor.',
    where: 'There are two places where this plug fits. Only one of them shows a picture.',
    spots: ['hdmi-card'],
    not: { 'hdmi-board': 'This port belongs to the motherboard. With a graphics card in the PC, it usually stays black. You will get this one as a ticket, I promise.' },
    why: 'The picture is made on the graphics card, so that is where it comes out. The ports of the card are the lower ones, lying flat.',
    needs: Object.fromEntries(['cpu', 'ram', 'ssd', 'board', 'psu', 'atx', 'eps', 'cooler', 'fan', 'gpu', 'pcie', 'front'].map((x) => [x, 'Not yet. There is still something missing inside.'])),
  },
  {
    id: 'start',
    name: 'Power on',
    what: 'The moment of truth.',
    wire: 'mains',
    view: 'back',
    take: 'Everything is in. The power cable, please.',
    where: 'Now the small switch on the power supply. "I" means on, "O" means off.',
    spots: ['switch'],
    why: 'It stops here, because the SSD is still empty. The next step in real life would be a USB stick with Windows on it.',
    needs: { video: 'Without a monitor you would not see anything.' },
  },
];
export const stepById = (id: string) => BUILD.find((s) => s.id === id)!;

/* ---------------------------------------------------------- broken PCs */

export type Look = Exclude<PartId, 'board' | 'paste' | 'ram2' | 'cpu'> | Exclude<WireId, 'mains'>;
export const LOOKS: Record<Look, { name: string; ok: string }> = {
  psu: { name: 'Power supply', ok: 'The switch is on "I", the power cable sits tight.' },
  atx: { name: '24-pin cable', ok: 'Clicked in all the way. The hook holds.' },
  eps: { name: 'Cable for the processor', ok: 'In its place at the top, tight.' },
  cooler: { name: 'Cooler', ok: 'Tight, clean, and the fan turns freely when you push it with a finger.' },
  fan: { name: 'Fan cable', ok: 'It sits on CPU_FAN.' },
  ram1: { name: 'Memory', ok: 'Both sticks are in, all the clips are closed.' },
  ssd: { name: 'SSD', ok: 'Flat on the board, the screw is in.' },
  battery: { name: 'Battery on the board', ok: 'A flat coin cell. It looks fine, but they always do.' },
  gpu: { name: 'Graphics card', ok: 'In the top slot, the hook is closed.' },
  pcie: { name: 'Cable for the graphics card', ok: 'Plugged into the top edge of the card.' },
  front: { name: 'Front panel wires', ok: 'On F_PANEL, just like in the manual.' },
  video: { name: 'Monitor cable', ok: 'It goes into the graphics card, and is screwed tight.' },
};

export interface Broken {
  id: string;
  title: string;
  who: string;
  says: string;
  /** What happens when you press the button. */
  test: string;
  /** What runs and what is on the monitor while it is broken. */
  power: boolean;
  screen: 'off' | 'nosignal' | 'nodisk' | 'clock';
  defect: Defect;
  look: Look;
  see: string;
  fix: 'push' | 'swap';
  after: string;
}
export const BROKEN: Broken[] = [
  { id: 'dead', title: 'Completely dead', who: 'Fe', says: 'I press the button and nothing happens. No light, no fan, no sound.', test: 'Click. Nothing at all.', power: false, screen: 'nosignal', defect: 'atx', look: 'atx', see: 'The wide plug hangs next to its socket. The hook never grabbed.', fix: 'push', after: 'No light and no fan means that no power gets in. So you check in this order: socket in the wall, switch at the back, 24-pin cable.' },
  { id: 'black', title: 'Humming, but no picture', who: 'Jaz', says: 'It hums, the lights are on, but the screen stays black. And it beeps! We moved my desk this morning.', test: 'The fans spin. Three beeps. No picture.', power: true, screen: 'nosignal', defect: 'ram', look: 'ram1', see: 'One stick stands a bit higher than the other. A clip at the end is open.', fix: 'push', after: 'Beeps are the only language that a PC has without a picture. Beeps after a move nearly always mean loose memory.' },
  { id: 'port', title: 'Sound, but no picture', who: 'Dennis', says: 'I can hear Windows starting, but the monitor says "No signal". Yes, it is on! The cleaners were here yesterday.', test: 'It starts normally. The monitor says "No signal".', power: true, screen: 'nosignal', defect: 'video', look: 'video', see: 'It is plugged into the port right next to the USB ports. That one belongs to the motherboard.', fix: 'push', after: 'Somebody plugged it back in where it fits, not where it belongs. With a graphics card, the picture comes out of the card.' },
  { id: 'hot', title: 'Two minutes, then gone', who: 'Marco', says: 'It starts, everything is fine, and after two minutes it switches off. Every single time.', test: 'It starts. Two minutes later: click, dark.', power: true, screen: 'nosignal', defect: 'fan', look: 'fan', see: 'It hangs loose. The fan on the cooler does not turn.', fix: 'push', after: 'Fine at first, and off after a few minutes: that is heat. The processor switches itself off before it melts.' },
  { id: 'nodisk', title: 'No bootable device', who: 'Cora', says: 'White letters on black. It wants a bootable device. I do not own such a thing.', test: 'Black screen: "No bootable device. Insert boot disk and press any key."', power: true, screen: 'nodisk', defect: 'ssd', look: 'ssd', see: 'It stands up at an angle. The tiny screw is missing.', fix: 'push', after: 'The PC is fine, but it cannot find its disk. Loose is the good case. If it is tight and still missing, the SSD may be dead, and then you talk about backups.' },
  { id: 'clock', title: 'Every morning it is 2009', who: 'Priya', says: 'Every morning my PC thinks that it is 2009, and no website wants to open.', test: 'It starts, with a clock from the past.', power: true, screen: 'clock', defect: 'battery', look: 'battery', see: 'A flat coin cell, as old as the PC. You measure it: 1.9 volts. It should be 3.', fix: 'swap', after: 'This coin keeps the clock and the BIOS settings alive while the PC is off. With a wrong date, no website certificate is valid. Fifty pesos fix it.' },
  { id: 'button', title: 'The button is dead', who: 'Theo', says: 'I only cleaned the inside. Now it does not start any more. But there is still a light on at the network port!', test: 'Click. Nothing. But a small light on the board is on.', power: false, screen: 'nosignal', defect: 'front', look: 'front', see: 'The tiny plugs sit next to their pins, a bit too far to the left.', fix: 'push', after: 'A light on the board means that power is there. So it is only the signal of the button that does not arrive.' },
  { id: 'loud', title: 'It screams', who: 'Hana', says: 'All the fans run at full speed, the screen is black, and that big card has a red light.', test: 'It roars. No picture. A red light on the graphics card.', power: true, screen: 'nosignal', defect: 'pcie', look: 'pcie', see: 'It lies on the floor of the case, next to the card. Somebody forgot it.', fix: 'push', after: 'The card asks for power and does not get it, so it refuses to make a picture. The red light was the message.' },
];
export const brokenById = (id: string | undefined) => BROKEN.find((b) => b.id === id);
