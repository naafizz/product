import type {Order} from "./data";
export const RETURN_LOSS=120;
export const DELIVERY_CHARGE=120;
export const bdt=(n:number)=>`${n<0?"-":""}৳${Math.abs(n).toLocaleString("en-BD")}`;
export const delivered=(o:Order)=>o.deliveredOn&&o.buy?o.bill-o.buy-DELIVERY_CHARGE:0;
export const profit=(o:Order)=>delivered(o)-(o.returnedOn?RETURN_LOSS:0);
/** Profit booked in a period (date prefix: day or month) */
export const profitIn=(list:Order[],p:string)=>list.reduce((s,o)=>s+(o.deliveredOn?.startsWith(p)?delivered(o):0)-(o.returnedOn?.startsWith(p)?RETURN_LOSS:0),0);
export const canDeliver=(o:Order)=>!o.deliveredOn&&!o.returnedOn&&o.status!=="Cancelled";
export const canReturn=(o:Order)=>!o.returnedOn&&o.status!=="Cancelled";
