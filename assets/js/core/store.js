// Small observable store with sessionStorage persistence and a built-in activity log.

/**
 * @typedef {Object} StoreOptions
 * @property {string} key                 sessionStorage key, e.g. 'demo:halden-care'
 * @property {() => object} seed          deterministic seed factory
 * @property {Record<string, (state: object, payload: any, api: object) => (void|{log?: string, event?: string})>} [actions]
 */

function load(key) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function save(key, state) {
  try {
    sessionStorage.setItem(key, JSON.stringify(state));
  } catch {
    /* storage full or disabled: the demo keeps working in memory */
  }
}

/** @param {StoreOptions} opts */
export function createStore({ key, seed, actions = {} }) {
  let state = load(key) || freshSeed();
  const listeners = new Set();
  const eventListeners = new Set();

  function freshSeed() {
    const s = seed();
    if (!Array.isArray(s.activity)) s.activity = [];
    s.__seq = s.__seq || 1000;
    return s;
  }

  function notify(event, payload) {
    save(key, state);
    listeners.forEach((fn) => fn(state, event));
    if (event) eventListeners.forEach((fn) => fn(event, payload, state));
  }

  const api = {
    get state() { return state; },
    getState: () => state,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    onEvent(fn) { eventListeners.add(fn); return () => eventListeners.delete(fn); },
    /** Next sequence number, for readable demo ids. */
    nextId(prefix) { state.__seq += 1; return `${prefix}-${state.__seq}`; },
    log(text, extra = {}) {
      state.activity.unshift({ id: `a${Date.now()}${Math.random().toString(36).slice(2, 5)}`, at: new Date().toISOString(), text, ...extra });
      state.activity = state.activity.slice(0, 80);
    },
    dispatch(name, payload) {
      let result;
      if (actions[name]) {
        result = actions[name](state, payload, api) || {};
      } else if (name.startsWith('record:')) {
        result = genericRecordAction(name, state, payload, api);
      } else {
        // Plain event: persist state and notify listeners (used for tour steps and simple UI events).
        result = (payload && payload.log) ? { log: payload.log } : {};
      }
      if (result.log) api.log(result.log, { kind: result.kind || name });
      notify(result.event || name, payload);
      return result;
    },
    reset() {
      state = freshSeed();
      notify('demo:reset');
    },
  };
  return api;
}

/** Generic CRUD used by records-workspace, pipeline and other modules. */
function genericRecordAction(name, state, payload, api) {
  const { collection, id, patch, record, idField = 'id', label } = payload;
  const list = state[collection];
  if (!Array.isArray(list)) throw new Error(`No collection ${collection}`);
  if (name === 'record:create') {
    const rec = { ...record };
    if (!rec[idField]) rec[idField] = api.nextId(payload.prefix || collection.slice(0, 3).toUpperCase());
    list.unshift(rec);
    return { log: payload.log || `Created ${label || 'record'} ${rec[idField]}`, event: `create:${collection}` };
  }
  const rec = list.find((r) => String(r[idField]) === String(id));
  if (!rec) throw new Error(`No ${collection} ${id}`);
  if (name === 'record:update') {
    Object.assign(rec, patch);
    const field = Object.keys(patch)[0];
    return { log: payload.log || `Updated ${label || 'record'} ${id}: ${field} → ${patch[field]}`, event: payload.event || `update:${collection}` };
  }
  if (name === 'record:remove') {
    state[collection] = list.filter((r) => r !== rec);
    return { log: payload.log || `Removed ${label || 'record'} ${id}`, event: `remove:${collection}` };
  }
  throw new Error(`Unknown record action ${name}`);
}
