// The friends list: everyone whose identity key was verified on a connection.
// A friend stays until removed on purpose. Each friendship keeps the secrets
// both devices find each other by (see core/presence.js), so friends connect
// again by themselves after a reload, a network change or days apart.

import { Emitter } from '../core/mesh.js?v=50326ccf65';
import { friendStatus } from '../core/identity.js?v=50326ccf65';
import { mergeSecrets } from '../core/presence.js?v=50326ccf65';
import * as store from './store.js?v=50326ccf65';

export class Friends extends Emitter {
  constructor(app) {
    super();
    this.app = app;
    this.map = new Map();
  }

  async load() {
    this.map.clear();
    for (const f of await store.listFriends()) this.map.set(f.id, f);
  }

  list() {
    return [...this.map.values()].filter((f) => !f.removed).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
  }

  get(id) {
    const f = this.map.get(id);
    return f && !f.removed ? f : null;
  }

  /** Whether a friend is connected in any den or conversation right now. */
  isOnline(id) {
    for (const s of this.app.sessions.values()) if (s.mesh?.links.has(id)) return true;
    return false;
  }

  /**
   * Record a peer whose key was just verified. Returns 'known' when the same
   * key was seen before, 'new' for a first meeting, 'key-changed' when a
   * friend now uses another key and 'name-clash' when a friend with the same
   * name uses another key. None of these stops the connection.
   */
  async verified(peer, { explicit = false } = {}) {
    const status = friendStatus(this.list(), peer);
    const have = this.map.get(peer.id);
    // Removed on purpose: meeting again in a den does not bring them back, a new invite does.
    if (have?.removed && !explicit) return 'removed';
    const now = Date.now();
    const f = {
      ...have,
      id: peer.id,
      name: peer.name || have?.name || 'friend',
      tag: peer.tag,
      avatar: peer.avatar || have?.avatar || '',
      status: peer.status || '',
      statusUntil: peer.statusUntil || 0,
      accent: peer.accent || '',
      publicKey: peer.publicKey,
      alg: peer.alg,
      firstSeen: have?.firstSeen || now,
      lastSeen: now,
      removed: false,
    };
    this.map.set(f.id, f);
    await store.putFriend(f);
    if (status === 'name-clash') this.emit('warning', f);
    if (status === 'key-changed') this.emit('key-changed', f);
    this.emit('change');
    if (status === 'new' || have?.removed) this.emit('added', f);
    return status;
  }

  /** Keep the secrets a friend and I find each other by. Emits 'secrets' when they change. */
  async addSecrets(id, list) {
    const f = this.get(id);
    if (!f) return false;
    const merged = mergeSecrets(f.secrets, list);
    if (merged.join() === (f.secrets || []).join()) return false;
    f.secrets = merged;
    await store.putFriend(f);
    this.emit('secrets', f);
    return true;
  }

  async touch(id, patch) {
    const f = this.map.get(id);
    if (!f) return;
    Object.assign(f, patch);
    await store.putFriend(f);
    this.emit('change');
  }

  async remove(id) {
    await this.touch(id, { removed: true, secrets: [] });
    this.emit('removed', id);
  }
}
