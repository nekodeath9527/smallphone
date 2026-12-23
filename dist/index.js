const Qt = globalThis;
typeof Qt.process > "u" ? Qt.process = { env: { NODE_ENV: "production" } } : Qt.process.env === void 0 ? Qt.process.env = { NODE_ENV: "production" } : Qt.process.env.NODE_ENV === void 0 && (Qt.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Vs(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ce = {}, Vt = [], ft = () => {
}, Ei = () => !1, Ao = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Mo = (e) => e.startsWith("onUpdate:"), ke = Object.assign, Us = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, _l = Object.prototype.hasOwnProperty, ee = (e, t) => _l.call(e, t), U = Array.isArray, Tt = (e) => cn(e) === "[object Map]", po = (e) => cn(e) === "[object Set]", xr = (e) => cn(e) === "[object Date]", K = (e) => typeof e == "function", ge = (e) => typeof e == "string", ut = (e) => typeof e == "symbol", se = (e) => e !== null && typeof e == "object", Ci = (e) => (se(e) || K(e)) && K(e.then) && K(e.catch), Ai = Object.prototype.toString, cn = (e) => Ai.call(e), kl = (e) => cn(e).slice(8, -1), Mi = (e) => cn(e) === "[object Object]", qs = (e) => ge(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, bn = /* @__PURE__ */ Vs(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), $l = 1e4, To = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > $l && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, Sl = /-\w/g, je = /* @__PURE__ */ To((e) => e.replace(Sl, (t) => t.slice(1).toUpperCase())), El = /\B([A-Z])/g, Jt = /* @__PURE__ */ To(
  (e) => e.replace(El, "-$1").toLowerCase()
), zo = /* @__PURE__ */ To((e) => e.charAt(0).toUpperCase() + e.slice(1)), Uo = /* @__PURE__ */ To((e) => e ? `on${zo(e)}` : ""), ct = (e, t) => !Object.is(e, t), no = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Ti = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, Ys = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let mr;
const No = () => mr || (mr = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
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
const Cl = /;(?![^(]*\))/g, Al = /:([^]+)/, Ml = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Tl(e) {
  const t = {};
  return e.replace(Ml, (n) => n.startsWith("/*") ? "" : n).split(Cl).forEach((n) => {
    if (n) {
      const o = n.split(Al);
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
const zl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Nl = /* @__PURE__ */ Vs(zl);
function zi(e) {
  return !!e || e === "";
}
function Il(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = Io(e[s], t[s], n);
  return o;
}
function yr(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), s = new Uint8Array(o.length);
  for (const r of e) {
    let i = -1;
    for (let a = 0; a < o.length; a++)
      if (!s[a] && Io(r, o[a], n)) {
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
  if (o || s || (o = po(e), s = po(t), o || s))
    return o && s ? yr(e, t, n) : !1;
  const r = Object.keys(e).length, i = Object.keys(t).length;
  if (r !== i)
    return !1;
  for (const a in e) {
    const l = ee(e, a), f = ee(t, a);
    if (l && !f || !l && f || !Io(e[a], t[a], n))
      return !1;
  }
  return vr(e) === vr(t);
}
function br(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, r] = n;
  if (s.has(e) || r.has(t))
    return s.get(e) === t && r.get(t) === e;
  s.set(e, t), r.set(t, e);
  const i = o(e, t, n);
  return s.delete(e), r.delete(t), i;
}
function Io(e, t, n) {
  if (e === t) return !0;
  let o = xr(e), s = xr(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = ut(e), s = ut(t), o || s ? e === t : (o = U(e), s = U(t), o || s ? o && s ? br(e, t, n, Il) : !1 : (o = se(e), s = se(t), o || s ? !o || !s ? !1 : br(e, t, n, Ol) : String(e) === String(t))));
}
function vr(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? cn(e) : String(e);
}
const Ni = (e) => !!(e && e.__v_isRef === !0), A = (e) => ge(e) ? e : e == null ? "" : U(e) || se(e) && (e.toString === Ai || !K(e.toString)) ? Ni(e) ? A(e.value) : JSON.stringify(e, Ii, 2) : String(e), Ii = (e, t) => Ni(t) ? Ii(e, t.value) : Tt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], r) => (n[qo(o, r) + " =>"] = s, n),
    {}
  )
} : po(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => qo(n))
} : ut(t) ? qo(t) : se(t) && !U(t) && !Mi(t) ? String(t) : t, qo = (e, t = "") => {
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
class Oi {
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
function Ri() {
  return ve;
}
function Rl(e, t = !1) {
  ve && (ve.active ? ve.cleanups.push(e) : e());
}
let pe;
const Yo = /* @__PURE__ */ new WeakSet();
class ji {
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
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Di(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, wr(this), Fi(this);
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
      this.deps = this.depsTail = void 0, wr(this), this.onStop && this.onStop(), this.flags &= -2;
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
let Pi = 0, vn, wn;
function Di(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = wn, wn = e;
    return;
  }
  e.next = vn, vn = e;
}
function Ks() {
  Pi++;
}
function Gs() {
  if (--Pi > 0)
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
function Fi(e) {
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
    if (t.dep.version !== t.version || t.dep.computed && (Hi(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Hi(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Nn) || (e.globalVersion = Nn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !as(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = pe, o = Qe;
  pe = e, Qe = !0;
  try {
    Fi(e);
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
const Bi = [];
function ht() {
  Bi.push(Qe), Qe = !1;
}
function gt() {
  const e = Bi.pop();
  Qe = e === void 0 ? !0 : e;
}
function wr(e) {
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
class Js {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!pe || !Qe || pe === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== pe)
      n = this.activeLink = new Pl(pe, this), pe.deps ? (n.prevDep = pe.depsTail, pe.depsTail.nextDep = n, pe.depsTail = n) : pe.deps = pe.depsTail = n, Vi(n);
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
    Ks();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      Gs();
    }
  }
}
function Vi(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        Vi(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const ls = /* @__PURE__ */ new WeakMap(), Yt = /* @__PURE__ */ Symbol(
  ""
), cs = /* @__PURE__ */ Symbol(
  ""
), rn = /* @__PURE__ */ Symbol(
  ""
);
function Ce(e, t, n) {
  if (Qe && pe) {
    let o = ls.get(e);
    o || ls.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new Js()), s.map = o, s.key = n), s.track();
  }
}
function _t(e, t, n, o, s, r) {
  const i = ls.get(e);
  if (!i) {
    Nn++;
    return;
  }
  const a = (l) => {
    l && l.trigger();
  };
  if (Ks(), t === "clear")
    i.forEach(a);
  else {
    const l = U(e), f = l && qs(n);
    if (l && n === "length") {
      const p = Number(o);
      i.forEach((d, h) => {
        (h === "length" || h === rn || !ut(h) && h >= p) && a(d);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), f && a(i.get(rn)), t) {
        case "add":
          l ? f && a(i.get("length")) : (a(i.get(Yt)), Tt(e) && a(i.get(cs)));
          break;
        case "delete":
          l || (a(i.get(Yt)), Tt(e) && a(i.get(cs)));
          break;
        case "set":
          Tt(e) && a(i.get(Yt));
          break;
      }
  }
  Gs();
}
function Zt(e) {
  const t = /* @__PURE__ */ Q(e);
  return t === e || (Ce(t, "iterate", rn), /* @__PURE__ */ Ve(e)) ? t : /* @__PURE__ */ Ze(e) ? /* @__PURE__ */ St(e) ? t.map((n) => It(qe(n))) : t.map(It) : t.map(qe);
}
function Oo(e) {
  return Ce(e = /* @__PURE__ */ Q(e), "iterate", rn), e;
}
const Dl = (e) => It(qe(e));
function wt(e) {
  return /* @__PURE__ */ Ze(e) ? /* @__PURE__ */ St(e) ? Dl : It : qe;
}
const Fl = {
  __proto__: null,
  [Symbol.iterator]() {
    return Ko(this, Symbol.iterator, wt(this));
  },
  concat(...e) {
    return Zt(this).concat(
      ...e.map((t) => U(t) ? Zt(t) : t)
    );
  },
  entries() {
    const e = wt(this);
    return Ko(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return bt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return bt(
      this,
      "filter",
      e,
      t,
      (n) => n.map(wt(this)),
      arguments
    );
  },
  find(e, t) {
    return bt(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => wt(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return bt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return bt(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => wt(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return bt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return bt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return Go(this, "includes", e);
  },
  indexOf(...e) {
    return Go(this, "indexOf", e);
  },
  join(e) {
    return Zt(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return Go(this, "lastIndexOf", e);
  },
  map(e, t) {
    return bt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return un(this, "pop");
  },
  push(...e) {
    return un(this, "push", e);
  },
  reduce(e, ...t) {
    return kr(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return kr(this, "reduceRight", e, t);
  },
  shift() {
    return un(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return bt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return un(this, "splice", e);
  },
  toReversed() {
    return Zt(this).toReversed();
  },
  toSorted(e) {
    return Zt(this).toSorted(e);
  },
  toSpliced(...e) {
    return Zt(this).toSpliced(...e);
  },
  unshift(...e) {
    return un(this, "unshift", e);
  },
  values() {
    return Ko(this, "values", wt(this));
  }
};
function Ko(e, t, n) {
  const o = Oo(e), s = o[t], r = s.call(o);
  if (o !== e && !/* @__PURE__ */ Ve(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(r));
      return i.next = () => _r(r.next(), n), s !== Ui[t] && Object.defineProperties(i, {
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
    r._next = r.next, r.next = () => _r(r._next(), n);
  }
  return r;
}
function _r(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const Ui = Array.prototype;
function bt(e, t, n, o, s, r) {
  const i = Oo(e), a = i !== e && !/* @__PURE__ */ Ve(e), l = i[t];
  if (l !== Ui[t]) {
    const d = l.apply(e, r);
    return a ? qe(d) : d;
  }
  let f = n;
  if (i !== e)
    if (a) {
      const d = wt(e);
      f = function(h, g) {
        return n.call(this, d(h), g, e);
      };
    } else n.length > 2 && (f = function(d, h) {
      return n.call(this, d, h, e);
    });
  const p = l.call(i, f, o);
  return a && s ? s(p) : p;
}
function kr(e, t, n, o) {
  const s = Oo(e), r = s !== e && !/* @__PURE__ */ Ve(e);
  let i = n, a = !1;
  if (s !== e)
    if (r) {
      const f = wt(e);
      a = o.length === 0, i = function(p, d, h) {
        return a && (a = !1, p = f(p)), n.call(this, p, f(d), h, e);
      };
    } else n.length > 3 && (i = function(f, p, d) {
      return n.call(this, f, p, d, e);
    });
  const l = s[t](i, ...o);
  return a ? wt(e)(l) : l;
}
function Go(e, t, n) {
  const o = /* @__PURE__ */ Q(e);
  Ce(o, "iterate", rn);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ Zs(n[0]) ? (n[0] = /* @__PURE__ */ Q(n[0]), o[t](...n)) : s;
}
function un(e, t, n = []) {
  ht(), Ks();
  const o = (/* @__PURE__ */ Q(e))[t].apply(e, n);
  return Gs(), gt(), o;
}
const Ll = /* @__PURE__ */ Vs("__proto__,__v_isRef,__isVue"), qi = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(ut)
);
function Hl(e) {
  ut(e) || (e = String(e));
  const t = /* @__PURE__ */ Q(this);
  return Ce(t, "has", e), t.hasOwnProperty(e);
}
class Yi {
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
      return o === (s ? r ? Xl : Ji : r ? Wi : Gi).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = U(t);
    if (!s) {
      let l;
      if (i && (l = Fl[n]))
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
    if ((ut(n) ? qi.has(n) : Ll(n)) || (s || Ce(t, "get", n), r))
      return a;
    if (/* @__PURE__ */ Me(a)) {
      const l = i && qs(n) ? a : a.value;
      return s && se(l) ? /* @__PURE__ */ ps(l) : l;
    }
    return se(a) ? s ? /* @__PURE__ */ ps(a) : /* @__PURE__ */ Hn(a) : a;
  }
}
class Ki extends Yi {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let r = t[n];
    const i = U(t) && qs(n);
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
    return t === /* @__PURE__ */ Q(s) && l && (a ? ct(o, r) && _t(t, "set", n, o) : _t(t, "add", n, o)), l;
  }
  deleteProperty(t, n) {
    const o = ee(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && _t(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!ut(n) || !qi.has(n)) && Ce(t, "has", n), o;
  }
  ownKeys(t) {
    return Ce(
      t,
      "iterate",
      U(t) ? "length" : Yt
    ), Reflect.ownKeys(t);
  }
}
class Bl extends Yi {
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
const Vl = /* @__PURE__ */ new Ki(), Ul = /* @__PURE__ */ new Bl(), ql = /* @__PURE__ */ new Ki(!0);
const fs = (e) => e, Kn = (e) => Reflect.getPrototypeOf(e);
function Yl(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, r = /* @__PURE__ */ Q(s), i = Tt(r), a = e === "entries" || e === Symbol.iterator && i, l = e === "keys" && i, f = s[e](...o), p = n ? fs : t ? It : qe;
    return !t && Ce(
      r,
      "iterate",
      l ? cs : Yt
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
function Kl(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ Q(r), a = /* @__PURE__ */ Q(s);
      e || (ct(s, a) && Ce(i, "get", s), Ce(i, "get", a));
      const { has: l } = Kn(i), f = t ? fs : e ? It : qe;
      if (l.call(i, s))
        return f(r.get(s));
      if (l.call(i, a))
        return f(r.get(a));
      r !== i && r.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Ce(/* @__PURE__ */ Q(s), "iterate", Yt), s.size;
    },
    has(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ Q(r), a = /* @__PURE__ */ Q(s);
      return e || (ct(s, a) && Ce(i, "has", s), Ce(i, "has", a)), s === a ? r.has(s) : r.has(s) || r.has(a);
    },
    forEach(s, r) {
      const i = this, a = i.__v_raw, l = /* @__PURE__ */ Q(a), f = t ? fs : e ? It : qe;
      return !e && Ce(l, "iterate", Yt), a.forEach((p, d) => s.call(r, f(p), f(d), i));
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
        const r = /* @__PURE__ */ Q(this), i = Kn(r), a = /* @__PURE__ */ Q(s), l = !t && !/* @__PURE__ */ Ve(s) && !/* @__PURE__ */ Ze(s) ? a : s;
        return i.has.call(r, l) || ct(s, l) && i.has.call(r, s) || ct(a, l) && i.has.call(r, a) || (r.add(l), _t(r, "add", l, l)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ Ve(r) && !/* @__PURE__ */ Ze(r) && (r = /* @__PURE__ */ Q(r));
        const i = /* @__PURE__ */ Q(this), { has: a, get: l } = Kn(i);
        let f = a.call(i, s);
        f || (s = /* @__PURE__ */ Q(s), f = a.call(i, s));
        const p = l.call(i, s);
        return i.set(s, r), f ? ct(r, p) && _t(i, "set", s, r) : _t(i, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ Q(this), { has: i, get: a } = Kn(r);
        let l = i.call(r, s);
        l || (s = /* @__PURE__ */ Q(s), l = i.call(r, s)), a && a.call(r, s);
        const f = r.delete(s);
        return l && _t(r, "delete", s, void 0), f;
      },
      clear() {
        const s = /* @__PURE__ */ Q(this), r = s.size !== 0, i = s.clear();
        return r && _t(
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
function Xs(e, t) {
  const n = Kl(e, t);
  return (o, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    ee(n, s) && s in o ? n : o,
    s,
    r
  );
}
const Gl = {
  get: /* @__PURE__ */ Xs(!1, !1)
}, Wl = {
  get: /* @__PURE__ */ Xs(!1, !0)
}, Jl = {
  get: /* @__PURE__ */ Xs(!0, !1)
};
const Gi = /* @__PURE__ */ new WeakMap(), Wi = /* @__PURE__ */ new WeakMap(), Ji = /* @__PURE__ */ new WeakMap(), Xl = /* @__PURE__ */ new WeakMap();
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
function Hn(e) {
  return /* @__PURE__ */ Ze(e) ? e : Qs(
    e,
    !1,
    Vl,
    Gl,
    Gi
  );
}
// @__NO_SIDE_EFFECTS__
function Zl(e) {
  return Qs(
    e,
    !1,
    ql,
    Wl,
    Wi
  );
}
// @__NO_SIDE_EFFECTS__
function ps(e) {
  return Qs(
    e,
    !0,
    Ul,
    Jl,
    Ji
  );
}
function Qs(e, t, n, o, s) {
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
function St(e) {
  return /* @__PURE__ */ Ze(e) ? /* @__PURE__ */ St(e.__v_raw) : !!(e && e.__v_isReactive);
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
function Zs(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function Q(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ Q(t) : e;
}
function ec(e) {
  return !ee(e, "__v_skip") && Object.isExtensible(e) && Ti(e, "__v_skip", !0), e;
}
const qe = (e) => se(e) ? /* @__PURE__ */ Hn(e) : e, It = (e) => se(e) ? /* @__PURE__ */ ps(e) : e;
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
    this.dep = new Js(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ Q(t), this._value = n ? t : qe(t), this.__v_isShallow = n;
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
function Xi(e) {
  return /* @__PURE__ */ St(e) ? e : new Proxy(e, oc);
}
class sc {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new Js(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Nn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    pe !== this)
      return Di(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Hi(this), t && (t.version = this.dep.version), this._value;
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
const Wn = {}, uo = /* @__PURE__ */ new WeakMap();
let Ht;
function ic(e, t = !1, n = Ht) {
  if (n) {
    let o = uo.get(n);
    o || uo.set(n, o = []), o.push(e);
  }
}
function ac(e, t, n = ce) {
  const { immediate: o, deep: s, once: r, scheduler: i, augmentJob: a, call: l, onStop: f } = n, p = (H) => s ? H : /* @__PURE__ */ Ve(H) || s === !1 || s === 0 ? rt(H, 1) : rt(H);
  let d, h, g, m, w = !1, E = !1;
  if (/* @__PURE__ */ Me(e) ? (h = () => e.value, w = /* @__PURE__ */ Ve(e)) : /* @__PURE__ */ St(e) ? (h = () => p(e), w = !0) : U(e) ? (E = !0, w = e.some((H) => /* @__PURE__ */ St(H) || /* @__PURE__ */ Ve(H)), h = () => e.map((H) => {
    if (/* @__PURE__ */ Me(H))
      return H.value;
    if (/* @__PURE__ */ St(H))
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
    const H = Ht;
    Ht = d;
    try {
      return l ? l(e, 3, [m]) : e(m);
    } finally {
      Ht = H;
    }
  } : h = ft, t && s) {
    const H = h, X = s === !0 ? 1 / 0 : s;
    h = () => rt(H(), E ? X + 1 : X);
  }
  const P = Ri(), D = () => {
    d.stop(), P && P.active && Us(P.effects, d);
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
  let q = E ? new Array(e.length).fill(Wn) : Wn;
  const te = (H) => {
    if (!(B || !(d.flags & 1) || !d.dirty && !H))
      if (t) {
        const X = d.run();
        if (H || s || w || (E ? X.some((ne, me) => ct(ne, q[me])) : ct(X, q))) {
          const ne = Ht;
          ht();
          try {
            g && g(), Ht = d;
            const me = [
              X,
              // pass undefined as the old value when it's changed for the first time
              q === Wn ? void 0 : E && q[0] === Wn ? [] : q,
              m
            ];
            q = X, l ? l(t, 3, me) : (
              // @ts-expect-error
              t(...me)
            );
          } finally {
            Ht = ne, gt();
          }
        }
      } else
        d.run();
  };
  return a && a(te), d = new ji(h), d.scheduler = i ? () => i(te, !1) : te, m = (H) => ic(H, !1, d), g = d.onStop = () => {
    const H = uo.get(d);
    if (H) {
      if (l)
        l(H, 4);
      else
        for (const X of H) X();
      uo.delete(d);
    }
  }, f && (d.onStop = () => {
    g(), f();
  }), t ? o ? te(!0) : q = d.run() : i ? i(te.bind(null, !0), !0) : d.run(), D.pause = d.pause.bind(d), D.resume = d.resume.bind(d), D.stop = D, D;
}
function rt(e, t = 1 / 0, n) {
  if (t <= 0 || !se(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Me(e))
    rt(e.value, t, n);
  else if (U(e))
    if (/* @__PURE__ */ St(e) && !/* @__PURE__ */ Ze(e) && !/* @__PURE__ */ Ve(e)) {
      const o = /* @__PURE__ */ Q(e);
      Ce(o, "iterate", rn);
      for (let s = 0; s < o.length; s++) {
        const r = o[s];
        rt(/* @__PURE__ */ Me(r) ? r : qe(r), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        rt(e[o], t, n);
  else if (po(e) || Tt(e))
    e.forEach((o) => {
      rt(o, t, n);
    });
  else if (Mi(e)) {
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
function Bn(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (s) {
    Ro(s, t, n);
  }
}
function et(e, t, n, o) {
  if (K(e)) {
    const s = Bn(e, t, n, o);
    return s && Ci(s) && s.catch((r) => {
      Ro(r, t, n, void 0, !0);
    }), s;
  }
  if (U(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(et(e[r], t, n, o));
    return s;
  }
}
function Ro(e, t, n, o = !0, s = !1) {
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
      ht(), Bn(i, null, 10, [
        e,
        f,
        p
      ]), gt();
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
let Ct = null, en = 0;
const Qi = /* @__PURE__ */ Promise.resolve();
let ho = null;
function xn(e) {
  const t = ho || Qi;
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
function er(e) {
  if (!(e.flags & 1)) {
    const t = In(e), n = Re[Re.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= In(n) ? Re.push(e) : Re.splice(cc(t), 0, e), e.flags |= 1, Zi();
  }
}
function Zi() {
  ho || (ho = Qi.then(na));
}
function fc(e) {
  if (!U(e))
    Ct && e.id === -1 ? Ct.splice(en + 1, 0, e) : e.flags & 1 || (it.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      it.push(e[t]);
  Zi();
}
function ea(e, t, n, o = Xe + 1) {
  for (; o < Re.length; o++) {
    const s = Re[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      Re.splice(o, 1), o = e ? o - 1 : Xe, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function ta(e, t, n = 0) {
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
    if (it.length = s, Ct) {
      for (let i = 0; i < r.length; i++)
        Ct.push(r[i]);
      return;
    }
    for (Ct = r, en = 0; en < Ct.length; en++) {
      const i = Ct[en];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Ct = null, en = 0;
  }
}
let Wo = !1;
function pc(e, t) {
  if (Wo) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(it);
  e(), Wo = !0;
  try {
    ea(void 0, t), ta(void 0, n, t);
  } finally {
    Wo = !1;
  }
}
const In = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function na(e) {
  try {
    for (Xe = 0; Xe < Re.length; Xe++) {
      const t = Re[Xe];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Bn(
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
    Xe = -1, Re.length = 0, ta(), ho = null, (Re.length || it.length) && na();
  }
}
let He = null, oa = null;
function go(e) {
  const t = He;
  return He = e, oa = e && e.type.__scopeId || null, t;
}
function dc(e, t = He, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && yo(-1);
    const r = go(t), i = Kt.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let l = Kt.length; l > i; l--) Ma();
      go(r), o._d && yo(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function sa(e, t) {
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
function Dt(e, t, n, o) {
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
function uc(e, t) {
  if (Te) {
    let n = Te.provides;
    const o = Te.parent && Te.parent.provides;
    o === n && (n = Te.provides = Object.create(o)), n[e] = t;
  }
}
function oo(e, t, n = !1) {
  const o = df();
  if (o || on) {
    let s = on ? on._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && K(t) ? t.call(o && o.proxy) : t;
  }
}
const hc = /* @__PURE__ */ Symbol.for("v-scx"), gc = () => oo(hc);
function Ue(e, t, n) {
  return ra(e, t, n);
}
function ra(e, t, n = ce) {
  const { immediate: o, deep: s, flush: r, once: i } = n, a = ke({}, n), l = t && o || !t && r !== "post";
  let f;
  if (Dn) {
    if (r === "sync") {
      const m = gc();
      f = m.__watcherHandles || (m.__watcherHandles = []);
    } else if (!l) {
      const m = () => {
      };
      return m.stop = ft, m.resume = ft, m.pause = ft, m;
    }
  }
  let p = Te, d;
  if (p && Ri() !== p.scope)
    if (p.scope.active) {
      const m = p.scope.run(() => new Oi());
      m.run(
        () => Rl(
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
    w ? m() : er(m);
  }), a.augmentJob = (m) => {
    d = m, t && (m.flags |= 4), h && (m.flags |= 2, p && (m.id = p.uid, m.i = p));
  };
  const g = ac(e, t, a);
  return Dn && (f ? f.push(g) : l && g()), g;
}
function xc(e, t, n) {
  const o = this.proxy, s = ge(e) ? e.includes(".") ? ia(o, e) : () => o[e] : e.bind(o, o);
  let r;
  K(t) ? r = t : (r = t.handler, n = t);
  const i = Un(this), a = ra(s, r.bind(o), n);
  return i(), a;
}
function ia(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const mc = /* @__PURE__ */ Symbol("_vte"), jo = (e) => e.__isTeleport, Jo = /* @__PURE__ */ Symbol("_leaveCb");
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
function aa(e) {
  if (!tr(e))
    return jo(e.type) && e.children ? yc(e.children) : e;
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
      jo(n.type) && aa(n) || n,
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
    const n = xa(e.children, !1);
    n && _n(n, t);
  }
}
function ds(e) {
  if (e.component)
    return ds(e.component.subTree);
  if (e.type === V) {
    const t = U(e.children) && xa(e.children, !1);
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
    ke({ name: e.name }, t, { setup: e })
  ) : e;
}
function la(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function $r(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const xo = /* @__PURE__ */ new WeakMap();
function kn(e, t, n, o, s = !1) {
  if (U(e)) {
    e.forEach(
      (w, E) => kn(
        w,
        t && (U(t) ? t[E] : t),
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
  const r = o.shapeFlag & 4 ? Lo(o.component) : o.el, i = s ? null : r, { i: a, r: l } = e, f = t && t.r, p = a.refs === ce ? a.refs = {} : a.refs, d = a.setupState, h = /* @__PURE__ */ Q(d), g = d === ce ? Ei : (w) => $r(p, w) ? !1 : ee(h, w), m = (w, E) => !(E && $r(p, E));
  if (f != null && f !== l) {
    if (Sr(t), ge(f))
      p[f] = null, g(f) && (d[f] = null);
    else if (/* @__PURE__ */ Me(f)) {
      const w = t;
      m(f, w.k) && (f.value = null), w.k && (p[w.k] = null);
    }
  }
  if (K(l))
    Bn(l, a, 12, [i, p]);
  else {
    const w = ge(l), E = /* @__PURE__ */ Me(l);
    if (w || E) {
      const P = () => {
        if (e.f) {
          const D = w ? g(l) ? d[l] : p[l] : m() || !e.k ? l.value : p[e.k];
          if (s)
            U(D) && Us(D, r);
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
        Sr(e), P();
    }
  }
}
function Sr(e) {
  const t = xo.get(e);
  t && (t.flags |= 8, xo.delete(e));
}
No().requestIdleCallback;
No().cancelIdleCallback;
const $n = (e) => !!e.type.__asyncLoader, tr = (e) => e.type.__isKeepAlive;
function bc(e, t) {
  fa(e, "a", t);
}
function ca(e, t) {
  fa(e, "da", t);
}
function fa(e, t, n = Te) {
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
      tr(s.parent.vnode) && vc(o, t, n, s), s = s.parent;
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
    () => Us(o[t], s),
    n
  );
  r.flags = 16;
}
function On(e, t, n = Te, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...i) => {
      ht();
      const a = Un(n), l = et(t, n, e, i);
      return a(), gt(), l;
    });
    return o ? s.unshift(r) : s.push(r), r;
  }
}
const Et = (e) => (t, n = Te) => {
  (!Dn || e === "sp") && On(e, (...o) => t(...o), n);
}, wc = Et("bm"), Po = Et("m"), _c = Et(
  "bu"
), kc = Et("u"), Vn = Et(
  "bum"
), $c = Et("um"), Sc = Et(
  "sp"
), Ec = Et("rtg"), Cc = Et("rtc");
function Ac(e, t = Te) {
  On("ec", e, t);
}
const Mc = "components", pa = /* @__PURE__ */ Symbol.for("v-ndc");
function Tc(e) {
  return ge(e) ? zc(Mc, e, !1) || e : e || pa;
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
      if (a && (a === t || a === je(t) || a === zo(je(t))))
        return r;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Er(s[e] || r[e], t) || // global registration
      Er(s.appContext[e], t)
    );
    return !i && o ? r : i;
  }
}
function Er(e, t) {
  return e && (e[t] || e[je(t)] || e[zo(je(t))]);
}
function Ae(e, t, n, o) {
  let s;
  const r = n, i = U(e);
  if (i || ge(e)) {
    const a = i && /* @__PURE__ */ St(e);
    let l = !1, f = !1;
    a && (l = !/* @__PURE__ */ Ve(e), f = /* @__PURE__ */ Ze(e), e = Oo(e)), s = new Array(e.length);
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
const us = (e) => e ? Ia(e) ? Lo(e) : us(e.parent) : null, Sn = (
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
    $parent: (e) => us(e.parent),
    $root: (e) => us(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => ua(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      er(e.update);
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
      return t === "$attrs" && Ce(e.attrs, "get", ""), f(e);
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
function Cr(e) {
  return U(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let hs = !0;
function Ic(e) {
  const t = ua(e), n = e.proxy, o = e.ctx;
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
    renderTriggered: X,
    errorCaptured: ne,
    serverPrefetch: me,
    // public API
    expose: de,
    inheritAttrs: G,
    // assets
    components: xe,
    directives: Pt,
    filters: dn
  } = t;
  if (f && Oc(f, o, null), i)
    for (const fe in i) {
      const re = i[fe];
      K(re) && (o[fe] = re.bind(n));
    }
  if (s) {
    const fe = s.call(n, n);
    se(fe) && (e.data = /* @__PURE__ */ Hn(fe));
  }
  if (hs = !0, r)
    for (const fe in r) {
      const re = r[fe], xt = K(re) ? re.bind(n, n) : K(re.get) ? re.get.bind(n, n) : ft, mt = !K(re) && K(re.set) ? re.set.bind(n) : ft, Ye = j({
        get: xt,
        set: mt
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
      da(a[fe], o, n, fe);
  if (l) {
    const fe = K(l) ? l.call(n) : l;
    Reflect.ownKeys(fe).forEach((re) => {
      uc(re, fe[re]);
    });
  }
  p && Ar(p, e, "c");
  function $e(fe, re) {
    U(re) ? re.forEach((xt) => fe(xt.bind(n))) : re && fe(re.bind(n));
  }
  if ($e(wc, d), $e(Po, h), $e(_c, g), $e(kc, m), $e(bc, w), $e(ca, E), $e(Ac, ne), $e(Cc, H), $e(Ec, X), $e(Vn, D), $e($c, q), $e(Sc, me), U(de))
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
  te && e.render === ft && (e.render = te), G != null && (e.inheritAttrs = G), xe && (e.components = xe), Pt && (e.directives = Pt), me && la(e);
}
function Oc(e, t, n = ft) {
  U(e) && (e = gs(e));
  for (const o in e) {
    const s = e[o];
    let r;
    se(s) ? "default" in s ? r = oo(
      s.from || o,
      s.default,
      !0
    ) : r = oo(s.from || o) : r = oo(s), /* @__PURE__ */ Me(r) ? Object.defineProperty(t, o, {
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
function da(e, t, n, o) {
  let s = o.includes(".") ? ia(n, o) : () => n[o];
  if (ge(e)) {
    const r = t[e];
    K(r) && Ue(s, r);
  } else if (K(e))
    Ue(s, e.bind(n));
  else if (se(e))
    if (U(e))
      e.forEach((r) => da(r, t, n, o));
    else {
      const r = K(e.handler) ? e.handler.bind(n) : t[e.handler];
      K(r) && Ue(s, r, e);
    }
}
function ua(e) {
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
      const a = Rc[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const Rc = {
  data: Mr,
  props: Tr,
  emits: Tr,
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
  provide: Mr,
  inject: jc
};
function Mr(e, t) {
  return t ? e ? function() {
    return ke(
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
  return e ? ke(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Tr(e, t) {
  return e ? U(e) && U(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : ke(
    /* @__PURE__ */ Object.create(null),
    Cr(e),
    Cr(t ?? {})
  ) : t;
}
function Pc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = ke(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Ie(e[o], t[o]);
  return n;
}
function ha() {
  return {
    app: null,
    config: {
      isNativeTag: Ei,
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
function Fc(e, t) {
  return function(o, s = null) {
    K(o) || (o = ke({}, o)), s != null && !se(s) && (s = null);
    const r = ha(), i = /* @__PURE__ */ new WeakSet(), a = [];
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
          const g = f._ceVNode || ye(o, s);
          return g.appContext = r, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(g, p, h), l = !0, f._container = p, p.__vue_app__ = f, Lo(g.component);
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
const Lc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${je(t)}Modifiers`] || e[`${Jt(t)}Modifiers`];
function Hc(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ce;
  let s = n;
  const r = t.startsWith("update:"), i = r && Lc(o, t.slice(7));
  i && (i.trim && (s = n.map((p) => ge(p) ? p.trim() : p)), i.number && (s = s.map(Ys)));
  let a, l = o[a = Uo(t)] || // also try camelCase event handler (#2249)
  o[a = Uo(je(t))];
  !l && r && (l = o[a = Uo(Jt(t))]), l && et(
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
function ga(e, t, n = !1) {
  const o = n ? Bc : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let i = {}, a = !1;
  if (!K(e)) {
    const l = (f) => {
      const p = ga(f, t, !0);
      p && (a = !0, ke(i, p));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !r && !a ? (se(e) && o.set(e, null), null) : (U(r) ? r.forEach((l) => i[l] = null) : ke(i, r), se(e) && o.set(e, i), i);
}
function Do(e, t) {
  return !e || !Ao(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ee(e, t[0].toLowerCase() + t.slice(1)) || ee(e, Jt(t)) || ee(e, t));
}
function zr(e) {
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
      P = at(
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
    Kt.length = 0, Ro(q, e, 1), P = ye(tt);
  }
  let B = P;
  if (D && w !== !1) {
    const q = Object.keys(D), { shapeFlag: te } = B;
    q.length && te & 7 && (r && q.some(Mo) && (D = Uc(
      D,
      r
    )), B = an(B, D, !1, !0));
  }
  if (n.dirs && (B = an(B, null, !1, !0), B.dirs = B.dirs ? B.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const q = jo(B.type) && aa(B) || B;
    _n(q, n.transition);
  }
  return P = B, go(E), P;
}
function xa(e, t = !0) {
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
    (!Mo(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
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
      return o ? Nr(o, i, f) : !!i;
    if (l & 8) {
      const p = t.dynamicProps;
      for (let d = 0; d < p.length; d++) {
        const h = p[d];
        if (ma(i, o, h) && !Do(f, h))
          return !0;
      }
    }
  } else
    return (s || a) && (!a || !a.$stable) ? !0 : o === i ? !1 : o ? i ? Nr(o, i, f) : !0 : !!i;
  return !1;
}
function Nr(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const r = o[s];
    if (!ee(e, r) || ma(t, e, r) && !Do(n, r))
      return !0;
  }
  return !1;
}
function ma(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && se(o) && se(s) ? !Io(o, s) : o !== s;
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
const ya = {}, ba = () => Object.create(ya), va = (e) => Object.getPrototypeOf(e) === ya;
function Kc(e, t, n, o = !1) {
  const s = {}, r = ba();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), wa(e, t, s, r);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ Zl(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
}
function Gc(e, t, n, o) {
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
        if (Do(e.emitsOptions, h))
          continue;
        const g = t[h];
        if (l)
          if (ee(r, h))
            g !== r[h] && (r[h] = g, f = !0);
          else {
            const m = je(h);
            s[m] = xs(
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
    wa(e, t, s, r) && (f = !0);
    let p;
    for (const d in a)
      (!t || // for camelCase
      !ee(t, d) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((p = Jt(d)) === d || !ee(t, p))) && (l ? n && // for camelCase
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
  f && _t(e.attrs, "set", "");
}
function wa(e, t, n, o) {
  const [s, r] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let l in t) {
      if (bn(l))
        continue;
      const f = t[l];
      let p;
      s && ee(s, p = je(l)) ? !r || !r.includes(p) ? n[p] = f : (a || (a = {}))[p] = f : Do(e.emitsOptions, l) || (!(l in o) || f !== o[l]) && (o[l] = f, i = !0);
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
          const p = Un(s);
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
    ] && (o === "" || o === Jt(n)) && (o = !0));
  }
  return o;
}
const Wc = /* @__PURE__ */ new WeakMap();
function _a(e, t, n = !1) {
  const o = n ? Wc : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const r = e.props, i = {}, a = [];
  let l = !1;
  if (!K(e)) {
    const p = (d) => {
      l = !0;
      const [h, g] = _a(d, t, !0);
      ke(i, h), g && a.push(...g);
    };
    !n && t.mixins.length && t.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  if (!r && !l)
    return se(e) && o.set(e, Vt), Vt;
  if (U(r))
    for (let p = 0; p < r.length; p++) {
      const d = je(r[p]);
      Ir(d) && (i[d] = ce);
    }
  else if (r)
    for (const p in r) {
      const d = je(p);
      if (Ir(d)) {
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
function Ir(e) {
  return e[0] !== "$" && !bn(e);
}
const nr = (e) => e === "_" || e === "_ctx" || e === "$stable", or = (e) => U(e) ? e.map(at) : [at(e)], Jc = (e, t, n) => {
  if (t._n)
    return t;
  const o = dc((...s) => or(t(...s)), n);
  return o._c = !1, o;
}, ka = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (nr(s)) continue;
    const r = e[s];
    if (K(r))
      t[s] = Jc(s, r, o);
    else if (r != null) {
      const i = or(r);
      t[s] = () => i;
    }
  }
}, $a = (e, t) => {
  const n = or(t);
  e.slots.default = () => n;
}, Sa = (e, t, n) => {
  for (const o in t)
    (n || !nr(o)) && (e[o] = t[o]);
}, Xc = (e, t, n) => {
  const o = e.slots = ba();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Sa(o, t, n), n && Ti(o, "_", s, !0)) : ka(t, o);
  } else t && $a(e, t);
}, Qc = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let r = !0, i = ce;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? r = !1 : Sa(s, t, n) : (r = !t.$stable, ka(t, s)), i = t;
  } else t && ($a(e, t), i = { default: 1 });
  if (r)
    for (const a in s)
      !nr(a) && i[a] == null && delete s[a];
}, Oe = sf;
function Zc(e) {
  return ef(e);
}
function ef(e, t) {
  const n = No();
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
    setScopeId: g = ft,
    insertStaticContent: m
  } = e, w = (u, x, v, C = null, _ = null, S = null, z = void 0, T = null, M = !!x.dynamicChildren) => {
    if (u === x)
      return;
    u && !hn(u, x) && (C = W(u), De(u, _, S, !0), u = null), x.patchFlag === -2 && (M = !1, x.dynamicChildren = null), x.dynamicChildren && u && u.dynamicChildren && u.dynamicChildren.hasOnce && (x.dynamicChildren === Vt && (x.dynamicChildren = []), x.dynamicChildren.hasOnce = !0);
    const { type: k, ref: F, shapeFlag: I } = x;
    switch (k) {
      case Fo:
        E(u, x, v, C);
        break;
      case tt:
        P(u, x, v, C);
        break;
      case Cn:
        u == null && D(x, v, C, z);
        break;
      case V:
        xe(
          u,
          x,
          v,
          C,
          _,
          S,
          z,
          T,
          M
        );
        break;
      default:
        I & 1 ? te(
          u,
          x,
          v,
          C,
          _,
          S,
          z,
          T,
          M
        ) : I & 6 ? Pt(
          u,
          x,
          v,
          C,
          _,
          S,
          z,
          T,
          M
        ) : (I & 64 || I & 128) && k.process(
          u,
          x,
          v,
          C,
          _,
          S,
          z,
          T,
          M,
          We
        );
    }
    F != null && _ ? kn(F, u && u.ref, S, x || u, !x) : F == null && u && u.ref != null && kn(u.ref, null, S, u, !0);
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
  }, te = (u, x, v, C, _, S, z, T, M) => {
    if (x.type === "svg" ? z = "svg" : x.type === "math" && (z = "mathml"), u == null)
      H(
        x,
        v,
        C,
        _,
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
          x,
          _,
          S,
          z,
          T,
          M
        );
      } finally {
        k && k._endPatch();
      }
    }
  }, H = (u, x, v, C, _, S, z, T) => {
    let M, k;
    const { props: F, shapeFlag: I, transition: L, dirs: Y } = u;
    if (M = u.el = i(
      u.type,
      S,
      F && F.is,
      F
    ), I & 8 ? p(M, u.children) : I & 16 && ne(
      u.children,
      M,
      null,
      C,
      _,
      Qo(u, S),
      z,
      T
    ), Y && Dt(u, null, C, "created"), X(M, u, u.scopeId, z, C), F) {
      for (const ae in F)
        ae !== "value" && !bn(ae) && r(M, ae, null, F[ae], S, C);
      "value" in F && r(M, "value", null, F.value, S), (k = F.onVnodeBeforeMount) && st(k, C, u);
    }
    Y && Dt(u, null, C, "beforeMount");
    const Z = tf(_, L);
    Z ? L.beforeEnter(M) : L && !L.persisted && (M[of] = !0), o(M, x, v), ((k = F && F.onVnodeMounted) || Z || Y) && Oe(() => {
      try {
        k && st(k, C, u), Z && L.enter(M), Y && Dt(u, null, C, "mounted");
      } finally {
      }
    }, _);
  }, X = (u, x, v, C, _) => {
    if (v && g(u, v), C)
      for (let S = 0; S < C.length; S++)
        g(u, C[S]);
    if (_) {
      let S = _.subTree;
      if (x === S || Aa(S.type) && (S.ssContent === x || S.ssFallback === x)) {
        const z = _.vnode;
        X(
          u,
          z,
          z.scopeId,
          z.slotScopeIds,
          _.parent
        );
      }
    }
  }, ne = (u, x, v, C, _, S, z, T, M = 0) => {
    for (let k = M; k < u.length; k++) {
      const F = u[k] = T ? lt(u[k]) : at(u[k]);
      w(
        null,
        F,
        x,
        v,
        C,
        _,
        S,
        z,
        T
      );
    }
  }, me = (u, x, v, C, _, S, z) => {
    const T = x.el = u.el;
    let { patchFlag: M, dynamicChildren: k, dirs: F } = x;
    M |= u.patchFlag & 16;
    const I = u.props || ce, L = x.props || ce;
    let Y;
    if (v && Ft(v, !1), (Y = L.onVnodeBeforeUpdate) && st(Y, v, x, u), F && Dt(x, u, v, "beforeUpdate"), v && Ft(v, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    k && (!u.dynamicChildren || u.dynamicChildren.length !== k.length) && (M = 0, z = !1, k = null), (I.innerHTML && L.innerHTML == null || I.textContent && L.textContent == null) && p(T, ""), k ? de(
      u.dynamicChildren,
      k,
      T,
      v,
      C,
      Qo(x, _),
      S
    ) : z || re(
      u,
      x,
      T,
      null,
      v,
      C,
      Qo(x, _),
      S,
      !1
    ), M > 0) {
      if (M & 16)
        G(T, I, L, v, _);
      else if (M & 2 && I.class !== L.class && r(T, "class", null, L.class, _), M & 4 && r(T, "style", I.style, L.style, _), M & 8) {
        const Z = x.dynamicProps;
        for (let ae = 0; ae < Z.length; ae++) {
          const ie = Z[ae], be = I[ie], Se = L[ie];
          (Se !== be || ie === "value") && r(T, ie, be, Se, _, v);
        }
      }
      M & 1 && u.children !== x.children && p(T, x.children);
    } else !z && k == null && G(T, I, L, v, _);
    ((Y = L.onVnodeUpdated) || F) && Oe(() => {
      Y && st(Y, v, x, u), F && Dt(x, u, v, "updated");
    }, C);
  }, de = (u, x, v, C, _, S, z) => {
    for (let T = 0; T < x.length; T++) {
      const M = u[T], k = x[T], F = M.el || En(M), I = (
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
        I,
        null,
        C,
        _,
        S,
        z,
        !0
      );
    }
  }, G = (u, x, v, C, _) => {
    if (x !== v) {
      if (x !== ce)
        for (const S in x)
          !bn(S) && !(S in v) && r(
            u,
            S,
            x[S],
            null,
            _,
            C
          );
      for (const S in v) {
        if (bn(S)) continue;
        const z = v[S], T = x[S];
        z !== T && S !== "value" && r(u, S, T, z, _, C);
      }
      "value" in v && r(u, "value", x.value, v.value, _);
    }
  }, xe = (u, x, v, C, _, S, z, T, M) => {
    const k = x.el = u ? u.el : a(""), F = x.anchor = u ? u.anchor : a("");
    let { patchFlag: I, dynamicChildren: L, slotScopeIds: Y } = x;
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
      z,
      T,
      M
    )) : I > 0 && I & 64 && L && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    u.dynamicChildren && u.dynamicChildren.length === L.length ? (de(
      u.dynamicChildren,
      L,
      v,
      _,
      S,
      z,
      T
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (x.key != null || _ && x === _.subTree) && Ea(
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
      z,
      T,
      M
    );
  }, Pt = (u, x, v, C, _, S, z, T, M) => {
    x.slotScopeIds = T, u == null ? x.shapeFlag & 512 ? _.ctx.activate(
      x,
      v,
      C,
      z,
      M
    ) : dn(
      x,
      v,
      C,
      _,
      S,
      z,
      M
    ) : qn(u, x, M);
  }, dn = (u, x, v, C, _, S, z) => {
    const T = u.component = pf(
      u,
      C,
      _
    );
    if (tr(u) && (T.ctx.renderer = We), uf(T, !1, z), T.asyncDep) {
      if (_ && _.registerDep(
        T,
        $e,
        z,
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
        z
      );
  }, qn = (u, x, v) => {
    const C = x.component = u.component;
    if (qc(u, x, v))
      if (C.asyncDep && !C.asyncResolved) {
        x.el = u.el, x.placeholder = u.placeholder, fe(C, x, v);
        return;
      } else
        C.next = x, C.update();
    else
      x.el = u.el, x.placeholder = u.placeholder, C.vnode = x;
  }, $e = (u, x, v, C, _, S, z) => {
    const T = () => {
      if (u.isMounted) {
        let { next: I, bu: L, u: Y, parent: Z, vnode: ae } = u;
        {
          const nt = Ca(u);
          if (nt) {
            I && (I.el = ae.el, fe(u, I, z)), nt.asyncDep.then(() => {
              const yt = () => {
                u.job.flags & 8 || (_ && _.pendingBranch ? Oe(yt, _) : k());
              };
              yt.flags = 48, Oe(yt, _);
            });
            return;
          }
        }
        let ie = I, be;
        Ft(u, !1), I ? (I.el = ae.el, fe(u, I, z)) : I = ae, L && no(L), (be = I.props && I.props.onVnodeBeforeUpdate) && st(be, Z, I, ae), Ft(u, !0);
        const Se = zr(u), Je = u.subTree;
        u.subTree = Se, w(
          Je,
          Se,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          d(
            Je.el || En(Je)
          ),
          // anchor may have changed if it's in a fragment
          W(Je),
          u,
          _,
          S
        ), I.el = Se.el, ie === null && Yc(u, Se.el), Y && Oe(Y, _), (be = I.props && I.props.onVnodeUpdated) && Oe(
          () => st(be, Z, I, ae),
          _
        );
      } else {
        let I;
        const { el: L, props: Y } = x, { bm: Z, m: ae, parent: ie, root: be, type: Se } = u, Je = $n(x);
        Ft(u, !1), Z && no(Z), !Je && (I = Y && Y.onVnodeBeforeMount) && st(I, ie, x), Ft(u, !0);
        {
          be.ce && be.ce._hasShadowRoot() && be.ce._injectChildStyle(
            Se,
            u.parent ? u.parent.type : void 0
          );
          const nt = u.subTree = zr(u);
          w(
            null,
            nt,
            v,
            C,
            u,
            _,
            S
          ), x.el = nt.el;
        }
        if (ae && Oe(ae, _), !Je && (I = Y && Y.onVnodeMounted)) {
          const nt = x;
          Oe(
            () => st(I, ie, nt),
            _
          );
        }
        (x.shapeFlag & 256 || ie && $n(ie.vnode) && ie.vnode.shapeFlag & 256) && u.a && Oe(u.a, _), u.isMounted = !0, x = v = C = null;
      }
    };
    u.scope.on();
    const M = u.effect = new ji(T);
    u.scope.off();
    const k = u.update = M.run.bind(M), F = u.job = M.runIfDirty.bind(M);
    F.i = u, F.id = u.uid, M.scheduler = () => er(F), Ft(u, !0), k();
  }, fe = (u, x, v) => {
    x.component = u;
    const C = u.vnode.props;
    u.vnode = x, u.next = null, Gc(u, x.props, C, v), Qc(u, x.children, v), ht(), ea(u), gt();
  }, re = (u, x, v, C, _, S, z, T, M = !1) => {
    const k = u && u.children, F = u ? u.shapeFlag : 0, I = x.children, { patchFlag: L, shapeFlag: Y } = x;
    if (L > 0) {
      if (L & 128) {
        mt(
          k,
          I,
          v,
          C,
          _,
          S,
          z,
          T,
          M
        );
        return;
      } else if (L & 256) {
        xt(
          k,
          I,
          v,
          C,
          _,
          S,
          z,
          T,
          M
        );
        return;
      }
    }
    Y & 8 ? (F & 16 && N(k, _, S), I !== k && p(v, I)) : F & 16 ? Y & 16 ? mt(
      k,
      I,
      v,
      C,
      _,
      S,
      z,
      T,
      M
    ) : N(k, _, S, !0) : (F & 8 && p(v, ""), Y & 16 && ne(
      I,
      v,
      C,
      _,
      S,
      z,
      T,
      M
    ));
  }, xt = (u, x, v, C, _, S, z, T, M) => {
    u = u || Vt, x = x || Vt;
    const k = u.length, F = x.length, I = Math.min(k, F);
    let L;
    for (L = 0; L < I; L++) {
      const Y = x[L] = M ? lt(x[L]) : at(x[L]);
      w(
        u[L],
        Y,
        v,
        null,
        _,
        S,
        z,
        T,
        M
      );
    }
    k > F ? N(
      u,
      _,
      S,
      !0,
      !1,
      I
    ) : ne(
      x,
      v,
      C,
      _,
      S,
      z,
      T,
      M,
      I
    );
  }, mt = (u, x, v, C, _, S, z, T, M) => {
    let k = 0;
    const F = x.length;
    let I = u.length - 1, L = F - 1;
    for (; k <= I && k <= L; ) {
      const Y = u[k], Z = x[k] = M ? lt(x[k]) : at(x[k]);
      if (hn(Y, Z))
        w(
          Y,
          Z,
          v,
          null,
          _,
          S,
          z,
          T,
          M
        );
      else
        break;
      k++;
    }
    for (; k <= I && k <= L; ) {
      const Y = u[I], Z = x[L] = M ? lt(x[L]) : at(x[L]);
      if (hn(Y, Z))
        w(
          Y,
          Z,
          v,
          null,
          _,
          S,
          z,
          T,
          M
        );
      else
        break;
      I--, L--;
    }
    if (k > I) {
      if (k <= L) {
        const Y = L + 1, Z = Y < F ? x[Y].el : C;
        for (; k <= L; )
          w(
            null,
            x[k] = M ? lt(x[k]) : at(x[k]),
            v,
            Z,
            _,
            S,
            z,
            T,
            M
          ), k++;
      }
    } else if (k > L)
      for (; k <= I; )
        De(u[k], _, S, !0), k++;
    else {
      const Y = k, Z = k, ae = /* @__PURE__ */ new Map();
      for (k = Z; k <= L; k++) {
        const Fe = x[k] = M ? lt(x[k]) : at(x[k]);
        Fe.key != null && ae.set(Fe.key, k);
      }
      let ie, be = 0;
      const Se = L - Z + 1;
      let Je = !1, nt = 0;
      const yt = new Array(Se);
      for (k = 0; k < Se; k++) yt[k] = 0;
      for (k = Y; k <= I; k++) {
        const Fe = u[k];
        if (be >= Se) {
          De(Fe, _, S, !0);
          continue;
        }
        let ot;
        if (Fe.key != null)
          ot = ae.get(Fe.key);
        else
          for (ie = Z; ie <= L; ie++)
            if (yt[ie - Z] === 0 && hn(Fe, x[ie])) {
              ot = ie;
              break;
            }
        ot === void 0 ? De(Fe, _, S, !0) : (yt[ot - Z] = k + 1, ot >= nt ? nt = ot : Je = !0, w(
          Fe,
          x[ot],
          v,
          null,
          _,
          S,
          z,
          T,
          M
        ), be++);
      }
      const ur = Je ? nf(yt) : Vt;
      for (ie = ur.length - 1, k = Se - 1; k >= 0; k--) {
        const Fe = Z + k, ot = x[Fe], hr = x[Fe + 1], gr = Fe + 1 < F ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          hr.el || En(hr)
        ) : C;
        yt[k] === 0 ? w(
          null,
          ot,
          v,
          gr,
          _,
          S,
          z,
          T,
          M
        ) : Je && (ie < 0 || k !== ur[ie] ? Ye(ot, v, gr, 2) : ie--);
      }
    }
  }, Ye = (u, x, v, C, _ = null) => {
    const { el: S, type: z, transition: T, children: M, shapeFlag: k } = u;
    if (k & 6) {
      Ye(u.component.subTree, x, v, C);
      return;
    }
    if (k & 128) {
      u.suspense.move(x, v, C);
      return;
    }
    if (k & 64) {
      z.move(u, x, v, We);
      return;
    }
    if (z === V) {
      o(S, x, v);
      for (let I = 0; I < M.length; I++)
        Ye(M[I], x, v, C);
      o(u.anchor, x, v);
      return;
    }
    if (z === Cn) {
      B(u, x, v);
      return;
    }
    if (C !== 2 && k & 1 && T)
      if (C === 0)
        T.persisted && !S[Jo] ? o(S, x, v) : (T.beforeEnter(S), o(S, x, v), Oe(() => T.enter(S), _));
      else {
        const { leave: I, delayLeave: L, afterLeave: Y } = T, Z = () => {
          u.ctx.isUnmounted ? s(S) : o(S, x, v);
        }, ae = () => {
          const ie = S._isLeaving || !!S[Jo];
          S._isLeaving && S[Jo](
            !0
            /* cancelled */
          ), T.persisted && !ie ? Z() : I(S, () => {
            Z(), Y && Y();
          });
        };
        L ? L(S, Z, ae) : ae();
      }
    else
      o(S, x, v);
  }, De = (u, x, v, C = !1, _ = !1) => {
    const {
      type: S,
      props: z,
      ref: T,
      children: M,
      dynamicChildren: k,
      shapeFlag: F,
      patchFlag: I,
      dirs: L,
      cacheIndex: Y,
      memo: Z
    } = u;
    if ((I === -2 || k && k.hasOnce) && (_ = !1), T != null && (ht(), kn(T, null, v, u, !0), gt()), Y != null && (!u.ctx || u.ctx === x) && (x.renderCache[Y] = void 0), F & 256 && x.ctx.deactivate(u))
      return;
    const ae = F & 1 && L, ie = !$n(u);
    let be;
    if (ie && (be = z && z.onVnodeBeforeUnmount) && st(be, x, u), F & 6)
      O(u.component, v, C);
    else {
      if (F & 128) {
        u.suspense.unmount(v, C);
        return;
      }
      ae && Dt(u, null, x, "beforeUnmount"), F & 64 ? u.type.remove(
        u,
        x,
        v,
        We,
        C
      ) : k && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !k.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (S !== V || I > 0 && I & 64) ? N(
        k,
        x,
        v,
        !1,
        !0
      ) : (S === V && I & 384 || !_ && F & 16) && N(M, x, v), C && Yn(u);
    }
    const Se = Z != null && Y == null;
    (ie && (be = z && z.onVnodeUnmounted) || ae || Se) && Oe(() => {
      be && st(be, x, u), ae && Dt(u, null, x, "unmounted"), Se && (u.el = null);
    }, v);
  }, Yn = (u) => {
    const { type: x, el: v, anchor: C, transition: _ } = u, S = x === V;
    if (S && !_) {
      R(v, C);
      return;
    }
    if (x === Cn) {
      q(u), _ && !_.persisted && _.afterLeave && _.afterLeave();
      return;
    }
    const z = S ? ds(u) : u, T = () => {
      S ? d(v) && R(v, C) : s(v), _ && !_.persisted && _.afterLeave && _.afterLeave();
    };
    if (z && z.shapeFlag & 1 && _ && !_.persisted) {
      const { leave: M, delayLeave: k } = _, F = z.el, I = () => M(F, T);
      k ? k(F, T, I) : I();
    } else
      T();
  }, R = (u, x) => {
    let v;
    for (; u !== x; )
      v = h(u), s(u), u = v;
    s(x);
  }, O = (u, x, v) => {
    const { bum: C, scope: _, job: S, subTree: z, um: T, m: M, a: k } = u;
    Or(M), Or(k), C && no(C), _.stop(), S ? (S.flags |= 8, De(z, u, x, v)) : z && (z.transition = u.vnode.transition, De(z, u, x, v)), T && Oe(T, x);
    const F = () => {
      u.isUnmounted = !0;
    };
    F.flags = 16, Oe(F, x);
  }, N = (u, x, v, C = !1, _ = !1, S = 0) => {
    for (let z = S; z < u.length; z++)
      De(u[z], x, v, C, _);
  }, W = (u) => {
    if (u.shapeFlag & 6)
      return W(u.component.subTree);
    if (u.shapeFlag & 128)
      return u.suspense.next();
    const x = h(u.anchor || u.el), v = x && x[mc];
    return v ? h(v) : x;
  }, Ne = (u, x, v) => {
    const C = u && x._vnode ? void 0 : u && u.component ? u.component.uid : ff();
    pc(() => {
      u == null ? x._vnode && De(x._vnode, null, null, !0) : w(
        x._vnode || null,
        u,
        x,
        null,
        null,
        null,
        v
      ), x._vnode = u;
    }, C);
  }, We = {
    p: w,
    um: De,
    m: Ye,
    r: Yn,
    mt: dn,
    mc: ne,
    pc: re,
    pbc: de,
    n: W,
    o: e
  };
  return {
    render: Ne,
    hydrate: void 0,
    createApp: Fc(Ne)
  };
}
function Qo({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Ft({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function tf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Ea(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (U(o) && U(s))
    for (let r = 0; r < o.length; r++) {
      const i = o[r];
      let a = s[r];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[r] = lt(s[r]), a.el = i.el), !n && a.patchFlag !== -2 && Ea(i, a)), a.type === Fo && (a.patchFlag === -1 && (a = s[r] = lt(a)), a.el = i.el), a.type === Cn && (a = s[r] = lt(a), a.el = i.el, a.anchor = i.anchor), a.type === tt && !a.el && (a.el = i.el);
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
function Ca(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Ca(t);
}
function Or(e) {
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
const V = /* @__PURE__ */ Symbol.for("v-fgt"), Fo = /* @__PURE__ */ Symbol.for("v-txt"), tt = /* @__PURE__ */ Symbol.for("v-cmt"), Cn = /* @__PURE__ */ Symbol.for("v-stc"), Kt = [];
let Be = null;
function y(e = !1) {
  Kt.push(Be = e ? null : []);
}
function Ma() {
  Kt.pop(), Be = Kt[Kt.length - 1] || null;
}
let Rn = 1;
function yo(e, t = !1) {
  Rn += e, e < 0 && Be && t && (Be.hasOnce = !0);
}
function Ta(e) {
  return e.dynamicChildren = Rn > 0 ? Be || Vt : null, Ma(), Rn > 0 && Be && Be.push(e), e;
}
function b(e, t, n, o, s, r) {
  return Ta(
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
  return Ta(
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
const za = ({ key: e }) => e ?? null, so = ({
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
    key: t && za(t),
    ref: t && so(t),
    scopeId: oa,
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
  return a ? (bo(l, n), r & 128 && e.normalize(l)) : n && (l.shapeFlag |= ge(n) ? 8 : 16), Rn > 0 && // avoid a block node from tracking itself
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
  if ((!e || e === pa) && (e = tt), jn(e)) {
    const a = an(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && bo(a, n), Rn > 0 && !r && Be) {
      const l = a.shapeFlag & 6 ? Be.indexOf(e) : -1;
      l > -1 ? Be[l] = a : Be.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (yf(e) && (e = e.__vccOpts), t) {
    t = af(t);
    let { class: a, style: l } = t;
    a && !ge(a) && (t.class = _e(a)), se(l) && (/* @__PURE__ */ Zs(l) && !U(l) && (l = ke({}, l)), t.style = ze(l));
  }
  const i = ge(e) ? 1 : Aa(e) ? 128 : jo(e) ? 64 : se(e) ? 4 : K(e) ? 2 : 0;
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
  return e ? /* @__PURE__ */ Zs(e) ? ke({}, e) : va(e) ? ke({}, e[Ra] || e) : e : null;
}
function an(e, t, n = !1, o = !1) {
  const { props: s, ref: r, patchFlag: i, children: a, transition: l } = e, f = t ? lf(s || {}, t) : s, p = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && za(f),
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
  return l && o && _n(
    p,
    l.clone(p)
  ), p;
}
function zt(e = " ", t = 0) {
  return ye(Fo, null, e, t);
}
function Pe(e, t) {
  const n = ye(Cn, null, e);
  return n.staticCount = t, n;
}
function J(e = "", t = !1) {
  return t ? (y(), Ot(tt, null, e)) : ye(tt, null, e);
}
function at(e) {
  return e == null || typeof e == "boolean" ? ye(tt) : U(e) ? ye(
    V,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : jn(e) ? lt(e) : ye(Fo, null, String(e));
}
function lt(e) {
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
      !s && !va(t) ? t._ctx = He : s === 3 && He && (He.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (K(t)) {
    if (o & 65) {
      bo(e, { default: t });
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
        t.class !== o.class && (t.class = _e([t.class, o.class]));
      else if (s === "style")
        t.style = ze([t.style, o.style]);
      else if (Ao(s)) {
        const r = t[s], i = o[s];
        i && r !== i && !(U(r) && r.includes(i)) ? t[s] = r ? [].concat(r, i) : i : i == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Mo(s) && (t[s] = i);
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
const cf = /* @__PURE__ */ ha();
let Na = 0;
function ff() {
  return Na;
}
function pf(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || cf, r = {
    uid: Na++,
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
    scope: new Oi(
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
    propsOptions: _a(o, s),
    emitsOptions: ga(o, s),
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
let vo, Pn;
{
  const e = No(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (r) => {
      s.length > 1 ? s.forEach((i) => i(r)) : s[0](r);
    };
  };
  vo = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Te = n
  ), Pn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Dn = n
  );
}
const Un = (e) => {
  const t = Te;
  return vo(e), e.scope.on(), () => {
    e.scope.off(), vo(t);
  };
}, Rr = () => {
  Te && Te.scope.off(), vo(null);
};
function Ia(e) {
  return e.vnode.shapeFlag & 4;
}
let Dn = !1;
function uf(e, t = !1, n = !1) {
  t && Pn(t);
  const { props: o, children: s } = e.vnode, r = Ia(e);
  Kc(e, o, r, t), Xc(e, s, n || t);
  const i = r ? hf(e, t) : void 0;
  return t && Pn(!1), i;
}
function hf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Nc);
  const { setup: o } = n;
  if (o) {
    ht();
    const s = e.setupContext = o.length > 1 ? xf(e) : null, r = Un(e), i = Bn(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = Ci(i);
    if (gt(), r(), (a || e.sp) && !$n(e) && la(e), a) {
      if (i.then(Rr, Rr), t)
        return i.then((l) => {
          Pn(!0);
          try {
            jr(e, l, t);
          } finally {
            Pn(!1);
          }
        }).catch((l) => {
          Ro(l, e, 0, void 0, !0), e.ssrRender = (f, p) => p("<!---->");
        });
      e.asyncDep = i;
    } else
      jr(e, i);
  } else
    Oa(e);
}
function jr(e, t, n) {
  K(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : se(t) && (e.setupState = Xi(t)), Oa(e);
}
function Oa(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || ft);
  {
    const s = Un(e);
    ht();
    try {
      Ic(e);
    } finally {
      gt(), s();
    }
  }
}
const Ra = /* @__PURE__ */ Symbol(), gf = {
  get(e, t) {
    return Ce(e, "get", ""), t === Ra ? e : e[t];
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
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(Xi(ec(e.exposed)), {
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
    yo(-1);
    const o = arguments.length;
    return o === 2 ? se(t) && !U(t) ? jn(t) ? ye(e, null, [t]) : ye(e, t) : ye(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && jn(n) && (n = [n]), ye(e, t, n));
  } finally {
    yo(1);
  }
}
const vf = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let ms;
const Pr = typeof window < "u" && window.trustedTypes;
if (Pr)
  try {
    ms = /* @__PURE__ */ Pr.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const ja = ms ? (e) => ms.createHTML(e) : (e) => e, wf = "http://www.w3.org/2000/svg", _f = "http://www.w3.org/1998/Math/MathML", vt = typeof document < "u" ? document : null, Dr = vt && /* @__PURE__ */ vt.createElement("template"), kf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? vt.createElementNS(wf, e) : t === "mathml" ? vt.createElementNS(_f, e) : n ? vt.createElement(e, { is: n }) : vt.createElement(e);
    return e === "select" && o && o.multiple != null && s.setAttribute("multiple", o.multiple), s;
  },
  createText: (e) => vt.createTextNode(e),
  createComment: (e) => vt.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => vt.querySelector(e),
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
      Dr.innerHTML = ja(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Dr.content;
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
const wo = /* @__PURE__ */ Symbol("_vod"), Pa = /* @__PURE__ */ Symbol("_vsh"), Ef = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[wo] = Cf(e, n);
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
  e.style.display = t ? e[wo] : "none", e[Pa] = !t;
}
let Jn;
function Cf(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (Da(Jn || (Jn = document.createElement("div")), null, o), n = Jn.style.display, Jn.style.cssText = ""), n === "none" ? "" : n;
}
const Af = /* @__PURE__ */ Symbol(""), Mf = /(?:^|;)\s*display\s*:/;
function Da(e, t, n) {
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
      const i = o[Af];
      i && (n += ";" + i), o.cssText = n, r = Mf.test(n);
    }
  } else t && e.removeAttribute("style");
  wo in e && ((!s || t !== n) && (e[wo] = r ? o.display : ""), e[Pa] && (o.display = "none"));
}
const Xn = /\s*!important$/;
function yn(e, t, n) {
  if (U(n))
    n.forEach((o) => yn(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    Xn.test(n) ? e.setProperty(t, n.replace(Xn, ""), "important") : e.setProperty(t, n);
  else {
    const o = Tf(e, t);
    Xn.test(n) ? e.setProperty(
      Jt(o),
      n.replace(Xn, ""),
      "important"
    ) : e[o] = n;
  }
}
const Fr = ["Webkit", "Moz", "ms"], Zo = {};
function Tf(e, t) {
  const n = Zo[t];
  if (n)
    return n;
  let o = je(t);
  if (o !== "filter" && o in e)
    return Zo[t] = o;
  o = zo(o);
  for (let s = 0; s < Fr.length; s++) {
    const r = Fr[s] + o;
    if (r in e)
      return Zo[t] = r;
  }
  return t;
}
function zf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ge(o) && n === o;
}
const Lr = "http://www.w3.org/1999/xlink";
function Hr(e, t, n, o, s, r = Nl(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Lr, t.slice(6, t.length)) : e.setAttributeNS(Lr, t, n) : n == null || r && !zi(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : ut(n) ? String(n) : n
  );
}
function Br(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? ja(n) : n);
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
    a === "boolean" ? n = zi(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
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
function Nf(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const Vr = /* @__PURE__ */ Symbol("_vei");
function If(e, t, n, o, s = null) {
  const r = e[Vr] || (e[Vr] = {}), i = r[t];
  if (o && i)
    i.value = o;
  else {
    const [a, l] = jf(t);
    if (o) {
      const f = r[t] = Ff(
        o,
        s
      );
      tn(e, a, f, l);
    } else i && (Nf(e, a, i, l), r[t] = void 0);
  }
}
const Of = /(Once|Passive|Capture)$/, Rf = /^on:?(?:Once|Passive|Capture)$/;
function jf(e) {
  let t, n;
  for (; (n = e.match(Of)) && !Rf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : Jt(e.slice(2)), t];
}
let es = 0;
const Pf = /* @__PURE__ */ Promise.resolve(), Df = () => es || (Pf.then(() => es = 0), es = Date.now());
function Ff(e, t) {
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
const Ur = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Lf = (e, t, n, o, s, r) => {
  const i = s === "svg";
  t === "class" ? Sf(e, o, i) : t === "style" ? Da(e, n, o) : Ao(t) ? Mo(t) || If(e, t, n, o, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Hf(e, t, o, i)) ? (Br(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Hr(e, t, o, i, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (Bf(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ge(o))) ? Br(e, je(t), o, r, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), Hr(e, t, o, i));
};
function Hf(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Ur(t) && K(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return Ur(t) && ge(n) ? !1 : t in e;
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
const qr = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return U(t) ? (n) => no(t, n) : t;
};
function Vf(e) {
  e.target.composing = !0;
}
function Yr(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Qn = /* @__PURE__ */ Symbol("_assign"), Zn = /* @__PURE__ */ Symbol("_initialValue");
function ts(e, t, n) {
  return t && (e = e.trim()), n && (e = Ys(e)), e;
}
const Uf = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[Zn] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[Zn] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Qn] = qr(s);
    const r = o || s.props && s.props.type === "number";
    tn(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Qn](ts(e.value, n, r));
    }), (n || r) && tn(e, "change", () => {
      e.value = ts(e.value, n, r);
    }), t || (tn(e, "compositionstart", Vf), tn(e, "compositionend", Yr), tn(e, "change", Yr));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", r = e[Zn];
    delete e[Zn], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[Qn](ts(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: r } }, i) {
    if (e[Qn] = qr(i), e.composing) return;
    const a = (r || e.type === "number") && !/^0\d/.test(e.value) ? Ys(e.value) : e.value, l = t ?? "";
    if (a === l)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === l) || (e.value = l);
  }
}, qf = /* @__PURE__ */ ke({ patchProp: Lf }, kf);
let Kr;
function Yf() {
  return Kr || (Kr = Zc(qf));
}
const Kf = ((...e) => {
  const t = Yf().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = Wf(o);
    if (!s) return;
    const r = t._component;
    !K(r) && !r.render && !r.template && (r.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, Gf(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function Gf(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function Wf(e) {
  return ge(e) ? document.querySelector(e) : e;
}
const Jf = {
  CHAT_CHANGED: "chat_id_changed",
  CHARACTER_EDITED: "character_edited",
  CHARACTER_DELETED: "characterDeleted",
  CHARACTER_RENAMED: "character_renamed"
};
class Ge extends Error {
  constructor(t, n) {
    super(t, n), this.name = "TavernAdapterError";
  }
}
function Fa() {
  return globalThis.SillyTavern;
}
function Xf(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function sr() {
  var e;
  try {
    return typeof ((e = Fa()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function jt() {
  const e = Fa();
  if (!e || typeof e.getContext != "function")
    throw new Ge(
      "无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。"
    );
  let t;
  try {
    t = e.getContext();
  } catch (n) {
    throw new Ge("无法连接酒馆：调用 SillyTavern.getContext() 失败。", {
      cause: n
    });
  }
  if (!t || typeof t != "object")
    throw new Ge("无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。");
  return t;
}
function Fn() {
  let e;
  try {
    e = jt();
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
    e = jt().eventTypes;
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
    e = jt().eventSource;
  } catch {
    e = void 0;
  }
  if (e && typeof e.on == "function")
    return e;
  const t = globalThis.eventSource;
  if (t && typeof t.on == "function")
    return t;
  throw new Ge("无法订阅酒馆事件：eventSource 不可用。");
}
function ep(e) {
  const t = Qf();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function Gt(e, t) {
  if (typeof t != "function")
    throw new Ge("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new Ge("订阅酒馆事件失败：事件名不能为空。");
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
    const o = jt();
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
    throw new Ge("保存角色卡失败：当前角色不存在或尚未加载。");
  const n = e.avatar;
  if (typeof n != "string" || n.trim() === "")
    throw new Ge(
      "保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。"
    );
  const o = globalThis.fetch;
  if (typeof o != "function")
    throw new Ge("保存角色卡失败：当前环境不支持 fetch。");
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
    throw new Ge("保存角色卡失败：小手机状态无法序列化为 JSON。", {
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
    throw new Ge(
      `保存角色卡失败：无法连接酒馆服务器（${Xf(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const f = i && typeof i.status == "number" ? i.status : 0, p = i && typeof i.statusText == "string" ? i.statusText : "", d = await op(i), h = f ? `HTTP ${f}${p ? ` ${p}` : ""}` : "未知状态";
    throw new Ge(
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
function rr(e) {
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
function Ha(e) {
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
function Ba(e) {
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
function Va(e) {
  if (!ue(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!ue(t) || !ue(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!ue(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !ue(n.map) || !ue(e.modules)) return !1;
  const o = e.settings;
  return !(!ue(o) || !ue(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function lp(e) {
  const t = Ha(e);
  return {
    id: rr(t.id) ?? "user",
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
      id: rr(n.id) ?? `legacy-contact-${o + 1}`,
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
function Gr(e) {
  const t = fn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function fp(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = t.length;
    t.push({
      id: rr(n.id) ?? `legacy-group-${o + 1}`,
      name: le(n.name),
      avatar: le(n.avatar),
      mainMembers: Gr(n.mainMembers),
      otherMembers: Gr(n.otherMembers),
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
function _o(e) {
  const t = [];
  for (const n of pn(e)) {
    if (!ue(n)) continue;
    const o = le(n.name), s = le(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function up(e) {
  const t = _o(e[Nt.stickers]), n = _o(e[Nt.stickerLibrary]), o = [], s = /* @__PURE__ */ new Set();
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
  const n = Ba(e), o = Ha(n[Nt.phoneData]);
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
  const t = Ba(e), n = fn(t[Nt.phoneData]);
  return ue(n) && Object.keys(n).length > 0 ? !0 : _o(t[Nt.stickers]).length > 0 || _o(t[Nt.stickerLibrary]).length > 0;
}
function vs(e) {
  const t = ap(e);
  if (t != null) {
    if (!Va(t))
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
  if (!Va(t))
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
        Gt(i, () => {
          let a = null;
          try {
            a = Fn();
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
      i = Fn();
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
const $ = /* @__PURE__ */ Hn({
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
let At = null, kt = null, ns = !1;
function ko(e) {
  return e instanceof Error ? e.message : String(e);
}
async function Ua() {
  if (!($.initialized || ns)) {
    ns = !0;
    try {
      if (!sr()) {
        $.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = Fn();
      if ($.character = e, !e) {
        $.error = "当前没有选中角色卡，请先进到一张角色卡。", $.ready = !0, $.initialized = !0;
        return;
      }
      const t = vs(e);
      $.state = t.state, $.savedAt = t.state.updatedAt || null, $.error = null, $.ready = !0, $.initialized = !0, t.isNew && await Ho(), At == null || At(), At = bp((n) => {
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
              $.error = ko(s);
            }
          return;
        }
        qa(n);
      });
    } catch (e) {
      $.error = ko(e), $.ready = !0, $.initialized = !0;
    } finally {
      ns = !1;
    }
  }
}
async function qa(e = Fn()) {
  try {
    if (kt && (clearTimeout(kt), kt = null), $.character = e, $.error = null, $.activeModule = null, $.activeConversation = null, !e) {
      $.state = null, $.error = "当前没有选中角色卡。";
      return;
    }
    const t = vs(e);
    $.state = t.state, $.savedAt = t.state.updatedAt || null, $.saveError = null, t.isNew && await Ho();
  } catch (t) {
    $.state = null, $.error = ko(t);
  }
}
function Ln(e = 350) {
  kt && clearTimeout(kt), kt = setTimeout(() => {
    kt = null, Ho();
  }, e);
}
async function Ho() {
  const e = $.character, t = $.state;
  if (!e || !t) return !1;
  $.saving = !0;
  try {
    return await yp(/* @__PURE__ */ Q(e), /* @__PURE__ */ Q(t)), $.savedAt = t.updatedAt, $.saveError = null, !0;
  } catch (n) {
    return $.saveError = ko(n), !1;
  } finally {
    $.saving = !1;
  }
}
function Jr() {
  $.visible = !0, $.initialized || Ua();
}
function Xr() {
  $.visible = !1;
}
function eo(e) {
  $.activeModule = e, $.activeConversation = null;
}
function ln() {
  $.activeModule = null, $.activeConversation = null;
}
function vp() {
  kt && clearTimeout(kt), At == null || At(), At = null;
}
const wp = 4, _p = 2, Ya = 1, kp = 65535, $p = 0, Sp = 255, Ep = 0, ws = 2e3, Qr = 2099;
class Wt extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const Cp = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, Ap = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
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
function Ka(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > Tp(e.year, e.month) ? `${e.year} 年 ${Ee(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function Zr(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new Wt(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new Wt(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function zp(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new Wt("日期时间无效：Invalid Date");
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
    throw new Wt(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = Cp.exec(t);
  if (!n)
    throw new Wt(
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
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, s = e.floor, r = e.roleCode) : (o = e, s = t, r = n), Zr("楼层号 floor", s, Ya, kp), Zr("角色编码 roleCode", r, $p, Sp);
  const i = zp(o);
  if (i.year < ws || i.year > Qr)
    throw new Wt(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${ws}–${Qr}`
    );
  const a = Ka(i);
  if (a !== null)
    throw new Wt(`日期时间无效：${a}`);
  const l = s.toString(16).toUpperCase().padStart(wp, "0"), f = r.toString(16).toUpperCase().padStart(_p, "0"), p = Ee(i.year % 100) + Ee(i.month) + Ee(i.day) + Ee(i.hour) + Ee(i.minute) + Ee(i.second);
  return `${l}${p}${f}`;
}
function ks(e) {
  if (typeof e != "string")
    return null;
  const t = Ap.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < Ya)
    return null;
  const s = {
    year: ws + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (Ka(s) !== null)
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
function ir(e) {
  return typeof e == "string" && ks(e) !== null;
}
const Np = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Ip = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, Op = /^[0-9A-Za-z]{18}$/, Rp = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, jp = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function Pp(e, t) {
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
    const E = Np.exec(w);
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
    if (!Op.test(P))
      continue;
    if (r === null) {
      n(m, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", g);
      continue;
    }
    const D = Ip.exec(w);
    if (D === null) {
      n(m, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", g);
      continue;
    }
    const B = D[1], q = ks(B);
    if (q === null) {
      n(m, "invalid-id", `消息编号无效：${B}`, g);
      continue;
    }
    const te = Number(D[2]), H = Number(D[3]), X = D[4] === void 0 ? 0 : Number(D[4]);
    if (te !== q.hour || H !== q.minute || X !== q.second) {
      n(
        m,
        "time-mismatch",
        `显示时间 ${String(te).padStart(2, "0")}:${String(H).padStart(2, "0")}:${String(X).padStart(2, "0")} 与编号中的时间 ${q.dateTime} 不一致`,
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
    const { text: g, line: m, raw: w } = h, E = [], P = /* @__PURE__ */ new Set(), D = g.replace(Rp, (de, G) => (ks(G) === null ? n(m, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${G}`, w) : P.has(G) || (P.add(G), E.push(G)), " ".repeat(de.length))), B = [], q = /* @__PURE__ */ new Set();
    for (const de of D.matchAll(jp)) {
      const G = de[1];
      q.has(G) || (q.add(G), B.push(G));
    }
    const te = /* @__PURE__ */ new Map();
    for (const de of E) {
      const G = f(de);
      G !== null && te.set(de, G);
    }
    const H = E[0] ?? null, X = H === null ? null : te.get(H) ?? null, ne = [...B], me = new Set(ne);
    for (const de of E) {
      const G = te.get(de);
      G !== void 0 && !me.has(G) && (me.add(G), ne.push(G));
    }
    return { quotedId: H, quotedIds: E, quotedSender: X, mentions: B, mentionedNames: ne };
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
function Dp(e, t = {}) {
  const { blocks: n } = Pp(e, t), o = [];
  for (const s of n)
    for (const r of s.messages)
      o.push(r);
  return o;
}
const Fp = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, Lp = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, Hp = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Bt(e) {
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
  return `${t}-${Bt(n)}-${Bt(o)}`;
}
function Up(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = Vp(t.date), s = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, r = Math.min(Math.max(s, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), l = [];
  let f = null;
  for (let p = 0; p < a.length; p += 1) {
    const d = a[p], h = p + 1, g = d.trim();
    if (g === "") {
      l.push(d);
      continue;
    }
    const m = Fp.exec(g);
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
    const w = Lp.exec(g);
    if (w && ir(w[1])) {
      i.add(w[1]), n.ids.push({
        line: h,
        id: w[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), l.push(d);
      continue;
    }
    const E = Hp.exec(g);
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
    let X = 0, ne = "";
    for (; X < 60; X += 1) {
      const G = _s({
        dateTime: `${o} ${Bt(P)}:${Bt(D)}:${Bt(X)}`,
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
    const me = `${Bt(P)}:${Bt(D)}`, de = f.kind === "private" ? te : `${q} ${te}`;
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
function $s(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function Ga(e) {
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
    ...e.unread === !0 ? { unread: !0 } : {},
    ...typeof e.sourceChatId == "string" ? { sourceChatId: e.sourceChatId } : {},
    ...typeof e.sourceFloor == "number" && Number.isFinite(e.sourceFloor) ? { sourceFloor: e.sourceFloor } : {}
  };
}
function qp(e, t = !1, n = {}) {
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
function ss(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function Yp(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && !!e.unread == !!t.unread && e.sourceChatId === t.sourceChatId && e.sourceFloor === t.sourceFloor && ss(e.quotedIds, t.quotedIds) && ss(e.mentions, t.mentions) && ss(e.mentionedNames, t.mentionedNames);
}
function Wa() {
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
  const e = Wa();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = Ga(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort($s);
}
function Gp(e, t) {
  return Bo().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function ro(e, t) {
  return `${e}:${t}`;
}
function Wp() {
  var i;
  const e = (i = $.state) == null ? void 0 : i.profile, t = Bo(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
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
function ei(e, t = null) {
  io = e !== null && typeof t == "string" && t !== "" ? { kind: e, name: t } : null;
}
function ti(e, t) {
  var r;
  const n = (r = $.state) == null ? void 0 : r.modules;
  if (!pt(n)) return !1;
  const o = n.messages;
  if (!pt(o) || !Array.isArray(o.records)) return !1;
  let s = !1;
  for (const i of o.records)
    pt(i) && (i.kind !== e || i.conversationName !== t || i.unread === !0 && (delete i.unread, s = !0));
  return s && Ln(), s;
}
function Jp(e, t) {
  return io !== null && io.kind === e && io.name === t;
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
function Qp() {
  try {
    const e = jt(), t = e.chatId;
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
  for (const g of Wa()) {
    const m = Ga(g);
    m !== null && n.set(m.id, m);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(ar().length + 1, 65535), s = t.date ?? /* @__PURE__ */ new Date(), r = typeof t.sourceChatId == "string" ? t.sourceChatId : Qp(), i = Up(e, { floor: o, date: s, roleCodeForSender: Xp }), a = Dp(i.text, {
    resolveSender: (g) => {
      var m;
      return ((m = n.get(g)) == null ? void 0 : m.sender) ?? null;
    }
  }), l = Kp();
  if (!l) return to();
  let f = 0, p = 0, d = 0;
  const h = new Set(a.map((g) => g.id));
  for (const [g, m] of [...n]) {
    const w = m.sourceChatId ?? "", E = m.sourceFloor ?? m.floor;
    w === r && E === o && !h.has(g) && (n.delete(g), d += 1);
  }
  if (a.length === 0)
    return d === 0 ? to() : (l.records = [...n.values()].sort($s), Ln(), { parsed: 0, added: 0, updated: 0, removed: d });
  for (const g of a) {
    const m = qp(
      g,
      !Jp(g.kind, g.conversationName),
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
    w.unread === !0 ? E.unread = !0 : delete E.unread, Yp(w, E) || (n.set(m.id, E), p += 1);
  }
  for (const [g, m] of n) {
    if (m.quotedId === null || m.quotedSender !== null) continue;
    const w = n.get(m.quotedId);
    w !== void 0 && w.sender !== "" && (n.set(g, { ...m, quotedSender: w.sender }), p += 1);
  }
  return f === 0 && p === 0 && d === 0 ? { parsed: a.length, added: 0, updated: 0, removed: 0 } : (l.records = [...n.values()].sort($s), Ln(), { parsed: a.length, added: f, updated: p, removed: d });
}
function lo(e) {
  return !pt(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function ar() {
  try {
    const e = jt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const ni = 30;
function Ss(e = ni) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!$.state) return t;
  const n = ar();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : ni, s = [], r = [];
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
      date: Es(a)
    });
    t.parsed += l.parsed, t.added += l.added, t.updated += l.updated;
  }
  return t;
}
function Zp(e) {
  for (const n of e)
    if (lo(n)) return ao(n.mes);
  const t = ar();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const s = t[o];
    if (lo(s))
      return ao(s.mes, {
        floor: o + 1,
        date: Es(s)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (lo(o))
      return ao(o.mes, {
        floor: n + 1,
        date: Es(o)
      });
  }
  return null;
}
function Es(e) {
  const t = pt(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const ed = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let Ja = [];
function td() {
  oi();
  const e = [];
  for (const t of ed)
    try {
      e.push(
        Gt(t, (...n) => {
          try {
            Zp(n);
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
          rd();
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
          Ss();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return Ja = e, oi;
}
function oi() {
  for (const e of Ja.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const Le = /* @__PURE__ */ new Map(), Cs = "smallphone_outbox_v1";
function As() {
  try {
    if (typeof sessionStorage > "u") return;
    if (Le.size === 0) {
      sessionStorage.removeItem(Cs);
      return;
    }
    sessionStorage.setItem(Cs, JSON.stringify([...Le.values()]));
  } catch {
  }
}
function nd(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return typeof t.id == "string" && ir(t.id) && (t.kind === "private" || t.kind === "group") && typeof t.conversationName == "string" && t.conversationName !== "" && typeof t.text == "string" && t.text !== "" && typeof t.createdAt == "number" && Number.isFinite(t.createdAt);
}
function od() {
  if (!(typeof sessionStorage > "u"))
    try {
      const e = sessionStorage.getItem(Cs);
      if (!e) return;
      const t = JSON.parse(e);
      if (!Array.isArray(t)) return;
      Le.clear(), Xa();
      for (const n of t) {
        if (!nd(n)) continue;
        const o = {
          id: n.id,
          kind: n.kind,
          conversationName: n.conversationName,
          text: n.text,
          createdAt: n.createdAt
        };
        Le.set(o.id, o), dt.some((s) => s.id === o.id) || dt.push({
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
const dt = /* @__PURE__ */ Hn([]);
function sd(e, t) {
  return dt.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function Xa() {
  for (let e = dt.length - 1; e >= 0; e -= 1) {
    const t = dt[e];
    Le.has(t.id) || dt.splice(e, 1);
  }
}
function rd() {
  let e = 0;
  for (const t of dt)
    t.status === "expanded" && (t.status = "sent", e += 1);
  return e;
}
function si(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function id(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = jt();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let s = e.getTime(), r = _s({ dateTime: new Date(s), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (Le.has(r) || dt.some((l) => l.id === r)); i += 1)
    s += 1e3, r = _s({ dateTime: new Date(s), floor: o, roleCode: 0 });
  return r;
}
function ad(e) {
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
function ld(e) {
  return `(${e})`;
}
function cd(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function fd(e, t) {
  const n = ld(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : cd(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function pd(e, t, n) {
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
    r = id(/* @__PURE__ */ new Date());
  } catch (l) {
    return { ok: !1, error: `生成消息编号失败：${si(l)}` };
  }
  const i = Date.now();
  Le.set(r, { id: r, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; Le.size > a; ) {
    const l = Le.keys().next().value;
    if (l === void 0) break;
    Le.delete(l);
  }
  As();
  try {
    Qa(s, fd(s.value, r));
  } catch (l) {
    return Le.delete(r), As(), { ok: !1, error: `无法写入酒馆输入栏：${si(l)}` };
  }
  return dt.push({
    id: r,
    kind: e,
    conversationName: t,
    text: o,
    createdAt: i,
    status: "pending"
  }), { ok: !0, id: r };
}
const ri = /\(([0-9A-F]{18})\)/g;
function lr(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  ri.lastIndex = 0;
  const o = t.replace(ri, (f, p) => {
    const d = Le.get(p);
    return d === void 0 || n.some((h) => h.id === p) ? f : (n.push(d), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const s = /\u0001(\d+)\u0001/g;
  let r = "", i = 0, a;
  for (; (a = s.exec(o)) !== null; ) {
    const f = n[Number(a[1])], p = ad(f), d = o.slice(i, a.index);
    d === "" ? r !== "" && (r += `

`) : /^\s+$/.test(d) ? r !== "" ? r += `

` : r += d : (r += d, r = `${r.replace(/\s+$/, "")}

`), r += p, i = s.lastIndex;
  }
  const l = o.slice(i);
  l !== "" && (/^\s+$/.test(l) || (r !== "" && (r += `

`), r += l.replace(/^\s+/, ""))), Qa(e, r);
  for (const f of n) {
    Le.delete(f.id);
    const p = dt.find((d) => d.id === f.id);
    p && (p.status = "expanded");
  }
  return As(), !0;
}
function dd(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function ii(e) {
  if (dd(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    lr(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function ai(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      lr(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", o);
    }
}
function li(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      lr(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", o);
    }
}
let An = null;
function ud() {
  return hd(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", ii, !0), document.addEventListener("keydown", ai, !0), document.addEventListener("submit", li, !0), An = () => {
    document.removeEventListener("click", ii, !0), document.removeEventListener("keydown", ai, !0), document.removeEventListener("submit", li, !0), An = null;
  }, An);
}
function hd() {
  const e = An;
  An = null, e && e();
}
if (typeof window < "u" && typeof sessionStorage < "u")
  try {
    od();
  } catch {
  }
const gd = ["aria-label"], xd = /* @__PURE__ */ he({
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
      (...s) => oe(Jr) && oe(Jr)(...s))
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
      }, A(t.value > 99 ? "99+" : t.value), 9, gd)) : J("", !0)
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
const md = 26;
function yd(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function Za(e, t = md) {
  const n = yd(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const bd = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function vd(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(bd, (s, r) => ir(r) ? (t = !0, "") : s);
  return t ? n.split(`
`).map((s) => s.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function cr(e) {
  const t = vd(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function wd(e, t, n) {
  return n ? `回复 ${n.sender}：${Za(cr(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function _d(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function kd(e) {
  if (!e) return "暂无消息";
  const t = Za(cr(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const $d = {
  key: 0,
  class: "sp-avatar-initial"
}, Sd = ["src"], Tn = /* @__PURE__ */ he({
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
    return (l, f) => (y(), b("span", {
      class: _e(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + a.value]]),
      "aria-hidden": "true"
    }, [
      r.value ? (y(), b("span", $d, A(i.value), 1)) : J("", !0),
      s.value ? sa((y(), b("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: f[0] || (f[0] = (p) => o.value = !0),
        onError: f[1] || (f[1] = (p) => n.value = !0)
      }, null, 40, Sd)), [
        [Ef, o.value]
      ]) : J("", !0)
    ], 2));
  }
}), Ed = ["data-conversation-kind", "data-conversation-name"], Cd = { class: "chat-header" }, Ad = { class: "chat-identity" }, Md = { class: "chat-identity-text" }, Td = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, zd = { class: "chat-online" }, Nd = ["aria-label"], Id = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, Od = { class: "sp-chat-empty-title" }, Rd = { class: "sp-chat-empty-hint" }, jd = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, Pd = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], Dd = { class: "msg-stack" }, Fd = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, Ld = { class: "msg-bubble sp-msg-bubble" }, Hd = ["data-quoted-id", "title"], Bd = { class: "msg-quote-text" }, Vd = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, Ud = ["src", "alt"], qd = ["datetime"], Yd = ["data-message-id", "data-local-status", "title"], Kd = { class: "msg-stack msg-stack--out" }, Gd = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, Wd = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, Jd = ["src", "alt"], Xd = { class: "msg-out-meta" }, Qd = { class: "msg-time sp-msg-time" }, Zd = ["title"], eu = { class: "chat-composer sp-composer" }, tu = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, nu = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, ou = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, su = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, ru = {
  key: 0,
  class: "sticker-empty"
}, iu = {
  key: 1,
  class: "sticker-grid"
}, au = ["data-sticker-name", "title", "aria-label", "onClick"], lu = ["src", "alt"], cu = { class: "sticker-name" }, fu = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, pu = ["aria-label", "onClick"], du = { class: "chat-input-row" }, uu = ["aria-expanded"], hu = ["disabled"], gu = /* @__PURE__ */ he({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = j(() => n.conversation.kind === "group"), r = j(() => Gp(n.conversation.kind, n.conversation.name)), i = j(() => sd(n.conversation.kind, n.conversation.name)), a = j(() => {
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
    }), h = j(() => d.value !== ""), g = j(
      () => d.value ? { backgroundImage: `url("${d.value.replace(/"/g, "%22")}")` } : {}
    );
    function m(R) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const O = a.value.find((N) => N.nickname === R || N.name === R);
      return (O == null ? void 0 : O.avatar) ?? "";
    }
    function w(R) {
      return R.kind === "private" ? n.conversation.avatar : m(R.sender);
    }
    function E(R) {
      return R.quotedId ? wd(R.quotedId, R.quotedSender, p.value.get(R.quotedId)) : "";
    }
    function P(R) {
      var W;
      const N = (((W = $.state) == null ? void 0 : W.assets.stickers) ?? []).find((Ne) => Ne.name === R);
      return (N == null ? void 0 : N.url) ?? "";
    }
    function D(R, O) {
      const N = O ? cr(R) : R, W = [], Ne = /\[表情[：:]([^\]\n]+)\]/g;
      let We = 0, Xt;
      for (; (Xt = Ne.exec(N)) !== null; ) {
        const u = P(Xt[1].trim());
        u && (Xt.index > We && W.push({ kind: "text", value: N.slice(We, Xt.index) }), W.push({ kind: "sticker", name: Xt[1].trim(), url: u }), We = Ne.lastIndex);
      }
      return We < N.length && W.push({ kind: "text", value: N.slice(We) }), W.length === 0 && W.push({ kind: "text", value: N }), W;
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
        const W = B(N), Ne = W !== O;
        W !== "" && (O = W), R.push({ type: "record", key: "r-" + N.id, record: N, dateLabel: W, showDate: Ne });
      }
      for (const N of i.value) {
        const W = q(N.createdAt), Ne = W !== O;
        W !== "" && (O = W), R.push({ type: "local", key: "l-" + N.id, bubble: N, dateLabel: W, showDate: Ne });
      }
      return R;
    }), H = /* @__PURE__ */ we(""), X = /* @__PURE__ */ we(null), ne = /* @__PURE__ */ we(null), me = /* @__PURE__ */ we(null), de = j(() => H.value.trim().length > 0), G = /* @__PURE__ */ we(!1), xe = /* @__PURE__ */ we("none"), Pt = j(() => {
      var R;
      return ((R = $.state) == null ? void 0 : R.assets.stickers) ?? [];
    }), dn = ["😀", "😄", "😁", "😊", "🥰", "😍", "😘", "😳", "🥺", "😭", "😤", "😡", "😴", "🤔", "🙃", "😎", "🤗", "😋", "😜", "🤭", "😶", "😔", "🥳", "😇", "👍", "👏", "🙏", "❤️", "💔", "✨", "🌸", "🎉", "☕", "🌙", "⭐", "🍀"];
    function qn() {
      G.value = !G.value, G.value || (xe.value = "none");
    }
    function $e(R) {
      xe.value = xe.value === R ? "none" : R;
    }
    function fe(R) {
      X.value !== null && (X.value = null), H.value = H.value + R, G.value = !1, xe.value = "none", xn(() => {
        var O;
        Ye(), (O = ne.value) == null || O.focus(), mt();
      });
    }
    function re(R) {
      fe(`[表情：${R}]`);
    }
    function xt(R) {
      fe(R);
    }
    function mt() {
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
    function Yn() {
      if (!de.value) return;
      const R = pd(n.conversation.kind, n.conversation.name, H.value);
      if (!R.ok) {
        X.value = R.error ?? "发送失败，请稍后重试。";
        return;
      }
      H.value = "", X.value = null, G.value = !1, xe.value = "none", xn(() => {
        var O;
        Ye(), mt(), (O = ne.value) == null || O.focus();
      });
    }
    return Po(() => {
      ei(n.conversation.kind, n.conversation.name), ti(n.conversation.kind, n.conversation.name), xn(() => {
        mt(), Ye();
      });
    }), Ue(
      () => [r.value.length, i.value.length],
      async () => {
        ti(n.conversation.kind, n.conversation.name), await xn(), mt();
      }
    ), Vn(() => {
      ei(null);
    }), (R, O) => (y(), b("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      c("header", Cd, [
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
        c("div", Ad, [
          ye(Tn, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          c("div", Md, [
            c("span", Td, A(e.conversation.title), 1),
            c("span", zd, [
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
        class: _e(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": h.value }]),
        style: ze(g.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        te.value.length === 0 ? (y(), b("div", Id, [
          O[7] || (O[7] = c("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          c("p", Od, A(s.value ? "群里还没有消息" : "还没有收到消息"), 1),
          c("p", Rd, A(s.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : J("", !0),
        (y(!0), b(V, null, Ae(te.value, (N) => (y(), b(V, {
          key: N.key
        }, [
          N.showDate && N.dateLabel ? (y(), b("div", jd, A(N.dateLabel), 1)) : J("", !0),
          N.type === "record" ? (y(), b("div", {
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
              src: w(N.record),
              name: N.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            c("div", Dd, [
              s.value ? (y(), b("span", Fd, A(N.record.sender), 1)) : J("", !0),
              c("div", Ld, [
                N.record.quotedId ? (y(), b("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": N.record.quotedId,
                  title: "引用编号：" + N.record.quotedId
                }, [
                  c("span", Bd, A(E(N.record)), 1)
                ], 8, Hd)) : J("", !0),
                c("div", Vd, [
                  (y(!0), b(V, null, Ae(D(N.record.text, !0), (W, Ne) => (y(), b(V, { key: Ne }, [
                    W.kind === "sticker" ? (y(), b("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: W.url,
                      alt: "[表情：" + W.name + "]",
                      loading: "lazy"
                    }, null, 8, Ud)) : (y(), b(V, { key: 1 }, [
                      zt(A(W.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("time", {
                class: "msg-time sp-msg-time",
                datetime: N.record.dateTime
              }, A(N.record.time), 9, qd)
            ])
          ], 8, Pd)) : (y(), b("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": N.bubble.id,
            "data-local-status": N.bubble.status,
            title: "消息编号：" + N.bubble.id
          }, [
            c("div", Kd, [
              c("div", Gd, [
                c("div", Wd, [
                  (y(!0), b(V, null, Ae(D(N.bubble.text, !1), (W, Ne) => (y(), b(V, { key: Ne }, [
                    W.kind === "sticker" ? (y(), b("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: W.url,
                      alt: "[表情：" + W.name + "]",
                      loading: "lazy"
                    }, null, 8, Jd)) : (y(), b(V, { key: 1 }, [
                      zt(A(W.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("div", Xd, [
                c("time", Qd, A(oe(_d)(N.bubble.createdAt)), 1),
                c("span", {
                  class: _e(["msg-status", "msg-status--" + N.bubble.status]),
                  title: "消息编号：" + N.bubble.id
                }, A(N.bubble.status === "pending" ? "待发送" : N.bubble.status === "sent" ? "已发送到酒馆" : "已展开到酒馆"), 11, Zd)
              ]),
              O[8] || (O[8] = c("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            ye(Tn, {
              src: f.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, Yd))
        ], 64))), 128))
      ], 14, Nd),
      c("footer", eu, [
        X.value ? (y(), b("div", tu, "⚠️ " + A(X.value), 1)) : J("", !0),
        G.value ? (y(), b("div", nu, [
          c("div", ou, [
            c("button", {
              type: "button",
              class: _e(["chat-tool-btn", { "chat-tool-btn--active": xe.value === "stickers" }]),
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
              class: _e(["chat-tool-btn", { "chat-tool-btn--active": xe.value === "emoji" }]),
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
          xe.value === "stickers" ? (y(), b("div", su, [
            Pt.value.length === 0 ? (y(), b("p", ru, "角色卡里还没有表情包。")) : (y(), b("div", iu, [
              (y(!0), b(V, null, Ae(Pt.value, (N) => (y(), b("button", {
                key: N.name + N.url,
                type: "button",
                class: "sticker-item",
                "data-sp-test": "sticker-item",
                "data-sticker-name": N.name,
                title: N.name,
                "aria-label": "发送表情包：" + N.name,
                onClick: (W) => re(N.name)
              }, [
                c("img", {
                  class: "sticker-img",
                  src: N.url,
                  alt: N.name,
                  loading: "lazy",
                  draggable: "false"
                }, null, 8, lu),
                c("span", cu, A(N.name), 1)
              ], 8, au))), 128))
            ]))
          ])) : xe.value === "emoji" ? (y(), b("div", fu, [
            (y(), b(V, null, Ae(dn, (N) => c("button", {
              key: N,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + N,
              onClick: (W) => xt(N)
            }, A(N), 9, pu)), 64))
          ])) : J("", !0)
        ])) : J("", !0),
        c("div", du, [
          c("button", {
            type: "button",
            class: _e(["chat-plus", { "chat-plus--open": G.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": G.value,
            onClick: qn
          }, "＋", 10, uu),
          sa(c("textarea", {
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
            onClick: Yn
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
          ])], 8, hu)
        ])
      ])
    ], 8, Ed));
  }
}), xu = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, mu = { class: "old-header messages-header" }, yu = { class: "header-title" }, bu = {
  key: 0,
  class: "conversation-scroll"
}, vu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, wu = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], _u = { class: "conversation-main sp-conversation-main" }, ku = { class: "conversation-top" }, $u = { class: "conversation-name sp-conversation-name" }, Su = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, Eu = {
  key: 0,
  class: "conv-unread-badge",
  "data-sp-test": "unread-badge"
}, Cu = {
  key: 1,
  class: "conversation-tag"
}, Au = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, Mu = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, Tu = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, zu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Nu = ["data-conversation-kind", "data-conversation-name", "onClick"], Iu = { class: "conversation-main" }, Ou = { class: "conversation-top" }, Ru = { class: "conversation-name" }, ju = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, Pu = ["aria-selected"], Du = ["aria-selected"], Fu = /* @__PURE__ */ he({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = j(() => Wp()), s = j(() => {
      const f = /* @__PURE__ */ new Map();
      for (const p of Bo()) {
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
    return (f, p) => (y(), b("div", xu, [
      c("header", mu, [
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
        c("h1", yu, A(i.value === "messages" ? "消息" : "新朋友"), 1),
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
        style: ze(a.value)
      }, [
        i.value === "messages" ? (y(), b("div", bu, [
          r.value.length === 0 ? (y(), b("p", vu, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : J("", !0),
          (y(!0), b(V, null, Ae(r.value, (d) => (y(), b("button", {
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
            c("span", _u, [
              c("span", ku, [
                c("span", $u, A(d.title), 1),
                d.latest ? (y(), b("time", Su, A(d.latest.time), 1)) : J("", !0)
              ]),
              c("span", {
                class: _e(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !d.latest }])
              }, A(oe(kd)(d.latest)), 3)
            ]),
            s.value.get(d.key) ? (y(), b("span", Eu, A(s.value.get(d.key)), 1)) : d.kind === "group" ? (y(), b("span", Cu, "群")) : J("", !0)
          ], 8, wu))), 128)),
          o.value.private.length === 0 ? (y(), b("p", Au, "还没有联系人。")) : J("", !0),
          o.value.group.length === 0 ? (y(), b("p", Mu, "还没有群聊。")) : J("", !0)
        ])) : (y(), b("div", Tu, [
          o.value.private.length === 0 ? (y(), b("p", zu, "还没有联系人。")) : J("", !0),
          (y(!0), b(V, null, Ae(o.value.private, (d) => (y(), b("button", {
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
            c("span", Iu, [
              c("span", Ou, [
                c("span", Ru, A(d.title), 1)
              ]),
              p[5] || (p[5] = c("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            p[6] || (p[6] = c("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, Nu))), 128))
        ]))
      ], 6),
      c("nav", ju, [
        c("button", {
          type: "button",
          role: "tab",
          class: _e(["tab-item", { "tab-item--active": i.value === "messages" }]),
          "aria-selected": i.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: p[1] || (p[1] = (d) => i.value = "messages")
        }, [...p[7] || (p[7] = [
          Pe('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, Pu),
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
        ])], 10, Du)
      ])
    ]));
  }
}), Lu = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, Hu = /* @__PURE__ */ he({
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
    return (s, r) => (y(), b("div", Lu, [
      t.value ? (y(), Ot(gu, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (y(), Ot(Fu, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), Bu = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: Hu,
  chrome: "none"
}, Vu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Uu = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Vu, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), qu = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: Uu
}, Yu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Ku = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Yu, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Gu = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: Ku
}, el = ["name", "title", "label", "place", "location"], Wu = ["description", "desc", "intro", "summary", "note"], tl = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function $o(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function nl(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ms(e, t) {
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
    if (!$o(o)) continue;
    const s = Ms(o, el);
    s && n.push(s);
    for (const r of tl)
      Array.isArray(o[r]) && n.push(...ol(o[r], t + 1));
  }
  return n;
}
function Ju(e) {
  for (const t of tl)
    if (Array.isArray(e[t])) return ol(e[t], 0);
  return [];
}
function Xu(e) {
  if (!$o(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function Qu(e) {
  const t = $o(e) ? nl(e.name) : "", n = [];
  for (const o of Xu(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!$o(o)) continue;
    const s = Ms(o, el), r = Ju(o);
    !s && r.length === 0 || n.push({
      key: `place-${n.length}`,
      name: s || "未命名地点",
      description: Ms(o, Wu),
      subPlaces: r
    });
  }
  return { mapName: t, places: n };
}
const Zu = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, eh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, th = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, nh = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, oh = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, sh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, rh = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, ih = { style: { "min-width": "0", flex: "1 1 auto" } }, ah = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, lh = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, ch = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, fh = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, ph = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, dh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, uh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var r, i;
      return Qu(((i = (r = $.state) == null ? void 0 : r.assets) == null ? void 0 : i.map) ?? null);
    }), n = j(() => t.value.mapName), o = j(() => t.value.places), s = j(() => $.state !== null);
    return (r, i) => (y(), b("div", Zu, [
      c("div", eh, [
        n.value ? (y(), b("section", th, [
          i[0] || (i[0] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          c("div", nh, A(n.value), 1),
          c("div", oh, A(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : J("", !0),
        o.value.length > 0 ? (y(), b(V, { key: 1 }, [
          c("div", sh, [
            i[1] || (i[1] = c("span", null, "地区", -1)),
            c("span", null, "共 " + A(o.value.length) + " 个", 1)
          ]),
          (y(!0), b(V, null, Ae(o.value, (a) => (y(), b("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", rh, [
              i[2] || (i[2] = c("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              c("div", ih, [
                c("div", ah, A(a.name), 1),
                a.description ? (y(), b("div", lh, A(a.description), 1)) : J("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (y(), b("div", ch, [
              i[3] || (i[3] = c("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              c("div", fh, [
                (y(!0), b(V, null, Ae(a.subPlaces, (l, f) => (y(), b("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, A(l), 1))), 128))
              ])
            ])) : J("", !0)
          ]))), 128)),
          i[4] || (i[4] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (y(), b("div", ph, [
          i[5] || (i[5] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          c("div", dh, A(s.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), hh = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: uh
}, gh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, xh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, mh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, yh = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, bh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, vh = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, wh = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, _h = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, kh = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, $h = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, Sh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Eh = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, Ch = ["aria-pressed", "aria-label", "onClick"], Ah = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, Mh = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Th = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, zh = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, Nh = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, Ih = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Oh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Rh = /* @__PURE__ */ he({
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
    return Ue(t, (w) => {
      s.value !== null && !w.some((E) => E.index === s.value) && h();
    }), Ue(() => $.state, () => h()), ca(() => h()), Vn(() => h()), (w, E) => (y(), b("div", gh, [
      c("div", xh, [
        n.value > 0 ? (y(), b(V, { key: 0 }, [
          c("div", mh, [
            E[0] || (E[0] = c("span", null, "内置音乐", -1)),
            c("span", null, "共 " + A(n.value) + " 首", 1)
          ]),
          c("section", yh, [
            c("div", bh, [
              E[1] || (E[1] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              r.value ? (y(), b("span", vh, "正在播放")) : J("", !0)
            ]),
            a.value ? (y(), b("div", wh, A(a.value.title), 1)) : (y(), b("div", _h, "未选择曲目")),
            a.value ? (y(), b("div", kh, A(a.value.artist), 1)) : J("", !0),
            c("div", $h, A(l.value), 1)
          ]),
          c("div", Sh, [
            E[2] || (E[2] = c("span", null, "全部曲目", -1)),
            c("span", null, A(n.value) + " 首 · 点击播放", 1)
          ]),
          c("div", Eh, [
            (y(!0), b(V, null, Ae(t.value, (P) => (y(), b("button", {
              key: P.index,
              type: "button",
              "aria-pressed": s.value === P.index && r.value,
              "aria-label": `${s.value === P.index && r.value ? "暂停" : "播放"} ${P.title} - ${P.artist}`,
              style: ze([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === P.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (D) => m(P.index)
            }, [
              c("span", Ah, A(s.value === P.index && r.value ? "⏸" : "▶"), 1),
              c("span", Mh, [
                c("span", Th, A(P.title), 1),
                c("span", zh, A(P.artist), 1)
              ]),
              c("span", Nh, A(s.value === P.index && r.value ? "暂停" : "播放"), 1)
            ], 12, Ch))), 128))
          ]),
          E[3] || (E[3] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (y(), b("div", Ih, [
          E[4] || (E[4] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          E[5] || (E[5] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          c("div", Oh, A(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), jh = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: Rh
}, Ph = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Dh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Ph, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Fh = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: Dh
}, Lh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Hh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Lh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Bh = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: Hh
}, Vh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Uh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Vh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #a7f3d0;border-radius:18px;background:linear-gradient(135deg,#ecfdf5 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#047857;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #a7f3d0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口。日历与日程管理功能尚未迁移，0.1 也没有可展示的日历数据；这个页面不会编造日程，也不会读取或写入日历数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), qh = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Uh
}, Yh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Kh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Yh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Gh = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: Kh
}, Wh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Jh = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Wh, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Xh = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: Jh
}, ci = 72;
function Ts(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Qh(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Lt(e, t) {
  for (const n of t) {
    const o = Qh(e[n]);
    if (o) return o;
  }
  return "";
}
function Ke(e) {
  return String(e).padStart(2, "0");
}
function Zh(e) {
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
function eg(e) {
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
function tg(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function ng(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${Ke(t.getMonth() + 1)}-${Ke(t.getDate())} ${Ke(t.getHours())}:${Ke(t.getMinutes())}` : "";
}
function og(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function fi(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > ci ? `${n.slice(0, ci).join("")}…` : t, fullText: t };
}
function sg(e, t) {
  if (typeof e == "string") {
    const { summary: E, fullText: P } = fi(e);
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
  if (!Ts(e)) return null;
  const n = Lt(e, ["id", "messageId", "msgId"]), o = Lt(e, ["kind", "conversationKind", "type"]), s = o === "group" ? "群聊" : o === "private" ? "私聊" : "", r = Lt(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", i = Lt(e, ["sender", "senderName", "nickname", "speaker", "from"]), a = Lt(e, ["text", "content", "body", "message", "raw"]), l = Zh(n), f = Lt(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), p = Lt(e, ["time", "sentTime"]), d = tg(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let h = 0;
  f && (h = eg(f)), !h && d && (h = d), !h && l && (h = l.timeMs);
  let g = "";
  if (f) {
    const E = f.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(E)) {
      const D = p || (l == null ? void 0 : l.time) || og(f);
      g = D ? `${E} ${D}` : f;
    } else
      g = p && f !== p ? `${f} ${p}` : f;
  } else l ? g = `${l.dateTime.slice(0, 10)} ${p || l.time}` : d ? g = ng(d) : p && (g = p);
  g || (g = "时间未知");
  const { summary: m, fullText: w } = fi(a);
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
function rg(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Ts(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Ts(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function ig(e, t = 50) {
  const { list: n, readable: o } = rg(e), s = n.length;
  if (!o || s === 0) return { total: s, rows: [], hasMore: !1, readable: o };
  const r = [];
  for (let l = 0; l < n.length; l++) {
    const f = sg(n[l], l);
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
const ag = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, lg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, cg = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, fg = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, pg = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, dg = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, ug = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, hg = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, gg = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, xg = ["title"], mg = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, yg = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, bg = {
  key: 1,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, vg = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, wg = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, _g = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, kg = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, $g = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var s, r;
      return ig((r = (s = $.state) == null ? void 0 : s.modules) == null ? void 0 : r.messages, 50);
    }), n = j(() => {
      const s = t.value;
      return s.total === 0 ? "" : s.rows.length === s.total ? "按时间倒序显示全部记录" : s.hasMore ? `按时间倒序显示最近 ${s.rows.length} 条` : `按时间倒序显示 ${s.rows.length} 条可读记录`;
    });
    function o(s) {
      return s === "群聊" ? "background:#ecfdf5;color:#047857;" : s === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (s, r) => (y(), b("div", ag, [
      c("div", lg, [
        t.value.readable && t.value.total > 0 ? (y(), b(V, { key: 0 }, [
          c("section", cg, [
            r[1] || (r[1] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
            ], -1)),
            c("div", fg, [
              c("span", pg, A(t.value.total), 1),
              r[0] || (r[0] = c("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            c("div", dg, A(n.value), 1),
            r[2] || (r[2] = c("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 本页为只读视图：不提供删除、编辑或归档操作，不会改动消息总账。 ", -1))
          ]),
          c("div", ug, [
            r[3] || (r[3] = c("span", null, "最近消息", -1)),
            c("span", null, "显示 " + A(t.value.rows.length) + " / " + A(t.value.total) + " 条", 1)
          ]),
          t.value.rows.length === 0 ? (y(), b("div", hg, [...r[4] || (r[4] = [
            c("span", {
              style: { "font-size": "26px", "line-height": "1.2" },
              "aria-hidden": "true"
            }, "🗂️", -1),
            c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无可读记录", -1),
            c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, "记录格式无法识别时不会显示，也不会被本页修改。", -1)
          ])])) : (y(), b("div", gg, [
            (y(!0), b(V, null, Ae(t.value.rows, (i) => (y(), b("article", {
              key: i.key,
              title: i.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              c("div", mg, [
                i.kindLabel ? (y(), b("span", {
                  key: 0,
                  style: ze([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, o(i.kindLabel)])
                }, A(i.kindLabel), 5)) : J("", !0),
                c("span", yg, A(i.conversation), 1),
                i.sender && i.sender !== i.conversation ? (y(), b("span", bg, "· " + A(i.sender), 1)) : J("", !0),
                c("span", vg, A(i.timeLabel), 1)
              ]),
              c("div", wg, A(i.summary), 1)
            ], 8, xg))), 128))
          ])),
          r[5] || (r[5] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 只读显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。 ", -1))
        ], 64)) : t.value.readable ? (y(), b("div", kg, [...r[7] || (r[7] = [
          c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。本页只读，不提供删除；收到并保存消息后会自动出现。 ", -1)
        ])])) : (y(), b("div", _g, [...r[6] || (r[6] = [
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
}), Sg = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: $g
}, sl = 1200, So = 20, zs = 40, Eg = "…";
function Rt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Mt(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const Cg = /^[0-9A-F]{18}$/;
function Ns(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function rl(e) {
  if (!e) return [];
  const t = e.modules;
  if (!Rt(t)) return [];
  const n = t.messages;
  return !Rt(n) || !Array.isArray(n.records) ? [] : n.records;
}
function Ag(e) {
  if (!Rt(e)) return null;
  const t = Mt(e.id);
  if (!t || !Cg.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const o = Mt(e.conversationName) ?? "", s = Mt(e.sender) ?? o, r = Mt(e.time) ?? "", i = typeof e.text == "string" ? e.text : "";
  return r === "" || i.trim() === "" ? null : { id: t, kind: n, conversationName: o, sender: s, time: r, text: i };
}
function fr(e) {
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
function pr(e) {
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
function il(e, t = So) {
  const n = rl(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = Ag(i);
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
function Mg(e) {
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
    fr(e).join("|"),
    pr(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function Tg(e, t = zs) {
  const n = Ns(t, zs, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const s = Array.from(o);
  return s.length <= n ? o : s.slice(0, n).join("") + Eg;
}
function pi(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const s = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${s} 等 ${t.length} 个` : `${e}：${s}`;
}
function zg(e, t) {
  const n = Tg(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const Ng = [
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
  const s = fr(e), r = pr(e), i = [Ng, ""];
  return i.push(pi("可用私聊对象（网名）", s, n)), i.push(pi("可用群聊", r, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function ll(e, t = {}) {
  const n = Ns(t.maxChars, sl, 200, 2e4), o = Ns(t.summaryChars, zs, 1, 500), s = t.referenceLimit ?? So, r = typeof s == "number" && Number.isFinite(s) ? Math.floor(s) : So, i = fr(e), a = pr(e), f = il(e, r).map((m) => zg(m, o));
  let p = i.length, d = a.length, h = f.slice(), g = rs(e, h, p, d);
  for (; g.length > n && h.length > 0; )
    h = h.slice(1), g = rs(e, h, p, d);
  for (const m of [0.5, 0.25, 0]) {
    if (g.length <= n) break;
    p = Math.floor(i.length * m), d = Math.floor(a.length * m), g = rs(e, h, p, d);
  }
  return g.length > n && (g = g.slice(0, n)), g;
}
const Eo = "smallphone", Ig = {
  IN_CHAT: 1
}, Og = {
  SYSTEM: 0
}, Is = Ig.IN_CHAT, Os = 4, Rs = Og.SYSTEM, js = !1;
function Rg() {
  var t, n, o;
  return ((o = (n = (t = $.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function cl() {
  return al($.state);
}
let di = !1;
function Vo() {
  try {
    const t = jt();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function jg() {
  return Vo() !== null;
}
let Ut = "", sn = Eo;
function fl(e, t, n) {
  const o = Rg(), s = {
    ...n,
    referenceLimit: n.referenceLimit ?? cl()
  }, r = o ? ll($.state, s) : "";
  return r === "" ? Ut === "" ? !1 : (e(t, "", Is, Os, js, Rs), Ut = "", !0) : r === Ut ? !1 : (e(t, r, Is, Os, js, Rs), Ut = r, !0);
}
let zn = null, pl = [], Ps = {};
function dl(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : Eo;
  Ps = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, sn = t, ul();
  const n = Vo();
  if (n === null)
    return di || (di = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Ds;
  const o = () => {
    try {
      fl(n, sn, Ps);
    } catch (s) {
      console.warn("[小手机] 刷新提示词注入失败：", s);
    }
  };
  try {
    zn = Ue(
      () => Mg($.state),
      () => o(),
      { flush: "post" }
    );
  } catch (s) {
    zn = null, console.warn("[小手机] 无法监听提示词状态变化：", s);
  }
  if (sr())
    for (const s of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        pl.push(Gt(s, () => o()));
      } catch {
      }
  return o(), Ds;
}
function Pg() {
  const e = Vo();
  if (e !== null)
    try {
      fl(e, sn, Ps);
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
function Ds() {
  ul();
  const e = Vo();
  if (e === null) {
    Ut = "", sn = Eo;
    return;
  }
  try {
    Ut !== "" && e(sn, "", Is, Os, js, Rs);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    Ut = "", sn = Eo;
  }
}
const Dg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Fg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Lg = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, Hg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Bg = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, Vg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, Ug = ["aria-pressed", "disabled"], qg = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, Yg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Kg = { style: { "font-weight": "400", color: "#94a3b8" } }, Gg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Wg = { style: { "font-weight": "400", color: "#94a3b8" } }, Jg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Xg = { style: { display: "flex", gap: "8px" } }, Qg = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, Zg = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, ui = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", hi = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", is = "font-size:12px;font-weight:600;color:#0f172a;", e1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => cl() ?? So), n = j(() => ll($.state, { referenceLimit: t.value })), o = j(() => il($.state, t.value).length), s = sl, r = j(() => n.value.length), i = j(() => r.value >= s), a = j(() => {
      var h, g, m;
      return ((m = (g = (h = $.state) == null ? void 0 : h.settings) == null ? void 0 : g.enabledModules) == null ? void 0 : m.prompts) !== !1;
    }), l = /* @__PURE__ */ we(!0), f = /* @__PURE__ */ we("idle");
    Po(() => {
      l.value = jg(), dl();
    });
    function p() {
      const h = $.state;
      h && (!h.settings || typeof h.settings != "object" || ((!h.settings.enabledModules || typeof h.settings.enabledModules != "object") && (h.settings.enabledModules = {}), h.settings.enabledModules.prompts = !a.value, Ln(), Pg()));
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
    return Ue(f, (h) => {
      h !== "idle" && setTimeout(() => {
        f.value === h && (f.value = "idle");
      }, 2e3);
    }), (h, g) => (y(), b("div", Dg, [
      c("div", Fg, [
        c("section", Lg, [
          c("div", Hg, [
            g[0] || (g[0] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            c("span", Bg, A(a.value ? "已开启" : "已关闭"), 1)
          ]),
          c("div", Vg, [
            g[1] || (g[1] = c("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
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
            ], 12, Ug)
          ]),
          l.value ? J("", !0) : (y(), b("div", qg, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        c("section", { style: ui }, [
          c("div", { style: hi }, "当前提示词"),
          c("div", Yg, [
            g[2] || (g[2] = c("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            c("span", { style: is }, [
              zt(A(o.value) + " 条", 1),
              c("span", Kg, "（上限 " + A(t.value) + "）", 1)
            ])
          ]),
          c("div", Gg, [
            g[3] || (g[3] = c("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            c("span", {
              style: ze(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : is)
            }, [
              zt(A(r.value) + " 字符", 1),
              c("span", Wg, "（上限 " + A(oe(s)) + "）", 1)
            ], 4)
          ]),
          c("div", Jg, [
            g[4] || (g[4] = c("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            c("span", { style: is }, A(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        c("div", Xg, [
          c("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: d
          }, A(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (y(), b("div", Qg, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : J("", !0),
        c("section", { style: ui }, [
          c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: hi }, "提示词预览"),
            g[5] || (g[5] = c("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          c("pre", Zg, A(n.value), 1),
          g[6] || (g[6] = c("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        g[7] || (g[7] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), t1 = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: e1
}, gi = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function hl(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function $t(e) {
  return typeof e == "string" ? e.trim() : "";
}
function n1(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function gl(e) {
  return gi[n1(e) % gi.length];
}
function xl(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function o1(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function xi(e) {
  if (typeof e == "string") {
    const n = e.trim();
    return n ? [n] : [];
  }
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const n of e) {
    const o = $t(n);
    o && t.push(o);
  }
  return t;
}
function mi(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function s1(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!hl(o)) continue;
    const s = $t(o.id) || `contact-${n + 1}`, r = $t(o.nickname), i = $t(o.name), a = r || i || "未命名联系人", l = o1(o.roleCode), f = [];
    i && i !== a && f.push(i), l && f.push(`角色码 ${l}`), t.push({
      key: `c-${n}-${s}`,
      id: s,
      displayName: a,
      meta: f.join(" · "),
      avatar: $t(o.avatar),
      initial: xl(a),
      tint: gl(s || a)
    });
  }
  return t;
}
function r1(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!hl(o)) continue;
    const s = $t(o.id) || `group-${n + 1}`, r = $t(o.name) || "未命名群聊", i = xi(o.mainMembers).map(mi), a = xi(o.otherMembers).map(mi);
    t.push({
      key: `g-${n}-${s}`,
      id: s,
      name: r,
      description: $t(o.description),
      members: [...i, ...a],
      avatar: $t(o.avatar),
      initial: xl(r),
      tint: gl(`group:${s || r}`)
    });
  }
  return t;
}
const i1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, a1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, l1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, c1 = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, f1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, p1 = ["src"], d1 = { style: { "min-width": "0", flex: "1 1 auto" } }, u1 = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, h1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, g1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, x1 = ["aria-pressed", "aria-label", "onClick"], m1 = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, y1 = ["src", "onError"], b1 = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, v1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, w1 = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, _1 = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, k1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, $1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, S1 = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, E1 = { style: { display: "flex", "align-items": "center", gap: "10px" } }, C1 = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, A1 = ["src", "onError"], M1 = { style: { "min-width": "0", flex: "1 1 auto" } }, T1 = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, z1 = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, N1 = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, I1 = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, O1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, R1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    const t = j(() => {
      var p, d;
      return s1((d = (p = $.state) == null ? void 0 : p.profile) == null ? void 0 : d.contacts);
    }), n = j(() => {
      var p, d;
      return r1((d = (p = $.state) == null ? void 0 : p.profile) == null ? void 0 : d.groups);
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
    }), (p, d) => (y(), b("div", i1, [
      c("div", a1, [
        c("div", l1, [
          d[1] || (d[1] = c("span", null, "角色卡联系人", -1)),
          c("span", null, "联系人 " + A(t.value.length) + " · 群聊 " + A(n.value.length), 1)
        ]),
        i.value ? (y(), b("section", c1, [
          c("span", f1, [
            i.value.avatar && !s.value[i.value.key] ? (y(), b("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: d[0] || (d[0] = (h) => a(i.value.key))
            }, null, 40, p1)) : (y(), b("span", {
              key: 1,
              style: ze([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, A(i.value.initial), 5))
          ]),
          c("div", d1, [
            d[2] || (d[2] = c("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            c("div", u1, A(i.value.displayName), 1),
            d[3] || (d[3] = c("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          c("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : J("", !0),
        c("div", h1, [
          d[4] || (d[4] = c("span", null, "联系人", -1)),
          c("span", null, A(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (y(), b("div", g1, [
          (y(!0), b(V, null, Ae(t.value, (h) => (y(), b("button", {
            key: h.key,
            type: "button",
            "aria-pressed": r.value === h.key,
            "aria-label": `${h.displayName}：查看通话提示`,
            style: ze([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === h.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (g) => l(h)
          }, [
            c("span", m1, [
              h.avatar && !s.value[h.key] ? (y(), b("img", {
                key: 0,
                src: h.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (g) => a(h.key)
              }, null, 40, y1)) : (y(), b("span", {
                key: 1,
                style: ze([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, A(h.initial), 5))
            ]),
            c("span", b1, [
              c("span", v1, A(h.displayName), 1),
              h.meta ? (y(), b("span", w1, A(h.meta), 1)) : J("", !0)
            ]),
            d[5] || (d[5] = c("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, x1))), 128))
        ])) : (y(), b("div", _1, [
          d[6] || (d[6] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          d[7] || (d[7] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          c("div", k1, A(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        c("div", $1, [
          d[8] || (d[8] = c("span", null, "群聊", -1)),
          c("span", null, A(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (y(), b("div", S1, [
          (y(!0), b(V, null, Ae(n.value, (h) => (y(), b("article", {
            key: h.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", E1, [
              c("span", C1, [
                h.avatar && !s.value[h.key] ? (y(), b("img", {
                  key: 0,
                  src: h.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (g) => a(h.key)
                }, null, 40, A1)) : (y(), b("span", {
                  key: 1,
                  style: ze([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, A(h.initial), 5))
              ]),
              c("div", M1, [
                c("div", T1, A(h.name), 1),
                h.description ? (y(), b("div", z1, A(h.description), 1)) : J("", !0)
              ]),
              d[9] || (d[9] = c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            h.members.length > 0 ? (y(), b("div", N1, [
              d[10] || (d[10] = c("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              zt(" " + A(h.members.join("、")), 1)
            ])) : J("", !0)
          ]))), 128))
        ])) : (y(), b("div", I1, [
          d[11] || (d[11] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          d[12] || (d[12] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          c("div", O1, A(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        d[13] || (d[13] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), j1 = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: R1
}, P1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, D1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", P1, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), F1 = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: D1
}, L1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, H1 = /* @__PURE__ */ he({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", L1, [...n[0] || (n[0] = [
      Pe('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), B1 = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: H1
}, V1 = "0.1.1", U1 = {
  version: V1
}, yi = U1.version, q1 = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, Y1 = { class: "old-header settings-header" }, K1 = { class: "settings-scroll" }, G1 = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, W1 = { class: "settings-card" }, J1 = ["data-stat-key"], X1 = { class: "settings-row-text" }, Q1 = { class: "settings-row-title" }, Z1 = { class: "settings-row-sub" }, ex = {
  class: "settings-section",
  "aria-label": "模块开关"
}, tx = { class: "settings-section-title" }, nx = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, ox = ["data-module-id"], sx = { class: "settings-row-text" }, rx = { class: "settings-row-title" }, ix = { class: "toggle-switch" }, ax = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], lx = { class: "settings-footer" }, cx = ["data-version"], fx = /* @__PURE__ */ he({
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
      (!f.settings || typeof f.settings != "object") && (f.settings = { enabledModules: {} }), (!f.settings.enabledModules || typeof f.settings.enabledModules != "object") && (f.settings.enabledModules = {}), f.settings.enabledModules[a] = d, Ln();
    }
    return (a, l) => (y(), b("div", q1, [
      c("header", Y1, [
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
      c("div", K1, [
        c("section", G1, [
          c("div", W1, [
            (y(!0), b(V, null, Ae(s.value.profileRows, (f) => (y(), b("div", {
              key: f.key,
              class: "settings-row",
              "data-stat-key": f.key
            }, [
              c("span", {
                class: _e(["settings-row-icon", "settings-row-icon--" + f.tone]),
                "aria-hidden": "true"
              }, A(f.icon), 3),
              c("span", X1, [
                c("span", Q1, A(f.title), 1),
                c("span", Z1, A(f.sub), 1)
              ])
            ], 8, J1))), 128))
          ]),
          l[4] || (l[4] = c("p", { class: "settings-tip" }, "以上为角色卡内置角色 / 头像 / 背景 / 字体 / 音乐 / 表情包素材的只读统计，不在这里修改。", -1))
        ]),
        c("section", ex, [
          c("h3", tx, [
            l[5] || (l[5] = zt("模块开关 ", -1)),
            c("small", null, "已开启 " + A(n.value) + " / " + A(oe(Mn).length), 1)
          ]),
          c("div", nx, [
            (y(!0), b(V, null, Ae(oe(Mn), (f) => (y(), b("label", {
              key: f.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": f.id
            }, [
              c("span", {
                class: _e(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + f.order % 5]),
                "aria-hidden": "true"
              }, A(f.icon), 3),
              c("span", sx, [
                c("span", rx, A(f.title), 1),
                l[6] || (l[6] = c("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              c("span", ix, [
                c("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + f.id,
                  "data-module-id": f.id,
                  checked: r(f.id),
                  "aria-label": "在首页显示" + f.title,
                  onChange: (p) => i(f.id, p)
                }, null, 40, ax),
                l[7] || (l[7] = c("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  c("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, ox))), 128))
          ]),
          l[8] || (l[8] = c("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        c("footer", lx, [
          c("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": oe(yi)
          }, "小手机 " + A(oe(yi)), 9, cx),
          l[9] || (l[9] = c("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), px = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: fx,
  chrome: "none"
}, bi = {
  messages: Bu,
  forum: qu,
  dynamic: Gu,
  map: hh,
  music: jh,
  live: Fh,
  camera: Bh,
  calendar: qh,
  diary: Gh,
  utility: Xh,
  "message-manager": Sg,
  prompts: t1,
  phone: j1,
  email: F1,
  browser: B1,
  settings: px
};
function vi(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function dx(e, t) {
  if (vi(t)) {
    const n = t;
    return vi(n.component) ? n.component : t;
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
    component: dx(e.id, bi[e.id]),
    chrome: (t = bi[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), ux = ["width", "height"], hx = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, gx = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, xx = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, mx = {
  key: 16,
  x: "4",
  y: "4",
  width: "16",
  height: "16",
  rx: "4"
}, wi = /* @__PURE__ */ he({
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
      ], 64)) : e.id === "map" ? (y(), b("path", hx)) : e.id === "music" ? (y(), b("path", gx)) : e.id === "live" ? (y(), b(V, { key: 5 }, [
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
        s[16] || (s[16] = Pe('<rect x="3" y="4.6" width="18" height="16.4" rx="2.4"></rect><path d="M7 2.4v4.2M17 2.4v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"></path><rect x="5.6" y="7.4" width="12.8" height="3.1" rx="1" fill="rgba(0,0,0,.32)"></rect><g fill="rgba(0,0,0,.32)"><rect x="6.4" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="15" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="6.4" y="16.1" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="16.1" width="2.6" height="2.4" rx=".5"></rect></g>', 4))
      ], 64)) : e.id === "diary" ? (y(), b(V, { key: 8 }, [
        s[17] || (s[17] = Pe('<path d="M5 3.2h12.2A1.8 1.8 0 0 1 19 5v15.8H6.8A1.8 1.8 0 0 1 5 19z"></path><path d="M3.8 4.4h1.6v16h-1.6z" fill="rgba(0,0,0,.28)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.1" y="7.6" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="10.7" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="13.8" width="5.6" height="1.4" rx=".7"></rect></g>', 3))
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
        s[25] || (s[25] = Pe('<path d="M6 2.6h8.1l4.9 4.9v13.9H6z"></path><path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.6" y="11.2" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="14.4" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "phone" ? (y(), b("path", xx)) : e.id === "email" ? (y(), b(V, { key: 13 }, [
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
      ], 64)) : (y(), b("rect", mx))
    ], 8, ux));
  }
});
function yl() {
  const e = /* @__PURE__ */ we(/* @__PURE__ */ new Date());
  let t = null;
  return Po(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), Vn(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function bl(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const yx = { class: "home-scroll" }, bx = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, vx = { class: "home-widget home-widget--clock" }, wx = { class: "widget-clock-time" }, _x = { class: "widget-clock-date" }, kx = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, $x = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], Sx = { class: "app-icon" }, Ex = ["aria-label"], Cx = { class: "app-title sp-app-title" }, Ax = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, Mx = { class: "home-bottom" }, Tx = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, zx = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], Nx = { class: "app-icon" }, Ix = ["aria-label"], Ox = { class: "app-title sp-app-title" }, Rx = /* @__PURE__ */ he({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = yl(), o = j(() => bl(n.value)), s = j(() => {
      const h = n.value;
      return `${h.getFullYear()}年${h.getMonth() + 1}月${h.getDate()}日`;
    }), r = j(() => {
      var g, m;
      const h = ((m = (g = $.state) == null ? void 0 : g.settings) == null ? void 0 : m.enabledModules) ?? {};
      return [...ml].filter((w) => h[w.id] !== !1).sort((w, E) => w.order - E.order);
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
      style: ze(d.value)
    }, [
      c("div", yx, [
        c("div", bx, [
          c("div", vx, [
            c("div", wx, A(o.value), 1),
            c("div", _x, A(s.value), 1)
          ]),
          g[2] || (g[2] = c("div", { class: "home-widget home-widget--weather" }, [
            c("div", { class: "widget-weather-temp" }, "20°C"),
            c("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (y(), b("div", kx, [
          (y(!0), b(V, null, Ae(i.value, (m) => (y(), b("button", {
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
            c("span", Sx, [
              ye(wi, {
                id: m.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            m.id === "messages" && f.value > 0 ? (y(), b("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, A(f.value > 99 ? "99+" : f.value), 9, Ex)) : J("", !0),
            c("span", Cx, A(m.title), 1)
          ], 8, $x))), 128))
        ])) : (y(), b("div", Ax, [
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
      c("div", Mx, [
        l.value ? (y(), b("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: g[1] || (g[1] = (m) => oe(eo)("settings"))
        }, "⚙ 重新打开设置")) : J("", !0),
        a.value.length > 0 ? (y(), b("nav", Tx, [
          (y(!0), b(V, null, Ae(a.value, (m) => (y(), b("button", {
            key: m.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (w) => oe(eo)(m.id)
          }, [
            c("span", Nx, [
              ye(wi, {
                id: m.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            m.id === "messages" && f.value > 0 ? (y(), b("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, A(f.value > 99 ? "99+" : f.value), 9, Ix)) : J("", !0),
            c("span", Ox, A(m.title), 1)
          ], 8, zx))), 128))
        ])) : J("", !0),
        g[6] || (g[6] = c("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), jx = ["data-module-id"], Px = {
  key: 0,
  class: "old-header module-header"
}, Dx = { class: "header-title sp-module-title-text" }, Fx = ["data-module-id"], Lx = /* @__PURE__ */ he({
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
      e.module.chrome !== "none" ? (y(), b("header", Px, [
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
        c("h1", Dx, A(e.module.title), 1),
        n[2] || (n[2] = c("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : J("", !0),
      c("div", {
        class: _e(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (y(), Ot(Tc(e.module.component), {
          key: e.module.id
        }))
      ], 10, Fx)
    ], 10, jx));
  }
}), Hx = { class: "phone-container" }, Bx = { class: "phone-frame" }, Vx = { class: "phone-screen sp-screen" }, Ux = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, qx = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, Yx = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, Kx = { class: "sp-banner-text" }, Gx = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, Wx = { class: "sp-banner-text" }, Jx = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, Xx = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, Qx = /* @__PURE__ */ he({
  __name: "PhoneShell",
  setup(e) {
    const t = yl(), n = j(() => bl(t.value)), o = j(() => {
      if (!$.state) return null;
      const h = $.activeModule;
      return h ? ml.find((g) => g.id === h) ?? null : null;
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
    Vn(() => {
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
      style: ze(d.value)
    }, [
      c("div", Hx, [
        c("div", Bx, [
          g[6] || (g[6] = c("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            c("span", { class: "phone-speaker" }),
            c("span", { class: "phone-camera" })
          ], -1)),
          c("div", Vx, [
            c("header", Ux, [
              c("span", qx, A(n.value), 1),
              g[1] || (g[1] = Pe('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            oe($).error ? (y(), b("div", Yx, [
              g[2] || (g[2] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              c("span", Kx, A(oe($).error), 1)
            ])) : J("", !0),
            oe($).saveError ? (y(), b("div", Gx, [
              g[3] || (g[3] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              c("span", Wx, "保存失败：" + A(oe($).saveError), 1)
            ])) : J("", !0),
            c("div", {
              class: _e(["sp-body", { "sp-body--own-chrome": s.value }])
            }, [
              o.value ? (y(), Ot(Lx, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : oe($).state ? (y(), Ot(Rx, { key: 1 })) : oe($).ready ? (y(), b("div", Xx, [...g[5] || (g[5] = [
                c("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                c("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (y(), b("div", Jx, [...g[4] || (g[4] = [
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
        (...m) => oe(Xr) && oe(Xr)(...m))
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
}), Zx = /* @__PURE__ */ he({
  __name: "App",
  setup(e) {
    return Ue(
      () => $.state,
      (t, n) => {
        t !== n && Xa();
      }
    ), (t, n) => oe($).visible ? (y(), Ot(Qx, { key: 0 })) : (y(), Ot(xd, { key: 1 }));
  }
}), em = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.sp-fab-badge{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff3b30;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #b41e1466}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-badge{position:absolute;top:-4px;left:calc(50% + 13px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 1px 4px #b41e1466;pointer-events:none;z-index:2}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .conv-unread-badge{position:absolute;right:12px;bottom:12px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#5b7cfa;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #4664e659}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-status--sent{color:#1f9d55}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-status--sent{color:#15803d}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', tm = "phone_chat_custom_css", Fs = "smallphone-legacy-font", Ls = "smallphone-legacy-chat-css", _i = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let co = "", fo = "", vl = [];
function nm() {
  var i;
  if (typeof document > "u") return;
  const e = $.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, s = (o == null ? void 0 : o.url) ?? "";
  let r = document.getElementById(Fs);
  if (s === "") {
    r && r.remove(), co = "", document.documentElement.style.setProperty("--phone-user-font", _i);
    return;
  }
  (co !== s || r === null) && (r == null || r.remove(), r = document.createElement("link"), r.id = Fs, r.rel = "stylesheet", r.href = s, r.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(r), co = s), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${_i}`);
}
function om() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(tm);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(Ls);
  if (e.trim() === "") {
    t && t.remove(), fo = "";
    return;
  }
  fo === e && t || (t || (t = document.createElement("style"), t.id = Ls, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, fo = e);
}
function Co() {
  try {
    nm(), om();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function ki() {
  Hs(), Co();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      vl.push(Gt(e, () => Co()));
    } catch {
    }
  return Hs;
}
function Hs() {
  var e, t;
  for (const n of vl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Fs)) == null || e.remove(), (t = document.getElementById(Ls)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), co = "", fo = "");
}
const $i = "smallphone-root", sm = 100, nn = globalThis;
let qt = !1, Bs = null;
function rm(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function im() {
  for (; !qt; ) {
    if (sr()) return !0;
    await rm(sm);
  }
  return !1;
}
async function am() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function dr() {
  if (qt) return;
  qt = !0, typeof window < "u" && window.removeEventListener("pagehide", wl);
  const e = Bs;
  Bs = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  nn.__smallphone2Dispose === dr && delete nn.__smallphone2Dispose;
}
function wl() {
  dr();
}
async function lm() {
  var d;
  if (await am(), !await im() || qt || typeof document > "u" || !document.body) return;
  (d = document.getElementById($i)) == null || d.remove();
  const t = document.createElement("div");
  t.id = $i, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = em, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const s = Kf(Zx);
  s.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, s.mount(o);
  let r = null, i = null, a = null, l = null;
  const f = [], p = () => {
    if (qt) return;
    const h = () => {
      var E;
      if (qt) return;
      const g = Fn(), m = (g == null ? void 0 : g.avatar) ?? null, w = ((E = $.character) == null ? void 0 : E.avatar) ?? null;
      m !== w && qa(g).then(() => {
        qt || Ss();
      }).catch((P) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", P);
      });
    };
    for (const g of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(Gt(g, h));
      } catch (m) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${g}：`, m);
      }
    Ss(), r = td();
    try {
      a = dl();
    } catch (g) {
      console.warn("[小手机] 安装提示词注入失败：", g);
    }
  };
  i = ud(), Ua().then(() => {
    ki(), Co(), l = Ue(
      () => {
        var h, g;
        return [$.state, (g = (h = $.state) == null ? void 0 : h.profile.user) == null ? void 0 : g.font];
      },
      () => Co(),
      { flush: "post" }
    ), p();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h);
    try {
      ki();
    } catch {
    }
    p();
  }), Bs = () => {
    r == null || r(), r = null, i == null || i(), i = null, l == null || l(), l = null;
    try {
      Ds(), a = null;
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
      Ho();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    vp();
    try {
      Hs();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var Si;
if (typeof document < "u" && typeof window < "u") {
  try {
    (Si = nn.__smallphone2Dispose) == null || Si.call(nn);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  nn.__smallphone2Dispose = dr, window.addEventListener("pagehide", wl), lm();
}
