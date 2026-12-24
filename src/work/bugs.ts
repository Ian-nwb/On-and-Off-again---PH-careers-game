import type { AppId } from './types';

/** Everything that can be wrong with one of the little apps. */
export interface Bug {
  id: string;
  /** How a good report calls it. */
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  /** Step by step, for the solution. */
  steps: string[];
  why: string;
}
export const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;

export const APPS: Record<AppId, { name: string; about: string; spec: string[] }> = {
  signup: {
    name: 'Sign up',
    about: 'The form for new customers',
    spec: ['The name must not be empty', 'The email needs an @ and a dot after it', 'The password has 8 characters or more', 'Both passwords have to be the same', 'You have to accept the terms', 'You have to be 18 or older', 'After that you see "Welcome" and your name'],
  },
  cart: {
    name: 'Cart',
    about: 'Lunches, a voucher, and the total',
    spec: ['Plus and minus change the number by one, from 0 to 10', 'The total is price times number, plus 39 for the delivery', 'From 500 pesos the delivery is free', 'The voucher BAON10 takes 10 percent off the food, once', 'With an empty cart you cannot order', 'After the order the cart is empty'],
  },
  booking: {
    name: 'Pick-up time',
    about: 'Choose a day and a time for your lunch',
    spec: ['You can choose today and the next 6 days', 'Closed on Sundays', 'Times from 10:00 to 14:00, every 30 minutes', 'A time that is full is gray and cannot be chosen', 'You can change your mind before you confirm', 'The confirmation shows the day and the time you chose'],
  },
  wallet: {
    name: 'Baon wallet',
    about: 'Load money and send it to a friend',
    spec: ['You can send from 1 peso up to your balance', 'No more than 5,000 pesos at once', 'The number of your friend has 11 digits and starts with 09', 'The balance goes down by the amount', 'Every transfer appears at the top of the list', 'You cannot send twice by tapping twice'],
  },
  search: {
    name: 'Search',
    about: 'Find a lunch by name, price or kind',
    spec: ['Capital letters do not matter', 'Part of a name is enough', 'The filter "no meat" shows only dishes without meat', 'Sorting by price puts the cheapest first', 'If nothing fits, it says so', 'Sold out dishes are marked and cannot be added'],
  },
};

const b = (id: string, title: string, severity: Bug['severity'], steps: string[], why: string): Bug => ({ id, title, severity, steps, why });

export const BUGS: Record<AppId, Bug[]> = {
  signup: [
    b('mail', 'An address without a dot, like ana@mail, is accepted', 'medium', ['Type ana@mail as the email', 'Fill in everything else correctly', 'Tap Sign up'], 'The confirmation mail will never arrive.'),
    b('short', 'A password with 7 characters is accepted', 'high', ['Type a password with 7 characters twice', 'Fill in everything else', 'Tap Sign up'], 'The rule says 8. This is the classic mistake at the border: > instead of >=, or the other way round.'),
    b('same', 'Two different passwords are accepted', 'high', ['Type two different passwords', 'Fill in everything else', 'Tap Sign up'], 'Nobody knows afterwards which one counts.'),
    b('terms', 'You can sign up without accepting the terms', 'high', ['Leave the box for the terms empty', 'Fill in everything else', 'Tap Sign up'], 'A legal problem, not only a technical one.'),
    b('name', 'A name of only spaces is accepted', 'low', ['Type three spaces as the name', 'Fill in everything else', 'Tap Sign up'], 'The welcome page then greets nobody.'),
    b('age', 'Somebody who is 17 can sign up', 'high', ['Type 17 as the age', 'Fill in everything else', 'Tap Sign up'], 'The rule says 18 or older.'),
    b('eighteen', 'Somebody who is exactly 18 is refused', 'medium', ['Type 18 as the age', 'Fill in everything else', 'Tap Sign up'], '"18 or older" includes 18. Always test exactly at the border.'),
    b('welcome', 'The welcome page shows the email instead of the name', 'low', ['Sign up with correct data', 'Read the welcome page'], 'The rule says: your name.'),
  ],
  cart: [
    b('eleven', 'You can put 11 of one lunch into the cart', 'medium', ['Tap plus until it shows 11'], 'The rule says 10 at most.'),
    b('negative', 'The number goes below zero', 'high', ['Tap minus while it shows 0'], 'With minus three lunches the shop would pay you.'),
    b('delivery', 'The delivery costs 39 although the food costs 500 or more', 'medium', ['Fill the cart until the food costs more than 500', 'Look at the delivery'], 'Customers notice that at once, and they are right.'),
    b('voucher', 'The voucher can be used twice', 'high', ['Type BAON10 and tap Use', 'Type BAON10 again and tap Use'], 'After ten times the lunch is nearly free. Somebody will find out.'),
    b('empty', 'You can order an empty cart', 'medium', ['Leave everything at 0', 'Tap Order'], 'The kitchen gets an order for nothing.'),
    b('sum', 'The total does not change when you take something out', 'critical', ['Add two lunches', 'Take one out again', 'Look at the total'], 'People pay for something that they do not get.'),
    b('stay', 'The cart is still full after the order', 'medium', ['Add something', 'Tap Order', 'Look at the cart'], 'One more tap, and the lunch comes twice.'),
  ],
  booking: [
    b('sunday', 'You can choose a Sunday', 'medium', ['Tap the Sunday'], 'Closed is closed. Somebody will stand in front of a locked door.'),
    b('full', 'A time that is full can be chosen', 'high', ['Tap a gray time', 'Confirm'], 'More lunches than the kitchen can make.'),
    b('early', 'There is a time at 9:30, before the opening', 'medium', ['Look at the first time in the list'], 'The rule says from 10:00.'),
    b('other', 'The confirmation shows another time than the one you chose', 'critical', ['Choose a day and a time', 'Confirm', 'Compare the time'], 'The customer comes at the wrong time, and it is our fault.'),
    b('stuck', 'After you chose a time, you cannot change it', 'medium', ['Tap one time', 'Tap another time'], 'The rule says that you can change your mind before you confirm.'),
    b('late', 'The last time, 14:00, is missing', 'low', ['Look at the last time in the list'], '"To 14:00" includes 14:00.'),
  ],
  wallet: [
    b('more', 'You can send more money than you have', 'critical', ['Look at the balance', 'Send more than that'], 'The balance goes below zero, and real money is gone.'),
    b('zero', 'You can send 0 pesos', 'low', ['Type 0', 'Tap Send'], 'The rule says from 1 peso.'),
    b('minus', 'You can send a negative amount', 'critical', ['Type -100', 'Tap Send'], 'Sending minus 100 means that you take 100 from your friend.'),
    b('digits', 'A number with 10 digits is accepted', 'high', ['Type a number with 10 digits', 'Send something'], 'The money goes to nobody, or to somebody else.'),
    b('limit', 'You can send more than 5,000 at once', 'high', ['Load enough money', 'Send 5,001'], 'The limit exists because of the law and because of thieves.'),
    b('twice', 'Two quick taps send the money twice', 'critical', ['Type an amount and a number', 'Tap Send twice, quickly'], 'It happens to everybody whose phone is slow.'),
    b('list', 'New transfers appear at the bottom of the list', 'low', ['Send something', 'Look at the list'], 'The rule says at the top.'),
  ],
  search: [
    b('case', 'Searching for ADOBO in capital letters finds nothing', 'medium', ['Type ADOBO'], 'Phones like to write the first letter big.'),
    b('part', 'Part of a name finds nothing', 'medium', ['Type adob'], 'People stop typing as soon as they think it is enough.'),
    b('meat', 'The filter "no meat" shows a dish with meat', 'high', ['Switch on "no meat"', 'Read the list'], 'For some people this is about their faith or their health.'),
    b('sort', 'Sorting by price sorts 1,250 before 95', 'medium', ['Sort by price', 'Read the prices'], 'It sorts them like words, not like numbers.'),
    b('nothing', 'If nothing fits, the page is simply empty', 'low', ['Type xyz'], 'An empty page looks broken. Say that there is nothing.'),
    b('sold', 'A dish that is sold out can be added', 'high', ['Find a dish that is sold out', 'Tap Add'], 'The customer pays, and the kitchen has nothing.'),
  ],
};
