const an = globalThis;
typeof an.process > "u" ? an.process = { env: { NODE_ENV: "production" } } : an.process.env === void 0 ? an.process.env = { NODE_ENV: "production" } : an.process.env.NODE_ENV === void 0 && (an.process.env.NODE_ENV = "production");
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
}, Fi = () => !1, Po = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Fo = (e) => e.startsWith("onUpdate:"), Ae = Object.assign, tr = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Ll = Object.prototype.hasOwnProperty, ne = (e, t) => Ll.call(e, t), W = Array.isArray, Ot = (e) => bn(e) === "[object Map]", hn = (e) => bn(e) === "[object Set]", Ar = (e) => bn(e) === "[object Date]", X = (e) => typeof e == "function", we = (e) => typeof e == "string", yt = (e) => typeof e == "symbol", ce = (e) => e !== null && typeof e == "object", Li = (e) => (ce(e) || X(e)) && X(e.then) && X(e.catch), Hi = Object.prototype.toString, bn = (e) => Hi.call(e), Hl = (e) => bn(e).slice(8, -1), Bi = (e) => bn(e) === "[object Object]", nr = (e) => we(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, En = /* @__PURE__ */ er(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Bl = 1e4, Lo = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const s = t[o];
    return s !== void 0 ? s : (++n > Bl && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, Vl = /-\w/g, Fe = /* @__PURE__ */ Lo((e) => e.replace(Vl, (t) => t.slice(1).toUpperCase())), Ul = /\B([A-Z])/g, sn = /* @__PURE__ */ Lo(
  (e) => e.replace(Ul, "-$1").toLowerCase()
), Ho = /* @__PURE__ */ Lo((e) => e.charAt(0).toUpperCase() + e.slice(1)), Zo = /* @__PURE__ */ Lo((e) => e ? `on${Ho(e)}` : ""), mt = (e, t) => !Object.is(e, t), fo = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Vi = (e, t, n, o = !1) => {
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
const Bo = () => Er || (Er = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function ye(e) {
  if (W(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], s = we(o) ? Wl(o) : ye(o);
      if (s)
        for (const r in s)
          t[r] = s[r];
    }
    return t;
  } else if (we(e) || ce(e))
    return e;
}
const ql = /;(?![^(]*\))/g, Yl = /:([^]+)/, Kl = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Wl(e) {
  const t = {};
  return e.replace(Kl, (n) => n.startsWith("/*") ? "" : n).split(ql).forEach((n) => {
    if (n) {
      const o = n.split(Yl);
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
const Gl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Jl = /* @__PURE__ */ er(Gl);
function Ui(e) {
  return !!e || e === "";
}
function Xl(e, t, n) {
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
function Ql(e, t, n) {
  let o = Ot(e), s = Ot(t);
  if (o || s || (o = hn(e), s = hn(t), o || s))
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
  return o || s ? o && s ? e.getTime() === t.getTime() : !1 : (o = yt(e), s = yt(t), o || s ? e === t : (o = W(e), s = W(t), o || s ? o && s ? Tr(e, t, n, Xl) : !1 : (o = ce(e), s = ce(t), o || s ? !o || !s ? !1 : Tr(e, t, n, Ql) : String(e) === String(t))));
}
function qi(e, t) {
  return e.findIndex((n) => vn(n, t));
}
function zr(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? bn(e) : String(e);
}
const Yi = (e) => !!(e && e.__v_isRef === !0), S = (e) => we(e) ? e : e == null ? "" : W(e) || ce(e) && (e.toString === Hi || !X(e.toString)) ? Yi(e) ? S(e.value) : JSON.stringify(e, Ki, 2) : String(e), Ki = (e, t) => Yi(t) ? Ki(e, t.value) : Ot(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, s], r) => (n[es(o, r) + " =>"] = s, n),
    {}
  )
} : hn(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => es(n))
} : yt(t) ? es(t) : ce(t) && !W(t) && !Bi(t) ? String(t) : t, es = (e, t = "") => {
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
class Wi {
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
function Gi() {
  return Se;
}
function Zl(e, t = !1) {
  Se && (Se.active ? Se.cleanups.push(e) : e());
}
let me;
const ts = /* @__PURE__ */ new WeakSet();
class Ji {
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
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Qi(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Nr(this), Zi(this);
    const t = me, n = st;
    me = this, st = !0;
    try {
      return this.fn();
    } finally {
      ea(this), me = t, st = n, this.flags &= -3;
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
let Xi = 0, Mn, Tn;
function Qi(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = Tn, Tn = e;
    return;
  }
  e.next = Mn, Mn = e;
}
function sr() {
  Xi++;
}
function rr() {
  if (--Xi > 0)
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
function Zi(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function ea(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const s = o.prevDep;
    o.version === -1 ? (o === n && (n = s), ir(o), ec(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = s;
  }
  e.deps = t, e.depsTail = n;
}
function ms(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (ta(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function ta(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Hn) || (e.globalVersion = Hn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ms(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = me, o = st;
  me = e, st = !0;
  try {
    Zi(e);
    const s = e.fn(e._value);
    (t.version === 0 || mt(s, e._value)) && (e.flags |= 128, e._value = s, t.version++);
  } catch (s) {
    throw t.version++, s;
  } finally {
    me = n, st = o, ea(e), e.flags &= -3;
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
function ec(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let st = !0;
const na = [];
function bt() {
  na.push(st), st = !1;
}
function vt() {
  const e = na.pop();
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
class tc {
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
      n = this.activeLink = new tc(me, this), me.deps ? (n.prevDep = me.depsTail, me.depsTail.nextDep = n, me.depsTail = n) : me.deps = me.depsTail = n, oa(n);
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
function oa(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        oa(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const xs = /* @__PURE__ */ new WeakMap(), Zt = /* @__PURE__ */ Symbol(
  ""
), ys = /* @__PURE__ */ Symbol(
  ""
), gn = /* @__PURE__ */ Symbol(
  ""
);
function Ne(e, t, n) {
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
      const p = Number(o);
      i.forEach((h, d) => {
        (d === "length" || d === gn || !yt(d) && d >= p) && a(h);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), f && a(i.get(gn)), t) {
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
function ln(e) {
  const t = /* @__PURE__ */ ee(e);
  return t === e || (Ne(t, "iterate", gn), /* @__PURE__ */ Xe(e)) ? t : /* @__PURE__ */ rt(e) ? /* @__PURE__ */ Mt(e) ? t.map((n) => Dt(Ze(n))) : t.map(Dt) : t.map(Ze);
}
function Vo(e) {
  return Ne(e = /* @__PURE__ */ ee(e), "iterate", gn), e;
}
const nc = (e) => Dt(Ze(e));
function St(e) {
  return /* @__PURE__ */ rt(e) ? /* @__PURE__ */ Mt(e) ? nc : Dt : Ze;
}
const oc = {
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
  const o = Vo(e), s = o[t], r = s.call(o);
  if (o !== e && !/* @__PURE__ */ Xe(e)) {
    if (r[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(r));
      return i.next = () => Ir(r.next(), n), s !== sa[t] && Object.defineProperties(i, {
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
const sa = Array.prototype;
function kt(e, t, n, o, s, r) {
  const i = Vo(e), a = i !== e && !/* @__PURE__ */ Xe(e), c = i[t];
  if (c !== sa[t]) {
    const h = c.apply(e, r);
    return a ? Ze(h) : h;
  }
  let f = n;
  if (i !== e)
    if (a) {
      const h = St(e);
      f = function(d, u) {
        return n.call(this, h(d), u, e);
      };
    } else n.length > 2 && (f = function(h, d) {
      return n.call(this, h, d, e);
    });
  const p = c.call(i, f, o);
  return a && s ? s(p) : p;
}
function Rr(e, t, n, o) {
  const s = Vo(e), r = s !== e && !/* @__PURE__ */ Xe(e);
  let i = n, a = !1;
  if (s !== e)
    if (r) {
      const f = St(e);
      a = o.length === 0, i = function(p, h, d) {
        return a && (a = !1, p = f(p)), n.call(this, p, f(h), d, e);
      };
    } else n.length > 3 && (i = function(f, p, h) {
      return n.call(this, f, p, h, e);
    });
  const c = s[t](i, ...o);
  return a ? St(e)(c) : c;
}
function os(e, t, n) {
  const o = /* @__PURE__ */ ee(e);
  Ne(o, "iterate", gn);
  const s = o[t](...n);
  return (s === -1 || s === !1) && /* @__PURE__ */ fr(n[0]) ? (n[0] = /* @__PURE__ */ ee(n[0]), o[t](...n)) : s;
}
function kn(e, t, n = []) {
  bt(), sr();
  const o = (/* @__PURE__ */ ee(e))[t].apply(e, n);
  return rr(), vt(), o;
}
const sc = /* @__PURE__ */ er("__proto__,__v_isRef,__isVue"), ra = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(yt)
);
function rc(e) {
  yt(e) || (e = String(e));
  const t = /* @__PURE__ */ ee(this);
  return Ne(t, "has", e), t.hasOwnProperty(e);
}
class ia {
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
      return o === (s ? r ? gc : fa : r ? ca : la).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = W(t);
    if (!s) {
      let c;
      if (i && (c = oc[n]))
        return c;
      if (n === "hasOwnProperty")
        return rc;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ Ie(t) ? t : o
    );
    if ((yt(n) ? ra.has(n) : sc(n)) || (s || Ne(t, "get", n), r))
      return a;
    if (/* @__PURE__ */ Ie(a)) {
      const c = i && nr(n) ? a : a.value;
      return s && ce(c) ? /* @__PURE__ */ vs(c) : c;
    }
    return ce(a) ? s ? /* @__PURE__ */ vs(a) : /* @__PURE__ */ Gn(a) : a;
  }
}
class aa extends ia {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, s) {
    let r = t[n];
    const i = W(t) && nr(n);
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
    return (!yt(n) || !ra.has(n)) && Ne(t, "has", n), o;
  }
  ownKeys(t) {
    return Ne(
      t,
      "iterate",
      W(t) ? "length" : Zt
    ), Reflect.ownKeys(t);
  }
}
class ic extends ia {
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
const ac = /* @__PURE__ */ new aa(), lc = /* @__PURE__ */ new ic(), cc = /* @__PURE__ */ new aa(!0);
const bs = (e) => e, no = (e) => Reflect.getPrototypeOf(e);
function fc(e, t, n) {
  return function(...o) {
    const s = this.__v_raw, r = /* @__PURE__ */ ee(s), i = Ot(r), a = e === "entries" || e === Symbol.iterator && i, c = e === "keys" && i, f = s[e](...o), p = n ? bs : t ? Dt : Ze;
    return !t && Ne(
      r,
      "iterate",
      c ? ys : Zt
    ), Ae(
      // inheriting all iterator properties
      Object.create(f),
      {
        // iterator protocol
        next() {
          const { value: h, done: d } = f.next();
          return d ? { value: h, done: d } : {
            value: a ? [p(h[0]), p(h[1])] : p(h),
            done: d
          };
        }
      }
    );
  };
}
function oo(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function dc(e, t) {
  const n = {
    get(s) {
      const r = this.__v_raw, i = /* @__PURE__ */ ee(r), a = /* @__PURE__ */ ee(s);
      e || (mt(s, a) && Ne(i, "get", s), Ne(i, "get", a));
      const { has: c } = no(i), f = t ? bs : e ? Dt : Ze;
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
      const i = this, a = i.__v_raw, c = /* @__PURE__ */ ee(a), f = t ? bs : e ? Dt : Ze;
      return !e && Ne(c, "iterate", Zt), a.forEach((p, h) => s.call(r, f(p), f(h), i));
    }
  };
  return Ae(
    n,
    e ? {
      add: oo("add"),
      set: oo("set"),
      delete: oo("delete"),
      clear: oo("clear")
    } : {
      add(s) {
        const r = /* @__PURE__ */ ee(this), i = no(r), a = /* @__PURE__ */ ee(s), c = !t && !/* @__PURE__ */ Xe(s) && !/* @__PURE__ */ rt(s) ? a : s;
        return i.has.call(r, c) || mt(s, c) && i.has.call(r, s) || mt(a, c) && i.has.call(r, a) || (r.add(c), Ct(r, "add", c, c)), this;
      },
      set(s, r) {
        !t && !/* @__PURE__ */ Xe(r) && !/* @__PURE__ */ rt(r) && (r = /* @__PURE__ */ ee(r));
        const i = /* @__PURE__ */ ee(this), { has: a, get: c } = no(i);
        let f = a.call(i, s);
        f || (s = /* @__PURE__ */ ee(s), f = a.call(i, s));
        const p = c.call(i, s);
        return i.set(s, r), f ? mt(r, p) && Ct(i, "set", s, r) : Ct(i, "add", s, r), this;
      },
      delete(s) {
        const r = /* @__PURE__ */ ee(this), { has: i, get: a } = no(r);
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
    n[s] = fc(s, e, t);
  }), n;
}
function lr(e, t) {
  const n = dc(e, t);
  return (o, s, r) => s === "__v_isReactive" ? !e : s === "__v_isReadonly" ? e : s === "__v_isShallow" ? t : s === "__v_raw" ? o : Reflect.get(
    ne(n, s) && s in o ? n : o,
    s,
    r
  );
}
const pc = {
  get: /* @__PURE__ */ lr(!1, !1)
}, uc = {
  get: /* @__PURE__ */ lr(!1, !0)
}, hc = {
  get: /* @__PURE__ */ lr(!0, !1)
};
const la = /* @__PURE__ */ new WeakMap(), ca = /* @__PURE__ */ new WeakMap(), fa = /* @__PURE__ */ new WeakMap(), gc = /* @__PURE__ */ new WeakMap();
function mc(e) {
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
    ac,
    pc,
    la
  );
}
// @__NO_SIDE_EFFECTS__
function xc(e) {
  return cr(
    e,
    !1,
    cc,
    uc,
    ca
  );
}
// @__NO_SIDE_EFFECTS__
function vs(e) {
  return cr(
    e,
    !0,
    lc,
    hc,
    fa
  );
}
function cr(e, t, n, o, s) {
  if (!ce(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const r = s.get(e);
  if (r)
    return r;
  const i = mc(Hl(e));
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
function fr(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function ee(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ ee(t) : e;
}
function yc(e) {
  return !ne(e, "__v_skip") && Object.isExtensible(e) && Vi(e, "__v_skip", !0), e;
}
const Ze = (e) => ce(e) ? /* @__PURE__ */ Gn(e) : e, Dt = (e) => ce(e) ? /* @__PURE__ */ vs(e) : e;
// @__NO_SIDE_EFFECTS__
function Ie(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function le(e) {
  return bc(e, !1);
}
function bc(e, t) {
  return /* @__PURE__ */ Ie(e) ? e : new vc(e, t);
}
class vc {
  constructor(t, n) {
    this.dep = new ar(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ ee(t), this._value = n ? t : Ze(t), this.__v_isShallow = n;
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
const wc = {
  get: (e, t, n) => t === "__v_raw" ? e : re(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const s = e[t];
    return /* @__PURE__ */ Ie(s) && !/* @__PURE__ */ Ie(n) ? (s.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function da(e) {
  return /* @__PURE__ */ Mt(e) ? e : new Proxy(e, wc);
}
class _c {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new ar(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Hn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    me !== this)
      return Qi(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return ta(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function kc(e, t, n = !1) {
  let o, s;
  return X(e) ? o = e : (o = e.get, s = e.set), new _c(o, s, n);
}
const so = {}, vo = /* @__PURE__ */ new WeakMap();
let qt;
function $c(e, t = !1, n = qt) {
  if (n) {
    let o = vo.get(n);
    o || vo.set(n, o = []), o.push(e);
  }
}
function Sc(e, t, n = ge) {
  const { immediate: o, deep: s, once: r, scheduler: i, augmentJob: a, call: c, onStop: f } = n, p = (V) => s ? V : /* @__PURE__ */ Xe(V) || s === !1 || s === 0 ? pt(V, 1) : pt(V);
  let h, d, u, m, w = !1, v = !1;
  if (/* @__PURE__ */ Ie(e) ? (d = () => e.value, w = /* @__PURE__ */ Xe(e)) : /* @__PURE__ */ Mt(e) ? (d = () => p(e), w = !0) : W(e) ? (v = !0, w = e.some((V) => /* @__PURE__ */ Mt(V) || /* @__PURE__ */ Xe(V)), d = () => e.map((V) => {
    if (/* @__PURE__ */ Ie(V))
      return V.value;
    if (/* @__PURE__ */ Mt(V))
      return p(V);
    if (X(V))
      return c ? c(V, 2) : V();
  })) : X(e) ? t ? d = c ? () => c(e, 2) : e : d = () => {
    if (u) {
      bt();
      try {
        u();
      } finally {
        vt();
      }
    }
    const V = qt;
    qt = h;
    try {
      return c ? c(e, 3, [m]) : e(m);
    } finally {
      qt = V;
    }
  } : d = xt, t && s) {
    const V = d, F = s === !0 ? 1 / 0 : s;
    d = () => pt(V(), v ? F + 1 : F);
  }
  const k = Gi(), $ = () => {
    h.stop(), k && k.active && tr(k.effects, h);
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
  let B = v ? new Array(e.length).fill(so) : so;
  const Q = (V) => {
    if (!(_ || !(h.flags & 1) || !h.dirty && !V))
      if (t) {
        const F = h.run();
        if (V || s || w || (v ? F.some((G, ve) => mt(G, B[ve])) : mt(F, B))) {
          const G = qt;
          bt();
          try {
            u && u(), qt = h;
            const ve = [
              F,
              // pass undefined as the old value when it's changed for the first time
              B === so ? void 0 : v && B[0] === so ? [] : B,
              m
            ];
            B = F, c ? c(t, 3, ve) : (
              // @ts-expect-error
              t(...ve)
            );
          } finally {
            qt = G, vt();
          }
        }
      } else
        h.run();
  };
  return a && a(Q), h = new Ji(d), h.scheduler = i ? () => i(Q, !1) : Q, m = (V) => $c(V, !1, h), u = h.onStop = () => {
    const V = vo.get(h);
    if (V) {
      if (c)
        c(V, 4);
      else
        for (const F of V) F();
      vo.delete(h);
    }
  }, f && (h.onStop = () => {
    u(), f();
  }), t ? o ? Q(!0) : B = h.run() : i ? i(Q.bind(null, !0), !0) : h.run(), $.pause = h.pause.bind(h), $.resume = h.resume.bind(h), $.stop = $, $;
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
  else if (hn(e) || Ot(e))
    e.forEach((o) => {
      pt(o, t, n);
    });
  else if (Bi(e)) {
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
    Uo(s, t, n);
  }
}
function it(e, t, n, o) {
  if (X(e)) {
    const s = Jn(e, t, n, o);
    return s && Li(s) && s.catch((r) => {
      Uo(r, t, n, void 0, !0);
    }), s;
  }
  if (W(e)) {
    const s = [];
    for (let r = 0; r < e.length; r++)
      s.push(it(e[r], t, n, o));
    return s;
  }
}
function Uo(e, t, n, o = !0, s = !1) {
  const r = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: a } = t && t.appContext.config || ge;
  if (t) {
    let c = t.parent;
    const f = t.proxy, p = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; c; ) {
      const h = c.ec;
      if (h && !c.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!s || c.scope.active)) {
        for (let d = 0; d < h.length; d++)
          if (h[d](e, f, p) === !1)
            return;
      }
      c = c.parent;
    }
    if (i) {
      bt(), Jn(i, null, 10, [
        e,
        f,
        p
      ]), vt();
      return;
    }
  }
  Cc(e, n, r, o, a);
}
function Cc(e, t, n, o = !0, s = !1) {
  if (s)
    throw e;
  console.error(e);
}
const De = [];
let ot = -1;
const ut = [];
let Nt = null, cn = 0;
const pa = /* @__PURE__ */ Promise.resolve();
let wo = null;
function fn(e) {
  const t = wo || pa;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function Ac(e) {
  let t = ot + 1, n = De.length;
  for (; t < n; ) {
    const o = t + n >>> 1, s = De[o], r = Bn(s);
    r < e || r === e && s.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function dr(e) {
  if (!(e.flags & 1)) {
    const t = Bn(e), n = De[De.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Bn(n) ? De.push(e) : De.splice(Ac(t), 0, e), e.flags |= 1, ua();
  }
}
function ua() {
  wo || (wo = pa.then(ma));
}
function Ec(e) {
  if (!W(e))
    Nt && e.id === -1 ? Nt.splice(cn + 1, 0, e) : e.flags & 1 || (ut.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      ut.push(e[t]);
  ua();
}
function ha(e, t, n, o = ot + 1) {
  for (; o < De.length; o++) {
    const s = De[o];
    if (s && s.flags & 2) {
      if (e && s.id !== e.uid || t !== void 0 && !(s.id >= t))
        continue;
      De.splice(o, 1), o = e ? o - 1 : ot, s.flags & 4 && (s.flags &= -2), s(), s.flags & 4 || (s.flags &= -2);
    }
  }
}
function ga(e, t, n = 0) {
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
function Mc(e, t) {
  if (ss) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(ut);
  e(), ss = !0;
  try {
    ha(void 0, t), ga(void 0, n, t);
  } finally {
    ss = !1;
  }
}
const Bn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function ma(e) {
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
    ot = -1, De.length = 0, ga(), wo = null, (De.length || ut.length) && ma();
  }
}
let We = null, xa = null;
function _o(e) {
  const t = We;
  return We = e, xa = e && e.type.__scopeId || null, t;
}
function Tc(e, t = We, n) {
  if (!t || e._n)
    return e;
  const o = (...s) => {
    o._d && Co(-1);
    const r = _o(t), i = en.length;
    let a;
    try {
      a = e(...s);
    } finally {
      for (let c = en.length; c > i; c--) Ba();
      _o(r), o._d && Co(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function ko(e, t) {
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
function zc(e, t) {
  if (Re) {
    let n = Re.provides;
    const o = Re.parent && Re.parent.provides;
    o === n && (n = Re.provides = Object.create(o)), n[e] = t;
  }
}
function po(e, t, n = !1) {
  const o = Tf();
  if (o || pn) {
    let s = pn ? pn._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (s && e in s)
      return s[e];
    if (arguments.length > 1)
      return n && X(t) ? t.call(o && o.proxy) : t;
  }
}
const Nc = /* @__PURE__ */ Symbol.for("v-scx"), Ic = () => po(Nc);
function Be(e, t, n) {
  return ya(e, t, n);
}
function ya(e, t, n = ge) {
  const { immediate: o, deep: s, flush: r, once: i } = n, a = Ae({}, n), c = t && o || !t && r !== "post";
  let f;
  if (Kn) {
    if (r === "sync") {
      const m = Ic();
      f = m.__watcherHandles || (m.__watcherHandles = []);
    } else if (!c) {
      const m = () => {
      };
      return m.stop = xt, m.resume = xt, m.pause = xt, m;
    }
  }
  let p = Re, h;
  if (p && Gi() !== p.scope)
    if (p.scope.active) {
      const m = p.scope.run(() => new Wi());
      m.run(
        () => Zl(
          () => (
            // deferred: the watchers this unmount stops still report to the owner
            Promise.resolve().then(() => {
              p = null, h && (h.i = null);
            })
          )
        )
      ), a.onStop = () => m.stop();
    } else
      p = null;
  a.call = (m, w, v) => it(m, p, w, v);
  let d = !1;
  r === "post" ? a.scheduler = (m) => {
    m.i = p, je(m, p && p.suspense);
  } : r !== "sync" && (d = !0, a.scheduler = (m, w) => {
    w ? m() : dr(m);
  }), a.augmentJob = (m) => {
    h = m, t && (m.flags |= 4), d && (m.flags |= 2, p && (m.id = p.uid, m.i = p));
  };
  const u = Sc(e, t, a);
  return Kn && (f ? f.push(u) : c && u()), u;
}
function Rc(e, t, n) {
  const o = this.proxy, s = we(e) ? e.includes(".") ? ba(o, e) : () => o[e] : e.bind(o, o);
  let r;
  X(t) ? r = t : (r = t.handler, n = t);
  const i = Qn(this), a = ya(s, r.bind(o), n);
  return i(), a;
}
function ba(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let s = 0; s < n.length && o; s++)
      o = o[n[s]];
    return o;
  };
}
const Oc = /* @__PURE__ */ Symbol("_vte"), qo = (e) => e.__isTeleport, rs = /* @__PURE__ */ Symbol("_leaveCb");
function jc(e) {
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
function va(e) {
  if (!pr(e))
    return qo(e.type) && e.children ? jc(e.children) : e;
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
      qo(n.type) && va(n) || n,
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
    const n = Ma(e.children, !1);
    n && zn(n, t);
  }
}
function ws(e) {
  if (e.component)
    return ws(e.component.subTree);
  if (e.type === P) {
    const t = W(e.children) && Ma(e.children, !1);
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
function wa(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Or(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const $o = /* @__PURE__ */ new WeakMap();
function Nn(e, t, n, o, s = !1) {
  if (W(e)) {
    e.forEach(
      (w, v) => Nn(
        w,
        t && (W(t) ? t[v] : t),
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
  const r = o.shapeFlag & 4 ? Go(o.component) : o.el, i = s ? null : r, { i: a, r: c } = e, f = t && t.r, p = a.refs === ge ? a.refs = {} : a.refs, h = a.setupState, d = /* @__PURE__ */ ee(h), u = h === ge ? Fi : (w) => Or(p, w) ? !1 : ne(d, w), m = (w, v) => !(v && Or(p, v));
  if (f != null && f !== c) {
    if (jr(t), we(f))
      p[f] = null, u(f) && (h[f] = null);
    else if (/* @__PURE__ */ Ie(f)) {
      const w = t;
      m(f, w.k) && (f.value = null), w.k && (p[w.k] = null);
    }
  }
  if (X(c))
    Jn(c, a, 12, [i, p]);
  else {
    const w = we(c), v = /* @__PURE__ */ Ie(c);
    if (w || v) {
      const k = () => {
        if (e.f) {
          const $ = w ? u(c) ? h[c] : p[c] : m() || !e.k ? c.value : p[e.k];
          if (s)
            W($) && tr($, r);
          else if (W($))
            $.includes(r) || $.push(r);
          else if (w)
            p[c] = [r], u(c) && (h[c] = p[c]);
          else {
            const _ = [r];
            m(c, e.k) && (c.value = _), e.k && (p[e.k] = _);
          }
        } else w ? (p[c] = i, u(c) && (h[c] = i)) : v && (m(c, e.k) && (c.value = i), e.k && (p[e.k] = i));
      };
      if (i) {
        const $ = () => {
          k(), $o.delete(e);
        };
        $.id = -1, $o.set(e, $), je($, n);
      } else
        jr(e), k();
    }
  }
}
function jr(e) {
  const t = $o.get(e);
  t && (t.flags |= 8, $o.delete(e));
}
Bo().requestIdleCallback;
Bo().cancelIdleCallback;
const In = (e) => !!e.type.__asyncLoader, pr = (e) => e.type.__isKeepAlive;
function Dc(e, t) {
  ka(e, "a", t);
}
function _a(e, t) {
  ka(e, "da", t);
}
function ka(e, t, n = Re) {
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
      pr(s.parent.vnode) && Pc(o, t, n, s), s = s.parent;
  }
}
function Pc(e, t, n, o) {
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
function Vn(e, t, n = Re, o = !1) {
  if (n) {
    const s = n[e] || (n[e] = []), r = t.__weh || (t.__weh = (...i) => {
      bt();
      const a = Qn(n), c = it(t, n, e, i);
      return a(), vt(), c;
    });
    return o ? s.unshift(r) : s.push(r), r;
  }
}
const Tt = (e) => (t, n = Re) => {
  (!Kn || e === "sp") && Vn(e, (...o) => t(...o), n);
}, Fc = Tt("bm"), Yo = Tt("m"), Lc = Tt(
  "bu"
), Hc = Tt("u"), Xn = Tt(
  "bum"
), Bc = Tt("um"), Vc = Tt(
  "sp"
), Uc = Tt("rtg"), qc = Tt("rtc");
function Yc(e, t = Re) {
  Vn("ec", e, t);
}
const Kc = "components", $a = /* @__PURE__ */ Symbol.for("v-ndc");
function Wc(e) {
  return we(e) ? Gc(Kc, e, !1) || e : e || $a;
}
function Gc(e, t, n = !0, o = !1) {
  const s = We || Re;
  if (s) {
    const r = s.type;
    {
      const a = Of(
        r,
        !1
      );
      if (a && (a === t || a === Fe(t) || a === Ho(Fe(t))))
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
  return e && (e[t] || e[Fe(t)] || e[Ho(Fe(t))]);
}
function se(e, t, n, o) {
  let s;
  const r = n, i = W(e);
  if (i || we(e)) {
    const a = i && /* @__PURE__ */ Mt(e);
    let c = !1, f = !1;
    a && (c = !/* @__PURE__ */ Xe(e), f = /* @__PURE__ */ rt(e), e = Vo(e)), s = new Array(e.length);
    for (let p = 0, h = e.length; p < h; p++)
      s[p] = t(
        c ? f ? Dt(Ze(e[p])) : Ze(e[p]) : e[p],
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
        const p = a[c];
        s[c] = t(e[p], p, c, r);
      }
    }
  else
    s = [];
  return s;
}
const _s = (e) => e ? Ya(e) ? Go(e) : _s(e.parent) : null, Rn = (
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
    $options: (e) => Ca(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      dr(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = fn.bind(e.proxy)),
    $watch: (e) => Rc.bind(e)
  })
), is = (e, t) => e !== ge && !e.__isScriptSetup && ne(e, t), Jc = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: o, data: s, props: r, accessCache: i, type: a, appContext: c } = e;
    if (t[0] !== "$") {
      const d = i[t];
      if (d !== void 0)
        switch (d) {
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
    let p, h;
    if (f)
      return t === "$attrs" && Ne(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (p = a.__cssModules) && (p = p[t])
    )
      return p;
    if (n !== ge && ne(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      h = c.config.globalProperties, ne(h, t)
    )
      return h[t];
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
function Xc(e) {
  const t = Ca(e), n = e.proxy, o = e.ctx;
  ks = !1, t.beforeCreate && Fr(t.beforeCreate, e, "bc");
  const {
    // state
    data: s,
    computed: r,
    methods: i,
    watch: a,
    provide: c,
    inject: f,
    // lifecycle
    created: p,
    beforeMount: h,
    mounted: d,
    beforeUpdate: u,
    updated: m,
    activated: w,
    deactivated: v,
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
  if (f && Qc(f, o, null), i)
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
      const fe = r[ae], wt = X(fe) ? fe.bind(n, n) : X(fe.get) ? fe.get.bind(n, n) : xt, lt = !X(fe) && X(fe.set) ? fe.set.bind(n) : xt, Ue = L({
        get: wt,
        set: lt
      });
      Object.defineProperty(o, ae, {
        enumerable: !0,
        configurable: !0,
        get: () => Ue.value,
        set: (qe) => Ue.value = qe
      });
    }
  if (a)
    for (const ae in a)
      Sa(a[ae], o, n, ae);
  if (c) {
    const ae = X(c) ? c.call(n) : c;
    Reflect.ownKeys(ae).forEach((fe) => {
      zc(fe, ae[fe]);
    });
  }
  p && Fr(p, e, "c");
  function _e(ae, fe) {
    W(fe) ? fe.forEach((wt) => ae(wt.bind(n))) : fe && ae(fe.bind(n));
  }
  if (_e(Fc, h), _e(Yo, d), _e(Lc, u), _e(Hc, m), _e(Dc, w), _e(_a, v), _e(Yc, G), _e(qc, V), _e(Uc, F), _e(Xn, $), _e(Bc, B), _e(Vc, ve), W(oe))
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
  Q && e.render === xt && (e.render = Q), K != null && (e.inheritAttrs = K), ie && (e.components = ie), Le && (e.directives = Le), ve && wa(e);
}
function Qc(e, t, n = xt) {
  W(e) && (e = $s(e));
  for (const o in e) {
    const s = e[o];
    let r;
    ce(s) ? "default" in s ? r = po(
      s.from || o,
      s.default,
      !0
    ) : r = po(s.from || o) : r = po(s), /* @__PURE__ */ Ie(r) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => r.value,
      set: (i) => r.value = i
    }) : t[o] = r;
  }
}
function Fr(e, t, n) {
  it(
    W(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function Sa(e, t, n, o) {
  let s = o.includes(".") ? ba(n, o) : () => n[o];
  if (we(e)) {
    const r = t[e];
    X(r) && Be(s, r);
  } else if (X(e))
    Be(s, e.bind(n));
  else if (ce(e))
    if (W(e))
      e.forEach((r) => Sa(r, t, n, o));
    else {
      const r = X(e.handler) ? e.handler.bind(n) : t[e.handler];
      X(r) && Be(s, r, e);
    }
}
function Ca(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: s,
    optionsCache: r,
    config: { optionMergeStrategies: i }
  } = e.appContext, a = r.get(t);
  let c;
  return a ? c = a : !s.length && !n && !o ? c = t : (c = {}, s.length && s.forEach(
    (f) => So(c, f, i, !0)
  ), So(c, t, i)), ce(t) && r.set(t, c), c;
}
function So(e, t, n, o = !1) {
  const { mixins: s, extends: r } = t;
  r && So(e, r, n, !0), s && s.forEach(
    (i) => So(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const a = Zc[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const Zc = {
  data: Lr,
  props: Hr,
  emits: Hr,
  // objects
  methods: Cn,
  computed: Cn,
  // lifecycle
  beforeCreate: Oe,
  created: Oe,
  beforeMount: Oe,
  mounted: Oe,
  beforeUpdate: Oe,
  updated: Oe,
  beforeDestroy: Oe,
  beforeUnmount: Oe,
  destroyed: Oe,
  unmounted: Oe,
  activated: Oe,
  deactivated: Oe,
  errorCaptured: Oe,
  serverPrefetch: Oe,
  // assets
  components: Cn,
  directives: Cn,
  // watch
  watch: tf,
  // provide / inject
  provide: Lr,
  inject: ef
};
function Lr(e, t) {
  return t ? e ? function() {
    return Ae(
      X(e) ? e.call(this, this) : e,
      X(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function ef(e, t) {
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
function Oe(e, t) {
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
function tf(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Ae(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Oe(e[o], t[o]);
  return n;
}
function Aa() {
  return {
    app: null,
    config: {
      isNativeTag: Fi,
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
let nf = 0;
function of(e, t) {
  return function(o, s = null) {
    X(o) || (o = Ae({}, o)), s != null && !ce(s) && (s = null);
    const r = Aa(), i = /* @__PURE__ */ new WeakSet(), a = [];
    let c = !1;
    const f = r.app = {
      _uid: nf++,
      _component: o,
      _props: s,
      _container: null,
      _context: r,
      _instance: null,
      version: Pf,
      get config() {
        return r.config;
      },
      set config(p) {
      },
      use(p, ...h) {
        return i.has(p) || (p && X(p.install) ? (i.add(p), p.install(f, ...h)) : X(p) && (i.add(p), p(f, ...h))), f;
      },
      mixin(p) {
        return r.mixins.includes(p) || r.mixins.push(p), f;
      },
      component(p, h) {
        return h ? (r.components[p] = h, f) : r.components[p];
      },
      directive(p, h) {
        return h ? (r.directives[p] = h, f) : r.directives[p];
      },
      mount(p, h, d) {
        if (!c) {
          const u = f._ceVNode || ke(o, s);
          return u.appContext = r, d === !0 ? d = "svg" : d === !1 && (d = void 0), e(u, p, d), c = !0, f._container = p, p.__vue_app__ = f, Go(u.component);
        }
      },
      onUnmount(p) {
        a.push(p);
      },
      unmount() {
        c && (it(
          a,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(p, h) {
        return r.provides[p] = h, f;
      },
      runWithContext(p) {
        const h = pn;
        pn = f;
        try {
          return p();
        } finally {
          pn = h;
        }
      }
    };
    return f;
  };
}
let pn = null;
const sf = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${Fe(t)}Modifiers`] || e[`${sn(t)}Modifiers`];
function rf(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ge;
  let s = n;
  const r = t.startsWith("update:"), i = r && sf(o, t.slice(7));
  i && (i.trim && (s = n.map((p) => we(p) ? p.trim() : p)), i.number && (s = s.map(or)));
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
const af = /* @__PURE__ */ new WeakMap();
function Ea(e, t, n = !1) {
  const o = n ? af : t.emitsCache, s = o.get(e);
  if (s !== void 0)
    return s;
  const r = e.emits;
  let i = {}, a = !1;
  if (!X(e)) {
    const c = (f) => {
      const p = Ea(f, t, !0);
      p && (a = !0, Ae(i, p));
    };
    !n && t.mixins.length && t.mixins.forEach(c), e.extends && c(e.extends), e.mixins && e.mixins.forEach(c);
  }
  return !r && !a ? (ce(e) && o.set(e, null), null) : (W(r) ? r.forEach((c) => i[c] = null) : Ae(i, r), ce(e) && o.set(e, i), i);
}
function Ko(e, t) {
  return !e || !Po(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ne(e, t[0].toLowerCase() + t.slice(1)) || ne(e, sn(t)) || ne(e, t));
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
    renderCache: p,
    props: h,
    data: d,
    setupState: u,
    ctx: m,
    inheritAttrs: w
  } = e, v = _o(e);
  let k, $;
  try {
    if (n.shapeFlag & 4) {
      const B = s || o, Q = B;
      k = ht(
        f.call(
          Q,
          B,
          p,
          h,
          u,
          d,
          m
        )
      ), $ = a;
    } else {
      const B = t;
      k = ht(
        B.length > 1 ? B(
          h,
          { attrs: a, slots: i, emit: c }
        ) : B(
          h,
          null
        )
      ), $ = t.props ? a : lf(a);
    }
  } catch (B) {
    en.length = 0, Uo(B, e, 1), k = ke(at);
  }
  let _ = k;
  if ($ && w !== !1) {
    const B = Object.keys($), { shapeFlag: Q } = _;
    B.length && Q & 7 && (r && B.some(Fo) && ($ = cf(
      $,
      r
    )), _ = mn(_, $, !1, !0));
  }
  if (n.dirs && (_ = mn(_, null, !1, !0), _.dirs = _.dirs ? _.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const B = qo(_.type) && va(_) || _;
    zn(B, n.transition);
  }
  return k = _, _o(v), k;
}
function Ma(e, t = !0) {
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
const lf = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Po(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, cf = (e, t) => {
  const n = {};
  for (const o in e)
    (!Fo(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function ff(e, t, n) {
  const { props: o, children: s, component: r } = e, { props: i, children: a, patchFlag: c } = t, f = r.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && c >= 0) {
    if (c & 1024)
      return !0;
    if (c & 16)
      return o ? Vr(o, i, f) : !!i;
    if (c & 8) {
      const p = t.dynamicProps;
      for (let h = 0; h < p.length; h++) {
        const d = p[h];
        if (Ta(i, o, d) && !Ko(f, d))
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
    if (!ne(e, r) || Ta(t, e, r) && !Ko(n, r))
      return !0;
  }
  return !1;
}
function Ta(e, t, n) {
  const o = e[n], s = t[n];
  return n === "style" && ce(o) && ce(s) ? !vn(o, s) : o !== s;
}
function df({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const s = t.subTree;
    if (s.suspense && s.suspense.activeBranch === e && (s.suspense.vnode.el = s.el = o, e = s), s === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const za = {}, Na = () => Object.create(za), Ia = (e) => Object.getPrototypeOf(e) === za;
function pf(e, t, n, o = !1) {
  const s = {}, r = Na();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Ra(e, t, s, r);
  for (const i in e.propsOptions[0])
    i in s || (s[i] = void 0);
  n ? e.props = o ? s : /* @__PURE__ */ xc(s) : e.type.props ? e.props = s : e.props = r, e.attrs = r;
}
function uf(e, t, n, o) {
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
      const p = e.vnode.dynamicProps;
      for (let h = 0; h < p.length; h++) {
        let d = p[h];
        if (Ko(e.emitsOptions, d))
          continue;
        const u = t[d];
        if (c)
          if (ne(r, d))
            u !== r[d] && (r[d] = u, f = !0);
          else {
            const m = Fe(d);
            s[m] = Ss(
              c,
              a,
              m,
              u,
              e,
              !1
            );
          }
        else
          u !== r[d] && (r[d] = u, f = !0);
      }
    }
  } else {
    Ra(e, t, s, r) && (f = !0);
    let p;
    for (const h in a)
      (!t || // for camelCase
      !ne(t, h) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((p = sn(h)) === h || !ne(t, p))) && (c ? n && // for camelCase
      (n[h] !== void 0 || // for kebab-case
      n[p] !== void 0) && (s[h] = Ss(
        c,
        a,
        h,
        void 0,
        e,
        !0
      )) : delete s[h]);
    if (r !== a)
      for (const h in r)
        (!t || !ne(t, h)) && (delete r[h], f = !0);
  }
  f && Ct(e.attrs, "set", "");
}
function Ra(e, t, n, o) {
  const [s, r] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let c in t) {
      if (En(c))
        continue;
      const f = t[c];
      let p;
      s && ne(s, p = Fe(c)) ? !r || !r.includes(p) ? n[p] = f : (a || (a = {}))[p] = f : Ko(e.emitsOptions, c) || (!(c in o) || f !== o[c]) && (o[c] = f, i = !0);
    }
  if (r) {
    const c = /* @__PURE__ */ ee(n), f = a || ge;
    for (let p = 0; p < r.length; p++) {
      const h = r[p];
      n[h] = Ss(
        s,
        c,
        h,
        f[h],
        e,
        !ne(f, h)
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
          const p = Qn(s);
          o = f[n] = c.call(
            null,
            t
          ), p();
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
const hf = /* @__PURE__ */ new WeakMap();
function Oa(e, t, n = !1) {
  const o = n ? hf : t.propsCache, s = o.get(e);
  if (s)
    return s;
  const r = e.props, i = {}, a = [];
  let c = !1;
  if (!X(e)) {
    const p = (h) => {
      c = !0;
      const [d, u] = Oa(h, t, !0);
      Ae(i, d), u && a.push(...u);
    };
    !n && t.mixins.length && t.mixins.forEach(p), e.extends && p(e.extends), e.mixins && e.mixins.forEach(p);
  }
  if (!r && !c)
    return ce(e) && o.set(e, Gt), Gt;
  if (W(r))
    for (let p = 0; p < r.length; p++) {
      const h = Fe(r[p]);
      Ur(h) && (i[h] = ge);
    }
  else if (r)
    for (const p in r) {
      const h = Fe(p);
      if (Ur(h)) {
        const d = r[p], u = i[h] = W(d) || X(d) ? { type: d } : Ae({}, d), m = u.type;
        let w = !1, v = !0;
        if (W(m))
          for (let k = 0; k < m.length; ++k) {
            const $ = m[k], _ = X($) && $.name;
            if (_ === "Boolean") {
              w = !0;
              break;
            } else _ === "String" && (v = !1);
          }
        else
          w = X(m) && m.name === "Boolean";
        u[
          0
          /* shouldCast */
        ] = w, u[
          1
          /* shouldCastTrue */
        ] = v, (w || ne(u, "default")) && a.push(h);
      }
    }
  const f = [i, a];
  return ce(e) && o.set(e, f), f;
}
function Ur(e) {
  return e[0] !== "$" && !En(e);
}
const ur = (e) => e === "_" || e === "_ctx" || e === "$stable", hr = (e) => W(e) ? e.map(ht) : [ht(e)], gf = (e, t, n) => {
  if (t._n)
    return t;
  const o = Tc((...s) => hr(t(...s)), n);
  return o._c = !1, o;
}, ja = (e, t, n) => {
  const o = e._ctx;
  for (const s in e) {
    if (ur(s)) continue;
    const r = e[s];
    if (X(r))
      t[s] = gf(s, r, o);
    else if (r != null) {
      const i = hr(r);
      t[s] = () => i;
    }
  }
}, Da = (e, t) => {
  const n = hr(t);
  e.slots.default = () => n;
}, Pa = (e, t, n) => {
  for (const o in t)
    (n || !ur(o)) && (e[o] = t[o]);
}, mf = (e, t, n) => {
  const o = e.slots = Na();
  if (e.vnode.shapeFlag & 32) {
    const s = t._;
    s ? (Pa(o, t, n), n && Vi(o, "_", s, !0)) : ja(t, o);
  } else t && Da(e, t);
}, xf = (e, t, n) => {
  const { vnode: o, slots: s } = e;
  let r = !0, i = ge;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? r = !1 : Pa(s, t, n) : (r = !t.$stable, ja(t, s)), i = t;
  } else t && (Da(e, t), i = { default: 1 });
  if (r)
    for (const a in s)
      !ur(a) && i[a] == null && delete s[a];
}, je = kf;
function yf(e) {
  return bf(e);
}
function bf(e, t) {
  const n = Bo();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: s,
    patchProp: r,
    createElement: i,
    createText: a,
    createComment: c,
    setText: f,
    setElementText: p,
    parentNode: h,
    nextSibling: d,
    setScopeId: u = xt,
    insertStaticContent: m
  } = e, w = (g, b, C, z = null, E = null, T = null, O = void 0, I = null, N = !!b.dynamicChildren) => {
    if (g === b)
      return;
    g && !$n(g, b) && (z = R(g), qe(g, E, T, !0), g = null), b.patchFlag === -2 && (N = !1, b.dynamicChildren = null), b.dynamicChildren && g && g.dynamicChildren && g.dynamicChildren.hasOnce && (b.dynamicChildren === Gt && (b.dynamicChildren = []), b.dynamicChildren.hasOnce = !0);
    const { type: M, ref: U, shapeFlag: D } = b;
    switch (M) {
      case Wo:
        v(g, b, C, z);
        break;
      case at:
        k(g, b, C, z);
        break;
      case jn:
        g == null && $(b, C, z, O);
        break;
      case P:
        ie(
          g,
          b,
          C,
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
          g,
          b,
          C,
          z,
          E,
          T,
          O,
          I,
          N
        ) : D & 6 ? Le(
          g,
          b,
          C,
          z,
          E,
          T,
          O,
          I,
          N
        ) : (D & 64 || D & 128) && M.process(
          g,
          b,
          C,
          z,
          E,
          T,
          O,
          I,
          N,
          Ee
        );
    }
    U != null && E ? Nn(U, g && g.ref, T, b || g, !b) : U == null && g && g.ref != null && Nn(g.ref, null, T, g, !0);
  }, v = (g, b, C, z) => {
    if (g == null)
      o(
        b.el = a(b.children),
        C,
        z
      );
    else {
      const E = b.el = g.el;
      b.children !== g.children && f(E, b.children);
    }
  }, k = (g, b, C, z) => {
    g == null ? o(
      b.el = c(b.children || ""),
      C,
      z
    ) : b.el = g.el;
  }, $ = (g, b, C, z) => {
    [g.el, g.anchor] = m(
      g.children,
      b,
      C,
      z,
      g.el,
      g.anchor
    );
  }, _ = ({ el: g, anchor: b }, C, z) => {
    let E;
    for (; g && g !== b; )
      E = d(g), o(g, C, z), g = E;
    o(b, C, z);
  }, B = ({ el: g, anchor: b }) => {
    let C;
    for (; g && g !== b; )
      C = d(g), s(g), g = C;
    s(b);
  }, Q = (g, b, C, z, E, T, O, I, N) => {
    if (b.type === "svg" ? O = "svg" : b.type === "math" && (O = "mathml"), g == null)
      V(
        b,
        C,
        z,
        E,
        T,
        O,
        I,
        N
      );
    else {
      const M = g.el && g.el._isVueCE ? g.el : null;
      try {
        M && M._beginPatch(), ve(
          g,
          b,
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
  }, V = (g, b, C, z, E, T, O, I) => {
    let N, M;
    const { props: U, shapeFlag: D, transition: q, dirs: J } = g;
    if (N = g.el = i(
      g.type,
      T,
      U && U.is,
      U
    ), D & 8 ? p(N, g.children) : D & 16 && G(
      g.children,
      N,
      null,
      z,
      E,
      as(g, T),
      O,
      I
    ), J && Bt(g, null, z, "created"), F(N, g, g.scopeId, O, z), U) {
      for (const pe in U)
        pe !== "value" && !En(pe) && r(N, pe, null, U[pe], T, z);
      "value" in U && r(N, "value", null, U.value, T), (M = U.onVnodeBeforeMount) && dt(M, z, g);
    }
    J && Bt(g, null, z, "beforeMount");
    const te = vf(E, q);
    te ? q.beforeEnter(N) : q && !q.persisted && (N[_f] = !0), o(N, b, C), ((M = U && U.onVnodeMounted) || te || J) && je(() => {
      try {
        M && dt(M, z, g), te && q.enter(N), J && Bt(g, null, z, "mounted");
      } finally {
      }
    }, E);
  }, F = (g, b, C, z, E) => {
    if (C && u(g, C), z)
      for (let T = 0; T < z.length; T++)
        u(g, z[T]);
    if (E) {
      let T = E.subTree;
      if (b === T || Ha(T.type) && (T.ssContent === b || T.ssFallback === b)) {
        const O = E.vnode;
        F(
          g,
          O,
          O.scopeId,
          O.slotScopeIds,
          E.parent
        );
      }
    }
  }, G = (g, b, C, z, E, T, O, I, N = 0) => {
    for (let M = N; M < g.length; M++) {
      const U = g[M] = I ? gt(g[M]) : ht(g[M]);
      w(
        null,
        U,
        b,
        C,
        z,
        E,
        T,
        O,
        I
      );
    }
  }, ve = (g, b, C, z, E, T, O) => {
    const I = b.el = g.el;
    let { patchFlag: N, dynamicChildren: M, dirs: U } = b;
    N |= g.patchFlag & 16;
    const D = g.props || ge, q = b.props || ge;
    let J;
    if (C && Vt(C, !1), (J = q.onVnodeBeforeUpdate) && dt(J, C, b, g), U && Bt(b, g, C, "beforeUpdate"), C && Vt(C, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    M && (!g.dynamicChildren || g.dynamicChildren.length !== M.length) && (N = 0, O = !1, M = null), (D.innerHTML && q.innerHTML == null || D.textContent && q.textContent == null) && p(I, ""), M ? oe(
      g.dynamicChildren,
      M,
      I,
      C,
      z,
      as(b, E),
      T
    ) : O || fe(
      g,
      b,
      I,
      null,
      C,
      z,
      as(b, E),
      T,
      !1
    ), N > 0) {
      if (N & 16)
        K(I, D, q, C, E);
      else if (N & 2 && D.class !== q.class && r(I, "class", null, q.class, E), N & 4 && r(I, "style", D.style, q.style, E), N & 8) {
        const te = b.dynamicProps;
        for (let pe = 0; pe < te.length; pe++) {
          const de = te[pe], $e = D[de], Te = q[de];
          (Te !== $e || de === "value") && r(I, de, $e, Te, E, C);
        }
      }
      N & 1 && g.children !== b.children && p(I, b.children);
    } else !O && M == null && K(I, D, q, C, E);
    ((J = q.onVnodeUpdated) || U) && je(() => {
      J && dt(J, C, b, g), U && Bt(b, g, C, "updated");
    }, z);
  }, oe = (g, b, C, z, E, T, O) => {
    for (let I = 0; I < b.length; I++) {
      const N = g[I], M = b[I], U = N.el || On(N), D = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        U && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (N.type === P || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !$n(N, M) || // - In the case of a component, it could contain anything.
        N.shapeFlag & 198) ? h(U) : (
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
        O,
        !0
      );
    }
  }, K = (g, b, C, z, E) => {
    if (b !== C) {
      if (b !== ge)
        for (const T in b)
          !En(T) && !(T in C) && r(
            g,
            T,
            b[T],
            null,
            E,
            z
          );
      for (const T in C) {
        if (En(T)) continue;
        const O = C[T], I = b[T];
        O !== I && T !== "value" && r(g, T, I, O, E, z);
      }
      "value" in C && r(g, "value", b.value, C.value, E);
    }
  }, ie = (g, b, C, z, E, T, O, I, N) => {
    const M = b.el = g ? g.el : a(""), U = b.anchor = g ? g.anchor : a("");
    let { patchFlag: D, dynamicChildren: q, slotScopeIds: J } = b;
    J && (I = I ? I.concat(J) : J), g == null ? (o(M, C, z), o(U, C, z), G(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      b.children || [],
      C,
      U,
      E,
      T,
      O,
      I,
      N
    )) : D > 0 && D & 64 && q && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    g.dynamicChildren && g.dynamicChildren.length === q.length ? (oe(
      g.dynamicChildren,
      q,
      C,
      E,
      T,
      O,
      I
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (b.key != null || E && b === E.subTree) && Fa(
      g,
      b,
      !0
      /* shallow */
    )) : fe(
      g,
      b,
      C,
      U,
      E,
      T,
      O,
      I,
      N
    );
  }, Le = (g, b, C, z, E, T, O, I, N) => {
    b.slotScopeIds = I, g == null ? b.shapeFlag & 512 ? E.ctx.activate(
      b,
      C,
      z,
      O,
      N
    ) : zt(
      b,
      C,
      z,
      E,
      T,
      O,
      N
    ) : Ht(g, b, N);
  }, zt = (g, b, C, z, E, T, O) => {
    const I = g.component = Mf(
      g,
      z,
      E
    );
    if (pr(g) && (I.ctx.renderer = Ee), zf(I, !1, O), I.asyncDep) {
      if (E && E.registerDep(
        I,
        _e,
        O,
        T
      ), !g.el) {
        const N = I.subTree = ke(at);
        k(null, N, b, C), g.placeholder = N.el;
      }
    } else
      _e(
        I,
        g,
        b,
        C,
        E,
        T,
        O
      );
  }, Ht = (g, b, C) => {
    const z = b.component = g.component;
    if (ff(g, b, C))
      if (z.asyncDep && !z.asyncResolved) {
        b.el = g.el, b.placeholder = g.placeholder, ae(z, b, C);
        return;
      } else
        z.next = b, z.update();
    else
      b.el = g.el, b.placeholder = g.placeholder, z.vnode = b;
  }, _e = (g, b, C, z, E, T, O) => {
    const I = () => {
      if (g.isMounted) {
        let { next: D, bu: q, u: J, parent: te, vnode: pe } = g;
        {
          const ct = La(g);
          if (ct) {
            D && (D.el = pe.el, ae(g, D, O)), ct.asyncDep.then(() => {
              const _t = () => {
                g.job.flags & 8 || (E && E.pendingBranch ? je(_t, E) : M());
              };
              _t.flags = 48, je(_t, E);
            });
            return;
          }
        }
        let de = D, $e;
        Vt(g, !1), D ? (D.el = pe.el, ae(g, D, O)) : D = pe, q && fo(q), ($e = D.props && D.props.onVnodeBeforeUpdate) && dt($e, te, D, pe), Vt(g, !0);
        const Te = Br(g), nt = g.subTree;
        g.subTree = Te, w(
          nt,
          Te,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          h(
            nt.el || On(nt)
          ),
          // anchor may have changed if it's in a fragment
          R(nt),
          g,
          E,
          T
        ), D.el = Te.el, de === null && df(g, Te.el), J && je(J, E), ($e = D.props && D.props.onVnodeUpdated) && je(
          () => dt($e, te, D, pe),
          E
        );
      } else {
        let D;
        const { el: q, props: J } = b, { bm: te, m: pe, parent: de, root: $e, type: Te } = g, nt = In(b);
        Vt(g, !1), te && fo(te), !nt && (D = J && J.onVnodeBeforeMount) && dt(D, de, b), Vt(g, !0);
        {
          $e.ce && $e.ce._hasShadowRoot() && $e.ce._injectChildStyle(
            Te,
            g.parent ? g.parent.type : void 0
          );
          const ct = g.subTree = Br(g);
          w(
            null,
            ct,
            C,
            z,
            g,
            E,
            T
          ), b.el = ct.el;
        }
        if (pe && je(pe, E), !nt && (D = J && J.onVnodeMounted)) {
          const ct = b;
          je(
            () => dt(D, de, ct),
            E
          );
        }
        (b.shapeFlag & 256 || de && In(de.vnode) && de.vnode.shapeFlag & 256) && g.a && je(g.a, E), g.isMounted = !0, b = C = z = null;
      }
    };
    g.scope.on();
    const N = g.effect = new Ji(I);
    g.scope.off();
    const M = g.update = N.run.bind(N), U = g.job = N.runIfDirty.bind(N);
    U.i = g, U.id = g.uid, N.scheduler = () => dr(U), Vt(g, !0), M();
  }, ae = (g, b, C) => {
    b.component = g;
    const z = g.vnode.props;
    g.vnode = b, g.next = null, uf(g, b.props, z, C), xf(g, b.children, C), bt(), ha(g), vt();
  }, fe = (g, b, C, z, E, T, O, I, N = !1) => {
    const M = g && g.children, U = g ? g.shapeFlag : 0, D = b.children, { patchFlag: q, shapeFlag: J } = b;
    if (q > 0) {
      if (q & 128) {
        lt(
          M,
          D,
          C,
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
          C,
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
    J & 8 ? (U & 16 && j(M, E, T), D !== M && p(C, D)) : U & 16 ? J & 16 ? lt(
      M,
      D,
      C,
      z,
      E,
      T,
      O,
      I,
      N
    ) : j(M, E, T, !0) : (U & 8 && p(C, ""), J & 16 && G(
      D,
      C,
      z,
      E,
      T,
      O,
      I,
      N
    ));
  }, wt = (g, b, C, z, E, T, O, I, N) => {
    g = g || Gt, b = b || Gt;
    const M = g.length, U = b.length, D = Math.min(M, U);
    let q;
    for (q = 0; q < D; q++) {
      const J = b[q] = N ? gt(b[q]) : ht(b[q]);
      w(
        g[q],
        J,
        C,
        null,
        E,
        T,
        O,
        I,
        N
      );
    }
    M > U ? j(
      g,
      E,
      T,
      !0,
      !1,
      D
    ) : G(
      b,
      C,
      z,
      E,
      T,
      O,
      I,
      N,
      D
    );
  }, lt = (g, b, C, z, E, T, O, I, N) => {
    let M = 0;
    const U = b.length;
    let D = g.length - 1, q = U - 1;
    for (; M <= D && M <= q; ) {
      const J = g[M], te = b[M] = N ? gt(b[M]) : ht(b[M]);
      if ($n(J, te))
        w(
          J,
          te,
          C,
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
      const J = g[D], te = b[q] = N ? gt(b[q]) : ht(b[q]);
      if ($n(J, te))
        w(
          J,
          te,
          C,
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
        const J = q + 1, te = J < U ? b[J].el : z;
        for (; M <= q; )
          w(
            null,
            b[M] = N ? gt(b[M]) : ht(b[M]),
            C,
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
        qe(g[M], E, T, !0), M++;
    else {
      const J = M, te = M, pe = /* @__PURE__ */ new Map();
      for (M = te; M <= q; M++) {
        const Ye = b[M] = N ? gt(b[M]) : ht(b[M]);
        Ye.key != null && pe.set(Ye.key, M);
      }
      let de, $e = 0;
      const Te = q - te + 1;
      let nt = !1, ct = 0;
      const _t = new Array(Te);
      for (M = 0; M < Te; M++) _t[M] = 0;
      for (M = J; M <= D; M++) {
        const Ye = g[M];
        if ($e >= Te) {
          qe(Ye, E, T, !0);
          continue;
        }
        let ft;
        if (Ye.key != null)
          ft = pe.get(Ye.key);
        else
          for (de = te; de <= q; de++)
            if (_t[de - te] === 0 && $n(Ye, b[de])) {
              ft = de;
              break;
            }
        ft === void 0 ? qe(Ye, E, T, !0) : (_t[ft - te] = M + 1, ft >= ct ? ct = ft : nt = !0, w(
          Ye,
          b[ft],
          C,
          null,
          E,
          T,
          O,
          I,
          N
        ), $e++);
      }
      const $r = nt ? wf(_t) : Gt;
      for (de = $r.length - 1, M = Te - 1; M >= 0; M--) {
        const Ye = te + M, ft = b[Ye], Sr = b[Ye + 1], Cr = Ye + 1 < U ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          Sr.el || On(Sr)
        ) : z;
        _t[M] === 0 ? w(
          null,
          ft,
          C,
          Cr,
          E,
          T,
          O,
          I,
          N
        ) : nt && (de < 0 || M !== $r[de] ? Ue(ft, C, Cr, 2) : de--);
      }
    }
  }, Ue = (g, b, C, z, E = null) => {
    const { el: T, type: O, transition: I, children: N, shapeFlag: M } = g;
    if (M & 6) {
      Ue(g.component.subTree, b, C, z);
      return;
    }
    if (M & 128) {
      g.suspense.move(b, C, z);
      return;
    }
    if (M & 64) {
      O.move(g, b, C, Ee);
      return;
    }
    if (O === P) {
      o(T, b, C);
      for (let D = 0; D < N.length; D++)
        Ue(N[D], b, C, z);
      o(g.anchor, b, C);
      return;
    }
    if (O === jn) {
      _(g, b, C);
      return;
    }
    if (z !== 2 && M & 1 && I)
      if (z === 0)
        I.persisted && !T[rs] ? o(T, b, C) : (I.beforeEnter(T), o(T, b, C), je(() => I.enter(T), E));
      else {
        const { leave: D, delayLeave: q, afterLeave: J } = I, te = () => {
          g.ctx.isUnmounted ? s(T) : o(T, b, C);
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
      o(T, b, C);
  }, qe = (g, b, C, z = !1, E = !1) => {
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
    } = g;
    if ((D === -2 || M && M.hasOnce) && (E = !1), I != null && (bt(), Nn(I, null, C, g, !0), vt()), J != null && (!g.ctx || g.ctx === b) && (b.renderCache[J] = void 0), U & 256 && b.ctx.deactivate(g))
      return;
    const pe = U & 1 && q, de = !In(g);
    let $e;
    if (de && ($e = O && O.onVnodeBeforeUnmount) && dt($e, b, g), U & 6)
      H(g.component, C, z);
    else {
      if (U & 128) {
        g.suspense.unmount(C, z);
        return;
      }
      pe && Bt(g, null, b, "beforeUnmount"), U & 64 ? g.type.remove(
        g,
        b,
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
        b,
        C,
        !1,
        !0
      ) : (T === P && D & 384 || !E && U & 16) && j(N, b, C), z && eo(g);
    }
    const Te = te != null && J == null;
    (de && ($e = O && O.onVnodeUnmounted) || pe || Te) && je(() => {
      $e && dt($e, b, g), pe && Bt(g, null, b, "unmounted"), Te && (g.el = null);
    }, C);
  }, eo = (g) => {
    const { type: b, el: C, anchor: z, transition: E } = g, T = b === P;
    if (T && !E) {
      to(C, z);
      return;
    }
    if (b === jn) {
      B(g), E && !E.persisted && E.afterLeave && E.afterLeave();
      return;
    }
    const O = T ? ws(g) : g, I = () => {
      T ? h(C) && to(C, z) : s(C), E && !E.persisted && E.afterLeave && E.afterLeave();
    };
    if (O && O.shapeFlag & 1 && E && !E.persisted) {
      const { leave: N, delayLeave: M } = E, U = O.el, D = () => N(U, I);
      M ? M(U, I, D) : D();
    } else
      I();
  }, to = (g, b) => {
    let C;
    for (; g !== b; )
      C = d(g), s(g), g = C;
    s(b);
  }, H = (g, b, C) => {
    const { bum: z, scope: E, job: T, subTree: O, um: I, m: N, a: M } = g;
    qr(N), qr(M), z && fo(z), E.stop(), T ? (T.flags |= 8, qe(O, g, b, C)) : O && (O.transition = g.vnode.transition, qe(O, g, b, C)), I && je(I, b);
    const U = () => {
      g.isUnmounted = !0;
    };
    U.flags = 16, je(U, b);
  }, j = (g, b, C, z = !1, E = !1, T = 0) => {
    for (let O = T; O < g.length; O++)
      qe(g[O], b, C, z, E);
  }, R = (g) => {
    if (g.shapeFlag & 6)
      return R(g.component.subTree);
    if (g.shapeFlag & 128)
      return g.suspense.next();
    const b = d(g.anchor || g.el), C = b && b[Oc];
    return C ? d(C) : b;
  }, Z = (g, b, C) => {
    const z = g && b._vnode ? void 0 : g && g.component ? g.component.uid : Ef();
    Mc(() => {
      g == null ? b._vnode && qe(b._vnode, null, null, !0) : w(
        b._vnode || null,
        g,
        b,
        null,
        null,
        null,
        C
      ), b._vnode = g;
    }, z);
  }, Ee = {
    p: w,
    um: qe,
    m: Ue,
    r: eo,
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
    createApp: of(Z)
  };
}
function as({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Vt({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function vf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Fa(e, t, n = !1) {
  const o = e.children, s = t.children;
  if (W(o) && W(s))
    for (let r = 0; r < o.length; r++) {
      const i = o[r];
      let a = s[r];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = s[r] = gt(s[r]), a.el = i.el), !n && a.patchFlag !== -2 && Fa(i, a)), a.type === Wo && (a.patchFlag === -1 && (a = s[r] = gt(a)), a.el = i.el), a.type === jn && (a = s[r] = gt(a), a.el = i.el, a.anchor = i.anchor), a.type === at && !a.el && (a.el = i.el);
    }
}
function wf(e) {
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
const Ha = (e) => e.__isSuspense, _f = /* @__PURE__ */ Symbol("_deferredEnter");
function kf(e, t) {
  t && t.pendingBranch ? W(e) ? t.effects.push(...e) : t.effects.push(e) : Ec(e);
}
const P = /* @__PURE__ */ Symbol.for("v-fgt"), Wo = /* @__PURE__ */ Symbol.for("v-txt"), at = /* @__PURE__ */ Symbol.for("v-cmt"), jn = /* @__PURE__ */ Symbol.for("v-stc"), en = [];
let Ge = null;
function x(e = !1) {
  en.push(Ge = e ? null : []);
}
function Ba() {
  en.pop(), Ge = en[en.length - 1] || null;
}
let Un = 1;
function Co(e, t = !1) {
  Un += e, e < 0 && Ge && t && (Ge.hasOnce = !0);
}
function Va(e) {
  return e.dynamicChildren = Un > 0 ? Ge || Gt : null, Ba(), Un > 0 && Ge && Ge.push(e), e;
}
function y(e, t, n, o, s, r) {
  return Va(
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
  return Va(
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
const Ua = ({ key: e }) => e ?? null, uo = ({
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
    key: t && Ua(t),
    ref: t && uo(t),
    scopeId: xa,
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
  return a ? (Ao(c, n), r & 128 && e.normalize(c)) : n && (c.shapeFlag |= we(n) ? 8 : 16), Un > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Ge && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (c.patchFlag > 0 || r & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  c.patchFlag !== 32 && Ge.push(c), c;
}
const ke = $f;
function $f(e, t = null, n = null, o = 0, s = null, r = !1) {
  if ((!e || e === $a) && (e = at), qn(e)) {
    const a = mn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && Ao(a, n), Un > 0 && !r && Ge) {
      const c = a.shapeFlag & 6 ? Ge.indexOf(e) : -1;
      c > -1 ? Ge[c] = a : Ge.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (jf(e) && (e = e.__vccOpts), t) {
    t = Sf(t);
    let { class: a, style: c } = t;
    a && !we(a) && (t.class = Ce(a)), ce(c) && (/* @__PURE__ */ fr(c) && !W(c) && (c = Ae({}, c)), t.style = ye(c));
  }
  const i = we(e) ? 1 : Ha(e) ? 128 : qo(e) ? 64 : ce(e) ? 4 : X(e) ? 2 : 0;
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
function Sf(e) {
  return e ? /* @__PURE__ */ fr(e) ? Ae({}, e) : Ia(e) ? Ae({}, e[Wa] || e) : e : null;
}
function mn(e, t, n = !1, o = !1) {
  const { props: s, ref: r, patchFlag: i, children: a, transition: c } = e, f = t ? Cf(s || {}, t) : s, p = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && Ua(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && r ? W(r) ? r.concat(uo(t)) : [r, uo(t)] : uo(t)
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
    p,
    c.clone(p)
  ), p;
}
function Je(e = " ", t = 0) {
  return ke(Wo, null, e, t);
}
function Ve(e, t) {
  const n = ke(jn, null, e);
  return n.staticCount = t, n;
}
function Y(e = "", t = !1) {
  return t ? (x(), Pt(at, null, e)) : ke(at, null, e);
}
function ht(e) {
  return e == null || typeof e == "boolean" ? ke(at) : W(e) ? ke(
    P,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : qn(e) ? gt(e) : ke(Wo, null, String(e));
}
function gt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : mn(e);
}
function Ao(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (W(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const s = t.default;
      s && (s._c && (s._d = !1), Ao(e, s()), s._c && (s._d = !0));
      return;
    } else {
      n = 32;
      const s = t._;
      !s && !Ia(t) ? t._ctx = We : s === 3 && We && (We.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (X(t)) {
    if (o & 65) {
      Ao(e, { default: t });
      return;
    }
    t = { default: t, _ctx: We }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [Je(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function Cf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const s in o)
      if (s === "class")
        t.class !== o.class && (t.class = Ce([t.class, o.class]));
      else if (s === "style")
        t.style = ye([t.style, o.style]);
      else if (Po(s)) {
        const r = t[s], i = o[s];
        i && r !== i && !(W(r) && r.includes(i)) ? t[s] = r ? [].concat(r, i) : i : i == null && r == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Fo(s) && (t[s] = i);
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
const Af = /* @__PURE__ */ Aa();
let qa = 0;
function Ef() {
  return qa;
}
function Mf(e, t, n) {
  const o = e.type, s = (t ? t.appContext : e.appContext) || Af, r = {
    uid: qa++,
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
    scope: new Wi(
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
    propsOptions: Oa(o, s),
    emitsOptions: Ea(o, s),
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
  return r.ctx = { _: r }, r.root = t ? t.root : r, r.emit = rf.bind(null, r), e.ce && e.ce(r), r;
}
let Re = null;
const Tf = () => Re || We;
let Eo, Yn;
{
  const e = Bo(), t = (n, o) => {
    let s;
    return (s = e[n]) || (s = e[n] = []), s.push(o), (r) => {
      s.length > 1 ? s.forEach((i) => i(r)) : s[0](r);
    };
  };
  Eo = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Re = n
  ), Yn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Kn = n
  );
}
const Qn = (e) => {
  const t = Re;
  return Eo(e), e.scope.on(), () => {
    e.scope.off(), Eo(t);
  };
}, Yr = () => {
  Re && Re.scope.off(), Eo(null);
};
function Ya(e) {
  return e.vnode.shapeFlag & 4;
}
let Kn = !1;
function zf(e, t = !1, n = !1) {
  t && Yn(t);
  const { props: o, children: s } = e.vnode, r = Ya(e);
  pf(e, o, r, t), mf(e, s, n || t);
  const i = r ? Nf(e, t) : void 0;
  return t && Yn(!1), i;
}
function Nf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Jc);
  const { setup: o } = n;
  if (o) {
    bt();
    const s = e.setupContext = o.length > 1 ? Rf(e) : null, r = Qn(e), i = Jn(
      o,
      e,
      0,
      [
        e.props,
        s
      ]
    ), a = Li(i);
    if (vt(), r(), (a || e.sp) && !In(e) && wa(e), a) {
      if (i.then(Yr, Yr), t)
        return i.then((c) => {
          Yn(!0);
          try {
            Kr(e, c, t);
          } finally {
            Yn(!1);
          }
        }).catch((c) => {
          Uo(c, e, 0, void 0, !0), e.ssrRender = (f, p) => p("<!---->");
        });
      e.asyncDep = i;
    } else
      Kr(e, i);
  } else
    Ka(e);
}
function Kr(e, t, n) {
  X(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : ce(t) && (e.setupState = da(t)), Ka(e);
}
function Ka(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || xt);
  {
    const s = Qn(e);
    bt();
    try {
      Xc(e);
    } finally {
      vt(), s();
    }
  }
}
const Wa = /* @__PURE__ */ Symbol(), If = {
  get(e, t) {
    return Ne(e, "get", ""), t === Wa ? e : e[t];
  }
};
function Rf(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, If),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function Go(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(da(yc(e.exposed)), {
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
function Of(e, t = !0) {
  return X(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function jf(e) {
  return X(e) && "__vccOpts" in e;
}
const L = (e, t) => /* @__PURE__ */ kc(e, t, Kn);
function Df(e, t, n) {
  try {
    Co(-1);
    const o = arguments.length;
    return o === 2 ? ce(t) && !W(t) ? qn(t) ? ke(e, null, [t]) : ke(e, t) : ke(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && qn(n) && (n = [n]), ke(e, t, n));
  } finally {
    Co(1);
  }
}
const Pf = "3.5.48";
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
const Ga = Cs ? (e) => Cs.createHTML(e) : (e) => e, Ff = "http://www.w3.org/2000/svg", Lf = "http://www.w3.org/1998/Math/MathML", $t = typeof document < "u" ? document : null, Gr = $t && /* @__PURE__ */ $t.createElement("template"), Hf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const s = t === "svg" ? $t.createElementNS(Ff, e) : t === "mathml" ? $t.createElementNS(Lf, e) : n ? $t.createElement(e, { is: n }) : $t.createElement(e);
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
      Gr.innerHTML = Ga(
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
}, Bf = /* @__PURE__ */ Symbol("_vtc");
function Vf(e, t, n) {
  const o = e[Bf];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const Mo = /* @__PURE__ */ Symbol("_vod"), Ja = /* @__PURE__ */ Symbol("_vsh"), Uf = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[Mo] = qf(e, n);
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
  e.style.display = t ? e[Mo] : "none", e[Ja] = !t;
}
let ro;
function qf(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (Xa(ro || (ro = document.createElement("div")), null, o), n = ro.style.display, ro.style.cssText = ""), n === "none" ? "" : n;
}
const Yf = /* @__PURE__ */ Symbol(""), Kf = /(?:^|;)\s*display\s*:/;
function Xa(e, t, n) {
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
      a != null ? Gf(
        e,
        i,
        !we(t) && t ? t[i] : void 0,
        a
      ) || An(o, i, a) : An(o, i, "");
    }
  } else if (s) {
    if (t !== n) {
      const i = o[Yf];
      i && (n += ";" + i), o.cssText = n, r = Kf.test(n);
    }
  } else t && e.removeAttribute("style");
  Mo in e && ((!s || t !== n) && (e[Mo] = r ? o.display : ""), e[Ja] && (o.display = "none"));
}
const io = /\s*!important$/;
function An(e, t, n) {
  if (W(n))
    n.forEach((o) => An(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    io.test(n) ? e.setProperty(t, n.replace(io, ""), "important") : e.setProperty(t, n);
  else {
    const o = Wf(e, t);
    io.test(n) ? e.setProperty(
      sn(o),
      n.replace(io, ""),
      "important"
    ) : e[o] = n;
  }
}
const Jr = ["Webkit", "Moz", "ms"], ls = {};
function Wf(e, t) {
  const n = ls[t];
  if (n)
    return n;
  let o = Fe(t);
  if (o !== "filter" && o in e)
    return ls[t] = o;
  o = Ho(o);
  for (let s = 0; s < Jr.length; s++) {
    const r = Jr[s] + o;
    if (r in e)
      return ls[t] = r;
  }
  return t;
}
function Gf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && we(o) && n === o;
}
const Xr = "http://www.w3.org/1999/xlink";
function Qr(e, t, n, o, s, r = Jl(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Xr, t.slice(6, t.length)) : e.setAttributeNS(Xr, t, n) : n == null || r && !Ui(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    r ? "" : yt(n) ? String(n) : n
  );
}
function Zr(e, t, n, o, s) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? Ga(n) : n);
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
    a === "boolean" ? n = Ui(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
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
function Jf(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const ei = /* @__PURE__ */ Symbol("_vei");
function Xf(e, t, n, o, s = null) {
  const r = e[ei] || (e[ei] = {}), i = r[t];
  if (o && i)
    i.value = o;
  else {
    const [a, c] = ed(t);
    if (o) {
      const f = r[t] = od(
        o,
        s
      );
      Yt(e, a, f, c);
    } else i && (Jf(e, a, i, c), r[t] = void 0);
  }
}
const Qf = /(Once|Passive|Capture)$/, Zf = /^on:?(?:Once|Passive|Capture)$/;
function ed(e) {
  let t, n;
  for (; (n = e.match(Qf)) && !Zf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : sn(e.slice(2)), t];
}
let cs = 0;
const td = /* @__PURE__ */ Promise.resolve(), nd = () => cs || (td.then(() => cs = 0), cs = Date.now());
function od(e, t) {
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
  return n.value = e, n.attached = nd(), n;
}
const ti = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, sd = (e, t, n, o, s, r) => {
  const i = s === "svg";
  t === "class" ? Vf(e, o, i) : t === "style" ? Xa(e, n, o) : Po(t) ? Fo(t) || Xf(e, t, n, o, r) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : rd(e, t, o, i)) ? (Zr(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Qr(e, t, o, i, r, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (id(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !we(o))) ? Zr(e, Fe(t), o, r, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), Qr(e, t, o, i));
};
function rd(e, t, n, o) {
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
function id(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = Fe(t);
  return Array.isArray(n) ? n.some((s) => Fe(s) === o) : Object.keys(n).some((s) => Fe(s) === o);
}
const To = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return W(t) ? (n) => fo(t, n) : t;
};
function ad(e) {
  e.target.composing = !0;
}
function ni(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Jt = /* @__PURE__ */ Symbol("_assign"), ao = /* @__PURE__ */ Symbol("_initialValue");
function fs(e, t, n) {
  return t && (e = e.trim()), n && (e = or(e)), e;
}
const Qa = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, s) {
    e.parentNode && (e.type === "text" ? e[ao] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[ao] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Jt] = To(s);
    const r = o || s.props && s.props.type === "number";
    Yt(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Jt](fs(e.value, n, r));
    }), (n || r) && Yt(e, "change", () => {
      e.value = fs(e.value, n, r);
    }), t || (Yt(e, "compositionstart", ad), Yt(e, "compositionend", ni), Yt(e, "change", ni));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const s = t ?? "", r = e[ao];
    delete e[ao], r !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== r ? e[Jt](fs(e.value, n, o)) : e.value = s;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: s, number: r } }, i) {
    if (e[Jt] = To(i), e.composing) return;
    const a = (r || e.type === "number") && !/^0\d/.test(e.value) ? or(e.value) : e.value, c = t ?? "";
    if (a === c)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || s && e.value.trim() === c) || (e.value = c);
  }
}, ld = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[Jt] = To(n), Yt(e, "change", () => {
      const o = e._modelValue, s = cd(e), r = e.checked, i = e[Jt];
      if (W(o)) {
        const a = qi(o, s), c = a !== -1;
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
        i(Za(e, r));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: oi,
  beforeUpdate(e, t, n) {
    e[Jt] = To(n), oi(e, t, n);
  }
};
function oi(e, { value: t, oldValue: n }, o) {
  e._modelValue = t;
  let s;
  if (W(t))
    s = qi(t, o.props.value) > -1;
  else if (hn(t))
    s = t.has(o.props.value);
  else {
    if (t === n) return;
    s = vn(t, Za(e, !0));
  }
  e.checked !== s && (e.checked = s);
}
function cd(e) {
  return "_value" in e ? e._value : e.value;
}
function Za(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const fd = /* @__PURE__ */ Ae({ patchProp: sd }, Hf);
let si;
function dd() {
  return si || (si = yf(fd));
}
const pd = ((...e) => {
  const t = dd().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const s = hd(o);
    if (!s) return;
    const r = t._component;
    !X(r) && !r.render && !r.template && (r.template = s.innerHTML), s.nodeType === 1 && (s.textContent = "");
    const i = n(s, !1, ud(s));
    return s instanceof Element && (s.removeAttribute("v-cloak"), s.setAttribute("data-v-app", "")), i;
  }, t;
});
function ud(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function hd(e) {
  return we(e) ? document.querySelector(e) : e;
}
const gd = {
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
function el() {
  return globalThis.SillyTavern;
}
function md(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function gr() {
  var e;
  try {
    return typeof ((e = el()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Lt() {
  const e = el();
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
function xd() {
  let e;
  try {
    e = Lt().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...gd };
  if (t && typeof t == "object")
    for (const [o, s] of Object.entries(t))
      typeof s == "string" && (n[o] = s);
  if (e && typeof e == "object")
    for (const [o, s] of Object.entries(e))
      typeof s == "string" && (n[o] = s);
  return n;
}
function yd() {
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
function bd(e) {
  const t = xd();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function tn(e, t) {
  if (typeof t != "function")
    throw new tt("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new tt("订阅酒馆事件失败：事件名不能为空。");
  const n = bd(e), o = yd();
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
function vd() {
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
function wd() {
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
    const o = vd();
    o && (t["X-CSRF-Token"] = o);
  }
  return t;
}
async function _d(e) {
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
async function kd(e, t) {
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
      headers: wd(),
      body: r
    });
  } catch (f) {
    throw new tt(
      `保存角色卡失败：无法连接酒馆服务器（${md(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const f = i && typeof i.status == "number" ? i.status : 0, p = i && typeof i.statusText == "string" ? i.statusText : "", h = await _d(i), d = f ? `HTTP ${f}${p ? ` ${p}` : ""}` : "未知状态";
    throw new tt(
      `保存角色卡失败：酒馆返回 ${d}${h ? `（${h}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, c = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  c.smallphone = t, a.extensions = c, e.data = a;
}
const tl = "smallphone", jt = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, $d = 0, Sd = 1;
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
function nl(e) {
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
function ol(e) {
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
function Cd(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!xe(t)) return;
  const n = t.extensions;
  if (xe(n))
    return n[tl];
}
function sl(e) {
  if (!xe(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!xe(t) || !xe(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!xe(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !xe(n.map) || !xe(e.modules)) return !1;
  const o = e.settings;
  return !(!xe(o) || !xe(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function Ad(e) {
  const t = nl(e);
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
    roleCode: $d
  };
}
function Ed(e) {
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
      roleCode: Sd + o
    });
  }
  return t;
}
function ri(e) {
  const t = wn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function Md(e) {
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
function Td(e) {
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
function zd(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = he(n.name), s = he(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function zo(e) {
  const t = [];
  for (const n of _n(e)) {
    if (!xe(n)) continue;
    const o = he(n.name), s = he(n.url);
    !o && !s || t.push({ name: o, url: s });
  }
  return t;
}
function Nd(e) {
  const t = zo(e[jt.stickers]), n = zo(e[jt.stickerLibrary]), o = [], s = /* @__PURE__ */ new Set();
  for (const r of [...t, ...n]) {
    const i = `${r.name}\0${r.url}`;
    s.has(i) || (s.add(i), o.push(r));
  }
  return o;
}
function Id(e) {
  const t = wn(e);
  return xe(t) ? Es(t) : { name: "", districts: [] };
}
function Rd(e, t) {
  return {
    backgrounds: ii(e.backgrounds),
    randomAvatars: ii(e.randomAvatars),
    music: Td(e.music),
    fonts: zd(e.fonts),
    stickers: Nd(t),
    map: Id(e.map)
  };
}
function Od(e, t = Date.now()) {
  const n = ol(e), o = nl(n[jt.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: Ad(o.user),
      contacts: Ed(o.characters),
      groups: Md(o.groups)
    },
    assets: Rd(o, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function jd(e) {
  const t = ol(e), n = wn(t[jt.phoneData]);
  return xe(n) && Object.keys(n).length > 0 ? !0 : zo(t[jt.stickers]).length > 0 || zo(t[jt.stickerLibrary]).length > 0;
}
function Ms(e) {
  const t = Cd(e);
  if (t != null) {
    if (!sl(t))
      throw new As(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: Od(e),
    isNew: !0,
    source: jd(e) ? "legacy" : "empty"
  };
}
async function Dd(e, t) {
  if (!e || typeof e != "object")
    throw new As("保存小手机数据失败：当前没有可保存的角色。");
  if (!sl(t))
    throw new As("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, o = Date.now(), s = o > n ? o : n + 1, r = { ...t, updatedAt: s };
  await kd(e, r), t.updatedAt = s;
  const i = xe(e.data) ? e.data : {}, a = xe(i.extensions) ? i.extensions : {};
  return a[tl] = t, i.extensions = a, e.data = i, t;
}
function Pd(e, t = {}) {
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
function No(e) {
  return e instanceof Error ? e.message : String(e);
}
async function rl() {
  if (!(A.initialized || ds)) {
    ds = !0;
    try {
      if (!gr()) {
        A.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = Wn();
      if (A.character = e, !e) {
        A.error = "当前没有选中角色卡，请先进到一张角色卡。", A.ready = !0, A.initialized = !0;
        return;
      }
      const t = Ms(e);
      A.state = t.state, A.savedAt = t.state.updatedAt || null, A.error = null, A.ready = !0, A.initialized = !0, t.isNew && await Jo(), It == null || It(), It = Pd((n) => {
        var o;
        if (!n) {
          A.character = null, A.state = null, A.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((o = A.character) == null ? void 0 : o.avatar) && A.state) {
          if (!A.saving)
            try {
              const s = Ms(n);
              s.source === "smallphone" && (A.state = s.state, A.character = n);
            } catch (s) {
              A.error = No(s);
            }
          return;
        }
        il(n);
      });
    } catch (e) {
      A.error = No(e), A.ready = !0, A.initialized = !0;
    } finally {
      ds = !1;
    }
  }
}
async function il(e = Wn()) {
  try {
    if (At && (clearTimeout(At), At = null), A.character = e, A.error = null, A.activeModule = null, A.activeConversation = null, !e) {
      A.state = null, A.error = "当前没有选中角色卡。";
      return;
    }
    const t = Ms(e);
    A.state = t.state, A.savedAt = t.state.updatedAt || null, A.saveError = null, t.isNew && await Jo();
  } catch (t) {
    A.state = null, A.error = No(t);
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
    return await Dd(/* @__PURE__ */ ee(e), /* @__PURE__ */ ee(t)), A.savedAt = t.updatedAt, A.saveError = null, !0;
  } catch (n) {
    return A.saveError = No(n), !1;
  } finally {
    A.saving = !1;
  }
}
function ai() {
  A.visible = !0, A.initialized || rl();
}
function li() {
  A.visible = !1;
}
function lo(e) {
  A.activeModule = e, A.activeConversation = null;
}
function xn() {
  A.activeModule = null, A.activeConversation = null;
}
function Fd(e, t = "messages") {
  A.activeModule = t, A.activeConversation = e;
}
function Ld() {
  At && clearTimeout(At), It == null || It(), It = null;
}
const Hd = 4, Bd = 2, al = 1, Vd = 65535, Ud = 0, qd = 255, Yd = 0, Ts = 2e3, ci = 2099;
class nn extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const Kd = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, Wd = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function ze(e) {
  return String(e).padStart(2, "0");
}
function Gd(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function Jd(e, t) {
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
      return Gd(e) ? 29 : 28;
    default:
      return 0;
  }
}
function ll(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > Jd(e.year, e.month) ? `${e.year} 年 ${ze(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function fi(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new nn(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new nn(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function Xd(e) {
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
  const t = e.trim(), n = Kd.exec(t);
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
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, s = e.floor, r = e.roleCode) : (o = e, s = t, r = n), fi("楼层号 floor", s, al, Vd), fi("角色编码 roleCode", r, Ud, qd);
  const i = Xd(o);
  if (i.year < Ts || i.year > ci)
    throw new nn(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${Ts}–${ci}`
    );
  const a = ll(i);
  if (a !== null)
    throw new nn(`日期时间无效：${a}`);
  const c = s.toString(16).toUpperCase().padStart(Hd, "0"), f = r.toString(16).toUpperCase().padStart(Bd, "0"), p = ze(i.year % 100) + ze(i.month) + ze(i.day) + ze(i.hour) + ze(i.minute) + ze(i.second);
  return `${c}${p}${f}`;
}
function Ns(e) {
  if (typeof e != "string")
    return null;
  const t = Wd.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < al)
    return null;
  const s = {
    year: Ts + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (ll(s) !== null)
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
    isSelf: i === Yd
  };
}
function Xo(e) {
  return typeof e == "string" && Ns(e) !== null;
}
const Qd = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Zd = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, ep = /^[0-9A-Za-z]{18}$/, tp = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, np = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function op(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (d, u, m, w) => {
    var v;
    (v = t.onIssue) == null || v.call(t, { line: d, code: u, message: m, raw: w });
  }, o = e.split(/\r\n|\r|\n/), s = [];
  let r = null, i = null;
  for (let d = 0; d < o.length; d += 1) {
    const u = o[d], m = d + 1, w = u.trim();
    if (w === "")
      continue;
    const v = Qd.exec(w);
    if (v !== null) {
      const ie = v[2].trim();
      if (i = null, ie === "") {
        r = null, n(m, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", u);
        continue;
      }
      r = {
        kind: v[1] === "私聊" ? "private" : "group",
        conversationName: ie,
        startLine: m
      };
      continue;
    }
    const k = w.split(/\s+/, 1)[0] ?? "";
    if (!ep.test(k))
      continue;
    if (r === null) {
      n(m, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", u);
      continue;
    }
    const $ = Zd.exec(w);
    if ($ === null) {
      n(m, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", u);
      continue;
    }
    const _ = $[1], B = Ns(_);
    if (B === null) {
      n(m, "invalid-id", `消息编号无效：${_}`, u);
      continue;
    }
    const Q = Number($[2]), V = Number($[3]), F = $[4] === void 0 ? 0 : Number($[4]);
    if (Q !== B.hour || V !== B.minute || F !== B.second) {
      n(
        m,
        "time-mismatch",
        `显示时间 ${String(Q).padStart(2, "0")}:${String(V).padStart(2, "0")}:${String(F).padStart(2, "0")} 与编号中的时间 ${B.dateTime} 不一致`,
        u
      );
      continue;
    }
    const G = $[5].trim();
    let ve, oe;
    if (r.kind === "group") {
      const ie = /^(\S+)\s+(\S.*)$/.exec(G);
      if (ie === null || ie[1].startsWith("@")) {
        n(m, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", u);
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
      raw: u
    };
    i === null && (i = {
      kind: r.kind,
      conversationName: r.conversationName,
      startLine: r.startLine,
      messages: []
    }, s.push(i)), i.messages.push(K);
  }
  const a = /* @__PURE__ */ new Map();
  for (const d of s)
    for (const u of d.messages)
      a.has(u.decoded.id) || a.set(u.decoded.id, u.sender);
  const c = /* @__PURE__ */ new Map(), f = (d) => {
    var v;
    const u = a.get(d);
    if (u !== void 0)
      return u;
    if (c.has(d))
      return c.get(d) ?? null;
    const m = (v = t.resolveSender) == null ? void 0 : v.call(t, d), w = typeof m == "string" && m.trim() !== "" ? m.trim() : null;
    return c.set(d, w), w;
  }, p = (d) => {
    const { text: u, line: m, raw: w } = d, v = [], k = /* @__PURE__ */ new Set(), $ = u.replace(tp, (oe, K) => (Ns(K) === null ? n(m, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${K}`, w) : k.has(K) || (k.add(K), v.push(K)), " ".repeat(oe.length))), _ = [], B = /* @__PURE__ */ new Set();
    for (const oe of $.matchAll(np)) {
      const K = oe[1];
      B.has(K) || (B.add(K), _.push(K));
    }
    const Q = /* @__PURE__ */ new Map();
    for (const oe of v) {
      const K = f(oe);
      K !== null && Q.set(oe, K);
    }
    const V = v[0] ?? null, F = V === null ? null : Q.get(V) ?? null, G = [..._], ve = new Set(G);
    for (const oe of v) {
      const K = Q.get(oe);
      K !== void 0 && !ve.has(K) && (ve.add(K), G.push(K));
    }
    return { quotedId: V, quotedIds: v, quotedSender: F, mentions: _, mentionedNames: G };
  }, h = [];
  for (const d of s) {
    const u = {
      kind: d.kind,
      conversationName: d.conversationName,
      messages: [],
      startLine: d.startLine
    };
    for (const m of d.messages) {
      const w = p(m);
      u.messages.push({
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
    h.push(u);
  }
  return { blocks: h };
}
function sp(e, t = {}) {
  const { blocks: n } = op(e, t), o = [];
  for (const s of n)
    for (const r of s.messages)
      o.push(r);
  return o;
}
const rp = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, ip = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, ap = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function Kt(e) {
  return String(e).padStart(2, "0");
}
function lp(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function cp(e) {
  const { year: t, month: n, day: o } = lp(e);
  return `${t}-${Kt(n)}-${Kt(o)}`;
}
function fp(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = cp(t.date), s = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, r = Math.min(Math.max(s, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), c = [];
  let f = null;
  for (let p = 0; p < a.length; p += 1) {
    const h = a[p], d = p + 1, u = h.trim();
    if (u === "") {
      c.push(h);
      continue;
    }
    const m = rp.exec(u);
    if (m) {
      f = {
        kind: m[1] === "私聊" ? "private" : "group",
        conversationName: m[2].trim()
      }, c.push(h);
      continue;
    }
    if (f === null) {
      c.push(h);
      continue;
    }
    const w = ip.exec(u);
    if (w && Xo(w[1])) {
      i.add(w[1]), n.ids.push({
        line: d,
        id: w[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), c.push(h);
      continue;
    }
    const v = ap.exec(u);
    if (!v) {
      c.push(h);
      continue;
    }
    const k = Number(v[1]), $ = Number(v[2]), _ = v[3].trim();
    if (k > 23 || $ > 59 || _ === "") {
      n.skippedLines.push(d), c.push(h);
      continue;
    }
    let B, Q;
    if (f.kind === "private")
      B = f.conversationName, Q = _;
    else {
      const K = _.search(/\s/);
      if (K <= 0) {
        n.skippedLines.push(d), c.push(h);
        continue;
      }
      if (B = _.slice(0, K), Q = _.slice(K + 1).trim(), Q === "") {
        n.skippedLines.push(d), c.push(h);
        continue;
      }
    }
    const V = Math.min(Math.max(Math.floor(t.roleCodeForSender(B, f.kind, f.conversationName)), 0), 255);
    let F = 0, G = "";
    for (; F < 60; F += 1) {
      const K = zs({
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
      n.skippedLines.push(d), c.push(h);
      continue;
    }
    i.add(G), n.ids.push({ line: d, id: G, kind: f.kind, conversationName: f.conversationName, sender: B });
    const ve = `${Kt(k)}:${Kt($)}`, oe = f.kind === "private" ? Q : `${B} ${Q}`;
    c.push(`${G} ${ve} ${oe}`);
  }
  return n.text = c.join(`
`), n;
}
function Me(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function ps(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Is(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function cl(e) {
  return !Me(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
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
function dp(e, t = !1, n = {}) {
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
function pp(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && !!e.unread == !!t.unread && e.sourceChatId === t.sourceChatId && e.sourceFloor === t.sourceFloor && us(e.quotedIds, t.quotedIds) && us(e.mentions, t.mentions) && us(e.mentionedNames, t.mentionedNames);
}
function fl() {
  var n;
  const e = (n = A.state) == null ? void 0 : n.modules;
  if (!Me(e)) return [];
  const t = e.messages;
  return !Me(t) || !Array.isArray(t.records) ? [] : t.records;
}
function up() {
  const e = A.state;
  if (!e) return null;
  Me(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (Me(n) && Array.isArray(n.records))
    return n;
  const o = { records: [] };
  return t.messages = o, o;
}
function Zn() {
  const e = fl();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = cl(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort(Is);
}
function hp(e, t) {
  return Zn().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function ho(e, t) {
  return `${e}:${t}`;
}
function dl() {
  var i;
  const e = (i = A.state) == null ? void 0 : i.profile, t = Zn(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const a of t) {
    const c = ho(a.kind, a.conversationName);
    n.set(c, a), o.set(c, (o.get(c) ?? 0) + 1);
  }
  const s = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const c = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = ho("private", c);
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
    const c = typeof a.name == "string" ? a.name : "", f = ho("group", c);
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
function di(e) {
  if (typeof e != "string" || e.trim() === "") return null;
  const t = e.trim(), n = dl();
  return n.private.find((o) => o.name === t || o.title === t) ?? n.group.find((o) => o.name === t || o.title === t) ?? null;
}
function co() {
  return { parsed: 0, added: 0, updated: 0 };
}
let go = null;
function pi(e, t = null) {
  go = e !== null && typeof t == "string" && t !== "" ? { kind: e, name: t } : null;
}
function ui(e, t) {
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
function gp() {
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
function mp(e, t) {
  return go !== null && go.kind === e && go.name === t;
}
function xp() {
  var n;
  const e = (n = A.state) == null ? void 0 : n.modules;
  if (!Me(e)) return /* @__PURE__ */ new Set();
  const t = e.messages;
  return !Me(t) || !Array.isArray(t.ignoredIds) ? /* @__PURE__ */ new Set() : new Set(t.ignoredIds.filter((o) => typeof o == "string"));
}
function yp(e) {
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
function bp() {
  return Zn().filter((e) => e.unread === !0).length;
}
function vp(e, t, n) {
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
function wp() {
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
function mo(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !A.state) return co();
  const n = /* @__PURE__ */ new Map();
  for (const u of fl()) {
    const m = cl(u);
    m !== null && n.set(m.id, m);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(xr().length + 1, 65535), s = t.date ?? /* @__PURE__ */ new Date(), r = typeof t.sourceChatId == "string" ? t.sourceChatId : wp(), i = fp(e, { floor: o, date: s, roleCodeForSender: vp }), a = sp(i.text, {
    resolveSender: (u) => {
      var m;
      return ((m = n.get(u)) == null ? void 0 : m.sender) ?? null;
    }
  }).filter((u) => !xp().has(u.id)), c = up();
  if (!c) return co();
  let f = 0, p = 0, h = 0;
  const d = new Set(a.map((u) => u.id));
  for (const [u, m] of [...n]) {
    const w = m.sourceChatId ?? "", v = m.sourceFloor ?? m.floor;
    w === r && v === o && !d.has(u) && (n.delete(u), h += 1);
  }
  if (a.length === 0)
    return h === 0 ? co() : (c.records = [...n.values()].sort(Is), on(), { parsed: 0, added: 0, updated: 0, removed: h });
  for (const u of a) {
    const m = dp(
      u,
      !mp(u.kind, u.conversationName),
      { sourceChatId: r, sourceFloor: o }
    ), w = n.get(m.id);
    if (w === void 0) {
      n.set(m.id, m), f += 1;
      continue;
    }
    const v = {
      ...w,
      ...m,
      quotedIds: [...m.quotedIds],
      mentions: [...m.mentions],
      mentionedNames: [...m.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: m.quotedId !== null ? m.quotedSender ?? w.quotedSender : null
    };
    w.unread === !0 ? v.unread = !0 : delete v.unread, pp(w, v) || (n.set(m.id, v), p += 1);
  }
  for (const [u, m] of n) {
    if (m.quotedId === null || m.quotedSender !== null) continue;
    const w = n.get(m.quotedId);
    w !== void 0 && w.sender !== "" && (n.set(u, { ...m, quotedSender: w.sender }), p += 1);
  }
  return f === 0 && p === 0 && h === 0 ? { parsed: a.length, added: 0, updated: 0, removed: 0 } : (c.records = [...n.values()].sort(Is), on(), { parsed: a.length, added: f, updated: p, removed: h });
}
function xo(e) {
  return !Me(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function xr() {
  try {
    const e = Lt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const hi = 30;
function Rs(e = hi) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!A.state) return t;
  const n = xr();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : hi, s = [], r = [];
  for (let i = n.length - 1; i >= 0 && s.length < o; i -= 1) {
    const a = n[i];
    xo(a) && (s.push(a), r.push(i));
  }
  s.reverse(), r.reverse();
  for (let i = 0; i < s.length; i += 1) {
    const a = s[i];
    t.scanned += 1;
    const c = mo(a.mes, {
      floor: r[i] + 1,
      date: Os(a)
    });
    t.parsed += c.parsed, t.added += c.added, t.updated += c.updated;
  }
  return t;
}
function _p(e) {
  for (const n of e)
    if (xo(n)) return mo(n.mes);
  const t = xr();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const s = t[o];
    if (xo(s))
      return mo(s.mes, {
        floor: o + 1,
        date: Os(s)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (xo(o))
      return mo(o.mes, {
        floor: n + 1,
        date: Os(o)
      });
  }
  return null;
}
function Os(e) {
  const t = Me(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const kp = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let pl = [];
function $p() {
  gi();
  const e = [];
  for (const t of kp)
    try {
      e.push(
        tn(t, (...n) => {
          try {
            _p(n);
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
          Ep();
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
  return pl = e, gi;
}
function gi() {
  for (const e of pl.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const Pe = /* @__PURE__ */ new Map(), js = "smallphone_outbox_v1";
function Io() {
  try {
    if (typeof sessionStorage > "u") return;
    if (Pe.size === 0) {
      sessionStorage.removeItem(js);
      return;
    }
    sessionStorage.setItem(js, JSON.stringify([...Pe.values()]));
  } catch {
  }
}
function Sp(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return typeof t.id == "string" && Xo(t.id) && (t.kind === "private" || t.kind === "group") && typeof t.conversationName == "string" && t.conversationName !== "" && typeof t.text == "string" && t.text !== "" && typeof t.createdAt == "number" && Number.isFinite(t.createdAt);
}
function Cp() {
  if (!(typeof sessionStorage > "u"))
    try {
      const e = sessionStorage.getItem(js);
      if (!e) return;
      const t = JSON.parse(e);
      if (!Array.isArray(t)) return;
      Pe.clear(), ul();
      for (const n of t) {
        if (!Sp(n)) continue;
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
function Ap(e, t) {
  return Qe.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function ul() {
  for (let e = Qe.length - 1; e >= 0; e -= 1) {
    const t = Qe[e];
    Pe.has(t.id) || Qe.splice(e, 1);
  }
}
function Ep() {
  let e = 0;
  for (const t of Qe)
    t.status === "expanded" && (t.status = "sent", e += 1);
  return e;
}
function Mp(e) {
  if (typeof e != "string" || e === "") return { ok: !1, error: "消息编号无效。" };
  if (Pe.get(e) === void 0)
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
  Pe.delete(e);
  const n = Qe.findIndex((o) => o.id === e);
  return n >= 0 && Qe.splice(n, 1), Io(), { ok: !0, id: e };
}
function Ds(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function Tp(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = Lt();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let s = e.getTime(), r = zs({ dateTime: new Date(s), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (Pe.has(r) || Qe.some((c) => c.id === r)); i += 1)
    s += 1e3, r = zs({ dateTime: new Date(s), floor: o, roleCode: 0 });
  return r;
}
function zp(e) {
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
function Np(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function Ip(e, t) {
  const n = Ps(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : Np(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function Rp(e, t, n) {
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
    r = Tp(/* @__PURE__ */ new Date());
  } catch (c) {
    return { ok: !1, error: `生成消息编号失败：${Ds(c)}` };
  }
  const i = Date.now();
  Pe.set(r, { id: r, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; Pe.size > a; ) {
    const c = Pe.keys().next().value;
    if (c === void 0) break;
    Pe.delete(c);
  }
  Io();
  try {
    yr(s, Ip(s.value, r));
  } catch (c) {
    return Pe.delete(r), Io(), { ok: !1, error: `无法写入酒馆输入栏：${Ds(c)}` };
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
const mi = /\(([0-9A-F]{18})\)/g;
function br(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  mi.lastIndex = 0;
  const o = t.replace(mi, (f, p) => {
    const h = Pe.get(p);
    return h === void 0 || n.some((d) => d.id === p) ? f : (n.push(h), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const s = /\u0001(\d+)\u0001/g;
  let r = "", i = 0, a;
  for (; (a = s.exec(o)) !== null; ) {
    const f = n[Number(a[1])], p = zp(f), h = o.slice(i, a.index);
    h === "" ? r !== "" && (r += `

`) : /^\s+$/.test(h) ? r !== "" ? r += `

` : r += h : (r += h, r = `${r.replace(/\s+$/, "")}

`), r += p, i = s.lastIndex;
  }
  const c = o.slice(i);
  c !== "" && (/^\s+$/.test(c) || (r !== "" && (r += `

`), r += c.replace(/^\s+/, ""))), yr(e, r);
  for (const f of n) {
    Pe.delete(f.id);
    const p = Qe.find((h) => h.id === f.id);
    p && (p.status = "expanded");
  }
  return Io(), !0;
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
function xi(e) {
  if (Op(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    br(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function yi(e) {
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
function bi(e) {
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
function jp() {
  return Dp(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", xi, !0), document.addEventListener("keydown", yi, !0), document.addEventListener("submit", bi, !0), Dn = () => {
    document.removeEventListener("click", xi, !0), document.removeEventListener("keydown", yi, !0), document.removeEventListener("submit", bi, !0), Dn = null;
  }, Dn);
}
function Dp() {
  const e = Dn;
  Dn = null, e && e();
}
if (typeof window < "u" && typeof sessionStorage < "u")
  try {
    Cp();
  } catch {
  }
const Pp = ["aria-label"], Fp = /* @__PURE__ */ be({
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
      (...s) => re(ai) && re(ai)(...s))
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
      }, S(t.value > 99 ? "99+" : t.value), 9, Pp)) : Y("", !0)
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
const Lp = 26;
function Hp(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function hl(e, t = Lp) {
  const n = Hp(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const Bp = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function Vp(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(Bp, (s, r) => Xo(r) ? (t = !0, "") : s);
  return t ? n.split(`
`).map((s) => s.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function vr(e) {
  const t = Vp(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function Up(e, t, n) {
  return n ? `回复 ${n.sender}：${hl(vr(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function qp(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Yp(e) {
  if (!e) return "暂无消息";
  const t = hl(vr(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const Kp = {
  key: 0,
  class: "sp-avatar-initial"
}, Wp = ["src"], Fn = /* @__PURE__ */ be({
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
      r.value ? (x(), y("span", Kp, S(i.value), 1)) : Y("", !0),
      s.value ? ko((x(), y("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: f[0] || (f[0] = (p) => o.value = !0),
        onError: f[1] || (f[1] = (p) => n.value = !0)
      }, null, 40, Wp)), [
        [Uf, o.value]
      ]) : Y("", !0)
    ], 2));
  }
}), Gp = ["data-conversation-kind", "data-conversation-name"], Jp = { class: "chat-header" }, Xp = { class: "chat-identity" }, Qp = { class: "chat-identity-text" }, Zp = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, eu = { class: "chat-online" }, tu = ["aria-label"], nu = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, ou = { class: "sp-chat-empty-title" }, su = { class: "sp-chat-empty-hint" }, ru = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, iu = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], au = { class: "msg-stack" }, lu = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, cu = { class: "msg-bubble sp-msg-bubble" }, fu = ["data-quoted-id", "title"], du = { class: "msg-quote-text" }, pu = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, uu = ["src", "alt"], hu = ["datetime"], gu = ["data-message-id", "data-local-status", "title"], mu = { class: "msg-stack msg-stack--out" }, xu = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, yu = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, bu = ["src", "alt"], vu = { class: "msg-out-meta" }, wu = { class: "msg-time sp-msg-time" }, _u = ["title"], ku = ["onClick"], $u = { class: "chat-composer sp-composer" }, Su = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, Cu = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, Au = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, Eu = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, Mu = {
  key: 0,
  class: "sticker-empty"
}, Tu = {
  key: 1,
  class: "sticker-grid"
}, zu = ["data-sticker-name", "title", "aria-label", "onClick"], Nu = ["src", "alt"], Iu = { class: "sticker-name" }, Ru = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, Ou = ["aria-label", "onClick"], ju = { class: "chat-input-row" }, Du = ["aria-expanded"], Pu = ["disabled"], Fu = /* @__PURE__ */ be({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, s = L(() => n.conversation.kind === "group"), r = L(() => hp(n.conversation.kind, n.conversation.name)), i = L(() => Ap(n.conversation.kind, n.conversation.name)), a = L(() => {
      var H;
      return ((H = A.state) == null ? void 0 : H.profile.contacts) ?? [];
    }), c = L(() => {
      var H;
      return ((H = A.state) == null ? void 0 : H.profile.groups) ?? [];
    }), f = L(() => {
      var H;
      return ((H = A.state) == null ? void 0 : H.profile.user.avatar) ?? "";
    }), p = L(() => {
      const H = /* @__PURE__ */ new Map();
      for (const j of Zn()) H.set(j.id, j);
      return H;
    }), h = L(() => {
      if (s.value) {
        const j = c.value.find((R) => R.name === n.conversation.name);
        return (j == null ? void 0 : j.chatBg) ?? "";
      }
      const H = a.value.find(
        (j) => (j.nickname || j.name) === n.conversation.name || j.nickname === n.conversation.title
      );
      return (H == null ? void 0 : H.chatBg) ?? "";
    }), d = L(() => h.value !== ""), u = L(
      () => h.value ? { backgroundImage: `url("${h.value.replace(/"/g, "%22")}")` } : {}
    );
    function m(H) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const j = a.value.find((R) => R.nickname === H || R.name === H);
      return (j == null ? void 0 : j.avatar) ?? "";
    }
    function w(H) {
      return H.kind === "private" ? n.conversation.avatar : m(H.sender);
    }
    function v(H) {
      return H.quotedId ? Up(H.quotedId, H.quotedSender, p.value.get(H.quotedId)) : "";
    }
    function k(H) {
      var Z;
      const R = (((Z = A.state) == null ? void 0 : Z.assets.stickers) ?? []).find((Ee) => Ee.name === H);
      return (R == null ? void 0 : R.url) ?? "";
    }
    function $(H, j) {
      const R = j ? vr(H) : H, Z = [], Ee = /\[表情[：:]([^\]\n]+)\]/g;
      let rn = 0, g;
      for (; (g = Ee.exec(R)) !== null; ) {
        const b = k(g[1].trim());
        b && (g.index > rn && Z.push({ kind: "text", value: R.slice(rn, g.index) }), Z.push({ kind: "sticker", name: g[1].trim(), url: b }), rn = Ee.lastIndex);
      }
      return rn < R.length && Z.push({ kind: "text", value: R.slice(rn) }), Z.length === 0 && Z.push({ kind: "text", value: R }), Z;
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
      for (const R of r.value) {
        const Z = _(R), Ee = Z !== j;
        Z !== "" && (j = Z), H.push({ type: "record", key: "r-" + R.id, record: R, dateLabel: Z, showDate: Ee });
      }
      for (const R of i.value) {
        const Z = B(R.createdAt), Ee = Z !== j;
        Z !== "" && (j = Z), H.push({ type: "local", key: "l-" + R.id, bubble: R, dateLabel: Z, showDate: Ee });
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
    function qe() {
      F.value !== null && (F.value = null), Ue();
    }
    function eo() {
      if (!oe.value) return;
      const H = Rp(n.conversation.kind, n.conversation.name, V.value);
      if (!H.ok) {
        F.value = H.error ?? "发送失败，请稍后重试。";
        return;
      }
      V.value = "", F.value = null, K.value = !1, ie.value = "none", fn(() => {
        var j;
        Ue(), lt(), (j = G.value) == null || j.focus();
      });
    }
    function to(H) {
      const j = Mp(H);
      if (!j.ok) {
        F.value = j.error ?? "撤回失败，请稍后重试。";
        return;
      }
      F.value = null, fn(() => {
        Ue(), lt();
      });
    }
    return Yo(() => {
      pi(n.conversation.kind, n.conversation.name), ui(n.conversation.kind, n.conversation.name), fn(() => {
        lt(), Ue();
      });
    }), Be(
      () => [r.value.length, i.value.length],
      async () => {
        ui(n.conversation.kind, n.conversation.name), await fn(), lt();
      }
    ), Xn(() => {
      pi(null);
    }), (H, j) => (x(), y("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      l("header", Jp, [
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
        l("div", Xp, [
          ke(Fn, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          l("div", Qp, [
            l("span", Zp, S(e.conversation.title), 1),
            l("span", eu, [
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
        class: Ce(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": d.value }]),
        style: ye(u.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        Q.value.length === 0 ? (x(), y("div", nu, [
          j[7] || (j[7] = l("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          l("p", ou, S(s.value ? "群里还没有消息" : "还没有收到消息"), 1),
          l("p", su, S(s.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : Y("", !0),
        (x(!0), y(P, null, se(Q.value, (R) => (x(), y(P, {
          key: R.key
        }, [
          R.showDate && R.dateLabel ? (x(), y("div", ru, S(R.dateLabel), 1)) : Y("", !0),
          R.type === "record" ? (x(), y("div", {
            key: 1,
            class: "msg-row msg-row--in sp-msg sp-msg--in",
            "data-sp-test": "message",
            "data-message-id": R.record.id,
            "data-conversation-kind": R.record.kind,
            "data-sender": R.record.sender,
            "data-raw-text": R.record.text,
            title: "消息编号：" + R.record.id
          }, [
            ke(Fn, {
              src: w(R.record),
              name: R.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            l("div", au, [
              s.value ? (x(), y("span", lu, S(R.record.sender), 1)) : Y("", !0),
              l("div", cu, [
                R.record.quotedId ? (x(), y("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": R.record.quotedId,
                  title: "引用编号：" + R.record.quotedId
                }, [
                  l("span", du, S(v(R.record)), 1)
                ], 8, fu)) : Y("", !0),
                l("div", pu, [
                  (x(!0), y(P, null, se($(R.record.text, !0), (Z, Ee) => (x(), y(P, { key: Ee }, [
                    Z.kind === "sticker" ? (x(), y("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: Z.url,
                      alt: "[表情：" + Z.name + "]",
                      loading: "lazy"
                    }, null, 8, uu)) : (x(), y(P, { key: 1 }, [
                      Je(S(Z.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              l("time", {
                class: "msg-time sp-msg-time",
                datetime: R.record.dateTime
              }, S(R.record.time), 9, hu)
            ])
          ], 8, iu)) : (x(), y("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": R.bubble.id,
            "data-local-status": R.bubble.status,
            title: "消息编号：" + R.bubble.id
          }, [
            l("div", mu, [
              l("div", xu, [
                l("div", yu, [
                  (x(!0), y(P, null, se($(R.bubble.text, !1), (Z, Ee) => (x(), y(P, { key: Ee }, [
                    Z.kind === "sticker" ? (x(), y("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: Z.url,
                      alt: "[表情：" + Z.name + "]",
                      loading: "lazy"
                    }, null, 8, bu)) : (x(), y(P, { key: 1 }, [
                      Je(S(Z.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              l("div", vu, [
                l("time", wu, S(re(qp)(R.bubble.createdAt)), 1),
                l("span", {
                  class: Ce(["msg-status", "msg-status--" + R.bubble.status]),
                  title: "消息编号：" + R.bubble.id
                }, S(R.bubble.status === "pending" ? "待发送" : R.bubble.status === "sent" ? "已发送到酒馆" : "已展开到酒馆"), 11, _u),
                R.bubble.status === "pending" ? (x(), y("button", {
                  key: 0,
                  type: "button",
                  class: "msg-recall",
                  "data-sp-test": "recall-local",
                  "aria-label": "撤回这条待发送消息",
                  title: "撤回：把这条消息的 (编号) 从酒馆输入栏移除",
                  onClick: (Z) => to(R.bubble.id)
                }, "撤回", 8, ku)) : Y("", !0)
              ]),
              j[8] || (j[8] = l("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            ke(Fn, {
              src: f.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, gu))
        ], 64))), 128))
      ], 14, tu),
      l("footer", $u, [
        F.value ? (x(), y("div", Su, "⚠️ " + S(F.value), 1)) : Y("", !0),
        K.value ? (x(), y("div", Cu, [
          l("div", Au, [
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
          ie.value === "stickers" ? (x(), y("div", Eu, [
            Le.value.length === 0 ? (x(), y("p", Mu, "角色卡里还没有表情包。")) : (x(), y("div", Tu, [
              (x(!0), y(P, null, se(Le.value, (R) => (x(), y("button", {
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
                }, null, 8, Nu),
                l("span", Iu, S(R.name), 1)
              ], 8, zu))), 128))
            ]))
          ])) : ie.value === "emoji" ? (x(), y("div", Ru, [
            (x(), y(P, null, se(zt, (R) => l("button", {
              key: R,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + R,
              onClick: (Z) => wt(R)
            }, S(R), 9, Ou)), 64))
          ])) : Y("", !0)
        ])) : Y("", !0),
        l("div", ju, [
          l("button", {
            type: "button",
            class: Ce(["chat-plus", { "chat-plus--open": K.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": K.value,
            onClick: Ht
          }, "＋", 10, Du),
          ko(l("textarea", {
            ref_key: "inputRef",
            ref: G,
            "onUpdate:modelValue": j[3] || (j[3] = (R) => V.value = R),
            class: "chat-input sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "发送消息...",
            "aria-label": "输入消息",
            title: "Enter 换行；点右侧纸飞机把消息放进预发送队列",
            onInput: qe
          }, null, 544), [
            [Qa, V.value]
          ]),
          l("button", {
            type: "button",
            class: "chat-send sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            title: "发送到酒馆预发送队列",
            disabled: !oe.value,
            onClick: eo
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
          ])], 8, Pu)
        ])
      ])
    ], 8, Gp));
  }
}), Lu = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, Hu = { class: "old-header messages-header" }, Bu = { class: "header-title" }, Vu = ["aria-label", "title"], Uu = {
  key: 1,
  class: "header-right header-right--icons",
  "aria-hidden": "true"
}, qu = {
  key: 0,
  class: "conversation-scroll"
}, Yu = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Ku = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], Wu = { class: "conversation-main sp-conversation-main" }, Gu = { class: "conversation-top" }, Ju = { class: "conversation-name sp-conversation-name" }, Xu = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, Qu = {
  key: 0,
  class: "conv-unread-badge",
  "data-sp-test": "unread-badge"
}, Zu = {
  key: 1,
  class: "conversation-tag"
}, eh = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, th = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, nh = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, oh = {
  key: 0,
  class: "sp-section-empty old-empty"
}, sh = ["data-conversation-kind", "data-conversation-name", "onClick"], rh = { class: "conversation-main" }, ih = { class: "conversation-top" }, ah = { class: "conversation-name" }, lh = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, ch = ["aria-selected"], fh = ["aria-selected"], dh = /* @__PURE__ */ be({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = L(() => dl()), s = L(() => {
      const h = /* @__PURE__ */ new Map();
      for (const d of Zn()) {
        if (d.unread !== !0) continue;
        const u = ho(d.kind, d.conversationName);
        h.set(u, (h.get(u) ?? 0) + 1);
      }
      return h;
    }), r = L(() => [...o.value.private, ...o.value.group].sort((d, u) => {
      var v, k;
      const m = ((v = d.latest) == null ? void 0 : v.dateTime) ?? "", w = ((k = u.latest) == null ? void 0 : k.dateTime) ?? "";
      return m !== w ? w.localeCompare(m) : d.latest && !u.latest ? -1 : !d.latest && u.latest ? 1 : 0;
    })), i = /* @__PURE__ */ le("messages"), a = L(() => bp());
    function c() {
      gp();
    }
    const f = L(() => {
      var d, u;
      const h = ((u = (d = A.state) == null ? void 0 : d.profile.user) == null ? void 0 : u.chatListBg) ?? "";
      return h ? { backgroundImage: `url("${h.replace(/"/g, "%22")}")` } : {};
    }), p = L(() => {
      var h, d;
      return (((d = (h = A.state) == null ? void 0 : h.profile.user) == null ? void 0 : d.chatListBg) ?? "") !== "";
    });
    return (h, d) => (x(), y("div", Lu, [
      l("header", Hu, [
        l("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "messages-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: d[0] || (d[0] = //@ts-ignore
          (...u) => re(xn) && re(xn)(...u))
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
        l("h1", Bu, S(i.value === "messages" ? "消息" : "新朋友"), 1),
        a.value > 0 ? (x(), y("button", {
          key: 0,
          type: "button",
          class: "header-right header-mark-all",
          "data-sp-test": "mark-all-read",
          "aria-label": "全部标为已读（" + a.value + " 条未读）",
          title: "全部标为已读（" + a.value + " 条未读）",
          onClick: c
        }, [...d[4] || (d[4] = [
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
        ])], 8, Vu)) : (x(), y("span", Uu, [...d[5] || (d[5] = [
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
        class: Ce(["conversation-area", { "conversation-area--wallpaper": p.value }]),
        style: ye(f.value)
      }, [
        i.value === "messages" ? (x(), y("div", qu, [
          r.value.length === 0 ? (x(), y("p", Yu, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : Y("", !0),
          (x(!0), y(P, null, se(r.value, (u) => (x(), y("button", {
            key: u.key,
            type: "button",
            class: "conversation-card sp-conversation",
            "data-sp-test": "conversation",
            "data-conversation-kind": u.kind,
            "data-conversation-name": u.name,
            "aria-label": u.kind === "group" ? "打开群聊" : "打开与" + u.title + "的聊天",
            onClick: (m) => n("select", u)
          }, [
            ke(Fn, {
              src: u.avatar,
              name: u.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            l("span", Wu, [
              l("span", Gu, [
                l("span", Ju, S(u.title), 1),
                u.latest ? (x(), y("time", Xu, S(u.latest.time), 1)) : Y("", !0)
              ]),
              l("span", {
                class: Ce(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !u.latest }])
              }, S(re(Yp)(u.latest)), 3)
            ]),
            s.value.get(u.key) ? (x(), y("span", Qu, S(s.value.get(u.key)), 1)) : u.kind === "group" ? (x(), y("span", Zu, "群")) : Y("", !0)
          ], 8, Ku))), 128)),
          o.value.private.length === 0 ? (x(), y("p", eh, "还没有联系人。")) : Y("", !0),
          o.value.group.length === 0 ? (x(), y("p", th, "还没有群聊。")) : Y("", !0)
        ])) : (x(), y("div", nh, [
          o.value.private.length === 0 ? (x(), y("p", oh, "还没有联系人。")) : Y("", !0),
          (x(!0), y(P, null, se(o.value.private, (u) => (x(), y("button", {
            key: u.key,
            type: "button",
            class: "conversation-card friend-card",
            "data-sp-test": "friend",
            "data-conversation-kind": u.kind,
            "data-conversation-name": u.name,
            onClick: (m) => n("select", u)
          }, [
            ke(Fn, {
              src: u.avatar,
              name: u.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            l("span", rh, [
              l("span", ih, [
                l("span", ah, S(u.title), 1)
              ]),
              d[6] || (d[6] = l("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            d[7] || (d[7] = l("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, sh))), 128))
        ]))
      ], 6),
      l("nav", lh, [
        l("button", {
          type: "button",
          role: "tab",
          class: Ce(["tab-item", { "tab-item--active": i.value === "messages" }]),
          "aria-selected": i.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: d[1] || (d[1] = (u) => i.value = "messages")
        }, [...d[8] || (d[8] = [
          Ve('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, ch),
        l("button", {
          type: "button",
          role: "tab",
          class: Ce(["tab-item", { "tab-item--active": i.value === "friends" }]),
          "aria-selected": i.value === "friends",
          "data-sp-test": "tab-friends",
          onClick: d[2] || (d[2] = (u) => i.value = "friends")
        }, [...d[9] || (d[9] = [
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
        ])], 10, fh)
      ])
    ]));
  }
}), ph = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, uh = /* @__PURE__ */ be({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ le(
      di(A.activeConversation)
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
        const r = di(s);
        r && (t.value = r);
      }
    );
    function n(s) {
      t.value = s, A.activeConversation = s.name;
    }
    function o() {
      t.value = null, A.activeConversation = null;
    }
    return (s, r) => (x(), y("div", ph, [
      t.value ? (x(), Pt(Fu, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (x(), Pt(dh, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), hh = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: uh,
  chrome: "none"
}, gh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, mh = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", gh, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), xh = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: mh
}, yh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, bh = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", yh, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), vh = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: bh
}, gl = ["name", "title", "label", "place", "location"], wh = ["description", "desc", "intro", "summary", "note"], ml = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function Ro(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function xl(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Fs(e, t) {
  for (const n of t) {
    const o = xl(e[n]);
    if (o) return o;
  }
  return "";
}
function yl(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const o of e) {
    if (typeof o == "string") {
      const r = o.trim();
      r && n.push(r);
      continue;
    }
    if (!Ro(o)) continue;
    const s = Fs(o, gl);
    s && n.push(s);
    for (const r of ml)
      Array.isArray(o[r]) && n.push(...yl(o[r], t + 1));
  }
  return n;
}
function _h(e) {
  for (const t of ml)
    if (Array.isArray(e[t])) return yl(e[t], 0);
  return [];
}
function kh(e) {
  if (!Ro(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function $h(e) {
  const t = Ro(e) ? xl(e.name) : "", n = [];
  for (const o of kh(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!Ro(o)) continue;
    const s = Fs(o, gl), r = _h(o);
    !s && r.length === 0 || n.push({
      key: `place-${n.length}`,
      name: s || "未命名地点",
      description: Fs(o, wh),
      subPlaces: r
    });
  }
  return { mapName: t, places: n };
}
const Sh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Ch = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Ah = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Eh = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, Mh = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, Th = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, zh = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, Nh = { style: { "min-width": "0", flex: "1 1 auto" } }, Ih = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, Rh = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, Oh = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, jh = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, Dh = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Ph = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Fh = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = L(() => {
      var r, i;
      return $h(((i = (r = A.state) == null ? void 0 : r.assets) == null ? void 0 : i.map) ?? null);
    }), n = L(() => t.value.mapName), o = L(() => t.value.places), s = L(() => A.state !== null);
    return (r, i) => (x(), y("div", Sh, [
      l("div", Ch, [
        n.value ? (x(), y("section", Ah, [
          i[0] || (i[0] = l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          l("div", Eh, S(n.value), 1),
          l("div", Mh, S(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : Y("", !0),
        o.value.length > 0 ? (x(), y(P, { key: 1 }, [
          l("div", Th, [
            i[1] || (i[1] = l("span", null, "地区", -1)),
            l("span", null, "共 " + S(o.value.length) + " 个", 1)
          ]),
          (x(!0), y(P, null, se(o.value, (a) => (x(), y("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            l("div", zh, [
              i[2] || (i[2] = l("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              l("div", Nh, [
                l("div", Ih, S(a.name), 1),
                a.description ? (x(), y("div", Rh, S(a.description), 1)) : Y("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (x(), y("div", Oh, [
              i[3] || (i[3] = l("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              l("div", jh, [
                (x(!0), y(P, null, se(a.subPlaces, (c, f) => (x(), y("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, S(c), 1))), 128))
              ])
            ])) : Y("", !0)
          ]))), 128)),
          i[4] || (i[4] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (x(), y("div", Dh, [
          i[5] || (i[5] = l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          l("div", Ph, S(s.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Lh = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: Fh
}, Hh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Bh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Vh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Uh = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, qh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Yh = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, Kh = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, Wh = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, Gh = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, Jh = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, Xh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Qh = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, Zh = ["aria-pressed", "aria-label", "onClick"], eg = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, tg = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, ng = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, og = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, sg = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, rg = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, ig = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, ag = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = L(() => {
      var k, $;
      const w = ($ = (k = A.state) == null ? void 0 : k.assets) == null ? void 0 : $.music;
      if (!Array.isArray(w)) return [];
      const v = [];
      for (const _ of w) {
        if (!_ || typeof _ != "object") continue;
        const B = typeof _.url == "string" ? _.url.trim() : "";
        if (!B) continue;
        const Q = typeof _.title == "string" && _.title.trim() ? _.title.trim() : "未命名曲目", V = typeof _.artist == "string" && _.artist.trim() ? _.artist.trim() : "未知歌手";
        v.push({ index: v.length, title: Q, artist: V, url: B });
      }
      return v;
    }), n = L(() => t.value.length), o = L(() => A.state !== null), s = /* @__PURE__ */ le(null), r = /* @__PURE__ */ le(!1), i = /* @__PURE__ */ le(""), a = L(() => {
      const w = s.value;
      return w === null ? null : t.value.find((v) => v.index === w) ?? null;
    }), c = L(() => a.value ? i.value ? i.value : r.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, p = 0;
    function h() {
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
    function d() {
      p += 1, h(), s.value = null, r.value = !1, i.value = "";
    }
    async function u(w) {
      if (typeof Audio > "u") {
        r.value = !1, i.value = "当前环境不支持音频播放。";
        return;
      }
      const v = ++p, k = new Audio(w.url);
      k.onended = () => {
        v === p && (r.value = !1, i.value = "已播放完毕");
      }, k.onerror = () => {
        v === p && (r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = k;
      try {
        const $ = k.play();
        if ($ && typeof $.then == "function" && await $, v !== p) {
          try {
            k.pause();
          } catch {
          }
          return;
        }
        r.value = !0;
      } catch {
        if (v !== p) return;
        r.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function m(w) {
      const v = t.value.find((k) => k.index === w);
      if (v) {
        if (s.value === w && f && r.value) {
          try {
            f.pause();
          } catch {
          }
          r.value = !1, i.value = "";
          return;
        }
        h(), p += 1, s.value = w, r.value = !1, i.value = "", u(v);
      }
    }
    return Be(t, (w) => {
      s.value !== null && !w.some((v) => v.index === s.value) && d();
    }), Be(() => A.state, () => d()), _a(() => d()), Xn(() => d()), (w, v) => (x(), y("div", Hh, [
      l("div", Bh, [
        n.value > 0 ? (x(), y(P, { key: 0 }, [
          l("div", Vh, [
            v[0] || (v[0] = l("span", null, "内置音乐", -1)),
            l("span", null, "共 " + S(n.value) + " 首", 1)
          ]),
          l("section", Uh, [
            l("div", qh, [
              v[1] || (v[1] = l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              r.value ? (x(), y("span", Yh, "正在播放")) : Y("", !0)
            ]),
            a.value ? (x(), y("div", Kh, S(a.value.title), 1)) : (x(), y("div", Wh, "未选择曲目")),
            a.value ? (x(), y("div", Gh, S(a.value.artist), 1)) : Y("", !0),
            l("div", Jh, S(c.value), 1)
          ]),
          l("div", Xh, [
            v[2] || (v[2] = l("span", null, "全部曲目", -1)),
            l("span", null, S(n.value) + " 首 · 点击播放", 1)
          ]),
          l("div", Qh, [
            (x(!0), y(P, null, se(t.value, (k) => (x(), y("button", {
              key: k.index,
              type: "button",
              "aria-pressed": s.value === k.index && r.value,
              "aria-label": `${s.value === k.index && r.value ? "暂停" : "播放"} ${k.title} - ${k.artist}`,
              style: ye([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === k.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: ($) => m(k.index)
            }, [
              l("span", eg, S(s.value === k.index && r.value ? "⏸" : "▶"), 1),
              l("span", tg, [
                l("span", ng, S(k.title), 1),
                l("span", og, S(k.artist), 1)
              ]),
              l("span", sg, S(s.value === k.index && r.value ? "暂停" : "播放"), 1)
            ], 12, Zh))), 128))
          ]),
          v[3] || (v[3] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (x(), y("div", rg, [
          v[4] || (v[4] = l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          v[5] || (v[5] = l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          l("div", ig, S(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), lg = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: ag
}, cg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, fg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", cg, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), dg = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: fg
}, pg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ug = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", pg, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), hg = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: ug
}, vi = ["日", "一", "二", "三", "四", "五", "六"], wi = 64;
function Ke(e) {
  return String(e).padStart(2, "0");
}
function Ls(e) {
  return `${e.getFullYear()}-${Ke(e.getMonth() + 1)}-${Ke(e.getDate())}`;
}
function yn(e) {
  if (typeof e != "string") return null;
  const t = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(e.trim());
  if (!t) return null;
  const n = Number(t[1]), o = Number(t[2]), s = Number(t[3]), r = new Date(n, o - 1, s);
  return r.getFullYear() !== n || r.getMonth() !== o - 1 || r.getDate() !== s ? null : { date: `${n}-${Ke(o)}-${Ke(s)}`, year: n, month: o, day: s };
}
function bl(e) {
  if (e instanceof Date && Number.isFinite(e.getTime()))
    return { date: Ls(e), year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  if (typeof e == "string") {
    const n = yn(e);
    if (n) return n;
  }
  const t = /* @__PURE__ */ new Date();
  return { date: Ls(t), year: t.getFullYear(), month: t.getMonth() + 1, day: t.getDate() };
}
function gg(e) {
  return e === "all" || e === "private" || e === "group";
}
function mg(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (t === "") return "（无正文）";
  const n = Array.from(t);
  return n.length > wi ? `${n.slice(0, wi).join("")}…` : t;
}
function xg(e) {
  if (typeof e != "object" || e === null) return [];
  const t = e.records;
  return Array.isArray(t) ? t : [];
}
function yg(e) {
  var n;
  const t = [];
  for (const o of xg(e)) {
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
function bg(e, t) {
  return `${e}年 ${t}月`;
}
function vg(e) {
  const t = yn(e);
  return t ? new Date(t.year, t.month - 1, t.day).getDay() : 0;
}
function vl(e, t, n) {
  return e === n.year && t === n.month ? n.date : `${e}-${Ke(t)}-01`;
}
function wg(e, t = {}) {
  const n = bl(t.today), o = gg(t.kind) ? t.kind : "all";
  let s = Number.isInteger(t.viewYear) ? Number(t.viewYear) : n.year, r = Number.isInteger(t.viewMonth) ? Number(t.viewMonth) : n.month;
  r < 1 && (r = 12, s -= 1), r > 12 && (r = 1, s += 1);
  const i = yg(e), a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
  for (const F of i) {
    const G = F.kind === "private" ? a : c;
    G.set(F.dateTime, (G.get(F.dateTime) ?? 0) + 1);
  }
  const f = (F, G) => G === "private" ? o === "group" ? 0 : a.get(F) ?? 0 : o === "private" ? 0 : c.get(F) ?? 0, p = yn(t.selectedDate), h = p ? p.date : vl(s, r, n), d = new Date(s, r - 1, 1).getDay(), u = new Date(s, r, 0).getDate(), m = new Date(s, r - 1, 0).getDate(), w = [];
  let v = 1 - d;
  for (let F = 0; F < 6; F += 1) {
    const G = [];
    for (let ve = 0; ve < 7; ve += 1) {
      const oe = v;
      v += 1;
      let K, ie, Le;
      if (oe < 1) {
        ie = m + oe;
        const _e = r === 1 ? s - 1 : s, ae = r === 1 ? 12 : r - 1;
        K = `${_e}-${Ke(ae)}-${Ke(ie)}`, Le = !1;
      } else if (oe > u) {
        ie = oe - u;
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
        isSelected: K === h,
        count: zt + Ht,
        privateCount: zt,
        groupCount: Ht
      });
    }
    w.push({ key: `week-${F}`, days: G });
  }
  const k = i.filter((F) => F.dateTime === h && (o === "all" || F.kind === o)).sort((F, G) => F.time !== G.time ? F.time < G.time ? -1 : 1 : F.id < G.id ? -1 : F.id > G.id ? 1 : 0).map((F) => ({
    id: F.id,
    kind: F.kind,
    kindLabel: F.kind === "group" ? "群聊" : "私聊",
    conversationName: F.conversationName || "未命名会话",
    sender: F.sender,
    time: F.time,
    summary: mg(F.text),
    fullText: F.text.replace(/\s+/g, " ").trim()
  })), $ = k.length, _ = yn(h), B = vi[vg(h)] ?? "", Q = _ ? `${_.month}月${_.day}日 周${B}的聊天记录` : "聊天记录";
  let V = 0;
  for (let F = 1; F <= u; F += 1) {
    const G = `${s}-${Ke(r)}-${Ke(F)}`;
    V += f(G, "private") + f(G, "group");
  }
  return {
    year: s,
    month: r,
    monthLabel: bg(s, r),
    weekdayLabels: [...t.weekdayLabels ?? vi],
    weeks: w,
    selectedDate: h,
    selectedTitle: Q,
    selectedItems: k,
    selectedTotal: $,
    monthMessageCount: V,
    kind: o
  };
}
function _g(e) {
  const t = yn(e);
  return t ? { year: t.year, month: t.month } : null;
}
function kg(e, t, n = /* @__PURE__ */ new Date()) {
  const o = bl(n);
  return vl(e, t, o);
}
const $g = {
  class: "calendar-app",
  "data-sp-test": "calendar-app",
  style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "linear-gradient(180deg,#e8f1fd 0%,#f2f6fd 40%,#f5f8fc 100%)", color: "#0f172a", "font-family": "inherit" }
}, Sg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "6px 12px 18px", display: "flex", "flex-direction": "column", gap: "10px" } }, Cg = {
  "data-sp-test": "cal-chips",
  role: "group",
  "aria-label": "消息类型筛选",
  style: { display: "flex", gap: "8px", "flex-wrap": "wrap" }
}, Ag = ["data-sp-test", "aria-pressed", "onClick"], Eg = { style: { flex: "0 0 auto", "border-radius": "18px", background: "#ffffff", "box-shadow": "0 2px 12px rgba(70,100,160,0.08)", padding: "12px 9px 10px" } }, Mg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", "margin-bottom": "8px", padding: "0 4px" } }, Tg = {
  "data-sp-test": "cal-title",
  style: { "font-size": "16px", "font-weight": "700", "letter-spacing": "0.3px", color: "#1f2937" }
}, zg = { style: { display: "grid", "grid-template-columns": "repeat(7,1fr)", "margin-bottom": "2px" } }, Ng = ["data-sp-test", "data-in-month", "aria-label", "aria-pressed", "title", "onClick"], Ig = {
  key: 1,
  style: { display: "block", height: "13px", "margin-top": "1px" }
}, Rg = {
  "data-sp-test": "cal-month-count",
  style: { "margin-top": "7px", "text-align": "center", "font-size": "10.5px", color: "#98a0ad" }
}, Og = { style: { flex: "0 0 auto", "border-radius": "18px", background: "#ffffff", "box-shadow": "0 2px 12px rgba(70,100,160,0.08)", padding: "12px 12px 12px" } }, jg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "margin-bottom": "8px" } }, Dg = {
  "data-sp-test": "cal-day-title",
  style: { margin: "0", "font-size": "13.5px", "font-weight": "700", color: "#1f2937" }
}, Pg = {
  "data-sp-test": "cal-day-count",
  style: { flex: "none", "font-size": "11px", color: "#4f6ef0", background: "#eef3ff", padding: "2px 9px", "border-radius": "999px", "font-weight": "600" }
}, Fg = {
  key: 0,
  "data-sp-test": "cal-empty",
  style: { padding: "16px 8px", "text-align": "center", "font-size": "12px", "line-height": "1.6", color: "#94a3b8" }
}, Lg = {
  key: 1,
  "data-sp-test": "cal-events",
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Hg = ["data-message-id", "data-kind", "title"], Bg = { style: { flex: "1", "min-width": "0" } }, Vg = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, Ug = { style: { "font-size": "12px", "font-weight": "700", color: "#1f2937", "overflow-wrap": "anywhere" } }, qg = {
  key: 0,
  style: { "font-size": "10.5px", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Yg = { style: { "margin-left": "auto", flex: "none", "font-size": "10.5px", color: "#94a3b8", "white-space": "nowrap" } }, Kg = { style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.6", color: "#475569", "overflow-wrap": "anywhere" } }, Wg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ new Date(), n = /* @__PURE__ */ le(t.getFullYear()), o = /* @__PURE__ */ le(t.getMonth() + 1), s = /* @__PURE__ */ le(Ls(t)), r = /* @__PURE__ */ le("all"), i = [
      { value: "all", label: "全部", dot: "#5b7cfa" },
      { value: "private", label: "私聊", dot: "#f472b6" },
      { value: "group", label: "群聊", dot: "#34d399" }
    ], a = L(
      () => {
        var m, w;
        return wg((w = (m = A.state) == null ? void 0 : m.modules) == null ? void 0 : w.messages, {
          today: /* @__PURE__ */ new Date(),
          viewYear: n.value,
          viewMonth: o.value,
          selectedDate: s.value,
          kind: r.value
        });
      }
    );
    function c(m) {
      let w = n.value, v = o.value + m;
      v < 1 && (v = 12, w -= 1), v > 12 && (v = 1, w += 1), n.value = w, o.value = v, s.value = kg(w, v, /* @__PURE__ */ new Date());
    }
    function f(m) {
      s.value = m.date;
      const w = _g(m.date);
      w && (w.year !== n.value || w.month !== o.value) && (n.value = w.year, o.value = w.month);
    }
    function p(m) {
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
    function h(m) {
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
    const d = {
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
    function u(m) {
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
    return (m, w) => (x(), y("div", $g, [
      l("div", Sg, [
        l("div", Cg, [
          (x(), y(P, null, se(i, (v) => l("button", {
            key: v.value,
            type: "button",
            "data-sp-test": "cal-chip-" + v.value,
            "aria-pressed": r.value === v.value,
            style: ye(p(v.value)),
            onClick: (k) => r.value = v.value
          }, [
            l("span", {
              "aria-hidden": "true",
              style: ye({ width: "8px", height: "8px", borderRadius: "50%", background: v.dot, display: "inline-block" })
            }, null, 4),
            Je(" " + S(v.label), 1)
          ], 12, Ag)), 64))
        ]),
        l("section", Eg, [
          l("div", Mg, [
            l("button", {
              type: "button",
              "data-sp-test": "cal-prev",
              "aria-label": "上个月",
              title: "上个月",
              style: d,
              onClick: w[0] || (w[0] = (v) => c(-1))
            }, "‹"),
            l("div", Tg, S(a.value.monthLabel), 1),
            l("button", {
              type: "button",
              "data-sp-test": "cal-next",
              "aria-label": "下个月",
              title: "下个月",
              style: d,
              onClick: w[1] || (w[1] = (v) => c(1))
            }, "›")
          ]),
          l("div", zg, [
            (x(!0), y(P, null, se(a.value.weekdayLabels, (v) => (x(), y("div", {
              key: v,
              style: { "text-align": "center", "font-size": "11px", color: "#8b93a1", padding: "3px 0" }
            }, S(v), 1))), 128))
          ]),
          (x(!0), y(P, null, se(a.value.weeks, (v) => (x(), y("div", {
            key: v.key,
            style: { display: "grid", "grid-template-columns": "repeat(7,1fr)", gap: "2px 0" }
          }, [
            (x(!0), y(P, null, se(v.days, (k) => (x(), y("button", {
              key: k.date,
              type: "button",
              "data-sp-test": "cal-cell-" + k.date,
              "data-in-month": k.inMonth,
              "aria-label": k.date + (k.count > 0 ? "，" + k.count + " 条手机消息" : ""),
              "aria-pressed": k.isSelected,
              title: k.date + (k.count > 0 ? " · " + k.count + " 条手机消息" : ""),
              style: ye(h(k)),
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
              }, S(k.count), 5)) : (x(), y("span", Ig))
            ], 12, Ng))), 128))
          ]))), 128)),
          l("div", Rg, "本月共 " + S(a.value.monthMessageCount) + " 条手机消息", 1)
        ]),
        l("section", Og, [
          l("div", jg, [
            l("h3", Dg, S(a.value.selectedTitle), 1),
            l("span", Pg, S(a.value.selectedTotal) + " 条", 1)
          ]),
          a.value.selectedItems.length === 0 ? (x(), y("div", Fg, " 这一天没有" + S(r.value === "all" ? "" : r.value === "private" ? "私聊" : "群聊") + "手机消息 ", 1)) : (x(), y("div", Lg, [
            (x(!0), y(P, null, se(a.value.selectedItems, (v) => (x(), y("article", {
              key: v.id,
              "data-sp-test": "cal-event",
              "data-message-id": v.id,
              "data-kind": v.kind,
              title: v.fullText,
              style: { display: "flex", "align-items": "flex-start", gap: "8px", padding: "9px 10px", "border-radius": "12px", background: "#f8fafc", border: "1px solid #eef1f6" }
            }, [
              l("span", {
                style: ye(u(v.kind))
              }, S(v.kindLabel), 5),
              l("div", Bg, [
                l("div", Vg, [
                  l("span", Ug, S(v.conversationName), 1),
                  v.sender && v.sender !== v.conversationName ? (x(), y("span", qg, "· " + S(v.sender), 1)) : Y("", !0),
                  l("span", Yg, S(v.time), 1)
                ]),
                l("div", Kg, S(v.summary), 1)
              ])
            ], 8, Hg))), 128))
          ]))
        ]),
        w[2] || (w[2] = l("p", { style: { margin: "0 3px", "font-size": "10.5px", "line-height": "1.65", color: "#98a0ad" } }, " 聊天日历：按手机消息总账的发送日期聚合，有消息的日期带蓝色数字标记。AI 日程/事件格式尚未定义，本版不显示日程；点日期可查看当天记录。 ", -1))
      ])
    ]));
  }
}), Gg = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Wg
}, Jg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Xg = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", Jg, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Qg = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: Xg
}, Zg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, e1 = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", Zg, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), t1 = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: e1
}, _i = 72;
function Hs(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function n1(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Ut(e, t) {
  for (const n of t) {
    const o = n1(e[n]);
    if (o) return o;
  }
  return "";
}
function et(e) {
  return String(e).padStart(2, "0");
}
function o1(e) {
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
function s1(e) {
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
function r1(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function i1(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${et(t.getMonth() + 1)}-${et(t.getDate())} ${et(t.getHours())}:${et(t.getMinutes())}` : "";
}
function a1(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function ki(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > _i ? `${n.slice(0, _i).join("")}…` : t, fullText: t };
}
function l1(e, t) {
  if (typeof e == "string") {
    const { summary: k, fullText: $ } = ki(e);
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
  if (!Hs(e)) return null;
  const n = Ut(e, ["id", "messageId", "msgId"]), o = Ut(e, ["kind", "conversationKind", "type"]), s = o === "group" ? "群聊" : o === "private" ? "私聊" : "", r = o === "group" ? "group" : o === "private" ? "private" : "all", i = Ut(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", a = Ut(e, ["sender", "senderName", "nickname", "speaker", "from"]), c = Ut(e, ["text", "content", "body", "message", "raw"]), f = o1(n), p = Ut(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), h = Ut(e, ["time", "sentTime"]), d = r1(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let u = 0;
  p && (u = s1(p)), !u && d && (u = d), !u && f && (u = f.timeMs);
  let m = "";
  if (p) {
    const k = p.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(k)) {
      const _ = h || (f == null ? void 0 : f.time) || a1(p);
      m = _ ? `${k} ${_}` : p;
    } else
      m = h && p !== h ? `${p} ${h}` : p;
  } else f ? m = `${f.dateTime.slice(0, 10)} ${h || f.time}` : d ? m = i1(d) : h && (m = h);
  m || (m = "时间未知");
  const { summary: w, fullText: v } = ki(c);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: s,
    conversation: i,
    sender: a,
    timeLabel: m,
    summary: w,
    fullText: v,
    unread: e.unread === !0,
    kind: r,
    sortMs: u,
    order: t
  };
}
function c1(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Hs(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Hs(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function f1(e, t = 50, n = {}) {
  const { list: o, readable: s } = c1(e), r = o.length, i = typeof n.query == "string" ? n.query.trim().toLowerCase() : "", a = n.kind === "private" || n.kind === "group" ? n.kind : "all", c = n.unreadOnly === !0, f = i !== "" || a !== "all" || c;
  if (!s || r === 0) return { total: r, matched: 0, rows: [], hasMore: !1, readable: s, filtered: f };
  const p = [];
  for (let m = 0; m < o.length; m++) {
    const w = l1(o[m], m);
    w && p.push(w);
  }
  const h = p.filter((m) => !(a !== "all" && m.kind !== a || c && !m.unread || i !== "" && ![m.id, m.conversation, m.sender, m.fullText, m.summary].join(`
`).toLowerCase().includes(i)));
  h.sort((m, w) => m.sortMs !== w.sortMs ? w.sortMs - m.sortMs : w.order - m.order);
  const d = Number.isFinite(t) && t > 0 ? Math.floor(t) : 50, u = h.slice(0, d).map((m) => ({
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
    matched: h.length,
    rows: u,
    hasMore: h.length > d,
    readable: !0,
    filtered: f
  };
}
const d1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, p1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, u1 = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, h1 = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, g1 = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, m1 = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, x1 = {
  key: 0,
  role: "alert",
  "data-sp-test": "delete-error",
  style: { "margin-top": "4px", padding: "5px 9px", "border-radius": "9px", background: "#fef2f2", color: "#b91c1c", "font-size": "11px", "line-height": "1.5" }
}, y1 = {
  "data-sp-test": "mm-filters",
  style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, b1 = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, v1 = ["data-sp-test", "aria-pressed", "onClick"], w1 = { style: { "margin-left": "auto", display: "inline-flex", "align-items": "center", gap: "4px", "font-size": "11px", "line-height": "1.6", color: "#64748b", cursor: "pointer" } }, _1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, k1 = { "data-sp-test": "mm-count" }, $1 = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, S1 = {
  style: { "font-size": "26px", "line-height": "1.2" },
  "aria-hidden": "true"
}, C1 = { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, A1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, E1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, M1 = ["title"], T1 = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, z1 = {
  key: 1,
  "data-sp-test": "mm-unread-tag",
  style: { flex: "0 0 auto", padding: "2px 6px", "border-radius": "999px", background: "#fee2e2", color: "#dc2626", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }
}, N1 = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, I1 = {
  key: 2,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, R1 = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, O1 = ["data-conversation-name", "aria-label", "onClick"], j1 = ["data-message-id", "aria-label", "title", "onClick"], D1 = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, P1 = {
  key: 0,
  "data-sp-test": "delete-hint",
  style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "padding-top": "4px", "border-top": "1px dashed #fecaca", "font-size": "10.5px", "line-height": "1.5", color: "#b45309" }
}, F1 = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, L1 = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, H1 = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ le(""), n = /* @__PURE__ */ le("all"), o = /* @__PURE__ */ le(!1), s = [
      { value: "all", label: "全部" },
      { value: "private", label: "私聊" },
      { value: "group", label: "群聊" }
    ], r = L(
      () => {
        var k, $;
        return f1(($ = (k = A.state) == null ? void 0 : k.modules) == null ? void 0 : $.messages, 50, {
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
    function p(k) {
      if (!k.id) return;
      if (f.value = null, c.value !== k.id) {
        c.value = k.id;
        return;
      }
      const $ = yp(k.id);
      c.value = null, $.ok || (f.value = $.error ?? "删除失败，请稍后重试。");
    }
    function h() {
      c.value = null;
    }
    function d(k) {
      !k.conversation || k.conversation === "未命名会话" || Fd(k.conversation);
    }
    const u = {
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
    function v(k) {
      return k === "群聊" ? "background:#ecfdf5;color:#047857;" : k === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (k, $) => (x(), y("div", d1, [
      l("div", p1, [
        r.value.readable && r.value.total > 0 ? (x(), y(P, { key: 0 }, [
          l("section", u1, [
            $[3] || ($[3] = l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "可删除")
            ], -1)),
            l("div", h1, [
              l("span", g1, S(r.value.total), 1),
              $[2] || ($[2] = l("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            l("div", m1, S(w.value), 1),
            $[4] || ($[4] = l("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 点记录右侧「删除」再点「确认删除」可从手机总账移除这条；不会改动酒馆聊天正文，刷新/重扫也不会再出现。 ", -1)),
            f.value ? (x(), y("div", x1, " ⚠️ " + S(f.value), 1)) : Y("", !0)
          ]),
          l("div", y1, [
            ko(l("input", {
              "onUpdate:modelValue": $[0] || ($[0] = (_) => t.value = _),
              type: "search",
              "data-sp-test": "mm-search",
              "aria-label": "搜索消息",
              placeholder: "搜索：内容 / 会话 / 发言人 / 编号",
              style: { width: "100%", "box-sizing": "border-box", padding: "8px 12px", border: "1px solid #e2e8f0", "border-radius": "10px", background: "#f8fafc", color: "#0f172a", "font-size": "12.5px", "line-height": "1.5", outline: "none", "font-family": "inherit" }
            }, null, 512), [
              [Qa, t.value]
            ]),
            l("div", b1, [
              (x(), y(P, null, se(s, (_) => l("button", {
                key: _.value,
                type: "button",
                "data-sp-test": "mm-kind-" + _.value,
                "aria-pressed": n.value === _.value,
                style: ye(a(n.value === _.value)),
                onClick: (B) => n.value = _.value
              }, S(_.label), 13, v1)), 64)),
              l("label", w1, [
                ko(l("input", {
                  "onUpdate:modelValue": $[1] || ($[1] = (_) => o.value = _),
                  type: "checkbox",
                  "data-sp-test": "mm-unread-only",
                  style: { margin: "0", "accent-color": "#6366f1" }
                }, null, 512), [
                  [ld, o.value]
                ]),
                $[5] || ($[5] = Je(" 只看未读 ", -1))
              ]),
              r.value.filtered ? (x(), y("button", {
                key: 0,
                type: "button",
                "data-sp-test": "mm-clear",
                style: { padding: "3px 9px", border: "1px solid #e2e8f0", "border-radius": "999px", background: "#fff", color: "#64748b", "font-size": "11px", "font-weight": "600", "line-height": "1.6", cursor: "pointer", "font-family": "inherit" },
                onClick: i
              }, "清除筛选")) : Y("", !0)
            ])
          ]),
          l("div", _1, [
            $[6] || ($[6] = l("span", null, "最近消息", -1)),
            l("span", k1, S(r.value.filtered ? "匹配 " + r.value.matched + " · 显示 " + r.value.rows.length + " / 总账 " + r.value.total : "显示 " + r.value.rows.length + " / " + r.value.total) + " 条", 1)
          ]),
          r.value.rows.length === 0 ? (x(), y("div", $1, [
            l("span", S1, S(r.value.filtered ? "🔎" : "🗂️"), 1),
            l("div", C1, S(r.value.filtered ? "没有符合条件的消息" : "暂无可读记录"), 1),
            l("div", A1, S(r.value.filtered ? "换个关键词或筛选条件试试；搜索范围为内容、会话名、发言人和消息编号。" : "记录格式无法识别时不会显示，也不会被本页修改。"), 1),
            r.value.filtered ? (x(), y("button", {
              key: 0,
              type: "button",
              "data-sp-test": "mm-clear-empty",
              style: { "margin-top": "2px", padding: "5px 14px", border: "none", "border-radius": "10px", background: "#6366f1", color: "#fff", "font-size": "12px", "font-weight": "600", cursor: "pointer", "font-family": "inherit" },
              onClick: i
            }, "清除筛选，查看全部")) : Y("", !0)
          ])) : (x(), y("div", E1, [
            (x(!0), y(P, null, se(r.value.rows, (_) => (x(), y("article", {
              key: _.key,
              title: _.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              l("div", T1, [
                _.kindLabel ? (x(), y("span", {
                  key: 0,
                  style: ye([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, v(_.kindLabel)])
                }, S(_.kindLabel), 5)) : Y("", !0),
                _.unread ? (x(), y("span", z1, "未读")) : Y("", !0),
                l("span", N1, S(_.conversation), 1),
                _.sender && _.sender !== _.conversation ? (x(), y("span", I1, "· " + S(_.sender), 1)) : Y("", !0),
                l("span", R1, S(_.timeLabel), 1),
                _.conversation && _.conversation !== "未命名会话" ? (x(), y("button", {
                  key: 3,
                  type: "button",
                  "data-sp-test": "mm-open-chat",
                  "data-conversation-name": _.conversation,
                  "aria-label": "进入与" + _.conversation + "的聊天",
                  title: "进入这个聊天",
                  style: u,
                  onClick: (B) => d(_)
                }, "去聊天", 8, O1)) : Y("", !0),
                _.id ? (x(), y("button", {
                  key: 4,
                  type: "button",
                  "data-sp-test": "delete-message",
                  "data-message-id": _.id,
                  "aria-label": (c.value === _.id ? "确认删除消息 " : "删除消息 ") + _.id,
                  title: c.value === _.id ? "再点一次确认删除（只删手机总账，不影响酒馆聊天）" : "从手机消息总账删除这条",
                  style: ye(m(_)),
                  onClick: (B) => p(_)
                }, S(c.value === _.id ? "确认删除" : "删除"), 13, j1)) : Y("", !0)
              ]),
              l("div", D1, S(_.summary), 1),
              c.value === _.id ? (x(), y("div", P1, [
                $[7] || ($[7] = l("span", null, "再点一次「确认删除」：只删手机总账，酒馆聊天正文不动，刷新/重扫不会复活。", -1)),
                l("button", {
                  type: "button",
                  "data-sp-test": "delete-cancel",
                  style: { flex: "0 0 auto", padding: "2px 8px", border: "1px solid #e2e8f0", "border-radius": "8px", background: "#fff", color: "#64748b", "font-size": "10.5px", cursor: "pointer" },
                  onClick: h
                }, "取消")
              ])) : Y("", !0)
            ], 8, M1))), 128))
          ])),
          $[8] || ($[8] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。删除只影响手机总账。 ", -1))
        ], 64)) : r.value.readable ? (x(), y("div", L1, [...$[10] || ($[10] = [
          l("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          l("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          l("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。收到并保存消息后会自动出现。 ", -1)
        ])])) : (x(), y("div", F1, [...$[9] || ($[9] = [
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
}), B1 = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: H1
}, wl = 1200, Oo = 20, Bs = 40, V1 = "…";
function Ft(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Rt(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const U1 = /^[0-9A-F]{18}$/;
function Vs(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function _l(e) {
  if (!e) return [];
  const t = e.modules;
  if (!Ft(t)) return [];
  const n = t.messages;
  return !Ft(n) || !Array.isArray(n.records) ? [] : n.records;
}
function q1(e) {
  if (!Ft(e)) return null;
  const t = Rt(e.id);
  if (!t || !U1.test(t)) return null;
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
    if (!Ft(r)) continue;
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
    if (!Ft(r)) continue;
    const i = Rt(r.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function kl(e, t = Oo) {
  const n = _l(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = q1(i);
    a !== null && o.set(a.id, a);
  }
  if (o.size === 0) return [];
  const s = [...o.values()].sort((i, a) => i.id < a.id ? -1 : i.id > a.id ? 1 : 0), r = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return s.slice(Math.max(s.length - r, 0));
}
function $l(e) {
  const t = e == null ? void 0 : e.modules;
  if (!Ft(t)) return;
  const n = t.prompts;
  if (!Ft(n)) return;
  const o = n.referenceLimit;
  return typeof o == "number" && Number.isFinite(o) && o > 0 ? Math.floor(o) : void 0;
}
function Y1(e) {
  var s, r;
  if (!e) return "none";
  const t = ((r = (s = e.settings) == null ? void 0 : s.enabledModules) == null ? void 0 : r.prompts) !== !1 ? "on" : "off", n = _l(e);
  let o = "";
  for (let i = n.length - 1; i >= 0; i -= 1) {
    const a = n[i], c = Ft(a) ? Rt(a.id) : void 0;
    if (c) {
      o = c;
      break;
    }
  }
  return [
    t,
    n.length,
    o,
    String($l(e) ?? ""),
    wr(e).join("|"),
    _r(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function K1(e, t = Bs) {
  const n = Vs(t, Bs, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const s = Array.from(o);
  return s.length <= n ? o : s.slice(0, n).join("") + V1;
}
function $i(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const s = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${s} 等 ${t.length} 个` : `${e}：${s}`;
}
function W1(e, t) {
  const n = K1(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const G1 = [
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
  const s = wr(e), r = _r(e), i = [G1, ""];
  return i.push($i("可用私聊对象（网名）", s, n)), i.push($i("可用群聊", r, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function Sl(e, t = {}) {
  const n = Vs(t.maxChars, wl, 200, 2e4), o = Vs(t.summaryChars, Bs, 1, 500), s = t.referenceLimit ?? Oo, r = typeof s == "number" && Number.isFinite(s) ? Math.floor(s) : Oo, i = wr(e), a = _r(e), f = kl(e, r).map((m) => W1(m, o));
  let p = i.length, h = a.length, d = f.slice(), u = hs(e, d, p, h);
  for (; u.length > n && d.length > 0; )
    d = d.slice(1), u = hs(e, d, p, h);
  for (const m of [0.5, 0.25, 0]) {
    if (u.length <= n) break;
    p = Math.floor(i.length * m), h = Math.floor(a.length * m), u = hs(e, d, p, h);
  }
  return u.length > n && (u = u.slice(0, n)), u;
}
const jo = "smallphone", J1 = {
  IN_CHAT: 1
}, X1 = {
  SYSTEM: 0
}, Us = J1.IN_CHAT, qs = 4, Ys = X1.SYSTEM, Ks = !1;
function Q1() {
  var t, n, o;
  return ((o = (n = (t = A.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function Cl() {
  return $l(A.state);
}
let Si = !1;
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
function Z1() {
  return Qo() !== null;
}
let Xt = "", un = jo;
function Al(e, t, n) {
  const o = Q1(), s = {
    ...n,
    referenceLimit: n.referenceLimit ?? Cl()
  }, r = o ? Sl(A.state, s) : "";
  return r === "" ? Xt === "" ? !1 : (e(t, "", Us, qs, Ks, Ys), Xt = "", !0) : r === Xt ? !1 : (e(t, r, Us, qs, Ks, Ys), Xt = r, !0);
}
let Ln = null, El = [], Ws = {};
function Ml(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : jo;
  Ws = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, un = t, Tl();
  const n = Qo();
  if (n === null)
    return Si || (Si = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Gs;
  const o = () => {
    try {
      Al(n, un, Ws);
    } catch (s) {
      console.warn("[小手机] 刷新提示词注入失败：", s);
    }
  };
  try {
    Ln = Be(
      () => Y1(A.state),
      () => o(),
      { flush: "post" }
    );
  } catch (s) {
    Ln = null, console.warn("[小手机] 无法监听提示词状态变化：", s);
  }
  if (gr())
    for (const s of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        El.push(tn(s, () => o()));
      } catch {
      }
  return o(), Gs;
}
function em() {
  const e = Qo();
  if (e !== null)
    try {
      Al(e, un, Ws);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function Tl() {
  if (Ln !== null) {
    try {
      Ln();
    } catch {
    }
    Ln = null;
  }
  for (const e of El.splice(0))
    try {
      e();
    } catch {
    }
}
function Gs() {
  Tl();
  const e = Qo();
  if (e === null) {
    Xt = "", un = jo;
    return;
  }
  try {
    Xt !== "" && e(un, "", Us, qs, Ks, Ys);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    Xt = "", un = jo;
  }
}
const tm = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, nm = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, om = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, sm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, rm = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, im = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, am = ["aria-pressed", "disabled"], lm = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, cm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, fm = { style: { "font-weight": "400", color: "#94a3b8" } }, dm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, pm = { style: { "font-weight": "400", color: "#94a3b8" } }, um = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, hm = { style: { display: "flex", gap: "8px" } }, gm = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, mm = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, Ci = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", Ai = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", gs = "font-size:12px;font-weight:600;color:#0f172a;", xm = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = L(() => Cl() ?? Oo), n = L(() => Sl(A.state, { referenceLimit: t.value })), o = L(() => kl(A.state, t.value).length), s = wl, r = L(() => n.value.length), i = L(() => r.value >= s), a = L(() => {
      var d, u, m;
      return ((m = (u = (d = A.state) == null ? void 0 : d.settings) == null ? void 0 : u.enabledModules) == null ? void 0 : m.prompts) !== !1;
    }), c = /* @__PURE__ */ le(!0), f = /* @__PURE__ */ le("idle");
    Yo(() => {
      c.value = Z1(), Ml();
    });
    function p() {
      const d = A.state;
      d && (!d.settings || typeof d.settings != "object" || ((!d.settings.enabledModules || typeof d.settings.enabledModules != "object") && (d.settings.enabledModules = {}), d.settings.enabledModules.prompts = !a.value, on(), em()));
    }
    async function h() {
      f.value = "idle";
      const d = n.value;
      try {
        const u = typeof navigator < "u" ? navigator.clipboard : void 0;
        if (!u || typeof u.writeText != "function") throw new Error("clipboard unavailable");
        await u.writeText(d), f.value = "copied";
      } catch {
        f.value = "failed";
      }
    }
    return Be(f, (d) => {
      d !== "idle" && setTimeout(() => {
        f.value === d && (f.value = "idle");
      }, 2e3);
    }), (d, u) => (x(), y("div", tm, [
      l("div", nm, [
        l("section", om, [
          l("div", sm, [
            u[0] || (u[0] = l("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            l("span", rm, S(a.value ? "已开启" : "已关闭"), 1)
          ]),
          l("div", im, [
            u[1] || (u[1] = l("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              l("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              l("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            l("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !re(A).state,
              style: ye([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: p
            }, [
              l("span", {
                style: ye([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, am)
          ]),
          c.value ? Y("", !0) : (x(), y("div", lm, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        l("section", { style: Ci }, [
          l("div", { style: Ai }, "当前提示词"),
          l("div", cm, [
            u[2] || (u[2] = l("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            l("span", { style: gs }, [
              Je(S(o.value) + " 条", 1),
              l("span", fm, "（上限 " + S(t.value) + "）", 1)
            ])
          ]),
          l("div", dm, [
            u[3] || (u[3] = l("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            l("span", {
              style: ye(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : gs)
            }, [
              Je(S(r.value) + " 字符", 1),
              l("span", pm, "（上限 " + S(re(s)) + "）", 1)
            ], 4)
          ]),
          l("div", um, [
            u[4] || (u[4] = l("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            l("span", { style: gs }, S(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        l("div", hm, [
          l("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: h
          }, S(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (x(), y("div", gm, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : Y("", !0),
        l("section", { style: Ci }, [
          l("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            l("span", { style: Ai }, "提示词预览"),
            u[5] || (u[5] = l("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          l("pre", mm, S(n.value), 1),
          u[6] || (u[6] = l("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        u[7] || (u[7] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), ym = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: xm
}, Ei = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function zl(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Et(e) {
  return typeof e == "string" ? e.trim() : "";
}
function bm(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function Nl(e) {
  return Ei[bm(e) % Ei.length];
}
function Il(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function vm(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function Mi(e) {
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
function Ti(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function wm(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!zl(o)) continue;
    const s = Et(o.id) || `contact-${n + 1}`, r = Et(o.nickname), i = Et(o.name), a = r || i || "未命名联系人", c = vm(o.roleCode), f = [];
    i && i !== a && f.push(i), c && f.push(`角色码 ${c}`), t.push({
      key: `c-${n}-${s}`,
      id: s,
      displayName: a,
      meta: f.join(" · "),
      avatar: Et(o.avatar),
      initial: Il(a),
      tint: Nl(s || a)
    });
  }
  return t;
}
function _m(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!zl(o)) continue;
    const s = Et(o.id) || `group-${n + 1}`, r = Et(o.name) || "未命名群聊", i = Mi(o.mainMembers).map(Ti), a = Mi(o.otherMembers).map(Ti);
    t.push({
      key: `g-${n}-${s}`,
      id: s,
      name: r,
      description: Et(o.description),
      members: [...i, ...a],
      avatar: Et(o.avatar),
      initial: Il(r),
      tint: Nl(`group:${s || r}`)
    });
  }
  return t;
}
const km = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, $m = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Sm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Cm = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Am = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, Em = ["src"], Mm = { style: { "min-width": "0", flex: "1 1 auto" } }, Tm = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, zm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Nm = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Im = ["aria-pressed", "aria-label", "onClick"], Rm = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, Om = ["src", "onError"], jm = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Dm = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Pm = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Fm = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Lm = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Hm = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Bm = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Vm = { style: { display: "flex", "align-items": "center", gap: "10px" } }, Um = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, qm = ["src", "onError"], Ym = { style: { "min-width": "0", flex: "1 1 auto" } }, Km = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Wm = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, Gm = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, Jm = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Xm = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Qm = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    const t = L(() => {
      var p, h;
      return wm((h = (p = A.state) == null ? void 0 : p.profile) == null ? void 0 : h.contacts);
    }), n = L(() => {
      var p, h;
      return _m((h = (p = A.state) == null ? void 0 : p.profile) == null ? void 0 : h.groups);
    }), o = L(() => A.state !== null), s = /* @__PURE__ */ le({}), r = /* @__PURE__ */ le(null), i = L(() => t.value.find((p) => p.key === r.value) ?? null);
    function a(p) {
      s.value[p] || (s.value = { ...s.value, [p]: !0 });
    }
    function c(p) {
      r.value = p.key;
    }
    function f() {
      r.value = null;
    }
    return Be(t, (p) => {
      r.value && !p.some((h) => h.key === r.value) && (r.value = null);
    }), (p, h) => (x(), y("div", km, [
      l("div", $m, [
        l("div", Sm, [
          h[1] || (h[1] = l("span", null, "角色卡联系人", -1)),
          l("span", null, "联系人 " + S(t.value.length) + " · 群聊 " + S(n.value.length), 1)
        ]),
        i.value ? (x(), y("section", Cm, [
          l("span", Am, [
            i.value.avatar && !s.value[i.value.key] ? (x(), y("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: h[0] || (h[0] = (d) => a(i.value.key))
            }, null, 40, Em)) : (x(), y("span", {
              key: 1,
              style: ye([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, S(i.value.initial), 5))
          ]),
          l("div", Mm, [
            h[2] || (h[2] = l("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            l("div", Tm, S(i.value.displayName), 1),
            h[3] || (h[3] = l("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          l("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : Y("", !0),
        l("div", zm, [
          h[4] || (h[4] = l("span", null, "联系人", -1)),
          l("span", null, S(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (x(), y("div", Nm, [
          (x(!0), y(P, null, se(t.value, (d) => (x(), y("button", {
            key: d.key,
            type: "button",
            "aria-pressed": r.value === d.key,
            "aria-label": `${d.displayName}：查看通话提示`,
            style: ye([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === d.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (u) => c(d)
          }, [
            l("span", Rm, [
              d.avatar && !s.value[d.key] ? (x(), y("img", {
                key: 0,
                src: d.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (u) => a(d.key)
              }, null, 40, Om)) : (x(), y("span", {
                key: 1,
                style: ye([{ background: d.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, S(d.initial), 5))
            ]),
            l("span", jm, [
              l("span", Dm, S(d.displayName), 1),
              d.meta ? (x(), y("span", Pm, S(d.meta), 1)) : Y("", !0)
            ]),
            h[5] || (h[5] = l("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, Im))), 128))
        ])) : (x(), y("div", Fm, [
          h[6] || (h[6] = l("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          h[7] || (h[7] = l("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          l("div", Lm, S(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        l("div", Hm, [
          h[8] || (h[8] = l("span", null, "群聊", -1)),
          l("span", null, S(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (x(), y("div", Bm, [
          (x(!0), y(P, null, se(n.value, (d) => (x(), y("article", {
            key: d.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            l("div", Vm, [
              l("span", Um, [
                d.avatar && !s.value[d.key] ? (x(), y("img", {
                  key: 0,
                  src: d.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (u) => a(d.key)
                }, null, 40, qm)) : (x(), y("span", {
                  key: 1,
                  style: ye([{ background: d.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, S(d.initial), 5))
              ]),
              l("div", Ym, [
                l("div", Km, S(d.name), 1),
                d.description ? (x(), y("div", Wm, S(d.description), 1)) : Y("", !0)
              ]),
              h[9] || (h[9] = l("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            d.members.length > 0 ? (x(), y("div", Gm, [
              h[10] || (h[10] = l("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              Je(" " + S(d.members.join("、")), 1)
            ])) : Y("", !0)
          ]))), 128))
        ])) : (x(), y("div", Jm, [
          h[11] || (h[11] = l("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          h[12] || (h[12] = l("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          l("div", Xm, S(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        h[13] || (h[13] = l("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), Zm = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: Qm
}, ex = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, tx = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", ex, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), nx = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: tx
}, ox = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, sx = /* @__PURE__ */ be({
  __name: "View",
  setup(e) {
    return (t, n) => (x(), y("div", ox, [...n[0] || (n[0] = [
      Ve('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), rx = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: sx
}, ix = "0.1.1", ax = {
  version: ix
}, zi = ax.version;
function He(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e) ? e : {};
}
function Wt(e) {
  return Array.isArray(e) ? e : [];
}
function ue(e, t = "") {
  return typeof e == "string" ? e : t;
}
function Rl(e) {
  const t = Number(e);
  return !Number.isInteger(t) || t < 0 || t > 255 ? "--" : t.toString(16).toUpperCase().padStart(2, "0");
}
function lx(e) {
  const t = He(He(He(e).profile).user), n = Rl(t.roleCode ?? 0);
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
function cx(e) {
  const t = Wt(He(He(e).profile).contacts), n = [];
  for (const o of t) {
    const s = He(o), r = ue(s.name), i = ue(s.nickname);
    !r && !i || n.push({
      id: ue(s.id),
      name: r,
      nickname: i,
      roleLabel: Rl(s.roleCode),
      avatar: ue(s.avatar)
    });
  }
  return n;
}
function fx(e) {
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
function dx(e) {
  const t = He(He(e).assets), n = Wt(t.randomAvatars).filter((a) => typeof a == "string" && a !== "").map((a, c) => ({ url: a, label: `随机头像 ${c + 1}` })), o = Wt(t.backgrounds).filter((a) => typeof a == "string" && a !== "").map((a, c) => ({ url: a, label: `背景 ${c + 1}` })), s = Wt(t.fonts).map((a) => He(a)).filter((a) => ue(a.name) !== "" || ue(a.url) !== "").map((a) => ({ name: ue(a.name) || "未命名字体", url: ue(a.url) })), r = Wt(t.music).map((a) => He(a)).filter((a) => ue(a.title) !== "" || ue(a.url) !== "").map((a) => ({ title: ue(a.title) || "未命名曲目", artist: ue(a.artist), url: ue(a.url) })), i = Wt(t.stickers).map((a) => He(a)).filter((a) => ue(a.name) !== "" || ue(a.url) !== "").map((a) => ({ name: ue(a.name) || "未命名表情", url: ue(a.url) }));
  return { avatars: n, backgrounds: o, fonts: s, music: r, stickers: i };
}
const px = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, ux = { class: "old-header settings-header" }, hx = { class: "settings-scroll" }, gx = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, mx = { class: "settings-card" }, xx = ["data-stat-key", "data-sp-test", "aria-expanded", "aria-label", "onClick"], yx = { class: "settings-row-text" }, bx = { class: "settings-row-title" }, vx = { class: "settings-row-sub" }, wx = ["data-sp-test"], _x = ["data-field"], kx = { class: "settings-kv-label" }, $x = { class: "settings-kv-value" }, Sx = { class: "settings-detail-subtitle" }, Cx = {
  key: 0,
  class: "settings-empty-line"
}, Ax = ["src"], Ex = { class: "settings-contact-main" }, Mx = { class: "settings-contact-name" }, Tx = { class: "settings-contact-sub" }, zx = ["title"], Nx = { class: "settings-detail-subtitle" }, Ix = {
  key: 1,
  class: "settings-empty-line"
}, Rx = ["src"], Ox = { class: "settings-contact-main" }, jx = { class: "settings-contact-name" }, Dx = { class: "settings-contact-sub" }, Px = { class: "settings-detail-subtitle" }, Fx = {
  key: 0,
  class: "settings-empty-line"
}, Lx = {
  key: 1,
  class: "settings-thumb-grid"
}, Hx = { class: "settings-thumb" }, Bx = ["src", "alt", "title"], Vx = { class: "settings-detail-subtitle" }, Ux = {
  key: 2,
  class: "settings-empty-line"
}, qx = {
  key: 3,
  class: "settings-thumb-grid"
}, Yx = { class: "settings-thumb" }, Kx = ["src", "alt", "title"], Wx = { class: "settings-detail-subtitle" }, Gx = {
  key: 4,
  class: "settings-empty-line"
}, Jx = { class: "settings-kv-label" }, Xx = { class: "settings-kv-value" }, Qx = {
  key: 0,
  style: { "margin-left": "6px", color: "#4f6ef0", "font-size": "10.5px" }
}, Zx = {
  key: 0,
  class: "settings-empty-line"
}, e0 = { class: "settings-music-index" }, t0 = { class: "settings-contact-main" }, n0 = { class: "settings-music-title" }, o0 = { class: "settings-music-artist" }, s0 = {
  key: 0,
  class: "settings-empty-line"
}, r0 = {
  key: 1,
  class: "settings-sticker-grid"
}, i0 = ["title"], a0 = ["src", "alt"], l0 = { class: "settings-thumb-name" }, c0 = {
  class: "settings-section",
  "aria-label": "模块开关"
}, f0 = { class: "settings-section-title" }, d0 = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, p0 = ["data-module-id"], u0 = { class: "settings-row-text" }, h0 = { class: "settings-row-title" }, g0 = { class: "toggle-switch" }, m0 = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], x0 = { class: "settings-footer" }, y0 = ["data-version"], b0 = /* @__PURE__ */ be({
  __name: "SettingsApp",
  setup(e) {
    const t = L(
      () => {
        var v, k;
        return ((k = (v = A.state) == null ? void 0 : v.settings) == null ? void 0 : k.enabledModules) ?? {};
      }
    ), n = L(
      () => Pn.filter((v) => t.value[v.id] !== !1).length
    ), o = L(() => {
      var _;
      const v = (_ = A.state) == null ? void 0 : _.profile.user;
      if (!v) return "未读取到用户数据";
      const k = typeof v.nickname == "string" ? v.nickname.trim() : "", $ = typeof v.name == "string" ? v.name.trim() : "";
      return `当前用户：${k || $ || "我"}${v.font ? " · 字体 " + v.font : ""}`;
    }), s = L(() => {
      const v = A.state, k = (v == null ? void 0 : v.profile.contacts.length) ?? 0, $ = (v == null ? void 0 : v.profile.groups.length) ?? 0;
      return {
        profileRows: [
          { key: "user", icon: "👤", tone: "pink", title: "用户数据", sub: o.value },
          { key: "characters", icon: "👥", tone: "orange", title: "角色数据", sub: `联系人 ${k} 个 · 群聊 ${$} 个` },
          { key: "library", icon: "🖼️", tone: "yellow", title: "头像背景库", sub: `随机头像 ${(v == null ? void 0 : v.assets.randomAvatars.length) ?? 0} 个 · 背景 ${(v == null ? void 0 : v.assets.backgrounds.length) ?? 0} 张 · 字体 ${(v == null ? void 0 : v.assets.fonts.length) ?? 0} 个` },
          { key: "music", icon: "🎵", tone: "green", title: "音乐库", sub: `共 ${(v == null ? void 0 : v.assets.music.length) ?? 0} 首歌曲` },
          { key: "stickers", icon: "😊", tone: "cyan", title: "表情包库", sub: `共 ${(v == null ? void 0 : v.assets.stickers.length) ?? 0} 个表情` }
        ]
      };
    }), r = /* @__PURE__ */ le(null);
    function i(v) {
      const k = v;
      r.value = r.value === k ? null : k;
    }
    const a = L(() => lx(A.state)), c = L(() => cx(A.state)), f = L(() => fx(A.state)), p = L(() => dx(A.state)), h = ["#f78fa7", "#7da2f5", "#f6b56b", "#71cfa4", "#b39df5", "#66c2e6"];
    function d(v) {
      let k = 0;
      for (const $ of v) k = k * 31 + $.codePointAt(0) >>> 0;
      return h[k % h.length];
    }
    function u(v) {
      return Array.from(v.trim())[0] ?? "?";
    }
    function m(v) {
      return t.value[v] !== !1;
    }
    function w(v, k) {
      const $ = A.state;
      if (!$) return;
      const _ = k.target, B = (_ == null ? void 0 : _.checked) ?? !1;
      (!$.settings || typeof $.settings != "object") && ($.settings = { enabledModules: {} }), (!$.settings.enabledModules || typeof $.settings.enabledModules != "object") && ($.settings.enabledModules = {}), $.settings.enabledModules[v] = B, on();
    }
    return (v, k) => (x(), y("div", px, [
      l("header", ux, [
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
      l("div", hx, [
        l("section", gx, [
          l("div", mx, [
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
                l("span", yx, [
                  l("span", bx, S($.title), 1),
                  l("span", vx, S($.sub), 1)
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
              ], 10, xx),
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
                  l("span", kx, S(_.label), 1),
                  l("span", $x, S(_.value), 1)
                ], 8, _x))), 128)) : $.key === "characters" ? (x(), y(P, { key: 1 }, [
                  l("div", Sx, "联系人（" + S(c.value.length) + "）", 1),
                  c.value.length === 0 ? (x(), y("p", Cx, "角色卡里没有联系人信息。")) : Y("", !0),
                  (x(!0), y(P, null, se(c.value, (_) => (x(), y("div", {
                    key: "c-" + _.id + _.nickname,
                    class: "settings-contact",
                    "data-sp-test": "settings-contact"
                  }, [
                    l("span", {
                      class: "settings-mini-avatar",
                      style: ye({ background: d(_.nickname || _.name) })
                    }, [
                      _.avatar ? (x(), y("img", {
                        key: 0,
                        src: _.avatar,
                        alt: "",
                        loading: "lazy",
                        draggable: "false"
                      }, null, 8, Ax)) : (x(), y(P, { key: 1 }, [
                        Je(S(u(_.nickname || _.name)), 1)
                      ], 64))
                    ], 4),
                    l("span", Ex, [
                      l("span", Mx, S(_.nickname || _.name), 1),
                      l("span", Tx, S(_.name || "—") + S(_.id ? " · 内部ID " + _.id : ""), 1)
                    ]),
                    l("span", {
                      class: "settings-role",
                      title: "角色码 " + _.roleLabel
                    }, "角色码 " + S(_.roleLabel), 9, zx)
                  ]))), 128)),
                  l("div", Nx, "群聊（" + S(f.value.length) + "）", 1),
                  f.value.length === 0 ? (x(), y("p", Ix, "角色卡里没有群聊信息。")) : Y("", !0),
                  (x(!0), y(P, null, se(f.value, (_) => (x(), y("div", {
                    key: "g-" + _.id + _.name,
                    class: "settings-contact",
                    "data-sp-test": "settings-group"
                  }, [
                    l("span", {
                      class: "settings-mini-avatar",
                      style: ye({ background: d(_.name) })
                    }, [
                      _.avatar ? (x(), y("img", {
                        key: 0,
                        src: _.avatar,
                        alt: "",
                        loading: "lazy",
                        draggable: "false"
                      }, null, 8, Rx)) : (x(), y(P, { key: 1 }, [
                        Je(S(u(_.name)), 1)
                      ], 64))
                    ], 4),
                    l("span", Ox, [
                      l("span", jx, S(_.name), 1),
                      l("span", Dx, S(_.membersLabel), 1)
                    ])
                  ]))), 128))
                ], 64)) : $.key === "library" ? (x(), y(P, { key: 2 }, [
                  l("div", Px, "随机头像（" + S(p.value.avatars.length) + "）", 1),
                  p.value.avatars.length === 0 ? (x(), y("p", Fx, "暂无随机头像。")) : (x(), y("div", Lx, [
                    (x(!0), y(P, null, se(p.value.avatars, (_, B) => (x(), y("figure", {
                      key: "a-" + B + _.url,
                      class: "settings-thumb-figure",
                      style: { margin: "0", "min-width": "0" }
                    }, [
                      l("div", Hx, [
                        l("img", {
                          src: _.url,
                          alt: _.label,
                          title: _.label + " · " + _.url,
                          loading: "lazy",
                          draggable: "false"
                        }, null, 8, Bx)
                      ])
                    ]))), 128))
                  ])),
                  l("div", Vx, "背景（" + S(p.value.backgrounds.length) + "）", 1),
                  p.value.backgrounds.length === 0 ? (x(), y("p", Ux, "暂无背景。")) : (x(), y("div", qx, [
                    (x(!0), y(P, null, se(p.value.backgrounds, (_, B) => (x(), y("figure", {
                      key: "b-" + B + _.url,
                      class: "settings-thumb-figure",
                      style: { margin: "0", "min-width": "0" }
                    }, [
                      l("div", Yx, [
                        l("img", {
                          src: _.url,
                          alt: _.label,
                          title: _.label + " · " + _.url,
                          loading: "lazy",
                          draggable: "false"
                        }, null, 8, Kx)
                      ])
                    ]))), 128))
                  ])),
                  l("div", Wx, "字体（" + S(p.value.fonts.length) + "）", 1),
                  p.value.fonts.length === 0 ? (x(), y("p", Gx, "暂无字体。")) : Y("", !0),
                  (x(!0), y(P, null, se(p.value.fonts, (_, B) => {
                    var Q;
                    return x(), y("div", {
                      key: "f-" + B + _.name,
                      class: "settings-kv"
                    }, [
                      l("span", Jx, S(B + 1) + ".", 1),
                      l("span", Xx, [
                        Je(S(_.name), 1),
                        ((Q = re(A).state) == null ? void 0 : Q.profile.user.font) === _.name ? (x(), y("span", Qx, "（当前使用）")) : Y("", !0)
                      ])
                    ]);
                  }), 128))
                ], 64)) : $.key === "music" ? (x(), y(P, { key: 3 }, [
                  p.value.music.length === 0 ? (x(), y("p", Zx, "音乐库是空的。")) : Y("", !0),
                  (x(!0), y(P, null, se(p.value.music, (_, B) => (x(), y("div", {
                    key: "m-" + B + _.title,
                    class: "settings-music-row",
                    "data-sp-test": "settings-music-row"
                  }, [
                    l("span", e0, S(B + 1), 1),
                    l("span", t0, [
                      l("span", n0, S(_.title), 1),
                      l("span", o0, S(_.artist || "未知歌手"), 1)
                    ])
                  ]))), 128))
                ], 64)) : $.key === "stickers" ? (x(), y(P, { key: 4 }, [
                  p.value.stickers.length === 0 ? (x(), y("p", s0, "表情包库是空的。")) : (x(), y("div", r0, [
                    (x(!0), y(P, null, se(p.value.stickers, (_, B) => (x(), y("span", {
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
                      }, null, 8, a0),
                      l("span", l0, S(_.name), 1)
                    ], 8, i0))), 128))
                  ]))
                ], 64)) : Y("", !0)
              ], 8, wx)) : Y("", !0)
            ], 64))), 128))
          ]),
          k[5] || (k[5] = l("p", { class: "settings-tip" }, "点上面几行可查看角色卡内置素材明细（只读，不在这里修改）；素材来自角色卡自带数据。", -1))
        ]),
        l("section", c0, [
          l("h3", f0, [
            k[6] || (k[6] = Je("模块开关 ", -1)),
            l("small", null, "已开启 " + S(n.value) + " / " + S(re(Pn).length), 1)
          ]),
          l("div", d0, [
            (x(!0), y(P, null, se(re(Pn), ($) => (x(), y("label", {
              key: $.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": $.id
            }, [
              l("span", {
                class: Ce(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + $.order % 5]),
                "aria-hidden": "true"
              }, S($.icon), 3),
              l("span", u0, [
                l("span", h0, S($.title), 1),
                k[7] || (k[7] = l("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              l("span", g0, [
                l("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + $.id,
                  "data-module-id": $.id,
                  checked: m($.id),
                  "aria-label": "在首页显示" + $.title,
                  onChange: (_) => w($.id, _)
                }, null, 40, m0),
                k[8] || (k[8] = l("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  l("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, p0))), 128))
          ]),
          k[9] || (k[9] = l("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        l("footer", x0, [
          l("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": re(zi)
          }, "小手机 " + S(re(zi)), 9, y0),
          k[10] || (k[10] = l("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), v0 = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: b0,
  chrome: "none"
}, Ni = {
  messages: hh,
  forum: xh,
  dynamic: vh,
  map: Lh,
  music: lg,
  live: dg,
  camera: hg,
  calendar: Gg,
  diary: Qg,
  utility: t1,
  "message-manager": B1,
  prompts: ym,
  phone: Zm,
  email: nx,
  browser: rx,
  settings: v0
};
function Ii(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function w0(e, t) {
  if (Ii(t)) {
    const n = t;
    return Ii(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => Df("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const Ol = Pn.map((e) => {
  var t;
  return {
    ...e,
    component: w0(e.id, Ni[e.id]),
    chrome: (t = Ni[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), _0 = ["width", "height"], k0 = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, $0 = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, S0 = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, C0 = {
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
      ], 64)) : e.id === "map" ? (x(), y("path", k0)) : e.id === "music" ? (x(), y("path", $0)) : e.id === "live" ? (x(), y(P, { key: 5 }, [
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
      ], 64)) : e.id === "phone" ? (x(), y("path", S0)) : e.id === "email" ? (x(), y(P, { key: 13 }, [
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
      ], 64)) : (x(), y("rect", C0))
    ], 8, _0));
  }
});
function jl() {
  const e = /* @__PURE__ */ le(/* @__PURE__ */ new Date());
  let t = null;
  return Yo(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), Xn(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function Dl(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const A0 = { class: "home-scroll" }, E0 = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, M0 = { class: "home-widget home-widget--clock" }, T0 = { class: "widget-clock-time" }, z0 = { class: "widget-clock-date" }, N0 = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, I0 = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], R0 = { class: "app-icon" }, O0 = ["aria-label"], j0 = { class: "app-title sp-app-title" }, D0 = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, P0 = { class: "home-bottom" }, F0 = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, L0 = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], H0 = { class: "app-icon" }, B0 = ["aria-label"], V0 = { class: "app-title sp-app-title" }, U0 = /* @__PURE__ */ be({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = jl(), o = L(() => Dl(n.value)), s = L(() => {
      const d = n.value;
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
    }), r = L(() => {
      var u, m;
      const d = ((m = (u = A.state) == null ? void 0 : u.settings) == null ? void 0 : m.enabledModules) ?? {};
      return [...Ol].filter((w) => d[w.id] !== !1).sort((w, v) => w.order - v.order);
    }), i = L(() => r.value.filter((d) => !t.includes(d.id))), a = L(() => r.value.filter((d) => t.includes(d.id))), c = L(() => {
      var d, u, m;
      return ((m = (u = (d = A.state) == null ? void 0 : d.settings) == null ? void 0 : u.enabledModules) == null ? void 0 : m.settings) === !1;
    }), f = L(() => {
      var m, w;
      const d = (m = A.state) == null ? void 0 : m.modules, u = (w = d == null ? void 0 : d.messages) == null ? void 0 : w.records;
      return Array.isArray(u) ? u.filter((v) => v && typeof v == "object" && v.unread === !0).length : 0;
    }), p = L(() => {
      var d, u;
      return ((u = (d = A.state) == null ? void 0 : d.profile.user) == null ? void 0 : u.phoneBg) ?? "";
    }), h = L(
      () => p.value ? { backgroundImage: `url("${p.value.replace(/"/g, "%22")}")` } : {}
    );
    return (d, u) => (x(), y("div", {
      class: Ce(["home-screen sp-home", { "home-screen--wallpaper": p.value !== "" }]),
      "data-sp-test": "home",
      style: ye(h.value)
    }, [
      l("div", A0, [
        l("div", E0, [
          l("div", M0, [
            l("div", T0, S(o.value), 1),
            l("div", z0, S(s.value), 1)
          ]),
          u[2] || (u[2] = l("div", { class: "home-widget home-widget--weather" }, [
            l("div", { class: "widget-weather-temp" }, "20°C"),
            l("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (x(), y("div", N0, [
          (x(!0), y(P, null, se(i.value, (m) => (x(), y("button", {
            key: m.id,
            type: "button",
            role: "listitem",
            class: "app-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (w) => re(lo)(m.id)
          }, [
            l("span", R0, [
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
            }, S(f.value > 99 ? "99+" : f.value), 9, O0)) : Y("", !0),
            l("span", j0, S(m.title), 1)
          ], 8, I0))), 128))
        ])) : (x(), y("div", D0, [
          u[3] || (u[3] = l("div", {
            class: "sp-home-empty-icon",
            "aria-hidden": "true"
          }, "🫥", -1)),
          u[4] || (u[4] = l("p", { class: "sp-home-empty-title" }, "所有应用都已关闭", -1)),
          u[5] || (u[5] = l("p", { class: "sp-home-empty-hint" }, "点下方按钮重新打开设置，就能把应用一个个开回来。", -1)),
          l("button", {
            type: "button",
            class: "home-restore-btn",
            "data-sp-test": "restore-settings",
            "aria-label": "重新打开设置",
            onClick: u[0] || (u[0] = (m) => re(lo)("settings"))
          }, "重新打开设置")
        ]))
      ]),
      l("div", P0, [
        c.value ? (x(), y("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: u[1] || (u[1] = (m) => re(lo)("settings"))
        }, "⚙ 重新打开设置")) : Y("", !0),
        a.value.length > 0 ? (x(), y("nav", F0, [
          (x(!0), y(P, null, se(a.value, (m) => (x(), y("button", {
            key: m.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + m.id,
            "data-module-id": m.id,
            "aria-label": "打开" + m.title,
            title: "打开" + m.title,
            onClick: (w) => re(lo)(m.id)
          }, [
            l("span", H0, [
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
            }, S(f.value > 99 ? "99+" : f.value), 9, B0)) : Y("", !0),
            l("span", V0, S(m.title), 1)
          ], 8, L0))), 128))
        ])) : Y("", !0),
        u[6] || (u[6] = l("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), q0 = ["data-module-id"], Y0 = {
  key: 0,
  class: "old-header module-header"
}, K0 = { class: "header-title sp-module-title-text" }, W0 = ["data-module-id"], G0 = /* @__PURE__ */ be({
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
      e.module.chrome !== "none" ? (x(), y("header", Y0, [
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
        l("h1", K0, S(e.module.title), 1),
        n[2] || (n[2] = l("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : Y("", !0),
      l("div", {
        class: Ce(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (x(), Pt(Wc(e.module.component), {
          key: e.module.id
        }))
      ], 10, W0)
    ], 10, q0));
  }
}), J0 = { class: "phone-container" }, X0 = { class: "phone-frame" }, Q0 = { class: "phone-screen sp-screen" }, Z0 = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, ey = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, ty = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, ny = { class: "sp-banner-text" }, oy = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, sy = { class: "sp-banner-text" }, ry = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, iy = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, ay = /* @__PURE__ */ be({
  __name: "PhoneShell",
  setup(e) {
    const t = jl(), n = L(() => Dl(t.value)), o = L(() => {
      if (!A.state) return null;
      const d = A.activeModule;
      return d ? Ol.find((u) => u.id === d) ?? null : null;
    }), s = L(() => {
      var d;
      return ((d = o.value) == null ? void 0 : d.chrome) === "none";
    }), r = /* @__PURE__ */ le(0), i = /* @__PURE__ */ le(0);
    let a = null;
    function c(d) {
      a = { x: d.clientX, y: d.clientY, baseX: r.value, baseY: i.value }, window.addEventListener("pointermove", f), window.addEventListener("pointerup", p, { once: !0 }), d.preventDefault();
    }
    function f(d) {
      a && (r.value = a.baseX + (d.clientX - a.x), i.value = a.baseY + (d.clientY - a.y));
    }
    function p() {
      a = null, window.removeEventListener("pointermove", f);
    }
    Xn(() => {
      window.removeEventListener("pointermove", f), window.removeEventListener("pointerup", p);
    });
    const h = L(() => ({
      transform: `translate(${r.value}px, ${i.value}px)`
    }));
    return (d, u) => (x(), y("div", {
      class: "phone-wrapper sp-phone",
      "data-sp-test": "phone",
      role: "dialog",
      "aria-label": "小手机",
      style: ye(h.value)
    }, [
      l("div", J0, [
        l("div", X0, [
          u[6] || (u[6] = l("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            l("span", { class: "phone-speaker" }),
            l("span", { class: "phone-camera" })
          ], -1)),
          l("div", Q0, [
            l("header", Z0, [
              l("span", ey, S(n.value), 1),
              u[1] || (u[1] = Ve('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            re(A).error ? (x(), y("div", ty, [
              u[2] || (u[2] = l("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              l("span", ny, S(re(A).error), 1)
            ])) : Y("", !0),
            re(A).saveError ? (x(), y("div", oy, [
              u[3] || (u[3] = l("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              l("span", sy, "保存失败：" + S(re(A).saveError), 1)
            ])) : Y("", !0),
            l("div", {
              class: Ce(["sp-body", { "sp-body--own-chrome": s.value }])
            }, [
              o.value ? (x(), Pt(G0, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : re(A).state ? (x(), Pt(U0, { key: 1 })) : re(A).ready ? (x(), y("div", iy, [...u[5] || (u[5] = [
                l("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                l("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (x(), y("div", ry, [...u[4] || (u[4] = [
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
        onClick: u[0] || (u[0] = //@ts-ignore
        (...m) => re(li) && re(li)(...m))
      }, [...u[7] || (u[7] = [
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
      }, [...u[8] || (u[8] = [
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
}), ly = /* @__PURE__ */ be({
  __name: "App",
  setup(e) {
    return Be(
      () => A.state,
      (t, n) => {
        t !== n && ul();
      }
    ), (t, n) => re(A).visible ? (x(), Pt(ay, { key: 0 })) : (x(), Pt(Fp, { key: 1 }));
  }
}), cy = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.sp-fab-badge{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff3b30;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #b41e1466}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-badge{position:absolute;top:-4px;left:calc(50% + 13px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 1px 4px #b41e1466;pointer-events:none;z-index:2}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .header-mark-all{width:32px;height:32px;border:none;border-radius:50%;background:#eef3ff;color:#4f6ef0;cursor:pointer;transition:transform .15s ease,background .15s ease}.phone-wrapper .header-mark-all:hover{background:#e3ecff;transform:scale(1.05)}.phone-wrapper .header-mark-all:active{transform:scale(.94)}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .conv-unread-badge{position:absolute;right:12px;bottom:12px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#5b7cfa;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #4664e659}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-status--sent{color:#1f9d55}.phone-wrapper .msg-recall{margin-top:4px;padding:1px 9px;border:1px solid rgba(91,124,250,.45);border-radius:9px;background:#fffc;color:#4f6ef0;font-family:inherit;font-size:10px;line-height:1.55;cursor:pointer;transition:background .15s ease}.phone-wrapper .msg-recall:hover{background:#eef3ff}.phone-wrapper .msg-recall:active{transform:scale(.95)}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-status--sent{color:#15803d}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .settings-row--btn{width:100%;border:none;border-bottom:1px solid #f1f3f7;border-radius:0;background:none;font-family:inherit;text-align:left;cursor:pointer;color:inherit}.phone-wrapper .settings-row--btn:last-child{border-bottom:none}.phone-wrapper .settings-row--btn:hover .settings-row-title{color:#4f6ef0}.phone-wrapper .settings-row--btn:active{background:#fafbff}.phone-wrapper .settings-row-chevron{flex:none;display:inline-flex;color:#b6c0d4;transition:transform .18s ease,color .18s ease}.phone-wrapper .settings-row--btn[aria-expanded=true] .settings-row-chevron{transform:rotate(90deg);color:#5b7cfa}.phone-wrapper .settings-detail{padding:2px 0 12px;border-bottom:1px solid #f1f3f7;font-size:12px;color:#4b5563;animation:sp-detail-in .18s ease}@keyframes sp-detail-in{0%{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}.phone-wrapper .settings-kv{display:flex;gap:10px;padding:4px 0;line-height:1.55}.phone-wrapper .settings-kv-label{flex:none;width:72px;color:#94a3b8;font-size:11px;padding-top:1px}.phone-wrapper .settings-kv-value{flex:1;min-width:0;color:#334155;font-size:11.5px;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .settings-detail-subtitle{margin:8px 0 2px;font-size:11px;font-weight:700;color:#64748b;letter-spacing:.3px}.phone-wrapper .settings-detail-subtitle:first-child{margin-top:0}.phone-wrapper .settings-contact{display:flex;align-items:center;gap:9px;padding:6px 0}.phone-wrapper .settings-mini-avatar{width:32px;height:32px;border-radius:10px;flex:none;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;color:#fff;font-size:13px;font-weight:700}.phone-wrapper .settings-mini-avatar img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .settings-contact-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.phone-wrapper .settings-contact-name{font-size:12.5px;font-weight:600;color:#1f2937;overflow-wrap:anywhere}.phone-wrapper .settings-contact-sub{font-size:10.5px;color:#8b93a1;line-height:1.5;overflow-wrap:anywhere}.phone-wrapper .settings-role{flex:none;font-size:10px;font-weight:700;color:#4f6ef0;background:#eef3ff;border-radius:6px;padding:2px 6px;white-space:nowrap}.phone-wrapper .settings-thumb-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px}.phone-wrapper .settings-thumb{border-radius:10px;overflow:hidden;background:#eef2f8;aspect-ratio:1 / 1}.phone-wrapper .settings-thumb img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .settings-music-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed #eef1f6}.phone-wrapper .settings-music-row:last-child{border-bottom:none}.phone-wrapper .settings-music-index{flex:none;width:20px;text-align:right;color:#b0b8c6;font-size:10.5px}.phone-wrapper .settings-music-title{font-size:12px;font-weight:600;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-music-artist{font-size:10.5px;color:#8b93a1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-height:210px;overflow-y:auto;padding:2px 2px 0;scrollbar-width:thin}.phone-wrapper .settings-sticker{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}.phone-wrapper .settings-sticker img{width:58px;height:58px;object-fit:cover;border-radius:8px;background:#eef2f8;display:block}.phone-wrapper .settings-thumb-name{width:100%;font-size:9.5px;color:#64748b;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-empty-line{margin:0;padding:6px 0;font-size:11px;color:#98a0ad}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', fy = "phone_chat_custom_css", Js = "smallphone-legacy-font", Xs = "smallphone-legacy-chat-css", Oi = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let yo = "", bo = "", Pl = [];
function dy() {
  var i;
  if (typeof document > "u") return;
  const e = A.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, s = (o == null ? void 0 : o.url) ?? "";
  let r = document.getElementById(Js);
  if (s === "") {
    r && r.remove(), yo = "", document.documentElement.style.setProperty("--phone-user-font", Oi);
    return;
  }
  (yo !== s || r === null) && (r == null || r.remove(), r = document.createElement("link"), r.id = Js, r.rel = "stylesheet", r.href = s, r.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(r), yo = s), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${Oi}`);
}
function py() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(fy);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(Xs);
  if (e.trim() === "") {
    t && t.remove(), bo = "";
    return;
  }
  bo === e && t || (t || (t = document.createElement("style"), t.id = Xs, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, bo = e);
}
function Do() {
  try {
    dy(), py();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function ji() {
  Qs(), Do();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      Pl.push(tn(e, () => Do()));
    } catch {
    }
  return Qs;
}
function Qs() {
  var e, t;
  for (const n of Pl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Js)) == null || e.remove(), (t = document.getElementById(Xs)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), yo = "", bo = "");
}
const Di = "smallphone-root", uy = 100, dn = globalThis;
let Qt = !1, Zs = null;
function hy(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function gy() {
  for (; !Qt; ) {
    if (gr()) return !0;
    await hy(uy);
  }
  return !1;
}
async function my() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function kr() {
  if (Qt) return;
  Qt = !0, typeof window < "u" && window.removeEventListener("pagehide", Fl);
  const e = Zs;
  Zs = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  dn.__smallphone2Dispose === kr && delete dn.__smallphone2Dispose;
}
function Fl() {
  kr();
}
async function xy() {
  var h;
  if (await my(), !await gy() || Qt || typeof document > "u" || !document.body) return;
  (h = document.getElementById(Di)) == null || h.remove();
  const t = document.createElement("div");
  t.id = Di, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = cy, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const s = pd(ly);
  s.config.errorHandler = (d) => {
    console.error("[小手机] 界面错误：", d);
  }, s.mount(o);
  let r = null, i = null, a = null, c = null;
  const f = [], p = () => {
    if (Qt) return;
    const d = () => {
      var v;
      if (Qt) return;
      const u = Wn(), m = (u == null ? void 0 : u.avatar) ?? null, w = ((v = A.character) == null ? void 0 : v.avatar) ?? null;
      m !== w && il(u).then(() => {
        Qt || Rs();
      }).catch((k) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", k);
      });
    };
    for (const u of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(tn(u, d));
      } catch (m) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${u}：`, m);
      }
    Rs(), r = $p();
    try {
      a = Ml();
    } catch (u) {
      console.warn("[小手机] 安装提示词注入失败：", u);
    }
  };
  i = jp(), rl().then(() => {
    ji(), Do(), c = Be(
      () => {
        var d, u;
        return [A.state, (u = (d = A.state) == null ? void 0 : d.profile.user) == null ? void 0 : u.font];
      },
      () => Do(),
      { flush: "post" }
    ), p();
  }).catch((d) => {
    console.error("[小手机] 初始化角色卡状态失败：", d);
    try {
      ji();
    } catch {
    }
    p();
  }), Zs = () => {
    r == null || r(), r = null, i == null || i(), i = null, c == null || c(), c = null;
    try {
      Gs(), a = null;
    } catch (d) {
      console.warn("[小手机] 卸载提示词注入失败：", d);
    }
    for (const d of f.splice(0))
      try {
        d();
      } catch (u) {
        console.warn("[小手机] 取消酒馆事件订阅失败：", u);
      }
    try {
      s.unmount();
    } catch (d) {
      console.warn("[小手机] 卸载 Vue 界面失败：", d);
    }
    try {
      Jo();
    } catch (d) {
      console.warn("[小手机] 页面关闭前保存失败：", d);
    }
    Ld();
    try {
      Qs();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var Pi;
if (typeof document < "u" && typeof window < "u") {
  try {
    (Pi = dn.__smallphone2Dispose) == null || Pi.call(dn);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  dn.__smallphone2Dispose = kr, window.addEventListener("pagehide", Fl), xy();
}
