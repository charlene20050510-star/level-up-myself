import { useState, useEffect, useRef, useCallback } from "react";
import {
  Moon, Droplets, Dumbbell, BookOpen, PenTool, Smartphone,
  TrendingUp, RefreshCw, Plus, X, Trash2, Heart, Flame,
  Save, CheckCircle2, Sparkles, ShoppingBag, History,
  MessageSquare, Calendar, Coffee, ClipboardCheck, Edit3, AlertTriangle
} from "lucide-react";

const C = {
  linen:   "#F4EFE6",
  cream:   "#FAF8F4",
  parch:   "#EDE7DA",
  bark:    "#6B5B45",
  charcoal:"#2E2B27",
  dust:    "#9E9285",
  brick:   "#A8503A",
  white:   "#FDFCFA",
  line:    "#E4DDCF",
};

const KEY = "levelup-v3";

const getResetKey = () => {
  const now = new Date();
  if (now.getHours() < 2) {
    const y = new Date(now); y.setDate(y.getDate() - 1);
    return y.toISOString().slice(0, 10);
  }
  return now.toISOString().slice(0, 10);
};

const getYW = (d = new Date()) => {
  const t = new Date(d); t.setHours(0,0,0,0);
  t.setDate(t.getDate() + 4 - (t.getDay() || 7));
  const ys = new Date(t.getFullYear(), 0, 1);
  return `${t.getFullYear()}-W${String(Math.ceil(((t - ys) / 864e5 + 1) / 7)).padStart(2,"0")}`;
};

const DEFAULT_MISSIONS = [
  { id:"sleep",    label:"01:30 前入睡",             pts:25, icon:"Moon" },
  { id:"phone",    label:"01:00 後不使用手機",         pts:15, icon:"Smartphone" },
  { id:"water",    label:"飲水 500ml",                pts:5,  icon:"Droplets", multi:true },
  { id:"exercise", label:"身體鍛鍊 30 分鐘",           pts:40, icon:"Dumbbell" },
  { id:"toeic",    label:"多益學習 1 小時",             pts:50, icon:"TrendingUp" },
  { id:"read",     label:"閱讀與技能累積",             pts:30, icon:"BookOpen" },
  { id:"content",  label:"內容發佈 Threads / Vocus",  pts:60, icon:"PenTool" },
];

const DEFAULT_REWARDS = [
  { id:"r1", label:"手搖飲料",        cost:100  },
  { id:"r2", label:"數位休閒 30 min", cost:50   },
  { id:"r3", label:"犒賞餐點",        cost:800  },
  { id:"r4", label:"心儀的配件",      cost:3000 },
];

const ICONS = {
  Moon:<Moon size={18}/>, Smartphone:<Smartphone size={18}/>, Droplets:<Droplets size={18}/>,
  Dumbbell:<Dumbbell size={18}/>, TrendingUp:<TrendingUp size={18}/>, BookOpen:<BookOpen size={18}/>,
  PenTool:<PenTool size={18}/>, Default:<Sparkles size={18}/>,
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@300;400;500&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html{
  overscroll-behavior:none;
  -webkit-text-size-adjust:100%;
  background:#F4EFE6;
}
body{
  overscroll-behavior:none;
  margin:0;padding:0;
  background:#F4EFE6;
  /* iOS Safari fix: position relative + overflow hidden on body doesn't work,
     so we use a wrapper div (.R) with position:relative instead */
}
.R{
  position:relative;
  min-height:100vh;
  min-height:100dvh;
  width:100vw;
  overflow-x:clip;
  background:#F4EFE6;
  font-family:'DM Sans',sans-serif;
  color:#2E2B27;
  padding-bottom:calc(110px + env(safe-area-inset-bottom, 20px));
}
.serif{font-family:'Noto Serif JP',serif;}
.card{background:#FDFCFA;border-radius:24px;border:1px solid #E4DDCF;padding:26px;}
.btn{border-radius:999px;font-family:'DM Sans',sans-serif;font-weight:600;font-size:11px;
  letter-spacing:.18em;text-transform:uppercase;cursor:pointer;border:none;outline:none;
  transition:all .18s ease;display:flex;align-items:center;justify-content:center;gap:5px;
  -webkit-tap-highlight-color:transparent;}
.btn:active{transform:scale(.95);}
.btn-dark{background:#2E2B27;color:#FAF8F4;padding:16px 24px;}
.btn-ghost{background:transparent;color:#9E9285;padding:14px 20px;border:1px solid #E4DDCF;}
.tab{font-family:'DM Sans',sans-serif;font-size:11px;font-weight:600;letter-spacing:.2em;
  text-transform:uppercase;padding:13px 0 17px;background:none;border:none;cursor:pointer;
  position:relative;transition:color .15s;color:#9E9285;
  -webkit-tap-highlight-color:transparent;flex:1;text-align:center;}
.tab-on{color:#2E2B27!important;}
.tab-on::after{content:'';position:absolute;bottom:0;left:20%;right:20%;height:1.5px;
  background:#A8503A;border-radius:2px;}
.mrow{
  background:#FDFCFA;border:1px solid #E4DDCF;border-radius:20px;
  padding:20px 18px;
  user-select:none;-webkit-user-select:none;
  display:flex;align-items:center;justify-content:space-between;gap:14px;
  transition:opacity .2s;
  touch-action:pan-y;
  -webkit-tap-highlight-color:transparent;
}
.mrow-done{opacity:.35;}
.toast{position:fixed;top:34px;left:50%;transform:translateX(-50%);z-index:200;pointer-events:none;animation:tIn .28s ease;}
.ti{background:#FDFCFA;border:1px solid #E4DDCF;border-radius:999px;padding:13px 28px;
  font-size:13px;font-weight:500;color:#2E2B27;white-space:nowrap;
  box-shadow:0 8px 28px rgba(46,43,39,.1);font-family:'DM Sans',sans-serif;}
.te .ti{background:#A8503A;color:#fff;border-color:#A8503A;}
.tinfo .ti{background:#2E2B27;color:#fff;border-color:#2E2B27;}
@keyframes tIn{from{opacity:0;transform:translateX(-50%) translateY(-7px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
.overlay{position:fixed;inset:0;z-index:100;background:rgba(46,43,39,.2);backdrop-filter:blur(12px);
  display:flex;align-items:flex-end;justify-content:center;animation:fIn .2s ease;}
.mbox{background:#FDFCFA;border-radius:32px 32px 0 0;border:1px solid #E4DDCF;
  padding:36px 24px;
  padding-bottom:calc(52px + env(safe-area-inset-bottom, 0px));
  width:100%;max-width:600px;
  box-shadow:0 -8px 40px rgba(46,43,39,.11);animation:sUp .25s ease;}
@keyframes fIn{from{opacity:0}to{opacity:1}}
@keyframes sUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
.inp{width:100%;background:#F4EFE6;border:1px solid #E4DDCF;border-radius:13px;
  padding:15px 16px;font-size:16px;font-family:'DM Sans',sans-serif;color:#2E2B27;
  outline:none;transition:border-color .15s;}
.inp:focus{border-color:#6B5B45;}
.seg{display:flex;background:#F4EFE6;border-radius:999px;padding:4px;}
.sg{flex:1;padding:12px;font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;
  border-radius:999px;border:none;cursor:pointer;transition:all .15s;font-family:'DM Sans',sans-serif;
  color:#9E9285;background:transparent;-webkit-tap-highlight-color:transparent;}
.sg-on{background:#FDFCFA;color:#2E2B27;box-shadow:0 1px 5px rgba(46,43,39,.07);}
.pip{width:10px;height:10px;border-radius:50%;border:1px solid #E4DDCF;transition:all .2s;flex-shrink:0;}
.pip-on{background:#A8503A;border-color:#A8503A;}
.sk{display:inline-flex;align-items:center;gap:3px;background:rgba(168,80,58,.08);
  border-radius:999px;padding:4px 9px;color:#A8503A;font-size:10px;font-weight:600;}
.dv{height:1px;background:linear-gradient(90deg,transparent,#E4DDCF 30%,#E4DDCF 70%,transparent);}
.hrow{display:flex;align-items:center;justify-content:space-between;padding:18px 0;gap:12px;}
.hrow+.hrow{border-top:1px solid #E4DDCF;}
.stat{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;}
.stat-v{font-family:'Noto Serif JP',serif;font-weight:300;font-size:22px;color:#2E2B27;line-height:1;}
.sl{font-size:10px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#9E9285;font-family:'DM Sans',sans-serif;}
.rc{background:#FDFCFA;border:1px solid #E4DDCF;border-radius:20px;padding:22px 18px;
  display:flex;flex-direction:column;gap:14px;
  touch-action:pan-y;
  user-select:none;-webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;}
.ta{width:100%;min-height:140px;background:transparent;border:none;outline:none;resize:none;
  font-size:15px;line-height:1.8;color:#2E2B27;font-family:'DM Sans',sans-serif;}
.ta::placeholder{color:#9E9285;opacity:.45;}
.nav{
  position:fixed;
  bottom:calc(16px + env(safe-area-inset-bottom, 0px));
  left:50%;transform:translateX(-50%);
  width:calc(100% - 32px);max-width:480px;
  background:#2E2B27;border-radius:26px;
  padding:10px 14px;
  display:flex;align-items:center;justify-content:space-around;
  z-index:50;box-shadow:0 8px 30px rgba(46,43,39,.2);
}
.nb{flex:1;display:flex;justify-content:center;align-items:center;padding:11px;background:none;
  border:none;cursor:pointer;border-radius:14px;transition:all .15s;color:rgba(255,255,255,.35);
  -webkit-tap-highlight-color:transparent;}
.nb-on{color:#fff!important;}
.fab{width:60px;height:60px;background:#A8503A;border-radius:50%;border:3px solid #F4EFE6;
  display:flex;align-items:center;justify-content:center;color:#fff;cursor:pointer;
  box-shadow:0 4px 16px rgba(168,80,58,.36);transition:all .18s ease;margin-top:-30px;outline:none;
  -webkit-tap-highlight-color:transparent;}
.fab:active{transform:scale(.92);}
.scroll{max-height:58vh;overflow-y:auto;}
.scroll::-webkit-scrollbar{width:3px;}
.scroll::-webkit-scrollbar-thumb{background:#E4DDCF;border-radius:4px;}
.undo-hint{font-size:10px;color:#9E9285;font-style:italic;margin-top:3px;}
.page-wrap{width:100%;max-width:100%;margin:0 auto;padding:0 16px;box-sizing:border-box;}
@media(min-width:640px){
  .page-wrap{padding:0 24px;}
  .mbox{border-radius:32px;max-width:480px;align-self:center;margin-bottom:40px;}
  .overlay{align-items:center;}
  .nav{max-width:440px;}
}
@media(min-width:960px){
  .page-wrap{max-width:720px;padding:0 32px;}
  .stat-v{font-size:26px;}
}
`;

/* ─────────────────────────────────────────────
   usePressHandler
   Handles tap vs long-press vs scroll safely.
   Uses refs for callbacks so it never captures
   stale closure values from parent renders.
───────────────────────────────────────────── */
function usePressHandler(onTap, onLongPress, ms = 550) {
  const tapCb = useRef(onTap);
  const lpCb  = useRef(onLongPress);
  useEffect(() => { tapCb.current = onTap; },       [onTap]);
  useEffect(() => { lpCb.current  = onLongPress; }, [onLongPress]);

  const timer    = useRef(null);
  const startY   = useRef(0);
  const startX   = useRef(0);
  const moved    = useRef(false);
  const firedLP  = useRef(false);
  const firedTap = useRef(false);
  const ptrId    = useRef(null);

  const down = useCallback((e) => {
    if (ptrId.current !== null) return;
    ptrId.current  = e.pointerId;
    startY.current = e.clientY;
    startX.current = e.clientX;
    moved.current  = false;
    firedLP.current  = false;
    firedTap.current = false;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!moved.current) {
        firedLP.current = true;
        lpCb.current && lpCb.current();
      }
    }, ms);
  }, [ms]);

  const move = useCallback((e) => {
    if (e.pointerId !== ptrId.current) return;
    const dy = Math.abs(e.clientY - startY.current);
    const dx = Math.abs(e.clientX - startX.current);
    if (dy > 8 || dx > 8) {
      moved.current = true;
      clearTimeout(timer.current);
    }
  }, []);

  const up = useCallback((e) => {
    if (e.pointerId !== ptrId.current) return;
    ptrId.current = null;
    clearTimeout(timer.current);
    if (moved.current || firedLP.current || firedTap.current) return;
    firedTap.current = true;
    tapCb.current && tapCb.current();
  }, []);

  const cancel = useCallback(() => {
    ptrId.current = null;
    clearTimeout(timer.current);
  }, []);

  return { onPointerDown:down, onPointerMove:move, onPointerUp:up, onPointerCancel:cancel };
}

/* ─────────────────────────────────────────────
   MissionRow — isolated so each row has its own
   stable press handler instance
───────────────────────────────────────────── */
function MissionRow({ m, done, streaks, onTap, onLongPress }) {
  const press = usePressHandler(onTap, onLongPress);
  const c   = done[m.id] || 0;
  const fin = m.multi ? c >= 6 : c > 0;
  const sk  = streaks[m.id]?.n || 0;
  return (
    <div className={`mrow${fin?" mrow-done":""}`} {...press}>
      <div style={{display:"flex",alignItems:"center",gap:14,flex:1,minWidth:0}}>
        <div style={{color:C.bark,flexShrink:0}}>{ICONS[m.icon]||ICONS.Default}</div>
        <div style={{minWidth:0}}>
          <div style={{fontSize:15,fontWeight:400,color:C.charcoal,lineHeight:1.4,
            textDecoration:fin&&!m.multi?"line-through":"none",
            whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
            {m.label}
          </div>
          {fin && !m.multi && <div className="undo-hint">再點一下可取消</div>}
          {m.multi && (
            <div style={{display:"flex",gap:6,marginTop:8}}>
              {[...Array(6)].map((_,i)=>(
                <div key={i} className={`pip${i<c?" pip-on":""}`}/>
              ))}
            </div>
          )}
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:5,flexShrink:0}}>
        {fin&&!m.multi
          ? <CheckCircle2 size={18} color={C.brick}/>
          : <span style={{fontSize:12,fontWeight:600,color:C.brick,letterSpacing:".05em"}}>+{m.pts}</span>
        }
        {sk>1 && <div className="sk"><Flame size={10}/>{sk}</div>}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   RewardCard
───────────────────────────────────────────── */
function RewardCard({ r, points, onRedeem, onLongPress }) {
  const press = usePressHandler(null, onLongPress);
  const ok = points >= r.cost;
  return (
    <div className="rc" {...press}>
      <div style={{width:38,height:38,borderRadius:"50%",background:C.linen,
        display:"flex",alignItems:"center",justifyContent:"center",color:C.dust}}>
        <Heart size={16}/>
      </div>
      <div style={{fontSize:14,fontWeight:400,color:C.charcoal,lineHeight:1.45,flex:1}}>
        {r.label}
      </div>
      <button
        className="btn"
        style={{width:"100%",padding:"13px",
          background:ok?C.charcoal:"transparent",
          color:ok?C.cream:C.dust,
          border:ok?"none":`1px solid ${C.line}`,
          fontSize:11,letterSpacing:".14em"}}
        disabled={!ok}
        onClick={e=>{e.stopPropagation(); onRedeem();}}
      >
        {r.cost.toLocaleString()} pt
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────
   RefCard — reflection card with long-press to edit
───────────────────────────────────────────── */
function RefCard({ r, i, active, onLongPress }) {
  const press = usePressHandler(null, onLongPress);
  return (
    <div {...press}
      style={{background:"rgba(244,239,230,.55)",
        border:`1px solid ${active?"#6B5B45":"#E4DDCF"}`,
        borderRadius:16,padding:"16px 18px",
        userSelect:"none",WebkitUserSelect:"none",touchAction:"pan-y"}}>
      <p style={{fontSize:14,lineHeight:1.78,color:"#2E2B27",fontStyle:"italic"}}>「{r.text}」</p>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:9}}>
        <div style={{fontSize:10,fontWeight:600,letterSpacing:".22em",textTransform:"uppercase",color:"#9E9285",fontFamily:"'DM Sans',sans-serif"}}>{r.date}</div>
        <div style={{color:"#9E9285",opacity:.5}}><Edit3 size={12}/></div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   App
───────────────────────────────────────────── */
export default function App() {
  const [ready,     setReady]     = useState(false);
  const [points,    setPoints]    = useState(0);
  const [history,   setHistory]   = useState([]);
  const [done,      setDone]      = useState({});
  const [reflect,   setReflect]   = useState("");
  const [refs,      setRefs]      = useState([]);
  const [streaks,   setStreaks]   = useState({});
  const [lastReset, setLastReset] = useState(null);
  const [lastWeek,  setLastWeek]  = useState("");
  const [missions,  setMissions]  = useState(DEFAULT_MISSIONS);
  const [rewards,   setRewards]   = useState(DEFAULT_REWARDS);

  const [tab,      setTab]      = useState("missions");
  const [toast,    setToast]    = useState(null);
  const [wModal,   setWModal]   = useState(false);
  const [modal,    setModal]    = useState(false);
  const [mode,     setMode]     = useState("add");
  const [ttype,    setTtype]    = useState("mission");
  const [editItem, setEditItem] = useState(null);
  const [form,     setForm]     = useState({label:"", value:""});
  const [editRef,   setEditRef]   = useState(null);   // {i, text} for editing a reflection
  const [confirmClear, setConfirmClear] = useState(false); // confirm before clearing history

  /* load */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.points != null) setPoints(d.points);
        if (d.history)        setHistory(d.history);
        if (d.done)           setDone(d.done);
        if (d.reflect)        setReflect(d.reflect);
        if (d.refs)           setRefs(d.refs);
        if (d.streaks)        setStreaks(d.streaks);
        if (d.lastReset)      setLastReset(d.lastReset);
        if (d.lastWeek)       setLastWeek(d.lastWeek);
        if (d.missions)       setMissions(d.missions);
        if (d.rewards)        setRewards(d.rewards);
      }
    } catch(_) {}
    setReady(true);
  }, []);

  /* persist — use ref snapshot to avoid stale deps */
  const snap = useRef({});
  snap.current = { points, history, done, reflect, refs, streaks, lastReset, lastWeek, missions, rewards };
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(snap.current)); } catch(_) {}
  }, [ready, points, history, done, reflect, refs, streaks, lastReset, lastWeek, missions, rewards]);

  const notify = useCallback((msg, type="ok") => {
    setToast({msg, type});
    setTimeout(() => setToast(null), 2600);
  }, []);

  const bumpStreak = (id, prev) => {
    const today = getResetKey();
    const ex = prev[id] || {n:0, last:null};
    if (ex.last === today) return prev;
    const yest = new Date(); yest.setDate(yest.getDate()-1);
    const n = ex.last===yest.toISOString().slice(0,10) ? ex.n+1 : 1;
    return {...prev, [id]:{n, last:today}};
  };

  const doReset = useCallback((key) => {
    const cur = snap.current;
    if (cur.reflect.trim()) {
      const r = {text:cur.reflect, date:new Date().toLocaleDateString("zh-TW"), ts:Date.now()};
      setRefs(p=>[r,...p]);
      setReflect("");
    }
    setDone({}); setLastReset(key);
    notify("每日任務已重置，反思已歸檔 ✦");
  }, [notify]);

  useEffect(() => {
    if (!ready) return;
    const check = () => {
      const cur = snap.current;
      const key = getResetKey();
      if (cur.lastReset && cur.lastReset !== key) doReset(key);
      else if (!cur.lastReset) setLastReset(key);
      const now = new Date();
      if (now.getDay()===1 && now.getHours()>=8) {
        const yw = getYW();
        if (cur.lastWeek!==yw && cur.refs.length>0) { setWModal(true); setLastWeek(yw); }
      }
    };
    check();
    const t = setInterval(check, 60000);
    return () => clearInterval(t);
  }, [ready, doReset]);

  /* ── toggle: compute first, then set once — no nested setState ── */
  const toggleLock = useRef({});
  const toggle = useCallback((m) => {
    // Hard gate: same mission can only fire once per 800ms
    const now = Date.now();
    if (toggleLock.current[m.id] && now - toggleLock.current[m.id] < 800) return;
    toggleLock.current[m.id] = now;

    // Read current state synchronously from ref snapshot
    const cur = snap.current;
    const c   = cur.done[m.id] || 0;

    // ── MULTI (water) ──
    if (m.multi) {
      if (c >= 6) { notify("今日飲水已達標 💧","info"); return; }
      const ns  = bumpStreak(m.id, cur.streaks);
      const sk  = ns[m.id]?.n || 1;
      const bon = sk>=7?Math.floor(m.pts*.2):sk>=3?Math.floor(m.pts*.1):0;
      const pts = m.pts + bon;
      const entry = {id:Date.now(),title:m.label,pts,bon,sk,
        time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),type:"earn"};
      // Set each state ONCE with plain value
      setDone(p=>({...p,[m.id]:c+1}));
      setPoints(p=>p+pts);
      setStreaks(ns);
      setHistory(p=>[entry,...p]);
      notify(`+ ${pts} pt`);
      return;
    }

    // ── UNDO (already done) ──
    if (c > 0) {
      const entry = cur.history.find(h=>h.type==="earn"&&h.title===m.label);
      const ptsBack = entry ? entry.pts : m.pts;
      setDone(p=>({...p,[m.id]:0}));
      setPoints(p=>Math.max(0, p-ptsBack));
      setHistory(p=>entry ? p.filter(h=>h.id!==entry.id) : p);
      notify("已取消完成","info");
      return;
    }

    // ── COMPLETE ──
    const ns  = bumpStreak(m.id, cur.streaks);
    const sk  = ns[m.id]?.n || 1;
    const bon = sk>=7?Math.floor(m.pts*.2):sk>=3?Math.floor(m.pts*.1):0;
    const pts = m.pts + bon;
    const entry = {id:Date.now(),title:m.label,pts,bon,sk,
      time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),type:"earn"};
    // Set each state ONCE with plain value
    setDone(p=>({...p,[m.id]:1}));
    setPoints(p=>p+pts);
    setStreaks(ns);
    setHistory(p=>[entry,...p]);
    notify(`+ ${pts} pt`+(sk>=7?` · 🔥×${sk} +20%`:sk>=3?` · 🔥×${sk} +10%`:sk>1?` · 🔥×${sk}`:""));
  }, [notify]);

  const openAdd = useCallback(() => {
    setMode("add"); setTtype("mission"); setForm({label:"",value:"50"}); setModal(true);
  }, []);
  const openEdit = useCallback((item, type) => {
    setMode("edit"); setTtype(type); setEditItem(item);
    setForm({label:item.label, value:type==="mission"?item.pts:item.cost});
    setModal(true);
  }, []);
  const saveForm = () => {
    if (!form.label.trim()) return;
    if (mode==="add") {
      if (ttype==="mission") setMissions(p=>[...p,{id:"c"+Date.now(),label:form.label,pts:+form.value||0,icon:"Default"}]);
      else setRewards(p=>[...p,{id:"r"+Date.now(),label:form.label,cost:+form.value||0}]);
      notify("已新增");
    } else {
      if (ttype==="mission") setMissions(p=>p.map(m=>m.id===editItem.id?{...m,label:form.label,pts:+form.value}:m));
      else setRewards(p=>p.map(r=>r.id===editItem.id?{...r,label:form.label,cost:+form.value}:r));
      notify("已更新");
    }
    setModal(false);
  };
  const del = () => {
    if (ttype==="mission") setMissions(p=>p.filter(m=>m.id!==editItem.id));
    else setRewards(p=>p.filter(r=>r.id!==editItem.id));
    setModal(false); notify("已移除","info");
  };
  const redeem = (r) => {
    if (points<r.cost) return notify("積分不足","te");
    setPoints(p=>p-r.cost);
    setHistory(p=>[{id:Date.now(),title:`兌換 · ${r.label}`,pts:-r.cost,
      time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),type:"spend"},...p]);
    notify(`已兌換 ${r.label} 🎁`);
  };
  const saveRef = () => {
    if (!reflect.trim()) return notify("請先寫點什麼","info");
    const r={text:reflect,date:new Date().toLocaleDateString("zh-TW"),ts:Date.now()};
    setRefs(p=>[r,...p]); setReflect(""); notify("反思已歸檔 ✦");
  };

  /* ── Edit existing reflection ── */
  const saveEditRef = () => {
    if (!editRef) return;
    setRefs(p => p.map((r,i) => i===editRef.i ? {...r, text:editRef.text} : r));
    setEditRef(null);
    notify("反思已更新 ✦");
  };

  /* ── Delete single history entry ── */
  const deleteHistoryEntry = (id) => {
    const entry = history.find(h=>h.id===id);
    if (!entry) return;
    setHistory(p=>p.filter(h=>h.id!==id));
    if (entry.type==="earn") setPoints(p=>Math.max(0,p-entry.pts));
    if (entry.type==="spend") setPoints(p=>p+Math.abs(entry.pts));
    notify("已刪除紀錄","info");
  };

  /* ── Delete single reflection ── */
  const deleteRef = (i) => {
    setRefs(p=>p.filter((_,idx)=>idx!==i));
    notify("已刪除反思","info");
  };

    const earned = history.filter(h=>h.type==="earn").reduce((s,h)=>s+h.pts,0);
  const spent  = history.filter(h=>h.type==="spend").reduce((s,h)=>s+Math.abs(h.pts),0);
  const maxSk  = Object.values(streaks).reduce((m,s)=>Math.max(m,s.n||0),0);

  if (!ready) return (
    <div style={{minHeight:"100vh",background:C.linen,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <span className="sl" style={{color:C.dust}}>Loading</span>
    </div>
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="R">

        {toast && (
          <div className={`toast${toast.type==="te"?" te":toast.type==="info"?" tinfo":""}`}>
            <div className="ti">{toast.msg}</div>
          </div>
        )}

        {/* Weekly modal */}
        {wModal && (
          <div className="overlay">
            <div className="mbox">
              <div style={{textAlign:"center",marginBottom:24}}>
                <div style={{width:54,height:54,borderRadius:"50%",background:C.linen,display:"flex",
                  alignItems:"center",justifyContent:"center",margin:"0 auto 14px",color:C.brick}}>
                  <ClipboardCheck size={24}/>
                </div>
                <div className="serif" style={{fontSize:17,color:C.charcoal,marginBottom:5}}>每週成長回顧</div>
                <div className="sl">Weekly Digest</div>
              </div>
              <p style={{fontStyle:"italic",fontSize:13,color:C.dust,textAlign:"center",marginBottom:18,lineHeight:1.75}}>
                「在新週開始前，靜靜讀一讀上週的感悟。」
              </p>
              <div className="scroll" style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
                {refs.slice(0,7).map((r,i)=>(
                  <div key={i} style={{background:C.linen,borderRadius:15,padding:"14px 16px",border:`1px solid ${C.line}`}}>
                    <p style={{fontSize:13,lineHeight:1.75,color:C.charcoal,fontStyle:"italic"}}>「{r.text}」</p>
                    <div className="sl" style={{marginTop:8}}>{r.date}</div>
                  </div>
                ))}
              </div>
              <button className="btn btn-dark" style={{width:"100%"}} onClick={()=>setWModal(false)}>開啟新篇章</button>
            </div>
          </div>
        )}

        {/* Add/Edit modal */}
        {modal && (
          <div className="overlay" onClick={()=>setModal(false)}>
            <div className="mbox" onClick={e=>e.stopPropagation()}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
                <div className="serif" style={{fontSize:17,color:C.charcoal}}>{mode==="add"?"新增項目":"編輯項目"}</div>
                <button onClick={()=>setModal(false)}
                  style={{background:"none",border:"none",cursor:"pointer",color:C.dust,padding:10}}>
                  <X size={20}/>
                </button>
              </div>
              {mode==="add" && (
                <div className="seg" style={{marginBottom:18}}>
                  {["mission","reward"].map(t=>(
                    <button key={t} className={`sg${ttype===t?" sg-on":""}`} onClick={()=>setTtype(t)}>
                      {t==="mission"?"任務":"獎勵"}
                    </button>
                  ))}
                </div>
              )}
              <div style={{display:"flex",flexDirection:"column",gap:14,marginBottom:24}}>
                <div>
                  <div className="sl" style={{marginBottom:7}}>名稱</div>
                  <input className="inp" value={form.label} onChange={e=>setForm({...form,label:e.target.value})}/>
                </div>
                <div>
                  <div className="sl" style={{marginBottom:7}}>{ttype==="mission"?"獎勵點數":"所需點數"}</div>
                  <input className="inp" type="number" value={form.value}
                    onChange={e=>setForm({...form,value:e.target.value})}/>
                </div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <button className="btn btn-dark" style={{width:"100%"}} onClick={saveForm}>保存設定</button>
                {mode==="edit" && (
                  <button onClick={del} style={{background:"none",border:"none",cursor:"pointer",fontSize:11,
                    letterSpacing:".18em",textTransform:"uppercase",color:C.dust,padding:"14px",
                    display:"flex",alignItems:"center",justifyContent:"center",gap:5,
                    fontFamily:"'DM Sans',sans-serif",fontWeight:600}}>
                    <Trash2 size={13}/> 移除項目
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <header style={{padding:"52px 0 20px"}}>
          <div className="page-wrap">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
              <div>
                <h1 className="serif" style={{fontWeight:300,fontSize:26,color:C.charcoal,letterSpacing:"-.01em"}}>
                  LevelUp Me
                </h1>
                <div className="sl" style={{marginTop:5}}>Personal Growth Manager</div>
              </div>
              <div style={{background:C.white,border:`1px solid ${C.line}`,borderRadius:999,
                padding:"9px 14px",display:"flex",alignItems:"center",gap:6}}>
                <Calendar size={12} color={C.dust}/>
                <span className="sl">{new Date().toLocaleDateString("zh-TW")}</span>
              </div>
            </div>
          </div>
        </header>

        <main>
          <div className="page-wrap" style={{display:"flex",flexDirection:"column",gap:16}}>

            {/* Points card */}
            <div className="card" style={{padding:"28px 26px",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:-48,right:-48,width:170,height:170,
                borderRadius:"50%",background:C.parch,opacity:.45,zIndex:0}}/>
              <div style={{position:"relative",zIndex:1}}>
                <div className="sl" style={{marginBottom:7}}>Point Balance</div>
                <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between"}}>
                  <div className="serif" style={{fontWeight:300,fontSize:58,color:C.charcoal,lineHeight:1}}>
                    {points.toLocaleString()}
                  </div>
                  {maxSk>1 && (
                    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2,paddingBottom:4}}>
                      <Flame size={22} color={C.brick}/>
                      <span className="serif" style={{fontWeight:300,fontSize:20,color:C.brick}}>{maxSk}</span>
                      <div className="sl" style={{fontSize:9}}>最長連擊</div>
                    </div>
                  )}
                </div>
                <div style={{margin:"20px 0 0",paddingTop:16,borderTop:`1px solid ${C.line}`,display:"flex"}}>
                  {[["總獲得",earned.toLocaleString()],["已兌換",spent.toLocaleString()],["反思篇數",refs.length]].map((s,i)=>(
                    <div key={i} className="stat" style={{borderLeft:i>0?`1px solid ${C.line}`:"none"}}>
                      <div className="sl">{s[0]}</div>
                      <div className="stat-v">{s[1]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div style={{display:"flex",borderBottom:`1px solid ${C.line}`}}>
              {[["missions","任務"],["reflection","反思"],["shop","兌換"],["history","紀錄"]].map(([id,l])=>(
                <button key={id} className={`tab${tab===id?" tab-on":""}`} onClick={()=>setTab(id)}>{l}</button>
              ))}
            </div>

            <div style={{paddingBottom:14}}>

              {/* Missions */}
              {tab==="missions" && (
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  <div className="sl" style={{textAlign:"center",marginBottom:4}}>
                    點一下完成 · 再點一下取消 · 長按編輯
                  </div>
                  {missions.map(m=>(
                    <MissionRow
                      key={m.id}
                      m={m}
                      done={done}
                      streaks={streaks}
                      onTap={()=>toggle(m)}
                      onLongPress={()=>openEdit(m,"mission")}
                    />
                  ))}
                  <button className="btn btn-ghost" style={{marginTop:4,width:"100%"}}
                    onClick={()=>doReset(getResetKey()+"_t"+Date.now())}>
                    <RefreshCw size={12}/> 模擬 02:00 重置（測試）
                  </button>
                </div>
              )}

              {/* Reflection */}
              {tab==="reflection" && (
                <div style={{display:"flex",flexDirection:"column",gap:12}}>

                  {/* Today's reflection input */}
                  <div className="card">
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                      <div style={{display:"flex",alignItems:"center",gap:7,color:C.brick}}>
                        <MessageSquare size={15}/>
                        <div className="sl">今日心得</div>
                      </div>
                      <div className="sl" style={{fontSize:9}}>凌晨 02:00 自動歸檔</div>
                    </div>
                    <div className="dv"/>
                    <textarea className="ta" style={{marginTop:13}} value={reflect}
                      onChange={e=>setReflect(e.target.value)} placeholder="寫點什麼給明天的自己吧…"/>
                    <div className="dv" style={{marginTop:12}}/>
                    <button className="btn btn-dark" style={{width:"100%",marginTop:12}} onClick={saveRef}>
                      <Save size={12}/> 立即儲存
                    </button>
                  </div>

                  {/* Edit ref modal inline */}
                  {editRef && (
                    <div className="card" style={{borderColor:C.bark}}>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                        <div className="sl" style={{color:C.bark}}>編輯反思</div>
                        <button onClick={()=>setEditRef(null)} style={{background:"none",border:"none",cursor:"pointer",color:C.dust,padding:6}}><X size={16}/></button>
                      </div>
                      <textarea className="ta" style={{minHeight:100}} value={editRef.text}
                        onChange={e=>setEditRef(p=>({...p,text:e.target.value}))}/>
                      <div className="dv" style={{marginTop:8}}/>
                      <div style={{display:"flex",gap:8,marginTop:10}}>
                        <button className="btn btn-dark" style={{flex:1}} onClick={saveEditRef}><Save size={12}/> 儲存</button>
                        <button className="btn" style={{flex:1,background:"transparent",border:`1px solid ${C.line}`,color:C.dust,padding:"14px"}}
                          onClick={()=>{ deleteRef(editRef.i); setEditRef(null); }}>
                          <Trash2 size={12}/> 刪除
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Past reflections */}
                  {refs.length>0 && (
                    <>
                      <div className="sl" style={{marginTop:4}}>歷史反思 · {refs.length} 篇 · 長按編輯</div>
                      <div style={{display:"flex",flexDirection:"column",gap:9}}>
                        {refs.map((r,i)=>(
                          <RefCard key={i} r={r} i={i} active={editRef?.i===i}
                            onLongPress={()=>setEditRef({i,text:r.text})}/>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Shop */}
              {tab==="shop" && (
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  {rewards.map(r=>(
                    <RewardCard
                      key={r.id}
                      r={r}
                      points={points}
                      onRedeem={()=>redeem(r)}
                      onLongPress={()=>openEdit(r,"reward")}
                    />
                  ))}
                </div>
              )}

              {/* History */}
              {tab==="history" && (
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  {history.length>0 && (
                    <div style={{display:"flex",justifyContent:"flex-end"}}>
                      {confirmClear ? (
                        <div style={{display:"flex",alignItems:"center",gap:8}}>
                          <span style={{fontSize:12,color:C.dust}}>確定清空？</span>
                          <button className="btn" style={{padding:"8px 14px",background:C.brick,color:"#fff",fontSize:10}}
                            onClick={()=>{ setHistory([]); setPoints(0); setConfirmClear(false); notify("紀錄已清空","info"); }}>
                            確定
                          </button>
                          <button className="btn btn-ghost" style={{padding:"8px 14px",fontSize:10}}
                            onClick={()=>setConfirmClear(false)}>取消</button>
                        </div>
                      ) : (
                        <button className="btn btn-ghost" style={{padding:"8px 14px",fontSize:10}}
                          onClick={()=>setConfirmClear(true)}>
                          <Trash2 size={11}/> 清空全部
                        </button>
                      )}
                    </div>
                  )}
                  <div className="card" style={{padding:"6px 22px"}}>
                    {history.length===0
                      ? <p style={{textAlign:"center",padding:"40px 0",fontSize:13,color:C.dust,fontStyle:"italic"}}>尚無紀錄</p>
                      : history.map(h=>(
                        <div key={h.id} className="hrow">
                          <div style={{display:"flex",alignItems:"center",gap:12,flex:1,minWidth:0}}>
                            <div style={{width:7,height:7,borderRadius:"50%",flexShrink:0,
                              background:h.type==="earn"?C.brick:C.dust}}/>
                            <div style={{minWidth:0}}>
                              <div style={{fontSize:14,color:C.charcoal,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{h.title}</div>
                              <div style={{display:"flex",alignItems:"center",gap:7,marginTop:3}}>
                                <span className="sl" style={{fontSize:9}}>{h.time}</span>
                                {h.sk>1 && <div className="sk"><Flame size={9}/>×{h.sk}</div>}
                                {h.bon>0 && <span style={{fontSize:10,color:C.brick,fontWeight:600}}>+{h.bon} 連擊加成</span>}
                              </div>
                            </div>
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
                            <span style={{fontSize:14,fontWeight:600,
                              color:h.type==="earn"?C.brick:C.dust}}>
                              {h.pts>0?`+${h.pts}`:h.pts}
                            </span>
                            <button onClick={()=>deleteHistoryEntry(h.id)}
                              style={{background:"none",border:"none",cursor:"pointer",
                                color:C.dust,opacity:.45,padding:"4px",display:"flex",alignItems:"center"}}>
                              <X size={14}/>
                            </button>
                          </div>
                        </div>
                      ))
                    }
                  </div>
                </div>
              )}

            </div>
          </div>
        </main>

        {/* Bottom nav */}
        <nav className="nav">
          {[["missions",<Calendar size={21}/>],["reflection",<MessageSquare size={21}/>]].map(([id,icon])=>(
            <button key={id} className={`nb${tab===id?" nb-on":""}`} onClick={()=>setTab(id)}>{icon}</button>
          ))}
          <button className="fab" onClick={openAdd}><Plus size={26}/></button>
          {[["shop",<ShoppingBag size={21}/>],["history",<History size={21}/>]].map(([id,icon])=>(
            <button key={id} className={`nb${tab===id?" nb-on":""}`} onClick={()=>setTab(id)}>{icon}</button>
          ))}
        </nav>

      </div>
    </>
  );
}