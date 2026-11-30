// The legends' scenes inside the main chapters: given the main chapters by id, adds lines, units and events to them.
const E = (cls, lv, x, y, items, o = {}) => ({ cls, lv, x, y, items, ...o });

export function extendChapters(byId) {
  // c9: the night they meet Orfe, the White Dove troupe's ballad of the eighteen legends; Bart has met one of them
  // already, at 斷崖關 (L1)
  byId.c9.outro.push(
    ['-', '夜深了。旅店的爐火邊，奧菲調好了魯特琴的弦。'],
    ['orfe', '笑', '既然要跟著各位走，總得先唱一首見面禮。白鴿劇團的招牌曲——《十八傳說》。'],
    ['-', '「白翼劃開晨光，黑翼吞下月亮；白虎踏雪不回頭，黑豹的爪印比夜還長——」'],
    ['-', '「鐵壁三天不倒，鋼鐵公爵的甲沒有縫；龍王坐在山脊上數金子，赤鱗的火比他的心更紅——」'],
    ['-', '「金獅的籠子關著千里眼，狂獅一百場不敗；無影的劍沒人見過，星見的老人只看天——」'],
    ['-', '「不倒的唐鈞守著舊誓，戰歌在城門下唱；銀翼還在找她的姊姊，夜鶯一開口，灰燼的騎士就在火的另一邊——」'],
    ['bart', '驚', '等等！「鐵壁三天不倒」——那不就是博納老爹嗎？！'],
    ['orfe', '驚', '你們見過「鐵壁」博納？那可是二十年前就寫進歌裡的人。'],
    ['bart', '喜', '何止見過！我們跟他一起守了斷崖關！'],
    ['orfe', '笑', '……那這首歌，以後得多寫一段了。'],
    ['ashelia', '平', '歌裡的十八個人，都還活著嗎？'],
    ['orfe', '平', '誰知道呢。傳說的好處是，你永遠不知道哪一段是真的。壞處是——有些傳說，會親自來找你。'],
    ['lian', '冷', '找我們做什麼？'],
    ['orfe', '平', '有的會為你們舉起長槍，有的會為了攝政王和教會的金子把你們撕碎。還有一些……要看是誰先開口，跟他們說上話。'],
    ['lian', '平', '……那就記住這首歌。哪天遇上了，至少知道站在對面的是誰。'],
  );
  // c29: the archbishop's own knife waits in the inner sanctum, singing
  const c29 = byId.c29;
  c29.mapIntro = [...(c29.mapIntro || []),
    ['orfe', '驚', '……聽見了嗎？迴廊深處，有人在唱歌。'],
    ['orfe', '冷', '《十八傳說》的最後一段——「夜鶯一開口」。大主教的刺客，就在這裡。'],
  ];
  c29.units.push(E('assassin', 14, 12, 7, ['killingEdge', 'silverSword'], { id: 'nightingale', name: '夜鶯', boss: 1, ai: 'guard:3', drop: 1, bonus: { hp: 8, spd: 3 },
    quote: (o) => o.id === 'orfe' ? [['nightingale', '冷', '……白鴿的詩人。你的歌裡，我只有一句。'], ['orfe', '決', '那一句，今天就唱完。']]
      : o.id === 'lia' ? [['nightingale', '冷', '聖女大人。大主教說，妳回來的時候，要完整。'], ['lia', '決', '我已經是完整的了。']]
        : [['nightingale', '冷', '♪……睡吧，火會替你記得……♪']],
    deathLines: [['nightingale', '痛', '……我一直……只唱別人的安魂曲……'], ['nightingale', '痛', '……原來……輪到自己的時候……這麼安靜……']] }));
}
