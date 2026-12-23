const rn = globalThis;
typeof rn.process > "u" ? rn.process = { env: { NODE_ENV: "production" } } : rn.process.env === void 0 ? rn.process.env = { NODE_ENV: "production" } : rn.process.env.NODE_ENV === void 0 && (rn.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function er(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ge = {}, Gt = [], xt = () => {
}, Pi = () => !1, Do = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Po = (e) => e.startsWith("onUpdate:"), Ae = Object.assign, tr = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Pl = Object.prototype.hasOwnProperty, ne = (e, t) => Pl.call(e, t), W = Array.isArray, Ot = (e) => bn(e) === "[object Map]", un = (e) => bn(e) === "[object Set]", Ar = (e) => bn(e) === "[object Date]", X = (e) => typeof e == "function", we = (e) => typeof e == "string", yt = (e) => typeof e == "symbol", ce = (e) => e !== null && typeof e == "object", Li = (e) => (ce(e) || X(e)) && X(e.then) && X(e.catch), Fi = Object.prototype.toString, bn = (e) => Fi.call(e), Ll = (e) => bn(e).slice(8, -1), Hi = (e) => bn(e) === "[object Object]", nr = (e) => we(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, En = /* @__PURE__ */ er(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Fl = 1e4, Lo = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > Fl && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, Hl = /-\w/g, Pe = /* @__PURE__ */ Lo((e) => e.replace(Hl, (t) => t.slice(1).toUpperCase())), Bl = /\B([A-Z])/g, on = /* @__PURE__ */ Lo(
  (e) => e.replace(Bl, "-$1").toLowerCase()
), Fo = /* @__PURE__ */ Lo((e) => e.charAt(0).toUpperCase() + e.slice(1)), Zo = /* @__PURE__ */ Lo((e) => e ? `on${Fo(e)}` : ""), mt = (e, t) => !Object.is(e, t), co = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Bi = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, or = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Er;
const Ho = () => Er || (Er = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function ye(e) {
  if (W(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = we(o) ? Yl(o) : ye(o);
      if (s)
        for (const r in s)
          t[r] = s[r];
    }
    return t;
  } else if (we(e) || ce(e))
    return e;
}
const Vl = /;(?![^(]*\))/g, Ul = /:([^]+)/, ql = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Yl(e) {
  const t = {};
  return e.replace(ql, (n) => n.startsWith("/*") ? "" : n).split(Vl).forEach((n) => {
    if (n) {
      const o = n.split(Ul);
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
const Kl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Wl = /* @__PURE__ */ er(Kl);
function Vi(e) {
  return !!e || e === "";
}
function Gl(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let s = 0; o && s < e.length; s++)
    o = vn(e[s], t[s], n);
  return o;
}
function Mr(e, t, n) {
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
function Jl(e, t, n) {
  let o = Ot(e), s = Ot(t);
  if (o || s || (o = un(e), s = un(t), o || s))
    return o && s ? Mr(e, t, n) : !1;
  const r = Object.keys(e).length, i = Object.keys(t).length;
  if (r !== i)
    return !1;
  for (const a in e) {
    const c = ne(e, a), f = ne(t, a);
    if (c && !f || !c && f || !vn(e[a], t[a], n))
      return !1;
  }
  return zr(e) === zr(t);
}
function Tr(e, t, n, o) {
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
  let o = Ar(e), s = Ar(t);
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = yt(e), s = yt(t), o || s ? e === t : (o = W(e), s = W(t), o || s ? o && s ? Tr(e, t, n, Gl) : !1 : (o = ce(e), s = ce(t), o || s ? !o || !s ? !1 : Tr(e, t, n, Jl) : String(e) === String(t))));
}
function Ui(e, t) {
  return e.findIndex((n) => vn(n, t));
}
function zr(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? bn(e) : String(e);
}
const qi = (e) => !!(e && e.__v_isRef === !0), k = (e) => we(e) ? e : e == null ? "" : W(e) || ce(e) && (e.toString === Fi || !X(e.toString)) ? qi(e) ? k(e.value) : JSON.stringify(e, Yi, 2) : String(e), Yi = (e, t) => qi(t) ? Yi(e, t.value) : Ot(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], r) => (n[es(o, r) + " =>"] = s, n),
    {}
  )
} : un(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => es(n))
} : yt(t) ? es(t) : ce(t) && !W(t) && !Hi(t) ? String(t) : t, es = (e, t = "") => {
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
class Ki {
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
function Wi() {
  return Se;
}
function Xl(e, t = !1) {
  Se && (Se.active ? Se.cleanups.push(e) : e());
}
let me;
const ts = /* @__PURE__ */ new WeakSet();
class Gi {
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
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Xi(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Nr(this), Qi(this);
    const t = me, n = st;
    me = this, st = !0;
    try {
      return this.fn();
    } finally {
      Zi(this), me = t, st = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        ir(t);
      this.deps = this.depsTail = void 0, Nr(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? ts.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ms(this) && this.run();
  }
  get dirty() {
    return ms(this);
  }
}
let Ji = 0, Mn, Tn;
function Xi(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Tn, Tn = e;
    return;
  }
  e.next = Mn, Mn = e;
}
function sr() {
  Ji++;
}
function rr() {
  if (--Ji > 0)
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
function Qi(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Zi(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), ir(o), Ql(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function ms(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (ea(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function ea(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Hn) || (e.globalVersion = Hn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ms(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = me, o = st;
  me = e, st = !0;
  try {
    Qi(e);
    const s = e.fn(e._value);
    (t.version === 0 || mt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    me = n, st = o, Zi(e), e.flags &= -3;
  }
}
function ir(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: s } = e;
  if (o && (o.nextSub = s, e.prevSub = void 0), s && (s.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let r = n.computed.deps; r; r = r.nextDep)
      ir(r, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ql(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let st = !0;
const ta = [];
function bt() {
  ta.push(st), st = !1;
}
function vt() {
  const e = ta.pop();
  st = e === void 0 ? !0 : e;
}
function Nr(e) {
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
class Zl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class ar {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!me || !st || me === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== me)
      n = this.activeLink = new Zl(me, this), me.deps ? (n.prevDep = me.depsTail, me.depsTail.nextDep = n, me.depsTail = n) : me.deps = me.depsTail = n, na(n);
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
    sr();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      rr();
    }
  }
}
function na(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        na(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const xs = /* @__PURE__ */ new WeakMap(), Zt = /* @__PURE__ */ Symbol(
  ""
), ys = /* @__PURE__ */ Symbol(
  ""
), hn = /* @__PURE__ */ Symbol(
  ""
);
function ze(e, t, n) {
  if (st && me) {
    let o = xs.get(e);
    o || xs.set(e, o = /* @__PURE__ */ new Map());
    let s = o.get(n);
    s || (o.set(n, s = new ar()), s.map = o, s.key = n), s.track();
  }
}
function Ct(e, t, n, o, s, r) {
  const i = xs.get(e);
  if (!i) {
    Hn++;
    return;
  }
  const a = (c) => {
    c && c.trigger();
  };
  if (sr(), t === "clear")
    i.forEach(a);
  else {
    const c = W(e), f = c && nr(n);
    if (c && n === "length") {
      const d = Number(o);
      i.forEach((p, h) => {
        (h === "length" || h === hn || !yt(h) && h >= d) && a(p);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), f && a(i.get(hn)), t) {
        case "add":
          c ? f && a(i.get("length")) : (a(i.get(Zt)), Ot(e) && a(i.get(ys)));
          break;
        case "delete":
          c || (a(i.get(Zt)), Ot(e) && a(i.get(ys)));
          break;
        case "set":
          Ot(e) && a(i.get(Zt));
          break;
      }
  }
  rr();
}
function an(e) {
  const t = /* @__PURE__ */ ee(e);
  return t === e || (ze(t, "iterate", hn), /* @__PURE__ */ Je(e)) ? t : /* @__PURE__ */ rt(e) ? /* @__PURE__ */ Mt(e) ? t.map((n) => Dt(Ze(n))) : t.map(Dt) : t.map(Ze);
}
function Bo(e) {
  return ze(e = /* @__PURE__ */ ee(e), "iterate", hn), e;
}
const ec = (e) => Dt(Ze(e));
function St(e) {
  return /* @__PURE__ */ rt(e) ? /* @__PURE__ */ Mt(e) ? ec : Dt : Ze;
}
const tc = {
  __proto__: null,
  [Symbol.iterator]() {
    return ns(this, Symbol.iterator, St(this));
  },
  concat(...e) {
    return an(this).concat(
      ...e.map((t) => W(t) ? an(t) : t)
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
    return an(this).join(e);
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
    return Rr(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return Rr(this, "reduceRight", e, t);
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
    return an(this).toReversed();
  },
  toSorted(e) {
    return an(this).toSorted(e);
  },
  toSpliced(...e) {
    return an(this).toSpliced(...e);
  },
  unshift(...e) {
    return kn(this, "unshift", e);
  },
  values() {
    return ns(this, "values", St(this));
  }
};
function ns(e, t, n) {
  const o = Bo(e), s = o[t], r = s.call(o);
  if (o !== e && !/* @__PURE__ */ Je(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(r));
      return i.next = () => Ir(r.next(), n), s !== oa[t] && Object.defineProperties(i, {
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
    r._next = r.next, r.next = () => Ir(r._next(), n);
  }
  return r;
}
function Ir(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const oa = Array.prototype;
function kt(e, t, n, o, s, r) {
  const i = Bo(e), a = i !== e && !/* @__PURE__ */ Je(e), c = i[t];
  if (c !== oa[t]) {
    const p = c.apply(e, r);
    return a ? Ze(p) : p;
  }
  let f = n;
  if (i !== e)
    if (a) {
      const p = St(e);
      f = function(h, m) {
        return n.call(this, p(h), m, e);
      };
    } else n.length > 2 && (f = function(p, h) {
      return n.call(this, p, h, e);
    });
  const d = c.call(i, f, o);
  return a && s ? s(d) : d;
}
function Rr(e, t, n, o) {
  const s = Bo(e), r = s !== e && !/* @__PURE__ */ Je(e);
  let i = n, a = !1;
  if (s !== e)
    if (r) {
      const f = St(e);
      a = o.length === 0, i = function(d, p, h) {
        return a && (a = !1, d = f(d)), n.call(this, d, f(p), h, e);
      };
    } else n.length > 3 && (i = function(f, d, p) {
      return n.call(this, f, d, p, e);
    });
  const c = s[t](i, ...o);
  return a ? St(e)(c) : c;
}
function os(e, t, n) {
  const o = /* @__PURE__ */ ee(e);
  ze(o, "iterate", hn);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ fr(n[0]) ? (n[0] = /* @__PURE__ */ ee(n[0]), o[t](...n)) : s;
}
function kn(e, t, n = []) {
  bt(), sr();
  const o = (/* @__PURE__ */ ee(e))[t].apply(e, n);
  return rr(), vt(), o;
}
const nc = /* @__PURE__ */ er("__proto__,__v_isRef,__isVue"), sa = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(yt)
);
function oc(e) {
  yt(e) || (e = String(e));
  const t = /* @__PURE__ */ ee(this);
  return ze(t, "has", e), t.hasOwnProperty(e);
}
class ra {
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
      return o === (s ? r ? uc : ca : r ? la : aa).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = W(t);
    if (!s) {
      let c;
      if (i && (c = tc[n]))
        return c;
      if (n === "hasOwnProperty")
        return oc;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Ne(t) ? t : o
    );
    if ((yt(n) ? sa.has(n) : nc(n)) || (s || ze(t, "get", n), r))
      return a;
    if (/* @__PURE__ */ Ne(a)) {
      const c = i && nr(n) ? a : a.value;
      return s && ce(c) ? /* @__PURE__ */ vs(c) : c;
    }
    return ce(a) ? s ? /* @__PURE__ */ vs(a) : /* @__PURE__ */ Gn(a) : a;
  }
}
class ia extends ra {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let r = t[n];
    const i = W(t) && nr(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ rt(r);
      if (!/* @__PURE__ */ Je(o) && !/* @__PURE__ */ rt(o) && (r = /* @__PURE__ */ ee(r), o = /* @__PURE__ */ ee(o)), !i && /* @__PURE__ */ Ne(r) && !/* @__PURE__ */ Ne(o))
        return f || (r.value = o), !0;
    }
    const a = i ? Number(n) < t.length : ne(t, n), c = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ Ne(t) ? t : s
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
    return (!yt(n) || !sa.has(n)) && ze(t, "has", n), o;
  }
  ownKeys(t) {
    return ze(
      t,
      "iterate",
      W(t) ? "length" : Zt
    ), Reflect.ownKeys(t);
  }
}
class sc extends ra {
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
const rc = /* @__PURE__ */ new ia(), ic = /* @__PURE__ */ new sc(), ac = /* @__PURE__ */ new ia(!0);
const bs = (e) => e, to = (e) => Reflect.getPrototypeOf(e);
function lc(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, r = /* @__PURE__ */ ee(s), i = Ot(r), a = e === "entries" || e === Symbol.iterator && i, c = e === "keys" && i, f = s[e](...o), d = n ? bs : t ? Dt : Ze;
    return !t && ze(
      r,
      "iterate",
      c ? ys : Zt
    ), Ae(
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
function no(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function cc(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ ee(r), a = /* @__PURE__ */ ee(s);
      e || (mt(s, a) && ze(i, "get", s), ze(i, "get", a));
      const { has: c } = to(i), f = t ? bs : e ? Dt : Ze;
      if (c.call(i, s))
        return f(r.get(s));
      if (c.call(i, a))
        return f(r.get(a));
      r !== i && r.get(s);
    },
    get size() {
      const s = this.__v_raw;
      return !e && ze(/* @__PURE__ */ ee(s), "iterate", Zt), s.size;
    },
    has(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ ee(r), a = /* @__PURE__ */ ee(s);
      return e || (mt(s, a) && ze(i, "has", s), ze(i, "has", a)), s === a ? r.has(s) : r.has(s) || r.has(a);
    },
    forEach(s, r) {
      const i = this, a = i.__v_raw, c = /* @__PURE__ */ ee(a), f = t ? bs : e ? Dt : Ze;
      return !e && ze(c, "iterate", Zt), a.forEach((d, p) => s.call(r, f(d), f(p), i));
    }
  };
  return Ae(
    n,
    e ? {
      add: no("add"),
      set: no("set"),
      delete: no("delete"),
      clear: no("clear")
    } : {
      add(s) {
        const r = /* @__PURE__ */ ee(this), i = to(r), a = /* @__PURE__ */ ee(s), c = !t && !/* @__PURE__ */ Je(s) && !/* @__PURE__ */ rt(s) ? a : s;
        return i.has.call(r, c) || mt(s, c) && i.has.call(r, s) || mt(a, c) && i.has.call(r, a) || (r.add(c), Ct(r, "add", c, c)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ Je(r) && !/* @__PURE__ */ rt(r) && (r = /* @__PURE__ */ ee(r));
        const i = /* @__PURE__ */ ee(this), { has: a, get: c } = to(i);
        let f = a.call(i, s);
        f || (s = /* @__PURE__ */ ee(s), f = a.call(i, s));
        const d = c.call(i, s);
        return i.set(s, r), f ? mt(r, d) && Ct(i, "set", s, r) : Ct(i, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ ee(this), { has: i, get: a } = to(r);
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
    n[s] = lc(s, e, t);
  }), n;
}
function lr(e, t) {
  const n = cc(e, t);
  return (o, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    ne(n, s) && s in o ? n : o,
    s,
    r
  );
}
const fc = {
  get: /* @__PURE__ */ lr(!1, !1)
}, dc = {
  get: /* @__PURE__ */ lr(!1, !0)
}, pc = {
  get: /* @__PURE__ */ lr(!0, !1)
};
const aa = /* @__PURE__ */ new WeakMap(), la = /* @__PURE__ */ new WeakMap(), ca = /* @__PURE__ */ new WeakMap(), uc = /* @__PURE__ */ new WeakMap();
function hc(e) {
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
  return /* @__PURE__ */ rt(e) ? e : cr(
    e,
    !1,
    rc,
    fc,
    aa
  );
}
// @__NO_SIDE_EFFECTS__
function gc(e) {
  return cr(
    e,
    !1,
    ac,
    dc,
    la
  );
}
// @__NO_SIDE_EFFECTS__
function vs(e) {
  return cr(
    e,
    !0,
    ic,
    pc,
    ca
  );
}
function cr(e, t, n, o, s) {
  if (!ce(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = s.get(e);
  if (r)
    return r;
  const i = hc(Ll(e));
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
function Je(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function fr(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function ee(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ ee(t) : e;
}
function mc(e) {
  return !ne(e, "__v_skip") && Object.isExtensible(e) && Bi(e, "__v_skip", !0), e;
}
const Ze = (e) => ce(e) ? /* @__PURE__ */ Gn(e) : e, Dt = (e) => ce(e) ? /* @__PURE__ */ vs(e) : e;
// @__NO_SIDE_EFFECTS__
function Ne(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function le(e) {
  return xc(e, !1);
}
function xc(e, t) {
  return /* @__PURE__ */ Ne(e) ? e : new yc(e, t);
}
class yc {
  constructor(t, n) {
    this.dep = new ar(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ ee(t), this._value = n ? t : Ze(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Je(t) || /* @__PURE__ */ rt(t);
    t = o ? t : /* @__PURE__ */ ee(t), mt(t, n) && (this._rawValue = t, this._value = o ? t : Ze(t), this.dep.trigger());
  }
}
function re(e) {
  return /* @__PURE__ */ Ne(e) ? e.value : e;
}
const bc = {
  get: (e, t, n) => t === "__v_raw" ? e : re(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ Ne(s) && !/* @__PURE__ */ Ne(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function fa(e) {
  return /* @__PURE__ */ Mt(e) ? e : new Proxy(e, bc);
}
class vc {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new ar(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Hn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    me !== this)
      return Xi(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return ea(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function wc(e, t, n = !1) {
  let o, s;
  return X(e) ? o = e : (o = e.get, s = e.set), new vc(o, s, n);
}
const oo = {}, bo = /* @__PURE__ */ new WeakMap();
let qt;
function _c(e, t = !1, n = qt) {
  if (n) {
    let o = bo.get(n);
    o || bo.set(n, o = []), o.push(e);
  }
}
function kc(e, t, n = ge) {
  const { immediate: o, deep: s, once: r, scheduler: i, augmentJob: a, call: c, onStop: f } = n, d = (V) => s ? V : /* @__PURE__ */ Je(V) || s === !1 || s === 0 ? pt(V, 1) : pt(V);
  let p, h, m, g, w = !1, x = !1;
  if (/* @__PURE__ */ Ne(e) ? (h = () => e.value, w = /* @__PURE__ */ Je(e)) : /* @__PURE__ */ Mt(e) ? (h = () => d(e), w = !0) : W(e) ? (x = !0, w = e.some((V) => /* @__PURE__ */ Mt(V) || /* @__PURE__ */ Je(V)), h = () => e.map((V) => {
    if (/* @__PURE__ */ Ne(V))
      return V.value;
    if (/* @__PURE__ */ Mt(V))
      return d(V);
    if (X(V))
      return c ? c(V, 2) : V();
  })) : X(e) ? t ? h = c ? () => c(e, 2) : e : h = () => {
    if (m) {
      bt();
      try {
        m();
      } finally {
        vt();
      }
    }
    const V = qt;
    qt = p;
    try {
      return c ? c(e, 3, [g]) : e(g);
    } finally {
      qt = V;
    }
  } : h = xt, t && s) {
    const V = h, L = s === !0 ? 1 / 0 : s;
    h = () => pt(V(), x ? L + 1 : L);
  }
  const _ = Wi(), A = () => {
    p.stop(), _ && _.active && tr(_.effects, p);
  };
  let S = !1;
  if (r && t) {
    const V = t;
    t = (...L) => {
      S = !0;
      try {
        return V(...L);
      } finally {
        A();
      }
    };
  }
  let B = x ? new Array(e.length).fill(oo) : oo;
  const Q = (V) => {
    if (!(S || !(p.flags & 1) || !p.dirty && !V))
      if (t) {
        const L = p.run();
        if (V || s || w || (x ? L.some((G, ve) => mt(G, B[ve])) : mt(L, B))) {
          const G = qt;
          bt();
          try {
            m && m(), qt = p;
            const ve = [
              L,
              // pass undefined as the old value when it's changed for the first time
              B === oo ? void 0 : x && B[0] === oo ? [] : B,
              g
            ];
            B = L, c ? c(t, 3, ve) : (
              // @ts-expect-error
              t(...ve)
            );
          } finally {
            qt = G, vt();
          }
        }
      } else
        p.run();
  };
  return a && a(Q), p = new Gi(h), p.scheduler = i ? () => i(Q, !1) : Q, g = (V) => _c(V, !1, p), m = p.onStop = () => {
    const V = bo.get(p);
    if (V) {
      if (c)
        c(V, 4);
      else
        for (const L of V) L();
      bo.delete(p);
    }
  }, f && (p.onStop = () => {
    m(), f();
  }), t ? o ? Q(!0) : B = p.run() : i ? i(Q.bind(null, !0), !0) : p.run(), A.pause = p.pause.bind(p), A.resume = p.resume.bind(p), A.stop = A, A;
}
function pt(e, t = 1 / 0, n) {
  if (t <= 0 || !ce(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ Ne(e))
    pt(e.value, t, n);
  else if (W(e))
    if (/* @__PURE__ */ Mt(e) && !/* @__PURE__ */ rt(e) && !/* @__PURE__ */ Je(e)) {
      const o = /* @__PURE__ */ ee(e);
      ze(o, "iterate", hn);
      for (let s = 0; s < o.length; s++) {
        const r = o[s];
        pt(/* @__PURE__ */ Ne(r) ? r : Ze(r), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        pt(e[o], t, n);
  else if (un(e) || Ot(e))
    e.forEach((o) => {
      pt(o, t, n);
    });
  else if (Hi(e)) {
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
    Vo(s, t, n);
  }
}
function it(e, t, n, o) {
  if (X(e)) {
    const s = Jn(e, t, n, o);
    return s && Li(s) && s.catch((r) => {
      Vo(r, t, n, void 0, !0);
    }), s;
  }
  if (W(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(it(e[r], t, n, o));
    return s;
  }
}
function Vo(e, t, n, o = !0, s = !1) {
  const r = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: a } = t && t.appContext.config || ge;
  if (t) {
    let c = t.parent;
    const f = t.proxy, d = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const p = c.ec;
      if (p && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || c.scope.active)) {
        for (let h = 0; h < p.length; h++)
          if (p[h](e, f, d) === !1)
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
  $c(e, n, r, o, a);
}
function $c(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const je = [];
let ot = -1;
const ut = [];
let Nt = null, ln = 0;
const da = /* @__PURE__ */ Promise.resolve();
let vo = null;
function cn(e) {
  const t = vo || da;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Sc(e) {
  let t = ot + 1, n = je.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = je[o], r = Bn(s);
    r < e || r === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function dr(e) {
  if (!(e.flags & 1)) {
    const t = Bn(e), n = je[je.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Bn(n) ? je.push(e) : je.splice(Sc(t), 0, e), e.flags |= 1, pa();
  }
}
function pa() {
  vo || (vo = da.then(ga));
}
function Cc(e) {
  if (!W(e))
    Nt && e.id === -1 ? Nt.splice(ln + 1, 0, e) : e.flags & 1 || (ut.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      ut.push(e[t]);
  pa();
}
function ua(e, t, n, o = ot + 1) {
  for (; o < je.length; o++) {
    const s = je[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      je.splice(o, 1), o = e ? o - 1 : ot, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function ha(e, t, n = 0) {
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
    for (Nt = r, ln = 0; ln < Nt.length; ln++) {
      const i = Nt[ln];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Nt = null, ln = 0;
  }
}
let ss = !1;
function Ac(e, t) {
  if (ss) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(ut);
  e(), ss = !0;
  try {
    ua(void 0, t), ha(void 0, n, t);
  } finally {
    ss = !1;
  }
}
const Bn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function ga(e) {
  try {
    for (ot = 0; ot < je.length; ot++) {
      const t = je[ot];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Jn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; ot < je.length; ot++) {
      const t = je[ot];
      t && (t.flags &= -2);
    }
    ot = -1, je.length = 0, ha(), vo = null, (je.length || ut.length) && ga();
  }
}
let Ke = null, ma = null;
function wo(e) {
  const t = Ke;
  return Ke = e, ma = e && e.type.__scopeId || null, t;
}
function Ec(e, t = Ke, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && So(-1);
    const r = wo(t), i = en.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let c = en.length; c > i; c--) Ha();
      wo(r), o._d && So(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function _o(e, t) {
  if (Ke === null)
    return e;
  const n = Wo(Ke), o = e.dirs || (e.dirs = []);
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
function Mc(e, t) {
  if (Ie) {
    let n = Ie.provides;
    const o = Ie.parent && Ie.parent.provides;
    o === n && (n = Ie.provides = Object.create(o)), n[e] = t;
  }
}
function fo(e, t, n = !1) {
  const o = Ef();
  if (o || dn) {
    let s = dn ? dn._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && X(t) ? t.call(o && o.proxy) : t;
  }
}
const Tc = /* @__PURE__ */ Symbol.for("v-scx"), zc = () => fo(Tc);
function Xe(e, t, n) {
  return xa(e, t, n);
}
function xa(e, t, n = ge) {
  const { immediate: o, deep: s, flush: r, once: i } = n, a = Ae({}, n), c = t && o || !t && r !== "post";
  let f;
  if (Kn) {
    if (r === "sync") {
      const g = zc();
      f = g.__watcherHandles || (g.__watcherHandles = []);
    } else if (!c) {
      const g = () => {
      };
      return g.stop = xt, g.resume = xt, g.pause = xt, g;
    }
  }
  let d = Ie, p;
  if (d && Wi() !== d.scope)
    if (d.scope.active) {
      const g = d.scope.run(() => new Ki());
      g.run(
        () => Xl(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              d = null, p && (p.i = null);
            })
          )
        )
      ), a.onStop = () => g.stop();
    } else
      d = null;
  a.call = (g, w, x) => it(g, d, w, x);
  let h = !1;
  r === "post" ? a.scheduler = (g) => {
    g.i = d, Oe(g, d && d.suspense);
  } : r !== "sync" && (h = !0, a.scheduler = (g, w) => {
    w ? g() : dr(g);
  }), a.augmentJob = (g) => {
    p = g, t && (g.flags |= 4), h && (g.flags |= 2, d && (g.id = d.uid, g.i = d));
  };
  const m = kc(e, t, a);
  return Kn && (f ? f.push(m) : c && m()), m;
}
function Nc(e, t, n) {
  const o = this.proxy, s = we(e) ? e.includes(".") ? ya(o, e) : () => o[e] : e.bind(o, o);
  let r;
  X(t) ? r = t : (r = t.handler, n = t);
  const i = Qn(this), a = xa(s, r.bind(o), n);
  return i(), a;
}
function ya(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const Ic = /* @__PURE__ */ Symbol("_vte"), Uo = (e) => e.__isTeleport, rs = /* @__PURE__ */ Symbol("_leaveCb");
function Rc(e) {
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
function ba(e) {
  if (!pr(e))
    return Uo(e.type) && e.children ? Rc(e.children) : e;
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
      Uo(n.type) && ba(n) || n,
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
    const n = Ea(e.children, !1);
    n && zn(n, t);
  }
}
function ws(e) {
  if (e.component)
    return ws(e.component.subTree);
  if (e.type === P) {
    const t = W(e.children) && Ea(e.children, !1);
    return t ? ws(t) : void 0;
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
function va(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Or(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const ko = /* @__PURE__ */ new WeakMap();
function Nn(e, t, n, o, s = !1) {
  if (W(e)) {
    e.forEach(
      (w, x) => Nn(
        w,
        t && (W(t) ? t[x] : t),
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
  const r = o.shapeFlag & 4 ? Wo(o.component) : o.el, i = s ? null : r, { i: a, r: c } = e, f = t && t.r, d = a.refs === ge ? a.refs = {} : a.refs, p = a.setupState, h = /* @__PURE__ */ ee(p), m = p === ge ? Pi : (w) => Or(d, w) ? !1 : ne(h, w), g = (w, x) => !(x && Or(d, x));
  if (f != null && f !== c) {
    if (jr(t), we(f))
      d[f] = null, m(f) && (p[f] = null);
    else if (/* @__PURE__ */ Ne(f)) {
      const w = t;
      g(f, w.k) && (f.value = null), w.k && (d[w.k] = null);
    }
  }
  if (X(c))
    Jn(c, a, 12, [i, d]);
  else {
    const w = we(c), x = /* @__PURE__ */ Ne(c);
    if (w || x) {
      const _ = () => {
        if (e.f) {
          const A = w ? m(c) ? p[c] : d[c] : g() || !e.k ? c.value : d[e.k];
          if (s)
            W(A) && tr(A, r);
          else if (W(A))
            A.includes(r) || A.push(r);
          else if (w)
            d[c] = [r], m(c) && (p[c] = d[c]);
          else {
            const S = [r];
            g(c, e.k) && (c.value = S), e.k && (d[e.k] = S);
          }
        } else w ? (d[c] = i, m(c) && (p[c] = i)) : x && (g(c, e.k) && (c.value = i), e.k && (d[e.k] = i));
      };
      if (i) {
        const A = () => {
          _(), ko.delete(e);
        };
        A.id = -1, ko.set(e, A), Oe(A, n);
      } else
        jr(e), _();
    }
  }
}
function jr(e) {
  const t = ko.get(e);
  t && (t.flags |= 8, ko.delete(e));
}
Ho().requestIdleCallback;
Ho().cancelIdleCallback;
const In = (e) => !!e.type.__asyncLoader, pr = (e) => e.type.__isKeepAlive;
function Oc(e, t) {
  _a(e, "a", t);
}
function wa(e, t) {
  _a(e, "da", t);
}
function _a(e, t, n = Ie) {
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
      pr(s.parent.vnode) && jc(o, t, n, s), s = s.parent;
  }
}
function jc(e, t, n, o) {
  const s = Vn(
    t,
    e,
    o,
    !0
    /* prepend */
  ), r = Vn(
    "um",
    () => tr(o[t], s),
    n
  );
  r.flags = 16;
}
function Vn(e, t, n = Ie, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...i) => {
      bt();
      const a = Qn(n), c = it(t, n, e, i);
      return a(), vt(), c;
    });
    return o ? s.unshift(r) : s.push(r), r;
  }
}
const Tt = (e) => (t, n = Ie) => {
  (!Kn || e === "sp") && Vn(e, (...o) => t(...o), n);
}, Dc = Tt("bm"), qo = Tt("m"), Pc = Tt(
  "bu"
), Lc = Tt("u"), Xn = Tt(
  "bum"
), Fc = Tt("um"), Hc = Tt(
  "sp"
), Bc = Tt("rtg"), Vc = Tt("rtc");
function Uc(e, t = Ie) {
  Vn("ec", e, t);
}
const qc = "components", ka = /* @__PURE__ */ Symbol.for("v-ndc");
function Yc(e) {
  return we(e) ? Kc(qc, e, !1) || e : e || ka;
}
function Kc(e, t, n = !0, o = !1) {
  const s = Ke || Ie;
  if (s) {
    const r = s.type;
    {
      const a = If(
        r,
        !1
      );
      if (a && (a === t || a === Pe(t) || a === Fo(Pe(t))))
        return r;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Dr(s[e] || r[e], t) || // global registration
      Dr(s.appContext[e], t)
    );
    return !i && o ? r : i;
  }
}
function Dr(e, t) {
  return e && (e[t] || e[Pe(t)] || e[Fo(Pe(t))]);
}
function se(e, t, n, o) {
  let s;
  const r = n, i = W(e);
  if (i || we(e)) {
    const a = i && /* @__PURE__ */ Mt(e);
    let c = !1, f = !1;
    a && (c = !/* @__PURE__ */ Je(e), f = /* @__PURE__ */ rt(e), e = Bo(e)), s = new Array(e.length);
    for (let d = 0, p = e.length; d < p; d++)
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
const _s = (e) => e ? qa(e) ? Wo(e) : _s(e.parent) : null, Rn = (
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
    $parent: (e) => _s(e.parent),
    $root: (e) => _s(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => Sa(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      dr(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = cn.bind(e.proxy)),
    $watch: (e) => Nc.bind(e)
  })
), is = (e, t) => e !== ge && !e.__isScriptSetup && ne(e, t), Wc = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: o, data: s, props: r, accessCache: i, type: a, appContext: c } = e;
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
        if (is(o, t))
          return i[t] = 1, o[t];
        if (s !== ge && ne(s, t))
          return i[t] = 2, s[t];
        if (ne(r, t))
          return i[t] = 3, r[t];
        if (n !== ge && ne(n, t))
          return i[t] = 4, n[t];
        ks && (i[t] = 0);
      }
    }
    const f = Rn[t];
    let d, p;
    if (f)
      return t === "$attrs" && ze(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (d = a.__cssModules) && (d = d[t])
    )
      return d;
    if (n !== ge && ne(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      p = c.config.globalProperties, ne(p, t)
    )
      return p[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: s, ctx: r } = e;
    return is(s, t) ? (s[t] = n, !0) : o !== ge && ne(o, t) ? (o[t] = n, !0) : ne(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (r[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: s, props: r, type: i }
  }, a) {
    let c;
    return !!(n[a] || e !== ge && a[0] !== "$" && ne(e, a) || is(t, a) || ne(r, a) || ne(o, a) || ne(Rn, a) || ne(s.config.globalProperties, a) || (c = i.__cssModules) && c[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ne(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Pr(e) {
  return W(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let ks = !0;
function Gc(e) {
  const t = Sa(e), n = e.proxy, o = e.ctx;
  ks = !1, t.beforeCreate && Lr(t.beforeCreate, e, "bc");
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
    beforeMount: p,
    mounted: h,
    beforeUpdate: m,
    updated: g,
    activated: w,
    deactivated: x,
    beforeDestroy: _,
    beforeUnmount: A,
    destroyed: S,
    unmounted: B,
    render: Q,
    renderTracked: V,
    renderTriggered: L,
    errorCaptured: G,
    serverPrefetch: ve,
    // public API
    expose: oe,
    inheritAttrs: K,
    // assets
    components: ie,
    directives: Fe,
    filters: zt
  } = t;
  if (f && Jc(f, o, null), i)
    for (const ae in i) {
      const fe = i[ae];
      X(fe) && (o[ae] = fe.bind(n));
    }
  if (s) {
    const ae = s.call(n, n);
    ce(ae) && (e.data = /* @__PURE__ */ Gn(ae));
  }
  if (ks = !0, r)
    for (const ae in r) {
      const fe = r[ae], wt = X(fe) ? fe.bind(n, n) : X(fe.get) ? fe.get.bind(n, n) : xt, lt = !X(fe) && X(fe.set) ? fe.set.bind(n) : xt, Ve = H({
        get: wt,
        set: lt
      });
      Object.defineProperty(o, ae, {
        enumerable: !0,
        configurable: !0,
        get: () => Ve.value,
        set: (Ue) => Ve.value = Ue
      });
    }
  if (a)
    for (const ae in a)
      $a(a[ae], o, n, ae);
  if (c) {
    const ae = X(c) ? c.call(n) : c;
    Reflect.ownKeys(ae).forEach((fe) => {
      Mc(fe, ae[fe]);
    });
  }
  d && Lr(d, e, "c");
  function _e(ae, fe) {
    W(fe) ? fe.forEach((wt) => ae(wt.bind(n))) : fe && ae(fe.bind(n));
  }
  if (_e(Dc, p), _e(qo, h), _e(Pc, m), _e(Lc, g), _e(Oc, w), _e(wa, x), _e(Uc, G), _e(Vc, V), _e(Bc, L), _e(Xn, A), _e(Fc, B), _e(Hc, ve), W(oe))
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
  Q && e.render === xt && (e.render = Q), K != null && (e.inheritAttrs = K), ie && (e.components = ie), Fe && (e.directives = Fe), ve && va(e);
}
function Jc(e, t, n = xt) {
  W(e) && (e = $s(e));
  for (const o in e) {
    const s = e[o];
    let r;
    ce(s) ? "default" in s ? r = fo(
      s.from || o,
      s.default,
      !0
    ) : r = fo(s.from || o) : r = fo(s), /* @__PURE__ */ Ne(r) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => r.value,
      set: (i) => r.value = i
    }) : t[o] = r;
  }
}
function Lr(e, t, n) {
  it(
    W(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function $a(e, t, n, o) {
  let s = o.includes(".") ? ya(n, o) : () => n[o];
  if (we(e)) {
    const r = t[e];
    X(r) && Xe(s, r);
  } else if (X(e))
    Xe(s, e.bind(n));
  else if (ce(e))
    if (W(e))
      e.forEach((r) => $a(r, t, n, o));
    else {
      const r = X(e.handler) ? e.handler.bind(n) : t[e.handler];
      X(r) && Xe(s, r, e);
    }
}
function Sa(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: r,
    config: { optionMergeStrategies: i }
  } = e.appContext, a = r.get(t);
  let c;
  return a ? c = a : !s.length && !n && !o ? c = t : (c = {}, s.length && s.forEach(
    (f) => $o(c, f, i, !0)
  ), $o(c, t, i)), ce(t) && r.set(t, c), c;
}
function $o(e, t, n, o = !1) {
  const { mixins: s, extends: r } = t;
  r && $o(e, r, n, !0), s && s.forEach(
    (i) => $o(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const a = Xc[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const Xc = {
  data: Fr,
  props: Hr,
  emits: Hr,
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
  watch: Zc,
  // provide / inject
  provide: Fr,
  inject: Qc
};
function Fr(e, t) {
  return t ? e ? function() {
    return Ae(
      X(e) ? e.call(this, this) : e,
      X(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Qc(e, t) {
  return Cn($s(e), $s(t));
}
function $s(e) {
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
function Hr(e, t) {
  return e ? W(e) && W(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Ae(
    /* @__PURE__ */ Object.create(null),
    Pr(e),
    Pr(t ?? {})
  ) : t;
}
function Zc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Ae(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Re(e[o], t[o]);
  return n;
}
function Ca() {
  return {
    app: null,
    config: {
      isNativeTag: Pi,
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
let ef = 0;
function tf(e, t) {
  return function(o, s = null) {
    X(o) || (o = Ae({}, o)), s != null && !ce(s) && (s = null);
    const r = Ca(), i = /* @__PURE__ */ new WeakSet(), a = [];
    let c = !1;
    const f = r.app = {
      _uid: ef++,
      _component: o,
      _props: s,
      _container: null,
      _context: r,
      _instance: null,
      version: jf,
      get config() {
        return r.config;
      },
      set config(d) {
      },
      use(d, ...p) {
        return i.has(d) || (d && X(d.install) ? (i.add(d), d.install(f, ...p)) : X(d) && (i.add(d), d(f, ...p))), f;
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
        if (!c) {
          const m = f._ceVNode || ke(o, s);
          return m.appContext = r, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(m, d, h), c = !0, f._container = d, d.__vue_app__ = f, Wo(m.component);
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
      provide(d, p) {
        return r.provides[d] = p, f;
      },
      runWithContext(d) {
        const p = dn;
        dn = f;
        try {
          return d();
        } finally {
          dn = p;
        }
      }
    };
    return f;
  };
}
let dn = null;
const nf = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Pe(t)}Modifiers`] || e[`${on(t)}Modifiers`];
function of(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ge;
  let s = n;
  const r = t.startsWith("update:"), i = r && nf(o, t.slice(7));
  i && (i.trim && (s = n.map((d) => we(d) ? d.trim() : d)), i.number && (s = s.map(or)));
  let a, c = o[a = Zo(t)] || // also try camelCase event handler (#2249)
  o[a = Zo(Pe(t))];
  !c && r && (c = o[a = Zo(on(t))]), c && it(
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
const sf = /* @__PURE__ */ new WeakMap();
function Aa(e, t, n = !1) {
  const o = n ? sf : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let i = {}, a = !1;
  if (!X(e)) {
    const c = (f) => {
      const d = Aa(f, t, !0);
      d && (a = !0, Ae(i, d));
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  return !r && !a ? (ce(e) && o.set(e, null), null) : (W(r) ? r.forEach((c) => i[c] = null) : Ae(i, r), ce(e) && o.set(e, i), i);
}
function Yo(e, t) {
  return !e || !Do(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ne(e, t[0].toLowerCase() + t.slice(1)) || ne(e, on(t)) || ne(e, t));
}
function Br(e) {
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
    props: p,
    data: h,
    setupState: m,
    ctx: g,
    inheritAttrs: w
  } = e, x = wo(e);
  let _, A;
  try {
    if (n.shapeFlag & 4) {
      const B = s || o, Q = B;
      _ = ht(
        f.call(
          Q,
          B,
          d,
          p,
          m,
          h,
          g
        )
      ), A = a;
    } else {
      const B = t;
      _ = ht(
        B.length > 1 ? B(
          p,
          { attrs: a, slots: i, emit: c }
        ) : B(
          p,
          null
        )
      ), A = t.props ? a : rf(a);
    }
  } catch (B) {
    en.length = 0, Vo(B, e, 1), _ = ke(at);
  }
  let S = _;
  if (A && w !== !1) {
    const B = Object.keys(A), { shapeFlag: Q } = S;
    B.length && Q & 7 && (r && B.some(Po) && (A = af(
      A,
      r
    )), S = gn(S, A, !1, !0));
  }
  if (n.dirs && (S = gn(S, null, !1, !0), S.dirs = S.dirs ? S.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const B = Uo(S.type) && ba(S) || S;
    zn(B, n.transition);
  }
  return _ = S, wo(x), _;
}
function Ea(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const s = e[o];
    if (qn(s)) {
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
const rf = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Do(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, af = (e, t) => {
  const n = {};
  for (const o in e)
    (!Po(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function lf(e, t, n) {
  const { props: o, children: s, component: r } = e, { props: i, children: a, patchFlag: c } = t, f = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return o ? Vr(o, i, f) : !!i;
    if (c & 8) {
      const d = t.dynamicProps;
      for (let p = 0; p < d.length; p++) {
        const h = d[p];
        if (Ma(i, o, h) && !Yo(f, h))
          return !0;
      }
    }
  } else
    return (s || a) && (!a || !a.$stable) ? !0 : o === i ? !1 : o ? i ? Vr(o, i, f) : !0 : !!i;
  return !1;
}
function Vr(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let s = 0; s < o.length; s++) {
    const r = o[s];
    if (!ne(e, r) || Ma(t, e, r) && !Yo(n, r))
      return !0;
  }
  return !1;
}
function Ma(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && ce(o) && ce(s) ? !vn(o, s) : o !== s;
}
function cf({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const Ta = {}, za = () => Object.create(Ta), Na = (e) => Object.getPrototypeOf(e) === Ta;
function ff(e, t, n, o = !1) {
  const s = {}, r = za();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Ia(e, t, s, r);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ gc(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
}
function df(e, t, n, o) {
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
      for (let p = 0; p < d.length; p++) {
        let h = d[p];
        if (Yo(e.emitsOptions, h))
          continue;
        const m = t[h];
        if (c)
          if (ne(r, h))
            m !== r[h] && (r[h] = m, f = !0);
          else {
            const g = Pe(h);
            s[g] = Ss(
              c,
              a,
              g,
              m,
              e,
              !1
            );
          }
        else
          m !== r[h] && (r[h] = m, f = !0);
      }
    }
  } else {
    Ia(e, t, s, r) && (f = !0);
    let d;
    for (const p in a)
      (!t || // for camelCase
      !ne(t, p) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((d = on(p)) === p || !ne(t, d))) && (c ? n && // for camelCase
      (n[p] !== void 0 || // for kebab-case
      n[d] !== void 0) && (s[p] = Ss(
        c,
        a,
        p,
        void 0,
        e,
        !0
      )) : delete s[p]);
    if (r !== a)
      for (const p in r)
        (!t || !ne(t, p)) && (delete r[p], f = !0);
  }
  f && Ct(e.attrs, "set", "");
}
function Ia(e, t, n, o) {
  const [s, r] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let c in t) {
      if (En(c))
        continue;
      const f = t[c];
      let d;
      s && ne(s, d = Pe(c)) ? !r || !r.includes(d) ? n[d] = f : (a || (a = {}))[d] = f : Yo(e.emitsOptions, c) || (!(c in o) || f !== o[c]) && (o[c] = f, i = !0);
    }
  if (r) {
    const c = /* @__PURE__ */ ee(n), f = a || ge;
    for (let d = 0; d < r.length; d++) {
      const p = r[d];
      n[p] = Ss(
        s,
        c,
        p,
        f[p],
        e,
        !ne(f, p)
      );
    }
  }
  return i;
}
function Ss(e, t, n, o, s, r) {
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
          const d = Qn(s);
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
    ] && (o === "" || o === on(n)) && (o = !0));
  }
  return o;
}
const pf = /* @__PURE__ */ new WeakMap();
function Ra(e, t, n = !1) {
  const o = n ? pf : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const r = e.props, i = {}, a = [];
  let c = !1;
  if (!X(e)) {
    const d = (p) => {
      c = !0;
      const [h, m] = Ra(p, t, !0);
      Ae(i, h), m && a.push(...m);
    };
    !n && t.mixins.length && t.mixins.forEach(d), e.extends && d(e.extends), e.mixins && e.mixins.forEach(d);
  }
  if (!r && !c)
    return ce(e) && o.set(e, Gt), Gt;
  if (W(r))
    for (let d = 0; d < r.length; d++) {
      const p = Pe(r[d]);
      Ur(p) && (i[p] = ge);
    }
  else if (r)
    for (const d in r) {
      const p = Pe(d);
      if (Ur(p)) {
        const h = r[d], m = i[p] = W(h) || X(h) ? { type: h } : Ae({}, h), g = m.type;
        let w = !1, x = !0;
        if (W(g))
          for (let _ = 0; _ < g.length; ++_) {
            const A = g[_], S = X(A) && A.name;
            if (S === "Boolean") {
              w = !0;
              break;
            } else S === "String" && (x = !1);
          }
        else
          w = X(g) && g.name === "Boolean";
        m[
          0
          /* shouldCast */
        ] = w, m[
          1
          /* shouldCastTrue */
        ] = x, (w || ne(m, "default")) && a.push(p);
      }
    }
  const f = [i, a];
  return ce(e) && o.set(e, f), f;
}
function Ur(e) {
  return e[0] !== "$" && !En(e);
}
const ur = (e) => e === "_" || e === "_ctx" || e === "$stable", hr = (e) => W(e) ? e.map(ht) : [ht(e)], uf = (e, t, n) => {
  if (t._n)
    return t;
  const o = Ec((...s) => hr(t(...s)), n);
  return o._c = !1, o;
}, Oa = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (ur(s)) continue;
    const r = e[s];
    if (X(r))
      t[s] = uf(s, r, o);
    else if (r != null) {
      const i = hr(r);
      t[s] = () => i;
    }
  }
}, ja = (e, t) => {
  const n = hr(t);
  e.slots.default = () => n;
}, Da = (e, t, n) => {
  for (const o in t)
    (n || !ur(o)) && (e[o] = t[o]);
}, hf = (e, t, n) => {
  const o = e.slots = za();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Da(o, t, n), n && Bi(o, "_", s, !0)) : Oa(t, o);
  } else t && ja(e, t);
}, gf = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let r = !0, i = ge;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? r = !1 : Da(s, t, n) : (r = !t.$stable, Oa(t, s)), i = t;
  } else t && (ja(e, t), i = { default: 1 });
  if (r)
    for (const a in s)
      !ur(a) && i[a] == null && delete s[a];
}, Oe = wf;
function mf(e) {
  return xf(e);
}
function xf(e, t) {
  const n = Ho();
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
    parentNode: p,
    nextSibling: h,
    setScopeId: m = xt,
    insertStaticContent: g
  } = e, w = (u, v, $, z = null, E = null, T = null, O = void 0, I = null, N = !!v.dynamicChildren) => {
    if (u === v)
      return;
    u && !$n(u, v) && (z = R(u), Ue(u, E, T, !0), u = null), v.patchFlag === -2 && (N = !1, v.dynamicChildren = null), v.dynamicChildren && u && u.dynamicChildren && u.dynamicChildren.hasOnce && (v.dynamicChildren === Gt && (v.dynamicChildren = []), v.dynamicChildren.hasOnce = !0);
    const { type: M, ref: U, shapeFlag: D } = v;
    switch (M) {
      case Ko:
        x(u, v, $, z);
        break;
      case at:
        _(u, v, $, z);
        break;
      case jn:
        u == null && A(v, $, z, O);
        break;
      case P:
        ie(
          u,
          v,
          $,
          z,
          E,
          T,
          O,
          I,
          N
        );
        break;
      default:
        D & 1 ? Q(
          u,
          v,
          $,
          z,
          E,
          T,
          O,
          I,
          N
        ) : D & 6 ? Fe(
          u,
          v,
          $,
          z,
          E,
          T,
          O,
          I,
          N
        ) : (D & 64 || D & 128) && M.process(
          u,
          v,
          $,
          z,
          E,
          T,
          O,
          I,
          N,
          Ee
        );
    }
    U != null && E ? Nn(U, u && u.ref, T, v || u, !v) : U == null && u && u.ref != null && Nn(u.ref, null, T, u, !0);
  }, x = (u, v, $, z) => {
    if (u == null)
      o(
        v.el = a(v.children),
        $,
        z
      );
    else {
      const E = v.el = u.el;
      v.children !== u.children && f(E, v.children);
    }
  }, _ = (u, v, $, z) => {
    u == null ? o(
      v.el = c(v.children || ""),
      $,
      z
    ) : v.el = u.el;
  }, A = (u, v, $, z) => {
    [u.el, u.anchor] = g(
      u.children,
      v,
      $,
      z,
      u.el,
      u.anchor
    );
  }, S = ({ el: u, anchor: v }, $, z) => {
    let E;
    for (; u && u !== v; )
      E = h(u), o(u, $, z), u = E;
    o(v, $, z);
  }, B = ({ el: u, anchor: v }) => {
    let $;
    for (; u && u !== v; )
      $ = h(u), s(u), u = $;
    s(v);
  }, Q = (u, v, $, z, E, T, O, I, N) => {
    if (v.type === "svg" ? O = "svg" : v.type === "math" && (O = "mathml"), u == null)
      V(
        v,
        $,
        z,
        E,
        T,
        O,
        I,
        N
      );
    else {
      const M = u.el && u.el._isVueCE ? u.el : null;
      try {
        M && M._beginPatch(), ve(
          u,
          v,
          E,
          T,
          O,
          I,
          N
        );
      } finally {
        M && M._endPatch();
      }
    }
  }, V = (u, v, $, z, E, T, O, I) => {
    let N, M;
    const { props: U, shapeFlag: D, transition: q, dirs: J } = u;
    if (N = u.el = i(
      u.type,
      T,
      U && U.is,
      U
    ), D & 8 ? d(N, u.children) : D & 16 && G(
      u.children,
      N,
      null,
      z,
      E,
      as(u, T),
      O,
      I
    ), J && Bt(u, null, z, "created"), L(N, u, u.scopeId, O, z), U) {
      for (const pe in U)
        pe !== "value" && !En(pe) && r(N, pe, null, U[pe], T, z);
      "value" in U && r(N, "value", null, U.value, T), (M = U.onVnodeBeforeMount) && dt(M, z, u);
    }
    J && Bt(u, null, z, "beforeMount");
    const te = yf(E, q);
    te ? q.beforeEnter(N) : q && !q.persisted && (N[vf] = !0), o(N, v, $), ((M = U && U.onVnodeMounted) || te || J) && Oe(() => {
      try {
        M && dt(M, z, u), te && q.enter(N), J && Bt(u, null, z, "mounted");
      } finally {
      }
    }, E);
  }, L = (u, v, $, z, E) => {
    if ($ && m(u, $), z)
      for (let T = 0; T < z.length; T++)
        m(u, z[T]);
    if (E) {
      let T = E.subTree;
      if (v === T || Fa(T.type) && (T.ssContent === v || T.ssFallback === v)) {
        const O = E.vnode;
        L(
          u,
          O,
          O.scopeId,
          O.slotScopeIds,
          E.parent
        );
      }
    }
  }, G = (u, v, $, z, E, T, O, I, N = 0) => {
    for (let M = N; M < u.length; M++) {
      const U = u[M] = I ? gt(u[M]) : ht(u[M]);
      w(
        null,
        U,
        v,
        $,
        z,
        E,
        T,
        O,
        I
      );
    }
  }, ve = (u, v, $, z, E, T, O) => {
    const I = v.el = u.el;
    let { patchFlag: N, dynamicChildren: M, dirs: U } = v;
    N |= u.patchFlag & 16;
    const D = u.props || ge, q = v.props || ge;
    let J;
    if ($ && Vt($, !1), (J = q.onVnodeBeforeUpdate) && dt(J, $, v, u), U && Bt(v, u, $, "beforeUpdate"), $ && Vt($, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    M && (!u.dynamicChildren || u.dynamicChildren.length !== M.length) && (N = 0, O = !1, M = null), (D.innerHTML && q.innerHTML == null || D.textContent && q.textContent == null) && d(I, ""), M ? oe(
      u.dynamicChildren,
      M,
      I,
      $,
      z,
      as(v, E),
      T
    ) : O || fe(
      u,
      v,
      I,
      null,
      $,
      z,
      as(v, E),
      T,
      !1
    ), N > 0) {
      if (N & 16)
        K(I, D, q, $, E);
      else if (N & 2 && D.class !== q.class && r(I, "class", null, q.class, E), N & 4 && r(I, "style", D.style, q.style, E), N & 8) {
        const te = v.dynamicProps;
        for (let pe = 0; pe < te.length; pe++) {
          const de = te[pe], $e = D[de], Me = q[de];
          (Me !== $e || de === "value") && r(I, de, $e, Me, E, $);
        }
      }
      N & 1 && u.children !== v.children && d(I, v.children);
    } else !O && M == null && K(I, D, q, $, E);
    ((J = q.onVnodeUpdated) || U) && Oe(() => {
      J && dt(J, $, v, u), U && Bt(v, u, $, "updated");
    }, z);
  }, oe = (u, v, $, z, E, T, O) => {
    for (let I = 0; I < v.length; I++) {
      const N = u[I], M = v[I], U = N.el || On(N), D = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        U && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (N.type === P || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !$n(N, M) || // - In the case of a component, it could contain anything.
        N.shapeFlag & 198) ? p(U) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          $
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
        O,
        !0
      );
    }
  }, K = (u, v, $, z, E) => {
    if (v !== $) {
      if (v !== ge)
        for (const T in v)
          !En(T) && !(T in $) && r(
            u,
            T,
            v[T],
            null,
            E,
            z
          );
      for (const T in $) {
        if (En(T)) continue;
        const O = $[T], I = v[T];
        O !== I && T !== "value" && r(u, T, I, O, E, z);
      }
      "value" in $ && r(u, "value", v.value, $.value, E);
    }
  }, ie = (u, v, $, z, E, T, O, I, N) => {
    const M = v.el = u ? u.el : a(""), U = v.anchor = u ? u.anchor : a("");
    let { patchFlag: D, dynamicChildren: q, slotScopeIds: J } = v;
    J && (I = I ? I.concat(J) : J), u == null ? (o(M, $, z), o(U, $, z), G(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      v.children || [],
      $,
      U,
      E,
      T,
      O,
      I,
      N
    )) : D > 0 && D & 64 && q && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    u.dynamicChildren && u.dynamicChildren.length === q.length ? (oe(
      u.dynamicChildren,
      q,
      $,
      E,
      T,
      O,
      I
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (v.key != null || E && v === E.subTree) && Pa(
      u,
      v,
      !0
      /* shallow */
    )) : fe(
      u,
      v,
      $,
      U,
      E,
      T,
      O,
      I,
      N
    );
  }, Fe = (u, v, $, z, E, T, O, I, N) => {
    v.slotScopeIds = I, u == null ? v.shapeFlag & 512 ? E.ctx.activate(
      v,
      $,
      z,
      O,
      N
    ) : zt(
      v,
      $,
      z,
      E,
      T,
      O,
      N
    ) : Ht(u, v, N);
  }, zt = (u, v, $, z, E, T, O) => {
    const I = u.component = Af(
      u,
      z,
      E
    );
    if (pr(u) && (I.ctx.renderer = Ee), Mf(I, !1, O), I.asyncDep) {
      if (E && E.registerDep(
        I,
        _e,
        O,
        T
      ), !u.el) {
        const N = I.subTree = ke(at);
        _(null, N, v, $), u.placeholder = N.el;
      }
    } else
      _e(
        I,
        u,
        v,
        $,
        E,
        T,
        O
      );
  }, Ht = (u, v, $) => {
    const z = v.component = u.component;
    if (lf(u, v, $))
      if (z.asyncDep && !z.asyncResolved) {
        v.el = u.el, v.placeholder = u.placeholder, ae(z, v, $);
        return;
      } else
        z.next = v, z.update();
    else
      v.el = u.el, v.placeholder = u.placeholder, z.vnode = v;
  }, _e = (u, v, $, z, E, T, O) => {
    const I = () => {
      if (u.isMounted) {
        let { next: D, bu: q, u: J, parent: te, vnode: pe } = u;
        {
          const ct = La(u);
          if (ct) {
            D && (D.el = pe.el, ae(u, D, O)), ct.asyncDep.then(() => {
              const _t = () => {
                u.job.flags & 8 || (E && E.pendingBranch ? Oe(_t, E) : M());
              };
              _t.flags = 48, Oe(_t, E);
            });
            return;
          }
        }
        let de = D, $e;
        Vt(u, !1), D ? (D.el = pe.el, ae(u, D, O)) : D = pe, q && co(q), ($e = D.props && D.props.onVnodeBeforeUpdate) && dt($e, te, D, pe), Vt(u, !0);
        const Me = Br(u), nt = u.subTree;
        u.subTree = Me, w(
          nt,
          Me,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          p(
            nt.el || On(nt)
          ),
          // anchor may have changed if it's in a fragment
          R(nt),
          u,
          E,
          T
        ), D.el = Me.el, de === null && cf(u, Me.el), J && Oe(J, E), ($e = D.props && D.props.onVnodeUpdated) && Oe(
          () => dt($e, te, D, pe),
          E
        );
      } else {
        let D;
        const { el: q, props: J } = v, { bm: te, m: pe, parent: de, root: $e, type: Me } = u, nt = In(v);
        Vt(u, !1), te && co(te), !nt && (D = J && J.onVnodeBeforeMount) && dt(D, de, v), Vt(u, !0);
        {
          $e.ce && $e.ce._hasShadowRoot() && $e.ce._injectChildStyle(
            Me,
            u.parent ? u.parent.type : void 0
          );
          const ct = u.subTree = Br(u);
          w(
            null,
            ct,
            $,
            z,
            u,
            E,
            T
          ), v.el = ct.el;
        }
        if (pe && Oe(pe, E), !nt && (D = J && J.onVnodeMounted)) {
          const ct = v;
          Oe(
            () => dt(D, de, ct),
            E
          );
        }
        (v.shapeFlag & 256 || de && In(de.vnode) && de.vnode.shapeFlag & 256) && u.a && Oe(u.a, E), u.isMounted = !0, v = $ = z = null;
      }
    };
    u.scope.on();
    const N = u.effect = new Gi(I);
    u.scope.off();
    const M = u.update = N.run.bind(N), U = u.job = N.runIfDirty.bind(N);
    U.i = u, U.id = u.uid, N.scheduler = () => dr(U), Vt(u, !0), M();
  }, ae = (u, v, $) => {
    v.component = u;
    const z = u.vnode.props;
    u.vnode = v, u.next = null, df(u, v.props, z, $), gf(u, v.children, $), bt(), ua(u), vt();
  }, fe = (u, v, $, z, E, T, O, I, N = !1) => {
    const M = u && u.children, U = u ? u.shapeFlag : 0, D = v.children, { patchFlag: q, shapeFlag: J } = v;
    if (q > 0) {
      if (q & 128) {
        lt(
          M,
          D,
          $,
          z,
          E,
          T,
          O,
          I,
          N
        );
        return;
      } else if (q & 256) {
        wt(
          M,
          D,
          $,
          z,
          E,
          T,
          O,
          I,
          N
        );
        return;
      }
    }
    J & 8 ? (U & 16 && j(M, E, T), D !== M && d($, D)) : U & 16 ? J & 16 ? lt(
      M,
      D,
      $,
      z,
      E,
      T,
      O,
      I,
      N
    ) : j(M, E, T, !0) : (U & 8 && d($, ""), J & 16 && G(
      D,
      $,
      z,
      E,
      T,
      O,
      I,
      N
    ));
  }, wt = (u, v, $, z, E, T, O, I, N) => {
    u = u || Gt, v = v || Gt;
    const M = u.length, U = v.length, D = Math.min(M, U);
    let q;
    for (q = 0; q < D; q++) {
      const J = v[q] = N ? gt(v[q]) : ht(v[q]);
      w(
        u[q],
        J,
        $,
        null,
        E,
        T,
        O,
        I,
        N
      );
    }
    M > U ? j(
      u,
      E,
      T,
      !0,
      !1,
      D
    ) : G(
      v,
      $,
      z,
      E,
      T,
      O,
      I,
      N,
      D
    );
  }, lt = (u, v, $, z, E, T, O, I, N) => {
    let M = 0;
    const U = v.length;
    let D = u.length - 1, q = U - 1;
    for (; M <= D && M <= q; ) {
      const J = u[M], te = v[M] = N ? gt(v[M]) : ht(v[M]);
      if ($n(J, te))
        w(
          J,
          te,
          $,
          null,
          E,
          T,
          O,
          I,
          N
        );
      else
        break;
      M++;
    }
    for (; M <= D && M <= q; ) {
      const J = u[D], te = v[q] = N ? gt(v[q]) : ht(v[q]);
      if ($n(J, te))
        w(
          J,
          te,
          $,
          null,
          E,
          T,
          O,
          I,
          N
        );
      else
        break;
      D--, q--;
    }
    if (M > D) {
      if (M <= q) {
        const J = q + 1, te = J < U ? v[J].el : z;
        for (; M <= q; )
          w(
            null,
            v[M] = N ? gt(v[M]) : ht(v[M]),
            $,
            te,
            E,
            T,
            O,
            I,
            N
          ), M++;
      }
    } else if (M > q)
      for (; M <= D; )
        Ue(u[M], E, T, !0), M++;
    else {
      const J = M, te = M, pe = /* @__PURE__ */ new Map();
      for (M = te; M <= q; M++) {
        const qe = v[M] = N ? gt(v[M]) : ht(v[M]);
        qe.key != null && pe.set(qe.key, M);
      }
      let de, $e = 0;
      const Me = q - te + 1;
      let nt = !1, ct = 0;
      const _t = new Array(Me);
      for (M = 0; M < Me; M++) _t[M] = 0;
      for (M = J; M <= D; M++) {
        const qe = u[M];
        if ($e >= Me) {
          Ue(qe, E, T, !0);
          continue;
        }
        let ft;
        if (qe.key != null)
          ft = pe.get(qe.key);
        else
          for (de = te; de <= q; de++)
            if (_t[de - te] === 0 && $n(qe, v[de])) {
              ft = de;
              break;
            }
        ft === void 0 ? Ue(qe, E, T, !0) : (_t[ft - te] = M + 1, ft >= ct ? ct = ft : nt = !0, w(
          qe,
          v[ft],
          $,
          null,
          E,
          T,
          O,
          I,
          N
        ), $e++);
      }
      const $r = nt ? bf(_t) : Gt;
      for (de = $r.length - 1, M = Me - 1; M >= 0; M--) {
        const qe = te + M, ft = v[qe], Sr = v[qe + 1], Cr = qe + 1 < U ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Sr.el || On(Sr)
        ) : z;
        _t[M] === 0 ? w(
          null,
          ft,
          $,
          Cr,
          E,
          T,
          O,
          I,
          N
        ) : nt && (de < 0 || M !== $r[de] ? Ve(ft, $, Cr, 2) : de--);
      }
    }
  }, Ve = (u, v, $, z, E = null) => {
    const { el: T, type: O, transition: I, children: N, shapeFlag: M } = u;
    if (M & 6) {
      Ve(u.component.subTree, v, $, z);
      return;
    }
    if (M & 128) {
      u.suspense.move(v, $, z);
      return;
    }
    if (M & 64) {
      O.move(u, v, $, Ee);
      return;
    }
    if (O === P) {
      o(T, v, $);
      for (let D = 0; D < N.length; D++)
        Ve(N[D], v, $, z);
      o(u.anchor, v, $);
      return;
    }
    if (O === jn) {
      S(u, v, $);
      return;
    }
    if (z !== 2 && M & 1 && I)
      if (z === 0)
        I.persisted && !T[rs] ? o(T, v, $) : (I.beforeEnter(T), o(T, v, $), Oe(() => I.enter(T), E));
      else {
        const { leave: D, delayLeave: q, afterLeave: J } = I, te = () => {
          u.ctx.isUnmounted ? s(T) : o(T, v, $);
        }, pe = () => {
          const de = T._isLeaving || !!T[rs];
          T._isLeaving && T[rs](
            !0
            /* cancelled */
          ), I.persisted && !de ? te() : D(T, () => {
            te(), J && J();
          });
        };
        q ? q(T, te, pe) : pe();
      }
    else
      o(T, v, $);
  }, Ue = (u, v, $, z = !1, E = !1) => {
    const {
      type: T,
      props: O,
      ref: I,
      children: N,
      dynamicChildren: M,
      shapeFlag: U,
      patchFlag: D,
      dirs: q,
      cacheIndex: J,
      memo: te
    } = u;
    if ((D === -2 || M && M.hasOnce) && (E = !1), I != null && (bt(), Nn(I, null, $, u, !0), vt()), J != null && (!u.ctx || u.ctx === v) && (v.renderCache[J] = void 0), U & 256 && v.ctx.deactivate(u))
      return;
    const pe = U & 1 && q, de = !In(u);
    let $e;
    if (de && ($e = O && O.onVnodeBeforeUnmount) && dt($e, v, u), U & 6)
      F(u.component, $, z);
    else {
      if (U & 128) {
        u.suspense.unmount($, z);
        return;
      }
      pe && Bt(u, null, v, "beforeUnmount"), U & 64 ? u.type.remove(
        u,
        v,
        $,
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
        $,
        !1,
        !0
      ) : (T === P && D & 384 || !E && U & 16) && j(N, v, $), z && Zn(u);
    }
    const Me = te != null && J == null;
    (de && ($e = O && O.onVnodeUnmounted) || pe || Me) && Oe(() => {
      $e && dt($e, v, u), pe && Bt(u, null, v, "unmounted"), Me && (u.el = null);
    }, $);
  }, Zn = (u) => {
    const { type: v, el: $, anchor: z, transition: E } = u, T = v === P;
    if (T && !E) {
      eo($, z);
      return;
    }
    if (v === jn) {
      B(u), E && !E.persisted && E.afterLeave && E.afterLeave();
      return;
    }
    const O = T ? ws(u) : u, I = () => {
      T ? p($) && eo($, z) : s($), E && !E.persisted && E.afterLeave && E.afterLeave();
    };
    if (O && O.shapeFlag & 1 && E && !E.persisted) {
      const { leave: N, delayLeave: M } = E, U = O.el, D = () => N(U, I);
      M ? M(U, I, D) : D();
    } else
      I();
  }, eo = (u, v) => {
    let $;
    for (; u !== v; )
      $ = h(u), s(u), u = $;
    s(v);
  }, F = (u, v, $) => {
    const { bum: z, scope: E, job: T, subTree: O, um: I, m: N, a: M } = u;
    qr(N), qr(M), z && co(z), E.stop(), T ? (T.flags |= 8, Ue(O, u, v, $)) : O && (O.transition = u.vnode.transition, Ue(O, u, v, $)), I && Oe(I, v);
    const U = () => {
      u.isUnmounted = !0;
    };
    U.flags = 16, Oe(U, v);
  }, j = (u, v, $, z = !1, E = !1, T = 0) => {
    for (let O = T; O < u.length; O++)
      Ue(u[O], v, $, z, E);
  }, R = (u) => {
    if (u.shapeFlag & 6)
      return R(u.component.subTree);
    if (u.shapeFlag & 128)
      return u.suspense.next();
    const v = h(u.anchor || u.el), $ = v && v[Ic];
    return $ ? h($) : v;
  }, Z = (u, v, $) => {
    const z = u && v._vnode ? void 0 : u && u.component ? u.component.uid : Cf();
    Ac(() => {
      u == null ? v._vnode && Ue(v._vnode, null, null, !0) : w(
        v._vnode || null,
        u,
        v,
        null,
        null,
        null,
        $
      ), v._vnode = u;
    }, z);
  }, Ee = {
    p: w,
    um: Ue,
    m: Ve,
    r: Zn,
    mt: zt,
    mc: G,
    pc: fe,
    pbc: oe,
    n: R,
    o: e
  };
  return {
    render: Z,
    hydrate: void 0,
    createApp: tf(Z)
  };
}
function as({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Vt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function yf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Pa(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (W(o) && W(s))
    for (let r = 0; r < o.length; r++) {
      const i = o[r];
      let a = s[r];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[r] = gt(s[r]), a.el = i.el), !n && a.patchFlag !== -2 && Pa(i, a)), a.type === Ko && (a.patchFlag === -1 && (a = s[r] = gt(a)), a.el = i.el), a.type === jn && (a = s[r] = gt(a), a.el = i.el, a.anchor = i.anchor), a.type === at && !a.el && (a.el = i.el);
    }
}
function bf(e) {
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
function La(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : La(t);
}
function qr(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function On(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return On(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? On(n.activeBranch) : null;
}
const Fa = (e) => e.__isSuspense, vf = /* @__PURE__ */ Symbol("_deferredEnter");
function wf(e, t) {
  t && t.pendingBranch ? W(e) ? t.effects.push(...e) : t.effects.push(e) : Cc(e);
}
const P = /* @__PURE__ */ Symbol.for("v-fgt"), Ko = /* @__PURE__ */ Symbol.for("v-txt"), at = /* @__PURE__ */ Symbol.for("v-cmt"), jn = /* @__PURE__ */ Symbol.for("v-stc"), en = [];
let We = null;
function y(e = !1) {
  en.push(We = e ? null : []);
}
function Ha() {
  en.pop(), We = en[en.length - 1] || null;
}
let Un = 1;
function So(e, t = !1) {
  Un += e, e < 0 && We && t && (We.hasOnce = !0);
}
function Ba(e) {
  return e.dynamicChildren = Un > 0 ? We || Gt : null, Ha(), Un > 0 && We && We.push(e), e;
}
function b(e, t, n, o, s, r) {
  return Ba(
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
  return Ba(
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
function qn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function $n(e, t) {
  return e.type === t.type && e.key === t.key;
}
const Va = ({ key: e }) => e ?? null, po = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? we(e) || /* @__PURE__ */ Ne(e) || X(e) ? { i: Ke, r: e, k: t, f: !!n } : e : null);
function l(e, t = null, n = null, o = 0, s = null, r = e === P ? 0 : 1, i = !1, a = !1) {
  const c = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && Va(t),
    ref: t && po(t),
    scopeId: ma,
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
    ctx: Ke
  };
  return a ? (Co(c, n), r & 128 && e.normalize(c)) : n && (c.shapeFlag |= we(n) ? 8 : 16), Un > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  We && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && We.push(c), c;
}
const ke = _f;
function _f(e, t = null, n = null, o = 0, s = null, r = !1) {
  if ((!e || e === ka) && (e = at), qn(e)) {
    const a = gn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && Co(a, n), Un > 0 && !r && We) {
      const c = a.shapeFlag & 6 ? We.indexOf(e) : -1;
      c > -1 ? We[c] = a : We.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (Rf(e) && (e = e.__vccOpts), t) {
    t = kf(t);
    let { class: a, style: c } = t;
    a && !we(a) && (t.class = Ce(a)), ce(c) && (/* @__PURE__ */ fr(c) && !W(c) && (c = Ae({}, c)), t.style = ye(c));
  }
  const i = we(e) ? 1 : Fa(e) ? 128 : Uo(e) ? 64 : ce(e) ? 4 : X(e) ? 2 : 0;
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
function kf(e) {
  return e ? /* @__PURE__ */ fr(e) ? Ae({}, e) : Na(e) ? Ae({}, e[Ka] || e) : e : null;
}
function gn(e, t, n = !1, o = !1) {
  const { props: s, ref: r, patchFlag: i, children: a, transition: c } = e, f = t ? $f(s || {}, t) : s, d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && Va(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? W(r) ? r.concat(po(t)) : [r, po(t)] : po(t)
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
    ssContent: e.ssContent && gn(e.ssContent),
    ssFallback: e.ssFallback && gn(e.ssFallback),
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
function Ge(e = " ", t = 0) {
  return ke(Ko, null, e, t);
}
function Be(e, t) {
  const n = ke(jn, null, e);
  return n.staticCount = t, n;
}
function Y(e = "", t = !1) {
  return t ? (y(), Pt(at, null, e)) : ke(at, null, e);
}
function ht(e) {
  return e == null || typeof e == "boolean" ? ke(at) : W(e) ? ke(
    P,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : qn(e) ? gt(e) : ke(Ko, null, String(e));
}
function gt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : gn(e);
}
function Co(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (W(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Co(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !Na(t) ? t._ctx = Ke : s === 3 && Ke && (Ke.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (X(t)) {
    if (o & 65) {
      Co(e, { default: t });
      return;
    }
    t = { default: t, _ctx: Ke }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [Ge(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function $f(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = Ce([t.class, o.class]));
      else if (s === "style")
        t.style = ye([t.style, o.style]);
      else if (Do(s)) {
        const r = t[s], i = o[s];
        i && r !== i && !(W(r) && r.includes(i)) ? t[s] = r ? [].concat(r, i) : i : i == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Po(s) && (t[s] = i);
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
const Sf = /* @__PURE__ */ Ca();
let Ua = 0;
function Cf() {
  return Ua;
}
function Af(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || Sf, r = {
    uid: Ua++,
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
    scope: new Ki(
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
    propsOptions: Ra(o, s),
    emitsOptions: Aa(o, s),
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = of.bind(null, r), e.ce && e.ce(r), r;
}
let Ie = null;
const Ef = () => Ie || Ke;
let Ao, Yn;
{
  const e = Ho(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (r) => {
      s.length > 1 ? s.forEach((i) => i(r)) : s[0](r);
    };
  };
  Ao = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Ie = n
  ), Yn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Kn = n
  );
}
const Qn = (e) => {
  const t = Ie;
  return Ao(e), e.scope.on(), () => {
    e.scope.off(), Ao(t);
  };
}, Yr = () => {
  Ie && Ie.scope.off(), Ao(null);
};
function qa(e) {
  return e.vnode.shapeFlag & 4;
}
let Kn = !1;
function Mf(e, t = !1, n = !1) {
  t && Yn(t);
  const { props: o, children: s } = e.vnode, r = qa(e);
  ff(e, o, r, t), hf(e, s, n || t);
  const i = r ? Tf(e, t) : void 0;
  return t && Yn(!1), i;
}
function Tf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Wc);
  const { setup: o } = n;
  if (o) {
    bt();
    const s = e.setupContext = o.length > 1 ? Nf(e) : null, r = Qn(e), i = Jn(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = Li(i);
    if (vt(), r(), (a || e.sp) && !In(e) && va(e), a) {
      if (i.then(Yr, Yr), t)
        return i.then((c) => {
          Yn(!0);
          try {
            Kr(e, c, t);
          } finally {
            Yn(!1);
          }
        }).catch((c) => {
          Vo(c, e, 0, void 0, !0), e.ssrRender = (f, d) => d("<!---->");
        });
      e.asyncDep = i;
    } else
      Kr(e, i);
  } else
    Ya(e);
}
function Kr(e, t, n) {
  X(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ce(t) && (e.setupState = fa(t)), Ya(e);
}
function Ya(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || xt);
  {
    const s = Qn(e);
    bt();
    try {
      Gc(e);
    } finally {
      vt(), s();
    }
  }
}
const Ka = /* @__PURE__ */ Symbol(), zf = {
  get(e, t) {
    return ze(e, "get", ""), t === Ka ? e : e[t];
  }
};
function Nf(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, zf),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Wo(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(fa(mc(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in Rn)
        return Rn[n](e);
    },
    has(t, n) {
      return n in t || n in Rn;
    }
  })) : e.proxy;
}
function If(e, t = !0) {
  return X(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Rf(e) {
  return X(e) && "__vccOpts" in e;
}
const H = (e, t) => /* @__PURE__ */ wc(e, t, Kn);
function Of(e, t, n) {
  try {
    So(-1);
    const o = arguments.length;
    return o === 2 ? ce(t) && !W(t) ? qn(t) ? ke(e, null, [t]) : ke(e, t) : ke(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && qn(n) && (n = [n]), ke(e, t, n));
  } finally {
    So(1);
  }
}
const jf = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let Cs;
const Wr = typeof window < "u" && window.trustedTypes;
if (Wr)
  try {
    Cs = /* @__PURE__ */ Wr.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const Wa = Cs ? (e) => Cs.createHTML(e) : (e) => e, Df = "http://www.w3.org/2000/svg", Pf = "http://www.w3.org/1998/Math/MathML", $t = typeof document < "u" ? document : null, Gr = $t && /* @__PURE__ */ $t.createElement("template"), Lf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? $t.createElementNS(Df, e) : t === "mathml" ? $t.createElementNS(Pf, e) : n ? $t.createElement(e, { is: n }) : $t.createElement(e);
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
      Gr.innerHTML = Wa(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Gr.content;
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
}, Ff = /* @__PURE__ */ Symbol("_vtc");
function Hf(e, t, n) {
  const o = e[Ff];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const Eo = /* @__PURE__ */ Symbol("_vod"), Ga = /* @__PURE__ */ Symbol("_vsh"), Bf = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[Eo] = Vf(e, n);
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
  e.style.display = t ? e[Eo] : "none", e[Ga] = !t;
}
let so;
function Vf(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (Ja(so || (so = document.createElement("div")), null, o), n = so.style.display, so.style.cssText = ""), n === "none" ? "" : n;
}
const Uf = /* @__PURE__ */ Symbol(""), qf = /(?:^|;)\s*display\s*:/;
function Ja(e, t, n) {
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
      a != null ? Kf(
        e,
        i,
        !we(t) && t ? t[i] : void 0,
        a
      ) || An(o, i, a) : An(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[Uf];
      i && (n += ";" + i), o.cssText = n, r = qf.test(n);
    }
  } else t && e.removeAttribute("style");
  Eo in e && ((!s || t !== n) && (e[Eo] = r ? o.display : ""), e[Ga] && (o.display = "none"));
}
const ro = /\s*!important$/;
function An(e, t, n) {
  if (W(n))
    n.forEach((o) => An(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    ro.test(n) ? e.setProperty(t, n.replace(ro, ""), "important") : e.setProperty(t, n);
  else {
    const o = Yf(e, t);
    ro.test(n) ? e.setProperty(
      on(o),
      n.replace(ro, ""),
      "important"
    ) : e[o] = n;
  }
}
const Jr = ["Webkit", "Moz", "ms"], ls = {};
function Yf(e, t) {
  const n = ls[t];
  if (n)
    return n;
  let o = Pe(t);
  if (o !== "filter" && o in e)
    return ls[t] = o;
  o = Fo(o);
  for (let s = 0; s < Jr.length; s++) {
    const r = Jr[s] + o;
    if (r in e)
      return ls[t] = r;
  }
  return t;
}
function Kf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && we(o) && n === o;
}
const Xr = "http://www.w3.org/1999/xlink";
function Qr(e, t, n, o, s, r = Wl(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Xr, t.slice(6, t.length)) : e.setAttributeNS(Xr, t, n) : n == null || r && !Vi(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : yt(n) ? String(n) : n
  );
}
function Zr(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Wa(n) : n);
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
    a === "boolean" ? n = Vi(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(s || t);
}
function Yt(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function Wf(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const ei = /* @__PURE__ */ Symbol("_vei");
function Gf(e, t, n, o, s = null) {
  const r = e[ei] || (e[ei] = {}), i = r[t];
  if (o && i)
    i.value = o;
  else {
    const [a, c] = Qf(t);
    if (o) {
      const f = r[t] = td(
        o,
        s
      );
      Yt(e, a, f, c);
    } else i && (Wf(e, a, i, c), r[t] = void 0);
  }
}
const Jf = /(Once|Passive|Capture)$/, Xf = /^on:?(?:Once|Passive|Capture)$/;
function Qf(e) {
  let t, n;
  for (; (n = e.match(Jf)) && !Xf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : on(e.slice(2)), t];
}
let cs = 0;
const Zf = /* @__PURE__ */ Promise.resolve(), ed = () => cs || (Zf.then(() => cs = 0), cs = Date.now());
function td(e, t) {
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
  return n.value = e, n.attached = ed(), n;
}
const ti = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, nd = (e, t, n, o, s, r) => {
  const i = s === "svg";
  t === "class" ? Hf(e, o, i) : t === "style" ? Ja(e, n, o) : Do(t) ? Po(t) || Gf(e, t, n, o, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : od(e, t, o, i)) ? (Zr(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Qr(e, t, o, i, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (sd(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !we(o))) ? Zr(e, Pe(t), o, r, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), Qr(e, t, o, i));
};
function od(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && ti(t) && X(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const s = e.tagName;
    if (s === "IMG" || s === "VIDEO" || s === "CANVAS" || s === "SOURCE")
      return !1;
  }
  return ti(t) && we(n) ? !1 : t in e;
}
function sd(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = Pe(t);
  return Array.isArray(n) ? n.some((s) => Pe(s) === o) : Object.keys(n).some((s) => Pe(s) === o);
}
const Mo = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return W(t) ? (n) => co(t, n) : t;
};
function rd(e) {
  e.target.composing = !0;
}
function ni(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Jt = /* @__PURE__ */ Symbol("_assign"), io = /* @__PURE__ */ Symbol("_initialValue");
function fs(e, t, n) {
  return t && (e = e.trim()), n && (e = or(e)), e;
}
const Xa = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[io] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[io] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Jt] = Mo(s);
    const r = o || s.props && s.props.type === "number";
    Yt(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Jt](fs(e.value, n, r));
    }), (n || r) && Yt(e, "change", () => {
      e.value = fs(e.value, n, r);
    }), t || (Yt(e, "compositionstart", rd), Yt(e, "compositionend", ni), Yt(e, "change", ni));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", r = e[io];
    delete e[io], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[Jt](fs(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: r } }, i) {
    if (e[Jt] = Mo(i), e.composing) return;
    const a = (r || e.type === "number") && !/^0\d/.test(e.value) ? or(e.value) : e.value, c = t ?? "";
    if (a === c)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === c) || (e.value = c);
  }
}, id = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[Jt] = Mo(n), Yt(e, "change", () => {
      const o = e._modelValue, s = ad(e), r = e.checked, i = e[Jt];
      if (W(o)) {
        const a = Ui(o, s), c = a !== -1;
        if (r && !c)
          i(o.concat(s));
        else if (!r && c) {
          const f = [...o];
          f.splice(a, 1), i(f);
        }
      } else if (un(o)) {
        const a = new Set(o);
        r ? a.add(s) : a.delete(s), i(a);
      } else
        i(Qa(e, r));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: oi,
  beforeUpdate(e, t, n) {
    e[Jt] = Mo(n), oi(e, t, n);
  }
};
function oi(e, { value: t, oldValue: n }, o) {
  e._modelValue = t;
  let s;
  if (W(t))
    s = Ui(t, o.props.value) > -1;
  else if (un(t))
    s = t.has(o.props.value);
  else {
    if (t === n) return;
    s = vn(t, Qa(e, !0));
  }
  e.checked !== s && (e.checked = s);
}
function ad(e) {
  return "_value" in e ? e._value : e.value;
}
function Qa(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const ld = /* @__PURE__ */ Ae({ patchProp: nd }, Lf);
let si;
function cd() {
  return si || (si = mf(ld));
}
const fd = ((...e) => {
  const t = cd().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = pd(o);
    if (!s) return;
    const r = t._component;
    !X(r) && !r.render && !r.template && (r.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, dd(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function dd(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function pd(e) {
  return we(e) ? document.querySelector(e) : e;
}
const ud = {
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
function Za() {
  return globalThis.SillyTavern;
}
function hd(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function gr() {
  var e;
  try {
    return typeof ((e = Za()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Ft() {
  const e = Za();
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
    e = Ft();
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
function gd() {
  let e;
  try {
    e = Ft().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...ud };
  if (t && typeof t == "object")
    for (const [o, s] of Object.entries(t))
      typeof s == "string" && (n[o] = s);
  if (e && typeof e == "object")
    for (const [o, s] of Object.entries(e))
      typeof s == "string" && (n[o] = s);
  return n;
}
function md() {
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
  throw new tt("无法订阅酒馆事件：eventSource 不可用。");
}
function xd(e) {
  const t = gd();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function tn(e, t) {
  if (typeof t != "function")
    throw new tt("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new tt("订阅酒馆事件失败：事件名不能为空。");
  const n = xd(e), o = md();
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
function yd() {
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
function bd() {
  let e;
  try {
    const o = Ft();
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
    const o = yd();
    o && (t["X-CSRF-Token"] = o);
  }
  return t;
}
async function vd(e) {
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
async function wd(e, t) {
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
      headers: bd(),
      body: r
    });
  } catch (f) {
    throw new tt(
      `保存角色卡失败：无法连接酒馆服务器（${hd(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const f = i && typeof i.status == "number" ? i.status : 0, d = i && typeof i.statusText == "string" ? i.statusText : "", p = await vd(i), h = f ? `HTTP ${f}${d ? ` ${d}` : ""}` : "未知状态";
    throw new tt(
      `保存角色卡失败：酒馆返回 ${h}${p ? `（${p}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, c = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  c.smallphone = t, a.extensions = c, e.data = a;
}
const el = "smallphone", jt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, _d = 0, kd = 1;
class As extends Error {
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
function mr(e) {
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
function tl(e) {
  const t = wn(e);
  return xe(t) ? t : {};
}
function _n(e) {
  const t = wn(e);
  return Array.isArray(t) ? t : [];
}
function Es(e) {
  if (Array.isArray(e))
    return e.map((t) => Es(t));
  if (xe(e)) {
    const t = {};
    for (const [n, o] of Object.entries(e))
      t[n] = Es(o);
    return t;
  }
  return e;
}
function nl(e) {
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
function $d(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!xe(t)) return;
  const n = t.extensions;
  if (xe(n))
    return n[el];
}
function ol(e) {
  if (!xe(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!xe(t) || !xe(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!xe(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !xe(n.map) || !xe(e.modules)) return !1;
  const o = e.settings;
  return !(!xe(o) || !xe(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function Sd(e) {
  const t = tl(e);
  return {
    id: mr(t.id) ?? "user",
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
    roleCode: _d
  };
}
function Cd(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = t.length;
    t.push({
      id: mr(n.id) ?? `legacy-contact-${o + 1}`,
      name: he(n.name),
      nickname: he(n.nickname),
      avatar: he(n.avatar),
      email: he(n.email),
      chatBg: he(n.chatBg),
      dynamicBg: he(n.dynamicBg),
      onlineStyle: he(n.onlineStyle),
      roleCode: kd + o
    });
  }
  return t;
}
function ri(e) {
  const t = wn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function Ad(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = t.length;
    t.push({
      id: mr(n.id) ?? `legacy-group-${o + 1}`,
      name: he(n.name),
      avatar: he(n.avatar),
      mainMembers: ri(n.mainMembers),
      otherMembers: ri(n.otherMembers),
      description: he(n.description),
      chatBg: he(n.chatBg)
    });
  }
  return t;
}
function ii(e) {
  return _n(e).filter((t) => typeof t == "string" && t !== "");
}
function Ed(e) {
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
function Md(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = he(n.name), s = he(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function To(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = he(n.name), s = he(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function Td(e) {
  const t = To(e[jt.stickers]), n = To(e[jt.stickerLibrary]), o = [], s = /* @__PURE__ */ new Set();
  for (const r of [...t, ...n]) {
    const i = `${r.name}\0${r.url}`;
    s.has(i) || (s.add(i), o.push(r));
  }
  return o;
}
function zd(e) {
  const t = wn(e);
  return xe(t) ? Es(t) : { name: "", districts: [] };
}
function Nd(e, t) {
  return {
    backgrounds: ii(e.backgrounds),
    randomAvatars: ii(e.randomAvatars),
    music: Ed(e.music),
    fonts: Md(e.fonts),
    stickers: Td(t),
    map: zd(e.map)
  };
}
function Id(e, t = Date.now()) {
  const n = nl(e), o = tl(n[jt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: Sd(o.user),
      contacts: Cd(o.characters),
      groups: Ad(o.groups)
    },
    assets: Nd(o, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function Rd(e) {
  const t = nl(e), n = wn(t[jt.phoneData]);
  return xe(n) && Object.keys(n).length > 0 ? !0 : To(t[jt.stickers]).length > 0 || To(t[jt.stickerLibrary]).length > 0;
}
function Ms(e) {
  const t = $d(e);
  if (t != null) {
    if (!ol(t))
      throw new As(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: Id(e),
    isNew: !0,
    source: Rd(e) ? "legacy" : "empty"
  };
}
async function Od(e, t) {
  if (!e || typeof e != "object")
    throw new As("保存小手机数据失败：当前没有可保存的角色。");
  if (!ol(t))
    throw new As("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, o = Date.now(), s = o > n ? o : n + 1, r = { ...t, updatedAt: s };
  await wd(e, r), t.updatedAt = s;
  const i = xe(e.data) ? e.data : {}, a = xe(i.extensions) ? i.extensions : {};
  return a[el] = t, i.extensions = a, e.data = i, t;
}
function jd(e, t = {}) {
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
const C = /* @__PURE__ */ Gn({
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
function zo(e) {
  return e instanceof Error ? e.message : String(e);
}
async function sl() {
  if (!(C.initialized || ds)) {
    ds = !0;
    try {
      if (!gr()) {
        C.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = Wn();
      if (C.character = e, !e) {
        C.error = "当前没有选中角色卡，请先进到一张角色卡。", C.ready = !0, C.initialized = !0;
        return;
      }
      const t = Ms(e);
      C.state = t.state, C.savedAt = t.state.updatedAt || null, C.error = null, C.ready = !0, C.initialized = !0, t.isNew && await Go(), It == null || It(), It = jd((n) => {
        var o;
        if (!n) {
          C.character = null, C.state = null, C.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((o = C.character) == null ? void 0 : o.avatar) && C.state) {
          if (!C.saving)
            try {
              const s = Ms(n);
              s.source === "smallphone" && (C.state = s.state, C.character = n);
            } catch (s) {
              C.error = zo(s);
            }
          return;
        }
        rl(n);
      });
    } catch (e) {
      C.error = zo(e), C.ready = !0, C.initialized = !0;
    } finally {
      ds = !1;
    }
  }
}
async function rl(e = Wn()) {
  try {
    if (At && (clearTimeout(At), At = null), C.character = e, C.error = null, C.activeModule = null, C.activeConversation = null, !e) {
      C.state = null, C.error = "当前没有选中角色卡。";
      return;
    }
    const t = Ms(e);
    C.state = t.state, C.savedAt = t.state.updatedAt || null, C.saveError = null, t.isNew && await Go();
  } catch (t) {
    C.state = null, C.error = zo(t);
  }
}
function mn(e = 350) {
  At && clearTimeout(At), At = setTimeout(() => {
    At = null, Go();
  }, e);
}
async function Go() {
  const e = C.character, t = C.state;
  if (!e || !t) return !1;
  C.saving = !0;
  try {
    return await Od(/* @__PURE__ */ ee(e), /* @__PURE__ */ ee(t)), C.savedAt = t.updatedAt, C.saveError = null, !0;
  } catch (n) {
    return C.saveError = zo(n), !1;
  } finally {
    C.saving = !1;
  }
}
function ai() {
  C.visible = !0, C.initialized || sl();
}
function li() {
  C.visible = !1;
}
function ao(e) {
  C.activeModule = e, C.activeConversation = null;
}
function xn() {
  C.activeModule = null, C.activeConversation = null;
}
function Dd() {
  At && clearTimeout(At), It == null || It(), It = null;
}
const Pd = 4, Ld = 2, il = 1, Fd = 65535, Hd = 0, Bd = 255, Vd = 0, Ts = 2e3, ci = 2099;
class nn extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const Ud = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, qd = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function Te(e) {
  return String(e).padStart(2, "0");
}
function Yd(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function Kd(e, t) {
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
      return Yd(e) ? 29 : 28;
    default:
      return 0;
  }
}
function al(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > Kd(e.year, e.month) ? `${e.year} 年 ${Te(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function fi(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new nn(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new nn(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function Wd(e) {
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
  const t = e.trim(), n = Ud.exec(t);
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
function zs(e, t, n) {
  let o, s, r;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, s = e.floor, r = e.roleCode) : (o = e, s = t, r = n), fi("楼层号 floor", s, il, Fd), fi("角色编码 roleCode", r, Hd, Bd);
  const i = Wd(o);
  if (i.year < Ts || i.year > ci)
    throw new nn(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${Ts}–${ci}`
    );
  const a = al(i);
  if (a !== null)
    throw new nn(`日期时间无效：${a}`);
  const c = s.toString(16).toUpperCase().padStart(Pd, "0"), f = r.toString(16).toUpperCase().padStart(Ld, "0"), d = Te(i.year % 100) + Te(i.month) + Te(i.day) + Te(i.hour) + Te(i.minute) + Te(i.second);
  return `${c}${d}${f}`;
}
function Ns(e) {
  if (typeof e != "string")
    return null;
  const t = qd.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < il)
    return null;
  const s = {
    year: Ts + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (al(s) !== null)
    return null;
  const r = t[8], i = parseInt(r, 16), a = `${s.year}-${Te(s.month)}-${Te(s.day)} ${Te(s.hour)}:${Te(s.minute)}:${Te(s.second)}`, c = s.second === 0 ? `${Te(s.hour)}:${Te(s.minute)}` : `${Te(s.hour)}:${Te(s.minute)}:${Te(s.second)}`;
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
    isSelf: i === Vd
  };
}
function Jo(e) {
  return typeof e == "string" && Ns(e) !== null;
}
const Gd = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Jd = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, Xd = /^[0-9A-Za-z]{18}$/, Qd = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, Zd = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function ep(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (h, m, g, w) => {
    var x;
    (x = t.onIssue) == null || x.call(t, { line: h, code: m, message: g, raw: w });
  }, o = e.split(/\r\n|\r|\n/), s = [];
  let r = null, i = null;
  for (let h = 0; h < o.length; h += 1) {
    const m = o[h], g = h + 1, w = m.trim();
    if (w === "")
      continue;
    const x = Gd.exec(w);
    if (x !== null) {
      const ie = x[2].trim();
      if (i = null, ie === "") {
        r = null, n(g, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", m);
        continue;
      }
      r = {
        kind: x[1] === "私聊" ? "private" : "group",
        conversationName: ie,
        startLine: g
      };
      continue;
    }
    const _ = w.split(/\s+/, 1)[0] ?? "";
    if (!Xd.test(_))
      continue;
    if (r === null) {
      n(g, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", m);
      continue;
    }
    const A = Jd.exec(w);
    if (A === null) {
      n(g, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", m);
      continue;
    }
    const S = A[1], B = Ns(S);
    if (B === null) {
      n(g, "invalid-id", `消息编号无效：${S}`, m);
      continue;
    }
    const Q = Number(A[2]), V = Number(A[3]), L = A[4] === void 0 ? 0 : Number(A[4]);
    if (Q !== B.hour || V !== B.minute || L !== B.second) {
      n(
        g,
        "time-mismatch",
        `显示时间 ${String(Q).padStart(2, "0")}:${String(V).padStart(2, "0")}:${String(L).padStart(2, "0")} 与编号中的时间 ${B.dateTime} 不一致`,
        m
      );
      continue;
    }
    const G = A[5].trim();
    let ve, oe;
    if (r.kind === "group") {
      const ie = /^(\S+)\s+(\S.*)$/.exec(G);
      if (ie === null || ie[1].startsWith("@")) {
        n(g, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", m);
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
      line: g,
      raw: m
    };
    i === null && (i = {
      kind: r.kind,
      conversationName: r.conversationName,
      startLine: r.startLine,
      messages: []
    }, s.push(i)), i.messages.push(K);
  }
  const a = /* @__PURE__ */ new Map();
  for (const h of s)
    for (const m of h.messages)
      a.has(m.decoded.id) || a.set(m.decoded.id, m.sender);
  const c = /* @__PURE__ */ new Map(), f = (h) => {
    var x;
    const m = a.get(h);
    if (m !== void 0)
      return m;
    if (c.has(h))
      return c.get(h) ?? null;
    const g = (x = t.resolveSender) == null ? void 0 : x.call(t, h), w = typeof g == "string" && g.trim() !== "" ? g.trim() : null;
    return c.set(h, w), w;
  }, d = (h) => {
    const { text: m, line: g, raw: w } = h, x = [], _ = /* @__PURE__ */ new Set(), A = m.replace(Qd, (oe, K) => (Ns(K) === null ? n(g, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${K}`, w) : _.has(K) || (_.add(K), x.push(K)), " ".repeat(oe.length))), S = [], B = /* @__PURE__ */ new Set();
    for (const oe of A.matchAll(Zd)) {
      const K = oe[1];
      B.has(K) || (B.add(K), S.push(K));
    }
    const Q = /* @__PURE__ */ new Map();
    for (const oe of x) {
      const K = f(oe);
      K !== null && Q.set(oe, K);
    }
    const V = x[0] ?? null, L = V === null ? null : Q.get(V) ?? null, G = [...S], ve = new Set(G);
    for (const oe of x) {
      const K = Q.get(oe);
      K !== void 0 && !ve.has(K) && (ve.add(K), G.push(K));
    }
    return { quotedId: V, quotedIds: x, quotedSender: L, mentions: S, mentionedNames: G };
  }, p = [];
  for (const h of s) {
    const m = {
      kind: h.kind,
      conversationName: h.conversationName,
      messages: [],
      startLine: h.startLine
    };
    for (const g of h.messages) {
      const w = d(g);
      m.messages.push({
        ...g.decoded,
        kind: g.kind,
        conversationName: g.conversationName,
        sender: g.sender,
        text: g.text,
        quotedId: w.quotedId,
        quotedIds: w.quotedIds,
        quotedSender: w.quotedSender,
        mentions: w.mentions,
        mentionedNames: w.mentionedNames,
        line: g.line
      });
    }
    p.push(m);
  }
  return { blocks: p };
}
function tp(e, t = {}) {
  const { blocks: n } = ep(e, t), o = [];
  for (const s of n)
    for (const r of s.messages)
      o.push(r);
  return o;
}
const np = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, op = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, sp = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Kt(e) {
  return String(e).padStart(2, "0");
}
function rp(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function ip(e) {
  const { year: t, month: n, day: o } = rp(e);
  return `${t}-${Kt(n)}-${Kt(o)}`;
}
function ap(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = ip(t.date), s = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, r = Math.min(Math.max(s, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), c = [];
  let f = null;
  for (let d = 0; d < a.length; d += 1) {
    const p = a[d], h = d + 1, m = p.trim();
    if (m === "") {
      c.push(p);
      continue;
    }
    const g = np.exec(m);
    if (g) {
      f = {
        kind: g[1] === "私聊" ? "private" : "group",
        conversationName: g[2].trim()
      }, c.push(p);
      continue;
    }
    if (f === null) {
      c.push(p);
      continue;
    }
    const w = op.exec(m);
    if (w && Jo(w[1])) {
      i.add(w[1]), n.ids.push({
        line: h,
        id: w[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), c.push(p);
      continue;
    }
    const x = sp.exec(m);
    if (!x) {
      c.push(p);
      continue;
    }
    const _ = Number(x[1]), A = Number(x[2]), S = x[3].trim();
    if (_ > 23 || A > 59 || S === "") {
      n.skippedLines.push(h), c.push(p);
      continue;
    }
    let B, Q;
    if (f.kind === "private")
      B = f.conversationName, Q = S;
    else {
      const K = S.search(/\s/);
      if (K <= 0) {
        n.skippedLines.push(h), c.push(p);
        continue;
      }
      if (B = S.slice(0, K), Q = S.slice(K + 1).trim(), Q === "") {
        n.skippedLines.push(h), c.push(p);
        continue;
      }
    }
    const V = Math.min(Math.max(Math.floor(t.roleCodeForSender(B, f.kind, f.conversationName)), 0), 255);
    let L = 0, G = "";
    for (; L < 60; L += 1) {
      const K = zs({
        dateTime: `${o} ${Kt(_)}:${Kt(A)}:${Kt(L)}`,
        floor: r,
        roleCode: V
      });
      if (!i.has(K)) {
        G = K;
        break;
      }
    }
    if (G === "") {
      n.skippedLines.push(h), c.push(p);
      continue;
    }
    i.add(G), n.ids.push({ line: h, id: G, kind: f.kind, conversationName: f.conversationName, sender: B });
    const ve = `${Kt(_)}:${Kt(A)}`, oe = f.kind === "private" ? Q : `${B} ${Q}`;
    c.push(`${G} ${ve} ${oe}`);
  }
  return n.text = c.join(`
`), n;
}
function Le(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function ps(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Is(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function ll(e) {
  return !Le(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: ps(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: ps(e.mentions),
    mentionedNames: ps(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode,
    ...e.unread === !0 ? { unread: !0 } : {},
    ...typeof e.sourceChatId == "string" ? { sourceChatId: e.sourceChatId } : {},
    ...typeof e.sourceFloor == "number" && Number.isFinite(e.sourceFloor) ? { sourceFloor: e.sourceFloor } : {}
  };
}
function lp(e, t = !1, n = {}) {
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
function us(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function cp(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && !!e.unread == !!t.unread && e.sourceChatId === t.sourceChatId && e.sourceFloor === t.sourceFloor && us(e.quotedIds, t.quotedIds) && us(e.mentions, t.mentions) && us(e.mentionedNames, t.mentionedNames);
}
function cl() {
  var n;
  const e = (n = C.state) == null ? void 0 : n.modules;
  if (!Le(e)) return [];
  const t = e.messages;
  return !Le(t) || !Array.isArray(t.records) ? [] : t.records;
}
function fp() {
  const e = C.state;
  if (!e) return null;
  Le(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (Le(n) && Array.isArray(n.records))
    return n;
  const o = { records: [] };
  return t.messages = o, o;
}
function Xo() {
  const e = cl();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = ll(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort(Is);
}
function dp(e, t) {
  return Xo().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function uo(e, t) {
  return `${e}:${t}`;
}
function pp() {
  var i;
  const e = (i = C.state) == null ? void 0 : i.profile, t = Xo(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const a of t) {
    const c = uo(a.kind, a.conversationName);
    n.set(c, a), o.set(c, (o.get(c) ?? 0) + 1);
  }
  const s = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const c = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = uo("private", c);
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
    const c = typeof a.name == "string" ? a.name : "", f = uo("group", c);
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
function lo() {
  return { parsed: 0, added: 0, updated: 0 };
}
let ho = null;
function di(e, t = null) {
  ho = e !== null && typeof t == "string" && t !== "" ? { kind: e, name: t } : null;
}
function pi(e, t) {
  var r;
  const n = (r = C.state) == null ? void 0 : r.modules;
  if (!Le(n)) return !1;
  const o = n.messages;
  if (!Le(o) || !Array.isArray(o.records)) return !1;
  let s = !1;
  for (const i of o.records)
    Le(i) && (i.kind !== e || i.conversationName !== t || i.unread === !0 && (delete i.unread, s = !0));
  return s && mn(), s;
}
function up(e, t) {
  return ho !== null && ho.kind === e && ho.name === t;
}
function hp() {
  var n;
  const e = (n = C.state) == null ? void 0 : n.modules;
  if (!Le(e)) return /* @__PURE__ */ new Set();
  const t = e.messages;
  return !Le(t) || !Array.isArray(t.ignoredIds) ? /* @__PURE__ */ new Set() : new Set(t.ignoredIds.filter((o) => typeof o == "string"));
}
function gp(e) {
  var r;
  if (typeof e != "string" || !Jo(e)) return { ok: !1, error: "消息编号无效。" };
  const t = (r = C.state) == null ? void 0 : r.modules;
  if (!Le(t)) return { ok: !1, error: "当前没有可用的消息总账。" };
  const n = t.messages;
  if (!Le(n) || !Array.isArray(n.records))
    return { ok: !1, error: "当前没有可用的消息总账。" };
  const o = n.records.findIndex((i) => Le(i) && i.id === e);
  if (o < 0) return { ok: !1, error: "没有找到这条消息（可能已经删除）。" };
  n.records.splice(o, 1), Array.isArray(n.ignoredIds) || (n.ignoredIds = []);
  const s = n.ignoredIds;
  return s.includes(e) || s.push(e), mn(), { ok: !0, id: e };
}
function mp(e, t, n) {
  var r, i;
  const o = ((i = (r = C.state) == null ? void 0 : r.profile) == null ? void 0 : i.contacts) ?? [];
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
function xp() {
  try {
    const e = Ft(), t = e.chatId;
    if (typeof t == "string") return t;
    if (typeof e.getCurrentChatId == "function") {
      const n = e.getCurrentChatId();
      if (typeof n == "string") return n;
    }
  } catch {
  }
  return "";
}
function go(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !C.state) return lo();
  const n = /* @__PURE__ */ new Map();
  for (const m of cl()) {
    const g = ll(m);
    g !== null && n.set(g.id, g);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(xr().length + 1, 65535), s = t.date ?? /* @__PURE__ */ new Date(), r = typeof t.sourceChatId == "string" ? t.sourceChatId : xp(), i = ap(e, { floor: o, date: s, roleCodeForSender: mp }), a = tp(i.text, {
    resolveSender: (m) => {
      var g;
      return ((g = n.get(m)) == null ? void 0 : g.sender) ?? null;
    }
  }).filter((m) => !hp().has(m.id)), c = fp();
  if (!c) return lo();
  let f = 0, d = 0, p = 0;
  const h = new Set(a.map((m) => m.id));
  for (const [m, g] of [...n]) {
    const w = g.sourceChatId ?? "", x = g.sourceFloor ?? g.floor;
    w === r && x === o && !h.has(m) && (n.delete(m), p += 1);
  }
  if (a.length === 0)
    return p === 0 ? lo() : (c.records = [...n.values()].sort(Is), mn(), { parsed: 0, added: 0, updated: 0, removed: p });
  for (const m of a) {
    const g = lp(
      m,
      !up(m.kind, m.conversationName),
      { sourceChatId: r, sourceFloor: o }
    ), w = n.get(g.id);
    if (w === void 0) {
      n.set(g.id, g), f += 1;
      continue;
    }
    const x = {
      ...w,
      ...g,
      quotedIds: [...g.quotedIds],
      mentions: [...g.mentions],
      mentionedNames: [...g.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: g.quotedId !== null ? g.quotedSender ?? w.quotedSender : null
    };
    w.unread === !0 ? x.unread = !0 : delete x.unread, cp(w, x) || (n.set(g.id, x), d += 1);
  }
  for (const [m, g] of n) {
    if (g.quotedId === null || g.quotedSender !== null) continue;
    const w = n.get(g.quotedId);
    w !== void 0 && w.sender !== "" && (n.set(m, { ...g, quotedSender: w.sender }), d += 1);
  }
  return f === 0 && d === 0 && p === 0 ? { parsed: a.length, added: 0, updated: 0, removed: 0 } : (c.records = [...n.values()].sort(Is), mn(), { parsed: a.length, added: f, updated: d, removed: p });
}
function mo(e) {
  return !Le(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function xr() {
  try {
    const e = Ft();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const ui = 30;
function Rs(e = ui) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!C.state) return t;
  const n = xr();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : ui, s = [], r = [];
  for (let i = n.length - 1; i >= 0 && s.length < o; i -= 1) {
    const a = n[i];
    mo(a) && (s.push(a), r.push(i));
  }
  s.reverse(), r.reverse();
  for (let i = 0; i < s.length; i += 1) {
    const a = s[i];
    t.scanned += 1;
    const c = go(a.mes, {
      floor: r[i] + 1,
      date: Os(a)
    });
    t.parsed += c.parsed, t.added += c.added, t.updated += c.updated;
  }
  return t;
}
function yp(e) {
  for (const n of e)
    if (mo(n)) return go(n.mes);
  const t = xr();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const s = t[o];
    if (mo(s))
      return go(s.mes, {
        floor: o + 1,
        date: Os(s)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (mo(o))
      return go(o.mes, {
        floor: n + 1,
        date: Os(o)
      });
  }
  return null;
}
function Os(e) {
  const t = Le(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const bp = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let fl = [];
function vp() {
  hi();
  const e = [];
  for (const t of bp)
    try {
      e.push(
        tn(t, (...n) => {
          try {
            yp(n);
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
          $p();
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
  return fl = e, hi;
}
function hi() {
  for (const e of fl.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const De = /* @__PURE__ */ new Map(), js = "smallphone_outbox_v1";
function No() {
  try {
    if (typeof sessionStorage > "u") return;
    if (De.size === 0) {
      sessionStorage.removeItem(js);
      return;
    }
    sessionStorage.setItem(js, JSON.stringify([...De.values()]));
  } catch {
  }
}
function wp(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return typeof t.id == "string" && Jo(t.id) && (t.kind === "private" || t.kind === "group") && typeof t.conversationName == "string" && t.conversationName !== "" && typeof t.text == "string" && t.text !== "" && typeof t.createdAt == "number" && Number.isFinite(t.createdAt);
}
function _p() {
  if (!(typeof sessionStorage > "u"))
    try {
      const e = sessionStorage.getItem(js);
      if (!e) return;
      const t = JSON.parse(e);
      if (!Array.isArray(t)) return;
      De.clear(), dl();
      for (const n of t) {
        if (!wp(n)) continue;
        const o = {
          id: n.id,
          kind: n.kind,
          conversationName: n.conversationName,
          text: n.text,
          createdAt: n.createdAt
        };
        De.set(o.id, o), Qe.some((s) => s.id === o.id) || Qe.push({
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
function kp(e, t) {
  return Qe.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function dl() {
  for (let e = Qe.length - 1; e >= 0; e -= 1) {
    const t = Qe[e];
    De.has(t.id) || Qe.splice(e, 1);
  }
}
function $p() {
  let e = 0;
  for (const t of Qe)
    t.status === "expanded" && (t.status = "sent", e += 1);
  return e;
}
function Sp(e) {
  if (typeof e != "string" || e === "") return { ok: !1, error: "消息编号无效。" };
  if (De.get(e) === void 0)
    return Qe.find((s) => s.id === e) ? { ok: !1, error: "这条消息已经展开到酒馆输入栏了，不能在手机里撤回。" } : { ok: !1, error: "没有找到这条待发送消息（可能已发送或页面已刷新）。" };
  try {
    if (typeof document < "u") {
      const o = document.querySelector("#send_textarea");
      if (o && typeof o.value == "string" && o.value.includes(Ps(e))) {
        let s = o.value.split(Ps(e)).join("");
        s = s.trim() === "" ? "" : s.replace(/\s+$/, ""), yr(o, s);
      }
    }
  } catch (o) {
    return { ok: !1, error: `无法更新酒馆输入栏：${Ds(o)}` };
  }
  De.delete(e);
  const n = Qe.findIndex((o) => o.id === e);
  return n >= 0 && Qe.splice(n, 1), No(), { ok: !0, id: e };
}
function Ds(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function Cp(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = Ft();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let s = e.getTime(), r = zs({ dateTime: new Date(s), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (De.has(r) || Qe.some((c) => c.id === r)); i += 1)
    s += 1e3, r = zs({ dateTime: new Date(s), floor: o, roleCode: 0 });
  return r;
}
function Ap(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function yr(e, t) {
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
function Ps(e) {
  return `(${e})`;
}
function Ep(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function Mp(e, t) {
  const n = Ps(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : Ep(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function Tp(e, t, n) {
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
    r = Cp(/* @__PURE__ */ new Date());
  } catch (c) {
    return { ok: !1, error: `生成消息编号失败：${Ds(c)}` };
  }
  const i = Date.now();
  De.set(r, { id: r, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; De.size > a; ) {
    const c = De.keys().next().value;
    if (c === void 0) break;
    De.delete(c);
  }
  No();
  try {
    yr(s, Mp(s.value, r));
  } catch (c) {
    return De.delete(r), No(), { ok: !1, error: `无法写入酒馆输入栏：${Ds(c)}` };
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
const gi = /\(([0-9A-F]{18})\)/g;
function br(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  gi.lastIndex = 0;
  const o = t.replace(gi, (f, d) => {
    const p = De.get(d);
    return p === void 0 || n.some((h) => h.id === d) ? f : (n.push(p), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const s = /\u0001(\d+)\u0001/g;
  let r = "", i = 0, a;
  for (; (a = s.exec(o)) !== null; ) {
    const f = n[Number(a[1])], d = Ap(f), p = o.slice(i, a.index);
    p === "" ? r !== "" && (r += `

`) : /^\s+$/.test(p) ? r !== "" ? r += `

` : r += p : (r += p, r = `${r.replace(/\s+$/, "")}

`), r += d, i = s.lastIndex;
  }
  const c = o.slice(i);
  c !== "" && (/^\s+$/.test(c) || (r !== "" && (r += `

`), r += c.replace(/^\s+/, ""))), yr(e, r);
  for (const f of n) {
    De.delete(f.id);
    const d = Qe.find((p) => p.id === f.id);
    d && (d.status = "expanded");
  }
  return No(), !0;
}
function zp(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function mi(e) {
  if (zp(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    br(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function xi(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      br(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", o);
    }
}
function yi(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      br(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", o);
    }
}
let Dn = null;
function Np() {
  return Ip(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", mi, !0), document.addEventListener("keydown", xi, !0), document.addEventListener("submit", yi, !0), Dn = () => {
    document.removeEventListener("click", mi, !0), document.removeEventListener("keydown", xi, !0), document.removeEventListener("submit", yi, !0), Dn = null;
  }, Dn);
}
function Ip() {
  const e = Dn;
  Dn = null, e && e();
}
if (typeof window < "u" && typeof sessionStorage < "u")
  try {
    _p();
  } catch {
  }
const Rp = ["aria-label"], Op = /* @__PURE__ */ be({
  __name: "PhoneFab",
  setup(e) {
    const t = H(() => {
      var s, r;
      const n = (s = C.state) == null ? void 0 : s.modules, o = (r = n == null ? void 0 : n.messages) == null ? void 0 : r.records;
      return Array.isArray(o) ? o.filter((i) => i && typeof i == "object" && i.unread === !0).length : 0;
    });
    return (n, o) => (y(), b("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: o[0] || (o[0] = //@ts-ignore
      (...s) => re(ai) && re(ai)(...s))
    }, [
      o[1] || (o[1] = l("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1)),
      o[2] || (o[2] = l("span", { class: "sp-fab-label" }, "小手机", -1)),
      t.value > 0 ? (y(), b("span", {
        key: 0,
        class: "sp-fab-badge",
        "data-sp-test": "fab-unread",
        "aria-label": "有 " + t.value + " 条未读消息"
      }, k(t.value > 99 ? "99+" : t.value), 9, Rp)) : Y("", !0)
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
const jp = 26;
function Dp(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function pl(e, t = jp) {
  const n = Dp(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const Pp = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function Lp(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(Pp, (s, r) => Jo(r) ? (t = !0, "") : s);
  return t ? n.split(`
`).map((s) => s.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function vr(e) {
  const t = Lp(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function Fp(e, t, n) {
  return n ? `回复 ${n.sender}：${pl(vr(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function Hp(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Bp(e) {
  if (!e) return "暂无消息";
  const t = pl(vr(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const Vp = {
  key: 0,
  class: "sp-avatar-initial"
}, Up = ["src"], Ln = /* @__PURE__ */ be({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ le(!1), o = /* @__PURE__ */ le(!1);
    Xe(
      () => t.src,
      () => {
        n.value = !1, o.value = !1;
      }
    );
    const s = H(() => t.src !== "" && !n.value), r = H(() => !s.value || !o.value), i = H(() => Array.from((t.name ?? "").trim())[0] ?? "?"), a = H(() => {
      let c = 0;
      for (const f of t.name ?? "")
        c = c * 31 + f.codePointAt(0) >>> 0;
      return c % 6;
    });
    return (c, f) => (y(), b("span", {
      class: Ce(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + a.value]]),
      "aria-hidden": "true"
    }, [
      r.value ? (y(), b("span", Vp, k(i.value), 1)) : Y("", !0),
      s.value ? _o((y(), b("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: f[0] || (f[0] = (d) => o.value = !0),
        onError: f[1] || (f[1] = (d) => n.value = !0)
      }, null, 40, Up)), [
        [Bf, o.value]
      ]) : Y("", !0)
    ], 2));
  }
}), qp = ["data-conversation-kind", "data-conversation-name"], Yp = { class: "chat-header" }, Kp = { class: "chat-identity" }, Wp = { class: "chat-identity-text" }, Gp = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, Jp = { class: "chat-online" }, Xp = ["aria-label"], Qp = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, Zp = { class: "sp-chat-empty-title" }, eu = { class: "sp-chat-empty-hint" }, tu = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, nu = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], ou = { class: "msg-stack" }, su = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, ru = { class: "msg-bubble sp-msg-bubble" }, iu = ["data-quoted-id", "title"], au = { class: "msg-quote-text" }, lu = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, cu = ["src", "alt"], fu = ["datetime"], du = ["data-message-id", "data-local-status", "title"], pu = { class: "msg-stack msg-stack--out" }, uu = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, hu = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, gu = ["src", "alt"], mu = { class: "msg-out-meta" }, xu = { class: "msg-time sp-msg-time" }, yu = ["title"], bu = ["onClick"], vu = { class: "chat-composer sp-composer" }, wu = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, _u = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, ku = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, $u = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, Su = {
  key: 0,
  class: "sticker-empty"
}, Cu = {
  key: 1,
  class: "sticker-grid"
}, Au = ["data-sticker-name", "title", "aria-label", "onClick"], Eu = ["src", "alt"], Mu = { class: "sticker-name" }, Tu = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, zu = ["aria-label", "onClick"], Nu = { class: "chat-input-row" }, Iu = ["aria-expanded"], Ru = ["disabled"], Ou = /* @__PURE__ */ be({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = H(() => n.conversation.kind === "group"), r = H(() => dp(n.conversation.kind, n.conversation.name)), i = H(() => kp(n.conversation.kind, n.conversation.name)), a = H(() => {
      var F;
      return ((F = C.state) == null ? void 0 : F.profile.contacts) ?? [];
    }), c = H(() => {
      var F;
      return ((F = C.state) == null ? void 0 : F.profile.groups) ?? [];
    }), f = H(() => {
      var F;
      return ((F = C.state) == null ? void 0 : F.profile.user.avatar) ?? "";
    }), d = H(() => {
      const F = /* @__PURE__ */ new Map();
      for (const j of Xo()) F.set(j.id, j);
      return F;
    }), p = H(() => {
      if (s.value) {
        const j = c.value.find((R) => R.name === n.conversation.name);
        return (j == null ? void 0 : j.chatBg) ?? "";
      }
      const F = a.value.find(
        (j) => (j.nickname || j.name) === n.conversation.name || j.nickname === n.conversation.title
      );
      return (F == null ? void 0 : F.chatBg) ?? "";
    }), h = H(() => p.value !== ""), m = H(
      () => p.value ? { backgroundImage: `url("${p.value.replace(/"/g, "%22")}")` } : {}
    );
    function g(F) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const j = a.value.find((R) => R.nickname === F || R.name === F);
      return (j == null ? void 0 : j.avatar) ?? "";
    }
    function w(F) {
      return F.kind === "private" ? n.conversation.avatar : g(F.sender);
    }
    function x(F) {
      return F.quotedId ? Fp(F.quotedId, F.quotedSender, d.value.get(F.quotedId)) : "";
    }
    function _(F) {
      var Z;
      const R = (((Z = C.state) == null ? void 0 : Z.assets.stickers) ?? []).find((Ee) => Ee.name === F);
      return (R == null ? void 0 : R.url) ?? "";
    }
    function A(F, j) {
      const R = j ? vr(F) : F, Z = [], Ee = /\[表情[：:]([^\]\n]+)\]/g;
      let sn = 0, u;
      for (; (u = Ee.exec(R)) !== null; ) {
        const v = _(u[1].trim());
        v && (u.index > sn && Z.push({ kind: "text", value: R.slice(sn, u.index) }), Z.push({ kind: "sticker", name: u[1].trim(), url: v }), sn = Ee.lastIndex);
      }
      return sn < R.length && Z.push({ kind: "text", value: R.slice(sn) }), Z.length === 0 && Z.push({ kind: "text", value: R }), Z;
    }
    function S(F) {
      const j = /^(\d{4})-(\d{2})-(\d{2})/.exec(F.dateTime);
      return j ? `${Number(j[1])}年${Number(j[2])}月${Number(j[3])}日` : "";
    }
    function B(F) {
      const j = new Date(F);
      return Number.isFinite(j.getTime()) ? `${j.getFullYear()}年${j.getMonth() + 1}月${j.getDate()}日` : "";
    }
    const Q = H(() => {
      const F = [];
      let j = "";
      for (const R of r.value) {
        const Z = S(R), Ee = Z !== j;
        Z !== "" && (j = Z), F.push({ type: "record", key: "r-" + R.id, record: R, dateLabel: Z, showDate: Ee });
      }
      for (const R of i.value) {
        const Z = B(R.createdAt), Ee = Z !== j;
        Z !== "" && (j = Z), F.push({ type: "local", key: "l-" + R.id, bubble: R, dateLabel: Z, showDate: Ee });
      }
      return F;
    }), V = /* @__PURE__ */ le(""), L = /* @__PURE__ */ le(null), G = /* @__PURE__ */ le(null), ve = /* @__PURE__ */ le(null), oe = H(() => V.value.trim().length > 0), K = /* @__PURE__ */ le(!1), ie = /* @__PURE__ */ le("none"), Fe = H(() => {
      var F;
      return ((F = C.state) == null ? void 0 : F.assets.stickers) ?? [];
    }), zt = ["😀", "😄", "😁", "😊", "🥰", "😍", "😘", "😳", "🥺", "😭", "😤", "😡", "😴", "🤔", "🙃", "😎", "🤗", "😋", "😜", "🤭", "😶", "😔", "🥳", "😇", "👍", "👏", "🙏", "❤️", "💔", "✨", "🌸", "🎉", "☕", "🌙", "⭐", "🍀"];
    function Ht() {
      K.value = !K.value, K.value || (ie.value = "none");
    }
    function _e(F) {
      ie.value = ie.value === F ? "none" : F;
    }
    function ae(F) {
      L.value !== null && (L.value = null), V.value = V.value + F, K.value = !1, ie.value = "none", cn(() => {
        var j;
        Ve(), (j = G.value) == null || j.focus(), lt();
      });
    }
    function fe(F) {
      ae(`[表情：${F}]`);
    }
    function wt(F) {
      ae(F);
    }
    function lt() {
      const F = ve.value;
      F && (F.scrollTop = F.scrollHeight);
    }
    function Ve() {
      const F = G.value;
      if (!F) return;
      F.style.height = "auto";
      const j = Math.min(Math.max(F.scrollHeight, 38), 96);
      F.style.height = `${j}px`;
    }
    function Ue() {
      L.value !== null && (L.value = null), Ve();
    }
    function Zn() {
      if (!oe.value) return;
      const F = Tp(n.conversation.kind, n.conversation.name, V.value);
      if (!F.ok) {
        L.value = F.error ?? "发送失败，请稍后重试。";
        return;
      }
      V.value = "", L.value = null, K.value = !1, ie.value = "none", cn(() => {
        var j;
        Ve(), lt(), (j = G.value) == null || j.focus();
      });
    }
    function eo(F) {
      const j = Sp(F);
      if (!j.ok) {
        L.value = j.error ?? "撤回失败，请稍后重试。";
        return;
      }
      L.value = null, cn(() => {
        Ve(), lt();
      });
    }
    return qo(() => {
      di(n.conversation.kind, n.conversation.name), pi(n.conversation.kind, n.conversation.name), cn(() => {
        lt(), Ve();
      });
    }), Xe(
      () => [r.value.length, i.value.length],
      async () => {
        pi(n.conversation.kind, n.conversation.name), await cn(), lt();
      }
    ), Xn(() => {
      di(null);
    }), (F, j) => (y(), b("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      l("header", Yp, [
        l("button", {
          type: "button",
          class: "chat-back",
          "data-sp-test": "chat-back",
          "aria-label": "返回聊天列表",
          title: "返回聊天列表",
          onClick: j[0] || (j[0] = (R) => o("back"))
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
        l("div", Kp, [
          ke(Ln, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          l("div", Wp, [
            l("span", Gp, k(e.conversation.title), 1),
            l("span", Jp, [
              j[5] || (j[5] = l("span", {
                class: "chat-online-dot",
                "aria-hidden": "true"
              }, null, -1)),
              Ge(" " + k(s.value ? "群聊" : "在线"), 1)
            ])
          ])
        ]),
        j[6] || (j[6] = Be('<span class="chat-header-icons" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"></path></svg><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"></circle><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"></path></svg></span>', 1))
      ]),
      l("div", {
        ref_key: "scrollerRef",
        ref: ve,
        class: Ce(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": h.value }]),
        style: ye(m.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        Q.value.length === 0 ? (y(), b("div", Qp, [
          j[7] || (j[7] = l("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          l("p", Zp, k(s.value ? "群里还没有消息" : "还没有收到消息"), 1),
          l("p", eu, k(s.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : Y("", !0),
        (y(!0), b(P, null, se(Q.value, (R) => (y(), b(P, {
          key: R.key
        }, [
          R.showDate && R.dateLabel ? (y(), b("div", tu, k(R.dateLabel), 1)) : Y("", !0),
          R.type === "record" ? (y(), b("div", {
            key: 1,
            class: "msg-row msg-row--in sp-msg sp-msg--in",
            "data-sp-test": "message",
            "data-message-id": R.record.id,
            "data-conversation-kind": R.record.kind,
            "data-sender": R.record.sender,
            "data-raw-text": R.record.text,
            title: "消息编号：" + R.record.id
          }, [
            ke(Ln, {
              src: w(R.record),
              name: R.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            l("div", ou, [
              s.value ? (y(), b("span", su, k(R.record.sender), 1)) : Y("", !0),
              l("div", ru, [
                R.record.quotedId ? (y(), b("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": R.record.quotedId,
                  title: "引用编号：" + R.record.quotedId
                }, [
                  l("span", au, k(x(R.record)), 1)
                ], 8, iu)) : Y("", !0),
                l("div", lu, [
                  (y(!0), b(P, null, se(A(R.record.text, !0), (Z, Ee) => (y(), b(P, { key: Ee }, [
                    Z.kind === "sticker" ? (y(), b("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: Z.url,
                      alt: "[表情：" + Z.name + "]",
                      loading: "lazy"
                    }, null, 8, cu)) : (y(), b(P, { key: 1 }, [
                      Ge(k(Z.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              l("time", {
                class: "msg-time sp-msg-time",
                datetime: R.record.dateTime
              }, k(R.record.time), 9, fu)
            ])
          ], 8, nu)) : (y(), b("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": R.bubble.id,
            "data-local-status": R.bubble.status,
            title: "消息编号：" + R.bubble.id
          }, [
            l("div", pu, [
              l("div", uu, [
                l("div", hu, [
                  (y(!0), b(P, null, se(A(R.bubble.text, !1), (Z, Ee) => (y(), b(P, { key: Ee }, [
                    Z.kind === "sticker" ? (y(), b("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: Z.url,
                      alt: "[表情：" + Z.name + "]",
                      loading: "lazy"
                    }, null, 8, gu)) : (y(), b(P, { key: 1 }, [
                      Ge(k(Z.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              l("div", mu, [
                l("time", xu, k(re(Hp)(R.bubble.createdAt)), 1),
                l("span", {
                  class: Ce(["msg-status", "msg-status--" + R.bubble.status]),
                  title: "消息编号：" + R.bubble.id
                }, k(R.bubble.status === "pending" ? "待发送" : R.bubble.status === "sent" ? "已发送到酒馆" : "已展开到酒馆"), 11, yu),
                R.bubble.status === "pending" ? (y(), b("button", {
                  key: 0,
                  type: "button",
                  class: "msg-recall",
                  "data-sp-test": "recall-local",
                  "aria-label": "撤回这条待发送消息",
                  title: "撤回：把这条消息的 (编号) 从酒馆输入栏移除",
                  onClick: (Z) => eo(R.bubble.id)
                }, "撤回", 8, bu)) : Y("", !0)
              ]),
              j[8] || (j[8] = l("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            ke(Ln, {
              src: f.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, du))
        ], 64))), 128))
      ], 14, Xp),
      l("footer", vu, [
        L.value ? (y(), b("div", wu, "⚠️ " + k(L.value), 1)) : Y("", !0),
        K.value ? (y(), b("div", _u, [
          l("div", ku, [
            l("button", {
              type: "button",
              class: Ce(["chat-tool-btn", { "chat-tool-btn--active": ie.value === "stickers" }]),
              "data-sp-test": "tool-stickers",
              onClick: j[1] || (j[1] = (R) => _e("stickers"))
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
              onClick: j[2] || (j[2] = (R) => _e("emoji"))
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
          ie.value === "stickers" ? (y(), b("div", $u, [
            Fe.value.length === 0 ? (y(), b("p", Su, "角色卡里还没有表情包。")) : (y(), b("div", Cu, [
              (y(!0), b(P, null, se(Fe.value, (R) => (y(), b("button", {
                key: R.name + R.url,
                type: "button",
                class: "sticker-item",
                "data-sp-test": "sticker-item",
                "data-sticker-name": R.name,
                title: R.name,
                "aria-label": "发送表情包：" + R.name,
                onClick: (Z) => fe(R.name)
              }, [
                l("img", {
                  class: "sticker-img",
                  src: R.url,
                  alt: R.name,
                  loading: "lazy",
                  draggable: "false"
                }, null, 8, Eu),
                l("span", Mu, k(R.name), 1)
              ], 8, Au))), 128))
            ]))
          ])) : ie.value === "emoji" ? (y(), b("div", Tu, [
            (y(), b(P, null, se(zt, (R) => l("button", {
              key: R,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + R,
              onClick: (Z) => wt(R)
            }, k(R), 9, zu)), 64))
          ])) : Y("", !0)
        ])) : Y("", !0),
        l("div", Nu, [
          l("button", {
            type: "button",
            class: Ce(["chat-plus", { "chat-plus--open": K.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": K.value,
            onClick: Ht
          }, "＋", 10, Iu),
          _o(l("textarea", {
            ref_key: "inputRef",
            ref: G,
            "onUpdate:modelValue": j[3] || (j[3] = (R) => V.value = R),
            class: "chat-input sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "发送消息...",
            "aria-label": "输入消息",
            title: "Enter 换行；点右侧纸飞机把消息放进预发送队列",
            onInput: Ue
          }, null, 544), [
            [Xa, V.value]
          ]),
          l("button", {
            type: "button",
            class: "chat-send sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            title: "发送到酒馆预发送队列",
            disabled: !oe.value,
            onClick: Zn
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
          ])], 8, Ru)
        ])
      ])
    ], 8, qp));
  }
}), ju = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, Du = { class: "old-header messages-header" }, Pu = { class: "header-title" }, Lu = {
  key: 0,
  class: "conversation-scroll"
}, Fu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Hu = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], Bu = { class: "conversation-main sp-conversation-main" }, Vu = { class: "conversation-top" }, Uu = { class: "conversation-name sp-conversation-name" }, qu = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, Yu = {
  key: 0,
  class: "conv-unread-badge",
  "data-sp-test": "unread-badge"
}, Ku = {
  key: 1,
  class: "conversation-tag"
}, Wu = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, Gu = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, Ju = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, Xu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Qu = ["data-conversation-kind", "data-conversation-name", "onClick"], Zu = { class: "conversation-main" }, eh = { class: "conversation-top" }, th = { class: "conversation-name" }, nh = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, oh = ["aria-selected"], sh = ["aria-selected"], rh = /* @__PURE__ */ be({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = H(() => pp()), s = H(() => {
      const f = /* @__PURE__ */ new Map();
      for (const d of Xo()) {
        if (d.unread !== !0) continue;
        const p = uo(d.kind, d.conversationName);
        f.set(p, (f.get(p) ?? 0) + 1);
      }
      return f;
    }), r = H(() => [...o.value.private, ...o.value.group].sort((d, p) => {
      var g, w;
      const h = ((g = d.latest) == null ? void 0 : g.dateTime) ?? "", m = ((w = p.latest) == null ? void 0 : w.dateTime) ?? "";
      return h !== m ? m.localeCompare(h) : d.latest && !p.latest ? -1 : !d.latest && p.latest ? 1 : 0;
    })), i = /* @__PURE__ */ le("messages"), a = H(() => {
      var d, p;
      const f = ((p = (d = C.state) == null ? void 0 : d.profile.user) == null ? void 0 : p.chatListBg) ?? "";
      return f ? { backgroundImage: `url("${f.replace(/"/g, "%22")}")` } : {};
    }), c = H(() => {
      var f, d;
      return (((d = (f = C.state) == null ? void 0 : f.profile.user) == null ? void 0 : d.chatListBg) ?? "") !== "";
    });
    return (f, d) => (y(), b("div", ju, [
      l("header", Du, [
        l("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "messages-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: d[0] || (d[0] = //@ts-ignore
          (...p) => re(xn) && re(xn)(...p))
        }, [...d[3] || (d[3] = [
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
        l("h1", Pu, k(i.value === "messages" ? "消息" : "新朋友"), 1),
        d[4] || (d[4] = l("span", {
          class: "header-right header-right--icons",
          "aria-hidden": "true"
        }, [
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
          ])
        ], -1))
      ]),
      l("div", {
        class: Ce(["conversation-area", { "conversation-area--wallpaper": c.value }]),
        style: ye(a.value)
      }, [
        i.value === "messages" ? (y(), b("div", Lu, [
          r.value.length === 0 ? (y(), b("p", Fu, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : Y("", !0),
          (y(!0), b(P, null, se(r.value, (p) => (y(), b("button", {
            key: p.key,
            type: "button",
            class: "conversation-card sp-conversation",
            "data-sp-test": "conversation",
            "data-conversation-kind": p.kind,
            "data-conversation-name": p.name,
            "aria-label": p.kind === "group" ? "打开群聊" : "打开与" + p.title + "的聊天",
            onClick: (h) => n("select", p)
          }, [
            ke(Ln, {
              src: p.avatar,
              name: p.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            l("span", Bu, [
              l("span", Vu, [
                l("span", Uu, k(p.title), 1),
                p.latest ? (y(), b("time", qu, k(p.latest.time), 1)) : Y("", !0)
              ]),
              l("span", {
                class: Ce(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !p.latest }])
              }, k(re(Bp)(p.latest)), 3)
            ]),
            s.value.get(p.key) ? (y(), b("span", Yu, k(s.value.get(p.key)), 1)) : p.kind === "group" ? (y(), b("span", Ku, "群")) : Y("", !0)
          ], 8, Hu))), 128)),
          o.value.private.length === 0 ? (y(), b("p", Wu, "还没有联系人。")) : Y("", !0),
          o.value.group.length === 0 ? (y(), b("p", Gu, "还没有群聊。")) : Y("", !0)
        ])) : (y(), b("div", Ju, [
          o.value.private.length === 0 ? (y(), b("p", Xu, "还没有联系人。")) : Y("", !0),
          (y(!0), b(P, null, se(o.value.private, (p) => (y(), b("button", {
            key: p.key,
            type: "button",
            class: "conversation-card friend-card",
            "data-sp-test": "friend",
            "data-conversation-kind": p.kind,
            "data-conversation-name": p.name,
            onClick: (h) => n("select", p)
          }, [
            ke(Ln, {
              src: p.avatar,
              name: p.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            l("span", Zu, [
              l("span", eh, [
                l("span", th, k(p.title), 1)
              ]),
              d[5] || (d[5] = l("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            d[6] || (d[6] = l("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, Qu))), 128))
        ]))
      ], 6),
      l("nav", nh, [
        l("button", {
          type: "button",
          role: "tab",
          class: Ce(["tab-item", { "tab-item--active": i.value === "messages" }]),
          "aria-selected": i.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: d[1] || (d[1] = (p) => i.value = "messages")
        }, [...d[7] || (d[7] = [
          Be('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, oh),
        l("button", {
          type: "button",
          role: "tab",
          class: Ce(["tab-item", { "tab-item--active": i.value === "friends" }]),
          "aria-selected": i.value === "friends",
          "data-sp-test": "tab-friends",
          onClick: d[2] || (d[2] = (p) => i.value = "friends")
        }, [...d[8] || (d[8] = [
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
        ])], 10, sh)
      ])
    ]));
  }
}), ih = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, ah = /* @__PURE__ */ be({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ le(null);
    Xe(
      () => C.state,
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
    return (s, r) => (y(), b("div", ih, [
      t.value ? (y(), Pt(Ou, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (y(), Pt(rh, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), lh = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: ah,
  chrome: "none"
}, ch = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, fh = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", ch, [...n[0] || (n[0] = [
      Be('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), dh = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: fh
}, ph = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, uh = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", ph, [...n[0] || (n[0] = [
      Be('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), hh = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: uh
}, ul = ["name", "title", "label", "place", "location"], gh = ["description", "desc", "intro", "summary", "note"], hl = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function Io(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function gl(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ls(e, t) {
  for (const n of t) {
    const o = gl(e[n]);
    if (o) return o;
  }
  return "";
}
function ml(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const o of e) {
    if (typeof o == "string") {
      const r = o.trim();
      r && n.push(r);
      continue;
    }
    if (!Io(o)) continue;
    const s = Ls(o, ul);
    s && n.push(s);
    for (const r of hl)
      Array.isArray(o[r]) && n.push(...ml(o[r], t + 1));
  }
  return n;
}
function mh(e) {
  for (const t of hl)
    if (Array.isArray(e[t])) return ml(e[t], 0);
  return [];
}
function xh(e) {
  if (!Io(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function yh(e) {
  const t = Io(e) ? gl(e.name) : "", n = [];
  for (const o of xh(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!Io(o)) continue;
    const s = Ls(o, ul), r = mh(o);
    !s && r.length === 0 || n.push({
      key: `place-${n.length}`,
      name: s || "未命名地点",
      description: Ls(o, gh),
      subPlaces: r
    });
  }
  return { mapName: t, places: n };
}
const bh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, vh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, wh = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, _h = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, kh = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, $h = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Sh = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, Ch = { style: { "min-width": "0", flex: "1 1 auto" } }, Ah = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, Eh = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, Mh = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, Th = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, zh = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Nh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Ih = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = H(() => {
      var r, i;
      return yh(((i = (r = C.state) == null ? void 0 : r.assets) == null ? void 0 : i.map) ?? null);
    }), n = H(() => t.value.mapName), o = H(() => t.value.places), s = H(() => C.state !== null);
    return (r, i) => (y(), b("div", bh, [
      l("div", vh, [
        n.value ? (y(), b("section", wh, [
          i[0] || (i[0] = l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          l("div", _h, k(n.value), 1),
          l("div", kh, k(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : Y("", !0),
        o.value.length > 0 ? (y(), b(P, { key: 1 }, [
          l("div", $h, [
            i[1] || (i[1] = l("span", null, "地区", -1)),
            l("span", null, "共 " + k(o.value.length) + " 个", 1)
          ]),
          (y(!0), b(P, null, se(o.value, (a) => (y(), b("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            l("div", Sh, [
              i[2] || (i[2] = l("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              l("div", Ch, [
                l("div", Ah, k(a.name), 1),
                a.description ? (y(), b("div", Eh, k(a.description), 1)) : Y("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (y(), b("div", Mh, [
              i[3] || (i[3] = l("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              l("div", Th, [
                (y(!0), b(P, null, se(a.subPlaces, (c, f) => (y(), b("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, k(c), 1))), 128))
              ])
            ])) : Y("", !0)
          ]))), 128)),
          i[4] || (i[4] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (y(), b("div", zh, [
          i[5] || (i[5] = l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          l("div", Nh, k(s.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Rh = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: Ih
}, Oh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, jh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Dh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Ph = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Lh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Fh = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, Hh = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, Bh = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, Vh = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, Uh = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, qh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Yh = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, Kh = ["aria-pressed", "aria-label", "onClick"], Wh = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, Gh = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Jh = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Xh = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, Qh = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, Zh = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, eg = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, tg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = H(() => {
      var _, A;
      const w = (A = (_ = C.state) == null ? void 0 : _.assets) == null ? void 0 : A.music;
      if (!Array.isArray(w)) return [];
      const x = [];
      for (const S of w) {
        if (!S || typeof S != "object") continue;
        const B = typeof S.url == "string" ? S.url.trim() : "";
        if (!B) continue;
        const Q = typeof S.title == "string" && S.title.trim() ? S.title.trim() : "未命名曲目", V = typeof S.artist == "string" && S.artist.trim() ? S.artist.trim() : "未知歌手";
        x.push({ index: x.length, title: Q, artist: V, url: B });
      }
      return x;
    }), n = H(() => t.value.length), o = H(() => C.state !== null), s = /* @__PURE__ */ le(null), r = /* @__PURE__ */ le(!1), i = /* @__PURE__ */ le(""), a = H(() => {
      const w = s.value;
      return w === null ? null : t.value.find((x) => x.index === w) ?? null;
    }), c = H(() => a.value ? i.value ? i.value : r.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, d = 0;
    function p() {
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
      d += 1, p(), s.value = null, r.value = !1, i.value = "";
    }
    async function m(w) {
      if (typeof Audio > "u") {
        r.value = !1, i.value = "当前环境不支持音频播放。";
        return;
      }
      const x = ++d, _ = new Audio(w.url);
      _.onended = () => {
        x === d && (r.value = !1, i.value = "已播放完毕");
      }, _.onerror = () => {
        x === d && (r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = _;
      try {
        const A = _.play();
        if (A && typeof A.then == "function" && await A, x !== d) {
          try {
            _.pause();
          } catch {
          }
          return;
        }
        r.value = !0;
      } catch {
        if (x !== d) return;
        r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function g(w) {
      const x = t.value.find((_) => _.index === w);
      if (x) {
        if (s.value === w && f && r.value) {
          try {
            f.pause();
          } catch {
          }
          r.value = !1, i.value = "";
          return;
        }
        p(), d += 1, s.value = w, r.value = !1, i.value = "", m(x);
      }
    }
    return Xe(t, (w) => {
      s.value !== null && !w.some((x) => x.index === s.value) && h();
    }), Xe(() => C.state, () => h()), wa(() => h()), Xn(() => h()), (w, x) => (y(), b("div", Oh, [
      l("div", jh, [
        n.value > 0 ? (y(), b(P, { key: 0 }, [
          l("div", Dh, [
            x[0] || (x[0] = l("span", null, "内置音乐", -1)),
            l("span", null, "共 " + k(n.value) + " 首", 1)
          ]),
          l("section", Ph, [
            l("div", Lh, [
              x[1] || (x[1] = l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              r.value ? (y(), b("span", Fh, "正在播放")) : Y("", !0)
            ]),
            a.value ? (y(), b("div", Hh, k(a.value.title), 1)) : (y(), b("div", Bh, "未选择曲目")),
            a.value ? (y(), b("div", Vh, k(a.value.artist), 1)) : Y("", !0),
            l("div", Uh, k(c.value), 1)
          ]),
          l("div", qh, [
            x[2] || (x[2] = l("span", null, "全部曲目", -1)),
            l("span", null, k(n.value) + " 首 · 点击播放", 1)
          ]),
          l("div", Yh, [
            (y(!0), b(P, null, se(t.value, (_) => (y(), b("button", {
              key: _.index,
              type: "button",
              "aria-pressed": s.value === _.index && r.value,
              "aria-label": `${s.value === _.index && r.value ? "暂停" : "播放"} ${_.title} - ${_.artist}`,
              style: ye([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === _.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (A) => g(_.index)
            }, [
              l("span", Wh, k(s.value === _.index && r.value ? "⏸" : "▶"), 1),
              l("span", Gh, [
                l("span", Jh, k(_.title), 1),
                l("span", Xh, k(_.artist), 1)
              ]),
              l("span", Qh, k(s.value === _.index && r.value ? "暂停" : "播放"), 1)
            ], 12, Kh))), 128))
          ]),
          x[3] || (x[3] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (y(), b("div", Zh, [
          x[4] || (x[4] = l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          x[5] || (x[5] = l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          l("div", eg, k(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), ng = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: tg
}, og = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, sg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", og, [...n[0] || (n[0] = [
      Be('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), rg = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: sg
}, ig = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ag = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", ig, [...n[0] || (n[0] = [
      Be('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), lg = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: ag
}, bi = ["日", "一", "二", "三", "四", "五", "六"], vi = 64;
function Ye(e) {
  return String(e).padStart(2, "0");
}
function Fs(e) {
  return `${e.getFullYear()}-${Ye(e.getMonth() + 1)}-${Ye(e.getDate())}`;
}
function yn(e) {
  if (typeof e != "string") return null;
  const t = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(e.trim());
  if (!t) return null;
  const n = Number(t[1]), o = Number(t[2]), s = Number(t[3]), r = new Date(n, o - 1, s);
  return r.getFullYear() !== n || r.getMonth() !== o - 1 || r.getDate() !== s ? null : { date: `${n}-${Ye(o)}-${Ye(s)}`, year: n, month: o, day: s };
}
function xl(e) {
  if (e instanceof Date && Number.isFinite(e.getTime()))
    return { date: Fs(e), year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  if (typeof e == "string") {
    const n = yn(e);
    if (n) return n;
  }
  const t = /* @__PURE__ */ new Date();
  return { date: Fs(t), year: t.getFullYear(), month: t.getMonth() + 1, day: t.getDate() };
}
function cg(e) {
  return e === "all" || e === "private" || e === "group";
}
function fg(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (t === "") return "（无正文）";
  const n = Array.from(t);
  return n.length > vi ? `${n.slice(0, vi).join("")}…` : t;
}
function dg(e) {
  if (typeof e != "object" || e === null) return [];
  const t = e.records;
  return Array.isArray(t) ? t : [];
}
function pg(e) {
  var n;
  const t = [];
  for (const o of dg(e)) {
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
function ug(e, t) {
  return `${e}年 ${t}月`;
}
function hg(e) {
  const t = yn(e);
  return t ? new Date(t.year, t.month - 1, t.day).getDay() : 0;
}
function yl(e, t, n) {
  return e === n.year && t === n.month ? n.date : `${e}-${Ye(t)}-01`;
}
function gg(e, t = {}) {
  const n = xl(t.today), o = cg(t.kind) ? t.kind : "all";
  let s = Number.isInteger(t.viewYear) ? Number(t.viewYear) : n.year, r = Number.isInteger(t.viewMonth) ? Number(t.viewMonth) : n.month;
  r < 1 && (r = 12, s -= 1), r > 12 && (r = 1, s += 1);
  const i = pg(e), a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
  for (const L of i) {
    const G = L.kind === "private" ? a : c;
    G.set(L.dateTime, (G.get(L.dateTime) ?? 0) + 1);
  }
  const f = (L, G) => G === "private" ? o === "group" ? 0 : a.get(L) ?? 0 : o === "private" ? 0 : c.get(L) ?? 0, d = yn(t.selectedDate), p = d ? d.date : yl(s, r, n), h = new Date(s, r - 1, 1).getDay(), m = new Date(s, r, 0).getDate(), g = new Date(s, r - 1, 0).getDate(), w = [];
  let x = 1 - h;
  for (let L = 0; L < 6; L += 1) {
    const G = [];
    for (let ve = 0; ve < 7; ve += 1) {
      const oe = x;
      x += 1;
      let K, ie, Fe;
      if (oe < 1) {
        ie = g + oe;
        const _e = r === 1 ? s - 1 : s, ae = r === 1 ? 12 : r - 1;
        K = `${_e}-${Ye(ae)}-${Ye(ie)}`, Fe = !1;
      } else if (oe > m) {
        ie = oe - m;
        const _e = r === 12 ? s + 1 : s, ae = r === 12 ? 1 : r + 1;
        K = `${_e}-${Ye(ae)}-${Ye(ie)}`, Fe = !1;
      } else
        ie = oe, K = `${s}-${Ye(r)}-${Ye(ie)}`, Fe = !0;
      const zt = Fe ? f(K, "private") : 0, Ht = Fe ? f(K, "group") : 0;
      G.push({
        date: K,
        day: ie,
        inMonth: Fe,
        isToday: K === n.date,
        isSelected: K === p,
        count: zt + Ht,
        privateCount: zt,
        groupCount: Ht
      });
    }
    w.push({ key: `week-${L}`, days: G });
  }
  const _ = i.filter((L) => L.dateTime === p && (o === "all" || L.kind === o)).sort((L, G) => L.time !== G.time ? L.time < G.time ? -1 : 1 : L.id < G.id ? -1 : L.id > G.id ? 1 : 0).map((L) => ({
    id: L.id,
    kind: L.kind,
    kindLabel: L.kind === "group" ? "群聊" : "私聊",
    conversationName: L.conversationName || "未命名会话",
    sender: L.sender,
    time: L.time,
    summary: fg(L.text),
    fullText: L.text.replace(/\s+/g, " ").trim()
  })), A = _.length, S = yn(p), B = bi[hg(p)] ?? "", Q = S ? `${S.month}月${S.day}日 周${B}的聊天记录` : "聊天记录";
  let V = 0;
  for (let L = 1; L <= m; L += 1) {
    const G = `${s}-${Ye(r)}-${Ye(L)}`;
    V += f(G, "private") + f(G, "group");
  }
  return {
    year: s,
    month: r,
    monthLabel: ug(s, r),
    weekdayLabels: [...t.weekdayLabels ?? bi],
    weeks: w,
    selectedDate: p,
    selectedTitle: Q,
    selectedItems: _,
    selectedTotal: A,
    monthMessageCount: V,
    kind: o
  };
}
function mg(e) {
  const t = yn(e);
  return t ? { year: t.year, month: t.month } : null;
}
function xg(e, t, n = /* @__PURE__ */ new Date()) {
  const o = xl(n);
  return yl(e, t, o);
}
const yg = {
  class: "calendar-app",
  "data-sp-test": "calendar-app",
  style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "linear-gradient(180deg,#e8f1fd 0%,#f2f6fd 40%,#f5f8fc 100%)", color: "#0f172a", "font-family": "inherit" }
}, bg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "6px 12px 18px", display: "flex", "flex-direction": "column", gap: "10px" } }, vg = {
  "data-sp-test": "cal-chips",
  role: "group",
  "aria-label": "消息类型筛选",
  style: { display: "flex", gap: "8px", "flex-wrap": "wrap" }
}, wg = ["data-sp-test", "aria-pressed", "onClick"], _g = { style: { flex: "0 0 auto", "border-radius": "18px", background: "#ffffff", "box-shadow": "0 2px 12px rgba(70,100,160,0.08)", padding: "12px 9px 10px" } }, kg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", "margin-bottom": "8px", padding: "0 4px" } }, $g = {
  "data-sp-test": "cal-title",
  style: { "font-size": "16px", "font-weight": "700", "letter-spacing": "0.3px", color: "#1f2937" }
}, Sg = { style: { display: "grid", "grid-template-columns": "repeat(7,1fr)", "margin-bottom": "2px" } }, Cg = ["data-sp-test", "data-in-month", "aria-label", "aria-pressed", "title", "onClick"], Ag = {
  key: 1,
  style: { display: "block", height: "13px", "margin-top": "1px" }
}, Eg = {
  "data-sp-test": "cal-month-count",
  style: { "margin-top": "7px", "text-align": "center", "font-size": "10.5px", color: "#98a0ad" }
}, Mg = { style: { flex: "0 0 auto", "border-radius": "18px", background: "#ffffff", "box-shadow": "0 2px 12px rgba(70,100,160,0.08)", padding: "12px 12px 12px" } }, Tg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "margin-bottom": "8px" } }, zg = {
  "data-sp-test": "cal-day-title",
  style: { margin: "0", "font-size": "13.5px", "font-weight": "700", color: "#1f2937" }
}, Ng = {
  "data-sp-test": "cal-day-count",
  style: { flex: "none", "font-size": "11px", color: "#4f6ef0", background: "#eef3ff", padding: "2px 9px", "border-radius": "999px", "font-weight": "600" }
}, Ig = {
  key: 0,
  "data-sp-test": "cal-empty",
  style: { padding: "16px 8px", "text-align": "center", "font-size": "12px", "line-height": "1.6", color: "#94a3b8" }
}, Rg = {
  key: 1,
  "data-sp-test": "cal-events",
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Og = ["data-message-id", "data-kind", "title"], jg = { style: { flex: "1", "min-width": "0" } }, Dg = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, Pg = { style: { "font-size": "12px", "font-weight": "700", color: "#1f2937", "overflow-wrap": "anywhere" } }, Lg = {
  key: 0,
  style: { "font-size": "10.5px", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Fg = { style: { "margin-left": "auto", flex: "none", "font-size": "10.5px", color: "#94a3b8", "white-space": "nowrap" } }, Hg = { style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.6", color: "#475569", "overflow-wrap": "anywhere" } }, Bg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ new Date(), n = /* @__PURE__ */ le(t.getFullYear()), o = /* @__PURE__ */ le(t.getMonth() + 1), s = /* @__PURE__ */ le(Fs(t)), r = /* @__PURE__ */ le("all"), i = [
      { value: "all", label: "全部", dot: "#5b7cfa" },
      { value: "private", label: "私聊", dot: "#f472b6" },
      { value: "group", label: "群聊", dot: "#34d399" }
    ], a = H(
      () => {
        var g, w;
        return gg((w = (g = C.state) == null ? void 0 : g.modules) == null ? void 0 : w.messages, {
          today: /* @__PURE__ */ new Date(),
          viewYear: n.value,
          viewMonth: o.value,
          selectedDate: s.value,
          kind: r.value
        });
      }
    );
    function c(g) {
      let w = n.value, x = o.value + g;
      x < 1 && (x = 12, w -= 1), x > 12 && (x = 1, w += 1), n.value = w, o.value = x, s.value = xg(w, x, /* @__PURE__ */ new Date());
    }
    function f(g) {
      s.value = g.date;
      const w = mg(g.date);
      w && (w.year !== n.value || w.month !== o.value) && (n.value = w.year, o.value = w.month);
    }
    function d(g) {
      const w = r.value === g;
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
    function p(g) {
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
      return g.isSelected ? {
        ...w,
        background: "#5b7cfa",
        color: "#ffffff",
        fontWeight: "700",
        boxShadow: "0 3px 9px rgba(91,124,250,.35)"
      } : g.inMonth ? g.isToday ? { ...w, color: "#4f6ef0", fontWeight: "700", border: "1px solid #bcd0ff", background: "#f3f7ff" } : { ...w, color: "#334155", fontWeight: "500" } : { ...w, color: "#cbd5e1", fontWeight: "400" };
    }
    const h = {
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
    function m(g) {
      return {
        flex: "0 0 auto",
        marginTop: "1px",
        padding: "2px 7px",
        borderRadius: "999px",
        background: g === "private" ? "#fce7f3" : "#d1fae5",
        color: g === "private" ? "#be185d" : "#047857",
        fontSize: "10px",
        fontWeight: "700",
        lineHeight: "1.5",
        whiteSpace: "nowrap"
      };
    }
    return (g, w) => (y(), b("div", yg, [
      l("div", bg, [
        l("div", vg, [
          (y(), b(P, null, se(i, (x) => l("button", {
            key: x.value,
            type: "button",
            "data-sp-test": "cal-chip-" + x.value,
            "aria-pressed": r.value === x.value,
            style: ye(d(x.value)),
            onClick: (_) => r.value = x.value
          }, [
            l("span", {
              "aria-hidden": "true",
              style: ye({ width: "8px", height: "8px", borderRadius: "50%", background: x.dot, display: "inline-block" })
            }, null, 4),
            Ge(" " + k(x.label), 1)
          ], 12, wg)), 64))
        ]),
        l("section", _g, [
          l("div", kg, [
            l("button", {
              type: "button",
              "data-sp-test": "cal-prev",
              "aria-label": "上个月",
              title: "上个月",
              style: h,
              onClick: w[0] || (w[0] = (x) => c(-1))
            }, "‹"),
            l("div", $g, k(a.value.monthLabel), 1),
            l("button", {
              type: "button",
              "data-sp-test": "cal-next",
              "aria-label": "下个月",
              title: "下个月",
              style: h,
              onClick: w[1] || (w[1] = (x) => c(1))
            }, "›")
          ]),
          l("div", Sg, [
            (y(!0), b(P, null, se(a.value.weekdayLabels, (x) => (y(), b("div", {
              key: x,
              style: { "text-align": "center", "font-size": "11px", color: "#8b93a1", padding: "3px 0" }
            }, k(x), 1))), 128))
          ]),
          (y(!0), b(P, null, se(a.value.weeks, (x) => (y(), b("div", {
            key: x.key,
            style: { display: "grid", "grid-template-columns": "repeat(7,1fr)", gap: "2px 0" }
          }, [
            (y(!0), b(P, null, se(x.days, (_) => (y(), b("button", {
              key: _.date,
              type: "button",
              "data-sp-test": "cal-cell-" + _.date,
              "data-in-month": _.inMonth,
              "aria-label": _.date + (_.count > 0 ? "，" + _.count + " 条手机消息" : ""),
              "aria-pressed": _.isSelected,
              title: _.date + (_.count > 0 ? " · " + _.count + " 条手机消息" : ""),
              style: ye(p(_)),
              onClick: (A) => f(_)
            }, [
              l("span", null, k(_.day), 1),
              _.count > 0 ? (y(), b("span", {
                key: 0,
                "data-sp-test": "cal-mark",
                style: ye({
                  display: "block",
                  marginTop: "1px",
                  minWidth: "14px",
                  height: "13px",
                  borderRadius: "7px",
                  background: _.isSelected ? "rgba(255,255,255,.92)" : "#5b7cfa",
                  color: _.isSelected ? "#4f6ef0" : "#ffffff",
                  fontSize: "9px",
                  fontWeight: "700",
                  lineHeight: "13px",
                  padding: "0 3px",
                  boxSizing: "border-box"
                })
              }, k(_.count), 5)) : (y(), b("span", Ag))
            ], 12, Cg))), 128))
          ]))), 128)),
          l("div", Eg, "本月共 " + k(a.value.monthMessageCount) + " 条手机消息", 1)
        ]),
        l("section", Mg, [
          l("div", Tg, [
            l("h3", zg, k(a.value.selectedTitle), 1),
            l("span", Ng, k(a.value.selectedTotal) + " 条", 1)
          ]),
          a.value.selectedItems.length === 0 ? (y(), b("div", Ig, " 这一天没有" + k(r.value === "all" ? "" : r.value === "private" ? "私聊" : "群聊") + "手机消息 ", 1)) : (y(), b("div", Rg, [
            (y(!0), b(P, null, se(a.value.selectedItems, (x) => (y(), b("article", {
              key: x.id,
              "data-sp-test": "cal-event",
              "data-message-id": x.id,
              "data-kind": x.kind,
              title: x.fullText,
              style: { display: "flex", "align-items": "flex-start", gap: "8px", padding: "9px 10px", "border-radius": "12px", background: "#f8fafc", border: "1px solid #eef1f6" }
            }, [
              l("span", {
                style: ye(m(x.kind))
              }, k(x.kindLabel), 5),
              l("div", jg, [
                l("div", Dg, [
                  l("span", Pg, k(x.conversationName), 1),
                  x.sender && x.sender !== x.conversationName ? (y(), b("span", Lg, "· " + k(x.sender), 1)) : Y("", !0),
                  l("span", Fg, k(x.time), 1)
                ]),
                l("div", Hg, k(x.summary), 1)
              ])
            ], 8, Og))), 128))
          ]))
        ]),
        w[2] || (w[2] = l("p", { style: { margin: "0 3px", "font-size": "10.5px", "line-height": "1.65", color: "#98a0ad" } }, " 聊天日历：按手机消息总账的发送日期聚合，有消息的日期带蓝色数字标记。AI 日程/事件格式尚未定义，本版不显示日程；点日期可查看当天记录。 ", -1))
      ])
    ]));
  }
}), Vg = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Bg
}, Ug = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, qg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Ug, [...n[0] || (n[0] = [
      Be('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Yg = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: qg
}, Kg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Wg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Kg, [...n[0] || (n[0] = [
      Be('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Gg = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: Wg
}, wi = 72;
function Hs(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Jg(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ut(e, t) {
  for (const n of t) {
    const o = Jg(e[n]);
    if (o) return o;
  }
  return "";
}
function et(e) {
  return String(e).padStart(2, "0");
}
function Xg(e) {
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
function Qg(e) {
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
function Zg(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function e1(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${et(t.getMonth() + 1)}-${et(t.getDate())} ${et(t.getHours())}:${et(t.getMinutes())}` : "";
}
function t1(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function _i(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > wi ? `${n.slice(0, wi).join("")}…` : t, fullText: t };
}
function n1(e, t) {
  if (typeof e == "string") {
    const { summary: _, fullText: A } = _i(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: _,
      fullText: A,
      unread: !1,
      kind: "all",
      sortMs: 0,
      order: t
    };
  }
  if (!Hs(e)) return null;
  const n = Ut(e, ["id", "messageId", "msgId"]), o = Ut(e, ["kind", "conversationKind", "type"]), s = o === "group" ? "群聊" : o === "private" ? "私聊" : "", r = o === "group" ? "group" : o === "private" ? "private" : "all", i = Ut(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", a = Ut(e, ["sender", "senderName", "nickname", "speaker", "from"]), c = Ut(e, ["text", "content", "body", "message", "raw"]), f = Xg(n), d = Ut(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), p = Ut(e, ["time", "sentTime"]), h = Zg(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let m = 0;
  d && (m = Qg(d)), !m && h && (m = h), !m && f && (m = f.timeMs);
  let g = "";
  if (d) {
    const _ = d.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(_)) {
      const S = p || (f == null ? void 0 : f.time) || t1(d);
      g = S ? `${_} ${S}` : d;
    } else
      g = p && d !== p ? `${d} ${p}` : d;
  } else f ? g = `${f.dateTime.slice(0, 10)} ${p || f.time}` : h ? g = e1(h) : p && (g = p);
  g || (g = "时间未知");
  const { summary: w, fullText: x } = _i(c);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: s,
    conversation: i,
    sender: a,
    timeLabel: g,
    summary: w,
    fullText: x,
    unread: e.unread === !0,
    kind: r,
    sortMs: m,
    order: t
  };
}
function o1(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Hs(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Hs(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function s1(e, t = 50, n = {}) {
  const { list: o, readable: s } = o1(e), r = o.length, i = typeof n.query == "string" ? n.query.trim().toLowerCase() : "", a = n.kind === "private" || n.kind === "group" ? n.kind : "all", c = n.unreadOnly === !0, f = i !== "" || a !== "all" || c;
  if (!s || r === 0) return { total: r, matched: 0, rows: [], hasMore: !1, readable: s, filtered: f };
  const d = [];
  for (let g = 0; g < o.length; g++) {
    const w = n1(o[g], g);
    w && d.push(w);
  }
  const p = d.filter((g) => !(a !== "all" && g.kind !== a || c && !g.unread || i !== "" && ![g.id, g.conversation, g.sender, g.fullText, g.summary].join(`
`).toLowerCase().includes(i)));
  p.sort((g, w) => g.sortMs !== w.sortMs ? w.sortMs - g.sortMs : w.order - g.order);
  const h = Number.isFinite(t) && t > 0 ? Math.floor(t) : 50, m = p.slice(0, h).map((g) => ({
    key: g.key,
    id: g.id,
    kindLabel: g.kindLabel,
    conversation: g.conversation,
    sender: g.sender,
    timeLabel: g.timeLabel,
    summary: g.summary,
    fullText: g.fullText,
    unread: g.unread
  }));
  return {
    total: r,
    matched: p.length,
    rows: m,
    hasMore: p.length > h,
    readable: !0,
    filtered: f
  };
}
const r1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, i1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, a1 = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, l1 = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, c1 = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, f1 = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, d1 = {
  key: 0,
  role: "alert",
  "data-sp-test": "delete-error",
  style: { "margin-top": "4px", padding: "5px 9px", "border-radius": "9px", background: "#fef2f2", color: "#b91c1c", "font-size": "11px", "line-height": "1.5" }
}, p1 = {
  "data-sp-test": "mm-filters",
  style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, u1 = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, h1 = ["data-sp-test", "aria-pressed", "onClick"], g1 = { style: { "margin-left": "auto", display: "inline-flex", "align-items": "center", gap: "4px", "font-size": "11px", "line-height": "1.6", color: "#64748b", cursor: "pointer" } }, m1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, x1 = { "data-sp-test": "mm-count" }, y1 = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, b1 = {
  style: { "font-size": "26px", "line-height": "1.2" },
  "aria-hidden": "true"
}, v1 = { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, w1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, _1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, k1 = ["title"], $1 = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, S1 = {
  key: 1,
  "data-sp-test": "mm-unread-tag",
  style: { flex: "0 0 auto", padding: "2px 6px", "border-radius": "999px", background: "#fee2e2", color: "#dc2626", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }
}, C1 = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, A1 = {
  key: 2,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, E1 = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, M1 = ["data-message-id", "aria-label", "title", "onClick"], T1 = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, z1 = {
  key: 0,
  "data-sp-test": "delete-hint",
  style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "padding-top": "4px", "border-top": "1px dashed #fecaca", "font-size": "10.5px", "line-height": "1.5", color: "#b45309" }
}, N1 = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, I1 = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, R1 = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ le(""), n = /* @__PURE__ */ le("all"), o = /* @__PURE__ */ le(!1), s = [
      { value: "all", label: "全部" },
      { value: "private", label: "私聊" },
      { value: "group", label: "群聊" }
    ], r = H(
      () => {
        var w, x;
        return s1((x = (w = C.state) == null ? void 0 : w.modules) == null ? void 0 : x.messages, 50, {
          query: t.value,
          kind: n.value,
          unreadOnly: o.value
        });
      }
    );
    function i() {
      t.value = "", n.value = "all", o.value = !1;
    }
    function a(w) {
      return {
        padding: "3px 11px",
        borderRadius: "999px",
        border: w ? "1px solid #6366f1" : "1px solid #e2e8f0",
        background: w ? "#6366f1" : "#ffffff",
        color: w ? "#ffffff" : "#64748b",
        fontSize: "11px",
        fontWeight: "600",
        lineHeight: "1.6",
        cursor: "pointer",
        fontFamily: "inherit"
      };
    }
    const c = /* @__PURE__ */ le(null), f = /* @__PURE__ */ le(null);
    function d(w) {
      if (!w.id) return;
      if (f.value = null, c.value !== w.id) {
        c.value = w.id;
        return;
      }
      const x = gp(w.id);
      c.value = null, x.ok || (f.value = x.error ?? "删除失败，请稍后重试。");
    }
    function p() {
      c.value = null;
    }
    function h(w) {
      const x = c.value === w.id;
      return {
        flex: "0 0 auto",
        marginLeft: "2px",
        padding: "3px 9px",
        borderRadius: "9px",
        border: x ? "1px solid #ef4444" : "1px solid #e2e8f0",
        background: x ? "#ef4444" : "#ffffff",
        color: x ? "#ffffff" : "#64748b",
        fontSize: "10.5px",
        fontWeight: "600",
        lineHeight: "1.5",
        cursor: "pointer",
        whiteSpace: "nowrap"
      };
    }
    const m = H(() => {
      const w = r.value;
      return w.total === 0 ? "" : w.filtered ? `筛选后匹配 ${w.matched} 条，显示 ${w.rows.length} 条（总账 ${w.total} 条）` : w.rows.length === w.total ? "按时间倒序显示全部记录" : w.hasMore ? `按时间倒序显示最近 ${w.rows.length} 条` : `按时间倒序显示 ${w.rows.length} 条可读记录`;
    });
    function g(w) {
      return w === "群聊" ? "background:#ecfdf5;color:#047857;" : w === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (w, x) => (y(), b("div", r1, [
      l("div", i1, [
        r.value.readable && r.value.total > 0 ? (y(), b(P, { key: 0 }, [
          l("section", a1, [
            x[3] || (x[3] = l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "可删除")
            ], -1)),
            l("div", l1, [
              l("span", c1, k(r.value.total), 1),
              x[2] || (x[2] = l("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            l("div", f1, k(m.value), 1),
            x[4] || (x[4] = l("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 点记录右侧「删除」再点「确认删除」可从手机总账移除这条；不会改动酒馆聊天正文，刷新/重扫也不会再出现。 ", -1)),
            f.value ? (y(), b("div", d1, " ⚠️ " + k(f.value), 1)) : Y("", !0)
          ]),
          l("div", p1, [
            _o(l("input", {
              "onUpdate:modelValue": x[0] || (x[0] = (_) => t.value = _),
              type: "search",
              "data-sp-test": "mm-search",
              "aria-label": "搜索消息",
              placeholder: "搜索：内容 / 会话 / 发言人 / 编号",
              style: { width: "100%", "box-sizing": "border-box", padding: "8px 12px", border: "1px solid #e2e8f0", "border-radius": "10px", background: "#f8fafc", color: "#0f172a", "font-size": "12.5px", "line-height": "1.5", outline: "none", "font-family": "inherit" }
            }, null, 512), [
              [Xa, t.value]
            ]),
            l("div", u1, [
              (y(), b(P, null, se(s, (_) => l("button", {
                key: _.value,
                type: "button",
                "data-sp-test": "mm-kind-" + _.value,
                "aria-pressed": n.value === _.value,
                style: ye(a(n.value === _.value)),
                onClick: (A) => n.value = _.value
              }, k(_.label), 13, h1)), 64)),
              l("label", g1, [
                _o(l("input", {
                  "onUpdate:modelValue": x[1] || (x[1] = (_) => o.value = _),
                  type: "checkbox",
                  "data-sp-test": "mm-unread-only",
                  style: { margin: "0", "accent-color": "#6366f1" }
                }, null, 512), [
                  [id, o.value]
                ]),
                x[5] || (x[5] = Ge(" 只看未读 ", -1))
              ]),
              r.value.filtered ? (y(), b("button", {
                key: 0,
                type: "button",
                "data-sp-test": "mm-clear",
                style: { padding: "3px 9px", border: "1px solid #e2e8f0", "border-radius": "999px", background: "#fff", color: "#64748b", "font-size": "11px", "font-weight": "600", "line-height": "1.6", cursor: "pointer", "font-family": "inherit" },
                onClick: i
              }, "清除筛选")) : Y("", !0)
            ])
          ]),
          l("div", m1, [
            x[6] || (x[6] = l("span", null, "最近消息", -1)),
            l("span", x1, k(r.value.filtered ? "匹配 " + r.value.matched + " · 显示 " + r.value.rows.length + " / 总账 " + r.value.total : "显示 " + r.value.rows.length + " / " + r.value.total) + " 条", 1)
          ]),
          r.value.rows.length === 0 ? (y(), b("div", y1, [
            l("span", b1, k(r.value.filtered ? "🔎" : "🗂️"), 1),
            l("div", v1, k(r.value.filtered ? "没有符合条件的消息" : "暂无可读记录"), 1),
            l("div", w1, k(r.value.filtered ? "换个关键词或筛选条件试试；搜索范围为内容、会话名、发言人和消息编号。" : "记录格式无法识别时不会显示，也不会被本页修改。"), 1),
            r.value.filtered ? (y(), b("button", {
              key: 0,
              type: "button",
              "data-sp-test": "mm-clear-empty",
              style: { "margin-top": "2px", padding: "5px 14px", border: "none", "border-radius": "10px", background: "#6366f1", color: "#fff", "font-size": "12px", "font-weight": "600", cursor: "pointer", "font-family": "inherit" },
              onClick: i
            }, "清除筛选，查看全部")) : Y("", !0)
          ])) : (y(), b("div", _1, [
            (y(!0), b(P, null, se(r.value.rows, (_) => (y(), b("article", {
              key: _.key,
              title: _.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              l("div", $1, [
                _.kindLabel ? (y(), b("span", {
                  key: 0,
                  style: ye([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, g(_.kindLabel)])
                }, k(_.kindLabel), 5)) : Y("", !0),
                _.unread ? (y(), b("span", S1, "未读")) : Y("", !0),
                l("span", C1, k(_.conversation), 1),
                _.sender && _.sender !== _.conversation ? (y(), b("span", A1, "· " + k(_.sender), 1)) : Y("", !0),
                l("span", E1, k(_.timeLabel), 1),
                _.id ? (y(), b("button", {
                  key: 3,
                  type: "button",
                  "data-sp-test": "delete-message",
                  "data-message-id": _.id,
                  "aria-label": (c.value === _.id ? "确认删除消息 " : "删除消息 ") + _.id,
                  title: c.value === _.id ? "再点一次确认删除（只删手机总账，不影响酒馆聊天）" : "从手机消息总账删除这条",
                  style: ye(h(_)),
                  onClick: (A) => d(_)
                }, k(c.value === _.id ? "确认删除" : "删除"), 13, M1)) : Y("", !0)
              ]),
              l("div", T1, k(_.summary), 1),
              c.value === _.id ? (y(), b("div", z1, [
                x[7] || (x[7] = l("span", null, "再点一次「确认删除」：只删手机总账，酒馆聊天正文不动，刷新/重扫不会复活。", -1)),
                l("button", {
                  type: "button",
                  "data-sp-test": "delete-cancel",
                  style: { flex: "0 0 auto", padding: "2px 8px", border: "1px solid #e2e8f0", "border-radius": "8px", background: "#fff", color: "#64748b", "font-size": "10.5px", cursor: "pointer" },
                  onClick: p
                }, "取消")
              ])) : Y("", !0)
            ], 8, k1))), 128))
          ])),
          x[8] || (x[8] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。删除只影响手机总账。 ", -1))
        ], 64)) : r.value.readable ? (y(), b("div", I1, [...x[10] || (x[10] = [
          l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          l("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。收到并保存消息后会自动出现。 ", -1)
        ])])) : (y(), b("div", N1, [...x[9] || (x[9] = [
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
}), O1 = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: R1
}, bl = 1200, Ro = 20, Bs = 40, j1 = "…";
function Lt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Rt(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const D1 = /^[0-9A-F]{18}$/;
function Vs(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function vl(e) {
  if (!e) return [];
  const t = e.modules;
  if (!Lt(t)) return [];
  const n = t.messages;
  return !Lt(n) || !Array.isArray(n.records) ? [] : n.records;
}
function P1(e) {
  if (!Lt(e)) return null;
  const t = Rt(e.id);
  if (!t || !D1.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const o = Rt(e.conversationName) ?? "", s = Rt(e.sender) ?? o, r = Rt(e.time) ?? "", i = typeof e.text == "string" ? e.text : "";
  return r === "" || i.trim() === "" ? null : { id: t, kind: n, conversationName: o, sender: s, time: r, text: i };
}
function wr(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.contacts;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Lt(r)) continue;
    const i = Rt(r.nickname) ?? Rt(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function _r(e) {
  var s;
  const t = (s = e == null ? void 0 : e.profile) == null ? void 0 : s.groups;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const r of t) {
    if (!Lt(r)) continue;
    const i = Rt(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function wl(e, t = Ro) {
  const n = vl(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = P1(i);
    a !== null && o.set(a.id, a);
  }
  if (o.size === 0) return [];
  const s = [...o.values()].sort((i, a) => i.id < a.id ? -1 : i.id > a.id ? 1 : 0), r = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return s.slice(Math.max(s.length - r, 0));
}
function _l(e) {
  const t = e == null ? void 0 : e.modules;
  if (!Lt(t)) return;
  const n = t.prompts;
  if (!Lt(n)) return;
  const o = n.referenceLimit;
  return typeof o == "number" && Number.isFinite(o) && o > 0 ? Math.floor(o) : void 0;
}
function L1(e) {
  var s, r;
  if (!e) return "none";
  const t = ((r = (s = e.settings) == null ? void 0 : s.enabledModules) == null ? void 0 : r.prompts) !== !1 ? "on" : "off", n = vl(e);
  let o = "";
  for (let i = n.length - 1; i >= 0; i -= 1) {
    const a = n[i], c = Lt(a) ? Rt(a.id) : void 0;
    if (c) {
      o = c;
      break;
    }
  }
  return [
    t,
    n.length,
    o,
    String(_l(e) ?? ""),
    wr(e).join("|"),
    _r(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function F1(e, t = Bs) {
  const n = Vs(t, Bs, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const s = Array.from(o);
  return s.length <= n ? o : s.slice(0, n).join("") + j1;
}
function ki(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const s = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${s} 等 ${t.length} 个` : `${e}：${s}`;
}
function H1(e, t) {
  const n = F1(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const B1 = [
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
function hs(e, t, n, o) {
  const s = wr(e), r = _r(e), i = [B1, ""];
  return i.push(ki("可用私聊对象（网名）", s, n)), i.push(ki("可用群聊", r, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function kl(e, t = {}) {
  const n = Vs(t.maxChars, bl, 200, 2e4), o = Vs(t.summaryChars, Bs, 1, 500), s = t.referenceLimit ?? Ro, r = typeof s == "number" && Number.isFinite(s) ? Math.floor(s) : Ro, i = wr(e), a = _r(e), f = wl(e, r).map((g) => H1(g, o));
  let d = i.length, p = a.length, h = f.slice(), m = hs(e, h, d, p);
  for (; m.length > n && h.length > 0; )
    h = h.slice(1), m = hs(e, h, d, p);
  for (const g of [0.5, 0.25, 0]) {
    if (m.length <= n) break;
    d = Math.floor(i.length * g), p = Math.floor(a.length * g), m = hs(e, h, d, p);
  }
  return m.length > n && (m = m.slice(0, n)), m;
}
const Oo = "smallphone", V1 = {
  IN_CHAT: 1
}, U1 = {
  SYSTEM: 0
}, Us = V1.IN_CHAT, qs = 4, Ys = U1.SYSTEM, Ks = !1;
function q1() {
  var t, n, o;
  return ((o = (n = (t = C.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function $l() {
  return _l(C.state);
}
let $i = !1;
function Qo() {
  try {
    const t = Ft();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function Y1() {
  return Qo() !== null;
}
let Xt = "", pn = Oo;
function Sl(e, t, n) {
  const o = q1(), s = {
    ...n,
    referenceLimit: n.referenceLimit ?? $l()
  }, r = o ? kl(C.state, s) : "";
  return r === "" ? Xt === "" ? !1 : (e(t, "", Us, qs, Ks, Ys), Xt = "", !0) : r === Xt ? !1 : (e(t, r, Us, qs, Ks, Ys), Xt = r, !0);
}
let Fn = null, Cl = [], Ws = {};
function Al(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : Oo;
  Ws = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, pn = t, El();
  const n = Qo();
  if (n === null)
    return $i || ($i = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Gs;
  const o = () => {
    try {
      Sl(n, pn, Ws);
    } catch (s) {
      console.warn("[小手机] 刷新提示词注入失败：", s);
    }
  };
  try {
    Fn = Xe(
      () => L1(C.state),
      () => o(),
      { flush: "post" }
    );
  } catch (s) {
    Fn = null, console.warn("[小手机] 无法监听提示词状态变化：", s);
  }
  if (gr())
    for (const s of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        Cl.push(tn(s, () => o()));
      } catch {
      }
  return o(), Gs;
}
function K1() {
  const e = Qo();
  if (e !== null)
    try {
      Sl(e, pn, Ws);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function El() {
  if (Fn !== null) {
    try {
      Fn();
    } catch {
    }
    Fn = null;
  }
  for (const e of Cl.splice(0))
    try {
      e();
    } catch {
    }
}
function Gs() {
  El();
  const e = Qo();
  if (e === null) {
    Xt = "", pn = Oo;
    return;
  }
  try {
    Xt !== "" && e(pn, "", Us, qs, Ks, Ys);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    Xt = "", pn = Oo;
  }
}
const W1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, G1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, J1 = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, X1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Q1 = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, Z1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, em = ["aria-pressed", "disabled"], tm = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, nm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, om = { style: { "font-weight": "400", color: "#94a3b8" } }, sm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, rm = { style: { "font-weight": "400", color: "#94a3b8" } }, im = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, am = { style: { display: "flex", gap: "8px" } }, lm = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, cm = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, Si = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", Ci = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", gs = "font-size:12px;font-weight:600;color:#0f172a;", fm = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = H(() => $l() ?? Ro), n = H(() => kl(C.state, { referenceLimit: t.value })), o = H(() => wl(C.state, t.value).length), s = bl, r = H(() => n.value.length), i = H(() => r.value >= s), a = H(() => {
      var h, m, g;
      return ((g = (m = (h = C.state) == null ? void 0 : h.settings) == null ? void 0 : m.enabledModules) == null ? void 0 : g.prompts) !== !1;
    }), c = /* @__PURE__ */ le(!0), f = /* @__PURE__ */ le("idle");
    qo(() => {
      c.value = Y1(), Al();
    });
    function d() {
      const h = C.state;
      h && (!h.settings || typeof h.settings != "object" || ((!h.settings.enabledModules || typeof h.settings.enabledModules != "object") && (h.settings.enabledModules = {}), h.settings.enabledModules.prompts = !a.value, mn(), K1()));
    }
    async function p() {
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
    return Xe(f, (h) => {
      h !== "idle" && setTimeout(() => {
        f.value === h && (f.value = "idle");
      }, 2e3);
    }), (h, m) => (y(), b("div", W1, [
      l("div", G1, [
        l("section", J1, [
          l("div", X1, [
            m[0] || (m[0] = l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            l("span", Q1, k(a.value ? "已开启" : "已关闭"), 1)
          ]),
          l("div", Z1, [
            m[1] || (m[1] = l("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              l("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              l("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            l("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !re(C).state,
              style: ye([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: d
            }, [
              l("span", {
                style: ye([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, em)
          ]),
          c.value ? Y("", !0) : (y(), b("div", tm, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        l("section", { style: Si }, [
          l("div", { style: Ci }, "当前提示词"),
          l("div", nm, [
            m[2] || (m[2] = l("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            l("span", { style: gs }, [
              Ge(k(o.value) + " 条", 1),
              l("span", om, "（上限 " + k(t.value) + "）", 1)
            ])
          ]),
          l("div", sm, [
            m[3] || (m[3] = l("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            l("span", {
              style: ye(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : gs)
            }, [
              Ge(k(r.value) + " 字符", 1),
              l("span", rm, "（上限 " + k(re(s)) + "）", 1)
            ], 4)
          ]),
          l("div", im, [
            m[4] || (m[4] = l("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            l("span", { style: gs }, k(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        l("div", am, [
          l("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: p
          }, k(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (y(), b("div", lm, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : Y("", !0),
        l("section", { style: Si }, [
          l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            l("span", { style: Ci }, "提示词预览"),
            m[5] || (m[5] = l("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          l("pre", cm, k(n.value), 1),
          m[6] || (m[6] = l("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        m[7] || (m[7] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), dm = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: fm
}, Ai = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function Ml(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Et(e) {
  return typeof e == "string" ? e.trim() : "";
}
function pm(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function Tl(e) {
  return Ai[pm(e) % Ai.length];
}
function zl(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function um(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function Ei(e) {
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
function Mi(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function hm(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!Ml(o)) continue;
    const s = Et(o.id) || `contact-${n + 1}`, r = Et(o.nickname), i = Et(o.name), a = r || i || "未命名联系人", c = um(o.roleCode), f = [];
    i && i !== a && f.push(i), c && f.push(`角色码 ${c}`), t.push({
      key: `c-${n}-${s}`,
      id: s,
      displayName: a,
      meta: f.join(" · "),
      avatar: Et(o.avatar),
      initial: zl(a),
      tint: Tl(s || a)
    });
  }
  return t;
}
function gm(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!Ml(o)) continue;
    const s = Et(o.id) || `group-${n + 1}`, r = Et(o.name) || "未命名群聊", i = Ei(o.mainMembers).map(Mi), a = Ei(o.otherMembers).map(Mi);
    t.push({
      key: `g-${n}-${s}`,
      id: s,
      name: r,
      description: Et(o.description),
      members: [...i, ...a],
      avatar: Et(o.avatar),
      initial: zl(r),
      tint: Tl(`group:${s || r}`)
    });
  }
  return t;
}
const mm = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, xm = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, ym = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, bm = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, vm = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, wm = ["src"], _m = { style: { "min-width": "0", flex: "1 1 auto" } }, km = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, $m = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Sm = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Cm = ["aria-pressed", "aria-label", "onClick"], Am = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, Em = ["src", "onError"], Mm = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Tm = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, zm = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Nm = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Im = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Rm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Om = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, jm = { style: { display: "flex", "align-items": "center", gap: "10px" } }, Dm = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, Pm = ["src", "onError"], Lm = { style: { "min-width": "0", flex: "1 1 auto" } }, Fm = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Hm = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, Bm = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, Vm = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Um = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, qm = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = H(() => {
      var d, p;
      return hm((p = (d = C.state) == null ? void 0 : d.profile) == null ? void 0 : p.contacts);
    }), n = H(() => {
      var d, p;
      return gm((p = (d = C.state) == null ? void 0 : d.profile) == null ? void 0 : p.groups);
    }), o = H(() => C.state !== null), s = /* @__PURE__ */ le({}), r = /* @__PURE__ */ le(null), i = H(() => t.value.find((d) => d.key === r.value) ?? null);
    function a(d) {
      s.value[d] || (s.value = { ...s.value, [d]: !0 });
    }
    function c(d) {
      r.value = d.key;
    }
    function f() {
      r.value = null;
    }
    return Xe(t, (d) => {
      r.value && !d.some((p) => p.key === r.value) && (r.value = null);
    }), (d, p) => (y(), b("div", mm, [
      l("div", xm, [
        l("div", ym, [
          p[1] || (p[1] = l("span", null, "角色卡联系人", -1)),
          l("span", null, "联系人 " + k(t.value.length) + " · 群聊 " + k(n.value.length), 1)
        ]),
        i.value ? (y(), b("section", bm, [
          l("span", vm, [
            i.value.avatar && !s.value[i.value.key] ? (y(), b("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: p[0] || (p[0] = (h) => a(i.value.key))
            }, null, 40, wm)) : (y(), b("span", {
              key: 1,
              style: ye([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, k(i.value.initial), 5))
          ]),
          l("div", _m, [
            p[2] || (p[2] = l("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            l("div", km, k(i.value.displayName), 1),
            p[3] || (p[3] = l("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          l("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : Y("", !0),
        l("div", $m, [
          p[4] || (p[4] = l("span", null, "联系人", -1)),
          l("span", null, k(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (y(), b("div", Sm, [
          (y(!0), b(P, null, se(t.value, (h) => (y(), b("button", {
            key: h.key,
            type: "button",
            "aria-pressed": r.value === h.key,
            "aria-label": `${h.displayName}：查看通话提示`,
            style: ye([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === h.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (m) => c(h)
          }, [
            l("span", Am, [
              h.avatar && !s.value[h.key] ? (y(), b("img", {
                key: 0,
                src: h.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (m) => a(h.key)
              }, null, 40, Em)) : (y(), b("span", {
                key: 1,
                style: ye([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, k(h.initial), 5))
            ]),
            l("span", Mm, [
              l("span", Tm, k(h.displayName), 1),
              h.meta ? (y(), b("span", zm, k(h.meta), 1)) : Y("", !0)
            ]),
            p[5] || (p[5] = l("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, Cm))), 128))
        ])) : (y(), b("div", Nm, [
          p[6] || (p[6] = l("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          p[7] || (p[7] = l("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          l("div", Im, k(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        l("div", Rm, [
          p[8] || (p[8] = l("span", null, "群聊", -1)),
          l("span", null, k(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (y(), b("div", Om, [
          (y(!0), b(P, null, se(n.value, (h) => (y(), b("article", {
            key: h.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            l("div", jm, [
              l("span", Dm, [
                h.avatar && !s.value[h.key] ? (y(), b("img", {
                  key: 0,
                  src: h.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (m) => a(h.key)
                }, null, 40, Pm)) : (y(), b("span", {
                  key: 1,
                  style: ye([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, k(h.initial), 5))
              ]),
              l("div", Lm, [
                l("div", Fm, k(h.name), 1),
                h.description ? (y(), b("div", Hm, k(h.description), 1)) : Y("", !0)
              ]),
              p[9] || (p[9] = l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            h.members.length > 0 ? (y(), b("div", Bm, [
              p[10] || (p[10] = l("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              Ge(" " + k(h.members.join("、")), 1)
            ])) : Y("", !0)
          ]))), 128))
        ])) : (y(), b("div", Vm, [
          p[11] || (p[11] = l("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          p[12] || (p[12] = l("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          l("div", Um, k(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        p[13] || (p[13] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), Ym = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: qm
}, Km = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Wm = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Km, [...n[0] || (n[0] = [
      Be('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Gm = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: Wm
}, Jm = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Xm = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (y(), b("div", Jm, [...n[0] || (n[0] = [
      Be('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Qm = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: Xm
}, Zm = "0.1.1", ex = {
  version: Zm
}, Ti = ex.version;
function He(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e) ? e : {};
}
function Wt(e) {
  return Array.isArray(e) ? e : [];
}
function ue(e, t = "") {
  return typeof e == "string" ? e : t;
}
function Nl(e) {
  const t = Number(e);
  return !Number.isInteger(t) || t < 0 || t > 255 ? "--" : t.toString(16).toUpperCase().padStart(2, "0");
}
function tx(e) {
  const t = He(He(He(e).profile).user), n = Nl(t.roleCode ?? 0);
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
function nx(e) {
  const t = Wt(He(He(e).profile).contacts), n = [];
  for (const o of t) {
    const s = He(o), r = ue(s.name), i = ue(s.nickname);
    !r && !i || n.push({
      id: ue(s.id),
      name: r,
      nickname: i,
      roleLabel: Nl(s.roleCode),
      avatar: ue(s.avatar)
    });
  }
  return n;
}
function ox(e) {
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
function sx(e) {
  const t = He(He(e).assets), n = Wt(t.randomAvatars).filter((a) => typeof a == "string" && a !== "").map((a, c) => ({ url: a, label: `随机头像 ${c + 1}` })), o = Wt(t.backgrounds).filter((a) => typeof a == "string" && a !== "").map((a, c) => ({ url: a, label: `背景 ${c + 1}` })), s = Wt(t.fonts).map((a) => He(a)).filter((a) => ue(a.name) !== "" || ue(a.url) !== "").map((a) => ({ name: ue(a.name) || "未命名字体", url: ue(a.url) })), r = Wt(t.music).map((a) => He(a)).filter((a) => ue(a.title) !== "" || ue(a.url) !== "").map((a) => ({ title: ue(a.title) || "未命名曲目", artist: ue(a.artist), url: ue(a.url) })), i = Wt(t.stickers).map((a) => He(a)).filter((a) => ue(a.name) !== "" || ue(a.url) !== "").map((a) => ({ name: ue(a.name) || "未命名表情", url: ue(a.url) }));
  return { avatars: n, backgrounds: o, fonts: s, music: r, stickers: i };
}
const rx = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, ix = { class: "old-header settings-header" }, ax = { class: "settings-scroll" }, lx = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, cx = { class: "settings-card" }, fx = ["data-stat-key", "data-sp-test", "aria-expanded", "aria-label", "onClick"], dx = { class: "settings-row-text" }, px = { class: "settings-row-title" }, ux = { class: "settings-row-sub" }, hx = ["data-sp-test"], gx = ["data-field"], mx = { class: "settings-kv-label" }, xx = { class: "settings-kv-value" }, yx = { class: "settings-detail-subtitle" }, bx = {
  key: 0,
  class: "settings-empty-line"
}, vx = ["src"], wx = { class: "settings-contact-main" }, _x = { class: "settings-contact-name" }, kx = { class: "settings-contact-sub" }, $x = ["title"], Sx = { class: "settings-detail-subtitle" }, Cx = {
  key: 1,
  class: "settings-empty-line"
}, Ax = ["src"], Ex = { class: "settings-contact-main" }, Mx = { class: "settings-contact-name" }, Tx = { class: "settings-contact-sub" }, zx = { class: "settings-detail-subtitle" }, Nx = {
  key: 0,
  class: "settings-empty-line"
}, Ix = {
  key: 1,
  class: "settings-thumb-grid"
}, Rx = { class: "settings-thumb" }, Ox = ["src", "alt", "title"], jx = { class: "settings-detail-subtitle" }, Dx = {
  key: 2,
  class: "settings-empty-line"
}, Px = {
  key: 3,
  class: "settings-thumb-grid"
}, Lx = { class: "settings-thumb" }, Fx = ["src", "alt", "title"], Hx = { class: "settings-detail-subtitle" }, Bx = {
  key: 4,
  class: "settings-empty-line"
}, Vx = { class: "settings-kv-label" }, Ux = { class: "settings-kv-value" }, qx = {
  key: 0,
  style: { "margin-left": "6px", color: "#4f6ef0", "font-size": "10.5px" }
}, Yx = {
  key: 0,
  class: "settings-empty-line"
}, Kx = { class: "settings-music-index" }, Wx = { class: "settings-contact-main" }, Gx = { class: "settings-music-title" }, Jx = { class: "settings-music-artist" }, Xx = {
  key: 0,
  class: "settings-empty-line"
}, Qx = {
  key: 1,
  class: "settings-sticker-grid"
}, Zx = ["title"], e0 = ["src", "alt"], t0 = { class: "settings-thumb-name" }, n0 = {
  class: "settings-section",
  "aria-label": "模块开关"
}, o0 = { class: "settings-section-title" }, s0 = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, r0 = ["data-module-id"], i0 = { class: "settings-row-text" }, a0 = { class: "settings-row-title" }, l0 = { class: "toggle-switch" }, c0 = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], f0 = { class: "settings-footer" }, d0 = ["data-version"], p0 = /* @__PURE__ */ be({
  __name: "SettingsApp",
  setup(e) {
    const t = H(
      () => {
        var x, _;
        return ((_ = (x = C.state) == null ? void 0 : x.settings) == null ? void 0 : _.enabledModules) ?? {};
      }
    ), n = H(
      () => Pn.filter((x) => t.value[x.id] !== !1).length
    ), o = H(() => {
      var S;
      const x = (S = C.state) == null ? void 0 : S.profile.user;
      if (!x) return "未读取到用户数据";
      const _ = typeof x.nickname == "string" ? x.nickname.trim() : "", A = typeof x.name == "string" ? x.name.trim() : "";
      return `当前用户：${_ || A || "我"}${x.font ? " · 字体 " + x.font : ""}`;
    }), s = H(() => {
      const x = C.state, _ = (x == null ? void 0 : x.profile.contacts.length) ?? 0, A = (x == null ? void 0 : x.profile.groups.length) ?? 0;
      return {
        profileRows: [
          { key: "user", icon: "👤", tone: "pink", title: "用户数据", sub: o.value },
          { key: "characters", icon: "👥", tone: "orange", title: "角色数据", sub: `联系人 ${_} 个 · 群聊 ${A} 个` },
          { key: "library", icon: "🖼️", tone: "yellow", title: "头像背景库", sub: `随机头像 ${(x == null ? void 0 : x.assets.randomAvatars.length) ?? 0} 个 · 背景 ${(x == null ? void 0 : x.assets.backgrounds.length) ?? 0} 张 · 字体 ${(x == null ? void 0 : x.assets.fonts.length) ?? 0} 个` },
          { key: "music", icon: "🎵", tone: "green", title: "音乐库", sub: `共 ${(x == null ? void 0 : x.assets.music.length) ?? 0} 首歌曲` },
          { key: "stickers", icon: "😊", tone: "cyan", title: "表情包库", sub: `共 ${(x == null ? void 0 : x.assets.stickers.length) ?? 0} 个表情` }
        ]
      };
    }), r = /* @__PURE__ */ le(null);
    function i(x) {
      const _ = x;
      r.value = r.value === _ ? null : _;
    }
    const a = H(() => tx(C.state)), c = H(() => nx(C.state)), f = H(() => ox(C.state)), d = H(() => sx(C.state)), p = ["#f78fa7", "#7da2f5", "#f6b56b", "#71cfa4", "#b39df5", "#66c2e6"];
    function h(x) {
      let _ = 0;
      for (const A of x) _ = _ * 31 + A.codePointAt(0) >>> 0;
      return p[_ % p.length];
    }
    function m(x) {
      return Array.from(x.trim())[0] ?? "?";
    }
    function g(x) {
      return t.value[x] !== !1;
    }
    function w(x, _) {
      const A = C.state;
      if (!A) return;
      const S = _.target, B = (S == null ? void 0 : S.checked) ?? !1;
      (!A.settings || typeof A.settings != "object") && (A.settings = { enabledModules: {} }), (!A.settings.enabledModules || typeof A.settings.enabledModules != "object") && (A.settings.enabledModules = {}), A.settings.enabledModules[x] = B, mn();
    }
    return (x, _) => (y(), b("div", rx, [
      l("header", ix, [
        l("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "settings-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: _[0] || (_[0] = //@ts-ignore
          (...A) => re(xn) && re(xn)(...A))
        }, [..._[1] || (_[1] = [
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
        _[2] || (_[2] = l("h1", { class: "header-title" }, "设置", -1)),
        _[3] || (_[3] = l("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ]),
      l("div", ax, [
        l("section", lx, [
          l("div", cx, [
            (y(!0), b(P, null, se(s.value.profileRows, (A) => (y(), b(P, {
              key: A.key
            }, [
              l("button", {
                type: "button",
                class: Ce(["settings-row settings-row--btn", { "settings-row--expanded": r.value === A.key }]),
                "data-stat-key": A.key,
                "data-sp-test": "settings-row-" + A.key,
                "aria-expanded": r.value === A.key,
                "aria-label": "查看" + A.title + "详情",
                onClick: (S) => i(A.key)
              }, [
                l("span", {
                  class: Ce(["settings-row-icon", "settings-row-icon--" + A.tone]),
                  "aria-hidden": "true"
                }, k(A.icon), 3),
                l("span", dx, [
                  l("span", px, k(A.title), 1),
                  l("span", ux, k(A.sub), 1)
                ]),
                _[4] || (_[4] = l("span", {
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
              ], 10, fx),
              r.value === A.key ? (y(), b("div", {
                key: 0,
                class: "settings-detail",
                "data-sp-test": "settings-detail-" + A.key
              }, [
                A.key === "user" ? (y(!0), b(P, { key: 0 }, se(a.value, (S) => (y(), b("div", {
                  key: S.key,
                  class: "settings-kv",
                  "data-field": S.key
                }, [
                  l("span", mx, k(S.label), 1),
                  l("span", xx, k(S.value), 1)
                ], 8, gx))), 128)) : A.key === "characters" ? (y(), b(P, { key: 1 }, [
                  l("div", yx, "联系人（" + k(c.value.length) + "）", 1),
                  c.value.length === 0 ? (y(), b("p", bx, "角色卡里没有联系人信息。")) : Y("", !0),
                  (y(!0), b(P, null, se(c.value, (S) => (y(), b("div", {
                    key: "c-" + S.id + S.nickname,
                    class: "settings-contact",
                    "data-sp-test": "settings-contact"
                  }, [
                    l("span", {
                      class: "settings-mini-avatar",
                      style: ye({ background: h(S.nickname || S.name) })
                    }, [
                      S.avatar ? (y(), b("img", {
                        key: 0,
                        src: S.avatar,
                        alt: "",
                        loading: "lazy",
                        draggable: "false"
                      }, null, 8, vx)) : (y(), b(P, { key: 1 }, [
                        Ge(k(m(S.nickname || S.name)), 1)
                      ], 64))
                    ], 4),
                    l("span", wx, [
                      l("span", _x, k(S.nickname || S.name), 1),
                      l("span", kx, k(S.name || "—") + k(S.id ? " · 内部ID " + S.id : ""), 1)
                    ]),
                    l("span", {
                      class: "settings-role",
                      title: "角色码 " + S.roleLabel
                    }, "角色码 " + k(S.roleLabel), 9, $x)
                  ]))), 128)),
                  l("div", Sx, "群聊（" + k(f.value.length) + "）", 1),
                  f.value.length === 0 ? (y(), b("p", Cx, "角色卡里没有群聊信息。")) : Y("", !0),
                  (y(!0), b(P, null, se(f.value, (S) => (y(), b("div", {
                    key: "g-" + S.id + S.name,
                    class: "settings-contact",
                    "data-sp-test": "settings-group"
                  }, [
                    l("span", {
                      class: "settings-mini-avatar",
                      style: ye({ background: h(S.name) })
                    }, [
                      S.avatar ? (y(), b("img", {
                        key: 0,
                        src: S.avatar,
                        alt: "",
                        loading: "lazy",
                        draggable: "false"
                      }, null, 8, Ax)) : (y(), b(P, { key: 1 }, [
                        Ge(k(m(S.name)), 1)
                      ], 64))
                    ], 4),
                    l("span", Ex, [
                      l("span", Mx, k(S.name), 1),
                      l("span", Tx, k(S.membersLabel), 1)
                    ])
                  ]))), 128))
                ], 64)) : A.key === "library" ? (y(), b(P, { key: 2 }, [
                  l("div", zx, "随机头像（" + k(d.value.avatars.length) + "）", 1),
                  d.value.avatars.length === 0 ? (y(), b("p", Nx, "暂无随机头像。")) : (y(), b("div", Ix, [
                    (y(!0), b(P, null, se(d.value.avatars, (S, B) => (y(), b("figure", {
                      key: "a-" + B + S.url,
                      class: "settings-thumb-figure",
                      style: { margin: "0", "min-width": "0" }
                    }, [
                      l("div", Rx, [
                        l("img", {
                          src: S.url,
                          alt: S.label,
                          title: S.label + " · " + S.url,
                          loading: "lazy",
                          draggable: "false"
                        }, null, 8, Ox)
                      ])
                    ]))), 128))
                  ])),
                  l("div", jx, "背景（" + k(d.value.backgrounds.length) + "）", 1),
                  d.value.backgrounds.length === 0 ? (y(), b("p", Dx, "暂无背景。")) : (y(), b("div", Px, [
                    (y(!0), b(P, null, se(d.value.backgrounds, (S, B) => (y(), b("figure", {
                      key: "b-" + B + S.url,
                      class: "settings-thumb-figure",
                      style: { margin: "0", "min-width": "0" }
                    }, [
                      l("div", Lx, [
                        l("img", {
                          src: S.url,
                          alt: S.label,
                          title: S.label + " · " + S.url,
                          loading: "lazy",
                          draggable: "false"
                        }, null, 8, Fx)
                      ])
                    ]))), 128))
                  ])),
                  l("div", Hx, "字体（" + k(d.value.fonts.length) + "）", 1),
                  d.value.fonts.length === 0 ? (y(), b("p", Bx, "暂无字体。")) : Y("", !0),
                  (y(!0), b(P, null, se(d.value.fonts, (S, B) => {
                    var Q;
                    return y(), b("div", {
                      key: "f-" + B + S.name,
                      class: "settings-kv"
                    }, [
                      l("span", Vx, k(B + 1) + ".", 1),
                      l("span", Ux, [
                        Ge(k(S.name), 1),
                        ((Q = re(C).state) == null ? void 0 : Q.profile.user.font) === S.name ? (y(), b("span", qx, "（当前使用）")) : Y("", !0)
                      ])
                    ]);
                  }), 128))
                ], 64)) : A.key === "music" ? (y(), b(P, { key: 3 }, [
                  d.value.music.length === 0 ? (y(), b("p", Yx, "音乐库是空的。")) : Y("", !0),
                  (y(!0), b(P, null, se(d.value.music, (S, B) => (y(), b("div", {
                    key: "m-" + B + S.title,
                    class: "settings-music-row",
                    "data-sp-test": "settings-music-row"
                  }, [
                    l("span", Kx, k(B + 1), 1),
                    l("span", Wx, [
                      l("span", Gx, k(S.title), 1),
                      l("span", Jx, k(S.artist || "未知歌手"), 1)
                    ])
                  ]))), 128))
                ], 64)) : A.key === "stickers" ? (y(), b(P, { key: 4 }, [
                  d.value.stickers.length === 0 ? (y(), b("p", Xx, "表情包库是空的。")) : (y(), b("div", Qx, [
                    (y(!0), b(P, null, se(d.value.stickers, (S, B) => (y(), b("span", {
                      key: "s-" + B + S.name + S.url,
                      class: "settings-sticker",
                      title: S.name,
                      "data-sp-test": "settings-sticker"
                    }, [
                      l("img", {
                        src: S.url,
                        alt: S.name,
                        loading: "lazy",
                        draggable: "false"
                      }, null, 8, e0),
                      l("span", t0, k(S.name), 1)
                    ], 8, Zx))), 128))
                  ]))
                ], 64)) : Y("", !0)
              ], 8, hx)) : Y("", !0)
            ], 64))), 128))
          ]),
          _[5] || (_[5] = l("p", { class: "settings-tip" }, "点上面几行可查看角色卡内置素材明细（只读，不在这里修改）；素材来自角色卡自带数据。", -1))
        ]),
        l("section", n0, [
          l("h3", o0, [
            _[6] || (_[6] = Ge("模块开关 ", -1)),
            l("small", null, "已开启 " + k(n.value) + " / " + k(re(Pn).length), 1)
          ]),
          l("div", s0, [
            (y(!0), b(P, null, se(re(Pn), (A) => (y(), b("label", {
              key: A.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": A.id
            }, [
              l("span", {
                class: Ce(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + A.order % 5]),
                "aria-hidden": "true"
              }, k(A.icon), 3),
              l("span", i0, [
                l("span", a0, k(A.title), 1),
                _[7] || (_[7] = l("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              l("span", l0, [
                l("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + A.id,
                  "data-module-id": A.id,
                  checked: g(A.id),
                  "aria-label": "在首页显示" + A.title,
                  onChange: (S) => w(A.id, S)
                }, null, 40, c0),
                _[8] || (_[8] = l("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  l("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, r0))), 128))
          ]),
          _[9] || (_[9] = l("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        l("footer", f0, [
          l("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": re(Ti)
          }, "小手机 " + k(re(Ti)), 9, d0),
          _[10] || (_[10] = l("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), u0 = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: p0,
  chrome: "none"
}, zi = {
  messages: lh,
  forum: dh,
  dynamic: hh,
  map: Rh,
  music: ng,
  live: rg,
  camera: lg,
  calendar: Vg,
  diary: Yg,
  utility: Gg,
  "message-manager": O1,
  prompts: dm,
  phone: Ym,
  email: Gm,
  browser: Qm,
  settings: u0
};
function Ni(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function h0(e, t) {
  if (Ni(t)) {
    const n = t;
    return Ni(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => Of("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const Il = Pn.map((e) => {
  var t;
  return {
    ...e,
    component: h0(e.id, zi[e.id]),
    chrome: (t = zi[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), g0 = ["width", "height"], m0 = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, x0 = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, y0 = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, b0 = {
  key: 16,
  x: "4",
  y: "4",
  width: "16",
  height: "16",
  rx: "4"
}, Ii = /* @__PURE__ */ be({
  __name: "AppIcon",
  props: {
    id: {},
    size: {}
  },
  setup(e) {
    const t = e, n = H(() => t.size ?? 26);
    return (o, s) => (y(), b("svg", {
      class: "sp-app-svg",
      width: n.value,
      height: n.value,
      viewBox: "0 0 24 24",
      fill: "currentColor",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      e.id === "messages" ? (y(), b(P, { key: 0 }, [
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
      ], 64)) : e.id === "forum" ? (y(), b(P, { key: 1 }, [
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
      ], 64)) : e.id === "dynamic" ? (y(), b(P, { key: 2 }, [
        s[8] || (s[8] = l("circle", {
          cx: "6",
          cy: "17.6",
          r: "2"
        }, null, -1)),
        s[9] || (s[9] = l("path", { d: "M4 10.6a9.4 9.4 0 0 1 9.4 9.4h-2.7A6.7 6.7 0 0 0 4 13.3z" }, null, -1)),
        s[10] || (s[10] = l("path", { d: "M4 4.8C13 4.8 19.6 11 19.8 19.6h-2.7C16.8 12.4 11.5 7.5 4 7.5z" }, null, -1))
      ], 64)) : e.id === "map" ? (y(), b("path", m0)) : e.id === "music" ? (y(), b("path", x0)) : e.id === "live" ? (y(), b(P, { key: 5 }, [
        s[11] || (s[11] = l("rect", {
          x: "2",
          y: "6",
          width: "13.4",
          height: "12",
          rx: "2.6"
        }, null, -1)),
        s[12] || (s[12] = l("path", { d: "M16.2 10.2 22 7v10l-5.8-3.2z" }, null, -1))
      ], 64)) : e.id === "camera" ? (y(), b(P, { key: 6 }, [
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
      ], 64)) : e.id === "calendar" ? (y(), b(P, { key: 7 }, [
        s[16] || (s[16] = Be('<rect x="3" y="4.6" width="18" height="16.4" rx="2.4"></rect><path d="M7 2.4v4.2M17 2.4v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"></path><rect x="5.6" y="7.4" width="12.8" height="3.1" rx="1" fill="rgba(0,0,0,.32)"></rect><g fill="rgba(0,0,0,.32)"><rect x="6.4" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="15" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="6.4" y="16.1" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="16.1" width="2.6" height="2.4" rx=".5"></rect></g>', 4))
      ], 64)) : e.id === "diary" ? (y(), b(P, { key: 8 }, [
        s[17] || (s[17] = Be('<path d="M5 3.2h12.2A1.8 1.8 0 0 1 19 5v15.8H6.8A1.8 1.8 0 0 1 5 19z"></path><path d="M3.8 4.4h1.6v16h-1.6z" fill="rgba(0,0,0,.28)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.1" y="7.6" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="10.7" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="13.8" width="5.6" height="1.4" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "utility" ? (y(), b(P, { key: 9 }, [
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
      ], 64)) : e.id === "message-manager" ? (y(), b(P, { key: 10 }, [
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
      ], 64)) : e.id === "prompts" ? (y(), b(P, { key: 11 }, [
        s[25] || (s[25] = Be('<path d="M6 2.6h8.1l4.9 4.9v13.9H6z"></path><path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.6" y="11.2" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="14.4" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "phone" ? (y(), b("path", y0)) : e.id === "email" ? (y(), b(P, { key: 13 }, [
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
      ], 64)) : e.id === "browser" ? (y(), b(P, { key: 14 }, [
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
      ], 64)) : e.id === "settings" ? (y(), b(P, { key: 15 }, [
        s[31] || (s[31] = l("path", { d: "M10.3 2.3h3.4l.6 2.5c.5.15.95.35 1.4.6l2.35-1.05 2.4 2.4-1.05 2.35c.25.45.45.9.6 1.4l2.5.6v3.4l-2.5.6c-.15.5-.35.95-.6 1.4l1.05 2.35-2.4 2.4-2.35-1.05c-.45.25-.9.45-1.4.6l-.6 2.5h-3.4l-.6-2.5c-.5-.15-.95-.35-1.4-.6l-2.35 1.05-2.4-2.4 1.05-2.35c-.25-.45-.45-.9-.6-1.4l-2.5-.6v-3.4l2.5-.6c.15-.5.35-.95.6-1.4L4.15 6.75l2.4-2.4 2.35 1.05c.45-.25.9-.45 1.4-.6z" }, null, -1)),
        s[32] || (s[32] = l("circle", {
          cx: "12",
          cy: "12",
          r: "3.4",
          fill: "rgba(0,0,0,.34)"
        }, null, -1))
      ], 64)) : (y(), b("rect", b0))
    ], 8, g0));
  }
});
function Rl() {
  const e = /* @__PURE__ */ le(/* @__PURE__ */ new Date());
  let t = null;
  return qo(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), Xn(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function Ol(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const v0 = { class: "home-scroll" }, w0 = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, _0 = { class: "home-widget home-widget--clock" }, k0 = { class: "widget-clock-time" }, $0 = { class: "widget-clock-date" }, S0 = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, C0 = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], A0 = { class: "app-icon" }, E0 = ["aria-label"], M0 = { class: "app-title sp-app-title" }, T0 = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, z0 = { class: "home-bottom" }, N0 = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, I0 = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], R0 = { class: "app-icon" }, O0 = ["aria-label"], j0 = { class: "app-title sp-app-title" }, D0 = /* @__PURE__ */ be({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = Rl(), o = H(() => Ol(n.value)), s = H(() => {
      const h = n.value;
      return `${h.getFullYear()}年${h.getMonth() + 1}月${h.getDate()}日`;
    }), r = H(() => {
      var m, g;
      const h = ((g = (m = C.state) == null ? void 0 : m.settings) == null ? void 0 : g.enabledModules) ?? {};
      return [...Il].filter((w) => h[w.id] !== !1).sort((w, x) => w.order - x.order);
    }), i = H(() => r.value.filter((h) => !t.includes(h.id))), a = H(() => r.value.filter((h) => t.includes(h.id))), c = H(() => {
      var h, m, g;
      return ((g = (m = (h = C.state) == null ? void 0 : h.settings) == null ? void 0 : m.enabledModules) == null ? void 0 : g.settings) === !1;
    }), f = H(() => {
      var g, w;
      const h = (g = C.state) == null ? void 0 : g.modules, m = (w = h == null ? void 0 : h.messages) == null ? void 0 : w.records;
      return Array.isArray(m) ? m.filter((x) => x && typeof x == "object" && x.unread === !0).length : 0;
    }), d = H(() => {
      var h, m;
      return ((m = (h = C.state) == null ? void 0 : h.profile.user) == null ? void 0 : m.phoneBg) ?? "";
    }), p = H(
      () => d.value ? { backgroundImage: `url("${d.value.replace(/"/g, "%22")}")` } : {}
    );
    return (h, m) => (y(), b("div", {
      class: Ce(["home-screen sp-home", { "home-screen--wallpaper": d.value !== "" }]),
      "data-sp-test": "home",
      style: ye(p.value)
    }, [
      l("div", v0, [
        l("div", w0, [
          l("div", _0, [
            l("div", k0, k(o.value), 1),
            l("div", $0, k(s.value), 1)
          ]),
          m[2] || (m[2] = l("div", { class: "home-widget home-widget--weather" }, [
            l("div", { class: "widget-weather-temp" }, "20°C"),
            l("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (y(), b("div", S0, [
          (y(!0), b(P, null, se(i.value, (g) => (y(), b("button", {
            key: g.id,
            type: "button",
            role: "listitem",
            class: "app-item",
            "data-sp-test": "module-" + g.id,
            "data-module-id": g.id,
            "aria-label": "打开" + g.title,
            title: "打开" + g.title,
            onClick: (w) => re(ao)(g.id)
          }, [
            l("span", A0, [
              ke(Ii, {
                id: g.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            g.id === "messages" && f.value > 0 ? (y(), b("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, k(f.value > 99 ? "99+" : f.value), 9, E0)) : Y("", !0),
            l("span", M0, k(g.title), 1)
          ], 8, C0))), 128))
        ])) : (y(), b("div", T0, [
          m[3] || (m[3] = l("div", {
            class: "sp-home-empty-icon",
            "aria-hidden": "true"
          }, "🫥", -1)),
          m[4] || (m[4] = l("p", { class: "sp-home-empty-title" }, "所有应用都已关闭", -1)),
          m[5] || (m[5] = l("p", { class: "sp-home-empty-hint" }, "点下方按钮重新打开设置，就能把应用一个个开回来。", -1)),
          l("button", {
            type: "button",
            class: "home-restore-btn",
            "data-sp-test": "restore-settings",
            "aria-label": "重新打开设置",
            onClick: m[0] || (m[0] = (g) => re(ao)("settings"))
          }, "重新打开设置")
        ]))
      ]),
      l("div", z0, [
        c.value ? (y(), b("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: m[1] || (m[1] = (g) => re(ao)("settings"))
        }, "⚙ 重新打开设置")) : Y("", !0),
        a.value.length > 0 ? (y(), b("nav", N0, [
          (y(!0), b(P, null, se(a.value, (g) => (y(), b("button", {
            key: g.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + g.id,
            "data-module-id": g.id,
            "aria-label": "打开" + g.title,
            title: "打开" + g.title,
            onClick: (w) => re(ao)(g.id)
          }, [
            l("span", R0, [
              ke(Ii, {
                id: g.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            g.id === "messages" && f.value > 0 ? (y(), b("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, k(f.value > 99 ? "99+" : f.value), 9, O0)) : Y("", !0),
            l("span", j0, k(g.title), 1)
          ], 8, I0))), 128))
        ])) : Y("", !0),
        m[6] || (m[6] = l("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), P0 = ["data-module-id"], L0 = {
  key: 0,
  class: "old-header module-header"
}, F0 = { class: "header-title sp-module-title-text" }, H0 = ["data-module-id"], B0 = /* @__PURE__ */ be({
  __name: "ModuleHost",
  props: {
    module: {}
  },
  setup(e) {
    return (t, n) => (y(), b("div", {
      class: Ce(["sp-module module-view", { "module-view--own": e.module.chrome === "none" }]),
      "data-module-id": e.module.id,
      "data-sp-test": "module-view"
    }, [
      e.module.chrome !== "none" ? (y(), b("header", L0, [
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
        l("h1", F0, k(e.module.title), 1),
        n[2] || (n[2] = l("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : Y("", !0),
      l("div", {
        class: Ce(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (y(), Pt(Yc(e.module.component), {
          key: e.module.id
        }))
      ], 10, H0)
    ], 10, P0));
  }
}), V0 = { class: "phone-container" }, U0 = { class: "phone-frame" }, q0 = { class: "phone-screen sp-screen" }, Y0 = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, K0 = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, W0 = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, G0 = { class: "sp-banner-text" }, J0 = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, X0 = { class: "sp-banner-text" }, Q0 = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, Z0 = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, ey = /* @__PURE__ */ be({
  __name: "PhoneShell",
  setup(e) {
    const t = Rl(), n = H(() => Ol(t.value)), o = H(() => {
      if (!C.state) return null;
      const h = C.activeModule;
      return h ? Il.find((m) => m.id === h) ?? null : null;
    }), s = H(() => {
      var h;
      return ((h = o.value) == null ? void 0 : h.chrome) === "none";
    }), r = /* @__PURE__ */ le(0), i = /* @__PURE__ */ le(0);
    let a = null;
    function c(h) {
      a = { x: h.clientX, y: h.clientY, baseX: r.value, baseY: i.value }, window.addEventListener("pointermove", f), window.addEventListener("pointerup", d, { once: !0 }), h.preventDefault();
    }
    function f(h) {
      a && (r.value = a.baseX + (h.clientX - a.x), i.value = a.baseY + (h.clientY - a.y));
    }
    function d() {
      a = null, window.removeEventListener("pointermove", f);
    }
    Xn(() => {
      window.removeEventListener("pointermove", f), window.removeEventListener("pointerup", d);
    });
    const p = H(() => ({
      transform: `translate(${r.value}px, ${i.value}px)`
    }));
    return (h, m) => (y(), b("div", {
      class: "phone-wrapper sp-phone",
      "data-sp-test": "phone",
      role: "dialog",
      "aria-label": "小手机",
      style: ye(p.value)
    }, [
      l("div", V0, [
        l("div", U0, [
          m[6] || (m[6] = l("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            l("span", { class: "phone-speaker" }),
            l("span", { class: "phone-camera" })
          ], -1)),
          l("div", q0, [
            l("header", Y0, [
              l("span", K0, k(n.value), 1),
              m[1] || (m[1] = Be('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            re(C).error ? (y(), b("div", W0, [
              m[2] || (m[2] = l("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              l("span", G0, k(re(C).error), 1)
            ])) : Y("", !0),
            re(C).saveError ? (y(), b("div", J0, [
              m[3] || (m[3] = l("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              l("span", X0, "保存失败：" + k(re(C).saveError), 1)
            ])) : Y("", !0),
            l("div", {
              class: Ce(["sp-body", { "sp-body--own-chrome": s.value }])
            }, [
              o.value ? (y(), Pt(B0, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : re(C).state ? (y(), Pt(D0, { key: 1 })) : re(C).ready ? (y(), b("div", Z0, [...m[5] || (m[5] = [
                l("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                l("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (y(), b("div", Q0, [...m[4] || (m[4] = [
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
        onClick: m[0] || (m[0] = //@ts-ignore
        (...g) => re(li) && re(li)(...g))
      }, [...m[7] || (m[7] = [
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
        onPointerdown: c
      }, [...m[8] || (m[8] = [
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
}), ty = /* @__PURE__ */ be({
  __name: "App",
  setup(e) {
    return Xe(
      () => C.state,
      (t, n) => {
        t !== n && dl();
      }
    ), (t, n) => re(C).visible ? (y(), Pt(ey, { key: 0 })) : (y(), Pt(Op, { key: 1 }));
  }
}), ny = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.sp-fab-badge{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff3b30;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #b41e1466}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-badge{position:absolute;top:-4px;left:calc(50% + 13px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 1px 4px #b41e1466;pointer-events:none;z-index:2}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .conv-unread-badge{position:absolute;right:12px;bottom:12px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#5b7cfa;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #4664e659}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-status--sent{color:#1f9d55}.phone-wrapper .msg-recall{margin-top:4px;padding:1px 9px;border:1px solid rgba(91,124,250,.45);border-radius:9px;background:#fffc;color:#4f6ef0;font-family:inherit;font-size:10px;line-height:1.55;cursor:pointer;transition:background .15s ease}.phone-wrapper .msg-recall:hover{background:#eef3ff}.phone-wrapper .msg-recall:active{transform:scale(.95)}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-status--sent{color:#15803d}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .settings-row--btn{width:100%;border:none;border-bottom:1px solid #f1f3f7;border-radius:0;background:none;font-family:inherit;text-align:left;cursor:pointer;color:inherit}.phone-wrapper .settings-row--btn:last-child{border-bottom:none}.phone-wrapper .settings-row--btn:hover .settings-row-title{color:#4f6ef0}.phone-wrapper .settings-row--btn:active{background:#fafbff}.phone-wrapper .settings-row-chevron{flex:none;display:inline-flex;color:#b6c0d4;transition:transform .18s ease,color .18s ease}.phone-wrapper .settings-row--btn[aria-expanded=true] .settings-row-chevron{transform:rotate(90deg);color:#5b7cfa}.phone-wrapper .settings-detail{padding:2px 0 12px;border-bottom:1px solid #f1f3f7;font-size:12px;color:#4b5563;animation:sp-detail-in .18s ease}@keyframes sp-detail-in{0%{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}.phone-wrapper .settings-kv{display:flex;gap:10px;padding:4px 0;line-height:1.55}.phone-wrapper .settings-kv-label{flex:none;width:72px;color:#94a3b8;font-size:11px;padding-top:1px}.phone-wrapper .settings-kv-value{flex:1;min-width:0;color:#334155;font-size:11.5px;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .settings-detail-subtitle{margin:8px 0 2px;font-size:11px;font-weight:700;color:#64748b;letter-spacing:.3px}.phone-wrapper .settings-detail-subtitle:first-child{margin-top:0}.phone-wrapper .settings-contact{display:flex;align-items:center;gap:9px;padding:6px 0}.phone-wrapper .settings-mini-avatar{width:32px;height:32px;border-radius:10px;flex:none;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;color:#fff;font-size:13px;font-weight:700}.phone-wrapper .settings-mini-avatar img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .settings-contact-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.phone-wrapper .settings-contact-name{font-size:12.5px;font-weight:600;color:#1f2937;overflow-wrap:anywhere}.phone-wrapper .settings-contact-sub{font-size:10.5px;color:#8b93a1;line-height:1.5;overflow-wrap:anywhere}.phone-wrapper .settings-role{flex:none;font-size:10px;font-weight:700;color:#4f6ef0;background:#eef3ff;border-radius:6px;padding:2px 6px;white-space:nowrap}.phone-wrapper .settings-thumb-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px}.phone-wrapper .settings-thumb{border-radius:10px;overflow:hidden;background:#eef2f8;aspect-ratio:1 / 1}.phone-wrapper .settings-thumb img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .settings-music-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed #eef1f6}.phone-wrapper .settings-music-row:last-child{border-bottom:none}.phone-wrapper .settings-music-index{flex:none;width:20px;text-align:right;color:#b0b8c6;font-size:10.5px}.phone-wrapper .settings-music-title{font-size:12px;font-weight:600;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-music-artist{font-size:10.5px;color:#8b93a1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-height:210px;overflow-y:auto;padding:2px 2px 0;scrollbar-width:thin}.phone-wrapper .settings-sticker{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}.phone-wrapper .settings-sticker img{width:58px;height:58px;object-fit:cover;border-radius:8px;background:#eef2f8;display:block}.phone-wrapper .settings-thumb-name{width:100%;font-size:9.5px;color:#64748b;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-empty-line{margin:0;padding:6px 0;font-size:11px;color:#98a0ad}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', oy = "phone_chat_custom_css", Js = "smallphone-legacy-font", Xs = "smallphone-legacy-chat-css", Ri = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let xo = "", yo = "", jl = [];
function sy() {
  var i;
  if (typeof document > "u") return;
  const e = C.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, s = (o == null ? void 0 : o.url) ?? "";
  let r = document.getElementById(Js);
  if (s === "") {
    r && r.remove(), xo = "", document.documentElement.style.setProperty("--phone-user-font", Ri);
    return;
  }
  (xo !== s || r === null) && (r == null || r.remove(), r = document.createElement("link"), r.id = Js, r.rel = "stylesheet", r.href = s, r.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(r), xo = s), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${Ri}`);
}
function ry() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(oy);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(Xs);
  if (e.trim() === "") {
    t && t.remove(), yo = "";
    return;
  }
  yo === e && t || (t || (t = document.createElement("style"), t.id = Xs, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, yo = e);
}
function jo() {
  try {
    sy(), ry();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function Oi() {
  Qs(), jo();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      jl.push(tn(e, () => jo()));
    } catch {
    }
  return Qs;
}
function Qs() {
  var e, t;
  for (const n of jl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Js)) == null || e.remove(), (t = document.getElementById(Xs)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), xo = "", yo = "");
}
const ji = "smallphone-root", iy = 100, fn = globalThis;
let Qt = !1, Zs = null;
function ay(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function ly() {
  for (; !Qt; ) {
    if (gr()) return !0;
    await ay(iy);
  }
  return !1;
}
async function cy() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function kr() {
  if (Qt) return;
  Qt = !0, typeof window < "u" && window.removeEventListener("pagehide", Dl);
  const e = Zs;
  Zs = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  fn.__smallphone2Dispose === kr && delete fn.__smallphone2Dispose;
}
function Dl() {
  kr();
}
async function fy() {
  var p;
  if (await cy(), !await ly() || Qt || typeof document > "u" || !document.body) return;
  (p = document.getElementById(ji)) == null || p.remove();
  const t = document.createElement("div");
  t.id = ji, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = ny, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const s = fd(ty);
  s.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, s.mount(o);
  let r = null, i = null, a = null, c = null;
  const f = [], d = () => {
    if (Qt) return;
    const h = () => {
      var x;
      if (Qt) return;
      const m = Wn(), g = (m == null ? void 0 : m.avatar) ?? null, w = ((x = C.character) == null ? void 0 : x.avatar) ?? null;
      g !== w && rl(m).then(() => {
        Qt || Rs();
      }).catch((_) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", _);
      });
    };
    for (const m of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(tn(m, h));
      } catch (g) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${m}：`, g);
      }
    Rs(), r = vp();
    try {
      a = Al();
    } catch (m) {
      console.warn("[小手机] 安装提示词注入失败：", m);
    }
  };
  i = Np(), sl().then(() => {
    Oi(), jo(), c = Xe(
      () => {
        var h, m;
        return [C.state, (m = (h = C.state) == null ? void 0 : h.profile.user) == null ? void 0 : m.font];
      },
      () => jo(),
      { flush: "post" }
    ), d();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h);
    try {
      Oi();
    } catch {
    }
    d();
  }), Zs = () => {
    r == null || r(), r = null, i == null || i(), i = null, c == null || c(), c = null;
    try {
      Gs(), a = null;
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
      s.unmount();
    } catch (h) {
      console.warn("[小手机] 卸载 Vue 界面失败：", h);
    }
    try {
      Go();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    Dd();
    try {
      Qs();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var Di;
if (typeof document < "u" && typeof window < "u") {
  try {
    (Di = fn.__smallphone2Dispose) == null || Di.call(fn);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  fn.__smallphone2Dispose = kr, window.addEventListener("pagehide", Dl), fy();
}
