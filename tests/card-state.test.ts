import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FIRST_CONTACT_ROLE_CODE,
  LEGACY_VARIABLE_SOURCE,
  USER_ROLE_CODE,
  createInitialCardState,
  getModuleState,
  isSmallPhoneState,
  loadCardState,
  onActiveCharacterChange,
  readLegacyVariables,
  saveCardState,
  setModuleState,
  type CardState,
} from '../src/core/card-state';
import {
  TAVERN_EVENT_NAMES,
  getActiveCharacter,
  getContext,
  getRequestHeadersSafe,
  getTavernEventSource,
  getTavernEvents,
  isTavernAvailable,
  onTavernEvent,
  persistCardExtension,
  type TavernCharacter,
  type TavernContext,
} from '../src/platform/tavern';

// ===== 真实角色卡 1-20.png 只读 fixture =====
// 提取自 E:\zm\xz\1-20.png 的 chara chunk（chara_card_v3，角色名「沐浴露」）。
// 仅包含允许迁移的旧内置素材：phone_data 与 phone_stickers（卡内 phone_sticker_library 与 phone_stickers 内容相同，测试里另行复制）。
// 不包含旧消息/聊天楼层；测试运行不依赖该 PNG 路径，也不访问网络。
const REAL_PHONE_DATA = {
   "user": {
    "id": "user",
    "name": "{{user}}",
    "nickname": "",
    "avatar": "https://files.catbox.moe/wd52xn.JPG",
    "email": "user@example.com",
    "bio": "",
    "state": "在线",
    "phoneBg": "https://files.catbox.moe/c3qnwf.jpg",
    "chatListBg": "https://files.catbox.moe/r08d2g.jpg",
    "font": "LXGW WenKai"
   },
   "characters": [
    {
     "id": "xmn",
     "name": "汐绵奈",
     "avatar": "https://files.catbox.moe/dztxrj.jpg",
     "nickname": "奈奈",
     "email": "xmn@example.com",
     "chatBg": "https://files.catbox.moe/r08d2g.jpg",
     "dynamicBg": "https://files.catbox.moe/r08d2g.jpg",
     "onlineStyle": "常用表情包"
    },
    {
     "id": "myl",
     "name": "沐遇露",
     "avatar": "https://files.catbox.moe/7rp4ec.png",
     "nickname": "林深见露",
     "email": "myl@example.com",
     "chatBg": "https://files.catbox.moe/r08d2g.jpg",
     "dynamicBg": "https://files.catbox.moe/r08d2g.jpg",
     "onlineStyle": "常用颜文字"
    },
    {
     "id": "hyy",
     "name": "胡月月",
     "avatar": "https://files.catbox.moe/bb87ne.png",
     "nickname": "みっげつ",
     "email": "hyy@example.com",
     "chatBg": "https://files.catbox.moe/r08d2g.jpg",
     "dynamicBg": "https://files.catbox.moe/r08d2g.jpg",
     "onlineStyle": "话多段落多，内容凌乱，表情包颜文字轰炸"
    },
    {
     "id": "jpp",
     "name": "橘泡泡",
     "avatar": "https://files.catbox.moe/005knm.jpg",
     "nickname": "柑橘味泡泡",
     "email": "jpp@example.com",
     "chatBg": "https://files.catbox.moe/r08d2g.jpg",
     "dynamicBg": "https://files.catbox.moe/r08d2g.jpg",
     "onlineStyle": "较文艺，高好感才逐渐开始使用表情包"
    }
   ],
   "randomAvatars": [
    "https://files.catbox.moe/arh2ub.JPG",
    "https://files.catbox.moe/7eb3q3.JPG",
    "https://files.catbox.moe/o5ana8.JPG",
    "https://files.catbox.moe/0ihdnf.JPG",
    "https://files.catbox.moe/8zru9e.JPG",
    "https://files.catbox.moe/n4uy3d.JPG"
   ],
   "backgrounds": [
    "https://files.catbox.moe/r08d2g.jpg",
    "https://files.catbox.moe/c3qnwf.jpg",
    "https://files.catbox.moe/hx3w9g.jpg",
    "https://files.catbox.moe/8ro986.jpg",
    "https://files.catbox.moe/frcl2b.jpg",
    "https://files.catbox.moe/90nlol.jpg",
    "https://files.catbox.moe/0vj486.jpg",
    "https://files.catbox.moe/nytecs.jpg",
    "https://files.catbox.moe/c6x295.jpg",
    "https://files.catbox.moe/3l9m1t.jpg",
    "https://files.catbox.moe/99nn6m.jpg",
    "https://files.catbox.moe/vb4v46.jpg",
    "https://files.catbox.moe/cjkuqo.jpg",
    "https://files.catbox.moe/c2hsr6.jpg"
   ],
   "music": [
    {
     "url": "https://files.catbox.moe/3420bl.mp3",
     "artist": "Cat & Calmell",
     "title": "dramatic"
    },
    {
     "url": "https://files.catbox.moe/743jsi.mp3",
     "artist": "8bite,Dyrox",
     "title": "frozen heart"
    },
    {
     "url": "https://files.catbox.moe/7dw7ap.mp3",
     "artist": "Cafuné",
     "title": "Tek It"
    },
    {
     "url": "https://files.catbox.moe/zx01oj.mp3",
     "artist": "FIFTY FIFTY",
     "title": "Cupid"
    },
    {
     "url": "https://files.catbox.moe/wv5h2s.mp3",
     "artist": "elijah woods",
     "title": "247, 365"
    },
    {
     "url": "https://files.catbox.moe/ms4bkd.mp3",
     "artist": "Johnny Stimson",
     "title": "Butterflies"
    },
    {
     "url": "https://files.catbox.moe/mwmsfs.mp3",
     "artist": "entoy,suru",
     "title": "Blue mood"
    },
    {
     "url": "https://files.catbox.moe/zipm4q.mp3",
     "artist": "Hayd",
     "title": "Head In The Clouds"
    },
    {
     "url": "https://files.catbox.moe/q85nld.mp3",
     "artist": "佐藤千亜妃",
     "title": "S.S.S"
    },
    {
     "url": "https://files.catbox.moe/77bcql.mp3",
     "artist": "Edo_Ame江户糖,草食考拉",
     "title": "クリームソーダとシャンデリア"
    },
    {
     "url": "https://files.catbox.moe/2z7gw8.mp3",
     "artist": "JVKE",
     "title": "golden hour"
    },
    {
     "url": "https://files.catbox.moe/t8a2t3.mp3",
     "artist": "當山みれい",
     "title": "^^"
    },
    {
     "url": "https://files.catbox.moe/78ewdt.mp3",
     "artist": "あれくん,『ユイカ』",
     "title": "あのね。"
    },
    {
     "url": "https://files.catbox.moe/iq4gp4.mp3",
     "artist": "宇多田ヒカル",
     "title": "One Last Kiss"
    },
    {
     "url": "https://files.catbox.moe/je7m32.mp3",
     "artist": "HYBS",
     "title": "Tip Toe"
    },
    {
     "url": "https://files.catbox.moe/42xbhu.mp3",
     "artist": "keshi",
     "title": "2 soon"
    },
    {
     "url": "https://files.catbox.moe/dyxukt.mp3",
     "artist": "ROSÉ",
     "title": "Gone"
    },
    {
     "url": "https://files.catbox.moe/1xd69s.mp3",
     "artist": "LANY",
     "title": "anything 4 u"
    },
    {
     "url": "https://files.catbox.moe/xvb9h2.mp3",
     "artist": "落日飞车,Michael Seyer",
     "title": "Jellyfish"
    },
    {
     "url": "https://files.catbox.moe/yvl6y4.mp3",
     "artist": "keshi",
     "title": "LIMBO"
    },
    {
     "url": "https://files.catbox.moe/8i9f9c.mp3",
     "artist": "MyGO!!!!!",
     "title": "春日影"
    },
    {
     "url": "https://files.catbox.moe/ms9sq7.mp3",
     "artist": "RADWIMPS",
     "title": "前前前世 (movie ver.)"
    },
    {
     "url": "https://files.catbox.moe/lq2yf0.mp3",
     "artist": "『ユイカ』",
     "title": "17さいのうた。"
    },
    {
     "url": "https://files.catbox.moe/2kafzb.mp3",
     "artist": "『ユイカ』",
     "title": "好きだから。"
    },
    {
     "url": "https://files.catbox.moe/2cin5o.mp3",
     "artist": "瀬名航,鎖那",
     "title": "ひとり旅"
    }
   ],
   "map": {
    "name": "清泽市",
    "districts": [
     {
      "position": 1,
      "name": "清泽市第二高级中学",
      "icon": "fa-map-marker-alt",
      "subLocations": []
     }
    ]
   },
   "groups": [
    {
     "id": "1772078278509",
     "name": "相亲相爱一家人",
     "avatar": "https://files.catbox.moe/arh2ub.JPG",
     "mainMembers": [
      "{{user}}",
      "汐绵奈"
     ],
     "otherMembers": "爸爸和妈妈",
     "description": "相亲相爱~",
     "chatBg": "https://files.catbox.moe/r08d2g.jpg"
    },
    {
     "id": "1772367184497",
     "name": "高二(3)班",
     "avatar": "https://files.catbox.moe/7eb3q3.JPG",
     "mainMembers": [
      "{{user}}",
      "沐遇露",
      "胡月月",
      "橘泡泡"
     ],
     "otherMembers": "3班的其他老师和同学",
     "description": "",
     "chatBg": "https://files.catbox.moe/r08d2g.jpg"
    }
   ],
   "fonts": [
    {
     "name": "linja waso",
     "url": "https://fontsapi.zeoseven.com/230/main/result.css"
    },
    {
     "name": "GenWanMin2 TC R",
     "url": "https://fontsapi.zeoseven.com/301/main/result.css"
    },
    {
     "name": "Fusion Pixel 12px M latin",
     "url": "https://fontsapi.zeoseven.com/570/main/result.css"
    },
    {
     "name": "KingHwaOldSong",
     "url": "https://fontsapi.zeoseven.com/309/main/result.css"
    },
    {
     "name": "LXGW WenKai",
     "url": "https://fontsapi.zeoseven.com/292/main/result.css"
    }
   ],
   "_exportMeta": {
    "version": "1.0",
    "exportedAt": 1772367227454,
    "source": "phone_settings_edit"
   }
  };

const REAL_STICKERS: Array<{ name: string; url: string }> = [
   {
    "name": "小猫撒花",
    "url": "https://files.catbox.moe/js4kpb.jpeg"
   },
   {
    "name": "委屈哭泣",
    "url": "https://files.catbox.moe/3bcjcg.gif"
   },
   {
    "name": "小猫好奇",
    "url": "https://files.catbox.moe/xky7kj.gif"
   },
   {
    "name": "睡着了",
    "url": "https://files.catbox.moe/65y8p2.gif"
   },
   {
    "name": "心碎哭泣",
    "url": "https://files.catbox.moe/unuqao.gif"
   },
   {
    "name": "小狗呆坐",
    "url": "https://files.catbox.moe/qmx674.gif"
   },
   {
    "name": "小狗主动套绳",
    "url": "https://files.catbox.moe/qa67b.gif"
   },
   {
    "name": "我会一直淋雨",
    "url": "https://files.catbox.moe/fpcw82.gif"
   },
   {
    "name": "小猫眨眼",
    "url": "https://files.catbox.moe/mwbohq.gif"
   },
   {
    "name": "开门是我",
    "url": "https://files.catbox.moe/n8b45y.gif"
   },
   {
    "name": "舔你",
    "url": "https://files.catbox.moe/k3rvzp.gif"
   },
   {
    "name": "委屈但不说",
    "url": "https://files.catbox.moe/j6xhgd.gif"
   },
   {
    "name": "跌倒了",
    "url": "https://files.catbox.moe/ojbum6.gif"
   },
   {
    "name": "震惊",
    "url": "https://files.catbox.moe/i6tnyl.gif"
   },
   {
    "name": "欢呼雀跃",
    "url": "https://files.catbox.moe/js4kpb.jpeg"
   },
   {
    "name": "小狗擦泪",
    "url": "https://files.catbox.moe/jm7csh.jpeg"
   },
   {
    "name": "和我结婚",
    "url": "https://files.catbox.moe/ukfh8f.jpeg"
   },
   {
    "name": "好吃",
    "url": "https://files.catbox.moe/vutu7h.jpeg"
   },
   {
    "name": "扁扁地走开",
    "url": "https://files.catbox.moe/8xxu5t.jpeg"
   },
   {
    "name": "孤单入眠",
    "url": "https://files.catbox.moe/kli03s.jpeg"
   },
   {
    "name": "小猫摇摆",
    "url": "https://files.catbox.moe/6ltvz4.gif"
   },
   {
    "name": "快接电话",
    "url": "https://files.catbox.moe/i2wm9r.jpeg"
   },
   {
    "name": "转圈圈",
    "url": "https://files.catbox.moe/tp2tjz.gif"
   },
   {
    "name": "在干嘛",
    "url": "https://files.catbox.moe/xs3k95.gif"
   },
   {
    "name": "委屈巴巴",
    "url": "https://files.catbox.moe/jv5z2n.gif"
   },
   {
    "name": "小猫尖叫",
    "url": "https://files.catbox.moe/e7l8v5.jpeg"
   },
   {
    "name": "把心撕碎",
    "url": "https://files.catbox.moe/hqiyoi.gif"
   },
   {
    "name": "警觉",
    "url": "https://files.catbox.moe/klo9ow.gif"
   },
   {
    "name": "送玫瑰",
    "url": "https://files.catbox.moe/aq9h0i.jpeg"
   },
   {
    "name": "小狗偏头",
    "url": "https://files.catbox.moe/eeuy10.gif"
   },
   {
    "name": "心虚",
    "url": "https://files.catbox.moe/emg4sq.gif"
   },
   {
    "name": "全都死光光",
    "url": "https://files.catbox.moe/9z1p3d.jpeg"
   },
   {
    "name": "记小本本",
    "url": "https://files.catbox.moe/h3n0pn.jpeg"
   },
   {
    "name": "对你眨眼",
    "url": "https://files.catbox.moe/w0mg2l.jpeg"
   },
   {
    "name": "莫名慌张",
    "url": "https://files.catbox.moe/n8r34l.jpeg"
   },
   {
    "name": "生气了",
    "url": "https://files.catbox.moe/yb8av3.jpeg"
   },
   {
    "name": "哭成泪人",
    "url": "https://files.catbox.moe/jlwt6c.gif"
   },
   {
    "name": "老实巴交",
    "url": "https://files.catbox.moe/bnaqpa.jpeg"
   },
   {
    "name": "战术发呆",
    "url": "https://files.catbox.moe/zbmdsp.jpeg"
   },
   {
    "name": "小狗玩水",
    "url": "https://files.catbox.moe/i3g5jx.gif"
   },
   {
    "name": "惊掉下巴",
    "url": "https://files.catbox.moe/sxkriu.gif"
   },
   {
    "name": "巡逻",
    "url": "https://files.catbox.moe/gwmadt.jpeg"
   },
   {
    "name": "想要",
    "url": "https://files.catbox.moe/lzmdlb.jpeg"
   },
   {
    "name": "气鼓鼓",
    "url": "https://files.catbox.moe/2ls2jr.jpeg"
   },
   {
    "name": "已老实",
    "url": "https://files.catbox.moe/ip8ujc.jpeg"
   },
   {
    "name": "小狗生气",
    "url": "https://files.catbox.moe/cwsjuf.jpeg"
   },
   {
    "name": "想不想我",
    "url": "https://files.catbox.moe/ar6yje.jpeg"
   },
   {
    "name": "崩溃想死",
    "url": "https://files.catbox.moe/l40mxw.jpeg"
   },
   {
    "name": "呆住",
    "url": "https://files.catbox.moe/kz8cz3.jpeg"
   },
   {
    "name": "大脑打铁",
    "url": "https://files.catbox.moe/4ok6uo.jpeg"
   },
   {
    "name": "大吃一惊",
    "url": "https://files.catbox.moe/kfhbud.jpeg"
   },
   {
    "name": "乱叫",
    "url": "https://files.catbox.moe/2371d7.jpeg"
   },
   {
    "name": "无法思考",
    "url": "https://files.catbox.moe/wqqdzk.jpeg"
   },
   {
    "name": "捏脸",
    "url": "https://files.catbox.moe/nirppb.jpeg"
   },
   {
    "name": "心动",
    "url": "https://files.catbox.moe/q44ax3.jpeg"
   },
   {
    "name": "刀",
    "url": "https://files.catbox.moe/ttavfy.jpeg"
   },
   {
    "name": "我来啦",
    "url": "https://files.catbox.moe/80mb6e.jpeg"
   },
   {
    "name": "降临",
    "url": "https://files.catbox.moe/5s1ks0.jpeg"
   },
   {
    "name": "抱着手机玩",
    "url": "https://files.catbox.moe/si3ckt.jpeg"
   },
   {
    "name": "问号",
    "url": "https://files.catbox.moe/isxybw.jpeg"
   },
   {
    "name": "盯",
    "url": "https://files.catbox.moe/wgc385.jpeg"
   },
   {
    "name": "冷汗",
    "url": "https://files.catbox.moe/3p3k7o.jpeg"
   },
   {
    "name": "可爱",
    "url": "https://files.catbox.moe/z8afo0.jpeg"
   },
   {
    "name": "应援",
    "url": "https://files.catbox.moe/ga9vvk.jpeg"
   },
   {
    "name": "啥",
    "url": "https://files.catbox.moe/irxbvu.jpeg"
   },
   {
    "name": "上吊",
    "url": "https://files.catbox.moe/mocrwm.jpeg"
   },
   {
    "name": "升天",
    "url": "https://files.catbox.moe/1tbx46.jpeg"
   },
   {
    "name": "停止思考",
    "url": "https://files.catbox.moe/x0hmpb.jpeg"
   },
   {
    "name": "要抱抱",
    "url": "https://files.catbox.moe/ptf315.jpeg"
   },
   {
    "name": "我没事",
    "url": "https://files.catbox.moe/7wpx0j.jpeg"
   },
   {
    "name": "阴郁",
    "url": "https://files.catbox.moe/wfsfqa.jpeg"
   },
   {
    "name": "缝缝补补",
    "url": "https://files.catbox.moe/as9prr.jpeg"
   },
   {
    "name": "懵",
    "url": "https://files.catbox.moe/aj1vkl.jpeg"
   },
   {
    "name": "贴贴",
    "url": "https://files.catbox.moe/trgowd.jpeg"
   },
   {
    "name": "出警",
    "url": "https://files.catbox.moe/3afxl7.jpeg"
   },
   {
    "name": "送花",
    "url": "https://files.catbox.moe/wfytdh.jpeg"
   },
   {
    "name": "死刑",
    "url": "https://files.catbox.moe/gh304s.jpeg"
   },
   {
    "name": "脸红",
    "url": "https://files.catbox.moe/5su7ib.gif"
   },
   {
    "name": "害羞",
    "url": "https://files.catbox.moe/p49e82.gif"
   },
   {
    "name": "激动咆哮",
    "url": "https://files.catbox.moe/yr27px.gif"
   },
   {
    "name": "左右摇摆",
    "url": "https://files.catbox.moe/50595y.gif"
   },
   {
    "name": "活力四射",
    "url": "https://files.catbox.moe/yyn4ei.jpg"
   },
   {
    "name": "保护",
    "url": "https://files.catbox.moe/lulrbg.gif"
   },
   {
    "name": "尴尬吐舌",
    "url": "https://files.catbox.moe/lulrbg.gif"
   },
   {
    "name": "收拾离开",
    "url": "https://files.catbox.moe/lli1cv.gif"
   },
   {
    "name": "疯狂心动",
    "url": "https://files.catbox.moe/kp46ma.gif"
   },
   {
    "name": "开心到转圈圈",
    "url": "https://files.catbox.moe/9gck9y.gif"
   },
   {
    "name": "是不是有别人了",
    "url": "https://files.catbox.moe/v0ivql.gif"
   },
   {
    "name": "哭到颤抖",
    "url": "https://files.catbox.moe/149w27.gif"
   },
   {
    "name": "奔向宝宝",
    "url": "https://files.catbox.moe/4xftts.jpeg"
   },
   {
    "name": "绝交吧",
    "url": "https://files.catbox.moe/9m8r9n.jpeg"
   },
   {
    "name": "宝宝没想我",
    "url": "https://files.catbox.moe/czxnj0.jpeg"
   },
   {
    "name": "抱住蹭蹭",
    "url": "https://files.catbox.moe/u0mnv0.gif"
   },
   {
    "name": "做鬼脸",
    "url": "https://files.catbox.moe/a05ch7.gif"
   },
   {
    "name": "跟着音乐摇摆",
    "url": "https://files.catbox.moe/t6v7wy.gif"
   },
   {
    "name": "彻底心碎",
    "url": "https://files.catbox.moe/vryih1.gif"
   },
   {
    "name": "不明所以",
    "url": "https://files.catbox.moe/e9ad7m.gif"
   },
   {
    "name": "不想我就记下来",
    "url": "https://files.catbox.moe/lfiofg.jpeg"
   },
   {
    "name": "失魂落魄",
    "url": "https://files.catbox.moe/uywru4.gif"
   },
   {
    "name": "好喜欢我的宝宝",
    "url": "https://files.catbox.moe/zqwmxf.jpeg"
   },
   {
    "name": "生气死了",
    "url": "https://files.catbox.moe/hsc3rv.gif"
   },
   {
    "name": "独自落泪",
    "url": "https://files.catbox.moe/60m9mz.gif"
   },
   {
    "name": "一直黏在一起",
    "url": "https://files.catbox.moe/di0wiz.gif"
   },
   {
    "name": "我没事_2",
    "url": "https://files.catbox.moe/e29g2s.jpeg"
   },
   {
    "name": "不再抑郁",
    "url": "https://files.catbox.moe/ei0y9c.jpeg"
   },
   {
    "name": "睡不着",
    "url": "https://files.catbox.moe/q8gjo1.gif"
   },
   {
    "name": "快速溜走",
    "url": "https://files.catbox.moe/rsxpq9.gif"
   },
   {
    "name": "得意忘形",
    "url": "https://files.catbox.moe/kv2ubl.gif"
   },
   {
    "name": "可怜兮兮",
    "url": "https://files.catbox.moe/fyrnta.gif"
   },
   {
    "name": "打你",
    "url": "https://files.catbox.moe/rf7g7e.gif"
   },
   {
    "name": "嚣张",
    "url": "https://files.catbox.moe/hmdqt7.jpeg"
   },
   {
    "name": "面红耳赤",
    "url": "https://files.catbox.moe/uc3bpf.gif"
   },
   {
    "name": "埋脸哭",
    "url": "https://files.catbox.moe/l2821c.gif"
   },
   {
    "name": "走开走开",
    "url": "https://files.catbox.moe/hnl3yj.gif"
   },
   {
    "name": "红温了",
    "url": "https://files.catbox.moe/0kayvn.jpeg"
   },
   {
    "name": "流口水",
    "url": "https://files.catbox.moe/2e85p2.gif"
   },
   {
    "name": "互不理睬",
    "url": "https://files.catbox.moe/dxfgse.gif"
   },
   {
    "name": "狂摇头",
    "url": "https://files.catbox.moe/ir62vg.gif"
   },
   {
    "name": "好好吃",
    "url": "https://files.catbox.moe/p10mmg.gif"
   },
   {
    "name": "打瞌睡",
    "url": "https://files.catbox.moe/x6jetu.gif"
   },
   {
    "name": "钱都给你",
    "url": "https://files.catbox.moe/3mwh7f.gif"
   },
   {
    "name": "小丑耍杂耍",
    "url": "https://files.catbox.moe/g20uxy.gif"
   },
   {
    "name": "傻乐",
    "url": "https://files.catbox.moe/0dbp6y.jpeg"
   },
   {
    "name": "你这人好奇怪",
    "url": "https://files.catbox.moe/e4hvp3.gif"
   },
   {
    "name": "思考中",
    "url": "https://files.catbox.moe/t9mwfh.jpeg"
   },
   {
    "name": "小狗歪头",
    "url": "https://files.catbox.moe/pp0whr.gif"
   },
   {
    "name": "乖乖等待",
    "url": "https://files.catbox.moe/nfp49y.gif"
   },
   {
    "name": "生气不语",
    "url": "https://files.catbox.moe/3ckb8d.jpeg"
   },
   {
    "name": "气到不行",
    "url": "https://files.catbox.moe/ct45xc.gif"
   },
   {
    "name": "捏碎",
    "url": "https://files.catbox.moe/bsgwmk.gif"
   },
   {
    "name": "哄我",
    "url": "https://files.catbox.moe/atuwe8.jpeg"
   },
   {
    "name": "快哄我",
    "url": "https://files.catbox.moe/fxg0gz.gif"
   },
   {
    "name": "气到我了",
    "url": "https://files.catbox.moe/tw7lzl.jpeg"
   },
   {
    "name": "火冒三丈",
    "url": "https://files.catbox.moe/bafz6c.gif"
   },
   {
    "name": "掀桌",
    "url": "https://files.catbox.moe/ipmucn.gif"
   },
   {
    "name": "龙怒",
    "url": "https://files.catbox.moe/5ojelf.jpeg"
   },
   {
    "name": "发火了",
    "url": "https://files.catbox.moe/5kuo0o.gif"
   },
   {
    "name": "你少看扁我",
    "url": "https://files.catbox.moe/k90z1n.jpeg"
   },
   {
    "name": "这个世界有问题",
    "url": "https://files.catbox.moe/wdv1p9.jpeg"
   },
   {
    "name": "我讨厌你",
    "url": "https://files.catbox.moe/943acw.jpeg"
   },
   {
    "name": "狂蹭",
    "url": "https://files.catbox.moe/2x3d8w.gif"
   },
   {
    "name": "冷汗直流",
    "url": "https://files.catbox.moe/zurf8e.jpeg"
   },
   {
    "name": "我才不哭",
    "url": "https://files.catbox.moe/5ron91.jpeg"
   },
   {
    "name": "到处看看",
    "url": "https://files.catbox.moe/9bx4tx.jpeg"
   },
   {
    "name": "在干嘛_2",
    "url": "https://files.catbox.moe/y5pmur.jpeg"
   },
   {
    "name": "kiss一下",
    "url": "https://files.catbox.moe/m2qwf0.jpeg"
   },
   {
    "name": "我装的",
    "url": "https://files.catbox.moe/jtuxg5.jpeg"
   },
   {
    "name": "怒怒",
    "url": "https://files.catbox.moe/sq58nx.jpeg"
   },
   {
    "name": "哼！",
    "url": "https://files.catbox.moe/snbuvc.jpeg"
   },
   {
    "name": "哦？",
    "url": "https://files.catbox.moe/orw8xz.jpeg"
   },
   {
    "name": "没关系",
    "url": "https://files.catbox.moe/espgmb.jpeg"
   },
   {
    "name": "气得要死",
    "url": "https://files.catbox.moe/kw1pu1.jpeg"
   },
   {
    "name": "送你花花",
    "url": "https://files.catbox.moe/m5wiys.jpeg"
   },
   {
    "name": "你在干嘛",
    "url": "https://files.catbox.moe/1hngar.jpeg"
   },
   {
    "name": "哭哭",
    "url": "https://files.catbox.moe/ws1m8r.jpeg"
   },
   {
    "name": "想拉屎",
    "url": "https://files.catbox.moe/jlvon3.jpeg"
   },
   {
    "name": "宝生气",
    "url": "https://files.catbox.moe/rvwu19.jpeg"
   },
   {
    "name": "宝宝开门是我",
    "url": "https://files.catbox.moe/rkbu7k.jpeg"
   },
   {
    "name": "滚",
    "url": "https://files.catbox.moe/hcilav.jpeg"
   },
   {
    "name": "生气气",
    "url": "https://files.catbox.moe/rabox8.jpeg"
   },
   {
    "name": "在学了",
    "url": "https://files.catbox.moe/3q002r.jpeg"
   },
   {
    "name": "怎么回事",
    "url": "https://files.catbox.moe/iypdat.jpeg"
   },
   {
    "name": "我很想你",
    "url": "https://files.catbox.moe/2np5s0.jpeg"
   },
   {
    "name": "等待回复",
    "url": "https://files.catbox.moe/z8215g.jpeg"
   },
   {
    "name": "心动信息",
    "url": "https://files.catbox.moe/ukoode.jpeg"
   },
   {
    "name": "揉揉脸",
    "url": "https://files.catbox.moe/3ieo1z.jpeg"
   },
   {
    "name": "我好想你呀",
    "url": "https://files.catbox.moe/sbowkb.jpeg"
   },
   {
    "name": "悄悄想你",
    "url": "https://files.catbox.moe/zrzqaz.jpeg"
   },
   {
    "name": "家里就交给我吧",
    "url": "https://files.catbox.moe/obndh9.jpeg"
   },
   {
    "name": "嘬嘬",
    "url": "https://files.catbox.moe/xtl8ji.jpeg"
   },
   {
    "name": "摸肚子",
    "url": "https://files.catbox.moe/8kuxyq.jpeg"
   },
   {
    "name": "摸摸头",
    "url": "https://files.catbox.moe/2ay3nv.jpeg"
   },
   {
    "name": "骄傲",
    "url": "https://files.catbox.moe/2kcrby.jpeg"
   },
   {
    "name": "我要闹了",
    "url": "https://files.catbox.moe/8vo7w6.jpeg"
   },
   {
    "name": "马上来",
    "url": "https://files.catbox.moe/z1kh7c.jpeg"
   },
   {
    "name": "震惊疑问",
    "url": "https://files.catbox.moe/023udf.jpeg"
   },
   {
    "name": "呆滞",
    "url": "https://files.catbox.moe/jz3yjx.jpeg"
   },
   {
    "name": "无语",
    "url": "https://files.catbox.moe/osy8cj.jpeg"
   },
   {
    "name": "困了",
    "url": "https://files.catbox.moe/mslwpn.jpeg"
   },
   {
    "name": "惊吓",
    "url": "https://files.catbox.moe/vq6rfl.jpeg"
   },
   {
    "name": "迷茫",
    "url": "https://files.catbox.moe/4vu47v.jpeg"
   },
   {
    "name": "太开心了",
    "url": "https://files.catbox.moe/5ekfqq.jpeg"
   },
   {
    "name": "别看我",
    "url": "https://files.catbox.moe/o85ihe.jpeg"
   },
   {
    "name": "OK",
    "url": "https://files.catbox.moe/z5uk1x.jpeg"
   },
   {
    "name": "好",
    "url": "https://files.catbox.moe/xvvbzu.jpeg"
   },
   {
    "name": "黑脸",
    "url": "https://files.catbox.moe/s9nj7c.jpeg"
   },
   {
    "name": "色诱",
    "url": "https://files.catbox.moe/g6n1ih.jpeg"
   },
   {
    "name": "打招呼",
    "url": "https://files.catbox.moe/klju8f.jpeg"
   },
   {
    "name": "嘻嘻",
    "url": "https://files.catbox.moe/tlr86z.jpeg"
   },
   {
    "name": "判决死刑",
    "url": "https://files.catbox.moe/kmngu2.jpeg"
   },
   {
    "name": "与你贴贴",
    "url": "https://files.catbox.moe/hgqp7m.jpeg"
   },
   {
    "name": "带花去见宝宝",
    "url": "https://files.catbox.moe/vttaf9.jpeg"
   },
   {
    "name": "想你到哭",
    "url": "https://files.catbox.moe/jz9sw3.jpeg"
   },
   {
    "name": "警惕",
    "url": "https://files.catbox.moe/7ufxvj.jpeg"
   },
   {
    "name": "不理你了",
    "url": "https://files.catbox.moe/m9uye6.jpeg"
   },
   {
    "name": "挺无语的",
    "url": "https://files.catbox.moe/6b8fsu.jpeg"
   },
   {
    "name": "痛苦摆烂",
    "url": "https://files.catbox.moe/tx58j7.gif"
   },
   {
    "name": "安详闭眼",
    "url": "https://files.catbox.moe/qkm36q.jpeg"
   },
   {
    "name": "点点头",
    "url": "https://files.catbox.moe/d5g7o9.gif"
   },
   {
    "name": "可爱歪头",
    "url": "https://files.catbox.moe/ro3rbc.gif"
   },
   {
    "name": "失落",
    "url": "https://files.catbox.moe/tgjxjw.gif"
   },
   {
    "name": "不知道",
    "url": "https://files.catbox.moe/4uc50x.gif"
   },
   {
    "name": "等待回复_2",
    "url": "https://files.catbox.moe/q63nfd.gif"
   },
   {
    "name": "永远爱你",
    "url": "https://files.catbox.moe/51jw25.jpeg"
   },
   {
    "name": "靠得很近看",
    "url": "https://files.catbox.moe/ig3hoz.gif"
   },
   {
    "name": "猫猫无辜脸",
    "url": "https://files.catbox.moe/wgead8.gif"
   },
   {
    "name": "献上花",
    "url": "https://files.catbox.moe/d9v19v.jpeg"
   },
   {
    "name": "我会一直盯着你",
    "url": "https://files.catbox.moe/ldqj4q.png"
   },
   {
    "name": "接住",
    "url": "https://files.catbox.moe/d23lh8.gif"
   },
   {
    "name": "紧紧盯",
    "url": "https://files.catbox.moe/ihqa29.png"
   },
   {
    "name": "哭哭小狗",
    "url": "https://files.catbox.moe/trbenv.gif"
   },
   {
    "name": "嘬一大口",
    "url": "https://files.catbox.moe/b94amf.gif"
   },
   {
    "name": "乖巧小猫",
    "url": "https://files.catbox.moe/d1g8hn.gif"
   },
   {
    "name": "蹭蹭蹭",
    "url": "https://files.catbox.moe/qz8230.gif"
   },
   {
    "name": "亲亲",
    "url": "https://files.catbox.moe/l7cpd2.jpeg"
   },
   {
    "name": "泫然欲泣",
    "url": "https://files.catbox.moe/q46fv4.jpeg"
   },
   {
    "name": "抱着手机兴奋",
    "url": "https://files.catbox.moe/3kevx3.jpeg"
   },
   {
    "name": "赠你鲜花",
    "url": "https://files.catbox.moe/38zxz6.jpeg"
   },
   {
    "name": "眼冒爱心",
    "url": "https://files.catbox.moe/rxe26m.jpeg"
   },
   {
    "name": "接住啦",
    "url": "https://files.catbox.moe/gsn3vp.jpeg"
   },
   {
    "name": "害羞心动",
    "url": "https://files.catbox.moe/b6o0z0.jpeg"
   },
   {
    "name": "心动到不行",
    "url": "https://files.catbox.moe/texmzf.jpeg"
   },
   {
    "name": "我死了",
    "url": "https://files.catbox.moe/x8syam.jpeg"
   },
   {
    "name": "挺无语的_2",
    "url": "https://files.catbox.moe/1vyeto.jpeg"
   },
   {
    "name": "嫌弃脸",
    "url": "https://files.catbox.moe/u0fklh.jpeg"
   },
   {
    "name": "狂蹭怀里",
    "url": "https://files.catbox.moe/a9eflk.jpeg"
   },
   {
    "name": "wink眨眼",
    "url": "https://files.catbox.moe/05vzg1.jpeg"
   },
   {
    "name": "抱抱",
    "url": "https://files.catbox.moe/o6bg6b.jpeg"
   },
   {
    "name": "宝贝我来啦",
    "url": "https://files.catbox.moe/zhvszp.jpeg"
   },
   {
    "name": "心动信号",
    "url": "https://files.catbox.moe/19k3to.jpeg"
   },
   {
    "name": "卖萌",
    "url": "https://files.catbox.moe/pkdfjo.jpeg"
   },
   {
    "name": "被可爱到",
    "url": "https://files.catbox.moe/w7truh.jpeg"
   },
   {
    "name": "你太可爱了",
    "url": "https://files.catbox.moe/9lfjlu.jpeg"
   },
   {
    "name": "开门查岗",
    "url": "https://files.catbox.moe/r26s3i.jpeg"
   },
   {
    "name": "你是坏东西",
    "url": "https://files.catbox.moe/7twkez.jpeg"
   },
   {
    "name": "被摸头",
    "url": "https://files.catbox.moe/hxj63t.jpeg"
   },
   {
    "name": "舔舔",
    "url": "https://files.catbox.moe/sm6ja2.jpeg"
   },
   {
    "name": "撒娇卖萌",
    "url": "https://files.catbox.moe/o5re2t.jpeg"
   },
   {
    "name": "缩成一团哭",
    "url": "https://files.catbox.moe/go345o.jpeg"
   },
   {
    "name": "没事吧",
    "url": "https://files.catbox.moe/m5jt11.jpeg"
   },
   {
    "name": "陪陪我嘛",
    "url": "https://files.catbox.moe/i91ww7.jpeg"
   },
   {
    "name": "等不到消息哭哭",
    "url": "https://files.catbox.moe/0a64r3.jpeg"
   },
   {
    "name": "吃醋了",
    "url": "https://files.catbox.moe/ajl3yd.jpeg"
   },
   {
    "name": "没人疼爱",
    "url": "https://files.catbox.moe/jdhb1n.jpeg"
   },
   {
    "name": "你就继续不理我吧",
    "url": "https://files.catbox.moe/r57sc0.jpeg"
   }
  ];

type Listener = (...args: any[]) => void;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** 真实卡旧变量的只读副本（挂在 character.data.extensions.tavern_helper.variables）。 */
function realLegacyVariables(): Record<string, unknown> {
  return {
    phone_data: clone(REAL_PHONE_DATA),
    phone_stickers: clone(REAL_STICKERS),
    phone_sticker_library: clone(REAL_STICKERS),
  };
}

/** 按真实卡结构构造 live 角色对象：旧素材在 tavern_helper.variables，另有不该被碰的旧脚本/正则。 */
function legacyCharacter(avatar = '沐浴露.png', name = '沐浴露'): TavernCharacter {
  return {
    avatar,
    name,
    data: {
      extensions: {
        tavern_helper: {
          variables: realLegacyVariables(),
          scripts: [{ name: '旧脚本-不应被读取或修改' }],
        },
        regex_scripts: [{ id: 'old-regex-不应被读取或修改' }],
      },
    },
  };
}

function createFakeEventSource() {
  const listeners = new Map<string, Set<Listener>>();
  return {
    listeners,
    on(event: string, listener: Listener) {
      const set = listeners.get(event) ?? new Set<Listener>();
      set.add(listener);
      listeners.set(event, set);
    },
    removeListener(event: string, listener: Listener) {
      listeners.get(event)?.delete(listener);
    },
    async emit(event: string, ...args: any[]) {
      for (const listener of [...(listeners.get(event) ?? [])]) {
        await listener(...args);
      }
    },
    count(event: string) {
      return listeners.get(event)?.size ?? 0;
    },
  };
}

/** 安装一个模拟的 SillyTavern 全局：SillyTavern.getContext() 返回 live context。 */
function installTavern(options: {
  characters?: TavernCharacter[];
  characterId?: number | string | null;
} = {}) {
  const emitter = createFakeEventSource();
  const getHeaders = vi.fn(() => ({
    'Content-Type': 'application/json',
    'X-CSRF-Token': 'csrf-test-token',
  }));
  const context: TavernContext = {
    characters: options.characters ?? [],
    characterId: options.characterId,
    eventSource: emitter,
    eventTypes: {
      CHAT_CHANGED: 'chat_id_changed',
      CHARACTER_EDITED: 'character_edited',
      CHARACTER_DELETED: 'characterDeleted',
      CHARACTER_RENAMED: 'character_renamed',
    },
    getRequestHeaders: getHeaders,
  };
  vi.stubGlobal('SillyTavern', { getContext: () => context });
  return { context, emitter, getHeaders };
}

function okResponse() {
  return {
    ok: true,
    status: 200,
    statusText: 'OK',
    text: async () => '',
  };
}

function errorResponse(status = 400, statusText = 'Bad Request', body: unknown = {}) {
  return {
    ok: false,
    status,
    statusText,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

// ---------------------------------------------------------------------------
// 1. 首次迁移：只用旧素材，不迁旧消息
// ---------------------------------------------------------------------------

describe('createInitialCardState：空卡安全默认', () => {
  it('没有角色 / 没有 data 时返回完整空状态，不抛错', () => {
    const expectedEmpty = {
      schemaVersion: 1,
      profile: {
        user: {
          id: 'user',
          name: '{{user}}',
          nickname: '',
          avatar: '',
          email: '',
          bio: '',
          state: '',
          phoneBg: '',
          chatListBg: '',
          font: '',
          roleCode: 0,
        },
        contacts: [],
        groups: [],
      },
      assets: {
        backgrounds: [],
        randomAvatars: [],
        music: [],
        fonts: [],
        stickers: [],
        map: { name: '', districts: [] },
      },
      modules: {},
      settings: { enabledModules: {} },
      updatedAt: 1_700_000_000_000,
    };

    expect(createInitialCardState(undefined, 1_700_000_000_000)).toEqual(expectedEmpty);
    expect(createInitialCardState(null, 1_700_000_000_000)).toEqual(expectedEmpty);
    expect(createInitialCardState({ avatar: 'empty.png', name: '空卡' }, 1_700_000_000_000)).toEqual(
      expectedEmpty,
    );
    expect(USER_ROLE_CODE).toBe(0);
    expect(FIRST_CONTACT_ROLE_CODE).toBe(1);
  });

  it('空卡 load：isNew + source=empty，且不写内存、不发网络请求', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const character: TavernCharacter = { avatar: 'empty.png', name: '空卡' };

    const loaded = loadCardState(character);
    expect(loaded.isNew).toBe(true);
    expect(loaded.source).toBe('empty');
    expect(loaded.state.profile.contacts).toEqual([]);
    expect(loaded.state.profile.groups).toEqual([]);
    expect(loaded.state.assets.stickers).toEqual([]);
    expect(loaded.state.profile.user.name).toBe('{{user}}');
    expect(typeof loaded.state.updatedAt).toBe('number');
    expect(isSmallPhoneState(loaded.state)).toBe(true);

    // load 不写入角色卡，也不发请求。
    expect(character.data).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('未知字段 / 畸形旧数据不导致失败，能安全降级', () => {
    const character = {
      avatar: 'weird.png',
      data: {
        extensions: {
          tavern_helper: {
            variables: {
              phone_data: {
                user: { id: 123, name: 42, nickname: { nested: true }, unknownField: { a: 1 } },
                characters: [
                  null,
                  'not-an-object',
                  { id: 'ok', name: '好', extra: { nested: true }, roleCode: 99 },
                ],
                groups: 7,
                backgrounds: 'oops',
                randomAvatars: { not: 'an-array' },
                music: [null, { artist: 'no url' }, { url: 'https://example.invalid/a.mp3', artist: 5 }],
                fonts: [{ name: '只有名字' }],
                map: 'not-json{',
              },
              phone_stickers: 'not json',
              phone_sticker_library: [{ name: 's', url: 'https://example.invalid/s.png' }],
              phone_message_store: { should: 'not be copied' },
            },
          },
        },
      },
    } as unknown as TavernCharacter;

    const state = createInitialCardState(character, 1234);
    expect(isSmallPhoneState(state)).toBe(true);
    expect(state.profile.user.id).toBe('user');
    expect(state.profile.user.name).toBe('{{user}}');
    expect(state.profile.contacts).toHaveLength(1);
    // 旧联系人自带 roleCode 也忽略，按原数组顺序重新分配。
    expect(state.profile.contacts[0]).toMatchObject({ id: 'ok', name: '好', roleCode: 1 });
    expect(state.profile.groups).toEqual([]);
    expect(state.assets.backgrounds).toEqual([]);
    expect(state.assets.randomAvatars).toEqual([]);
    expect(state.assets.music).toEqual([
      { url: 'https://example.invalid/a.mp3', artist: '', title: '' },
    ]);
    expect(state.assets.fonts).toEqual([{ name: '只有名字', url: '' }]);
    expect(state.assets.stickers).toEqual([
      { name: 's', url: 'https://example.invalid/s.png' },
    ]);
    expect(state.assets.map).toEqual({ name: '', districts: [] });
    expect(state.updatedAt).toBe(1234);
  });

  it('旧 variables 为 JSON 字符串 / phone_data 为 JSON 字符串时也能读取', () => {
    const variables = realLegacyVariables();
    const stringVariablesCharacter: TavernCharacter = {
      avatar: 'json.png',
      data: { extensions: { tavern_helper: { variables: JSON.stringify(variables) } } },
    };
    expect(readLegacyVariables(stringVariablesCharacter)).toEqual(variables);
    expect(createInitialCardState(stringVariablesCharacter).profile.contacts).toHaveLength(4);

    const stringPhoneDataCharacter: TavernCharacter = {
      avatar: 'json2.png',
      data: {
        extensions: {
          tavern_helper: { variables: { phone_data: JSON.stringify(REAL_PHONE_DATA) } },
        },
      },
    };
    expect(createInitialCardState(stringPhoneDataCharacter).assets.backgrounds).toHaveLength(14);

    expect(readLegacyVariables({ avatar: 'x.png' })).toEqual({});
    expect(
      readLegacyVariables({
        avatar: 'x.png',
        data: { extensions: { tavern_helper: { variables: null } } },
      } as unknown as TavernCharacter),
    ).toEqual({});
  });
});

describe('createInitialCardState：真实卡 1-20.png 内置素材迁移', () => {
  it('4 联系人 / 2 群 / 14 背景 / 6 随机头像 / 25 音乐 / 5 字体 / 245 表情 / 清泽市地图', () => {
    const character = legacyCharacter();
    const legacyBefore = clone(character.data!.extensions!.tavern_helper.variables);
    const state = createInitialCardState(character, 1_700_000_000_000);

    // 顶层骨架：干净的消息/模块/设置，新 schema 版本。
    expect(state.schemaVersion).toBe(1);
    expect(state.updatedAt).toBe(1_700_000_000_000);
    expect(state.modules).toEqual({});
    expect(state.settings).toEqual({ enabledModules: {} });
    expect(isSmallPhoneState(state)).toBe(true);

    // 用户资料：原字段 + roleCode 00。
    expect(state.profile.user).toMatchObject({
      id: 'user',
      name: '{{user}}',
      nickname: '',
      email: 'user@example.com',
      bio: '',
      state: '在线',
      phoneBg: 'https://files.catbox.moe/c3qnwf.jpg',
      chatListBg: 'https://files.catbox.moe/r08d2g.jpg',
      font: 'LXGW WenKai',
      roleCode: 0,
    });
    expect(state.profile.user.avatar).toBe(REAL_PHONE_DATA.user.avatar);

    // 联系人：id/name/... 原样保留，roleCode 按原数组顺序从 01 开始。
    expect(state.profile.contacts).toHaveLength(4);
    expect(state.profile.contacts.map(contact => contact.id)).toEqual(['xmn', 'myl', 'hyy', 'jpp']);
    expect(state.profile.contacts.map(contact => contact.name)).toEqual([
      '汐绵奈',
      '沐遇露',
      '胡月月',
      '橘泡泡',
    ]);
    expect(state.profile.contacts.map(contact => contact.roleCode)).toEqual([1, 2, 3, 4]);
    const contactFields = [
      'id',
      'name',
      'nickname',
      'avatar',
      'email',
      'chatBg',
      'dynamicBg',
      'onlineStyle',
    ] as const;
    state.profile.contacts.forEach((contact, index) => {
      const oldContact = REAL_PHONE_DATA.characters[index];
      for (const field of contactFields) {
        expect(contact[field]).toBe(oldContact[field]);
      }
    });
    // 稳定的 id -> roleCode 映射。
    expect(
      Object.fromEntries(state.profile.contacts.map(contact => [contact.id, contact.roleCode])),
    ).toEqual({ xmn: 1, myl: 2, hyy: 3, jpp: 4 });

    // 群：字段原样保留；真实旧卡 otherMembers 是字符串，不拆成数组。
    expect(state.profile.groups).toHaveLength(2);
    expect(state.profile.groups.map(group => group.id)).toEqual(
      REAL_PHONE_DATA.groups.map(group => group.id),
    );
    const groupFields = [
      'id',
      'name',
      'avatar',
      'mainMembers',
      'otherMembers',
      'description',
      'chatBg',
    ] as const;
    state.profile.groups.forEach((group, index) => {
      const oldGroup = REAL_PHONE_DATA.groups[index];
      for (const field of groupFields) {
        expect(group[field]).toEqual(oldGroup[field]);
      }
    });
    expect(state.profile.groups[0].otherMembers).toBe('爸爸和妈妈');
    expect(state.profile.groups[1].otherMembers).toBe('3班的其他老师和同学');
    expect(state.profile.groups[0].mainMembers).toEqual(['{{user}}', '汐绵奈']);
    expect(state.profile.groups[1].mainMembers).toEqual(['{{user}}', '沐遇露', '胡月月', '橘泡泡']);
    expect(state.profile.groups[0].name).toBe('相亲相爱一家人');
    expect(state.profile.groups[1].name).toBe('高二(3)班');

    // 素材 counts。
    expect(state.assets.backgrounds).toHaveLength(14);
    expect(state.assets.randomAvatars).toHaveLength(6);
    expect(state.assets.music).toHaveLength(25);
    expect(state.assets.fonts).toHaveLength(5);
    expect(state.assets.stickers).toHaveLength(245);
    expect(state.assets.map.name).toBe('清泽市');
    expect(state.assets.map.districts).toHaveLength(1);

    // 素材映射：URL / 对象内容原样保留。
    expect(state.assets.backgrounds).toEqual(REAL_PHONE_DATA.backgrounds);
    expect(state.assets.randomAvatars).toEqual(REAL_PHONE_DATA.randomAvatars);
    expect(state.assets.music).toEqual(REAL_PHONE_DATA.music);
    expect(state.assets.fonts).toEqual(REAL_PHONE_DATA.fonts);
    expect(state.assets.stickers).toEqual(REAL_STICKERS);
    expect(state.assets.map).toEqual(REAL_PHONE_DATA.map);
    expect(state.assets.backgrounds[0]).toBe('https://files.catbox.moe/r08d2g.jpg');
    expect(state.assets.music[0]).toEqual({
      url: 'https://files.catbox.moe/3420bl.mp3',
      artist: 'Cat & Calmell',
      title: 'dramatic',
    });
    expect(state.assets.fonts[0]).toEqual({
      name: 'linja waso',
      url: 'https://fontsapi.zeoseven.com/230/main/result.css',
    });
    expect(state.assets.stickers[0]).toEqual(REAL_STICKERS[0]);
    expect(state.assets.stickers[244]).toEqual(REAL_STICKERS[244]);
    expect(state.assets.map.districts![0]).toMatchObject({ name: '清泽市第二高级中学' });

    // 深拷贝：新状态不与旧变量共享引用，旧数据没有被改。
    expect(state.assets.map).not.toBe(REAL_PHONE_DATA.map);
    expect(state.assets.map.districts).not.toBe(REAL_PHONE_DATA.map.districts);
    expect(state.profile.contacts[0]).not.toBe(REAL_PHONE_DATA.characters[0]);
    expect(character.data!.extensions!.tavern_helper.variables).toEqual(legacyBefore);
    expect(JSON.stringify(character.data!.extensions!.tavern_helper.variables)).not.toContain(
      'roleCode',
    );
    for (const oldContact of REAL_PHONE_DATA.characters) {
      expect('roleCode' in oldContact).toBe(false);
    }

    // load 用旧素材生成初始状态（isNew=true, source=legacy），仍不写内存/不联网。
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const loaded = loadCardState(character);
    expect(loaded.isNew).toBe(true);
    expect(loaded.source).toBe('legacy');
    // load 使用实时时间生成 updatedAt；除该时间戳外应与显式固定时间的迁移结果一致。
    expect(typeof loaded.state.updatedAt).toBe('number');
    expect({ ...loaded.state, updatedAt: state.updatedAt }).toEqual(state);
    expect(character.data!.extensions!.smallphone).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(character.data!.extensions!.tavern_helper.variables).toEqual(legacyBefore);
  });

  it('phone_stickers 与 phone_sticker_library 互为补充并按 name+url 去重', () => {
    const variablesOnlyLibrary = {
      phone_data: clone(REAL_PHONE_DATA),
      phone_sticker_library: clone(REAL_STICKERS),
    };
    const onlyLibrary: TavernCharacter = {
      avatar: 'lib.png',
      data: { extensions: { tavern_helper: { variables: variablesOnlyLibrary } } },
    };
    expect(createInitialCardState(onlyLibrary).assets.stickers).toHaveLength(245);

    const primaryOne = {
      phone_data: clone(REAL_PHONE_DATA),
      phone_stickers: [clone(REAL_STICKERS[0])],
      phone_sticker_library: clone(REAL_STICKERS),
    };
    const merged: TavernCharacter = {
      avatar: 'merge.png',
      data: { extensions: { tavern_helper: { variables: primaryOne } } },
    };
    const mergedStickers = createInitialCardState(merged).assets.stickers;
    expect(mergedStickers).toHaveLength(245);
    expect(mergedStickers[0]).toEqual(REAL_STICKERS[0]);

    const duplicated = {
      phone_stickers: [...clone(REAL_STICKERS), ...clone(REAL_STICKERS)],
    };
    const dup: TavernCharacter = {
      avatar: 'dup.png',
      data: { extensions: { tavern_helper: { variables: duplicated } } },
    };
    expect(createInitialCardState(dup).assets.stickers).toHaveLength(245);
  });
});

describe('不迁移旧消息 / 聊天楼层 / 旧运行态', () => {
  it('phone_message_store、chat、messages、未读等敏感旧数据不会进入新状态', () => {
    const variables = {
      ...realLegacyVariables(),
      phone_message_store: {
        private: {
          xmn: [
            {
              id: 'OLD-MSG-0001',
              c: 'OLD_PRIVATE_MESSAGE_SHOULD_NOT_BE_COPIED',
              time: '2026-01-01 00:00',
            },
          ],
        },
      },
      chat: [{ mes: 'OLD_CHAT_FLOOR_SHOULD_NOT_BE_COPIED' }],
      messages: [{ content: 'OLD_MESSAGES_SHOULD_NOT_BE_COPIED' }],
      unread: { xmn: 99 },
      phone_runtime: { currentTime: '2026-01-01', redDots: { xmn: 8 } },
      autoReply: { enabled: true },
    };
    const character: TavernCharacter = {
      avatar: '沐浴露.png',
      name: '沐浴露',
      chat: [{ mes: 'OLD_CHARACTER_CHAT_FLOOR_SHOULD_NOT_BE_COPIED' }],
      data: { extensions: { tavern_helper: { variables } } },
    };
    const legacyBefore = clone(variables);
    const chatBefore = clone(character.chat);

    const state = createInitialCardState(character);
    const serialized = JSON.stringify(state);
    const markers = [
      'OLD-MSG-0001',
      'OLD_PRIVATE_MESSAGE_SHOULD_NOT_BE_COPIED',
      'OLD_CHAT_FLOOR_SHOULD_NOT_BE_COPIED',
      'OLD_MESSAGES_SHOULD_NOT_BE_COPIED',
      'OLD_CHARACTER_CHAT_FLOOR_SHOULD_NOT_BE_COPIED',
      'phone_message_store',
      'phone_runtime',
      'autoReply',
      '"redDots"',
      '"unread"',
    ];
    for (const marker of markers) {
      expect(serialized).not.toContain(marker);
    }
    expect(state.modules).toEqual({});
    expect(state.settings).toEqual({ enabledModules: {} });

    // 旧数据原地未动（包括旧消息）。
    expect(variables).toEqual(legacyBefore);
    expect(character.chat).toEqual(chatBefore);

    // load 也不把旧消息带进新状态。
    const loaded = loadCardState(character);
    expect(loaded.isNew).toBe(true);
    expect(JSON.stringify(loaded.state)).not.toContain('OLD-');
  });
});

// ---------------------------------------------------------------------------
// 2. loadCardState / isSmallPhoneState
// ---------------------------------------------------------------------------

describe('loadCardState：优先 live smallphone', () => {
  it('已有合法 smallphone 时返回 live 对象本身，不合并旧素材，不写内存', () => {
    const character = legacyCharacter();
    const existing = createInitialCardState(character, 1000);
    existing.profile.user.nickname = '新状态';
    existing.profile.contacts = existing.profile.contacts.slice(0, 1);
    existing.profile.groups = [];
    existing.assets.stickers = [];
    existing.modules = { messages: { marker: 'new-state-only' } };
    existing.updatedAt = 123456;
    character.data!.extensions!.smallphone = existing;

    const extensionsBefore = clone(character.data!.extensions);
    const before = JSON.stringify(character);

    const loaded = loadCardState(character);
    expect(loaded.isNew).toBe(false);
    expect(loaded.source).toBe('smallphone');
    expect(loaded.state).toBe(existing);
    expect(loaded.state.profile.user.nickname).toBe('新状态');
    expect(loaded.state.profile.contacts).toHaveLength(1);
    expect(loaded.state.assets.stickers).toEqual([]);
    expect(loaded.state.modules).toEqual({ messages: { marker: 'new-state-only' } });
    expect(loaded.state.updatedAt).toBe(123456);
    // 不合并旧的 4 个联系人 / 2 个群 / 245 表情。
    expect(JSON.stringify(loaded.state)).not.toContain('爸爸和妈妈');
    expect(JSON.stringify(loaded.state)).not.toContain('沐遇露');
    // 旧变量、旧脚本、旧正则原样保留。
    expect(character.data!.extensions).toEqual(extensionsBefore);
    expect(JSON.stringify(character)).toBe(before);
  });

  it('已有 smallphone 但结构无效/版本更高时抛错并保留原数据（不覆盖）', () => {
    const character = legacyCharacter();
    const legacyBefore = clone(character.data!.extensions!.tavern_helper.variables);
    character.data!.extensions!.smallphone = { schemaVersion: 2, profile: {}, assets: {} };

    expect(() => loadCardState(character)).toThrow(/smallphone/);
    expect(() => loadCardState(character)).toThrow(/结构无效|版本不受支持/);
    expect(character.data!.extensions!.smallphone).toEqual({
      schemaVersion: 2,
      profile: {},
      assets: {},
    });
    expect(character.data!.extensions!.tavern_helper.variables).toEqual(legacyBefore);

    character.data!.extensions!.smallphone = { ...createInitialCardState(character), schemaVersion: 99 };
    expect(() => loadCardState(character)).toThrow(/结构无效|版本不受支持/);
  });

  it('isSmallPhoneState 只接受 schemaVersion:1 的完整骨架，未知扩展字段允许', () => {
    const valid = createInitialCardState(undefined, 1);
    expect(isSmallPhoneState(valid)).toBe(true);
    expect(isSmallPhoneState(null)).toBe(false);
    expect(isSmallPhoneState(undefined)).toBe(false);
    expect(isSmallPhoneState({})).toBe(false);
    expect(isSmallPhoneState([])).toBe(false);
    expect(isSmallPhoneState('state')).toBe(false);
    expect(isSmallPhoneState({ ...valid, schemaVersion: 2 })).toBe(false);
    expect(isSmallPhoneState({ ...valid, profile: { ...valid.profile, contacts: null } })).toBe(false);
    expect(isSmallPhoneState({ ...valid, profile: { ...valid.profile, groups: {} } })).toBe(false);
    expect(isSmallPhoneState({ ...valid, assets: { ...valid.assets, stickers: undefined } })).toBe(
      false,
    );
    expect(isSmallPhoneState({ ...valid, assets: { ...valid.assets, map: [] } })).toBe(false);
    expect(isSmallPhoneState({ ...valid, modules: [] })).toBe(false);
    expect(isSmallPhoneState({ ...valid, settings: {} })).toBe(false);
    expect(isSmallPhoneState({ ...valid, updatedAt: 'now' })).toBe(false);
    expect(isSmallPhoneState({ ...valid, updatedAt: Number.NaN })).toBe(false);
    expect(isSmallPhoneState({ ...valid, futureField: { ok: true } })).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. 模块状态辅助
// ---------------------------------------------------------------------------

describe('getModuleState / setModuleState', () => {
  it('只读写 modules，不替模块定义具体 schema，也不触碰其它字段', () => {
    const state = createInitialCardState(undefined, 1);
    const fallback = { items: [] as string[] };

    expect(getModuleState(state, 'messages', fallback)).toBe(fallback);
    setModuleState(state, 'messages', { items: ['a'] });
    expect(getModuleState(state, 'messages', fallback)).toEqual({ items: ['a'] });
    expect(getModuleState(state, 'messages', fallback)).not.toBe(fallback);

    setModuleState(state, 'custom-module', 42);
    expect(state.modules['custom-module']).toBe(42);
    expect(getModuleState<number | undefined>(state, 'missing', undefined)).toBeUndefined();

    // 未设置的 key 不会被读取动作写入。
    expect('never-set' in state.modules).toBe(false);
    expect(state.schemaVersion).toBe(1);
    expect(state.profile.contacts).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 4. 保存：POST /api/characters/merge-attributes（单条模式）
// ---------------------------------------------------------------------------

describe('persistCardExtension / saveCardState：角色卡持久化', () => {
  it('persistCardExtension：单条 merge-attributes，body.avatar===character.avatar，成功后同步内存', async () => {
    const character = legacyCharacter('avatar-file-name.png', '沐浴露');
    character.name = '显示名与文件名不同';
    const extensionsBefore = clone(character.data!.extensions);
    const { getHeaders } = installTavern({ characters: [character], characterId: 0 });
    const fetchMock = vi.fn(async () => okResponse());
    vi.stubGlobal('fetch', fetchMock);

    const state = createInitialCardState(character, 5000);
    state.profile.user.nickname = '同步测试';
    await persistCardExtension(character, state);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/characters/merge-attributes');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({
      'Content-Type': 'application/json',
      'X-CSRF-Token': 'csrf-test-token',
    });
    expect(getHeaders).toHaveBeenCalled();

    const body = JSON.parse(String(init.body));
    // 必须用 character.avatar，而不是 character.name + '.png'。
    expect(body.avatar).toBe('avatar-file-name.png');
    expect(body.avatar).toBe(character.avatar);
    expect(body.avatar).not.toBe(`${character.name}.png`);
    expect(Object.keys(body).sort()).toEqual(['avatar', 'data']);
    expect(body).toEqual({
      avatar: 'avatar-file-name.png',
      data: { extensions: { smallphone: state } },
    });
    expect(Object.keys(body.data.extensions)).toEqual(['smallphone']);
    expect(body.data.extensions.smallphone.profile.user.nickname).toBe('同步测试');
    expect(body.data.extensions.smallphone.updatedAt).toBe(5000);

    // 不把旧数据/旧脚本带进请求体。
    const bodyText = String(init.body);
    for (const marker of [
      'tavern_helper',
      'phone_data',
      'phone_message_store',
      'old-regex',
      '旧脚本',
    ]) {
      expect(bodyText).not.toContain(marker);
    }

    // 成功后同步 live 内存引用。
    expect(character.data!.extensions!.smallphone).toBe(state);
    // 旧变量 / 旧脚本 / 旧正则原样保留，没有新增其它 key。
    const extensionsAfter = clone(character.data!.extensions!);
    delete extensionsAfter.smallphone;
    expect(extensionsAfter).toEqual(extensionsBefore);
  });

  it('persistCardExtension：HTTP 非 2xx 抛可读错误且不修改内存', async () => {
    const character = legacyCharacter();
    const characterBefore = clone(character);
    installTavern({ characters: [character], characterId: 0 });
    const fetchMock = vi.fn(async () =>
      errorResponse(400, 'Bad Request', {
        message: 'Validation failed for card.png',
        error: 'Invalid character file',
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const state = createInitialCardState(character, 7000);

    let caught: unknown;
    try {
      await persistCardExtension(character, state);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(Error);
    const message = (caught as Error).message;
    expect(message).toMatch(/保存角色卡失败/);
    expect(message).toMatch(/HTTP 400/);
    expect(message).toMatch(/Validation failed for card\.png/);
    expect(message).toMatch(/Invalid character file/);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // 失败后内存里没有半成品 smallphone，别的字段也未变。
    expect(character.data!.extensions!.smallphone).toBeUndefined();
    expect(character).toEqual(characterBefore);
  });

  it('persistCardExtension：网络异常抛可读错误且不修改内存', async () => {
    const character = legacyCharacter();
    const characterBefore = clone(character);
    installTavern({ characters: [character], characterId: 0 });
    const fetchMock = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    vi.stubGlobal('fetch', fetchMock);
    const state = createInitialCardState(character, 7000);

    await expect(persistCardExtension(character, state)).rejects.toThrow(/保存角色卡失败/);
    await expect(persistCardExtension(character, state)).rejects.toThrow(/Failed to fetch/);
    expect(character).toEqual(characterBefore);
    expect(character.data!.extensions!.smallphone).toBeUndefined();
  });

  it('persistCardExtension：缺 avatar 时直接抛可读错误，不发请求', async () => {
    installTavern({ characters: [], characterId: 0 });
    const fetchMock = vi.fn(async () => okResponse());
    vi.stubGlobal('fetch', fetchMock);
    const character = { avatar: '', name: '没有文件名' } as TavernCharacter;
    await expect(persistCardExtension(character, {})).rejects.toThrow(/avatar/);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(character.data).toBeUndefined();
  });

  it('saveCardState：更新 updatedAt 并保存；成功后内存指向传入 state；旧 tavern_helper 不变', async () => {
    const character = legacyCharacter();
    const legacyBefore = clone(character.data!.extensions);
    const loaded = loadCardState(character);
    expect(loaded.isNew).toBe(true);
    expect(loaded.source).toBe('legacy');
    expect(loaded.state.assets.stickers).toHaveLength(245);

    // 模拟业务模块修改了状态。
    const state = loaded.state;
    state.profile.contacts[0].nickname = '新昵称';
    state.profile.contacts[0].roleCode = 1;
    state.assets.stickers = state.assets.stickers.slice(0, 3);
    setModuleState(state, 'messages', { marker: 'v1' });
    const oldUpdatedAt = state.updatedAt;

    installTavern({ characters: [character], characterId: 0 });
    const fetchMock = vi.fn(async () => okResponse());
    vi.stubGlobal('fetch', fetchMock);

    const saved = await saveCardState(character, state);

    // 返回/更新的是同一个调用方对象，且 updatedAt 严格递增。
    expect(saved).toBe(state);
    expect(state.updatedAt).toBeGreaterThan(oldUpdatedAt);
    expect(saved.updatedAt).toBe(state.updatedAt);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/characters/merge-attributes');
    expect(init.method).toBe('POST');
    const body = JSON.parse(String(init.body));
    expect(body.avatar).toBe(character.avatar);
    expect(body.avatar).toBe('沐浴露.png');
    expect(Object.keys(body).sort()).toEqual(['avatar', 'data']);
    expect(Object.keys(body.data.extensions)).toEqual(['smallphone']);
    expect(body.data.extensions.smallphone.updatedAt).toBe(state.updatedAt);
    expect(body.data.extensions.smallphone.profile.contacts[0].nickname).toBe('新昵称');
    expect(body.data.extensions.smallphone.profile.contacts[0].roleCode).toBe(1);
    expect(body.data.extensions.smallphone.profile.contacts).toHaveLength(4);
    expect(body.data.extensions.smallphone.assets.stickers).toHaveLength(3);
    expect(body.data.extensions.smallphone.modules.messages).toEqual({ marker: 'v1' });
    expect(body.data.extensions.smallphone).toEqual(state);

    const bodyText = String(init.body);
    expect(bodyText).not.toContain('tavern_helper');
    expect(bodyText).not.toContain('phone_data');
    expect(bodyText).not.toContain('phone_message_store');
    expect(bodyText).not.toContain('old-regex');
    expect(bodyText).not.toContain('旧脚本');

    // 内存同步：character.data.extensions.smallphone 就是传入的 state。
    expect(character.data!.extensions!.smallphone).toBe(state);

    // 旧 tavern_helper.variables / 旧脚本 / 旧正则全部原样。
    const extensionsAfter = clone(character.data!.extensions!);
    delete extensionsAfter.smallphone;
    expect(extensionsAfter).toEqual(legacyBefore);

    // 再次 load 读到刚保存的 state（isNew=false），不再用旧素材。
    const reloaded = loadCardState(character);
    expect(reloaded.isNew).toBe(false);
    expect(reloaded.source).toBe('smallphone');
    expect(reloaded.state).toBe(state);
    expect(reloaded.state.profile.contacts[0].nickname).toBe('新昵称');
  });

  it('saveCardState：保存失败抛错；state.updatedAt、内存 smallphone、旧变量都保持原样', async () => {
    const character = legacyCharacter();
    const original = createInitialCardState(character, 1000);
    original.profile.user.nickname = '旧状态';
    character.data!.extensions!.smallphone = original;
    const legacyBefore = clone(character.data!.extensions!.tavern_helper.variables);

    // 调用方拿着另一份工作状态（模拟未保存修改）。
    const working = clone(original);
    working.profile.user.nickname = '新状态但保存失败';
    working.profile.contacts = working.profile.contacts.slice(0, 2);
    working.updatedAt = 1000;

    installTavern({ characters: [character], characterId: 0 });
    const fetchMock = vi.fn(async () =>
      errorResponse(500, 'Internal Server Error', {
        message: 'Unexpected error while saving character.',
        error: 'disk full',
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    let caught: unknown;
    try {
      await saveCardState(character, working);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(Error);
    const message = (caught as Error).message;
    expect(message).toMatch(/保存角色卡失败/);
    expect(message).toMatch(/HTTP 500/);
    expect(message).toMatch(/disk full/);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // 工作状态：结构改动保留在调用方对象里，但 updatedAt 没有被提前更新。
    expect(working.profile.user.nickname).toBe('新状态但保存失败');
    expect(working.updatedAt).toBe(1000);

    // 内存里的原状态完全没有被替换/污染。
    expect(character.data!.extensions!.smallphone).toBe(original);
    expect(character.data!.extensions!.smallphone).toBe(character.data!.extensions!.smallphone);
    expect(character.data!.extensions!.smallphone!.profile.user.nickname).toBe('旧状态');
    expect(character.data!.extensions!.smallphone!.profile.contacts).toHaveLength(4);
    expect(character.data!.extensions!.smallphone!.updatedAt).toBe(1000);
    expect(JSON.stringify(character.data!.extensions!.smallphone)).not.toContain(
      '新状态但保存失败',
    );

    // 旧变量仍然原样。
    expect(character.data!.extensions!.tavern_helper.variables).toEqual(legacyBefore);

    // 失败后 load 仍然拿到旧状态（isNew=false）。
    const reloaded = loadCardState(character);
    expect(reloaded.isNew).toBe(false);
    expect(reloaded.state).toBe(original);
    expect(reloaded.state.profile.user.nickname).toBe('旧状态');
  });

  it('saveCardState：无效 state 或缺角色时直接抛 CardStateError，不发请求', async () => {
    const character = legacyCharacter();
    installTavern({ characters: [character], characterId: 0 });
    const fetchMock = vi.fn(async () => okResponse());
    vi.stubGlobal('fetch', fetchMock);

    await expect(saveCardState(character, {} as CardState)).rejects.toThrow(/状态结构无效/);
    await expect(saveCardState(null, createInitialCardState(character))).rejects.toThrow(
      /没有可保存的角色/,
    );
    expect(fetchMock).not.toHaveBeenCalled();
    expect(character.data!.extensions!.smallphone).toBeUndefined();
  });

  it('saveCardState：即使系统时间没前进，updatedAt 也严格大于旧值', async () => {
    vi.useFakeTimers();
    const fixedNow = new Date('2030-01-01T00:00:00.000Z').getTime();
    vi.setSystemTime(fixedNow);
    const character = legacyCharacter();
    const state = createInitialCardState(character, fixedNow + 5000);
    installTavern({ characters: [character], characterId: 0 });
    vi.stubGlobal('fetch', vi.fn(async () => okResponse()));

    await saveCardState(character, state);
    expect(state.updatedAt).toBe(fixedNow + 5001);
    expect(character.data!.extensions!.smallphone).toBe(state);
  });
});

// ---------------------------------------------------------------------------
// 5. 事件 / 角色切换 / 请求头
// ---------------------------------------------------------------------------

describe('tavern adapter：context、事件与请求头', () => {
  it('getContext 返回 live SillyTavern.getContext()；getActiveCharacter 支持 number/数字字符串 index 和 avatar/id 字符串', () => {
    const first: TavernCharacter = { avatar: 'first.png', name: 'First' };
    const second: TavernCharacter = { avatar: 'second.png', name: 'Second', id: 'myl' } as TavernCharacter;
    const { context } = installTavern({ characters: [first, second], characterId: 0 });

    expect(isTavernAvailable()).toBe(true);
    expect(getContext()).toBe(context);
    expect(getActiveCharacter()).toBe(first);

    context.characterId = '1';
    expect(getActiveCharacter()).toBe(second);

    context.characterId = 'second.png';
    expect(getActiveCharacter()).toBe(second);

    context.characterId = undefined;
    expect(getActiveCharacter()).toBeNull();

    context.characterId = 5;
    expect(getActiveCharacter()).toBeNull();

    context.characterId = null;
    expect(getActiveCharacter()).toBeNull();

    // 没有 SillyTavern 全局时：getActiveCharacter 返回 null，getContext 抛可读错误。
    vi.unstubAllGlobals();
    expect(isTavernAvailable()).toBe(false);
    expect(getActiveCharacter()).toBeNull();
    expect(() => getContext()).toThrow(/酒馆/);
  });

  it('getTavernEvents 返回事件表副本；onTavernEvent 支持事件 key 和原始事件名，取消后不再触发', async () => {
    const { context, emitter } = installTavern({ characters: [], characterId: 0 });
    expect(TAVERN_EVENT_NAMES.CHAT_CHANGED).toBe('chat_id_changed');
    expect(getTavernEvents().CHAT_CHANGED).toBe('chat_id_changed');
    expect(getTavernEvents().CHARACTER_EDITED).toBe('character_edited');
    expect(getTavernEventSource()).toBe(emitter);

    const byKey = vi.fn();
    const byRaw = vi.fn();
    const offKey = onTavernEvent('CHAT_CHANGED', byKey);
    const offRaw = onTavernEvent('chat_id_changed', byRaw);
    expect(emitter.count('chat_id_changed')).toBe(2);

    await emitter.emit('chat_id_changed', 'chat-id');
    expect(byKey).toHaveBeenCalledTimes(1);
    expect(byRaw).toHaveBeenCalledTimes(1);
    expect(byKey).toHaveBeenCalledWith('chat-id');

    offKey();
    offKey(); // 幂等
    expect(emitter.count('chat_id_changed')).toBe(1);
    await emitter.emit('chat_id_changed', 'chat-id');
    expect(byKey).toHaveBeenCalledTimes(1);
    expect(byRaw).toHaveBeenCalledTimes(2);

    offRaw();
    expect(emitter.count('chat_id_changed')).toBe(0);

    // 返回的是副本，改它不会影响酒馆的事件表。
    const types = getTavernEvents();
    types.CHAT_CHANGED = 'mutated-by-caller';
    expect(getTavernEvents().CHAT_CHANGED).toBe('chat_id_changed');
    expect(context.eventTypes!.CHAT_CHANGED).toBe('chat_id_changed');
  });

  it('onActiveCharacterChange 在 CHAT_CHANGED / CHARACTER_EDITED 后重读当前角色，返回取消函数', async () => {
    const first: TavernCharacter = { avatar: 'first.png', name: 'First' };
    const second: TavernCharacter = { avatar: 'second.png', name: 'Second' };
    const { context, emitter } = installTavern({ characters: [first, second], characterId: 0 });

    const callback = vi.fn();
    const off = onActiveCharacterChange(callback);
    expect(emitter.count('chat_id_changed')).toBe(1);
    expect(emitter.count('character_edited')).toBe(1);
    expect(callback).not.toHaveBeenCalled();

    context.characterId = 1;
    await emitter.emit('chat_id_changed', 'chat-2');
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenLastCalledWith(second);

    // 当前卡被编辑后也重新读取（同一个人、新的 live 对象）。
    const edited: TavernCharacter = { avatar: 'second.png', name: 'Second Edited' };
    context.characters = [first, edited];
    await emitter.emit('character_edited', { detail: { id: 1, character: edited } });
    expect(callback).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenLastCalledWith(edited);

    // 进入群聊/无角色：回调收到 null，而不是抛错。
    context.characterId = undefined;
    await emitter.emit('chat_id_changed', undefined);
    expect(callback).toHaveBeenLastCalledWith(null);
    expect(callback).toHaveBeenCalledTimes(3);

    off();
    off(); // 幂等
    expect(emitter.count('chat_id_changed')).toBe(0);
    expect(emitter.count('character_edited')).toBe(0);
    await emitter.emit('chat_id_changed', 'after-off');
    expect(callback).toHaveBeenCalledTimes(3);
  });

  it('onActiveCharacterChange 支持 immediate 和自定义 events；无事件源时静默降级不抛错', async () => {
    const first: TavernCharacter = { avatar: 'first.png', name: 'First' };
    const { context, emitter } = installTavern({ characters: [first], characterId: 0 });
    const immediateCallback = vi.fn();
    const offImmediate = onActiveCharacterChange(immediateCallback, { immediate: true });
    expect(immediateCallback).toHaveBeenCalledTimes(1);
    expect(immediateCallback).toHaveBeenCalledWith(first);
    offImmediate();

    const customCallback = vi.fn();
    const offCustom = onActiveCharacterChange(customCallback, {
      events: ['CHARACTER_RENAMED'],
    });
    expect(emitter.count('character_renamed')).toBe(1);
    expect(emitter.count('chat_id_changed')).toBe(0);
    context.characterId = 0;
    await emitter.emit('character_renamed', 'old.png', 'new.png');
    expect(customCallback).toHaveBeenCalledWith(first);
    offCustom();

    // 完全没有 eventSource：onTavernEvent 抛错，但 onActiveCharacterChange 静默降级返回可调用的取消函数。
    const warnings = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.unstubAllGlobals();
    vi.stubGlobal('SillyTavern', {
      getContext: () => ({ characters: [first], characterId: 0, getRequestHeaders: () => ({}) }),
    });
    expect(() => onTavernEvent('CHAT_CHANGED', () => {})).toThrow(/eventSource/);
    const offNoSource = onActiveCharacterChange(() => {});
    expect(typeof offNoSource).toBe('function');
    expect(() => offNoSource()).not.toThrow();
    expect(warnings).toHaveBeenCalled();
  });

  it('getRequestHeadersSafe：优先 context.getRequestHeaders，其次全局/兜底，绝不抛错', () => {
    const { getHeaders } = installTavern({ characterId: 0 });
    expect(getRequestHeadersSafe()).toEqual({
      'Content-Type': 'application/json',
      'X-CSRF-Token': 'csrf-test-token',
    });
    expect(getHeaders).toHaveBeenCalled();

    // 只有旧式全局 getRequestHeaders（例如旧脚本环境/测试桩）时也能用，并补齐 Content-Type。
    vi.unstubAllGlobals();
    vi.stubGlobal('getRequestHeaders', () => ({ 'X-CSRF-Token': 'legacy-token' }));
    expect(getRequestHeadersSafe()).toEqual({
      'X-CSRF-Token': 'legacy-token',
      'Content-Type': 'application/json',
    });
    expect(getRequestHeadersSafe()).not.toBe(getRequestHeadersSafe());

    // 什么 provider 都没有：仍返回可用的 JSON 头，不抛错。
    vi.unstubAllGlobals();
    expect(getRequestHeadersSafe()).toEqual({ 'Content-Type': 'application/json' });

    // 页面里若存在 CSRF 输入/ meta，则兜底带上。
    document.body.innerHTML = '<input id="csrf_token" value="dom-token" />';
    expect(getRequestHeadersSafe()).toEqual({
      'Content-Type': 'application/json',
      'X-CSRF-Token': 'dom-token',
    });

    // getContext 存在但 getRequestHeaders 抛错时也走兜底。
    vi.unstubAllGlobals();
    vi.stubGlobal('SillyTavern', {
      getContext: () => ({
        characters: [],
        getRequestHeaders: () => {
          throw new Error('headers broken');
        },
      }),
    });
    expect(getRequestHeadersSafe()).toEqual({
      'Content-Type': 'application/json',
      'X-CSRF-Token': 'dom-token',
    });
  });

  it('LEGACY_VARIABLE_SOURCE 指向旧 tavern_helper.variables 的三个 key', () => {
    expect(LEGACY_VARIABLE_SOURCE.extension).toBe('tavern_helper');
    expect(LEGACY_VARIABLE_SOURCE.variables).toBe('variables');
    expect(LEGACY_VARIABLE_SOURCE.phoneData).toBe('phone_data');
    expect(LEGACY_VARIABLE_SOURCE.stickers).toBe('phone_stickers');
    expect(LEGACY_VARIABLE_SOURCE.stickerLibrary).toBe('phone_sticker_library');
    expect(LEGACY_VARIABLE_SOURCE.paths.variables).toBe(
      'data.extensions.tavern_helper.variables',
    );
    expect(LEGACY_VARIABLE_SOURCE.paths.phoneData).toBe(
      'data.extensions.tavern_helper.variables.phone_data',
    );
    expect(LEGACY_VARIABLE_SOURCE.paths.stickers).toBe(
      'data.extensions.tavern_helper.variables.phone_stickers',
    );
    expect(LEGACY_VARIABLE_SOURCE.paths.stickerLibrary).toBe(
      'data.extensions.tavern_helper.variables.phone_sticker_library',
    );
  });
});
