const an = globalThis;
typeof an.process > "u" ? an.process = { env: { NODE_ENV: "production" } } : an.process.env === void 0 ? an.process.env = { NODE_ENV: "production" } : an.process.env.NODE_ENV === void 0 && (an.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function tr(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ge = {}, Gt = [], xt = () => {
}, Hi = () => !1, Fo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Lo = (e) => e.startsWith("onUpdate:"), Ae = Object.assign, nr = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Vl = Object.prototype.hasOwnProperty, ne = (e, t) => Vl.call(e, t), W = Array.isArray, Rt = (e) => bn(e) === "[object Map]", hn = (e) => bn(e) === "[object Set]", Mr = (e) => bn(e) === "[object Date]", X = (e) => typeof e == "function", we = (e) => typeof e == "string", yt = (e) => typeof e == "symbol", ce = (e) => e !== null && typeof e == "object", Bi = (e) => (ce(e) || X(e)) && X(e.then) && X(e.catch), Vi = Object.prototype.toString, bn = (e) => Vi.call(e), Ul = (e) => bn(e).slice(8, -1), Ui = (e) => bn(e) === "[object Object]", or = (e) => we(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, En = /* @__PURE__ */ tr(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Yl = 1e4, Ho = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > Yl && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, ql = /-\w/g, Fe = /* @__PURE__ */ Ho((e) => e.replace(ql, (t) => t.slice(1).toUpperCase())), Kl = /\B([A-Z])/g, sn = /* @__PURE__ */ Ho(
  (e) => e.replace(Kl, "-$1").toLowerCase()
), Bo = /* @__PURE__ */ Ho((e) => e.charAt(0).toUpperCase() + e.slice(1)), Zo = /* @__PURE__ */ Ho((e) => e ? `on${Bo(e)}` : ""), mt = (e, t) => !Object.is(e, t), po = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Yi = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, sr = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Tr;
const Vo = () => Tr || (Tr = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function ye(e) {
  if (W(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = we(o) ? Xl(o) : ye(o);
      if (s)
        for (const r in s)
          t[r] = s[r];
    }
    return t;
  } else if (we(e) || ce(e))
    return e;
}
const Wl = /;(?![^(]*\))/g, Gl = /:([^]+)/, Jl = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Xl(e) {
  const t = {};
  return e.replace(Jl, (n) => n.startsWith("/*") ? "" : n).split(Wl).forEach((n) => {
    if (n) {
      const o = n.split(Gl);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function Ce(e) {
  let t = "";
  if (we(e))
    t = e;
  else if (W(e))
    for (let n = 0; n < e.length; n++) {
      const o = Ce(e[n]);
      o && (t += o + " ");
    }
  else if (ce(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const Ql = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Zl = /* @__PURE__ */ tr(Ql);
function qi(e) {
  return !!e || e === "";
}
function ec(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = vn(e[s], t[s], n);
  return o;
}
function zr(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), s = new Uint8Array(o.length);
  for (const r of e) {
    let i = -1;
    for (let a = 0; a < o.length; a++)
      if (!s[a] && vn(r, o[a], n)) {
        i = a;
        break;
      }
    if (i < 0) return !1;
    s[i] = 1;
  }
  return !0;
}
function tc(e, t, n) {
  let o = Rt(e), s = Rt(t);
  if (o || s || (o = hn(e), s = hn(t), o || s))
    return o && s ? zr(e, t, n) : !1;
  const r = Object.keys(e).length, i = Object.keys(t).length;
  if (r !== i)
    return !1;
  for (const a in e) {
    const c = ne(e, a), f = ne(t, a);
    if (c && !f || !c && f || !vn(e[a], t[a], n))
      return !1;
  }
  return Ir(e) === Ir(t);
}
function Nr(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [s, r] = n;
  if (s.has(e) || r.has(t))
    return s.get(e) === t && r.get(t) === e;
  s.set(e, t), r.set(t, e);
  const i = o(e, t, n);
  return s.delete(e), r.delete(t), i;
}
function vn(e, t, n) {
  if (e === t) return !0;
  let o = Mr(e), s = Mr(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = yt(e), s = yt(t), o || s ? e === t : (o = W(e), s = W(t), o || s ? o && s ? Nr(e, t, n, ec) : !1 : (o = ce(e), s = ce(t), o || s ? !o || !s ? !1 : Nr(e, t, n, tc) : String(e) === String(t))));
}
function Ki(e, t) {
  return e.findIndex((n) => vn(n, t));
}
function Ir(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? bn(e) : String(e);
}
const Wi = (e) => !!(e && e.__v_isRef === !0), S = (e) => we(e) ? e : e == null ? "" : W(e) || ce(e) && (e.toString === Vi || !X(e.toString)) ? Wi(e) ? S(e.value) : JSON.stringify(e, Gi, 2) : String(e), Gi = (e, t) => Wi(t) ? Gi(e, t.value) : Rt(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], r) => (n[es(o, r) + " =>"] = s, n),
    {}
  )
} : hn(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => es(n))
} : yt(t) ? es(t) : ce(t) && !W(t) && !Ui(t) ? String(t) : t, es = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    yt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Se;
class Ji {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && Se && (Se.active ? (this.parent = Se, this.index = (Se.scopes || (Se.scopes = [])).push(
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
      const n = Se;
      try {
        return Se = this, t();
      } finally {
        Se = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = Se, Se = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if (Se === this)
        Se = this.prevScope;
      else {
        let t = Se;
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
function Xi() {
  return Se;
}
function nc(e, t = !1) {
  Se && (Se.active ? Se.cleanups.push(e) : e());
}
let me;
const ts = /* @__PURE__ */ new WeakSet();
class Qi {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Se && (Se.active ? Se.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, ts.has(this) && (ts.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || ea(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Or(this), ta(this);
    const t = me, n = st;
    me = this, st = !0;
    try {
      return this.fn();
    } finally {
      na(this), me = t, st = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        ar(t);
      this.deps = this.depsTail = void 0, Or(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? ts.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    xs(this) && this.run();
  }
  get dirty() {
    return xs(this);
  }
}
let Zi = 0, Mn, Tn;
function ea(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Tn, Tn = e;
    return;
  }
  e.next = Mn, Mn = e;
}
function rr() {
  Zi++;
}
function ir() {
  if (--Zi > 0)
    return;
  if (Tn) {
    let t = Tn;
    for (Tn = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Mn; ) {
    let t = Mn;
    for (Mn = void 0; t; ) {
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
function ta(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function na(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), ar(o), oc(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function xs(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (oa(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function oa(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Hn) || (e.globalVersion = Hn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !xs(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = me, o = st;
  me = e, st = !0;
  try {
    ta(e);
    const s = e.fn(e._value);
    (t.version === 0 || mt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    me = n, st = o, na(e), e.flags &= -3;
  }
}
function ar(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let r = n.computed.deps; r; r = r.nextDep)
      ar(r, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function oc(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let st = !0;
const sa = [];
function bt() {
  sa.push(st), st = !1;
}
function vt() {
  const e = sa.pop();
  st = e === void 0 ? !0 : e;
}
function Or(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = me;
    me = void 0;
    try {
      t();
    } finally {
      me = n;
    }
  }
}
let Hn = 0;
class sc {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class lr {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!me || !st || me === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== me)
      n = this.activeLink = new sc(me, this), me.deps ? (n.prevDep = me.depsTail, me.depsTail.nextDep = n, me.depsTail = n) : me.deps = me.depsTail = n, ra(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = me.depsTail, n.nextDep = void 0, me.depsTail.nextDep = n, me.depsTail = n, me.deps === n && (me.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, Hn++, this.notify(t);
  }
  notify(t) {
    rr();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      ir();
    }
  }
}
function ra(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        ra(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const ys = /* @__PURE__ */ new WeakMap(), Zt = /* @__PURE__ */ Symbol(
  ""
), bs = /* @__PURE__ */ Symbol(
  ""
), gn = /* @__PURE__ */ Symbol(
  ""
);
function Ne(e, t, n) {
  if (st && me) {
    let o = ys.get(e);
    o || ys.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new lr()), s.map = o, s.key = n), s.track();
  }
}
function Ct(e, t, n, o, s, r) {
  const i = ys.get(e);
  if (!i) {
    Hn++;
    return;
  }
  const a = (c) => {
    c && c.trigger();
  };
  if (rr(), t === "clear")
    i.forEach(a);
  else {
    const c = W(e), f = c && or(n);
    if (c && n === "length") {
      const d = Number(o);
      i.forEach((u, p) => {
        (p === "length" || p === gn || !yt(p) && p >= d) && a(u);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), f && a(i.get(gn)), t) {
        case "add":
          c ? f && a(i.get("length")) : (a(i.get(Zt)), Rt(e) && a(i.get(bs)));
          break;
        case "delete":
          c || (a(i.get(Zt)), Rt(e) && a(i.get(bs)));
          break;
        case "set":
          Rt(e) && a(i.get(Zt));
          break;
      }
  }
  ir();
}
function ln(e) {
  const t = /* @__PURE__ */ ee(e);
  return t === e || (Ne(t, "iterate", gn), /* @__PURE__ */ Xe(e)) ? t : /* @__PURE__ */ rt(e) ? /* @__PURE__ */ Mt(e) ? t.map((n) => Dt(Ze(n))) : t.map(Dt) : t.map(Ze);
}
function Uo(e) {
  return Ne(e = /* @__PURE__ */ ee(e), "iterate", gn), e;
}
const rc = (e) => Dt(Ze(e));
function St(e) {
  return /* @__PURE__ */ rt(e) ? /* @__PURE__ */ Mt(e) ? rc : Dt : Ze;
}
const ic = {
  __proto__: null,
  [Symbol.iterator]() {
    return ns(this, Symbol.iterator, St(this));
  },
  concat(...e) {
    return ln(this).concat(
      ...e.map((t) => W(t) ? ln(t) : t)
    );
  },
  entries() {
    const e = St(this);
    return ns(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return kt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return kt(
      this,
      "filter",
      e,
      t,
      (n) => n.map(St(this)),
      arguments
    );
  },
  find(e, t) {
    return kt(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => St(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return kt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return kt(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => St(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return kt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return kt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return os(this, "includes", e);
  },
  indexOf(...e) {
    return os(this, "indexOf", e);
  },
  join(e) {
    return ln(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return os(this, "lastIndexOf", e);
  },
  map(e, t) {
    return kt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return kn(this, "pop");
  },
  push(...e) {
    return kn(this, "push", e);
  },
  reduce(e, ...t) {
    return jr(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return jr(this, "reduceRight", e, t);
  },
  shift() {
    return kn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return kt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return kn(this, "splice", e);
  },
  toReversed() {
    return ln(this).toReversed();
  },
  toSorted(e) {
    return ln(this).toSorted(e);
  },
  toSpliced(...e) {
    return ln(this).toSpliced(...e);
  },
  unshift(...e) {
    return kn(this, "unshift", e);
  },
  values() {
    return ns(this, "values", St(this));
  }
};
function ns(e, t, n) {
  const o = Uo(e), s = o[t], r = s.call(o);
  if (o !== e && !/* @__PURE__ */ Xe(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(r));
      return i.next = () => Rr(r.next(), n), s !== ia[t] && Object.defineProperties(i, {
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
    r._next = r.next, r.next = () => Rr(r._next(), n);
  }
  return r;
}
function Rr(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const ia = Array.prototype;
function kt(e, t, n, o, s, r) {
  const i = Uo(e), a = i !== e && !/* @__PURE__ */ Xe(e), c = i[t];
  if (c !== ia[t]) {
    const u = c.apply(e, r);
    return a ? Ze(u) : u;
  }
  let f = n;
  if (i !== e)
    if (a) {
      const u = St(e);
      f = function(p, g) {
        return n.call(this, u(p), g, e);
      };
    } else n.length > 2 && (f = function(u, p) {
      return n.call(this, u, p, e);
    });
  const d = c.call(i, f, o);
  return a && s ? s(d) : d;
}
function jr(e, t, n, o) {
  const s = Uo(e), r = s !== e && !/* @__PURE__ */ Xe(e);
  let i = n, a = !1;
  if (s !== e)
    if (r) {
      const f = St(e);
      a = o.length === 0, i = function(d, u, p) {
        return a && (a = !1, d = f(d)), n.call(this, d, f(u), p, e);
      };
    } else n.length > 3 && (i = function(f, d, u) {
      return n.call(this, f, d, u, e);
    });
  const c = s[t](i, ...o);
  return a ? St(e)(c) : c;
}
function os(e, t, n) {
  const o = /* @__PURE__ */ ee(e);
  Ne(o, "iterate", gn);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ dr(n[0]) ? (n[0] = /* @__PURE__ */ ee(n[0]), o[t](...n)) : s;
}
function kn(e, t, n = []) {
  bt(), rr();
  const o = (/* @__PURE__ */ ee(e))[t].apply(e, n);
  return ir(), vt(), o;
}
const ac = /* @__PURE__ */ tr("__proto__,__v_isRef,__isVue"), aa = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(yt)
);
function lc(e) {
  yt(e) || (e = String(e));
  const t = /* @__PURE__ */ ee(this);
  return Ne(t, "has", e), t.hasOwnProperty(e);
}
class la {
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
      return o === (s ? r ? yc : pa : r ? da : fa).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = W(t);
    if (!s) {
      let c;
      if (i && (c = ic[n]))
        return c;
      if (n === "hasOwnProperty")
        return lc;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Ie(t) ? t : o
    );
    if ((yt(n) ? aa.has(n) : ac(n)) || (s || Ne(t, "get", n), r))
      return a;
    if (/* @__PURE__ */ Ie(a)) {
      const c = i && or(n) ? a : a.value;
      return s && ce(c) ? /* @__PURE__ */ ws(c) : c;
    }
    return ce(a) ? s ? /* @__PURE__ */ ws(a) : /* @__PURE__ */ Gn(a) : a;
  }
}
class ca extends la {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let r = t[n];
    const i = W(t) && or(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ rt(r);
      if (!/* @__PURE__ */ Xe(o) && !/* @__PURE__ */ rt(o) && (r = /* @__PURE__ */ ee(r), o = /* @__PURE__ */ ee(o)), !i && /* @__PURE__ */ Ie(r) && !/* @__PURE__ */ Ie(o))
        return f || (r.value = o), !0;
    }
    const a = i ? Number(n) < t.length : ne(t, n), c = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ Ie(t) ? t : s
    );
    return t === /* @__PURE__ */ ee(s) && c && (a ? mt(o, r) && Ct(t, "set", n, o) : Ct(t, "add", n, o)), c;
  }
  deleteProperty(t, n) {
    const o = ne(t, n);
    t[n];
    const s = Reflect.deleteProperty(t, n);
    return s && o && Ct(t, "delete", n, void 0), s;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!yt(n) || !aa.has(n)) && Ne(t, "has", n), o;
  }
  ownKeys(t) {
    return Ne(
      t,
      "iterate",
      W(t) ? "length" : Zt
    ), Reflect.ownKeys(t);
  }
}
class cc extends la {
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
const fc = /* @__PURE__ */ new ca(), dc = /* @__PURE__ */ new cc(), pc = /* @__PURE__ */ new ca(!0);
const vs = (e) => e, oo = (e) => Reflect.getPrototypeOf(e);
function uc(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, r = /* @__PURE__ */ ee(s), i = Rt(r), a = e === "entries" || e === Symbol.iterator && i, c = e === "keys" && i, f = s[e](...o), d = n ? vs : t ? Dt : Ze;
    return !t && Ne(
      r,
      "iterate",
      c ? bs : Zt
    ), Ae(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: u, done: p } = f.next();
          return p ? { value: u, done: p } : {
            value: a ? [d(u[0]), d(u[1])] : d(u),
            done: p
          };
        }
      }
    );
  };
}
function so(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function hc(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ ee(r), a = /* @__PURE__ */ ee(s);
      e || (mt(s, a) && Ne(i, "get", s), Ne(i, "get", a));
      const { has: c } = oo(i), f = t ? vs : e ? Dt : Ze;
      if (c.call(i, s))
        return f(r.get(s));
      if (c.call(i, a))
        return f(r.get(a));
      r !== i && r.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && Ne(/* @__PURE__ */ ee(s), "iterate", Zt), s.size;
    },
    has(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ ee(r), a = /* @__PURE__ */ ee(s);
      return e || (mt(s, a) && Ne(i, "has", s), Ne(i, "has", a)), s === a ? r.has(s) : r.has(s) || r.has(a);
    },
    forEach(s, r) {
      const i = this, a = i.__v_raw, c = /* @__PURE__ */ ee(a), f = t ? vs : e ? Dt : Ze;
      return !e && Ne(c, "iterate", Zt), a.forEach((d, u) => s.call(r, f(d), f(u), i));
    }
  };
  return Ae(
    n,
    e ? {
      add: so("add"),
      set: so("set"),
      delete: so("delete"),
      clear: so("clear")
    } : {
      add(s) {
        const r = /* @__PURE__ */ ee(this), i = oo(r), a = /* @__PURE__ */ ee(s), c = !t && !/* @__PURE__ */ Xe(s) && !/* @__PURE__ */ rt(s) ? a : s;
        return i.has.call(r, c) || mt(s, c) && i.has.call(r, s) || mt(a, c) && i.has.call(r, a) || (r.add(c), Ct(r, "add", c, c)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ Xe(r) && !/* @__PURE__ */ rt(r) && (r = /* @__PURE__ */ ee(r));
        const i = /* @__PURE__ */ ee(this), { has: a, get: c } = oo(i);
        let f = a.call(i, s);
        f || (s = /* @__PURE__ */ ee(s), f = a.call(i, s));
        const d = c.call(i, s);
        return i.set(s, r), f ? mt(r, d) && Ct(i, "set", s, r) : Ct(i, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ ee(this), { has: i, get: a } = oo(r);
        let c = i.call(r, s);
        c || (s = /* @__PURE__ */ ee(s), c = i.call(r, s)), a && a.call(r, s);
        const f = r.delete(s);
        return c && Ct(r, "delete", s, void 0), f;
      },
      clear() {
        const s = /* @__PURE__ */ ee(this), r = s.size !== 0, i = s.clear();
        return r && Ct(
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
    n[s] = uc(s, e, t);
  }), n;
}
function cr(e, t) {
  const n = hc(e, t);
  return (o, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    ne(n, s) && s in o ? n : o,
    s,
    r
  );
}
const gc = {
  get: /* @__PURE__ */ cr(!1, !1)
}, mc = {
  get: /* @__PURE__ */ cr(!1, !0)
}, xc = {
  get: /* @__PURE__ */ cr(!0, !1)
};
const fa = /* @__PURE__ */ new WeakMap(), da = /* @__PURE__ */ new WeakMap(), pa = /* @__PURE__ */ new WeakMap(), yc = /* @__PURE__ */ new WeakMap();
function bc(e) {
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
function Gn(e) {
  return /* @__PURE__ */ rt(e) ? e : fr(
    e,
    !1,
    fc,
    gc,
    fa
  );
}
// @__NO_SIDE_EFFECTS__
function vc(e) {
  return fr(
    e,
    !1,
    pc,
    mc,
    da
  );
}
// @__NO_SIDE_EFFECTS__
function ws(e) {
  return fr(
    e,
    !0,
    dc,
    xc,
    pa
  );
}
function fr(e, t, n, o, s) {
  if (!ce(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = s.get(e);
  if (r)
    return r;
  const i = bc(Ul(e));
  if (i === 0)
    return e;
  const a = new Proxy(
    e,
    i === 2 ? o : n
  );
  return s.set(e, a), a;
}
// @__NO_SIDE_EFFECTS__
function Mt(e) {
  return /* @__PURE__ */ rt(e) ? /* @__PURE__ */ Mt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function rt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Xe(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function dr(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function ee(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ ee(t) : e;
}
function wc(e) {
  return !ne(e, "__v_skip") && Object.isExtensible(e) && Yi(e, "__v_skip", !0), e;
}
const Ze = (e) => ce(e) ? /* @__PURE__ */ Gn(e) : e, Dt = (e) => ce(e) ? /* @__PURE__ */ ws(e) : e;
// @__NO_SIDE_EFFECTS__
function Ie(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function le(e) {
  return _c(e, !1);
}
function _c(e, t) {
  return /* @__PURE__ */ Ie(e) ? e : new kc(e, t);
}
class kc {
  constructor(t, n) {
    this.dep = new lr(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ ee(t), this._value = n ? t : Ze(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Xe(t) || /* @__PURE__ */ rt(t);
    t = o ? t : /* @__PURE__ */ ee(t), mt(t, n) && (this._rawValue = t, this._value = o ? t : Ze(t), this.dep.trigger());
  }
}
function re(e) {
  return /* @__PURE__ */ Ie(e) ? e.value : e;
}
const $c = {
  get: (e, t, n) => t === "__v_raw" ? e : re(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ Ie(s) && !/* @__PURE__ */ Ie(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function ua(e) {
  return /* @__PURE__ */ Mt(e) ? e : new Proxy(e, $c);
}
class Sc {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new lr(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Hn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    me !== this)
      return ea(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return oa(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function Cc(e, t, n = !1) {
  let o, s;
  return X(e) ? o = e : (o = e.get, s = e.set), new Sc(o, s, n);
}
const ro = {}, wo = /* @__PURE__ */ new WeakMap();
let Yt;
function Ac(e, t = !1, n = Yt) {
  if (n) {
    let o = wo.get(n);
    o || wo.set(n, o = []), o.push(e);
  }
}
function Ec(e, t, n = ge) {
  const { immediate: o, deep: s, once: r, scheduler: i, augmentJob: a, call: c, onStop: f } = n, d = (V) => s ? V : /* @__PURE__ */ Xe(V) || s === !1 || s === 0 ? pt(V, 1) : pt(V);
  let u, p, g, m, w = !1, b = !1;
  if (/* @__PURE__ */ Ie(e) ? (p = () => e.value, w = /* @__PURE__ */ Xe(e)) : /* @__PURE__ */ Mt(e) ? (p = () => d(e), w = !0) : W(e) ? (b = !0, w = e.some((V) => /* @__PURE__ */ Mt(V) || /* @__PURE__ */ Xe(V)), p = () => e.map((V) => {
    if (/* @__PURE__ */ Ie(V))
      return V.value;
    if (/* @__PURE__ */ Mt(V))
      return d(V);
    if (X(V))
      return c ? c(V, 2) : V();
  })) : X(e) ? t ? p = c ? () => c(e, 2) : e : p = () => {
    if (g) {
      bt();
      try {
        g();
      } finally {
        vt();
      }
    }
    const V = Yt;
    Yt = u;
    try {
      return c ? c(e, 3, [m]) : e(m);
    } finally {
      Yt = V;
    }
  } : p = xt, t && s) {
    const V = p, F = s === !0 ? 1 / 0 : s;
    p = () => pt(V(), b ? F + 1 : F);
  }
  const k = Xi(), $ = () => {
    u.stop(), k && k.active && nr(k.effects, u);
  };
  let _ = !1;
  if (r && t) {
    const V = t;
    t = (...F) => {
      _ = !0;
      try {
        return V(...F);
      } finally {
        $();
      }
    };
  }
  let B = b ? new Array(e.length).fill(ro) : ro;
  const Q = (V) => {
    if (!(_ || !(u.flags & 1) || !u.dirty && !V))
      if (t) {
        const F = u.run();
        if (V || s || w || (b ? F.some((G, ve) => mt(G, B[ve])) : mt(F, B))) {
          const G = Yt;
          bt();
          try {
            g && g(), Yt = u;
            const ve = [
              F,
              // pass undefined as the old value when it's changed for the first time
              B === ro ? void 0 : b && B[0] === ro ? [] : B,
              m
            ];
            B = F, c ? c(t, 3, ve) : (
              // @ts-expect-error
              t(...ve)
            );
          } finally {
            Yt = G, vt();
          }
        }
      } else
        u.run();
  };
  return a && a(Q), u = new Qi(p), u.scheduler = i ? () => i(Q, !1) : Q, m = (V) => Ac(V, !1, u), g = u.onStop = () => {
    const V = wo.get(u);
    if (V) {
      if (c)
        c(V, 4);
      else
        for (const F of V) F();
      wo.delete(u);
    }
  }, f && (u.onStop = () => {
    g(), f();
  }), t ? o ? Q(!0) : B = u.run() : i ? i(Q.bind(null, !0), !0) : u.run(), $.pause = u.pause.bind(u), $.resume = u.resume.bind(u), $.stop = $, $;
}
function pt(e, t = 1 / 0, n) {
  if (t <= 0 || !ce(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Ie(e))
    pt(e.value, t, n);
  else if (W(e))
    if (/* @__PURE__ */ Mt(e) && !/* @__PURE__ */ rt(e) && !/* @__PURE__ */ Xe(e)) {
      const o = /* @__PURE__ */ ee(e);
      Ne(o, "iterate", gn);
      for (let s = 0; s < o.length; s++) {
        const r = o[s];
        pt(/* @__PURE__ */ Ie(r) ? r : Ze(r), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        pt(e[o], t, n);
  else if (hn(e) || Rt(e))
    e.forEach((o) => {
      pt(o, t, n);
    });
  else if (Ui(e)) {
    for (const s in e)
      pt(e[s], t, n);
    const o = /* @__PURE__ */ ee(e);
    for (const s of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, s) && pt(e[s], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Jn(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (s) {
    Yo(s, t, n);
  }
}
function it(e, t, n, o) {
  if (X(e)) {
    const s = Jn(e, t, n, o);
    return s && Bi(s) && s.catch((r) => {
      Yo(r, t, n, void 0, !0);
    }), s;
  }
  if (W(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(it(e[r], t, n, o));
    return s;
  }
}
function Yo(e, t, n, o = !0, s = !1) {
  const r = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: a } = t && t.appContext.config || ge;
  if (t) {
    let c = t.parent;
    const f = t.proxy, d = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const u = c.ec;
      if (u && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || c.scope.active)) {
        for (let p = 0; p < u.length; p++)
          if (u[p](e, f, d) === !1)
            return;
      }
      c = c.parent;
    }
    if (i) {
      bt(), Jn(i, null, 10, [
        e,
        f,
        d
      ]), vt();
      return;
    }
  }
  Mc(e, n, r, o, a);
}
function Mc(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const De = [];
let ot = -1;
const ut = [];
let Nt = null, cn = 0;
const ha = /* @__PURE__ */ Promise.resolve();
let _o = null;
function fn(e) {
  const t = _o || ha;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Tc(e) {
  let t = ot + 1, n = De.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = De[o], r = Bn(s);
    r < e || r === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function pr(e) {
  if (!(e.flags & 1)) {
    const t = Bn(e), n = De[De.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Bn(n) ? De.push(e) : De.splice(Tc(t), 0, e), e.flags |= 1, ga();
  }
}
function ga() {
  _o || (_o = ha.then(ya));
}
function zc(e) {
  if (!W(e))
    Nt && e.id === -1 ? Nt.splice(cn + 1, 0, e) : e.flags & 1 || (ut.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      ut.push(e[t]);
  ga();
}
function ma(e, t, n, o = ot + 1) {
  for (; o < De.length; o++) {
    const s = De[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      De.splice(o, 1), o = e ? o - 1 : ot, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function xa(e, t, n = 0) {
  if (ut.length) {
    let o = ut, s = 0;
    if (t) {
      o = [];
      for (let i = 0; i < ut.length; i++) {
        const a = ut[i];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? ut[s++] = a : o.push(a);
      }
    }
    const r = [...new Set(o)].sort((i, a) => Bn(i) - Bn(a));
    if (ut.length = s, Nt) {
      for (let i = 0; i < r.length; i++)
        Nt.push(r[i]);
      return;
    }
    for (Nt = r, cn = 0; cn < Nt.length; cn++) {
      const i = Nt[cn];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Nt = null, cn = 0;
  }
}
let ss = !1;
function Nc(e, t) {
  if (ss) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(ut);
  e(), ss = !0;
  try {
    ma(void 0, t), xa(void 0, n, t);
  } finally {
    ss = !1;
  }
}
const Bn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function ya(e) {
  try {
    for (ot = 0; ot < De.length; ot++) {
      const t = De[ot];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Jn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; ot < De.length; ot++) {
      const t = De[ot];
      t && (t.flags &= -2);
    }
    ot = -1, De.length = 0, xa(), _o = null, (De.length || ut.length) && ya();
  }
}
let We = null, ba = null;
function ko(e) {
  const t = We;
  return We = e, ba = e && e.type.__scopeId || null, t;
}
function Ic(e, t = We, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && Ao(-1);
    const r = ko(t), i = en.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let c = en.length; c > i; c--) Ua();
      ko(r), o._d && Ao(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function $o(e, t) {
  if (We === null)
    return e;
  const n = Go(We), o = e.dirs || (e.dirs = []);
  for (let s = 0; s < t.length; s++) {
    const r = t[s];
    let i = r[0];
    const a = r[1], c = r[2], f = r[3] === void 0 ? ge : r[3];
    i && (X(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && pt(a), o.push({
      dir: i,
      instance: n,
      value: a,
      oldValue: void 0,
      arg: c,
      modifiers: f
    }));
  }
  return e;
}
function Bt(e, t, n, o) {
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
    let c = r[a];
    i ? c.oldValue = i[a].value : o === "mounted" && c.oldValue !== void 0 && (c = Ae({}, c, { oldValue: void 0 }));
    let f = c.dir[o];
    f && (bt(), it(f, n, 8, [
      e.el,
      c,
      s,
      t
    ]), vt());
  }
}
function Oc(e, t) {
  if (Oe) {
    let n = Oe.provides;
    const o = Oe.parent && Oe.parent.provides;
    o === n && (n = Oe.provides = Object.create(o)), n[e] = t;
  }
}
function uo(e, t, n = !1) {
  const o = If();
  if (o || pn) {
    let s = pn ? pn._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && X(t) ? t.call(o && o.proxy) : t;
  }
}
const Rc = /* @__PURE__ */ Symbol.for("v-scx"), jc = () => uo(Rc);
function Be(e, t, n) {
  return va(e, t, n);
}
function va(e, t, n = ge) {
  const { immediate: o, deep: s, flush: r, once: i } = n, a = Ae({}, n), c = t && o || !t && r !== "post";
  let f;
  if (Kn) {
    if (r === "sync") {
      const m = jc();
      f = m.__watcherHandles || (m.__watcherHandles = []);
    } else if (!c) {
      const m = () => {
      };
      return m.stop = xt, m.resume = xt, m.pause = xt, m;
    }
  }
  let d = Oe, u;
  if (d && Xi() !== d.scope)
    if (d.scope.active) {
      const m = d.scope.run(() => new Ji());
      m.run(
        () => nc(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              d = null, u && (u.i = null);
            })
          )
        )
      ), a.onStop = () => m.stop();
    } else
      d = null;
  a.call = (m, w, b) => it(m, d, w, b);
  let p = !1;
  r === "post" ? a.scheduler = (m) => {
    m.i = d, je(m, d && d.suspense);
  } : r !== "sync" && (p = !0, a.scheduler = (m, w) => {
    w ? m() : pr(m);
  }), a.augmentJob = (m) => {
    u = m, t && (m.flags |= 4), p && (m.flags |= 2, d && (m.id = d.uid, m.i = d));
  };
  const g = Ec(e, t, a);
  return Kn && (f ? f.push(g) : c && g()), g;
}
function Dc(e, t, n) {
  const o = this.proxy, s = we(e) ? e.includes(".") ? wa(o, e) : () => o[e] : e.bind(o, o);
  let r;
  X(t) ? r = t : (r = t.handler, n = t);
  const i = Zn(this), a = va(s, r.bind(o), n);
  return i(), a;
}
function wa(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const Pc = /* @__PURE__ */ Symbol("_vte"), qo = (e) => e.__isTeleport, rs = /* @__PURE__ */ Symbol("_leaveCb");
function Fc(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== at) {
        t = n;
        break;
      }
  }
  return t;
}
function _a(e) {
  if (!ur(e))
    return qo(e.type) && e.children ? Fc(e.children) : e;
  if (e.component)
    return e.component.subTree;
  const { shapeFlag: t, children: n } = e;
  if (n) {
    if (t & 16)
      return n[0];
    if (t & 32 && X(n.default))
      return n.default();
  }
}
function zn(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    zn(
      qo(n.type) && _a(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && zn(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === P && W(e.children)) {
    const n = za(e.children, !1);
    n && zn(n, t);
  }
}
function _s(e) {
  if (e.component)
    return _s(e.component.subTree);
  if (e.type === P) {
    const t = W(e.children) && za(e.children, !1);
    return t ? _s(t) : void 0;
  }
  if (e.type !== at)
    return e;
}
// @__NO_SIDE_EFFECTS__
function be(e, t) {
  return X(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Ae({ name: e.name }, t, { setup: e })
  ) : e;
}
function ka(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Dr(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const So = /* @__PURE__ */ new WeakMap();
function Nn(e, t, n, o, s = !1) {
  if (W(e)) {
    e.forEach(
      (w, b) => Nn(
        w,
        t && (W(t) ? t[b] : t),
        n,
        o,
        s
      )
    );
    return;
  }
  if (In(o) && !s) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && Nn(e, t, n, o.component.subTree);
    return;
  }
  const r = o.shapeFlag & 4 ? Go(o.component) : o.el, i = s ? null : r, { i: a, r: c } = e, f = t && t.r, d = a.refs === ge ? a.refs = {} : a.refs, u = a.setupState, p = /* @__PURE__ */ ee(u), g = u === ge ? Hi : (w) => Dr(d, w) ? !1 : ne(p, w), m = (w, b) => !(b && Dr(d, b));
  if (f != null && f !== c) {
    if (Pr(t), we(f))
      d[f] = null, g(f) && (u[f] = null);
    else if (/* @__PURE__ */ Ie(f)) {
      const w = t;
      m(f, w.k) && (f.value = null), w.k && (d[w.k] = null);
    }
  }
  if (X(c))
    Jn(c, a, 12, [i, d]);
  else {
    const w = we(c), b = /* @__PURE__ */ Ie(c);
    if (w || b) {
      const k = () => {
        if (e.f) {
          const $ = w ? g(c) ? u[c] : d[c] : m() || !e.k ? c.value : d[e.k];
          if (s)
            W($) && nr($, r);
          else if (W($))
            $.includes(r) || $.push(r);
          else if (w)
            d[c] = [r], g(c) && (u[c] = d[c]);
          else {
            const _ = [r];
            m(c, e.k) && (c.value = _), e.k && (d[e.k] = _);
          }
        } else w ? (d[c] = i, g(c) && (u[c] = i)) : b && (m(c, e.k) && (c.value = i), e.k && (d[e.k] = i));
      };
      if (i) {
        const $ = () => {
          k(), So.delete(e);
        };
        $.id = -1, So.set(e, $), je($, n);
      } else
        Pr(e), k();
    }
  }
}
function Pr(e) {
  const t = So.get(e);
  t && (t.flags |= 8, So.delete(e));
}
Vo().requestIdleCallback;
Vo().cancelIdleCallback;
const In = (e) => !!e.type.__asyncLoader, ur = (e) => e.type.__isKeepAlive;
function Lc(e, t) {
  Sa(e, "a", t);
}
function $a(e, t) {
  Sa(e, "da", t);
}
function Sa(e, t, n = Oe) {
  const o = e.__wdc || (e.__wdc = () => {
    let s = n;
    for (; s; ) {
      if (s.isDeactivated)
        return;
      s = s.parent;
    }
    return e();
  });
  if (Vn(t, o, n), n) {
    let s = n.parent;
    for (; s && s.parent; )
      ur(s.parent.vnode) && Hc(o, t, n, s), s = s.parent;
  }
}
function Hc(e, t, n, o) {
  const s = Vn(
    t,
    e,
    o,
    !0
    /* prepend */
  ), r = Vn(
    "um",
    () => nr(o[t], s),
    n
  );
  r.flags = 16;
}
function Vn(e, t, n = Oe, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...i) => {
      bt();
      const a = Zn(n), c = it(t, n, e, i);
      return a(), vt(), c;
    });
    return o ? s.unshift(r) : s.push(r), r;
  }
}
const Tt = (e) => (t, n = Oe) => {
  (!Kn || e === "sp") && Vn(e, (...o) => t(...o), n);
}, Bc = Tt("bm"), Xn = Tt("m"), Vc = Tt(
  "bu"
), Uc = Tt("u"), Qn = Tt(
  "bum"
), Yc = Tt("um"), qc = Tt(
  "sp"
), Kc = Tt("rtg"), Wc = Tt("rtc");
function Gc(e, t = Oe) {
  Vn("ec", e, t);
}
const Jc = "components", Ca = /* @__PURE__ */ Symbol.for("v-ndc");
function Xc(e) {
  return we(e) ? Qc(Jc, e, !1) || e : e || Ca;
}
function Qc(e, t, n = !0, o = !1) {
  const s = We || Oe;
  if (s) {
    const r = s.type;
    {
      const a = Pf(
        r,
        !1
      );
      if (a && (a === t || a === Fe(t) || a === Bo(Fe(t))))
        return r;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Fr(s[e] || r[e], t) || // global registration
      Fr(s.appContext[e], t)
    );
    return !i && o ? r : i;
  }
}
function Fr(e, t) {
  return e && (e[t] || e[Fe(t)] || e[Bo(Fe(t))]);
}
function se(e, t, n, o) {
  let s;
  const r = n, i = W(e);
  if (i || we(e)) {
    const a = i && /* @__PURE__ */ Mt(e);
    let c = !1, f = !1;
    a && (c = !/* @__PURE__ */ Xe(e), f = /* @__PURE__ */ rt(e), e = Uo(e)), s = new Array(e.length);
    for (let d = 0, u = e.length; d < u; d++)
      s[d] = t(
        c ? f ? Dt(Ze(e[d])) : Ze(e[d]) : e[d],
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
  else if (ce(e))
    if (e[Symbol.iterator])
      s = Array.from(
        e,
        (a, c) => t(a, c, void 0, r)
      );
    else {
      const a = Object.keys(e);
      s = new Array(a.length);
      for (let c = 0, f = a.length; c < f; c++) {
        const d = a[c];
        s[c] = t(e[d], d, c, r);
      }
    }
  else
    s = [];
  return s;
}
const ks = (e) => e ? Wa(e) ? Go(e) : ks(e.parent) : null, On = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Ae(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => ks(e.parent),
    $root: (e) => ks(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Ea(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      pr(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = fn.bind(e.proxy)),
    $watch: (e) => Dc.bind(e)
  })
), is = (e, t) => e !== ge && !e.__isScriptSetup && ne(e, t), Zc = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: o, data: s, props: r, accessCache: i, type: a, appContext: c } = e;
    if (t[0] !== "$") {
      const p = i[t];
      if (p !== void 0)
        switch (p) {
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
        if (is(o, t))
          return i[t] = 1, o[t];
        if (s !== ge && ne(s, t))
          return i[t] = 2, s[t];
        if (ne(r, t))
          return i[t] = 3, r[t];
        if (n !== ge && ne(n, t))
          return i[t] = 4, n[t];
        $s && (i[t] = 0);
      }
    }
    const f = On[t];
    let d, u;
    if (f)
      return t === "$attrs" && Ne(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (d = a.__cssModules) && (d = d[t])
    )
      return d;
    if (n !== ge && ne(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      u = c.config.globalProperties, ne(u, t)
    )
      return u[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: s, ctx: r } = e;
    return is(s, t) ? (s[t] = n, !0) : o !== ge && ne(o, t) ? (o[t] = n, !0) : ne(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (r[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: r, type: i }
  }, a) {
    let c;
    return !!(n[a] || e !== ge && a[0] !== "$" && ne(e, a) || is(t, a) || ne(r, a) || ne(o, a) || ne(On, a) || ne(s.config.globalProperties, a) || (c = i.__cssModules) && c[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ne(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Lr(e) {
  return W(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let $s = !0;
function ef(e) {
  const t = Ea(e), n = e.proxy, o = e.ctx;
  $s = !1, t.beforeCreate && Hr(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: r,
    methods: i,
    watch: a,
    provide: c,
    inject: f,
    // lifecycle
    created: d,
    beforeMount: u,
    mounted: p,
    beforeUpdate: g,
    updated: m,
    activated: w,
    deactivated: b,
    beforeDestroy: k,
    beforeUnmount: $,
    destroyed: _,
    unmounted: B,
    render: Q,
    renderTracked: V,
    renderTriggered: F,
    errorCaptured: G,
    serverPrefetch: ve,
    // public API
    expose: oe,
    inheritAttrs: K,
    // assets
    components: ie,
    directives: Le,
    filters: zt
  } = t;
  if (f && tf(f, o, null), i)
    for (const ae in i) {
      const fe = i[ae];
      X(fe) && (o[ae] = fe.bind(n));
    }
  if (s) {
    const ae = s.call(n, n);
    ce(ae) && (e.data = /* @__PURE__ */ Gn(ae));
  }
  if ($s = !0, r)
    for (const ae in r) {
      const fe = r[ae], wt = X(fe) ? fe.bind(n, n) : X(fe.get) ? fe.get.bind(n, n) : xt, lt = !X(fe) && X(fe.set) ? fe.set.bind(n) : xt, Ue = L({
        get: wt,
        set: lt
      });
      Object.defineProperty(o, ae, {
        enumerable: !0,
        configurable: !0,
        get: () => Ue.value,
        set: (Ye) => Ue.value = Ye
      });
    }
  if (a)
    for (const ae in a)
      Aa(a[ae], o, n, ae);
  if (c) {
    const ae = X(c) ? c.call(n) : c;
    Reflect.ownKeys(ae).forEach((fe) => {
      Oc(fe, ae[fe]);
    });
  }
  d && Hr(d, e, "c");
  function _e(ae, fe) {
    W(fe) ? fe.forEach((wt) => ae(wt.bind(n))) : fe && ae(fe.bind(n));
  }
  if (_e(Bc, u), _e(Xn, p), _e(Vc, g), _e(Uc, m), _e(Lc, w), _e($a, b), _e(Gc, G), _e(Wc, V), _e(Kc, F), _e(Qn, $), _e(Yc, B), _e(qc, ve), W(oe))
    if (oe.length) {
      const ae = e.exposed || (e.exposed = {});
      oe.forEach((fe) => {
        Object.defineProperty(ae, fe, {
          get: () => n[fe],
          set: (wt) => n[fe] = wt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  Q && e.render === xt && (e.render = Q), K != null && (e.inheritAttrs = K), ie && (e.components = ie), Le && (e.directives = Le), ve && ka(e);
}
function tf(e, t, n = xt) {
  W(e) && (e = Ss(e));
  for (const o in e) {
    const s = e[o];
    let r;
    ce(s) ? "default" in s ? r = uo(
      s.from || o,
      s.default,
      !0
    ) : r = uo(s.from || o) : r = uo(s), /* @__PURE__ */ Ie(r) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => r.value,
      set: (i) => r.value = i
    }) : t[o] = r;
  }
}
function Hr(e, t, n) {
  it(
    W(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Aa(e, t, n, o) {
  let s = o.includes(".") ? wa(n, o) : () => n[o];
  if (we(e)) {
    const r = t[e];
    X(r) && Be(s, r);
  } else if (X(e))
    Be(s, e.bind(n));
  else if (ce(e))
    if (W(e))
      e.forEach((r) => Aa(r, t, n, o));
    else {
      const r = X(e.handler) ? e.handler.bind(n) : t[e.handler];
      X(r) && Be(s, r, e);
    }
}
function Ea(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: r,
    config: { optionMergeStrategies: i }
  } = e.appContext, a = r.get(t);
  let c;
  return a ? c = a : !s.length && !n && !o ? c = t : (c = {}, s.length && s.forEach(
    (f) => Co(c, f, i, !0)
  ), Co(c, t, i)), ce(t) && r.set(t, c), c;
}
function Co(e, t, n, o = !1) {
  const { mixins: s, extends: r } = t;
  r && Co(e, r, n, !0), s && s.forEach(
    (i) => Co(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const a = nf[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const nf = {
  data: Br,
  props: Vr,
  emits: Vr,
  // objects
  methods: Cn,
  computed: Cn,
  // lifecycle
  beforeCreate: Re,
  created: Re,
  beforeMount: Re,
  mounted: Re,
  beforeUpdate: Re,
  updated: Re,
  beforeDestroy: Re,
  beforeUnmount: Re,
  destroyed: Re,
  unmounted: Re,
  activated: Re,
  deactivated: Re,
  errorCaptured: Re,
  serverPrefetch: Re,
  // assets
  components: Cn,
  directives: Cn,
  // watch
  watch: sf,
  // provide / inject
  provide: Br,
  inject: of
};
function Br(e, t) {
  return t ? e ? function() {
    return Ae(
      X(e) ? e.call(this, this) : e,
      X(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function of(e, t) {
  return Cn(Ss(e), Ss(t));
}
function Ss(e) {
  if (W(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++)
      t[e[n]] = e[n];
    return t;
  }
  return e;
}
function Re(e, t) {
  return e ? [...new Set([].concat(e, t))] : t;
}
function Cn(e, t) {
  return e ? Ae(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Vr(e, t) {
  return e ? W(e) && W(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Ae(
    /* @__PURE__ */ Object.create(null),
    Lr(e),
    Lr(t ?? {})
  ) : t;
}
function sf(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Ae(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Re(e[o], t[o]);
  return n;
}
function Ma() {
  return {
    app: null,
    config: {
      isNativeTag: Hi,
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
let rf = 0;
function af(e, t) {
  return function(o, s = null) {
    X(o) || (o = Ae({}, o)), s != null && !ce(s) && (s = null);
    const r = Ma(), i = /* @__PURE__ */ new WeakSet(), a = [];
    let c = !1;
    const f = r.app = {
      _uid: rf++,
      _component: o,
      _props: s,
      _container: null,
      _context: r,
      _instance: null,
      version: Hf,
      get config() {
        return r.config;
      },
      set config(d) {
      },
      use(d, ...u) {
        return i.has(d) || (d && X(d.install) ? (i.add(d), d.install(f, ...u)) : X(d) && (i.add(d), d(f, ...u))), f;
      },
      mixin(d) {
        return r.mixins.includes(d) || r.mixins.push(d), f;
      },
      component(d, u) {
        return u ? (r.components[d] = u, f) : r.components[d];
      },
      directive(d, u) {
        return u ? (r.directives[d] = u, f) : r.directives[d];
      },
      mount(d, u, p) {
        if (!c) {
          const g = f._ceVNode || ke(o, s);
          return g.appContext = r, p === !0 ? p = "svg" : p === !1 && (p = void 0), e(g, d, p), c = !0, f._container = d, d.__vue_app__ = f, Go(g.component);
        }
      },
      onUnmount(d) {
        a.push(d);
      },
      unmount() {
        c && (it(
          a,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(d, u) {
        return r.provides[d] = u, f;
      },
      runWithContext(d) {
        const u = pn;
        pn = f;
        try {
          return d();
        } finally {
          pn = u;
        }
      }
    };
    return f;
  };
}
let pn = null;
const lf = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Fe(t)}Modifiers`] || e[`${sn(t)}Modifiers`];
function cf(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ge;
  let s = n;
  const r = t.startsWith("update:"), i = r && lf(o, t.slice(7));
  i && (i.trim && (s = n.map((d) => we(d) ? d.trim() : d)), i.number && (s = s.map(sr)));
  let a, c = o[a = Zo(t)] || // also try camelCase event handler (#2249)
  o[a = Zo(Fe(t))];
  !c && r && (c = o[a = Zo(sn(t))]), c && it(
    c,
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
    e.emitted[a] = !0, it(
      f,
      e,
      6,
      s
    );
  }
}
const ff = /* @__PURE__ */ new WeakMap();
function Ta(e, t, n = !1) {
  const o = n ? ff : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let i = {}, a = !1;
  if (!X(e)) {
    const c = (f) => {
      const d = Ta(f, t, !0);
      d && (a = !0, Ae(i, d));
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  return !r && !a ? (ce(e) && o.set(e, null), null) : (W(r) ? r.forEach((c) => i[c] = null) : Ae(i, r), ce(e) && o.set(e, i), i);
}
function Ko(e, t) {
  return !e || !Fo(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ne(e, t[0].toLowerCase() + t.slice(1)) || ne(e, sn(t)) || ne(e, t));
}
function Ur(e) {
  const {
    type: t,
    vnode: n,
    proxy: o,
    withProxy: s,
    propsOptions: [r],
    slots: i,
    attrs: a,
    emit: c,
    render: f,
    renderCache: d,
    props: u,
    data: p,
    setupState: g,
    ctx: m,
    inheritAttrs: w
  } = e, b = ko(e);
  let k, $;
  try {
    if (n.shapeFlag & 4) {
      const B = s || o, Q = B;
      k = ht(
        f.call(
          Q,
          B,
          d,
          u,
          g,
          p,
          m
        )
      ), $ = a;
    } else {
      const B = t;
      k = ht(
        B.length > 1 ? B(
          u,
          { attrs: a, slots: i, emit: c }
        ) : B(
          u,
          null
        )
      ), $ = t.props ? a : df(a);
    }
  } catch (B) {
    en.length = 0, Yo(B, e, 1), k = ke(at);
  }
  let _ = k;
  if ($ && w !== !1) {
    const B = Object.keys($), { shapeFlag: Q } = _;
    B.length && Q & 7 && (r && B.some(Lo) && ($ = pf(
      $,
      r
    )), _ = mn(_, $, !1, !0));
  }
  if (n.dirs && (_ = mn(_, null, !1, !0), _.dirs = _.dirs ? _.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const B = qo(_.type) && _a(_) || _;
    zn(B, n.transition);
  }
  return k = _, ko(b), k;
}
function za(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (Yn(s)) {
      if (s.type !== at || s.children === "v-if") {
        if (n)
          return;
        n = s;
      }
    } else
      return;
  }
  return n;
}
const df = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Fo(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, pf = (e, t) => {
  const n = {};
  for (const o in e)
    (!Lo(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function uf(e, t, n) {
  const { props: o, children: s, component: r } = e, { props: i, children: a, patchFlag: c } = t, f = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return o ? Yr(o, i, f) : !!i;
    if (c & 8) {
      const d = t.dynamicProps;
      for (let u = 0; u < d.length; u++) {
        const p = d[u];
        if (Na(i, o, p) && !Ko(f, p))
          return !0;
      }
    }
  } else
    return (s || a) && (!a || !a.$stable) ? !0 : o === i ? !1 : o ? i ? Yr(o, i, f) : !0 : !!i;
  return !1;
}
function Yr(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const r = o[s];
    if (!ne(e, r) || Na(t, e, r) && !Ko(n, r))
      return !0;
  }
  return !1;
}
function Na(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && ce(o) && ce(s) ? !vn(o, s) : o !== s;
}
function hf({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const Ia = {}, Oa = () => Object.create(Ia), Ra = (e) => Object.getPrototypeOf(e) === Ia;
function gf(e, t, n, o = !1) {
  const s = {}, r = Oa();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), ja(e, t, s, r);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ vc(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
}
function mf(e, t, n, o) {
  const {
    props: s,
    attrs: r,
    vnode: { patchFlag: i }
  } = e, a = /* @__PURE__ */ ee(s), [c] = e.propsOptions;
  let f = !1;
  if (
    // always force full diff in dev
    // - #1942 if hmr is enabled with sfc component
    // - vite#872 non-sfc component used by sfc component
    (o || i > 0) && !(i & 16)
  ) {
    if (i & 8) {
      const d = e.vnode.dynamicProps;
      for (let u = 0; u < d.length; u++) {
        let p = d[u];
        if (Ko(e.emitsOptions, p))
          continue;
        const g = t[p];
        if (c)
          if (ne(r, p))
            g !== r[p] && (r[p] = g, f = !0);
          else {
            const m = Fe(p);
            s[m] = Cs(
              c,
              a,
              m,
              g,
              e,
              !1
            );
          }
        else
          g !== r[p] && (r[p] = g, f = !0);
      }
    }
  } else {
    ja(e, t, s, r) && (f = !0);
    let d;
    for (const u in a)
      (!t || // for camelCase
      !ne(t, u) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((d = sn(u)) === u || !ne(t, d))) && (c ? n && // for camelCase
      (n[u] !== void 0 || // for kebab-case
      n[d] !== void 0) && (s[u] = Cs(
        c,
        a,
        u,
        void 0,
        e,
        !0
      )) : delete s[u]);
    if (r !== a)
      for (const u in r)
        (!t || !ne(t, u)) && (delete r[u], f = !0);
  }
  f && Ct(e.attrs, "set", "");
}
function ja(e, t, n, o) {
  const [s, r] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let c in t) {
      if (En(c))
        continue;
      const f = t[c];
      let d;
      s && ne(s, d = Fe(c)) ? !r || !r.includes(d) ? n[d] = f : (a || (a = {}))[d] = f : Ko(e.emitsOptions, c) || (!(c in o) || f !== o[c]) && (o[c] = f, i = !0);
    }
  if (r) {
    const c = /* @__PURE__ */ ee(n), f = a || ge;
    for (let d = 0; d < r.length; d++) {
      const u = r[d];
      n[u] = Cs(
        s,
        c,
        u,
        f[u],
        e,
        !ne(f, u)
      );
    }
  }
  return i;
}
function Cs(e, t, n, o, s, r) {
  const i = e[n];
  if (i != null) {
    const a = ne(i, "default");
    if (a && o === void 0) {
      const c = i.default;
      if (i.type !== Function && !i.skipFactory && X(c)) {
        const { propsDefaults: f } = s;
        if (n in f)
          o = f[n];
        else {
          const d = Zn(s);
          o = f[n] = c.call(
            null,
            t
          ), d();
        }
      } else
        o = c;
      s.ce && s.ce._setProp(n, o);
    }
    i[
      0
      /* shouldCast */
    ] && (r && !a ? o = !1 : i[
      1
      /* shouldCastTrue */
    ] && (o === "" || o === sn(n)) && (o = !0));
  }
  return o;
}
const xf = /* @__PURE__ */ new WeakMap();
function Da(e, t, n = !1) {
  const o = n ? xf : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const r = e.props, i = {}, a = [];
  let c = !1;
  if (!X(e)) {
    const d = (u) => {
      c = !0;
      const [p, g] = Da(u, t, !0);
      Ae(i, p), g && a.push(...g);
    };
    !n && t.mixins.length && t.mixins.forEach(d), e.extends && d(e.extends), e.mixins && e.mixins.forEach(d);
  }
  if (!r && !c)
    return ce(e) && o.set(e, Gt), Gt;
  if (W(r))
    for (let d = 0; d < r.length; d++) {
      const u = Fe(r[d]);
      qr(u) && (i[u] = ge);
    }
  else if (r)
    for (const d in r) {
      const u = Fe(d);
      if (qr(u)) {
        const p = r[d], g = i[u] = W(p) || X(p) ? { type: p } : Ae({}, p), m = g.type;
        let w = !1, b = !0;
        if (W(m))
          for (let k = 0; k < m.length; ++k) {
            const $ = m[k], _ = X($) && $.name;
            if (_ === "Boolean") {
              w = !0;
              break;
            } else _ === "String" && (b = !1);
          }
        else
          w = X(m) && m.name === "Boolean";
        g[
          0
          /* shouldCast */
        ] = w, g[
          1
          /* shouldCastTrue */
        ] = b, (w || ne(g, "default")) && a.push(u);
      }
    }
  const f = [i, a];
  return ce(e) && o.set(e, f), f;
}
function qr(e) {
  return e[0] !== "$" && !En(e);
}
const hr = (e) => e === "_" || e === "_ctx" || e === "$stable", gr = (e) => W(e) ? e.map(ht) : [ht(e)], yf = (e, t, n) => {
  if (t._n)
    return t;
  const o = Ic((...s) => gr(t(...s)), n);
  return o._c = !1, o;
}, Pa = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (hr(s)) continue;
    const r = e[s];
    if (X(r))
      t[s] = yf(s, r, o);
    else if (r != null) {
      const i = gr(r);
      t[s] = () => i;
    }
  }
}, Fa = (e, t) => {
  const n = gr(t);
  e.slots.default = () => n;
}, La = (e, t, n) => {
  for (const o in t)
    (n || !hr(o)) && (e[o] = t[o]);
}, bf = (e, t, n) => {
  const o = e.slots = Oa();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (La(o, t, n), n && Yi(o, "_", s, !0)) : Pa(t, o);
  } else t && Fa(e, t);
}, vf = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let r = !0, i = ge;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? r = !1 : La(s, t, n) : (r = !t.$stable, Pa(t, s)), i = t;
  } else t && (Fa(e, t), i = { default: 1 });
  if (r)
    for (const a in s)
      !hr(a) && i[a] == null && delete s[a];
}, je = Cf;
function wf(e) {
  return _f(e);
}
function _f(e, t) {
  const n = Vo();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: s,
    patchProp: r,
    createElement: i,
    createText: a,
    createComment: c,
    setText: f,
    setElementText: d,
    parentNode: u,
    nextSibling: p,
    setScopeId: g = xt,
    insertStaticContent: m
  } = e, w = (h, v, C, z = null, E = null, T = null, R = void 0, I = null, N = !!v.dynamicChildren) => {
    if (h === v)
      return;
    h && !$n(h, v) && (z = O(h), Ye(h, E, T, !0), h = null), v.patchFlag === -2 && (N = !1, v.dynamicChildren = null), v.dynamicChildren && h && h.dynamicChildren && h.dynamicChildren.hasOnce && (v.dynamicChildren === Gt && (v.dynamicChildren = []), v.dynamicChildren.hasOnce = !0);
    const { type: M, ref: U, shapeFlag: D } = v;
    switch (M) {
      case Wo:
        b(h, v, C, z);
        break;
      case at:
        k(h, v, C, z);
        break;
      case jn:
        h == null && $(v, C, z, R);
        break;
      case P:
        ie(
          h,
          v,
          C,
          z,
          E,
          T,
          R,
          I,
          N
        );
        break;
      default:
        D & 1 ? Q(
          h,
          v,
          C,
          z,
          E,
          T,
          R,
          I,
          N
        ) : D & 6 ? Le(
          h,
          v,
          C,
          z,
          E,
          T,
          R,
          I,
          N
        ) : (D & 64 || D & 128) && M.process(
          h,
          v,
          C,
          z,
          E,
          T,
          R,
          I,
          N,
          Ee
        );
    }
    U != null && E ? Nn(U, h && h.ref, T, v || h, !v) : U == null && h && h.ref != null && Nn(h.ref, null, T, h, !0);
  }, b = (h, v, C, z) => {
    if (h == null)
      o(
        v.el = a(v.children),
        C,
        z
      );
    else {
      const E = v.el = h.el;
      v.children !== h.children && f(E, v.children);
    }
  }, k = (h, v, C, z) => {
    h == null ? o(
      v.el = c(v.children || ""),
      C,
      z
    ) : v.el = h.el;
  }, $ = (h, v, C, z) => {
    [h.el, h.anchor] = m(
      h.children,
      v,
      C,
      z,
      h.el,
      h.anchor
    );
  }, _ = ({ el: h, anchor: v }, C, z) => {
    let E;
    for (; h && h !== v; )
      E = p(h), o(h, C, z), h = E;
    o(v, C, z);
  }, B = ({ el: h, anchor: v }) => {
    let C;
    for (; h && h !== v; )
      C = p(h), s(h), h = C;
    s(v);
  }, Q = (h, v, C, z, E, T, R, I, N) => {
    if (v.type === "svg" ? R = "svg" : v.type === "math" && (R = "mathml"), h == null)
      V(
        v,
        C,
        z,
        E,
        T,
        R,
        I,
        N
      );
    else {
      const M = h.el && h.el._isVueCE ? h.el : null;
      try {
        M && M._beginPatch(), ve(
          h,
          v,
          E,
          T,
          R,
          I,
          N
        );
      } finally {
        M && M._endPatch();
      }
    }
  }, V = (h, v, C, z, E, T, R, I) => {
    let N, M;
    const { props: U, shapeFlag: D, transition: Y, dirs: J } = h;
    if (N = h.el = i(
      h.type,
      T,
      U && U.is,
      U
    ), D & 8 ? d(N, h.children) : D & 16 && G(
      h.children,
      N,
      null,
      z,
      E,
      as(h, T),
      R,
      I
    ), J && Bt(h, null, z, "created"), F(N, h, h.scopeId, R, z), U) {
      for (const pe in U)
        pe !== "value" && !En(pe) && r(N, pe, null, U[pe], T, z);
      "value" in U && r(N, "value", null, U.value, T), (M = U.onVnodeBeforeMount) && dt(M, z, h);
    }
    J && Bt(h, null, z, "beforeMount");
    const te = kf(E, Y);
    te ? Y.beforeEnter(N) : Y && !Y.persisted && (N[Sf] = !0), o(N, v, C), ((M = U && U.onVnodeMounted) || te || J) && je(() => {
      try {
        M && dt(M, z, h), te && Y.enter(N), J && Bt(h, null, z, "mounted");
      } finally {
      }
    }, E);
  }, F = (h, v, C, z, E) => {
    if (C && g(h, C), z)
      for (let T = 0; T < z.length; T++)
        g(h, z[T]);
    if (E) {
      let T = E.subTree;
      if (v === T || Va(T.type) && (T.ssContent === v || T.ssFallback === v)) {
        const R = E.vnode;
        F(
          h,
          R,
          R.scopeId,
          R.slotScopeIds,
          E.parent
        );
      }
    }
  }, G = (h, v, C, z, E, T, R, I, N = 0) => {
    for (let M = N; M < h.length; M++) {
      const U = h[M] = I ? gt(h[M]) : ht(h[M]);
      w(
        null,
        U,
        v,
        C,
        z,
        E,
        T,
        R,
        I
      );
    }
  }, ve = (h, v, C, z, E, T, R) => {
    const I = v.el = h.el;
    let { patchFlag: N, dynamicChildren: M, dirs: U } = v;
    N |= h.patchFlag & 16;
    const D = h.props || ge, Y = v.props || ge;
    let J;
    if (C && Vt(C, !1), (J = Y.onVnodeBeforeUpdate) && dt(J, C, v, h), U && Bt(v, h, C, "beforeUpdate"), C && Vt(C, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    M && (!h.dynamicChildren || h.dynamicChildren.length !== M.length) && (N = 0, R = !1, M = null), (D.innerHTML && Y.innerHTML == null || D.textContent && Y.textContent == null) && d(I, ""), M ? oe(
      h.dynamicChildren,
      M,
      I,
      C,
      z,
      as(v, E),
      T
    ) : R || fe(
      h,
      v,
      I,
      null,
      C,
      z,
      as(v, E),
      T,
      !1
    ), N > 0) {
      if (N & 16)
        K(I, D, Y, C, E);
      else if (N & 2 && D.class !== Y.class && r(I, "class", null, Y.class, E), N & 4 && r(I, "style", D.style, Y.style, E), N & 8) {
        const te = v.dynamicProps;
        for (let pe = 0; pe < te.length; pe++) {
          const de = te[pe], $e = D[de], Te = Y[de];
          (Te !== $e || de === "value") && r(I, de, $e, Te, E, C);
        }
      }
      N & 1 && h.children !== v.children && d(I, v.children);
    } else !R && M == null && K(I, D, Y, C, E);
    ((J = Y.onVnodeUpdated) || U) && je(() => {
      J && dt(J, C, v, h), U && Bt(v, h, C, "updated");
    }, z);
  }, oe = (h, v, C, z, E, T, R) => {
    for (let I = 0; I < v.length; I++) {
      const N = h[I], M = v[I], U = N.el || Rn(N), D = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        U && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (N.type === P || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !$n(N, M) || // - In the case of a component, it could contain anything.
        N.shapeFlag & 198) ? u(U) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          C
        )
      );
      w(
        N,
        M,
        D,
        null,
        z,
        E,
        T,
        R,
        !0
      );
    }
  }, K = (h, v, C, z, E) => {
    if (v !== C) {
      if (v !== ge)
        for (const T in v)
          !En(T) && !(T in C) && r(
            h,
            T,
            v[T],
            null,
            E,
            z
          );
      for (const T in C) {
        if (En(T)) continue;
        const R = C[T], I = v[T];
        R !== I && T !== "value" && r(h, T, I, R, E, z);
      }
      "value" in C && r(h, "value", v.value, C.value, E);
    }
  }, ie = (h, v, C, z, E, T, R, I, N) => {
    const M = v.el = h ? h.el : a(""), U = v.anchor = h ? h.anchor : a("");
    let { patchFlag: D, dynamicChildren: Y, slotScopeIds: J } = v;
    J && (I = I ? I.concat(J) : J), h == null ? (o(M, C, z), o(U, C, z), G(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      v.children || [],
      C,
      U,
      E,
      T,
      R,
      I,
      N
    )) : D > 0 && D & 64 && Y && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    h.dynamicChildren && h.dynamicChildren.length === Y.length ? (oe(
      h.dynamicChildren,
      Y,
      C,
      E,
      T,
      R,
      I
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (v.key != null || E && v === E.subTree) && Ha(
      h,
      v,
      !0
      /* shallow */
    )) : fe(
      h,
      v,
      C,
      U,
      E,
      T,
      R,
      I,
      N
    );
  }, Le = (h, v, C, z, E, T, R, I, N) => {
    v.slotScopeIds = I, h == null ? v.shapeFlag & 512 ? E.ctx.activate(
      v,
      C,
      z,
      R,
      N
    ) : zt(
      v,
      C,
      z,
      E,
      T,
      R,
      N
    ) : Ht(h, v, N);
  }, zt = (h, v, C, z, E, T, R) => {
    const I = h.component = Nf(
      h,
      z,
      E
    );
    if (ur(h) && (I.ctx.renderer = Ee), Of(I, !1, R), I.asyncDep) {
      if (E && E.registerDep(
        I,
        _e,
        R,
        T
      ), !h.el) {
        const N = I.subTree = ke(at);
        k(null, N, v, C), h.placeholder = N.el;
      }
    } else
      _e(
        I,
        h,
        v,
        C,
        E,
        T,
        R
      );
  }, Ht = (h, v, C) => {
    const z = v.component = h.component;
    if (uf(h, v, C))
      if (z.asyncDep && !z.asyncResolved) {
        v.el = h.el, v.placeholder = h.placeholder, ae(z, v, C);
        return;
      } else
        z.next = v, z.update();
    else
      v.el = h.el, v.placeholder = h.placeholder, z.vnode = v;
  }, _e = (h, v, C, z, E, T, R) => {
    const I = () => {
      if (h.isMounted) {
        let { next: D, bu: Y, u: J, parent: te, vnode: pe } = h;
        {
          const ct = Ba(h);
          if (ct) {
            D && (D.el = pe.el, ae(h, D, R)), ct.asyncDep.then(() => {
              const _t = () => {
                h.job.flags & 8 || (E && E.pendingBranch ? je(_t, E) : M());
              };
              _t.flags = 48, je(_t, E);
            });
            return;
          }
        }
        let de = D, $e;
        Vt(h, !1), D ? (D.el = pe.el, ae(h, D, R)) : D = pe, Y && po(Y), ($e = D.props && D.props.onVnodeBeforeUpdate) && dt($e, te, D, pe), Vt(h, !0);
        const Te = Ur(h), nt = h.subTree;
        h.subTree = Te, w(
          nt,
          Te,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          u(
            nt.el || Rn(nt)
          ),
          // anchor may have changed if it's in a fragment
          O(nt),
          h,
          E,
          T
        ), D.el = Te.el, de === null && hf(h, Te.el), J && je(J, E), ($e = D.props && D.props.onVnodeUpdated) && je(
          () => dt($e, te, D, pe),
          E
        );
      } else {
        let D;
        const { el: Y, props: J } = v, { bm: te, m: pe, parent: de, root: $e, type: Te } = h, nt = In(v);
        Vt(h, !1), te && po(te), !nt && (D = J && J.onVnodeBeforeMount) && dt(D, de, v), Vt(h, !0);
        {
          $e.ce && $e.ce._hasShadowRoot() && $e.ce._injectChildStyle(
            Te,
            h.parent ? h.parent.type : void 0
          );
          const ct = h.subTree = Ur(h);
          w(
            null,
            ct,
            C,
            z,
            h,
            E,
            T
          ), v.el = ct.el;
        }
        if (pe && je(pe, E), !nt && (D = J && J.onVnodeMounted)) {
          const ct = v;
          je(
            () => dt(D, de, ct),
            E
          );
        }
        (v.shapeFlag & 256 || de && In(de.vnode) && de.vnode.shapeFlag & 256) && h.a && je(h.a, E), h.isMounted = !0, v = C = z = null;
      }
    };
    h.scope.on();
    const N = h.effect = new Qi(I);
    h.scope.off();
    const M = h.update = N.run.bind(N), U = h.job = N.runIfDirty.bind(N);
    U.i = h, U.id = h.uid, N.scheduler = () => pr(U), Vt(h, !0), M();
  }, ae = (h, v, C) => {
    v.component = h;
    const z = h.vnode.props;
    h.vnode = v, h.next = null, mf(h, v.props, z, C), vf(h, v.children, C), bt(), ma(h), vt();
  }, fe = (h, v, C, z, E, T, R, I, N = !1) => {
    const M = h && h.children, U = h ? h.shapeFlag : 0, D = v.children, { patchFlag: Y, shapeFlag: J } = v;
    if (Y > 0) {
      if (Y & 128) {
        lt(
          M,
          D,
          C,
          z,
          E,
          T,
          R,
          I,
          N
        );
        return;
      } else if (Y & 256) {
        wt(
          M,
          D,
          C,
          z,
          E,
          T,
          R,
          I,
          N
        );
        return;
      }
    }
    J & 8 ? (U & 16 && j(M, E, T), D !== M && d(C, D)) : U & 16 ? J & 16 ? lt(
      M,
      D,
      C,
      z,
      E,
      T,
      R,
      I,
      N
    ) : j(M, E, T, !0) : (U & 8 && d(C, ""), J & 16 && G(
      D,
      C,
      z,
      E,
      T,
      R,
      I,
      N
    ));
  }, wt = (h, v, C, z, E, T, R, I, N) => {
    h = h || Gt, v = v || Gt;
    const M = h.length, U = v.length, D = Math.min(M, U);
    let Y;
    for (Y = 0; Y < D; Y++) {
      const J = v[Y] = N ? gt(v[Y]) : ht(v[Y]);
      w(
        h[Y],
        J,
        C,
        null,
        E,
        T,
        R,
        I,
        N
      );
    }
    M > U ? j(
      h,
      E,
      T,
      !0,
      !1,
      D
    ) : G(
      v,
      C,
      z,
      E,
      T,
      R,
      I,
      N,
      D
    );
  }, lt = (h, v, C, z, E, T, R, I, N) => {
    let M = 0;
    const U = v.length;
    let D = h.length - 1, Y = U - 1;
    for (; M <= D && M <= Y; ) {
      const J = h[M], te = v[M] = N ? gt(v[M]) : ht(v[M]);
      if ($n(J, te))
        w(
          J,
          te,
          C,
          null,
          E,
          T,
          R,
          I,
          N
        );
      else
        break;
      M++;
    }
    for (; M <= D && M <= Y; ) {
      const J = h[D], te = v[Y] = N ? gt(v[Y]) : ht(v[Y]);
      if ($n(J, te))
        w(
          J,
          te,
          C,
          null,
          E,
          T,
          R,
          I,
          N
        );
      else
        break;
      D--, Y--;
    }
    if (M > D) {
      if (M <= Y) {
        const J = Y + 1, te = J < U ? v[J].el : z;
        for (; M <= Y; )
          w(
            null,
            v[M] = N ? gt(v[M]) : ht(v[M]),
            C,
            te,
            E,
            T,
            R,
            I,
            N
          ), M++;
      }
    } else if (M > Y)
      for (; M <= D; )
        Ye(h[M], E, T, !0), M++;
    else {
      const J = M, te = M, pe = /* @__PURE__ */ new Map();
      for (M = te; M <= Y; M++) {
        const qe = v[M] = N ? gt(v[M]) : ht(v[M]);
        qe.key != null && pe.set(qe.key, M);
      }
      let de, $e = 0;
      const Te = Y - te + 1;
      let nt = !1, ct = 0;
      const _t = new Array(Te);
      for (M = 0; M < Te; M++) _t[M] = 0;
      for (M = J; M <= D; M++) {
        const qe = h[M];
        if ($e >= Te) {
          Ye(qe, E, T, !0);
          continue;
        }
        let ft;
        if (qe.key != null)
          ft = pe.get(qe.key);
        else
          for (de = te; de <= Y; de++)
            if (_t[de - te] === 0 && $n(qe, v[de])) {
              ft = de;
              break;
            }
        ft === void 0 ? Ye(qe, E, T, !0) : (_t[ft - te] = M + 1, ft >= ct ? ct = ft : nt = !0, w(
          qe,
          v[ft],
          C,
          null,
          E,
          T,
          R,
          I,
          N
        ), $e++);
      }
      const Cr = nt ? $f(_t) : Gt;
      for (de = Cr.length - 1, M = Te - 1; M >= 0; M--) {
        const qe = te + M, ft = v[qe], Ar = v[qe + 1], Er = qe + 1 < U ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Ar.el || Rn(Ar)
        ) : z;
        _t[M] === 0 ? w(
          null,
          ft,
          C,
          Er,
          E,
          T,
          R,
          I,
          N
        ) : nt && (de < 0 || M !== Cr[de] ? Ue(ft, C, Er, 2) : de--);
      }
    }
  }, Ue = (h, v, C, z, E = null) => {
    const { el: T, type: R, transition: I, children: N, shapeFlag: M } = h;
    if (M & 6) {
      Ue(h.component.subTree, v, C, z);
      return;
    }
    if (M & 128) {
      h.suspense.move(v, C, z);
      return;
    }
    if (M & 64) {
      R.move(h, v, C, Ee);
      return;
    }
    if (R === P) {
      o(T, v, C);
      for (let D = 0; D < N.length; D++)
        Ue(N[D], v, C, z);
      o(h.anchor, v, C);
      return;
    }
    if (R === jn) {
      _(h, v, C);
      return;
    }
    if (z !== 2 && M & 1 && I)
      if (z === 0)
        I.persisted && !T[rs] ? o(T, v, C) : (I.beforeEnter(T), o(T, v, C), je(() => I.enter(T), E));
      else {
        const { leave: D, delayLeave: Y, afterLeave: J } = I, te = () => {
          h.ctx.isUnmounted ? s(T) : o(T, v, C);
        }, pe = () => {
          const de = T._isLeaving || !!T[rs];
          T._isLeaving && T[rs](
            !0
            /* cancelled */
          ), I.persisted && !de ? te() : D(T, () => {
            te(), J && J();
          });
        };
        Y ? Y(T, te, pe) : pe();
      }
    else
      o(T, v, C);
  }, Ye = (h, v, C, z = !1, E = !1) => {
    const {
      type: T,
      props: R,
      ref: I,
      children: N,
      dynamicChildren: M,
      shapeFlag: U,
      patchFlag: D,
      dirs: Y,
      cacheIndex: J,
      memo: te
    } = h;
    if ((D === -2 || M && M.hasOnce) && (E = !1), I != null && (bt(), Nn(I, null, C, h, !0), vt()), J != null && (!h.ctx || h.ctx === v) && (v.renderCache[J] = void 0), U & 256 && v.ctx.deactivate(h))
      return;
    const pe = U & 1 && Y, de = !In(h);
    let $e;
    if (de && ($e = R && R.onVnodeBeforeUnmount) && dt($e, v, h), U & 6)
      H(h.component, C, z);
    else {
      if (U & 128) {
        h.suspense.unmount(C, z);
        return;
      }
      pe && Bt(h, null, v, "beforeUnmount"), U & 64 ? h.type.remove(
        h,
        v,
        C,
        Ee,
        z
      ) : M && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !M.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (T !== P || D > 0 && D & 64) ? j(
        M,
        v,
        C,
        !1,
        !0
      ) : (T === P && D & 384 || !E && U & 16) && j(N, v, C), z && to(h);
    }
    const Te = te != null && J == null;
    (de && ($e = R && R.onVnodeUnmounted) || pe || Te) && je(() => {
      $e && dt($e, v, h), pe && Bt(h, null, v, "unmounted"), Te && (h.el = null);
    }, C);
  }, to = (h) => {
    const { type: v, el: C, anchor: z, transition: E } = h, T = v === P;
    if (T && !E) {
      no(C, z);
      return;
    }
    if (v === jn) {
      B(h), E && !E.persisted && E.afterLeave && E.afterLeave();
      return;
    }
    const R = T ? _s(h) : h, I = () => {
      T ? u(C) && no(C, z) : s(C), E && !E.persisted && E.afterLeave && E.afterLeave();
    };
    if (R && R.shapeFlag & 1 && E && !E.persisted) {
      const { leave: N, delayLeave: M } = E, U = R.el, D = () => N(U, I);
      M ? M(U, I, D) : D();
    } else
      I();
  }, no = (h, v) => {
    let C;
    for (; h !== v; )
      C = p(h), s(h), h = C;
    s(v);
  }, H = (h, v, C) => {
    const { bum: z, scope: E, job: T, subTree: R, um: I, m: N, a: M } = h;
    Kr(N), Kr(M), z && po(z), E.stop(), T ? (T.flags |= 8, Ye(R, h, v, C)) : R && (R.transition = h.vnode.transition, Ye(R, h, v, C)), I && je(I, v);
    const U = () => {
      h.isUnmounted = !0;
    };
    U.flags = 16, je(U, v);
  }, j = (h, v, C, z = !1, E = !1, T = 0) => {
    for (let R = T; R < h.length; R++)
      Ye(h[R], v, C, z, E);
  }, O = (h) => {
    if (h.shapeFlag & 6)
      return O(h.component.subTree);
    if (h.shapeFlag & 128)
      return h.suspense.next();
    const v = p(h.anchor || h.el), C = v && v[Pc];
    return C ? p(C) : v;
  }, Z = (h, v, C) => {
    const z = h && v._vnode ? void 0 : h && h.component ? h.component.uid : zf();
    Nc(() => {
      h == null ? v._vnode && Ye(v._vnode, null, null, !0) : w(
        v._vnode || null,
        h,
        v,
        null,
        null,
        null,
        C
      ), v._vnode = h;
    }, z);
  }, Ee = {
    p: w,
    um: Ye,
    m: Ue,
    r: to,
    mt: zt,
    mc: G,
    pc: fe,
    pbc: oe,
    n: O,
    o: e
  };
  return {
    render: Z,
    hydrate: void 0,
    createApp: af(Z)
  };
}
function as({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Vt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function kf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Ha(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (W(o) && W(s))
    for (let r = 0; r < o.length; r++) {
      const i = o[r];
      let a = s[r];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[r] = gt(s[r]), a.el = i.el), !n && a.patchFlag !== -2 && Ha(i, a)), a.type === Wo && (a.patchFlag === -1 && (a = s[r] = gt(a)), a.el = i.el), a.type === jn && (a = s[r] = gt(a), a.el = i.el, a.anchor = i.anchor), a.type === at && !a.el && (a.el = i.el);
    }
}
function $f(e) {
  const t = e.slice(), n = [0];
  let o, s, r, i, a;
  const c = e.length;
  for (o = 0; o < c; o++) {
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
function Ba(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Ba(t);
}
function Kr(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Rn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Rn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Rn(n.activeBranch) : null;
}
const Va = (e) => e.__isSuspense, Sf = /* @__PURE__ */ Symbol("_deferredEnter");
function Cf(e, t) {
  t && t.pendingBranch ? W(e) ? t.effects.push(...e) : t.effects.push(e) : zc(e);
}
const P = /* @__PURE__ */ Symbol.for("v-fgt"), Wo = /* @__PURE__ */ Symbol.for("v-txt"), at = /* @__PURE__ */ Symbol.for("v-cmt"), jn = /* @__PURE__ */ Symbol.for("v-stc"), en = [];
let Ge = null;
function x(e = !1) {
  en.push(Ge = e ? null : []);
}
function Ua() {
  en.pop(), Ge = en[en.length - 1] || null;
}
let Un = 1;
function Ao(e, t = !1) {
  Un += e, e < 0 && Ge && t && (Ge.hasOnce = !0);
}
function Ya(e) {
  return e.dynamicChildren = Un > 0 ? Ge || Gt : null, Ua(), Un > 0 && Ge && Ge.push(e), e;
}
function y(e, t, n, o, s, r) {
  return Ya(
    l(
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
function Pt(e, t, n, o, s) {
  return Ya(
    ke(
      e,
      t,
      n,
      o,
      s,
      !0
    )
  );
}
function Yn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function $n(e, t) {
  return e.type === t.type && e.key === t.key;
}
const qa = ({ key: e }) => e ?? null, ho = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? we(e) || /* @__PURE__ */ Ie(e) || X(e) ? { i: We, r: e, k: t, f: !!n } : e : null);
function l(e, t = null, n = null, o = 0, s = null, r = e === P ? 0 : 1, i = !1, a = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && qa(t),
    ref: t && ho(t),
    scopeId: ba,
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
    ctx: We
  };
  return a ? (Eo(c, n), r & 128 && e.normalize(c)) : n && (c.shapeFlag |= we(n) ? 8 : 16), Un > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Ge && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && Ge.push(c), c;
}
const ke = Af;
function Af(e, t = null, n = null, o = 0, s = null, r = !1) {
  if ((!e || e === Ca) && (e = at), Yn(e)) {
    const a = mn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && Eo(a, n), Un > 0 && !r && Ge) {
      const c = a.shapeFlag & 6 ? Ge.indexOf(e) : -1;
      c > -1 ? Ge[c] = a : Ge.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (Ff(e) && (e = e.__vccOpts), t) {
    t = Ef(t);
    let { class: a, style: c } = t;
    a && !we(a) && (t.class = Ce(a)), ce(c) && (/* @__PURE__ */ dr(c) && !W(c) && (c = Ae({}, c)), t.style = ye(c));
  }
  const i = we(e) ? 1 : Va(e) ? 128 : qo(e) ? 64 : ce(e) ? 4 : X(e) ? 2 : 0;
  return l(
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
function Ef(e) {
  return e ? /* @__PURE__ */ dr(e) ? Ae({}, e) : Ra(e) ? Ae({}, e[Ja] || e) : e : null;
}
function mn(e, t, n = !1, o = !1) {
  const { props: s, ref: r, patchFlag: i, children: a, transition: c } = e, f = t ? Mf(s || {}, t) : s, d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && qa(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? W(r) ? r.concat(ho(t)) : [r, ho(t)] : ho(t)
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
    patchFlag: t && e.type !== P ? i === -1 ? 16 : i | 16 : i,
    dynamicProps: e.dynamicProps,
    dynamicChildren: e.dynamicChildren,
    appContext: e.appContext,
    dirs: e.dirs,
    transition: c,
    // These should technically only be non-null on mounted VNodes. However,
    // they *should* be copied for kept-alive vnodes. So we just always copy
    // them since them being non-null during a mount doesn't affect the logic as
    // they will simply be overwritten.
    component: e.component,
    suspense: e.suspense,
    ssContent: e.ssContent && mn(e.ssContent),
    ssFallback: e.ssFallback && mn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return c && o && zn(
    d,
    c.clone(d)
  ), d;
}
function Je(e = " ", t = 0) {
  return ke(Wo, null, e, t);
}
function Ve(e, t) {
  const n = ke(jn, null, e);
  return n.staticCount = t, n;
}
function q(e = "", t = !1) {
  return t ? (x(), Pt(at, null, e)) : ke(at, null, e);
}
function ht(e) {
  return e == null || typeof e == "boolean" ? ke(at) : W(e) ? ke(
    P,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Yn(e) ? gt(e) : ke(Wo, null, String(e));
}
function gt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : mn(e);
}
function Eo(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (W(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Eo(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !Ra(t) ? t._ctx = We : s === 3 && We && (We.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (X(t)) {
    if (o & 65) {
      Eo(e, { default: t });
      return;
    }
    t = { default: t, _ctx: We }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [Je(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Mf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = Ce([t.class, o.class]));
      else if (s === "style")
        t.style = ye([t.style, o.style]);
      else if (Fo(s)) {
        const r = t[s], i = o[s];
        i && r !== i && !(W(r) && r.includes(i)) ? t[s] = r ? [].concat(r, i) : i : i == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Lo(s) && (t[s] = i);
      } else s !== "" && (t[s] = o[s]);
  }
  return t;
}
function dt(e, t, n, o = null) {
  it(e, t, 7, [
    n,
    o
  ]);
}
const Tf = /* @__PURE__ */ Ma();
let Ka = 0;
function zf() {
  return Ka;
}
function Nf(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || Tf, r = {
    uid: Ka++,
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
    scope: new Ji(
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
    propsOptions: Da(o, s),
    emitsOptions: Ta(o, s),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ge,
    // inheritAttrs
    inheritAttrs: o.inheritAttrs,
    // state
    ctx: ge,
    data: ge,
    props: ge,
    attrs: ge,
    slots: ge,
    refs: ge,
    setupState: ge,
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = cf.bind(null, r), e.ce && e.ce(r), r;
}
let Oe = null;
const If = () => Oe || We;
let Mo, qn;
{
  const e = Vo(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (r) => {
      s.length > 1 ? s.forEach((i) => i(r)) : s[0](r);
    };
  };
  Mo = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Oe = n
  ), qn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Kn = n
  );
}
const Zn = (e) => {
  const t = Oe;
  return Mo(e), e.scope.on(), () => {
    e.scope.off(), Mo(t);
  };
}, Wr = () => {
  Oe && Oe.scope.off(), Mo(null);
};
function Wa(e) {
  return e.vnode.shapeFlag & 4;
}
let Kn = !1;
function Of(e, t = !1, n = !1) {
  t && qn(t);
  const { props: o, children: s } = e.vnode, r = Wa(e);
  gf(e, o, r, t), bf(e, s, n || t);
  const i = r ? Rf(e, t) : void 0;
  return t && qn(!1), i;
}
function Rf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Zc);
  const { setup: o } = n;
  if (o) {
    bt();
    const s = e.setupContext = o.length > 1 ? Df(e) : null, r = Zn(e), i = Jn(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = Bi(i);
    if (vt(), r(), (a || e.sp) && !In(e) && ka(e), a) {
      if (i.then(Wr, Wr), t)
        return i.then((c) => {
          qn(!0);
          try {
            Gr(e, c, t);
          } finally {
            qn(!1);
          }
        }).catch((c) => {
          Yo(c, e, 0, void 0, !0), e.ssrRender = (f, d) => d("<!---->");
        });
      e.asyncDep = i;
    } else
      Gr(e, i);
  } else
    Ga(e);
}
function Gr(e, t, n) {
  X(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ce(t) && (e.setupState = ua(t)), Ga(e);
}
function Ga(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || xt);
  {
    const s = Zn(e);
    bt();
    try {
      ef(e);
    } finally {
      vt(), s();
    }
  }
}
const Ja = /* @__PURE__ */ Symbol(), jf = {
  get(e, t) {
    return Ne(e, "get", ""), t === Ja ? e : e[t];
  }
};
function Df(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, jf),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Go(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(ua(wc(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in On)
        return On[n](e);
    },
    has(t, n) {
      return n in t || n in On;
    }
  })) : e.proxy;
}
function Pf(e, t = !0) {
  return X(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Ff(e) {
  return X(e) && "__vccOpts" in e;
}
const L = (e, t) => /* @__PURE__ */ Cc(e, t, Kn);
function Lf(e, t, n) {
  try {
    Ao(-1);
    const o = arguments.length;
    return o === 2 ? ce(t) && !W(t) ? Yn(t) ? ke(e, null, [t]) : ke(e, t) : ke(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && Yn(n) && (n = [n]), ke(e, t, n));
  } finally {
    Ao(1);
  }
}
const Hf = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let As;
const Jr = typeof window < "u" && window.trustedTypes;
if (Jr)
  try {
    As = /* @__PURE__ */ Jr.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Xa = As ? (e) => As.createHTML(e) : (e) => e, Bf = "http://www.w3.org/2000/svg", Vf = "http://www.w3.org/1998/Math/MathML", $t = typeof document < "u" ? document : null, Xr = $t && /* @__PURE__ */ $t.createElement("template"), Uf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? $t.createElementNS(Bf, e) : t === "mathml" ? $t.createElementNS(Vf, e) : n ? $t.createElement(e, { is: n }) : $t.createElement(e);
    return e === "select" && o && o.multiple != null && s.setAttribute("multiple", o.multiple), s;
  },
  createText: (e) => $t.createTextNode(e),
  createComment: (e) => $t.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => $t.querySelector(e),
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
      Xr.innerHTML = Xa(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Xr.content;
      if (o === "svg" || o === "mathml") {
        const c = a.firstChild;
        for (; c.firstChild; )
          a.appendChild(c.firstChild);
        a.removeChild(c);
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
}, Yf = /* @__PURE__ */ Symbol("_vtc");
function qf(e, t, n) {
  const o = e[Yf];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const To = /* @__PURE__ */ Symbol("_vod"), Qa = /* @__PURE__ */ Symbol("_vsh"), Kf = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[To] = Wf(e, n);
    const { transition: o } = n;
    o && t ? o.beforeEnter(e) : Sn(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: o }) {
    !t != !n && (o ? t ? (o.beforeEnter(e), Sn(e, !0), o.enter(e)) : o.leave(e, () => {
      Sn(e, !1);
    }) : Sn(e, t));
  },
  beforeUnmount(e, { value: t }) {
    Sn(e, t);
  }
};
function Sn(e, t) {
  e.style.display = t ? e[To] : "none", e[Qa] = !t;
}
let io;
function Wf(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (Za(io || (io = document.createElement("div")), null, o), n = io.style.display, io.style.cssText = ""), n === "none" ? "" : n;
}
const Gf = /* @__PURE__ */ Symbol(""), Jf = /(?:^|;)\s*display\s*:/;
function Za(e, t, n) {
  const o = e.style, s = we(n);
  let r = !1;
  if (n && !s) {
    if (t)
      if (we(t))
        for (const i of t.split(";")) {
          const a = i.slice(0, i.indexOf(":")).trim();
          n[a] == null && An(o, a, "");
        }
      else
        for (const i in t)
          n[i] == null && An(o, i, "");
    for (const i in n) {
      i === "display" && (r = !0);
      const a = n[i];
      a != null ? Qf(
        e,
        i,
        !we(t) && t ? t[i] : void 0,
        a
      ) || An(o, i, a) : An(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[Gf];
      i && (n += ";" + i), o.cssText = n, r = Jf.test(n);
    }
  } else t && e.removeAttribute("style");
  To in e && ((!s || t !== n) && (e[To] = r ? o.display : ""), e[Qa] && (o.display = "none"));
}
const ao = /\s*!important$/;
function An(e, t, n) {
  if (W(n))
    n.forEach((o) => An(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    ao.test(n) ? e.setProperty(t, n.replace(ao, ""), "important") : e.setProperty(t, n);
  else {
    const o = Xf(e, t);
    ao.test(n) ? e.setProperty(
      sn(o),
      n.replace(ao, ""),
      "important"
    ) : e[o] = n;
  }
}
const Qr = ["Webkit", "Moz", "ms"], ls = {};
function Xf(e, t) {
  const n = ls[t];
  if (n)
    return n;
  let o = Fe(t);
  if (o !== "filter" && o in e)
    return ls[t] = o;
  o = Bo(o);
  for (let s = 0; s < Qr.length; s++) {
    const r = Qr[s] + o;
    if (r in e)
      return ls[t] = r;
  }
  return t;
}
function Qf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && we(o) && n === o;
}
const Zr = "http://www.w3.org/1999/xlink";
function ei(e, t, n, o, s, r = Zl(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Zr, t.slice(6, t.length)) : e.setAttributeNS(Zr, t, n) : n == null || r && !qi(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : yt(n) ? String(n) : n
  );
}
function ti(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Xa(n) : n);
    return;
  }
  const r = e.tagName;
  if (t === "value" && r !== "PROGRESS" && // custom elements may use _value internally
  !r.includes("-")) {
    const a = r === "OPTION" ? e.getAttribute("value") || "" : e.value, c = n == null ? (
      // #11647: value should be set as empty string for null and undefined,
      // but <input type="checkbox"> should be set as 'on'.
      e.type === "checkbox" ? "on" : ""
    ) : String(n);
    (a !== c || !("_value" in e)) && (e.value = c), n == null && e.removeAttribute(t), e._value = n;
    return;
  }
  let i = !1;
  if (n === "" || n == null) {
    const a = typeof e[t];
    a === "boolean" ? n = qi(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function qt(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function Zf(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const ni = /* @__PURE__ */ Symbol("_vei");
function ed(e, t, n, o, s = null) {
  const r = e[ni] || (e[ni] = {}), i = r[t];
  if (o && i)
    i.value = o;
  else {
    const [a, c] = od(t);
    if (o) {
      const f = r[t] = id(
        o,
        s
      );
      qt(e, a, f, c);
    } else i && (Zf(e, a, i, c), r[t] = void 0);
  }
}
const td = /(Once|Passive|Capture)$/, nd = /^on:?(?:Once|Passive|Capture)$/;
function od(e) {
  let t, n;
  for (; (n = e.match(td)) && !nd.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : sn(e.slice(2)), t];
}
let cs = 0;
const sd = /* @__PURE__ */ Promise.resolve(), rd = () => cs || (sd.then(() => cs = 0), cs = Date.now());
function id(e, t) {
  const n = (o) => {
    if (!o._vts)
      o._vts = Date.now();
    else if (o._vts <= n.attached)
      return;
    const s = n.value;
    if (W(s)) {
      const r = o.stopImmediatePropagation;
      o.stopImmediatePropagation = () => {
        r.call(o), o._stopped = !0;
      };
      const i = s.slice(), a = [o];
      for (let c = 0; c < i.length && !o._stopped; c++) {
        const f = i[c];
        f && it(
          f,
          t,
          5,
          a
        );
      }
    } else
      it(
        s,
        t,
        5,
        [o]
      );
  };
  return n.value = e, n.attached = rd(), n;
}
const oi = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, ad = (e, t, n, o, s, r) => {
  const i = s === "svg";
  t === "class" ? qf(e, o, i) : t === "style" ? Za(e, n, o) : Fo(t) ? Lo(t) || ed(e, t, n, o, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : ld(e, t, o, i)) ? (ti(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && ei(e, t, o, i, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (cd(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !we(o))) ? ti(e, Fe(t), o, r, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), ei(e, t, o, i));
};
function ld(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && oi(t) && X(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return oi(t) && we(n) ? !1 : t in e;
}
function cd(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = Fe(t);
  return Array.isArray(n) ? n.some((s) => Fe(s) === o) : Object.keys(n).some((s) => Fe(s) === o);
}
const zo = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return W(t) ? (n) => po(t, n) : t;
};
function fd(e) {
  e.target.composing = !0;
}
function si(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Jt = /* @__PURE__ */ Symbol("_assign"), lo = /* @__PURE__ */ Symbol("_initialValue");
function fs(e, t, n) {
  return t && (e = e.trim()), n && (e = sr(e)), e;
}
const el = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[lo] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[lo] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Jt] = zo(s);
    const r = o || s.props && s.props.type === "number";
    qt(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Jt](fs(e.value, n, r));
    }), (n || r) && qt(e, "change", () => {
      e.value = fs(e.value, n, r);
    }), t || (qt(e, "compositionstart", fd), qt(e, "compositionend", si), qt(e, "change", si));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", r = e[lo];
    delete e[lo], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[Jt](fs(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: r } }, i) {
    if (e[Jt] = zo(i), e.composing) return;
    const a = (r || e.type === "number") && !/^0\d/.test(e.value) ? sr(e.value) : e.value, c = t ?? "";
    if (a === c)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === c) || (e.value = c);
  }
}, dd = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[Jt] = zo(n), qt(e, "change", () => {
      const o = e._modelValue, s = pd(e), r = e.checked, i = e[Jt];
      if (W(o)) {
        const a = Ki(o, s), c = a !== -1;
        if (r && !c)
          i(o.concat(s));
        else if (!r && c) {
          const f = [...o];
          f.splice(a, 1), i(f);
        }
      } else if (hn(o)) {
        const a = new Set(o);
        r ? a.add(s) : a.delete(s), i(a);
      } else
        i(tl(e, r));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: ri,
  beforeUpdate(e, t, n) {
    e[Jt] = zo(n), ri(e, t, n);
  }
};
function ri(e, { value: t, oldValue: n }, o) {
  e._modelValue = t;
  let s;
  if (W(t))
    s = Ki(t, o.props.value) > -1;
  else if (hn(t))
    s = t.has(o.props.value);
  else {
    if (t === n) return;
    s = vn(t, tl(e, !0));
  }
  e.checked !== s && (e.checked = s);
}
function pd(e) {
  return "_value" in e ? e._value : e.value;
}
function tl(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const ud = /* @__PURE__ */ Ae({ patchProp: ad }, Uf);
let ii;
function hd() {
  return ii || (ii = wf(ud));
}
const gd = ((...e) => {
  const t = hd().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = xd(o);
    if (!s) return;
    const r = t._component;
    !X(r) && !r.render && !r.template && (r.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, md(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function md(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function xd(e) {
  return we(e) ? document.querySelector(e) : e;
}
const yd = {
  CHAT_CHANGED: "chat_id_changed",
  CHARACTER_EDITED: "character_edited",
  CHARACTER_DELETED: "characterDeleted",
  CHARACTER_RENAMED: "character_renamed"
};
class tt extends Error {
  constructor(t, n) {
    super(t, n), this.name = "TavernAdapterError";
  }
}
function nl() {
  return globalThis.SillyTavern;
}
function bd(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function mr() {
  var e;
  try {
    return typeof ((e = nl()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Lt() {
  const e = nl();
  if (!e || typeof e.getContext != "function")
    throw new tt(
      "无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。"
    );
  let t;
  try {
    t = e.getContext();
  } catch (n) {
    throw new tt("无法连接酒馆：调用 SillyTavern.getContext() 失败。", {
      cause: n
    });
  }
  if (!t || typeof t != "object")
    throw new tt("无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。");
  return t;
}
function Wn() {
  let e;
  try {
    e = Lt();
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
function vd() {
  let e;
  try {
    e = Lt().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...yd };
  if (t && typeof t == "object")
    for (const [o, s] of Object.entries(t))
      typeof s == "string" && (n[o] = s);
  if (e && typeof e == "object")
    for (const [o, s] of Object.entries(e))
      typeof s == "string" && (n[o] = s);
  return n;
}
function wd() {
  let e;
  try {
    e = Lt().eventSource;
  } catch {
    e = void 0;
  }
  if (e && typeof e.on == "function")
    return e;
  const t = globalThis.eventSource;
  if (t && typeof t.on == "function")
    return t;
  throw new tt("无法订阅酒馆事件：eventSource 不可用。");
}
function _d(e) {
  const t = vd();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function tn(e, t) {
  if (typeof t != "function")
    throw new tt("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new tt("订阅酒馆事件失败：事件名不能为空。");
  const n = _d(e), o = wd();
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
function kd() {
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
function $d() {
  let e;
  try {
    const o = Lt();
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
    const o = kd();
    o && (t["X-CSRF-Token"] = o);
  }
  return t;
}
async function Sd(e) {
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
async function Cd(e, t) {
  if (!e || typeof e != "object")
    throw new tt("保存角色卡失败：当前角色不存在或尚未加载。");
  const n = e.avatar;
  if (typeof n != "string" || n.trim() === "")
    throw new tt(
      "保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。"
    );
  const o = globalThis.fetch;
  if (typeof o != "function")
    throw new tt("保存角色卡失败：当前环境不支持 fetch。");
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
    throw new tt("保存角色卡失败：小手机状态无法序列化为 JSON。", {
      cause: f
    });
  }
  let i;
  try {
    i = await o("/api/characters/merge-attributes", {
      method: "POST",
      headers: $d(),
      body: r
    });
  } catch (f) {
    throw new tt(
      `保存角色卡失败：无法连接酒馆服务器（${bd(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const f = i && typeof i.status == "number" ? i.status : 0, d = i && typeof i.statusText == "string" ? i.statusText : "", u = await Sd(i), p = f ? `HTTP ${f}${d ? ` ${d}` : ""}` : "未知状态";
    throw new tt(
      `保存角色卡失败：酒馆返回 ${p}${u ? `（${u}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, c = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  c.smallphone = t, a.extensions = c, e.data = a;
}
const ol = "smallphone", jt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, Ad = 0, Ed = 1;
class Es extends Error {
  constructor(t, n) {
    super(t, n), this.name = "CardStateError";
  }
}
function xe(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function he(e, t = "") {
  return typeof e == "string" ? e : t;
}
function xr(e) {
  return typeof e == "string" && e.trim() !== "" ? e : void 0;
}
function wn(e) {
  if (typeof e != "string") return e;
  const t = e.trim();
  if (!t || !/^[\[{]/.test(t)) return e;
  try {
    return JSON.parse(t);
  } catch {
    return e;
  }
}
function sl(e) {
  const t = wn(e);
  return xe(t) ? t : {};
}
function _n(e) {
  const t = wn(e);
  return Array.isArray(t) ? t : [];
}
function Ms(e) {
  if (Array.isArray(e))
    return e.map((t) => Ms(t));
  if (xe(e)) {
    const t = {};
    for (const [n, o] of Object.entries(e))
      t[n] = Ms(o);
    return t;
  }
  return e;
}
function rl(e) {
  if (!e || typeof e != "object") return {};
  const t = e.data;
  if (!xe(t)) return {};
  const n = t.extensions;
  if (!xe(n)) return {};
  const o = n[jt.extension];
  if (!xe(o)) return {};
  const s = wn(o[jt.variables]);
  return xe(s) ? s : {};
}
function Md(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!xe(t)) return;
  const n = t.extensions;
  if (xe(n))
    return n[ol];
}
function il(e) {
  if (!xe(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!xe(t) || !xe(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!xe(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !xe(n.map) || !xe(e.modules)) return !1;
  const o = e.settings;
  return !(!xe(o) || !xe(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function Td(e) {
  const t = sl(e);
  return {
    id: xr(t.id) ?? "user",
    // 默认姓名保留 {{user}} 模板，由酒馆/上层按当前用户名替换；不把它当固定文字。
    name: he(t.name, "{{user}}"),
    nickname: he(t.nickname),
    avatar: he(t.avatar),
    email: he(t.email),
    bio: he(t.bio),
    state: he(t.state),
    phoneBg: he(t.phoneBg),
    chatListBg: he(t.chatListBg),
    font: he(t.font),
    roleCode: Ad
  };
}
function zd(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = t.length;
    t.push({
      id: xr(n.id) ?? `legacy-contact-${o + 1}`,
      name: he(n.name),
      nickname: he(n.nickname),
      avatar: he(n.avatar),
      email: he(n.email),
      chatBg: he(n.chatBg),
      dynamicBg: he(n.dynamicBg),
      onlineStyle: he(n.onlineStyle),
      roleCode: Ed + o
    });
  }
  return t;
}
function ai(e) {
  const t = wn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function Nd(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = t.length;
    t.push({
      id: xr(n.id) ?? `legacy-group-${o + 1}`,
      name: he(n.name),
      avatar: he(n.avatar),
      mainMembers: ai(n.mainMembers),
      otherMembers: ai(n.otherMembers),
      description: he(n.description),
      chatBg: he(n.chatBg)
    });
  }
  return t;
}
function li(e) {
  return _n(e).filter((t) => typeof t == "string" && t !== "");
}
function Id(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = he(n.url);
    o && t.push({
      url: o,
      artist: he(n.artist),
      title: he(n.title)
    });
  }
  return t;
}
function Od(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = he(n.name), s = he(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function No(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = he(n.name), s = he(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function Rd(e) {
  const t = No(e[jt.stickers]), n = No(e[jt.stickerLibrary]), o = [], s = /* @__PURE__ */ new Set();
  for (const r of [...t, ...n]) {
    const i = `${r.name}\0${r.url}`;
    s.has(i) || (s.add(i), o.push(r));
  }
  return o;
}
function jd(e) {
  const t = wn(e);
  return xe(t) ? Ms(t) : { name: "", districts: [] };
}
function Dd(e, t) {
  return {
    backgrounds: li(e.backgrounds),
    randomAvatars: li(e.randomAvatars),
    music: Id(e.music),
    fonts: Od(e.fonts),
    stickers: Rd(t),
    map: jd(e.map)
  };
}
function Pd(e, t = Date.now()) {
  const n = rl(e), o = sl(n[jt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: Td(o.user),
      contacts: zd(o.characters),
      groups: Nd(o.groups)
    },
    assets: Dd(o, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function Fd(e) {
  const t = rl(e), n = wn(t[jt.phoneData]);
  return xe(n) && Object.keys(n).length > 0 ? !0 : No(t[jt.stickers]).length > 0 || No(t[jt.stickerLibrary]).length > 0;
}
function Ts(e) {
  const t = Md(e);
  if (t != null) {
    if (!il(t))
      throw new Es(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: Pd(e),
    isNew: !0,
    source: Fd(e) ? "legacy" : "empty"
  };
}
async function Ld(e, t) {
  if (!e || typeof e != "object")
    throw new Es("保存小手机数据失败：当前没有可保存的角色。");
  if (!il(t))
    throw new Es("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, o = Date.now(), s = o > n ? o : n + 1, r = { ...t, updatedAt: s };
  await Cd(e, r), t.updatedAt = s;
  const i = xe(e.data) ? e.data : {}, a = xe(i.extensions) ? i.extensions : {};
  return a[ol] = t, i.extensions = a, e.data = i, t;
}
function Hd(e, t = {}) {
  if (typeof e != "function") return () => {
  };
  const n = Array.isArray(t.events) && t.events.length > 0 ? t.events.filter((i) => typeof i == "string" && i !== "") : ["CHAT_CHANGED", "CHARACTER_EDITED"], o = [];
  for (const i of n)
    try {
      o.push(
        tn(i, () => {
          let a = null;
          try {
            a = Wn();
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
      i = Wn();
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
const A = /* @__PURE__ */ Gn({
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
let It = null, At = null, ds = !1;
function Io(e) {
  return e instanceof Error ? e.message : String(e);
}
async function al() {
  if (!(A.initialized || ds)) {
    ds = !0;
    try {
      if (!mr()) {
        A.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = Wn();
      if (A.character = e, !e) {
        A.error = "当前没有选中角色卡，请先进到一张角色卡。", A.ready = !0, A.initialized = !0;
        return;
      }
      const t = Ts(e);
      A.state = t.state, A.savedAt = t.state.updatedAt || null, A.error = null, A.ready = !0, A.initialized = !0, t.isNew && await Jo(), It == null || It(), It = Hd((n) => {
        var o;
        if (!n) {
          A.character = null, A.state = null, A.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((o = A.character) == null ? void 0 : o.avatar) && A.state) {
          if (!A.saving)
            try {
              const s = Ts(n);
              s.source === "smallphone" && (A.state = s.state, A.character = n);
            } catch (s) {
              A.error = Io(s);
            }
          return;
        }
        ll(n);
      });
    } catch (e) {
      A.error = Io(e), A.ready = !0, A.initialized = !0;
    } finally {
      ds = !1;
    }
  }
}
async function ll(e = Wn()) {
  try {
    if (At && (clearTimeout(At), At = null), A.character = e, A.error = null, A.activeModule = null, A.activeConversation = null, !e) {
      A.state = null, A.error = "当前没有选中角色卡。";
      return;
    }
    const t = Ts(e);
    A.state = t.state, A.savedAt = t.state.updatedAt || null, A.saveError = null, t.isNew && await Jo();
  } catch (t) {
    A.state = null, A.error = Io(t);
  }
}
function on(e = 350) {
  At && clearTimeout(At), At = setTimeout(() => {
    At = null, Jo();
  }, e);
}
async function Jo() {
  const e = A.character, t = A.state;
  if (!e || !t) return !1;
  A.saving = !0;
  try {
    return await Ld(/* @__PURE__ */ ee(e), /* @__PURE__ */ ee(t)), A.savedAt = t.updatedAt, A.saveError = null, !0;
  } catch (n) {
    return A.saveError = Io(n), !1;
  } finally {
    A.saving = !1;
  }
}
function ci() {
  A.visible = !0, A.initialized || al();
}
function ps() {
  A.visible = !1;
}
function co(e) {
  A.activeModule = e, A.activeConversation = null;
}
function xn() {
  A.activeModule = null, A.activeConversation = null;
}
function Bd(e, t = "messages") {
  A.activeModule = t, A.activeConversation = e;
}
function Vd() {
  At && clearTimeout(At), It == null || It(), It = null;
}
const Ud = 4, Yd = 2, cl = 1, qd = 65535, Kd = 0, Wd = 255, Gd = 0, zs = 2e3, fi = 2099;
class nn extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const Jd = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, Xd = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function ze(e) {
  return String(e).padStart(2, "0");
}
function Qd(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function Zd(e, t) {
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
      return Qd(e) ? 29 : 28;
    default:
      return 0;
  }
}
function fl(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > Zd(e.year, e.month) ? `${e.year} 年 ${ze(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function di(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new nn(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new nn(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function ep(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new nn("日期时间无效：Invalid Date");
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
    throw new nn(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = Jd.exec(t);
  if (!n)
    throw new nn(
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
function Ns(e, t, n) {
  let o, s, r;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, s = e.floor, r = e.roleCode) : (o = e, s = t, r = n), di("楼层号 floor", s, cl, qd), di("角色编码 roleCode", r, Kd, Wd);
  const i = ep(o);
  if (i.year < zs || i.year > fi)
    throw new nn(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${zs}–${fi}`
    );
  const a = fl(i);
  if (a !== null)
    throw new nn(`日期时间无效：${a}`);
  const c = s.toString(16).toUpperCase().padStart(Ud, "0"), f = r.toString(16).toUpperCase().padStart(Yd, "0"), d = ze(i.year % 100) + ze(i.month) + ze(i.day) + ze(i.hour) + ze(i.minute) + ze(i.second);
  return `${c}${d}${f}`;
}
function Is(e) {
  if (typeof e != "string")
    return null;
  const t = Xd.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < cl)
    return null;
  const s = {
    year: zs + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (fl(s) !== null)
    return null;
  const r = t[8], i = parseInt(r, 16), a = `${s.year}-${ze(s.month)}-${ze(s.day)} ${ze(s.hour)}:${ze(s.minute)}:${ze(s.second)}`, c = s.second === 0 ? `${ze(s.hour)}:${ze(s.minute)}` : `${ze(s.hour)}:${ze(s.minute)}:${ze(s.second)}`;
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
    time: c,
    roleCode: i,
    roleHex: r,
    isSelf: i === Gd
  };
}
function Xo(e) {
  return typeof e == "string" && Is(e) !== null;
}
const tp = /^(私聊|群聊)\s*[:：]\s*(.*)$/, np = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, op = /^[0-9A-Za-z]{18}$/, sp = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, rp = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function ip(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (p, g, m, w) => {
    var b;
    (b = t.onIssue) == null || b.call(t, { line: p, code: g, message: m, raw: w });
  }, o = e.split(/\r\n|\r|\n/), s = [];
  let r = null, i = null;
  for (let p = 0; p < o.length; p += 1) {
    const g = o[p], m = p + 1, w = g.trim();
    if (w === "")
      continue;
    const b = tp.exec(w);
    if (b !== null) {
      const ie = b[2].trim();
      if (i = null, ie === "") {
        r = null, n(m, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", g);
        continue;
      }
      r = {
        kind: b[1] === "私聊" ? "private" : "group",
        conversationName: ie,
        startLine: m
      };
      continue;
    }
    const k = w.split(/\s+/, 1)[0] ?? "";
    if (!op.test(k))
      continue;
    if (r === null) {
      n(m, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", g);
      continue;
    }
    const $ = np.exec(w);
    if ($ === null) {
      n(m, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", g);
      continue;
    }
    const _ = $[1], B = Is(_);
    if (B === null) {
      n(m, "invalid-id", `消息编号无效：${_}`, g);
      continue;
    }
    const Q = Number($[2]), V = Number($[3]), F = $[4] === void 0 ? 0 : Number($[4]);
    if (Q !== B.hour || V !== B.minute || F !== B.second) {
      n(
        m,
        "time-mismatch",
        `显示时间 ${String(Q).padStart(2, "0")}:${String(V).padStart(2, "0")}:${String(F).padStart(2, "0")} 与编号中的时间 ${B.dateTime} 不一致`,
        g
      );
      continue;
    }
    const G = $[5].trim();
    let ve, oe;
    if (r.kind === "group") {
      const ie = /^(\S+)\s+(\S.*)$/.exec(G);
      if (ie === null || ie[1].startsWith("@")) {
        n(m, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", g);
        continue;
      }
      ve = ie[1], oe = ie[2].trim();
    } else
      ve = r.conversationName, oe = G;
    const K = {
      kind: r.kind,
      conversationName: r.conversationName,
      sender: ve,
      text: oe,
      decoded: B,
      line: m,
      raw: g
    };
    i === null && (i = {
      kind: r.kind,
      conversationName: r.conversationName,
      startLine: r.startLine,
      messages: []
    }, s.push(i)), i.messages.push(K);
  }
  const a = /* @__PURE__ */ new Map();
  for (const p of s)
    for (const g of p.messages)
      a.has(g.decoded.id) || a.set(g.decoded.id, g.sender);
  const c = /* @__PURE__ */ new Map(), f = (p) => {
    var b;
    const g = a.get(p);
    if (g !== void 0)
      return g;
    if (c.has(p))
      return c.get(p) ?? null;
    const m = (b = t.resolveSender) == null ? void 0 : b.call(t, p), w = typeof m == "string" && m.trim() !== "" ? m.trim() : null;
    return c.set(p, w), w;
  }, d = (p) => {
    const { text: g, line: m, raw: w } = p, b = [], k = /* @__PURE__ */ new Set(), $ = g.replace(sp, (oe, K) => (Is(K) === null ? n(m, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${K}`, w) : k.has(K) || (k.add(K), b.push(K)), " ".repeat(oe.length))), _ = [], B = /* @__PURE__ */ new Set();
    for (const oe of $.matchAll(rp)) {
      const K = oe[1];
      B.has(K) || (B.add(K), _.push(K));
    }
    const Q = /* @__PURE__ */ new Map();
    for (const oe of b) {
      const K = f(oe);
      K !== null && Q.set(oe, K);
    }
    const V = b[0] ?? null, F = V === null ? null : Q.get(V) ?? null, G = [..._], ve = new Set(G);
    for (const oe of b) {
      const K = Q.get(oe);
      K !== void 0 && !ve.has(K) && (ve.add(K), G.push(K));
    }
    return { quotedId: V, quotedIds: b, quotedSender: F, mentions: _, mentionedNames: G };
  }, u = [];
  for (const p of s) {
    const g = {
      kind: p.kind,
      conversationName: p.conversationName,
      messages: [],
      startLine: p.startLine
    };
    for (const m of p.messages) {
      const w = d(m);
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
    u.push(g);
  }
  return { blocks: u };
}
function ap(e, t = {}) {
  const { blocks: n } = ip(e, t), o = [];
  for (const s of n)
    for (const r of s.messages)
      o.push(r);
  return o;
}
const lp = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, cp = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, fp = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Kt(e) {
  return String(e).padStart(2, "0");
}
function dp(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function pp(e) {
  const { year: t, month: n, day: o } = dp(e);
  return `${t}-${Kt(n)}-${Kt(o)}`;
}
function up(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = pp(t.date), s = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, r = Math.min(Math.max(s, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), c = [];
  let f = null;
  for (let d = 0; d < a.length; d += 1) {
    const u = a[d], p = d + 1, g = u.trim();
    if (g === "") {
      c.push(u);
      continue;
    }
    const m = lp.exec(g);
    if (m) {
      f = {
        kind: m[1] === "私聊" ? "private" : "group",
        conversationName: m[2].trim()
      }, c.push(u);
      continue;
    }
    if (f === null) {
      c.push(u);
      continue;
    }
    const w = cp.exec(g);
    if (w && Xo(w[1])) {
      i.add(w[1]), n.ids.push({
        line: p,
        id: w[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), c.push(u);
      continue;
    }
    const b = fp.exec(g);
    if (!b) {
      c.push(u);
      continue;
    }
    const k = Number(b[1]), $ = Number(b[2]), _ = b[3].trim();
    if (k > 23 || $ > 59 || _ === "") {
      n.skippedLines.push(p), c.push(u);
      continue;
    }
    let B, Q;
    if (f.kind === "private")
      B = f.conversationName, Q = _;
    else {
      const K = _.search(/\s/);
      if (K <= 0) {
        n.skippedLines.push(p), c.push(u);
        continue;
      }
      if (B = _.slice(0, K), Q = _.slice(K + 1).trim(), Q === "") {
        n.skippedLines.push(p), c.push(u);
        continue;
      }
    }
    const V = Math.min(Math.max(Math.floor(t.roleCodeForSender(B, f.kind, f.conversationName)), 0), 255);
    let F = 0, G = "";
    for (; F < 60; F += 1) {
      const K = Ns({
        dateTime: `${o} ${Kt(k)}:${Kt($)}:${Kt(F)}`,
        floor: r,
        roleCode: V
      });
      if (!i.has(K)) {
        G = K;
        break;
      }
    }
    if (G === "") {
      n.skippedLines.push(p), c.push(u);
      continue;
    }
    i.add(G), n.ids.push({ line: p, id: G, kind: f.kind, conversationName: f.conversationName, sender: B });
    const ve = `${Kt(k)}:${Kt($)}`, oe = f.kind === "private" ? Q : `${B} ${Q}`;
    c.push(`${G} ${ve} ${oe}`);
  }
  return n.text = c.join(`
`), n;
}
function Me(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function us(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Os(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function dl(e) {
  return !Me(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: us(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: us(e.mentions),
    mentionedNames: us(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode,
    ...e.unread === !0 ? { unread: !0 } : {},
    ...typeof e.sourceChatId == "string" ? { sourceChatId: e.sourceChatId } : {},
    ...typeof e.sourceFloor == "number" && Number.isFinite(e.sourceFloor) ? { sourceFloor: e.sourceFloor } : {}
  };
}
function hp(e, t = !1, n = {}) {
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
function hs(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function gp(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && !!e.unread == !!t.unread && e.sourceChatId === t.sourceChatId && e.sourceFloor === t.sourceFloor && hs(e.quotedIds, t.quotedIds) && hs(e.mentions, t.mentions) && hs(e.mentionedNames, t.mentionedNames);
}
function pl() {
  var n;
  const e = (n = A.state) == null ? void 0 : n.modules;
  if (!Me(e)) return [];
  const t = e.messages;
  return !Me(t) || !Array.isArray(t.records) ? [] : t.records;
}
function mp() {
  const e = A.state;
  if (!e) return null;
  Me(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (Me(n) && Array.isArray(n.records))
    return n;
  const o = { records: [] };
  return t.messages = o, o;
}
function eo() {
  const e = pl();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = dl(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort(Os);
}
function xp(e, t) {
  return eo().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function go(e, t) {
  return `${e}:${t}`;
}
function ul() {
  var i;
  const e = (i = A.state) == null ? void 0 : i.profile, t = eo(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const a of t) {
    const c = go(a.kind, a.conversationName);
    n.set(c, a), o.set(c, (o.get(c) ?? 0) + 1);
  }
  const s = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const c = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = go("private", c);
    s.push({
      key: f,
      kind: "private",
      name: c,
      title: typeof a.nickname == "string" && a.nickname || a.name || "未命名联系人",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(f) ?? null,
      messageCount: o.get(f) ?? 0
    });
  }
  const r = [];
  for (const a of (e == null ? void 0 : e.groups) ?? []) {
    if (!a || typeof a != "object") continue;
    const c = typeof a.name == "string" ? a.name : "", f = go("group", c);
    r.push({
      key: f,
      kind: "group",
      name: c,
      title: c || "未命名群聊",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(f) ?? null,
      messageCount: o.get(f) ?? 0
    });
  }
  return { private: s, group: r };
}
function pi(e) {
  if (typeof e != "string" || e.trim() === "") return null;
  const t = e.trim(), n = ul();
  return n.private.find((o) => o.name === t || o.title === t) ?? n.group.find((o) => o.name === t || o.title === t) ?? null;
}
function fo() {
  return { parsed: 0, added: 0, updated: 0 };
}
let mo = null;
function ui(e, t = null) {
  mo = e !== null && typeof t == "string" && t !== "" ? { kind: e, name: t } : null;
}
function hi(e, t) {
  var r;
  const n = (r = A.state) == null ? void 0 : r.modules;
  if (!Me(n)) return !1;
  const o = n.messages;
  if (!Me(o) || !Array.isArray(o.records)) return !1;
  let s = !1;
  for (const i of o.records)
    Me(i) && (i.kind !== e || i.conversationName !== t || i.unread === !0 && (delete i.unread, s = !0));
  return s && on(), s;
}
function yp() {
  var o;
  const e = (o = A.state) == null ? void 0 : o.modules;
  if (!Me(e)) return 0;
  const t = e.messages;
  if (!Me(t) || !Array.isArray(t.records)) return 0;
  let n = 0;
  for (const s of t.records)
    Me(s) && s.unread === !0 && (delete s.unread, n += 1);
  return n > 0 && on(), n;
}
function bp(e, t) {
  return mo !== null && mo.kind === e && mo.name === t;
}
function vp() {
  var n;
  const e = (n = A.state) == null ? void 0 : n.modules;
  if (!Me(e)) return /* @__PURE__ */ new Set();
  const t = e.messages;
  return !Me(t) || !Array.isArray(t.ignoredIds) ? /* @__PURE__ */ new Set() : new Set(t.ignoredIds.filter((o) => typeof o == "string"));
}
function wp(e) {
  var r;
  if (typeof e != "string" || !Xo(e)) return { ok: !1, error: "消息编号无效。" };
  const t = (r = A.state) == null ? void 0 : r.modules;
  if (!Me(t)) return { ok: !1, error: "当前没有可用的消息总账。" };
  const n = t.messages;
  if (!Me(n) || !Array.isArray(n.records))
    return { ok: !1, error: "当前没有可用的消息总账。" };
  const o = n.records.findIndex((i) => Me(i) && i.id === e);
  if (o < 0) return { ok: !1, error: "没有找到这条消息（可能已经删除）。" };
  n.records.splice(o, 1), Array.isArray(n.ignoredIds) || (n.ignoredIds = []);
  const s = n.ignoredIds;
  return s.includes(e) || s.push(e), on(), { ok: !0, id: e };
}
function _p() {
  return eo().filter((e) => e.unread === !0).length;
}
function kp(e, t, n) {
  var r, i;
  const o = ((i = (r = A.state) == null ? void 0 : r.profile) == null ? void 0 : i.contacts) ?? [];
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
function $p() {
  try {
    const e = Lt(), t = e.chatId;
    if (typeof t == "string") return t;
    if (typeof e.getCurrentChatId == "function") {
      const n = e.getCurrentChatId();
      if (typeof n == "string") return n;
    }
  } catch {
  }
  return "";
}
function xo(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !A.state) return fo();
  const n = /* @__PURE__ */ new Map();
  for (const g of pl()) {
    const m = dl(g);
    m !== null && n.set(m.id, m);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(yr().length + 1, 65535), s = t.date ?? /* @__PURE__ */ new Date(), r = typeof t.sourceChatId == "string" ? t.sourceChatId : $p(), i = up(e, { floor: o, date: s, roleCodeForSender: kp }), a = ap(i.text, {
    resolveSender: (g) => {
      var m;
      return ((m = n.get(g)) == null ? void 0 : m.sender) ?? null;
    }
  }).filter((g) => !vp().has(g.id)), c = mp();
  if (!c) return fo();
  let f = 0, d = 0, u = 0;
  const p = new Set(a.map((g) => g.id));
  for (const [g, m] of [...n]) {
    const w = m.sourceChatId ?? "", b = m.sourceFloor ?? m.floor;
    w === r && b === o && !p.has(g) && (n.delete(g), u += 1);
  }
  if (a.length === 0)
    return u === 0 ? fo() : (c.records = [...n.values()].sort(Os), on(), { parsed: 0, added: 0, updated: 0, removed: u });
  for (const g of a) {
    const m = hp(
      g,
      !bp(g.kind, g.conversationName),
      { sourceChatId: r, sourceFloor: o }
    ), w = n.get(m.id);
    if (w === void 0) {
      n.set(m.id, m), f += 1;
      continue;
    }
    const b = {
      ...w,
      ...m,
      quotedIds: [...m.quotedIds],
      mentions: [...m.mentions],
      mentionedNames: [...m.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: m.quotedId !== null ? m.quotedSender ?? w.quotedSender : null
    };
    w.unread === !0 ? b.unread = !0 : delete b.unread, gp(w, b) || (n.set(m.id, b), d += 1);
  }
  for (const [g, m] of n) {
    if (m.quotedId === null || m.quotedSender !== null) continue;
    const w = n.get(m.quotedId);
    w !== void 0 && w.sender !== "" && (n.set(g, { ...m, quotedSender: w.sender }), d += 1);
  }
  return f === 0 && d === 0 && u === 0 ? { parsed: a.length, added: 0, updated: 0, removed: 0 } : (c.records = [...n.values()].sort(Os), on(), { parsed: a.length, added: f, updated: d, removed: u });
}
function yo(e) {
  return !Me(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function yr() {
  try {
    const e = Lt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const gi = 30;
function Rs(e = gi) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!A.state) return t;
  const n = yr();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : gi, s = [], r = [];
  for (let i = n.length - 1; i >= 0 && s.length < o; i -= 1) {
    const a = n[i];
    yo(a) && (s.push(a), r.push(i));
  }
  s.reverse(), r.reverse();
  for (let i = 0; i < s.length; i += 1) {
    const a = s[i];
    t.scanned += 1;
    const c = xo(a.mes, {
      floor: r[i] + 1,
      date: js(a)
    });
    t.parsed += c.parsed, t.added += c.added, t.updated += c.updated;
  }
  return t;
}
function Sp(e) {
  for (const n of e)
    if (yo(n)) return xo(n.mes);
  const t = yr();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const s = t[o];
    if (yo(s))
      return xo(s.mes, {
        floor: o + 1,
        date: js(s)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (yo(o))
      return xo(o.mes, {
        floor: n + 1,
        date: js(o)
      });
  }
  return null;
}
function js(e) {
  const t = Me(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const Cp = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let hl = [];
function Ap() {
  mi();
  const e = [];
  for (const t of Cp)
    try {
      e.push(
        tn(t, (...n) => {
          try {
            Sp(n);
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
      tn("MESSAGE_SENT", () => {
        try {
          zp();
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
      tn("CHAT_CHANGED", () => {
        try {
          Rs();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return hl = e, mi;
}
function mi() {
  for (const e of hl.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const Pe = /* @__PURE__ */ new Map(), Ds = "smallphone_outbox_v1";
function Oo() {
  try {
    if (typeof sessionStorage > "u") return;
    if (Pe.size === 0) {
      sessionStorage.removeItem(Ds);
      return;
    }
    sessionStorage.setItem(Ds, JSON.stringify([...Pe.values()]));
  } catch {
  }
}
function Ep(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return typeof t.id == "string" && Xo(t.id) && (t.kind === "private" || t.kind === "group") && typeof t.conversationName == "string" && t.conversationName !== "" && typeof t.text == "string" && t.text !== "" && typeof t.createdAt == "number" && Number.isFinite(t.createdAt);
}
function Mp() {
  if (!(typeof sessionStorage > "u"))
    try {
      const e = sessionStorage.getItem(Ds);
      if (!e) return;
      const t = JSON.parse(e);
      if (!Array.isArray(t)) return;
      Pe.clear(), gl();
      for (const n of t) {
        if (!Ep(n)) continue;
        const o = {
          id: n.id,
          kind: n.kind,
          conversationName: n.conversationName,
          text: n.text,
          createdAt: n.createdAt
        };
        Pe.set(o.id, o), Qe.some((s) => s.id === o.id) || Qe.push({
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
const Qe = /* @__PURE__ */ Gn([]);
function Tp(e, t) {
  return Qe.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function gl() {
  for (let e = Qe.length - 1; e >= 0; e -= 1) {
    const t = Qe[e];
    Pe.has(t.id) || Qe.splice(e, 1);
  }
}
function zp() {
  let e = 0;
  for (const t of Qe)
    t.status === "expanded" && (t.status = "sent", e += 1);
  return e;
}
function Np(e) {
  if (typeof e != "string" || e === "") return { ok: !1, error: "消息编号无效。" };
  if (Pe.get(e) === void 0)
    return Qe.find((s) => s.id === e) ? { ok: !1, error: "这条消息已经展开到酒馆输入栏了，不能在手机里撤回。" } : { ok: !1, error: "没有找到这条待发送消息（可能已发送或页面已刷新）。" };
  try {
    if (typeof document < "u") {
      const o = document.querySelector("#send_textarea");
      if (o && typeof o.value == "string" && o.value.includes(Fs(e))) {
        let s = o.value.split(Fs(e)).join("");
        s = s.trim() === "" ? "" : s.replace(/\s+$/, ""), br(o, s);
      }
    }
  } catch (o) {
    return { ok: !1, error: `无法更新酒馆输入栏：${Ps(o)}` };
  }
  Pe.delete(e);
  const n = Qe.findIndex((o) => o.id === e);
  return n >= 0 && Qe.splice(n, 1), Oo(), { ok: !0, id: e };
}
function Ps(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function Ip(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = Lt();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let s = e.getTime(), r = Ns({ dateTime: new Date(s), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (Pe.has(r) || Qe.some((c) => c.id === r)); i += 1)
    s += 1e3, r = Ns({ dateTime: new Date(s), floor: o, roleCode: 0 });
  return r;
}
function Op(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function br(e, t) {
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
function Fs(e) {
  return `(${e})`;
}
function Rp(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function jp(e, t) {
  const n = Fs(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : Rp(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function Dp(e, t, n) {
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
    r = Ip(/* @__PURE__ */ new Date());
  } catch (c) {
    return { ok: !1, error: `生成消息编号失败：${Ps(c)}` };
  }
  const i = Date.now();
  Pe.set(r, { id: r, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; Pe.size > a; ) {
    const c = Pe.keys().next().value;
    if (c === void 0) break;
    Pe.delete(c);
  }
  Oo();
  try {
    br(s, jp(s.value, r));
  } catch (c) {
    return Pe.delete(r), Oo(), { ok: !1, error: `无法写入酒馆输入栏：${Ps(c)}` };
  }
  return Qe.push({
    id: r,
    kind: e,
    conversationName: t,
    text: o,
    createdAt: i,
    status: "pending"
  }), { ok: !0, id: r };
}
const xi = /\(([0-9A-F]{18})\)/g;
function vr(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  xi.lastIndex = 0;
  const o = t.replace(xi, (f, d) => {
    const u = Pe.get(d);
    return u === void 0 || n.some((p) => p.id === d) ? f : (n.push(u), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const s = /\u0001(\d+)\u0001/g;
  let r = "", i = 0, a;
  for (; (a = s.exec(o)) !== null; ) {
    const f = n[Number(a[1])], d = Op(f), u = o.slice(i, a.index);
    u === "" ? r !== "" && (r += `

`) : /^\s+$/.test(u) ? r !== "" ? r += `

` : r += u : (r += u, r = `${r.replace(/\s+$/, "")}

`), r += d, i = s.lastIndex;
  }
  const c = o.slice(i);
  c !== "" && (/^\s+$/.test(c) || (r !== "" && (r += `

`), r += c.replace(/^\s+/, ""))), br(e, r);
  for (const f of n) {
    Pe.delete(f.id);
    const d = Qe.find((u) => u.id === f.id);
    d && (d.status = "expanded");
  }
  return Oo(), !0;
}
function Pp(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function yi(e) {
  if (Pp(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    vr(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function bi(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      vr(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", o);
    }
}
function vi(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      vr(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", o);
    }
}
let Dn = null;
function Fp() {
  return Lp(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", yi, !0), document.addEventListener("keydown", bi, !0), document.addEventListener("submit", vi, !0), Dn = () => {
    document.removeEventListener("click", yi, !0), document.removeEventListener("keydown", bi, !0), document.removeEventListener("submit", vi, !0), Dn = null;
  }, Dn);
}
function Lp() {
  const e = Dn;
  Dn = null, e && e();
}
if (typeof window < "u" && typeof sessionStorage < "u")
  try {
    Mp();
  } catch {
  }
const Hp = ["aria-label"], Bp = /* @__PURE__ */ be({
  __name: "PhoneFab",
  setup(e) {
    const t = L(() => {
      var s, r;
      const n = (s = A.state) == null ? void 0 : s.modules, o = (r = n == null ? void 0 : n.messages) == null ? void 0 : r.records;
      return Array.isArray(o) ? o.filter((i) => i && typeof i == "object" && i.unread === !0).length : 0;
    });
    return (n, o) => (x(), y("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: o[0] || (o[0] = //@ts-ignore
      (...s) => re(ci) && re(ci)(...s))
    }, [
      o[1] || (o[1] = l("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1)),
      o[2] || (o[2] = l("span", { class: "sp-fab-label" }, "小手机", -1)),
      t.value > 0 ? (x(), y("span", {
        key: 0,
        class: "sp-fab-badge",
        "data-sp-test": "fab-unread",
        "aria-label": "有 " + t.value + " 条未读消息"
      }, S(t.value > 99 ? "99+" : t.value), 9, Hp)) : q("", !0)
    ]));
  }
}), Pn = [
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
Pn.map((e) => e.id);
const Vp = 26;
function Up(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function ml(e, t = Vp) {
  const n = Up(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const Yp = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function qp(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(Yp, (s, r) => Xo(r) ? (t = !0, "") : s);
  return t ? n.split(`
`).map((s) => s.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function wr(e) {
  const t = qp(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function Kp(e, t, n) {
  return n ? `回复 ${n.sender}：${ml(wr(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function Wp(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Gp(e) {
  if (!e) return "暂无消息";
  const t = ml(wr(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const Jp = {
  key: 0,
  class: "sp-avatar-initial"
}, Xp = ["src"], Fn = /* @__PURE__ */ be({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ le(!1), o = /* @__PURE__ */ le(!1);
    Be(
      () => t.src,
      () => {
        n.value = !1, o.value = !1;
      }
    );
    const s = L(() => t.src !== "" && !n.value), r = L(() => !s.value || !o.value), i = L(() => Array.from((t.name ?? "").trim())[0] ?? "?"), a = L(() => {
      let c = 0;
      for (const f of t.name ?? "")
        c = c * 31 + f.codePointAt(0) >>> 0;
      return c % 6;
    });
    return (c, f) => (x(), y("span", {
      class: Ce(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + a.value]]),
      "aria-hidden": "true"
    }, [
      r.value ? (x(), y("span", Jp, S(i.value), 1)) : q("", !0),
      s.value ? $o((x(), y("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: f[0] || (f[0] = (d) => o.value = !0),
        onError: f[1] || (f[1] = (d) => n.value = !0)
      }, null, 40, Xp)), [
        [Kf, o.value]
      ]) : q("", !0)
    ], 2));
  }
}), Qp = ["data-conversation-kind", "data-conversation-name"], Zp = { class: "chat-header" }, eu = { class: "chat-identity" }, tu = { class: "chat-identity-text" }, nu = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, ou = { class: "chat-online" }, su = ["aria-label"], ru = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, iu = { class: "sp-chat-empty-title" }, au = { class: "sp-chat-empty-hint" }, lu = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, cu = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], fu = { class: "msg-stack" }, du = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, pu = { class: "msg-bubble sp-msg-bubble" }, uu = ["data-quoted-id", "title"], hu = { class: "msg-quote-text" }, gu = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, mu = ["src", "alt"], xu = ["datetime"], yu = ["data-message-id", "data-local-status", "title"], bu = { class: "msg-stack msg-stack--out" }, vu = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, wu = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, _u = ["src", "alt"], ku = { class: "msg-out-meta" }, $u = { class: "msg-time sp-msg-time" }, Su = ["title"], Cu = ["onClick"], Au = { class: "chat-composer sp-composer" }, Eu = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, Mu = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, Tu = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, zu = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, Nu = {
  key: 0,
  class: "sticker-empty"
}, Iu = {
  key: 1,
  class: "sticker-grid"
}, Ou = ["data-sticker-name", "title", "aria-label", "onClick"], Ru = ["src", "alt"], ju = { class: "sticker-name" }, Du = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, Pu = ["aria-label", "onClick"], Fu = { class: "chat-input-row" }, Lu = ["aria-expanded"], Hu = ["disabled"], Bu = /* @__PURE__ */ be({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = L(() => n.conversation.kind === "group"), r = L(() => xp(n.conversation.kind, n.conversation.name)), i = L(() => Tp(n.conversation.kind, n.conversation.name)), a = L(() => {
      var H;
      return ((H = A.state) == null ? void 0 : H.profile.contacts) ?? [];
    }), c = L(() => {
      var H;
      return ((H = A.state) == null ? void 0 : H.profile.groups) ?? [];
    }), f = L(() => {
      var H;
      return ((H = A.state) == null ? void 0 : H.profile.user.avatar) ?? "";
    }), d = L(() => {
      const H = /* @__PURE__ */ new Map();
      for (const j of eo()) H.set(j.id, j);
      return H;
    }), u = L(() => {
      if (s.value) {
        const j = c.value.find((O) => O.name === n.conversation.name);
        return (j == null ? void 0 : j.chatBg) ?? "";
      }
      const H = a.value.find(
        (j) => (j.nickname || j.name) === n.conversation.name || j.nickname === n.conversation.title
      );
      return (H == null ? void 0 : H.chatBg) ?? "";
    }), p = L(() => u.value !== ""), g = L(
      () => u.value ? { backgroundImage: `url("${u.value.replace(/"/g, "%22")}")` } : {}
    );
    function m(H) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const j = a.value.find((O) => O.nickname === H || O.name === H);
      return (j == null ? void 0 : j.avatar) ?? "";
    }
    function w(H) {
      return H.kind === "private" ? n.conversation.avatar : m(H.sender);
    }
    function b(H) {
      return H.quotedId ? Kp(H.quotedId, H.quotedSender, d.value.get(H.quotedId)) : "";
    }
    function k(H) {
      var Z;
      const O = (((Z = A.state) == null ? void 0 : Z.assets.stickers) ?? []).find((Ee) => Ee.name === H);
      return (O == null ? void 0 : O.url) ?? "";
    }
    function $(H, j) {
      const O = j ? wr(H) : H, Z = [], Ee = /\[表情[：:]([^\]\n]+)\]/g;
      let rn = 0, h;
      for (; (h = Ee.exec(O)) !== null; ) {
        const v = k(h[1].trim());
        v && (h.index > rn && Z.push({ kind: "text", value: O.slice(rn, h.index) }), Z.push({ kind: "sticker", name: h[1].trim(), url: v }), rn = Ee.lastIndex);
      }
      return rn < O.length && Z.push({ kind: "text", value: O.slice(rn) }), Z.length === 0 && Z.push({ kind: "text", value: O }), Z;
    }
    function _(H) {
      const j = /^(\d{4})-(\d{2})-(\d{2})/.exec(H.dateTime);
      return j ? `${Number(j[1])}年${Number(j[2])}月${Number(j[3])}日` : "";
    }
    function B(H) {
      const j = new Date(H);
      return Number.isFinite(j.getTime()) ? `${j.getFullYear()}年${j.getMonth() + 1}月${j.getDate()}日` : "";
    }
    const Q = L(() => {
      const H = [];
      let j = "";
      for (const O of r.value) {
        const Z = _(O), Ee = Z !== j;
        Z !== "" && (j = Z), H.push({ type: "record", key: "r-" + O.id, record: O, dateLabel: Z, showDate: Ee });
      }
      for (const O of i.value) {
        const Z = B(O.createdAt), Ee = Z !== j;
        Z !== "" && (j = Z), H.push({ type: "local", key: "l-" + O.id, bubble: O, dateLabel: Z, showDate: Ee });
      }
      return H;
    }), V = /* @__PURE__ */ le(""), F = /* @__PURE__ */ le(null), G = /* @__PURE__ */ le(null), ve = /* @__PURE__ */ le(null), oe = L(() => V.value.trim().length > 0), K = /* @__PURE__ */ le(!1), ie = /* @__PURE__ */ le("none"), Le = L(() => {
      var H;
      return ((H = A.state) == null ? void 0 : H.assets.stickers) ?? [];
    }), zt = ["😀", "😄", "😁", "😊", "🥰", "😍", "😘", "😳", "🥺", "😭", "😤", "😡", "😴", "🤔", "🙃", "😎", "🤗", "😋", "😜", "🤭", "😶", "😔", "🥳", "😇", "👍", "👏", "🙏", "❤️", "💔", "✨", "🌸", "🎉", "☕", "🌙", "⭐", "🍀"];
    function Ht() {
      K.value = !K.value, K.value || (ie.value = "none");
    }
    function _e(H) {
      ie.value = ie.value === H ? "none" : H;
    }
    function ae(H) {
      F.value !== null && (F.value = null), V.value = V.value + H, K.value = !1, ie.value = "none", fn(() => {
        var j;
        Ue(), (j = G.value) == null || j.focus(), lt();
      });
    }
    function fe(H) {
      ae(`[表情：${H}]`);
    }
    function wt(H) {
      ae(H);
    }
    function lt() {
      const H = ve.value;
      H && (H.scrollTop = H.scrollHeight);
    }
    function Ue() {
      const H = G.value;
      if (!H) return;
      H.style.height = "auto";
      const j = Math.min(Math.max(H.scrollHeight, 38), 96);
      H.style.height = `${j}px`;
    }
    function Ye() {
      F.value !== null && (F.value = null), Ue();
    }
    function to() {
      if (!oe.value) return;
      const H = Dp(n.conversation.kind, n.conversation.name, V.value);
      if (!H.ok) {
        F.value = H.error ?? "发送失败，请稍后重试。";
        return;
      }
      V.value = "", F.value = null, K.value = !1, ie.value = "none", fn(() => {
        var j;
        Ue(), lt(), (j = G.value) == null || j.focus();
      });
    }
    function no(H) {
      const j = Np(H);
      if (!j.ok) {
        F.value = j.error ?? "撤回失败，请稍后重试。";
        return;
      }
      F.value = null, fn(() => {
        Ue(), lt();
      });
    }
    return Xn(() => {
      ui(n.conversation.kind, n.conversation.name), hi(n.conversation.kind, n.conversation.name), fn(() => {
        lt(), Ue();
      });
    }), Be(
      () => [r.value.length, i.value.length],
      async () => {
        hi(n.conversation.kind, n.conversation.name), await fn(), lt();
      }
    ), Qn(() => {
      ui(null);
    }), (H, j) => (x(), y("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      l("header", Zp, [
        l("button", {
          type: "button",
          class: "chat-back",
          "data-sp-test": "chat-back",
          "aria-label": "返回聊天列表",
          title: "返回聊天列表",
          onClick: j[0] || (j[0] = (O) => o("back"))
        }, [...j[4] || (j[4] = [
          l("svg", {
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
            l("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        l("div", eu, [
          ke(Fn, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          l("div", tu, [
            l("span", nu, S(e.conversation.title), 1),
            l("span", ou, [
              j[5] || (j[5] = l("span", {
                class: "chat-online-dot",
                "aria-hidden": "true"
              }, null, -1)),
              Je(" " + S(s.value ? "群聊" : "在线"), 1)
            ])
          ])
        ]),
        j[6] || (j[6] = Ve('<span class="chat-header-icons" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"></path></svg><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"></circle><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"></path></svg></span>', 1))
      ]),
      l("div", {
        ref_key: "scrollerRef",
        ref: ve,
        class: Ce(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": p.value }]),
        style: ye(g.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        Q.value.length === 0 ? (x(), y("div", ru, [
          j[7] || (j[7] = l("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          l("p", iu, S(s.value ? "群里还没有消息" : "还没有收到消息"), 1),
          l("p", au, S(s.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : q("", !0),
        (x(!0), y(P, null, se(Q.value, (O) => (x(), y(P, {
          key: O.key
        }, [
          O.showDate && O.dateLabel ? (x(), y("div", lu, S(O.dateLabel), 1)) : q("", !0),
          O.type === "record" ? (x(), y("div", {
            key: 1,
            class: "msg-row msg-row--in sp-msg sp-msg--in",
            "data-sp-test": "message",
            "data-message-id": O.record.id,
            "data-conversation-kind": O.record.kind,
            "data-sender": O.record.sender,
            "data-raw-text": O.record.text,
            title: "消息编号：" + O.record.id
          }, [
            ke(Fn, {
              src: w(O.record),
              name: O.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            l("div", fu, [
              s.value ? (x(), y("span", du, S(O.record.sender), 1)) : q("", !0),
              l("div", pu, [
                O.record.quotedId ? (x(), y("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": O.record.quotedId,
                  title: "引用编号：" + O.record.quotedId
                }, [
                  l("span", hu, S(b(O.record)), 1)
                ], 8, uu)) : q("", !0),
                l("div", gu, [
                  (x(!0), y(P, null, se($(O.record.text, !0), (Z, Ee) => (x(), y(P, { key: Ee }, [
                    Z.kind === "sticker" ? (x(), y("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: Z.url,
                      alt: "[表情：" + Z.name + "]",
                      loading: "lazy"
                    }, null, 8, mu)) : (x(), y(P, { key: 1 }, [
                      Je(S(Z.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              l("time", {
                class: "msg-time sp-msg-time",
                datetime: O.record.dateTime
              }, S(O.record.time), 9, xu)
            ])
          ], 8, cu)) : (x(), y("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": O.bubble.id,
            "data-local-status": O.bubble.status,
            title: "消息编号：" + O.bubble.id
          }, [
            l("div", bu, [
              l("div", vu, [
                l("div", wu, [
                  (x(!0), y(P, null, se($(O.bubble.text, !1), (Z, Ee) => (x(), y(P, { key: Ee }, [
                    Z.kind === "sticker" ? (x(), y("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: Z.url,
                      alt: "[表情：" + Z.name + "]",
                      loading: "lazy"
                    }, null, 8, _u)) : (x(), y(P, { key: 1 }, [
                      Je(S(Z.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              l("div", ku, [
                l("time", $u, S(re(Wp)(O.bubble.createdAt)), 1),
                l("span", {
                  class: Ce(["msg-status", "msg-status--" + O.bubble.status]),
                  title: "消息编号：" + O.bubble.id
                }, S(O.bubble.status === "pending" ? "待发送" : O.bubble.status === "sent" ? "已发送到酒馆" : "已展开到酒馆"), 11, Su),
                O.bubble.status === "pending" ? (x(), y("button", {
                  key: 0,
                  type: "button",
                  class: "msg-recall",
                  "data-sp-test": "recall-local",
                  "aria-label": "撤回这条待发送消息",
                  title: "撤回：把这条消息的 (编号) 从酒馆输入栏移除",
                  onClick: (Z) => no(O.bubble.id)
                }, "撤回", 8, Cu)) : q("", !0)
              ]),
              j[8] || (j[8] = l("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            ke(Fn, {
              src: f.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, yu))
        ], 64))), 128))
      ], 14, su),
      l("footer", Au, [
        F.value ? (x(), y("div", Eu, "⚠️ " + S(F.value), 1)) : q("", !0),
        K.value ? (x(), y("div", Mu, [
          l("div", Tu, [
            l("button", {
              type: "button",
              class: Ce(["chat-tool-btn", { "chat-tool-btn--active": ie.value === "stickers" }]),
              "data-sp-test": "tool-stickers",
              onClick: j[1] || (j[1] = (O) => _e("stickers"))
            }, [...j[9] || (j[9] = [
              l("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "😀", -1),
              l("span", null, "表情包", -1)
            ])], 2),
            l("button", {
              type: "button",
              class: Ce(["chat-tool-btn", { "chat-tool-btn--active": ie.value === "emoji" }]),
              "data-sp-test": "tool-emoji",
              onClick: j[2] || (j[2] = (O) => _e("emoji"))
            }, [...j[10] || (j[10] = [
              l("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🙂", -1),
              l("span", null, "Emoji", -1)
            ])], 2),
            j[11] || (j[11] = l("button", {
              type: "button",
              class: "chat-tool-btn chat-tool-btn--disabled",
              disabled: "",
              title: "语音消息暂未接入（0.1.0）",
              "aria-label": "语音（暂未接入）"
            }, [
              l("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🎤"),
              l("span", null, "语音")
            ], -1)),
            j[12] || (j[12] = l("button", {
              type: "button",
              class: "chat-tool-btn chat-tool-btn--disabled",
              disabled: "",
              title: "图片消息暂未接入（0.1.0）",
              "aria-label": "图片（暂未接入）"
            }, [
              l("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "🖼️"),
              l("span", null, "图片")
            ], -1))
          ]),
          ie.value === "stickers" ? (x(), y("div", zu, [
            Le.value.length === 0 ? (x(), y("p", Nu, "角色卡里还没有表情包。")) : (x(), y("div", Iu, [
              (x(!0), y(P, null, se(Le.value, (O) => (x(), y("button", {
                key: O.name + O.url,
                type: "button",
                class: "sticker-item",
                "data-sp-test": "sticker-item",
                "data-sticker-name": O.name,
                title: O.name,
                "aria-label": "发送表情包：" + O.name,
                onClick: (Z) => fe(O.name)
              }, [
                l("img", {
                  class: "sticker-img",
                  src: O.url,
                  alt: O.name,
                  loading: "lazy",
                  draggable: "false"
                }, null, 8, Ru),
                l("span", ju, S(O.name), 1)
              ], 8, Ou))), 128))
            ]))
          ])) : ie.value === "emoji" ? (x(), y("div", Du, [
            (x(), y(P, null, se(zt, (O) => l("button", {
              key: O,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + O,
              onClick: (Z) => wt(O)
            }, S(O), 9, Pu)), 64))
          ])) : q("", !0)
        ])) : q("", !0),
        l("div", Fu, [
          l("button", {
            type: "button",
            class: Ce(["chat-plus", { "chat-plus--open": K.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": K.value,
            onClick: Ht
          }, "＋", 10, Lu),
          $o(l("textarea", {
            ref_key: "inputRef",
            ref: G,
            "onUpdate:modelValue": j[3] || (j[3] = (O) => V.value = O),
            class: "chat-input sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "发送消息...",
            "aria-label": "输入消息",
            title: "Enter 换行；点右侧纸飞机把消息放进预发送队列",
            onInput: Ye
          }, null, 544), [
            [el, V.value]
          ]),
          l("button", {
            type: "button",
            class: "chat-send sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            title: "发送到酒馆预发送队列",
            disabled: !oe.value,
            onClick: to
          }, [...j[13] || (j[13] = [
            l("svg", {
              width: "20",
              height: "20",
              viewBox: "0 0 24 24",
              fill: "currentColor",
              "aria-hidden": "true"
            }, [
              l("path", { d: "M21.2 2.8 2.6 10.2c-.9.4-.9 1.6.1 1.9l5.7 1.8 2 6.2c.3.9 1.5.9 1.8 0l2-5 4.8 3.5c.8.6 2 .2 2.2-.8l2-13.4c.2-1.1-.9-2-2-1.6zM8.8 13.3l8.4-5.3-6.4 6.4-.3 2.5z" })
            ], -1)
          ])], 8, Hu)
        ])
      ])
    ], 8, Qp));
  }
}), Vu = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, Uu = { class: "old-header messages-header" }, Yu = { class: "header-title" }, qu = ["aria-label", "title"], Ku = {
  key: 1,
  class: "header-right header-right--icons",
  "aria-hidden": "true"
}, Wu = {
  key: 0,
  class: "conversation-scroll"
}, Gu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Ju = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], Xu = { class: "conversation-main sp-conversation-main" }, Qu = { class: "conversation-top" }, Zu = { class: "conversation-name sp-conversation-name" }, eh = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, th = {
  key: 0,
  class: "conv-unread-badge",
  "data-sp-test": "unread-badge"
}, nh = {
  key: 1,
  class: "conversation-tag"
}, oh = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, sh = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, rh = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, ih = {
  key: 0,
  class: "sp-section-empty old-empty"
}, ah = ["data-conversation-kind", "data-conversation-name", "onClick"], lh = { class: "conversation-main" }, ch = { class: "conversation-top" }, fh = { class: "conversation-name" }, dh = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, ph = ["aria-selected"], uh = ["aria-selected"], hh = /* @__PURE__ */ be({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = L(() => ul()), s = L(() => {
      const u = /* @__PURE__ */ new Map();
      for (const p of eo()) {
        if (p.unread !== !0) continue;
        const g = go(p.kind, p.conversationName);
        u.set(g, (u.get(g) ?? 0) + 1);
      }
      return u;
    }), r = L(() => [...o.value.private, ...o.value.group].sort((p, g) => {
      var b, k;
      const m = ((b = p.latest) == null ? void 0 : b.dateTime) ?? "", w = ((k = g.latest) == null ? void 0 : k.dateTime) ?? "";
      return m !== w ? w.localeCompare(m) : p.latest && !g.latest ? -1 : !p.latest && g.latest ? 1 : 0;
    })), i = /* @__PURE__ */ le("messages"), a = L(() => _p());
    function c() {
      yp();
    }
    const f = L(() => {
      var p, g;
      const u = ((g = (p = A.state) == null ? void 0 : p.profile.user) == null ? void 0 : g.chatListBg) ?? "";
      return u ? { backgroundImage: `url("${u.replace(/"/g, "%22")}")` } : {};
    }), d = L(() => {
      var u, p;
      return (((p = (u = A.state) == null ? void 0 : u.profile.user) == null ? void 0 : p.chatListBg) ?? "") !== "";
    });
    return (u, p) => (x(), y("div", Vu, [
      l("header", Uu, [
        l("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "messages-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: p[0] || (p[0] = //@ts-ignore
          (...g) => re(xn) && re(xn)(...g))
        }, [...p[3] || (p[3] = [
          l("svg", {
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
            l("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        l("h1", Yu, S(i.value === "messages" ? "消息" : "新朋友"), 1),
        a.value > 0 ? (x(), y("button", {
          key: 0,
          type: "button",
          class: "header-right header-mark-all",
          "data-sp-test": "mark-all-read",
          "aria-label": "全部标为已读（" + a.value + " 条未读）",
          title: "全部标为已读（" + a.value + " 条未读）",
          onClick: c
        }, [...p[4] || (p[4] = [
          l("svg", {
            width: "19",
            height: "19",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2.2",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true"
          }, [
            l("circle", {
              cx: "12",
              cy: "12",
              r: "9.2"
            }),
            l("path", { d: "m7.6 12.4 2.9 2.9 5.6-6" })
          ], -1)
        ])], 8, qu)) : (x(), y("span", Ku, [...p[5] || (p[5] = [
          l("svg", {
            width: "20",
            height: "20",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "2",
            "stroke-linecap": "round"
          }, [
            l("rect", {
              x: "2.5",
              y: "7",
              width: "13",
              height: "10",
              rx: "2.6"
            }),
            l("path", { d: "M15.5 10.5 21.5 7.5v9l-6-3" })
          ], -1)
        ])]))
      ]),
      l("div", {
        class: Ce(["conversation-area", { "conversation-area--wallpaper": d.value }]),
        style: ye(f.value)
      }, [
        i.value === "messages" ? (x(), y("div", Wu, [
          r.value.length === 0 ? (x(), y("p", Gu, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : q("", !0),
          (x(!0), y(P, null, se(r.value, (g) => (x(), y("button", {
            key: g.key,
            type: "button",
            class: "conversation-card sp-conversation",
            "data-sp-test": "conversation",
            "data-conversation-kind": g.kind,
            "data-conversation-name": g.name,
            "aria-label": g.kind === "group" ? "打开群聊" : "打开与" + g.title + "的聊天",
            onClick: (m) => n("select", g)
          }, [
            ke(Fn, {
              src: g.avatar,
              name: g.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            l("span", Xu, [
              l("span", Qu, [
                l("span", Zu, S(g.title), 1),
                g.latest ? (x(), y("time", eh, S(g.latest.time), 1)) : q("", !0)
              ]),
              l("span", {
                class: Ce(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !g.latest }])
              }, S(re(Gp)(g.latest)), 3)
            ]),
            s.value.get(g.key) ? (x(), y("span", th, S(s.value.get(g.key)), 1)) : g.kind === "group" ? (x(), y("span", nh, "群")) : q("", !0)
          ], 8, Ju))), 128)),
          o.value.private.length === 0 ? (x(), y("p", oh, "还没有联系人。")) : q("", !0),
          o.value.group.length === 0 ? (x(), y("p", sh, "还没有群聊。")) : q("", !0)
        ])) : (x(), y("div", rh, [
          o.value.private.length === 0 ? (x(), y("p", ih, "还没有联系人。")) : q("", !0),
          (x(!0), y(P, null, se(o.value.private, (g) => (x(), y("button", {
            key: g.key,
            type: "button",
            class: "conversation-card friend-card",
            "data-sp-test": "friend",
            "data-conversation-kind": g.kind,
            "data-conversation-name": g.name,
            onClick: (m) => n("select", g)
          }, [
            ke(Fn, {
              src: g.avatar,
              name: g.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            l("span", lh, [
              l("span", ch, [
                l("span", fh, S(g.title), 1)
              ]),
              p[6] || (p[6] = l("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            p[7] || (p[7] = l("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, ah))), 128))
        ]))
      ], 6),
      l("nav", dh, [
        l("button", {
          type: "button",
          role: "tab",
          class: Ce(["tab-item", { "tab-item--active": i.value === "messages" }]),
          "aria-selected": i.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: p[1] || (p[1] = (g) => i.value = "messages")
        }, [...p[8] || (p[8] = [
          Ve('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, ph),
        l("button", {
          type: "button",
          role: "tab",
          class: Ce(["tab-item", { "tab-item--active": i.value === "friends" }]),
          "aria-selected": i.value === "friends",
          "data-sp-test": "tab-friends",
          onClick: p[2] || (p[2] = (g) => i.value = "friends")
        }, [...p[9] || (p[9] = [
          l("svg", {
            width: "24",
            height: "24",
            viewBox: "0 0 24 24",
            fill: "currentColor",
            "aria-hidden": "true"
          }, [
            l("circle", {
              cx: "9",
              cy: "8",
              r: "3.4"
            }),
            l("path", { d: "M2.6 19.2c0-3.2 2.8-5.6 6.4-5.6s6.4 2.4 6.4 5.6v.9H2.6z" }),
            l("path", { d: "M18.2 9.3h1.9v2h2v1.9h-2v2h-1.9v-2h-2v-1.9h2z" })
          ], -1),
          l("span", null, "新朋友", -1)
        ])], 10, uh)
      ])
    ]));
  }
}), gh = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, mh = /* @__PURE__ */ be({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ le(
      pi(A.activeConversation)
    );
    Be(
      () => A.state,
      (s, r) => {
        s !== r && (t.value = null);
      }
    ), Be(
      () => A.activeConversation,
      (s) => {
        if (typeof s != "string" || s === "") return;
        const r = pi(s);
        r && (t.value = r);
      }
    );
    function n(s) {
      t.value = s, A.activeConversation = s.name;
    }
    function o() {
      t.value = null, A.activeConversation = null;
    }
    return (s, r) => (x(), y("div", gh, [
      t.value ? (x(), Pt(Bu, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (x(), Pt(hh, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), xh = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: mh,
  chrome: "none"
}, yh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, bh = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", yh, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), vh = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: bh
}, wh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, _h = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", wh, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), kh = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: _h
}, xl = ["name", "title", "label", "place", "location"], $h = ["description", "desc", "intro", "summary", "note"], yl = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function Ro(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function bl(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ls(e, t) {
  for (const n of t) {
    const o = bl(e[n]);
    if (o) return o;
  }
  return "";
}
function vl(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const o of e) {
    if (typeof o == "string") {
      const r = o.trim();
      r && n.push(r);
      continue;
    }
    if (!Ro(o)) continue;
    const s = Ls(o, xl);
    s && n.push(s);
    for (const r of yl)
      Array.isArray(o[r]) && n.push(...vl(o[r], t + 1));
  }
  return n;
}
function Sh(e) {
  for (const t of yl)
    if (Array.isArray(e[t])) return vl(e[t], 0);
  return [];
}
function Ch(e) {
  if (!Ro(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function Ah(e) {
  const t = Ro(e) ? bl(e.name) : "", n = [];
  for (const o of Ch(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!Ro(o)) continue;
    const s = Ls(o, xl), r = Sh(o);
    !s && r.length === 0 || n.push({
      key: `place-${n.length}`,
      name: s || "未命名地点",
      description: Ls(o, $h),
      subPlaces: r
    });
  }
  return { mapName: t, places: n };
}
const Eh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Mh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Th = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, zh = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, Nh = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, Ih = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Oh = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, Rh = { style: { "min-width": "0", flex: "1 1 auto" } }, jh = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, Dh = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, Ph = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, Fh = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, Lh = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Hh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Bh = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = L(() => {
      var r, i;
      return Ah(((i = (r = A.state) == null ? void 0 : r.assets) == null ? void 0 : i.map) ?? null);
    }), n = L(() => t.value.mapName), o = L(() => t.value.places), s = L(() => A.state !== null);
    return (r, i) => (x(), y("div", Eh, [
      l("div", Mh, [
        n.value ? (x(), y("section", Th, [
          i[0] || (i[0] = l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          l("div", zh, S(n.value), 1),
          l("div", Nh, S(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : q("", !0),
        o.value.length > 0 ? (x(), y(P, { key: 1 }, [
          l("div", Ih, [
            i[1] || (i[1] = l("span", null, "地区", -1)),
            l("span", null, "共 " + S(o.value.length) + " 个", 1)
          ]),
          (x(!0), y(P, null, se(o.value, (a) => (x(), y("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            l("div", Oh, [
              i[2] || (i[2] = l("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              l("div", Rh, [
                l("div", jh, S(a.name), 1),
                a.description ? (x(), y("div", Dh, S(a.description), 1)) : q("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (x(), y("div", Ph, [
              i[3] || (i[3] = l("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              l("div", Fh, [
                (x(!0), y(P, null, se(a.subPlaces, (c, f) => (x(), y("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, S(c), 1))), 128))
              ])
            ])) : q("", !0)
          ]))), 128)),
          i[4] || (i[4] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (x(), y("div", Lh, [
          i[5] || (i[5] = l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          l("div", Hh, S(s.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Vh = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: Bh
}, Uh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Yh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, qh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Kh = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Wh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Gh = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, Jh = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, Xh = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, Qh = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, Zh = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, eg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, tg = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, ng = ["aria-pressed", "aria-label", "onClick"], og = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, sg = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, rg = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, ig = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, ag = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, lg = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, cg = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, fg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = L(() => {
      var k, $;
      const w = ($ = (k = A.state) == null ? void 0 : k.assets) == null ? void 0 : $.music;
      if (!Array.isArray(w)) return [];
      const b = [];
      for (const _ of w) {
        if (!_ || typeof _ != "object") continue;
        const B = typeof _.url == "string" ? _.url.trim() : "";
        if (!B) continue;
        const Q = typeof _.title == "string" && _.title.trim() ? _.title.trim() : "未命名曲目", V = typeof _.artist == "string" && _.artist.trim() ? _.artist.trim() : "未知歌手";
        b.push({ index: b.length, title: Q, artist: V, url: B });
      }
      return b;
    }), n = L(() => t.value.length), o = L(() => A.state !== null), s = /* @__PURE__ */ le(null), r = /* @__PURE__ */ le(!1), i = /* @__PURE__ */ le(""), a = L(() => {
      const w = s.value;
      return w === null ? null : t.value.find((b) => b.index === w) ?? null;
    }), c = L(() => a.value ? i.value ? i.value : r.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, d = 0;
    function u() {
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
    function p() {
      d += 1, u(), s.value = null, r.value = !1, i.value = "";
    }
    async function g(w) {
      if (typeof Audio > "u") {
        r.value = !1, i.value = "当前环境不支持音频播放。";
        return;
      }
      const b = ++d, k = new Audio(w.url);
      k.onended = () => {
        b === d && (r.value = !1, i.value = "已播放完毕");
      }, k.onerror = () => {
        b === d && (r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = k;
      try {
        const $ = k.play();
        if ($ && typeof $.then == "function" && await $, b !== d) {
          try {
            k.pause();
          } catch {
          }
          return;
        }
        r.value = !0;
      } catch {
        if (b !== d) return;
        r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function m(w) {
      const b = t.value.find((k) => k.index === w);
      if (b) {
        if (s.value === w && f && r.value) {
          try {
            f.pause();
          } catch {
          }
          r.value = !1, i.value = "";
          return;
        }
        u(), d += 1, s.value = w, r.value = !1, i.value = "", g(b);
      }
    }
    return Be(t, (w) => {
      s.value !== null && !w.some((b) => b.index === s.value) && p();
    }), Be(() => A.state, () => p()), $a(() => p()), Qn(() => p()), (w, b) => (x(), y("div", Uh, [
      l("div", Yh, [
        n.value > 0 ? (x(), y(P, { key: 0 }, [
          l("div", qh, [
            b[0] || (b[0] = l("span", null, "内置音乐", -1)),
            l("span", null, "共 " + S(n.value) + " 首", 1)
          ]),
          l("section", Kh, [
            l("div", Wh, [
              b[1] || (b[1] = l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              r.value ? (x(), y("span", Gh, "正在播放")) : q("", !0)
            ]),
            a.value ? (x(), y("div", Jh, S(a.value.title), 1)) : (x(), y("div", Xh, "未选择曲目")),
            a.value ? (x(), y("div", Qh, S(a.value.artist), 1)) : q("", !0),
            l("div", Zh, S(c.value), 1)
          ]),
          l("div", eg, [
            b[2] || (b[2] = l("span", null, "全部曲目", -1)),
            l("span", null, S(n.value) + " 首 · 点击播放", 1)
          ]),
          l("div", tg, [
            (x(!0), y(P, null, se(t.value, (k) => (x(), y("button", {
              key: k.index,
              type: "button",
              "aria-pressed": s.value === k.index && r.value,
              "aria-label": `${s.value === k.index && r.value ? "暂停" : "播放"} ${k.title} - ${k.artist}`,
              style: ye([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === k.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: ($) => m(k.index)
            }, [
              l("span", og, S(s.value === k.index && r.value ? "⏸" : "▶"), 1),
              l("span", sg, [
                l("span", rg, S(k.title), 1),
                l("span", ig, S(k.artist), 1)
              ]),
              l("span", ag, S(s.value === k.index && r.value ? "暂停" : "播放"), 1)
            ], 12, ng))), 128))
          ]),
          b[3] || (b[3] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (x(), y("div", lg, [
          b[4] || (b[4] = l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          b[5] || (b[5] = l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          l("div", cg, S(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), dg = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: fg
}, pg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ug = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", pg, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), hg = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: ug
}, gg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, mg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", gg, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), xg = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: mg
}, wi = ["日", "一", "二", "三", "四", "五", "六"], _i = 64;
function Ke(e) {
  return String(e).padStart(2, "0");
}
function Hs(e) {
  return `${e.getFullYear()}-${Ke(e.getMonth() + 1)}-${Ke(e.getDate())}`;
}
function yn(e) {
  if (typeof e != "string") return null;
  const t = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(e.trim());
  if (!t) return null;
  const n = Number(t[1]), o = Number(t[2]), s = Number(t[3]), r = new Date(n, o - 1, s);
  return r.getFullYear() !== n || r.getMonth() !== o - 1 || r.getDate() !== s ? null : { date: `${n}-${Ke(o)}-${Ke(s)}`, year: n, month: o, day: s };
}
function wl(e) {
  if (e instanceof Date && Number.isFinite(e.getTime()))
    return { date: Hs(e), year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  if (typeof e == "string") {
    const n = yn(e);
    if (n) return n;
  }
  const t = /* @__PURE__ */ new Date();
  return { date: Hs(t), year: t.getFullYear(), month: t.getMonth() + 1, day: t.getDate() };
}
function yg(e) {
  return e === "all" || e === "private" || e === "group";
}
function bg(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (t === "") return "（无正文）";
  const n = Array.from(t);
  return n.length > _i ? `${n.slice(0, _i).join("")}…` : t;
}
function vg(e) {
  if (typeof e != "object" || e === null) return [];
  const t = e.records;
  return Array.isArray(t) ? t : [];
}
function wg(e) {
  var n;
  const t = [];
  for (const o of vg(e)) {
    if (typeof o != "object" || o === null) continue;
    const s = o;
    if (s.kind !== "private" && s.kind !== "group" || typeof s.text != "string" || typeof s.dateTime != "string") continue;
    const r = yn(s.dateTime);
    r && t.push({
      id: typeof s.id == "string" ? s.id : "",
      kind: s.kind,
      conversationName: typeof s.conversationName == "string" ? s.conversationName : "",
      sender: typeof s.sender == "string" ? s.sender : "",
      text: s.text,
      dateTime: r.date,
      time: typeof s.time == "string" && s.time !== "" ? s.time : ((n = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(s.dateTime)) == null ? void 0 : n[1]) ?? ""
    });
  }
  return t;
}
function _g(e, t) {
  return `${e}年 ${t}月`;
}
function kg(e) {
  const t = yn(e);
  return t ? new Date(t.year, t.month - 1, t.day).getDay() : 0;
}
function _l(e, t, n) {
  return e === n.year && t === n.month ? n.date : `${e}-${Ke(t)}-01`;
}
function $g(e, t = {}) {
  const n = wl(t.today), o = yg(t.kind) ? t.kind : "all";
  let s = Number.isInteger(t.viewYear) ? Number(t.viewYear) : n.year, r = Number.isInteger(t.viewMonth) ? Number(t.viewMonth) : n.month;
  r < 1 && (r = 12, s -= 1), r > 12 && (r = 1, s += 1);
  const i = wg(e), a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
  for (const F of i) {
    const G = F.kind === "private" ? a : c;
    G.set(F.dateTime, (G.get(F.dateTime) ?? 0) + 1);
  }
  const f = (F, G) => G === "private" ? o === "group" ? 0 : a.get(F) ?? 0 : o === "private" ? 0 : c.get(F) ?? 0, d = yn(t.selectedDate), u = d ? d.date : _l(s, r, n), p = new Date(s, r - 1, 1).getDay(), g = new Date(s, r, 0).getDate(), m = new Date(s, r - 1, 0).getDate(), w = [];
  let b = 1 - p;
  for (let F = 0; F < 6; F += 1) {
    const G = [];
    for (let ve = 0; ve < 7; ve += 1) {
      const oe = b;
      b += 1;
      let K, ie, Le;
      if (oe < 1) {
        ie = m + oe;
        const _e = r === 1 ? s - 1 : s, ae = r === 1 ? 12 : r - 1;
        K = `${_e}-${Ke(ae)}-${Ke(ie)}`, Le = !1;
      } else if (oe > g) {
        ie = oe - g;
        const _e = r === 12 ? s + 1 : s, ae = r === 12 ? 1 : r + 1;
        K = `${_e}-${Ke(ae)}-${Ke(ie)}`, Le = !1;
      } else
        ie = oe, K = `${s}-${Ke(r)}-${Ke(ie)}`, Le = !0;
      const zt = Le ? f(K, "private") : 0, Ht = Le ? f(K, "group") : 0;
      G.push({
        date: K,
        day: ie,
        inMonth: Le,
        isToday: K === n.date,
        isSelected: K === u,
        count: zt + Ht,
        privateCount: zt,
        groupCount: Ht
      });
    }
    w.push({ key: `week-${F}`, days: G });
  }
  const k = i.filter((F) => F.dateTime === u && (o === "all" || F.kind === o)).sort((F, G) => F.time !== G.time ? F.time < G.time ? -1 : 1 : F.id < G.id ? -1 : F.id > G.id ? 1 : 0).map((F) => ({
    id: F.id,
    kind: F.kind,
    kindLabel: F.kind === "group" ? "群聊" : "私聊",
    conversationName: F.conversationName || "未命名会话",
    sender: F.sender,
    time: F.time,
    summary: bg(F.text),
    fullText: F.text.replace(/\s+/g, " ").trim()
  })), $ = k.length, _ = yn(u), B = wi[kg(u)] ?? "", Q = _ ? `${_.month}月${_.day}日 周${B}的聊天记录` : "聊天记录";
  let V = 0;
  for (let F = 1; F <= g; F += 1) {
    const G = `${s}-${Ke(r)}-${Ke(F)}`;
    V += f(G, "private") + f(G, "group");
  }
  return {
    year: s,
    month: r,
    monthLabel: _g(s, r),
    weekdayLabels: [...t.weekdayLabels ?? wi],
    weeks: w,
    selectedDate: u,
    selectedTitle: Q,
    selectedItems: k,
    selectedTotal: $,
    monthMessageCount: V,
    kind: o
  };
}
function Sg(e) {
  const t = yn(e);
  return t ? { year: t.year, month: t.month } : null;
}
function Cg(e, t, n = /* @__PURE__ */ new Date()) {
  const o = wl(n);
  return _l(e, t, o);
}
const Ag = {
  class: "calendar-app",
  "data-sp-test": "calendar-app",
  style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "linear-gradient(180deg,#e8f1fd 0%,#f2f6fd 40%,#f5f8fc 100%)", color: "#0f172a", "font-family": "inherit" }
}, Eg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "6px 12px 18px", display: "flex", "flex-direction": "column", gap: "10px" } }, Mg = {
  "data-sp-test": "cal-chips",
  role: "group",
  "aria-label": "消息类型筛选",
  style: { display: "flex", gap: "8px", "flex-wrap": "wrap" }
}, Tg = ["data-sp-test", "aria-pressed", "onClick"], zg = { style: { flex: "0 0 auto", "border-radius": "18px", background: "#ffffff", "box-shadow": "0 2px 12px rgba(70,100,160,0.08)", padding: "12px 9px 10px" } }, Ng = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", "margin-bottom": "8px", padding: "0 4px" } }, Ig = {
  "data-sp-test": "cal-title",
  style: { "font-size": "16px", "font-weight": "700", "letter-spacing": "0.3px", color: "#1f2937" }
}, Og = { style: { display: "grid", "grid-template-columns": "repeat(7,1fr)", "margin-bottom": "2px" } }, Rg = ["data-sp-test", "data-in-month", "aria-label", "aria-pressed", "title", "onClick"], jg = {
  key: 1,
  style: { display: "block", height: "13px", "margin-top": "1px" }
}, Dg = {
  "data-sp-test": "cal-month-count",
  style: { "margin-top": "7px", "text-align": "center", "font-size": "10.5px", color: "#98a0ad" }
}, Pg = { style: { flex: "0 0 auto", "border-radius": "18px", background: "#ffffff", "box-shadow": "0 2px 12px rgba(70,100,160,0.08)", padding: "12px 12px 12px" } }, Fg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "margin-bottom": "8px" } }, Lg = {
  "data-sp-test": "cal-day-title",
  style: { margin: "0", "font-size": "13.5px", "font-weight": "700", color: "#1f2937" }
}, Hg = {
  "data-sp-test": "cal-day-count",
  style: { flex: "none", "font-size": "11px", color: "#4f6ef0", background: "#eef3ff", padding: "2px 9px", "border-radius": "999px", "font-weight": "600" }
}, Bg = {
  key: 0,
  "data-sp-test": "cal-empty",
  style: { padding: "16px 8px", "text-align": "center", "font-size": "12px", "line-height": "1.6", color: "#94a3b8" }
}, Vg = {
  key: 1,
  "data-sp-test": "cal-events",
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Ug = ["data-message-id", "data-kind", "title"], Yg = { style: { flex: "1", "min-width": "0" } }, qg = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, Kg = { style: { "font-size": "12px", "font-weight": "700", color: "#1f2937", "overflow-wrap": "anywhere" } }, Wg = {
  key: 0,
  style: { "font-size": "10.5px", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Gg = { style: { "margin-left": "auto", flex: "none", "font-size": "10.5px", color: "#94a3b8", "white-space": "nowrap" } }, Jg = { style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.6", color: "#475569", "overflow-wrap": "anywhere" } }, Xg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ new Date(), n = /* @__PURE__ */ le(t.getFullYear()), o = /* @__PURE__ */ le(t.getMonth() + 1), s = /* @__PURE__ */ le(Hs(t)), r = /* @__PURE__ */ le("all"), i = [
      { value: "all", label: "全部", dot: "#5b7cfa" },
      { value: "private", label: "私聊", dot: "#f472b6" },
      { value: "group", label: "群聊", dot: "#34d399" }
    ], a = L(
      () => {
        var m, w;
        return $g((w = (m = A.state) == null ? void 0 : m.modules) == null ? void 0 : w.messages, {
          today: /* @__PURE__ */ new Date(),
          viewYear: n.value,
          viewMonth: o.value,
          selectedDate: s.value,
          kind: r.value
        });
      }
    );
    function c(m) {
      let w = n.value, b = o.value + m;
      b < 1 && (b = 12, w -= 1), b > 12 && (b = 1, w += 1), n.value = w, o.value = b, s.value = Cg(w, b, /* @__PURE__ */ new Date());
    }
    function f(m) {
      s.value = m.date;
      const w = Sg(m.date);
      w && (w.year !== n.value || w.month !== o.value) && (n.value = w.year, o.value = w.month);
    }
    function d(m) {
      const w = r.value === m;
      return {
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "4px 11px",
        borderRadius: "999px",
        border: w ? "1px solid #5b7cfa" : "1px solid #e2e8f0",
        background: w ? "#eef3ff" : "#ffffff",
        color: w ? "#4f6ef0" : "#64748b",
        fontSize: "11.5px",
        fontWeight: "600",
        lineHeight: "1.6",
        cursor: "pointer",
        fontFamily: "inherit"
      };
    }
    function u(m) {
      const w = {
        height: "46px",
        padding: "0",
        borderRadius: "11px",
        border: "1px solid transparent",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
        fontFamily: "inherit",
        fontSize: "13px",
        lineHeight: "1.2",
        cursor: "pointer",
        boxSizing: "border-box"
      };
      return m.isSelected ? {
        ...w,
        background: "#5b7cfa",
        color: "#ffffff",
        fontWeight: "700",
        boxShadow: "0 3px 9px rgba(91,124,250,.35)"
      } : m.inMonth ? m.isToday ? { ...w, color: "#4f6ef0", fontWeight: "700", border: "1px solid #bcd0ff", background: "#f3f7ff" } : { ...w, color: "#334155", fontWeight: "500" } : { ...w, color: "#cbd5e1", fontWeight: "400" };
    }
    const p = {
      width: "32px",
      height: "32px",
      borderRadius: "11px",
      border: "1px solid #e2e8f0",
      background: "#f8fafc",
      color: "#4f6ef0",
      fontSize: "19px",
      lineHeight: "1",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      fontFamily: "inherit"
    };
    function g(m) {
      return {
        flex: "0 0 auto",
        marginTop: "1px",
        padding: "2px 7px",
        borderRadius: "999px",
        background: m === "private" ? "#fce7f3" : "#d1fae5",
        color: m === "private" ? "#be185d" : "#047857",
        fontSize: "10px",
        fontWeight: "700",
        lineHeight: "1.5",
        whiteSpace: "nowrap"
      };
    }
    return (m, w) => (x(), y("div", Ag, [
      l("div", Eg, [
        l("div", Mg, [
          (x(), y(P, null, se(i, (b) => l("button", {
            key: b.value,
            type: "button",
            "data-sp-test": "cal-chip-" + b.value,
            "aria-pressed": r.value === b.value,
            style: ye(d(b.value)),
            onClick: (k) => r.value = b.value
          }, [
            l("span", {
              "aria-hidden": "true",
              style: ye({ width: "8px", height: "8px", borderRadius: "50%", background: b.dot, display: "inline-block" })
            }, null, 4),
            Je(" " + S(b.label), 1)
          ], 12, Tg)), 64))
        ]),
        l("section", zg, [
          l("div", Ng, [
            l("button", {
              type: "button",
              "data-sp-test": "cal-prev",
              "aria-label": "上个月",
              title: "上个月",
              style: p,
              onClick: w[0] || (w[0] = (b) => c(-1))
            }, "‹"),
            l("div", Ig, S(a.value.monthLabel), 1),
            l("button", {
              type: "button",
              "data-sp-test": "cal-next",
              "aria-label": "下个月",
              title: "下个月",
              style: p,
              onClick: w[1] || (w[1] = (b) => c(1))
            }, "›")
          ]),
          l("div", Og, [
            (x(!0), y(P, null, se(a.value.weekdayLabels, (b) => (x(), y("div", {
              key: b,
              style: { "text-align": "center", "font-size": "11px", color: "#8b93a1", padding: "3px 0" }
            }, S(b), 1))), 128))
          ]),
          (x(!0), y(P, null, se(a.value.weeks, (b) => (x(), y("div", {
            key: b.key,
            style: { display: "grid", "grid-template-columns": "repeat(7,1fr)", gap: "2px 0" }
          }, [
            (x(!0), y(P, null, se(b.days, (k) => (x(), y("button", {
              key: k.date,
              type: "button",
              "data-sp-test": "cal-cell-" + k.date,
              "data-in-month": k.inMonth,
              "aria-label": k.date + (k.count > 0 ? "，" + k.count + " 条手机消息" : ""),
              "aria-pressed": k.isSelected,
              title: k.date + (k.count > 0 ? " · " + k.count + " 条手机消息" : ""),
              style: ye(u(k)),
              onClick: ($) => f(k)
            }, [
              l("span", null, S(k.day), 1),
              k.count > 0 ? (x(), y("span", {
                key: 0,
                "data-sp-test": "cal-mark",
                style: ye({
                  display: "block",
                  marginTop: "1px",
                  minWidth: "14px",
                  height: "13px",
                  borderRadius: "7px",
                  background: k.isSelected ? "rgba(255,255,255,.92)" : "#5b7cfa",
                  color: k.isSelected ? "#4f6ef0" : "#ffffff",
                  fontSize: "9px",
                  fontWeight: "700",
                  lineHeight: "13px",
                  padding: "0 3px",
                  boxSizing: "border-box"
                })
              }, S(k.count), 5)) : (x(), y("span", jg))
            ], 12, Rg))), 128))
          ]))), 128)),
          l("div", Dg, "本月共 " + S(a.value.monthMessageCount) + " 条手机消息", 1)
        ]),
        l("section", Pg, [
          l("div", Fg, [
            l("h3", Lg, S(a.value.selectedTitle), 1),
            l("span", Hg, S(a.value.selectedTotal) + " 条", 1)
          ]),
          a.value.selectedItems.length === 0 ? (x(), y("div", Bg, " 这一天没有" + S(r.value === "all" ? "" : r.value === "private" ? "私聊" : "群聊") + "手机消息 ", 1)) : (x(), y("div", Vg, [
            (x(!0), y(P, null, se(a.value.selectedItems, (b) => (x(), y("article", {
              key: b.id,
              "data-sp-test": "cal-event",
              "data-message-id": b.id,
              "data-kind": b.kind,
              title: b.fullText,
              style: { display: "flex", "align-items": "flex-start", gap: "8px", padding: "9px 10px", "border-radius": "12px", background: "#f8fafc", border: "1px solid #eef1f6" }
            }, [
              l("span", {
                style: ye(g(b.kind))
              }, S(b.kindLabel), 5),
              l("div", Yg, [
                l("div", qg, [
                  l("span", Kg, S(b.conversationName), 1),
                  b.sender && b.sender !== b.conversationName ? (x(), y("span", Wg, "· " + S(b.sender), 1)) : q("", !0),
                  l("span", Gg, S(b.time), 1)
                ]),
                l("div", Jg, S(b.summary), 1)
              ])
            ], 8, Ug))), 128))
          ]))
        ]),
        w[2] || (w[2] = l("p", { style: { margin: "0 3px", "font-size": "10.5px", "line-height": "1.65", color: "#98a0ad" } }, " 聊天日历：按手机消息总账的发送日期聚合，有消息的日期带蓝色数字标记。AI 日程/事件格式尚未定义，本版不显示日程；点日期可查看当天记录。 ", -1))
      ])
    ]));
  }
}), Qg = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Xg
}, Zg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, e1 = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", Zg, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), t1 = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: e1
}, n1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, o1 = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", n1, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), s1 = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: o1
}, ki = 72;
function Bs(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function r1(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ut(e, t) {
  for (const n of t) {
    const o = r1(e[n]);
    if (o) return o;
  }
  return "";
}
function et(e) {
  return String(e).padStart(2, "0");
}
function i1(e) {
  const t = /^[0-9A-F]{4}(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})[0-9A-F]{2}$/.exec(e);
  if (!t) return null;
  const n = 2e3 + Number(t[1]), o = Number(t[2]), s = Number(t[3]), r = Number(t[4]), i = Number(t[5]), a = Number(t[6]);
  if (o < 1 || o > 12 || s < 1 || s > 31 || r > 23 || i > 59 || a > 59) return null;
  const c = new Date(n, o - 1, s, r, i, a);
  if (c.getFullYear() !== n || c.getMonth() !== o - 1 || c.getDate() !== s || !Number.isFinite(c.getTime()))
    return null;
  const f = `${et(r)}:${et(i)}${a === 0 ? "" : `:${et(a)}`}`;
  return {
    dateTime: `${n}-${et(o)}-${et(s)} ${et(r)}:${et(i)}:${et(a)}`,
    time: f,
    timeMs: c.getTime()
  };
}
function a1(e) {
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
function l1(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function c1(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${et(t.getMonth() + 1)}-${et(t.getDate())} ${et(t.getHours())}:${et(t.getMinutes())}` : "";
}
function f1(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function $i(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > ki ? `${n.slice(0, ki).join("")}…` : t, fullText: t };
}
function d1(e, t) {
  if (typeof e == "string") {
    const { summary: k, fullText: $ } = $i(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: k,
      fullText: $,
      unread: !1,
      kind: "all",
      sortMs: 0,
      order: t
    };
  }
  if (!Bs(e)) return null;
  const n = Ut(e, ["id", "messageId", "msgId"]), o = Ut(e, ["kind", "conversationKind", "type"]), s = o === "group" ? "群聊" : o === "private" ? "私聊" : "", r = o === "group" ? "group" : o === "private" ? "private" : "all", i = Ut(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", a = Ut(e, ["sender", "senderName", "nickname", "speaker", "from"]), c = Ut(e, ["text", "content", "body", "message", "raw"]), f = i1(n), d = Ut(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), u = Ut(e, ["time", "sentTime"]), p = l1(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let g = 0;
  d && (g = a1(d)), !g && p && (g = p), !g && f && (g = f.timeMs);
  let m = "";
  if (d) {
    const k = d.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(k)) {
      const _ = u || (f == null ? void 0 : f.time) || f1(d);
      m = _ ? `${k} ${_}` : d;
    } else
      m = u && d !== u ? `${d} ${u}` : d;
  } else f ? m = `${f.dateTime.slice(0, 10)} ${u || f.time}` : p ? m = c1(p) : u && (m = u);
  m || (m = "时间未知");
  const { summary: w, fullText: b } = $i(c);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: s,
    conversation: i,
    sender: a,
    timeLabel: m,
    summary: w,
    fullText: b,
    unread: e.unread === !0,
    kind: r,
    sortMs: g,
    order: t
  };
}
function p1(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Bs(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Bs(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function u1(e, t = 50, n = {}) {
  const { list: o, readable: s } = p1(e), r = o.length, i = typeof n.query == "string" ? n.query.trim().toLowerCase() : "", a = n.kind === "private" || n.kind === "group" ? n.kind : "all", c = n.unreadOnly === !0, f = i !== "" || a !== "all" || c;
  if (!s || r === 0) return { total: r, matched: 0, rows: [], hasMore: !1, readable: s, filtered: f };
  const d = [];
  for (let m = 0; m < o.length; m++) {
    const w = d1(o[m], m);
    w && d.push(w);
  }
  const u = d.filter((m) => !(a !== "all" && m.kind !== a || c && !m.unread || i !== "" && ![m.id, m.conversation, m.sender, m.fullText, m.summary].join(`
`).toLowerCase().includes(i)));
  u.sort((m, w) => m.sortMs !== w.sortMs ? w.sortMs - m.sortMs : w.order - m.order);
  const p = Number.isFinite(t) && t > 0 ? Math.floor(t) : 50, g = u.slice(0, p).map((m) => ({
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
    matched: u.length,
    rows: g,
    hasMore: u.length > p,
    readable: !0,
    filtered: f
  };
}
const h1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, g1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, m1 = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, x1 = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, y1 = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, b1 = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, v1 = {
  key: 0,
  role: "alert",
  "data-sp-test": "delete-error",
  style: { "margin-top": "4px", padding: "5px 9px", "border-radius": "9px", background: "#fef2f2", color: "#b91c1c", "font-size": "11px", "line-height": "1.5" }
}, w1 = {
  "data-sp-test": "mm-filters",
  style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, _1 = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, k1 = ["data-sp-test", "aria-pressed", "onClick"], $1 = { style: { "margin-left": "auto", display: "inline-flex", "align-items": "center", gap: "4px", "font-size": "11px", "line-height": "1.6", color: "#64748b", cursor: "pointer" } }, S1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, C1 = { "data-sp-test": "mm-count" }, A1 = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, E1 = {
  style: { "font-size": "26px", "line-height": "1.2" },
  "aria-hidden": "true"
}, M1 = { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, T1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, z1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, N1 = ["title"], I1 = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, O1 = {
  key: 1,
  "data-sp-test": "mm-unread-tag",
  style: { flex: "0 0 auto", padding: "2px 6px", "border-radius": "999px", background: "#fee2e2", color: "#dc2626", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }
}, R1 = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, j1 = {
  key: 2,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, D1 = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, P1 = ["data-conversation-name", "aria-label", "onClick"], F1 = ["data-message-id", "aria-label", "title", "onClick"], L1 = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, H1 = {
  key: 0,
  "data-sp-test": "delete-hint",
  style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "padding-top": "4px", "border-top": "1px dashed #fecaca", "font-size": "10.5px", "line-height": "1.5", color: "#b45309" }
}, B1 = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, V1 = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, U1 = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ le(""), n = /* @__PURE__ */ le("all"), o = /* @__PURE__ */ le(!1), s = [
      { value: "all", label: "全部" },
      { value: "private", label: "私聊" },
      { value: "group", label: "群聊" }
    ], r = L(
      () => {
        var k, $;
        return u1(($ = (k = A.state) == null ? void 0 : k.modules) == null ? void 0 : $.messages, 50, {
          query: t.value,
          kind: n.value,
          unreadOnly: o.value
        });
      }
    );
    function i() {
      t.value = "", n.value = "all", o.value = !1;
    }
    function a(k) {
      return {
        padding: "3px 11px",
        borderRadius: "999px",
        border: k ? "1px solid #6366f1" : "1px solid #e2e8f0",
        background: k ? "#6366f1" : "#ffffff",
        color: k ? "#ffffff" : "#64748b",
        fontSize: "11px",
        fontWeight: "600",
        lineHeight: "1.6",
        cursor: "pointer",
        fontFamily: "inherit"
      };
    }
    const c = /* @__PURE__ */ le(null), f = /* @__PURE__ */ le(null);
    function d(k) {
      if (!k.id) return;
      if (f.value = null, c.value !== k.id) {
        c.value = k.id;
        return;
      }
      const $ = wp(k.id);
      c.value = null, $.ok || (f.value = $.error ?? "删除失败，请稍后重试。");
    }
    function u() {
      c.value = null;
    }
    function p(k) {
      !k.conversation || k.conversation === "未命名会话" || Bd(k.conversation);
    }
    const g = {
      flex: "0 0 auto",
      padding: "3px 9px",
      borderRadius: "9px",
      border: "1px solid #c7d5ff",
      background: "#f3f7ff",
      color: "#4f6ef0",
      fontSize: "10.5px",
      fontWeight: "600",
      lineHeight: "1.5",
      cursor: "pointer",
      whiteSpace: "nowrap",
      fontFamily: "inherit"
    };
    function m(k) {
      const $ = c.value === k.id;
      return {
        flex: "0 0 auto",
        marginLeft: "2px",
        padding: "3px 9px",
        borderRadius: "9px",
        border: $ ? "1px solid #ef4444" : "1px solid #e2e8f0",
        background: $ ? "#ef4444" : "#ffffff",
        color: $ ? "#ffffff" : "#64748b",
        fontSize: "10.5px",
        fontWeight: "600",
        lineHeight: "1.5",
        cursor: "pointer",
        whiteSpace: "nowrap"
      };
    }
    const w = L(() => {
      const k = r.value;
      return k.total === 0 ? "" : k.filtered ? `筛选后匹配 ${k.matched} 条，显示 ${k.rows.length} 条（总账 ${k.total} 条）` : k.rows.length === k.total ? "按时间倒序显示全部记录" : k.hasMore ? `按时间倒序显示最近 ${k.rows.length} 条` : `按时间倒序显示 ${k.rows.length} 条可读记录`;
    });
    function b(k) {
      return k === "群聊" ? "background:#ecfdf5;color:#047857;" : k === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (k, $) => (x(), y("div", h1, [
      l("div", g1, [
        r.value.readable && r.value.total > 0 ? (x(), y(P, { key: 0 }, [
          l("section", m1, [
            $[3] || ($[3] = l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "可删除")
            ], -1)),
            l("div", x1, [
              l("span", y1, S(r.value.total), 1),
              $[2] || ($[2] = l("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            l("div", b1, S(w.value), 1),
            $[4] || ($[4] = l("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 点记录右侧「删除」再点「确认删除」可从手机总账移除这条；不会改动酒馆聊天正文，刷新/重扫也不会再出现。 ", -1)),
            f.value ? (x(), y("div", v1, " ⚠️ " + S(f.value), 1)) : q("", !0)
          ]),
          l("div", w1, [
            $o(l("input", {
              "onUpdate:modelValue": $[0] || ($[0] = (_) => t.value = _),
              type: "search",
              "data-sp-test": "mm-search",
              "aria-label": "搜索消息",
              placeholder: "搜索：内容 / 会话 / 发言人 / 编号",
              style: { width: "100%", "box-sizing": "border-box", padding: "8px 12px", border: "1px solid #e2e8f0", "border-radius": "10px", background: "#f8fafc", color: "#0f172a", "font-size": "12.5px", "line-height": "1.5", outline: "none", "font-family": "inherit" }
            }, null, 512), [
              [el, t.value]
            ]),
            l("div", _1, [
              (x(), y(P, null, se(s, (_) => l("button", {
                key: _.value,
                type: "button",
                "data-sp-test": "mm-kind-" + _.value,
                "aria-pressed": n.value === _.value,
                style: ye(a(n.value === _.value)),
                onClick: (B) => n.value = _.value
              }, S(_.label), 13, k1)), 64)),
              l("label", $1, [
                $o(l("input", {
                  "onUpdate:modelValue": $[1] || ($[1] = (_) => o.value = _),
                  type: "checkbox",
                  "data-sp-test": "mm-unread-only",
                  style: { margin: "0", "accent-color": "#6366f1" }
                }, null, 512), [
                  [dd, o.value]
                ]),
                $[5] || ($[5] = Je(" 只看未读 ", -1))
              ]),
              r.value.filtered ? (x(), y("button", {
                key: 0,
                type: "button",
                "data-sp-test": "mm-clear",
                style: { padding: "3px 9px", border: "1px solid #e2e8f0", "border-radius": "999px", background: "#fff", color: "#64748b", "font-size": "11px", "font-weight": "600", "line-height": "1.6", cursor: "pointer", "font-family": "inherit" },
                onClick: i
              }, "清除筛选")) : q("", !0)
            ])
          ]),
          l("div", S1, [
            $[6] || ($[6] = l("span", null, "最近消息", -1)),
            l("span", C1, S(r.value.filtered ? "匹配 " + r.value.matched + " · 显示 " + r.value.rows.length + " / 总账 " + r.value.total : "显示 " + r.value.rows.length + " / " + r.value.total) + " 条", 1)
          ]),
          r.value.rows.length === 0 ? (x(), y("div", A1, [
            l("span", E1, S(r.value.filtered ? "🔎" : "🗂️"), 1),
            l("div", M1, S(r.value.filtered ? "没有符合条件的消息" : "暂无可读记录"), 1),
            l("div", T1, S(r.value.filtered ? "换个关键词或筛选条件试试；搜索范围为内容、会话名、发言人和消息编号。" : "记录格式无法识别时不会显示，也不会被本页修改。"), 1),
            r.value.filtered ? (x(), y("button", {
              key: 0,
              type: "button",
              "data-sp-test": "mm-clear-empty",
              style: { "margin-top": "2px", padding: "5px 14px", border: "none", "border-radius": "10px", background: "#6366f1", color: "#fff", "font-size": "12px", "font-weight": "600", cursor: "pointer", "font-family": "inherit" },
              onClick: i
            }, "清除筛选，查看全部")) : q("", !0)
          ])) : (x(), y("div", z1, [
            (x(!0), y(P, null, se(r.value.rows, (_) => (x(), y("article", {
              key: _.key,
              title: _.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              l("div", I1, [
                _.kindLabel ? (x(), y("span", {
                  key: 0,
                  style: ye([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, b(_.kindLabel)])
                }, S(_.kindLabel), 5)) : q("", !0),
                _.unread ? (x(), y("span", O1, "未读")) : q("", !0),
                l("span", R1, S(_.conversation), 1),
                _.sender && _.sender !== _.conversation ? (x(), y("span", j1, "· " + S(_.sender), 1)) : q("", !0),
                l("span", D1, S(_.timeLabel), 1),
                _.conversation && _.conversation !== "未命名会话" ? (x(), y("button", {
                  key: 3,
                  type: "button",
                  "data-sp-test": "mm-open-chat",
                  "data-conversation-name": _.conversation,
                  "aria-label": "进入与" + _.conversation + "的聊天",
                  title: "进入这个聊天",
                  style: g,
                  onClick: (B) => p(_)
                }, "去聊天", 8, P1)) : q("", !0),
                _.id ? (x(), y("button", {
                  key: 4,
                  type: "button",
                  "data-sp-test": "delete-message",
                  "data-message-id": _.id,
                  "aria-label": (c.value === _.id ? "确认删除消息 " : "删除消息 ") + _.id,
                  title: c.value === _.id ? "再点一次确认删除（只删手机总账，不影响酒馆聊天）" : "从手机消息总账删除这条",
                  style: ye(m(_)),
                  onClick: (B) => d(_)
                }, S(c.value === _.id ? "确认删除" : "删除"), 13, F1)) : q("", !0)
              ]),
              l("div", L1, S(_.summary), 1),
              c.value === _.id ? (x(), y("div", H1, [
                $[7] || ($[7] = l("span", null, "再点一次「确认删除」：只删手机总账，酒馆聊天正文不动，刷新/重扫不会复活。", -1)),
                l("button", {
                  type: "button",
                  "data-sp-test": "delete-cancel",
                  style: { flex: "0 0 auto", padding: "2px 8px", border: "1px solid #e2e8f0", "border-radius": "8px", background: "#fff", color: "#64748b", "font-size": "10.5px", cursor: "pointer" },
                  onClick: u
                }, "取消")
              ])) : q("", !0)
            ], 8, N1))), 128))
          ])),
          $[8] || ($[8] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。删除只影响手机总账。 ", -1))
        ], 64)) : r.value.readable ? (x(), y("div", V1, [...$[10] || ($[10] = [
          l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          l("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。收到并保存消息后会自动出现。 ", -1)
        ])])) : (x(), y("div", B1, [...$[9] || ($[9] = [
          l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "消息记录暂不可读", -1),
          l("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 当前消息记录的存储格式无法识别；本页不会做任何修改。 ", -1)
        ])]))
      ])
    ]));
  }
}), Y1 = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: U1
}, kl = 1200, jo = 20, Vs = 40, q1 = "…";
function Ft(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Ot(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const K1 = /^[0-9A-F]{18}$/;
function Us(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function $l(e) {
  if (!e) return [];
  const t = e.modules;
  if (!Ft(t)) return [];
  const n = t.messages;
  return !Ft(n) || !Array.isArray(n.records) ? [] : n.records;
}
function W1(e) {
  if (!Ft(e)) return null;
  const t = Ot(e.id);
  if (!t || !K1.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const o = Ot(e.conversationName) ?? "", s = Ot(e.sender) ?? o, r = Ot(e.time) ?? "", i = typeof e.text == "string" ? e.text : "";
  return r === "" || i.trim() === "" ? null : { id: t, kind: n, conversationName: o, sender: s, time: r, text: i };
}
function _r(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.contacts;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Ft(r)) continue;
    const i = Ot(r.nickname) ?? Ot(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function kr(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.groups;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Ft(r)) continue;
    const i = Ot(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function Sl(e, t = jo) {
  const n = $l(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = W1(i);
    a !== null && o.set(a.id, a);
  }
  if (o.size === 0) return [];
  const s = [...o.values()].sort((i, a) => i.id < a.id ? -1 : i.id > a.id ? 1 : 0), r = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return s.slice(Math.max(s.length - r, 0));
}
function Cl(e) {
  const t = e == null ? void 0 : e.modules;
  if (!Ft(t)) return;
  const n = t.prompts;
  if (!Ft(n)) return;
  const o = n.referenceLimit;
  return typeof o == "number" && Number.isFinite(o) && o > 0 ? Math.floor(o) : void 0;
}
function G1(e) {
  var s, r;
  if (!e) return "none";
  const t = ((r = (s = e.settings) == null ? void 0 : s.enabledModules) == null ? void 0 : r.prompts) !== !1 ? "on" : "off", n = $l(e);
  let o = "";
  for (let i = n.length - 1; i >= 0; i -= 1) {
    const a = n[i], c = Ft(a) ? Ot(a.id) : void 0;
    if (c) {
      o = c;
      break;
    }
  }
  return [
    t,
    n.length,
    o,
    String(Cl(e) ?? ""),
    _r(e).join("|"),
    kr(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function J1(e, t = Vs) {
  const n = Us(t, Vs, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const s = Array.from(o);
  return s.length <= n ? o : s.slice(0, n).join("") + q1;
}
function Si(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const s = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${s} 等 ${t.length} 个` : `${e}：${s}`;
}
function X1(e, t) {
  const n = J1(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const Q1 = [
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
function gs(e, t, n, o) {
  const s = _r(e), r = kr(e), i = [Q1, ""];
  return i.push(Si("可用私聊对象（网名）", s, n)), i.push(Si("可用群聊", r, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function Al(e, t = {}) {
  const n = Us(t.maxChars, kl, 200, 2e4), o = Us(t.summaryChars, Vs, 1, 500), s = t.referenceLimit ?? jo, r = typeof s == "number" && Number.isFinite(s) ? Math.floor(s) : jo, i = _r(e), a = kr(e), f = Sl(e, r).map((m) => X1(m, o));
  let d = i.length, u = a.length, p = f.slice(), g = gs(e, p, d, u);
  for (; g.length > n && p.length > 0; )
    p = p.slice(1), g = gs(e, p, d, u);
  for (const m of [0.5, 0.25, 0]) {
    if (g.length <= n) break;
    d = Math.floor(i.length * m), u = Math.floor(a.length * m), g = gs(e, p, d, u);
  }
  return g.length > n && (g = g.slice(0, n)), g;
}
const Do = "smallphone", Z1 = {
  IN_CHAT: 1
}, em = {
  SYSTEM: 0
}, Ys = Z1.IN_CHAT, qs = 4, Ks = em.SYSTEM, Ws = !1;
function tm() {
  var t, n, o;
  return ((o = (n = (t = A.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function El() {
  return Cl(A.state);
}
let Ci = !1;
function Qo() {
  try {
    const t = Lt();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function nm() {
  return Qo() !== null;
}
let Xt = "", un = Do;
function Ml(e, t, n) {
  const o = tm(), s = {
    ...n,
    referenceLimit: n.referenceLimit ?? El()
  }, r = o ? Al(A.state, s) : "";
  return r === "" ? Xt === "" ? !1 : (e(t, "", Ys, qs, Ws, Ks), Xt = "", !0) : r === Xt ? !1 : (e(t, r, Ys, qs, Ws, Ks), Xt = r, !0);
}
let Ln = null, Tl = [], Gs = {};
function zl(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : Do;
  Gs = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, un = t, Nl();
  const n = Qo();
  if (n === null)
    return Ci || (Ci = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Js;
  const o = () => {
    try {
      Ml(n, un, Gs);
    } catch (s) {
      console.warn("[小手机] 刷新提示词注入失败：", s);
    }
  };
  try {
    Ln = Be(
      () => G1(A.state),
      () => o(),
      { flush: "post" }
    );
  } catch (s) {
    Ln = null, console.warn("[小手机] 无法监听提示词状态变化：", s);
  }
  if (mr())
    for (const s of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        Tl.push(tn(s, () => o()));
      } catch {
      }
  return o(), Js;
}
function om() {
  const e = Qo();
  if (e !== null)
    try {
      Ml(e, un, Gs);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function Nl() {
  if (Ln !== null) {
    try {
      Ln();
    } catch {
    }
    Ln = null;
  }
  for (const e of Tl.splice(0))
    try {
      e();
    } catch {
    }
}
function Js() {
  Nl();
  const e = Qo();
  if (e === null) {
    Xt = "", un = Do;
    return;
  }
  try {
    Xt !== "" && e(un, "", Ys, qs, Ws, Ks);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    Xt = "", un = Do;
  }
}
const sm = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, rm = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, im = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, am = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, lm = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, cm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, fm = ["aria-pressed", "disabled"], dm = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, pm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, um = { style: { "font-weight": "400", color: "#94a3b8" } }, hm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, gm = { style: { "font-weight": "400", color: "#94a3b8" } }, mm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, xm = { style: { display: "flex", gap: "8px" } }, ym = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, bm = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, Ai = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", Ei = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", ms = "font-size:12px;font-weight:600;color:#0f172a;", vm = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = L(() => El() ?? jo), n = L(() => Al(A.state, { referenceLimit: t.value })), o = L(() => Sl(A.state, t.value).length), s = kl, r = L(() => n.value.length), i = L(() => r.value >= s), a = L(() => {
      var p, g, m;
      return ((m = (g = (p = A.state) == null ? void 0 : p.settings) == null ? void 0 : g.enabledModules) == null ? void 0 : m.prompts) !== !1;
    }), c = /* @__PURE__ */ le(!0), f = /* @__PURE__ */ le("idle");
    Xn(() => {
      c.value = nm(), zl();
    });
    function d() {
      const p = A.state;
      p && (!p.settings || typeof p.settings != "object" || ((!p.settings.enabledModules || typeof p.settings.enabledModules != "object") && (p.settings.enabledModules = {}), p.settings.enabledModules.prompts = !a.value, on(), om()));
    }
    async function u() {
      f.value = "idle";
      const p = n.value;
      try {
        const g = typeof navigator < "u" ? navigator.clipboard : void 0;
        if (!g || typeof g.writeText != "function") throw new Error("clipboard unavailable");
        await g.writeText(p), f.value = "copied";
      } catch {
        f.value = "failed";
      }
    }
    return Be(f, (p) => {
      p !== "idle" && setTimeout(() => {
        f.value === p && (f.value = "idle");
      }, 2e3);
    }), (p, g) => (x(), y("div", sm, [
      l("div", rm, [
        l("section", im, [
          l("div", am, [
            g[0] || (g[0] = l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            l("span", lm, S(a.value ? "已开启" : "已关闭"), 1)
          ]),
          l("div", cm, [
            g[1] || (g[1] = l("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              l("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              l("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            l("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !re(A).state,
              style: ye([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: d
            }, [
              l("span", {
                style: ye([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, fm)
          ]),
          c.value ? q("", !0) : (x(), y("div", dm, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        l("section", { style: Ai }, [
          l("div", { style: Ei }, "当前提示词"),
          l("div", pm, [
            g[2] || (g[2] = l("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            l("span", { style: ms }, [
              Je(S(o.value) + " 条", 1),
              l("span", um, "（上限 " + S(t.value) + "）", 1)
            ])
          ]),
          l("div", hm, [
            g[3] || (g[3] = l("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            l("span", {
              style: ye(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : ms)
            }, [
              Je(S(r.value) + " 字符", 1),
              l("span", gm, "（上限 " + S(re(s)) + "）", 1)
            ], 4)
          ]),
          l("div", mm, [
            g[4] || (g[4] = l("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            l("span", { style: ms }, S(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        l("div", xm, [
          l("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: u
          }, S(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (x(), y("div", ym, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : q("", !0),
        l("section", { style: Ai }, [
          l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            l("span", { style: Ei }, "提示词预览"),
            g[5] || (g[5] = l("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          l("pre", bm, S(n.value), 1),
          g[6] || (g[6] = l("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        g[7] || (g[7] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), wm = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: vm
}, Mi = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function Il(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Et(e) {
  return typeof e == "string" ? e.trim() : "";
}
function _m(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function Ol(e) {
  return Mi[_m(e) % Mi.length];
}
function Rl(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function km(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function Ti(e) {
  if (typeof e == "string") {
    const n = e.trim();
    return n ? [n] : [];
  }
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const n of e) {
    const o = Et(n);
    o && t.push(o);
  }
  return t;
}
function zi(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function $m(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!Il(o)) continue;
    const s = Et(o.id) || `contact-${n + 1}`, r = Et(o.nickname), i = Et(o.name), a = r || i || "未命名联系人", c = km(o.roleCode), f = [];
    i && i !== a && f.push(i), c && f.push(`角色码 ${c}`), t.push({
      key: `c-${n}-${s}`,
      id: s,
      displayName: a,
      meta: f.join(" · "),
      avatar: Et(o.avatar),
      initial: Rl(a),
      tint: Ol(s || a)
    });
  }
  return t;
}
function Sm(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!Il(o)) continue;
    const s = Et(o.id) || `group-${n + 1}`, r = Et(o.name) || "未命名群聊", i = Ti(o.mainMembers).map(zi), a = Ti(o.otherMembers).map(zi);
    t.push({
      key: `g-${n}-${s}`,
      id: s,
      name: r,
      description: Et(o.description),
      members: [...i, ...a],
      avatar: Et(o.avatar),
      initial: Rl(r),
      tint: Ol(`group:${s || r}`)
    });
  }
  return t;
}
const Cm = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Am = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Em = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Mm = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Tm = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, zm = ["src"], Nm = { style: { "min-width": "0", flex: "1 1 auto" } }, Im = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Om = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Rm = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, jm = ["aria-pressed", "aria-label", "onClick"], Dm = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, Pm = ["src", "onError"], Fm = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Lm = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Hm = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Bm = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Vm = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Um = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Ym = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, qm = { style: { display: "flex", "align-items": "center", gap: "10px" } }, Km = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, Wm = ["src", "onError"], Gm = { style: { "min-width": "0", flex: "1 1 auto" } }, Jm = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Xm = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, Qm = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, Zm = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, ex = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, tx = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = L(() => {
      var d, u;
      return $m((u = (d = A.state) == null ? void 0 : d.profile) == null ? void 0 : u.contacts);
    }), n = L(() => {
      var d, u;
      return Sm((u = (d = A.state) == null ? void 0 : d.profile) == null ? void 0 : u.groups);
    }), o = L(() => A.state !== null), s = /* @__PURE__ */ le({}), r = /* @__PURE__ */ le(null), i = L(() => t.value.find((d) => d.key === r.value) ?? null);
    function a(d) {
      s.value[d] || (s.value = { ...s.value, [d]: !0 });
    }
    function c(d) {
      r.value = d.key;
    }
    function f() {
      r.value = null;
    }
    return Be(t, (d) => {
      r.value && !d.some((u) => u.key === r.value) && (r.value = null);
    }), (d, u) => (x(), y("div", Cm, [
      l("div", Am, [
        l("div", Em, [
          u[1] || (u[1] = l("span", null, "角色卡联系人", -1)),
          l("span", null, "联系人 " + S(t.value.length) + " · 群聊 " + S(n.value.length), 1)
        ]),
        i.value ? (x(), y("section", Mm, [
          l("span", Tm, [
            i.value.avatar && !s.value[i.value.key] ? (x(), y("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: u[0] || (u[0] = (p) => a(i.value.key))
            }, null, 40, zm)) : (x(), y("span", {
              key: 1,
              style: ye([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, S(i.value.initial), 5))
          ]),
          l("div", Nm, [
            u[2] || (u[2] = l("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            l("div", Im, S(i.value.displayName), 1),
            u[3] || (u[3] = l("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          l("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : q("", !0),
        l("div", Om, [
          u[4] || (u[4] = l("span", null, "联系人", -1)),
          l("span", null, S(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (x(), y("div", Rm, [
          (x(!0), y(P, null, se(t.value, (p) => (x(), y("button", {
            key: p.key,
            type: "button",
            "aria-pressed": r.value === p.key,
            "aria-label": `${p.displayName}：查看通话提示`,
            style: ye([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === p.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (g) => c(p)
          }, [
            l("span", Dm, [
              p.avatar && !s.value[p.key] ? (x(), y("img", {
                key: 0,
                src: p.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (g) => a(p.key)
              }, null, 40, Pm)) : (x(), y("span", {
                key: 1,
                style: ye([{ background: p.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, S(p.initial), 5))
            ]),
            l("span", Fm, [
              l("span", Lm, S(p.displayName), 1),
              p.meta ? (x(), y("span", Hm, S(p.meta), 1)) : q("", !0)
            ]),
            u[5] || (u[5] = l("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, jm))), 128))
        ])) : (x(), y("div", Bm, [
          u[6] || (u[6] = l("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          u[7] || (u[7] = l("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          l("div", Vm, S(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        l("div", Um, [
          u[8] || (u[8] = l("span", null, "群聊", -1)),
          l("span", null, S(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (x(), y("div", Ym, [
          (x(!0), y(P, null, se(n.value, (p) => (x(), y("article", {
            key: p.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            l("div", qm, [
              l("span", Km, [
                p.avatar && !s.value[p.key] ? (x(), y("img", {
                  key: 0,
                  src: p.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (g) => a(p.key)
                }, null, 40, Wm)) : (x(), y("span", {
                  key: 1,
                  style: ye([{ background: p.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, S(p.initial), 5))
              ]),
              l("div", Gm, [
                l("div", Jm, S(p.name), 1),
                p.description ? (x(), y("div", Xm, S(p.description), 1)) : q("", !0)
              ]),
              u[9] || (u[9] = l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            p.members.length > 0 ? (x(), y("div", Qm, [
              u[10] || (u[10] = l("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              Je(" " + S(p.members.join("、")), 1)
            ])) : q("", !0)
          ]))), 128))
        ])) : (x(), y("div", Zm, [
          u[11] || (u[11] = l("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          u[12] || (u[12] = l("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          l("div", ex, S(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        u[13] || (u[13] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), nx = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: tx
}, ox = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, sx = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", ox, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), rx = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: sx
}, ix = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ax = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", ix, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), lx = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: ax
}, cx = "0.1.1", fx = {
  version: cx
}, Ni = fx.version;
function He(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e) ? e : {};
}
function Wt(e) {
  return Array.isArray(e) ? e : [];
}
function ue(e, t = "") {
  return typeof e == "string" ? e : t;
}
function jl(e) {
  const t = Number(e);
  return !Number.isInteger(t) || t < 0 || t > 255 ? "--" : t.toString(16).toUpperCase().padStart(2, "0");
}
function dx(e) {
  const t = He(He(He(e).profile).user), n = jl(t.roleCode ?? 0);
  return [
    { key: "name", label: "用户名字", value: ue(t.name) || "—" },
    { key: "nickname", label: "我的昵称", value: ue(t.nickname) || "未设置（提示词中写作“我”）" },
    { key: "email", label: "邮箱", value: ue(t.email) || "—" },
    { key: "state", label: "在线状态", value: ue(t.state) || "—" },
    { key: "bio", label: "个性签名", value: ue(t.bio) || "—" },
    { key: "roleCode", label: "角色编码", value: `${n}（00 预留给“我”）` },
    { key: "font", label: "手机字体", value: ue(t.font) || "默认字体" },
    { key: "avatar", label: "头像地址", value: ue(t.avatar) || "—" }
  ];
}
function px(e) {
  const t = Wt(He(He(e).profile).contacts), n = [];
  for (const o of t) {
    const s = He(o), r = ue(s.name), i = ue(s.nickname);
    !r && !i || n.push({
      id: ue(s.id),
      name: r,
      nickname: i,
      roleLabel: jl(s.roleCode),
      avatar: ue(s.avatar)
    });
  }
  return n;
}
function ux(e) {
  const t = Wt(He(He(e).profile).groups), n = [];
  for (const o of t) {
    const s = He(o), r = ue(s.name);
    if (!r) continue;
    const i = Array.isArray(s.mainMembers) ? s.mainMembers.filter((f) => typeof f == "string") : [], a = Array.isArray(s.otherMembers) ? s.otherMembers.filter((f) => typeof f == "string") : typeof s.otherMembers == "string" && s.otherMembers.trim() !== "" ? [s.otherMembers.trim()] : [], c = [];
    i.length > 0 && c.push(`主要成员 ${i.length} 位：${i.join("、")}`), a.length > 0 && c.push(`其他成员：${a.join("、")}`), n.push({
      id: ue(s.id),
      name: r,
      membersLabel: c.join("；") || "暂无成员信息",
      avatar: ue(s.avatar)
    });
  }
  return n;
}
function hx(e) {
  const t = He(He(e).assets), n = Wt(t.randomAvatars).filter((a) => typeof a == "string" && a !== "").map((a, c) => ({ url: a, label: `随机头像 ${c + 1}` })), o = Wt(t.backgrounds).filter((a) => typeof a == "string" && a !== "").map((a, c) => ({ url: a, label: `背景 ${c + 1}` })), s = Wt(t.fonts).map((a) => He(a)).filter((a) => ue(a.name) !== "" || ue(a.url) !== "").map((a) => ({ name: ue(a.name) || "未命名字体", url: ue(a.url) })), r = Wt(t.music).map((a) => He(a)).filter((a) => ue(a.title) !== "" || ue(a.url) !== "").map((a) => ({ title: ue(a.title) || "未命名曲目", artist: ue(a.artist), url: ue(a.url) })), i = Wt(t.stickers).map((a) => He(a)).filter((a) => ue(a.name) !== "" || ue(a.url) !== "").map((a) => ({ name: ue(a.name) || "未命名表情", url: ue(a.url) }));
  return { avatars: n, backgrounds: o, fonts: s, music: r, stickers: i };
}
const gx = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, mx = { class: "old-header settings-header" }, xx = { class: "settings-scroll" }, yx = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, bx = { class: "settings-card" }, vx = ["data-stat-key", "data-sp-test", "aria-expanded", "aria-label", "onClick"], wx = { class: "settings-row-text" }, _x = { class: "settings-row-title" }, kx = { class: "settings-row-sub" }, $x = ["data-sp-test"], Sx = ["data-field"], Cx = { class: "settings-kv-label" }, Ax = { class: "settings-kv-value" }, Ex = { class: "settings-detail-subtitle" }, Mx = {
  key: 0,
  class: "settings-empty-line"
}, Tx = ["src"], zx = { class: "settings-contact-main" }, Nx = { class: "settings-contact-name" }, Ix = { class: "settings-contact-sub" }, Ox = ["title"], Rx = { class: "settings-detail-subtitle" }, jx = {
  key: 1,
  class: "settings-empty-line"
}, Dx = ["src"], Px = { class: "settings-contact-main" }, Fx = { class: "settings-contact-name" }, Lx = { class: "settings-contact-sub" }, Hx = { class: "settings-detail-subtitle" }, Bx = {
  key: 0,
  class: "settings-empty-line"
}, Vx = {
  key: 1,
  class: "settings-thumb-grid"
}, Ux = { class: "settings-thumb" }, Yx = ["src", "alt", "title"], qx = { class: "settings-detail-subtitle" }, Kx = {
  key: 2,
  class: "settings-empty-line"
}, Wx = {
  key: 3,
  class: "settings-thumb-grid"
}, Gx = { class: "settings-thumb" }, Jx = ["src", "alt", "title"], Xx = { class: "settings-detail-subtitle" }, Qx = {
  key: 4,
  class: "settings-empty-line"
}, Zx = { class: "settings-kv-label" }, e0 = { class: "settings-kv-value" }, t0 = {
  key: 0,
  style: { "margin-left": "6px", color: "#4f6ef0", "font-size": "10.5px" }
}, n0 = {
  key: 0,
  class: "settings-empty-line"
}, o0 = { class: "settings-music-index" }, s0 = { class: "settings-contact-main" }, r0 = { class: "settings-music-title" }, i0 = { class: "settings-music-artist" }, a0 = {
  key: 0,
  class: "settings-empty-line"
}, l0 = {
  key: 1,
  class: "settings-sticker-grid"
}, c0 = ["title"], f0 = ["src", "alt"], d0 = { class: "settings-thumb-name" }, p0 = {
  class: "settings-section",
  "aria-label": "模块开关"
}, u0 = { class: "settings-section-title" }, h0 = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, g0 = ["data-module-id"], m0 = { class: "settings-row-text" }, x0 = { class: "settings-row-title" }, y0 = { class: "toggle-switch" }, b0 = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], v0 = { class: "settings-footer" }, w0 = ["data-version"], _0 = /* @__PURE__ */ be({
  __name: "SettingsApp",
  setup(e) {
    const t = L(
      () => {
        var b, k;
        return ((k = (b = A.state) == null ? void 0 : b.settings) == null ? void 0 : k.enabledModules) ?? {};
      }
    ), n = L(
      () => Pn.filter((b) => t.value[b.id] !== !1).length
    ), o = L(() => {
      var _;
      const b = (_ = A.state) == null ? void 0 : _.profile.user;
      if (!b) return "未读取到用户数据";
      const k = typeof b.nickname == "string" ? b.nickname.trim() : "", $ = typeof b.name == "string" ? b.name.trim() : "";
      return `当前用户：${k || $ || "我"}${b.font ? " · 字体 " + b.font : ""}`;
    }), s = L(() => {
      const b = A.state, k = (b == null ? void 0 : b.profile.contacts.length) ?? 0, $ = (b == null ? void 0 : b.profile.groups.length) ?? 0;
      return {
        profileRows: [
          { key: "user", icon: "👤", tone: "pink", title: "用户数据", sub: o.value },
          { key: "characters", icon: "👥", tone: "orange", title: "角色数据", sub: `联系人 ${k} 个 · 群聊 ${$} 个` },
          { key: "library", icon: "🖼️", tone: "yellow", title: "头像背景库", sub: `随机头像 ${(b == null ? void 0 : b.assets.randomAvatars.length) ?? 0} 个 · 背景 ${(b == null ? void 0 : b.assets.backgrounds.length) ?? 0} 张 · 字体 ${(b == null ? void 0 : b.assets.fonts.length) ?? 0} 个` },
          { key: "music", icon: "🎵", tone: "green", title: "音乐库", sub: `共 ${(b == null ? void 0 : b.assets.music.length) ?? 0} 首歌曲` },
          { key: "stickers", icon: "😊", tone: "cyan", title: "表情包库", sub: `共 ${(b == null ? void 0 : b.assets.stickers.length) ?? 0} 个表情` }
        ]
      };
    }), r = /* @__PURE__ */ le(null);
    function i(b) {
      const k = b;
      r.value = r.value === k ? null : k;
    }
    const a = L(() => dx(A.state)), c = L(() => px(A.state)), f = L(() => ux(A.state)), d = L(() => hx(A.state)), u = ["#f78fa7", "#7da2f5", "#f6b56b", "#71cfa4", "#b39df5", "#66c2e6"];
    function p(b) {
      let k = 0;
      for (const $ of b) k = k * 31 + $.codePointAt(0) >>> 0;
      return u[k % u.length];
    }
    function g(b) {
      return Array.from(b.trim())[0] ?? "?";
    }
    function m(b) {
      return t.value[b] !== !1;
    }
    function w(b, k) {
      const $ = A.state;
      if (!$) return;
      const _ = k.target, B = (_ == null ? void 0 : _.checked) ?? !1;
      (!$.settings || typeof $.settings != "object") && ($.settings = { enabledModules: {} }), (!$.settings.enabledModules || typeof $.settings.enabledModules != "object") && ($.settings.enabledModules = {}), $.settings.enabledModules[b] = B, on();
    }
    return (b, k) => (x(), y("div", gx, [
      l("header", mx, [
        l("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "settings-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: k[0] || (k[0] = //@ts-ignore
          (...$) => re(xn) && re(xn)(...$))
        }, [...k[1] || (k[1] = [
          l("svg", {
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
            l("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        k[2] || (k[2] = l("h1", { class: "header-title" }, "设置", -1)),
        k[3] || (k[3] = l("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ]),
      l("div", xx, [
        l("section", yx, [
          l("div", bx, [
            (x(!0), y(P, null, se(s.value.profileRows, ($) => (x(), y(P, {
              key: $.key
            }, [
              l("button", {
                type: "button",
                class: Ce(["settings-row settings-row--btn", { "settings-row--expanded": r.value === $.key }]),
                "data-stat-key": $.key,
                "data-sp-test": "settings-row-" + $.key,
                "aria-expanded": r.value === $.key,
                "aria-label": "查看" + $.title + "详情",
                onClick: (_) => i($.key)
              }, [
                l("span", {
                  class: Ce(["settings-row-icon", "settings-row-icon--" + $.tone]),
                  "aria-hidden": "true"
                }, S($.icon), 3),
                l("span", wx, [
                  l("span", _x, S($.title), 1),
                  l("span", kx, S($.sub), 1)
                ]),
                k[4] || (k[4] = l("span", {
                  class: "settings-row-chevron",
                  "aria-hidden": "true"
                }, [
                  l("svg", {
                    width: "15",
                    height: "15",
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "2.4",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  }, [
                    l("path", { d: "m9 5 7 7-7 7" })
                  ])
                ], -1))
              ], 10, vx),
              r.value === $.key ? (x(), y("div", {
                key: 0,
                class: "settings-detail",
                "data-sp-test": "settings-detail-" + $.key
              }, [
                $.key === "user" ? (x(!0), y(P, { key: 0 }, se(a.value, (_) => (x(), y("div", {
                  key: _.key,
                  class: "settings-kv",
                  "data-field": _.key
                }, [
                  l("span", Cx, S(_.label), 1),
                  l("span", Ax, S(_.value), 1)
                ], 8, Sx))), 128)) : $.key === "characters" ? (x(), y(P, { key: 1 }, [
                  l("div", Ex, "联系人（" + S(c.value.length) + "）", 1),
                  c.value.length === 0 ? (x(), y("p", Mx, "角色卡里没有联系人信息。")) : q("", !0),
                  (x(!0), y(P, null, se(c.value, (_) => (x(), y("div", {
                    key: "c-" + _.id + _.nickname,
                    class: "settings-contact",
                    "data-sp-test": "settings-contact"
                  }, [
                    l("span", {
                      class: "settings-mini-avatar",
                      style: ye({ background: p(_.nickname || _.name) })
                    }, [
                      _.avatar ? (x(), y("img", {
                        key: 0,
                        src: _.avatar,
                        alt: "",
                        loading: "lazy",
                        draggable: "false"
                      }, null, 8, Tx)) : (x(), y(P, { key: 1 }, [
                        Je(S(g(_.nickname || _.name)), 1)
                      ], 64))
                    ], 4),
                    l("span", zx, [
                      l("span", Nx, S(_.nickname || _.name), 1),
                      l("span", Ix, S(_.name || "—") + S(_.id ? " · 内部ID " + _.id : ""), 1)
                    ]),
                    l("span", {
                      class: "settings-role",
                      title: "角色码 " + _.roleLabel
                    }, "角色码 " + S(_.roleLabel), 9, Ox)
                  ]))), 128)),
                  l("div", Rx, "群聊（" + S(f.value.length) + "）", 1),
                  f.value.length === 0 ? (x(), y("p", jx, "角色卡里没有群聊信息。")) : q("", !0),
                  (x(!0), y(P, null, se(f.value, (_) => (x(), y("div", {
                    key: "g-" + _.id + _.name,
                    class: "settings-contact",
                    "data-sp-test": "settings-group"
                  }, [
                    l("span", {
                      class: "settings-mini-avatar",
                      style: ye({ background: p(_.name) })
                    }, [
                      _.avatar ? (x(), y("img", {
                        key: 0,
                        src: _.avatar,
                        alt: "",
                        loading: "lazy",
                        draggable: "false"
                      }, null, 8, Dx)) : (x(), y(P, { key: 1 }, [
                        Je(S(g(_.name)), 1)
                      ], 64))
                    ], 4),
                    l("span", Px, [
                      l("span", Fx, S(_.name), 1),
                      l("span", Lx, S(_.membersLabel), 1)
                    ])
                  ]))), 128))
                ], 64)) : $.key === "library" ? (x(), y(P, { key: 2 }, [
                  l("div", Hx, "随机头像（" + S(d.value.avatars.length) + "）", 1),
                  d.value.avatars.length === 0 ? (x(), y("p", Bx, "暂无随机头像。")) : (x(), y("div", Vx, [
                    (x(!0), y(P, null, se(d.value.avatars, (_, B) => (x(), y("figure", {
                      key: "a-" + B + _.url,
                      class: "settings-thumb-figure",
                      style: { margin: "0", "min-width": "0" }
                    }, [
                      l("div", Ux, [
                        l("img", {
                          src: _.url,
                          alt: _.label,
                          title: _.label + " · " + _.url,
                          loading: "lazy",
                          draggable: "false"
                        }, null, 8, Yx)
                      ])
                    ]))), 128))
                  ])),
                  l("div", qx, "背景（" + S(d.value.backgrounds.length) + "）", 1),
                  d.value.backgrounds.length === 0 ? (x(), y("p", Kx, "暂无背景。")) : (x(), y("div", Wx, [
                    (x(!0), y(P, null, se(d.value.backgrounds, (_, B) => (x(), y("figure", {
                      key: "b-" + B + _.url,
                      class: "settings-thumb-figure",
                      style: { margin: "0", "min-width": "0" }
                    }, [
                      l("div", Gx, [
                        l("img", {
                          src: _.url,
                          alt: _.label,
                          title: _.label + " · " + _.url,
                          loading: "lazy",
                          draggable: "false"
                        }, null, 8, Jx)
                      ])
                    ]))), 128))
                  ])),
                  l("div", Xx, "字体（" + S(d.value.fonts.length) + "）", 1),
                  d.value.fonts.length === 0 ? (x(), y("p", Qx, "暂无字体。")) : q("", !0),
                  (x(!0), y(P, null, se(d.value.fonts, (_, B) => {
                    var Q;
                    return x(), y("div", {
                      key: "f-" + B + _.name,
                      class: "settings-kv"
                    }, [
                      l("span", Zx, S(B + 1) + ".", 1),
                      l("span", e0, [
                        Je(S(_.name), 1),
                        ((Q = re(A).state) == null ? void 0 : Q.profile.user.font) === _.name ? (x(), y("span", t0, "（当前使用）")) : q("", !0)
                      ])
                    ]);
                  }), 128))
                ], 64)) : $.key === "music" ? (x(), y(P, { key: 3 }, [
                  d.value.music.length === 0 ? (x(), y("p", n0, "音乐库是空的。")) : q("", !0),
                  (x(!0), y(P, null, se(d.value.music, (_, B) => (x(), y("div", {
                    key: "m-" + B + _.title,
                    class: "settings-music-row",
                    "data-sp-test": "settings-music-row"
                  }, [
                    l("span", o0, S(B + 1), 1),
                    l("span", s0, [
                      l("span", r0, S(_.title), 1),
                      l("span", i0, S(_.artist || "未知歌手"), 1)
                    ])
                  ]))), 128))
                ], 64)) : $.key === "stickers" ? (x(), y(P, { key: 4 }, [
                  d.value.stickers.length === 0 ? (x(), y("p", a0, "表情包库是空的。")) : (x(), y("div", l0, [
                    (x(!0), y(P, null, se(d.value.stickers, (_, B) => (x(), y("span", {
                      key: "s-" + B + _.name + _.url,
                      class: "settings-sticker",
                      title: _.name,
                      "data-sp-test": "settings-sticker"
                    }, [
                      l("img", {
                        src: _.url,
                        alt: _.name,
                        loading: "lazy",
                        draggable: "false"
                      }, null, 8, f0),
                      l("span", d0, S(_.name), 1)
                    ], 8, c0))), 128))
                  ]))
                ], 64)) : q("", !0)
              ], 8, $x)) : q("", !0)
            ], 64))), 128))
          ]),
          k[5] || (k[5] = l("p", { class: "settings-tip" }, "点上面几行可查看角色卡内置素材明细（只读，不在这里修改）；素材来自角色卡自带数据。", -1))
        ]),
        l("section", p0, [
          l("h3", u0, [
            k[6] || (k[6] = Je("模块开关 ", -1)),
            l("small", null, "已开启 " + S(n.value) + " / " + S(re(Pn).length), 1)
          ]),
          l("div", h0, [
            (x(!0), y(P, null, se(re(Pn), ($) => (x(), y("label", {
              key: $.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": $.id
            }, [
              l("span", {
                class: Ce(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + $.order % 5]),
                "aria-hidden": "true"
              }, S($.icon), 3),
              l("span", m0, [
                l("span", x0, S($.title), 1),
                k[7] || (k[7] = l("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              l("span", y0, [
                l("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + $.id,
                  "data-module-id": $.id,
                  checked: m($.id),
                  "aria-label": "在首页显示" + $.title,
                  onChange: (_) => w($.id, _)
                }, null, 40, b0),
                k[8] || (k[8] = l("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  l("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, g0))), 128))
          ]),
          k[9] || (k[9] = l("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        l("footer", v0, [
          l("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": re(Ni)
          }, "小手机 " + S(re(Ni)), 9, w0),
          k[10] || (k[10] = l("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), k0 = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: _0,
  chrome: "none"
}, Ii = {
  messages: xh,
  forum: vh,
  dynamic: kh,
  map: Vh,
  music: dg,
  live: hg,
  camera: xg,
  calendar: Qg,
  diary: t1,
  utility: s1,
  "message-manager": Y1,
  prompts: wm,
  phone: nx,
  email: rx,
  browser: lx,
  settings: k0
};
function Oi(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function $0(e, t) {
  if (Oi(t)) {
    const n = t;
    return Oi(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => Lf("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const Dl = Pn.map((e) => {
  var t;
  return {
    ...e,
    component: $0(e.id, Ii[e.id]),
    chrome: (t = Ii[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), S0 = ["width", "height"], C0 = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, A0 = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, E0 = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, M0 = {
  key: 16,
  x: "4",
  y: "4",
  width: "16",
  height: "16",
  rx: "4"
}, Ri = /* @__PURE__ */ be({
  __name: "AppIcon",
  props: {
    id: {},
    size: {}
  },
  setup(e) {
    const t = e, n = L(() => t.size ?? 26);
    return (o, s) => (x(), y("svg", {
      class: "sp-app-svg",
      width: n.value,
      height: n.value,
      viewBox: "0 0 24 24",
      fill: "currentColor",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      e.id === "messages" ? (x(), y(P, { key: 0 }, [
        s[0] || (s[0] = l("path", { d: "M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z" }, null, -1)),
        s[1] || (s[1] = l("circle", {
          cx: "8.3",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1)),
        s[2] || (s[2] = l("circle", {
          cx: "12",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1)),
        s[3] || (s[3] = l("circle", {
          cx: "15.7",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1))
      ], 64)) : e.id === "forum" ? (x(), y(P, { key: 1 }, [
        s[4] || (s[4] = l("circle", {
          cx: "8.2",
          cy: "8.4",
          r: "2.9"
        }, null, -1)),
        s[5] || (s[5] = l("path", { d: "M2.7 18.4c0-2.9 2.5-5 5.5-5s5.5 2.1 5.5 5v1H2.7z" }, null, -1)),
        s[6] || (s[6] = l("circle", {
          cx: "16.2",
          cy: "9.2",
          r: "2.3"
        }, null, -1)),
        s[7] || (s[7] = l("path", { d: "M14.7 13.6c.5-.2 1-.3 1.5-.3 2.7 0 4.9 1.8 4.9 4.3v.9h-5.4c-.1-1.9-.9-3.5-2.1-4.6.4-.2.7-.2 1.1-.3z" }, null, -1))
      ], 64)) : e.id === "dynamic" ? (x(), y(P, { key: 2 }, [
        s[8] || (s[8] = l("circle", {
          cx: "6",
          cy: "17.6",
          r: "2"
        }, null, -1)),
        s[9] || (s[9] = l("path", { d: "M4 10.6a9.4 9.4 0 0 1 9.4 9.4h-2.7A6.7 6.7 0 0 0 4 13.3z" }, null, -1)),
        s[10] || (s[10] = l("path", { d: "M4 4.8C13 4.8 19.6 11 19.8 19.6h-2.7C16.8 12.4 11.5 7.5 4 7.5z" }, null, -1))
      ], 64)) : e.id === "map" ? (x(), y("path", C0)) : e.id === "music" ? (x(), y("path", A0)) : e.id === "live" ? (x(), y(P, { key: 5 }, [
        s[11] || (s[11] = l("rect", {
          x: "2",
          y: "6",
          width: "13.4",
          height: "12",
          rx: "2.6"
        }, null, -1)),
        s[12] || (s[12] = l("path", { d: "M16.2 10.2 22 7v10l-5.8-3.2z" }, null, -1))
      ], 64)) : e.id === "camera" ? (x(), y(P, { key: 6 }, [
        s[13] || (s[13] = l("path", { d: "M8.3 5.3 9.7 3.4h4.6l1.4 1.9H20a2 2 0 0 1 2 2v11.2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7.3a2 2 0 0 1 2-2z" }, null, -1)),
        s[14] || (s[14] = l("circle", {
          cx: "12",
          cy: "12.8",
          r: "4",
          fill: "rgba(0,0,0,.32)"
        }, null, -1)),
        s[15] || (s[15] = l("circle", {
          cx: "12",
          cy: "12.8",
          r: "2.1",
          foreground: "rgba(255,255,255,.85)",
          fill: "rgba(255,255,255,.82)"
        }, null, -1))
      ], 64)) : e.id === "calendar" ? (x(), y(P, { key: 7 }, [
        s[16] || (s[16] = Ve('<rect x="3" y="4.6" width="18" height="16.4" rx="2.4"></rect><path d="M7 2.4v4.2M17 2.4v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"></path><rect x="5.6" y="7.4" width="12.8" height="3.1" rx="1" fill="rgba(0,0,0,.32)"></rect><g fill="rgba(0,0,0,.32)"><rect x="6.4" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="15" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="6.4" y="16.1" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="16.1" width="2.6" height="2.4" rx=".5"></rect></g>', 4))
      ], 64)) : e.id === "diary" ? (x(), y(P, { key: 8 }, [
        s[17] || (s[17] = Ve('<path d="M5 3.2h12.2A1.8 1.8 0 0 1 19 5v15.8H6.8A1.8 1.8 0 0 1 5 19z"></path><path d="M3.8 4.4h1.6v16h-1.6z" fill="rgba(0,0,0,.28)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.1" y="7.6" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="10.7" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="13.8" width="5.6" height="1.4" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "utility" ? (x(), y(P, { key: 9 }, [
        s[18] || (s[18] = l("rect", {
          x: "2.4",
          y: "7.6",
          width: "19.2",
          height: "12.6",
          rx: "2.4"
        }, null, -1)),
        s[19] || (s[19] = l("path", { d: "M8.2 7.6V6a2.2 2.2 0 0 1 2.2-2.2h3.2A2.2 2.2 0 0 1 15.8 6v1.6h-2.3V6.3h-3v1.3z" }, null, -1)),
        s[20] || (s[20] = l("rect", {
          x: "2.4",
          y: "11.6",
          width: "19.2",
          height: "2.4",
          fill: "rgba(0,0,0,.32)"
        }, null, -1)),
        s[21] || (s[21] = l("rect", {
          x: "10.4",
          y: "11",
          width: "3.2",
          height: "3.6",
          rx: ".8",
          fill: "rgba(255,255,255,.85)"
        }, null, -1))
      ], 64)) : e.id === "message-manager" ? (x(), y(P, { key: 10 }, [
        s[22] || (s[22] = l("path", { d: "M3 5.3A1.9 1.9 0 0 1 4.9 3.4h14.2A1.9 1.9 0 0 1 21 5.3V8H3z" }, null, -1)),
        s[23] || (s[23] = l("path", { d: "M3.8 9.6h16.4v9.1A1.9 1.9 0 0 1 18.3 20.6H5.7a1.9 1.9 0 0 1-1.9-1.9z" }, null, -1)),
        s[24] || (s[24] = l("rect", {
          x: "8.6",
          y: "12",
          width: "6.8",
          height: "1.8",
          rx: ".9",
          fill: "rgba(255,255,255,.85)"
        }, null, -1))
      ], 64)) : e.id === "prompts" ? (x(), y(P, { key: 11 }, [
        s[25] || (s[25] = Ve('<path d="M6 2.6h8.1l4.9 4.9v13.9H6z"></path><path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.6" y="11.2" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="14.4" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "phone" ? (x(), y("path", E0)) : e.id === "email" ? (x(), y(P, { key: 13 }, [
        s[26] || (s[26] = l("rect", {
          x: "2.2",
          y: "4.8",
          width: "19.6",
          height: "14.4",
          rx: "2.3"
        }, null, -1)),
        s[27] || (s[27] = l("path", {
          d: "M3.5 6.4 12 12.6l8.5-6.2",
          fill: "none",
          stroke: "rgba(0,0,0,.35)",
          "stroke-width": "1.9",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }, null, -1))
      ], 64)) : e.id === "browser" ? (x(), y(P, { key: 14 }, [
        s[28] || (s[28] = l("circle", {
          cx: "12",
          cy: "12",
          r: "9.6"
        }, null, -1)),
        s[29] || (s[29] = l("path", {
          d: "M15.6 8.4 13.4 13.4 8.4 15.6l2.2-5z",
          fill: "rgba(255,255,255,.9)"
        }, null, -1)),
        s[30] || (s[30] = l("circle", {
          cx: "12",
          cy: "12",
          r: "1.2",
          fill: "rgba(0,0,0,.35)"
        }, null, -1))
      ], 64)) : e.id === "settings" ? (x(), y(P, { key: 15 }, [
        s[31] || (s[31] = l("path", { d: "M10.3 2.3h3.4l.6 2.5c.5.15.95.35 1.4.6l2.35-1.05 2.4 2.4-1.05 2.35c.25.45.45.9.6 1.4l2.5.6v3.4l-2.5.6c-.15.5-.35.95-.6 1.4l1.05 2.35-2.4 2.4-2.35-1.05c-.45.25-.9.45-1.4.6l-.6 2.5h-3.4l-.6-2.5c-.5-.15-.95-.35-1.4-.6l-2.35 1.05-2.4-2.4 1.05-2.35c-.25-.45-.45-.9-.6-1.4l-2.5-.6v-3.4l2.5-.6c.15-.5.35-.95.6-1.4L4.15 6.75l2.4-2.4 2.35 1.05c.45-.25.9-.45 1.4-.6z" }, null, -1)),
        s[32] || (s[32] = l("circle", {
          cx: "12",
          cy: "12",
          r: "3.4",
          fill: "rgba(0,0,0,.34)"
        }, null, -1))
      ], 64)) : (x(), y("rect", M0))
    ], 8, S0));
  }
});
function Pl() {
  const e = /* @__PURE__ */ le(/* @__PURE__ */ new Date());
  let t = null;
  return Xn(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), Qn(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function Fl(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const T0 = { class: "home-scroll" }, z0 = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, N0 = { class: "home-widget home-widget--clock" }, I0 = { class: "widget-clock-time" }, O0 = { class: "widget-clock-date" }, R0 = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, j0 = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], D0 = { class: "app-icon" }, P0 = ["aria-label"], F0 = { class: "app-title sp-app-title" }, L0 = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, H0 = { class: "home-bottom" }, B0 = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, V0 = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], U0 = { class: "app-icon" }, Y0 = ["aria-label"], q0 = { class: "app-title sp-app-title" }, K0 = /* @__PURE__ */ be({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = Pl(), o = L(() => Fl(n.value)), s = L(() => {
      const p = n.value;
      return `${p.getFullYear()}年${p.getMonth() + 1}月${p.getDate()}日`;
    }), r = L(() => {
      var g, m;
      const p = ((m = (g = A.state) == null ? void 0 : g.settings) == null ? void 0 : m.enabledModules) ?? {};
      return [...Dl].filter((w) => p[w.id] !== !1).sort((w, b) => w.order - b.order);
    }), i = L(() => r.value.filter((p) => !t.includes(p.id))), a = L(() => r.value.filter((p) => t.includes(p.id))), c = L(() => {
      var p, g, m;
      return ((m = (g = (p = A.state) == null ? void 0 : p.settings) == null ? void 0 : g.enabledModules) == null ? void 0 : m.settings) === !1;
    }), f = L(() => {
      var m, w;
      const p = (m = A.state) == null ? void 0 : m.modules, g = (w = p == null ? void 0 : p.messages) == null ? void 0 : w.records;
      return Array.isArray(g) ? g.filter((b) => b && typeof b == "object" && b.unread === !0).length : 0;
    }), d = L(() => {
      var p, g;
      return ((g = (p = A.state) == null ? void 0 : p.profile.user) == null ? void 0 : g.phoneBg) ?? "";
    }), u = L(
      () => d.value ? { backgroundImage: `url("${d.value.replace(/"/g, "%22")}")` } : {}
    );
    return (p, g) => (x(), y("div", {
      class: Ce(["home-screen sp-home", { "home-screen--wallpaper": d.value !== "" }]),
      "data-sp-test": "home",
      style: ye(u.value)
    }, [
      l("div", T0, [
        l("div", z0, [
          l("div", N0, [
            l("div", I0, S(o.value), 1),
            l("div", O0, S(s.value), 1)
          ]),
          g[2] || (g[2] = l("div", { class: "home-widget home-widget--weather" }, [
            l("div", { class: "widget-weather-temp" }, "20°C"),
            l("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (x(), y("div", R0, [
          (x(!0), y(P, null, se(i.value, (m) => (x(), y("button", {
            key: m.id,
            type: "button",
            role: "listitem",
            class: "app-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (w) => re(co)(m.id)
          }, [
            l("span", D0, [
              ke(Ri, {
                id: m.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            m.id === "messages" && f.value > 0 ? (x(), y("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, S(f.value > 99 ? "99+" : f.value), 9, P0)) : q("", !0),
            l("span", F0, S(m.title), 1)
          ], 8, j0))), 128))
        ])) : (x(), y("div", L0, [
          g[3] || (g[3] = l("div", {
            class: "sp-home-empty-icon",
            "aria-hidden": "true"
          }, "🫥", -1)),
          g[4] || (g[4] = l("p", { class: "sp-home-empty-title" }, "所有应用都已关闭", -1)),
          g[5] || (g[5] = l("p", { class: "sp-home-empty-hint" }, "点下方按钮重新打开设置，就能把应用一个个开回来。", -1)),
          l("button", {
            type: "button",
            class: "home-restore-btn",
            "data-sp-test": "restore-settings",
            "aria-label": "重新打开设置",
            onClick: g[0] || (g[0] = (m) => re(co)("settings"))
          }, "重新打开设置")
        ]))
      ]),
      l("div", H0, [
        c.value ? (x(), y("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: g[1] || (g[1] = (m) => re(co)("settings"))
        }, "⚙ 重新打开设置")) : q("", !0),
        a.value.length > 0 ? (x(), y("nav", B0, [
          (x(!0), y(P, null, se(a.value, (m) => (x(), y("button", {
            key: m.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (w) => re(co)(m.id)
          }, [
            l("span", U0, [
              ke(Ri, {
                id: m.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            m.id === "messages" && f.value > 0 ? (x(), y("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, S(f.value > 99 ? "99+" : f.value), 9, Y0)) : q("", !0),
            l("span", q0, S(m.title), 1)
          ], 8, V0))), 128))
        ])) : q("", !0),
        g[6] || (g[6] = l("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), W0 = ["data-module-id"], G0 = {
  key: 0,
  class: "old-header module-header"
}, J0 = { class: "header-title sp-module-title-text" }, X0 = ["data-module-id"], Q0 = /* @__PURE__ */ be({
  __name: "ModuleHost",
  props: {
    module: {}
  },
  setup(e) {
    return (t, n) => (x(), y("div", {
      class: Ce(["sp-module module-view", { "module-view--own": e.module.chrome === "none" }]),
      "data-module-id": e.module.id,
      "data-sp-test": "module-view"
    }, [
      e.module.chrome !== "none" ? (x(), y("header", G0, [
        l("button", {
          type: "button",
          class: "header-back sp-back-button",
          "data-sp-test": "module-back",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: n[0] || (n[0] = //@ts-ignore
          (...o) => re(xn) && re(xn)(...o))
        }, [...n[1] || (n[1] = [
          l("svg", {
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
            l("path", { d: "M15 5 8 12l7 7" })
          ], -1)
        ])]),
        l("h1", J0, S(e.module.title), 1),
        n[2] || (n[2] = l("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : q("", !0),
      l("div", {
        class: Ce(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (x(), Pt(Xc(e.module.component), {
          key: e.module.id
        }))
      ], 10, X0)
    ], 10, W0));
  }
}), Ll = "smallphone_phone_drag_position", ji = 2400;
function $r(e, t) {
  const n = Number(e), o = Number(t), s = (r) => Math.round(Math.min(ji, Math.max(-ji, Number.isFinite(r) ? r : 0)));
  return { x: s(n), y: s(o) };
}
function Z0(e, t, n = 384) {
  const o = Number.isFinite(t.width) && t.width > 0 ? t.width : 1280, s = Number.isFinite(t.height) && t.height > 0 ? t.height : 800, r = 120, i = -(o - r), a = Math.max(0, n - r), c = -(s - r), f = Math.max(0, s - r), d = $r(e.x, e.y);
  return {
    x: Math.min(a, Math.max(i, d.x)),
    y: Math.min(f, Math.max(c, d.y))
  };
}
function ey(e) {
  if (!e) return { x: 0, y: 0 };
  try {
    const t = e.getItem(Ll);
    if (typeof t != "string" || t.trim() === "") return { x: 0, y: 0 };
    const n = JSON.parse(t);
    return typeof n != "object" || n === null ? { x: 0, y: 0 } : $r(n.x, n.y);
  } catch {
    return { x: 0, y: 0 };
  }
}
function ty(e, t) {
  if (!(!e || typeof e.setItem != "function"))
    try {
      const n = $r(t.x, t.y);
      e.setItem(Ll, JSON.stringify({ x: n.x, y: n.y }));
    } catch {
    }
}
const ny = { class: "phone-container" }, oy = { class: "phone-frame" }, sy = { class: "phone-screen sp-screen" }, ry = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, iy = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, ay = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, ly = { class: "sp-banner-text" }, cy = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, fy = { class: "sp-banner-text" }, dy = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, py = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, uy = /* @__PURE__ */ be({
  __name: "PhoneShell",
  setup(e) {
    const t = Pl(), n = L(() => Fl(t.value)), o = L(() => {
      if (!A.state) return null;
      const w = A.activeModule;
      return w ? Dl.find((b) => b.id === w) ?? null : null;
    }), s = L(() => {
      var w;
      return ((w = o.value) == null ? void 0 : w.chrome) === "none";
    });
    function r() {
      try {
        return typeof localStorage < "u" ? localStorage : null;
      } catch {
        return null;
      }
    }
    const i = ey(r()), a = /* @__PURE__ */ le(i.x), c = /* @__PURE__ */ le(i.y);
    let f = null;
    function d(w) {
      f = { x: w.clientX, y: w.clientY, baseX: a.value, baseY: c.value }, window.addEventListener("pointermove", u), window.addEventListener("pointerup", p, { once: !0 }), w.preventDefault();
    }
    function u(w) {
      f && (a.value = f.baseX + (w.clientX - f.x), c.value = f.baseY + (w.clientY - f.y));
    }
    function p() {
      f = null, window.removeEventListener("pointermove", u);
      const w = Z0(
        { x: a.value, y: c.value },
        { width: window.innerWidth, height: window.innerHeight }
      );
      a.value = w.x, c.value = w.y, ty(r(), w);
    }
    function g(w) {
      w.key === "Escape" && (w.stopPropagation(), ps());
    }
    Xn(() => {
      window.addEventListener("keydown", g);
    }), Qn(() => {
      window.removeEventListener("pointermove", u), window.removeEventListener("pointerup", p), window.removeEventListener("keydown", g);
    });
    const m = L(() => ({
      transform: `translate(${a.value}px, ${c.value}px)`
    }));
    return (w, b) => (x(), y("div", {
      class: "phone-wrapper sp-phone",
      "data-sp-test": "phone",
      role: "dialog",
      "aria-label": "小手机",
      style: ye(m.value)
    }, [
      l("div", ny, [
        l("div", oy, [
          b[6] || (b[6] = l("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            l("span", { class: "phone-speaker" }),
            l("span", { class: "phone-camera" })
          ], -1)),
          l("div", sy, [
            l("header", ry, [
              l("span", iy, S(n.value), 1),
              b[1] || (b[1] = Ve('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            re(A).error ? (x(), y("div", ay, [
              b[2] || (b[2] = l("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              l("span", ly, S(re(A).error), 1)
            ])) : q("", !0),
            re(A).saveError ? (x(), y("div", cy, [
              b[3] || (b[3] = l("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              l("span", fy, "保存失败：" + S(re(A).saveError), 1)
            ])) : q("", !0),
            l("div", {
              class: Ce(["sp-body", { "sp-body--own-chrome": s.value }])
            }, [
              o.value ? (x(), Pt(Q0, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : re(A).state ? (x(), Pt(K0, { key: 1 })) : re(A).ready ? (x(), y("div", py, [...b[5] || (b[5] = [
                l("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                l("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (x(), y("div", dy, [...b[4] || (b[4] = [
                l("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📱", -1),
                l("p", null, "正在加载小手机…", -1)
              ])]))
            ], 2)
          ])
        ])
      ]),
      l("button", {
        type: "button",
        class: "phone-close-btn",
        "data-sp-test": "close-phone",
        "aria-label": "关闭小手机",
        title: "关闭小手机",
        onClick: b[0] || (b[0] = //@ts-ignore
        (...k) => re(ps) && re(ps)(...k))
      }, [...b[7] || (b[7] = [
        l("svg", {
          width: "14",
          height: "14",
          viewBox: "0 0 14 14",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "2.4",
          "stroke-linecap": "round"
        }, [
          l("path", { d: "M2 2l10 10M12 2 2 12" })
        ], -1)
      ])]),
      l("button", {
        type: "button",
        class: "phone-drag-btn",
        "aria-label": "拖动小手机",
        title: "按住拖动小手机",
        onPointerdown: d
      }, [...b[8] || (b[8] = [
        l("svg", {
          width: "16",
          height: "16",
          viewBox: "0 0 16 16",
          fill: "currentColor"
        }, [
          l("path", { d: "M8 1.2 9.7 3 8.9 3.8 8.5 3.3v3.2h3.2l-.5-.4.8-.8L14.8 7 12 9.2l-.8-.8.5-.4H8.5v3.2l.4-.5.8.8L8 13.8 6.3 11.5l.8-.8.4.5V8H4.3l.5.4-.8.8L1.2 7l2.8-2.2.8.8-.5.4h3.2V3.3l-.4.5-.8-.8z" })
        ], -1)
      ])], 32)
    ], 4));
  }
}), hy = /* @__PURE__ */ be({
  __name: "App",
  setup(e) {
    return Be(
      () => A.state,
      (t, n) => {
        t !== n && gl();
      }
    ), (t, n) => re(A).visible ? (x(), Pt(uy, { key: 0 })) : (x(), Pt(Bp, { key: 1 }));
  }
}), gy = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.sp-fab-badge{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff3b30;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #b41e1466}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-badge{position:absolute;top:-4px;left:calc(50% + 13px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 1px 4px #b41e1466;pointer-events:none;z-index:2}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .header-mark-all{width:32px;height:32px;border:none;border-radius:50%;background:#eef3ff;color:#4f6ef0;cursor:pointer;transition:transform .15s ease,background .15s ease}.phone-wrapper .header-mark-all:hover{background:#e3ecff;transform:scale(1.05)}.phone-wrapper .header-mark-all:active{transform:scale(.94)}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .conv-unread-badge{position:absolute;right:12px;bottom:12px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#5b7cfa;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #4664e659}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-status--sent{color:#1f9d55}.phone-wrapper .msg-recall{margin-top:4px;padding:1px 9px;border:1px solid rgba(91,124,250,.45);border-radius:9px;background:#fffc;color:#4f6ef0;font-family:inherit;font-size:10px;line-height:1.55;cursor:pointer;transition:background .15s ease}.phone-wrapper .msg-recall:hover{background:#eef3ff}.phone-wrapper .msg-recall:active{transform:scale(.95)}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-status--sent{color:#15803d}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .settings-row--btn{width:100%;border:none;border-bottom:1px solid #f1f3f7;border-radius:0;background:none;font-family:inherit;text-align:left;cursor:pointer;color:inherit}.phone-wrapper .settings-row--btn:last-child{border-bottom:none}.phone-wrapper .settings-row--btn:hover .settings-row-title{color:#4f6ef0}.phone-wrapper .settings-row--btn:active{background:#fafbff}.phone-wrapper .settings-row-chevron{flex:none;display:inline-flex;color:#b6c0d4;transition:transform .18s ease,color .18s ease}.phone-wrapper .settings-row--btn[aria-expanded=true] .settings-row-chevron{transform:rotate(90deg);color:#5b7cfa}.phone-wrapper .settings-detail{padding:2px 0 12px;border-bottom:1px solid #f1f3f7;font-size:12px;color:#4b5563;animation:sp-detail-in .18s ease}@keyframes sp-detail-in{0%{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}.phone-wrapper .settings-kv{display:flex;gap:10px;padding:4px 0;line-height:1.55}.phone-wrapper .settings-kv-label{flex:none;width:72px;color:#94a3b8;font-size:11px;padding-top:1px}.phone-wrapper .settings-kv-value{flex:1;min-width:0;color:#334155;font-size:11.5px;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .settings-detail-subtitle{margin:8px 0 2px;font-size:11px;font-weight:700;color:#64748b;letter-spacing:.3px}.phone-wrapper .settings-detail-subtitle:first-child{margin-top:0}.phone-wrapper .settings-contact{display:flex;align-items:center;gap:9px;padding:6px 0}.phone-wrapper .settings-mini-avatar{width:32px;height:32px;border-radius:10px;flex:none;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;color:#fff;font-size:13px;font-weight:700}.phone-wrapper .settings-mini-avatar img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .settings-contact-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.phone-wrapper .settings-contact-name{font-size:12.5px;font-weight:600;color:#1f2937;overflow-wrap:anywhere}.phone-wrapper .settings-contact-sub{font-size:10.5px;color:#8b93a1;line-height:1.5;overflow-wrap:anywhere}.phone-wrapper .settings-role{flex:none;font-size:10px;font-weight:700;color:#4f6ef0;background:#eef3ff;border-radius:6px;padding:2px 6px;white-space:nowrap}.phone-wrapper .settings-thumb-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px}.phone-wrapper .settings-thumb{border-radius:10px;overflow:hidden;background:#eef2f8;aspect-ratio:1 / 1}.phone-wrapper .settings-thumb img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .settings-music-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed #eef1f6}.phone-wrapper .settings-music-row:last-child{border-bottom:none}.phone-wrapper .settings-music-index{flex:none;width:20px;text-align:right;color:#b0b8c6;font-size:10.5px}.phone-wrapper .settings-music-title{font-size:12px;font-weight:600;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-music-artist{font-size:10.5px;color:#8b93a1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-height:210px;overflow-y:auto;padding:2px 2px 0;scrollbar-width:thin}.phone-wrapper .settings-sticker{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}.phone-wrapper .settings-sticker img{width:58px;height:58px;object-fit:cover;border-radius:8px;background:#eef2f8;display:block}.phone-wrapper .settings-thumb-name{width:100%;font-size:9.5px;color:#64748b;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-empty-line{margin:0;padding:6px 0;font-size:11px;color:#98a0ad}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', my = "phone_chat_custom_css", Xs = "smallphone-legacy-font", Qs = "smallphone-legacy-chat-css", Di = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let bo = "", vo = "", Hl = [];
function xy() {
  var i;
  if (typeof document > "u") return;
  const e = A.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, s = (o == null ? void 0 : o.url) ?? "";
  let r = document.getElementById(Xs);
  if (s === "") {
    r && r.remove(), bo = "", document.documentElement.style.setProperty("--phone-user-font", Di);
    return;
  }
  (bo !== s || r === null) && (r == null || r.remove(), r = document.createElement("link"), r.id = Xs, r.rel = "stylesheet", r.href = s, r.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(r), bo = s), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${Di}`);
}
function yy() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(my);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(Qs);
  if (e.trim() === "") {
    t && t.remove(), vo = "";
    return;
  }
  vo === e && t || (t || (t = document.createElement("style"), t.id = Qs, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, vo = e);
}
function Po() {
  try {
    xy(), yy();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function Pi() {
  Zs(), Po();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      Hl.push(tn(e, () => Po()));
    } catch {
    }
  return Zs;
}
function Zs() {
  var e, t;
  for (const n of Hl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Xs)) == null || e.remove(), (t = document.getElementById(Qs)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), bo = "", vo = "");
}
const Fi = "smallphone-root", by = 100, dn = globalThis;
let Qt = !1, er = null;
function vy(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function wy() {
  for (; !Qt; ) {
    if (mr()) return !0;
    await vy(by);
  }
  return !1;
}
async function _y() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function Sr() {
  if (Qt) return;
  Qt = !0, typeof window < "u" && window.removeEventListener("pagehide", Bl);
  const e = er;
  er = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  dn.__smallphone2Dispose === Sr && delete dn.__smallphone2Dispose;
}
function Bl() {
  Sr();
}
async function ky() {
  var u;
  if (await _y(), !await wy() || Qt || typeof document > "u" || !document.body) return;
  (u = document.getElementById(Fi)) == null || u.remove();
  const t = document.createElement("div");
  t.id = Fi, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = gy, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const s = gd(hy);
  s.config.errorHandler = (p) => {
    console.error("[小手机] 界面错误：", p);
  }, s.mount(o);
  let r = null, i = null, a = null, c = null;
  const f = [], d = () => {
    if (Qt) return;
    const p = () => {
      var b;
      if (Qt) return;
      const g = Wn(), m = (g == null ? void 0 : g.avatar) ?? null, w = ((b = A.character) == null ? void 0 : b.avatar) ?? null;
      m !== w && ll(g).then(() => {
        Qt || Rs();
      }).catch((k) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", k);
      });
    };
    for (const g of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(tn(g, p));
      } catch (m) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${g}：`, m);
      }
    Rs(), r = Ap();
    try {
      a = zl();
    } catch (g) {
      console.warn("[小手机] 安装提示词注入失败：", g);
    }
  };
  i = Fp(), al().then(() => {
    Pi(), Po(), c = Be(
      () => {
        var p, g;
        return [A.state, (g = (p = A.state) == null ? void 0 : p.profile.user) == null ? void 0 : g.font];
      },
      () => Po(),
      { flush: "post" }
    ), d();
  }).catch((p) => {
    console.error("[小手机] 初始化角色卡状态失败：", p);
    try {
      Pi();
    } catch {
    }
    d();
  }), er = () => {
    r == null || r(), r = null, i == null || i(), i = null, c == null || c(), c = null;
    try {
      Js(), a = null;
    } catch (p) {
      console.warn("[小手机] 卸载提示词注入失败：", p);
    }
    for (const p of f.splice(0))
      try {
        p();
      } catch (g) {
        console.warn("[小手机] 取消酒馆事件订阅失败：", g);
      }
    try {
      s.unmount();
    } catch (p) {
      console.warn("[小手机] 卸载 Vue 界面失败：", p);
    }
    try {
      Jo();
    } catch (p) {
      console.warn("[小手机] 页面关闭前保存失败：", p);
    }
    Vd();
    try {
      Zs();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var Li;
if (typeof document < "u" && typeof window < "u") {
  try {
    (Li = dn.__smallphone2Dispose) == null || Li.call(dn);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  dn.__smallphone2Dispose = Sr, window.addEventListener("pagehide", Bl), ky();
}
