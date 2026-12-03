
"use client";

import { useEffect, useMemo, useState } from "react";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};

const moveDate = (date, amount) => {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate()+amount);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};

const starter = [
  {id:1,name:"Wake up early",emoji:"☀️",logs:{}},
  {id:2,name:"Drink 2L water",emoji:"💧",logs:{}},
  {id:3,name:"Exercise",emoji:"🏃",logs:{}},
  {id:4,name:"Read 20 minutes",emoji:"📖",logs:{}},
  {id:5,name:"Study / Learn",emoji:"🧠",logs:{}},
  {id:6,name:"Sleep on time",emoji:"🌙",logs:{}}
];

const ranks = [
  {name:"Beginner",icon:"🌱",xp:0},
  {name:"Rising Star",icon:"🌿",xp:500},
  {name:"Disciplined",icon:"⚡",xp:1500},
  {name:"Unstoppable",icon:"🔥",xp:3500},
  {name:"Master of Days",icon:"👑",xp:7000},
  {name:"Legend",icon:"💎",xp:12000}
];

const shopItems = [
  {id:"midnight",name:"Midnight",icon:"🌌",price:100,description:"A dark night theme."},
  {id:"lavender",name:"Lavender",icon:"🌸",price:100,description:"A soft purple theme."},
  {id:"forest",name:"Forest",icon:"🌿",price:150,description:"A deeper green theme."},
  {id:"title",name:"Special title",icon:"✨",price:200,description:"Unlock the title: The Dedicated."}
];

const themes = {
  default:{bg:"#f6f8f5",surface:"#ffffff",text:"#26352f",muted:"#829087",accent:"#397c60",soft:"#edf4ec"},
  midnight:{bg:"#151923",surface:"#222938",text:"#edf1f7",muted:"#a2adbd",accent:"#8298ed",soft:"#303b51"},
  lavender:{bg:"#f6f1fb",surface:"#ffffff",text:"#40354f",muted:"#92839e",accent:"#9472bc",soft:"#eee5f7"},
  forest:{bg:"#eaf0e9",surface:"#f8fbf7",text:"#253d30",muted:"#718779",accent:"#347b50",soft:"#dce9dc"}
};

export default function Page() {
  const [habits,setHabits] = useState(starter);
  const [xp,setXp] = useState(0);
  const [gold,setGold] = useState(0);
  const [owned,setOwned] = useState([]);
  const [theme,setTheme] = useState("default");
  const [tab,setTab] = useState("Today");
  const [selected,setSelected] = useState(today());
  const [month,setMonth] = useState(today().slice(0,7));
  const [newHabit,setNewHabit] = useState("");
  const [ready,setReady] = useState(false);
  const [notice,setNotice] = useState("");

  useEffect(()=>{
    try {
      const saved = JSON.parse(localStorage.getItem("dayflow-game-v2"));
      if(saved) {
        setHabits(saved.habits || starter);
        setXp(saved.xp || 0);
        setGold(saved.gold || 0);
        setOwned(saved.owned || []);
        setTheme(saved.theme || "default");
      }
    } catch {}
    setReady(true);
  },[]);

  useEffect(()=>{
    if(!ready) return;
    localStorage.setItem("dayflow-game-v2",JSON.stringify({habits,xp,gold,owned,theme}));
  },[habits,xp,gold,owned,theme,ready]);

  const completed = habits.filter(h=>h.logs[selected]).length;
  const percent = habits.length ? Math.round(completed/habits.length*100) : 0;
  const rank = [...ranks].reverse().find(r=>xp>=r.xp) || ranks[0];
  const nextRank = ranks[ranks.indexOf(rank)+1];
  const rankProgress = nextRank
    ? Math.min(100,Math.round((xp-rank.xp)/(nextRank.xp-rank.xp)*100))
    : 100;

  const streak = useMemo(()=>{
    let count=0;
    let date=today();
    while(habits.some(h=>h.logs[date])) {
      count++;
      date=moveDate(date,-1);
    }
    return count;
  },[habits]);

  const monthDays = useMemo(()=>{
    const [year,mon] = month.split("-").map(Number);
    const first = new Date(year,mon-1,1);
    const offset = (first.getDay()+6)%7;
    const count = new Date(year,mon,0).getDate();
    return [
      ...Array(offset).fill(null),
      ...Array.from({length:count},(_,i)=>{
        const d=String(i+1).padStart(2,"0");
        return `${year}-${String(mon).padStart(2,"0")}-${d}`;
      })
    ];
  },[month]);

  const changeHabit = (id) => {
    const habit=habits.find(h=>h.id===id);
    if(!habit) return;
    const wasDone=!!habit.logs[selected];

    setHabits(prev=>prev.map(h=>h.id===id
      ? {...h,logs:{...h.logs,[selected]:!wasDone}}
      : h
    ));

    setXp(v=>Math.max(0,v+(wasDone?-20:20)));
    setGold(v=>Math.max(0,v+(wasDone?-5:5)));
  };

  const addHabit = (e)=>{
    e.preventDefault();
    if(!newHabit.trim()) return;
    setHabits(prev=>[...prev,{
      id:Date.now(),
      name:newHabit.trim(),
      emoji:"✨",
      logs:{}
    }]);
    setNewHabit("");
    setNotice("New habit added!");
  };

  const deleteHabit = (id)=>{
    const h=habits.find(x=>x.id===id);
    if(!h) return;
    const earned=Object.values(h.logs).filter(Boolean).length;
    setXp(v=>Math.max(0,v-earned*20));
    setGold(v=>Math.max(0,v-earned*5));
    setHabits(prev=>prev.filter(x=>x.id!==id));
  };

  const buy = (item)=>{
    if(owned.includes(item.id)) {
      if(item.id!=="title") setTheme(item.id);
      else setNotice("You already own this title!");
      return;
    }
    if(gold<item.price) {
      setNotice("Not enough gold yet. Keep completing habits!");
      return;
    }
    setGold(v=>v-item.price);
    setOwned(v=>[...v,item.id]);
    if(item.id!=="title") setTheme(item.id);
    setNotice(`${item.name} unlocked!`);
  };

  const changeMonth=(amount)=>{
    const [y,m]=month.split("-").map(Number);
    const d=new Date(y,m-1+amount,1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`);
  };

  const activity=(date)=> {
    const done=habits.filter(h=>h.logs[date]).length;
    return habits.length ? done/habits.length : 0;
  };

  const t=themes[theme] || themes.default;

  return (
    <main className="df" style={{
      "--bg":t.bg,"--surface":t.surface,"--text":t.text,
      "--muted":t.muted,"--accent":t.accent,"--soft":t.soft
    }}>
      <header className="df-header">
        <div className="df-brand"><span>✳</span> DAYFLOW</div>
        <div className="df-wallet">
          <span>⭐ {xp} XP</span>
          <span>🪙 {gold} Gold</span>
        </div>
      </header>

      <section className="df-welcome">
        <div>
          <p className="df-eyebrow">YOUR PERSONAL PROGRESSION</p>
          <h1>Become your <em>best self.</em></h1>
          <p className="df-muted">A little better every single day.</p>
        </div>
        <div className="df-date">
          <span>{new Date().toLocaleDateString("en-US",{month:"long"})}</span>
          <strong>{new Date().getDate()}</strong>
          <span>{new Date().toLocaleDateString("en-US",{weekday:"long"})}</span>
        </div>
      </section>

      <section className="df-rank">
        <div className="df-rank-top">
          <div>
            <p className="df-eyebrow">YOUR CURRENT RANK</p>
            <h2>{rank.icon} {rank.name}</h2>
            <p className="df-muted">{xp.toLocaleString()} total XP</p>
          </div>
          <div className="df-level">LVL {ranks.indexOf(rank)+1}</div>
        </div>
        <div className="df-xp-label">
          <span>{xp.toLocaleString()} XP</span>
          <span>{nextRank ? `${nextRank.xp.toLocaleString()} XP` : "MAX RANK"}</span>
        </div>
        <div className="df-xp-track"><div style={{width:`${rankProgress}%`}}/></div>
        <p className="df-rank-foot">
          {nextRank ? `${nextRank.xp-xp} XP until ${nextRank.name}` : "You've reached the highest rank!"}
        </p>
      </section>

      <section className="df-stats">
        <div className="df-stat"><span>⭐</span><strong>{xp.toLocaleString()}</strong><small>Total XP</small></div>
        <div className="df-stat"><span>🪙</span><strong>{gold.toLocaleString()}</strong><small>Gold coins</small></div>
        <div className="df-stat"><span>🔥</span><strong>{streak}</strong><small>Day streak</small></div>
      </section>

      <nav className="df-tabs">
        {["Today","Calendar","Ranks","Gold shop"].map(item=>(
          <button key={item} className={tab===item?"active":""} onClick={()=>setTab(item)}>
            {item==="Today"?"☀️":item==="Calendar"?"📅":item==="Ranks"?"🏆":"🛍️"} {item}
          </button>
        ))}
      </nav>

      {tab==="Today" && <>
        <section className="df-card">
          <div className="df-section-head">
            <div><p className="df-eyebrow">DAILY RESET</p><h2>Today's progress</h2></div>
            <strong className="df-percent">{percent}%</strong>
          </div>
          <div className="df-progress-track"><div style={{width:`${percent}%`}}/></div>
          <p className="df-muted">{completed} of {habits.length} habits completed</p>
          <div className="df-date-nav">
            <button onClick={()=>setSelected(d=>moveDate(d,-1))}>←</button>
            <strong>{selected===today()?"Today":new Date(selected+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</strong>
            <button disabled={selected>=today()} onClick={()=>setSelected(d=>moveDate(d,1))}>→</button>
          </div>
          <div className="df-habits">
            {habits.map(h=>{
              const done=!!h.logs[selected];
              return <div className="df-habit" key={h.id}>
                <span className="df-habit-emoji">{h.emoji}</span>
                <div className="df-habit-info">
                  <strong>{h.name}</strong>
                  <small>{done?"Completed! +20 XP · +5 gold":"Complete to earn XP and gold"}</small>
                </div>
                <button className={`df-check ${done?"done":""}`} onClick={()=>changeHabit(h.id)}>{done?"✓":""}</button>
                <button className="df-delete" onClick={()=>deleteHabit(h.id)} title="Delete habit">×</button>
              </div>;
            })}
          </div>
          <form className="df-add" onSubmit={addHabit}>
            <input value={newHabit} onChange={e=>setNewHabit(e.target.value)} placeholder="Add a new habit..." maxLength={45}/>
            <button type="submit">+ Add</button>
          </form>
        </section>
        <section className="df-card df-quest">
          <p className="df-eyebrow">DAILY QUEST</p>
          <h2>Complete 3 habits today</h2>
          <p className="df-muted">A small challenge to keep your momentum.</p>
          <div className="df-quest-row">
            <strong>{habits.filter(h=>h.logs[today()]).length} / 3</strong>
            <span>🏅 Bonus challenge: +30 XP</span>
          </div>
          <div className="df-progress-track">
            <div style={{width:`${Math.min(100,habits.filter(h=>h.logs[today()]).length/3*100)}%`}}/>
          </div>
          <small className="df-muted">Challenge progress only. Bonus XP is not yet claimable.</small>
        </section>
      </>}

      {tab==="Calendar" && <section className="df-card">
        <div className="df-section-head">
          <div><p className="df-eyebrow">YOUR HISTORY</p><h2>Activity calendar</h2></div>
          <span>📅</span>
        </div>
        <div className="df-month-nav">
          <button onClick={()=>changeMonth(-1)}>←</button>
          <strong>{new Date(month+"-15T12:00:00").toLocaleDateString("en-US",{month:"long",year:"numeric"})}</strong>
          <button onClick={()=>changeMonth(1)} disabled={month>=today().slice(0,7)}>→</button>
        </div>
        <div className="df-calendar">
          {["M","T","W","T","F","S","S"].map((d,i)=><div className="df-weekday" key={i}>{d}</div>)}
          {monthDays.map((date,i)=>date
            ? <button key={date}
                className={`df-day ${date===selected?"selected":""} ${date===today()?"today":""}`}
                style={{"--intensity":activity(date)}}
                onClick={()=>{setSelected(date);setTab("Today");}}>
                <span>{Number(date.slice(-2))}</span>
                {activity(date)>0 && <i/>}
              </button>
            : <div key={`blank-${i}`}/>
          )}
        </div>
        <div className="df-legend"><span>Less activity</span><i className="l0"/><i className="l1"/><i className="l2"/><i className="l3"/><span>More</span></div>
        <div className="df-calendar-info">
          <strong>{selected}</strong>
          <span>{habits.filter(h=>h.logs[selected]).length} habits completed</span>
          <button onClick={()=>setTab("Today")}>View this day →</button>
        </div>
      </section>}

      {tab==="Ranks" && <section className="df-card">
        <p className="df-eyebrow">YOUR JOURNEY</p>
        <h2>Rank collection</h2>
        <p className="df-muted">Every habit completed brings you closer to your next rank.</p>
        <div className="df-ranks">
          {ranks.map((r,i)=>{
            const unlocked=xp>=r.xp;
            return <div key={r.name} className={`df-rank-item ${unlocked?"unlocked":""}`}>
              <span>{unlocked?r.icon:"🔒"}</span>
              <div><strong>{r.name}</strong><small>{r.xp.toLocaleString()} XP required</small></div>
              {unlocked?<b>✓</b>:<small>Locked</small>}
            </div>;
          })}
        </div>
      </section>}

      {tab==="Gold shop" && <section className="df-card">
        <div className="df-section-head">
          <div><p className="df-eyebrow">REWARD YOURSELF</p><h2>Gold shop</h2></div>
          <strong className="df-gold">🪙 {gold}</strong>
        </div>
        <p className="df-muted">Spend the gold you earn from your habits on little upgrades.</p>
        <div className="df-shop">
          {shopItems.map(item=>{
            const has=owned.includes(item.id);
            const active=item.id!=="title" && theme===item.id;
            return <div className="df-shop-item" key={item.id}>
              <span>{item.icon}</span>
              <div className="df-shop-info">
                <strong>{item.name}</strong>
                <small>{item.description}</small>
                <b>🪙 {item.price}</b>
              </div>
              <button disabled={!has && gold<item.price} onClick={()=>buy(item)}>
                {active?"Active":has?(item.id==="title"?"Owned":"Use"): "Buy"}
              </button>
            </div>;
          })}
        </div>
      </section>}

      <footer className="df-footer">DAYFLOW ✳ <span>Progress, not perfection.</span></footer>
      {notice && <div className="df-toast" onClick={()=>setNotice("")}>{notice} · ×</div>}
    </main>
  );
}
