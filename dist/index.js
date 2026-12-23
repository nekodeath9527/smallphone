const jt = globalThis;
typeof jt.process > "u" ? jt.process = { env: { NODE_ENV: "production" } } : jt.process.env === void 0 ? jt.process.env = { NODE_ENV: "production" } : jt.process.env.NODE_ENV === void 0 && (jt.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Xs(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const Z = {}, Et = [], Qe = () => {
}, zo = () => !1, es = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), ts = (e) => e.startsWith("onUpdate:"), ge = Object.assign, Qs = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, ha = Object.prototype.hasOwnProperty, W = (e, t) => ha.call(e, t), H = Array.isArray, xt = (e) => Bt(e) === "[object Map]", Ln = (e) => Bt(e) === "[object Set]", Ai = (e) => Bt(e) === "[object Date]", U = (e) => typeof e == "function", ce = (e) => typeof e == "string", et = (e) => typeof e == "symbol", G = (e) => e !== null && typeof e == "object", No = (e) => (G(e) || U(e)) && U(e.then) && U(e.catch), Io = Object.prototype.toString, Bt = (e) => Io.call(e), ga = (e) => Bt(e).slice(8, -1), jo = (e) => Bt(e) === "[object Object]", Zs = (e) => ce(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, tn = /* @__PURE__ */ Xs(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), ma = 1e4, ns = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((s) => {
    const i = t[s];
    return i !== void 0 ? i : (++n > ma && (t = /* @__PURE__ */ Object.create(null), n = 1), t[s] = e(s));
  });
}, xa = /-\w/g, Ae = /* @__PURE__ */ ns((e) => e.replace(xa, (t) => t.slice(1).toUpperCase())), ya = /\B([A-Z])/g, It = /* @__PURE__ */ ns(
  (e) => e.replace(ya, "-$1").toLowerCase()
), ss = /* @__PURE__ */ ns((e) => e.charAt(0).toUpperCase() + e.slice(1)), hs = /* @__PURE__ */ ns((e) => e ? `on${ss(e)}` : ""), Xe = (e, t) => !Object.is(e, t), On = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Oo = (e, t, n, s = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: s,
    value: n
  });
}, ei = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Ei;
const is = () => Ei || (Ei = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function ct(e) {
  if (H(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const s = e[n], i = ce(s) ? _a(s) : ct(s);
      if (i)
        for (const o in i)
          t[o] = i[o];
    }
    return t;
  } else if (ce(e) || G(e))
    return e;
}
const ba = /;(?![^(]*\))/g, va = /:([^]+)/, wa = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function _a(e) {
  const t = {};
  return e.replace(wa, (n) => n.startsWith("/*") ? "" : n).split(ba).forEach((n) => {
    if (n) {
      const s = n.split(va);
      s.length > 1 && (t[s[0].trim()] = s[1].trim());
    }
  }), t;
}
function Ht(e) {
  let t = "";
  if (ce(e))
    t = e;
  else if (H(e))
    for (let n = 0; n < e.length; n++) {
      const s = Ht(e[n]);
      s && (t += s + " ");
    }
  else if (G(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const ka = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", $a = /* @__PURE__ */ Xs(ka);
function Ro(e) {
  return !!e || e === "";
}
function Sa(e, t, n) {
  if (e.length !== t.length) return !1;
  let s = !0;
  for (let i = 0; s && i < e.length; i++)
    s = os(e[i], t[i], n);
  return s;
}
function Ci(e, t, n) {
  if (e.size !== t.size) return !1;
  const s = Array.from(t), i = new Uint8Array(s.length);
  for (const o of e) {
    let r = -1;
    for (let a = 0; a < s.length; a++)
      if (!i[a] && os(o, s[a], n)) {
        r = a;
        break;
      }
    if (r < 0) return !1;
    i[r] = 1;
  }
  return !0;
}
function Aa(e, t, n) {
  let s = xt(e), i = xt(t);
  if (s || i || (s = Ln(e), i = Ln(t), s || i))
    return s && i ? Ci(e, t, n) : !1;
  const o = Object.keys(e).length, r = Object.keys(t).length;
  if (o !== r)
    return !1;
  for (const a in e) {
    const l = W(e, a), f = W(t, a);
    if (l && !f || !l && f || !os(e[a], t[a], n))
      return !1;
  }
  return Mi(e) === Mi(t);
}
function Ti(e, t, n, s) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [i, o] = n;
  if (i.has(e) || o.has(t))
    return i.get(e) === t && o.get(t) === e;
  i.set(e, t), o.set(t, e);
  const r = s(e, t, n);
  return i.delete(e), o.delete(t), r;
}
function os(e, t, n) {
  if (e === t) return !0;
  let s = Ai(e), i = Ai(t);
  return s || i ? s && i ? e.getTime() === t.getTime() : !1 : (s = et(e), i = et(t), s || i ? e === t : (s = H(e), i = H(t), s || i ? s && i ? Ti(e, t, n, Sa) : !1 : (s = G(e), i = G(t), s || i ? !s || !i ? !1 : Ti(e, t, n, Aa) : String(e) === String(t))));
}
function Mi(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Bt(e) : String(e);
}
const Do = (e) => !!(e && e.__v_isRef === !0), C = (e) => ce(e) ? e : e == null ? "" : H(e) || G(e) && (e.toString === Io || !U(e.toString)) ? Do(e) ? C(e.value) : JSON.stringify(e, Po, 2) : String(e), Po = (e, t) => Do(t) ? Po(e, t.value) : xt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [s, i], o) => (n[gs(s, o) + " =>"] = i, n),
    {}
  )
} : Ln(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => gs(n))
} : et(t) ? gs(t) : G(t) && !H(t) && !jo(t) ? String(t) : t, gs = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    et(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ue;
class Fo {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && ue && (ue.active ? (this.parent = ue, this.index = (ue.scopes || (ue.scopes = [])).push(
      this
    ) - 1) : (this._active = !1, this._warnOnRun = !1));
  }
  get active() {
    return this._active;
  }
  pause() {
    if (this._active) {
      this._isPaused = !0;
      let t, n;
      if (this.scopes) {
        const s = this.scopes.slice();
        for (t = 0, n = s.length; t < n; t++)
          s[t].pause();
      }
      for (t = 0, n = this.effects.length; t < n; t++)
        this.effects[t].pause();
    }
  }
  /**
   * Resumes the effect scope, including all child scopes and effects.
   */
  resume() {
    if (this._active && this._isPaused) {
      this._isPaused = !1;
      let t, n;
      if (this.scopes) {
        const i = this.scopes.slice();
        for (t = 0, n = i.length; t < n; t++)
          i[t].resume();
      }
      const s = this.effects.slice();
      for (t = 0, n = s.length; t < n; t++)
        s[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = ue;
      try {
        return ue = this, t();
      } finally {
        ue = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = ue, ue = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (ue === this)
        ue = this.prevScope;
      else {
        let t = ue;
        for (; t; ) {
          if (t.prevScope === this) {
            t.prevScope = this.prevScope;
            break;
          }
          t = t.prevScope;
        }
      }
      this.prevScope = void 0;
    }
  }
  stop(t) {
    if (this._active) {
      this._active = !1;
      let n, s;
      for (n = 0, s = this.effects.length; n < s; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, s = this.cleanups.length; n < s; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        const i = this.scopes.slice();
        for (n = 0, s = i.length; n < s; n++)
          i[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const i = this.parent.scopes.pop();
        i && i !== this && (this.parent.scopes[this.index] = i, i.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function Ho() {
  return ue;
}
function Ea(e, t = !1) {
  ue && (ue.active ? ue.cleanups.push(e) : e());
}
let ne;
const ms = /* @__PURE__ */ new WeakSet();
class Lo {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ue && (ue.active ? ue.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, ms.has(this) && (ms.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Uo(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, zi(this), qo(this);
    const t = ne, n = He;
    ne = this, He = !0;
    try {
      return this.fn();
    } finally {
      Bo(this), ne = t, He = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        si(t);
      this.deps = this.depsTail = void 0, zi(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? ms.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Ms(this) && this.run();
  }
  get dirty() {
    return Ms(this);
  }
}
let Vo = 0, nn, sn;
function Uo(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = sn, sn = e;
    return;
  }
  e.next = nn, nn = e;
}
function ti() {
  Vo++;
}
function ni() {
  if (--Vo > 0)
    return;
  if (sn) {
    let t = sn;
    for (sn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; nn; ) {
    let t = nn;
    for (nn = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (s) {
          e || (e = s);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function qo(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Bo(e) {
  let t, n = e.depsTail, s = n;
  for (; s; ) {
    const i = s.prevDep;
    s.version === -1 ? (s === n && (n = i), si(s), Ca(s)) : t = s, s.dep.activeLink = s.prevActiveLink, s.prevActiveLink = void 0, s = i;
  }
  e.deps = t, e.depsTail = n;
}
function Ms(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Ko(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Ko(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === hn) || (e.globalVersion = hn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ms(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = ne, s = He;
  ne = e, He = !0;
  try {
    qo(e);
    const i = e.fn(e._value);
    (t.version === 0 || Xe(i, e._value)) && (e.flags |= 128, e._value = i, t.version++);
  } catch (i) {
    throw t.version++, i;
  } finally {
    ne = n, He = s, Bo(e), e.flags &= -3;
  }
}
function si(e, t = !1) {
  const { dep: n, prevSub: s, nextSub: i } = e;
  if (s && (s.nextSub = i, e.prevSub = void 0), i && (i.prevSub = s, e.nextSub = void 0), n.subs === e && (n.subs = s, !s && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      si(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ca(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let He = !0;
const Yo = [];
function tt() {
  Yo.push(He), He = !1;
}
function nt() {
  const e = Yo.pop();
  He = e === void 0 ? !0 : e;
}
function zi(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = ne;
    ne = void 0;
    try {
      t();
    } finally {
      ne = n;
    }
  }
}
let hn = 0;
class Ta {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class ii {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!ne || !He || ne === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== ne)
      n = this.activeLink = new Ta(ne, this), ne.deps ? (n.prevDep = ne.depsTail, ne.depsTail.nextDep = n, ne.depsTail = n) : ne.deps = ne.depsTail = n, Wo(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const s = n.nextDep;
      s.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = s), n.prevDep = ne.depsTail, n.nextDep = void 0, ne.depsTail.nextDep = n, ne.depsTail = n, ne.deps === n && (ne.deps = s);
    }
    return n;
  }
  trigger(t) {
    this.version++, hn++, this.notify(t);
  }
  notify(t) {
    ti();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      ni();
    }
  }
}
function Wo(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let s = t.deps; s; s = s.nextDep)
        Wo(s);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const zs = /* @__PURE__ */ new WeakMap(), Tt = /* @__PURE__ */ Symbol(
  ""
), Ns = /* @__PURE__ */ Symbol(
  ""
), Lt = /* @__PURE__ */ Symbol(
  ""
);
function ye(e, t, n) {
  if (He && ne) {
    let s = zs.get(e);
    s || zs.set(e, s = /* @__PURE__ */ new Map());
    let i = s.get(n);
    i || (s.set(n, i = new ii()), i.map = s, i.key = n), i.track();
  }
}
function lt(e, t, n, s, i, o) {
  const r = zs.get(e);
  if (!r) {
    hn++;
    return;
  }
  const a = (l) => {
    l && l.trigger();
  };
  if (ti(), t === "clear")
    r.forEach(a);
  else {
    const l = H(e), f = l && Zs(n);
    if (l && n === "length") {
      const p = Number(s);
      r.forEach((h, g) => {
        (g === "length" || g === Lt || !et(g) && g >= p) && a(h);
      });
    } else
      switch ((n !== void 0 || r.has(void 0)) && a(r.get(n)), f && a(r.get(Lt)), t) {
        case "add":
          l ? f && a(r.get("length")) : (a(r.get(Tt)), xt(e) && a(r.get(Ns)));
          break;
        case "delete":
          l || (a(r.get(Tt)), xt(e) && a(r.get(Ns)));
          break;
        case "set":
          xt(e) && a(r.get(Tt));
          break;
      }
  }
  ni();
}
function Ot(e) {
  const t = /* @__PURE__ */ K(e);
  return t === e || (ye(t, "iterate", Lt), /* @__PURE__ */ Me(e)) ? t : /* @__PURE__ */ Le(e) ? /* @__PURE__ */ dt(e) ? t.map((n) => bt(ze(n))) : t.map(bt) : t.map(ze);
}
function rs(e) {
  return ye(e = /* @__PURE__ */ K(e), "iterate", Lt), e;
}
const Ma = (e) => bt(ze(e));
function at(e) {
  return /* @__PURE__ */ Le(e) ? /* @__PURE__ */ dt(e) ? Ma : bt : ze;
}
const za = {
  __proto__: null,
  [Symbol.iterator]() {
    return xs(this, Symbol.iterator, at(this));
  },
  concat(...e) {
    return Ot(this).concat(
      ...e.map((t) => H(t) ? Ot(t) : t)
    );
  },
  entries() {
    const e = at(this);
    return xs(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return ot(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return ot(
      this,
      "filter",
      e,
      t,
      (n) => n.map(at(this)),
      arguments
    );
  },
  find(e, t) {
    return ot(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => at(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return ot(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return ot(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => at(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return ot(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return ot(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return ys(this, "includes", e);
  },
  indexOf(...e) {
    return ys(this, "indexOf", e);
  },
  join(e) {
    return Ot(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return ys(this, "lastIndexOf", e);
  },
  map(e, t) {
    return ot(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return Xt(this, "pop");
  },
  push(...e) {
    return Xt(this, "push", e);
  },
  reduce(e, ...t) {
    return Ii(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Ii(this, "reduceRight", e, t);
  },
  shift() {
    return Xt(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return ot(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return Xt(this, "splice", e);
  },
  toReversed() {
    return Ot(this).toReversed();
  },
  toSorted(e) {
    return Ot(this).toSorted(e);
  },
  toSpliced(...e) {
    return Ot(this).toSpliced(...e);
  },
  unshift(...e) {
    return Xt(this, "unshift", e);
  },
  values() {
    return xs(this, "values", at(this));
  }
};
function xs(e, t, n) {
  const s = rs(e), i = s[t], o = i.call(s);
  if (s !== e && !/* @__PURE__ */ Me(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const r = Object.create(Object.getPrototypeOf(o));
      return r.next = () => Ni(o.next(), n), i !== Go[t] && Object.defineProperties(r, {
        return: {
          get() {
            const a = o.return;
            return typeof a == "function" ? a.bind(o) : a;
          }
        },
        throw: {
          get() {
            const a = o.throw;
            return typeof a == "function" ? a.bind(o) : a;
          }
        }
      }), r;
    }
    o._next = o.next, o.next = () => Ni(o._next(), n);
  }
  return o;
}
function Ni(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Go = Array.prototype;
function ot(e, t, n, s, i, o) {
  const r = rs(e), a = r !== e && !/* @__PURE__ */ Me(e), l = r[t];
  if (l !== Go[t]) {
    const h = l.apply(e, o);
    return a ? ze(h) : h;
  }
  let f = n;
  if (r !== e)
    if (a) {
      const h = at(e);
      f = function(g, $) {
        return n.call(this, h(g), $, e);
      };
    } else n.length > 2 && (f = function(h, g) {
      return n.call(this, h, g, e);
    });
  const p = l.call(r, f, s);
  return a && i ? i(p) : p;
}
function Ii(e, t, n, s) {
  const i = rs(e), o = i !== e && !/* @__PURE__ */ Me(e);
  let r = n, a = !1;
  if (i !== e)
    if (o) {
      const f = at(e);
      a = s.length === 0, r = function(p, h, g) {
        return a && (a = !1, p = f(p)), n.call(this, p, f(h), g, e);
      };
    } else n.length > 3 && (r = function(f, p, h) {
      return n.call(this, f, p, h, e);
    });
  const l = i[t](r, ...s);
  return a ? at(e)(l) : l;
}
function ys(e, t, n) {
  const s = /* @__PURE__ */ K(e);
  ye(s, "iterate", Lt);
  const i = s[t](...n);
  return (i === -1 || i === !1) && /* @__PURE__ */ ai(n[0]) ? (n[0] = /* @__PURE__ */ K(n[0]), s[t](...n)) : i;
}
function Xt(e, t, n = []) {
  tt(), ti();
  const s = (/* @__PURE__ */ K(e))[t].apply(e, n);
  return ni(), nt(), s;
}
const Na = /* @__PURE__ */ Xs("__proto__,__v_isRef,__isVue"), Jo = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(et)
);
function Ia(e) {
  et(e) || (e = String(e));
  const t = /* @__PURE__ */ K(this);
  return ye(t, "has", e), t.hasOwnProperty(e);
}
class Xo {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, s) {
    if (n === "__v_skip") return t.__v_skip;
    const i = this._isReadonly, o = this._isShallow;
    if (n === "__v_isReactive")
      return !i;
    if (n === "__v_isReadonly")
      return i;
    if (n === "__v_isShallow")
      return o;
    if (n === "__v_raw")
      return s === (i ? o ? Ua : tr : o ? er : Zo).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(s) ? t : void 0;
    const r = H(t);
    if (!i) {
      let l;
      if (r && (l = za[n]))
        return l;
      if (n === "hasOwnProperty")
        return Ia;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ be(t) ? t : s
    );
    if ((et(n) ? Jo.has(n) : Na(n)) || (i || ye(t, "get", n), o))
      return a;
    if (/* @__PURE__ */ be(a)) {
      const l = r && Zs(n) ? a : a.value;
      return i && G(l) ? /* @__PURE__ */ js(l) : l;
    }
    return G(a) ? i ? /* @__PURE__ */ js(a) : /* @__PURE__ */ _n(a) : a;
  }
}
class Qo extends Xo {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, s, i) {
    let o = t[n];
    const r = H(t) && Zs(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ Le(o);
      if (!/* @__PURE__ */ Me(s) && !/* @__PURE__ */ Le(s) && (o = /* @__PURE__ */ K(o), s = /* @__PURE__ */ K(s)), !r && /* @__PURE__ */ be(o) && !/* @__PURE__ */ be(s))
        return f || (o.value = s), !0;
    }
    const a = r ? Number(n) < t.length : W(t, n), l = Reflect.set(
      t,
      n,
      s,
      /* @__PURE__ */ be(t) ? t : i
    );
    return t === /* @__PURE__ */ K(i) && l && (a ? Xe(s, o) && lt(t, "set", n, s) : lt(t, "add", n, s)), l;
  }
  deleteProperty(t, n) {
    const s = W(t, n);
    t[n];
    const i = Reflect.deleteProperty(t, n);
    return i && s && lt(t, "delete", n, void 0), i;
  }
  has(t, n) {
    const s = Reflect.has(t, n);
    return (!et(n) || !Jo.has(n)) && ye(t, "has", n), s;
  }
  ownKeys(t) {
    return ye(
      t,
      "iterate",
      H(t) ? "length" : Tt
    ), Reflect.ownKeys(t);
  }
}
class ja extends Xo {
  constructor(t = !1) {
    super(!0, t);
  }
  set(t, n) {
    return !0;
  }
  deleteProperty(t, n) {
    return !0;
  }
}
const Oa = /* @__PURE__ */ new Qo(), Ra = /* @__PURE__ */ new ja(), Da = /* @__PURE__ */ new Qo(!0);
const Is = (e) => e, Cn = (e) => Reflect.getPrototypeOf(e);
function Pa(e, t, n) {
  return function(...s) {
    const i = this.__v_raw, o = /* @__PURE__ */ K(i), r = xt(o), a = e === "entries" || e === Symbol.iterator && r, l = e === "keys" && r, f = i[e](...s), p = n ? Is : t ? bt : ze;
    return !t && ye(
      o,
      "iterate",
      l ? Ns : Tt
    ), ge(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: h, done: g } = f.next();
          return g ? { value: h, done: g } : {
            value: a ? [p(h[0]), p(h[1])] : p(h),
            done: g
          };
        }
      }
    );
  };
}
function Tn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Fa(e, t) {
  const n = {
    get(i) {
      const o = this.__v_raw, r = /* @__PURE__ */ K(o), a = /* @__PURE__ */ K(i);
      e || (Xe(i, a) && ye(r, "get", i), ye(r, "get", a));
      const { has: l } = Cn(r), f = t ? Is : e ? bt : ze;
      if (l.call(r, i))
        return f(o.get(i));
      if (l.call(r, a))
        return f(o.get(a));
      o !== r && o.get(i);
    },
    get size() {
      const i = this.__v_raw;
      return !e && ye(/* @__PURE__ */ K(i), "iterate", Tt), i.size;
    },
    has(i) {
      const o = this.__v_raw, r = /* @__PURE__ */ K(o), a = /* @__PURE__ */ K(i);
      return e || (Xe(i, a) && ye(r, "has", i), ye(r, "has", a)), i === a ? o.has(i) : o.has(i) || o.has(a);
    },
    forEach(i, o) {
      const r = this, a = r.__v_raw, l = /* @__PURE__ */ K(a), f = t ? Is : e ? bt : ze;
      return !e && ye(l, "iterate", Tt), a.forEach((p, h) => i.call(o, f(p), f(h), r));
    }
  };
  return ge(
    n,
    e ? {
      add: Tn("add"),
      set: Tn("set"),
      delete: Tn("delete"),
      clear: Tn("clear")
    } : {
      add(i) {
        const o = /* @__PURE__ */ K(this), r = Cn(o), a = /* @__PURE__ */ K(i), l = !t && !/* @__PURE__ */ Me(i) && !/* @__PURE__ */ Le(i) ? a : i;
        return r.has.call(o, l) || Xe(i, l) && r.has.call(o, i) || Xe(a, l) && r.has.call(o, a) || (o.add(l), lt(o, "add", l, l)), this;
      },
      set(i, o) {
        !t && !/* @__PURE__ */ Me(o) && !/* @__PURE__ */ Le(o) && (o = /* @__PURE__ */ K(o));
        const r = /* @__PURE__ */ K(this), { has: a, get: l } = Cn(r);
        let f = a.call(r, i);
        f || (i = /* @__PURE__ */ K(i), f = a.call(r, i));
        const p = l.call(r, i);
        return r.set(i, o), f ? Xe(o, p) && lt(r, "set", i, o) : lt(r, "add", i, o), this;
      },
      delete(i) {
        const o = /* @__PURE__ */ K(this), { has: r, get: a } = Cn(o);
        let l = r.call(o, i);
        l || (i = /* @__PURE__ */ K(i), l = r.call(o, i)), a && a.call(o, i);
        const f = o.delete(i);
        return l && lt(o, "delete", i, void 0), f;
      },
      clear() {
        const i = /* @__PURE__ */ K(this), o = i.size !== 0, r = i.clear();
        return o && lt(
          i,
          "clear",
          void 0,
          void 0
        ), r;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((i) => {
    n[i] = Pa(i, e, t);
  }), n;
}
function oi(e, t) {
  const n = Fa(e, t);
  return (s, i, o) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? s : Reflect.get(
    W(n, i) && i in s ? n : s,
    i,
    o
  );
}
const Ha = {
  get: /* @__PURE__ */ oi(!1, !1)
}, La = {
  get: /* @__PURE__ */ oi(!1, !0)
}, Va = {
  get: /* @__PURE__ */ oi(!0, !1)
};
const Zo = /* @__PURE__ */ new WeakMap(), er = /* @__PURE__ */ new WeakMap(), tr = /* @__PURE__ */ new WeakMap(), Ua = /* @__PURE__ */ new WeakMap();
function qa(e) {
  switch (e) {
    case "Object":
    case "Array":
      return 1;
    case "Map":
    case "Set":
    case "WeakMap":
    case "WeakSet":
      return 2;
    default:
      return 0;
  }
}
// @__NO_SIDE_EFFECTS__
function _n(e) {
  return /* @__PURE__ */ Le(e) ? e : ri(
    e,
    !1,
    Oa,
    Ha,
    Zo
  );
}
// @__NO_SIDE_EFFECTS__
function Ba(e) {
  return ri(
    e,
    !1,
    Da,
    La,
    er
  );
}
// @__NO_SIDE_EFFECTS__
function js(e) {
  return ri(
    e,
    !0,
    Ra,
    Va,
    tr
  );
}
function ri(e, t, n, s, i) {
  if (!G(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = i.get(e);
  if (o)
    return o;
  const r = qa(ga(e));
  if (r === 0)
    return e;
  const a = new Proxy(
    e,
    r === 2 ? s : n
  );
  return i.set(e, a), a;
}
// @__NO_SIDE_EFFECTS__
function dt(e) {
  return /* @__PURE__ */ Le(e) ? /* @__PURE__ */ dt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Le(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Me(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function ai(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function K(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ K(t) : e;
}
function Ka(e) {
  return !W(e, "__v_skip") && Object.isExtensible(e) && Oo(e, "__v_skip", !0), e;
}
const ze = (e) => G(e) ? /* @__PURE__ */ _n(e) : e, bt = (e) => G(e) ? /* @__PURE__ */ js(e) : e;
// @__NO_SIDE_EFFECTS__
function be(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Re(e) {
  return Ya(e, !1);
}
function Ya(e, t) {
  return /* @__PURE__ */ be(e) ? e : new Wa(e, t);
}
class Wa {
  constructor(t, n) {
    this.dep = new ii(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ K(t), this._value = n ? t : ze(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, s = this.__v_isShallow || /* @__PURE__ */ Me(t) || /* @__PURE__ */ Le(t);
    t = s ? t : /* @__PURE__ */ K(t), Xe(t, n) && (this._rawValue = t, this._value = s ? t : ze(t), this.dep.trigger());
  }
}
function oe(e) {
  return /* @__PURE__ */ be(e) ? e.value : e;
}
const Ga = {
  get: (e, t, n) => t === "__v_raw" ? e : oe(Reflect.get(e, t, n)),
  set: (e, t, n, s) => {
    const i = e[t];
    return /* @__PURE__ */ be(i) && !/* @__PURE__ */ be(n) ? (i.value = n, !0) : Reflect.set(e, t, n, s);
  }
};
function nr(e) {
  return /* @__PURE__ */ dt(e) ? e : new Proxy(e, Ga);
}
class Ja {
  constructor(t, n, s) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new ii(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = hn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = s;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    ne !== this)
      return Uo(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Ko(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Xa(e, t, n = !1) {
  let s, i;
  return U(e) ? s = e : (s = e.get, i = e.set), new Ja(s, i, n);
}
const Mn = {}, Vn = /* @__PURE__ */ new WeakMap();
let At;
function Qa(e, t = !1, n = At) {
  if (n) {
    let s = Vn.get(n);
    s || Vn.set(n, s = []), s.push(e);
  }
}
function Za(e, t, n = Z) {
  const { immediate: s, deep: i, once: o, scheduler: r, augmentJob: a, call: l, onStop: f } = n, p = (N) => i ? N : /* @__PURE__ */ Me(N) || i === !1 || i === 0 ? Ye(N, 1) : Ye(N);
  let h, g, $, S, k = !1, z = !1;
  if (/* @__PURE__ */ be(e) ? (g = () => e.value, k = /* @__PURE__ */ Me(e)) : /* @__PURE__ */ dt(e) ? (g = () => p(e), k = !0) : H(e) ? (z = !0, k = e.some((N) => /* @__PURE__ */ dt(N) || /* @__PURE__ */ Me(N)), g = () => e.map((N) => {
    if (/* @__PURE__ */ be(N))
      return N.value;
    if (/* @__PURE__ */ dt(N))
      return p(N);
    if (U(N))
      return l ? l(N, 2) : N();
  })) : U(e) ? t ? g = l ? () => l(e, 2) : e : g = () => {
    if ($) {
      tt();
      try {
        $();
      } finally {
        nt();
      }
    }
    const N = At;
    At = h;
    try {
      return l ? l(e, 3, [S]) : e(S);
    } finally {
      At = N;
    }
  } : g = Qe, t && i) {
    const N = g, F = i === !0 ? 1 / 0 : i;
    g = () => Ye(N(), z ? F + 1 : F);
  }
  const D = Ho(), O = () => {
    h.stop(), D && D.active && Qs(D.effects, h);
  };
  let L = !1;
  if (o && t) {
    const N = t;
    t = (...F) => {
      L = !0;
      try {
        return N(...F);
      } finally {
        O();
      }
    };
  }
  let q = z ? new Array(e.length).fill(Mn) : Mn;
  const se = (N) => {
    if (!(L || !(h.flags & 1) || !h.dirty && !N))
      if (t) {
        const F = h.run();
        if (N || i || k || (z ? F.some((P, ve) => Xe(P, q[ve])) : Xe(F, q))) {
          const P = At;
          tt();
          try {
            $ && $(), At = h;
            const ve = [
              F,
              // pass undefined as the old value when it's changed for the first time
              q === Mn ? void 0 : z && q[0] === Mn ? [] : q,
              S
            ];
            q = F, l ? l(t, 3, ve) : (
              // @ts-expect-error
              t(...ve)
            );
          } finally {
            At = P, nt();
          }
        }
      } else
        h.run();
  };
  return a && a(se), h = new Lo(g), h.scheduler = r ? () => r(se, !1) : se, S = (N) => Qa(N, !1, h), $ = h.onStop = () => {
    const N = Vn.get(h);
    if (N) {
      if (l)
        l(N, 4);
      else
        for (const F of N) F();
      Vn.delete(h);
    }
  }, f && (h.onStop = () => {
    $(), f();
  }), t ? s ? se(!0) : q = h.run() : r ? r(se.bind(null, !0), !0) : h.run(), O.pause = h.pause.bind(h), O.resume = h.resume.bind(h), O.stop = O, O;
}
function Ye(e, t = 1 / 0, n) {
  if (t <= 0 || !G(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ be(e))
    Ye(e.value, t, n);
  else if (H(e))
    if (/* @__PURE__ */ dt(e) && !/* @__PURE__ */ Le(e) && !/* @__PURE__ */ Me(e)) {
      const s = /* @__PURE__ */ K(e);
      ye(s, "iterate", Lt);
      for (let i = 0; i < s.length; i++) {
        const o = s[i];
        Ye(/* @__PURE__ */ be(o) ? o : ze(o), t, n);
      }
    } else
      for (let s = 0; s < e.length; s++)
        Ye(e[s], t, n);
  else if (Ln(e) || xt(e))
    e.forEach((s) => {
      Ye(s, t, n);
    });
  else if (jo(e)) {
    for (const i in e)
      Ye(e[i], t, n);
    const s = /* @__PURE__ */ K(e);
    for (const i of Object.getOwnPropertySymbols(s))
      Object.prototype.propertyIsEnumerable.call(s, i) && Ye(e[i], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function kn(e, t, n, s) {
  try {
    return s ? e(...s) : e();
  } catch (i) {
    as(i, t, n);
  }
}
function Ve(e, t, n, s) {
  if (U(e)) {
    const i = kn(e, t, n, s);
    return i && No(i) && i.catch((o) => {
      as(o, t, n, void 0, !0);
    }), i;
  }
  if (H(e)) {
    const i = [];
    for (let o = 0; o < e.length; o++)
      i.push(Ve(e[o], t, n, s));
    return i;
  }
}
function as(e, t, n, s = !0, i = !1) {
  const o = t ? t.vnode : null, { errorHandler: r, throwUnhandledErrorInProduction: a } = t && t.appContext.config || Z;
  if (t) {
    let l = t.parent;
    const f = t.proxy, p = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const h = l.ec;
      if (h && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!i || l.scope.active)) {
        for (let g = 0; g < h.length; g++)
          if (h[g](e, f, p) === !1)
            return;
      }
      l = l.parent;
    }
    if (r) {
      tt(), kn(r, null, 10, [
        e,
        f,
        p
      ]), nt();
      return;
    }
  }
  el(e, n, o, s, a);
}
function el(e, t, n, s = !0, i = !1) {
  if (i)
    throw e;
  console.error(e);
}
const Se = [];
let Fe = -1;
const We = [];
let ht = null, Rt = 0;
const sr = /* @__PURE__ */ Promise.resolve();
let Un = null;
function Rn(e) {
  const t = Un || sr;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function tl(e) {
  let t = Fe + 1, n = Se.length;
  for (; t < n; ) {
    const s = t + n >>> 1, i = Se[s], o = gn(i);
    o < e || o === e && i.flags & 2 ? t = s + 1 : n = s;
  }
  return t;
}
function li(e) {
  if (!(e.flags & 1)) {
    const t = gn(e), n = Se[Se.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= gn(n) ? Se.push(e) : Se.splice(tl(t), 0, e), e.flags |= 1, ir();
  }
}
function ir() {
  Un || (Un = sr.then(ar));
}
function nl(e) {
  if (!H(e))
    ht && e.id === -1 ? ht.splice(Rt + 1, 0, e) : e.flags & 1 || (We.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      We.push(e[t]);
  ir();
}
function or(e, t, n, s = Fe + 1) {
  for (; s < Se.length; s++) {
    const i = Se[s];
    if (i && i.flags & 2) {
      if (e && i.id !== e.uid || t !== void 0 && !(i.id >= t))
        continue;
      Se.splice(s, 1), s = e ? s - 1 : Fe, i.flags & 4 && (i.flags &= -2), i(), i.flags & 4 || (i.flags &= -2);
    }
  }
}
function rr(e, t, n = 0) {
  if (We.length) {
    let s = We, i = 0;
    if (t) {
      s = [];
      for (let r = 0; r < We.length; r++) {
        const a = We[r];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? We[i++] = a : s.push(a);
      }
    }
    const o = [...new Set(s)].sort((r, a) => gn(r) - gn(a));
    if (We.length = i, ht) {
      for (let r = 0; r < o.length; r++)
        ht.push(o[r]);
      return;
    }
    for (ht = o, Rt = 0; Rt < ht.length; Rt++) {
      const r = ht[Rt];
      r.flags & 4 && (r.flags &= -2), r.flags & 8 || r(), r.flags &= -2;
    }
    ht = null, Rt = 0;
  }
}
let bs = !1;
function sl(e, t) {
  if (bs) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(We);
  e(), bs = !0;
  try {
    or(void 0, t), rr(void 0, n, t);
  } finally {
    bs = !1;
  }
}
const gn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function ar(e) {
  try {
    for (Fe = 0; Fe < Se.length; Fe++) {
      const t = Se[Fe];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), kn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Fe < Se.length; Fe++) {
      const t = Se[Fe];
      t && (t.flags &= -2);
    }
    Fe = -1, Se.length = 0, rr(), Un = null, (Se.length || We.length) && ar();
  }
}
let Ce = null, lr = null;
function qn(e) {
  const t = Ce;
  return Ce = e, lr = e && e.type.__scopeId || null, t;
}
function il(e, t = Ce, n) {
  if (!t || e._n)
    return e;
  const s = (...i) => {
    s._d && Yn(-1);
    const o = qn(t), r = Mt.length;
    let a;
    try {
      a = e(...i);
    } finally {
      for (let l = Mt.length; l > r; l--) Ir();
      qn(o), s._d && Yn(1);
    }
    return a;
  };
  return s._n = !0, s._c = !0, s._d = !0, s;
}
function ol(e, t) {
  if (Ce === null)
    return e;
  const n = ps(Ce), s = e.dirs || (e.dirs = []);
  for (let i = 0; i < t.length; i++) {
    const o = t[i];
    let r = o[0];
    const a = o[1], l = o[2], f = o[3] === void 0 ? Z : o[3];
    r && (U(r) && (r = {
      mounted: r,
      updated: r
    }), r.deep && Ye(a), s.push({
      dir: r,
      instance: n,
      value: a,
      oldValue: void 0,
      arg: l,
      modifiers: f
    }));
  }
  return e;
}
function kt(e, t, n, s) {
  let i = e;
  if (s === "beforeMount")
    e._mount = e;
  else if (s === "beforeUpdate") {
    const a = t && t._mount;
    a && (a._latest = e, e._mount = a);
  } else if (s === "mounted") {
    const a = e._latest;
    e._mount = e._latest = void 0, a && (i = a, a._mount = void 0);
  }
  const o = i.dirs, r = t && t.dirs;
  for (let a = 0; a < o.length; a++) {
    let l = o[a];
    r ? l.oldValue = r[a].value : s === "mounted" && l.oldValue !== void 0 && (l = ge({}, l, { oldValue: void 0 }));
    let f = l.dir[s];
    f && (tt(), Ve(f, n, 8, [
      e.el,
      l,
      i,
      t
    ]), nt());
  }
}
function rl(e, t) {
  if (we) {
    let n = we.provides;
    const s = we.parent && we.parent.provides;
    s === n && (n = we.provides = Object.create(s)), n[e] = t;
  }
}
function Dn(e, t, n = !1) {
  const s = ic();
  if (s || Ft) {
    let i = Ft ? Ft._context.provides : s ? s.parent == null || s.ce ? s.vnode.appContext && s.vnode.appContext.provides : s.parent.provides : void 0;
    if (i && e in i)
      return i[e];
    if (arguments.length > 1)
      return n && U(t) ? t.call(s && s.proxy) : t;
  }
}
const al = /* @__PURE__ */ Symbol.for("v-scx"), ll = () => Dn(al);
function Ze(e, t, n) {
  return cr(e, t, n);
}
function cr(e, t, n = Z) {
  const { immediate: s, deep: i, flush: o, once: r } = n, a = ge({}, n), l = t && s || !t && o !== "post";
  let f;
  if (vn) {
    if (o === "sync") {
      const S = ll();
      f = S.__watcherHandles || (S.__watcherHandles = []);
    } else if (!l) {
      const S = () => {
      };
      return S.stop = Qe, S.resume = Qe, S.pause = Qe, S;
    }
  }
  let p = we, h;
  if (p && Ho() !== p.scope)
    if (p.scope.active) {
      const S = p.scope.run(() => new Fo());
      S.run(
        () => Ea(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              p = null, h && (h.i = null);
            })
          )
        )
      ), a.onStop = () => S.stop();
    } else
      p = null;
  a.call = (S, k, z) => Ve(S, p, k, z);
  let g = !1;
  o === "post" ? a.scheduler = (S) => {
    S.i = p, $e(S, p && p.suspense);
  } : o !== "sync" && (g = !0, a.scheduler = (S, k) => {
    k ? S() : li(S);
  }), a.augmentJob = (S) => {
    h = S, t && (S.flags |= 4), g && (S.flags |= 2, p && (S.id = p.uid, S.i = p));
  };
  const $ = Za(e, t, a);
  return vn && (f ? f.push($) : l && $()), $;
}
function cl(e, t, n) {
  const s = this.proxy, i = ce(e) ? e.includes(".") ? fr(s, e) : () => s[e] : e.bind(s, s);
  let o;
  U(t) ? o = t : (o = t.handler, n = t);
  const r = $n(this), a = cr(i, o.bind(s), n);
  return r(), a;
}
function fr(e, t) {
  const n = t.split(".");
  return () => {
    let s = e;
    for (let i = 0; i < n.length && s; i++)
      s = s[n[i]];
    return s;
  };
}
const fl = /* @__PURE__ */ Symbol("_vte"), ls = (e) => e.__isTeleport, vs = /* @__PURE__ */ Symbol("_leaveCb");
function pl(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Ue) {
        t = n;
        break;
      }
  }
  return t;
}
function pr(e) {
  if (!ci(e))
    return ls(e.type) && e.children ? pl(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && U(n.default))
      return n.default();
  }
}
function on(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    on(
      ls(n.type) && pr(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const s = n.isHydrating ? n.pendingBranch : n.activeBranch;
      s && on(s, t.clone(s));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === ee && H(e.children)) {
    const n = vr(e.children, !1);
    n && on(n, t);
  }
}
function Os(e) {
  if (e.component)
    return Os(e.component.subTree);
  if (e.type === ee) {
    const t = H(e.children) && vr(e.children, !1);
    return t ? Os(t) : void 0;
  }
  if (e.type !== Ue)
    return e;
}
// @__NO_SIDE_EFFECTS__
function ae(e, t) {
  return U(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ge({ name: e.name }, t, { setup: e })
  ) : e;
}
function dr(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function ji(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Bn = /* @__PURE__ */ new WeakMap();
function rn(e, t, n, s, i = !1) {
  if (H(e)) {
    e.forEach(
      (k, z) => rn(
        k,
        t && (H(t) ? t[z] : t),
        n,
        s,
        i
      )
    );
    return;
  }
  if (an(s) && !i) {
    s.shapeFlag & 512 && s.type.__asyncResolved && s.component.subTree.component && rn(e, t, n, s.component.subTree);
    return;
  }
  const o = s.shapeFlag & 4 ? ps(s.component) : s.el, r = i ? null : o, { i: a, r: l } = e, f = t && t.r, p = a.refs === Z ? a.refs = {} : a.refs, h = a.setupState, g = /* @__PURE__ */ K(h), $ = h === Z ? zo : (k) => ji(p, k) ? !1 : W(g, k), S = (k, z) => !(z && ji(p, z));
  if (f != null && f !== l) {
    if (Oi(t), ce(f))
      p[f] = null, $(f) && (h[f] = null);
    else if (/* @__PURE__ */ be(f)) {
      const k = t;
      S(f, k.k) && (f.value = null), k.k && (p[k.k] = null);
    }
  }
  if (U(l))
    kn(l, a, 12, [r, p]);
  else {
    const k = ce(l), z = /* @__PURE__ */ be(l);
    if (k || z) {
      const D = () => {
        if (e.f) {
          const O = k ? $(l) ? h[l] : p[l] : S() || !e.k ? l.value : p[e.k];
          if (i)
            H(O) && Qs(O, o);
          else if (H(O))
            O.includes(o) || O.push(o);
          else if (k)
            p[l] = [o], $(l) && (h[l] = p[l]);
          else {
            const L = [o];
            S(l, e.k) && (l.value = L), e.k && (p[e.k] = L);
          }
        } else k ? (p[l] = r, $(l) && (h[l] = r)) : z && (S(l, e.k) && (l.value = r), e.k && (p[e.k] = r));
      };
      if (r) {
        const O = () => {
          D(), Bn.delete(e);
        };
        O.id = -1, Bn.set(e, O), $e(O, n);
      } else
        Oi(e), D();
    }
  }
}
function Oi(e) {
  const t = Bn.get(e);
  t && (t.flags |= 8, Bn.delete(e));
}
is().requestIdleCallback;
is().cancelIdleCallback;
const an = (e) => !!e.type.__asyncLoader, ci = (e) => e.type.__isKeepAlive;
function dl(e, t) {
  hr(e, "a", t);
}
function ur(e, t) {
  hr(e, "da", t);
}
function hr(e, t, n = we) {
  const s = e.__wdc || (e.__wdc = () => {
    let i = n;
    for (; i; ) {
      if (i.isDeactivated)
        return;
      i = i.parent;
    }
    return e();
  });
  if (mn(t, s, n), n) {
    let i = n.parent;
    for (; i && i.parent; )
      ci(i.parent.vnode) && ul(s, t, n, i), i = i.parent;
  }
}
function ul(e, t, n, s) {
  const i = mn(
    t,
    e,
    s,
    !0
    /* prepend */
  ), o = mn(
    "um",
    () => Qs(s[t], i),
    n
  );
  o.flags = 16;
}
function mn(e, t, n = we, s = !1) {
  if (n) {
    const i = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...r) => {
      tt();
      const a = $n(n), l = Ve(t, n, e, r);
      return a(), nt(), l;
    });
    return s ? i.unshift(o) : i.push(o), o;
  }
}
const ut = (e) => (t, n = we) => {
  (!vn || e === "sp") && mn(e, (...s) => t(...s), n);
}, hl = ut("bm"), fi = ut("m"), gl = ut(
  "bu"
), ml = ut("u"), pi = ut(
  "bum"
), xl = ut("um"), yl = ut(
  "sp"
), bl = ut("rtg"), vl = ut("rtc");
function wl(e, t = we) {
  mn("ec", e, t);
}
const _l = "components", gr = /* @__PURE__ */ Symbol.for("v-ndc");
function kl(e) {
  return ce(e) ? $l(_l, e, !1) || e : e || gr;
}
function $l(e, t, n = !0, s = !1) {
  const i = Ce || we;
  if (i) {
    const o = i.type;
    {
      const a = cc(
        o,
        !1
      );
      if (a && (a === t || a === Ae(t) || a === ss(Ae(t))))
        return o;
    }
    const r = (
      // local registration
      // check instance[type] first which is resolved for options API
      Ri(i[e] || o[e], t) || // global registration
      Ri(i.appContext[e], t)
    );
    return !r && s ? o : r;
  }
}
function Ri(e, t) {
  return e && (e[t] || e[Ae(t)] || e[ss(Ae(t))]);
}
function Ne(e, t, n, s) {
  let i;
  const o = n, r = H(e);
  if (r || ce(e)) {
    const a = r && /* @__PURE__ */ dt(e);
    let l = !1, f = !1;
    a && (l = !/* @__PURE__ */ Me(e), f = /* @__PURE__ */ Le(e), e = rs(e)), i = new Array(e.length);
    for (let p = 0, h = e.length; p < h; p++)
      i[p] = t(
        l ? f ? bt(ze(e[p])) : ze(e[p]) : e[p],
        p,
        void 0,
        o
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      i = [];
    else {
      i = new Array(e);
      for (let a = 0; a < e; a++)
        i[a] = t(a + 1, a, void 0, o);
    }
  else if (G(e))
    if (e[Symbol.iterator])
      i = Array.from(
        e,
        (a, l) => t(a, l, void 0, o)
      );
    else {
      const a = Object.keys(e);
      i = new Array(a.length);
      for (let l = 0, f = a.length; l < f; l++) {
        const p = a[l];
        i[l] = t(e[p], p, l, o);
      }
    }
  else
    i = [];
  return i;
}
const Rs = (e) => e ? Dr(e) ? ps(e) : Rs(e.parent) : null, ln = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ ge(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => Rs(e.parent),
    $root: (e) => Rs(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => xr(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      li(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Rn.bind(e.proxy)),
    $watch: (e) => cl.bind(e)
  })
), ws = (e, t) => e !== Z && !e.__isScriptSetup && W(e, t), Sl = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: s, data: i, props: o, accessCache: r, type: a, appContext: l } = e;
    if (t[0] !== "$") {
      const g = r[t];
      if (g !== void 0)
        switch (g) {
          case 1:
            return s[t];
          case 2:
            return i[t];
          case 4:
            return n[t];
          case 3:
            return o[t];
        }
      else {
        if (ws(s, t))
          return r[t] = 1, s[t];
        if (i !== Z && W(i, t))
          return r[t] = 2, i[t];
        if (W(o, t))
          return r[t] = 3, o[t];
        if (n !== Z && W(n, t))
          return r[t] = 4, n[t];
        Ds && (r[t] = 0);
      }
    }
    const f = ln[t];
    let p, h;
    if (f)
      return t === "$attrs" && ye(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (p = a.__cssModules) && (p = p[t])
    )
      return p;
    if (n !== Z && W(n, t))
      return r[t] = 4, n[t];
    if (
      // global properties
      h = l.config.globalProperties, W(h, t)
    )
      return h[t];
  },
  set({ _: e }, t, n) {
    const { data: s, setupState: i, ctx: o } = e;
    return ws(i, t) ? (i[t] = n, !0) : s !== Z && W(s, t) ? (s[t] = n, !0) : W(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: s, appContext: i, props: o, type: r }
  }, a) {
    let l;
    return !!(n[a] || e !== Z && a[0] !== "$" && W(e, a) || ws(t, a) || W(o, a) || W(s, a) || W(ln, a) || W(i.config.globalProperties, a) || (l = r.__cssModules) && l[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : W(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Di(e) {
  return H(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let Ds = !0;
function Al(e) {
  const t = xr(e), n = e.proxy, s = e.ctx;
  Ds = !1, t.beforeCreate && Pi(t.beforeCreate, e, "bc");
  const {
    // state
    data: i,
    computed: o,
    methods: r,
    watch: a,
    provide: l,
    inject: f,
    // lifecycle
    created: p,
    beforeMount: h,
    mounted: g,
    beforeUpdate: $,
    updated: S,
    activated: k,
    deactivated: z,
    beforeDestroy: D,
    beforeUnmount: O,
    destroyed: L,
    unmounted: q,
    render: se,
    renderTracked: N,
    renderTriggered: F,
    errorCaptured: P,
    serverPrefetch: ve,
    // public API
    expose: pe,
    inheritAttrs: ie,
    // assets
    components: Ie,
    directives: Sn,
    filters: us
  } = t;
  if (f && El(f, s, null), r)
    for (const le in r) {
      const te = r[le];
      U(te) && (s[le] = te.bind(n));
    }
  if (i) {
    const le = i.call(n, n);
    G(le) && (e.data = /* @__PURE__ */ _n(le));
  }
  if (Ds = !0, o)
    for (const le in o) {
      const te = o[le], wt = U(te) ? te.bind(n, n) : U(te.get) ? te.get.bind(n, n) : Qe, An = !U(te) && U(te.set) ? te.set.bind(n) : Qe, _t = B({
        get: wt,
        set: An
      });
      Object.defineProperty(s, le, {
        enumerable: !0,
        configurable: !0,
        get: () => _t.value,
        set: (De) => _t.value = De
      });
    }
  if (a)
    for (const le in a)
      mr(a[le], s, n, le);
  if (l) {
    const le = U(l) ? l.call(n) : l;
    Reflect.ownKeys(le).forEach((te) => {
      rl(te, le[te]);
    });
  }
  p && Pi(p, e, "c");
  function _e(le, te) {
    H(te) ? te.forEach((wt) => le(wt.bind(n))) : te && le(te.bind(n));
  }
  if (_e(hl, h), _e(fi, g), _e(gl, $), _e(ml, S), _e(dl, k), _e(ur, z), _e(wl, P), _e(vl, N), _e(bl, F), _e(pi, O), _e(xl, q), _e(yl, ve), H(pe))
    if (pe.length) {
      const le = e.exposed || (e.exposed = {});
      pe.forEach((te) => {
        Object.defineProperty(le, te, {
          get: () => n[te],
          set: (wt) => n[te] = wt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  se && e.render === Qe && (e.render = se), ie != null && (e.inheritAttrs = ie), Ie && (e.components = Ie), Sn && (e.directives = Sn), ve && dr(e);
}
function El(e, t, n = Qe) {
  H(e) && (e = Ps(e));
  for (const s in e) {
    const i = e[s];
    let o;
    G(i) ? "default" in i ? o = Dn(
      i.from || s,
      i.default,
      !0
    ) : o = Dn(i.from || s) : o = Dn(i), /* @__PURE__ */ be(o) ? Object.defineProperty(t, s, {
      enumerable: !0,
      configurable: !0,
      get: () => o.value,
      set: (r) => o.value = r
    }) : t[s] = o;
  }
}
function Pi(e, t, n) {
  Ve(
    H(e) ? e.map((s) => s.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function mr(e, t, n, s) {
  let i = s.includes(".") ? fr(n, s) : () => n[s];
  if (ce(e)) {
    const o = t[e];
    U(o) && Ze(i, o);
  } else if (U(e))
    Ze(i, e.bind(n));
  else if (G(e))
    if (H(e))
      e.forEach((o) => mr(o, t, n, s));
    else {
      const o = U(e.handler) ? e.handler.bind(n) : t[e.handler];
      U(o) && Ze(i, o, e);
    }
}
function xr(e) {
  const t = e.type, { mixins: n, extends: s } = t, {
    mixins: i,
    optionsCache: o,
    config: { optionMergeStrategies: r }
  } = e.appContext, a = o.get(t);
  let l;
  return a ? l = a : !i.length && !n && !s ? l = t : (l = {}, i.length && i.forEach(
    (f) => Kn(l, f, r, !0)
  ), Kn(l, t, r)), G(t) && o.set(t, l), l;
}
function Kn(e, t, n, s = !1) {
  const { mixins: i, extends: o } = t;
  o && Kn(e, o, n, !0), i && i.forEach(
    (r) => Kn(e, r, n, !0)
  );
  for (const r in t)
    if (!(s && r === "expose")) {
      const a = Cl[r] || n && n[r];
      e[r] = a ? a(e[r], t[r]) : t[r];
    }
  return e;
}
const Cl = {
  data: Fi,
  props: Hi,
  emits: Hi,
  // objects
  methods: Zt,
  computed: Zt,
  // lifecycle
  beforeCreate: ke,
  created: ke,
  beforeMount: ke,
  mounted: ke,
  beforeUpdate: ke,
  updated: ke,
  beforeDestroy: ke,
  beforeUnmount: ke,
  destroyed: ke,
  unmounted: ke,
  activated: ke,
  deactivated: ke,
  errorCaptured: ke,
  serverPrefetch: ke,
  // assets
  components: Zt,
  directives: Zt,
  // watch
  watch: Ml,
  // provide / inject
  provide: Fi,
  inject: Tl
};
function Fi(e, t) {
  return t ? e ? function() {
    return ge(
      U(e) ? e.call(this, this) : e,
      U(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Tl(e, t) {
  return Zt(Ps(e), Ps(t));
}
function Ps(e) {
  if (H(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function ke(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Zt(e, t) {
  return e ? ge(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Hi(e, t) {
  return e ? H(e) && H(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : ge(
    /* @__PURE__ */ Object.create(null),
    Di(e),
    Di(t ?? {})
  ) : t;
}
function Ml(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = ge(/* @__PURE__ */ Object.create(null), e);
  for (const s in t)
    n[s] = ke(e[s], t[s]);
  return n;
}
function yr() {
  return {
    app: null,
    config: {
      isNativeTag: zo,
      performance: !1,
      globalProperties: {},
      optionMergeStrategies: {},
      errorHandler: void 0,
      warnHandler: void 0,
      compilerOptions: {}
    },
    mixins: [],
    components: {},
    directives: {},
    provides: /* @__PURE__ */ Object.create(null),
    optionsCache: /* @__PURE__ */ new WeakMap(),
    propsCache: /* @__PURE__ */ new WeakMap(),
    emitsCache: /* @__PURE__ */ new WeakMap()
  };
}
let zl = 0;
function Nl(e, t) {
  return function(s, i = null) {
    U(s) || (s = ge({}, s)), i != null && !G(i) && (i = null);
    const o = yr(), r = /* @__PURE__ */ new WeakSet(), a = [];
    let l = !1;
    const f = o.app = {
      _uid: zl++,
      _component: s,
      _props: i,
      _container: null,
      _context: o,
      _instance: null,
      version: dc,
      get config() {
        return o.config;
      },
      set config(p) {
      },
      use(p, ...h) {
        return r.has(p) || (p && U(p.install) ? (r.add(p), p.install(f, ...h)) : U(p) && (r.add(p), p(f, ...h))), f;
      },
      mixin(p) {
        return o.mixins.includes(p) || o.mixins.push(p), f;
      },
      component(p, h) {
        return h ? (o.components[p] = h, f) : o.components[p];
      },
      directive(p, h) {
        return h ? (o.directives[p] = h, f) : o.directives[p];
      },
      mount(p, h, g) {
        if (!l) {
          const $ = f._ceVNode || he(s, i);
          return $.appContext = o, g === !0 ? g = "svg" : g === !1 && (g = void 0), e($, p, g), l = !0, f._container = p, p.__vue_app__ = f, ps($.component);
        }
      },
      onUnmount(p) {
        a.push(p);
      },
      unmount() {
        l && (Ve(
          a,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(p, h) {
        return o.provides[p] = h, f;
      },
      runWithContext(p) {
        const h = Ft;
        Ft = f;
        try {
          return p();
        } finally {
          Ft = h;
        }
      }
    };
    return f;
  };
}
let Ft = null;
const Il = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Ae(t)}Modifiers`] || e[`${It(t)}Modifiers`];
function jl(e, t, ...n) {
  if (e.isUnmounted) return;
  const s = e.vnode.props || Z;
  let i = n;
  const o = t.startsWith("update:"), r = o && Il(s, t.slice(7));
  r && (r.trim && (i = n.map((p) => ce(p) ? p.trim() : p)), r.number && (i = i.map(ei)));
  let a, l = s[a = hs(t)] || // also try camelCase event handler (#2249)
  s[a = hs(Ae(t))];
  !l && o && (l = s[a = hs(It(t))]), l && Ve(
    l,
    e,
    6,
    i
  );
  const f = s[a + "Once"];
  if (f) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[a])
      return;
    e.emitted[a] = !0, Ve(
      f,
      e,
      6,
      i
    );
  }
}
const Ol = /* @__PURE__ */ new WeakMap();
function br(e, t, n = !1) {
  const s = n ? Ol : t.emitsCache, i = s.get(e);
  if (i !== void 0)
    return i;
  const o = e.emits;
  let r = {}, a = !1;
  if (!U(e)) {
    const l = (f) => {
      const p = br(f, t, !0);
      p && (a = !0, ge(r, p));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !o && !a ? (G(e) && s.set(e, null), null) : (H(o) ? o.forEach((l) => r[l] = null) : ge(r, o), G(e) && s.set(e, r), r);
}
function cs(e, t) {
  return !e || !es(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), W(e, t[0].toLowerCase() + t.slice(1)) || W(e, It(t)) || W(e, t));
}
function Li(e) {
  const {
    type: t,
    vnode: n,
    proxy: s,
    withProxy: i,
    propsOptions: [o],
    slots: r,
    attrs: a,
    emit: l,
    render: f,
    renderCache: p,
    props: h,
    data: g,
    setupState: $,
    ctx: S,
    inheritAttrs: k
  } = e, z = qn(e);
  let D, O;
  try {
    if (n.shapeFlag & 4) {
      const q = i || s, se = q;
      D = Ge(
        f.call(
          se,
          q,
          p,
          h,
          $,
          g,
          S
        )
      ), O = a;
    } else {
      const q = t;
      D = Ge(
        q.length > 1 ? q(
          h,
          { attrs: a, slots: r, emit: l }
        ) : q(
          h,
          null
        )
      ), O = t.props ? a : Rl(a);
    }
  } catch (q) {
    Mt.length = 0, as(q, e, 1), D = he(Ue);
  }
  let L = D;
  if (O && k !== !1) {
    const q = Object.keys(O), { shapeFlag: se } = L;
    q.length && se & 7 && (o && q.some(ts) && (O = Dl(
      O,
      o
    )), L = Vt(L, O, !1, !0));
  }
  if (n.dirs && (L = Vt(L, null, !1, !0), L.dirs = L.dirs ? L.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const q = ls(L.type) && pr(L) || L;
    on(q, n.transition);
  }
  return D = L, qn(z), D;
}
function vr(e, t = !0) {
  let n;
  for (let s = 0; s < e.length; s++) {
    const i = e[s];
    if (yn(i)) {
      if (i.type !== Ue || i.children === "v-if") {
        if (n)
          return;
        n = i;
      }
    } else
      return;
  }
  return n;
}
const Rl = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || es(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, Dl = (e, t) => {
  const n = {};
  for (const s in e)
    (!ts(s) || !(s.slice(9) in t)) && (n[s] = e[s]);
  return n;
};
function Pl(e, t, n) {
  const { props: s, children: i, component: o } = e, { props: r, children: a, patchFlag: l } = t, f = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return s ? Vi(s, r, f) : !!r;
    if (l & 8) {
      const p = t.dynamicProps;
      for (let h = 0; h < p.length; h++) {
        const g = p[h];
        if (wr(r, s, g) && !cs(f, g))
          return !0;
      }
    }
  } else
    return (i || a) && (!a || !a.$stable) ? !0 : s === r ? !1 : s ? r ? Vi(s, r, f) : !0 : !!r;
  return !1;
}
function Vi(e, t, n) {
  const s = Object.keys(t);
  if (s.length !== Object.keys(e).length)
    return !0;
  for (let i = 0; i < s.length; i++) {
    const o = s[i];
    if (!W(e, o) || wr(t, e, o) && !cs(n, o))
      return !0;
  }
  return !1;
}
function wr(e, t, n) {
  const s = e[n], i = t[n];
  return n === "style" && G(s) && G(i) ? !os(s, i) : s !== i;
}
function Fl({ vnode: e, parent: t, suspense: n }, s) {
  for (; t; ) {
    const i = t.subTree;
    if (i.suspense && i.suspense.activeBranch === e && (i.suspense.vnode.el = i.el = s, e = i), i === e)
      (e = t.vnode).el = s, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = s);
}
const _r = {}, kr = () => Object.create(_r), $r = (e) => Object.getPrototypeOf(e) === _r;
function Hl(e, t, n, s = !1) {
  const i = {}, o = kr();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Sr(e, t, i, o);
  for (const r in e.propsOptions[0])
    r in i || (i[r] = void 0);
  n ? e.props = s ? i : /* @__PURE__ */ Ba(i) : e.type.props ? e.props = i : e.props = o, e.attrs = o;
}
function Ll(e, t, n, s) {
  const {
    props: i,
    attrs: o,
    vnode: { patchFlag: r }
  } = e, a = /* @__PURE__ */ K(i), [l] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (s || r > 0) && !(r & 16)
  ) {
    if (r & 8) {
      const p = e.vnode.dynamicProps;
      for (let h = 0; h < p.length; h++) {
        let g = p[h];
        if (cs(e.emitsOptions, g))
          continue;
        const $ = t[g];
        if (l)
          if (W(o, g))
            $ !== o[g] && (o[g] = $, f = !0);
          else {
            const S = Ae(g);
            i[S] = Fs(
              l,
              a,
              S,
              $,
              e,
              !1
            );
          }
        else
          $ !== o[g] && (o[g] = $, f = !0);
      }
    }
  } else {
    Sr(e, t, i, o) && (f = !0);
    let p;
    for (const h in a)
      (!t || // for camelCase
      !W(t, h) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((p = It(h)) === h || !W(t, p))) && (l ? n && // for camelCase
      (n[h] !== void 0 || // for kebab-case
      n[p] !== void 0) && (i[h] = Fs(
        l,
        a,
        h,
        void 0,
        e,
        !0
      )) : delete i[h]);
    if (o !== a)
      for (const h in o)
        (!t || !W(t, h)) && (delete o[h], f = !0);
  }
  f && lt(e.attrs, "set", "");
}
function Sr(e, t, n, s) {
  const [i, o] = e.propsOptions;
  let r = !1, a;
  if (t)
    for (let l in t) {
      if (tn(l))
        continue;
      const f = t[l];
      let p;
      i && W(i, p = Ae(l)) ? !o || !o.includes(p) ? n[p] = f : (a || (a = {}))[p] = f : cs(e.emitsOptions, l) || (!(l in s) || f !== s[l]) && (s[l] = f, r = !0);
    }
  if (o) {
    const l = /* @__PURE__ */ K(n), f = a || Z;
    for (let p = 0; p < o.length; p++) {
      const h = o[p];
      n[h] = Fs(
        i,
        l,
        h,
        f[h],
        e,
        !W(f, h)
      );
    }
  }
  return r;
}
function Fs(e, t, n, s, i, o) {
  const r = e[n];
  if (r != null) {
    const a = W(r, "default");
    if (a && s === void 0) {
      const l = r.default;
      if (r.type !== Function && !r.skipFactory && U(l)) {
        const { propsDefaults: f } = i;
        if (n in f)
          s = f[n];
        else {
          const p = $n(i);
          s = f[n] = l.call(
            null,
            t
          ), p();
        }
      } else
        s = l;
      i.ce && i.ce._setProp(n, s);
    }
    r[
      0
      /* shouldCast */
    ] && (o && !a ? s = !1 : r[
      1
      /* shouldCastTrue */
    ] && (s === "" || s === It(n)) && (s = !0));
  }
  return s;
}
const Vl = /* @__PURE__ */ new WeakMap();
function Ar(e, t, n = !1) {
  const s = n ? Vl : t.propsCache, i = s.get(e);
  if (i)
    return i;
  const o = e.props, r = {}, a = [];
  let l = !1;
  if (!U(e)) {
    const p = (h) => {
      l = !0;
      const [g, $] = Ar(h, t, !0);
      ge(r, g), $ && a.push(...$);
    };
    !n && t.mixins.length && t.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  if (!o && !l)
    return G(e) && s.set(e, Et), Et;
  if (H(o))
    for (let p = 0; p < o.length; p++) {
      const h = Ae(o[p]);
      Ui(h) && (r[h] = Z);
    }
  else if (o)
    for (const p in o) {
      const h = Ae(p);
      if (Ui(h)) {
        const g = o[p], $ = r[h] = H(g) || U(g) ? { type: g } : ge({}, g), S = $.type;
        let k = !1, z = !0;
        if (H(S))
          for (let D = 0; D < S.length; ++D) {
            const O = S[D], L = U(O) && O.name;
            if (L === "Boolean") {
              k = !0;
              break;
            } else L === "String" && (z = !1);
          }
        else
          k = U(S) && S.name === "Boolean";
        $[
          0
          /* shouldCast */
        ] = k, $[
          1
          /* shouldCastTrue */
        ] = z, (k || W($, "default")) && a.push(h);
      }
    }
  const f = [r, a];
  return G(e) && s.set(e, f), f;
}
function Ui(e) {
  return e[0] !== "$" && !tn(e);
}
const di = (e) => e === "_" || e === "_ctx" || e === "$stable", ui = (e) => H(e) ? e.map(Ge) : [Ge(e)], Ul = (e, t, n) => {
  if (t._n)
    return t;
  const s = il((...i) => ui(t(...i)), n);
  return s._c = !1, s;
}, Er = (e, t, n) => {
  const s = e._ctx;
  for (const i in e) {
    if (di(i)) continue;
    const o = e[i];
    if (U(o))
      t[i] = Ul(i, o, s);
    else if (o != null) {
      const r = ui(o);
      t[i] = () => r;
    }
  }
}, Cr = (e, t) => {
  const n = ui(t);
  e.slots.default = () => n;
}, Tr = (e, t, n) => {
  for (const s in t)
    (n || !di(s)) && (e[s] = t[s]);
}, ql = (e, t, n) => {
  const s = e.slots = kr();
  if (e.vnode.shapeFlag & 32) {
    const i = t._;
    i ? (Tr(s, t, n), n && Oo(s, "_", i, !0)) : Er(t, s);
  } else t && Cr(e, t);
}, Bl = (e, t, n) => {
  const { vnode: s, slots: i } = e;
  let o = !0, r = Z;
  if (s.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? o = !1 : Tr(i, t, n) : (o = !t.$stable, Er(t, i)), r = t;
  } else t && (Cr(e, t), r = { default: 1 });
  if (o)
    for (const a in i)
      !di(a) && r[a] == null && delete i[a];
}, $e = Xl;
function Kl(e) {
  return Yl(e);
}
function Yl(e, t) {
  const n = is();
  n.__VUE__ = !0;
  const {
    insert: s,
    remove: i,
    patchProp: o,
    createElement: r,
    createText: a,
    createComment: l,
    setText: f,
    setElementText: p,
    parentNode: h,
    nextSibling: g,
    setScopeId: $ = Qe,
    insertStaticContent: S
  } = e, k = (c, u, m, _ = null, x = null, v = null, M = void 0, T = null, A = !!u.dynamicChildren) => {
    if (c === u)
      return;
    c && !Qt(c, u) && (_ = En(c), De(c, x, v, !0), c = null), u.patchFlag === -2 && (A = !1, u.dynamicChildren = null), u.dynamicChildren && c && c.dynamicChildren && c.dynamicChildren.hasOnce && (u.dynamicChildren === Et && (u.dynamicChildren = []), u.dynamicChildren.hasOnce = !0);
    const { type: y, ref: j, shapeFlag: I } = u;
    switch (y) {
      case fs:
        z(c, u, m, _);
        break;
      case Ue:
        D(c, u, m, _);
        break;
      case fn:
        c == null && O(u, m, _, M);
        break;
      case ee:
        Ie(
          c,
          u,
          m,
          _,
          x,
          v,
          M,
          T,
          A
        );
        break;
      default:
        I & 1 ? se(
          c,
          u,
          m,
          _,
          x,
          v,
          M,
          T,
          A
        ) : I & 6 ? Sn(
          c,
          u,
          m,
          _,
          x,
          v,
          M,
          T,
          A
        ) : (I & 64 || I & 128) && y.process(
          c,
          u,
          m,
          _,
          x,
          v,
          M,
          T,
          A,
          Jt
        );
    }
    j != null && x ? rn(j, c && c.ref, v, u || c, !u) : j == null && c && c.ref != null && rn(c.ref, null, v, c, !0);
  }, z = (c, u, m, _) => {
    if (c == null)
      s(
        u.el = a(u.children),
        m,
        _
      );
    else {
      const x = u.el = c.el;
      u.children !== c.children && f(x, u.children);
    }
  }, D = (c, u, m, _) => {
    c == null ? s(
      u.el = l(u.children || ""),
      m,
      _
    ) : u.el = c.el;
  }, O = (c, u, m, _) => {
    [c.el, c.anchor] = S(
      c.children,
      u,
      m,
      _,
      c.el,
      c.anchor
    );
  }, L = ({ el: c, anchor: u }, m, _) => {
    let x;
    for (; c && c !== u; )
      x = g(c), s(c, m, _), c = x;
    s(u, m, _);
  }, q = ({ el: c, anchor: u }) => {
    let m;
    for (; c && c !== u; )
      m = g(c), i(c), c = m;
    i(u);
  }, se = (c, u, m, _, x, v, M, T, A) => {
    if (u.type === "svg" ? M = "svg" : u.type === "math" && (M = "mathml"), c == null)
      N(
        u,
        m,
        _,
        x,
        v,
        M,
        T,
        A
      );
    else {
      const y = c.el && c.el._isVueCE ? c.el : null;
      try {
        y && y._beginPatch(), ve(
          c,
          u,
          x,
          v,
          M,
          T,
          A
        );
      } finally {
        y && y._endPatch();
      }
    }
  }, N = (c, u, m, _, x, v, M, T) => {
    let A, y;
    const { props: j, shapeFlag: I, transition: R, dirs: V } = c;
    if (A = c.el = r(
      c.type,
      v,
      j && j.is,
      j
    ), I & 8 ? p(A, c.children) : I & 16 && P(
      c.children,
      A,
      null,
      _,
      x,
      _s(c, v),
      M,
      T
    ), V && kt(c, null, _, "created"), F(A, c, c.scopeId, M, _), j) {
      for (const X in j)
        X !== "value" && !tn(X) && o(A, X, null, j[X], v, _);
      "value" in j && o(A, "value", null, j.value, v), (y = j.onVnodeBeforeMount) && Ke(y, _, c);
    }
    V && kt(c, null, _, "beforeMount");
    const Y = Wl(x, R);
    Y ? R.beforeEnter(A) : R && !R.persisted && (A[Jl] = !0), s(A, u, m), ((y = j && j.onVnodeMounted) || Y || V) && $e(() => {
      try {
        y && Ke(y, _, c), Y && R.enter(A), V && kt(c, null, _, "mounted");
      } finally {
      }
    }, x);
  }, F = (c, u, m, _, x) => {
    if (m && $(c, m), _)
      for (let v = 0; v < _.length; v++)
        $(c, _[v]);
    if (x) {
      let v = x.subTree;
      if (u === v || Nr(v.type) && (v.ssContent === u || v.ssFallback === u)) {
        const M = x.vnode;
        F(
          c,
          M,
          M.scopeId,
          M.slotScopeIds,
          x.parent
        );
      }
    }
  }, P = (c, u, m, _, x, v, M, T, A = 0) => {
    for (let y = A; y < c.length; y++) {
      const j = c[y] = T ? Je(c[y]) : Ge(c[y]);
      k(
        null,
        j,
        u,
        m,
        _,
        x,
        v,
        M,
        T
      );
    }
  }, ve = (c, u, m, _, x, v, M) => {
    const T = u.el = c.el;
    let { patchFlag: A, dynamicChildren: y, dirs: j } = u;
    A |= c.patchFlag & 16;
    const I = c.props || Z, R = u.props || Z;
    let V;
    if (m && $t(m, !1), (V = R.onVnodeBeforeUpdate) && Ke(V, m, u, c), j && kt(u, c, m, "beforeUpdate"), m && $t(m, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    y && (!c.dynamicChildren || c.dynamicChildren.length !== y.length) && (A = 0, M = !1, y = null), (I.innerHTML && R.innerHTML == null || I.textContent && R.textContent == null) && p(T, ""), y ? pe(
      c.dynamicChildren,
      y,
      T,
      m,
      _,
      _s(u, x),
      v
    ) : M || te(
      c,
      u,
      T,
      null,
      m,
      _,
      _s(u, x),
      v,
      !1
    ), A > 0) {
      if (A & 16)
        ie(T, I, R, m, x);
      else if (A & 2 && I.class !== R.class && o(T, "class", null, R.class, x), A & 4 && o(T, "style", I.style, R.style, x), A & 8) {
        const Y = u.dynamicProps;
        for (let X = 0; X < Y.length; X++) {
          const J = Y[X], de = I[J], me = R[J];
          (me !== de || J === "value") && o(T, J, de, me, x, m);
        }
      }
      A & 1 && c.children !== u.children && p(T, u.children);
    } else !M && y == null && ie(T, I, R, m, x);
    ((V = R.onVnodeUpdated) || j) && $e(() => {
      V && Ke(V, m, u, c), j && kt(u, c, m, "updated");
    }, _);
  }, pe = (c, u, m, _, x, v, M) => {
    for (let T = 0; T < u.length; T++) {
      const A = c[T], y = u[T], j = A.el || cn(A), I = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        j && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (A.type === ee || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !Qt(A, y) || // - In the case of a component, it could contain anything.
        A.shapeFlag & 198) ? h(j) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          m
        )
      );
      k(
        A,
        y,
        I,
        null,
        _,
        x,
        v,
        M,
        !0
      );
    }
  }, ie = (c, u, m, _, x) => {
    if (u !== m) {
      if (u !== Z)
        for (const v in u)
          !tn(v) && !(v in m) && o(
            c,
            v,
            u[v],
            null,
            x,
            _
          );
      for (const v in m) {
        if (tn(v)) continue;
        const M = m[v], T = u[v];
        M !== T && v !== "value" && o(c, v, T, M, x, _);
      }
      "value" in m && o(c, "value", u.value, m.value, x);
    }
  }, Ie = (c, u, m, _, x, v, M, T, A) => {
    const y = u.el = c ? c.el : a(""), j = u.anchor = c ? c.anchor : a("");
    let { patchFlag: I, dynamicChildren: R, slotScopeIds: V } = u;
    V && (T = T ? T.concat(V) : V), c == null ? (s(y, m, _), s(j, m, _), P(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      u.children || [],
      m,
      j,
      x,
      v,
      M,
      T,
      A
    )) : I > 0 && I & 64 && R && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    c.dynamicChildren && c.dynamicChildren.length === R.length ? (pe(
      c.dynamicChildren,
      R,
      m,
      x,
      v,
      M,
      T
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (u.key != null || x && u === x.subTree) && Mr(
      c,
      u,
      !0
      /* shallow */
    )) : te(
      c,
      u,
      m,
      j,
      x,
      v,
      M,
      T,
      A
    );
  }, Sn = (c, u, m, _, x, v, M, T, A) => {
    u.slotScopeIds = T, c == null ? u.shapeFlag & 512 ? x.ctx.activate(
      u,
      m,
      _,
      M,
      A
    ) : us(
      u,
      m,
      _,
      x,
      v,
      M,
      A
    ) : bi(c, u, A);
  }, us = (c, u, m, _, x, v, M) => {
    const T = c.component = sc(
      c,
      _,
      x
    );
    if (ci(c) && (T.ctx.renderer = Jt), oc(T, !1, M), T.asyncDep) {
      if (x && x.registerDep(
        T,
        _e,
        M,
        v
      ), !c.el) {
        const A = T.subTree = he(Ue);
        D(null, A, u, m), c.placeholder = A.el;
      }
    } else
      _e(
        T,
        c,
        u,
        m,
        x,
        v,
        M
      );
  }, bi = (c, u, m) => {
    const _ = u.component = c.component;
    if (Pl(c, u, m))
      if (_.asyncDep && !_.asyncResolved) {
        u.el = c.el, u.placeholder = c.placeholder, le(_, u, m);
        return;
      } else
        _.next = u, _.update();
    else
      u.el = c.el, u.placeholder = c.placeholder, _.vnode = u;
  }, _e = (c, u, m, _, x, v, M) => {
    const T = () => {
      if (c.isMounted) {
        let { next: I, bu: R, u: V, parent: Y, vnode: X } = c;
        {
          const qe = zr(c);
          if (qe) {
            I && (I.el = X.el, le(c, I, M)), qe.asyncDep.then(() => {
              const it = () => {
                c.job.flags & 8 || (x && x.pendingBranch ? $e(it, x) : y());
              };
              it.flags = 48, $e(it, x);
            });
            return;
          }
        }
        let J = I, de;
        $t(c, !1), I ? (I.el = X.el, le(c, I, M)) : I = X, R && On(R), (de = I.props && I.props.onVnodeBeforeUpdate) && Ke(de, Y, I, X), $t(c, !0);
        const me = Li(c), Pe = c.subTree;
        c.subTree = me, k(
          Pe,
          me,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          h(
            Pe.el || cn(Pe)
          ),
          // anchor may have changed if it's in a fragment
          En(Pe),
          c,
          x,
          v
        ), I.el = me.el, J === null && Fl(c, me.el), V && $e(V, x), (de = I.props && I.props.onVnodeUpdated) && $e(
          () => Ke(de, Y, I, X),
          x
        );
      } else {
        let I;
        const { el: R, props: V } = u, { bm: Y, m: X, parent: J, root: de, type: me } = c, Pe = an(u);
        $t(c, !1), Y && On(Y), !Pe && (I = V && V.onVnodeBeforeMount) && Ke(I, J, u), $t(c, !0);
        {
          de.ce && de.ce._hasShadowRoot() && de.ce._injectChildStyle(
            me,
            c.parent ? c.parent.type : void 0
          );
          const qe = c.subTree = Li(c);
          k(
            null,
            qe,
            m,
            _,
            c,
            x,
            v
          ), u.el = qe.el;
        }
        if (X && $e(X, x), !Pe && (I = V && V.onVnodeMounted)) {
          const qe = u;
          $e(
            () => Ke(I, J, qe),
            x
          );
        }
        (u.shapeFlag & 256 || J && an(J.vnode) && J.vnode.shapeFlag & 256) && c.a && $e(c.a, x), c.isMounted = !0, u = m = _ = null;
      }
    };
    c.scope.on();
    const A = c.effect = new Lo(T);
    c.scope.off();
    const y = c.update = A.run.bind(A), j = c.job = A.runIfDirty.bind(A);
    j.i = c, j.id = c.uid, A.scheduler = () => li(j), $t(c, !0), y();
  }, le = (c, u, m) => {
    u.component = c;
    const _ = c.vnode.props;
    c.vnode = u, c.next = null, Ll(c, u.props, _, m), Bl(c, u.children, m), tt(), or(c), nt();
  }, te = (c, u, m, _, x, v, M, T, A = !1) => {
    const y = c && c.children, j = c ? c.shapeFlag : 0, I = u.children, { patchFlag: R, shapeFlag: V } = u;
    if (R > 0) {
      if (R & 128) {
        An(
          y,
          I,
          m,
          _,
          x,
          v,
          M,
          T,
          A
        );
        return;
      } else if (R & 256) {
        wt(
          y,
          I,
          m,
          _,
          x,
          v,
          M,
          T,
          A
        );
        return;
      }
    }
    V & 8 ? (j & 16 && Gt(y, x, v), I !== y && p(m, I)) : j & 16 ? V & 16 ? An(
      y,
      I,
      m,
      _,
      x,
      v,
      M,
      T,
      A
    ) : Gt(y, x, v, !0) : (j & 8 && p(m, ""), V & 16 && P(
      I,
      m,
      _,
      x,
      v,
      M,
      T,
      A
    ));
  }, wt = (c, u, m, _, x, v, M, T, A) => {
    c = c || Et, u = u || Et;
    const y = c.length, j = u.length, I = Math.min(y, j);
    let R;
    for (R = 0; R < I; R++) {
      const V = u[R] = A ? Je(u[R]) : Ge(u[R]);
      k(
        c[R],
        V,
        m,
        null,
        x,
        v,
        M,
        T,
        A
      );
    }
    y > j ? Gt(
      c,
      x,
      v,
      !0,
      !1,
      I
    ) : P(
      u,
      m,
      _,
      x,
      v,
      M,
      T,
      A,
      I
    );
  }, An = (c, u, m, _, x, v, M, T, A) => {
    let y = 0;
    const j = u.length;
    let I = c.length - 1, R = j - 1;
    for (; y <= I && y <= R; ) {
      const V = c[y], Y = u[y] = A ? Je(u[y]) : Ge(u[y]);
      if (Qt(V, Y))
        k(
          V,
          Y,
          m,
          null,
          x,
          v,
          M,
          T,
          A
        );
      else
        break;
      y++;
    }
    for (; y <= I && y <= R; ) {
      const V = c[I], Y = u[R] = A ? Je(u[R]) : Ge(u[R]);
      if (Qt(V, Y))
        k(
          V,
          Y,
          m,
          null,
          x,
          v,
          M,
          T,
          A
        );
      else
        break;
      I--, R--;
    }
    if (y > I) {
      if (y <= R) {
        const V = R + 1, Y = V < j ? u[V].el : _;
        for (; y <= R; )
          k(
            null,
            u[y] = A ? Je(u[y]) : Ge(u[y]),
            m,
            Y,
            x,
            v,
            M,
            T,
            A
          ), y++;
      }
    } else if (y > R)
      for (; y <= I; )
        De(c[y], x, v, !0), y++;
    else {
      const V = y, Y = y, X = /* @__PURE__ */ new Map();
      for (y = Y; y <= R; y++) {
        const Ee = u[y] = A ? Je(u[y]) : Ge(u[y]);
        Ee.key != null && X.set(Ee.key, y);
      }
      let J, de = 0;
      const me = R - Y + 1;
      let Pe = !1, qe = 0;
      const it = new Array(me);
      for (y = 0; y < me; y++) it[y] = 0;
      for (y = V; y <= I; y++) {
        const Ee = c[y];
        if (de >= me) {
          De(Ee, x, v, !0);
          continue;
        }
        let Be;
        if (Ee.key != null)
          Be = X.get(Ee.key);
        else
          for (J = Y; J <= R; J++)
            if (it[J - Y] === 0 && Qt(Ee, u[J])) {
              Be = J;
              break;
            }
        Be === void 0 ? De(Ee, x, v, !0) : (it[Be - Y] = y + 1, Be >= qe ? qe = Be : Pe = !0, k(
          Ee,
          u[Be],
          m,
          null,
          x,
          v,
          M,
          T,
          A
        ), de++);
      }
      const ki = Pe ? Gl(it) : Et;
      for (J = ki.length - 1, y = me - 1; y >= 0; y--) {
        const Ee = Y + y, Be = u[Ee], $i = u[Ee + 1], Si = Ee + 1 < j ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          $i.el || cn($i)
        ) : _;
        it[y] === 0 ? k(
          null,
          Be,
          m,
          Si,
          x,
          v,
          M,
          T,
          A
        ) : Pe && (J < 0 || y !== ki[J] ? _t(Be, m, Si, 2) : J--);
      }
    }
  }, _t = (c, u, m, _, x = null) => {
    const { el: v, type: M, transition: T, children: A, shapeFlag: y } = c;
    if (y & 6) {
      _t(c.component.subTree, u, m, _);
      return;
    }
    if (y & 128) {
      c.suspense.move(u, m, _);
      return;
    }
    if (y & 64) {
      M.move(c, u, m, Jt);
      return;
    }
    if (M === ee) {
      s(v, u, m);
      for (let I = 0; I < A.length; I++)
        _t(A[I], u, m, _);
      s(c.anchor, u, m);
      return;
    }
    if (M === fn) {
      L(c, u, m);
      return;
    }
    if (_ !== 2 && y & 1 && T)
      if (_ === 0)
        T.persisted && !v[vs] ? s(v, u, m) : (T.beforeEnter(v), s(v, u, m), $e(() => T.enter(v), x));
      else {
        const { leave: I, delayLeave: R, afterLeave: V } = T, Y = () => {
          c.ctx.isUnmounted ? i(v) : s(v, u, m);
        }, X = () => {
          const J = v._isLeaving || !!v[vs];
          v._isLeaving && v[vs](
            !0
            /* cancelled */
          ), T.persisted && !J ? Y() : I(v, () => {
            Y(), V && V();
          });
        };
        R ? R(v, Y, X) : X();
      }
    else
      s(v, u, m);
  }, De = (c, u, m, _ = !1, x = !1) => {
    const {
      type: v,
      props: M,
      ref: T,
      children: A,
      dynamicChildren: y,
      shapeFlag: j,
      patchFlag: I,
      dirs: R,
      cacheIndex: V,
      memo: Y
    } = c;
    if ((I === -2 || y && y.hasOnce) && (x = !1), T != null && (tt(), rn(T, null, m, c, !0), nt()), V != null && (!c.ctx || c.ctx === u) && (u.renderCache[V] = void 0), j & 256 && u.ctx.deactivate(c))
      return;
    const X = j & 1 && R, J = !an(c);
    let de;
    if (J && (de = M && M.onVnodeBeforeUnmount) && Ke(de, u, c), j & 6)
      ua(c.component, m, _);
    else {
      if (j & 128) {
        c.suspense.unmount(m, _);
        return;
      }
      X && kt(c, null, u, "beforeUnmount"), j & 64 ? c.type.remove(
        c,
        u,
        m,
        Jt,
        _
      ) : y && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !y.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (v !== ee || I > 0 && I & 64) ? Gt(
        y,
        u,
        m,
        !1,
        !0
      ) : (v === ee && I & 384 || !x && j & 16) && Gt(A, u, m), _ && vi(c);
    }
    const me = Y != null && V == null;
    (J && (de = M && M.onVnodeUnmounted) || X || me) && $e(() => {
      de && Ke(de, u, c), X && kt(c, null, u, "unmounted"), me && (c.el = null);
    }, m);
  }, vi = (c) => {
    const { type: u, el: m, anchor: _, transition: x } = c, v = u === ee;
    if (v && !x) {
      wi(m, _);
      return;
    }
    if (u === fn) {
      q(c), x && !x.persisted && x.afterLeave && x.afterLeave();
      return;
    }
    const M = v ? Os(c) : c, T = () => {
      v ? h(m) && wi(m, _) : i(m), x && !x.persisted && x.afterLeave && x.afterLeave();
    };
    if (M && M.shapeFlag & 1 && x && !x.persisted) {
      const { leave: A, delayLeave: y } = x, j = M.el, I = () => A(j, T);
      y ? y(j, T, I) : I();
    } else
      T();
  }, wi = (c, u) => {
    let m;
    for (; c !== u; )
      m = g(c), i(c), c = m;
    i(u);
  }, ua = (c, u, m) => {
    const { bum: _, scope: x, job: v, subTree: M, um: T, m: A, a: y } = c;
    qi(A), qi(y), _ && On(_), x.stop(), v ? (v.flags |= 8, De(M, c, u, m)) : M && (M.transition = c.vnode.transition, De(M, c, u, m)), T && $e(T, u);
    const j = () => {
      c.isUnmounted = !0;
    };
    j.flags = 16, $e(j, u);
  }, Gt = (c, u, m, _ = !1, x = !1, v = 0) => {
    for (let M = v; M < c.length; M++)
      De(c[M], u, m, _, x);
  }, En = (c) => {
    if (c.shapeFlag & 6)
      return En(c.component.subTree);
    if (c.shapeFlag & 128)
      return c.suspense.next();
    const u = g(c.anchor || c.el), m = u && u[fl];
    return m ? g(m) : u;
  }, _i = (c, u, m) => {
    const _ = c && u._vnode ? void 0 : c && c.component ? c.component.uid : nc();
    sl(() => {
      c == null ? u._vnode && De(u._vnode, null, null, !0) : k(
        u._vnode || null,
        c,
        u,
        null,
        null,
        null,
        m
      ), u._vnode = c;
    }, _);
  }, Jt = {
    p: k,
    um: De,
    m: _t,
    r: vi,
    mt: us,
    mc: P,
    pc: te,
    pbc: pe,
    n: En,
    o: e
  };
  return {
    render: _i,
    hydrate: void 0,
    createApp: Nl(_i)
  };
}
function _s({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function $t({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Wl(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Mr(e, t, n = !1) {
  const s = e.children, i = t.children;
  if (H(s) && H(i))
    for (let o = 0; o < s.length; o++) {
      const r = s[o];
      let a = i[o];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[o] = Je(i[o]), a.el = r.el), !n && a.patchFlag !== -2 && Mr(r, a)), a.type === fs && (a.patchFlag === -1 && (a = i[o] = Je(a)), a.el = r.el), a.type === fn && (a = i[o] = Je(a), a.el = r.el, a.anchor = r.anchor), a.type === Ue && !a.el && (a.el = r.el);
    }
}
function Gl(e) {
  const t = e.slice(), n = [0];
  let s, i, o, r, a;
  const l = e.length;
  for (s = 0; s < l; s++) {
    const f = e[s];
    if (f !== 0) {
      if (i = n[n.length - 1], e[i] < f) {
        t[s] = i, n.push(s);
        continue;
      }
      for (o = 0, r = n.length - 1; o < r; )
        a = o + r >> 1, e[n[a]] < f ? o = a + 1 : r = a;
      f < e[n[o]] && (o > 0 && (t[s] = n[o - 1]), n[o] = s);
    }
  }
  for (o = n.length, r = n[o - 1]; o-- > 0; )
    n[o] = r, r = t[r];
  return n;
}
function zr(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : zr(t);
}
function qi(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function cn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return cn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? cn(n.activeBranch) : null;
}
const Nr = (e) => e.__isSuspense, Jl = /* @__PURE__ */ Symbol("_deferredEnter");
function Xl(e, t) {
  t && t.pendingBranch ? H(e) ? t.effects.push(...e) : t.effects.push(e) : nl(e);
}
const ee = /* @__PURE__ */ Symbol.for("v-fgt"), fs = /* @__PURE__ */ Symbol.for("v-txt"), Ue = /* @__PURE__ */ Symbol.for("v-cmt"), fn = /* @__PURE__ */ Symbol.for("v-stc"), Mt = [];
let Te = null;
function b(e = !1) {
  Mt.push(Te = e ? null : []);
}
function Ir() {
  Mt.pop(), Te = Mt[Mt.length - 1] || null;
}
let xn = 1;
function Yn(e, t = !1) {
  xn += e, e < 0 && Te && t && (Te.hasOnce = !0);
}
function jr(e) {
  return e.dynamicChildren = xn > 0 ? Te || Et : null, Ir(), xn > 0 && Te && Te.push(e), e;
}
function w(e, t, n, s, i, o) {
  return jr(
    d(
      e,
      t,
      n,
      s,
      i,
      o,
      !0
    )
  );
}
function vt(e, t, n, s, i) {
  return jr(
    he(
      e,
      t,
      n,
      s,
      i,
      !0
    )
  );
}
function yn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function Qt(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Or = ({ key: e }) => e ?? null, Pn = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ce(e) || /* @__PURE__ */ be(e) || U(e) ? { i: Ce, r: e, k: t, f: !!n } : e : null);
function d(e, t = null, n = null, s = 0, i = null, o = e === ee ? 0 : 1, r = !1, a = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Or(t),
    ref: t && Pn(t),
    scopeId: lr,
    slotScopeIds: null,
    children: n,
    component: null,
    suspense: null,
    ssContent: null,
    ssFallback: null,
    dirs: null,
    transition: null,
    el: null,
    anchor: null,
    target: null,
    targetStart: null,
    targetAnchor: null,
    staticCount: 0,
    shapeFlag: o,
    patchFlag: s,
    dynamicProps: i,
    dynamicChildren: null,
    appContext: null,
    ctx: Ce
  };
  return a ? (Wn(l, n), o & 128 && e.normalize(l)) : n && (l.shapeFlag |= ce(n) ? 8 : 16), xn > 0 && // avoid a block node from tracking itself
  !r && // has current parent block
  Te && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && Te.push(l), l;
}
const he = Ql;
function Ql(e, t = null, n = null, s = 0, i = null, o = !1) {
  if ((!e || e === gr) && (e = Ue), yn(e)) {
    const a = Vt(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && Wn(a, n), xn > 0 && !o && Te) {
      const l = a.shapeFlag & 6 ? Te.indexOf(e) : -1;
      l > -1 ? Te[l] = a : Te.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (fc(e) && (e = e.__vccOpts), t) {
    t = Zl(t);
    let { class: a, style: l } = t;
    a && !ce(a) && (t.class = Ht(a)), G(l) && (/* @__PURE__ */ ai(l) && !H(l) && (l = ge({}, l)), t.style = ct(l));
  }
  const r = ce(e) ? 1 : Nr(e) ? 128 : ls(e) ? 64 : G(e) ? 4 : U(e) ? 2 : 0;
  return d(
    e,
    t,
    n,
    s,
    i,
    r,
    o,
    !0
  );
}
function Zl(e) {
  return e ? /* @__PURE__ */ ai(e) ? ge({}, e) : $r(e) ? ge({}, e[Fr] || e) : e : null;
}
function Vt(e, t, n = !1, s = !1) {
  const { props: i, ref: o, patchFlag: r, children: a, transition: l } = e, f = t ? ec(i || {}, t) : i, p = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && Or(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? H(o) ? o.concat(Pn(t)) : [o, Pn(t)] : Pn(t)
    ) : o,
    scopeId: e.scopeId,
    slotScopeIds: e.slotScopeIds,
    children: a,
    target: e.target,
    targetStart: e.targetStart,
    targetAnchor: e.targetAnchor,
    staticCount: e.staticCount,
    shapeFlag: e.shapeFlag,
    // if the vnode is cloned with extra props, we can no longer assume its
    // existing patch flag to be reliable and need to add the FULL_PROPS flag.
    // note: preserve flag for fragments since they use the flag for children
    // fast paths only.
    patchFlag: t && e.type !== ee ? r === -1 ? 16 : r | 16 : r,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: l,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && Vt(e.ssContent),
    ssFallback: e.ssFallback && Vt(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && s && on(
    p,
    l.clone(p)
  ), p;
}
function Nt(e = " ", t = 0) {
  return he(fs, null, e, t);
}
function st(e, t) {
  const n = he(fn, null, e);
  return n.staticCount = t, n;
}
function fe(e = "", t = !1) {
  return t ? (b(), vt(Ue, null, e)) : he(Ue, null, e);
}
function Ge(e) {
  return e == null || typeof e == "boolean" ? he(Ue) : H(e) ? he(
    ee,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : yn(e) ? Je(e) : he(fs, null, String(e));
}
function Je(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Vt(e);
}
function Wn(e, t) {
  let n = 0;
  const { shapeFlag: s } = e;
  if (t == null)
    t = null;
  else if (H(t))
    n = 16;
  else if (typeof t == "object")
    if (s & 65) {
      const i = t.default;
      i && (i._c && (i._d = !1), Wn(e, i()), i._c && (i._d = !0));
      return;
    } else {
      n = 32;
      const i = t._;
      !i && !$r(t) ? t._ctx = Ce : i === 3 && Ce && (Ce.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (U(t)) {
    if (s & 65) {
      Wn(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Ce }, n = 32;
  } else
    t = String(t), s & 64 ? (n = 16, t = [Nt(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function ec(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    for (const i in s)
      if (i === "class")
        t.class !== s.class && (t.class = Ht([t.class, s.class]));
      else if (i === "style")
        t.style = ct([t.style, s.style]);
      else if (es(i)) {
        const o = t[i], r = s[i];
        r && o !== r && !(H(o) && o.includes(r)) ? t[i] = o ? [].concat(o, r) : r : r == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !ts(i) && (t[i] = r);
      } else i !== "" && (t[i] = s[i]);
  }
  return t;
}
function Ke(e, t, n, s = null) {
  Ve(e, t, 7, [
    n,
    s
  ]);
}
const tc = /* @__PURE__ */ yr();
let Rr = 0;
function nc() {
  return Rr;
}
function sc(e, t, n) {
  const s = e.type, i = (t ? t.appContext : e.appContext) || tc, o = {
    uid: Rr++,
    vnode: e,
    type: s,
    parent: t,
    appContext: i,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Fo(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(i.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: Ar(s, i),
    emitsOptions: br(s, i),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: Z,
    // inheritAttrs
    inheritAttrs: s.inheritAttrs,
    // state
    ctx: Z,
    data: Z,
    props: Z,
    attrs: Z,
    slots: Z,
    refs: Z,
    setupState: Z,
    setupContext: null,
    // suspense related
    suspense: n,
    suspenseId: n ? n.pendingId : 0,
    asyncDep: null,
    asyncResolved: !1,
    // lifecycle hooks
    // not using enums here because it results in computed properties
    isMounted: !1,
    isUnmounted: !1,
    isDeactivated: !1,
    bc: null,
    c: null,
    bm: null,
    m: null,
    bu: null,
    u: null,
    um: null,
    bum: null,
    da: null,
    a: null,
    rtg: null,
    rtc: null,
    ec: null,
    sp: null
  };
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = jl.bind(null, o), e.ce && e.ce(o), o;
}
let we = null;
const ic = () => we || Ce;
let Gn, bn;
{
  const e = is(), t = (n, s) => {
    let i;
    return (i = e[n]) || (i = e[n] = []), i.push(s), (o) => {
      i.length > 1 ? i.forEach((r) => r(o)) : i[0](o);
    };
  };
  Gn = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => we = n
  ), bn = t(
    "__VUE_SSR_SETTERS__",
    (n) => vn = n
  );
}
const $n = (e) => {
  const t = we;
  return Gn(e), e.scope.on(), () => {
    e.scope.off(), Gn(t);
  };
}, Bi = () => {
  we && we.scope.off(), Gn(null);
};
function Dr(e) {
  return e.vnode.shapeFlag & 4;
}
let vn = !1;
function oc(e, t = !1, n = !1) {
  t && bn(t);
  const { props: s, children: i } = e.vnode, o = Dr(e);
  Hl(e, s, o, t), ql(e, i, n || t);
  const r = o ? rc(e, t) : void 0;
  return t && bn(!1), r;
}
function rc(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Sl);
  const { setup: s } = n;
  if (s) {
    tt();
    const i = e.setupContext = s.length > 1 ? lc(e) : null, o = $n(e), r = kn(
      s,
      e,
      0,
      [
        e.props,
        i
      ]
    ), a = No(r);
    if (nt(), o(), (a || e.sp) && !an(e) && dr(e), a) {
      if (r.then(Bi, Bi), t)
        return r.then((l) => {
          bn(!0);
          try {
            Ki(e, l, t);
          } finally {
            bn(!1);
          }
        }).catch((l) => {
          as(l, e, 0, void 0, !0), e.ssrRender = (f, p) => p("<!---->");
        });
      e.asyncDep = r;
    } else
      Ki(e, r);
  } else
    Pr(e);
}
function Ki(e, t, n) {
  U(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : G(t) && (e.setupState = nr(t)), Pr(e);
}
function Pr(e, t, n) {
  const s = e.type;
  e.render || (e.render = s.render || Qe);
  {
    const i = $n(e);
    tt();
    try {
      Al(e);
    } finally {
      nt(), i();
    }
  }
}
const Fr = /* @__PURE__ */ Symbol(), ac = {
  get(e, t) {
    return ye(e, "get", ""), t === Fr ? e : e[t];
  }
};
function lc(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, ac),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function ps(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(nr(Ka(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in ln)
        return ln[n](e);
    },
    has(t, n) {
      return n in t || n in ln;
    }
  })) : e.proxy;
}
function cc(e, t = !0) {
  return U(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function fc(e) {
  return U(e) && "__vccOpts" in e;
}
const B = (e, t) => /* @__PURE__ */ Xa(e, t, vn);
function pc(e, t, n) {
  try {
    Yn(-1);
    const s = arguments.length;
    return s === 2 ? G(t) && !H(t) ? yn(t) ? he(e, null, [t]) : he(e, t) : he(e, null, t) : (s > 3 ? n = Array.prototype.slice.call(arguments, 2) : s === 3 && yn(n) && (n = [n]), he(e, t, n));
  } finally {
    Yn(1);
  }
}
const dc = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Hs;
const Yi = typeof window < "u" && window.trustedTypes;
if (Yi)
  try {
    Hs = /* @__PURE__ */ Yi.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Hr = Hs ? (e) => Hs.createHTML(e) : (e) => e, uc = "http://www.w3.org/2000/svg", hc = "http://www.w3.org/1998/Math/MathML", rt = typeof document < "u" ? document : null, Wi = rt && /* @__PURE__ */ rt.createElement("template"), gc = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, s) => {
    const i = t === "svg" ? rt.createElementNS(uc, e) : t === "mathml" ? rt.createElementNS(hc, e) : n ? rt.createElement(e, { is: n }) : rt.createElement(e);
    return e === "select" && s && s.multiple != null && i.setAttribute("multiple", s.multiple), i;
  },
  createText: (e) => rt.createTextNode(e),
  createComment: (e) => rt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => rt.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, s, i, o) {
    const r = n ? n.previousSibling : t.lastChild;
    if (i && (i === o || i.nextSibling))
      for (; t.insertBefore(i.cloneNode(!0), n), !(i === o || !(i = i.nextSibling)); )
        ;
    else {
      Wi.innerHTML = Hr(
        s === "svg" ? `<svg>${e}</svg>` : s === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Wi.content;
      if (s === "svg" || s === "mathml") {
        const l = a.firstChild;
        for (; l.firstChild; )
          a.appendChild(l.firstChild);
        a.removeChild(l);
      }
      t.insertBefore(a, n);
    }
    return [
      // first
      r ? r.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, mc = /* @__PURE__ */ Symbol("_vtc");
function xc(e, t, n) {
  const s = e[mc];
  s && (t = (t ? [t, ...s] : [...s]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const Gi = /* @__PURE__ */ Symbol("_vod"), yc = /* @__PURE__ */ Symbol("_vsh"), bc = /* @__PURE__ */ Symbol(""), vc = /(?:^|;)\s*display\s*:/;
function wc(e, t, n) {
  const s = e.style, i = ce(n);
  let o = !1;
  if (n && !i) {
    if (t)
      if (ce(t))
        for (const r of t.split(";")) {
          const a = r.slice(0, r.indexOf(":")).trim();
          n[a] == null && en(s, a, "");
        }
      else
        for (const r in t)
          n[r] == null && en(s, r, "");
    for (const r in n) {
      r === "display" && (o = !0);
      const a = n[r];
      a != null ? kc(
        e,
        r,
        !ce(t) && t ? t[r] : void 0,
        a
      ) || en(s, r, a) : en(s, r, "");
    }
  } else if (i) {
    if (t !== n) {
      const r = s[bc];
      r && (n += ";" + r), s.cssText = n, o = vc.test(n);
    }
  } else t && e.removeAttribute("style");
  Gi in e && ((!i || t !== n) && (e[Gi] = o ? s.display : ""), e[yc] && (s.display = "none"));
}
const zn = /\s*!important$/;
function en(e, t, n) {
  if (H(n))
    n.forEach((s) => en(e, t, s));
  else if (n == null && (n = ""), t.startsWith("--"))
    zn.test(n) ? e.setProperty(t, n.replace(zn, ""), "important") : e.setProperty(t, n);
  else {
    const s = _c(e, t);
    zn.test(n) ? e.setProperty(
      It(s),
      n.replace(zn, ""),
      "important"
    ) : e[s] = n;
  }
}
const Ji = ["Webkit", "Moz", "ms"], ks = {};
function _c(e, t) {
  const n = ks[t];
  if (n)
    return n;
  let s = Ae(t);
  if (s !== "filter" && s in e)
    return ks[t] = s;
  s = ss(s);
  for (let i = 0; i < Ji.length; i++) {
    const o = Ji[i] + s;
    if (o in e)
      return ks[t] = o;
  }
  return t;
}
function kc(e, t, n, s) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ce(s) && n === s;
}
const Xi = "http://www.w3.org/1999/xlink";
function Qi(e, t, n, s, i, o = $a(t)) {
  s && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Xi, t.slice(6, t.length)) : e.setAttributeNS(Xi, t, n) : n == null || o && !Ro(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : et(n) ? String(n) : n
  );
}
function Zi(e, t, n, s, i) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Hr(n) : n);
    return;
  }
  const o = e.tagName;
  if (t === "value" && o !== "PROGRESS" && // custom elements may use _value internally
  !o.includes("-")) {
    const a = o === "OPTION" ? e.getAttribute("value") || "" : e.value, l = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (a !== l || !("_value" in e)) && (e.value = l), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let r = !1;
  if (n === "" || n == null) {
    const a = typeof e[t];
    a === "boolean" ? n = Ro(n) : n == null && a === "string" ? (n = "", r = !0) : a === "number" && (n = 0, r = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  r && e.removeAttribute(i || t);
}
function Dt(e, t, n, s) {
  e.addEventListener(t, n, s);
}
function $c(e, t, n, s) {
  e.removeEventListener(t, n, s);
}
const eo = /* @__PURE__ */ Symbol("_vei");
function Sc(e, t, n, s, i = null) {
  const o = e[eo] || (e[eo] = {}), r = o[t];
  if (s && r)
    r.value = s;
  else {
    const [a, l] = Cc(t);
    if (s) {
      const f = o[t] = zc(
        s,
        i
      );
      Dt(e, a, f, l);
    } else r && ($c(e, a, r, l), o[t] = void 0);
  }
}
const Ac = /(Once|Passive|Capture)$/, Ec = /^on:?(?:Once|Passive|Capture)$/;
function Cc(e) {
  let t, n;
  for (; (n = e.match(Ac)) && !Ec.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : It(e.slice(2)), t];
}
let $s = 0;
const Tc = /* @__PURE__ */ Promise.resolve(), Mc = () => $s || (Tc.then(() => $s = 0), $s = Date.now());
function zc(e, t) {
  const n = (s) => {
    if (!s._vts)
      s._vts = Date.now();
    else if (s._vts <= n.attached)
      return;
    const i = n.value;
    if (H(i)) {
      const o = s.stopImmediatePropagation;
      s.stopImmediatePropagation = () => {
        o.call(s), s._stopped = !0;
      };
      const r = i.slice(), a = [s];
      for (let l = 0; l < r.length && !s._stopped; l++) {
        const f = r[l];
        f && Ve(
          f,
          t,
          5,
          a
        );
      }
    } else
      Ve(
        i,
        t,
        5,
        [s]
      );
  };
  return n.value = e, n.attached = Mc(), n;
}
const to = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Nc = (e, t, n, s, i, o) => {
  const r = i === "svg";
  t === "class" ? xc(e, s, r) : t === "style" ? wc(e, n, s) : es(t) ? ts(t) || Sc(e, t, n, s, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Ic(e, t, s, r)) ? (Zi(e, t, s), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Qi(e, t, s, r, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (jc(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ce(s))) ? Zi(e, Ae(t), s, o, t) : (t === "true-value" ? e._trueValue = s : t === "false-value" && (e._falseValue = s), Qi(e, t, s, r));
};
function Ic(e, t, n, s) {
  if (s)
    return !!(t === "innerHTML" || t === "textContent" || t in e && to(t) && U(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const i = e.tagName;
    if (i === "IMG" || i === "VIDEO" || i === "CANVAS" || i === "SOURCE")
      return !1;
  }
  return to(t) && ce(n) ? !1 : t in e;
}
function jc(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const s = Ae(t);
  return Array.isArray(n) ? n.some((i) => Ae(i) === s) : Object.keys(n).some((i) => Ae(i) === s);
}
const no = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return H(t) ? (n) => On(t, n) : t;
};
function Oc(e) {
  e.target.composing = !0;
}
function so(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Nn = /* @__PURE__ */ Symbol("_assign"), In = /* @__PURE__ */ Symbol("_initialValue");
function Ss(e, t, n) {
  return t && (e = e.trim()), n && (e = ei(e)), e;
}
const Rc = {
  created(e, { modifiers: { lazy: t, trim: n, number: s } }, i) {
    e.parentNode && (e.type === "text" ? e[In] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[In] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Nn] = no(i);
    const o = s || i.props && i.props.type === "number";
    Dt(e, t ? "change" : "input", (r) => {
      r.target.composing || e[Nn](Ss(e.value, n, o));
    }), (n || o) && Dt(e, "change", () => {
      e.value = Ss(e.value, n, o);
    }), t || (Dt(e, "compositionstart", Oc), Dt(e, "compositionend", so), Dt(e, "change", so));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: s } }) {
    const i = t ?? "", o = e[In];
    delete e[In], o !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== o ? e[Nn](Ss(e.value, n, s)) : e.value = i;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: s, trim: i, number: o } }, r) {
    if (e[Nn] = no(r), e.composing) return;
    const a = (o || e.type === "number") && !/^0\d/.test(e.value) ? ei(e.value) : e.value, l = t ?? "";
    if (a === l)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (s && t === n || i && e.value.trim() === l) || (e.value = l);
  }
}, Dc = /* @__PURE__ */ ge({ patchProp: Nc }, gc);
let io;
function Pc() {
  return io || (io = Kl(Dc));
}
const Fc = ((...e) => {
  const t = Pc().createApp(...e), { mount: n } = t;
  return t.mount = (s) => {
    const i = Lc(s);
    if (!i) return;
    const o = t._component;
    !U(o) && !o.render && !o.template && (o.template = i.innerHTML), i.nodeType === 1 && (i.textContent = "");
    const r = n(i, !1, Hc(i));
    return i instanceof Element && (i.removeAttribute("v-cloak"), i.setAttribute("data-v-app", "")), r;
  }, t;
});
function Hc(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Lc(e) {
  return ce(e) ? document.querySelector(e) : e;
}
const Vc = {
  CHAT_CHANGED: "chat_id_changed",
  CHARACTER_EDITED: "character_edited",
  CHARACTER_DELETED: "characterDeleted",
  CHARACTER_RENAMED: "character_renamed"
};
class Oe extends Error {
  constructor(t, n) {
    super(t, n), this.name = "TavernAdapterError";
  }
}
function Lr() {
  return globalThis.SillyTavern;
}
function Uc(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function Vr() {
  var e;
  try {
    return typeof ((e = Lr()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Kt() {
  const e = Lr();
  if (!e || typeof e.getContext != "function")
    throw new Oe(
      "无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。"
    );
  let t;
  try {
    t = e.getContext();
  } catch (n) {
    throw new Oe("无法连接酒馆：调用 SillyTavern.getContext() 失败。", {
      cause: n
    });
  }
  if (!t || typeof t != "object")
    throw new Oe("无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。");
  return t;
}
function wn() {
  let e;
  try {
    e = Kt();
  } catch {
    return null;
  }
  const t = e.characters;
  if (!Array.isArray(t) || t.length === 0) return null;
  const n = e.characterId;
  if (n == null || n === "") return null;
  const s = typeof n == "number" ? n : Number(n);
  if (Number.isInteger(s) && s >= 0 && s < t.length)
    return t[s] ?? null;
  if (typeof n == "string") {
    const i = t.find(
      (o) => !!o && typeof o == "object" && (o.avatar === n || o.id === n)
    );
    if (i) return i;
  }
  return null;
}
function qc() {
  let e;
  try {
    e = Kt().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...Vc };
  if (t && typeof t == "object")
    for (const [s, i] of Object.entries(t))
      typeof i == "string" && (n[s] = i);
  if (e && typeof e == "object")
    for (const [s, i] of Object.entries(e))
      typeof i == "string" && (n[s] = i);
  return n;
}
function Bc() {
  let e;
  try {
    e = Kt().eventSource;
  } catch {
    e = void 0;
  }
  if (e && typeof e.on == "function")
    return e;
  const t = globalThis.eventSource;
  if (t && typeof t.on == "function")
    return t;
  throw new Oe("无法订阅酒馆事件：eventSource 不可用。");
}
function Kc(e) {
  const t = qc();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function Jn(e, t) {
  if (typeof t != "function")
    throw new Oe("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new Oe("订阅酒馆事件失败：事件名不能为空。");
  const n = Kc(e), s = Bc();
  s.on(n, t);
  let i = !1;
  return () => {
    if (!i) {
      i = !0;
      try {
        typeof s.removeListener == "function" ? s.removeListener(n, t) : typeof s.off == "function" && s.off(n, t);
      } catch (o) {
        console.warn(`[smallphone] 取消酒馆事件订阅失败：${n}`, o);
      }
    }
  };
}
function Yc() {
  try {
    if (typeof document > "u") return "";
    const e = document.querySelector("#csrf_token");
    if (e && typeof e.value == "string" && e.value) return e.value;
    const t = document.querySelector('meta[name="csrf-token"]');
    if (t && typeof t.content == "string" && t.content) return t.content;
  } catch {
  }
  return "";
}
function Wc() {
  let e;
  try {
    const s = Kt();
    typeof s.getRequestHeaders == "function" && (e = s.getRequestHeaders());
  } catch {
  }
  if (!e)
    try {
      const s = globalThis.getRequestHeaders;
      typeof s == "function" && (e = s());
    } catch {
    }
  const t = {};
  if (e && typeof e == "object" && !Array.isArray(e))
    for (const [s, i] of Object.entries(e))
      (typeof i == "string" || typeof i == "number" || typeof i == "boolean") && (t[s] = String(i));
  const n = (s) => Object.keys(t).some((i) => i.toLowerCase() === s.toLowerCase());
  if (n("Content-Type") || (t["Content-Type"] = "application/json"), !n("X-CSRF-Token")) {
    const s = Yc();
    s && (t["X-CSRF-Token"] = s);
  }
  return t;
}
async function Gc(e) {
  try {
    if (e && typeof e.text == "function") {
      const t = await e.text();
      if (typeof t == "string" && t.trim()) {
        try {
          const n = JSON.parse(t);
          if (n && typeof n == "object") {
            const s = [];
            if (typeof n.message == "string" && n.message.trim() && s.push(n.message.trim()), typeof n.error == "string" && n.error.trim()) s.push(n.error.trim());
            else if (n.error && typeof n.error == "object")
              try {
                s.push(JSON.stringify(n.error));
              } catch {
              }
            if (s.length > 0) return s.join(" - ").slice(0, 600);
          }
        } catch {
        }
        return t.trim().slice(0, 600);
      }
    }
  } catch {
  }
  return "";
}
async function Jc(e, t) {
  if (!e || typeof e != "object")
    throw new Oe("保存角色卡失败：当前角色不存在或尚未加载。");
  const n = e.avatar;
  if (typeof n != "string" || n.trim() === "")
    throw new Oe(
      "保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。"
    );
  const s = globalThis.fetch;
  if (typeof s != "function")
    throw new Oe("保存角色卡失败：当前环境不支持 fetch。");
  const i = {
    avatar: n,
    data: {
      extensions: {
        smallphone: t
      }
    }
  };
  let o;
  try {
    o = JSON.stringify(i);
  } catch (f) {
    throw new Oe("保存角色卡失败：小手机状态无法序列化为 JSON。", {
      cause: f
    });
  }
  let r;
  try {
    r = await s("/api/characters/merge-attributes", {
      method: "POST",
      headers: Wc(),
      body: o
    });
  } catch (f) {
    throw new Oe(
      `保存角色卡失败：无法连接酒馆服务器（${Uc(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!r || typeof r != "object" || !r.ok) {
    const f = r && typeof r.status == "number" ? r.status : 0, p = r && typeof r.statusText == "string" ? r.statusText : "", h = await Gc(r), g = f ? `HTTP ${f}${p ? ` ${p}` : ""}` : "未知状态";
    throw new Oe(
      `保存角色卡失败：酒馆返回 ${g}${h ? `（${h}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, l = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  l.smallphone = t, a.extensions = l, e.data = a;
}
const Ur = "smallphone", yt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, Xc = 0, Qc = 1;
class Ls extends Error {
  constructor(t, n) {
    super(t, n), this.name = "CardStateError";
  }
}
function re(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Q(e, t = "") {
  return typeof e == "string" ? e : t;
}
function hi(e) {
  return typeof e == "string" && e.trim() !== "" ? e : void 0;
}
function Yt(e) {
  if (typeof e != "string") return e;
  const t = e.trim();
  if (!t || !/^[\[{]/.test(t)) return e;
  try {
    return JSON.parse(t);
  } catch {
    return e;
  }
}
function qr(e) {
  const t = Yt(e);
  return re(t) ? t : {};
}
function Wt(e) {
  const t = Yt(e);
  return Array.isArray(t) ? t : [];
}
function Vs(e) {
  if (Array.isArray(e))
    return e.map((t) => Vs(t));
  if (re(e)) {
    const t = {};
    for (const [n, s] of Object.entries(e))
      t[n] = Vs(s);
    return t;
  }
  return e;
}
function Br(e) {
  if (!e || typeof e != "object") return {};
  const t = e.data;
  if (!re(t)) return {};
  const n = t.extensions;
  if (!re(n)) return {};
  const s = n[yt.extension];
  if (!re(s)) return {};
  const i = Yt(s[yt.variables]);
  return re(i) ? i : {};
}
function Zc(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!re(t)) return;
  const n = t.extensions;
  if (re(n))
    return n[Ur];
}
function Kr(e) {
  if (!re(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!re(t) || !re(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!re(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !re(n.map) || !re(e.modules)) return !1;
  const s = e.settings;
  return !(!re(s) || !re(s.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function ef(e) {
  const t = qr(e);
  return {
    id: hi(t.id) ?? "user",
    // 默认姓名保留 {{user}} 模板，由酒馆/上层按当前用户名替换；不把它当固定文字。
    name: Q(t.name, "{{user}}"),
    nickname: Q(t.nickname),
    avatar: Q(t.avatar),
    email: Q(t.email),
    bio: Q(t.bio),
    state: Q(t.state),
    phoneBg: Q(t.phoneBg),
    chatListBg: Q(t.chatListBg),
    font: Q(t.font),
    roleCode: Xc
  };
}
function tf(e) {
  const t = [];
  for (const n of Wt(e)) {
    if (!re(n)) continue;
    const s = t.length;
    t.push({
      id: hi(n.id) ?? `legacy-contact-${s + 1}`,
      name: Q(n.name),
      nickname: Q(n.nickname),
      avatar: Q(n.avatar),
      email: Q(n.email),
      chatBg: Q(n.chatBg),
      dynamicBg: Q(n.dynamicBg),
      onlineStyle: Q(n.onlineStyle),
      roleCode: Qc + s
    });
  }
  return t;
}
function oo(e) {
  const t = Yt(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function nf(e) {
  const t = [];
  for (const n of Wt(e)) {
    if (!re(n)) continue;
    const s = t.length;
    t.push({
      id: hi(n.id) ?? `legacy-group-${s + 1}`,
      name: Q(n.name),
      avatar: Q(n.avatar),
      mainMembers: oo(n.mainMembers),
      otherMembers: oo(n.otherMembers),
      description: Q(n.description),
      chatBg: Q(n.chatBg)
    });
  }
  return t;
}
function ro(e) {
  return Wt(e).filter((t) => typeof t == "string" && t !== "");
}
function sf(e) {
  const t = [];
  for (const n of Wt(e)) {
    if (!re(n)) continue;
    const s = Q(n.url);
    s && t.push({
      url: s,
      artist: Q(n.artist),
      title: Q(n.title)
    });
  }
  return t;
}
function of(e) {
  const t = [];
  for (const n of Wt(e)) {
    if (!re(n)) continue;
    const s = Q(n.name), i = Q(n.url);
    !s && !i || t.push({ name: s, url: i });
  }
  return t;
}
function Xn(e) {
  const t = [];
  for (const n of Wt(e)) {
    if (!re(n)) continue;
    const s = Q(n.name), i = Q(n.url);
    !s && !i || t.push({ name: s, url: i });
  }
  return t;
}
function rf(e) {
  const t = Xn(e[yt.stickers]), n = Xn(e[yt.stickerLibrary]), s = [], i = /* @__PURE__ */ new Set();
  for (const o of [...t, ...n]) {
    const r = `${o.name}\0${o.url}`;
    i.has(r) || (i.add(r), s.push(o));
  }
  return s;
}
function af(e) {
  const t = Yt(e);
  return re(t) ? Vs(t) : { name: "", districts: [] };
}
function lf(e, t) {
  return {
    backgrounds: ro(e.backgrounds),
    randomAvatars: ro(e.randomAvatars),
    music: sf(e.music),
    fonts: of(e.fonts),
    stickers: rf(t),
    map: af(e.map)
  };
}
function cf(e, t = Date.now()) {
  const n = Br(e), s = qr(n[yt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: ef(s.user),
      contacts: tf(s.characters),
      groups: nf(s.groups)
    },
    assets: lf(s, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function ff(e) {
  const t = Br(e), n = Yt(t[yt.phoneData]);
  return re(n) && Object.keys(n).length > 0 ? !0 : Xn(t[yt.stickers]).length > 0 || Xn(t[yt.stickerLibrary]).length > 0;
}
function Us(e) {
  const t = Zc(e);
  if (t != null) {
    if (!Kr(t))
      throw new Ls(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: cf(e),
    isNew: !0,
    source: ff(e) ? "legacy" : "empty"
  };
}
async function pf(e, t) {
  if (!e || typeof e != "object")
    throw new Ls("保存小手机数据失败：当前没有可保存的角色。");
  if (!Kr(t))
    throw new Ls("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, s = Date.now(), i = s > n ? s : n + 1, o = { ...t, updatedAt: i };
  await Jc(e, o), t.updatedAt = i;
  const r = re(e.data) ? e.data : {}, a = re(r.extensions) ? r.extensions : {};
  return a[Ur] = t, r.extensions = a, e.data = r, t;
}
function df(e, t = {}) {
  if (typeof e != "function") return () => {
  };
  const n = Array.isArray(t.events) && t.events.length > 0 ? t.events.filter((r) => typeof r == "string" && r !== "") : ["CHAT_CHANGED", "CHARACTER_EDITED"], s = [];
  for (const r of n)
    try {
      s.push(
        Jn(r, () => {
          let a = null;
          try {
            a = wn();
          } catch {
            a = null;
          }
          e(a);
        })
      );
    } catch (a) {
      console.warn(`[smallphone] 无法订阅酒馆事件 ${r}：`, a);
    }
  let i = !1;
  const o = () => {
    if (!i) {
      i = !0;
      for (const r of s.splice(0))
        try {
          r();
        } catch {
        }
    }
  };
  if (t.immediate) {
    let r = null;
    try {
      r = wn();
    } catch {
      r = null;
    }
    try {
      e(r);
    } catch (a) {
      console.error("[smallphone] onActiveCharacterChange 立即回调失败：", a);
    }
  }
  return o;
}
const E = /* @__PURE__ */ _n({
  ready: !1,
  visible: !1,
  error: null,
  savedAt: null,
  saving: !1,
  saveError: null,
  character: null,
  state: null,
  activeModule: null,
  activeConversation: null,
  initialized: !1
});
let mt = null, ft = null, As = !1;
function Qn(e) {
  return e instanceof Error ? e.message : String(e);
}
async function Yr() {
  if (!(E.initialized || As)) {
    As = !0;
    try {
      if (!Vr()) {
        E.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = wn();
      if (E.character = e, !e) {
        E.error = "当前没有选中角色卡，请先进到一张角色卡。", E.ready = !0, E.initialized = !0;
        return;
      }
      const t = Us(e);
      E.state = t.state, E.savedAt = t.state.updatedAt || null, E.error = null, E.ready = !0, E.initialized = !0, t.isNew && await ds(), mt == null || mt(), mt = df((n) => {
        var s;
        if (!n) {
          E.character = null, E.state = null, E.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((s = E.character) == null ? void 0 : s.avatar) && E.state) {
          if (!E.saving)
            try {
              const i = Us(n);
              i.source === "smallphone" && (E.state = i.state, E.character = n);
            } catch (i) {
              E.error = Qn(i);
            }
          return;
        }
        Wr(n);
      });
    } catch (e) {
      E.error = Qn(e), E.ready = !0, E.initialized = !0;
    } finally {
      As = !1;
    }
  }
}
async function Wr(e = wn()) {
  try {
    if (ft && (clearTimeout(ft), ft = null), E.character = e, E.error = null, E.activeModule = null, E.activeConversation = null, !e) {
      E.state = null, E.error = "当前没有选中角色卡。";
      return;
    }
    const t = Us(e);
    E.state = t.state, E.savedAt = t.state.updatedAt || null, E.saveError = null, t.isNew && await ds();
  } catch (t) {
    E.state = null, E.error = Qn(t);
  }
}
function Gr(e = 350) {
  ft && clearTimeout(ft), ft = setTimeout(() => {
    ft = null, ds();
  }, e);
}
async function ds() {
  const e = E.character, t = E.state;
  if (!e || !t) return !1;
  E.saving = !0;
  try {
    return await pf(/* @__PURE__ */ K(e), /* @__PURE__ */ K(t)), E.savedAt = t.updatedAt, E.saveError = null, !0;
  } catch (n) {
    return E.saveError = Qn(n), !1;
  } finally {
    E.saving = !1;
  }
}
function ao() {
  E.visible = !0, E.initialized || Yr();
}
function lo() {
  E.visible = !1;
}
function co(e) {
  E.activeModule = e, E.activeConversation = null;
}
function fo() {
  E.activeModule = null, E.activeConversation = null;
}
function uf() {
  ft && clearTimeout(ft), mt == null || mt(), mt = null;
}
const hf = 4, gf = 2, Jr = 1, mf = 65535, xf = 0, yf = 255, bf = 0, qs = 2e3, po = 2099;
class zt extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const vf = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, wf = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function xe(e) {
  return String(e).padStart(2, "0");
}
function _f(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function kf(e, t) {
  switch (t) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return _f(e) ? 29 : 28;
    default:
      return 0;
  }
}
function Xr(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > kf(e.year, e.month) ? `${e.year} 年 ${xe(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function uo(e, t, n, s) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new zt(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > s)
    throw new zt(`${e} 超出范围：${t}（允许 ${n}–${s}）`);
}
function $f(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new zt("日期时间无效：Invalid Date");
    return {
      year: e.getFullYear(),
      month: e.getMonth() + 1,
      day: e.getDate(),
      hour: e.getHours(),
      minute: e.getMinutes(),
      second: e.getSeconds()
    };
  }
  if (typeof e != "string")
    throw new zt(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = vf.exec(t);
  if (!n)
    throw new zt(
      `日期时间格式无效："${e}"（支持 YYYY-MM-DD HH:mm[:ss]、YYYY-MM-DDTHH:mm[:ss]、YYYY/MM/DD HH:mm[:ss]）`
    );
  return {
    year: Number(n[1]),
    month: Number(n[2]),
    day: Number(n[3]),
    hour: Number(n[4]),
    minute: Number(n[5]),
    second: n[6] === void 0 ? 0 : Number(n[6])
  };
}
function ho(e, t, n) {
  let s, i, o;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (s = e.dateTime, i = e.floor, o = e.roleCode) : (s = e, i = t, o = n), uo("楼层号 floor", i, Jr, mf), uo("角色编码 roleCode", o, xf, yf);
  const r = $f(s);
  if (r.year < qs || r.year > po)
    throw new zt(
      `年份 ${r.year} 超出范围：消息编号只保存年份后两位，仅支持 ${qs}–${po}`
    );
  const a = Xr(r);
  if (a !== null)
    throw new zt(`日期时间无效：${a}`);
  const l = i.toString(16).toUpperCase().padStart(hf, "0"), f = o.toString(16).toUpperCase().padStart(gf, "0"), p = xe(r.year % 100) + xe(r.month) + xe(r.day) + xe(r.hour) + xe(r.minute) + xe(r.second);
  return `${l}${p}${f}`;
}
function Bs(e) {
  if (typeof e != "string")
    return null;
  const t = wf.exec(e);
  if (!t)
    return null;
  const n = t[1], s = parseInt(n, 16);
  if (s < Jr)
    return null;
  const i = {
    year: qs + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (Xr(i) !== null)
    return null;
  const o = t[8], r = parseInt(o, 16), a = `${i.year}-${xe(i.month)}-${xe(i.day)} ${xe(i.hour)}:${xe(i.minute)}:${xe(i.second)}`, l = i.second === 0 ? `${xe(i.hour)}:${xe(i.minute)}` : `${xe(i.hour)}:${xe(i.minute)}:${xe(i.second)}`;
  return {
    id: e,
    floor: s,
    floorHex: n,
    year: i.year,
    month: i.month,
    day: i.day,
    hour: i.hour,
    minute: i.minute,
    second: i.second,
    dateTime: a,
    time: l,
    roleCode: r,
    roleHex: o,
    isSelf: r === bf
  };
}
function Sf(e) {
  return typeof e == "string" && Bs(e) !== null;
}
const Af = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Ef = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, Cf = /^[0-9A-Za-z]{18}$/, Tf = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, Mf = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function zf(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (g, $, S, k) => {
    var z;
    (z = t.onIssue) == null || z.call(t, { line: g, code: $, message: S, raw: k });
  }, s = e.split(/\r\n|\r|\n/), i = [];
  let o = null, r = null;
  for (let g = 0; g < s.length; g += 1) {
    const $ = s[g], S = g + 1, k = $.trim();
    if (k === "")
      continue;
    const z = Af.exec(k);
    if (z !== null) {
      const Ie = z[2].trim();
      if (r = null, Ie === "") {
        o = null, n(S, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", $);
        continue;
      }
      o = {
        kind: z[1] === "私聊" ? "private" : "group",
        conversationName: Ie,
        startLine: S
      };
      continue;
    }
    const D = k.split(/\s+/, 1)[0] ?? "";
    if (!Cf.test(D))
      continue;
    if (o === null) {
      n(S, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", $);
      continue;
    }
    const O = Ef.exec(k);
    if (O === null) {
      n(S, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", $);
      continue;
    }
    const L = O[1], q = Bs(L);
    if (q === null) {
      n(S, "invalid-id", `消息编号无效：${L}`, $);
      continue;
    }
    const se = Number(O[2]), N = Number(O[3]), F = O[4] === void 0 ? 0 : Number(O[4]);
    if (se !== q.hour || N !== q.minute || F !== q.second) {
      n(
        S,
        "time-mismatch",
        `显示时间 ${String(se).padStart(2, "0")}:${String(N).padStart(2, "0")}:${String(F).padStart(2, "0")} 与编号中的时间 ${q.dateTime} 不一致`,
        $
      );
      continue;
    }
    const P = O[5].trim();
    let ve, pe;
    if (o.kind === "group") {
      const Ie = /^(\S+)\s+(\S.*)$/.exec(P);
      if (Ie === null || Ie[1].startsWith("@")) {
        n(S, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", $);
        continue;
      }
      ve = Ie[1], pe = Ie[2].trim();
    } else
      ve = o.conversationName, pe = P;
    const ie = {
      kind: o.kind,
      conversationName: o.conversationName,
      sender: ve,
      text: pe,
      decoded: q,
      line: S,
      raw: $
    };
    r === null && (r = {
      kind: o.kind,
      conversationName: o.conversationName,
      startLine: o.startLine,
      messages: []
    }, i.push(r)), r.messages.push(ie);
  }
  const a = /* @__PURE__ */ new Map();
  for (const g of i)
    for (const $ of g.messages)
      a.has($.decoded.id) || a.set($.decoded.id, $.sender);
  const l = /* @__PURE__ */ new Map(), f = (g) => {
    var z;
    const $ = a.get(g);
    if ($ !== void 0)
      return $;
    if (l.has(g))
      return l.get(g) ?? null;
    const S = (z = t.resolveSender) == null ? void 0 : z.call(t, g), k = typeof S == "string" && S.trim() !== "" ? S.trim() : null;
    return l.set(g, k), k;
  }, p = (g) => {
    const { text: $, line: S, raw: k } = g, z = [], D = /* @__PURE__ */ new Set(), O = $.replace(Tf, (pe, ie) => (Bs(ie) === null ? n(S, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${ie}`, k) : D.has(ie) || (D.add(ie), z.push(ie)), " ".repeat(pe.length))), L = [], q = /* @__PURE__ */ new Set();
    for (const pe of O.matchAll(Mf)) {
      const ie = pe[1];
      q.has(ie) || (q.add(ie), L.push(ie));
    }
    const se = /* @__PURE__ */ new Map();
    for (const pe of z) {
      const ie = f(pe);
      ie !== null && se.set(pe, ie);
    }
    const N = z[0] ?? null, F = N === null ? null : se.get(N) ?? null, P = [...L], ve = new Set(P);
    for (const pe of z) {
      const ie = se.get(pe);
      ie !== void 0 && !ve.has(ie) && (ve.add(ie), P.push(ie));
    }
    return { quotedId: N, quotedIds: z, quotedSender: F, mentions: L, mentionedNames: P };
  }, h = [];
  for (const g of i) {
    const $ = {
      kind: g.kind,
      conversationName: g.conversationName,
      messages: [],
      startLine: g.startLine
    };
    for (const S of g.messages) {
      const k = p(S);
      $.messages.push({
        ...S.decoded,
        kind: S.kind,
        conversationName: S.conversationName,
        sender: S.sender,
        text: S.text,
        quotedId: k.quotedId,
        quotedIds: k.quotedIds,
        quotedSender: k.quotedSender,
        mentions: k.mentions,
        mentionedNames: k.mentionedNames,
        line: S.line
      });
    }
    h.push($);
  }
  return { blocks: h };
}
function Nf(e, t = {}) {
  const { blocks: n } = zf(e, t), s = [];
  for (const i of n)
    for (const o of i.messages)
      s.push(o);
  return s;
}
function Ut(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Es(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Qr(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function Zr(e) {
  return !Ut(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: Es(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: Es(e.mentions),
    mentionedNames: Es(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode
  };
}
function If(e) {
  return {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: e.quotedId,
    quotedIds: [...e.quotedIds],
    quotedSender: e.quotedSender,
    mentions: [...e.mentions],
    mentionedNames: [...e.mentionedNames],
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode
  };
}
function Cs(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function jf(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && Cs(e.quotedIds, t.quotedIds) && Cs(e.mentions, t.mentions) && Cs(e.mentionedNames, t.mentionedNames);
}
function ea() {
  var n;
  const e = (n = E.state) == null ? void 0 : n.modules;
  if (!Ut(e)) return [];
  const t = e.messages;
  return !Ut(t) || !Array.isArray(t.records) ? [] : t.records;
}
function Of() {
  const e = E.state;
  if (!e) return null;
  Ut(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (Ut(n) && Array.isArray(n.records))
    return n;
  const s = { records: [] };
  return t.messages = s, s;
}
function gi() {
  const e = ea();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const s = Zr(n);
    s !== null && t.set(s.id, s);
  }
  return [...t.values()].sort(Qr);
}
function Rf(e, t) {
  return gi().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function Ts(e, t) {
  return `${e}:${t}`;
}
function Df() {
  var r;
  const e = (r = E.state) == null ? void 0 : r.profile, t = gi(), n = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const a of t) {
    const l = Ts(a.kind, a.conversationName);
    n.set(l, a), s.set(l, (s.get(l) ?? 0) + 1);
  }
  const i = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = Ts("private", l);
    i.push({
      key: f,
      kind: "private",
      name: l,
      title: typeof a.nickname == "string" && a.nickname || a.name || "未命名联系人",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(f) ?? null,
      messageCount: s.get(f) ?? 0
    });
  }
  const o = [];
  for (const a of (e == null ? void 0 : e.groups) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.name == "string" ? a.name : "", f = Ts("group", l);
    o.push({
      key: f,
      kind: "group",
      name: l,
      title: l || "未命名群聊",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(f) ?? null,
      messageCount: s.get(f) ?? 0
    });
  }
  return { private: i, group: o };
}
function jn() {
  return { parsed: 0, added: 0, updated: 0 };
}
function Fn(e) {
  if (typeof e != "string" || e.trim() === "" || !E.state) return jn();
  const t = /* @__PURE__ */ new Map();
  for (const r of ea()) {
    const a = Zr(r);
    a !== null && t.set(a.id, a);
  }
  const n = Nf(e, {
    resolveSender: (r) => {
      var a;
      return ((a = t.get(r)) == null ? void 0 : a.sender) ?? null;
    }
  });
  if (n.length === 0) return jn();
  const s = Of();
  if (!s) return jn();
  let i = 0, o = 0;
  for (const r of n) {
    const a = If(r), l = t.get(a.id);
    if (l === void 0) {
      t.set(a.id, a), i += 1;
      continue;
    }
    const f = {
      ...l,
      ...a,
      quotedIds: [...a.quotedIds],
      mentions: [...a.mentions],
      mentionedNames: [...a.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: a.quotedId !== null ? a.quotedSender ?? l.quotedSender : null
    };
    jf(l, f) || (t.set(a.id, f), o += 1);
  }
  for (const [r, a] of t) {
    if (a.quotedId === null || a.quotedSender !== null) continue;
    const l = t.get(a.quotedId);
    l !== void 0 && l.sender !== "" && (t.set(r, { ...a, quotedSender: l.sender }), o += 1);
  }
  return i === 0 && o === 0 ? { parsed: n.length, added: 0, updated: 0 } : (s.records = [...t.values()].sort(Qr), Gr(), { parsed: n.length, added: i, updated: o });
}
function Hn(e) {
  return !Ut(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function ta() {
  try {
    const e = Kt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const go = 30;
function Ks(e = go) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!E.state) return t;
  const n = ta();
  if (n.length === 0) return t;
  const s = Number.isFinite(e) && e > 0 ? Math.floor(e) : go, i = [];
  for (let o = n.length - 1; o >= 0 && i.length < s; o -= 1) {
    const r = n[o];
    Hn(r) && i.push(r);
  }
  i.reverse();
  for (const o of i) {
    t.scanned += 1;
    const r = Fn(o.mes);
    t.parsed += r.parsed, t.added += r.added, t.updated += r.updated;
  }
  return t;
}
function Pf(e) {
  for (const n of e)
    if (Hn(n)) return Fn(n.mes);
  const t = ta();
  for (const n of e) {
    let s = null;
    if (typeof n == "number" && Number.isInteger(n) ? s = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (s = Number(n.trim())), s === null || s < 0 || s >= t.length) continue;
    const i = t[s];
    if (Hn(i)) return Fn(i.mes);
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const s = t[n];
    if (Hn(s)) return Fn(s.mes);
  }
  return null;
}
const Ff = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let na = [];
function Hf() {
  mo();
  const e = [];
  for (const t of Ff)
    try {
      e.push(
        Jn(t, (...n) => {
          try {
            Pf(n);
          } catch (s) {
            console.warn(`[小手机] 处理 ${t} 事件失败：`, s);
          }
        })
      );
    } catch (n) {
      console.warn(`[小手机] 无法订阅酒馆事件 ${t}：`, n);
    }
  try {
    e.push(
      Jn("CHAT_CHANGED", () => {
        try {
          Ks();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return na = e, mo;
}
function mo() {
  for (const e of na.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const gt = /* @__PURE__ */ new Map(), qt = /* @__PURE__ */ _n([]);
function Lf(e, t) {
  return qt.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function Vf() {
  qt.splice(0, qt.length);
}
function xo(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function Uf(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const r = Kt();
    t = Array.isArray(r.chat) ? r.chat.length : 0;
  } catch {
    t = 0;
  }
  const s = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let i = e.getTime(), o = ho({ dateTime: new Date(i), floor: s, roleCode: 0 });
  for (let r = 0; r < 120 && (gt.has(o) || qt.some((l) => l.id === o)); r += 1)
    i += 1e3, o = ho({ dateTime: new Date(i), floor: s, roleCode: 0 });
  return o;
}
function qf(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function sa(e, t) {
  let n = !1;
  try {
    const i = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
    i && typeof i.set == "function" && (i.set.call(e, t), n = !0);
  } catch {
    n = !1;
  }
  n || (e.value = t);
  let s;
  try {
    s = new InputEvent("input", { bubbles: !0, inputType: "insertText", data: t });
  } catch {
    s = new Event("input", { bubbles: !0 });
  }
  e.dispatchEvent(s), e.dispatchEvent(new Event("change", { bubbles: !0 }));
}
function Bf(e, t, n) {
  const s = typeof n == "string" ? n.replace(/\r\n/g, `
`).replace(/\r/g, `
`).trim() : "";
  if (s === "") return { ok: !1, error: "请输入消息内容。" };
  if (typeof t != "string" || t.trim() === "")
    return { ok: !1, error: "当前会话无效，请返回聊天列表重新进入。" };
  if (typeof document > "u")
    return { ok: !1, error: "当前环境无法访问酒馆输入栏。" };
  const i = document.querySelector("#send_textarea");
  if (!i)
    return { ok: !1, error: "找不到酒馆输入栏（#send_textarea），请确认已在酒馆聊天界面后重试。" };
  let o;
  try {
    o = Uf(/* @__PURE__ */ new Date());
  } catch (l) {
    return { ok: !1, error: `生成消息编号失败：${xo(l)}` };
  }
  const r = Date.now();
  gt.set(o, { id: o, kind: e, conversationName: t, text: s, createdAt: r });
  const a = 100;
  for (; gt.size > a; ) {
    const l = gt.keys().next().value;
    if (l === void 0) break;
    gt.delete(l);
  }
  try {
    sa(i, o);
  } catch (l) {
    return gt.delete(o), { ok: !1, error: `无法写入酒馆输入栏：${xo(l)}` };
  }
  return qt.push({
    id: o,
    kind: e,
    conversationName: t,
    text: s,
    createdAt: r,
    status: "pending"
  }), { ok: !0, id: o };
}
function mi(e) {
  if (!e || typeof e.value != "string") return !1;
  const n = e.value.trim();
  if (n === "") return !1;
  const s = gt.get(n);
  if (s === void 0) return !1;
  const i = qf(s);
  sa(e, i), gt.delete(n);
  const o = qt.find((r) => r.id === n);
  return o && (o.status = "expanded"), !0;
}
function Kf(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function yo(e) {
  if (Kf(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    mi(n);
  } catch (s) {
    console.warn("[小手机] 展开预发送消息失败（click）：", s);
  }
}
function bo(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      mi(n);
    } catch (s) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", s);
    }
}
function vo(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      mi(n);
    } catch (s) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", s);
    }
}
let pn = null;
function Yf() {
  return Wf(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", yo, !0), document.addEventListener("keydown", bo, !0), document.addEventListener("submit", vo, !0), pn = () => {
    document.removeEventListener("click", yo, !0), document.removeEventListener("keydown", bo, !0), document.removeEventListener("submit", vo, !0), pn = null;
  }, pn);
}
function Wf() {
  const e = pn;
  pn = null, e && e();
}
const Gf = /* @__PURE__ */ ae({
  __name: "PhoneFab",
  setup(e) {
    return (t, n) => (b(), w("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: n[0] || (n[0] = //@ts-ignore
      (...s) => oe(ao) && oe(ao)(...s))
    }, [...n[1] || (n[1] = [
      d("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1),
      d("span", { class: "sp-fab-label" }, "小手机", -1)
    ])]));
  }
}), dn = [
  { id: "messages", title: "消息", icon: "💬", order: 10 },
  { id: "forum", title: "论坛", icon: "🗣️", order: 20 },
  { id: "dynamic", title: "动态", icon: "✨", order: 30 },
  { id: "map", title: "地图", icon: "🗺️", order: 40 },
  { id: "music", title: "音乐", icon: "🎵", order: 50 },
  { id: "live", title: "直播", icon: "📺", order: 60 },
  { id: "camera", title: "相机", icon: "📷", order: 70 },
  { id: "calendar", title: "日历", icon: "📅", order: 80 },
  { id: "diary", title: "日记", icon: "📔", order: 90 },
  { id: "utility", title: "辅助功能", icon: "🎛️", order: 100 },
  { id: "message-manager", title: "消息管理", icon: "🗂️", order: 110 },
  { id: "prompts", title: "提示词", icon: "📜", order: 120 },
  { id: "phone", title: "电话", icon: "📞", order: 130 },
  { id: "email", title: "邮箱", icon: "✉️", order: 140 },
  { id: "browser", title: "浏览器", icon: "🌐", order: 150 },
  { id: "settings", title: "设置", icon: "⚙️", order: 160 }
];
dn.map((e) => e.id);
const Jf = 26;
function Xf(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function ia(e, t = Jf) {
  const n = Xf(e);
  if (n === "") return "（无正文）";
  const s = Array.from(n);
  return s.length <= t ? n : `${s.slice(0, t).join("")}…`;
}
const Qf = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function Zf(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(Qf, (i, o) => Sf(o) ? (t = !0, "") : i);
  return t ? n.split(`
`).map((i) => i.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function xi(e) {
  const t = Zf(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function ep(e, t, n) {
  return n ? `回复 ${n.sender}：${ia(xi(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function tp(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (s) => String(s).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function wo(e) {
  if (!e) return "暂无消息";
  const t = ia(xi(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const np = ["src"], sp = {
  key: 1,
  class: "sp-avatar-initial"
}, un = /* @__PURE__ */ ae({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ Re(!1);
    Ze(
      () => t.src,
      () => {
        n.value = !1;
      }
    );
    const s = B(() => t.src !== "" && !n.value), i = B(() => Array.from((t.name ?? "").trim())[0] ?? "?"), o = B(() => {
      let r = 0;
      for (const a of t.name ?? "")
        r = r * 31 + a.codePointAt(0) >>> 0;
      return r % 6;
    });
    return (r, a) => (b(), w("span", {
      class: Ht(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + o.value]]),
      "aria-hidden": "true"
    }, [
      s.value ? (b(), w("img", {
        key: 0,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onError: a[0] || (a[0] = (l) => n.value = !0)
      }, null, 40, np)) : (b(), w("span", sp, C(i.value), 1))
    ], 2));
  }
}), ip = ["data-conversation-kind", "data-conversation-name"], op = { class: "sp-chat-header" }, rp = { class: "sp-chat-identity" }, ap = { class: "sp-chat-identity-text" }, lp = {
  class: "sp-chat-name",
  "data-sp-test": "chat-title"
}, cp = { class: "sp-chat-kind" }, fp = ["aria-label"], pp = {
  key: 0,
  class: "sp-chat-empty",
  "data-sp-test": "chat-empty"
}, dp = {
  class: "sp-chat-empty-icon",
  "aria-hidden": "true"
}, up = { class: "sp-chat-empty-title" }, hp = { class: "sp-chat-empty-hint" }, gp = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], mp = { class: "sp-msg-main" }, xp = { class: "sp-msg-meta" }, yp = {
  key: 0,
  class: "sp-msg-sender",
  "data-sp-test": "message-sender"
}, bp = ["datetime"], vp = { class: "sp-msg-bubble" }, wp = ["data-quoted-id", "title"], _p = { class: "sp-quote-text" }, kp = {
  class: "sp-msg-text",
  "data-sp-test": "message-text"
}, $p = ["data-message-id", "data-local-status", "title"], Sp = { class: "sp-msg-main" }, Ap = { class: "sp-msg-meta sp-msg-meta--out" }, Ep = { class: "sp-msg-status" }, Cp = { class: "sp-msg-time" }, Tp = { class: "sp-msg-bubble sp-msg-bubble--out" }, Mp = {
  class: "sp-msg-text",
  "data-sp-test": "local-message-text"
}, zp = { class: "sp-composer" }, Np = {
  key: 0,
  class: "sp-composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, Ip = { class: "sp-composer-row" }, jp = ["disabled"], Op = /* @__PURE__ */ ae({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = B(() => n.conversation.kind === "group"), o = B(() => Rf(n.conversation.kind, n.conversation.name)), r = B(() => Lf(n.conversation.kind, n.conversation.name)), a = B(() => {
      var N;
      return ((N = E.state) == null ? void 0 : N.profile.contacts) ?? [];
    }), l = B(() => {
      var N;
      return ((N = E.state) == null ? void 0 : N.profile.user.avatar) ?? "";
    }), f = B(() => {
      const N = /* @__PURE__ */ new Map();
      for (const F of gi()) N.set(F.id, F);
      return N;
    }), p = /* @__PURE__ */ Re(""), h = /* @__PURE__ */ Re(null), g = /* @__PURE__ */ Re(null), $ = /* @__PURE__ */ Re(null), S = B(() => p.value.trim().length > 0), k = B(() => i.value ? "群里还没有消息" : "还没有收到消息");
    function z(N) {
      if (N.kind === "private") return n.conversation.avatar;
      const F = a.value.find(
        (P) => P.nickname === N.sender || P.name === N.sender
      );
      return (F == null ? void 0 : F.avatar) ?? "";
    }
    function D(N) {
      return N.quotedId ? ep(N.quotedId, N.quotedSender, f.value.get(N.quotedId)) : "";
    }
    function O() {
      const N = $.value;
      N && (N.scrollTop = N.scrollHeight);
    }
    function L() {
      const N = g.value;
      if (!N) return;
      N.style.height = "auto";
      const F = Math.min(Math.max(N.scrollHeight, 38), 96);
      N.style.height = `${F}px`;
    }
    function q() {
      h.value !== null && (h.value = null), L();
    }
    function se() {
      if (!S.value) return;
      const N = Bf(n.conversation.kind, n.conversation.name, p.value);
      if (!N.ok) {
        h.value = N.error ?? "发送失败，请稍后重试。";
        return;
      }
      p.value = "", h.value = null, Rn(() => {
        var F;
        L(), O(), (F = g.value) == null || F.focus();
      });
    }
    return fi(() => {
      Rn(() => {
        O(), L();
      });
    }), Ze(
      () => [o.value.length, r.value.length],
      async () => {
        await Rn(), O();
      }
    ), (N, F) => (b(), w("div", {
      class: "sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      d("header", op, [
        d("button", {
          type: "button",
          class: "sp-chat-back",
          "data-sp-test": "chat-back",
          "aria-label": "返回聊天列表",
          title: "返回聊天列表",
          onClick: F[0] || (F[0] = (P) => s("back"))
        }, [...F[2] || (F[2] = [
          d("span", { "aria-hidden": "true" }, "‹", -1),
          Nt(" 消息 ", -1)
        ])]),
        d("div", rp, [
          he(un, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "sm"
          }, null, 8, ["src", "name"]),
          d("div", ap, [
            d("span", lp, C(e.conversation.title), 1),
            d("span", cp, C(i.value ? "群聊" : "私聊"), 1)
          ])
        ]),
        F[3] || (F[3] = d("span", {
          class: "sp-chat-header-spacer",
          "aria-hidden": "true"
        }, null, -1))
      ]),
      d("div", {
        ref_key: "scrollerRef",
        ref: $,
        class: "sp-chat-messages",
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        o.value.length === 0 && r.value.length === 0 ? (b(), w("div", pp, [
          d("div", dp, C(i.value ? "👥" : "🕊️"), 1),
          d("p", up, C(k.value), 1),
          d("p", hp, C(i.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : fe("", !0),
        (b(!0), w(ee, null, Ne(o.value, (P) => (b(), w("div", {
          key: P.id,
          class: "sp-msg sp-msg--in",
          "data-sp-test": "message",
          "data-message-id": P.id,
          "data-conversation-kind": P.kind,
          "data-sender": P.sender,
          "data-raw-text": P.text,
          title: "消息编号：" + P.id
        }, [
          he(un, {
            src: z(P),
            name: P.sender,
            size: "md"
          }, null, 8, ["src", "name"]),
          d("div", mp, [
            d("div", xp, [
              i.value ? (b(), w("span", yp, C(P.sender), 1)) : fe("", !0),
              d("time", {
                class: "sp-msg-time",
                datetime: P.dateTime
              }, C(P.time), 9, bp)
            ]),
            d("div", vp, [
              P.quotedId ? (b(), w("div", {
                key: 0,
                class: "sp-quote",
                "data-sp-test": "quote",
                "data-quoted-id": P.quotedId,
                title: "引用编号：" + P.quotedId
              }, [
                F[4] || (F[4] = d("span", {
                  class: "sp-quote-icon",
                  "aria-hidden": "true"
                }, "↩", -1)),
                d("span", _p, C(D(P)), 1)
              ], 8, wp)) : fe("", !0),
              d("div", kp, C(oe(xi)(P.text)), 1)
            ])
          ])
        ], 8, gp))), 128)),
        (b(!0), w(ee, null, Ne(r.value, (P) => (b(), w("div", {
          key: "local-" + P.id,
          class: "sp-msg sp-msg--out",
          "data-sp-test": "local-message",
          "data-message-id": P.id,
          "data-local-status": P.status,
          title: "消息编号：" + P.id
        }, [
          he(un, {
            src: l.value,
            name: "我",
            size: "md"
          }, null, 8, ["src"]),
          d("div", Sp, [
            d("div", Ap, [
              F[5] || (F[5] = d("span", { class: "sp-msg-sender" }, "我", -1)),
              d("span", Ep, C(P.status === "pending" ? "待发送" : "已展开到酒馆"), 1),
              d("time", Cp, C(oe(tp)(P.createdAt)), 1)
            ]),
            d("div", Tp, [
              d("div", Mp, C(P.text), 1)
            ]),
            F[6] || (F[6] = d("div", { class: "sp-local-note" }, "本机气泡 · 不写入手机消息总账、不保存到角色卡", -1))
          ])
        ], 8, $p))), 128))
      ], 8, fp),
      d("footer", zp, [
        h.value ? (b(), w("div", Np, " ⚠️ " + C(h.value), 1)) : fe("", !0),
        d("div", Ip, [
          ol(d("textarea", {
            ref_key: "inputRef",
            ref: g,
            "onUpdate:modelValue": F[1] || (F[1] = (P) => p.value = P),
            class: "sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "输入消息…（Enter 换行）",
            "aria-label": "输入消息",
            title: "Enter 换行；点「发送」把消息放进预发送队列",
            onInput: q
          }, null, 544), [
            [Rc, p.value]
          ]),
          d("button", {
            type: "button",
            class: "sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            disabled: !S.value,
            onClick: se
          }, "发送", 8, jp)
        ])
      ])
    ], 8, ip));
  }
}), Rp = {
  class: "sp-conversations",
  "data-sp-test": "conversation-list"
}, Dp = {
  class: "sp-conversation-section",
  "aria-label": "私聊会话"
}, Pp = { class: "sp-section-title" }, Fp = { class: "sp-section-count" }, Hp = {
  key: 0,
  class: "sp-section-empty",
  "data-sp-test": "no-contacts"
}, Lp = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], Vp = { class: "sp-conversation-main" }, Up = { class: "sp-conversation-top" }, qp = { class: "sp-conversation-name" }, Bp = {
  key: 0,
  class: "sp-conversation-time"
}, Kp = {
  class: "sp-conversation-section",
  "aria-label": "群聊会话"
}, Yp = { class: "sp-section-title" }, Wp = { class: "sp-section-count" }, Gp = {
  key: 0,
  class: "sp-section-empty",
  "data-sp-test": "no-groups"
}, Jp = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], Xp = { class: "sp-conversation-main" }, Qp = { class: "sp-conversation-top" }, Zp = { class: "sp-conversation-name" }, ed = {
  key: 0,
  class: "sp-conversation-time"
}, td = /* @__PURE__ */ ae({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, s = B(() => Df());
    return (i, o) => (b(), w("div", Rp, [
      d("section", Dp, [
        d("h3", Pp, [
          o[0] || (o[0] = Nt(" 私聊 ", -1)),
          d("span", Fp, C(s.value.private.length), 1)
        ]),
        s.value.private.length === 0 ? (b(), w("p", Hp, " 还没有联系人。角色卡里内置的角色会显示在这里。 ")) : fe("", !0),
        (b(!0), w(ee, null, Ne(s.value.private, (r) => (b(), w("button", {
          key: r.key,
          type: "button",
          class: "sp-conversation",
          "data-sp-test": "conversation",
          "data-conversation-kind": r.kind,
          "data-conversation-name": r.name,
          "aria-label": "打开与" + r.title + "的聊天",
          onClick: (a) => n("select", r)
        }, [
          he(un, {
            src: r.avatar,
            name: r.title,
            size: "lg"
          }, null, 8, ["src", "name"]),
          d("span", Vp, [
            d("span", Up, [
              d("span", qp, C(r.title), 1),
              r.latest ? (b(), w("time", Bp, C(r.latest.time), 1)) : fe("", !0)
            ]),
            d("span", {
              class: Ht(["sp-conversation-preview", { "sp-conversation-preview--empty": !r.latest }])
            }, C(oe(wo)(r.latest)), 3)
          ])
        ], 8, Lp))), 128))
      ]),
      d("section", Kp, [
        d("h3", Yp, [
          o[1] || (o[1] = Nt(" 群聊 ", -1)),
          d("span", Wp, C(s.value.group.length), 1)
        ]),
        s.value.group.length === 0 ? (b(), w("p", Gp, " 还没有群聊。角色卡里内置的群会显示在这里。 ")) : fe("", !0),
        (b(!0), w(ee, null, Ne(s.value.group, (r) => (b(), w("button", {
          key: r.key,
          type: "button",
          class: "sp-conversation",
          "data-sp-test": "conversation",
          "data-conversation-kind": r.kind,
          "data-conversation-name": r.name,
          "aria-label": "打开群聊" + r.title,
          onClick: (a) => n("select", r)
        }, [
          he(un, {
            src: r.avatar,
            name: r.title,
            size: "lg"
          }, null, 8, ["src", "name"]),
          d("span", Xp, [
            d("span", Qp, [
              d("span", Zp, C(r.title), 1),
              r.latest ? (b(), w("time", ed, C(r.latest.time), 1)) : fe("", !0)
            ]),
            d("span", {
              class: Ht(["sp-conversation-preview", { "sp-conversation-preview--empty": !r.latest }])
            }, C(oe(wo)(r.latest)), 3)
          ])
        ], 8, Jp))), 128))
      ])
    ]));
  }
}), nd = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, sd = /* @__PURE__ */ ae({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ Re(null);
    Ze(
      () => E.state,
      (i, o) => {
        i !== o && (t.value = null);
      }
    );
    function n(i) {
      t.value = i;
    }
    function s() {
      t.value = null;
    }
    return (i, o) => (b(), w("div", nd, [
      t.value ? (b(), vt(Op, {
        key: t.value.key,
        conversation: t.value,
        onBack: s
      }, null, 8, ["conversation"])) : (b(), vt(td, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), id = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: sd
}, od = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, rd = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", od, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), ad = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: rd
}, ld = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, cd = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", ld, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), fd = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: cd
}, oa = ["name", "title", "label", "place", "location"], pd = ["description", "desc", "intro", "summary", "note"], ra = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function Zn(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function aa(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ys(e, t) {
  for (const n of t) {
    const s = aa(e[n]);
    if (s) return s;
  }
  return "";
}
function la(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const s of e) {
    if (typeof s == "string") {
      const o = s.trim();
      o && n.push(o);
      continue;
    }
    if (!Zn(s)) continue;
    const i = Ys(s, oa);
    i && n.push(i);
    for (const o of ra)
      Array.isArray(s[o]) && n.push(...la(s[o], t + 1));
  }
  return n;
}
function dd(e) {
  for (const t of ra)
    if (Array.isArray(e[t])) return la(e[t], 0);
  return [];
}
function ud(e) {
  if (!Zn(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function hd(e) {
  const t = Zn(e) ? aa(e.name) : "", n = [];
  for (const s of ud(e)) {
    if (typeof s == "string") {
      const r = s.trim();
      r && n.push({ key: `place-${n.length}`, name: r, description: "", subPlaces: [] });
      continue;
    }
    if (!Zn(s)) continue;
    const i = Ys(s, oa), o = dd(s);
    !i && o.length === 0 || n.push({
      key: `place-${n.length}`,
      name: i || "未命名地点",
      description: Ys(s, pd),
      subPlaces: o
    });
  }
  return { mapName: t, places: n };
}
const gd = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, md = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, xd = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, yd = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, bd = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, vd = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, wd = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, _d = { style: { "min-width": "0", flex: "1 1 auto" } }, kd = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, $d = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, Sd = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, Ad = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, Ed = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Cd = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Td = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    const t = B(() => {
      var o, r;
      return hd(((r = (o = E.state) == null ? void 0 : o.assets) == null ? void 0 : r.map) ?? null);
    }), n = B(() => t.value.mapName), s = B(() => t.value.places), i = B(() => E.state !== null);
    return (o, r) => (b(), w("div", gd, [
      d("div", md, [
        n.value ? (b(), w("section", xd, [
          r[0] || (r[0] = d("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            d("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            d("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          d("div", yd, C(n.value), 1),
          d("div", bd, C(s.value.length > 0 ? `共 ${s.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : fe("", !0),
        s.value.length > 0 ? (b(), w(ee, { key: 1 }, [
          d("div", vd, [
            r[1] || (r[1] = d("span", null, "地区", -1)),
            d("span", null, "共 " + C(s.value.length) + " 个", 1)
          ]),
          (b(!0), w(ee, null, Ne(s.value, (a) => (b(), w("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            d("div", wd, [
              r[2] || (r[2] = d("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              d("div", _d, [
                d("div", kd, C(a.name), 1),
                a.description ? (b(), w("div", $d, C(a.description), 1)) : fe("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (b(), w("div", Sd, [
              r[3] || (r[3] = d("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              d("div", Ad, [
                (b(!0), w(ee, null, Ne(a.subPlaces, (l, f) => (b(), w("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, C(l), 1))), 128))
              ])
            ])) : fe("", !0)
          ]))), 128)),
          r[4] || (r[4] = d("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (b(), w("div", Ed, [
          r[5] || (r[5] = d("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          r[6] || (r[6] = d("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          d("div", Cd, C(i.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Md = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: Td
}, zd = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Nd = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Id = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, jd = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Od = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Rd = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, Dd = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, Pd = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, Fd = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, Hd = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, Ld = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Vd = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, Ud = ["aria-pressed", "aria-label", "onClick"], qd = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, Bd = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Kd = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Yd = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, Wd = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, Gd = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Jd = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Xd = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    const t = B(() => {
      var D, O;
      const k = (O = (D = E.state) == null ? void 0 : D.assets) == null ? void 0 : O.music;
      if (!Array.isArray(k)) return [];
      const z = [];
      for (const L of k) {
        if (!L || typeof L != "object") continue;
        const q = typeof L.url == "string" ? L.url.trim() : "";
        if (!q) continue;
        const se = typeof L.title == "string" && L.title.trim() ? L.title.trim() : "未命名曲目", N = typeof L.artist == "string" && L.artist.trim() ? L.artist.trim() : "未知歌手";
        z.push({ index: z.length, title: se, artist: N, url: q });
      }
      return z;
    }), n = B(() => t.value.length), s = B(() => E.state !== null), i = /* @__PURE__ */ Re(null), o = /* @__PURE__ */ Re(!1), r = /* @__PURE__ */ Re(""), a = B(() => {
      const k = i.value;
      return k === null ? null : t.value.find((z) => z.index === k) ?? null;
    }), l = B(() => a.value ? r.value ? r.value : o.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, p = 0;
    function h() {
      if (!f) return;
      const k = f;
      f = null, k.onended = null, k.onerror = null;
      try {
        k.pause();
      } catch {
      }
      try {
        k.removeAttribute("src"), k.load();
      } catch {
      }
    }
    function g() {
      p += 1, h(), i.value = null, o.value = !1, r.value = "";
    }
    async function $(k) {
      if (typeof Audio > "u") {
        o.value = !1, r.value = "当前环境不支持音频播放。";
        return;
      }
      const z = ++p, D = new Audio(k.url);
      D.onended = () => {
        z === p && (o.value = !1, r.value = "已播放完毕");
      }, D.onerror = () => {
        z === p && (o.value = !1, r.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = D;
      try {
        const O = D.play();
        if (O && typeof O.then == "function" && await O, z !== p) {
          try {
            D.pause();
          } catch {
          }
          return;
        }
        o.value = !0;
      } catch {
        if (z !== p) return;
        o.value = !1, r.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function S(k) {
      const z = t.value.find((D) => D.index === k);
      if (z) {
        if (i.value === k && f && o.value) {
          try {
            f.pause();
          } catch {
          }
          o.value = !1, r.value = "";
          return;
        }
        h(), p += 1, i.value = k, o.value = !1, r.value = "", $(z);
      }
    }
    return Ze(t, (k) => {
      i.value !== null && !k.some((z) => z.index === i.value) && g();
    }), Ze(() => E.state, () => g()), ur(() => g()), pi(() => g()), (k, z) => (b(), w("div", zd, [
      d("div", Nd, [
        n.value > 0 ? (b(), w(ee, { key: 0 }, [
          d("div", Id, [
            z[0] || (z[0] = d("span", null, "内置音乐", -1)),
            d("span", null, "共 " + C(n.value) + " 首", 1)
          ]),
          d("section", jd, [
            d("div", Od, [
              z[1] || (z[1] = d("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              o.value ? (b(), w("span", Rd, "正在播放")) : fe("", !0)
            ]),
            a.value ? (b(), w("div", Dd, C(a.value.title), 1)) : (b(), w("div", Pd, "未选择曲目")),
            a.value ? (b(), w("div", Fd, C(a.value.artist), 1)) : fe("", !0),
            d("div", Hd, C(l.value), 1)
          ]),
          d("div", Ld, [
            z[2] || (z[2] = d("span", null, "全部曲目", -1)),
            d("span", null, C(n.value) + " 首 · 点击播放", 1)
          ]),
          d("div", Vd, [
            (b(!0), w(ee, null, Ne(t.value, (D) => (b(), w("button", {
              key: D.index,
              type: "button",
              "aria-pressed": i.value === D.index && o.value,
              "aria-label": `${i.value === D.index && o.value ? "暂停" : "播放"} ${D.title} - ${D.artist}`,
              style: ct([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, i.value === D.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (O) => S(D.index)
            }, [
              d("span", qd, C(i.value === D.index && o.value ? "⏸" : "▶"), 1),
              d("span", Bd, [
                d("span", Kd, C(D.title), 1),
                d("span", Yd, C(D.artist), 1)
              ]),
              d("span", Wd, C(i.value === D.index && o.value ? "暂停" : "播放"), 1)
            ], 12, Ud))), 128))
          ]),
          z[3] || (z[3] = d("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (b(), w("div", Gd, [
          z[4] || (z[4] = d("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          z[5] || (z[5] = d("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          d("div", Jd, C(s.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Qd = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: Xd
}, Zd = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, eu = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", Zd, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), tu = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: eu
}, nu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, su = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", nu, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), iu = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: su
}, ou = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ru = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", ou, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #a7f3d0;border-radius:18px;background:linear-gradient(135deg,#ecfdf5 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#047857;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #a7f3d0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口。日历与日程管理功能尚未迁移，0.1 也没有可展示的日历数据；这个页面不会编造日程，也不会读取或写入日历数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), au = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: ru
}, lu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, cu = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", lu, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), fu = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: cu
}, pu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, du = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", pu, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), uu = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: du
}, _o = 72;
function Ws(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function hu(e) {
  return typeof e == "string" ? e.trim() : "";
}
function St(e, t) {
  for (const n of t) {
    const s = hu(e[n]);
    if (s) return s;
  }
  return "";
}
function je(e) {
  return String(e).padStart(2, "0");
}
function gu(e) {
  const t = /^[0-9A-F]{4}(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})[0-9A-F]{2}$/.exec(e);
  if (!t) return null;
  const n = 2e3 + Number(t[1]), s = Number(t[2]), i = Number(t[3]), o = Number(t[4]), r = Number(t[5]), a = Number(t[6]);
  if (s < 1 || s > 12 || i < 1 || i > 31 || o > 23 || r > 59 || a > 59) return null;
  const l = new Date(n, s - 1, i, o, r, a);
  if (l.getFullYear() !== n || l.getMonth() !== s - 1 || l.getDate() !== i || !Number.isFinite(l.getTime()))
    return null;
  const f = `${je(o)}:${je(r)}${a === 0 ? "" : `:${je(a)}`}`;
  return {
    dateTime: `${n}-${je(s)}-${je(i)} ${je(o)}:${je(r)}:${je(a)}`,
    time: f,
    timeMs: l.getTime()
  };
}
function mu(e) {
  const t = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(e.trim());
  if (!t) return 0;
  const n = new Date(
    Number(t[1]),
    Number(t[2]) - 1,
    Number(t[3]),
    Number(t[4]),
    Number(t[5]),
    Number(t[6] ?? "0")
  ).getTime();
  return Number.isFinite(n) ? n : 0;
}
function xu(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function yu(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${je(t.getMonth() + 1)}-${je(t.getDate())} ${je(t.getHours())}:${je(t.getMinutes())}` : "";
}
function bu(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function ko(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > _o ? `${n.slice(0, _o).join("")}…` : t, fullText: t };
}
function vu(e, t) {
  if (typeof e == "string") {
    const { summary: z, fullText: D } = ko(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: z,
      fullText: D,
      sortMs: 0,
      order: t
    };
  }
  if (!Ws(e)) return null;
  const n = St(e, ["id", "messageId", "msgId"]), s = St(e, ["kind", "conversationKind", "type"]), i = s === "group" ? "群聊" : s === "private" ? "私聊" : "", o = St(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", r = St(e, ["sender", "senderName", "nickname", "speaker", "from"]), a = St(e, ["text", "content", "body", "message", "raw"]), l = gu(n), f = St(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), p = St(e, ["time", "sentTime"]), h = xu(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let g = 0;
  f && (g = mu(f)), !g && h && (g = h), !g && l && (g = l.timeMs);
  let $ = "";
  if (f) {
    const z = f.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(z)) {
      const O = p || (l == null ? void 0 : l.time) || bu(f);
      $ = O ? `${z} ${O}` : f;
    } else
      $ = p && f !== p ? `${f} ${p}` : f;
  } else l ? $ = `${l.dateTime.slice(0, 10)} ${p || l.time}` : h ? $ = yu(h) : p && ($ = p);
  $ || ($ = "时间未知");
  const { summary: S, fullText: k } = ko(a);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: i,
    conversation: o,
    sender: r,
    timeLabel: $,
    summary: S,
    fullText: k,
    sortMs: g,
    order: t
  };
}
function wu(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Ws(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Ws(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function _u(e, t = 50) {
  const { list: n, readable: s } = wu(e), i = n.length;
  if (!s || i === 0) return { total: i, rows: [], hasMore: !1, readable: s };
  const o = [];
  for (let l = 0; l < n.length; l++) {
    const f = vu(n[l], l);
    f && o.push(f);
  }
  o.sort((l, f) => l.sortMs !== f.sortMs ? f.sortMs - l.sortMs : f.order - l.order);
  const r = Number.isFinite(t) && t > 0 ? Math.floor(t) : 50, a = o.slice(0, r).map((l) => ({
    key: l.key,
    id: l.id,
    kindLabel: l.kindLabel,
    conversation: l.conversation,
    sender: l.sender,
    timeLabel: l.timeLabel,
    summary: l.summary,
    fullText: l.fullText
  }));
  return { total: i, rows: a, hasMore: o.length > r, readable: !0 };
}
const ku = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, $u = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Su = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, Au = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, Eu = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, Cu = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, Tu = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Mu = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, zu = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Nu = ["title"], Iu = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, ju = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, Ou = {
  key: 1,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Ru = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, Du = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, Pu = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Fu = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Hu = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    const t = B(() => {
      var i, o;
      return _u((o = (i = E.state) == null ? void 0 : i.modules) == null ? void 0 : o.messages, 50);
    }), n = B(() => {
      const i = t.value;
      return i.total === 0 ? "" : i.rows.length === i.total ? "按时间倒序显示全部记录" : i.hasMore ? `按时间倒序显示最近 ${i.rows.length} 条` : `按时间倒序显示 ${i.rows.length} 条可读记录`;
    });
    function s(i) {
      return i === "群聊" ? "background:#ecfdf5;color:#047857;" : i === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (i, o) => (b(), w("div", ku, [
      d("div", $u, [
        t.value.readable && t.value.total > 0 ? (b(), w(ee, { key: 0 }, [
          d("section", Su, [
            o[1] || (o[1] = d("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              d("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              d("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
            ], -1)),
            d("div", Au, [
              d("span", Eu, C(t.value.total), 1),
              o[0] || (o[0] = d("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            d("div", Cu, C(n.value), 1),
            o[2] || (o[2] = d("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 本页为只读视图：不提供删除、编辑或归档操作，不会改动消息总账。 ", -1))
          ]),
          d("div", Tu, [
            o[3] || (o[3] = d("span", null, "最近消息", -1)),
            d("span", null, "显示 " + C(t.value.rows.length) + " / " + C(t.value.total) + " 条", 1)
          ]),
          t.value.rows.length === 0 ? (b(), w("div", Mu, [...o[4] || (o[4] = [
            d("span", {
              style: { "font-size": "26px", "line-height": "1.2" },
              "aria-hidden": "true"
            }, "🗂️", -1),
            d("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无可读记录", -1),
            d("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, "记录格式无法识别时不会显示，也不会被本页修改。", -1)
          ])])) : (b(), w("div", zu, [
            (b(!0), w(ee, null, Ne(t.value.rows, (r) => (b(), w("article", {
              key: r.key,
              title: r.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              d("div", Iu, [
                r.kindLabel ? (b(), w("span", {
                  key: 0,
                  style: ct([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, s(r.kindLabel)])
                }, C(r.kindLabel), 5)) : fe("", !0),
                d("span", ju, C(r.conversation), 1),
                r.sender && r.sender !== r.conversation ? (b(), w("span", Ou, "· " + C(r.sender), 1)) : fe("", !0),
                d("span", Ru, C(r.timeLabel), 1)
              ]),
              d("div", Du, C(r.summary), 1)
            ], 8, Nu))), 128))
          ])),
          o[5] || (o[5] = d("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 只读显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。 ", -1))
        ], 64)) : t.value.readable ? (b(), w("div", Fu, [...o[7] || (o[7] = [
          d("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          d("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          d("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。本页只读，不提供删除；收到并保存消息后会自动出现。 ", -1)
        ])])) : (b(), w("div", Pu, [...o[6] || (o[6] = [
          d("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          d("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "消息记录暂不可读", -1),
          d("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 当前消息记录的存储格式无法识别；本页不会做任何修改。 ", -1)
        ])]))
      ])
    ]));
  }
}), Lu = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: Hu
}, Vu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Uu = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", Vu, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，提示词管理与预览功能尚未迁移；这个页面不会读取或写入提示词配置。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e0e7ff;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">新版消息格式（0.1）</div><p style="margin:0;font-size:12px;line-height:1.75;color:#475569;overflow-wrap:anywhere;"> 新版消息使用 18 位编号（楼层 + 时间 + 角色码）。私聊块以「私聊：昵称」开头，群聊块以「群聊：群名」开头；每条消息以 18 位编号开头，群聊还要写发言人。引用统一用 @完整 18 位编号。完整格式与提示词将在后续版本接入。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), qu = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: Uu
}, $o = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function ca(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function pt(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Bu(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function fa(e) {
  return $o[Bu(e) % $o.length];
}
function pa(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function Ku(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function So(e) {
  if (typeof e == "string") {
    const n = e.trim();
    return n ? [n] : [];
  }
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const n of e) {
    const s = pt(n);
    s && t.push(s);
  }
  return t;
}
function Ao(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function Yu(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    if (!ca(s)) continue;
    const i = pt(s.id) || `contact-${n + 1}`, o = pt(s.nickname), r = pt(s.name), a = o || r || "未命名联系人", l = Ku(s.roleCode), f = [];
    r && r !== a && f.push(r), l && f.push(`角色码 ${l}`), t.push({
      key: `c-${n}-${i}`,
      id: i,
      displayName: a,
      meta: f.join(" · "),
      avatar: pt(s.avatar),
      initial: pa(a),
      tint: fa(i || a)
    });
  }
  return t;
}
function Wu(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    if (!ca(s)) continue;
    const i = pt(s.id) || `group-${n + 1}`, o = pt(s.name) || "未命名群聊", r = So(s.mainMembers).map(Ao), a = So(s.otherMembers).map(Ao);
    t.push({
      key: `g-${n}-${i}`,
      id: i,
      name: o,
      description: pt(s.description),
      members: [...r, ...a],
      avatar: pt(s.avatar),
      initial: pa(o),
      tint: fa(`group:${i || o}`)
    });
  }
  return t;
}
const Gu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Ju = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Xu = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Qu = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Zu = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, eh = ["src"], th = { style: { "min-width": "0", flex: "1 1 auto" } }, nh = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, sh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, ih = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, oh = ["aria-pressed", "aria-label", "onClick"], rh = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, ah = ["src", "onError"], lh = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, ch = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, fh = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, ph = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, dh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, uh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, hh = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, gh = { style: { display: "flex", "align-items": "center", gap: "10px" } }, mh = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, xh = ["src", "onError"], yh = { style: { "min-width": "0", flex: "1 1 auto" } }, bh = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, vh = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, wh = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, _h = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, kh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, $h = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    const t = B(() => {
      var p, h;
      return Yu((h = (p = E.state) == null ? void 0 : p.profile) == null ? void 0 : h.contacts);
    }), n = B(() => {
      var p, h;
      return Wu((h = (p = E.state) == null ? void 0 : p.profile) == null ? void 0 : h.groups);
    }), s = B(() => E.state !== null), i = /* @__PURE__ */ Re({}), o = /* @__PURE__ */ Re(null), r = B(() => t.value.find((p) => p.key === o.value) ?? null);
    function a(p) {
      i.value[p] || (i.value = { ...i.value, [p]: !0 });
    }
    function l(p) {
      o.value = p.key;
    }
    function f() {
      o.value = null;
    }
    return Ze(t, (p) => {
      o.value && !p.some((h) => h.key === o.value) && (o.value = null);
    }), (p, h) => (b(), w("div", Gu, [
      d("div", Ju, [
        d("div", Xu, [
          h[1] || (h[1] = d("span", null, "角色卡联系人", -1)),
          d("span", null, "联系人 " + C(t.value.length) + " · 群聊 " + C(n.value.length), 1)
        ]),
        r.value ? (b(), w("section", Qu, [
          d("span", Zu, [
            r.value.avatar && !i.value[r.value.key] ? (b(), w("img", {
              key: 0,
              src: r.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: h[0] || (h[0] = (g) => a(r.value.key))
            }, null, 40, eh)) : (b(), w("span", {
              key: 1,
              style: ct([{ background: r.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, C(r.value.initial), 5))
          ]),
          d("div", th, [
            h[2] || (h[2] = d("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            d("div", nh, C(r.value.displayName), 1),
            h[3] || (h[3] = d("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          d("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : fe("", !0),
        d("div", sh, [
          h[4] || (h[4] = d("span", null, "联系人", -1)),
          d("span", null, C(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (b(), w("div", ih, [
          (b(!0), w(ee, null, Ne(t.value, (g) => (b(), w("button", {
            key: g.key,
            type: "button",
            "aria-pressed": o.value === g.key,
            "aria-label": `${g.displayName}：查看通话提示`,
            style: ct([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, o.value === g.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: ($) => l(g)
          }, [
            d("span", rh, [
              g.avatar && !i.value[g.key] ? (b(), w("img", {
                key: 0,
                src: g.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: ($) => a(g.key)
              }, null, 40, ah)) : (b(), w("span", {
                key: 1,
                style: ct([{ background: g.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, C(g.initial), 5))
            ]),
            d("span", lh, [
              d("span", ch, C(g.displayName), 1),
              g.meta ? (b(), w("span", fh, C(g.meta), 1)) : fe("", !0)
            ]),
            h[5] || (h[5] = d("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, oh))), 128))
        ])) : (b(), w("div", ph, [
          h[6] || (h[6] = d("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          h[7] || (h[7] = d("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          d("div", dh, C(s.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        d("div", uh, [
          h[8] || (h[8] = d("span", null, "群聊", -1)),
          d("span", null, C(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (b(), w("div", hh, [
          (b(!0), w(ee, null, Ne(n.value, (g) => (b(), w("article", {
            key: g.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            d("div", gh, [
              d("span", mh, [
                g.avatar && !i.value[g.key] ? (b(), w("img", {
                  key: 0,
                  src: g.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: ($) => a(g.key)
                }, null, 40, xh)) : (b(), w("span", {
                  key: 1,
                  style: ct([{ background: g.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, C(g.initial), 5))
              ]),
              d("div", yh, [
                d("div", bh, C(g.name), 1),
                g.description ? (b(), w("div", vh, C(g.description), 1)) : fe("", !0)
              ]),
              h[9] || (h[9] = d("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            g.members.length > 0 ? (b(), w("div", wh, [
              h[10] || (h[10] = d("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              Nt(" " + C(g.members.join("、")), 1)
            ])) : fe("", !0)
          ]))), 128))
        ])) : (b(), w("div", _h, [
          h[11] || (h[11] = d("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          h[12] || (h[12] = d("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          d("div", kh, C(s.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        h[13] || (h[13] = d("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), Sh = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: $h
}, Ah = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Eh = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", Ah, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Ch = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: Eh
}, Th = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Mh = /* @__PURE__ */ ae({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), w("div", Th, [...n[0] || (n[0] = [
      st('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), zh = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: Mh
}, Nh = "0.1.0-alpha.1", Ih = {
  version: Nh
}, Eo = Ih.version, jh = {
  class: "sp-settings",
  "data-sp-test": "settings-app"
}, Oh = {
  class: "sp-settings-section",
  "aria-label": "模块开关"
}, Rh = { class: "sp-settings-desc" }, Dh = {
  class: "sp-toggle-list",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, Ph = ["data-module-id"], Fh = {
  class: "sp-toggle-icon",
  "aria-hidden": "true"
}, Hh = { class: "sp-toggle-label" }, Lh = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], Vh = {
  class: "sp-settings-section",
  "aria-label": "角色卡内置数据统计"
}, Uh = {
  class: "sp-stat-grid",
  "data-sp-test": "builtin-stats"
}, qh = ["data-sp-test", "data-stat-key"], Bh = {
  class: "sp-stat-icon",
  "aria-hidden": "true"
}, Kh = { class: "sp-stat-value" }, Yh = { class: "sp-stat-label" }, Wh = { class: "sp-settings-footer" }, Gh = ["data-version"], Jh = /* @__PURE__ */ ae({
  __name: "SettingsApp",
  setup(e) {
    const t = B(
      () => {
        var r, a;
        return ((a = (r = E.state) == null ? void 0 : r.settings) == null ? void 0 : a.enabledModules) ?? {};
      }
    ), n = B(
      () => dn.filter((r) => t.value[r.id] !== !1).length
    ), s = B(() => {
      const r = E.state;
      return [
        { key: "contacts", label: "联系人", icon: "👤", value: (r == null ? void 0 : r.profile.contacts.length) ?? 0 },
        { key: "groups", label: "群聊", icon: "👥", value: (r == null ? void 0 : r.profile.groups.length) ?? 0 },
        { key: "stickers", label: "表情", icon: "🖼️", value: (r == null ? void 0 : r.assets.stickers.length) ?? 0 },
        { key: "backgrounds", label: "背景", icon: "🌄", value: (r == null ? void 0 : r.assets.backgrounds.length) ?? 0 },
        { key: "fonts", label: "字体", icon: "🔤", value: (r == null ? void 0 : r.assets.fonts.length) ?? 0 },
        { key: "music", label: "音乐", icon: "🎵", value: (r == null ? void 0 : r.assets.music.length) ?? 0 }
      ];
    });
    function i(r) {
      return t.value[r] !== !1;
    }
    function o(r, a) {
      const l = E.state;
      if (!l) return;
      const f = a.target, p = (f == null ? void 0 : f.checked) ?? !1;
      (!l.settings || typeof l.settings != "object") && (l.settings = { enabledModules: {} }), (!l.settings.enabledModules || typeof l.settings.enabledModules != "object") && (l.settings.enabledModules = {}), l.settings.enabledModules[r] = p, Gr();
    }
    return (r, a) => (b(), w("div", jh, [
      d("section", Oh, [
        a[0] || (a[0] = d("h3", { class: "sp-settings-heading" }, "模块开关", -1)),
        d("p", Rh, " 已开启 " + C(n.value) + " / " + C(oe(dn).length) + " 个模块。关闭后首页不再显示该模块，修改会自动保存到当前角色卡。 ", 1),
        d("div", Dh, [
          (b(!0), w(ee, null, Ne(oe(dn), (l) => (b(), w("label", {
            key: l.id,
            class: "sp-toggle-row",
            "data-module-id": l.id
          }, [
            d("span", Fh, C(l.icon), 1),
            d("span", Hh, C(l.title), 1),
            d("input", {
              type: "checkbox",
              class: "sp-toggle-input",
              "data-sp-test": "toggle-" + l.id,
              "data-module-id": l.id,
              checked: i(l.id),
              "aria-label": "在首页显示" + l.title,
              onChange: (f) => o(l.id, f)
            }, null, 40, Lh)
          ], 8, Ph))), 128))
        ]),
        a[1] || (a[1] = d("p", { class: "sp-settings-hint" }, "如果关闭了「设置」，可在首页底部点「重新打开设置」返回本页。", -1))
      ]),
      d("section", Vh, [
        a[2] || (a[2] = d("h3", { class: "sp-settings-heading" }, "角色卡内置数据", -1)),
        a[3] || (a[3] = d("p", { class: "sp-settings-desc" }, " 旧卡内置角色 / 表情 / 美化素材的只读统计；只展示，不会在这里修改或上传。 ", -1)),
        d("div", Uh, [
          (b(!0), w(ee, null, Ne(s.value, (l) => (b(), w("div", {
            key: l.key,
            class: "sp-stat",
            "data-sp-test": "stat-" + l.key,
            "data-stat-key": l.key
          }, [
            d("span", Bh, C(l.icon), 1),
            d("span", Kh, C(l.value), 1),
            d("span", Yh, C(l.label), 1)
          ], 8, qh))), 128))
        ])
      ]),
      d("footer", Wh, [
        d("p", {
          class: "sp-version",
          "data-sp-test": "version",
          "data-version": oe(Eo)
        }, "小手机 " + C(oe(Eo)), 9, Gh),
        a[4] || (a[4] = d("p", { class: "sp-settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
      ])
    ]));
  }
}), Xh = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: Jh
}, Qh = {
  messages: id,
  forum: ad,
  dynamic: fd,
  map: Md,
  music: Qd,
  live: tu,
  camera: iu,
  calendar: au,
  diary: fu,
  utility: uu,
  "message-manager": Lu,
  prompts: qu,
  phone: Sh,
  email: Ch,
  browser: zh,
  settings: Xh
};
function Co(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function Zh(e, t) {
  if (Co(t)) {
    const n = t;
    return Co(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => pc("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const Gs = dn.map((e) => ({
  ...e,
  component: Zh(e.id, Qh[e.id])
})).sort((e, t) => e.order - t.order), eg = {
  class: "sp-home",
  "data-sp-test": "home"
}, tg = { class: "sp-home-head" }, ng = { class: "sp-home-head-text" }, sg = { class: "sp-home-sub" }, ig = {
  key: 0,
  class: "sp-app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, og = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], rg = {
  class: "sp-app-icon",
  "aria-hidden": "true"
}, ag = { class: "sp-app-title" }, lg = {
  key: 1,
  class: "sp-home-empty",
  "data-sp-test": "home-empty"
}, cg = { class: "sp-home-foot" }, fg = /* @__PURE__ */ ae({
  __name: "HomeScreen",
  setup(e) {
    const t = B(() => {
      var i, o;
      const s = ((o = (i = E.state) == null ? void 0 : i.settings) == null ? void 0 : o.enabledModules) ?? {};
      return [...Gs].filter((r) => s[r.id] !== !1).sort((r, a) => r.order - a.order);
    }), n = B(() => {
      var s, i, o;
      return ((o = (i = (s = E.state) == null ? void 0 : s.settings) == null ? void 0 : i.enabledModules) == null ? void 0 : o.settings) === !1;
    });
    return (s, i) => (b(), w("div", eg, [
      d("div", tg, [
        d("div", ng, [
          i[1] || (i[1] = d("h2", { class: "sp-home-title" }, "我的应用", -1)),
          d("p", sg, C(t.value.length) + " / " + C(oe(Gs).length) + " 个应用已开启", 1)
        ]),
        i[2] || (i[2] = d("div", {
          class: "sp-home-badge",
          "aria-hidden": "true"
        }, "✨", -1))
      ]),
      t.value.length > 0 ? (b(), w("div", ig, [
        (b(!0), w(ee, null, Ne(t.value, (o) => (b(), w("button", {
          key: o.id,
          type: "button",
          role: "listitem",
          class: "sp-app",
          "data-sp-test": "module-" + o.id,
          "data-module-id": o.id,
          "aria-label": "打开" + o.title,
          title: "打开" + o.title,
          onClick: (r) => oe(co)(o.id)
        }, [
          d("span", rg, C(o.icon), 1),
          d("span", ag, C(o.title), 1)
        ], 8, og))), 128))
      ])) : (b(), w("div", lg, [...i[3] || (i[3] = [
        d("div", {
          class: "sp-home-empty-icon",
          "aria-hidden": "true"
        }, "🫥", -1),
        d("p", { class: "sp-home-empty-title" }, "所有模块都已关闭", -1),
        d("p", { class: "sp-home-empty-hint" }, "点下方按钮重新打开设置，就能把应用一个个开回来。", -1)
      ])])),
      d("div", cg, [
        n.value ? (b(), w("button", {
          key: 0,
          type: "button",
          class: "sp-home-restore",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: i[0] || (i[0] = (o) => oe(co)("settings"))
        }, [...i[4] || (i[4] = [
          d("span", {
            class: "sp-emoji",
            "aria-hidden": "true"
          }, "⚙️", -1),
          Nt(" 重新打开设置", -1)
        ])])) : fe("", !0),
        i[5] || (i[5] = d("p", { class: "sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ]));
  }
}), pg = ["data-module-id"], dg = { class: "sp-module-header" }, ug = { class: "sp-module-title" }, hg = {
  class: "sp-module-title-icon",
  "aria-hidden": "true"
}, gg = { class: "sp-module-title-text" }, mg = ["data-module-id"], xg = /* @__PURE__ */ ae({
  __name: "ModuleHost",
  props: {
    module: {}
  },
  setup(e) {
    return (t, n) => (b(), w("div", {
      class: "sp-module",
      "data-module-id": e.module.id,
      "data-sp-test": "module-view"
    }, [
      d("header", dg, [
        d("button", {
          type: "button",
          class: "sp-back-button",
          "data-sp-test": "module-back",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: n[0] || (n[0] = //@ts-ignore
          (...s) => oe(fo) && oe(fo)(...s))
        }, [...n[1] || (n[1] = [
          d("span", { "aria-hidden": "true" }, "‹", -1),
          Nt(" 返回 ", -1)
        ])]),
        d("div", ug, [
          d("span", hg, C(e.module.icon), 1),
          d("span", gg, C(e.module.title), 1)
        ]),
        n[2] || (n[2] = d("span", {
          class: "sp-module-header-spacer",
          "aria-hidden": "true"
        }, null, -1))
      ]),
      d("div", {
        class: "sp-module-content",
        "data-module-id": e.module.id
      }, [
        (b(), vt(kl(e.module.component), {
          key: e.module.id
        }))
      ], 8, mg)
    ], 8, pg));
  }
});
function yg() {
  const e = /* @__PURE__ */ Re(/* @__PURE__ */ new Date());
  let t = null;
  return fi(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), pi(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function bg(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const vg = {
  class: "sp-phone",
  "data-sp-test": "phone",
  role: "dialog",
  "aria-label": "小手机",
  "aria-modal": "false"
}, wg = { class: "sp-screen" }, _g = { class: "sp-statusbar" }, kg = {
  class: "sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, $g = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, Sg = { class: "sp-banner-text" }, Ag = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, Eg = { class: "sp-banner-text" }, Cg = { class: "sp-body" }, Tg = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, Mg = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, zg = /* @__PURE__ */ ae({
  __name: "PhoneShell",
  setup(e) {
    const t = yg(), n = B(() => bg(t.value)), s = B(() => {
      if (!E.state) return null;
      const i = E.activeModule;
      return i ? Gs.find((o) => o.id === i) ?? null : null;
    });
    return (i, o) => (b(), w("section", vg, [
      d("div", wg, [
        d("header", _g, [
          d("span", kg, C(n.value), 1),
          o[1] || (o[1] = d("span", { class: "sp-status-title" }, "小手机", -1)),
          d("button", {
            type: "button",
            class: "sp-icon-button sp-status-close",
            "data-sp-test": "close-phone",
            "aria-label": "关闭小手机",
            title: "关闭小手机",
            onClick: o[0] || (o[0] = //@ts-ignore
            (...r) => oe(lo) && oe(lo)(...r))
          }, "✕")
        ]),
        oe(E).error ? (b(), w("div", $g, [
          o[2] || (o[2] = d("span", {
            class: "sp-banner-icon",
            "aria-hidden": "true"
          }, "⚠️", -1)),
          d("span", Sg, C(oe(E).error), 1)
        ])) : fe("", !0),
        oe(E).saveError ? (b(), w("div", Ag, [
          o[3] || (o[3] = d("span", {
            class: "sp-banner-icon",
            "aria-hidden": "true"
          }, "💾", -1)),
          d("span", Eg, "保存失败：" + C(oe(E).saveError), 1)
        ])) : fe("", !0),
        d("div", Cg, [
          s.value ? (b(), vt(xg, {
            key: 0,
            module: s.value
          }, null, 8, ["module"])) : oe(E).state ? (b(), vt(fg, { key: 1 })) : oe(E).ready ? (b(), w("div", Mg, [...o[5] || (o[5] = [
            d("div", {
              class: "sp-placeholder-icon",
              "aria-hidden": "true"
            }, "📵", -1),
            d("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
          ])])) : (b(), w("div", Tg, [...o[4] || (o[4] = [
            d("div", {
              class: "sp-placeholder-icon",
              "aria-hidden": "true"
            }, "📱", -1),
            d("p", null, "正在加载小手机…", -1)
          ])]))
        ])
      ])
    ]));
  }
}), Ng = /* @__PURE__ */ ae({
  __name: "App",
  setup(e) {
    return Ze(
      () => E.state,
      (t, n) => {
        t !== n && Vf();
      }
    ), (t, n) => oe(E).visible ? (b(), vt(zg, { key: 0 })) : (b(), vt(Gf, { key: 1 }));
  }
}), Ig = ':host{all:initial;position:fixed!important;right:12px!important;bottom:12px!important;width:360px!important;height:min(640px,calc(100vh - 24px))!important;height:min(640px,calc(100dvh - 24px))!important;z-index:2147483000!important;display:block!important;pointer-events:none!important;color-scheme:light;box-sizing:border-box!important}.sp-phone,.sp-phone *,.sp-phone *:before,.sp-phone *:after,.sp-fab,.sp-fab *,.sp-fab *:before,.sp-fab *:after{box-sizing:border-box}.sp-fab{--sp-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;position:absolute;right:0;bottom:104px;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:38px;margin:0;padding:0 14px 0 11px;border:1px solid rgba(255,255,255,.7);border-radius:999px;background:linear-gradient(135deg,#fff,#f1ecff);color:#332c50;font-family:var(--sp-font);font-size:13px;font-weight:700;line-height:1;letter-spacing:.02em;text-align:left;text-decoration:none;text-transform:none;white-space:nowrap;cursor:pointer;pointer-events:auto;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;box-shadow:0 10px 28px #19123747,0 2px 6px #1912372e;transition:transform .15s ease,box-shadow .15s ease,filter .15s ease}.sp-fab:hover{transform:translateY(-1px);filter:brightness(1.02);box-shadow:0 14px 32px #19123752,0 3px 8px #19123733}.sp-fab:active{transform:translateY(0) scale(.97)}.sp-fab:focus-visible{outline:2px solid #7c6cf0;outline-offset:3px}.sp-fab-icon{font-size:16px;line-height:1}.sp-fab-label{display:inline-block;line-height:1}.sp-phone{--sp-ink: #282435;--sp-ink-soft: #453f57;--sp-muted: #817a92;--sp-faint: #a8a1b6;--sp-line: rgba(40, 36, 53, .08);--sp-line-strong: rgba(40, 36, 53, .14);--sp-paper: #f5f2ed;--sp-surface: #ffffff;--sp-surface-soft: #f1ede7;--sp-accent: #6c5ce7;--sp-accent-strong: #5948d6;--sp-accent-soft: #ede9ff;--sp-accent-ink: #4c3fc0;--sp-danger: #b23a3a;--sp-danger-bg: #fdeeee;--sp-warn: #885a13;--sp-warn-bg: #fff5e1;--sp-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;position:absolute;top:0;right:0;bottom:0;left:0;display:flex;width:100%;height:100%;margin:0;padding:6px;border:0;border-radius:40px;background:linear-gradient(150deg,#3b3652,#1f1c2d 55%,#14121c);color:var(--sp-ink);font-family:var(--sp-font);font-size:14px;font-weight:400;line-height:1.45;letter-spacing:normal;text-align:left;text-transform:none;text-shadow:none;text-decoration:none;pointer-events:auto;overflow:hidden;isolation:isolate;-webkit-font-smoothing:antialiased;box-shadow:0 30px 80px #100a2380,0 10px 26px #100a2359,inset 0 0 0 1px #ffffff17;animation:sp-phone-in .22s ease-out both}.sp-screen{position:relative;flex:1 1 auto;display:flex;flex-direction:column;min-width:0;min-height:0;border-radius:34px;background:var(--sp-paper);overflow:hidden}.sp-phone button,.sp-phone input,.sp-phone textarea{font-family:inherit;font-size:inherit;letter-spacing:inherit;text-transform:none;color:inherit}.sp-phone button{-webkit-appearance:none;-moz-appearance:none;appearance:none;cursor:pointer}.sp-phone button:focus-visible,.sp-phone input:focus-visible,.sp-phone textarea:focus-visible{outline:2px solid #7c6cf0;outline-offset:2px}.sp-phone input:focus-visible:not(.sp-toggle-input){outline-offset:1px}.sp-phone textarea:focus-visible{outline:none}.sp-phone .sp-app-icon,.sp-phone .sp-home-badge,.sp-phone .sp-module-title-icon,.sp-phone .sp-toggle-icon,.sp-phone .sp-stat-icon,.sp-phone .sp-placeholder-icon,.sp-phone .sp-home-empty-icon,.sp-phone .sp-chat-empty-icon,.sp-phone .sp-banner-icon,.sp-phone .sp-emoji,.sp-fab .sp-fab-icon{font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",Segoe UI Symbol,sans-serif;font-weight:400;font-style:normal}.sp-statusbar{flex-shrink:0;display:grid;grid-template-columns:72px minmax(0,1fr) 72px;align-items:center;height:44px;padding:0 9px 0 20px;background:linear-gradient(180deg,#272337,#201d2f);color:#f7f5ff;font-size:12.5px;font-weight:600;-webkit-user-select:none;user-select:none}.sp-status-time{font-size:12.5px;font-variant-numeric:tabular-nums;letter-spacing:.05em;color:#fffffff0;white-space:nowrap}.sp-status-title{justify-self:center;font-size:13.5px;font-weight:700;letter-spacing:.16em;text-indent:.16em;white-space:nowrap;color:#fff}.sp-icon-button{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;margin:0;padding:0;border:0;border-radius:50%;background:#ffffff21;color:#fff;font-size:12px;font-weight:700;line-height:1;cursor:pointer;transition:background .15s ease,transform .15s ease;-webkit-tap-highlight-color:transparent}.sp-icon-button:hover{background:#ffffff42}.sp-icon-button:active{transform:scale(.9)}.sp-status-close{justify-self:end;width:28px;height:28px;font-size:12px}.sp-banner{flex-shrink:0;display:flex;align-items:flex-start;gap:7px;padding:8px 14px;border-bottom:1px solid rgba(178,58,58,.14);background:var(--sp-danger-bg);color:var(--sp-danger);font-size:12px;font-weight:500;line-height:1.5;text-align:left}.sp-banner-warn{border-bottom-color:#885a1324;background:var(--sp-warn-bg);color:var(--sp-warn)}.sp-banner-icon{flex-shrink:0;line-height:1.5}.sp-banner-text{min-width:0;overflow-wrap:anywhere;word-break:break-word}.sp-body{position:relative;flex:1 1 auto;display:flex;flex-direction:column;min-height:0;min-width:0;background:var(--sp-paper)}.sp-placeholder{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:28px 24px;color:var(--sp-muted);font-size:13px;line-height:1.65;text-align:center}.sp-placeholder-icon{font-size:34px;line-height:1;opacity:.85}.sp-placeholder p{margin:0}.sp-home{flex:1 1 auto;display:flex;flex-direction:column;min-height:0;padding:12px 12px 14px;overflow-y:auto;overflow-x:hidden;background:radial-gradient(120% 70% at 100% 0%,#efe8ff,#efe8ff00 58%),linear-gradient(180deg,#fbf9f6,#f4f0ea);color:var(--sp-ink)}.sp-home-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:3px 5px 11px;flex-shrink:0}.sp-home-head-text{min-width:0}.sp-home-title{margin:0;padding:0;font-size:20px;font-weight:800;line-height:1.28;letter-spacing:.01em;color:var(--sp-ink)}.sp-home-sub{margin:3px 0 0;font-size:11.5px;line-height:1.4;color:var(--sp-muted);letter-spacing:.01em}.sp-home-badge{flex-shrink:0;display:grid;place-items:center;width:38px;height:38px;border-radius:13px;background:linear-gradient(145deg,#fff,#eee8ff);font-size:19px;line-height:1;box-shadow:0 4px 12px #6c5ce724,inset 0 0 0 1px #6c5ce714}.sp-app-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px 4px;align-content:start;flex-shrink:0}.sp-app{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;margin:0;padding:8px 2px 7px;border:0;border-radius:18px;background:transparent;color:var(--sp-ink);font-family:inherit;text-align:center;cursor:pointer;transition:background .15s ease,transform .15s ease;-webkit-tap-highlight-color:transparent}.sp-app:hover{background:#6c5ce713}.sp-app:active{transform:scale(.95)}.sp-app:focus-visible{outline:2px solid #7c6cf0;outline-offset:-1px}.sp-app-icon{display:grid;place-items:center;width:54px;height:54px;border-radius:18px;background:linear-gradient(145deg,#fff,#f2eefc);font-size:26px;line-height:1;box-shadow:0 3px 10px #28204c1a,inset 0 0 0 1px #ffffffa6;transition:transform .15s ease,box-shadow .15s ease}.sp-app:hover .sp-app-icon{transform:translateY(-2px);box-shadow:0 8px 18px #28204c26,inset 0 0 0 1px #ffffffa6}.sp-app-title{display:block;max-width:100%;overflow:hidden;color:#3a344e;font-size:12px;font-weight:600;line-height:1.25;white-space:nowrap;text-overflow:ellipsis;letter-spacing:.01em}.sp-app:nth-child(8n+1) .sp-app-icon{background:linear-gradient(145deg,#f1edff,#dfd5ff)}.sp-app:nth-child(8n+2) .sp-app-icon{background:linear-gradient(145deg,#fff1e8,#ffdcc8)}.sp-app:nth-child(8n+3) .sp-app-icon{background:linear-gradient(145deg,#e9f9f0,#ccefde)}.sp-app:nth-child(8n+4) .sp-app-icon{background:linear-gradient(145deg,#eaf4ff,#d1e5ff)}.sp-app:nth-child(8n+5) .sp-app-icon{background:linear-gradient(145deg,#ffecf3,#ffd4e3)}.sp-app:nth-child(8n+6) .sp-app-icon{background:linear-gradient(145deg,#fff7e0,#ffebba)}.sp-app:nth-child(8n+7) .sp-app-icon{background:linear-gradient(145deg,#e6f8f9,#c5edf0)}.sp-app:nth-child(8n+8) .sp-app-icon{background:linear-gradient(145deg,#f5eaff,#e5d1ff)}.sp-home-empty{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:26px 18px;text-align:center;color:var(--sp-muted);font-size:12.5px;line-height:1.6}.sp-home-empty-icon{font-size:32px;line-height:1;margin-bottom:2px}.sp-home-empty-title{margin:0;font-size:14px;font-weight:700;color:var(--sp-ink-soft)}.sp-home-empty-hint{margin:0;max-width:230px;color:var(--sp-faint);font-size:11.5px}.sp-home-foot{margin-top:auto;padding:12px 4px 0;display:flex;flex-direction:column;align-items:center;gap:8px;flex-shrink:0}.sp-home-restore{display:inline-flex;align-items:center;gap:4px;margin:0;padding:6px 14px;border:1px solid rgba(108,92,231,.26);border-radius:999px;background:#ffffffdb;color:var(--sp-accent-ink);font-family:inherit;font-size:12px;font-weight:700;line-height:1.4;cursor:pointer;transition:background .15s ease,transform .15s ease}.sp-home-restore:hover{background:#fff;transform:translateY(-1px)}.sp-home-note{margin:0;color:var(--sp-faint);font-size:10.5px;line-height:1.5;letter-spacing:.02em;text-align:center}.sp-module{flex:1 1 auto;display:flex;flex-direction:column;min-height:0;min-width:0;background:var(--sp-paper)}.sp-module-header{flex-shrink:0;display:grid;grid-template-columns:80px minmax(0,1fr) 80px;align-items:center;height:48px;padding:0 8px;background:#ffffffe0;border-bottom:1px solid var(--sp-line)}.sp-back-button{justify-self:start;display:inline-flex;align-items:center;gap:2px;height:32px;margin:0;padding:0 10px 0 6px;border:0;border-radius:999px;background:transparent;color:var(--sp-accent-ink);font-family:inherit;font-size:13px;font-weight:600;line-height:1;white-space:nowrap;cursor:pointer;transition:background .15s ease}.sp-back-button:hover{background:var(--sp-accent-soft)}.sp-back-button>span{margin-top:-2px;font-size:20px;line-height:1}.sp-module-title{display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;color:var(--sp-ink);font-size:14px;font-weight:700;line-height:1.3}.sp-module-title-icon{flex-shrink:0;font-size:15px;line-height:1}.sp-module-title-text{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.sp-module-header-spacer{justify-self:end;display:block;width:1px;height:1px}.sp-module-content{flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;background:var(--sp-paper)}.sp-module-content>.sp-messages,.sp-module-content>.sp-settings{height:100%}.sp-messages{display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;overflow:hidden;background:var(--sp-paper)}.sp-conversations{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:2px 10px 14px;background:radial-gradient(130% 55% at 100% 0%,#f0eaff,#f0eaff00 55%),linear-gradient(180deg,#f8f5f1,#f3efe9)}.sp-conversation-section{display:flex;flex-direction:column}.sp-section-title{display:flex;align-items:center;gap:6px;margin:10px 6px 6px;padding:0;color:var(--sp-muted);font-size:11px;font-weight:700;line-height:1.4;letter-spacing:.1em}.sp-section-count{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:16px;padding:0 5px;border-radius:999px;background:#6c5ce71a;color:var(--sp-accent-ink);font-size:10px;font-weight:700;line-height:1;letter-spacing:0}.sp-section-empty{margin:2px 8px 10px;color:var(--sp-faint);font-size:12px;line-height:1.6}.sp-conversation{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 7px;padding:10px 11px;border:0;border-radius:17px;background:var(--sp-surface);color:var(--sp-ink);font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 1px 2px #241c420a,0 0 0 1px #241c4208;transition:transform .14s ease,box-shadow .14s ease,background .14s ease;-webkit-tap-highlight-color:transparent}.sp-conversation:hover{transform:translateY(-1px);background:#fff;box-shadow:0 5px 14px #241c4217,0 0 0 1px #6c5ce71a}.sp-conversation:active{transform:scale(.985)}.sp-conversation:focus-visible{outline:2px solid #7c6cf0;outline-offset:1px}.sp-conversation-main{flex:1 1 auto;display:flex;flex-direction:column;gap:3px;min-width:0}.sp-conversation-top{display:flex;align-items:center;gap:8px;min-width:0}.sp-conversation-name{flex:1 1 auto;min-width:0;overflow:hidden;color:var(--sp-ink);font-size:14px;font-weight:600;line-height:1.35;white-space:nowrap;text-overflow:ellipsis}.sp-conversation-time{flex-shrink:0;color:var(--sp-faint);font-size:10.5px;font-variant-numeric:tabular-nums;line-height:1.4}.sp-conversation-preview{display:block;overflow:hidden;color:var(--sp-muted);font-size:12px;line-height:1.45;white-space:nowrap;text-overflow:ellipsis}.sp-conversation-preview--empty{color:#b7b1c3}.sp-avatar{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;border-radius:50%;background:linear-gradient(145deg,#efeaff,#dcd1ff);color:#5847b5;font-weight:700;line-height:1;-webkit-user-select:none;user-select:none;box-shadow:inset 0 0 0 1px #ffffff8c}.sp-avatar--sm{width:28px;height:28px;font-size:12px}.sp-avatar--md{width:34px;height:34px;font-size:13px}.sp-avatar--lg{width:44px;height:44px;font-size:16px}.sp-avatar-img{display:block;width:100%;height:100%;object-fit:cover}.sp-avatar-initial{display:block;line-height:1}.sp-avatar--c0{background:linear-gradient(145deg,#efeaff,#dcd1ff);color:#5847b5}.sp-avatar--c1{background:linear-gradient(145deg,#fff0e6,#ffd8c2);color:#a35934}.sp-avatar--c2{background:linear-gradient(145deg,#e6f8ee,#c9efdc);color:#287354}.sp-avatar--c3{background:linear-gradient(145deg,#e8f3ff,#cfe4ff);color:#365f9e}.sp-avatar--c4{background:linear-gradient(145deg,#ffe9f1,#ffd2e2);color:#9c3e66}.sp-avatar--c5{background:linear-gradient(145deg,#fff6dd,#ffebba);color:#8e6a22}.sp-chat{display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;overflow:hidden;background:var(--sp-paper)}.sp-chat-header{flex-shrink:0;display:grid;grid-template-columns:84px minmax(0,1fr) 84px;align-items:center;gap:2px;min-height:48px;padding:5px 8px;background:#ffffffd1;border-bottom:1px solid var(--sp-line)}.sp-chat-back{justify-self:start;display:inline-flex;align-items:center;gap:2px;height:32px;margin:0;padding:0 9px 0 4px;border:0;border-radius:999px;background:transparent;color:var(--sp-accent-ink);font-family:inherit;font-size:12.5px;font-weight:600;line-height:1;white-space:nowrap;cursor:pointer;transition:background .15s ease}.sp-chat-back:hover{background:var(--sp-accent-soft)}.sp-chat-back>span{margin-top:-2px;font-size:19px;line-height:1}.sp-chat-identity{display:flex;align-items:center;justify-content:center;gap:7px;min-width:0}.sp-chat-identity-text{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.2}.sp-chat-name{display:block;max-width:140px;overflow:hidden;color:var(--sp-ink);font-size:13.5px;font-weight:700;white-space:nowrap;text-overflow:ellipsis}.sp-chat-kind{display:block;margin-top:2px;color:var(--sp-faint);font-size:9.5px;line-height:1.3;letter-spacing:.08em}.sp-chat-header-spacer{justify-self:end;display:block;width:1px;height:1px}.sp-chat-messages{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:12px;padding:14px 12px 10px;background:radial-gradient(140% 55% at 50% 0%,#fff,#fff0 55%),linear-gradient(180deg,#f7f4ef,#f3efe9)}.sp-chat-empty{display:flex;flex-direction:column;align-items:center;gap:7px;margin:auto 0;padding:24px 18px;text-align:center;color:var(--sp-muted);font-size:12.5px;line-height:1.6}.sp-chat-empty-icon{margin-bottom:2px;font-size:30px;line-height:1}.sp-chat-empty-title{margin:0;color:var(--sp-ink-soft);font-size:13.5px;font-weight:700}.sp-chat-empty-hint{max-width:248px;margin:0;color:var(--sp-faint);font-size:11.5px;overflow-wrap:anywhere}.sp-msg{display:flex;align-items:flex-start;gap:8px;width:100%;min-width:0;animation:sp-msg-in .18s ease-out both}.sp-msg--out{flex-direction:row-reverse}.sp-msg-main{display:flex;flex-direction:column;align-items:flex-start;min-width:0;max-width:calc(100% - 44px)}.sp-msg--out .sp-msg-main{align-items:flex-end}.sp-msg-meta{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin:0 3px 4px;color:var(--sp-faint);font-size:10.5px;line-height:1.3}.sp-msg--out .sp-msg-meta{justify-content:flex-end}.sp-msg-sender{color:#6b6385;font-size:11px;font-weight:700}.sp-msg-time{font-variant-numeric:tabular-nums;letter-spacing:.01em;white-space:nowrap}.sp-msg-status{color:var(--sp-accent-ink);font-weight:600}.sp-msg-bubble{max-width:100%;padding:8px 11px;border-radius:4px 16px 16px;background:var(--sp-surface);color:#2c2639;font-size:13.5px;line-height:1.52;text-align:left;box-shadow:0 1px 2px #241c420f,0 0 0 1px #241c4209;overflow-wrap:anywhere;word-break:break-word}.sp-msg-bubble--out{border-radius:16px 4px 16px 16px;background:linear-gradient(140deg,#7e6ef2,#6353db);color:#fff;box-shadow:0 4px 12px #6353db47}.sp-msg-text{white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}.sp-quote{display:flex;align-items:flex-start;gap:5px;margin-bottom:6px;padding:4px 8px;border-left:3px solid #a99bf5;border-radius:4px 8px 8px 4px;background:#6c5ce713;color:#655d82;font-size:11.5px;line-height:1.45;text-align:left;overflow-wrap:anywhere;word-break:break-word}.sp-quote-icon{flex-shrink:0;color:#8b7fe0;font-size:11px;line-height:1.5}.sp-quote-text{min-width:0}.sp-local-note{margin:4px 3px 0;color:var(--sp-faint);font-size:9.5px;line-height:1.4;letter-spacing:.02em;text-align:right}.sp-composer{flex-shrink:0;display:flex;flex-direction:column;gap:6px;padding:8px 10px 10px;background:#ffffffeb;border-top:1px solid var(--sp-line)}.sp-composer-row{display:flex;align-items:flex-end;gap:8px;width:100%;min-width:0}.sp-composer-input{flex:1 1 auto;min-width:0;height:38px;min-height:38px;max-height:96px;margin:0;padding:8px 13px;resize:none;border:1px solid var(--sp-line-strong);border-radius:19px;background:#f7f5f2;color:var(--sp-ink);font-family:inherit;font-size:13px;line-height:20px;outline:none;box-shadow:inset 0 1px 2px #241c4208;transition:border-color .15s ease,background .15s ease,box-shadow .15s ease}.sp-composer-input::placeholder{color:#b1aabf}.sp-composer-input:focus{border-color:#6c5ce799;background:#fff;box-shadow:0 0 0 3px #6c5ce71f}.sp-send{flex-shrink:0;height:38px;margin:0;padding:0 15px;border:0;border-radius:19px;background:linear-gradient(135deg,#7f70f2,#5c4cd8);color:#fff;font-family:inherit;font-size:13px;font-weight:700;line-height:1;letter-spacing:.02em;white-space:nowrap;cursor:pointer;box-shadow:0 4px 12px #5c4cd847;transition:transform .14s ease,opacity .14s ease,box-shadow .14s ease}.sp-send:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 6px 16px #5c4cd857}.sp-send:active:not(:disabled){transform:scale(.96)}.sp-send:disabled{opacity:.42;cursor:default;box-shadow:none}.sp-composer-error{padding:6px 10px;border-radius:10px;background:var(--sp-danger-bg);color:var(--sp-danger);font-size:11.5px;line-height:1.45;overflow-wrap:anywhere}.sp-settings{display:flex;flex-direction:column;gap:10px;height:100%;min-height:0;padding:6px 12px 20px;overflow-y:auto;overflow-x:hidden;background:linear-gradient(180deg,#faf8f5,#f5f1ec);color:var(--sp-ink)}.sp-settings-section{flex-shrink:0;padding:12px 12px 10px;border-radius:18px;background:var(--sp-surface);box-shadow:0 1px 3px #241c420a,0 0 0 1px #241c4208}.sp-settings-heading{margin:0 2px 3px;padding:0;color:var(--sp-ink);font-size:13.5px;font-weight:800;line-height:1.4;letter-spacing:.01em}.sp-settings-desc{margin:0 2px 8px;color:var(--sp-muted);font-size:11.5px;line-height:1.55}.sp-toggle-list{display:flex;flex-direction:column}.sp-toggle-row{display:flex;align-items:center;gap:9px;min-height:41px;padding:4px;border-radius:12px;cursor:pointer;transition:background .14s ease}.sp-toggle-row:hover{background:#faf8ff}.sp-toggle-row+.sp-toggle-row{box-shadow:inset 0 1px #2824350e}.sp-toggle-icon{flex-shrink:0;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:linear-gradient(145deg,#f7f4ff,#eee9ff);font-size:15px;line-height:1}.sp-toggle-label{flex:1 1 auto;min-width:0;overflow:hidden;color:#373148;font-size:13px;font-weight:600;line-height:1.4;white-space:nowrap;text-overflow:ellipsis}.sp-toggle-input{flex-shrink:0;width:18px;height:18px;margin:0 4px 0 0;padding:0;accent-color:var(--sp-accent);cursor:pointer}.sp-settings-hint{margin:8px 2px 0;color:var(--sp-faint);font-size:10.5px;line-height:1.5}.sp-stat-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.sp-stat{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px 8px;border:1px solid rgba(40,36,53,.05);border-radius:13px;background:#faf8f5;text-align:center}.sp-stat-icon{font-size:15px;line-height:1.25}.sp-stat-value{color:var(--sp-ink);font-size:17px;font-weight:800;line-height:1.25;font-variant-numeric:tabular-nums}.sp-stat-label{color:var(--sp-muted);font-size:10.5px;line-height:1.4}.sp-settings-footer{flex-shrink:0;display:flex;flex-direction:column;gap:4px;padding:4px 6px 6px;text-align:center}.sp-version{margin:0;color:#5b5470;font-size:12px;font-weight:700;line-height:1.5;letter-spacing:.03em}.sp-settings-foot-note{margin:0;color:var(--sp-faint);font-size:10.5px;line-height:1.55}.sp-phone ::-webkit-scrollbar{width:5px;height:5px}.sp-phone ::-webkit-scrollbar-thumb{border-radius:999px;background:#463c642e}.sp-phone ::-webkit-scrollbar-track{background:transparent}.sp-phone *{scrollbar-width:thin;scrollbar-color:rgba(70,60,100,.22) transparent}@keyframes sp-phone-in{0%{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes sp-msg-in{0%{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}@media(max-width:380px){:host{right:8px!important;bottom:8px!important;width:calc(100vw - 16px)!important;height:min(640px,calc(100vh - 16px))!important;height:min(640px,calc(100dvh - 16px))!important}}@media(max-height:560px){.sp-home-head{padding-bottom:6px}.sp-home-title{font-size:18px}.sp-app-icon{width:48px;height:48px;font-size:23px;border-radius:16px}.sp-home-foot{padding-top:8px}}@media(prefers-reduced-motion:reduce){.sp-phone,.sp-msg{animation:none}.sp-phone *,.sp-fab{transition-duration:.001ms!important}}', To = "smallphone-root", jg = 100, Pt = globalThis;
let Ct = !1, Js = null;
function Og(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function Rg() {
  for (; !Ct; ) {
    if (Vr()) return !0;
    await Og(jg);
  }
  return !1;
}
async function Dg() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function yi() {
  if (Ct) return;
  Ct = !0, typeof window < "u" && window.removeEventListener("pagehide", da);
  const e = Js;
  Js = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  Pt.__smallphone2Dispose === yi && delete Pt.__smallphone2Dispose;
}
function da() {
  yi();
}
async function Pg() {
  var p;
  if (await Dg(), !await Rg() || Ct || typeof document > "u" || !document.body) return;
  (p = document.getElementById(To)) == null || p.remove();
  const t = document.createElement("div");
  t.id = To, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = t.attachShadow({ mode: "open" }), s = document.createElement("style");
  s.setAttribute("data-sp-inline-style", ""), s.textContent = Ig, n.appendChild(s);
  const i = document.createElement("div");
  i.setAttribute("data-sp-mount", ""), n.appendChild(i);
  const o = Fc(Ng);
  o.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, o.mount(i);
  let r = null, a = null;
  const l = [], f = () => {
    if (Ct) return;
    const h = () => {
      var k;
      if (Ct) return;
      const g = wn(), $ = (g == null ? void 0 : g.avatar) ?? null, S = ((k = E.character) == null ? void 0 : k.avatar) ?? null;
      $ !== S && Wr(g).then(() => {
        Ct || Ks();
      }).catch((z) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", z);
      });
    };
    for (const g of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        l.push(Jn(g, h));
      } catch ($) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${g}：`, $);
      }
    Ks(), r = Hf();
  };
  a = Yf(), Yr().then(() => {
    f();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h), f();
  }), Js = () => {
    r == null || r(), r = null, a == null || a(), a = null;
    for (const h of l.splice(0))
      try {
        h();
      } catch (g) {
        console.warn("[小手机] 取消酒馆事件订阅失败：", g);
      }
    try {
      o.unmount();
    } catch (h) {
      console.warn("[小手机] 卸载 Vue 界面失败：", h);
    }
    try {
      ds();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    uf(), t.remove();
  };
}
var Mo;
if (typeof document < "u" && typeof window < "u") {
  try {
    (Mo = Pt.__smallphone2Dispose) == null || Mo.call(Pt);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  Pt.__smallphone2Dispose = yi, window.addEventListener("pagehide", da), Pg();
}
