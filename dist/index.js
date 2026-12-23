const Jt = globalThis;
typeof Jt.process > "u" ? Jt.process = { env: { NODE_ENV: "production" } } : Jt.process.env === void 0 ? Jt.process.env = { NODE_ENV: "production" } : Jt.process.env.NODE_ENV === void 0 && (Jt.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Ps(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ce = {}, Ft = [], ct = () => {
}, bi = () => !1, $o = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), So = (e) => e.startsWith("onUpdate:"), _e = Object.assign, Ds = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, xl = Object.prototype.hasOwnProperty, Z = (e, t) => xl.call(e, t), U = Array.isArray, Ct = (e) => cn(e) === "[object Map]", ao = (e) => cn(e) === "[object Set]", pr = (e) => cn(e) === "[object Date]", K = (e) => typeof e == "function", ge = (e) => typeof e == "string", ft = (e) => typeof e == "symbol", se = (e) => e !== null && typeof e == "object", vi = (e) => (se(e) || K(e)) && K(e.then) && K(e.catch), wi = Object.prototype.toString, cn = (e) => wi.call(e), ml = (e) => cn(e).slice(8, -1), _i = (e) => cn(e) === "[object Object]", Ls = (e) => ge(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, bn = /* @__PURE__ */ Ps(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), yl = 1e4, Eo = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > yl && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, bl = /-\w/g, je = /* @__PURE__ */ Eo((e) => e.replace(bl, (t) => t.slice(1).toUpperCase())), vl = /\B([A-Z])/g, Kt = /* @__PURE__ */ Eo(
  (e) => e.replace(vl, "-$1").toLowerCase()
), Ao = /* @__PURE__ */ Eo((e) => e.charAt(0).toUpperCase() + e.slice(1)), Fo = /* @__PURE__ */ Eo((e) => e ? `on${Ao(e)}` : ""), lt = (e, t) => !Object.is(e, t), eo = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, ki = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, Fs = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let dr;
const Co = () => dr || (dr = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function ze(e) {
  if (U(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = ge(o) ? $l(o) : ze(o);
      if (s)
        for (const r in s)
          t[r] = s[r];
    }
    return t;
  } else if (ge(e) || se(e))
    return e;
}
const wl = /;(?![^(]*\))/g, _l = /:([^]+)/, kl = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function $l(e) {
  const t = {};
  return e.replace(kl, (n) => n.startsWith("/*") ? "" : n).split(wl).forEach((n) => {
    if (n) {
      const o = n.split(_l);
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
const Sl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", El = /* @__PURE__ */ Ps(Sl);
function $i(e) {
  return !!e || e === "";
}
function Al(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = Mo(e[s], t[s], n);
  return o;
}
function ur(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), s = new Uint8Array(o.length);
  for (const r of e) {
    let i = -1;
    for (let a = 0; a < o.length; a++)
      if (!s[a] && Mo(r, o[a], n)) {
        i = a;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function Cl(e, t, n) {
  let o = Ct(e), s = Ct(t);
  if (o || s || (o = ao(e), s = ao(t), o || s))
    return o && s ? ur(e, t, n) : !1;
  const r = Object.keys(e).length, i = Object.keys(t).length;
  if (r !== i)
    return !1;
  for (const a in e) {
    const l = Z(e, a), c = Z(t, a);
    if (l && !c || !l && c || !Mo(e[a], t[a], n))
      return !1;
  }
  return gr(e) === gr(t);
}
function hr(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, r] = n;
  if (s.has(e) || r.has(t))
    return s.get(e) === t && r.get(t) === e;
  s.set(e, t), r.set(t, e);
  const i = o(e, t, n);
  return s.delete(e), r.delete(t), i;
}
function Mo(e, t, n) {
  if (e === t) return !0;
  let o = pr(e), s = pr(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = ft(e), s = ft(t), o || s ? e === t : (o = U(e), s = U(t), o || s ? o && s ? hr(e, t, n, Al) : !1 : (o = se(e), s = se(t), o || s ? !o || !s ? !1 : hr(e, t, n, Cl) : String(e) === String(t))));
}
function gr(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? cn(e) : String(e);
}
const Si = (e) => !!(e && e.__v_isRef === !0), A = (e) => ge(e) ? e : e == null ? "" : U(e) || se(e) && (e.toString === wi || !K(e.toString)) ? Si(e) ? A(e.value) : JSON.stringify(e, Ei, 2) : String(e), Ei = (e, t) => Si(t) ? Ei(e, t.value) : Ct(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], r) => (n[Ho(o, r) + " =>"] = s, n),
    {}
  )
} : ao(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Ho(n))
} : ft(t) ? Ho(t) : se(t) && !U(t) && !_i(t) ? String(t) : t, Ho = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    ft(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ve;
class Ai {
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
function Ci() {
  return ve;
}
function Ml(e, t = !1) {
  ve && (ve.active ? ve.cleanups.push(e) : e());
}
let pe;
const Bo = /* @__PURE__ */ new WeakSet();
class Mi {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ve && (ve.active ? ve.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Bo.has(this) && (Bo.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || zi(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, xr(this), Ni(this);
    const t = pe, n = Xe;
    pe = this, Xe = !0;
    try {
      return this.fn();
    } finally {
      Ii(this), pe = t, Xe = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        Vs(t);
      this.deps = this.depsTail = void 0, xr(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Bo.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ss(this) && this.run();
  }
  get dirty() {
    return ss(this);
  }
}
let Ti = 0, vn, wn;
function zi(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = wn, wn = e;
    return;
  }
  e.next = vn, vn = e;
}
function Hs() {
  Ti++;
}
function Bs() {
  if (--Ti > 0)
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
function Ni(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ii(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), Vs(o), Tl(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function ss(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Ri(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Ri(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Nn) || (e.globalVersion = Nn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ss(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = pe, o = Xe;
  pe = e, Xe = !0;
  try {
    Ni(e);
    const s = e.fn(e._value);
    (t.version === 0 || lt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    pe = n, Xe = o, Ii(e), e.flags &= -3;
  }
}
function Vs(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let r = n.computed.deps; r; r = r.nextDep)
      Vs(r, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Tl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let Xe = !0;
const Oi = [];
function pt() {
  Oi.push(Xe), Xe = !1;
}
function dt() {
  const e = Oi.pop();
  Xe = e === void 0 ? !0 : e;
}
function xr(e) {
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
class zl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class Us {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!pe || !Xe || pe === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== pe)
      n = this.activeLink = new zl(pe, this), pe.deps ? (n.prevDep = pe.depsTail, pe.depsTail.nextDep = n, pe.depsTail = n) : pe.deps = pe.depsTail = n, ji(n);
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
    Hs();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Bs();
    }
  }
}
function ji(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        ji(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const rs = /* @__PURE__ */ new WeakMap(), Vt = /* @__PURE__ */ Symbol(
  ""
), is = /* @__PURE__ */ Symbol(
  ""
), on = /* @__PURE__ */ Symbol(
  ""
);
function Ae(e, t, n) {
  if (Xe && pe) {
    let o = rs.get(e);
    o || rs.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new Us()), s.map = o, s.key = n), s.track();
  }
}
function bt(e, t, n, o, s, r) {
  const i = rs.get(e);
  if (!i) {
    Nn++;
    return;
  }
  const a = (l) => {
    l && l.trigger();
  };
  if (Hs(), t === "clear")
    i.forEach(a);
  else {
    const l = U(e), c = l && Ls(n);
    if (l && n === "length") {
      const p = Number(o);
      i.forEach((d, h) => {
        (h === "length" || h === on || !ft(h) && h >= p) && a(d);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), c && a(i.get(on)), t) {
        case "add":
          l ? c && a(i.get("length")) : (a(i.get(Vt)), Ct(e) && a(i.get(is)));
          break;
        case "delete":
          l || (a(i.get(Vt)), Ct(e) && a(i.get(is)));
          break;
        case "set":
          Ct(e) && a(i.get(Vt));
          break;
      }
  }
  Bs();
}
function Xt(e) {
  const t = /* @__PURE__ */ X(e);
  return t === e || (Ae(t, "iterate", on), /* @__PURE__ */ Be(e)) ? t : /* @__PURE__ */ Qe(e) ? /* @__PURE__ */ _t(e) ? t.map((n) => zt(Ue(n))) : t.map(zt) : t.map(Ue);
}
function To(e) {
  return Ae(e = /* @__PURE__ */ X(e), "iterate", on), e;
}
const Nl = (e) => zt(Ue(e));
function yt(e) {
  return /* @__PURE__ */ Qe(e) ? /* @__PURE__ */ _t(e) ? Nl : zt : Ue;
}
const Il = {
  __proto__: null,
  [Symbol.iterator]() {
    return Vo(this, Symbol.iterator, yt(this));
  },
  concat(...e) {
    return Xt(this).concat(
      ...e.map((t) => U(t) ? Xt(t) : t)
    );
  },
  entries() {
    const e = yt(this);
    return Vo(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return xt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return xt(
      this,
      "filter",
      e,
      t,
      (n) => n.map(yt(this)),
      arguments
    );
  },
  find(e, t) {
    return xt(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => yt(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return xt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return xt(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => yt(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return xt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return xt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Uo(this, "includes", e);
  },
  indexOf(...e) {
    return Uo(this, "indexOf", e);
  },
  join(e) {
    return Xt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Uo(this, "lastIndexOf", e);
  },
  map(e, t) {
    return xt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return un(this, "pop");
  },
  push(...e) {
    return un(this, "push", e);
  },
  reduce(e, ...t) {
    return yr(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return yr(this, "reduceRight", e, t);
  },
  shift() {
    return un(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return xt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return un(this, "splice", e);
  },
  toReversed() {
    return Xt(this).toReversed();
  },
  toSorted(e) {
    return Xt(this).toSorted(e);
  },
  toSpliced(...e) {
    return Xt(this).toSpliced(...e);
  },
  unshift(...e) {
    return un(this, "unshift", e);
  },
  values() {
    return Vo(this, "values", yt(this));
  }
};
function Vo(e, t, n) {
  const o = To(e), s = o[t], r = s.call(o);
  if (o !== e && !/* @__PURE__ */ Be(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(r));
      return i.next = () => mr(r.next(), n), s !== Pi[t] && Object.defineProperties(i, {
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
    r._next = r.next, r.next = () => mr(r._next(), n);
  }
  return r;
}
function mr(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Pi = Array.prototype;
function xt(e, t, n, o, s, r) {
  const i = To(e), a = i !== e && !/* @__PURE__ */ Be(e), l = i[t];
  if (l !== Pi[t]) {
    const d = l.apply(e, r);
    return a ? Ue(d) : d;
  }
  let c = n;
  if (i !== e)
    if (a) {
      const d = yt(e);
      c = function(h, x) {
        return n.call(this, d(h), x, e);
      };
    } else n.length > 2 && (c = function(d, h) {
      return n.call(this, d, h, e);
    });
  const p = l.call(i, c, o);
  return a && s ? s(p) : p;
}
function yr(e, t, n, o) {
  const s = To(e), r = s !== e && !/* @__PURE__ */ Be(e);
  let i = n, a = !1;
  if (s !== e)
    if (r) {
      const c = yt(e);
      a = o.length === 0, i = function(p, d, h) {
        return a && (a = !1, p = c(p)), n.call(this, p, c(d), h, e);
      };
    } else n.length > 3 && (i = function(c, p, d) {
      return n.call(this, c, p, d, e);
    });
  const l = s[t](i, ...o);
  return a ? yt(e)(l) : l;
}
function Uo(e, t, n) {
  const o = /* @__PURE__ */ X(e);
  Ae(o, "iterate", on);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ Ks(n[0]) ? (n[0] = /* @__PURE__ */ X(n[0]), o[t](...n)) : s;
}
function un(e, t, n = []) {
  pt(), Hs();
  const o = (/* @__PURE__ */ X(e))[t].apply(e, n);
  return Bs(), dt(), o;
}
const Rl = /* @__PURE__ */ Ps("__proto__,__v_isRef,__isVue"), Di = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(ft)
);
function Ol(e) {
  ft(e) || (e = String(e));
  const t = /* @__PURE__ */ X(this);
  return Ae(t, "has", e), t.hasOwnProperty(e);
}
class Li {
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
      return o === (s ? r ? ql : Vi : r ? Bi : Hi).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = U(t);
    if (!s) {
      let l;
      if (i && (l = Il[n]))
        return l;
      if (n === "hasOwnProperty")
        return Ol;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Me(t) ? t : o
    );
    if ((ft(n) ? Di.has(n) : Rl(n)) || (s || Ae(t, "get", n), r))
      return a;
    if (/* @__PURE__ */ Me(a)) {
      const l = i && Ls(n) ? a : a.value;
      return s && se(l) ? /* @__PURE__ */ ls(l) : l;
    }
    return se(a) ? s ? /* @__PURE__ */ ls(a) : /* @__PURE__ */ Fn(a) : a;
  }
}
class Fi extends Li {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let r = t[n];
    const i = U(t) && Ls(n);
    if (!this._isShallow) {
      const c = /* @__PURE__ */ Qe(r);
      if (!/* @__PURE__ */ Be(o) && !/* @__PURE__ */ Qe(o) && (r = /* @__PURE__ */ X(r), o = /* @__PURE__ */ X(o)), !i && /* @__PURE__ */ Me(r) && !/* @__PURE__ */ Me(o))
        return c || (r.value = o), !0;
    }
    const a = i ? Number(n) < t.length : Z(t, n), l = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ Me(t) ? t : s
    );
    return t === /* @__PURE__ */ X(s) && l && (a ? lt(o, r) && bt(t, "set", n, o) : bt(t, "add", n, o)), l;
  }
  deleteProperty(t, n) {
    const o = Z(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && bt(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!ft(n) || !Di.has(n)) && Ae(t, "has", n), o;
  }
  ownKeys(t) {
    return Ae(
      t,
      "iterate",
      U(t) ? "length" : Vt
    ), Reflect.ownKeys(t);
  }
}
class jl extends Li {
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
const Pl = /* @__PURE__ */ new Fi(), Dl = /* @__PURE__ */ new jl(), Ll = /* @__PURE__ */ new Fi(!0);
const as = (e) => e, qn = (e) => Reflect.getPrototypeOf(e);
function Fl(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, r = /* @__PURE__ */ X(s), i = Ct(r), a = e === "entries" || e === Symbol.iterator && i, l = e === "keys" && i, c = s[e](...o), p = n ? as : t ? zt : Ue;
    return !t && Ae(
      r,
      "iterate",
      l ? is : Vt
    ), _e(
      // inheriting all iterator properties
      Object.create(c),
      {
        // iterator protocol
        next() {
          const { value: d, done: h } = c.next();
          return h ? { value: d, done: h } : {
            value: a ? [p(d[0]), p(d[1])] : p(d),
            done: h
          };
        }
      }
    );
  };
}
function Yn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function Hl(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ X(r), a = /* @__PURE__ */ X(s);
      e || (lt(s, a) && Ae(i, "get", s), Ae(i, "get", a));
      const { has: l } = qn(i), c = t ? as : e ? zt : Ue;
      if (l.call(i, s))
        return c(r.get(s));
      if (l.call(i, a))
        return c(r.get(a));
      r !== i && r.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Ae(/* @__PURE__ */ X(s), "iterate", Vt), s.size;
    },
    has(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ X(r), a = /* @__PURE__ */ X(s);
      return e || (lt(s, a) && Ae(i, "has", s), Ae(i, "has", a)), s === a ? r.has(s) : r.has(s) || r.has(a);
    },
    forEach(s, r) {
      const i = this, a = i.__v_raw, l = /* @__PURE__ */ X(a), c = t ? as : e ? zt : Ue;
      return !e && Ae(l, "iterate", Vt), a.forEach((p, d) => s.call(r, c(p), c(d), i));
    }
  };
  return _e(
    n,
    e ? {
      add: Yn("add"),
      set: Yn("set"),
      delete: Yn("delete"),
      clear: Yn("clear")
    } : {
      add(s) {
        const r = /* @__PURE__ */ X(this), i = qn(r), a = /* @__PURE__ */ X(s), l = !t && !/* @__PURE__ */ Be(s) && !/* @__PURE__ */ Qe(s) ? a : s;
        return i.has.call(r, l) || lt(s, l) && i.has.call(r, s) || lt(a, l) && i.has.call(r, a) || (r.add(l), bt(r, "add", l, l)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ Be(r) && !/* @__PURE__ */ Qe(r) && (r = /* @__PURE__ */ X(r));
        const i = /* @__PURE__ */ X(this), { has: a, get: l } = qn(i);
        let c = a.call(i, s);
        c || (s = /* @__PURE__ */ X(s), c = a.call(i, s));
        const p = l.call(i, s);
        return i.set(s, r), c ? lt(r, p) && bt(i, "set", s, r) : bt(i, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ X(this), { has: i, get: a } = qn(r);
        let l = i.call(r, s);
        l || (s = /* @__PURE__ */ X(s), l = i.call(r, s)), a && a.call(r, s);
        const c = r.delete(s);
        return l && bt(r, "delete", s, void 0), c;
      },
      clear() {
        const s = /* @__PURE__ */ X(this), r = s.size !== 0, i = s.clear();
        return r && bt(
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
    n[s] = Fl(s, e, t);
  }), n;
}
function qs(e, t) {
  const n = Hl(e, t);
  return (o, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    Z(n, s) && s in o ? n : o,
    s,
    r
  );
}
const Bl = {
  get: /* @__PURE__ */ qs(!1, !1)
}, Vl = {
  get: /* @__PURE__ */ qs(!1, !0)
}, Ul = {
  get: /* @__PURE__ */ qs(!0, !1)
};
const Hi = /* @__PURE__ */ new WeakMap(), Bi = /* @__PURE__ */ new WeakMap(), Vi = /* @__PURE__ */ new WeakMap(), ql = /* @__PURE__ */ new WeakMap();
function Yl(e) {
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
  return /* @__PURE__ */ Qe(e) ? e : Ys(
    e,
    !1,
    Pl,
    Bl,
    Hi
  );
}
// @__NO_SIDE_EFFECTS__
function Kl(e) {
  return Ys(
    e,
    !1,
    Ll,
    Vl,
    Bi
  );
}
// @__NO_SIDE_EFFECTS__
function ls(e) {
  return Ys(
    e,
    !0,
    Dl,
    Ul,
    Vi
  );
}
function Ys(e, t, n, o, s) {
  if (!se(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = s.get(e);
  if (r)
    return r;
  const i = Yl(ml(e));
  if (i === 0)
    return e;
  const a = new Proxy(
    e,
    i === 2 ? o : n
  );
  return s.set(e, a), a;
}
// @__NO_SIDE_EFFECTS__
function _t(e) {
  return /* @__PURE__ */ Qe(e) ? /* @__PURE__ */ _t(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Qe(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Be(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Ks(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function X(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ X(t) : e;
}
function Wl(e) {
  return !Z(e, "__v_skip") && Object.isExtensible(e) && ki(e, "__v_skip", !0), e;
}
const Ue = (e) => se(e) ? /* @__PURE__ */ Fn(e) : e, zt = (e) => se(e) ? /* @__PURE__ */ ls(e) : e;
// @__NO_SIDE_EFFECTS__
function Me(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function we(e) {
  return Gl(e, !1);
}
function Gl(e, t) {
  return /* @__PURE__ */ Me(e) ? e : new Jl(e, t);
}
class Jl {
  constructor(t, n) {
    this.dep = new Us(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ X(t), this._value = n ? t : Ue(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Be(t) || /* @__PURE__ */ Qe(t);
    t = o ? t : /* @__PURE__ */ X(t), lt(t, n) && (this._rawValue = t, this._value = o ? t : Ue(t), this.dep.trigger());
  }
}
function oe(e) {
  return /* @__PURE__ */ Me(e) ? e.value : e;
}
const Xl = {
  get: (e, t, n) => t === "__v_raw" ? e : oe(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ Me(s) && !/* @__PURE__ */ Me(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function Ui(e) {
  return /* @__PURE__ */ _t(e) ? e : new Proxy(e, Xl);
}
class Ql {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Us(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Nn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    pe !== this)
      return zi(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Ri(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Zl(e, t, n = !1) {
  let o, s;
  return K(e) ? o = e : (o = e.get, s = e.set), new Ql(o, s, n);
}
const Kn = {}, lo = /* @__PURE__ */ new WeakMap();
let Dt;
function ec(e, t = !1, n = Dt) {
  if (n) {
    let o = lo.get(n);
    o || lo.set(n, o = []), o.push(e);
  }
}
function tc(e, t, n = ce) {
  const { immediate: o, deep: s, once: r, scheduler: i, augmentJob: a, call: l, onStop: c } = n, p = (H) => s ? H : /* @__PURE__ */ Be(H) || s === !1 || s === 0 ? st(H, 1) : st(H);
  let d, h, x, w, S = !1, C = !1;
  if (/* @__PURE__ */ Me(e) ? (h = () => e.value, S = /* @__PURE__ */ Be(e)) : /* @__PURE__ */ _t(e) ? (h = () => p(e), S = !0) : U(e) ? (C = !0, S = e.some((H) => /* @__PURE__ */ _t(H) || /* @__PURE__ */ Be(H)), h = () => e.map((H) => {
    if (/* @__PURE__ */ Me(H))
      return H.value;
    if (/* @__PURE__ */ _t(H))
      return p(H);
    if (K(H))
      return l ? l(H, 2) : H();
  })) : K(e) ? t ? h = l ? () => l(e, 2) : e : h = () => {
    if (x) {
      pt();
      try {
        x();
      } finally {
        dt();
      }
    }
    const H = Dt;
    Dt = d;
    try {
      return l ? l(e, 3, [w]) : e(w);
    } finally {
      Dt = H;
    }
  } : h = ct, t && s) {
    const H = h, J = s === !0 ? 1 / 0 : s;
    h = () => st(H(), C ? J + 1 : J);
  }
  const j = Ci(), D = () => {
    d.stop(), j && j.active && Ds(j.effects, d);
  };
  let B = !1;
  if (r && t) {
    const H = t;
    t = (...J) => {
      B = !0;
      try {
        return H(...J);
      } finally {
        D();
      }
    };
  }
  let q = C ? new Array(e.length).fill(Kn) : Kn;
  const te = (H) => {
    if (!(B || !(d.flags & 1) || !d.dirty && !H))
      if (t) {
        const J = d.run();
        if (H || s || S || (C ? J.some((ne, me) => lt(ne, q[me])) : lt(J, q))) {
          const ne = Dt;
          pt();
          try {
            x && x(), Dt = d;
            const me = [
              J,
              // pass undefined as the old value when it's changed for the first time
              q === Kn ? void 0 : C && q[0] === Kn ? [] : q,
              w
            ];
            q = J, l ? l(t, 3, me) : (
              // @ts-expect-error
              t(...me)
            );
          } finally {
            Dt = ne, dt();
          }
        }
      } else
        d.run();
  };
  return a && a(te), d = new Mi(h), d.scheduler = i ? () => i(te, !1) : te, w = (H) => ec(H, !1, d), x = d.onStop = () => {
    const H = lo.get(d);
    if (H) {
      if (l)
        l(H, 4);
      else
        for (const J of H) J();
      lo.delete(d);
    }
  }, c && (d.onStop = () => {
    x(), c();
  }), t ? o ? te(!0) : q = d.run() : i ? i(te.bind(null, !0), !0) : d.run(), D.pause = d.pause.bind(d), D.resume = d.resume.bind(d), D.stop = D, D;
}
function st(e, t = 1 / 0, n) {
  if (t <= 0 || !se(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Me(e))
    st(e.value, t, n);
  else if (U(e))
    if (/* @__PURE__ */ _t(e) && !/* @__PURE__ */ Qe(e) && !/* @__PURE__ */ Be(e)) {
      const o = /* @__PURE__ */ X(e);
      Ae(o, "iterate", on);
      for (let s = 0; s < o.length; s++) {
        const r = o[s];
        st(/* @__PURE__ */ Me(r) ? r : Ue(r), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        st(e[o], t, n);
  else if (ao(e) || Ct(e))
    e.forEach((o) => {
      st(o, t, n);
    });
  else if (_i(e)) {
    for (const s in e)
      st(e[s], t, n);
    const o = /* @__PURE__ */ X(e);
    for (const s of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, s) && st(e[s], t, n);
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
    zo(s, t, n);
  }
}
function Ze(e, t, n, o) {
  if (K(e)) {
    const s = Hn(e, t, n, o);
    return s && vi(s) && s.catch((r) => {
      zo(r, t, n, void 0, !0);
    }), s;
  }
  if (U(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(Ze(e[r], t, n, o));
    return s;
  }
}
function zo(e, t, n, o = !0, s = !1) {
  const r = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: a } = t && t.appContext.config || ce;
  if (t) {
    let l = t.parent;
    const c = t.proxy, p = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const d = l.ec;
      if (d && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || l.scope.active)) {
        for (let h = 0; h < d.length; h++)
          if (d[h](e, c, p) === !1)
            return;
      }
      l = l.parent;
    }
    if (i) {
      pt(), Hn(i, null, 10, [
        e,
        c,
        p
      ]), dt();
      return;
    }
  }
  nc(e, n, r, o, a);
}
function nc(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const Oe = [];
let Je = -1;
const rt = [];
let $t = null, Qt = 0;
const qi = /* @__PURE__ */ Promise.resolve();
let co = null;
function xn(e) {
  const t = co || qi;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function oc(e) {
  let t = Je + 1, n = Oe.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = Oe[o], r = In(s);
    r < e || r === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function Ws(e) {
  if (!(e.flags & 1)) {
    const t = In(e), n = Oe[Oe.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= In(n) ? Oe.push(e) : Oe.splice(oc(t), 0, e), e.flags |= 1, Yi();
  }
}
function Yi() {
  co || (co = qi.then(Gi));
}
function sc(e) {
  if (!U(e))
    $t && e.id === -1 ? $t.splice(Qt + 1, 0, e) : e.flags & 1 || (rt.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      rt.push(e[t]);
  Yi();
}
function Ki(e, t, n, o = Je + 1) {
  for (; o < Oe.length; o++) {
    const s = Oe[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Oe.splice(o, 1), o = e ? o - 1 : Je, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function Wi(e, t, n = 0) {
  if (rt.length) {
    let o = rt, s = 0;
    if (t) {
      o = [];
      for (let i = 0; i < rt.length; i++) {
        const a = rt[i];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? rt[s++] = a : o.push(a);
      }
    }
    const r = [...new Set(o)].sort((i, a) => In(i) - In(a));
    if (rt.length = s, $t) {
      for (let i = 0; i < r.length; i++)
        $t.push(r[i]);
      return;
    }
    for ($t = r, Qt = 0; Qt < $t.length; Qt++) {
      const i = $t[Qt];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    $t = null, Qt = 0;
  }
}
let qo = !1;
function rc(e, t) {
  if (qo) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(rt);
  e(), qo = !0;
  try {
    Ki(void 0, t), Wi(void 0, n, t);
  } finally {
    qo = !1;
  }
}
const In = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function Gi(e) {
  try {
    for (Je = 0; Je < Oe.length; Je++) {
      const t = Oe[Je];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Hn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; Je < Oe.length; Je++) {
      const t = Oe[Je];
      t && (t.flags &= -2);
    }
    Je = -1, Oe.length = 0, Wi(), co = null, (Oe.length || rt.length) && Gi();
  }
}
let Fe = null, Ji = null;
function fo(e) {
  const t = Fe;
  return Fe = e, Ji = e && e.type.__scopeId || null, t;
}
function ic(e, t = Fe, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && ho(-1);
    const r = fo(t), i = Ut.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let l = Ut.length; l > i; l--) _a();
      fo(r), o._d && ho(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function Xi(e, t) {
  if (Fe === null)
    return e;
  const n = Po(Fe), o = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    const r = t[s];
    let i = r[0];
    const a = r[1], l = r[2], c = r[3] === void 0 ? ce : r[3];
    i && (K(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && st(a), o.push({
      dir: i,
      instance: n,
      value: a,
      oldValue: void 0,
      arg: l,
      modifiers: c
    }));
  }
  return e;
}
function Ot(e, t, n, o) {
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
    let c = l.dir[o];
    c && (pt(), Ze(c, n, 8, [
      e.el,
      l,
      s,
      t
    ]), dt());
  }
}
function ac(e, t) {
  if (Te) {
    let n = Te.provides;
    const o = Te.parent && Te.parent.provides;
    o === n && (n = Te.provides = Object.create(o)), n[e] = t;
  }
}
function to(e, t, n = !1) {
  const o = rf();
  if (o || tn) {
    let s = tn ? tn._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && K(t) ? t.call(o && o.proxy) : t;
  }
}
const lc = /* @__PURE__ */ Symbol.for("v-scx"), cc = () => to(lc);
function Ve(e, t, n) {
  return Qi(e, t, n);
}
function Qi(e, t, n = ce) {
  const { immediate: o, deep: s, flush: r, once: i } = n, a = _e({}, n), l = t && o || !t && r !== "post";
  let c;
  if (Dn) {
    if (r === "sync") {
      const w = cc();
      c = w.__watcherHandles || (w.__watcherHandles = []);
    } else if (!l) {
      const w = () => {
      };
      return w.stop = ct, w.resume = ct, w.pause = ct, w;
    }
  }
  let p = Te, d;
  if (p && Ci() !== p.scope)
    if (p.scope.active) {
      const w = p.scope.run(() => new Ai());
      w.run(
        () => Ml(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              p = null, d && (d.i = null);
            })
          )
        )
      ), a.onStop = () => w.stop();
    } else
      p = null;
  a.call = (w, S, C) => Ze(w, p, S, C);
  let h = !1;
  r === "post" ? a.scheduler = (w) => {
    w.i = p, Re(w, p && p.suspense);
  } : r !== "sync" && (h = !0, a.scheduler = (w, S) => {
    S ? w() : Ws(w);
  }), a.augmentJob = (w) => {
    d = w, t && (w.flags |= 4), h && (w.flags |= 2, p && (w.id = p.uid, w.i = p));
  };
  const x = tc(e, t, a);
  return Dn && (c ? c.push(x) : l && x()), x;
}
function fc(e, t, n) {
  const o = this.proxy, s = ge(e) ? e.includes(".") ? Zi(o, e) : () => o[e] : e.bind(o, o);
  let r;
  K(t) ? r = t : (r = t.handler, n = t);
  const i = Bn(this), a = Qi(s, r.bind(o), n);
  return i(), a;
}
function Zi(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const pc = /* @__PURE__ */ Symbol("_vte"), No = (e) => e.__isTeleport, Yo = /* @__PURE__ */ Symbol("_leaveCb");
function dc(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== et) {
        t = n;
        break;
      }
  }
  return t;
}
function ea(e) {
  if (!Gs(e))
    return No(e.type) && e.children ? dc(e.children) : e;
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
      No(n.type) && ea(n) || n,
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
    const n = ca(e.children, !1);
    n && _n(n, t);
  }
}
function cs(e) {
  if (e.component)
    return cs(e.component.subTree);
  if (e.type === V) {
    const t = U(e.children) && ca(e.children, !1);
    return t ? cs(t) : void 0;
  }
  if (e.type !== et)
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
function ta(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function br(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const po = /* @__PURE__ */ new WeakMap();
function kn(e, t, n, o, s = !1) {
  if (U(e)) {
    e.forEach(
      (S, C) => kn(
        S,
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
  const r = o.shapeFlag & 4 ? Po(o.component) : o.el, i = s ? null : r, { i: a, r: l } = e, c = t && t.r, p = a.refs === ce ? a.refs = {} : a.refs, d = a.setupState, h = /* @__PURE__ */ X(d), x = d === ce ? bi : (S) => br(p, S) ? !1 : Z(h, S), w = (S, C) => !(C && br(p, C));
  if (c != null && c !== l) {
    if (vr(t), ge(c))
      p[c] = null, x(c) && (d[c] = null);
    else if (/* @__PURE__ */ Me(c)) {
      const S = t;
      w(c, S.k) && (c.value = null), S.k && (p[S.k] = null);
    }
  }
  if (K(l))
    Hn(l, a, 12, [i, p]);
  else {
    const S = ge(l), C = /* @__PURE__ */ Me(l);
    if (S || C) {
      const j = () => {
        if (e.f) {
          const D = S ? x(l) ? d[l] : p[l] : w() || !e.k ? l.value : p[e.k];
          if (s)
            U(D) && Ds(D, r);
          else if (U(D))
            D.includes(r) || D.push(r);
          else if (S)
            p[l] = [r], x(l) && (d[l] = p[l]);
          else {
            const B = [r];
            w(l, e.k) && (l.value = B), e.k && (p[e.k] = B);
          }
        } else S ? (p[l] = i, x(l) && (d[l] = i)) : C && (w(l, e.k) && (l.value = i), e.k && (p[e.k] = i));
      };
      if (i) {
        const D = () => {
          j(), po.delete(e);
        };
        D.id = -1, po.set(e, D), Re(D, n);
      } else
        vr(e), j();
    }
  }
}
function vr(e) {
  const t = po.get(e);
  t && (t.flags |= 8, po.delete(e));
}
Co().requestIdleCallback;
Co().cancelIdleCallback;
const $n = (e) => !!e.type.__asyncLoader, Gs = (e) => e.type.__isKeepAlive;
function uc(e, t) {
  oa(e, "a", t);
}
function na(e, t) {
  oa(e, "da", t);
}
function oa(e, t, n = Te) {
  const o = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (Rn(t, o, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      Gs(s.parent.vnode) && hc(o, t, n, s), s = s.parent;
  }
}
function hc(e, t, n, o) {
  const s = Rn(
    t,
    e,
    o,
    !0
    /* prepend */
  ), r = Rn(
    "um",
    () => Ds(o[t], s),
    n
  );
  r.flags = 16;
}
function Rn(e, t, n = Te, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...i) => {
      pt();
      const a = Bn(n), l = Ze(t, n, e, i);
      return a(), dt(), l;
    });
    return o ? s.unshift(r) : s.push(r), r;
  }
}
const kt = (e) => (t, n = Te) => {
  (!Dn || e === "sp") && Rn(e, (...o) => t(...o), n);
}, gc = kt("bm"), Io = kt("m"), xc = kt(
  "bu"
), mc = kt("u"), Ro = kt(
  "bum"
), yc = kt("um"), bc = kt(
  "sp"
), vc = kt("rtg"), wc = kt("rtc");
function _c(e, t = Te) {
  Rn("ec", e, t);
}
const kc = "components", sa = /* @__PURE__ */ Symbol.for("v-ndc");
function $c(e) {
  return ge(e) ? Sc(kc, e, !1) || e : e || sa;
}
function Sc(e, t, n = !0, o = !1) {
  const s = Fe || Te;
  if (s) {
    const r = s.type;
    {
      const a = pf(
        r,
        !1
      );
      if (a && (a === t || a === je(t) || a === Ao(je(t))))
        return r;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      wr(s[e] || r[e], t) || // global registration
      wr(s.appContext[e], t)
    );
    return !i && o ? r : i;
  }
}
function wr(e, t) {
  return e && (e[t] || e[je(t)] || e[Ao(je(t))]);
}
function Ce(e, t, n, o) {
  let s;
  const r = n, i = U(e);
  if (i || ge(e)) {
    const a = i && /* @__PURE__ */ _t(e);
    let l = !1, c = !1;
    a && (l = !/* @__PURE__ */ Be(e), c = /* @__PURE__ */ Qe(e), e = To(e)), s = new Array(e.length);
    for (let p = 0, d = e.length; p < d; p++)
      s[p] = t(
        l ? c ? zt(Ue(e[p])) : Ue(e[p]) : e[p],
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
      for (let l = 0, c = a.length; l < c; l++) {
        const p = a[l];
        s[l] = t(e[p], p, l, r);
      }
    }
  else
    s = [];
  return s;
}
const fs = (e) => e ? Ea(e) ? Po(e) : fs(e.parent) : null, Sn = (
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
    $parent: (e) => fs(e.parent),
    $root: (e) => fs(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => ia(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      Ws(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = xn.bind(e.proxy)),
    $watch: (e) => fc.bind(e)
  })
), Ko = (e, t) => e !== ce && !e.__isScriptSetup && Z(e, t), Ec = {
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
        if (Ko(o, t))
          return i[t] = 1, o[t];
        if (s !== ce && Z(s, t))
          return i[t] = 2, s[t];
        if (Z(r, t))
          return i[t] = 3, r[t];
        if (n !== ce && Z(n, t))
          return i[t] = 4, n[t];
        ps && (i[t] = 0);
      }
    }
    const c = Sn[t];
    let p, d;
    if (c)
      return t === "$attrs" && Ae(e.attrs, "get", ""), c(e);
    if (
      // css module (injected by vue-loader)
      (p = a.__cssModules) && (p = p[t])
    )
      return p;
    if (n !== ce && Z(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      d = l.config.globalProperties, Z(d, t)
    )
      return d[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: s, ctx: r } = e;
    return Ko(s, t) ? (s[t] = n, !0) : o !== ce && Z(o, t) ? (o[t] = n, !0) : Z(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (r[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: r, type: i }
  }, a) {
    let l;
    return !!(n[a] || e !== ce && a[0] !== "$" && Z(e, a) || Ko(t, a) || Z(r, a) || Z(o, a) || Z(Sn, a) || Z(s.config.globalProperties, a) || (l = i.__cssModules) && l[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : Z(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function _r(e) {
  return U(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let ps = !0;
function Ac(e) {
  const t = ia(e), n = e.proxy, o = e.ctx;
  ps = !1, t.beforeCreate && kr(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: r,
    methods: i,
    watch: a,
    provide: l,
    inject: c,
    // lifecycle
    created: p,
    beforeMount: d,
    mounted: h,
    beforeUpdate: x,
    updated: w,
    activated: S,
    deactivated: C,
    beforeDestroy: j,
    beforeUnmount: D,
    destroyed: B,
    unmounted: q,
    render: te,
    renderTracked: H,
    renderTriggered: J,
    errorCaptured: ne,
    serverPrefetch: me,
    // public API
    expose: de,
    inheritAttrs: W,
    // assets
    components: xe,
    directives: Rt,
    filters: dn
  } = t;
  if (c && Cc(c, o, null), i)
    for (const fe in i) {
      const re = i[fe];
      K(re) && (o[fe] = re.bind(n));
    }
  if (s) {
    const fe = s.call(n, n);
    se(fe) && (e.data = /* @__PURE__ */ Fn(fe));
  }
  if (ps = !0, r)
    for (const fe in r) {
      const re = r[fe], ut = K(re) ? re.bind(n, n) : K(re.get) ? re.get.bind(n, n) : ct, ht = !K(re) && K(re.set) ? re.set.bind(n) : ct, qe = P({
        get: ut,
        set: ht
      });
      Object.defineProperty(o, fe, {
        enumerable: !0,
        configurable: !0,
        get: () => qe.value,
        set: (De) => qe.value = De
      });
    }
  if (a)
    for (const fe in a)
      ra(a[fe], o, n, fe);
  if (l) {
    const fe = K(l) ? l.call(n) : l;
    Reflect.ownKeys(fe).forEach((re) => {
      ac(re, fe[re]);
    });
  }
  p && kr(p, e, "c");
  function ke(fe, re) {
    U(re) ? re.forEach((ut) => fe(ut.bind(n))) : re && fe(re.bind(n));
  }
  if (ke(gc, d), ke(Io, h), ke(xc, x), ke(mc, w), ke(uc, S), ke(na, C), ke(_c, ne), ke(wc, H), ke(vc, J), ke(Ro, D), ke(yc, q), ke(bc, me), U(de))
    if (de.length) {
      const fe = e.exposed || (e.exposed = {});
      de.forEach((re) => {
        Object.defineProperty(fe, re, {
          get: () => n[re],
          set: (ut) => n[re] = ut,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  te && e.render === ct && (e.render = te), W != null && (e.inheritAttrs = W), xe && (e.components = xe), Rt && (e.directives = Rt), me && ta(e);
}
function Cc(e, t, n = ct) {
  U(e) && (e = ds(e));
  for (const o in e) {
    const s = e[o];
    let r;
    se(s) ? "default" in s ? r = to(
      s.from || o,
      s.default,
      !0
    ) : r = to(s.from || o) : r = to(s), /* @__PURE__ */ Me(r) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => r.value,
      set: (i) => r.value = i
    }) : t[o] = r;
  }
}
function kr(e, t, n) {
  Ze(
    U(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function ra(e, t, n, o) {
  let s = o.includes(".") ? Zi(n, o) : () => n[o];
  if (ge(e)) {
    const r = t[e];
    K(r) && Ve(s, r);
  } else if (K(e))
    Ve(s, e.bind(n));
  else if (se(e))
    if (U(e))
      e.forEach((r) => ra(r, t, n, o));
    else {
      const r = K(e.handler) ? e.handler.bind(n) : t[e.handler];
      K(r) && Ve(s, r, e);
    }
}
function ia(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: r,
    config: { optionMergeStrategies: i }
  } = e.appContext, a = r.get(t);
  let l;
  return a ? l = a : !s.length && !n && !o ? l = t : (l = {}, s.length && s.forEach(
    (c) => uo(l, c, i, !0)
  ), uo(l, t, i)), se(t) && r.set(t, l), l;
}
function uo(e, t, n, o = !1) {
  const { mixins: s, extends: r } = t;
  r && uo(e, r, n, !0), s && s.forEach(
    (i) => uo(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const a = Mc[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const Mc = {
  data: $r,
  props: Sr,
  emits: Sr,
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
  watch: zc,
  // provide / inject
  provide: $r,
  inject: Tc
};
function $r(e, t) {
  return t ? e ? function() {
    return _e(
      K(e) ? e.call(this, this) : e,
      K(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Tc(e, t) {
  return mn(ds(e), ds(t));
}
function ds(e) {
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
function Sr(e, t) {
  return e ? U(e) && U(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : _e(
    /* @__PURE__ */ Object.create(null),
    _r(e),
    _r(t ?? {})
  ) : t;
}
function zc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = _e(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Ie(e[o], t[o]);
  return n;
}
function aa() {
  return {
    app: null,
    config: {
      isNativeTag: bi,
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
let Nc = 0;
function Ic(e, t) {
  return function(o, s = null) {
    K(o) || (o = _e({}, o)), s != null && !se(s) && (s = null);
    const r = aa(), i = /* @__PURE__ */ new WeakSet(), a = [];
    let l = !1;
    const c = r.app = {
      _uid: Nc++,
      _component: o,
      _props: s,
      _container: null,
      _context: r,
      _instance: null,
      version: hf,
      get config() {
        return r.config;
      },
      set config(p) {
      },
      use(p, ...d) {
        return i.has(p) || (p && K(p.install) ? (i.add(p), p.install(c, ...d)) : K(p) && (i.add(p), p(c, ...d))), c;
      },
      mixin(p) {
        return r.mixins.includes(p) || r.mixins.push(p), c;
      },
      component(p, d) {
        return d ? (r.components[p] = d, c) : r.components[p];
      },
      directive(p, d) {
        return d ? (r.directives[p] = d, c) : r.directives[p];
      },
      mount(p, d, h) {
        if (!l) {
          const x = c._ceVNode || ye(o, s);
          return x.appContext = r, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(x, p, h), l = !0, c._container = p, p.__vue_app__ = c, Po(x.component);
        }
      },
      onUnmount(p) {
        a.push(p);
      },
      unmount() {
        l && (Ze(
          a,
          c._instance,
          16
        ), e(null, c._container), delete c._container.__vue_app__);
      },
      provide(p, d) {
        return r.provides[p] = d, c;
      },
      runWithContext(p) {
        const d = tn;
        tn = c;
        try {
          return p();
        } finally {
          tn = d;
        }
      }
    };
    return c;
  };
}
let tn = null;
const Rc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${je(t)}Modifiers`] || e[`${Kt(t)}Modifiers`];
function Oc(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ce;
  let s = n;
  const r = t.startsWith("update:"), i = r && Rc(o, t.slice(7));
  i && (i.trim && (s = n.map((p) => ge(p) ? p.trim() : p)), i.number && (s = s.map(Fs)));
  let a, l = o[a = Fo(t)] || // also try camelCase event handler (#2249)
  o[a = Fo(je(t))];
  !l && r && (l = o[a = Fo(Kt(t))]), l && Ze(
    l,
    e,
    6,
    s
  );
  const c = o[a + "Once"];
  if (c) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[a])
      return;
    e.emitted[a] = !0, Ze(
      c,
      e,
      6,
      s
    );
  }
}
const jc = /* @__PURE__ */ new WeakMap();
function la(e, t, n = !1) {
  const o = n ? jc : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let i = {}, a = !1;
  if (!K(e)) {
    const l = (c) => {
      const p = la(c, t, !0);
      p && (a = !0, _e(i, p));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !r && !a ? (se(e) && o.set(e, null), null) : (U(r) ? r.forEach((l) => i[l] = null) : _e(i, r), se(e) && o.set(e, i), i);
}
function Oo(e, t) {
  return !e || !$o(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), Z(e, t[0].toLowerCase() + t.slice(1)) || Z(e, Kt(t)) || Z(e, t));
}
function Er(e) {
  const {
    type: t,
    vnode: n,
    proxy: o,
    withProxy: s,
    propsOptions: [r],
    slots: i,
    attrs: a,
    emit: l,
    render: c,
    renderCache: p,
    props: d,
    data: h,
    setupState: x,
    ctx: w,
    inheritAttrs: S
  } = e, C = fo(e);
  let j, D;
  try {
    if (n.shapeFlag & 4) {
      const q = s || o, te = q;
      j = it(
        c.call(
          te,
          q,
          p,
          d,
          x,
          h,
          w
        )
      ), D = a;
    } else {
      const q = t;
      j = it(
        q.length > 1 ? q(
          d,
          { attrs: a, slots: i, emit: l }
        ) : q(
          d,
          null
        )
      ), D = t.props ? a : Pc(a);
    }
  } catch (q) {
    Ut.length = 0, zo(q, e, 1), j = ye(et);
  }
  let B = j;
  if (D && S !== !1) {
    const q = Object.keys(D), { shapeFlag: te } = B;
    q.length && te & 7 && (r && q.some(So) && (D = Dc(
      D,
      r
    )), B = sn(B, D, !1, !0));
  }
  if (n.dirs && (B = sn(B, null, !1, !0), B.dirs = B.dirs ? B.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const q = No(B.type) && ea(B) || B;
    _n(q, n.transition);
  }
  return j = B, fo(C), j;
}
function ca(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (jn(s)) {
      if (s.type !== et || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const Pc = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || $o(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, Dc = (e, t) => {
  const n = {};
  for (const o in e)
    (!So(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function Lc(e, t, n) {
  const { props: o, children: s, component: r } = e, { props: i, children: a, patchFlag: l } = t, c = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return o ? Ar(o, i, c) : !!i;
    if (l & 8) {
      const p = t.dynamicProps;
      for (let d = 0; d < p.length; d++) {
        const h = p[d];
        if (fa(i, o, h) && !Oo(c, h))
          return !0;
      }
    }
  } else
    return (s || a) && (!a || !a.$stable) ? !0 : o === i ? !1 : o ? i ? Ar(o, i, c) : !0 : !!i;
  return !1;
}
function Ar(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const r = o[s];
    if (!Z(e, r) || fa(t, e, r) && !Oo(n, r))
      return !0;
  }
  return !1;
}
function fa(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && se(o) && se(s) ? !Mo(o, s) : o !== s;
}
function Fc({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const pa = {}, da = () => Object.create(pa), ua = (e) => Object.getPrototypeOf(e) === pa;
function Hc(e, t, n, o = !1) {
  const s = {}, r = da();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), ha(e, t, s, r);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ Kl(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
}
function Bc(e, t, n, o) {
  const {
    props: s,
    attrs: r,
    vnode: { patchFlag: i }
  } = e, a = /* @__PURE__ */ X(s), [l] = e.propsOptions;
  let c = !1;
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
        if (Oo(e.emitsOptions, h))
          continue;
        const x = t[h];
        if (l)
          if (Z(r, h))
            x !== r[h] && (r[h] = x, c = !0);
          else {
            const w = je(h);
            s[w] = us(
              l,
              a,
              w,
              x,
              e,
              !1
            );
          }
        else
          x !== r[h] && (r[h] = x, c = !0);
      }
    }
  } else {
    ha(e, t, s, r) && (c = !0);
    let p;
    for (const d in a)
      (!t || // for camelCase
      !Z(t, d) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((p = Kt(d)) === d || !Z(t, p))) && (l ? n && // for camelCase
      (n[d] !== void 0 || // for kebab-case
      n[p] !== void 0) && (s[d] = us(
        l,
        a,
        d,
        void 0,
        e,
        !0
      )) : delete s[d]);
    if (r !== a)
      for (const d in r)
        (!t || !Z(t, d)) && (delete r[d], c = !0);
  }
  c && bt(e.attrs, "set", "");
}
function ha(e, t, n, o) {
  const [s, r] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let l in t) {
      if (bn(l))
        continue;
      const c = t[l];
      let p;
      s && Z(s, p = je(l)) ? !r || !r.includes(p) ? n[p] = c : (a || (a = {}))[p] = c : Oo(e.emitsOptions, l) || (!(l in o) || c !== o[l]) && (o[l] = c, i = !0);
    }
  if (r) {
    const l = /* @__PURE__ */ X(n), c = a || ce;
    for (let p = 0; p < r.length; p++) {
      const d = r[p];
      n[d] = us(
        s,
        l,
        d,
        c[d],
        e,
        !Z(c, d)
      );
    }
  }
  return i;
}
function us(e, t, n, o, s, r) {
  const i = e[n];
  if (i != null) {
    const a = Z(i, "default");
    if (a && o === void 0) {
      const l = i.default;
      if (i.type !== Function && !i.skipFactory && K(l)) {
        const { propsDefaults: c } = s;
        if (n in c)
          o = c[n];
        else {
          const p = Bn(s);
          o = c[n] = l.call(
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
    ] && (o === "" || o === Kt(n)) && (o = !0));
  }
  return o;
}
const Vc = /* @__PURE__ */ new WeakMap();
function ga(e, t, n = !1) {
  const o = n ? Vc : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const r = e.props, i = {}, a = [];
  let l = !1;
  if (!K(e)) {
    const p = (d) => {
      l = !0;
      const [h, x] = ga(d, t, !0);
      _e(i, h), x && a.push(...x);
    };
    !n && t.mixins.length && t.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  if (!r && !l)
    return se(e) && o.set(e, Ft), Ft;
  if (U(r))
    for (let p = 0; p < r.length; p++) {
      const d = je(r[p]);
      Cr(d) && (i[d] = ce);
    }
  else if (r)
    for (const p in r) {
      const d = je(p);
      if (Cr(d)) {
        const h = r[p], x = i[d] = U(h) || K(h) ? { type: h } : _e({}, h), w = x.type;
        let S = !1, C = !0;
        if (U(w))
          for (let j = 0; j < w.length; ++j) {
            const D = w[j], B = K(D) && D.name;
            if (B === "Boolean") {
              S = !0;
              break;
            } else B === "String" && (C = !1);
          }
        else
          S = K(w) && w.name === "Boolean";
        x[
          0
          /* shouldCast */
        ] = S, x[
          1
          /* shouldCastTrue */
        ] = C, (S || Z(x, "default")) && a.push(d);
      }
    }
  const c = [i, a];
  return se(e) && o.set(e, c), c;
}
function Cr(e) {
  return e[0] !== "$" && !bn(e);
}
const Js = (e) => e === "_" || e === "_ctx" || e === "$stable", Xs = (e) => U(e) ? e.map(it) : [it(e)], Uc = (e, t, n) => {
  if (t._n)
    return t;
  const o = ic((...s) => Xs(t(...s)), n);
  return o._c = !1, o;
}, xa = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (Js(s)) continue;
    const r = e[s];
    if (K(r))
      t[s] = Uc(s, r, o);
    else if (r != null) {
      const i = Xs(r);
      t[s] = () => i;
    }
  }
}, ma = (e, t) => {
  const n = Xs(t);
  e.slots.default = () => n;
}, ya = (e, t, n) => {
  for (const o in t)
    (n || !Js(o)) && (e[o] = t[o]);
}, qc = (e, t, n) => {
  const o = e.slots = da();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (ya(o, t, n), n && ki(o, "_", s, !0)) : xa(t, o);
  } else t && ma(e, t);
}, Yc = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let r = !0, i = ce;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? r = !1 : ya(s, t, n) : (r = !t.$stable, xa(t, s)), i = t;
  } else t && (ma(e, t), i = { default: 1 });
  if (r)
    for (const a in s)
      !Js(a) && i[a] == null && delete s[a];
}, Re = Qc;
function Kc(e) {
  return Wc(e);
}
function Wc(e, t) {
  const n = Co();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: s,
    patchProp: r,
    createElement: i,
    createText: a,
    createComment: l,
    setText: c,
    setElementText: p,
    parentNode: d,
    nextSibling: h,
    setScopeId: x = ct,
    insertStaticContent: w
  } = e, S = (u, g, b, E = null, v = null, k = null, z = void 0, T = null, M = !!g.dynamicChildren) => {
    if (u === g)
      return;
    u && !hn(u, g) && (E = G(u), De(u, v, k, !0), u = null), g.patchFlag === -2 && (M = !1, g.dynamicChildren = null), g.dynamicChildren && u && u.dynamicChildren && u.dynamicChildren.hasOnce && (g.dynamicChildren === Ft && (g.dynamicChildren = []), g.dynamicChildren.hasOnce = !0);
    const { type: _, ref: L, shapeFlag: I } = g;
    switch (_) {
      case jo:
        C(u, g, b, E);
        break;
      case et:
        j(u, g, b, E);
        break;
      case An:
        u == null && D(g, b, E, z);
        break;
      case V:
        xe(
          u,
          g,
          b,
          E,
          v,
          k,
          z,
          T,
          M
        );
        break;
      default:
        I & 1 ? te(
          u,
          g,
          b,
          E,
          v,
          k,
          z,
          T,
          M
        ) : I & 6 ? Rt(
          u,
          g,
          b,
          E,
          v,
          k,
          z,
          T,
          M
        ) : (I & 64 || I & 128) && _.process(
          u,
          g,
          b,
          E,
          v,
          k,
          z,
          T,
          M,
          We
        );
    }
    L != null && v ? kn(L, u && u.ref, k, g || u, !g) : L == null && u && u.ref != null && kn(u.ref, null, k, u, !0);
  }, C = (u, g, b, E) => {
    if (u == null)
      o(
        g.el = a(g.children),
        b,
        E
      );
    else {
      const v = g.el = u.el;
      g.children !== u.children && c(v, g.children);
    }
  }, j = (u, g, b, E) => {
    u == null ? o(
      g.el = l(g.children || ""),
      b,
      E
    ) : g.el = u.el;
  }, D = (u, g, b, E) => {
    [u.el, u.anchor] = w(
      u.children,
      g,
      b,
      E,
      u.el,
      u.anchor
    );
  }, B = ({ el: u, anchor: g }, b, E) => {
    let v;
    for (; u && u !== g; )
      v = h(u), o(u, b, E), u = v;
    o(g, b, E);
  }, q = ({ el: u, anchor: g }) => {
    let b;
    for (; u && u !== g; )
      b = h(u), s(u), u = b;
    s(g);
  }, te = (u, g, b, E, v, k, z, T, M) => {
    if (g.type === "svg" ? z = "svg" : g.type === "math" && (z = "mathml"), u == null)
      H(
        g,
        b,
        E,
        v,
        k,
        z,
        T,
        M
      );
    else {
      const _ = u.el && u.el._isVueCE ? u.el : null;
      try {
        _ && _._beginPatch(), me(
          u,
          g,
          v,
          k,
          z,
          T,
          M
        );
      } finally {
        _ && _._endPatch();
      }
    }
  }, H = (u, g, b, E, v, k, z, T) => {
    let M, _;
    const { props: L, shapeFlag: I, transition: F, dirs: Y } = u;
    if (M = u.el = i(
      u.type,
      k,
      L && L.is,
      L
    ), I & 8 ? p(M, u.children) : I & 16 && ne(
      u.children,
      M,
      null,
      E,
      v,
      Wo(u, k),
      z,
      T
    ), Y && Ot(u, null, E, "created"), J(M, u, u.scopeId, z, E), L) {
      for (const ae in L)
        ae !== "value" && !bn(ae) && r(M, ae, null, L[ae], k, E);
      "value" in L && r(M, "value", null, L.value, k), (_ = L.onVnodeBeforeMount) && ot(_, E, u);
    }
    Y && Ot(u, null, E, "beforeMount");
    const Q = Gc(v, F);
    Q ? F.beforeEnter(M) : F && !F.persisted && (M[Xc] = !0), o(M, g, b), ((_ = L && L.onVnodeMounted) || Q || Y) && Re(() => {
      try {
        _ && ot(_, E, u), Q && F.enter(M), Y && Ot(u, null, E, "mounted");
      } finally {
      }
    }, v);
  }, J = (u, g, b, E, v) => {
    if (b && x(u, b), E)
      for (let k = 0; k < E.length; k++)
        x(u, E[k]);
    if (v) {
      let k = v.subTree;
      if (g === k || wa(k.type) && (k.ssContent === g || k.ssFallback === g)) {
        const z = v.vnode;
        J(
          u,
          z,
          z.scopeId,
          z.slotScopeIds,
          v.parent
        );
      }
    }
  }, ne = (u, g, b, E, v, k, z, T, M = 0) => {
    for (let _ = M; _ < u.length; _++) {
      const L = u[_] = T ? at(u[_]) : it(u[_]);
      S(
        null,
        L,
        g,
        b,
        E,
        v,
        k,
        z,
        T
      );
    }
  }, me = (u, g, b, E, v, k, z) => {
    const T = g.el = u.el;
    let { patchFlag: M, dynamicChildren: _, dirs: L } = g;
    M |= u.patchFlag & 16;
    const I = u.props || ce, F = g.props || ce;
    let Y;
    if (b && jt(b, !1), (Y = F.onVnodeBeforeUpdate) && ot(Y, b, g, u), L && Ot(g, u, b, "beforeUpdate"), b && jt(b, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    _ && (!u.dynamicChildren || u.dynamicChildren.length !== _.length) && (M = 0, z = !1, _ = null), (I.innerHTML && F.innerHTML == null || I.textContent && F.textContent == null) && p(T, ""), _ ? de(
      u.dynamicChildren,
      _,
      T,
      b,
      E,
      Wo(g, v),
      k
    ) : z || re(
      u,
      g,
      T,
      null,
      b,
      E,
      Wo(g, v),
      k,
      !1
    ), M > 0) {
      if (M & 16)
        W(T, I, F, b, v);
      else if (M & 2 && I.class !== F.class && r(T, "class", null, F.class, v), M & 4 && r(T, "style", I.style, F.style, v), M & 8) {
        const Q = g.dynamicProps;
        for (let ae = 0; ae < Q.length; ae++) {
          const ie = Q[ae], be = I[ie], Se = F[ie];
          (Se !== be || ie === "value") && r(T, ie, be, Se, v, b);
        }
      }
      M & 1 && u.children !== g.children && p(T, g.children);
    } else !z && _ == null && W(T, I, F, b, v);
    ((Y = F.onVnodeUpdated) || L) && Re(() => {
      Y && ot(Y, b, g, u), L && Ot(g, u, b, "updated");
    }, E);
  }, de = (u, g, b, E, v, k, z) => {
    for (let T = 0; T < g.length; T++) {
      const M = u[T], _ = g[T], L = M.el || En(M), I = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        L && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (M.type === V || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !hn(M, _) || // - In the case of a component, it could contain anything.
        M.shapeFlag & 198) ? d(L) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          b
        )
      );
      S(
        M,
        _,
        I,
        null,
        E,
        v,
        k,
        z,
        !0
      );
    }
  }, W = (u, g, b, E, v) => {
    if (g !== b) {
      if (g !== ce)
        for (const k in g)
          !bn(k) && !(k in b) && r(
            u,
            k,
            g[k],
            null,
            v,
            E
          );
      for (const k in b) {
        if (bn(k)) continue;
        const z = b[k], T = g[k];
        z !== T && k !== "value" && r(u, k, T, z, v, E);
      }
      "value" in b && r(u, "value", g.value, b.value, v);
    }
  }, xe = (u, g, b, E, v, k, z, T, M) => {
    const _ = g.el = u ? u.el : a(""), L = g.anchor = u ? u.anchor : a("");
    let { patchFlag: I, dynamicChildren: F, slotScopeIds: Y } = g;
    Y && (T = T ? T.concat(Y) : Y), u == null ? (o(_, b, E), o(L, b, E), ne(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      g.children || [],
      b,
      L,
      v,
      k,
      z,
      T,
      M
    )) : I > 0 && I & 64 && F && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    u.dynamicChildren && u.dynamicChildren.length === F.length ? (de(
      u.dynamicChildren,
      F,
      b,
      v,
      k,
      z,
      T
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (g.key != null || v && g === v.subTree) && ba(
      u,
      g,
      !0
      /* shallow */
    )) : re(
      u,
      g,
      b,
      L,
      v,
      k,
      z,
      T,
      M
    );
  }, Rt = (u, g, b, E, v, k, z, T, M) => {
    g.slotScopeIds = T, u == null ? g.shapeFlag & 512 ? v.ctx.activate(
      g,
      b,
      E,
      z,
      M
    ) : dn(
      g,
      b,
      E,
      v,
      k,
      z,
      M
    ) : Vn(u, g, M);
  }, dn = (u, g, b, E, v, k, z) => {
    const T = u.component = sf(
      u,
      E,
      v
    );
    if (Gs(u) && (T.ctx.renderer = We), af(T, !1, z), T.asyncDep) {
      if (v && v.registerDep(
        T,
        ke,
        z,
        k
      ), !u.el) {
        const M = T.subTree = ye(et);
        j(null, M, g, b), u.placeholder = M.el;
      }
    } else
      ke(
        T,
        u,
        g,
        b,
        v,
        k,
        z
      );
  }, Vn = (u, g, b) => {
    const E = g.component = u.component;
    if (Lc(u, g, b))
      if (E.asyncDep && !E.asyncResolved) {
        g.el = u.el, g.placeholder = u.placeholder, fe(E, g, b);
        return;
      } else
        E.next = g, E.update();
    else
      g.el = u.el, g.placeholder = u.placeholder, E.vnode = g;
  }, ke = (u, g, b, E, v, k, z) => {
    const T = () => {
      if (u.isMounted) {
        let { next: I, bu: F, u: Y, parent: Q, vnode: ae } = u;
        {
          const tt = va(u);
          if (tt) {
            I && (I.el = ae.el, fe(u, I, z)), tt.asyncDep.then(() => {
              const gt = () => {
                u.job.flags & 8 || (v && v.pendingBranch ? Re(gt, v) : _());
              };
              gt.flags = 48, Re(gt, v);
            });
            return;
          }
        }
        let ie = I, be;
        jt(u, !1), I ? (I.el = ae.el, fe(u, I, z)) : I = ae, F && eo(F), (be = I.props && I.props.onVnodeBeforeUpdate) && ot(be, Q, I, ae), jt(u, !0);
        const Se = Er(u), Ge = u.subTree;
        u.subTree = Se, S(
          Ge,
          Se,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          d(
            Ge.el || En(Ge)
          ),
          // anchor may have changed if it's in a fragment
          G(Ge),
          u,
          v,
          k
        ), I.el = Se.el, ie === null && Fc(u, Se.el), Y && Re(Y, v), (be = I.props && I.props.onVnodeUpdated) && Re(
          () => ot(be, Q, I, ae),
          v
        );
      } else {
        let I;
        const { el: F, props: Y } = g, { bm: Q, m: ae, parent: ie, root: be, type: Se } = u, Ge = $n(g);
        jt(u, !1), Q && eo(Q), !Ge && (I = Y && Y.onVnodeBeforeMount) && ot(I, ie, g), jt(u, !0);
        {
          be.ce && be.ce._hasShadowRoot() && be.ce._injectChildStyle(
            Se,
            u.parent ? u.parent.type : void 0
          );
          const tt = u.subTree = Er(u);
          S(
            null,
            tt,
            b,
            E,
            u,
            v,
            k
          ), g.el = tt.el;
        }
        if (ae && Re(ae, v), !Ge && (I = Y && Y.onVnodeMounted)) {
          const tt = g;
          Re(
            () => ot(I, ie, tt),
            v
          );
        }
        (g.shapeFlag & 256 || ie && $n(ie.vnode) && ie.vnode.shapeFlag & 256) && u.a && Re(u.a, v), u.isMounted = !0, g = b = E = null;
      }
    };
    u.scope.on();
    const M = u.effect = new Mi(T);
    u.scope.off();
    const _ = u.update = M.run.bind(M), L = u.job = M.runIfDirty.bind(M);
    L.i = u, L.id = u.uid, M.scheduler = () => Ws(L), jt(u, !0), _();
  }, fe = (u, g, b) => {
    g.component = u;
    const E = u.vnode.props;
    u.vnode = g, u.next = null, Bc(u, g.props, E, b), Yc(u, g.children, b), pt(), Ki(u), dt();
  }, re = (u, g, b, E, v, k, z, T, M = !1) => {
    const _ = u && u.children, L = u ? u.shapeFlag : 0, I = g.children, { patchFlag: F, shapeFlag: Y } = g;
    if (F > 0) {
      if (F & 128) {
        ht(
          _,
          I,
          b,
          E,
          v,
          k,
          z,
          T,
          M
        );
        return;
      } else if (F & 256) {
        ut(
          _,
          I,
          b,
          E,
          v,
          k,
          z,
          T,
          M
        );
        return;
      }
    }
    Y & 8 ? (L & 16 && N(_, v, k), I !== _ && p(b, I)) : L & 16 ? Y & 16 ? ht(
      _,
      I,
      b,
      E,
      v,
      k,
      z,
      T,
      M
    ) : N(_, v, k, !0) : (L & 8 && p(b, ""), Y & 16 && ne(
      I,
      b,
      E,
      v,
      k,
      z,
      T,
      M
    ));
  }, ut = (u, g, b, E, v, k, z, T, M) => {
    u = u || Ft, g = g || Ft;
    const _ = u.length, L = g.length, I = Math.min(_, L);
    let F;
    for (F = 0; F < I; F++) {
      const Y = g[F] = M ? at(g[F]) : it(g[F]);
      S(
        u[F],
        Y,
        b,
        null,
        v,
        k,
        z,
        T,
        M
      );
    }
    _ > L ? N(
      u,
      v,
      k,
      !0,
      !1,
      I
    ) : ne(
      g,
      b,
      E,
      v,
      k,
      z,
      T,
      M,
      I
    );
  }, ht = (u, g, b, E, v, k, z, T, M) => {
    let _ = 0;
    const L = g.length;
    let I = u.length - 1, F = L - 1;
    for (; _ <= I && _ <= F; ) {
      const Y = u[_], Q = g[_] = M ? at(g[_]) : it(g[_]);
      if (hn(Y, Q))
        S(
          Y,
          Q,
          b,
          null,
          v,
          k,
          z,
          T,
          M
        );
      else
        break;
      _++;
    }
    for (; _ <= I && _ <= F; ) {
      const Y = u[I], Q = g[F] = M ? at(g[F]) : it(g[F]);
      if (hn(Y, Q))
        S(
          Y,
          Q,
          b,
          null,
          v,
          k,
          z,
          T,
          M
        );
      else
        break;
      I--, F--;
    }
    if (_ > I) {
      if (_ <= F) {
        const Y = F + 1, Q = Y < L ? g[Y].el : E;
        for (; _ <= F; )
          S(
            null,
            g[_] = M ? at(g[_]) : it(g[_]),
            b,
            Q,
            v,
            k,
            z,
            T,
            M
          ), _++;
      }
    } else if (_ > F)
      for (; _ <= I; )
        De(u[_], v, k, !0), _++;
    else {
      const Y = _, Q = _, ae = /* @__PURE__ */ new Map();
      for (_ = Q; _ <= F; _++) {
        const Le = g[_] = M ? at(g[_]) : it(g[_]);
        Le.key != null && ae.set(Le.key, _);
      }
      let ie, be = 0;
      const Se = F - Q + 1;
      let Ge = !1, tt = 0;
      const gt = new Array(Se);
      for (_ = 0; _ < Se; _++) gt[_] = 0;
      for (_ = Y; _ <= I; _++) {
        const Le = u[_];
        if (be >= Se) {
          De(Le, v, k, !0);
          continue;
        }
        let nt;
        if (Le.key != null)
          nt = ae.get(Le.key);
        else
          for (ie = Q; ie <= F; ie++)
            if (gt[ie - Q] === 0 && hn(Le, g[ie])) {
              nt = ie;
              break;
            }
        nt === void 0 ? De(Le, v, k, !0) : (gt[nt - Q] = _ + 1, nt >= tt ? tt = nt : Ge = !0, S(
          Le,
          g[nt],
          b,
          null,
          v,
          k,
          z,
          T,
          M
        ), be++);
      }
      const lr = Ge ? Jc(gt) : Ft;
      for (ie = lr.length - 1, _ = Se - 1; _ >= 0; _--) {
        const Le = Q + _, nt = g[Le], cr = g[Le + 1], fr = Le + 1 < L ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          cr.el || En(cr)
        ) : E;
        gt[_] === 0 ? S(
          null,
          nt,
          b,
          fr,
          v,
          k,
          z,
          T,
          M
        ) : Ge && (ie < 0 || _ !== lr[ie] ? qe(nt, b, fr, 2) : ie--);
      }
    }
  }, qe = (u, g, b, E, v = null) => {
    const { el: k, type: z, transition: T, children: M, shapeFlag: _ } = u;
    if (_ & 6) {
      qe(u.component.subTree, g, b, E);
      return;
    }
    if (_ & 128) {
      u.suspense.move(g, b, E);
      return;
    }
    if (_ & 64) {
      z.move(u, g, b, We);
      return;
    }
    if (z === V) {
      o(k, g, b);
      for (let I = 0; I < M.length; I++)
        qe(M[I], g, b, E);
      o(u.anchor, g, b);
      return;
    }
    if (z === An) {
      B(u, g, b);
      return;
    }
    if (E !== 2 && _ & 1 && T)
      if (E === 0)
        T.persisted && !k[Yo] ? o(k, g, b) : (T.beforeEnter(k), o(k, g, b), Re(() => T.enter(k), v));
      else {
        const { leave: I, delayLeave: F, afterLeave: Y } = T, Q = () => {
          u.ctx.isUnmounted ? s(k) : o(k, g, b);
        }, ae = () => {
          const ie = k._isLeaving || !!k[Yo];
          k._isLeaving && k[Yo](
            !0
            /* cancelled */
          ), T.persisted && !ie ? Q() : I(k, () => {
            Q(), Y && Y();
          });
        };
        F ? F(k, Q, ae) : ae();
      }
    else
      o(k, g, b);
  }, De = (u, g, b, E = !1, v = !1) => {
    const {
      type: k,
      props: z,
      ref: T,
      children: M,
      dynamicChildren: _,
      shapeFlag: L,
      patchFlag: I,
      dirs: F,
      cacheIndex: Y,
      memo: Q
    } = u;
    if ((I === -2 || _ && _.hasOnce) && (v = !1), T != null && (pt(), kn(T, null, b, u, !0), dt()), Y != null && (!u.ctx || u.ctx === g) && (g.renderCache[Y] = void 0), L & 256 && g.ctx.deactivate(u))
      return;
    const ae = L & 1 && F, ie = !$n(u);
    let be;
    if (ie && (be = z && z.onVnodeBeforeUnmount) && ot(be, g, u), L & 6)
      R(u.component, b, E);
    else {
      if (L & 128) {
        u.suspense.unmount(b, E);
        return;
      }
      ae && Ot(u, null, g, "beforeUnmount"), L & 64 ? u.type.remove(
        u,
        g,
        b,
        We,
        E
      ) : _ && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !_.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (k !== V || I > 0 && I & 64) ? N(
        _,
        g,
        b,
        !1,
        !0
      ) : (k === V && I & 384 || !v && L & 16) && N(M, g, b), E && Un(u);
    }
    const Se = Q != null && Y == null;
    (ie && (be = z && z.onVnodeUnmounted) || ae || Se) && Re(() => {
      be && ot(be, g, u), ae && Ot(u, null, g, "unmounted"), Se && (u.el = null);
    }, b);
  }, Un = (u) => {
    const { type: g, el: b, anchor: E, transition: v } = u, k = g === V;
    if (k && !v) {
      O(b, E);
      return;
    }
    if (g === An) {
      q(u), v && !v.persisted && v.afterLeave && v.afterLeave();
      return;
    }
    const z = k ? cs(u) : u, T = () => {
      k ? d(b) && O(b, E) : s(b), v && !v.persisted && v.afterLeave && v.afterLeave();
    };
    if (z && z.shapeFlag & 1 && v && !v.persisted) {
      const { leave: M, delayLeave: _ } = v, L = z.el, I = () => M(L, T);
      _ ? _(L, T, I) : I();
    } else
      T();
  }, O = (u, g) => {
    let b;
    for (; u !== g; )
      b = h(u), s(u), u = b;
    s(g);
  }, R = (u, g, b) => {
    const { bum: E, scope: v, job: k, subTree: z, um: T, m: M, a: _ } = u;
    Mr(M), Mr(_), E && eo(E), v.stop(), k ? (k.flags |= 8, De(z, u, g, b)) : z && (z.transition = u.vnode.transition, De(z, u, g, b)), T && Re(T, g);
    const L = () => {
      u.isUnmounted = !0;
    };
    L.flags = 16, Re(L, g);
  }, N = (u, g, b, E = !1, v = !1, k = 0) => {
    for (let z = k; z < u.length; z++)
      De(u[z], g, b, E, v);
  }, G = (u) => {
    if (u.shapeFlag & 6)
      return G(u.component.subTree);
    if (u.shapeFlag & 128)
      return u.suspense.next();
    const g = h(u.anchor || u.el), b = g && g[pc];
    return b ? h(b) : g;
  }, Ne = (u, g, b) => {
    const E = u && g._vnode ? void 0 : u && u.component ? u.component.uid : of();
    rc(() => {
      u == null ? g._vnode && De(g._vnode, null, null, !0) : S(
        g._vnode || null,
        u,
        g,
        null,
        null,
        null,
        b
      ), g._vnode = u;
    }, E);
  }, We = {
    p: S,
    um: De,
    m: qe,
    r: Un,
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
    createApp: Ic(Ne)
  };
}
function Wo({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function jt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Gc(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function ba(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (U(o) && U(s))
    for (let r = 0; r < o.length; r++) {
      const i = o[r];
      let a = s[r];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[r] = at(s[r]), a.el = i.el), !n && a.patchFlag !== -2 && ba(i, a)), a.type === jo && (a.patchFlag === -1 && (a = s[r] = at(a)), a.el = i.el), a.type === An && (a = s[r] = at(a), a.el = i.el, a.anchor = i.anchor), a.type === et && !a.el && (a.el = i.el);
    }
}
function Jc(e) {
  const t = e.slice(), n = [0];
  let o, s, r, i, a;
  const l = e.length;
  for (o = 0; o < l; o++) {
    const c = e[o];
    if (c !== 0) {
      if (s = n[n.length - 1], e[s] < c) {
        t[o] = s, n.push(o);
        continue;
      }
      for (r = 0, i = n.length - 1; r < i; )
        a = r + i >> 1, e[n[a]] < c ? r = a + 1 : i = a;
      c < e[n[r]] && (r > 0 && (t[o] = n[r - 1]), n[r] = o);
    }
  }
  for (r = n.length, i = n[r - 1]; r-- > 0; )
    n[r] = i, i = t[i];
  return n;
}
function va(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : va(t);
}
function Mr(e) {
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
const wa = (e) => e.__isSuspense, Xc = /* @__PURE__ */ Symbol("_deferredEnter");
function Qc(e, t) {
  t && t.pendingBranch ? U(e) ? t.effects.push(...e) : t.effects.push(e) : sc(e);
}
const V = /* @__PURE__ */ Symbol.for("v-fgt"), jo = /* @__PURE__ */ Symbol.for("v-txt"), et = /* @__PURE__ */ Symbol.for("v-cmt"), An = /* @__PURE__ */ Symbol.for("v-stc"), Ut = [];
let He = null;
function m(e = !1) {
  Ut.push(He = e ? null : []);
}
function _a() {
  Ut.pop(), He = Ut[Ut.length - 1] || null;
}
let On = 1;
function ho(e, t = !1) {
  On += e, e < 0 && He && t && (He.hasOnce = !0);
}
function ka(e) {
  return e.dynamicChildren = On > 0 ? He || Ft : null, _a(), On > 0 && He && He.push(e), e;
}
function y(e, t, n, o, s, r) {
  return ka(
    f(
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
function Nt(e, t, n, o, s) {
  return ka(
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
const $a = ({ key: e }) => e ?? null, no = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ge(e) || /* @__PURE__ */ Me(e) || K(e) ? { i: Fe, r: e, k: t, f: !!n } : e : null);
function f(e, t = null, n = null, o = 0, s = null, r = e === V ? 0 : 1, i = !1, a = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && $a(t),
    ref: t && no(t),
    scopeId: Ji,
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
    ctx: Fe
  };
  return a ? (go(l, n), r & 128 && e.normalize(l)) : n && (l.shapeFlag |= ge(n) ? 8 : 16), On > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  He && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && He.push(l), l;
}
const ye = Zc;
function Zc(e, t = null, n = null, o = 0, s = null, r = !1) {
  if ((!e || e === sa) && (e = et), jn(e)) {
    const a = sn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && go(a, n), On > 0 && !r && He) {
      const l = a.shapeFlag & 6 ? He.indexOf(e) : -1;
      l > -1 ? He[l] = a : He.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (df(e) && (e = e.__vccOpts), t) {
    t = ef(t);
    let { class: a, style: l } = t;
    a && !ge(a) && (t.class = $e(a)), se(l) && (/* @__PURE__ */ Ks(l) && !U(l) && (l = _e({}, l)), t.style = ze(l));
  }
  const i = ge(e) ? 1 : wa(e) ? 128 : No(e) ? 64 : se(e) ? 4 : K(e) ? 2 : 0;
  return f(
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
function ef(e) {
  return e ? /* @__PURE__ */ Ks(e) ? _e({}, e) : ua(e) ? _e({}, e[Ca] || e) : e : null;
}
function sn(e, t, n = !1, o = !1) {
  const { props: s, ref: r, patchFlag: i, children: a, transition: l } = e, c = t ? tf(s || {}, t) : s, p = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: c,
    key: c && $a(c),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? U(r) ? r.concat(no(t)) : [r, no(t)] : no(t)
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
    ssContent: e.ssContent && sn(e.ssContent),
    ssFallback: e.ssFallback && sn(e.ssFallback),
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
function Mt(e = " ", t = 0) {
  return ye(jo, null, e, t);
}
function Pe(e, t) {
  const n = ye(An, null, e);
  return n.staticCount = t, n;
}
function ee(e = "", t = !1) {
  return t ? (m(), Nt(et, null, e)) : ye(et, null, e);
}
function it(e) {
  return e == null || typeof e == "boolean" ? ye(et) : U(e) ? ye(
    V,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : jn(e) ? at(e) : ye(jo, null, String(e));
}
function at(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : sn(e);
}
function go(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (U(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), go(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !ua(t) ? t._ctx = Fe : s === 3 && Fe && (Fe.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (K(t)) {
    if (o & 65) {
      go(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Fe }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [Mt(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function tf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = $e([t.class, o.class]));
      else if (s === "style")
        t.style = ze([t.style, o.style]);
      else if ($o(s)) {
        const r = t[s], i = o[s];
        i && r !== i && !(U(r) && r.includes(i)) ? t[s] = r ? [].concat(r, i) : i : i == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !So(s) && (t[s] = i);
      } else s !== "" && (t[s] = o[s]);
  }
  return t;
}
function ot(e, t, n, o = null) {
  Ze(e, t, 7, [
    n,
    o
  ]);
}
const nf = /* @__PURE__ */ aa();
let Sa = 0;
function of() {
  return Sa;
}
function sf(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || nf, r = {
    uid: Sa++,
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
    scope: new Ai(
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
    propsOptions: ga(o, s),
    emitsOptions: la(o, s),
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = Oc.bind(null, r), e.ce && e.ce(r), r;
}
let Te = null;
const rf = () => Te || Fe;
let xo, Pn;
{
  const e = Co(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (r) => {
      s.length > 1 ? s.forEach((i) => i(r)) : s[0](r);
    };
  };
  xo = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Te = n
  ), Pn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Dn = n
  );
}
const Bn = (e) => {
  const t = Te;
  return xo(e), e.scope.on(), () => {
    e.scope.off(), xo(t);
  };
}, Tr = () => {
  Te && Te.scope.off(), xo(null);
};
function Ea(e) {
  return e.vnode.shapeFlag & 4;
}
let Dn = !1;
function af(e, t = !1, n = !1) {
  t && Pn(t);
  const { props: o, children: s } = e.vnode, r = Ea(e);
  Hc(e, o, r, t), qc(e, s, n || t);
  const i = r ? lf(e, t) : void 0;
  return t && Pn(!1), i;
}
function lf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ec);
  const { setup: o } = n;
  if (o) {
    pt();
    const s = e.setupContext = o.length > 1 ? ff(e) : null, r = Bn(e), i = Hn(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = vi(i);
    if (dt(), r(), (a || e.sp) && !$n(e) && ta(e), a) {
      if (i.then(Tr, Tr), t)
        return i.then((l) => {
          Pn(!0);
          try {
            zr(e, l, t);
          } finally {
            Pn(!1);
          }
        }).catch((l) => {
          zo(l, e, 0, void 0, !0), e.ssrRender = (c, p) => p("<!---->");
        });
      e.asyncDep = i;
    } else
      zr(e, i);
  } else
    Aa(e);
}
function zr(e, t, n) {
  K(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : se(t) && (e.setupState = Ui(t)), Aa(e);
}
function Aa(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || ct);
  {
    const s = Bn(e);
    pt();
    try {
      Ac(e);
    } finally {
      dt(), s();
    }
  }
}
const Ca = /* @__PURE__ */ Symbol(), cf = {
  get(e, t) {
    return Ae(e, "get", ""), t === Ca ? e : e[t];
  }
};
function ff(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, cf),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Po(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Ui(Wl(e.exposed)), {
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
function pf(e, t = !0) {
  return K(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function df(e) {
  return K(e) && "__vccOpts" in e;
}
const P = (e, t) => /* @__PURE__ */ Zl(e, t, Dn);
function uf(e, t, n) {
  try {
    ho(-1);
    const o = arguments.length;
    return o === 2 ? se(t) && !U(t) ? jn(t) ? ye(e, null, [t]) : ye(e, t) : ye(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && jn(n) && (n = [n]), ye(e, t, n));
  } finally {
    ho(1);
  }
}
const hf = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let hs;
const Nr = typeof window < "u" && window.trustedTypes;
if (Nr)
  try {
    hs = /* @__PURE__ */ Nr.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Ma = hs ? (e) => hs.createHTML(e) : (e) => e, gf = "http://www.w3.org/2000/svg", xf = "http://www.w3.org/1998/Math/MathML", mt = typeof document < "u" ? document : null, Ir = mt && /* @__PURE__ */ mt.createElement("template"), mf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? mt.createElementNS(gf, e) : t === "mathml" ? mt.createElementNS(xf, e) : n ? mt.createElement(e, { is: n }) : mt.createElement(e);
    return e === "select" && o && o.multiple != null && s.setAttribute("multiple", o.multiple), s;
  },
  createText: (e) => mt.createTextNode(e),
  createComment: (e) => mt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => mt.querySelector(e),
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
      Ir.innerHTML = Ma(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Ir.content;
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
}, yf = /* @__PURE__ */ Symbol("_vtc");
function bf(e, t, n) {
  const o = e[yf];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const mo = /* @__PURE__ */ Symbol("_vod"), Ta = /* @__PURE__ */ Symbol("_vsh"), vf = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[mo] = wf(e, n);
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
  e.style.display = t ? e[mo] : "none", e[Ta] = !t;
}
let Wn;
function wf(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (za(Wn || (Wn = document.createElement("div")), null, o), n = Wn.style.display, Wn.style.cssText = ""), n === "none" ? "" : n;
}
const _f = /* @__PURE__ */ Symbol(""), kf = /(?:^|;)\s*display\s*:/;
function za(e, t, n) {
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
      a != null ? Sf(
        e,
        i,
        !ge(t) && t ? t[i] : void 0,
        a
      ) || yn(o, i, a) : yn(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[_f];
      i && (n += ";" + i), o.cssText = n, r = kf.test(n);
    }
  } else t && e.removeAttribute("style");
  mo in e && ((!s || t !== n) && (e[mo] = r ? o.display : ""), e[Ta] && (o.display = "none"));
}
const Gn = /\s*!important$/;
function yn(e, t, n) {
  if (U(n))
    n.forEach((o) => yn(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    Gn.test(n) ? e.setProperty(t, n.replace(Gn, ""), "important") : e.setProperty(t, n);
  else {
    const o = $f(e, t);
    Gn.test(n) ? e.setProperty(
      Kt(o),
      n.replace(Gn, ""),
      "important"
    ) : e[o] = n;
  }
}
const Rr = ["Webkit", "Moz", "ms"], Go = {};
function $f(e, t) {
  const n = Go[t];
  if (n)
    return n;
  let o = je(t);
  if (o !== "filter" && o in e)
    return Go[t] = o;
  o = Ao(o);
  for (let s = 0; s < Rr.length; s++) {
    const r = Rr[s] + o;
    if (r in e)
      return Go[t] = r;
  }
  return t;
}
function Sf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ge(o) && n === o;
}
const Or = "http://www.w3.org/1999/xlink";
function jr(e, t, n, o, s, r = El(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Or, t.slice(6, t.length)) : e.setAttributeNS(Or, t, n) : n == null || r && !$i(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : ft(n) ? String(n) : n
  );
}
function Pr(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Ma(n) : n);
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
    a === "boolean" ? n = $i(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function Zt(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function Ef(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const Dr = /* @__PURE__ */ Symbol("_vei");
function Af(e, t, n, o, s = null) {
  const r = e[Dr] || (e[Dr] = {}), i = r[t];
  if (o && i)
    i.value = o;
  else {
    const [a, l] = Tf(t);
    if (o) {
      const c = r[t] = If(
        o,
        s
      );
      Zt(e, a, c, l);
    } else i && (Ef(e, a, i, l), r[t] = void 0);
  }
}
const Cf = /(Once|Passive|Capture)$/, Mf = /^on:?(?:Once|Passive|Capture)$/;
function Tf(e) {
  let t, n;
  for (; (n = e.match(Cf)) && !Mf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Kt(e.slice(2)), t];
}
let Jo = 0;
const zf = /* @__PURE__ */ Promise.resolve(), Nf = () => Jo || (zf.then(() => Jo = 0), Jo = Date.now());
function If(e, t) {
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
        const c = i[l];
        c && Ze(
          c,
          t,
          5,
          a
        );
      }
    } else
      Ze(
        s,
        t,
        5,
        [o]
      );
  };
  return n.value = e, n.attached = Nf(), n;
}
const Lr = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Rf = (e, t, n, o, s, r) => {
  const i = s === "svg";
  t === "class" ? bf(e, o, i) : t === "style" ? za(e, n, o) : $o(t) ? So(t) || Af(e, t, n, o, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Of(e, t, o, i)) ? (Pr(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && jr(e, t, o, i, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (jf(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ge(o))) ? Pr(e, je(t), o, r, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), jr(e, t, o, i));
};
function Of(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Lr(t) && K(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return Lr(t) && ge(n) ? !1 : t in e;
}
function jf(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = je(t);
  return Array.isArray(n) ? n.some((s) => je(s) === o) : Object.keys(n).some((s) => je(s) === o);
}
const Fr = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return U(t) ? (n) => eo(t, n) : t;
};
function Pf(e) {
  e.target.composing = !0;
}
function Hr(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Jn = /* @__PURE__ */ Symbol("_assign"), Xn = /* @__PURE__ */ Symbol("_initialValue");
function Xo(e, t, n) {
  return t && (e = e.trim()), n && (e = Fs(e)), e;
}
const Df = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[Xn] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Xn] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Jn] = Fr(s);
    const r = o || s.props && s.props.type === "number";
    Zt(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Jn](Xo(e.value, n, r));
    }), (n || r) && Zt(e, "change", () => {
      e.value = Xo(e.value, n, r);
    }), t || (Zt(e, "compositionstart", Pf), Zt(e, "compositionend", Hr), Zt(e, "change", Hr));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", r = e[Xn];
    delete e[Xn], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[Jn](Xo(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: r } }, i) {
    if (e[Jn] = Fr(i), e.composing) return;
    const a = (r || e.type === "number") && !/^0\d/.test(e.value) ? Fs(e.value) : e.value, l = t ?? "";
    if (a === l)
      return;
    const c = e.getRootNode();
    (c instanceof Document || c instanceof ShadowRoot) && c.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === l) || (e.value = l);
  }
}, Lf = /* @__PURE__ */ _e({ patchProp: Rf }, mf);
let Br;
function Ff() {
  return Br || (Br = Kc(Lf));
}
const Hf = ((...e) => {
  const t = Ff().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = Vf(o);
    if (!s) return;
    const r = t._component;
    !K(r) && !r.render && !r.template && (r.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, Bf(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function Bf(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Vf(e) {
  return ge(e) ? document.querySelector(e) : e;
}
const Uf = {
  CHAT_CHANGED: "chat_id_changed",
  CHARACTER_EDITED: "character_edited",
  CHARACTER_DELETED: "characterDeleted",
  CHARACTER_RENAMED: "character_renamed"
};
class Ke extends Error {
  constructor(t, n) {
    super(t, n), this.name = "TavernAdapterError";
  }
}
function Na() {
  return globalThis.SillyTavern;
}
function qf(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function Qs() {
  var e;
  try {
    return typeof ((e = Na()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Wt() {
  const e = Na();
  if (!e || typeof e.getContext != "function")
    throw new Ke(
      "无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。"
    );
  let t;
  try {
    t = e.getContext();
  } catch (n) {
    throw new Ke("无法连接酒馆：调用 SillyTavern.getContext() 失败。", {
      cause: n
    });
  }
  if (!t || typeof t != "object")
    throw new Ke("无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。");
  return t;
}
function Ln() {
  let e;
  try {
    e = Wt();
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
function Yf() {
  let e;
  try {
    e = Wt().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...Uf };
  if (t && typeof t == "object")
    for (const [o, s] of Object.entries(t))
      typeof s == "string" && (n[o] = s);
  if (e && typeof e == "object")
    for (const [o, s] of Object.entries(e))
      typeof s == "string" && (n[o] = s);
  return n;
}
function Kf() {
  let e;
  try {
    e = Wt().eventSource;
  } catch {
    e = void 0;
  }
  if (e && typeof e.on == "function")
    return e;
  const t = globalThis.eventSource;
  if (t && typeof t.on == "function")
    return t;
  throw new Ke("无法订阅酒馆事件：eventSource 不可用。");
}
function Wf(e) {
  const t = Yf();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function rn(e, t) {
  if (typeof t != "function")
    throw new Ke("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new Ke("订阅酒馆事件失败：事件名不能为空。");
  const n = Wf(e), o = Kf();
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
function Gf() {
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
function Jf() {
  let e;
  try {
    const o = Wt();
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
    const o = Gf();
    o && (t["X-CSRF-Token"] = o);
  }
  return t;
}
async function Xf(e) {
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
async function Qf(e, t) {
  if (!e || typeof e != "object")
    throw new Ke("保存角色卡失败：当前角色不存在或尚未加载。");
  const n = e.avatar;
  if (typeof n != "string" || n.trim() === "")
    throw new Ke(
      "保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。"
    );
  const o = globalThis.fetch;
  if (typeof o != "function")
    throw new Ke("保存角色卡失败：当前环境不支持 fetch。");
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
  } catch (c) {
    throw new Ke("保存角色卡失败：小手机状态无法序列化为 JSON。", {
      cause: c
    });
  }
  let i;
  try {
    i = await o("/api/characters/merge-attributes", {
      method: "POST",
      headers: Jf(),
      body: r
    });
  } catch (c) {
    throw new Ke(
      `保存角色卡失败：无法连接酒馆服务器（${qf(c)}）。角色卡内原数据未改动。`,
      { cause: c }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const c = i && typeof i.status == "number" ? i.status : 0, p = i && typeof i.statusText == "string" ? i.statusText : "", d = await Xf(i), h = c ? `HTTP ${c}${p ? ` ${p}` : ""}` : "未知状态";
    throw new Ke(
      `保存角色卡失败：酒馆返回 ${h}${d ? `（${d}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, l = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  l.smallphone = t, a.extensions = l, e.data = a;
}
const Ia = "smallphone", Tt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, Zf = 0, ep = 1;
class gs extends Error {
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
function Zs(e) {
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
function Ra(e) {
  const t = fn(e);
  return ue(t) ? t : {};
}
function pn(e) {
  const t = fn(e);
  return Array.isArray(t) ? t : [];
}
function xs(e) {
  if (Array.isArray(e))
    return e.map((t) => xs(t));
  if (ue(e)) {
    const t = {};
    for (const [n, o] of Object.entries(e))
      t[n] = xs(o);
    return t;
  }
  return e;
}
function Oa(e) {
  if (!e || typeof e != "object") return {};
  const t = e.data;
  if (!ue(t)) return {};
  const n = t.extensions;
  if (!ue(n)) return {};
  const o = n[Tt.extension];
  if (!ue(o)) return {};
  const s = fn(o[Tt.variables]);
  return ue(s) ? s : {};
}
function tp(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!ue(t)) return;
  const n = t.extensions;
  if (ue(n))
    return n[Ia];
}
function ja(e) {
  if (!ue(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!ue(t) || !ue(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!ue(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !ue(n.map) || !ue(e.modules)) return !1;
  const o = e.settings;
  return !(!ue(o) || !ue(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function np(e) {
  const t = Ra(e);
  return {
    id: Zs(t.id) ?? "user",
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
    roleCode: Zf
  };
}
function op(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: Zs(n.id) ?? `legacy-contact-${o + 1}`,
      name: le(n.name),
      nickname: le(n.nickname),
      avatar: le(n.avatar),
      email: le(n.email),
      chatBg: le(n.chatBg),
      dynamicBg: le(n.dynamicBg),
      onlineStyle: le(n.onlineStyle),
      roleCode: ep + o
    });
  }
  return t;
}
function Vr(e) {
  const t = fn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function sp(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: Zs(n.id) ?? `legacy-group-${o + 1}`,
      name: le(n.name),
      avatar: le(n.avatar),
      mainMembers: Vr(n.mainMembers),
      otherMembers: Vr(n.otherMembers),
      description: le(n.description),
      chatBg: le(n.chatBg)
    });
  }
  return t;
}
function Ur(e) {
  return pn(e).filter((t) => typeof t == "string" && t !== "");
}
function rp(e) {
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
function ip(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function yo(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function ap(e) {
  const t = yo(e[Tt.stickers]), n = yo(e[Tt.stickerLibrary]), o = [], s = /* @__PURE__ */ new Set();
  for (const r of [...t, ...n]) {
    const i = `${r.name}\0${r.url}`;
    s.has(i) || (s.add(i), o.push(r));
  }
  return o;
}
function lp(e) {
  const t = fn(e);
  return ue(t) ? xs(t) : { name: "", districts: [] };
}
function cp(e, t) {
  return {
    backgrounds: Ur(e.backgrounds),
    randomAvatars: Ur(e.randomAvatars),
    music: rp(e.music),
    fonts: ip(e.fonts),
    stickers: ap(t),
    map: lp(e.map)
  };
}
function fp(e, t = Date.now()) {
  const n = Oa(e), o = Ra(n[Tt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: np(o.user),
      contacts: op(o.characters),
      groups: sp(o.groups)
    },
    assets: cp(o, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function pp(e) {
  const t = Oa(e), n = fn(t[Tt.phoneData]);
  return ue(n) && Object.keys(n).length > 0 ? !0 : yo(t[Tt.stickers]).length > 0 || yo(t[Tt.stickerLibrary]).length > 0;
}
function ms(e) {
  const t = tp(e);
  if (t != null) {
    if (!ja(t))
      throw new gs(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: fp(e),
    isNew: !0,
    source: pp(e) ? "legacy" : "empty"
  };
}
async function dp(e, t) {
  if (!e || typeof e != "object")
    throw new gs("保存小手机数据失败：当前没有可保存的角色。");
  if (!ja(t))
    throw new gs("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, o = Date.now(), s = o > n ? o : n + 1, r = { ...t, updatedAt: s };
  await Qf(e, r), t.updatedAt = s;
  const i = ue(e.data) ? e.data : {}, a = ue(i.extensions) ? i.extensions : {};
  return a[Ia] = t, i.extensions = a, e.data = i, t;
}
function up(e, t = {}) {
  if (typeof e != "function") return () => {
  };
  const n = Array.isArray(t.events) && t.events.length > 0 ? t.events.filter((i) => typeof i == "string" && i !== "") : ["CHAT_CHANGED", "CHARACTER_EDITED"], o = [];
  for (const i of n)
    try {
      o.push(
        rn(i, () => {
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
let Et = null, vt = null, Qo = !1;
function bo(e) {
  return e instanceof Error ? e.message : String(e);
}
async function Pa() {
  if (!($.initialized || Qo)) {
    Qo = !0;
    try {
      if (!Qs()) {
        $.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = Ln();
      if ($.character = e, !e) {
        $.error = "当前没有选中角色卡，请先进到一张角色卡。", $.ready = !0, $.initialized = !0;
        return;
      }
      const t = ms(e);
      $.state = t.state, $.savedAt = t.state.updatedAt || null, $.error = null, $.ready = !0, $.initialized = !0, t.isNew && await Do(), Et == null || Et(), Et = up((n) => {
        var o;
        if (!n) {
          $.character = null, $.state = null, $.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((o = $.character) == null ? void 0 : o.avatar) && $.state) {
          if (!$.saving)
            try {
              const s = ms(n);
              s.source === "smallphone" && ($.state = s.state, $.character = n);
            } catch (s) {
              $.error = bo(s);
            }
          return;
        }
        Da(n);
      });
    } catch (e) {
      $.error = bo(e), $.ready = !0, $.initialized = !0;
    } finally {
      Qo = !1;
    }
  }
}
async function Da(e = Ln()) {
  try {
    if (vt && (clearTimeout(vt), vt = null), $.character = e, $.error = null, $.activeModule = null, $.activeConversation = null, !e) {
      $.state = null, $.error = "当前没有选中角色卡。";
      return;
    }
    const t = ms(e);
    $.state = t.state, $.savedAt = t.state.updatedAt || null, $.saveError = null, t.isNew && await Do();
  } catch (t) {
    $.state = null, $.error = bo(t);
  }
}
function er(e = 350) {
  vt && clearTimeout(vt), vt = setTimeout(() => {
    vt = null, Do();
  }, e);
}
async function Do() {
  const e = $.character, t = $.state;
  if (!e || !t) return !1;
  $.saving = !0;
  try {
    return await dp(/* @__PURE__ */ X(e), /* @__PURE__ */ X(t)), $.savedAt = t.updatedAt, $.saveError = null, !0;
  } catch (n) {
    return $.saveError = bo(n), !1;
  } finally {
    $.saving = !1;
  }
}
function qr() {
  $.visible = !0, $.initialized || Pa();
}
function Yr() {
  $.visible = !1;
}
function Qn(e) {
  $.activeModule = e, $.activeConversation = null;
}
function an() {
  $.activeModule = null, $.activeConversation = null;
}
function hp() {
  vt && clearTimeout(vt), Et == null || Et(), Et = null;
}
const gp = 4, xp = 2, La = 1, mp = 65535, yp = 0, bp = 255, vp = 0, ys = 2e3, Kr = 2099;
class qt extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const wp = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, _p = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function Ee(e) {
  return String(e).padStart(2, "0");
}
function kp(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function $p(e, t) {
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
      return kp(e) ? 29 : 28;
    default:
      return 0;
  }
}
function Fa(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > $p(e.year, e.month) ? `${e.year} 年 ${Ee(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function Wr(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new qt(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new qt(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function Sp(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new qt("日期时间无效：Invalid Date");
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
    throw new qt(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = wp.exec(t);
  if (!n)
    throw new qt(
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
function bs(e, t, n) {
  let o, s, r;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, s = e.floor, r = e.roleCode) : (o = e, s = t, r = n), Wr("楼层号 floor", s, La, mp), Wr("角色编码 roleCode", r, yp, bp);
  const i = Sp(o);
  if (i.year < ys || i.year > Kr)
    throw new qt(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${ys}–${Kr}`
    );
  const a = Fa(i);
  if (a !== null)
    throw new qt(`日期时间无效：${a}`);
  const l = s.toString(16).toUpperCase().padStart(gp, "0"), c = r.toString(16).toUpperCase().padStart(xp, "0"), p = Ee(i.year % 100) + Ee(i.month) + Ee(i.day) + Ee(i.hour) + Ee(i.minute) + Ee(i.second);
  return `${l}${p}${c}`;
}
function vs(e) {
  if (typeof e != "string")
    return null;
  const t = _p.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < La)
    return null;
  const s = {
    year: ys + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (Fa(s) !== null)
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
    isSelf: i === vp
  };
}
function Ha(e) {
  return typeof e == "string" && vs(e) !== null;
}
const Ep = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Ap = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, Cp = /^[0-9A-Za-z]{18}$/, Mp = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, Tp = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function zp(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (h, x, w, S) => {
    var C;
    (C = t.onIssue) == null || C.call(t, { line: h, code: x, message: w, raw: S });
  }, o = e.split(/\r\n|\r|\n/), s = [];
  let r = null, i = null;
  for (let h = 0; h < o.length; h += 1) {
    const x = o[h], w = h + 1, S = x.trim();
    if (S === "")
      continue;
    const C = Ep.exec(S);
    if (C !== null) {
      const xe = C[2].trim();
      if (i = null, xe === "") {
        r = null, n(w, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", x);
        continue;
      }
      r = {
        kind: C[1] === "私聊" ? "private" : "group",
        conversationName: xe,
        startLine: w
      };
      continue;
    }
    const j = S.split(/\s+/, 1)[0] ?? "";
    if (!Cp.test(j))
      continue;
    if (r === null) {
      n(w, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", x);
      continue;
    }
    const D = Ap.exec(S);
    if (D === null) {
      n(w, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", x);
      continue;
    }
    const B = D[1], q = vs(B);
    if (q === null) {
      n(w, "invalid-id", `消息编号无效：${B}`, x);
      continue;
    }
    const te = Number(D[2]), H = Number(D[3]), J = D[4] === void 0 ? 0 : Number(D[4]);
    if (te !== q.hour || H !== q.minute || J !== q.second) {
      n(
        w,
        "time-mismatch",
        `显示时间 ${String(te).padStart(2, "0")}:${String(H).padStart(2, "0")}:${String(J).padStart(2, "0")} 与编号中的时间 ${q.dateTime} 不一致`,
        x
      );
      continue;
    }
    const ne = D[5].trim();
    let me, de;
    if (r.kind === "group") {
      const xe = /^(\S+)\s+(\S.*)$/.exec(ne);
      if (xe === null || xe[1].startsWith("@")) {
        n(w, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", x);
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
      line: w,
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
  const l = /* @__PURE__ */ new Map(), c = (h) => {
    var C;
    const x = a.get(h);
    if (x !== void 0)
      return x;
    if (l.has(h))
      return l.get(h) ?? null;
    const w = (C = t.resolveSender) == null ? void 0 : C.call(t, h), S = typeof w == "string" && w.trim() !== "" ? w.trim() : null;
    return l.set(h, S), S;
  }, p = (h) => {
    const { text: x, line: w, raw: S } = h, C = [], j = /* @__PURE__ */ new Set(), D = x.replace(Mp, (de, W) => (vs(W) === null ? n(w, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${W}`, S) : j.has(W) || (j.add(W), C.push(W)), " ".repeat(de.length))), B = [], q = /* @__PURE__ */ new Set();
    for (const de of D.matchAll(Tp)) {
      const W = de[1];
      q.has(W) || (q.add(W), B.push(W));
    }
    const te = /* @__PURE__ */ new Map();
    for (const de of C) {
      const W = c(de);
      W !== null && te.set(de, W);
    }
    const H = C[0] ?? null, J = H === null ? null : te.get(H) ?? null, ne = [...B], me = new Set(ne);
    for (const de of C) {
      const W = te.get(de);
      W !== void 0 && !me.has(W) && (me.add(W), ne.push(W));
    }
    return { quotedId: H, quotedIds: C, quotedSender: J, mentions: B, mentionedNames: ne };
  }, d = [];
  for (const h of s) {
    const x = {
      kind: h.kind,
      conversationName: h.conversationName,
      messages: [],
      startLine: h.startLine
    };
    for (const w of h.messages) {
      const S = p(w);
      x.messages.push({
        ...w.decoded,
        kind: w.kind,
        conversationName: w.conversationName,
        sender: w.sender,
        text: w.text,
        quotedId: S.quotedId,
        quotedIds: S.quotedIds,
        quotedSender: S.quotedSender,
        mentions: S.mentions,
        mentionedNames: S.mentionedNames,
        line: w.line
      });
    }
    d.push(x);
  }
  return { blocks: d };
}
function Np(e, t = {}) {
  const { blocks: n } = zp(e, t), o = [];
  for (const s of n)
    for (const r of s.messages)
      o.push(r);
  return o;
}
const Ip = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, Rp = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, Op = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Lt(e) {
  return String(e).padStart(2, "0");
}
function jp(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function Pp(e) {
  const { year: t, month: n, day: o } = jp(e);
  return `${t}-${Lt(n)}-${Lt(o)}`;
}
function Dp(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = Pp(t.date), s = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, r = Math.min(Math.max(s, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), l = [];
  let c = null;
  for (let p = 0; p < a.length; p += 1) {
    const d = a[p], h = p + 1, x = d.trim();
    if (x === "") {
      l.push(d);
      continue;
    }
    const w = Ip.exec(x);
    if (w) {
      c = {
        kind: w[1] === "私聊" ? "private" : "group",
        conversationName: w[2].trim()
      }, l.push(d);
      continue;
    }
    if (c === null) {
      l.push(d);
      continue;
    }
    const S = Rp.exec(x);
    if (S && Ha(S[1])) {
      i.add(S[1]), n.ids.push({
        line: h,
        id: S[1],
        kind: c.kind,
        conversationName: c.conversationName,
        sender: ""
      }), l.push(d);
      continue;
    }
    const C = Op.exec(x);
    if (!C) {
      l.push(d);
      continue;
    }
    const j = Number(C[1]), D = Number(C[2]), B = C[3].trim();
    if (j > 23 || D > 59 || B === "") {
      n.skippedLines.push(h), l.push(d);
      continue;
    }
    let q, te;
    if (c.kind === "private")
      q = c.conversationName, te = B;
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
    const H = Math.min(Math.max(Math.floor(t.roleCodeForSender(q, c.kind, c.conversationName)), 0), 255);
    let J = 0, ne = "";
    for (; J < 60; J += 1) {
      const W = bs({
        dateTime: `${o} ${Lt(j)}:${Lt(D)}:${Lt(J)}`,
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
    i.add(ne), n.ids.push({ line: h, id: ne, kind: c.kind, conversationName: c.conversationName, sender: q });
    const me = `${Lt(j)}:${Lt(D)}`, de = c.kind === "private" ? te : `${q} ${te}`;
    l.push(`${ne} ${me} ${de}`);
  }
  return n.text = l.join(`
`), n;
}
function Yt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Zo(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Ba(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function Va(e) {
  return !Yt(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: Zo(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: Zo(e.mentions),
    mentionedNames: Zo(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode
  };
}
function Lp(e) {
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
function es(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function Fp(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && es(e.quotedIds, t.quotedIds) && es(e.mentions, t.mentions) && es(e.mentionedNames, t.mentionedNames);
}
function Ua() {
  var n;
  const e = (n = $.state) == null ? void 0 : n.modules;
  if (!Yt(e)) return [];
  const t = e.messages;
  return !Yt(t) || !Array.isArray(t.records) ? [] : t.records;
}
function Hp() {
  const e = $.state;
  if (!e) return null;
  Yt(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (Yt(n) && Array.isArray(n.records))
    return n;
  const o = { records: [] };
  return t.messages = o, o;
}
function tr() {
  const e = Ua();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = Va(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort(Ba);
}
function Bp(e, t) {
  return tr().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function ts(e, t) {
  return `${e}:${t}`;
}
function Vp() {
  var i;
  const e = (i = $.state) == null ? void 0 : i.profile, t = tr(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const a of t) {
    const l = ts(a.kind, a.conversationName);
    n.set(l, a), o.set(l, (o.get(l) ?? 0) + 1);
  }
  const s = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", c = ts("private", l);
    s.push({
      key: c,
      kind: "private",
      name: l,
      title: typeof a.nickname == "string" && a.nickname || a.name || "未命名联系人",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(c) ?? null,
      messageCount: o.get(c) ?? 0
    });
  }
  const r = [];
  for (const a of (e == null ? void 0 : e.groups) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.name == "string" ? a.name : "", c = ts("group", l);
    r.push({
      key: c,
      kind: "group",
      name: l,
      title: l || "未命名群聊",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(c) ?? null,
      messageCount: o.get(c) ?? 0
    });
  }
  return { private: s, group: r };
}
function Zn() {
  return { parsed: 0, added: 0, updated: 0 };
}
function Up(e, t, n) {
  var r, i;
  const o = ((i = (r = $.state) == null ? void 0 : r.profile) == null ? void 0 : i.contacts) ?? [];
  for (const a of o) {
    if (!a || typeof a != "object") continue;
    if ([a.nickname, a.name].filter(
      (c) => typeof c == "string" && c.trim() !== ""
    ).includes(e)) {
      const c = Number(a.roleCode);
      if (Number.isInteger(c) && c >= 0 && c <= 255) return c;
    }
  }
  let s = 2166136261;
  for (const a of e)
    s ^= a.codePointAt(0) ?? 0, s = Math.imul(s, 16777619) >>> 0;
  return 16 + s % 240;
}
function oo(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !$.state) return Zn();
  const n = /* @__PURE__ */ new Map();
  for (const p of Ua()) {
    const d = Va(p);
    d !== null && n.set(d.id, d);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(nr().length + 1, 65535), s = t.date ?? /* @__PURE__ */ new Date(), r = Dp(e, { floor: o, date: s, roleCodeForSender: Up }), i = Np(r.text, {
    resolveSender: (p) => {
      var d;
      return ((d = n.get(p)) == null ? void 0 : d.sender) ?? null;
    }
  });
  if (i.length === 0) return Zn();
  const a = Hp();
  if (!a) return Zn();
  let l = 0, c = 0;
  for (const p of i) {
    const d = Lp(p), h = n.get(d.id);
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
    Fp(h, x) || (n.set(d.id, x), c += 1);
  }
  for (const [p, d] of n) {
    if (d.quotedId === null || d.quotedSender !== null) continue;
    const h = n.get(d.quotedId);
    h !== void 0 && h.sender !== "" && (n.set(p, { ...d, quotedSender: h.sender }), c += 1);
  }
  return l === 0 && c === 0 ? { parsed: i.length, added: 0, updated: 0 } : (a.records = [...n.values()].sort(Ba), er(), { parsed: i.length, added: l, updated: c });
}
function so(e) {
  return !Yt(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function nr() {
  try {
    const e = Wt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const Gr = 30;
function ws(e = Gr) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!$.state) return t;
  const n = nr();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : Gr, s = [], r = [];
  for (let i = n.length - 1; i >= 0 && s.length < o; i -= 1) {
    const a = n[i];
    so(a) && (s.push(a), r.push(i));
  }
  s.reverse(), r.reverse();
  for (let i = 0; i < s.length; i += 1) {
    const a = s[i];
    t.scanned += 1;
    const l = oo(a.mes, {
      floor: r[i] + 1,
      date: _s(a)
    });
    t.parsed += l.parsed, t.added += l.added, t.updated += l.updated;
  }
  return t;
}
function qp(e) {
  for (const n of e)
    if (so(n)) return oo(n.mes);
  const t = nr();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const s = t[o];
    if (so(s))
      return oo(s.mes, {
        floor: o + 1,
        date: _s(s)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (so(o))
      return oo(o.mes, {
        floor: n + 1,
        date: _s(o)
      });
  }
  return null;
}
function _s(e) {
  const t = Yt(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const Yp = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let qa = [];
function Kp() {
  Jr();
  const e = [];
  for (const t of Yp)
    try {
      e.push(
        rn(t, (...n) => {
          try {
            qp(n);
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
      rn("CHAT_CHANGED", () => {
        try {
          ws();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return qa = e, Jr;
}
function Jr() {
  for (const e of qa.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const St = /* @__PURE__ */ new Map(), ln = /* @__PURE__ */ Fn([]);
function Wp(e, t) {
  return ln.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function Gp() {
  ln.splice(0, ln.length);
}
function Xr(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function Jp(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = Wt();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let s = e.getTime(), r = bs({ dateTime: new Date(s), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (St.has(r) || ln.some((l) => l.id === r)); i += 1)
    s += 1e3, r = bs({ dateTime: new Date(s), floor: o, roleCode: 0 });
  return r;
}
function Xp(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function Ya(e, t) {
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
function Qp(e) {
  return `(${e})`;
}
function Zp(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function ed(e, t) {
  const n = Qp(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : Zp(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function td(e, t, n) {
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
    r = Jp(/* @__PURE__ */ new Date());
  } catch (l) {
    return { ok: !1, error: `生成消息编号失败：${Xr(l)}` };
  }
  const i = Date.now();
  St.set(r, { id: r, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; St.size > a; ) {
    const l = St.keys().next().value;
    if (l === void 0) break;
    St.delete(l);
  }
  try {
    Ya(s, ed(s.value, r));
  } catch (l) {
    return St.delete(r), { ok: !1, error: `无法写入酒馆输入栏：${Xr(l)}` };
  }
  return ln.push({
    id: r,
    kind: e,
    conversationName: t,
    text: o,
    createdAt: i,
    status: "pending"
  }), { ok: !0, id: r };
}
const Qr = /\(([0-9A-F]{18})\)/g;
function or(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  Qr.lastIndex = 0;
  const o = t.replace(Qr, (c, p) => {
    const d = St.get(p);
    return d === void 0 || n.some((h) => h.id === p) ? c : (n.push(d), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const s = /\u0001(\d+)\u0001/g;
  let r = "", i = 0, a;
  for (; (a = s.exec(o)) !== null; ) {
    const c = n[Number(a[1])], p = Xp(c), d = o.slice(i, a.index);
    d === "" ? r !== "" && (r += `

`) : /^\s+$/.test(d) ? r !== "" ? r += `

` : r += d : (r += d, r = `${r.replace(/\s+$/, "")}

`), r += p, i = s.lastIndex;
  }
  const l = o.slice(i);
  l !== "" && (/^\s+$/.test(l) || (r !== "" && (r += `

`), r += l.replace(/^\s+/, ""))), Ya(e, r);
  for (const c of n) {
    St.delete(c.id);
    const p = ln.find((d) => d.id === c.id);
    p && (p.status = "expanded");
  }
  return !0;
}
function nd(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function Zr(e) {
  if (nd(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    or(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function ei(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      or(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", o);
    }
}
function ti(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      or(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", o);
    }
}
let Cn = null;
function od() {
  return sd(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", Zr, !0), document.addEventListener("keydown", ei, !0), document.addEventListener("submit", ti, !0), Cn = () => {
    document.removeEventListener("click", Zr, !0), document.removeEventListener("keydown", ei, !0), document.removeEventListener("submit", ti, !0), Cn = null;
  }, Cn);
}
function sd() {
  const e = Cn;
  Cn = null, e && e();
}
const rd = /* @__PURE__ */ he({
  __name: "PhoneFab",
  setup(e) {
    return (t, n) => (m(), y("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: n[0] || (n[0] = //@ts-ignore
      (...o) => oe(qr) && oe(qr)(...o))
    }, [...n[1] || (n[1] = [
      f("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1),
      f("span", { class: "sp-fab-label" }, "小手机", -1)
    ])]));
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
const id = 26;
function ad(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function Ka(e, t = id) {
  const n = ad(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const ld = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function cd(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(ld, (s, r) => Ha(r) ? (t = !0, "") : s);
  return t ? n.split(`
`).map((s) => s.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function sr(e) {
  const t = cd(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function fd(e, t, n) {
  return n ? `回复 ${n.sender}：${Ka(sr(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function pd(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function dd(e) {
  if (!e) return "暂无消息";
  const t = Ka(sr(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const ud = {
  key: 0,
  class: "sp-avatar-initial"
}, hd = ["src"], Tn = /* @__PURE__ */ he({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ we(!1), o = /* @__PURE__ */ we(!1);
    Ve(
      () => t.src,
      () => {
        n.value = !1, o.value = !1;
      }
    );
    const s = P(() => t.src !== "" && !n.value), r = P(() => !s.value || !o.value), i = P(() => Array.from((t.name ?? "").trim())[0] ?? "?"), a = P(() => {
      let l = 0;
      for (const c of t.name ?? "")
        l = l * 31 + c.codePointAt(0) >>> 0;
      return l % 6;
    });
    return (l, c) => (m(), y("span", {
      class: $e(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + a.value]]),
      "aria-hidden": "true"
    }, [
      r.value ? (m(), y("span", ud, A(i.value), 1)) : ee("", !0),
      s.value ? Xi((m(), y("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: c[0] || (c[0] = (p) => o.value = !0),
        onError: c[1] || (c[1] = (p) => n.value = !0)
      }, null, 40, hd)), [
        [vf, o.value]
      ]) : ee("", !0)
    ], 2));
  }
}), gd = ["data-conversation-kind", "data-conversation-name"], xd = { class: "chat-header" }, md = { class: "chat-identity" }, yd = { class: "chat-identity-text" }, bd = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, vd = { class: "chat-online" }, wd = ["aria-label"], _d = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, kd = { class: "sp-chat-empty-title" }, $d = { class: "sp-chat-empty-hint" }, Sd = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, Ed = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], Ad = { class: "msg-stack" }, Cd = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, Md = { class: "msg-bubble sp-msg-bubble" }, Td = ["data-quoted-id", "title"], zd = { class: "msg-quote-text" }, Nd = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, Id = ["src", "alt"], Rd = ["datetime"], Od = ["data-message-id", "data-local-status", "title"], jd = { class: "msg-stack msg-stack--out" }, Pd = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, Dd = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, Ld = ["src", "alt"], Fd = { class: "msg-out-meta" }, Hd = { class: "msg-time sp-msg-time" }, Bd = ["title"], Vd = { class: "chat-composer sp-composer" }, Ud = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, qd = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, Yd = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, Kd = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, Wd = {
  key: 0,
  class: "sticker-empty"
}, Gd = {
  key: 1,
  class: "sticker-grid"
}, Jd = ["data-sticker-name", "title", "aria-label", "onClick"], Xd = ["src", "alt"], Qd = { class: "sticker-name" }, Zd = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, eu = ["aria-label", "onClick"], tu = { class: "chat-input-row" }, nu = ["aria-expanded"], ou = ["disabled"], su = /* @__PURE__ */ he({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = P(() => n.conversation.kind === "group"), r = P(() => Bp(n.conversation.kind, n.conversation.name)), i = P(() => Wp(n.conversation.kind, n.conversation.name)), a = P(() => {
      var O;
      return ((O = $.state) == null ? void 0 : O.profile.contacts) ?? [];
    }), l = P(() => {
      var O;
      return ((O = $.state) == null ? void 0 : O.profile.groups) ?? [];
    }), c = P(() => {
      var O;
      return ((O = $.state) == null ? void 0 : O.profile.user.avatar) ?? "";
    }), p = P(() => {
      const O = /* @__PURE__ */ new Map();
      for (const R of tr()) O.set(R.id, R);
      return O;
    }), d = P(() => {
      if (s.value) {
        const R = l.value.find((N) => N.name === n.conversation.name);
        return (R == null ? void 0 : R.chatBg) ?? "";
      }
      const O = a.value.find(
        (R) => (R.nickname || R.name) === n.conversation.name || R.nickname === n.conversation.title
      );
      return (O == null ? void 0 : O.chatBg) ?? "";
    }), h = P(() => d.value !== ""), x = P(
      () => d.value ? { backgroundImage: `url("${d.value.replace(/"/g, "%22")}")` } : {}
    );
    function w(O) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const R = a.value.find((N) => N.nickname === O || N.name === O);
      return (R == null ? void 0 : R.avatar) ?? "";
    }
    function S(O) {
      return O.kind === "private" ? n.conversation.avatar : w(O.sender);
    }
    function C(O) {
      return O.quotedId ? fd(O.quotedId, O.quotedSender, p.value.get(O.quotedId)) : "";
    }
    function j(O) {
      var G;
      const N = (((G = $.state) == null ? void 0 : G.assets.stickers) ?? []).find((Ne) => Ne.name === O);
      return (N == null ? void 0 : N.url) ?? "";
    }
    function D(O, R) {
      const N = R ? sr(O) : O, G = [], Ne = /\[表情[：:]([^\]\n]+)\]/g;
      let We = 0, Gt;
      for (; (Gt = Ne.exec(N)) !== null; ) {
        const u = j(Gt[1].trim());
        u && (Gt.index > We && G.push({ kind: "text", value: N.slice(We, Gt.index) }), G.push({ kind: "sticker", name: Gt[1].trim(), url: u }), We = Ne.lastIndex);
      }
      return We < N.length && G.push({ kind: "text", value: N.slice(We) }), G.length === 0 && G.push({ kind: "text", value: N }), G;
    }
    function B(O) {
      const R = /^(\d{4})-(\d{2})-(\d{2})/.exec(O.dateTime);
      return R ? `${Number(R[1])}年${Number(R[2])}月${Number(R[3])}日` : "";
    }
    function q(O) {
      const R = new Date(O);
      return Number.isFinite(R.getTime()) ? `${R.getFullYear()}年${R.getMonth() + 1}月${R.getDate()}日` : "";
    }
    const te = P(() => {
      const O = [];
      let R = "";
      for (const N of r.value) {
        const G = B(N), Ne = G !== R;
        G !== "" && (R = G), O.push({ type: "record", key: "r-" + N.id, record: N, dateLabel: G, showDate: Ne });
      }
      for (const N of i.value) {
        const G = q(N.createdAt), Ne = G !== R;
        G !== "" && (R = G), O.push({ type: "local", key: "l-" + N.id, bubble: N, dateLabel: G, showDate: Ne });
      }
      return O;
    }), H = /* @__PURE__ */ we(""), J = /* @__PURE__ */ we(null), ne = /* @__PURE__ */ we(null), me = /* @__PURE__ */ we(null), de = P(() => H.value.trim().length > 0), W = /* @__PURE__ */ we(!1), xe = /* @__PURE__ */ we("none"), Rt = P(() => {
      var O;
      return ((O = $.state) == null ? void 0 : O.assets.stickers) ?? [];
    }), dn = ["😀", "😄", "😁", "😊", "🥰", "😍", "😘", "😳", "🥺", "😭", "😤", "😡", "😴", "🤔", "🙃", "😎", "🤗", "😋", "😜", "🤭", "😶", "😔", "🥳", "😇", "👍", "👏", "🙏", "❤️", "💔", "✨", "🌸", "🎉", "☕", "🌙", "⭐", "🍀"];
    function Vn() {
      W.value = !W.value, W.value || (xe.value = "none");
    }
    function ke(O) {
      xe.value = xe.value === O ? "none" : O;
    }
    function fe(O) {
      J.value !== null && (J.value = null), H.value = H.value + O, W.value = !1, xe.value = "none", xn(() => {
        var R;
        qe(), (R = ne.value) == null || R.focus(), ht();
      });
    }
    function re(O) {
      fe(`[表情：${O}]`);
    }
    function ut(O) {
      fe(O);
    }
    function ht() {
      const O = me.value;
      O && (O.scrollTop = O.scrollHeight);
    }
    function qe() {
      const O = ne.value;
      if (!O) return;
      O.style.height = "auto";
      const R = Math.min(Math.max(O.scrollHeight, 38), 96);
      O.style.height = `${R}px`;
    }
    function De() {
      J.value !== null && (J.value = null), qe();
    }
    function Un() {
      if (!de.value) return;
      const O = td(n.conversation.kind, n.conversation.name, H.value);
      if (!O.ok) {
        J.value = O.error ?? "发送失败，请稍后重试。";
        return;
      }
      H.value = "", J.value = null, W.value = !1, xe.value = "none", xn(() => {
        var R;
        qe(), ht(), (R = ne.value) == null || R.focus();
      });
    }
    return Io(() => {
      xn(() => {
        ht(), qe();
      });
    }), Ve(
      () => [r.value.length, i.value.length],
      async () => {
        await xn(), ht();
      }
    ), (O, R) => (m(), y("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      f("header", xd, [
        f("button", {
          type: "button",
          class: "chat-back",
          "data-sp-test": "chat-back",
          "aria-label": "返回聊天列表",
          title: "返回聊天列表",
          onClick: R[0] || (R[0] = (N) => o("back"))
        }, [...R[4] || (R[4] = [
          f("svg", {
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
            f("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        f("div", md, [
          ye(Tn, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          f("div", yd, [
            f("span", bd, A(e.conversation.title), 1),
            f("span", vd, [
              R[5] || (R[5] = f("span", {
                class: "chat-online-dot",
                "aria-hidden": "true"
              }, null, -1)),
              Mt(" " + A(s.value ? "群聊" : "在线"), 1)
            ])
          ])
        ]),
        R[6] || (R[6] = Pe('<span class="chat-header-icons" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"></path></svg><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"></circle><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"></path></svg></span>', 1))
      ]),
      f("div", {
        ref_key: "scrollerRef",
        ref: me,
        class: $e(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": h.value }]),
        style: ze(x.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        te.value.length === 0 ? (m(), y("div", _d, [
          R[7] || (R[7] = f("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          f("p", kd, A(s.value ? "群里还没有消息" : "还没有收到消息"), 1),
          f("p", $d, A(s.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : ee("", !0),
        (m(!0), y(V, null, Ce(te.value, (N) => (m(), y(V, {
          key: N.key
        }, [
          N.showDate && N.dateLabel ? (m(), y("div", Sd, A(N.dateLabel), 1)) : ee("", !0),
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
              src: S(N.record),
              name: N.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            f("div", Ad, [
              s.value ? (m(), y("span", Cd, A(N.record.sender), 1)) : ee("", !0),
              f("div", Md, [
                N.record.quotedId ? (m(), y("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": N.record.quotedId,
                  title: "引用编号：" + N.record.quotedId
                }, [
                  f("span", zd, A(C(N.record)), 1)
                ], 8, Td)) : ee("", !0),
                f("div", Nd, [
                  (m(!0), y(V, null, Ce(D(N.record.text, !0), (G, Ne) => (m(), y(V, { key: Ne }, [
                    G.kind === "sticker" ? (m(), y("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: G.url,
                      alt: "[表情：" + G.name + "]",
                      loading: "lazy"
                    }, null, 8, Id)) : (m(), y(V, { key: 1 }, [
                      Mt(A(G.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              f("time", {
                class: "msg-time sp-msg-time",
                datetime: N.record.dateTime
              }, A(N.record.time), 9, Rd)
            ])
          ], 8, Ed)) : (m(), y("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": N.bubble.id,
            "data-local-status": N.bubble.status,
            title: "消息编号：" + N.bubble.id
          }, [
            f("div", jd, [
              f("div", Pd, [
                f("div", Dd, [
                  (m(!0), y(V, null, Ce(D(N.bubble.text, !1), (G, Ne) => (m(), y(V, { key: Ne }, [
                    G.kind === "sticker" ? (m(), y("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: G.url,
                      alt: "[表情：" + G.name + "]",
                      loading: "lazy"
                    }, null, 8, Ld)) : (m(), y(V, { key: 1 }, [
                      Mt(A(G.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              f("div", Fd, [
                f("time", Hd, A(oe(pd)(N.bubble.createdAt)), 1),
                f("span", {
                  class: "msg-status",
                  title: "消息编号：" + N.bubble.id
                }, A(N.bubble.status === "pending" ? "待发送" : "已展开到酒馆"), 9, Bd)
              ]),
              R[8] || (R[8] = f("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            ye(Tn, {
              src: c.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, Od))
        ], 64))), 128))
      ], 14, wd),
      f("footer", Vd, [
        J.value ? (m(), y("div", Ud, "⚠️ " + A(J.value), 1)) : ee("", !0),
        W.value ? (m(), y("div", qd, [
          f("div", Yd, [
            f("button", {
              type: "button",
              class: $e(["chat-tool-btn", { "chat-tool-btn--active": xe.value === "stickers" }]),
              "data-sp-test": "tool-stickers",
              onClick: R[1] || (R[1] = (N) => ke("stickers"))
            }, [...R[9] || (R[9] = [
              f("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "😀", -1),
              f("span", null, "表情包", -1)
            ])], 2),
            f("button", {
              type: "button",
              class: $e(["chat-tool-btn", { "chat-tool-btn--active": xe.value === "emoji" }]),
              "data-sp-test": "tool-emoji",
              onClick: R[2] || (R[2] = (N) => ke("emoji"))
            }, [...R[10] || (R[10] = [
              f("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🙂", -1),
              f("span", null, "Emoji", -1)
            ])], 2),
            R[11] || (R[11] = f("button", {
              type: "button",
              class: "chat-tool-btn chat-tool-btn--disabled",
              disabled: "",
              title: "语音消息暂未接入（0.1.0）",
              "aria-label": "语音（暂未接入）"
            }, [
              f("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🎤"),
              f("span", null, "语音")
            ], -1)),
            R[12] || (R[12] = f("button", {
              type: "button",
              class: "chat-tool-btn chat-tool-btn--disabled",
              disabled: "",
              title: "图片消息暂未接入（0.1.0）",
              "aria-label": "图片（暂未接入）"
            }, [
              f("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🖼️"),
              f("span", null, "图片")
            ], -1))
          ]),
          xe.value === "stickers" ? (m(), y("div", Kd, [
            Rt.value.length === 0 ? (m(), y("p", Wd, "角色卡里还没有表情包。")) : (m(), y("div", Gd, [
              (m(!0), y(V, null, Ce(Rt.value, (N) => (m(), y("button", {
                key: N.name + N.url,
                type: "button",
                class: "sticker-item",
                "data-sp-test": "sticker-item",
                "data-sticker-name": N.name,
                title: N.name,
                "aria-label": "发送表情包：" + N.name,
                onClick: (G) => re(N.name)
              }, [
                f("img", {
                  class: "sticker-img",
                  src: N.url,
                  alt: N.name,
                  loading: "lazy",
                  draggable: "false"
                }, null, 8, Xd),
                f("span", Qd, A(N.name), 1)
              ], 8, Jd))), 128))
            ]))
          ])) : xe.value === "emoji" ? (m(), y("div", Zd, [
            (m(), y(V, null, Ce(dn, (N) => f("button", {
              key: N,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + N,
              onClick: (G) => ut(N)
            }, A(N), 9, eu)), 64))
          ])) : ee("", !0)
        ])) : ee("", !0),
        f("div", tu, [
          f("button", {
            type: "button",
            class: $e(["chat-plus", { "chat-plus--open": W.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": W.value,
            onClick: Vn
          }, "＋", 10, nu),
          Xi(f("textarea", {
            ref_key: "inputRef",
            ref: ne,
            "onUpdate:modelValue": R[3] || (R[3] = (N) => H.value = N),
            class: "chat-input sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "发送消息...",
            "aria-label": "输入消息",
            title: "Enter 换行；点右侧纸飞机把消息放进预发送队列",
            onInput: De
          }, null, 544), [
            [Df, H.value]
          ]),
          f("button", {
            type: "button",
            class: "chat-send sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            title: "发送到酒馆预发送队列",
            disabled: !de.value,
            onClick: Un
          }, [...R[13] || (R[13] = [
            f("svg", {
              width: "20",
              height: "20",
              viewBox: "0 0 24 24",
              fill: "currentColor",
              "aria-hidden": "true"
            }, [
              f("path", { d: "M21.2 2.8 2.6 10.2c-.9.4-.9 1.6.1 1.9l5.7 1.8 2 6.2c.3.9 1.5.9 1.8 0l2-5 4.8 3.5c.8.6 2 .2 2.2-.8l2-13.4c.2-1.1-.9-2-2-1.6zM8.8 13.3l8.4-5.3-6.4 6.4-.3 2.5z" })
            ], -1)
          ])], 8, ou)
        ])
      ])
    ], 8, gd));
  }
}), ru = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, iu = { class: "old-header messages-header" }, au = { class: "header-title" }, lu = {
  key: 0,
  class: "conversation-scroll"
}, cu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, fu = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], pu = { class: "conversation-main sp-conversation-main" }, du = { class: "conversation-top" }, uu = { class: "conversation-name sp-conversation-name" }, hu = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, gu = {
  key: 0,
  class: "conversation-tag"
}, xu = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, mu = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, yu = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, bu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, vu = ["data-conversation-kind", "data-conversation-name", "onClick"], wu = { class: "conversation-main" }, _u = { class: "conversation-top" }, ku = { class: "conversation-name" }, $u = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, Su = ["aria-selected"], Eu = ["aria-selected"], Au = /* @__PURE__ */ he({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = P(() => Vp()), s = P(() => [...o.value.private, ...o.value.group].sort((c, p) => {
      var x, w;
      const d = ((x = c.latest) == null ? void 0 : x.dateTime) ?? "", h = ((w = p.latest) == null ? void 0 : w.dateTime) ?? "";
      return d !== h ? h.localeCompare(d) : c.latest && !p.latest ? -1 : !c.latest && p.latest ? 1 : 0;
    })), r = /* @__PURE__ */ we("messages"), i = P(() => {
      var c, p;
      const l = ((p = (c = $.state) == null ? void 0 : c.profile.user) == null ? void 0 : p.chatListBg) ?? "";
      return l ? { backgroundImage: `url("${l.replace(/"/g, "%22")}")` } : {};
    }), a = P(() => {
      var l, c;
      return (((c = (l = $.state) == null ? void 0 : l.profile.user) == null ? void 0 : c.chatListBg) ?? "") !== "";
    });
    return (l, c) => (m(), y("div", ru, [
      f("header", iu, [
        f("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "messages-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: c[0] || (c[0] = //@ts-ignore
          (...p) => oe(an) && oe(an)(...p))
        }, [...c[3] || (c[3] = [
          f("svg", {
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
            f("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        f("h1", au, A(r.value === "messages" ? "消息" : "新朋友"), 1),
        c[4] || (c[4] = f("span", {
          class: "header-right header-right--icons",
          "aria-hidden": "true"
        }, [
          f("svg", {
            width: "20",
            height: "20",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2",
            "stroke-linecap": "round"
          }, [
            f("rect", {
              x: "2.5",
              y: "7",
              width: "13",
              height: "10",
              rx: "2.6"
            }),
            f("path", { d: "M15.5 10.5 21.5 7.5v9l-6-3" })
          ])
        ], -1))
      ]),
      f("div", {
        class: $e(["conversation-area", { "conversation-area--wallpaper": a.value }]),
        style: ze(i.value)
      }, [
        r.value === "messages" ? (m(), y("div", lu, [
          s.value.length === 0 ? (m(), y("p", cu, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : ee("", !0),
          (m(!0), y(V, null, Ce(s.value, (p) => (m(), y("button", {
            key: p.key,
            type: "button",
            class: "conversation-card sp-conversation",
            "data-sp-test": "conversation",
            "data-conversation-kind": p.kind,
            "data-conversation-name": p.name,
            "aria-label": p.kind === "group" ? "打开群聊" : "打开与" + p.title + "的聊天",
            onClick: (d) => n("select", p)
          }, [
            ye(Tn, {
              src: p.avatar,
              name: p.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            f("span", pu, [
              f("span", du, [
                f("span", uu, A(p.title), 1),
                p.latest ? (m(), y("time", hu, A(p.latest.time), 1)) : ee("", !0)
              ]),
              f("span", {
                class: $e(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !p.latest }])
              }, A(oe(dd)(p.latest)), 3)
            ]),
            p.kind === "group" ? (m(), y("span", gu, "群")) : ee("", !0)
          ], 8, fu))), 128)),
          o.value.private.length === 0 ? (m(), y("p", xu, "还没有联系人。")) : ee("", !0),
          o.value.group.length === 0 ? (m(), y("p", mu, "还没有群聊。")) : ee("", !0)
        ])) : (m(), y("div", yu, [
          o.value.private.length === 0 ? (m(), y("p", bu, "还没有联系人。")) : ee("", !0),
          (m(!0), y(V, null, Ce(o.value.private, (p) => (m(), y("button", {
            key: p.key,
            type: "button",
            class: "conversation-card friend-card",
            "data-sp-test": "friend",
            "data-conversation-kind": p.kind,
            "data-conversation-name": p.name,
            onClick: (d) => n("select", p)
          }, [
            ye(Tn, {
              src: p.avatar,
              name: p.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            f("span", wu, [
              f("span", _u, [
                f("span", ku, A(p.title), 1)
              ]),
              c[5] || (c[5] = f("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            c[6] || (c[6] = f("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, vu))), 128))
        ]))
      ], 6),
      f("nav", $u, [
        f("button", {
          type: "button",
          role: "tab",
          class: $e(["tab-item", { "tab-item--active": r.value === "messages" }]),
          "aria-selected": r.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: c[1] || (c[1] = (p) => r.value = "messages")
        }, [...c[7] || (c[7] = [
          Pe('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, Su),
        f("button", {
          type: "button",
          role: "tab",
          class: $e(["tab-item", { "tab-item--active": r.value === "friends" }]),
          "aria-selected": r.value === "friends",
          "data-sp-test": "tab-friends",
          onClick: c[2] || (c[2] = (p) => r.value = "friends")
        }, [...c[8] || (c[8] = [
          f("svg", {
            width: "24",
            height: "24",
            viewBox: "0 0 24 24",
            fill: "currentColor",
            "aria-hidden": "true"
          }, [
            f("circle", {
              cx: "9",
              cy: "8",
              r: "3.4"
            }),
            f("path", { d: "M2.6 19.2c0-3.2 2.8-5.6 6.4-5.6s6.4 2.4 6.4 5.6v.9H2.6z" }),
            f("path", { d: "M18.2 9.3h1.9v2h2v1.9h-2v2h-1.9v-2h-2v-1.9h2z" })
          ], -1),
          f("span", null, "新朋友", -1)
        ])], 10, Eu)
      ])
    ]));
  }
}), Cu = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, Mu = /* @__PURE__ */ he({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ we(null);
    Ve(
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
    return (s, r) => (m(), y("div", Cu, [
      t.value ? (m(), Nt(su, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (m(), Nt(Au, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), Tu = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: Mu,
  chrome: "none"
}, zu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Nu = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", zu, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Iu = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: Nu
}, Ru = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Ou = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Ru, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), ju = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: Ou
}, Wa = ["name", "title", "label", "place", "location"], Pu = ["description", "desc", "intro", "summary", "note"], Ga = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function vo(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Ja(e) {
  return typeof e == "string" ? e.trim() : "";
}
function ks(e, t) {
  for (const n of t) {
    const o = Ja(e[n]);
    if (o) return o;
  }
  return "";
}
function Xa(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const o of e) {
    if (typeof o == "string") {
      const r = o.trim();
      r && n.push(r);
      continue;
    }
    if (!vo(o)) continue;
    const s = ks(o, Wa);
    s && n.push(s);
    for (const r of Ga)
      Array.isArray(o[r]) && n.push(...Xa(o[r], t + 1));
  }
  return n;
}
function Du(e) {
  for (const t of Ga)
    if (Array.isArray(e[t])) return Xa(e[t], 0);
  return [];
}
function Lu(e) {
  if (!vo(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function Fu(e) {
  const t = vo(e) ? Ja(e.name) : "", n = [];
  for (const o of Lu(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!vo(o)) continue;
    const s = ks(o, Wa), r = Du(o);
    !s && r.length === 0 || n.push({
      key: `place-${n.length}`,
      name: s || "未命名地点",
      description: ks(o, Pu),
      subPlaces: r
    });
  }
  return { mapName: t, places: n };
}
const Hu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Bu = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Vu = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Uu = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, qu = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, Yu = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Ku = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, Wu = { style: { "min-width": "0", flex: "1 1 auto" } }, Gu = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, Ju = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, Xu = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, Qu = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, Zu = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, eh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, th = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = P(() => {
      var r, i;
      return Fu(((i = (r = $.state) == null ? void 0 : r.assets) == null ? void 0 : i.map) ?? null);
    }), n = P(() => t.value.mapName), o = P(() => t.value.places), s = P(() => $.state !== null);
    return (r, i) => (m(), y("div", Hu, [
      f("div", Bu, [
        n.value ? (m(), y("section", Vu, [
          i[0] || (i[0] = f("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            f("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            f("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          f("div", Uu, A(n.value), 1),
          f("div", qu, A(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : ee("", !0),
        o.value.length > 0 ? (m(), y(V, { key: 1 }, [
          f("div", Yu, [
            i[1] || (i[1] = f("span", null, "地区", -1)),
            f("span", null, "共 " + A(o.value.length) + " 个", 1)
          ]),
          (m(!0), y(V, null, Ce(o.value, (a) => (m(), y("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            f("div", Ku, [
              i[2] || (i[2] = f("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              f("div", Wu, [
                f("div", Gu, A(a.name), 1),
                a.description ? (m(), y("div", Ju, A(a.description), 1)) : ee("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (m(), y("div", Xu, [
              i[3] || (i[3] = f("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              f("div", Qu, [
                (m(!0), y(V, null, Ce(a.subPlaces, (l, c) => (m(), y("span", {
                  key: `${a.key}-sub-${c}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, A(l), 1))), 128))
              ])
            ])) : ee("", !0)
          ]))), 128)),
          i[4] || (i[4] = f("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (m(), y("div", Zu, [
          i[5] || (i[5] = f("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = f("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          f("div", eh, A(s.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), nh = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: th
}, oh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, sh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, rh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, ih = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, ah = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, lh = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, ch = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, fh = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, ph = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, dh = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, uh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, hh = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, gh = ["aria-pressed", "aria-label", "onClick"], xh = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, mh = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, yh = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, bh = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, vh = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, wh = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, _h = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, kh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = P(() => {
      var j, D;
      const S = (D = (j = $.state) == null ? void 0 : j.assets) == null ? void 0 : D.music;
      if (!Array.isArray(S)) return [];
      const C = [];
      for (const B of S) {
        if (!B || typeof B != "object") continue;
        const q = typeof B.url == "string" ? B.url.trim() : "";
        if (!q) continue;
        const te = typeof B.title == "string" && B.title.trim() ? B.title.trim() : "未命名曲目", H = typeof B.artist == "string" && B.artist.trim() ? B.artist.trim() : "未知歌手";
        C.push({ index: C.length, title: te, artist: H, url: q });
      }
      return C;
    }), n = P(() => t.value.length), o = P(() => $.state !== null), s = /* @__PURE__ */ we(null), r = /* @__PURE__ */ we(!1), i = /* @__PURE__ */ we(""), a = P(() => {
      const S = s.value;
      return S === null ? null : t.value.find((C) => C.index === S) ?? null;
    }), l = P(() => a.value ? i.value ? i.value : r.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let c = null, p = 0;
    function d() {
      if (!c) return;
      const S = c;
      c = null, S.onended = null, S.onerror = null;
      try {
        S.pause();
      } catch {
      }
      try {
        S.removeAttribute("src"), S.load();
      } catch {
      }
    }
    function h() {
      p += 1, d(), s.value = null, r.value = !1, i.value = "";
    }
    async function x(S) {
      if (typeof Audio > "u") {
        r.value = !1, i.value = "当前环境不支持音频播放。";
        return;
      }
      const C = ++p, j = new Audio(S.url);
      j.onended = () => {
        C === p && (r.value = !1, i.value = "已播放完毕");
      }, j.onerror = () => {
        C === p && (r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, c = j;
      try {
        const D = j.play();
        if (D && typeof D.then == "function" && await D, C !== p) {
          try {
            j.pause();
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
    function w(S) {
      const C = t.value.find((j) => j.index === S);
      if (C) {
        if (s.value === S && c && r.value) {
          try {
            c.pause();
          } catch {
          }
          r.value = !1, i.value = "";
          return;
        }
        d(), p += 1, s.value = S, r.value = !1, i.value = "", x(C);
      }
    }
    return Ve(t, (S) => {
      s.value !== null && !S.some((C) => C.index === s.value) && h();
    }), Ve(() => $.state, () => h()), na(() => h()), Ro(() => h()), (S, C) => (m(), y("div", oh, [
      f("div", sh, [
        n.value > 0 ? (m(), y(V, { key: 0 }, [
          f("div", rh, [
            C[0] || (C[0] = f("span", null, "内置音乐", -1)),
            f("span", null, "共 " + A(n.value) + " 首", 1)
          ]),
          f("section", ih, [
            f("div", ah, [
              C[1] || (C[1] = f("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              r.value ? (m(), y("span", lh, "正在播放")) : ee("", !0)
            ]),
            a.value ? (m(), y("div", ch, A(a.value.title), 1)) : (m(), y("div", fh, "未选择曲目")),
            a.value ? (m(), y("div", ph, A(a.value.artist), 1)) : ee("", !0),
            f("div", dh, A(l.value), 1)
          ]),
          f("div", uh, [
            C[2] || (C[2] = f("span", null, "全部曲目", -1)),
            f("span", null, A(n.value) + " 首 · 点击播放", 1)
          ]),
          f("div", hh, [
            (m(!0), y(V, null, Ce(t.value, (j) => (m(), y("button", {
              key: j.index,
              type: "button",
              "aria-pressed": s.value === j.index && r.value,
              "aria-label": `${s.value === j.index && r.value ? "暂停" : "播放"} ${j.title} - ${j.artist}`,
              style: ze([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === j.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (D) => w(j.index)
            }, [
              f("span", xh, A(s.value === j.index && r.value ? "⏸" : "▶"), 1),
              f("span", mh, [
                f("span", yh, A(j.title), 1),
                f("span", bh, A(j.artist), 1)
              ]),
              f("span", vh, A(s.value === j.index && r.value ? "暂停" : "播放"), 1)
            ], 12, gh))), 128))
          ]),
          C[3] || (C[3] = f("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (m(), y("div", wh, [
          C[4] || (C[4] = f("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          C[5] || (C[5] = f("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          f("div", _h, A(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), $h = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: kh
}, Sh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Eh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Sh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Ah = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: Eh
}, Ch = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Mh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Ch, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Th = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: Mh
}, zh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Nh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", zh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #a7f3d0;border-radius:18px;background:linear-gradient(135deg,#ecfdf5 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#047857;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #a7f3d0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口。日历与日程管理功能尚未迁移，0.1 也没有可展示的日历数据；这个页面不会编造日程，也不会读取或写入日历数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Ih = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Nh
}, Rh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Oh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Rh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), jh = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: Oh
}, Ph = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Dh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", Ph, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Lh = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: Dh
}, ni = 72;
function $s(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Fh(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Pt(e, t) {
  for (const n of t) {
    const o = Fh(e[n]);
    if (o) return o;
  }
  return "";
}
function Ye(e) {
  return String(e).padStart(2, "0");
}
function Hh(e) {
  const t = /^[0-9A-F]{4}(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})[0-9A-F]{2}$/.exec(e);
  if (!t) return null;
  const n = 2e3 + Number(t[1]), o = Number(t[2]), s = Number(t[3]), r = Number(t[4]), i = Number(t[5]), a = Number(t[6]);
  if (o < 1 || o > 12 || s < 1 || s > 31 || r > 23 || i > 59 || a > 59) return null;
  const l = new Date(n, o - 1, s, r, i, a);
  if (l.getFullYear() !== n || l.getMonth() !== o - 1 || l.getDate() !== s || !Number.isFinite(l.getTime()))
    return null;
  const c = `${Ye(r)}:${Ye(i)}${a === 0 ? "" : `:${Ye(a)}`}`;
  return {
    dateTime: `${n}-${Ye(o)}-${Ye(s)} ${Ye(r)}:${Ye(i)}:${Ye(a)}`,
    time: c,
    timeMs: l.getTime()
  };
}
function Bh(e) {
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
function Vh(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function Uh(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${Ye(t.getMonth() + 1)}-${Ye(t.getDate())} ${Ye(t.getHours())}:${Ye(t.getMinutes())}` : "";
}
function qh(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function oi(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > ni ? `${n.slice(0, ni).join("")}…` : t, fullText: t };
}
function Yh(e, t) {
  if (typeof e == "string") {
    const { summary: C, fullText: j } = oi(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: C,
      fullText: j,
      sortMs: 0,
      order: t
    };
  }
  if (!$s(e)) return null;
  const n = Pt(e, ["id", "messageId", "msgId"]), o = Pt(e, ["kind", "conversationKind", "type"]), s = o === "group" ? "群聊" : o === "private" ? "私聊" : "", r = Pt(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", i = Pt(e, ["sender", "senderName", "nickname", "speaker", "from"]), a = Pt(e, ["text", "content", "body", "message", "raw"]), l = Hh(n), c = Pt(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), p = Pt(e, ["time", "sentTime"]), d = Vh(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let h = 0;
  c && (h = Bh(c)), !h && d && (h = d), !h && l && (h = l.timeMs);
  let x = "";
  if (c) {
    const C = c.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(C)) {
      const D = p || (l == null ? void 0 : l.time) || qh(c);
      x = D ? `${C} ${D}` : c;
    } else
      x = p && c !== p ? `${c} ${p}` : c;
  } else l ? x = `${l.dateTime.slice(0, 10)} ${p || l.time}` : d ? x = Uh(d) : p && (x = p);
  x || (x = "时间未知");
  const { summary: w, fullText: S } = oi(a);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: s,
    conversation: r,
    sender: i,
    timeLabel: x,
    summary: w,
    fullText: S,
    sortMs: h,
    order: t
  };
}
function Kh(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!$s(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : $s(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function Wh(e, t = 50) {
  const { list: n, readable: o } = Kh(e), s = n.length;
  if (!o || s === 0) return { total: s, rows: [], hasMore: !1, readable: o };
  const r = [];
  for (let l = 0; l < n.length; l++) {
    const c = Yh(n[l], l);
    c && r.push(c);
  }
  r.sort((l, c) => l.sortMs !== c.sortMs ? c.sortMs - l.sortMs : c.order - l.order);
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
const Gh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Jh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Xh = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, Qh = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, Zh = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, eg = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, tg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, ng = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, og = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, sg = ["title"], rg = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, ig = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, ag = {
  key: 1,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, lg = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, cg = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, fg = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, pg = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, dg = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = P(() => {
      var s, r;
      return Wh((r = (s = $.state) == null ? void 0 : s.modules) == null ? void 0 : r.messages, 50);
    }), n = P(() => {
      const s = t.value;
      return s.total === 0 ? "" : s.rows.length === s.total ? "按时间倒序显示全部记录" : s.hasMore ? `按时间倒序显示最近 ${s.rows.length} 条` : `按时间倒序显示 ${s.rows.length} 条可读记录`;
    });
    function o(s) {
      return s === "群聊" ? "background:#ecfdf5;color:#047857;" : s === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (s, r) => (m(), y("div", Gh, [
      f("div", Jh, [
        t.value.readable && t.value.total > 0 ? (m(), y(V, { key: 0 }, [
          f("section", Xh, [
            r[1] || (r[1] = f("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              f("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              f("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
            ], -1)),
            f("div", Qh, [
              f("span", Zh, A(t.value.total), 1),
              r[0] || (r[0] = f("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            f("div", eg, A(n.value), 1),
            r[2] || (r[2] = f("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 本页为只读视图：不提供删除、编辑或归档操作，不会改动消息总账。 ", -1))
          ]),
          f("div", tg, [
            r[3] || (r[3] = f("span", null, "最近消息", -1)),
            f("span", null, "显示 " + A(t.value.rows.length) + " / " + A(t.value.total) + " 条", 1)
          ]),
          t.value.rows.length === 0 ? (m(), y("div", ng, [...r[4] || (r[4] = [
            f("span", {
              style: { "font-size": "26px", "line-height": "1.2" },
              "aria-hidden": "true"
            }, "🗂️", -1),
            f("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无可读记录", -1),
            f("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, "记录格式无法识别时不会显示，也不会被本页修改。", -1)
          ])])) : (m(), y("div", og, [
            (m(!0), y(V, null, Ce(t.value.rows, (i) => (m(), y("article", {
              key: i.key,
              title: i.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              f("div", rg, [
                i.kindLabel ? (m(), y("span", {
                  key: 0,
                  style: ze([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, o(i.kindLabel)])
                }, A(i.kindLabel), 5)) : ee("", !0),
                f("span", ig, A(i.conversation), 1),
                i.sender && i.sender !== i.conversation ? (m(), y("span", ag, "· " + A(i.sender), 1)) : ee("", !0),
                f("span", lg, A(i.timeLabel), 1)
              ]),
              f("div", cg, A(i.summary), 1)
            ], 8, sg))), 128))
          ])),
          r[5] || (r[5] = f("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 只读显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。 ", -1))
        ], 64)) : t.value.readable ? (m(), y("div", pg, [...r[7] || (r[7] = [
          f("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          f("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          f("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。本页只读，不提供删除；收到并保存消息后会自动出现。 ", -1)
        ])])) : (m(), y("div", fg, [...r[6] || (r[6] = [
          f("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          f("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "消息记录暂不可读", -1),
          f("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 当前消息记录的存储格式无法识别；本页不会做任何修改。 ", -1)
        ])]))
      ])
    ]));
  }
}), ug = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: dg
}, Qa = 1200, wo = 20, Ss = 40, hg = "…";
function It(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function At(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const gg = /^[0-9A-F]{18}$/;
function Es(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function Za(e) {
  if (!e) return [];
  const t = e.modules;
  if (!It(t)) return [];
  const n = t.messages;
  return !It(n) || !Array.isArray(n.records) ? [] : n.records;
}
function xg(e) {
  if (!It(e)) return null;
  const t = At(e.id);
  if (!t || !gg.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const o = At(e.conversationName) ?? "", s = At(e.sender) ?? o, r = At(e.time) ?? "", i = typeof e.text == "string" ? e.text : "";
  return r === "" || i.trim() === "" ? null : { id: t, kind: n, conversationName: o, sender: s, time: r, text: i };
}
function rr(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.contacts;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!It(r)) continue;
    const i = At(r.nickname) ?? At(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function ir(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.groups;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!It(r)) continue;
    const i = At(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function el(e, t = wo) {
  const n = Za(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = xg(i);
    a !== null && o.set(a.id, a);
  }
  if (o.size === 0) return [];
  const s = [...o.values()].sort((i, a) => i.id < a.id ? -1 : i.id > a.id ? 1 : 0), r = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return s.slice(Math.max(s.length - r, 0));
}
function tl(e) {
  const t = e == null ? void 0 : e.modules;
  if (!It(t)) return;
  const n = t.prompts;
  if (!It(n)) return;
  const o = n.referenceLimit;
  return typeof o == "number" && Number.isFinite(o) && o > 0 ? Math.floor(o) : void 0;
}
function mg(e) {
  var s, r;
  if (!e) return "none";
  const t = ((r = (s = e.settings) == null ? void 0 : s.enabledModules) == null ? void 0 : r.prompts) !== !1 ? "on" : "off", n = Za(e);
  let o = "";
  for (let i = n.length - 1; i >= 0; i -= 1) {
    const a = n[i], l = It(a) ? At(a.id) : void 0;
    if (l) {
      o = l;
      break;
    }
  }
  return [
    t,
    n.length,
    o,
    String(tl(e) ?? ""),
    rr(e).join("|"),
    ir(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function yg(e, t = Ss) {
  const n = Es(t, Ss, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const s = Array.from(o);
  return s.length <= n ? o : s.slice(0, n).join("") + hg;
}
function si(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const s = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${s} 等 ${t.length} 个` : `${e}：${s}`;
}
function bg(e, t) {
  const n = yg(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const vg = [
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
function ns(e, t, n, o) {
  const s = rr(e), r = ir(e), i = [vg, ""];
  return i.push(si("可用私聊对象（网名）", s, n)), i.push(si("可用群聊", r, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function nl(e, t = {}) {
  const n = Es(t.maxChars, Qa, 200, 2e4), o = Es(t.summaryChars, Ss, 1, 500), s = t.referenceLimit ?? wo, r = typeof s == "number" && Number.isFinite(s) ? Math.floor(s) : wo, i = rr(e), a = ir(e), c = el(e, r).map((w) => bg(w, o));
  let p = i.length, d = a.length, h = c.slice(), x = ns(e, h, p, d);
  for (; x.length > n && h.length > 0; )
    h = h.slice(1), x = ns(e, h, p, d);
  for (const w of [0.5, 0.25, 0]) {
    if (x.length <= n) break;
    p = Math.floor(i.length * w), d = Math.floor(a.length * w), x = ns(e, h, p, d);
  }
  return x.length > n && (x = x.slice(0, n)), x;
}
const _o = "smallphone", wg = {
  IN_CHAT: 1
}, _g = {
  SYSTEM: 0
}, As = wg.IN_CHAT, Cs = 4, Ms = _g.SYSTEM, Ts = !1;
function kg() {
  var t, n, o;
  return ((o = (n = (t = $.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function ol() {
  return tl($.state);
}
let ri = !1;
function Lo() {
  try {
    const t = Wt();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function $g() {
  return Lo() !== null;
}
let Ht = "", nn = _o;
function sl(e, t, n) {
  const o = kg(), s = {
    ...n,
    referenceLimit: n.referenceLimit ?? ol()
  }, r = o ? nl($.state, s) : "";
  return r === "" ? Ht === "" ? !1 : (e(t, "", As, Cs, Ts, Ms), Ht = "", !0) : r === Ht ? !1 : (e(t, r, As, Cs, Ts, Ms), Ht = r, !0);
}
let zn = null, rl = [], zs = {};
function il(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : _o;
  zs = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, nn = t, al();
  const n = Lo();
  if (n === null)
    return ri || (ri = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Ns;
  const o = () => {
    try {
      sl(n, nn, zs);
    } catch (s) {
      console.warn("[小手机] 刷新提示词注入失败：", s);
    }
  };
  try {
    zn = Ve(
      () => mg($.state),
      () => o(),
      { flush: "post" }
    );
  } catch (s) {
    zn = null, console.warn("[小手机] 无法监听提示词状态变化：", s);
  }
  if (Qs())
    for (const s of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        rl.push(rn(s, () => o()));
      } catch {
      }
  return o(), Ns;
}
function Sg() {
  const e = Lo();
  if (e !== null)
    try {
      sl(e, nn, zs);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function al() {
  if (zn !== null) {
    try {
      zn();
    } catch {
    }
    zn = null;
  }
  for (const e of rl.splice(0))
    try {
      e();
    } catch {
    }
}
function Ns() {
  al();
  const e = Lo();
  if (e === null) {
    Ht = "", nn = _o;
    return;
  }
  try {
    Ht !== "" && e(nn, "", As, Cs, Ts, Ms);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    Ht = "", nn = _o;
  }
}
const Eg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Ag = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Cg = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, Mg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Tg = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, zg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, Ng = ["aria-pressed", "disabled"], Ig = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, Rg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Og = { style: { "font-weight": "400", color: "#94a3b8" } }, jg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Pg = { style: { "font-weight": "400", color: "#94a3b8" } }, Dg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Lg = { style: { display: "flex", gap: "8px" } }, Fg = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, Hg = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, ii = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", ai = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", os = "font-size:12px;font-weight:600;color:#0f172a;", Bg = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = P(() => ol() ?? wo), n = P(() => nl($.state, { referenceLimit: t.value })), o = P(() => el($.state, t.value).length), s = Qa, r = P(() => n.value.length), i = P(() => r.value >= s), a = P(() => {
      var h, x, w;
      return ((w = (x = (h = $.state) == null ? void 0 : h.settings) == null ? void 0 : x.enabledModules) == null ? void 0 : w.prompts) !== !1;
    }), l = /* @__PURE__ */ we(!0), c = /* @__PURE__ */ we("idle");
    Io(() => {
      l.value = $g(), il();
    });
    function p() {
      const h = $.state;
      h && (!h.settings || typeof h.settings != "object" || ((!h.settings.enabledModules || typeof h.settings.enabledModules != "object") && (h.settings.enabledModules = {}), h.settings.enabledModules.prompts = !a.value, er(), Sg()));
    }
    async function d() {
      c.value = "idle";
      const h = n.value;
      try {
        const x = typeof navigator < "u" ? navigator.clipboard : void 0;
        if (!x || typeof x.writeText != "function") throw new Error("clipboard unavailable");
        await x.writeText(h), c.value = "copied";
      } catch {
        c.value = "failed";
      }
    }
    return Ve(c, (h) => {
      h !== "idle" && setTimeout(() => {
        c.value === h && (c.value = "idle");
      }, 2e3);
    }), (h, x) => (m(), y("div", Eg, [
      f("div", Ag, [
        f("section", Cg, [
          f("div", Mg, [
            x[0] || (x[0] = f("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            f("span", Tg, A(a.value ? "已开启" : "已关闭"), 1)
          ]),
          f("div", zg, [
            x[1] || (x[1] = f("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              f("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              f("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            f("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !oe($).state,
              style: ze([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: p
            }, [
              f("span", {
                style: ze([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, Ng)
          ]),
          l.value ? ee("", !0) : (m(), y("div", Ig, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        f("section", { style: ii }, [
          f("div", { style: ai }, "当前提示词"),
          f("div", Rg, [
            x[2] || (x[2] = f("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            f("span", { style: os }, [
              Mt(A(o.value) + " 条", 1),
              f("span", Og, "（上限 " + A(t.value) + "）", 1)
            ])
          ]),
          f("div", jg, [
            x[3] || (x[3] = f("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            f("span", {
              style: ze(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : os)
            }, [
              Mt(A(r.value) + " 字符", 1),
              f("span", Pg, "（上限 " + A(oe(s)) + "）", 1)
            ], 4)
          ]),
          f("div", Dg, [
            x[4] || (x[4] = f("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            f("span", { style: os }, A(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        f("div", Lg, [
          f("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: d
          }, A(c.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        c.value === "failed" ? (m(), y("div", Fg, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : ee("", !0),
        f("section", { style: ii }, [
          f("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            f("span", { style: ai }, "提示词预览"),
            x[5] || (x[5] = f("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          f("pre", Hg, A(n.value), 1),
          x[6] || (x[6] = f("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        x[7] || (x[7] = f("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), Vg = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: Bg
}, li = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function ll(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function wt(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ug(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function cl(e) {
  return li[Ug(e) % li.length];
}
function fl(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function qg(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function ci(e) {
  if (typeof e == "string") {
    const n = e.trim();
    return n ? [n] : [];
  }
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const n of e) {
    const o = wt(n);
    o && t.push(o);
  }
  return t;
}
function fi(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function Yg(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!ll(o)) continue;
    const s = wt(o.id) || `contact-${n + 1}`, r = wt(o.nickname), i = wt(o.name), a = r || i || "未命名联系人", l = qg(o.roleCode), c = [];
    i && i !== a && c.push(i), l && c.push(`角色码 ${l}`), t.push({
      key: `c-${n}-${s}`,
      id: s,
      displayName: a,
      meta: c.join(" · "),
      avatar: wt(o.avatar),
      initial: fl(a),
      tint: cl(s || a)
    });
  }
  return t;
}
function Kg(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!ll(o)) continue;
    const s = wt(o.id) || `group-${n + 1}`, r = wt(o.name) || "未命名群聊", i = ci(o.mainMembers).map(fi), a = ci(o.otherMembers).map(fi);
    t.push({
      key: `g-${n}-${s}`,
      id: s,
      name: r,
      description: wt(o.description),
      members: [...i, ...a],
      avatar: wt(o.avatar),
      initial: fl(r),
      tint: cl(`group:${s || r}`)
    });
  }
  return t;
}
const Wg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Gg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Jg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Xg = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Qg = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, Zg = ["src"], e1 = { style: { "min-width": "0", flex: "1 1 auto" } }, t1 = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, n1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, o1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, s1 = ["aria-pressed", "aria-label", "onClick"], r1 = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, i1 = ["src", "onError"], a1 = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, l1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, c1 = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, f1 = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, p1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, d1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, u1 = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, h1 = { style: { display: "flex", "align-items": "center", gap: "10px" } }, g1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, x1 = ["src", "onError"], m1 = { style: { "min-width": "0", flex: "1 1 auto" } }, y1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, b1 = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, v1 = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, w1 = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, _1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, k1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = P(() => {
      var p, d;
      return Yg((d = (p = $.state) == null ? void 0 : p.profile) == null ? void 0 : d.contacts);
    }), n = P(() => {
      var p, d;
      return Kg((d = (p = $.state) == null ? void 0 : p.profile) == null ? void 0 : d.groups);
    }), o = P(() => $.state !== null), s = /* @__PURE__ */ we({}), r = /* @__PURE__ */ we(null), i = P(() => t.value.find((p) => p.key === r.value) ?? null);
    function a(p) {
      s.value[p] || (s.value = { ...s.value, [p]: !0 });
    }
    function l(p) {
      r.value = p.key;
    }
    function c() {
      r.value = null;
    }
    return Ve(t, (p) => {
      r.value && !p.some((d) => d.key === r.value) && (r.value = null);
    }), (p, d) => (m(), y("div", Wg, [
      f("div", Gg, [
        f("div", Jg, [
          d[1] || (d[1] = f("span", null, "角色卡联系人", -1)),
          f("span", null, "联系人 " + A(t.value.length) + " · 群聊 " + A(n.value.length), 1)
        ]),
        i.value ? (m(), y("section", Xg, [
          f("span", Qg, [
            i.value.avatar && !s.value[i.value.key] ? (m(), y("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: d[0] || (d[0] = (h) => a(i.value.key))
            }, null, 40, Zg)) : (m(), y("span", {
              key: 1,
              style: ze([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, A(i.value.initial), 5))
          ]),
          f("div", e1, [
            d[2] || (d[2] = f("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            f("div", t1, A(i.value.displayName), 1),
            d[3] || (d[3] = f("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          f("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: c
          }, "✕")
        ])) : ee("", !0),
        f("div", n1, [
          d[4] || (d[4] = f("span", null, "联系人", -1)),
          f("span", null, A(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (m(), y("div", o1, [
          (m(!0), y(V, null, Ce(t.value, (h) => (m(), y("button", {
            key: h.key,
            type: "button",
            "aria-pressed": r.value === h.key,
            "aria-label": `${h.displayName}：查看通话提示`,
            style: ze([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === h.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (x) => l(h)
          }, [
            f("span", r1, [
              h.avatar && !s.value[h.key] ? (m(), y("img", {
                key: 0,
                src: h.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (x) => a(h.key)
              }, null, 40, i1)) : (m(), y("span", {
                key: 1,
                style: ze([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, A(h.initial), 5))
            ]),
            f("span", a1, [
              f("span", l1, A(h.displayName), 1),
              h.meta ? (m(), y("span", c1, A(h.meta), 1)) : ee("", !0)
            ]),
            d[5] || (d[5] = f("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, s1))), 128))
        ])) : (m(), y("div", f1, [
          d[6] || (d[6] = f("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          d[7] || (d[7] = f("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          f("div", p1, A(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        f("div", d1, [
          d[8] || (d[8] = f("span", null, "群聊", -1)),
          f("span", null, A(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (m(), y("div", u1, [
          (m(!0), y(V, null, Ce(n.value, (h) => (m(), y("article", {
            key: h.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            f("div", h1, [
              f("span", g1, [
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
                  style: ze([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, A(h.initial), 5))
              ]),
              f("div", m1, [
                f("div", y1, A(h.name), 1),
                h.description ? (m(), y("div", b1, A(h.description), 1)) : ee("", !0)
              ]),
              d[9] || (d[9] = f("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            h.members.length > 0 ? (m(), y("div", v1, [
              d[10] || (d[10] = f("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              Mt(" " + A(h.members.join("、")), 1)
            ])) : ee("", !0)
          ]))), 128))
        ])) : (m(), y("div", w1, [
          d[11] || (d[11] = f("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          d[12] || (d[12] = f("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          f("div", _1, A(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        d[13] || (d[13] = f("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), $1 = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: k1
}, S1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, E1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", S1, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), A1 = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: E1
}, C1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, M1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (m(), y("div", C1, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), T1 = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: M1
}, z1 = "0.1.1", N1 = {
  version: z1
}, pi = N1.version, I1 = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, R1 = { class: "old-header settings-header" }, O1 = { class: "settings-scroll" }, j1 = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, P1 = { class: "settings-card" }, D1 = ["data-stat-key"], L1 = { class: "settings-row-text" }, F1 = { class: "settings-row-title" }, H1 = { class: "settings-row-sub" }, B1 = {
  class: "settings-section",
  "aria-label": "模块开关"
}, V1 = { class: "settings-section-title" }, U1 = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, q1 = ["data-module-id"], Y1 = { class: "settings-row-text" }, K1 = { class: "settings-row-title" }, W1 = { class: "toggle-switch" }, G1 = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], J1 = { class: "settings-footer" }, X1 = ["data-version"], Q1 = /* @__PURE__ */ he({
  __name: "SettingsApp",
  setup(e) {
    const t = P(
      () => {
        var a, l;
        return ((l = (a = $.state) == null ? void 0 : a.settings) == null ? void 0 : l.enabledModules) ?? {};
      }
    ), n = P(
      () => Mn.filter((a) => t.value[a.id] !== !1).length
    ), o = P(() => {
      var p;
      const a = (p = $.state) == null ? void 0 : p.profile.user;
      if (!a) return "未读取到用户数据";
      const l = typeof a.nickname == "string" ? a.nickname.trim() : "", c = typeof a.name == "string" ? a.name.trim() : "";
      return `当前用户：${l || c || "我"}${a.font ? " · 字体 " + a.font : ""}`;
    }), s = P(() => {
      const a = $.state, l = (a == null ? void 0 : a.profile.contacts.length) ?? 0, c = (a == null ? void 0 : a.profile.groups.length) ?? 0;
      return {
        profileRows: [
          { key: "user", icon: "👤", tone: "pink", title: "用户数据", sub: o.value },
          { key: "characters", icon: "👥", tone: "orange", title: "角色数据", sub: `联系人 ${l} 个 · 群聊 ${c} 个` },
          { key: "library", icon: "🖼️", tone: "yellow", title: "头像背景库", sub: `随机头像 ${(a == null ? void 0 : a.assets.randomAvatars.length) ?? 0} 个 · 背景 ${(a == null ? void 0 : a.assets.backgrounds.length) ?? 0} 张 · 字体 ${(a == null ? void 0 : a.assets.fonts.length) ?? 0} 个` },
          { key: "music", icon: "🎵", tone: "green", title: "音乐库", sub: `共 ${(a == null ? void 0 : a.assets.music.length) ?? 0} 首歌曲` },
          { key: "stickers", icon: "😊", tone: "cyan", title: "表情包库", sub: `共 ${(a == null ? void 0 : a.assets.stickers.length) ?? 0} 个表情` }
        ],
        counts: {
          contacts: l,
          groups: c,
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
      const c = $.state;
      if (!c) return;
      const p = l.target, d = (p == null ? void 0 : p.checked) ?? !1;
      (!c.settings || typeof c.settings != "object") && (c.settings = { enabledModules: {} }), (!c.settings.enabledModules || typeof c.settings.enabledModules != "object") && (c.settings.enabledModules = {}), c.settings.enabledModules[a] = d, er();
    }
    return (a, l) => (m(), y("div", I1, [
      f("header", R1, [
        f("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "settings-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: l[0] || (l[0] = //@ts-ignore
          (...c) => oe(an) && oe(an)(...c))
        }, [...l[1] || (l[1] = [
          f("svg", {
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
            f("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        l[2] || (l[2] = f("h1", { class: "header-title" }, "设置", -1)),
        l[3] || (l[3] = f("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ]),
      f("div", O1, [
        f("section", j1, [
          f("div", P1, [
            (m(!0), y(V, null, Ce(s.value.profileRows, (c) => (m(), y("div", {
              key: c.key,
              class: "settings-row",
              "data-stat-key": c.key
            }, [
              f("span", {
                class: $e(["settings-row-icon", "settings-row-icon--" + c.tone]),
                "aria-hidden": "true"
              }, A(c.icon), 3),
              f("span", L1, [
                f("span", F1, A(c.title), 1),
                f("span", H1, A(c.sub), 1)
              ])
            ], 8, D1))), 128))
          ]),
          l[4] || (l[4] = f("p", { class: "settings-tip" }, "以上为角色卡内置角色 / 头像 / 背景 / 字体 / 音乐 / 表情包素材的只读统计，不在这里修改。", -1))
        ]),
        f("section", B1, [
          f("h3", V1, [
            l[5] || (l[5] = Mt("模块开关 ", -1)),
            f("small", null, "已开启 " + A(n.value) + " / " + A(oe(Mn).length), 1)
          ]),
          f("div", U1, [
            (m(!0), y(V, null, Ce(oe(Mn), (c) => (m(), y("label", {
              key: c.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": c.id
            }, [
              f("span", {
                class: $e(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + c.order % 5]),
                "aria-hidden": "true"
              }, A(c.icon), 3),
              f("span", Y1, [
                f("span", K1, A(c.title), 1),
                l[6] || (l[6] = f("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              f("span", W1, [
                f("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + c.id,
                  "data-module-id": c.id,
                  checked: r(c.id),
                  "aria-label": "在首页显示" + c.title,
                  onChange: (p) => i(c.id, p)
                }, null, 40, G1),
                l[7] || (l[7] = f("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  f("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, q1))), 128))
          ]),
          l[8] || (l[8] = f("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        f("footer", J1, [
          f("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": oe(pi)
          }, "小手机 " + A(oe(pi)), 9, X1),
          l[9] || (l[9] = f("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), Z1 = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: Q1,
  chrome: "none"
}, di = {
  messages: Tu,
  forum: Iu,
  dynamic: ju,
  map: nh,
  music: $h,
  live: Ah,
  camera: Th,
  calendar: Ih,
  diary: jh,
  utility: Lh,
  "message-manager": ug,
  prompts: Vg,
  phone: $1,
  email: A1,
  browser: T1,
  settings: Z1
};
function ui(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function ex(e, t) {
  if (ui(t)) {
    const n = t;
    return ui(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => uf("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const pl = Mn.map((e) => {
  var t;
  return {
    ...e,
    component: ex(e.id, di[e.id]),
    chrome: (t = di[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), tx = ["width", "height"], nx = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, ox = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, sx = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, rx = {
  key: 16,
  x: "4",
  y: "4",
  width: "16",
  height: "16",
  rx: "4"
}, hi = /* @__PURE__ */ he({
  __name: "AppIcon",
  props: {
    id: {},
    size: {}
  },
  setup(e) {
    const t = e, n = P(() => t.size ?? 26);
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
        s[0] || (s[0] = f("path", { d: "M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z" }, null, -1)),
        s[1] || (s[1] = f("circle", {
          cx: "8.3",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1)),
        s[2] || (s[2] = f("circle", {
          cx: "12",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1)),
        s[3] || (s[3] = f("circle", {
          cx: "15.7",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1))
      ], 64)) : e.id === "forum" ? (m(), y(V, { key: 1 }, [
        s[4] || (s[4] = f("circle", {
          cx: "8.2",
          cy: "8.4",
          r: "2.9"
        }, null, -1)),
        s[5] || (s[5] = f("path", { d: "M2.7 18.4c0-2.9 2.5-5 5.5-5s5.5 2.1 5.5 5v1H2.7z" }, null, -1)),
        s[6] || (s[6] = f("circle", {
          cx: "16.2",
          cy: "9.2",
          r: "2.3"
        }, null, -1)),
        s[7] || (s[7] = f("path", { d: "M14.7 13.6c.5-.2 1-.3 1.5-.3 2.7 0 4.9 1.8 4.9 4.3v.9h-5.4c-.1-1.9-.9-3.5-2.1-4.6.4-.2.7-.2 1.1-.3z" }, null, -1))
      ], 64)) : e.id === "dynamic" ? (m(), y(V, { key: 2 }, [
        s[8] || (s[8] = f("circle", {
          cx: "6",
          cy: "17.6",
          r: "2"
        }, null, -1)),
        s[9] || (s[9] = f("path", { d: "M4 10.6a9.4 9.4 0 0 1 9.4 9.4h-2.7A6.7 6.7 0 0 0 4 13.3z" }, null, -1)),
        s[10] || (s[10] = f("path", { d: "M4 4.8C13 4.8 19.6 11 19.8 19.6h-2.7C16.8 12.4 11.5 7.5 4 7.5z" }, null, -1))
      ], 64)) : e.id === "map" ? (m(), y("path", nx)) : e.id === "music" ? (m(), y("path", ox)) : e.id === "live" ? (m(), y(V, { key: 5 }, [
        s[11] || (s[11] = f("rect", {
          x: "2",
          y: "6",
          width: "13.4",
          height: "12",
          rx: "2.6"
        }, null, -1)),
        s[12] || (s[12] = f("path", { d: "M16.2 10.2 22 7v10l-5.8-3.2z" }, null, -1))
      ], 64)) : e.id === "camera" ? (m(), y(V, { key: 6 }, [
        s[13] || (s[13] = f("path", { d: "M8.3 5.3 9.7 3.4h4.6l1.4 1.9H20a2 2 0 0 1 2 2v11.2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7.3a2 2 0 0 1 2-2z" }, null, -1)),
        s[14] || (s[14] = f("circle", {
          cx: "12",
          cy: "12.8",
          r: "4",
          fill: "rgba(0,0,0,.32)"
        }, null, -1)),
        s[15] || (s[15] = f("circle", {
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
        s[18] || (s[18] = f("rect", {
          x: "2.4",
          y: "7.6",
          width: "19.2",
          height: "12.6",
          rx: "2.4"
        }, null, -1)),
        s[19] || (s[19] = f("path", { d: "M8.2 7.6V6a2.2 2.2 0 0 1 2.2-2.2h3.2A2.2 2.2 0 0 1 15.8 6v1.6h-2.3V6.3h-3v1.3z" }, null, -1)),
        s[20] || (s[20] = f("rect", {
          x: "2.4",
          y: "11.6",
          width: "19.2",
          height: "2.4",
          fill: "rgba(0,0,0,.32)"
        }, null, -1)),
        s[21] || (s[21] = f("rect", {
          x: "10.4",
          y: "11",
          width: "3.2",
          height: "3.6",
          rx: ".8",
          fill: "rgba(255,255,255,.85)"
        }, null, -1))
      ], 64)) : e.id === "message-manager" ? (m(), y(V, { key: 10 }, [
        s[22] || (s[22] = f("path", { d: "M3 5.3A1.9 1.9 0 0 1 4.9 3.4h14.2A1.9 1.9 0 0 1 21 5.3V8H3z" }, null, -1)),
        s[23] || (s[23] = f("path", { d: "M3.8 9.6h16.4v9.1A1.9 1.9 0 0 1 18.3 20.6H5.7a1.9 1.9 0 0 1-1.9-1.9z" }, null, -1)),
        s[24] || (s[24] = f("rect", {
          x: "8.6",
          y: "12",
          width: "6.8",
          height: "1.8",
          rx: ".9",
          fill: "rgba(255,255,255,.85)"
        }, null, -1))
      ], 64)) : e.id === "prompts" ? (m(), y(V, { key: 11 }, [
        s[25] || (s[25] = Pe('<path d="M6 2.6h8.1l4.9 4.9v13.9H6z"></path><path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.6" y="11.2" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="14.4" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "phone" ? (m(), y("path", sx)) : e.id === "email" ? (m(), y(V, { key: 13 }, [
        s[26] || (s[26] = f("rect", {
          x: "2.2",
          y: "4.8",
          width: "19.6",
          height: "14.4",
          rx: "2.3"
        }, null, -1)),
        s[27] || (s[27] = f("path", {
          d: "M3.5 6.4 12 12.6l8.5-6.2",
          fill: "none",
          stroke: "rgba(0,0,0,.35)",
          "stroke-width": "1.9",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }, null, -1))
      ], 64)) : e.id === "browser" ? (m(), y(V, { key: 14 }, [
        s[28] || (s[28] = f("circle", {
          cx: "12",
          cy: "12",
          r: "9.6"
        }, null, -1)),
        s[29] || (s[29] = f("path", {
          d: "M15.6 8.4 13.4 13.4 8.4 15.6l2.2-5z",
          fill: "rgba(255,255,255,.9)"
        }, null, -1)),
        s[30] || (s[30] = f("circle", {
          cx: "12",
          cy: "12",
          r: "1.2",
          fill: "rgba(0,0,0,.35)"
        }, null, -1))
      ], 64)) : e.id === "settings" ? (m(), y(V, { key: 15 }, [
        s[31] || (s[31] = f("path", { d: "M10.3 2.3h3.4l.6 2.5c.5.15.95.35 1.4.6l2.35-1.05 2.4 2.4-1.05 2.35c.25.45.45.9.6 1.4l2.5.6v3.4l-2.5.6c-.15.5-.35.95-.6 1.4l1.05 2.35-2.4 2.4-2.35-1.05c-.45.25-.9.45-1.4.6l-.6 2.5h-3.4l-.6-2.5c-.5-.15-.95-.35-1.4-.6l-2.35 1.05-2.4-2.4 1.05-2.35c-.25-.45-.45-.9-.6-1.4l-2.5-.6v-3.4l2.5-.6c.15-.5.35-.95.6-1.4L4.15 6.75l2.4-2.4 2.35 1.05c.45-.25.9-.45 1.4-.6z" }, null, -1)),
        s[32] || (s[32] = f("circle", {
          cx: "12",
          cy: "12",
          r: "3.4",
          fill: "rgba(0,0,0,.34)"
        }, null, -1))
      ], 64)) : (m(), y("rect", rx))
    ], 8, tx));
  }
});
function dl() {
  const e = /* @__PURE__ */ we(/* @__PURE__ */ new Date());
  let t = null;
  return Io(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), Ro(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function ul(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const ix = { class: "home-scroll" }, ax = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, lx = { class: "home-widget home-widget--clock" }, cx = { class: "widget-clock-time" }, fx = { class: "widget-clock-date" }, px = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, dx = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], ux = { class: "app-icon" }, hx = { class: "app-title sp-app-title" }, gx = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, xx = { class: "home-bottom" }, mx = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, yx = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], bx = { class: "app-icon" }, vx = { class: "app-title sp-app-title" }, wx = /* @__PURE__ */ he({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = dl(), o = P(() => ul(n.value)), s = P(() => {
      const d = n.value;
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
    }), r = P(() => {
      var h, x;
      const d = ((x = (h = $.state) == null ? void 0 : h.settings) == null ? void 0 : x.enabledModules) ?? {};
      return [...pl].filter((w) => d[w.id] !== !1).sort((w, S) => w.order - S.order);
    }), i = P(() => r.value.filter((d) => !t.includes(d.id))), a = P(() => r.value.filter((d) => t.includes(d.id))), l = P(() => {
      var d, h, x;
      return ((x = (h = (d = $.state) == null ? void 0 : d.settings) == null ? void 0 : h.enabledModules) == null ? void 0 : x.settings) === !1;
    }), c = P(() => {
      var d, h;
      return ((h = (d = $.state) == null ? void 0 : d.profile.user) == null ? void 0 : h.phoneBg) ?? "";
    }), p = P(
      () => c.value ? { backgroundImage: `url("${c.value.replace(/"/g, "%22")}")` } : {}
    );
    return (d, h) => (m(), y("div", {
      class: $e(["home-screen sp-home", { "home-screen--wallpaper": c.value !== "" }]),
      "data-sp-test": "home",
      style: ze(p.value)
    }, [
      f("div", ix, [
        f("div", ax, [
          f("div", lx, [
            f("div", cx, A(o.value), 1),
            f("div", fx, A(s.value), 1)
          ]),
          h[2] || (h[2] = f("div", { class: "home-widget home-widget--weather" }, [
            f("div", { class: "widget-weather-temp" }, "20°C"),
            f("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (m(), y("div", px, [
          (m(!0), y(V, null, Ce(i.value, (x) => (m(), y("button", {
            key: x.id,
            type: "button",
            role: "listitem",
            class: "app-item",
            "data-sp-test": "module-" + x.id,
            "data-module-id": x.id,
            "aria-label": "打开" + x.title,
            title: "打开" + x.title,
            onClick: (w) => oe(Qn)(x.id)
          }, [
            f("span", ux, [
              ye(hi, {
                id: x.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            f("span", hx, A(x.title), 1)
          ], 8, dx))), 128))
        ])) : (m(), y("div", gx, [
          h[3] || (h[3] = f("div", {
            class: "sp-home-empty-icon",
            "aria-hidden": "true"
          }, "🫥", -1)),
          h[4] || (h[4] = f("p", { class: "sp-home-empty-title" }, "所有应用都已关闭", -1)),
          h[5] || (h[5] = f("p", { class: "sp-home-empty-hint" }, "点下方按钮重新打开设置，就能把应用一个个开回来。", -1)),
          f("button", {
            type: "button",
            class: "home-restore-btn",
            "data-sp-test": "restore-settings",
            "aria-label": "重新打开设置",
            onClick: h[0] || (h[0] = (x) => oe(Qn)("settings"))
          }, "重新打开设置")
        ]))
      ]),
      f("div", xx, [
        l.value ? (m(), y("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: h[1] || (h[1] = (x) => oe(Qn)("settings"))
        }, "⚙ 重新打开设置")) : ee("", !0),
        a.value.length > 0 ? (m(), y("nav", mx, [
          (m(!0), y(V, null, Ce(a.value, (x) => (m(), y("button", {
            key: x.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + x.id,
            "data-module-id": x.id,
            "aria-label": "打开" + x.title,
            title: "打开" + x.title,
            onClick: (w) => oe(Qn)(x.id)
          }, [
            f("span", bx, [
              ye(hi, {
                id: x.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            f("span", vx, A(x.title), 1)
          ], 8, yx))), 128))
        ])) : ee("", !0),
        h[6] || (h[6] = f("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), _x = ["data-module-id"], kx = {
  key: 0,
  class: "old-header module-header"
}, $x = { class: "header-title sp-module-title-text" }, Sx = ["data-module-id"], Ex = /* @__PURE__ */ he({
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
      e.module.chrome !== "none" ? (m(), y("header", kx, [
        f("button", {
          type: "button",
          class: "header-back sp-back-button",
          "data-sp-test": "module-back",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: n[0] || (n[0] = //@ts-ignore
          (...o) => oe(an) && oe(an)(...o))
        }, [...n[1] || (n[1] = [
          f("svg", {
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
            f("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        f("h1", $x, A(e.module.title), 1),
        n[2] || (n[2] = f("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : ee("", !0),
      f("div", {
        class: $e(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (m(), Nt($c(e.module.component), {
          key: e.module.id
        }))
      ], 10, Sx)
    ], 10, _x));
  }
}), Ax = { class: "phone-container" }, Cx = { class: "phone-frame" }, Mx = { class: "phone-screen sp-screen" }, Tx = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, zx = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, Nx = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, Ix = { class: "sp-banner-text" }, Rx = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, Ox = { class: "sp-banner-text" }, jx = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, Px = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, Dx = /* @__PURE__ */ he({
  __name: "PhoneShell",
  setup(e) {
    const t = dl(), n = P(() => ul(t.value)), o = P(() => {
      if (!$.state) return null;
      const h = $.activeModule;
      return h ? pl.find((x) => x.id === h) ?? null : null;
    }), s = P(() => {
      var h;
      return ((h = o.value) == null ? void 0 : h.chrome) === "none";
    }), r = /* @__PURE__ */ we(0), i = /* @__PURE__ */ we(0);
    let a = null;
    function l(h) {
      a = { x: h.clientX, y: h.clientY, baseX: r.value, baseY: i.value }, window.addEventListener("pointermove", c), window.addEventListener("pointerup", p, { once: !0 }), h.preventDefault();
    }
    function c(h) {
      a && (r.value = a.baseX + (h.clientX - a.x), i.value = a.baseY + (h.clientY - a.y));
    }
    function p() {
      a = null, window.removeEventListener("pointermove", c);
    }
    Ro(() => {
      window.removeEventListener("pointermove", c), window.removeEventListener("pointerup", p);
    });
    const d = P(() => ({
      transform: `translate(${r.value}px, ${i.value}px)`
    }));
    return (h, x) => (m(), y("div", {
      class: "phone-wrapper sp-phone",
      "data-sp-test": "phone",
      role: "dialog",
      "aria-label": "小手机",
      style: ze(d.value)
    }, [
      f("div", Ax, [
        f("div", Cx, [
          x[6] || (x[6] = f("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            f("span", { class: "phone-speaker" }),
            f("span", { class: "phone-camera" })
          ], -1)),
          f("div", Mx, [
            f("header", Tx, [
              f("span", zx, A(n.value), 1),
              x[1] || (x[1] = Pe('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            oe($).error ? (m(), y("div", Nx, [
              x[2] || (x[2] = f("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              f("span", Ix, A(oe($).error), 1)
            ])) : ee("", !0),
            oe($).saveError ? (m(), y("div", Rx, [
              x[3] || (x[3] = f("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              f("span", Ox, "保存失败：" + A(oe($).saveError), 1)
            ])) : ee("", !0),
            f("div", {
              class: $e(["sp-body", { "sp-body--own-chrome": s.value }])
            }, [
              o.value ? (m(), Nt(Ex, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : oe($).state ? (m(), Nt(wx, { key: 1 })) : oe($).ready ? (m(), y("div", Px, [...x[5] || (x[5] = [
                f("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                f("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (m(), y("div", jx, [...x[4] || (x[4] = [
                f("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📱", -1),
                f("p", null, "正在加载小手机…", -1)
              ])]))
            ], 2)
          ])
        ])
      ]),
      f("button", {
        type: "button",
        class: "phone-close-btn",
        "data-sp-test": "close-phone",
        "aria-label": "关闭小手机",
        title: "关闭小手机",
        onClick: x[0] || (x[0] = //@ts-ignore
        (...w) => oe(Yr) && oe(Yr)(...w))
      }, [...x[7] || (x[7] = [
        f("svg", {
          width: "14",
          height: "14",
          viewBox: "0 0 14 14",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "2.4",
          "stroke-linecap": "round"
        }, [
          f("path", { d: "M2 2l10 10M12 2 2 12" })
        ], -1)
      ])]),
      f("button", {
        type: "button",
        class: "phone-drag-btn",
        "aria-label": "拖动小手机",
        title: "按住拖动小手机",
        onPointerdown: l
      }, [...x[8] || (x[8] = [
        f("svg", {
          width: "16",
          height: "16",
          viewBox: "0 0 16 16",
          fill: "currentColor"
        }, [
          f("path", { d: "M8 1.2 9.7 3 8.9 3.8 8.5 3.3v3.2h3.2l-.5-.4.8-.8L14.8 7 12 9.2l-.8-.8.5-.4H8.5v3.2l.4-.5.8.8L8 13.8 6.3 11.5l.8-.8.4.5V8H4.3l.5.4-.8.8L1.2 7l2.8-2.2.8.8-.5.4h3.2V3.3l-.4.5-.8-.8z" })
        ], -1)
      ])], 32)
    ], 4));
  }
}), Lx = /* @__PURE__ */ he({
  __name: "App",
  setup(e) {
    return Ve(
      () => $.state,
      (t, n) => {
        t !== n && Gp();
      }
    ), (t, n) => oe($).visible ? (m(), Nt(Dx, { key: 0 })) : (m(), Nt(rd, { key: 1 }));
  }
}), Fx = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', Hx = "phone_chat_custom_css", Is = "smallphone-legacy-font", Rs = "smallphone-legacy-chat-css", gi = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let ro = "", io = "", hl = [];
function Bx() {
  var i;
  if (typeof document > "u") return;
  const e = $.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, s = (o == null ? void 0 : o.url) ?? "";
  let r = document.getElementById(Is);
  if (s === "") {
    r && r.remove(), ro = "", document.documentElement.style.setProperty("--phone-user-font", gi);
    return;
  }
  (ro !== s || r === null) && (r == null || r.remove(), r = document.createElement("link"), r.id = Is, r.rel = "stylesheet", r.href = s, r.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(r), ro = s), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${gi}`);
}
function Vx() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(Hx);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(Rs);
  if (e.trim() === "") {
    t && t.remove(), io = "";
    return;
  }
  io === e && t || (t || (t = document.createElement("style"), t.id = Rs, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, io = e);
}
function ko() {
  try {
    Bx(), Vx();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function xi() {
  Os(), ko();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      hl.push(rn(e, () => ko()));
    } catch {
    }
  return Os;
}
function Os() {
  var e, t;
  for (const n of hl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Is)) == null || e.remove(), (t = document.getElementById(Rs)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), ro = "", io = "");
}
const mi = "smallphone-root", Ux = 100, en = globalThis;
let Bt = !1, js = null;
function qx(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function Yx() {
  for (; !Bt; ) {
    if (Qs()) return !0;
    await qx(Ux);
  }
  return !1;
}
async function Kx() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function ar() {
  if (Bt) return;
  Bt = !0, typeof window < "u" && window.removeEventListener("pagehide", gl);
  const e = js;
  js = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  en.__smallphone2Dispose === ar && delete en.__smallphone2Dispose;
}
function gl() {
  ar();
}
async function Wx() {
  var d;
  if (await Kx(), !await Yx() || Bt || typeof document > "u" || !document.body) return;
  (d = document.getElementById(mi)) == null || d.remove();
  const t = document.createElement("div");
  t.id = mi, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = Fx, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const s = Hf(Lx);
  s.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, s.mount(o);
  let r = null, i = null, a = null, l = null;
  const c = [], p = () => {
    if (Bt) return;
    const h = () => {
      var C;
      if (Bt) return;
      const x = Ln(), w = (x == null ? void 0 : x.avatar) ?? null, S = ((C = $.character) == null ? void 0 : C.avatar) ?? null;
      w !== S && Da(x).then(() => {
        Bt || ws();
      }).catch((j) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", j);
      });
    };
    for (const x of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        c.push(rn(x, h));
      } catch (w) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${x}：`, w);
      }
    ws(), r = Kp();
    try {
      a = il();
    } catch (x) {
      console.warn("[小手机] 安装提示词注入失败：", x);
    }
  };
  i = od(), Pa().then(() => {
    xi(), ko(), l = Ve(
      () => {
        var h, x;
        return [$.state, (x = (h = $.state) == null ? void 0 : h.profile.user) == null ? void 0 : x.font];
      },
      () => ko(),
      { flush: "post" }
    ), p();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h);
    try {
      xi();
    } catch {
    }
    p();
  }), js = () => {
    r == null || r(), r = null, i == null || i(), i = null, l == null || l(), l = null;
    try {
      Ns(), a = null;
    } catch (h) {
      console.warn("[小手机] 卸载提示词注入失败：", h);
    }
    for (const h of c.splice(0))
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
      Do();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    hp();
    try {
      Os();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var yi;
if (typeof document < "u" && typeof window < "u") {
  try {
    (yi = en.__smallphone2Dispose) == null || yi.call(en);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  en.__smallphone2Dispose = ar, window.addEventListener("pagehide", gl), Wx();
}
