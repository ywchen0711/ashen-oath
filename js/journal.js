// The journal: who you have met so far (each with a profile that grows as the story goes on), the story so far
// chapter by chapter, the world codex, and the scenes of each finished chapter to watch again. Only what has already
// happened is shown: profile and codex paragraphs carry the chapter after which they may be read (data/profiles.js,
// data/lore.js), so new chapters, people and entries are added there without touching this file.
import { CAST } from './data/cast.js';
import { CHAPTERS } from './data/story.js';
import { CLASSES } from './data/classes.js';
import { portrait } from './portraits.js';
import { PROFILES as P0 } from './data/profiles.js';
import { LORE as L0, LORE_CATS } from './data/lore.js';
import { LEGEND_PROFILES, LEGEND_LORE } from './data/legends/index.js';
// the main story's people and codex, and the legends'
const PROFILES = { ...P0, ...LEGEND_PROFILES }, LORE = { ...L0, ...LEGEND_LORE };

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// what each chapter was about, told without giving away what comes after it
export const SYNOPSIS = {
  p: '薩爾凡王國曆一一九七年晚春，在這個人人都對聖火發誓的國度，王都琉璃城的鐘樓已經七天沒有敲響。灰鴉傭兵團——從不立誓的團長黎恩、獵人米拉、鬥士巴爾特與老騎士歐文——為了五百金，接下討伐白石丘山賊「獨眼葛魯」的委託，攻下了丘頂的舊砦。他們在葛魯身上找到一封蓋著王家火漆的信：截下所有往北的信使，不得讓任何消息離開王都。隨後驛卒帶來國王艾德蒙三世駕崩、攝政王封閉城門的消息，還有紅狐鎮一份指名給灰鴉的五千金護衛委託；黎恩懷疑有人在找替死鬼，仍決定去看看。',
  c1: '紅狐鎮的斷尾狐旅店裡，披著斗篷的少女表明身分：她是王女艾希莉亞，親眼看見戴著攝政王戒指的手毒死了父王。她出五千金、先付一千，要一個不會對聖火發誓的人護送她北上，黎恩起初拒絕了。當夜，攝政王的刺客夜鴞帶人殺進旅店，灰鴉守著王女撐到了天亮。艾希莉亞說父王死前三天曾寫信給北境的瓦倫將軍，黎恩把這件事和葛魯身上的信連在一起，答應送她到北境——「不是發誓，是生意」。',
  c2: '北上途經櫻谷，稅吏長杜邦打著「服喪稅」的名義燒村，遊俠騎士卡蘭一個人擋在橋頭。灰鴉分頭保護村莊、趕去支援卡蘭，擊敗了杜邦；櫻谷教堂的修女葛蕾絲與卡蘭一同加入。當晚卡蘭提議結拜，黎恩坦言自己不對聖火發誓，卡蘭便改為「對彼此發誓」。黎恩、卡蘭與巴爾特在櫻樹下結為兄弟。',
  c3: '十年前大火燒毀的聖瓦倫汀修道院裡，盜墓賊「老鼠」一夥正在翻找一本值一萬金的書。灰鴉擊敗老鼠，找到躲在書庫深處的前王立書記官艾德溫，他帶著那本書加入。書是《灰燼編年史》：灰王原本只是一個想「熄滅聖火」的鐵匠，殘頁上只拼得出一句「凡對火立誓者，其心便不再屬於自己」。歐文注意到，這本書被封進禁書室的那一年，正是羅蘭被處死的那一年。',
  c4: '鐵橋鎮貼滿通緝囚號四六〇一的告示，扒手提姆摸走了巴爾特的錢袋，也說那個逃犯是好人。逃犯瓦爾帶著小女孩柯拉，被審判官卡洛斯封鎖在鎮裡，連幫助他的人也要一併處置。灰鴉護著兩人從東邊的鐵橋突圍，瓦爾與提姆加入。到了橋的另一端，瓦爾說起自己為了姊姊快餓死的孩子偷了一條麵包、刑期一路加到十九年、七年前才越獄，以及他對柯拉臨終的母親許下的承諾。',
  c5: '攝政王的告示比他們先到空谷砦：灰鴉成了「綁架王女、弒君共犯」，賞金一萬。先王的近衛蓋文追上艾希莉亞，發誓保護她到最後一刻，加入了灰鴉。鐵衛隊長布雷率軍包圍廢砦，灰鴉死守了八個回合，撐到入夜。夜裡歐文告訴黎恩：十年前羅蘭在大聖堂的立誓儀式上說了「我的心是我自己的」，第二天就以叛國罪被捕，而他自己立了誓，什麼也沒做。',
  c6: '大雨中的灰河渡口，審判官卡洛斯封鎖了去路，要帶王女回王都，把其他人「依法處置」。艾希莉亞當面質問：依的是那個毒死她父親的人定的法嗎？灰鴉冒雨過河，拿下東岸的碼頭，卡洛斯戰敗後策馬消失在雨裡。渡船上，瓦爾說卡洛斯不是壞人，只是把自己砌成了一面牆；船夫則傳來消息，黑犬傭兵團正在北境大橋等著他們。',
  c7: '黑犬傭兵團帶著攝政王三萬金的懸賞追到北境大橋，他們的騎兵比灰鴉快。歐文提議留下來守住橋頭，黎恩不准，全員邊打邊撤往對岸。最後一個人過橋時，歐文仍站在橋頭，喊出「我的心，是我自己的！」，砍斷鐵索，與追兵一同墜入灰河。那一夜，艾希莉亞向黎恩許下承諾——不是對聖火，是對他：要讓這個國家再也沒有人需要用死，來說那句話。',
  c8: '進入石牙要塞前，葛蕾絲在所有人面前坦白：她是教會派來的「眼睛」，每一次追兵都是因為她的信，前一晚她才撕了信、忍住了誓言的灼痛；黎恩必須決定她的去留。邊境指揮官瓦倫奉攝政王令緊閉城門，灰鴉護著艾希莉亞殺進要塞深處。先王寫給瓦倫的信終於交到艾希莉亞手上：先王拒絕了大主教奧蕾莉亞要他立「萬民之誓」的請求，並寫下「若吾不測，害吾者非止一人」。北方的路已被封住，一行人決定前往七港聯盟尋找盟友，還有那位神秘的「白面伯爵」。',
  c9: '越過邊境，一行人離開了攝政王的王國，來到沒有國王、只有商會的七港聯盟金錨港。碼頭的燈火被人熄滅，刺客趁夜來襲，一隊白衣騎士奉「伯爵」之命前來助陣；混戰中，白鴿劇團的吟遊詩人奧菲加入了灰鴉。戰後，戴著半張白面具的男人現身，自稱席恩：他說今晚要王女性命的是金錨港首富葛蘭，並邀請王女出席明晚與聯盟議員的晚宴。奧菲說，那個人身上有復仇劇的味道。',
  c10: '伯爵指點他們到白崖燈塔尋找天空騎士。海鷗騎士隊長瑟琳正與海盜紅鬍子對峙，她的妹妹、見習騎士菲兒卻被海盜抓上船當了人質。灰鴉守住岸邊、救出菲兒，擊敗了紅鬍子。瑟琳說海鷗騎士隸屬議會，但騎士有權選擇為誰舉起長槍——她與菲兒的槍，「暫時」屬於灰鴉。',
  c11: '白面伯爵的晚宴上，席恩把王女介紹給七港的議員，葛蘭和他天真的兒子莫里斯也在座。宴會過半，蒙面刺客破窗而入，連莫里斯也成了目標；伯爵中途消失，灰鴉守住宴會廳撐到了天亮。莫里斯認出刺客有一半是父親商會的護衛。伯爵回來後坦承，「目標包括葛蘭的兒子」是他放出的消息，好讓議員們親眼看見葛蘭的為人，黎恩怒斥他拿一個孩子當誘餌。',
  c12: '伯爵說臥鶴谷住著曾以三千兵擋住三十萬大軍的玄國隱士司徒鶴，劍客千夜卻擋在竹林裡：先生不見客。玄國的刺客也來追殺司徒鶴，灰鴉一邊與暗衛「影」等人交戰，艾希莉亞一邊三次登門拜訪。前兩次被拒，她每次都只說「明天再來」；第三次司徒鶴終於相見，提出東取七港之財、北結霜原之兵、中揭聖火之偽的方略，與千夜一同出山。',
  c13: '七港議會投票決定是否支持王女，葛蘭因涉及暗殺失去資格，最後一票落在繼承席位的莫里斯手上。葛蘭派私兵封鎖議會街，灰鴉替莫里斯一路清出通往議會大門的路。莫里斯投下支持票，四比三，七港聯盟站到了艾希莉亞這一邊；葛蘭當晚帶著船隊離開了金錨港。莫里斯說家已經沒有了，他想知道父親到底做了什麼，於是加入了灰鴉。',
  c14: '七港與薩爾凡交界的蘆葦澤，巡察使蛟奉攝政王令剿滅「草寇」，又以招安利誘首領雷克斯交出王女的消息。雷克斯拒絕了，灰鴉出手相助，擊敗了蛟；雷克斯、黑旋風鐵牛與浪子燕子加入。篝火旁，雷克斯坦言曾為了弟兄們的家人對招安動心，卻不肯用一個十七歲女孩的命去換。艾希莉亞承諾，奪回王國之後，要親自赦免蘆葦澤的每一個人。',
  c15: '來到黑礁監獄，白面伯爵說出自己的過去：十五年前，他是海軍上尉席恩·瓦雷，為了一封要交給艾德蒙王子的信，被葛蘭、霍克、莫德雷與貝爾特朗送進黑礁，不審不判關了十四年。獄中的老學者伊萊亞斯告訴他，信出自「灰燼會」——聖火是一座牢籠。灰鴉攻破監獄、擊敗典獄長莫洛，放出了四十七個囚犯，飛龍傭兵沃斯也被收買過來。伯爵撫著伊萊亞斯牢房牆上刻了五千多遍的四個名字，說：下一個名字，是葛蘭。',
  c16: '黑礁外海，葛蘭的船隊擋住了回薩爾凡的航道，船上的莫里斯親耳聽見父親承認偷了那封信。灰鴉越過跳板與海面突入，擊敗了葛蘭，他的旗艦沉入海中。莫里斯問伯爵接近他是否只是為了接近父親，伯爵承認了，卻說那些話是十五年前的席恩想對年輕人說的。四個名字少了一個，伯爵看起來一點都不高興。',
  c17: '回到霜原邊界——三十年前，王國不是靠刀劍、而是靠誓言征服了這片雪原——教會的朝聖隊正護送「聖女」北上，要部落首領們在聖火前立誓。聖騎士長卡修斯把灰鴉當成弒君者發動攻擊，灰鴉擊敗了他，白髮的聖女莉雅則隨他們離開。莉雅說大主教要她在十六歲時為全世界立「萬民之誓」，而她查到自己出生那夜聖火亮了三倍，是因為教會一次讓三百個人立了誓——她不是神的使者，只是被挑中的孤兒。艾希莉亞要她從今天開始，做她自己。',
  c18: '冰湖邊的營地，柯拉在夜裡被帶走，卡洛斯留下字條，要四六〇一日出時一個人到冰湖北岸。瓦爾想獨自赴約，黎恩說這是兄弟的請求，灰鴉一起前往。冰湖一戰後，審判官卡洛斯死在湖上，只留下一頂黑色的三角帽；柯拉平安回來，說那個叔叔一直待她很好。莉雅說破誓的火不是神的懲罰，而是聖火把剩下的心收了回去；司徒鶴說，聖火從不浪費任何一顆心。',
  c19: '霜原深處的霜狼族營地，族長赫洛夫記得三十年前王國用誓言奪走了他們的土地，而霜狼族只追隨強者。灰鴉接受試煉，擊敗了赫洛夫和他的戰士，包括他的女兒娜塔與兒子托爾。赫洛夫說讓他認輸的，是灰鴉打倒戰士之後伸手把他們扶起來的樣子；霜狼族決定追隨王女，娜塔與托爾加入。巫婆烏爾隨後現身：霜狼族的祖先是灰王最後的同伴，她要帶南方人去灰王的墓。',
  c20: '司徒鶴借北風燒了霍克將軍的糧草，三萬大軍只能從狹窄的狼牙峽撤退，灰鴉在峽谷設伏。霍克在合圍之前搶先衝出峽口，把後衛交給了女兒——王國最年輕的聖騎士阿黛兒。卡蘭奉命守住北口，司徒鶴事先告訴他，今天會有一個人從他面前經過，那個選擇只能由他自己做。灰鴉擊潰了後衛，但霍克逃走了，伯爵看起來卻像是鬆了一口氣。',
  c21: '烏爾婆婆帶他們走進霜原最北端冰層之下的灰王墓，壁畫上是《灰燼編年史》被燒掉的真相：三百年前，鐵匠艾許與教會的第一位大主教一起打造了能綁住誓言的火，後來大主教發現它也能綁住人心；艾許想熄滅它卻戰敗，被寫成了惡魔「灰王」。沒有心的影誓者追進墓室，灰鴉以光魔法擊破他們，壓制了最深處的祭壇，烏爾也加入了灰鴉。祭壇上寫著：當千人以不交給火的誓相連，火便無以為食。烏爾又說，影誓者都是被聖火吃掉了心的拒絕立誓者和破誓者——黎恩想起，他從沒見過父親的屍體。',
  c22: '回到薩爾凡，黎恩的故鄉灰石村駐紮著霍克將軍的殘軍；黎恩挖開父親那座無名墓前的雪，面對自己十年前埋下的空棺材。伯爵與霍克正面相對，伯爵當年的未婚妻、如今霍克的妻子瑪蒂娜，求他別在女兒面前殺她的父親。灰鴉擊敗了霍克，霍克將軍死在灰石村，瑪蒂娜對伯爵說她已經不認識他了。村裡的老喬說，十年前士兵帶走羅蘭時他還活著，而且是往大聖堂去的——黎恩決定，若父親已經不記得他，就去讓他想起來。',
  c23: '回到王都琉璃城，攝政王宣布三天後舉行「聖火大祭」，全城重新立誓；聖安德烈街的人們跟著學生恩佐，用桌椅門板築起了街壘。司徒鶴算定只要撐到天黑，就會有人打開西門。灰鴉與街壘後唱歌的人們一起擋住攝政王的軍隊與近衛將軍勒克萊；黃昏時，守了城門三十年的老兵布朗違背聖火之誓，打開西門讓王女進城，並加入了灰鴉。破誓的布朗沒有被燒死——烏爾說，幾百顆心連在一起，聖火就吃不下了。',
  c24: '聖火大祭前夜，白鴿劇團奉命入宮，演出奧菲連夜寫成的新戲《王的耳朵》：一位國王午睡時，被弟弟把毒藥倒進了耳朵裡。灰鴉避開近衛的視線，把奧菲送上舞台中央。戲演到國王問「莫德雷，為什麼？」時，攝政王當眾失態，艾希莉亞說出那正是父王的最後一句話；攝政王下令殺光所有人後逃出劇院，灰鴉突破了近衛的包圍。當夜，「攝政王毒殺先王」的消息傳遍了琉璃城的每一條街。',
  c25: '攝政王逃進王宮，大法官貝爾特朗下令全城戒嚴，就地審判所有「叛黨」。白面伯爵卻放火燒了大審判廳，要燒死貝爾特朗九歲的兒子愛德——十五年前燒掉那封信的人，就在裡面。灰鴉在伯爵的人與法院衛隊的混戰中護住愛德，擊敗了貝爾特朗，伯爵最後抱著愛德走出了火場。伯爵告訴黎恩，伊萊亞斯的牆上還刻著「羅蘭」——灰燼會在王國裡最後的聯絡人；剩下的最後一個名字，他交給殿下。',
  c26: '王宮的貴族們紛紛倒戈，攝政王莫德雷帶著最後的近衛和教會借給他的影誓者，退守王座之間。灰鴉攻入王座之間擊敗了莫德雷；他說是大主教告訴他，只要拒絕萬民之誓的兄長死了，王位就是他的——他以為自己在利用教會，原來被利用的是他。艾希莉亞沒有殺他。這時加冕的鐘聲響起，大主教奧蕾莉亞宣布明日正午要在大聖堂為王女加冕、全城向新王立誓；艾希莉亞決定前往大聖堂，不是為了加冕，而是為了熄滅那團火。',
  c27: '加冕前夜，七港的水手、霜狼族的戰士、蘆葦澤的好漢、黑礁的囚犯和聖安德烈街的人們，一千兩百人學會了灰王的歌；黎恩與艾希莉亞也不對聖火、而對彼此立了誓。正午，奧蕾莉亞在大聖堂前的廣場要萬民立下最後的誓言，莉雅當眾喊出「不要立誓」，大主教便派影誓騎士團把民眾押到聖火前。灰鴉護送三群民眾逃出廣場，一千兩百人唱起「我的心是我自己的」，失神的人們眼中重新亮起了光。大聖堂的門關上了，通往聖堂的橋上，站著一個臉頰帶疤的黑甲騎士——黎恩的父親。',
  c28: '大聖堂的護城河上，一座長長的石橋通往緊閉的聖堂之門，守在橋上的影誓騎士正是羅蘭。烏爾說他的心十年前就被吃掉了，黎恩仍堅持要走到父親面前。灰鴉突破影誓者的守備，壓制了聖堂之門。戰後，黎恩把父親的劍插在橋頭的石縫裡，決定把那團火熄掉，繼續往前走。',
  c29: '大聖堂內殿，曾是孤兒院院長的樞機卿塞維林在迴廊盡頭等著，稱莉雅為他做過最好的奇蹟；莉雅回答，她是莉雅。決戰前，伯爵看出黎恩打算自己帶著那一千兩百個誓言走進火的中心。灰鴉一層層攻上內殿，壓制了通往聖火的階梯。最後一道門後，大主教在等著；司徒鶴說火的周圍有四根「誓柱」，要先斷其根，再取其首。',
  c30: '聖火之間，四根刻滿名字的誓柱圍著白金色的火焰，大主教奧蕾莉亞說起她七歲那年，兩個國王為了一條河燒掉了她的村子，她想拿走所有人的心，讓所有人不再痛苦。黎恩回答：人心會燒掉村子，可是也只有人心，會在燒焦的村子裡把一個七歲的孩子抱出來。灰鴉打斷四根誓柱、擊敗了大主教，失去主人的聖火卻變得更加狂暴。在一千兩百人的歌聲中，聖火終於熄滅，正午的陽光透進了穹頂。',
  // the chapters of the Eighteen Legends (js/data/legends/)
  L1: '從空谷砦突圍的那一夜，灰鴉逃到了斷崖關——「鐵壁」博納二十年來一直守著的那道門。攝政王的鋼鐵兵團在「鋼鐵公爵」齊格率領下追到關前，要他們交出王女，否則就踏平牆後的村子。灰鴉與老守門人並肩守了一整天；歐文和博納原來是二十年前的舊識，而齊格，正是當年從這道門前騎馬逃走的那名守將。黃昏時鋼鐵兵團退了，博納看清一道門守不住一個王國，放下他守了二十年的崗位，加入了灰鴉。',
  L2: '離開臥鶴谷後，玄國皇帝的虎豹騎追上了司徒鶴：「白虎」霍嘯與「黑豹」豹姬奉命「帶不回來，就帶頭回來」，向皇帝告密的竟是攝政王莫德雷。十年前與司徒鶴一同以三千兵擋住三十萬大軍的老將唐鈞，翻山越嶺走了二十天前來報信，一個人守住了石橋。灰鴉在鶴鳴原上擊敗了豹姬；白虎究竟會不會回頭，取決於有沒有人對他說出那句話。戰後，唐鈞把寫著兩千六百個名字的布交給了司徒鶴。',
  L3: '七港議會投票的那一夜，葛蘭三十年的老友、金獅競技場的主人「金獅」雷歐送來請帖：不來，籠子裡的女獵人就會死。三千名觀眾面前，競技場的閘門落下，灰鴉成了今晚的角鬥士。他們打開了關著「千里眼」蘭朵的籠子，面對被債務綁住的冠軍「狂獅」巴洛，以及只答應打一場的「無影劍聖」宗月，最後擊敗了雷歐。雷歐的帳本上，記著六十多個被「白袍人」帶去聖火前「贖罪」、再也沒有回來的人。',
  L4: '黑礁一戰折斷了船桅，伯爵的船只能停在龍脊山下——沃斯長大的地方。攝政王出了十萬金，要「龍王」格拉姆的飛龍傭兵團把灰鴉沉進海裡；對格拉姆來說，合約就是他的聖火。司徒鶴從山上七盞燈的位置，認出了被關在巢穴裡的老師「星見」星衍。灰鴉攻上龍脊，救出了星衍，擊敗了龍王；格拉姆的養女「赤鱗」薇恩，也終於有機會聽見三年前灰河那一天的真相。',
  L5: '第十七章後的清晨，教會的聖翼騎士團來接回聖女莉雅。大主教派來的監督者「黑翼」莫爾嘉說，一個殉教的聖女，和活著的一樣明亮。騎士團長「白翼」艾蕾雅從雪地上的腳印看出，莉雅是自己走的；她的妹妹「銀翼」希爾妲，正等著立下成為正式騎士的誓言。風鳴崖上，天馬與灰鴉在三道崖口間交戰，灰鴉擊敗了莫爾嘉——而白翼與銀翼最後落在哪一邊，取決於莉雅和姊姊說出口的話。',
  L6: '前往王都的路上，齊格的鋼鐵兵團守著最後一座要塞鐵砧堡，堡裡關著三百個拒絕重新立誓、即將被押往大聖堂的村民。「戰歌」芙蕾雅帶著不肯下跪的人們在城外唱歌，與灰鴉一同攻城；戴著灰色半面盔的「灰燼騎士」艾修也闖了進來，對兩邊都舉起了劍，一心只找齊格。齊格曾在先王的寢宮門外站了一整夜，沒有進去——這一次，他沒有再退。灰鴉擊敗了鋼鐵公爵，放出了被關的村民；艾修留下的燒焦鐵徽，刻著鐵砧與火焰。',
};
const lineSpeakers = (lines) => (Array.isArray(lines) ? lines : []).filter((l) => Array.isArray(l) && l[0] !== '-').map((l) => String(l[0]).split('|')[0]);
const resolve = (x, S) => { try { return typeof x === 'function' ? x(S, { lost: [], flags: S.flags || {}, units: [] }) : x || []; } catch (e) { return []; } };

// a paragraph's 'when': known from the start ('start', or 'met' for a person once met), or after that chapter is finished
const CH_AT = Object.fromEntries(CHAPTERS.map((c, i) => [c.id, i]));
const open = (when, S) => when === 'start' || when === 'met' || (CH_AT[when] ?? 1e9) < S.ch;
const eventLines = (ch, S) => (ch.events || []).flatMap((e) => resolve(e.lines, S));
const unitIds = (ch) => [...(ch.units || []), ...(ch.reinforce || []).flatMap((r) => r.units || [])].map((d) => d.id).filter(Boolean);

export async function journal(ui, S, el) {
  const done = CHAPTERS.slice(0, S.ch + 1), finished = CHAPTERS.slice(0, S.ch);
  // everyone met: those in the army, the fallen, anyone who has spoken in a scene so far (the chapter under way:
  // its opening and the words before battle), and anyone who stood on a finished chapter's field
  const met = new Set([...S.army.map((u) => u.id), ...(S.dead || [])].filter(Boolean));
  for (const ch of done) {
    const fin = finished.includes(ch);
    const lines = [...resolve(ch.intro, S), ...resolve(ch.mapIntro, S), ...(fin ? [...resolve(ch.outro, S), ...eventLines(ch, S)] : [])];
    for (const id of [...lineSpeakers(lines), ...(fin ? unitIds(ch) : [])]) if (CAST[id]) met.add(id);
  }
  let tab = 'people';
  const panel = el('div', 'journal'); ui.root.appendChild(panel);
  return new Promise((resolveP) => {
    const close = () => { off(); panel.remove(); resolveP(); };
    const draw = () => {
      let body = '';
      if (tab === 'people') {
        const ids = Object.keys(CAST).filter((id) => met.has(id)), mine = ids.filter((id) => CAST[id].bases), others = ids.filter((id) => !CAST[id].bases);
        const card = (id) => { const c = CAST[id], u = S.army.find((x) => x.id === id), dead = (S.dead || []).includes(id);
          const prof = (PROFILES[id] || []).filter(([w]) => open(w, S)).map(([, t]) => `<p class="jp">${esc(t)}</p>`).join('');
          return `<div class="jc ${dead ? 'dead' : ''}" data-id="${id}"><i></i><div><b>${esc(c.name)}</b>${c.title ? `<small>${esc(c.title)}</small>` : ''}${u ? `<em>${esc(CLASSES[u.cls].name)} Lv${u.lv}</em>` : dead ? '<em class="gone">已離去</em>' : ''}<p>${esc(c.bio || '')}</p>${prof}</div></div>`; };
        body = `<h4>同伴 <small>${mine.length}</small></h4><div class="jgrid">${mine.map(card).join('')}</div>${others.length ? `<h4>相關人物 <small>${others.length}</small></h4><div class="jgrid">${others.map(card).join('')}</div>` : ''}`;
      } else if (tab === 'story') {
        // the chapter under way shows only its name: its recap would tell how it ends
        body = done.map((ch, i) => `<div class="js ${i === S.ch ? 'now' : ''}"><div class="jh"><b>${esc(ch.no)}</b> ${esc(ch.title)} <small>${esc(ch.sub || '')}</small>${i === S.ch ? '<em>進行中</em>' : ''}</div>${i < S.ch ? `<p>${esc(SYNOPSIS[ch.id] || '')}</p>` : ''}</div>`).join('');
      } else if (tab === 'lore') {
        // the world codex, by category; an entry shows once its first paragraph may be read
        body = LORE_CATS.map((cat) => {
          const items = Object.values(LORE).filter((e) => e.cat === cat.id).map((e) => ({ e, ps: e.entries.filter(([w]) => open(w, S)) })).filter((x) => x.ps.length);
          return items.length ? `<h4>${esc(cat.name)} <small>${items.length}</small></h4>${items.map(({ e, ps }) => `<div class="js"><div class="jh"><b>${esc(e.title)}</b></div>${ps.map(([, t]) => `<p>${esc(t)}</p>`).join('')}</div>`).join('')}` : '';
        }).join('') || '<p class="jnone">隨著旅程推進，這裡會記下這個世界的歷史、勢力與傳說。</p>';
      } else {
        body = finished.length ? finished.map((ch, i) => `<div class="jr"><span><b>${esc(ch.no)}</b> ${esc(ch.title)}</span><span class="sp"></span>${ch.intro ? `<button data-r="${i}" data-w="intro">開場</button>` : ''}${ch.mapIntro ? `<button data-r="${i}" data-w="mapIntro">戰前</button>` : ''}${ch.outro ? `<button data-r="${i}" data-w="outro">結局</button>` : ''}</div>`).join('') : '<p class="jnone">完成第一個章節之後，就能在這裡重看當時的對話。</p>';
      }
      panel.innerHTML = `<div class="jwin"><div class="jtop"><b>劇情與人物</b><span class="jtabs">${[['people', '人物介紹'], ['story', '劇情大綱'], ['lore', '世界百科'], ['replay', '重要對話']].map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</span><button class="sx">✕</button></div><div class="jbody">${body}</div></div>`;
      panel.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { tab = b.dataset.t; draw(); });
      panel.querySelector('.sx').onclick = close;
      panel.querySelectorAll('.jc').forEach((d) => { d.querySelector('i').appendChild(portrait(CAST[d.dataset.id].p, '平', 96)); });
      panel.querySelectorAll('[data-r]').forEach((b) => b.onclick = async () => { const ch = finished[+b.dataset.r]; panel.hidden = true; off(); await ui.say(resolve(ch[b.dataset.w], S), { bg: b.dataset.w === 'outro' ? ch.outroBg || ch.bg || 'black' : ch.bg || 'black' }); panel.hidden = false; off = keys(); });
    };
    const keys = () => ui.onKey((e) => { if (['Escape', 'KeyX', 'KeyJ'].includes(e.code)) close(); });
    let off = keys(); draw();
  });
}
