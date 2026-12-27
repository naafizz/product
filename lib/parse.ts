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
 // Free-form messages: fields without a colon, on the same line, or without a label
 const all=text.normalize("NFC"),re=(s:string,f="i")=>new RegExp(s.normalize("NFC"),f);
 const sep="(?![\\u0980-\\u09FF])\\s*[:：=ঃ-]*\\s*";
 const find=(s:string)=>all.match(re(s))?.[1]?.trim()??"";
 out.name ||= find(`(?:^|\\s)(?:নাম|name)${sep}(.+?)(?=\\s*(?:\\n|$|[,।]|[0০]\\s?[1১]|থানা|জেলা|ঠিকানা|লং|বিল|ফোন|মোবাইল|নাম্বার|নম্বর))`);
 out.thana ||= find(`থানা${sep}([^\\s,।]+)`);
 out.length ||= find(`(?:লং|লম্বা|length|long)${sep}([0-9০-৯'".]+)`);
 const PHONE=/(?<!\d)(?:\+?88[\s-]?)?0[\s-]?1[\s-]?[3-9](?:[\s-]?\d){8}(?!\d)/;
 out.phone=(enDigits(all).match(PHONE)?.[0]??enDigits(out.phone)).replace(/[\s-]/g,"").replace(/^\+?88/,"");
 if(!out.address){
  const labelled=re(`^\\s*(?:${Object.values(LABELS).join("|")})(?![\\u0980-\\u09FF])`);
  out.address=all.split("\n").filter(l=>!labelled.test(l)).map(l=>enDigits(l).match(PHONE)?l.replace(/(?:\+?[8৮]{2})?[0০][1১][0-9০-৯\s-]{9,}/,""):l)
   .map(l=>out.name?l.replace(re(`(?:নাম|name)${sep}${out.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}`),""):l)
   .map(l=>l.trim()).filter(Boolean).join(", ");
 }
 out.bill=enDigits(out.bill).replace(/,/g,"").match(/\d+/)?.[0]??"";
 return out;
}
