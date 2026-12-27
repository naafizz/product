"use client";
import Link from "next/link";
import {Clock,PackageCheck,RotateCcw,ShoppingBag,TrendingUp,Truck,Wallet,CalendarDays} from "lucide-react";
import {useStore} from "../components/Shell";
import {bdt,profit,profitIn,RETURN_LOSS} from "../lib/calc";
import {day,Status} from "../lib/data";
export default function Dashboard(){
 const {orders}=useStore(),today=day(),n=(s:Status)=>orders.filter(o=>o.status===s).length;
 const stats=[["Total sold",bdt(orders.filter(o=>o.deliveredOn&&!o.returnedOn).reduce((a,o)=>a+o.bill,0)),Wallet],["Total profit",bdt(orders.reduce((a,o)=>a+profit(o),0)),TrendingUp],["Today's orders",orders.filter(o=>o.date===today).length,CalendarDays],["Total orders",orders.length,ShoppingBag],["Pending",n("Pending"),Clock],["Shipped",n("Shipped"),Truck],["Delivered",n("Delivered"),PackageCheck],["Today's profit",bdt(profitIn(orders,today)),TrendingUp],["Monthly profit",bdt(profitIn(orders,today.slice(0,7))),Wallet],["Return loss",bdt(orders.filter(o=>o.returnedOn).length*RETURN_LOSS),RotateCcw]] as const;
 const week=[6,5,4,3,2,1,0].map(i=>{const d=day(i);return{d,s:orders.filter(o=>o.date===d).reduce((a,o)=>a+o.bill,0)}});
 const max=Math.max(1,...week.map(w=>w.s)),pts=week.map((w,i)=>`${i*100},${160-w.s/max*140}`).join(" ");
 const t=orders.length||1,a=n("Delivered")/t*100,b=a+n("Returned")/t*100;
 return <div className="space-y-4">
  <div className="flex items-center gap-2"><h1 className="mr-auto text-2xl font-semibold">Overview</h1><Link className="btn" href="/new-order">New order</Link></div>
  <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">{stats.map(([k,v,I])=><div key={k} className="card"><div className="flex justify-between text-sm text-zinc-400">{k}<I size={18} className="text-orange-500"/></div><p className="mt-2 text-2xl font-semibold">{v}</p></div>)}</div>
  <div className="grid gap-4 lg:grid-cols-3">
   <div className="card lg:col-span-2"><h2 className="font-medium">Sales, last 7 days</h2><svg viewBox="0 0 600 160" preserveAspectRatio="none" className="mt-3 h-44 w-full"><polygon points={`0,160 ${pts} 600,160`} fill="#f9731633"/><polyline points={pts} fill="none" stroke="#f97316" strokeWidth="3" vectorEffect="non-scaling-stroke"/></svg><div className="flex justify-between text-xs text-zinc-500">{week.map(w=><span key={w.d} title={bdt(w.s)}>{w.d.slice(5)}</span>)}</div></div>
   <div className="card"><h2 className="font-medium">Order status</h2><div className="mx-auto my-4 size-36 rounded-full" style={{background:`radial-gradient(#17171a 55%,transparent 56%),conic-gradient(#f97316 0 ${a}%,#ef4444 0 ${b}%,#3f3f46 0)`}}/><p className="text-center text-sm text-zinc-400"><span className="text-orange-500">Delivered {n("Delivered")}</span>, <span className="text-red-400">returned {n("Returned")}</span>, total {orders.length}</p></div>
  </div>
  <div className="card overflow-x-auto"><h2 className="font-medium">Recent orders</h2>{orders.length?<table className="w-full"><tbody>{orders.slice(0,6).map(o=><tr key={o.id} className="border-t border-white/5"><td>{o.id}</td><td>{o.name}</td><td>{o.product}</td><td>{bdt(o.bill)}</td><td>{o.status}</td></tr>)}</tbody></table>:<p className="py-3 text-sm text-zinc-500">No orders yet. Set buying prices, then add your first order.</p>}</div>
 </div>;
}
