import { type Counts, type Stop, answers, day, stops } from './content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const phone = (s: Stop) => `<figure class="phone">
            <img src="/screens/${s.id}.webp" width="640" height="1350" loading="lazy" decoding="async" alt="${esc(s.screen)}" />
          </figure>`;

/** The phone on the top floor is not a picture. */
const stand = `<div class="phone live">
            <form class="stand" id="stand" aria-label="Try it: run the stand for one day">
              <h3>Friday, payday</h3>
              <p>There is a line at the bank machine, up to the corner. One turon costs you 9 pesos, the place costs 220.</p>
              <div class="adjust"><span id="l-price">Price</span><output id="price">20 pesos</output>
                <button type="button" data-step="price:-1" aria-label="Lower price">-</button>
                <input type="range" id="r-price" min="12" max="36" step="1" value="20" aria-labelledby="l-price" />
                <button type="button" data-step="price:1" aria-label="Higher price">+</button></div>
              <div class="adjust"><span id="l-make">You make</span><output id="make">60 turon</output>
                <button type="button" data-step="make:-1" aria-label="Make fewer">-</button>
                <input type="range" id="r-make" min="0" max="200" step="10" value="60" aria-labelledby="l-make" />
                <button type="button" data-step="make:1" aria-label="Make more">+</button></div>
              <button class="key go" type="submit">Open the stand</button>
              <p class="said" id="said" role="status">This phone is not a picture. Try it.</p>
            </form>
          </div>`;

const stop = (s: Stop) => `<section class="stop" id="floor-${s.floor.toLowerCase()}" data-stop="${s.id}" style="--c:${s.color}">
        <div class="window"><img class="still" data-src="/floors/${s.id}.webp" width="780" height="700" alt="" hidden /><noscript><img class="still" src="/floors/${s.id}.webp" width="780" height="700" alt="" /></noscript></div>
        <div class="slab">
          <div class="words">
            <h2><i>${s.floor}</i>${esc(s.name)}</h2>
            <p>${esc(s.text)}</p>
            <p class="quote" hidden>${esc(s.says)}</p>
          </div>
          ${s.id === 'founder' ? stand : phone(s)}
        </div>
      </section>`;
export const floors = () => stops.slice(0, -1).map(stop).join('\n\n      ');
/** The basement comes after the street. */
export const cellar = () => stop(stops.at(-1)!);

export const panel = () => stops.map((s) => `<li><a href="#floor-${s.floor.toLowerCase()}" style="--c:${s.color}"><i>${s.floor}</i><b>${esc(s.name)}</b></a></li>`).join('\n          ');

export const card = (c: Counts) => day(c).map(([time, what, text]) => `<li><time>${time}</time><div><h3>${esc(what)}</h3><p>${esc(text)}</p></div></li>`).join('\n              ');

export const faq = () => answers.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n            ');
