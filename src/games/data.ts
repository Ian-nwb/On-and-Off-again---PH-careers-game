import { IMPACT_NAMES, MATRIX, URGENCY_NAMES } from '../game/engine/rules';
import type { Level, Priority } from '../game/engine/types';

/* ---------------------------------------------------------------- phish */

export interface Mail {
  from: string;
  address: string;
  subject: string;
  body: string;
  /** What a link says and where it really goes, or the name of a file. */
  link?: [text: string, target: string];
  file?: string;
  phish: boolean;
  why: string;
}

export const MAILS: Mail[] = [
  { from: 'IT Support', address: 'it-support@mostly-freight-helpdesk.example', subject: 'Your password expires today', body: 'Keep your current password with one click, or your account will be closed at 5 pm.', link: ['Keep my password', 'login.account-check.example'], phish: true, why: 'Our addresses end in mostlyfreight.example, without extra words. And nobody "keeps" a password with a click.' },
  { from: 'Victoria Lim, CEO', address: 'victoria.lim.ceo@quickmail.example', subject: 'Are you at your desk?', body: 'I am in a meeting and cannot talk. I need five gift cards for clients, now. Send me the codes. Please keep this between us.', phish: true, why: 'Boss, private address, hurry, secret, gift cards. All five warning signs in three lines.' },
  { from: 'Parcelo', address: 'info@parcelo-delivery-fee.example', subject: 'Your parcel is waiting', body: 'We could not deliver your parcel. Pay 1.99 and we will try again today.', link: ['Pay and release', 'parcelo-delivery-fee.example/card'], phish: true, why: 'It is not about the 1.99. It is about your card number. Real couriers do not ask for that by mail.' },
  { from: 'Payroll', address: 'payroll@mostlyfreight.example.hr-portal.example', subject: 'Your payslip for December', body: 'Your payslip is ready. Please sign in again to see it.', link: ['Open payslip', 'mostlyfreight.example.hr-portal.example'], phish: true, why: 'Read addresses from the right. This one belongs to hr-portal.example. Everything in front of it is decoration.' },
  { from: 'Shared documents', address: 'no-reply@share-docs.example', subject: 'Contract for you', body: 'A document was shared with you. Please open it today.', file: 'Contract_final.pdf.exe', phish: true, why: 'The last ending counts. This is not a PDF, it is a program.' },
  { from: 'Mail Admin', address: 'admin@mai1-service.example', subject: 'Your mailbox is 99% full', body: '14 messages are being held back. Release them here, or they will be deleted.', link: ['Release messages', 'mai1-service.example/release'], phish: true, why: 'Look at "mai1": that is the number one, not the letter L. And held back messages are classic bait.' },
  { from: 'MegaBank Security', address: 'alert@megabank-secure-login.example', subject: 'Unusual sign-in', body: 'Confirm your card number within 24 hours, or your account will be closed.', link: ['Confirm now', 'megabank-secure-login.example'], phish: true, why: 'A deadline and a threat, so that you do not think. No bank asks for your card number by mail.' },
  { from: 'Security Team', address: 'mfa@mostlyfreight-verify.example', subject: 'Renew your two-step sign-in', body: 'Scan the QR code with your private phone to keep your access.', file: 'qr-code.png', phish: true, why: 'A QR code hides the link from the mail filter, and your private phone has no filter at all. The domain is not ours either.' },
  { from: 'Nolasco Paper', address: 'billing@nolasco-paper-invoices.example', subject: 'We have a new bank account', body: 'From today, please pay all open invoices to our new account. Details are in the attachment.', file: 'New_bank_details.pdf', phish: true, why: 'New bank details are always checked by phone, with the number you already had. Never with the number in the mail.' },
  { from: 'Voicemail', address: 'voicemail@call-notify.example', subject: 'New voice message (0:42)', body: 'You have one new voice message. Open the file to listen.', file: 'Voice_message.html', phish: true, why: 'A voice message is a sound file. An HTML file opens a web page, most likely a fake sign-in.' },
  { from: 'Nina Osei', address: 'nosei@mostlyfreight.example', subject: 'New holiday list, please check', body: 'Please open the list and sign in with your Windows password.', link: ['Holiday list', 'forms.free-survey.example'], phish: true, why: 'The hard one. The address is real, but the page is not ours and wants a password. Somebody may be using her account. Report it at once.' },
  { from: 'Lucky Friday', address: 'win@lucky-friday-prizes.example', subject: 'You won a new phone!!!', body: 'You are the 1,000,000th visitor. Only the shipping has to be paid.', link: ['Get my phone', 'lucky-friday-prizes.example'], phish: true, why: 'You did not take part, so you did not win. Some of them are easy, thankfully.' },
  { from: 'Ana Lim', address: 'ana.lim@quickmail.example', subject: 'Application', body: 'My CV is attached. If you cannot see the photo, please click on "Enable content".', file: 'CV_Ana_Lim.docm', phish: true, why: 'The m in .docm stands for macros, small programs inside the document. "Enable content" is what starts them.' },
  { from: 'Meeting service', address: 'invite@join-meeting-now.example', subject: 'Your meeting has started', body: 'Everybody is waiting for you. Join now, or you will be marked as absent.', link: ['Join', 'join-meeting-now.example/signin'], phish: true, why: 'Look into your calendar. If there is no meeting, there is no meeting. The page only wants your password.' },
  { from: 'Tax Office', address: 'refund@tax-office-refunds.example', subject: 'You get 284.50 back', body: 'We only need your card details to send you the money.', link: ['Get refund', 'tax-office-refunds.example'], phish: true, why: 'Money that nobody promised you, and a form for your card. A tax office sends letters.' },
  { from: 'AntiVirus Gold', address: 'billing@av-gold-renewal.example', subject: 'Renewed: 389.99', body: 'Your subscription was renewed for 389.99. To cancel, call us in the next two hours.', phish: true, why: 'No link at all, and still phishing. They want you to call, and then they "help" you to install remote access.' },
  { from: 'Dennis Kowalski', address: 'dkowalski@mostlyfrieght.example', subject: 'Can you look at this quickly?', body: 'I cannot open it on my phone. Does it work for you?', link: ['Quarter report', 'mostlyfrieght.example/report'], phish: true, why: 'Read the domain slowly: mostlyfrieght. Two letters have changed places. That is all it takes.' },
  { from: 'Legal Department', address: 'notice@picture-claims.example', subject: 'You are using our picture', body: 'The proof is in the attachment. The password is 1234. Reply within 48 hours or we go to court.', file: 'Evidence.zip', phish: true, why: 'A ZIP with the password in the same mail. The password is there so that the virus scanner cannot look inside.' },

  { from: 'Mags', address: 'mags@mostlyfreight.example', subject: 'Swap shifts on Friday?', body: 'Could you take my late shift on Friday? I would take your Monday.', phish: false, why: 'Our domain, no link, no file, no pressure. Just a swap. Say yes, the Monday is worth it.' },
  { from: 'Service Desk', address: 'helpdesk@mostlyfreight.example', subject: 'INC0012345 was updated', body: 'There is a new note in your ticket.', link: ['Open ticket', 'hub.mostlyfreight.example/INC0012345'], phish: false, why: 'The link ends in mostlyfreight.example, so it is ours. What stands in front of the domain, like hub, is just a room in the same house.' },
  { from: 'Nina Osei', address: 'nosei@mostlyfreight.example', subject: 'Canteen closed on Friday', body: 'The canteen stays closed on Friday. Please bring something, or bring something for me.', phish: false, why: 'Our domain, and she wants nothing from you. Except maybe a sandwich.' },
  { from: 'Parcelo', address: 'no-reply@parcelo.example', subject: 'Your code: 482 113', body: 'You asked for this code a minute ago. If it was not you, ignore this mail. We will never ask you for it.', phish: false, why: 'You have just pressed "Forgot password", so a code is what you expect. It tells you not to share it, and it links to nothing.' },
  { from: 'Cora Dizon', address: 'cdizon@mostlyfreight.example', subject: 'Is this invoice yours?', body: 'The one from the printer company. If yes, please approve it in the finance system, as always.', file: 'Invoice_2291.pdf', phish: false, why: 'A person you know, our domain, a real PDF, and the approval happens in our own system.' },
  { from: 'Status page', address: 'status@hub.mostlyfreight.example', subject: 'Maintenance on Saturday, 22:00', body: 'The file server will be away for about one hour. Nothing to do for you.', phish: false, why: 'hub.mostlyfreight.example belongs to us, because it ends in our domain. And it asks for nothing.' },
  { from: 'Owen Clarke', address: 'oclarke@mostlyfreight.example', subject: 'VPN is slow again', body: 'Same as yesterday. I did the speed test that you asked for, the picture is attached.', file: 'speedtest.png', phish: false, why: 'You asked for it, he sent it, and it is a picture.' },
  { from: 'Kestrel Printers', address: 'service@kestrelprinters.example', subject: 'Appointment on Tuesday, 10:00', body: 'Our technician will ask for you at reception. You do not have to do anything.', phish: false, why: 'An outside company, but one that you called yourself. No link, no file, no hurry.' },
  { from: 'Marco Bell', address: 'mbell@mostlyfreight.example', subject: 'Automatic reply', body: 'I am out of the office until Monday. If it is urgent, please call the sales desk.', phish: false, why: 'Automatic replies are boring, and boring is good.' },
  { from: 'Security Team', address: 'security@mostlyfreight.example', subject: 'Result of the phishing test', body: 'Four of five people reported our test mail. Thank you! There is nothing to click in here.', phish: false, why: 'The word phishing does not make it phishing. The domain is ours, and it asks for nothing.' },
  { from: 'Learning', address: 'learning@mostlyfreight.example', subject: 'Your course starts on 6 January', body: 'Room 201, 9:00. The program is on the intranet.', link: ['Program', 'hub.mostlyfreight.example/learning'], phish: false, why: 'Both the sender and the link end in our own domain.' },
  { from: 'Hana Sato', address: 'hsato@mostlyfreight.example', subject: 'My dock', body: 'Could you have a look at my dock? It is on my desk, I am here until four.', phish: false, why: 'Our domain, a normal wish, no pressure. Reply: "Please open a ticket." You may smile.' },
  { from: 'KeyboardHut', address: 'orders@keyboardhut.example', subject: 'Order 88213 confirmed', body: 'One keyboard, quiet. Delivery on Thursday. Thank you for your order.', phish: false, why: 'You ordered exactly that this morning. If you had not, it would be a reason to look twice.' },
  { from: 'Arturo Vance', address: 'avance@mostlyfreight.example', subject: 'Budget for hardware', body: 'Please send me your list by the end of next week. No hurry.', phish: false, why: 'Real bosses can wait until next week. It comes from our domain and asks for a list, not for money.' },
  { from: 'Backup', address: 'backup@files01.mostlyfreight.example', subject: 'Backup finished, 0 errors', body: '1,204,551 files, 3 hours 12 minutes.', phish: false, why: 'A report from our own server. Somebody should read these, by the way. Every day.' },
  { from: 'Fe Villanueva', address: 'fvillanueva@mostlyfreight.example', subject: 'Visitor for you', body: 'Somebody from Kestrel Printers is here at the front desk and asks for you.', phish: false, why: 'Our domain, and you know about the appointment. Hurry, he is probably already talking to Gerald.' },
  { from: 'Nolasco Paper', address: 'orders@nolascopaper.example', subject: 'Delivery note 5521', body: '40 boxes, first Monday of the month, as always.', phish: false, why: 'The usual sender, the usual address, the usual paper. Compare that with the mail about a new bank account.' },
  { from: 'Bea Santos', address: 'bsantos@mostlyfreight.example', subject: 'Font for the new flyer', body: 'Could you install this font for my team? The licence is in the folder of marketing.', link: ['Folder', 'files01.mostlyfreight.example/marketing'], phish: false, why: 'Our domain, our server, and she even thought of the licence. Frame this mail.' },
];

/* ---------------------------------------------------------------- ports */

/** The first eight come up early, the rest later. */
export const PORTS: [name: string, port: number, what: string][] = [
  ['HTTPS', 443, 'Secure websites'],
  ['HTTP', 80, 'Websites without encryption'],
  ['DNS', 53, 'Turns names into numbers'],
  ['RDP', 3389, 'Remote Desktop'],
  ['SSH', 22, 'A secure command line on another machine'],
  ['SMB', 445, 'Shared folders and printers in Windows'],
  ['SMTP', 25, 'Mail from server to server'],
  ['FTP', 21, 'Old way to copy files, without encryption'],
  ['DHCP', 67, 'Hands out addresses'],
  ['LDAP', 389, 'Questions to the directory'],
  ['Kerberos', 88, 'Sign-in tickets in a Windows domain'],
  ['Telnet', 23, 'Old command line, everybody can read along'],
  ['IMAP with encryption', 993, 'Mail stays on the server'],
  ['SMTP from a mail app', 587, 'Sending mail with a sign-in'],
  ['POP3', 110, 'Old way to fetch mail'],
  ['IMAP', 143, 'Mail stays on the server, no encryption'],
  ['NTP', 123, 'The right time'],
  ['SNMP', 161, 'Printers and switches tell how they are'],
  ['LDAPS', 636, 'The directory, encrypted'],
  ['Printing (raw)', 9100, 'Straight to a network printer'],
];

/* ----------------------------------------------------------------- rush */

const T = (text: string, impact: Level, urgency: Level) => ({ text, priority: MATRIX[impact][urgency] as Priority, why: `${IMPACT_NAMES[impact]}. ${URGENCY_NAMES[urgency]}.` });
export const RUSH = [
  T('Nobody can sign in, on any floor.', 1, 1),
  T('The whole company has no internet.', 1, 1),
  T('Files get strange endings, and there is a note that asks for money.', 1, 1),
  T('The tracking system is down. All trucks are waiting.', 1, 1),
  T('There is smoke in the server room.', 1, 1),
  T('No mail comes in or goes out, for everybody.', 1, 1),
  T('The intranet is very slow for the whole company.', 1, 2),
  T('Video calls stutter on every floor. People switch to the phone.', 1, 2),
  T('hub throws everybody out once an hour. They sign in again.', 1, 2),
  T('The warehouse cannot print any labels. Nothing leaves the building.', 2, 1),
  T('The second floor has no network at all.', 2, 1),
  T('The phones at sales are dead, all of them.', 2, 1),
  T('Accounting cannot open the bank program, and it is payday.', 2, 1),
  T('None of the scanners in the warehouse connects. They stand around.', 2, 1),
  T('The logo on the intranet is still the old one.', 1, 3),
  T('The company calendar shows the wrong week number. Funny, but nobody needs it.', 1, 3),
  T('Printing takes five minutes on the third floor.', 2, 2),
  T('The shared folder of marketing is slow today.', 2, 2),
  T('The screen in the meeting room flickers. They use a laptop instead.', 2, 2),
  T('The scanner app of the warehouse has to be restarted now and then.', 2, 2),
  T('My laptop does not start any more. I cannot do anything.', 3, 1),
  T('I am locked out and sit here with a coffee.', 3, 1),
  T('Blue screen, every five minutes. I gave up.', 3, 1),
  T('I work from home, and the VPN does not connect at all.', 3, 1),
  T('My mouse and my keyboard are both dead.', 3, 1),
  T('Our team would like a shared mailbox from next month on.', 2, 3),
  T('Could we get a second shelf for the printer paper on 1F?', 2, 3),
  T('The sales team wants a new template for letters, some day.', 2, 3),
  T('Excel takes two minutes to open. Then it works.', 3, 2),
  T('My second monitor stays black. I still have the first one.', 3, 2),
  T('My mouse jumps around sometimes.', 3, 2),
  T('The search in my mail finds nothing. I scroll for now.', 3, 2),
  T('My laptop battery only lasts an hour. I sit next to a socket.', 3, 2),
  T('URGENT!!! My wallpaper is gone!!!', 3, 3),
  T('Could I have a quieter keyboard? No hurry.', 3, 3),
  T('How do I change my ringtone?', 3, 3),
  T('I would like a mouse for left hands, when you have time.', 3, 3),
  T('Can you teach me the trick with the two windows side by side?', 3, 3),
];

/* --------------------------------------------------------------- subnet */

const mask = (bits: number) => (bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0);
export const toNumber = (ip: string) => ip.split('.').reduce((n, x) => n * 256 + Number(x), 0);
export const sameNetwork = (a: string, b: string, bits: number) => (toNumber(a) & mask(bits)) >>> 0 === (toNumber(b) & mask(bits)) >>> 0;

export interface Pair {
  a: string;
  b: string;
  bits: number;
  same: boolean;
  why: string;
}
/** Two addresses. The first ones are easy, then the blocks get smaller. */
export function dealPair(round: number, rnd: () => number = Math.random): Pair {
  const pick = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)]!;
  const num = (from: number, to: number) => from + Math.floor(rnd() * (to - from + 1));
  const bits = pick(round < 4 ? [24] : round < 8 ? [24, 24, 16] : round < 13 ? [24, 16, 25, 26] : [24, 16, 25, 26, 27, 28]);
  const same = rnd() < 0.5;
  const [x, y] = pick([['10', String(num(0, 60))], ['192', '168'], ['172', String(num(16, 31))]]);
  if (bits === 24) {
    const c = num(0, 60);
    const other = same ? c : pick([c + 1, c + 10, Math.max(0, c - 1) === c ? c + 2 : Math.max(0, c - 1)]);
    const [d, e] = [num(2, 120), num(121, 254)];
    return { a: `${x}.${y}.${c}.${d}`, b: `${x}.${y}.${other}.${e}`, bits, same, why: `/24 means: the first three numbers have to match. ${c} and ${other}: ${same ? 'same' : 'different'}.` };
  }
  if (bits === 16) {
    const y2 = same ? y! : String(Number(y) + 1);
    const [c, d] = [num(0, 99), num(100, 250)];
    return { a: `${x}.${y}.${c}.${num(2, 250)}`, b: `${x}.${y2}.${d}.${num(2, 250)}`, bits, same, why: `/16 means: only the first two numbers have to match. ${x}.${y} and ${x}.${y2}: ${same ? 'same, the rest does not matter' : 'different'}.` };
  }
  const size = 2 ** (32 - bits);
  const blocks = 256 / size;
  const one = num(0, blocks - 1);
  const two = same ? one : (one + pick([1, blocks - 1])) % blocks;
  const c = num(0, 60);
  const inside = (block: number, low: boolean) => block * size + (low ? num(1, size / 2 - 1) : num(size / 2, size - 2));
  const [d, e] = [inside(one, true), inside(two, false)];
  const range = (block: number) => `${block * size} to ${block * size + size - 1}`;
  return { a: `${x}.${y}.${c}.${d}`, b: `${x}.${y}.${c}.${e}`, bits, same, why: `/${bits} cuts into blocks of ${size}. .${d} is in ${range(one)}, .${e} is in ${range(two)}.` };
}

/** What an encoder types all day: codes, amounts, phone numbers. Harder after a while. */
export function dealNumber(round: number, rnd: () => number = Math.random): { name: string; text: string } {
  const pick = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)]!;
  const digits = (n: number) => Array.from({ length: n }, (_, i) => Math.floor(rnd() * (i ? 10 : 9)) + (i ? 0 : 1)).join('');
  const kinds: [string, () => string][] = [
    ['Pieces', () => digits(3)],
    ['Item code', () => digits(5)],
    ['Amount', () => `${digits(pick([2, 3]))}.${pick(['00', '25', '50', '75', '99'])}`],
    ['Order number', () => digits(6)],
    ['Amount', () => `${digits(pick([4, 5]))}.${digits(2)}`],
    ['Mobile number', () => `09${digits(9)}`],
    ['Customer number', () => digits(8)],
  ];
  const [name, make] = pick(kinds.slice(0, round < 4 ? 3 : round < 9 ? 5 : 7));
  return { name, text: make() };
}
/** Short things that people type in offices. The later, the longer. */
export const LINES = [
  'order', 'invoice', 'Friday', 'thank you', 'address', 'received', 'delivery', 'schedule', 'customer', 'signature',
  '12 pails, blue', 'Rizal Avenue 14', 'Good morning!', 'by 5 PM today', 'see page 3', 'Mrs. Ocampo', 'in two copies', 'paid in full',
  'Please sign here.', 'The meeting is at 10.', 'We received your order.', 'Call me back, please.', 'Attached: 2 files', 'Delivery on Monday, 8 AM',
  'Thank you for your patience.', 'The invoice is due on Friday.', 'Please confirm the new address.', 'Mr. Timbol is out until 3 PM.', 'We are closed on Holy Thursday.', 'Could you send it again?',
  'Five boxes arrived, one of them is wet.', 'The room is booked from 2 to 4 PM.', 'Please bring two valid IDs with you.', 'I will find out and call you back today.', 'The new price list starts on the 1st of May.',
];
export function dealLine(round: number, rnd: () => number = Math.random): string {
  const [from, to] = round < 3 ? [0, 10] : round < 7 ? [6, 24] : [16, LINES.length];
  return LINES[from + Math.floor(rnd() * (to - from))]!;
}
