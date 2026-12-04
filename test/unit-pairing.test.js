import { describe, expect, it } from 'vitest';
import { fakeBroker } from './fake-broker.js';
import { CodeCreator, CodeJoiner } from '../src/pairing.js';
import { generateWords } from '../src/words.js';

const opts = (WebSocket) => ({ brokers: ['wss://a', 'wss://b'], WebSocket, iterations: 1000, knockEvery: 20, timeout: 200 });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 3000) => {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error('timed out');
    await wait(10);
  }
};

describe('six word pairing over relays', () => {
  it('swaps the invite and the reply with nothing but the words', async () => {
    const WS = fakeBroker();
    const creator = new CodeCreator(Promise.resolve({ invite: { k: 'i', x: 'inv1' }, nonce: 'n1' }), opts(WS));
    const words = await creator.start();
    const joiner = new CodeJoiner(opts(WS));
    const offers = [];
    const answers = [];
    joiner.on('offer', (m) => offers.push(m));
    creator.on('answer', (m) => answers.push(m));
    await joiner.start([...words]);
    await until(() => offers.length === 1);
    expect(offers[0]).toMatchObject({ invite: { k: 'i', x: 'inv1' }, nonce: 'n1' });
    joiner.sendAnswer({ reply: { k: 'r', x: 'inv1' } });
    await until(() => answers.length === 1);
    await wait(150);
    expect(answers).toHaveLength(1);
    expect(answers[0].reply).toEqual({ k: 'r', x: 'inv1' });
    creator.stop();
    joiner.stop();
  });

  it('is single use: a second device with the same words gets nothing', async () => {
    const WS = fakeBroker();
    const creator = new CodeCreator(Promise.resolve({ invite: 1 }), opts(WS));
    const words = await creator.start();
    const first = new CodeJoiner(opts(WS));
    const second = new CodeJoiner(opts(WS));
    let firstGot = 0;
    let secondGot = 0;
    first.on('offer', () => firstGot++);
    second.on('offer', () => secondGot++);
    await first.start(words);
    await until(() => firstGot === 1);
    await second.start(words);
    await wait(200);
    expect(secondGot).toBe(0);
    for (const s of [creator, first, second]) s.stop();
  });

  it('times out with the wrong words and expires after its lifetime', async () => {
    const WS = fakeBroker();
    const creator = new CodeCreator(Promise.resolve({ invite: 1 }), { ...opts(WS), lifetime: 300 });
    let expired = false;
    creator.on('expired', () => (expired = true));
    const words = await creator.start();
    const other = generateWords();
    const joiner = new CodeJoiner({ ...opts(WS), joinTimeout: 150 });
    let timedOut = false;
    let got = false;
    joiner.on('timeout', () => (timedOut = true));
    joiner.on('offer', () => (got = true));
    await joiner.start(other.join(' ') === words.join(' ') ? generateWords() : other);
    await until(() => timedOut && expired);
    expect(got).toBe(false);
    expect(creator.stopped).toBe(true);
    joiner.stop();
  });

  it('with multi, gives every device that knows the words its own invite, each answered once', async () => {
    const WS = fakeBroker();
    let made = 0;
    const creator = new CodeCreator(async (guest) => ({ invite: { k: 'i', x: `inv${++made}`, for: guest } }), { ...opts(WS), multi: true });
    const words = await creator.start();
    const answers = [];
    creator.on('answer', (m) => answers.push(m.reply.x));
    const guests = [new CodeJoiner(opts(WS)), new CodeJoiner(opts(WS))];
    const offers = [[], []];
    guests.forEach((g, i) => g.on('offer', (m) => offers[i].push(m.invite.x)));
    for (const g of guests) await g.start(words);
    await until(() => offers[0].length && offers[1].length);
    expect(offers[0][0]).not.toBe(offers[1][0]);
    guests.forEach((g, i) => g.sendAnswer({ reply: { k: 'r', x: offers[i][0] } }));
    await until(() => answers.length === 2);
    await wait(150);
    expect(answers.sort()).toEqual([offers[0][0], offers[1][0]].sort());
    expect(made).toBe(2);
    for (const s of [creator, ...guests]) s.stop();
  });

  it('carries no confirmation step: the offer has no pairing nonce and nothing is expected after the answer', async () => {
    const WS = fakeBroker();
    const creator = new CodeCreator(Promise.resolve({ invite: { k: 'i', x: 'inv1' } }), opts(WS));
    const words = await creator.start();
    const joiner = new CodeJoiner(opts(WS));
    const offers = [];
    joiner.on('offer', (m) => offers.push(m));
    await joiner.start(words);
    await until(() => offers.length === 1);
    expect(offers[0].nonce).toBeUndefined();
    expect(Object.keys(offers[0]).sort()).toEqual(['f', 'invite', 'k', 'n', 'to', 'ts']);
    creator.stop();
    joiner.stop();
  });
});
