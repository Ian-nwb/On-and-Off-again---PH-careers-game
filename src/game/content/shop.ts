export type DecorId = 'duck' | 'poster' | 'lights' | 'beanbag' | 'cat' | 'vacuum' | 'parol' | 'fish' | 'neon' | 'karaoke' | 'arcade' | 'disco' | 'trophy';

export interface ShopItem {
  id: DecorId;
  name: string;
  price: number;
  line: string;
}

/** What the coins are for. Nothing in here makes you better at the job, and that is the point. */
export const SHOP: ShopItem[] = [
  { id: 'duck', name: 'Rubber duck', price: 30, line: 'Tell it your problem. It never interrupts.' },
  { id: 'poster', name: 'Poster', price: 50, line: '"It was DNS." It is always right.' },
  { id: 'lights', name: 'String lights', price: 80, line: 'In the order of T568B, of course.' },
  { id: 'beanbag', name: 'Beanbag', price: 90, line: 'Getting in is easy.' },
  { id: 'cat', name: 'Ping', price: 120, line: 'The cat. She answers when she feels like it.' },
  { id: 'vacuum', name: 'Robot vacuum', price: 140, line: 'Finds cables. Eats cables.' },
  { id: 'parol', name: 'Parol', price: 160, line: 'A star made of paper and light, all year round.' },
  { id: 'fish', name: 'Fish tank', price: 180, line: 'Two fish, Upload and Download. One is faster.' },
  { id: 'neon', name: 'Neon sign', price: 200, line: 'Off and on, again and again.' },
  { id: 'karaoke', name: 'Karaoke machine', price: 220, line: 'Not during calls. Please.' },
  { id: 'arcade', name: 'Arcade machine', price: 250, line: 'For the time while the updates install.' },
  { id: 'disco', name: 'Disco ball', price: 300, line: 'Friday, five o\'clock, no open tickets.' },
  { id: 'trophy', name: 'Golden cup', price: 400, line: 'Employee of the year. You bought it yourself, and nobody has to know.' },
];
