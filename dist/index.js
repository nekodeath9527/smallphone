const Xt = globalThis;
typeof Xt.process > "u" ? Xt.process = { env: { NODE_ENV: "production" } } : Xt.process.env === void 0 ? Xt.process.env = { NODE_ENV: "production" } : Xt.process.env.NODE_ENV === void 0 && (Xt.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Bs(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ce = {}, Bt = [], ft = () => {
}, Si = () => !1, Ao = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Co = (e) => e.startsWith("onUpdate:"), _e = Object.assign, Vs = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, _l = Object.prototype.hasOwnProperty, ee = (e, t) => _l.call(e, t), U = Array.isArray, Tt = (e) => cn(e) === "[object Map]", fo = (e) => cn(e) === "[object Set]", gr = (e) => cn(e) === "[object Date]", K = (e) => typeof e == "function", ge = (e) => typeof e == "string", dt = (e) => typeof e == "symbol", se = (e) => e !== null && typeof e == "object", Ei = (e) => (se(e) || K(e)) && K(e.then) && K(e.catch), Ai = Object.prototype.toString, cn = (e) => Ai.call(e), kl = (e) => cn(e).slice(8, -1), Ci = (e) => cn(e) === "[object Object]", Us = (e) => ge(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, bn = /* @__PURE__ */ Bs(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), $l = 1e4, Mo = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > $l && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, Sl = /-\w/g, je = /* @__PURE__ */ Mo((e) => e.replace(Sl, (t) => t.slice(1).toUpperCase())), El = /\B([A-Z])/g, Wt = /* @__PURE__ */ Mo(
  (e) => e.replace(El, "-$1").toLowerCase()
), To = /* @__PURE__ */ Mo((e) => e.charAt(0).toUpperCase() + e.slice(1)), Uo = /* @__PURE__ */ Mo((e) => e ? `on${To(e)}` : ""), ct = (e, t) => !Object.is(e, t), to = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Mi = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, qs = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let xr;
const zo = () => xr || (xr = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function ze(e) {
  if (U(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = ge(o) ? Tl(o) : ze(o);
      if (s)
        for (const r in s)
          t[r] = s[r];
    }
    return t;
  } else if (ge(e) || se(e))
    return e;
}
const Al = /;(?![^(]*\))/g, Cl = /:([^]+)/, Ml = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Tl(e) {
  const t = {};
  return e.replace(Ml, (n) => n.startsWith("/*") ? "" : n).split(Al).forEach((n) => {
    if (n) {
      const o = n.split(Cl);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function $e(e) {
  let t = "";
  if (ge(e))
    t = e;
  else if (U(e))
    for (let n = 0; n < e.length; n++) {
      const o = $e(e[n]);
      o && (t += o + " ");
    }
  else if (se(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const zl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Nl = /* @__PURE__ */ Bs(zl);
function Ti(e) {
  return !!e || e === "";
}
function Il(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = No(e[s], t[s], n);
  return o;
}
function mr(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), s = new Uint8Array(o.length);
  for (const r of e) {
    let i = -1;
    for (let a = 0; a < o.length; a++)
      if (!s[a] && No(r, o[a], n)) {
        i = a;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function Ol(e, t, n) {
  let o = Tt(e), s = Tt(t);
  if (o || s || (o = fo(e), s = fo(t), o || s))
    return o && s ? mr(e, t, n) : !1;
  const r = Object.keys(e).length, i = Object.keys(t).length;
  if (r !== i)
    return !1;
  for (const a in e) {
    const l = ee(e, a), f = ee(t, a);
    if (l && !f || !l && f || !No(e[a], t[a], n))
      return !1;
  }
  return br(e) === br(t);
}
function yr(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, r] = n;
  if (s.has(e) || r.has(t))
    return s.get(e) === t && r.get(t) === e;
  s.set(e, t), r.set(t, e);
  const i = o(e, t, n);
  return s.delete(e), r.delete(t), i;
}
function No(e, t, n) {
  if (e === t) return !0;
  let o = gr(e), s = gr(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = dt(e), s = dt(t), o || s ? e === t : (o = U(e), s = U(t), o || s ? o && s ? yr(e, t, n, Il) : !1 : (o = se(e), s = se(t), o || s ? !o || !s ? !1 : yr(e, t, n, Ol) : String(e) === String(t))));
}
function br(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? cn(e) : String(e);
}
const zi = (e) => !!(e && e.__v_isRef === !0), A = (e) => ge(e) ? e : e == null ? "" : U(e) || se(e) && (e.toString === Ai || !K(e.toString)) ? zi(e) ? A(e.value) : JSON.stringify(e, Ni, 2) : String(e), Ni = (e, t) => zi(t) ? Ni(e, t.value) : Tt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], r) => (n[qo(o, r) + " =>"] = s, n),
    {}
  )
} : fo(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => qo(n))
} : dt(t) ? qo(t) : se(t) && !U(t) && !Ci(t) ? String(t) : t, qo = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    dt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ve;
class Ii {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && ve && (ve.active ? (this.parent = ve, this.index = (ve.scopes || (ve.scopes = [])).push(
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
      const n = ve;
      try {
        return ve = this, t();
      } finally {
        ve = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = ve, ve = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (ve === this)
        ve = this.prevScope;
      else {
        let t = ve;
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
function Oi() {
  return ve;
}
function Rl(e, t = !1) {
  ve && (ve.active ? ve.cleanups.push(e) : e());
}
let pe;
const Yo = /* @__PURE__ */ new WeakSet();
class Ri {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ve && (ve.active ? ve.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Yo.has(this) && (Yo.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Pi(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, vr(this), Di(this);
    const t = pe, n = Qe;
    pe = this, Qe = !0;
    try {
      return this.fn();
    } finally {
      Li(this), pe = t, Qe = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Ws(t);
      this.deps = this.depsTail = void 0, vr(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Yo.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    as(this) && this.run();
  }
  get dirty() {
    return as(this);
  }
}
let ji = 0, vn, wn;
function Pi(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = wn, wn = e;
    return;
  }
  e.next = vn, vn = e;
}
function Ys() {
  ji++;
}
function Ks() {
  if (--ji > 0)
    return;
  if (wn) {
    let t = wn;
    for (wn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; vn; ) {
    let t = vn;
    for (vn = void 0; t; ) {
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
function Di(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Li(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), Ws(o), jl(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function as(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Fi(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Fi(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Nn) || (e.globalVersion = Nn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !as(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = pe, o = Qe;
  pe = e, Qe = !0;
  try {
    Di(e);
    const s = e.fn(e._value);
    (t.version === 0 || ct(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    pe = n, Qe = o, Li(e), e.flags &= -3;
  }
}
function Ws(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let r = n.computed.deps; r; r = r.nextDep)
      Ws(r, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function jl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Qe = !0;
const Hi = [];
function ut() {
  Hi.push(Qe), Qe = !1;
}
function ht() {
  const e = Hi.pop();
  Qe = e === void 0 ? !0 : e;
}
function vr(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = pe;
    pe = void 0;
    try {
      t();
    } finally {
      pe = n;
    }
  }
}
let Nn = 0;
class Pl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Gs {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!pe || !Qe || pe === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== pe)
      n = this.activeLink = new Pl(pe, this), pe.deps ? (n.prevDep = pe.depsTail, pe.depsTail.nextDep = n, pe.depsTail = n) : pe.deps = pe.depsTail = n, Bi(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = pe.depsTail, n.nextDep = void 0, pe.depsTail.nextDep = n, pe.depsTail = n, pe.deps === n && (pe.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, Nn++, this.notify(t);
  }
  notify(t) {
    Ys();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Ks();
    }
  }
}
function Bi(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        Bi(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const ls = /* @__PURE__ */ new WeakMap(), qt = /* @__PURE__ */ Symbol(
  ""
), cs = /* @__PURE__ */ Symbol(
  ""
), sn = /* @__PURE__ */ Symbol(
  ""
);
function Ae(e, t, n) {
  if (Qe && pe) {
    let o = ls.get(e);
    o || ls.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new Gs()), s.map = o, s.key = n), s.track();
  }
}
function wt(e, t, n, o, s, r) {
  const i = ls.get(e);
  if (!i) {
    Nn++;
    return;
  }
  const a = (l) => {
    l && l.trigger();
  };
  if (Ys(), t === "clear")
    i.forEach(a);
  else {
    const l = U(e), f = l && Us(n);
    if (l && n === "length") {
      const p = Number(o);
      i.forEach((d, h) => {
        (h === "length" || h === sn || !dt(h) && h >= p) && a(d);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), f && a(i.get(sn)), t) {
        case "add":
          l ? f && a(i.get("length")) : (a(i.get(qt)), Tt(e) && a(i.get(cs)));
          break;
        case "delete":
          l || (a(i.get(qt)), Tt(e) && a(i.get(cs)));
          break;
        case "set":
          Tt(e) && a(i.get(qt));
          break;
      }
  }
  Ks();
}
function Qt(e) {
  const t = /* @__PURE__ */ Q(e);
  return t === e || (Ae(t, "iterate", sn), /* @__PURE__ */ Ve(e)) ? t : /* @__PURE__ */ Ze(e) ? /* @__PURE__ */ $t(e) ? t.map((n) => It(qe(n))) : t.map(It) : t.map(qe);
}
function Io(e) {
  return Ae(e = /* @__PURE__ */ Q(e), "iterate", sn), e;
}
const Dl = (e) => It(qe(e));
function vt(e) {
  return /* @__PURE__ */ Ze(e) ? /* @__PURE__ */ $t(e) ? Dl : It : qe;
}
const Ll = {
  __proto__: null,
  [Symbol.iterator]() {
    return Ko(this, Symbol.iterator, vt(this));
  },
  concat(...e) {
    return Qt(this).concat(
      ...e.map((t) => U(t) ? Qt(t) : t)
    );
  },
  entries() {
    const e = vt(this);
    return Ko(this, "entries", (t) => (t[1] = e(t[1]), t));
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
    return Wo(this, "includes", e);
  },
  indexOf(...e) {
    return Wo(this, "indexOf", e);
  },
  join(e) {
    return Qt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Wo(this, "lastIndexOf", e);
  },
  map(e, t) {
    return yt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return un(this, "pop");
  },
  push(...e) {
    return un(this, "push", e);
  },
  reduce(e, ...t) {
    return _r(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return _r(this, "reduceRight", e, t);
  },
  shift() {
    return un(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return yt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return un(this, "splice", e);
  },
  toReversed() {
    return Qt(this).toReversed();
  },
  toSorted(e) {
    return Qt(this).toSorted(e);
  },
  toSpliced(...e) {
    return Qt(this).toSpliced(...e);
  },
  unshift(...e) {
    return un(this, "unshift", e);
  },
  values() {
    return Ko(this, "values", vt(this));
  }
};
function Ko(e, t, n) {
  const o = Io(e), s = o[t], r = s.call(o);
  if (o !== e && !/* @__PURE__ */ Ve(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(r));
      return i.next = () => wr(r.next(), n), s !== Vi[t] && Object.defineProperties(i, {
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
    r._next = r.next, r.next = () => wr(r._next(), n);
  }
  return r;
}
function wr(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Vi = Array.prototype;
function yt(e, t, n, o, s, r) {
  const i = Io(e), a = i !== e && !/* @__PURE__ */ Ve(e), l = i[t];
  if (l !== Vi[t]) {
    const d = l.apply(e, r);
    return a ? qe(d) : d;
  }
  let f = n;
  if (i !== e)
    if (a) {
      const d = vt(e);
      f = function(h, x) {
        return n.call(this, d(h), x, e);
      };
    } else n.length > 2 && (f = function(d, h) {
      return n.call(this, d, h, e);
    });
  const p = l.call(i, f, o);
  return a && s ? s(p) : p;
}
function _r(e, t, n, o) {
  const s = Io(e), r = s !== e && !/* @__PURE__ */ Ve(e);
  let i = n, a = !1;
  if (s !== e)
    if (r) {
      const f = vt(e);
      a = o.length === 0, i = function(p, d, h) {
        return a && (a = !1, p = f(p)), n.call(this, p, f(d), h, e);
      };
    } else n.length > 3 && (i = function(f, p, d) {
      return n.call(this, f, p, d, e);
    });
  const l = s[t](i, ...o);
  return a ? vt(e)(l) : l;
}
function Wo(e, t, n) {
  const o = /* @__PURE__ */ Q(e);
  Ae(o, "iterate", sn);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ Qs(n[0]) ? (n[0] = /* @__PURE__ */ Q(n[0]), o[t](...n)) : s;
}
function un(e, t, n = []) {
  ut(), Ys();
  const o = (/* @__PURE__ */ Q(e))[t].apply(e, n);
  return Ks(), ht(), o;
}
const Fl = /* @__PURE__ */ Bs("__proto__,__v_isRef,__isVue"), Ui = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(dt)
);
function Hl(e) {
  dt(e) || (e = String(e));
  const t = /* @__PURE__ */ Q(this);
  return Ae(t, "has", e), t.hasOwnProperty(e);
}
class qi {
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
      return o === (s ? r ? Xl : Gi : r ? Wi : Ki).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = U(t);
    if (!s) {
      let l;
      if (i && (l = Ll[n]))
        return l;
      if (n === "hasOwnProperty")
        return Hl;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Me(t) ? t : o
    );
    if ((dt(n) ? Ui.has(n) : Fl(n)) || (s || Ae(t, "get", n), r))
      return a;
    if (/* @__PURE__ */ Me(a)) {
      const l = i && Us(n) ? a : a.value;
      return s && se(l) ? /* @__PURE__ */ ps(l) : l;
    }
    return se(a) ? s ? /* @__PURE__ */ ps(a) : /* @__PURE__ */ Fn(a) : a;
  }
}
class Yi extends qi {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let r = t[n];
    const i = U(t) && Us(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ Ze(r);
      if (!/* @__PURE__ */ Ve(o) && !/* @__PURE__ */ Ze(o) && (r = /* @__PURE__ */ Q(r), o = /* @__PURE__ */ Q(o)), !i && /* @__PURE__ */ Me(r) && !/* @__PURE__ */ Me(o))
        return f || (r.value = o), !0;
    }
    const a = i ? Number(n) < t.length : ee(t, n), l = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ Me(t) ? t : s
    );
    return t === /* @__PURE__ */ Q(s) && l && (a ? ct(o, r) && wt(t, "set", n, o) : wt(t, "add", n, o)), l;
  }
  deleteProperty(t, n) {
    const o = ee(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && wt(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!dt(n) || !Ui.has(n)) && Ae(t, "has", n), o;
  }
  ownKeys(t) {
    return Ae(
      t,
      "iterate",
      U(t) ? "length" : qt
    ), Reflect.ownKeys(t);
  }
}
class Bl extends qi {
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
const Vl = /* @__PURE__ */ new Yi(), Ul = /* @__PURE__ */ new Bl(), ql = /* @__PURE__ */ new Yi(!0);
const fs = (e) => e, Yn = (e) => Reflect.getPrototypeOf(e);
function Yl(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, r = /* @__PURE__ */ Q(s), i = Tt(r), a = e === "entries" || e === Symbol.iterator && i, l = e === "keys" && i, f = s[e](...o), p = n ? fs : t ? It : qe;
    return !t && Ae(
      r,
      "iterate",
      l ? cs : qt
    ), _e(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: d, done: h } = f.next();
          return h ? { value: d, done: h } : {
            value: a ? [p(d[0]), p(d[1])] : p(d),
            done: h
          };
        }
      }
    );
  };
}
function Kn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Kl(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ Q(r), a = /* @__PURE__ */ Q(s);
      e || (ct(s, a) && Ae(i, "get", s), Ae(i, "get", a));
      const { has: l } = Yn(i), f = t ? fs : e ? It : qe;
      if (l.call(i, s))
        return f(r.get(s));
      if (l.call(i, a))
        return f(r.get(a));
      r !== i && r.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Ae(/* @__PURE__ */ Q(s), "iterate", qt), s.size;
    },
    has(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ Q(r), a = /* @__PURE__ */ Q(s);
      return e || (ct(s, a) && Ae(i, "has", s), Ae(i, "has", a)), s === a ? r.has(s) : r.has(s) || r.has(a);
    },
    forEach(s, r) {
      const i = this, a = i.__v_raw, l = /* @__PURE__ */ Q(a), f = t ? fs : e ? It : qe;
      return !e && Ae(l, "iterate", qt), a.forEach((p, d) => s.call(r, f(p), f(d), i));
    }
  };
  return _e(
    n,
    e ? {
      add: Kn("add"),
      set: Kn("set"),
      delete: Kn("delete"),
      clear: Kn("clear")
    } : {
      add(s) {
        const r = /* @__PURE__ */ Q(this), i = Yn(r), a = /* @__PURE__ */ Q(s), l = !t && !/* @__PURE__ */ Ve(s) && !/* @__PURE__ */ Ze(s) ? a : s;
        return i.has.call(r, l) || ct(s, l) && i.has.call(r, s) || ct(a, l) && i.has.call(r, a) || (r.add(l), wt(r, "add", l, l)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ Ve(r) && !/* @__PURE__ */ Ze(r) && (r = /* @__PURE__ */ Q(r));
        const i = /* @__PURE__ */ Q(this), { has: a, get: l } = Yn(i);
        let f = a.call(i, s);
        f || (s = /* @__PURE__ */ Q(s), f = a.call(i, s));
        const p = l.call(i, s);
        return i.set(s, r), f ? ct(r, p) && wt(i, "set", s, r) : wt(i, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ Q(this), { has: i, get: a } = Yn(r);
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
    n[s] = Yl(s, e, t);
  }), n;
}
function Js(e, t) {
  const n = Kl(e, t);
  return (o, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    ee(n, s) && s in o ? n : o,
    s,
    r
  );
}
const Wl = {
  get: /* @__PURE__ */ Js(!1, !1)
}, Gl = {
  get: /* @__PURE__ */ Js(!1, !0)
}, Jl = {
  get: /* @__PURE__ */ Js(!0, !1)
};
const Ki = /* @__PURE__ */ new WeakMap(), Wi = /* @__PURE__ */ new WeakMap(), Gi = /* @__PURE__ */ new WeakMap(), Xl = /* @__PURE__ */ new WeakMap();
function Ql(e) {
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
function Fn(e) {
  return /* @__PURE__ */ Ze(e) ? e : Xs(
    e,
    !1,
    Vl,
    Wl,
    Ki
  );
}
// @__NO_SIDE_EFFECTS__
function Zl(e) {
  return Xs(
    e,
    !1,
    ql,
    Gl,
    Wi
  );
}
// @__NO_SIDE_EFFECTS__
function ps(e) {
  return Xs(
    e,
    !0,
    Ul,
    Jl,
    Gi
  );
}
function Xs(e, t, n, o, s) {
  if (!se(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = s.get(e);
  if (r)
    return r;
  const i = Ql(kl(e));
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
  return /* @__PURE__ */ Ze(e) ? /* @__PURE__ */ $t(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ze(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ve(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Qs(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Q(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Q(t) : e;
}
function ec(e) {
  return !ee(e, "__v_skip") && Object.isExtensible(e) && Mi(e, "__v_skip", !0), e;
}
const qe = (e) => se(e) ? /* @__PURE__ */ Fn(e) : e, It = (e) => se(e) ? /* @__PURE__ */ ps(e) : e;
// @__NO_SIDE_EFFECTS__
function Me(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function we(e) {
  return tc(e, !1);
}
function tc(e, t) {
  return /* @__PURE__ */ Me(e) ? e : new nc(e, t);
}
class nc {
  constructor(t, n) {
    this.dep = new Gs(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Q(t), this._value = n ? t : qe(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Ve(t) || /* @__PURE__ */ Ze(t);
    t = o ? t : /* @__PURE__ */ Q(t), ct(t, n) && (this._rawValue = t, this._value = o ? t : qe(t), this.dep.trigger());
  }
}
function oe(e) {
  return /* @__PURE__ */ Me(e) ? e.value : e;
}
const oc = {
  get: (e, t, n) => t === "__v_raw" ? e : oe(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ Me(s) && !/* @__PURE__ */ Me(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function Ji(e) {
  return /* @__PURE__ */ $t(e) ? e : new Proxy(e, oc);
}
class sc {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Gs(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Nn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    pe !== this)
      return Pi(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Fi(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function rc(e, t, n = !1) {
  let o, s;
  return K(e) ? o = e : (o = e.get, s = e.set), new sc(o, s, n);
}
const Wn = {}, po = /* @__PURE__ */ new WeakMap();
let Ft;
function ic(e, t = !1, n = Ft) {
  if (n) {
    let o = po.get(n);
    o || po.set(n, o = []), o.push(e);
  }
}
function ac(e, t, n = ce) {
  const { immediate: o, deep: s, once: r, scheduler: i, augmentJob: a, call: l, onStop: f } = n, p = (H) => s ? H : /* @__PURE__ */ Ve(H) || s === !1 || s === 0 ? rt(H, 1) : rt(H);
  let d, h, x, b, _ = !1, C = !1;
  if (/* @__PURE__ */ Me(e) ? (h = () => e.value, _ = /* @__PURE__ */ Ve(e)) : /* @__PURE__ */ $t(e) ? (h = () => p(e), _ = !0) : U(e) ? (C = !0, _ = e.some((H) => /* @__PURE__ */ $t(H) || /* @__PURE__ */ Ve(H)), h = () => e.map((H) => {
    if (/* @__PURE__ */ Me(H))
      return H.value;
    if (/* @__PURE__ */ $t(H))
      return p(H);
    if (K(H))
      return l ? l(H, 2) : H();
  })) : K(e) ? t ? h = l ? () => l(e, 2) : e : h = () => {
    if (x) {
      ut();
      try {
        x();
      } finally {
        ht();
      }
    }
    const H = Ft;
    Ft = d;
    try {
      return l ? l(e, 3, [b]) : e(b);
    } finally {
      Ft = H;
    }
  } : h = ft, t && s) {
    const H = h, X = s === !0 ? 1 / 0 : s;
    h = () => rt(H(), C ? X + 1 : X);
  }
  const P = Oi(), D = () => {
    d.stop(), P && P.active && Vs(P.effects, d);
  };
  let B = !1;
  if (r && t) {
    const H = t;
    t = (...X) => {
      B = !0;
      try {
        return H(...X);
      } finally {
        D();
      }
    };
  }
  let q = C ? new Array(e.length).fill(Wn) : Wn;
  const te = (H) => {
    if (!(B || !(d.flags & 1) || !d.dirty && !H))
      if (t) {
        const X = d.run();
        if (H || s || _ || (C ? X.some((ne, me) => ct(ne, q[me])) : ct(X, q))) {
          const ne = Ft;
          ut();
          try {
            x && x(), Ft = d;
            const me = [
              X,
              // pass undefined as the old value when it's changed for the first time
              q === Wn ? void 0 : C && q[0] === Wn ? [] : q,
              b
            ];
            q = X, l ? l(t, 3, me) : (
              // @ts-expect-error
              t(...me)
            );
          } finally {
            Ft = ne, ht();
          }
        }
      } else
        d.run();
  };
  return a && a(te), d = new Ri(h), d.scheduler = i ? () => i(te, !1) : te, b = (H) => ic(H, !1, d), x = d.onStop = () => {
    const H = po.get(d);
    if (H) {
      if (l)
        l(H, 4);
      else
        for (const X of H) X();
      po.delete(d);
    }
  }, f && (d.onStop = () => {
    x(), f();
  }), t ? o ? te(!0) : q = d.run() : i ? i(te.bind(null, !0), !0) : d.run(), D.pause = d.pause.bind(d), D.resume = d.resume.bind(d), D.stop = D, D;
}
function rt(e, t = 1 / 0, n) {
  if (t <= 0 || !se(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Me(e))
    rt(e.value, t, n);
  else if (U(e))
    if (/* @__PURE__ */ $t(e) && !/* @__PURE__ */ Ze(e) && !/* @__PURE__ */ Ve(e)) {
      const o = /* @__PURE__ */ Q(e);
      Ae(o, "iterate", sn);
      for (let s = 0; s < o.length; s++) {
        const r = o[s];
        rt(/* @__PURE__ */ Me(r) ? r : qe(r), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        rt(e[o], t, n);
  else if (fo(e) || Tt(e))
    e.forEach((o) => {
      rt(o, t, n);
    });
  else if (Ci(e)) {
    for (const s in e)
      rt(e[s], t, n);
    const o = /* @__PURE__ */ Q(e);
    for (const s of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, s) && rt(e[s], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Hn(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (s) {
    Oo(s, t, n);
  }
}
function et(e, t, n, o) {
  if (K(e)) {
    const s = Hn(e, t, n, o);
    return s && Ei(s) && s.catch((r) => {
      Oo(r, t, n, void 0, !0);
    }), s;
  }
  if (U(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(et(e[r], t, n, o));
    return s;
  }
}
function Oo(e, t, n, o = !0, s = !1) {
  const r = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: a } = t && t.appContext.config || ce;
  if (t) {
    let l = t.parent;
    const f = t.proxy, p = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const d = l.ec;
      if (d && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || l.scope.active)) {
        for (let h = 0; h < d.length; h++)
          if (d[h](e, f, p) === !1)
            return;
      }
      l = l.parent;
    }
    if (i) {
      ut(), Hn(i, null, 10, [
        e,
        f,
        p
      ]), ht();
      return;
    }
  }
  lc(e, n, r, o, a);
}
function lc(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Re = [];
let Xe = -1;
const it = [];
let At = null, Zt = 0;
const Xi = /* @__PURE__ */ Promise.resolve();
let uo = null;
function xn(e) {
  const t = uo || Xi;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function cc(e) {
  let t = Xe + 1, n = Re.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = Re[o], r = In(s);
    r < e || r === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function Zs(e) {
  if (!(e.flags & 1)) {
    const t = In(e), n = Re[Re.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= In(n) ? Re.push(e) : Re.splice(cc(t), 0, e), e.flags |= 1, Qi();
  }
}
function Qi() {
  uo || (uo = Xi.then(ta));
}
function fc(e) {
  if (!U(e))
    At && e.id === -1 ? At.splice(Zt + 1, 0, e) : e.flags & 1 || (it.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      it.push(e[t]);
  Qi();
}
function Zi(e, t, n, o = Xe + 1) {
  for (; o < Re.length; o++) {
    const s = Re[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Re.splice(o, 1), o = e ? o - 1 : Xe, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function ea(e, t, n = 0) {
  if (it.length) {
    let o = it, s = 0;
    if (t) {
      o = [];
      for (let i = 0; i < it.length; i++) {
        const a = it[i];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? it[s++] = a : o.push(a);
      }
    }
    const r = [...new Set(o)].sort((i, a) => In(i) - In(a));
    if (it.length = s, At) {
      for (let i = 0; i < r.length; i++)
        At.push(r[i]);
      return;
    }
    for (At = r, Zt = 0; Zt < At.length; Zt++) {
      const i = At[Zt];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    At = null, Zt = 0;
  }
}
let Go = !1;
function pc(e, t) {
  if (Go) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(it);
  e(), Go = !0;
  try {
    Zi(void 0, t), ea(void 0, n, t);
  } finally {
    Go = !1;
  }
}
const In = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function ta(e) {
  try {
    for (Xe = 0; Xe < Re.length; Xe++) {
      const t = Re[Xe];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Hn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Xe < Re.length; Xe++) {
      const t = Re[Xe];
      t && (t.flags &= -2);
    }
    Xe = -1, Re.length = 0, ea(), uo = null, (Re.length || it.length) && ta();
  }
}
let He = null, na = null;
function ho(e) {
  const t = He;
  return He = e, na = e && e.type.__scopeId || null, t;
}
function dc(e, t = He, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && mo(-1);
    const r = ho(t), i = Yt.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let l = Yt.length; l > i; l--) Ca();
      ho(r), o._d && mo(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function oa(e, t) {
  if (He === null)
    return e;
  const n = Lo(He), o = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    const r = t[s];
    let i = r[0];
    const a = r[1], l = r[2], f = r[3] === void 0 ? ce : r[3];
    i && (K(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && rt(a), o.push({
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
    i ? l.oldValue = i[a].value : o === "mounted" && l.oldValue !== void 0 && (l = _e({}, l, { oldValue: void 0 }));
    let f = l.dir[o];
    f && (ut(), et(f, n, 8, [
      e.el,
      l,
      s,
      t
    ]), ht());
  }
}
function uc(e, t) {
  if (Te) {
    let n = Te.provides;
    const o = Te.parent && Te.parent.provides;
    o === n && (n = Te.provides = Object.create(o)), n[e] = t;
  }
}
function no(e, t, n = !1) {
  const o = df();
  if (o || nn) {
    let s = nn ? nn._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && K(t) ? t.call(o && o.proxy) : t;
  }
}
const hc = /* @__PURE__ */ Symbol.for("v-scx"), gc = () => no(hc);
function Ue(e, t, n) {
  return sa(e, t, n);
}
function sa(e, t, n = ce) {
  const { immediate: o, deep: s, flush: r, once: i } = n, a = _e({}, n), l = t && o || !t && r !== "post";
  let f;
  if (Dn) {
    if (r === "sync") {
      const b = gc();
      f = b.__watcherHandles || (b.__watcherHandles = []);
    } else if (!l) {
      const b = () => {
      };
      return b.stop = ft, b.resume = ft, b.pause = ft, b;
    }
  }
  let p = Te, d;
  if (p && Oi() !== p.scope)
    if (p.scope.active) {
      const b = p.scope.run(() => new Ii());
      b.run(
        () => Rl(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              p = null, d && (d.i = null);
            })
          )
        )
      ), a.onStop = () => b.stop();
    } else
      p = null;
  a.call = (b, _, C) => et(b, p, _, C);
  let h = !1;
  r === "post" ? a.scheduler = (b) => {
    b.i = p, Oe(b, p && p.suspense);
  } : r !== "sync" && (h = !0, a.scheduler = (b, _) => {
    _ ? b() : Zs(b);
  }), a.augmentJob = (b) => {
    d = b, t && (b.flags |= 4), h && (b.flags |= 2, p && (b.id = p.uid, b.i = p));
  };
  const x = ac(e, t, a);
  return Dn && (f ? f.push(x) : l && x()), x;
}
function xc(e, t, n) {
  const o = this.proxy, s = ge(e) ? e.includes(".") ? ra(o, e) : () => o[e] : e.bind(o, o);
  let r;
  K(t) ? r = t : (r = t.handler, n = t);
  const i = Vn(this), a = sa(s, r.bind(o), n);
  return i(), a;
}
function ra(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const mc = /* @__PURE__ */ Symbol("_vte"), Ro = (e) => e.__isTeleport, Jo = /* @__PURE__ */ Symbol("_leaveCb");
function yc(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== tt) {
        t = n;
        break;
      }
  }
  return t;
}
function ia(e) {
  if (!er(e))
    return Ro(e.type) && e.children ? yc(e.children) : e;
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
function _n(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    _n(
      Ro(n.type) && ia(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && _n(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === V && U(e.children)) {
    const n = ga(e.children, !1);
    n && _n(n, t);
  }
}
function ds(e) {
  if (e.component)
    return ds(e.component.subTree);
  if (e.type === V) {
    const t = U(e.children) && ga(e.children, !1);
    return t ? ds(t) : void 0;
  }
  if (e.type !== tt)
    return e;
}
// @__NO_SIDE_EFFECTS__
function he(e, t) {
  return K(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    _e({ name: e.name }, t, { setup: e })
  ) : e;
}
function aa(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function kr(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const go = /* @__PURE__ */ new WeakMap();
function kn(e, t, n, o, s = !1) {
  if (U(e)) {
    e.forEach(
      (_, C) => kn(
        _,
        t && (U(t) ? t[C] : t),
        n,
        o,
        s
      )
    );
    return;
  }
  if ($n(o) && !s) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && kn(e, t, n, o.component.subTree);
    return;
  }
  const r = o.shapeFlag & 4 ? Lo(o.component) : o.el, i = s ? null : r, { i: a, r: l } = e, f = t && t.r, p = a.refs === ce ? a.refs = {} : a.refs, d = a.setupState, h = /* @__PURE__ */ Q(d), x = d === ce ? Si : (_) => kr(p, _) ? !1 : ee(h, _), b = (_, C) => !(C && kr(p, C));
  if (f != null && f !== l) {
    if ($r(t), ge(f))
      p[f] = null, x(f) && (d[f] = null);
    else if (/* @__PURE__ */ Me(f)) {
      const _ = t;
      b(f, _.k) && (f.value = null), _.k && (p[_.k] = null);
    }
  }
  if (K(l))
    Hn(l, a, 12, [i, p]);
  else {
    const _ = ge(l), C = /* @__PURE__ */ Me(l);
    if (_ || C) {
      const P = () => {
        if (e.f) {
          const D = _ ? x(l) ? d[l] : p[l] : b() || !e.k ? l.value : p[e.k];
          if (s)
            U(D) && Vs(D, r);
          else if (U(D))
            D.includes(r) || D.push(r);
          else if (_)
            p[l] = [r], x(l) && (d[l] = p[l]);
          else {
            const B = [r];
            b(l, e.k) && (l.value = B), e.k && (p[e.k] = B);
          }
        } else _ ? (p[l] = i, x(l) && (d[l] = i)) : C && (b(l, e.k) && (l.value = i), e.k && (p[e.k] = i));
      };
      if (i) {
        const D = () => {
          P(), go.delete(e);
        };
        D.id = -1, go.set(e, D), Oe(D, n);
      } else
        $r(e), P();
    }
  }
}
function $r(e) {
  const t = go.get(e);
  t && (t.flags |= 8, go.delete(e));
}
zo().requestIdleCallback;
zo().cancelIdleCallback;
const $n = (e) => !!e.type.__asyncLoader, er = (e) => e.type.__isKeepAlive;
function bc(e, t) {
  ca(e, "a", t);
}
function la(e, t) {
  ca(e, "da", t);
}
function ca(e, t, n = Te) {
  const o = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (On(t, o, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      er(s.parent.vnode) && vc(o, t, n, s), s = s.parent;
  }
}
function vc(e, t, n, o) {
  const s = On(
    t,
    e,
    o,
    !0
    /* prepend */
  ), r = On(
    "um",
    () => Vs(o[t], s),
    n
  );
  r.flags = 16;
}
function On(e, t, n = Te, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...i) => {
      ut();
      const a = Vn(n), l = et(t, n, e, i);
      return a(), ht(), l;
    });
    return o ? s.unshift(r) : s.push(r), r;
  }
}
const Et = (e) => (t, n = Te) => {
  (!Dn || e === "sp") && On(e, (...o) => t(...o), n);
}, wc = Et("bm"), jo = Et("m"), _c = Et(
  "bu"
), kc = Et("u"), Bn = Et(
  "bum"
), $c = Et("um"), Sc = Et(
  "sp"
), Ec = Et("rtg"), Ac = Et("rtc");
function Cc(e, t = Te) {
  On("ec", e, t);
}
const Mc = "components", fa = /* @__PURE__ */ Symbol.for("v-ndc");
function Tc(e) {
  return ge(e) ? zc(Mc, e, !1) || e : e || fa;
}
function zc(e, t, n = !0, o = !1) {
  const s = He || Te;
  if (s) {
    const r = s.type;
    {
      const a = mf(
        r,
        !1
      );
      if (a && (a === t || a === je(t) || a === To(je(t))))
        return r;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Sr(s[e] || r[e], t) || // global registration
      Sr(s.appContext[e], t)
    );
    return !i && o ? r : i;
  }
}
function Sr(e, t) {
  return e && (e[t] || e[je(t)] || e[To(je(t))]);
}
function Ce(e, t, n, o) {
  let s;
  const r = n, i = U(e);
  if (i || ge(e)) {
    const a = i && /* @__PURE__ */ $t(e);
    let l = !1, f = !1;
    a && (l = !/* @__PURE__ */ Ve(e), f = /* @__PURE__ */ Ze(e), e = Io(e)), s = new Array(e.length);
    for (let p = 0, d = e.length; p < d; p++)
      s[p] = t(
        l ? f ? It(qe(e[p])) : qe(e[p]) : e[p],
        p,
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
        const p = a[l];
        s[l] = t(e[p], p, l, r);
      }
    }
  else
    s = [];
  return s;
}
const us = (e) => e ? Na(e) ? Lo(e) : us(e.parent) : null, Sn = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ _e(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => us(e.parent),
    $root: (e) => us(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => da(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Zs(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = xn.bind(e.proxy)),
    $watch: (e) => xc.bind(e)
  })
), Xo = (e, t) => e !== ce && !e.__isScriptSetup && ee(e, t), Nc = {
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
        if (Xo(o, t))
          return i[t] = 1, o[t];
        if (s !== ce && ee(s, t))
          return i[t] = 2, s[t];
        if (ee(r, t))
          return i[t] = 3, r[t];
        if (n !== ce && ee(n, t))
          return i[t] = 4, n[t];
        hs && (i[t] = 0);
      }
    }
    const f = Sn[t];
    let p, d;
    if (f)
      return t === "$attrs" && Ae(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (p = a.__cssModules) && (p = p[t])
    )
      return p;
    if (n !== ce && ee(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      d = l.config.globalProperties, ee(d, t)
    )
      return d[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: s, ctx: r } = e;
    return Xo(s, t) ? (s[t] = n, !0) : o !== ce && ee(o, t) ? (o[t] = n, !0) : ee(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (r[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: r, type: i }
  }, a) {
    let l;
    return !!(n[a] || e !== ce && a[0] !== "$" && ee(e, a) || Xo(t, a) || ee(r, a) || ee(o, a) || ee(Sn, a) || ee(s.config.globalProperties, a) || (l = i.__cssModules) && l[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ee(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Er(e) {
  return U(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let hs = !0;
function Ic(e) {
  const t = da(e), n = e.proxy, o = e.ctx;
  hs = !1, t.beforeCreate && Ar(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: r,
    methods: i,
    watch: a,
    provide: l,
    inject: f,
    // lifecycle
    created: p,
    beforeMount: d,
    mounted: h,
    beforeUpdate: x,
    updated: b,
    activated: _,
    deactivated: C,
    beforeDestroy: P,
    beforeUnmount: D,
    destroyed: B,
    unmounted: q,
    render: te,
    renderTracked: H,
    renderTriggered: X,
    errorCaptured: ne,
    serverPrefetch: me,
    // public API
    expose: de,
    inheritAttrs: W,
    // assets
    components: xe,
    directives: jt,
    filters: dn
  } = t;
  if (f && Oc(f, o, null), i)
    for (const fe in i) {
      const re = i[fe];
      K(re) && (o[fe] = re.bind(n));
    }
  if (s) {
    const fe = s.call(n, n);
    se(fe) && (e.data = /* @__PURE__ */ Fn(fe));
  }
  if (hs = !0, r)
    for (const fe in r) {
      const re = r[fe], gt = K(re) ? re.bind(n, n) : K(re.get) ? re.get.bind(n, n) : ft, xt = !K(re) && K(re.set) ? re.set.bind(n) : ft, Ye = j({
        get: gt,
        set: xt
      });
      Object.defineProperty(o, fe, {
        enumerable: !0,
        configurable: !0,
        get: () => Ye.value,
        set: (De) => Ye.value = De
      });
    }
  if (a)
    for (const fe in a)
      pa(a[fe], o, n, fe);
  if (l) {
    const fe = K(l) ? l.call(n) : l;
    Reflect.ownKeys(fe).forEach((re) => {
      uc(re, fe[re]);
    });
  }
  p && Ar(p, e, "c");
  function ke(fe, re) {
    U(re) ? re.forEach((gt) => fe(gt.bind(n))) : re && fe(re.bind(n));
  }
  if (ke(wc, d), ke(jo, h), ke(_c, x), ke(kc, b), ke(bc, _), ke(la, C), ke(Cc, ne), ke(Ac, H), ke(Ec, X), ke(Bn, D), ke($c, q), ke(Sc, me), U(de))
    if (de.length) {
      const fe = e.exposed || (e.exposed = {});
      de.forEach((re) => {
        Object.defineProperty(fe, re, {
          get: () => n[re],
          set: (gt) => n[re] = gt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  te && e.render === ft && (e.render = te), W != null && (e.inheritAttrs = W), xe && (e.components = xe), jt && (e.directives = jt), me && aa(e);
}
function Oc(e, t, n = ft) {
  U(e) && (e = gs(e));
  for (const o in e) {
    const s = e[o];
    let r;
    se(s) ? "default" in s ? r = no(
      s.from || o,
      s.default,
      !0
    ) : r = no(s.from || o) : r = no(s), /* @__PURE__ */ Me(r) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => r.value,
      set: (i) => r.value = i
    }) : t[o] = r;
  }
}
function Ar(e, t, n) {
  et(
    U(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function pa(e, t, n, o) {
  let s = o.includes(".") ? ra(n, o) : () => n[o];
  if (ge(e)) {
    const r = t[e];
    K(r) && Ue(s, r);
  } else if (K(e))
    Ue(s, e.bind(n));
  else if (se(e))
    if (U(e))
      e.forEach((r) => pa(r, t, n, o));
    else {
      const r = K(e.handler) ? e.handler.bind(n) : t[e.handler];
      K(r) && Ue(s, r, e);
    }
}
function da(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: r,
    config: { optionMergeStrategies: i }
  } = e.appContext, a = r.get(t);
  let l;
  return a ? l = a : !s.length && !n && !o ? l = t : (l = {}, s.length && s.forEach(
    (f) => xo(l, f, i, !0)
  ), xo(l, t, i)), se(t) && r.set(t, l), l;
}
function xo(e, t, n, o = !1) {
  const { mixins: s, extends: r } = t;
  r && xo(e, r, n, !0), s && s.forEach(
    (i) => xo(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const a = Rc[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const Rc = {
  data: Cr,
  props: Mr,
  emits: Mr,
  // objects
  methods: mn,
  computed: mn,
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
  components: mn,
  directives: mn,
  // watch
  watch: Pc,
  // provide / inject
  provide: Cr,
  inject: jc
};
function Cr(e, t) {
  return t ? e ? function() {
    return _e(
      K(e) ? e.call(this, this) : e,
      K(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function jc(e, t) {
  return mn(gs(e), gs(t));
}
function gs(e) {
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
function mn(e, t) {
  return e ? _e(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Mr(e, t) {
  return e ? U(e) && U(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : _e(
    /* @__PURE__ */ Object.create(null),
    Er(e),
    Er(t ?? {})
  ) : t;
}
function Pc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = _e(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Ie(e[o], t[o]);
  return n;
}
function ua() {
  return {
    app: null,
    config: {
      isNativeTag: Si,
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
let Dc = 0;
function Lc(e, t) {
  return function(o, s = null) {
    K(o) || (o = _e({}, o)), s != null && !se(s) && (s = null);
    const r = ua(), i = /* @__PURE__ */ new WeakSet(), a = [];
    let l = !1;
    const f = r.app = {
      _uid: Dc++,
      _component: o,
      _props: s,
      _container: null,
      _context: r,
      _instance: null,
      version: vf,
      get config() {
        return r.config;
      },
      set config(p) {
      },
      use(p, ...d) {
        return i.has(p) || (p && K(p.install) ? (i.add(p), p.install(f, ...d)) : K(p) && (i.add(p), p(f, ...d))), f;
      },
      mixin(p) {
        return r.mixins.includes(p) || r.mixins.push(p), f;
      },
      component(p, d) {
        return d ? (r.components[p] = d, f) : r.components[p];
      },
      directive(p, d) {
        return d ? (r.directives[p] = d, f) : r.directives[p];
      },
      mount(p, d, h) {
        if (!l) {
          const x = f._ceVNode || ye(o, s);
          return x.appContext = r, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(x, p, h), l = !0, f._container = p, p.__vue_app__ = f, Lo(x.component);
        }
      },
      onUnmount(p) {
        a.push(p);
      },
      unmount() {
        l && (et(
          a,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(p, d) {
        return r.provides[p] = d, f;
      },
      runWithContext(p) {
        const d = nn;
        nn = f;
        try {
          return p();
        } finally {
          nn = d;
        }
      }
    };
    return f;
  };
}
let nn = null;
const Fc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${je(t)}Modifiers`] || e[`${Wt(t)}Modifiers`];
function Hc(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ce;
  let s = n;
  const r = t.startsWith("update:"), i = r && Fc(o, t.slice(7));
  i && (i.trim && (s = n.map((p) => ge(p) ? p.trim() : p)), i.number && (s = s.map(qs)));
  let a, l = o[a = Uo(t)] || // also try camelCase event handler (#2249)
  o[a = Uo(je(t))];
  !l && r && (l = o[a = Uo(Wt(t))]), l && et(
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
    e.emitted[a] = !0, et(
      f,
      e,
      6,
      s
    );
  }
}
const Bc = /* @__PURE__ */ new WeakMap();
function ha(e, t, n = !1) {
  const o = n ? Bc : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let i = {}, a = !1;
  if (!K(e)) {
    const l = (f) => {
      const p = ha(f, t, !0);
      p && (a = !0, _e(i, p));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !r && !a ? (se(e) && o.set(e, null), null) : (U(r) ? r.forEach((l) => i[l] = null) : _e(i, r), se(e) && o.set(e, i), i);
}
function Po(e, t) {
  return !e || !Ao(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ee(e, t[0].toLowerCase() + t.slice(1)) || ee(e, Wt(t)) || ee(e, t));
}
function Tr(e) {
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
    renderCache: p,
    props: d,
    data: h,
    setupState: x,
    ctx: b,
    inheritAttrs: _
  } = e, C = ho(e);
  let P, D;
  try {
    if (n.shapeFlag & 4) {
      const q = s || o, te = q;
      P = at(
        f.call(
          te,
          q,
          p,
          d,
          x,
          h,
          b
        )
      ), D = a;
    } else {
      const q = t;
      P = at(
        q.length > 1 ? q(
          d,
          { attrs: a, slots: i, emit: l }
        ) : q(
          d,
          null
        )
      ), D = t.props ? a : Vc(a);
    }
  } catch (q) {
    Yt.length = 0, Oo(q, e, 1), P = ye(tt);
  }
  let B = P;
  if (D && _ !== !1) {
    const q = Object.keys(D), { shapeFlag: te } = B;
    q.length && te & 7 && (r && q.some(Co) && (D = Uc(
      D,
      r
    )), B = rn(B, D, !1, !0));
  }
  if (n.dirs && (B = rn(B, null, !1, !0), B.dirs = B.dirs ? B.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const q = Ro(B.type) && ia(B) || B;
    _n(q, n.transition);
  }
  return P = B, ho(C), P;
}
function ga(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (jn(s)) {
      if (s.type !== tt || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const Vc = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Ao(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, Uc = (e, t) => {
  const n = {};
  for (const o in e)
    (!Co(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function qc(e, t, n) {
  const { props: o, children: s, component: r } = e, { props: i, children: a, patchFlag: l } = t, f = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return o ? zr(o, i, f) : !!i;
    if (l & 8) {
      const p = t.dynamicProps;
      for (let d = 0; d < p.length; d++) {
        const h = p[d];
        if (xa(i, o, h) && !Po(f, h))
          return !0;
      }
    }
  } else
    return (s || a) && (!a || !a.$stable) ? !0 : o === i ? !1 : o ? i ? zr(o, i, f) : !0 : !!i;
  return !1;
}
function zr(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const r = o[s];
    if (!ee(e, r) || xa(t, e, r) && !Po(n, r))
      return !0;
  }
  return !1;
}
function xa(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && se(o) && se(s) ? !No(o, s) : o !== s;
}
function Yc({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const ma = {}, ya = () => Object.create(ma), ba = (e) => Object.getPrototypeOf(e) === ma;
function Kc(e, t, n, o = !1) {
  const s = {}, r = ya();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), va(e, t, s, r);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ Zl(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
}
function Wc(e, t, n, o) {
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
      const p = e.vnode.dynamicProps;
      for (let d = 0; d < p.length; d++) {
        let h = p[d];
        if (Po(e.emitsOptions, h))
          continue;
        const x = t[h];
        if (l)
          if (ee(r, h))
            x !== r[h] && (r[h] = x, f = !0);
          else {
            const b = je(h);
            s[b] = xs(
              l,
              a,
              b,
              x,
              e,
              !1
            );
          }
        else
          x !== r[h] && (r[h] = x, f = !0);
      }
    }
  } else {
    va(e, t, s, r) && (f = !0);
    let p;
    for (const d in a)
      (!t || // for camelCase
      !ee(t, d) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((p = Wt(d)) === d || !ee(t, p))) && (l ? n && // for camelCase
      (n[d] !== void 0 || // for kebab-case
      n[p] !== void 0) && (s[d] = xs(
        l,
        a,
        d,
        void 0,
        e,
        !0
      )) : delete s[d]);
    if (r !== a)
      for (const d in r)
        (!t || !ee(t, d)) && (delete r[d], f = !0);
  }
  f && wt(e.attrs, "set", "");
}
function va(e, t, n, o) {
  const [s, r] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let l in t) {
      if (bn(l))
        continue;
      const f = t[l];
      let p;
      s && ee(s, p = je(l)) ? !r || !r.includes(p) ? n[p] = f : (a || (a = {}))[p] = f : Po(e.emitsOptions, l) || (!(l in o) || f !== o[l]) && (o[l] = f, i = !0);
    }
  if (r) {
    const l = /* @__PURE__ */ Q(n), f = a || ce;
    for (let p = 0; p < r.length; p++) {
      const d = r[p];
      n[d] = xs(
        s,
        l,
        d,
        f[d],
        e,
        !ee(f, d)
      );
    }
  }
  return i;
}
function xs(e, t, n, o, s, r) {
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
          const p = Vn(s);
          o = f[n] = l.call(
            null,
            t
          ), p();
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
    ] && (o === "" || o === Wt(n)) && (o = !0));
  }
  return o;
}
const Gc = /* @__PURE__ */ new WeakMap();
function wa(e, t, n = !1) {
  const o = n ? Gc : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const r = e.props, i = {}, a = [];
  let l = !1;
  if (!K(e)) {
    const p = (d) => {
      l = !0;
      const [h, x] = wa(d, t, !0);
      _e(i, h), x && a.push(...x);
    };
    !n && t.mixins.length && t.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  if (!r && !l)
    return se(e) && o.set(e, Bt), Bt;
  if (U(r))
    for (let p = 0; p < r.length; p++) {
      const d = je(r[p]);
      Nr(d) && (i[d] = ce);
    }
  else if (r)
    for (const p in r) {
      const d = je(p);
      if (Nr(d)) {
        const h = r[p], x = i[d] = U(h) || K(h) ? { type: h } : _e({}, h), b = x.type;
        let _ = !1, C = !0;
        if (U(b))
          for (let P = 0; P < b.length; ++P) {
            const D = b[P], B = K(D) && D.name;
            if (B === "Boolean") {
              _ = !0;
              break;
            } else B === "String" && (C = !1);
          }
        else
          _ = K(b) && b.name === "Boolean";
        x[
          0
          /* shouldCast */
        ] = _, x[
          1
          /* shouldCastTrue */
        ] = C, (_ || ee(x, "default")) && a.push(d);
      }
    }
  const f = [i, a];
  return se(e) && o.set(e, f), f;
}
function Nr(e) {
  return e[0] !== "$" && !bn(e);
}
const tr = (e) => e === "_" || e === "_ctx" || e === "$stable", nr = (e) => U(e) ? e.map(at) : [at(e)], Jc = (e, t, n) => {
  if (t._n)
    return t;
  const o = dc((...s) => nr(t(...s)), n);
  return o._c = !1, o;
}, _a = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (tr(s)) continue;
    const r = e[s];
    if (K(r))
      t[s] = Jc(s, r, o);
    else if (r != null) {
      const i = nr(r);
      t[s] = () => i;
    }
  }
}, ka = (e, t) => {
  const n = nr(t);
  e.slots.default = () => n;
}, $a = (e, t, n) => {
  for (const o in t)
    (n || !tr(o)) && (e[o] = t[o]);
}, Xc = (e, t, n) => {
  const o = e.slots = ya();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? ($a(o, t, n), n && Mi(o, "_", s, !0)) : _a(t, o);
  } else t && ka(e, t);
}, Qc = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let r = !0, i = ce;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? r = !1 : $a(s, t, n) : (r = !t.$stable, _a(t, s)), i = t;
  } else t && (ka(e, t), i = { default: 1 });
  if (r)
    for (const a in s)
      !tr(a) && i[a] == null && delete s[a];
}, Oe = sf;
function Zc(e) {
  return ef(e);
}
function ef(e, t) {
  const n = zo();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: s,
    patchProp: r,
    createElement: i,
    createText: a,
    createComment: l,
    setText: f,
    setElementText: p,
    parentNode: d,
    nextSibling: h,
    setScopeId: x = ft,
    insertStaticContent: b
  } = e, _ = (u, g, v, E = null, w = null, S = null, z = void 0, T = null, M = !!g.dynamicChildren) => {
    if (u === g)
      return;
    u && !hn(u, g) && (E = G(u), De(u, w, S, !0), u = null), g.patchFlag === -2 && (M = !1, g.dynamicChildren = null), g.dynamicChildren && u && u.dynamicChildren && u.dynamicChildren.hasOnce && (g.dynamicChildren === Bt && (g.dynamicChildren = []), g.dynamicChildren.hasOnce = !0);
    const { type: k, ref: L, shapeFlag: I } = g;
    switch (k) {
      case Do:
        C(u, g, v, E);
        break;
      case tt:
        P(u, g, v, E);
        break;
      case An:
        u == null && D(g, v, E, z);
        break;
      case V:
        xe(
          u,
          g,
          v,
          E,
          w,
          S,
          z,
          T,
          M
        );
        break;
      default:
        I & 1 ? te(
          u,
          g,
          v,
          E,
          w,
          S,
          z,
          T,
          M
        ) : I & 6 ? jt(
          u,
          g,
          v,
          E,
          w,
          S,
          z,
          T,
          M
        ) : (I & 64 || I & 128) && k.process(
          u,
          g,
          v,
          E,
          w,
          S,
          z,
          T,
          M,
          Ge
        );
    }
    L != null && w ? kn(L, u && u.ref, S, g || u, !g) : L == null && u && u.ref != null && kn(u.ref, null, S, u, !0);
  }, C = (u, g, v, E) => {
    if (u == null)
      o(
        g.el = a(g.children),
        v,
        E
      );
    else {
      const w = g.el = u.el;
      g.children !== u.children && f(w, g.children);
    }
  }, P = (u, g, v, E) => {
    u == null ? o(
      g.el = l(g.children || ""),
      v,
      E
    ) : g.el = u.el;
  }, D = (u, g, v, E) => {
    [u.el, u.anchor] = b(
      u.children,
      g,
      v,
      E,
      u.el,
      u.anchor
    );
  }, B = ({ el: u, anchor: g }, v, E) => {
    let w;
    for (; u && u !== g; )
      w = h(u), o(u, v, E), u = w;
    o(g, v, E);
  }, q = ({ el: u, anchor: g }) => {
    let v;
    for (; u && u !== g; )
      v = h(u), s(u), u = v;
    s(g);
  }, te = (u, g, v, E, w, S, z, T, M) => {
    if (g.type === "svg" ? z = "svg" : g.type === "math" && (z = "mathml"), u == null)
      H(
        g,
        v,
        E,
        w,
        S,
        z,
        T,
        M
      );
    else {
      const k = u.el && u.el._isVueCE ? u.el : null;
      try {
        k && k._beginPatch(), me(
          u,
          g,
          w,
          S,
          z,
          T,
          M
        );
      } finally {
        k && k._endPatch();
      }
    }
  }, H = (u, g, v, E, w, S, z, T) => {
    let M, k;
    const { props: L, shapeFlag: I, transition: F, dirs: Y } = u;
    if (M = u.el = i(
      u.type,
      S,
      L && L.is,
      L
    ), I & 8 ? p(M, u.children) : I & 16 && ne(
      u.children,
      M,
      null,
      E,
      w,
      Qo(u, S),
      z,
      T
    ), Y && Pt(u, null, E, "created"), X(M, u, u.scopeId, z, E), L) {
      for (const ae in L)
        ae !== "value" && !bn(ae) && r(M, ae, null, L[ae], S, E);
      "value" in L && r(M, "value", null, L.value, S), (k = L.onVnodeBeforeMount) && st(k, E, u);
    }
    Y && Pt(u, null, E, "beforeMount");
    const Z = tf(w, F);
    Z ? F.beforeEnter(M) : F && !F.persisted && (M[of] = !0), o(M, g, v), ((k = L && L.onVnodeMounted) || Z || Y) && Oe(() => {
      try {
        k && st(k, E, u), Z && F.enter(M), Y && Pt(u, null, E, "mounted");
      } finally {
      }
    }, w);
  }, X = (u, g, v, E, w) => {
    if (v && x(u, v), E)
      for (let S = 0; S < E.length; S++)
        x(u, E[S]);
    if (w) {
      let S = w.subTree;
      if (g === S || Aa(S.type) && (S.ssContent === g || S.ssFallback === g)) {
        const z = w.vnode;
        X(
          u,
          z,
          z.scopeId,
          z.slotScopeIds,
          w.parent
        );
      }
    }
  }, ne = (u, g, v, E, w, S, z, T, M = 0) => {
    for (let k = M; k < u.length; k++) {
      const L = u[k] = T ? lt(u[k]) : at(u[k]);
      _(
        null,
        L,
        g,
        v,
        E,
        w,
        S,
        z,
        T
      );
    }
  }, me = (u, g, v, E, w, S, z) => {
    const T = g.el = u.el;
    let { patchFlag: M, dynamicChildren: k, dirs: L } = g;
    M |= u.patchFlag & 16;
    const I = u.props || ce, F = g.props || ce;
    let Y;
    if (v && Dt(v, !1), (Y = F.onVnodeBeforeUpdate) && st(Y, v, g, u), L && Pt(g, u, v, "beforeUpdate"), v && Dt(v, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    k && (!u.dynamicChildren || u.dynamicChildren.length !== k.length) && (M = 0, z = !1, k = null), (I.innerHTML && F.innerHTML == null || I.textContent && F.textContent == null) && p(T, ""), k ? de(
      u.dynamicChildren,
      k,
      T,
      v,
      E,
      Qo(g, w),
      S
    ) : z || re(
      u,
      g,
      T,
      null,
      v,
      E,
      Qo(g, w),
      S,
      !1
    ), M > 0) {
      if (M & 16)
        W(T, I, F, v, w);
      else if (M & 2 && I.class !== F.class && r(T, "class", null, F.class, w), M & 4 && r(T, "style", I.style, F.style, w), M & 8) {
        const Z = g.dynamicProps;
        for (let ae = 0; ae < Z.length; ae++) {
          const ie = Z[ae], be = I[ie], Se = F[ie];
          (Se !== be || ie === "value") && r(T, ie, be, Se, w, v);
        }
      }
      M & 1 && u.children !== g.children && p(T, g.children);
    } else !z && k == null && W(T, I, F, v, w);
    ((Y = F.onVnodeUpdated) || L) && Oe(() => {
      Y && st(Y, v, g, u), L && Pt(g, u, v, "updated");
    }, E);
  }, de = (u, g, v, E, w, S, z) => {
    for (let T = 0; T < g.length; T++) {
      const M = u[T], k = g[T], L = M.el || En(M), I = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        L && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (M.type === V || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !hn(M, k) || // - In the case of a component, it could contain anything.
        M.shapeFlag & 198) ? d(L) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          v
        )
      );
      _(
        M,
        k,
        I,
        null,
        E,
        w,
        S,
        z,
        !0
      );
    }
  }, W = (u, g, v, E, w) => {
    if (g !== v) {
      if (g !== ce)
        for (const S in g)
          !bn(S) && !(S in v) && r(
            u,
            S,
            g[S],
            null,
            w,
            E
          );
      for (const S in v) {
        if (bn(S)) continue;
        const z = v[S], T = g[S];
        z !== T && S !== "value" && r(u, S, T, z, w, E);
      }
      "value" in v && r(u, "value", g.value, v.value, w);
    }
  }, xe = (u, g, v, E, w, S, z, T, M) => {
    const k = g.el = u ? u.el : a(""), L = g.anchor = u ? u.anchor : a("");
    let { patchFlag: I, dynamicChildren: F, slotScopeIds: Y } = g;
    Y && (T = T ? T.concat(Y) : Y), u == null ? (o(k, v, E), o(L, v, E), ne(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      g.children || [],
      v,
      L,
      w,
      S,
      z,
      T,
      M
    )) : I > 0 && I & 64 && F && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    u.dynamicChildren && u.dynamicChildren.length === F.length ? (de(
      u.dynamicChildren,
      F,
      v,
      w,
      S,
      z,
      T
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (g.key != null || w && g === w.subTree) && Sa(
      u,
      g,
      !0
      /* shallow */
    )) : re(
      u,
      g,
      v,
      L,
      w,
      S,
      z,
      T,
      M
    );
  }, jt = (u, g, v, E, w, S, z, T, M) => {
    g.slotScopeIds = T, u == null ? g.shapeFlag & 512 ? w.ctx.activate(
      g,
      v,
      E,
      z,
      M
    ) : dn(
      g,
      v,
      E,
      w,
      S,
      z,
      M
    ) : Un(u, g, M);
  }, dn = (u, g, v, E, w, S, z) => {
    const T = u.component = pf(
      u,
      E,
      w
    );
    if (er(u) && (T.ctx.renderer = Ge), uf(T, !1, z), T.asyncDep) {
      if (w && w.registerDep(
        T,
        ke,
        z,
        S
      ), !u.el) {
        const M = T.subTree = ye(tt);
        P(null, M, g, v), u.placeholder = M.el;
      }
    } else
      ke(
        T,
        u,
        g,
        v,
        w,
        S,
        z
      );
  }, Un = (u, g, v) => {
    const E = g.component = u.component;
    if (qc(u, g, v))
      if (E.asyncDep && !E.asyncResolved) {
        g.el = u.el, g.placeholder = u.placeholder, fe(E, g, v);
        return;
      } else
        E.next = g, E.update();
    else
      g.el = u.el, g.placeholder = u.placeholder, E.vnode = g;
  }, ke = (u, g, v, E, w, S, z) => {
    const T = () => {
      if (u.isMounted) {
        let { next: I, bu: F, u: Y, parent: Z, vnode: ae } = u;
        {
          const nt = Ea(u);
          if (nt) {
            I && (I.el = ae.el, fe(u, I, z)), nt.asyncDep.then(() => {
              const mt = () => {
                u.job.flags & 8 || (w && w.pendingBranch ? Oe(mt, w) : k());
              };
              mt.flags = 48, Oe(mt, w);
            });
            return;
          }
        }
        let ie = I, be;
        Dt(u, !1), I ? (I.el = ae.el, fe(u, I, z)) : I = ae, F && to(F), (be = I.props && I.props.onVnodeBeforeUpdate) && st(be, Z, I, ae), Dt(u, !0);
        const Se = Tr(u), Je = u.subTree;
        u.subTree = Se, _(
          Je,
          Se,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          d(
            Je.el || En(Je)
          ),
          // anchor may have changed if it's in a fragment
          G(Je),
          u,
          w,
          S
        ), I.el = Se.el, ie === null && Yc(u, Se.el), Y && Oe(Y, w), (be = I.props && I.props.onVnodeUpdated) && Oe(
          () => st(be, Z, I, ae),
          w
        );
      } else {
        let I;
        const { el: F, props: Y } = g, { bm: Z, m: ae, parent: ie, root: be, type: Se } = u, Je = $n(g);
        Dt(u, !1), Z && to(Z), !Je && (I = Y && Y.onVnodeBeforeMount) && st(I, ie, g), Dt(u, !0);
        {
          be.ce && be.ce._hasShadowRoot() && be.ce._injectChildStyle(
            Se,
            u.parent ? u.parent.type : void 0
          );
          const nt = u.subTree = Tr(u);
          _(
            null,
            nt,
            v,
            E,
            u,
            w,
            S
          ), g.el = nt.el;
        }
        if (ae && Oe(ae, w), !Je && (I = Y && Y.onVnodeMounted)) {
          const nt = g;
          Oe(
            () => st(I, ie, nt),
            w
          );
        }
        (g.shapeFlag & 256 || ie && $n(ie.vnode) && ie.vnode.shapeFlag & 256) && u.a && Oe(u.a, w), u.isMounted = !0, g = v = E = null;
      }
    };
    u.scope.on();
    const M = u.effect = new Ri(T);
    u.scope.off();
    const k = u.update = M.run.bind(M), L = u.job = M.runIfDirty.bind(M);
    L.i = u, L.id = u.uid, M.scheduler = () => Zs(L), Dt(u, !0), k();
  }, fe = (u, g, v) => {
    g.component = u;
    const E = u.vnode.props;
    u.vnode = g, u.next = null, Wc(u, g.props, E, v), Qc(u, g.children, v), ut(), Zi(u), ht();
  }, re = (u, g, v, E, w, S, z, T, M = !1) => {
    const k = u && u.children, L = u ? u.shapeFlag : 0, I = g.children, { patchFlag: F, shapeFlag: Y } = g;
    if (F > 0) {
      if (F & 128) {
        xt(
          k,
          I,
          v,
          E,
          w,
          S,
          z,
          T,
          M
        );
        return;
      } else if (F & 256) {
        gt(
          k,
          I,
          v,
          E,
          w,
          S,
          z,
          T,
          M
        );
        return;
      }
    }
    Y & 8 ? (L & 16 && N(k, w, S), I !== k && p(v, I)) : L & 16 ? Y & 16 ? xt(
      k,
      I,
      v,
      E,
      w,
      S,
      z,
      T,
      M
    ) : N(k, w, S, !0) : (L & 8 && p(v, ""), Y & 16 && ne(
      I,
      v,
      E,
      w,
      S,
      z,
      T,
      M
    ));
  }, gt = (u, g, v, E, w, S, z, T, M) => {
    u = u || Bt, g = g || Bt;
    const k = u.length, L = g.length, I = Math.min(k, L);
    let F;
    for (F = 0; F < I; F++) {
      const Y = g[F] = M ? lt(g[F]) : at(g[F]);
      _(
        u[F],
        Y,
        v,
        null,
        w,
        S,
        z,
        T,
        M
      );
    }
    k > L ? N(
      u,
      w,
      S,
      !0,
      !1,
      I
    ) : ne(
      g,
      v,
      E,
      w,
      S,
      z,
      T,
      M,
      I
    );
  }, xt = (u, g, v, E, w, S, z, T, M) => {
    let k = 0;
    const L = g.length;
    let I = u.length - 1, F = L - 1;
    for (; k <= I && k <= F; ) {
      const Y = u[k], Z = g[k] = M ? lt(g[k]) : at(g[k]);
      if (hn(Y, Z))
        _(
          Y,
          Z,
          v,
          null,
          w,
          S,
          z,
          T,
          M
        );
      else
        break;
      k++;
    }
    for (; k <= I && k <= F; ) {
      const Y = u[I], Z = g[F] = M ? lt(g[F]) : at(g[F]);
      if (hn(Y, Z))
        _(
          Y,
          Z,
          v,
          null,
          w,
          S,
          z,
          T,
          M
        );
      else
        break;
      I--, F--;
    }
    if (k > I) {
      if (k <= F) {
        const Y = F + 1, Z = Y < L ? g[Y].el : E;
        for (; k <= F; )
          _(
            null,
            g[k] = M ? lt(g[k]) : at(g[k]),
            v,
            Z,
            w,
            S,
            z,
            T,
            M
          ), k++;
      }
    } else if (k > F)
      for (; k <= I; )
        De(u[k], w, S, !0), k++;
    else {
      const Y = k, Z = k, ae = /* @__PURE__ */ new Map();
      for (k = Z; k <= F; k++) {
        const Le = g[k] = M ? lt(g[k]) : at(g[k]);
        Le.key != null && ae.set(Le.key, k);
      }
      let ie, be = 0;
      const Se = F - Z + 1;
      let Je = !1, nt = 0;
      const mt = new Array(Se);
      for (k = 0; k < Se; k++) mt[k] = 0;
      for (k = Y; k <= I; k++) {
        const Le = u[k];
        if (be >= Se) {
          De(Le, w, S, !0);
          continue;
        }
        let ot;
        if (Le.key != null)
          ot = ae.get(Le.key);
        else
          for (ie = Z; ie <= F; ie++)
            if (mt[ie - Z] === 0 && hn(Le, g[ie])) {
              ot = ie;
              break;
            }
        ot === void 0 ? De(Le, w, S, !0) : (mt[ot - Z] = k + 1, ot >= nt ? nt = ot : Je = !0, _(
          Le,
          g[ot],
          v,
          null,
          w,
          S,
          z,
          T,
          M
        ), be++);
      }
      const dr = Je ? nf(mt) : Bt;
      for (ie = dr.length - 1, k = Se - 1; k >= 0; k--) {
        const Le = Z + k, ot = g[Le], ur = g[Le + 1], hr = Le + 1 < L ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          ur.el || En(ur)
        ) : E;
        mt[k] === 0 ? _(
          null,
          ot,
          v,
          hr,
          w,
          S,
          z,
          T,
          M
        ) : Je && (ie < 0 || k !== dr[ie] ? Ye(ot, v, hr, 2) : ie--);
      }
    }
  }, Ye = (u, g, v, E, w = null) => {
    const { el: S, type: z, transition: T, children: M, shapeFlag: k } = u;
    if (k & 6) {
      Ye(u.component.subTree, g, v, E);
      return;
    }
    if (k & 128) {
      u.suspense.move(g, v, E);
      return;
    }
    if (k & 64) {
      z.move(u, g, v, Ge);
      return;
    }
    if (z === V) {
      o(S, g, v);
      for (let I = 0; I < M.length; I++)
        Ye(M[I], g, v, E);
      o(u.anchor, g, v);
      return;
    }
    if (z === An) {
      B(u, g, v);
      return;
    }
    if (E !== 2 && k & 1 && T)
      if (E === 0)
        T.persisted && !S[Jo] ? o(S, g, v) : (T.beforeEnter(S), o(S, g, v), Oe(() => T.enter(S), w));
      else {
        const { leave: I, delayLeave: F, afterLeave: Y } = T, Z = () => {
          u.ctx.isUnmounted ? s(S) : o(S, g, v);
        }, ae = () => {
          const ie = S._isLeaving || !!S[Jo];
          S._isLeaving && S[Jo](
            !0
            /* cancelled */
          ), T.persisted && !ie ? Z() : I(S, () => {
            Z(), Y && Y();
          });
        };
        F ? F(S, Z, ae) : ae();
      }
    else
      o(S, g, v);
  }, De = (u, g, v, E = !1, w = !1) => {
    const {
      type: S,
      props: z,
      ref: T,
      children: M,
      dynamicChildren: k,
      shapeFlag: L,
      patchFlag: I,
      dirs: F,
      cacheIndex: Y,
      memo: Z
    } = u;
    if ((I === -2 || k && k.hasOnce) && (w = !1), T != null && (ut(), kn(T, null, v, u, !0), ht()), Y != null && (!u.ctx || u.ctx === g) && (g.renderCache[Y] = void 0), L & 256 && g.ctx.deactivate(u))
      return;
    const ae = L & 1 && F, ie = !$n(u);
    let be;
    if (ie && (be = z && z.onVnodeBeforeUnmount) && st(be, g, u), L & 6)
      O(u.component, v, E);
    else {
      if (L & 128) {
        u.suspense.unmount(v, E);
        return;
      }
      ae && Pt(u, null, g, "beforeUnmount"), L & 64 ? u.type.remove(
        u,
        g,
        v,
        Ge,
        E
      ) : k && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !k.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (S !== V || I > 0 && I & 64) ? N(
        k,
        g,
        v,
        !1,
        !0
      ) : (S === V && I & 384 || !w && L & 16) && N(M, g, v), E && qn(u);
    }
    const Se = Z != null && Y == null;
    (ie && (be = z && z.onVnodeUnmounted) || ae || Se) && Oe(() => {
      be && st(be, g, u), ae && Pt(u, null, g, "unmounted"), Se && (u.el = null);
    }, v);
  }, qn = (u) => {
    const { type: g, el: v, anchor: E, transition: w } = u, S = g === V;
    if (S && !w) {
      R(v, E);
      return;
    }
    if (g === An) {
      q(u), w && !w.persisted && w.afterLeave && w.afterLeave();
      return;
    }
    const z = S ? ds(u) : u, T = () => {
      S ? d(v) && R(v, E) : s(v), w && !w.persisted && w.afterLeave && w.afterLeave();
    };
    if (z && z.shapeFlag & 1 && w && !w.persisted) {
      const { leave: M, delayLeave: k } = w, L = z.el, I = () => M(L, T);
      k ? k(L, T, I) : I();
    } else
      T();
  }, R = (u, g) => {
    let v;
    for (; u !== g; )
      v = h(u), s(u), u = v;
    s(g);
  }, O = (u, g, v) => {
    const { bum: E, scope: w, job: S, subTree: z, um: T, m: M, a: k } = u;
    Ir(M), Ir(k), E && to(E), w.stop(), S ? (S.flags |= 8, De(z, u, g, v)) : z && (z.transition = u.vnode.transition, De(z, u, g, v)), T && Oe(T, g);
    const L = () => {
      u.isUnmounted = !0;
    };
    L.flags = 16, Oe(L, g);
  }, N = (u, g, v, E = !1, w = !1, S = 0) => {
    for (let z = S; z < u.length; z++)
      De(u[z], g, v, E, w);
  }, G = (u) => {
    if (u.shapeFlag & 6)
      return G(u.component.subTree);
    if (u.shapeFlag & 128)
      return u.suspense.next();
    const g = h(u.anchor || u.el), v = g && g[mc];
    return v ? h(v) : g;
  }, Ne = (u, g, v) => {
    const E = u && g._vnode ? void 0 : u && u.component ? u.component.uid : ff();
    pc(() => {
      u == null ? g._vnode && De(g._vnode, null, null, !0) : _(
        g._vnode || null,
        u,
        g,
        null,
        null,
        null,
        v
      ), g._vnode = u;
    }, E);
  }, Ge = {
    p: _,
    um: De,
    m: Ye,
    r: qn,
    mt: dn,
    mc: ne,
    pc: re,
    pbc: de,
    n: G,
    o: e
  };
  return {
    render: Ne,
    hydrate: void 0,
    createApp: Lc(Ne)
  };
}
function Qo({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Dt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function tf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Sa(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (U(o) && U(s))
    for (let r = 0; r < o.length; r++) {
      const i = o[r];
      let a = s[r];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[r] = lt(s[r]), a.el = i.el), !n && a.patchFlag !== -2 && Sa(i, a)), a.type === Do && (a.patchFlag === -1 && (a = s[r] = lt(a)), a.el = i.el), a.type === An && (a = s[r] = lt(a), a.el = i.el, a.anchor = i.anchor), a.type === tt && !a.el && (a.el = i.el);
    }
}
function nf(e) {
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
function Ea(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Ea(t);
}
function Ir(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function En(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return En(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? En(n.activeBranch) : null;
}
const Aa = (e) => e.__isSuspense, of = /* @__PURE__ */ Symbol("_deferredEnter");
function sf(e, t) {
  t && t.pendingBranch ? U(e) ? t.effects.push(...e) : t.effects.push(e) : fc(e);
}
const V = /* @__PURE__ */ Symbol.for("v-fgt"), Do = /* @__PURE__ */ Symbol.for("v-txt"), tt = /* @__PURE__ */ Symbol.for("v-cmt"), An = /* @__PURE__ */ Symbol.for("v-stc"), Yt = [];
let Be = null;
function m(e = !1) {
  Yt.push(Be = e ? null : []);
}
function Ca() {
  Yt.pop(), Be = Yt[Yt.length - 1] || null;
}
let Rn = 1;
function mo(e, t = !1) {
  Rn += e, e < 0 && Be && t && (Be.hasOnce = !0);
}
function Ma(e) {
  return e.dynamicChildren = Rn > 0 ? Be || Bt : null, Ca(), Rn > 0 && Be && Be.push(e), e;
}
function y(e, t, n, o, s, r) {
  return Ma(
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
function Ot(e, t, n, o, s) {
  return Ma(
    ye(
      e,
      t,
      n,
      o,
      s,
      !0
    )
  );
}
function jn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function hn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Ta = ({ key: e }) => e ?? null, oo = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ge(e) || /* @__PURE__ */ Me(e) || K(e) ? { i: He, r: e, k: t, f: !!n } : e : null);
function c(e, t = null, n = null, o = 0, s = null, r = e === V ? 0 : 1, i = !1, a = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Ta(t),
    ref: t && oo(t),
    scopeId: na,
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
    ctx: He
  };
  return a ? (yo(l, n), r & 128 && e.normalize(l)) : n && (l.shapeFlag |= ge(n) ? 8 : 16), Rn > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Be && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && Be.push(l), l;
}
const ye = rf;
function rf(e, t = null, n = null, o = 0, s = null, r = !1) {
  if ((!e || e === fa) && (e = tt), jn(e)) {
    const a = rn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && yo(a, n), Rn > 0 && !r && Be) {
      const l = a.shapeFlag & 6 ? Be.indexOf(e) : -1;
      l > -1 ? Be[l] = a : Be.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (yf(e) && (e = e.__vccOpts), t) {
    t = af(t);
    let { class: a, style: l } = t;
    a && !ge(a) && (t.class = $e(a)), se(l) && (/* @__PURE__ */ Qs(l) && !U(l) && (l = _e({}, l)), t.style = ze(l));
  }
  const i = ge(e) ? 1 : Aa(e) ? 128 : Ro(e) ? 64 : se(e) ? 4 : K(e) ? 2 : 0;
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
function af(e) {
  return e ? /* @__PURE__ */ Qs(e) ? _e({}, e) : ba(e) ? _e({}, e[Oa] || e) : e : null;
}
function rn(e, t, n = !1, o = !1) {
  const { props: s, ref: r, patchFlag: i, children: a, transition: l } = e, f = t ? lf(s || {}, t) : s, p = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && Ta(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? U(r) ? r.concat(oo(t)) : [r, oo(t)] : oo(t)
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
    ssContent: e.ssContent && rn(e.ssContent),
    ssFallback: e.ssFallback && rn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && o && _n(
    p,
    l.clone(p)
  ), p;
}
function zt(e = " ", t = 0) {
  return ye(Do, null, e, t);
}
function Pe(e, t) {
  const n = ye(An, null, e);
  return n.staticCount = t, n;
}
function J(e = "", t = !1) {
  return t ? (m(), Ot(tt, null, e)) : ye(tt, null, e);
}
function at(e) {
  return e == null || typeof e == "boolean" ? ye(tt) : U(e) ? ye(
    V,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : jn(e) ? lt(e) : ye(Do, null, String(e));
}
function lt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : rn(e);
}
function yo(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (U(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), yo(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !ba(t) ? t._ctx = He : s === 3 && He && (He.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (K(t)) {
    if (o & 65) {
      yo(e, { default: t });
      return;
    }
    t = { default: t, _ctx: He }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [zt(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function lf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = $e([t.class, o.class]));
      else if (s === "style")
        t.style = ze([t.style, o.style]);
      else if (Ao(s)) {
        const r = t[s], i = o[s];
        i && r !== i && !(U(r) && r.includes(i)) ? t[s] = r ? [].concat(r, i) : i : i == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Co(s) && (t[s] = i);
      } else s !== "" && (t[s] = o[s]);
  }
  return t;
}
function st(e, t, n, o = null) {
  et(e, t, 7, [
    n,
    o
  ]);
}
const cf = /* @__PURE__ */ ua();
let za = 0;
function ff() {
  return za;
}
function pf(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || cf, r = {
    uid: za++,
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
    scope: new Ii(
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
    propsOptions: wa(o, s),
    emitsOptions: ha(o, s),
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = Hc.bind(null, r), e.ce && e.ce(r), r;
}
let Te = null;
const df = () => Te || He;
let bo, Pn;
{
  const e = zo(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (r) => {
      s.length > 1 ? s.forEach((i) => i(r)) : s[0](r);
    };
  };
  bo = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Te = n
  ), Pn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Dn = n
  );
}
const Vn = (e) => {
  const t = Te;
  return bo(e), e.scope.on(), () => {
    e.scope.off(), bo(t);
  };
}, Or = () => {
  Te && Te.scope.off(), bo(null);
};
function Na(e) {
  return e.vnode.shapeFlag & 4;
}
let Dn = !1;
function uf(e, t = !1, n = !1) {
  t && Pn(t);
  const { props: o, children: s } = e.vnode, r = Na(e);
  Kc(e, o, r, t), Xc(e, s, n || t);
  const i = r ? hf(e, t) : void 0;
  return t && Pn(!1), i;
}
function hf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Nc);
  const { setup: o } = n;
  if (o) {
    ut();
    const s = e.setupContext = o.length > 1 ? xf(e) : null, r = Vn(e), i = Hn(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = Ei(i);
    if (ht(), r(), (a || e.sp) && !$n(e) && aa(e), a) {
      if (i.then(Or, Or), t)
        return i.then((l) => {
          Pn(!0);
          try {
            Rr(e, l, t);
          } finally {
            Pn(!1);
          }
        }).catch((l) => {
          Oo(l, e, 0, void 0, !0), e.ssrRender = (f, p) => p("<!---->");
        });
      e.asyncDep = i;
    } else
      Rr(e, i);
  } else
    Ia(e);
}
function Rr(e, t, n) {
  K(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : se(t) && (e.setupState = Ji(t)), Ia(e);
}
function Ia(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || ft);
  {
    const s = Vn(e);
    ut();
    try {
      Ic(e);
    } finally {
      ht(), s();
    }
  }
}
const Oa = /* @__PURE__ */ Symbol(), gf = {
  get(e, t) {
    return Ae(e, "get", ""), t === Oa ? e : e[t];
  }
};
function xf(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, gf),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Lo(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Ji(ec(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Sn)
        return Sn[n](e);
    },
    has(t, n) {
      return n in t || n in Sn;
    }
  })) : e.proxy;
}
function mf(e, t = !0) {
  return K(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function yf(e) {
  return K(e) && "__vccOpts" in e;
}
const j = (e, t) => /* @__PURE__ */ rc(e, t, Dn);
function bf(e, t, n) {
  try {
    mo(-1);
    const o = arguments.length;
    return o === 2 ? se(t) && !U(t) ? jn(t) ? ye(e, null, [t]) : ye(e, t) : ye(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && jn(n) && (n = [n]), ye(e, t, n));
  } finally {
    mo(1);
  }
}
const vf = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ms;
const jr = typeof window < "u" && window.trustedTypes;
if (jr)
  try {
    ms = /* @__PURE__ */ jr.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Ra = ms ? (e) => ms.createHTML(e) : (e) => e, wf = "http://www.w3.org/2000/svg", _f = "http://www.w3.org/1998/Math/MathML", bt = typeof document < "u" ? document : null, Pr = bt && /* @__PURE__ */ bt.createElement("template"), kf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? bt.createElementNS(wf, e) : t === "mathml" ? bt.createElementNS(_f, e) : n ? bt.createElement(e, { is: n }) : bt.createElement(e);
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
      Pr.innerHTML = Ra(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Pr.content;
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
}, $f = /* @__PURE__ */ Symbol("_vtc");
function Sf(e, t, n) {
  const o = e[$f];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const vo = /* @__PURE__ */ Symbol("_vod"), ja = /* @__PURE__ */ Symbol("_vsh"), Ef = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[vo] = Af(e, n);
    const { transition: o } = n;
    o && t ? o.beforeEnter(e) : gn(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: o }) {
    !t != !n && (o ? t ? (o.beforeEnter(e), gn(e, !0), o.enter(e)) : o.leave(e, () => {
      gn(e, !1);
    }) : gn(e, t));
  },
  beforeUnmount(e, { value: t }) {
    gn(e, t);
  }
};
function gn(e, t) {
  e.style.display = t ? e[vo] : "none", e[ja] = !t;
}
let Gn;
function Af(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (Pa(Gn || (Gn = document.createElement("div")), null, o), n = Gn.style.display, Gn.style.cssText = ""), n === "none" ? "" : n;
}
const Cf = /* @__PURE__ */ Symbol(""), Mf = /(?:^|;)\s*display\s*:/;
function Pa(e, t, n) {
  const o = e.style, s = ge(n);
  let r = !1;
  if (n && !s) {
    if (t)
      if (ge(t))
        for (const i of t.split(";")) {
          const a = i.slice(0, i.indexOf(":")).trim();
          n[a] == null && yn(o, a, "");
        }
      else
        for (const i in t)
          n[i] == null && yn(o, i, "");
    for (const i in n) {
      i === "display" && (r = !0);
      const a = n[i];
      a != null ? zf(
        e,
        i,
        !ge(t) && t ? t[i] : void 0,
        a
      ) || yn(o, i, a) : yn(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[Cf];
      i && (n += ";" + i), o.cssText = n, r = Mf.test(n);
    }
  } else t && e.removeAttribute("style");
  vo in e && ((!s || t !== n) && (e[vo] = r ? o.display : ""), e[ja] && (o.display = "none"));
}
const Jn = /\s*!important$/;
function yn(e, t, n) {
  if (U(n))
    n.forEach((o) => yn(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    Jn.test(n) ? e.setProperty(t, n.replace(Jn, ""), "important") : e.setProperty(t, n);
  else {
    const o = Tf(e, t);
    Jn.test(n) ? e.setProperty(
      Wt(o),
      n.replace(Jn, ""),
      "important"
    ) : e[o] = n;
  }
}
const Dr = ["Webkit", "Moz", "ms"], Zo = {};
function Tf(e, t) {
  const n = Zo[t];
  if (n)
    return n;
  let o = je(t);
  if (o !== "filter" && o in e)
    return Zo[t] = o;
  o = To(o);
  for (let s = 0; s < Dr.length; s++) {
    const r = Dr[s] + o;
    if (r in e)
      return Zo[t] = r;
  }
  return t;
}
function zf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ge(o) && n === o;
}
const Lr = "http://www.w3.org/1999/xlink";
function Fr(e, t, n, o, s, r = Nl(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Lr, t.slice(6, t.length)) : e.setAttributeNS(Lr, t, n) : n == null || r && !Ti(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : dt(n) ? String(n) : n
  );
}
function Hr(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Ra(n) : n);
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
    a === "boolean" ? n = Ti(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function en(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function Nf(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const Br = /* @__PURE__ */ Symbol("_vei");
function If(e, t, n, o, s = null) {
  const r = e[Br] || (e[Br] = {}), i = r[t];
  if (o && i)
    i.value = o;
  else {
    const [a, l] = jf(t);
    if (o) {
      const f = r[t] = Lf(
        o,
        s
      );
      en(e, a, f, l);
    } else i && (Nf(e, a, i, l), r[t] = void 0);
  }
}
const Of = /(Once|Passive|Capture)$/, Rf = /^on:?(?:Once|Passive|Capture)$/;
function jf(e) {
  let t, n;
  for (; (n = e.match(Of)) && !Rf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Wt(e.slice(2)), t];
}
let es = 0;
const Pf = /* @__PURE__ */ Promise.resolve(), Df = () => es || (Pf.then(() => es = 0), es = Date.now());
function Lf(e, t) {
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
        f && et(
          f,
          t,
          5,
          a
        );
      }
    } else
      et(
        s,
        t,
        5,
        [o]
      );
  };
  return n.value = e, n.attached = Df(), n;
}
const Vr = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Ff = (e, t, n, o, s, r) => {
  const i = s === "svg";
  t === "class" ? Sf(e, o, i) : t === "style" ? Pa(e, n, o) : Ao(t) ? Co(t) || If(e, t, n, o, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Hf(e, t, o, i)) ? (Hr(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Fr(e, t, o, i, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Bf(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ge(o))) ? Hr(e, je(t), o, r, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), Fr(e, t, o, i));
};
function Hf(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Vr(t) && K(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return Vr(t) && ge(n) ? !1 : t in e;
}
function Bf(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = je(t);
  return Array.isArray(n) ? n.some((s) => je(s) === o) : Object.keys(n).some((s) => je(s) === o);
}
const Ur = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return U(t) ? (n) => to(t, n) : t;
};
function Vf(e) {
  e.target.composing = !0;
}
function qr(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Xn = /* @__PURE__ */ Symbol("_assign"), Qn = /* @__PURE__ */ Symbol("_initialValue");
function ts(e, t, n) {
  return t && (e = e.trim()), n && (e = qs(e)), e;
}
const Uf = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[Qn] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Qn] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Xn] = Ur(s);
    const r = o || s.props && s.props.type === "number";
    en(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Xn](ts(e.value, n, r));
    }), (n || r) && en(e, "change", () => {
      e.value = ts(e.value, n, r);
    }), t || (en(e, "compositionstart", Vf), en(e, "compositionend", qr), en(e, "change", qr));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", r = e[Qn];
    delete e[Qn], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[Xn](ts(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: r } }, i) {
    if (e[Xn] = Ur(i), e.composing) return;
    const a = (r || e.type === "number") && !/^0\d/.test(e.value) ? qs(e.value) : e.value, l = t ?? "";
    if (a === l)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === l) || (e.value = l);
  }
}, qf = /* @__PURE__ */ _e({ patchProp: Ff }, kf);
let Yr;
function Yf() {
  return Yr || (Yr = Zc(qf));
}
const Kf = ((...e) => {
  const t = Yf().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = Gf(o);
    if (!s) return;
    const r = t._component;
    !K(r) && !r.render && !r.template && (r.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, Wf(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function Wf(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Gf(e) {
  return ge(e) ? document.querySelector(e) : e;
}
const Jf = {
  CHAT_CHANGED: "chat_id_changed",
  CHARACTER_EDITED: "character_edited",
  CHARACTER_DELETED: "characterDeleted",
  CHARACTER_RENAMED: "character_renamed"
};
class We extends Error {
  constructor(t, n) {
    super(t, n), this.name = "TavernAdapterError";
  }
}
function Da() {
  return globalThis.SillyTavern;
}
function Xf(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function or() {
  var e;
  try {
    return typeof ((e = Da()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Gt() {
  const e = Da();
  if (!e || typeof e.getContext != "function")
    throw new We(
      "无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。"
    );
  let t;
  try {
    t = e.getContext();
  } catch (n) {
    throw new We("无法连接酒馆：调用 SillyTavern.getContext() 失败。", {
      cause: n
    });
  }
  if (!t || typeof t != "object")
    throw new We("无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。");
  return t;
}
function Ln() {
  let e;
  try {
    e = Gt();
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
function Qf() {
  let e;
  try {
    e = Gt().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...Jf };
  if (t && typeof t == "object")
    for (const [o, s] of Object.entries(t))
      typeof s == "string" && (n[o] = s);
  if (e && typeof e == "object")
    for (const [o, s] of Object.entries(e))
      typeof s == "string" && (n[o] = s);
  return n;
}
function Zf() {
  let e;
  try {
    e = Gt().eventSource;
  } catch {
    e = void 0;
  }
  if (e && typeof e.on == "function")
    return e;
  const t = globalThis.eventSource;
  if (t && typeof t.on == "function")
    return t;
  throw new We("无法订阅酒馆事件：eventSource 不可用。");
}
function ep(e) {
  const t = Qf();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function an(e, t) {
  if (typeof t != "function")
    throw new We("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new We("订阅酒馆事件失败：事件名不能为空。");
  const n = ep(e), o = Zf();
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
function tp() {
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
function np() {
  let e;
  try {
    const o = Gt();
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
    const o = tp();
    o && (t["X-CSRF-Token"] = o);
  }
  return t;
}
async function op(e) {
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
async function sp(e, t) {
  if (!e || typeof e != "object")
    throw new We("保存角色卡失败：当前角色不存在或尚未加载。");
  const n = e.avatar;
  if (typeof n != "string" || n.trim() === "")
    throw new We(
      "保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。"
    );
  const o = globalThis.fetch;
  if (typeof o != "function")
    throw new We("保存角色卡失败：当前环境不支持 fetch。");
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
    throw new We("保存角色卡失败：小手机状态无法序列化为 JSON。", {
      cause: f
    });
  }
  let i;
  try {
    i = await o("/api/characters/merge-attributes", {
      method: "POST",
      headers: np(),
      body: r
    });
  } catch (f) {
    throw new We(
      `保存角色卡失败：无法连接酒馆服务器（${Xf(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const f = i && typeof i.status == "number" ? i.status : 0, p = i && typeof i.statusText == "string" ? i.statusText : "", d = await op(i), h = f ? `HTTP ${f}${p ? ` ${p}` : ""}` : "未知状态";
    throw new We(
      `保存角色卡失败：酒馆返回 ${h}${d ? `（${d}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, l = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  l.smallphone = t, a.extensions = l, e.data = a;
}
const La = "smallphone", Nt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, rp = 0, ip = 1;
class ys extends Error {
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
function sr(e) {
  return typeof e == "string" && e.trim() !== "" ? e : void 0;
}
function fn(e) {
  if (typeof e != "string") return e;
  const t = e.trim();
  if (!t || !/^[\[{]/.test(t)) return e;
  try {
    return JSON.parse(t);
  } catch {
    return e;
  }
}
function Fa(e) {
  const t = fn(e);
  return ue(t) ? t : {};
}
function pn(e) {
  const t = fn(e);
  return Array.isArray(t) ? t : [];
}
function bs(e) {
  if (Array.isArray(e))
    return e.map((t) => bs(t));
  if (ue(e)) {
    const t = {};
    for (const [n, o] of Object.entries(e))
      t[n] = bs(o);
    return t;
  }
  return e;
}
function Ha(e) {
  if (!e || typeof e != "object") return {};
  const t = e.data;
  if (!ue(t)) return {};
  const n = t.extensions;
  if (!ue(n)) return {};
  const o = n[Nt.extension];
  if (!ue(o)) return {};
  const s = fn(o[Nt.variables]);
  return ue(s) ? s : {};
}
function ap(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!ue(t)) return;
  const n = t.extensions;
  if (ue(n))
    return n[La];
}
function Ba(e) {
  if (!ue(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!ue(t) || !ue(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!ue(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !ue(n.map) || !ue(e.modules)) return !1;
  const o = e.settings;
  return !(!ue(o) || !ue(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function lp(e) {
  const t = Fa(e);
  return {
    id: sr(t.id) ?? "user",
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
    roleCode: rp
  };
}
function cp(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: sr(n.id) ?? `legacy-contact-${o + 1}`,
      name: le(n.name),
      nickname: le(n.nickname),
      avatar: le(n.avatar),
      email: le(n.email),
      chatBg: le(n.chatBg),
      dynamicBg: le(n.dynamicBg),
      onlineStyle: le(n.onlineStyle),
      roleCode: ip + o
    });
  }
  return t;
}
function Kr(e) {
  const t = fn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function fp(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: sr(n.id) ?? `legacy-group-${o + 1}`,
      name: le(n.name),
      avatar: le(n.avatar),
      mainMembers: Kr(n.mainMembers),
      otherMembers: Kr(n.otherMembers),
      description: le(n.description),
      chatBg: le(n.chatBg)
    });
  }
  return t;
}
function Wr(e) {
  return pn(e).filter((t) => typeof t == "string" && t !== "");
}
function pp(e) {
  const t = [];
  for (const n of pn(e)) {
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
function dp(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function wo(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function up(e) {
  const t = wo(e[Nt.stickers]), n = wo(e[Nt.stickerLibrary]), o = [], s = /* @__PURE__ */ new Set();
  for (const r of [...t, ...n]) {
    const i = `${r.name}\0${r.url}`;
    s.has(i) || (s.add(i), o.push(r));
  }
  return o;
}
function hp(e) {
  const t = fn(e);
  return ue(t) ? bs(t) : { name: "", districts: [] };
}
function gp(e, t) {
  return {
    backgrounds: Wr(e.backgrounds),
    randomAvatars: Wr(e.randomAvatars),
    music: pp(e.music),
    fonts: dp(e.fonts),
    stickers: up(t),
    map: hp(e.map)
  };
}
function xp(e, t = Date.now()) {
  const n = Ha(e), o = Fa(n[Nt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: lp(o.user),
      contacts: cp(o.characters),
      groups: fp(o.groups)
    },
    assets: gp(o, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function mp(e) {
  const t = Ha(e), n = fn(t[Nt.phoneData]);
  return ue(n) && Object.keys(n).length > 0 ? !0 : wo(t[Nt.stickers]).length > 0 || wo(t[Nt.stickerLibrary]).length > 0;
}
function vs(e) {
  const t = ap(e);
  if (t != null) {
    if (!Ba(t))
      throw new ys(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: xp(e),
    isNew: !0,
    source: mp(e) ? "legacy" : "empty"
  };
}
async function yp(e, t) {
  if (!e || typeof e != "object")
    throw new ys("保存小手机数据失败：当前没有可保存的角色。");
  if (!Ba(t))
    throw new ys("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, o = Date.now(), s = o > n ? o : n + 1, r = { ...t, updatedAt: s };
  await sp(e, r), t.updatedAt = s;
  const i = ue(e.data) ? e.data : {}, a = ue(i.extensions) ? i.extensions : {};
  return a[La] = t, i.extensions = a, e.data = i, t;
}
function bp(e, t = {}) {
  if (typeof e != "function") return () => {
  };
  const n = Array.isArray(t.events) && t.events.length > 0 ? t.events.filter((i) => typeof i == "string" && i !== "") : ["CHAT_CHANGED", "CHARACTER_EDITED"], o = [];
  for (const i of n)
    try {
      o.push(
        an(i, () => {
          let a = null;
          try {
            a = Ln();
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
      i = Ln();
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
const $ = /* @__PURE__ */ Fn({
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
let Ct = null, _t = null, ns = !1;
function _o(e) {
  return e instanceof Error ? e.message : String(e);
}
async function Va() {
  if (!($.initialized || ns)) {
    ns = !0;
    try {
      if (!or()) {
        $.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = Ln();
      if ($.character = e, !e) {
        $.error = "当前没有选中角色卡，请先进到一张角色卡。", $.ready = !0, $.initialized = !0;
        return;
      }
      const t = vs(e);
      $.state = t.state, $.savedAt = t.state.updatedAt || null, $.error = null, $.ready = !0, $.initialized = !0, t.isNew && await Ho(), Ct == null || Ct(), Ct = bp((n) => {
        var o;
        if (!n) {
          $.character = null, $.state = null, $.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((o = $.character) == null ? void 0 : o.avatar) && $.state) {
          if (!$.saving)
            try {
              const s = vs(n);
              s.source === "smallphone" && ($.state = s.state, $.character = n);
            } catch (s) {
              $.error = _o(s);
            }
          return;
        }
        Ua(n);
      });
    } catch (e) {
      $.error = _o(e), $.ready = !0, $.initialized = !0;
    } finally {
      ns = !1;
    }
  }
}
async function Ua(e = Ln()) {
  try {
    if (_t && (clearTimeout(_t), _t = null), $.character = e, $.error = null, $.activeModule = null, $.activeConversation = null, !e) {
      $.state = null, $.error = "当前没有选中角色卡。";
      return;
    }
    const t = vs(e);
    $.state = t.state, $.savedAt = t.state.updatedAt || null, $.saveError = null, t.isNew && await Ho();
  } catch (t) {
    $.state = null, $.error = _o(t);
  }
}
function Fo(e = 350) {
  _t && clearTimeout(_t), _t = setTimeout(() => {
    _t = null, Ho();
  }, e);
}
async function Ho() {
  const e = $.character, t = $.state;
  if (!e || !t) return !1;
  $.saving = !0;
  try {
    return await yp(/* @__PURE__ */ Q(e), /* @__PURE__ */ Q(t)), $.savedAt = t.updatedAt, $.saveError = null, !0;
  } catch (n) {
    return $.saveError = _o(n), !1;
  } finally {
    $.saving = !1;
  }
}
function Gr() {
  $.visible = !0, $.initialized || Va();
}
function Jr() {
  $.visible = !1;
}
function Zn(e) {
  $.activeModule = e, $.activeConversation = null;
}
function ln() {
  $.activeModule = null, $.activeConversation = null;
}
function vp() {
  _t && clearTimeout(_t), Ct == null || Ct(), Ct = null;
}
const wp = 4, _p = 2, qa = 1, kp = 65535, $p = 0, Sp = 255, Ep = 0, ws = 2e3, Xr = 2099;
class Kt extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const Ap = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, Cp = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function Ee(e) {
  return String(e).padStart(2, "0");
}
function Mp(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function Tp(e, t) {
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
      return Mp(e) ? 29 : 28;
    default:
      return 0;
  }
}
function Ya(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > Tp(e.year, e.month) ? `${e.year} 年 ${Ee(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function Qr(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new Kt(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new Kt(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function zp(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new Kt("日期时间无效：Invalid Date");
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
    throw new Kt(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = Ap.exec(t);
  if (!n)
    throw new Kt(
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
function _s(e, t, n) {
  let o, s, r;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, s = e.floor, r = e.roleCode) : (o = e, s = t, r = n), Qr("楼层号 floor", s, qa, kp), Qr("角色编码 roleCode", r, $p, Sp);
  const i = zp(o);
  if (i.year < ws || i.year > Xr)
    throw new Kt(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${ws}–${Xr}`
    );
  const a = Ya(i);
  if (a !== null)
    throw new Kt(`日期时间无效：${a}`);
  const l = s.toString(16).toUpperCase().padStart(wp, "0"), f = r.toString(16).toUpperCase().padStart(_p, "0"), p = Ee(i.year % 100) + Ee(i.month) + Ee(i.day) + Ee(i.hour) + Ee(i.minute) + Ee(i.second);
  return `${l}${p}${f}`;
}
function ks(e) {
  if (typeof e != "string")
    return null;
  const t = Cp.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < qa)
    return null;
  const s = {
    year: ws + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (Ya(s) !== null)
    return null;
  const r = t[8], i = parseInt(r, 16), a = `${s.year}-${Ee(s.month)}-${Ee(s.day)} ${Ee(s.hour)}:${Ee(s.minute)}:${Ee(s.second)}`, l = s.second === 0 ? `${Ee(s.hour)}:${Ee(s.minute)}` : `${Ee(s.hour)}:${Ee(s.minute)}:${Ee(s.second)}`;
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
    isSelf: i === Ep
  };
}
function rr(e) {
  return typeof e == "string" && ks(e) !== null;
}
const Np = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Ip = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, Op = /^[0-9A-Za-z]{18}$/, Rp = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, jp = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function Pp(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (h, x, b, _) => {
    var C;
    (C = t.onIssue) == null || C.call(t, { line: h, code: x, message: b, raw: _ });
  }, o = e.split(/\r\n|\r|\n/), s = [];
  let r = null, i = null;
  for (let h = 0; h < o.length; h += 1) {
    const x = o[h], b = h + 1, _ = x.trim();
    if (_ === "")
      continue;
    const C = Np.exec(_);
    if (C !== null) {
      const xe = C[2].trim();
      if (i = null, xe === "") {
        r = null, n(b, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", x);
        continue;
      }
      r = {
        kind: C[1] === "私聊" ? "private" : "group",
        conversationName: xe,
        startLine: b
      };
      continue;
    }
    const P = _.split(/\s+/, 1)[0] ?? "";
    if (!Op.test(P))
      continue;
    if (r === null) {
      n(b, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", x);
      continue;
    }
    const D = Ip.exec(_);
    if (D === null) {
      n(b, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", x);
      continue;
    }
    const B = D[1], q = ks(B);
    if (q === null) {
      n(b, "invalid-id", `消息编号无效：${B}`, x);
      continue;
    }
    const te = Number(D[2]), H = Number(D[3]), X = D[4] === void 0 ? 0 : Number(D[4]);
    if (te !== q.hour || H !== q.minute || X !== q.second) {
      n(
        b,
        "time-mismatch",
        `显示时间 ${String(te).padStart(2, "0")}:${String(H).padStart(2, "0")}:${String(X).padStart(2, "0")} 与编号中的时间 ${q.dateTime} 不一致`,
        x
      );
      continue;
    }
    const ne = D[5].trim();
    let me, de;
    if (r.kind === "group") {
      const xe = /^(\S+)\s+(\S.*)$/.exec(ne);
      if (xe === null || xe[1].startsWith("@")) {
        n(b, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", x);
        continue;
      }
      me = xe[1], de = xe[2].trim();
    } else
      me = r.conversationName, de = ne;
    const W = {
      kind: r.kind,
      conversationName: r.conversationName,
      sender: me,
      text: de,
      decoded: q,
      line: b,
      raw: x
    };
    i === null && (i = {
      kind: r.kind,
      conversationName: r.conversationName,
      startLine: r.startLine,
      messages: []
    }, s.push(i)), i.messages.push(W);
  }
  const a = /* @__PURE__ */ new Map();
  for (const h of s)
    for (const x of h.messages)
      a.has(x.decoded.id) || a.set(x.decoded.id, x.sender);
  const l = /* @__PURE__ */ new Map(), f = (h) => {
    var C;
    const x = a.get(h);
    if (x !== void 0)
      return x;
    if (l.has(h))
      return l.get(h) ?? null;
    const b = (C = t.resolveSender) == null ? void 0 : C.call(t, h), _ = typeof b == "string" && b.trim() !== "" ? b.trim() : null;
    return l.set(h, _), _;
  }, p = (h) => {
    const { text: x, line: b, raw: _ } = h, C = [], P = /* @__PURE__ */ new Set(), D = x.replace(Rp, (de, W) => (ks(W) === null ? n(b, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${W}`, _) : P.has(W) || (P.add(W), C.push(W)), " ".repeat(de.length))), B = [], q = /* @__PURE__ */ new Set();
    for (const de of D.matchAll(jp)) {
      const W = de[1];
      q.has(W) || (q.add(W), B.push(W));
    }
    const te = /* @__PURE__ */ new Map();
    for (const de of C) {
      const W = f(de);
      W !== null && te.set(de, W);
    }
    const H = C[0] ?? null, X = H === null ? null : te.get(H) ?? null, ne = [...B], me = new Set(ne);
    for (const de of C) {
      const W = te.get(de);
      W !== void 0 && !me.has(W) && (me.add(W), ne.push(W));
    }
    return { quotedId: H, quotedIds: C, quotedSender: X, mentions: B, mentionedNames: ne };
  }, d = [];
  for (const h of s) {
    const x = {
      kind: h.kind,
      conversationName: h.conversationName,
      messages: [],
      startLine: h.startLine
    };
    for (const b of h.messages) {
      const _ = p(b);
      x.messages.push({
        ...b.decoded,
        kind: b.kind,
        conversationName: b.conversationName,
        sender: b.sender,
        text: b.text,
        quotedId: _.quotedId,
        quotedIds: _.quotedIds,
        quotedSender: _.quotedSender,
        mentions: _.mentions,
        mentionedNames: _.mentionedNames,
        line: b.line
      });
    }
    d.push(x);
  }
  return { blocks: d };
}
function Dp(e, t = {}) {
  const { blocks: n } = Pp(e, t), o = [];
  for (const s of n)
    for (const r of s.messages)
      o.push(r);
  return o;
}
const Lp = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, Fp = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, Hp = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Ht(e) {
  return String(e).padStart(2, "0");
}
function Bp(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function Vp(e) {
  const { year: t, month: n, day: o } = Bp(e);
  return `${t}-${Ht(n)}-${Ht(o)}`;
}
function Up(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = Vp(t.date), s = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, r = Math.min(Math.max(s, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), l = [];
  let f = null;
  for (let p = 0; p < a.length; p += 1) {
    const d = a[p], h = p + 1, x = d.trim();
    if (x === "") {
      l.push(d);
      continue;
    }
    const b = Lp.exec(x);
    if (b) {
      f = {
        kind: b[1] === "私聊" ? "private" : "group",
        conversationName: b[2].trim()
      }, l.push(d);
      continue;
    }
    if (f === null) {
      l.push(d);
      continue;
    }
    const _ = Fp.exec(x);
    if (_ && rr(_[1])) {
      i.add(_[1]), n.ids.push({
        line: h,
        id: _[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), l.push(d);
      continue;
    }
    const C = Hp.exec(x);
    if (!C) {
      l.push(d);
      continue;
    }
    const P = Number(C[1]), D = Number(C[2]), B = C[3].trim();
    if (P > 23 || D > 59 || B === "") {
      n.skippedLines.push(h), l.push(d);
      continue;
    }
    let q, te;
    if (f.kind === "private")
      q = f.conversationName, te = B;
    else {
      const W = B.search(/\s/);
      if (W <= 0) {
        n.skippedLines.push(h), l.push(d);
        continue;
      }
      if (q = B.slice(0, W), te = B.slice(W + 1).trim(), te === "") {
        n.skippedLines.push(h), l.push(d);
        continue;
      }
    }
    const H = Math.min(Math.max(Math.floor(t.roleCodeForSender(q, f.kind, f.conversationName)), 0), 255);
    let X = 0, ne = "";
    for (; X < 60; X += 1) {
      const W = _s({
        dateTime: `${o} ${Ht(P)}:${Ht(D)}:${Ht(X)}`,
        floor: r,
        roleCode: H
      });
      if (!i.has(W)) {
        ne = W;
        break;
      }
    }
    if (ne === "") {
      n.skippedLines.push(h), l.push(d);
      continue;
    }
    i.add(ne), n.ids.push({ line: h, id: ne, kind: f.kind, conversationName: f.conversationName, sender: q });
    const me = `${Ht(P)}:${Ht(D)}`, de = f.kind === "private" ? te : `${q} ${te}`;
    l.push(`${ne} ${me} ${de}`);
  }
  return n.text = l.join(`
`), n;
}
function pt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function os(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Ka(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function Wa(e) {
  return !pt(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: os(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: os(e.mentions),
    mentionedNames: os(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode,
    ...e.unread === !0 ? { unread: !0 } : {}
  };
}
function qp(e, t = !1) {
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
    ...t ? { unread: !0 } : {}
  };
}
function ss(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function Yp(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && !!e.unread == !!t.unread && ss(e.quotedIds, t.quotedIds) && ss(e.mentions, t.mentions) && ss(e.mentionedNames, t.mentionedNames);
}
function Ga() {
  var n;
  const e = (n = $.state) == null ? void 0 : n.modules;
  if (!pt(e)) return [];
  const t = e.messages;
  return !pt(t) || !Array.isArray(t.records) ? [] : t.records;
}
function Kp() {
  const e = $.state;
  if (!e) return null;
  pt(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (pt(n) && Array.isArray(n.records))
    return n;
  const o = { records: [] };
  return t.messages = o, o;
}
function Bo() {
  const e = Ga();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = Wa(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort(Ka);
}
function Wp(e, t) {
  return Bo().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function so(e, t) {
  return `${e}:${t}`;
}
function Gp() {
  var i;
  const e = (i = $.state) == null ? void 0 : i.profile, t = Bo(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const a of t) {
    const l = so(a.kind, a.conversationName);
    n.set(l, a), o.set(l, (o.get(l) ?? 0) + 1);
  }
  const s = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = so("private", l);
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
    const l = typeof a.name == "string" ? a.name : "", f = so("group", l);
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
function eo() {
  return { parsed: 0, added: 0, updated: 0 };
}
let ro = null;
function Zr(e, t = null) {
  ro = e !== null && typeof t == "string" && t !== "" ? { kind: e, name: t } : null;
}
function ei(e, t) {
  var r;
  const n = (r = $.state) == null ? void 0 : r.modules;
  if (!pt(n)) return !1;
  const o = n.messages;
  if (!pt(o) || !Array.isArray(o.records)) return !1;
  let s = !1;
  for (const i of o.records)
    pt(i) && (i.kind !== e || i.conversationName !== t || i.unread === !0 && (delete i.unread, s = !0));
  return s && Fo(), s;
}
function Jp(e, t) {
  return ro !== null && ro.kind === e && ro.name === t;
}
function Xp(e, t, n) {
  var r, i;
  const o = ((i = (r = $.state) == null ? void 0 : r.profile) == null ? void 0 : i.contacts) ?? [];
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
function io(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !$.state) return eo();
  const n = /* @__PURE__ */ new Map();
  for (const p of Ga()) {
    const d = Wa(p);
    d !== null && n.set(d.id, d);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(ir().length + 1, 65535), s = t.date ?? /* @__PURE__ */ new Date(), r = Up(e, { floor: o, date: s, roleCodeForSender: Xp }), i = Dp(r.text, {
    resolveSender: (p) => {
      var d;
      return ((d = n.get(p)) == null ? void 0 : d.sender) ?? null;
    }
  });
  if (i.length === 0) return eo();
  const a = Kp();
  if (!a) return eo();
  let l = 0, f = 0;
  for (const p of i) {
    const d = qp(p, !Jp(p.kind, p.conversationName)), h = n.get(d.id);
    if (h === void 0) {
      n.set(d.id, d), l += 1;
      continue;
    }
    const x = {
      ...h,
      ...d,
      quotedIds: [...d.quotedIds],
      mentions: [...d.mentions],
      mentionedNames: [...d.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: d.quotedId !== null ? d.quotedSender ?? h.quotedSender : null
    };
    h.unread === !0 ? x.unread = !0 : delete x.unread, Yp(h, x) || (n.set(d.id, x), f += 1);
  }
  for (const [p, d] of n) {
    if (d.quotedId === null || d.quotedSender !== null) continue;
    const h = n.get(d.quotedId);
    h !== void 0 && h.sender !== "" && (n.set(p, { ...d, quotedSender: h.sender }), f += 1);
  }
  return l === 0 && f === 0 ? { parsed: i.length, added: 0, updated: 0 } : (a.records = [...n.values()].sort(Ka), Fo(), { parsed: i.length, added: l, updated: f });
}
function ao(e) {
  return !pt(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function ir() {
  try {
    const e = Gt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const ti = 30;
function $s(e = ti) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!$.state) return t;
  const n = ir();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : ti, s = [], r = [];
  for (let i = n.length - 1; i >= 0 && s.length < o; i -= 1) {
    const a = n[i];
    ao(a) && (s.push(a), r.push(i));
  }
  s.reverse(), r.reverse();
  for (let i = 0; i < s.length; i += 1) {
    const a = s[i];
    t.scanned += 1;
    const l = io(a.mes, {
      floor: r[i] + 1,
      date: Ss(a)
    });
    t.parsed += l.parsed, t.added += l.added, t.updated += l.updated;
  }
  return t;
}
function Qp(e) {
  for (const n of e)
    if (ao(n)) return io(n.mes);
  const t = ir();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const s = t[o];
    if (ao(s))
      return io(s.mes, {
        floor: o + 1,
        date: Ss(s)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (ao(o))
      return io(o.mes, {
        floor: n + 1,
        date: Ss(o)
      });
  }
  return null;
}
function Ss(e) {
  const t = pt(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const Zp = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let Ja = [];
function ed() {
  ni();
  const e = [];
  for (const t of Zp)
    try {
      e.push(
        an(t, (...n) => {
          try {
            Qp(n);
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
      an("CHAT_CHANGED", () => {
        try {
          $s();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return Ja = e, ni;
}
function ni() {
  for (const e of Ja.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const Fe = /* @__PURE__ */ new Map(), Es = "smallphone_outbox_v1";
function As() {
  try {
    if (typeof sessionStorage > "u") return;
    if (Fe.size === 0) {
      sessionStorage.removeItem(Es);
      return;
    }
    sessionStorage.setItem(Es, JSON.stringify([...Fe.values()]));
  } catch {
  }
}
function td(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return typeof t.id == "string" && rr(t.id) && (t.kind === "private" || t.kind === "group") && typeof t.conversationName == "string" && t.conversationName !== "" && typeof t.text == "string" && t.text !== "" && typeof t.createdAt == "number" && Number.isFinite(t.createdAt);
}
function nd() {
  if (!(typeof sessionStorage > "u"))
    try {
      const e = sessionStorage.getItem(Es);
      if (!e) return;
      const t = JSON.parse(e);
      if (!Array.isArray(t)) return;
      Fe.clear(), Xa();
      for (const n of t) {
        if (!td(n)) continue;
        const o = {
          id: n.id,
          kind: n.kind,
          conversationName: n.conversationName,
          text: n.text,
          createdAt: n.createdAt
        };
        Fe.set(o.id, o), St.some((s) => s.id === o.id) || St.push({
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
const St = /* @__PURE__ */ Fn([]);
function od(e, t) {
  return St.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function Xa() {
  for (let e = St.length - 1; e >= 0; e -= 1) {
    const t = St[e];
    Fe.has(t.id) || St.splice(e, 1);
  }
}
function oi(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function sd(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = Gt();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let s = e.getTime(), r = _s({ dateTime: new Date(s), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (Fe.has(r) || St.some((l) => l.id === r)); i += 1)
    s += 1e3, r = _s({ dateTime: new Date(s), floor: o, roleCode: 0 });
  return r;
}
function rd(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function Qa(e, t) {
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
function id(e) {
  return `(${e})`;
}
function ad(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function ld(e, t) {
  const n = id(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : ad(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function cd(e, t, n) {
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
    r = sd(/* @__PURE__ */ new Date());
  } catch (l) {
    return { ok: !1, error: `生成消息编号失败：${oi(l)}` };
  }
  const i = Date.now();
  Fe.set(r, { id: r, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; Fe.size > a; ) {
    const l = Fe.keys().next().value;
    if (l === void 0) break;
    Fe.delete(l);
  }
  As();
  try {
    Qa(s, ld(s.value, r));
  } catch (l) {
    return Fe.delete(r), As(), { ok: !1, error: `无法写入酒馆输入栏：${oi(l)}` };
  }
  return St.push({
    id: r,
    kind: e,
    conversationName: t,
    text: o,
    createdAt: i,
    status: "pending"
  }), { ok: !0, id: r };
}
const si = /\(([0-9A-F]{18})\)/g;
function ar(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  si.lastIndex = 0;
  const o = t.replace(si, (f, p) => {
    const d = Fe.get(p);
    return d === void 0 || n.some((h) => h.id === p) ? f : (n.push(d), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const s = /\u0001(\d+)\u0001/g;
  let r = "", i = 0, a;
  for (; (a = s.exec(o)) !== null; ) {
    const f = n[Number(a[1])], p = rd(f), d = o.slice(i, a.index);
    d === "" ? r !== "" && (r += `

`) : /^\s+$/.test(d) ? r !== "" ? r += `

` : r += d : (r += d, r = `${r.replace(/\s+$/, "")}

`), r += p, i = s.lastIndex;
  }
  const l = o.slice(i);
  l !== "" && (/^\s+$/.test(l) || (r !== "" && (r += `

`), r += l.replace(/^\s+/, ""))), Qa(e, r);
  for (const f of n) {
    Fe.delete(f.id);
    const p = St.find((d) => d.id === f.id);
    p && (p.status = "expanded");
  }
  return As(), !0;
}
function fd(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function ri(e) {
  if (fd(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    ar(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function ii(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      ar(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", o);
    }
}
function ai(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      ar(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", o);
    }
}
let Cn = null;
function pd() {
  return dd(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", ri, !0), document.addEventListener("keydown", ii, !0), document.addEventListener("submit", ai, !0), Cn = () => {
    document.removeEventListener("click", ri, !0), document.removeEventListener("keydown", ii, !0), document.removeEventListener("submit", ai, !0), Cn = null;
  }, Cn);
}
function dd() {
  const e = Cn;
  Cn = null, e && e();
}
if (typeof window < "u" && typeof sessionStorage < "u")
  try {
    nd();
  } catch {
  }
const ud = ["aria-label"], hd = /* @__PURE__ */ he({
  __name: "PhoneFab",
  setup(e) {
    const t = j(() => {
      var s, r;
      const n = (s = $.state) == null ? void 0 : s.modules, o = (r = n == null ? void 0 : n.messages) == null ? void 0 : r.records;
      return Array.isArray(o) ? o.filter((i) => i && typeof i == "object" && i.unread === !0).length : 0;
    });
    return (n, o) => (m(), y("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: o[0] || (o[0] = //@ts-ignore
      (...s) => oe(Gr) && oe(Gr)(...s))
    }, [
      o[1] || (o[1] = c("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1)),
      o[2] || (o[2] = c("span", { class: "sp-fab-label" }, "小手机", -1)),
      t.value > 0 ? (m(), y("span", {
        key: 0,
        class: "sp-fab-badge",
        "data-sp-test": "fab-unread",
        "aria-label": "有 " + t.value + " 条未读消息"
      }, A(t.value > 99 ? "99+" : t.value), 9, ud)) : J("", !0)
    ]));
  }
}), Mn = [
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
Mn.map((e) => e.id);
const gd = 26;
function xd(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function Za(e, t = gd) {
  const n = xd(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const md = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function yd(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(md, (s, r) => rr(r) ? (t = !0, "") : s);
  return t ? n.split(`
`).map((s) => s.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function lr(e) {
  const t = yd(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function bd(e, t, n) {
  return n ? `回复 ${n.sender}：${Za(lr(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function vd(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function wd(e) {
  if (!e) return "暂无消息";
  const t = Za(lr(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const _d = {
  key: 0,
  class: "sp-avatar-initial"
}, kd = ["src"], Tn = /* @__PURE__ */ he({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ we(!1), o = /* @__PURE__ */ we(!1);
    Ue(
      () => t.src,
      () => {
        n.value = !1, o.value = !1;
      }
    );
    const s = j(() => t.src !== "" && !n.value), r = j(() => !s.value || !o.value), i = j(() => Array.from((t.name ?? "").trim())[0] ?? "?"), a = j(() => {
      let l = 0;
      for (const f of t.name ?? "")
        l = l * 31 + f.codePointAt(0) >>> 0;
      return l % 6;
    });
    return (l, f) => (m(), y("span", {
      class: $e(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + a.value]]),
      "aria-hidden": "true"
    }, [
      r.value ? (m(), y("span", _d, A(i.value), 1)) : J("", !0),
      s.value ? oa((m(), y("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: f[0] || (f[0] = (p) => o.value = !0),
        onError: f[1] || (f[1] = (p) => n.value = !0)
      }, null, 40, kd)), [
        [Ef, o.value]
      ]) : J("", !0)
    ], 2));
  }
}), $d = ["data-conversation-kind", "data-conversation-name"], Sd = { class: "chat-header" }, Ed = { class: "chat-identity" }, Ad = { class: "chat-identity-text" }, Cd = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, Md = { class: "chat-online" }, Td = ["aria-label"], zd = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, Nd = { class: "sp-chat-empty-title" }, Id = { class: "sp-chat-empty-hint" }, Od = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, Rd = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], jd = { class: "msg-stack" }, Pd = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, Dd = { class: "msg-bubble sp-msg-bubble" }, Ld = ["data-quoted-id", "title"], Fd = { class: "msg-quote-text" }, Hd = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, Bd = ["src", "alt"], Vd = ["datetime"], Ud = ["data-message-id", "data-local-status", "title"], qd = { class: "msg-stack msg-stack--out" }, Yd = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, Kd = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, Wd = ["src", "alt"], Gd = { class: "msg-out-meta" }, Jd = { class: "msg-time sp-msg-time" }, Xd = ["title"], Qd = { class: "chat-composer sp-composer" }, Zd = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, eu = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, tu = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, nu = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, ou = {
  key: 0,
  class: "sticker-empty"
}, su = {
  key: 1,
  class: "sticker-grid"
}, ru = ["data-sticker-name", "title", "aria-label", "onClick"], iu = ["src", "alt"], au = { class: "sticker-name" }, lu = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, cu = ["aria-label", "onClick"], fu = { class: "chat-input-row" }, pu = ["aria-expanded"], du = ["disabled"], uu = /* @__PURE__ */ he({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = j(() => n.conversation.kind === "group"), r = j(() => Wp(n.conversation.kind, n.conversation.name)), i = j(() => od(n.conversation.kind, n.conversation.name)), a = j(() => {
      var R;
      return ((R = $.state) == null ? void 0 : R.profile.contacts) ?? [];
    }), l = j(() => {
      var R;
      return ((R = $.state) == null ? void 0 : R.profile.groups) ?? [];
    }), f = j(() => {
      var R;
      return ((R = $.state) == null ? void 0 : R.profile.user.avatar) ?? "";
    }), p = j(() => {
      const R = /* @__PURE__ */ new Map();
      for (const O of Bo()) R.set(O.id, O);
      return R;
    }), d = j(() => {
      if (s.value) {
        const O = l.value.find((N) => N.name === n.conversation.name);
        return (O == null ? void 0 : O.chatBg) ?? "";
      }
      const R = a.value.find(
        (O) => (O.nickname || O.name) === n.conversation.name || O.nickname === n.conversation.title
      );
      return (R == null ? void 0 : R.chatBg) ?? "";
    }), h = j(() => d.value !== ""), x = j(
      () => d.value ? { backgroundImage: `url("${d.value.replace(/"/g, "%22")}")` } : {}
    );
    function b(R) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const O = a.value.find((N) => N.nickname === R || N.name === R);
      return (O == null ? void 0 : O.avatar) ?? "";
    }
    function _(R) {
      return R.kind === "private" ? n.conversation.avatar : b(R.sender);
    }
    function C(R) {
      return R.quotedId ? bd(R.quotedId, R.quotedSender, p.value.get(R.quotedId)) : "";
    }
    function P(R) {
      var G;
      const N = (((G = $.state) == null ? void 0 : G.assets.stickers) ?? []).find((Ne) => Ne.name === R);
      return (N == null ? void 0 : N.url) ?? "";
    }
    function D(R, O) {
      const N = O ? lr(R) : R, G = [], Ne = /\[表情[：:]([^\]\n]+)\]/g;
      let Ge = 0, Jt;
      for (; (Jt = Ne.exec(N)) !== null; ) {
        const u = P(Jt[1].trim());
        u && (Jt.index > Ge && G.push({ kind: "text", value: N.slice(Ge, Jt.index) }), G.push({ kind: "sticker", name: Jt[1].trim(), url: u }), Ge = Ne.lastIndex);
      }
      return Ge < N.length && G.push({ kind: "text", value: N.slice(Ge) }), G.length === 0 && G.push({ kind: "text", value: N }), G;
    }
    function B(R) {
      const O = /^(\d{4})-(\d{2})-(\d{2})/.exec(R.dateTime);
      return O ? `${Number(O[1])}年${Number(O[2])}月${Number(O[3])}日` : "";
    }
    function q(R) {
      const O = new Date(R);
      return Number.isFinite(O.getTime()) ? `${O.getFullYear()}年${O.getMonth() + 1}月${O.getDate()}日` : "";
    }
    const te = j(() => {
      const R = [];
      let O = "";
      for (const N of r.value) {
        const G = B(N), Ne = G !== O;
        G !== "" && (O = G), R.push({ type: "record", key: "r-" + N.id, record: N, dateLabel: G, showDate: Ne });
      }
      for (const N of i.value) {
        const G = q(N.createdAt), Ne = G !== O;
        G !== "" && (O = G), R.push({ type: "local", key: "l-" + N.id, bubble: N, dateLabel: G, showDate: Ne });
      }
      return R;
    }), H = /* @__PURE__ */ we(""), X = /* @__PURE__ */ we(null), ne = /* @__PURE__ */ we(null), me = /* @__PURE__ */ we(null), de = j(() => H.value.trim().length > 0), W = /* @__PURE__ */ we(!1), xe = /* @__PURE__ */ we("none"), jt = j(() => {
      var R;
      return ((R = $.state) == null ? void 0 : R.assets.stickers) ?? [];
    }), dn = ["😀", "😄", "😁", "😊", "🥰", "😍", "😘", "😳", "🥺", "😭", "😤", "😡", "😴", "🤔", "🙃", "😎", "🤗", "😋", "😜", "🤭", "😶", "😔", "🥳", "😇", "👍", "👏", "🙏", "❤️", "💔", "✨", "🌸", "🎉", "☕", "🌙", "⭐", "🍀"];
    function Un() {
      W.value = !W.value, W.value || (xe.value = "none");
    }
    function ke(R) {
      xe.value = xe.value === R ? "none" : R;
    }
    function fe(R) {
      X.value !== null && (X.value = null), H.value = H.value + R, W.value = !1, xe.value = "none", xn(() => {
        var O;
        Ye(), (O = ne.value) == null || O.focus(), xt();
      });
    }
    function re(R) {
      fe(`[表情：${R}]`);
    }
    function gt(R) {
      fe(R);
    }
    function xt() {
      const R = me.value;
      R && (R.scrollTop = R.scrollHeight);
    }
    function Ye() {
      const R = ne.value;
      if (!R) return;
      R.style.height = "auto";
      const O = Math.min(Math.max(R.scrollHeight, 38), 96);
      R.style.height = `${O}px`;
    }
    function De() {
      X.value !== null && (X.value = null), Ye();
    }
    function qn() {
      if (!de.value) return;
      const R = cd(n.conversation.kind, n.conversation.name, H.value);
      if (!R.ok) {
        X.value = R.error ?? "发送失败，请稍后重试。";
        return;
      }
      H.value = "", X.value = null, W.value = !1, xe.value = "none", xn(() => {
        var O;
        Ye(), xt(), (O = ne.value) == null || O.focus();
      });
    }
    return jo(() => {
      Zr(n.conversation.kind, n.conversation.name), ei(n.conversation.kind, n.conversation.name), xn(() => {
        xt(), Ye();
      });
    }), Ue(
      () => [r.value.length, i.value.length],
      async () => {
        ei(n.conversation.kind, n.conversation.name), await xn(), xt();
      }
    ), Bn(() => {
      Zr(null);
    }), (R, O) => (m(), y("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      c("header", Sd, [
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
        c("div", Ed, [
          ye(Tn, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          c("div", Ad, [
            c("span", Cd, A(e.conversation.title), 1),
            c("span", Md, [
              O[5] || (O[5] = c("span", {
                class: "chat-online-dot",
                "aria-hidden": "true"
              }, null, -1)),
              zt(" " + A(s.value ? "群聊" : "在线"), 1)
            ])
          ])
        ]),
        O[6] || (O[6] = Pe('<span class="chat-header-icons" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"></path></svg><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"></circle><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"></path></svg></span>', 1))
      ]),
      c("div", {
        ref_key: "scrollerRef",
        ref: me,
        class: $e(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": h.value }]),
        style: ze(x.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        te.value.length === 0 ? (m(), y("div", zd, [
          O[7] || (O[7] = c("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          c("p", Nd, A(s.value ? "群里还没有消息" : "还没有收到消息"), 1),
          c("p", Id, A(s.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : J("", !0),
        (m(!0), y(V, null, Ce(te.value, (N) => (m(), y(V, {
          key: N.key
        }, [
          N.showDate && N.dateLabel ? (m(), y("div", Od, A(N.dateLabel), 1)) : J("", !0),
          N.type === "record" ? (m(), y("div", {
            key: 1,
            class: "msg-row msg-row--in sp-msg sp-msg--in",
            "data-sp-test": "message",
            "data-message-id": N.record.id,
            "data-conversation-kind": N.record.kind,
            "data-sender": N.record.sender,
            "data-raw-text": N.record.text,
            title: "消息编号：" + N.record.id
          }, [
            ye(Tn, {
              src: _(N.record),
              name: N.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            c("div", jd, [
              s.value ? (m(), y("span", Pd, A(N.record.sender), 1)) : J("", !0),
              c("div", Dd, [
                N.record.quotedId ? (m(), y("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": N.record.quotedId,
                  title: "引用编号：" + N.record.quotedId
                }, [
                  c("span", Fd, A(C(N.record)), 1)
                ], 8, Ld)) : J("", !0),
                c("div", Hd, [
                  (m(!0), y(V, null, Ce(D(N.record.text, !0), (G, Ne) => (m(), y(V, { key: Ne }, [
                    G.kind === "sticker" ? (m(), y("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: G.url,
                      alt: "[表情：" + G.name + "]",
                      loading: "lazy"
                    }, null, 8, Bd)) : (m(), y(V, { key: 1 }, [
                      zt(A(G.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("time", {
                class: "msg-time sp-msg-time",
                datetime: N.record.dateTime
              }, A(N.record.time), 9, Vd)
            ])
          ], 8, Rd)) : (m(), y("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": N.bubble.id,
            "data-local-status": N.bubble.status,
            title: "消息编号：" + N.bubble.id
          }, [
            c("div", qd, [
              c("div", Yd, [
                c("div", Kd, [
                  (m(!0), y(V, null, Ce(D(N.bubble.text, !1), (G, Ne) => (m(), y(V, { key: Ne }, [
                    G.kind === "sticker" ? (m(), y("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: G.url,
                      alt: "[表情：" + G.name + "]",
                      loading: "lazy"
                    }, null, 8, Wd)) : (m(), y(V, { key: 1 }, [
                      zt(A(G.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("div", Gd, [
                c("time", Jd, A(oe(vd)(N.bubble.createdAt)), 1),
                c("span", {
                  class: "msg-status",
                  title: "消息编号：" + N.bubble.id
                }, A(N.bubble.status === "pending" ? "待发送" : "已展开到酒馆"), 9, Xd)
              ]),
              O[8] || (O[8] = c("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            ye(Tn, {
              src: f.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, Ud))
        ], 64))), 128))
      ], 14, Td),
      c("footer", Qd, [
        X.value ? (m(), y("div", Zd, "⚠️ " + A(X.value), 1)) : J("", !0),
        W.value ? (m(), y("div", eu, [
          c("div", tu, [
            c("button", {
              type: "button",
              class: $e(["chat-tool-btn", { "chat-tool-btn--active": xe.value === "stickers" }]),
              "data-sp-test": "tool-stickers",
              onClick: O[1] || (O[1] = (N) => ke("stickers"))
            }, [...O[9] || (O[9] = [
              c("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "😀", -1),
              c("span", null, "表情包", -1)
            ])], 2),
            c("button", {
              type: "button",
              class: $e(["chat-tool-btn", { "chat-tool-btn--active": xe.value === "emoji" }]),
              "data-sp-test": "tool-emoji",
              onClick: O[2] || (O[2] = (N) => ke("emoji"))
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
          xe.value === "stickers" ? (m(), y("div", nu, [
            jt.value.length === 0 ? (m(), y("p", ou, "角色卡里还没有表情包。")) : (m(), y("div", su, [
              (m(!0), y(V, null, Ce(jt.value, (N) => (m(), y("button", {
                key: N.name + N.url,
                type: "button",
                class: "sticker-item",
                "data-sp-test": "sticker-item",
                "data-sticker-name": N.name,
                title: N.name,
                "aria-label": "发送表情包：" + N.name,
                onClick: (G) => re(N.name)
              }, [
                c("img", {
                  class: "sticker-img",
                  src: N.url,
                  alt: N.name,
                  loading: "lazy",
                  draggable: "false"
                }, null, 8, iu),
                c("span", au, A(N.name), 1)
              ], 8, ru))), 128))
            ]))
          ])) : xe.value === "emoji" ? (m(), y("div", lu, [
            (m(), y(V, null, Ce(dn, (N) => c("button", {
              key: N,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + N,
              onClick: (G) => gt(N)
            }, A(N), 9, cu)), 64))
          ])) : J("", !0)
        ])) : J("", !0),
        c("div", fu, [
          c("button", {
            type: "button",
            class: $e(["chat-plus", { "chat-plus--open": W.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": W.value,
            onClick: Un
          }, "＋", 10, pu),
          oa(c("textarea", {
            ref_key: "inputRef",
            ref: ne,
            "onUpdate:modelValue": O[3] || (O[3] = (N) => H.value = N),
            class: "chat-input sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "发送消息...",
            "aria-label": "输入消息",
            title: "Enter 换行；点右侧纸飞机把消息放进预发送队列",
            onInput: De
          }, null, 544), [
            [Uf, H.value]
          ]),
          c("button", {
            type: "button",
            class: "chat-send sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            title: "发送到酒馆预发送队列",
            disabled: !de.value,
            onClick: qn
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
          ])], 8, du)
        ])
      ])
    ], 8, $d));
  }
}), hu = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, gu = { class: "old-header messages-header" }, xu = { class: "header-title" }, mu = {
  key: 0,
  class: "conversation-scroll"
}, yu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, bu = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], vu = { class: "conversation-main sp-conversation-main" }, wu = { class: "conversation-top" }, _u = { class: "conversation-name sp-conversation-name" }, ku = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, $u = {
  key: 0,
  class: "conv-unread-badge",
  "data-sp-test": "unread-badge"
}, Su = {
  key: 1,
  class: "conversation-tag"
}, Eu = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, Au = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, Cu = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, Mu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Tu = ["data-conversation-kind", "data-conversation-name", "onClick"], zu = { class: "conversation-main" }, Nu = { class: "conversation-top" }, Iu = { class: "conversation-name" }, Ou = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, Ru = ["aria-selected"], ju = ["aria-selected"], Pu = /* @__PURE__ */ he({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = j(() => Gp()), s = j(() => {
      const f = /* @__PURE__ */ new Map();
      for (const p of Bo()) {
        if (p.unread !== !0) continue;
        const d = so(p.kind, p.conversationName);
        f.set(d, (f.get(d) ?? 0) + 1);
      }
      return f;
    }), r = j(() => [...o.value.private, ...o.value.group].sort((p, d) => {
      var b, _;
      const h = ((b = p.latest) == null ? void 0 : b.dateTime) ?? "", x = ((_ = d.latest) == null ? void 0 : _.dateTime) ?? "";
      return h !== x ? x.localeCompare(h) : p.latest && !d.latest ? -1 : !p.latest && d.latest ? 1 : 0;
    })), i = /* @__PURE__ */ we("messages"), a = j(() => {
      var p, d;
      const f = ((d = (p = $.state) == null ? void 0 : p.profile.user) == null ? void 0 : d.chatListBg) ?? "";
      return f ? { backgroundImage: `url("${f.replace(/"/g, "%22")}")` } : {};
    }), l = j(() => {
      var f, p;
      return (((p = (f = $.state) == null ? void 0 : f.profile.user) == null ? void 0 : p.chatListBg) ?? "") !== "";
    });
    return (f, p) => (m(), y("div", hu, [
      c("header", gu, [
        c("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "messages-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: p[0] || (p[0] = //@ts-ignore
          (...d) => oe(ln) && oe(ln)(...d))
        }, [...p[3] || (p[3] = [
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
        c("h1", xu, A(i.value === "messages" ? "消息" : "新朋友"), 1),
        p[4] || (p[4] = c("span", {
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
        class: $e(["conversation-area", { "conversation-area--wallpaper": l.value }]),
        style: ze(a.value)
      }, [
        i.value === "messages" ? (m(), y("div", mu, [
          r.value.length === 0 ? (m(), y("p", yu, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : J("", !0),
          (m(!0), y(V, null, Ce(r.value, (d) => (m(), y("button", {
            key: d.key,
            type: "button",
            class: "conversation-card sp-conversation",
            "data-sp-test": "conversation",
            "data-conversation-kind": d.kind,
            "data-conversation-name": d.name,
            "aria-label": d.kind === "group" ? "打开群聊" : "打开与" + d.title + "的聊天",
            onClick: (h) => n("select", d)
          }, [
            ye(Tn, {
              src: d.avatar,
              name: d.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            c("span", vu, [
              c("span", wu, [
                c("span", _u, A(d.title), 1),
                d.latest ? (m(), y("time", ku, A(d.latest.time), 1)) : J("", !0)
              ]),
              c("span", {
                class: $e(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !d.latest }])
              }, A(oe(wd)(d.latest)), 3)
            ]),
            s.value.get(d.key) ? (m(), y("span", $u, A(s.value.get(d.key)), 1)) : d.kind === "group" ? (m(), y("span", Su, "群")) : J("", !0)
          ], 8, bu))), 128)),
          o.value.private.length === 0 ? (m(), y("p", Eu, "还没有联系人。")) : J("", !0),
          o.value.group.length === 0 ? (m(), y("p", Au, "还没有群聊。")) : J("", !0)
        ])) : (m(), y("div", Cu, [
          o.value.private.length === 0 ? (m(), y("p", Mu, "还没有联系人。")) : J("", !0),
          (m(!0), y(V, null, Ce(o.value.private, (d) => (m(), y("button", {
            key: d.key,
            type: "button",
            class: "conversation-card friend-card",
            "data-sp-test": "friend",
            "data-conversation-kind": d.kind,
            "data-conversation-name": d.name,
            onClick: (h) => n("select", d)
          }, [
            ye(Tn, {
              src: d.avatar,
              name: d.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            c("span", zu, [
              c("span", Nu, [
                c("span", Iu, A(d.title), 1)
              ]),
              p[5] || (p[5] = c("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            p[6] || (p[6] = c("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, Tu))), 128))
        ]))
      ], 6),
      c("nav", Ou, [
        c("button", {
          type: "button",
          role: "tab",
          class: $e(["tab-item", { "tab-item--active": i.value === "messages" }]),
          "aria-selected": i.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: p[1] || (p[1] = (d) => i.value = "messages")
        }, [...p[7] || (p[7] = [
          Pe('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, Ru),
        c("button", {
          type: "button",
          role: "tab",
          class: $e(["tab-item", { "tab-item--active": i.value === "friends" }]),
          "aria-selected": i.value === "friends",
          "data-sp-test": "tab-friends",
          onClick: p[2] || (p[2] = (d) => i.value = "friends")
        }, [...p[8] || (p[8] = [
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
        ])], 10, ju)
      ])
    ]));
  }
}), Du = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, Lu = /* @__PURE__ */ he({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ we(null);
    Ue(
      () => $.state,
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
    return (s, r) => (m(), y("div", Du, [
      t.value ? (m(), Ot(uu, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (m(), Ot(Pu, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), Fu = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: Lu,
  chrome: "none"
}, Hu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Bu = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Hu, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Vu = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: Bu
}, Uu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, qu = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Uu, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Yu = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: qu
}, el = ["name", "title", "label", "place", "location"], Ku = ["description", "desc", "intro", "summary", "note"], tl = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function ko(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function nl(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Cs(e, t) {
  for (const n of t) {
    const o = nl(e[n]);
    if (o) return o;
  }
  return "";
}
function ol(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const o of e) {
    if (typeof o == "string") {
      const r = o.trim();
      r && n.push(r);
      continue;
    }
    if (!ko(o)) continue;
    const s = Cs(o, el);
    s && n.push(s);
    for (const r of tl)
      Array.isArray(o[r]) && n.push(...ol(o[r], t + 1));
  }
  return n;
}
function Wu(e) {
  for (const t of tl)
    if (Array.isArray(e[t])) return ol(e[t], 0);
  return [];
}
function Gu(e) {
  if (!ko(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function Ju(e) {
  const t = ko(e) ? nl(e.name) : "", n = [];
  for (const o of Gu(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!ko(o)) continue;
    const s = Cs(o, el), r = Wu(o);
    !s && r.length === 0 || n.push({
      key: `place-${n.length}`,
      name: s || "未命名地点",
      description: Cs(o, Ku),
      subPlaces: r
    });
  }
  return { mapName: t, places: n };
}
const Xu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Qu = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Zu = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, eh = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, th = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, nh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, oh = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, sh = { style: { "min-width": "0", flex: "1 1 auto" } }, rh = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, ih = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, ah = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, lh = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, ch = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, fh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, ph = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var r, i;
      return Ju(((i = (r = $.state) == null ? void 0 : r.assets) == null ? void 0 : i.map) ?? null);
    }), n = j(() => t.value.mapName), o = j(() => t.value.places), s = j(() => $.state !== null);
    return (r, i) => (m(), y("div", Xu, [
      c("div", Qu, [
        n.value ? (m(), y("section", Zu, [
          i[0] || (i[0] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          c("div", eh, A(n.value), 1),
          c("div", th, A(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : J("", !0),
        o.value.length > 0 ? (m(), y(V, { key: 1 }, [
          c("div", nh, [
            i[1] || (i[1] = c("span", null, "地区", -1)),
            c("span", null, "共 " + A(o.value.length) + " 个", 1)
          ]),
          (m(!0), y(V, null, Ce(o.value, (a) => (m(), y("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", oh, [
              i[2] || (i[2] = c("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              c("div", sh, [
                c("div", rh, A(a.name), 1),
                a.description ? (m(), y("div", ih, A(a.description), 1)) : J("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (m(), y("div", ah, [
              i[3] || (i[3] = c("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              c("div", lh, [
                (m(!0), y(V, null, Ce(a.subPlaces, (l, f) => (m(), y("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, A(l), 1))), 128))
              ])
            ])) : J("", !0)
          ]))), 128)),
          i[4] || (i[4] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (m(), y("div", ch, [
          i[5] || (i[5] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          c("div", fh, A(s.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), dh = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: ph
}, uh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, hh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, gh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, xh = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, mh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, yh = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, bh = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, vh = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, wh = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, _h = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, kh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, $h = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, Sh = ["aria-pressed", "aria-label", "onClick"], Eh = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, Ah = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Ch = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Mh = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, Th = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, zh = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Nh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Ih = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var P, D;
      const _ = (D = (P = $.state) == null ? void 0 : P.assets) == null ? void 0 : D.music;
      if (!Array.isArray(_)) return [];
      const C = [];
      for (const B of _) {
        if (!B || typeof B != "object") continue;
        const q = typeof B.url == "string" ? B.url.trim() : "";
        if (!q) continue;
        const te = typeof B.title == "string" && B.title.trim() ? B.title.trim() : "未命名曲目", H = typeof B.artist == "string" && B.artist.trim() ? B.artist.trim() : "未知歌手";
        C.push({ index: C.length, title: te, artist: H, url: q });
      }
      return C;
    }), n = j(() => t.value.length), o = j(() => $.state !== null), s = /* @__PURE__ */ we(null), r = /* @__PURE__ */ we(!1), i = /* @__PURE__ */ we(""), a = j(() => {
      const _ = s.value;
      return _ === null ? null : t.value.find((C) => C.index === _) ?? null;
    }), l = j(() => a.value ? i.value ? i.value : r.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, p = 0;
    function d() {
      if (!f) return;
      const _ = f;
      f = null, _.onended = null, _.onerror = null;
      try {
        _.pause();
      } catch {
      }
      try {
        _.removeAttribute("src"), _.load();
      } catch {
      }
    }
    function h() {
      p += 1, d(), s.value = null, r.value = !1, i.value = "";
    }
    async function x(_) {
      if (typeof Audio > "u") {
        r.value = !1, i.value = "当前环境不支持音频播放。";
        return;
      }
      const C = ++p, P = new Audio(_.url);
      P.onended = () => {
        C === p && (r.value = !1, i.value = "已播放完毕");
      }, P.onerror = () => {
        C === p && (r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = P;
      try {
        const D = P.play();
        if (D && typeof D.then == "function" && await D, C !== p) {
          try {
            P.pause();
          } catch {
          }
          return;
        }
        r.value = !0;
      } catch {
        if (C !== p) return;
        r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function b(_) {
      const C = t.value.find((P) => P.index === _);
      if (C) {
        if (s.value === _ && f && r.value) {
          try {
            f.pause();
          } catch {
          }
          r.value = !1, i.value = "";
          return;
        }
        d(), p += 1, s.value = _, r.value = !1, i.value = "", x(C);
      }
    }
    return Ue(t, (_) => {
      s.value !== null && !_.some((C) => C.index === s.value) && h();
    }), Ue(() => $.state, () => h()), la(() => h()), Bn(() => h()), (_, C) => (m(), y("div", uh, [
      c("div", hh, [
        n.value > 0 ? (m(), y(V, { key: 0 }, [
          c("div", gh, [
            C[0] || (C[0] = c("span", null, "内置音乐", -1)),
            c("span", null, "共 " + A(n.value) + " 首", 1)
          ]),
          c("section", xh, [
            c("div", mh, [
              C[1] || (C[1] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              r.value ? (m(), y("span", yh, "正在播放")) : J("", !0)
            ]),
            a.value ? (m(), y("div", bh, A(a.value.title), 1)) : (m(), y("div", vh, "未选择曲目")),
            a.value ? (m(), y("div", wh, A(a.value.artist), 1)) : J("", !0),
            c("div", _h, A(l.value), 1)
          ]),
          c("div", kh, [
            C[2] || (C[2] = c("span", null, "全部曲目", -1)),
            c("span", null, A(n.value) + " 首 · 点击播放", 1)
          ]),
          c("div", $h, [
            (m(!0), y(V, null, Ce(t.value, (P) => (m(), y("button", {
              key: P.index,
              type: "button",
              "aria-pressed": s.value === P.index && r.value,
              "aria-label": `${s.value === P.index && r.value ? "暂停" : "播放"} ${P.title} - ${P.artist}`,
              style: ze([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === P.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (D) => b(P.index)
            }, [
              c("span", Eh, A(s.value === P.index && r.value ? "⏸" : "▶"), 1),
              c("span", Ah, [
                c("span", Ch, A(P.title), 1),
                c("span", Mh, A(P.artist), 1)
              ]),
              c("span", Th, A(s.value === P.index && r.value ? "暂停" : "播放"), 1)
            ], 12, Sh))), 128))
          ]),
          C[3] || (C[3] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (m(), y("div", zh, [
          C[4] || (C[4] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          C[5] || (C[5] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          c("div", Nh, A(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Oh = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: Ih
}, Rh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, jh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Rh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Ph = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: jh
}, Dh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Lh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Dh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Fh = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: Lh
}, Hh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Bh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Hh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #a7f3d0;border-radius:18px;background:linear-gradient(135deg,#ecfdf5 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#047857;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #a7f3d0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口。日历与日程管理功能尚未迁移，0.1 也没有可展示的日历数据；这个页面不会编造日程，也不会读取或写入日历数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Vh = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Bh
}, Uh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, qh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Uh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Yh = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: qh
}, Kh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Wh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Kh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Gh = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: Wh
}, li = 72;
function Ms(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Jh(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Lt(e, t) {
  for (const n of t) {
    const o = Jh(e[n]);
    if (o) return o;
  }
  return "";
}
function Ke(e) {
  return String(e).padStart(2, "0");
}
function Xh(e) {
  const t = /^[0-9A-F]{4}(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})[0-9A-F]{2}$/.exec(e);
  if (!t) return null;
  const n = 2e3 + Number(t[1]), o = Number(t[2]), s = Number(t[3]), r = Number(t[4]), i = Number(t[5]), a = Number(t[6]);
  if (o < 1 || o > 12 || s < 1 || s > 31 || r > 23 || i > 59 || a > 59) return null;
  const l = new Date(n, o - 1, s, r, i, a);
  if (l.getFullYear() !== n || l.getMonth() !== o - 1 || l.getDate() !== s || !Number.isFinite(l.getTime()))
    return null;
  const f = `${Ke(r)}:${Ke(i)}${a === 0 ? "" : `:${Ke(a)}`}`;
  return {
    dateTime: `${n}-${Ke(o)}-${Ke(s)} ${Ke(r)}:${Ke(i)}:${Ke(a)}`,
    time: f,
    timeMs: l.getTime()
  };
}
function Qh(e) {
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
function Zh(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function eg(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${Ke(t.getMonth() + 1)}-${Ke(t.getDate())} ${Ke(t.getHours())}:${Ke(t.getMinutes())}` : "";
}
function tg(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function ci(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > li ? `${n.slice(0, li).join("")}…` : t, fullText: t };
}
function ng(e, t) {
  if (typeof e == "string") {
    const { summary: C, fullText: P } = ci(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: C,
      fullText: P,
      sortMs: 0,
      order: t
    };
  }
  if (!Ms(e)) return null;
  const n = Lt(e, ["id", "messageId", "msgId"]), o = Lt(e, ["kind", "conversationKind", "type"]), s = o === "group" ? "群聊" : o === "private" ? "私聊" : "", r = Lt(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", i = Lt(e, ["sender", "senderName", "nickname", "speaker", "from"]), a = Lt(e, ["text", "content", "body", "message", "raw"]), l = Xh(n), f = Lt(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), p = Lt(e, ["time", "sentTime"]), d = Zh(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let h = 0;
  f && (h = Qh(f)), !h && d && (h = d), !h && l && (h = l.timeMs);
  let x = "";
  if (f) {
    const C = f.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(C)) {
      const D = p || (l == null ? void 0 : l.time) || tg(f);
      x = D ? `${C} ${D}` : f;
    } else
      x = p && f !== p ? `${f} ${p}` : f;
  } else l ? x = `${l.dateTime.slice(0, 10)} ${p || l.time}` : d ? x = eg(d) : p && (x = p);
  x || (x = "时间未知");
  const { summary: b, fullText: _ } = ci(a);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: s,
    conversation: r,
    sender: i,
    timeLabel: x,
    summary: b,
    fullText: _,
    sortMs: h,
    order: t
  };
}
function og(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Ms(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Ms(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function sg(e, t = 50) {
  const { list: n, readable: o } = og(e), s = n.length;
  if (!o || s === 0) return { total: s, rows: [], hasMore: !1, readable: o };
  const r = [];
  for (let l = 0; l < n.length; l++) {
    const f = ng(n[l], l);
    f && r.push(f);
  }
  r.sort((l, f) => l.sortMs !== f.sortMs ? f.sortMs - l.sortMs : f.order - l.order);
  const i = Number.isFinite(t) && t > 0 ? Math.floor(t) : 50, a = r.slice(0, i).map((l) => ({
    key: l.key,
    id: l.id,
    kindLabel: l.kindLabel,
    conversation: l.conversation,
    sender: l.sender,
    timeLabel: l.timeLabel,
    summary: l.summary,
    fullText: l.fullText
  }));
  return { total: s, rows: a, hasMore: r.length > i, readable: !0 };
}
const rg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ig = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, ag = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, lg = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, cg = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, fg = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, pg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, dg = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, ug = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, hg = ["title"], gg = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, xg = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, mg = {
  key: 1,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, yg = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, bg = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, vg = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, wg = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, _g = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var s, r;
      return sg((r = (s = $.state) == null ? void 0 : s.modules) == null ? void 0 : r.messages, 50);
    }), n = j(() => {
      const s = t.value;
      return s.total === 0 ? "" : s.rows.length === s.total ? "按时间倒序显示全部记录" : s.hasMore ? `按时间倒序显示最近 ${s.rows.length} 条` : `按时间倒序显示 ${s.rows.length} 条可读记录`;
    });
    function o(s) {
      return s === "群聊" ? "background:#ecfdf5;color:#047857;" : s === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (s, r) => (m(), y("div", rg, [
      c("div", ig, [
        t.value.readable && t.value.total > 0 ? (m(), y(V, { key: 0 }, [
          c("section", ag, [
            r[1] || (r[1] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
            ], -1)),
            c("div", lg, [
              c("span", cg, A(t.value.total), 1),
              r[0] || (r[0] = c("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            c("div", fg, A(n.value), 1),
            r[2] || (r[2] = c("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 本页为只读视图：不提供删除、编辑或归档操作，不会改动消息总账。 ", -1))
          ]),
          c("div", pg, [
            r[3] || (r[3] = c("span", null, "最近消息", -1)),
            c("span", null, "显示 " + A(t.value.rows.length) + " / " + A(t.value.total) + " 条", 1)
          ]),
          t.value.rows.length === 0 ? (m(), y("div", dg, [...r[4] || (r[4] = [
            c("span", {
              style: { "font-size": "26px", "line-height": "1.2" },
              "aria-hidden": "true"
            }, "🗂️", -1),
            c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无可读记录", -1),
            c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, "记录格式无法识别时不会显示，也不会被本页修改。", -1)
          ])])) : (m(), y("div", ug, [
            (m(!0), y(V, null, Ce(t.value.rows, (i) => (m(), y("article", {
              key: i.key,
              title: i.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              c("div", gg, [
                i.kindLabel ? (m(), y("span", {
                  key: 0,
                  style: ze([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, o(i.kindLabel)])
                }, A(i.kindLabel), 5)) : J("", !0),
                c("span", xg, A(i.conversation), 1),
                i.sender && i.sender !== i.conversation ? (m(), y("span", mg, "· " + A(i.sender), 1)) : J("", !0),
                c("span", yg, A(i.timeLabel), 1)
              ]),
              c("div", bg, A(i.summary), 1)
            ], 8, hg))), 128))
          ])),
          r[5] || (r[5] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 只读显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。 ", -1))
        ], 64)) : t.value.readable ? (m(), y("div", wg, [...r[7] || (r[7] = [
          c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。本页只读，不提供删除；收到并保存消息后会自动出现。 ", -1)
        ])])) : (m(), y("div", vg, [...r[6] || (r[6] = [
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
}), kg = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: _g
}, sl = 1200, $o = 20, Ts = 40, $g = "…";
function Rt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Mt(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const Sg = /^[0-9A-F]{18}$/;
function zs(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function rl(e) {
  if (!e) return [];
  const t = e.modules;
  if (!Rt(t)) return [];
  const n = t.messages;
  return !Rt(n) || !Array.isArray(n.records) ? [] : n.records;
}
function Eg(e) {
  if (!Rt(e)) return null;
  const t = Mt(e.id);
  if (!t || !Sg.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const o = Mt(e.conversationName) ?? "", s = Mt(e.sender) ?? o, r = Mt(e.time) ?? "", i = typeof e.text == "string" ? e.text : "";
  return r === "" || i.trim() === "" ? null : { id: t, kind: n, conversationName: o, sender: s, time: r, text: i };
}
function cr(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.contacts;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Rt(r)) continue;
    const i = Mt(r.nickname) ?? Mt(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function fr(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.groups;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Rt(r)) continue;
    const i = Mt(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function il(e, t = $o) {
  const n = rl(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = Eg(i);
    a !== null && o.set(a.id, a);
  }
  if (o.size === 0) return [];
  const s = [...o.values()].sort((i, a) => i.id < a.id ? -1 : i.id > a.id ? 1 : 0), r = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return s.slice(Math.max(s.length - r, 0));
}
function al(e) {
  const t = e == null ? void 0 : e.modules;
  if (!Rt(t)) return;
  const n = t.prompts;
  if (!Rt(n)) return;
  const o = n.referenceLimit;
  return typeof o == "number" && Number.isFinite(o) && o > 0 ? Math.floor(o) : void 0;
}
function Ag(e) {
  var s, r;
  if (!e) return "none";
  const t = ((r = (s = e.settings) == null ? void 0 : s.enabledModules) == null ? void 0 : r.prompts) !== !1 ? "on" : "off", n = rl(e);
  let o = "";
  for (let i = n.length - 1; i >= 0; i -= 1) {
    const a = n[i], l = Rt(a) ? Mt(a.id) : void 0;
    if (l) {
      o = l;
      break;
    }
  }
  return [
    t,
    n.length,
    o,
    String(al(e) ?? ""),
    cr(e).join("|"),
    fr(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function Cg(e, t = Ts) {
  const n = zs(t, Ts, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const s = Array.from(o);
  return s.length <= n ? o : s.slice(0, n).join("") + $g;
}
function fi(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const s = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${s} 等 ${t.length} 个` : `${e}：${s}`;
}
function Mg(e, t) {
  const n = Cg(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const Tg = [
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
function rs(e, t, n, o) {
  const s = cr(e), r = fr(e), i = [Tg, ""];
  return i.push(fi("可用私聊对象（网名）", s, n)), i.push(fi("可用群聊", r, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function ll(e, t = {}) {
  const n = zs(t.maxChars, sl, 200, 2e4), o = zs(t.summaryChars, Ts, 1, 500), s = t.referenceLimit ?? $o, r = typeof s == "number" && Number.isFinite(s) ? Math.floor(s) : $o, i = cr(e), a = fr(e), f = il(e, r).map((b) => Mg(b, o));
  let p = i.length, d = a.length, h = f.slice(), x = rs(e, h, p, d);
  for (; x.length > n && h.length > 0; )
    h = h.slice(1), x = rs(e, h, p, d);
  for (const b of [0.5, 0.25, 0]) {
    if (x.length <= n) break;
    p = Math.floor(i.length * b), d = Math.floor(a.length * b), x = rs(e, h, p, d);
  }
  return x.length > n && (x = x.slice(0, n)), x;
}
const So = "smallphone", zg = {
  IN_CHAT: 1
}, Ng = {
  SYSTEM: 0
}, Ns = zg.IN_CHAT, Is = 4, Os = Ng.SYSTEM, Rs = !1;
function Ig() {
  var t, n, o;
  return ((o = (n = (t = $.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function cl() {
  return al($.state);
}
let pi = !1;
function Vo() {
  try {
    const t = Gt();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function Og() {
  return Vo() !== null;
}
let Vt = "", on = So;
function fl(e, t, n) {
  const o = Ig(), s = {
    ...n,
    referenceLimit: n.referenceLimit ?? cl()
  }, r = o ? ll($.state, s) : "";
  return r === "" ? Vt === "" ? !1 : (e(t, "", Ns, Is, Rs, Os), Vt = "", !0) : r === Vt ? !1 : (e(t, r, Ns, Is, Rs, Os), Vt = r, !0);
}
let zn = null, pl = [], js = {};
function dl(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : So;
  js = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, on = t, ul();
  const n = Vo();
  if (n === null)
    return pi || (pi = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Ps;
  const o = () => {
    try {
      fl(n, on, js);
    } catch (s) {
      console.warn("[小手机] 刷新提示词注入失败：", s);
    }
  };
  try {
    zn = Ue(
      () => Ag($.state),
      () => o(),
      { flush: "post" }
    );
  } catch (s) {
    zn = null, console.warn("[小手机] 无法监听提示词状态变化：", s);
  }
  if (or())
    for (const s of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        pl.push(an(s, () => o()));
      } catch {
      }
  return o(), Ps;
}
function Rg() {
  const e = Vo();
  if (e !== null)
    try {
      fl(e, on, js);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function ul() {
  if (zn !== null) {
    try {
      zn();
    } catch {
    }
    zn = null;
  }
  for (const e of pl.splice(0))
    try {
      e();
    } catch {
    }
}
function Ps() {
  ul();
  const e = Vo();
  if (e === null) {
    Vt = "", on = So;
    return;
  }
  try {
    Vt !== "" && e(on, "", Ns, Is, Rs, Os);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    Vt = "", on = So;
  }
}
const jg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Pg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Dg = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, Lg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Fg = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, Hg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, Bg = ["aria-pressed", "disabled"], Vg = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, Ug = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, qg = { style: { "font-weight": "400", color: "#94a3b8" } }, Yg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Kg = { style: { "font-weight": "400", color: "#94a3b8" } }, Wg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Gg = { style: { display: "flex", gap: "8px" } }, Jg = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, Xg = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, di = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", ui = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", is = "font-size:12px;font-weight:600;color:#0f172a;", Qg = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => cl() ?? $o), n = j(() => ll($.state, { referenceLimit: t.value })), o = j(() => il($.state, t.value).length), s = sl, r = j(() => n.value.length), i = j(() => r.value >= s), a = j(() => {
      var h, x, b;
      return ((b = (x = (h = $.state) == null ? void 0 : h.settings) == null ? void 0 : x.enabledModules) == null ? void 0 : b.prompts) !== !1;
    }), l = /* @__PURE__ */ we(!0), f = /* @__PURE__ */ we("idle");
    jo(() => {
      l.value = Og(), dl();
    });
    function p() {
      const h = $.state;
      h && (!h.settings || typeof h.settings != "object" || ((!h.settings.enabledModules || typeof h.settings.enabledModules != "object") && (h.settings.enabledModules = {}), h.settings.enabledModules.prompts = !a.value, Fo(), Rg()));
    }
    async function d() {
      f.value = "idle";
      const h = n.value;
      try {
        const x = typeof navigator < "u" ? navigator.clipboard : void 0;
        if (!x || typeof x.writeText != "function") throw new Error("clipboard unavailable");
        await x.writeText(h), f.value = "copied";
      } catch {
        f.value = "failed";
      }
    }
    return Ue(f, (h) => {
      h !== "idle" && setTimeout(() => {
        f.value === h && (f.value = "idle");
      }, 2e3);
    }), (h, x) => (m(), y("div", jg, [
      c("div", Pg, [
        c("section", Dg, [
          c("div", Lg, [
            x[0] || (x[0] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            c("span", Fg, A(a.value ? "已开启" : "已关闭"), 1)
          ]),
          c("div", Hg, [
            x[1] || (x[1] = c("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              c("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              c("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            c("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !oe($).state,
              style: ze([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: p
            }, [
              c("span", {
                style: ze([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, Bg)
          ]),
          l.value ? J("", !0) : (m(), y("div", Vg, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        c("section", { style: di }, [
          c("div", { style: ui }, "当前提示词"),
          c("div", Ug, [
            x[2] || (x[2] = c("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            c("span", { style: is }, [
              zt(A(o.value) + " 条", 1),
              c("span", qg, "（上限 " + A(t.value) + "）", 1)
            ])
          ]),
          c("div", Yg, [
            x[3] || (x[3] = c("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            c("span", {
              style: ze(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : is)
            }, [
              zt(A(r.value) + " 字符", 1),
              c("span", Kg, "（上限 " + A(oe(s)) + "）", 1)
            ], 4)
          ]),
          c("div", Wg, [
            x[4] || (x[4] = c("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            c("span", { style: is }, A(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        c("div", Gg, [
          c("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: d
          }, A(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (m(), y("div", Jg, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : J("", !0),
        c("section", { style: di }, [
          c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: ui }, "提示词预览"),
            x[5] || (x[5] = c("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          c("pre", Xg, A(n.value), 1),
          x[6] || (x[6] = c("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        x[7] || (x[7] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), Zg = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: Qg
}, hi = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function hl(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function kt(e) {
  return typeof e == "string" ? e.trim() : "";
}
function e1(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function gl(e) {
  return hi[e1(e) % hi.length];
}
function xl(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function t1(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function gi(e) {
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
function xi(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function n1(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!hl(o)) continue;
    const s = kt(o.id) || `contact-${n + 1}`, r = kt(o.nickname), i = kt(o.name), a = r || i || "未命名联系人", l = t1(o.roleCode), f = [];
    i && i !== a && f.push(i), l && f.push(`角色码 ${l}`), t.push({
      key: `c-${n}-${s}`,
      id: s,
      displayName: a,
      meta: f.join(" · "),
      avatar: kt(o.avatar),
      initial: xl(a),
      tint: gl(s || a)
    });
  }
  return t;
}
function o1(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!hl(o)) continue;
    const s = kt(o.id) || `group-${n + 1}`, r = kt(o.name) || "未命名群聊", i = gi(o.mainMembers).map(xi), a = gi(o.otherMembers).map(xi);
    t.push({
      key: `g-${n}-${s}`,
      id: s,
      name: r,
      description: kt(o.description),
      members: [...i, ...a],
      avatar: kt(o.avatar),
      initial: xl(r),
      tint: gl(`group:${s || r}`)
    });
  }
  return t;
}
const s1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, r1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, i1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, a1 = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, l1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, c1 = ["src"], f1 = { style: { "min-width": "0", flex: "1 1 auto" } }, p1 = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, d1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, u1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, h1 = ["aria-pressed", "aria-label", "onClick"], g1 = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, x1 = ["src", "onError"], m1 = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, y1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, b1 = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, v1 = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, w1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, _1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, k1 = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, $1 = { style: { display: "flex", "align-items": "center", gap: "10px" } }, S1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, E1 = ["src", "onError"], A1 = { style: { "min-width": "0", flex: "1 1 auto" } }, C1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, M1 = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, T1 = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, z1 = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, N1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, I1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var p, d;
      return n1((d = (p = $.state) == null ? void 0 : p.profile) == null ? void 0 : d.contacts);
    }), n = j(() => {
      var p, d;
      return o1((d = (p = $.state) == null ? void 0 : p.profile) == null ? void 0 : d.groups);
    }), o = j(() => $.state !== null), s = /* @__PURE__ */ we({}), r = /* @__PURE__ */ we(null), i = j(() => t.value.find((p) => p.key === r.value) ?? null);
    function a(p) {
      s.value[p] || (s.value = { ...s.value, [p]: !0 });
    }
    function l(p) {
      r.value = p.key;
    }
    function f() {
      r.value = null;
    }
    return Ue(t, (p) => {
      r.value && !p.some((d) => d.key === r.value) && (r.value = null);
    }), (p, d) => (m(), y("div", s1, [
      c("div", r1, [
        c("div", i1, [
          d[1] || (d[1] = c("span", null, "角色卡联系人", -1)),
          c("span", null, "联系人 " + A(t.value.length) + " · 群聊 " + A(n.value.length), 1)
        ]),
        i.value ? (m(), y("section", a1, [
          c("span", l1, [
            i.value.avatar && !s.value[i.value.key] ? (m(), y("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: d[0] || (d[0] = (h) => a(i.value.key))
            }, null, 40, c1)) : (m(), y("span", {
              key: 1,
              style: ze([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, A(i.value.initial), 5))
          ]),
          c("div", f1, [
            d[2] || (d[2] = c("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            c("div", p1, A(i.value.displayName), 1),
            d[3] || (d[3] = c("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          c("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : J("", !0),
        c("div", d1, [
          d[4] || (d[4] = c("span", null, "联系人", -1)),
          c("span", null, A(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (m(), y("div", u1, [
          (m(!0), y(V, null, Ce(t.value, (h) => (m(), y("button", {
            key: h.key,
            type: "button",
            "aria-pressed": r.value === h.key,
            "aria-label": `${h.displayName}：查看通话提示`,
            style: ze([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === h.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (x) => l(h)
          }, [
            c("span", g1, [
              h.avatar && !s.value[h.key] ? (m(), y("img", {
                key: 0,
                src: h.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (x) => a(h.key)
              }, null, 40, x1)) : (m(), y("span", {
                key: 1,
                style: ze([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, A(h.initial), 5))
            ]),
            c("span", m1, [
              c("span", y1, A(h.displayName), 1),
              h.meta ? (m(), y("span", b1, A(h.meta), 1)) : J("", !0)
            ]),
            d[5] || (d[5] = c("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, h1))), 128))
        ])) : (m(), y("div", v1, [
          d[6] || (d[6] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          d[7] || (d[7] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          c("div", w1, A(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        c("div", _1, [
          d[8] || (d[8] = c("span", null, "群聊", -1)),
          c("span", null, A(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (m(), y("div", k1, [
          (m(!0), y(V, null, Ce(n.value, (h) => (m(), y("article", {
            key: h.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", $1, [
              c("span", S1, [
                h.avatar && !s.value[h.key] ? (m(), y("img", {
                  key: 0,
                  src: h.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (x) => a(h.key)
                }, null, 40, E1)) : (m(), y("span", {
                  key: 1,
                  style: ze([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, A(h.initial), 5))
              ]),
              c("div", A1, [
                c("div", C1, A(h.name), 1),
                h.description ? (m(), y("div", M1, A(h.description), 1)) : J("", !0)
              ]),
              d[9] || (d[9] = c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            h.members.length > 0 ? (m(), y("div", T1, [
              d[10] || (d[10] = c("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              zt(" " + A(h.members.join("、")), 1)
            ])) : J("", !0)
          ]))), 128))
        ])) : (m(), y("div", z1, [
          d[11] || (d[11] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          d[12] || (d[12] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          c("div", N1, A(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        d[13] || (d[13] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), O1 = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: I1
}, R1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, j1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", R1, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), P1 = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: j1
}, D1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, L1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", D1, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), F1 = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: L1
}, H1 = "0.1.1", B1 = {
  version: H1
}, mi = B1.version, V1 = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, U1 = { class: "old-header settings-header" }, q1 = { class: "settings-scroll" }, Y1 = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, K1 = { class: "settings-card" }, W1 = ["data-stat-key"], G1 = { class: "settings-row-text" }, J1 = { class: "settings-row-title" }, X1 = { class: "settings-row-sub" }, Q1 = {
  class: "settings-section",
  "aria-label": "模块开关"
}, Z1 = { class: "settings-section-title" }, ex = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, tx = ["data-module-id"], nx = { class: "settings-row-text" }, ox = { class: "settings-row-title" }, sx = { class: "toggle-switch" }, rx = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], ix = { class: "settings-footer" }, ax = ["data-version"], lx = /* @__PURE__ */ he({
  __name: "SettingsApp",
  setup(e) {
    const t = j(
      () => {
        var a, l;
        return ((l = (a = $.state) == null ? void 0 : a.settings) == null ? void 0 : l.enabledModules) ?? {};
      }
    ), n = j(
      () => Mn.filter((a) => t.value[a.id] !== !1).length
    ), o = j(() => {
      var p;
      const a = (p = $.state) == null ? void 0 : p.profile.user;
      if (!a) return "未读取到用户数据";
      const l = typeof a.nickname == "string" ? a.nickname.trim() : "", f = typeof a.name == "string" ? a.name.trim() : "";
      return `当前用户：${l || f || "我"}${a.font ? " · 字体 " + a.font : ""}`;
    }), s = j(() => {
      const a = $.state, l = (a == null ? void 0 : a.profile.contacts.length) ?? 0, f = (a == null ? void 0 : a.profile.groups.length) ?? 0;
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
      const f = $.state;
      if (!f) return;
      const p = l.target, d = (p == null ? void 0 : p.checked) ?? !1;
      (!f.settings || typeof f.settings != "object") && (f.settings = { enabledModules: {} }), (!f.settings.enabledModules || typeof f.settings.enabledModules != "object") && (f.settings.enabledModules = {}), f.settings.enabledModules[a] = d, Fo();
    }
    return (a, l) => (m(), y("div", V1, [
      c("header", U1, [
        c("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "settings-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: l[0] || (l[0] = //@ts-ignore
          (...f) => oe(ln) && oe(ln)(...f))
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
      c("div", q1, [
        c("section", Y1, [
          c("div", K1, [
            (m(!0), y(V, null, Ce(s.value.profileRows, (f) => (m(), y("div", {
              key: f.key,
              class: "settings-row",
              "data-stat-key": f.key
            }, [
              c("span", {
                class: $e(["settings-row-icon", "settings-row-icon--" + f.tone]),
                "aria-hidden": "true"
              }, A(f.icon), 3),
              c("span", G1, [
                c("span", J1, A(f.title), 1),
                c("span", X1, A(f.sub), 1)
              ])
            ], 8, W1))), 128))
          ]),
          l[4] || (l[4] = c("p", { class: "settings-tip" }, "以上为角色卡内置角色 / 头像 / 背景 / 字体 / 音乐 / 表情包素材的只读统计，不在这里修改。", -1))
        ]),
        c("section", Q1, [
          c("h3", Z1, [
            l[5] || (l[5] = zt("模块开关 ", -1)),
            c("small", null, "已开启 " + A(n.value) + " / " + A(oe(Mn).length), 1)
          ]),
          c("div", ex, [
            (m(!0), y(V, null, Ce(oe(Mn), (f) => (m(), y("label", {
              key: f.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": f.id
            }, [
              c("span", {
                class: $e(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + f.order % 5]),
                "aria-hidden": "true"
              }, A(f.icon), 3),
              c("span", nx, [
                c("span", ox, A(f.title), 1),
                l[6] || (l[6] = c("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              c("span", sx, [
                c("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + f.id,
                  "data-module-id": f.id,
                  checked: r(f.id),
                  "aria-label": "在首页显示" + f.title,
                  onChange: (p) => i(f.id, p)
                }, null, 40, rx),
                l[7] || (l[7] = c("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  c("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, tx))), 128))
          ]),
          l[8] || (l[8] = c("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        c("footer", ix, [
          c("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": oe(mi)
          }, "小手机 " + A(oe(mi)), 9, ax),
          l[9] || (l[9] = c("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), cx = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: lx,
  chrome: "none"
}, yi = {
  messages: Fu,
  forum: Vu,
  dynamic: Yu,
  map: dh,
  music: Oh,
  live: Ph,
  camera: Fh,
  calendar: Vh,
  diary: Yh,
  utility: Gh,
  "message-manager": kg,
  prompts: Zg,
  phone: O1,
  email: P1,
  browser: F1,
  settings: cx
};
function bi(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function fx(e, t) {
  if (bi(t)) {
    const n = t;
    return bi(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => bf("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const ml = Mn.map((e) => {
  var t;
  return {
    ...e,
    component: fx(e.id, yi[e.id]),
    chrome: (t = yi[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), px = ["width", "height"], dx = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, ux = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, hx = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, gx = {
  key: 16,
  x: "4",
  y: "4",
  width: "16",
  height: "16",
  rx: "4"
}, vi = /* @__PURE__ */ he({
  __name: "AppIcon",
  props: {
    id: {},
    size: {}
  },
  setup(e) {
    const t = e, n = j(() => t.size ?? 26);
    return (o, s) => (m(), y("svg", {
      class: "sp-app-svg",
      width: n.value,
      height: n.value,
      viewBox: "0 0 24 24",
      fill: "currentColor",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      e.id === "messages" ? (m(), y(V, { key: 0 }, [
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
      ], 64)) : e.id === "forum" ? (m(), y(V, { key: 1 }, [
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
      ], 64)) : e.id === "dynamic" ? (m(), y(V, { key: 2 }, [
        s[8] || (s[8] = c("circle", {
          cx: "6",
          cy: "17.6",
          r: "2"
        }, null, -1)),
        s[9] || (s[9] = c("path", { d: "M4 10.6a9.4 9.4 0 0 1 9.4 9.4h-2.7A6.7 6.7 0 0 0 4 13.3z" }, null, -1)),
        s[10] || (s[10] = c("path", { d: "M4 4.8C13 4.8 19.6 11 19.8 19.6h-2.7C16.8 12.4 11.5 7.5 4 7.5z" }, null, -1))
      ], 64)) : e.id === "map" ? (m(), y("path", dx)) : e.id === "music" ? (m(), y("path", ux)) : e.id === "live" ? (m(), y(V, { key: 5 }, [
        s[11] || (s[11] = c("rect", {
          x: "2",
          y: "6",
          width: "13.4",
          height: "12",
          rx: "2.6"
        }, null, -1)),
        s[12] || (s[12] = c("path", { d: "M16.2 10.2 22 7v10l-5.8-3.2z" }, null, -1))
      ], 64)) : e.id === "camera" ? (m(), y(V, { key: 6 }, [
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
      ], 64)) : e.id === "calendar" ? (m(), y(V, { key: 7 }, [
        s[16] || (s[16] = Pe('<rect x="3" y="4.6" width="18" height="16.4" rx="2.4"></rect><path d="M7 2.4v4.2M17 2.4v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"></path><rect x="5.6" y="7.4" width="12.8" height="3.1" rx="1" fill="rgba(0,0,0,.32)"></rect><g fill="rgba(0,0,0,.32)"><rect x="6.4" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="15" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="6.4" y="16.1" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="16.1" width="2.6" height="2.4" rx=".5"></rect></g>', 4))
      ], 64)) : e.id === "diary" ? (m(), y(V, { key: 8 }, [
        s[17] || (s[17] = Pe('<path d="M5 3.2h12.2A1.8 1.8 0 0 1 19 5v15.8H6.8A1.8 1.8 0 0 1 5 19z"></path><path d="M3.8 4.4h1.6v16h-1.6z" fill="rgba(0,0,0,.28)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.1" y="7.6" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="10.7" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="13.8" width="5.6" height="1.4" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "utility" ? (m(), y(V, { key: 9 }, [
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
      ], 64)) : e.id === "message-manager" ? (m(), y(V, { key: 10 }, [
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
      ], 64)) : e.id === "prompts" ? (m(), y(V, { key: 11 }, [
        s[25] || (s[25] = Pe('<path d="M6 2.6h8.1l4.9 4.9v13.9H6z"></path><path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.6" y="11.2" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="14.4" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "phone" ? (m(), y("path", hx)) : e.id === "email" ? (m(), y(V, { key: 13 }, [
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
      ], 64)) : e.id === "browser" ? (m(), y(V, { key: 14 }, [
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
      ], 64)) : e.id === "settings" ? (m(), y(V, { key: 15 }, [
        s[31] || (s[31] = c("path", { d: "M10.3 2.3h3.4l.6 2.5c.5.15.95.35 1.4.6l2.35-1.05 2.4 2.4-1.05 2.35c.25.45.45.9.6 1.4l2.5.6v3.4l-2.5.6c-.15.5-.35.95-.6 1.4l1.05 2.35-2.4 2.4-2.35-1.05c-.45.25-.9.45-1.4.6l-.6 2.5h-3.4l-.6-2.5c-.5-.15-.95-.35-1.4-.6l-2.35 1.05-2.4-2.4 1.05-2.35c-.25-.45-.45-.9-.6-1.4l-2.5-.6v-3.4l2.5-.6c.15-.5.35-.95.6-1.4L4.15 6.75l2.4-2.4 2.35 1.05c.45-.25.9-.45 1.4-.6z" }, null, -1)),
        s[32] || (s[32] = c("circle", {
          cx: "12",
          cy: "12",
          r: "3.4",
          fill: "rgba(0,0,0,.34)"
        }, null, -1))
      ], 64)) : (m(), y("rect", gx))
    ], 8, px));
  }
});
function yl() {
  const e = /* @__PURE__ */ we(/* @__PURE__ */ new Date());
  let t = null;
  return jo(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), Bn(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function bl(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const xx = { class: "home-scroll" }, mx = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, yx = { class: "home-widget home-widget--clock" }, bx = { class: "widget-clock-time" }, vx = { class: "widget-clock-date" }, wx = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, _x = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], kx = { class: "app-icon" }, $x = ["aria-label"], Sx = { class: "app-title sp-app-title" }, Ex = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, Ax = { class: "home-bottom" }, Cx = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, Mx = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], Tx = { class: "app-icon" }, zx = ["aria-label"], Nx = { class: "app-title sp-app-title" }, Ix = /* @__PURE__ */ he({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = yl(), o = j(() => bl(n.value)), s = j(() => {
      const h = n.value;
      return `${h.getFullYear()}年${h.getMonth() + 1}月${h.getDate()}日`;
    }), r = j(() => {
      var x, b;
      const h = ((b = (x = $.state) == null ? void 0 : x.settings) == null ? void 0 : b.enabledModules) ?? {};
      return [...ml].filter((_) => h[_.id] !== !1).sort((_, C) => _.order - C.order);
    }), i = j(() => r.value.filter((h) => !t.includes(h.id))), a = j(() => r.value.filter((h) => t.includes(h.id))), l = j(() => {
      var h, x, b;
      return ((b = (x = (h = $.state) == null ? void 0 : h.settings) == null ? void 0 : x.enabledModules) == null ? void 0 : b.settings) === !1;
    }), f = j(() => {
      var b, _;
      const h = (b = $.state) == null ? void 0 : b.modules, x = (_ = h == null ? void 0 : h.messages) == null ? void 0 : _.records;
      return Array.isArray(x) ? x.filter((C) => C && typeof C == "object" && C.unread === !0).length : 0;
    }), p = j(() => {
      var h, x;
      return ((x = (h = $.state) == null ? void 0 : h.profile.user) == null ? void 0 : x.phoneBg) ?? "";
    }), d = j(
      () => p.value ? { backgroundImage: `url("${p.value.replace(/"/g, "%22")}")` } : {}
    );
    return (h, x) => (m(), y("div", {
      class: $e(["home-screen sp-home", { "home-screen--wallpaper": p.value !== "" }]),
      "data-sp-test": "home",
      style: ze(d.value)
    }, [
      c("div", xx, [
        c("div", mx, [
          c("div", yx, [
            c("div", bx, A(o.value), 1),
            c("div", vx, A(s.value), 1)
          ]),
          x[2] || (x[2] = c("div", { class: "home-widget home-widget--weather" }, [
            c("div", { class: "widget-weather-temp" }, "20°C"),
            c("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (m(), y("div", wx, [
          (m(!0), y(V, null, Ce(i.value, (b) => (m(), y("button", {
            key: b.id,
            type: "button",
            role: "listitem",
            class: "app-item",
            "data-sp-test": "module-" + b.id,
            "data-module-id": b.id,
            "aria-label": "打开" + b.title,
            title: "打开" + b.title,
            onClick: (_) => oe(Zn)(b.id)
          }, [
            c("span", kx, [
              ye(vi, {
                id: b.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            b.id === "messages" && f.value > 0 ? (m(), y("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, A(f.value > 99 ? "99+" : f.value), 9, $x)) : J("", !0),
            c("span", Sx, A(b.title), 1)
          ], 8, _x))), 128))
        ])) : (m(), y("div", Ex, [
          x[3] || (x[3] = c("div", {
            class: "sp-home-empty-icon",
            "aria-hidden": "true"
          }, "🫥", -1)),
          x[4] || (x[4] = c("p", { class: "sp-home-empty-title" }, "所有应用都已关闭", -1)),
          x[5] || (x[5] = c("p", { class: "sp-home-empty-hint" }, "点下方按钮重新打开设置，就能把应用一个个开回来。", -1)),
          c("button", {
            type: "button",
            class: "home-restore-btn",
            "data-sp-test": "restore-settings",
            "aria-label": "重新打开设置",
            onClick: x[0] || (x[0] = (b) => oe(Zn)("settings"))
          }, "重新打开设置")
        ]))
      ]),
      c("div", Ax, [
        l.value ? (m(), y("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: x[1] || (x[1] = (b) => oe(Zn)("settings"))
        }, "⚙ 重新打开设置")) : J("", !0),
        a.value.length > 0 ? (m(), y("nav", Cx, [
          (m(!0), y(V, null, Ce(a.value, (b) => (m(), y("button", {
            key: b.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + b.id,
            "data-module-id": b.id,
            "aria-label": "打开" + b.title,
            title: "打开" + b.title,
            onClick: (_) => oe(Zn)(b.id)
          }, [
            c("span", Tx, [
              ye(vi, {
                id: b.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            b.id === "messages" && f.value > 0 ? (m(), y("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, A(f.value > 99 ? "99+" : f.value), 9, zx)) : J("", !0),
            c("span", Nx, A(b.title), 1)
          ], 8, Mx))), 128))
        ])) : J("", !0),
        x[6] || (x[6] = c("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), Ox = ["data-module-id"], Rx = {
  key: 0,
  class: "old-header module-header"
}, jx = { class: "header-title sp-module-title-text" }, Px = ["data-module-id"], Dx = /* @__PURE__ */ he({
  __name: "ModuleHost",
  props: {
    module: {}
  },
  setup(e) {
    return (t, n) => (m(), y("div", {
      class: $e(["sp-module module-view", { "module-view--own": e.module.chrome === "none" }]),
      "data-module-id": e.module.id,
      "data-sp-test": "module-view"
    }, [
      e.module.chrome !== "none" ? (m(), y("header", Rx, [
        c("button", {
          type: "button",
          class: "header-back sp-back-button",
          "data-sp-test": "module-back",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: n[0] || (n[0] = //@ts-ignore
          (...o) => oe(ln) && oe(ln)(...o))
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
        c("h1", jx, A(e.module.title), 1),
        n[2] || (n[2] = c("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : J("", !0),
      c("div", {
        class: $e(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (m(), Ot(Tc(e.module.component), {
          key: e.module.id
        }))
      ], 10, Px)
    ], 10, Ox));
  }
}), Lx = { class: "phone-container" }, Fx = { class: "phone-frame" }, Hx = { class: "phone-screen sp-screen" }, Bx = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, Vx = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, Ux = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, qx = { class: "sp-banner-text" }, Yx = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, Kx = { class: "sp-banner-text" }, Wx = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, Gx = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, Jx = /* @__PURE__ */ he({
  __name: "PhoneShell",
  setup(e) {
    const t = yl(), n = j(() => bl(t.value)), o = j(() => {
      if (!$.state) return null;
      const h = $.activeModule;
      return h ? ml.find((x) => x.id === h) ?? null : null;
    }), s = j(() => {
      var h;
      return ((h = o.value) == null ? void 0 : h.chrome) === "none";
    }), r = /* @__PURE__ */ we(0), i = /* @__PURE__ */ we(0);
    let a = null;
    function l(h) {
      a = { x: h.clientX, y: h.clientY, baseX: r.value, baseY: i.value }, window.addEventListener("pointermove", f), window.addEventListener("pointerup", p, { once: !0 }), h.preventDefault();
    }
    function f(h) {
      a && (r.value = a.baseX + (h.clientX - a.x), i.value = a.baseY + (h.clientY - a.y));
    }
    function p() {
      a = null, window.removeEventListener("pointermove", f);
    }
    Bn(() => {
      window.removeEventListener("pointermove", f), window.removeEventListener("pointerup", p);
    });
    const d = j(() => ({
      transform: `translate(${r.value}px, ${i.value}px)`
    }));
    return (h, x) => (m(), y("div", {
      class: "phone-wrapper sp-phone",
      "data-sp-test": "phone",
      role: "dialog",
      "aria-label": "小手机",
      style: ze(d.value)
    }, [
      c("div", Lx, [
        c("div", Fx, [
          x[6] || (x[6] = c("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            c("span", { class: "phone-speaker" }),
            c("span", { class: "phone-camera" })
          ], -1)),
          c("div", Hx, [
            c("header", Bx, [
              c("span", Vx, A(n.value), 1),
              x[1] || (x[1] = Pe('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            oe($).error ? (m(), y("div", Ux, [
              x[2] || (x[2] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              c("span", qx, A(oe($).error), 1)
            ])) : J("", !0),
            oe($).saveError ? (m(), y("div", Yx, [
              x[3] || (x[3] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              c("span", Kx, "保存失败：" + A(oe($).saveError), 1)
            ])) : J("", !0),
            c("div", {
              class: $e(["sp-body", { "sp-body--own-chrome": s.value }])
            }, [
              o.value ? (m(), Ot(Dx, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : oe($).state ? (m(), Ot(Ix, { key: 1 })) : oe($).ready ? (m(), y("div", Gx, [...x[5] || (x[5] = [
                c("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                c("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (m(), y("div", Wx, [...x[4] || (x[4] = [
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
        onClick: x[0] || (x[0] = //@ts-ignore
        (...b) => oe(Jr) && oe(Jr)(...b))
      }, [...x[7] || (x[7] = [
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
      }, [...x[8] || (x[8] = [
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
}), Xx = /* @__PURE__ */ he({
  __name: "App",
  setup(e) {
    return Ue(
      () => $.state,
      (t, n) => {
        t !== n && Xa();
      }
    ), (t, n) => oe($).visible ? (m(), Ot(Jx, { key: 0 })) : (m(), Ot(hd, { key: 1 }));
  }
}), Qx = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.sp-fab-badge{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff3b30;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #b41e1466}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-badge{position:absolute;top:-4px;left:calc(50% + 13px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 1px 4px #b41e1466;pointer-events:none;z-index:2}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .conv-unread-badge{position:absolute;right:12px;bottom:12px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#5b7cfa;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #4664e659}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', Zx = "phone_chat_custom_css", Ds = "smallphone-legacy-font", Ls = "smallphone-legacy-chat-css", wi = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let lo = "", co = "", vl = [];
function em() {
  var i;
  if (typeof document > "u") return;
  const e = $.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, s = (o == null ? void 0 : o.url) ?? "";
  let r = document.getElementById(Ds);
  if (s === "") {
    r && r.remove(), lo = "", document.documentElement.style.setProperty("--phone-user-font", wi);
    return;
  }
  (lo !== s || r === null) && (r == null || r.remove(), r = document.createElement("link"), r.id = Ds, r.rel = "stylesheet", r.href = s, r.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(r), lo = s), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${wi}`);
}
function tm() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(Zx);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(Ls);
  if (e.trim() === "") {
    t && t.remove(), co = "";
    return;
  }
  co === e && t || (t || (t = document.createElement("style"), t.id = Ls, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, co = e);
}
function Eo() {
  try {
    em(), tm();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function _i() {
  Fs(), Eo();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      vl.push(an(e, () => Eo()));
    } catch {
    }
  return Fs;
}
function Fs() {
  var e, t;
  for (const n of vl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Ds)) == null || e.remove(), (t = document.getElementById(Ls)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), lo = "", co = "");
}
const ki = "smallphone-root", nm = 100, tn = globalThis;
let Ut = !1, Hs = null;
function om(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function sm() {
  for (; !Ut; ) {
    if (or()) return !0;
    await om(nm);
  }
  return !1;
}
async function rm() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function pr() {
  if (Ut) return;
  Ut = !0, typeof window < "u" && window.removeEventListener("pagehide", wl);
  const e = Hs;
  Hs = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  tn.__smallphone2Dispose === pr && delete tn.__smallphone2Dispose;
}
function wl() {
  pr();
}
async function im() {
  var d;
  if (await rm(), !await sm() || Ut || typeof document > "u" || !document.body) return;
  (d = document.getElementById(ki)) == null || d.remove();
  const t = document.createElement("div");
  t.id = ki, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = Qx, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const s = Kf(Xx);
  s.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, s.mount(o);
  let r = null, i = null, a = null, l = null;
  const f = [], p = () => {
    if (Ut) return;
    const h = () => {
      var C;
      if (Ut) return;
      const x = Ln(), b = (x == null ? void 0 : x.avatar) ?? null, _ = ((C = $.character) == null ? void 0 : C.avatar) ?? null;
      b !== _ && Ua(x).then(() => {
        Ut || $s();
      }).catch((P) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", P);
      });
    };
    for (const x of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(an(x, h));
      } catch (b) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${x}：`, b);
      }
    $s(), r = ed();
    try {
      a = dl();
    } catch (x) {
      console.warn("[小手机] 安装提示词注入失败：", x);
    }
  };
  i = pd(), Va().then(() => {
    _i(), Eo(), l = Ue(
      () => {
        var h, x;
        return [$.state, (x = (h = $.state) == null ? void 0 : h.profile.user) == null ? void 0 : x.font];
      },
      () => Eo(),
      { flush: "post" }
    ), p();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h);
    try {
      _i();
    } catch {
    }
    p();
  }), Hs = () => {
    r == null || r(), r = null, i == null || i(), i = null, l == null || l(), l = null;
    try {
      Ps(), a = null;
    } catch (h) {
      console.warn("[小手机] 卸载提示词注入失败：", h);
    }
    for (const h of f.splice(0))
      try {
        h();
      } catch (x) {
        console.warn("[小手机] 取消酒馆事件订阅失败：", x);
      }
    try {
      s.unmount();
    } catch (h) {
      console.warn("[小手机] 卸载 Vue 界面失败：", h);
    }
    try {
      Ho();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    vp();
    try {
      Fs();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var $i;
if (typeof document < "u" && typeof window < "u") {
  try {
    ($i = tn.__smallphone2Dispose) == null || $i.call(tn);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  tn.__smallphone2Dispose = pr, window.addEventListener("pagehide", wl), im();
}
