"use client";
import {useRef,useState} from "react";
import {useStore} from "../../components/Shell";
import {parseOrder,enDigits} from "../../lib/parse";
import {day} from "../../lib/data";
const blank=()=>({name:"",phone:"",district:"",thana:"",address:"",length:"",bill:"",product:"",date:day()});
const FIELDS=[["name","Customer name"],["phone","Phone"],["district","District"],["thana","Thana"],["address","Address"],["length","Length / height"],["bill","Bill (৳)"]] as const;
export default function NewOrder(){
 const {add,products}=useStore(),box=useRef<HTMLTextAreaElement>(null);
 const [raw,setRaw]=useState(""),[f,setF]=useState(blank),[msg,setMsg]=useState(""),[done,setDone]=useState<{id:string;name:string;bill:number}|null>(null),timer=useRef<ReturnType<typeof setTimeout>>(undefined);
 const set=(k:string,v:string)=>setF(x=>({...x,[k]:v}));
 const parse=(t:string)=>{setF(x=>({...x,...parseOrder(t)}));setMsg("")};
 const buy=products.find(p=>p.name===f.product)?.buy;
 const clear=()=>{setRaw("");setF(x=>({...blank(),product:x.product}));box.current?.focus()};
 const save=(e:React.FormEvent)=>{e.preventDefault();
  const phone=enDigits(f.phone),bill=Number(enDigits(f.bill));
  if(!f.name.trim()||!/^01\d{9}$/.test(phone)||!(bill>0)||!f.date)return setMsg("Not saved. Enter name, 11-digit phone, bill.");
  const id=add({...f,phone,bill,buy:buy??0});clear();setMsg(`${id} saved. Paste the next order.`);clearTimeout(timer.current);setDone({id,name:f.name,bill});timer.current=setTimeout(()=>setDone(null),2200)};
 return <div className="max-w-3xl space-y-3"><h1 className="text-xl font-semibold">New order</h1>
  <textarea ref={box} autoFocus rows={6} className="input text-base" placeholder="Paste Customer Order Here" value={raw} onChange={e=>setRaw(e.target.value)}
   onPaste={e=>{e.preventDefault();const t=e.clipboardData.getData("text");setRaw(t);parse(t)}}/>
  <button className="ghost" onClick={()=>parse(raw)} disabled={!raw.trim()}>Parse order</button>
  <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
   {FIELDS.map(([k,l])=><label key={k} className="text-sm">{l}{!f[k]&&<span className="text-orange-600"> (missing)</span>}<input className={`input ${f[k]?"":"border-orange-500 bg-orange-500/10"}`} value={f[k]} onChange={e=>set(k,e.target.value)}/></label>)}
   <label className="text-sm">Part<select className="input" value={f.product} onChange={e=>set("product",e.target.value)}><option value="">Select part</option>{products.map(p=><option key={p.id}>{p.name}</option>)}</select></label>
   <label className="text-sm">Order date<input type="date" className="input" value={f.date} onChange={e=>set("date",e.target.value)}/></label>
   <div className="flex gap-2 sm:col-span-2"><button className="btn flex-1">Save order</button><button type="button" className="ghost" onClick={clear}>Clear</button></div>
  </form><p role="status" className={`text-sm font-medium ${msg.startsWith("Not")?"text-red-400":"text-green-400"}`}>{msg}</p>
  {done&&<div key={done.id} aria-hidden className="pointer-events-none fixed inset-0 z-50 grid place-items-center">
   <div className="pop rounded-2xl border-2 border-green-500 bg-[#17171a] px-10 py-7 text-center shadow-2xl">
    <svg viewBox="0 0 52 52" className="mx-auto size-24" fill="none" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><circle cx="26" cy="26" r="23" className="draw"/><path d="M15 27l8 8 15-17" className="draw late"/></svg>
    <p className="mt-3 text-2xl font-bold text-green-400">Order saved!</p><p className="mt-1">{done.name}, ৳{done.bill}</p><p className="text-sm text-zinc-500">{done.id}</p></div></div>}</div>;
}
