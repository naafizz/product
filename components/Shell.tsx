"use client";
import {createContext,useContext,useEffect,useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {LayoutDashboard,PlusCircle,ShoppingBag} from "lucide-react";
import {day,Order,seedOrders} from "../lib/data";
type Store={orders:Order[];add:(o:Omit<Order,"id"|"status">)=>string;mark:(id:string,a:"Delivered"|"Returned")=>void};
const Ctx=createContext<Store|null>(null);
export const useStore=()=>useContext(Ctx)!;
const NAV=[["/","Dashboard",LayoutDashboard],["/new-order","New order",PlusCircle],["/orders","Orders",ShoppingBag]] as const;
export default function Shell({children}:{children:React.ReactNode}){
 const [orders,setOrders]=useState<Order[]>([]),[ready,setReady]=useState(false),path=usePathname();
 useEffect(()=>{setOrders(seedOrders());setReady(true)},[]);
 // Replace these two functions with Firebase writes later
 const add:Store["add"]=o=>{const id=`MW-${1001+orders.length}`;setOrders(l=>[{...o,id,status:"Pending"},...l]);return id};
 const mark:Store["mark"]=(id,a)=>setOrders(l=>l.map(o=>{
  if(o.id!==id)return o;
  if(a==="Delivered")return o.deliveredOn||o.returnedOn?o:{...o,status:a,deliveredOn:day()};
  return o.returnedOn?o:{...o,status:a,returnedOn:day()};
 }));
 return <Ctx.Provider value={{orders,add,mark}}><div className="min-h-screen md:flex">
  <aside className="bg-zinc-900 p-3 text-zinc-300 md:w-52 md:shrink-0">
   <p className="px-2 py-2 font-semibold tracking-wide text-white">MIDNIGHT <span className="text-orange-500">WEAR</span></p>
   <nav className="flex gap-1 md:flex-col">{NAV.map(([h,t,I])=><Link key={h} href={h} className={`flex items-center gap-2 rounded-lg px-2 py-2 text-sm ${path===h?"bg-orange-600 text-white":"hover:bg-zinc-800"}`}><I size={16}/>{t}</Link>)}</nav>
  </aside>
  <main className="min-w-0 flex-1 p-4 md:p-6">{ready?children:<p>Loading…</p>}</main>
 </div></Ctx.Provider>;
}
