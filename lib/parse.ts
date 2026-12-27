export const enDigits=(s:string)=>s.replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d)));
const LABELS={name:"customer name|name|নাম",phone:"phone number|mobile number|phone|mobile|number|contact|নাম্বার|নম্বর|ফোন নাম্বার|ফোন|মোবাইল",district:"district|zila|jela|জেলা",thana:"thana|upazila|থানা|উপজেলা",address:"full address|address|ঠিকানা",length:"length|height|long|লং|লম্বা|হাইট|উচ্চতা",bill:"total bill|bill|total|amount|price|টোটাল বিল|মোট বিল|বিল|মোট|টোটাল|দাম"};
export type Parsed=Record<keyof typeof LABELS,string>;
export function parseOrder(text:string):Parsed{
 const out:Parsed={name:"",phone:"",district:"",thana:"",address:"",length:"",bill:""};
 const lines=text.normalize("NFC").split(/\n/);
 for(const line of lines)
  for(const [k,l] of Object.entries(LABELS) as [keyof Parsed,string][]){
   // bill may be written without a colon: "বিল ৬০০"
   const sep=k==="bill"?"[\\s:：=ঃ।.–-]*(?=[৳0-9০-৯])":"\\s*[:：=ঃ–-]+\\s*";
   const m=line.match(new RegExp(`^[\\s*•-]*(?:${l.normalize("NFC")})${sep}(.+)$`,"i"));
   if(m&&!out[k])out[k]=m[1].trim();
  }
 // "৬০০ টাকা", "৳600", "600 দিচ্ছি"
 if(!out.bill)for(const line of lines){
  const s=enDigits(line).replace(/,/g,"");
  if(/delivery|ডেলিভারি/i.test(s))continue;
  const m=s.match(/(?:৳|tk\.?)\s*(\d{3,5})(?!\d)/i)||s.match(/(?<!\d)(\d{3,5})\s*(?:\/-|৳|টাকা|taka|tk|দিচ্ছি|দিব|দিবো|dichi|dibo)/i);
  if(m){out.bill=m[1];break}
 }
 out.phone=enDigits(out.phone).replace(/[\s-]/g,"").replace(/^\+?88/,"");
 out.bill=enDigits(out.bill).replace(/,/g,"").match(/\d+/)?.[0]??"";
 return out;
}
