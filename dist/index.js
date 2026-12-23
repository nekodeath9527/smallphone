const Xt = globalThis;
typeof Xt.process > "u" ? Xt.process = { env: { NODE_ENV: "production" } } : Xt.process.env === void 0 ? Xt.process.env = { NODE_ENV: "production" } : Xt.process.env.NODE_ENV === void 0 && (Xt.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function qs(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ce = {}, Bt = [], pt = () => {
}, Ai = () => !1, Mo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), To = (e) => e.startsWith("onUpdate:"), ke = Object.assign, Ys = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, kl = Object.prototype.hasOwnProperty, ee = (e, t) => kl.call(e, t), U = Array.isArray, Mt = (e) => cn(e) === "[object Map]", po = (e) => cn(e) === "[object Set]", br = (e) => cn(e) === "[object Date]", K = (e) => typeof e == "function", ge = (e) => typeof e == "string", ut = (e) => typeof e == "symbol", se = (e) => e !== null && typeof e == "object", Mi = (e) => (se(e) || K(e)) && K(e.then) && K(e.catch), Ti = Object.prototype.toString, cn = (e) => Ti.call(e), $l = (e) => cn(e).slice(8, -1), zi = (e) => cn(e) === "[object Object]", Ks = (e) => ge(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, yn = /* @__PURE__ */ qs(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Sl = 1e4, zo = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > Sl && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, El = /-\w/g, Pe = /* @__PURE__ */ zo((e) => e.replace(El, (t) => t.slice(1).toUpperCase())), Cl = /\B([A-Z])/g, Wt = /* @__PURE__ */ zo(
  (e) => e.replace(Cl, "-$1").toLowerCase()
), No = /* @__PURE__ */ zo((e) => e.charAt(0).toUpperCase() + e.slice(1)), qo = /* @__PURE__ */ zo((e) => e ? `on${No(e)}` : ""), ft = (e, t) => !Object.is(e, t), no = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Ni = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, Gs = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let vr;
const Io = () => vr || (vr = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function Ne(e) {
  if (U(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = ge(o) ? zl(o) : Ne(o);
      if (s)
        for (const r in s)
          t[r] = s[r];
    }
    return t;
  } else if (ge(e) || se(e))
    return e;
}
const Al = /;(?![^(]*\))/g, Ml = /:([^]+)/, Tl = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function zl(e) {
  const t = {};
  return e.replace(Tl, (n) => n.startsWith("/*") ? "" : n).split(Al).forEach((n) => {
    if (n) {
      const o = n.split(Ml);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function _e(e) {
  let t = "";
  if (ge(e))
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
const Nl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Il = /* @__PURE__ */ qs(Nl);
function Ii(e) {
  return !!e || e === "";
}
function Ol(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = Oo(e[s], t[s], n);
  return o;
}
function wr(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), s = new Uint8Array(o.length);
  for (const r of e) {
    let i = -1;
    for (let a = 0; a < o.length; a++)
      if (!s[a] && Oo(r, o[a], n)) {
        i = a;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function Rl(e, t, n) {
  let o = Mt(e), s = Mt(t);
  if (o || s || (o = po(e), s = po(t), o || s))
    return o && s ? wr(e, t, n) : !1;
  const r = Object.keys(e).length, i = Object.keys(t).length;
  if (r !== i)
    return !1;
  for (const a in e) {
    const l = ee(e, a), f = ee(t, a);
    if (l && !f || !l && f || !Oo(e[a], t[a], n))
      return !1;
  }
  return kr(e) === kr(t);
}
function _r(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, r] = n;
  if (s.has(e) || r.has(t))
    return s.get(e) === t && r.get(t) === e;
  s.set(e, t), r.set(t, e);
  const i = o(e, t, n);
  return s.delete(e), r.delete(t), i;
}
function Oo(e, t, n) {
  if (e === t) return !0;
  let o = br(e), s = br(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = ut(e), s = ut(t), o || s ? e === t : (o = U(e), s = U(t), o || s ? o && s ? _r(e, t, n, Ol) : !1 : (o = se(e), s = se(t), o || s ? !o || !s ? !1 : _r(e, t, n, Rl) : String(e) === String(t))));
}
function kr(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? cn(e) : String(e);
}
const Oi = (e) => !!(e && e.__v_isRef === !0), A = (e) => ge(e) ? e : e == null ? "" : U(e) || se(e) && (e.toString === Ti || !K(e.toString)) ? Oi(e) ? A(e.value) : JSON.stringify(e, Ri, 2) : String(e), Ri = (e, t) => Oi(t) ? Ri(e, t.value) : Mt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], r) => (n[Yo(o, r) + " =>"] = s, n),
    {}
  )
} : po(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Yo(n))
} : ut(t) ? Yo(t) : se(t) && !U(t) && !zi(t) ? String(t) : t, Yo = (e, t = "") => {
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
let ve;
class ji {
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
function Pi() {
  return ve;
}
function jl(e, t = !1) {
  ve && (ve.active ? ve.cleanups.push(e) : e());
}
let pe;
const Ko = /* @__PURE__ */ new WeakSet();
class Di {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ve && (ve.active ? ve.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Ko.has(this) && (Ko.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Li(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, $r(this), Hi(this);
    const t = pe, n = Qe;
    pe = this, Qe = !0;
    try {
      return this.fn();
    } finally {
      Bi(this), pe = t, Qe = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Xs(t);
      this.deps = this.depsTail = void 0, $r(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Ko.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ls(this) && this.run();
  }
  get dirty() {
    return ls(this);
  }
}
let Fi = 0, bn, vn;
function Li(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = vn, vn = e;
    return;
  }
  e.next = bn, bn = e;
}
function Ws() {
  Fi++;
}
function Js() {
  if (--Fi > 0)
    return;
  if (vn) {
    let t = vn;
    for (vn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; bn; ) {
    let t = bn;
    for (bn = void 0; t; ) {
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
function Hi(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Bi(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), Xs(o), Pl(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function ls(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Vi(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Vi(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === zn) || (e.globalVersion = zn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ls(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = pe, o = Qe;
  pe = e, Qe = !0;
  try {
    Hi(e);
    const s = e.fn(e._value);
    (t.version === 0 || ft(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    pe = n, Qe = o, Bi(e), e.flags &= -3;
  }
}
function Xs(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let r = n.computed.deps; r; r = r.nextDep)
      Xs(r, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Pl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Qe = !0;
const Ui = [];
function ht() {
  Ui.push(Qe), Qe = !1;
}
function gt() {
  const e = Ui.pop();
  Qe = e === void 0 ? !0 : e;
}
function $r(e) {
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
let zn = 0;
class Dl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Qs {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!pe || !Qe || pe === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== pe)
      n = this.activeLink = new Dl(pe, this), pe.deps ? (n.prevDep = pe.depsTail, pe.depsTail.nextDep = n, pe.depsTail = n) : pe.deps = pe.depsTail = n, qi(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = pe.depsTail, n.nextDep = void 0, pe.depsTail.nextDep = n, pe.depsTail = n, pe.deps === n && (pe.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, zn++, this.notify(t);
  }
  notify(t) {
    Ws();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Js();
    }
  }
}
function qi(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        qi(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const cs = /* @__PURE__ */ new WeakMap(), qt = /* @__PURE__ */ Symbol(
  ""
), fs = /* @__PURE__ */ Symbol(
  ""
), rn = /* @__PURE__ */ Symbol(
  ""
);
function Ae(e, t, n) {
  if (Qe && pe) {
    let o = cs.get(e);
    o || cs.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new Qs()), s.map = o, s.key = n), s.track();
  }
}
function wt(e, t, n, o, s, r) {
  const i = cs.get(e);
  if (!i) {
    zn++;
    return;
  }
  const a = (l) => {
    l && l.trigger();
  };
  if (Ws(), t === "clear")
    i.forEach(a);
  else {
    const l = U(e), f = l && Ks(n);
    if (l && n === "length") {
      const p = Number(o);
      i.forEach((d, h) => {
        (h === "length" || h === rn || !ut(h) && h >= p) && a(d);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), f && a(i.get(rn)), t) {
        case "add":
          l ? f && a(i.get("length")) : (a(i.get(qt)), Mt(e) && a(i.get(fs)));
          break;
        case "delete":
          l || (a(i.get(qt)), Mt(e) && a(i.get(fs)));
          break;
        case "set":
          Mt(e) && a(i.get(qt));
          break;
      }
  }
  Js();
}
function Qt(e) {
  const t = /* @__PURE__ */ Q(e);
  return t === e || (Ae(t, "iterate", rn), /* @__PURE__ */ Ue(e)) ? t : /* @__PURE__ */ Ze(e) ? /* @__PURE__ */ $t(e) ? t.map((n) => Nt(Ke(n))) : t.map(Nt) : t.map(Ke);
}
function Ro(e) {
  return Ae(e = /* @__PURE__ */ Q(e), "iterate", rn), e;
}
const Fl = (e) => Nt(Ke(e));
function vt(e) {
  return /* @__PURE__ */ Ze(e) ? /* @__PURE__ */ $t(e) ? Fl : Nt : Ke;
}
const Ll = {
  __proto__: null,
  [Symbol.iterator]() {
    return Go(this, Symbol.iterator, vt(this));
  },
  concat(...e) {
    return Qt(this).concat(
      ...e.map((t) => U(t) ? Qt(t) : t)
    );
  },
  entries() {
    const e = vt(this);
    return Go(this, "entries", (t) => (t[1] = e(t[1]), t));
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
    return Er(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Er(this, "reduceRight", e, t);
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
    return Go(this, "values", vt(this));
  }
};
function Go(e, t, n) {
  const o = Ro(e), s = o[t], r = s.call(o);
  if (o !== e && !/* @__PURE__ */ Ue(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(r));
      return i.next = () => Sr(r.next(), n), s !== Yi[t] && Object.defineProperties(i, {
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
    r._next = r.next, r.next = () => Sr(r._next(), n);
  }
  return r;
}
function Sr(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Yi = Array.prototype;
function yt(e, t, n, o, s, r) {
  const i = Ro(e), a = i !== e && !/* @__PURE__ */ Ue(e), l = i[t];
  if (l !== Yi[t]) {
    const d = l.apply(e, r);
    return a ? Ke(d) : d;
  }
  let f = n;
  if (i !== e)
    if (a) {
      const d = vt(e);
      f = function(h, g) {
        return n.call(this, d(h), g, e);
      };
    } else n.length > 2 && (f = function(d, h) {
      return n.call(this, d, h, e);
    });
  const p = l.call(i, f, o);
  return a && s ? s(p) : p;
}
function Er(e, t, n, o) {
  const s = Ro(e), r = s !== e && !/* @__PURE__ */ Ue(e);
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
  Ae(o, "iterate", rn);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ tr(n[0]) ? (n[0] = /* @__PURE__ */ Q(n[0]), o[t](...n)) : s;
}
function un(e, t, n = []) {
  ht(), Ws();
  const o = (/* @__PURE__ */ Q(e))[t].apply(e, n);
  return Js(), gt(), o;
}
const Hl = /* @__PURE__ */ qs("__proto__,__v_isRef,__isVue"), Ki = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(ut)
);
function Bl(e) {
  ut(e) || (e = String(e));
  const t = /* @__PURE__ */ Q(this);
  return Ae(t, "has", e), t.hasOwnProperty(e);
}
class Gi {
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
      return o === (s ? r ? Ql : Qi : r ? Xi : Ji).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = U(t);
    if (!s) {
      let l;
      if (i && (l = Ll[n]))
        return l;
      if (n === "hasOwnProperty")
        return Bl;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Te(t) ? t : o
    );
    if ((ut(n) ? Ki.has(n) : Hl(n)) || (s || Ae(t, "get", n), r))
      return a;
    if (/* @__PURE__ */ Te(a)) {
      const l = i && Ks(n) ? a : a.value;
      return s && se(l) ? /* @__PURE__ */ ds(l) : l;
    }
    return se(a) ? s ? /* @__PURE__ */ ds(a) : /* @__PURE__ */ Ln(a) : a;
  }
}
class Wi extends Gi {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let r = t[n];
    const i = U(t) && Ks(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ Ze(r);
      if (!/* @__PURE__ */ Ue(o) && !/* @__PURE__ */ Ze(o) && (r = /* @__PURE__ */ Q(r), o = /* @__PURE__ */ Q(o)), !i && /* @__PURE__ */ Te(r) && !/* @__PURE__ */ Te(o))
        return f || (r.value = o), !0;
    }
    const a = i ? Number(n) < t.length : ee(t, n), l = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ Te(t) ? t : s
    );
    return t === /* @__PURE__ */ Q(s) && l && (a ? ft(o, r) && wt(t, "set", n, o) : wt(t, "add", n, o)), l;
  }
  deleteProperty(t, n) {
    const o = ee(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && wt(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!ut(n) || !Ki.has(n)) && Ae(t, "has", n), o;
  }
  ownKeys(t) {
    return Ae(
      t,
      "iterate",
      U(t) ? "length" : qt
    ), Reflect.ownKeys(t);
  }
}
class Vl extends Gi {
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
const Ul = /* @__PURE__ */ new Wi(), ql = /* @__PURE__ */ new Vl(), Yl = /* @__PURE__ */ new Wi(!0);
const ps = (e) => e, Kn = (e) => Reflect.getPrototypeOf(e);
function Kl(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, r = /* @__PURE__ */ Q(s), i = Mt(r), a = e === "entries" || e === Symbol.iterator && i, l = e === "keys" && i, f = s[e](...o), p = n ? ps : t ? Nt : Ke;
    return !t && Ae(
      r,
      "iterate",
      l ? fs : qt
    ), ke(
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
function Gn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Gl(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ Q(r), a = /* @__PURE__ */ Q(s);
      e || (ft(s, a) && Ae(i, "get", s), Ae(i, "get", a));
      const { has: l } = Kn(i), f = t ? ps : e ? Nt : Ke;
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
      return e || (ft(s, a) && Ae(i, "has", s), Ae(i, "has", a)), s === a ? r.has(s) : r.has(s) || r.has(a);
    },
    forEach(s, r) {
      const i = this, a = i.__v_raw, l = /* @__PURE__ */ Q(a), f = t ? ps : e ? Nt : Ke;
      return !e && Ae(l, "iterate", qt), a.forEach((p, d) => s.call(r, f(p), f(d), i));
    }
  };
  return ke(
    n,
    e ? {
      add: Gn("add"),
      set: Gn("set"),
      delete: Gn("delete"),
      clear: Gn("clear")
    } : {
      add(s) {
        const r = /* @__PURE__ */ Q(this), i = Kn(r), a = /* @__PURE__ */ Q(s), l = !t && !/* @__PURE__ */ Ue(s) && !/* @__PURE__ */ Ze(s) ? a : s;
        return i.has.call(r, l) || ft(s, l) && i.has.call(r, s) || ft(a, l) && i.has.call(r, a) || (r.add(l), wt(r, "add", l, l)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ Ue(r) && !/* @__PURE__ */ Ze(r) && (r = /* @__PURE__ */ Q(r));
        const i = /* @__PURE__ */ Q(this), { has: a, get: l } = Kn(i);
        let f = a.call(i, s);
        f || (s = /* @__PURE__ */ Q(s), f = a.call(i, s));
        const p = l.call(i, s);
        return i.set(s, r), f ? ft(r, p) && wt(i, "set", s, r) : wt(i, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ Q(this), { has: i, get: a } = Kn(r);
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
    n[s] = Kl(s, e, t);
  }), n;
}
function Zs(e, t) {
  const n = Gl(e, t);
  return (o, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    ee(n, s) && s in o ? n : o,
    s,
    r
  );
}
const Wl = {
  get: /* @__PURE__ */ Zs(!1, !1)
}, Jl = {
  get: /* @__PURE__ */ Zs(!1, !0)
}, Xl = {
  get: /* @__PURE__ */ Zs(!0, !1)
};
const Ji = /* @__PURE__ */ new WeakMap(), Xi = /* @__PURE__ */ new WeakMap(), Qi = /* @__PURE__ */ new WeakMap(), Ql = /* @__PURE__ */ new WeakMap();
function Zl(e) {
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
function Ln(e) {
  return /* @__PURE__ */ Ze(e) ? e : er(
    e,
    !1,
    Ul,
    Wl,
    Ji
  );
}
// @__NO_SIDE_EFFECTS__
function ec(e) {
  return er(
    e,
    !1,
    Yl,
    Jl,
    Xi
  );
}
// @__NO_SIDE_EFFECTS__
function ds(e) {
  return er(
    e,
    !0,
    ql,
    Xl,
    Qi
  );
}
function er(e, t, n, o, s) {
  if (!se(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = s.get(e);
  if (r)
    return r;
  const i = Zl($l(e));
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
function Ue(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function tr(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Q(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Q(t) : e;
}
function tc(e) {
  return !ee(e, "__v_skip") && Object.isExtensible(e) && Ni(e, "__v_skip", !0), e;
}
const Ke = (e) => se(e) ? /* @__PURE__ */ Ln(e) : e, Nt = (e) => se(e) ? /* @__PURE__ */ ds(e) : e;
// @__NO_SIDE_EFFECTS__
function Te(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function we(e) {
  return nc(e, !1);
}
function nc(e, t) {
  return /* @__PURE__ */ Te(e) ? e : new oc(e, t);
}
class oc {
  constructor(t, n) {
    this.dep = new Qs(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Q(t), this._value = n ? t : Ke(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Ue(t) || /* @__PURE__ */ Ze(t);
    t = o ? t : /* @__PURE__ */ Q(t), ft(t, n) && (this._rawValue = t, this._value = o ? t : Ke(t), this.dep.trigger());
  }
}
function oe(e) {
  return /* @__PURE__ */ Te(e) ? e.value : e;
}
const sc = {
  get: (e, t, n) => t === "__v_raw" ? e : oe(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ Te(s) && !/* @__PURE__ */ Te(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function Zi(e) {
  return /* @__PURE__ */ $t(e) ? e : new Proxy(e, sc);
}
class rc {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Qs(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = zn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    pe !== this)
      return Li(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Vi(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function ic(e, t, n = !1) {
  let o, s;
  return K(e) ? o = e : (o = e.get, s = e.set), new rc(o, s, n);
}
const Wn = {}, uo = /* @__PURE__ */ new WeakMap();
let Lt;
function ac(e, t = !1, n = Lt) {
  if (n) {
    let o = uo.get(n);
    o || uo.set(n, o = []), o.push(e);
  }
}
function lc(e, t, n = ce) {
  const { immediate: o, deep: s, once: r, scheduler: i, augmentJob: a, call: l, onStop: f } = n, p = (H) => s ? H : /* @__PURE__ */ Ue(H) || s === !1 || s === 0 ? it(H, 1) : it(H);
  let d, h, g, m, w = !1, E = !1;
  if (/* @__PURE__ */ Te(e) ? (h = () => e.value, w = /* @__PURE__ */ Ue(e)) : /* @__PURE__ */ $t(e) ? (h = () => p(e), w = !0) : U(e) ? (E = !0, w = e.some((H) => /* @__PURE__ */ $t(H) || /* @__PURE__ */ Ue(H)), h = () => e.map((H) => {
    if (/* @__PURE__ */ Te(H))
      return H.value;
    if (/* @__PURE__ */ $t(H))
      return p(H);
    if (K(H))
      return l ? l(H, 2) : H();
  })) : K(e) ? t ? h = l ? () => l(e, 2) : e : h = () => {
    if (g) {
      ht();
      try {
        g();
      } finally {
        gt();
      }
    }
    const H = Lt;
    Lt = d;
    try {
      return l ? l(e, 3, [m]) : e(m);
    } finally {
      Lt = H;
    }
  } : h = pt, t && s) {
    const H = h, W = s === !0 ? 1 / 0 : s;
    h = () => it(H(), E ? W + 1 : W);
  }
  const P = Pi(), D = () => {
    d.stop(), P && P.active && Ys(P.effects, d);
  };
  let B = !1;
  if (r && t) {
    const H = t;
    t = (...W) => {
      B = !0;
      try {
        return H(...W);
      } finally {
        D();
      }
    };
  }
  let q = E ? new Array(e.length).fill(Wn) : Wn;
  const te = (H) => {
    if (!(B || !(d.flags & 1) || !d.dirty && !H))
      if (t) {
        const W = d.run();
        if (H || s || w || (E ? W.some((ne, me) => ft(ne, q[me])) : ft(W, q))) {
          const ne = Lt;
          ht();
          try {
            g && g(), Lt = d;
            const me = [
              W,
              // pass undefined as the old value when it's changed for the first time
              q === Wn ? void 0 : E && q[0] === Wn ? [] : q,
              m
            ];
            q = W, l ? l(t, 3, me) : (
              // @ts-expect-error
              t(...me)
            );
          } finally {
            Lt = ne, gt();
          }
        }
      } else
        d.run();
  };
  return a && a(te), d = new Di(h), d.scheduler = i ? () => i(te, !1) : te, m = (H) => ac(H, !1, d), g = d.onStop = () => {
    const H = uo.get(d);
    if (H) {
      if (l)
        l(H, 4);
      else
        for (const W of H) W();
      uo.delete(d);
    }
  }, f && (d.onStop = () => {
    g(), f();
  }), t ? o ? te(!0) : q = d.run() : i ? i(te.bind(null, !0), !0) : d.run(), D.pause = d.pause.bind(d), D.resume = d.resume.bind(d), D.stop = D, D;
}
function it(e, t = 1 / 0, n) {
  if (t <= 0 || !se(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Te(e))
    it(e.value, t, n);
  else if (U(e))
    if (/* @__PURE__ */ $t(e) && !/* @__PURE__ */ Ze(e) && !/* @__PURE__ */ Ue(e)) {
      const o = /* @__PURE__ */ Q(e);
      Ae(o, "iterate", rn);
      for (let s = 0; s < o.length; s++) {
        const r = o[s];
        it(/* @__PURE__ */ Te(r) ? r : Ke(r), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        it(e[o], t, n);
  else if (po(e) || Mt(e))
    e.forEach((o) => {
      it(o, t, n);
    });
  else if (zi(e)) {
    for (const s in e)
      it(e[s], t, n);
    const o = /* @__PURE__ */ Q(e);
    for (const s of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, s) && it(e[s], t, n);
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
    jo(s, t, n);
  }
}
function et(e, t, n, o) {
  if (K(e)) {
    const s = Hn(e, t, n, o);
    return s && Mi(s) && s.catch((r) => {
      jo(r, t, n, void 0, !0);
    }), s;
  }
  if (U(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(et(e[r], t, n, o));
    return s;
  }
}
function jo(e, t, n, o = !0, s = !1) {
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
      ht(), Hn(i, null, 10, [
        e,
        f,
        p
      ]), gt();
      return;
    }
  }
  cc(e, n, r, o, a);
}
function cc(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Re = [];
let Xe = -1;
const at = [];
let Et = null, Zt = 0;
const ea = /* @__PURE__ */ Promise.resolve();
let ho = null;
function en(e) {
  const t = ho || ea;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function fc(e) {
  let t = Xe + 1, n = Re.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = Re[o], r = Nn(s);
    r < e || r === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function nr(e) {
  if (!(e.flags & 1)) {
    const t = Nn(e), n = Re[Re.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Nn(n) ? Re.push(e) : Re.splice(fc(t), 0, e), e.flags |= 1, ta();
  }
}
function ta() {
  ho || (ho = ea.then(sa));
}
function pc(e) {
  if (!U(e))
    Et && e.id === -1 ? Et.splice(Zt + 1, 0, e) : e.flags & 1 || (at.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      at.push(e[t]);
  ta();
}
function na(e, t, n, o = Xe + 1) {
  for (; o < Re.length; o++) {
    const s = Re[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Re.splice(o, 1), o = e ? o - 1 : Xe, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function oa(e, t, n = 0) {
  if (at.length) {
    let o = at, s = 0;
    if (t) {
      o = [];
      for (let i = 0; i < at.length; i++) {
        const a = at[i];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? at[s++] = a : o.push(a);
      }
    }
    const r = [...new Set(o)].sort((i, a) => Nn(i) - Nn(a));
    if (at.length = s, Et) {
      for (let i = 0; i < r.length; i++)
        Et.push(r[i]);
      return;
    }
    for (Et = r, Zt = 0; Zt < Et.length; Zt++) {
      const i = Et[Zt];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Et = null, Zt = 0;
  }
}
let Jo = !1;
function dc(e, t) {
  if (Jo) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(at);
  e(), Jo = !0;
  try {
    na(void 0, t), oa(void 0, n, t);
  } finally {
    Jo = !1;
  }
}
const Nn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function sa(e) {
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
    Xe = -1, Re.length = 0, oa(), ho = null, (Re.length || at.length) && sa();
  }
}
let Be = null, ra = null;
function go(e) {
  const t = Be;
  return Be = e, ra = e && e.type.__scopeId || null, t;
}
function uc(e, t = Be, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && yo(-1);
    const r = go(t), i = Yt.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let l = Yt.length; l > i; l--) za();
      go(r), o._d && yo(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function ia(e, t) {
  if (Be === null)
    return e;
  const n = Ho(Be), o = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    const r = t[s];
    let i = r[0];
    const a = r[1], l = r[2], f = r[3] === void 0 ? ce : r[3];
    i && (K(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && it(a), o.push({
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
    f && (ht(), et(f, n, 8, [
      e.el,
      l,
      s,
      t
    ]), gt());
  }
}
function hc(e, t) {
  if (ze) {
    let n = ze.provides;
    const o = ze.parent && ze.parent.provides;
    o === n && (n = ze.provides = Object.create(o)), n[e] = t;
  }
}
function oo(e, t, n = !1) {
  const o = uf();
  if (o || on) {
    let s = on ? on._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && K(t) ? t.call(o && o.proxy) : t;
  }
}
const gc = /* @__PURE__ */ Symbol.for("v-scx"), xc = () => oo(gc);
function qe(e, t, n) {
  return aa(e, t, n);
}
function aa(e, t, n = ce) {
  const { immediate: o, deep: s, flush: r, once: i } = n, a = ke({}, n), l = t && o || !t && r !== "post";
  let f;
  if (Pn) {
    if (r === "sync") {
      const m = xc();
      f = m.__watcherHandles || (m.__watcherHandles = []);
    } else if (!l) {
      const m = () => {
      };
      return m.stop = pt, m.resume = pt, m.pause = pt, m;
    }
  }
  let p = ze, d;
  if (p && Pi() !== p.scope)
    if (p.scope.active) {
      const m = p.scope.run(() => new ji());
      m.run(
        () => jl(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              p = null, d && (d.i = null);
            })
          )
        )
      ), a.onStop = () => m.stop();
    } else
      p = null;
  a.call = (m, w, E) => et(m, p, w, E);
  let h = !1;
  r === "post" ? a.scheduler = (m) => {
    m.i = p, Oe(m, p && p.suspense);
  } : r !== "sync" && (h = !0, a.scheduler = (m, w) => {
    w ? m() : nr(m);
  }), a.augmentJob = (m) => {
    d = m, t && (m.flags |= 4), h && (m.flags |= 2, p && (m.id = p.uid, m.i = p));
  };
  const g = lc(e, t, a);
  return Pn && (f ? f.push(g) : l && g()), g;
}
function mc(e, t, n) {
  const o = this.proxy, s = ge(e) ? e.includes(".") ? la(o, e) : () => o[e] : e.bind(o, o);
  let r;
  K(t) ? r = t : (r = t.handler, n = t);
  const i = Vn(this), a = aa(s, r.bind(o), n);
  return i(), a;
}
function la(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const yc = /* @__PURE__ */ Symbol("_vte"), Po = (e) => e.__isTeleport, Xo = /* @__PURE__ */ Symbol("_leaveCb");
function bc(e) {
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
function ca(e) {
  if (!or(e))
    return Po(e.type) && e.children ? bc(e.children) : e;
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
function wn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    wn(
      Po(n.type) && ca(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && wn(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === V && U(e.children)) {
    const n = ya(e.children, !1);
    n && wn(n, t);
  }
}
function us(e) {
  if (e.component)
    return us(e.component.subTree);
  if (e.type === V) {
    const t = U(e.children) && ya(e.children, !1);
    return t ? us(t) : void 0;
  }
  if (e.type !== tt)
    return e;
}
// @__NO_SIDE_EFFECTS__
function he(e, t) {
  return K(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    ke({ name: e.name }, t, { setup: e })
  ) : e;
}
function fa(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Cr(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const xo = /* @__PURE__ */ new WeakMap();
function _n(e, t, n, o, s = !1) {
  if (U(e)) {
    e.forEach(
      (w, E) => _n(
        w,
        t && (U(t) ? t[E] : t),
        n,
        o,
        s
      )
    );
    return;
  }
  if (kn(o) && !s) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && _n(e, t, n, o.component.subTree);
    return;
  }
  const r = o.shapeFlag & 4 ? Ho(o.component) : o.el, i = s ? null : r, { i: a, r: l } = e, f = t && t.r, p = a.refs === ce ? a.refs = {} : a.refs, d = a.setupState, h = /* @__PURE__ */ Q(d), g = d === ce ? Ai : (w) => Cr(p, w) ? !1 : ee(h, w), m = (w, E) => !(E && Cr(p, E));
  if (f != null && f !== l) {
    if (Ar(t), ge(f))
      p[f] = null, g(f) && (d[f] = null);
    else if (/* @__PURE__ */ Te(f)) {
      const w = t;
      m(f, w.k) && (f.value = null), w.k && (p[w.k] = null);
    }
  }
  if (K(l))
    Hn(l, a, 12, [i, p]);
  else {
    const w = ge(l), E = /* @__PURE__ */ Te(l);
    if (w || E) {
      const P = () => {
        if (e.f) {
          const D = w ? g(l) ? d[l] : p[l] : m() || !e.k ? l.value : p[e.k];
          if (s)
            U(D) && Ys(D, r);
          else if (U(D))
            D.includes(r) || D.push(r);
          else if (w)
            p[l] = [r], g(l) && (d[l] = p[l]);
          else {
            const B = [r];
            m(l, e.k) && (l.value = B), e.k && (p[e.k] = B);
          }
        } else w ? (p[l] = i, g(l) && (d[l] = i)) : E && (m(l, e.k) && (l.value = i), e.k && (p[e.k] = i));
      };
      if (i) {
        const D = () => {
          P(), xo.delete(e);
        };
        D.id = -1, xo.set(e, D), Oe(D, n);
      } else
        Ar(e), P();
    }
  }
}
function Ar(e) {
  const t = xo.get(e);
  t && (t.flags |= 8, xo.delete(e));
}
Io().requestIdleCallback;
Io().cancelIdleCallback;
const kn = (e) => !!e.type.__asyncLoader, or = (e) => e.type.__isKeepAlive;
function vc(e, t) {
  da(e, "a", t);
}
function pa(e, t) {
  da(e, "da", t);
}
function da(e, t, n = ze) {
  const o = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (In(t, o, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      or(s.parent.vnode) && wc(o, t, n, s), s = s.parent;
  }
}
function wc(e, t, n, o) {
  const s = In(
    t,
    e,
    o,
    !0
    /* prepend */
  ), r = In(
    "um",
    () => Ys(o[t], s),
    n
  );
  r.flags = 16;
}
function In(e, t, n = ze, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...i) => {
      ht();
      const a = Vn(n), l = et(t, n, e, i);
      return a(), gt(), l;
    });
    return o ? s.unshift(r) : s.push(r), r;
  }
}
const St = (e) => (t, n = ze) => {
  (!Pn || e === "sp") && In(e, (...o) => t(...o), n);
}, _c = St("bm"), Do = St("m"), kc = St(
  "bu"
), $c = St("u"), Bn = St(
  "bum"
), Sc = St("um"), Ec = St(
  "sp"
), Cc = St("rtg"), Ac = St("rtc");
function Mc(e, t = ze) {
  In("ec", e, t);
}
const Tc = "components", ua = /* @__PURE__ */ Symbol.for("v-ndc");
function zc(e) {
  return ge(e) ? Nc(Tc, e, !1) || e : e || ua;
}
function Nc(e, t, n = !0, o = !1) {
  const s = Be || ze;
  if (s) {
    const r = s.type;
    {
      const a = yf(
        r,
        !1
      );
      if (a && (a === t || a === Pe(t) || a === No(Pe(t))))
        return r;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Mr(s[e] || r[e], t) || // global registration
      Mr(s.appContext[e], t)
    );
    return !i && o ? r : i;
  }
}
function Mr(e, t) {
  return e && (e[t] || e[Pe(t)] || e[No(Pe(t))]);
}
function Me(e, t, n, o) {
  let s;
  const r = n, i = U(e);
  if (i || ge(e)) {
    const a = i && /* @__PURE__ */ $t(e);
    let l = !1, f = !1;
    a && (l = !/* @__PURE__ */ Ue(e), f = /* @__PURE__ */ Ze(e), e = Ro(e)), s = new Array(e.length);
    for (let p = 0, d = e.length; p < d; p++)
      s[p] = t(
        l ? f ? Nt(Ke(e[p])) : Ke(e[p]) : e[p],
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
const hs = (e) => e ? Ra(e) ? Ho(e) : hs(e.parent) : null, $n = (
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
    $parent: (e) => hs(e.parent),
    $root: (e) => hs(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => ga(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      nr(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = en.bind(e.proxy)),
    $watch: (e) => mc.bind(e)
  })
), Qo = (e, t) => e !== ce && !e.__isScriptSetup && ee(e, t), Ic = {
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
        if (Qo(o, t))
          return i[t] = 1, o[t];
        if (s !== ce && ee(s, t))
          return i[t] = 2, s[t];
        if (ee(r, t))
          return i[t] = 3, r[t];
        if (n !== ce && ee(n, t))
          return i[t] = 4, n[t];
        gs && (i[t] = 0);
      }
    }
    const f = $n[t];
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
    return Qo(s, t) ? (s[t] = n, !0) : o !== ce && ee(o, t) ? (o[t] = n, !0) : ee(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (r[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: r, type: i }
  }, a) {
    let l;
    return !!(n[a] || e !== ce && a[0] !== "$" && ee(e, a) || Qo(t, a) || ee(r, a) || ee(o, a) || ee($n, a) || ee(s.config.globalProperties, a) || (l = i.__cssModules) && l[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ee(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Tr(e) {
  return U(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let gs = !0;
function Oc(e) {
  const t = ga(e), n = e.proxy, o = e.ctx;
  gs = !1, t.beforeCreate && zr(t.beforeCreate, e, "bc");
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
    beforeUpdate: g,
    updated: m,
    activated: w,
    deactivated: E,
    beforeDestroy: P,
    beforeUnmount: D,
    destroyed: B,
    unmounted: q,
    render: te,
    renderTracked: H,
    renderTriggered: W,
    errorCaptured: ne,
    serverPrefetch: me,
    // public API
    expose: de,
    inheritAttrs: G,
    // assets
    components: xe,
    directives: jt,
    filters: dn
  } = t;
  if (f && Rc(f, o, null), i)
    for (const fe in i) {
      const re = i[fe];
      K(re) && (o[fe] = re.bind(n));
    }
  if (s) {
    const fe = s.call(n, n);
    se(fe) && (e.data = /* @__PURE__ */ Ln(fe));
  }
  if (gs = !0, r)
    for (const fe in r) {
      const re = r[fe], xt = K(re) ? re.bind(n, n) : K(re.get) ? re.get.bind(n, n) : pt, nt = !K(re) && K(re.set) ? re.set.bind(n) : pt, Fe = j({
        get: xt,
        set: nt
      });
      Object.defineProperty(o, fe, {
        enumerable: !0,
        configurable: !0,
        get: () => Fe.value,
        set: (Le) => Fe.value = Le
      });
    }
  if (a)
    for (const fe in a)
      ha(a[fe], o, n, fe);
  if (l) {
    const fe = K(l) ? l.call(n) : l;
    Reflect.ownKeys(fe).forEach((re) => {
      hc(re, fe[re]);
    });
  }
  p && zr(p, e, "c");
  function $e(fe, re) {
    U(re) ? re.forEach((xt) => fe(xt.bind(n))) : re && fe(re.bind(n));
  }
  if ($e(_c, d), $e(Do, h), $e(kc, g), $e($c, m), $e(vc, w), $e(pa, E), $e(Mc, ne), $e(Ac, H), $e(Cc, W), $e(Bn, D), $e(Sc, q), $e(Ec, me), U(de))
    if (de.length) {
      const fe = e.exposed || (e.exposed = {});
      de.forEach((re) => {
        Object.defineProperty(fe, re, {
          get: () => n[re],
          set: (xt) => n[re] = xt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  te && e.render === pt && (e.render = te), G != null && (e.inheritAttrs = G), xe && (e.components = xe), jt && (e.directives = jt), me && fa(e);
}
function Rc(e, t, n = pt) {
  U(e) && (e = xs(e));
  for (const o in e) {
    const s = e[o];
    let r;
    se(s) ? "default" in s ? r = oo(
      s.from || o,
      s.default,
      !0
    ) : r = oo(s.from || o) : r = oo(s), /* @__PURE__ */ Te(r) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => r.value,
      set: (i) => r.value = i
    }) : t[o] = r;
  }
}
function zr(e, t, n) {
  et(
    U(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function ha(e, t, n, o) {
  let s = o.includes(".") ? la(n, o) : () => n[o];
  if (ge(e)) {
    const r = t[e];
    K(r) && qe(s, r);
  } else if (K(e))
    qe(s, e.bind(n));
  else if (se(e))
    if (U(e))
      e.forEach((r) => ha(r, t, n, o));
    else {
      const r = K(e.handler) ? e.handler.bind(n) : t[e.handler];
      K(r) && qe(s, r, e);
    }
}
function ga(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: r,
    config: { optionMergeStrategies: i }
  } = e.appContext, a = r.get(t);
  let l;
  return a ? l = a : !s.length && !n && !o ? l = t : (l = {}, s.length && s.forEach(
    (f) => mo(l, f, i, !0)
  ), mo(l, t, i)), se(t) && r.set(t, l), l;
}
function mo(e, t, n, o = !1) {
  const { mixins: s, extends: r } = t;
  r && mo(e, r, n, !0), s && s.forEach(
    (i) => mo(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const a = jc[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const jc = {
  data: Nr,
  props: Ir,
  emits: Ir,
  // objects
  methods: xn,
  computed: xn,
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
  components: xn,
  directives: xn,
  // watch
  watch: Dc,
  // provide / inject
  provide: Nr,
  inject: Pc
};
function Nr(e, t) {
  return t ? e ? function() {
    return ke(
      K(e) ? e.call(this, this) : e,
      K(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Pc(e, t) {
  return xn(xs(e), xs(t));
}
function xs(e) {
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
function xn(e, t) {
  return e ? ke(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Ir(e, t) {
  return e ? U(e) && U(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : ke(
    /* @__PURE__ */ Object.create(null),
    Tr(e),
    Tr(t ?? {})
  ) : t;
}
function Dc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = ke(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Ie(e[o], t[o]);
  return n;
}
function xa() {
  return {
    app: null,
    config: {
      isNativeTag: Ai,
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
let Fc = 0;
function Lc(e, t) {
  return function(o, s = null) {
    K(o) || (o = ke({}, o)), s != null && !se(s) && (s = null);
    const r = xa(), i = /* @__PURE__ */ new WeakSet(), a = [];
    let l = !1;
    const f = r.app = {
      _uid: Fc++,
      _component: o,
      _props: s,
      _container: null,
      _context: r,
      _instance: null,
      version: wf,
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
          const g = f._ceVNode || ye(o, s);
          return g.appContext = r, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(g, p, h), l = !0, f._container = p, p.__vue_app__ = f, Ho(g.component);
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
        const d = on;
        on = f;
        try {
          return p();
        } finally {
          on = d;
        }
      }
    };
    return f;
  };
}
let on = null;
const Hc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Pe(t)}Modifiers`] || e[`${Wt(t)}Modifiers`];
function Bc(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ce;
  let s = n;
  const r = t.startsWith("update:"), i = r && Hc(o, t.slice(7));
  i && (i.trim && (s = n.map((p) => ge(p) ? p.trim() : p)), i.number && (s = s.map(Gs)));
  let a, l = o[a = qo(t)] || // also try camelCase event handler (#2249)
  o[a = qo(Pe(t))];
  !l && r && (l = o[a = qo(Wt(t))]), l && et(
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
const Vc = /* @__PURE__ */ new WeakMap();
function ma(e, t, n = !1) {
  const o = n ? Vc : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let i = {}, a = !1;
  if (!K(e)) {
    const l = (f) => {
      const p = ma(f, t, !0);
      p && (a = !0, ke(i, p));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !r && !a ? (se(e) && o.set(e, null), null) : (U(r) ? r.forEach((l) => i[l] = null) : ke(i, r), se(e) && o.set(e, i), i);
}
function Fo(e, t) {
  return !e || !Mo(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ee(e, t[0].toLowerCase() + t.slice(1)) || ee(e, Wt(t)) || ee(e, t));
}
function Or(e) {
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
    setupState: g,
    ctx: m,
    inheritAttrs: w
  } = e, E = go(e);
  let P, D;
  try {
    if (n.shapeFlag & 4) {
      const q = s || o, te = q;
      P = lt(
        f.call(
          te,
          q,
          p,
          d,
          g,
          h,
          m
        )
      ), D = a;
    } else {
      const q = t;
      P = lt(
        q.length > 1 ? q(
          d,
          { attrs: a, slots: i, emit: l }
        ) : q(
          d,
          null
        )
      ), D = t.props ? a : Uc(a);
    }
  } catch (q) {
    Yt.length = 0, jo(q, e, 1), P = ye(tt);
  }
  let B = P;
  if (D && w !== !1) {
    const q = Object.keys(D), { shapeFlag: te } = B;
    q.length && te & 7 && (r && q.some(To) && (D = qc(
      D,
      r
    )), B = an(B, D, !1, !0));
  }
  if (n.dirs && (B = an(B, null, !1, !0), B.dirs = B.dirs ? B.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const q = Po(B.type) && ca(B) || B;
    wn(q, n.transition);
  }
  return P = B, go(E), P;
}
function ya(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (Rn(s)) {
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
const Uc = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Mo(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, qc = (e, t) => {
  const n = {};
  for (const o in e)
    (!To(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function Yc(e, t, n) {
  const { props: o, children: s, component: r } = e, { props: i, children: a, patchFlag: l } = t, f = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return o ? Rr(o, i, f) : !!i;
    if (l & 8) {
      const p = t.dynamicProps;
      for (let d = 0; d < p.length; d++) {
        const h = p[d];
        if (ba(i, o, h) && !Fo(f, h))
          return !0;
      }
    }
  } else
    return (s || a) && (!a || !a.$stable) ? !0 : o === i ? !1 : o ? i ? Rr(o, i, f) : !0 : !!i;
  return !1;
}
function Rr(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const r = o[s];
    if (!ee(e, r) || ba(t, e, r) && !Fo(n, r))
      return !0;
  }
  return !1;
}
function ba(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && se(o) && se(s) ? !Oo(o, s) : o !== s;
}
function Kc({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const va = {}, wa = () => Object.create(va), _a = (e) => Object.getPrototypeOf(e) === va;
function Gc(e, t, n, o = !1) {
  const s = {}, r = wa();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), ka(e, t, s, r);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ ec(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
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
        if (Fo(e.emitsOptions, h))
          continue;
        const g = t[h];
        if (l)
          if (ee(r, h))
            g !== r[h] && (r[h] = g, f = !0);
          else {
            const m = Pe(h);
            s[m] = ms(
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
    ka(e, t, s, r) && (f = !0);
    let p;
    for (const d in a)
      (!t || // for camelCase
      !ee(t, d) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((p = Wt(d)) === d || !ee(t, p))) && (l ? n && // for camelCase
      (n[d] !== void 0 || // for kebab-case
      n[p] !== void 0) && (s[d] = ms(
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
function ka(e, t, n, o) {
  const [s, r] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let l in t) {
      if (yn(l))
        continue;
      const f = t[l];
      let p;
      s && ee(s, p = Pe(l)) ? !r || !r.includes(p) ? n[p] = f : (a || (a = {}))[p] = f : Fo(e.emitsOptions, l) || (!(l in o) || f !== o[l]) && (o[l] = f, i = !0);
    }
  if (r) {
    const l = /* @__PURE__ */ Q(n), f = a || ce;
    for (let p = 0; p < r.length; p++) {
      const d = r[p];
      n[d] = ms(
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
function ms(e, t, n, o, s, r) {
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
const Jc = /* @__PURE__ */ new WeakMap();
function $a(e, t, n = !1) {
  const o = n ? Jc : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const r = e.props, i = {}, a = [];
  let l = !1;
  if (!K(e)) {
    const p = (d) => {
      l = !0;
      const [h, g] = $a(d, t, !0);
      ke(i, h), g && a.push(...g);
    };
    !n && t.mixins.length && t.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  if (!r && !l)
    return se(e) && o.set(e, Bt), Bt;
  if (U(r))
    for (let p = 0; p < r.length; p++) {
      const d = Pe(r[p]);
      jr(d) && (i[d] = ce);
    }
  else if (r)
    for (const p in r) {
      const d = Pe(p);
      if (jr(d)) {
        const h = r[p], g = i[d] = U(h) || K(h) ? { type: h } : ke({}, h), m = g.type;
        let w = !1, E = !0;
        if (U(m))
          for (let P = 0; P < m.length; ++P) {
            const D = m[P], B = K(D) && D.name;
            if (B === "Boolean") {
              w = !0;
              break;
            } else B === "String" && (E = !1);
          }
        else
          w = K(m) && m.name === "Boolean";
        g[
          0
          /* shouldCast */
        ] = w, g[
          1
          /* shouldCastTrue */
        ] = E, (w || ee(g, "default")) && a.push(d);
      }
    }
  const f = [i, a];
  return se(e) && o.set(e, f), f;
}
function jr(e) {
  return e[0] !== "$" && !yn(e);
}
const sr = (e) => e === "_" || e === "_ctx" || e === "$stable", rr = (e) => U(e) ? e.map(lt) : [lt(e)], Xc = (e, t, n) => {
  if (t._n)
    return t;
  const o = uc((...s) => rr(t(...s)), n);
  return o._c = !1, o;
}, Sa = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (sr(s)) continue;
    const r = e[s];
    if (K(r))
      t[s] = Xc(s, r, o);
    else if (r != null) {
      const i = rr(r);
      t[s] = () => i;
    }
  }
}, Ea = (e, t) => {
  const n = rr(t);
  e.slots.default = () => n;
}, Ca = (e, t, n) => {
  for (const o in t)
    (n || !sr(o)) && (e[o] = t[o]);
}, Qc = (e, t, n) => {
  const o = e.slots = wa();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Ca(o, t, n), n && Ni(o, "_", s, !0)) : Sa(t, o);
  } else t && Ea(e, t);
}, Zc = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let r = !0, i = ce;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? r = !1 : Ca(s, t, n) : (r = !t.$stable, Sa(t, s)), i = t;
  } else t && (Ea(e, t), i = { default: 1 });
  if (r)
    for (const a in s)
      !sr(a) && i[a] == null && delete s[a];
}, Oe = rf;
function ef(e) {
  return tf(e);
}
function tf(e, t) {
  const n = Io();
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
    setScopeId: g = pt,
    insertStaticContent: m
  } = e, w = (u, x, v, C = null, _ = null, S = null, N = void 0, T = null, M = !!x.dynamicChildren) => {
    if (u === x)
      return;
    u && !hn(u, x) && (C = z(u), Le(u, _, S, !0), u = null), x.patchFlag === -2 && (M = !1, x.dynamicChildren = null), x.dynamicChildren && u && u.dynamicChildren && u.dynamicChildren.hasOnce && (x.dynamicChildren === Bt && (x.dynamicChildren = []), x.dynamicChildren.hasOnce = !0);
    const { type: k, ref: F, shapeFlag: O } = x;
    switch (k) {
      case Lo:
        E(u, x, v, C);
        break;
      case tt:
        P(u, x, v, C);
        break;
      case En:
        u == null && D(x, v, C, N);
        break;
      case V:
        xe(
          u,
          x,
          v,
          C,
          _,
          S,
          N,
          T,
          M
        );
        break;
      default:
        O & 1 ? te(
          u,
          x,
          v,
          C,
          _,
          S,
          N,
          T,
          M
        ) : O & 6 ? jt(
          u,
          x,
          v,
          C,
          _,
          S,
          N,
          T,
          M
        ) : (O & 64 || O & 128) && k.process(
          u,
          x,
          v,
          C,
          _,
          S,
          N,
          T,
          M,
          Se
        );
    }
    F != null && _ ? _n(F, u && u.ref, S, x || u, !x) : F == null && u && u.ref != null && _n(u.ref, null, S, u, !0);
  }, E = (u, x, v, C) => {
    if (u == null)
      o(
        x.el = a(x.children),
        v,
        C
      );
    else {
      const _ = x.el = u.el;
      x.children !== u.children && f(_, x.children);
    }
  }, P = (u, x, v, C) => {
    u == null ? o(
      x.el = l(x.children || ""),
      v,
      C
    ) : x.el = u.el;
  }, D = (u, x, v, C) => {
    [u.el, u.anchor] = m(
      u.children,
      x,
      v,
      C,
      u.el,
      u.anchor
    );
  }, B = ({ el: u, anchor: x }, v, C) => {
    let _;
    for (; u && u !== x; )
      _ = h(u), o(u, v, C), u = _;
    o(x, v, C);
  }, q = ({ el: u, anchor: x }) => {
    let v;
    for (; u && u !== x; )
      v = h(u), s(u), u = v;
    s(x);
  }, te = (u, x, v, C, _, S, N, T, M) => {
    if (x.type === "svg" ? N = "svg" : x.type === "math" && (N = "mathml"), u == null)
      H(
        x,
        v,
        C,
        _,
        S,
        N,
        T,
        M
      );
    else {
      const k = u.el && u.el._isVueCE ? u.el : null;
      try {
        k && k._beginPatch(), me(
          u,
          x,
          _,
          S,
          N,
          T,
          M
        );
      } finally {
        k && k._endPatch();
      }
    }
  }, H = (u, x, v, C, _, S, N, T) => {
    let M, k;
    const { props: F, shapeFlag: O, transition: L, dirs: Y } = u;
    if (M = u.el = i(
      u.type,
      S,
      F && F.is,
      F
    ), O & 8 ? p(M, u.children) : O & 16 && ne(
      u.children,
      M,
      null,
      C,
      _,
      Zo(u, S),
      N,
      T
    ), Y && Pt(u, null, C, "created"), W(M, u, u.scopeId, N, C), F) {
      for (const ae in F)
        ae !== "value" && !yn(ae) && r(M, ae, null, F[ae], S, C);
      "value" in F && r(M, "value", null, F.value, S), (k = F.onVnodeBeforeMount) && rt(k, C, u);
    }
    Y && Pt(u, null, C, "beforeMount");
    const Z = nf(_, L);
    Z ? L.beforeEnter(M) : L && !L.persisted && (M[sf] = !0), o(M, x, v), ((k = F && F.onVnodeMounted) || Z || Y) && Oe(() => {
      try {
        k && rt(k, C, u), Z && L.enter(M), Y && Pt(u, null, C, "mounted");
      } finally {
      }
    }, _);
  }, W = (u, x, v, C, _) => {
    if (v && g(u, v), C)
      for (let S = 0; S < C.length; S++)
        g(u, C[S]);
    if (_) {
      let S = _.subTree;
      if (x === S || Ta(S.type) && (S.ssContent === x || S.ssFallback === x)) {
        const N = _.vnode;
        W(
          u,
          N,
          N.scopeId,
          N.slotScopeIds,
          _.parent
        );
      }
    }
  }, ne = (u, x, v, C, _, S, N, T, M = 0) => {
    for (let k = M; k < u.length; k++) {
      const F = u[k] = T ? ct(u[k]) : lt(u[k]);
      w(
        null,
        F,
        x,
        v,
        C,
        _,
        S,
        N,
        T
      );
    }
  }, me = (u, x, v, C, _, S, N) => {
    const T = x.el = u.el;
    let { patchFlag: M, dynamicChildren: k, dirs: F } = x;
    M |= u.patchFlag & 16;
    const O = u.props || ce, L = x.props || ce;
    let Y;
    if (v && Dt(v, !1), (Y = L.onVnodeBeforeUpdate) && rt(Y, v, x, u), F && Pt(x, u, v, "beforeUpdate"), v && Dt(v, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    k && (!u.dynamicChildren || u.dynamicChildren.length !== k.length) && (M = 0, N = !1, k = null), (O.innerHTML && L.innerHTML == null || O.textContent && L.textContent == null) && p(T, ""), k ? de(
      u.dynamicChildren,
      k,
      T,
      v,
      C,
      Zo(x, _),
      S
    ) : N || re(
      u,
      x,
      T,
      null,
      v,
      C,
      Zo(x, _),
      S,
      !1
    ), M > 0) {
      if (M & 16)
        G(T, O, L, v, _);
      else if (M & 2 && O.class !== L.class && r(T, "class", null, L.class, _), M & 4 && r(T, "style", O.style, L.style, _), M & 8) {
        const Z = x.dynamicProps;
        for (let ae = 0; ae < Z.length; ae++) {
          const ie = Z[ae], be = O[ie], Ee = L[ie];
          (Ee !== be || ie === "value") && r(T, ie, be, Ee, _, v);
        }
      }
      M & 1 && u.children !== x.children && p(T, x.children);
    } else !N && k == null && G(T, O, L, v, _);
    ((Y = L.onVnodeUpdated) || F) && Oe(() => {
      Y && rt(Y, v, x, u), F && Pt(x, u, v, "updated");
    }, C);
  }, de = (u, x, v, C, _, S, N) => {
    for (let T = 0; T < x.length; T++) {
      const M = u[T], k = x[T], F = M.el || Sn(M), O = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        F && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (M.type === V || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !hn(M, k) || // - In the case of a component, it could contain anything.
        M.shapeFlag & 198) ? d(F) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          v
        )
      );
      w(
        M,
        k,
        O,
        null,
        C,
        _,
        S,
        N,
        !0
      );
    }
  }, G = (u, x, v, C, _) => {
    if (x !== v) {
      if (x !== ce)
        for (const S in x)
          !yn(S) && !(S in v) && r(
            u,
            S,
            x[S],
            null,
            _,
            C
          );
      for (const S in v) {
        if (yn(S)) continue;
        const N = v[S], T = x[S];
        N !== T && S !== "value" && r(u, S, T, N, _, C);
      }
      "value" in v && r(u, "value", x.value, v.value, _);
    }
  }, xe = (u, x, v, C, _, S, N, T, M) => {
    const k = x.el = u ? u.el : a(""), F = x.anchor = u ? u.anchor : a("");
    let { patchFlag: O, dynamicChildren: L, slotScopeIds: Y } = x;
    Y && (T = T ? T.concat(Y) : Y), u == null ? (o(k, v, C), o(F, v, C), ne(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      x.children || [],
      v,
      F,
      _,
      S,
      N,
      T,
      M
    )) : O > 0 && O & 64 && L && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    u.dynamicChildren && u.dynamicChildren.length === L.length ? (de(
      u.dynamicChildren,
      L,
      v,
      _,
      S,
      N,
      T
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (x.key != null || _ && x === _.subTree) && Aa(
      u,
      x,
      !0
      /* shallow */
    )) : re(
      u,
      x,
      v,
      F,
      _,
      S,
      N,
      T,
      M
    );
  }, jt = (u, x, v, C, _, S, N, T, M) => {
    x.slotScopeIds = T, u == null ? x.shapeFlag & 512 ? _.ctx.activate(
      x,
      v,
      C,
      N,
      M
    ) : dn(
      x,
      v,
      C,
      _,
      S,
      N,
      M
    ) : Un(u, x, M);
  }, dn = (u, x, v, C, _, S, N) => {
    const T = u.component = df(
      u,
      C,
      _
    );
    if (or(u) && (T.ctx.renderer = Se), hf(T, !1, N), T.asyncDep) {
      if (_ && _.registerDep(
        T,
        $e,
        N,
        S
      ), !u.el) {
        const M = T.subTree = ye(tt);
        P(null, M, x, v), u.placeholder = M.el;
      }
    } else
      $e(
        T,
        u,
        x,
        v,
        _,
        S,
        N
      );
  }, Un = (u, x, v) => {
    const C = x.component = u.component;
    if (Yc(u, x, v))
      if (C.asyncDep && !C.asyncResolved) {
        x.el = u.el, x.placeholder = u.placeholder, fe(C, x, v);
        return;
      } else
        C.next = x, C.update();
    else
      x.el = u.el, x.placeholder = u.placeholder, C.vnode = x;
  }, $e = (u, x, v, C, _, S, N) => {
    const T = () => {
      if (u.isMounted) {
        let { next: O, bu: L, u: Y, parent: Z, vnode: ae } = u;
        {
          const ot = Ma(u);
          if (ot) {
            O && (O.el = ae.el, fe(u, O, N)), ot.asyncDep.then(() => {
              const mt = () => {
                u.job.flags & 8 || (_ && _.pendingBranch ? Oe(mt, _) : k());
              };
              mt.flags = 48, Oe(mt, _);
            });
            return;
          }
        }
        let ie = O, be;
        Dt(u, !1), O ? (O.el = ae.el, fe(u, O, N)) : O = ae, L && no(L), (be = O.props && O.props.onVnodeBeforeUpdate) && rt(be, Z, O, ae), Dt(u, !0);
        const Ee = Or(u), Je = u.subTree;
        u.subTree = Ee, w(
          Je,
          Ee,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          d(
            Je.el || Sn(Je)
          ),
          // anchor may have changed if it's in a fragment
          z(Je),
          u,
          _,
          S
        ), O.el = Ee.el, ie === null && Kc(u, Ee.el), Y && Oe(Y, _), (be = O.props && O.props.onVnodeUpdated) && Oe(
          () => rt(be, Z, O, ae),
          _
        );
      } else {
        let O;
        const { el: L, props: Y } = x, { bm: Z, m: ae, parent: ie, root: be, type: Ee } = u, Je = kn(x);
        Dt(u, !1), Z && no(Z), !Je && (O = Y && Y.onVnodeBeforeMount) && rt(O, ie, x), Dt(u, !0);
        {
          be.ce && be.ce._hasShadowRoot() && be.ce._injectChildStyle(
            Ee,
            u.parent ? u.parent.type : void 0
          );
          const ot = u.subTree = Or(u);
          w(
            null,
            ot,
            v,
            C,
            u,
            _,
            S
          ), x.el = ot.el;
        }
        if (ae && Oe(ae, _), !Je && (O = Y && Y.onVnodeMounted)) {
          const ot = x;
          Oe(
            () => rt(O, ie, ot),
            _
          );
        }
        (x.shapeFlag & 256 || ie && kn(ie.vnode) && ie.vnode.shapeFlag & 256) && u.a && Oe(u.a, _), u.isMounted = !0, x = v = C = null;
      }
    };
    u.scope.on();
    const M = u.effect = new Di(T);
    u.scope.off();
    const k = u.update = M.run.bind(M), F = u.job = M.runIfDirty.bind(M);
    F.i = u, F.id = u.uid, M.scheduler = () => nr(F), Dt(u, !0), k();
  }, fe = (u, x, v) => {
    x.component = u;
    const C = u.vnode.props;
    u.vnode = x, u.next = null, Wc(u, x.props, C, v), Zc(u, x.children, v), ht(), na(u), gt();
  }, re = (u, x, v, C, _, S, N, T, M = !1) => {
    const k = u && u.children, F = u ? u.shapeFlag : 0, O = x.children, { patchFlag: L, shapeFlag: Y } = x;
    if (L > 0) {
      if (L & 128) {
        nt(
          k,
          O,
          v,
          C,
          _,
          S,
          N,
          T,
          M
        );
        return;
      } else if (L & 256) {
        xt(
          k,
          O,
          v,
          C,
          _,
          S,
          N,
          T,
          M
        );
        return;
      }
    }
    Y & 8 ? (F & 16 && I(k, _, S), O !== k && p(v, O)) : F & 16 ? Y & 16 ? nt(
      k,
      O,
      v,
      C,
      _,
      S,
      N,
      T,
      M
    ) : I(k, _, S, !0) : (F & 8 && p(v, ""), Y & 16 && ne(
      O,
      v,
      C,
      _,
      S,
      N,
      T,
      M
    ));
  }, xt = (u, x, v, C, _, S, N, T, M) => {
    u = u || Bt, x = x || Bt;
    const k = u.length, F = x.length, O = Math.min(k, F);
    let L;
    for (L = 0; L < O; L++) {
      const Y = x[L] = M ? ct(x[L]) : lt(x[L]);
      w(
        u[L],
        Y,
        v,
        null,
        _,
        S,
        N,
        T,
        M
      );
    }
    k > F ? I(
      u,
      _,
      S,
      !0,
      !1,
      O
    ) : ne(
      x,
      v,
      C,
      _,
      S,
      N,
      T,
      M,
      O
    );
  }, nt = (u, x, v, C, _, S, N, T, M) => {
    let k = 0;
    const F = x.length;
    let O = u.length - 1, L = F - 1;
    for (; k <= O && k <= L; ) {
      const Y = u[k], Z = x[k] = M ? ct(x[k]) : lt(x[k]);
      if (hn(Y, Z))
        w(
          Y,
          Z,
          v,
          null,
          _,
          S,
          N,
          T,
          M
        );
      else
        break;
      k++;
    }
    for (; k <= O && k <= L; ) {
      const Y = u[O], Z = x[L] = M ? ct(x[L]) : lt(x[L]);
      if (hn(Y, Z))
        w(
          Y,
          Z,
          v,
          null,
          _,
          S,
          N,
          T,
          M
        );
      else
        break;
      O--, L--;
    }
    if (k > O) {
      if (k <= L) {
        const Y = L + 1, Z = Y < F ? x[Y].el : C;
        for (; k <= L; )
          w(
            null,
            x[k] = M ? ct(x[k]) : lt(x[k]),
            v,
            Z,
            _,
            S,
            N,
            T,
            M
          ), k++;
      }
    } else if (k > L)
      for (; k <= O; )
        Le(u[k], _, S, !0), k++;
    else {
      const Y = k, Z = k, ae = /* @__PURE__ */ new Map();
      for (k = Z; k <= L; k++) {
        const He = x[k] = M ? ct(x[k]) : lt(x[k]);
        He.key != null && ae.set(He.key, k);
      }
      let ie, be = 0;
      const Ee = L - Z + 1;
      let Je = !1, ot = 0;
      const mt = new Array(Ee);
      for (k = 0; k < Ee; k++) mt[k] = 0;
      for (k = Y; k <= O; k++) {
        const He = u[k];
        if (be >= Ee) {
          Le(He, _, S, !0);
          continue;
        }
        let st;
        if (He.key != null)
          st = ae.get(He.key);
        else
          for (ie = Z; ie <= L; ie++)
            if (mt[ie - Z] === 0 && hn(He, x[ie])) {
              st = ie;
              break;
            }
        st === void 0 ? Le(He, _, S, !0) : (mt[st - Z] = k + 1, st >= ot ? ot = st : Je = !0, w(
          He,
          x[st],
          v,
          null,
          _,
          S,
          N,
          T,
          M
        ), be++);
      }
      const xr = Je ? of(mt) : Bt;
      for (ie = xr.length - 1, k = Ee - 1; k >= 0; k--) {
        const He = Z + k, st = x[He], mr = x[He + 1], yr = He + 1 < F ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          mr.el || Sn(mr)
        ) : C;
        mt[k] === 0 ? w(
          null,
          st,
          v,
          yr,
          _,
          S,
          N,
          T,
          M
        ) : Je && (ie < 0 || k !== xr[ie] ? Fe(st, v, yr, 2) : ie--);
      }
    }
  }, Fe = (u, x, v, C, _ = null) => {
    const { el: S, type: N, transition: T, children: M, shapeFlag: k } = u;
    if (k & 6) {
      Fe(u.component.subTree, x, v, C);
      return;
    }
    if (k & 128) {
      u.suspense.move(x, v, C);
      return;
    }
    if (k & 64) {
      N.move(u, x, v, Se);
      return;
    }
    if (N === V) {
      o(S, x, v);
      for (let O = 0; O < M.length; O++)
        Fe(M[O], x, v, C);
      o(u.anchor, x, v);
      return;
    }
    if (N === En) {
      B(u, x, v);
      return;
    }
    if (C !== 2 && k & 1 && T)
      if (C === 0)
        T.persisted && !S[Xo] ? o(S, x, v) : (T.beforeEnter(S), o(S, x, v), Oe(() => T.enter(S), _));
      else {
        const { leave: O, delayLeave: L, afterLeave: Y } = T, Z = () => {
          u.ctx.isUnmounted ? s(S) : o(S, x, v);
        }, ae = () => {
          const ie = S._isLeaving || !!S[Xo];
          S._isLeaving && S[Xo](
            !0
            /* cancelled */
          ), T.persisted && !ie ? Z() : O(S, () => {
            Z(), Y && Y();
          });
        };
        L ? L(S, Z, ae) : ae();
      }
    else
      o(S, x, v);
  }, Le = (u, x, v, C = !1, _ = !1) => {
    const {
      type: S,
      props: N,
      ref: T,
      children: M,
      dynamicChildren: k,
      shapeFlag: F,
      patchFlag: O,
      dirs: L,
      cacheIndex: Y,
      memo: Z
    } = u;
    if ((O === -2 || k && k.hasOnce) && (_ = !1), T != null && (ht(), _n(T, null, v, u, !0), gt()), Y != null && (!u.ctx || u.ctx === x) && (x.renderCache[Y] = void 0), F & 256 && x.ctx.deactivate(u))
      return;
    const ae = F & 1 && L, ie = !kn(u);
    let be;
    if (ie && (be = N && N.onVnodeBeforeUnmount) && rt(be, x, u), F & 6)
      R(u.component, v, C);
    else {
      if (F & 128) {
        u.suspense.unmount(v, C);
        return;
      }
      ae && Pt(u, null, x, "beforeUnmount"), F & 64 ? u.type.remove(
        u,
        x,
        v,
        Se,
        C
      ) : k && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !k.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (S !== V || O > 0 && O & 64) ? I(
        k,
        x,
        v,
        !1,
        !0
      ) : (S === V && O & 384 || !_ && F & 16) && I(M, x, v), C && qn(u);
    }
    const Ee = Z != null && Y == null;
    (ie && (be = N && N.onVnodeUnmounted) || ae || Ee) && Oe(() => {
      be && rt(be, x, u), ae && Pt(u, null, x, "unmounted"), Ee && (u.el = null);
    }, v);
  }, qn = (u) => {
    const { type: x, el: v, anchor: C, transition: _ } = u, S = x === V;
    if (S && !_) {
      Yn(v, C);
      return;
    }
    if (x === En) {
      q(u), _ && !_.persisted && _.afterLeave && _.afterLeave();
      return;
    }
    const N = S ? us(u) : u, T = () => {
      S ? d(v) && Yn(v, C) : s(v), _ && !_.persisted && _.afterLeave && _.afterLeave();
    };
    if (N && N.shapeFlag & 1 && _ && !_.persisted) {
      const { leave: M, delayLeave: k } = _, F = N.el, O = () => M(F, T);
      k ? k(F, T, O) : O();
    } else
      T();
  }, Yn = (u, x) => {
    let v;
    for (; u !== x; )
      v = h(u), s(u), u = v;
    s(x);
  }, R = (u, x, v) => {
    const { bum: C, scope: _, job: S, subTree: N, um: T, m: M, a: k } = u;
    Pr(M), Pr(k), C && no(C), _.stop(), S ? (S.flags |= 8, Le(N, u, x, v)) : N && (N.transition = u.vnode.transition, Le(N, u, x, v)), T && Oe(T, x);
    const F = () => {
      u.isUnmounted = !0;
    };
    F.flags = 16, Oe(F, x);
  }, I = (u, x, v, C = !1, _ = !1, S = 0) => {
    for (let N = S; N < u.length; N++)
      Le(u[N], x, v, C, _);
  }, z = (u) => {
    if (u.shapeFlag & 6)
      return z(u.component.subTree);
    if (u.shapeFlag & 128)
      return u.suspense.next();
    const x = h(u.anchor || u.el), v = x && x[yc];
    return v ? h(v) : x;
  }, X = (u, x, v) => {
    const C = u && x._vnode ? void 0 : u && u.component ? u.component.uid : pf();
    dc(() => {
      u == null ? x._vnode && Le(x._vnode, null, null, !0) : w(
        x._vnode || null,
        u,
        x,
        null,
        null,
        null,
        v
      ), x._vnode = u;
    }, C);
  }, Se = {
    p: w,
    um: Le,
    m: Fe,
    r: qn,
    mt: dn,
    mc: ne,
    pc: re,
    pbc: de,
    n: z,
    o: e
  };
  return {
    render: X,
    hydrate: void 0,
    createApp: Lc(X)
  };
}
function Zo({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Dt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function nf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Aa(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (U(o) && U(s))
    for (let r = 0; r < o.length; r++) {
      const i = o[r];
      let a = s[r];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[r] = ct(s[r]), a.el = i.el), !n && a.patchFlag !== -2 && Aa(i, a)), a.type === Lo && (a.patchFlag === -1 && (a = s[r] = ct(a)), a.el = i.el), a.type === En && (a = s[r] = ct(a), a.el = i.el, a.anchor = i.anchor), a.type === tt && !a.el && (a.el = i.el);
    }
}
function of(e) {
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
function Ma(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Ma(t);
}
function Pr(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Sn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Sn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Sn(n.activeBranch) : null;
}
const Ta = (e) => e.__isSuspense, sf = /* @__PURE__ */ Symbol("_deferredEnter");
function rf(e, t) {
  t && t.pendingBranch ? U(e) ? t.effects.push(...e) : t.effects.push(e) : pc(e);
}
const V = /* @__PURE__ */ Symbol.for("v-fgt"), Lo = /* @__PURE__ */ Symbol.for("v-txt"), tt = /* @__PURE__ */ Symbol.for("v-cmt"), En = /* @__PURE__ */ Symbol.for("v-stc"), Yt = [];
let Ve = null;
function y(e = !1) {
  Yt.push(Ve = e ? null : []);
}
function za() {
  Yt.pop(), Ve = Yt[Yt.length - 1] || null;
}
let On = 1;
function yo(e, t = !1) {
  On += e, e < 0 && Ve && t && (Ve.hasOnce = !0);
}
function Na(e) {
  return e.dynamicChildren = On > 0 ? Ve || Bt : null, za(), On > 0 && Ve && Ve.push(e), e;
}
function b(e, t, n, o, s, r) {
  return Na(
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
  return Na(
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
function Rn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function hn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Ia = ({ key: e }) => e ?? null, so = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ge(e) || /* @__PURE__ */ Te(e) || K(e) ? { i: Be, r: e, k: t, f: !!n } : e : null);
function c(e, t = null, n = null, o = 0, s = null, r = e === V ? 0 : 1, i = !1, a = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Ia(t),
    ref: t && so(t),
    scopeId: ra,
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
    ctx: Be
  };
  return a ? (bo(l, n), r & 128 && e.normalize(l)) : n && (l.shapeFlag |= ge(n) ? 8 : 16), On > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Ve && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && Ve.push(l), l;
}
const ye = af;
function af(e, t = null, n = null, o = 0, s = null, r = !1) {
  if ((!e || e === ua) && (e = tt), Rn(e)) {
    const a = an(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && bo(a, n), On > 0 && !r && Ve) {
      const l = a.shapeFlag & 6 ? Ve.indexOf(e) : -1;
      l > -1 ? Ve[l] = a : Ve.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (bf(e) && (e = e.__vccOpts), t) {
    t = lf(t);
    let { class: a, style: l } = t;
    a && !ge(a) && (t.class = _e(a)), se(l) && (/* @__PURE__ */ tr(l) && !U(l) && (l = ke({}, l)), t.style = Ne(l));
  }
  const i = ge(e) ? 1 : Ta(e) ? 128 : Po(e) ? 64 : se(e) ? 4 : K(e) ? 2 : 0;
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
function lf(e) {
  return e ? /* @__PURE__ */ tr(e) ? ke({}, e) : _a(e) ? ke({}, e[Pa] || e) : e : null;
}
function an(e, t, n = !1, o = !1) {
  const { props: s, ref: r, patchFlag: i, children: a, transition: l } = e, f = t ? cf(s || {}, t) : s, p = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && Ia(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? U(r) ? r.concat(so(t)) : [r, so(t)] : so(t)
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
    ssContent: e.ssContent && an(e.ssContent),
    ssFallback: e.ssFallback && an(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && o && wn(
    p,
    l.clone(p)
  ), p;
}
function Tt(e = " ", t = 0) {
  return ye(Lo, null, e, t);
}
function De(e, t) {
  const n = ye(En, null, e);
  return n.staticCount = t, n;
}
function J(e = "", t = !1) {
  return t ? (y(), It(tt, null, e)) : ye(tt, null, e);
}
function lt(e) {
  return e == null || typeof e == "boolean" ? ye(tt) : U(e) ? ye(
    V,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Rn(e) ? ct(e) : ye(Lo, null, String(e));
}
function ct(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : an(e);
}
function bo(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (U(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), bo(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !_a(t) ? t._ctx = Be : s === 3 && Be && (Be.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (K(t)) {
    if (o & 65) {
      bo(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Be }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [Tt(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function cf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = _e([t.class, o.class]));
      else if (s === "style")
        t.style = Ne([t.style, o.style]);
      else if (Mo(s)) {
        const r = t[s], i = o[s];
        i && r !== i && !(U(r) && r.includes(i)) ? t[s] = r ? [].concat(r, i) : i : i == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !To(s) && (t[s] = i);
      } else s !== "" && (t[s] = o[s]);
  }
  return t;
}
function rt(e, t, n, o = null) {
  et(e, t, 7, [
    n,
    o
  ]);
}
const ff = /* @__PURE__ */ xa();
let Oa = 0;
function pf() {
  return Oa;
}
function df(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || ff, r = {
    uid: Oa++,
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
    scope: new ji(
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
    propsOptions: $a(o, s),
    emitsOptions: ma(o, s),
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = Bc.bind(null, r), e.ce && e.ce(r), r;
}
let ze = null;
const uf = () => ze || Be;
let vo, jn;
{
  const e = Io(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (r) => {
      s.length > 1 ? s.forEach((i) => i(r)) : s[0](r);
    };
  };
  vo = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => ze = n
  ), jn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Pn = n
  );
}
const Vn = (e) => {
  const t = ze;
  return vo(e), e.scope.on(), () => {
    e.scope.off(), vo(t);
  };
}, Dr = () => {
  ze && ze.scope.off(), vo(null);
};
function Ra(e) {
  return e.vnode.shapeFlag & 4;
}
let Pn = !1;
function hf(e, t = !1, n = !1) {
  t && jn(t);
  const { props: o, children: s } = e.vnode, r = Ra(e);
  Gc(e, o, r, t), Qc(e, s, n || t);
  const i = r ? gf(e, t) : void 0;
  return t && jn(!1), i;
}
function gf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ic);
  const { setup: o } = n;
  if (o) {
    ht();
    const s = e.setupContext = o.length > 1 ? mf(e) : null, r = Vn(e), i = Hn(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = Mi(i);
    if (gt(), r(), (a || e.sp) && !kn(e) && fa(e), a) {
      if (i.then(Dr, Dr), t)
        return i.then((l) => {
          jn(!0);
          try {
            Fr(e, l, t);
          } finally {
            jn(!1);
          }
        }).catch((l) => {
          jo(l, e, 0, void 0, !0), e.ssrRender = (f, p) => p("<!---->");
        });
      e.asyncDep = i;
    } else
      Fr(e, i);
  } else
    ja(e);
}
function Fr(e, t, n) {
  K(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : se(t) && (e.setupState = Zi(t)), ja(e);
}
function ja(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || pt);
  {
    const s = Vn(e);
    ht();
    try {
      Oc(e);
    } finally {
      gt(), s();
    }
  }
}
const Pa = /* @__PURE__ */ Symbol(), xf = {
  get(e, t) {
    return Ae(e, "get", ""), t === Pa ? e : e[t];
  }
};
function mf(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, xf),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Ho(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Zi(tc(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in $n)
        return $n[n](e);
    },
    has(t, n) {
      return n in t || n in $n;
    }
  })) : e.proxy;
}
function yf(e, t = !0) {
  return K(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function bf(e) {
  return K(e) && "__vccOpts" in e;
}
const j = (e, t) => /* @__PURE__ */ ic(e, t, Pn);
function vf(e, t, n) {
  try {
    yo(-1);
    const o = arguments.length;
    return o === 2 ? se(t) && !U(t) ? Rn(t) ? ye(e, null, [t]) : ye(e, t) : ye(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && Rn(n) && (n = [n]), ye(e, t, n));
  } finally {
    yo(1);
  }
}
const wf = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ys;
const Lr = typeof window < "u" && window.trustedTypes;
if (Lr)
  try {
    ys = /* @__PURE__ */ Lr.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Da = ys ? (e) => ys.createHTML(e) : (e) => e, _f = "http://www.w3.org/2000/svg", kf = "http://www.w3.org/1998/Math/MathML", bt = typeof document < "u" ? document : null, Hr = bt && /* @__PURE__ */ bt.createElement("template"), $f = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? bt.createElementNS(_f, e) : t === "mathml" ? bt.createElementNS(kf, e) : n ? bt.createElement(e, { is: n }) : bt.createElement(e);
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
      Hr.innerHTML = Da(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Hr.content;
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
}, Sf = /* @__PURE__ */ Symbol("_vtc");
function Ef(e, t, n) {
  const o = e[Sf];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const wo = /* @__PURE__ */ Symbol("_vod"), Fa = /* @__PURE__ */ Symbol("_vsh"), Cf = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[wo] = Af(e, n);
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
  e.style.display = t ? e[wo] : "none", e[Fa] = !t;
}
let Jn;
function Af(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (La(Jn || (Jn = document.createElement("div")), null, o), n = Jn.style.display, Jn.style.cssText = ""), n === "none" ? "" : n;
}
const Mf = /* @__PURE__ */ Symbol(""), Tf = /(?:^|;)\s*display\s*:/;
function La(e, t, n) {
  const o = e.style, s = ge(n);
  let r = !1;
  if (n && !s) {
    if (t)
      if (ge(t))
        for (const i of t.split(";")) {
          const a = i.slice(0, i.indexOf(":")).trim();
          n[a] == null && mn(o, a, "");
        }
      else
        for (const i in t)
          n[i] == null && mn(o, i, "");
    for (const i in n) {
      i === "display" && (r = !0);
      const a = n[i];
      a != null ? Nf(
        e,
        i,
        !ge(t) && t ? t[i] : void 0,
        a
      ) || mn(o, i, a) : mn(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[Mf];
      i && (n += ";" + i), o.cssText = n, r = Tf.test(n);
    }
  } else t && e.removeAttribute("style");
  wo in e && ((!s || t !== n) && (e[wo] = r ? o.display : ""), e[Fa] && (o.display = "none"));
}
const Xn = /\s*!important$/;
function mn(e, t, n) {
  if (U(n))
    n.forEach((o) => mn(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    Xn.test(n) ? e.setProperty(t, n.replace(Xn, ""), "important") : e.setProperty(t, n);
  else {
    const o = zf(e, t);
    Xn.test(n) ? e.setProperty(
      Wt(o),
      n.replace(Xn, ""),
      "important"
    ) : e[o] = n;
  }
}
const Br = ["Webkit", "Moz", "ms"], es = {};
function zf(e, t) {
  const n = es[t];
  if (n)
    return n;
  let o = Pe(t);
  if (o !== "filter" && o in e)
    return es[t] = o;
  o = No(o);
  for (let s = 0; s < Br.length; s++) {
    const r = Br[s] + o;
    if (r in e)
      return es[t] = r;
  }
  return t;
}
function Nf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ge(o) && n === o;
}
const Vr = "http://www.w3.org/1999/xlink";
function Ur(e, t, n, o, s, r = Il(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Vr, t.slice(6, t.length)) : e.setAttributeNS(Vr, t, n) : n == null || r && !Ii(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : ut(n) ? String(n) : n
  );
}
function qr(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Da(n) : n);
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
    a === "boolean" ? n = Ii(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function tn(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function If(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const Yr = /* @__PURE__ */ Symbol("_vei");
function Of(e, t, n, o, s = null) {
  const r = e[Yr] || (e[Yr] = {}), i = r[t];
  if (o && i)
    i.value = o;
  else {
    const [a, l] = Pf(t);
    if (o) {
      const f = r[t] = Lf(
        o,
        s
      );
      tn(e, a, f, l);
    } else i && (If(e, a, i, l), r[t] = void 0);
  }
}
const Rf = /(Once|Passive|Capture)$/, jf = /^on:?(?:Once|Passive|Capture)$/;
function Pf(e) {
  let t, n;
  for (; (n = e.match(Rf)) && !jf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Wt(e.slice(2)), t];
}
let ts = 0;
const Df = /* @__PURE__ */ Promise.resolve(), Ff = () => ts || (Df.then(() => ts = 0), ts = Date.now());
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
  return n.value = e, n.attached = Ff(), n;
}
const Kr = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Hf = (e, t, n, o, s, r) => {
  const i = s === "svg";
  t === "class" ? Ef(e, o, i) : t === "style" ? La(e, n, o) : Mo(t) ? To(t) || Of(e, t, n, o, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Bf(e, t, o, i)) ? (qr(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Ur(e, t, o, i, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Vf(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ge(o))) ? qr(e, Pe(t), o, r, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), Ur(e, t, o, i));
};
function Bf(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Kr(t) && K(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return Kr(t) && ge(n) ? !1 : t in e;
}
function Vf(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = Pe(t);
  return Array.isArray(n) ? n.some((s) => Pe(s) === o) : Object.keys(n).some((s) => Pe(s) === o);
}
const Gr = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return U(t) ? (n) => no(t, n) : t;
};
function Uf(e) {
  e.target.composing = !0;
}
function Wr(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Qn = /* @__PURE__ */ Symbol("_assign"), Zn = /* @__PURE__ */ Symbol("_initialValue");
function ns(e, t, n) {
  return t && (e = e.trim()), n && (e = Gs(e)), e;
}
const qf = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[Zn] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Zn] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Qn] = Gr(s);
    const r = o || s.props && s.props.type === "number";
    tn(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Qn](ns(e.value, n, r));
    }), (n || r) && tn(e, "change", () => {
      e.value = ns(e.value, n, r);
    }), t || (tn(e, "compositionstart", Uf), tn(e, "compositionend", Wr), tn(e, "change", Wr));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", r = e[Zn];
    delete e[Zn], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[Qn](ns(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: r } }, i) {
    if (e[Qn] = Gr(i), e.composing) return;
    const a = (r || e.type === "number") && !/^0\d/.test(e.value) ? Gs(e.value) : e.value, l = t ?? "";
    if (a === l)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === l) || (e.value = l);
  }
}, Yf = /* @__PURE__ */ ke({ patchProp: Hf }, $f);
let Jr;
function Kf() {
  return Jr || (Jr = ef(Yf));
}
const Gf = ((...e) => {
  const t = Kf().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = Jf(o);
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
function Jf(e) {
  return ge(e) ? document.querySelector(e) : e;
}
const Xf = {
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
function Ha() {
  return globalThis.SillyTavern;
}
function Qf(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function ir() {
  var e;
  try {
    return typeof ((e = Ha()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Rt() {
  const e = Ha();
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
function Dn() {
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
function Zf() {
  let e;
  try {
    e = Rt().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...Xf };
  if (t && typeof t == "object")
    for (const [o, s] of Object.entries(t))
      typeof s == "string" && (n[o] = s);
  if (e && typeof e == "object")
    for (const [o, s] of Object.entries(e))
      typeof s == "string" && (n[o] = s);
  return n;
}
function ep() {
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
  throw new We("无法订阅酒馆事件：eventSource 不可用。");
}
function tp(e) {
  const t = Zf();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function Kt(e, t) {
  if (typeof t != "function")
    throw new We("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new We("订阅酒馆事件失败：事件名不能为空。");
  const n = tp(e), o = ep();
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
function np() {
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
function op() {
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
    const o = np();
    o && (t["X-CSRF-Token"] = o);
  }
  return t;
}
async function sp(e) {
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
async function rp(e, t) {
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
      headers: op(),
      body: r
    });
  } catch (f) {
    throw new We(
      `保存角色卡失败：无法连接酒馆服务器（${Qf(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const f = i && typeof i.status == "number" ? i.status : 0, p = i && typeof i.statusText == "string" ? i.statusText : "", d = await sp(i), h = f ? `HTTP ${f}${p ? ` ${p}` : ""}` : "未知状态";
    throw new We(
      `保存角色卡失败：酒馆返回 ${h}${d ? `（${d}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, l = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  l.smallphone = t, a.extensions = l, e.data = a;
}
const Ba = "smallphone", zt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, ip = 0, ap = 1;
class bs extends Error {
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
function ar(e) {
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
function Va(e) {
  const t = fn(e);
  return ue(t) ? t : {};
}
function pn(e) {
  const t = fn(e);
  return Array.isArray(t) ? t : [];
}
function vs(e) {
  if (Array.isArray(e))
    return e.map((t) => vs(t));
  if (ue(e)) {
    const t = {};
    for (const [n, o] of Object.entries(e))
      t[n] = vs(o);
    return t;
  }
  return e;
}
function Ua(e) {
  if (!e || typeof e != "object") return {};
  const t = e.data;
  if (!ue(t)) return {};
  const n = t.extensions;
  if (!ue(n)) return {};
  const o = n[zt.extension];
  if (!ue(o)) return {};
  const s = fn(o[zt.variables]);
  return ue(s) ? s : {};
}
function lp(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!ue(t)) return;
  const n = t.extensions;
  if (ue(n))
    return n[Ba];
}
function qa(e) {
  if (!ue(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!ue(t) || !ue(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!ue(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !ue(n.map) || !ue(e.modules)) return !1;
  const o = e.settings;
  return !(!ue(o) || !ue(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function cp(e) {
  const t = Va(e);
  return {
    id: ar(t.id) ?? "user",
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
    roleCode: ip
  };
}
function fp(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: ar(n.id) ?? `legacy-contact-${o + 1}`,
      name: le(n.name),
      nickname: le(n.nickname),
      avatar: le(n.avatar),
      email: le(n.email),
      chatBg: le(n.chatBg),
      dynamicBg: le(n.dynamicBg),
      onlineStyle: le(n.onlineStyle),
      roleCode: ap + o
    });
  }
  return t;
}
function Xr(e) {
  const t = fn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function pp(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: ar(n.id) ?? `legacy-group-${o + 1}`,
      name: le(n.name),
      avatar: le(n.avatar),
      mainMembers: Xr(n.mainMembers),
      otherMembers: Xr(n.otherMembers),
      description: le(n.description),
      chatBg: le(n.chatBg)
    });
  }
  return t;
}
function Qr(e) {
  return pn(e).filter((t) => typeof t == "string" && t !== "");
}
function dp(e) {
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
function up(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function _o(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function hp(e) {
  const t = _o(e[zt.stickers]), n = _o(e[zt.stickerLibrary]), o = [], s = /* @__PURE__ */ new Set();
  for (const r of [...t, ...n]) {
    const i = `${r.name}\0${r.url}`;
    s.has(i) || (s.add(i), o.push(r));
  }
  return o;
}
function gp(e) {
  const t = fn(e);
  return ue(t) ? vs(t) : { name: "", districts: [] };
}
function xp(e, t) {
  return {
    backgrounds: Qr(e.backgrounds),
    randomAvatars: Qr(e.randomAvatars),
    music: dp(e.music),
    fonts: up(e.fonts),
    stickers: hp(t),
    map: gp(e.map)
  };
}
function mp(e, t = Date.now()) {
  const n = Ua(e), o = Va(n[zt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: cp(o.user),
      contacts: fp(o.characters),
      groups: pp(o.groups)
    },
    assets: xp(o, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function yp(e) {
  const t = Ua(e), n = fn(t[zt.phoneData]);
  return ue(n) && Object.keys(n).length > 0 ? !0 : _o(t[zt.stickers]).length > 0 || _o(t[zt.stickerLibrary]).length > 0;
}
function ws(e) {
  const t = lp(e);
  if (t != null) {
    if (!qa(t))
      throw new bs(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: mp(e),
    isNew: !0,
    source: yp(e) ? "legacy" : "empty"
  };
}
async function bp(e, t) {
  if (!e || typeof e != "object")
    throw new bs("保存小手机数据失败：当前没有可保存的角色。");
  if (!qa(t))
    throw new bs("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, o = Date.now(), s = o > n ? o : n + 1, r = { ...t, updatedAt: s };
  await rp(e, r), t.updatedAt = s;
  const i = ue(e.data) ? e.data : {}, a = ue(i.extensions) ? i.extensions : {};
  return a[Ba] = t, i.extensions = a, e.data = i, t;
}
function vp(e, t = {}) {
  if (typeof e != "function") return () => {
  };
  const n = Array.isArray(t.events) && t.events.length > 0 ? t.events.filter((i) => typeof i == "string" && i !== "") : ["CHAT_CHANGED", "CHARACTER_EDITED"], o = [];
  for (const i of n)
    try {
      o.push(
        Kt(i, () => {
          let a = null;
          try {
            a = Dn();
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
      i = Dn();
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
const $ = /* @__PURE__ */ Ln({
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
let Ct = null, _t = null, os = !1;
function ko(e) {
  return e instanceof Error ? e.message : String(e);
}
async function Ya() {
  if (!($.initialized || os)) {
    os = !0;
    try {
      if (!ir()) {
        $.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = Dn();
      if ($.character = e, !e) {
        $.error = "当前没有选中角色卡，请先进到一张角色卡。", $.ready = !0, $.initialized = !0;
        return;
      }
      const t = ws(e);
      $.state = t.state, $.savedAt = t.state.updatedAt || null, $.error = null, $.ready = !0, $.initialized = !0, t.isNew && await Bo(), Ct == null || Ct(), Ct = vp((n) => {
        var o;
        if (!n) {
          $.character = null, $.state = null, $.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((o = $.character) == null ? void 0 : o.avatar) && $.state) {
          if (!$.saving)
            try {
              const s = ws(n);
              s.source === "smallphone" && ($.state = s.state, $.character = n);
            } catch (s) {
              $.error = ko(s);
            }
          return;
        }
        Ka(n);
      });
    } catch (e) {
      $.error = ko(e), $.ready = !0, $.initialized = !0;
    } finally {
      os = !1;
    }
  }
}
async function Ka(e = Dn()) {
  try {
    if (_t && (clearTimeout(_t), _t = null), $.character = e, $.error = null, $.activeModule = null, $.activeConversation = null, !e) {
      $.state = null, $.error = "当前没有选中角色卡。";
      return;
    }
    const t = ws(e);
    $.state = t.state, $.savedAt = t.state.updatedAt || null, $.saveError = null, t.isNew && await Bo();
  } catch (t) {
    $.state = null, $.error = ko(t);
  }
}
function Fn(e = 350) {
  _t && clearTimeout(_t), _t = setTimeout(() => {
    _t = null, Bo();
  }, e);
}
async function Bo() {
  const e = $.character, t = $.state;
  if (!e || !t) return !1;
  $.saving = !0;
  try {
    return await bp(/* @__PURE__ */ Q(e), /* @__PURE__ */ Q(t)), $.savedAt = t.updatedAt, $.saveError = null, !0;
  } catch (n) {
    return $.saveError = ko(n), !1;
  } finally {
    $.saving = !1;
  }
}
function Zr() {
  $.visible = !0, $.initialized || Ya();
}
function ei() {
  $.visible = !1;
}
function eo(e) {
  $.activeModule = e, $.activeConversation = null;
}
function ln() {
  $.activeModule = null, $.activeConversation = null;
}
function wp() {
  _t && clearTimeout(_t), Ct == null || Ct(), Ct = null;
}
const _p = 4, kp = 2, Ga = 1, $p = 65535, Sp = 0, Ep = 255, Cp = 0, _s = 2e3, ti = 2099;
class Gt extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const Ap = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, Mp = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function Ce(e) {
  return String(e).padStart(2, "0");
}
function Tp(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function zp(e, t) {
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
      return Tp(e) ? 29 : 28;
    default:
      return 0;
  }
}
function Wa(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > zp(e.year, e.month) ? `${e.year} 年 ${Ce(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function ni(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new Gt(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new Gt(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function Np(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new Gt("日期时间无效：Invalid Date");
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
    throw new Gt(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = Ap.exec(t);
  if (!n)
    throw new Gt(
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
function ks(e, t, n) {
  let o, s, r;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, s = e.floor, r = e.roleCode) : (o = e, s = t, r = n), ni("楼层号 floor", s, Ga, $p), ni("角色编码 roleCode", r, Sp, Ep);
  const i = Np(o);
  if (i.year < _s || i.year > ti)
    throw new Gt(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${_s}–${ti}`
    );
  const a = Wa(i);
  if (a !== null)
    throw new Gt(`日期时间无效：${a}`);
  const l = s.toString(16).toUpperCase().padStart(_p, "0"), f = r.toString(16).toUpperCase().padStart(kp, "0"), p = Ce(i.year % 100) + Ce(i.month) + Ce(i.day) + Ce(i.hour) + Ce(i.minute) + Ce(i.second);
  return `${l}${p}${f}`;
}
function $s(e) {
  if (typeof e != "string")
    return null;
  const t = Mp.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < Ga)
    return null;
  const s = {
    year: _s + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (Wa(s) !== null)
    return null;
  const r = t[8], i = parseInt(r, 16), a = `${s.year}-${Ce(s.month)}-${Ce(s.day)} ${Ce(s.hour)}:${Ce(s.minute)}:${Ce(s.second)}`, l = s.second === 0 ? `${Ce(s.hour)}:${Ce(s.minute)}` : `${Ce(s.hour)}:${Ce(s.minute)}:${Ce(s.second)}`;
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
    isSelf: i === Cp
  };
}
function lr(e) {
  return typeof e == "string" && $s(e) !== null;
}
const Ip = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Op = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, Rp = /^[0-9A-Za-z]{18}$/, jp = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, Pp = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function Dp(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (h, g, m, w) => {
    var E;
    (E = t.onIssue) == null || E.call(t, { line: h, code: g, message: m, raw: w });
  }, o = e.split(/\r\n|\r|\n/), s = [];
  let r = null, i = null;
  for (let h = 0; h < o.length; h += 1) {
    const g = o[h], m = h + 1, w = g.trim();
    if (w === "")
      continue;
    const E = Ip.exec(w);
    if (E !== null) {
      const xe = E[2].trim();
      if (i = null, xe === "") {
        r = null, n(m, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", g);
        continue;
      }
      r = {
        kind: E[1] === "私聊" ? "private" : "group",
        conversationName: xe,
        startLine: m
      };
      continue;
    }
    const P = w.split(/\s+/, 1)[0] ?? "";
    if (!Rp.test(P))
      continue;
    if (r === null) {
      n(m, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", g);
      continue;
    }
    const D = Op.exec(w);
    if (D === null) {
      n(m, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", g);
      continue;
    }
    const B = D[1], q = $s(B);
    if (q === null) {
      n(m, "invalid-id", `消息编号无效：${B}`, g);
      continue;
    }
    const te = Number(D[2]), H = Number(D[3]), W = D[4] === void 0 ? 0 : Number(D[4]);
    if (te !== q.hour || H !== q.minute || W !== q.second) {
      n(
        m,
        "time-mismatch",
        `显示时间 ${String(te).padStart(2, "0")}:${String(H).padStart(2, "0")}:${String(W).padStart(2, "0")} 与编号中的时间 ${q.dateTime} 不一致`,
        g
      );
      continue;
    }
    const ne = D[5].trim();
    let me, de;
    if (r.kind === "group") {
      const xe = /^(\S+)\s+(\S.*)$/.exec(ne);
      if (xe === null || xe[1].startsWith("@")) {
        n(m, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", g);
        continue;
      }
      me = xe[1], de = xe[2].trim();
    } else
      me = r.conversationName, de = ne;
    const G = {
      kind: r.kind,
      conversationName: r.conversationName,
      sender: me,
      text: de,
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
    var E;
    const g = a.get(h);
    if (g !== void 0)
      return g;
    if (l.has(h))
      return l.get(h) ?? null;
    const m = (E = t.resolveSender) == null ? void 0 : E.call(t, h), w = typeof m == "string" && m.trim() !== "" ? m.trim() : null;
    return l.set(h, w), w;
  }, p = (h) => {
    const { text: g, line: m, raw: w } = h, E = [], P = /* @__PURE__ */ new Set(), D = g.replace(jp, (de, G) => ($s(G) === null ? n(m, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${G}`, w) : P.has(G) || (P.add(G), E.push(G)), " ".repeat(de.length))), B = [], q = /* @__PURE__ */ new Set();
    for (const de of D.matchAll(Pp)) {
      const G = de[1];
      q.has(G) || (q.add(G), B.push(G));
    }
    const te = /* @__PURE__ */ new Map();
    for (const de of E) {
      const G = f(de);
      G !== null && te.set(de, G);
    }
    const H = E[0] ?? null, W = H === null ? null : te.get(H) ?? null, ne = [...B], me = new Set(ne);
    for (const de of E) {
      const G = te.get(de);
      G !== void 0 && !me.has(G) && (me.add(G), ne.push(G));
    }
    return { quotedId: H, quotedIds: E, quotedSender: W, mentions: B, mentionedNames: ne };
  }, d = [];
  for (const h of s) {
    const g = {
      kind: h.kind,
      conversationName: h.conversationName,
      messages: [],
      startLine: h.startLine
    };
    for (const m of h.messages) {
      const w = p(m);
      g.messages.push({
        ...m.decoded,
        kind: m.kind,
        conversationName: m.conversationName,
        sender: m.sender,
        text: m.text,
        quotedId: w.quotedId,
        quotedIds: w.quotedIds,
        quotedSender: w.quotedSender,
        mentions: w.mentions,
        mentionedNames: w.mentionedNames,
        line: m.line
      });
    }
    d.push(g);
  }
  return { blocks: d };
}
function Fp(e, t = {}) {
  const { blocks: n } = Dp(e, t), o = [];
  for (const s of n)
    for (const r of s.messages)
      o.push(r);
  return o;
}
const Lp = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, Hp = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, Bp = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Ht(e) {
  return String(e).padStart(2, "0");
}
function Vp(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function Up(e) {
  const { year: t, month: n, day: o } = Vp(e);
  return `${t}-${Ht(n)}-${Ht(o)}`;
}
function qp(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = Up(t.date), s = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, r = Math.min(Math.max(s, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), l = [];
  let f = null;
  for (let p = 0; p < a.length; p += 1) {
    const d = a[p], h = p + 1, g = d.trim();
    if (g === "") {
      l.push(d);
      continue;
    }
    const m = Lp.exec(g);
    if (m) {
      f = {
        kind: m[1] === "私聊" ? "private" : "group",
        conversationName: m[2].trim()
      }, l.push(d);
      continue;
    }
    if (f === null) {
      l.push(d);
      continue;
    }
    const w = Hp.exec(g);
    if (w && lr(w[1])) {
      i.add(w[1]), n.ids.push({
        line: h,
        id: w[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), l.push(d);
      continue;
    }
    const E = Bp.exec(g);
    if (!E) {
      l.push(d);
      continue;
    }
    const P = Number(E[1]), D = Number(E[2]), B = E[3].trim();
    if (P > 23 || D > 59 || B === "") {
      n.skippedLines.push(h), l.push(d);
      continue;
    }
    let q, te;
    if (f.kind === "private")
      q = f.conversationName, te = B;
    else {
      const G = B.search(/\s/);
      if (G <= 0) {
        n.skippedLines.push(h), l.push(d);
        continue;
      }
      if (q = B.slice(0, G), te = B.slice(G + 1).trim(), te === "") {
        n.skippedLines.push(h), l.push(d);
        continue;
      }
    }
    const H = Math.min(Math.max(Math.floor(t.roleCodeForSender(q, f.kind, f.conversationName)), 0), 255);
    let W = 0, ne = "";
    for (; W < 60; W += 1) {
      const G = ks({
        dateTime: `${o} ${Ht(P)}:${Ht(D)}:${Ht(W)}`,
        floor: r,
        roleCode: H
      });
      if (!i.has(G)) {
        ne = G;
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
function dt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function ss(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Ss(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function Ja(e) {
  return !dt(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: ss(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: ss(e.mentions),
    mentionedNames: ss(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode,
    ...e.unread === !0 ? { unread: !0 } : {},
    ...typeof e.sourceChatId == "string" ? { sourceChatId: e.sourceChatId } : {},
    ...typeof e.sourceFloor == "number" && Number.isFinite(e.sourceFloor) ? { sourceFloor: e.sourceFloor } : {}
  };
}
function Yp(e, t = !1, n = {}) {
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
function rs(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function Kp(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && !!e.unread == !!t.unread && e.sourceChatId === t.sourceChatId && e.sourceFloor === t.sourceFloor && rs(e.quotedIds, t.quotedIds) && rs(e.mentions, t.mentions) && rs(e.mentionedNames, t.mentionedNames);
}
function Xa() {
  var n;
  const e = (n = $.state) == null ? void 0 : n.modules;
  if (!dt(e)) return [];
  const t = e.messages;
  return !dt(t) || !Array.isArray(t.records) ? [] : t.records;
}
function Gp() {
  const e = $.state;
  if (!e) return null;
  dt(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (dt(n) && Array.isArray(n.records))
    return n;
  const o = { records: [] };
  return t.messages = o, o;
}
function Vo() {
  const e = Xa();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = Ja(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort(Ss);
}
function Wp(e, t) {
  return Vo().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function ro(e, t) {
  return `${e}:${t}`;
}
function Jp() {
  var i;
  const e = (i = $.state) == null ? void 0 : i.profile, t = Vo(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const a of t) {
    const l = ro(a.kind, a.conversationName);
    n.set(l, a), o.set(l, (o.get(l) ?? 0) + 1);
  }
  const s = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = ro("private", l);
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
    const l = typeof a.name == "string" ? a.name : "", f = ro("group", l);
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
function to() {
  return { parsed: 0, added: 0, updated: 0 };
}
let io = null;
function oi(e, t = null) {
  io = e !== null && typeof t == "string" && t !== "" ? { kind: e, name: t } : null;
}
function si(e, t) {
  var r;
  const n = (r = $.state) == null ? void 0 : r.modules;
  if (!dt(n)) return !1;
  const o = n.messages;
  if (!dt(o) || !Array.isArray(o.records)) return !1;
  let s = !1;
  for (const i of o.records)
    dt(i) && (i.kind !== e || i.conversationName !== t || i.unread === !0 && (delete i.unread, s = !0));
  return s && Fn(), s;
}
function Xp(e, t) {
  return io !== null && io.kind === e && io.name === t;
}
function Qp(e, t, n) {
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
function Zp() {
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
function ao(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !$.state) return to();
  const n = /* @__PURE__ */ new Map();
  for (const g of Xa()) {
    const m = Ja(g);
    m !== null && n.set(m.id, m);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(cr().length + 1, 65535), s = t.date ?? /* @__PURE__ */ new Date(), r = typeof t.sourceChatId == "string" ? t.sourceChatId : Zp(), i = qp(e, { floor: o, date: s, roleCodeForSender: Qp }), a = Fp(i.text, {
    resolveSender: (g) => {
      var m;
      return ((m = n.get(g)) == null ? void 0 : m.sender) ?? null;
    }
  }), l = Gp();
  if (!l) return to();
  let f = 0, p = 0, d = 0;
  const h = new Set(a.map((g) => g.id));
  for (const [g, m] of [...n]) {
    const w = m.sourceChatId ?? "", E = m.sourceFloor ?? m.floor;
    w === r && E === o && !h.has(g) && (n.delete(g), d += 1);
  }
  if (a.length === 0)
    return d === 0 ? to() : (l.records = [...n.values()].sort(Ss), Fn(), { parsed: 0, added: 0, updated: 0, removed: d });
  for (const g of a) {
    const m = Yp(
      g,
      !Xp(g.kind, g.conversationName),
      { sourceChatId: r, sourceFloor: o }
    ), w = n.get(m.id);
    if (w === void 0) {
      n.set(m.id, m), f += 1;
      continue;
    }
    const E = {
      ...w,
      ...m,
      quotedIds: [...m.quotedIds],
      mentions: [...m.mentions],
      mentionedNames: [...m.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: m.quotedId !== null ? m.quotedSender ?? w.quotedSender : null
    };
    w.unread === !0 ? E.unread = !0 : delete E.unread, Kp(w, E) || (n.set(m.id, E), p += 1);
  }
  for (const [g, m] of n) {
    if (m.quotedId === null || m.quotedSender !== null) continue;
    const w = n.get(m.quotedId);
    w !== void 0 && w.sender !== "" && (n.set(g, { ...m, quotedSender: w.sender }), p += 1);
  }
  return f === 0 && p === 0 && d === 0 ? { parsed: a.length, added: 0, updated: 0, removed: 0 } : (l.records = [...n.values()].sort(Ss), Fn(), { parsed: a.length, added: f, updated: p, removed: d });
}
function lo(e) {
  return !dt(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function cr() {
  try {
    const e = Rt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const ri = 30;
function Es(e = ri) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!$.state) return t;
  const n = cr();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : ri, s = [], r = [];
  for (let i = n.length - 1; i >= 0 && s.length < o; i -= 1) {
    const a = n[i];
    lo(a) && (s.push(a), r.push(i));
  }
  s.reverse(), r.reverse();
  for (let i = 0; i < s.length; i += 1) {
    const a = s[i];
    t.scanned += 1;
    const l = ao(a.mes, {
      floor: r[i] + 1,
      date: Cs(a)
    });
    t.parsed += l.parsed, t.added += l.added, t.updated += l.updated;
  }
  return t;
}
function ed(e) {
  for (const n of e)
    if (lo(n)) return ao(n.mes);
  const t = cr();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const s = t[o];
    if (lo(s))
      return ao(s.mes, {
        floor: o + 1,
        date: Cs(s)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (lo(o))
      return ao(o.mes, {
        floor: n + 1,
        date: Cs(o)
      });
  }
  return null;
}
function Cs(e) {
  const t = dt(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const td = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let Qa = [];
function nd() {
  ii();
  const e = [];
  for (const t of td)
    try {
      e.push(
        Kt(t, (...n) => {
          try {
            ed(n);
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
      Kt("MESSAGE_SENT", () => {
        try {
          id();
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
      Kt("CHAT_CHANGED", () => {
        try {
          Es();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return Qa = e, ii;
}
function ii() {
  for (const e of Qa.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const je = /* @__PURE__ */ new Map(), As = "smallphone_outbox_v1";
function $o() {
  try {
    if (typeof sessionStorage > "u") return;
    if (je.size === 0) {
      sessionStorage.removeItem(As);
      return;
    }
    sessionStorage.setItem(As, JSON.stringify([...je.values()]));
  } catch {
  }
}
function od(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return typeof t.id == "string" && lr(t.id) && (t.kind === "private" || t.kind === "group") && typeof t.conversationName == "string" && t.conversationName !== "" && typeof t.text == "string" && t.text !== "" && typeof t.createdAt == "number" && Number.isFinite(t.createdAt);
}
function sd() {
  if (!(typeof sessionStorage > "u"))
    try {
      const e = sessionStorage.getItem(As);
      if (!e) return;
      const t = JSON.parse(e);
      if (!Array.isArray(t)) return;
      je.clear(), Za();
      for (const n of t) {
        if (!od(n)) continue;
        const o = {
          id: n.id,
          kind: n.kind,
          conversationName: n.conversationName,
          text: n.text,
          createdAt: n.createdAt
        };
        je.set(o.id, o), Ye.some((s) => s.id === o.id) || Ye.push({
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
const Ye = /* @__PURE__ */ Ln([]);
function rd(e, t) {
  return Ye.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function Za() {
  for (let e = Ye.length - 1; e >= 0; e -= 1) {
    const t = Ye[e];
    je.has(t.id) || Ye.splice(e, 1);
  }
}
function id() {
  let e = 0;
  for (const t of Ye)
    t.status === "expanded" && (t.status = "sent", e += 1);
  return e;
}
function ad(e) {
  if (typeof e != "string" || e === "") return { ok: !1, error: "消息编号无效。" };
  if (je.get(e) === void 0)
    return Ye.find((s) => s.id === e) ? { ok: !1, error: "这条消息已经展开到酒馆输入栏了，不能在手机里撤回。" } : { ok: !1, error: "没有找到这条待发送消息（可能已发送或页面已刷新）。" };
  try {
    if (typeof document < "u") {
      const o = document.querySelector("#send_textarea");
      if (o && typeof o.value == "string" && o.value.includes(Ts(e))) {
        let s = o.value.split(Ts(e)).join("");
        s = s.trim() === "" ? "" : s.replace(/\s+$/, ""), fr(o, s);
      }
    }
  } catch (o) {
    return { ok: !1, error: `无法更新酒馆输入栏：${Ms(o)}` };
  }
  je.delete(e);
  const n = Ye.findIndex((o) => o.id === e);
  return n >= 0 && Ye.splice(n, 1), $o(), { ok: !0, id: e };
}
function Ms(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function ld(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = Rt();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let s = e.getTime(), r = ks({ dateTime: new Date(s), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (je.has(r) || Ye.some((l) => l.id === r)); i += 1)
    s += 1e3, r = ks({ dateTime: new Date(s), floor: o, roleCode: 0 });
  return r;
}
function cd(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function fr(e, t) {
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
function Ts(e) {
  return `(${e})`;
}
function fd(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function pd(e, t) {
  const n = Ts(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : fd(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function dd(e, t, n) {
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
    r = ld(/* @__PURE__ */ new Date());
  } catch (l) {
    return { ok: !1, error: `生成消息编号失败：${Ms(l)}` };
  }
  const i = Date.now();
  je.set(r, { id: r, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; je.size > a; ) {
    const l = je.keys().next().value;
    if (l === void 0) break;
    je.delete(l);
  }
  $o();
  try {
    fr(s, pd(s.value, r));
  } catch (l) {
    return je.delete(r), $o(), { ok: !1, error: `无法写入酒馆输入栏：${Ms(l)}` };
  }
  return Ye.push({
    id: r,
    kind: e,
    conversationName: t,
    text: o,
    createdAt: i,
    status: "pending"
  }), { ok: !0, id: r };
}
const ai = /\(([0-9A-F]{18})\)/g;
function pr(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  ai.lastIndex = 0;
  const o = t.replace(ai, (f, p) => {
    const d = je.get(p);
    return d === void 0 || n.some((h) => h.id === p) ? f : (n.push(d), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const s = /\u0001(\d+)\u0001/g;
  let r = "", i = 0, a;
  for (; (a = s.exec(o)) !== null; ) {
    const f = n[Number(a[1])], p = cd(f), d = o.slice(i, a.index);
    d === "" ? r !== "" && (r += `

`) : /^\s+$/.test(d) ? r !== "" ? r += `

` : r += d : (r += d, r = `${r.replace(/\s+$/, "")}

`), r += p, i = s.lastIndex;
  }
  const l = o.slice(i);
  l !== "" && (/^\s+$/.test(l) || (r !== "" && (r += `

`), r += l.replace(/^\s+/, ""))), fr(e, r);
  for (const f of n) {
    je.delete(f.id);
    const p = Ye.find((d) => d.id === f.id);
    p && (p.status = "expanded");
  }
  return $o(), !0;
}
function ud(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function li(e) {
  if (ud(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    pr(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function ci(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      pr(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", o);
    }
}
function fi(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      pr(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", o);
    }
}
let Cn = null;
function hd() {
  return gd(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", li, !0), document.addEventListener("keydown", ci, !0), document.addEventListener("submit", fi, !0), Cn = () => {
    document.removeEventListener("click", li, !0), document.removeEventListener("keydown", ci, !0), document.removeEventListener("submit", fi, !0), Cn = null;
  }, Cn);
}
function gd() {
  const e = Cn;
  Cn = null, e && e();
}
if (typeof window < "u" && typeof sessionStorage < "u")
  try {
    sd();
  } catch {
  }
const xd = ["aria-label"], md = /* @__PURE__ */ he({
  __name: "PhoneFab",
  setup(e) {
    const t = j(() => {
      var s, r;
      const n = (s = $.state) == null ? void 0 : s.modules, o = (r = n == null ? void 0 : n.messages) == null ? void 0 : r.records;
      return Array.isArray(o) ? o.filter((i) => i && typeof i == "object" && i.unread === !0).length : 0;
    });
    return (n, o) => (y(), b("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: o[0] || (o[0] = //@ts-ignore
      (...s) => oe(Zr) && oe(Zr)(...s))
    }, [
      o[1] || (o[1] = c("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1)),
      o[2] || (o[2] = c("span", { class: "sp-fab-label" }, "小手机", -1)),
      t.value > 0 ? (y(), b("span", {
        key: 0,
        class: "sp-fab-badge",
        "data-sp-test": "fab-unread",
        "aria-label": "有 " + t.value + " 条未读消息"
      }, A(t.value > 99 ? "99+" : t.value), 9, xd)) : J("", !0)
    ]));
  }
}), An = [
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
An.map((e) => e.id);
const yd = 26;
function bd(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function el(e, t = yd) {
  const n = bd(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const vd = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function wd(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(vd, (s, r) => lr(r) ? (t = !0, "") : s);
  return t ? n.split(`
`).map((s) => s.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function dr(e) {
  const t = wd(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function _d(e, t, n) {
  return n ? `回复 ${n.sender}：${el(dr(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function kd(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function $d(e) {
  if (!e) return "暂无消息";
  const t = el(dr(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const Sd = {
  key: 0,
  class: "sp-avatar-initial"
}, Ed = ["src"], Mn = /* @__PURE__ */ he({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ we(!1), o = /* @__PURE__ */ we(!1);
    qe(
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
    return (l, f) => (y(), b("span", {
      class: _e(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + a.value]]),
      "aria-hidden": "true"
    }, [
      r.value ? (y(), b("span", Sd, A(i.value), 1)) : J("", !0),
      s.value ? ia((y(), b("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: f[0] || (f[0] = (p) => o.value = !0),
        onError: f[1] || (f[1] = (p) => n.value = !0)
      }, null, 40, Ed)), [
        [Cf, o.value]
      ]) : J("", !0)
    ], 2));
  }
}), Cd = ["data-conversation-kind", "data-conversation-name"], Ad = { class: "chat-header" }, Md = { class: "chat-identity" }, Td = { class: "chat-identity-text" }, zd = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, Nd = { class: "chat-online" }, Id = ["aria-label"], Od = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, Rd = { class: "sp-chat-empty-title" }, jd = { class: "sp-chat-empty-hint" }, Pd = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, Dd = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], Fd = { class: "msg-stack" }, Ld = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, Hd = { class: "msg-bubble sp-msg-bubble" }, Bd = ["data-quoted-id", "title"], Vd = { class: "msg-quote-text" }, Ud = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, qd = ["src", "alt"], Yd = ["datetime"], Kd = ["data-message-id", "data-local-status", "title"], Gd = { class: "msg-stack msg-stack--out" }, Wd = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, Jd = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, Xd = ["src", "alt"], Qd = { class: "msg-out-meta" }, Zd = { class: "msg-time sp-msg-time" }, eu = ["title"], tu = ["onClick"], nu = { class: "chat-composer sp-composer" }, ou = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, su = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, ru = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, iu = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, au = {
  key: 0,
  class: "sticker-empty"
}, lu = {
  key: 1,
  class: "sticker-grid"
}, cu = ["data-sticker-name", "title", "aria-label", "onClick"], fu = ["src", "alt"], pu = { class: "sticker-name" }, du = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, uu = ["aria-label", "onClick"], hu = { class: "chat-input-row" }, gu = ["aria-expanded"], xu = ["disabled"], mu = /* @__PURE__ */ he({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = j(() => n.conversation.kind === "group"), r = j(() => Wp(n.conversation.kind, n.conversation.name)), i = j(() => rd(n.conversation.kind, n.conversation.name)), a = j(() => {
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
      for (const I of Vo()) R.set(I.id, I);
      return R;
    }), d = j(() => {
      if (s.value) {
        const I = l.value.find((z) => z.name === n.conversation.name);
        return (I == null ? void 0 : I.chatBg) ?? "";
      }
      const R = a.value.find(
        (I) => (I.nickname || I.name) === n.conversation.name || I.nickname === n.conversation.title
      );
      return (R == null ? void 0 : R.chatBg) ?? "";
    }), h = j(() => d.value !== ""), g = j(
      () => d.value ? { backgroundImage: `url("${d.value.replace(/"/g, "%22")}")` } : {}
    );
    function m(R) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const I = a.value.find((z) => z.nickname === R || z.name === R);
      return (I == null ? void 0 : I.avatar) ?? "";
    }
    function w(R) {
      return R.kind === "private" ? n.conversation.avatar : m(R.sender);
    }
    function E(R) {
      return R.quotedId ? _d(R.quotedId, R.quotedSender, p.value.get(R.quotedId)) : "";
    }
    function P(R) {
      var X;
      const z = (((X = $.state) == null ? void 0 : X.assets.stickers) ?? []).find((Se) => Se.name === R);
      return (z == null ? void 0 : z.url) ?? "";
    }
    function D(R, I) {
      const z = I ? dr(R) : R, X = [], Se = /\[表情[：:]([^\]\n]+)\]/g;
      let Jt = 0, u;
      for (; (u = Se.exec(z)) !== null; ) {
        const x = P(u[1].trim());
        x && (u.index > Jt && X.push({ kind: "text", value: z.slice(Jt, u.index) }), X.push({ kind: "sticker", name: u[1].trim(), url: x }), Jt = Se.lastIndex);
      }
      return Jt < z.length && X.push({ kind: "text", value: z.slice(Jt) }), X.length === 0 && X.push({ kind: "text", value: z }), X;
    }
    function B(R) {
      const I = /^(\d{4})-(\d{2})-(\d{2})/.exec(R.dateTime);
      return I ? `${Number(I[1])}年${Number(I[2])}月${Number(I[3])}日` : "";
    }
    function q(R) {
      const I = new Date(R);
      return Number.isFinite(I.getTime()) ? `${I.getFullYear()}年${I.getMonth() + 1}月${I.getDate()}日` : "";
    }
    const te = j(() => {
      const R = [];
      let I = "";
      for (const z of r.value) {
        const X = B(z), Se = X !== I;
        X !== "" && (I = X), R.push({ type: "record", key: "r-" + z.id, record: z, dateLabel: X, showDate: Se });
      }
      for (const z of i.value) {
        const X = q(z.createdAt), Se = X !== I;
        X !== "" && (I = X), R.push({ type: "local", key: "l-" + z.id, bubble: z, dateLabel: X, showDate: Se });
      }
      return R;
    }), H = /* @__PURE__ */ we(""), W = /* @__PURE__ */ we(null), ne = /* @__PURE__ */ we(null), me = /* @__PURE__ */ we(null), de = j(() => H.value.trim().length > 0), G = /* @__PURE__ */ we(!1), xe = /* @__PURE__ */ we("none"), jt = j(() => {
      var R;
      return ((R = $.state) == null ? void 0 : R.assets.stickers) ?? [];
    }), dn = ["😀", "😄", "😁", "😊", "🥰", "😍", "😘", "😳", "🥺", "😭", "😤", "😡", "😴", "🤔", "🙃", "😎", "🤗", "😋", "😜", "🤭", "😶", "😔", "🥳", "😇", "👍", "👏", "🙏", "❤️", "💔", "✨", "🌸", "🎉", "☕", "🌙", "⭐", "🍀"];
    function Un() {
      G.value = !G.value, G.value || (xe.value = "none");
    }
    function $e(R) {
      xe.value = xe.value === R ? "none" : R;
    }
    function fe(R) {
      W.value !== null && (W.value = null), H.value = H.value + R, G.value = !1, xe.value = "none", en(() => {
        var I;
        Fe(), (I = ne.value) == null || I.focus(), nt();
      });
    }
    function re(R) {
      fe(`[表情：${R}]`);
    }
    function xt(R) {
      fe(R);
    }
    function nt() {
      const R = me.value;
      R && (R.scrollTop = R.scrollHeight);
    }
    function Fe() {
      const R = ne.value;
      if (!R) return;
      R.style.height = "auto";
      const I = Math.min(Math.max(R.scrollHeight, 38), 96);
      R.style.height = `${I}px`;
    }
    function Le() {
      W.value !== null && (W.value = null), Fe();
    }
    function qn() {
      if (!de.value) return;
      const R = dd(n.conversation.kind, n.conversation.name, H.value);
      if (!R.ok) {
        W.value = R.error ?? "发送失败，请稍后重试。";
        return;
      }
      H.value = "", W.value = null, G.value = !1, xe.value = "none", en(() => {
        var I;
        Fe(), nt(), (I = ne.value) == null || I.focus();
      });
    }
    function Yn(R) {
      const I = ad(R);
      if (!I.ok) {
        W.value = I.error ?? "撤回失败，请稍后重试。";
        return;
      }
      W.value = null, en(() => {
        Fe(), nt();
      });
    }
    return Do(() => {
      oi(n.conversation.kind, n.conversation.name), si(n.conversation.kind, n.conversation.name), en(() => {
        nt(), Fe();
      });
    }), qe(
      () => [r.value.length, i.value.length],
      async () => {
        si(n.conversation.kind, n.conversation.name), await en(), nt();
      }
    ), Bn(() => {
      oi(null);
    }), (R, I) => (y(), b("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      c("header", Ad, [
        c("button", {
          type: "button",
          class: "chat-back",
          "data-sp-test": "chat-back",
          "aria-label": "返回聊天列表",
          title: "返回聊天列表",
          onClick: I[0] || (I[0] = (z) => o("back"))
        }, [...I[4] || (I[4] = [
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
        c("div", Md, [
          ye(Mn, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          c("div", Td, [
            c("span", zd, A(e.conversation.title), 1),
            c("span", Nd, [
              I[5] || (I[5] = c("span", {
                class: "chat-online-dot",
                "aria-hidden": "true"
              }, null, -1)),
              Tt(" " + A(s.value ? "群聊" : "在线"), 1)
            ])
          ])
        ]),
        I[6] || (I[6] = De('<span class="chat-header-icons" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"></path></svg><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"></circle><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"></path></svg></span>', 1))
      ]),
      c("div", {
        ref_key: "scrollerRef",
        ref: me,
        class: _e(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": h.value }]),
        style: Ne(g.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        te.value.length === 0 ? (y(), b("div", Od, [
          I[7] || (I[7] = c("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          c("p", Rd, A(s.value ? "群里还没有消息" : "还没有收到消息"), 1),
          c("p", jd, A(s.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : J("", !0),
        (y(!0), b(V, null, Me(te.value, (z) => (y(), b(V, {
          key: z.key
        }, [
          z.showDate && z.dateLabel ? (y(), b("div", Pd, A(z.dateLabel), 1)) : J("", !0),
          z.type === "record" ? (y(), b("div", {
            key: 1,
            class: "msg-row msg-row--in sp-msg sp-msg--in",
            "data-sp-test": "message",
            "data-message-id": z.record.id,
            "data-conversation-kind": z.record.kind,
            "data-sender": z.record.sender,
            "data-raw-text": z.record.text,
            title: "消息编号：" + z.record.id
          }, [
            ye(Mn, {
              src: w(z.record),
              name: z.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            c("div", Fd, [
              s.value ? (y(), b("span", Ld, A(z.record.sender), 1)) : J("", !0),
              c("div", Hd, [
                z.record.quotedId ? (y(), b("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": z.record.quotedId,
                  title: "引用编号：" + z.record.quotedId
                }, [
                  c("span", Vd, A(E(z.record)), 1)
                ], 8, Bd)) : J("", !0),
                c("div", Ud, [
                  (y(!0), b(V, null, Me(D(z.record.text, !0), (X, Se) => (y(), b(V, { key: Se }, [
                    X.kind === "sticker" ? (y(), b("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: X.url,
                      alt: "[表情：" + X.name + "]",
                      loading: "lazy"
                    }, null, 8, qd)) : (y(), b(V, { key: 1 }, [
                      Tt(A(X.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("time", {
                class: "msg-time sp-msg-time",
                datetime: z.record.dateTime
              }, A(z.record.time), 9, Yd)
            ])
          ], 8, Dd)) : (y(), b("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": z.bubble.id,
            "data-local-status": z.bubble.status,
            title: "消息编号：" + z.bubble.id
          }, [
            c("div", Gd, [
              c("div", Wd, [
                c("div", Jd, [
                  (y(!0), b(V, null, Me(D(z.bubble.text, !1), (X, Se) => (y(), b(V, { key: Se }, [
                    X.kind === "sticker" ? (y(), b("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: X.url,
                      alt: "[表情：" + X.name + "]",
                      loading: "lazy"
                    }, null, 8, Xd)) : (y(), b(V, { key: 1 }, [
                      Tt(A(X.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("div", Qd, [
                c("time", Zd, A(oe(kd)(z.bubble.createdAt)), 1),
                c("span", {
                  class: _e(["msg-status", "msg-status--" + z.bubble.status]),
                  title: "消息编号：" + z.bubble.id
                }, A(z.bubble.status === "pending" ? "待发送" : z.bubble.status === "sent" ? "已发送到酒馆" : "已展开到酒馆"), 11, eu),
                z.bubble.status === "pending" ? (y(), b("button", {
                  key: 0,
                  type: "button",
                  class: "msg-recall",
                  "data-sp-test": "recall-local",
                  "aria-label": "撤回这条待发送消息",
                  title: "撤回：把这条消息的 (编号) 从酒馆输入栏移除",
                  onClick: (X) => Yn(z.bubble.id)
                }, "撤回", 8, tu)) : J("", !0)
              ]),
              I[8] || (I[8] = c("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            ye(Mn, {
              src: f.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, Kd))
        ], 64))), 128))
      ], 14, Id),
      c("footer", nu, [
        W.value ? (y(), b("div", ou, "⚠️ " + A(W.value), 1)) : J("", !0),
        G.value ? (y(), b("div", su, [
          c("div", ru, [
            c("button", {
              type: "button",
              class: _e(["chat-tool-btn", { "chat-tool-btn--active": xe.value === "stickers" }]),
              "data-sp-test": "tool-stickers",
              onClick: I[1] || (I[1] = (z) => $e("stickers"))
            }, [...I[9] || (I[9] = [
              c("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "😀", -1),
              c("span", null, "表情包", -1)
            ])], 2),
            c("button", {
              type: "button",
              class: _e(["chat-tool-btn", { "chat-tool-btn--active": xe.value === "emoji" }]),
              "data-sp-test": "tool-emoji",
              onClick: I[2] || (I[2] = (z) => $e("emoji"))
            }, [...I[10] || (I[10] = [
              c("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🙂", -1),
              c("span", null, "Emoji", -1)
            ])], 2),
            I[11] || (I[11] = c("button", {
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
            I[12] || (I[12] = c("button", {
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
          xe.value === "stickers" ? (y(), b("div", iu, [
            jt.value.length === 0 ? (y(), b("p", au, "角色卡里还没有表情包。")) : (y(), b("div", lu, [
              (y(!0), b(V, null, Me(jt.value, (z) => (y(), b("button", {
                key: z.name + z.url,
                type: "button",
                class: "sticker-item",
                "data-sp-test": "sticker-item",
                "data-sticker-name": z.name,
                title: z.name,
                "aria-label": "发送表情包：" + z.name,
                onClick: (X) => re(z.name)
              }, [
                c("img", {
                  class: "sticker-img",
                  src: z.url,
                  alt: z.name,
                  loading: "lazy",
                  draggable: "false"
                }, null, 8, fu),
                c("span", pu, A(z.name), 1)
              ], 8, cu))), 128))
            ]))
          ])) : xe.value === "emoji" ? (y(), b("div", du, [
            (y(), b(V, null, Me(dn, (z) => c("button", {
              key: z,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + z,
              onClick: (X) => xt(z)
            }, A(z), 9, uu)), 64))
          ])) : J("", !0)
        ])) : J("", !0),
        c("div", hu, [
          c("button", {
            type: "button",
            class: _e(["chat-plus", { "chat-plus--open": G.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": G.value,
            onClick: Un
          }, "＋", 10, gu),
          ia(c("textarea", {
            ref_key: "inputRef",
            ref: ne,
            "onUpdate:modelValue": I[3] || (I[3] = (z) => H.value = z),
            class: "chat-input sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "发送消息...",
            "aria-label": "输入消息",
            title: "Enter 换行；点右侧纸飞机把消息放进预发送队列",
            onInput: Le
          }, null, 544), [
            [qf, H.value]
          ]),
          c("button", {
            type: "button",
            class: "chat-send sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            title: "发送到酒馆预发送队列",
            disabled: !de.value,
            onClick: qn
          }, [...I[13] || (I[13] = [
            c("svg", {
              width: "20",
              height: "20",
              viewBox: "0 0 24 24",
              fill: "currentColor",
              "aria-hidden": "true"
            }, [
              c("path", { d: "M21.2 2.8 2.6 10.2c-.9.4-.9 1.6.1 1.9l5.7 1.8 2 6.2c.3.9 1.5.9 1.8 0l2-5 4.8 3.5c.8.6 2 .2 2.2-.8l2-13.4c.2-1.1-.9-2-2-1.6zM8.8 13.3l8.4-5.3-6.4 6.4-.3 2.5z" })
            ], -1)
          ])], 8, xu)
        ])
      ])
    ], 8, Cd));
  }
}), yu = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, bu = { class: "old-header messages-header" }, vu = { class: "header-title" }, wu = {
  key: 0,
  class: "conversation-scroll"
}, _u = {
  key: 0,
  class: "sp-section-empty old-empty"
}, ku = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], $u = { class: "conversation-main sp-conversation-main" }, Su = { class: "conversation-top" }, Eu = { class: "conversation-name sp-conversation-name" }, Cu = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, Au = {
  key: 0,
  class: "conv-unread-badge",
  "data-sp-test": "unread-badge"
}, Mu = {
  key: 1,
  class: "conversation-tag"
}, Tu = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, zu = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, Nu = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, Iu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Ou = ["data-conversation-kind", "data-conversation-name", "onClick"], Ru = { class: "conversation-main" }, ju = { class: "conversation-top" }, Pu = { class: "conversation-name" }, Du = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, Fu = ["aria-selected"], Lu = ["aria-selected"], Hu = /* @__PURE__ */ he({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = j(() => Jp()), s = j(() => {
      const f = /* @__PURE__ */ new Map();
      for (const p of Vo()) {
        if (p.unread !== !0) continue;
        const d = ro(p.kind, p.conversationName);
        f.set(d, (f.get(d) ?? 0) + 1);
      }
      return f;
    }), r = j(() => [...o.value.private, ...o.value.group].sort((p, d) => {
      var m, w;
      const h = ((m = p.latest) == null ? void 0 : m.dateTime) ?? "", g = ((w = d.latest) == null ? void 0 : w.dateTime) ?? "";
      return h !== g ? g.localeCompare(h) : p.latest && !d.latest ? -1 : !p.latest && d.latest ? 1 : 0;
    })), i = /* @__PURE__ */ we("messages"), a = j(() => {
      var p, d;
      const f = ((d = (p = $.state) == null ? void 0 : p.profile.user) == null ? void 0 : d.chatListBg) ?? "";
      return f ? { backgroundImage: `url("${f.replace(/"/g, "%22")}")` } : {};
    }), l = j(() => {
      var f, p;
      return (((p = (f = $.state) == null ? void 0 : f.profile.user) == null ? void 0 : p.chatListBg) ?? "") !== "";
    });
    return (f, p) => (y(), b("div", yu, [
      c("header", bu, [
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
        c("h1", vu, A(i.value === "messages" ? "消息" : "新朋友"), 1),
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
        class: _e(["conversation-area", { "conversation-area--wallpaper": l.value }]),
        style: Ne(a.value)
      }, [
        i.value === "messages" ? (y(), b("div", wu, [
          r.value.length === 0 ? (y(), b("p", _u, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : J("", !0),
          (y(!0), b(V, null, Me(r.value, (d) => (y(), b("button", {
            key: d.key,
            type: "button",
            class: "conversation-card sp-conversation",
            "data-sp-test": "conversation",
            "data-conversation-kind": d.kind,
            "data-conversation-name": d.name,
            "aria-label": d.kind === "group" ? "打开群聊" : "打开与" + d.title + "的聊天",
            onClick: (h) => n("select", d)
          }, [
            ye(Mn, {
              src: d.avatar,
              name: d.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            c("span", $u, [
              c("span", Su, [
                c("span", Eu, A(d.title), 1),
                d.latest ? (y(), b("time", Cu, A(d.latest.time), 1)) : J("", !0)
              ]),
              c("span", {
                class: _e(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !d.latest }])
              }, A(oe($d)(d.latest)), 3)
            ]),
            s.value.get(d.key) ? (y(), b("span", Au, A(s.value.get(d.key)), 1)) : d.kind === "group" ? (y(), b("span", Mu, "群")) : J("", !0)
          ], 8, ku))), 128)),
          o.value.private.length === 0 ? (y(), b("p", Tu, "还没有联系人。")) : J("", !0),
          o.value.group.length === 0 ? (y(), b("p", zu, "还没有群聊。")) : J("", !0)
        ])) : (y(), b("div", Nu, [
          o.value.private.length === 0 ? (y(), b("p", Iu, "还没有联系人。")) : J("", !0),
          (y(!0), b(V, null, Me(o.value.private, (d) => (y(), b("button", {
            key: d.key,
            type: "button",
            class: "conversation-card friend-card",
            "data-sp-test": "friend",
            "data-conversation-kind": d.kind,
            "data-conversation-name": d.name,
            onClick: (h) => n("select", d)
          }, [
            ye(Mn, {
              src: d.avatar,
              name: d.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            c("span", Ru, [
              c("span", ju, [
                c("span", Pu, A(d.title), 1)
              ]),
              p[5] || (p[5] = c("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            p[6] || (p[6] = c("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, Ou))), 128))
        ]))
      ], 6),
      c("nav", Du, [
        c("button", {
          type: "button",
          role: "tab",
          class: _e(["tab-item", { "tab-item--active": i.value === "messages" }]),
          "aria-selected": i.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: p[1] || (p[1] = (d) => i.value = "messages")
        }, [...p[7] || (p[7] = [
          De('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, Fu),
        c("button", {
          type: "button",
          role: "tab",
          class: _e(["tab-item", { "tab-item--active": i.value === "friends" }]),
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
        ])], 10, Lu)
      ])
    ]));
  }
}), Bu = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, Vu = /* @__PURE__ */ he({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ we(null);
    qe(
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
    return (s, r) => (y(), b("div", Bu, [
      t.value ? (y(), It(mu, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (y(), It(Hu, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), Uu = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: Vu,
  chrome: "none"
}, qu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Yu = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", qu, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Ku = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: Yu
}, Gu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Wu = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Gu, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Ju = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: Wu
}, tl = ["name", "title", "label", "place", "location"], Xu = ["description", "desc", "intro", "summary", "note"], nl = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function So(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function ol(e) {
  return typeof e == "string" ? e.trim() : "";
}
function zs(e, t) {
  for (const n of t) {
    const o = ol(e[n]);
    if (o) return o;
  }
  return "";
}
function sl(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const o of e) {
    if (typeof o == "string") {
      const r = o.trim();
      r && n.push(r);
      continue;
    }
    if (!So(o)) continue;
    const s = zs(o, tl);
    s && n.push(s);
    for (const r of nl)
      Array.isArray(o[r]) && n.push(...sl(o[r], t + 1));
  }
  return n;
}
function Qu(e) {
  for (const t of nl)
    if (Array.isArray(e[t])) return sl(e[t], 0);
  return [];
}
function Zu(e) {
  if (!So(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function eh(e) {
  const t = So(e) ? ol(e.name) : "", n = [];
  for (const o of Zu(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!So(o)) continue;
    const s = zs(o, tl), r = Qu(o);
    !s && r.length === 0 || n.push({
      key: `place-${n.length}`,
      name: s || "未命名地点",
      description: zs(o, Xu),
      subPlaces: r
    });
  }
  return { mapName: t, places: n };
}
const th = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, nh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, oh = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, sh = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, rh = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, ih = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, ah = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, lh = { style: { "min-width": "0", flex: "1 1 auto" } }, ch = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, fh = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, ph = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, dh = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, uh = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, hh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, gh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var r, i;
      return eh(((i = (r = $.state) == null ? void 0 : r.assets) == null ? void 0 : i.map) ?? null);
    }), n = j(() => t.value.mapName), o = j(() => t.value.places), s = j(() => $.state !== null);
    return (r, i) => (y(), b("div", th, [
      c("div", nh, [
        n.value ? (y(), b("section", oh, [
          i[0] || (i[0] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          c("div", sh, A(n.value), 1),
          c("div", rh, A(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : J("", !0),
        o.value.length > 0 ? (y(), b(V, { key: 1 }, [
          c("div", ih, [
            i[1] || (i[1] = c("span", null, "地区", -1)),
            c("span", null, "共 " + A(o.value.length) + " 个", 1)
          ]),
          (y(!0), b(V, null, Me(o.value, (a) => (y(), b("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", ah, [
              i[2] || (i[2] = c("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              c("div", lh, [
                c("div", ch, A(a.name), 1),
                a.description ? (y(), b("div", fh, A(a.description), 1)) : J("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (y(), b("div", ph, [
              i[3] || (i[3] = c("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              c("div", dh, [
                (y(!0), b(V, null, Me(a.subPlaces, (l, f) => (y(), b("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, A(l), 1))), 128))
              ])
            ])) : J("", !0)
          ]))), 128)),
          i[4] || (i[4] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (y(), b("div", uh, [
          i[5] || (i[5] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          c("div", hh, A(s.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), xh = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: gh
}, mh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, yh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, bh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, vh = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, wh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, _h = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, kh = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, $h = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, Sh = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, Eh = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, Ch = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Ah = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, Mh = ["aria-pressed", "aria-label", "onClick"], Th = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, zh = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Nh = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Ih = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, Oh = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, Rh = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, jh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Ph = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var P, D;
      const w = (D = (P = $.state) == null ? void 0 : P.assets) == null ? void 0 : D.music;
      if (!Array.isArray(w)) return [];
      const E = [];
      for (const B of w) {
        if (!B || typeof B != "object") continue;
        const q = typeof B.url == "string" ? B.url.trim() : "";
        if (!q) continue;
        const te = typeof B.title == "string" && B.title.trim() ? B.title.trim() : "未命名曲目", H = typeof B.artist == "string" && B.artist.trim() ? B.artist.trim() : "未知歌手";
        E.push({ index: E.length, title: te, artist: H, url: q });
      }
      return E;
    }), n = j(() => t.value.length), o = j(() => $.state !== null), s = /* @__PURE__ */ we(null), r = /* @__PURE__ */ we(!1), i = /* @__PURE__ */ we(""), a = j(() => {
      const w = s.value;
      return w === null ? null : t.value.find((E) => E.index === w) ?? null;
    }), l = j(() => a.value ? i.value ? i.value : r.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, p = 0;
    function d() {
      if (!f) return;
      const w = f;
      f = null, w.onended = null, w.onerror = null;
      try {
        w.pause();
      } catch {
      }
      try {
        w.removeAttribute("src"), w.load();
      } catch {
      }
    }
    function h() {
      p += 1, d(), s.value = null, r.value = !1, i.value = "";
    }
    async function g(w) {
      if (typeof Audio > "u") {
        r.value = !1, i.value = "当前环境不支持音频播放。";
        return;
      }
      const E = ++p, P = new Audio(w.url);
      P.onended = () => {
        E === p && (r.value = !1, i.value = "已播放完毕");
      }, P.onerror = () => {
        E === p && (r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = P;
      try {
        const D = P.play();
        if (D && typeof D.then == "function" && await D, E !== p) {
          try {
            P.pause();
          } catch {
          }
          return;
        }
        r.value = !0;
      } catch {
        if (E !== p) return;
        r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function m(w) {
      const E = t.value.find((P) => P.index === w);
      if (E) {
        if (s.value === w && f && r.value) {
          try {
            f.pause();
          } catch {
          }
          r.value = !1, i.value = "";
          return;
        }
        d(), p += 1, s.value = w, r.value = !1, i.value = "", g(E);
      }
    }
    return qe(t, (w) => {
      s.value !== null && !w.some((E) => E.index === s.value) && h();
    }), qe(() => $.state, () => h()), pa(() => h()), Bn(() => h()), (w, E) => (y(), b("div", mh, [
      c("div", yh, [
        n.value > 0 ? (y(), b(V, { key: 0 }, [
          c("div", bh, [
            E[0] || (E[0] = c("span", null, "内置音乐", -1)),
            c("span", null, "共 " + A(n.value) + " 首", 1)
          ]),
          c("section", vh, [
            c("div", wh, [
              E[1] || (E[1] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              r.value ? (y(), b("span", _h, "正在播放")) : J("", !0)
            ]),
            a.value ? (y(), b("div", kh, A(a.value.title), 1)) : (y(), b("div", $h, "未选择曲目")),
            a.value ? (y(), b("div", Sh, A(a.value.artist), 1)) : J("", !0),
            c("div", Eh, A(l.value), 1)
          ]),
          c("div", Ch, [
            E[2] || (E[2] = c("span", null, "全部曲目", -1)),
            c("span", null, A(n.value) + " 首 · 点击播放", 1)
          ]),
          c("div", Ah, [
            (y(!0), b(V, null, Me(t.value, (P) => (y(), b("button", {
              key: P.index,
              type: "button",
              "aria-pressed": s.value === P.index && r.value,
              "aria-label": `${s.value === P.index && r.value ? "暂停" : "播放"} ${P.title} - ${P.artist}`,
              style: Ne([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === P.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (D) => m(P.index)
            }, [
              c("span", Th, A(s.value === P.index && r.value ? "⏸" : "▶"), 1),
              c("span", zh, [
                c("span", Nh, A(P.title), 1),
                c("span", Ih, A(P.artist), 1)
              ]),
              c("span", Oh, A(s.value === P.index && r.value ? "暂停" : "播放"), 1)
            ], 12, Mh))), 128))
          ]),
          E[3] || (E[3] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (y(), b("div", Rh, [
          E[4] || (E[4] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          E[5] || (E[5] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          c("div", jh, A(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Dh = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: Ph
}, Fh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Lh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Fh, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Hh = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: Lh
}, Bh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Vh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Bh, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Uh = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: Vh
}, qh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Yh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", qh, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #a7f3d0;border-radius:18px;background:linear-gradient(135deg,#ecfdf5 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#047857;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #a7f3d0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口。日历与日程管理功能尚未迁移，0.1 也没有可展示的日历数据；这个页面不会编造日程，也不会读取或写入日历数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Kh = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Yh
}, Gh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Wh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Gh, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Jh = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: Wh
}, Xh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Qh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Xh, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Zh = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: Qh
}, pi = 72;
function Ns(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function eg(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ft(e, t) {
  for (const n of t) {
    const o = eg(e[n]);
    if (o) return o;
  }
  return "";
}
function Ge(e) {
  return String(e).padStart(2, "0");
}
function tg(e) {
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
function ng(e) {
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
function og(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function sg(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${Ge(t.getMonth() + 1)}-${Ge(t.getDate())} ${Ge(t.getHours())}:${Ge(t.getMinutes())}` : "";
}
function rg(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function di(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > pi ? `${n.slice(0, pi).join("")}…` : t, fullText: t };
}
function ig(e, t) {
  if (typeof e == "string") {
    const { summary: E, fullText: P } = di(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: E,
      fullText: P,
      sortMs: 0,
      order: t
    };
  }
  if (!Ns(e)) return null;
  const n = Ft(e, ["id", "messageId", "msgId"]), o = Ft(e, ["kind", "conversationKind", "type"]), s = o === "group" ? "群聊" : o === "private" ? "私聊" : "", r = Ft(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", i = Ft(e, ["sender", "senderName", "nickname", "speaker", "from"]), a = Ft(e, ["text", "content", "body", "message", "raw"]), l = tg(n), f = Ft(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), p = Ft(e, ["time", "sentTime"]), d = og(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let h = 0;
  f && (h = ng(f)), !h && d && (h = d), !h && l && (h = l.timeMs);
  let g = "";
  if (f) {
    const E = f.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(E)) {
      const D = p || (l == null ? void 0 : l.time) || rg(f);
      g = D ? `${E} ${D}` : f;
    } else
      g = p && f !== p ? `${f} ${p}` : f;
  } else l ? g = `${l.dateTime.slice(0, 10)} ${p || l.time}` : d ? g = sg(d) : p && (g = p);
  g || (g = "时间未知");
  const { summary: m, fullText: w } = di(a);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: s,
    conversation: r,
    sender: i,
    timeLabel: g,
    summary: m,
    fullText: w,
    sortMs: h,
    order: t
  };
}
function ag(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Ns(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Ns(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function lg(e, t = 50) {
  const { list: n, readable: o } = ag(e), s = n.length;
  if (!o || s === 0) return { total: s, rows: [], hasMore: !1, readable: o };
  const r = [];
  for (let l = 0; l < n.length; l++) {
    const f = ig(n[l], l);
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
const cg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, fg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, pg = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, dg = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, ug = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, hg = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, gg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, xg = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, mg = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, yg = ["title"], bg = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, vg = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, wg = {
  key: 1,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, _g = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, kg = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, $g = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Sg = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Eg = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var s, r;
      return lg((r = (s = $.state) == null ? void 0 : s.modules) == null ? void 0 : r.messages, 50);
    }), n = j(() => {
      const s = t.value;
      return s.total === 0 ? "" : s.rows.length === s.total ? "按时间倒序显示全部记录" : s.hasMore ? `按时间倒序显示最近 ${s.rows.length} 条` : `按时间倒序显示 ${s.rows.length} 条可读记录`;
    });
    function o(s) {
      return s === "群聊" ? "background:#ecfdf5;color:#047857;" : s === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (s, r) => (y(), b("div", cg, [
      c("div", fg, [
        t.value.readable && t.value.total > 0 ? (y(), b(V, { key: 0 }, [
          c("section", pg, [
            r[1] || (r[1] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
            ], -1)),
            c("div", dg, [
              c("span", ug, A(t.value.total), 1),
              r[0] || (r[0] = c("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            c("div", hg, A(n.value), 1),
            r[2] || (r[2] = c("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 本页为只读视图：不提供删除、编辑或归档操作，不会改动消息总账。 ", -1))
          ]),
          c("div", gg, [
            r[3] || (r[3] = c("span", null, "最近消息", -1)),
            c("span", null, "显示 " + A(t.value.rows.length) + " / " + A(t.value.total) + " 条", 1)
          ]),
          t.value.rows.length === 0 ? (y(), b("div", xg, [...r[4] || (r[4] = [
            c("span", {
              style: { "font-size": "26px", "line-height": "1.2" },
              "aria-hidden": "true"
            }, "🗂️", -1),
            c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无可读记录", -1),
            c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, "记录格式无法识别时不会显示，也不会被本页修改。", -1)
          ])])) : (y(), b("div", mg, [
            (y(!0), b(V, null, Me(t.value.rows, (i) => (y(), b("article", {
              key: i.key,
              title: i.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              c("div", bg, [
                i.kindLabel ? (y(), b("span", {
                  key: 0,
                  style: Ne([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, o(i.kindLabel)])
                }, A(i.kindLabel), 5)) : J("", !0),
                c("span", vg, A(i.conversation), 1),
                i.sender && i.sender !== i.conversation ? (y(), b("span", wg, "· " + A(i.sender), 1)) : J("", !0),
                c("span", _g, A(i.timeLabel), 1)
              ]),
              c("div", kg, A(i.summary), 1)
            ], 8, yg))), 128))
          ])),
          r[5] || (r[5] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 只读显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。 ", -1))
        ], 64)) : t.value.readable ? (y(), b("div", Sg, [...r[7] || (r[7] = [
          c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。本页只读，不提供删除；收到并保存消息后会自动出现。 ", -1)
        ])])) : (y(), b("div", $g, [...r[6] || (r[6] = [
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
}), Cg = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: Eg
}, rl = 1200, Eo = 20, Is = 40, Ag = "…";
function Ot(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function At(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const Mg = /^[0-9A-F]{18}$/;
function Os(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function il(e) {
  if (!e) return [];
  const t = e.modules;
  if (!Ot(t)) return [];
  const n = t.messages;
  return !Ot(n) || !Array.isArray(n.records) ? [] : n.records;
}
function Tg(e) {
  if (!Ot(e)) return null;
  const t = At(e.id);
  if (!t || !Mg.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const o = At(e.conversationName) ?? "", s = At(e.sender) ?? o, r = At(e.time) ?? "", i = typeof e.text == "string" ? e.text : "";
  return r === "" || i.trim() === "" ? null : { id: t, kind: n, conversationName: o, sender: s, time: r, text: i };
}
function ur(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.contacts;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Ot(r)) continue;
    const i = At(r.nickname) ?? At(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function hr(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.groups;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Ot(r)) continue;
    const i = At(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function al(e, t = Eo) {
  const n = il(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = Tg(i);
    a !== null && o.set(a.id, a);
  }
  if (o.size === 0) return [];
  const s = [...o.values()].sort((i, a) => i.id < a.id ? -1 : i.id > a.id ? 1 : 0), r = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return s.slice(Math.max(s.length - r, 0));
}
function ll(e) {
  const t = e == null ? void 0 : e.modules;
  if (!Ot(t)) return;
  const n = t.prompts;
  if (!Ot(n)) return;
  const o = n.referenceLimit;
  return typeof o == "number" && Number.isFinite(o) && o > 0 ? Math.floor(o) : void 0;
}
function zg(e) {
  var s, r;
  if (!e) return "none";
  const t = ((r = (s = e.settings) == null ? void 0 : s.enabledModules) == null ? void 0 : r.prompts) !== !1 ? "on" : "off", n = il(e);
  let o = "";
  for (let i = n.length - 1; i >= 0; i -= 1) {
    const a = n[i], l = Ot(a) ? At(a.id) : void 0;
    if (l) {
      o = l;
      break;
    }
  }
  return [
    t,
    n.length,
    o,
    String(ll(e) ?? ""),
    ur(e).join("|"),
    hr(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function Ng(e, t = Is) {
  const n = Os(t, Is, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const s = Array.from(o);
  return s.length <= n ? o : s.slice(0, n).join("") + Ag;
}
function ui(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const s = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${s} 等 ${t.length} 个` : `${e}：${s}`;
}
function Ig(e, t) {
  const n = Ng(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const Og = [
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
function is(e, t, n, o) {
  const s = ur(e), r = hr(e), i = [Og, ""];
  return i.push(ui("可用私聊对象（网名）", s, n)), i.push(ui("可用群聊", r, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function cl(e, t = {}) {
  const n = Os(t.maxChars, rl, 200, 2e4), o = Os(t.summaryChars, Is, 1, 500), s = t.referenceLimit ?? Eo, r = typeof s == "number" && Number.isFinite(s) ? Math.floor(s) : Eo, i = ur(e), a = hr(e), f = al(e, r).map((m) => Ig(m, o));
  let p = i.length, d = a.length, h = f.slice(), g = is(e, h, p, d);
  for (; g.length > n && h.length > 0; )
    h = h.slice(1), g = is(e, h, p, d);
  for (const m of [0.5, 0.25, 0]) {
    if (g.length <= n) break;
    p = Math.floor(i.length * m), d = Math.floor(a.length * m), g = is(e, h, p, d);
  }
  return g.length > n && (g = g.slice(0, n)), g;
}
const Co = "smallphone", Rg = {
  IN_CHAT: 1
}, jg = {
  SYSTEM: 0
}, Rs = Rg.IN_CHAT, js = 4, Ps = jg.SYSTEM, Ds = !1;
function Pg() {
  var t, n, o;
  return ((o = (n = (t = $.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function fl() {
  return ll($.state);
}
let hi = !1;
function Uo() {
  try {
    const t = Rt();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function Dg() {
  return Uo() !== null;
}
let Vt = "", sn = Co;
function pl(e, t, n) {
  const o = Pg(), s = {
    ...n,
    referenceLimit: n.referenceLimit ?? fl()
  }, r = o ? cl($.state, s) : "";
  return r === "" ? Vt === "" ? !1 : (e(t, "", Rs, js, Ds, Ps), Vt = "", !0) : r === Vt ? !1 : (e(t, r, Rs, js, Ds, Ps), Vt = r, !0);
}
let Tn = null, dl = [], Fs = {};
function ul(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : Co;
  Fs = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, sn = t, hl();
  const n = Uo();
  if (n === null)
    return hi || (hi = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Ls;
  const o = () => {
    try {
      pl(n, sn, Fs);
    } catch (s) {
      console.warn("[小手机] 刷新提示词注入失败：", s);
    }
  };
  try {
    Tn = qe(
      () => zg($.state),
      () => o(),
      { flush: "post" }
    );
  } catch (s) {
    Tn = null, console.warn("[小手机] 无法监听提示词状态变化：", s);
  }
  if (ir())
    for (const s of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        dl.push(Kt(s, () => o()));
      } catch {
      }
  return o(), Ls;
}
function Fg() {
  const e = Uo();
  if (e !== null)
    try {
      pl(e, sn, Fs);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function hl() {
  if (Tn !== null) {
    try {
      Tn();
    } catch {
    }
    Tn = null;
  }
  for (const e of dl.splice(0))
    try {
      e();
    } catch {
    }
}
function Ls() {
  hl();
  const e = Uo();
  if (e === null) {
    Vt = "", sn = Co;
    return;
  }
  try {
    Vt !== "" && e(sn, "", Rs, js, Ds, Ps);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    Vt = "", sn = Co;
  }
}
const Lg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Hg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Bg = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, Vg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Ug = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, qg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, Yg = ["aria-pressed", "disabled"], Kg = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, Gg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Wg = { style: { "font-weight": "400", color: "#94a3b8" } }, Jg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Xg = { style: { "font-weight": "400", color: "#94a3b8" } }, Qg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Zg = { style: { display: "flex", gap: "8px" } }, e1 = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, t1 = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, gi = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", xi = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", as = "font-size:12px;font-weight:600;color:#0f172a;", n1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => fl() ?? Eo), n = j(() => cl($.state, { referenceLimit: t.value })), o = j(() => al($.state, t.value).length), s = rl, r = j(() => n.value.length), i = j(() => r.value >= s), a = j(() => {
      var h, g, m;
      return ((m = (g = (h = $.state) == null ? void 0 : h.settings) == null ? void 0 : g.enabledModules) == null ? void 0 : m.prompts) !== !1;
    }), l = /* @__PURE__ */ we(!0), f = /* @__PURE__ */ we("idle");
    Do(() => {
      l.value = Dg(), ul();
    });
    function p() {
      const h = $.state;
      h && (!h.settings || typeof h.settings != "object" || ((!h.settings.enabledModules || typeof h.settings.enabledModules != "object") && (h.settings.enabledModules = {}), h.settings.enabledModules.prompts = !a.value, Fn(), Fg()));
    }
    async function d() {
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
    return qe(f, (h) => {
      h !== "idle" && setTimeout(() => {
        f.value === h && (f.value = "idle");
      }, 2e3);
    }), (h, g) => (y(), b("div", Lg, [
      c("div", Hg, [
        c("section", Bg, [
          c("div", Vg, [
            g[0] || (g[0] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            c("span", Ug, A(a.value ? "已开启" : "已关闭"), 1)
          ]),
          c("div", qg, [
            g[1] || (g[1] = c("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              c("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              c("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            c("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !oe($).state,
              style: Ne([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: p
            }, [
              c("span", {
                style: Ne([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, Yg)
          ]),
          l.value ? J("", !0) : (y(), b("div", Kg, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        c("section", { style: gi }, [
          c("div", { style: xi }, "当前提示词"),
          c("div", Gg, [
            g[2] || (g[2] = c("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            c("span", { style: as }, [
              Tt(A(o.value) + " 条", 1),
              c("span", Wg, "（上限 " + A(t.value) + "）", 1)
            ])
          ]),
          c("div", Jg, [
            g[3] || (g[3] = c("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            c("span", {
              style: Ne(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : as)
            }, [
              Tt(A(r.value) + " 字符", 1),
              c("span", Xg, "（上限 " + A(oe(s)) + "）", 1)
            ], 4)
          ]),
          c("div", Qg, [
            g[4] || (g[4] = c("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            c("span", { style: as }, A(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        c("div", Zg, [
          c("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: d
          }, A(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (y(), b("div", e1, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : J("", !0),
        c("section", { style: gi }, [
          c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: xi }, "提示词预览"),
            g[5] || (g[5] = c("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          c("pre", t1, A(n.value), 1),
          g[6] || (g[6] = c("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        g[7] || (g[7] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), o1 = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: n1
}, mi = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function gl(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function kt(e) {
  return typeof e == "string" ? e.trim() : "";
}
function s1(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function xl(e) {
  return mi[s1(e) % mi.length];
}
function ml(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function r1(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function yi(e) {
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
function bi(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function i1(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!gl(o)) continue;
    const s = kt(o.id) || `contact-${n + 1}`, r = kt(o.nickname), i = kt(o.name), a = r || i || "未命名联系人", l = r1(o.roleCode), f = [];
    i && i !== a && f.push(i), l && f.push(`角色码 ${l}`), t.push({
      key: `c-${n}-${s}`,
      id: s,
      displayName: a,
      meta: f.join(" · "),
      avatar: kt(o.avatar),
      initial: ml(a),
      tint: xl(s || a)
    });
  }
  return t;
}
function a1(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!gl(o)) continue;
    const s = kt(o.id) || `group-${n + 1}`, r = kt(o.name) || "未命名群聊", i = yi(o.mainMembers).map(bi), a = yi(o.otherMembers).map(bi);
    t.push({
      key: `g-${n}-${s}`,
      id: s,
      name: r,
      description: kt(o.description),
      members: [...i, ...a],
      avatar: kt(o.avatar),
      initial: ml(r),
      tint: xl(`group:${s || r}`)
    });
  }
  return t;
}
const l1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, c1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, f1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, p1 = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, d1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, u1 = ["src"], h1 = { style: { "min-width": "0", flex: "1 1 auto" } }, g1 = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, x1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, m1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, y1 = ["aria-pressed", "aria-label", "onClick"], b1 = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, v1 = ["src", "onError"], w1 = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, _1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, k1 = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, $1 = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, S1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, E1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, C1 = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, A1 = { style: { display: "flex", "align-items": "center", gap: "10px" } }, M1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, T1 = ["src", "onError"], z1 = { style: { "min-width": "0", flex: "1 1 auto" } }, N1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, I1 = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, O1 = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, R1 = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, j1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, P1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var p, d;
      return i1((d = (p = $.state) == null ? void 0 : p.profile) == null ? void 0 : d.contacts);
    }), n = j(() => {
      var p, d;
      return a1((d = (p = $.state) == null ? void 0 : p.profile) == null ? void 0 : d.groups);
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
    return qe(t, (p) => {
      r.value && !p.some((d) => d.key === r.value) && (r.value = null);
    }), (p, d) => (y(), b("div", l1, [
      c("div", c1, [
        c("div", f1, [
          d[1] || (d[1] = c("span", null, "角色卡联系人", -1)),
          c("span", null, "联系人 " + A(t.value.length) + " · 群聊 " + A(n.value.length), 1)
        ]),
        i.value ? (y(), b("section", p1, [
          c("span", d1, [
            i.value.avatar && !s.value[i.value.key] ? (y(), b("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: d[0] || (d[0] = (h) => a(i.value.key))
            }, null, 40, u1)) : (y(), b("span", {
              key: 1,
              style: Ne([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, A(i.value.initial), 5))
          ]),
          c("div", h1, [
            d[2] || (d[2] = c("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            c("div", g1, A(i.value.displayName), 1),
            d[3] || (d[3] = c("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          c("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : J("", !0),
        c("div", x1, [
          d[4] || (d[4] = c("span", null, "联系人", -1)),
          c("span", null, A(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (y(), b("div", m1, [
          (y(!0), b(V, null, Me(t.value, (h) => (y(), b("button", {
            key: h.key,
            type: "button",
            "aria-pressed": r.value === h.key,
            "aria-label": `${h.displayName}：查看通话提示`,
            style: Ne([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === h.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (g) => l(h)
          }, [
            c("span", b1, [
              h.avatar && !s.value[h.key] ? (y(), b("img", {
                key: 0,
                src: h.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (g) => a(h.key)
              }, null, 40, v1)) : (y(), b("span", {
                key: 1,
                style: Ne([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, A(h.initial), 5))
            ]),
            c("span", w1, [
              c("span", _1, A(h.displayName), 1),
              h.meta ? (y(), b("span", k1, A(h.meta), 1)) : J("", !0)
            ]),
            d[5] || (d[5] = c("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, y1))), 128))
        ])) : (y(), b("div", $1, [
          d[6] || (d[6] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          d[7] || (d[7] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          c("div", S1, A(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        c("div", E1, [
          d[8] || (d[8] = c("span", null, "群聊", -1)),
          c("span", null, A(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (y(), b("div", C1, [
          (y(!0), b(V, null, Me(n.value, (h) => (y(), b("article", {
            key: h.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", A1, [
              c("span", M1, [
                h.avatar && !s.value[h.key] ? (y(), b("img", {
                  key: 0,
                  src: h.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (g) => a(h.key)
                }, null, 40, T1)) : (y(), b("span", {
                  key: 1,
                  style: Ne([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, A(h.initial), 5))
              ]),
              c("div", z1, [
                c("div", N1, A(h.name), 1),
                h.description ? (y(), b("div", I1, A(h.description), 1)) : J("", !0)
              ]),
              d[9] || (d[9] = c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            h.members.length > 0 ? (y(), b("div", O1, [
              d[10] || (d[10] = c("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              Tt(" " + A(h.members.join("、")), 1)
            ])) : J("", !0)
          ]))), 128))
        ])) : (y(), b("div", R1, [
          d[11] || (d[11] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          d[12] || (d[12] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          c("div", j1, A(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        d[13] || (d[13] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), D1 = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: P1
}, F1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, L1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", F1, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), H1 = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: L1
}, B1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, V1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", B1, [...n[0] || (n[0] = [
      De('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), U1 = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: V1
}, q1 = "0.1.1", Y1 = {
  version: q1
}, vi = Y1.version, K1 = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, G1 = { class: "old-header settings-header" }, W1 = { class: "settings-scroll" }, J1 = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, X1 = { class: "settings-card" }, Q1 = ["data-stat-key"], Z1 = { class: "settings-row-text" }, ex = { class: "settings-row-title" }, tx = { class: "settings-row-sub" }, nx = {
  class: "settings-section",
  "aria-label": "模块开关"
}, ox = { class: "settings-section-title" }, sx = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, rx = ["data-module-id"], ix = { class: "settings-row-text" }, ax = { class: "settings-row-title" }, lx = { class: "toggle-switch" }, cx = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], fx = { class: "settings-footer" }, px = ["data-version"], dx = /* @__PURE__ */ he({
  __name: "SettingsApp",
  setup(e) {
    const t = j(
      () => {
        var a, l;
        return ((l = (a = $.state) == null ? void 0 : a.settings) == null ? void 0 : l.enabledModules) ?? {};
      }
    ), n = j(
      () => An.filter((a) => t.value[a.id] !== !1).length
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
      (!f.settings || typeof f.settings != "object") && (f.settings = { enabledModules: {} }), (!f.settings.enabledModules || typeof f.settings.enabledModules != "object") && (f.settings.enabledModules = {}), f.settings.enabledModules[a] = d, Fn();
    }
    return (a, l) => (y(), b("div", K1, [
      c("header", G1, [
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
      c("div", W1, [
        c("section", J1, [
          c("div", X1, [
            (y(!0), b(V, null, Me(s.value.profileRows, (f) => (y(), b("div", {
              key: f.key,
              class: "settings-row",
              "data-stat-key": f.key
            }, [
              c("span", {
                class: _e(["settings-row-icon", "settings-row-icon--" + f.tone]),
                "aria-hidden": "true"
              }, A(f.icon), 3),
              c("span", Z1, [
                c("span", ex, A(f.title), 1),
                c("span", tx, A(f.sub), 1)
              ])
            ], 8, Q1))), 128))
          ]),
          l[4] || (l[4] = c("p", { class: "settings-tip" }, "以上为角色卡内置角色 / 头像 / 背景 / 字体 / 音乐 / 表情包素材的只读统计，不在这里修改。", -1))
        ]),
        c("section", nx, [
          c("h3", ox, [
            l[5] || (l[5] = Tt("模块开关 ", -1)),
            c("small", null, "已开启 " + A(n.value) + " / " + A(oe(An).length), 1)
          ]),
          c("div", sx, [
            (y(!0), b(V, null, Me(oe(An), (f) => (y(), b("label", {
              key: f.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": f.id
            }, [
              c("span", {
                class: _e(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + f.order % 5]),
                "aria-hidden": "true"
              }, A(f.icon), 3),
              c("span", ix, [
                c("span", ax, A(f.title), 1),
                l[6] || (l[6] = c("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              c("span", lx, [
                c("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + f.id,
                  "data-module-id": f.id,
                  checked: r(f.id),
                  "aria-label": "在首页显示" + f.title,
                  onChange: (p) => i(f.id, p)
                }, null, 40, cx),
                l[7] || (l[7] = c("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  c("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, rx))), 128))
          ]),
          l[8] || (l[8] = c("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        c("footer", fx, [
          c("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": oe(vi)
          }, "小手机 " + A(oe(vi)), 9, px),
          l[9] || (l[9] = c("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), ux = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: dx,
  chrome: "none"
}, wi = {
  messages: Uu,
  forum: Ku,
  dynamic: Ju,
  map: xh,
  music: Dh,
  live: Hh,
  camera: Uh,
  calendar: Kh,
  diary: Jh,
  utility: Zh,
  "message-manager": Cg,
  prompts: o1,
  phone: D1,
  email: H1,
  browser: U1,
  settings: ux
};
function _i(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function hx(e, t) {
  if (_i(t)) {
    const n = t;
    return _i(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => vf("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const yl = An.map((e) => {
  var t;
  return {
    ...e,
    component: hx(e.id, wi[e.id]),
    chrome: (t = wi[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), gx = ["width", "height"], xx = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, mx = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, yx = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, bx = {
  key: 16,
  x: "4",
  y: "4",
  width: "16",
  height: "16",
  rx: "4"
}, ki = /* @__PURE__ */ he({
  __name: "AppIcon",
  props: {
    id: {},
    size: {}
  },
  setup(e) {
    const t = e, n = j(() => t.size ?? 26);
    return (o, s) => (y(), b("svg", {
      class: "sp-app-svg",
      width: n.value,
      height: n.value,
      viewBox: "0 0 24 24",
      fill: "currentColor",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      e.id === "messages" ? (y(), b(V, { key: 0 }, [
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
      ], 64)) : e.id === "forum" ? (y(), b(V, { key: 1 }, [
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
      ], 64)) : e.id === "dynamic" ? (y(), b(V, { key: 2 }, [
        s[8] || (s[8] = c("circle", {
          cx: "6",
          cy: "17.6",
          r: "2"
        }, null, -1)),
        s[9] || (s[9] = c("path", { d: "M4 10.6a9.4 9.4 0 0 1 9.4 9.4h-2.7A6.7 6.7 0 0 0 4 13.3z" }, null, -1)),
        s[10] || (s[10] = c("path", { d: "M4 4.8C13 4.8 19.6 11 19.8 19.6h-2.7C16.8 12.4 11.5 7.5 4 7.5z" }, null, -1))
      ], 64)) : e.id === "map" ? (y(), b("path", xx)) : e.id === "music" ? (y(), b("path", mx)) : e.id === "live" ? (y(), b(V, { key: 5 }, [
        s[11] || (s[11] = c("rect", {
          x: "2",
          y: "6",
          width: "13.4",
          height: "12",
          rx: "2.6"
        }, null, -1)),
        s[12] || (s[12] = c("path", { d: "M16.2 10.2 22 7v10l-5.8-3.2z" }, null, -1))
      ], 64)) : e.id === "camera" ? (y(), b(V, { key: 6 }, [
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
      ], 64)) : e.id === "calendar" ? (y(), b(V, { key: 7 }, [
        s[16] || (s[16] = De('<rect x="3" y="4.6" width="18" height="16.4" rx="2.4"></rect><path d="M7 2.4v4.2M17 2.4v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"></path><rect x="5.6" y="7.4" width="12.8" height="3.1" rx="1" fill="rgba(0,0,0,.32)"></rect><g fill="rgba(0,0,0,.32)"><rect x="6.4" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="15" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="6.4" y="16.1" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="16.1" width="2.6" height="2.4" rx=".5"></rect></g>', 4))
      ], 64)) : e.id === "diary" ? (y(), b(V, { key: 8 }, [
        s[17] || (s[17] = De('<path d="M5 3.2h12.2A1.8 1.8 0 0 1 19 5v15.8H6.8A1.8 1.8 0 0 1 5 19z"></path><path d="M3.8 4.4h1.6v16h-1.6z" fill="rgba(0,0,0,.28)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.1" y="7.6" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="10.7" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="13.8" width="5.6" height="1.4" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "utility" ? (y(), b(V, { key: 9 }, [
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
      ], 64)) : e.id === "message-manager" ? (y(), b(V, { key: 10 }, [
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
      ], 64)) : e.id === "prompts" ? (y(), b(V, { key: 11 }, [
        s[25] || (s[25] = De('<path d="M6 2.6h8.1l4.9 4.9v13.9H6z"></path><path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.6" y="11.2" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="14.4" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "phone" ? (y(), b("path", yx)) : e.id === "email" ? (y(), b(V, { key: 13 }, [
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
      ], 64)) : e.id === "browser" ? (y(), b(V, { key: 14 }, [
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
      ], 64)) : e.id === "settings" ? (y(), b(V, { key: 15 }, [
        s[31] || (s[31] = c("path", { d: "M10.3 2.3h3.4l.6 2.5c.5.15.95.35 1.4.6l2.35-1.05 2.4 2.4-1.05 2.35c.25.45.45.9.6 1.4l2.5.6v3.4l-2.5.6c-.15.5-.35.95-.6 1.4l1.05 2.35-2.4 2.4-2.35-1.05c-.45.25-.9.45-1.4.6l-.6 2.5h-3.4l-.6-2.5c-.5-.15-.95-.35-1.4-.6l-2.35 1.05-2.4-2.4 1.05-2.35c-.25-.45-.45-.9-.6-1.4l-2.5-.6v-3.4l2.5-.6c.15-.5.35-.95.6-1.4L4.15 6.75l2.4-2.4 2.35 1.05c.45-.25.9-.45 1.4-.6z" }, null, -1)),
        s[32] || (s[32] = c("circle", {
          cx: "12",
          cy: "12",
          r: "3.4",
          fill: "rgba(0,0,0,.34)"
        }, null, -1))
      ], 64)) : (y(), b("rect", bx))
    ], 8, gx));
  }
});
function bl() {
  const e = /* @__PURE__ */ we(/* @__PURE__ */ new Date());
  let t = null;
  return Do(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), Bn(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function vl(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const vx = { class: "home-scroll" }, wx = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, _x = { class: "home-widget home-widget--clock" }, kx = { class: "widget-clock-time" }, $x = { class: "widget-clock-date" }, Sx = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, Ex = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], Cx = { class: "app-icon" }, Ax = ["aria-label"], Mx = { class: "app-title sp-app-title" }, Tx = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, zx = { class: "home-bottom" }, Nx = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, Ix = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], Ox = { class: "app-icon" }, Rx = ["aria-label"], jx = { class: "app-title sp-app-title" }, Px = /* @__PURE__ */ he({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = bl(), o = j(() => vl(n.value)), s = j(() => {
      const h = n.value;
      return `${h.getFullYear()}年${h.getMonth() + 1}月${h.getDate()}日`;
    }), r = j(() => {
      var g, m;
      const h = ((m = (g = $.state) == null ? void 0 : g.settings) == null ? void 0 : m.enabledModules) ?? {};
      return [...yl].filter((w) => h[w.id] !== !1).sort((w, E) => w.order - E.order);
    }), i = j(() => r.value.filter((h) => !t.includes(h.id))), a = j(() => r.value.filter((h) => t.includes(h.id))), l = j(() => {
      var h, g, m;
      return ((m = (g = (h = $.state) == null ? void 0 : h.settings) == null ? void 0 : g.enabledModules) == null ? void 0 : m.settings) === !1;
    }), f = j(() => {
      var m, w;
      const h = (m = $.state) == null ? void 0 : m.modules, g = (w = h == null ? void 0 : h.messages) == null ? void 0 : w.records;
      return Array.isArray(g) ? g.filter((E) => E && typeof E == "object" && E.unread === !0).length : 0;
    }), p = j(() => {
      var h, g;
      return ((g = (h = $.state) == null ? void 0 : h.profile.user) == null ? void 0 : g.phoneBg) ?? "";
    }), d = j(
      () => p.value ? { backgroundImage: `url("${p.value.replace(/"/g, "%22")}")` } : {}
    );
    return (h, g) => (y(), b("div", {
      class: _e(["home-screen sp-home", { "home-screen--wallpaper": p.value !== "" }]),
      "data-sp-test": "home",
      style: Ne(d.value)
    }, [
      c("div", vx, [
        c("div", wx, [
          c("div", _x, [
            c("div", kx, A(o.value), 1),
            c("div", $x, A(s.value), 1)
          ]),
          g[2] || (g[2] = c("div", { class: "home-widget home-widget--weather" }, [
            c("div", { class: "widget-weather-temp" }, "20°C"),
            c("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (y(), b("div", Sx, [
          (y(!0), b(V, null, Me(i.value, (m) => (y(), b("button", {
            key: m.id,
            type: "button",
            role: "listitem",
            class: "app-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (w) => oe(eo)(m.id)
          }, [
            c("span", Cx, [
              ye(ki, {
                id: m.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            m.id === "messages" && f.value > 0 ? (y(), b("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, A(f.value > 99 ? "99+" : f.value), 9, Ax)) : J("", !0),
            c("span", Mx, A(m.title), 1)
          ], 8, Ex))), 128))
        ])) : (y(), b("div", Tx, [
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
            onClick: g[0] || (g[0] = (m) => oe(eo)("settings"))
          }, "重新打开设置")
        ]))
      ]),
      c("div", zx, [
        l.value ? (y(), b("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: g[1] || (g[1] = (m) => oe(eo)("settings"))
        }, "⚙ 重新打开设置")) : J("", !0),
        a.value.length > 0 ? (y(), b("nav", Nx, [
          (y(!0), b(V, null, Me(a.value, (m) => (y(), b("button", {
            key: m.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (w) => oe(eo)(m.id)
          }, [
            c("span", Ox, [
              ye(ki, {
                id: m.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            m.id === "messages" && f.value > 0 ? (y(), b("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, A(f.value > 99 ? "99+" : f.value), 9, Rx)) : J("", !0),
            c("span", jx, A(m.title), 1)
          ], 8, Ix))), 128))
        ])) : J("", !0),
        g[6] || (g[6] = c("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), Dx = ["data-module-id"], Fx = {
  key: 0,
  class: "old-header module-header"
}, Lx = { class: "header-title sp-module-title-text" }, Hx = ["data-module-id"], Bx = /* @__PURE__ */ he({
  __name: "ModuleHost",
  props: {
    module: {}
  },
  setup(e) {
    return (t, n) => (y(), b("div", {
      class: _e(["sp-module module-view", { "module-view--own": e.module.chrome === "none" }]),
      "data-module-id": e.module.id,
      "data-sp-test": "module-view"
    }, [
      e.module.chrome !== "none" ? (y(), b("header", Fx, [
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
        c("h1", Lx, A(e.module.title), 1),
        n[2] || (n[2] = c("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : J("", !0),
      c("div", {
        class: _e(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (y(), It(zc(e.module.component), {
          key: e.module.id
        }))
      ], 10, Hx)
    ], 10, Dx));
  }
}), Vx = { class: "phone-container" }, Ux = { class: "phone-frame" }, qx = { class: "phone-screen sp-screen" }, Yx = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, Kx = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, Gx = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, Wx = { class: "sp-banner-text" }, Jx = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, Xx = { class: "sp-banner-text" }, Qx = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, Zx = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, em = /* @__PURE__ */ he({
  __name: "PhoneShell",
  setup(e) {
    const t = bl(), n = j(() => vl(t.value)), o = j(() => {
      if (!$.state) return null;
      const h = $.activeModule;
      return h ? yl.find((g) => g.id === h) ?? null : null;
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
    return (h, g) => (y(), b("div", {
      class: "phone-wrapper sp-phone",
      "data-sp-test": "phone",
      role: "dialog",
      "aria-label": "小手机",
      style: Ne(d.value)
    }, [
      c("div", Vx, [
        c("div", Ux, [
          g[6] || (g[6] = c("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            c("span", { class: "phone-speaker" }),
            c("span", { class: "phone-camera" })
          ], -1)),
          c("div", qx, [
            c("header", Yx, [
              c("span", Kx, A(n.value), 1),
              g[1] || (g[1] = De('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            oe($).error ? (y(), b("div", Gx, [
              g[2] || (g[2] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              c("span", Wx, A(oe($).error), 1)
            ])) : J("", !0),
            oe($).saveError ? (y(), b("div", Jx, [
              g[3] || (g[3] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              c("span", Xx, "保存失败：" + A(oe($).saveError), 1)
            ])) : J("", !0),
            c("div", {
              class: _e(["sp-body", { "sp-body--own-chrome": s.value }])
            }, [
              o.value ? (y(), It(Bx, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : oe($).state ? (y(), It(Px, { key: 1 })) : oe($).ready ? (y(), b("div", Zx, [...g[5] || (g[5] = [
                c("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                c("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (y(), b("div", Qx, [...g[4] || (g[4] = [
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
        (...m) => oe(ei) && oe(ei)(...m))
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
}), tm = /* @__PURE__ */ he({
  __name: "App",
  setup(e) {
    return qe(
      () => $.state,
      (t, n) => {
        t !== n && Za();
      }
    ), (t, n) => oe($).visible ? (y(), It(em, { key: 0 })) : (y(), It(md, { key: 1 }));
  }
}), nm = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.sp-fab-badge{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff3b30;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #b41e1466}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-badge{position:absolute;top:-4px;left:calc(50% + 13px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 1px 4px #b41e1466;pointer-events:none;z-index:2}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .conv-unread-badge{position:absolute;right:12px;bottom:12px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#5b7cfa;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #4664e659}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-status--sent{color:#1f9d55}.phone-wrapper .msg-recall{margin-top:4px;padding:1px 9px;border:1px solid rgba(91,124,250,.45);border-radius:9px;background:#fffc;color:#4f6ef0;font-family:inherit;font-size:10px;line-height:1.55;cursor:pointer;transition:background .15s ease}.phone-wrapper .msg-recall:hover{background:#eef3ff}.phone-wrapper .msg-recall:active{transform:scale(.95)}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-status--sent{color:#15803d}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', om = "phone_chat_custom_css", Hs = "smallphone-legacy-font", Bs = "smallphone-legacy-chat-css", $i = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let co = "", fo = "", wl = [];
function sm() {
  var i;
  if (typeof document > "u") return;
  const e = $.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, s = (o == null ? void 0 : o.url) ?? "";
  let r = document.getElementById(Hs);
  if (s === "") {
    r && r.remove(), co = "", document.documentElement.style.setProperty("--phone-user-font", $i);
    return;
  }
  (co !== s || r === null) && (r == null || r.remove(), r = document.createElement("link"), r.id = Hs, r.rel = "stylesheet", r.href = s, r.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(r), co = s), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${$i}`);
}
function rm() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(om);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(Bs);
  if (e.trim() === "") {
    t && t.remove(), fo = "";
    return;
  }
  fo === e && t || (t || (t = document.createElement("style"), t.id = Bs, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, fo = e);
}
function Ao() {
  try {
    sm(), rm();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function Si() {
  Vs(), Ao();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      wl.push(Kt(e, () => Ao()));
    } catch {
    }
  return Vs;
}
function Vs() {
  var e, t;
  for (const n of wl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Hs)) == null || e.remove(), (t = document.getElementById(Bs)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), co = "", fo = "");
}
const Ei = "smallphone-root", im = 100, nn = globalThis;
let Ut = !1, Us = null;
function am(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function lm() {
  for (; !Ut; ) {
    if (ir()) return !0;
    await am(im);
  }
  return !1;
}
async function cm() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function gr() {
  if (Ut) return;
  Ut = !0, typeof window < "u" && window.removeEventListener("pagehide", _l);
  const e = Us;
  Us = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  nn.__smallphone2Dispose === gr && delete nn.__smallphone2Dispose;
}
function _l() {
  gr();
}
async function fm() {
  var d;
  if (await cm(), !await lm() || Ut || typeof document > "u" || !document.body) return;
  (d = document.getElementById(Ei)) == null || d.remove();
  const t = document.createElement("div");
  t.id = Ei, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = nm, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const s = Gf(tm);
  s.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, s.mount(o);
  let r = null, i = null, a = null, l = null;
  const f = [], p = () => {
    if (Ut) return;
    const h = () => {
      var E;
      if (Ut) return;
      const g = Dn(), m = (g == null ? void 0 : g.avatar) ?? null, w = ((E = $.character) == null ? void 0 : E.avatar) ?? null;
      m !== w && Ka(g).then(() => {
        Ut || Es();
      }).catch((P) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", P);
      });
    };
    for (const g of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(Kt(g, h));
      } catch (m) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${g}：`, m);
      }
    Es(), r = nd();
    try {
      a = ul();
    } catch (g) {
      console.warn("[小手机] 安装提示词注入失败：", g);
    }
  };
  i = hd(), Ya().then(() => {
    Si(), Ao(), l = qe(
      () => {
        var h, g;
        return [$.state, (g = (h = $.state) == null ? void 0 : h.profile.user) == null ? void 0 : g.font];
      },
      () => Ao(),
      { flush: "post" }
    ), p();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h);
    try {
      Si();
    } catch {
    }
    p();
  }), Us = () => {
    r == null || r(), r = null, i == null || i(), i = null, l == null || l(), l = null;
    try {
      Ls(), a = null;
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
      Bo();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    wp();
    try {
      Vs();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var Ci;
if (typeof document < "u" && typeof window < "u") {
  try {
    (Ci = nn.__smallphone2Dispose) == null || Ci.call(nn);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  nn.__smallphone2Dispose = gr, window.addEventListener("pagehide", _l), fm();
}
