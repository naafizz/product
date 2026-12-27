"use client";
import {useStore} from "../../components/Shell";
export default function Prices(){
 const {products,setProducts}=useStore();
 const edit=(id:string,k:"name"|"buy",v:string)=>setProducts(products.map(p=>p.id===id?{...p,[k]:k==="buy"?Math.max(0,Number(v)):v}:p));
 return <div className="max-w-xl space-y-3"><h1 className="text-2xl font-semibold">Buying prices</h1><p className="text-sm text-zinc-400">Changes save automatically. A new price applies to new orders only.</p>
  <div className="card space-y-2">{products.map(p=><div key={p.id} className="flex gap-2"><input aria-label="Part name" className="input" value={p.name} onChange={e=>edit(p.id,"name",e.target.value)}/><input aria-label={`${p.name} buying price`} type="number" min="0" className="input" placeholder="Price ৳" value={p.buy||""} onChange={e=>edit(p.id,"buy",e.target.value)}/></div>)}</div></div>;
}
