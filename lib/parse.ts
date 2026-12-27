export const enDigits=(s:string)=>s.replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d)));
const LABELS={name:"customer name|name|নাম",phone:"phone number|mobile number|phone|mobile|number|contact|নাম্বার|নম্বর|ফোন নাম্বার|ফোন|মোবাইল",district:"district|zila|jela|জেলা",thana:"thana|upazila|থানা|উপজেলা",address:"full address|address|ঠিকানা",length:"length|height|long|লং|লম্বা|হাইট|উচ্চতা",bill:"total bill|bill|total|amount|price|বিল|মোট"};
export type Parsed=Record<keyof typeof LABELS,string>;
export function parseOrder(text:string):Parsed{
 const out:Parsed={name:"",phone:"",district:"",thana:"",address:"",length:"",bill:""};
 for(const line of text.normalize("NFC").split(/\n/))
  for(const [k,l] of Object.entries(LABELS) as [keyof Parsed,string][]){
   const m=line.match(new RegExp(`^[\\s*•-]*(?:${l.normalize("NFC")})\\s*[:：=ঃ–-]+\\s*(.+)$`,"i"));
   if(m&&!out[k])out[k]=m[1].trim();
  }
 out.phone=enDigits(out.phone).replace(/[\s-]/g,"").replace(/^\+?88/,"");
 out.bill=enDigits(out.bill).replace(/,/g,"").match(/\d+/)?.[0]??"";
 return out;
}
