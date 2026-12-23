const Zt = globalThis;
typeof Zt.process > "u" ? Zt.process = { env: { NODE_ENV: "production" } } : Zt.process.env === void 0 ? Zt.process.env = { NODE_ENV: "production" } : Zt.process.env.NODE_ENV === void 0 && (Zt.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Ws(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ce = {}, Vt = [], pt = () => {
}, Ti = () => !1, No = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Io = (e) => e.startsWith("onUpdate:"), ke = Object.assign, Gs = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, El = Object.prototype.hasOwnProperty, ee = (e, t) => El.call(e, t), U = Array.isArray, Tt = (e) => pn(e) === "[object Map]", an = (e) => pn(e) === "[object Set]", wr = (e) => pn(e) === "[object Date]", K = (e) => typeof e == "function", xe = (e) => typeof e == "string", ut = (e) => typeof e == "symbol", se = (e) => e !== null && typeof e == "object", zi = (e) => (se(e) || K(e)) && K(e.then) && K(e.catch), Ni = Object.prototype.toString, pn = (e) => Ni.call(e), Al = (e) => pn(e).slice(8, -1), Ii = (e) => pn(e) === "[object Object]", Js = (e) => xe(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, _n = /* @__PURE__ */ Ws(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Ml = 1e4, Oo = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > Ml && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, Tl = /-\w/g, Pe = /* @__PURE__ */ Oo((e) => e.replace(Tl, (t) => t.slice(1).toUpperCase())), zl = /\B([A-Z])/g, Xt = /* @__PURE__ */ Oo(
  (e) => e.replace(zl, "-$1").toLowerCase()
), Ro = /* @__PURE__ */ Oo((e) => e.charAt(0).toUpperCase() + e.slice(1)), Wo = /* @__PURE__ */ Oo((e) => e ? `on${Ro(e)}` : ""), dt = (e, t) => !Object.is(e, t), so = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Oi = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, Xs = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let _r;
const jo = () => _r || (_r = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Ee(e) {
  if (U(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = xe(o) ? Rl(o) : Ee(o);
      if (s)
        for (const r in s)
          t[r] = s[r];
    }
    return t;
  } else if (xe(e) || se(e))
    return e;
}
const Nl = /;(?![^(]*\))/g, Il = /:([^]+)/, Ol = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Rl(e) {
  const t = {};
  return e.replace(Ol, (n) => n.startsWith("/*") ? "" : n).split(Nl).forEach((n) => {
    if (n) {
      const o = n.split(Il);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function _e(e) {
  let t = "";
  if (xe(e))
    t = e;
  else if (U(e))
    for (let n = 0; n < e.length; n++) {
      const o = _e(e[n]);
      o && (t += o + " ");
    }
  else if (se(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const jl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Pl = /* @__PURE__ */ Ws(jl);
function Ri(e) {
  return !!e || e === "";
}
function Dl(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = un(e[s], t[s], n);
  return o;
}
function kr(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), s = new Uint8Array(o.length);
  for (const r of e) {
    let i = -1;
    for (let a = 0; a < o.length; a++)
      if (!s[a] && un(r, o[a], n)) {
        i = a;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function Fl(e, t, n) {
  let o = Tt(e), s = Tt(t);
  if (o || s || (o = an(e), s = an(t), o || s))
    return o && s ? kr(e, t, n) : !1;
  const r = Object.keys(e).length, i = Object.keys(t).length;
  if (r !== i)
    return !1;
  for (const a in e) {
    const l = ee(e, a), f = ee(t, a);
    if (l && !f || !l && f || !un(e[a], t[a], n))
      return !1;
  }
  return Sr(e) === Sr(t);
}
function $r(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, r] = n;
  if (s.has(e) || r.has(t))
    return s.get(e) === t && r.get(t) === e;
  s.set(e, t), r.set(t, e);
  const i = o(e, t, n);
  return s.delete(e), r.delete(t), i;
}
function un(e, t, n) {
  if (e === t) return !0;
  let o = wr(e), s = wr(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = ut(e), s = ut(t), o || s ? e === t : (o = U(e), s = U(t), o || s ? o && s ? $r(e, t, n, Dl) : !1 : (o = se(e), s = se(t), o || s ? !o || !s ? !1 : $r(e, t, n, Fl) : String(e) === String(t))));
}
function ji(e, t) {
  return e.findIndex((n) => un(n, t));
}
function Sr(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? pn(e) : String(e);
}
const Pi = (e) => !!(e && e.__v_isRef === !0), A = (e) => xe(e) ? e : e == null ? "" : U(e) || se(e) && (e.toString === Ni || !K(e.toString)) ? Pi(e) ? A(e.value) : JSON.stringify(e, Di, 2) : String(e), Di = (e, t) => Pi(t) ? Di(e, t.value) : Tt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], r) => (n[Go(o, r) + " =>"] = s, n),
    {}
  )
} : an(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Go(n))
} : ut(t) ? Go(t) : se(t) && !U(t) && !Ii(t) ? String(t) : t, Go = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    ut(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let we;
class Fi {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && we && (we.active ? (this.parent = we, this.index = (we.scopes || (we.scopes = [])).push(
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
        const o = this.scopes.slice();
        for (t = 0, n = o.length; t < n; t++)
          o[t].pause();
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
        const s = this.scopes.slice();
        for (t = 0, n = s.length; t < n; t++)
          s[t].resume();
      }
      const o = this.effects.slice();
      for (t = 0, n = o.length; t < n; t++)
        o[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = we;
      try {
        return we = this, t();
      } finally {
        we = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = we, we = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (we === this)
        we = this.prevScope;
      else {
        let t = we;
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
      let n, o;
      for (n = 0, o = this.effects.length; n < o; n++)
        this.effects[n].stop();
      for (this.effects.length = 0, n = 0, o = this.cleanups.length; n < o; n++)
        this.cleanups[n]();
      if (this.cleanups.length = 0, this.scopes) {
        const s = this.scopes.slice();
        for (n = 0, o = s.length; n < o; n++)
          s[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const s = this.parent.scopes.pop();
        s && s !== this && (this.parent.scopes[this.index] = s, s.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function Li() {
  return we;
}
function Ll(e, t = !1) {
  we && (we.active ? we.cleanups.push(e) : e());
}
let de;
const Jo = /* @__PURE__ */ new WeakSet();
class Hi {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, we && (we.active ? we.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Jo.has(this) && (Jo.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Vi(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Cr(this), Ui(this);
    const t = de, n = Ze;
    de = this, Ze = !0;
    try {
      return this.fn();
    } finally {
      qi(this), de = t, Ze = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        er(t);
      this.deps = this.depsTail = void 0, Cr(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Jo.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ds(this) && this.run();
  }
  get dirty() {
    return ds(this);
  }
}
let Bi = 0, kn, $n;
function Vi(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = $n, $n = e;
    return;
  }
  e.next = kn, kn = e;
}
function Qs() {
  Bi++;
}
function Zs() {
  if (--Bi > 0)
    return;
  if ($n) {
    let t = $n;
    for ($n = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; kn; ) {
    let t = kn;
    for (kn = void 0; t; ) {
      const n = t.next;
      if (t.next = void 0, t.flags &= -9, t.flags & 1)
        try {
          t.trigger();
        } catch (o) {
          e || (e = o);
        }
      t = n;
    }
  }
  if (e) throw e;
}
function Ui(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function qi(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), er(o), Hl(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function ds(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Yi(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Yi(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Rn) || (e.globalVersion = Rn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ds(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = de, o = Ze;
  de = e, Ze = !0;
  try {
    Ui(e);
    const s = e.fn(e._value);
    (t.version === 0 || dt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    de = n, Ze = o, qi(e), e.flags &= -3;
  }
}
function er(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let r = n.computed.deps; r; r = r.nextDep)
      er(r, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Hl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Ze = !0;
const Ki = [];
function ht() {
  Ki.push(Ze), Ze = !1;
}
function gt() {
  const e = Ki.pop();
  Ze = e === void 0 ? !0 : e;
}
function Cr(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = de;
    de = void 0;
    try {
      t();
    } finally {
      de = n;
    }
  }
}
let Rn = 0;
class Bl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class tr {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!de || !Ze || de === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== de)
      n = this.activeLink = new Bl(de, this), de.deps ? (n.prevDep = de.depsTail, de.depsTail.nextDep = n, de.depsTail = n) : de.deps = de.depsTail = n, Wi(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = de.depsTail, n.nextDep = void 0, de.depsTail.nextDep = n, de.depsTail = n, de.deps === n && (de.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, Rn++, this.notify(t);
  }
  notify(t) {
    Qs();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Zs();
    }
  }
}
function Wi(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        Wi(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const ps = /* @__PURE__ */ new WeakMap(), Kt = /* @__PURE__ */ Symbol(
  ""
), us = /* @__PURE__ */ Symbol(
  ""
), ln = /* @__PURE__ */ Symbol(
  ""
);
function Te(e, t, n) {
  if (Ze && de) {
    let o = ps.get(e);
    o || ps.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new tr()), s.map = o, s.key = n), s.track();
  }
}
function wt(e, t, n, o, s, r) {
  const i = ps.get(e);
  if (!i) {
    Rn++;
    return;
  }
  const a = (l) => {
    l && l.trigger();
  };
  if (Qs(), t === "clear")
    i.forEach(a);
  else {
    const l = U(e), f = l && Js(n);
    if (l && n === "length") {
      const d = Number(o);
      i.forEach((p, h) => {
        (h === "length" || h === ln || !ut(h) && h >= d) && a(p);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), f && a(i.get(ln)), t) {
        case "add":
          l ? f && a(i.get("length")) : (a(i.get(Kt)), Tt(e) && a(i.get(us)));
          break;
        case "delete":
          l || (a(i.get(Kt)), Tt(e) && a(i.get(us)));
          break;
        case "set":
          Tt(e) && a(i.get(Kt));
          break;
      }
  }
  Zs();
}
function en(e) {
  const t = /* @__PURE__ */ Q(e);
  return t === e || (Te(t, "iterate", ln), /* @__PURE__ */ qe(e)) ? t : /* @__PURE__ */ et(e) ? /* @__PURE__ */ $t(e) ? t.map((n) => Nt(We(n))) : t.map(Nt) : t.map(We);
}
function Po(e) {
  return Te(e = /* @__PURE__ */ Q(e), "iterate", ln), e;
}
const Vl = (e) => Nt(We(e));
function vt(e) {
  return /* @__PURE__ */ et(e) ? /* @__PURE__ */ $t(e) ? Vl : Nt : We;
}
const Ul = {
  __proto__: null,
  [Symbol.iterator]() {
    return Xo(this, Symbol.iterator, vt(this));
  },
  concat(...e) {
    return en(this).concat(
      ...e.map((t) => U(t) ? en(t) : t)
    );
  },
  entries() {
    const e = vt(this);
    return Xo(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return yt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return yt(
      this,
      "filter",
      e,
      t,
      (n) => n.map(vt(this)),
      arguments
    );
  },
  find(e, t) {
    return yt(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => vt(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return yt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return yt(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => vt(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return yt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return yt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Qo(this, "includes", e);
  },
  indexOf(...e) {
    return Qo(this, "indexOf", e);
  },
  join(e) {
    return en(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Qo(this, "lastIndexOf", e);
  },
  map(e, t) {
    return yt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return mn(this, "pop");
  },
  push(...e) {
    return mn(this, "push", e);
  },
  reduce(e, ...t) {
    return Ar(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Ar(this, "reduceRight", e, t);
  },
  shift() {
    return mn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return yt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return mn(this, "splice", e);
  },
  toReversed() {
    return en(this).toReversed();
  },
  toSorted(e) {
    return en(this).toSorted(e);
  },
  toSpliced(...e) {
    return en(this).toSpliced(...e);
  },
  unshift(...e) {
    return mn(this, "unshift", e);
  },
  values() {
    return Xo(this, "values", vt(this));
  }
};
function Xo(e, t, n) {
  const o = Po(e), s = o[t], r = s.call(o);
  if (o !== e && !/* @__PURE__ */ qe(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(r));
      return i.next = () => Er(r.next(), n), s !== Gi[t] && Object.defineProperties(i, {
        return: {
          get() {
            const a = r.return;
            return typeof a == "function" ? a.bind(r) : a;
          }
        },
        throw: {
          get() {
            const a = r.throw;
            return typeof a == "function" ? a.bind(r) : a;
          }
        }
      }), i;
    }
    r._next = r.next, r.next = () => Er(r._next(), n);
  }
  return r;
}
function Er(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Gi = Array.prototype;
function yt(e, t, n, o, s, r) {
  const i = Po(e), a = i !== e && !/* @__PURE__ */ qe(e), l = i[t];
  if (l !== Gi[t]) {
    const p = l.apply(e, r);
    return a ? We(p) : p;
  }
  let f = n;
  if (i !== e)
    if (a) {
      const p = vt(e);
      f = function(h, g) {
        return n.call(this, p(h), g, e);
      };
    } else n.length > 2 && (f = function(p, h) {
      return n.call(this, p, h, e);
    });
  const d = l.call(i, f, o);
  return a && s ? s(d) : d;
}
function Ar(e, t, n, o) {
  const s = Po(e), r = s !== e && !/* @__PURE__ */ qe(e);
  let i = n, a = !1;
  if (s !== e)
    if (r) {
      const f = vt(e);
      a = o.length === 0, i = function(d, p, h) {
        return a && (a = !1, d = f(d)), n.call(this, d, f(p), h, e);
      };
    } else n.length > 3 && (i = function(f, d, p) {
      return n.call(this, f, d, p, e);
    });
  const l = s[t](i, ...o);
  return a ? vt(e)(l) : l;
}
function Qo(e, t, n) {
  const o = /* @__PURE__ */ Q(e);
  Te(o, "iterate", ln);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ sr(n[0]) ? (n[0] = /* @__PURE__ */ Q(n[0]), o[t](...n)) : s;
}
function mn(e, t, n = []) {
  ht(), Qs();
  const o = (/* @__PURE__ */ Q(e))[t].apply(e, n);
  return Zs(), gt(), o;
}
const ql = /* @__PURE__ */ Ws("__proto__,__v_isRef,__isVue"), Ji = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(ut)
);
function Yl(e) {
  ut(e) || (e = String(e));
  const t = /* @__PURE__ */ Q(this);
  return Te(t, "has", e), t.hasOwnProperty(e);
}
class Xi {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, o) {
    if (n === "__v_skip") return t.__v_skip;
    const s = this._isReadonly, r = this._isShallow;
    if (n === "__v_isReactive")
      return !s;
    if (n === "__v_isReadonly")
      return s;
    if (n === "__v_isShallow")
      return r;
    if (n === "__v_raw")
      return o === (s ? r ? nc : ta : r ? ea : Zi).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = U(t);
    if (!s) {
      let l;
      if (i && (l = Ul[n]))
        return l;
      if (n === "hasOwnProperty")
        return Yl;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ ze(t) ? t : o
    );
    if ((ut(n) ? Ji.has(n) : ql(n)) || (s || Te(t, "get", n), r))
      return a;
    if (/* @__PURE__ */ ze(a)) {
      const l = i && Js(n) ? a : a.value;
      return s && se(l) ? /* @__PURE__ */ gs(l) : l;
    }
    return se(a) ? s ? /* @__PURE__ */ gs(a) : /* @__PURE__ */ Vn(a) : a;
  }
}
class Qi extends Xi {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let r = t[n];
    const i = U(t) && Js(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ et(r);
      if (!/* @__PURE__ */ qe(o) && !/* @__PURE__ */ et(o) && (r = /* @__PURE__ */ Q(r), o = /* @__PURE__ */ Q(o)), !i && /* @__PURE__ */ ze(r) && !/* @__PURE__ */ ze(o))
        return f || (r.value = o), !0;
    }
    const a = i ? Number(n) < t.length : ee(t, n), l = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ ze(t) ? t : s
    );
    return t === /* @__PURE__ */ Q(s) && l && (a ? dt(o, r) && wt(t, "set", n, o) : wt(t, "add", n, o)), l;
  }
  deleteProperty(t, n) {
    const o = ee(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && wt(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!ut(n) || !Ji.has(n)) && Te(t, "has", n), o;
  }
  ownKeys(t) {
    return Te(
      t,
      "iterate",
      U(t) ? "length" : Kt
    ), Reflect.ownKeys(t);
  }
}
class Kl extends Xi {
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
const Wl = /* @__PURE__ */ new Qi(), Gl = /* @__PURE__ */ new Kl(), Jl = /* @__PURE__ */ new Qi(!0);
const hs = (e) => e, Jn = (e) => Reflect.getPrototypeOf(e);
function Xl(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, r = /* @__PURE__ */ Q(s), i = Tt(r), a = e === "entries" || e === Symbol.iterator && i, l = e === "keys" && i, f = s[e](...o), d = n ? hs : t ? Nt : We;
    return !t && Te(
      r,
      "iterate",
      l ? us : Kt
    ), ke(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: p, done: h } = f.next();
          return h ? { value: p, done: h } : {
            value: a ? [d(p[0]), d(p[1])] : d(p),
            done: h
          };
        }
      }
    );
  };
}
function Xn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Ql(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ Q(r), a = /* @__PURE__ */ Q(s);
      e || (dt(s, a) && Te(i, "get", s), Te(i, "get", a));
      const { has: l } = Jn(i), f = t ? hs : e ? Nt : We;
      if (l.call(i, s))
        return f(r.get(s));
      if (l.call(i, a))
        return f(r.get(a));
      r !== i && r.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Te(/* @__PURE__ */ Q(s), "iterate", Kt), s.size;
    },
    has(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ Q(r), a = /* @__PURE__ */ Q(s);
      return e || (dt(s, a) && Te(i, "has", s), Te(i, "has", a)), s === a ? r.has(s) : r.has(s) || r.has(a);
    },
    forEach(s, r) {
      const i = this, a = i.__v_raw, l = /* @__PURE__ */ Q(a), f = t ? hs : e ? Nt : We;
      return !e && Te(l, "iterate", Kt), a.forEach((d, p) => s.call(r, f(d), f(p), i));
    }
  };
  return ke(
    n,
    e ? {
      add: Xn("add"),
      set: Xn("set"),
      delete: Xn("delete"),
      clear: Xn("clear")
    } : {
      add(s) {
        const r = /* @__PURE__ */ Q(this), i = Jn(r), a = /* @__PURE__ */ Q(s), l = !t && !/* @__PURE__ */ qe(s) && !/* @__PURE__ */ et(s) ? a : s;
        return i.has.call(r, l) || dt(s, l) && i.has.call(r, s) || dt(a, l) && i.has.call(r, a) || (r.add(l), wt(r, "add", l, l)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ qe(r) && !/* @__PURE__ */ et(r) && (r = /* @__PURE__ */ Q(r));
        const i = /* @__PURE__ */ Q(this), { has: a, get: l } = Jn(i);
        let f = a.call(i, s);
        f || (s = /* @__PURE__ */ Q(s), f = a.call(i, s));
        const d = l.call(i, s);
        return i.set(s, r), f ? dt(r, d) && wt(i, "set", s, r) : wt(i, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ Q(this), { has: i, get: a } = Jn(r);
        let l = i.call(r, s);
        l || (s = /* @__PURE__ */ Q(s), l = i.call(r, s)), a && a.call(r, s);
        const f = r.delete(s);
        return l && wt(r, "delete", s, void 0), f;
      },
      clear() {
        const s = /* @__PURE__ */ Q(this), r = s.size !== 0, i = s.clear();
        return r && wt(
          s,
          "clear",
          void 0,
          void 0
        ), i;
      }
    }
  ), [
    "keys",
    "values",
    "entries",
    Symbol.iterator
  ].forEach((s) => {
    n[s] = Xl(s, e, t);
  }), n;
}
function nr(e, t) {
  const n = Ql(e, t);
  return (o, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    ee(n, s) && s in o ? n : o,
    s,
    r
  );
}
const Zl = {
  get: /* @__PURE__ */ nr(!1, !1)
}, ec = {
  get: /* @__PURE__ */ nr(!1, !0)
}, tc = {
  get: /* @__PURE__ */ nr(!0, !1)
};
const Zi = /* @__PURE__ */ new WeakMap(), ea = /* @__PURE__ */ new WeakMap(), ta = /* @__PURE__ */ new WeakMap(), nc = /* @__PURE__ */ new WeakMap();
function oc(e) {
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
function Vn(e) {
  return /* @__PURE__ */ et(e) ? e : or(
    e,
    !1,
    Wl,
    Zl,
    Zi
  );
}
// @__NO_SIDE_EFFECTS__
function sc(e) {
  return or(
    e,
    !1,
    Jl,
    ec,
    ea
  );
}
// @__NO_SIDE_EFFECTS__
function gs(e) {
  return or(
    e,
    !0,
    Gl,
    tc,
    ta
  );
}
function or(e, t, n, o, s) {
  if (!se(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = s.get(e);
  if (r)
    return r;
  const i = oc(Al(e));
  if (i === 0)
    return e;
  const a = new Proxy(
    e,
    i === 2 ? o : n
  );
  return s.set(e, a), a;
}
// @__NO_SIDE_EFFECTS__
function $t(e) {
  return /* @__PURE__ */ et(e) ? /* @__PURE__ */ $t(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function et(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function qe(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function sr(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Q(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Q(t) : e;
}
function rc(e) {
  return !ee(e, "__v_skip") && Object.isExtensible(e) && Oi(e, "__v_skip", !0), e;
}
const We = (e) => se(e) ? /* @__PURE__ */ Vn(e) : e, Nt = (e) => se(e) ? /* @__PURE__ */ gs(e) : e;
// @__NO_SIDE_EFFECTS__
function ze(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function he(e) {
  return ic(e, !1);
}
function ic(e, t) {
  return /* @__PURE__ */ ze(e) ? e : new ac(e, t);
}
class ac {
  constructor(t, n) {
    this.dep = new tr(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Q(t), this._value = n ? t : We(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ qe(t) || /* @__PURE__ */ et(t);
    t = o ? t : /* @__PURE__ */ Q(t), dt(t, n) && (this._rawValue = t, this._value = o ? t : We(t), this.dep.trigger());
  }
}
function oe(e) {
  return /* @__PURE__ */ ze(e) ? e.value : e;
}
const lc = {
  get: (e, t, n) => t === "__v_raw" ? e : oe(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ ze(s) && !/* @__PURE__ */ ze(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function na(e) {
  return /* @__PURE__ */ $t(e) ? e : new Proxy(e, lc);
}
class cc {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new tr(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Rn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    de !== this)
      return Vi(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Yi(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function fc(e, t, n = !1) {
  let o, s;
  return K(e) ? o = e : (o = e.get, s = e.set), new cc(o, s, n);
}
const Qn = {}, ho = /* @__PURE__ */ new WeakMap();
let Lt;
function dc(e, t = !1, n = Lt) {
  if (n) {
    let o = ho.get(n);
    o || ho.set(n, o = []), o.push(e);
  }
}
function pc(e, t, n = ce) {
  const { immediate: o, deep: s, once: r, scheduler: i, augmentJob: a, call: l, onStop: f } = n, d = (B) => s ? B : /* @__PURE__ */ qe(B) || s === !1 || s === 0 ? at(B, 1) : at(B);
  let p, h, g, m, b = !1, _ = !1;
  if (/* @__PURE__ */ ze(e) ? (h = () => e.value, b = /* @__PURE__ */ qe(e)) : /* @__PURE__ */ $t(e) ? (h = () => d(e), b = !0) : U(e) ? (_ = !0, b = e.some((B) => /* @__PURE__ */ $t(B) || /* @__PURE__ */ qe(B)), h = () => e.map((B) => {
    if (/* @__PURE__ */ ze(B))
      return B.value;
    if (/* @__PURE__ */ $t(B))
      return d(B);
    if (K(B))
      return l ? l(B, 2) : B();
  })) : K(e) ? t ? h = l ? () => l(e, 2) : e : h = () => {
    if (g) {
      ht();
      try {
        g();
      } finally {
        gt();
      }
    }
    const B = Lt;
    Lt = p;
    try {
      return l ? l(e, 3, [m]) : e(m);
    } finally {
      Lt = B;
    }
  } : h = pt, t && s) {
    const B = h, J = s === !0 ? 1 / 0 : s;
    h = () => at(B(), _ ? J + 1 : J);
  }
  const E = Li(), D = () => {
    p.stop(), E && E.active && Gs(E.effects, p);
  };
  let H = !1;
  if (r && t) {
    const B = t;
    t = (...J) => {
      H = !0;
      try {
        return B(...J);
      } finally {
        D();
      }
    };
  }
  let q = _ ? new Array(e.length).fill(Qn) : Qn;
  const te = (B) => {
    if (!(H || !(p.flags & 1) || !p.dirty && !B))
      if (t) {
        const J = p.run();
        if (B || s || b || (_ ? J.some((ne, ye) => dt(ne, q[ye])) : dt(J, q))) {
          const ne = Lt;
          ht();
          try {
            g && g(), Lt = p;
            const ye = [
              J,
              // pass undefined as the old value when it's changed for the first time
              q === Qn ? void 0 : _ && q[0] === Qn ? [] : q,
              m
            ];
            q = J, l ? l(t, 3, ye) : (
              // @ts-expect-error
              t(...ye)
            );
          } finally {
            Lt = ne, gt();
          }
        }
      } else
        p.run();
  };
  return a && a(te), p = new Hi(h), p.scheduler = i ? () => i(te, !1) : te, m = (B) => dc(B, !1, p), g = p.onStop = () => {
    const B = ho.get(p);
    if (B) {
      if (l)
        l(B, 4);
      else
        for (const J of B) J();
      ho.delete(p);
    }
  }, f && (p.onStop = () => {
    g(), f();
  }), t ? o ? te(!0) : q = p.run() : i ? i(te.bind(null, !0), !0) : p.run(), D.pause = p.pause.bind(p), D.resume = p.resume.bind(p), D.stop = D, D;
}
function at(e, t = 1 / 0, n) {
  if (t <= 0 || !se(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ ze(e))
    at(e.value, t, n);
  else if (U(e))
    if (/* @__PURE__ */ $t(e) && !/* @__PURE__ */ et(e) && !/* @__PURE__ */ qe(e)) {
      const o = /* @__PURE__ */ Q(e);
      Te(o, "iterate", ln);
      for (let s = 0; s < o.length; s++) {
        const r = o[s];
        at(/* @__PURE__ */ ze(r) ? r : We(r), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        at(e[o], t, n);
  else if (an(e) || Tt(e))
    e.forEach((o) => {
      at(o, t, n);
    });
  else if (Ii(e)) {
    for (const s in e)
      at(e[s], t, n);
    const o = /* @__PURE__ */ Q(e);
    for (const s of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, s) && at(e[s], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Un(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (s) {
    Do(s, t, n);
  }
}
function tt(e, t, n, o) {
  if (K(e)) {
    const s = Un(e, t, n, o);
    return s && zi(s) && s.catch((r) => {
      Do(r, t, n, void 0, !0);
    }), s;
  }
  if (U(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(tt(e[r], t, n, o));
    return s;
  }
}
function Do(e, t, n, o = !0, s = !1) {
  const r = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: a } = t && t.appContext.config || ce;
  if (t) {
    let l = t.parent;
    const f = t.proxy, d = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const p = l.ec;
      if (p && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || l.scope.active)) {
        for (let h = 0; h < p.length; h++)
          if (p[h](e, f, d) === !1)
            return;
      }
      l = l.parent;
    }
    if (i) {
      ht(), Un(i, null, 10, [
        e,
        f,
        d
      ]), gt();
      return;
    }
  }
  uc(e, n, r, o, a);
}
function uc(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Re = [];
let Qe = -1;
const lt = [];
let Et = null, tn = 0;
const oa = /* @__PURE__ */ Promise.resolve();
let go = null;
function nn(e) {
  const t = go || oa;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function hc(e) {
  let t = Qe + 1, n = Re.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = Re[o], r = jn(s);
    r < e || r === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function rr(e) {
  if (!(e.flags & 1)) {
    const t = jn(e), n = Re[Re.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= jn(n) ? Re.push(e) : Re.splice(hc(t), 0, e), e.flags |= 1, sa();
  }
}
function sa() {
  go || (go = oa.then(aa));
}
function gc(e) {
  if (!U(e))
    Et && e.id === -1 ? Et.splice(tn + 1, 0, e) : e.flags & 1 || (lt.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      lt.push(e[t]);
  sa();
}
function ra(e, t, n, o = Qe + 1) {
  for (; o < Re.length; o++) {
    const s = Re[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Re.splice(o, 1), o = e ? o - 1 : Qe, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function ia(e, t, n = 0) {
  if (lt.length) {
    let o = lt, s = 0;
    if (t) {
      o = [];
      for (let i = 0; i < lt.length; i++) {
        const a = lt[i];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? lt[s++] = a : o.push(a);
      }
    }
    const r = [...new Set(o)].sort((i, a) => jn(i) - jn(a));
    if (lt.length = s, Et) {
      for (let i = 0; i < r.length; i++)
        Et.push(r[i]);
      return;
    }
    for (Et = r, tn = 0; tn < Et.length; tn++) {
      const i = Et[tn];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Et = null, tn = 0;
  }
}
let Zo = !1;
function xc(e, t) {
  if (Zo) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(lt);
  e(), Zo = !0;
  try {
    ra(void 0, t), ia(void 0, n, t);
  } finally {
    Zo = !1;
  }
}
const jn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function aa(e) {
  try {
    for (Qe = 0; Qe < Re.length; Qe++) {
      const t = Re[Qe];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Un(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Qe < Re.length; Qe++) {
      const t = Re[Qe];
      t && (t.flags &= -2);
    }
    Qe = -1, Re.length = 0, ia(), go = null, (Re.length || lt.length) && aa();
  }
}
let Ve = null, la = null;
function xo(e) {
  const t = Ve;
  return Ve = e, la = e && e.type.__scopeId || null, t;
}
function mc(e, t = Ve, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && vo(-1);
    const r = xo(t), i = Wt.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let l = Wt.length; l > i; l--) Ia();
      xo(r), o._d && vo(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function mo(e, t) {
  if (Ve === null)
    return e;
  const n = Vo(Ve), o = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    const r = t[s];
    let i = r[0];
    const a = r[1], l = r[2], f = r[3] === void 0 ? ce : r[3];
    i && (K(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && at(a), o.push({
      dir: i,
      instance: n,
      value: a,
      oldValue: void 0,
      arg: l,
      modifiers: f
    }));
  }
  return e;
}
function Pt(e, t, n, o) {
  let s = e;
  if (o === "beforeMount")
    e._mount = e;
  else if (o === "beforeUpdate") {
    const a = t && t._mount;
    a && (a._latest = e, e._mount = a);
  } else if (o === "mounted") {
    const a = e._latest;
    e._mount = e._latest = void 0, a && (s = a, a._mount = void 0);
  }
  const r = s.dirs, i = t && t.dirs;
  for (let a = 0; a < r.length; a++) {
    let l = r[a];
    i ? l.oldValue = i[a].value : o === "mounted" && l.oldValue !== void 0 && (l = ke({}, l, { oldValue: void 0 }));
    let f = l.dir[o];
    f && (ht(), tt(f, n, 8, [
      e.el,
      l,
      s,
      t
    ]), gt());
  }
}
function yc(e, t) {
  if (Ne) {
    let n = Ne.provides;
    const o = Ne.parent && Ne.parent.provides;
    o === n && (n = Ne.provides = Object.create(o)), n[e] = t;
  }
}
function ro(e, t, n = !1) {
  const o = mf();
  if (o || sn) {
    let s = sn ? sn._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && K(t) ? t.call(o && o.proxy) : t;
  }
}
const bc = /* @__PURE__ */ Symbol.for("v-scx"), vc = () => ro(bc);
function Ye(e, t, n) {
  return ca(e, t, n);
}
function ca(e, t, n = ce) {
  const { immediate: o, deep: s, flush: r, once: i } = n, a = ke({}, n), l = t && o || !t && r !== "post";
  let f;
  if (Hn) {
    if (r === "sync") {
      const m = vc();
      f = m.__watcherHandles || (m.__watcherHandles = []);
    } else if (!l) {
      const m = () => {
      };
      return m.stop = pt, m.resume = pt, m.pause = pt, m;
    }
  }
  let d = Ne, p;
  if (d && Li() !== d.scope)
    if (d.scope.active) {
      const m = d.scope.run(() => new Fi());
      m.run(
        () => Ll(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              d = null, p && (p.i = null);
            })
          )
        )
      ), a.onStop = () => m.stop();
    } else
      d = null;
  a.call = (m, b, _) => tt(m, d, b, _);
  let h = !1;
  r === "post" ? a.scheduler = (m) => {
    m.i = d, Oe(m, d && d.suspense);
  } : r !== "sync" && (h = !0, a.scheduler = (m, b) => {
    b ? m() : rr(m);
  }), a.augmentJob = (m) => {
    p = m, t && (m.flags |= 4), h && (m.flags |= 2, d && (m.id = d.uid, m.i = d));
  };
  const g = pc(e, t, a);
  return Hn && (f ? f.push(g) : l && g()), g;
}
function wc(e, t, n) {
  const o = this.proxy, s = xe(e) ? e.includes(".") ? fa(o, e) : () => o[e] : e.bind(o, o);
  let r;
  K(t) ? r = t : (r = t.handler, n = t);
  const i = Yn(this), a = ca(s, r.bind(o), n);
  return i(), a;
}
function fa(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const _c = /* @__PURE__ */ Symbol("_vte"), Fo = (e) => e.__isTeleport, es = /* @__PURE__ */ Symbol("_leaveCb");
function kc(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== nt) {
        t = n;
        break;
      }
  }
  return t;
}
function da(e) {
  if (!ir(e))
    return Fo(e.type) && e.children ? kc(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && K(n.default))
      return n.default();
  }
}
function Sn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    Sn(
      Fo(n.type) && da(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && Sn(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === V && U(e.children)) {
    const n = va(e.children, !1);
    n && Sn(n, t);
  }
}
function xs(e) {
  if (e.component)
    return xs(e.component.subTree);
  if (e.type === V) {
    const t = U(e.children) && va(e.children, !1);
    return t ? xs(t) : void 0;
  }
  if (e.type !== nt)
    return e;
}
// @__NO_SIDE_EFFECTS__
function ge(e, t) {
  return K(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ke({ name: e.name }, t, { setup: e })
  ) : e;
}
function pa(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Mr(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const yo = /* @__PURE__ */ new WeakMap();
function Cn(e, t, n, o, s = !1) {
  if (U(e)) {
    e.forEach(
      (b, _) => Cn(
        b,
        t && (U(t) ? t[_] : t),
        n,
        o,
        s
      )
    );
    return;
  }
  if (En(o) && !s) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && Cn(e, t, n, o.component.subTree);
    return;
  }
  const r = o.shapeFlag & 4 ? Vo(o.component) : o.el, i = s ? null : r, { i: a, r: l } = e, f = t && t.r, d = a.refs === ce ? a.refs = {} : a.refs, p = a.setupState, h = /* @__PURE__ */ Q(p), g = p === ce ? Ti : (b) => Mr(d, b) ? !1 : ee(h, b), m = (b, _) => !(_ && Mr(d, _));
  if (f != null && f !== l) {
    if (Tr(t), xe(f))
      d[f] = null, g(f) && (p[f] = null);
    else if (/* @__PURE__ */ ze(f)) {
      const b = t;
      m(f, b.k) && (f.value = null), b.k && (d[b.k] = null);
    }
  }
  if (K(l))
    Un(l, a, 12, [i, d]);
  else {
    const b = xe(l), _ = /* @__PURE__ */ ze(l);
    if (b || _) {
      const E = () => {
        if (e.f) {
          const D = b ? g(l) ? p[l] : d[l] : m() || !e.k ? l.value : d[e.k];
          if (s)
            U(D) && Gs(D, r);
          else if (U(D))
            D.includes(r) || D.push(r);
          else if (b)
            d[l] = [r], g(l) && (p[l] = d[l]);
          else {
            const H = [r];
            m(l, e.k) && (l.value = H), e.k && (d[e.k] = H);
          }
        } else b ? (d[l] = i, g(l) && (p[l] = i)) : _ && (m(l, e.k) && (l.value = i), e.k && (d[e.k] = i));
      };
      if (i) {
        const D = () => {
          E(), yo.delete(e);
        };
        D.id = -1, yo.set(e, D), Oe(D, n);
      } else
        Tr(e), E();
    }
  }
}
function Tr(e) {
  const t = yo.get(e);
  t && (t.flags |= 8, yo.delete(e));
}
jo().requestIdleCallback;
jo().cancelIdleCallback;
const En = (e) => !!e.type.__asyncLoader, ir = (e) => e.type.__isKeepAlive;
function $c(e, t) {
  ha(e, "a", t);
}
function ua(e, t) {
  ha(e, "da", t);
}
function ha(e, t, n = Ne) {
  const o = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (Pn(t, o, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      ir(s.parent.vnode) && Sc(o, t, n, s), s = s.parent;
  }
}
function Sc(e, t, n, o) {
  const s = Pn(
    t,
    e,
    o,
    !0
    /* prepend */
  ), r = Pn(
    "um",
    () => Gs(o[t], s),
    n
  );
  r.flags = 16;
}
function Pn(e, t, n = Ne, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...i) => {
      ht();
      const a = Yn(n), l = tt(t, n, e, i);
      return a(), gt(), l;
    });
    return o ? s.unshift(r) : s.push(r), r;
  }
}
const Ct = (e) => (t, n = Ne) => {
  (!Hn || e === "sp") && Pn(e, (...o) => t(...o), n);
}, Cc = Ct("bm"), Lo = Ct("m"), Ec = Ct(
  "bu"
), Ac = Ct("u"), qn = Ct(
  "bum"
), Mc = Ct("um"), Tc = Ct(
  "sp"
), zc = Ct("rtg"), Nc = Ct("rtc");
function Ic(e, t = Ne) {
  Pn("ec", e, t);
}
const Oc = "components", ga = /* @__PURE__ */ Symbol.for("v-ndc");
function Rc(e) {
  return xe(e) ? jc(Oc, e, !1) || e : e || ga;
}
function jc(e, t, n = !0, o = !1) {
  const s = Ve || Ne;
  if (s) {
    const r = s.type;
    {
      const a = _f(
        r,
        !1
      );
      if (a && (a === t || a === Pe(t) || a === Ro(Pe(t))))
        return r;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      zr(s[e] || r[e], t) || // global registration
      zr(s.appContext[e], t)
    );
    return !i && o ? r : i;
  }
}
function zr(e, t) {
  return e && (e[t] || e[Pe(t)] || e[Ro(Pe(t))]);
}
function Ce(e, t, n, o) {
  let s;
  const r = n, i = U(e);
  if (i || xe(e)) {
    const a = i && /* @__PURE__ */ $t(e);
    let l = !1, f = !1;
    a && (l = !/* @__PURE__ */ qe(e), f = /* @__PURE__ */ et(e), e = Po(e)), s = new Array(e.length);
    for (let d = 0, p = e.length; d < p; d++)
      s[d] = t(
        l ? f ? Nt(We(e[d])) : We(e[d]) : e[d],
        d,
        void 0,
        r
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      s = [];
    else {
      s = new Array(e);
      for (let a = 0; a < e; a++)
        s[a] = t(a + 1, a, void 0, r);
    }
  else if (se(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (a, l) => t(a, l, void 0, r)
      );
    else {
      const a = Object.keys(e);
      s = new Array(a.length);
      for (let l = 0, f = a.length; l < f; l++) {
        const d = a[l];
        s[l] = t(e[d], d, l, r);
      }
    }
  else
    s = [];
  return s;
}
const ms = (e) => e ? Pa(e) ? Vo(e) : ms(e.parent) : null, An = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ ke(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => ms(e.parent),
    $root: (e) => ms(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => ma(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      rr(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = nn.bind(e.proxy)),
    $watch: (e) => wc.bind(e)
  })
), ts = (e, t) => e !== ce && !e.__isScriptSetup && ee(e, t), Pc = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: o, data: s, props: r, accessCache: i, type: a, appContext: l } = e;
    if (t[0] !== "$") {
      const h = i[t];
      if (h !== void 0)
        switch (h) {
          case 1:
            return o[t];
          case 2:
            return s[t];
          case 4:
            return n[t];
          case 3:
            return r[t];
        }
      else {
        if (ts(o, t))
          return i[t] = 1, o[t];
        if (s !== ce && ee(s, t))
          return i[t] = 2, s[t];
        if (ee(r, t))
          return i[t] = 3, r[t];
        if (n !== ce && ee(n, t))
          return i[t] = 4, n[t];
        ys && (i[t] = 0);
      }
    }
    const f = An[t];
    let d, p;
    if (f)
      return t === "$attrs" && Te(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (d = a.__cssModules) && (d = d[t])
    )
      return d;
    if (n !== ce && ee(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      p = l.config.globalProperties, ee(p, t)
    )
      return p[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: s, ctx: r } = e;
    return ts(s, t) ? (s[t] = n, !0) : o !== ce && ee(o, t) ? (o[t] = n, !0) : ee(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (r[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: r, type: i }
  }, a) {
    let l;
    return !!(n[a] || e !== ce && a[0] !== "$" && ee(e, a) || ts(t, a) || ee(r, a) || ee(o, a) || ee(An, a) || ee(s.config.globalProperties, a) || (l = i.__cssModules) && l[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ee(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Nr(e) {
  return U(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let ys = !0;
function Dc(e) {
  const t = ma(e), n = e.proxy, o = e.ctx;
  ys = !1, t.beforeCreate && Ir(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: r,
    methods: i,
    watch: a,
    provide: l,
    inject: f,
    // lifecycle
    created: d,
    beforeMount: p,
    mounted: h,
    beforeUpdate: g,
    updated: m,
    activated: b,
    deactivated: _,
    beforeDestroy: E,
    beforeUnmount: D,
    destroyed: H,
    unmounted: q,
    render: te,
    renderTracked: B,
    renderTriggered: J,
    errorCaptured: ne,
    serverPrefetch: ye,
    // public API
    expose: pe,
    inheritAttrs: G,
    // assets
    components: me,
    directives: jt,
    filters: xn
  } = t;
  if (f && Fc(f, o, null), i)
    for (const fe in i) {
      const re = i[fe];
      K(re) && (o[fe] = re.bind(n));
    }
  if (s) {
    const fe = s.call(n, n);
    se(fe) && (e.data = /* @__PURE__ */ Vn(fe));
  }
  if (ys = !0, r)
    for (const fe in r) {
      const re = r[fe], xt = K(re) ? re.bind(n, n) : K(re.get) ? re.get.bind(n, n) : pt, ot = !K(re) && K(re.set) ? re.set.bind(n) : pt, Le = P({
        get: xt,
        set: ot
      });
      Object.defineProperty(o, fe, {
        enumerable: !0,
        configurable: !0,
        get: () => Le.value,
        set: (He) => Le.value = He
      });
    }
  if (a)
    for (const fe in a)
      xa(a[fe], o, n, fe);
  if (l) {
    const fe = K(l) ? l.call(n) : l;
    Reflect.ownKeys(fe).forEach((re) => {
      yc(re, fe[re]);
    });
  }
  d && Ir(d, e, "c");
  function $e(fe, re) {
    U(re) ? re.forEach((xt) => fe(xt.bind(n))) : re && fe(re.bind(n));
  }
  if ($e(Cc, p), $e(Lo, h), $e(Ec, g), $e(Ac, m), $e($c, b), $e(ua, _), $e(Ic, ne), $e(Nc, B), $e(zc, J), $e(qn, D), $e(Mc, q), $e(Tc, ye), U(pe))
    if (pe.length) {
      const fe = e.exposed || (e.exposed = {});
      pe.forEach((re) => {
        Object.defineProperty(fe, re, {
          get: () => n[re],
          set: (xt) => n[re] = xt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  te && e.render === pt && (e.render = te), G != null && (e.inheritAttrs = G), me && (e.components = me), jt && (e.directives = jt), ye && pa(e);
}
function Fc(e, t, n = pt) {
  U(e) && (e = bs(e));
  for (const o in e) {
    const s = e[o];
    let r;
    se(s) ? "default" in s ? r = ro(
      s.from || o,
      s.default,
      !0
    ) : r = ro(s.from || o) : r = ro(s), /* @__PURE__ */ ze(r) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => r.value,
      set: (i) => r.value = i
    }) : t[o] = r;
  }
}
function Ir(e, t, n) {
  tt(
    U(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function xa(e, t, n, o) {
  let s = o.includes(".") ? fa(n, o) : () => n[o];
  if (xe(e)) {
    const r = t[e];
    K(r) && Ye(s, r);
  } else if (K(e))
    Ye(s, e.bind(n));
  else if (se(e))
    if (U(e))
      e.forEach((r) => xa(r, t, n, o));
    else {
      const r = K(e.handler) ? e.handler.bind(n) : t[e.handler];
      K(r) && Ye(s, r, e);
    }
}
function ma(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: r,
    config: { optionMergeStrategies: i }
  } = e.appContext, a = r.get(t);
  let l;
  return a ? l = a : !s.length && !n && !o ? l = t : (l = {}, s.length && s.forEach(
    (f) => bo(l, f, i, !0)
  ), bo(l, t, i)), se(t) && r.set(t, l), l;
}
function bo(e, t, n, o = !1) {
  const { mixins: s, extends: r } = t;
  r && bo(e, r, n, !0), s && s.forEach(
    (i) => bo(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const a = Lc[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const Lc = {
  data: Or,
  props: Rr,
  emits: Rr,
  // objects
  methods: vn,
  computed: vn,
  // lifecycle
  beforeCreate: Ie,
  created: Ie,
  beforeMount: Ie,
  mounted: Ie,
  beforeUpdate: Ie,
  updated: Ie,
  beforeDestroy: Ie,
  beforeUnmount: Ie,
  destroyed: Ie,
  unmounted: Ie,
  activated: Ie,
  deactivated: Ie,
  errorCaptured: Ie,
  serverPrefetch: Ie,
  // assets
  components: vn,
  directives: vn,
  // watch
  watch: Bc,
  // provide / inject
  provide: Or,
  inject: Hc
};
function Or(e, t) {
  return t ? e ? function() {
    return ke(
      K(e) ? e.call(this, this) : e,
      K(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Hc(e, t) {
  return vn(bs(e), bs(t));
}
function bs(e) {
  if (U(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function Ie(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function vn(e, t) {
  return e ? ke(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Rr(e, t) {
  return e ? U(e) && U(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : ke(
    /* @__PURE__ */ Object.create(null),
    Nr(e),
    Nr(t ?? {})
  ) : t;
}
function Bc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = ke(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Ie(e[o], t[o]);
  return n;
}
function ya() {
  return {
    app: null,
    config: {
      isNativeTag: Ti,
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
let Vc = 0;
function Uc(e, t) {
  return function(o, s = null) {
    K(o) || (o = ke({}, o)), s != null && !se(s) && (s = null);
    const r = ya(), i = /* @__PURE__ */ new WeakSet(), a = [];
    let l = !1;
    const f = r.app = {
      _uid: Vc++,
      _component: o,
      _props: s,
      _container: null,
      _context: r,
      _instance: null,
      version: Sf,
      get config() {
        return r.config;
      },
      set config(d) {
      },
      use(d, ...p) {
        return i.has(d) || (d && K(d.install) ? (i.add(d), d.install(f, ...p)) : K(d) && (i.add(d), d(f, ...p))), f;
      },
      mixin(d) {
        return r.mixins.includes(d) || r.mixins.push(d), f;
      },
      component(d, p) {
        return p ? (r.components[d] = p, f) : r.components[d];
      },
      directive(d, p) {
        return p ? (r.directives[d] = p, f) : r.directives[d];
      },
      mount(d, p, h) {
        if (!l) {
          const g = f._ceVNode || be(o, s);
          return g.appContext = r, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(g, d, h), l = !0, f._container = d, d.__vue_app__ = f, Vo(g.component);
        }
      },
      onUnmount(d) {
        a.push(d);
      },
      unmount() {
        l && (tt(
          a,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(d, p) {
        return r.provides[d] = p, f;
      },
      runWithContext(d) {
        const p = sn;
        sn = f;
        try {
          return d();
        } finally {
          sn = p;
        }
      }
    };
    return f;
  };
}
let sn = null;
const qc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Pe(t)}Modifiers`] || e[`${Xt(t)}Modifiers`];
function Yc(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ce;
  let s = n;
  const r = t.startsWith("update:"), i = r && qc(o, t.slice(7));
  i && (i.trim && (s = n.map((d) => xe(d) ? d.trim() : d)), i.number && (s = s.map(Xs)));
  let a, l = o[a = Wo(t)] || // also try camelCase event handler (#2249)
  o[a = Wo(Pe(t))];
  !l && r && (l = o[a = Wo(Xt(t))]), l && tt(
    l,
    e,
    6,
    s
  );
  const f = o[a + "Once"];
  if (f) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[a])
      return;
    e.emitted[a] = !0, tt(
      f,
      e,
      6,
      s
    );
  }
}
const Kc = /* @__PURE__ */ new WeakMap();
function ba(e, t, n = !1) {
  const o = n ? Kc : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let i = {}, a = !1;
  if (!K(e)) {
    const l = (f) => {
      const d = ba(f, t, !0);
      d && (a = !0, ke(i, d));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !r && !a ? (se(e) && o.set(e, null), null) : (U(r) ? r.forEach((l) => i[l] = null) : ke(i, r), se(e) && o.set(e, i), i);
}
function Ho(e, t) {
  return !e || !No(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ee(e, t[0].toLowerCase() + t.slice(1)) || ee(e, Xt(t)) || ee(e, t));
}
function jr(e) {
  const {
    type: t,
    vnode: n,
    proxy: o,
    withProxy: s,
    propsOptions: [r],
    slots: i,
    attrs: a,
    emit: l,
    render: f,
    renderCache: d,
    props: p,
    data: h,
    setupState: g,
    ctx: m,
    inheritAttrs: b
  } = e, _ = xo(e);
  let E, D;
  try {
    if (n.shapeFlag & 4) {
      const q = s || o, te = q;
      E = ct(
        f.call(
          te,
          q,
          d,
          p,
          g,
          h,
          m
        )
      ), D = a;
    } else {
      const q = t;
      E = ct(
        q.length > 1 ? q(
          p,
          { attrs: a, slots: i, emit: l }
        ) : q(
          p,
          null
        )
      ), D = t.props ? a : Wc(a);
    }
  } catch (q) {
    Wt.length = 0, Do(q, e, 1), E = be(nt);
  }
  let H = E;
  if (D && b !== !1) {
    const q = Object.keys(D), { shapeFlag: te } = H;
    q.length && te & 7 && (r && q.some(Io) && (D = Gc(
      D,
      r
    )), H = cn(H, D, !1, !0));
  }
  if (n.dirs && (H = cn(H, null, !1, !0), H.dirs = H.dirs ? H.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const q = Fo(H.type) && da(H) || H;
    Sn(q, n.transition);
  }
  return E = H, xo(_), E;
}
function va(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (Fn(s)) {
      if (s.type !== nt || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const Wc = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || No(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, Gc = (e, t) => {
  const n = {};
  for (const o in e)
    (!Io(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function Jc(e, t, n) {
  const { props: o, children: s, component: r } = e, { props: i, children: a, patchFlag: l } = t, f = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return o ? Pr(o, i, f) : !!i;
    if (l & 8) {
      const d = t.dynamicProps;
      for (let p = 0; p < d.length; p++) {
        const h = d[p];
        if (wa(i, o, h) && !Ho(f, h))
          return !0;
      }
    }
  } else
    return (s || a) && (!a || !a.$stable) ? !0 : o === i ? !1 : o ? i ? Pr(o, i, f) : !0 : !!i;
  return !1;
}
function Pr(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const r = o[s];
    if (!ee(e, r) || wa(t, e, r) && !Ho(n, r))
      return !0;
  }
  return !1;
}
function wa(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && se(o) && se(s) ? !un(o, s) : o !== s;
}
function Xc({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const _a = {}, ka = () => Object.create(_a), $a = (e) => Object.getPrototypeOf(e) === _a;
function Qc(e, t, n, o = !1) {
  const s = {}, r = ka();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Sa(e, t, s, r);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ sc(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
}
function Zc(e, t, n, o) {
  const {
    props: s,
    attrs: r,
    vnode: { patchFlag: i }
  } = e, a = /* @__PURE__ */ Q(s), [l] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (o || i > 0) && !(i & 16)
  ) {
    if (i & 8) {
      const d = e.vnode.dynamicProps;
      for (let p = 0; p < d.length; p++) {
        let h = d[p];
        if (Ho(e.emitsOptions, h))
          continue;
        const g = t[h];
        if (l)
          if (ee(r, h))
            g !== r[h] && (r[h] = g, f = !0);
          else {
            const m = Pe(h);
            s[m] = vs(
              l,
              a,
              m,
              g,
              e,
              !1
            );
          }
        else
          g !== r[h] && (r[h] = g, f = !0);
      }
    }
  } else {
    Sa(e, t, s, r) && (f = !0);
    let d;
    for (const p in a)
      (!t || // for camelCase
      !ee(t, p) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((d = Xt(p)) === p || !ee(t, d))) && (l ? n && // for camelCase
      (n[p] !== void 0 || // for kebab-case
      n[d] !== void 0) && (s[p] = vs(
        l,
        a,
        p,
        void 0,
        e,
        !0
      )) : delete s[p]);
    if (r !== a)
      for (const p in r)
        (!t || !ee(t, p)) && (delete r[p], f = !0);
  }
  f && wt(e.attrs, "set", "");
}
function Sa(e, t, n, o) {
  const [s, r] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let l in t) {
      if (_n(l))
        continue;
      const f = t[l];
      let d;
      s && ee(s, d = Pe(l)) ? !r || !r.includes(d) ? n[d] = f : (a || (a = {}))[d] = f : Ho(e.emitsOptions, l) || (!(l in o) || f !== o[l]) && (o[l] = f, i = !0);
    }
  if (r) {
    const l = /* @__PURE__ */ Q(n), f = a || ce;
    for (let d = 0; d < r.length; d++) {
      const p = r[d];
      n[p] = vs(
        s,
        l,
        p,
        f[p],
        e,
        !ee(f, p)
      );
    }
  }
  return i;
}
function vs(e, t, n, o, s, r) {
  const i = e[n];
  if (i != null) {
    const a = ee(i, "default");
    if (a && o === void 0) {
      const l = i.default;
      if (i.type !== Function && !i.skipFactory && K(l)) {
        const { propsDefaults: f } = s;
        if (n in f)
          o = f[n];
        else {
          const d = Yn(s);
          o = f[n] = l.call(
            null,
            t
          ), d();
        }
      } else
        o = l;
      s.ce && s.ce._setProp(n, o);
    }
    i[
      0
      /* shouldCast */
    ] && (r && !a ? o = !1 : i[
      1
      /* shouldCastTrue */
    ] && (o === "" || o === Xt(n)) && (o = !0));
  }
  return o;
}
const ef = /* @__PURE__ */ new WeakMap();
function Ca(e, t, n = !1) {
  const o = n ? ef : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const r = e.props, i = {}, a = [];
  let l = !1;
  if (!K(e)) {
    const d = (p) => {
      l = !0;
      const [h, g] = Ca(p, t, !0);
      ke(i, h), g && a.push(...g);
    };
    !n && t.mixins.length && t.mixins.forEach(d), e.extends && d(e.extends), e.mixins && e.mixins.forEach(d);
  }
  if (!r && !l)
    return se(e) && o.set(e, Vt), Vt;
  if (U(r))
    for (let d = 0; d < r.length; d++) {
      const p = Pe(r[d]);
      Dr(p) && (i[p] = ce);
    }
  else if (r)
    for (const d in r) {
      const p = Pe(d);
      if (Dr(p)) {
        const h = r[d], g = i[p] = U(h) || K(h) ? { type: h } : ke({}, h), m = g.type;
        let b = !1, _ = !0;
        if (U(m))
          for (let E = 0; E < m.length; ++E) {
            const D = m[E], H = K(D) && D.name;
            if (H === "Boolean") {
              b = !0;
              break;
            } else H === "String" && (_ = !1);
          }
        else
          b = K(m) && m.name === "Boolean";
        g[
          0
          /* shouldCast */
        ] = b, g[
          1
          /* shouldCastTrue */
        ] = _, (b || ee(g, "default")) && a.push(p);
      }
    }
  const f = [i, a];
  return se(e) && o.set(e, f), f;
}
function Dr(e) {
  return e[0] !== "$" && !_n(e);
}
const ar = (e) => e === "_" || e === "_ctx" || e === "$stable", lr = (e) => U(e) ? e.map(ct) : [ct(e)], tf = (e, t, n) => {
  if (t._n)
    return t;
  const o = mc((...s) => lr(t(...s)), n);
  return o._c = !1, o;
}, Ea = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (ar(s)) continue;
    const r = e[s];
    if (K(r))
      t[s] = tf(s, r, o);
    else if (r != null) {
      const i = lr(r);
      t[s] = () => i;
    }
  }
}, Aa = (e, t) => {
  const n = lr(t);
  e.slots.default = () => n;
}, Ma = (e, t, n) => {
  for (const o in t)
    (n || !ar(o)) && (e[o] = t[o]);
}, nf = (e, t, n) => {
  const o = e.slots = ka();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Ma(o, t, n), n && Oi(o, "_", s, !0)) : Ea(t, o);
  } else t && Aa(e, t);
}, of = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let r = !0, i = ce;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? r = !1 : Ma(s, t, n) : (r = !t.$stable, Ea(t, s)), i = t;
  } else t && (Aa(e, t), i = { default: 1 });
  if (r)
    for (const a in s)
      !ar(a) && i[a] == null && delete s[a];
}, Oe = ff;
function sf(e) {
  return rf(e);
}
function rf(e, t) {
  const n = jo();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: s,
    patchProp: r,
    createElement: i,
    createText: a,
    createComment: l,
    setText: f,
    setElementText: d,
    parentNode: p,
    nextSibling: h,
    setScopeId: g = pt,
    insertStaticContent: m
  } = e, b = (u, x, w, M = null, k = null, C = null, I = void 0, z = null, T = !!x.dynamicChildren) => {
    if (u === x)
      return;
    u && !yn(u, x) && (M = N(u), He(u, k, C, !0), u = null), x.patchFlag === -2 && (T = !1, x.dynamicChildren = null), x.dynamicChildren && u && u.dynamicChildren && u.dynamicChildren.hasOnce && (x.dynamicChildren === Vt && (x.dynamicChildren = []), x.dynamicChildren.hasOnce = !0);
    const { type: $, ref: F, shapeFlag: R } = x;
    switch ($) {
      case Bo:
        _(u, x, w, M);
        break;
      case nt:
        E(u, x, w, M);
        break;
      case Tn:
        u == null && D(x, w, M, I);
        break;
      case V:
        me(
          u,
          x,
          w,
          M,
          k,
          C,
          I,
          z,
          T
        );
        break;
      default:
        R & 1 ? te(
          u,
          x,
          w,
          M,
          k,
          C,
          I,
          z,
          T
        ) : R & 6 ? jt(
          u,
          x,
          w,
          M,
          k,
          C,
          I,
          z,
          T
        ) : (R & 64 || R & 128) && $.process(
          u,
          x,
          w,
          M,
          k,
          C,
          I,
          z,
          T,
          Se
        );
    }
    F != null && k ? Cn(F, u && u.ref, C, x || u, !x) : F == null && u && u.ref != null && Cn(u.ref, null, C, u, !0);
  }, _ = (u, x, w, M) => {
    if (u == null)
      o(
        x.el = a(x.children),
        w,
        M
      );
    else {
      const k = x.el = u.el;
      x.children !== u.children && f(k, x.children);
    }
  }, E = (u, x, w, M) => {
    u == null ? o(
      x.el = l(x.children || ""),
      w,
      M
    ) : x.el = u.el;
  }, D = (u, x, w, M) => {
    [u.el, u.anchor] = m(
      u.children,
      x,
      w,
      M,
      u.el,
      u.anchor
    );
  }, H = ({ el: u, anchor: x }, w, M) => {
    let k;
    for (; u && u !== x; )
      k = h(u), o(u, w, M), u = k;
    o(x, w, M);
  }, q = ({ el: u, anchor: x }) => {
    let w;
    for (; u && u !== x; )
      w = h(u), s(u), u = w;
    s(x);
  }, te = (u, x, w, M, k, C, I, z, T) => {
    if (x.type === "svg" ? I = "svg" : x.type === "math" && (I = "mathml"), u == null)
      B(
        x,
        w,
        M,
        k,
        C,
        I,
        z,
        T
      );
    else {
      const $ = u.el && u.el._isVueCE ? u.el : null;
      try {
        $ && $._beginPatch(), ye(
          u,
          x,
          k,
          C,
          I,
          z,
          T
        );
      } finally {
        $ && $._endPatch();
      }
    }
  }, B = (u, x, w, M, k, C, I, z) => {
    let T, $;
    const { props: F, shapeFlag: R, transition: L, dirs: Y } = u;
    if (T = u.el = i(
      u.type,
      C,
      F && F.is,
      F
    ), R & 8 ? d(T, u.children) : R & 16 && ne(
      u.children,
      T,
      null,
      M,
      k,
      ns(u, C),
      I,
      z
    ), Y && Pt(u, null, M, "created"), J(T, u, u.scopeId, I, M), F) {
      for (const ae in F)
        ae !== "value" && !_n(ae) && r(T, ae, null, F[ae], C, M);
      "value" in F && r(T, "value", null, F.value, C), ($ = F.onVnodeBeforeMount) && it($, M, u);
    }
    Y && Pt(u, null, M, "beforeMount");
    const Z = af(k, L);
    Z ? L.beforeEnter(T) : L && !L.persisted && (T[cf] = !0), o(T, x, w), (($ = F && F.onVnodeMounted) || Z || Y) && Oe(() => {
      try {
        $ && it($, M, u), Z && L.enter(T), Y && Pt(u, null, M, "mounted");
      } finally {
      }
    }, k);
  }, J = (u, x, w, M, k) => {
    if (w && g(u, w), M)
      for (let C = 0; C < M.length; C++)
        g(u, M[C]);
    if (k) {
      let C = k.subTree;
      if (x === C || Na(C.type) && (C.ssContent === x || C.ssFallback === x)) {
        const I = k.vnode;
        J(
          u,
          I,
          I.scopeId,
          I.slotScopeIds,
          k.parent
        );
      }
    }
  }, ne = (u, x, w, M, k, C, I, z, T = 0) => {
    for (let $ = T; $ < u.length; $++) {
      const F = u[$] = z ? ft(u[$]) : ct(u[$]);
      b(
        null,
        F,
        x,
        w,
        M,
        k,
        C,
        I,
        z
      );
    }
  }, ye = (u, x, w, M, k, C, I) => {
    const z = x.el = u.el;
    let { patchFlag: T, dynamicChildren: $, dirs: F } = x;
    T |= u.patchFlag & 16;
    const R = u.props || ce, L = x.props || ce;
    let Y;
    if (w && Dt(w, !1), (Y = L.onVnodeBeforeUpdate) && it(Y, w, x, u), F && Pt(x, u, w, "beforeUpdate"), w && Dt(w, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    $ && (!u.dynamicChildren || u.dynamicChildren.length !== $.length) && (T = 0, I = !1, $ = null), (R.innerHTML && L.innerHTML == null || R.textContent && L.textContent == null) && d(z, ""), $ ? pe(
      u.dynamicChildren,
      $,
      z,
      w,
      M,
      ns(x, k),
      C
    ) : I || re(
      u,
      x,
      z,
      null,
      w,
      M,
      ns(x, k),
      C,
      !1
    ), T > 0) {
      if (T & 16)
        G(z, R, L, w, k);
      else if (T & 2 && R.class !== L.class && r(z, "class", null, L.class, k), T & 4 && r(z, "style", R.style, L.style, k), T & 8) {
        const Z = x.dynamicProps;
        for (let ae = 0; ae < Z.length; ae++) {
          const ie = Z[ae], ve = R[ie], Ae = L[ie];
          (Ae !== ve || ie === "value") && r(z, ie, ve, Ae, k, w);
        }
      }
      T & 1 && u.children !== x.children && d(z, x.children);
    } else !I && $ == null && G(z, R, L, w, k);
    ((Y = L.onVnodeUpdated) || F) && Oe(() => {
      Y && it(Y, w, x, u), F && Pt(x, u, w, "updated");
    }, M);
  }, pe = (u, x, w, M, k, C, I) => {
    for (let z = 0; z < x.length; z++) {
      const T = u[z], $ = x[z], F = T.el || Mn(T), R = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        F && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (T.type === V || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !yn(T, $) || // - In the case of a component, it could contain anything.
        T.shapeFlag & 198) ? p(F) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          w
        )
      );
      b(
        T,
        $,
        R,
        null,
        M,
        k,
        C,
        I,
        !0
      );
    }
  }, G = (u, x, w, M, k) => {
    if (x !== w) {
      if (x !== ce)
        for (const C in x)
          !_n(C) && !(C in w) && r(
            u,
            C,
            x[C],
            null,
            k,
            M
          );
      for (const C in w) {
        if (_n(C)) continue;
        const I = w[C], z = x[C];
        I !== z && C !== "value" && r(u, C, z, I, k, M);
      }
      "value" in w && r(u, "value", x.value, w.value, k);
    }
  }, me = (u, x, w, M, k, C, I, z, T) => {
    const $ = x.el = u ? u.el : a(""), F = x.anchor = u ? u.anchor : a("");
    let { patchFlag: R, dynamicChildren: L, slotScopeIds: Y } = x;
    Y && (z = z ? z.concat(Y) : Y), u == null ? (o($, w, M), o(F, w, M), ne(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      x.children || [],
      w,
      F,
      k,
      C,
      I,
      z,
      T
    )) : R > 0 && R & 64 && L && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    u.dynamicChildren && u.dynamicChildren.length === L.length ? (pe(
      u.dynamicChildren,
      L,
      w,
      k,
      C,
      I,
      z
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (x.key != null || k && x === k.subTree) && Ta(
      u,
      x,
      !0
      /* shallow */
    )) : re(
      u,
      x,
      w,
      F,
      k,
      C,
      I,
      z,
      T
    );
  }, jt = (u, x, w, M, k, C, I, z, T) => {
    x.slotScopeIds = z, u == null ? x.shapeFlag & 512 ? k.ctx.activate(
      x,
      w,
      M,
      I,
      T
    ) : xn(
      x,
      w,
      M,
      k,
      C,
      I,
      T
    ) : Kn(u, x, T);
  }, xn = (u, x, w, M, k, C, I) => {
    const z = u.component = xf(
      u,
      M,
      k
    );
    if (ir(u) && (z.ctx.renderer = Se), yf(z, !1, I), z.asyncDep) {
      if (k && k.registerDep(
        z,
        $e,
        I,
        C
      ), !u.el) {
        const T = z.subTree = be(nt);
        E(null, T, x, w), u.placeholder = T.el;
      }
    } else
      $e(
        z,
        u,
        x,
        w,
        k,
        C,
        I
      );
  }, Kn = (u, x, w) => {
    const M = x.component = u.component;
    if (Jc(u, x, w))
      if (M.asyncDep && !M.asyncResolved) {
        x.el = u.el, x.placeholder = u.placeholder, fe(M, x, w);
        return;
      } else
        M.next = x, M.update();
    else
      x.el = u.el, x.placeholder = u.placeholder, M.vnode = x;
  }, $e = (u, x, w, M, k, C, I) => {
    const z = () => {
      if (u.isMounted) {
        let { next: R, bu: L, u: Y, parent: Z, vnode: ae } = u;
        {
          const st = za(u);
          if (st) {
            R && (R.el = ae.el, fe(u, R, I)), st.asyncDep.then(() => {
              const mt = () => {
                u.job.flags & 8 || (k && k.pendingBranch ? Oe(mt, k) : $());
              };
              mt.flags = 48, Oe(mt, k);
            });
            return;
          }
        }
        let ie = R, ve;
        Dt(u, !1), R ? (R.el = ae.el, fe(u, R, I)) : R = ae, L && so(L), (ve = R.props && R.props.onVnodeBeforeUpdate) && it(ve, Z, R, ae), Dt(u, !0);
        const Ae = jr(u), Xe = u.subTree;
        u.subTree = Ae, b(
          Xe,
          Ae,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          p(
            Xe.el || Mn(Xe)
          ),
          // anchor may have changed if it's in a fragment
          N(Xe),
          u,
          k,
          C
        ), R.el = Ae.el, ie === null && Xc(u, Ae.el), Y && Oe(Y, k), (ve = R.props && R.props.onVnodeUpdated) && Oe(
          () => it(ve, Z, R, ae),
          k
        );
      } else {
        let R;
        const { el: L, props: Y } = x, { bm: Z, m: ae, parent: ie, root: ve, type: Ae } = u, Xe = En(x);
        Dt(u, !1), Z && so(Z), !Xe && (R = Y && Y.onVnodeBeforeMount) && it(R, ie, x), Dt(u, !0);
        {
          ve.ce && ve.ce._hasShadowRoot() && ve.ce._injectChildStyle(
            Ae,
            u.parent ? u.parent.type : void 0
          );
          const st = u.subTree = jr(u);
          b(
            null,
            st,
            w,
            M,
            u,
            k,
            C
          ), x.el = st.el;
        }
        if (ae && Oe(ae, k), !Xe && (R = Y && Y.onVnodeMounted)) {
          const st = x;
          Oe(
            () => it(R, ie, st),
            k
          );
        }
        (x.shapeFlag & 256 || ie && En(ie.vnode) && ie.vnode.shapeFlag & 256) && u.a && Oe(u.a, k), u.isMounted = !0, x = w = M = null;
      }
    };
    u.scope.on();
    const T = u.effect = new Hi(z);
    u.scope.off();
    const $ = u.update = T.run.bind(T), F = u.job = T.runIfDirty.bind(T);
    F.i = u, F.id = u.uid, T.scheduler = () => rr(F), Dt(u, !0), $();
  }, fe = (u, x, w) => {
    x.component = u;
    const M = u.vnode.props;
    u.vnode = x, u.next = null, Zc(u, x.props, M, w), of(u, x.children, w), ht(), ra(u), gt();
  }, re = (u, x, w, M, k, C, I, z, T = !1) => {
    const $ = u && u.children, F = u ? u.shapeFlag : 0, R = x.children, { patchFlag: L, shapeFlag: Y } = x;
    if (L > 0) {
      if (L & 128) {
        ot(
          $,
          R,
          w,
          M,
          k,
          C,
          I,
          z,
          T
        );
        return;
      } else if (L & 256) {
        xt(
          $,
          R,
          w,
          M,
          k,
          C,
          I,
          z,
          T
        );
        return;
      }
    }
    Y & 8 ? (F & 16 && O($, k, C), R !== $ && d(w, R)) : F & 16 ? Y & 16 ? ot(
      $,
      R,
      w,
      M,
      k,
      C,
      I,
      z,
      T
    ) : O($, k, C, !0) : (F & 8 && d(w, ""), Y & 16 && ne(
      R,
      w,
      M,
      k,
      C,
      I,
      z,
      T
    ));
  }, xt = (u, x, w, M, k, C, I, z, T) => {
    u = u || Vt, x = x || Vt;
    const $ = u.length, F = x.length, R = Math.min($, F);
    let L;
    for (L = 0; L < R; L++) {
      const Y = x[L] = T ? ft(x[L]) : ct(x[L]);
      b(
        u[L],
        Y,
        w,
        null,
        k,
        C,
        I,
        z,
        T
      );
    }
    $ > F ? O(
      u,
      k,
      C,
      !0,
      !1,
      R
    ) : ne(
      x,
      w,
      M,
      k,
      C,
      I,
      z,
      T,
      R
    );
  }, ot = (u, x, w, M, k, C, I, z, T) => {
    let $ = 0;
    const F = x.length;
    let R = u.length - 1, L = F - 1;
    for (; $ <= R && $ <= L; ) {
      const Y = u[$], Z = x[$] = T ? ft(x[$]) : ct(x[$]);
      if (yn(Y, Z))
        b(
          Y,
          Z,
          w,
          null,
          k,
          C,
          I,
          z,
          T
        );
      else
        break;
      $++;
    }
    for (; $ <= R && $ <= L; ) {
      const Y = u[R], Z = x[L] = T ? ft(x[L]) : ct(x[L]);
      if (yn(Y, Z))
        b(
          Y,
          Z,
          w,
          null,
          k,
          C,
          I,
          z,
          T
        );
      else
        break;
      R--, L--;
    }
    if ($ > R) {
      if ($ <= L) {
        const Y = L + 1, Z = Y < F ? x[Y].el : M;
        for (; $ <= L; )
          b(
            null,
            x[$] = T ? ft(x[$]) : ct(x[$]),
            w,
            Z,
            k,
            C,
            I,
            z,
            T
          ), $++;
      }
    } else if ($ > L)
      for (; $ <= R; )
        He(u[$], k, C, !0), $++;
    else {
      const Y = $, Z = $, ae = /* @__PURE__ */ new Map();
      for ($ = Z; $ <= L; $++) {
        const Be = x[$] = T ? ft(x[$]) : ct(x[$]);
        Be.key != null && ae.set(Be.key, $);
      }
      let ie, ve = 0;
      const Ae = L - Z + 1;
      let Xe = !1, st = 0;
      const mt = new Array(Ae);
      for ($ = 0; $ < Ae; $++) mt[$] = 0;
      for ($ = Y; $ <= R; $++) {
        const Be = u[$];
        if (ve >= Ae) {
          He(Be, k, C, !0);
          continue;
        }
        let rt;
        if (Be.key != null)
          rt = ae.get(Be.key);
        else
          for (ie = Z; ie <= L; ie++)
            if (mt[ie - Z] === 0 && yn(Be, x[ie])) {
              rt = ie;
              break;
            }
        rt === void 0 ? He(Be, k, C, !0) : (mt[rt - Z] = $ + 1, rt >= st ? st = rt : Xe = !0, b(
          Be,
          x[rt],
          w,
          null,
          k,
          C,
          I,
          z,
          T
        ), ve++);
      }
      const yr = Xe ? lf(mt) : Vt;
      for (ie = yr.length - 1, $ = Ae - 1; $ >= 0; $--) {
        const Be = Z + $, rt = x[Be], br = x[Be + 1], vr = Be + 1 < F ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          br.el || Mn(br)
        ) : M;
        mt[$] === 0 ? b(
          null,
          rt,
          w,
          vr,
          k,
          C,
          I,
          z,
          T
        ) : Xe && (ie < 0 || $ !== yr[ie] ? Le(rt, w, vr, 2) : ie--);
      }
    }
  }, Le = (u, x, w, M, k = null) => {
    const { el: C, type: I, transition: z, children: T, shapeFlag: $ } = u;
    if ($ & 6) {
      Le(u.component.subTree, x, w, M);
      return;
    }
    if ($ & 128) {
      u.suspense.move(x, w, M);
      return;
    }
    if ($ & 64) {
      I.move(u, x, w, Se);
      return;
    }
    if (I === V) {
      o(C, x, w);
      for (let R = 0; R < T.length; R++)
        Le(T[R], x, w, M);
      o(u.anchor, x, w);
      return;
    }
    if (I === Tn) {
      H(u, x, w);
      return;
    }
    if (M !== 2 && $ & 1 && z)
      if (M === 0)
        z.persisted && !C[es] ? o(C, x, w) : (z.beforeEnter(C), o(C, x, w), Oe(() => z.enter(C), k));
      else {
        const { leave: R, delayLeave: L, afterLeave: Y } = z, Z = () => {
          u.ctx.isUnmounted ? s(C) : o(C, x, w);
        }, ae = () => {
          const ie = C._isLeaving || !!C[es];
          C._isLeaving && C[es](
            !0
            /* cancelled */
          ), z.persisted && !ie ? Z() : R(C, () => {
            Z(), Y && Y();
          });
        };
        L ? L(C, Z, ae) : ae();
      }
    else
      o(C, x, w);
  }, He = (u, x, w, M = !1, k = !1) => {
    const {
      type: C,
      props: I,
      ref: z,
      children: T,
      dynamicChildren: $,
      shapeFlag: F,
      patchFlag: R,
      dirs: L,
      cacheIndex: Y,
      memo: Z
    } = u;
    if ((R === -2 || $ && $.hasOnce) && (k = !1), z != null && (ht(), Cn(z, null, w, u, !0), gt()), Y != null && (!u.ctx || u.ctx === x) && (x.renderCache[Y] = void 0), F & 256 && x.ctx.deactivate(u))
      return;
    const ae = F & 1 && L, ie = !En(u);
    let ve;
    if (ie && (ve = I && I.onVnodeBeforeUnmount) && it(ve, x, u), F & 6)
      j(u.component, w, M);
    else {
      if (F & 128) {
        u.suspense.unmount(w, M);
        return;
      }
      ae && Pt(u, null, x, "beforeUnmount"), F & 64 ? u.type.remove(
        u,
        x,
        w,
        Se,
        M
      ) : $ && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !$.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (C !== V || R > 0 && R & 64) ? O(
        $,
        x,
        w,
        !1,
        !0
      ) : (C === V && R & 384 || !k && F & 16) && O(T, x, w), M && Wn(u);
    }
    const Ae = Z != null && Y == null;
    (ie && (ve = I && I.onVnodeUnmounted) || ae || Ae) && Oe(() => {
      ve && it(ve, x, u), ae && Pt(u, null, x, "unmounted"), Ae && (u.el = null);
    }, w);
  }, Wn = (u) => {
    const { type: x, el: w, anchor: M, transition: k } = u, C = x === V;
    if (C && !k) {
      Gn(w, M);
      return;
    }
    if (x === Tn) {
      q(u), k && !k.persisted && k.afterLeave && k.afterLeave();
      return;
    }
    const I = C ? xs(u) : u, z = () => {
      C ? p(w) && Gn(w, M) : s(w), k && !k.persisted && k.afterLeave && k.afterLeave();
    };
    if (I && I.shapeFlag & 1 && k && !k.persisted) {
      const { leave: T, delayLeave: $ } = k, F = I.el, R = () => T(F, z);
      $ ? $(F, z, R) : R();
    } else
      z();
  }, Gn = (u, x) => {
    let w;
    for (; u !== x; )
      w = h(u), s(u), u = w;
    s(x);
  }, j = (u, x, w) => {
    const { bum: M, scope: k, job: C, subTree: I, um: z, m: T, a: $ } = u;
    Fr(T), Fr($), M && so(M), k.stop(), C ? (C.flags |= 8, He(I, u, x, w)) : I && (I.transition = u.vnode.transition, He(I, u, x, w)), z && Oe(z, x);
    const F = () => {
      u.isUnmounted = !0;
    };
    F.flags = 16, Oe(F, x);
  }, O = (u, x, w, M = !1, k = !1, C = 0) => {
    for (let I = C; I < u.length; I++)
      He(u[I], x, w, M, k);
  }, N = (u) => {
    if (u.shapeFlag & 6)
      return N(u.component.subTree);
    if (u.shapeFlag & 128)
      return u.suspense.next();
    const x = h(u.anchor || u.el), w = x && x[_c];
    return w ? h(w) : x;
  }, X = (u, x, w) => {
    const M = u && x._vnode ? void 0 : u && u.component ? u.component.uid : gf();
    xc(() => {
      u == null ? x._vnode && He(x._vnode, null, null, !0) : b(
        x._vnode || null,
        u,
        x,
        null,
        null,
        null,
        w
      ), x._vnode = u;
    }, M);
  }, Se = {
    p: b,
    um: He,
    m: Le,
    r: Wn,
    mt: xn,
    mc: ne,
    pc: re,
    pbc: pe,
    n: N,
    o: e
  };
  return {
    render: X,
    hydrate: void 0,
    createApp: Uc(X)
  };
}
function ns({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Dt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function af(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Ta(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (U(o) && U(s))
    for (let r = 0; r < o.length; r++) {
      const i = o[r];
      let a = s[r];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[r] = ft(s[r]), a.el = i.el), !n && a.patchFlag !== -2 && Ta(i, a)), a.type === Bo && (a.patchFlag === -1 && (a = s[r] = ft(a)), a.el = i.el), a.type === Tn && (a = s[r] = ft(a), a.el = i.el, a.anchor = i.anchor), a.type === nt && !a.el && (a.el = i.el);
    }
}
function lf(e) {
  const t = e.slice(), n = [0];
  let o, s, r, i, a;
  const l = e.length;
  for (o = 0; o < l; o++) {
    const f = e[o];
    if (f !== 0) {
      if (s = n[n.length - 1], e[s] < f) {
        t[o] = s, n.push(o);
        continue;
      }
      for (r = 0, i = n.length - 1; r < i; )
        a = r + i >> 1, e[n[a]] < f ? r = a + 1 : i = a;
      f < e[n[r]] && (r > 0 && (t[o] = n[r - 1]), n[r] = o);
    }
  }
  for (r = n.length, i = n[r - 1]; r-- > 0; )
    n[r] = i, i = t[i];
  return n;
}
function za(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : za(t);
}
function Fr(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Mn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Mn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Mn(n.activeBranch) : null;
}
const Na = (e) => e.__isSuspense, cf = /* @__PURE__ */ Symbol("_deferredEnter");
function ff(e, t) {
  t && t.pendingBranch ? U(e) ? t.effects.push(...e) : t.effects.push(e) : gc(e);
}
const V = /* @__PURE__ */ Symbol.for("v-fgt"), Bo = /* @__PURE__ */ Symbol.for("v-txt"), nt = /* @__PURE__ */ Symbol.for("v-cmt"), Tn = /* @__PURE__ */ Symbol.for("v-stc"), Wt = [];
let Ue = null;
function y(e = !1) {
  Wt.push(Ue = e ? null : []);
}
function Ia() {
  Wt.pop(), Ue = Wt[Wt.length - 1] || null;
}
let Dn = 1;
function vo(e, t = !1) {
  Dn += e, e < 0 && Ue && t && (Ue.hasOnce = !0);
}
function Oa(e) {
  return e.dynamicChildren = Dn > 0 ? Ue || Vt : null, Ia(), Dn > 0 && Ue && Ue.push(e), e;
}
function v(e, t, n, o, s, r) {
  return Oa(
    c(
      e,
      t,
      n,
      o,
      s,
      r,
      !0
    )
  );
}
function It(e, t, n, o, s) {
  return Oa(
    be(
      e,
      t,
      n,
      o,
      s,
      !0
    )
  );
}
function Fn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function yn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Ra = ({ key: e }) => e ?? null, io = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? xe(e) || /* @__PURE__ */ ze(e) || K(e) ? { i: Ve, r: e, k: t, f: !!n } : e : null);
function c(e, t = null, n = null, o = 0, s = null, r = e === V ? 0 : 1, i = !1, a = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Ra(t),
    ref: t && io(t),
    scopeId: la,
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
    shapeFlag: r,
    patchFlag: o,
    dynamicProps: s,
    dynamicChildren: null,
    appContext: null,
    ctx: Ve
  };
  return a ? (wo(l, n), r & 128 && e.normalize(l)) : n && (l.shapeFlag |= xe(n) ? 8 : 16), Dn > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Ue && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && Ue.push(l), l;
}
const be = df;
function df(e, t = null, n = null, o = 0, s = null, r = !1) {
  if ((!e || e === ga) && (e = nt), Fn(e)) {
    const a = cn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && wo(a, n), Dn > 0 && !r && Ue) {
      const l = a.shapeFlag & 6 ? Ue.indexOf(e) : -1;
      l > -1 ? Ue[l] = a : Ue.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (kf(e) && (e = e.__vccOpts), t) {
    t = pf(t);
    let { class: a, style: l } = t;
    a && !xe(a) && (t.class = _e(a)), se(l) && (/* @__PURE__ */ sr(l) && !U(l) && (l = ke({}, l)), t.style = Ee(l));
  }
  const i = xe(e) ? 1 : Na(e) ? 128 : Fo(e) ? 64 : se(e) ? 4 : K(e) ? 2 : 0;
  return c(
    e,
    t,
    n,
    o,
    s,
    i,
    r,
    !0
  );
}
function pf(e) {
  return e ? /* @__PURE__ */ sr(e) ? ke({}, e) : $a(e) ? ke({}, e[Fa] || e) : e : null;
}
function cn(e, t, n = !1, o = !1) {
  const { props: s, ref: r, patchFlag: i, children: a, transition: l } = e, f = t ? uf(s || {}, t) : s, d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && Ra(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? U(r) ? r.concat(io(t)) : [r, io(t)] : io(t)
    ) : r,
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
    patchFlag: t && e.type !== V ? i === -1 ? 16 : i | 16 : i,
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
    ssContent: e.ssContent && cn(e.ssContent),
    ssFallback: e.ssFallback && cn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && o && Sn(
    d,
    l.clone(d)
  ), d;
}
function St(e = " ", t = 0) {
  return be(Bo, null, e, t);
}
function De(e, t) {
  const n = be(Tn, null, e);
  return n.staticCount = t, n;
}
function W(e = "", t = !1) {
  return t ? (y(), It(nt, null, e)) : be(nt, null, e);
}
function ct(e) {
  return e == null || typeof e == "boolean" ? be(nt) : U(e) ? be(
    V,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Fn(e) ? ft(e) : be(Bo, null, String(e));
}
function ft(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : cn(e);
}
function wo(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (U(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), wo(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !$a(t) ? t._ctx = Ve : s === 3 && Ve && (Ve.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (K(t)) {
    if (o & 65) {
      wo(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Ve }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [St(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function uf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = _e([t.class, o.class]));
      else if (s === "style")
        t.style = Ee([t.style, o.style]);
      else if (No(s)) {
        const r = t[s], i = o[s];
        i && r !== i && !(U(r) && r.includes(i)) ? t[s] = r ? [].concat(r, i) : i : i == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Io(s) && (t[s] = i);
      } else s !== "" && (t[s] = o[s]);
  }
  return t;
}
function it(e, t, n, o = null) {
  tt(e, t, 7, [
    n,
    o
  ]);
}
const hf = /* @__PURE__ */ ya();
let ja = 0;
function gf() {
  return ja;
}
function xf(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || hf, r = {
    uid: ja++,
    vnode: e,
    type: o,
    parent: t,
    appContext: s,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Fi(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(s.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: Ca(o, s),
    emitsOptions: ba(o, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ce,
    // inheritAttrs
    inheritAttrs: o.inheritAttrs,
    // state
    ctx: ce,
    data: ce,
    props: ce,
    attrs: ce,
    slots: ce,
    refs: ce,
    setupState: ce,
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = Yc.bind(null, r), e.ce && e.ce(r), r;
}
let Ne = null;
const mf = () => Ne || Ve;
let _o, Ln;
{
  const e = jo(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (r) => {
      s.length > 1 ? s.forEach((i) => i(r)) : s[0](r);
    };
  };
  _o = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Ne = n
  ), Ln = t(
    "__VUE_SSR_SETTERS__",
    (n) => Hn = n
  );
}
const Yn = (e) => {
  const t = Ne;
  return _o(e), e.scope.on(), () => {
    e.scope.off(), _o(t);
  };
}, Lr = () => {
  Ne && Ne.scope.off(), _o(null);
};
function Pa(e) {
  return e.vnode.shapeFlag & 4;
}
let Hn = !1;
function yf(e, t = !1, n = !1) {
  t && Ln(t);
  const { props: o, children: s } = e.vnode, r = Pa(e);
  Qc(e, o, r, t), nf(e, s, n || t);
  const i = r ? bf(e, t) : void 0;
  return t && Ln(!1), i;
}
function bf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Pc);
  const { setup: o } = n;
  if (o) {
    ht();
    const s = e.setupContext = o.length > 1 ? wf(e) : null, r = Yn(e), i = Un(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = zi(i);
    if (gt(), r(), (a || e.sp) && !En(e) && pa(e), a) {
      if (i.then(Lr, Lr), t)
        return i.then((l) => {
          Ln(!0);
          try {
            Hr(e, l, t);
          } finally {
            Ln(!1);
          }
        }).catch((l) => {
          Do(l, e, 0, void 0, !0), e.ssrRender = (f, d) => d("<!---->");
        });
      e.asyncDep = i;
    } else
      Hr(e, i);
  } else
    Da(e);
}
function Hr(e, t, n) {
  K(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : se(t) && (e.setupState = na(t)), Da(e);
}
function Da(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || pt);
  {
    const s = Yn(e);
    ht();
    try {
      Dc(e);
    } finally {
      gt(), s();
    }
  }
}
const Fa = /* @__PURE__ */ Symbol(), vf = {
  get(e, t) {
    return Te(e, "get", ""), t === Fa ? e : e[t];
  }
};
function wf(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, vf),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Vo(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(na(rc(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in An)
        return An[n](e);
    },
    has(t, n) {
      return n in t || n in An;
    }
  })) : e.proxy;
}
function _f(e, t = !0) {
  return K(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function kf(e) {
  return K(e) && "__vccOpts" in e;
}
const P = (e, t) => /* @__PURE__ */ fc(e, t, Hn);
function $f(e, t, n) {
  try {
    vo(-1);
    const o = arguments.length;
    return o === 2 ? se(t) && !U(t) ? Fn(t) ? be(e, null, [t]) : be(e, t) : be(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && Fn(n) && (n = [n]), be(e, t, n));
  } finally {
    vo(1);
  }
}
const Sf = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ws;
const Br = typeof window < "u" && window.trustedTypes;
if (Br)
  try {
    ws = /* @__PURE__ */ Br.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const La = ws ? (e) => ws.createHTML(e) : (e) => e, Cf = "http://www.w3.org/2000/svg", Ef = "http://www.w3.org/1998/Math/MathML", bt = typeof document < "u" ? document : null, Vr = bt && /* @__PURE__ */ bt.createElement("template"), Af = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? bt.createElementNS(Cf, e) : t === "mathml" ? bt.createElementNS(Ef, e) : n ? bt.createElement(e, { is: n }) : bt.createElement(e);
    return e === "select" && o && o.multiple != null && s.setAttribute("multiple", o.multiple), s;
  },
  createText: (e) => bt.createTextNode(e),
  createComment: (e) => bt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => bt.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, o, s, r) {
    const i = n ? n.previousSibling : t.lastChild;
    if (s && (s === r || s.nextSibling))
      for (; t.insertBefore(s.cloneNode(!0), n), !(s === r || !(s = s.nextSibling)); )
        ;
    else {
      Vr.innerHTML = La(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Vr.content;
      if (o === "svg" || o === "mathml") {
        const l = a.firstChild;
        for (; l.firstChild; )
          a.appendChild(l.firstChild);
        a.removeChild(l);
      }
      t.insertBefore(a, n);
    }
    return [
      // first
      i ? i.nextSibling : t.firstChild,
      // last
      n ? n.previousSibling : t.lastChild
    ];
  }
}, Mf = /* @__PURE__ */ Symbol("_vtc");
function Tf(e, t, n) {
  const o = e[Mf];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const ko = /* @__PURE__ */ Symbol("_vod"), Ha = /* @__PURE__ */ Symbol("_vsh"), zf = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[ko] = Nf(e, n);
    const { transition: o } = n;
    o && t ? o.beforeEnter(e) : bn(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: o }) {
    !t != !n && (o ? t ? (o.beforeEnter(e), bn(e, !0), o.enter(e)) : o.leave(e, () => {
      bn(e, !1);
    }) : bn(e, t));
  },
  beforeUnmount(e, { value: t }) {
    bn(e, t);
  }
};
function bn(e, t) {
  e.style.display = t ? e[ko] : "none", e[Ha] = !t;
}
let Zn;
function Nf(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (Ba(Zn || (Zn = document.createElement("div")), null, o), n = Zn.style.display, Zn.style.cssText = ""), n === "none" ? "" : n;
}
const If = /* @__PURE__ */ Symbol(""), Of = /(?:^|;)\s*display\s*:/;
function Ba(e, t, n) {
  const o = e.style, s = xe(n);
  let r = !1;
  if (n && !s) {
    if (t)
      if (xe(t))
        for (const i of t.split(";")) {
          const a = i.slice(0, i.indexOf(":")).trim();
          n[a] == null && wn(o, a, "");
        }
      else
        for (const i in t)
          n[i] == null && wn(o, i, "");
    for (const i in n) {
      i === "display" && (r = !0);
      const a = n[i];
      a != null ? jf(
        e,
        i,
        !xe(t) && t ? t[i] : void 0,
        a
      ) || wn(o, i, a) : wn(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[If];
      i && (n += ";" + i), o.cssText = n, r = Of.test(n);
    }
  } else t && e.removeAttribute("style");
  ko in e && ((!s || t !== n) && (e[ko] = r ? o.display : ""), e[Ha] && (o.display = "none"));
}
const eo = /\s*!important$/;
function wn(e, t, n) {
  if (U(n))
    n.forEach((o) => wn(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    eo.test(n) ? e.setProperty(t, n.replace(eo, ""), "important") : e.setProperty(t, n);
  else {
    const o = Rf(e, t);
    eo.test(n) ? e.setProperty(
      Xt(o),
      n.replace(eo, ""),
      "important"
    ) : e[o] = n;
  }
}
const Ur = ["Webkit", "Moz", "ms"], os = {};
function Rf(e, t) {
  const n = os[t];
  if (n)
    return n;
  let o = Pe(t);
  if (o !== "filter" && o in e)
    return os[t] = o;
  o = Ro(o);
  for (let s = 0; s < Ur.length; s++) {
    const r = Ur[s] + o;
    if (r in e)
      return os[t] = r;
  }
  return t;
}
function jf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && xe(o) && n === o;
}
const qr = "http://www.w3.org/1999/xlink";
function Yr(e, t, n, o, s, r = Pl(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(qr, t.slice(6, t.length)) : e.setAttributeNS(qr, t, n) : n == null || r && !Ri(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : ut(n) ? String(n) : n
  );
}
function Kr(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? La(n) : n);
    return;
  }
  const r = e.tagName;
  if (t === "value" && r !== "PROGRESS" && // custom elements may use _value internally
  !r.includes("-")) {
    const a = r === "OPTION" ? e.getAttribute("value") || "" : e.value, l = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (a !== l || !("_value" in e)) && (e.value = l), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let i = !1;
  if (n === "" || n == null) {
    const a = typeof e[t];
    a === "boolean" ? n = Ri(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function Ht(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function Pf(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const Wr = /* @__PURE__ */ Symbol("_vei");
function Df(e, t, n, o, s = null) {
  const r = e[Wr] || (e[Wr] = {}), i = r[t];
  if (o && i)
    i.value = o;
  else {
    const [a, l] = Hf(t);
    if (o) {
      const f = r[t] = Uf(
        o,
        s
      );
      Ht(e, a, f, l);
    } else i && (Pf(e, a, i, l), r[t] = void 0);
  }
}
const Ff = /(Once|Passive|Capture)$/, Lf = /^on:?(?:Once|Passive|Capture)$/;
function Hf(e) {
  let t, n;
  for (; (n = e.match(Ff)) && !Lf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Xt(e.slice(2)), t];
}
let ss = 0;
const Bf = /* @__PURE__ */ Promise.resolve(), Vf = () => ss || (Bf.then(() => ss = 0), ss = Date.now());
function Uf(e, t) {
  const n = (o) => {
    if (!o._vts)
      o._vts = Date.now();
    else if (o._vts <= n.attached)
      return;
    const s = n.value;
    if (U(s)) {
      const r = o.stopImmediatePropagation;
      o.stopImmediatePropagation = () => {
        r.call(o), o._stopped = !0;
      };
      const i = s.slice(), a = [o];
      for (let l = 0; l < i.length && !o._stopped; l++) {
        const f = i[l];
        f && tt(
          f,
          t,
          5,
          a
        );
      }
    } else
      tt(
        s,
        t,
        5,
        [o]
      );
  };
  return n.value = e, n.attached = Vf(), n;
}
const Gr = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, qf = (e, t, n, o, s, r) => {
  const i = s === "svg";
  t === "class" ? Tf(e, o, i) : t === "style" ? Ba(e, n, o) : No(t) ? Io(t) || Df(e, t, n, o, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Yf(e, t, o, i)) ? (Kr(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Yr(e, t, o, i, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Kf(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !xe(o))) ? Kr(e, Pe(t), o, r, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), Yr(e, t, o, i));
};
function Yf(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Gr(t) && K(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return Gr(t) && xe(n) ? !1 : t in e;
}
function Kf(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = Pe(t);
  return Array.isArray(n) ? n.some((s) => Pe(s) === o) : Object.keys(n).some((s) => Pe(s) === o);
}
const $o = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return U(t) ? (n) => so(t, n) : t;
};
function Wf(e) {
  e.target.composing = !0;
}
function Jr(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Ut = /* @__PURE__ */ Symbol("_assign"), to = /* @__PURE__ */ Symbol("_initialValue");
function rs(e, t, n) {
  return t && (e = e.trim()), n && (e = Xs(e)), e;
}
const Va = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[to] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[to] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Ut] = $o(s);
    const r = o || s.props && s.props.type === "number";
    Ht(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Ut](rs(e.value, n, r));
    }), (n || r) && Ht(e, "change", () => {
      e.value = rs(e.value, n, r);
    }), t || (Ht(e, "compositionstart", Wf), Ht(e, "compositionend", Jr), Ht(e, "change", Jr));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", r = e[to];
    delete e[to], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[Ut](rs(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: r } }, i) {
    if (e[Ut] = $o(i), e.composing) return;
    const a = (r || e.type === "number") && !/^0\d/.test(e.value) ? Xs(e.value) : e.value, l = t ?? "";
    if (a === l)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === l) || (e.value = l);
  }
}, Gf = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[Ut] = $o(n), Ht(e, "change", () => {
      const o = e._modelValue, s = Jf(e), r = e.checked, i = e[Ut];
      if (U(o)) {
        const a = ji(o, s), l = a !== -1;
        if (r && !l)
          i(o.concat(s));
        else if (!r && l) {
          const f = [...o];
          f.splice(a, 1), i(f);
        }
      } else if (an(o)) {
        const a = new Set(o);
        r ? a.add(s) : a.delete(s), i(a);
      } else
        i(Ua(e, r));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: Xr,
  beforeUpdate(e, t, n) {
    e[Ut] = $o(n), Xr(e, t, n);
  }
};
function Xr(e, { value: t, oldValue: n }, o) {
  e._modelValue = t;
  let s;
  if (U(t))
    s = ji(t, o.props.value) > -1;
  else if (an(t))
    s = t.has(o.props.value);
  else {
    if (t === n) return;
    s = un(t, Ua(e, !0));
  }
  e.checked !== s && (e.checked = s);
}
function Jf(e) {
  return "_value" in e ? e._value : e.value;
}
function Ua(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const Xf = /* @__PURE__ */ ke({ patchProp: qf }, Af);
let Qr;
function Qf() {
  return Qr || (Qr = sf(Xf));
}
const Zf = ((...e) => {
  const t = Qf().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = td(o);
    if (!s) return;
    const r = t._component;
    !K(r) && !r.render && !r.template && (r.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, ed(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function ed(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function td(e) {
  return xe(e) ? document.querySelector(e) : e;
}
const nd = {
  CHAT_CHANGED: "chat_id_changed",
  CHARACTER_EDITED: "character_edited",
  CHARACTER_DELETED: "characterDeleted",
  CHARACTER_RENAMED: "character_renamed"
};
class Je extends Error {
  constructor(t, n) {
    super(t, n), this.name = "TavernAdapterError";
  }
}
function qa() {
  return globalThis.SillyTavern;
}
function od(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function cr() {
  var e;
  try {
    return typeof ((e = qa()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Rt() {
  const e = qa();
  if (!e || typeof e.getContext != "function")
    throw new Je(
      "无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。"
    );
  let t;
  try {
    t = e.getContext();
  } catch (n) {
    throw new Je("无法连接酒馆：调用 SillyTavern.getContext() 失败。", {
      cause: n
    });
  }
  if (!t || typeof t != "object")
    throw new Je("无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。");
  return t;
}
function Bn() {
  let e;
  try {
    e = Rt();
  } catch {
    return null;
  }
  const t = e.characters;
  if (!Array.isArray(t) || t.length === 0) return null;
  const n = e.characterId;
  if (n == null || n === "") return null;
  const o = typeof n == "number" ? n : Number(n);
  if (Number.isInteger(o) && o >= 0 && o < t.length)
    return t[o] ?? null;
  if (typeof n == "string") {
    const s = t.find(
      (r) => !!r && typeof r == "object" && (r.avatar === n || r.id === n)
    );
    if (s) return s;
  }
  return null;
}
function sd() {
  let e;
  try {
    e = Rt().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...nd };
  if (t && typeof t == "object")
    for (const [o, s] of Object.entries(t))
      typeof s == "string" && (n[o] = s);
  if (e && typeof e == "object")
    for (const [o, s] of Object.entries(e))
      typeof s == "string" && (n[o] = s);
  return n;
}
function rd() {
  let e;
  try {
    e = Rt().eventSource;
  } catch {
    e = void 0;
  }
  if (e && typeof e.on == "function")
    return e;
  const t = globalThis.eventSource;
  if (t && typeof t.on == "function")
    return t;
  throw new Je("无法订阅酒馆事件：eventSource 不可用。");
}
function id(e) {
  const t = sd();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function Gt(e, t) {
  if (typeof t != "function")
    throw new Je("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new Je("订阅酒馆事件失败：事件名不能为空。");
  const n = id(e), o = rd();
  o.on(n, t);
  let s = !1;
  return () => {
    if (!s) {
      s = !0;
      try {
        typeof o.removeListener == "function" ? o.removeListener(n, t) : typeof o.off == "function" && o.off(n, t);
      } catch (r) {
        console.warn(`[smallphone] 取消酒馆事件订阅失败：${n}`, r);
      }
    }
  };
}
function ad() {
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
function ld() {
  let e;
  try {
    const o = Rt();
    typeof o.getRequestHeaders == "function" && (e = o.getRequestHeaders());
  } catch {
  }
  if (!e)
    try {
      const o = globalThis.getRequestHeaders;
      typeof o == "function" && (e = o());
    } catch {
    }
  const t = {};
  if (e && typeof e == "object" && !Array.isArray(e))
    for (const [o, s] of Object.entries(e))
      (typeof s == "string" || typeof s == "number" || typeof s == "boolean") && (t[o] = String(s));
  const n = (o) => Object.keys(t).some((s) => s.toLowerCase() === o.toLowerCase());
  if (n("Content-Type") || (t["Content-Type"] = "application/json"), !n("X-CSRF-Token")) {
    const o = ad();
    o && (t["X-CSRF-Token"] = o);
  }
  return t;
}
async function cd(e) {
  try {
    if (e && typeof e.text == "function") {
      const t = await e.text();
      if (typeof t == "string" && t.trim()) {
        try {
          const n = JSON.parse(t);
          if (n && typeof n == "object") {
            const o = [];
            if (typeof n.message == "string" && n.message.trim() && o.push(n.message.trim()), typeof n.error == "string" && n.error.trim()) o.push(n.error.trim());
            else if (n.error && typeof n.error == "object")
              try {
                o.push(JSON.stringify(n.error));
              } catch {
              }
            if (o.length > 0) return o.join(" - ").slice(0, 600);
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
async function fd(e, t) {
  if (!e || typeof e != "object")
    throw new Je("保存角色卡失败：当前角色不存在或尚未加载。");
  const n = e.avatar;
  if (typeof n != "string" || n.trim() === "")
    throw new Je(
      "保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。"
    );
  const o = globalThis.fetch;
  if (typeof o != "function")
    throw new Je("保存角色卡失败：当前环境不支持 fetch。");
  const s = {
    avatar: n,
    data: {
      extensions: {
        smallphone: t
      }
    }
  };
  let r;
  try {
    r = JSON.stringify(s);
  } catch (f) {
    throw new Je("保存角色卡失败：小手机状态无法序列化为 JSON。", {
      cause: f
    });
  }
  let i;
  try {
    i = await o("/api/characters/merge-attributes", {
      method: "POST",
      headers: ld(),
      body: r
    });
  } catch (f) {
    throw new Je(
      `保存角色卡失败：无法连接酒馆服务器（${od(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const f = i && typeof i.status == "number" ? i.status : 0, d = i && typeof i.statusText == "string" ? i.statusText : "", p = await cd(i), h = f ? `HTTP ${f}${d ? ` ${d}` : ""}` : "未知状态";
    throw new Je(
      `保存角色卡失败：酒馆返回 ${h}${p ? `（${p}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, l = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  l.smallphone = t, a.extensions = l, e.data = a;
}
const Ya = "smallphone", zt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, dd = 0, pd = 1;
class _s extends Error {
  constructor(t, n) {
    super(t, n), this.name = "CardStateError";
  }
}
function ue(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function le(e, t = "") {
  return typeof e == "string" ? e : t;
}
function fr(e) {
  return typeof e == "string" && e.trim() !== "" ? e : void 0;
}
function hn(e) {
  if (typeof e != "string") return e;
  const t = e.trim();
  if (!t || !/^[\[{]/.test(t)) return e;
  try {
    return JSON.parse(t);
  } catch {
    return e;
  }
}
function Ka(e) {
  const t = hn(e);
  return ue(t) ? t : {};
}
function gn(e) {
  const t = hn(e);
  return Array.isArray(t) ? t : [];
}
function ks(e) {
  if (Array.isArray(e))
    return e.map((t) => ks(t));
  if (ue(e)) {
    const t = {};
    for (const [n, o] of Object.entries(e))
      t[n] = ks(o);
    return t;
  }
  return e;
}
function Wa(e) {
  if (!e || typeof e != "object") return {};
  const t = e.data;
  if (!ue(t)) return {};
  const n = t.extensions;
  if (!ue(n)) return {};
  const o = n[zt.extension];
  if (!ue(o)) return {};
  const s = hn(o[zt.variables]);
  return ue(s) ? s : {};
}
function ud(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!ue(t)) return;
  const n = t.extensions;
  if (ue(n))
    return n[Ya];
}
function Ga(e) {
  if (!ue(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!ue(t) || !ue(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!ue(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !ue(n.map) || !ue(e.modules)) return !1;
  const o = e.settings;
  return !(!ue(o) || !ue(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function hd(e) {
  const t = Ka(e);
  return {
    id: fr(t.id) ?? "user",
    // 默认姓名保留 {{user}} 模板，由酒馆/上层按当前用户名替换；不把它当固定文字。
    name: le(t.name, "{{user}}"),
    nickname: le(t.nickname),
    avatar: le(t.avatar),
    email: le(t.email),
    bio: le(t.bio),
    state: le(t.state),
    phoneBg: le(t.phoneBg),
    chatListBg: le(t.chatListBg),
    font: le(t.font),
    roleCode: dd
  };
}
function gd(e) {
  const t = [];
  for (const n of gn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: fr(n.id) ?? `legacy-contact-${o + 1}`,
      name: le(n.name),
      nickname: le(n.nickname),
      avatar: le(n.avatar),
      email: le(n.email),
      chatBg: le(n.chatBg),
      dynamicBg: le(n.dynamicBg),
      onlineStyle: le(n.onlineStyle),
      roleCode: pd + o
    });
  }
  return t;
}
function Zr(e) {
  const t = hn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function xd(e) {
  const t = [];
  for (const n of gn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: fr(n.id) ?? `legacy-group-${o + 1}`,
      name: le(n.name),
      avatar: le(n.avatar),
      mainMembers: Zr(n.mainMembers),
      otherMembers: Zr(n.otherMembers),
      description: le(n.description),
      chatBg: le(n.chatBg)
    });
  }
  return t;
}
function ei(e) {
  return gn(e).filter((t) => typeof t == "string" && t !== "");
}
function md(e) {
  const t = [];
  for (const n of gn(e)) {
    if (!ue(n)) continue;
    const o = le(n.url);
    o && t.push({
      url: o,
      artist: le(n.artist),
      title: le(n.title)
    });
  }
  return t;
}
function yd(e) {
  const t = [];
  for (const n of gn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function So(e) {
  const t = [];
  for (const n of gn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function bd(e) {
  const t = So(e[zt.stickers]), n = So(e[zt.stickerLibrary]), o = [], s = /* @__PURE__ */ new Set();
  for (const r of [...t, ...n]) {
    const i = `${r.name}\0${r.url}`;
    s.has(i) || (s.add(i), o.push(r));
  }
  return o;
}
function vd(e) {
  const t = hn(e);
  return ue(t) ? ks(t) : { name: "", districts: [] };
}
function wd(e, t) {
  return {
    backgrounds: ei(e.backgrounds),
    randomAvatars: ei(e.randomAvatars),
    music: md(e.music),
    fonts: yd(e.fonts),
    stickers: bd(t),
    map: vd(e.map)
  };
}
function _d(e, t = Date.now()) {
  const n = Wa(e), o = Ka(n[zt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: hd(o.user),
      contacts: gd(o.characters),
      groups: xd(o.groups)
    },
    assets: wd(o, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function kd(e) {
  const t = Wa(e), n = hn(t[zt.phoneData]);
  return ue(n) && Object.keys(n).length > 0 ? !0 : So(t[zt.stickers]).length > 0 || So(t[zt.stickerLibrary]).length > 0;
}
function $s(e) {
  const t = ud(e);
  if (t != null) {
    if (!Ga(t))
      throw new _s(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: _d(e),
    isNew: !0,
    source: kd(e) ? "legacy" : "empty"
  };
}
async function $d(e, t) {
  if (!e || typeof e != "object")
    throw new _s("保存小手机数据失败：当前没有可保存的角色。");
  if (!Ga(t))
    throw new _s("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, o = Date.now(), s = o > n ? o : n + 1, r = { ...t, updatedAt: s };
  await fd(e, r), t.updatedAt = s;
  const i = ue(e.data) ? e.data : {}, a = ue(i.extensions) ? i.extensions : {};
  return a[Ya] = t, i.extensions = a, e.data = i, t;
}
function Sd(e, t = {}) {
  if (typeof e != "function") return () => {
  };
  const n = Array.isArray(t.events) && t.events.length > 0 ? t.events.filter((i) => typeof i == "string" && i !== "") : ["CHAT_CHANGED", "CHARACTER_EDITED"], o = [];
  for (const i of n)
    try {
      o.push(
        Gt(i, () => {
          let a = null;
          try {
            a = Bn();
          } catch {
            a = null;
          }
          e(a);
        })
      );
    } catch (a) {
      console.warn(`[smallphone] 无法订阅酒馆事件 ${i}：`, a);
    }
  let s = !1;
  const r = () => {
    if (!s) {
      s = !0;
      for (const i of o.splice(0))
        try {
          i();
        } catch {
        }
    }
  };
  if (t.immediate) {
    let i = null;
    try {
      i = Bn();
    } catch {
      i = null;
    }
    try {
      e(i);
    } catch (a) {
      console.error("[smallphone] onActiveCharacterChange 立即回调失败：", a);
    }
  }
  return r;
}
const S = /* @__PURE__ */ Vn({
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
let At = null, _t = null, is = !1;
function Co(e) {
  return e instanceof Error ? e.message : String(e);
}
async function Ja() {
  if (!(S.initialized || is)) {
    is = !0;
    try {
      if (!cr()) {
        S.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = Bn();
      if (S.character = e, !e) {
        S.error = "当前没有选中角色卡，请先进到一张角色卡。", S.ready = !0, S.initialized = !0;
        return;
      }
      const t = $s(e);
      S.state = t.state, S.savedAt = t.state.updatedAt || null, S.error = null, S.ready = !0, S.initialized = !0, t.isNew && await Uo(), At == null || At(), At = Sd((n) => {
        var o;
        if (!n) {
          S.character = null, S.state = null, S.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((o = S.character) == null ? void 0 : o.avatar) && S.state) {
          if (!S.saving)
            try {
              const s = $s(n);
              s.source === "smallphone" && (S.state = s.state, S.character = n);
            } catch (s) {
              S.error = Co(s);
            }
          return;
        }
        Xa(n);
      });
    } catch (e) {
      S.error = Co(e), S.ready = !0, S.initialized = !0;
    } finally {
      is = !1;
    }
  }
}
async function Xa(e = Bn()) {
  try {
    if (_t && (clearTimeout(_t), _t = null), S.character = e, S.error = null, S.activeModule = null, S.activeConversation = null, !e) {
      S.state = null, S.error = "当前没有选中角色卡。";
      return;
    }
    const t = $s(e);
    S.state = t.state, S.savedAt = t.state.updatedAt || null, S.saveError = null, t.isNew && await Uo();
  } catch (t) {
    S.state = null, S.error = Co(t);
  }
}
function fn(e = 350) {
  _t && clearTimeout(_t), _t = setTimeout(() => {
    _t = null, Uo();
  }, e);
}
async function Uo() {
  const e = S.character, t = S.state;
  if (!e || !t) return !1;
  S.saving = !0;
  try {
    return await $d(/* @__PURE__ */ Q(e), /* @__PURE__ */ Q(t)), S.savedAt = t.updatedAt, S.saveError = null, !0;
  } catch (n) {
    return S.saveError = Co(n), !1;
  } finally {
    S.saving = !1;
  }
}
function ti() {
  S.visible = !0, S.initialized || Ja();
}
function ni() {
  S.visible = !1;
}
function no(e) {
  S.activeModule = e, S.activeConversation = null;
}
function dn() {
  S.activeModule = null, S.activeConversation = null;
}
function Cd() {
  _t && clearTimeout(_t), At == null || At(), At = null;
}
const Ed = 4, Ad = 2, Qa = 1, Md = 65535, Td = 0, zd = 255, Nd = 0, Ss = 2e3, oi = 2099;
class Jt extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const Id = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, Od = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function Me(e) {
  return String(e).padStart(2, "0");
}
function Rd(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function jd(e, t) {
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
      return Rd(e) ? 29 : 28;
    default:
      return 0;
  }
}
function Za(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > jd(e.year, e.month) ? `${e.year} 年 ${Me(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function si(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new Jt(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new Jt(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function Pd(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new Jt("日期时间无效：Invalid Date");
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
    throw new Jt(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = Id.exec(t);
  if (!n)
    throw new Jt(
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
function Cs(e, t, n) {
  let o, s, r;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, s = e.floor, r = e.roleCode) : (o = e, s = t, r = n), si("楼层号 floor", s, Qa, Md), si("角色编码 roleCode", r, Td, zd);
  const i = Pd(o);
  if (i.year < Ss || i.year > oi)
    throw new Jt(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${Ss}–${oi}`
    );
  const a = Za(i);
  if (a !== null)
    throw new Jt(`日期时间无效：${a}`);
  const l = s.toString(16).toUpperCase().padStart(Ed, "0"), f = r.toString(16).toUpperCase().padStart(Ad, "0"), d = Me(i.year % 100) + Me(i.month) + Me(i.day) + Me(i.hour) + Me(i.minute) + Me(i.second);
  return `${l}${d}${f}`;
}
function Es(e) {
  if (typeof e != "string")
    return null;
  const t = Od.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < Qa)
    return null;
  const s = {
    year: Ss + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (Za(s) !== null)
    return null;
  const r = t[8], i = parseInt(r, 16), a = `${s.year}-${Me(s.month)}-${Me(s.day)} ${Me(s.hour)}:${Me(s.minute)}:${Me(s.second)}`, l = s.second === 0 ? `${Me(s.hour)}:${Me(s.minute)}` : `${Me(s.hour)}:${Me(s.minute)}:${Me(s.second)}`;
  return {
    id: e,
    floor: o,
    floorHex: n,
    year: s.year,
    month: s.month,
    day: s.day,
    hour: s.hour,
    minute: s.minute,
    second: s.second,
    dateTime: a,
    time: l,
    roleCode: i,
    roleHex: r,
    isSelf: i === Nd
  };
}
function qo(e) {
  return typeof e == "string" && Es(e) !== null;
}
const Dd = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Fd = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, Ld = /^[0-9A-Za-z]{18}$/, Hd = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, Bd = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function Vd(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (h, g, m, b) => {
    var _;
    (_ = t.onIssue) == null || _.call(t, { line: h, code: g, message: m, raw: b });
  }, o = e.split(/\r\n|\r|\n/), s = [];
  let r = null, i = null;
  for (let h = 0; h < o.length; h += 1) {
    const g = o[h], m = h + 1, b = g.trim();
    if (b === "")
      continue;
    const _ = Dd.exec(b);
    if (_ !== null) {
      const me = _[2].trim();
      if (i = null, me === "") {
        r = null, n(m, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", g);
        continue;
      }
      r = {
        kind: _[1] === "私聊" ? "private" : "group",
        conversationName: me,
        startLine: m
      };
      continue;
    }
    const E = b.split(/\s+/, 1)[0] ?? "";
    if (!Ld.test(E))
      continue;
    if (r === null) {
      n(m, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", g);
      continue;
    }
    const D = Fd.exec(b);
    if (D === null) {
      n(m, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", g);
      continue;
    }
    const H = D[1], q = Es(H);
    if (q === null) {
      n(m, "invalid-id", `消息编号无效：${H}`, g);
      continue;
    }
    const te = Number(D[2]), B = Number(D[3]), J = D[4] === void 0 ? 0 : Number(D[4]);
    if (te !== q.hour || B !== q.minute || J !== q.second) {
      n(
        m,
        "time-mismatch",
        `显示时间 ${String(te).padStart(2, "0")}:${String(B).padStart(2, "0")}:${String(J).padStart(2, "0")} 与编号中的时间 ${q.dateTime} 不一致`,
        g
      );
      continue;
    }
    const ne = D[5].trim();
    let ye, pe;
    if (r.kind === "group") {
      const me = /^(\S+)\s+(\S.*)$/.exec(ne);
      if (me === null || me[1].startsWith("@")) {
        n(m, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", g);
        continue;
      }
      ye = me[1], pe = me[2].trim();
    } else
      ye = r.conversationName, pe = ne;
    const G = {
      kind: r.kind,
      conversationName: r.conversationName,
      sender: ye,
      text: pe,
      decoded: q,
      line: m,
      raw: g
    };
    i === null && (i = {
      kind: r.kind,
      conversationName: r.conversationName,
      startLine: r.startLine,
      messages: []
    }, s.push(i)), i.messages.push(G);
  }
  const a = /* @__PURE__ */ new Map();
  for (const h of s)
    for (const g of h.messages)
      a.has(g.decoded.id) || a.set(g.decoded.id, g.sender);
  const l = /* @__PURE__ */ new Map(), f = (h) => {
    var _;
    const g = a.get(h);
    if (g !== void 0)
      return g;
    if (l.has(h))
      return l.get(h) ?? null;
    const m = (_ = t.resolveSender) == null ? void 0 : _.call(t, h), b = typeof m == "string" && m.trim() !== "" ? m.trim() : null;
    return l.set(h, b), b;
  }, d = (h) => {
    const { text: g, line: m, raw: b } = h, _ = [], E = /* @__PURE__ */ new Set(), D = g.replace(Hd, (pe, G) => (Es(G) === null ? n(m, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${G}`, b) : E.has(G) || (E.add(G), _.push(G)), " ".repeat(pe.length))), H = [], q = /* @__PURE__ */ new Set();
    for (const pe of D.matchAll(Bd)) {
      const G = pe[1];
      q.has(G) || (q.add(G), H.push(G));
    }
    const te = /* @__PURE__ */ new Map();
    for (const pe of _) {
      const G = f(pe);
      G !== null && te.set(pe, G);
    }
    const B = _[0] ?? null, J = B === null ? null : te.get(B) ?? null, ne = [...H], ye = new Set(ne);
    for (const pe of _) {
      const G = te.get(pe);
      G !== void 0 && !ye.has(G) && (ye.add(G), ne.push(G));
    }
    return { quotedId: B, quotedIds: _, quotedSender: J, mentions: H, mentionedNames: ne };
  }, p = [];
  for (const h of s) {
    const g = {
      kind: h.kind,
      conversationName: h.conversationName,
      messages: [],
      startLine: h.startLine
    };
    for (const m of h.messages) {
      const b = d(m);
      g.messages.push({
        ...m.decoded,
        kind: m.kind,
        conversationName: m.conversationName,
        sender: m.sender,
        text: m.text,
        quotedId: b.quotedId,
        quotedIds: b.quotedIds,
        quotedSender: b.quotedSender,
        mentions: b.mentions,
        mentionedNames: b.mentionedNames,
        line: m.line
      });
    }
    p.push(g);
  }
  return { blocks: p };
}
function Ud(e, t = {}) {
  const { blocks: n } = Vd(e, t), o = [];
  for (const s of n)
    for (const r of s.messages)
      o.push(r);
  return o;
}
const qd = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, Yd = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, Kd = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Bt(e) {
  return String(e).padStart(2, "0");
}
function Wd(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function Gd(e) {
  const { year: t, month: n, day: o } = Wd(e);
  return `${t}-${Bt(n)}-${Bt(o)}`;
}
function Jd(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = Gd(t.date), s = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, r = Math.min(Math.max(s, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), l = [];
  let f = null;
  for (let d = 0; d < a.length; d += 1) {
    const p = a[d], h = d + 1, g = p.trim();
    if (g === "") {
      l.push(p);
      continue;
    }
    const m = qd.exec(g);
    if (m) {
      f = {
        kind: m[1] === "私聊" ? "private" : "group",
        conversationName: m[2].trim()
      }, l.push(p);
      continue;
    }
    if (f === null) {
      l.push(p);
      continue;
    }
    const b = Yd.exec(g);
    if (b && qo(b[1])) {
      i.add(b[1]), n.ids.push({
        line: h,
        id: b[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), l.push(p);
      continue;
    }
    const _ = Kd.exec(g);
    if (!_) {
      l.push(p);
      continue;
    }
    const E = Number(_[1]), D = Number(_[2]), H = _[3].trim();
    if (E > 23 || D > 59 || H === "") {
      n.skippedLines.push(h), l.push(p);
      continue;
    }
    let q, te;
    if (f.kind === "private")
      q = f.conversationName, te = H;
    else {
      const G = H.search(/\s/);
      if (G <= 0) {
        n.skippedLines.push(h), l.push(p);
        continue;
      }
      if (q = H.slice(0, G), te = H.slice(G + 1).trim(), te === "") {
        n.skippedLines.push(h), l.push(p);
        continue;
      }
    }
    const B = Math.min(Math.max(Math.floor(t.roleCodeForSender(q, f.kind, f.conversationName)), 0), 255);
    let J = 0, ne = "";
    for (; J < 60; J += 1) {
      const G = Cs({
        dateTime: `${o} ${Bt(E)}:${Bt(D)}:${Bt(J)}`,
        floor: r,
        roleCode: B
      });
      if (!i.has(G)) {
        ne = G;
        break;
      }
    }
    if (ne === "") {
      n.skippedLines.push(h), l.push(p);
      continue;
    }
    i.add(ne), n.ids.push({ line: h, id: ne, kind: f.kind, conversationName: f.conversationName, sender: q });
    const ye = `${Bt(E)}:${Bt(D)}`, pe = f.kind === "private" ? te : `${q} ${te}`;
    l.push(`${ne} ${ye} ${pe}`);
  }
  return n.text = l.join(`
`), n;
}
function Fe(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function as(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function As(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function el(e) {
  return !Fe(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: as(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: as(e.mentions),
    mentionedNames: as(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode,
    ...e.unread === !0 ? { unread: !0 } : {},
    ...typeof e.sourceChatId == "string" ? { sourceChatId: e.sourceChatId } : {},
    ...typeof e.sourceFloor == "number" && Number.isFinite(e.sourceFloor) ? { sourceFloor: e.sourceFloor } : {}
  };
}
function Xd(e, t = !1, n = {}) {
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
    roleCode: e.roleCode,
    ...t ? { unread: !0 } : {},
    ...typeof n.sourceChatId == "string" ? { sourceChatId: n.sourceChatId } : {},
    ...typeof n.sourceFloor == "number" && Number.isFinite(n.sourceFloor) ? { sourceFloor: n.sourceFloor } : {}
  };
}
function ls(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function Qd(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && !!e.unread == !!t.unread && e.sourceChatId === t.sourceChatId && e.sourceFloor === t.sourceFloor && ls(e.quotedIds, t.quotedIds) && ls(e.mentions, t.mentions) && ls(e.mentionedNames, t.mentionedNames);
}
function tl() {
  var n;
  const e = (n = S.state) == null ? void 0 : n.modules;
  if (!Fe(e)) return [];
  const t = e.messages;
  return !Fe(t) || !Array.isArray(t.records) ? [] : t.records;
}
function Zd() {
  const e = S.state;
  if (!e) return null;
  Fe(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (Fe(n) && Array.isArray(n.records))
    return n;
  const o = { records: [] };
  return t.messages = o, o;
}
function Yo() {
  const e = tl();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = el(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort(As);
}
function ep(e, t) {
  return Yo().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function ao(e, t) {
  return `${e}:${t}`;
}
function tp() {
  var i;
  const e = (i = S.state) == null ? void 0 : i.profile, t = Yo(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const a of t) {
    const l = ao(a.kind, a.conversationName);
    n.set(l, a), o.set(l, (o.get(l) ?? 0) + 1);
  }
  const s = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = ao("private", l);
    s.push({
      key: f,
      kind: "private",
      name: l,
      title: typeof a.nickname == "string" && a.nickname || a.name || "未命名联系人",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(f) ?? null,
      messageCount: o.get(f) ?? 0
    });
  }
  const r = [];
  for (const a of (e == null ? void 0 : e.groups) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.name == "string" ? a.name : "", f = ao("group", l);
    r.push({
      key: f,
      kind: "group",
      name: l,
      title: l || "未命名群聊",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(f) ?? null,
      messageCount: o.get(f) ?? 0
    });
  }
  return { private: s, group: r };
}
function oo() {
  return { parsed: 0, added: 0, updated: 0 };
}
let lo = null;
function ri(e, t = null) {
  lo = e !== null && typeof t == "string" && t !== "" ? { kind: e, name: t } : null;
}
function ii(e, t) {
  var r;
  const n = (r = S.state) == null ? void 0 : r.modules;
  if (!Fe(n)) return !1;
  const o = n.messages;
  if (!Fe(o) || !Array.isArray(o.records)) return !1;
  let s = !1;
  for (const i of o.records)
    Fe(i) && (i.kind !== e || i.conversationName !== t || i.unread === !0 && (delete i.unread, s = !0));
  return s && fn(), s;
}
function np(e, t) {
  return lo !== null && lo.kind === e && lo.name === t;
}
function op() {
  var n;
  const e = (n = S.state) == null ? void 0 : n.modules;
  if (!Fe(e)) return /* @__PURE__ */ new Set();
  const t = e.messages;
  return !Fe(t) || !Array.isArray(t.ignoredIds) ? /* @__PURE__ */ new Set() : new Set(t.ignoredIds.filter((o) => typeof o == "string"));
}
function sp(e) {
  var r;
  if (typeof e != "string" || !qo(e)) return { ok: !1, error: "消息编号无效。" };
  const t = (r = S.state) == null ? void 0 : r.modules;
  if (!Fe(t)) return { ok: !1, error: "当前没有可用的消息总账。" };
  const n = t.messages;
  if (!Fe(n) || !Array.isArray(n.records))
    return { ok: !1, error: "当前没有可用的消息总账。" };
  const o = n.records.findIndex((i) => Fe(i) && i.id === e);
  if (o < 0) return { ok: !1, error: "没有找到这条消息（可能已经删除）。" };
  n.records.splice(o, 1), Array.isArray(n.ignoredIds) || (n.ignoredIds = []);
  const s = n.ignoredIds;
  return s.includes(e) || s.push(e), fn(), { ok: !0, id: e };
}
function rp(e, t, n) {
  var r, i;
  const o = ((i = (r = S.state) == null ? void 0 : r.profile) == null ? void 0 : i.contacts) ?? [];
  for (const a of o) {
    if (!a || typeof a != "object") continue;
    if ([a.nickname, a.name].filter(
      (f) => typeof f == "string" && f.trim() !== ""
    ).includes(e)) {
      const f = Number(a.roleCode);
      if (Number.isInteger(f) && f >= 0 && f <= 255) return f;
    }
  }
  let s = 2166136261;
  for (const a of e)
    s ^= a.codePointAt(0) ?? 0, s = Math.imul(s, 16777619) >>> 0;
  return 16 + s % 240;
}
function ip() {
  try {
    const e = Rt(), t = e.chatId;
    if (typeof t == "string") return t;
    if (typeof e.getCurrentChatId == "function") {
      const n = e.getCurrentChatId();
      if (typeof n == "string") return n;
    }
  } catch {
  }
  return "";
}
function co(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !S.state) return oo();
  const n = /* @__PURE__ */ new Map();
  for (const g of tl()) {
    const m = el(g);
    m !== null && n.set(m.id, m);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(dr().length + 1, 65535), s = t.date ?? /* @__PURE__ */ new Date(), r = typeof t.sourceChatId == "string" ? t.sourceChatId : ip(), i = Jd(e, { floor: o, date: s, roleCodeForSender: rp }), a = Ud(i.text, {
    resolveSender: (g) => {
      var m;
      return ((m = n.get(g)) == null ? void 0 : m.sender) ?? null;
    }
  }).filter((g) => !op().has(g.id)), l = Zd();
  if (!l) return oo();
  let f = 0, d = 0, p = 0;
  const h = new Set(a.map((g) => g.id));
  for (const [g, m] of [...n]) {
    const b = m.sourceChatId ?? "", _ = m.sourceFloor ?? m.floor;
    b === r && _ === o && !h.has(g) && (n.delete(g), p += 1);
  }
  if (a.length === 0)
    return p === 0 ? oo() : (l.records = [...n.values()].sort(As), fn(), { parsed: 0, added: 0, updated: 0, removed: p });
  for (const g of a) {
    const m = Xd(
      g,
      !np(g.kind, g.conversationName),
      { sourceChatId: r, sourceFloor: o }
    ), b = n.get(m.id);
    if (b === void 0) {
      n.set(m.id, m), f += 1;
      continue;
    }
    const _ = {
      ...b,
      ...m,
      quotedIds: [...m.quotedIds],
      mentions: [...m.mentions],
      mentionedNames: [...m.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: m.quotedId !== null ? m.quotedSender ?? b.quotedSender : null
    };
    b.unread === !0 ? _.unread = !0 : delete _.unread, Qd(b, _) || (n.set(m.id, _), d += 1);
  }
  for (const [g, m] of n) {
    if (m.quotedId === null || m.quotedSender !== null) continue;
    const b = n.get(m.quotedId);
    b !== void 0 && b.sender !== "" && (n.set(g, { ...m, quotedSender: b.sender }), d += 1);
  }
  return f === 0 && d === 0 && p === 0 ? { parsed: a.length, added: 0, updated: 0, removed: 0 } : (l.records = [...n.values()].sort(As), fn(), { parsed: a.length, added: f, updated: d, removed: p });
}
function fo(e) {
  return !Fe(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function dr() {
  try {
    const e = Rt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const ai = 30;
function Ms(e = ai) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!S.state) return t;
  const n = dr();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : ai, s = [], r = [];
  for (let i = n.length - 1; i >= 0 && s.length < o; i -= 1) {
    const a = n[i];
    fo(a) && (s.push(a), r.push(i));
  }
  s.reverse(), r.reverse();
  for (let i = 0; i < s.length; i += 1) {
    const a = s[i];
    t.scanned += 1;
    const l = co(a.mes, {
      floor: r[i] + 1,
      date: Ts(a)
    });
    t.parsed += l.parsed, t.added += l.added, t.updated += l.updated;
  }
  return t;
}
function ap(e) {
  for (const n of e)
    if (fo(n)) return co(n.mes);
  const t = dr();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const s = t[o];
    if (fo(s))
      return co(s.mes, {
        floor: o + 1,
        date: Ts(s)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (fo(o))
      return co(o.mes, {
        floor: n + 1,
        date: Ts(o)
      });
  }
  return null;
}
function Ts(e) {
  const t = Fe(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const lp = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let nl = [];
function cp() {
  li();
  const e = [];
  for (const t of lp)
    try {
      e.push(
        Gt(t, (...n) => {
          try {
            ap(n);
          } catch (o) {
            console.warn(`[小手机] 处理 ${t} 事件失败：`, o);
          }
        })
      );
    } catch (n) {
      console.warn(`[小手机] 无法订阅酒馆事件 ${t}：`, n);
    }
  try {
    e.push(
      Gt("MESSAGE_SENT", () => {
        try {
          up();
        } catch (t) {
          console.warn("[小手机] 处理消息已发送状态失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 MESSAGE_SENT：", t);
  }
  try {
    e.push(
      Gt("CHAT_CHANGED", () => {
        try {
          Ms();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return nl = e, li;
}
function li() {
  for (const e of nl.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const je = /* @__PURE__ */ new Map(), zs = "smallphone_outbox_v1";
function Eo() {
  try {
    if (typeof sessionStorage > "u") return;
    if (je.size === 0) {
      sessionStorage.removeItem(zs);
      return;
    }
    sessionStorage.setItem(zs, JSON.stringify([...je.values()]));
  } catch {
  }
}
function fp(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return typeof t.id == "string" && qo(t.id) && (t.kind === "private" || t.kind === "group") && typeof t.conversationName == "string" && t.conversationName !== "" && typeof t.text == "string" && t.text !== "" && typeof t.createdAt == "number" && Number.isFinite(t.createdAt);
}
function dp() {
  if (!(typeof sessionStorage > "u"))
    try {
      const e = sessionStorage.getItem(zs);
      if (!e) return;
      const t = JSON.parse(e);
      if (!Array.isArray(t)) return;
      je.clear(), ol();
      for (const n of t) {
        if (!fp(n)) continue;
        const o = {
          id: n.id,
          kind: n.kind,
          conversationName: n.conversationName,
          text: n.text,
          createdAt: n.createdAt
        };
        je.set(o.id, o), Ke.some((s) => s.id === o.id) || Ke.push({
          id: o.id,
          kind: o.kind,
          conversationName: o.conversationName,
          text: o.text,
          createdAt: o.createdAt,
          status: "pending"
        });
      }
    } catch {
    }
}
const Ke = /* @__PURE__ */ Vn([]);
function pp(e, t) {
  return Ke.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function ol() {
  for (let e = Ke.length - 1; e >= 0; e -= 1) {
    const t = Ke[e];
    je.has(t.id) || Ke.splice(e, 1);
  }
}
function up() {
  let e = 0;
  for (const t of Ke)
    t.status === "expanded" && (t.status = "sent", e += 1);
  return e;
}
function hp(e) {
  if (typeof e != "string" || e === "") return { ok: !1, error: "消息编号无效。" };
  if (je.get(e) === void 0)
    return Ke.find((s) => s.id === e) ? { ok: !1, error: "这条消息已经展开到酒馆输入栏了，不能在手机里撤回。" } : { ok: !1, error: "没有找到这条待发送消息（可能已发送或页面已刷新）。" };
  try {
    if (typeof document < "u") {
      const o = document.querySelector("#send_textarea");
      if (o && typeof o.value == "string" && o.value.includes(Is(e))) {
        let s = o.value.split(Is(e)).join("");
        s = s.trim() === "" ? "" : s.replace(/\s+$/, ""), pr(o, s);
      }
    }
  } catch (o) {
    return { ok: !1, error: `无法更新酒馆输入栏：${Ns(o)}` };
  }
  je.delete(e);
  const n = Ke.findIndex((o) => o.id === e);
  return n >= 0 && Ke.splice(n, 1), Eo(), { ok: !0, id: e };
}
function Ns(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function gp(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = Rt();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let s = e.getTime(), r = Cs({ dateTime: new Date(s), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (je.has(r) || Ke.some((l) => l.id === r)); i += 1)
    s += 1e3, r = Cs({ dateTime: new Date(s), floor: o, roleCode: 0 });
  return r;
}
function xp(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function pr(e, t) {
  let n = !1;
  try {
    const s = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
    s && typeof s.set == "function" && (s.set.call(e, t), n = !0);
  } catch {
    n = !1;
  }
  n || (e.value = t);
  let o;
  try {
    o = new InputEvent("input", { bubbles: !0, inputType: "insertText", data: t });
  } catch {
    o = new Event("input", { bubbles: !0 });
  }
  e.dispatchEvent(o), e.dispatchEvent(new Event("change", { bubbles: !0 }));
}
function Is(e) {
  return `(${e})`;
}
function mp(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function yp(e, t) {
  const n = Is(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : mp(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function bp(e, t, n) {
  const o = typeof n == "string" ? n.replace(/\r\n/g, `
`).replace(/\r/g, `
`).trim() : "";
  if (o === "") return { ok: !1, error: "请输入消息内容。" };
  if (typeof t != "string" || t.trim() === "")
    return { ok: !1, error: "当前会话无效，请返回聊天列表重新进入。" };
  if (typeof document > "u")
    return { ok: !1, error: "当前环境无法访问酒馆输入栏。" };
  const s = document.querySelector("#send_textarea");
  if (!s)
    return { ok: !1, error: "找不到酒馆输入栏（#send_textarea），请确认已在酒馆聊天界面后重试。" };
  let r;
  try {
    r = gp(/* @__PURE__ */ new Date());
  } catch (l) {
    return { ok: !1, error: `生成消息编号失败：${Ns(l)}` };
  }
  const i = Date.now();
  je.set(r, { id: r, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; je.size > a; ) {
    const l = je.keys().next().value;
    if (l === void 0) break;
    je.delete(l);
  }
  Eo();
  try {
    pr(s, yp(s.value, r));
  } catch (l) {
    return je.delete(r), Eo(), { ok: !1, error: `无法写入酒馆输入栏：${Ns(l)}` };
  }
  return Ke.push({
    id: r,
    kind: e,
    conversationName: t,
    text: o,
    createdAt: i,
    status: "pending"
  }), { ok: !0, id: r };
}
const ci = /\(([0-9A-F]{18})\)/g;
function ur(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  ci.lastIndex = 0;
  const o = t.replace(ci, (f, d) => {
    const p = je.get(d);
    return p === void 0 || n.some((h) => h.id === d) ? f : (n.push(p), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const s = /\u0001(\d+)\u0001/g;
  let r = "", i = 0, a;
  for (; (a = s.exec(o)) !== null; ) {
    const f = n[Number(a[1])], d = xp(f), p = o.slice(i, a.index);
    p === "" ? r !== "" && (r += `

`) : /^\s+$/.test(p) ? r !== "" ? r += `

` : r += p : (r += p, r = `${r.replace(/\s+$/, "")}

`), r += d, i = s.lastIndex;
  }
  const l = o.slice(i);
  l !== "" && (/^\s+$/.test(l) || (r !== "" && (r += `

`), r += l.replace(/^\s+/, ""))), pr(e, r);
  for (const f of n) {
    je.delete(f.id);
    const d = Ke.find((p) => p.id === f.id);
    d && (d.status = "expanded");
  }
  return Eo(), !0;
}
function vp(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function fi(e) {
  if (vp(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    ur(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function di(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      ur(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", o);
    }
}
function pi(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      ur(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", o);
    }
}
let zn = null;
function wp() {
  return _p(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", fi, !0), document.addEventListener("keydown", di, !0), document.addEventListener("submit", pi, !0), zn = () => {
    document.removeEventListener("click", fi, !0), document.removeEventListener("keydown", di, !0), document.removeEventListener("submit", pi, !0), zn = null;
  }, zn);
}
function _p() {
  const e = zn;
  zn = null, e && e();
}
if (typeof window < "u" && typeof sessionStorage < "u")
  try {
    dp();
  } catch {
  }
const kp = ["aria-label"], $p = /* @__PURE__ */ ge({
  __name: "PhoneFab",
  setup(e) {
    const t = P(() => {
      var s, r;
      const n = (s = S.state) == null ? void 0 : s.modules, o = (r = n == null ? void 0 : n.messages) == null ? void 0 : r.records;
      return Array.isArray(o) ? o.filter((i) => i && typeof i == "object" && i.unread === !0).length : 0;
    });
    return (n, o) => (y(), v("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: o[0] || (o[0] = //@ts-ignore
      (...s) => oe(ti) && oe(ti)(...s))
    }, [
      o[1] || (o[1] = c("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1)),
      o[2] || (o[2] = c("span", { class: "sp-fab-label" }, "小手机", -1)),
      t.value > 0 ? (y(), v("span", {
        key: 0,
        class: "sp-fab-badge",
        "data-sp-test": "fab-unread",
        "aria-label": "有 " + t.value + " 条未读消息"
      }, A(t.value > 99 ? "99+" : t.value), 9, kp)) : W("", !0)
    ]));
  }
}), Nn = [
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
Nn.map((e) => e.id);
const Sp = 26;
function Cp(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function sl(e, t = Sp) {
  const n = Cp(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const Ep = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function Ap(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(Ep, (s, r) => qo(r) ? (t = !0, "") : s);
  return t ? n.split(`
`).map((s) => s.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function hr(e) {
  const t = Ap(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function Mp(e, t, n) {
  return n ? `回复 ${n.sender}：${sl(hr(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function Tp(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function zp(e) {
  if (!e) return "暂无消息";
  const t = sl(hr(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const Np = {
  key: 0,
  class: "sp-avatar-initial"
}, Ip = ["src"], In = /* @__PURE__ */ ge({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ he(!1), o = /* @__PURE__ */ he(!1);
    Ye(
      () => t.src,
      () => {
        n.value = !1, o.value = !1;
      }
    );
    const s = P(() => t.src !== "" && !n.value), r = P(() => !s.value || !o.value), i = P(() => Array.from((t.name ?? "").trim())[0] ?? "?"), a = P(() => {
      let l = 0;
      for (const f of t.name ?? "")
        l = l * 31 + f.codePointAt(0) >>> 0;
      return l % 6;
    });
    return (l, f) => (y(), v("span", {
      class: _e(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + a.value]]),
      "aria-hidden": "true"
    }, [
      r.value ? (y(), v("span", Np, A(i.value), 1)) : W("", !0),
      s.value ? mo((y(), v("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: f[0] || (f[0] = (d) => o.value = !0),
        onError: f[1] || (f[1] = (d) => n.value = !0)
      }, null, 40, Ip)), [
        [zf, o.value]
      ]) : W("", !0)
    ], 2));
  }
}), Op = ["data-conversation-kind", "data-conversation-name"], Rp = { class: "chat-header" }, jp = { class: "chat-identity" }, Pp = { class: "chat-identity-text" }, Dp = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, Fp = { class: "chat-online" }, Lp = ["aria-label"], Hp = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, Bp = { class: "sp-chat-empty-title" }, Vp = { class: "sp-chat-empty-hint" }, Up = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, qp = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], Yp = { class: "msg-stack" }, Kp = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, Wp = { class: "msg-bubble sp-msg-bubble" }, Gp = ["data-quoted-id", "title"], Jp = { class: "msg-quote-text" }, Xp = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, Qp = ["src", "alt"], Zp = ["datetime"], eu = ["data-message-id", "data-local-status", "title"], tu = { class: "msg-stack msg-stack--out" }, nu = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, ou = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, su = ["src", "alt"], ru = { class: "msg-out-meta" }, iu = { class: "msg-time sp-msg-time" }, au = ["title"], lu = ["onClick"], cu = { class: "chat-composer sp-composer" }, fu = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, du = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, pu = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, uu = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, hu = {
  key: 0,
  class: "sticker-empty"
}, gu = {
  key: 1,
  class: "sticker-grid"
}, xu = ["data-sticker-name", "title", "aria-label", "onClick"], mu = ["src", "alt"], yu = { class: "sticker-name" }, bu = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, vu = ["aria-label", "onClick"], wu = { class: "chat-input-row" }, _u = ["aria-expanded"], ku = ["disabled"], $u = /* @__PURE__ */ ge({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = P(() => n.conversation.kind === "group"), r = P(() => ep(n.conversation.kind, n.conversation.name)), i = P(() => pp(n.conversation.kind, n.conversation.name)), a = P(() => {
      var j;
      return ((j = S.state) == null ? void 0 : j.profile.contacts) ?? [];
    }), l = P(() => {
      var j;
      return ((j = S.state) == null ? void 0 : j.profile.groups) ?? [];
    }), f = P(() => {
      var j;
      return ((j = S.state) == null ? void 0 : j.profile.user.avatar) ?? "";
    }), d = P(() => {
      const j = /* @__PURE__ */ new Map();
      for (const O of Yo()) j.set(O.id, O);
      return j;
    }), p = P(() => {
      if (s.value) {
        const O = l.value.find((N) => N.name === n.conversation.name);
        return (O == null ? void 0 : O.chatBg) ?? "";
      }
      const j = a.value.find(
        (O) => (O.nickname || O.name) === n.conversation.name || O.nickname === n.conversation.title
      );
      return (j == null ? void 0 : j.chatBg) ?? "";
    }), h = P(() => p.value !== ""), g = P(
      () => p.value ? { backgroundImage: `url("${p.value.replace(/"/g, "%22")}")` } : {}
    );
    function m(j) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const O = a.value.find((N) => N.nickname === j || N.name === j);
      return (O == null ? void 0 : O.avatar) ?? "";
    }
    function b(j) {
      return j.kind === "private" ? n.conversation.avatar : m(j.sender);
    }
    function _(j) {
      return j.quotedId ? Mp(j.quotedId, j.quotedSender, d.value.get(j.quotedId)) : "";
    }
    function E(j) {
      var X;
      const N = (((X = S.state) == null ? void 0 : X.assets.stickers) ?? []).find((Se) => Se.name === j);
      return (N == null ? void 0 : N.url) ?? "";
    }
    function D(j, O) {
      const N = O ? hr(j) : j, X = [], Se = /\[表情[：:]([^\]\n]+)\]/g;
      let Qt = 0, u;
      for (; (u = Se.exec(N)) !== null; ) {
        const x = E(u[1].trim());
        x && (u.index > Qt && X.push({ kind: "text", value: N.slice(Qt, u.index) }), X.push({ kind: "sticker", name: u[1].trim(), url: x }), Qt = Se.lastIndex);
      }
      return Qt < N.length && X.push({ kind: "text", value: N.slice(Qt) }), X.length === 0 && X.push({ kind: "text", value: N }), X;
    }
    function H(j) {
      const O = /^(\d{4})-(\d{2})-(\d{2})/.exec(j.dateTime);
      return O ? `${Number(O[1])}年${Number(O[2])}月${Number(O[3])}日` : "";
    }
    function q(j) {
      const O = new Date(j);
      return Number.isFinite(O.getTime()) ? `${O.getFullYear()}年${O.getMonth() + 1}月${O.getDate()}日` : "";
    }
    const te = P(() => {
      const j = [];
      let O = "";
      for (const N of r.value) {
        const X = H(N), Se = X !== O;
        X !== "" && (O = X), j.push({ type: "record", key: "r-" + N.id, record: N, dateLabel: X, showDate: Se });
      }
      for (const N of i.value) {
        const X = q(N.createdAt), Se = X !== O;
        X !== "" && (O = X), j.push({ type: "local", key: "l-" + N.id, bubble: N, dateLabel: X, showDate: Se });
      }
      return j;
    }), B = /* @__PURE__ */ he(""), J = /* @__PURE__ */ he(null), ne = /* @__PURE__ */ he(null), ye = /* @__PURE__ */ he(null), pe = P(() => B.value.trim().length > 0), G = /* @__PURE__ */ he(!1), me = /* @__PURE__ */ he("none"), jt = P(() => {
      var j;
      return ((j = S.state) == null ? void 0 : j.assets.stickers) ?? [];
    }), xn = ["😀", "😄", "😁", "😊", "🥰", "😍", "😘", "😳", "🥺", "😭", "😤", "😡", "😴", "🤔", "🙃", "😎", "🤗", "😋", "😜", "🤭", "😶", "😔", "🥳", "😇", "👍", "👏", "🙏", "❤️", "💔", "✨", "🌸", "🎉", "☕", "🌙", "⭐", "🍀"];
    function Kn() {
      G.value = !G.value, G.value || (me.value = "none");
    }
    function $e(j) {
      me.value = me.value === j ? "none" : j;
    }
    function fe(j) {
      J.value !== null && (J.value = null), B.value = B.value + j, G.value = !1, me.value = "none", nn(() => {
        var O;
        Le(), (O = ne.value) == null || O.focus(), ot();
      });
    }
    function re(j) {
      fe(`[表情：${j}]`);
    }
    function xt(j) {
      fe(j);
    }
    function ot() {
      const j = ye.value;
      j && (j.scrollTop = j.scrollHeight);
    }
    function Le() {
      const j = ne.value;
      if (!j) return;
      j.style.height = "auto";
      const O = Math.min(Math.max(j.scrollHeight, 38), 96);
      j.style.height = `${O}px`;
    }
    function He() {
      J.value !== null && (J.value = null), Le();
    }
    function Wn() {
      if (!pe.value) return;
      const j = bp(n.conversation.kind, n.conversation.name, B.value);
      if (!j.ok) {
        J.value = j.error ?? "发送失败，请稍后重试。";
        return;
      }
      B.value = "", J.value = null, G.value = !1, me.value = "none", nn(() => {
        var O;
        Le(), ot(), (O = ne.value) == null || O.focus();
      });
    }
    function Gn(j) {
      const O = hp(j);
      if (!O.ok) {
        J.value = O.error ?? "撤回失败，请稍后重试。";
        return;
      }
      J.value = null, nn(() => {
        Le(), ot();
      });
    }
    return Lo(() => {
      ri(n.conversation.kind, n.conversation.name), ii(n.conversation.kind, n.conversation.name), nn(() => {
        ot(), Le();
      });
    }), Ye(
      () => [r.value.length, i.value.length],
      async () => {
        ii(n.conversation.kind, n.conversation.name), await nn(), ot();
      }
    ), qn(() => {
      ri(null);
    }), (j, O) => (y(), v("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      c("header", Rp, [
        c("button", {
          type: "button",
          class: "chat-back",
          "data-sp-test": "chat-back",
          "aria-label": "返回聊天列表",
          title: "返回聊天列表",
          onClick: O[0] || (O[0] = (N) => o("back"))
        }, [...O[4] || (O[4] = [
          c("svg", {
            width: "22",
            height: "22",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2.6",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true"
          }, [
            c("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        c("div", jp, [
          be(In, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          c("div", Pp, [
            c("span", Dp, A(e.conversation.title), 1),
            c("span", Fp, [
              O[5] || (O[5] = c("span", {
                class: "chat-online-dot",
                "aria-hidden": "true"
              }, null, -1)),
              St(" " + A(s.value ? "群聊" : "在线"), 1)
            ])
          ])
        ]),
        O[6] || (O[6] = De('<span class="chat-header-icons" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"></path></svg><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"></circle><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"></path></svg></span>', 1))
      ]),
      c("div", {
        ref_key: "scrollerRef",
        ref: ye,
        class: _e(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": h.value }]),
        style: Ee(g.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        te.value.length === 0 ? (y(), v("div", Hp, [
          O[7] || (O[7] = c("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          c("p", Bp, A(s.value ? "群里还没有消息" : "还没有收到消息"), 1),
          c("p", Vp, A(s.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : W("", !0),
        (y(!0), v(V, null, Ce(te.value, (N) => (y(), v(V, {
          key: N.key
        }, [
          N.showDate && N.dateLabel ? (y(), v("div", Up, A(N.dateLabel), 1)) : W("", !0),
          N.type === "record" ? (y(), v("div", {
            key: 1,
            class: "msg-row msg-row--in sp-msg sp-msg--in",
            "data-sp-test": "message",
            "data-message-id": N.record.id,
            "data-conversation-kind": N.record.kind,
            "data-sender": N.record.sender,
            "data-raw-text": N.record.text,
            title: "消息编号：" + N.record.id
          }, [
            be(In, {
              src: b(N.record),
              name: N.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            c("div", Yp, [
              s.value ? (y(), v("span", Kp, A(N.record.sender), 1)) : W("", !0),
              c("div", Wp, [
                N.record.quotedId ? (y(), v("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": N.record.quotedId,
                  title: "引用编号：" + N.record.quotedId
                }, [
                  c("span", Jp, A(_(N.record)), 1)
                ], 8, Gp)) : W("", !0),
                c("div", Xp, [
                  (y(!0), v(V, null, Ce(D(N.record.text, !0), (X, Se) => (y(), v(V, { key: Se }, [
                    X.kind === "sticker" ? (y(), v("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: X.url,
                      alt: "[表情：" + X.name + "]",
                      loading: "lazy"
                    }, null, 8, Qp)) : (y(), v(V, { key: 1 }, [
                      St(A(X.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("time", {
                class: "msg-time sp-msg-time",
                datetime: N.record.dateTime
              }, A(N.record.time), 9, Zp)
            ])
          ], 8, qp)) : (y(), v("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": N.bubble.id,
            "data-local-status": N.bubble.status,
            title: "消息编号：" + N.bubble.id
          }, [
            c("div", tu, [
              c("div", nu, [
                c("div", ou, [
                  (y(!0), v(V, null, Ce(D(N.bubble.text, !1), (X, Se) => (y(), v(V, { key: Se }, [
                    X.kind === "sticker" ? (y(), v("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: X.url,
                      alt: "[表情：" + X.name + "]",
                      loading: "lazy"
                    }, null, 8, su)) : (y(), v(V, { key: 1 }, [
                      St(A(X.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("div", ru, [
                c("time", iu, A(oe(Tp)(N.bubble.createdAt)), 1),
                c("span", {
                  class: _e(["msg-status", "msg-status--" + N.bubble.status]),
                  title: "消息编号：" + N.bubble.id
                }, A(N.bubble.status === "pending" ? "待发送" : N.bubble.status === "sent" ? "已发送到酒馆" : "已展开到酒馆"), 11, au),
                N.bubble.status === "pending" ? (y(), v("button", {
                  key: 0,
                  type: "button",
                  class: "msg-recall",
                  "data-sp-test": "recall-local",
                  "aria-label": "撤回这条待发送消息",
                  title: "撤回：把这条消息的 (编号) 从酒馆输入栏移除",
                  onClick: (X) => Gn(N.bubble.id)
                }, "撤回", 8, lu)) : W("", !0)
              ]),
              O[8] || (O[8] = c("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            be(In, {
              src: f.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, eu))
        ], 64))), 128))
      ], 14, Lp),
      c("footer", cu, [
        J.value ? (y(), v("div", fu, "⚠️ " + A(J.value), 1)) : W("", !0),
        G.value ? (y(), v("div", du, [
          c("div", pu, [
            c("button", {
              type: "button",
              class: _e(["chat-tool-btn", { "chat-tool-btn--active": me.value === "stickers" }]),
              "data-sp-test": "tool-stickers",
              onClick: O[1] || (O[1] = (N) => $e("stickers"))
            }, [...O[9] || (O[9] = [
              c("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "😀", -1),
              c("span", null, "表情包", -1)
            ])], 2),
            c("button", {
              type: "button",
              class: _e(["chat-tool-btn", { "chat-tool-btn--active": me.value === "emoji" }]),
              "data-sp-test": "tool-emoji",
              onClick: O[2] || (O[2] = (N) => $e("emoji"))
            }, [...O[10] || (O[10] = [
              c("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🙂", -1),
              c("span", null, "Emoji", -1)
            ])], 2),
            O[11] || (O[11] = c("button", {
              type: "button",
              class: "chat-tool-btn chat-tool-btn--disabled",
              disabled: "",
              title: "语音消息暂未接入（0.1.0）",
              "aria-label": "语音（暂未接入）"
            }, [
              c("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🎤"),
              c("span", null, "语音")
            ], -1)),
            O[12] || (O[12] = c("button", {
              type: "button",
              class: "chat-tool-btn chat-tool-btn--disabled",
              disabled: "",
              title: "图片消息暂未接入（0.1.0）",
              "aria-label": "图片（暂未接入）"
            }, [
              c("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🖼️"),
              c("span", null, "图片")
            ], -1))
          ]),
          me.value === "stickers" ? (y(), v("div", uu, [
            jt.value.length === 0 ? (y(), v("p", hu, "角色卡里还没有表情包。")) : (y(), v("div", gu, [
              (y(!0), v(V, null, Ce(jt.value, (N) => (y(), v("button", {
                key: N.name + N.url,
                type: "button",
                class: "sticker-item",
                "data-sp-test": "sticker-item",
                "data-sticker-name": N.name,
                title: N.name,
                "aria-label": "发送表情包：" + N.name,
                onClick: (X) => re(N.name)
              }, [
                c("img", {
                  class: "sticker-img",
                  src: N.url,
                  alt: N.name,
                  loading: "lazy",
                  draggable: "false"
                }, null, 8, mu),
                c("span", yu, A(N.name), 1)
              ], 8, xu))), 128))
            ]))
          ])) : me.value === "emoji" ? (y(), v("div", bu, [
            (y(), v(V, null, Ce(xn, (N) => c("button", {
              key: N,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + N,
              onClick: (X) => xt(N)
            }, A(N), 9, vu)), 64))
          ])) : W("", !0)
        ])) : W("", !0),
        c("div", wu, [
          c("button", {
            type: "button",
            class: _e(["chat-plus", { "chat-plus--open": G.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": G.value,
            onClick: Kn
          }, "＋", 10, _u),
          mo(c("textarea", {
            ref_key: "inputRef",
            ref: ne,
            "onUpdate:modelValue": O[3] || (O[3] = (N) => B.value = N),
            class: "chat-input sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "发送消息...",
            "aria-label": "输入消息",
            title: "Enter 换行；点右侧纸飞机把消息放进预发送队列",
            onInput: He
          }, null, 544), [
            [Va, B.value]
          ]),
          c("button", {
            type: "button",
            class: "chat-send sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            title: "发送到酒馆预发送队列",
            disabled: !pe.value,
            onClick: Wn
          }, [...O[13] || (O[13] = [
            c("svg", {
              width: "20",
              height: "20",
              viewBox: "0 0 24 24",
              fill: "currentColor",
              "aria-hidden": "true"
            }, [
              c("path", { d: "M21.2 2.8 2.6 10.2c-.9.4-.9 1.6.1 1.9l5.7 1.8 2 6.2c.3.9 1.5.9 1.8 0l2-5 4.8 3.5c.8.6 2 .2 2.2-.8l2-13.4c.2-1.1-.9-2-2-1.6zM8.8 13.3l8.4-5.3-6.4 6.4-.3 2.5z" })
            ], -1)
          ])], 8, ku)
        ])
      ])
    ], 8, Op));
  }
}), Su = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, Cu = { class: "old-header messages-header" }, Eu = { class: "header-title" }, Au = {
  key: 0,
  class: "conversation-scroll"
}, Mu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Tu = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], zu = { class: "conversation-main sp-conversation-main" }, Nu = { class: "conversation-top" }, Iu = { class: "conversation-name sp-conversation-name" }, Ou = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, Ru = {
  key: 0,
  class: "conv-unread-badge",
  "data-sp-test": "unread-badge"
}, ju = {
  key: 1,
  class: "conversation-tag"
}, Pu = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, Du = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, Fu = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, Lu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Hu = ["data-conversation-kind", "data-conversation-name", "onClick"], Bu = { class: "conversation-main" }, Vu = { class: "conversation-top" }, Uu = { class: "conversation-name" }, qu = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, Yu = ["aria-selected"], Ku = ["aria-selected"], Wu = /* @__PURE__ */ ge({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = P(() => tp()), s = P(() => {
      const f = /* @__PURE__ */ new Map();
      for (const d of Yo()) {
        if (d.unread !== !0) continue;
        const p = ao(d.kind, d.conversationName);
        f.set(p, (f.get(p) ?? 0) + 1);
      }
      return f;
    }), r = P(() => [...o.value.private, ...o.value.group].sort((d, p) => {
      var m, b;
      const h = ((m = d.latest) == null ? void 0 : m.dateTime) ?? "", g = ((b = p.latest) == null ? void 0 : b.dateTime) ?? "";
      return h !== g ? g.localeCompare(h) : d.latest && !p.latest ? -1 : !d.latest && p.latest ? 1 : 0;
    })), i = /* @__PURE__ */ he("messages"), a = P(() => {
      var d, p;
      const f = ((p = (d = S.state) == null ? void 0 : d.profile.user) == null ? void 0 : p.chatListBg) ?? "";
      return f ? { backgroundImage: `url("${f.replace(/"/g, "%22")}")` } : {};
    }), l = P(() => {
      var f, d;
      return (((d = (f = S.state) == null ? void 0 : f.profile.user) == null ? void 0 : d.chatListBg) ?? "") !== "";
    });
    return (f, d) => (y(), v("div", Su, [
      c("header", Cu, [
        c("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "messages-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: d[0] || (d[0] = //@ts-ignore
          (...p) => oe(dn) && oe(dn)(...p))
        }, [...d[3] || (d[3] = [
          c("svg", {
            width: "18",
            height: "18",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2.6",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true"
          }, [
            c("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        c("h1", Eu, A(i.value === "messages" ? "消息" : "新朋友"), 1),
        d[4] || (d[4] = c("span", {
          class: "header-right header-right--icons",
          "aria-hidden": "true"
        }, [
          c("svg", {
            width: "20",
            height: "20",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2",
            "stroke-linecap": "round"
          }, [
            c("rect", {
              x: "2.5",
              y: "7",
              width: "13",
              height: "10",
              rx: "2.6"
            }),
            c("path", { d: "M15.5 10.5 21.5 7.5v9l-6-3" })
          ])
        ], -1))
      ]),
      c("div", {
        class: _e(["conversation-area", { "conversation-area--wallpaper": l.value }]),
        style: Ee(a.value)
      }, [
        i.value === "messages" ? (y(), v("div", Au, [
          r.value.length === 0 ? (y(), v("p", Mu, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : W("", !0),
          (y(!0), v(V, null, Ce(r.value, (p) => (y(), v("button", {
            key: p.key,
            type: "button",
            class: "conversation-card sp-conversation",
            "data-sp-test": "conversation",
            "data-conversation-kind": p.kind,
            "data-conversation-name": p.name,
            "aria-label": p.kind === "group" ? "打开群聊" : "打开与" + p.title + "的聊天",
            onClick: (h) => n("select", p)
          }, [
            be(In, {
              src: p.avatar,
              name: p.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            c("span", zu, [
              c("span", Nu, [
                c("span", Iu, A(p.title), 1),
                p.latest ? (y(), v("time", Ou, A(p.latest.time), 1)) : W("", !0)
              ]),
              c("span", {
                class: _e(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !p.latest }])
              }, A(oe(zp)(p.latest)), 3)
            ]),
            s.value.get(p.key) ? (y(), v("span", Ru, A(s.value.get(p.key)), 1)) : p.kind === "group" ? (y(), v("span", ju, "群")) : W("", !0)
          ], 8, Tu))), 128)),
          o.value.private.length === 0 ? (y(), v("p", Pu, "还没有联系人。")) : W("", !0),
          o.value.group.length === 0 ? (y(), v("p", Du, "还没有群聊。")) : W("", !0)
        ])) : (y(), v("div", Fu, [
          o.value.private.length === 0 ? (y(), v("p", Lu, "还没有联系人。")) : W("", !0),
          (y(!0), v(V, null, Ce(o.value.private, (p) => (y(), v("button", {
            key: p.key,
            type: "button",
            class: "conversation-card friend-card",
            "data-sp-test": "friend",
            "data-conversation-kind": p.kind,
            "data-conversation-name": p.name,
            onClick: (h) => n("select", p)
          }, [
            be(In, {
              src: p.avatar,
              name: p.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            c("span", Bu, [
              c("span", Vu, [
                c("span", Uu, A(p.title), 1)
              ]),
              d[5] || (d[5] = c("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            d[6] || (d[6] = c("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, Hu))), 128))
        ]))
      ], 6),
      c("nav", qu, [
        c("button", {
          type: "button",
          role: "tab",
          class: _e(["tab-item", { "tab-item--active": i.value === "messages" }]),
          "aria-selected": i.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: d[1] || (d[1] = (p) => i.value = "messages")
        }, [...d[7] || (d[7] = [
          De('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, Yu),
        c("button", {
          type: "button",
          role: "tab",
          class: _e(["tab-item", { "tab-item--active": i.value === "friends" }]),
          "aria-selected": i.value === "friends",
          "data-sp-test": "tab-friends",
          onClick: d[2] || (d[2] = (p) => i.value = "friends")
        }, [...d[8] || (d[8] = [
          c("svg", {
            width: "24",
            height: "24",
            viewBox: "0 0 24 24",
            fill: "currentColor",
            "aria-hidden": "true"
          }, [
            c("circle", {
              cx: "9",
              cy: "8",
              r: "3.4"
            }),
            c("path", { d: "M2.6 19.2c0-3.2 2.8-5.6 6.4-5.6s6.4 2.4 6.4 5.6v.9H2.6z" }),
            c("path", { d: "M18.2 9.3h1.9v2h2v1.9h-2v2h-1.9v-2h-2v-1.9h2z" })
          ], -1),
          c("span", null, "新朋友", -1)
        ])], 10, Ku)
      ])
    ]));
  }
}), Gu = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, Ju = /* @__PURE__ */ ge({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ he(null);
    Ye(
      () => S.state,
      (s, r) => {
        s !== r && (t.value = null);
      }
    );
    function n(s) {
      t.value = s;
    }
    function o() {
      t.value = null;
    }
    return (s, r) => (y(), v("div", Gu, [
      t.value ? (y(), It($u, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (y(), It(Wu, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), Xu = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: Ju,
  chrome: "none"
}, Qu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Zu = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", Qu, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), eh = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: Zu
}, th = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, nh = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", th, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), oh = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: nh
}, rl = ["name", "title", "label", "place", "location"], sh = ["description", "desc", "intro", "summary", "note"], il = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function Ao(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function al(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Os(e, t) {
  for (const n of t) {
    const o = al(e[n]);
    if (o) return o;
  }
  return "";
}
function ll(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const o of e) {
    if (typeof o == "string") {
      const r = o.trim();
      r && n.push(r);
      continue;
    }
    if (!Ao(o)) continue;
    const s = Os(o, rl);
    s && n.push(s);
    for (const r of il)
      Array.isArray(o[r]) && n.push(...ll(o[r], t + 1));
  }
  return n;
}
function rh(e) {
  for (const t of il)
    if (Array.isArray(e[t])) return ll(e[t], 0);
  return [];
}
function ih(e) {
  if (!Ao(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function ah(e) {
  const t = Ao(e) ? al(e.name) : "", n = [];
  for (const o of ih(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!Ao(o)) continue;
    const s = Os(o, rl), r = rh(o);
    !s && r.length === 0 || n.push({
      key: `place-${n.length}`,
      name: s || "未命名地点",
      description: Os(o, sh),
      subPlaces: r
    });
  }
  return { mapName: t, places: n };
}
const lh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ch = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, fh = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, dh = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, ph = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, uh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, hh = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, gh = { style: { "min-width": "0", flex: "1 1 auto" } }, xh = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, mh = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, yh = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, bh = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, vh = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, wh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, _h = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    const t = P(() => {
      var r, i;
      return ah(((i = (r = S.state) == null ? void 0 : r.assets) == null ? void 0 : i.map) ?? null);
    }), n = P(() => t.value.mapName), o = P(() => t.value.places), s = P(() => S.state !== null);
    return (r, i) => (y(), v("div", lh, [
      c("div", ch, [
        n.value ? (y(), v("section", fh, [
          i[0] || (i[0] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          c("div", dh, A(n.value), 1),
          c("div", ph, A(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : W("", !0),
        o.value.length > 0 ? (y(), v(V, { key: 1 }, [
          c("div", uh, [
            i[1] || (i[1] = c("span", null, "地区", -1)),
            c("span", null, "共 " + A(o.value.length) + " 个", 1)
          ]),
          (y(!0), v(V, null, Ce(o.value, (a) => (y(), v("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", hh, [
              i[2] || (i[2] = c("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              c("div", gh, [
                c("div", xh, A(a.name), 1),
                a.description ? (y(), v("div", mh, A(a.description), 1)) : W("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (y(), v("div", yh, [
              i[3] || (i[3] = c("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              c("div", bh, [
                (y(!0), v(V, null, Ce(a.subPlaces, (l, f) => (y(), v("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, A(l), 1))), 128))
              ])
            ])) : W("", !0)
          ]))), 128)),
          i[4] || (i[4] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (y(), v("div", vh, [
          i[5] || (i[5] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          c("div", wh, A(s.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), kh = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: _h
}, $h = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Sh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Ch = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Eh = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Ah = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Mh = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, Th = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, zh = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, Nh = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, Ih = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, Oh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Rh = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, jh = ["aria-pressed", "aria-label", "onClick"], Ph = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, Dh = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Fh = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Lh = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, Hh = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, Bh = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Vh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Uh = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    const t = P(() => {
      var E, D;
      const b = (D = (E = S.state) == null ? void 0 : E.assets) == null ? void 0 : D.music;
      if (!Array.isArray(b)) return [];
      const _ = [];
      for (const H of b) {
        if (!H || typeof H != "object") continue;
        const q = typeof H.url == "string" ? H.url.trim() : "";
        if (!q) continue;
        const te = typeof H.title == "string" && H.title.trim() ? H.title.trim() : "未命名曲目", B = typeof H.artist == "string" && H.artist.trim() ? H.artist.trim() : "未知歌手";
        _.push({ index: _.length, title: te, artist: B, url: q });
      }
      return _;
    }), n = P(() => t.value.length), o = P(() => S.state !== null), s = /* @__PURE__ */ he(null), r = /* @__PURE__ */ he(!1), i = /* @__PURE__ */ he(""), a = P(() => {
      const b = s.value;
      return b === null ? null : t.value.find((_) => _.index === b) ?? null;
    }), l = P(() => a.value ? i.value ? i.value : r.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, d = 0;
    function p() {
      if (!f) return;
      const b = f;
      f = null, b.onended = null, b.onerror = null;
      try {
        b.pause();
      } catch {
      }
      try {
        b.removeAttribute("src"), b.load();
      } catch {
      }
    }
    function h() {
      d += 1, p(), s.value = null, r.value = !1, i.value = "";
    }
    async function g(b) {
      if (typeof Audio > "u") {
        r.value = !1, i.value = "当前环境不支持音频播放。";
        return;
      }
      const _ = ++d, E = new Audio(b.url);
      E.onended = () => {
        _ === d && (r.value = !1, i.value = "已播放完毕");
      }, E.onerror = () => {
        _ === d && (r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = E;
      try {
        const D = E.play();
        if (D && typeof D.then == "function" && await D, _ !== d) {
          try {
            E.pause();
          } catch {
          }
          return;
        }
        r.value = !0;
      } catch {
        if (_ !== d) return;
        r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function m(b) {
      const _ = t.value.find((E) => E.index === b);
      if (_) {
        if (s.value === b && f && r.value) {
          try {
            f.pause();
          } catch {
          }
          r.value = !1, i.value = "";
          return;
        }
        p(), d += 1, s.value = b, r.value = !1, i.value = "", g(_);
      }
    }
    return Ye(t, (b) => {
      s.value !== null && !b.some((_) => _.index === s.value) && h();
    }), Ye(() => S.state, () => h()), ua(() => h()), qn(() => h()), (b, _) => (y(), v("div", $h, [
      c("div", Sh, [
        n.value > 0 ? (y(), v(V, { key: 0 }, [
          c("div", Ch, [
            _[0] || (_[0] = c("span", null, "内置音乐", -1)),
            c("span", null, "共 " + A(n.value) + " 首", 1)
          ]),
          c("section", Eh, [
            c("div", Ah, [
              _[1] || (_[1] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              r.value ? (y(), v("span", Mh, "正在播放")) : W("", !0)
            ]),
            a.value ? (y(), v("div", Th, A(a.value.title), 1)) : (y(), v("div", zh, "未选择曲目")),
            a.value ? (y(), v("div", Nh, A(a.value.artist), 1)) : W("", !0),
            c("div", Ih, A(l.value), 1)
          ]),
          c("div", Oh, [
            _[2] || (_[2] = c("span", null, "全部曲目", -1)),
            c("span", null, A(n.value) + " 首 · 点击播放", 1)
          ]),
          c("div", Rh, [
            (y(!0), v(V, null, Ce(t.value, (E) => (y(), v("button", {
              key: E.index,
              type: "button",
              "aria-pressed": s.value === E.index && r.value,
              "aria-label": `${s.value === E.index && r.value ? "暂停" : "播放"} ${E.title} - ${E.artist}`,
              style: Ee([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === E.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (D) => m(E.index)
            }, [
              c("span", Ph, A(s.value === E.index && r.value ? "⏸" : "▶"), 1),
              c("span", Dh, [
                c("span", Fh, A(E.title), 1),
                c("span", Lh, A(E.artist), 1)
              ]),
              c("span", Hh, A(s.value === E.index && r.value ? "暂停" : "播放"), 1)
            ], 12, jh))), 128))
          ]),
          _[3] || (_[3] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (y(), v("div", Bh, [
          _[4] || (_[4] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          _[5] || (_[5] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          c("div", Vh, A(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), qh = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: Uh
}, Yh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Kh = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", Yh, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Wh = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: Kh
}, Gh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Jh = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", Gh, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Xh = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: Jh
}, Qh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Zh = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", Qh, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #a7f3d0;border-radius:18px;background:linear-gradient(135deg,#ecfdf5 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#047857;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #a7f3d0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口。日历与日程管理功能尚未迁移，0.1 也没有可展示的日历数据；这个页面不会编造日程，也不会读取或写入日历数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), eg = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Zh
}, tg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ng = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", tg, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), og = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: ng
}, sg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, rg = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", sg, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), ig = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: rg
}, ui = 72;
function Rs(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function ag(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ft(e, t) {
  for (const n of t) {
    const o = ag(e[n]);
    if (o) return o;
  }
  return "";
}
function Ge(e) {
  return String(e).padStart(2, "0");
}
function lg(e) {
  const t = /^[0-9A-F]{4}(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})[0-9A-F]{2}$/.exec(e);
  if (!t) return null;
  const n = 2e3 + Number(t[1]), o = Number(t[2]), s = Number(t[3]), r = Number(t[4]), i = Number(t[5]), a = Number(t[6]);
  if (o < 1 || o > 12 || s < 1 || s > 31 || r > 23 || i > 59 || a > 59) return null;
  const l = new Date(n, o - 1, s, r, i, a);
  if (l.getFullYear() !== n || l.getMonth() !== o - 1 || l.getDate() !== s || !Number.isFinite(l.getTime()))
    return null;
  const f = `${Ge(r)}:${Ge(i)}${a === 0 ? "" : `:${Ge(a)}`}`;
  return {
    dateTime: `${n}-${Ge(o)}-${Ge(s)} ${Ge(r)}:${Ge(i)}:${Ge(a)}`,
    time: f,
    timeMs: l.getTime()
  };
}
function cg(e) {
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
function fg(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function dg(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${Ge(t.getMonth() + 1)}-${Ge(t.getDate())} ${Ge(t.getHours())}:${Ge(t.getMinutes())}` : "";
}
function pg(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function hi(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > ui ? `${n.slice(0, ui).join("")}…` : t, fullText: t };
}
function ug(e, t) {
  if (typeof e == "string") {
    const { summary: E, fullText: D } = hi(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: E,
      fullText: D,
      unread: !1,
      kind: "all",
      sortMs: 0,
      order: t
    };
  }
  if (!Rs(e)) return null;
  const n = Ft(e, ["id", "messageId", "msgId"]), o = Ft(e, ["kind", "conversationKind", "type"]), s = o === "group" ? "群聊" : o === "private" ? "私聊" : "", r = o === "group" ? "group" : o === "private" ? "private" : "all", i = Ft(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", a = Ft(e, ["sender", "senderName", "nickname", "speaker", "from"]), l = Ft(e, ["text", "content", "body", "message", "raw"]), f = lg(n), d = Ft(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), p = Ft(e, ["time", "sentTime"]), h = fg(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let g = 0;
  d && (g = cg(d)), !g && h && (g = h), !g && f && (g = f.timeMs);
  let m = "";
  if (d) {
    const E = d.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(E)) {
      const H = p || (f == null ? void 0 : f.time) || pg(d);
      m = H ? `${E} ${H}` : d;
    } else
      m = p && d !== p ? `${d} ${p}` : d;
  } else f ? m = `${f.dateTime.slice(0, 10)} ${p || f.time}` : h ? m = dg(h) : p && (m = p);
  m || (m = "时间未知");
  const { summary: b, fullText: _ } = hi(l);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: s,
    conversation: i,
    sender: a,
    timeLabel: m,
    summary: b,
    fullText: _,
    unread: e.unread === !0,
    kind: r,
    sortMs: g,
    order: t
  };
}
function hg(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Rs(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Rs(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function gg(e, t = 50, n = {}) {
  const { list: o, readable: s } = hg(e), r = o.length, i = typeof n.query == "string" ? n.query.trim().toLowerCase() : "", a = n.kind === "private" || n.kind === "group" ? n.kind : "all", l = n.unreadOnly === !0, f = i !== "" || a !== "all" || l;
  if (!s || r === 0) return { total: r, matched: 0, rows: [], hasMore: !1, readable: s, filtered: f };
  const d = [];
  for (let m = 0; m < o.length; m++) {
    const b = ug(o[m], m);
    b && d.push(b);
  }
  const p = d.filter((m) => !(a !== "all" && m.kind !== a || l && !m.unread || i !== "" && ![m.id, m.conversation, m.sender, m.fullText, m.summary].join(`
`).toLowerCase().includes(i)));
  p.sort((m, b) => m.sortMs !== b.sortMs ? b.sortMs - m.sortMs : b.order - m.order);
  const h = Number.isFinite(t) && t > 0 ? Math.floor(t) : 50, g = p.slice(0, h).map((m) => ({
    key: m.key,
    id: m.id,
    kindLabel: m.kindLabel,
    conversation: m.conversation,
    sender: m.sender,
    timeLabel: m.timeLabel,
    summary: m.summary,
    fullText: m.fullText,
    unread: m.unread
  }));
  return {
    total: r,
    matched: p.length,
    rows: g,
    hasMore: p.length > h,
    readable: !0,
    filtered: f
  };
}
const xg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, mg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, yg = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, bg = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, vg = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, wg = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, _g = {
  key: 0,
  role: "alert",
  "data-sp-test": "delete-error",
  style: { "margin-top": "4px", padding: "5px 9px", "border-radius": "9px", background: "#fef2f2", color: "#b91c1c", "font-size": "11px", "line-height": "1.5" }
}, kg = {
  "data-sp-test": "mm-filters",
  style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, $g = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, Sg = ["data-sp-test", "aria-pressed", "onClick"], Cg = { style: { "margin-left": "auto", display: "inline-flex", "align-items": "center", gap: "4px", "font-size": "11px", "line-height": "1.6", color: "#64748b", cursor: "pointer" } }, Eg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Ag = { "data-sp-test": "mm-count" }, Mg = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Tg = {
  style: { "font-size": "26px", "line-height": "1.2" },
  "aria-hidden": "true"
}, zg = { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, Ng = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Ig = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Og = ["title"], Rg = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, jg = {
  key: 1,
  "data-sp-test": "mm-unread-tag",
  style: { flex: "0 0 auto", padding: "2px 6px", "border-radius": "999px", background: "#fee2e2", color: "#dc2626", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }
}, Pg = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, Dg = {
  key: 2,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Fg = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, Lg = ["data-message-id", "aria-label", "title", "onClick"], Hg = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, Bg = {
  key: 0,
  "data-sp-test": "delete-hint",
  style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "padding-top": "4px", "border-top": "1px dashed #fecaca", "font-size": "10.5px", "line-height": "1.5", color: "#b45309" }
}, Vg = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Ug = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, qg = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ he(""), n = /* @__PURE__ */ he("all"), o = /* @__PURE__ */ he(!1), s = [
      { value: "all", label: "全部" },
      { value: "private", label: "私聊" },
      { value: "group", label: "群聊" }
    ], r = P(
      () => {
        var b, _;
        return gg((_ = (b = S.state) == null ? void 0 : b.modules) == null ? void 0 : _.messages, 50, {
          query: t.value,
          kind: n.value,
          unreadOnly: o.value
        });
      }
    );
    function i() {
      t.value = "", n.value = "all", o.value = !1;
    }
    function a(b) {
      return {
        padding: "3px 11px",
        borderRadius: "999px",
        border: b ? "1px solid #6366f1" : "1px solid #e2e8f0",
        background: b ? "#6366f1" : "#ffffff",
        color: b ? "#ffffff" : "#64748b",
        fontSize: "11px",
        fontWeight: "600",
        lineHeight: "1.6",
        cursor: "pointer",
        fontFamily: "inherit"
      };
    }
    const l = /* @__PURE__ */ he(null), f = /* @__PURE__ */ he(null);
    function d(b) {
      if (!b.id) return;
      if (f.value = null, l.value !== b.id) {
        l.value = b.id;
        return;
      }
      const _ = sp(b.id);
      l.value = null, _.ok || (f.value = _.error ?? "删除失败，请稍后重试。");
    }
    function p() {
      l.value = null;
    }
    function h(b) {
      const _ = l.value === b.id;
      return {
        flex: "0 0 auto",
        marginLeft: "2px",
        padding: "3px 9px",
        borderRadius: "9px",
        border: _ ? "1px solid #ef4444" : "1px solid #e2e8f0",
        background: _ ? "#ef4444" : "#ffffff",
        color: _ ? "#ffffff" : "#64748b",
        fontSize: "10.5px",
        fontWeight: "600",
        lineHeight: "1.5",
        cursor: "pointer",
        whiteSpace: "nowrap"
      };
    }
    const g = P(() => {
      const b = r.value;
      return b.total === 0 ? "" : b.filtered ? `筛选后匹配 ${b.matched} 条，显示 ${b.rows.length} 条（总账 ${b.total} 条）` : b.rows.length === b.total ? "按时间倒序显示全部记录" : b.hasMore ? `按时间倒序显示最近 ${b.rows.length} 条` : `按时间倒序显示 ${b.rows.length} 条可读记录`;
    });
    function m(b) {
      return b === "群聊" ? "background:#ecfdf5;color:#047857;" : b === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (b, _) => (y(), v("div", xg, [
      c("div", mg, [
        r.value.readable && r.value.total > 0 ? (y(), v(V, { key: 0 }, [
          c("section", yg, [
            _[3] || (_[3] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "可删除")
            ], -1)),
            c("div", bg, [
              c("span", vg, A(r.value.total), 1),
              _[2] || (_[2] = c("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            c("div", wg, A(g.value), 1),
            _[4] || (_[4] = c("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 点记录右侧「删除」再点「确认删除」可从手机总账移除这条；不会改动酒馆聊天正文，刷新/重扫也不会再出现。 ", -1)),
            f.value ? (y(), v("div", _g, " ⚠️ " + A(f.value), 1)) : W("", !0)
          ]),
          c("div", kg, [
            mo(c("input", {
              "onUpdate:modelValue": _[0] || (_[0] = (E) => t.value = E),
              type: "search",
              "data-sp-test": "mm-search",
              "aria-label": "搜索消息",
              placeholder: "搜索：内容 / 会话 / 发言人 / 编号",
              style: { width: "100%", "box-sizing": "border-box", padding: "8px 12px", border: "1px solid #e2e8f0", "border-radius": "10px", background: "#f8fafc", color: "#0f172a", "font-size": "12.5px", "line-height": "1.5", outline: "none", "font-family": "inherit" }
            }, null, 512), [
              [Va, t.value]
            ]),
            c("div", $g, [
              (y(), v(V, null, Ce(s, (E) => c("button", {
                key: E.value,
                type: "button",
                "data-sp-test": "mm-kind-" + E.value,
                "aria-pressed": n.value === E.value,
                style: Ee(a(n.value === E.value)),
                onClick: (D) => n.value = E.value
              }, A(E.label), 13, Sg)), 64)),
              c("label", Cg, [
                mo(c("input", {
                  "onUpdate:modelValue": _[1] || (_[1] = (E) => o.value = E),
                  type: "checkbox",
                  "data-sp-test": "mm-unread-only",
                  style: { margin: "0", "accent-color": "#6366f1" }
                }, null, 512), [
                  [Gf, o.value]
                ]),
                _[5] || (_[5] = St(" 只看未读 ", -1))
              ]),
              r.value.filtered ? (y(), v("button", {
                key: 0,
                type: "button",
                "data-sp-test": "mm-clear",
                style: { padding: "3px 9px", border: "1px solid #e2e8f0", "border-radius": "999px", background: "#fff", color: "#64748b", "font-size": "11px", "font-weight": "600", "line-height": "1.6", cursor: "pointer", "font-family": "inherit" },
                onClick: i
              }, "清除筛选")) : W("", !0)
            ])
          ]),
          c("div", Eg, [
            _[6] || (_[6] = c("span", null, "最近消息", -1)),
            c("span", Ag, A(r.value.filtered ? "匹配 " + r.value.matched + " · 显示 " + r.value.rows.length + " / 总账 " + r.value.total : "显示 " + r.value.rows.length + " / " + r.value.total) + " 条", 1)
          ]),
          r.value.rows.length === 0 ? (y(), v("div", Mg, [
            c("span", Tg, A(r.value.filtered ? "🔎" : "🗂️"), 1),
            c("div", zg, A(r.value.filtered ? "没有符合条件的消息" : "暂无可读记录"), 1),
            c("div", Ng, A(r.value.filtered ? "换个关键词或筛选条件试试；搜索范围为内容、会话名、发言人和消息编号。" : "记录格式无法识别时不会显示，也不会被本页修改。"), 1),
            r.value.filtered ? (y(), v("button", {
              key: 0,
              type: "button",
              "data-sp-test": "mm-clear-empty",
              style: { "margin-top": "2px", padding: "5px 14px", border: "none", "border-radius": "10px", background: "#6366f1", color: "#fff", "font-size": "12px", "font-weight": "600", cursor: "pointer", "font-family": "inherit" },
              onClick: i
            }, "清除筛选，查看全部")) : W("", !0)
          ])) : (y(), v("div", Ig, [
            (y(!0), v(V, null, Ce(r.value.rows, (E) => (y(), v("article", {
              key: E.key,
              title: E.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              c("div", Rg, [
                E.kindLabel ? (y(), v("span", {
                  key: 0,
                  style: Ee([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, m(E.kindLabel)])
                }, A(E.kindLabel), 5)) : W("", !0),
                E.unread ? (y(), v("span", jg, "未读")) : W("", !0),
                c("span", Pg, A(E.conversation), 1),
                E.sender && E.sender !== E.conversation ? (y(), v("span", Dg, "· " + A(E.sender), 1)) : W("", !0),
                c("span", Fg, A(E.timeLabel), 1),
                E.id ? (y(), v("button", {
                  key: 3,
                  type: "button",
                  "data-sp-test": "delete-message",
                  "data-message-id": E.id,
                  "aria-label": (l.value === E.id ? "确认删除消息 " : "删除消息 ") + E.id,
                  title: l.value === E.id ? "再点一次确认删除（只删手机总账，不影响酒馆聊天）" : "从手机消息总账删除这条",
                  style: Ee(h(E)),
                  onClick: (D) => d(E)
                }, A(l.value === E.id ? "确认删除" : "删除"), 13, Lg)) : W("", !0)
              ]),
              c("div", Hg, A(E.summary), 1),
              l.value === E.id ? (y(), v("div", Bg, [
                _[7] || (_[7] = c("span", null, "再点一次「确认删除」：只删手机总账，酒馆聊天正文不动，刷新/重扫不会复活。", -1)),
                c("button", {
                  type: "button",
                  "data-sp-test": "delete-cancel",
                  style: { flex: "0 0 auto", padding: "2px 8px", border: "1px solid #e2e8f0", "border-radius": "8px", background: "#fff", color: "#64748b", "font-size": "10.5px", cursor: "pointer" },
                  onClick: p
                }, "取消")
              ])) : W("", !0)
            ], 8, Og))), 128))
          ])),
          _[8] || (_[8] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。删除只影响手机总账。 ", -1))
        ], 64)) : r.value.readable ? (y(), v("div", Ug, [..._[10] || (_[10] = [
          c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。收到并保存消息后会自动出现。 ", -1)
        ])])) : (y(), v("div", Vg, [..._[9] || (_[9] = [
          c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "消息记录暂不可读", -1),
          c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 当前消息记录的存储格式无法识别；本页不会做任何修改。 ", -1)
        ])]))
      ])
    ]));
  }
}), Yg = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: qg
}, cl = 1200, Mo = 20, js = 40, Kg = "…";
function Ot(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Mt(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const Wg = /^[0-9A-F]{18}$/;
function Ps(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function fl(e) {
  if (!e) return [];
  const t = e.modules;
  if (!Ot(t)) return [];
  const n = t.messages;
  return !Ot(n) || !Array.isArray(n.records) ? [] : n.records;
}
function Gg(e) {
  if (!Ot(e)) return null;
  const t = Mt(e.id);
  if (!t || !Wg.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const o = Mt(e.conversationName) ?? "", s = Mt(e.sender) ?? o, r = Mt(e.time) ?? "", i = typeof e.text == "string" ? e.text : "";
  return r === "" || i.trim() === "" ? null : { id: t, kind: n, conversationName: o, sender: s, time: r, text: i };
}
function gr(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.contacts;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Ot(r)) continue;
    const i = Mt(r.nickname) ?? Mt(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function xr(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.groups;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Ot(r)) continue;
    const i = Mt(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function dl(e, t = Mo) {
  const n = fl(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = Gg(i);
    a !== null && o.set(a.id, a);
  }
  if (o.size === 0) return [];
  const s = [...o.values()].sort((i, a) => i.id < a.id ? -1 : i.id > a.id ? 1 : 0), r = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return s.slice(Math.max(s.length - r, 0));
}
function pl(e) {
  const t = e == null ? void 0 : e.modules;
  if (!Ot(t)) return;
  const n = t.prompts;
  if (!Ot(n)) return;
  const o = n.referenceLimit;
  return typeof o == "number" && Number.isFinite(o) && o > 0 ? Math.floor(o) : void 0;
}
function Jg(e) {
  var s, r;
  if (!e) return "none";
  const t = ((r = (s = e.settings) == null ? void 0 : s.enabledModules) == null ? void 0 : r.prompts) !== !1 ? "on" : "off", n = fl(e);
  let o = "";
  for (let i = n.length - 1; i >= 0; i -= 1) {
    const a = n[i], l = Ot(a) ? Mt(a.id) : void 0;
    if (l) {
      o = l;
      break;
    }
  }
  return [
    t,
    n.length,
    o,
    String(pl(e) ?? ""),
    gr(e).join("|"),
    xr(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function Xg(e, t = js) {
  const n = Ps(t, js, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const s = Array.from(o);
  return s.length <= n ? o : s.slice(0, n).join("") + Kg;
}
function gi(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const s = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${s} 等 ${t.length} 个` : `${e}：${s}`;
}
function Qg(e, t) {
  const n = Xg(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const Zg = [
  "【小手机 · 手机聊天写法】",
  "需要表现手机里的聊天时，把聊天记录写进正文，插件会自动解析并入库。",
  "",
  "私聊（第一行只写一次对方网名，之后每行一条）：",
  "私聊：奈奈",
  "21:34 我也投浅蓝色一票",
  "21:36 @000125090521340001 我也觉得",
  "",
  "群聊（第一行只写一次群名，每条都要写发言人网名）：",
  "群聊：高二(3)班",
  "22:05 张鹏 周末有人去书店吗？ @月月",
  "22:07 月月 @000725090522050003 我去",
  "",
  "规则：",
  "1. 每条消息只写「HH:mm 正文」；群聊写「HH:mm 发言人网名 正文」。绝对不要写 18 位编号，编号由插件按楼层、时间、角色自动生成，你也不需要计算。",
  "2. 回复/引用某条已有消息时写 @18位编号，编号必须从下面「可引用编号」里整段照抄；不要自己编，也不要照抄上面示例里的编号。",
  "3. 普通 @网名 也可以写，用来在群里叫某人；被引用消息的主人会自动算作被 @，不用重复 @。",
  "4. 只写这次新发生、还没出现过的手机消息；不要复述、重发旧消息，也不要重复旧编号。",
  "5. 手机消息块可以和普通剧情正文混排，正文该写多少写多少。",
  "6. 时间按剧情先后递增：同一天里后发消息的 HH:mm 不要早于前一条（不然新消息会排到旧消息前面）。"
].join(`
`);
function cs(e, t, n, o) {
  const s = gr(e), r = xr(e), i = [Zg, ""];
  return i.push(gi("可用私聊对象（网名）", s, n)), i.push(gi("可用群聊", r, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function ul(e, t = {}) {
  const n = Ps(t.maxChars, cl, 200, 2e4), o = Ps(t.summaryChars, js, 1, 500), s = t.referenceLimit ?? Mo, r = typeof s == "number" && Number.isFinite(s) ? Math.floor(s) : Mo, i = gr(e), a = xr(e), f = dl(e, r).map((m) => Qg(m, o));
  let d = i.length, p = a.length, h = f.slice(), g = cs(e, h, d, p);
  for (; g.length > n && h.length > 0; )
    h = h.slice(1), g = cs(e, h, d, p);
  for (const m of [0.5, 0.25, 0]) {
    if (g.length <= n) break;
    d = Math.floor(i.length * m), p = Math.floor(a.length * m), g = cs(e, h, d, p);
  }
  return g.length > n && (g = g.slice(0, n)), g;
}
const To = "smallphone", e1 = {
  IN_CHAT: 1
}, t1 = {
  SYSTEM: 0
}, Ds = e1.IN_CHAT, Fs = 4, Ls = t1.SYSTEM, Hs = !1;
function n1() {
  var t, n, o;
  return ((o = (n = (t = S.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function hl() {
  return pl(S.state);
}
let xi = !1;
function Ko() {
  try {
    const t = Rt();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function o1() {
  return Ko() !== null;
}
let qt = "", rn = To;
function gl(e, t, n) {
  const o = n1(), s = {
    ...n,
    referenceLimit: n.referenceLimit ?? hl()
  }, r = o ? ul(S.state, s) : "";
  return r === "" ? qt === "" ? !1 : (e(t, "", Ds, Fs, Hs, Ls), qt = "", !0) : r === qt ? !1 : (e(t, r, Ds, Fs, Hs, Ls), qt = r, !0);
}
let On = null, xl = [], Bs = {};
function ml(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : To;
  Bs = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, rn = t, yl();
  const n = Ko();
  if (n === null)
    return xi || (xi = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Vs;
  const o = () => {
    try {
      gl(n, rn, Bs);
    } catch (s) {
      console.warn("[小手机] 刷新提示词注入失败：", s);
    }
  };
  try {
    On = Ye(
      () => Jg(S.state),
      () => o(),
      { flush: "post" }
    );
  } catch (s) {
    On = null, console.warn("[小手机] 无法监听提示词状态变化：", s);
  }
  if (cr())
    for (const s of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        xl.push(Gt(s, () => o()));
      } catch {
      }
  return o(), Vs;
}
function s1() {
  const e = Ko();
  if (e !== null)
    try {
      gl(e, rn, Bs);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function yl() {
  if (On !== null) {
    try {
      On();
    } catch {
    }
    On = null;
  }
  for (const e of xl.splice(0))
    try {
      e();
    } catch {
    }
}
function Vs() {
  yl();
  const e = Ko();
  if (e === null) {
    qt = "", rn = To;
    return;
  }
  try {
    qt !== "" && e(rn, "", Ds, Fs, Hs, Ls);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    qt = "", rn = To;
  }
}
const r1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, i1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, a1 = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, l1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, c1 = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, f1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, d1 = ["aria-pressed", "disabled"], p1 = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, u1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, h1 = { style: { "font-weight": "400", color: "#94a3b8" } }, g1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, x1 = { style: { "font-weight": "400", color: "#94a3b8" } }, m1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, y1 = { style: { display: "flex", gap: "8px" } }, b1 = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, v1 = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, mi = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", yi = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", fs = "font-size:12px;font-weight:600;color:#0f172a;", w1 = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    const t = P(() => hl() ?? Mo), n = P(() => ul(S.state, { referenceLimit: t.value })), o = P(() => dl(S.state, t.value).length), s = cl, r = P(() => n.value.length), i = P(() => r.value >= s), a = P(() => {
      var h, g, m;
      return ((m = (g = (h = S.state) == null ? void 0 : h.settings) == null ? void 0 : g.enabledModules) == null ? void 0 : m.prompts) !== !1;
    }), l = /* @__PURE__ */ he(!0), f = /* @__PURE__ */ he("idle");
    Lo(() => {
      l.value = o1(), ml();
    });
    function d() {
      const h = S.state;
      h && (!h.settings || typeof h.settings != "object" || ((!h.settings.enabledModules || typeof h.settings.enabledModules != "object") && (h.settings.enabledModules = {}), h.settings.enabledModules.prompts = !a.value, fn(), s1()));
    }
    async function p() {
      f.value = "idle";
      const h = n.value;
      try {
        const g = typeof navigator < "u" ? navigator.clipboard : void 0;
        if (!g || typeof g.writeText != "function") throw new Error("clipboard unavailable");
        await g.writeText(h), f.value = "copied";
      } catch {
        f.value = "failed";
      }
    }
    return Ye(f, (h) => {
      h !== "idle" && setTimeout(() => {
        f.value === h && (f.value = "idle");
      }, 2e3);
    }), (h, g) => (y(), v("div", r1, [
      c("div", i1, [
        c("section", a1, [
          c("div", l1, [
            g[0] || (g[0] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            c("span", c1, A(a.value ? "已开启" : "已关闭"), 1)
          ]),
          c("div", f1, [
            g[1] || (g[1] = c("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              c("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              c("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            c("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !oe(S).state,
              style: Ee([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: d
            }, [
              c("span", {
                style: Ee([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, d1)
          ]),
          l.value ? W("", !0) : (y(), v("div", p1, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        c("section", { style: mi }, [
          c("div", { style: yi }, "当前提示词"),
          c("div", u1, [
            g[2] || (g[2] = c("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            c("span", { style: fs }, [
              St(A(o.value) + " 条", 1),
              c("span", h1, "（上限 " + A(t.value) + "）", 1)
            ])
          ]),
          c("div", g1, [
            g[3] || (g[3] = c("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            c("span", {
              style: Ee(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : fs)
            }, [
              St(A(r.value) + " 字符", 1),
              c("span", x1, "（上限 " + A(oe(s)) + "）", 1)
            ], 4)
          ]),
          c("div", m1, [
            g[4] || (g[4] = c("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            c("span", { style: fs }, A(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        c("div", y1, [
          c("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: p
          }, A(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (y(), v("div", b1, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : W("", !0),
        c("section", { style: mi }, [
          c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: yi }, "提示词预览"),
            g[5] || (g[5] = c("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          c("pre", v1, A(n.value), 1),
          g[6] || (g[6] = c("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        g[7] || (g[7] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), _1 = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: w1
}, bi = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function bl(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function kt(e) {
  return typeof e == "string" ? e.trim() : "";
}
function k1(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function vl(e) {
  return bi[k1(e) % bi.length];
}
function wl(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function $1(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function vi(e) {
  if (typeof e == "string") {
    const n = e.trim();
    return n ? [n] : [];
  }
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const n of e) {
    const o = kt(n);
    o && t.push(o);
  }
  return t;
}
function wi(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function S1(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!bl(o)) continue;
    const s = kt(o.id) || `contact-${n + 1}`, r = kt(o.nickname), i = kt(o.name), a = r || i || "未命名联系人", l = $1(o.roleCode), f = [];
    i && i !== a && f.push(i), l && f.push(`角色码 ${l}`), t.push({
      key: `c-${n}-${s}`,
      id: s,
      displayName: a,
      meta: f.join(" · "),
      avatar: kt(o.avatar),
      initial: wl(a),
      tint: vl(s || a)
    });
  }
  return t;
}
function C1(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!bl(o)) continue;
    const s = kt(o.id) || `group-${n + 1}`, r = kt(o.name) || "未命名群聊", i = vi(o.mainMembers).map(wi), a = vi(o.otherMembers).map(wi);
    t.push({
      key: `g-${n}-${s}`,
      id: s,
      name: r,
      description: kt(o.description),
      members: [...i, ...a],
      avatar: kt(o.avatar),
      initial: wl(r),
      tint: vl(`group:${s || r}`)
    });
  }
  return t;
}
const E1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, A1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, M1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, T1 = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, z1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, N1 = ["src"], I1 = { style: { "min-width": "0", flex: "1 1 auto" } }, O1 = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, R1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, j1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, P1 = ["aria-pressed", "aria-label", "onClick"], D1 = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, F1 = ["src", "onError"], L1 = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, H1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, B1 = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, V1 = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, U1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, q1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Y1 = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, K1 = { style: { display: "flex", "align-items": "center", gap: "10px" } }, W1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, G1 = ["src", "onError"], J1 = { style: { "min-width": "0", flex: "1 1 auto" } }, X1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Q1 = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, Z1 = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, ex = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, tx = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, nx = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    const t = P(() => {
      var d, p;
      return S1((p = (d = S.state) == null ? void 0 : d.profile) == null ? void 0 : p.contacts);
    }), n = P(() => {
      var d, p;
      return C1((p = (d = S.state) == null ? void 0 : d.profile) == null ? void 0 : p.groups);
    }), o = P(() => S.state !== null), s = /* @__PURE__ */ he({}), r = /* @__PURE__ */ he(null), i = P(() => t.value.find((d) => d.key === r.value) ?? null);
    function a(d) {
      s.value[d] || (s.value = { ...s.value, [d]: !0 });
    }
    function l(d) {
      r.value = d.key;
    }
    function f() {
      r.value = null;
    }
    return Ye(t, (d) => {
      r.value && !d.some((p) => p.key === r.value) && (r.value = null);
    }), (d, p) => (y(), v("div", E1, [
      c("div", A1, [
        c("div", M1, [
          p[1] || (p[1] = c("span", null, "角色卡联系人", -1)),
          c("span", null, "联系人 " + A(t.value.length) + " · 群聊 " + A(n.value.length), 1)
        ]),
        i.value ? (y(), v("section", T1, [
          c("span", z1, [
            i.value.avatar && !s.value[i.value.key] ? (y(), v("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: p[0] || (p[0] = (h) => a(i.value.key))
            }, null, 40, N1)) : (y(), v("span", {
              key: 1,
              style: Ee([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, A(i.value.initial), 5))
          ]),
          c("div", I1, [
            p[2] || (p[2] = c("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            c("div", O1, A(i.value.displayName), 1),
            p[3] || (p[3] = c("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          c("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : W("", !0),
        c("div", R1, [
          p[4] || (p[4] = c("span", null, "联系人", -1)),
          c("span", null, A(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (y(), v("div", j1, [
          (y(!0), v(V, null, Ce(t.value, (h) => (y(), v("button", {
            key: h.key,
            type: "button",
            "aria-pressed": r.value === h.key,
            "aria-label": `${h.displayName}：查看通话提示`,
            style: Ee([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === h.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (g) => l(h)
          }, [
            c("span", D1, [
              h.avatar && !s.value[h.key] ? (y(), v("img", {
                key: 0,
                src: h.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (g) => a(h.key)
              }, null, 40, F1)) : (y(), v("span", {
                key: 1,
                style: Ee([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, A(h.initial), 5))
            ]),
            c("span", L1, [
              c("span", H1, A(h.displayName), 1),
              h.meta ? (y(), v("span", B1, A(h.meta), 1)) : W("", !0)
            ]),
            p[5] || (p[5] = c("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, P1))), 128))
        ])) : (y(), v("div", V1, [
          p[6] || (p[6] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          p[7] || (p[7] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          c("div", U1, A(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        c("div", q1, [
          p[8] || (p[8] = c("span", null, "群聊", -1)),
          c("span", null, A(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (y(), v("div", Y1, [
          (y(!0), v(V, null, Ce(n.value, (h) => (y(), v("article", {
            key: h.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", K1, [
              c("span", W1, [
                h.avatar && !s.value[h.key] ? (y(), v("img", {
                  key: 0,
                  src: h.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (g) => a(h.key)
                }, null, 40, G1)) : (y(), v("span", {
                  key: 1,
                  style: Ee([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, A(h.initial), 5))
              ]),
              c("div", J1, [
                c("div", X1, A(h.name), 1),
                h.description ? (y(), v("div", Q1, A(h.description), 1)) : W("", !0)
              ]),
              p[9] || (p[9] = c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            h.members.length > 0 ? (y(), v("div", Z1, [
              p[10] || (p[10] = c("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              St(" " + A(h.members.join("、")), 1)
            ])) : W("", !0)
          ]))), 128))
        ])) : (y(), v("div", ex, [
          p[11] || (p[11] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          p[12] || (p[12] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          c("div", tx, A(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        p[13] || (p[13] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), ox = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: nx
}, sx = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, rx = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", sx, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), ix = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: rx
}, ax = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, lx = /* @__PURE__ */ ge({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), v("div", ax, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), cx = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: lx
}, fx = "0.1.1", dx = {
  version: fx
}, _i = dx.version, px = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, ux = { class: "old-header settings-header" }, hx = { class: "settings-scroll" }, gx = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, xx = { class: "settings-card" }, mx = ["data-stat-key"], yx = { class: "settings-row-text" }, bx = { class: "settings-row-title" }, vx = { class: "settings-row-sub" }, wx = {
  class: "settings-section",
  "aria-label": "模块开关"
}, _x = { class: "settings-section-title" }, kx = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, $x = ["data-module-id"], Sx = { class: "settings-row-text" }, Cx = { class: "settings-row-title" }, Ex = { class: "toggle-switch" }, Ax = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], Mx = { class: "settings-footer" }, Tx = ["data-version"], zx = /* @__PURE__ */ ge({
  __name: "SettingsApp",
  setup(e) {
    const t = P(
      () => {
        var a, l;
        return ((l = (a = S.state) == null ? void 0 : a.settings) == null ? void 0 : l.enabledModules) ?? {};
      }
    ), n = P(
      () => Nn.filter((a) => t.value[a.id] !== !1).length
    ), o = P(() => {
      var d;
      const a = (d = S.state) == null ? void 0 : d.profile.user;
      if (!a) return "未读取到用户数据";
      const l = typeof a.nickname == "string" ? a.nickname.trim() : "", f = typeof a.name == "string" ? a.name.trim() : "";
      return `当前用户：${l || f || "我"}${a.font ? " · 字体 " + a.font : ""}`;
    }), s = P(() => {
      const a = S.state, l = (a == null ? void 0 : a.profile.contacts.length) ?? 0, f = (a == null ? void 0 : a.profile.groups.length) ?? 0;
      return {
        profileRows: [
          { key: "user", icon: "👤", tone: "pink", title: "用户数据", sub: o.value },
          { key: "characters", icon: "👥", tone: "orange", title: "角色数据", sub: `联系人 ${l} 个 · 群聊 ${f} 个` },
          { key: "library", icon: "🖼️", tone: "yellow", title: "头像背景库", sub: `随机头像 ${(a == null ? void 0 : a.assets.randomAvatars.length) ?? 0} 个 · 背景 ${(a == null ? void 0 : a.assets.backgrounds.length) ?? 0} 张 · 字体 ${(a == null ? void 0 : a.assets.fonts.length) ?? 0} 个` },
          { key: "music", icon: "🎵", tone: "green", title: "音乐库", sub: `共 ${(a == null ? void 0 : a.assets.music.length) ?? 0} 首歌曲` },
          { key: "stickers", icon: "😊", tone: "cyan", title: "表情包库", sub: `共 ${(a == null ? void 0 : a.assets.stickers.length) ?? 0} 个表情` }
        ],
        counts: {
          contacts: l,
          groups: f,
          stickers: (a == null ? void 0 : a.assets.stickers.length) ?? 0,
          backgrounds: (a == null ? void 0 : a.assets.backgrounds.length) ?? 0,
          fonts: (a == null ? void 0 : a.assets.fonts.length) ?? 0,
          music: (a == null ? void 0 : a.assets.music.length) ?? 0
        }
      };
    });
    function r(a) {
      return t.value[a] !== !1;
    }
    function i(a, l) {
      const f = S.state;
      if (!f) return;
      const d = l.target, p = (d == null ? void 0 : d.checked) ?? !1;
      (!f.settings || typeof f.settings != "object") && (f.settings = { enabledModules: {} }), (!f.settings.enabledModules || typeof f.settings.enabledModules != "object") && (f.settings.enabledModules = {}), f.settings.enabledModules[a] = p, fn();
    }
    return (a, l) => (y(), v("div", px, [
      c("header", ux, [
        c("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "settings-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: l[0] || (l[0] = //@ts-ignore
          (...f) => oe(dn) && oe(dn)(...f))
        }, [...l[1] || (l[1] = [
          c("svg", {
            width: "18",
            height: "18",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2.6",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true"
          }, [
            c("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        l[2] || (l[2] = c("h1", { class: "header-title" }, "设置", -1)),
        l[3] || (l[3] = c("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ]),
      c("div", hx, [
        c("section", gx, [
          c("div", xx, [
            (y(!0), v(V, null, Ce(s.value.profileRows, (f) => (y(), v("div", {
              key: f.key,
              class: "settings-row",
              "data-stat-key": f.key
            }, [
              c("span", {
                class: _e(["settings-row-icon", "settings-row-icon--" + f.tone]),
                "aria-hidden": "true"
              }, A(f.icon), 3),
              c("span", yx, [
                c("span", bx, A(f.title), 1),
                c("span", vx, A(f.sub), 1)
              ])
            ], 8, mx))), 128))
          ]),
          l[4] || (l[4] = c("p", { class: "settings-tip" }, "以上为角色卡内置角色 / 头像 / 背景 / 字体 / 音乐 / 表情包素材的只读统计，不在这里修改。", -1))
        ]),
        c("section", wx, [
          c("h3", _x, [
            l[5] || (l[5] = St("模块开关 ", -1)),
            c("small", null, "已开启 " + A(n.value) + " / " + A(oe(Nn).length), 1)
          ]),
          c("div", kx, [
            (y(!0), v(V, null, Ce(oe(Nn), (f) => (y(), v("label", {
              key: f.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": f.id
            }, [
              c("span", {
                class: _e(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + f.order % 5]),
                "aria-hidden": "true"
              }, A(f.icon), 3),
              c("span", Sx, [
                c("span", Cx, A(f.title), 1),
                l[6] || (l[6] = c("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              c("span", Ex, [
                c("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + f.id,
                  "data-module-id": f.id,
                  checked: r(f.id),
                  "aria-label": "在首页显示" + f.title,
                  onChange: (d) => i(f.id, d)
                }, null, 40, Ax),
                l[7] || (l[7] = c("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  c("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, $x))), 128))
          ]),
          l[8] || (l[8] = c("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        c("footer", Mx, [
          c("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": oe(_i)
          }, "小手机 " + A(oe(_i)), 9, Tx),
          l[9] || (l[9] = c("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), Nx = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: zx,
  chrome: "none"
}, ki = {
  messages: Xu,
  forum: eh,
  dynamic: oh,
  map: kh,
  music: qh,
  live: Wh,
  camera: Xh,
  calendar: eg,
  diary: og,
  utility: ig,
  "message-manager": Yg,
  prompts: _1,
  phone: ox,
  email: ix,
  browser: cx,
  settings: Nx
};
function $i(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function Ix(e, t) {
  if ($i(t)) {
    const n = t;
    return $i(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => $f("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const _l = Nn.map((e) => {
  var t;
  return {
    ...e,
    component: Ix(e.id, ki[e.id]),
    chrome: (t = ki[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), Ox = ["width", "height"], Rx = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, jx = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, Px = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, Dx = {
  key: 16,
  x: "4",
  y: "4",
  width: "16",
  height: "16",
  rx: "4"
}, Si = /* @__PURE__ */ ge({
  __name: "AppIcon",
  props: {
    id: {},
    size: {}
  },
  setup(e) {
    const t = e, n = P(() => t.size ?? 26);
    return (o, s) => (y(), v("svg", {
      class: "sp-app-svg",
      width: n.value,
      height: n.value,
      viewBox: "0 0 24 24",
      fill: "currentColor",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      e.id === "messages" ? (y(), v(V, { key: 0 }, [
        s[0] || (s[0] = c("path", { d: "M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z" }, null, -1)),
        s[1] || (s[1] = c("circle", {
          cx: "8.3",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1)),
        s[2] || (s[2] = c("circle", {
          cx: "12",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1)),
        s[3] || (s[3] = c("circle", {
          cx: "15.7",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1))
      ], 64)) : e.id === "forum" ? (y(), v(V, { key: 1 }, [
        s[4] || (s[4] = c("circle", {
          cx: "8.2",
          cy: "8.4",
          r: "2.9"
        }, null, -1)),
        s[5] || (s[5] = c("path", { d: "M2.7 18.4c0-2.9 2.5-5 5.5-5s5.5 2.1 5.5 5v1H2.7z" }, null, -1)),
        s[6] || (s[6] = c("circle", {
          cx: "16.2",
          cy: "9.2",
          r: "2.3"
        }, null, -1)),
        s[7] || (s[7] = c("path", { d: "M14.7 13.6c.5-.2 1-.3 1.5-.3 2.7 0 4.9 1.8 4.9 4.3v.9h-5.4c-.1-1.9-.9-3.5-2.1-4.6.4-.2.7-.2 1.1-.3z" }, null, -1))
      ], 64)) : e.id === "dynamic" ? (y(), v(V, { key: 2 }, [
        s[8] || (s[8] = c("circle", {
          cx: "6",
          cy: "17.6",
          r: "2"
        }, null, -1)),
        s[9] || (s[9] = c("path", { d: "M4 10.6a9.4 9.4 0 0 1 9.4 9.4h-2.7A6.7 6.7 0 0 0 4 13.3z" }, null, -1)),
        s[10] || (s[10] = c("path", { d: "M4 4.8C13 4.8 19.6 11 19.8 19.6h-2.7C16.8 12.4 11.5 7.5 4 7.5z" }, null, -1))
      ], 64)) : e.id === "map" ? (y(), v("path", Rx)) : e.id === "music" ? (y(), v("path", jx)) : e.id === "live" ? (y(), v(V, { key: 5 }, [
        s[11] || (s[11] = c("rect", {
          x: "2",
          y: "6",
          width: "13.4",
          height: "12",
          rx: "2.6"
        }, null, -1)),
        s[12] || (s[12] = c("path", { d: "M16.2 10.2 22 7v10l-5.8-3.2z" }, null, -1))
      ], 64)) : e.id === "camera" ? (y(), v(V, { key: 6 }, [
        s[13] || (s[13] = c("path", { d: "M8.3 5.3 9.7 3.4h4.6l1.4 1.9H20a2 2 0 0 1 2 2v11.2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7.3a2 2 0 0 1 2-2z" }, null, -1)),
        s[14] || (s[14] = c("circle", {
          cx: "12",
          cy: "12.8",
          r: "4",
          fill: "rgba(0,0,0,.32)"
        }, null, -1)),
        s[15] || (s[15] = c("circle", {
          cx: "12",
          cy: "12.8",
          r: "2.1",
          foreground: "rgba(255,255,255,.85)",
          fill: "rgba(255,255,255,.82)"
        }, null, -1))
      ], 64)) : e.id === "calendar" ? (y(), v(V, { key: 7 }, [
        s[16] || (s[16] = De('<rect x="3" y="4.6" width="18" height="16.4" rx="2.4"></rect><path d="M7 2.4v4.2M17 2.4v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"></path><rect x="5.6" y="7.4" width="12.8" height="3.1" rx="1" fill="rgba(0,0,0,.32)"></rect><g fill="rgba(0,0,0,.32)"><rect x="6.4" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="15" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="6.4" y="16.1" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="16.1" width="2.6" height="2.4" rx=".5"></rect></g>', 4))
      ], 64)) : e.id === "diary" ? (y(), v(V, { key: 8 }, [
        s[17] || (s[17] = De('<path d="M5 3.2h12.2A1.8 1.8 0 0 1 19 5v15.8H6.8A1.8 1.8 0 0 1 5 19z"></path><path d="M3.8 4.4h1.6v16h-1.6z" fill="rgba(0,0,0,.28)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.1" y="7.6" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="10.7" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="13.8" width="5.6" height="1.4" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "utility" ? (y(), v(V, { key: 9 }, [
        s[18] || (s[18] = c("rect", {
          x: "2.4",
          y: "7.6",
          width: "19.2",
          height: "12.6",
          rx: "2.4"
        }, null, -1)),
        s[19] || (s[19] = c("path", { d: "M8.2 7.6V6a2.2 2.2 0 0 1 2.2-2.2h3.2A2.2 2.2 0 0 1 15.8 6v1.6h-2.3V6.3h-3v1.3z" }, null, -1)),
        s[20] || (s[20] = c("rect", {
          x: "2.4",
          y: "11.6",
          width: "19.2",
          height: "2.4",
          fill: "rgba(0,0,0,.32)"
        }, null, -1)),
        s[21] || (s[21] = c("rect", {
          x: "10.4",
          y: "11",
          width: "3.2",
          height: "3.6",
          rx: ".8",
          fill: "rgba(255,255,255,.85)"
        }, null, -1))
      ], 64)) : e.id === "message-manager" ? (y(), v(V, { key: 10 }, [
        s[22] || (s[22] = c("path", { d: "M3 5.3A1.9 1.9 0 0 1 4.9 3.4h14.2A1.9 1.9 0 0 1 21 5.3V8H3z" }, null, -1)),
        s[23] || (s[23] = c("path", { d: "M3.8 9.6h16.4v9.1A1.9 1.9 0 0 1 18.3 20.6H5.7a1.9 1.9 0 0 1-1.9-1.9z" }, null, -1)),
        s[24] || (s[24] = c("rect", {
          x: "8.6",
          y: "12",
          width: "6.8",
          height: "1.8",
          rx: ".9",
          fill: "rgba(255,255,255,.85)"
        }, null, -1))
      ], 64)) : e.id === "prompts" ? (y(), v(V, { key: 11 }, [
        s[25] || (s[25] = De('<path d="M6 2.6h8.1l4.9 4.9v13.9H6z"></path><path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.6" y="11.2" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="14.4" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "phone" ? (y(), v("path", Px)) : e.id === "email" ? (y(), v(V, { key: 13 }, [
        s[26] || (s[26] = c("rect", {
          x: "2.2",
          y: "4.8",
          width: "19.6",
          height: "14.4",
          rx: "2.3"
        }, null, -1)),
        s[27] || (s[27] = c("path", {
          d: "M3.5 6.4 12 12.6l8.5-6.2",
          fill: "none",
          stroke: "rgba(0,0,0,.35)",
          "stroke-width": "1.9",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }, null, -1))
      ], 64)) : e.id === "browser" ? (y(), v(V, { key: 14 }, [
        s[28] || (s[28] = c("circle", {
          cx: "12",
          cy: "12",
          r: "9.6"
        }, null, -1)),
        s[29] || (s[29] = c("path", {
          d: "M15.6 8.4 13.4 13.4 8.4 15.6l2.2-5z",
          fill: "rgba(255,255,255,.9)"
        }, null, -1)),
        s[30] || (s[30] = c("circle", {
          cx: "12",
          cy: "12",
          r: "1.2",
          fill: "rgba(0,0,0,.35)"
        }, null, -1))
      ], 64)) : e.id === "settings" ? (y(), v(V, { key: 15 }, [
        s[31] || (s[31] = c("path", { d: "M10.3 2.3h3.4l.6 2.5c.5.15.95.35 1.4.6l2.35-1.05 2.4 2.4-1.05 2.35c.25.45.45.9.6 1.4l2.5.6v3.4l-2.5.6c-.15.5-.35.95-.6 1.4l1.05 2.35-2.4 2.4-2.35-1.05c-.45.25-.9.45-1.4.6l-.6 2.5h-3.4l-.6-2.5c-.5-.15-.95-.35-1.4-.6l-2.35 1.05-2.4-2.4 1.05-2.35c-.25-.45-.45-.9-.6-1.4l-2.5-.6v-3.4l2.5-.6c.15-.5.35-.95.6-1.4L4.15 6.75l2.4-2.4 2.35 1.05c.45-.25.9-.45 1.4-.6z" }, null, -1)),
        s[32] || (s[32] = c("circle", {
          cx: "12",
          cy: "12",
          r: "3.4",
          fill: "rgba(0,0,0,.34)"
        }, null, -1))
      ], 64)) : (y(), v("rect", Dx))
    ], 8, Ox));
  }
});
function kl() {
  const e = /* @__PURE__ */ he(/* @__PURE__ */ new Date());
  let t = null;
  return Lo(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), qn(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function $l(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const Fx = { class: "home-scroll" }, Lx = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, Hx = { class: "home-widget home-widget--clock" }, Bx = { class: "widget-clock-time" }, Vx = { class: "widget-clock-date" }, Ux = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, qx = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], Yx = { class: "app-icon" }, Kx = ["aria-label"], Wx = { class: "app-title sp-app-title" }, Gx = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, Jx = { class: "home-bottom" }, Xx = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, Qx = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], Zx = { class: "app-icon" }, em = ["aria-label"], tm = { class: "app-title sp-app-title" }, nm = /* @__PURE__ */ ge({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = kl(), o = P(() => $l(n.value)), s = P(() => {
      const h = n.value;
      return `${h.getFullYear()}年${h.getMonth() + 1}月${h.getDate()}日`;
    }), r = P(() => {
      var g, m;
      const h = ((m = (g = S.state) == null ? void 0 : g.settings) == null ? void 0 : m.enabledModules) ?? {};
      return [..._l].filter((b) => h[b.id] !== !1).sort((b, _) => b.order - _.order);
    }), i = P(() => r.value.filter((h) => !t.includes(h.id))), a = P(() => r.value.filter((h) => t.includes(h.id))), l = P(() => {
      var h, g, m;
      return ((m = (g = (h = S.state) == null ? void 0 : h.settings) == null ? void 0 : g.enabledModules) == null ? void 0 : m.settings) === !1;
    }), f = P(() => {
      var m, b;
      const h = (m = S.state) == null ? void 0 : m.modules, g = (b = h == null ? void 0 : h.messages) == null ? void 0 : b.records;
      return Array.isArray(g) ? g.filter((_) => _ && typeof _ == "object" && _.unread === !0).length : 0;
    }), d = P(() => {
      var h, g;
      return ((g = (h = S.state) == null ? void 0 : h.profile.user) == null ? void 0 : g.phoneBg) ?? "";
    }), p = P(
      () => d.value ? { backgroundImage: `url("${d.value.replace(/"/g, "%22")}")` } : {}
    );
    return (h, g) => (y(), v("div", {
      class: _e(["home-screen sp-home", { "home-screen--wallpaper": d.value !== "" }]),
      "data-sp-test": "home",
      style: Ee(p.value)
    }, [
      c("div", Fx, [
        c("div", Lx, [
          c("div", Hx, [
            c("div", Bx, A(o.value), 1),
            c("div", Vx, A(s.value), 1)
          ]),
          g[2] || (g[2] = c("div", { class: "home-widget home-widget--weather" }, [
            c("div", { class: "widget-weather-temp" }, "20°C"),
            c("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (y(), v("div", Ux, [
          (y(!0), v(V, null, Ce(i.value, (m) => (y(), v("button", {
            key: m.id,
            type: "button",
            role: "listitem",
            class: "app-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (b) => oe(no)(m.id)
          }, [
            c("span", Yx, [
              be(Si, {
                id: m.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            m.id === "messages" && f.value > 0 ? (y(), v("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, A(f.value > 99 ? "99+" : f.value), 9, Kx)) : W("", !0),
            c("span", Wx, A(m.title), 1)
          ], 8, qx))), 128))
        ])) : (y(), v("div", Gx, [
          g[3] || (g[3] = c("div", {
            class: "sp-home-empty-icon",
            "aria-hidden": "true"
          }, "🫥", -1)),
          g[4] || (g[4] = c("p", { class: "sp-home-empty-title" }, "所有应用都已关闭", -1)),
          g[5] || (g[5] = c("p", { class: "sp-home-empty-hint" }, "点下方按钮重新打开设置，就能把应用一个个开回来。", -1)),
          c("button", {
            type: "button",
            class: "home-restore-btn",
            "data-sp-test": "restore-settings",
            "aria-label": "重新打开设置",
            onClick: g[0] || (g[0] = (m) => oe(no)("settings"))
          }, "重新打开设置")
        ]))
      ]),
      c("div", Jx, [
        l.value ? (y(), v("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: g[1] || (g[1] = (m) => oe(no)("settings"))
        }, "⚙ 重新打开设置")) : W("", !0),
        a.value.length > 0 ? (y(), v("nav", Xx, [
          (y(!0), v(V, null, Ce(a.value, (m) => (y(), v("button", {
            key: m.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (b) => oe(no)(m.id)
          }, [
            c("span", Zx, [
              be(Si, {
                id: m.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            m.id === "messages" && f.value > 0 ? (y(), v("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, A(f.value > 99 ? "99+" : f.value), 9, em)) : W("", !0),
            c("span", tm, A(m.title), 1)
          ], 8, Qx))), 128))
        ])) : W("", !0),
        g[6] || (g[6] = c("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), om = ["data-module-id"], sm = {
  key: 0,
  class: "old-header module-header"
}, rm = { class: "header-title sp-module-title-text" }, im = ["data-module-id"], am = /* @__PURE__ */ ge({
  __name: "ModuleHost",
  props: {
    module: {}
  },
  setup(e) {
    return (t, n) => (y(), v("div", {
      class: _e(["sp-module module-view", { "module-view--own": e.module.chrome === "none" }]),
      "data-module-id": e.module.id,
      "data-sp-test": "module-view"
    }, [
      e.module.chrome !== "none" ? (y(), v("header", sm, [
        c("button", {
          type: "button",
          class: "header-back sp-back-button",
          "data-sp-test": "module-back",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: n[0] || (n[0] = //@ts-ignore
          (...o) => oe(dn) && oe(dn)(...o))
        }, [...n[1] || (n[1] = [
          c("svg", {
            width: "18",
            height: "18",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2.6",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true"
          }, [
            c("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        c("h1", rm, A(e.module.title), 1),
        n[2] || (n[2] = c("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : W("", !0),
      c("div", {
        class: _e(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (y(), It(Rc(e.module.component), {
          key: e.module.id
        }))
      ], 10, im)
    ], 10, om));
  }
}), lm = { class: "phone-container" }, cm = { class: "phone-frame" }, fm = { class: "phone-screen sp-screen" }, dm = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, pm = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, um = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, hm = { class: "sp-banner-text" }, gm = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, xm = { class: "sp-banner-text" }, mm = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, ym = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, bm = /* @__PURE__ */ ge({
  __name: "PhoneShell",
  setup(e) {
    const t = kl(), n = P(() => $l(t.value)), o = P(() => {
      if (!S.state) return null;
      const h = S.activeModule;
      return h ? _l.find((g) => g.id === h) ?? null : null;
    }), s = P(() => {
      var h;
      return ((h = o.value) == null ? void 0 : h.chrome) === "none";
    }), r = /* @__PURE__ */ he(0), i = /* @__PURE__ */ he(0);
    let a = null;
    function l(h) {
      a = { x: h.clientX, y: h.clientY, baseX: r.value, baseY: i.value }, window.addEventListener("pointermove", f), window.addEventListener("pointerup", d, { once: !0 }), h.preventDefault();
    }
    function f(h) {
      a && (r.value = a.baseX + (h.clientX - a.x), i.value = a.baseY + (h.clientY - a.y));
    }
    function d() {
      a = null, window.removeEventListener("pointermove", f);
    }
    qn(() => {
      window.removeEventListener("pointermove", f), window.removeEventListener("pointerup", d);
    });
    const p = P(() => ({
      transform: `translate(${r.value}px, ${i.value}px)`
    }));
    return (h, g) => (y(), v("div", {
      class: "phone-wrapper sp-phone",
      "data-sp-test": "phone",
      role: "dialog",
      "aria-label": "小手机",
      style: Ee(p.value)
    }, [
      c("div", lm, [
        c("div", cm, [
          g[6] || (g[6] = c("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            c("span", { class: "phone-speaker" }),
            c("span", { class: "phone-camera" })
          ], -1)),
          c("div", fm, [
            c("header", dm, [
              c("span", pm, A(n.value), 1),
              g[1] || (g[1] = De('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            oe(S).error ? (y(), v("div", um, [
              g[2] || (g[2] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              c("span", hm, A(oe(S).error), 1)
            ])) : W("", !0),
            oe(S).saveError ? (y(), v("div", gm, [
              g[3] || (g[3] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              c("span", xm, "保存失败：" + A(oe(S).saveError), 1)
            ])) : W("", !0),
            c("div", {
              class: _e(["sp-body", { "sp-body--own-chrome": s.value }])
            }, [
              o.value ? (y(), It(am, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : oe(S).state ? (y(), It(nm, { key: 1 })) : oe(S).ready ? (y(), v("div", ym, [...g[5] || (g[5] = [
                c("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                c("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (y(), v("div", mm, [...g[4] || (g[4] = [
                c("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📱", -1),
                c("p", null, "正在加载小手机…", -1)
              ])]))
            ], 2)
          ])
        ])
      ]),
      c("button", {
        type: "button",
        class: "phone-close-btn",
        "data-sp-test": "close-phone",
        "aria-label": "关闭小手机",
        title: "关闭小手机",
        onClick: g[0] || (g[0] = //@ts-ignore
        (...m) => oe(ni) && oe(ni)(...m))
      }, [...g[7] || (g[7] = [
        c("svg", {
          width: "14",
          height: "14",
          viewBox: "0 0 14 14",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "2.4",
          "stroke-linecap": "round"
        }, [
          c("path", { d: "M2 2l10 10M12 2 2 12" })
        ], -1)
      ])]),
      c("button", {
        type: "button",
        class: "phone-drag-btn",
        "aria-label": "拖动小手机",
        title: "按住拖动小手机",
        onPointerdown: l
      }, [...g[8] || (g[8] = [
        c("svg", {
          width: "16",
          height: "16",
          viewBox: "0 0 16 16",
          fill: "currentColor"
        }, [
          c("path", { d: "M8 1.2 9.7 3 8.9 3.8 8.5 3.3v3.2h3.2l-.5-.4.8-.8L14.8 7 12 9.2l-.8-.8.5-.4H8.5v3.2l.4-.5.8.8L8 13.8 6.3 11.5l.8-.8.4.5V8H4.3l.5.4-.8.8L1.2 7l2.8-2.2.8.8-.5.4h3.2V3.3l-.4.5-.8-.8z" })
        ], -1)
      ])], 32)
    ], 4));
  }
}), vm = /* @__PURE__ */ ge({
  __name: "App",
  setup(e) {
    return Ye(
      () => S.state,
      (t, n) => {
        t !== n && ol();
      }
    ), (t, n) => oe(S).visible ? (y(), It(bm, { key: 0 })) : (y(), It($p, { key: 1 }));
  }
}), wm = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.sp-fab-badge{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff3b30;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #b41e1466}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-badge{position:absolute;top:-4px;left:calc(50% + 13px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 1px 4px #b41e1466;pointer-events:none;z-index:2}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .conv-unread-badge{position:absolute;right:12px;bottom:12px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#5b7cfa;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #4664e659}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-status--sent{color:#1f9d55}.phone-wrapper .msg-recall{margin-top:4px;padding:1px 9px;border:1px solid rgba(91,124,250,.45);border-radius:9px;background:#fffc;color:#4f6ef0;font-family:inherit;font-size:10px;line-height:1.55;cursor:pointer;transition:background .15s ease}.phone-wrapper .msg-recall:hover{background:#eef3ff}.phone-wrapper .msg-recall:active{transform:scale(.95)}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-status--sent{color:#15803d}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', _m = "phone_chat_custom_css", Us = "smallphone-legacy-font", qs = "smallphone-legacy-chat-css", Ci = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let po = "", uo = "", Sl = [];
function km() {
  var i;
  if (typeof document > "u") return;
  const e = S.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, s = (o == null ? void 0 : o.url) ?? "";
  let r = document.getElementById(Us);
  if (s === "") {
    r && r.remove(), po = "", document.documentElement.style.setProperty("--phone-user-font", Ci);
    return;
  }
  (po !== s || r === null) && (r == null || r.remove(), r = document.createElement("link"), r.id = Us, r.rel = "stylesheet", r.href = s, r.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(r), po = s), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${Ci}`);
}
function $m() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(_m);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(qs);
  if (e.trim() === "") {
    t && t.remove(), uo = "";
    return;
  }
  uo === e && t || (t || (t = document.createElement("style"), t.id = qs, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, uo = e);
}
function zo() {
  try {
    km(), $m();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function Ei() {
  Ys(), zo();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      Sl.push(Gt(e, () => zo()));
    } catch {
    }
  return Ys;
}
function Ys() {
  var e, t;
  for (const n of Sl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Us)) == null || e.remove(), (t = document.getElementById(qs)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), po = "", uo = "");
}
const Ai = "smallphone-root", Sm = 100, on = globalThis;
let Yt = !1, Ks = null;
function Cm(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function Em() {
  for (; !Yt; ) {
    if (cr()) return !0;
    await Cm(Sm);
  }
  return !1;
}
async function Am() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function mr() {
  if (Yt) return;
  Yt = !0, typeof window < "u" && window.removeEventListener("pagehide", Cl);
  const e = Ks;
  Ks = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  on.__smallphone2Dispose === mr && delete on.__smallphone2Dispose;
}
function Cl() {
  mr();
}
async function Mm() {
  var p;
  if (await Am(), !await Em() || Yt || typeof document > "u" || !document.body) return;
  (p = document.getElementById(Ai)) == null || p.remove();
  const t = document.createElement("div");
  t.id = Ai, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = wm, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const s = Zf(vm);
  s.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, s.mount(o);
  let r = null, i = null, a = null, l = null;
  const f = [], d = () => {
    if (Yt) return;
    const h = () => {
      var _;
      if (Yt) return;
      const g = Bn(), m = (g == null ? void 0 : g.avatar) ?? null, b = ((_ = S.character) == null ? void 0 : _.avatar) ?? null;
      m !== b && Xa(g).then(() => {
        Yt || Ms();
      }).catch((E) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", E);
      });
    };
    for (const g of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(Gt(g, h));
      } catch (m) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${g}：`, m);
      }
    Ms(), r = cp();
    try {
      a = ml();
    } catch (g) {
      console.warn("[小手机] 安装提示词注入失败：", g);
    }
  };
  i = wp(), Ja().then(() => {
    Ei(), zo(), l = Ye(
      () => {
        var h, g;
        return [S.state, (g = (h = S.state) == null ? void 0 : h.profile.user) == null ? void 0 : g.font];
      },
      () => zo(),
      { flush: "post" }
    ), d();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h);
    try {
      Ei();
    } catch {
    }
    d();
  }), Ks = () => {
    r == null || r(), r = null, i == null || i(), i = null, l == null || l(), l = null;
    try {
      Vs(), a = null;
    } catch (h) {
      console.warn("[小手机] 卸载提示词注入失败：", h);
    }
    for (const h of f.splice(0))
      try {
        h();
      } catch (g) {
        console.warn("[小手机] 取消酒馆事件订阅失败：", g);
      }
    try {
      s.unmount();
    } catch (h) {
      console.warn("[小手机] 卸载 Vue 界面失败：", h);
    }
    try {
      Uo();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    Cd();
    try {
      Ys();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var Mi;
if (typeof document < "u" && typeof window < "u") {
  try {
    (Mi = on.__smallphone2Dispose) == null || Mi.call(on);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  on.__smallphone2Dispose = mr, window.addEventListener("pagehide", Cl), Mm();
}
