const Lt = globalThis;
typeof Lt.process > "u" ? Lt.process = { env: { NODE_ENV: "production" } } : Lt.process.env === void 0 ? Lt.process.env = { NODE_ENV: "production" } : Lt.process.env.NODE_ENV === void 0 && (Lt.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function bi(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const te = {}, Nt = [], et = () => {
}, rr = () => !1, ls = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), cs = (e) => e.startsWith("onUpdate:"), ge = Object.assign, vi = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Xa = Object.prototype.hasOwnProperty, W = (e, t) => Xa.call(e, t), H = Array.isArray, bt = (e) => Xt(e) === "[object Map]", Wn = (e) => Xt(e) === "[object Set]", Qi = (e) => Xt(e) === "[object Date]", q = (e) => typeof e == "function", fe = (e) => typeof e == "string", tt = (e) => typeof e == "symbol", X = (e) => e !== null && typeof e == "object", ar = (e) => (X(e) || q(e)) && q(e.then) && q(e.catch), lr = Object.prototype.toString, Xt = (e) => lr.call(e), Qa = (e) => Xt(e).slice(8, -1), cr = (e) => Xt(e) === "[object Object]", wi = (e) => fe(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, an = /* @__PURE__ */ bi(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Za = 1e4, fs = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((s) => {
    const i = t[s];
    return i !== void 0 ? i : (++n > Za && (t = /* @__PURE__ */ Object.create(null), n = 1), t[s] = e(s));
  });
}, el = /-\w/g, Ee = /* @__PURE__ */ fs((e) => e.replace(el, (t) => t.slice(1).toUpperCase())), tl = /\B([A-Z])/g, Dt = /* @__PURE__ */ fs(
  (e) => e.replace(tl, "-$1").toLowerCase()
), ps = /* @__PURE__ */ fs((e) => e.charAt(0).toUpperCase() + e.slice(1)), $s = /* @__PURE__ */ fs((e) => e ? `on${ps(e)}` : ""), Ze = (e, t) => !Object.is(e, t), Vn = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, fr = (e, t, n, s = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: s,
    value: n
  });
}, _i = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Zi;
const ds = () => Zi || (Zi = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Pe(e) {
  if (H(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const s = e[n], i = fe(s) ? ol(s) : Pe(s);
      if (i)
        for (const o in i)
          t[o] = i[o];
    }
    return t;
  } else if (fe(e) || X(e))
    return e;
}
const nl = /;(?![^(]*\))/g, sl = /:([^]+)/, il = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ol(e) {
  const t = {};
  return e.replace(il, (n) => n.startsWith("/*") ? "" : n).split(nl).forEach((n) => {
    if (n) {
      const s = n.split(sl);
      s.length > 1 && (t[s[0].trim()] = s[1].trim());
    }
  }), t;
}
function Kt(e) {
  let t = "";
  if (fe(e))
    t = e;
  else if (H(e))
    for (let n = 0; n < e.length; n++) {
      const s = Kt(e[n]);
      s && (t += s + " ");
    }
  else if (X(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const rl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", al = /* @__PURE__ */ bi(rl);
function pr(e) {
  return !!e || e === "";
}
function ll(e, t, n) {
  if (e.length !== t.length) return !1;
  let s = !0;
  for (let i = 0; s && i < e.length; i++)
    s = us(e[i], t[i], n);
  return s;
}
function eo(e, t, n) {
  if (e.size !== t.size) return !1;
  const s = Array.from(t), i = new Uint8Array(s.length);
  for (const o of e) {
    let r = -1;
    for (let a = 0; a < s.length; a++)
      if (!i[a] && us(o, s[a], n)) {
        r = a;
        break;
      }
    if (r < 0) return !1;
    i[r] = 1;
  }
  return !0;
}
function cl(e, t, n) {
  let s = bt(e), i = bt(t);
  if (s || i || (s = Wn(e), i = Wn(t), s || i))
    return s && i ? eo(e, t, n) : !1;
  const o = Object.keys(e).length, r = Object.keys(t).length;
  if (o !== r)
    return !1;
  for (const a in e) {
    const l = W(e, a), f = W(t, a);
    if (l && !f || !l && f || !us(e[a], t[a], n))
      return !1;
  }
  return no(e) === no(t);
}
function to(e, t, n, s) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [i, o] = n;
  if (i.has(e) || o.has(t))
    return i.get(e) === t && o.get(t) === e;
  i.set(e, t), o.set(t, e);
  const r = s(e, t, n);
  return i.delete(e), o.delete(t), r;
}
function us(e, t, n) {
  if (e === t) return !0;
  let s = Qi(e), i = Qi(t);
  return s || i ? s && i ? e.getTime() === t.getTime() : !1 : (s = tt(e), i = tt(t), s || i ? e === t : (s = H(e), i = H(t), s || i ? s && i ? to(e, t, n, ll) : !1 : (s = X(e), i = X(t), s || i ? !s || !i ? !1 : to(e, t, n, cl) : String(e) === String(t))));
}
function no(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? Xt(e) : String(e);
}
const dr = (e) => !!(e && e.__v_isRef === !0), A = (e) => fe(e) ? e : e == null ? "" : H(e) || X(e) && (e.toString === lr || !q(e.toString)) ? dr(e) ? A(e.value) : JSON.stringify(e, ur, 2) : String(e), ur = (e, t) => dr(t) ? ur(e, t.value) : bt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [s, i], o) => (n[Ss(s, o) + " =>"] = i, n),
    {}
  )
} : Wn(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Ss(n))
} : tt(t) ? Ss(t) : X(t) && !H(t) && !cr(t) ? String(t) : t, Ss = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    tt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ue;
class hr {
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
function gr() {
  return ue;
}
function fl(e, t = !1) {
  ue && (ue.active ? ue.cleanups.push(e) : e());
}
let oe;
const Es = /* @__PURE__ */ new WeakSet();
class mr {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ue && (ue.active ? ue.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Es.has(this) && (Es.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || yr(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, so(this), br(this);
    const t = oe, n = Ve;
    oe = this, Ve = !0;
    try {
      return this.fn();
    } finally {
      vr(this), oe = t, Ve = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Si(t);
      this.deps = this.depsTail = void 0, so(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Es.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    Vs(this) && this.run();
  }
  get dirty() {
    return Vs(this);
  }
}
let xr = 0, ln, cn;
function yr(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = cn, cn = e;
    return;
  }
  e.next = ln, ln = e;
}
function ki() {
  xr++;
}
function $i() {
  if (--xr > 0)
    return;
  if (cn) {
    let t = cn;
    for (cn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; ln; ) {
    let t = ln;
    for (ln = void 0; t; ) {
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
function br(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function vr(e) {
  let t, n = e.depsTail, s = n;
  for (; s; ) {
    const i = s.prevDep;
    s.version === -1 ? (s === n && (n = i), Si(s), pl(s)) : t = s, s.dep.activeLink = s.prevActiveLink, s.prevActiveLink = void 0, s = i;
  }
  e.deps = t, e.depsTail = n;
}
function Vs(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (wr(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function wr(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === vn) || (e.globalVersion = vn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Vs(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = oe, s = Ve;
  oe = e, Ve = !0;
  try {
    br(e);
    const i = e.fn(e._value);
    (t.version === 0 || Ze(i, e._value)) && (e.flags |= 128, e._value = i, t.version++);
  } catch (i) {
    throw t.version++, i;
  } finally {
    oe = n, Ve = s, vr(e), e.flags &= -3;
  }
}
function Si(e, t = !1) {
  const { dep: n, prevSub: s, nextSub: i } = e;
  if (s && (s.nextSub = i, e.prevSub = void 0), i && (i.prevSub = s, e.nextSub = void 0), n.subs === e && (n.subs = s, !s && n.computed)) {
    n.computed.flags &= -5;
    for (let o = n.computed.deps; o; o = o.nextDep)
      Si(o, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function pl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Ve = !0;
const _r = [];
function nt() {
  _r.push(Ve), Ve = !1;
}
function st() {
  const e = _r.pop();
  Ve = e === void 0 ? !0 : e;
}
function so(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = oe;
    oe = void 0;
    try {
      t();
    } finally {
      oe = n;
    }
  }
}
let vn = 0;
class dl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Ei {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!oe || !Ve || oe === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== oe)
      n = this.activeLink = new dl(oe, this), oe.deps ? (n.prevDep = oe.depsTail, oe.depsTail.nextDep = n, oe.depsTail = n) : oe.deps = oe.depsTail = n, kr(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const s = n.nextDep;
      s.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = s), n.prevDep = oe.depsTail, n.nextDep = void 0, oe.depsTail.nextDep = n, oe.depsTail = n, oe.deps === n && (oe.deps = s);
    }
    return n;
  }
  trigger(t) {
    this.version++, vn++, this.notify(t);
  }
  notify(t) {
    ki();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      $i();
    }
  }
}
function kr(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let s = t.deps; s; s = s.nextDep)
        kr(s);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const Us = /* @__PURE__ */ new WeakMap(), Rt = /* @__PURE__ */ Symbol(
  ""
), qs = /* @__PURE__ */ Symbol(
  ""
), Wt = /* @__PURE__ */ Symbol(
  ""
);
function be(e, t, n) {
  if (Ve && oe) {
    let s = Us.get(e);
    s || Us.set(e, s = /* @__PURE__ */ new Map());
    let i = s.get(n);
    i || (s.set(n, i = new Ei()), i.map = s, i.key = n), i.track();
  }
}
function lt(e, t, n, s, i, o) {
  const r = Us.get(e);
  if (!r) {
    vn++;
    return;
  }
  const a = (l) => {
    l && l.trigger();
  };
  if (ki(), t === "clear")
    r.forEach(a);
  else {
    const l = H(e), f = l && wi(n);
    if (l && n === "length") {
      const d = Number(s);
      r.forEach((u, h) => {
        (h === "length" || h === Wt || !tt(h) && h >= d) && a(u);
      });
    } else
      switch ((n !== void 0 || r.has(void 0)) && a(r.get(n)), f && a(r.get(Wt)), t) {
        case "add":
          l ? f && a(r.get("length")) : (a(r.get(Rt)), bt(e) && a(r.get(qs)));
          break;
        case "delete":
          l || (a(r.get(Rt)), bt(e) && a(r.get(qs)));
          break;
        case "set":
          bt(e) && a(r.get(Rt));
          break;
      }
  }
  $i();
}
function Ht(e) {
  const t = /* @__PURE__ */ Y(e);
  return t === e || (be(t, "iterate", Wt), /* @__PURE__ */ Ne(e)) ? t : /* @__PURE__ */ Ue(e) ? /* @__PURE__ */ pt(e) ? t.map((n) => wt(ze(n))) : t.map(wt) : t.map(ze);
}
function hs(e) {
  return be(e = /* @__PURE__ */ Y(e), "iterate", Wt), e;
}
const ul = (e) => wt(ze(e));
function at(e) {
  return /* @__PURE__ */ Ue(e) ? /* @__PURE__ */ pt(e) ? ul : wt : ze;
}
const hl = {
  __proto__: null,
  [Symbol.iterator]() {
    return As(this, Symbol.iterator, at(this));
  },
  concat(...e) {
    return Ht(this).concat(
      ...e.map((t) => H(t) ? Ht(t) : t)
    );
  },
  entries() {
    const e = at(this);
    return As(this, "entries", (t) => (t[1] = e(t[1]), t));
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
    return Ms(this, "includes", e);
  },
  indexOf(...e) {
    return Ms(this, "indexOf", e);
  },
  join(e) {
    return Ht(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Ms(this, "lastIndexOf", e);
  },
  map(e, t) {
    return ot(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return nn(this, "pop");
  },
  push(...e) {
    return nn(this, "push", e);
  },
  reduce(e, ...t) {
    return oo(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return oo(this, "reduceRight", e, t);
  },
  shift() {
    return nn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return ot(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return nn(this, "splice", e);
  },
  toReversed() {
    return Ht(this).toReversed();
  },
  toSorted(e) {
    return Ht(this).toSorted(e);
  },
  toSpliced(...e) {
    return Ht(this).toSpliced(...e);
  },
  unshift(...e) {
    return nn(this, "unshift", e);
  },
  values() {
    return As(this, "values", at(this));
  }
};
function As(e, t, n) {
  const s = hs(e), i = s[t], o = i.call(s);
  if (s !== e && !/* @__PURE__ */ Ne(e)) {
    if (o[Symbol.toStringTag] === "Array Iterator") {
      const r = Object.create(Object.getPrototypeOf(o));
      return r.next = () => io(o.next(), n), i !== $r[t] && Object.defineProperties(r, {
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
    o._next = o.next, o.next = () => io(o._next(), n);
  }
  return o;
}
function io(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const $r = Array.prototype;
function ot(e, t, n, s, i, o) {
  const r = hs(e), a = r !== e && !/* @__PURE__ */ Ne(e), l = r[t];
  if (l !== $r[t]) {
    const u = l.apply(e, o);
    return a ? ze(u) : u;
  }
  let f = n;
  if (r !== e)
    if (a) {
      const u = at(e);
      f = function(h, m) {
        return n.call(this, u(h), m, e);
      };
    } else n.length > 2 && (f = function(u, h) {
      return n.call(this, u, h, e);
    });
  const d = l.call(r, f, s);
  return a && i ? i(d) : d;
}
function oo(e, t, n, s) {
  const i = hs(e), o = i !== e && !/* @__PURE__ */ Ne(e);
  let r = n, a = !1;
  if (i !== e)
    if (o) {
      const f = at(e);
      a = s.length === 0, r = function(d, u, h) {
        return a && (a = !1, d = f(d)), n.call(this, d, f(u), h, e);
      };
    } else n.length > 3 && (r = function(f, d, u) {
      return n.call(this, f, d, u, e);
    });
  const l = i[t](r, ...s);
  return a ? at(e)(l) : l;
}
function Ms(e, t, n) {
  const s = /* @__PURE__ */ Y(e);
  be(s, "iterate", Wt);
  const i = s[t](...n);
  return (i === -1 || i === !1) && /* @__PURE__ */ Ti(n[0]) ? (n[0] = /* @__PURE__ */ Y(n[0]), s[t](...n)) : i;
}
function nn(e, t, n = []) {
  nt(), ki();
  const s = (/* @__PURE__ */ Y(e))[t].apply(e, n);
  return $i(), st(), s;
}
const gl = /* @__PURE__ */ bi("__proto__,__v_isRef,__isVue"), Sr = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(tt)
);
function ml(e) {
  tt(e) || (e = String(e));
  const t = /* @__PURE__ */ Y(this);
  return be(t, "has", e), t.hasOwnProperty(e);
}
class Er {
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
      return s === (i ? o ? El : Cr : o ? Tr : Mr).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(s) ? t : void 0;
    const r = H(t);
    if (!i) {
      let l;
      if (r && (l = hl[n]))
        return l;
      if (n === "hasOwnProperty")
        return ml;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ ve(t) ? t : s
    );
    if ((tt(n) ? Sr.has(n) : gl(n)) || (i || be(t, "get", n), o))
      return a;
    if (/* @__PURE__ */ ve(a)) {
      const l = r && wi(n) ? a : a.value;
      return i && X(l) ? /* @__PURE__ */ Ys(l) : l;
    }
    return X(a) ? i ? /* @__PURE__ */ Ys(a) : /* @__PURE__ */ Tn(a) : a;
  }
}
class Ar extends Er {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, s, i) {
    let o = t[n];
    const r = H(t) && wi(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ Ue(o);
      if (!/* @__PURE__ */ Ne(s) && !/* @__PURE__ */ Ue(s) && (o = /* @__PURE__ */ Y(o), s = /* @__PURE__ */ Y(s)), !r && /* @__PURE__ */ ve(o) && !/* @__PURE__ */ ve(s))
        return f || (o.value = s), !0;
    }
    const a = r ? Number(n) < t.length : W(t, n), l = Reflect.set(
      t,
      n,
      s,
      /* @__PURE__ */ ve(t) ? t : i
    );
    return t === /* @__PURE__ */ Y(i) && l && (a ? Ze(s, o) && lt(t, "set", n, s) : lt(t, "add", n, s)), l;
  }
  deleteProperty(t, n) {
    const s = W(t, n);
    t[n];
    const i = Reflect.deleteProperty(t, n);
    return i && s && lt(t, "delete", n, void 0), i;
  }
  has(t, n) {
    const s = Reflect.has(t, n);
    return (!tt(n) || !Sr.has(n)) && be(t, "has", n), s;
  }
  ownKeys(t) {
    return be(
      t,
      "iterate",
      H(t) ? "length" : Rt
    ), Reflect.ownKeys(t);
  }
}
class xl extends Er {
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
const yl = /* @__PURE__ */ new Ar(), bl = /* @__PURE__ */ new xl(), vl = /* @__PURE__ */ new Ar(!0);
const Bs = (e) => e, On = (e) => Reflect.getPrototypeOf(e);
function wl(e, t, n) {
  return function(...s) {
    const i = this.__v_raw, o = /* @__PURE__ */ Y(i), r = bt(o), a = e === "entries" || e === Symbol.iterator && r, l = e === "keys" && r, f = i[e](...s), d = n ? Bs : t ? wt : ze;
    return !t && be(
      o,
      "iterate",
      l ? qs : Rt
    ), ge(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: u, done: h } = f.next();
          return h ? { value: u, done: h } : {
            value: a ? [d(u[0]), d(u[1])] : d(u),
            done: h
          };
        }
      }
    );
  };
}
function jn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function _l(e, t) {
  const n = {
    get(i) {
      const o = this.__v_raw, r = /* @__PURE__ */ Y(o), a = /* @__PURE__ */ Y(i);
      e || (Ze(i, a) && be(r, "get", i), be(r, "get", a));
      const { has: l } = On(r), f = t ? Bs : e ? wt : ze;
      if (l.call(r, i))
        return f(o.get(i));
      if (l.call(r, a))
        return f(o.get(a));
      o !== r && o.get(i);
    },
    get size() {
      const i = this.__v_raw;
      return !e && be(/* @__PURE__ */ Y(i), "iterate", Rt), i.size;
    },
    has(i) {
      const o = this.__v_raw, r = /* @__PURE__ */ Y(o), a = /* @__PURE__ */ Y(i);
      return e || (Ze(i, a) && be(r, "has", i), be(r, "has", a)), i === a ? o.has(i) : o.has(i) || o.has(a);
    },
    forEach(i, o) {
      const r = this, a = r.__v_raw, l = /* @__PURE__ */ Y(a), f = t ? Bs : e ? wt : ze;
      return !e && be(l, "iterate", Rt), a.forEach((d, u) => i.call(o, f(d), f(u), r));
    }
  };
  return ge(
    n,
    e ? {
      add: jn("add"),
      set: jn("set"),
      delete: jn("delete"),
      clear: jn("clear")
    } : {
      add(i) {
        const o = /* @__PURE__ */ Y(this), r = On(o), a = /* @__PURE__ */ Y(i), l = !t && !/* @__PURE__ */ Ne(i) && !/* @__PURE__ */ Ue(i) ? a : i;
        return r.has.call(o, l) || Ze(i, l) && r.has.call(o, i) || Ze(a, l) && r.has.call(o, a) || (o.add(l), lt(o, "add", l, l)), this;
      },
      set(i, o) {
        !t && !/* @__PURE__ */ Ne(o) && !/* @__PURE__ */ Ue(o) && (o = /* @__PURE__ */ Y(o));
        const r = /* @__PURE__ */ Y(this), { has: a, get: l } = On(r);
        let f = a.call(r, i);
        f || (i = /* @__PURE__ */ Y(i), f = a.call(r, i));
        const d = l.call(r, i);
        return r.set(i, o), f ? Ze(o, d) && lt(r, "set", i, o) : lt(r, "add", i, o), this;
      },
      delete(i) {
        const o = /* @__PURE__ */ Y(this), { has: r, get: a } = On(o);
        let l = r.call(o, i);
        l || (i = /* @__PURE__ */ Y(i), l = r.call(o, i)), a && a.call(o, i);
        const f = o.delete(i);
        return l && lt(o, "delete", i, void 0), f;
      },
      clear() {
        const i = /* @__PURE__ */ Y(this), o = i.size !== 0, r = i.clear();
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
    n[i] = wl(i, e, t);
  }), n;
}
function Ai(e, t) {
  const n = _l(e, t);
  return (s, i, o) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? s : Reflect.get(
    W(n, i) && i in s ? n : s,
    i,
    o
  );
}
const kl = {
  get: /* @__PURE__ */ Ai(!1, !1)
}, $l = {
  get: /* @__PURE__ */ Ai(!1, !0)
}, Sl = {
  get: /* @__PURE__ */ Ai(!0, !1)
};
const Mr = /* @__PURE__ */ new WeakMap(), Tr = /* @__PURE__ */ new WeakMap(), Cr = /* @__PURE__ */ new WeakMap(), El = /* @__PURE__ */ new WeakMap();
function Al(e) {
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
function Tn(e) {
  return /* @__PURE__ */ Ue(e) ? e : Mi(
    e,
    !1,
    yl,
    kl,
    Mr
  );
}
// @__NO_SIDE_EFFECTS__
function Ml(e) {
  return Mi(
    e,
    !1,
    vl,
    $l,
    Tr
  );
}
// @__NO_SIDE_EFFECTS__
function Ys(e) {
  return Mi(
    e,
    !0,
    bl,
    Sl,
    Cr
  );
}
function Mi(e, t, n, s, i) {
  if (!X(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const o = i.get(e);
  if (o)
    return o;
  const r = Al(Qa(e));
  if (r === 0)
    return e;
  const a = new Proxy(
    e,
    r === 2 ? s : n
  );
  return i.set(e, a), a;
}
// @__NO_SIDE_EFFECTS__
function pt(e) {
  return /* @__PURE__ */ Ue(e) ? /* @__PURE__ */ pt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ue(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ne(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Ti(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Y(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Y(t) : e;
}
function Tl(e) {
  return !W(e, "__v_skip") && Object.isExtensible(e) && fr(e, "__v_skip", !0), e;
}
const ze = (e) => X(e) ? /* @__PURE__ */ Tn(e) : e, wt = (e) => X(e) ? /* @__PURE__ */ Ys(e) : e;
// @__NO_SIDE_EFFECTS__
function ve(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Ae(e) {
  return Cl(e, !1);
}
function Cl(e, t) {
  return /* @__PURE__ */ ve(e) ? e : new Nl(e, t);
}
class Nl {
  constructor(t, n) {
    this.dep = new Ei(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Y(t), this._value = n ? t : ze(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, s = this.__v_isShallow || /* @__PURE__ */ Ne(t) || /* @__PURE__ */ Ue(t);
    t = s ? t : /* @__PURE__ */ Y(t), Ze(t, n) && (this._rawValue = t, this._value = s ? t : ze(t), this.dep.trigger());
  }
}
function ne(e) {
  return /* @__PURE__ */ ve(e) ? e.value : e;
}
const zl = {
  get: (e, t, n) => t === "__v_raw" ? e : ne(Reflect.get(e, t, n)),
  set: (e, t, n, s) => {
    const i = e[t];
    return /* @__PURE__ */ ve(i) && !/* @__PURE__ */ ve(n) ? (i.value = n, !0) : Reflect.set(e, t, n, s);
  }
};
function Nr(e) {
  return /* @__PURE__ */ pt(e) ? e : new Proxy(e, zl);
}
class Il {
  constructor(t, n, s) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Ei(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = vn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = s;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    oe !== this)
      return yr(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return wr(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Rl(e, t, n = !1) {
  let s, i;
  return q(e) ? s = e : (s = e.get, i = e.set), new Il(s, i, n);
}
const Pn = {}, Gn = /* @__PURE__ */ new WeakMap();
let Tt;
function Ol(e, t = !1, n = Tt) {
  if (n) {
    let s = Gn.get(n);
    s || Gn.set(n, s = []), s.push(e);
  }
}
function jl(e, t, n = te) {
  const { immediate: s, deep: i, once: o, scheduler: r, augmentJob: a, call: l, onStop: f } = n, d = (z) => i ? z : /* @__PURE__ */ Ne(z) || i === !1 || i === 0 ? Ge(z, 1) : Ge(z);
  let u, h, m, k, $ = !1, M = !1;
  if (/* @__PURE__ */ ve(e) ? (h = () => e.value, $ = /* @__PURE__ */ Ne(e)) : /* @__PURE__ */ pt(e) ? (h = () => d(e), $ = !0) : H(e) ? (M = !0, $ = e.some((z) => /* @__PURE__ */ pt(z) || /* @__PURE__ */ Ne(z)), h = () => e.map((z) => {
    if (/* @__PURE__ */ ve(z))
      return z.value;
    if (/* @__PURE__ */ pt(z))
      return d(z);
    if (q(z))
      return l ? l(z, 2) : z();
  })) : q(e) ? t ? h = l ? () => l(e, 2) : e : h = () => {
    if (m) {
      nt();
      try {
        m();
      } finally {
        st();
      }
    }
    const z = Tt;
    Tt = u;
    try {
      return l ? l(e, 3, [k]) : e(k);
    } finally {
      Tt = z;
    }
  } : h = et, t && i) {
    const z = h, L = i === !0 ? 1 / 0 : i;
    h = () => Ge(z(), M ? L + 1 : L);
  }
  const R = gr(), O = () => {
    u.stop(), R && R.active && vi(R.effects, u);
  };
  let F = !1;
  if (o && t) {
    const z = t;
    t = (...L) => {
      F = !0;
      try {
        return z(...L);
      } finally {
        O();
      }
    };
  }
  let V = M ? new Array(e.length).fill(Pn) : Pn;
  const J = (z) => {
    if (!(F || !(u.flags & 1) || !u.dirty && !z))
      if (t) {
        const L = u.run();
        if (z || i || $ || (M ? L.some((P, me) => Ze(P, V[me])) : Ze(L, V))) {
          const P = Tt;
          nt();
          try {
            m && m(), Tt = u;
            const me = [
              L,
              // pass undefined as the old value when it's changed for the first time
              V === Pn ? void 0 : M && V[0] === Pn ? [] : V,
              k
            ];
            V = L, l ? l(t, 3, me) : (
              // @ts-expect-error
              t(...me)
            );
          } finally {
            Tt = P, st();
          }
        }
      } else
        u.run();
  };
  return a && a(J), u = new mr(h), u.scheduler = r ? () => r(J, !1) : J, k = (z) => Ol(z, !1, u), m = u.onStop = () => {
    const z = Gn.get(u);
    if (z) {
      if (l)
        l(z, 4);
      else
        for (const L of z) L();
      Gn.delete(u);
    }
  }, f && (u.onStop = () => {
    m(), f();
  }), t ? s ? J(!0) : V = u.run() : r ? r(J.bind(null, !0), !0) : u.run(), O.pause = u.pause.bind(u), O.resume = u.resume.bind(u), O.stop = O, O;
}
function Ge(e, t = 1 / 0, n) {
  if (t <= 0 || !X(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ ve(e))
    Ge(e.value, t, n);
  else if (H(e))
    if (/* @__PURE__ */ pt(e) && !/* @__PURE__ */ Ue(e) && !/* @__PURE__ */ Ne(e)) {
      const s = /* @__PURE__ */ Y(e);
      be(s, "iterate", Wt);
      for (let i = 0; i < s.length; i++) {
        const o = s[i];
        Ge(/* @__PURE__ */ ve(o) ? o : ze(o), t, n);
      }
    } else
      for (let s = 0; s < e.length; s++)
        Ge(e[s], t, n);
  else if (Wn(e) || bt(e))
    e.forEach((s) => {
      Ge(s, t, n);
    });
  else if (cr(e)) {
    for (const i in e)
      Ge(e[i], t, n);
    const s = /* @__PURE__ */ Y(e);
    for (const i of Object.getOwnPropertySymbols(s))
      Object.prototype.propertyIsEnumerable.call(s, i) && Ge(e[i], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Cn(e, t, n, s) {
  try {
    return s ? e(...s) : e();
  } catch (i) {
    gs(i, t, n);
  }
}
function qe(e, t, n, s) {
  if (q(e)) {
    const i = Cn(e, t, n, s);
    return i && ar(i) && i.catch((o) => {
      gs(o, t, n, void 0, !0);
    }), i;
  }
  if (H(e)) {
    const i = [];
    for (let o = 0; o < e.length; o++)
      i.push(qe(e[o], t, n, s));
    return i;
  }
}
function gs(e, t, n, s = !0, i = !1) {
  const o = t ? t.vnode : null, { errorHandler: r, throwUnhandledErrorInProduction: a } = t && t.appContext.config || te;
  if (t) {
    let l = t.parent;
    const f = t.proxy, d = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const u = l.ec;
      if (u && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!i || l.scope.active)) {
        for (let h = 0; h < u.length; h++)
          if (u[h](e, f, d) === !1)
            return;
      }
      l = l.parent;
    }
    if (r) {
      nt(), Cn(r, null, 10, [
        e,
        f,
        d
      ]), st();
      return;
    }
  }
  Pl(e, n, o, s, a);
}
function Pl(e, t, n, s = !0, i = !1) {
  if (i)
    throw e;
  console.error(e);
}
const Se = [];
let He = -1;
const Je = [];
let gt = null, Vt = 0;
const zr = /* @__PURE__ */ Promise.resolve();
let Jn = null;
function Un(e) {
  const t = Jn || zr;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Dl(e) {
  let t = He + 1, n = Se.length;
  for (; t < n; ) {
    const s = t + n >>> 1, i = Se[s], o = wn(i);
    o < e || o === e && i.flags & 2 ? t = s + 1 : n = s;
  }
  return t;
}
function Ci(e) {
  if (!(e.flags & 1)) {
    const t = wn(e), n = Se[Se.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= wn(n) ? Se.push(e) : Se.splice(Dl(t), 0, e), e.flags |= 1, Ir();
  }
}
function Ir() {
  Jn || (Jn = zr.then(jr));
}
function Fl(e) {
  if (!H(e))
    gt && e.id === -1 ? gt.splice(Vt + 1, 0, e) : e.flags & 1 || (Je.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      Je.push(e[t]);
  Ir();
}
function Rr(e, t, n, s = He + 1) {
  for (; s < Se.length; s++) {
    const i = Se[s];
    if (i && i.flags & 2) {
      if (e && i.id !== e.uid || t !== void 0 && !(i.id >= t))
        continue;
      Se.splice(s, 1), s = e ? s - 1 : He, i.flags & 4 && (i.flags &= -2), i(), i.flags & 4 || (i.flags &= -2);
    }
  }
}
function Or(e, t, n = 0) {
  if (Je.length) {
    let s = Je, i = 0;
    if (t) {
      s = [];
      for (let r = 0; r < Je.length; r++) {
        const a = Je[r];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? Je[i++] = a : s.push(a);
      }
    }
    const o = [...new Set(s)].sort((r, a) => wn(r) - wn(a));
    if (Je.length = i, gt) {
      for (let r = 0; r < o.length; r++)
        gt.push(o[r]);
      return;
    }
    for (gt = o, Vt = 0; Vt < gt.length; Vt++) {
      const r = gt[Vt];
      r.flags & 4 && (r.flags &= -2), r.flags & 8 || r(), r.flags &= -2;
    }
    gt = null, Vt = 0;
  }
}
let Ts = !1;
function Ll(e, t) {
  if (Ts) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(Je);
  e(), Ts = !0;
  try {
    Rr(void 0, t), Or(void 0, n, t);
  } finally {
    Ts = !1;
  }
}
const wn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function jr(e) {
  try {
    for (He = 0; He < Se.length; He++) {
      const t = Se[He];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Cn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; He < Se.length; He++) {
      const t = Se[He];
      t && (t.flags &= -2);
    }
    He = -1, Se.length = 0, Or(), Jn = null, (Se.length || Je.length) && jr();
  }
}
let Te = null, Pr = null;
function Xn(e) {
  const t = Te;
  return Te = e, Pr = e && e.type.__scopeId || null, t;
}
function Hl(e, t = Te, n) {
  if (!t || e._n)
    return e;
  const s = (...i) => {
    s._d && es(-1);
    const o = Xn(t), r = Ot.length;
    let a;
    try {
      a = e(...i);
    } finally {
      for (let l = Ot.length; l > r; l--) la();
      Xn(o), s._d && es(1);
    }
    return a;
  };
  return s._n = !0, s._c = !0, s._d = !0, s;
}
function Vl(e, t) {
  if (Te === null)
    return e;
  const n = vs(Te), s = e.dirs || (e.dirs = []);
  for (let i = 0; i < t.length; i++) {
    const o = t[i];
    let r = o[0];
    const a = o[1], l = o[2], f = o[3] === void 0 ? te : o[3];
    r && (q(r) && (r = {
      mounted: r,
      updated: r
    }), r.deep && Ge(a), s.push({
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
function Et(e, t, n, s) {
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
    f && (nt(), qe(f, n, 8, [
      e.el,
      l,
      i,
      t
    ]), st());
  }
}
function Ul(e, t) {
  if (we) {
    let n = we.provides;
    const s = we.parent && we.parent.provides;
    s === n && (n = we.provides = Object.create(s)), n[e] = t;
  }
}
function qn(e, t, n = !1) {
  const s = Hc();
  if (s || Bt) {
    let i = Bt ? Bt._context.provides : s ? s.parent == null || s.ce ? s.vnode.appContext && s.vnode.appContext.provides : s.parent.provides : void 0;
    if (i && e in i)
      return i[e];
    if (arguments.length > 1)
      return n && q(t) ? t.call(s && s.proxy) : t;
  }
}
const ql = /* @__PURE__ */ Symbol.for("v-scx"), Bl = () => qn(ql);
function De(e, t, n) {
  return Dr(e, t, n);
}
function Dr(e, t, n = te) {
  const { immediate: s, deep: i, flush: o, once: r } = n, a = ge({}, n), l = t && s || !t && o !== "post";
  let f;
  if (En) {
    if (o === "sync") {
      const k = Bl();
      f = k.__watcherHandles || (k.__watcherHandles = []);
    } else if (!l) {
      const k = () => {
      };
      return k.stop = et, k.resume = et, k.pause = et, k;
    }
  }
  let d = we, u;
  if (d && gr() !== d.scope)
    if (d.scope.active) {
      const k = d.scope.run(() => new hr());
      k.run(
        () => fl(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              d = null, u && (u.i = null);
            })
          )
        )
      ), a.onStop = () => k.stop();
    } else
      d = null;
  a.call = (k, $, M) => qe(k, d, $, M);
  let h = !1;
  o === "post" ? a.scheduler = (k) => {
    k.i = d, $e(k, d && d.suspense);
  } : o !== "sync" && (h = !0, a.scheduler = (k, $) => {
    $ ? k() : Ci(k);
  }), a.augmentJob = (k) => {
    u = k, t && (k.flags |= 4), h && (k.flags |= 2, d && (k.id = d.uid, k.i = d));
  };
  const m = jl(e, t, a);
  return En && (f ? f.push(m) : l && m()), m;
}
function Yl(e, t, n) {
  const s = this.proxy, i = fe(e) ? e.includes(".") ? Fr(s, e) : () => s[e] : e.bind(s, s);
  let o;
  q(t) ? o = t : (o = t.handler, n = t);
  const r = Nn(this), a = Dr(i, o.bind(s), n);
  return r(), a;
}
function Fr(e, t) {
  const n = t.split(".");
  return () => {
    let s = e;
    for (let i = 0; i < n.length && s; i++)
      s = s[n[i]];
    return s;
  };
}
const Kl = /* @__PURE__ */ Symbol("_vte"), ms = (e) => e.__isTeleport, Cs = /* @__PURE__ */ Symbol("_leaveCb");
function Wl(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== Be) {
        t = n;
        break;
      }
  }
  return t;
}
function Lr(e) {
  if (!Ni(e))
    return ms(e.type) && e.children ? Wl(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && q(n.default))
      return n.default();
  }
}
function fn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    fn(
      ms(n.type) && Lr(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const s = n.isHydrating ? n.pendingBranch : n.activeBranch;
      s && fn(s, t.clone(s));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === se && H(e.children)) {
    const n = Gr(e.children, !1);
    n && fn(n, t);
  }
}
function Ks(e) {
  if (e.component)
    return Ks(e.component.subTree);
  if (e.type === se) {
    const t = H(e.children) && Gr(e.children, !1);
    return t ? Ks(t) : void 0;
  }
  if (e.type !== Be)
    return e;
}
// @__NO_SIDE_EFFECTS__
function le(e, t) {
  return q(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ge({ name: e.name }, t, { setup: e })
  ) : e;
}
function Hr(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function ro(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const Qn = /* @__PURE__ */ new WeakMap();
function pn(e, t, n, s, i = !1) {
  if (H(e)) {
    e.forEach(
      ($, M) => pn(
        $,
        t && (H(t) ? t[M] : t),
        n,
        s,
        i
      )
    );
    return;
  }
  if (dn(s) && !i) {
    s.shapeFlag & 512 && s.type.__asyncResolved && s.component.subTree.component && pn(e, t, n, s.component.subTree);
    return;
  }
  const o = s.shapeFlag & 4 ? vs(s.component) : s.el, r = i ? null : o, { i: a, r: l } = e, f = t && t.r, d = a.refs === te ? a.refs = {} : a.refs, u = a.setupState, h = /* @__PURE__ */ Y(u), m = u === te ? rr : ($) => ro(d, $) ? !1 : W(h, $), k = ($, M) => !(M && ro(d, M));
  if (f != null && f !== l) {
    if (ao(t), fe(f))
      d[f] = null, m(f) && (u[f] = null);
    else if (/* @__PURE__ */ ve(f)) {
      const $ = t;
      k(f, $.k) && (f.value = null), $.k && (d[$.k] = null);
    }
  }
  if (q(l))
    Cn(l, a, 12, [r, d]);
  else {
    const $ = fe(l), M = /* @__PURE__ */ ve(l);
    if ($ || M) {
      const R = () => {
        if (e.f) {
          const O = $ ? m(l) ? u[l] : d[l] : k() || !e.k ? l.value : d[e.k];
          if (i)
            H(O) && vi(O, o);
          else if (H(O))
            O.includes(o) || O.push(o);
          else if ($)
            d[l] = [o], m(l) && (u[l] = d[l]);
          else {
            const F = [o];
            k(l, e.k) && (l.value = F), e.k && (d[e.k] = F);
          }
        } else $ ? (d[l] = r, m(l) && (u[l] = r)) : M && (k(l, e.k) && (l.value = r), e.k && (d[e.k] = r));
      };
      if (r) {
        const O = () => {
          R(), Qn.delete(e);
        };
        O.id = -1, Qn.set(e, O), $e(O, n);
      } else
        ao(e), R();
    }
  }
}
function ao(e) {
  const t = Qn.get(e);
  t && (t.flags |= 8, Qn.delete(e));
}
ds().requestIdleCallback;
ds().cancelIdleCallback;
const dn = (e) => !!e.type.__asyncLoader, Ni = (e) => e.type.__isKeepAlive;
function Gl(e, t) {
  Ur(e, "a", t);
}
function Vr(e, t) {
  Ur(e, "da", t);
}
function Ur(e, t, n = we) {
  const s = e.__wdc || (e.__wdc = () => {
    let i = n;
    for (; i; ) {
      if (i.isDeactivated)
        return;
      i = i.parent;
    }
    return e();
  });
  if (_n(t, s, n), n) {
    let i = n.parent;
    for (; i && i.parent; )
      Ni(i.parent.vnode) && Jl(s, t, n, i), i = i.parent;
  }
}
function Jl(e, t, n, s) {
  const i = _n(
    t,
    e,
    s,
    !0
    /* prepend */
  ), o = _n(
    "um",
    () => vi(s[t], i),
    n
  );
  o.flags = 16;
}
function _n(e, t, n = we, s = !1) {
  if (n) {
    const i = n[e] || (n[e] = []), o = t.__weh || (t.__weh = (...r) => {
      nt();
      const a = Nn(n), l = qe(t, n, e, r);
      return a(), st(), l;
    });
    return s ? i.unshift(o) : i.push(o), o;
  }
}
const ut = (e) => (t, n = we) => {
  (!En || e === "sp") && _n(e, (...s) => t(...s), n);
}, Xl = ut("bm"), xs = ut("m"), Ql = ut(
  "bu"
), Zl = ut("u"), zi = ut(
  "bum"
), ec = ut("um"), tc = ut(
  "sp"
), nc = ut("rtg"), sc = ut("rtc");
function ic(e, t = we) {
  _n("ec", e, t);
}
const oc = "components", qr = /* @__PURE__ */ Symbol.for("v-ndc");
function rc(e) {
  return fe(e) ? ac(oc, e, !1) || e : e || qr;
}
function ac(e, t, n = !0, s = !1) {
  const i = Te || we;
  if (i) {
    const o = i.type;
    {
      const a = Yc(
        o,
        !1
      );
      if (a && (a === t || a === Ee(t) || a === ps(Ee(t))))
        return o;
    }
    const r = (
      // local registration
      // check instance[type] first which is resolved for options API
      lo(i[e] || o[e], t) || // global registration
      lo(i.appContext[e], t)
    );
    return !r && s ? o : r;
  }
}
function lo(e, t) {
  return e && (e[t] || e[Ee(t)] || e[ps(Ee(t))]);
}
function Ie(e, t, n, s) {
  let i;
  const o = n, r = H(e);
  if (r || fe(e)) {
    const a = r && /* @__PURE__ */ pt(e);
    let l = !1, f = !1;
    a && (l = !/* @__PURE__ */ Ne(e), f = /* @__PURE__ */ Ue(e), e = hs(e)), i = new Array(e.length);
    for (let d = 0, u = e.length; d < u; d++)
      i[d] = t(
        l ? f ? wt(ze(e[d])) : ze(e[d]) : e[d],
        d,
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
  else if (X(e))
    if (e[Symbol.iterator])
      i = Array.from(
        e,
        (a, l) => t(a, l, void 0, o)
      );
    else {
      const a = Object.keys(e);
      i = new Array(a.length);
      for (let l = 0, f = a.length; l < f; l++) {
        const d = a[l];
        i[l] = t(e[d], d, l, o);
      }
    }
  else
    i = [];
  return i;
}
const Ws = (e) => e ? da(e) ? vs(e) : Ws(e.parent) : null, un = (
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
    $parent: (e) => Ws(e.parent),
    $root: (e) => Ws(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Yr(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Ci(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = Un.bind(e.proxy)),
    $watch: (e) => Yl.bind(e)
  })
), Ns = (e, t) => e !== te && !e.__isScriptSetup && W(e, t), lc = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: s, data: i, props: o, accessCache: r, type: a, appContext: l } = e;
    if (t[0] !== "$") {
      const h = r[t];
      if (h !== void 0)
        switch (h) {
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
        if (Ns(s, t))
          return r[t] = 1, s[t];
        if (i !== te && W(i, t))
          return r[t] = 2, i[t];
        if (W(o, t))
          return r[t] = 3, o[t];
        if (n !== te && W(n, t))
          return r[t] = 4, n[t];
        Gs && (r[t] = 0);
      }
    }
    const f = un[t];
    let d, u;
    if (f)
      return t === "$attrs" && be(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (d = a.__cssModules) && (d = d[t])
    )
      return d;
    if (n !== te && W(n, t))
      return r[t] = 4, n[t];
    if (
      // global properties
      u = l.config.globalProperties, W(u, t)
    )
      return u[t];
  },
  set({ _: e }, t, n) {
    const { data: s, setupState: i, ctx: o } = e;
    return Ns(i, t) ? (i[t] = n, !0) : s !== te && W(s, t) ? (s[t] = n, !0) : W(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: s, appContext: i, props: o, type: r }
  }, a) {
    let l;
    return !!(n[a] || e !== te && a[0] !== "$" && W(e, a) || Ns(t, a) || W(o, a) || W(s, a) || W(un, a) || W(i.config.globalProperties, a) || (l = r.__cssModules) && l[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : W(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function co(e) {
  return H(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let Gs = !0;
function cc(e) {
  const t = Yr(e), n = e.proxy, s = e.ctx;
  Gs = !1, t.beforeCreate && fo(t.beforeCreate, e, "bc");
  const {
    // state
    data: i,
    computed: o,
    methods: r,
    watch: a,
    provide: l,
    inject: f,
    // lifecycle
    created: d,
    beforeMount: u,
    mounted: h,
    beforeUpdate: m,
    updated: k,
    activated: $,
    deactivated: M,
    beforeDestroy: R,
    beforeUnmount: O,
    destroyed: F,
    unmounted: V,
    render: J,
    renderTracked: z,
    renderTriggered: L,
    errorCaptured: P,
    serverPrefetch: me,
    // public API
    expose: pe,
    inheritAttrs: G,
    // assets
    components: Re,
    directives: zn,
    filters: ks
  } = t;
  if (f && fc(f, s, null), r)
    for (const ce in r) {
      const ie = r[ce];
      q(ie) && (s[ce] = ie.bind(n));
    }
  if (i) {
    const ce = i.call(n, n);
    X(ce) && (e.data = /* @__PURE__ */ Tn(ce));
  }
  if (Gs = !0, o)
    for (const ce in o) {
      const ie = o[ce], $t = q(ie) ? ie.bind(n, n) : q(ie.get) ? ie.get.bind(n, n) : et, In = !q(ie) && q(ie.set) ? ie.set.bind(n) : et, St = B({
        get: $t,
        set: In
      });
      Object.defineProperty(s, ce, {
        enumerable: !0,
        configurable: !0,
        get: () => St.value,
        set: (Fe) => St.value = Fe
      });
    }
  if (a)
    for (const ce in a)
      Br(a[ce], s, n, ce);
  if (l) {
    const ce = q(l) ? l.call(n) : l;
    Reflect.ownKeys(ce).forEach((ie) => {
      Ul(ie, ce[ie]);
    });
  }
  d && fo(d, e, "c");
  function _e(ce, ie) {
    H(ie) ? ie.forEach(($t) => ce($t.bind(n))) : ie && ce(ie.bind(n));
  }
  if (_e(Xl, u), _e(xs, h), _e(Ql, m), _e(Zl, k), _e(Gl, $), _e(Vr, M), _e(ic, P), _e(sc, z), _e(nc, L), _e(zi, O), _e(ec, V), _e(tc, me), H(pe))
    if (pe.length) {
      const ce = e.exposed || (e.exposed = {});
      pe.forEach((ie) => {
        Object.defineProperty(ce, ie, {
          get: () => n[ie],
          set: ($t) => n[ie] = $t,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  J && e.render === et && (e.render = J), G != null && (e.inheritAttrs = G), Re && (e.components = Re), zn && (e.directives = zn), me && Hr(e);
}
function fc(e, t, n = et) {
  H(e) && (e = Js(e));
  for (const s in e) {
    const i = e[s];
    let o;
    X(i) ? "default" in i ? o = qn(
      i.from || s,
      i.default,
      !0
    ) : o = qn(i.from || s) : o = qn(i), /* @__PURE__ */ ve(o) ? Object.defineProperty(t, s, {
      enumerable: !0,
      configurable: !0,
      get: () => o.value,
      set: (r) => o.value = r
    }) : t[s] = o;
  }
}
function fo(e, t, n) {
  qe(
    H(e) ? e.map((s) => s.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Br(e, t, n, s) {
  let i = s.includes(".") ? Fr(n, s) : () => n[s];
  if (fe(e)) {
    const o = t[e];
    q(o) && De(i, o);
  } else if (q(e))
    De(i, e.bind(n));
  else if (X(e))
    if (H(e))
      e.forEach((o) => Br(o, t, n, s));
    else {
      const o = q(e.handler) ? e.handler.bind(n) : t[e.handler];
      q(o) && De(i, o, e);
    }
}
function Yr(e) {
  const t = e.type, { mixins: n, extends: s } = t, {
    mixins: i,
    optionsCache: o,
    config: { optionMergeStrategies: r }
  } = e.appContext, a = o.get(t);
  let l;
  return a ? l = a : !i.length && !n && !s ? l = t : (l = {}, i.length && i.forEach(
    (f) => Zn(l, f, r, !0)
  ), Zn(l, t, r)), X(t) && o.set(t, l), l;
}
function Zn(e, t, n, s = !1) {
  const { mixins: i, extends: o } = t;
  o && Zn(e, o, n, !0), i && i.forEach(
    (r) => Zn(e, r, n, !0)
  );
  for (const r in t)
    if (!(s && r === "expose")) {
      const a = pc[r] || n && n[r];
      e[r] = a ? a(e[r], t[r]) : t[r];
    }
  return e;
}
const pc = {
  data: po,
  props: uo,
  emits: uo,
  // objects
  methods: on,
  computed: on,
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
  components: on,
  directives: on,
  // watch
  watch: uc,
  // provide / inject
  provide: po,
  inject: dc
};
function po(e, t) {
  return t ? e ? function() {
    return ge(
      q(e) ? e.call(this, this) : e,
      q(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function dc(e, t) {
  return on(Js(e), Js(t));
}
function Js(e) {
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
function on(e, t) {
  return e ? ge(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function uo(e, t) {
  return e ? H(e) && H(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : ge(
    /* @__PURE__ */ Object.create(null),
    co(e),
    co(t ?? {})
  ) : t;
}
function uc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = ge(/* @__PURE__ */ Object.create(null), e);
  for (const s in t)
    n[s] = ke(e[s], t[s]);
  return n;
}
function Kr() {
  return {
    app: null,
    config: {
      isNativeTag: rr,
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
let hc = 0;
function gc(e, t) {
  return function(s, i = null) {
    q(s) || (s = ge({}, s)), i != null && !X(i) && (i = null);
    const o = Kr(), r = /* @__PURE__ */ new WeakSet(), a = [];
    let l = !1;
    const f = o.app = {
      _uid: hc++,
      _component: s,
      _props: i,
      _container: null,
      _context: o,
      _instance: null,
      version: Gc,
      get config() {
        return o.config;
      },
      set config(d) {
      },
      use(d, ...u) {
        return r.has(d) || (d && q(d.install) ? (r.add(d), d.install(f, ...u)) : q(d) && (r.add(d), d(f, ...u))), f;
      },
      mixin(d) {
        return o.mixins.includes(d) || o.mixins.push(d), f;
      },
      component(d, u) {
        return u ? (o.components[d] = u, f) : o.components[d];
      },
      directive(d, u) {
        return u ? (o.directives[d] = u, f) : o.directives[d];
      },
      mount(d, u, h) {
        if (!l) {
          const m = f._ceVNode || he(s, i);
          return m.appContext = o, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(m, d, h), l = !0, f._container = d, d.__vue_app__ = f, vs(m.component);
        }
      },
      onUnmount(d) {
        a.push(d);
      },
      unmount() {
        l && (qe(
          a,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(d, u) {
        return o.provides[d] = u, f;
      },
      runWithContext(d) {
        const u = Bt;
        Bt = f;
        try {
          return d();
        } finally {
          Bt = u;
        }
      }
    };
    return f;
  };
}
let Bt = null;
const mc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Ee(t)}Modifiers`] || e[`${Dt(t)}Modifiers`];
function xc(e, t, ...n) {
  if (e.isUnmounted) return;
  const s = e.vnode.props || te;
  let i = n;
  const o = t.startsWith("update:"), r = o && mc(s, t.slice(7));
  r && (r.trim && (i = n.map((d) => fe(d) ? d.trim() : d)), r.number && (i = i.map(_i)));
  let a, l = s[a = $s(t)] || // also try camelCase event handler (#2249)
  s[a = $s(Ee(t))];
  !l && o && (l = s[a = $s(Dt(t))]), l && qe(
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
    e.emitted[a] = !0, qe(
      f,
      e,
      6,
      i
    );
  }
}
const yc = /* @__PURE__ */ new WeakMap();
function Wr(e, t, n = !1) {
  const s = n ? yc : t.emitsCache, i = s.get(e);
  if (i !== void 0)
    return i;
  const o = e.emits;
  let r = {}, a = !1;
  if (!q(e)) {
    const l = (f) => {
      const d = Wr(f, t, !0);
      d && (a = !0, ge(r, d));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !o && !a ? (X(e) && s.set(e, null), null) : (H(o) ? o.forEach((l) => r[l] = null) : ge(r, o), X(e) && s.set(e, r), r);
}
function ys(e, t) {
  return !e || !ls(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), W(e, t[0].toLowerCase() + t.slice(1)) || W(e, Dt(t)) || W(e, t));
}
function ho(e) {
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
    renderCache: d,
    props: u,
    data: h,
    setupState: m,
    ctx: k,
    inheritAttrs: $
  } = e, M = Xn(e);
  let R, O;
  try {
    if (n.shapeFlag & 4) {
      const V = i || s, J = V;
      R = Xe(
        f.call(
          J,
          V,
          d,
          u,
          m,
          h,
          k
        )
      ), O = a;
    } else {
      const V = t;
      R = Xe(
        V.length > 1 ? V(
          u,
          { attrs: a, slots: r, emit: l }
        ) : V(
          u,
          null
        )
      ), O = t.props ? a : bc(a);
    }
  } catch (V) {
    Ot.length = 0, gs(V, e, 1), R = he(Be);
  }
  let F = R;
  if (O && $ !== !1) {
    const V = Object.keys(O), { shapeFlag: J } = F;
    V.length && J & 7 && (o && V.some(cs) && (O = vc(
      O,
      o
    )), F = Gt(F, O, !1, !0));
  }
  if (n.dirs && (F = Gt(F, null, !1, !0), F.dirs = F.dirs ? F.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const V = ms(F.type) && Lr(F) || F;
    fn(V, n.transition);
  }
  return R = F, Xn(M), R;
}
function Gr(e, t = !0) {
  let n;
  for (let s = 0; s < e.length; s++) {
    const i = e[s];
    if ($n(i)) {
      if (i.type !== Be || i.children === "v-if") {
        if (n)
          return;
        n = i;
      }
    } else
      return;
  }
  return n;
}
const bc = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || ls(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, vc = (e, t) => {
  const n = {};
  for (const s in e)
    (!cs(s) || !(s.slice(9) in t)) && (n[s] = e[s]);
  return n;
};
function wc(e, t, n) {
  const { props: s, children: i, component: o } = e, { props: r, children: a, patchFlag: l } = t, f = o.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return s ? go(s, r, f) : !!r;
    if (l & 8) {
      const d = t.dynamicProps;
      for (let u = 0; u < d.length; u++) {
        const h = d[u];
        if (Jr(r, s, h) && !ys(f, h))
          return !0;
      }
    }
  } else
    return (i || a) && (!a || !a.$stable) ? !0 : s === r ? !1 : s ? r ? go(s, r, f) : !0 : !!r;
  return !1;
}
function go(e, t, n) {
  const s = Object.keys(t);
  if (s.length !== Object.keys(e).length)
    return !0;
  for (let i = 0; i < s.length; i++) {
    const o = s[i];
    if (!W(e, o) || Jr(t, e, o) && !ys(n, o))
      return !0;
  }
  return !1;
}
function Jr(e, t, n) {
  const s = e[n], i = t[n];
  return n === "style" && X(s) && X(i) ? !us(s, i) : s !== i;
}
function _c({ vnode: e, parent: t, suspense: n }, s) {
  for (; t; ) {
    const i = t.subTree;
    if (i.suspense && i.suspense.activeBranch === e && (i.suspense.vnode.el = i.el = s, e = i), i === e)
      (e = t.vnode).el = s, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = s);
}
const Xr = {}, Qr = () => Object.create(Xr), Zr = (e) => Object.getPrototypeOf(e) === Xr;
function kc(e, t, n, s = !1) {
  const i = {}, o = Qr();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), ea(e, t, i, o);
  for (const r in e.propsOptions[0])
    r in i || (i[r] = void 0);
  n ? e.props = s ? i : /* @__PURE__ */ Ml(i) : e.type.props ? e.props = i : e.props = o, e.attrs = o;
}
function $c(e, t, n, s) {
  const {
    props: i,
    attrs: o,
    vnode: { patchFlag: r }
  } = e, a = /* @__PURE__ */ Y(i), [l] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (s || r > 0) && !(r & 16)
  ) {
    if (r & 8) {
      const d = e.vnode.dynamicProps;
      for (let u = 0; u < d.length; u++) {
        let h = d[u];
        if (ys(e.emitsOptions, h))
          continue;
        const m = t[h];
        if (l)
          if (W(o, h))
            m !== o[h] && (o[h] = m, f = !0);
          else {
            const k = Ee(h);
            i[k] = Xs(
              l,
              a,
              k,
              m,
              e,
              !1
            );
          }
        else
          m !== o[h] && (o[h] = m, f = !0);
      }
    }
  } else {
    ea(e, t, i, o) && (f = !0);
    let d;
    for (const u in a)
      (!t || // for camelCase
      !W(t, u) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((d = Dt(u)) === u || !W(t, d))) && (l ? n && // for camelCase
      (n[u] !== void 0 || // for kebab-case
      n[d] !== void 0) && (i[u] = Xs(
        l,
        a,
        u,
        void 0,
        e,
        !0
      )) : delete i[u]);
    if (o !== a)
      for (const u in o)
        (!t || !W(t, u)) && (delete o[u], f = !0);
  }
  f && lt(e.attrs, "set", "");
}
function ea(e, t, n, s) {
  const [i, o] = e.propsOptions;
  let r = !1, a;
  if (t)
    for (let l in t) {
      if (an(l))
        continue;
      const f = t[l];
      let d;
      i && W(i, d = Ee(l)) ? !o || !o.includes(d) ? n[d] = f : (a || (a = {}))[d] = f : ys(e.emitsOptions, l) || (!(l in s) || f !== s[l]) && (s[l] = f, r = !0);
    }
  if (o) {
    const l = /* @__PURE__ */ Y(n), f = a || te;
    for (let d = 0; d < o.length; d++) {
      const u = o[d];
      n[u] = Xs(
        i,
        l,
        u,
        f[u],
        e,
        !W(f, u)
      );
    }
  }
  return r;
}
function Xs(e, t, n, s, i, o) {
  const r = e[n];
  if (r != null) {
    const a = W(r, "default");
    if (a && s === void 0) {
      const l = r.default;
      if (r.type !== Function && !r.skipFactory && q(l)) {
        const { propsDefaults: f } = i;
        if (n in f)
          s = f[n];
        else {
          const d = Nn(i);
          s = f[n] = l.call(
            null,
            t
          ), d();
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
    ] && (s === "" || s === Dt(n)) && (s = !0));
  }
  return s;
}
const Sc = /* @__PURE__ */ new WeakMap();
function ta(e, t, n = !1) {
  const s = n ? Sc : t.propsCache, i = s.get(e);
  if (i)
    return i;
  const o = e.props, r = {}, a = [];
  let l = !1;
  if (!q(e)) {
    const d = (u) => {
      l = !0;
      const [h, m] = ta(u, t, !0);
      ge(r, h), m && a.push(...m);
    };
    !n && t.mixins.length && t.mixins.forEach(d), e.extends && d(e.extends), e.mixins && e.mixins.forEach(d);
  }
  if (!o && !l)
    return X(e) && s.set(e, Nt), Nt;
  if (H(o))
    for (let d = 0; d < o.length; d++) {
      const u = Ee(o[d]);
      mo(u) && (r[u] = te);
    }
  else if (o)
    for (const d in o) {
      const u = Ee(d);
      if (mo(u)) {
        const h = o[d], m = r[u] = H(h) || q(h) ? { type: h } : ge({}, h), k = m.type;
        let $ = !1, M = !0;
        if (H(k))
          for (let R = 0; R < k.length; ++R) {
            const O = k[R], F = q(O) && O.name;
            if (F === "Boolean") {
              $ = !0;
              break;
            } else F === "String" && (M = !1);
          }
        else
          $ = q(k) && k.name === "Boolean";
        m[
          0
          /* shouldCast */
        ] = $, m[
          1
          /* shouldCastTrue */
        ] = M, ($ || W(m, "default")) && a.push(u);
      }
    }
  const f = [r, a];
  return X(e) && s.set(e, f), f;
}
function mo(e) {
  return e[0] !== "$" && !an(e);
}
const Ii = (e) => e === "_" || e === "_ctx" || e === "$stable", Ri = (e) => H(e) ? e.map(Xe) : [Xe(e)], Ec = (e, t, n) => {
  if (t._n)
    return t;
  const s = Hl((...i) => Ri(t(...i)), n);
  return s._c = !1, s;
}, na = (e, t, n) => {
  const s = e._ctx;
  for (const i in e) {
    if (Ii(i)) continue;
    const o = e[i];
    if (q(o))
      t[i] = Ec(i, o, s);
    else if (o != null) {
      const r = Ri(o);
      t[i] = () => r;
    }
  }
}, sa = (e, t) => {
  const n = Ri(t);
  e.slots.default = () => n;
}, ia = (e, t, n) => {
  for (const s in t)
    (n || !Ii(s)) && (e[s] = t[s]);
}, Ac = (e, t, n) => {
  const s = e.slots = Qr();
  if (e.vnode.shapeFlag & 32) {
    const i = t._;
    i ? (ia(s, t, n), n && fr(s, "_", i, !0)) : na(t, s);
  } else t && sa(e, t);
}, Mc = (e, t, n) => {
  const { vnode: s, slots: i } = e;
  let o = !0, r = te;
  if (s.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? o = !1 : ia(i, t, n) : (o = !t.$stable, na(t, i)), r = t;
  } else t && (sa(e, t), r = { default: 1 });
  if (o)
    for (const a in i)
      !Ii(a) && r[a] == null && delete i[a];
}, $e = Rc;
function Tc(e) {
  return Cc(e);
}
function Cc(e, t) {
  const n = ds();
  n.__VUE__ = !0;
  const {
    insert: s,
    remove: i,
    patchProp: o,
    createElement: r,
    createText: a,
    createComment: l,
    setText: f,
    setElementText: d,
    parentNode: u,
    nextSibling: h,
    setScopeId: m = et,
    insertStaticContent: k
  } = e, $ = (c, g, x, S = null, y = null, w = null, N = void 0, C = null, T = !!g.dynamicChildren) => {
    if (c === g)
      return;
    c && !sn(c, g) && (S = Rn(c), Fe(c, y, w, !0), c = null), g.patchFlag === -2 && (T = !1, g.dynamicChildren = null), g.dynamicChildren && c && c.dynamicChildren && c.dynamicChildren.hasOnce && (g.dynamicChildren === Nt && (g.dynamicChildren = []), g.dynamicChildren.hasOnce = !0);
    const { type: v, ref: j, shapeFlag: I } = g;
    switch (v) {
      case bs:
        M(c, g, x, S);
        break;
      case Be:
        R(c, g, x, S);
        break;
      case gn:
        c == null && O(g, x, S, N);
        break;
      case se:
        Re(
          c,
          g,
          x,
          S,
          y,
          w,
          N,
          C,
          T
        );
        break;
      default:
        I & 1 ? J(
          c,
          g,
          x,
          S,
          y,
          w,
          N,
          C,
          T
        ) : I & 6 ? zn(
          c,
          g,
          x,
          S,
          y,
          w,
          N,
          C,
          T
        ) : (I & 64 || I & 128) && v.process(
          c,
          g,
          x,
          S,
          y,
          w,
          N,
          C,
          T,
          tn
        );
    }
    j != null && y ? pn(j, c && c.ref, w, g || c, !g) : j == null && c && c.ref != null && pn(c.ref, null, w, c, !0);
  }, M = (c, g, x, S) => {
    if (c == null)
      s(
        g.el = a(g.children),
        x,
        S
      );
    else {
      const y = g.el = c.el;
      g.children !== c.children && f(y, g.children);
    }
  }, R = (c, g, x, S) => {
    c == null ? s(
      g.el = l(g.children || ""),
      x,
      S
    ) : g.el = c.el;
  }, O = (c, g, x, S) => {
    [c.el, c.anchor] = k(
      c.children,
      g,
      x,
      S,
      c.el,
      c.anchor
    );
  }, F = ({ el: c, anchor: g }, x, S) => {
    let y;
    for (; c && c !== g; )
      y = h(c), s(c, x, S), c = y;
    s(g, x, S);
  }, V = ({ el: c, anchor: g }) => {
    let x;
    for (; c && c !== g; )
      x = h(c), i(c), c = x;
    i(g);
  }, J = (c, g, x, S, y, w, N, C, T) => {
    if (g.type === "svg" ? N = "svg" : g.type === "math" && (N = "mathml"), c == null)
      z(
        g,
        x,
        S,
        y,
        w,
        N,
        C,
        T
      );
    else {
      const v = c.el && c.el._isVueCE ? c.el : null;
      try {
        v && v._beginPatch(), me(
          c,
          g,
          y,
          w,
          N,
          C,
          T
        );
      } finally {
        v && v._endPatch();
      }
    }
  }, z = (c, g, x, S, y, w, N, C) => {
    let T, v;
    const { props: j, shapeFlag: I, transition: D, dirs: U } = c;
    if (T = c.el = r(
      c.type,
      w,
      j && j.is,
      j
    ), I & 8 ? d(T, c.children) : I & 16 && P(
      c.children,
      T,
      null,
      S,
      y,
      zs(c, w),
      N,
      C
    ), U && Et(c, null, S, "created"), L(T, c, c.scopeId, N, S), j) {
      for (const Z in j)
        Z !== "value" && !an(Z) && o(T, Z, null, j[Z], w, S);
      "value" in j && o(T, "value", null, j.value, w), (v = j.onVnodeBeforeMount) && We(v, S, c);
    }
    U && Et(c, null, S, "beforeMount");
    const K = Nc(y, D);
    K ? D.beforeEnter(T) : D && !D.persisted && (T[Ic] = !0), s(T, g, x), ((v = j && j.onVnodeMounted) || K || U) && $e(() => {
      try {
        v && We(v, S, c), K && D.enter(T), U && Et(c, null, S, "mounted");
      } finally {
      }
    }, y);
  }, L = (c, g, x, S, y) => {
    if (x && m(c, x), S)
      for (let w = 0; w < S.length; w++)
        m(c, S[w]);
    if (y) {
      let w = y.subTree;
      if (g === w || aa(w.type) && (w.ssContent === g || w.ssFallback === g)) {
        const N = y.vnode;
        L(
          c,
          N,
          N.scopeId,
          N.slotScopeIds,
          y.parent
        );
      }
    }
  }, P = (c, g, x, S, y, w, N, C, T = 0) => {
    for (let v = T; v < c.length; v++) {
      const j = c[v] = C ? Qe(c[v]) : Xe(c[v]);
      $(
        null,
        j,
        g,
        x,
        S,
        y,
        w,
        N,
        C
      );
    }
  }, me = (c, g, x, S, y, w, N) => {
    const C = g.el = c.el;
    let { patchFlag: T, dynamicChildren: v, dirs: j } = g;
    T |= c.patchFlag & 16;
    const I = c.props || te, D = g.props || te;
    let U;
    if (x && At(x, !1), (U = D.onVnodeBeforeUpdate) && We(U, x, g, c), j && Et(g, c, x, "beforeUpdate"), x && At(x, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    v && (!c.dynamicChildren || c.dynamicChildren.length !== v.length) && (T = 0, N = !1, v = null), (I.innerHTML && D.innerHTML == null || I.textContent && D.textContent == null) && d(C, ""), v ? pe(
      c.dynamicChildren,
      v,
      C,
      x,
      S,
      zs(g, y),
      w
    ) : N || ie(
      c,
      g,
      C,
      null,
      x,
      S,
      zs(g, y),
      w,
      !1
    ), T > 0) {
      if (T & 16)
        G(C, I, D, x, y);
      else if (T & 2 && I.class !== D.class && o(C, "class", null, D.class, y), T & 4 && o(C, "style", I.style, D.style, y), T & 8) {
        const K = g.dynamicProps;
        for (let Z = 0; Z < K.length; Z++) {
          const Q = K[Z], de = I[Q], xe = D[Q];
          (xe !== de || Q === "value") && o(C, Q, de, xe, y, x);
        }
      }
      T & 1 && c.children !== g.children && d(C, g.children);
    } else !N && v == null && G(C, I, D, x, y);
    ((U = D.onVnodeUpdated) || j) && $e(() => {
      U && We(U, x, g, c), j && Et(g, c, x, "updated");
    }, S);
  }, pe = (c, g, x, S, y, w, N) => {
    for (let C = 0; C < g.length; C++) {
      const T = c[C], v = g[C], j = T.el || hn(T), I = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        j && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (T.type === se || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !sn(T, v) || // - In the case of a component, it could contain anything.
        T.shapeFlag & 198) ? u(j) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          x
        )
      );
      $(
        T,
        v,
        I,
        null,
        S,
        y,
        w,
        N,
        !0
      );
    }
  }, G = (c, g, x, S, y) => {
    if (g !== x) {
      if (g !== te)
        for (const w in g)
          !an(w) && !(w in x) && o(
            c,
            w,
            g[w],
            null,
            y,
            S
          );
      for (const w in x) {
        if (an(w)) continue;
        const N = x[w], C = g[w];
        N !== C && w !== "value" && o(c, w, C, N, y, S);
      }
      "value" in x && o(c, "value", g.value, x.value, y);
    }
  }, Re = (c, g, x, S, y, w, N, C, T) => {
    const v = g.el = c ? c.el : a(""), j = g.anchor = c ? c.anchor : a("");
    let { patchFlag: I, dynamicChildren: D, slotScopeIds: U } = g;
    U && (C = C ? C.concat(U) : U), c == null ? (s(v, x, S), s(j, x, S), P(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      g.children || [],
      x,
      j,
      y,
      w,
      N,
      C,
      T
    )) : I > 0 && I & 64 && D && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    c.dynamicChildren && c.dynamicChildren.length === D.length ? (pe(
      c.dynamicChildren,
      D,
      x,
      y,
      w,
      N,
      C
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (g.key != null || y && g === y.subTree) && oa(
      c,
      g,
      !0
      /* shallow */
    )) : ie(
      c,
      g,
      x,
      j,
      y,
      w,
      N,
      C,
      T
    );
  }, zn = (c, g, x, S, y, w, N, C, T) => {
    g.slotScopeIds = C, c == null ? g.shapeFlag & 512 ? y.ctx.activate(
      g,
      x,
      S,
      N,
      T
    ) : ks(
      g,
      x,
      S,
      y,
      w,
      N,
      T
    ) : Bi(c, g, T);
  }, ks = (c, g, x, S, y, w, N) => {
    const C = c.component = Lc(
      c,
      S,
      y
    );
    if (Ni(c) && (C.ctx.renderer = tn), Vc(C, !1, N), C.asyncDep) {
      if (y && y.registerDep(
        C,
        _e,
        N,
        w
      ), !c.el) {
        const T = C.subTree = he(Be);
        R(null, T, g, x), c.placeholder = T.el;
      }
    } else
      _e(
        C,
        c,
        g,
        x,
        y,
        w,
        N
      );
  }, Bi = (c, g, x) => {
    const S = g.component = c.component;
    if (wc(c, g, x))
      if (S.asyncDep && !S.asyncResolved) {
        g.el = c.el, g.placeholder = c.placeholder, ce(S, g, x);
        return;
      } else
        S.next = g, S.update();
    else
      g.el = c.el, g.placeholder = c.placeholder, S.vnode = g;
  }, _e = (c, g, x, S, y, w, N) => {
    const C = () => {
      if (c.isMounted) {
        let { next: I, bu: D, u: U, parent: K, vnode: Z } = c;
        {
          const Ye = ra(c);
          if (Ye) {
            I && (I.el = Z.el, ce(c, I, N)), Ye.asyncDep.then(() => {
              const it = () => {
                c.job.flags & 8 || (y && y.pendingBranch ? $e(it, y) : v());
              };
              it.flags = 48, $e(it, y);
            });
            return;
          }
        }
        let Q = I, de;
        At(c, !1), I ? (I.el = Z.el, ce(c, I, N)) : I = Z, D && Vn(D), (de = I.props && I.props.onVnodeBeforeUpdate) && We(de, K, I, Z), At(c, !0);
        const xe = ho(c), Le = c.subTree;
        c.subTree = xe, $(
          Le,
          xe,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          u(
            Le.el || hn(Le)
          ),
          // anchor may have changed if it's in a fragment
          Rn(Le),
          c,
          y,
          w
        ), I.el = xe.el, Q === null && _c(c, xe.el), U && $e(U, y), (de = I.props && I.props.onVnodeUpdated) && $e(
          () => We(de, K, I, Z),
          y
        );
      } else {
        let I;
        const { el: D, props: U } = g, { bm: K, m: Z, parent: Q, root: de, type: xe } = c, Le = dn(g);
        At(c, !1), K && Vn(K), !Le && (I = U && U.onVnodeBeforeMount) && We(I, Q, g), At(c, !0);
        {
          de.ce && de.ce._hasShadowRoot() && de.ce._injectChildStyle(
            xe,
            c.parent ? c.parent.type : void 0
          );
          const Ye = c.subTree = ho(c);
          $(
            null,
            Ye,
            x,
            S,
            c,
            y,
            w
          ), g.el = Ye.el;
        }
        if (Z && $e(Z, y), !Le && (I = U && U.onVnodeMounted)) {
          const Ye = g;
          $e(
            () => We(I, Q, Ye),
            y
          );
        }
        (g.shapeFlag & 256 || Q && dn(Q.vnode) && Q.vnode.shapeFlag & 256) && c.a && $e(c.a, y), c.isMounted = !0, g = x = S = null;
      }
    };
    c.scope.on();
    const T = c.effect = new mr(C);
    c.scope.off();
    const v = c.update = T.run.bind(T), j = c.job = T.runIfDirty.bind(T);
    j.i = c, j.id = c.uid, T.scheduler = () => Ci(j), At(c, !0), v();
  }, ce = (c, g, x) => {
    g.component = c;
    const S = c.vnode.props;
    c.vnode = g, c.next = null, $c(c, g.props, S, x), Mc(c, g.children, x), nt(), Rr(c), st();
  }, ie = (c, g, x, S, y, w, N, C, T = !1) => {
    const v = c && c.children, j = c ? c.shapeFlag : 0, I = g.children, { patchFlag: D, shapeFlag: U } = g;
    if (D > 0) {
      if (D & 128) {
        In(
          v,
          I,
          x,
          S,
          y,
          w,
          N,
          C,
          T
        );
        return;
      } else if (D & 256) {
        $t(
          v,
          I,
          x,
          S,
          y,
          w,
          N,
          C,
          T
        );
        return;
      }
    }
    U & 8 ? (j & 16 && en(v, y, w), I !== v && d(x, I)) : j & 16 ? U & 16 ? In(
      v,
      I,
      x,
      S,
      y,
      w,
      N,
      C,
      T
    ) : en(v, y, w, !0) : (j & 8 && d(x, ""), U & 16 && P(
      I,
      x,
      S,
      y,
      w,
      N,
      C,
      T
    ));
  }, $t = (c, g, x, S, y, w, N, C, T) => {
    c = c || Nt, g = g || Nt;
    const v = c.length, j = g.length, I = Math.min(v, j);
    let D;
    for (D = 0; D < I; D++) {
      const U = g[D] = T ? Qe(g[D]) : Xe(g[D]);
      $(
        c[D],
        U,
        x,
        null,
        y,
        w,
        N,
        C,
        T
      );
    }
    v > j ? en(
      c,
      y,
      w,
      !0,
      !1,
      I
    ) : P(
      g,
      x,
      S,
      y,
      w,
      N,
      C,
      T,
      I
    );
  }, In = (c, g, x, S, y, w, N, C, T) => {
    let v = 0;
    const j = g.length;
    let I = c.length - 1, D = j - 1;
    for (; v <= I && v <= D; ) {
      const U = c[v], K = g[v] = T ? Qe(g[v]) : Xe(g[v]);
      if (sn(U, K))
        $(
          U,
          K,
          x,
          null,
          y,
          w,
          N,
          C,
          T
        );
      else
        break;
      v++;
    }
    for (; v <= I && v <= D; ) {
      const U = c[I], K = g[D] = T ? Qe(g[D]) : Xe(g[D]);
      if (sn(U, K))
        $(
          U,
          K,
          x,
          null,
          y,
          w,
          N,
          C,
          T
        );
      else
        break;
      I--, D--;
    }
    if (v > I) {
      if (v <= D) {
        const U = D + 1, K = U < j ? g[U].el : S;
        for (; v <= D; )
          $(
            null,
            g[v] = T ? Qe(g[v]) : Xe(g[v]),
            x,
            K,
            y,
            w,
            N,
            C,
            T
          ), v++;
      }
    } else if (v > D)
      for (; v <= I; )
        Fe(c[v], y, w, !0), v++;
    else {
      const U = v, K = v, Z = /* @__PURE__ */ new Map();
      for (v = K; v <= D; v++) {
        const Me = g[v] = T ? Qe(g[v]) : Xe(g[v]);
        Me.key != null && Z.set(Me.key, v);
      }
      let Q, de = 0;
      const xe = D - K + 1;
      let Le = !1, Ye = 0;
      const it = new Array(xe);
      for (v = 0; v < xe; v++) it[v] = 0;
      for (v = U; v <= I; v++) {
        const Me = c[v];
        if (de >= xe) {
          Fe(Me, y, w, !0);
          continue;
        }
        let Ke;
        if (Me.key != null)
          Ke = Z.get(Me.key);
        else
          for (Q = K; Q <= D; Q++)
            if (it[Q - K] === 0 && sn(Me, g[Q])) {
              Ke = Q;
              break;
            }
        Ke === void 0 ? Fe(Me, y, w, !0) : (it[Ke - K] = v + 1, Ke >= Ye ? Ye = Ke : Le = !0, $(
          Me,
          g[Ke],
          x,
          null,
          y,
          w,
          N,
          C,
          T
        ), de++);
      }
      const Gi = Le ? zc(it) : Nt;
      for (Q = Gi.length - 1, v = xe - 1; v >= 0; v--) {
        const Me = K + v, Ke = g[Me], Ji = g[Me + 1], Xi = Me + 1 < j ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Ji.el || hn(Ji)
        ) : S;
        it[v] === 0 ? $(
          null,
          Ke,
          x,
          Xi,
          y,
          w,
          N,
          C,
          T
        ) : Le && (Q < 0 || v !== Gi[Q] ? St(Ke, x, Xi, 2) : Q--);
      }
    }
  }, St = (c, g, x, S, y = null) => {
    const { el: w, type: N, transition: C, children: T, shapeFlag: v } = c;
    if (v & 6) {
      St(c.component.subTree, g, x, S);
      return;
    }
    if (v & 128) {
      c.suspense.move(g, x, S);
      return;
    }
    if (v & 64) {
      N.move(c, g, x, tn);
      return;
    }
    if (N === se) {
      s(w, g, x);
      for (let I = 0; I < T.length; I++)
        St(T[I], g, x, S);
      s(c.anchor, g, x);
      return;
    }
    if (N === gn) {
      F(c, g, x);
      return;
    }
    if (S !== 2 && v & 1 && C)
      if (S === 0)
        C.persisted && !w[Cs] ? s(w, g, x) : (C.beforeEnter(w), s(w, g, x), $e(() => C.enter(w), y));
      else {
        const { leave: I, delayLeave: D, afterLeave: U } = C, K = () => {
          c.ctx.isUnmounted ? i(w) : s(w, g, x);
        }, Z = () => {
          const Q = w._isLeaving || !!w[Cs];
          w._isLeaving && w[Cs](
            !0
            /* cancelled */
          ), C.persisted && !Q ? K() : I(w, () => {
            K(), U && U();
          });
        };
        D ? D(w, K, Z) : Z();
      }
    else
      s(w, g, x);
  }, Fe = (c, g, x, S = !1, y = !1) => {
    const {
      type: w,
      props: N,
      ref: C,
      children: T,
      dynamicChildren: v,
      shapeFlag: j,
      patchFlag: I,
      dirs: D,
      cacheIndex: U,
      memo: K
    } = c;
    if ((I === -2 || v && v.hasOnce) && (y = !1), C != null && (nt(), pn(C, null, x, c, !0), st()), U != null && (!c.ctx || c.ctx === g) && (g.renderCache[U] = void 0), j & 256 && g.ctx.deactivate(c))
      return;
    const Z = j & 1 && D, Q = !dn(c);
    let de;
    if (Q && (de = N && N.onVnodeBeforeUnmount) && We(de, g, c), j & 6)
      Ja(c.component, x, S);
    else {
      if (j & 128) {
        c.suspense.unmount(x, S);
        return;
      }
      Z && Et(c, null, g, "beforeUnmount"), j & 64 ? c.type.remove(
        c,
        g,
        x,
        tn,
        S
      ) : v && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !v.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (w !== se || I > 0 && I & 64) ? en(
        v,
        g,
        x,
        !1,
        !0
      ) : (w === se && I & 384 || !y && j & 16) && en(T, g, x), S && Yi(c);
    }
    const xe = K != null && U == null;
    (Q && (de = N && N.onVnodeUnmounted) || Z || xe) && $e(() => {
      de && We(de, g, c), Z && Et(c, null, g, "unmounted"), xe && (c.el = null);
    }, x);
  }, Yi = (c) => {
    const { type: g, el: x, anchor: S, transition: y } = c, w = g === se;
    if (w && !y) {
      Ki(x, S);
      return;
    }
    if (g === gn) {
      V(c), y && !y.persisted && y.afterLeave && y.afterLeave();
      return;
    }
    const N = w ? Ks(c) : c, C = () => {
      w ? u(x) && Ki(x, S) : i(x), y && !y.persisted && y.afterLeave && y.afterLeave();
    };
    if (N && N.shapeFlag & 1 && y && !y.persisted) {
      const { leave: T, delayLeave: v } = y, j = N.el, I = () => T(j, C);
      v ? v(j, C, I) : I();
    } else
      C();
  }, Ki = (c, g) => {
    let x;
    for (; c !== g; )
      x = h(c), i(c), c = x;
    i(g);
  }, Ja = (c, g, x) => {
    const { bum: S, scope: y, job: w, subTree: N, um: C, m: T, a: v } = c;
    xo(T), xo(v), S && Vn(S), y.stop(), w ? (w.flags |= 8, Fe(N, c, g, x)) : N && (N.transition = c.vnode.transition, Fe(N, c, g, x)), C && $e(C, g);
    const j = () => {
      c.isUnmounted = !0;
    };
    j.flags = 16, $e(j, g);
  }, en = (c, g, x, S = !1, y = !1, w = 0) => {
    for (let N = w; N < c.length; N++)
      Fe(c[N], g, x, S, y);
  }, Rn = (c) => {
    if (c.shapeFlag & 6)
      return Rn(c.component.subTree);
    if (c.shapeFlag & 128)
      return c.suspense.next();
    const g = h(c.anchor || c.el), x = g && g[Kl];
    return x ? h(x) : g;
  }, Wi = (c, g, x) => {
    const S = c && g._vnode ? void 0 : c && c.component ? c.component.uid : Fc();
    Ll(() => {
      c == null ? g._vnode && Fe(g._vnode, null, null, !0) : $(
        g._vnode || null,
        c,
        g,
        null,
        null,
        null,
        x
      ), g._vnode = c;
    }, S);
  }, tn = {
    p: $,
    um: Fe,
    m: St,
    r: Yi,
    mt: ks,
    mc: P,
    pc: ie,
    pbc: pe,
    n: Rn,
    o: e
  };
  return {
    render: Wi,
    hydrate: void 0,
    createApp: gc(Wi)
  };
}
function zs({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function At({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Nc(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function oa(e, t, n = !1) {
  const s = e.children, i = t.children;
  if (H(s) && H(i))
    for (let o = 0; o < s.length; o++) {
      const r = s[o];
      let a = i[o];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[o] = Qe(i[o]), a.el = r.el), !n && a.patchFlag !== -2 && oa(r, a)), a.type === bs && (a.patchFlag === -1 && (a = i[o] = Qe(a)), a.el = r.el), a.type === gn && (a = i[o] = Qe(a), a.el = r.el, a.anchor = r.anchor), a.type === Be && !a.el && (a.el = r.el);
    }
}
function zc(e) {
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
function ra(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : ra(t);
}
function xo(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function hn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return hn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? hn(n.activeBranch) : null;
}
const aa = (e) => e.__isSuspense, Ic = /* @__PURE__ */ Symbol("_deferredEnter");
function Rc(e, t) {
  t && t.pendingBranch ? H(e) ? t.effects.push(...e) : t.effects.push(e) : Fl(e);
}
const se = /* @__PURE__ */ Symbol.for("v-fgt"), bs = /* @__PURE__ */ Symbol.for("v-txt"), Be = /* @__PURE__ */ Symbol.for("v-cmt"), gn = /* @__PURE__ */ Symbol.for("v-stc"), Ot = [];
let Ce = null;
function b(e = !1) {
  Ot.push(Ce = e ? null : []);
}
function la() {
  Ot.pop(), Ce = Ot[Ot.length - 1] || null;
}
let kn = 1;
function es(e, t = !1) {
  kn += e, e < 0 && Ce && t && (Ce.hasOnce = !0);
}
function ca(e) {
  return e.dynamicChildren = kn > 0 ? Ce || Nt : null, la(), kn > 0 && Ce && Ce.push(e), e;
}
function _(e, t, n, s, i, o) {
  return ca(
    p(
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
function _t(e, t, n, s, i) {
  return ca(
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
function $n(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function sn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const fa = ({ key: e }) => e ?? null, Bn = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? fe(e) || /* @__PURE__ */ ve(e) || q(e) ? { i: Te, r: e, k: t, f: !!n } : e : null);
function p(e, t = null, n = null, s = 0, i = null, o = e === se ? 0 : 1, r = !1, a = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && fa(t),
    ref: t && Bn(t),
    scopeId: Pr,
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
    ctx: Te
  };
  return a ? (ts(l, n), o & 128 && e.normalize(l)) : n && (l.shapeFlag |= fe(n) ? 8 : 16), kn > 0 && // avoid a block node from tracking itself
  !r && // has current parent block
  Ce && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || o & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && Ce.push(l), l;
}
const he = Oc;
function Oc(e, t = null, n = null, s = 0, i = null, o = !1) {
  if ((!e || e === qr) && (e = Be), $n(e)) {
    const a = Gt(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && ts(a, n), kn > 0 && !o && Ce) {
      const l = a.shapeFlag & 6 ? Ce.indexOf(e) : -1;
      l > -1 ? Ce[l] = a : Ce.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (Kc(e) && (e = e.__vccOpts), t) {
    t = jc(t);
    let { class: a, style: l } = t;
    a && !fe(a) && (t.class = Kt(a)), X(l) && (/* @__PURE__ */ Ti(l) && !H(l) && (l = ge({}, l)), t.style = Pe(l));
  }
  const r = fe(e) ? 1 : aa(e) ? 128 : ms(e) ? 64 : X(e) ? 4 : q(e) ? 2 : 0;
  return p(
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
function jc(e) {
  return e ? /* @__PURE__ */ Ti(e) ? ge({}, e) : Zr(e) ? ge({}, e[ha] || e) : e : null;
}
function Gt(e, t, n = !1, s = !1) {
  const { props: i, ref: o, patchFlag: r, children: a, transition: l } = e, f = t ? Pc(i || {}, t) : i, d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && fa(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && o ? H(o) ? o.concat(Bn(t)) : [o, Bn(t)] : Bn(t)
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
    patchFlag: t && e.type !== se ? r === -1 ? 16 : r | 16 : r,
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
    ssContent: e.ssContent && Gt(e.ssContent),
    ssFallback: e.ssFallback && Gt(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && s && fn(
    d,
    l.clone(d)
  ), d;
}
function dt(e = " ", t = 0) {
  return he(bs, null, e, t);
}
function ht(e, t) {
  const n = he(gn, null, e);
  return n.staticCount = t, n;
}
function ae(e = "", t = !1) {
  return t ? (b(), _t(Be, null, e)) : he(Be, null, e);
}
function Xe(e) {
  return e == null || typeof e == "boolean" ? he(Be) : H(e) ? he(
    se,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : $n(e) ? Qe(e) : he(bs, null, String(e));
}
function Qe(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : Gt(e);
}
function ts(e, t) {
  let n = 0;
  const { shapeFlag: s } = e;
  if (t == null)
    t = null;
  else if (H(t))
    n = 16;
  else if (typeof t == "object")
    if (s & 65) {
      const i = t.default;
      i && (i._c && (i._d = !1), ts(e, i()), i._c && (i._d = !0));
      return;
    } else {
      n = 32;
      const i = t._;
      !i && !Zr(t) ? t._ctx = Te : i === 3 && Te && (Te.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (q(t)) {
    if (s & 65) {
      ts(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Te }, n = 32;
  } else
    t = String(t), s & 64 ? (n = 16, t = [dt(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Pc(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    for (const i in s)
      if (i === "class")
        t.class !== s.class && (t.class = Kt([t.class, s.class]));
      else if (i === "style")
        t.style = Pe([t.style, s.style]);
      else if (ls(i)) {
        const o = t[i], r = s[i];
        r && o !== r && !(H(o) && o.includes(r)) ? t[i] = o ? [].concat(o, r) : r : r == null && o == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !cs(i) && (t[i] = r);
      } else i !== "" && (t[i] = s[i]);
  }
  return t;
}
function We(e, t, n, s = null) {
  qe(e, t, 7, [
    n,
    s
  ]);
}
const Dc = /* @__PURE__ */ Kr();
let pa = 0;
function Fc() {
  return pa;
}
function Lc(e, t, n) {
  const s = e.type, i = (t ? t.appContext : e.appContext) || Dc, o = {
    uid: pa++,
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
    scope: new hr(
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
    propsOptions: ta(s, i),
    emitsOptions: Wr(s, i),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: te,
    // inheritAttrs
    inheritAttrs: s.inheritAttrs,
    // state
    ctx: te,
    data: te,
    props: te,
    attrs: te,
    slots: te,
    refs: te,
    setupState: te,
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
  return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = xc.bind(null, o), e.ce && e.ce(o), o;
}
let we = null;
const Hc = () => we || Te;
let ns, Sn;
{
  const e = ds(), t = (n, s) => {
    let i;
    return (i = e[n]) || (i = e[n] = []), i.push(s), (o) => {
      i.length > 1 ? i.forEach((r) => r(o)) : i[0](o);
    };
  };
  ns = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => we = n
  ), Sn = t(
    "__VUE_SSR_SETTERS__",
    (n) => En = n
  );
}
const Nn = (e) => {
  const t = we;
  return ns(e), e.scope.on(), () => {
    e.scope.off(), ns(t);
  };
}, yo = () => {
  we && we.scope.off(), ns(null);
};
function da(e) {
  return e.vnode.shapeFlag & 4;
}
let En = !1;
function Vc(e, t = !1, n = !1) {
  t && Sn(t);
  const { props: s, children: i } = e.vnode, o = da(e);
  kc(e, s, o, t), Ac(e, i, n || t);
  const r = o ? Uc(e, t) : void 0;
  return t && Sn(!1), r;
}
function Uc(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, lc);
  const { setup: s } = n;
  if (s) {
    nt();
    const i = e.setupContext = s.length > 1 ? Bc(e) : null, o = Nn(e), r = Cn(
      s,
      e,
      0,
      [
        e.props,
        i
      ]
    ), a = ar(r);
    if (st(), o(), (a || e.sp) && !dn(e) && Hr(e), a) {
      if (r.then(yo, yo), t)
        return r.then((l) => {
          Sn(!0);
          try {
            bo(e, l, t);
          } finally {
            Sn(!1);
          }
        }).catch((l) => {
          gs(l, e, 0, void 0, !0), e.ssrRender = (f, d) => d("<!---->");
        });
      e.asyncDep = r;
    } else
      bo(e, r);
  } else
    ua(e);
}
function bo(e, t, n) {
  q(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : X(t) && (e.setupState = Nr(t)), ua(e);
}
function ua(e, t, n) {
  const s = e.type;
  e.render || (e.render = s.render || et);
  {
    const i = Nn(e);
    nt();
    try {
      cc(e);
    } finally {
      st(), i();
    }
  }
}
const ha = /* @__PURE__ */ Symbol(), qc = {
  get(e, t) {
    return be(e, "get", ""), t === ha ? e : e[t];
  }
};
function Bc(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, qc),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function vs(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Nr(Tl(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in un)
        return un[n](e);
    },
    has(t, n) {
      return n in t || n in un;
    }
  })) : e.proxy;
}
function Yc(e, t = !0) {
  return q(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Kc(e) {
  return q(e) && "__vccOpts" in e;
}
const B = (e, t) => /* @__PURE__ */ Rl(e, t, En);
function Wc(e, t, n) {
  try {
    es(-1);
    const s = arguments.length;
    return s === 2 ? X(t) && !H(t) ? $n(t) ? he(e, null, [t]) : he(e, t) : he(e, null, t) : (s > 3 ? n = Array.prototype.slice.call(arguments, 2) : s === 3 && $n(n) && (n = [n]), he(e, t, n));
  } finally {
    es(1);
  }
}
const Gc = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Qs;
const vo = typeof window < "u" && window.trustedTypes;
if (vo)
  try {
    Qs = /* @__PURE__ */ vo.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const ga = Qs ? (e) => Qs.createHTML(e) : (e) => e, Jc = "http://www.w3.org/2000/svg", Xc = "http://www.w3.org/1998/Math/MathML", rt = typeof document < "u" ? document : null, wo = rt && /* @__PURE__ */ rt.createElement("template"), Qc = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, s) => {
    const i = t === "svg" ? rt.createElementNS(Jc, e) : t === "mathml" ? rt.createElementNS(Xc, e) : n ? rt.createElement(e, { is: n }) : rt.createElement(e);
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
      wo.innerHTML = ga(
        s === "svg" ? `<svg>${e}</svg>` : s === "mathml" ? `<math>${e}</math>` : e
      );
      const a = wo.content;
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
}, Zc = /* @__PURE__ */ Symbol("_vtc");
function ef(e, t, n) {
  const s = e[Zc];
  s && (t = (t ? [t, ...s] : [...s]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const _o = /* @__PURE__ */ Symbol("_vod"), tf = /* @__PURE__ */ Symbol("_vsh"), nf = /* @__PURE__ */ Symbol(""), sf = /(?:^|;)\s*display\s*:/;
function of(e, t, n) {
  const s = e.style, i = fe(n);
  let o = !1;
  if (n && !i) {
    if (t)
      if (fe(t))
        for (const r of t.split(";")) {
          const a = r.slice(0, r.indexOf(":")).trim();
          n[a] == null && rn(s, a, "");
        }
      else
        for (const r in t)
          n[r] == null && rn(s, r, "");
    for (const r in n) {
      r === "display" && (o = !0);
      const a = n[r];
      a != null ? af(
        e,
        r,
        !fe(t) && t ? t[r] : void 0,
        a
      ) || rn(s, r, a) : rn(s, r, "");
    }
  } else if (i) {
    if (t !== n) {
      const r = s[nf];
      r && (n += ";" + r), s.cssText = n, o = sf.test(n);
    }
  } else t && e.removeAttribute("style");
  _o in e && ((!i || t !== n) && (e[_o] = o ? s.display : ""), e[tf] && (s.display = "none"));
}
const Dn = /\s*!important$/;
function rn(e, t, n) {
  if (H(n))
    n.forEach((s) => rn(e, t, s));
  else if (n == null && (n = ""), t.startsWith("--"))
    Dn.test(n) ? e.setProperty(t, n.replace(Dn, ""), "important") : e.setProperty(t, n);
  else {
    const s = rf(e, t);
    Dn.test(n) ? e.setProperty(
      Dt(s),
      n.replace(Dn, ""),
      "important"
    ) : e[s] = n;
  }
}
const ko = ["Webkit", "Moz", "ms"], Is = {};
function rf(e, t) {
  const n = Is[t];
  if (n)
    return n;
  let s = Ee(t);
  if (s !== "filter" && s in e)
    return Is[t] = s;
  s = ps(s);
  for (let i = 0; i < ko.length; i++) {
    const o = ko[i] + s;
    if (o in e)
      return Is[t] = o;
  }
  return t;
}
function af(e, t, n, s) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && fe(s) && n === s;
}
const $o = "http://www.w3.org/1999/xlink";
function So(e, t, n, s, i, o = al(t)) {
  s && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS($o, t.slice(6, t.length)) : e.setAttributeNS($o, t, n) : n == null || o && !pr(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    o ? "" : tt(n) ? String(n) : n
  );
}
function Eo(e, t, n, s, i) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? ga(n) : n);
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
    a === "boolean" ? n = pr(n) : n == null && a === "string" ? (n = "", r = !0) : a === "number" && (n = 0, r = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  r && e.removeAttribute(i || t);
}
function Ut(e, t, n, s) {
  e.addEventListener(t, n, s);
}
function lf(e, t, n, s) {
  e.removeEventListener(t, n, s);
}
const Ao = /* @__PURE__ */ Symbol("_vei");
function cf(e, t, n, s, i = null) {
  const o = e[Ao] || (e[Ao] = {}), r = o[t];
  if (s && r)
    r.value = s;
  else {
    const [a, l] = df(t);
    if (s) {
      const f = o[t] = gf(
        s,
        i
      );
      Ut(e, a, f, l);
    } else r && (lf(e, a, r, l), o[t] = void 0);
  }
}
const ff = /(Once|Passive|Capture)$/, pf = /^on:?(?:Once|Passive|Capture)$/;
function df(e) {
  let t, n;
  for (; (n = e.match(ff)) && !pf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Dt(e.slice(2)), t];
}
let Rs = 0;
const uf = /* @__PURE__ */ Promise.resolve(), hf = () => Rs || (uf.then(() => Rs = 0), Rs = Date.now());
function gf(e, t) {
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
        f && qe(
          f,
          t,
          5,
          a
        );
      }
    } else
      qe(
        i,
        t,
        5,
        [s]
      );
  };
  return n.value = e, n.attached = hf(), n;
}
const Mo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, mf = (e, t, n, s, i, o) => {
  const r = i === "svg";
  t === "class" ? ef(e, s, r) : t === "style" ? of(e, n, s) : ls(t) ? cs(t) || cf(e, t, n, s, o) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : xf(e, t, s, r)) ? (Eo(e, t, s), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && So(e, t, s, r, o, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (yf(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !fe(s))) ? Eo(e, Ee(t), s, o, t) : (t === "true-value" ? e._trueValue = s : t === "false-value" && (e._falseValue = s), So(e, t, s, r));
};
function xf(e, t, n, s) {
  if (s)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Mo(t) && q(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const i = e.tagName;
    if (i === "IMG" || i === "VIDEO" || i === "CANVAS" || i === "SOURCE")
      return !1;
  }
  return Mo(t) && fe(n) ? !1 : t in e;
}
function yf(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const s = Ee(t);
  return Array.isArray(n) ? n.some((i) => Ee(i) === s) : Object.keys(n).some((i) => Ee(i) === s);
}
const To = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return H(t) ? (n) => Vn(t, n) : t;
};
function bf(e) {
  e.target.composing = !0;
}
function Co(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Fn = /* @__PURE__ */ Symbol("_assign"), Ln = /* @__PURE__ */ Symbol("_initialValue");
function Os(e, t, n) {
  return t && (e = e.trim()), n && (e = _i(e)), e;
}
const vf = {
  created(e, { modifiers: { lazy: t, trim: n, number: s } }, i) {
    e.parentNode && (e.type === "text" ? e[Ln] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Ln] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Fn] = To(i);
    const o = s || i.props && i.props.type === "number";
    Ut(e, t ? "change" : "input", (r) => {
      r.target.composing || e[Fn](Os(e.value, n, o));
    }), (n || o) && Ut(e, "change", () => {
      e.value = Os(e.value, n, o);
    }), t || (Ut(e, "compositionstart", bf), Ut(e, "compositionend", Co), Ut(e, "change", Co));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: s } }) {
    const i = t ?? "", o = e[Ln];
    delete e[Ln], o !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== o ? e[Fn](Os(e.value, n, s)) : e.value = i;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: s, trim: i, number: o } }, r) {
    if (e[Fn] = To(r), e.composing) return;
    const a = (o || e.type === "number") && !/^0\d/.test(e.value) ? _i(e.value) : e.value, l = t ?? "";
    if (a === l)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (s && t === n || i && e.value.trim() === l) || (e.value = l);
  }
}, wf = /* @__PURE__ */ ge({ patchProp: mf }, Qc);
let No;
function _f() {
  return No || (No = Tc(wf));
}
const kf = ((...e) => {
  const t = _f().createApp(...e), { mount: n } = t;
  return t.mount = (s) => {
    const i = Sf(s);
    if (!i) return;
    const o = t._component;
    !q(o) && !o.render && !o.template && (o.template = i.innerHTML), i.nodeType === 1 && (i.textContent = "");
    const r = n(i, !1, $f(i));
    return i instanceof Element && (i.removeAttribute("v-cloak"), i.setAttribute("data-v-app", "")), r;
  }, t;
});
function $f(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Sf(e) {
  return fe(e) ? document.querySelector(e) : e;
}
const Ef = {
  CHAT_CHANGED: "chat_id_changed",
  CHARACTER_EDITED: "character_edited",
  CHARACTER_DELETED: "characterDeleted",
  CHARACTER_RENAMED: "character_renamed"
};
class je extends Error {
  constructor(t, n) {
    super(t, n), this.name = "TavernAdapterError";
  }
}
function ma() {
  return globalThis.SillyTavern;
}
function Af(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function Oi() {
  var e;
  try {
    return typeof ((e = ma()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Ft() {
  const e = ma();
  if (!e || typeof e.getContext != "function")
    throw new je(
      "无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。"
    );
  let t;
  try {
    t = e.getContext();
  } catch (n) {
    throw new je("无法连接酒馆：调用 SillyTavern.getContext() 失败。", {
      cause: n
    });
  }
  if (!t || typeof t != "object")
    throw new je("无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。");
  return t;
}
function An() {
  let e;
  try {
    e = Ft();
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
function Mf() {
  let e;
  try {
    e = Ft().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...Ef };
  if (t && typeof t == "object")
    for (const [s, i] of Object.entries(t))
      typeof i == "string" && (n[s] = i);
  if (e && typeof e == "object")
    for (const [s, i] of Object.entries(e))
      typeof i == "string" && (n[s] = i);
  return n;
}
function Tf() {
  let e;
  try {
    e = Ft().eventSource;
  } catch {
    e = void 0;
  }
  if (e && typeof e.on == "function")
    return e;
  const t = globalThis.eventSource;
  if (t && typeof t.on == "function")
    return t;
  throw new je("无法订阅酒馆事件：eventSource 不可用。");
}
function Cf(e) {
  const t = Mf();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function Mn(e, t) {
  if (typeof t != "function")
    throw new je("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new je("订阅酒馆事件失败：事件名不能为空。");
  const n = Cf(e), s = Tf();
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
function Nf() {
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
function zf() {
  let e;
  try {
    const s = Ft();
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
    const s = Nf();
    s && (t["X-CSRF-Token"] = s);
  }
  return t;
}
async function If(e) {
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
async function Rf(e, t) {
  if (!e || typeof e != "object")
    throw new je("保存角色卡失败：当前角色不存在或尚未加载。");
  const n = e.avatar;
  if (typeof n != "string" || n.trim() === "")
    throw new je(
      "保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。"
    );
  const s = globalThis.fetch;
  if (typeof s != "function")
    throw new je("保存角色卡失败：当前环境不支持 fetch。");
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
    throw new je("保存角色卡失败：小手机状态无法序列化为 JSON。", {
      cause: f
    });
  }
  let r;
  try {
    r = await s("/api/characters/merge-attributes", {
      method: "POST",
      headers: zf(),
      body: o
    });
  } catch (f) {
    throw new je(
      `保存角色卡失败：无法连接酒馆服务器（${Af(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!r || typeof r != "object" || !r.ok) {
    const f = r && typeof r.status == "number" ? r.status : 0, d = r && typeof r.statusText == "string" ? r.statusText : "", u = await If(r), h = f ? `HTTP ${f}${d ? ` ${d}` : ""}` : "未知状态";
    throw new je(
      `保存角色卡失败：酒馆返回 ${h}${u ? `（${u}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, l = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  l.smallphone = t, a.extensions = l, e.data = a;
}
const xa = "smallphone", vt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, Of = 0, jf = 1;
class Zs extends Error {
  constructor(t, n) {
    super(t, n), this.name = "CardStateError";
  }
}
function re(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function ee(e, t = "") {
  return typeof e == "string" ? e : t;
}
function ji(e) {
  return typeof e == "string" && e.trim() !== "" ? e : void 0;
}
function Qt(e) {
  if (typeof e != "string") return e;
  const t = e.trim();
  if (!t || !/^[\[{]/.test(t)) return e;
  try {
    return JSON.parse(t);
  } catch {
    return e;
  }
}
function ya(e) {
  const t = Qt(e);
  return re(t) ? t : {};
}
function Zt(e) {
  const t = Qt(e);
  return Array.isArray(t) ? t : [];
}
function ei(e) {
  if (Array.isArray(e))
    return e.map((t) => ei(t));
  if (re(e)) {
    const t = {};
    for (const [n, s] of Object.entries(e))
      t[n] = ei(s);
    return t;
  }
  return e;
}
function ba(e) {
  if (!e || typeof e != "object") return {};
  const t = e.data;
  if (!re(t)) return {};
  const n = t.extensions;
  if (!re(n)) return {};
  const s = n[vt.extension];
  if (!re(s)) return {};
  const i = Qt(s[vt.variables]);
  return re(i) ? i : {};
}
function Pf(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!re(t)) return;
  const n = t.extensions;
  if (re(n))
    return n[xa];
}
function va(e) {
  if (!re(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!re(t) || !re(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!re(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !re(n.map) || !re(e.modules)) return !1;
  const s = e.settings;
  return !(!re(s) || !re(s.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function Df(e) {
  const t = ya(e);
  return {
    id: ji(t.id) ?? "user",
    // 默认姓名保留 {{user}} 模板，由酒馆/上层按当前用户名替换；不把它当固定文字。
    name: ee(t.name, "{{user}}"),
    nickname: ee(t.nickname),
    avatar: ee(t.avatar),
    email: ee(t.email),
    bio: ee(t.bio),
    state: ee(t.state),
    phoneBg: ee(t.phoneBg),
    chatListBg: ee(t.chatListBg),
    font: ee(t.font),
    roleCode: Of
  };
}
function Ff(e) {
  const t = [];
  for (const n of Zt(e)) {
    if (!re(n)) continue;
    const s = t.length;
    t.push({
      id: ji(n.id) ?? `legacy-contact-${s + 1}`,
      name: ee(n.name),
      nickname: ee(n.nickname),
      avatar: ee(n.avatar),
      email: ee(n.email),
      chatBg: ee(n.chatBg),
      dynamicBg: ee(n.dynamicBg),
      onlineStyle: ee(n.onlineStyle),
      roleCode: jf + s
    });
  }
  return t;
}
function zo(e) {
  const t = Qt(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function Lf(e) {
  const t = [];
  for (const n of Zt(e)) {
    if (!re(n)) continue;
    const s = t.length;
    t.push({
      id: ji(n.id) ?? `legacy-group-${s + 1}`,
      name: ee(n.name),
      avatar: ee(n.avatar),
      mainMembers: zo(n.mainMembers),
      otherMembers: zo(n.otherMembers),
      description: ee(n.description),
      chatBg: ee(n.chatBg)
    });
  }
  return t;
}
function Io(e) {
  return Zt(e).filter((t) => typeof t == "string" && t !== "");
}
function Hf(e) {
  const t = [];
  for (const n of Zt(e)) {
    if (!re(n)) continue;
    const s = ee(n.url);
    s && t.push({
      url: s,
      artist: ee(n.artist),
      title: ee(n.title)
    });
  }
  return t;
}
function Vf(e) {
  const t = [];
  for (const n of Zt(e)) {
    if (!re(n)) continue;
    const s = ee(n.name), i = ee(n.url);
    !s && !i || t.push({ name: s, url: i });
  }
  return t;
}
function ss(e) {
  const t = [];
  for (const n of Zt(e)) {
    if (!re(n)) continue;
    const s = ee(n.name), i = ee(n.url);
    !s && !i || t.push({ name: s, url: i });
  }
  return t;
}
function Uf(e) {
  const t = ss(e[vt.stickers]), n = ss(e[vt.stickerLibrary]), s = [], i = /* @__PURE__ */ new Set();
  for (const o of [...t, ...n]) {
    const r = `${o.name}\0${o.url}`;
    i.has(r) || (i.add(r), s.push(o));
  }
  return s;
}
function qf(e) {
  const t = Qt(e);
  return re(t) ? ei(t) : { name: "", districts: [] };
}
function Bf(e, t) {
  return {
    backgrounds: Io(e.backgrounds),
    randomAvatars: Io(e.randomAvatars),
    music: Hf(e.music),
    fonts: Vf(e.fonts),
    stickers: Uf(t),
    map: qf(e.map)
  };
}
function Yf(e, t = Date.now()) {
  const n = ba(e), s = ya(n[vt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: Df(s.user),
      contacts: Ff(s.characters),
      groups: Lf(s.groups)
    },
    assets: Bf(s, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function Kf(e) {
  const t = ba(e), n = Qt(t[vt.phoneData]);
  return re(n) && Object.keys(n).length > 0 ? !0 : ss(t[vt.stickers]).length > 0 || ss(t[vt.stickerLibrary]).length > 0;
}
function ti(e) {
  const t = Pf(e);
  if (t != null) {
    if (!va(t))
      throw new Zs(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: Yf(e),
    isNew: !0,
    source: Kf(e) ? "legacy" : "empty"
  };
}
async function Wf(e, t) {
  if (!e || typeof e != "object")
    throw new Zs("保存小手机数据失败：当前没有可保存的角色。");
  if (!va(t))
    throw new Zs("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, s = Date.now(), i = s > n ? s : n + 1, o = { ...t, updatedAt: i };
  await Rf(e, o), t.updatedAt = i;
  const r = re(e.data) ? e.data : {}, a = re(r.extensions) ? r.extensions : {};
  return a[xa] = t, r.extensions = a, e.data = r, t;
}
function Gf(e, t = {}) {
  if (typeof e != "function") return () => {
  };
  const n = Array.isArray(t.events) && t.events.length > 0 ? t.events.filter((r) => typeof r == "string" && r !== "") : ["CHAT_CHANGED", "CHARACTER_EDITED"], s = [];
  for (const r of n)
    try {
      s.push(
        Mn(r, () => {
          let a = null;
          try {
            a = An();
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
      r = An();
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
const E = /* @__PURE__ */ Tn({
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
let xt = null, ct = null, js = !1;
function is(e) {
  return e instanceof Error ? e.message : String(e);
}
async function wa() {
  if (!(E.initialized || js)) {
    js = !0;
    try {
      if (!Oi()) {
        E.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = An();
      if (E.character = e, !e) {
        E.error = "当前没有选中角色卡，请先进到一张角色卡。", E.ready = !0, E.initialized = !0;
        return;
      }
      const t = ti(e);
      E.state = t.state, E.savedAt = t.state.updatedAt || null, E.error = null, E.ready = !0, E.initialized = !0, t.isNew && await ws(), xt == null || xt(), xt = Gf((n) => {
        var s;
        if (!n) {
          E.character = null, E.state = null, E.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((s = E.character) == null ? void 0 : s.avatar) && E.state) {
          if (!E.saving)
            try {
              const i = ti(n);
              i.source === "smallphone" && (E.state = i.state, E.character = n);
            } catch (i) {
              E.error = is(i);
            }
          return;
        }
        _a(n);
      });
    } catch (e) {
      E.error = is(e), E.ready = !0, E.initialized = !0;
    } finally {
      js = !1;
    }
  }
}
async function _a(e = An()) {
  try {
    if (ct && (clearTimeout(ct), ct = null), E.character = e, E.error = null, E.activeModule = null, E.activeConversation = null, !e) {
      E.state = null, E.error = "当前没有选中角色卡。";
      return;
    }
    const t = ti(e);
    E.state = t.state, E.savedAt = t.state.updatedAt || null, E.saveError = null, t.isNew && await ws();
  } catch (t) {
    E.state = null, E.error = is(t);
  }
}
function Pi(e = 350) {
  ct && clearTimeout(ct), ct = setTimeout(() => {
    ct = null, ws();
  }, e);
}
async function ws() {
  const e = E.character, t = E.state;
  if (!e || !t) return !1;
  E.saving = !0;
  try {
    return await Wf(/* @__PURE__ */ Y(e), /* @__PURE__ */ Y(t)), E.savedAt = t.updatedAt, E.saveError = null, !0;
  } catch (n) {
    return E.saveError = is(n), !1;
  } finally {
    E.saving = !1;
  }
}
function Ro() {
  E.visible = !0, E.initialized || wa();
}
function Oo() {
  E.visible = !1;
}
function jo(e) {
  E.activeModule = e, E.activeConversation = null;
}
function Po() {
  E.activeModule = null, E.activeConversation = null;
}
function Jf() {
  ct && clearTimeout(ct), xt == null || xt(), xt = null;
}
const Xf = 4, Qf = 2, ka = 1, Zf = 65535, ep = 0, tp = 255, np = 0, ni = 2e3, Do = 2099;
class jt extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const sp = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, ip = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function ye(e) {
  return String(e).padStart(2, "0");
}
function op(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function rp(e, t) {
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
      return op(e) ? 29 : 28;
    default:
      return 0;
  }
}
function $a(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > rp(e.year, e.month) ? `${e.year} 年 ${ye(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function Fo(e, t, n, s) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new jt(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > s)
    throw new jt(`${e} 超出范围：${t}（允许 ${n}–${s}）`);
}
function ap(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new jt("日期时间无效：Invalid Date");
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
    throw new jt(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = sp.exec(t);
  if (!n)
    throw new jt(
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
function si(e, t, n) {
  let s, i, o;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (s = e.dateTime, i = e.floor, o = e.roleCode) : (s = e, i = t, o = n), Fo("楼层号 floor", i, ka, Zf), Fo("角色编码 roleCode", o, ep, tp);
  const r = ap(s);
  if (r.year < ni || r.year > Do)
    throw new jt(
      `年份 ${r.year} 超出范围：消息编号只保存年份后两位，仅支持 ${ni}–${Do}`
    );
  const a = $a(r);
  if (a !== null)
    throw new jt(`日期时间无效：${a}`);
  const l = i.toString(16).toUpperCase().padStart(Xf, "0"), f = o.toString(16).toUpperCase().padStart(Qf, "0"), d = ye(r.year % 100) + ye(r.month) + ye(r.day) + ye(r.hour) + ye(r.minute) + ye(r.second);
  return `${l}${d}${f}`;
}
function ii(e) {
  if (typeof e != "string")
    return null;
  const t = ip.exec(e);
  if (!t)
    return null;
  const n = t[1], s = parseInt(n, 16);
  if (s < ka)
    return null;
  const i = {
    year: ni + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if ($a(i) !== null)
    return null;
  const o = t[8], r = parseInt(o, 16), a = `${i.year}-${ye(i.month)}-${ye(i.day)} ${ye(i.hour)}:${ye(i.minute)}:${ye(i.second)}`, l = i.second === 0 ? `${ye(i.hour)}:${ye(i.minute)}` : `${ye(i.hour)}:${ye(i.minute)}:${ye(i.second)}`;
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
    isSelf: r === np
  };
}
function Sa(e) {
  return typeof e == "string" && ii(e) !== null;
}
const lp = /^(私聊|群聊)\s*[:：]\s*(.*)$/, cp = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, fp = /^[0-9A-Za-z]{18}$/, pp = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, dp = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function up(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (h, m, k, $) => {
    var M;
    (M = t.onIssue) == null || M.call(t, { line: h, code: m, message: k, raw: $ });
  }, s = e.split(/\r\n|\r|\n/), i = [];
  let o = null, r = null;
  for (let h = 0; h < s.length; h += 1) {
    const m = s[h], k = h + 1, $ = m.trim();
    if ($ === "")
      continue;
    const M = lp.exec($);
    if (M !== null) {
      const Re = M[2].trim();
      if (r = null, Re === "") {
        o = null, n(k, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", m);
        continue;
      }
      o = {
        kind: M[1] === "私聊" ? "private" : "group",
        conversationName: Re,
        startLine: k
      };
      continue;
    }
    const R = $.split(/\s+/, 1)[0] ?? "";
    if (!fp.test(R))
      continue;
    if (o === null) {
      n(k, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", m);
      continue;
    }
    const O = cp.exec($);
    if (O === null) {
      n(k, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", m);
      continue;
    }
    const F = O[1], V = ii(F);
    if (V === null) {
      n(k, "invalid-id", `消息编号无效：${F}`, m);
      continue;
    }
    const J = Number(O[2]), z = Number(O[3]), L = O[4] === void 0 ? 0 : Number(O[4]);
    if (J !== V.hour || z !== V.minute || L !== V.second) {
      n(
        k,
        "time-mismatch",
        `显示时间 ${String(J).padStart(2, "0")}:${String(z).padStart(2, "0")}:${String(L).padStart(2, "0")} 与编号中的时间 ${V.dateTime} 不一致`,
        m
      );
      continue;
    }
    const P = O[5].trim();
    let me, pe;
    if (o.kind === "group") {
      const Re = /^(\S+)\s+(\S.*)$/.exec(P);
      if (Re === null || Re[1].startsWith("@")) {
        n(k, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", m);
        continue;
      }
      me = Re[1], pe = Re[2].trim();
    } else
      me = o.conversationName, pe = P;
    const G = {
      kind: o.kind,
      conversationName: o.conversationName,
      sender: me,
      text: pe,
      decoded: V,
      line: k,
      raw: m
    };
    r === null && (r = {
      kind: o.kind,
      conversationName: o.conversationName,
      startLine: o.startLine,
      messages: []
    }, i.push(r)), r.messages.push(G);
  }
  const a = /* @__PURE__ */ new Map();
  for (const h of i)
    for (const m of h.messages)
      a.has(m.decoded.id) || a.set(m.decoded.id, m.sender);
  const l = /* @__PURE__ */ new Map(), f = (h) => {
    var M;
    const m = a.get(h);
    if (m !== void 0)
      return m;
    if (l.has(h))
      return l.get(h) ?? null;
    const k = (M = t.resolveSender) == null ? void 0 : M.call(t, h), $ = typeof k == "string" && k.trim() !== "" ? k.trim() : null;
    return l.set(h, $), $;
  }, d = (h) => {
    const { text: m, line: k, raw: $ } = h, M = [], R = /* @__PURE__ */ new Set(), O = m.replace(pp, (pe, G) => (ii(G) === null ? n(k, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${G}`, $) : R.has(G) || (R.add(G), M.push(G)), " ".repeat(pe.length))), F = [], V = /* @__PURE__ */ new Set();
    for (const pe of O.matchAll(dp)) {
      const G = pe[1];
      V.has(G) || (V.add(G), F.push(G));
    }
    const J = /* @__PURE__ */ new Map();
    for (const pe of M) {
      const G = f(pe);
      G !== null && J.set(pe, G);
    }
    const z = M[0] ?? null, L = z === null ? null : J.get(z) ?? null, P = [...F], me = new Set(P);
    for (const pe of M) {
      const G = J.get(pe);
      G !== void 0 && !me.has(G) && (me.add(G), P.push(G));
    }
    return { quotedId: z, quotedIds: M, quotedSender: L, mentions: F, mentionedNames: P };
  }, u = [];
  for (const h of i) {
    const m = {
      kind: h.kind,
      conversationName: h.conversationName,
      messages: [],
      startLine: h.startLine
    };
    for (const k of h.messages) {
      const $ = d(k);
      m.messages.push({
        ...k.decoded,
        kind: k.kind,
        conversationName: k.conversationName,
        sender: k.sender,
        text: k.text,
        quotedId: $.quotedId,
        quotedIds: $.quotedIds,
        quotedSender: $.quotedSender,
        mentions: $.mentions,
        mentionedNames: $.mentionedNames,
        line: k.line
      });
    }
    u.push(m);
  }
  return { blocks: u };
}
function hp(e, t = {}) {
  const { blocks: n } = up(e, t), s = [];
  for (const i of n)
    for (const o of i.messages)
      s.push(o);
  return s;
}
const gp = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, mp = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, xp = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Ct(e) {
  return String(e).padStart(2, "0");
}
function yp(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function bp(e) {
  const { year: t, month: n, day: s } = yp(e);
  return `${t}-${Ct(n)}-${Ct(s)}`;
}
function vp(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const s = bp(t.date), i = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, o = Math.min(Math.max(i, 1), 65535), r = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), l = [];
  let f = null;
  for (let d = 0; d < a.length; d += 1) {
    const u = a[d], h = d + 1, m = u.trim();
    if (m === "") {
      l.push(u);
      continue;
    }
    const k = gp.exec(m);
    if (k) {
      f = {
        kind: k[1] === "私聊" ? "private" : "group",
        conversationName: k[2].trim()
      }, l.push(u);
      continue;
    }
    if (f === null) {
      l.push(u);
      continue;
    }
    const $ = mp.exec(m);
    if ($ && Sa($[1])) {
      r.add($[1]), n.ids.push({
        line: h,
        id: $[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), l.push(u);
      continue;
    }
    const M = xp.exec(m);
    if (!M) {
      l.push(u);
      continue;
    }
    const R = Number(M[1]), O = Number(M[2]), F = M[3].trim();
    if (R > 23 || O > 59 || F === "") {
      n.skippedLines.push(h), l.push(u);
      continue;
    }
    let V, J;
    if (f.kind === "private")
      V = f.conversationName, J = F;
    else {
      const G = F.search(/\s/);
      if (G <= 0) {
        n.skippedLines.push(h), l.push(u);
        continue;
      }
      if (V = F.slice(0, G), J = F.slice(G + 1).trim(), J === "") {
        n.skippedLines.push(h), l.push(u);
        continue;
      }
    }
    const z = Math.min(Math.max(Math.floor(t.roleCodeForSender(V, f.kind, f.conversationName)), 0), 255);
    let L = 0, P = "";
    for (; L < 60; L += 1) {
      const G = si({
        dateTime: `${s} ${Ct(R)}:${Ct(O)}:${Ct(L)}`,
        floor: o,
        roleCode: z
      });
      if (!r.has(G)) {
        P = G;
        break;
      }
    }
    if (P === "") {
      n.skippedLines.push(h), l.push(u);
      continue;
    }
    r.add(P), n.ids.push({ line: h, id: P, kind: f.kind, conversationName: f.conversationName, sender: V });
    const me = `${Ct(R)}:${Ct(O)}`, pe = f.kind === "private" ? J : `${V} ${J}`;
    l.push(`${P} ${me} ${pe}`);
  }
  return n.text = l.join(`
`), n;
}
function Pt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Ps(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Ea(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function Aa(e) {
  return !Pt(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: Ps(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: Ps(e.mentions),
    mentionedNames: Ps(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode
  };
}
function wp(e) {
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
function Ds(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function _p(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && Ds(e.quotedIds, t.quotedIds) && Ds(e.mentions, t.mentions) && Ds(e.mentionedNames, t.mentionedNames);
}
function Ma() {
  var n;
  const e = (n = E.state) == null ? void 0 : n.modules;
  if (!Pt(e)) return [];
  const t = e.messages;
  return !Pt(t) || !Array.isArray(t.records) ? [] : t.records;
}
function kp() {
  const e = E.state;
  if (!e) return null;
  Pt(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (Pt(n) && Array.isArray(n.records))
    return n;
  const s = { records: [] };
  return t.messages = s, s;
}
function Di() {
  const e = Ma();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const s = Aa(n);
    s !== null && t.set(s.id, s);
  }
  return [...t.values()].sort(Ea);
}
function $p(e, t) {
  return Di().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function Fs(e, t) {
  return `${e}:${t}`;
}
function Sp() {
  var r;
  const e = (r = E.state) == null ? void 0 : r.profile, t = Di(), n = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const a of t) {
    const l = Fs(a.kind, a.conversationName);
    n.set(l, a), s.set(l, (s.get(l) ?? 0) + 1);
  }
  const i = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = Fs("private", l);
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
    const l = typeof a.name == "string" ? a.name : "", f = Fs("group", l);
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
function Hn() {
  return { parsed: 0, added: 0, updated: 0 };
}
function Ep(e, t, n) {
  var o, r;
  const s = ((r = (o = E.state) == null ? void 0 : o.profile) == null ? void 0 : r.contacts) ?? [];
  for (const a of s) {
    if (!a || typeof a != "object") continue;
    if ([a.nickname, a.name].filter(
      (f) => typeof f == "string" && f.trim() !== ""
    ).includes(e)) {
      const f = Number(a.roleCode);
      if (Number.isInteger(f) && f >= 0 && f <= 255) return f;
    }
  }
  let i = 2166136261;
  for (const a of e)
    i ^= a.codePointAt(0) ?? 0, i = Math.imul(i, 16777619) >>> 0;
  return 16 + i % 240;
}
function Yn(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !E.state) return Hn();
  const n = /* @__PURE__ */ new Map();
  for (const d of Ma()) {
    const u = Aa(d);
    u !== null && n.set(u.id, u);
  }
  const s = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(Fi().length + 1, 65535), i = t.date ?? /* @__PURE__ */ new Date(), o = vp(e, { floor: s, date: i, roleCodeForSender: Ep }), r = hp(o.text, {
    resolveSender: (d) => {
      var u;
      return ((u = n.get(d)) == null ? void 0 : u.sender) ?? null;
    }
  });
  if (r.length === 0) return Hn();
  const a = kp();
  if (!a) return Hn();
  let l = 0, f = 0;
  for (const d of r) {
    const u = wp(d), h = n.get(u.id);
    if (h === void 0) {
      n.set(u.id, u), l += 1;
      continue;
    }
    const m = {
      ...h,
      ...u,
      quotedIds: [...u.quotedIds],
      mentions: [...u.mentions],
      mentionedNames: [...u.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: u.quotedId !== null ? u.quotedSender ?? h.quotedSender : null
    };
    _p(h, m) || (n.set(u.id, m), f += 1);
  }
  for (const [d, u] of n) {
    if (u.quotedId === null || u.quotedSender !== null) continue;
    const h = n.get(u.quotedId);
    h !== void 0 && h.sender !== "" && (n.set(d, { ...u, quotedSender: h.sender }), f += 1);
  }
  return l === 0 && f === 0 ? { parsed: r.length, added: 0, updated: 0 } : (a.records = [...n.values()].sort(Ea), Pi(), { parsed: r.length, added: l, updated: f });
}
function Kn(e) {
  return !Pt(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function Fi() {
  try {
    const e = Ft();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const Lo = 30;
function oi(e = Lo) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!E.state) return t;
  const n = Fi();
  if (n.length === 0) return t;
  const s = Number.isFinite(e) && e > 0 ? Math.floor(e) : Lo, i = [], o = [];
  for (let r = n.length - 1; r >= 0 && i.length < s; r -= 1) {
    const a = n[r];
    Kn(a) && (i.push(a), o.push(r));
  }
  i.reverse(), o.reverse();
  for (let r = 0; r < i.length; r += 1) {
    const a = i[r];
    t.scanned += 1;
    const l = Yn(a.mes, {
      floor: o[r] + 1,
      date: ri(a)
    });
    t.parsed += l.parsed, t.added += l.added, t.updated += l.updated;
  }
  return t;
}
function Ap(e) {
  for (const n of e)
    if (Kn(n)) return Yn(n.mes);
  const t = Fi();
  for (const n of e) {
    let s = null;
    if (typeof n == "number" && Number.isInteger(n) ? s = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (s = Number(n.trim())), s === null || s < 0 || s >= t.length) continue;
    const i = t[s];
    if (Kn(i))
      return Yn(i.mes, {
        floor: s + 1,
        date: ri(i)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const s = t[n];
    if (Kn(s))
      return Yn(s.mes, {
        floor: n + 1,
        date: ri(s)
      });
  }
  return null;
}
function ri(e) {
  const t = Pt(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const Mp = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let Ta = [];
function Tp() {
  Ho();
  const e = [];
  for (const t of Mp)
    try {
      e.push(
        Mn(t, (...n) => {
          try {
            Ap(n);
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
      Mn("CHAT_CHANGED", () => {
        try {
          oi();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return Ta = e, Ho;
}
function Ho() {
  for (const e of Ta.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const mt = /* @__PURE__ */ new Map(), Jt = /* @__PURE__ */ Tn([]);
function Cp(e, t) {
  return Jt.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function Np() {
  Jt.splice(0, Jt.length);
}
function Vo(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function zp(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const r = Ft();
    t = Array.isArray(r.chat) ? r.chat.length : 0;
  } catch {
    t = 0;
  }
  const s = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let i = e.getTime(), o = si({ dateTime: new Date(i), floor: s, roleCode: 0 });
  for (let r = 0; r < 120 && (mt.has(o) || Jt.some((l) => l.id === o)); r += 1)
    i += 1e3, o = si({ dateTime: new Date(i), floor: s, roleCode: 0 });
  return o;
}
function Ip(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function Ca(e, t) {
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
function Rp(e, t, n) {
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
    o = zp(/* @__PURE__ */ new Date());
  } catch (l) {
    return { ok: !1, error: `生成消息编号失败：${Vo(l)}` };
  }
  const r = Date.now();
  mt.set(o, { id: o, kind: e, conversationName: t, text: s, createdAt: r });
  const a = 100;
  for (; mt.size > a; ) {
    const l = mt.keys().next().value;
    if (l === void 0) break;
    mt.delete(l);
  }
  try {
    Ca(i, o);
  } catch (l) {
    return mt.delete(o), { ok: !1, error: `无法写入酒馆输入栏：${Vo(l)}` };
  }
  return Jt.push({
    id: o,
    kind: e,
    conversationName: t,
    text: s,
    createdAt: r,
    status: "pending"
  }), { ok: !0, id: o };
}
function Li(e) {
  if (!e || typeof e.value != "string") return !1;
  const n = e.value.trim();
  if (n === "") return !1;
  const s = mt.get(n);
  if (s === void 0) return !1;
  const i = Ip(s);
  Ca(e, i), mt.delete(n);
  const o = Jt.find((r) => r.id === n);
  return o && (o.status = "expanded"), !0;
}
function Op(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function Uo(e) {
  if (Op(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    Li(n);
  } catch (s) {
    console.warn("[小手机] 展开预发送消息失败（click）：", s);
  }
}
function qo(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      Li(n);
    } catch (s) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", s);
    }
}
function Bo(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      Li(n);
    } catch (s) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", s);
    }
}
let mn = null;
function jp() {
  return Pp(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", Uo, !0), document.addEventListener("keydown", qo, !0), document.addEventListener("submit", Bo, !0), mn = () => {
    document.removeEventListener("click", Uo, !0), document.removeEventListener("keydown", qo, !0), document.removeEventListener("submit", Bo, !0), mn = null;
  }, mn);
}
function Pp() {
  const e = mn;
  mn = null, e && e();
}
const Dp = /* @__PURE__ */ le({
  __name: "PhoneFab",
  setup(e) {
    return (t, n) => (b(), _("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: n[0] || (n[0] = //@ts-ignore
      (...s) => ne(Ro) && ne(Ro)(...s))
    }, [...n[1] || (n[1] = [
      p("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1),
      p("span", { class: "sp-fab-label" }, "小手机", -1)
    ])]));
  }
}), xn = [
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
xn.map((e) => e.id);
const Fp = 26;
function Lp(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function Na(e, t = Fp) {
  const n = Lp(e);
  if (n === "") return "（无正文）";
  const s = Array.from(n);
  return s.length <= t ? n : `${s.slice(0, t).join("")}…`;
}
const Hp = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function Vp(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(Hp, (i, o) => Sa(o) ? (t = !0, "") : i);
  return t ? n.split(`
`).map((i) => i.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function Hi(e) {
  const t = Vp(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function Up(e, t, n) {
  return n ? `回复 ${n.sender}：${Na(Hi(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function qp(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (s) => String(s).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Yo(e) {
  if (!e) return "暂无消息";
  const t = Na(Hi(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const Bp = ["src"], Yp = {
  key: 1,
  class: "sp-avatar-initial"
}, yn = /* @__PURE__ */ le({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ Ae(!1);
    De(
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
    return (r, a) => (b(), _("span", {
      class: Kt(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + o.value]]),
      "aria-hidden": "true"
    }, [
      s.value ? (b(), _("img", {
        key: 0,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onError: a[0] || (a[0] = (l) => n.value = !0)
      }, null, 40, Bp)) : (b(), _("span", Yp, A(i.value), 1))
    ], 2));
  }
}), Kp = ["data-conversation-kind", "data-conversation-name"], Wp = { class: "sp-chat-header" }, Gp = { class: "sp-chat-identity" }, Jp = { class: "sp-chat-identity-text" }, Xp = {
  class: "sp-chat-name",
  "data-sp-test": "chat-title"
}, Qp = { class: "sp-chat-kind" }, Zp = ["aria-label"], ed = {
  key: 0,
  class: "sp-chat-empty",
  "data-sp-test": "chat-empty"
}, td = {
  class: "sp-chat-empty-icon",
  "aria-hidden": "true"
}, nd = { class: "sp-chat-empty-title" }, sd = { class: "sp-chat-empty-hint" }, id = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], od = { class: "sp-msg-main" }, rd = { class: "sp-msg-meta" }, ad = {
  key: 0,
  class: "sp-msg-sender",
  "data-sp-test": "message-sender"
}, ld = ["datetime"], cd = { class: "sp-msg-bubble" }, fd = ["data-quoted-id", "title"], pd = { class: "sp-quote-text" }, dd = {
  class: "sp-msg-text",
  "data-sp-test": "message-text"
}, ud = ["data-message-id", "data-local-status", "title"], hd = { class: "sp-msg-main" }, gd = { class: "sp-msg-meta sp-msg-meta--out" }, md = { class: "sp-msg-status" }, xd = { class: "sp-msg-time" }, yd = { class: "sp-msg-bubble sp-msg-bubble--out" }, bd = {
  class: "sp-msg-text",
  "data-sp-test": "local-message-text"
}, vd = { class: "sp-composer" }, wd = {
  key: 0,
  class: "sp-composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, _d = { class: "sp-composer-row" }, kd = ["disabled"], $d = /* @__PURE__ */ le({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, s = t, i = B(() => n.conversation.kind === "group"), o = B(() => $p(n.conversation.kind, n.conversation.name)), r = B(() => Cp(n.conversation.kind, n.conversation.name)), a = B(() => {
      var z;
      return ((z = E.state) == null ? void 0 : z.profile.contacts) ?? [];
    }), l = B(() => {
      var z;
      return ((z = E.state) == null ? void 0 : z.profile.user.avatar) ?? "";
    }), f = B(() => {
      const z = /* @__PURE__ */ new Map();
      for (const L of Di()) z.set(L.id, L);
      return z;
    }), d = /* @__PURE__ */ Ae(""), u = /* @__PURE__ */ Ae(null), h = /* @__PURE__ */ Ae(null), m = /* @__PURE__ */ Ae(null), k = B(() => d.value.trim().length > 0), $ = B(() => i.value ? "群里还没有消息" : "还没有收到消息");
    function M(z) {
      if (z.kind === "private") return n.conversation.avatar;
      const L = a.value.find(
        (P) => P.nickname === z.sender || P.name === z.sender
      );
      return (L == null ? void 0 : L.avatar) ?? "";
    }
    function R(z) {
      return z.quotedId ? Up(z.quotedId, z.quotedSender, f.value.get(z.quotedId)) : "";
    }
    function O() {
      const z = m.value;
      z && (z.scrollTop = z.scrollHeight);
    }
    function F() {
      const z = h.value;
      if (!z) return;
      z.style.height = "auto";
      const L = Math.min(Math.max(z.scrollHeight, 38), 96);
      z.style.height = `${L}px`;
    }
    function V() {
      u.value !== null && (u.value = null), F();
    }
    function J() {
      if (!k.value) return;
      const z = Rp(n.conversation.kind, n.conversation.name, d.value);
      if (!z.ok) {
        u.value = z.error ?? "发送失败，请稍后重试。";
        return;
      }
      d.value = "", u.value = null, Un(() => {
        var L;
        F(), O(), (L = h.value) == null || L.focus();
      });
    }
    return xs(() => {
      Un(() => {
        O(), F();
      });
    }), De(
      () => [o.value.length, r.value.length],
      async () => {
        await Un(), O();
      }
    ), (z, L) => (b(), _("div", {
      class: "sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      p("header", Wp, [
        p("button", {
          type: "button",
          class: "sp-chat-back",
          "data-sp-test": "chat-back",
          "aria-label": "返回聊天列表",
          title: "返回聊天列表",
          onClick: L[0] || (L[0] = (P) => s("back"))
        }, [...L[2] || (L[2] = [
          p("span", { "aria-hidden": "true" }, "‹", -1),
          dt(" 消息 ", -1)
        ])]),
        p("div", Gp, [
          he(yn, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "sm"
          }, null, 8, ["src", "name"]),
          p("div", Jp, [
            p("span", Xp, A(e.conversation.title), 1),
            p("span", Qp, A(i.value ? "群聊" : "私聊"), 1)
          ])
        ]),
        L[3] || (L[3] = p("span", {
          class: "sp-chat-header-spacer",
          "aria-hidden": "true"
        }, null, -1))
      ]),
      p("div", {
        ref_key: "scrollerRef",
        ref: m,
        class: "sp-chat-messages",
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        o.value.length === 0 && r.value.length === 0 ? (b(), _("div", ed, [
          p("div", td, A(i.value ? "👥" : "🕊️"), 1),
          p("p", nd, A($.value), 1),
          p("p", sd, A(i.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : ae("", !0),
        (b(!0), _(se, null, Ie(o.value, (P) => (b(), _("div", {
          key: P.id,
          class: "sp-msg sp-msg--in",
          "data-sp-test": "message",
          "data-message-id": P.id,
          "data-conversation-kind": P.kind,
          "data-sender": P.sender,
          "data-raw-text": P.text,
          title: "消息编号：" + P.id
        }, [
          he(yn, {
            src: M(P),
            name: P.sender,
            size: "md"
          }, null, 8, ["src", "name"]),
          p("div", od, [
            p("div", rd, [
              i.value ? (b(), _("span", ad, A(P.sender), 1)) : ae("", !0),
              p("time", {
                class: "sp-msg-time",
                datetime: P.dateTime
              }, A(P.time), 9, ld)
            ]),
            p("div", cd, [
              P.quotedId ? (b(), _("div", {
                key: 0,
                class: "sp-quote",
                "data-sp-test": "quote",
                "data-quoted-id": P.quotedId,
                title: "引用编号：" + P.quotedId
              }, [
                L[4] || (L[4] = p("span", {
                  class: "sp-quote-icon",
                  "aria-hidden": "true"
                }, "↩", -1)),
                p("span", pd, A(R(P)), 1)
              ], 8, fd)) : ae("", !0),
              p("div", dd, A(ne(Hi)(P.text)), 1)
            ])
          ])
        ], 8, id))), 128)),
        (b(!0), _(se, null, Ie(r.value, (P) => (b(), _("div", {
          key: "local-" + P.id,
          class: "sp-msg sp-msg--out",
          "data-sp-test": "local-message",
          "data-message-id": P.id,
          "data-local-status": P.status,
          title: "消息编号：" + P.id
        }, [
          he(yn, {
            src: l.value,
            name: "我",
            size: "md"
          }, null, 8, ["src"]),
          p("div", hd, [
            p("div", gd, [
              L[5] || (L[5] = p("span", { class: "sp-msg-sender" }, "我", -1)),
              p("span", md, A(P.status === "pending" ? "待发送" : "已展开到酒馆"), 1),
              p("time", xd, A(ne(qp)(P.createdAt)), 1)
            ]),
            p("div", yd, [
              p("div", bd, A(P.text), 1)
            ]),
            L[6] || (L[6] = p("div", { class: "sp-local-note" }, "本机气泡 · 不写入手机消息总账、不保存到角色卡", -1))
          ])
        ], 8, ud))), 128))
      ], 8, Zp),
      p("footer", vd, [
        u.value ? (b(), _("div", wd, " ⚠️ " + A(u.value), 1)) : ae("", !0),
        p("div", _d, [
          Vl(p("textarea", {
            ref_key: "inputRef",
            ref: h,
            "onUpdate:modelValue": L[1] || (L[1] = (P) => d.value = P),
            class: "sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "输入消息…（Enter 换行）",
            "aria-label": "输入消息",
            title: "Enter 换行；点「发送」把消息放进预发送队列",
            onInput: V
          }, null, 544), [
            [vf, d.value]
          ]),
          p("button", {
            type: "button",
            class: "sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            disabled: !k.value,
            onClick: J
          }, "发送", 8, kd)
        ])
      ])
    ], 8, Kp));
  }
}), Sd = {
  class: "sp-conversations",
  "data-sp-test": "conversation-list"
}, Ed = {
  class: "sp-conversation-section",
  "aria-label": "私聊会话"
}, Ad = { class: "sp-section-title" }, Md = { class: "sp-section-count" }, Td = {
  key: 0,
  class: "sp-section-empty",
  "data-sp-test": "no-contacts"
}, Cd = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], Nd = { class: "sp-conversation-main" }, zd = { class: "sp-conversation-top" }, Id = { class: "sp-conversation-name" }, Rd = {
  key: 0,
  class: "sp-conversation-time"
}, Od = {
  class: "sp-conversation-section",
  "aria-label": "群聊会话"
}, jd = { class: "sp-section-title" }, Pd = { class: "sp-section-count" }, Dd = {
  key: 0,
  class: "sp-section-empty",
  "data-sp-test": "no-groups"
}, Fd = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], Ld = { class: "sp-conversation-main" }, Hd = { class: "sp-conversation-top" }, Vd = { class: "sp-conversation-name" }, Ud = {
  key: 0,
  class: "sp-conversation-time"
}, qd = /* @__PURE__ */ le({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, s = B(() => Sp());
    return (i, o) => (b(), _("div", Sd, [
      p("section", Ed, [
        p("h3", Ad, [
          o[0] || (o[0] = dt(" 私聊 ", -1)),
          p("span", Md, A(s.value.private.length), 1)
        ]),
        s.value.private.length === 0 ? (b(), _("p", Td, " 还没有联系人。角色卡里内置的角色会显示在这里。 ")) : ae("", !0),
        (b(!0), _(se, null, Ie(s.value.private, (r) => (b(), _("button", {
          key: r.key,
          type: "button",
          class: "sp-conversation",
          "data-sp-test": "conversation",
          "data-conversation-kind": r.kind,
          "data-conversation-name": r.name,
          "aria-label": "打开与" + r.title + "的聊天",
          onClick: (a) => n("select", r)
        }, [
          he(yn, {
            src: r.avatar,
            name: r.title,
            size: "lg"
          }, null, 8, ["src", "name"]),
          p("span", Nd, [
            p("span", zd, [
              p("span", Id, A(r.title), 1),
              r.latest ? (b(), _("time", Rd, A(r.latest.time), 1)) : ae("", !0)
            ]),
            p("span", {
              class: Kt(["sp-conversation-preview", { "sp-conversation-preview--empty": !r.latest }])
            }, A(ne(Yo)(r.latest)), 3)
          ])
        ], 8, Cd))), 128))
      ]),
      p("section", Od, [
        p("h3", jd, [
          o[1] || (o[1] = dt(" 群聊 ", -1)),
          p("span", Pd, A(s.value.group.length), 1)
        ]),
        s.value.group.length === 0 ? (b(), _("p", Dd, " 还没有群聊。角色卡里内置的群会显示在这里。 ")) : ae("", !0),
        (b(!0), _(se, null, Ie(s.value.group, (r) => (b(), _("button", {
          key: r.key,
          type: "button",
          class: "sp-conversation",
          "data-sp-test": "conversation",
          "data-conversation-kind": r.kind,
          "data-conversation-name": r.name,
          "aria-label": "打开群聊" + r.title,
          onClick: (a) => n("select", r)
        }, [
          he(yn, {
            src: r.avatar,
            name: r.title,
            size: "lg"
          }, null, 8, ["src", "name"]),
          p("span", Ld, [
            p("span", Hd, [
              p("span", Vd, A(r.title), 1),
              r.latest ? (b(), _("time", Ud, A(r.latest.time), 1)) : ae("", !0)
            ]),
            p("span", {
              class: Kt(["sp-conversation-preview", { "sp-conversation-preview--empty": !r.latest }])
            }, A(ne(Yo)(r.latest)), 3)
          ])
        ], 8, Fd))), 128))
      ])
    ]));
  }
}), Bd = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, Yd = /* @__PURE__ */ le({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ Ae(null);
    De(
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
    return (i, o) => (b(), _("div", Bd, [
      t.value ? (b(), _t($d, {
        key: t.value.key,
        conversation: t.value,
        onBack: s
      }, null, 8, ["conversation"])) : (b(), _t(qd, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), Kd = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: Yd
}, Wd = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Gd = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", Wd, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Jd = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: Gd
}, Xd = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Qd = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", Xd, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Zd = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: Qd
}, za = ["name", "title", "label", "place", "location"], eu = ["description", "desc", "intro", "summary", "note"], Ia = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function os(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Ra(e) {
  return typeof e == "string" ? e.trim() : "";
}
function ai(e, t) {
  for (const n of t) {
    const s = Ra(e[n]);
    if (s) return s;
  }
  return "";
}
function Oa(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const s of e) {
    if (typeof s == "string") {
      const o = s.trim();
      o && n.push(o);
      continue;
    }
    if (!os(s)) continue;
    const i = ai(s, za);
    i && n.push(i);
    for (const o of Ia)
      Array.isArray(s[o]) && n.push(...Oa(s[o], t + 1));
  }
  return n;
}
function tu(e) {
  for (const t of Ia)
    if (Array.isArray(e[t])) return Oa(e[t], 0);
  return [];
}
function nu(e) {
  if (!os(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function su(e) {
  const t = os(e) ? Ra(e.name) : "", n = [];
  for (const s of nu(e)) {
    if (typeof s == "string") {
      const r = s.trim();
      r && n.push({ key: `place-${n.length}`, name: r, description: "", subPlaces: [] });
      continue;
    }
    if (!os(s)) continue;
    const i = ai(s, za), o = tu(s);
    !i && o.length === 0 || n.push({
      key: `place-${n.length}`,
      name: i || "未命名地点",
      description: ai(s, eu),
      subPlaces: o
    });
  }
  return { mapName: t, places: n };
}
const iu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ou = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, ru = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, au = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, lu = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, cu = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, fu = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, pu = { style: { "min-width": "0", flex: "1 1 auto" } }, du = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, uu = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, hu = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, gu = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, mu = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, xu = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, yu = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    const t = B(() => {
      var o, r;
      return su(((r = (o = E.state) == null ? void 0 : o.assets) == null ? void 0 : r.map) ?? null);
    }), n = B(() => t.value.mapName), s = B(() => t.value.places), i = B(() => E.state !== null);
    return (o, r) => (b(), _("div", iu, [
      p("div", ou, [
        n.value ? (b(), _("section", ru, [
          r[0] || (r[0] = p("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            p("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            p("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          p("div", au, A(n.value), 1),
          p("div", lu, A(s.value.length > 0 ? `共 ${s.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : ae("", !0),
        s.value.length > 0 ? (b(), _(se, { key: 1 }, [
          p("div", cu, [
            r[1] || (r[1] = p("span", null, "地区", -1)),
            p("span", null, "共 " + A(s.value.length) + " 个", 1)
          ]),
          (b(!0), _(se, null, Ie(s.value, (a) => (b(), _("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            p("div", fu, [
              r[2] || (r[2] = p("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              p("div", pu, [
                p("div", du, A(a.name), 1),
                a.description ? (b(), _("div", uu, A(a.description), 1)) : ae("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (b(), _("div", hu, [
              r[3] || (r[3] = p("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              p("div", gu, [
                (b(!0), _(se, null, Ie(a.subPlaces, (l, f) => (b(), _("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, A(l), 1))), 128))
              ])
            ])) : ae("", !0)
          ]))), 128)),
          r[4] || (r[4] = p("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (b(), _("div", mu, [
          r[5] || (r[5] = p("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          r[6] || (r[6] = p("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          p("div", xu, A(i.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), bu = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: yu
}, vu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, wu = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, _u = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, ku = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, $u = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Su = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, Eu = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, Au = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, Mu = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, Tu = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, Cu = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Nu = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, zu = ["aria-pressed", "aria-label", "onClick"], Iu = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, Ru = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Ou = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, ju = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, Pu = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, Du = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Fu = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Lu = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    const t = B(() => {
      var R, O;
      const $ = (O = (R = E.state) == null ? void 0 : R.assets) == null ? void 0 : O.music;
      if (!Array.isArray($)) return [];
      const M = [];
      for (const F of $) {
        if (!F || typeof F != "object") continue;
        const V = typeof F.url == "string" ? F.url.trim() : "";
        if (!V) continue;
        const J = typeof F.title == "string" && F.title.trim() ? F.title.trim() : "未命名曲目", z = typeof F.artist == "string" && F.artist.trim() ? F.artist.trim() : "未知歌手";
        M.push({ index: M.length, title: J, artist: z, url: V });
      }
      return M;
    }), n = B(() => t.value.length), s = B(() => E.state !== null), i = /* @__PURE__ */ Ae(null), o = /* @__PURE__ */ Ae(!1), r = /* @__PURE__ */ Ae(""), a = B(() => {
      const $ = i.value;
      return $ === null ? null : t.value.find((M) => M.index === $) ?? null;
    }), l = B(() => a.value ? r.value ? r.value : o.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, d = 0;
    function u() {
      if (!f) return;
      const $ = f;
      f = null, $.onended = null, $.onerror = null;
      try {
        $.pause();
      } catch {
      }
      try {
        $.removeAttribute("src"), $.load();
      } catch {
      }
    }
    function h() {
      d += 1, u(), i.value = null, o.value = !1, r.value = "";
    }
    async function m($) {
      if (typeof Audio > "u") {
        o.value = !1, r.value = "当前环境不支持音频播放。";
        return;
      }
      const M = ++d, R = new Audio($.url);
      R.onended = () => {
        M === d && (o.value = !1, r.value = "已播放完毕");
      }, R.onerror = () => {
        M === d && (o.value = !1, r.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = R;
      try {
        const O = R.play();
        if (O && typeof O.then == "function" && await O, M !== d) {
          try {
            R.pause();
          } catch {
          }
          return;
        }
        o.value = !0;
      } catch {
        if (M !== d) return;
        o.value = !1, r.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function k($) {
      const M = t.value.find((R) => R.index === $);
      if (M) {
        if (i.value === $ && f && o.value) {
          try {
            f.pause();
          } catch {
          }
          o.value = !1, r.value = "";
          return;
        }
        u(), d += 1, i.value = $, o.value = !1, r.value = "", m(M);
      }
    }
    return De(t, ($) => {
      i.value !== null && !$.some((M) => M.index === i.value) && h();
    }), De(() => E.state, () => h()), Vr(() => h()), zi(() => h()), ($, M) => (b(), _("div", vu, [
      p("div", wu, [
        n.value > 0 ? (b(), _(se, { key: 0 }, [
          p("div", _u, [
            M[0] || (M[0] = p("span", null, "内置音乐", -1)),
            p("span", null, "共 " + A(n.value) + " 首", 1)
          ]),
          p("section", ku, [
            p("div", $u, [
              M[1] || (M[1] = p("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              o.value ? (b(), _("span", Su, "正在播放")) : ae("", !0)
            ]),
            a.value ? (b(), _("div", Eu, A(a.value.title), 1)) : (b(), _("div", Au, "未选择曲目")),
            a.value ? (b(), _("div", Mu, A(a.value.artist), 1)) : ae("", !0),
            p("div", Tu, A(l.value), 1)
          ]),
          p("div", Cu, [
            M[2] || (M[2] = p("span", null, "全部曲目", -1)),
            p("span", null, A(n.value) + " 首 · 点击播放", 1)
          ]),
          p("div", Nu, [
            (b(!0), _(se, null, Ie(t.value, (R) => (b(), _("button", {
              key: R.index,
              type: "button",
              "aria-pressed": i.value === R.index && o.value,
              "aria-label": `${i.value === R.index && o.value ? "暂停" : "播放"} ${R.title} - ${R.artist}`,
              style: Pe([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, i.value === R.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (O) => k(R.index)
            }, [
              p("span", Iu, A(i.value === R.index && o.value ? "⏸" : "▶"), 1),
              p("span", Ru, [
                p("span", Ou, A(R.title), 1),
                p("span", ju, A(R.artist), 1)
              ]),
              p("span", Pu, A(i.value === R.index && o.value ? "暂停" : "播放"), 1)
            ], 12, zu))), 128))
          ]),
          M[3] || (M[3] = p("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (b(), _("div", Du, [
          M[4] || (M[4] = p("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          M[5] || (M[5] = p("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          p("div", Fu, A(s.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Hu = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: Lu
}, Vu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Uu = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", Vu, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), qu = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: Uu
}, Bu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Yu = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", Bu, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Ku = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: Yu
}, Wu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Gu = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", Wu, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #a7f3d0;border-radius:18px;background:linear-gradient(135deg,#ecfdf5 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#047857;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #a7f3d0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口。日历与日程管理功能尚未迁移，0.1 也没有可展示的日历数据；这个页面不会编造日程，也不会读取或写入日历数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Ju = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Gu
}, Xu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Qu = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", Xu, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Zu = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: Qu
}, eh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, th = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", eh, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), nh = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: th
}, Ko = 72;
function li(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function sh(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Mt(e, t) {
  for (const n of t) {
    const s = sh(e[n]);
    if (s) return s;
  }
  return "";
}
function Oe(e) {
  return String(e).padStart(2, "0");
}
function ih(e) {
  const t = /^[0-9A-F]{4}(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})[0-9A-F]{2}$/.exec(e);
  if (!t) return null;
  const n = 2e3 + Number(t[1]), s = Number(t[2]), i = Number(t[3]), o = Number(t[4]), r = Number(t[5]), a = Number(t[6]);
  if (s < 1 || s > 12 || i < 1 || i > 31 || o > 23 || r > 59 || a > 59) return null;
  const l = new Date(n, s - 1, i, o, r, a);
  if (l.getFullYear() !== n || l.getMonth() !== s - 1 || l.getDate() !== i || !Number.isFinite(l.getTime()))
    return null;
  const f = `${Oe(o)}:${Oe(r)}${a === 0 ? "" : `:${Oe(a)}`}`;
  return {
    dateTime: `${n}-${Oe(s)}-${Oe(i)} ${Oe(o)}:${Oe(r)}:${Oe(a)}`,
    time: f,
    timeMs: l.getTime()
  };
}
function oh(e) {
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
function rh(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function ah(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${Oe(t.getMonth() + 1)}-${Oe(t.getDate())} ${Oe(t.getHours())}:${Oe(t.getMinutes())}` : "";
}
function lh(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function Wo(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > Ko ? `${n.slice(0, Ko).join("")}…` : t, fullText: t };
}
function ch(e, t) {
  if (typeof e == "string") {
    const { summary: M, fullText: R } = Wo(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: M,
      fullText: R,
      sortMs: 0,
      order: t
    };
  }
  if (!li(e)) return null;
  const n = Mt(e, ["id", "messageId", "msgId"]), s = Mt(e, ["kind", "conversationKind", "type"]), i = s === "group" ? "群聊" : s === "private" ? "私聊" : "", o = Mt(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", r = Mt(e, ["sender", "senderName", "nickname", "speaker", "from"]), a = Mt(e, ["text", "content", "body", "message", "raw"]), l = ih(n), f = Mt(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), d = Mt(e, ["time", "sentTime"]), u = rh(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let h = 0;
  f && (h = oh(f)), !h && u && (h = u), !h && l && (h = l.timeMs);
  let m = "";
  if (f) {
    const M = f.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(M)) {
      const O = d || (l == null ? void 0 : l.time) || lh(f);
      m = O ? `${M} ${O}` : f;
    } else
      m = d && f !== d ? `${f} ${d}` : f;
  } else l ? m = `${l.dateTime.slice(0, 10)} ${d || l.time}` : u ? m = ah(u) : d && (m = d);
  m || (m = "时间未知");
  const { summary: k, fullText: $ } = Wo(a);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: i,
    conversation: o,
    sender: r,
    timeLabel: m,
    summary: k,
    fullText: $,
    sortMs: h,
    order: t
  };
}
function fh(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!li(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : li(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function ph(e, t = 50) {
  const { list: n, readable: s } = fh(e), i = n.length;
  if (!s || i === 0) return { total: i, rows: [], hasMore: !1, readable: s };
  const o = [];
  for (let l = 0; l < n.length; l++) {
    const f = ch(n[l], l);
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
const dh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, uh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, hh = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, gh = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, mh = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, xh = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, yh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, bh = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, vh = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, wh = ["title"], _h = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, kh = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, $h = {
  key: 1,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Sh = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, Eh = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, Ah = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Mh = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Th = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    const t = B(() => {
      var i, o;
      return ph((o = (i = E.state) == null ? void 0 : i.modules) == null ? void 0 : o.messages, 50);
    }), n = B(() => {
      const i = t.value;
      return i.total === 0 ? "" : i.rows.length === i.total ? "按时间倒序显示全部记录" : i.hasMore ? `按时间倒序显示最近 ${i.rows.length} 条` : `按时间倒序显示 ${i.rows.length} 条可读记录`;
    });
    function s(i) {
      return i === "群聊" ? "background:#ecfdf5;color:#047857;" : i === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (i, o) => (b(), _("div", dh, [
      p("div", uh, [
        t.value.readable && t.value.total > 0 ? (b(), _(se, { key: 0 }, [
          p("section", hh, [
            o[1] || (o[1] = p("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              p("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              p("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
            ], -1)),
            p("div", gh, [
              p("span", mh, A(t.value.total), 1),
              o[0] || (o[0] = p("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            p("div", xh, A(n.value), 1),
            o[2] || (o[2] = p("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 本页为只读视图：不提供删除、编辑或归档操作，不会改动消息总账。 ", -1))
          ]),
          p("div", yh, [
            o[3] || (o[3] = p("span", null, "最近消息", -1)),
            p("span", null, "显示 " + A(t.value.rows.length) + " / " + A(t.value.total) + " 条", 1)
          ]),
          t.value.rows.length === 0 ? (b(), _("div", bh, [...o[4] || (o[4] = [
            p("span", {
              style: { "font-size": "26px", "line-height": "1.2" },
              "aria-hidden": "true"
            }, "🗂️", -1),
            p("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无可读记录", -1),
            p("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, "记录格式无法识别时不会显示，也不会被本页修改。", -1)
          ])])) : (b(), _("div", vh, [
            (b(!0), _(se, null, Ie(t.value.rows, (r) => (b(), _("article", {
              key: r.key,
              title: r.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              p("div", _h, [
                r.kindLabel ? (b(), _("span", {
                  key: 0,
                  style: Pe([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, s(r.kindLabel)])
                }, A(r.kindLabel), 5)) : ae("", !0),
                p("span", kh, A(r.conversation), 1),
                r.sender && r.sender !== r.conversation ? (b(), _("span", $h, "· " + A(r.sender), 1)) : ae("", !0),
                p("span", Sh, A(r.timeLabel), 1)
              ]),
              p("div", Eh, A(r.summary), 1)
            ], 8, wh))), 128))
          ])),
          o[5] || (o[5] = p("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 只读显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。 ", -1))
        ], 64)) : t.value.readable ? (b(), _("div", Mh, [...o[7] || (o[7] = [
          p("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          p("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          p("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。本页只读，不提供删除；收到并保存消息后会自动出现。 ", -1)
        ])])) : (b(), _("div", Ah, [...o[6] || (o[6] = [
          p("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          p("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "消息记录暂不可读", -1),
          p("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 当前消息记录的存储格式无法识别；本页不会做任何修改。 ", -1)
        ])]))
      ])
    ]));
  }
}), Ch = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: Th
}, ja = 1200, rs = 20, ci = 40, Nh = "…";
function kt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function yt(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const zh = /^[0-9A-F]{18}$/;
function fi(e, t, n, s) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), s);
}
function Pa(e) {
  if (!e) return [];
  const t = e.modules;
  if (!kt(t)) return [];
  const n = t.messages;
  return !kt(n) || !Array.isArray(n.records) ? [] : n.records;
}
function Ih(e) {
  if (!kt(e)) return null;
  const t = yt(e.id);
  if (!t || !zh.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const s = yt(e.conversationName) ?? "", i = yt(e.sender) ?? s, o = yt(e.time) ?? "", r = typeof e.text == "string" ? e.text : "";
  return o === "" || r.trim() === "" ? null : { id: t, kind: n, conversationName: s, sender: i, time: o, text: r };
}
function Vi(e) {
  var i;
  const t = (i = e == null ? void 0 : e.profile) == null ? void 0 : i.contacts;
  if (!Array.isArray(t)) return [];
  const n = [], s = /* @__PURE__ */ new Set();
  for (const o of t) {
    if (!kt(o)) continue;
    const r = yt(o.nickname) ?? yt(o.name);
    !r || s.has(r) || (s.add(r), n.push(r));
  }
  return n;
}
function Ui(e) {
  var i;
  const t = (i = e == null ? void 0 : e.profile) == null ? void 0 : i.groups;
  if (!Array.isArray(t)) return [];
  const n = [], s = /* @__PURE__ */ new Set();
  for (const o of t) {
    if (!kt(o)) continue;
    const r = yt(o.name);
    !r || s.has(r) || (s.add(r), n.push(r));
  }
  return n;
}
function Da(e, t = rs) {
  const n = Pa(e);
  if (n.length === 0) return [];
  const s = /* @__PURE__ */ new Map();
  for (const r of n) {
    const a = Ih(r);
    a !== null && s.set(a.id, a);
  }
  if (s.size === 0) return [];
  const i = [...s.values()].sort((r, a) => r.id < a.id ? -1 : r.id > a.id ? 1 : 0), o = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return i.slice(Math.max(i.length - o, 0));
}
function Fa(e) {
  const t = e == null ? void 0 : e.modules;
  if (!kt(t)) return;
  const n = t.prompts;
  if (!kt(n)) return;
  const s = n.referenceLimit;
  return typeof s == "number" && Number.isFinite(s) && s > 0 ? Math.floor(s) : void 0;
}
function Rh(e) {
  var i, o;
  if (!e) return "none";
  const t = ((o = (i = e.settings) == null ? void 0 : i.enabledModules) == null ? void 0 : o.prompts) !== !1 ? "on" : "off", n = Pa(e);
  let s = "";
  for (let r = n.length - 1; r >= 0; r -= 1) {
    const a = n[r], l = kt(a) ? yt(a.id) : void 0;
    if (l) {
      s = l;
      break;
    }
  }
  return [
    t,
    n.length,
    s,
    String(Fa(e) ?? ""),
    Vi(e).join("|"),
    Ui(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function Oh(e, t = ci) {
  const n = fi(t, ci, 1, 500), s = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (s === "") return "（无正文）";
  const i = Array.from(s);
  return i.length <= n ? s : i.slice(0, n).join("") + Nh;
}
function Go(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const s = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (s === 0) return `${e}：共 ${t.length} 个（略）`;
  const i = t.slice(0, s).join("、");
  return s < t.length ? `${e}：${i} 等 ${t.length} 个` : `${e}：${i}`;
}
function jh(e, t) {
  const n = Oh(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const Ph = [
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
  "5. 手机消息块可以和普通剧情正文混排，正文该写多少写多少。"
].join(`
`);
function Ls(e, t, n, s) {
  const i = Vi(e), o = Ui(e), r = [Ph, ""];
  return r.push(Go("可用私聊对象（网名）", i, n)), r.push(Go("可用群聊", o, s)), r.push(""), t.length === 0 ? r.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (r.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), r.push(...t)), r.join(`
`);
}
function La(e, t = {}) {
  const n = fi(t.maxChars, ja, 200, 2e4), s = fi(t.summaryChars, ci, 1, 500), i = t.referenceLimit ?? rs, o = typeof i == "number" && Number.isFinite(i) ? Math.floor(i) : rs, r = Vi(e), a = Ui(e), f = Da(e, o).map((k) => jh(k, s));
  let d = r.length, u = a.length, h = f.slice(), m = Ls(e, h, d, u);
  for (; m.length > n && h.length > 0; )
    h = h.slice(1), m = Ls(e, h, d, u);
  for (const k of [0.5, 0.25, 0]) {
    if (m.length <= n) break;
    d = Math.floor(r.length * k), u = Math.floor(a.length * k), m = Ls(e, h, d, u);
  }
  return m.length > n && (m = m.slice(0, n)), m;
}
const as = "smallphone", Dh = {
  IN_CHAT: 1
}, Fh = {
  SYSTEM: 0
}, pi = Dh.IN_CHAT, di = 4, ui = Fh.SYSTEM, hi = !1;
function Lh() {
  var t, n, s;
  return ((s = (n = (t = E.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : s.prompts) !== !1;
}
function Ha() {
  return Fa(E.state);
}
let Jo = !1;
function _s() {
  try {
    const t = Ft();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function Hh() {
  return _s() !== null;
}
let zt = "", Yt = as;
function Va(e, t, n) {
  const s = Lh(), i = {
    ...n,
    referenceLimit: n.referenceLimit ?? Ha()
  }, o = s ? La(E.state, i) : "";
  return o === "" ? zt === "" ? !1 : (e(t, "", pi, di, hi, ui), zt = "", !0) : o === zt ? !1 : (e(t, o, pi, di, hi, ui), zt = o, !0);
}
let bn = null, Ua = [], gi = {};
function qa(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : as;
  gi = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, Yt = t, Ba();
  const n = _s();
  if (n === null)
    return Jo || (Jo = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), mi;
  const s = () => {
    try {
      Va(n, Yt, gi);
    } catch (i) {
      console.warn("[小手机] 刷新提示词注入失败：", i);
    }
  };
  try {
    bn = De(
      () => Rh(E.state),
      () => s(),
      { flush: "post" }
    );
  } catch (i) {
    bn = null, console.warn("[小手机] 无法监听提示词状态变化：", i);
  }
  if (Oi())
    for (const i of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        Ua.push(Mn(i, () => s()));
      } catch {
      }
  return s(), mi;
}
function Vh() {
  const e = _s();
  if (e !== null)
    try {
      Va(e, Yt, gi);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function Ba() {
  if (bn !== null) {
    try {
      bn();
    } catch {
    }
    bn = null;
  }
  for (const e of Ua.splice(0))
    try {
      e();
    } catch {
    }
}
function mi() {
  Ba();
  const e = _s();
  if (e === null) {
    zt = "", Yt = as;
    return;
  }
  try {
    zt !== "" && e(Yt, "", pi, di, hi, ui);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    zt = "", Yt = as;
  }
}
const Uh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, qh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Bh = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, Yh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Kh = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, Wh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, Gh = ["aria-pressed", "disabled"], Jh = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, Xh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Qh = { style: { "font-weight": "400", color: "#94a3b8" } }, Zh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, eg = { style: { "font-weight": "400", color: "#94a3b8" } }, tg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, ng = { style: { display: "flex", gap: "8px" } }, sg = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, ig = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, Xo = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", Qo = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", Hs = "font-size:12px;font-weight:600;color:#0f172a;", og = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    const t = B(() => Ha() ?? rs), n = B(() => La(E.state, { referenceLimit: t.value })), s = B(() => Da(E.state, t.value).length), i = ja, o = B(() => n.value.length), r = B(() => o.value >= i), a = B(() => {
      var h, m, k;
      return ((k = (m = (h = E.state) == null ? void 0 : h.settings) == null ? void 0 : m.enabledModules) == null ? void 0 : k.prompts) !== !1;
    }), l = /* @__PURE__ */ Ae(!0), f = /* @__PURE__ */ Ae("idle");
    xs(() => {
      l.value = Hh(), qa({ referenceLimit: t.value });
    });
    function d() {
      const h = E.state;
      h && (!h.settings || typeof h.settings != "object" || ((!h.settings.enabledModules || typeof h.settings.enabledModules != "object") && (h.settings.enabledModules = {}), h.settings.enabledModules.prompts = !a.value, Pi(), Vh()));
    }
    async function u() {
      f.value = "idle";
      const h = n.value;
      try {
        const m = typeof navigator < "u" ? navigator.clipboard : void 0;
        if (!m || typeof m.writeText != "function") throw new Error("clipboard unavailable");
        await m.writeText(h), f.value = "copied";
      } catch {
        f.value = "failed";
      }
    }
    return De(f, (h) => {
      h !== "idle" && setTimeout(() => {
        f.value === h && (f.value = "idle");
      }, 2e3);
    }), (h, m) => (b(), _("div", Uh, [
      p("div", qh, [
        p("section", Bh, [
          p("div", Yh, [
            m[0] || (m[0] = p("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            p("span", Kh, A(a.value ? "已开启" : "已关闭"), 1)
          ]),
          p("div", Wh, [
            m[1] || (m[1] = p("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              p("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              p("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            p("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !ne(E).state,
              style: Pe([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: d
            }, [
              p("span", {
                style: Pe([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, Gh)
          ]),
          l.value ? ae("", !0) : (b(), _("div", Jh, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        p("section", { style: Xo }, [
          p("div", { style: Qo }, "当前提示词"),
          p("div", Xh, [
            m[2] || (m[2] = p("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            p("span", { style: Hs }, [
              dt(A(s.value) + " 条", 1),
              p("span", Qh, "（上限 " + A(t.value) + "）", 1)
            ])
          ]),
          p("div", Zh, [
            m[3] || (m[3] = p("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            p("span", {
              style: Pe(r.value ? "font-size:12px;font-weight:600;color:#b45309;" : Hs)
            }, [
              dt(A(o.value) + " 字符", 1),
              p("span", eg, "（上限 " + A(ne(i)) + "）", 1)
            ], 4)
          ]),
          p("div", tg, [
            m[4] || (m[4] = p("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            p("span", { style: Hs }, A(s.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        p("div", ng, [
          p("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: u
          }, A(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (b(), _("div", sg, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : ae("", !0),
        p("section", { style: Xo }, [
          p("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            p("span", { style: Qo }, "提示词预览"),
            m[5] || (m[5] = p("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          p("pre", ig, A(n.value), 1),
          m[6] || (m[6] = p("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        m[7] || (m[7] = p("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), rg = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: og
}, Zo = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function Ya(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function ft(e) {
  return typeof e == "string" ? e.trim() : "";
}
function ag(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function Ka(e) {
  return Zo[ag(e) % Zo.length];
}
function Wa(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function lg(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function er(e) {
  if (typeof e == "string") {
    const n = e.trim();
    return n ? [n] : [];
  }
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const n of e) {
    const s = ft(n);
    s && t.push(s);
  }
  return t;
}
function tr(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function cg(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    if (!Ya(s)) continue;
    const i = ft(s.id) || `contact-${n + 1}`, o = ft(s.nickname), r = ft(s.name), a = o || r || "未命名联系人", l = lg(s.roleCode), f = [];
    r && r !== a && f.push(r), l && f.push(`角色码 ${l}`), t.push({
      key: `c-${n}-${i}`,
      id: i,
      displayName: a,
      meta: f.join(" · "),
      avatar: ft(s.avatar),
      initial: Wa(a),
      tint: Ka(i || a)
    });
  }
  return t;
}
function fg(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const s = e[n];
    if (!Ya(s)) continue;
    const i = ft(s.id) || `group-${n + 1}`, o = ft(s.name) || "未命名群聊", r = er(s.mainMembers).map(tr), a = er(s.otherMembers).map(tr);
    t.push({
      key: `g-${n}-${i}`,
      id: i,
      name: o,
      description: ft(s.description),
      members: [...r, ...a],
      avatar: ft(s.avatar),
      initial: Wa(o),
      tint: Ka(`group:${i || o}`)
    });
  }
  return t;
}
const pg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, dg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, ug = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, hg = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, gg = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, mg = ["src"], xg = { style: { "min-width": "0", flex: "1 1 auto" } }, yg = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, bg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, vg = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, wg = ["aria-pressed", "aria-label", "onClick"], _g = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, kg = ["src", "onError"], $g = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Sg = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Eg = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Ag = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Mg = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Tg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Cg = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Ng = { style: { display: "flex", "align-items": "center", gap: "10px" } }, zg = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, Ig = ["src", "onError"], Rg = { style: { "min-width": "0", flex: "1 1 auto" } }, Og = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, jg = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, Pg = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, Dg = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Fg = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Lg = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    const t = B(() => {
      var d, u;
      return cg((u = (d = E.state) == null ? void 0 : d.profile) == null ? void 0 : u.contacts);
    }), n = B(() => {
      var d, u;
      return fg((u = (d = E.state) == null ? void 0 : d.profile) == null ? void 0 : u.groups);
    }), s = B(() => E.state !== null), i = /* @__PURE__ */ Ae({}), o = /* @__PURE__ */ Ae(null), r = B(() => t.value.find((d) => d.key === o.value) ?? null);
    function a(d) {
      i.value[d] || (i.value = { ...i.value, [d]: !0 });
    }
    function l(d) {
      o.value = d.key;
    }
    function f() {
      o.value = null;
    }
    return De(t, (d) => {
      o.value && !d.some((u) => u.key === o.value) && (o.value = null);
    }), (d, u) => (b(), _("div", pg, [
      p("div", dg, [
        p("div", ug, [
          u[1] || (u[1] = p("span", null, "角色卡联系人", -1)),
          p("span", null, "联系人 " + A(t.value.length) + " · 群聊 " + A(n.value.length), 1)
        ]),
        r.value ? (b(), _("section", hg, [
          p("span", gg, [
            r.value.avatar && !i.value[r.value.key] ? (b(), _("img", {
              key: 0,
              src: r.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: u[0] || (u[0] = (h) => a(r.value.key))
            }, null, 40, mg)) : (b(), _("span", {
              key: 1,
              style: Pe([{ background: r.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, A(r.value.initial), 5))
          ]),
          p("div", xg, [
            u[2] || (u[2] = p("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            p("div", yg, A(r.value.displayName), 1),
            u[3] || (u[3] = p("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          p("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : ae("", !0),
        p("div", bg, [
          u[4] || (u[4] = p("span", null, "联系人", -1)),
          p("span", null, A(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (b(), _("div", vg, [
          (b(!0), _(se, null, Ie(t.value, (h) => (b(), _("button", {
            key: h.key,
            type: "button",
            "aria-pressed": o.value === h.key,
            "aria-label": `${h.displayName}：查看通话提示`,
            style: Pe([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, o.value === h.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (m) => l(h)
          }, [
            p("span", _g, [
              h.avatar && !i.value[h.key] ? (b(), _("img", {
                key: 0,
                src: h.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (m) => a(h.key)
              }, null, 40, kg)) : (b(), _("span", {
                key: 1,
                style: Pe([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, A(h.initial), 5))
            ]),
            p("span", $g, [
              p("span", Sg, A(h.displayName), 1),
              h.meta ? (b(), _("span", Eg, A(h.meta), 1)) : ae("", !0)
            ]),
            u[5] || (u[5] = p("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, wg))), 128))
        ])) : (b(), _("div", Ag, [
          u[6] || (u[6] = p("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          u[7] || (u[7] = p("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          p("div", Mg, A(s.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        p("div", Tg, [
          u[8] || (u[8] = p("span", null, "群聊", -1)),
          p("span", null, A(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (b(), _("div", Cg, [
          (b(!0), _(se, null, Ie(n.value, (h) => (b(), _("article", {
            key: h.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            p("div", Ng, [
              p("span", zg, [
                h.avatar && !i.value[h.key] ? (b(), _("img", {
                  key: 0,
                  src: h.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (m) => a(h.key)
                }, null, 40, Ig)) : (b(), _("span", {
                  key: 1,
                  style: Pe([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, A(h.initial), 5))
              ]),
              p("div", Rg, [
                p("div", Og, A(h.name), 1),
                h.description ? (b(), _("div", jg, A(h.description), 1)) : ae("", !0)
              ]),
              u[9] || (u[9] = p("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            h.members.length > 0 ? (b(), _("div", Pg, [
              u[10] || (u[10] = p("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              dt(" " + A(h.members.join("、")), 1)
            ])) : ae("", !0)
          ]))), 128))
        ])) : (b(), _("div", Dg, [
          u[11] || (u[11] = p("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          u[12] || (u[12] = p("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          p("div", Fg, A(s.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        u[13] || (u[13] = p("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), Hg = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: Lg
}, Vg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Ug = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", Vg, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), qg = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: Ug
}, Bg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Yg = /* @__PURE__ */ le({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), _("div", Bg, [...n[0] || (n[0] = [
      ht('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Kg = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: Yg
}, Wg = "0.1.0-alpha.1", Gg = {
  version: Wg
}, nr = Gg.version, Jg = {
  class: "sp-settings",
  "data-sp-test": "settings-app"
}, Xg = {
  class: "sp-settings-section",
  "aria-label": "模块开关"
}, Qg = { class: "sp-settings-desc" }, Zg = {
  class: "sp-toggle-list",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, em = ["data-module-id"], tm = {
  class: "sp-toggle-icon",
  "aria-hidden": "true"
}, nm = { class: "sp-toggle-label" }, sm = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], im = {
  class: "sp-settings-section",
  "aria-label": "角色卡内置数据统计"
}, om = {
  class: "sp-stat-grid",
  "data-sp-test": "builtin-stats"
}, rm = ["data-sp-test", "data-stat-key"], am = {
  class: "sp-stat-icon",
  "aria-hidden": "true"
}, lm = { class: "sp-stat-value" }, cm = { class: "sp-stat-label" }, fm = { class: "sp-settings-footer" }, pm = ["data-version"], dm = /* @__PURE__ */ le({
  __name: "SettingsApp",
  setup(e) {
    const t = B(
      () => {
        var r, a;
        return ((a = (r = E.state) == null ? void 0 : r.settings) == null ? void 0 : a.enabledModules) ?? {};
      }
    ), n = B(
      () => xn.filter((r) => t.value[r.id] !== !1).length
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
      const f = a.target, d = (f == null ? void 0 : f.checked) ?? !1;
      (!l.settings || typeof l.settings != "object") && (l.settings = { enabledModules: {} }), (!l.settings.enabledModules || typeof l.settings.enabledModules != "object") && (l.settings.enabledModules = {}), l.settings.enabledModules[r] = d, Pi();
    }
    return (r, a) => (b(), _("div", Jg, [
      p("section", Xg, [
        a[0] || (a[0] = p("h3", { class: "sp-settings-heading" }, "模块开关", -1)),
        p("p", Qg, " 已开启 " + A(n.value) + " / " + A(ne(xn).length) + " 个模块。关闭后首页不再显示该模块，修改会自动保存到当前角色卡。 ", 1),
        p("div", Zg, [
          (b(!0), _(se, null, Ie(ne(xn), (l) => (b(), _("label", {
            key: l.id,
            class: "sp-toggle-row",
            "data-module-id": l.id
          }, [
            p("span", tm, A(l.icon), 1),
            p("span", nm, A(l.title), 1),
            p("input", {
              type: "checkbox",
              class: "sp-toggle-input",
              "data-sp-test": "toggle-" + l.id,
              "data-module-id": l.id,
              checked: i(l.id),
              "aria-label": "在首页显示" + l.title,
              onChange: (f) => o(l.id, f)
            }, null, 40, sm)
          ], 8, em))), 128))
        ]),
        a[1] || (a[1] = p("p", { class: "sp-settings-hint" }, "如果关闭了「设置」，可在首页底部点「重新打开设置」返回本页。", -1))
      ]),
      p("section", im, [
        a[2] || (a[2] = p("h3", { class: "sp-settings-heading" }, "角色卡内置数据", -1)),
        a[3] || (a[3] = p("p", { class: "sp-settings-desc" }, " 旧卡内置角色 / 表情 / 美化素材的只读统计；只展示，不会在这里修改或上传。 ", -1)),
        p("div", om, [
          (b(!0), _(se, null, Ie(s.value, (l) => (b(), _("div", {
            key: l.key,
            class: "sp-stat",
            "data-sp-test": "stat-" + l.key,
            "data-stat-key": l.key
          }, [
            p("span", am, A(l.icon), 1),
            p("span", lm, A(l.value), 1),
            p("span", cm, A(l.label), 1)
          ], 8, rm))), 128))
        ])
      ]),
      p("footer", fm, [
        p("p", {
          class: "sp-version",
          "data-sp-test": "version",
          "data-version": ne(nr)
        }, "小手机 " + A(ne(nr)), 9, pm),
        a[4] || (a[4] = p("p", { class: "sp-settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
      ])
    ]));
  }
}), um = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: dm
}, hm = {
  messages: Kd,
  forum: Jd,
  dynamic: Zd,
  map: bu,
  music: Hu,
  live: qu,
  camera: Ku,
  calendar: Ju,
  diary: Zu,
  utility: nh,
  "message-manager": Ch,
  prompts: rg,
  phone: Hg,
  email: qg,
  browser: Kg,
  settings: um
};
function sr(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function gm(e, t) {
  if (sr(t)) {
    const n = t;
    return sr(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => Wc("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const xi = xn.map((e) => ({
  ...e,
  component: gm(e.id, hm[e.id])
})).sort((e, t) => e.order - t.order), mm = {
  class: "sp-home",
  "data-sp-test": "home"
}, xm = { class: "sp-home-head" }, ym = { class: "sp-home-head-text" }, bm = { class: "sp-home-sub" }, vm = {
  key: 0,
  class: "sp-app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, wm = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], _m = {
  class: "sp-app-icon",
  "aria-hidden": "true"
}, km = { class: "sp-app-title" }, $m = {
  key: 1,
  class: "sp-home-empty",
  "data-sp-test": "home-empty"
}, Sm = { class: "sp-home-foot" }, Em = /* @__PURE__ */ le({
  __name: "HomeScreen",
  setup(e) {
    const t = B(() => {
      var i, o;
      const s = ((o = (i = E.state) == null ? void 0 : i.settings) == null ? void 0 : o.enabledModules) ?? {};
      return [...xi].filter((r) => s[r.id] !== !1).sort((r, a) => r.order - a.order);
    }), n = B(() => {
      var s, i, o;
      return ((o = (i = (s = E.state) == null ? void 0 : s.settings) == null ? void 0 : i.enabledModules) == null ? void 0 : o.settings) === !1;
    });
    return (s, i) => (b(), _("div", mm, [
      p("div", xm, [
        p("div", ym, [
          i[1] || (i[1] = p("h2", { class: "sp-home-title" }, "我的应用", -1)),
          p("p", bm, A(t.value.length) + " / " + A(ne(xi).length) + " 个应用已开启", 1)
        ]),
        i[2] || (i[2] = p("div", {
          class: "sp-home-badge",
          "aria-hidden": "true"
        }, "✨", -1))
      ]),
      t.value.length > 0 ? (b(), _("div", vm, [
        (b(!0), _(se, null, Ie(t.value, (o) => (b(), _("button", {
          key: o.id,
          type: "button",
          role: "listitem",
          class: "sp-app",
          "data-sp-test": "module-" + o.id,
          "data-module-id": o.id,
          "aria-label": "打开" + o.title,
          title: "打开" + o.title,
          onClick: (r) => ne(jo)(o.id)
        }, [
          p("span", _m, A(o.icon), 1),
          p("span", km, A(o.title), 1)
        ], 8, wm))), 128))
      ])) : (b(), _("div", $m, [...i[3] || (i[3] = [
        p("div", {
          class: "sp-home-empty-icon",
          "aria-hidden": "true"
        }, "🫥", -1),
        p("p", { class: "sp-home-empty-title" }, "所有模块都已关闭", -1),
        p("p", { class: "sp-home-empty-hint" }, "点下方按钮重新打开设置，就能把应用一个个开回来。", -1)
      ])])),
      p("div", Sm, [
        n.value ? (b(), _("button", {
          key: 0,
          type: "button",
          class: "sp-home-restore",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: i[0] || (i[0] = (o) => ne(jo)("settings"))
        }, [...i[4] || (i[4] = [
          p("span", {
            class: "sp-emoji",
            "aria-hidden": "true"
          }, "⚙️", -1),
          dt(" 重新打开设置", -1)
        ])])) : ae("", !0),
        i[5] || (i[5] = p("p", { class: "sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ]));
  }
}), Am = ["data-module-id"], Mm = { class: "sp-module-header" }, Tm = { class: "sp-module-title" }, Cm = {
  class: "sp-module-title-icon",
  "aria-hidden": "true"
}, Nm = { class: "sp-module-title-text" }, zm = ["data-module-id"], Im = /* @__PURE__ */ le({
  __name: "ModuleHost",
  props: {
    module: {}
  },
  setup(e) {
    return (t, n) => (b(), _("div", {
      class: "sp-module",
      "data-module-id": e.module.id,
      "data-sp-test": "module-view"
    }, [
      p("header", Mm, [
        p("button", {
          type: "button",
          class: "sp-back-button",
          "data-sp-test": "module-back",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: n[0] || (n[0] = //@ts-ignore
          (...s) => ne(Po) && ne(Po)(...s))
        }, [...n[1] || (n[1] = [
          p("span", { "aria-hidden": "true" }, "‹", -1),
          dt(" 返回 ", -1)
        ])]),
        p("div", Tm, [
          p("span", Cm, A(e.module.icon), 1),
          p("span", Nm, A(e.module.title), 1)
        ]),
        n[2] || (n[2] = p("span", {
          class: "sp-module-header-spacer",
          "aria-hidden": "true"
        }, null, -1))
      ]),
      p("div", {
        class: "sp-module-content",
        "data-module-id": e.module.id
      }, [
        (b(), _t(rc(e.module.component), {
          key: e.module.id
        }))
      ], 8, zm)
    ], 8, Am));
  }
});
function Rm() {
  const e = /* @__PURE__ */ Ae(/* @__PURE__ */ new Date());
  let t = null;
  return xs(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), zi(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function Om(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const jm = {
  class: "sp-phone",
  "data-sp-test": "phone",
  role: "dialog",
  "aria-label": "小手机",
  "aria-modal": "false"
}, Pm = { class: "sp-screen" }, Dm = { class: "sp-statusbar" }, Fm = {
  class: "sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, Lm = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, Hm = { class: "sp-banner-text" }, Vm = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, Um = { class: "sp-banner-text" }, qm = { class: "sp-body" }, Bm = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, Ym = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, Km = /* @__PURE__ */ le({
  __name: "PhoneShell",
  setup(e) {
    const t = Rm(), n = B(() => Om(t.value)), s = B(() => {
      if (!E.state) return null;
      const i = E.activeModule;
      return i ? xi.find((o) => o.id === i) ?? null : null;
    });
    return (i, o) => (b(), _("section", jm, [
      p("div", Pm, [
        p("header", Dm, [
          p("span", Fm, A(n.value), 1),
          o[1] || (o[1] = p("span", { class: "sp-status-title" }, "小手机", -1)),
          p("button", {
            type: "button",
            class: "sp-icon-button sp-status-close",
            "data-sp-test": "close-phone",
            "aria-label": "关闭小手机",
            title: "关闭小手机",
            onClick: o[0] || (o[0] = //@ts-ignore
            (...r) => ne(Oo) && ne(Oo)(...r))
          }, "✕")
        ]),
        ne(E).error ? (b(), _("div", Lm, [
          o[2] || (o[2] = p("span", {
            class: "sp-banner-icon",
            "aria-hidden": "true"
          }, "⚠️", -1)),
          p("span", Hm, A(ne(E).error), 1)
        ])) : ae("", !0),
        ne(E).saveError ? (b(), _("div", Vm, [
          o[3] || (o[3] = p("span", {
            class: "sp-banner-icon",
            "aria-hidden": "true"
          }, "💾", -1)),
          p("span", Um, "保存失败：" + A(ne(E).saveError), 1)
        ])) : ae("", !0),
        p("div", qm, [
          s.value ? (b(), _t(Im, {
            key: 0,
            module: s.value
          }, null, 8, ["module"])) : ne(E).state ? (b(), _t(Em, { key: 1 })) : ne(E).ready ? (b(), _("div", Ym, [...o[5] || (o[5] = [
            p("div", {
              class: "sp-placeholder-icon",
              "aria-hidden": "true"
            }, "📵", -1),
            p("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
          ])])) : (b(), _("div", Bm, [...o[4] || (o[4] = [
            p("div", {
              class: "sp-placeholder-icon",
              "aria-hidden": "true"
            }, "📱", -1),
            p("p", null, "正在加载小手机…", -1)
          ])]))
        ])
      ])
    ]));
  }
}), Wm = /* @__PURE__ */ le({
  __name: "App",
  setup(e) {
    return De(
      () => E.state,
      (t, n) => {
        t !== n && Np();
      }
    ), (t, n) => ne(E).visible ? (b(), _t(Km, { key: 0 })) : (b(), _t(Dp, { key: 1 }));
  }
}), Gm = ':host{all:initial;position:fixed!important;right:12px!important;bottom:12px!important;width:360px!important;height:min(640px,calc(100vh - 24px))!important;height:min(640px,calc(100dvh - 24px))!important;z-index:2147483000!important;display:block!important;pointer-events:none!important;color-scheme:light;box-sizing:border-box!important}.sp-phone,.sp-phone *,.sp-phone *:before,.sp-phone *:after,.sp-fab,.sp-fab *,.sp-fab *:before,.sp-fab *:after{box-sizing:border-box}.sp-fab{--sp-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;position:absolute;right:0;bottom:104px;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:38px;margin:0;padding:0 14px 0 11px;border:1px solid rgba(255,255,255,.7);border-radius:999px;background:linear-gradient(135deg,#fff,#f1ecff);color:#332c50;font-family:var(--sp-font);font-size:13px;font-weight:700;line-height:1;letter-spacing:.02em;text-align:left;text-decoration:none;text-transform:none;white-space:nowrap;cursor:pointer;pointer-events:auto;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;box-shadow:0 10px 28px #19123747,0 2px 6px #1912372e;transition:transform .15s ease,box-shadow .15s ease,filter .15s ease}.sp-fab:hover{transform:translateY(-1px);filter:brightness(1.02);box-shadow:0 14px 32px #19123752,0 3px 8px #19123733}.sp-fab:active{transform:translateY(0) scale(.97)}.sp-fab:focus-visible{outline:2px solid #7c6cf0;outline-offset:3px}.sp-fab-icon{font-size:16px;line-height:1}.sp-fab-label{display:inline-block;line-height:1}.sp-phone{--sp-ink: #282435;--sp-ink-soft: #453f57;--sp-muted: #817a92;--sp-faint: #a8a1b6;--sp-line: rgba(40, 36, 53, .08);--sp-line-strong: rgba(40, 36, 53, .14);--sp-paper: #f5f2ed;--sp-surface: #ffffff;--sp-surface-soft: #f1ede7;--sp-accent: #6c5ce7;--sp-accent-strong: #5948d6;--sp-accent-soft: #ede9ff;--sp-accent-ink: #4c3fc0;--sp-danger: #b23a3a;--sp-danger-bg: #fdeeee;--sp-warn: #885a13;--sp-warn-bg: #fff5e1;--sp-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;position:absolute;top:0;right:0;bottom:0;left:0;display:flex;width:100%;height:100%;margin:0;padding:6px;border:0;border-radius:40px;background:linear-gradient(150deg,#3b3652,#1f1c2d 55%,#14121c);color:var(--sp-ink);font-family:var(--sp-font);font-size:14px;font-weight:400;line-height:1.45;letter-spacing:normal;text-align:left;text-transform:none;text-shadow:none;text-decoration:none;pointer-events:auto;overflow:hidden;isolation:isolate;-webkit-font-smoothing:antialiased;box-shadow:0 30px 80px #100a2380,0 10px 26px #100a2359,inset 0 0 0 1px #ffffff17;animation:sp-phone-in .22s ease-out both}.sp-screen{position:relative;flex:1 1 auto;display:flex;flex-direction:column;min-width:0;min-height:0;border-radius:34px;background:var(--sp-paper);overflow:hidden}.sp-phone button,.sp-phone input,.sp-phone textarea{font-family:inherit;font-size:inherit;letter-spacing:inherit;text-transform:none;color:inherit}.sp-phone button{-webkit-appearance:none;-moz-appearance:none;appearance:none;cursor:pointer}.sp-phone button:focus-visible,.sp-phone input:focus-visible,.sp-phone textarea:focus-visible{outline:2px solid #7c6cf0;outline-offset:2px}.sp-phone input:focus-visible:not(.sp-toggle-input){outline-offset:1px}.sp-phone textarea:focus-visible{outline:none}.sp-phone .sp-app-icon,.sp-phone .sp-home-badge,.sp-phone .sp-module-title-icon,.sp-phone .sp-toggle-icon,.sp-phone .sp-stat-icon,.sp-phone .sp-placeholder-icon,.sp-phone .sp-home-empty-icon,.sp-phone .sp-chat-empty-icon,.sp-phone .sp-banner-icon,.sp-phone .sp-emoji,.sp-fab .sp-fab-icon{font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",Segoe UI Symbol,sans-serif;font-weight:400;font-style:normal}.sp-statusbar{flex-shrink:0;display:grid;grid-template-columns:72px minmax(0,1fr) 72px;align-items:center;height:44px;padding:0 9px 0 20px;background:linear-gradient(180deg,#272337,#201d2f);color:#f7f5ff;font-size:12.5px;font-weight:600;-webkit-user-select:none;user-select:none}.sp-status-time{font-size:12.5px;font-variant-numeric:tabular-nums;letter-spacing:.05em;color:#fffffff0;white-space:nowrap}.sp-status-title{justify-self:center;font-size:13.5px;font-weight:700;letter-spacing:.16em;text-indent:.16em;white-space:nowrap;color:#fff}.sp-icon-button{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;margin:0;padding:0;border:0;border-radius:50%;background:#ffffff21;color:#fff;font-size:12px;font-weight:700;line-height:1;cursor:pointer;transition:background .15s ease,transform .15s ease;-webkit-tap-highlight-color:transparent}.sp-icon-button:hover{background:#ffffff42}.sp-icon-button:active{transform:scale(.9)}.sp-status-close{justify-self:end;width:28px;height:28px;font-size:12px}.sp-banner{flex-shrink:0;display:flex;align-items:flex-start;gap:7px;padding:8px 14px;border-bottom:1px solid rgba(178,58,58,.14);background:var(--sp-danger-bg);color:var(--sp-danger);font-size:12px;font-weight:500;line-height:1.5;text-align:left}.sp-banner-warn{border-bottom-color:#885a1324;background:var(--sp-warn-bg);color:var(--sp-warn)}.sp-banner-icon{flex-shrink:0;line-height:1.5}.sp-banner-text{min-width:0;overflow-wrap:anywhere;word-break:break-word}.sp-body{position:relative;flex:1 1 auto;display:flex;flex-direction:column;min-height:0;min-width:0;background:var(--sp-paper)}.sp-placeholder{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:28px 24px;color:var(--sp-muted);font-size:13px;line-height:1.65;text-align:center}.sp-placeholder-icon{font-size:34px;line-height:1;opacity:.85}.sp-placeholder p{margin:0}.sp-home{flex:1 1 auto;display:flex;flex-direction:column;min-height:0;padding:12px 12px 14px;overflow-y:auto;overflow-x:hidden;background:radial-gradient(120% 70% at 100% 0%,#efe8ff,#efe8ff00 58%),linear-gradient(180deg,#fbf9f6,#f4f0ea);color:var(--sp-ink)}.sp-home-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:3px 5px 11px;flex-shrink:0}.sp-home-head-text{min-width:0}.sp-home-title{margin:0;padding:0;font-size:20px;font-weight:800;line-height:1.28;letter-spacing:.01em;color:var(--sp-ink)}.sp-home-sub{margin:3px 0 0;font-size:11.5px;line-height:1.4;color:var(--sp-muted);letter-spacing:.01em}.sp-home-badge{flex-shrink:0;display:grid;place-items:center;width:38px;height:38px;border-radius:13px;background:linear-gradient(145deg,#fff,#eee8ff);font-size:19px;line-height:1;box-shadow:0 4px 12px #6c5ce724,inset 0 0 0 1px #6c5ce714}.sp-app-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px 4px;align-content:start;flex-shrink:0}.sp-app{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;margin:0;padding:8px 2px 7px;border:0;border-radius:18px;background:transparent;color:var(--sp-ink);font-family:inherit;text-align:center;cursor:pointer;transition:background .15s ease,transform .15s ease;-webkit-tap-highlight-color:transparent}.sp-app:hover{background:#6c5ce713}.sp-app:active{transform:scale(.95)}.sp-app:focus-visible{outline:2px solid #7c6cf0;outline-offset:-1px}.sp-app-icon{display:grid;place-items:center;width:54px;height:54px;border-radius:18px;background:linear-gradient(145deg,#fff,#f2eefc);font-size:26px;line-height:1;box-shadow:0 3px 10px #28204c1a,inset 0 0 0 1px #ffffffa6;transition:transform .15s ease,box-shadow .15s ease}.sp-app:hover .sp-app-icon{transform:translateY(-2px);box-shadow:0 8px 18px #28204c26,inset 0 0 0 1px #ffffffa6}.sp-app-title{display:block;max-width:100%;overflow:hidden;color:#3a344e;font-size:12px;font-weight:600;line-height:1.25;white-space:nowrap;text-overflow:ellipsis;letter-spacing:.01em}.sp-app:nth-child(8n+1) .sp-app-icon{background:linear-gradient(145deg,#f1edff,#dfd5ff)}.sp-app:nth-child(8n+2) .sp-app-icon{background:linear-gradient(145deg,#fff1e8,#ffdcc8)}.sp-app:nth-child(8n+3) .sp-app-icon{background:linear-gradient(145deg,#e9f9f0,#ccefde)}.sp-app:nth-child(8n+4) .sp-app-icon{background:linear-gradient(145deg,#eaf4ff,#d1e5ff)}.sp-app:nth-child(8n+5) .sp-app-icon{background:linear-gradient(145deg,#ffecf3,#ffd4e3)}.sp-app:nth-child(8n+6) .sp-app-icon{background:linear-gradient(145deg,#fff7e0,#ffebba)}.sp-app:nth-child(8n+7) .sp-app-icon{background:linear-gradient(145deg,#e6f8f9,#c5edf0)}.sp-app:nth-child(8n+8) .sp-app-icon{background:linear-gradient(145deg,#f5eaff,#e5d1ff)}.sp-home-empty{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:26px 18px;text-align:center;color:var(--sp-muted);font-size:12.5px;line-height:1.6}.sp-home-empty-icon{font-size:32px;line-height:1;margin-bottom:2px}.sp-home-empty-title{margin:0;font-size:14px;font-weight:700;color:var(--sp-ink-soft)}.sp-home-empty-hint{margin:0;max-width:230px;color:var(--sp-faint);font-size:11.5px}.sp-home-foot{margin-top:auto;padding:12px 4px 0;display:flex;flex-direction:column;align-items:center;gap:8px;flex-shrink:0}.sp-home-restore{display:inline-flex;align-items:center;gap:4px;margin:0;padding:6px 14px;border:1px solid rgba(108,92,231,.26);border-radius:999px;background:#ffffffdb;color:var(--sp-accent-ink);font-family:inherit;font-size:12px;font-weight:700;line-height:1.4;cursor:pointer;transition:background .15s ease,transform .15s ease}.sp-home-restore:hover{background:#fff;transform:translateY(-1px)}.sp-home-note{margin:0;color:var(--sp-faint);font-size:10.5px;line-height:1.5;letter-spacing:.02em;text-align:center}.sp-module{flex:1 1 auto;display:flex;flex-direction:column;min-height:0;min-width:0;background:var(--sp-paper)}.sp-module-header{flex-shrink:0;display:grid;grid-template-columns:80px minmax(0,1fr) 80px;align-items:center;height:48px;padding:0 8px;background:#ffffffe0;border-bottom:1px solid var(--sp-line)}.sp-back-button{justify-self:start;display:inline-flex;align-items:center;gap:2px;height:32px;margin:0;padding:0 10px 0 6px;border:0;border-radius:999px;background:transparent;color:var(--sp-accent-ink);font-family:inherit;font-size:13px;font-weight:600;line-height:1;white-space:nowrap;cursor:pointer;transition:background .15s ease}.sp-back-button:hover{background:var(--sp-accent-soft)}.sp-back-button>span{margin-top:-2px;font-size:20px;line-height:1}.sp-module-title{display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;color:var(--sp-ink);font-size:14px;font-weight:700;line-height:1.3}.sp-module-title-icon{flex-shrink:0;font-size:15px;line-height:1}.sp-module-title-text{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.sp-module-header-spacer{justify-self:end;display:block;width:1px;height:1px}.sp-module-content{flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;background:var(--sp-paper)}.sp-module-content>.sp-messages,.sp-module-content>.sp-settings{height:100%}.sp-messages{display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;overflow:hidden;background:var(--sp-paper)}.sp-conversations{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:2px 10px 14px;background:radial-gradient(130% 55% at 100% 0%,#f0eaff,#f0eaff00 55%),linear-gradient(180deg,#f8f5f1,#f3efe9)}.sp-conversation-section{display:flex;flex-direction:column}.sp-section-title{display:flex;align-items:center;gap:6px;margin:10px 6px 6px;padding:0;color:var(--sp-muted);font-size:11px;font-weight:700;line-height:1.4;letter-spacing:.1em}.sp-section-count{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:16px;padding:0 5px;border-radius:999px;background:#6c5ce71a;color:var(--sp-accent-ink);font-size:10px;font-weight:700;line-height:1;letter-spacing:0}.sp-section-empty{margin:2px 8px 10px;color:var(--sp-faint);font-size:12px;line-height:1.6}.sp-conversation{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 7px;padding:10px 11px;border:0;border-radius:17px;background:var(--sp-surface);color:var(--sp-ink);font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 1px 2px #241c420a,0 0 0 1px #241c4208;transition:transform .14s ease,box-shadow .14s ease,background .14s ease;-webkit-tap-highlight-color:transparent}.sp-conversation:hover{transform:translateY(-1px);background:#fff;box-shadow:0 5px 14px #241c4217,0 0 0 1px #6c5ce71a}.sp-conversation:active{transform:scale(.985)}.sp-conversation:focus-visible{outline:2px solid #7c6cf0;outline-offset:1px}.sp-conversation-main{flex:1 1 auto;display:flex;flex-direction:column;gap:3px;min-width:0}.sp-conversation-top{display:flex;align-items:center;gap:8px;min-width:0}.sp-conversation-name{flex:1 1 auto;min-width:0;overflow:hidden;color:var(--sp-ink);font-size:14px;font-weight:600;line-height:1.35;white-space:nowrap;text-overflow:ellipsis}.sp-conversation-time{flex-shrink:0;color:var(--sp-faint);font-size:10.5px;font-variant-numeric:tabular-nums;line-height:1.4}.sp-conversation-preview{display:block;overflow:hidden;color:var(--sp-muted);font-size:12px;line-height:1.45;white-space:nowrap;text-overflow:ellipsis}.sp-conversation-preview--empty{color:#b7b1c3}.sp-avatar{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;border-radius:50%;background:linear-gradient(145deg,#efeaff,#dcd1ff);color:#5847b5;font-weight:700;line-height:1;-webkit-user-select:none;user-select:none;box-shadow:inset 0 0 0 1px #ffffff8c}.sp-avatar--sm{width:28px;height:28px;font-size:12px}.sp-avatar--md{width:34px;height:34px;font-size:13px}.sp-avatar--lg{width:44px;height:44px;font-size:16px}.sp-avatar-img{display:block;width:100%;height:100%;object-fit:cover}.sp-avatar-initial{display:block;line-height:1}.sp-avatar--c0{background:linear-gradient(145deg,#efeaff,#dcd1ff);color:#5847b5}.sp-avatar--c1{background:linear-gradient(145deg,#fff0e6,#ffd8c2);color:#a35934}.sp-avatar--c2{background:linear-gradient(145deg,#e6f8ee,#c9efdc);color:#287354}.sp-avatar--c3{background:linear-gradient(145deg,#e8f3ff,#cfe4ff);color:#365f9e}.sp-avatar--c4{background:linear-gradient(145deg,#ffe9f1,#ffd2e2);color:#9c3e66}.sp-avatar--c5{background:linear-gradient(145deg,#fff6dd,#ffebba);color:#8e6a22}.sp-chat{display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;overflow:hidden;background:var(--sp-paper)}.sp-chat-header{flex-shrink:0;display:grid;grid-template-columns:84px minmax(0,1fr) 84px;align-items:center;gap:2px;min-height:48px;padding:5px 8px;background:#ffffffd1;border-bottom:1px solid var(--sp-line)}.sp-chat-back{justify-self:start;display:inline-flex;align-items:center;gap:2px;height:32px;margin:0;padding:0 9px 0 4px;border:0;border-radius:999px;background:transparent;color:var(--sp-accent-ink);font-family:inherit;font-size:12.5px;font-weight:600;line-height:1;white-space:nowrap;cursor:pointer;transition:background .15s ease}.sp-chat-back:hover{background:var(--sp-accent-soft)}.sp-chat-back>span{margin-top:-2px;font-size:19px;line-height:1}.sp-chat-identity{display:flex;align-items:center;justify-content:center;gap:7px;min-width:0}.sp-chat-identity-text{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.2}.sp-chat-name{display:block;max-width:140px;overflow:hidden;color:var(--sp-ink);font-size:13.5px;font-weight:700;white-space:nowrap;text-overflow:ellipsis}.sp-chat-kind{display:block;margin-top:2px;color:var(--sp-faint);font-size:9.5px;line-height:1.3;letter-spacing:.08em}.sp-chat-header-spacer{justify-self:end;display:block;width:1px;height:1px}.sp-chat-messages{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:12px;padding:14px 12px 10px;background:radial-gradient(140% 55% at 50% 0%,#fff,#fff0 55%),linear-gradient(180deg,#f7f4ef,#f3efe9)}.sp-chat-empty{display:flex;flex-direction:column;align-items:center;gap:7px;margin:auto 0;padding:24px 18px;text-align:center;color:var(--sp-muted);font-size:12.5px;line-height:1.6}.sp-chat-empty-icon{margin-bottom:2px;font-size:30px;line-height:1}.sp-chat-empty-title{margin:0;color:var(--sp-ink-soft);font-size:13.5px;font-weight:700}.sp-chat-empty-hint{max-width:248px;margin:0;color:var(--sp-faint);font-size:11.5px;overflow-wrap:anywhere}.sp-msg{display:flex;align-items:flex-start;gap:8px;width:100%;min-width:0;animation:sp-msg-in .18s ease-out both}.sp-msg--out{flex-direction:row-reverse}.sp-msg-main{display:flex;flex-direction:column;align-items:flex-start;min-width:0;max-width:calc(100% - 44px)}.sp-msg--out .sp-msg-main{align-items:flex-end}.sp-msg-meta{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin:0 3px 4px;color:var(--sp-faint);font-size:10.5px;line-height:1.3}.sp-msg--out .sp-msg-meta{justify-content:flex-end}.sp-msg-sender{color:#6b6385;font-size:11px;font-weight:700}.sp-msg-time{font-variant-numeric:tabular-nums;letter-spacing:.01em;white-space:nowrap}.sp-msg-status{color:var(--sp-accent-ink);font-weight:600}.sp-msg-bubble{max-width:100%;padding:8px 11px;border-radius:4px 16px 16px;background:var(--sp-surface);color:#2c2639;font-size:13.5px;line-height:1.52;text-align:left;box-shadow:0 1px 2px #241c420f,0 0 0 1px #241c4209;overflow-wrap:anywhere;word-break:break-word}.sp-msg-bubble--out{border-radius:16px 4px 16px 16px;background:linear-gradient(140deg,#7e6ef2,#6353db);color:#fff;box-shadow:0 4px 12px #6353db47}.sp-msg-text{white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}.sp-quote{display:flex;align-items:flex-start;gap:5px;margin-bottom:6px;padding:4px 8px;border-left:3px solid #a99bf5;border-radius:4px 8px 8px 4px;background:#6c5ce713;color:#655d82;font-size:11.5px;line-height:1.45;text-align:left;overflow-wrap:anywhere;word-break:break-word}.sp-quote-icon{flex-shrink:0;color:#8b7fe0;font-size:11px;line-height:1.5}.sp-quote-text{min-width:0}.sp-local-note{margin:4px 3px 0;color:var(--sp-faint);font-size:9.5px;line-height:1.4;letter-spacing:.02em;text-align:right}.sp-composer{flex-shrink:0;display:flex;flex-direction:column;gap:6px;padding:8px 10px 10px;background:#ffffffeb;border-top:1px solid var(--sp-line)}.sp-composer-row{display:flex;align-items:flex-end;gap:8px;width:100%;min-width:0}.sp-composer-input{flex:1 1 auto;min-width:0;height:38px;min-height:38px;max-height:96px;margin:0;padding:8px 13px;resize:none;border:1px solid var(--sp-line-strong);border-radius:19px;background:#f7f5f2;color:var(--sp-ink);font-family:inherit;font-size:13px;line-height:20px;outline:none;box-shadow:inset 0 1px 2px #241c4208;transition:border-color .15s ease,background .15s ease,box-shadow .15s ease}.sp-composer-input::placeholder{color:#b1aabf}.sp-composer-input:focus{border-color:#6c5ce799;background:#fff;box-shadow:0 0 0 3px #6c5ce71f}.sp-send{flex-shrink:0;height:38px;margin:0;padding:0 15px;border:0;border-radius:19px;background:linear-gradient(135deg,#7f70f2,#5c4cd8);color:#fff;font-family:inherit;font-size:13px;font-weight:700;line-height:1;letter-spacing:.02em;white-space:nowrap;cursor:pointer;box-shadow:0 4px 12px #5c4cd847;transition:transform .14s ease,opacity .14s ease,box-shadow .14s ease}.sp-send:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 6px 16px #5c4cd857}.sp-send:active:not(:disabled){transform:scale(.96)}.sp-send:disabled{opacity:.42;cursor:default;box-shadow:none}.sp-composer-error{padding:6px 10px;border-radius:10px;background:var(--sp-danger-bg);color:var(--sp-danger);font-size:11.5px;line-height:1.45;overflow-wrap:anywhere}.sp-settings{display:flex;flex-direction:column;gap:10px;height:100%;min-height:0;padding:6px 12px 20px;overflow-y:auto;overflow-x:hidden;background:linear-gradient(180deg,#faf8f5,#f5f1ec);color:var(--sp-ink)}.sp-settings-section{flex-shrink:0;padding:12px 12px 10px;border-radius:18px;background:var(--sp-surface);box-shadow:0 1px 3px #241c420a,0 0 0 1px #241c4208}.sp-settings-heading{margin:0 2px 3px;padding:0;color:var(--sp-ink);font-size:13.5px;font-weight:800;line-height:1.4;letter-spacing:.01em}.sp-settings-desc{margin:0 2px 8px;color:var(--sp-muted);font-size:11.5px;line-height:1.55}.sp-toggle-list{display:flex;flex-direction:column}.sp-toggle-row{display:flex;align-items:center;gap:9px;min-height:41px;padding:4px;border-radius:12px;cursor:pointer;transition:background .14s ease}.sp-toggle-row:hover{background:#faf8ff}.sp-toggle-row+.sp-toggle-row{box-shadow:inset 0 1px #2824350e}.sp-toggle-icon{flex-shrink:0;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:linear-gradient(145deg,#f7f4ff,#eee9ff);font-size:15px;line-height:1}.sp-toggle-label{flex:1 1 auto;min-width:0;overflow:hidden;color:#373148;font-size:13px;font-weight:600;line-height:1.4;white-space:nowrap;text-overflow:ellipsis}.sp-toggle-input{flex-shrink:0;width:18px;height:18px;margin:0 4px 0 0;padding:0;accent-color:var(--sp-accent);cursor:pointer}.sp-settings-hint{margin:8px 2px 0;color:var(--sp-faint);font-size:10.5px;line-height:1.5}.sp-stat-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.sp-stat{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px 8px;border:1px solid rgba(40,36,53,.05);border-radius:13px;background:#faf8f5;text-align:center}.sp-stat-icon{font-size:15px;line-height:1.25}.sp-stat-value{color:var(--sp-ink);font-size:17px;font-weight:800;line-height:1.25;font-variant-numeric:tabular-nums}.sp-stat-label{color:var(--sp-muted);font-size:10.5px;line-height:1.4}.sp-settings-footer{flex-shrink:0;display:flex;flex-direction:column;gap:4px;padding:4px 6px 6px;text-align:center}.sp-version{margin:0;color:#5b5470;font-size:12px;font-weight:700;line-height:1.5;letter-spacing:.03em}.sp-settings-foot-note{margin:0;color:var(--sp-faint);font-size:10.5px;line-height:1.55}.sp-phone ::-webkit-scrollbar{width:5px;height:5px}.sp-phone ::-webkit-scrollbar-thumb{border-radius:999px;background:#463c642e}.sp-phone ::-webkit-scrollbar-track{background:transparent}.sp-phone *{scrollbar-width:thin;scrollbar-color:rgba(70,60,100,.22) transparent}@keyframes sp-phone-in{0%{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes sp-msg-in{0%{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}@media(max-width:380px){:host{right:8px!important;bottom:8px!important;width:calc(100vw - 16px)!important;height:min(640px,calc(100vh - 16px))!important;height:min(640px,calc(100dvh - 16px))!important}}@media(max-height:560px){.sp-home-head{padding-bottom:6px}.sp-home-title{font-size:18px}.sp-app-icon{width:48px;height:48px;font-size:23px;border-radius:16px}.sp-home-foot{padding-top:8px}}@media(prefers-reduced-motion:reduce){.sp-phone,.sp-msg{animation:none}.sp-phone *,.sp-fab{transition-duration:.001ms!important}}', ir = "smallphone-root", Jm = 100, qt = globalThis;
let It = !1, yi = null;
function Xm(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function Qm() {
  for (; !It; ) {
    if (Oi()) return !0;
    await Xm(Jm);
  }
  return !1;
}
async function Zm() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function qi() {
  if (It) return;
  It = !0, typeof window < "u" && window.removeEventListener("pagehide", Ga);
  const e = yi;
  yi = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  qt.__smallphone2Dispose === qi && delete qt.__smallphone2Dispose;
}
function Ga() {
  qi();
}
async function ex() {
  var u;
  if (await Zm(), !await Qm() || It || typeof document > "u" || !document.body) return;
  (u = document.getElementById(ir)) == null || u.remove();
  const t = document.createElement("div");
  t.id = ir, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = t.attachShadow({ mode: "open" }), s = document.createElement("style");
  s.setAttribute("data-sp-inline-style", ""), s.textContent = Gm, n.appendChild(s);
  const i = document.createElement("div");
  i.setAttribute("data-sp-mount", ""), n.appendChild(i);
  const o = kf(Wm);
  o.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, o.mount(i);
  let r = null, a = null, l = null;
  const f = [], d = () => {
    if (It) return;
    const h = () => {
      var M;
      if (It) return;
      const m = An(), k = (m == null ? void 0 : m.avatar) ?? null, $ = ((M = E.character) == null ? void 0 : M.avatar) ?? null;
      k !== $ && _a(m).then(() => {
        It || oi();
      }).catch((R) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", R);
      });
    };
    for (const m of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(Mn(m, h));
      } catch (k) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${m}：`, k);
      }
    oi(), r = Tp();
    try {
      l = qa();
    } catch (m) {
      console.warn("[小手机] 安装提示词注入失败：", m);
    }
  };
  a = jp(), wa().then(() => {
    d();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h), d();
  }), yi = () => {
    r == null || r(), r = null, a == null || a(), a = null;
    try {
      mi(), l = null;
    } catch (h) {
      console.warn("[小手机] 卸载提示词注入失败：", h);
    }
    for (const h of f.splice(0))
      try {
        h();
      } catch (m) {
        console.warn("[小手机] 取消酒馆事件订阅失败：", m);
      }
    try {
      o.unmount();
    } catch (h) {
      console.warn("[小手机] 卸载 Vue 界面失败：", h);
    }
    try {
      ws();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    Jf(), t.remove();
  };
}
var or;
if (typeof document < "u" && typeof window < "u") {
  try {
    (or = qt.__smallphone2Dispose) == null || or.call(qt);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  qt.__smallphone2Dispose = qi, window.addEventListener("pagehide", Ga), ex();
}
