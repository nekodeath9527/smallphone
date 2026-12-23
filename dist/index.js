const nn = globalThis;
typeof nn.process > "u" ? nn.process = { env: { NODE_ENV: "production" } } : nn.process.env === void 0 ? nn.process.env = { NODE_ENV: "production" } : nn.process.env.NODE_ENV === void 0 && (nn.process.env.NODE_ENV = "production");
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function Xr(e) {
  const t = /* @__PURE__ */ Object.create(null);
  for (const n of e.split(",")) t[n] = 1;
  return (n) => n in t;
}
const ue = {}, Yt = [], ht = () => {
}, Ri = () => !1, Oo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // uppercase letter
(e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), Ro = (e) => e.startsWith("onUpdate:"), Ce = Object.assign, Qr = (e, t) => {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}, Ol = Object.prototype.hasOwnProperty, ne = (e, t) => Ol.call(e, t), Y = Array.isArray, It = (e) => xn(e) === "[object Map]", fn = (e) => xn(e) === "[object Set]", $s = (e) => xn(e) === "[object Date]", X = (e) => typeof e == "function", ve = (e) => typeof e == "string", xt = (e) => typeof e == "symbol", le = (e) => e !== null && typeof e == "object", Di = (e) => (le(e) || X(e)) && X(e.then) && X(e.catch), ji = Object.prototype.toString, xn = (e) => ji.call(e), Rl = (e) => xn(e).slice(8, -1), Pi = (e) => xn(e) === "[object Object]", Zr = (e) => ve(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, Sn = /* @__PURE__ */ Xr(
  // the leading comma is intentional so empty string "" is also included
  ",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"
), Dl = 1e4, Do = (e) => {
  let t = /* @__PURE__ */ Object.create(null), n = 0;
  return ((o) => {
    const r = t[o];
    return r !== void 0 ? r : (++n > Dl && (t = /* @__PURE__ */ Object.create(null), n = 1), t[o] = e(o));
  });
}, jl = /-\w/g, je = /* @__PURE__ */ Do((e) => e.replace(jl, (t) => t.slice(1).toUpperCase())), Pl = /\B([A-Z])/g, en = /* @__PURE__ */ Do(
  (e) => e.replace(Pl, "-$1").toLowerCase()
), jo = /* @__PURE__ */ Do((e) => e.charAt(0).toUpperCase() + e.slice(1)), Jo = /* @__PURE__ */ Do((e) => e ? `on${jo(e)}` : ""), ut = (e, t) => !Object.is(e, t), io = (e, ...t) => {
  for (let n = 0; n < e.length; n++)
    e[n](...t);
}, Fi = (e, t, n, o = !1) => {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    writable: o,
    value: n
  });
}, es = (e) => {
  const t = parseFloat(e);
  return isNaN(t) ? e : t;
};
let Ss;
const Po = () => Ss || (Ss = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {});
function ye(e) {
  if (Y(e)) {
    const t = {};
    for (let n = 0; n < e.length; n++) {
      const o = e[n], r = ve(o) ? Bl(o) : ye(o);
      if (r)
        for (const s in r)
          t[s] = r[s];
    }
    return t;
  } else if (ve(e) || le(e))
    return e;
}
const Fl = /;(?![^(]*\))/g, Ll = /:([^]+)/, Hl = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function Bl(e) {
  const t = {};
  return e.replace(Hl, (n) => n.startsWith("/*") ? "" : n).split(Fl).forEach((n) => {
    if (n) {
      const o = n.split(Ll);
      o.length > 1 && (t[o[0].trim()] = o[1].trim());
    }
  }), t;
}
function Se(e) {
  let t = "";
  if (ve(e))
    t = e;
  else if (Y(e))
    for (let n = 0; n < e.length; n++) {
      const o = Se(e[n]);
      o && (t += o + " ");
    }
  else if (le(e))
    for (const n in e)
      e[n] && (t += n + " ");
  return t.trim();
}
const Vl = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Ul = /* @__PURE__ */ Xr(Vl);
function Li(e) {
  return !!e || e === "";
}
function ql(e, t, n) {
  if (e.length !== t.length) return !1;
  let o = !0;
  for (let r = 0; o && r < e.length; r++)
    o = mn(e[r], t[r], n);
  return o;
}
function Cs(e, t, n) {
  if (e.size !== t.size) return !1;
  const o = Array.from(t), r = new Uint8Array(o.length);
  for (const s of e) {
    let i = -1;
    for (let a = 0; a < o.length; a++)
      if (!r[a] && mn(s, o[a], n)) {
        i = a;
        break;
      }
    if (i < 0) return !1;
    r[i] = 1;
  }
  return !0;
}
function Yl(e, t, n) {
  let o = It(e), r = It(t);
  if (o || r || (o = fn(e), r = fn(t), o || r))
    return o && r ? Cs(e, t, n) : !1;
  const s = Object.keys(e).length, i = Object.keys(t).length;
  if (s !== i)
    return !1;
  for (const a in e) {
    const l = ne(e, a), f = ne(t, a);
    if (l && !f || !l && f || !mn(e[a], t[a], n))
      return !1;
  }
  return As(e) === As(t);
}
function Es(e, t, n, o) {
  n || (n = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()]);
  const [r, s] = n;
  if (r.has(e) || s.has(t))
    return r.get(e) === t && s.get(t) === e;
  r.set(e, t), s.set(t, e);
  const i = o(e, t, n);
  return r.delete(e), s.delete(t), i;
}
function mn(e, t, n) {
  if (e === t) return !0;
  let o = $s(e), r = $s(t);
  return o || r ? o && r ? e.getTime() === t.getTime() : !1 : (o = xt(e), r = xt(t), o || r ? e === t : (o = Y(e), r = Y(t), o || r ? o && r ? Es(e, t, n, ql) : !1 : (o = le(e), r = le(t), o || r ? !o || !r ? !1 : Es(e, t, n, Yl) : String(e) === String(t))));
}
function Hi(e, t) {
  return e.findIndex((n) => mn(n, t));
}
function As(e) {
  return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? xn(e) : String(e);
}
const Bi = (e) => !!(e && e.__v_isRef === !0), $ = (e) => ve(e) ? e : e == null ? "" : Y(e) || le(e) && (e.toString === ji || !X(e.toString)) ? Bi(e) ? $(e.value) : JSON.stringify(e, Vi, 2) : String(e), Vi = (e, t) => Bi(t) ? Vi(e, t.value) : It(t) ? {
  [`Map(${t.size})`]: [...t.entries()].reduce(
    (n, [o, r], s) => (n[Xo(o, s) + " =>"] = r, n),
    {}
  )
} : fn(t) ? {
  [`Set(${t.size})`]: [...t.values()].map((n) => Xo(n))
} : xt(t) ? Xo(t) : le(t) && !Y(t) && !Pi(t) ? String(t) : t, Xo = (e, t = "") => {
  var n;
  return (
    // Symbol.description in es2019+ so we need to cast here to pass
    // the lib: es2016 check
    xt(e) ? `Symbol(${(n = e.description) != null ? n : t})` : e
  );
};
/**
* @vue/reactivity v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let $e;
class Ui {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t = !1) {
    this.detached = t, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !t && $e && ($e.active ? (this.parent = $e, this.index = ($e.scopes || ($e.scopes = [])).push(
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
        const r = this.scopes.slice();
        for (t = 0, n = r.length; t < n; t++)
          r[t].resume();
      }
      const o = this.effects.slice();
      for (t = 0, n = o.length; t < n; t++)
        o[t].resume();
    }
  }
  run(t) {
    if (this._active) {
      const n = $e;
      try {
        return $e = this, t();
      } finally {
        $e = n;
      }
    }
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  on() {
    ++this._on === 1 && (this.prevScope = $e, $e = this);
  }
  /**
   * This should only be called on non-detached scopes
   * @internal
   */
  off() {
    if (this._on > 0 && --this._on === 0) {
      if ($e === this)
        $e = this.prevScope;
      else {
        let t = $e;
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
        const r = this.scopes.slice();
        for (n = 0, o = r.length; n < o; n++)
          r[n].stop(!0);
        this.scopes.length = 0;
      }
      if (!this.detached && this.parent && !t) {
        const r = this.parent.scopes.pop();
        r && r !== this && (this.parent.scopes[this.index] = r, r.index = this.index);
      }
      this.parent = void 0;
    }
  }
}
function qi() {
  return $e;
}
function Kl(e, t = !1) {
  $e && ($e.active ? $e.cleanups.push(e) : e());
}
let he;
const Qo = /* @__PURE__ */ new WeakSet();
class Yi {
  constructor(t) {
    this.fn = t, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, $e && ($e.active ? $e.effects.push(this) : this.flags &= -2);
  }
  pause() {
    this.flags |= 64;
  }
  resume() {
    this.flags & 64 && (this.flags &= -65, Qo.has(this) && (Qo.delete(this), this.trigger()));
  }
  /**
   * @internal
   */
  notify() {
    this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Wi(this);
  }
  run() {
    if (!(this.flags & 1))
      return this.fn();
    this.flags |= 2, Ms(this), Gi(this);
    const t = he, n = tt;
    he = this, tt = !0;
    try {
      return this.fn();
    } finally {
      Ji(this), he = t, tt = n, this.flags &= -3;
    }
  }
  stop() {
    if (this.flags & 1) {
      for (let t = this.deps; t; t = t.nextDep)
        os(t);
      this.deps = this.depsTail = void 0, Ms(this), this.onStop && this.onStop(), this.flags &= -2;
    }
  }
  trigger() {
    this.flags & 64 ? Qo.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
  }
  /**
   * @internal
   */
  runIfDirty() {
    ur(this) && this.run();
  }
  get dirty() {
    return ur(this);
  }
}
let Ki = 0, Cn, En;
function Wi(e, t = !1) {
  if (e.flags |= 8, t) {
    e.next = En, En = e;
    return;
  }
  e.next = Cn, Cn = e;
}
function ts() {
  Ki++;
}
function ns() {
  if (--Ki > 0)
    return;
  if (En) {
    let t = En;
    for (En = void 0; t; ) {
      const n = t.next;
      t.next = void 0, t.flags &= -9, t = n;
    }
  }
  let e;
  for (; Cn; ) {
    let t = Cn;
    for (Cn = void 0; t; ) {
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
function Gi(e) {
  for (let t = e.deps; t; t = t.nextDep)
    t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ji(e) {
  let t, n = e.depsTail, o = n;
  for (; o; ) {
    const r = o.prevDep;
    o.version === -1 ? (o === n && (n = r), os(o), Wl(o)) : t = o, o.dep.activeLink = o.prevActiveLink, o.prevActiveLink = void 0, o = r;
  }
  e.deps = t, e.depsTail = n;
}
function ur(e) {
  for (let t = e.deps; t; t = t.nextDep)
    if (t.dep.version !== t.version || t.dep.computed && (Xi(t.dep.computed) || t.dep.version !== t.version))
      return !0;
  return !!e._dirty;
}
function Xi(e) {
  if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Pn) || (e.globalVersion = Pn, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ur(e))))
    return;
  e.flags |= 2;
  const t = e.dep, n = he, o = tt;
  he = e, tt = !0;
  try {
    Gi(e);
    const r = e.fn(e._value);
    (t.version === 0 || ut(r, e._value)) && (e.flags |= 128, e._value = r, t.version++);
  } catch (r) {
    throw t.version++, r;
  } finally {
    he = n, tt = o, Ji(e), e.flags &= -3;
  }
}
function os(e, t = !1) {
  const { dep: n, prevSub: o, nextSub: r } = e;
  if (o && (o.nextSub = r, e.prevSub = void 0), r && (r.prevSub = o, e.nextSub = void 0), n.subs === e && (n.subs = o, !o && n.computed)) {
    n.computed.flags &= -5;
    for (let s = n.computed.deps; s; s = s.nextDep)
      os(s, !0);
  }
  !t && !--n.sc && n.map && n.map.delete(n.key);
}
function Wl(e) {
  const { prevDep: t, nextDep: n } = e;
  t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
let tt = !0;
const Qi = [];
function mt() {
  Qi.push(tt), tt = !1;
}
function yt() {
  const e = Qi.pop();
  tt = e === void 0 ? !0 : e;
}
function Ms(e) {
  const { cleanup: t } = e;
  if (e.cleanup = void 0, t) {
    const n = he;
    he = void 0;
    try {
      t();
    } finally {
      he = n;
    }
  }
}
let Pn = 0;
class Gl {
  constructor(t, n) {
    this.sub = t, this.dep = n, this.version = n.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
  }
}
class rs {
  // TODO isolatedDeclarations "__v_skip"
  constructor(t) {
    this.computed = t, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
  }
  track(t) {
    if (!he || !tt || he === this.computed)
      return;
    let n = this.activeLink;
    if (n === void 0 || n.sub !== he)
      n = this.activeLink = new Gl(he, this), he.deps ? (n.prevDep = he.depsTail, he.depsTail.nextDep = n, he.depsTail = n) : he.deps = he.depsTail = n, Zi(n);
    else if (n.version === -1 && (n.version = this.version, n.nextDep)) {
      const o = n.nextDep;
      o.prevDep = n.prevDep, n.prevDep && (n.prevDep.nextDep = o), n.prevDep = he.depsTail, n.nextDep = void 0, he.depsTail.nextDep = n, he.depsTail = n, he.deps === n && (he.deps = o);
    }
    return n;
  }
  trigger(t) {
    this.version++, Pn++, this.notify(t);
  }
  notify(t) {
    ts();
    try {
      for (let n = this.subs; n; n = n.prevSub)
        n.sub.notify() && n.sub.dep.notify();
    } finally {
      ns();
    }
  }
}
function Zi(e) {
  if (e.dep.sc++, e.sub.flags & 4) {
    const t = e.dep.computed;
    if (t && !e.dep.subs) {
      t.flags |= 20;
      for (let o = t.deps; o; o = o.nextDep)
        Zi(o);
    }
    const n = e.dep.subs;
    n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
  }
}
const hr = /* @__PURE__ */ new WeakMap(), Jt = /* @__PURE__ */ Symbol(
  ""
), gr = /* @__PURE__ */ Symbol(
  ""
), dn = /* @__PURE__ */ Symbol(
  ""
);
function Te(e, t, n) {
  if (tt && he) {
    let o = hr.get(e);
    o || hr.set(e, o = /* @__PURE__ */ new Map());
    let r = o.get(n);
    r || (o.set(n, r = new rs()), r.map = o, r.key = n), r.track();
  }
}
function $t(e, t, n, o, r, s) {
  const i = hr.get(e);
  if (!i) {
    Pn++;
    return;
  }
  const a = (l) => {
    l && l.trigger();
  };
  if (ts(), t === "clear")
    i.forEach(a);
  else {
    const l = Y(e), f = l && Zr(n);
    if (l && n === "length") {
      const d = Number(o);
      i.forEach((p, h) => {
        (h === "length" || h === dn || !xt(h) && h >= d) && a(p);
      });
    } else
      switch ((n !== void 0 || i.has(void 0)) && a(i.get(n)), f && a(i.get(dn)), t) {
        case "add":
          l ? f && a(i.get("length")) : (a(i.get(Jt)), It(e) && a(i.get(gr)));
          break;
        case "delete":
          l || (a(i.get(Jt)), It(e) && a(i.get(gr)));
          break;
        case "set":
          It(e) && a(i.get(Jt));
          break;
      }
  }
  ns();
}
function on(e) {
  const t = /* @__PURE__ */ ee(e);
  return t === e || (Te(t, "iterate", dn), /* @__PURE__ */ Ke(e)) ? t : /* @__PURE__ */ nt(e) ? /* @__PURE__ */ Et(e) ? t.map((n) => Rt(Je(n))) : t.map(Rt) : t.map(Je);
}
function Fo(e) {
  return Te(e = /* @__PURE__ */ ee(e), "iterate", dn), e;
}
const Jl = (e) => Rt(Je(e));
function kt(e) {
  return /* @__PURE__ */ nt(e) ? /* @__PURE__ */ Et(e) ? Jl : Rt : Je;
}
const Xl = {
  __proto__: null,
  [Symbol.iterator]() {
    return Zo(this, Symbol.iterator, kt(this));
  },
  concat(...e) {
    return on(this).concat(
      ...e.map((t) => Y(t) ? on(t) : t)
    );
  },
  entries() {
    const e = kt(this);
    return Zo(this, "entries", (t) => (t[1] = e(t[1]), t));
  },
  every(e, t) {
    return wt(this, "every", e, t, void 0, arguments);
  },
  filter(e, t) {
    return wt(
      this,
      "filter",
      e,
      t,
      (n) => n.map(kt(this)),
      arguments
    );
  },
  find(e, t) {
    return wt(
      this,
      "find",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => kt(this)(n),
      arguments
    );
  },
  findIndex(e, t) {
    return wt(this, "findIndex", e, t, void 0, arguments);
  },
  findLast(e, t) {
    return wt(
      this,
      "findLast",
      e,
      t,
      // only the found item is wrapped, so read the flags only then
      (n) => kt(this)(n),
      arguments
    );
  },
  findLastIndex(e, t) {
    return wt(this, "findLastIndex", e, t, void 0, arguments);
  },
  // flat, flatMap could benefit from ARRAY_ITERATE but are not straight-forward to implement
  forEach(e, t) {
    return wt(this, "forEach", e, t, void 0, arguments);
  },
  includes(...e) {
    return er(this, "includes", e);
  },
  indexOf(...e) {
    return er(this, "indexOf", e);
  },
  join(e) {
    return on(this).join(e);
  },
  // keys() iterator only reads `length`, no optimization required
  lastIndexOf(...e) {
    return er(this, "lastIndexOf", e);
  },
  map(e, t) {
    return wt(this, "map", e, t, void 0, arguments);
  },
  pop() {
    return vn(this, "pop");
  },
  push(...e) {
    return vn(this, "push", e);
  },
  reduce(e, ...t) {
    return zs(this, "reduce", e, t);
  },
  reduceRight(e, ...t) {
    return zs(this, "reduceRight", e, t);
  },
  shift() {
    return vn(this, "shift");
  },
  // slice could use ARRAY_ITERATE but also seems to beg for range tracking
  some(e, t) {
    return wt(this, "some", e, t, void 0, arguments);
  },
  splice(...e) {
    return vn(this, "splice", e);
  },
  toReversed() {
    return on(this).toReversed();
  },
  toSorted(e) {
    return on(this).toSorted(e);
  },
  toSpliced(...e) {
    return on(this).toSpliced(...e);
  },
  unshift(...e) {
    return vn(this, "unshift", e);
  },
  values() {
    return Zo(this, "values", kt(this));
  }
};
function Zo(e, t, n) {
  const o = Fo(e), r = o[t], s = r.call(o);
  if (o !== e && !/* @__PURE__ */ Ke(e)) {
    if (s[Symbol.toStringTag] === "Array Iterator") {
      const i = Object.create(Object.getPrototypeOf(s));
      return i.next = () => Ts(s.next(), n), r !== ea[t] && Object.defineProperties(i, {
        return: {
          get() {
            const a = s.return;
            return typeof a == "function" ? a.bind(s) : a;
          }
        },
        throw: {
          get() {
            const a = s.throw;
            return typeof a == "function" ? a.bind(s) : a;
          }
        }
      }), i;
    }
    s._next = s.next, s.next = () => Ts(s._next(), n);
  }
  return s;
}
function Ts(e, t) {
  return e.done || (e.value = t(e.value)), e;
}
const ea = Array.prototype;
function wt(e, t, n, o, r, s) {
  const i = Fo(e), a = i !== e && !/* @__PURE__ */ Ke(e), l = i[t];
  if (l !== ea[t]) {
    const p = l.apply(e, s);
    return a ? Je(p) : p;
  }
  let f = n;
  if (i !== e)
    if (a) {
      const p = kt(e);
      f = function(h, x) {
        return n.call(this, p(h), x, e);
      };
    } else n.length > 2 && (f = function(p, h) {
      return n.call(this, p, h, e);
    });
  const d = l.call(i, f, o);
  return a && r ? r(d) : d;
}
function zs(e, t, n, o) {
  const r = Fo(e), s = r !== e && !/* @__PURE__ */ Ke(e);
  let i = n, a = !1;
  if (r !== e)
    if (s) {
      const f = kt(e);
      a = o.length === 0, i = function(d, p, h) {
        return a && (a = !1, d = f(d)), n.call(this, d, f(p), h, e);
      };
    } else n.length > 3 && (i = function(f, d, p) {
      return n.call(this, f, d, p, e);
    });
  const l = r[t](i, ...o);
  return a ? kt(e)(l) : l;
}
function er(e, t, n) {
  const o = /* @__PURE__ */ ee(e);
  Te(o, "iterate", dn);
  const r = o[t](...n);
  return (r === -1 || r === !1) && /* @__PURE__ */ as(n[0]) ? (n[0] = /* @__PURE__ */ ee(n[0]), o[t](...n)) : r;
}
function vn(e, t, n = []) {
  mt(), ts();
  const o = (/* @__PURE__ */ ee(e))[t].apply(e, n);
  return ns(), yt(), o;
}
const Ql = /* @__PURE__ */ Xr("__proto__,__v_isRef,__isVue"), ta = /* @__PURE__ */ new Set(
  /* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(xt)
);
function Zl(e) {
  xt(e) || (e = String(e));
  const t = /* @__PURE__ */ ee(this);
  return Te(t, "has", e), t.hasOwnProperty(e);
}
class na {
  constructor(t = !1, n = !1) {
    this._isReadonly = t, this._isShallow = n;
  }
  get(t, n, o) {
    if (n === "__v_skip") return t.__v_skip;
    const r = this._isReadonly, s = this._isShallow;
    if (n === "__v_isReactive")
      return !r;
    if (n === "__v_isReadonly")
      return r;
    if (n === "__v_isShallow")
      return s;
    if (n === "__v_raw")
      return o === (r ? s ? cc : ia : s ? sa : ra).get(t) || // receiver is not the reactive proxy, but has the same prototype
      // this means the receiver is a user proxy of the reactive proxy
      Object.getPrototypeOf(t) === Object.getPrototypeOf(o) ? t : void 0;
    const i = Y(t);
    if (!r) {
      let l;
      if (i && (l = Xl[n]))
        return l;
      if (n === "hasOwnProperty")
        return Zl;
    }
    const a = Reflect.get(
      t,
      n,
      // if this is a proxy wrapping a ref, return methods using the raw ref
      // as receiver so that we don't have to call `toRaw` on the ref in all
      // its class methods
      /* @__PURE__ */ ze(t) ? t : o
    );
    if ((xt(n) ? ta.has(n) : Ql(n)) || (r || Te(t, "get", n), s))
      return a;
    if (/* @__PURE__ */ ze(a)) {
      const l = i && Zr(n) ? a : a.value;
      return r && le(l) ? /* @__PURE__ */ mr(l) : l;
    }
    return le(a) ? r ? /* @__PURE__ */ mr(a) : /* @__PURE__ */ Yn(a) : a;
  }
}
class oa extends na {
  constructor(t = !1) {
    super(!1, t);
  }
  set(t, n, o, r) {
    let s = t[n];
    const i = Y(t) && Zr(n);
    if (!this._isShallow) {
      const f = /* @__PURE__ */ nt(s);
      if (!/* @__PURE__ */ Ke(o) && !/* @__PURE__ */ nt(o) && (s = /* @__PURE__ */ ee(s), o = /* @__PURE__ */ ee(o)), !i && /* @__PURE__ */ ze(s) && !/* @__PURE__ */ ze(o))
        return f || (s.value = o), !0;
    }
    const a = i ? Number(n) < t.length : ne(t, n), l = Reflect.set(
      t,
      n,
      o,
      /* @__PURE__ */ ze(t) ? t : r
    );
    return t === /* @__PURE__ */ ee(r) && l && (a ? ut(o, s) && $t(t, "set", n, o) : $t(t, "add", n, o)), l;
  }
  deleteProperty(t, n) {
    const o = ne(t, n);
    t[n];
    const r = Reflect.deleteProperty(t, n);
    return r && o && $t(t, "delete", n, void 0), r;
  }
  has(t, n) {
    const o = Reflect.has(t, n);
    return (!xt(n) || !ta.has(n)) && Te(t, "has", n), o;
  }
  ownKeys(t) {
    return Te(
      t,
      "iterate",
      Y(t) ? "length" : Jt
    ), Reflect.ownKeys(t);
  }
}
class ec extends na {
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
const tc = /* @__PURE__ */ new oa(), nc = /* @__PURE__ */ new ec(), oc = /* @__PURE__ */ new oa(!0);
const xr = (e) => e, Qn = (e) => Reflect.getPrototypeOf(e);
function rc(e, t, n) {
  return function(...o) {
    const r = this.__v_raw, s = /* @__PURE__ */ ee(r), i = It(s), a = e === "entries" || e === Symbol.iterator && i, l = e === "keys" && i, f = r[e](...o), d = n ? xr : t ? Rt : Je;
    return !t && Te(
      s,
      "iterate",
      l ? gr : Jt
    ), Ce(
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
function Zn(e) {
  return function(...t) {
    return e === "delete" ? !1 : e === "clear" ? void 0 : this;
  };
}
function sc(e, t) {
  const n = {
    get(r) {
      const s = this.__v_raw, i = /* @__PURE__ */ ee(s), a = /* @__PURE__ */ ee(r);
      e || (ut(r, a) && Te(i, "get", r), Te(i, "get", a));
      const { has: l } = Qn(i), f = t ? xr : e ? Rt : Je;
      if (l.call(i, r))
        return f(s.get(r));
      if (l.call(i, a))
        return f(s.get(a));
      s !== i && s.get(r);
    },
    get size() {
      const r = this.__v_raw;
      return !e && Te(/* @__PURE__ */ ee(r), "iterate", Jt), r.size;
    },
    has(r) {
      const s = this.__v_raw, i = /* @__PURE__ */ ee(s), a = /* @__PURE__ */ ee(r);
      return e || (ut(r, a) && Te(i, "has", r), Te(i, "has", a)), r === a ? s.has(r) : s.has(r) || s.has(a);
    },
    forEach(r, s) {
      const i = this, a = i.__v_raw, l = /* @__PURE__ */ ee(a), f = t ? xr : e ? Rt : Je;
      return !e && Te(l, "iterate", Jt), a.forEach((d, p) => r.call(s, f(d), f(p), i));
    }
  };
  return Ce(
    n,
    e ? {
      add: Zn("add"),
      set: Zn("set"),
      delete: Zn("delete"),
      clear: Zn("clear")
    } : {
      add(r) {
        const s = /* @__PURE__ */ ee(this), i = Qn(s), a = /* @__PURE__ */ ee(r), l = !t && !/* @__PURE__ */ Ke(r) && !/* @__PURE__ */ nt(r) ? a : r;
        return i.has.call(s, l) || ut(r, l) && i.has.call(s, r) || ut(a, l) && i.has.call(s, a) || (s.add(l), $t(s, "add", l, l)), this;
      },
      set(r, s) {
        !t && !/* @__PURE__ */ Ke(s) && !/* @__PURE__ */ nt(s) && (s = /* @__PURE__ */ ee(s));
        const i = /* @__PURE__ */ ee(this), { has: a, get: l } = Qn(i);
        let f = a.call(i, r);
        f || (r = /* @__PURE__ */ ee(r), f = a.call(i, r));
        const d = l.call(i, r);
        return i.set(r, s), f ? ut(s, d) && $t(i, "set", r, s) : $t(i, "add", r, s), this;
      },
      delete(r) {
        const s = /* @__PURE__ */ ee(this), { has: i, get: a } = Qn(s);
        let l = i.call(s, r);
        l || (r = /* @__PURE__ */ ee(r), l = i.call(s, r)), a && a.call(s, r);
        const f = s.delete(r);
        return l && $t(s, "delete", r, void 0), f;
      },
      clear() {
        const r = /* @__PURE__ */ ee(this), s = r.size !== 0, i = r.clear();
        return s && $t(
          r,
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
  ].forEach((r) => {
    n[r] = rc(r, e, t);
  }), n;
}
function ss(e, t) {
  const n = sc(e, t);
  return (o, r, s) => r === "__v_isReactive" ? !e : r === "__v_isReadonly" ? e : r === "__v_isShallow" ? t : r === "__v_raw" ? o : Reflect.get(
    ne(n, r) && r in o ? n : o,
    r,
    s
  );
}
const ic = {
  get: /* @__PURE__ */ ss(!1, !1)
}, ac = {
  get: /* @__PURE__ */ ss(!1, !0)
}, lc = {
  get: /* @__PURE__ */ ss(!0, !1)
};
const ra = /* @__PURE__ */ new WeakMap(), sa = /* @__PURE__ */ new WeakMap(), ia = /* @__PURE__ */ new WeakMap(), cc = /* @__PURE__ */ new WeakMap();
function fc(e) {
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
function Yn(e) {
  return /* @__PURE__ */ nt(e) ? e : is(
    e,
    !1,
    tc,
    ic,
    ra
  );
}
// @__NO_SIDE_EFFECTS__
function dc(e) {
  return is(
    e,
    !1,
    oc,
    ac,
    sa
  );
}
// @__NO_SIDE_EFFECTS__
function mr(e) {
  return is(
    e,
    !0,
    nc,
    lc,
    ia
  );
}
function is(e, t, n, o, r) {
  if (!le(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e))
    return e;
  const s = r.get(e);
  if (s)
    return s;
  const i = fc(Rl(e));
  if (i === 0)
    return e;
  const a = new Proxy(
    e,
    i === 2 ? o : n
  );
  return r.set(e, a), a;
}
// @__NO_SIDE_EFFECTS__
function Et(e) {
  return /* @__PURE__ */ nt(e) ? /* @__PURE__ */ Et(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function nt(e) {
  return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ke(e) {
  return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function as(e) {
  return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function ee(e) {
  const t = e && e.__v_raw;
  return t ? /* @__PURE__ */ ee(t) : e;
}
function pc(e) {
  return !ne(e, "__v_skip") && Object.isExtensible(e) && Fi(e, "__v_skip", !0), e;
}
const Je = (e) => le(e) ? /* @__PURE__ */ Yn(e) : e, Rt = (e) => le(e) ? /* @__PURE__ */ mr(e) : e;
// @__NO_SIDE_EFFECTS__
function ze(e) {
  return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function ae(e) {
  return uc(e, !1);
}
function uc(e, t) {
  return /* @__PURE__ */ ze(e) ? e : new hc(e, t);
}
class hc {
  constructor(t, n) {
    this.dep = new rs(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = n ? t : /* @__PURE__ */ ee(t), this._value = n ? t : Je(t), this.__v_isShallow = n;
  }
  get value() {
    return this.dep.track(), this._value;
  }
  set value(t) {
    const n = this._rawValue, o = this.__v_isShallow || /* @__PURE__ */ Ke(t) || /* @__PURE__ */ nt(t);
    t = o ? t : /* @__PURE__ */ ee(t), ut(t, n) && (this._rawValue = t, this._value = o ? t : Je(t), this.dep.trigger());
  }
}
function ie(e) {
  return /* @__PURE__ */ ze(e) ? e.value : e;
}
const gc = {
  get: (e, t, n) => t === "__v_raw" ? e : ie(Reflect.get(e, t, n)),
  set: (e, t, n, o) => {
    const r = e[t];
    return /* @__PURE__ */ ze(r) && !/* @__PURE__ */ ze(n) ? (r.value = n, !0) : Reflect.set(e, t, n, o);
  }
};
function aa(e) {
  return /* @__PURE__ */ Et(e) ? e : new Proxy(e, gc);
}
class xc {
  constructor(t, n, o) {
    this.fn = t, this.setter = n, this._value = void 0, this.dep = new rs(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Pn - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !n, this.isSSR = o;
  }
  /**
   * @internal
   */
  notify() {
    if (this.flags |= 16, !(this.flags & 8) && // avoid infinite self recursion
    he !== this)
      return Wi(this, !0), !0;
  }
  get value() {
    const t = this.dep.track();
    return Xi(this), t && (t.version = this.dep.version), this._value;
  }
  set value(t) {
    this.setter && this.setter(t);
  }
}
// @__NO_SIDE_EFFECTS__
function mc(e, t, n = !1) {
  let o, r;
  return X(e) ? o = e : (o = e.get, r = e.set), new xc(o, r, n);
}
const eo = {}, xo = /* @__PURE__ */ new WeakMap();
let Vt;
function yc(e, t = !1, n = Vt) {
  if (n) {
    let o = xo.get(n);
    o || xo.set(n, o = []), o.push(e);
  }
}
function bc(e, t, n = ue) {
  const { immediate: o, deep: r, once: s, scheduler: i, augmentJob: a, call: l, onStop: f } = n, d = (H) => r ? H : /* @__PURE__ */ Ke(H) || r === !1 || r === 0 ? ct(H, 1) : ct(H);
  let p, h, x, g, y = !1, w = !1;
  if (/* @__PURE__ */ ze(e) ? (h = () => e.value, y = /* @__PURE__ */ Ke(e)) : /* @__PURE__ */ Et(e) ? (h = () => d(e), y = !0) : Y(e) ? (w = !0, y = e.some((H) => /* @__PURE__ */ Et(H) || /* @__PURE__ */ Ke(H)), h = () => e.map((H) => {
    if (/* @__PURE__ */ ze(H))
      return H.value;
    if (/* @__PURE__ */ Et(H))
      return d(H);
    if (X(H))
      return l ? l(H, 2) : H();
  })) : X(e) ? t ? h = l ? () => l(e, 2) : e : h = () => {
    if (x) {
      mt();
      try {
        x();
      } finally {
        yt();
      }
    }
    const H = Vt;
    Vt = p;
    try {
      return l ? l(e, 3, [g]) : e(g);
    } finally {
      Vt = H;
    }
  } : h = ht, t && r) {
    const H = h, D = r === !0 ? 1 / 0 : r;
    h = () => ct(H(), w ? D + 1 : D);
  }
  const k = qi(), P = () => {
    p.stop(), k && k.active && Qr(k.effects, p);
  };
  let L = !1;
  if (s && t) {
    const H = t;
    t = (...D) => {
      L = !0;
      try {
        return H(...D);
      } finally {
        P();
      }
    };
  }
  let K = w ? new Array(e.length).fill(eo) : eo;
  const Z = (H) => {
    if (!(L || !(p.flags & 1) || !p.dirty && !H))
      if (t) {
        const D = p.run();
        if (H || r || y || (w ? D.some((W, me) => ut(W, K[me])) : ut(D, K))) {
          const W = Vt;
          mt();
          try {
            x && x(), Vt = p;
            const me = [
              D,
              // pass undefined as the old value when it's changed for the first time
              K === eo ? void 0 : w && K[0] === eo ? [] : K,
              g
            ];
            K = D, l ? l(t, 3, me) : (
              // @ts-expect-error
              t(...me)
            );
          } finally {
            Vt = W, yt();
          }
        }
      } else
        p.run();
  };
  return a && a(Z), p = new Yi(h), p.scheduler = i ? () => i(Z, !1) : Z, g = (H) => yc(H, !1, p), x = p.onStop = () => {
    const H = xo.get(p);
    if (H) {
      if (l)
        l(H, 4);
      else
        for (const D of H) D();
      xo.delete(p);
    }
  }, f && (p.onStop = () => {
    x(), f();
  }), t ? o ? Z(!0) : K = p.run() : i ? i(Z.bind(null, !0), !0) : p.run(), P.pause = p.pause.bind(p), P.resume = p.resume.bind(p), P.stop = P, P;
}
function ct(e, t = 1 / 0, n) {
  if (t <= 0 || !le(e) || e.__v_skip || (n = n || /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t))
    return e;
  if (n.set(e, t), t--, /* @__PURE__ */ ze(e))
    ct(e.value, t, n);
  else if (Y(e))
    if (/* @__PURE__ */ Et(e) && !/* @__PURE__ */ nt(e) && !/* @__PURE__ */ Ke(e)) {
      const o = /* @__PURE__ */ ee(e);
      Te(o, "iterate", dn);
      for (let r = 0; r < o.length; r++) {
        const s = o[r];
        ct(/* @__PURE__ */ ze(s) ? s : Je(s), t, n);
      }
    } else
      for (let o = 0; o < e.length; o++)
        ct(e[o], t, n);
  else if (fn(e) || It(e))
    e.forEach((o) => {
      ct(o, t, n);
    });
  else if (Pi(e)) {
    for (const r in e)
      ct(e[r], t, n);
    const o = /* @__PURE__ */ ee(e);
    for (const r of Object.getOwnPropertySymbols(o))
      Object.prototype.propertyIsEnumerable.call(o, r) && ct(e[r], t, n);
  }
  return e;
}
/**
* @vue/runtime-core v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function Kn(e, t, n, o) {
  try {
    return o ? e(...o) : e();
  } catch (r) {
    Lo(r, t, n);
  }
}
function ot(e, t, n, o) {
  if (X(e)) {
    const r = Kn(e, t, n, o);
    return r && Di(r) && r.catch((s) => {
      Lo(s, t, n, void 0, !0);
    }), r;
  }
  if (Y(e)) {
    const r = [];
    for (let s = 0; s < e.length; s++)
      r.push(ot(e[s], t, n, o));
    return r;
  }
}
function Lo(e, t, n, o = !0, r = !1) {
  const s = t ? t.vnode : null, { errorHandler: i, throwUnhandledErrorInProduction: a } = t && t.appContext.config || ue;
  if (t) {
    let l = t.parent;
    const f = t.proxy, d = `https://vuejs.org/error-reference/#runtime-${n}`;
    for (; l; ) {
      const p = l.ec;
      if (p && !l.isUnmounted && // Async failures may outlive stopped scopes whose unmount effects
      // are deferred or discarded by Suspense.
      (!r || l.scope.active)) {
        for (let h = 0; h < p.length; h++)
          if (p[h](e, f, d) === !1)
            return;
      }
      l = l.parent;
    }
    if (i) {
      mt(), Kn(i, null, 10, [
        e,
        f,
        d
      ]), yt();
      return;
    }
  }
  vc(e, n, s, o, a);
}
function vc(e, t, n, o = !0, r = !1) {
  if (r)
    throw e;
  console.error(e);
}
const Re = [];
let et = -1;
const ft = [];
let Tt = null, rn = 0;
const la = /* @__PURE__ */ Promise.resolve();
let mo = null;
function sn(e) {
  const t = mo || la;
  return e ? t.then(this ? e.bind(this) : e) : t;
}
function wc(e) {
  let t = et + 1, n = Re.length;
  for (; t < n; ) {
    const o = t + n >>> 1, r = Re[o], s = Fn(r);
    s < e || s === e && r.flags & 2 ? t = o + 1 : n = o;
  }
  return t;
}
function ls(e) {
  if (!(e.flags & 1)) {
    const t = Fn(e), n = Re[Re.length - 1];
    !n || // fast path when the job id is larger than the tail
    !(e.flags & 2) && t >= Fn(n) ? Re.push(e) : Re.splice(wc(t), 0, e), e.flags |= 1, ca();
  }
}
function ca() {
  mo || (mo = la.then(pa));
}
function _c(e) {
  if (!Y(e))
    Tt && e.id === -1 ? Tt.splice(rn + 1, 0, e) : e.flags & 1 || (ft.push(e), e.flags |= 1);
  else
    for (let t = 0; t < e.length; t++)
      ft.push(e[t]);
  ca();
}
function fa(e, t, n, o = et + 1) {
  for (; o < Re.length; o++) {
    const r = Re[o];
    if (r && r.flags & 2) {
      if (e && r.id !== e.uid || t !== void 0 && !(r.id >= t))
        continue;
      Re.splice(o, 1), o = e ? o - 1 : et, r.flags & 4 && (r.flags &= -2), r(), r.flags & 4 || (r.flags &= -2);
    }
  }
}
function da(e, t, n = 0) {
  if (ft.length) {
    let o = ft, r = 0;
    if (t) {
      o = [];
      for (let i = 0; i < ft.length; i++) {
        const a = ft[i];
        (a.i !== void 0 ? !a.i || a.i.uid < n : t.has(a)) ? ft[r++] = a : o.push(a);
      }
    }
    const s = [...new Set(o)].sort((i, a) => Fn(i) - Fn(a));
    if (ft.length = r, Tt) {
      for (let i = 0; i < s.length; i++)
        Tt.push(s[i]);
      return;
    }
    for (Tt = s, rn = 0; rn < Tt.length; rn++) {
      const i = Tt[rn];
      i.flags & 4 && (i.flags &= -2), i.flags & 8 || i(), i.flags &= -2;
    }
    Tt = null, rn = 0;
  }
}
let tr = !1;
function kc(e, t) {
  if (tr) {
    e();
    return;
  }
  const n = t === void 0 ? void 0 : new Set(ft);
  e(), tr = !0;
  try {
    fa(void 0, t), da(void 0, n, t);
  } finally {
    tr = !1;
  }
}
const Fn = (e) => e.id == null ? e.flags & 2 ? -1 : 1 / 0 : e.id;
function pa(e) {
  try {
    for (et = 0; et < Re.length; et++) {
      const t = Re[et];
      t && !(t.flags & 8) && (t.flags & 4 && (t.flags &= -2), Kn(
        t,
        t.i,
        t.i ? 15 : 14
      ), t.flags & 4 || (t.flags &= -2));
    }
  } finally {
    for (; et < Re.length; et++) {
      const t = Re[et];
      t && (t.flags &= -2);
    }
    et = -1, Re.length = 0, da(), mo = null, (Re.length || ft.length) && pa();
  }
}
let qe = null, ua = null;
function yo(e) {
  const t = qe;
  return qe = e, ua = e && e.type.__scopeId || null, t;
}
function $c(e, t = qe, n) {
  if (!t || e._n)
    return e;
  const o = (...r) => {
    o._d && _o(-1);
    const s = yo(t), i = Xt.length;
    let a;
    try {
      a = e(...r);
    } finally {
      for (let l = Xt.length; l > i; l--) Pa();
      yo(s), o._d && _o(1);
    }
    return a;
  };
  return o._n = !0, o._c = !0, o._d = !0, o;
}
function bo(e, t) {
  if (qe === null)
    return e;
  const n = qo(qe), o = e.dirs || (e.dirs = []);
  for (let r = 0; r < t.length; r++) {
    const s = t[r];
    let i = s[0];
    const a = s[1], l = s[2], f = s[3] === void 0 ? ue : s[3];
    i && (X(i) && (i = {
      mounted: i,
      updated: i
    }), i.deep && ct(a), o.push({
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
function Lt(e, t, n, o) {
  let r = e;
  if (o === "beforeMount")
    e._mount = e;
  else if (o === "beforeUpdate") {
    const a = t && t._mount;
    a && (a._latest = e, e._mount = a);
  } else if (o === "mounted") {
    const a = e._latest;
    e._mount = e._latest = void 0, a && (r = a, a._mount = void 0);
  }
  const s = r.dirs, i = t && t.dirs;
  for (let a = 0; a < s.length; a++) {
    let l = s[a];
    i ? l.oldValue = i[a].value : o === "mounted" && l.oldValue !== void 0 && (l = Ce({}, l, { oldValue: void 0 }));
    let f = l.dir[o];
    f && (mt(), ot(f, n, 8, [
      e.el,
      l,
      r,
      t
    ]), yt());
  }
}
function Sc(e, t) {
  if (Ne) {
    let n = Ne.provides;
    const o = Ne.parent && Ne.parent.provides;
    o === n && (n = Ne.provides = Object.create(o)), n[e] = t;
  }
}
function ao(e, t, n = !1) {
  const o = $f();
  if (o || ln) {
    let r = ln ? ln._context.provides : o ? o.parent == null || o.ce ? o.vnode.appContext && o.vnode.appContext.provides : o.parent.provides : void 0;
    if (r && e in r)
      return r[e];
    if (arguments.length > 1)
      return n && X(t) ? t.call(o && o.proxy) : t;
  }
}
const Cc = /* @__PURE__ */ Symbol.for("v-scx"), Ec = () => ao(Cc);
function We(e, t, n) {
  return ha(e, t, n);
}
function ha(e, t, n = ue) {
  const { immediate: o, deep: r, flush: s, once: i } = n, a = Ce({}, n), l = t && o || !t && s !== "post";
  let f;
  if (Un) {
    if (s === "sync") {
      const g = Ec();
      f = g.__watcherHandles || (g.__watcherHandles = []);
    } else if (!l) {
      const g = () => {
      };
      return g.stop = ht, g.resume = ht, g.pause = ht, g;
    }
  }
  let d = Ne, p;
  if (d && qi() !== d.scope)
    if (d.scope.active) {
      const g = d.scope.run(() => new Ui());
      g.run(
        () => Kl(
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
  a.call = (g, y, w) => ot(g, d, y, w);
  let h = !1;
  s === "post" ? a.scheduler = (g) => {
    g.i = d, Oe(g, d && d.suspense);
  } : s !== "sync" && (h = !0, a.scheduler = (g, y) => {
    y ? g() : ls(g);
  }), a.augmentJob = (g) => {
    p = g, t && (g.flags |= 4), h && (g.flags |= 2, d && (g.id = d.uid, g.i = d));
  };
  const x = bc(e, t, a);
  return Un && (f ? f.push(x) : l && x()), x;
}
function Ac(e, t, n) {
  const o = this.proxy, r = ve(e) ? e.includes(".") ? ga(o, e) : () => o[e] : e.bind(o, o);
  let s;
  X(t) ? s = t : (s = t.handler, n = t);
  const i = Gn(this), a = ha(r, s.bind(o), n);
  return i(), a;
}
function ga(e, t) {
  const n = t.split(".");
  return () => {
    let o = e;
    for (let r = 0; r < n.length && o; r++)
      o = o[n[r]];
    return o;
  };
}
const Mc = /* @__PURE__ */ Symbol("_vte"), Ho = (e) => e.__isTeleport, nr = /* @__PURE__ */ Symbol("_leaveCb");
function Tc(e) {
  let t = e[0];
  if (e.length > 1) {
    for (const n of e)
      if (n.type !== rt) {
        t = n;
        break;
      }
  }
  return t;
}
function xa(e) {
  if (!cs(e))
    return Ho(e.type) && e.children ? Tc(e.children) : e;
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
function An(e, t) {
  if (e.shapeFlag & 6 && e.component) {
    e.transition = t;
    const n = e.component.subTree;
    An(
      Ho(n.type) && xa(n) || n,
      t
    );
  } else if (e.shapeFlag & 128) {
    const n = e.suspense;
    if (n) {
      const o = n.isHydrating ? n.pendingBranch : n.activeBranch;
      o && An(o, t.clone(o));
    } else
      e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
  } else if (e.transition = t, e.type === U && Y(e.children)) {
    const n = Sa(e.children, !1);
    n && An(n, t);
  }
}
function yr(e) {
  if (e.component)
    return yr(e.component.subTree);
  if (e.type === U) {
    const t = Y(e.children) && Sa(e.children, !1);
    return t ? yr(t) : void 0;
  }
  if (e.type !== rt)
    return e;
}
// @__NO_SIDE_EFFECTS__
function xe(e, t) {
  return X(e) ? (
    // #8236: extend call and options.name access are considered side-effects
    // by Rollup, so we have to wrap it in a pure-annotated IIFE.
    Ce({ name: e.name }, t, { setup: e })
  ) : e;
}
function ma(e) {
  e.ids = [e.ids[0] + e.ids[2]++ + "-", 0, 0];
}
function Ns(e, t) {
  let n;
  return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
const vo = /* @__PURE__ */ new WeakMap();
function Mn(e, t, n, o, r = !1) {
  if (Y(e)) {
    e.forEach(
      (y, w) => Mn(
        y,
        t && (Y(t) ? t[w] : t),
        n,
        o,
        r
      )
    );
    return;
  }
  if (Tn(o) && !r) {
    o.shapeFlag & 512 && o.type.__asyncResolved && o.component.subTree.component && Mn(e, t, n, o.component.subTree);
    return;
  }
  const s = o.shapeFlag & 4 ? qo(o.component) : o.el, i = r ? null : s, { i: a, r: l } = e, f = t && t.r, d = a.refs === ue ? a.refs = {} : a.refs, p = a.setupState, h = /* @__PURE__ */ ee(p), x = p === ue ? Ri : (y) => Ns(d, y) ? !1 : ne(h, y), g = (y, w) => !(w && Ns(d, w));
  if (f != null && f !== l) {
    if (Is(t), ve(f))
      d[f] = null, x(f) && (p[f] = null);
    else if (/* @__PURE__ */ ze(f)) {
      const y = t;
      g(f, y.k) && (f.value = null), y.k && (d[y.k] = null);
    }
  }
  if (X(l))
    Kn(l, a, 12, [i, d]);
  else {
    const y = ve(l), w = /* @__PURE__ */ ze(l);
    if (y || w) {
      const k = () => {
        if (e.f) {
          const P = y ? x(l) ? p[l] : d[l] : g() || !e.k ? l.value : d[e.k];
          if (r)
            Y(P) && Qr(P, s);
          else if (Y(P))
            P.includes(s) || P.push(s);
          else if (y)
            d[l] = [s], x(l) && (p[l] = d[l]);
          else {
            const L = [s];
            g(l, e.k) && (l.value = L), e.k && (d[e.k] = L);
          }
        } else y ? (d[l] = i, x(l) && (p[l] = i)) : w && (g(l, e.k) && (l.value = i), e.k && (d[e.k] = i));
      };
      if (i) {
        const P = () => {
          k(), vo.delete(e);
        };
        P.id = -1, vo.set(e, P), Oe(P, n);
      } else
        Is(e), k();
    }
  }
}
function Is(e) {
  const t = vo.get(e);
  t && (t.flags |= 8, vo.delete(e));
}
Po().requestIdleCallback;
Po().cancelIdleCallback;
const Tn = (e) => !!e.type.__asyncLoader, cs = (e) => e.type.__isKeepAlive;
function zc(e, t) {
  ba(e, "a", t);
}
function ya(e, t) {
  ba(e, "da", t);
}
function ba(e, t, n = Ne) {
  const o = e.__wdc || (e.__wdc = () => {
    let r = n;
    for (; r; ) {
      if (r.isDeactivated)
        return;
      r = r.parent;
    }
    return e();
  });
  if (Ln(t, o, n), n) {
    let r = n.parent;
    for (; r && r.parent; )
      cs(r.parent.vnode) && Nc(o, t, n, r), r = r.parent;
  }
}
function Nc(e, t, n, o) {
  const r = Ln(
    t,
    e,
    o,
    !0
    /* prepend */
  ), s = Ln(
    "um",
    () => Qr(o[t], r),
    n
  );
  s.flags = 16;
}
function Ln(e, t, n = Ne, o = !1) {
  if (n) {
    const r = n[e] || (n[e] = []), s = t.__weh || (t.__weh = (...i) => {
      mt();
      const a = Gn(n), l = ot(t, n, e, i);
      return a(), yt(), l;
    });
    return o ? r.unshift(s) : r.push(s), s;
  }
}
const At = (e) => (t, n = Ne) => {
  (!Un || e === "sp") && Ln(e, (...o) => t(...o), n);
}, Ic = At("bm"), Bo = At("m"), Oc = At(
  "bu"
), Rc = At("u"), Wn = At(
  "bum"
), Dc = At("um"), jc = At(
  "sp"
), Pc = At("rtg"), Fc = At("rtc");
function Lc(e, t = Ne) {
  Ln("ec", e, t);
}
const Hc = "components", va = /* @__PURE__ */ Symbol.for("v-ndc");
function Bc(e) {
  return ve(e) ? Vc(Hc, e, !1) || e : e || va;
}
function Vc(e, t, n = !0, o = !1) {
  const r = qe || Ne;
  if (r) {
    const s = r.type;
    {
      const a = Mf(
        s,
        !1
      );
      if (a && (a === t || a === je(t) || a === jo(je(t))))
        return s;
    }
    const i = (
      // local registration
      // check instance[type] first which is resolved for options API
      Os(r[e] || s[e], t) || // global registration
      Os(r.appContext[e], t)
    );
    return !i && o ? s : i;
  }
}
function Os(e, t) {
  return e && (e[t] || e[je(t)] || e[jo(je(t))]);
}
function be(e, t, n, o) {
  let r;
  const s = n, i = Y(e);
  if (i || ve(e)) {
    const a = i && /* @__PURE__ */ Et(e);
    let l = !1, f = !1;
    a && (l = !/* @__PURE__ */ Ke(e), f = /* @__PURE__ */ nt(e), e = Fo(e)), r = new Array(e.length);
    for (let d = 0, p = e.length; d < p; d++)
      r[d] = t(
        l ? f ? Rt(Je(e[d])) : Je(e[d]) : e[d],
        d,
        void 0,
        s
      );
  } else if (typeof e == "number")
    if (!Number.isInteger(e) || e < 0)
      r = [];
    else {
      r = new Array(e);
      for (let a = 0; a < e; a++)
        r[a] = t(a + 1, a, void 0, s);
    }
  else if (le(e))
    if (e[Symbol.iterator])
      r = Array.from(
        e,
        (a, l) => t(a, l, void 0, s)
      );
    else {
      const a = Object.keys(e);
      r = new Array(a.length);
      for (let l = 0, f = a.length; l < f; l++) {
        const d = a[l];
        r[l] = t(e[d], d, l, s);
      }
    }
  else
    r = [];
  return r;
}
const br = (e) => e ? Ba(e) ? qo(e) : br(e.parent) : null, zn = (
  // Move PURE marker to new line to workaround compiler discarding it
  // due to type annotation
  /* @__PURE__ */ Ce(/* @__PURE__ */ Object.create(null), {
    $: (e) => e,
    $el: (e) => e.vnode.el,
    $data: (e) => e.data,
    $props: (e) => e.props,
    $attrs: (e) => e.attrs,
    $slots: (e) => e.slots,
    $refs: (e) => e.refs,
    $parent: (e) => br(e.parent),
    $root: (e) => br(e.root),
    $host: (e) => e.ce,
    $emit: (e) => e.emit,
    $options: (e) => _a(e),
    $forceUpdate: (e) => e.f || (e.f = () => {
      ls(e.update);
    }),
    $nextTick: (e) => e.n || (e.n = sn.bind(e.proxy)),
    $watch: (e) => Ac.bind(e)
  })
), or = (e, t) => e !== ue && !e.__isScriptSetup && ne(e, t), Uc = {
  get({ _: e }, t) {
    if (t === "__v_skip")
      return !0;
    const { ctx: n, setupState: o, data: r, props: s, accessCache: i, type: a, appContext: l } = e;
    if (t[0] !== "$") {
      const h = i[t];
      if (h !== void 0)
        switch (h) {
          case 1:
            return o[t];
          case 2:
            return r[t];
          case 4:
            return n[t];
          case 3:
            return s[t];
        }
      else {
        if (or(o, t))
          return i[t] = 1, o[t];
        if (r !== ue && ne(r, t))
          return i[t] = 2, r[t];
        if (ne(s, t))
          return i[t] = 3, s[t];
        if (n !== ue && ne(n, t))
          return i[t] = 4, n[t];
        vr && (i[t] = 0);
      }
    }
    const f = zn[t];
    let d, p;
    if (f)
      return t === "$attrs" && Te(e.attrs, "get", ""), f(e);
    if (
      // css module (injected by vue-loader)
      (d = a.__cssModules) && (d = d[t])
    )
      return d;
    if (n !== ue && ne(n, t))
      return i[t] = 4, n[t];
    if (
      // global properties
      p = l.config.globalProperties, ne(p, t)
    )
      return p[t];
  },
  set({ _: e }, t, n) {
    const { data: o, setupState: r, ctx: s } = e;
    return or(r, t) ? (r[t] = n, !0) : o !== ue && ne(o, t) ? (o[t] = n, !0) : ne(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (s[t] = n, !0);
  },
  has({
    _: { data: e, setupState: t, accessCache: n, ctx: o, appContext: r, props: s, type: i }
  }, a) {
    let l;
    return !!(n[a] || e !== ue && a[0] !== "$" && ne(e, a) || or(t, a) || ne(s, a) || ne(o, a) || ne(zn, a) || ne(r.config.globalProperties, a) || (l = i.__cssModules) && l[a]);
  },
  defineProperty(e, t, n) {
    return n.get != null ? e._.accessCache[t] = 0 : ne(n, "value") && this.set(e, t, n.value, null), Reflect.defineProperty(e, t, n);
  }
};
function Rs(e) {
  return Y(e) ? e.reduce(
    (t, n) => (t[n] = null, t),
    {}
  ) : e;
}
let vr = !0;
function qc(e) {
  const t = _a(e), n = e.proxy, o = e.ctx;
  vr = !1, t.beforeCreate && Ds(t.beforeCreate, e, "bc");
  const {
    // state
    data: r,
    computed: s,
    methods: i,
    watch: a,
    provide: l,
    inject: f,
    // lifecycle
    created: d,
    beforeMount: p,
    mounted: h,
    beforeUpdate: x,
    updated: g,
    activated: y,
    deactivated: w,
    beforeDestroy: k,
    beforeUnmount: P,
    destroyed: L,
    unmounted: K,
    render: Z,
    renderTracked: H,
    renderTriggered: D,
    errorCaptured: W,
    serverPrefetch: me,
    // public API
    expose: oe,
    inheritAttrs: q,
    // assets
    components: re,
    directives: Fe,
    filters: Mt
  } = t;
  if (f && Yc(f, o, null), i)
    for (const se in i) {
      const ce = i[se];
      X(ce) && (o[se] = ce.bind(n));
    }
  if (r) {
    const se = r.call(n, n);
    le(se) && (e.data = /* @__PURE__ */ Yn(se));
  }
  if (vr = !0, s)
    for (const se in s) {
      const ce = s[se], bt = X(ce) ? ce.bind(n, n) : X(ce.get) ? ce.get.bind(n, n) : ht, st = !X(ce) && X(ce.set) ? ce.set.bind(n) : ht, He = F({
        get: bt,
        set: st
      });
      Object.defineProperty(o, se, {
        enumerable: !0,
        configurable: !0,
        get: () => He.value,
        set: (Be) => He.value = Be
      });
    }
  if (a)
    for (const se in a)
      wa(a[se], o, n, se);
  if (l) {
    const se = X(l) ? l.call(n) : l;
    Reflect.ownKeys(se).forEach((ce) => {
      Sc(ce, se[ce]);
    });
  }
  d && Ds(d, e, "c");
  function we(se, ce) {
    Y(ce) ? ce.forEach((bt) => se(bt.bind(n))) : ce && se(ce.bind(n));
  }
  if (we(Ic, p), we(Bo, h), we(Oc, x), we(Rc, g), we(zc, y), we(ya, w), we(Lc, W), we(Fc, H), we(Pc, D), we(Wn, P), we(Dc, K), we(jc, me), Y(oe))
    if (oe.length) {
      const se = e.exposed || (e.exposed = {});
      oe.forEach((ce) => {
        Object.defineProperty(se, ce, {
          get: () => n[ce],
          set: (bt) => n[ce] = bt,
          enumerable: !0
        });
      });
    } else e.exposed || (e.exposed = {});
  Z && e.render === ht && (e.render = Z), q != null && (e.inheritAttrs = q), re && (e.components = re), Fe && (e.directives = Fe), me && ma(e);
}
function Yc(e, t, n = ht) {
  Y(e) && (e = wr(e));
  for (const o in e) {
    const r = e[o];
    let s;
    le(r) ? "default" in r ? s = ao(
      r.from || o,
      r.default,
      !0
    ) : s = ao(r.from || o) : s = ao(r), /* @__PURE__ */ ze(s) ? Object.defineProperty(t, o, {
      enumerable: !0,
      configurable: !0,
      get: () => s.value,
      set: (i) => s.value = i
    }) : t[o] = s;
  }
}
function Ds(e, t, n) {
  ot(
    Y(e) ? e.map((o) => o.bind(t.proxy)) : e.bind(t.proxy),
    t,
    n
  );
}
function wa(e, t, n, o) {
  let r = o.includes(".") ? ga(n, o) : () => n[o];
  if (ve(e)) {
    const s = t[e];
    X(s) && We(r, s);
  } else if (X(e))
    We(r, e.bind(n));
  else if (le(e))
    if (Y(e))
      e.forEach((s) => wa(s, t, n, o));
    else {
      const s = X(e.handler) ? e.handler.bind(n) : t[e.handler];
      X(s) && We(r, s, e);
    }
}
function _a(e) {
  const t = e.type, { mixins: n, extends: o } = t, {
    mixins: r,
    optionsCache: s,
    config: { optionMergeStrategies: i }
  } = e.appContext, a = s.get(t);
  let l;
  return a ? l = a : !r.length && !n && !o ? l = t : (l = {}, r.length && r.forEach(
    (f) => wo(l, f, i, !0)
  ), wo(l, t, i)), le(t) && s.set(t, l), l;
}
function wo(e, t, n, o = !1) {
  const { mixins: r, extends: s } = t;
  s && wo(e, s, n, !0), r && r.forEach(
    (i) => wo(e, i, n, !0)
  );
  for (const i in t)
    if (!(o && i === "expose")) {
      const a = Kc[i] || n && n[i];
      e[i] = a ? a(e[i], t[i]) : t[i];
    }
  return e;
}
const Kc = {
  data: js,
  props: Ps,
  emits: Ps,
  // objects
  methods: kn,
  computed: kn,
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
  components: kn,
  directives: kn,
  // watch
  watch: Gc,
  // provide / inject
  provide: js,
  inject: Wc
};
function js(e, t) {
  return t ? e ? function() {
    return Ce(
      X(e) ? e.call(this, this) : e,
      X(t) ? t.call(this, this) : t
    );
  } : t : e;
}
function Wc(e, t) {
  return kn(wr(e), wr(t));
}
function wr(e) {
  if (Y(e)) {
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
function kn(e, t) {
  return e ? Ce(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Ps(e, t) {
  return e ? Y(e) && Y(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : Ce(
    /* @__PURE__ */ Object.create(null),
    Rs(e),
    Rs(t ?? {})
  ) : t;
}
function Gc(e, t) {
  if (!e) return t;
  if (!t) return e;
  const n = Ce(/* @__PURE__ */ Object.create(null), e);
  for (const o in t)
    n[o] = Ie(e[o], t[o]);
  return n;
}
function ka() {
  return {
    app: null,
    config: {
      isNativeTag: Ri,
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
let Jc = 0;
function Xc(e, t) {
  return function(o, r = null) {
    X(o) || (o = Ce({}, o)), r != null && !le(r) && (r = null);
    const s = ka(), i = /* @__PURE__ */ new WeakSet(), a = [];
    let l = !1;
    const f = s.app = {
      _uid: Jc++,
      _component: o,
      _props: r,
      _container: null,
      _context: s,
      _instance: null,
      version: Nf,
      get config() {
        return s.config;
      },
      set config(d) {
      },
      use(d, ...p) {
        return i.has(d) || (d && X(d.install) ? (i.add(d), d.install(f, ...p)) : X(d) && (i.add(d), d(f, ...p))), f;
      },
      mixin(d) {
        return s.mixins.includes(d) || s.mixins.push(d), f;
      },
      component(d, p) {
        return p ? (s.components[d] = p, f) : s.components[d];
      },
      directive(d, p) {
        return p ? (s.directives[d] = p, f) : s.directives[d];
      },
      mount(d, p, h) {
        if (!l) {
          const x = f._ceVNode || _e(o, r);
          return x.appContext = s, h === !0 ? h = "svg" : h === !1 && (h = void 0), e(x, d, h), l = !0, f._container = d, d.__vue_app__ = f, qo(x.component);
        }
      },
      onUnmount(d) {
        a.push(d);
      },
      unmount() {
        l && (ot(
          a,
          f._instance,
          16
        ), e(null, f._container), delete f._container.__vue_app__);
      },
      provide(d, p) {
        return s.provides[d] = p, f;
      },
      runWithContext(d) {
        const p = ln;
        ln = f;
        try {
          return d();
        } finally {
          ln = p;
        }
      }
    };
    return f;
  };
}
let ln = null;
const Qc = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${je(t)}Modifiers`] || e[`${en(t)}Modifiers`];
function Zc(e, t, ...n) {
  if (e.isUnmounted) return;
  const o = e.vnode.props || ue;
  let r = n;
  const s = t.startsWith("update:"), i = s && Qc(o, t.slice(7));
  i && (i.trim && (r = n.map((d) => ve(d) ? d.trim() : d)), i.number && (r = r.map(es)));
  let a, l = o[a = Jo(t)] || // also try camelCase event handler (#2249)
  o[a = Jo(je(t))];
  !l && s && (l = o[a = Jo(en(t))]), l && ot(
    l,
    e,
    6,
    r
  );
  const f = o[a + "Once"];
  if (f) {
    if (!e.emitted)
      e.emitted = {};
    else if (e.emitted[a])
      return;
    e.emitted[a] = !0, ot(
      f,
      e,
      6,
      r
    );
  }
}
const ef = /* @__PURE__ */ new WeakMap();
function $a(e, t, n = !1) {
  const o = n ? ef : t.emitsCache, r = o.get(e);
  if (r !== void 0)
    return r;
  const s = e.emits;
  let i = {}, a = !1;
  if (!X(e)) {
    const l = (f) => {
      const d = $a(f, t, !0);
      d && (a = !0, Ce(i, d));
    };
    !n && t.mixins.length && t.mixins.forEach(l), e.extends && l(e.extends), e.mixins && e.mixins.forEach(l);
  }
  return !s && !a ? (le(e) && o.set(e, null), null) : (Y(s) ? s.forEach((l) => i[l] = null) : Ce(i, s), le(e) && o.set(e, i), i);
}
function Vo(e, t) {
  return !e || !Oo(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), ne(e, t[0].toLowerCase() + t.slice(1)) || ne(e, en(t)) || ne(e, t));
}
function Fs(e) {
  const {
    type: t,
    vnode: n,
    proxy: o,
    withProxy: r,
    propsOptions: [s],
    slots: i,
    attrs: a,
    emit: l,
    render: f,
    renderCache: d,
    props: p,
    data: h,
    setupState: x,
    ctx: g,
    inheritAttrs: y
  } = e, w = yo(e);
  let k, P;
  try {
    if (n.shapeFlag & 4) {
      const K = r || o, Z = K;
      k = dt(
        f.call(
          Z,
          K,
          d,
          p,
          x,
          h,
          g
        )
      ), P = a;
    } else {
      const K = t;
      k = dt(
        K.length > 1 ? K(
          p,
          { attrs: a, slots: i, emit: l }
        ) : K(
          p,
          null
        )
      ), P = t.props ? a : tf(a);
    }
  } catch (K) {
    Xt.length = 0, Lo(K, e, 1), k = _e(rt);
  }
  let L = k;
  if (P && y !== !1) {
    const K = Object.keys(P), { shapeFlag: Z } = L;
    K.length && Z & 7 && (s && K.some(Ro) && (P = nf(
      P,
      s
    )), L = pn(L, P, !1, !0));
  }
  if (n.dirs && (L = pn(L, null, !1, !0), L.dirs = L.dirs ? L.dirs.concat(n.dirs) : n.dirs), n.transition) {
    const K = Ho(L.type) && xa(L) || L;
    An(K, n.transition);
  }
  return k = L, yo(w), k;
}
function Sa(e, t = !0) {
  let n;
  for (let o = 0; o < e.length; o++) {
    const r = e[o];
    if (Bn(r)) {
      if (r.type !== rt || r.children === "v-if") {
        if (n)
          return;
        n = r;
      }
    } else
      return;
  }
  return n;
}
const tf = (e) => {
  let t;
  for (const n in e)
    (n === "class" || n === "style" || Oo(n)) && ((t || (t = {}))[n] = e[n]);
  return t;
}, nf = (e, t) => {
  const n = {};
  for (const o in e)
    (!Ro(o) || !(o.slice(9) in t)) && (n[o] = e[o]);
  return n;
};
function of(e, t, n) {
  const { props: o, children: r, component: s } = e, { props: i, children: a, patchFlag: l } = t, f = s.emitsOptions;
  if (t.dirs || t.transition)
    return !0;
  if (n && l >= 0) {
    if (l & 1024)
      return !0;
    if (l & 16)
      return o ? Ls(o, i, f) : !!i;
    if (l & 8) {
      const d = t.dynamicProps;
      for (let p = 0; p < d.length; p++) {
        const h = d[p];
        if (Ca(i, o, h) && !Vo(f, h))
          return !0;
      }
    }
  } else
    return (r || a) && (!a || !a.$stable) ? !0 : o === i ? !1 : o ? i ? Ls(o, i, f) : !0 : !!i;
  return !1;
}
function Ls(e, t, n) {
  const o = Object.keys(t);
  if (o.length !== Object.keys(e).length)
    return !0;
  for (let r = 0; r < o.length; r++) {
    const s = o[r];
    if (!ne(e, s) || Ca(t, e, s) && !Vo(n, s))
      return !0;
  }
  return !1;
}
function Ca(e, t, n) {
  const o = e[n], r = t[n];
  return n === "style" && le(o) && le(r) ? !mn(o, r) : o !== r;
}
function rf({ vnode: e, parent: t, suspense: n }, o) {
  for (; t; ) {
    const r = t.subTree;
    if (r.suspense && r.suspense.activeBranch === e && (r.suspense.vnode.el = r.el = o, e = r), r === e)
      (e = t.vnode).el = o, t = t.parent;
    else
      break;
  }
  n && n.activeBranch === e && (n.vnode.el = o);
}
const Ea = {}, Aa = () => Object.create(Ea), Ma = (e) => Object.getPrototypeOf(e) === Ea;
function sf(e, t, n, o = !1) {
  const r = {}, s = Aa();
  e.propsDefaults = /* @__PURE__ */ Object.create(null), Ta(e, t, r, s);
  for (const i in e.propsOptions[0])
    i in r || (r[i] = void 0);
  n ? e.props = o ? r : /* @__PURE__ */ dc(r) : e.type.props ? e.props = r : e.props = s, e.attrs = s;
}
function af(e, t, n, o) {
  const {
    props: r,
    attrs: s,
    vnode: { patchFlag: i }
  } = e, a = /* @__PURE__ */ ee(r), [l] = e.propsOptions;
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
        if (Vo(e.emitsOptions, h))
          continue;
        const x = t[h];
        if (l)
          if (ne(s, h))
            x !== s[h] && (s[h] = x, f = !0);
          else {
            const g = je(h);
            r[g] = _r(
              l,
              a,
              g,
              x,
              e,
              !1
            );
          }
        else
          x !== s[h] && (s[h] = x, f = !0);
      }
    }
  } else {
    Ta(e, t, r, s) && (f = !0);
    let d;
    for (const p in a)
      (!t || // for camelCase
      !ne(t, p) && // it's possible the original props was passed in as kebab-case
      // and converted to camelCase (#955)
      ((d = en(p)) === p || !ne(t, d))) && (l ? n && // for camelCase
      (n[p] !== void 0 || // for kebab-case
      n[d] !== void 0) && (r[p] = _r(
        l,
        a,
        p,
        void 0,
        e,
        !0
      )) : delete r[p]);
    if (s !== a)
      for (const p in s)
        (!t || !ne(t, p)) && (delete s[p], f = !0);
  }
  f && $t(e.attrs, "set", "");
}
function Ta(e, t, n, o) {
  const [r, s] = e.propsOptions;
  let i = !1, a;
  if (t)
    for (let l in t) {
      if (Sn(l))
        continue;
      const f = t[l];
      let d;
      r && ne(r, d = je(l)) ? !s || !s.includes(d) ? n[d] = f : (a || (a = {}))[d] = f : Vo(e.emitsOptions, l) || (!(l in o) || f !== o[l]) && (o[l] = f, i = !0);
    }
  if (s) {
    const l = /* @__PURE__ */ ee(n), f = a || ue;
    for (let d = 0; d < s.length; d++) {
      const p = s[d];
      n[p] = _r(
        r,
        l,
        p,
        f[p],
        e,
        !ne(f, p)
      );
    }
  }
  return i;
}
function _r(e, t, n, o, r, s) {
  const i = e[n];
  if (i != null) {
    const a = ne(i, "default");
    if (a && o === void 0) {
      const l = i.default;
      if (i.type !== Function && !i.skipFactory && X(l)) {
        const { propsDefaults: f } = r;
        if (n in f)
          o = f[n];
        else {
          const d = Gn(r);
          o = f[n] = l.call(
            null,
            t
          ), d();
        }
      } else
        o = l;
      r.ce && r.ce._setProp(n, o);
    }
    i[
      0
      /* shouldCast */
    ] && (s && !a ? o = !1 : i[
      1
      /* shouldCastTrue */
    ] && (o === "" || o === en(n)) && (o = !0));
  }
  return o;
}
const lf = /* @__PURE__ */ new WeakMap();
function za(e, t, n = !1) {
  const o = n ? lf : t.propsCache, r = o.get(e);
  if (r)
    return r;
  const s = e.props, i = {}, a = [];
  let l = !1;
  if (!X(e)) {
    const d = (p) => {
      l = !0;
      const [h, x] = za(p, t, !0);
      Ce(i, h), x && a.push(...x);
    };
    !n && t.mixins.length && t.mixins.forEach(d), e.extends && d(e.extends), e.mixins && e.mixins.forEach(d);
  }
  if (!s && !l)
    return le(e) && o.set(e, Yt), Yt;
  if (Y(s))
    for (let d = 0; d < s.length; d++) {
      const p = je(s[d]);
      Hs(p) && (i[p] = ue);
    }
  else if (s)
    for (const d in s) {
      const p = je(d);
      if (Hs(p)) {
        const h = s[d], x = i[p] = Y(h) || X(h) ? { type: h } : Ce({}, h), g = x.type;
        let y = !1, w = !0;
        if (Y(g))
          for (let k = 0; k < g.length; ++k) {
            const P = g[k], L = X(P) && P.name;
            if (L === "Boolean") {
              y = !0;
              break;
            } else L === "String" && (w = !1);
          }
        else
          y = X(g) && g.name === "Boolean";
        x[
          0
          /* shouldCast */
        ] = y, x[
          1
          /* shouldCastTrue */
        ] = w, (y || ne(x, "default")) && a.push(p);
      }
    }
  const f = [i, a];
  return le(e) && o.set(e, f), f;
}
function Hs(e) {
  return e[0] !== "$" && !Sn(e);
}
const fs = (e) => e === "_" || e === "_ctx" || e === "$stable", ds = (e) => Y(e) ? e.map(dt) : [dt(e)], cf = (e, t, n) => {
  if (t._n)
    return t;
  const o = $c((...r) => ds(t(...r)), n);
  return o._c = !1, o;
}, Na = (e, t, n) => {
  const o = e._ctx;
  for (const r in e) {
    if (fs(r)) continue;
    const s = e[r];
    if (X(s))
      t[r] = cf(r, s, o);
    else if (s != null) {
      const i = ds(s);
      t[r] = () => i;
    }
  }
}, Ia = (e, t) => {
  const n = ds(t);
  e.slots.default = () => n;
}, Oa = (e, t, n) => {
  for (const o in t)
    (n || !fs(o)) && (e[o] = t[o]);
}, ff = (e, t, n) => {
  const o = e.slots = Aa();
  if (e.vnode.shapeFlag & 32) {
    const r = t._;
    r ? (Oa(o, t, n), n && Fi(o, "_", r, !0)) : Na(t, o);
  } else t && Ia(e, t);
}, df = (e, t, n) => {
  const { vnode: o, slots: r } = e;
  let s = !0, i = ue;
  if (o.shapeFlag & 32) {
    const a = t._;
    a ? n && a === 1 ? s = !1 : Oa(r, t, n) : (s = !t.$stable, Na(t, r)), i = t;
  } else t && (Ia(e, t), i = { default: 1 });
  if (s)
    for (const a in r)
      !fs(a) && i[a] == null && delete r[a];
}, Oe = mf;
function pf(e) {
  return uf(e);
}
function uf(e, t) {
  const n = Po();
  n.__VUE__ = !0;
  const {
    insert: o,
    remove: r,
    patchProp: s,
    createElement: i,
    createText: a,
    createComment: l,
    setText: f,
    setElementText: d,
    parentNode: p,
    nextSibling: h,
    setScopeId: x = ht,
    insertStaticContent: g
  } = e, y = (u, m, _, M = null, S = null, A = null, I = void 0, z = null, T = !!m.dynamicChildren) => {
    if (u === m)
      return;
    u && !wn(u, m) && (M = N(u), Be(u, S, A, !0), u = null), m.patchFlag === -2 && (T = !1, m.dynamicChildren = null), m.dynamicChildren && u && u.dynamicChildren && u.dynamicChildren.hasOnce && (m.dynamicChildren === Yt && (m.dynamicChildren = []), m.dynamicChildren.hasOnce = !0);
    const { type: E, ref: B, shapeFlag: R } = m;
    switch (E) {
      case Uo:
        w(u, m, _, M);
        break;
      case rt:
        k(u, m, _, M);
        break;
      case In:
        u == null && P(m, _, M, I);
        break;
      case U:
        re(
          u,
          m,
          _,
          M,
          S,
          A,
          I,
          z,
          T
        );
        break;
      default:
        R & 1 ? Z(
          u,
          m,
          _,
          M,
          S,
          A,
          I,
          z,
          T
        ) : R & 6 ? Fe(
          u,
          m,
          _,
          M,
          S,
          A,
          I,
          z,
          T
        ) : (R & 64 || R & 128) && E.process(
          u,
          m,
          _,
          M,
          S,
          A,
          I,
          z,
          T,
          Ee
        );
    }
    B != null && S ? Mn(B, u && u.ref, A, m || u, !m) : B == null && u && u.ref != null && Mn(u.ref, null, A, u, !0);
  }, w = (u, m, _, M) => {
    if (u == null)
      o(
        m.el = a(m.children),
        _,
        M
      );
    else {
      const S = m.el = u.el;
      m.children !== u.children && f(S, m.children);
    }
  }, k = (u, m, _, M) => {
    u == null ? o(
      m.el = l(m.children || ""),
      _,
      M
    ) : m.el = u.el;
  }, P = (u, m, _, M) => {
    [u.el, u.anchor] = g(
      u.children,
      m,
      _,
      M,
      u.el,
      u.anchor
    );
  }, L = ({ el: u, anchor: m }, _, M) => {
    let S;
    for (; u && u !== m; )
      S = h(u), o(u, _, M), u = S;
    o(m, _, M);
  }, K = ({ el: u, anchor: m }) => {
    let _;
    for (; u && u !== m; )
      _ = h(u), r(u), u = _;
    r(m);
  }, Z = (u, m, _, M, S, A, I, z, T) => {
    if (m.type === "svg" ? I = "svg" : m.type === "math" && (I = "mathml"), u == null)
      H(
        m,
        _,
        M,
        S,
        A,
        I,
        z,
        T
      );
    else {
      const E = u.el && u.el._isVueCE ? u.el : null;
      try {
        E && E._beginPatch(), me(
          u,
          m,
          S,
          A,
          I,
          z,
          T
        );
      } finally {
        E && E._endPatch();
      }
    }
  }, H = (u, m, _, M, S, A, I, z) => {
    let T, E;
    const { props: B, shapeFlag: R, transition: V, dirs: G } = u;
    if (T = u.el = i(
      u.type,
      A,
      B && B.is,
      B
    ), R & 8 ? d(T, u.children) : R & 16 && W(
      u.children,
      T,
      null,
      M,
      S,
      rr(u, A),
      I,
      z
    ), G && Lt(u, null, M, "created"), D(T, u, u.scopeId, I, M), B) {
      for (const de in B)
        de !== "value" && !Sn(de) && s(T, de, null, B[de], A, M);
      "value" in B && s(T, "value", null, B.value, A), (E = B.onVnodeBeforeMount) && lt(E, M, u);
    }
    G && Lt(u, null, M, "beforeMount");
    const te = hf(S, V);
    te ? V.beforeEnter(T) : V && !V.persisted && (T[xf] = !0), o(T, m, _), ((E = B && B.onVnodeMounted) || te || G) && Oe(() => {
      try {
        E && lt(E, M, u), te && V.enter(T), G && Lt(u, null, M, "mounted");
      } finally {
      }
    }, S);
  }, D = (u, m, _, M, S) => {
    if (_ && x(u, _), M)
      for (let A = 0; A < M.length; A++)
        x(u, M[A]);
    if (S) {
      let A = S.subTree;
      if (m === A || ja(A.type) && (A.ssContent === m || A.ssFallback === m)) {
        const I = S.vnode;
        D(
          u,
          I,
          I.scopeId,
          I.slotScopeIds,
          S.parent
        );
      }
    }
  }, W = (u, m, _, M, S, A, I, z, T = 0) => {
    for (let E = T; E < u.length; E++) {
      const B = u[E] = z ? pt(u[E]) : dt(u[E]);
      y(
        null,
        B,
        m,
        _,
        M,
        S,
        A,
        I,
        z
      );
    }
  }, me = (u, m, _, M, S, A, I) => {
    const z = m.el = u.el;
    let { patchFlag: T, dynamicChildren: E, dirs: B } = m;
    T |= u.patchFlag & 16;
    const R = u.props || ue, V = m.props || ue;
    let G;
    if (_ && Ht(_, !1), (G = V.onVnodeBeforeUpdate) && lt(G, _, m, u), B && Lt(m, u, _, "beforeUpdate"), _ && Ht(_, !0), // #6385 the old vnode may be a user-wrapped non-isomorphic block
    // Force full diff when block metadata is unstable.
    E && (!u.dynamicChildren || u.dynamicChildren.length !== E.length) && (T = 0, I = !1, E = null), (R.innerHTML && V.innerHTML == null || R.textContent && V.textContent == null) && d(z, ""), E ? oe(
      u.dynamicChildren,
      E,
      z,
      _,
      M,
      rr(m, S),
      A
    ) : I || ce(
      u,
      m,
      z,
      null,
      _,
      M,
      rr(m, S),
      A,
      !1
    ), T > 0) {
      if (T & 16)
        q(z, R, V, _, S);
      else if (T & 2 && R.class !== V.class && s(z, "class", null, V.class, S), T & 4 && s(z, "style", R.style, V.style, S), T & 8) {
        const te = m.dynamicProps;
        for (let de = 0; de < te.length; de++) {
          const fe = te[de], ke = R[fe], Ae = V[fe];
          (Ae !== ke || fe === "value") && s(z, fe, ke, Ae, S, _);
        }
      }
      T & 1 && u.children !== m.children && d(z, m.children);
    } else !I && E == null && q(z, R, V, _, S);
    ((G = V.onVnodeUpdated) || B) && Oe(() => {
      G && lt(G, _, m, u), B && Lt(m, u, _, "updated");
    }, M);
  }, oe = (u, m, _, M, S, A, I) => {
    for (let z = 0; z < m.length; z++) {
      const T = u[z], E = m[z], B = T.el || Nn(T), R = (
        // oldVNode may be an errored async setup() component inside Suspense
        // which will not have a mounted element
        B && // - In the case of a Fragment, we need to provide the actual parent
        // of the Fragment itself so it can move its children.
        (T.type === U || // - In the case of different nodes, there is going to be a replacement
        // which also requires the correct parent container
        !wn(T, E) || // - In the case of a component, it could contain anything.
        T.shapeFlag & 198) ? p(B) : (
          // In other cases, the parent container is not actually used so we
          // just pass the block element here to avoid a DOM parentNode call.
          _
        )
      );
      y(
        T,
        E,
        R,
        null,
        M,
        S,
        A,
        I,
        !0
      );
    }
  }, q = (u, m, _, M, S) => {
    if (m !== _) {
      if (m !== ue)
        for (const A in m)
          !Sn(A) && !(A in _) && s(
            u,
            A,
            m[A],
            null,
            S,
            M
          );
      for (const A in _) {
        if (Sn(A)) continue;
        const I = _[A], z = m[A];
        I !== z && A !== "value" && s(u, A, z, I, S, M);
      }
      "value" in _ && s(u, "value", m.value, _.value, S);
    }
  }, re = (u, m, _, M, S, A, I, z, T) => {
    const E = m.el = u ? u.el : a(""), B = m.anchor = u ? u.anchor : a("");
    let { patchFlag: R, dynamicChildren: V, slotScopeIds: G } = m;
    G && (z = z ? z.concat(G) : G), u == null ? (o(E, _, M), o(B, _, M), W(
      // #10007
      // such fragment like `<></>` will be compiled into
      // a fragment which doesn't have a children.
      // In this case fallback to an empty array
      m.children || [],
      _,
      B,
      S,
      A,
      I,
      z,
      T
    )) : R > 0 && R & 64 && V && // #2715 the previous fragment could've been a BAILed one as a result
    // of renderSlot() with no valid children
    u.dynamicChildren && u.dynamicChildren.length === V.length ? (oe(
      u.dynamicChildren,
      V,
      _,
      S,
      A,
      I,
      z
    ), // #2080 if the stable fragment has a key, it's a <template v-for> that may
    //  get moved around. Make sure all root level vnodes inherit el.
    // #2134 or if it's a component root, it may also get moved around
    // as the component is being moved.
    (m.key != null || S && m === S.subTree) && Ra(
      u,
      m,
      !0
      /* shallow */
    )) : ce(
      u,
      m,
      _,
      B,
      S,
      A,
      I,
      z,
      T
    );
  }, Fe = (u, m, _, M, S, A, I, z, T) => {
    m.slotScopeIds = z, u == null ? m.shapeFlag & 512 ? S.ctx.activate(
      m,
      _,
      M,
      I,
      T
    ) : Mt(
      m,
      _,
      M,
      S,
      A,
      I,
      T
    ) : Ft(u, m, T);
  }, Mt = (u, m, _, M, S, A, I) => {
    const z = u.component = kf(
      u,
      M,
      S
    );
    if (cs(u) && (z.ctx.renderer = Ee), Sf(z, !1, I), z.asyncDep) {
      if (S && S.registerDep(
        z,
        we,
        I,
        A
      ), !u.el) {
        const T = z.subTree = _e(rt);
        k(null, T, m, _), u.placeholder = T.el;
      }
    } else
      we(
        z,
        u,
        m,
        _,
        S,
        A,
        I
      );
  }, Ft = (u, m, _) => {
    const M = m.component = u.component;
    if (of(u, m, _))
      if (M.asyncDep && !M.asyncResolved) {
        m.el = u.el, m.placeholder = u.placeholder, se(M, m, _);
        return;
      } else
        M.next = m, M.update();
    else
      m.el = u.el, m.placeholder = u.placeholder, M.vnode = m;
  }, we = (u, m, _, M, S, A, I) => {
    const z = () => {
      if (u.isMounted) {
        let { next: R, bu: V, u: G, parent: te, vnode: de } = u;
        {
          const it = Da(u);
          if (it) {
            R && (R.el = de.el, se(u, R, I)), it.asyncDep.then(() => {
              const vt = () => {
                u.job.flags & 8 || (S && S.pendingBranch ? Oe(vt, S) : E());
              };
              vt.flags = 48, Oe(vt, S);
            });
            return;
          }
        }
        let fe = R, ke;
        Ht(u, !1), R ? (R.el = de.el, se(u, R, I)) : R = de, V && io(V), (ke = R.props && R.props.onVnodeBeforeUpdate) && lt(ke, te, R, de), Ht(u, !0);
        const Ae = Fs(u), Ze = u.subTree;
        u.subTree = Ae, y(
          Ze,
          Ae,
          // parent may have changed if it's in a teleport. a root that is a
          // pending async component only has its placeholder comment
          p(
            Ze.el || Nn(Ze)
          ),
          // anchor may have changed if it's in a fragment
          N(Ze),
          u,
          S,
          A
        ), R.el = Ae.el, fe === null && rf(u, Ae.el), G && Oe(G, S), (ke = R.props && R.props.onVnodeUpdated) && Oe(
          () => lt(ke, te, R, de),
          S
        );
      } else {
        let R;
        const { el: V, props: G } = m, { bm: te, m: de, parent: fe, root: ke, type: Ae } = u, Ze = Tn(m);
        Ht(u, !1), te && io(te), !Ze && (R = G && G.onVnodeBeforeMount) && lt(R, fe, m), Ht(u, !0);
        {
          ke.ce && ke.ce._hasShadowRoot() && ke.ce._injectChildStyle(
            Ae,
            u.parent ? u.parent.type : void 0
          );
          const it = u.subTree = Fs(u);
          y(
            null,
            it,
            _,
            M,
            u,
            S,
            A
          ), m.el = it.el;
        }
        if (de && Oe(de, S), !Ze && (R = G && G.onVnodeMounted)) {
          const it = m;
          Oe(
            () => lt(R, fe, it),
            S
          );
        }
        (m.shapeFlag & 256 || fe && Tn(fe.vnode) && fe.vnode.shapeFlag & 256) && u.a && Oe(u.a, S), u.isMounted = !0, m = _ = M = null;
      }
    };
    u.scope.on();
    const T = u.effect = new Yi(z);
    u.scope.off();
    const E = u.update = T.run.bind(T), B = u.job = T.runIfDirty.bind(T);
    B.i = u, B.id = u.uid, T.scheduler = () => ls(B), Ht(u, !0), E();
  }, se = (u, m, _) => {
    m.component = u;
    const M = u.vnode.props;
    u.vnode = m, u.next = null, af(u, m.props, M, _), df(u, m.children, _), mt(), fa(u), yt();
  }, ce = (u, m, _, M, S, A, I, z, T = !1) => {
    const E = u && u.children, B = u ? u.shapeFlag : 0, R = m.children, { patchFlag: V, shapeFlag: G } = m;
    if (V > 0) {
      if (V & 128) {
        st(
          E,
          R,
          _,
          M,
          S,
          A,
          I,
          z,
          T
        );
        return;
      } else if (V & 256) {
        bt(
          E,
          R,
          _,
          M,
          S,
          A,
          I,
          z,
          T
        );
        return;
      }
    }
    G & 8 ? (B & 16 && O(E, S, A), R !== E && d(_, R)) : B & 16 ? G & 16 ? st(
      E,
      R,
      _,
      M,
      S,
      A,
      I,
      z,
      T
    ) : O(E, S, A, !0) : (B & 8 && d(_, ""), G & 16 && W(
      R,
      _,
      M,
      S,
      A,
      I,
      z,
      T
    ));
  }, bt = (u, m, _, M, S, A, I, z, T) => {
    u = u || Yt, m = m || Yt;
    const E = u.length, B = m.length, R = Math.min(E, B);
    let V;
    for (V = 0; V < R; V++) {
      const G = m[V] = T ? pt(m[V]) : dt(m[V]);
      y(
        u[V],
        G,
        _,
        null,
        S,
        A,
        I,
        z,
        T
      );
    }
    E > B ? O(
      u,
      S,
      A,
      !0,
      !1,
      R
    ) : W(
      m,
      _,
      M,
      S,
      A,
      I,
      z,
      T,
      R
    );
  }, st = (u, m, _, M, S, A, I, z, T) => {
    let E = 0;
    const B = m.length;
    let R = u.length - 1, V = B - 1;
    for (; E <= R && E <= V; ) {
      const G = u[E], te = m[E] = T ? pt(m[E]) : dt(m[E]);
      if (wn(G, te))
        y(
          G,
          te,
          _,
          null,
          S,
          A,
          I,
          z,
          T
        );
      else
        break;
      E++;
    }
    for (; E <= R && E <= V; ) {
      const G = u[R], te = m[V] = T ? pt(m[V]) : dt(m[V]);
      if (wn(G, te))
        y(
          G,
          te,
          _,
          null,
          S,
          A,
          I,
          z,
          T
        );
      else
        break;
      R--, V--;
    }
    if (E > R) {
      if (E <= V) {
        const G = V + 1, te = G < B ? m[G].el : M;
        for (; E <= V; )
          y(
            null,
            m[E] = T ? pt(m[E]) : dt(m[E]),
            _,
            te,
            S,
            A,
            I,
            z,
            T
          ), E++;
      }
    } else if (E > V)
      for (; E <= R; )
        Be(u[E], S, A, !0), E++;
    else {
      const G = E, te = E, de = /* @__PURE__ */ new Map();
      for (E = te; E <= V; E++) {
        const Ve = m[E] = T ? pt(m[E]) : dt(m[E]);
        Ve.key != null && de.set(Ve.key, E);
      }
      let fe, ke = 0;
      const Ae = V - te + 1;
      let Ze = !1, it = 0;
      const vt = new Array(Ae);
      for (E = 0; E < Ae; E++) vt[E] = 0;
      for (E = G; E <= R; E++) {
        const Ve = u[E];
        if (ke >= Ae) {
          Be(Ve, S, A, !0);
          continue;
        }
        let at;
        if (Ve.key != null)
          at = de.get(Ve.key);
        else
          for (fe = te; fe <= V; fe++)
            if (vt[fe - te] === 0 && wn(Ve, m[fe])) {
              at = fe;
              break;
            }
        at === void 0 ? Be(Ve, S, A, !0) : (vt[at - te] = E + 1, at >= it ? it = at : Ze = !0, y(
          Ve,
          m[at],
          _,
          null,
          S,
          A,
          I,
          z,
          T
        ), ke++);
      }
      const ws = Ze ? gf(vt) : Yt;
      for (fe = ws.length - 1, E = Ae - 1; E >= 0; E--) {
        const Ve = te + E, at = m[Ve], _s = m[Ve + 1], ks = Ve + 1 < B ? (
          // #13559, #14173 fallback to el placeholder for unresolved async component
          _s.el || Nn(_s)
        ) : M;
        vt[E] === 0 ? y(
          null,
          at,
          _,
          ks,
          S,
          A,
          I,
          z,
          T
        ) : Ze && (fe < 0 || E !== ws[fe] ? He(at, _, ks, 2) : fe--);
      }
    }
  }, He = (u, m, _, M, S = null) => {
    const { el: A, type: I, transition: z, children: T, shapeFlag: E } = u;
    if (E & 6) {
      He(u.component.subTree, m, _, M);
      return;
    }
    if (E & 128) {
      u.suspense.move(m, _, M);
      return;
    }
    if (E & 64) {
      I.move(u, m, _, Ee);
      return;
    }
    if (I === U) {
      o(A, m, _);
      for (let R = 0; R < T.length; R++)
        He(T[R], m, _, M);
      o(u.anchor, m, _);
      return;
    }
    if (I === In) {
      L(u, m, _);
      return;
    }
    if (M !== 2 && E & 1 && z)
      if (M === 0)
        z.persisted && !A[nr] ? o(A, m, _) : (z.beforeEnter(A), o(A, m, _), Oe(() => z.enter(A), S));
      else {
        const { leave: R, delayLeave: V, afterLeave: G } = z, te = () => {
          u.ctx.isUnmounted ? r(A) : o(A, m, _);
        }, de = () => {
          const fe = A._isLeaving || !!A[nr];
          A._isLeaving && A[nr](
            !0
            /* cancelled */
          ), z.persisted && !fe ? te() : R(A, () => {
            te(), G && G();
          });
        };
        V ? V(A, te, de) : de();
      }
    else
      o(A, m, _);
  }, Be = (u, m, _, M = !1, S = !1) => {
    const {
      type: A,
      props: I,
      ref: z,
      children: T,
      dynamicChildren: E,
      shapeFlag: B,
      patchFlag: R,
      dirs: V,
      cacheIndex: G,
      memo: te
    } = u;
    if ((R === -2 || E && E.hasOnce) && (S = !1), z != null && (mt(), Mn(z, null, _, u, !0), yt()), G != null && (!u.ctx || u.ctx === m) && (m.renderCache[G] = void 0), B & 256 && m.ctx.deactivate(u))
      return;
    const de = B & 1 && V, fe = !Tn(u);
    let ke;
    if (fe && (ke = I && I.onVnodeBeforeUnmount) && lt(ke, m, u), B & 6)
      j(u.component, _, M);
    else {
      if (B & 128) {
        u.suspense.unmount(_, M);
        return;
      }
      de && Lt(u, null, m, "beforeUnmount"), B & 64 ? u.type.remove(
        u,
        m,
        _,
        Ee,
        M
      ) : E && // #5154
      // when v-once is used inside a block, setBlockTracking(-1) marks the
      // parent block with hasOnce: true
      // so that it doesn't take the fast path during unmount - otherwise
      // components nested in v-once are never unmounted.
      !E.hasOnce && // #1153: fast path should not be taken for non-stable (v-for) fragments
      (A !== U || R > 0 && R & 64) ? O(
        E,
        m,
        _,
        !1,
        !0
      ) : (A === U && R & 384 || !S && B & 16) && O(T, m, _), M && Jn(u);
    }
    const Ae = te != null && G == null;
    (fe && (ke = I && I.onVnodeUnmounted) || de || Ae) && Oe(() => {
      ke && lt(ke, m, u), de && Lt(u, null, m, "unmounted"), Ae && (u.el = null);
    }, _);
  }, Jn = (u) => {
    const { type: m, el: _, anchor: M, transition: S } = u, A = m === U;
    if (A && !S) {
      Xn(_, M);
      return;
    }
    if (m === In) {
      K(u), S && !S.persisted && S.afterLeave && S.afterLeave();
      return;
    }
    const I = A ? yr(u) : u, z = () => {
      A ? p(_) && Xn(_, M) : r(_), S && !S.persisted && S.afterLeave && S.afterLeave();
    };
    if (I && I.shapeFlag & 1 && S && !S.persisted) {
      const { leave: T, delayLeave: E } = S, B = I.el, R = () => T(B, z);
      E ? E(B, z, R) : R();
    } else
      z();
  }, Xn = (u, m) => {
    let _;
    for (; u !== m; )
      _ = h(u), r(u), u = _;
    r(m);
  }, j = (u, m, _) => {
    const { bum: M, scope: S, job: A, subTree: I, um: z, m: T, a: E } = u;
    Bs(T), Bs(E), M && io(M), S.stop(), A ? (A.flags |= 8, Be(I, u, m, _)) : I && (I.transition = u.vnode.transition, Be(I, u, m, _)), z && Oe(z, m);
    const B = () => {
      u.isUnmounted = !0;
    };
    B.flags = 16, Oe(B, m);
  }, O = (u, m, _, M = !1, S = !1, A = 0) => {
    for (let I = A; I < u.length; I++)
      Be(u[I], m, _, M, S);
  }, N = (u) => {
    if (u.shapeFlag & 6)
      return N(u.component.subTree);
    if (u.shapeFlag & 128)
      return u.suspense.next();
    const m = h(u.anchor || u.el), _ = m && m[Mc];
    return _ ? h(_) : m;
  }, Q = (u, m, _) => {
    const M = u && m._vnode ? void 0 : u && u.component ? u.component.uid : _f();
    kc(() => {
      u == null ? m._vnode && Be(m._vnode, null, null, !0) : y(
        m._vnode || null,
        u,
        m,
        null,
        null,
        null,
        _
      ), m._vnode = u;
    }, M);
  }, Ee = {
    p: y,
    um: Be,
    m: He,
    r: Jn,
    mt: Mt,
    mc: W,
    pc: ce,
    pbc: oe,
    n: N,
    o: e
  };
  return {
    render: Q,
    hydrate: void 0,
    createApp: Xc(Q)
  };
}
function rr({ type: e, props: t }, n) {
  return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Ht({ effect: e, job: t }, n) {
  n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function hf(e, t) {
  return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Ra(e, t, n = !1) {
  const o = e.children, r = t.children;
  if (Y(o) && Y(r))
    for (let s = 0; s < o.length; s++) {
      const i = o[s];
      let a = r[s];
      a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = r[s] = pt(r[s]), a.el = i.el), !n && a.patchFlag !== -2 && Ra(i, a)), a.type === Uo && (a.patchFlag === -1 && (a = r[s] = pt(a)), a.el = i.el), a.type === In && (a = r[s] = pt(a), a.el = i.el, a.anchor = i.anchor), a.type === rt && !a.el && (a.el = i.el);
    }
}
function gf(e) {
  const t = e.slice(), n = [0];
  let o, r, s, i, a;
  const l = e.length;
  for (o = 0; o < l; o++) {
    const f = e[o];
    if (f !== 0) {
      if (r = n[n.length - 1], e[r] < f) {
        t[o] = r, n.push(o);
        continue;
      }
      for (s = 0, i = n.length - 1; s < i; )
        a = s + i >> 1, e[n[a]] < f ? s = a + 1 : i = a;
      f < e[n[s]] && (s > 0 && (t[o] = n[s - 1]), n[s] = o);
    }
  }
  for (s = n.length, i = n[s - 1]; s-- > 0; )
    n[s] = i, i = t[i];
  return n;
}
function Da(e) {
  const t = e.subTree.component;
  if (t)
    return t.asyncDep && !t.asyncResolved ? t : Da(t);
}
function Bs(e) {
  if (e)
    for (let t = 0; t < e.length; t++)
      e[t].flags |= 8;
}
function Nn(e) {
  if (e.placeholder)
    return e.placeholder;
  const t = e.component;
  if (t)
    return Nn(t.subTree);
  const n = e.suspense;
  return n && n.activeBranch ? Nn(n.activeBranch) : null;
}
const ja = (e) => e.__isSuspense, xf = /* @__PURE__ */ Symbol("_deferredEnter");
function mf(e, t) {
  t && t.pendingBranch ? Y(e) ? t.effects.push(...e) : t.effects.push(e) : _c(e);
}
const U = /* @__PURE__ */ Symbol.for("v-fgt"), Uo = /* @__PURE__ */ Symbol.for("v-txt"), rt = /* @__PURE__ */ Symbol.for("v-cmt"), In = /* @__PURE__ */ Symbol.for("v-stc"), Xt = [];
let Ye = null;
function b(e = !1) {
  Xt.push(Ye = e ? null : []);
}
function Pa() {
  Xt.pop(), Ye = Xt[Xt.length - 1] || null;
}
let Hn = 1;
function _o(e, t = !1) {
  Hn += e, e < 0 && Ye && t && (Ye.hasOnce = !0);
}
function Fa(e) {
  return e.dynamicChildren = Hn > 0 ? Ye || Yt : null, Pa(), Hn > 0 && Ye && Ye.push(e), e;
}
function v(e, t, n, o, r, s) {
  return Fa(
    c(
      e,
      t,
      n,
      o,
      r,
      s,
      !0
    )
  );
}
function Dt(e, t, n, o, r) {
  return Fa(
    _e(
      e,
      t,
      n,
      o,
      r,
      !0
    )
  );
}
function Bn(e) {
  return e ? e.__v_isVNode === !0 : !1;
}
function wn(e, t) {
  return e.type === t.type && e.key === t.key;
}
const La = ({ key: e }) => e ?? null, lo = ({
  ref: e,
  ref_key: t,
  ref_for: n
}) => (typeof e == "number" && (e = "" + e), e != null ? ve(e) || /* @__PURE__ */ ze(e) || X(e) ? { i: qe, r: e, k: t, f: !!n } : e : null);
function c(e, t = null, n = null, o = 0, r = null, s = e === U ? 0 : 1, i = !1, a = !1) {
  const l = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e,
    props: t,
    key: t && La(t),
    ref: t && lo(t),
    scopeId: ua,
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
    shapeFlag: s,
    patchFlag: o,
    dynamicProps: r,
    dynamicChildren: null,
    appContext: null,
    ctx: qe
  };
  return a ? (ko(l, n), s & 128 && e.normalize(l)) : n && (l.shapeFlag |= ve(n) ? 8 : 16), Hn > 0 && // avoid a block node from tracking itself
  !i && // has current parent block
  Ye && // presence of a patch flag indicates this node needs patching on updates.
  // component nodes also should always be patched, because even if the
  // component doesn't need to update, it needs to persist the instance on to
  // the next vnode so that it can be properly unmounted later.
  (l.patchFlag > 0 || s & 6) && // the EVENTS flag is only for hydration and if it is the only flag, the
  // vnode should not be considered dynamic due to handler caching.
  l.patchFlag !== 32 && Ye.push(l), l;
}
const _e = yf;
function yf(e, t = null, n = null, o = 0, r = null, s = !1) {
  if ((!e || e === va) && (e = rt), Bn(e)) {
    const a = pn(
      e,
      t,
      !0
      /* mergeRef: true */
    );
    if (n && ko(a, n), Hn > 0 && !s && Ye) {
      const l = a.shapeFlag & 6 ? Ye.indexOf(e) : -1;
      l > -1 ? Ye[l] = a : Ye.push(a);
    }
    return a.patchFlag = -2, a;
  }
  if (Tf(e) && (e = e.__vccOpts), t) {
    t = bf(t);
    let { class: a, style: l } = t;
    a && !ve(a) && (t.class = Se(a)), le(l) && (/* @__PURE__ */ as(l) && !Y(l) && (l = Ce({}, l)), t.style = ye(l));
  }
  const i = ve(e) ? 1 : ja(e) ? 128 : Ho(e) ? 64 : le(e) ? 4 : X(e) ? 2 : 0;
  return c(
    e,
    t,
    n,
    o,
    r,
    i,
    s,
    !0
  );
}
function bf(e) {
  return e ? /* @__PURE__ */ as(e) ? Ce({}, e) : Ma(e) ? Ce({}, e[Ua] || e) : e : null;
}
function pn(e, t, n = !1, o = !1) {
  const { props: r, ref: s, patchFlag: i, children: a, transition: l } = e, f = t ? vf(r || {}, t) : r, d = {
    __v_isVNode: !0,
    __v_skip: !0,
    type: e.type,
    props: f,
    key: f && La(f),
    ref: t && t.ref ? (
      // #2078 in the case of <component :is="vnode" ref="extra"/>
      // if the vnode itself already has a ref, cloneVNode will need to merge
      // the refs so the single vnode can be set on multiple refs
      n && s ? Y(s) ? s.concat(lo(t)) : [s, lo(t)] : lo(t)
    ) : s,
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
    patchFlag: t && e.type !== U ? i === -1 ? 16 : i | 16 : i,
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
    ssContent: e.ssContent && pn(e.ssContent),
    ssFallback: e.ssFallback && pn(e.ssFallback),
    placeholder: e.placeholder,
    el: e.el,
    anchor: e.anchor,
    ctx: e.ctx,
    ce: e.ce,
    cacheIndex: e.cacheIndex
  };
  return l && o && An(
    d,
    l.clone(d)
  ), d;
}
function gt(e = " ", t = 0) {
  return _e(Uo, null, e, t);
}
function Le(e, t) {
  const n = _e(In, null, e);
  return n.staticCount = t, n;
}
function J(e = "", t = !1) {
  return t ? (b(), Dt(rt, null, e)) : _e(rt, null, e);
}
function dt(e) {
  return e == null || typeof e == "boolean" ? _e(rt) : Y(e) ? _e(
    U,
    null,
    // #3666, avoid reference pollution when reusing vnode
    e.slice()
  ) : Bn(e) ? pt(e) : _e(Uo, null, String(e));
}
function pt(e) {
  return e.el === null && e.patchFlag !== -1 || e.memo ? e : pn(e);
}
function ko(e, t) {
  let n = 0;
  const { shapeFlag: o } = e;
  if (t == null)
    t = null;
  else if (Y(t))
    n = 16;
  else if (typeof t == "object")
    if (o & 65) {
      const r = t.default;
      r && (r._c && (r._d = !1), ko(e, r()), r._c && (r._d = !0));
      return;
    } else {
      n = 32;
      const r = t._;
      !r && !Ma(t) ? t._ctx = qe : r === 3 && qe && (qe.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
    }
  else if (X(t)) {
    if (o & 65) {
      ko(e, { default: t });
      return;
    }
    t = { default: t, _ctx: qe }, n = 32;
  } else
    t = String(t), o & 64 ? (n = 16, t = [gt(t)]) : n = 8;
  e.children = t, e.shapeFlag |= n;
}
function vf(...e) {
  const t = {};
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    for (const r in o)
      if (r === "class")
        t.class !== o.class && (t.class = Se([t.class, o.class]));
      else if (r === "style")
        t.style = ye([t.style, o.style]);
      else if (Oo(r)) {
        const s = t[r], i = o[r];
        i && s !== i && !(Y(s) && s.includes(i)) ? t[r] = s ? [].concat(s, i) : i : i == null && s == null && // mergeProps({ 'onUpdate:modelValue': undefined }) should not retain
        // the model listener.
        !Ro(r) && (t[r] = i);
      } else r !== "" && (t[r] = o[r]);
  }
  return t;
}
function lt(e, t, n, o = null) {
  ot(e, t, 7, [
    n,
    o
  ]);
}
const wf = /* @__PURE__ */ ka();
let Ha = 0;
function _f() {
  return Ha;
}
function kf(e, t, n) {
  const o = e.type, r = (t ? t.appContext : e.appContext) || wf, s = {
    uid: Ha++,
    vnode: e,
    type: o,
    parent: t,
    appContext: r,
    root: null,
    // to be immediately set
    next: null,
    subTree: null,
    // will be set synchronously right after creation
    effect: null,
    update: null,
    // will be set synchronously right after creation
    job: null,
    scope: new Ui(
      !0
      /* detached */
    ),
    render: null,
    proxy: null,
    exposed: null,
    exposeProxy: null,
    withProxy: null,
    provides: t ? t.provides : Object.create(r.provides),
    ids: t ? t.ids : ["", 0, 0],
    accessCache: null,
    renderCache: [],
    // local resolved assets
    components: null,
    directives: null,
    // resolved props and emits options
    propsOptions: za(o, r),
    emitsOptions: $a(o, r),
    // emit
    emit: null,
    // to be set immediately
    emitted: null,
    // props default value
    propsDefaults: ue,
    // inheritAttrs
    inheritAttrs: o.inheritAttrs,
    // state
    ctx: ue,
    data: ue,
    props: ue,
    attrs: ue,
    slots: ue,
    refs: ue,
    setupState: ue,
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
  return s.ctx = { _: s }, s.root = t ? t.root : s, s.emit = Zc.bind(null, s), e.ce && e.ce(s), s;
}
let Ne = null;
const $f = () => Ne || qe;
let $o, Vn;
{
  const e = Po(), t = (n, o) => {
    let r;
    return (r = e[n]) || (r = e[n] = []), r.push(o), (s) => {
      r.length > 1 ? r.forEach((i) => i(s)) : r[0](s);
    };
  };
  $o = t(
    "__VUE_INSTANCE_SETTERS__",
    (n) => Ne = n
  ), Vn = t(
    "__VUE_SSR_SETTERS__",
    (n) => Un = n
  );
}
const Gn = (e) => {
  const t = Ne;
  return $o(e), e.scope.on(), () => {
    e.scope.off(), $o(t);
  };
}, Vs = () => {
  Ne && Ne.scope.off(), $o(null);
};
function Ba(e) {
  return e.vnode.shapeFlag & 4;
}
let Un = !1;
function Sf(e, t = !1, n = !1) {
  t && Vn(t);
  const { props: o, children: r } = e.vnode, s = Ba(e);
  sf(e, o, s, t), ff(e, r, n || t);
  const i = s ? Cf(e, t) : void 0;
  return t && Vn(!1), i;
}
function Cf(e, t) {
  const n = e.type;
  e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Uc);
  const { setup: o } = n;
  if (o) {
    mt();
    const r = e.setupContext = o.length > 1 ? Af(e) : null, s = Gn(e), i = Kn(
      o,
      e,
      0,
      [
        e.props,
        r
      ]
    ), a = Di(i);
    if (yt(), s(), (a || e.sp) && !Tn(e) && ma(e), a) {
      if (i.then(Vs, Vs), t)
        return i.then((l) => {
          Vn(!0);
          try {
            Us(e, l, t);
          } finally {
            Vn(!1);
          }
        }).catch((l) => {
          Lo(l, e, 0, void 0, !0), e.ssrRender = (f, d) => d("<!---->");
        });
      e.asyncDep = i;
    } else
      Us(e, i);
  } else
    Va(e);
}
function Us(e, t, n) {
  X(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : le(t) && (e.setupState = aa(t)), Va(e);
}
function Va(e, t, n) {
  const o = e.type;
  e.render || (e.render = o.render || ht);
  {
    const r = Gn(e);
    mt();
    try {
      qc(e);
    } finally {
      yt(), r();
    }
  }
}
const Ua = /* @__PURE__ */ Symbol(), Ef = {
  get(e, t) {
    return Te(e, "get", ""), t === Ua ? e : e[t];
  }
};
function Af(e) {
  const t = (n) => {
    e.exposed = n || {};
  };
  return {
    attrs: new Proxy(e.attrs, Ef),
    slots: e.slots,
    emit: e.emit,
    expose: t
  };
}
function qo(e) {
  return e.exposed ? e.exposeProxy || (e.exposeProxy = new Proxy(aa(pc(e.exposed)), {
    get(t, n) {
      if (n in t)
        return t[n];
      if (n in zn)
        return zn[n](e);
    },
    has(t, n) {
      return n in t || n in zn;
    }
  })) : e.proxy;
}
function Mf(e, t = !0) {
  return X(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Tf(e) {
  return X(e) && "__vccOpts" in e;
}
const F = (e, t) => /* @__PURE__ */ mc(e, t, Un);
function zf(e, t, n) {
  try {
    _o(-1);
    const o = arguments.length;
    return o === 2 ? le(t) && !Y(t) ? Bn(t) ? _e(e, null, [t]) : _e(e, t) : _e(e, null, t) : (o > 3 ? n = Array.prototype.slice.call(arguments, 2) : o === 3 && Bn(n) && (n = [n]), _e(e, t, n));
  } finally {
    _o(1);
  }
}
const Nf = "3.5.48";
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
let kr;
const qs = typeof window < "u" && window.trustedTypes;
if (qs)
  try {
    kr = /* @__PURE__ */ qs.createPolicy("vue", {
      createHTML: (e) => e
    });
  } catch {
  }
const qa = kr ? (e) => kr.createHTML(e) : (e) => e, If = "http://www.w3.org/2000/svg", Of = "http://www.w3.org/1998/Math/MathML", _t = typeof document < "u" ? document : null, Ys = _t && /* @__PURE__ */ _t.createElement("template"), Rf = {
  insert: (e, t, n) => {
    t.insertBefore(e, n || null);
  },
  remove: (e) => {
    const t = e.parentNode;
    t && t.removeChild(e);
  },
  createElement: (e, t, n, o) => {
    const r = t === "svg" ? _t.createElementNS(If, e) : t === "mathml" ? _t.createElementNS(Of, e) : n ? _t.createElement(e, { is: n }) : _t.createElement(e);
    return e === "select" && o && o.multiple != null && r.setAttribute("multiple", o.multiple), r;
  },
  createText: (e) => _t.createTextNode(e),
  createComment: (e) => _t.createComment(e),
  setText: (e, t) => {
    e.nodeValue = t;
  },
  setElementText: (e, t) => {
    e.textContent = t;
  },
  parentNode: (e) => e.parentNode,
  nextSibling: (e) => e.nextSibling,
  querySelector: (e) => _t.querySelector(e),
  setScopeId(e, t) {
    e.setAttribute(t, "");
  },
  // __UNSAFE__
  // Reason: innerHTML.
  // Static content here can only come from compiled templates.
  // As long as the user only uses trusted templates, this is safe.
  insertStaticContent(e, t, n, o, r, s) {
    const i = n ? n.previousSibling : t.lastChild;
    if (r && (r === s || r.nextSibling))
      for (; t.insertBefore(r.cloneNode(!0), n), !(r === s || !(r = r.nextSibling)); )
        ;
    else {
      Ys.innerHTML = qa(
        o === "svg" ? `<svg>${e}</svg>` : o === "mathml" ? `<math>${e}</math>` : e
      );
      const a = Ys.content;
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
}, Df = /* @__PURE__ */ Symbol("_vtc");
function jf(e, t, n) {
  const o = e[Df];
  o && (t = (t ? [t, ...o] : [...o]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
const So = /* @__PURE__ */ Symbol("_vod"), Ya = /* @__PURE__ */ Symbol("_vsh"), Pf = {
  // used for prop mismatch check during hydration
  name: "show",
  beforeMount(e, { value: t }, n) {
    e[So] = Ff(e, n);
    const { transition: o } = n;
    o && t ? o.beforeEnter(e) : _n(e, t);
  },
  mounted(e, { value: t }, { transition: n }) {
    n && t && n.enter(e);
  },
  updated(e, { value: t, oldValue: n }, { transition: o }) {
    !t != !n && (o ? t ? (o.beforeEnter(e), _n(e, !0), o.enter(e)) : o.leave(e, () => {
      _n(e, !1);
    }) : _n(e, t));
  },
  beforeUnmount(e, { value: t }) {
    _n(e, t);
  }
};
function _n(e, t) {
  e.style.display = t ? e[So] : "none", e[Ya] = !t;
}
let to;
function Ff(e, { props: t }) {
  let n = e.style.display;
  const o = t && t.style;
  return n === "none" && o && (Ka(to || (to = document.createElement("div")), null, o), n = to.style.display, to.style.cssText = ""), n === "none" ? "" : n;
}
const Lf = /* @__PURE__ */ Symbol(""), Hf = /(?:^|;)\s*display\s*:/;
function Ka(e, t, n) {
  const o = e.style, r = ve(n);
  let s = !1;
  if (n && !r) {
    if (t)
      if (ve(t))
        for (const i of t.split(";")) {
          const a = i.slice(0, i.indexOf(":")).trim();
          n[a] == null && $n(o, a, "");
        }
      else
        for (const i in t)
          n[i] == null && $n(o, i, "");
    for (const i in n) {
      i === "display" && (s = !0);
      const a = n[i];
      a != null ? Vf(
        e,
        i,
        !ve(t) && t ? t[i] : void 0,
        a
      ) || $n(o, i, a) : $n(o, i, "");
    }
  } else if (r) {
    if (t !== n) {
      const i = o[Lf];
      i && (n += ";" + i), o.cssText = n, s = Hf.test(n);
    }
  } else t && e.removeAttribute("style");
  So in e && ((!r || t !== n) && (e[So] = s ? o.display : ""), e[Ya] && (o.display = "none"));
}
const no = /\s*!important$/;
function $n(e, t, n) {
  if (Y(n))
    n.forEach((o) => $n(e, t, o));
  else if (n == null && (n = ""), t.startsWith("--"))
    no.test(n) ? e.setProperty(t, n.replace(no, ""), "important") : e.setProperty(t, n);
  else {
    const o = Bf(e, t);
    no.test(n) ? e.setProperty(
      en(o),
      n.replace(no, ""),
      "important"
    ) : e[o] = n;
  }
}
const Ks = ["Webkit", "Moz", "ms"], sr = {};
function Bf(e, t) {
  const n = sr[t];
  if (n)
    return n;
  let o = je(t);
  if (o !== "filter" && o in e)
    return sr[t] = o;
  o = jo(o);
  for (let r = 0; r < Ks.length; r++) {
    const s = Ks[r] + o;
    if (s in e)
      return sr[t] = s;
  }
  return t;
}
function Vf(e, t, n, o) {
  return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && ve(o) && n === o;
}
const Ws = "http://www.w3.org/1999/xlink";
function Gs(e, t, n, o, r, s = Ul(t)) {
  o && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Ws, t.slice(6, t.length)) : e.setAttributeNS(Ws, t, n) : n == null || s && !Li(n) ? e.removeAttribute(t) : e.setAttribute(
    t,
    s ? "" : xt(n) ? String(n) : n
  );
}
function Js(e, t, n, o, r) {
  if (t === "innerHTML" || t === "textContent") {
    n != null && (e[t] = t === "innerHTML" ? qa(n) : n);
    return;
  }
  const s = e.tagName;
  if (t === "value" && s !== "PROGRESS" && // custom elements may use _value internally
  !s.includes("-")) {
    const a = s === "OPTION" ? e.getAttribute("value") || "" : e.value, l = n == null ? (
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
    a === "boolean" ? n = Li(n) : n == null && a === "string" ? (n = "", i = !0) : a === "number" && (n = 0, i = !0);
  }
  try {
    e[t] = n;
  } catch {
  }
  i && e.removeAttribute(r || t);
}
function Ut(e, t, n, o) {
  e.addEventListener(t, n, o);
}
function Uf(e, t, n, o) {
  e.removeEventListener(t, n, o);
}
const Xs = /* @__PURE__ */ Symbol("_vei");
function qf(e, t, n, o, r = null) {
  const s = e[Xs] || (e[Xs] = {}), i = s[t];
  if (o && i)
    i.value = o;
  else {
    const [a, l] = Wf(t);
    if (o) {
      const f = s[t] = Xf(
        o,
        r
      );
      Ut(e, a, f, l);
    } else i && (Uf(e, a, i, l), s[t] = void 0);
  }
}
const Yf = /(Once|Passive|Capture)$/, Kf = /^on:?(?:Once|Passive|Capture)$/;
function Wf(e) {
  let t, n;
  for (; (n = e.match(Yf)) && !Kf.test(e); )
    t || (t = {}), e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
  return [e[2] === ":" ? e.slice(3) : en(e.slice(2)), t];
}
let ir = 0;
const Gf = /* @__PURE__ */ Promise.resolve(), Jf = () => ir || (Gf.then(() => ir = 0), ir = Date.now());
function Xf(e, t) {
  const n = (o) => {
    if (!o._vts)
      o._vts = Date.now();
    else if (o._vts <= n.attached)
      return;
    const r = n.value;
    if (Y(r)) {
      const s = o.stopImmediatePropagation;
      o.stopImmediatePropagation = () => {
        s.call(o), o._stopped = !0;
      };
      const i = r.slice(), a = [o];
      for (let l = 0; l < i.length && !o._stopped; l++) {
        const f = i[l];
        f && ot(
          f,
          t,
          5,
          a
        );
      }
    } else
      ot(
        r,
        t,
        5,
        [o]
      );
  };
  return n.value = e, n.attached = Jf(), n;
}
const Qs = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && // lowercase letter
e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Qf = (e, t, n, o, r, s) => {
  const i = r === "svg";
  t === "class" ? jf(e, o, i) : t === "style" ? Ka(e, n, o) : Oo(t) ? Ro(t) || qf(e, t, n, o, s) : (t[0] === "." ? (t = t.slice(1), !0) : t[0] === "^" ? (t = t.slice(1), !1) : Zf(e, t, o, i)) ? (Js(e, t, o), !e.tagName.includes("-") && (t === "value" || t === "checked" || t === "selected") && Gs(e, t, o, i, s, t !== "value")) : /* #11081 force set props for possible async custom element */ e._isVueCE && // #12408 check if it's declared prop or it's async custom element
  (ed(e, t) || // @ts-expect-error _def is private
  e._def.__asyncLoader && (/[A-Z]/.test(t) || !ve(o))) ? Js(e, je(t), o, s, t) : (t === "true-value" ? e._trueValue = o : t === "false-value" && (e._falseValue = o), Gs(e, t, o, i));
};
function Zf(e, t, n, o) {
  if (o)
    return !!(t === "innerHTML" || t === "textContent" || t in e && Qs(t) && X(n));
  if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA")
    return !1;
  if (t === "width" || t === "height") {
    const r = e.tagName;
    if (r === "IMG" || r === "VIDEO" || r === "CANVAS" || r === "SOURCE")
      return !1;
  }
  return Qs(t) && ve(n) ? !1 : t in e;
}
function ed(e, t) {
  const n = (
    // @ts-expect-error _def is private
    e._def.props
  );
  if (!n)
    return !1;
  const o = je(t);
  return Array.isArray(n) ? n.some((r) => je(r) === o) : Object.keys(n).some((r) => je(r) === o);
}
const Co = (e) => {
  const t = e.props["onUpdate:modelValue"] || !1;
  return Y(t) ? (n) => io(t, n) : t;
};
function td(e) {
  e.target.composing = !0;
}
function Zs(e) {
  const t = e.target;
  t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
const Kt = /* @__PURE__ */ Symbol("_assign"), oo = /* @__PURE__ */ Symbol("_initialValue");
function ar(e, t, n) {
  return t && (e = e.trim()), n && (e = es(e)), e;
}
const Wa = {
  created(e, { modifiers: { lazy: t, trim: n, number: o } }, r) {
    e.parentNode && (e.type === "text" ? e[oo] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[oo] = e.defaultValue.replace(/\r\n?/g, `
`))), e[Kt] = Co(r);
    const s = o || r.props && r.props.type === "number";
    Ut(e, t ? "change" : "input", (i) => {
      i.target.composing || e[Kt](ar(e.value, n, s));
    }), (n || s) && Ut(e, "change", () => {
      e.value = ar(e.value, n, s);
    }), t || (Ut(e, "compositionstart", td), Ut(e, "compositionend", Zs), Ut(e, "change", Zs));
  },
  // set value on mounted so it's after min/max for type="range"
  mounted(e, { value: t, modifiers: { trim: n, number: o } }) {
    const r = t ?? "", s = e[oo];
    delete e[oo], s !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== s ? e[Kt](ar(e.value, n, o)) : e.value = r;
  },
  beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: o, trim: r, number: s } }, i) {
    if (e[Kt] = Co(i), e.composing) return;
    const a = (s || e.type === "number") && !/^0\d/.test(e.value) ? es(e.value) : e.value, l = t ?? "";
    if (a === l)
      return;
    const f = e.getRootNode();
    (f instanceof Document || f instanceof ShadowRoot) && f.activeElement === e && e.type !== "range" && (o && t === n || r && e.value.trim() === l) || (e.value = l);
  }
}, nd = {
  // #4096 array checkboxes need to be deep traversed
  deep: !0,
  created(e, t, n) {
    e[Kt] = Co(n), Ut(e, "change", () => {
      const o = e._modelValue, r = od(e), s = e.checked, i = e[Kt];
      if (Y(o)) {
        const a = Hi(o, r), l = a !== -1;
        if (s && !l)
          i(o.concat(r));
        else if (!s && l) {
          const f = [...o];
          f.splice(a, 1), i(f);
        }
      } else if (fn(o)) {
        const a = new Set(o);
        s ? a.add(r) : a.delete(r), i(a);
      } else
        i(Ga(e, s));
    });
  },
  // set initial checked on mount to wait for true-value/false-value
  mounted: ei,
  beforeUpdate(e, t, n) {
    e[Kt] = Co(n), ei(e, t, n);
  }
};
function ei(e, { value: t, oldValue: n }, o) {
  e._modelValue = t;
  let r;
  if (Y(t))
    r = Hi(t, o.props.value) > -1;
  else if (fn(t))
    r = t.has(o.props.value);
  else {
    if (t === n) return;
    r = mn(t, Ga(e, !0));
  }
  e.checked !== r && (e.checked = r);
}
function od(e) {
  return "_value" in e ? e._value : e.value;
}
function Ga(e, t) {
  const n = t ? "_trueValue" : "_falseValue";
  return n in e ? e[n] : t;
}
const rd = /* @__PURE__ */ Ce({ patchProp: Qf }, Rf);
let ti;
function sd() {
  return ti || (ti = pf(rd));
}
const id = ((...e) => {
  const t = sd().createApp(...e), { mount: n } = t;
  return t.mount = (o) => {
    const r = ld(o);
    if (!r) return;
    const s = t._component;
    !X(s) && !s.render && !s.template && (s.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
    const i = n(r, !1, ad(r));
    return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), i;
  }, t;
});
function ad(e) {
  if (e instanceof SVGElement)
    return "svg";
  if (typeof MathMLElement == "function" && e instanceof MathMLElement)
    return "mathml";
}
function ld(e) {
  return ve(e) ? document.querySelector(e) : e;
}
const cd = {
  CHAT_CHANGED: "chat_id_changed",
  CHARACTER_EDITED: "character_edited",
  CHARACTER_DELETED: "characterDeleted",
  CHARACTER_RENAMED: "character_renamed"
};
class Qe extends Error {
  constructor(t, n) {
    super(t, n), this.name = "TavernAdapterError";
  }
}
function Ja() {
  return globalThis.SillyTavern;
}
function fd(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "") || "未知错误";
}
function ps() {
  var e;
  try {
    return typeof ((e = Ja()) == null ? void 0 : e.getContext) == "function";
  } catch {
    return !1;
  }
}
function Pt() {
  const e = Ja();
  if (!e || typeof e.getContext != "function")
    throw new Qe(
      "无法连接酒馆：SillyTavern.getContext 不可用（插件可能尚未在酒馆中初始化）。"
    );
  let t;
  try {
    t = e.getContext();
  } catch (n) {
    throw new Qe("无法连接酒馆：调用 SillyTavern.getContext() 失败。", {
      cause: n
    });
  }
  if (!t || typeof t != "object")
    throw new Qe("无法连接酒馆：SillyTavern.getContext() 没有返回有效上下文。");
  return t;
}
function qn() {
  let e;
  try {
    e = Pt();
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
    const r = t.find(
      (s) => !!s && typeof s == "object" && (s.avatar === n || s.id === n)
    );
    if (r) return r;
  }
  return null;
}
function dd() {
  let e;
  try {
    e = Pt().eventTypes;
  } catch {
    e = void 0;
  }
  const t = globalThis.event_types, n = { ...cd };
  if (t && typeof t == "object")
    for (const [o, r] of Object.entries(t))
      typeof r == "string" && (n[o] = r);
  if (e && typeof e == "object")
    for (const [o, r] of Object.entries(e))
      typeof r == "string" && (n[o] = r);
  return n;
}
function pd() {
  let e;
  try {
    e = Pt().eventSource;
  } catch {
    e = void 0;
  }
  if (e && typeof e.on == "function")
    return e;
  const t = globalThis.eventSource;
  if (t && typeof t.on == "function")
    return t;
  throw new Qe("无法订阅酒馆事件：eventSource 不可用。");
}
function ud(e) {
  const t = dd();
  return typeof t[e] == "string" && t[e] ? t[e] : e;
}
function Qt(e, t) {
  if (typeof t != "function")
    throw new Qe("订阅酒馆事件失败：回调必须是函数。");
  if (!e)
    throw new Qe("订阅酒馆事件失败：事件名不能为空。");
  const n = ud(e), o = pd();
  o.on(n, t);
  let r = !1;
  return () => {
    if (!r) {
      r = !0;
      try {
        typeof o.removeListener == "function" ? o.removeListener(n, t) : typeof o.off == "function" && o.off(n, t);
      } catch (s) {
        console.warn(`[smallphone] 取消酒馆事件订阅失败：${n}`, s);
      }
    }
  };
}
function hd() {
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
function gd() {
  let e;
  try {
    const o = Pt();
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
    for (const [o, r] of Object.entries(e))
      (typeof r == "string" || typeof r == "number" || typeof r == "boolean") && (t[o] = String(r));
  const n = (o) => Object.keys(t).some((r) => r.toLowerCase() === o.toLowerCase());
  if (n("Content-Type") || (t["Content-Type"] = "application/json"), !n("X-CSRF-Token")) {
    const o = hd();
    o && (t["X-CSRF-Token"] = o);
  }
  return t;
}
async function xd(e) {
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
async function md(e, t) {
  if (!e || typeof e != "object")
    throw new Qe("保存角色卡失败：当前角色不存在或尚未加载。");
  const n = e.avatar;
  if (typeof n != "string" || n.trim() === "")
    throw new Qe(
      "保存角色卡失败：当前角色缺少 avatar 文件名，无法定位酒馆角色卡。"
    );
  const o = globalThis.fetch;
  if (typeof o != "function")
    throw new Qe("保存角色卡失败：当前环境不支持 fetch。");
  const r = {
    avatar: n,
    data: {
      extensions: {
        smallphone: t
      }
    }
  };
  let s;
  try {
    s = JSON.stringify(r);
  } catch (f) {
    throw new Qe("保存角色卡失败：小手机状态无法序列化为 JSON。", {
      cause: f
    });
  }
  let i;
  try {
    i = await o("/api/characters/merge-attributes", {
      method: "POST",
      headers: gd(),
      body: s
    });
  } catch (f) {
    throw new Qe(
      `保存角色卡失败：无法连接酒馆服务器（${fd(f)}）。角色卡内原数据未改动。`,
      { cause: f }
    );
  }
  if (!i || typeof i != "object" || !i.ok) {
    const f = i && typeof i.status == "number" ? i.status : 0, d = i && typeof i.statusText == "string" ? i.statusText : "", p = await xd(i), h = f ? `HTTP ${f}${d ? ` ${d}` : ""}` : "未知状态";
    throw new Qe(
      `保存角色卡失败：酒馆返回 ${h}${p ? `（${p}）` : ""}。角色卡内原数据未改动。`
    );
  }
  const a = e.data && typeof e.data == "object" ? e.data : {}, l = a.extensions && typeof a.extensions == "object" ? a.extensions : {};
  l.smallphone = t, a.extensions = l, e.data = a;
}
const Xa = "smallphone", Ot = {
  extension: "tavern_helper",
  variables: "variables",
  phoneData: "phone_data",
  stickers: "phone_stickers",
  stickerLibrary: "phone_sticker_library"
}, yd = 0, bd = 1;
class $r extends Error {
  constructor(t, n) {
    super(t, n), this.name = "CardStateError";
  }
}
function ge(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function pe(e, t = "") {
  return typeof e == "string" ? e : t;
}
function us(e) {
  return typeof e == "string" && e.trim() !== "" ? e : void 0;
}
function yn(e) {
  if (typeof e != "string") return e;
  const t = e.trim();
  if (!t || !/^[\[{]/.test(t)) return e;
  try {
    return JSON.parse(t);
  } catch {
    return e;
  }
}
function Qa(e) {
  const t = yn(e);
  return ge(t) ? t : {};
}
function bn(e) {
  const t = yn(e);
  return Array.isArray(t) ? t : [];
}
function Sr(e) {
  if (Array.isArray(e))
    return e.map((t) => Sr(t));
  if (ge(e)) {
    const t = {};
    for (const [n, o] of Object.entries(e))
      t[n] = Sr(o);
    return t;
  }
  return e;
}
function Za(e) {
  if (!e || typeof e != "object") return {};
  const t = e.data;
  if (!ge(t)) return {};
  const n = t.extensions;
  if (!ge(n)) return {};
  const o = n[Ot.extension];
  if (!ge(o)) return {};
  const r = yn(o[Ot.variables]);
  return ge(r) ? r : {};
}
function vd(e) {
  if (!e || typeof e != "object") return;
  const t = e.data;
  if (!ge(t)) return;
  const n = t.extensions;
  if (ge(n))
    return n[Xa];
}
function el(e) {
  if (!ge(e) || e.schemaVersion !== 1) return !1;
  const t = e.profile;
  if (!ge(t) || !ge(t.user) || !Array.isArray(t.contacts) || !Array.isArray(t.groups)) return !1;
  const n = e.assets;
  if (!ge(n) || !Array.isArray(n.backgrounds) || !Array.isArray(n.randomAvatars) || !Array.isArray(n.music) || !Array.isArray(n.fonts) || !Array.isArray(n.stickers) || !ge(n.map) || !ge(e.modules)) return !1;
  const o = e.settings;
  return !(!ge(o) || !ge(o.enabledModules) || typeof e.updatedAt != "number" || !Number.isFinite(e.updatedAt));
}
function wd(e) {
  const t = Qa(e);
  return {
    id: us(t.id) ?? "user",
    // 默认姓名保留 {{user}} 模板，由酒馆/上层按当前用户名替换；不把它当固定文字。
    name: pe(t.name, "{{user}}"),
    nickname: pe(t.nickname),
    avatar: pe(t.avatar),
    email: pe(t.email),
    bio: pe(t.bio),
    state: pe(t.state),
    phoneBg: pe(t.phoneBg),
    chatListBg: pe(t.chatListBg),
    font: pe(t.font),
    roleCode: yd
  };
}
function _d(e) {
  const t = [];
  for (const n of bn(e)) {
    if (!ge(n)) continue;
    const o = t.length;
    t.push({
      id: us(n.id) ?? `legacy-contact-${o + 1}`,
      name: pe(n.name),
      nickname: pe(n.nickname),
      avatar: pe(n.avatar),
      email: pe(n.email),
      chatBg: pe(n.chatBg),
      dynamicBg: pe(n.dynamicBg),
      onlineStyle: pe(n.onlineStyle),
      roleCode: bd + o
    });
  }
  return t;
}
function ni(e) {
  const t = yn(e);
  return typeof t == "string" ? t : Array.isArray(t) ? t.filter((n) => typeof n == "string" && n !== "") : t == null ? [] : typeof t == "number" || typeof t == "boolean" ? String(t) : [];
}
function kd(e) {
  const t = [];
  for (const n of bn(e)) {
    if (!ge(n)) continue;
    const o = t.length;
    t.push({
      id: us(n.id) ?? `legacy-group-${o + 1}`,
      name: pe(n.name),
      avatar: pe(n.avatar),
      mainMembers: ni(n.mainMembers),
      otherMembers: ni(n.otherMembers),
      description: pe(n.description),
      chatBg: pe(n.chatBg)
    });
  }
  return t;
}
function oi(e) {
  return bn(e).filter((t) => typeof t == "string" && t !== "");
}
function $d(e) {
  const t = [];
  for (const n of bn(e)) {
    if (!ge(n)) continue;
    const o = pe(n.url);
    o && t.push({
      url: o,
      artist: pe(n.artist),
      title: pe(n.title)
    });
  }
  return t;
}
function Sd(e) {
  const t = [];
  for (const n of bn(e)) {
    if (!ge(n)) continue;
    const o = pe(n.name), r = pe(n.url);
    !o && !r || t.push({ name: o, url: r });
  }
  return t;
}
function Eo(e) {
  const t = [];
  for (const n of bn(e)) {
    if (!ge(n)) continue;
    const o = pe(n.name), r = pe(n.url);
    !o && !r || t.push({ name: o, url: r });
  }
  return t;
}
function Cd(e) {
  const t = Eo(e[Ot.stickers]), n = Eo(e[Ot.stickerLibrary]), o = [], r = /* @__PURE__ */ new Set();
  for (const s of [...t, ...n]) {
    const i = `${s.name}\0${s.url}`;
    r.has(i) || (r.add(i), o.push(s));
  }
  return o;
}
function Ed(e) {
  const t = yn(e);
  return ge(t) ? Sr(t) : { name: "", districts: [] };
}
function Ad(e, t) {
  return {
    backgrounds: oi(e.backgrounds),
    randomAvatars: oi(e.randomAvatars),
    music: $d(e.music),
    fonts: Sd(e.fonts),
    stickers: Cd(t),
    map: Ed(e.map)
  };
}
function Md(e, t = Date.now()) {
  const n = Za(e), o = Qa(n[Ot.phoneData]);
  return {
    schemaVersion: 1,
    profile: {
      user: wd(o.user),
      contacts: _d(o.characters),
      groups: kd(o.groups)
    },
    assets: Ad(o, n),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(t) ? t : Date.now()
  };
}
function Td(e) {
  const t = Za(e), n = yn(t[Ot.phoneData]);
  return ge(n) && Object.keys(n).length > 0 ? !0 : Eo(t[Ot.stickers]).length > 0 || Eo(t[Ot.stickerLibrary]).length > 0;
}
function Cr(e) {
  const t = vd(e);
  if (t != null) {
    if (!el(t))
      throw new $r(
        "角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。"
      );
    return { state: t, isNew: !1, source: "smallphone" };
  }
  return {
    state: Md(e),
    isNew: !0,
    source: Td(e) ? "legacy" : "empty"
  };
}
async function zd(e, t) {
  if (!e || typeof e != "object")
    throw new $r("保存小手机数据失败：当前没有可保存的角色。");
  if (!el(t))
    throw new $r("保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。");
  const n = Number.isFinite(t.updatedAt) ? t.updatedAt : 0, o = Date.now(), r = o > n ? o : n + 1, s = { ...t, updatedAt: r };
  await md(e, s), t.updatedAt = r;
  const i = ge(e.data) ? e.data : {}, a = ge(i.extensions) ? i.extensions : {};
  return a[Xa] = t, i.extensions = a, e.data = i, t;
}
function Nd(e, t = {}) {
  if (typeof e != "function") return () => {
  };
  const n = Array.isArray(t.events) && t.events.length > 0 ? t.events.filter((i) => typeof i == "string" && i !== "") : ["CHAT_CHANGED", "CHARACTER_EDITED"], o = [];
  for (const i of n)
    try {
      o.push(
        Qt(i, () => {
          let a = null;
          try {
            a = qn();
          } catch {
            a = null;
          }
          e(a);
        })
      );
    } catch (a) {
      console.warn(`[smallphone] 无法订阅酒馆事件 ${i}：`, a);
    }
  let r = !1;
  const s = () => {
    if (!r) {
      r = !0;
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
      i = qn();
    } catch {
      i = null;
    }
    try {
      e(i);
    } catch (a) {
      console.error("[smallphone] onActiveCharacterChange 立即回调失败：", a);
    }
  }
  return s;
}
const C = /* @__PURE__ */ Yn({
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
let zt = null, St = null, lr = !1;
function Ao(e) {
  return e instanceof Error ? e.message : String(e);
}
async function tl() {
  if (!(C.initialized || lr)) {
    lr = !0;
    try {
      if (!ps()) {
        C.error = "酒馆还没准备好，请稍后刷新页面。";
        return;
      }
      const e = qn();
      if (C.character = e, !e) {
        C.error = "当前没有选中角色卡，请先进到一张角色卡。", C.ready = !0, C.initialized = !0;
        return;
      }
      const t = Cr(e);
      C.state = t.state, C.savedAt = t.state.updatedAt || null, C.error = null, C.ready = !0, C.initialized = !0, t.isNew && await Yo(), zt == null || zt(), zt = Nd((n) => {
        var o;
        if (!n) {
          C.character = null, C.state = null, C.error = "当前没有选中角色卡。";
          return;
        }
        if (n.avatar === ((o = C.character) == null ? void 0 : o.avatar) && C.state) {
          if (!C.saving)
            try {
              const r = Cr(n);
              r.source === "smallphone" && (C.state = r.state, C.character = n);
            } catch (r) {
              C.error = Ao(r);
            }
          return;
        }
        nl(n);
      });
    } catch (e) {
      C.error = Ao(e), C.ready = !0, C.initialized = !0;
    } finally {
      lr = !1;
    }
  }
}
async function nl(e = qn()) {
  try {
    if (St && (clearTimeout(St), St = null), C.character = e, C.error = null, C.activeModule = null, C.activeConversation = null, !e) {
      C.state = null, C.error = "当前没有选中角色卡。";
      return;
    }
    const t = Cr(e);
    C.state = t.state, C.savedAt = t.state.updatedAt || null, C.saveError = null, t.isNew && await Yo();
  } catch (t) {
    C.state = null, C.error = Ao(t);
  }
}
function un(e = 350) {
  St && clearTimeout(St), St = setTimeout(() => {
    St = null, Yo();
  }, e);
}
async function Yo() {
  const e = C.character, t = C.state;
  if (!e || !t) return !1;
  C.saving = !0;
  try {
    return await zd(/* @__PURE__ */ ee(e), /* @__PURE__ */ ee(t)), C.savedAt = t.updatedAt, C.saveError = null, !0;
  } catch (n) {
    return C.saveError = Ao(n), !1;
  } finally {
    C.saving = !1;
  }
}
function ri() {
  C.visible = !0, C.initialized || tl();
}
function si() {
  C.visible = !1;
}
function ro(e) {
  C.activeModule = e, C.activeConversation = null;
}
function hn() {
  C.activeModule = null, C.activeConversation = null;
}
function Id() {
  St && clearTimeout(St), zt == null || zt(), zt = null;
}
const Od = 4, Rd = 2, ol = 1, Dd = 65535, jd = 0, Pd = 255, Fd = 0, Er = 2e3, ii = 2099;
class Zt extends Error {
  constructor(t) {
    super(t), this.name = "MessageIdError";
  }
}
const Ld = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/, Hd = /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;
function Me(e) {
  return String(e).padStart(2, "0");
}
function Bd(e) {
  return e % 4 === 0 && e % 100 !== 0 || e % 400 === 0;
}
function Vd(e, t) {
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
      return Bd(e) ? 29 : 28;
    default:
      return 0;
  }
}
function rl(e) {
  return e.month < 1 || e.month > 12 ? `月份 ${e.month} 无效（应为 01–12）` : e.day < 1 || e.day > Vd(e.year, e.month) ? `${e.year} 年 ${Me(e.month)} 月没有 ${e.day} 日` : e.hour < 0 || e.hour > 23 ? `小时 ${e.hour} 无效（应为 00–23）` : e.minute < 0 || e.minute > 59 ? `分钟 ${e.minute} 无效（应为 00–59）` : e.second < 0 || e.second > 59 ? `秒 ${e.second} 无效（应为 00–59）` : null;
}
function ai(e, t, n, o) {
  if (typeof t != "number" || !Number.isInteger(t))
    throw new Zt(`${e} 必须是整数，收到：${String(t)}`);
  if (t < n || t > o)
    throw new Zt(`${e} 超出范围：${t}（允许 ${n}–${o}）`);
}
function Ud(e) {
  if (e instanceof Date) {
    if (Number.isNaN(e.getTime()))
      throw new Zt("日期时间无效：Invalid Date");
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
    throw new Zt(`日期时间必须是字符串或 Date，收到：${typeof e}`);
  const t = e.trim(), n = Ld.exec(t);
  if (!n)
    throw new Zt(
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
function Ar(e, t, n) {
  let o, r, s;
  typeof e == "object" && e !== null && !(e instanceof Date) ? (o = e.dateTime, r = e.floor, s = e.roleCode) : (o = e, r = t, s = n), ai("楼层号 floor", r, ol, Dd), ai("角色编码 roleCode", s, jd, Pd);
  const i = Ud(o);
  if (i.year < Er || i.year > ii)
    throw new Zt(
      `年份 ${i.year} 超出范围：消息编号只保存年份后两位，仅支持 ${Er}–${ii}`
    );
  const a = rl(i);
  if (a !== null)
    throw new Zt(`日期时间无效：${a}`);
  const l = r.toString(16).toUpperCase().padStart(Od, "0"), f = s.toString(16).toUpperCase().padStart(Rd, "0"), d = Me(i.year % 100) + Me(i.month) + Me(i.day) + Me(i.hour) + Me(i.minute) + Me(i.second);
  return `${l}${d}${f}`;
}
function Mr(e) {
  if (typeof e != "string")
    return null;
  const t = Hd.exec(e);
  if (!t)
    return null;
  const n = t[1], o = parseInt(n, 16);
  if (o < ol)
    return null;
  const r = {
    year: Er + Number(t[2]),
    month: Number(t[3]),
    day: Number(t[4]),
    hour: Number(t[5]),
    minute: Number(t[6]),
    second: Number(t[7])
  };
  if (rl(r) !== null)
    return null;
  const s = t[8], i = parseInt(s, 16), a = `${r.year}-${Me(r.month)}-${Me(r.day)} ${Me(r.hour)}:${Me(r.minute)}:${Me(r.second)}`, l = r.second === 0 ? `${Me(r.hour)}:${Me(r.minute)}` : `${Me(r.hour)}:${Me(r.minute)}:${Me(r.second)}`;
  return {
    id: e,
    floor: o,
    floorHex: n,
    year: r.year,
    month: r.month,
    day: r.day,
    hour: r.hour,
    minute: r.minute,
    second: r.second,
    dateTime: a,
    time: l,
    roleCode: i,
    roleHex: s,
    isSelf: i === Fd
  };
}
function Ko(e) {
  return typeof e == "string" && Mr(e) !== null;
}
const qd = /^(私聊|群聊)\s*[:：]\s*(.*)$/, Yd = /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/, Kd = /^[0-9A-Za-z]{18}$/, Wd = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g, Gd = new RegExp(`(?<![A-Za-z0-9_])@([^\\s@，。！？、；：,.!?;:()（）\\[\\]【】<>《》"“”'‘’~～…]+)`, "g");
function Jd(e, t) {
  if (typeof e != "string")
    return { blocks: [] };
  const n = (h, x, g, y) => {
    var w;
    (w = t.onIssue) == null || w.call(t, { line: h, code: x, message: g, raw: y });
  }, o = e.split(/\r\n|\r|\n/), r = [];
  let s = null, i = null;
  for (let h = 0; h < o.length; h += 1) {
    const x = o[h], g = h + 1, y = x.trim();
    if (y === "")
      continue;
    const w = qd.exec(y);
    if (w !== null) {
      const re = w[2].trim();
      if (i = null, re === "") {
        s = null, n(g, "invalid-header", "会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）", x);
        continue;
      }
      s = {
        kind: w[1] === "私聊" ? "private" : "group",
        conversationName: re,
        startLine: g
      };
      continue;
    }
    const k = y.split(/\s+/, 1)[0] ?? "";
    if (!Kd.test(k))
      continue;
    if (s === null) {
      n(g, "message-outside-block", "消息行前缺少“私聊：/群聊：”会话标题", x);
      continue;
    }
    const P = Yd.exec(y);
    if (P === null) {
      n(g, "invalid-format", "消息行应为“18位编号 HH:mm [发言人] 正文”", x);
      continue;
    }
    const L = P[1], K = Mr(L);
    if (K === null) {
      n(g, "invalid-id", `消息编号无效：${L}`, x);
      continue;
    }
    const Z = Number(P[2]), H = Number(P[3]), D = P[4] === void 0 ? 0 : Number(P[4]);
    if (Z !== K.hour || H !== K.minute || D !== K.second) {
      n(
        g,
        "time-mismatch",
        `显示时间 ${String(Z).padStart(2, "0")}:${String(H).padStart(2, "0")}:${String(D).padStart(2, "0")} 与编号中的时间 ${K.dateTime} 不一致`,
        x
      );
      continue;
    }
    const W = P[5].trim();
    let me, oe;
    if (s.kind === "group") {
      const re = /^(\S+)\s+(\S.*)$/.exec(W);
      if (re === null || re[1].startsWith("@")) {
        n(g, "invalid-speaker", "群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”", x);
        continue;
      }
      me = re[1], oe = re[2].trim();
    } else
      me = s.conversationName, oe = W;
    const q = {
      kind: s.kind,
      conversationName: s.conversationName,
      sender: me,
      text: oe,
      decoded: K,
      line: g,
      raw: x
    };
    i === null && (i = {
      kind: s.kind,
      conversationName: s.conversationName,
      startLine: s.startLine,
      messages: []
    }, r.push(i)), i.messages.push(q);
  }
  const a = /* @__PURE__ */ new Map();
  for (const h of r)
    for (const x of h.messages)
      a.has(x.decoded.id) || a.set(x.decoded.id, x.sender);
  const l = /* @__PURE__ */ new Map(), f = (h) => {
    var w;
    const x = a.get(h);
    if (x !== void 0)
      return x;
    if (l.has(h))
      return l.get(h) ?? null;
    const g = (w = t.resolveSender) == null ? void 0 : w.call(t, h), y = typeof g == "string" && g.trim() !== "" ? g.trim() : null;
    return l.set(h, y), y;
  }, d = (h) => {
    const { text: x, line: g, raw: y } = h, w = [], k = /* @__PURE__ */ new Set(), P = x.replace(Wd, (oe, q) => (Mr(q) === null ? n(g, "invalid-quote", `@ 后的消息编号无效，已忽略该引用：${q}`, y) : k.has(q) || (k.add(q), w.push(q)), " ".repeat(oe.length))), L = [], K = /* @__PURE__ */ new Set();
    for (const oe of P.matchAll(Gd)) {
      const q = oe[1];
      K.has(q) || (K.add(q), L.push(q));
    }
    const Z = /* @__PURE__ */ new Map();
    for (const oe of w) {
      const q = f(oe);
      q !== null && Z.set(oe, q);
    }
    const H = w[0] ?? null, D = H === null ? null : Z.get(H) ?? null, W = [...L], me = new Set(W);
    for (const oe of w) {
      const q = Z.get(oe);
      q !== void 0 && !me.has(q) && (me.add(q), W.push(q));
    }
    return { quotedId: H, quotedIds: w, quotedSender: D, mentions: L, mentionedNames: W };
  }, p = [];
  for (const h of r) {
    const x = {
      kind: h.kind,
      conversationName: h.conversationName,
      messages: [],
      startLine: h.startLine
    };
    for (const g of h.messages) {
      const y = d(g);
      x.messages.push({
        ...g.decoded,
        kind: g.kind,
        conversationName: g.conversationName,
        sender: g.sender,
        text: g.text,
        quotedId: y.quotedId,
        quotedIds: y.quotedIds,
        quotedSender: y.quotedSender,
        mentions: y.mentions,
        mentionedNames: y.mentionedNames,
        line: g.line
      });
    }
    p.push(x);
  }
  return { blocks: p };
}
function Xd(e, t = {}) {
  const { blocks: n } = Jd(e, t), o = [];
  for (const r of n)
    for (const s of r.messages)
      o.push(s);
  return o;
}
const Qd = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/, Zd = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/, ep = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;
function qt(e) {
  return String(e).padStart(2, "0");
}
function tp(e) {
  if (e instanceof Date)
    return { year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  const t = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(e).trim());
  if (!t) throw new Error(`deriveIds: 无法识别的日期 ${String(e)}`);
  return { year: Number(t[1]), month: Number(t[2]), day: Number(t[3]) };
}
function np(e) {
  const { year: t, month: n, day: o } = tp(e);
  return `${t}-${qt(n)}-${qt(o)}`;
}
function op(e, t) {
  const n = { text: e, ids: [], skippedLines: [] };
  if (typeof e != "string" || e.trim() === "") return n;
  const o = np(t.date), r = Number.isFinite(t.floor) ? Math.floor(t.floor) : 1, s = Math.min(Math.max(r, 1), 65535), i = /* @__PURE__ */ new Set(), a = e.split(/\r\n|\r|\n/), l = [];
  let f = null;
  for (let d = 0; d < a.length; d += 1) {
    const p = a[d], h = d + 1, x = p.trim();
    if (x === "") {
      l.push(p);
      continue;
    }
    const g = Qd.exec(x);
    if (g) {
      f = {
        kind: g[1] === "私聊" ? "private" : "group",
        conversationName: g[2].trim()
      }, l.push(p);
      continue;
    }
    if (f === null) {
      l.push(p);
      continue;
    }
    const y = Zd.exec(x);
    if (y && Ko(y[1])) {
      i.add(y[1]), n.ids.push({
        line: h,
        id: y[1],
        kind: f.kind,
        conversationName: f.conversationName,
        sender: ""
      }), l.push(p);
      continue;
    }
    const w = ep.exec(x);
    if (!w) {
      l.push(p);
      continue;
    }
    const k = Number(w[1]), P = Number(w[2]), L = w[3].trim();
    if (k > 23 || P > 59 || L === "") {
      n.skippedLines.push(h), l.push(p);
      continue;
    }
    let K, Z;
    if (f.kind === "private")
      K = f.conversationName, Z = L;
    else {
      const q = L.search(/\s/);
      if (q <= 0) {
        n.skippedLines.push(h), l.push(p);
        continue;
      }
      if (K = L.slice(0, q), Z = L.slice(q + 1).trim(), Z === "") {
        n.skippedLines.push(h), l.push(p);
        continue;
      }
    }
    const H = Math.min(Math.max(Math.floor(t.roleCodeForSender(K, f.kind, f.conversationName)), 0), 255);
    let D = 0, W = "";
    for (; D < 60; D += 1) {
      const q = Ar({
        dateTime: `${o} ${qt(k)}:${qt(P)}:${qt(D)}`,
        floor: s,
        roleCode: H
      });
      if (!i.has(q)) {
        W = q;
        break;
      }
    }
    if (W === "") {
      n.skippedLines.push(h), l.push(p);
      continue;
    }
    i.add(W), n.ids.push({ line: h, id: W, kind: f.kind, conversationName: f.conversationName, sender: K });
    const me = `${qt(k)}:${qt(P)}`, oe = f.kind === "private" ? Z : `${K} ${Z}`;
    l.push(`${W} ${me} ${oe}`);
  }
  return n.text = l.join(`
`), n;
}
function Pe(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function cr(e) {
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
function Tr(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
function sl(e) {
  return !Pe(e) || typeof e.id != "string" || e.id === "" || e.kind !== "private" && e.kind !== "group" || typeof e.conversationName != "string" || typeof e.sender != "string" || typeof e.text != "string" || typeof e.dateTime != "string" || typeof e.time != "string" || typeof e.floor != "number" || !Number.isFinite(e.floor) || typeof e.roleCode != "number" || !Number.isFinite(e.roleCode) ? null : {
    id: e.id,
    kind: e.kind,
    conversationName: e.conversationName,
    sender: e.sender,
    text: e.text,
    quotedId: typeof e.quotedId == "string" ? e.quotedId : null,
    quotedIds: cr(e.quotedIds),
    quotedSender: typeof e.quotedSender == "string" ? e.quotedSender : null,
    mentions: cr(e.mentions),
    mentionedNames: cr(e.mentionedNames),
    dateTime: e.dateTime,
    time: e.time,
    floor: e.floor,
    roleCode: e.roleCode,
    ...e.unread === !0 ? { unread: !0 } : {},
    ...typeof e.sourceChatId == "string" ? { sourceChatId: e.sourceChatId } : {},
    ...typeof e.sourceFloor == "number" && Number.isFinite(e.sourceFloor) ? { sourceFloor: e.sourceFloor } : {}
  };
}
function rp(e, t = !1, n = {}) {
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
function fr(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n += 1)
    if (e[n] !== t[n]) return !1;
  return !0;
}
function sp(e, t) {
  return e.id === t.id && e.kind === t.kind && e.conversationName === t.conversationName && e.sender === t.sender && e.text === t.text && e.quotedId === t.quotedId && e.quotedSender === t.quotedSender && e.dateTime === t.dateTime && e.time === t.time && e.floor === t.floor && e.roleCode === t.roleCode && !!e.unread == !!t.unread && e.sourceChatId === t.sourceChatId && e.sourceFloor === t.sourceFloor && fr(e.quotedIds, t.quotedIds) && fr(e.mentions, t.mentions) && fr(e.mentionedNames, t.mentionedNames);
}
function il() {
  var n;
  const e = (n = C.state) == null ? void 0 : n.modules;
  if (!Pe(e)) return [];
  const t = e.messages;
  return !Pe(t) || !Array.isArray(t.records) ? [] : t.records;
}
function ip() {
  const e = C.state;
  if (!e) return null;
  Pe(e.modules) || (e.modules = {});
  const t = e.modules, n = t.messages;
  if (Pe(n) && Array.isArray(n.records))
    return n;
  const o = { records: [] };
  return t.messages = o, o;
}
function Wo() {
  const e = il();
  if (e.length === 0) return [];
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const o = sl(n);
    o !== null && t.set(o.id, o);
  }
  return [...t.values()].sort(Tr);
}
function ap(e, t) {
  return Wo().filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function co(e, t) {
  return `${e}:${t}`;
}
function lp() {
  var i;
  const e = (i = C.state) == null ? void 0 : i.profile, t = Wo(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const a of t) {
    const l = co(a.kind, a.conversationName);
    n.set(l, a), o.set(l, (o.get(l) ?? 0) + 1);
  }
  const r = [];
  for (const a of (e == null ? void 0 : e.contacts) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.nickname == "string" && a.nickname !== "" ? a.nickname : typeof a.name == "string" ? a.name : "", f = co("private", l);
    r.push({
      key: f,
      kind: "private",
      name: l,
      title: typeof a.nickname == "string" && a.nickname || a.name || "未命名联系人",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(f) ?? null,
      messageCount: o.get(f) ?? 0
    });
  }
  const s = [];
  for (const a of (e == null ? void 0 : e.groups) ?? []) {
    if (!a || typeof a != "object") continue;
    const l = typeof a.name == "string" ? a.name : "", f = co("group", l);
    s.push({
      key: f,
      kind: "group",
      name: l,
      title: l || "未命名群聊",
      avatar: typeof a.avatar == "string" ? a.avatar : "",
      latest: n.get(f) ?? null,
      messageCount: o.get(f) ?? 0
    });
  }
  return { private: r, group: s };
}
function so() {
  return { parsed: 0, added: 0, updated: 0 };
}
let fo = null;
function li(e, t = null) {
  fo = e !== null && typeof t == "string" && t !== "" ? { kind: e, name: t } : null;
}
function ci(e, t) {
  var s;
  const n = (s = C.state) == null ? void 0 : s.modules;
  if (!Pe(n)) return !1;
  const o = n.messages;
  if (!Pe(o) || !Array.isArray(o.records)) return !1;
  let r = !1;
  for (const i of o.records)
    Pe(i) && (i.kind !== e || i.conversationName !== t || i.unread === !0 && (delete i.unread, r = !0));
  return r && un(), r;
}
function cp(e, t) {
  return fo !== null && fo.kind === e && fo.name === t;
}
function fp() {
  var n;
  const e = (n = C.state) == null ? void 0 : n.modules;
  if (!Pe(e)) return /* @__PURE__ */ new Set();
  const t = e.messages;
  return !Pe(t) || !Array.isArray(t.ignoredIds) ? /* @__PURE__ */ new Set() : new Set(t.ignoredIds.filter((o) => typeof o == "string"));
}
function dp(e) {
  var s;
  if (typeof e != "string" || !Ko(e)) return { ok: !1, error: "消息编号无效。" };
  const t = (s = C.state) == null ? void 0 : s.modules;
  if (!Pe(t)) return { ok: !1, error: "当前没有可用的消息总账。" };
  const n = t.messages;
  if (!Pe(n) || !Array.isArray(n.records))
    return { ok: !1, error: "当前没有可用的消息总账。" };
  const o = n.records.findIndex((i) => Pe(i) && i.id === e);
  if (o < 0) return { ok: !1, error: "没有找到这条消息（可能已经删除）。" };
  n.records.splice(o, 1), Array.isArray(n.ignoredIds) || (n.ignoredIds = []);
  const r = n.ignoredIds;
  return r.includes(e) || r.push(e), un(), { ok: !0, id: e };
}
function pp(e, t, n) {
  var s, i;
  const o = ((i = (s = C.state) == null ? void 0 : s.profile) == null ? void 0 : i.contacts) ?? [];
  for (const a of o) {
    if (!a || typeof a != "object") continue;
    if ([a.nickname, a.name].filter(
      (f) => typeof f == "string" && f.trim() !== ""
    ).includes(e)) {
      const f = Number(a.roleCode);
      if (Number.isInteger(f) && f >= 0 && f <= 255) return f;
    }
  }
  let r = 2166136261;
  for (const a of e)
    r ^= a.codePointAt(0) ?? 0, r = Math.imul(r, 16777619) >>> 0;
  return 16 + r % 240;
}
function up() {
  try {
    const e = Pt(), t = e.chatId;
    if (typeof t == "string") return t;
    if (typeof e.getCurrentChatId == "function") {
      const n = e.getCurrentChatId();
      if (typeof n == "string") return n;
    }
  } catch {
  }
  return "";
}
function po(e, t = {}) {
  if (typeof e != "string" || e.trim() === "" || !C.state) return so();
  const n = /* @__PURE__ */ new Map();
  for (const x of il()) {
    const g = sl(x);
    g !== null && n.set(g.id, g);
  }
  const o = Number.isInteger(t.floor) ? Math.min(Math.max(Number(t.floor), 1), 65535) : Math.min(hs().length + 1, 65535), r = t.date ?? /* @__PURE__ */ new Date(), s = typeof t.sourceChatId == "string" ? t.sourceChatId : up(), i = op(e, { floor: o, date: r, roleCodeForSender: pp }), a = Xd(i.text, {
    resolveSender: (x) => {
      var g;
      return ((g = n.get(x)) == null ? void 0 : g.sender) ?? null;
    }
  }).filter((x) => !fp().has(x.id)), l = ip();
  if (!l) return so();
  let f = 0, d = 0, p = 0;
  const h = new Set(a.map((x) => x.id));
  for (const [x, g] of [...n]) {
    const y = g.sourceChatId ?? "", w = g.sourceFloor ?? g.floor;
    y === s && w === o && !h.has(x) && (n.delete(x), p += 1);
  }
  if (a.length === 0)
    return p === 0 ? so() : (l.records = [...n.values()].sort(Tr), un(), { parsed: 0, added: 0, updated: 0, removed: p });
  for (const x of a) {
    const g = rp(
      x,
      !cp(x.kind, x.conversationName),
      { sourceChatId: s, sourceFloor: o }
    ), y = n.get(g.id);
    if (y === void 0) {
      n.set(g.id, g), f += 1;
      continue;
    }
    const w = {
      ...y,
      ...g,
      quotedIds: [...g.quotedIds],
      mentions: [...g.mentions],
      mentionedNames: [...g.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: g.quotedId !== null ? g.quotedSender ?? y.quotedSender : null
    };
    y.unread === !0 ? w.unread = !0 : delete w.unread, sp(y, w) || (n.set(g.id, w), d += 1);
  }
  for (const [x, g] of n) {
    if (g.quotedId === null || g.quotedSender !== null) continue;
    const y = n.get(g.quotedId);
    y !== void 0 && y.sender !== "" && (n.set(x, { ...g, quotedSender: y.sender }), d += 1);
  }
  return f === 0 && d === 0 && p === 0 ? { parsed: a.length, added: 0, updated: 0, removed: 0 } : (l.records = [...n.values()].sort(Tr), un(), { parsed: a.length, added: f, updated: d, removed: p });
}
function uo(e) {
  return !Pe(e) || e.is_user === !0 || e.is_system === !0 ? !1 : typeof e.mes == "string" && e.mes.trim() !== "";
}
function hs() {
  try {
    const e = Pt();
    return Array.isArray(e.chat) ? e.chat : [];
  } catch {
    return [];
  }
}
const fi = 30;
function zr(e = fi) {
  const t = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!C.state) return t;
  const n = hs();
  if (n.length === 0) return t;
  const o = Number.isFinite(e) && e > 0 ? Math.floor(e) : fi, r = [], s = [];
  for (let i = n.length - 1; i >= 0 && r.length < o; i -= 1) {
    const a = n[i];
    uo(a) && (r.push(a), s.push(i));
  }
  r.reverse(), s.reverse();
  for (let i = 0; i < r.length; i += 1) {
    const a = r[i];
    t.scanned += 1;
    const l = po(a.mes, {
      floor: s[i] + 1,
      date: Nr(a)
    });
    t.parsed += l.parsed, t.added += l.added, t.updated += l.updated;
  }
  return t;
}
function hp(e) {
  for (const n of e)
    if (uo(n)) return po(n.mes);
  const t = hs();
  for (const n of e) {
    let o = null;
    if (typeof n == "number" && Number.isInteger(n) ? o = n : typeof n == "string" && /^\d+$/.test(n.trim()) && (o = Number(n.trim())), o === null || o < 0 || o >= t.length) continue;
    const r = t[o];
    if (uo(r))
      return po(r.mes, {
        floor: o + 1,
        date: Nr(r)
      });
  }
  for (let n = t.length - 1; n >= 0; n -= 1) {
    const o = t[n];
    if (uo(o))
      return po(o.mes, {
        floor: n + 1,
        date: Nr(o)
      });
  }
  return null;
}
function Nr(e) {
  const t = Pe(e) ? e.send_date : void 0;
  if (typeof t == "string" && t.trim() !== "") {
    const n = new Date(t);
    if (!Number.isNaN(n.getTime())) return n;
  }
  return /* @__PURE__ */ new Date();
}
const gp = [
  "MESSAGE_RECEIVED",
  "GENERATION_ENDED",
  "CHARACTER_MESSAGE_RENDERED"
];
let al = [];
function xp() {
  di();
  const e = [];
  for (const t of gp)
    try {
      e.push(
        Qt(t, (...n) => {
          try {
            hp(n);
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
      Qt("MESSAGE_SENT", () => {
        try {
          vp();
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
      Qt("CHAT_CHANGED", () => {
        try {
          zr();
        } catch (t) {
          console.warn("[小手机] 切换聊天后回扫消息失败：", t);
        }
      })
    );
  } catch (t) {
    console.warn("[小手机] 无法订阅酒馆事件 CHAT_CHANGED：", t);
  }
  return al = e, di;
}
function di() {
  for (const e of al.splice(0))
    try {
      e();
    } catch (t) {
      console.warn("[小手机] 取消消息事件订阅失败：", t);
    }
}
const De = /* @__PURE__ */ new Map(), Ir = "smallphone_outbox_v1";
function Mo() {
  try {
    if (typeof sessionStorage > "u") return;
    if (De.size === 0) {
      sessionStorage.removeItem(Ir);
      return;
    }
    sessionStorage.setItem(Ir, JSON.stringify([...De.values()]));
  } catch {
  }
}
function mp(e) {
  if (typeof e != "object" || e === null) return !1;
  const t = e;
  return typeof t.id == "string" && Ko(t.id) && (t.kind === "private" || t.kind === "group") && typeof t.conversationName == "string" && t.conversationName !== "" && typeof t.text == "string" && t.text !== "" && typeof t.createdAt == "number" && Number.isFinite(t.createdAt);
}
function yp() {
  if (!(typeof sessionStorage > "u"))
    try {
      const e = sessionStorage.getItem(Ir);
      if (!e) return;
      const t = JSON.parse(e);
      if (!Array.isArray(t)) return;
      De.clear(), ll();
      for (const n of t) {
        if (!mp(n)) continue;
        const o = {
          id: n.id,
          kind: n.kind,
          conversationName: n.conversationName,
          text: n.text,
          createdAt: n.createdAt
        };
        De.set(o.id, o), Ge.some((r) => r.id === o.id) || Ge.push({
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
const Ge = /* @__PURE__ */ Yn([]);
function bp(e, t) {
  return Ge.filter(
    (n) => n.kind === e && n.conversationName === t
  );
}
function ll() {
  for (let e = Ge.length - 1; e >= 0; e -= 1) {
    const t = Ge[e];
    De.has(t.id) || Ge.splice(e, 1);
  }
}
function vp() {
  let e = 0;
  for (const t of Ge)
    t.status === "expanded" && (t.status = "sent", e += 1);
  return e;
}
function wp(e) {
  if (typeof e != "string" || e === "") return { ok: !1, error: "消息编号无效。" };
  if (De.get(e) === void 0)
    return Ge.find((r) => r.id === e) ? { ok: !1, error: "这条消息已经展开到酒馆输入栏了，不能在手机里撤回。" } : { ok: !1, error: "没有找到这条待发送消息（可能已发送或页面已刷新）。" };
  try {
    if (typeof document < "u") {
      const o = document.querySelector("#send_textarea");
      if (o && typeof o.value == "string" && o.value.includes(Rr(e))) {
        let r = o.value.split(Rr(e)).join("");
        r = r.trim() === "" ? "" : r.replace(/\s+$/, ""), gs(o, r);
      }
    }
  } catch (o) {
    return { ok: !1, error: `无法更新酒馆输入栏：${Or(o)}` };
  }
  De.delete(e);
  const n = Ge.findIndex((o) => o.id === e);
  return n >= 0 && Ge.splice(n, 1), Mo(), { ok: !0, id: e };
}
function Or(e) {
  return e instanceof Error && e.message ? e.message : String(e ?? "未知错误");
}
function _p(e = /* @__PURE__ */ new Date()) {
  let t = 0;
  try {
    const i = Pt();
    t = Array.isArray(i.chat) ? i.chat.length : 0;
  } catch {
    t = 0;
  }
  const o = Math.min(Math.max(Math.floor(t) + 1, 1), 65535);
  let r = e.getTime(), s = Ar({ dateTime: new Date(r), floor: o, roleCode: 0 });
  for (let i = 0; i < 120 && (De.has(s) || Ge.some((l) => l.id === s)); i += 1)
    r += 1e3, s = Ar({ dateTime: new Date(r), floor: o, roleCode: 0 });
  return s;
}
function kp(e) {
  const t = "【我发出的手机消息】";
  return e.kind === "group" ? `${t}
群聊：${e.conversationName}
我在群里说：${e.text}` : `${t}
私聊：${e.conversationName}
${e.text}`;
}
function gs(e, t) {
  let n = !1;
  try {
    const r = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
    r && typeof r.set == "function" && (r.set.call(e, t), n = !0);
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
function Rr(e) {
  return `(${e})`;
}
function $p(e) {
  return /^\s*(?:\([0-9A-F]{18}\)\s*)+$/.test(e);
}
function Sp(e, t) {
  const n = Rr(t), o = typeof e == "string" ? e : "";
  return o.trim() === "" ? n : $p(o) ? `${o.replace(/\s+$/, "")}${n}` : `${o.replace(/\s+$/, "")}
${n}`;
}
function Cp(e, t, n) {
  const o = typeof n == "string" ? n.replace(/\r\n/g, `
`).replace(/\r/g, `
`).trim() : "";
  if (o === "") return { ok: !1, error: "请输入消息内容。" };
  if (typeof t != "string" || t.trim() === "")
    return { ok: !1, error: "当前会话无效，请返回聊天列表重新进入。" };
  if (typeof document > "u")
    return { ok: !1, error: "当前环境无法访问酒馆输入栏。" };
  const r = document.querySelector("#send_textarea");
  if (!r)
    return { ok: !1, error: "找不到酒馆输入栏（#send_textarea），请确认已在酒馆聊天界面后重试。" };
  let s;
  try {
    s = _p(/* @__PURE__ */ new Date());
  } catch (l) {
    return { ok: !1, error: `生成消息编号失败：${Or(l)}` };
  }
  const i = Date.now();
  De.set(s, { id: s, kind: e, conversationName: t, text: o, createdAt: i });
  const a = 100;
  for (; De.size > a; ) {
    const l = De.keys().next().value;
    if (l === void 0) break;
    De.delete(l);
  }
  Mo();
  try {
    gs(r, Sp(r.value, s));
  } catch (l) {
    return De.delete(s), Mo(), { ok: !1, error: `无法写入酒馆输入栏：${Or(l)}` };
  }
  return Ge.push({
    id: s,
    kind: e,
    conversationName: t,
    text: o,
    createdAt: i,
    status: "pending"
  }), { ok: !0, id: s };
}
const pi = /\(([0-9A-F]{18})\)/g;
function xs(e) {
  if (!e || typeof e.value != "string") return !1;
  const t = e.value;
  if (t.trim() === "") return !1;
  const n = [];
  pi.lastIndex = 0;
  const o = t.replace(pi, (f, d) => {
    const p = De.get(d);
    return p === void 0 || n.some((h) => h.id === d) ? f : (n.push(p), `${n.length - 1}`);
  });
  if (n.length === 0) return !1;
  const r = /\u0001(\d+)\u0001/g;
  let s = "", i = 0, a;
  for (; (a = r.exec(o)) !== null; ) {
    const f = n[Number(a[1])], d = kp(f), p = o.slice(i, a.index);
    p === "" ? s !== "" && (s += `

`) : /^\s+$/.test(p) ? s !== "" ? s += `

` : s += p : (s += p, s = `${s.replace(/\s+$/, "")}

`), s += d, i = r.lastIndex;
  }
  const l = o.slice(i);
  l !== "" && (/^\s+$/.test(l) || (s !== "" && (s += `

`), s += l.replace(/^\s+/, ""))), gs(e, s);
  for (const f of n) {
    De.delete(f.id);
    const d = Ge.find((p) => p.id === f.id);
    d && (d.status = "expanded");
  }
  return Mo(), !0;
}
function Ep(e, t) {
  if (e === null || typeof e != "object") return null;
  const n = e;
  if (typeof n.closest != "function") return null;
  try {
    return n.closest(t);
  } catch {
    return null;
  }
}
function ui(e) {
  if (Ep(e.target, "#send_but") === null || typeof document > "u") return;
  const n = document.querySelector("#send_textarea");
  try {
    xs(n);
  } catch (o) {
    console.warn("[小手机] 展开预发送消息失败（click）：", o);
  }
}
function hi(e) {
  if (e.key !== "Enter" || e.isComposing || e.shiftKey || e.ctrlKey || e.altKey)
    return;
  const t = e.target;
  if (t === null || typeof t != "object") return;
  const n = t;
  if (!(n.id !== "send_textarea" || typeof n.value != "string"))
    try {
      xs(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（Enter）：", o);
    }
}
function gi(e) {
  const t = e.target;
  if (!t || typeof t.querySelector != "function") return;
  const n = t.querySelector("#send_textarea");
  if (n)
    try {
      xs(n);
    } catch (o) {
      console.warn("[小手机] 展开预发送消息失败（submit）：", o);
    }
}
let On = null;
function Ap() {
  return Mp(), typeof document > "u" ? () => {
  } : (document.addEventListener("click", ui, !0), document.addEventListener("keydown", hi, !0), document.addEventListener("submit", gi, !0), On = () => {
    document.removeEventListener("click", ui, !0), document.removeEventListener("keydown", hi, !0), document.removeEventListener("submit", gi, !0), On = null;
  }, On);
}
function Mp() {
  const e = On;
  On = null, e && e();
}
if (typeof window < "u" && typeof sessionStorage < "u")
  try {
    yp();
  } catch {
  }
const Tp = ["aria-label"], zp = /* @__PURE__ */ xe({
  __name: "PhoneFab",
  setup(e) {
    const t = F(() => {
      var r, s;
      const n = (r = C.state) == null ? void 0 : r.modules, o = (s = n == null ? void 0 : n.messages) == null ? void 0 : s.records;
      return Array.isArray(o) ? o.filter((i) => i && typeof i == "object" && i.unread === !0).length : 0;
    });
    return (n, o) => (b(), v("button", {
      type: "button",
      class: "sp-fab",
      "data-sp-test": "open-phone",
      "aria-label": "打开小手机",
      title: "打开小手机",
      onClick: o[0] || (o[0] = //@ts-ignore
      (...r) => ie(ri) && ie(ri)(...r))
    }, [
      o[1] || (o[1] = c("span", {
        class: "sp-fab-icon",
        "aria-hidden": "true"
      }, "📱", -1)),
      o[2] || (o[2] = c("span", { class: "sp-fab-label" }, "小手机", -1)),
      t.value > 0 ? (b(), v("span", {
        key: 0,
        class: "sp-fab-badge",
        "data-sp-test": "fab-unread",
        "aria-label": "有 " + t.value + " 条未读消息"
      }, $(t.value > 99 ? "99+" : t.value), 9, Tp)) : J("", !0)
    ]));
  }
}), Rn = [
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
Rn.map((e) => e.id);
const Np = 26;
function Ip(e) {
  return typeof e == "string" ? e.replace(/\s+/g, " ").trim() : "";
}
function cl(e, t = Np) {
  const n = Ip(e);
  if (n === "") return "（无正文）";
  const o = Array.from(n);
  return o.length <= t ? n : `${o.slice(0, t).join("")}…`;
}
const Op = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;
function Rp(e) {
  if (typeof e != "string" || !e.includes("@")) return e;
  let t = !1;
  const n = e.replace(Op, (r, s) => Ko(s) ? (t = !0, "") : r);
  return t ? n.split(`
`).map((r) => r.replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+|[ \t]+$/g, "")).join(`
`).replace(/^\n+|\n+$/g, "") : e;
}
function ms(e) {
  const t = Rp(e).trim();
  return t === "" ? "（引用了一条消息）" : t;
}
function Dp(e, t, n) {
  return n ? `回复 ${n.sender}：${cl(ms(n.text))}` : t ? `回复 ${t}：原消息未找到（${e}）` : `回复 编号 ${e}（原消息未找到）`;
}
function jp(e) {
  const t = new Date(e);
  if (!Number.isFinite(t.getTime())) return "";
  const n = (o) => String(o).padStart(2, "0");
  return `${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Pp(e) {
  if (!e) return "暂无消息";
  const t = cl(ms(e.text), 42);
  return e.kind === "group" ? `${e.sender}：${t}` : t;
}
const Fp = {
  key: 0,
  class: "sp-avatar-initial"
}, Lp = ["src"], Dn = /* @__PURE__ */ xe({
  __name: "MessageAvatar",
  props: {
    src: { default: "" },
    name: { default: "" },
    size: { default: "md" }
  },
  setup(e) {
    const t = e, n = /* @__PURE__ */ ae(!1), o = /* @__PURE__ */ ae(!1);
    We(
      () => t.src,
      () => {
        n.value = !1, o.value = !1;
      }
    );
    const r = F(() => t.src !== "" && !n.value), s = F(() => !r.value || !o.value), i = F(() => Array.from((t.name ?? "").trim())[0] ?? "?"), a = F(() => {
      let l = 0;
      for (const f of t.name ?? "")
        l = l * 31 + f.codePointAt(0) >>> 0;
      return l % 6;
    });
    return (l, f) => (b(), v("span", {
      class: Se(["sp-avatar", ["sp-avatar--" + e.size, "sp-avatar--c" + a.value]]),
      "aria-hidden": "true"
    }, [
      s.value ? (b(), v("span", Fp, $(i.value), 1)) : J("", !0),
      r.value ? bo((b(), v("img", {
        key: 1,
        class: "sp-avatar-img",
        src: e.src,
        alt: "",
        loading: "lazy",
        draggable: "false",
        onLoad: f[0] || (f[0] = (d) => o.value = !0),
        onError: f[1] || (f[1] = (d) => n.value = !0)
      }, null, 40, Lp)), [
        [Pf, o.value]
      ]) : J("", !0)
    ], 2));
  }
}), Hp = ["data-conversation-kind", "data-conversation-name"], Bp = { class: "chat-header" }, Vp = { class: "chat-identity" }, Up = { class: "chat-identity-text" }, qp = {
  class: "chat-name",
  "data-sp-test": "chat-title"
}, Yp = { class: "chat-online" }, Kp = ["aria-label"], Wp = {
  key: 0,
  class: "sp-chat-empty chat-empty",
  "data-sp-test": "chat-empty"
}, Gp = { class: "sp-chat-empty-title" }, Jp = { class: "sp-chat-empty-hint" }, Xp = {
  key: 0,
  class: "chat-date-pill",
  "aria-hidden": "true"
}, Qp = ["data-message-id", "data-conversation-kind", "data-sender", "data-raw-text", "title"], Zp = { class: "msg-stack" }, eu = {
  key: 0,
  class: "msg-sender",
  "data-sp-test": "message-sender"
}, tu = { class: "msg-bubble sp-msg-bubble" }, nu = ["data-quoted-id", "title"], ou = { class: "msg-quote-text" }, ru = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "message-text"
}, su = ["src", "alt"], iu = ["datetime"], au = ["data-message-id", "data-local-status", "title"], lu = { class: "msg-stack msg-stack--out" }, cu = { class: "msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out" }, fu = {
  class: "msg-text sp-msg-text",
  "data-sp-test": "local-message-text"
}, du = ["src", "alt"], pu = { class: "msg-out-meta" }, uu = { class: "msg-time sp-msg-time" }, hu = ["title"], gu = ["onClick"], xu = { class: "chat-composer sp-composer" }, mu = {
  key: 0,
  class: "sp-composer-error composer-error",
  role: "alert",
  "data-sp-test": "send-error"
}, yu = {
  key: 1,
  class: "chat-tools",
  "data-sp-test": "chat-tools"
}, bu = {
  class: "chat-tool-options",
  role: "tablist",
  "aria-label": "更多功能"
}, vu = {
  key: 0,
  class: "sticker-panel",
  "data-sp-test": "sticker-panel"
}, wu = {
  key: 0,
  class: "sticker-empty"
}, _u = {
  key: 1,
  class: "sticker-grid"
}, ku = ["data-sticker-name", "title", "aria-label", "onClick"], $u = ["src", "alt"], Su = { class: "sticker-name" }, Cu = {
  key: 1,
  class: "emoji-panel",
  "data-sp-test": "emoji-panel"
}, Eu = ["aria-label", "onClick"], Au = { class: "chat-input-row" }, Mu = ["aria-expanded"], Tu = ["disabled"], zu = /* @__PURE__ */ xe({
  __name: "ChatDetail",
  props: {
    conversation: {}
  },
  emits: ["back"],
  setup(e, { emit: t }) {
    const n = e, o = t, r = F(() => n.conversation.kind === "group"), s = F(() => ap(n.conversation.kind, n.conversation.name)), i = F(() => bp(n.conversation.kind, n.conversation.name)), a = F(() => {
      var j;
      return ((j = C.state) == null ? void 0 : j.profile.contacts) ?? [];
    }), l = F(() => {
      var j;
      return ((j = C.state) == null ? void 0 : j.profile.groups) ?? [];
    }), f = F(() => {
      var j;
      return ((j = C.state) == null ? void 0 : j.profile.user.avatar) ?? "";
    }), d = F(() => {
      const j = /* @__PURE__ */ new Map();
      for (const O of Wo()) j.set(O.id, O);
      return j;
    }), p = F(() => {
      if (r.value) {
        const O = l.value.find((N) => N.name === n.conversation.name);
        return (O == null ? void 0 : O.chatBg) ?? "";
      }
      const j = a.value.find(
        (O) => (O.nickname || O.name) === n.conversation.name || O.nickname === n.conversation.title
      );
      return (j == null ? void 0 : j.chatBg) ?? "";
    }), h = F(() => p.value !== ""), x = F(
      () => p.value ? { backgroundImage: `url("${p.value.replace(/"/g, "%22")}")` } : {}
    );
    function g(j) {
      if (n.conversation.kind === "private") return n.conversation.avatar;
      const O = a.value.find((N) => N.nickname === j || N.name === j);
      return (O == null ? void 0 : O.avatar) ?? "";
    }
    function y(j) {
      return j.kind === "private" ? n.conversation.avatar : g(j.sender);
    }
    function w(j) {
      return j.quotedId ? Dp(j.quotedId, j.quotedSender, d.value.get(j.quotedId)) : "";
    }
    function k(j) {
      var Q;
      const N = (((Q = C.state) == null ? void 0 : Q.assets.stickers) ?? []).find((Ee) => Ee.name === j);
      return (N == null ? void 0 : N.url) ?? "";
    }
    function P(j, O) {
      const N = O ? ms(j) : j, Q = [], Ee = /\[表情[：:]([^\]\n]+)\]/g;
      let tn = 0, u;
      for (; (u = Ee.exec(N)) !== null; ) {
        const m = k(u[1].trim());
        m && (u.index > tn && Q.push({ kind: "text", value: N.slice(tn, u.index) }), Q.push({ kind: "sticker", name: u[1].trim(), url: m }), tn = Ee.lastIndex);
      }
      return tn < N.length && Q.push({ kind: "text", value: N.slice(tn) }), Q.length === 0 && Q.push({ kind: "text", value: N }), Q;
    }
    function L(j) {
      const O = /^(\d{4})-(\d{2})-(\d{2})/.exec(j.dateTime);
      return O ? `${Number(O[1])}年${Number(O[2])}月${Number(O[3])}日` : "";
    }
    function K(j) {
      const O = new Date(j);
      return Number.isFinite(O.getTime()) ? `${O.getFullYear()}年${O.getMonth() + 1}月${O.getDate()}日` : "";
    }
    const Z = F(() => {
      const j = [];
      let O = "";
      for (const N of s.value) {
        const Q = L(N), Ee = Q !== O;
        Q !== "" && (O = Q), j.push({ type: "record", key: "r-" + N.id, record: N, dateLabel: Q, showDate: Ee });
      }
      for (const N of i.value) {
        const Q = K(N.createdAt), Ee = Q !== O;
        Q !== "" && (O = Q), j.push({ type: "local", key: "l-" + N.id, bubble: N, dateLabel: Q, showDate: Ee });
      }
      return j;
    }), H = /* @__PURE__ */ ae(""), D = /* @__PURE__ */ ae(null), W = /* @__PURE__ */ ae(null), me = /* @__PURE__ */ ae(null), oe = F(() => H.value.trim().length > 0), q = /* @__PURE__ */ ae(!1), re = /* @__PURE__ */ ae("none"), Fe = F(() => {
      var j;
      return ((j = C.state) == null ? void 0 : j.assets.stickers) ?? [];
    }), Mt = ["😀", "😄", "😁", "😊", "🥰", "😍", "😘", "😳", "🥺", "😭", "😤", "😡", "😴", "🤔", "🙃", "😎", "🤗", "😋", "😜", "🤭", "😶", "😔", "🥳", "😇", "👍", "👏", "🙏", "❤️", "💔", "✨", "🌸", "🎉", "☕", "🌙", "⭐", "🍀"];
    function Ft() {
      q.value = !q.value, q.value || (re.value = "none");
    }
    function we(j) {
      re.value = re.value === j ? "none" : j;
    }
    function se(j) {
      D.value !== null && (D.value = null), H.value = H.value + j, q.value = !1, re.value = "none", sn(() => {
        var O;
        He(), (O = W.value) == null || O.focus(), st();
      });
    }
    function ce(j) {
      se(`[表情：${j}]`);
    }
    function bt(j) {
      se(j);
    }
    function st() {
      const j = me.value;
      j && (j.scrollTop = j.scrollHeight);
    }
    function He() {
      const j = W.value;
      if (!j) return;
      j.style.height = "auto";
      const O = Math.min(Math.max(j.scrollHeight, 38), 96);
      j.style.height = `${O}px`;
    }
    function Be() {
      D.value !== null && (D.value = null), He();
    }
    function Jn() {
      if (!oe.value) return;
      const j = Cp(n.conversation.kind, n.conversation.name, H.value);
      if (!j.ok) {
        D.value = j.error ?? "发送失败，请稍后重试。";
        return;
      }
      H.value = "", D.value = null, q.value = !1, re.value = "none", sn(() => {
        var O;
        He(), st(), (O = W.value) == null || O.focus();
      });
    }
    function Xn(j) {
      const O = wp(j);
      if (!O.ok) {
        D.value = O.error ?? "撤回失败，请稍后重试。";
        return;
      }
      D.value = null, sn(() => {
        He(), st();
      });
    }
    return Bo(() => {
      li(n.conversation.kind, n.conversation.name), ci(n.conversation.kind, n.conversation.name), sn(() => {
        st(), He();
      });
    }), We(
      () => [s.value.length, i.value.length],
      async () => {
        ci(n.conversation.kind, n.conversation.name), await sn(), st();
      }
    ), Wn(() => {
      li(null);
    }), (j, O) => (b(), v("div", {
      class: "chat-detail chat-custom-css-enabled sp-chat",
      "data-sp-test": "chat",
      "data-conversation-kind": e.conversation.kind,
      "data-conversation-name": e.conversation.name
    }, [
      c("header", Bp, [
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
        c("div", Vp, [
          _e(Dn, {
            src: e.conversation.avatar,
            name: e.conversation.title,
            size: "md"
          }, null, 8, ["src", "name"]),
          c("div", Up, [
            c("span", qp, $(e.conversation.title), 1),
            c("span", Yp, [
              O[5] || (O[5] = c("span", {
                class: "chat-online-dot",
                "aria-hidden": "true"
              }, null, -1)),
              gt(" " + $(r.value ? "群聊" : "在线"), 1)
            ])
          ])
        ]),
        O[6] || (O[6] = Le('<span class="chat-header-icons" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"></path></svg><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"></circle><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"></path></svg></span>', 1))
      ]),
      c("div", {
        ref_key: "scrollerRef",
        ref: me,
        class: Se(["chat-detail-body chat-messages sp-chat-messages", { "chat-detail-body--wallpaper": h.value }]),
        style: ye(x.value),
        "data-sp-test": "chat-messages",
        role: "log",
        "aria-live": "polite",
        "aria-label": e.conversation.title + "的聊天记录"
      }, [
        Z.value.length === 0 ? (b(), v("div", Wp, [
          O[7] || (O[7] = c("div", {
            class: "sp-chat-empty-icon",
            "aria-hidden": "true"
          }, "💬", -1)),
          c("p", Gp, $(r.value ? "群里还没有消息" : "还没有收到消息"), 1),
          c("p", Jp, $(r.value ? "AI 回复里用「群聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。" : "AI 回复里用「私聊：" + e.conversation.title + "」写下的消息，会自动出现在这里。"), 1)
        ])) : J("", !0),
        (b(!0), v(U, null, be(Z.value, (N) => (b(), v(U, {
          key: N.key
        }, [
          N.showDate && N.dateLabel ? (b(), v("div", Xp, $(N.dateLabel), 1)) : J("", !0),
          N.type === "record" ? (b(), v("div", {
            key: 1,
            class: "msg-row msg-row--in sp-msg sp-msg--in",
            "data-sp-test": "message",
            "data-message-id": N.record.id,
            "data-conversation-kind": N.record.kind,
            "data-sender": N.record.sender,
            "data-raw-text": N.record.text,
            title: "消息编号：" + N.record.id
          }, [
            _e(Dn, {
              src: y(N.record),
              name: N.record.sender,
              size: "md"
            }, null, 8, ["src", "name"]),
            c("div", Zp, [
              r.value ? (b(), v("span", eu, $(N.record.sender), 1)) : J("", !0),
              c("div", tu, [
                N.record.quotedId ? (b(), v("div", {
                  key: 0,
                  class: "msg-quote sp-quote",
                  "data-sp-test": "quote",
                  "data-quoted-id": N.record.quotedId,
                  title: "引用编号：" + N.record.quotedId
                }, [
                  c("span", ou, $(w(N.record)), 1)
                ], 8, nu)) : J("", !0),
                c("div", ru, [
                  (b(!0), v(U, null, be(P(N.record.text, !0), (Q, Ee) => (b(), v(U, { key: Ee }, [
                    Q.kind === "sticker" ? (b(), v("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: Q.url,
                      alt: "[表情：" + Q.name + "]",
                      loading: "lazy"
                    }, null, 8, su)) : (b(), v(U, { key: 1 }, [
                      gt($(Q.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("time", {
                class: "msg-time sp-msg-time",
                datetime: N.record.dateTime
              }, $(N.record.time), 9, iu)
            ])
          ], 8, Qp)) : (b(), v("div", {
            key: 2,
            class: "msg-row msg-row--out sp-msg sp-msg--out",
            "data-sp-test": "local-message",
            "data-message-id": N.bubble.id,
            "data-local-status": N.bubble.status,
            title: "消息编号：" + N.bubble.id
          }, [
            c("div", lu, [
              c("div", cu, [
                c("div", fu, [
                  (b(!0), v(U, null, be(P(N.bubble.text, !1), (Q, Ee) => (b(), v(U, { key: Ee }, [
                    Q.kind === "sticker" ? (b(), v("img", {
                      key: 0,
                      class: "msg-sticker",
                      src: Q.url,
                      alt: "[表情：" + Q.name + "]",
                      loading: "lazy"
                    }, null, 8, du)) : (b(), v(U, { key: 1 }, [
                      gt($(Q.value), 1)
                    ], 64))
                  ], 64))), 128))
                ])
              ]),
              c("div", pu, [
                c("time", uu, $(ie(jp)(N.bubble.createdAt)), 1),
                c("span", {
                  class: Se(["msg-status", "msg-status--" + N.bubble.status]),
                  title: "消息编号：" + N.bubble.id
                }, $(N.bubble.status === "pending" ? "待发送" : N.bubble.status === "sent" ? "已发送到酒馆" : "已展开到酒馆"), 11, hu),
                N.bubble.status === "pending" ? (b(), v("button", {
                  key: 0,
                  type: "button",
                  class: "msg-recall",
                  "data-sp-test": "recall-local",
                  "aria-label": "撤回这条待发送消息",
                  title: "撤回：把这条消息的 (编号) 从酒馆输入栏移除",
                  onClick: (Q) => Xn(N.bubble.id)
                }, "撤回", 8, gu)) : J("", !0)
              ]),
              O[8] || (O[8] = c("div", { class: "sp-local-note msg-local-note" }, "本机气泡 · 不写入总账、不保存到角色卡", -1))
            ]),
            _e(Dn, {
              src: f.value,
              name: "我",
              size: "md"
            }, null, 8, ["src"])
          ], 8, au))
        ], 64))), 128))
      ], 14, Kp),
      c("footer", xu, [
        D.value ? (b(), v("div", mu, "⚠️ " + $(D.value), 1)) : J("", !0),
        q.value ? (b(), v("div", yu, [
          c("div", bu, [
            c("button", {
              type: "button",
              class: Se(["chat-tool-btn", { "chat-tool-btn--active": re.value === "stickers" }]),
              "data-sp-test": "tool-stickers",
              onClick: O[1] || (O[1] = (N) => we("stickers"))
            }, [...O[9] || (O[9] = [
              c("span", {
                class: "chat-tool-ico",
                "aria-hidden": "true"
              }, "😀", -1),
              c("span", null, "表情包", -1)
            ])], 2),
            c("button", {
              type: "button",
              class: Se(["chat-tool-btn", { "chat-tool-btn--active": re.value === "emoji" }]),
              "data-sp-test": "tool-emoji",
              onClick: O[2] || (O[2] = (N) => we("emoji"))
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
          re.value === "stickers" ? (b(), v("div", vu, [
            Fe.value.length === 0 ? (b(), v("p", wu, "角色卡里还没有表情包。")) : (b(), v("div", _u, [
              (b(!0), v(U, null, be(Fe.value, (N) => (b(), v("button", {
                key: N.name + N.url,
                type: "button",
                class: "sticker-item",
                "data-sp-test": "sticker-item",
                "data-sticker-name": N.name,
                title: N.name,
                "aria-label": "发送表情包：" + N.name,
                onClick: (Q) => ce(N.name)
              }, [
                c("img", {
                  class: "sticker-img",
                  src: N.url,
                  alt: N.name,
                  loading: "lazy",
                  draggable: "false"
                }, null, 8, $u),
                c("span", Su, $(N.name), 1)
              ], 8, ku))), 128))
            ]))
          ])) : re.value === "emoji" ? (b(), v("div", Cu, [
            (b(), v(U, null, be(Mt, (N) => c("button", {
              key: N,
              type: "button",
              class: "emoji-item",
              "data-sp-test": "emoji-item",
              "aria-label": "插入表情 " + N,
              onClick: (Q) => bt(N)
            }, $(N), 9, Eu)), 64))
          ])) : J("", !0)
        ])) : J("", !0),
        c("div", Au, [
          c("button", {
            type: "button",
            class: Se(["chat-plus", { "chat-plus--open": q.value }]),
            "data-sp-test": "chat-plus",
            "aria-label": "更多功能",
            title: "更多功能：表情包 / Emoji",
            "aria-expanded": q.value,
            onClick: Ft
          }, "＋", 10, Mu),
          bo(c("textarea", {
            ref_key: "inputRef",
            ref: W,
            "onUpdate:modelValue": O[3] || (O[3] = (N) => H.value = N),
            class: "chat-input sp-composer-input",
            "data-sp-test": "message-input",
            rows: "1",
            placeholder: "发送消息...",
            "aria-label": "输入消息",
            title: "Enter 换行；点右侧纸飞机把消息放进预发送队列",
            onInput: Be
          }, null, 544), [
            [Wa, H.value]
          ]),
          c("button", {
            type: "button",
            class: "chat-send sp-send",
            "data-sp-test": "message-send",
            "aria-label": "发送消息",
            title: "发送到酒馆预发送队列",
            disabled: !oe.value,
            onClick: Jn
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
          ])], 8, Tu)
        ])
      ])
    ], 8, Hp));
  }
}), Nu = {
  class: "messages-app sp-conversations",
  "data-sp-test": "conversation-list"
}, Iu = { class: "old-header messages-header" }, Ou = { class: "header-title" }, Ru = {
  key: 0,
  class: "conversation-scroll"
}, Du = {
  key: 0,
  class: "sp-section-empty old-empty"
}, ju = ["data-conversation-kind", "data-conversation-name", "aria-label", "onClick"], Pu = { class: "conversation-main sp-conversation-main" }, Fu = { class: "conversation-top" }, Lu = { class: "conversation-name sp-conversation-name" }, Hu = {
  key: 0,
  class: "conversation-time sp-conversation-time"
}, Bu = {
  key: 0,
  class: "conv-unread-badge",
  "data-sp-test": "unread-badge"
}, Vu = {
  key: 1,
  class: "conversation-tag"
}, Uu = {
  key: 1,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-contacts"
}, qu = {
  key: 2,
  class: "sp-section-empty old-empty",
  "data-sp-test": "no-groups"
}, Yu = {
  key: 1,
  class: "conversation-scroll friends-scroll"
}, Ku = {
  key: 0,
  class: "sp-section-empty old-empty"
}, Wu = ["data-conversation-kind", "data-conversation-name", "onClick"], Gu = { class: "conversation-main" }, Ju = { class: "conversation-top" }, Xu = { class: "conversation-name" }, Qu = {
  class: "bottom-tabbar",
  role: "tablist",
  "aria-label": "消息页签"
}, Zu = ["aria-selected"], eh = ["aria-selected"], th = /* @__PURE__ */ xe({
  __name: "ConversationList",
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, o = F(() => lp()), r = F(() => {
      const f = /* @__PURE__ */ new Map();
      for (const d of Wo()) {
        if (d.unread !== !0) continue;
        const p = co(d.kind, d.conversationName);
        f.set(p, (f.get(p) ?? 0) + 1);
      }
      return f;
    }), s = F(() => [...o.value.private, ...o.value.group].sort((d, p) => {
      var g, y;
      const h = ((g = d.latest) == null ? void 0 : g.dateTime) ?? "", x = ((y = p.latest) == null ? void 0 : y.dateTime) ?? "";
      return h !== x ? x.localeCompare(h) : d.latest && !p.latest ? -1 : !d.latest && p.latest ? 1 : 0;
    })), i = /* @__PURE__ */ ae("messages"), a = F(() => {
      var d, p;
      const f = ((p = (d = C.state) == null ? void 0 : d.profile.user) == null ? void 0 : p.chatListBg) ?? "";
      return f ? { backgroundImage: `url("${f.replace(/"/g, "%22")}")` } : {};
    }), l = F(() => {
      var f, d;
      return (((d = (f = C.state) == null ? void 0 : f.profile.user) == null ? void 0 : d.chatListBg) ?? "") !== "";
    });
    return (f, d) => (b(), v("div", Nu, [
      c("header", Iu, [
        c("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "messages-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: d[0] || (d[0] = //@ts-ignore
          (...p) => ie(hn) && ie(hn)(...p))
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
        c("h1", Ou, $(i.value === "messages" ? "消息" : "新朋友"), 1),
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
        class: Se(["conversation-area", { "conversation-area--wallpaper": l.value }]),
        style: ye(a.value)
      }, [
        i.value === "messages" ? (b(), v("div", Ru, [
          s.value.length === 0 ? (b(), v("p", Du, "还没有联系人或群聊。角色卡里内置的角色会显示在这里。")) : J("", !0),
          (b(!0), v(U, null, be(s.value, (p) => (b(), v("button", {
            key: p.key,
            type: "button",
            class: "conversation-card sp-conversation",
            "data-sp-test": "conversation",
            "data-conversation-kind": p.kind,
            "data-conversation-name": p.name,
            "aria-label": p.kind === "group" ? "打开群聊" : "打开与" + p.title + "的聊天",
            onClick: (h) => n("select", p)
          }, [
            _e(Dn, {
              src: p.avatar,
              name: p.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            c("span", Pu, [
              c("span", Fu, [
                c("span", Lu, $(p.title), 1),
                p.latest ? (b(), v("time", Hu, $(p.latest.time), 1)) : J("", !0)
              ]),
              c("span", {
                class: Se(["conversation-preview sp-conversation-preview", { "conversation-preview--empty": !p.latest }])
              }, $(ie(Pp)(p.latest)), 3)
            ]),
            r.value.get(p.key) ? (b(), v("span", Bu, $(r.value.get(p.key)), 1)) : p.kind === "group" ? (b(), v("span", Vu, "群")) : J("", !0)
          ], 8, ju))), 128)),
          o.value.private.length === 0 ? (b(), v("p", Uu, "还没有联系人。")) : J("", !0),
          o.value.group.length === 0 ? (b(), v("p", qu, "还没有群聊。")) : J("", !0)
        ])) : (b(), v("div", Yu, [
          o.value.private.length === 0 ? (b(), v("p", Ku, "还没有联系人。")) : J("", !0),
          (b(!0), v(U, null, be(o.value.private, (p) => (b(), v("button", {
            key: p.key,
            type: "button",
            class: "conversation-card friend-card",
            "data-sp-test": "friend",
            "data-conversation-kind": p.kind,
            "data-conversation-name": p.name,
            onClick: (h) => n("select", p)
          }, [
            _e(Dn, {
              src: p.avatar,
              name: p.title,
              size: "lg"
            }, null, 8, ["src", "name"]),
            c("span", Gu, [
              c("span", Ju, [
                c("span", Xu, $(p.title), 1)
              ]),
              d[5] || (d[5] = c("span", { class: "conversation-preview" }, "点这里开始私聊", -1))
            ]),
            d[6] || (d[6] = c("span", {
              class: "friend-online-dot",
              "aria-hidden": "true"
            }, null, -1))
          ], 8, Wu))), 128))
        ]))
      ], 6),
      c("nav", Qu, [
        c("button", {
          type: "button",
          role: "tab",
          class: Se(["tab-item", { "tab-item--active": i.value === "messages" }]),
          "aria-selected": i.value === "messages",
          "data-sp-test": "tab-messages",
          onClick: d[1] || (d[1] = (p) => i.value = "messages")
        }, [...d[7] || (d[7] = [
          Le('<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"></path><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"></circle></svg><span>消息</span>', 2)
        ])], 10, Zu),
        c("button", {
          type: "button",
          role: "tab",
          class: Se(["tab-item", { "tab-item--active": i.value === "friends" }]),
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
        ])], 10, eh)
      ])
    ]));
  }
}), nh = {
  class: "sp-messages",
  "data-sp-test": "messages-app"
}, oh = /* @__PURE__ */ xe({
  __name: "MessagesApp",
  setup(e) {
    const t = /* @__PURE__ */ ae(null);
    We(
      () => C.state,
      (r, s) => {
        r !== s && (t.value = null);
      }
    );
    function n(r) {
      t.value = r;
    }
    function o() {
      t.value = null;
    }
    return (r, s) => (b(), v("div", nh, [
      t.value ? (b(), Dt(zu, {
        key: t.value.key,
        conversation: t.value,
        onBack: o
      }, null, 8, ["conversation"])) : (b(), Dt(th, {
        key: 1,
        onSelect: n
      }))
    ]));
  }
}), rh = {
  id: "messages",
  title: "消息",
  icon: "💬",
  order: 10,
  component: oh,
  chrome: "none"
}, sh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ih = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), v("div", sh, [...n[0] || (n[0] = [
      Le('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #c7d2fe;border-radius:18px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，论坛的板块、帖子与回复等功能尚未迁移；这个页面不会读取或写入论坛数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), ah = {
  id: "forum",
  title: "论坛",
  icon: "🗣️",
  order: 20,
  component: ih
}, lh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ch = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), v("div", lh, [...n[0] || (n[0] = [
      Le('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fbcfe8;border-radius:18px;background:linear-gradient(135deg,#fdf2f8 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#be185d;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #f5d0e6;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，动态的发布、浏览、点赞与评论等功能尚未迁移；这个页面不会读取或写入动态数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), fh = {
  id: "dynamic",
  title: "动态",
  icon: "✨",
  order: 30,
  component: ch
}, fl = ["name", "title", "label", "place", "location"], dh = ["description", "desc", "intro", "summary", "note"], dl = ["subLocations", "subPlaces", "children", "locations", "places", "spots", "items"];
function To(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function pl(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Dr(e, t) {
  for (const n of t) {
    const o = pl(e[n]);
    if (o) return o;
  }
  return "";
}
function ul(e, t) {
  if (!Array.isArray(e) || t > 2) return [];
  const n = [];
  for (const o of e) {
    if (typeof o == "string") {
      const s = o.trim();
      s && n.push(s);
      continue;
    }
    if (!To(o)) continue;
    const r = Dr(o, fl);
    r && n.push(r);
    for (const s of dl)
      Array.isArray(o[s]) && n.push(...ul(o[s], t + 1));
  }
  return n;
}
function ph(e) {
  for (const t of dl)
    if (Array.isArray(e[t])) return ul(e[t], 0);
  return [];
}
function uh(e) {
  if (!To(e)) return [];
  if (Array.isArray(e.districts)) return e.districts;
  for (const t of ["areas", "regions", "places", "locations"])
    if (Array.isArray(e[t])) return e[t];
  return [];
}
function hh(e) {
  const t = To(e) ? pl(e.name) : "", n = [];
  for (const o of uh(e)) {
    if (typeof o == "string") {
      const i = o.trim();
      i && n.push({ key: `place-${n.length}`, name: i, description: "", subPlaces: [] });
      continue;
    }
    if (!To(o)) continue;
    const r = Dr(o, fl), s = ph(o);
    !r && s.length === 0 || n.push({
      key: `place-${n.length}`,
      name: r || "未命名地点",
      description: Dr(o, dh),
      subPlaces: s
    });
  }
  return { mapName: t, places: n };
}
const gh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, xh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, mh = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", gap: "3px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, yh = { style: { "font-size": "22px", "font-weight": "700", "line-height": "1.35", "letter-spacing": "0.02em", color: "#0f172a", "overflow-wrap": "anywhere" } }, bh = { style: { "font-size": "12px", "line-height": "1.5", color: "#64748b" } }, vh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, wh = { style: { display: "flex", "align-items": "flex-start", gap: "9px" } }, _h = { style: { "min-width": "0", flex: "1 1 auto" } }, kh = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, $h = {
  key: 0,
  style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#64748b", "overflow-wrap": "anywhere" }
}, Sh = {
  key: 0,
  style: { "margin-left": "26px", "padding-top": "8px", "border-top": "1px dashed #e2e8f0" }
}, Ch = { style: { display: "flex", "flex-wrap": "wrap", gap: "6px" } }, Eh = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Ah = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Mh = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    const t = F(() => {
      var s, i;
      return hh(((i = (s = C.state) == null ? void 0 : s.assets) == null ? void 0 : i.map) ?? null);
    }), n = F(() => t.value.mapName), o = F(() => t.value.places), r = F(() => C.state !== null);
    return (s, i) => (b(), v("div", gh, [
      c("div", xh, [
        n.value ? (b(), v("section", mh, [
          i[0] || (i[0] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "内置地图"),
            c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "只读")
          ], -1)),
          c("div", yh, $(n.value), 1),
          c("div", bh, $(o.value.length > 0 ? `共 ${o.value.length} 个地区` : "地图已读取，暂无地点条目"), 1)
        ])) : J("", !0),
        o.value.length > 0 ? (b(), v(U, { key: 1 }, [
          c("div", vh, [
            i[1] || (i[1] = c("span", null, "地区", -1)),
            c("span", null, "共 " + $(o.value.length) + " 个", 1)
          ]),
          (b(!0), v(U, null, be(o.value, (a) => (b(), v("article", {
            key: a.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "13px 14px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", wh, [
              i[2] || (i[2] = c("span", {
                style: { flex: "0 0 auto", "font-size": "17px", "line-height": "1.3" },
                "aria-hidden": "true"
              }, "📍", -1)),
              c("div", _h, [
                c("div", kh, $(a.name), 1),
                a.description ? (b(), v("div", $h, $(a.description), 1)) : J("", !0)
              ])
            ]),
            a.subPlaces.length > 0 ? (b(), v("div", Sh, [
              i[3] || (i[3] = c("div", { style: { "margin-bottom": "6px", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.06em", color: "#94a3b8" } }, "子地点", -1)),
              c("div", Ch, [
                (b(!0), v(U, null, be(a.subPlaces, (l, f) => (b(), v("span", {
                  key: `${a.key}-sub-${f}`,
                  style: { display: "inline-block", "max-width": "100%", padding: "3px 8px", "border-radius": "999px", background: "#f1f5f9", color: "#475569", "font-size": "12px", "line-height": "1.4", "overflow-wrap": "anywhere" }
                }, $(l), 1))), 128))
              ])
            ])) : J("", !0)
          ]))), 128)),
          i[4] || (i[4] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, "以上为角色卡内置地图素材，当前版本只读展示。", -1))
        ], 64)) : (b(), v("div", Eh, [
          i[5] || (i[5] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗺️", -1)),
          i[6] || (i[6] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无地图数据", -1)),
          c("div", Ah, $(r.value ? "这张角色卡还没有内置地图地点。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Th = {
  id: "map",
  title: "地图",
  icon: "🗺️",
  order: 40,
  component: Mh
}, zh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Nh = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Ih = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Oh = {
  "aria-live": "polite",
  style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 14px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 70%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, Rh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, Dh = {
  key: 0,
  style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#dcfce7", color: "#15803d", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" }
}, jh = {
  key: 0,
  style: { "font-size": "16px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" }
}, Ph = {
  key: 1,
  style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#94a3b8" }
}, Fh = {
  key: 2,
  style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" }
}, Lh = { style: { "margin-top": "4px", "font-size": "12px", "line-height": "1.55", color: "#475569", "overflow-wrap": "anywhere" } }, Hh = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, Bh = { style: { display: "flex", "flex-direction": "column", gap: "8px" } }, Vh = ["aria-pressed", "aria-label", "onClick"], Uh = {
  style: { flex: "0 0 auto", width: "30px", height: "30px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", color: "#4f46e5", "font-size": "13px" },
  "aria-hidden": "true"
}, qh = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Yh = { style: { "font-size": "14px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Kh = { style: { "font-size": "12px", "line-height": "1.4", color: "#64748b", "overflow-wrap": "anywhere" } }, Wh = { style: { flex: "0 0 auto", "font-size": "11px", "font-weight": "600", color: "#4f46e5", "white-space": "nowrap" } }, Gh = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Jh = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Xh = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    const t = F(() => {
      var k, P;
      const y = (P = (k = C.state) == null ? void 0 : k.assets) == null ? void 0 : P.music;
      if (!Array.isArray(y)) return [];
      const w = [];
      for (const L of y) {
        if (!L || typeof L != "object") continue;
        const K = typeof L.url == "string" ? L.url.trim() : "";
        if (!K) continue;
        const Z = typeof L.title == "string" && L.title.trim() ? L.title.trim() : "未命名曲目", H = typeof L.artist == "string" && L.artist.trim() ? L.artist.trim() : "未知歌手";
        w.push({ index: w.length, title: Z, artist: H, url: K });
      }
      return w;
    }), n = F(() => t.value.length), o = F(() => C.state !== null), r = /* @__PURE__ */ ae(null), s = /* @__PURE__ */ ae(!1), i = /* @__PURE__ */ ae(""), a = F(() => {
      const y = r.value;
      return y === null ? null : t.value.find((w) => w.index === y) ?? null;
    }), l = F(() => a.value ? i.value ? i.value : s.value ? "正在播放" : "已暂停" : "点击下方曲目即可播放或暂停。");
    let f = null, d = 0;
    function p() {
      if (!f) return;
      const y = f;
      f = null, y.onended = null, y.onerror = null;
      try {
        y.pause();
      } catch {
      }
      try {
        y.removeAttribute("src"), y.load();
      } catch {
      }
    }
    function h() {
      d += 1, p(), r.value = null, s.value = !1, i.value = "";
    }
    async function x(y) {
      if (typeof Audio > "u") {
        s.value = !1, i.value = "当前环境不支持音频播放。";
        return;
      }
      const w = ++d, k = new Audio(y.url);
      k.onended = () => {
        w === d && (s.value = !1, i.value = "已播放完毕");
      }, k.onerror = () => {
        w === d && (s.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。");
      }, f = k;
      try {
        const P = k.play();
        if (P && typeof P.then == "function" && await P, w !== d) {
          try {
            k.pause();
          } catch {
          }
          return;
        }
        s.value = !0;
      } catch {
        if (w !== d) return;
        s.value = !1, i.value = "无法播放这首音频，可能是地址失效或当前环境不支持。";
      }
    }
    function g(y) {
      const w = t.value.find((k) => k.index === y);
      if (w) {
        if (r.value === y && f && s.value) {
          try {
            f.pause();
          } catch {
          }
          s.value = !1, i.value = "";
          return;
        }
        p(), d += 1, r.value = y, s.value = !1, i.value = "", x(w);
      }
    }
    return We(t, (y) => {
      r.value !== null && !y.some((w) => w.index === r.value) && h();
    }), We(() => C.state, () => h()), ya(() => h()), Wn(() => h()), (y, w) => (b(), v("div", zh, [
      c("div", Nh, [
        n.value > 0 ? (b(), v(U, { key: 0 }, [
          c("div", Ih, [
            w[0] || (w[0] = c("span", null, "内置音乐", -1)),
            c("span", null, "共 " + $(n.value) + " 首", 1)
          ]),
          c("section", Oh, [
            c("div", Rh, [
              w[1] || (w[1] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "当前曲目", -1)),
              s.value ? (b(), v("span", Dh, "正在播放")) : J("", !0)
            ]),
            a.value ? (b(), v("div", jh, $(a.value.title), 1)) : (b(), v("div", Ph, "未选择曲目")),
            a.value ? (b(), v("div", Fh, $(a.value.artist), 1)) : J("", !0),
            c("div", Lh, $(l.value), 1)
          ]),
          c("div", Hh, [
            w[2] || (w[2] = c("span", null, "全部曲目", -1)),
            c("span", null, $(n.value) + " 首 · 点击播放", 1)
          ]),
          c("div", Bh, [
            (b(!0), v(U, null, be(t.value, (k) => (b(), v("button", {
              key: k.index,
              type: "button",
              "aria-pressed": r.value === k.index && s.value,
              "aria-label": `${r.value === k.index && s.value ? "暂停" : "播放"} ${k.title} - ${k.artist}`,
              style: ye([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "10px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, r.value === k.index ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
              onClick: (P) => g(k.index)
            }, [
              c("span", Uh, $(r.value === k.index && s.value ? "⏸" : "▶"), 1),
              c("span", qh, [
                c("span", Yh, $(k.title), 1),
                c("span", Kh, $(k.artist), 1)
              ]),
              c("span", Wh, $(r.value === k.index && s.value ? "暂停" : "播放"), 1)
            ], 12, Vh))), 128))
          ]),
          w[3] || (w[3] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。 ", -1))
        ], 64)) : (b(), v("div", Gh, [
          w[4] || (w[4] = c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🎵", -1)),
          w[5] || (w[5] = c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无音乐", -1)),
          c("div", Jh, $(o.value ? "这张角色卡还没有内置音乐。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ]))
      ])
    ]));
  }
}), Qh = {
  id: "music",
  title: "音乐",
  icon: "🎵",
  order: 50,
  component: Xh
}, Zh = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, eg = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), v("div", Zh, [...n[0] || (n[0] = [
      Le('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fecaca;border-radius:18px;background:linear-gradient(135deg,#fef2f2 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b91c1c;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fecaca;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，直播列表、直播间与弹幕互动等功能尚未迁移；这个页面不会读取或写入直播数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), tg = {
  id: "live",
  title: "直播",
  icon: "📺",
  order: 60,
  component: eg
}, ng = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, og = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), v("div", ng, [...n[0] || (n[0] = [
      Le('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bae6fd;border-radius:18px;background:linear-gradient(135deg,#f0f9ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0369a1;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bae6fd;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，相机拍摄、滤镜与图片保存等功能尚未迁移；这个页面不会访问相机，也不会读取或写入图片数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), rg = {
  id: "camera",
  title: "相机",
  icon: "📷",
  order: 70,
  component: og
}, xi = ["日", "一", "二", "三", "四", "五", "六"], mi = 64;
function Ue(e) {
  return String(e).padStart(2, "0");
}
function jr(e) {
  return `${e.getFullYear()}-${Ue(e.getMonth() + 1)}-${Ue(e.getDate())}`;
}
function gn(e) {
  if (typeof e != "string") return null;
  const t = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(e.trim());
  if (!t) return null;
  const n = Number(t[1]), o = Number(t[2]), r = Number(t[3]), s = new Date(n, o - 1, r);
  return s.getFullYear() !== n || s.getMonth() !== o - 1 || s.getDate() !== r ? null : { date: `${n}-${Ue(o)}-${Ue(r)}`, year: n, month: o, day: r };
}
function hl(e) {
  if (e instanceof Date && Number.isFinite(e.getTime()))
    return { date: jr(e), year: e.getFullYear(), month: e.getMonth() + 1, day: e.getDate() };
  if (typeof e == "string") {
    const n = gn(e);
    if (n) return n;
  }
  const t = /* @__PURE__ */ new Date();
  return { date: jr(t), year: t.getFullYear(), month: t.getMonth() + 1, day: t.getDate() };
}
function sg(e) {
  return e === "all" || e === "private" || e === "group";
}
function ig(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (t === "") return "（无正文）";
  const n = Array.from(t);
  return n.length > mi ? `${n.slice(0, mi).join("")}…` : t;
}
function ag(e) {
  if (typeof e != "object" || e === null) return [];
  const t = e.records;
  return Array.isArray(t) ? t : [];
}
function lg(e) {
  var n;
  const t = [];
  for (const o of ag(e)) {
    if (typeof o != "object" || o === null) continue;
    const r = o;
    if (r.kind !== "private" && r.kind !== "group" || typeof r.text != "string" || typeof r.dateTime != "string") continue;
    const s = gn(r.dateTime);
    s && t.push({
      id: typeof r.id == "string" ? r.id : "",
      kind: r.kind,
      conversationName: typeof r.conversationName == "string" ? r.conversationName : "",
      sender: typeof r.sender == "string" ? r.sender : "",
      text: r.text,
      dateTime: s.date,
      time: typeof r.time == "string" && r.time !== "" ? r.time : ((n = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(r.dateTime)) == null ? void 0 : n[1]) ?? ""
    });
  }
  return t;
}
function cg(e, t) {
  return `${e}年 ${t}月`;
}
function fg(e) {
  const t = gn(e);
  return t ? new Date(t.year, t.month - 1, t.day).getDay() : 0;
}
function gl(e, t, n) {
  return e === n.year && t === n.month ? n.date : `${e}-${Ue(t)}-01`;
}
function dg(e, t = {}) {
  const n = hl(t.today), o = sg(t.kind) ? t.kind : "all";
  let r = Number.isInteger(t.viewYear) ? Number(t.viewYear) : n.year, s = Number.isInteger(t.viewMonth) ? Number(t.viewMonth) : n.month;
  s < 1 && (s = 12, r -= 1), s > 12 && (s = 1, r += 1);
  const i = lg(e), a = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const D of i) {
    const W = D.kind === "private" ? a : l;
    W.set(D.dateTime, (W.get(D.dateTime) ?? 0) + 1);
  }
  const f = (D, W) => W === "private" ? o === "group" ? 0 : a.get(D) ?? 0 : o === "private" ? 0 : l.get(D) ?? 0, d = gn(t.selectedDate), p = d ? d.date : gl(r, s, n), h = new Date(r, s - 1, 1).getDay(), x = new Date(r, s, 0).getDate(), g = new Date(r, s - 1, 0).getDate(), y = [];
  let w = 1 - h;
  for (let D = 0; D < 6; D += 1) {
    const W = [];
    for (let me = 0; me < 7; me += 1) {
      const oe = w;
      w += 1;
      let q, re, Fe;
      if (oe < 1) {
        re = g + oe;
        const we = s === 1 ? r - 1 : r, se = s === 1 ? 12 : s - 1;
        q = `${we}-${Ue(se)}-${Ue(re)}`, Fe = !1;
      } else if (oe > x) {
        re = oe - x;
        const we = s === 12 ? r + 1 : r, se = s === 12 ? 1 : s + 1;
        q = `${we}-${Ue(se)}-${Ue(re)}`, Fe = !1;
      } else
        re = oe, q = `${r}-${Ue(s)}-${Ue(re)}`, Fe = !0;
      const Mt = Fe ? f(q, "private") : 0, Ft = Fe ? f(q, "group") : 0;
      W.push({
        date: q,
        day: re,
        inMonth: Fe,
        isToday: q === n.date,
        isSelected: q === p,
        count: Mt + Ft,
        privateCount: Mt,
        groupCount: Ft
      });
    }
    y.push({ key: `week-${D}`, days: W });
  }
  const k = i.filter((D) => D.dateTime === p && (o === "all" || D.kind === o)).sort((D, W) => D.time !== W.time ? D.time < W.time ? -1 : 1 : D.id < W.id ? -1 : D.id > W.id ? 1 : 0).map((D) => ({
    id: D.id,
    kind: D.kind,
    kindLabel: D.kind === "group" ? "群聊" : "私聊",
    conversationName: D.conversationName || "未命名会话",
    sender: D.sender,
    time: D.time,
    summary: ig(D.text),
    fullText: D.text.replace(/\s+/g, " ").trim()
  })), P = k.length, L = gn(p), K = xi[fg(p)] ?? "", Z = L ? `${L.month}月${L.day}日 周${K}的聊天记录` : "聊天记录";
  let H = 0;
  for (let D = 1; D <= x; D += 1) {
    const W = `${r}-${Ue(s)}-${Ue(D)}`;
    H += f(W, "private") + f(W, "group");
  }
  return {
    year: r,
    month: s,
    monthLabel: cg(r, s),
    weekdayLabels: [...t.weekdayLabels ?? xi],
    weeks: y,
    selectedDate: p,
    selectedTitle: Z,
    selectedItems: k,
    selectedTotal: P,
    monthMessageCount: H,
    kind: o
  };
}
function pg(e) {
  const t = gn(e);
  return t ? { year: t.year, month: t.month } : null;
}
function ug(e, t, n = /* @__PURE__ */ new Date()) {
  const o = hl(n);
  return gl(e, t, o);
}
const hg = {
  class: "calendar-app",
  "data-sp-test": "calendar-app",
  style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "linear-gradient(180deg,#e8f1fd 0%,#f2f6fd 40%,#f5f8fc 100%)", color: "#0f172a", "font-family": "inherit" }
}, gg = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "6px 12px 18px", display: "flex", "flex-direction": "column", gap: "10px" } }, xg = {
  "data-sp-test": "cal-chips",
  role: "group",
  "aria-label": "消息类型筛选",
  style: { display: "flex", gap: "8px", "flex-wrap": "wrap" }
}, mg = ["data-sp-test", "aria-pressed", "onClick"], yg = { style: { flex: "0 0 auto", "border-radius": "18px", background: "#ffffff", "box-shadow": "0 2px 12px rgba(70,100,160,0.08)", padding: "12px 9px 10px" } }, bg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", "margin-bottom": "8px", padding: "0 4px" } }, vg = {
  "data-sp-test": "cal-title",
  style: { "font-size": "16px", "font-weight": "700", "letter-spacing": "0.3px", color: "#1f2937" }
}, wg = { style: { display: "grid", "grid-template-columns": "repeat(7,1fr)", "margin-bottom": "2px" } }, _g = ["data-sp-test", "data-in-month", "aria-label", "aria-pressed", "title", "onClick"], kg = {
  key: 1,
  style: { display: "block", height: "13px", "margin-top": "1px" }
}, $g = {
  "data-sp-test": "cal-month-count",
  style: { "margin-top": "7px", "text-align": "center", "font-size": "10.5px", color: "#98a0ad" }
}, Sg = { style: { flex: "0 0 auto", "border-radius": "18px", background: "#ffffff", "box-shadow": "0 2px 12px rgba(70,100,160,0.08)", padding: "12px 12px 12px" } }, Cg = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "margin-bottom": "8px" } }, Eg = {
  "data-sp-test": "cal-day-title",
  style: { margin: "0", "font-size": "13.5px", "font-weight": "700", color: "#1f2937" }
}, Ag = {
  "data-sp-test": "cal-day-count",
  style: { flex: "none", "font-size": "11px", color: "#4f6ef0", background: "#eef3ff", padding: "2px 9px", "border-radius": "999px", "font-weight": "600" }
}, Mg = {
  key: 0,
  "data-sp-test": "cal-empty",
  style: { padding: "16px 8px", "text-align": "center", "font-size": "12px", "line-height": "1.6", color: "#94a3b8" }
}, Tg = {
  key: 1,
  "data-sp-test": "cal-events",
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, zg = ["data-message-id", "data-kind", "title"], Ng = { style: { flex: "1", "min-width": "0" } }, Ig = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, Og = { style: { "font-size": "12px", "font-weight": "700", color: "#1f2937", "overflow-wrap": "anywhere" } }, Rg = {
  key: 0,
  style: { "font-size": "10.5px", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Dg = { style: { "margin-left": "auto", flex: "none", "font-size": "10.5px", color: "#94a3b8", "white-space": "nowrap" } }, jg = { style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.6", color: "#475569", "overflow-wrap": "anywhere" } }, Pg = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ new Date(), n = /* @__PURE__ */ ae(t.getFullYear()), o = /* @__PURE__ */ ae(t.getMonth() + 1), r = /* @__PURE__ */ ae(jr(t)), s = /* @__PURE__ */ ae("all"), i = [
      { value: "all", label: "全部", dot: "#5b7cfa" },
      { value: "private", label: "私聊", dot: "#f472b6" },
      { value: "group", label: "群聊", dot: "#34d399" }
    ], a = F(
      () => {
        var g, y;
        return dg((y = (g = C.state) == null ? void 0 : g.modules) == null ? void 0 : y.messages, {
          today: /* @__PURE__ */ new Date(),
          viewYear: n.value,
          viewMonth: o.value,
          selectedDate: r.value,
          kind: s.value
        });
      }
    );
    function l(g) {
      let y = n.value, w = o.value + g;
      w < 1 && (w = 12, y -= 1), w > 12 && (w = 1, y += 1), n.value = y, o.value = w, r.value = ug(y, w, /* @__PURE__ */ new Date());
    }
    function f(g) {
      r.value = g.date;
      const y = pg(g.date);
      y && (y.year !== n.value || y.month !== o.value) && (n.value = y.year, o.value = y.month);
    }
    function d(g) {
      const y = s.value === g;
      return {
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "4px 11px",
        borderRadius: "999px",
        border: y ? "1px solid #5b7cfa" : "1px solid #e2e8f0",
        background: y ? "#eef3ff" : "#ffffff",
        color: y ? "#4f6ef0" : "#64748b",
        fontSize: "11.5px",
        fontWeight: "600",
        lineHeight: "1.6",
        cursor: "pointer",
        fontFamily: "inherit"
      };
    }
    function p(g) {
      const y = {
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
        ...y,
        background: "#5b7cfa",
        color: "#ffffff",
        fontWeight: "700",
        boxShadow: "0 3px 9px rgba(91,124,250,.35)"
      } : g.inMonth ? g.isToday ? { ...y, color: "#4f6ef0", fontWeight: "700", border: "1px solid #bcd0ff", background: "#f3f7ff" } : { ...y, color: "#334155", fontWeight: "500" } : { ...y, color: "#cbd5e1", fontWeight: "400" };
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
    function x(g) {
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
    return (g, y) => (b(), v("div", hg, [
      c("div", gg, [
        c("div", xg, [
          (b(), v(U, null, be(i, (w) => c("button", {
            key: w.value,
            type: "button",
            "data-sp-test": "cal-chip-" + w.value,
            "aria-pressed": s.value === w.value,
            style: ye(d(w.value)),
            onClick: (k) => s.value = w.value
          }, [
            c("span", {
              "aria-hidden": "true",
              style: ye({ width: "8px", height: "8px", borderRadius: "50%", background: w.dot, display: "inline-block" })
            }, null, 4),
            gt(" " + $(w.label), 1)
          ], 12, mg)), 64))
        ]),
        c("section", yg, [
          c("div", bg, [
            c("button", {
              type: "button",
              "data-sp-test": "cal-prev",
              "aria-label": "上个月",
              title: "上个月",
              style: h,
              onClick: y[0] || (y[0] = (w) => l(-1))
            }, "‹"),
            c("div", vg, $(a.value.monthLabel), 1),
            c("button", {
              type: "button",
              "data-sp-test": "cal-next",
              "aria-label": "下个月",
              title: "下个月",
              style: h,
              onClick: y[1] || (y[1] = (w) => l(1))
            }, "›")
          ]),
          c("div", wg, [
            (b(!0), v(U, null, be(a.value.weekdayLabels, (w) => (b(), v("div", {
              key: w,
              style: { "text-align": "center", "font-size": "11px", color: "#8b93a1", padding: "3px 0" }
            }, $(w), 1))), 128))
          ]),
          (b(!0), v(U, null, be(a.value.weeks, (w) => (b(), v("div", {
            key: w.key,
            style: { display: "grid", "grid-template-columns": "repeat(7,1fr)", gap: "2px 0" }
          }, [
            (b(!0), v(U, null, be(w.days, (k) => (b(), v("button", {
              key: k.date,
              type: "button",
              "data-sp-test": "cal-cell-" + k.date,
              "data-in-month": k.inMonth,
              "aria-label": k.date + (k.count > 0 ? "，" + k.count + " 条手机消息" : ""),
              "aria-pressed": k.isSelected,
              title: k.date + (k.count > 0 ? " · " + k.count + " 条手机消息" : ""),
              style: ye(p(k)),
              onClick: (P) => f(k)
            }, [
              c("span", null, $(k.day), 1),
              k.count > 0 ? (b(), v("span", {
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
              }, $(k.count), 5)) : (b(), v("span", kg))
            ], 12, _g))), 128))
          ]))), 128)),
          c("div", $g, "本月共 " + $(a.value.monthMessageCount) + " 条手机消息", 1)
        ]),
        c("section", Sg, [
          c("div", Cg, [
            c("h3", Eg, $(a.value.selectedTitle), 1),
            c("span", Ag, $(a.value.selectedTotal) + " 条", 1)
          ]),
          a.value.selectedItems.length === 0 ? (b(), v("div", Mg, " 这一天没有" + $(s.value === "all" ? "" : s.value === "private" ? "私聊" : "群聊") + "手机消息 ", 1)) : (b(), v("div", Tg, [
            (b(!0), v(U, null, be(a.value.selectedItems, (w) => (b(), v("article", {
              key: w.id,
              "data-sp-test": "cal-event",
              "data-message-id": w.id,
              "data-kind": w.kind,
              title: w.fullText,
              style: { display: "flex", "align-items": "flex-start", gap: "8px", padding: "9px 10px", "border-radius": "12px", background: "#f8fafc", border: "1px solid #eef1f6" }
            }, [
              c("span", {
                style: ye(x(w.kind))
              }, $(w.kindLabel), 5),
              c("div", Ng, [
                c("div", Ig, [
                  c("span", Og, $(w.conversationName), 1),
                  w.sender && w.sender !== w.conversationName ? (b(), v("span", Rg, "· " + $(w.sender), 1)) : J("", !0),
                  c("span", Dg, $(w.time), 1)
                ]),
                c("div", jg, $(w.summary), 1)
              ])
            ], 8, zg))), 128))
          ]))
        ]),
        y[2] || (y[2] = c("p", { style: { margin: "0 3px", "font-size": "10.5px", "line-height": "1.65", color: "#98a0ad" } }, " 聊天日历：按手机消息总账的发送日期聚合，有消息的日期带蓝色数字标记。AI 日程/事件格式尚未定义，本版不显示日程；点日期可查看当天记录。 ", -1))
      ])
    ]));
  }
}), Fg = {
  id: "calendar",
  title: "日历",
  icon: "📅",
  order: 80,
  component: Pg
}, Lg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Hg = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), v("div", Lg, [...n[0] || (n[0] = [
      Le('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #fde68a;border-radius:18px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，日记的撰写、回顾与管理等功能尚未迁移；这个页面不会读取或写入日记数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Bg = {
  id: "diary",
  title: "日记",
  icon: "📔",
  order: 90,
  component: Hg
}, Vg = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Ug = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), v("div", Vg, [...n[0] || (n[0] = [
      Le('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #ddd6fe;border-radius:18px;background:linear-gradient(135deg,#f5f3ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6d28d9;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #ddd6fe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，辅助工具与快捷入口尚未迁移；这个页面不会读取或写入任何设置或工具数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), qg = {
  id: "utility",
  title: "辅助功能",
  icon: "🎛️",
  order: 100,
  component: Ug
}, yi = 72;
function Pr(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Yg(e) {
  return typeof e == "string" ? e.trim() : "";
}
function Bt(e, t) {
  for (const n of t) {
    const o = Yg(e[n]);
    if (o) return o;
  }
  return "";
}
function Xe(e) {
  return String(e).padStart(2, "0");
}
function Kg(e) {
  const t = /^[0-9A-F]{4}(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})[0-9A-F]{2}$/.exec(e);
  if (!t) return null;
  const n = 2e3 + Number(t[1]), o = Number(t[2]), r = Number(t[3]), s = Number(t[4]), i = Number(t[5]), a = Number(t[6]);
  if (o < 1 || o > 12 || r < 1 || r > 31 || s > 23 || i > 59 || a > 59) return null;
  const l = new Date(n, o - 1, r, s, i, a);
  if (l.getFullYear() !== n || l.getMonth() !== o - 1 || l.getDate() !== r || !Number.isFinite(l.getTime()))
    return null;
  const f = `${Xe(s)}:${Xe(i)}${a === 0 ? "" : `:${Xe(a)}`}`;
  return {
    dateTime: `${n}-${Xe(o)}-${Xe(r)} ${Xe(s)}:${Xe(i)}:${Xe(a)}`,
    time: f,
    timeMs: l.getTime()
  };
}
function Wg(e) {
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
function Gg(e) {
  let t = Number.NaN;
  return typeof e == "number" ? t = e : typeof e == "string" && /^\d{10,13}$/.test(e.trim()) && (t = Number(e.trim())), !Number.isFinite(t) || t <= 0 ? 0 : t < 1e12 ? t * 1e3 : t;
}
function Jg(e) {
  const t = new Date(e);
  return Number.isFinite(t.getTime()) ? `${t.getFullYear()}-${Xe(t.getMonth() + 1)}-${Xe(t.getDate())} ${Xe(t.getHours())}:${Xe(t.getMinutes())}` : "";
}
function Xg(e) {
  const t = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(e);
  return t ? t[1] : "";
}
function bi(e) {
  const t = e.replace(/\s+/g, " ").trim();
  if (!t) return { summary: "（无正文）", fullText: "" };
  const n = Array.from(t);
  return { summary: n.length > yi ? `${n.slice(0, yi).join("")}…` : t, fullText: t };
}
function Qg(e, t) {
  if (typeof e == "string") {
    const { summary: k, fullText: P } = bi(e);
    return {
      key: `row-${t}`,
      id: "",
      kindLabel: "",
      conversation: "未命名会话",
      sender: "",
      timeLabel: "时间未知",
      summary: k,
      fullText: P,
      unread: !1,
      kind: "all",
      sortMs: 0,
      order: t
    };
  }
  if (!Pr(e)) return null;
  const n = Bt(e, ["id", "messageId", "msgId"]), o = Bt(e, ["kind", "conversationKind", "type"]), r = o === "group" ? "群聊" : o === "private" ? "私聊" : "", s = o === "group" ? "group" : o === "private" ? "private" : "all", i = Bt(e, ["conversationName", "conversation", "chatName", "groupName", "targetName", "target"]) || "未命名会话", a = Bt(e, ["sender", "senderName", "nickname", "speaker", "from"]), l = Bt(e, ["text", "content", "body", "message", "raw"]), f = Kg(n), d = Bt(e, ["dateTime", "datetime", "sentDateTime", "sentAt"]).replace("T", " "), p = Bt(e, ["time", "sentTime"]), h = Gg(e.timestamp ?? e.createdAt ?? e.sentAt ?? e.at ?? e.ts);
  let x = 0;
  d && (x = Wg(d)), !x && h && (x = h), !x && f && (x = f.timeMs);
  let g = "";
  if (d) {
    const k = d.slice(0, 10);
    if (/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(k)) {
      const L = p || (f == null ? void 0 : f.time) || Xg(d);
      g = L ? `${k} ${L}` : d;
    } else
      g = p && d !== p ? `${d} ${p}` : d;
  } else f ? g = `${f.dateTime.slice(0, 10)} ${p || f.time}` : h ? g = Jg(h) : p && (g = p);
  g || (g = "时间未知");
  const { summary: y, fullText: w } = bi(l);
  return {
    key: `${n || "row"}-${t}`,
    id: n,
    kindLabel: r,
    conversation: i,
    sender: a,
    timeLabel: g,
    summary: y,
    fullText: w,
    unread: e.unread === !0,
    kind: s,
    sortMs: x,
    order: t
  };
}
function Zg(e) {
  if (e == null) return { list: [], readable: !0 };
  if (Array.isArray(e)) return { list: e, readable: !0 };
  if (!Pr(e)) return { list: [], readable: !1 };
  const t = e.records;
  return t == null ? { list: [], readable: !0 } : Array.isArray(t) ? { list: t, readable: !0 } : Pr(t) ? { list: Object.values(t), readable: !0 } : { list: [], readable: !1 };
}
function e1(e, t = 50, n = {}) {
  const { list: o, readable: r } = Zg(e), s = o.length, i = typeof n.query == "string" ? n.query.trim().toLowerCase() : "", a = n.kind === "private" || n.kind === "group" ? n.kind : "all", l = n.unreadOnly === !0, f = i !== "" || a !== "all" || l;
  if (!r || s === 0) return { total: s, matched: 0, rows: [], hasMore: !1, readable: r, filtered: f };
  const d = [];
  for (let g = 0; g < o.length; g++) {
    const y = Qg(o[g], g);
    y && d.push(y);
  }
  const p = d.filter((g) => !(a !== "all" && g.kind !== a || l && !g.unread || i !== "" && ![g.id, g.conversation, g.sender, g.fullText, g.summary].join(`
`).toLowerCase().includes(i)));
  p.sort((g, y) => g.sortMs !== y.sortMs ? y.sortMs - g.sortMs : y.order - g.order);
  const h = Number.isFinite(t) && t > 0 ? Math.floor(t) : 50, x = p.slice(0, h).map((g) => ({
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
    total: s,
    matched: p.length,
    rows: x,
    hasMore: p.length > h,
    readable: !0,
    filtered: f
  };
}
const t1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, n1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, o1 = { style: { display: "flex", "flex-direction": "column", gap: "4px", padding: "13px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, r1 = { style: { display: "flex", "align-items": "baseline", gap: "6px" } }, s1 = { style: { "font-size": "30px", "font-weight": "700", "line-height": "1.15", color: "#0f172a" } }, i1 = { style: { "font-size": "12px", "line-height": "1.55", color: "#64748b" } }, a1 = {
  key: 0,
  role: "alert",
  "data-sp-test": "delete-error",
  style: { "margin-top": "4px", padding: "5px 9px", "border-radius": "9px", background: "#fef2f2", color: "#b91c1c", "font-size": "11px", "line-height": "1.5" }
}, l1 = {
  "data-sp-test": "mm-filters",
  style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, c1 = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, f1 = ["data-sp-test", "aria-pressed", "onClick"], d1 = { style: { "margin-left": "auto", display: "inline-flex", "align-items": "center", gap: "4px", "font-size": "11px", "line-height": "1.6", color: "#64748b", cursor: "pointer" } }, p1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, u1 = { "data-sp-test": "mm-count" }, h1 = {
  key: 0,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, g1 = {
  style: { "font-size": "26px", "line-height": "1.2" },
  "aria-hidden": "true"
}, x1 = { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, m1 = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, y1 = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, b1 = ["title"], v1 = { style: { display: "flex", "align-items": "center", gap: "6px", "flex-wrap": "wrap" } }, w1 = {
  key: 1,
  "data-sp-test": "mm-unread-tag",
  style: { flex: "0 0 auto", padding: "2px 6px", "border-radius": "999px", background: "#fee2e2", color: "#dc2626", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }
}, _1 = { style: { "min-width": "0", "font-size": "13px", "font-weight": "600", "line-height": "1.45", color: "#0f172a", "overflow-wrap": "anywhere" } }, k1 = {
  key: 2,
  style: { "min-width": "0", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, $1 = { style: { "margin-left": "auto", flex: "0 0 auto", "font-size": "11px", "line-height": "1.45", color: "#94a3b8", "white-space": "nowrap" } }, S1 = ["data-message-id", "aria-label", "title", "onClick"], C1 = { style: { "font-size": "13px", "line-height": "1.65", color: "#334155", "overflow-wrap": "anywhere" } }, E1 = {
  key: 0,
  "data-sp-test": "delete-hint",
  style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "padding-top": "4px", "border-top": "1px dashed #fecaca", "font-size": "10.5px", "line-height": "1.5", color: "#b45309" }
}, A1 = {
  key: 1,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, M1 = {
  key: 2,
  style: { margin: "auto 0", display: "flex", "flex-direction": "column", "align-items": "center", gap: "8px", padding: "36px 18px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, T1 = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    const t = /* @__PURE__ */ ae(""), n = /* @__PURE__ */ ae("all"), o = /* @__PURE__ */ ae(!1), r = [
      { value: "all", label: "全部" },
      { value: "private", label: "私聊" },
      { value: "group", label: "群聊" }
    ], s = F(
      () => {
        var y, w;
        return e1((w = (y = C.state) == null ? void 0 : y.modules) == null ? void 0 : w.messages, 50, {
          query: t.value,
          kind: n.value,
          unreadOnly: o.value
        });
      }
    );
    function i() {
      t.value = "", n.value = "all", o.value = !1;
    }
    function a(y) {
      return {
        padding: "3px 11px",
        borderRadius: "999px",
        border: y ? "1px solid #6366f1" : "1px solid #e2e8f0",
        background: y ? "#6366f1" : "#ffffff",
        color: y ? "#ffffff" : "#64748b",
        fontSize: "11px",
        fontWeight: "600",
        lineHeight: "1.6",
        cursor: "pointer",
        fontFamily: "inherit"
      };
    }
    const l = /* @__PURE__ */ ae(null), f = /* @__PURE__ */ ae(null);
    function d(y) {
      if (!y.id) return;
      if (f.value = null, l.value !== y.id) {
        l.value = y.id;
        return;
      }
      const w = dp(y.id);
      l.value = null, w.ok || (f.value = w.error ?? "删除失败，请稍后重试。");
    }
    function p() {
      l.value = null;
    }
    function h(y) {
      const w = l.value === y.id;
      return {
        flex: "0 0 auto",
        marginLeft: "2px",
        padding: "3px 9px",
        borderRadius: "9px",
        border: w ? "1px solid #ef4444" : "1px solid #e2e8f0",
        background: w ? "#ef4444" : "#ffffff",
        color: w ? "#ffffff" : "#64748b",
        fontSize: "10.5px",
        fontWeight: "600",
        lineHeight: "1.5",
        cursor: "pointer",
        whiteSpace: "nowrap"
      };
    }
    const x = F(() => {
      const y = s.value;
      return y.total === 0 ? "" : y.filtered ? `筛选后匹配 ${y.matched} 条，显示 ${y.rows.length} 条（总账 ${y.total} 条）` : y.rows.length === y.total ? "按时间倒序显示全部记录" : y.hasMore ? `按时间倒序显示最近 ${y.rows.length} 条` : `按时间倒序显示 ${y.rows.length} 条可读记录`;
    });
    function g(y) {
      return y === "群聊" ? "background:#ecfdf5;color:#047857;" : y === "私聊" ? "background:#eef2ff;color:#4f46e5;" : "background:#f1f5f9;color:#64748b;";
    }
    return (y, w) => (b(), v("div", t1, [
      c("div", n1, [
        s.value.readable && s.value.total > 0 ? (b(), v(U, { key: 0 }, [
          c("section", o1, [
            w[3] || (w[3] = c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
              c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "消息总账"),
              c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "可删除")
            ], -1)),
            c("div", r1, [
              c("span", s1, $(s.value.total), 1),
              w[2] || (w[2] = c("span", { style: { "font-size": "12px", "font-weight": "600", color: "#64748b" } }, "条记录", -1))
            ]),
            c("div", i1, $(x.value), 1),
            w[4] || (w[4] = c("div", { style: { "margin-top": "4px", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 点记录右侧「删除」再点「确认删除」可从手机总账移除这条；不会改动酒馆聊天正文，刷新/重扫也不会再出现。 ", -1)),
            f.value ? (b(), v("div", a1, " ⚠️ " + $(f.value), 1)) : J("", !0)
          ]),
          c("div", l1, [
            bo(c("input", {
              "onUpdate:modelValue": w[0] || (w[0] = (k) => t.value = k),
              type: "search",
              "data-sp-test": "mm-search",
              "aria-label": "搜索消息",
              placeholder: "搜索：内容 / 会话 / 发言人 / 编号",
              style: { width: "100%", "box-sizing": "border-box", padding: "8px 12px", border: "1px solid #e2e8f0", "border-radius": "10px", background: "#f8fafc", color: "#0f172a", "font-size": "12.5px", "line-height": "1.5", outline: "none", "font-family": "inherit" }
            }, null, 512), [
              [Wa, t.value]
            ]),
            c("div", c1, [
              (b(), v(U, null, be(r, (k) => c("button", {
                key: k.value,
                type: "button",
                "data-sp-test": "mm-kind-" + k.value,
                "aria-pressed": n.value === k.value,
                style: ye(a(n.value === k.value)),
                onClick: (P) => n.value = k.value
              }, $(k.label), 13, f1)), 64)),
              c("label", d1, [
                bo(c("input", {
                  "onUpdate:modelValue": w[1] || (w[1] = (k) => o.value = k),
                  type: "checkbox",
                  "data-sp-test": "mm-unread-only",
                  style: { margin: "0", "accent-color": "#6366f1" }
                }, null, 512), [
                  [nd, o.value]
                ]),
                w[5] || (w[5] = gt(" 只看未读 ", -1))
              ]),
              s.value.filtered ? (b(), v("button", {
                key: 0,
                type: "button",
                "data-sp-test": "mm-clear",
                style: { padding: "3px 9px", border: "1px solid #e2e8f0", "border-radius": "999px", background: "#fff", color: "#64748b", "font-size": "11px", "font-weight": "600", "line-height": "1.6", cursor: "pointer", "font-family": "inherit" },
                onClick: i
              }, "清除筛选")) : J("", !0)
            ])
          ]),
          c("div", p1, [
            w[6] || (w[6] = c("span", null, "最近消息", -1)),
            c("span", u1, $(s.value.filtered ? "匹配 " + s.value.matched + " · 显示 " + s.value.rows.length + " / 总账 " + s.value.total : "显示 " + s.value.rows.length + " / " + s.value.total) + " 条", 1)
          ]),
          s.value.rows.length === 0 ? (b(), v("div", h1, [
            c("span", g1, $(s.value.filtered ? "🔎" : "🗂️"), 1),
            c("div", x1, $(s.value.filtered ? "没有符合条件的消息" : "暂无可读记录"), 1),
            c("div", m1, $(s.value.filtered ? "换个关键词或筛选条件试试；搜索范围为内容、会话名、发言人和消息编号。" : "记录格式无法识别时不会显示，也不会被本页修改。"), 1),
            s.value.filtered ? (b(), v("button", {
              key: 0,
              type: "button",
              "data-sp-test": "mm-clear-empty",
              style: { "margin-top": "2px", padding: "5px 14px", border: "none", "border-radius": "10px", background: "#6366f1", color: "#fff", "font-size": "12px", "font-weight": "600", cursor: "pointer", "font-family": "inherit" },
              onClick: i
            }, "清除筛选，查看全部")) : J("", !0)
          ])) : (b(), v("div", y1, [
            (b(!0), v(U, null, be(s.value.rows, (k) => (b(), v("article", {
              key: k.key,
              title: k.fullText,
              style: { display: "flex", "flex-direction": "column", gap: "6px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
            }, [
              c("div", v1, [
                k.kindLabel ? (b(), v("span", {
                  key: 0,
                  style: ye([{ flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", "font-size": "10px", "font-weight": "700", "line-height": "1.5", "white-space": "nowrap" }, g(k.kindLabel)])
                }, $(k.kindLabel), 5)) : J("", !0),
                k.unread ? (b(), v("span", w1, "未读")) : J("", !0),
                c("span", _1, $(k.conversation), 1),
                k.sender && k.sender !== k.conversation ? (b(), v("span", k1, "· " + $(k.sender), 1)) : J("", !0),
                c("span", $1, $(k.timeLabel), 1),
                k.id ? (b(), v("button", {
                  key: 3,
                  type: "button",
                  "data-sp-test": "delete-message",
                  "data-message-id": k.id,
                  "aria-label": (l.value === k.id ? "确认删除消息 " : "删除消息 ") + k.id,
                  title: l.value === k.id ? "再点一次确认删除（只删手机总账，不影响酒馆聊天）" : "从手机消息总账删除这条",
                  style: ye(h(k)),
                  onClick: (P) => d(k)
                }, $(l.value === k.id ? "确认删除" : "删除"), 13, S1)) : J("", !0)
              ]),
              c("div", C1, $(k.summary), 1),
              l.value === k.id ? (b(), v("div", E1, [
                w[7] || (w[7] = c("span", null, "再点一次「确认删除」：只删手机总账，酒馆聊天正文不动，刷新/重扫不会复活。", -1)),
                c("button", {
                  type: "button",
                  "data-sp-test": "delete-cancel",
                  style: { flex: "0 0 auto", padding: "2px 8px", border: "1px solid #e2e8f0", "border-radius": "8px", background: "#fff", color: "#64748b", "font-size": "10.5px", cursor: "pointer" },
                  onClick: p
                }, "取消")
              ])) : J("", !0)
            ], 8, b1))), 128))
          ])),
          w[8] || (w[8] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。删除只影响手机总账。 ", -1))
        ], 64)) : s.value.readable ? (b(), v("div", M1, [...w[10] || (w[10] = [
          c("span", {
            style: { "font-size": "34px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "🗂️", -1),
          c("div", { style: { "font-size": "15px", "font-weight": "600", color: "#0f172a" } }, "暂无消息记录", -1),
          c("div", { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, " 消息总账里还没有已入库的记录。收到并保存消息后会自动出现。 ", -1)
        ])])) : (b(), v("div", A1, [...w[9] || (w[9] = [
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
}), z1 = {
  id: "message-manager",
  title: "消息管理",
  icon: "🗂️",
  order: 110,
  component: T1
}, xl = 1200, zo = 20, Fr = 40, N1 = "…";
function jt(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Nt(e) {
  return typeof e == "string" && e.trim() !== "" ? e.trim() : void 0;
}
const I1 = /^[0-9A-F]{18}$/;
function Lr(e, t, n, o) {
  return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(Math.max(Math.floor(e), n), o);
}
function ml(e) {
  if (!e) return [];
  const t = e.modules;
  if (!jt(t)) return [];
  const n = t.messages;
  return !jt(n) || !Array.isArray(n.records) ? [] : n.records;
}
function O1(e) {
  if (!jt(e)) return null;
  const t = Nt(e.id);
  if (!t || !I1.test(t)) return null;
  const n = e.kind === "group" ? "group" : e.kind === "private" ? "private" : null;
  if (n === null) return null;
  const o = Nt(e.conversationName) ?? "", r = Nt(e.sender) ?? o, s = Nt(e.time) ?? "", i = typeof e.text == "string" ? e.text : "";
  return s === "" || i.trim() === "" ? null : { id: t, kind: n, conversationName: o, sender: r, time: s, text: i };
}
function ys(e) {
  var r;
  const t = (r = e == null ? void 0 : e.profile) == null ? void 0 : r.contacts;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const s of t) {
    if (!jt(s)) continue;
    const i = Nt(s.nickname) ?? Nt(s.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function bs(e) {
  var r;
  const t = (r = e == null ? void 0 : e.profile) == null ? void 0 : r.groups;
  if (!Array.isArray(t)) return [];
  const n = [], o = /* @__PURE__ */ new Set();
  for (const s of t) {
    if (!jt(s)) continue;
    const i = Nt(s.name);
    !i || o.has(i) || (o.add(i), n.push(i));
  }
  return n;
}
function yl(e, t = zo) {
  const n = ml(e);
  if (n.length === 0) return [];
  const o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const a = O1(i);
    a !== null && o.set(a.id, a);
  }
  if (o.size === 0) return [];
  const r = [...o.values()].sort((i, a) => i.id < a.id ? -1 : i.id > a.id ? 1 : 0), s = typeof t == "number" && Number.isFinite(t) && t > 0 ? Math.floor(t) : Number.POSITIVE_INFINITY;
  return r.slice(Math.max(r.length - s, 0));
}
function bl(e) {
  const t = e == null ? void 0 : e.modules;
  if (!jt(t)) return;
  const n = t.prompts;
  if (!jt(n)) return;
  const o = n.referenceLimit;
  return typeof o == "number" && Number.isFinite(o) && o > 0 ? Math.floor(o) : void 0;
}
function R1(e) {
  var r, s;
  if (!e) return "none";
  const t = ((s = (r = e.settings) == null ? void 0 : r.enabledModules) == null ? void 0 : s.prompts) !== !1 ? "on" : "off", n = ml(e);
  let o = "";
  for (let i = n.length - 1; i >= 0; i -= 1) {
    const a = n[i], l = jt(a) ? Nt(a.id) : void 0;
    if (l) {
      o = l;
      break;
    }
  }
  return [
    t,
    n.length,
    o,
    String(bl(e) ?? ""),
    ys(e).join("|"),
    bs(e).join("|"),
    String(e.updatedAt ?? "")
  ].join("\0");
}
function D1(e, t = Fr) {
  const n = Lr(t, Fr, 1, 500), o = String(e ?? "").replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, " ").replace(/\s+/g, " ").trim();
  if (o === "") return "（无正文）";
  const r = Array.from(o);
  return r.length <= n ? o : r.slice(0, n).join("") + N1;
}
function vi(e, t, n) {
  if (t.length === 0) return `${e}：暂无`;
  const o = Math.min(Math.max(Math.floor(n), 0), t.length);
  if (o === 0) return `${e}：共 ${t.length} 个（略）`;
  const r = t.slice(0, o).join("、");
  return o < t.length ? `${e}：${r} 等 ${t.length} 个` : `${e}：${r}`;
}
function j1(e, t) {
  const n = D1(e.text, t);
  return `${e.id} ${e.sender} ${e.time} ${n}`;
}
const P1 = [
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
function dr(e, t, n, o) {
  const r = ys(e), s = bs(e), i = [P1, ""];
  return i.push(vi("可用私聊对象（网名）", r, n)), i.push(vi("可用群聊", s, o)), i.push(""), t.length === 0 ? i.push("可引用编号：暂无历史消息可引用（本次不要写 @编号）。") : (i.push(`可引用编号（共 ${t.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`), i.push(...t)), i.join(`
`);
}
function vl(e, t = {}) {
  const n = Lr(t.maxChars, xl, 200, 2e4), o = Lr(t.summaryChars, Fr, 1, 500), r = t.referenceLimit ?? zo, s = typeof r == "number" && Number.isFinite(r) ? Math.floor(r) : zo, i = ys(e), a = bs(e), f = yl(e, s).map((g) => j1(g, o));
  let d = i.length, p = a.length, h = f.slice(), x = dr(e, h, d, p);
  for (; x.length > n && h.length > 0; )
    h = h.slice(1), x = dr(e, h, d, p);
  for (const g of [0.5, 0.25, 0]) {
    if (x.length <= n) break;
    d = Math.floor(i.length * g), p = Math.floor(a.length * g), x = dr(e, h, d, p);
  }
  return x.length > n && (x = x.slice(0, n)), x;
}
const No = "smallphone", F1 = {
  IN_CHAT: 1
}, L1 = {
  SYSTEM: 0
}, Hr = F1.IN_CHAT, Br = 4, Vr = L1.SYSTEM, Ur = !1;
function H1() {
  var t, n, o;
  return ((o = (n = (t = C.state) == null ? void 0 : t.settings) == null ? void 0 : n.enabledModules) == null ? void 0 : o.prompts) !== !1;
}
function wl() {
  return bl(C.state);
}
let wi = !1;
function Go() {
  try {
    const t = Pt();
    if (typeof t.setExtensionPrompt == "function")
      return t.setExtensionPrompt;
  } catch {
  }
  const e = globalThis.setExtensionPrompt;
  return typeof e == "function" ? e : null;
}
function B1() {
  return Go() !== null;
}
let Wt = "", cn = No;
function _l(e, t, n) {
  const o = H1(), r = {
    ...n,
    referenceLimit: n.referenceLimit ?? wl()
  }, s = o ? vl(C.state, r) : "";
  return s === "" ? Wt === "" ? !1 : (e(t, "", Hr, Br, Ur, Vr), Wt = "", !0) : s === Wt ? !1 : (e(t, s, Hr, Br, Ur, Vr), Wt = s, !0);
}
let jn = null, kl = [], qr = {};
function $l(e = {}) {
  const t = typeof e.key == "string" && e.key !== "" ? e.key : No;
  qr = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: e.referenceLimit,
    maxChars: e.maxChars,
    summaryChars: e.summaryChars
  }, cn = t, Sl();
  const n = Go();
  if (n === null)
    return wi || (wi = !0, console.warn(
      "[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。"
    )), Yr;
  const o = () => {
    try {
      _l(n, cn, qr);
    } catch (r) {
      console.warn("[小手机] 刷新提示词注入失败：", r);
    }
  };
  try {
    jn = We(
      () => R1(C.state),
      () => o(),
      { flush: "post" }
    );
  } catch (r) {
    jn = null, console.warn("[小手机] 无法监听提示词状态变化：", r);
  }
  if (ps())
    for (const r of [
      "MESSAGE_RECEIVED",
      "GENERATION_ENDED",
      "CHARACTER_MESSAGE_RENDERED",
      "CHAT_CHANGED"
    ])
      try {
        kl.push(Qt(r, () => o()));
      } catch {
      }
  return o(), Yr;
}
function V1() {
  const e = Go();
  if (e !== null)
    try {
      _l(e, cn, qr);
    } catch (t) {
      console.warn("[小手机] 刷新提示词注入失败：", t);
    }
}
function Sl() {
  if (jn !== null) {
    try {
      jn();
    } catch {
    }
    jn = null;
  }
  for (const e of kl.splice(0))
    try {
      e();
    } catch {
    }
}
function Yr() {
  Sl();
  const e = Go();
  if (e === null) {
    Wt = "", cn = No;
    return;
  }
  try {
    Wt !== "" && e(cn, "", Hr, Br, Ur, Vr);
  } catch (t) {
    console.warn("[小手机] 清空提示词注入失败：", t);
  } finally {
    Wt = "", cn = No;
  }
}
const U1 = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, q1 = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, Y1 = { style: { display: "flex", "flex-direction": "column", gap: "10px", padding: "14px 15px", border: "1px solid #e0e7ff", "border-radius": "16px", background: "linear-gradient(135deg,#eef2ff 0%,#ffffff 72%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" } }, K1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, W1 = { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "rgba(255,255,255,0.82)", border: "1px solid #dbe2f0", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, G1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px" } }, J1 = ["aria-pressed", "disabled"], X1 = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fff7ed", border: "1px solid #fed7aa", color: "#9a3412", "font-size": "11px", "line-height": "1.6" }
}, Q1 = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, Z1 = { style: { "font-weight": "400", color: "#94a3b8" } }, ex = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, tx = { style: { "font-weight": "400", color: "#94a3b8" } }, nx = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "10px", "font-size": "12px", "line-height": "1.7" } }, ox = { style: { display: "flex", gap: "8px" } }, rx = {
  key: 0,
  style: { padding: "8px 10px", "border-radius": "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", "font-size": "11px", "line-height": "1.6" }
}, sx = {
  "data-smallphone-prompt-preview": "",
  style: { margin: "0", "max-height": "320px", "overflow-y": "auto", "overflow-x": "hidden", padding: "10px 11px", border: "1px solid #e6eaf3", "border-radius": "10px", background: "#f8fafc", color: "#334155", "font-family": "ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace", "font-size": "11.5px", "line-height": "1.65", "white-space": "pre-wrap", "overflow-wrap": "anywhere" }
}, _i = "display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);", ki = "font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;", pr = "font-size:12px;font-weight:600;color:#0f172a;", ix = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    const t = F(() => wl() ?? zo), n = F(() => vl(C.state, { referenceLimit: t.value })), o = F(() => yl(C.state, t.value).length), r = xl, s = F(() => n.value.length), i = F(() => s.value >= r), a = F(() => {
      var h, x, g;
      return ((g = (x = (h = C.state) == null ? void 0 : h.settings) == null ? void 0 : x.enabledModules) == null ? void 0 : g.prompts) !== !1;
    }), l = /* @__PURE__ */ ae(!0), f = /* @__PURE__ */ ae("idle");
    Bo(() => {
      l.value = B1(), $l();
    });
    function d() {
      const h = C.state;
      h && (!h.settings || typeof h.settings != "object" || ((!h.settings.enabledModules || typeof h.settings.enabledModules != "object") && (h.settings.enabledModules = {}), h.settings.enabledModules.prompts = !a.value, un(), V1()));
    }
    async function p() {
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
    return We(f, (h) => {
      h !== "idle" && setTimeout(() => {
        f.value === h && (f.value = "idle");
      }, 2e3);
    }), (h, x) => (b(), v("div", U1, [
      c("div", q1, [
        c("section", Y1, [
          c("div", K1, [
            x[0] || (x[0] = c("span", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#6366f1" } }, "酒馆提示词注入", -1)),
            c("span", W1, $(a.value ? "已开启" : "已关闭"), 1)
          ]),
          c("div", G1, [
            x[1] || (x[1] = c("div", { style: { "min-width": "0", display: "flex", "flex-direction": "column", gap: "2px" } }, [
              c("span", { style: { "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#0f172a" } }, "注入到酒馆提示词"),
              c("span", { style: { "font-size": "11px", "line-height": "1.6", color: "#64748b" } }, " in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。 ")
            ], -1)),
            c("button", {
              type: "button",
              "aria-pressed": a.value,
              disabled: !ie(C).state,
              style: ye([{ flex: "0 0 auto", width: "52px", height: "30px", "border-radius": "999px", border: "1px solid transparent", cursor: "pointer", position: "relative", transition: "background 0.15s ease" }, a.value ? "background:#6366f1;" : "background:#cbd5e1;"]),
              onClick: d
            }, [
              c("span", {
                style: ye([{ position: "absolute", top: "3px", width: "24px", height: "24px", "border-radius": "999px", background: "#ffffff", "box-shadow": "0 1px 3px rgba(15,23,42,0.2)", transition: "left 0.15s ease" }, a.value ? "left:25px;" : "left:3px;"])
              }, null, 4)
            ], 12, J1)
          ]),
          l.value ? J("", !0) : (b(), v("div", X1, " 当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。 "))
        ]),
        c("section", { style: _i }, [
          c("div", { style: ki }, "当前提示词"),
          c("div", Q1, [
            x[2] || (x[2] = c("span", { style: { color: "#94a3b8" } }, "可引用编号", -1)),
            c("span", { style: pr }, [
              gt($(o.value) + " 条", 1),
              c("span", Z1, "（上限 " + $(t.value) + "）", 1)
            ])
          ]),
          c("div", ex, [
            x[3] || (x[3] = c("span", { style: { color: "#94a3b8" } }, "提示词长度", -1)),
            c("span", {
              style: ye(i.value ? "font-size:12px;font-weight:600;color:#b45309;" : pr)
            }, [
              gt($(s.value) + " 字符", 1),
              c("span", tx, "（上限 " + $(ie(r)) + "）", 1)
            ], 4)
          ]),
          c("div", nx, [
            x[4] || (x[4] = c("span", { style: { color: "#94a3b8" } }, "历史消息", -1)),
            c("span", { style: pr }, $(o.value === 0 ? "暂无，本次不写 @编号" : "可引用"), 1)
          ])
        ]),
        c("div", ox, [
          c("button", {
            type: "button",
            style: { flex: "1 1 auto", padding: "10px 12px", "border-radius": "12px", border: "1px solid #6366f1", background: "#6366f1", color: "#ffffff", "font-size": "13px", "font-weight": "600", cursor: "pointer" },
            onClick: p
          }, $(f.value === "copied" ? "已复制" : "复制提示词"), 1)
        ]),
        f.value === "failed" ? (b(), v("div", rx, " 浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。 ")) : J("", !0),
        c("section", { style: _i }, [
          c("div", { style: { display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px" } }, [
            c("span", { style: ki }, "提示词预览"),
            x[5] || (x[5] = c("span", { style: { "font-size": "10px", "font-weight": "700", color: "#94a3b8", "white-space": "nowrap" } }, "只读", -1))
          ]),
          c("pre", sx, $(n.value), 1),
          x[6] || (x[6] = c("div", { style: { "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。 ", -1))
        ]),
        x[7] || (x[7] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。 ", -1))
      ])
    ]));
  }
}), ax = {
  id: "prompts",
  title: "提示词",
  icon: "📜",
  order: 120,
  component: ix
}, $i = ["#4f46e5", "#be185d", "#b45309", "#047857", "#1d4ed8", "#6d28d9", "#b91c1c", "#0f766e"];
function Cl(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Ct(e) {
  return typeof e == "string" ? e.trim() : "";
}
function lx(e) {
  let t = 0;
  for (let n = 0; n < e.length; n++)
    t = t * 31 + e.charCodeAt(n) >>> 0;
  return t;
}
function El(e) {
  return $i[lx(e) % $i.length];
}
function Al(e) {
  const t = Array.from(e.trim())[0];
  return t ? t.toUpperCase() : "?";
}
function cx(e) {
  const t = typeof e == "number" ? e : typeof e == "string" && e.trim() !== "" ? Number(e) : Number.NaN;
  if (!Number.isFinite(t) || t < 0) return "";
  const n = Math.trunc(t);
  return n > 255 ? "" : n.toString(16).toUpperCase().padStart(2, "0");
}
function Si(e) {
  if (typeof e == "string") {
    const n = e.trim();
    return n ? [n] : [];
  }
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const n of e) {
    const o = Ct(n);
    o && t.push(o);
  }
  return t;
}
function Ci(e) {
  return e.replace(/\{\{\s*user\s*\}\}/gi, "我");
}
function fx(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!Cl(o)) continue;
    const r = Ct(o.id) || `contact-${n + 1}`, s = Ct(o.nickname), i = Ct(o.name), a = s || i || "未命名联系人", l = cx(o.roleCode), f = [];
    i && i !== a && f.push(i), l && f.push(`角色码 ${l}`), t.push({
      key: `c-${n}-${r}`,
      id: r,
      displayName: a,
      meta: f.join(" · "),
      avatar: Ct(o.avatar),
      initial: Al(a),
      tint: El(r || a)
    });
  }
  return t;
}
function dx(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if (!Cl(o)) continue;
    const r = Ct(o.id) || `group-${n + 1}`, s = Ct(o.name) || "未命名群聊", i = Si(o.mainMembers).map(Ci), a = Si(o.otherMembers).map(Ci);
    t.push({
      key: `g-${n}-${r}`,
      id: r,
      name: s,
      description: Ct(o.description),
      members: [...i, ...a],
      avatar: Ct(o.avatar),
      initial: Al(s),
      tint: El(`group:${r || s}`)
    });
  }
  return t;
}
const px = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, ux = { style: { flex: "1 1 auto", "min-height": "0", "overflow-y": "auto", padding: "14px 14px 20px", display: "flex", "flex-direction": "column", gap: "10px" } }, hx = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, gx = {
  key: 0,
  "aria-live": "polite",
  style: { display: "flex", "align-items": "center", gap: "11px", padding: "12px 12px 12px 13px", border: "1px solid #fde68a", "border-radius": "16px", background: "linear-gradient(135deg,#fffbeb 0%,#ffffff 80%)", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
}, xx = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#fef3c7" } }, mx = ["src"], yx = { style: { "min-width": "0", flex: "1 1 auto" } }, bx = { style: { "font-size": "15px", "font-weight": "700", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, vx = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "2px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, wx = {
  key: 1,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, _x = ["aria-pressed", "aria-label", "onClick"], kx = { style: { flex: "0 0 auto", width: "44px", height: "44px", "border-radius": "50%", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, $x = ["src", "onError"], Sx = { style: { "min-width": "0", flex: "1 1 auto", display: "flex", "flex-direction": "column", gap: "2px" } }, Cx = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, Ex = {
  key: 0,
  style: { "font-size": "11px", "line-height": "1.4", color: "#94a3b8", "overflow-wrap": "anywhere" }
}, Ax = {
  key: 2,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Mx = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Tx = { style: { display: "flex", "align-items": "center", "justify-content": "space-between", padding: "6px 2px 0", "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#64748b" } }, zx = {
  key: 3,
  style: { display: "flex", "flex-direction": "column", gap: "8px" }
}, Nx = { style: { display: "flex", "align-items": "center", gap: "10px" } }, Ix = { style: { flex: "0 0 auto", width: "40px", height: "40px", "border-radius": "12px", overflow: "hidden", display: "flex", "align-items": "center", "justify-content": "center", background: "#e2e8f0" } }, Ox = ["src", "onError"], Rx = { style: { "min-width": "0", flex: "1 1 auto" } }, Dx = { style: { "font-size": "15px", "font-weight": "600", "line-height": "1.4", color: "#0f172a", "overflow-wrap": "anywhere" } }, jx = {
  key: 0,
  style: { "margin-top": "2px", "font-size": "12px", "line-height": "1.5", color: "#64748b", "overflow-wrap": "anywhere" }
}, Px = {
  key: 0,
  style: { "padding-top": "8px", "border-top": "1px dashed #e2e8f0", "font-size": "11px", "line-height": "1.6", color: "#64748b", "overflow-wrap": "anywhere" }
}, Fx = {
  key: 4,
  style: { display: "flex", "flex-direction": "column", "align-items": "center", gap: "6px", padding: "24px 16px", border: "1px dashed #cbd5e1", "border-radius": "16px", background: "#ffffff", "text-align": "center" }
}, Lx = { style: { "font-size": "12px", "line-height": "1.6", color: "#64748b" } }, Hx = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    const t = F(() => {
      var d, p;
      return fx((p = (d = C.state) == null ? void 0 : d.profile) == null ? void 0 : p.contacts);
    }), n = F(() => {
      var d, p;
      return dx((p = (d = C.state) == null ? void 0 : d.profile) == null ? void 0 : p.groups);
    }), o = F(() => C.state !== null), r = /* @__PURE__ */ ae({}), s = /* @__PURE__ */ ae(null), i = F(() => t.value.find((d) => d.key === s.value) ?? null);
    function a(d) {
      r.value[d] || (r.value = { ...r.value, [d]: !0 });
    }
    function l(d) {
      s.value = d.key;
    }
    function f() {
      s.value = null;
    }
    return We(t, (d) => {
      s.value && !d.some((p) => p.key === s.value) && (s.value = null);
    }), (d, p) => (b(), v("div", px, [
      c("div", ux, [
        c("div", hx, [
          p[1] || (p[1] = c("span", null, "角色卡联系人", -1)),
          c("span", null, "联系人 " + $(t.value.length) + " · 群聊 " + $(n.value.length), 1)
        ]),
        i.value ? (b(), v("section", gx, [
          c("span", xx, [
            i.value.avatar && !r.value[i.value.key] ? (b(), v("img", {
              key: 0,
              src: i.value.avatar,
              alt: "",
              loading: "lazy",
              decoding: "async",
              referrerpolicy: "no-referrer",
              style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
              onError: p[0] || (p[0] = (h) => a(i.value.key))
            }, null, 40, mx)) : (b(), v("span", {
              key: 1,
              style: ye([{ background: i.value.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
            }, $(i.value.initial), 5))
          ]),
          c("div", yx, [
            p[2] || (p[2] = c("div", { style: { "font-size": "11px", "font-weight": "700", "letter-spacing": "0.08em", color: "#b45309" } }, "通话", -1)),
            c("div", bx, $(i.value.displayName), 1),
            p[3] || (p[3] = c("div", { style: { "margin-top": "2px", "font-size": "13px", "font-weight": "600", "line-height": "1.5", color: "#92400e" } }, "0.1 alpha 暂未接入通话", -1))
          ]),
          c("button", {
            type: "button",
            "aria-label": "关闭通话提示",
            style: { "box-sizing": "border-box", flex: "0 0 auto", width: "26px", height: "26px", display: "flex", "align-items": "center", "justify-content": "center", border: "1px solid #fde68a", "border-radius": "999px", background: "#ffffff", color: "#92400e", "font-size": "12px", "line-height": "1", cursor: "pointer", appearance: "none", "font-family": "inherit", padding: "0" },
            onClick: f
          }, "✕")
        ])) : J("", !0),
        c("div", vx, [
          p[4] || (p[4] = c("span", null, "联系人", -1)),
          c("span", null, $(t.value.length) + " 位", 1)
        ]),
        t.value.length > 0 ? (b(), v("div", wx, [
          (b(!0), v(U, null, be(t.value, (h) => (b(), v("button", {
            key: h.key,
            type: "button",
            "aria-pressed": s.value === h.key,
            "aria-label": `${h.displayName}：查看通话提示`,
            style: ye([{ "box-sizing": "border-box", display: "flex", "align-items": "center", gap: "10px", width: "100%", padding: "9px 10px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "text-align": "left", cursor: "pointer", font: "inherit", color: "inherit", appearance: "none", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }, s.value === h.key ? "background:#eef2ff;border-color:#c7d2fe;" : ""]),
            onClick: (x) => l(h)
          }, [
            c("span", kx, [
              h.avatar && !r.value[h.key] ? (b(), v("img", {
                key: 0,
                src: h.avatar,
                alt: "",
                loading: "lazy",
                decoding: "async",
                referrerpolicy: "no-referrer",
                style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                onError: (x) => a(h.key)
              }, null, 40, $x)) : (b(), v("span", {
                key: 1,
                style: ye([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "16px", "font-weight": "700" }])
              }, $(h.initial), 5))
            ]),
            c("span", Sx, [
              c("span", Cx, $(h.displayName), 1),
              h.meta ? (b(), v("span", Ex, $(h.meta), 1)) : J("", !0)
            ]),
            p[5] || (p[5] = c("span", {
              style: { flex: "0 0 auto", width: "28px", height: "28px", display: "flex", "align-items": "center", "justify-content": "center", "border-radius": "10px", background: "#f1f5f9", "font-size": "14px" },
              "aria-hidden": "true"
            }, "📞", -1))
          ], 12, _x))), 128))
        ])) : (b(), v("div", Ax, [
          p[6] || (p[6] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "📞", -1)),
          p[7] || (p[7] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无联系人", -1)),
          c("div", Mx, $(o.value ? "这张角色卡还没有内置联系人。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        c("div", Tx, [
          p[8] || (p[8] = c("span", null, "群聊", -1)),
          c("span", null, $(n.value.length) + " 个", 1)
        ]),
        n.value.length > 0 ? (b(), v("div", zx, [
          (b(!0), v(U, null, be(n.value, (h) => (b(), v("article", {
            key: h.key,
            style: { display: "flex", "flex-direction": "column", gap: "8px", padding: "11px 12px", border: "1px solid #e6eaf3", "border-radius": "14px", background: "#ffffff", "box-shadow": "0 1px 2px rgba(15,23,42,0.04)" }
          }, [
            c("div", Nx, [
              c("span", Ix, [
                h.avatar && !r.value[h.key] ? (b(), v("img", {
                  key: 0,
                  src: h.avatar,
                  alt: "",
                  loading: "lazy",
                  decoding: "async",
                  referrerpolicy: "no-referrer",
                  style: { width: "100%", height: "100%", "object-fit": "cover", display: "block" },
                  onError: (x) => a(h.key)
                }, null, 40, Ox)) : (b(), v("span", {
                  key: 1,
                  style: ye([{ background: h.tint }, { width: "100%", height: "100%", display: "flex", "align-items": "center", "justify-content": "center", color: "#ffffff", "font-size": "15px", "font-weight": "700" }])
                }, $(h.initial), 5))
              ]),
              c("div", Rx, [
                c("div", Dx, $(h.name), 1),
                h.description ? (b(), v("div", jx, $(h.description), 1)) : J("", !0)
              ]),
              p[9] || (p[9] = c("span", { style: { flex: "0 0 auto", padding: "2px 7px", "border-radius": "999px", background: "#f1f5f9", color: "#64748b", "font-size": "10px", "font-weight": "700", "white-space": "nowrap" } }, "群聊", -1))
            ]),
            h.members.length > 0 ? (b(), v("div", Px, [
              p[10] || (p[10] = c("span", { style: { "font-weight": "700", color: "#94a3b8" } }, "成员", -1)),
              gt(" " + $(h.members.join("、")), 1)
            ])) : J("", !0)
          ]))), 128))
        ])) : (b(), v("div", Fx, [
          p[11] || (p[11] = c("span", {
            style: { "font-size": "26px", "line-height": "1.2" },
            "aria-hidden": "true"
          }, "👥", -1)),
          p[12] || (p[12] = c("div", { style: { "font-size": "14px", "font-weight": "600", color: "#0f172a" } }, "暂无群聊", -1)),
          c("div", Lx, $(o.value ? "这张角色卡还没有内置群聊。" : "角色卡数据还没有读取完成，稍后再看看。"), 1)
        ])),
        p[13] || (p[13] = c("p", { style: { margin: "2px 2px 0", "font-size": "11px", "line-height": "1.6", color: "#94a3b8" } }, " 以上为角色卡内置联系人与群聊，当前版本只读展示。 ", -1))
      ])
    ]));
  }
}), Bx = {
  id: "phone",
  title: "电话",
  icon: "📞",
  order: 130,
  component: Hx
}, Vx = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Ux = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), v("div", Vx, [...n[0] || (n[0] = [
      Le('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #bfdbfe;border-radius:18px;background:linear-gradient(135deg,#eff6ff 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#1d4ed8;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #bfdbfe;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，邮箱列表、邮件收发与详情等功能尚未迁移；这个页面不会读取或写入邮件数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), qx = {
  id: "email",
  title: "邮箱",
  icon: "✉️",
  order: 140,
  component: Ux
}, Yx = { style: { height: "100%", "min-height": "0", display: "flex", "flex-direction": "column", overflow: "hidden", background: "#f5f7fb", color: "#0f172a", "font-family": "system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" } }, Kx = /* @__PURE__ */ xe({
  __name: "View",
  setup(e) {
    return (t, n) => (b(), v("div", Yx, [...n[0] || (n[0] = [
      Le('<div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;"><section style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #99f6e4;border-radius:18px;background:linear-gradient(135deg,#f0fdfa 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0f766e;">0.1 alpha · 功能占位</span><span style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #99f6e4;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;">入口已就绪</span></div><h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3><p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;"> 当前版本先完成独立模块入口，内置浏览器与网页浏览功能尚未迁移；这个页面不会访问网络，也不会读取或写入浏览数据。 </p></section><section style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"><div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">模块入口</span><span style="font-weight:600;color:#0f172a;">已就绪</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">业务功能</span><span style="font-weight:600;color:#0f172a;">待迁移</span></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;"><span style="color:#94a3b8;">数据读写</span><span style="font-weight:600;color:#0f172a;">未启用</span></div></section><p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;"> 0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。 </p></div>', 1)
    ])]));
  }
}), Wx = {
  id: "browser",
  title: "浏览器",
  icon: "🌐",
  order: 150,
  component: Kx
}, Gx = "0.1.1", Jx = {
  version: Gx
}, Ei = Jx.version, Xx = {
  class: "settings-app sp-settings",
  "data-sp-test": "settings-app"
}, Qx = { class: "old-header settings-header" }, Zx = { class: "settings-scroll" }, em = {
  class: "settings-section",
  "aria-label": "角色卡内置数据",
  "data-sp-test": "builtin-stats"
}, tm = { class: "settings-card" }, nm = ["data-stat-key"], om = { class: "settings-row-text" }, rm = { class: "settings-row-title" }, sm = { class: "settings-row-sub" }, im = {
  class: "settings-section",
  "aria-label": "模块开关"
}, am = { class: "settings-section-title" }, lm = {
  class: "settings-card",
  "data-sp-test": "module-toggles",
  role: "group",
  "aria-label": "模块开关列表"
}, cm = ["data-module-id"], fm = { class: "settings-row-text" }, dm = { class: "settings-row-title" }, pm = { class: "toggle-switch" }, um = ["data-sp-test", "data-module-id", "checked", "aria-label", "onChange"], hm = { class: "settings-footer" }, gm = ["data-version"], xm = /* @__PURE__ */ xe({
  __name: "SettingsApp",
  setup(e) {
    const t = F(
      () => {
        var a, l;
        return ((l = (a = C.state) == null ? void 0 : a.settings) == null ? void 0 : l.enabledModules) ?? {};
      }
    ), n = F(
      () => Rn.filter((a) => t.value[a.id] !== !1).length
    ), o = F(() => {
      var d;
      const a = (d = C.state) == null ? void 0 : d.profile.user;
      if (!a) return "未读取到用户数据";
      const l = typeof a.nickname == "string" ? a.nickname.trim() : "", f = typeof a.name == "string" ? a.name.trim() : "";
      return `当前用户：${l || f || "我"}${a.font ? " · 字体 " + a.font : ""}`;
    }), r = F(() => {
      const a = C.state, l = (a == null ? void 0 : a.profile.contacts.length) ?? 0, f = (a == null ? void 0 : a.profile.groups.length) ?? 0;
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
    function s(a) {
      return t.value[a] !== !1;
    }
    function i(a, l) {
      const f = C.state;
      if (!f) return;
      const d = l.target, p = (d == null ? void 0 : d.checked) ?? !1;
      (!f.settings || typeof f.settings != "object") && (f.settings = { enabledModules: {} }), (!f.settings.enabledModules || typeof f.settings.enabledModules != "object") && (f.settings.enabledModules = {}), f.settings.enabledModules[a] = p, un();
    }
    return (a, l) => (b(), v("div", Xx, [
      c("header", Qx, [
        c("button", {
          type: "button",
          class: "header-back",
          "data-sp-test": "settings-home",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: l[0] || (l[0] = //@ts-ignore
          (...f) => ie(hn) && ie(hn)(...f))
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
      c("div", Zx, [
        c("section", em, [
          c("div", tm, [
            (b(!0), v(U, null, be(r.value.profileRows, (f) => (b(), v("div", {
              key: f.key,
              class: "settings-row",
              "data-stat-key": f.key
            }, [
              c("span", {
                class: Se(["settings-row-icon", "settings-row-icon--" + f.tone]),
                "aria-hidden": "true"
              }, $(f.icon), 3),
              c("span", om, [
                c("span", rm, $(f.title), 1),
                c("span", sm, $(f.sub), 1)
              ])
            ], 8, nm))), 128))
          ]),
          l[4] || (l[4] = c("p", { class: "settings-tip" }, "以上为角色卡内置角色 / 头像 / 背景 / 字体 / 音乐 / 表情包素材的只读统计，不在这里修改。", -1))
        ]),
        c("section", im, [
          c("h3", am, [
            l[5] || (l[5] = gt("模块开关 ", -1)),
            c("small", null, "已开启 " + $(n.value) + " / " + $(ie(Rn).length), 1)
          ]),
          c("div", lm, [
            (b(!0), v(U, null, be(ie(Rn), (f) => (b(), v("label", {
              key: f.id,
              class: "settings-row settings-row--toggle sp-toggle-row",
              "data-module-id": f.id
            }, [
              c("span", {
                class: Se(["settings-row-icon settings-row-icon--mini", "settings-row-icon--tone-" + f.order % 5]),
                "aria-hidden": "true"
              }, $(f.icon), 3),
              c("span", fm, [
                c("span", dm, $(f.title), 1),
                l[6] || (l[6] = c("span", { class: "settings-row-sub" }, "关闭后首页不再显示这个应用", -1))
              ]),
              c("span", pm, [
                c("input", {
                  type: "checkbox",
                  class: "toggle-switch-input sp-toggle-input",
                  "data-sp-test": "toggle-" + f.id,
                  "data-module-id": f.id,
                  checked: s(f.id),
                  "aria-label": "在首页显示" + f.title,
                  onChange: (d) => i(f.id, d)
                }, null, 40, um),
                l[7] || (l[7] = c("span", {
                  class: "toggle-switch-track",
                  "aria-hidden": "true"
                }, [
                  c("span", { class: "toggle-switch-knob" })
                ], -1))
              ])
            ], 8, cm))), 128))
          ]),
          l[8] || (l[8] = c("p", { class: "settings-tip" }, "关闭「设置」后，可在首页底部点「重新打开设置」返回本页。", -1))
        ]),
        c("footer", hm, [
          c("p", {
            class: "sp-version",
            "data-sp-test": "version",
            "data-version": ie(Ei)
          }, "小手机 " + $(ie(Ei)), 9, gm),
          l[9] || (l[9] = c("p", { class: "settings-foot-note" }, " 只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。 ", -1))
        ])
      ])
    ]));
  }
}), mm = {
  id: "settings",
  title: "设置",
  icon: "⚙️",
  order: 160,
  component: xm,
  chrome: "none"
}, Ai = {
  messages: rh,
  forum: ah,
  dynamic: fh,
  map: Th,
  music: Qh,
  live: tg,
  camera: rg,
  calendar: Fg,
  diary: Bg,
  utility: qg,
  "message-manager": z1,
  prompts: ax,
  phone: Bx,
  email: qx,
  browser: Wx,
  settings: mm
};
function Mi(e) {
  return typeof e == "object" && e !== null || typeof e == "function";
}
function ym(e, t) {
  if (Mi(t)) {
    const n = t;
    return Mi(n.component) ? n.component : t;
  }
  return console.error(`[小手机] 模块「${e}」没有可渲染的默认导出。`), {
    name: `SpMissingModule-${e}`,
    render: () => zf("div", { class: "sp-placeholder" }, `模块「${e}」尚未实现。`)
  };
}
const Ml = Rn.map((e) => {
  var t;
  return {
    ...e,
    component: ym(e.id, Ai[e.id]),
    chrome: (t = Ai[e.id]) == null ? void 0 : t.chrome
  };
}).sort((e, t) => e.order - t.order), bm = ["width", "height"], vm = {
  key: 3,
  d: "M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z"
}, wm = {
  key: 4,
  d: "M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z"
}, _m = {
  key: 12,
  d: "M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"
}, km = {
  key: 16,
  x: "4",
  y: "4",
  width: "16",
  height: "16",
  rx: "4"
}, Ti = /* @__PURE__ */ xe({
  __name: "AppIcon",
  props: {
    id: {},
    size: {}
  },
  setup(e) {
    const t = e, n = F(() => t.size ?? 26);
    return (o, r) => (b(), v("svg", {
      class: "sp-app-svg",
      width: n.value,
      height: n.value,
      viewBox: "0 0 24 24",
      fill: "currentColor",
      "aria-hidden": "true",
      focusable: "false"
    }, [
      e.id === "messages" ? (b(), v(U, { key: 0 }, [
        r[0] || (r[0] = c("path", { d: "M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z" }, null, -1)),
        r[1] || (r[1] = c("circle", {
          cx: "8.3",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1)),
        r[2] || (r[2] = c("circle", {
          cx: "12",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1)),
        r[3] || (r[3] = c("circle", {
          cx: "15.7",
          cy: "11.4",
          r: "1.15",
          fill: "rgba(0,0,0,.35)"
        }, null, -1))
      ], 64)) : e.id === "forum" ? (b(), v(U, { key: 1 }, [
        r[4] || (r[4] = c("circle", {
          cx: "8.2",
          cy: "8.4",
          r: "2.9"
        }, null, -1)),
        r[5] || (r[5] = c("path", { d: "M2.7 18.4c0-2.9 2.5-5 5.5-5s5.5 2.1 5.5 5v1H2.7z" }, null, -1)),
        r[6] || (r[6] = c("circle", {
          cx: "16.2",
          cy: "9.2",
          r: "2.3"
        }, null, -1)),
        r[7] || (r[7] = c("path", { d: "M14.7 13.6c.5-.2 1-.3 1.5-.3 2.7 0 4.9 1.8 4.9 4.3v.9h-5.4c-.1-1.9-.9-3.5-2.1-4.6.4-.2.7-.2 1.1-.3z" }, null, -1))
      ], 64)) : e.id === "dynamic" ? (b(), v(U, { key: 2 }, [
        r[8] || (r[8] = c("circle", {
          cx: "6",
          cy: "17.6",
          r: "2"
        }, null, -1)),
        r[9] || (r[9] = c("path", { d: "M4 10.6a9.4 9.4 0 0 1 9.4 9.4h-2.7A6.7 6.7 0 0 0 4 13.3z" }, null, -1)),
        r[10] || (r[10] = c("path", { d: "M4 4.8C13 4.8 19.6 11 19.8 19.6h-2.7C16.8 12.4 11.5 7.5 4 7.5z" }, null, -1))
      ], 64)) : e.id === "map" ? (b(), v("path", vm)) : e.id === "music" ? (b(), v("path", wm)) : e.id === "live" ? (b(), v(U, { key: 5 }, [
        r[11] || (r[11] = c("rect", {
          x: "2",
          y: "6",
          width: "13.4",
          height: "12",
          rx: "2.6"
        }, null, -1)),
        r[12] || (r[12] = c("path", { d: "M16.2 10.2 22 7v10l-5.8-3.2z" }, null, -1))
      ], 64)) : e.id === "camera" ? (b(), v(U, { key: 6 }, [
        r[13] || (r[13] = c("path", { d: "M8.3 5.3 9.7 3.4h4.6l1.4 1.9H20a2 2 0 0 1 2 2v11.2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7.3a2 2 0 0 1 2-2z" }, null, -1)),
        r[14] || (r[14] = c("circle", {
          cx: "12",
          cy: "12.8",
          r: "4",
          fill: "rgba(0,0,0,.32)"
        }, null, -1)),
        r[15] || (r[15] = c("circle", {
          cx: "12",
          cy: "12.8",
          r: "2.1",
          foreground: "rgba(255,255,255,.85)",
          fill: "rgba(255,255,255,.82)"
        }, null, -1))
      ], 64)) : e.id === "calendar" ? (b(), v(U, { key: 7 }, [
        r[16] || (r[16] = Le('<rect x="3" y="4.6" width="18" height="16.4" rx="2.4"></rect><path d="M7 2.4v4.2M17 2.4v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"></path><rect x="5.6" y="7.4" width="12.8" height="3.1" rx="1" fill="rgba(0,0,0,.32)"></rect><g fill="rgba(0,0,0,.32)"><rect x="6.4" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="15" y="12.3" width="2.6" height="2.4" rx=".5"></rect><rect x="6.4" y="16.1" width="2.6" height="2.4" rx=".5"></rect><rect x="10.7" y="16.1" width="2.6" height="2.4" rx=".5"></rect></g>', 4))
      ], 64)) : e.id === "diary" ? (b(), v(U, { key: 8 }, [
        r[17] || (r[17] = Le('<path d="M5 3.2h12.2A1.8 1.8 0 0 1 19 5v15.8H6.8A1.8 1.8 0 0 1 5 19z"></path><path d="M3.8 4.4h1.6v16h-1.6z" fill="rgba(0,0,0,.28)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.1" y="7.6" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="10.7" width="8.2" height="1.4" rx=".7"></rect><rect x="8.1" y="13.8" width="5.6" height="1.4" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "utility" ? (b(), v(U, { key: 9 }, [
        r[18] || (r[18] = c("rect", {
          x: "2.4",
          y: "7.6",
          width: "19.2",
          height: "12.6",
          rx: "2.4"
        }, null, -1)),
        r[19] || (r[19] = c("path", { d: "M8.2 7.6V6a2.2 2.2 0 0 1 2.2-2.2h3.2A2.2 2.2 0 0 1 15.8 6v1.6h-2.3V6.3h-3v1.3z" }, null, -1)),
        r[20] || (r[20] = c("rect", {
          x: "2.4",
          y: "11.6",
          width: "19.2",
          height: "2.4",
          fill: "rgba(0,0,0,.32)"
        }, null, -1)),
        r[21] || (r[21] = c("rect", {
          x: "10.4",
          y: "11",
          width: "3.2",
          height: "3.6",
          rx: ".8",
          fill: "rgba(255,255,255,.85)"
        }, null, -1))
      ], 64)) : e.id === "message-manager" ? (b(), v(U, { key: 10 }, [
        r[22] || (r[22] = c("path", { d: "M3 5.3A1.9 1.9 0 0 1 4.9 3.4h14.2A1.9 1.9 0 0 1 21 5.3V8H3z" }, null, -1)),
        r[23] || (r[23] = c("path", { d: "M3.8 9.6h16.4v9.1A1.9 1.9 0 0 1 18.3 20.6H5.7a1.9 1.9 0 0 1-1.9-1.9z" }, null, -1)),
        r[24] || (r[24] = c("rect", {
          x: "8.6",
          y: "12",
          width: "6.8",
          height: "1.8",
          rx: ".9",
          fill: "rgba(255,255,255,.85)"
        }, null, -1))
      ], 64)) : e.id === "prompts" ? (b(), v(U, { key: 11 }, [
        r[25] || (r[25] = Le('<path d="M6 2.6h8.1l4.9 4.9v13.9H6z"></path><path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)"></path><g fill="rgba(0,0,0,.32)"><rect x="8.6" y="11.2" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="14.4" width="7" height="1.5" rx=".7"></rect><rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7"></rect></g>', 3))
      ], 64)) : e.id === "phone" ? (b(), v("path", _m)) : e.id === "email" ? (b(), v(U, { key: 13 }, [
        r[26] || (r[26] = c("rect", {
          x: "2.2",
          y: "4.8",
          width: "19.6",
          height: "14.4",
          rx: "2.3"
        }, null, -1)),
        r[27] || (r[27] = c("path", {
          d: "M3.5 6.4 12 12.6l8.5-6.2",
          fill: "none",
          stroke: "rgba(0,0,0,.35)",
          "stroke-width": "1.9",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }, null, -1))
      ], 64)) : e.id === "browser" ? (b(), v(U, { key: 14 }, [
        r[28] || (r[28] = c("circle", {
          cx: "12",
          cy: "12",
          r: "9.6"
        }, null, -1)),
        r[29] || (r[29] = c("path", {
          d: "M15.6 8.4 13.4 13.4 8.4 15.6l2.2-5z",
          fill: "rgba(255,255,255,.9)"
        }, null, -1)),
        r[30] || (r[30] = c("circle", {
          cx: "12",
          cy: "12",
          r: "1.2",
          fill: "rgba(0,0,0,.35)"
        }, null, -1))
      ], 64)) : e.id === "settings" ? (b(), v(U, { key: 15 }, [
        r[31] || (r[31] = c("path", { d: "M10.3 2.3h3.4l.6 2.5c.5.15.95.35 1.4.6l2.35-1.05 2.4 2.4-1.05 2.35c.25.45.45.9.6 1.4l2.5.6v3.4l-2.5.6c-.15.5-.35.95-.6 1.4l1.05 2.35-2.4 2.4-2.35-1.05c-.45.25-.9.45-1.4.6l-.6 2.5h-3.4l-.6-2.5c-.5-.15-.95-.35-1.4-.6l-2.35 1.05-2.4-2.4 1.05-2.35c-.25-.45-.45-.9-.6-1.4l-2.5-.6v-3.4l2.5-.6c.15-.5.35-.95.6-1.4L4.15 6.75l2.4-2.4 2.35 1.05c.45-.25.9-.45 1.4-.6z" }, null, -1)),
        r[32] || (r[32] = c("circle", {
          cx: "12",
          cy: "12",
          r: "3.4",
          fill: "rgba(0,0,0,.34)"
        }, null, -1))
      ], 64)) : (b(), v("rect", km))
    ], 8, bm));
  }
});
function Tl() {
  const e = /* @__PURE__ */ ae(/* @__PURE__ */ new Date());
  let t = null;
  return Bo(() => {
    e.value = /* @__PURE__ */ new Date(), t = setInterval(() => {
      e.value = /* @__PURE__ */ new Date();
    }, 1e3);
  }), Wn(() => {
    t !== null && (clearInterval(t), t = null);
  }), e;
}
function zl(e) {
  const t = (n) => String(n).padStart(2, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}`;
}
const $m = { class: "home-scroll" }, Sm = {
  class: "home-widgets",
  "data-sp-test": "home-widgets"
}, Cm = { class: "home-widget home-widget--clock" }, Em = { class: "widget-clock-time" }, Am = { class: "widget-clock-date" }, Mm = {
  key: 0,
  class: "app-grid",
  role: "list",
  "data-sp-test": "module-grid"
}, Tm = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], zm = { class: "app-icon" }, Nm = ["aria-label"], Im = { class: "app-title sp-app-title" }, Om = {
  key: 1,
  class: "sp-home-empty home-empty",
  "data-sp-test": "home-empty"
}, Rm = { class: "home-bottom" }, Dm = {
  key: 1,
  class: "home-dock",
  "aria-label": "常用应用",
  "data-sp-test": "home-dock"
}, jm = ["data-sp-test", "data-module-id", "aria-label", "title", "onClick"], Pm = { class: "app-icon" }, Fm = ["aria-label"], Lm = { class: "app-title sp-app-title" }, Hm = /* @__PURE__ */ xe({
  __name: "HomeScreen",
  setup(e) {
    const t = ["phone", "email", "browser", "settings"], n = Tl(), o = F(() => zl(n.value)), r = F(() => {
      const h = n.value;
      return `${h.getFullYear()}年${h.getMonth() + 1}月${h.getDate()}日`;
    }), s = F(() => {
      var x, g;
      const h = ((g = (x = C.state) == null ? void 0 : x.settings) == null ? void 0 : g.enabledModules) ?? {};
      return [...Ml].filter((y) => h[y.id] !== !1).sort((y, w) => y.order - w.order);
    }), i = F(() => s.value.filter((h) => !t.includes(h.id))), a = F(() => s.value.filter((h) => t.includes(h.id))), l = F(() => {
      var h, x, g;
      return ((g = (x = (h = C.state) == null ? void 0 : h.settings) == null ? void 0 : x.enabledModules) == null ? void 0 : g.settings) === !1;
    }), f = F(() => {
      var g, y;
      const h = (g = C.state) == null ? void 0 : g.modules, x = (y = h == null ? void 0 : h.messages) == null ? void 0 : y.records;
      return Array.isArray(x) ? x.filter((w) => w && typeof w == "object" && w.unread === !0).length : 0;
    }), d = F(() => {
      var h, x;
      return ((x = (h = C.state) == null ? void 0 : h.profile.user) == null ? void 0 : x.phoneBg) ?? "";
    }), p = F(
      () => d.value ? { backgroundImage: `url("${d.value.replace(/"/g, "%22")}")` } : {}
    );
    return (h, x) => (b(), v("div", {
      class: Se(["home-screen sp-home", { "home-screen--wallpaper": d.value !== "" }]),
      "data-sp-test": "home",
      style: ye(p.value)
    }, [
      c("div", $m, [
        c("div", Sm, [
          c("div", Cm, [
            c("div", Em, $(o.value), 1),
            c("div", Am, $(r.value), 1)
          ]),
          x[2] || (x[2] = c("div", { class: "home-widget home-widget--weather" }, [
            c("div", { class: "widget-weather-temp" }, "20°C"),
            c("div", { class: "widget-weather-text" }, "晴朗")
          ], -1))
        ]),
        i.value.length > 0 ? (b(), v("div", Mm, [
          (b(!0), v(U, null, be(i.value, (g) => (b(), v("button", {
            key: g.id,
            type: "button",
            role: "listitem",
            class: "app-item",
            "data-sp-test": "module-" + g.id,
            "data-module-id": g.id,
            "aria-label": "打开" + g.title,
            title: "打开" + g.title,
            onClick: (y) => ie(ro)(g.id)
          }, [
            c("span", zm, [
              _e(Ti, {
                id: g.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            g.id === "messages" && f.value > 0 ? (b(), v("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, $(f.value > 99 ? "99+" : f.value), 9, Nm)) : J("", !0),
            c("span", Im, $(g.title), 1)
          ], 8, Tm))), 128))
        ])) : (b(), v("div", Om, [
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
            onClick: x[0] || (x[0] = (g) => ie(ro)("settings"))
          }, "重新打开设置")
        ]))
      ]),
      c("div", Rm, [
        l.value ? (b(), v("button", {
          key: 0,
          type: "button",
          class: "home-restore-link",
          "data-sp-test": "restore-settings",
          "aria-label": "重新打开设置",
          onClick: x[1] || (x[1] = (g) => ie(ro)("settings"))
        }, "⚙ 重新打开设置")) : J("", !0),
        a.value.length > 0 ? (b(), v("nav", Dm, [
          (b(!0), v(U, null, be(a.value, (g) => (b(), v("button", {
            key: g.id,
            type: "button",
            class: "app-item dock-item",
            "data-sp-test": "module-" + g.id,
            "data-module-id": g.id,
            "aria-label": "打开" + g.title,
            title: "打开" + g.title,
            onClick: (y) => ie(ro)(g.id)
          }, [
            c("span", Pm, [
              _e(Ti, {
                id: g.id,
                size: 27
              }, null, 8, ["id"])
            ]),
            g.id === "messages" && f.value > 0 ? (b(), v("span", {
              key: 0,
              class: "app-badge",
              "data-sp-test": "home-unread",
              "aria-label": "消息有 " + f.value + " 条未读"
            }, $(f.value > 99 ? "99+" : f.value), 9, Fm)) : J("", !0),
            c("span", Lm, $(g.title), 1)
          ], 8, jm))), 128))
        ])) : J("", !0),
        x[6] || (x[6] = c("p", { class: "home-note sp-home-note" }, "小手机 · 消息与设置保存在当前角色卡", -1))
      ])
    ], 6));
  }
}), Bm = ["data-module-id"], Vm = {
  key: 0,
  class: "old-header module-header"
}, Um = { class: "header-title sp-module-title-text" }, qm = ["data-module-id"], Ym = /* @__PURE__ */ xe({
  __name: "ModuleHost",
  props: {
    module: {}
  },
  setup(e) {
    return (t, n) => (b(), v("div", {
      class: Se(["sp-module module-view", { "module-view--own": e.module.chrome === "none" }]),
      "data-module-id": e.module.id,
      "data-sp-test": "module-view"
    }, [
      e.module.chrome !== "none" ? (b(), v("header", Vm, [
        c("button", {
          type: "button",
          class: "header-back sp-back-button",
          "data-sp-test": "module-back",
          "aria-label": "返回首页",
          title: "返回首页",
          onClick: n[0] || (n[0] = //@ts-ignore
          (...o) => ie(hn) && ie(hn)(...o))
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
        c("h1", Um, $(e.module.title), 1),
        n[2] || (n[2] = c("span", {
          class: "header-right",
          "aria-hidden": "true"
        }, null, -1))
      ])) : J("", !0),
      c("div", {
        class: Se(["sp-module-content module-content", { "module-content--own": e.module.chrome === "none" }]),
        "data-module-id": e.module.id
      }, [
        (b(), Dt(Bc(e.module.component), {
          key: e.module.id
        }))
      ], 10, qm)
    ], 10, Bm));
  }
}), Km = { class: "phone-container" }, Wm = { class: "phone-frame" }, Gm = { class: "phone-screen sp-screen" }, Jm = {
  class: "phone-statusbar sp-statusbar",
  "aria-hidden": "true"
}, Xm = {
  class: "status-time sp-status-time",
  "data-sp-test": "clock",
  "aria-label": "当前时间"
}, Qm = {
  key: 0,
  class: "sp-banner sp-banner-error",
  role: "alert",
  "data-sp-test": "error"
}, Zm = { class: "sp-banner-text" }, e0 = {
  key: 1,
  class: "sp-banner sp-banner-warn",
  role: "alert",
  "data-sp-test": "save-error"
}, t0 = { class: "sp-banner-text" }, n0 = {
  key: 2,
  class: "sp-placeholder",
  "data-sp-test": "loading"
}, o0 = {
  key: 3,
  class: "sp-placeholder",
  "data-sp-test": "no-state"
}, r0 = /* @__PURE__ */ xe({
  __name: "PhoneShell",
  setup(e) {
    const t = Tl(), n = F(() => zl(t.value)), o = F(() => {
      if (!C.state) return null;
      const h = C.activeModule;
      return h ? Ml.find((x) => x.id === h) ?? null : null;
    }), r = F(() => {
      var h;
      return ((h = o.value) == null ? void 0 : h.chrome) === "none";
    }), s = /* @__PURE__ */ ae(0), i = /* @__PURE__ */ ae(0);
    let a = null;
    function l(h) {
      a = { x: h.clientX, y: h.clientY, baseX: s.value, baseY: i.value }, window.addEventListener("pointermove", f), window.addEventListener("pointerup", d, { once: !0 }), h.preventDefault();
    }
    function f(h) {
      a && (s.value = a.baseX + (h.clientX - a.x), i.value = a.baseY + (h.clientY - a.y));
    }
    function d() {
      a = null, window.removeEventListener("pointermove", f);
    }
    Wn(() => {
      window.removeEventListener("pointermove", f), window.removeEventListener("pointerup", d);
    });
    const p = F(() => ({
      transform: `translate(${s.value}px, ${i.value}px)`
    }));
    return (h, x) => (b(), v("div", {
      class: "phone-wrapper sp-phone",
      "data-sp-test": "phone",
      role: "dialog",
      "aria-label": "小手机",
      style: ye(p.value)
    }, [
      c("div", Km, [
        c("div", Wm, [
          x[6] || (x[6] = c("div", {
            class: "phone-notch",
            "aria-hidden": "true"
          }, [
            c("span", { class: "phone-speaker" }),
            c("span", { class: "phone-camera" })
          ], -1)),
          c("div", Gm, [
            c("header", Jm, [
              c("span", Xm, $(n.value), 1),
              x[1] || (x[1] = Le('<span class="status-icons"><svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="4.5" y="6" width="3" height="6" rx="1"></rect><rect x="9" y="3.5" width="3" height="8.5" rx="1"></rect><rect x="13.5" y="1" width="3" height="11" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"></path></svg><svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"></rect><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"></rect><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path></svg></span>', 1))
            ]),
            ie(C).error ? (b(), v("div", Qm, [
              x[2] || (x[2] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "⚠️", -1)),
              c("span", Zm, $(ie(C).error), 1)
            ])) : J("", !0),
            ie(C).saveError ? (b(), v("div", e0, [
              x[3] || (x[3] = c("span", {
                class: "sp-banner-icon",
                "aria-hidden": "true"
              }, "💾", -1)),
              c("span", t0, "保存失败：" + $(ie(C).saveError), 1)
            ])) : J("", !0),
            c("div", {
              class: Se(["sp-body", { "sp-body--own-chrome": r.value }])
            }, [
              o.value ? (b(), Dt(Ym, {
                key: 0,
                module: o.value
              }, null, 8, ["module"])) : ie(C).state ? (b(), Dt(Hm, { key: 1 })) : ie(C).ready ? (b(), v("div", o0, [...x[5] || (x[5] = [
                c("div", {
                  class: "sp-placeholder-icon",
                  "aria-hidden": "true"
                }, "📵", -1),
                c("p", null, "请先打开一张角色卡，再回来打开小手机。", -1)
              ])])) : (b(), v("div", n0, [...x[4] || (x[4] = [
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
        (...g) => ie(si) && ie(si)(...g))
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
}), s0 = /* @__PURE__ */ xe({
  __name: "App",
  setup(e) {
    return We(
      () => C.state,
      (t, n) => {
        t !== n && ll();
      }
    ), (t, n) => ie(C).visible ? (b(), Dt(r0, { key: 0 })) : (b(), Dt(zp, { key: 1 }));
  }
}), i0 = '#smallphone-root{font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif)}.phone-wrapper,.phone-wrapper *,.sp-fab{box-sizing:border-box}.phone-wrapper{position:fixed;top:46px;right:46px;z-index:2147482999;width:384px;max-width:calc(100vw - 16px);pointer-events:none;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);color:#1f2937;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}.phone-wrapper>*{pointer-events:auto}.phone-wrapper .phone-container{position:relative;width:100%}.phone-wrapper .phone-frame{position:relative;width:100%;height:min(672px,calc(100vh - 72px));min-height:480px;padding:10px;border-radius:52px;background:linear-gradient(150deg,#2d2e33,#121316 42%,#1c1d21);box-shadow:0 0 0 1px #ffffff14 inset,0 2px #ffffff1f inset,0 22px 48px #090e1e8c,0 4px 12px #090e1e66}.phone-wrapper .phone-screen{position:relative;width:100%;height:100%;border-radius:42px;overflow:hidden;background:#f2f6fd;display:flex;flex-direction:column}.phone-wrapper .phone-notch{position:absolute;top:10px;left:50%;transform:translate(-50%);width:118px;height:25px;border-radius:0 0 17px 17px;background:#0c0d10;z-index:120;display:flex;align-items:center;justify-content:center;gap:10px}.phone-wrapper .phone-speaker{width:42px;height:5px;border-radius:3px;background:#2a2c31}.phone-wrapper .phone-camera{width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3b4a6b,#10131c 60%)}.phone-wrapper .phone-statusbar{position:absolute;top:0;left:0;right:0;height:36px;z-index:45;display:flex;align-items:center;justify-content:space-between;padding:9px 24px 0;pointer-events:none;color:#15171c;font-size:13.5px;font-weight:700;letter-spacing:.2px}.phone-wrapper .status-icons{display:inline-flex;align-items:center;gap:4px}.phone-wrapper:has(.home-screen--wallpaper) .phone-statusbar{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .phone-close-btn,.phone-wrapper .phone-drag-btn{position:absolute;right:-10px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff;z-index:130;transition:transform .15s ease,background .15s ease}.phone-wrapper .phone-close-btn{top:2px;width:32px;height:32px;border-radius:50%;background:linear-gradient(160deg,#8ea2e8,#6f86d6);box-shadow:0 3px 10px #283c8259}.phone-wrapper .phone-drag-btn{top:42px;width:28px;height:28px;border-radius:9px;background:linear-gradient(160deg,#8ea2e8d9,#6f86d6d9);cursor:grab}.phone-wrapper .phone-close-btn:hover,.phone-wrapper .phone-drag-btn:hover{transform:scale(1.06)}.phone-wrapper .phone-close-btn:active,.phone-wrapper .phone-drag-btn:active{transform:scale(.94)}.sp-fab{position:fixed;right:20px;bottom:22px;z-index:2147482998;display:flex;align-items:center;gap:6px;padding:10px 16px;border:none;border-radius:24px;background:linear-gradient(135deg,#6c8cff,#4f6ef0);color:#fff;font-size:14px;font-weight:600;font-family:var(--phone-user-font, "Microsoft YaHei", "PingFang SC", system-ui, sans-serif);box-shadow:0 6px 20px #4f6ef066;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}.sp-fab:hover{transform:translateY(-2px);box-shadow:0 9px 24px #4f6ef07a}.sp-fab:active{transform:scale(.96)}.sp-fab-icon{font-size:18px;line-height:1}.sp-fab-badge{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff3b30;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #b41e1466}.phone-wrapper .sp-body{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;overflow:hidden}.phone-wrapper .sp-banner{display:flex;align-items:flex-start;gap:8px;margin:40px 12px 0;padding:8px 12px;border-radius:12px;font-size:12px;line-height:1.5;position:relative;z-index:70;pointer-events:auto;-webkit-user-select:text;user-select:text}.phone-wrapper .sp-banner-error{background:#fff1f0;color:#b42318;border:1px solid #ffd4d0}.phone-wrapper .sp-banner-warn{background:#fff8e6;color:#8a5a00;border:1px solid #ffe7b3}.phone-wrapper .sp-banner-icon{flex:none}.phone-wrapper .sp-placeholder{position:absolute;top:0;right:0;bottom:0;left:0;padding:38% 24px 0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:#8b93a1;font-size:13px;line-height:1.6}.phone-wrapper .sp-placeholder-icon{font-size:40px}.phone-wrapper .sp-avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;overflow:hidden;border-radius:50%;background:linear-gradient(150deg,#c7d4ff,#8ea7f5);color:#fff;font-weight:700;line-height:1}.phone-wrapper .sp-avatar--sm{width:28px;height:28px;font-size:12px}.phone-wrapper .sp-avatar--md{width:36px;height:36px;font-size:14px}.phone-wrapper .sp-avatar--lg{width:52px;height:52px;font-size:19px}.phone-wrapper .sp-avatar--c0{background:linear-gradient(150deg,#ffb3c1,#f78fa7)}.phone-wrapper .sp-avatar--c1{background:linear-gradient(150deg,#a9c6ff,#7da2f5)}.phone-wrapper .sp-avatar--c2{background:linear-gradient(150deg,#ffd59a,#f6b56b)}.phone-wrapper .sp-avatar--c3{background:linear-gradient(150deg,#a8e6cf,#71cfa4)}.phone-wrapper .sp-avatar--c4{background:linear-gradient(150deg,#d7c2ff,#b39df5)}.phone-wrapper .sp-avatar--c5{background:linear-gradient(150deg,#9adcf2,#66c2e6)}.phone-wrapper .sp-avatar-img{width:100%;height:100%;object-fit:cover;display:block}.phone-wrapper .home-screen{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background-color:#f4f7fc;background-image:linear-gradient(170deg,#e9f1fc,#f6f8fc 52%,#eef2f8);background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper{background-color:#6f86b8;background-size:cover;background-position:center}.phone-wrapper .home-screen--wallpaper:before{content:"";position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,#121c342e,#121c341a 45%,#121c344d);pointer-events:none}.phone-wrapper .home-scroll{position:relative;z-index:1;flex:1;min-height:0;overflow-y:auto;padding:48px 18px 6px;scrollbar-width:none}.phone-wrapper .home-scroll::-webkit-scrollbar{display:none}.phone-wrapper .home-widgets{display:flex;gap:12px}.phone-wrapper .home-widget{flex:1;min-width:0;border-radius:20px;padding:16px 8px 14px;text-align:center;color:#fff;background:linear-gradient(160deg,#c9cdd4,#a9aeb6);box-shadow:0 3px 10px #3c486029,0 1px #ffffff59 inset}.phone-wrapper .home-screen--wallpaper .home-widget{background:#ffffff42;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}.phone-wrapper .widget-clock-time{font-size:31px;font-weight:700;line-height:1.1;letter-spacing:.5px}.phone-wrapper .widget-clock-date{margin-top:5px;font-size:11.5px;opacity:.92;letter-spacing:.4px}.phone-wrapper .widget-weather-temp{font-size:30px;font-weight:700;line-height:1.15}.phone-wrapper .widget-weather-text{margin-top:4px;font-size:11.5px;opacity:.92;letter-spacing:2px}.phone-wrapper .app-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 6px;margin-top:24px}.phone-wrapper .app-item{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;background:none;border:none;color:inherit;font-family:inherit;cursor:pointer;min-width:0}.phone-wrapper .app-badge{position:absolute;top:-4px;left:calc(50% + 13px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#ff3b30;color:#fff;font-size:10.5px;font-weight:700;line-height:18px;text-align:center;box-shadow:0 1px 4px #b41e1466;pointer-events:none;z-index:2}.phone-wrapper .app-icon{width:54px;height:54px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,#b9bec6,#8d949e);box-shadow:0 2px 7px #28344a29,0 1px #ffffff59 inset;transition:transform .15s ease,box-shadow .15s ease}.phone-wrapper .app-item:hover .app-icon{transform:translateY(-2px) scale(1.04);box-shadow:0 6px 14px #28344a3d,0 1px #ffffff59 inset}.phone-wrapper .app-item:active .app-icon{transform:scale(.94)}.phone-wrapper .app-title{font-size:12px;line-height:1.2;color:#8a909b;letter-spacing:.3px;white-space:nowrap}.phone-wrapper .home-screen--wallpaper .app-title{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}.phone-wrapper .home-screen--wallpaper .app-icon{background:#ffffff3d;border:1px solid rgba(255,255,255,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 3px 10px #0a122838}.phone-wrapper .home-empty{margin-top:28px;text-align:center;color:#8a909b;font-size:12px;line-height:1.7}.phone-wrapper .home-screen--wallpaper .home-empty{color:#fff}.phone-wrapper .sp-home-empty-icon{font-size:34px}.phone-wrapper .sp-home-empty-title{margin:4px 0 0;font-size:14px;font-weight:600}.phone-wrapper .sp-home-empty-hint{margin:2px 0 0}.phone-wrapper .home-restore-btn{margin-top:10px;padding:8px 16px;border-radius:18px;border:none;background:#5b7cfa;color:#fff;font-size:12.5px;font-family:inherit;cursor:pointer}.phone-wrapper .home-bottom{position:relative;z-index:1;flex:none;padding:8px 14px 10px}.phone-wrapper .home-restore-link{display:block;margin:0 auto 6px;padding:6px 14px;border-radius:16px;border:none;background:#ffffffd9;color:#4f6ef0;font-size:12px;font-family:inherit;cursor:pointer}.phone-wrapper .home-dock{display:flex;align-items:flex-start;justify-content:space-around;padding:11px 6px 8px;border-radius:26px;background:#9ea4ac9e;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 18px #28344a29}.phone-wrapper .home-screen--wallpaper .home-dock{background:#ffffff3d;border:1px solid rgba(255,255,255,.32)}.phone-wrapper .dock-item{gap:3px}.phone-wrapper .dock-item .app-icon{width:44px;height:44px;border-radius:0;background:transparent;box-shadow:none;color:#fff}.phone-wrapper .home-screen--wallpaper .dock-item .app-icon{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}.phone-wrapper .dock-item .app-title{color:#fff;font-size:11px;text-shadow:0 1px 2px rgba(20,30,50,.35)}.phone-wrapper .home-note{margin:6px 0 0;text-align:center;font-size:10px;color:#afb4bd;letter-spacing:.2px}.phone-wrapper .home-screen--wallpaper .home-note{color:#ffffffb8;text-shadow:0 1px 2px rgba(0,0,0,.4)}.phone-wrapper .sp-module{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;background:#eef4fc}.phone-wrapper .module-view--own{background:transparent}.phone-wrapper .old-header{flex:none;display:grid;grid-template-columns:40px 1fr 40px;align-items:center;padding:38px 12px 8px;min-height:86px}.phone-wrapper .header-back{width:34px;height:34px;border-radius:50%;border:none;background:#fff;color:#5b7cfa;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px #4664b424;transition:transform .15s ease}.phone-wrapper .header-back:hover{transform:scale(1.05)}.phone-wrapper .header-back:active{transform:scale(.94)}.phone-wrapper .header-title{margin:0;text-align:center;font-size:17px;font-weight:700;color:#18202e;letter-spacing:.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .header-right{display:flex;align-items:center;justify-content:center;color:#5b7cfa;min-width:34px}.phone-wrapper .header-right--icons{gap:0;opacity:.85}.phone-wrapper .module-header{background:linear-gradient(180deg,#e9f2fd,#f1f6fd)}.phone-wrapper .sp-module-content{flex:1;min-height:0;overflow-y:auto;padding:0 0 8px}.phone-wrapper .module-content--own{overflow:hidden;display:flex;flex-direction:column;position:relative;padding:0}.phone-wrapper .sp-messages{flex:1;min-height:0;display:flex;flex-direction:column}.phone-wrapper .messages-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f3f7fe 42%,#f4f6fa)}.phone-wrapper .messages-header{background:transparent}.phone-wrapper .conversation-area{flex:1;min-height:0;overflow:hidden;position:relative}.phone-wrapper .conversation-area--wallpaper{background-size:cover;background-position:center}.phone-wrapper .conversation-scroll{height:100%;overflow-y:auto;padding:4px 12px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}.phone-wrapper .conversation-card{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:12px;border:none;border-radius:17px;background:#fff;color:inherit;font-family:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 10px #4664a014;transition:transform .12s ease,box-shadow .12s ease;flex:none}.phone-wrapper .conversation-area--wallpaper .conversation-card{background:#ffffffe6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.phone-wrapper .conversation-card:hover{transform:translateY(-1px);box-shadow:0 5px 16px #4664a024}.phone-wrapper .conversation-card:active{transform:scale(.985)}.phone-wrapper .conversation-card .sp-avatar{border-radius:15px}.phone-wrapper .conversation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}.phone-wrapper .conversation-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.phone-wrapper .conversation-name{font-size:16px;font-weight:700;color:#1b2230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-time{flex:none;font-size:11px;color:#9aa1ad;letter-spacing:.2px}.phone-wrapper .conversation-preview{font-size:12.5px;color:#7c8595;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .conversation-preview--empty{color:#b3b9c3}.phone-wrapper .conversation-tag{position:absolute;right:10px;bottom:8px;font-size:9.5px;color:#8a9bbd;background:#eef3ff;border-radius:6px;padding:1px 5px;line-height:1.5}.phone-wrapper .conv-unread-badge{position:absolute;right:12px;bottom:12px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#5b7cfa;color:#fff;font-size:11px;font-weight:700;line-height:20px;text-align:center;box-shadow:0 2px 6px #4664e659}.phone-wrapper .friend-online-dot{width:9px;height:9px;border-radius:50%;background:#34c759;box-shadow:0 0 0 2px #e5f8ea;flex:none}.phone-wrapper .sp-section-empty,.phone-wrapper .old-empty{margin:10px 4px;padding:18px 12px;text-align:center;color:#8b93a1;font-size:12.5px;line-height:1.7;background:#ffffffa6;border-radius:14px}.phone-wrapper .bottom-tabbar{flex:none;display:flex;background:#fff;border-top:1px solid #edf1f7;padding:5px 16px 6px;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .tab-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:4px 0 2px;border:none;background:none;color:#a3aab5;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .tab-item--active{color:#5b7cfa}.phone-wrapper .chat-detail{flex:1;min-height:0;display:flex;flex-direction:column;position:relative;background-color:#f3f6fb;background-size:cover;background-position:center}.phone-wrapper .chat-header{flex:none;display:flex;align-items:center;gap:8px;padding:36px 12px 10px;background:#ffffffed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 10px #4664a00f;z-index:5}.phone-wrapper .chat-back{flex:none;display:flex;align-items:center;justify-content:center;padding:2px 0;border:none;background:none;color:#4f7df3;cursor:pointer}.phone-wrapper .chat-identity{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.phone-wrapper .chat-identity-text{min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .chat-name{font-size:15.5px;font-weight:700;color:#18202e;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px}.phone-wrapper .chat-online{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#34a853;line-height:1.2}.phone-wrapper .chat-online-dot{width:6px;height:6px;border-radius:50%;background:#34c759}.phone-wrapper .chat-header-icons{flex:none;display:inline-flex;align-items:center;gap:12px;color:#2f3747;padding-right:2px}.phone-wrapper .chat-detail-body{flex:1;min-height:0;overflow-y:auto;padding:10px 11px 16px;display:flex;flex-direction:column;scrollbar-width:thin}.phone-wrapper .chat-detail-body--wallpaper{background-color:#e9eef6}.phone-wrapper .chat-date-pill{margin:8px auto 4px;padding:3px 12px;border-radius:12px;background:#78808e8c;color:#fff;font-size:10.5px;letter-spacing:.3px;line-height:1.6;flex:none}.phone-wrapper .msg-row{display:flex;align-items:flex-start;gap:8px;margin:9px 0;flex:none}.phone-wrapper .msg-row--out{justify-content:flex-end}.phone-wrapper .msg-row .sp-avatar{width:34px;height:34px;font-size:13px;box-shadow:0 1px 4px #1e2c461f}.phone-wrapper .msg-stack{display:flex;flex-direction:column;align-items:flex-start;max-width:73%;min-width:0}.phone-wrapper .msg-stack--out{align-items:flex-end}.phone-wrapper .msg-sender{font-size:10.5px;color:#6b7484;margin:0 0 3px 4px;text-shadow:0 1px 2px rgba(255,255,255,.6)}.phone-wrapper .msg-bubble{padding:9px 12px;border-radius:5px 17px 17px;background:#fff;color:#1f2937;font-size:14px;line-height:1.52;box-shadow:0 1px 4px #1e2c4617;word-break:break-word;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.phone-wrapper .msg-bubble--out{border-radius:17px 5px 17px 17px;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;box-shadow:0 2px 8px #4e7cf052}.phone-wrapper .msg-text{white-space:pre-wrap}.phone-wrapper .msg-quote{margin-bottom:6px;padding:5px 8px;border-left:3px solid #82a2fb;border-radius:6px;background:#5b7cfa14;color:#5b6577;font-size:11.5px;line-height:1.45;max-height:3.1em;overflow:hidden}.phone-wrapper .msg-sticker{display:block;max-width:128px;max-height:128px;border-radius:10px}.phone-wrapper .msg-time{margin-top:4px;font-size:10px;color:#8b93a1;line-height:1.3;letter-spacing:.2px;text-shadow:0 1px 1px rgba(255,255,255,.5)}.phone-wrapper .msg-out-meta{display:flex;align-items:center;gap:8px}.phone-wrapper .msg-status{margin-top:4px;font-size:10px;color:#6f8ef5;line-height:1.3}.phone-wrapper .msg-status--sent{color:#1f9d55}.phone-wrapper .msg-recall{margin-top:4px;padding:1px 9px;border:1px solid rgba(91,124,250,.45);border-radius:9px;background:#fffc;color:#4f6ef0;font-family:inherit;font-size:10px;line-height:1.55;cursor:pointer;transition:background .15s ease}.phone-wrapper .msg-recall:hover{background:#eef3ff}.phone-wrapper .msg-recall:active{transform:scale(.95)}.phone-wrapper .msg-local-note{margin-top:1px;font-size:9.5px;color:#9aa1ad;text-align:right}.phone-wrapper .chat-detail-body--wallpaper .msg-time,.phone-wrapper .chat-detail-body--wallpaper .msg-local-note{background:#ffffffb8;color:#5f6b7f;border-radius:7px;padding:1px 6px;text-shadow:none}.phone-wrapper .chat-detail-body--wallpaper .msg-status{background:#ffffffdb;color:#4f6ef0;border-radius:7px;padding:1px 6px}.phone-wrapper .chat-detail-body--wallpaper .msg-status--sent{color:#15803d}.phone-wrapper .chat-detail-body--wallpaper .msg-sender{background:#ffffffb8;color:#4b5563;padding:1px 6px;border-radius:7px;text-shadow:none}.phone-wrapper .chat-empty{margin:auto;padding:24px 20px;text-align:center;color:#8b93a1;max-width:280px}.phone-wrapper .sp-chat-empty-icon{font-size:36px}.phone-wrapper .sp-chat-empty-title{margin:8px 0 4px;font-size:14px;font-weight:600;color:#5b6478}.phone-wrapper .sp-chat-empty-hint{margin:0;font-size:11.5px;line-height:1.7;color:#8b93a1}.phone-wrapper .chat-composer{flex:none;padding:8px 10px 12px;background:#fff;border-top:1px solid #eef1f6;box-shadow:0 -2px 10px #4664a00d}.phone-wrapper .composer-error{margin:0 0 6px;padding:5px 10px;border-radius:10px;background:#fff1f0;color:#b42318;font-size:11.5px;line-height:1.5}.phone-wrapper .chat-input-row{display:flex;align-items:flex-end;gap:8px}.phone-wrapper .chat-plus{flex:none;width:36px;height:36px;border-radius:50%;border:none;background:#edf3ff;color:#5b7cfa;font-size:22px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .18s ease,background .18s ease}.phone-wrapper .chat-plus--open{transform:rotate(45deg);background:#e3ecff}.phone-wrapper .chat-input{flex:1;min-width:0;min-height:38px;max-height:96px;resize:none;border:1px solid #e3e8f2;border-radius:19px;padding:9px 14px;background:#f7f9fc;color:#1f2937;font-family:inherit;font-size:14px;line-height:20px;outline:none;transition:border-color .15s ease,background .15s ease}.phone-wrapper .chat-input:focus{border-color:#9bb5ff;background:#fff}.phone-wrapper .chat-send{flex:none;width:38px;height:38px;border-radius:50%;border:none;background:linear-gradient(140deg,#6b93f8,#4e7cf0);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 9px #4e7cf066;transition:transform .15s ease,opacity .15s ease}.phone-wrapper .chat-send:hover{transform:translateY(-1px)}.phone-wrapper .chat-send:active{transform:scale(.94)}.phone-wrapper .chat-send:disabled{opacity:.42;cursor:default;box-shadow:none;transform:none}.phone-wrapper .chat-tools{margin:0 0 8px;padding:6px 2px 4px;border-top:1px dashed #eef1f6}.phone-wrapper .chat-tool-options{display:flex;gap:4px}.phone-wrapper .chat-tool-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0;border:none;border-radius:12px;background:none;color:#4b5563;font-family:inherit;font-size:10.5px;cursor:pointer}.phone-wrapper .chat-tool-btn--active{background:#eef3ff;color:#4f6ef0}.phone-wrapper .chat-tool-btn--disabled{opacity:.42;cursor:default}.phone-wrapper .chat-tool-ico{font-size:22px;line-height:1.15}.phone-wrapper .sticker-panel{max-height:178px;overflow-y:auto;margin-top:6px;padding:2px;scrollbar-width:thin}.phone-wrapper .sticker-empty{margin:10px 0;text-align:center;font-size:12px;color:#9aa1ad}.phone-wrapper .sticker-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phone-wrapper .sticker-item{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px;border:none;border-radius:11px;background:#f5f7fb;cursor:pointer;min-width:0}.phone-wrapper .sticker-item:hover{background:#eaeffb}.phone-wrapper .sticker-img{width:58px;height:58px;object-fit:cover;border-radius:8px;display:block;background:#e9eef7}.phone-wrapper .sticker-name{width:100%;font-size:10px;color:#6b7484;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .emoji-panel{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:160px;overflow-y:auto;margin-top:6px;padding:2px}.phone-wrapper .emoji-item{padding:5px 0;font-size:21px;line-height:1.2;border:none;border-radius:8px;background:none;cursor:pointer}.phone-wrapper .emoji-item:hover{background:#f0f4fc}.phone-wrapper .settings-app{flex:1;min-height:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#e8f1fd,#f2f6fd 38%,#f4f7fc)}.phone-wrapper .settings-header{background:transparent}.phone-wrapper .settings-scroll{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 18px;scrollbar-width:thin}.phone-wrapper .settings-section{margin-bottom:4px}.phone-wrapper .settings-section-title{margin:12px 4px 8px;font-size:13px;font-weight:600;color:#5f6b7f;display:flex;align-items:baseline;justify-content:space-between}.phone-wrapper .settings-section-title small{font-size:11px;font-weight:400;color:#8b93a1}.phone-wrapper .settings-card{background:#fff;border-radius:18px;padding:2px 14px;box-shadow:0 2px 12px #4664a014}.phone-wrapper .settings-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f3f7}.phone-wrapper .settings-row:last-child{border-bottom:none}.phone-wrapper .settings-row-icon{flex:none;width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;line-height:1;box-shadow:0 2px 6px #283c6424}.phone-wrapper .settings-row-icon--pink{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--orange{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--yellow{background:linear-gradient(150deg,#ffdc6e,#ffb81f)}.phone-wrapper .settings-row-icon--green{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--cyan{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--mini{width:36px;height:36px;border-radius:11px;font-size:17px}.phone-wrapper .settings-row-icon--tone-0{background:linear-gradient(150deg,#74d9f3,#2db6e9)}.phone-wrapper .settings-row-icon--tone-1{background:linear-gradient(150deg,#ffa1b3,#ff6f8f)}.phone-wrapper .settings-row-icon--tone-2{background:linear-gradient(150deg,#ffc285,#ff9550)}.phone-wrapper .settings-row-icon--tone-3{background:linear-gradient(150deg,#7ee0b8,#35c590)}.phone-wrapper .settings-row-icon--tone-4{background:linear-gradient(150deg,#b7a7ff,#8a78f0)}.phone-wrapper .settings-row-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.phone-wrapper .settings-row-title{font-size:14.5px;font-weight:600;color:#1b2230;line-height:1.35}.phone-wrapper .settings-row-sub{font-size:11.5px;color:#8b93a1;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone-wrapper .settings-tip{margin:7px 6px 2px;font-size:10.5px;color:#98a0ad;line-height:1.6}.phone-wrapper .toggle-switch{position:relative;flex:none;width:44px;height:26px;display:inline-block}.phone-wrapper .toggle-switch-input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:2}.phone-wrapper .toggle-switch-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:13px;background:#d9dfe9;transition:background .2s ease;pointer-events:none}.phone-wrapper .toggle-switch-knob{position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #14223c40;transition:transform .2s ease}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track{background:#5b7cfa}.phone-wrapper .toggle-switch-input:checked+.toggle-switch-track .toggle-switch-knob{transform:translate(18px)}.phone-wrapper .toggle-switch-input:focus-visible+.toggle-switch-track{box-shadow:0 0 0 3px #5b7cfa47}.phone-wrapper .settings-footer{padding:16px 6px 6px;text-align:center}.phone-wrapper .sp-version{margin:0 0 4px;font-size:12px;font-weight:600;color:#5f6b7f;letter-spacing:.3px}.phone-wrapper .settings-foot-note{margin:0;font-size:10.5px;color:#98a0ad;line-height:1.65}.phone-wrapper .module-content{background:linear-gradient(180deg,#eef4fd,#f5f8fd)}.phone-wrapper .module-content>*{max-width:100%}@media screen and (max-width:768px){.phone-wrapper{top:24px;right:8px;width:min(384px,calc(100vw - 16px))}}', a0 = "phone_chat_custom_css", Kr = "smallphone-legacy-font", Wr = "smallphone-legacy-chat-css", zi = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';
let ho = "", go = "", Nl = [];
function l0() {
  var i;
  if (typeof document > "u") return;
  const e = C.state, t = typeof ((i = e == null ? void 0 : e.profile.user) == null ? void 0 : i.font) == "string" ? e.profile.user.font.trim() : "", n = (e == null ? void 0 : e.assets.fonts) ?? [], o = t ? n.find((a) => a && typeof a.url == "string" && a.name === t) : void 0, r = (o == null ? void 0 : o.url) ?? "";
  let s = document.getElementById(Kr);
  if (r === "") {
    s && s.remove(), ho = "", document.documentElement.style.setProperty("--phone-user-font", zi);
    return;
  }
  (ho !== r || s === null) && (s == null || s.remove(), s = document.createElement("link"), s.id = Kr, s.rel = "stylesheet", s.href = r, s.setAttribute("data-smallphone", "legacy-font"), document.head.appendChild(s), ho = r), document.documentElement.style.setProperty("--phone-user-font", `"${t.replace(/"/g, "")}", ${zi}`);
}
function c0() {
  if (typeof document > "u") return;
  let e = "";
  try {
    const n = localStorage.getItem(a0);
    if (n) {
      const o = JSON.parse(n);
      (o.enabled === void 0 ? !0 : !!o.enabled) && typeof o.cssText == "string" && (e = o.cssText);
    }
  } catch {
    e = "";
  }
  let t = document.getElementById(Wr);
  if (e.trim() === "") {
    t && t.remove(), go = "";
    return;
  }
  go === e && t || (t || (t = document.createElement("style"), t.id = Wr, t.setAttribute("data-smallphone", "legacy-chat-css"), document.head.appendChild(t)), t.textContent = e, go = e);
}
function Io() {
  try {
    l0(), c0();
  } catch (e) {
    console.warn("[小手机] 应用旧版美化设置失败：", e);
  }
}
function Ni() {
  Gr(), Io();
  for (const e of ["CHAT_CHANGED", "CHARACTER_EDITED"])
    try {
      Nl.push(Qt(e, () => Io()));
    } catch {
    }
  return Gr;
}
function Gr() {
  var e, t;
  for (const n of Nl.splice(0))
    try {
      n();
    } catch {
    }
  typeof document > "u" || ((e = document.getElementById(Kr)) == null || e.remove(), (t = document.getElementById(Wr)) == null || t.remove(), document.documentElement.style.removeProperty("--phone-user-font"), ho = "", go = "");
}
const Ii = "smallphone-root", f0 = 100, an = globalThis;
let Gt = !1, Jr = null;
function d0(e) {
  return new Promise((t) => setTimeout(t, e));
}
async function p0() {
  for (; !Gt; ) {
    if (ps()) return !0;
    await d0(f0);
  }
  return !1;
}
async function u0() {
  typeof document > "u" || document.body || await new Promise((e) => {
    const t = () => e();
    document.addEventListener("DOMContentLoaded", t, { once: !0 });
  });
}
function vs() {
  if (Gt) return;
  Gt = !0, typeof window < "u" && window.removeEventListener("pagehide", Il);
  const e = Jr;
  Jr = null;
  try {
    e == null || e();
  } catch (t) {
    console.error("[小手机] 清理失败：", t);
  }
  an.__smallphone2Dispose === vs && delete an.__smallphone2Dispose;
}
function Il() {
  vs();
}
async function h0() {
  var p;
  if (await u0(), !await p0() || Gt || typeof document > "u" || !document.body) return;
  (p = document.getElementById(Ii)) == null || p.remove();
  const t = document.createElement("div");
  t.id = Ii, t.setAttribute("data-smallphone", "host"), document.body.appendChild(t);
  const n = document.createElement("style");
  n.id = "smallphone-styles", n.setAttribute("data-sp-inline-style", ""), n.textContent = i0, document.head.appendChild(n);
  const o = document.createElement("div");
  o.setAttribute("data-sp-mount", ""), o.className = "smallphone-mount", t.appendChild(o);
  const r = id(s0);
  r.config.errorHandler = (h) => {
    console.error("[小手机] 界面错误：", h);
  }, r.mount(o);
  let s = null, i = null, a = null, l = null;
  const f = [], d = () => {
    if (Gt) return;
    const h = () => {
      var w;
      if (Gt) return;
      const x = qn(), g = (x == null ? void 0 : x.avatar) ?? null, y = ((w = C.character) == null ? void 0 : w.avatar) ?? null;
      g !== y && nl(x).then(() => {
        Gt || zr();
      }).catch((k) => {
        console.warn("[小手机] 缺少角色卡状态时重新加载失败：", k);
      });
    };
    for (const x of ["CHAT_CHANGED", "CHARACTER_EDITED"])
      try {
        f.push(Qt(x, h));
      } catch (g) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${x}：`, g);
      }
    zr(), s = xp();
    try {
      a = $l();
    } catch (x) {
      console.warn("[小手机] 安装提示词注入失败：", x);
    }
  };
  i = Ap(), tl().then(() => {
    Ni(), Io(), l = We(
      () => {
        var h, x;
        return [C.state, (x = (h = C.state) == null ? void 0 : h.profile.user) == null ? void 0 : x.font];
      },
      () => Io(),
      { flush: "post" }
    ), d();
  }).catch((h) => {
    console.error("[小手机] 初始化角色卡状态失败：", h);
    try {
      Ni();
    } catch {
    }
    d();
  }), Jr = () => {
    s == null || s(), s = null, i == null || i(), i = null, l == null || l(), l = null;
    try {
      Yr(), a = null;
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
      r.unmount();
    } catch (h) {
      console.warn("[小手机] 卸载 Vue 界面失败：", h);
    }
    try {
      Yo();
    } catch (h) {
      console.warn("[小手机] 页面关闭前保存失败：", h);
    }
    Id();
    try {
      Gr();
    } catch {
    }
    n.remove(), t.remove();
  };
}
var Oi;
if (typeof document < "u" && typeof window < "u") {
  try {
    (Oi = an.__smallphone2Dispose) == null || Oi.call(an);
  } catch (e) {
    console.warn("[小手机] 清理旧实例失败：", e);
  }
  an.__smallphone2Dispose = vs, window.addEventListener("pagehide", Il), h0();
}
