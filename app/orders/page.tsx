"use client";
import {useState} from "react";
import {useStore} from "../../components/Shell";
import {bdt,profit,canDeliver,canReturn} from "../../lib/calc";
import {Order,STATUSES} from "../../lib/data";
export default function Orders(){
 const {orders,mark,setPart,setBill,products}=useStore();
 const [q,setQ]=useState(""),[st,setSt]=useState(""),[sort,setSort]=useState("date"),[page,setPage]=useState(0),[open,setOpen]=useState("");
 const list=orders.filter(o=>(!st||o.status===st)&&`${o.id} ${o.name} ${o.phone} ${o.product}`.toLowerCase().includes(q.toLowerCase()))
  .sort((a,b)=>sort==="bill"?b.bill-a.bill:sort==="profit"?profit(b)-profit(a):b.date.localeCompare(a.date));
 const pages=Math.max(1,Math.ceil(list.length/10)),cur=Math.min(page,pages-1),sel=orders.find(o=>o.id===open);
 const actions=(o:Order)=><div className="flex gap-1"><button className="btn" disabled={!canDeliver(o)} onClick={()=>mark(o.id,"Delivered")}>DELIVERED</button><button className="ghost" disabled={!canReturn(o)} onClick={()=>mark(o.id,"Returned")}>RETURN</button>{(o.deliveredOn||o.returnedOn)&&<button className="ghost" onClick={()=>mark(o.id,"Undo")}>Undo</button>}</div>;
 return <div className="space-y-3"><h1 className="text-xl font-semibold">Orders</h1>
  <div className="grid gap-2 sm:grid-cols-3"><input className="input" placeholder="Search ID, name, phone, product" value={q} onChange={e=>{setQ(e.target.value);setPage(0)}}/>
   <select className="input" value={st} onChange={e=>{setSt(e.target.value);setPage(0)}}><option value="">All statuses</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select>
   <select className="input" value={sort} onChange={e=>setSort(e.target.value)}><option value="date">Newest first</option><option value="bill">Highest bill</option><option value="profit">Highest profit</option></select></div>
  <div className="card overflow-x-auto"><table className="w-full"><thead><tr>{["Order ID","Customer","Phone","Product","Bill","Buying","Profit","Date","Status","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
   <tbody>{list.slice(cur*10,cur*10+10).map(o=><tr key={o.id} className="border-t border-white/5"><td><button className="text-orange-400 underline" onClick={()=>setOpen(o.id)}>{o.id}</button></td><td>{o.name}</td><td>{o.phone}</td><td>{o.buy?o.product:<select aria-label="Part" className="input" value="" onChange={e=>setPart(o.id,e.target.value)}><option value="">Select part</option>{products.filter(p=>p.buy).map(p=><option key={p.id}>{p.name}</option>)}</select>}</td><td><input key={o.bill} aria-label={`Selling price of ${o.id}`} type="number" min="1" className="input !w-24" defaultValue={o.bill} onBlur={e=>{const v=Number(e.target.value);if(v>0)setBill(o.id,v);else e.target.value=String(o.bill)}} onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.blur()}}/></td><td>{bdt(o.buy)}</td><td>{bdt(profit(o))}</td><td>{o.date}</td><td>{o.status}</td><td>{actions(o)}</td></tr>)}</tbody></table>
   {!list.length&&<p className="p-4 text-sm">No orders match. Change the search or status.</p>}</div>
  <div className="flex items-center gap-2 text-sm"><button className="ghost" disabled={!cur} onClick={()=>setPage(cur-1)}>Previous</button>Page {cur+1} of {pages}<button className="ghost" disabled={cur>=pages-1} onClick={()=>setPage(cur+1)}>Next</button></div>
  {sel&&<div className="fixed inset-0 grid place-items-center bg-black/50 p-4" onClick={()=>setOpen("")}><div role="dialog" className="card w-full max-w-md space-y-1 text-sm" onClick={e=>e.stopPropagation()}>
   <h2 className="text-lg font-semibold">{sel.id}: {sel.name}</h2><p>{sel.phone}</p><p>{sel.address}, {sel.thana}, {sel.district}</p><p>{sel.product}, length {sel.length||"not given"}</p><p>Bill {bdt(sel.bill)}, profit {bdt(profit(sel))}, {sel.status}</p>
   <div className="flex justify-between pt-3">{actions(sel)}<button className="ghost" onClick={()=>setOpen("")}>Close</button></div></div></div>}
 </div>;
}
