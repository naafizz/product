export type Status="Pending"|"Confirmed"|"Processing"|"Shipped"|"Delivered"|"Returned"|"Cancelled"|"Failed Delivery";
export const STATUSES:Status[]=["Pending","Confirmed","Processing","Shipped","Delivered","Returned","Cancelled","Failed Delivery"];
export type Product={id:string;name:string;buy:number;stock:number};
export type Order={id:string;name:string;phone:string;district:string;thana:string;address:string;length:string;bill:number;buy:number;product:string;date:string;status:Status;deliveredOn?:string;returnedOn?:string};
export const PRODUCTS:Product[]=[{id:"p1",name:"Black Abaya",buy:500,stock:24},{id:"p2",name:"Embroidered Borka",buy:720,stock:4},{id:"p3",name:"Khimar Set",buy:430,stock:18},{id:"p4",name:"Night Gown",buy:350,stock:3}];
export const day=(ago=0)=>new Date(Date.now()-ago*864e5).toLocaleDateString("en-CA");
const names=["Nusrat Jahan","Sadia Akter","Farzana Islam","Dipok Roy","Mim Sultana","Rakib Hasan","Tania Rahman","Sumaiya Khan"];
const places=["Bogura","Dhaka","Cumilla","Sylhet","Khulna","Rajshahi"];
export const seedOrders=():Order[]=>Array.from({length:18},(_,i)=>{
 const p=PRODUCTS[i%4],status=STATUSES[[0,4,3,4,5,1,4,0,2][i%9]!==undefined?[0,4,3,4,5,1,4,0,2][i%9]:0],date=day(i%7);
 return{id:`MW-${1018-i}`,name:names[i%8],phone:`017${String(11000000+i*73519).slice(0,8)}`,district:places[i%6],thana:"Sadar",address:`${places[i%6]} bazar`,length:"5'3\"",bill:p.buy+420+(i%3)*50,buy:p.buy,product:p.name,date,status,
 deliveredOn:status==="Delivered"?date:undefined,returnedOn:status==="Returned"?date:undefined};});
