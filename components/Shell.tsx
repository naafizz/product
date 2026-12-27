"use client";
import {createContext,useContext,useEffect,useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {LayoutDashboard,PlusCircle,ShoppingBag,Tag,LogOut} from "lucide-react";
import {onAuthStateChanged,signInWithEmailAndPassword,signOut} from "firebase/auth";
import {collection,doc,onSnapshot,setDoc,writeBatch} from "firebase/firestore";
import {auth as fbAuth,db} from "../lib/firebase";
import {day,DEFAULT_PRODUCTS,Order,Product} from "../lib/data";
type Store={orders:Order[];products:Product[];setProducts:(p:Product[])=>void;add:(o:Omit<Order,"id"|"status">)=>string;mark:(id:string,a:"Delivered"|"Returned"|"Undo")=>void;setPart:(id:string,name:string)=>void;setBill:(id:string,bill:number)=>void};
const Ctx=createContext<Store|null>(null);
export const useStore=()=>useContext(Ctx)!;
const NAV=[["/","Dashboard",LayoutDashboard],["/new-order","New order",PlusCircle],["/orders","Orders",ShoppingBag],["/prices","Buying prices",Tag]] as const;
const clean=<T,>(v:T):T=>JSON.parse(JSON.stringify(v));
export default function Shell({children}:{children:React.ReactNode}){
 const [orders,setOrders]=useState<Order[]>([]),[products,setProducts]=useState(DEFAULT_PRODUCTS),[ready,setReady]=useState(false),[auth,setAuth]=useState(false),[err,setErr]=useState(""),path=usePathname();
 const fail=(e:{code?:string})=>setErr(`Could not reach the database (${e.code??"unknown"}). Check the Firestore rules.`);
 useEffect(()=>onAuthStateChanged(fbAuth,u=>{setAuth(!!u);setReady(true)}),[]);
 useEffect(()=>{if(!auth)return;
  // One-time upload of data saved in this browser by the earlier version
  try{const o=localStorage.getItem("mw-orders"),p=localStorage.getItem("mw-products");
   if(o||p){const b=writeBatch(db);(JSON.parse(o??"[]") as Order[]).forEach(x=>b.set(doc(db,"orders",x.id),x));if(p)b.set(doc(db,"settings","prices"),{items:JSON.parse(p)});
    b.commit().then(()=>{localStorage.removeItem("mw-orders");localStorage.removeItem("mw-products")}).catch(fail)}}catch{}
  const a=onSnapshot(collection(db,"orders"),s=>setOrders(s.docs.map(d=>d.data() as Order).sort((x,y)=>(y.createdAt??0)-(x.createdAt??0)||y.id.localeCompare(x.id))),fail);
  const b=onSnapshot(doc(db,"settings","prices"),s=>setProducts(s.data()?.items??DEFAULT_PRODUCTS),fail);
  return()=>{a();b();setOrders([])};
 },[auth]);
 const put=(o:Order)=>{setDoc(doc(db,"orders",o.id),clean(o)).catch(fail)};
 const savePrices=(items:Product[])=>{setProducts(items);setDoc(doc(db,"settings","prices"),{items}).catch(fail)};
 const add:Store["add"]=o=>{const id=`MW-${Date.now().toString(36).toUpperCase().slice(-6)}`;put({...o,id,status:"Pending",createdAt:Date.now()});return id};
 const mark:Store["mark"]=(id,a)=>{const o=orders.find(x=>x.id===id);if(!o)return;
  if(a==="Undo")put(o.returnedOn?{...o,returnedOn:undefined,status:o.deliveredOn?"Delivered":"Pending"}:{...o,deliveredOn:undefined,status:"Pending"});
  else if(a==="Delivered"){if(!o.deliveredOn&&!o.returnedOn)put({...o,status:a,deliveredOn:day()})}
  else if(!o.returnedOn)put({...o,status:a,returnedOn:day()});
 };
 const setPart=(id:string,name:string)=>{const o=orders.find(x=>x.id===id);if(o)put({...o,product:name,buy:products.find(p=>p.name===name)?.buy??0})};
 const setBill=(id:string,bill:number)=>{const o=orders.find(x=>x.id===id);if(o&&bill>0&&bill!==o.bill)put({...o,bill})};
 const login=(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();setErr("");const d=new FormData(e.currentTarget),id=String(d.get("id")).trim();
  signInWithEmailAndPassword(fbAuth,id.includes("@")?id:`${id}@midnightwear.com`,String(d.get("pass"))).catch(x=>setErr(`Login failed (${x.code}).`))};
 const brand=<p className="px-2 py-2 text-lg font-bold">MIDNIGHT <span className="text-orange-500">WEAR</span></p>;
 if(!ready)return <p className="p-6">Loading…</p>;
 if(!auth)return <div className="grid min-h-screen place-items-center p-4"><form onSubmit={login} className="card w-full max-w-sm space-y-3">{brand}<input name="id" className="input" placeholder="ID" autoFocus/><input name="pass" type="password" className="input" placeholder="Password"/><button className="btn w-full">Log in</button><p role="alert" className="text-sm text-red-400">{err}</p></form></div>;
 return <Ctx.Provider value={{orders,products,setProducts:savePrices,add,mark,setPart,setBill}}><div className="min-h-screen md:flex">
  <aside className="border-white/10 bg-[#131316] p-3 md:w-56 md:shrink-0 md:border-r">{brand}
   <nav className="flex flex-wrap gap-1 md:mt-3 md:flex-col">{NAV.map(([h,t,I])=><Link key={h} href={h} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${path===h?"bg-orange-500 font-semibold text-black":"text-zinc-400 hover:bg-white/5"}`}><I size={16}/>{t}</Link>)}
    <button className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400" onClick={()=>signOut(fbAuth)}><LogOut size={16}/>Log out</button></nav>
  </aside>
  <main className="min-w-0 flex-1 p-4 md:p-6">{err&&<p role="alert" className="mb-3 text-sm text-red-400">{err}</p>}{children}</main>
 </div></Ctx.Provider>;
}
