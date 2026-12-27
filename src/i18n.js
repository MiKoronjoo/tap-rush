import {translations} from './locales.js'
export const languages = {
 en: {
  title:'Tap Rush',logo:'./logo.svg',
  theme:'Theme',themes:{dark:'Dark',light:'Light',system:'System default'},
  outpaced:['Still buffering?','Wake up, sleepyhead!','Missed the train!','Taking a nap?','A beat too slow!','Blink and you miss it!'],
  dir:'ltr', name:'English', help:'How to play', language:'Language', sound:'Sound', close:'Close',
  players:'Players', player:'Player', difficulty:'Difficulty', levels:['Easy','Medium','Hard','Insane'],
  quick:'Quick Game', custom:'Custom Game', play:'Play Now', modes:'Game modes', all:'Select all', none:'Clear all',
  points:'Points per round', pointInfo:'Each round allows up to five extra attempts.', more:'More settings',
  modeCount:'Number of games',entire:'All',countInfo:'Randomly picked from your selection, without repeats.',
  about:'About',version:'Version',developer:'Developer',author:'MiKoronjoo',
  story:'Tap Rush was directly inspired by 4 Player Reactor, a game by Cool cherry trees. The original game hasn’t been updated in years and no longer runs on newer devices.',
  thanks:'Thank you, Cool cherry trees, especially for the creative idea of bringing friends together around a single screen.',
  fast:'Fast feedback', random:'Shuffle modes', adaptive:'Adaptive buttons', vibration:'Vibration',
  adaptiveInfo:'With a lead of 5 or more, the leader’s button shrinks and moves in a duel. With three players this applies only to Player 1. Taps beside it cost nothing.',
  loss:'Count mistakes toward round progress', skip:'Allow skipping modes', install:'Install Tap Rush',
  keys:'Keyboard controls', space:'Space', guide:[
   'Choose a player count and difficulty. Share one screen and find your colored button.',
   'Read the rule in the middle. Tap your button or press your key as soon as the rule is true.',
   'The first correct tap scores +1. A wrong tap costs 1 point. Highest score wins!',
   'Quick Game picks 10 different games. Each ends after 2 correct taps or 7 attempts. Custom Game lets you choose the games, rounds and points.'
  ],
  pause:'Pause', paused:'Paused', resume:'Resume', next:'Skip mode', home:'Main menu', replay:'Play again',
  round:'Round', ready:'Get ready', results:'Results', wins:'wins!', tie:'It’s a tie!', practice:'Practice complete', best:'Fastest tap', ms:'ms',
  positive:['Lightning fingers!','Too fast!','Nailed it!','On fire!','That was slick!','Speed demon!','Boom!','Did you time travel?'],
  negative:['Jumped the gun!','Whoops!','Finger slipped?','Plot twist!','Wait for it…','A little eager!','Nice try, ninja!','False alarm!'],
  colors:['Red','Blue','Green','Purple','Yellow','Orange','White','Pink'],
  prime:'# is prime',seconds:'seconds',
  games:{
   flash:['White Screen','Tap when the screen turns white!'],
   colors:['Color Names','Tap when the word matches its ink!'],
   items:['3 Items','Tap when three pictures are the same!'],
   math:['Equations','Tap when the statement is true!'],
   five:['5 Different','Tap when you see five different pictures!'],
   mouse:['Mouse Cheese','Tap if a path connects the mouse to the cheese!'],
   capitals:['World’s Capitals','Tap when the capital matches the country!'],
   flags:['World’s Flags','Tap when the flag matches the country!'],
   countdown:['Countdown','Tap when the countdown reaches zero!'],
   circle:['Find Circle','Tap when you spot the red circle!'],
   sad:['Sad Smiley','Tap when you spot a sad face!'],
   count:['Count Shapes','Tap when the shape counts match the rule!'],
   collision:['Colliding Shapes','Tap when the shapes touch!'],
   arrow:['Illusion · Arrow','Tap if the two shafts are equally long!'],
   tee:['Illusion · T','Tap if both bars are equally long!'],
   tracks:['Illusion · Tracks','Tap if the colored bars are equally long!'],
   pairs:['Pairs','Tap when the same picture appears in both rows!'],
   population:['Population','Is the population comparison correct?'],
   area:['Area','Is the area comparison correct?'],
   four:['4 Wins','Tap when four of one color line up!'],
   abc:['ABC','Are the letters in alphabetical order?'],
   line:['Tic-Tac-Toe','Tap when three Xs or Os form a line!'],
   positive:['Positive','Are there more pluses than minuses?'],
   animals:['Silhouettes · Animals','Tap when you see an animal!'],
   flying:['Silhouettes · Flying','Can anything here fly?'],
   manmade:['Silhouettes · Manmade','Is anything here made by humans?'],
   dice:['Dice','Do blue and green have equal totals?'],
   cars:['Cars · Find it','Tap when the vehicle on the right appears!'],
   fitting:['Fitting Ball','Will the ball fit without touching the wall?'],
   gift: ["Track the Gift","Tap if the gift is under the gold card!"]
  }
 },
 fa:{
  title:'ضربهٔ برق‌آسا',logo:'./logo-fa.svg',
  theme:'تم بازی',themes:{dark:'تیره',light:'روشن',system:'پیش‌فرض سیستم'},
  outpaced:['هنوز تو خوابی؟','جا موندی!','چایی‌ت سرد شد!','داشتی فکر می‌کردی؟','پلک زدی، پرید!','هنوز داری گرم می‌کنی؟'],
  dir:'rtl', name:'فارسی', help:'راهنمای بازی', language:'زبان', sound:'صدا', close:'بستن',
  players:'تعداد بازیکن‌ها', player:'بازیکن', difficulty:'درجه سختی', levels:['آسان','میانه‌رو','سخت','وحشیانه'],
  quick:'بازی سریع', custom:'بازی سفارشی', play:'شروع بازی', modes:'انتخاب بازی‌ها', all:'انتخاب همه', none:'حذف انتخاب‌ها',
  points:'امتیاز هر دور', pointInfo:'هر دور حداکثر پنج تلاش بیشتر از امتیاز هدف دارد.', more:'تنظیمات بیشتر',
  modeCount:'تعداد بازی‌ها',entire:'همه',countInfo:'بازی‌ها به‌صورت تصادفی و بدون تکرار از فهرست انتخابی برداشته می‌شوند.',
  about:'دربارهٔ بازی',version:'نسخه',developer:'توسعه‌دهنده',author:'می کُرُنجو',
  story:'برای ساخت «ضربهٔ برق‌آسا» مستقیماً از ایدهٔ بازی <bdi>4 Player Reactor</bdi>، ساختهٔ <bdi>Cool cherry trees</bdi>، الهام گرفتیم. بازی اصلی سال‌هاست به‌روزرسانی نشده و روی دستگاه‌های جدید اجرا نمی‌شود.',
  thanks:'از <bdi>Cool cherry trees</bdi> ممنونیم، به‌ویژه برای ایدهٔ خلاقانه‌ای که دوستان را دور یک صفحه جمع کرد.',
  fast:'بازخورد سریع', random:'ترتیب تصادفی بازی‌ها', adaptive:'دکمه‌های تطبیقی', vibration:'لرزش',
  adaptiveInfo:'در بازی دونفره، دکمهٔ بازیکن پیشتاز با ۵ امتیاز برتری کوچک و متحرک می‌شود. در بازی سه‌نفره این ویژگی فقط برای بازیکن اول است. ضربه به کناره‌ها جریمه ندارد.',
  loss:'حساب کردن خطاها برای پایان دور', skip:'امکان رد کردن بازی', install:'نصب ضربهٔ برق‌آسا',
  keys:'کلیدهای بازی', space:'Space', guide:[
   'تعداد بازیکن‌ها و سختی را انتخاب کنید. دور یک صفحه بنشینید و دکمهٔ رنگی خودتان را پیدا کنید.',
   'شرط وسط صفحه را بخوانید. به محض اینکه برقرار شد، روی دکمهٔ خودتان بزنید یا کلید مربوط به آن را فشار دهید.',
   'اولین ضربهٔ درست یک امتیاز دارد. با ضربهٔ اشتباه یک امتیاز از دست می‌دهید. بالاترین امتیاز برنده است!',
   'بازی سریع ۱۰ بازی متفاوت را تصادفی انتخاب می‌کند. هر دور با ۲ ضربهٔ درست یا ۷ تلاش تمام می‌شود. در بازی سفارشی می‌توانید نوع و تعداد بازی‌ها و امتیاز هر دور را انتخاب کنید.'
  ],
  pause:'مکث', paused:'توقف بازی', resume:'ادامه', next:'رد کردن این بازی', home:'منوی اصلی', replay:'دوباره بازی کنیم',
  round:'دور', ready:'آماده باش!', results:'نتیجه', wins:'برنده شد!', tie:'مساوی شد!', practice:'تمرین تمام شد', best:'سریع‌ترین واکنش', ms:'میلی‌ثانیه',
  positive:['چه دستی داری!','برق گرفتمون!','زدی تو خال!','چه کردی!','خودِ سرعتی!','دمت گرم!','ترکوندی!','از آینده اومدی؟'],
  negative:['چه عجله‌ای بود؟','دستت لیز خورد؟','چایی بریزم؟','یه کم صبر کن!','ای داد بیداد!','انگشتت شیطونی کرد!','این یکی رو ندیدیم!','الکی زدی؟'],
  colors:['قرمز','آبی','سبز','بنفش','زرد','نارنجی','سفید','صورتی'],
  prime:'# عدد اول است',seconds:'ثانیه',
  games:{
   flash:['صفحهٔ سفید','وقتی صفحه سفید شد بزن!'],
   colors:['اسم رنگ‌ها','وقتی رنگ نوشته با اسمش یکی بود بزن!'],
   items:['سه شکل یکسان','وقتی سه شکل یکسان دیدی بزن!'],
   math:['معادله‌ها','اگر عبارت ریاضی درست است بزن!'],
   five:['پنج شکل متفاوت','وقتی پنج شکل متفاوت دیدی بزن!'],
   mouse:['موش و پنیر','اگر مسیر موش به پنیر می‌رسد بزن!'],
   capitals:['پایتخت‌های جهان','اگر پایتخت کشور درست است بزن!'],
   flags:['پرچم‌های جهان','اگر پرچم کشور درست است بزن!'],
   countdown:['شمارش معکوس','هر موقع شمارنده به صفر رسید بزن!'],
   circle:['دایره را پیدا کن','وقتی دایرهٔ قرمز را دیدی بزن!'],
   sad:['صورت غمگین','وقتی صورت غمگین دیدی بزن!'],
   count:['شمارش شکل‌ها','اگر تعداد شکل‌ها با شرط می‌خواند بزن!'],
   collision:['برخورد شکل‌ها','وقتی دو شکل به هم رسیدند بزن!'],
   arrow:['خطای دید · پیکان','اگر دو خط بین نوک پیکان‌ها هم‌اندازه‌اند بزن!'],
   tee:['خطای دید · تی','اگر طول دو میله برابر است بزن!'],
   tracks:['خطای دید · ریل','اگر دو میلهٔ رنگی هم‌اندازه‌اند بزن!'],
   pairs:['جفت‌ها','اگر شکلی را در هر دو ردیف دیدی بزن!'],
   population:['جمعیت','مقایسهٔ جمعیت دو کشور درست است؟'],
   area:['مساحت','مقایسهٔ مساحت دو کشور درست است؟'],
   four:['چهار در ردیف','وقتی چهار مهرهٔ هم‌رنگ در یک خط دیدی بزن!'],
   abc:['الفبای انگلیسی','حروف انگلیسی به‌ترتیب هستند؟'],
   line:['دوز','اگر سه ضربدر یا سه دایره در یک خط دیدی بزن!'],
   positive:['مثبت','تعداد مثبت‌ها بیشتر از منفی‌هاست؟'],
   animals:['سایه‌ها · جانوران','وقتی یک جانور دیدی بزن!'],
   flying:['سایه‌ها · پرواز','چیزی می‌بینی که بتواند پرواز کند؟'],
   manmade:['سایه‌ها · ساختهٔ انسان','چیزی می‌بینی که آدم‌ها ساخته باشند؟'],
   dice:['تاس‌ها','جمع تاس‌های آبی و سبز برابر است؟'],
   cars:['ماشین‌ها · پیدایش کن','وقتی ماشین سمت راست را دیدی بزن!'],
   fitting:['عبور توپ','توپ بدون برخورد از شکاف رد می‌شود؟'],
   gift: ["ردیابی هدیه","اگه هدیه زیر کارت طلاییه، بزن!"]
  }
 },
 ...Object.fromEntries(Object.entries(translations).map(([id,t])=>[id,{logo:'./logo.svg',...t}]))
}
export const number = (n,locale) => n.toLocaleString(locale,{useGrouping:false})

export function deviceLanguage(){
 try{
  const primary=navigator.language?.trim().toLowerCase().split(/[-_]/)[0]
  if(Object.hasOwn(languages,primary))return primary
 }catch{
  // Some embedded browsers block reading the device locale.
 }
 return 'en'
}
