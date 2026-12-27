import {chances,pick,rand} from './random.js'
import {picture} from './pictures.js'
import {timing} from './timing.js'

// ISO region codes for localized names, paired with the supplied PNG filenames.
const countries={
 easy:{
  AR:'argentina',AU:'australia',BE:'belgium',BR:'brazil',CA:'canada',CN:'china',
  EG:'egypt',FR:'france',DE:'germany',IN:'india',ID:'indonesia',IR:'iran',
  IT:'italy',JP:'japan',MX:'mexico',NL:'netherlands',PT:'portugal',RU:'russia',
  SA:'saudi_arabia',ZA:'south_africa',KR:'south_korea',ES:'spain',SE:'sweden',
  CH:'switzerland',TR:'turkey',UA:'ukraine',AE:'united_arab_emirates',
  GB:'united_kingdom',US:'united_states'
 },
 medium:{
  DZ:'algeria',AT:'austria',BD:'bangladesh',CL:'chile',CO:'colombia',HR:'croatia',
  CU:'cuba',CZ:'czech_republic',DK:'denmark',FI:'finland',GR:'greece',IQ:'iraq',
  IE:'ireland',MY:'malaysia',MA:'morocco',NZ:'new_zealand',KP:'north_korea',
  NO:'norway',PK:'pakistan',PS:'palestine',PE:'peru',PH:'philippines',PL:'poland',
  QA:'qatar',SG:'singapore',SY:'syria',TH:'thailand',VE:'venezuela',VN:'vietnam'
 },
 hard:{
  AF:'afghanistan',AO:'angola',AM:'armenia',AZ:'azerbaijan',BH:'bahrain',
  BY:'belarus',BG:'bulgaria',GE:'georgia',GH:'ghana',HU:'hungary',IS:'iceland',
  JM:'jamaica',JO:'jordan',KZ:'kazakhstan',KW:'kuwait',LB:'lebanon',MN:'mongolia',
  MM:'myanmar',NP:'nepal',OM:'oman',PA:'panama',RO:'romania',RS:'serbia',
  SK:'slovakia',LK:'sri_lanka',TN:'tunisia',UY:'uruguay',UZ:'uzbekistan',YE:'yemen'
 },
 insane:{
  AL:'albania',AD:'andorra',BT:'bhutan',BA:'bosnia_and_herzegovina',BW:'botswana',
  CY:'cyprus',SV:'el_salvador',EE:'estonia',GY:'guyana',HT:'haiti',KG:'kyrgyzstan',
  LV:'latvia',LI:'liechtenstein',LT:'lithuania',LU:'luxembourg',MT:'malta',
  MD:'moldova',MC:'monaco',ME:'montenegro',NI:'nicaragua',MK:'north_macedonia',
  PG:'papua_new_guinea',PY:'paraguay',SM:'san_marino',SI:'slovenia',
  TJ:'tajikistan',TM:'turkmenistan',VA:'vatican_city'
 }
}

export const flagGroups=Object.entries(countries).map(([tier,entries])=>
 Object.entries(entries).map(([code,slug])=>({code,slug,id:`flags/${tier}/flag_of_${slug}`})))

// Rows are game difficulty. Columns are flag tiers, both in E, M, H, I order.
const weights=[
 [50,25,15,10],
 [20,50,20,10],
 [10,20,50,20],
 [10,15,25,50]
]
export function flagTier(d,roll=rand(100)){
 return weights[d].findIndex(weight=>(roll-=weight)<0)
}

// Uses the device's offline locale data, with an English fallback for older WebViews.
export function countryNames(lang){
 const names=globalThis.Intl?.DisplayNames
 const full=names&&new names(lang,{type:'region',fallback:'none'})
 const short=names&&new names(lang,{type:'region',style:'short',fallback:'none'})
 return ({code,slug})=>(code==='PS'?short:full)?.of(code)
  ??slug.replaceAll('_',' ').replace(/\b[a-z]/g,c=>c.toUpperCase())
}

export function* flags({difficulty:d,lang}){
 const name=countryNames(lang)
 let lastFlag,lastLabel
 for(const valid of chances(d)){
  const pool=flagGroups[flagTier(d)]
  // Keep the same tier for decoys and avoid repeating either half of a prompt.
  const flag=pick(pool.filter(c=>c!==lastFlag&&c!==lastLabel))
  const label=valid?flag:pick(pool.filter(c=>c!==flag&&c!==lastLabel))
  lastFlag=flag
  lastLabel=label
  const html=`<div class="geo flagQuiz"><img class="flag" alt="" src="${picture(flag.id)}"><span dir="auto">${name(label)}</span></div>`
  yield {html,valid,bar:true,mirror:true,duration:timing.flags[d]}
 }
}
