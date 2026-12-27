"use client";
import {useRef,useState} from "react";
import {useStore} from "../../components/Shell";
import {parseOrder,enDigits} from "../../lib/parse";
import {day,PRODUCTS} from "../../lib/data";
const blank=()=>({name:"",phone:"",district:"",thana:"",address:"",length:"",bill:"",product:"",date:day()});
const FIELDS=[["name","Customer name"],["phone","Phone"],["district","District"],["thana","Thana"],["address","Address"],["length","Length / height"],["bill","Bill (৳)"]] as const;
export default function NewOrder(){
 const {add}=useStore(),box=useRef<HTMLTextAreaElement>(null);
 const [raw,setRaw]=useState(""),[f,setF]=useState(blank),[msg,setMsg]=useState("");
 const set=(k:string,v:string)=>setF(x=>({...x,[k]:v}));
 const parse=(t:string)=>{setF(x=>({...x,...parseOrder(t)}));setMsg("")};
 const buy=PRODUCTS.find(p=>p.name===f.product)?.buy;
 const clear=()=>{setRaw("");setF(x=>({...blank(),product:x.product}));box.current?.focus()};
 const save=(e:React.FormEvent)=>{e.preventDefault();
  const phone=enDigits(f.phone),bill=Number(enDigits(f.bill));
  if(!f.name.trim()||!/^01\d{9}$/.test(phone)||!f.address.trim()||!(bill>0)||buy===undefined||!f.date)return setMsg("Not saved. Enter name, 11-digit phone, address, bill, product and date.");
  const id=add({...f,phone,bill,buy});clear();setMsg(`${id} saved. Paste the next order.`)};
 return <div className="max-w-3xl space-y-3"><h1 className="text-xl font-semibold">New order</h1>
  <textarea ref={box} autoFocus rows={6} className="input text-base" placeholder="Paste Customer Order Here" value={raw} onChange={e=>setRaw(e.target.value)}
   onPaste={e=>{e.preventDefault();const t=e.clipboardData.getData("text");setRaw(t);parse(t)}}/>
  <button className="ghost" onClick={()=>parse(raw)} disabled={!raw.trim()}>Parse order</button>
  <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
   {FIELDS.map(([k,l])=><label key={k} className="text-sm">{l}{!f[k]&&<span className="text-orange-600"> (missing)</span>}<input className={`input ${f[k]?"":"border-orange-500 bg-orange-50"}`} value={f[k]} onChange={e=>set(k,e.target.value)}/></label>)}
   <label className="text-sm">Product<select className="input" value={f.product} onChange={e=>set("product",e.target.value)}><option value="">Select product</option>{PRODUCTS.map(p=><option key={p.id}>{p.name}</option>)}</select></label>
   <label className="text-sm">Buying price<input className="input bg-zinc-100" readOnly value={buy??""}/></label>
   <label className="text-sm">Order date<input type="date" className="input" value={f.date} onChange={e=>set("date",e.target.value)}/></label>
   <div className="flex gap-2 sm:col-span-2"><button className="btn flex-1">Save order</button><button type="button" className="ghost" onClick={clear}>Clear</button></div>
  </form><p role="status" className="text-sm font-medium">{msg}</p></div>;
}
