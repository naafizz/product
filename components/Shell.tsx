"use client";
import {createContext,useContext,useEffect,useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {LayoutDashboard,PlusCircle,ShoppingBag,Tag,LogOut} from "lucide-react";
import {day,DEFAULT_PRODUCTS,Order,Product} from "../lib/data";
type Store={orders:Order[];products:Product[];setProducts:(p:Product[])=>void;add:(o:Omit<Order,"id"|"status">)=>string;mark:(id:string,a:"Delivered"|"Returned"|"Undo")=>void;setPart:(id:string,name:string)=>void};
const Ctx=createContext<Store|null>(null);
export const useStore=()=>useContext(Ctx)!;
const NAV=[["/","Dashboard",LayoutDashboard],["/new-order","New order",PlusCircle],["/orders","Orders",ShoppingBag],["/prices","Buying prices",Tag]] as const;
const load=<T,>(k:string,d:T):T=>{try{return JSON.parse(localStorage.getItem(k)!)??d}catch{return d}};
export default function Shell({children}:{children:React.ReactNode}){
 const [orders,setOrders]=useState<Order[]>([]),[products,setProducts]=useState(DEFAULT_PRODUCTS),[ready,setReady]=useState(false),[auth,setAuth]=useState(false),[err,setErr]=useState(""),path=usePathname();
 useEffect(()=>{setOrders(load("mw-orders",[]));setProducts(load("mw-products",DEFAULT_PRODUCTS));setAuth(load("mw-auth",false));setReady(true)},[]);
 useEffect(()=>{if(ready){localStorage.setItem("mw-orders",JSON.stringify(orders));localStorage.setItem("mw-products",JSON.stringify(products))}},[orders,products,ready]);
 const add:Store["add"]=o=>{const id=`MW-${1001+orders.length}`;setOrders(l=>[{...o,id,status:"Pending"},...l]);return id};
 const mark:Store["mark"]=(id,a)=>setOrders(l=>l.map(o=>{
  if(o.id!==id)return o;
  if(a==="Undo")return o.returnedOn?{...o,returnedOn:undefined,status:o.deliveredOn?"Delivered":"Pending"}:{...o,deliveredOn:undefined,status:"Pending"};
  if(a==="Delivered")return o.deliveredOn||o.returnedOn?o:{...o,status:a,deliveredOn:day()};
  return o.returnedOn?o:{...o,status:a,returnedOn:day()};
 }));
 const setPart=(id:string,name:string)=>setOrders(l=>l.map(o=>o.id===id?{...o,product:name,buy:products.find(p=>p.name===name)?.buy??0}:o));
 // Demo-only login. Firebase Auth replaces this in the backend phase.
 const login=(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();const d=new FormData(e.currentTarget);
  if(d.get("id")==="midnightwear"&&d.get("pass")==="midnightwear"){localStorage.setItem("mw-auth","true");setAuth(true)}else setErr("Wrong ID or password.")};
 const brand=<p className="px-2 py-2 text-lg font-bold">MIDNIGHT <span className="text-orange-500">WEAR</span></p>;
 if(!ready)return <p className="p-6">Loading…</p>;
 if(!auth)return <div className="grid min-h-screen place-items-center p-4"><form onSubmit={login} className="card w-full max-w-sm space-y-3">{brand}<input name="id" className="input" placeholder="ID" autoFocus/><input name="pass" type="password" className="input" placeholder="Password"/><button className="btn w-full">Log in</button><p role="alert" className="text-sm text-red-400">{err}</p></form></div>;
 return <Ctx.Provider value={{orders,products,setProducts,add,mark,setPart}}><div className="min-h-screen md:flex">
  <aside className="border-white/10 bg-[#131316] p-3 md:w-56 md:shrink-0 md:border-r">{brand}
   <nav className="flex flex-wrap gap-1 md:mt-3 md:flex-col">{NAV.map(([h,t,I])=><Link key={h} href={h} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${path===h?"bg-orange-500 font-semibold text-black":"text-zinc-400 hover:bg-white/5"}`}><I size={16}/>{t}</Link>)}
    <button className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400" onClick={()=>{localStorage.removeItem("mw-auth");setAuth(false)}}><LogOut size={16}/>Log out</button></nav>
  </aside>
  <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
 </div></Ctx.Provider>;
}
