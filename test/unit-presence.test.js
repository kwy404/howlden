import { describe, expect, it } from 'vitest';
import { fakeBroker } from './fake-broker.js';
import { FakeHub } from './fake-transport.js';
import { Mesh, preferLink } from '../src/mesh.js';
import { RelayPool, Rejoin, Room, deriveRoom, isSecret, mergeSecrets, newSecret } from '../src/presence.js';
import { invitePayload, packCode, readInvite, readReply, replyPayload, unpackCode } from '../src/invite.js';

const DEN = { id: 'den0000000000001', name: 'Night owls' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 6000, what = 'condition') => {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await wait(10);
  }
};
const FAST = { fast: 80, slow: 160, idle: 400, fastFor: 600, retry: 50 };

/**
 * One device: a mesh, a pool on the fake brokers, a room per secret and the
 * rejoin that keeps it connected. Restarting a device makes a new one with
 * the same id and what it remembered (members, its place in the den).
 */
function device(env, id, { secrets = [env.secret], known = [], joinedAt = null, host = false, allow } = {}) {
  const mesh = new Mesh({ self: { id, name: id.toUpperCase() }, den: DEN, transport: env.hub.transport(id), host, joinedAt, introTimeout: 400 });
  mesh.addKnownMembers(known);
  mesh.inbox = [];
  mesh.on('message', (m) => mesh.inbox.push(m.body));
  const pool = new RelayPool({ brokers: ['wss://a', 'wss://b'], WebSocket: env.WS, timeout: 300, retry: [30, 60] }).start();
  const rejoin = new Rejoin({ mesh, allow, ...FAST });
  const d = { id, mesh, pool, rejoin, rooms: [] };
  // Learning a secret (from the den, once joined) adds its room.
  d.learn = async (secret) => {
    const room = await new Room({ pool, secret, selfId: id }).start();
    d.rooms.push(room);
    rejoin.addRoom(room);
    rejoin.start();
  };
  d.ready = Promise.all(secrets.map((secret) => d.learn(secret)));
  env.devices.push(d);
  return d;
}

/** The device goes away without a goodbye: a reload, a crash, a closed laptop. */
function vanish(d) {
  d.rejoin.stop();
  for (const r of d.rooms) r.stop();
  d.pool.close();
  d.mesh.closed = true;
  for (const link of [...d.mesh.links.values()]) link.close();
}

/** What a device would remember after a reload. */
function memory(d) {
  return { joinedAt: d.mesh.self.joinedAt, known: d.mesh.memberList().filter((m) => m.id !== d.id) };
}

function env() {
  return { hub: new FakeHub(), WS: fakeBroker(), secret: newSecret(), devices: [] };
}

function cleanup(e) {
  for (const d of e.devices) {
    d.rejoin.stop();
    d.pool.close();
    if (!d.mesh.closed) d.mesh.leave();
  }
}

/** A guest joins with an invite and then learns the den's secret over the new link. */
async function inviteJoin(host, guest, secret) {
  const { inviteId, sdp } = await host.mesh.createInvite();
  const invite = readInvite(await unpackCode(await packCode(invitePayload({ inviteId, den: host.mesh.den, host: host.mesh.self, sdp }))));
  const reply = await guest.mesh.acceptInvite(invite);
  await host.mesh.acceptReply(readReply(await unpackCode(await packCode(replyPayload(reply)))));
  if (secret) {
    await until(() => guest.mesh.links.has(host.id), 3000, 'invite link');
    await guest.learn(secret);
  }
}

const linked = (d) => [...d.mesh.links.keys()].sort();
const fullMesh = (list) => list.every((d) => linked(d).join() === list.filter((x) => x !== d).map((x) => x.id).sort().join());

describe('room secrets', () => {
  it('are 256 random bits, and merging keeps the same first secret on every device', () => {
    const a = newSecret();
    const b = newSecret();
    expect(isSecret(a) && isSecret(b) && a !== b).toBe(true);
    expect(isSecret('short')).toBe(false);
    expect(mergeSecrets([a], [b])).toEqual(mergeSecrets([b], [a]));
    expect(mergeSecrets([a], ['junk', a])).toEqual([a]);
    expect(mergeSecrets([newSecret(), newSecret(), newSecret()], [newSecret(), newSecret()])).toHaveLength(4);
  });

  it('give both devices the same topic, and another secret cannot read it', async () => {
    const s = newSecret();
    const x = await deriveRoom(s);
    expect(x.topic).toBe((await deriveRoom(s)).topic);
    expect(x.topic).toMatch(/^howlden\/r1\/[A-Za-z0-9_-]{22}$/);
    expect(x.topic).not.toBe((await deriveRoom(newSecret())).topic);
  });
});

describe('the same link on both ends', () => {
  it('prefers the link offered by the smaller id, then the smaller session id, from either side', () => {
    const x = { by: 'aa', sid: 'z' };
    const y = { by: 'bb', sid: 'a' };
    expect(preferLink(x, y, 'aa', 'bb')).toBe(x);
    expect(preferLink(y, x, 'bb', 'aa')).toBe(x);
    const p = { by: 'aa', sid: 'k1' };
    const q = { by: 'aa', sid: 'k2' };
    expect(preferLink(q, p, 'aa', 'bb')).toBe(p);
    expect(preferLink(p, q, 'bb', 'aa')).toBe(p);
  });
});

describe('reconnecting without an invite', () => {
  it('two friends who were connected find each other again after both restart', async () => {
    const e = env();
    try {
      const a = device(e, 'aa', { host: true });
      const b = device(e, 'bb', { secrets: [] });
      await Promise.all([a.ready, b.ready]);
      await inviteJoin(a, b, e.secret);
      await until(() => fullMesh([a, b]), 6000, 'first link');
      const ma = memory(a);
      const mb = memory(b);
      vanish(a);
      vanish(b);
      const a2 = device(e, 'aa', ma);
      const b2 = device(e, 'bb', mb);
      await until(() => fullMesh([a2, b2]), 6000, 'link after both restart');
      b2.mesh.broadcast({ type: 'rec', text: 'back' });
      await until(() => a2.mesh.inbox.some((m) => m.text === 'back'), 3000, 'message');
    } finally {
      cleanup(e);
    }
  });

  it('a three person den: everyone meets the newcomer by themselves, and a member who reloads is back with everyone', async () => {
    const e = env();
    try {
      const a = device(e, 'aa', { host: true });
      const b = device(e, 'bb', { secrets: [] });
      const c = device(e, 'cc', { secrets: [] });
      await Promise.all([a.ready, b.ready, c.ready]);
      await inviteJoin(a, b, e.secret);
      await inviteJoin(a, c, e.secret);
      await until(() => fullMesh([a, b, c]), 6000, 'full mesh of three');
      const mb = memory(b);
      vanish(b);
      await until(() => !a.mesh.links.has('bb') && !c.mesh.links.has('bb'), 3000, 'b gone');
      // Offline, not removed: still a member everywhere.
      for (const d of [a, c]) expect(d.mesh.members.get('bb')).toMatchObject({ online: false });
      const b2 = device(e, 'bb', mb);
      await until(() => fullMesh([a, b2, c]), 6000, 'b back with everyone');
      expect(a.mesh.members.get('bb').online).toBe(true);
    } finally {
      cleanup(e);
    }
  });

  it('the others keep talking when the host goes offline, and the host comes back', async () => {
    const e = env();
    try {
      const a = device(e, 'aa', { host: true });
      const b = device(e, 'bb', { secrets: [] });
      const c = device(e, 'cc', { secrets: [] });
      await Promise.all([a.ready, b.ready, c.ready]);
      await inviteJoin(a, b, e.secret);
      await inviteJoin(a, c, e.secret);
      await until(() => fullMesh([a, b, c]), 6000, 'full mesh');
      const ma = memory(a);
      vanish(a);
      await until(() => !b.mesh.links.has('aa') && !c.mesh.links.has('aa'), 3000, 'host gone');
      b.mesh.broadcast({ type: 'rec', text: 'still here' });
      await until(() => c.mesh.inbox.some((m) => m.text === 'still here'), 3000, 'b to c without the host');
      expect(b.mesh.relay).toBe(c.mesh.relay);
      const a2 = device(e, 'aa', ma);
      await until(() => fullMesh([a2, b, c]), 6000, 'host back');
      // Everyone agrees on the relay again: the one who joined first.
      await until(() => [a2, b, c].every((d) => d.mesh.relay === 'aa'), 3000, 'relay agreed');
    } finally {
      cleanup(e);
    }
  });

  it('connects after the other side was away for a long time (many quiet beacons later)', async () => {
    const e = env();
    try {
      const a = device(e, 'aa', { host: true });
      const b = device(e, 'bb', { secrets: [] });
      await Promise.all([a.ready, b.ready]);
      await inviteJoin(a, b, e.secret);
      await until(() => fullMesh([a, b]), 6000, 'first link');
      const mb = memory(b);
      vanish(b);
      await wait(FAST.fastFor + FAST.slow * 3);
      expect(a.mesh.members.get('bb').online).toBe(false);
      const b2 = device(e, 'bb', mb);
      await until(() => fullMesh([a, b2]), 6000, 'link after a long time');
    } finally {
      cleanup(e);
    }
  });

  it('comes back after the relays drop (a network change) and a stale link is replaced', async () => {
    const e = env();
    try {
      const a = device(e, 'aa', { host: true });
      const b = device(e, 'bb', { secrets: [] });
      await Promise.all([a.ready, b.ready]);
      await inviteJoin(a, b, e.secret);
      await until(() => fullMesh([a, b]), 6000, 'first link');
      // The broker connections of b drop and reconnect by themselves.
      for (const c of b.pool.conns) c.client?.ws?.close();
      await until(() => b.pool.status().connected.length === 2, 3000, 'pool back');
      // b lost its link without a goodbye while a still holds a leftover.
      const old = b.mesh.links.get('aa');
      b.mesh.links.delete('aa');
      b.mesh.members.get('aa').online = false;
      old.onclose = null;
      a.mesh.links.get('bb').openedAt = 0;
      b.rejoin.soon(10);
      await until(() => b.mesh.links.has('aa') && b.mesh.links.get('aa') !== old, 6000, 'new link');
      await until(() => a.mesh.links.get('bb')?.open && a.mesh.links.get('bb') !== old.remote, 6000, 'a replaced the stale link');
    } finally {
      cleanup(e);
    }
  });

  it('two links opened at once (an invite and a reconnect) end as one link on both sides', async () => {
    const e = env();
    try {
      const a = device(e, 'aa', { host: true });
      const b = device(e, 'bb');
      await Promise.all([a.ready, b.ready]);
      await Promise.all([inviteJoin(a, b), a.rejoin.announce(), b.rejoin.announce()]).catch(() => {});
      await until(() => fullMesh([a, b]), 6000, 'link');
      await wait(300);
      expect(a.mesh.links.get('bb').remote).toBe(b.mesh.links.get('aa'));
      expect(a.mesh.links.get('bb').open && b.mesh.links.get('aa').open).toBe(true);
    } finally {
      cleanup(e);
    }
  });

  it('a stranger without the secret, or someone a conversation does not allow, never connects', async () => {
    const e = env();
    try {
      const a = device(e, 'aa', { host: true, allow: (id) => id === 'bb' });
      const stranger = device(e, 'zz', { secrets: [newSecret()] });
      const outsider = device(e, 'cc');
      await Promise.all([a.ready, stranger.ready, outsider.ready]);
      await wait(800);
      expect(linked(a)).toEqual([]);
      expect(linked(stranger)).toEqual([]);
    } finally {
      cleanup(e);
    }
  });

  it('two conversations nobody used stay apart; once one side wants to talk they connect', async () => {
    const e = env();
    try {
      let aWants = false;
      const a = device(e, 'aa', { allow: (id) => id === 'bb' });
      a.rejoin.passive = () => !aWants;
      const b = device(e, 'bb', { allow: (id) => id === 'aa' });
      b.rejoin.passive = () => true;
      await Promise.all([a.ready, b.ready]);
      await wait(500);
      expect(linked(a)).toEqual([]);
      aWants = true;
      a.rejoin.soon(10);
      await until(() => fullMesh([a, b]), 4000, 'link once a wants to talk');
    } finally {
      cleanup(e);
    }
  });

  it('does not let a returning member in when the den is full', async () => {
    const e = env();
    try {
      const a = device(e, 'aa', { host: true });
      a.mesh.max = 1;
      const b = device(e, 'bb', { known: [{ id: 'aa', name: 'A', joinedAt: 1 }] });
      await Promise.all([a.ready, b.ready]);
      await wait(600);
      expect(linked(a)).toEqual([]);
    } finally {
      cleanup(e);
    }
  });
});
