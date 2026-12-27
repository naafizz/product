export type Status="Pending"|"Confirmed"|"Processing"|"Shipped"|"Delivered"|"Returned"|"Cancelled"|"Failed Delivery";
export const STATUSES:Status[]=["Pending","Confirmed","Processing","Shipped","Delivered","Returned","Cancelled","Failed Delivery"];
export type Product={id:string;name:string;buy:number};
export type Order={id:string;name:string;phone:string;district:string;thana:string;address:string;length:string;bill:number;buy:number;product:string;date:string;status:Status;deliveredOn?:string;returnedOn?:string;createdAt?:number};
export const DEFAULT_PRODUCTS:Product[]=["4 Part","5 Part","6 Part","890 Part"].map((name,i)=>({id:`p${i}`,name,buy:0}));
export const day=(ago=0)=>new Date(Date.now()-ago*864e5).toLocaleDateString("en-CA");
