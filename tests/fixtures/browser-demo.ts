/**
 * 浏览器旧版演示夹具（仅测试显式使用）。
 *
 * 0.2.5 起运行时不再内置任何演示索引；需要验证搜索 / 结果 / 分享流程的测试，
 * 调用 createDemoBrowserState() 把下面 7 条旧示例页面显式写入 state.results。
 * 夹具使用 `browser-fixture-*` id 与 origin 'ai'，不会被“旧演示清理”剔除；
 * 旧版 `browser-demo-*` / origin demo 的持久化数据会在 normalizeBrowserState 中被安全清理。
 */
import {
  createInitialBrowserState,
  type BrowserResultRecord,
  type BrowserState,
} from '../../src/modules/browser/view-model';

export const DEMO_BROWSER_FIXTURE: readonly BrowserResultRecord[] = [
  {
    id: 'browser-fixture-1',
    url: 'https://school.example.test/autumn-festival',
    title: '海临二中 2026 秋日祭活动指南',
    source: '海临二中官网',
    author: '学生会',
    publishedAt: '2026-12-22',
    preview: '本周五放学后开始，操场摊位、社团演出和灯会时间表已公布。',
    content:
      '## 秋日祭活动指南\n\n本周五放学后，海临二中秋日祭将在操场和体育馆举行。\n\n- 17:30 各班布置摊位\n- 18:30 体育馆音乐会\n- 20:00 操场灯会\n\n摄影社的晚霞投稿点设在图书馆门口，欢迎带作品来交换明信片。',
    imageAlt: '操场灯会与社团摊位示意图',
    query: '',
    origin: 'ai',
    savedAt: 0,
  },
  {
    id: 'browser-fixture-2',
    url: 'https://local.example.test/cat-cafe',
    title: '后门猫咖探店：三花猫的营业时间',
    source: '海临生活志',
    author: '探店小分队',
    publishedAt: '2026-12-20',
    preview: '下午四点到晚上九点营业，学生证可享八折。',
    content:
      '## 营业时间\n\n海临二中东门旁的「后门猫咖」下午四点到晚上九点营业，秋日祭当周延长到 22:00。\n\n- 16:00–21:00（秋日祭当周至 22:00）\n- 凭海临二中学生证可享八折\n- 三花猫「年糕」通常趴在窗边\n\n注意：店内不允许外带食物。',
    imageAlt: '窗边趴着的三花猫年糕',
    query: '',
    origin: 'ai',
    savedAt: 0,
  },
  {
    id: 'browser-fixture-3',
    url: 'https://weather.example.test/seaside',
    title: '海临市今日天气：晴，8℃',
    source: '海临气象台',
    author: '海临气象台',
    publishedAt: '2026-12-23',
    preview: '傍晚有分散性晚霞，适合散步。',
    content:
      '## 今天\n\n海临市今天晴，最高 8℃，微风。\n\n秋日祭当天傍晚有分散性晚霞，海临二中操场一带视野开阔，适合散步和拍照，夜间降温请注意添衣。',
    imageAlt: '海边晚霞与城市天际线',
    query: '',
    origin: 'ai',
    savedAt: 0,
  },
  {
    id: 'browser-fixture-4',
    url: 'https://campus.example.test/flea-market',
    title: '校园二手市集本周六开张',
    source: '校园生活社',
    author: '校园生活社',
    publishedAt: '2026-12-21',
    preview: '周六 14:00 在体育馆前广场，摊位招募中。',
    content:
      '## 二手市集\n\n本周六 14:00–18:00，体育馆前广场将举办校园二手市集。\n\n- 摊位报名截止周五 18:00\n- 可交易旧书、手作、闲置文具\n- 现场提供热可可\n\n雨天顺延至下周一。',
    imageAlt: '体育馆前的市集摊位棚',
    query: '',
    origin: 'ai',
    savedAt: 0,
  },
  {
    id: 'browser-fixture-5',
    url: 'https://library.example.test/new-books',
    title: '图书馆新书角上架：本月书单',
    source: '海临二中图书馆',
    author: '图书管理员',
    publishedAt: '2026-12-19',
    preview: '新书角刚上架一批文学与摄影类新书，可凭校园卡借阅。',
    content:
      '## 新书角\n\n图书馆一楼新书角刚上架，开放至 21:30。\n\n- 《海边的旧书店》\n- 《晚霞摄影入门》\n- 《城市漫步地图》\n\n可凭校园卡借阅，每人每次两册。',
    imageAlt: '图书馆木桌上的新书与借阅卡',
    query: '',
    origin: 'ai',
    savedAt: 0,
  },
  {
    id: 'browser-fixture-6',
    url: 'https://sports.example.test/badminton',
    title: '体育馆周末羽毛球开放时段',
    source: '海临二中体育组',
    author: '体育组',
    publishedAt: '2026-12-18',
    preview: '周六周日 9:00–17:00 开放，需提前在体育组登记。',
    content:
      '## 开放时段\n\n周末体育馆羽毛球场地开放：\n\n- 周六、周日 9:00–17:00\n- 每场 1 小时，需提前到体育组登记\n- 请自备球拍与运动鞋\n\n雨天照常开放。',
    imageAlt: '体育馆里空着的羽毛球场',
    query: '',
    origin: 'ai',
    savedAt: 0,
  },
  {
    id: 'browser-fixture-7',
    url: 'https://clubs.example.test/recruit',
    title: '社团招新：摄影社与广播站',
    source: '海临二中社团联合会',
    author: '社团联合会',
    publishedAt: '2026-12-17',
    preview: '本周五午休在连廊设摊，欢迎高一高二同学来玩。',
    content:
      '## 招新安排\n\n社团招新将在本周五午休于教学楼连廊举行。\n\n- 摄影社：带一张自己拍的照片即可报名\n- 广播站：现场朗读一段文字\n- 动漫社、篮球社、文学社同步招新\n\n现场可领取社团徽章。',
    imageAlt: '连廊下摆着社团招新海报的桌子',
    query: '',
    origin: 'ai',
    savedAt: 0,
  },
];

/** 显式演示状态：把 7 条旧示例页面写入 results（不写入任何搜索历史）。 */
export function createDemoBrowserState(now: number = 1000): BrowserState {
  return {
    ...createInitialBrowserState(now),
    results: DEMO_BROWSER_FIXTURE.map(item => ({ ...item })),
  };
}
