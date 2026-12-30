import React,{useState} from 'react'
import{createRoot}from'react-dom/client'
import{Activity,LayoutGrid,Utensils,Dumbbell,Scale,Plus,ChevronLeft,ChevronRight,CalendarDays,Flame,Settings2,Trash2,X,Footprints,Coffee,Salad,Apple,ArrowUpRight}from'lucide-react'
import './style.css'
const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const today=()=>key(new Date()),shift=(d,i)=>{let t=new Date(d+'T12:00');t.setDate(t.getDate()+i);return key(t)}
const tabs=['Overview','Food','Fitness','Weight'],icons=[LayoutGrid,Utensils,Dumbbell,Scale],empty={logs:[],goal:0,min:0}
const demo={goal:2000,min:60,logs:[...[68.8,68.5,68.6,68.1,68.2,67.8,67.6].flatMap((v,i)=>[[3,'Body weight',v],[2,'Outdoor walk',[25,40,18,52,35,20,45][i]]].map(([type,name,n])=>({type,name,n,date:shift(today(),i-6)}))),...['Oats & banana','Chicken rice bowl','Greek yogurt & berries'].map((name,i)=>({name,n:[410,640,230][i],meal:['Breakfast','Lunch','Snack'][i],type:1,date:today()}))]}
function App(){
const [personal,set]=useState(()=>JSON.parse(localStorage.stride||'null')),[sample,S]=useState(!personal),[date,D]=useState(today),[page,P]=useState(0),[modal,M]=useState(null)
const data=sample?demo:personal,save=v=>{localStorage.stride=JSON.stringify(v);set(v);S(false);M(null)}
const days=Array.from({length:7},(_,i)=>shift(date,i-6)),rows=(t,d)=>data.logs.filter(l=>l.type===t&&l.date===d),sum=(t,d)=>rows(t,d).reduce((a,b)=>a+b.n,0),cal=sum(1,date),mins=sum(2,date),weights=days.map(d=>rows(3,d).at(-1)?.n),last=weights.filter(Boolean).at(-1),low=Math.min(...weights.filter(Boolean)),high=Math.max(...weights.filter(Boolean)),points=weights.map((v,i)=>v?[i*50,72-60*(v-low)/(high-low||1)]:null).filter(Boolean),acts=days.map(d=>sum(2,d))
const list=data.logs.filter(l=>page?l.type===page:l.date===date).reverse().sort((a,b)=>b.date.localeCompare(a.date))
const open=t=>{if(sample)save(personal||empty);M(t)}
function submit(e){
e.preventDefault();let f=Object.fromEntries(new FormData(e.target))
if(modal===4)return save({...data,goal:+f.goal,min:+f.min})
let logs=data.logs.filter(l=>modal!==3||l.date!==f.date||l.type!==3)
save({...data,logs:[...logs,{...f,name:f.name?.trim()||'Body weight',type:modal,n:+f.n}]});D(f.date)
}
return <><header><section><strong><Activity/>stride</strong><nav>{tabs.map((t,i)=>{let I=icons[i];return <button key={t} className={page===i?'on':''} onClick={()=>P(i)}><I/>{t}</button>})}</nav><button aria-label="Goals" onClick={()=>open(4)}><Settings2/></button></section></header>
<main><section><div><small>{sample?'DEMO MODE':'DAILY TRACKER'}</small><h1>{page?tabs[page]+' history':'Daily overview'}</h1></div><button className="primary" onClick={()=>page?open(page):M(0)}><Plus/>Add entry</button></section>
<section className="dates"><button aria-label="Previous day" onClick={()=>D(shift(date,-1))}><ChevronLeft/></button><label><CalendarDays/>{date===today()?'Today, ':''}{new Date(date+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',...(date!==today()?{year:'numeric'}:{})})}<input type="date" max={today()} value={date} onChange={e=>e.target.value&&e.target.value<=today()&&D(e.target.value)}/></label><button aria-label="Next day" disabled={date>=today()} onClick={()=>D(shift(date,1))}><ChevronRight/></button>{sample&&<button className="start" onClick={()=>save(personal||empty)}>Start my log <ArrowUpRight/></button>}</section>
<div className="cards">{[1,3,2].filter(t=>!page||page===t).map(t=>{let I=[null,Flame,Dumbbell,Scale][t];return <article key={t} className={'c'+t}><section><b><I/>{['','Calories','Active time','Weight'][t]}</b><button aria-label={'Add '+tabs[t]} onClick={()=>open(t)}><Plus/></button></section>
{t===1?<div className="energy"><div className="ring" style={{'--p':Math.min(100,100*cal/(data.goal||Infinity))+'%'}}><div><em>{cal.toLocaleString()}</em>kcal eaten</div></div><div>Daily goal<h3>{data.goal||'—'} kcal</h3>{cal>data.goal&&data.goal?'Over goal':'Remaining'}<h3>{data.goal?Math.abs(data.goal-cal):'—'} kcal</h3></div></div>:<><h2>{t===3?last||'—':mins} <span>{t===3?'kg':'min'}</span></h2>{t===3?(last?'Latest in 7 days':'No weight this week'):data.min?'of '+data.min+' min today'.replace('today',date===today()?'today':'goal'):'Minutes logged'}
{t===3?<svg viewBox="-6 0 312 88" preserveAspectRatio="none"><defs><linearGradient id="fade" x2="0" y2="1"><stop stopColor="#ef793c" stopOpacity=".32"/><stop offset="1" stopColor="#ef793c" stopOpacity="0"/></linearGradient></defs>{points.length>0&&<><polygon points={points[0][0]+',88 '+points.join(' ')+' '+points.at(-1)[0]+',88'} fill="url(#fade)"/><polyline points={points.join(' ')} stroke="#ed7235" strokeWidth="3" fill="none"/>{points.map(([x,y])=><circle key={x} cx={x} cy={y} r="4" fill="#ed7235"><title>{weights[x/50]} kg</title></circle>)}</>}</svg>:<div className="bars">{acts.map((a,i)=><i key={i} title={a+' min'} style={{height:Math.max(3,a/Math.max(1,...acts)*100)+'%'}}/>)}</div>}
<footer>{days.map(d=><span key={d}>{new Date(d+'T12:00').toDateString()[0]}</span>)}</footer></>}</article>})}</div>
<h3>{page?'All entries':'Daily log'} <span>({list.length})</span></h3>
<aside>{!list.length&&<p>No entries yet. Use Add entry to get started.</p>}{list.map((l,i)=>{let I=l.type===1?({Breakfast:Coffee,Snack:Apple}[l.meal]||Salad):l.type===2?Footprints:Scale;return <section key={i}><b className={'c'+l.type}><I/></b><div>{l.name}<small>{l.meal||tabs[l.type]} {page? ' · '+l.date:''}</small></div><b>{l.n} {['','kcal','min','kg'][l.type]}</b>{!sample&&<button aria-label="Delete" onClick={()=>confirm('Delete this entry?')&&save({...data,logs:data.logs.filter(x=>x!==l)})}><Trash2/></button>}</section>})}</aside>
{sample&&<p>Sample entries and goals · Start your log for a clean dashboard.</p>}
</main>
{modal!==null&&<div className="shade"><form onSubmit={submit}><section><h3>{['Add entry','Log food','Log workout','Log weight','Daily goals','Start your log'][modal]}</h3><button type="button" onClick={()=>M(null)} aria-label="Close"><X/></button></section>
{modal===0?[1,2,3].map(t=><button type="button" key={t} onClick={()=>open(t)}><Plus/>{tabs[t]}</button>):modal===5?<><p>Leave the demo to record your own entries. Data stays in this browser.</p><button type="button" className="primary" onClick={()=>save(personal||empty)}>Start my log</button></>:<>
{modal===4?<><label>Calories (kcal)<input name="goal" type="number" min="1" defaultValue={data.goal||''}/></label><label>Active minutes<input name="min" type="number" min="1" max="1440" defaultValue={data.min||''}/></label></>:<>
<label>Date<input type="date" name="date" required max={today()} defaultValue={date}/></label>
{modal===1&&<label>Meal<select name="meal">{['Breakfast','Lunch','Dinner','Snack'].map(m=><option key={m}>{m}</option>)}</select></label>}
{modal!==3&&<label>{modal===1?'Food & portion':'Activity'}<input name="name" required pattern=".*\S.*" placeholder={modal===1?'e.g. 2 chapatis':'e.g. Walking'}/></label>}
<label>{['','Calories (kcal)','Duration (min)','Weight (kg) · replaces same-day entry'][modal]}<input name="n" required type="number" step={modal===3?0.01:1} min={modal===3?0.01:1}/></label></>}
<button className="primary">Save {modal===4?'goals':'entry'}</button></>}</form></div>}</>}
createRoot(document.querySelector('#root')).render(<App/>)
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js')
