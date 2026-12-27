"use client";
import Link from "next/link";
import {useStore} from "../components/Shell";
import {bdt,profitIn,RETURN_LOSS} from "../lib/calc";
import {day,PRODUCTS,Status} from "../lib/data";
export default function Dashboard(){
 const {orders}=useStore(),today=day(),n=(s:Status)=>orders.filter(o=>o.status===s).length;
 const stats=[["Today's orders",orders.filter(o=>o.date===today).length],["Total orders",orders.length],["Pending",n("Pending")],["Shipped",n("Shipped")],["Delivered",n("Delivered")],["Returned",n("Returned")],["Today's profit",bdt(profitIn(orders,today))],["Monthly profit",bdt(profitIn(orders,today.slice(0,7)))],["Return loss",bdt(orders.filter(o=>o.returnedOn).length*RETURN_LOSS)],["Low stock",PRODUCTS.filter(p=>p.stock<5).length]];
 const week=[6,5,4,3,2,1,0].map(i=>{const d=day(i);return{d,sales:orders.filter(o=>o.date===d).reduce((s,o)=>s+o.bill,0),p:profitIn(orders,d)}});
 const max=Math.max(1,...week.map(w=>w.sales));
 const events=orders.flatMap(o=>[{t:o.date,x:`${o.id} ordered by ${o.name}`},...(o.deliveredOn?[{t:o.deliveredOn,x:`${o.id} delivered`}]:[]),...(o.returnedOn?[{t:o.returnedOn,x:`${o.id} returned`}]:[])]).sort((a,b)=>b.t.localeCompare(a.t)).slice(0,6);
 return <div className="space-y-4">
  <div className="flex flex-wrap items-center gap-2"><h1 className="mr-auto text-xl font-semibold">Dashboard</h1><Link className="btn" href="/new-order">New order</Link><Link className="ghost" href="/orders">View orders</Link></div>
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{stats.map(([k,v])=><div key={k} className="card"><p className="text-xs text-zinc-500">{k}</p><p className="text-xl font-semibold">{v}</p></div>)}</div>
  <div className="card"><h2 className="font-medium">Last 7 days: sales (dark), profit (orange)</h2>
   <div className="mt-3 flex h-40 items-end gap-3">{week.map(w=><div key={w.d} className="flex h-full flex-1 flex-col justify-end text-center text-xs" title={`Sales ${bdt(w.sales)}, profit ${bdt(w.p)}`}><div className="flex flex-1 items-end justify-center gap-1"><div className="w-1/3 bg-zinc-800" style={{height:`${w.sales/max*100}%`}}/><div className="w-1/3 bg-orange-500" style={{height:`${Math.max(0,w.p)/max*100}%`}}/></div>{w.d.slice(5)}</div>)}</div></div>
  <div className="grid gap-4 lg:grid-cols-2">
   <div className="card overflow-x-auto"><h2 className="font-medium">Recent orders</h2><table className="w-full"><tbody>{orders.slice(0,6).map(o=><tr key={o.id}><td>{o.id}</td><td>{o.name}</td><td>{bdt(o.bill)}</td><td>{o.status}</td></tr>)}</tbody></table></div>
   <div className="card text-sm"><h2 className="font-medium">Recent activity</h2>{events.map((e,i)=><p key={i} className="py-1">{e.x} <span className="text-zinc-400">{e.t}</span></p>)}</div>
  </div></div>;
}
