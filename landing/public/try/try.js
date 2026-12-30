/* A playable example. A card is missing in a mobile game. The player does a quick task with three parts instead of
   watching an ad, and the card lands. Every answer becomes a sheet of paper beside the phone. Nothing is sent. */

/* ---------- the rounds ---------- */

const PICTURES = '/assets/world/';

/* The cards of the game, in order. Hearts and spades take turns. */
const DECK = ['10', '9', '8', '7', '6', '5', '4', '3', '2', 'A'];

/* One missing card per round. sign: where the letter or number starts and how wide it is, in the display font. */
const ROUNDS = [
  {
    card: '7',
    name: '7',
    sign: { start: 0.023, width: 0.494 },
    title: 'You need one more&nbsp;card.',
    text: 'Many mobile games give you one for watching a video&nbsp;ad.',
    offer: 'Do a quick task&nbsp;instead',
    questions: [
      { title: 'Drag the hat to its&nbsp;place.', answers: [horseAndHat()] },
      {
        title: 'Which reply is more helpful?',
        message: 'My cat has not come home <br>since last night.',
        answers: [
          reply(
            'You must be worried. Lost cats often hide close to home. Look under cars and in sheds, and call softly after&nbsp;dark.',
          ),
          reply(
            'Cats sometimes stay outside for a long time. There can be many reasons why a cat does not&nbsp;return.',
          ),
        ],
      },
      { title: 'Which poster do you like&nbsp;more?', answers: [whitePoster(), darkPoster()] },
    ],
  },
  {
    card: '4',
    name: '4',
    sign: { start: 0.005, width: 0.59 },
    title: 'Now you need the&nbsp;4.',
    text: 'Another task takes the place of the&nbsp;ad.',
    offer: 'Do another quick&nbsp;task',
    questions: [
      {
        title: 'Which haircut looks&nbsp;better?',
        answers: [
          drawing('try-poodle-b', 760, 628, 'A drawing of a poodle with a ragged haircut and one bare leg'),
          drawing('try-poodle-a', 760, 628, 'A drawing of a poodle with a neat round haircut'),
        ],
      },
      {
        title: 'Which bounce looks&nbsp;real?',
        answers: [
          ball('backwards', 'A ball bounces higher every time'),
          ball('real', 'A ball falls and bounces lower every time'),
        ],
      },
      {
        title: 'Which reply sounds&nbsp;human?',
        message: 'I passed my driving test&nbsp;today.',
        answers: [
          reply(
            'Congratulations on passing your driving test. This is an important achievement and you should be&nbsp;proud.',
          ),
          reply('You did it. So, who gets the first&nbsp;ride?'),
        ],
      },
    ],
  },
  {
    card: 'A',
    name: 'ace',
    sign: { start: -0.024, width: 0.735 },
    title: 'Now you need the&nbsp;ace.',
    text: 'One more task and your cards are&nbsp;complete.',
    offer: 'Do another quick&nbsp;task',
    questions: [
      {
        title: 'Which drawing fits&nbsp;better?',
        message: 'Draw a horse that is&nbsp;running.',
        answers: [
          drawing('try-stand', 760, 628, 'A drawing of a horse that stands still'),
          drawing('try-run', 760, 491, 'A drawing of a horse that runs'),
        ],
      },
      { title: 'Which ticket is easier to&nbsp;read?', answers: [crowdedTicket(), clearTicket()] },
      {
        title: 'Which story would&nbsp;you&nbsp;read?',
        answers: [
          story('The lighthouse had been dark for nine years. ', 'Last night, somebody turned it&nbsp;on.'),
          story('There was a lighthouse by the sea. It was tall and white. Many ships went past it every&nbsp;day.'),
        ],
      },
    ],
  },
];

const NOTHING_SENT = 'Nothing you tap here is&nbsp;sent.';
const STOPPED = 'You stopped, so there is no card. You can try&nbsp;again.';
const AFTER_WIN = 'In a real game you would play on now, and an AI would learn your&nbsp;taste.';

/* ---------- the answers, as HTML ---------- */

function answerButton(html, className = '') {
  return `<button type="button" class="ans ${className}">${html}</button>`;
}

/* draw(0), draw(1) and so on, joined to one text. */
function repeat(count, draw) {
  return Array.from({ length: count }, (_, i) => draw(i)).join('');
}

function image(file, width, height, alt) {
  return `<img src="${PICTURES}${file}.webp" width="${width}" height="${height}" alt="${alt}" draggable="false">`;
}

function drawing(file, width, height, alt) {
  return answerButton(image(file, width, height, alt));
}

function reply(text) {
  return answerButton(`<p>${text}</p>`, 'ans--text');
}

function story(...parts) {
  return answerButton(`<p>${parts.map((part) => `<span>${part}</span>`).join('')}</p>`, 'ans--text ans--big');
}

function horseAndHat() {
  return `
    <div class="ans ans--drag dragp">
      <span class="drag">
        <img class="drag__h" src="${PICTURES}studios-r-heavy-520.webp" width="520" height="431"
          alt="A drawing of a horse" draggable="false">
        <svg class="drag__way" viewBox="0 0 520 431" aria-hidden="true"><path d="M88 -190Q270 -190 452 -31"/></svg>
        <button type="button" class="drag__hat" aria-label="The hat. Press Enter to put it on the horse">
          ${image('task-hat', 560, 433, '')}
        </button>
      </span>
    </div>`;
}

function whitePoster() {
  return answerButton(`
    <div class="bill bill--calm">
      ${image('try-rear', 560, 597, 'A white poster with a drawing of a rearing horse')}
      <b>Circus</b>
      <span>Saturday at six<br>on the river</span>
    </div>`);
}

function darkPoster() {
  const ray = (i) => `<path d="M160 125L459.1 148.5L451.7 195Z" transform="rotate(${i * 18} 160 125)"/>`;
  return answerButton(`
    <div class="bill bill--loud">
      <svg viewBox="0 0 320 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${repeat(20, ray)}
      </svg>
      <div>
        <b><span class="visually-hidden">A dark poster with rays and very large letters. </span>Circus</b>
        <span>Saturday at six on the river</span>
      </div>
    </div>`);
}

function crowdedTicket() {
  const text = 'Train sea 2nd class valid one day seat 14 not for return platform 2 leaves 9.40 keep this ticket';
  return answerButton(`<div class="tic tic--bad"><div>${text}</div></div>`, 'ans--tic');
}

function clearTicket() {
  const ticket = '<b>9.40</b><strong>Train to the sea</strong><span><i>Platform 2</i><i>Seat 14</i></span>';
  return answerButton(`<div class="tic tic--good">${ticket}</div>`, 'ans--tic');
}

/* ---------- the bouncing balls: one follows the law of falling, the other runs it backwards ---------- */

/* The ground, the dotted way of the ball, and the ball with its shade. drawBalls puts the last two in place. */
function ball(bounce, alt) {
  const groundLine = (i) => `M${-200 + i * 12} 209l-7 9`;
  const shadeLine = (i) => {
    const radius = 24.4 - i * 3.1;
    const half = ((74 - i * 9) * Math.PI) / 180;
    const point = (angle) => `${radius * Math.cos(angle)} ${radius * Math.sin(angle)}`;
    const arc = `M${point(Math.PI / 4 - half)}A${radius} ${radius} 0 0 1 ${point(Math.PI / 4 + half)}`;
    return `<path d="${arc}" stroke-width="${2.3 - i * 0.2}"/>`;
  };
  return answerButton(
    `<svg data-ball="${bounce}" viewBox="0 0 320 240" role="img" aria-label="${alt}"
      fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M-400 204H720"/>
      <path d="${repeat(60, groundLine)}" stroke-width="1.3"/>
      <path data-ball-way stroke-width="1.8" stroke-dasharray="1 7"/>
      <g>
        <circle r="28" stroke-width="2.4" style="fill:var(--ball)"/>
        ${repeat(7, shadeLine)}
      </g>
    </svg>`,
    'ans--ball',
  );
}

/* 1 is where the ball is let go, 0 is the floor. Time runs from 0 to 1. */
function ballHeight(time) {
  const hops = [0.5, 0.74, 0.74 ** 2, 0.74 ** 3]; // how long every hop takes, the first is only the way down
  let rest = time * hops.reduce((sum, hop) => sum + hop);
  let i = 0;
  while (i < hops.length - 1 && rest >= hops[i]) rest -= hops[i++];
  const part = rest / hops[i];
  return i === 0 ? 1 - part ** 2 : 4 * hops[i] ** 2 * part * (1 - part);
}

/* Every ball inside the given element, at a time from 0 to 1, with the way it has come so far. */
function drawBalls(parent, time) {
  parent.querySelectorAll('[data-ball]').forEach((svg) => {
    const place = (t) => {
      const height = ballHeight(svg.dataset.ball === 'real' ? t : 1 - t);
      return `${(6 + 308 * t).toFixed(2)} ${(176 - 142 * height).toFixed(2)}`;
    };
    const steps = Math.max(1, Math.round(time * 240));
    const way = Array.from({ length: steps + 1 }, (_, i) => place(i / 240));
    svg.querySelector('[data-ball-way]').setAttribute('d', `M${way.join('L')}`);
    svg.querySelector('g').setAttribute('transform', `translate(${place(time)})`);
  });
}

const BALL_STILL = 0.88; // the moment that a still picture shows
let ballFrame = 0;

function playBalls(question) {
  if (!question.querySelector('[data-ball]')) return;
  if (lessMotion.matches) return drawBalls(question, BALL_STILL);
  let start;
  const draw = (now) => {
    start ??= now;
    drawBalls(question, Math.min(1, ((now - start) % 2750) / 2300)); // 2.3 seconds, then a short rest
    ballFrame = requestAnimationFrame(draw);
  };
  ballFrame = requestAnimationFrame(draw);
}

const stopBalls = () => cancelAnimationFrame(ballFrame);

/* ---------- parts of the page ---------- */

const $ = (selector) => document.querySelector(selector);
const body = document.body;
const themeColor = $('meta[name="theme-color"]');
const bigSign = $('.big'); // the missing card, as large as the page
const flood = $('[data-flood]'); // the blue sheet that covers the page after a win
const words = $('[data-say]'); // beside the phone
const wordsTitle = $('[data-say-h]');
const need = $('.need'); // the words above the cards, only on a small screen
const pile = $('[data-pile]');
const phone = $('.ui');
const game = $('[data-game]');
const cardList = $('[data-cards]');
const getButton = $('[data-get]');
const task = $('[data-task]');
const miniCard = $('[data-mini]'); // above the task, it fills up with every answer
const questionBox = $('[data-qs]');
const statusLine = $('[data-status]'); // for screen readers

const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = matchMedia('(max-width: 43.75rem), (max-height: 38rem)'); // the game is the whole screen
const upright = matchMedia('(max-aspect-ratio: 1/1)');

/* ---------- what is going on ---------- */

let state = 'game'; // 'game', 'task', 'land' (the card is on its way) or 'won'. The styles read it from the body.
let round = ROUNDS[0];
let answered = 0;
let askedAt = 0;
let visit = 0; // goes up when the task opens, so that a late step of an earlier visit can stop
let wordsTurn = 0;

function setState(name) {
  state = name;
  body.dataset.state = name;
}

/* ---------- small helpers ---------- */

const EASE_OUT = 'cubic-bezier(.2,.75,.2,1)';
const EASE_IN = 'cubic-bezier(.5,0,.8,.4)';
const EASE_BOTH = 'cubic-bezier(.45,0,.2,1)';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, lessMotion.matches ? 0 : ms));

function move(element, frames, ms, options) {
  return element.animate(frames, { duration: lessMotion.matches ? 1 : ms, easing: EASE_OUT, fill: 'both', ...options });
}

function create(tag, className, html) {
  const element = document.createElement(tag);
  element.className = className;
  element.innerHTML = html;
  return element;
}

/* ---------- the cards ---------- */

const suitOf = (card) => (DECK.indexOf(card) % 2 ? 'spade' : 'heart');

function cardHTML(card) {
  const suit = suitOf(card);
  return `<b>${card}</b><svg aria-hidden="true"><use href="#${suit}"/></svg><span class="visually-hidden">of ${suit}s</span>`;
}

function createCard(card) {
  return create('li', suitOf(card) === 'spade' ? 'card card--dark' : 'card', cardHTML(card));
}

/* Six cards, one of them missing. Every round starts two cards later in the deck. */
function cardsOfRound() {
  const first = ROUNDS.indexOf(round) * 2;
  const gap = create('li', 'card card--gap', `<span class="visually-hidden">The ${round.name} is missing</span>`);
  return DECK.slice(first, first + 6).map((card) => (card === round.card ? gap : createCard(card)));
}

/* The first row leaves, the others move up and a new row comes in below. */
function moveCardsUp() {
  const rowHeight = cardList.children[2].offsetTop - cardList.children[0].offsetTop;
  cardList.querySelector('.card--new').classList.remove('card--new');
  cardList.append(...cardsOfRound().slice(4));
  const cards = [...cardList.children];
  const moves = cards.map((card, i) =>
    move(card, { transform: ['none', `translateY(${-rowHeight}px)`], opacity: [1, i < 2 ? 0 : 1] }, 420),
  );
  moves[0].finished.then(() => {
    cards.slice(0, 2).forEach((card) => card.remove());
    moves.forEach((animation) => animation.cancel());
  });
}

function dealCards() {
  cardList.replaceChildren(...cardsOfRound());
  if (smallScreen.matches || lessMotion.matches) return;
  [...cardList.children].forEach((card, i) =>
    move(card, { transform: ['translateY(1.2em)', 'none'], opacity: [0, 1] }, 260, {
      delay: i * 40,
      fill: 'backwards',
    }),
  );
}

/* ---------- the words ---------- */

/* The button of the game and the small card above the task. */
function showOffer() {
  $('[data-get-t]').textContent = `Get the ${round.name}`;
  $('[data-get-s]').innerHTML = round.offer;
  miniCard.querySelectorAll('b').forEach((b) => (b.textContent = round.card));
}

function setNeed(title, text) {
  $('[data-need-h]').innerHTML = title;
  $('[data-need-p]').innerHTML = text;
}

function setWords(title, text, quiet = '') {
  wordsTitle.innerHTML = title;
  $('[data-say-p]').innerHTML = text;
  $('[data-say-q]').innerHTML = quiet;
}

/* The words fade out and in. When two changes come close together, only the last one counts. */
async function changeWords(title, text, quiet, delay = 0) {
  const turn = ++wordsTurn;
  if (lessMotion.matches) return setWords(title, text, quiet);
  await move(words, { opacity: [1, 0] }, 90, { easing: 'linear' }).finished;
  if (turn !== wordsTurn) return;
  setWords(title, text, quiet);
  move(words, { opacity: [0, 1] }, 200, { easing: 'linear', delay });
}

/* ---------- the task ---------- */

function openTask() {
  setState('task');
  visit++;
  answered = 0;
  showProgress();
  showBigSign();
  statusLine.textContent = '';
  game.inert = true;
  questionBox.replaceChildren();
  task.hidden = false;
  task.inert = false;
  changeWords('In place of the&nbsp;ad, a&nbsp;quick&nbsp;task.', 'You get the card, and the game gets&nbsp;paid.');
  askQuestion();
  move(task, { transform: ['translateY(100%)', 'none'] }, 300);
}

/* It changes only now, because the old sign is still seen while the blue leaves after a win. */
function showBigSign() {
  document.querySelectorAll('[data-big]').forEach((text) => (text.textContent = round.card));
  body.style.setProperty('--gl', round.sign.start);
  body.style.setProperty('--gw', round.sign.width);
  bigSign.style.transition = '';
}

/* The styles fill the big sign and the small card up to --p. */
function showProgress() {
  body.style.setProperty('--p', answered / 3);
}

function askQuestion() {
  const { title, message, answers } = round.questions[answered];
  const previous = questionBox.lastElementChild;
  const question = create(
    'div',
    'q',
    `<h2 tabindex="-1"><span class="visually-hidden">Part ${answered + 1} of 3. </span>${title}</h2>
    ${message ? `<p class="q__msg"><span class="visually-hidden">The message. </span>${message}</p>` : ''}
    <div class="q__two">${answers.join('')}</div>`,
  );
  questionBox.append(question);
  $('[data-n]').textContent = `${answered + 1} of 3`;
  const hat = question.querySelector('.drag__hat');
  if (hat) letHatMove(hat);
  playBalls(question);
  if (previous) {
    move(question, { transform: ['translateX(100%)', 'none'] }, 260);
    move(previous, { transform: ['none', 'translateX(-100%)'] }, 260).finished.then(() => previous.remove());
  }
  askedAt = performance.now();
  question.querySelector('h2').focus({ preventScroll: true });
}

/* The hat follows the finger. Where it is let go is the answer. The Enter key puts it on the horse. */
function letHatMove(hat) {
  const box = hat.parentElement;
  const answer = hat.closest('.ans');
  let start = null; // set while the hat is held
  let farthest = 0;

  const putAt = (left, top) => {
    hat.style.left = `${left}%`;
    hat.style.top = `${top}%`;
  };
  const letGo = () => {
    start = null;
    hat.classList.remove('is-held');
  };

  hat.addEventListener('pointerdown', (e) => {
    hat.setPointerCapture(e.pointerId);
    hat.classList.add('is-held');
    start = { x: e.clientX, y: e.clientY, left: hat.offsetLeft, top: hat.offsetTop };
    farthest = 0;
  });
  hat.addEventListener('pointermove', (e) => {
    if (!start) return;
    const x = e.clientX - start.x;
    const y = e.clientY - start.y;
    farthest = Math.max(farthest, Math.hypot(x, y));
    putAt(((start.left + x) / box.offsetWidth) * 100, ((start.top + y) / box.offsetHeight) * 100);
  });
  hat.addEventListener('pointerup', () => {
    if (!start) return;
    letGo();
    if (farthest > 12) return giveAnswer(answer);
    hat.removeAttribute('style'); // only a tap: the hat goes back and shows that it can move
    move(hat, { transform: ['none', 'translate(22%, 6%)', 'none'] }, 420, { easing: 'ease-in-out', fill: 'none' });
  });
  hat.addEventListener('pointercancel', () => {
    letGo();
    hat.removeAttribute('style');
  });
  hat.addEventListener('click', (e) => {
    if (e.detail > 0) return; // a mouse or a finger, handled above
    putAt(70, -23);
    giveAnswer(answer);
  });
}

async function giveAnswer(answer) {
  const question = answer.closest('.q');
  const isDoubleTap = performance.now() - askedAt < 220;
  if (state !== 'task' || isDoubleTap || question.classList.contains('is-done')) return;
  answer.classList.add('is-on');
  question.classList.add('is-done');
  stopBalls();
  answered++;
  showProgress();
  navigator.vibrate?.(8);

  const thisVisit = visit;
  await wait(190);
  if (state !== 'task' || visit !== thisVisit) return;
  addSheet(answer);
  if (answered < 3) askQuestion();
  else landCard();
}

function hideTask() {
  const thisVisit = visit;
  stopBalls();
  task.inert = true;
  move(task, { transform: ['none', 'translateY(100%)'] }, 260, { easing: EASE_IN }).finished.then(() => {
    if (visit === thisVisit) task.hidden = true;
  });
}

/* The player stops in the middle. */
function closeTask() {
  setState('game');
  hideTask();
  sheets.splice(0).forEach((sheet) => sheet.element.remove());
  game.inert = false;
  getButton.focus({ preventScroll: true });
  setNeed(round.title, STOPPED);
  changeWords(round.title, STOPPED, NOTHING_SENT);
  statusLine.textContent = 'You stopped, so there is no card.';
}

/* ---------- every answer becomes a sheet of paper ---------- */

/* Where the middle of each of the three sheets lies and how large a sheet may be, as parts of the pile.
   Wide and narrow are beside the phone. On a small screen the pile is below the words, or right of them. */
const PILES = {
  wide: { x: [0.235, 0.5, 0.77], y: [0.27, 0.75, 0.3], maxWidth: 0.47, maxHeight: 0.5 },
  narrow: { x: [0.45, 0.55, 0.45], y: [0.165, 0.5, 0.835], maxWidth: 0.84, maxHeight: 0.36 },
  below: { x: [0.305, 0.695, 0.305], y: [0.175, 0.5, 0.825], maxWidth: 0.58, maxHeight: 0.345 },
  right: { x: [0.25, 0.75, 0.25], y: [0.25, 0.47, 0.76], maxWidth: 0.46, maxHeight: 0.46, top: 22 },
};
const TILTS = [-5, 3.5, -3];
const sheets = [];

/* Without free room beside the phone the sheets wait for the end and come all together. */
const sheetsWait = () => smallScreen.matches || upright.matches;

const sheetTransform = ({ x, y, tilt, scale }) => `translate(${x}px, ${y}px) rotate(${tilt}deg) scale(${scale})`;

function addSheet(answer) {
  const from = answer.getBoundingClientRect();
  const element = create('div', `leaf ${answer.className.replace('is-on', '')}`, answer.innerHTML);
  const horse = answer.querySelector('.drag');
  if (horse) cutToHorse(from, element, horse);
  drawBalls(element, BALL_STILL);
  element.inert = true;
  element.style.width = `${from.width}px`;
  element.style.height = `${from.height}px`;
  element.style.fontSize = getComputedStyle(answer).fontSize;
  pile.append(element);
  const sheet = { element, width: from.width, height: from.height };
  sheets.push(sheet);
  if (sheetsWait()) {
    element.style.visibility = 'hidden';
    return;
  }
  placeSheet(sheet, sheets.length - 1);
  const pileRect = pile.getBoundingClientRect();
  const start = { x: from.left - pileRect.left, y: from.top - pileRect.top, tilt: 0, scale: 1 };
  move(element, { transform: [sheetTransform(start), sheetTransform(sheet)] }, 520, { fill: 'none' });
}

/* The room around the horse and its hat is large and empty, the sheet shows only the two. */
function cutToHorse(from, element, horse) {
  const parts = [...horse.querySelectorAll('.drag__h, .drag__hat')].map((part) => part.getBoundingClientRect());
  const left = Math.max(from.left, Math.min(...parts.map((part) => part.left)) - 16);
  const top = Math.max(from.top, Math.min(...parts.map((part) => part.top)) - 16);
  const right = Math.min(from.right, Math.max(...parts.map((part) => part.right)) + 16);
  const bottom = Math.min(from.bottom, Math.max(...parts.map((part) => part.bottom)) + 16);
  Object.assign(from, { x: left, y: top, width: right - left, height: bottom - top });
  const old = horse.getBoundingClientRect();
  const border = 3;
  Object.assign(element.querySelector('.drag').style, {
    left: `${old.left - left - border}px`,
    top: `${old.top - top - border}px`,
    bottom: 'auto',
    width: `${old.width}px`,
    transform: 'none',
  });
}

function placeSheet(sheet, i) {
  const width = pile.clientWidth;
  const height = pile.clientHeight;
  let name = width < height * 0.6 ? 'narrow' : 'wide';
  if (smallScreen.matches) name = upright.matches ? 'below' : 'right';
  const { x, y, maxWidth, maxHeight, top = 0 } = PILES[name];
  sheet.scale = Math.min((width * maxWidth) / sheet.width, (height * maxHeight) / sheet.height, 1);
  sheet.x = width * x[i] - (sheet.width * sheet.scale) / 2;
  sheet.y = Math.max(top, height * y[i] - (sheet.height * sheet.scale) / 2);
  sheet.tilt = TILTS[i];
  sheet.element.style.transform = sheetTransform(sheet);
}

function placeAllSheets() {
  pile.style.top = '';
  if (state === 'won' && smallScreen.matches && upright.matches) {
    const wordsEnd = $('.words__acts').getBoundingClientRect().bottom;
    pile.style.top = `${wordsEnd + Math.min(44, innerHeight * 0.035)}px`;
  }
  sheets.forEach(placeSheet);
}

function bringWaitingSheets() {
  placeAllSheets();
  sheets.forEach((sheet, i) => {
    const outside = smallScreen.matches ? { y: pile.clientHeight * 1.3 } : { x: pile.clientWidth * 1.25 };
    const start = { ...sheet, ...outside, tilt: sheet.tilt * 3 };
    sheet.element.style.visibility = '';
    move(sheet.element, { transform: [sheetTransform(start), sheetTransform(sheet)] }, 480, {
      delay: 280 + i * 70,
      fill: 'backwards',
    });
  });
}

function sendSheetsAway() {
  sheets.splice(0).forEach((sheet, i) => {
    const end = upright.matches
      ? { ...sheet, x: pile.clientWidth * 1.25, tilt: 9 }
      : { ...sheet, x: -sheet.width * 1.5, tilt: -9 };
    const frames = { transform: [sheetTransform(sheet), sheetTransform(end)] };
    move(sheet.element, frames, 300, { delay: i * 35, easing: EASE_IN }).finished.then(() => sheet.element.remove());
  });
}

/* ---------- the card lands ---------- */

async function landCard() {
  const gap = cardList.querySelector('.card--gap');
  const from = miniCard.getBoundingClientRect();
  const to = gap.getBoundingClientRect();
  setState('land');
  hideTask();
  offerNextRound();
  await flyCard(from, to);

  const card = createCard(round.card);
  card.classList.add('card--new');
  gap.replaceWith(card);
  need.style.minHeight = `${need.offsetHeight}px`; // fewer words now, but the cards stay where they are
  setNeed(`You got the ${round.name}.`, '');
  navigator.vibrate?.(18);
  burst(to);
  hopOthers(card);

  await wait(smallScreen.matches ? 640 : 340);
  if (smallScreen.matches) {
    card.querySelectorAll('b, svg').forEach((part) => move(part, { opacity: [1, 0] }, 110, { easing: 'linear' }));
    await wait(110);
  }
  showWin(card);
}

function offerNextRound() {
  const label = round === ROUNDS.at(-1) ? 'Start again' : 'Play another round';
  $('[data-get-t]').textContent = label;
  $('[data-get-s]').textContent = '';
  $('[data-again-t]').textContent = label;
}

/* From the small card above the task to the gap. */
async function flyCard(from, to) {
  const { left, top } = phone.getBoundingClientRect();
  /* The card is scaled from its top left corner, so half of what it grows goes back to the left and up. */
  const place = (rect, scale) => {
    const x = rect.left - left + (rect.width * (1 - scale)) / 2;
    const y = rect.top - top + (rect.height * (1 - scale)) / 2;
    return `translate(${x}px, ${y}px)`;
  };
  const flying = create('div', 'fly card card--new', cardHTML(round.card));
  flying.setAttribute('aria-hidden', 'true');
  flying.style.setProperty('--cw', `${to.width}px`);
  phone.append(flying);
  miniCard.style.visibility = 'hidden';
  const frames = [
    { transform: `${place(from, 1)} scale(${from.width / to.width})` },
    { transform: `${place(to, 1.14)} rotate(-4deg) scale(1.14)`, offset: 0.72, easing: 'cubic-bezier(.6,0,1,.7)' },
    { transform: `${place(to, 1)} rotate(0deg) scale(1)` },
  ];
  await move(flying, frames, 420, { easing: 'cubic-bezier(.3,.2,.2,1)' }).finished;
  flying.remove();
  miniCard.style.visibility = '';
}

function hopOthers(landed) {
  [...cardList.children].forEach((card, i) => {
    if (card === landed) return;
    const hop = { transform: ['none', 'translateY(-.55em)', 'none'] };
    move(card, hop, 240, { delay: 30 + i * 38, easing: 'ease-in-out', fill: 'none' });
  });
}

/* Short lines fly out around the card. */
function burst({ left, top, width, height }) {
  if (lessMotion.matches) return;
  const line = (i) => {
    const angle = (i / 28) * 2 * Math.PI + 0.1;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const start = Math.min(width / 2 / Math.abs(cos), height / 2 / Math.abs(sin)) + 9; // just outside the edge
    const length = width * (i % 2 ? 0.1 : 0.18);
    return `M${width / 2 + cos * start} ${height / 2 + sin * start}l${cos * length} ${sin * length}`;
  };
  phone.insertAdjacentHTML(
    'beforeend',
    `<svg class="burst" width="${width}" height="${height}"><path d="${repeat(28, line)}"/></svg>`,
  );
  const svg = phone.lastElementChild;
  const corner = phone.getBoundingClientRect();
  svg.style.left = `${left - corner.left}px`;
  svg.style.top = `${top - corner.top}px`;
  const frames = { transform: ['scale(.94)', 'scale(1.12)'], opacity: [1, 1, 0] };
  move(svg, frames, 380).finished.then(() => svg.remove());
}

/* ---------- won: the blue of the card runs to the edges of the page ---------- */

const WHOLE_PAGE = 'inset(0px 0px 0px 0px round 0px)';

/* The shape the blue starts from and goes back to: the phone, or on a small screen the given element. */
function blueShape(element) {
  const rect = (smallScreen.matches ? element : phone).getBoundingClientRect();
  const corner = smallScreen.matches ? 12 : 48;
  return `inset(${rect.top}px ${innerWidth - rect.right}px ${innerHeight - rect.bottom}px ${rect.left}px round ${corner}px)`;
}

function showWin(card) {
  flood.style.visibility = 'visible';
  move(flood, { clipPath: [blueShape(card), WHOLE_PAGE] }, 460, { easing: EASE_BOTH }).finished.then(() => {
    if (state === 'won') body.style.background = 'var(--blue)';
  });
  setState('won');
  themeColor.content = '#3348FF';
  game.inert = smallScreen.matches;
  if (smallScreen.matches) {
    setWords(`You got the ${round.name}.`, AFTER_WIN);
    move(words, { opacity: [0, 0, 0, 1] }, 480, { easing: 'linear' });
  } else {
    changeWords(`You got the&nbsp;${round.name}.`, AFTER_WIN, '', 130);
  }
  if (sheetsWait()) bringWaitingSheets();
  wait(160).then(() => {
    if (state === 'won') wordsTitle.focus({ preventScroll: true });
  });
}

/* ---------- the next round: the blue goes back to the phone ---------- */

let leaving = false;

async function startNextRound() {
  if (leaving) return;
  if (smallScreen.matches) {
    // The words and the sheets fade out first, then the blue goes back into the button.
    leaving = true;
    const [, sheetsGo] = await Promise.all(
      [words, pile].map((part) => move(part, { opacity: [1, 0] }, 120, { easing: 'linear' }).finished),
    );
    sheetsGo.cancel();
    leaving = false;
  }
  round = ROUNDS[(ROUNDS.indexOf(round) + 1) % ROUNDS.length];
  showOffer();
  need.style.minHeight = '';
  setNeed(round.title, round.text);
  game.inert = false;
  if (smallScreen.matches || lessMotion.matches || round === ROUNDS[0]) dealCards();
  else moveCardsUp();

  setState('game');
  body.style.background = '';
  themeColor.content = '#F2F2EE';
  bigSign.style.transition = 'none'; // gone at once, the blue still covers it
  sendSheetsAway();
  const frames = [
    { clipPath: WHOLE_PAGE, opacity: 1 },
    { opacity: 1, offset: 0.97 },
    { clipPath: blueShape(getButton), opacity: 0 }, // so the words of the button do not pop in
  ];
  const back = move(flood, frames, smallScreen.matches ? 420 : 340, { easing: EASE_BOTH });
  back.finished.then(() => {
    flood.style.visibility = 'hidden';
    back.cancel();
  });
  if (smallScreen.matches) {
    words.getAnimations().forEach((animation) => animation.cancel());
    setWords(round.title, round.text, NOTHING_SENT);
  } else {
    changeWords(round.title, round.text, NOTHING_SENT, 60);
  }
  statusLine.textContent = `The ${round.name} is missing.`;
  getButton.focus({ preventScroll: true });
}

/* ---------- buttons, keys and the size of the window ---------- */

getButton.addEventListener('click', () => (state === 'won' ? startNextRound() : openTask()));
$('[data-again]').addEventListener('click', startNextRound);
$('[data-close]').addEventListener('click', closeTask);
questionBox.addEventListener('click', (e) => {
  const answer = e.target.closest('button.ans');
  if (answer) giveAnswer(answer);
});

/* Escape stops the task. Tab stays inside it. */
addEventListener('keydown', (e) => {
  if (state !== 'task') return;
  if (e.key === 'Escape') closeTask();
  if (e.key !== 'Tab') return;
  const buttons = [...task.querySelectorAll('button')];
  const focused = document.activeElement;
  const isAtStart = focused === buttons[0] || focused.tagName === 'H2';
  if (e.shiftKey ? isAtStart : focused === buttons.at(-1)) {
    e.preventDefault();
    buttons.at(e.shiftKey ? -1 : 0).focus();
  }
});

addEventListener('resize', () => {
  placeAllSheets();
  sheets.forEach(({ element }) => {
    element.getAnimations().forEach((animation) => animation.cancel());
    element.style.visibility = state !== 'won' && sheetsWait() ? 'hidden' : '';
  });
  if (state !== 'won') return;
  game.inert = smallScreen.matches;
  if (smallScreen.matches) return;
  cardList.querySelectorAll('b, svg').forEach((part) => part.getAnimations().forEach((animation) => animation.cancel()));
});

/* Safari on a phone shows the pressed look of a button only when the page listens for touches. */
document.addEventListener('touchstart', () => {}, { passive: true });

/* ---------- the ways out ---------- */

/* Visitors from the page for games are asked to talk, not to get access. */
if (new URLSearchParams(location.search).get('from') === 'games') {
  document.querySelectorAll('a[href="/#access"]').forEach((link) => {
    link.href = '/studios/#note';
    link.textContent = 'Talk to us';
  });
}

/* Back to the same place of the page the visitor came from. Without one, the link opens the front page. */
document.querySelectorAll('[data-back]').forEach((link) =>
  link.addEventListener('click', (e) => {
    const cameFromUs = document.referrer.startsWith(location.origin) && history.length > 1;
    if (!cameFromUs || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.back();
  }),
);

/* ---------- start ---------- */

showOffer();

/* The pictures are loaded early, so that they are there when the question comes. */
function preload(files) {
  files.forEach((file) => {
    const picture = new Image();
    picture.src = `${PICTURES}${file}.webp`;
    picture.decode().catch(() => {});
  });
}
addEventListener('load', () => {
  preload(['studios-r-heavy-520', 'task-hat', 'try-rear']);
  setTimeout(() => preload(['try-poodle-a', 'try-poodle-b', 'try-stand', 'try-run']), 1500);
});

/* The pointing hand comes in once the font is ready. */
document.fonts.ready.then(() => requestAnimationFrame(() => body.classList.add('is-in')));
