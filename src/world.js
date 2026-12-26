import { picture } from './pictures.js'
import { pick } from './random.js'
import {translations} from './locales.js'

// The supplied image names use their own codes (e.g. au is Austria, as is Australia).
export const places=[
 ['ir','Iran','Tehran','ایران','تهران'],
 ['fr','France','Paris','فرانسه','پاریس'],
 ['it','Italy','Rome','ایتالیا','رم'],
 ['ja','Japan','Tokyo','ژاپن','توکیو'],
 ['ch','China','Beijing','چین','پکن'],
 ['ru','Russia','Moscow','روسیه','مسکو'],
 ['uk','United Kingdom','London','بریتانیا','لندن'],
 ['gm','Germany','Berlin','آلمان','برلین'],
 ['sp','Spain','Madrid','اسپانیا','مادرید'],
 ['eg','Egypt','Cairo','مصر','قاهره'],
 ['in','India','New Delhi','هند','دهلی نو'],
 ['tu','Turkey','Ankara','ترکیه','آنکارا'],
 ['us','United States','Washington, D.C.','آمریکا','واشینگتن'],
 ['iz','Iraq','Baghdad','عراق','بغداد'],
 ['ca','Canada','Ottawa','کانادا','اتاوا'],
 ['gr','Greece','Athens','یونان','آتن'],
 ['ae','United Arab Emirates','Abu Dhabi','امارات','ابوظبی'],
 ['as','Australia','Canberra','استرالیا','کانبرا'],
 ['au','Austria','Vienna','اتریش','وین'],
 ['pl','Poland','Warsaw','لهستان','ورشو'],
 ['po','Portugal','Lisbon','پرتغال','لیسبون'],
 ['ks','South Korea','Seoul','کرهٔ جنوبی','سئول'],
 ['be','Belgium','Brussels','بلژیک','بروکسل'],
 ['ar','Argentina','Buenos Aires','آرژانتین','بوئنوس آیرس'],
 ['mx','Mexico','Mexico City','مکزیک','مکزیکوسیتی'],
 ['sw','Sweden','Stockholm','سوئد','استکهلم'],
 ['no','Norway','Oslo','نروژ','اسلو'],
 ['fi','Finland','Helsinki','فنلاند','هلسینکی'],
 ['da','Denmark','Copenhagen','دانمارک','کپنهاگ'],
 ['nl','Netherlands','Amsterdam','هلند','آمستردام'],
 ['ei','Ireland','Dublin','ایرلند','دوبلین'],
 ['nz','New Zealand','Wellington','نیوزیلند','ولینگتون'],
 ['ez','Czechia','Prague','چک','پراگ'],
 ['hu','Hungary','Budapest','مجارستان','بوداپست'],
 ['ic','Iceland','Reykjavík','ایسلند','ریکیاویک'],
 ['pe','Peru','Lima','پرو','لیما'],
 ['ci','Chile','Santiago','شیلی','سانتیاگو'],
 ['ku','Kuwait','Kuwait City','کویت','کویت'],
 ['hr','Croatia','Zagreb','کرواسی','زاگرب'],
 ['cu','Cuba','Havana','کوبا','هاوانا'],
 ['ro','Romania','Bucharest','رومانی','بخارست'],
 ['vm','Vietnam','Hanoi','ویتنام','هانوی'],
 ['bo','Belarus','Minsk','بلاروس','مینسک'],
 ['bu','Bulgaria','Sofia','بلغارستان','صوفیه'],
 ['et','Ethiopia','Addis Ababa','اتیوپی','آدیس آبابا'],
 ['lg','Latvia','Riga','لتونی','ریگا'],
 ['lo','Slovakia','Bratislava','اسلواکی','براتیسلاوا'],
 ['si','Slovenia','Ljubljana','اسلوونی','لیوبلیانا'],
 ['ri','Serbia','Belgrade','صربستان','بلگراد'],
 ['bk','Bosnia and Herzegovina','Sarajevo','بوسنی و هرزگوین','سارایوو'],
 ['ts','Tunisia','Tunis','تونس','تونس'],
 ['kn','North Korea','Pyongyang','کرهٔ شمالی','پیونگ‌یانگ'],
 ['gt','Guatemala','Guatemala City','گواتمالا','گواتمالاسیتی'],
 ['mk','North Macedonia','Skopje','مقدونیهٔ شمالی','اسکوپیه'],
 ['ha','Haiti','Port-au-Prince','هائیتی','پورتوپرنس'],
 ['pm','Panama','Panama City','پاناما','پاناماسیتی'],
 ['es','El Salvador','San Salvador','السالوادور','سان سالوادور']
]
export function placeName(place,lang,capital=false){
 const local=translations[lang]?.places[place[0]]
 return local?local[+capital]:place[(lang==='fa'?3:1)+Number(capital)]
}
export function worldPrompt(pool,flag,valid,lang,previous){
 const country=pick(pool.filter(p=>p!==previous))
 const other=valid?country:pick(pool.filter(p=>p!==country))
 const top=flag?`<img class="flag" alt="" src="${picture(other[0]+'flag')}">`:placeName(other,lang,true)
 return {country,other,html:`<div class="geo">${top}<span>${placeName(country,lang)}</span></div>`}
}
