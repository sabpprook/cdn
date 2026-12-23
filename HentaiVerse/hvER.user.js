// ==UserScript==
// @name         [HV] 遭遇戰&小馬答題助手
// @description  HentaiVerse 自動遭遇戰與小馬答題偵測腳本（Flutter + M3）
// @version      1.2.9
// @namespace    https://github.com/sabpprook/
// @include      http*://hentaiverse.org/*
// @include      http*://alt.hentaiverse.org/*
// @include      http*://e-hentai.org/g/*
// @include      http*://e-hentai.org/news.php*
// @exclude      http*://*hentaiverse.org/*/y/*
// @exclude      http*://*hentaiverse.org/*/z/*
// @connect      hentaiverse.org
// @connect      alt.hentaiverse.org
// @connect      e-hentai.org
// @connect      raw.githubusercontent.com
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_notification
// @grant        GM_xmlhttpRequest
// @grant        GM_addValueChangeListener
// @grant        GM_getResourceText
// @grant        unsafeWindow
// @resource     M3_CSS https://raw.githubusercontent.com/sabpprook/cdn/main/HentaiVerse/hvER.css?v=1.2.8
// @updateURL    https://raw.githubusercontent.com/sabpprook/cdn/main/HentaiVerse/hvER.user.js
// @downloadURL  https://raw.githubusercontent.com/sabpprook/cdn/main/HentaiVerse/hvER.user.js
// @run-at       document-end
// ==/UserScript==

(() => {
  'use strict';

  // ============================================================================
  // 1. HOISTED CONSTANTS (提前定義所有常數，避免 TDZ 與異常呼叫)
  // ============================================================================

  const SCRIPT_VERSION = '1.2.8';
  const SCRIPT_PREFIX = 'HV-ER';

  const TIME = Object.freeze({
    SEC: 1000,
    MIN: 60 * 1000,
    HOUR: 60 * 60 * 1000,
    DAY: 24 * 60 * 60 * 1000,
    ENCOUNTER_CD: 30 * 60 * 1000,
    BATTLE_STATE_TTL: 2 * 60 * 1000,
    KEEPALIVE_PULSE_INTERVAL: 5000,
    RIDDLE_WATCH_INTERVAL: 500,
    RIDDLE_SILENCE_GRACE: 1500,
    MAINTENANCE_FALLBACK_WAIT: 60 * 60 * 1000,
  });

  const HOSTS = Object.freeze({
    EH: 'e-hentai.org',
    HV: 'hentaiverse.org',
    ALT_HV: 'alt.hentaiverse.org',
  });

  const URLS = Object.freeze({
    EH_ENCOUNTER: 'https://e-hentai.org/news.php?encounter',
    DEFAULT_HV_ORIGIN: 'https://hentaiverse.org',
    DEFAULT_RIDDLE_AUDIO: 'https://raw.githubusercontent.com/sabpprook/cdn/main/HentaiVerse/Riddle.ogg',
    RIDDLE_WIKI: 'https://ehwiki.org/wiki/RiddleMaster/Chinese#.E6.AD.A3.E7.A2.BA.E6.88.96.E9.8C.AF.E8.AA.A4',
  });

  const LIMITS = Object.freeze({
    MAX_DAILY_ENCOUNTERS: 24,
    RETENTION_DAYS: 3,
    MAX_RIDDLE_ANSWERS: 3,
    DRAG_THRESHOLD_PX: 5,
    VIEWPORT_PADDING_PX: 8,
    MAX_LOG_DISPLAY: 120,
  });

  const RIDDLE_PONIES = Object.freeze(['aj', 'fs', 'pp', 'ra', 'rd', 'ts']);

  const RIDDLE_PONY_NAMES = Object.freeze({
    aj: 'Applejack (AJ)',
    fs: 'Fluttershy (FS)',
    pp: 'Pinkie Pie (PP)',
    ra: 'Rarity (RA)',
    rd: 'Rainbow Dash (RD)',
    ts: 'Twilight Sparkle (TS)',
  });

  const BATTLE_TYPES = Object.freeze({
    ENCOUNTER: 'encounter',
    ARENA: 'arena',
    ITEM_WORLD: 'itemworld',
    GRINDFEST: 'grindfest',
    RING_OF_BLOOD: 'ringofblood',
    TOWER: 'tower',
    UNKNOWN: 'unknown',
  });

  // 放寬與多層備援選擇器：避免網頁改版變更外層容器或 ID 階層導致失效
  const SELECTORS = Object.freeze({
    EVENT_PANE: '#eventpane, [id*="eventpane"], .eventpane',
    EVENT_LINK_PREFERRED: 'a[href*="s=Battle"][href*="ss=ba"], a[href*="encounter="], a[href*="hentaiverse.org"]',
    EVENT_LINK_FALLBACK: 'a[href]',
    NAVBAR: '#navbar, [id*="navbar"], a[href*="?s=Character"], a[href*="?s=Battle&ss=ar"]',
    PAGE_SHELL: '#csp, #mainpane, #pane_vitals, #battle_main, #riddlemaster, #riddleform',
    BATTLE_MARKERS: '#battle_main, #battle_left, #battle_right, #pane_vitals, #pane_action, [id^="battle_"]',
    RIDDLE_CONTAINER: '#riddlemaster, [id*="riddlemaster"], #riddleform, form[name*="riddle"], #riddler1, [id*="riddler"]',
    RIDDLE_FORM: '#riddleform, form[name="riddleform"], form[name*="riddle"]',
    RIDDLE_COUNTER: '#riddlecounter, [id*="riddlecounter"]',
    RIDDLE_COUNTER_SPRITES: 'div[style*="background-position"], span[style*="background-position"], div > div',
    RIDDLE_CHECKBOXES_PRIMARY: 'input[name="riddleanswer[]"], input[type="checkbox"][name*="riddle"]',
    RIDDLE_CHECKBOXES_FALLBACK: 'input[type="checkbox"]',
    RIDDLE_SUBMIT_PRIMARY: '#riddlesubmit, input[name="riddlesubmit"]',
    RIDDLE_SUBMIT_FALLBACK: 'input[type="submit"], button[type="submit"]',
    RIDDLE_IMAGE: '#riddleimage img, #riddlebot img, #riddlemaster img[src*="riddlemaster"], img[src*="riddlemaster"]',
  });

  const STORAGE_KEYS = Object.freeze({
    OPTION: 'hvER_option',
    HVER_ENCOUNTER: 'hvER_encounter',
    RIDDLEMASTER: 'hvER_riddlemaster',
    LAST_EH: 'lastEH',
    URL: 'url',
    BEFORE_ENCOUNTER: 'beforeEncounter',
    LAST_URL: 'lastUrl',
    PERSISTENT_IN_BATTLE: 'hvER_persistent_in_battle',
    ON_RIDDLE: 'onriddle',
    PAUSED: 'hvER_paused',
    CARD_POS: 'hvER_card_pos',
    SESSION_BATTLE_CTX: 'hvER_battle_context',
  });

  const ENCOUNTER_STATUS = Object.freeze({
    BATTLE_PAUSED: 'battle_paused',
    ISEKAI_COUNTDOWN: 'isekai_countdown',
    MANUAL_PAUSED: 'manual_paused',
    DISABLED: 'disabled',
    DAILY_MAX: 'daily_max',
    PENDING_READY: 'pending_ready',
    DELAYING: 'delaying',
    IDLE_WAITING: 'idle_waiting',
    COUNTDOWN: 'countdown',
  });

  const DEFAULT_OPTION = Object.freeze({
    version: SCRIPT_VERSION,
    // 遭遇戰設定（恆定世界與異世界合併單一配置）
    encounter: true,
    encounterDisplay: true,
    encounterQuickCheck: false,
    encounterWaitCD: 180,
    encounterDelay: 10,
    onIdleDelay: 5,
    altBattleFirst: false,
    keepAliveByAudio: false,
    // 小馬答題（Riddlemaster）設定
    riddleEnabled: true,
    riddleAudioEnabled: true,
    riddleAudioUrl: '',
    riddleAudioVolume: 85,
    riddleAudioLoop: true,
    riddleFallbackBeep: true,
    riddleNotificationEnabled: true,
    riddleFocusNotification: true,
    riddlePopup: false,
    riddleAnswerTime: 5,
    riddleAnswerChoose: 0,
    // UI 外觀設定
    themeMode: 'light',
    compactCard: false,
  });

  // ============================================================================
  // 2. I18N KEY-VALUE TRANSLATION TABLE (嚴格 Key-Value 對照，依 UI 分頁順序排列)
  // ============================================================================

  const I18N = Object.freeze({
    // 0. 應用程式外框、導覽列與通用控制
    'app.title': 'HV 遭遇戰與小馬答題助手',
    'app.version': 'v{version}',
    'app.close': '關閉',
    'app.reset': '重設預設值',
    'app.resetConfirm': '確定要將所有設定還原為預設值嗎？（不會清除遭遇戰記錄）',
    'app.resetDone': '已還原預設設定',
    'app.saved': '設定已即時儲存',
    'app.themeLight': '切換為淺色主題',
    'app.themeDark': '切換為深色主題',
    'app.togglePassword': '顯示／隱藏內容',

    'nav.encounter': '遭遇戰設定',
    'nav.logs': '遭遇戰記錄',
    'nav.riddle': '小馬答題',
    'nav.riddleLogs': '小馬記錄',

    // 1. 浮動倒數膠囊卡片
    'card.dragHint': '拖曳移動 · 點擊倒數開記錄 · 右鍵歸位',
    'card.settings': '開啟設定面板',
    'card.compact': '收合為精簡膠囊',
    'card.posReset': '已重設浮動卡片位置',
    'card.pause': '暫停自動遭遇戰',
    'card.resume': '繼續自動遭遇戰',
    'card.muteAlarm': '停止小馬警報音',
    'card.worldPersistent': '恆定世界',
    'card.worldIsekai': '異世界',
    'card.status.battle_paused': '戰鬥中暫停觸發',
    'card.status.isekai_countdown': '異世界（僅倒數）',
    'card.status.manual_paused': '已手動暫停',
    'card.status.disabled': '自動遭遇已關閉',
    'card.status.daily_max': '今日 24 場已完成',
    'card.status.pending_ready': '待進入已儲存遭遇戰',
    'card.status.delaying': '進入前緩衝 {sec}s',
    'card.status.idle_waiting': '閒置緩衝 {sec}s',
    'card.status.countdown': '下次遭遇戰倒數',
    'card.status.riddle_active': '小馬答題中！剩餘 {sec}s',
    'card.counter.done': '{count}/{max} ☯',
    'card.counter.normal': '{count}/{max}',
    'card.counter.missed': '{count}/{max}（漏 {missed}）',
    'card.counter.noDawn': '尚未重置 ✪',
    'card.tooltip.lastEH': '最後檢查 EH：{time}',
    'card.tooltip.utcReset': 'UTC+0 重置剩餘：{remain}',

    // 2. Tab 1：遭遇戰設定
    'enc.action.disabledInIsekai': '目前位於異世界，僅維持倒數不觸發遭遇戰',
    'enc.action.disabledInBattle': '目前位於戰鬥頁面，已暫停觸發遭遇戰',
    'enc.section.core': '自動遭遇戰核心',
    'enc.section.coreDesc': 'UTC+0 每日上限 24 場、間隔 30 分鐘。\n異世界僅倒數，戰鬥中暫停觸發。',
    'enc.enable.title': '啟用自動進入遭遇戰',
    'enc.enable.desc': '恆定世界非戰鬥頁閒置時，自動前往 EH 觸發或進入待完成遭遇戰。',
    'enc.display.title': '關閉自動遭遇時仍顯示倒數',
    'enc.display.desc': '關閉自動觸發時，仍於浮動卡片顯示 30 分鐘冷卻。',
    'enc.quickCheck.title': '精準倒數顯示',
    'enc.quickCheck.desc': '倒數 1 分鐘內顯示百分之一秒並提高更新頻率。',
    'enc.altFirst.title': '優先使用 alt.hentaiverse.org 進入',
    'enc.altFirst.desc': '由 EH 跳轉時優先導向 alt 分流（小馬記錄依網域獨立）。',
    'enc.section.timing': '時間與緩衝控制',
    'enc.onIdleDelay.title': '頁面閒置緩衝時間',
    'enc.onIdleDelay.desc': '載入非戰鬥頁後等待此秒數才觸發。',
    'enc.encounterDelay.title': '進入遭遇戰前額外等待',
    'enc.encounterDelay.desc': '冷卻歸零後多等幾秒再前往 EH，避免誤差。',
    'enc.encounterWaitCD.title': '即將就緒警示門檻',
    'enc.encounterWaitCD.desc': '剩餘低於此秒數時浮動卡片轉為警示色（預設 60 秒）。',
    'enc.unit.sec': '秒',
    'enc.section.advanced': '進階與快捷操作',
    'enc.keepAlive.title': '背景分頁防節流（靜音脈衝）',
    'enc.keepAlive.desc': '每 5 秒送出靜音脈衝防降速；若仍休眠請關閉瀏覽器節能。',
    'enc.action.triggerNow': '立即前往 EH 檢查遭遇戰',
    'enc.action.enterPending': '立即進入待完成遭遇戰',

    // 3. Tab 2：遭遇戰記錄
    'logs.hero.title': '今日遭遇戰進度',
    'logs.hero.nextEta': '預計下次：{time}',
    'logs.hero.nextReady': '冷卻已結束，可觸發',
    'logs.hero.dawnDone': '今日重置：{time}',
    'logs.hero.dawnNone': '今日尚未觸發 Dawn 重置',
    'logs.hero.dawnNoneShort': '尚未觸發 Dawn',
    'logs.progress.done': '已完成 {count} 場',
    'logs.progress.pending': '待進入 {count} 場',
    'logs.progress.missed': '已錯過 {count} 場',
    'logs.stat.nextEta': '下次遭遇倒數',
    'logs.stat.nextEtaMax': '等待 UTC+0 重置',
    'logs.stat.nextReset': 'UTC+0 重置倒數',
    'logs.stat.pending': '待進入遭遇',
    'logs.stat.missed': '今日已錯過',
    'logs.stat.never': '尚無紀錄',
    'logs.day.today': '今日',
    'logs.day.yesterday': '昨日',
    'logs.day.dayBefore': '前日',
    'logs.day.all': '全部 3 日',
    'logs.day.clickHint': '點擊篩選單日；再點一次檢視全部 3 日',
    'logs.day.avgInterval': '平均間隔 {avg}',
    'logs.day.noInterval': '尚無間隔資料',
    'logs.day.missed': '漏 {missed}',
    'logs.section.list': '遭遇戰詳細記錄（近 3 日）',
    'logs.section.listSub': '顯示範圍：{scope}｜共 {count} 筆紀錄',
    'logs.action.refresh': '重新整理',
    'logs.action.clear': '清除全部記錄',
    'logs.refreshed': '已同步最新遭遇戰記錄',
    'logs.clearConfirm': '確定要清除目前儲存的近 3 日遭遇戰記錄嗎？清除後將重新計算冷卻。',
    'logs.cleared': '已清除所有遭遇戰記錄',
    'logs.empty': '此篩選範圍內尚無遭遇戰或重置記錄',
    'logs.col.utcDate': 'UTC 日期',
    'logs.col.type': '類型',
    'logs.col.triggerTime': '觸發時間（本地）',
    'logs.col.enterTime': '進入時間 / 耗時',
    'logs.col.interval': '距前次間隔',
    'logs.col.status': '狀態',
    'logs.type.dawn': '每日重置 (Dawn)',
    'logs.type.encounter': '遭遇戰 #{num}',
    'logs.status.completed': '已完成',
    'logs.status.pending': '待進入',
    'logs.status.expired': '已過期',
    'logs.status.dawn': '已重置',
    'logs.action.enter': '進入戰鬥',
    'logs.timeAgo.justNow': '剛剛',
    'logs.timeAgo.sec': '{s} 秒前',
    'logs.timeAgo.min': '{m} 分前',
    'logs.timeAgo.hour': '{h} 小時 {m} 分前',
    'logs.timeAgo.day': '{d} 天 {h} 小時前',
    'logs.na': '—',

    // 4. Tab 3：小馬答題設定
    'riddle.section.watcher': '獨立戰鬥偵測執行緒',
    'riddle.watcher.active': '偵測執行緒運行中（目前於戰鬥頁面）',
    'riddle.watcher.standby': '待命中（進入恆定世界或異世界戰鬥頁面時自動啟動獨立執行緒）',
    'riddle.watcher.off': '小馬答題偵測已停用',
    'riddle.enable.title': '啟用小馬答題獨立偵測',
    'riddle.enable.desc': '戰鬥頁啟用獨立 Web Worker 心跳偵測小馬。',
    'riddle.section.alarm': '聲音警報設定（播放器控制項已強制隱藏）',
    'riddle.audioEnable.title': '啟用聲音警報',
    'riddle.audioEnable.desc': '出現小馬時背景播放警報，不顯示播放器控制列。',
    'riddle.audioUrl.title': '自訂警報音檔網址',
    'riddle.audioUrl.desc': '支援 http(s):// 或 data:audio/*，留空則使用預設警報音檔',
    'riddle.audioUrl.placeholder': URLS.DEFAULT_RIDDLE_AUDIO,
    'riddle.audioUrlInvalid': '音檔網址必須以 http://、https:// 或 data:audio 開頭',
    'riddle.audioVolume.title': '警報音量',
    'riddle.audioVolume.desc': '調整小馬答題警報播放音量',
    'riddle.audioLoop.title': '循環播放直到處理',
    'riddle.audioLoop.desc': '循環播放至切回分頁、點擊靜音或答題結束。',
    'riddle.fallbackBeep.title': '備援合成警報音',
    'riddle.fallbackBeep.desc': '音檔失敗時改以 Web Audio API 雙頻蜂鳴提醒。',
    'riddle.action.testAudio': '測試警報音',
    'riddle.action.stopAudio': '停止播放',
    'riddle.audioTesting': '正在背景測試播放警報音…',
    'riddle.audioStopped': '已停止播放警報音',
    'riddle.section.notify': '通知與彈窗',
    'riddle.notifyEnable.title': '啟用桌面通知',
    'riddle.notifyEnable.desc': '出現小馬答題時透過 GM_notification / 瀏覽器通知發送緊急提醒',
    'riddle.focusNotify.title': '通知時聚焦分頁',
    'riddle.focusNotify.desc': '發送通知時高亮並聚焦此分頁（需 GM_notification）。',
    'riddle.popup.title': '使用獨立彈窗答題',
    'riddle.popup.desc': '以獨立視窗作答並自動重整原頁（需允許彈出視窗）。',
    'riddle.action.testNotify': '測試桌面通知',
    'riddle.action.testPopup': '測試彈窗權限',
    'riddle.notifySent': '已發送測試桌面通知',
    'riddle.popupBlocked': '彈窗已被瀏覽器攔截，請允許此網站開啟彈出式視窗',
    'riddle.popupOk': '彈窗權限正常（測試視窗已自動關閉）',
    'riddle.section.auto': '逾時提交設定',
    'riddle.answerTime.title': '自動提交剩餘秒數門檻',
    'riddle.answerTime.desc': '剩餘 ≤ 此秒數時自動提交；設為 0 則不提前送出。',
    'riddle.answerChoose.title': '未勾選時隨機選擇數量',
    'riddle.answerChoose.desc': '逾時未勾選時隨機選 N 隻（上限 3；錯選懲罰較重，建議設 0）。',

    // 5. Tab 4：小馬答題記錄與燈箱
    'riddle.battleType.encounter': '遭遇戰',
    'riddle.battleType.arena': '競技場',
    'riddle.battleType.itemworld': '道具世界',
    'riddle.battleType.grindfest': '壓榨界 (GrindFest)',
    'riddle.battleType.ringofblood': '浴血擂台 (Ring of Blood)',
    'riddle.battleType.tower': '試煉之塔 (Tower)',
    'riddle.battleType.unknown': '一般戰鬥',
    'riddleLogs.stat.total': '近 3 日小馬次數',
    'riddleLogs.stat.totalSub': '今日 {today} 次（保留近 3 天內）',
    'riddleLogs.stat.answered': '答題處理狀態',
    'riddleLogs.stat.answeredSub': '手動 {manual} · 自動 {auto} · 未送 {unsubmitted}',
    'riddleLogs.stat.topType': '主要戰鬥類型',
    'riddleLogs.stat.topTypeNone': '尚無戰鬥類型統計',
    'riddleLogs.section.list': '小馬答題詳細記錄（近 3 日）',
    'riddleLogs.section.listSub': '顯示範圍：{scope}｜共 {count} 筆記錄',
    'riddleLogs.action.refresh': '重新整理',
    'riddleLogs.action.clear': '清除全部記錄',
    'riddleLogs.action.deleteOne': '刪除此筆',
    'riddleLogs.refreshed': '已同步最新小馬答題記錄',
    'riddleLogs.clearConfirm': '確定要清除 IndexedDB 中儲存的近 3 日小馬答題記錄嗎？',
    'riddleLogs.cleared': '已清除所有小馬答題記錄',
    'riddleLogs.deletedOne': '已刪除該筆小馬答題記錄',
    'riddleLogs.filter.allDays': '全部 3 日',
    'riddleLogs.filter.today': '今日',
    'riddleLogs.filter.yesterday': '昨日',
    'riddleLogs.filter.dayBefore': '前日',
    'riddleLogs.filter.allTypes': '全部類型',
    'riddleLogs.status.manual': '手動送出',
    'riddleLogs.status.telegram': 'Telegram 送出',
    'riddleLogs.status.auto_checked': '自動送出（已勾選）',
    'riddleLogs.status.auto_random': '自動隨機猜測',
    'riddleLogs.status.auto_empty': '自動空交送出',
    'riddleLogs.status.pending': '待作答',
    'riddleLogs.status.unsubmitted': '未送出結束',
    'riddleLogs.field.options': '答題選項',
    'riddleLogs.field.noOption': '未勾選任何選項',
    'riddleLogs.field.noImg': '無圖片資料',
    'riddleLogs.field.imgZoom': '放大檢視',
    'riddleLogs.field.blobStored': 'Blob {size}',
    'riddleLogs.field.blobEvicted': '未擷取到可用圖片 Blob（不重抓 src URL）',
    'riddleLogs.empty': '近 3 日內尚無符合篩選條件的小馬答題記錄',
    'riddleLogs.lightbox.title': '小馬答題圖片檢視',
    'riddlePopup.zoomHint': '點擊放大檢視 (1200px)',

    // 6. 系統通知、頁籤標題與維護頁
    'riddle.titlePrefix': '[小馬 {sec}s]',
    'notify.riddle.title': '【緊急】小馬答題出現！',
    'notify.riddle.body': '偵測到 Riddlemaster 小馬答題，請立即返回分頁作答！',
    'notify.test.title': 'HV 助手通知測試',
    'notify.test.body': '如果您看到此通知，代表桌面通知功能運作正常。',
    'maintain.title': '[維護] {remain}',
  });

  // 內建向量圖示（Material Symbols 風格，零外部字型相依）
  const ICONS = Object.freeze({
    settings: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    swords: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.92 5H5l9 9 1-.94m4.96 6.06-.84.84a.996.996 0 0 1-1.41 0l-3.12-3.12-2.68 2.66-1.41-1.41 1.42-1.42L3 7.75V3h4.75l8.92 8.92 1.42-1.42 1.41 1.41-2.67 2.67 3.12 3.12c.4.4.4 1.03.01 1.42z"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>',
    alarm: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>',
    volumeOff: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>',
    theme: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5a1 1 0 0 0-1 1v2a1 1 0 0 0 2 0V3a1 1 0 0 0-1-1zm0 17a1 1 0 0 0-1 1v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-1-1zM4.22 5.64l1.42 1.42a1 1 0 1 0 1.41-1.41L5.64 4.22a1 1 0 0 0-1.42 1.42zm12.72 12.72 1.42 1.42a1 1 0 1 0 1.41-1.41l-1.42-1.42a1 1 0 0 0-1.41 1.41zM2 12a1 1 0 0 0 1 1h2a1 1 0 0 0 0-2H3a1 1 0 0 0-1 1zm17 0a1 1 0 0 0 1 1h2a1 1 0 0 0 0-2h-2a1 1 0 0 0-1 1zM5.64 19.78l1.42-1.42a1 1 0 1 0-1.41-1.41l-1.42 1.42a1 1 0 0 0 1.41 1.41zM18.36 7.05l1.42-1.42a1 1 0 1 0-1.41-1.41l-1.42 1.42a1 1 0 0 0 1.41 1.41z"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg>',
    openInNew: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>',
    zoomIn: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zm.5-7H9v2H7v1h2v2h1v-2h2V9h-2V7z"/></svg>',
    compact: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 11h16v2H4z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78 3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/></svg>',
  });

  // ============================================================================
  // 3. MATERIAL 3 + FLUTTER DESIGN SYSTEM STYLESHEET (外置 CSS，由 @resource 載入)
  // ============================================================================

  const loadM3Styles = () => {
    if (typeof GM_getResourceText === 'function') {
      try {
        const css = GM_getResourceText('M3_CSS');
        if (typeof css === 'string' && css.trim()) return css;
      } catch (err) {
        console.warn(`[${SCRIPT_PREFIX}] Failed to load M3_CSS resource:`, err);
      }
    }
    return '';
  };

  // ============================================================================
  // 4. CORE UTILITIES & I18N HELPER
  // ============================================================================

  const t = (key, params = null) => {
    let text = I18N[key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  };

  /**
   * 通用工具類別（純函式與跨模組輔助方法集中管理）。
   */
  class Utils {
    static clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    }

    static sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
    }

    static shuffleArray(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    static isHVHost(host) {
      return host === HOSTS.HV || host === HOSTS.ALT_HV;
    }

    /**
     * 正規化遭遇戰 URL：去除域名（兼容 hentaiverse.org 與 alt.hentaiverse.org）與前導斜線。
     * @param {string} rawUrl
     * @returns {string}
     */
    static normalizeEncounterUrl(rawUrl) {
      if (!rawUrl || typeof rawUrl !== 'string') return '';
      const trimmed = rawUrl.trim();
      if (!trimmed) return '';
      try {
        const parsed = new URL(trimmed, URLS.DEFAULT_HV_ORIGIN);
        if (Utils.isHVHost(parsed.host)) {
          return `${parsed.pathname}${parsed.search}`.replace(/^\/+/, '');
        }
        return trimmed;
      } catch {
        return trimmed.replace(/^\/+/, '');
      }
    }

    /**
     * 將 inline data: URL 於本地解碼為 Blob（零網路請求）。
     * @param {string} dataUrl
     * @returns {Blob|null}
     */
    static dataUrlToBlob(dataUrl) {
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null;
      try {
        const commaIdx = dataUrl.indexOf(',');
        if (commaIdx === -1) return null;
        const meta = dataUrl.slice(5, commaIdx);
        const rawData = dataUrl.slice(commaIdx + 1);
        const isBase64 = /;base64/i.test(meta);
        const mime = meta.split(';')[0] || 'image/webp';
        let bytes;
        if (isBase64) {
          const binary = atob(rawData);
          bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i);
          }
        } else {
          bytes = new TextEncoder().encode(decodeURIComponent(rawData));
        }
        return new Blob([bytes], { type: mime });
      } catch {
        return null;
      }
    }

    /**
     * 僅從本地或瀏覽器 HTTP 快取將 imgUrl/imgSrc 解析為 Blob（絕不對伺服器發出新請求）。
     * @param {string} imgUrl
     * @returns {Promise<Blob|null>}
     */
    static async resolveBlobFromImgUrlLocal(imgUrl) {
      if (!imgUrl || typeof imgUrl !== 'string') return null;
      const trimmed = imgUrl.trim();
      if (!trimmed) return null;

      if (trimmed.startsWith('data:')) {
        return Utils.dataUrlToBlob(trimmed);
      }

      if (trimmed.startsWith('blob:')) {
        try {
          const res = await fetch(trimmed);
          if (res.ok) {
            const b = await res.blob();
            if (b && b.size > 0) return b;
          }
        } catch { /* ignore */ }
        return null;
      }

      try {
        const resolvedUrl = new URL(trimmed, window.location.href);
        if (resolvedUrl.origin === window.location.origin && Utils.isHVHost(resolvedUrl.host)) {
          const res = await fetch(resolvedUrl.href, {
            cache: 'only-if-cached',
            mode: 'same-origin',
          });
          if (res.ok) {
            const b = await res.blob();
            if (b && b.size > 0) return b;
          }
        }
      } catch { /* cache miss — intentionally do not hit network */ }

      return null;
    }

    /**
     * 複製純文字至剪貼簿（優先使用 Clipboard API，失敗時以隱藏 textarea 回退）。
     * @param {string} text
     */
    static copyToClipboard(text) {
      const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch { /* ignore */ }
        ta.remove();
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).catch(fallback);
      } else {
        fallback();
      }
    }
  }

  const TimeUtils = Object.freeze({
    now: () => Date.now(),

    getUTCDayIndex: (ms = Date.now()) => Math.floor(ms / TIME.DAY),

    getUTCDateKey: (ms = Date.now()) => {
      const d = new Date(ms);
      return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
    },

    getUTCShortDate: (ms = Date.now()) => {
      const d = new Date(ms);
      return `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')}`;
    },

    isSameUTCDay: (a, b = Date.now()) => {
      if (!a || !Number.isFinite(a)) return false;
      return TimeUtils.getUTCDateKey(a) === TimeUtils.getUTCDateKey(b);
    },

    getLocalDateKey: (ms = Date.now()) => {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },

    getLocalShortDate: (ms = Date.now()) => {
      const d = new Date(ms);
      return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
    },

    getRecentLocalDateKeys: (days = LIMITS.RETENTION_DAYS, now = Date.now()) => {
      const base = new Date(now);
      base.setHours(12, 0, 0, 0);
      const keys = [];
      for (let i = 0; i < days; i += 1) {
        const ts = base.getTime() - i * TIME.DAY;
        keys.push({
          offset: i,
          dateKey: TimeUtils.getLocalDateKey(ts),
          shortDate: TimeUtils.getLocalShortDate(ts),
        });
      }
      return keys;
    },

    formatBytes: (bytes) => {
      const n = Number(bytes);
      if (!Number.isFinite(n) || n <= 0) return '0 B';
      if (n < 1024) return `${n} B`;
      if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
      return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    },

    isWithinUTCDays: (ts, days = LIMITS.RETENTION_DAYS, now = Date.now()) => {
      if (!ts || !Number.isFinite(ts)) return false;
      const diff = TimeUtils.getUTCDayIndex(now) - TimeUtils.getUTCDayIndex(ts);
      return diff >= -1 && diff < days;
    },

    getRecentUTCDateKeys: (days = LIMITS.RETENTION_DAYS, now = Date.now()) => {
      const keys = [];
      for (let i = 0; i < days; i += 1) {
        const ts = now - i * TIME.DAY;
        keys.push({
          offset: i,
          dateKey: TimeUtils.getUTCDateKey(ts),
          shortDate: TimeUtils.getUTCShortDate(ts),
        });
      }
      return keys;
    },

    getNextUTCMidnightMs: (ms = Date.now()) => {
      return (Math.floor(ms / TIME.DAY) + 1) * TIME.DAY;
    },

    formatDuration: (ms, quick = false) => {
      const safe = Math.max(0, ms);
      const pad2 = (n) => String(Math.floor(n)).padStart(2, '0');
      const hours = Math.floor(safe / TIME.HOUR);
      const mins = Math.floor((safe % TIME.HOUR) / TIME.MIN);
      const secs = Math.floor((safe % TIME.MIN) / TIME.SEC);
      const centis = Math.floor((safe % TIME.SEC) / 10);

      if (hours > 0) {
        const sep = quick && (secs % 2 === 1) ? '.' : ':';
        return `${pad2(hours)}${sep}${pad2(mins)}`;
      }
      if (quick && safe < TIME.MIN) {
        return `${pad2(secs)}.${pad2(centis)}`;
      }
      return `${pad2(mins)}:${pad2(secs)}`;
    },

    formatDurationHMS: (ms) => {
      const safe = Math.max(0, ms);
      const pad2 = (n) => String(Math.floor(n)).padStart(2, '0');
      const hours = Math.floor(safe / TIME.HOUR);
      const mins = Math.floor((safe % TIME.HOUR) / TIME.MIN);
      const secs = Math.floor((safe % TIME.MIN) / TIME.SEC);
      return `${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
    },

    formatLocalDateTime: (ms) => {
      if (!ms || !Number.isFinite(ms)) return t('logs.na');
      const d = new Date(ms);
      const pad2 = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    },

    formatShortLocalDateTime: (ms) => {
      if (!ms || !Number.isFinite(ms)) return t('logs.na');
      const d = new Date(ms);
      const pad2 = (n) => String(n).padStart(2, '0');
      return `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    },

    formatLocalTime: (ms) => {
      if (!ms || !Number.isFinite(ms)) return t('logs.na');
      const d = new Date(ms);
      const pad2 = (n) => String(n).padStart(2, '0');
      return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    },

    formatUTCTime: (ms) => {
      if (!ms || !Number.isFinite(ms)) return t('logs.na');
      const d = new Date(ms);
      const pad2 = (n) => String(n).padStart(2, '0');
      return `UTC ${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`;
    },

    formatRelativeAgo: (ms, now = Date.now()) => {
      if (!ms || !Number.isFinite(ms)) return '';
      const diff = Math.max(0, now - ms);
      if (diff < 10 * TIME.SEC) return t('logs.timeAgo.justNow');
      if (diff < TIME.MIN) return t('logs.timeAgo.sec', { s: Math.floor(diff / TIME.SEC) });
      if (diff < TIME.HOUR) return t('logs.timeAgo.min', { m: Math.floor(diff / TIME.MIN) });
      if (diff < TIME.DAY) {
        const h = Math.floor(diff / TIME.HOUR);
        const m = Math.floor((diff % TIME.HOUR) / TIME.MIN);
        return t('logs.timeAgo.hour', { h, m });
      }
      const d = Math.floor(diff / TIME.DAY);
      const h = Math.floor((diff % TIME.DAY) / TIME.HOUR);
      return t('logs.timeAgo.day', { d, h });
    },

    formatCompactElapsed: (ms) => {
      if (!Number.isFinite(ms) || ms < 0) return t('logs.na');
      if (ms < 10 * TIME.SEC) return `${(ms / TIME.SEC).toFixed(1)}s`;
      if (ms < TIME.MIN) return `${Math.round(ms / TIME.SEC)}s`;
      if (ms < TIME.HOUR) {
        const m = Math.floor(ms / TIME.MIN);
        const s = Math.floor((ms % TIME.MIN) / TIME.SEC);
        return `${m}m ${String(s).padStart(2, '0')}s`;
      }
      const h = Math.floor(ms / TIME.HOUR);
      const m = Math.floor((ms % TIME.HOUR) / TIME.MIN);
      return `${h}h ${String(m).padStart(2, '0')}m`;
    },
  });

  // ============================================================================
  // 5. INDEPENDENT WORKER HEARTBEAT (用於戰鬥頁面小馬答題獨立執行緒偵測)
  // ============================================================================

  class WorkerHeartbeat {
    constructor(intervalMs, onTick) {
      this.intervalMs = Math.max(100, intervalMs);
      this.onTick = onTick;
      this.worker = null;
      this.workerUrl = null;
      this.fallbackTimer = null;
      this.running = false;
    }

    start() {
      if (this.running) return;
      this.running = true;

      try {
        const workerSource = `
          let timerId = null;
          self.onmessage = (event) => {
            const { cmd, interval } = event.data || {};
            if (cmd === 'start') {
              if (timerId !== null) clearInterval(timerId);
              timerId = setInterval(() => self.postMessage({ type: 'tick', ts: Date.now() }), interval);
            } else if (cmd === 'stop') {
              if (timerId !== null) clearInterval(timerId);
              timerId = null;
            }
          };
        `;
        const blob = new Blob([workerSource], { type: 'application/javascript' });
        this.workerUrl = URL.createObjectURL(blob);
        this.worker = new Worker(this.workerUrl);
        this.worker.onmessage = () => {
          if (this.running) this.onTick();
        };
        this.worker.onerror = () => {
          this._fallbackToInterval();
        };
        this.worker.postMessage({ cmd: 'start', interval: this.intervalMs });
      } catch {
        this._fallbackToInterval();
      }
    }

    _fallbackToInterval() {
      this._cleanupWorker();
      if (!this.running || this.fallbackTimer !== null) return;
      this.fallbackTimer = setInterval(() => {
        if (this.running) this.onTick();
      }, this.intervalMs);
    }

    _cleanupWorker() {
      if (this.worker) {
        try {
          this.worker.postMessage({ cmd: 'stop' });
          this.worker.terminate();
        } catch { /* ignore */ }
        this.worker = null;
      }
      if (this.workerUrl) {
        try { URL.revokeObjectURL(this.workerUrl); } catch { /* ignore */ }
        this.workerUrl = null;
      }
    }

    stop() {
      this.running = false;
      this._cleanupWorker();
      if (this.fallbackTimer !== null) {
        clearInterval(this.fallbackTimer);
        this.fallbackTimer = null;
      }
    }
  }

  // ============================================================================
  // 6. STORAGE & MIGRATION SERVICE (相容原腳本 GM Storage 與 hvER_* 雙向同步)
  // ============================================================================

  const RIDDLE_IDB = Object.freeze({
    DB_NAME: 'hvER_riddlemaster_db',
    DB_VERSION: 2,
    STORE_NAME: 'records',
    AUDIO_STORE_NAME: 'audio_cache',
  });

  class RiddleIndexedDB {
    constructor() {
      this.dbPromise = null;
    }

    isSupported() {
      return typeof indexedDB !== 'undefined' && indexedDB !== null;
    }

    _open() {
      if (!this.isSupported()) return Promise.resolve(null);
      if (this.dbPromise) return this.dbPromise;
      this.dbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(RIDDLE_IDB.DB_NAME, RIDDLE_IDB.DB_VERSION);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(RIDDLE_IDB.STORE_NAME)) {
              db.createObjectStore(RIDDLE_IDB.STORE_NAME, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains(RIDDLE_IDB.AUDIO_STORE_NAME)) {
              db.createObjectStore(RIDDLE_IDB.AUDIO_STORE_NAME, { keyPath: 'url' });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => {
            this.dbPromise = null;
            resolve(null);
          };
        } catch {
          this.dbPromise = null;
          resolve(null);
        }
      });
      return this.dbPromise;
    }

    async getAll() {
      const db = await this._open();
      if (!db) return [];
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(RIDDLE_IDB.STORE_NAME, 'readonly');
          const req = tx.objectStore(RIDDLE_IDB.STORE_NAME).getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => resolve([]);
        } catch {
          resolve([]);
        }
      });
    }

    async put(record) {
      const db = await this._open();
      if (!db || !record?.id) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(RIDDLE_IDB.STORE_NAME, 'readwrite');
          tx.objectStore(RIDDLE_IDB.STORE_NAME).put(record);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }

    async delete(id) {
      const db = await this._open();
      if (!db || !id) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(RIDDLE_IDB.STORE_NAME, 'readwrite');
          tx.objectStore(RIDDLE_IDB.STORE_NAME).delete(id);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }

    async clear() {
      const db = await this._open();
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(RIDDLE_IDB.STORE_NAME, 'readwrite');
          tx.objectStore(RIDDLE_IDB.STORE_NAME).clear();
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }

    async getAudio(url) {
      const db = await this._open();
      if (!db || !url) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(RIDDLE_IDB.AUDIO_STORE_NAME, 'readonly');
          const req = tx.objectStore(RIDDLE_IDB.AUDIO_STORE_NAME).get(url);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    }

    async putAudio(url, blob) {
      const db = await this._open();
      if (!db || !url || !(blob instanceof Blob) || blob.size === 0) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(RIDDLE_IDB.AUDIO_STORE_NAME, 'readwrite');
          tx.objectStore(RIDDLE_IDB.AUDIO_STORE_NAME).put({
            url,
            blob,
            type: blob.type || '',
            size: blob.size || 0,
            updatedAt: Date.now(),
          });
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
          tx.onabort = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
    }
  }

  class StorageService {
    constructor() {
      this.hasGM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
      this.listeners = new Set();
      this._subscribed = false;
      this.encounterCache = null;
      this.encounterCacheDay = null;
      this.riddleDB = new RiddleIndexedDB();
      this.riddleCache = [];
    }

    async getCachedAudio(url) {
      return this.riddleDB.getAudio(url);
    }

    async saveCachedAudio(url, blob) {
      return this.riddleDB.putAudio(url, blob);
    }

    invalidateEncounterCache() {
      this.encounterCache = null;
      this.encounterCacheDay = null;
    }

    _normalize(val) {
      if (val === undefined || val === null) return val;
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
          try { return JSON.parse(trimmed); } catch { return val; }
        }
        return val;
      }
      if (typeof val === 'object') {
        try { return JSON.parse(JSON.stringify(val)); } catch { return val; }
      }
      return val;
    }

    _localFallbackKey(key) {
      return key.startsWith('hvER_') ? key : `hvER_${key}`;
    }

    _readRawLocal(key) {
      try {
        const primary = window.localStorage.getItem(this._localFallbackKey(key));
        if (primary !== null) return primary;
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    }

    _writeLocalMirror(key, value) {
      try {
        const serialized = typeof value === 'string' ? value : JSON.stringify(value);
        window.localStorage.setItem(this._localFallbackKey(key), serialized);
      } catch { /* ignore */ }
    }

    gmGet(key, fallback = undefined) {
      if (!this.hasGM) {
        const raw = this._readRawLocal(key);
        return raw === null ? fallback : this._normalize(raw);
      }
      try {
        const val = GM_getValue(key, undefined);
        if (val !== undefined) return this._normalize(val);
        if (key.startsWith('hvER_')) {
          const rawLocal = this._readRawLocal(key);
          if (rawLocal !== null) return this._normalize(rawLocal);
        }
        return fallback;
      } catch {
        return fallback;
      }
    }

    gmSet(key, value) {
      if (!this.hasGM) {
        this._writeLocalMirror(key, value);
        return value;
      }
      try {
        GM_setValue(key, value);
      } catch (err) {
        console.error(`[${SCRIPT_PREFIX}] GM_setValue failed for ${key}:`, err);
      }
      if (
        key.startsWith('hvER_') &&
        key !== STORAGE_KEYS.HVER_ENCOUNTER &&
        key !== STORAGE_KEYS.RIDDLEMASTER
      ) {
        this._writeLocalMirror(key, value);
      }
      return value;
    }

    gmDelete(key) {
      if (typeof GM_deleteValue === 'function') {
        try { GM_deleteValue(key); } catch { /* ignore */ }
      }
      try { window.localStorage.removeItem(key); } catch { /* ignore */ }
      try { window.localStorage.removeItem(this._localFallbackKey(key)); } catch { /* ignore */ }
    }

    localGetJson(key, fallback = null) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallback;
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    }

    localSetJson(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }

    // 載入設定（若無既有設定則建立預設值）
    loadOption() {
      const saved = this.gmGet(STORAGE_KEYS.OPTION, null);
      if (saved && typeof saved === 'object') {
        const clean = this._sanitizeOption({ ...DEFAULT_OPTION, ...saved, version: SCRIPT_VERSION });
        if (!this._readRawLocal(STORAGE_KEYS.OPTION)) {
          this._writeLocalMirror(STORAGE_KEYS.OPTION, clean);
        }
        return clean;
      }

      const clean = this._sanitizeOption({ ...DEFAULT_OPTION });
      this.saveOption(clean);
      return clean;
    }

    _sanitizeOption(opt) {
      return {
        version: SCRIPT_VERSION,
        encounter: Boolean(opt.encounter),
        encounterDisplay: Boolean(opt.encounterDisplay),
        encounterQuickCheck: Boolean(opt.encounterQuickCheck),
        encounterWaitCD: Utils.clamp(Math.round(Number(opt.encounterWaitCD) || 0), 0, 1800),
        encounterDelay: Utils.clamp(Math.round(Number(opt.encounterDelay) || 0), 0, 300),
        onIdleDelay: Utils.clamp(Math.round(Number(opt.onIdleDelay) || 0), 0, 300),
        altBattleFirst: Boolean(opt.altBattleFirst),
        keepAliveByAudio: Boolean(opt.keepAliveByAudio),
        riddleEnabled: Boolean(opt.riddleEnabled),
        riddleAudioEnabled: Boolean(opt.riddleAudioEnabled),
        riddleAudioUrl: typeof opt.riddleAudioUrl === 'string' ? opt.riddleAudioUrl.trim() : '',
        riddleAudioVolume: Utils.clamp(Math.round(Number(opt.riddleAudioVolume ?? 85)), 0, 100),
        riddleAudioLoop: Boolean(opt.riddleAudioLoop),
        riddleFallbackBeep: Boolean(opt.riddleFallbackBeep),
        riddleNotificationEnabled: Boolean(opt.riddleNotificationEnabled),
        riddleFocusNotification: Boolean(opt.riddleFocusNotification),
        riddlePopup: Boolean(opt.riddlePopup),
        riddleAnswerTime: Utils.clamp(Math.round(Number(opt.riddleAnswerTime ?? 5)), 0, 120),
        riddleAnswerChoose: Utils.clamp(Math.round(Number(opt.riddleAnswerChoose ?? 0)), 0, LIMITS.MAX_RIDDLE_ANSWERS),
        themeMode: opt.themeMode === 'dark' ? 'dark' : 'light',
        compactCard: Boolean(opt.compactCard),
      };
    }

    saveOption(option) {
      const clean = this._sanitizeOption(option);
      this.gmSet(STORAGE_KEYS.OPTION, clean);
      return clean;
    }

    // 合併 GM Storage (encounter & hvER_encounter) 與 localStorage，去重並保留近 3 日 (UTC+0) 記錄
    _mergeEncounterLists(lists, now = TimeUtils.now(), retentionDays = LIMITS.RETENTION_DAYS) {
      const flat = [];
      for (const list of lists) {
        const normalized = this._normalize(list);
        if (!Array.isArray(normalized)) continue;
        for (const item of normalized) {
          if (!item || typeof item !== 'object') continue;
          const timeVal = Number(item.time);
          if (!Number.isFinite(timeVal) || timeVal <= 0) continue;
          const entry = { time: timeVal };
          if (typeof item.url === 'string' && item.url.trim()) {
            entry.url = Utils.normalizeEncounterUrl(item.url);
          }
          if (Number.isFinite(Number(item.encountered)) && Number(item.encountered) > 0) {
            entry.encountered = Number(item.encountered);
          }
          flat.push(entry);
        }
      }

      const byKey = new Map();
      for (const entry of flat) {
        if (!TimeUtils.isWithinUTCDays(entry.time, retentionDays, now)) continue;
        const key = entry.url ? `url:${entry.url}` : `dawn:${TimeUtils.getUTCDateKey(entry.time)}`;
        const prev = byKey.get(key);
        if (!prev) {
          byKey.set(key, { ...entry });
        } else {
          prev.time = Math.max(prev.time, entry.time);
          if (entry.encountered || prev.encountered) {
            prev.encountered = Math.max(prev.encountered || 0, entry.encountered || 0);
          }
        }
      }

      return Array.from(byKey.values()).sort((a, b) => b.time - a.time);
    }

    // 取得近 3 日全部遭遇戰記錄（整合 GM hvER_encounter 與 localStorage hvER_encounter，具同日記憶體快取）
    getAllEncounters(now = TimeUtils.now(), { force = false } = {}) {
      const dayKey = TimeUtils.getUTCDateKey(now);
      if (!force && this.encounterCache !== null && this.encounterCacheDay === dayKey) {
        return this.encounterCache;
      }
      const gmHvErList = this.gmGet(STORAGE_KEYS.HVER_ENCOUNTER, []);
      const localList = this.localGetJson(STORAGE_KEYS.HVER_ENCOUNTER, []);
      const merged = this._mergeEncounterLists([gmHvErList, localList], now);
      this.encounterCache = merged;
      this.encounterCacheDay = dayKey;
      return merged;
    }

    // 取得今日 (UTC+0) 遭遇戰記錄（供每日 24 場上限與 30 分鐘冷卻計算使用）
    getEncounters(now = TimeUtils.now()) {
      return this.getAllEncounters(now).filter((e) => TimeUtils.isSameUTCDay(e.time, now));
    }

    // 將合併後的近 3 日遭遇戰記錄同步寫入 GM hvER_encounter 與 localStorage['hvER_encounter']
    saveEncounters(records, { replace = false, now = TimeUtils.now() } = {}) {
      const merged = replace
        ? this._mergeEncounterLists([records], now)
        : this._mergeEncounterLists([
            this.gmGet(STORAGE_KEYS.HVER_ENCOUNTER, []),
            this.localGetJson(STORAGE_KEYS.HVER_ENCOUNTER, []),
            records,
          ], now);

      this.encounterCache = merged;
      this.encounterCacheDay = TimeUtils.getUTCDateKey(now);
      this.gmSet(STORAGE_KEYS.HVER_ENCOUNTER, merged);
      this.localSetJson(STORAGE_KEYS.HVER_ENCOUNTER, merged);
      return merged;
    }

    // 啟動時同步既有 localStorage 與 GM hvER_encounter 並補齊 lastEH
    syncInitialEncounters(now = TimeUtils.now()) {
      const merged = this.getAllEncounters(now, { force: true });
      if (merged.length > 0) {
        this.gmSet(STORAGE_KEYS.HVER_ENCOUNTER, merged);
        this.localSetJson(STORAGE_KEYS.HVER_ENCOUNTER, merged);

        const newestTime = merged[0]?.time || 0;
        const storedLastEH = this.getLastEH();
        if (newestTime > storedLastEH) {
          this.setLastEH(newestTime);
        }
      }
      return merged;
    }

    clearEncounters() {
      this.encounterCache = [];
      this.encounterCacheDay = TimeUtils.getUTCDateKey(TimeUtils.now());
      this.gmSet(STORAGE_KEYS.HVER_ENCOUNTER, []);
      this.localSetJson(STORAGE_KEYS.HVER_ENCOUNTER, []);
      this.gmSet(STORAGE_KEYS.LAST_EH, 0);
    }

    // ---------- 小馬答題（hvER_riddlemaster）3 日內記錄同步儲存 ----------
    _isWithinRiddleRetention(ts, now = TimeUtils.now(), retentionDays = LIMITS.RETENTION_DAYS) {
      if (!Number.isFinite(ts) || ts <= 0) return false;
      const diff = now - ts;
      return diff >= -TIME.DAY && diff <= retentionDays * TIME.DAY;
    }

    _sanitizeRiddleRecord(item) {
      if (!item || typeof item !== 'object') return null;
      const timeVal = Number(item.time);
      if (!Number.isFinite(timeVal) || timeVal <= 0) return null;

      const options = Array.isArray(item.options)
        ? item.options
            .map((opt) => {
              if (typeof opt === 'string') {
                const v = opt.trim();
                return v ? { value: v, label: RIDDLE_PONY_NAMES[v.toLowerCase()] || v } : null;
              }
              if (opt && typeof opt === 'object' && typeof opt.value === 'string') {
                const v = opt.value.trim();
                if (!v) return null;
                const label = typeof opt.label === 'string' && opt.label.trim()
                  ? opt.label.trim()
                  : (RIDDLE_PONY_NAMES[v.toLowerCase()] || v);
                return { value: v, label };
              }
              return null;
            })
            .filter(Boolean)
        : [];

      const selectedOptions = Array.isArray(item.selectedOptions)
        ? Array.from(new Set(item.selectedOptions.map((v) => String(v || '').trim()).filter(Boolean)))
        : [];

      const validBattleTypes = new Set(Object.values(BATTLE_TYPES));
      const battleType = validBattleTypes.has(item.battleType) ? item.battleType : BATTLE_TYPES.UNKNOWN;
      const validStatuses = new Set(['pending', 'submitted', 'unsubmitted']);
      const status = validStatuses.has(item.status) ? item.status : 'pending';
      const validModes = new Set(['pending', 'manual', 'auto_checked', 'auto_random', 'auto_empty', 'unsubmitted']);
      const submitMode = validModes.has(item.submitMode) ? item.submitMode : (status === 'submitted' ? 'manual' : status);
      const submittedAt = Number.isFinite(Number(item.submittedAt)) && Number(item.submittedAt) > 0
        ? Number(item.submittedAt)
        : 0;

      const imgSrc = typeof item.imgSrc === 'string' ? item.imgSrc.trim() : '';
      let imgBlob = null;
      if (typeof Blob !== 'undefined' && item.imgBlob instanceof Blob && item.imgBlob.size > 0) {
        imgBlob = item.imgBlob;
      } else if (typeof item.imgBlob === 'string' && item.imgBlob.startsWith('data:')) {
        imgBlob = Utils.dataUrlToBlob(item.imgBlob);
      }
      const imgMimeType = (typeof item.imgMimeType === 'string' && item.imgMimeType.trim()) || (imgBlob ? imgBlob.type : '');
      const imgSize = (imgBlob ? imgBlob.size : 0) || (Number.isFinite(Number(item.imgSize)) && Number(item.imgSize) > 0 ? Number(item.imgSize) : 0);

      const signature = typeof item.signature === 'string' ? item.signature.trim() : '';
      const id = typeof item.id === 'string' && item.id.trim()
        ? item.id.trim()
        : `rm_${timeVal}_${Math.random().toString(36).slice(2, 8)}`;

      return {
        id,
        time: timeVal,
        signature,
        world: item.world === 'isekai' ? 'isekai' : 'persistent',
        battleType,
        battleTypeLabel: typeof item.battleTypeLabel === 'string' && item.battleTypeLabel.trim()
          ? item.battleTypeLabel.trim()
          : t(`riddle.battleType.${battleType}`),
        battleUrl: typeof item.battleUrl === 'string' ? item.battleUrl.trim() : '',
        options,
        selectedOptions,
        status,
        submitMode,
        submittedAt,
        imgSrc,
        imgBlob,
        imgMimeType,
        imgSize,
        imgEvicted: Boolean(item.imgEvicted) && !imgBlob,
      };
    }

    _mergeRiddlePair(prev, next) {
      const statusRank = { pending: 1, unsubmitted: 2, submitted: 3 };
      const modeRank = { pending: 1, unsubmitted: 2, manual: 3, auto_checked: 4, auto_random: 4, auto_empty: 4 };
      const prevRank = statusRank[prev.status] || 0;
      const nextRank = statusRank[next.status] || 0;
      const winner = nextRank >= prevRank ? next : prev;
      const loser = winner === next ? prev : next;

      const useNextBattle = prev.battleType === BATTLE_TYPES.UNKNOWN && next.battleType !== BATTLE_TYPES.UNKNOWN;
      const battleType = useNextBattle ? next.battleType : (prev.battleType !== BATTLE_TYPES.UNKNOWN ? prev.battleType : next.battleType);
      const battleTypeLabel = useNextBattle
        ? next.battleTypeLabel
        : (prev.battleType !== BATTLE_TYPES.UNKNOWN ? prev.battleTypeLabel : next.battleTypeLabel);

      const imgBlob = next.imgBlob || prev.imgBlob || null;
      const imgMimeType = (next.imgBlob ? next.imgMimeType : prev.imgMimeType) || next.imgMimeType || prev.imgMimeType || '';
      const imgSize = (next.imgBlob ? next.imgSize : prev.imgSize) || next.imgSize || prev.imgSize || 0;

      let selectedOptions = winner.selectedOptions;
      if (selectedOptions.length === 0 && loser.selectedOptions.length > 0 && winner.status === 'pending') {
        selectedOptions = loser.selectedOptions;
      } else if (next.status === 'pending' && prev.status === 'pending' && next.submittedAt >= prev.submittedAt) {
        selectedOptions = next.selectedOptions;
      }

      const finalStatus = nextRank >= prevRank ? next.status : prev.status;
      const finalMode = (modeRank[next.submitMode] || 0) >= (modeRank[prev.submitMode] || 0)
        ? next.submitMode
        : prev.submitMode;

      return {
        id: prev.id,
        time: Math.min(prev.time, next.time),
        signature: next.signature || prev.signature,
        world: next.world || prev.world,
        battleType,
        battleTypeLabel,
        battleUrl: next.battleUrl || prev.battleUrl,
        options: next.options.length > 0 ? next.options : prev.options,
        selectedOptions: [...selectedOptions],
        status: finalStatus,
        submitMode: finalMode,
        submittedAt: Math.max(prev.submittedAt || 0, next.submittedAt || 0),
        imgSrc: next.imgSrc || prev.imgSrc,
        imgBlob,
        imgMimeType,
        imgSize,
        imgEvicted: !imgBlob && (Boolean(next.imgEvicted) || Boolean(prev.imgEvicted)),
      };
    }

    _mergeRiddleLists(lists, now = TimeUtils.now(), retentionDays = LIMITS.RETENTION_DAYS) {
      const flat = [];
      for (const list of lists) {
        const normalized = this._normalize(list);
        if (!Array.isArray(normalized)) continue;
        for (const item of normalized) {
          const clean = this._sanitizeRiddleRecord(item);
          if (!clean) continue;
          if (!this._isWithinRiddleRetention(clean.time, now, retentionDays)) continue;
          flat.push(clean);
        }
      }

      const records = [];
      for (const item of flat) {
        const matchIdx = records.findIndex((existing) => {
          if (existing.id === item.id) return true;
          if (
            existing.signature &&
            item.signature &&
            existing.signature === item.signature &&
            Math.abs(existing.time - item.time) <= 5 * TIME.MIN
          ) {
            return true;
          }
          return false;
        });
        if (matchIdx === -1) {
          records.push(item);
        } else {
          records[matchIdx] = this._mergeRiddlePair(records[matchIdx], item);
        }
      }

      return records.sort((a, b) => b.time - a.time);
    }

    _notifyListeners(key) {
      for (const fn of this.listeners) {
        try { fn(key); } catch (err) { console.error(err); }
      }
    }

    getAllRiddles(now = TimeUtils.now()) {
      return this.riddleCache.filter((item) => this._isWithinRiddleRetention(item.time, now));
    }

    saveRiddles(records, { replace = false, now = TimeUtils.now() } = {}) {
      const merged = replace
        ? this._mergeRiddleLists([records], now)
        : this._mergeRiddleLists([this.riddleCache, records], now);

      this.riddleCache = merged;
      for (const rec of merged) {
        this.riddleDB.put(rec).catch(() => {});
      }
      return merged;
    }

    upsertRiddleRecord(record, now = TimeUtils.now()) {
      const clean = this._sanitizeRiddleRecord(record);
      if (!clean) return this.getAllRiddles(now);
      const merged = this._mergeRiddleLists([this.riddleCache, [clean]], now);
      this.riddleCache = merged;
      const saved = merged.find((item) => item.id === clean.id || (clean.signature && item.signature === clean.signature && Math.abs(item.time - clean.time) <= 5 * TIME.MIN));
      if (saved) this.riddleDB.put(saved).catch(() => {});
      return merged;
    }

    updateRiddleRecord(id, patch, now = TimeUtils.now()) {
      if (!id) return null;
      const list = [...this.riddleCache];
      const idx = list.findIndex((item) => item.id === id || (patch?.signature && item.signature === patch.signature && Math.abs(item.time - now) <= 5 * TIME.MIN));
      if (idx === -1) return null;

      const updated = this._sanitizeRiddleRecord({
        ...list[idx],
        ...patch,
        id: list[idx].id,
        time: list[idx].time,
      });
      if (!updated) return null;

      list[idx] = updated;
      this.riddleCache = list.filter((item) => this._isWithinRiddleRetention(item.time, now)).sort((a, b) => b.time - a.time);
      this.riddleDB.put(updated).catch(() => {});
      return updated;
    }

    async backfillRiddleBlobFromCache(id, imgUrl, now = TimeUtils.now()) {
      if (!id || !imgUrl) return null;
      const resolved = await Utils.resolveBlobFromImgUrlLocal(imgUrl);
      if (!resolved || resolved.size === 0) return null;
      return this.updateRiddleRecord(id, {
        imgBlob: resolved,
        imgMimeType: resolved.type || '',
        imgSize: resolved.size,
        imgEvicted: false,
      }, now);
    }

    deleteRiddleRecord(id, now = TimeUtils.now()) {
      const list = this.riddleCache.filter((item) => item.id !== id);
      this.riddleCache = list.filter((item) => this._isWithinRiddleRetention(item.time, now)).sort((a, b) => b.time - a.time);
      this.riddleDB.delete(id).catch(() => {});
      return this.riddleCache;
    }

    clearRiddles() {
      this.riddleCache = [];
      this.riddleDB.clear().catch(() => {});
    }

    async syncInitialRiddles(now = TimeUtils.now()) {
      const idbList = await this.riddleDB.getAll();
      const merged = this._mergeRiddleLists([idbList, this.riddleCache], now);

      // 若偵測到 imgBlob 為空且有 imgSrc，嘗試僅從本地／快取解析並補存為 Blob（不發送網路請求）
      const backfilled = [];
      for (const rec of merged) {
        const srcUrl = rec.imgSrc || '';
        if (rec.imgBlob || !srcUrl) continue;
        const resolved = await Utils.resolveBlobFromImgUrlLocal(srcUrl);
        if (resolved && resolved.size > 0) {
          rec.imgBlob = resolved;
          rec.imgMimeType = resolved.type || rec.imgMimeType || '';
          rec.imgSize = resolved.size;
          rec.imgEvicted = false;
          backfilled.push(rec);
        }
      }

      this.riddleCache = merged;

      // 僅更新已補存紀錄與刪除過期紀錄，避免跨分頁全表 clear() 覆蓋
      const keepIds = new Set(merged.map((item) => item.id));
      for (const rec of backfilled) {
        await this.riddleDB.put(rec);
      }
      for (const old of idbList) {
        if (old?.id && !keepIds.has(old.id) && !this._isWithinRiddleRetention(Number(old.time), now)) {
          await this.riddleDB.delete(old.id);
        }
      }
      this._notifyListeners(STORAGE_KEYS.RIDDLEMASTER);
      return merged;
    }

    getLastEH() {
      const val = Number(this.gmGet(STORAGE_KEYS.LAST_EH, 0));
      return Number.isFinite(val) ? val : 0;
    }

    getEffectiveLastEH(allRecords = null) {
      const stored = this.getLastEH();
      const list = Array.isArray(allRecords) ? allRecords : this.getAllEncounters();
      let latestRecord = 0;
      for (const rec of list) {
        if (rec.time > latestRecord) latestRecord = rec.time;
      }
      return Math.max(stored, latestRecord);
    }

    setLastEH(ts = TimeUtils.now()) {
      this.gmSet(STORAGE_KEYS.LAST_EH, ts);
    }

    getOriginUrl() {
      const saved = this.gmGet(STORAGE_KEYS.URL, '');
      return typeof saved === 'string' && saved.startsWith('http') ? saved : '';
    }

    setOriginUrl(origin) {
      if (origin) this.gmSet(STORAGE_KEYS.URL, origin);
    }

    getLastUrl() {
      return this.gmGet(STORAGE_KEYS.LAST_URL, '') || URLS.DEFAULT_HV_ORIGIN;
    }

    setLastUrl(url) {
      if (url && typeof url === 'string') {
        this.gmSet(STORAGE_KEYS.LAST_URL, url);
      }
    }

    getBeforeEncounter() {
      const val = this.gmGet(STORAGE_KEYS.BEFORE_ENCOUNTER, 0);
      return typeof val === 'string' && val.startsWith('http') ? val : '';
    }

    setBeforeEncounter(val) {
      this.gmSet(STORAGE_KEYS.BEFORE_ENCOUNTER, val || 0);
    }

    getPersistentInBattle(now = TimeUtils.now()) {
      const state = this.gmGet(STORAGE_KEYS.PERSISTENT_IN_BATTLE, null);
      if (!state || typeof state !== 'object') return false;
      if (!state.active) return false;
      return (now - Number(state.updatedAt || 0)) <= TIME.BATTLE_STATE_TTL;
    }

    setPersistentInBattle(active) {
      this.gmSet(STORAGE_KEYS.PERSISTENT_IN_BATTLE, {
        active: Boolean(active),
        updatedAt: TimeUtils.now(),
      });
    }

    getOnRiddle() {
      try {
        return window.sessionStorage.getItem(STORAGE_KEYS.ON_RIDDLE) === '1';
      } catch {
        return false;
      }
    }

    setOnRiddle(flag) {
      try {
        if (flag) {
          window.sessionStorage.setItem(STORAGE_KEYS.ON_RIDDLE, '1');
        } else {
          window.sessionStorage.removeItem(STORAGE_KEYS.ON_RIDDLE);
        }
      } catch { /* ignore */ }
    }

    getPaused() {
      return Boolean(this.gmGet(STORAGE_KEYS.PAUSED, false));
    }

    setPaused(paused) {
      this.gmSet(STORAGE_KEYS.PAUSED, Boolean(paused));
    }

    getCardPosition() {
      const pos = this.gmGet(STORAGE_KEYS.CARD_POS, null);
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) return pos;
      return null;
    }

    setCardPosition(pos) {
      if (!pos) {
        this.gmDelete(STORAGE_KEYS.CARD_POS);
      } else {
        this.gmSet(STORAGE_KEYS.CARD_POS, { x: Math.round(pos.x), y: Math.round(pos.y) });
      }
    }

    subscribeChanges(callback) {
      this.listeners.add(callback);
      if (this._subscribed) return;
      this._subscribed = true;

      const notify = (key) => {
        if (key === STORAGE_KEYS.HVER_ENCOUNTER || key === STORAGE_KEYS.LAST_EH) {
          this.invalidateEncounterCache();
        }
        for (const fn of this.listeners) {
          try { fn(key); } catch (err) { console.error(err); }
        }
      };

      if (typeof GM_addValueChangeListener === 'function') {
        const watchedKeys = [
          STORAGE_KEYS.OPTION,
          STORAGE_KEYS.HVER_ENCOUNTER,
          STORAGE_KEYS.LAST_EH,
          STORAGE_KEYS.PAUSED,
        ];
        for (const key of watchedKeys) {
          try {
            GM_addValueChangeListener(key, (_name, _oldVal, _newVal, remote) => {
              if (remote) notify(key);
            });
          } catch { /* ignore */ }
        }
      }

      window.addEventListener('storage', (ev) => {
        if (ev.key === STORAGE_KEYS.HVER_ENCOUNTER) {
          notify(STORAGE_KEYS.HVER_ENCOUNTER);
        } else if (ev.key === STORAGE_KEYS.OPTION) {
          notify(STORAGE_KEYS.OPTION);
        } else if (ev.key === STORAGE_KEYS.PAUSED) {
          notify(STORAGE_KEYS.PAUSED);
        }
      });
    }
  }

  // ============================================================================
  // 7. RESILIENT DOM FINDER & PAGE CONTEXT CLASSIFIER (寬鬆容錯 DOM 偵測層)
  // ============================================================================

  const DomFinder = Object.freeze({
    safeQuery(root, selector) {
      if (!root || typeof root.querySelector !== 'function') return null;
      try { return root.querySelector(selector); } catch { return null; }
    },

    safeQueryAll(root, selector) {
      if (!root || typeof root.querySelectorAll !== 'function') return [];
      try { return Array.from(root.querySelectorAll(selector)); } catch { return []; }
    },

    isVisible(el) {
      if (!el || !el.isConnected || el.hidden === true) return false;
      if (el.style?.display === 'none' || el.style?.visibility === 'hidden') return false;
      if (el.offsetParent === null && el.getClientRects().length === 0) return false;
      return true;
    },

    findEventPane(doc = document) {
      return this.safeQuery(doc, SELECTORS.EVENT_PANE);
    },

    findEventEncounterLink(doc = document, eventPane = null) {
      const pane = eventPane || this.findEventPane(doc);
      if (pane) {
        return (
          this.safeQuery(pane, SELECTORS.EVENT_LINK_PREFERRED) ||
          this.safeQuery(pane, SELECTORS.EVENT_LINK_FALLBACK)
        );
      }
      // 若外層 #eventpane 名稱更動，仍於頁面中備援尋找遭遇戰連結
      return this.safeQuery(doc, 'a[href*="hentaiverse.org"][href*="encounter="]');
    },

    findRiddleContainer(doc = document) {
      return this.safeQuery(doc, SELECTORS.RIDDLE_CONTAINER);
    },

    findRiddleForm(doc = document) {
      const direct = this.safeQuery(doc, SELECTORS.RIDDLE_FORM);
      if (direct) return direct;
      const cb = this.safeQuery(doc, SELECTORS.RIDDLE_CHECKBOXES_PRIMARY);
      if (cb && typeof cb.closest === 'function') {
        const form = cb.closest('form');
        if (form) return form;
      }
      const submit = this.safeQuery(doc, SELECTORS.RIDDLE_SUBMIT_PRIMARY);
      if (submit && typeof submit.closest === 'function') {
        return submit.closest('form');
      }
      return null;
    },

    findRiddleCheckboxes(doc = document) {
      const primary = this.safeQueryAll(doc, SELECTORS.RIDDLE_CHECKBOXES_PRIMARY);
      if (primary.length > 0) return primary;
      const scope = this.findRiddleForm(doc) || this.findRiddleContainer(doc);
      return scope ? this.safeQueryAll(scope, SELECTORS.RIDDLE_CHECKBOXES_FALLBACK) : [];
    },

    findRiddleSubmitButton(doc = document) {
      const direct = this.safeQuery(doc, SELECTORS.RIDDLE_SUBMIT_PRIMARY);
      if (direct) return direct;
      const scope = this.findRiddleForm(doc) || this.findRiddleContainer(doc);
      return scope ? this.safeQuery(scope, SELECTORS.RIDDLE_SUBMIT_FALLBACK) : null;
    },

    findRiddleCounter(doc = document) {
      return this.safeQuery(doc, SELECTORS.RIDDLE_COUNTER);
    },

    findRiddleImage(doc = document) {
      const direct = this.safeQuery(doc, SELECTORS.RIDDLE_IMAGE);
      if (direct) return direct;
      const scope = this.findRiddleContainer(doc) || this.findRiddleForm(doc);
      if (!scope) return null;
      const imgs = this.safeQueryAll(scope, 'img');
      if (imgs.length === 0) return null;
      return imgs.find((img) => (img.naturalWidth || img.width || 0) >= 100) || imgs[0];
    },
  });

  const PageContext = {
    getHostType(loc = window.location) {
      if (loc.host === HOSTS.EH) return 'eh';
      if (loc.host === HOSTS.HV) return 'hv';
      if (loc.host === HOSTS.ALT_HV) return 'alt_hv';
      return 'unknown';
    },

    isHV(loc = window.location) {
      const h = this.getHostType(loc);
      return h === 'hv' || h === 'alt_hv';
    },

    isEH(loc = window.location) {
      return this.getHostType(loc) === 'eh';
    },

    isAltHV(loc = window.location) {
      return this.getHostType(loc) === 'alt_hv';
    },

    isIsekai(loc = window.location) {
      return /^\/isekai(\/|$)/i.test(loc.pathname);
    },

    isPersistent(loc = window.location) {
      return this.isHV(loc) && !this.isIsekai(loc);
    },

    isFrame() {
      return window.self !== window.top;
    },

    isEquipPage(loc = window.location) {
      return loc.href.includes('/equip/');
    },

    isEncounterUrl(loc = window.location) {
      return /[?&]s=Battle&ss=ba\b/i.test(loc.search || loc.href) || /[?&]encounter=/i.test(loc.search || loc.href);
    },

    isBattleEndUrl(loc = window.location) {
      return /[?&]s=Battle$/i.test(loc.href);
    },

    isBattleMainActive(doc = document) {
      return Boolean(DomFinder.safeQuery(doc, SELECTORS.BATTLE_MARKERS));
    },

    hasRiddle(doc = document) {
      // 戰鬥主畫面存在時，只檢查可見的小馬表單或選項（短路返回，避免多餘查詢）
      if (this.isBattleMainActive(doc)) {
        const form = DomFinder.findRiddleForm(doc);
        if (form && DomFinder.isVisible(form)) return true;
        const boxes = DomFinder.safeQueryAll(doc, SELECTORS.RIDDLE_CHECKBOXES_PRIMARY);
        return boxes.some((cb) => DomFinder.isVisible(cb));
      }

      const master = DomFinder.safeQuery(doc, '#riddlemaster, [id*="riddlemaster"]');
      if (master && DomFinder.isVisible(master)) return true;
      const form = DomFinder.findRiddleForm(doc);
      if (form && DomFinder.isVisible(form)) return true;
      const counter = DomFinder.findRiddleCounter(doc);
      if (counter && DomFinder.isVisible(counter)) return true;
      const boxes = DomFinder.safeQueryAll(doc, SELECTORS.RIDDLE_CHECKBOXES_PRIMARY);
      return boxes.some((cb) => DomFinder.isVisible(cb));
    },

    isInBattle(doc = document) {
      return this.isBattleMainActive(doc) || this.hasRiddle(doc);
    },

    hasNavbar(doc = document) {
      return Boolean(DomFinder.safeQuery(doc, SELECTORS.NAVBAR));
    },

    isMaintenance(doc = document, loc = window.location) {
      if (!this.isHV(loc) || this.isEquipPage(loc)) return false;
      return (
        !this.isInBattle(doc) &&
        !this.hasNavbar(doc) &&
        !DomFinder.safeQuery(doc, SELECTORS.PAGE_SHELL)
      );
    },
  };

  // ============================================================================
  // 7.5 BATTLE CONTEXT TRACKER (追蹤戰鬥類型：遭遇戰 / 競技場 / 道具世界 / 壓榨界等)
  // ============================================================================

  const BattleContextTracker = Object.freeze({
    _sessionKey(world) {
      return `${STORAGE_KEYS.SESSION_BATTLE_CTX}_${world}`;
    },

    _readSessionFrom(storageObj, world) {
      try {
        const raw = storageObj?.getItem(this._sessionKey(world));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        if ((TimeUtils.now() - Number(parsed.updatedAt || 0)) > 4 * TIME.HOUR) return null;
        return parsed;
      } catch {
        return null;
      }
    },

    _readSession(world) {
      return this._readSessionFrom(window.sessionStorage, world);
    },

    _readOpenerSession(world) {
      try {
        if (!window.opener || window.opener === window.self || window.opener.closed) return null;
        return this._readSessionFrom(window.opener.sessionStorage, world);
      } catch {
        return null;
      }
    },

    _writeSession(world, ctx) {
      try {
        window.sessionStorage.setItem(this._sessionKey(world), JSON.stringify(ctx));
      } catch { /* ignore */ }
    },

    _clearSession(world) {
      try {
        window.sessionStorage.removeItem(this._sessionKey(world));
      } catch { /* ignore */ }
    },

    detectFromUrl(urlStr) {
      if (!urlStr) return null;
      try {
        const u = new URL(urlStr, window.location.origin);
        if (u.searchParams.has('encounter')) return BATTLE_TYPES.ENCOUNTER;
        const ss = (u.searchParams.get('ss') || '').toLowerCase();
        if (ss === 'ba') return BATTLE_TYPES.ENCOUNTER;
        if (ss === 'ar') return BATTLE_TYPES.ARENA;
        if (ss === 'iw') return BATTLE_TYPES.ITEM_WORLD;
        if (ss === 'gf' || ss === 'gr') return BATTLE_TYPES.GRINDFEST;
        if (ss === 'rb') return BATTLE_TYPES.RING_OF_BLOOD;
        if (ss === 'tw' || ss === 'to') return BATTLE_TYPES.TOWER;
      } catch { /* ignore */ }
      return null;
    },

    detectFromDom(doc = document) {
      const text = DomFinder.safeQuery(doc, '#battle_top, #pane_round')?.textContent?.slice(0, 600) || '';
      if (!text.trim()) return null;

      if (/Initializing\s+random\s+encounter/i.test(text)) return BATTLE_TYPES.ENCOUNTER;
      if (/Initializing\s+Item\s+World/i.test(text)) return BATTLE_TYPES.ITEM_WORLD;
      if (/Initializing\s+Grind\s*fest/i.test(text)) return BATTLE_TYPES.GRINDFEST;
      if (/Initializing\s+Ring\s+of\s+Blood/i.test(text)) return BATTLE_TYPES.RING_OF_BLOOD;
      if (/Initializing\s+(?:The\s+)?Tower/i.test(text)) return BATTLE_TYPES.TOWER;

      const arenaInit = text.match(/Initializing\s+arena\s+challenge(?:\s*#?\s*(\d+))?/i);
      if (arenaInit) {
        const challengeId = Number(arenaInit[1]);
        if (Number.isFinite(challengeId) && challengeId >= 100) {
          return BATTLE_TYPES.RING_OF_BLOOD;
        }
        return BATTLE_TYPES.ARENA;
      }

      if (/\bRing\s+of\s+Blood\b/i.test(text)) return BATTLE_TYPES.RING_OF_BLOOD;
      if (/\bItem\s+World\b/i.test(text)) return BATTLE_TYPES.ITEM_WORLD;
      if (/\bGrind\s*Fest\b/i.test(text)) return BATTLE_TYPES.GRINDFEST;
      if (/\bRandom\s+Encounter\b/i.test(text)) return BATTLE_TYPES.ENCOUNTER;
      if (/\bThe\s+Tower\b/i.test(text)) return BATTLE_TYPES.TOWER;
      if (/\bArena\s+Challenge\b/i.test(text)) return BATTLE_TYPES.ARENA;
      return null;
    },

    syncFromPage(doc = document, loc = window.location) {
      if (!PageContext.isHV(loc)) return null;
      const world = PageContext.isIsekai(loc) ? 'isekai' : 'persistent';
      const inBattleMain = PageContext.isBattleMainActive(doc);
      const hasRiddle = PageContext.hasRiddle(doc);
      const domType = this.detectFromDom(doc);
      const urlType = this.detectFromUrl(loc.href);
      const refType = this.detectFromUrl(document.referrer);
      const prev = this._readSession(world);

      if (inBattleMain || hasRiddle) {
        const resolved = domType || urlType || refType || prev?.type || BATTLE_TYPES.UNKNOWN;
        const nextCtx = {
          type: resolved,
          inBattle: true,
          updatedAt: TimeUtils.now(),
          url: loc.href,
        };
        this._writeSession(world, nextCtx);
        return nextCtx;
      }

      if (urlType) {
        const lobbyCtx = {
          type: urlType,
          inBattle: false,
          updatedAt: TimeUtils.now(),
          url: loc.href,
        };
        this._writeSession(world, lobbyCtx);
        return lobbyCtx;
      }

      if (PageContext.hasNavbar(doc)) {
        this._clearSession(world);
      }
      return null;
    },

    resolveBattleContext(doc = document, loc = window.location) {
      const world = PageContext.isIsekai(loc) ? 'isekai' : 'persistent';
      const domType = this.detectFromDom(doc);
      const urlType = this.detectFromUrl(loc.href);
      const refType = this.detectFromUrl(document.referrer);
      const sess = this._readSession(world);
      const openerSess = !sess ? this._readOpenerSession(world) : null;

      const battleType = domType || urlType || refType || sess?.type || openerSess?.type || BATTLE_TYPES.UNKNOWN;
      return {
        world,
        battleType,
        battleTypeLabel: t(`riddle.battleType.${battleType}`),
        battleUrl: loc.href,
      };
    },
  });

  // ============================================================================
  // 8. KEEP-ALIVE AUDIO SERVICE (選配防背景分頁節流)
  // ============================================================================

  // 共用音訊執行期工具：統一 AudioContext 建立與使用者手勢解鎖（供 KeepAliveService 與 AudioAlarmController 共用）
  const AudioRuntime = Object.freeze({
    createContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        return new AudioCtx();
      } catch {
        return null;
      }
    },

    bindResumeUnlock(getContext, { once = false, includeVisibility = false } = {}) {
      const controller = new AbortController();
      const resume = () => {
        const ctx = typeof getContext === 'function' ? getContext() : null;
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
      };
      const opts = { passive: true, signal: controller.signal, ...(once ? { once: true } : {}) };
      document.addEventListener('pointerdown', resume, opts);
      document.addEventListener('keydown', resume, opts);
      if (includeVisibility) {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') resume();
        }, { signal: controller.signal });
      }
      return {
        resume,
        dispose: () => controller.abort(),
      };
    },
  });

  class KeepAliveService {
    constructor() {
      this.ctx = null;
      this.timer = null;
      this.unlockBinding = null;
      this.active = false;
    }

    sync(enabled) {
      if (enabled && !this.active) {
        this.start();
      } else if (!enabled && this.active) {
        this.stop();
      }
    }

    start() {
      if (this.active) return;
      const ctx = AudioRuntime.createContext();
      if (!ctx) return;
      try {
        const gain = ctx.createGain();
        gain.gain.value = 0;
        const osc = ctx.createOscillator();
        osc.frequency.value = 50;
        osc.connect(gain).connect(ctx.destination);
        osc.start();

        this.ctx = ctx;
        this.unlockBinding = AudioRuntime.bindResumeUnlock(() => this.ctx, { includeVisibility: true });
        this.unlockBinding.resume();

        this.timer = setInterval(() => {
          if (ctx.state !== 'running') return;
          try {
            gain.gain.setValueAtTime(0.0008, ctx.currentTime);
            gain.gain.setValueAtTime(0, ctx.currentTime + 0.05);
          } catch { /* ignore */ }
        }, TIME.KEEPALIVE_PULSE_INTERVAL);

        this.active = true;
      } catch (err) {
        console.warn(`[${SCRIPT_PREFIX}] KeepAlive Audio init failed:`, err);
      }
    }

    stop() {
      this.active = false;
      if (this.timer !== null) {
        clearInterval(this.timer);
        this.timer = null;
      }
      if (this.unlockBinding) {
        this.unlockBinding.dispose();
        this.unlockBinding = null;
      }
      if (this.ctx) {
        try { this.ctx.close(); } catch { /* ignore */ }
        this.ctx = null;
      }
    }
  }

  // ============================================================================
  // 9. ENCOUNTER SERVICE (自動遭遇戰核心邏輯 + EH 同步 + UTC+0 24場/30分控制)
  // ============================================================================

  class EncounterService {
    constructor(storage, getOption, onUpdate) {
      this.storage = storage;
      this.getOption = getOption;
      this.onUpdate = onUpdate;

      this.pageStartTime = TimeUtils.now();
      this.extraDelayStart = null;
      this.tickTimer = null;
      this.battleHeartbeatTimer = null;
      this.navigating = false;
    }

    navigate(url) {
      if (!url || this.navigating) return;
      this.navigating = true;
      window.location.href = url;
    }

    backFromBattle() {
      const before = this.storage.getBeforeEncounter();
      if (before) {
        this.storage.setLastUrl(before);
        this.storage.setBeforeEncounter(0);
      }
      const target = this.storage.getLastUrl();
      if (target && target !== window.location.href) {
        this.navigate(target);
      }
    }

    buildHVUrl(relativePath) {
      const option = this.getOption();
      const savedOrigin = this.storage.getOriginUrl();
      let baseOrigin = savedOrigin;
      if (!baseOrigin) {
        try {
          if (document.referrer && document.referrer.includes(HOSTS.HV)) {
            baseOrigin = new URL(document.referrer).origin;
          }
        } catch { /* ignore */ }
      }
      baseOrigin ||= URLS.DEFAULT_HV_ORIGIN;

      const protocol = baseOrigin.startsWith('http://') ? 'http://' : 'https://';
      const useAlt = baseOrigin.includes('alt.') || option.altBattleFirst;
      const cleanRel = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
      return `${protocol}${useAlt ? HOSTS.ALT_HV : HOSTS.HV}/${cleanRel}`;
    }

    // 處理 e-hentai.org/g/* 與 e-hentai.org/news.php*
    handleEHPages() {
      const now = TimeUtils.now();
      this.storage.setLastEH(now);

      const allRecords = this.storage.getAllEncounters(now);
      const todayRecords = allRecords.filter((e) => TimeUtils.isSameUTCDay(e.time, now));
      const olderRecords = allRecords.filter((e) => !TimeUtils.isSameUTCDay(e.time, now));
      const eventPane = DomFinder.findEventPane(document);
      const eventLink = DomFinder.findEventEncounterLink(document, eventPane);
      let pendingUrl = null;

      if (eventPane || eventLink) {
        const rawHref = eventLink?.href || '';
        let extractedUrl;
        if (rawHref) {
          try {
            const parsed = new URL(rawHref, window.location.origin);
            extractedUrl = `${parsed.pathname}${parsed.search}`.replace(/^\//, '') || undefined;
          } catch {
            extractedUrl = rawHref.split('/')[3];
          }
        }

        if (extractedUrl === undefined) {
          // Dawn of a New Day（UTC+0 新的一天重置，保留前 2 日歷史紀錄）
          this.storage.saveEncounters([{ time: now }, ...olderRecords], { replace: true, now });
        } else {
          pendingUrl = extractedUrl;
          todayRecords.unshift({ url: extractedUrl, time: now });
          this.storage.saveEncounters([...todayRecords, ...olderRecords], { now });
        }
      } else if (todayRecords.length > 0) {
        // 避免因漏記導致 HV <-> EH 無限來回跳轉
        if (now - todayRecords[0].time > TIME.ENCOUNTER_CD) {
          todayRecords[0].time = now;
          this.storage.saveEncounters([...todayRecords, ...olderRecords], { replace: true, now });
        }
        for (const item of todayRecords) {
          if (item.url && !item.encountered && (now - item.time) < TIME.ENCOUNTER_CD) {
            pendingUrl = item.url;
            break;
          }
        }
      }

      const isEngage = window.location.href === URLS.EH_ENCOUNTER;
      const persistentInBattle = this.storage.getPersistentInBattle(now);

      if (!pendingUrl) {
        if (isEngage && !persistentInBattle) {
          this.backFromBattle();
        }
        return;
      }

      if (!isEngage) {
        if (eventPane) eventPane.style.color = '#D32F2F';
      } else if (persistentInBattle) {
        if (eventPane) eventPane.style.color = '#757575';
      } else {
        this.navigate(this.buildHVUrl(pendingUrl));
      }
    }

    // 處理 HentaiVerse 頁面初始化（記錄來源 URL、遭遇戰進入狀態、戰鬥結束返回）
    handleHVEntry() {
      const inBattle = PageContext.isInBattle();
      const isPersistent = PageContext.isPersistent();
      if (isPersistent) {
        this.storage.setOriginUrl(window.location.origin);
      }

      if (isPersistent) {
        this.storage.setPersistentInBattle(inBattle);
        if (inBattle) {
          this.battleHeartbeatTimer = setInterval(() => {
            this.storage.setPersistentInBattle(PageContext.isInBattle());
          }, 30 * TIME.SEC);
        }
      }

      // 補充記錄 ?s=Battle&ss=ba&encounter=... 的遭遇戰進入時間（保留近 3 日紀錄）
      if (PageContext.isEncounterUrl()) {
        const now = TimeUtils.now();
        const encounterUrl = Utils.normalizeEncounterUrl(window.location.href);
        if (encounterUrl) {
          const allRecords = this.storage.getAllEncounters(now);
          const matched = allRecords.find((e) => Utils.normalizeEncounterUrl(e.url) === encounterUrl);
          if (matched) {
            matched.encountered ??= now;
          } else {
            allRecords.unshift({ url: encounterUrl, time: now, encountered: now });
          }
          this.storage.saveEncounters(allRecords, { replace: false, now });
        }
        if (!inBattle) {
          this.backFromBattle();
          return false;
        }
      }

      // 戰鬥結算跳轉回原本頁面
      if (!inBattle && PageContext.isBattleEndUrl()) {
        this.backFromBattle();
        return false;
      }

      // 非戰鬥、非遭遇戰頁面記錄 lastUrl（僅限恆定世界，避免異世界覆蓋返回網址）
      if (isPersistent && !inBattle && PageContext.hasNavbar() && !PageContext.isEncounterUrl()) {
        this.storage.setLastUrl(window.top.location.href);
      }

      return true;
    }

    // 計算單日統計摘要
    _buildDaySummary(dayMeta, allRecords, now) {
      const dayRecords = allRecords.filter((e) => TimeUtils.getUTCDateKey(e.time) === dayMeta.dateKey);
      const withUrl = dayRecords.filter((e) => Boolean(e.url));
      const completed = withUrl.filter((e) => Boolean(e.encountered));
      const pending = withUrl.filter((e) => !e.encountered && (now - e.time) < TIME.ENCOUNTER_CD);
      const missed = withUrl.filter((e) => !e.encountered && (now - e.time) >= TIME.ENCOUNTER_CD);
      const dawnRec = dayRecords.find((e) => !e.url) || null;

      // 計算當日相鄰遭遇戰的平均觸發間隔（排除大於 4 小時的離線空窗）
      let avgIntervalMs = null;
      if (withUrl.length >= 2) {
        const asc = withUrl.slice().sort((a, b) => a.time - b.time);
        const diffs = [];
        for (let i = 1; i < asc.length; i += 1) {
          const d = asc[i].time - asc[i - 1].time;
          if (d > 0 && d <= 4 * TIME.HOUR) diffs.push(d);
        }
        if (diffs.length > 0) {
          avgIntervalMs = Math.round(diffs.reduce((sum, v) => sum + v, 0) / diffs.length);
        }
      }

      const labelKeys = ['logs.day.today', 'logs.day.yesterday', 'logs.day.dayBefore'];
      return {
        offset: dayMeta.offset,
        dateKey: dayMeta.dateKey,
        shortDate: dayMeta.shortDate,
        labelKey: labelKeys[dayMeta.offset] || 'logs.day.dayBefore',
        records: dayRecords,
        triggeredCount: withUrl.length,
        completedCount: completed.length,
        pendingCount: pending.length,
        missedCount: missed.length,
        dawnTime: dawnRec ? dawnRec.time : 0,
        avgIntervalMs,
        completionRate: Math.round((completed.length / LIMITS.MAX_DAILY_ENCOUNTERS) * 1000) / 10,
      };
    }

    // 計算遭遇戰快照（高頻 tick 可關閉 includeSummaries 以跳過 3 日摘要重算）
    getSnapshot(now = TimeUtils.now(), { includeSummaries = true } = {}) {
      const option = this.getOption();
      const allRecords = this.storage.getAllEncounters(now);
      const records = allRecords.filter((e) => TimeUtils.isSameUTCDay(e.time, now));
      const effectiveLastEH = this.storage.getEffectiveLastEH(allRecords);
      const lastEHToday = TimeUtils.isSameUTCDay(effectiveLastEH, now) ? effectiveLastEH : 0;

      const withUrl = records.filter((e) => Boolean(e.url));
      const completedRecords = withUrl.filter((e) => Boolean(e.encountered));
      const pendingRecord = withUrl.find((e) => !e.encountered && (now - e.time) < TIME.ENCOUNTER_CD) || null;
      const expiredRecords = withUrl.filter((e) => !e.encountered && (now - e.time) >= TIME.ENCOUNTER_CD);
      const dawnRecord = records.find((e) => !e.url) || null;

      const triggeredCount = withUrl.length;
      const completedCount = completedRecords.length;
      const missedCount = expiredRecords.length;
      const doneOrExpiredCount = completedCount + missedCount;
      const isDailyMax = doneOrExpiredCount >= LIMITS.MAX_DAILY_ENCOUNTERS;
      const hasDawn = records.length > 0;
      const completionRate = Math.round((completedCount / LIMITS.MAX_DAILY_ENCOUNTERS) * 1000) / 10;

      const lastTimestamp = records[0]?.time ?? lastEHToday ?? 0;
      const nextResetAtMs = TimeUtils.getNextUTCMidnightMs(now);
      const nextResetMs = Math.max(0, nextResetAtMs - now);

      let cdMs = 0;
      if (isDailyMax) {
        cdMs = nextResetMs;
      } else if (pendingRecord) {
        cdMs = 0;
      } else if (lastTimestamp > 0) {
        cdMs = Math.max(0, lastTimestamp + TIME.ENCOUNTER_CD - now);
      }

      const nextEncounterEtaMs = cdMs > 0 ? now + cdMs : now;
      const pendingExpireRemainMs = pendingRecord
        ? Math.max(0, pendingRecord.time + TIME.ENCOUNTER_CD - now)
        : 0;

      let dailySummaries = [];
      let totalMissed3Days = missedCount;
      if (includeSummaries) {
        const recentDays = TimeUtils.getRecentUTCDateKeys(LIMITS.RETENTION_DAYS, now);
        dailySummaries = recentDays.map((meta) => this._buildDaySummary(meta, allRecords, now));
        totalMissed3Days = dailySummaries.reduce((sum, d) => sum + d.missedCount, 0);
      }

      const inBattle = PageContext.isInBattle();
      const isIsekai = PageContext.isIsekai();
      const isPaused = this.storage.getPaused();
      const idleDelayMs = option.onIdleDelay * TIME.SEC;
      const idleRemainingMs = Math.max(0, this.pageStartTime + idleDelayMs - now);

      let extraDelayRemainingMs = 0;
      if (this.extraDelayStart !== null) {
        extraDelayRemainingMs = Math.max(0, this.extraDelayStart + option.encounterDelay * TIME.SEC - now);
      }

      let status = ENCOUNTER_STATUS.COUNTDOWN;
      if (inBattle) {
        status = ENCOUNTER_STATUS.BATTLE_PAUSED;
      } else if (isIsekai) {
        status = ENCOUNTER_STATUS.ISEKAI_COUNTDOWN;
      } else if (isPaused) {
        status = ENCOUNTER_STATUS.MANUAL_PAUSED;
      } else if (!option.encounter) {
        status = ENCOUNTER_STATUS.DISABLED;
      } else if (isDailyMax) {
        status = ENCOUNTER_STATUS.DAILY_MAX;
      } else if (pendingRecord) {
        status = idleRemainingMs > 0 ? ENCOUNTER_STATUS.IDLE_WAITING : ENCOUNTER_STATUS.PENDING_READY;
      } else if (cdMs <= 0) {
        if (idleRemainingMs > 0) {
          status = ENCOUNTER_STATUS.IDLE_WAITING;
        } else if (this.extraDelayStart !== null && extraDelayRemainingMs > 0) {
          status = ENCOUNTER_STATUS.DELAYING;
        } else {
          status = ENCOUNTER_STATUS.COUNTDOWN;
        }
      }

      const canTriggerHere = (
        PageContext.isPersistent() &&
        !inBattle &&
        PageContext.hasNavbar() &&
        !PageContext.isEquipPage() &&
        option.encounter &&
        !isPaused
      );

      return {
        now,
        records,
        allRecords,
        dailySummaries,
        triggeredCount,
        completedCount,
        missedCount,
        totalMissed3Days,
        completionRate,
        pendingRecord,
        pendingExpireRemainMs,
        dawnTime: dawnRecord ? dawnRecord.time : 0,
        isDailyMax,
        hasDawn,
        lastEH: effectiveLastEH,
        lastTimestamp,
        cdMs,
        nextEncounterEtaMs,
        nextResetAtMs,
        nextResetMs,
        idleRemainingMs,
        extraDelayRemainingMs,
        inBattle,
        isIsekai,
        isPaused,
        canTriggerHere,
        status,
        waitCDMs: option.encounterWaitCD * TIME.SEC,
      };
    }

    // 手動前往 EH 觸發遭遇戰（僅恆定世界非戰鬥頁面可用）
    triggerNowManual() {
      if (!PageContext.isPersistent() || PageContext.isInBattle()) return false;
      const snap = this.getSnapshot();
      if (snap.pendingRecord) {
        this._enterPendingEncounter(snap.pendingRecord);
        return true;
      }
      this._goToEHEncounter();
      return true;
    }

    /**
     * 跳轉至遭遇戰或 EH 前，記錄非戰鬥返回網址供結束後還原。
     */
    _rememberReturnUrl() {
      const topHref = window.top.location.href;
      if (!topHref.endsWith('?s=Battle') && !PageContext.isEncounterUrl()) {
        this.storage.setBeforeEncounter(topHref);
        this.storage.setLastUrl(topHref);
      }
    }

    enterRecordUrl(url) {
      if (!url || PageContext.isInBattle()) return false;
      this._rememberReturnUrl();
      this.navigate(this.buildHVUrl(url));
      return true;
    }

    _enterPendingEncounter(pendingRecord) {
      if (this.navigating || !pendingRecord?.url) return;
      this.storage.saveEncounters(this.storage.getAllEncounters());
      this._rememberReturnUrl();
      this.navigate(this.buildHVUrl(pendingRecord.url));
    }

    _goToEHEncounter() {
      if (this.navigating) return;
      this.storage.saveEncounters(this.storage.getAllEncounters());
      this._rememberReturnUrl();
      this.navigate(URLS.EH_ENCOUNTER);
    }

    startLoop() {
      this.stopLoop();
      this._tick();
    }

    stopLoop() {
      if (this.tickTimer !== null) {
        clearTimeout(this.tickTimer);
        this.tickTimer = null;
      }
    }

    _tick() {
      if (this.navigating) return;
      const option = this.getOption();
      let snap = this.getSnapshot(TimeUtils.now(), { includeSummaries: false });

      // 嚴格遵守規則：
      // 1. 異世界中停用觸發遭遇戰，僅繼續倒數
      // 2. 恆定世界或異世界的任何戰鬥頁面中暫停觸發遭遇戰
      // 3. 僅在恆定世界非戰鬥頁面閒置後，處理已儲存未完成遭遇戰或倒數歸零觸發
      if (snap.canTriggerHere && !snap.isDailyMax) {
        if (snap.pendingRecord) {
          this.extraDelayStart = null;
          if (snap.idleRemainingMs <= 0) {
            this._enterPendingEncounter(snap.pendingRecord);
            return;
          }
        } else if (snap.cdMs <= 0) {
          if (snap.idleRemainingMs <= 0) {
            if (option.encounterDelay > 0) {
              if (this.extraDelayStart === null) {
                this.extraDelayStart = TimeUtils.now();
                snap = this.getSnapshot(TimeUtils.now(), { includeSummaries: false });
              } else if (snap.extraDelayRemainingMs <= 0) {
                this.extraDelayStart = null;
                this._goToEHEncounter();
                return;
              }
            } else {
              this._goToEHEncounter();
              return;
            }
          }
        } else {
          this.extraDelayStart = null;
        }
      } else {
        this.extraDelayStart = null;
      }

      if (this.onUpdate) {
        this.onUpdate(snap);
      }

      const nextInterval = this._computeNextInterval(snap, option);
      this.tickTimer = setTimeout(() => this._tick(), nextInterval);
    }

    _computeNextInterval(snap, option) {
      if (snap.status === ENCOUNTER_STATUS.DELAYING || snap.status === ENCOUNTER_STATUS.IDLE_WAITING) {
        return 250;
      }
      if (!option.encounterQuickCheck) {
        return snap.cdMs > TIME.HOUR ? 15 * TIME.SEC : TIME.SEC;
      }
      if (snap.cdMs <= TIME.MIN) return 80;
      if (snap.cdMs <= TIME.HOUR) return 250;
      return TIME.SEC;
    }

    destroy() {
      this.stopLoop();
      if (this.battleHeartbeatTimer !== null) {
        clearInterval(this.battleHeartbeatTimer);
        this.battleHeartbeatTimer = null;
      }
    }
  }

  // ============================================================================
  // 10. AUDIO ALARM CONTROLLER (小馬答題聲音警報 — 播放器控制項強制隱藏)
  // ============================================================================

  class AudioAlarmController {
    constructor(getOption, storage = null) {
      this.getOption = getOption;
      this.storage = storage;
      this.audioEl = null;
      this.cachedBlobUrl = null;
      this.cachedBlobSrc = null;
      this.fallbackTimer = null;
      this.fallbackCtx = null;
      this.isPlaying = false;
      this.playToken = 0;
      this.silenceAbort = null;
      this.alarmChannel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('hvER_alarm_channel') : null;
      if (this.alarmChannel) {
        this.alarmChannel.onmessage = (ev) => {
          if (ev?.data?.type === 'stop_alarm' && this.isPlaying) {
            this.stop({ broadcast: false });
          }
        };
      }
      this._bindUnlockGesture();
    }

    _bindUnlockGesture() {
      this.unlockBinding = AudioRuntime.bindResumeUnlock(() => this.fallbackCtx, { once: true });
    }

    _ensureHiddenAudioElement() {
      if (this.audioEl && document.contains(this.audioEl)) return this.audioEl;
      const audio = document.createElement('audio');
      audio.id = 'hv-er-riddle-audio';
      // 強制隱藏播放器控制項，確保頁面上完全不可見
      audio.controls = false;
      audio.hidden = true;
      audio.preload = 'auto';
      audio.setAttribute('aria-hidden', 'true');
      audio.style.cssText = 'display:none!important;visibility:hidden!important;width:0!important;height:0!important;opacity:0!important;pointer-events:none!important;position:fixed!important;left:-9999px!important;';
      (document.body || document.documentElement).appendChild(audio);
      this.audioEl = audio;
      return audio;
    }

    _revokeCachedBlobUrl() {
      if (this.cachedBlobUrl) {
        try { URL.revokeObjectURL(this.cachedBlobUrl); } catch { /* ignore */ }
        this.cachedBlobUrl = null;
        this.cachedBlobSrc = null;
      }
    }

    _fetchAudioBlob(url) {
      if (!url) return Promise.resolve(null);
      if (url.startsWith('data:')) {
        return Promise.resolve(Utils.dataUrlToBlob(url));
      }
      if (typeof GM_xmlhttpRequest === 'function') {
        return new Promise((resolve) => {
          try {
            GM_xmlhttpRequest({
              method: 'GET',
              url,
              responseType: 'blob',
              timeout: 15000,
              onload: (res) => {
                const blob = res.response;
                if (res.status >= 200 && res.status < 300 && blob instanceof Blob && blob.size > 0) {
                  resolve(blob);
                } else {
                  resolve(null);
                }
              },
              onerror: () => resolve(null),
              ontimeout: () => resolve(null),
            });
          } catch {
            resolve(null);
          }
        });
      }
      if (typeof fetch === 'function') {
        return fetch(url)
          .then((res) => (res.ok ? res.blob() : null))
          .then((blob) => (blob instanceof Blob && blob.size > 0 ? blob : null))
          .catch(() => null);
      }
      return Promise.resolve(null);
    }

    async _resolvePlayableSrc(src, cacheToIdb = false) {
      if (this.cachedBlobUrl && this.cachedBlobSrc === src) {
        return this.cachedBlobUrl;
      }
      if (this.storage) {
        const cached = await this.storage.getCachedAudio(src);
        if (cached?.blob instanceof Blob && cached.blob.size > 0) {
          this._revokeCachedBlobUrl();
          this.cachedBlobUrl = URL.createObjectURL(cached.blob);
          this.cachedBlobSrc = src;
          return this.cachedBlobUrl;
        }
        if (cacheToIdb) {
          const blob = await this._fetchAudioBlob(src);
          if (blob) {
            await this.storage.saveCachedAudio(src, blob);
            this._revokeCachedBlobUrl();
            this.cachedBlobUrl = URL.createObjectURL(blob);
            this.cachedBlobSrc = src;
            return this.cachedBlobUrl;
          }
        }
      }
      return src;
    }

    play({ loop = true, testUrl = null, cacheToIdb = false, onStopped = null } = {}) {
      this.stop();
      const token = ++this.playToken;
      const option = this.getOption();
      const src = (testUrl !== null ? testUrl : option.riddleAudioUrl) || URLS.DEFAULT_RIDDLE_AUDIO;
      const volume = Utils.clamp((option.riddleAudioVolume ?? 85) / 100, 0, 1);

      this.isPlaying = true;
      if (loop) {
        this._armAutoSilenceOnInteraction(onStopped, token);
      }

      this._resolvePlayableSrc(src, cacheToIdb).then((playableSrc) => {
        if (!this.isPlaying || token !== this.playToken) return;

        const audio = this._ensureHiddenAudioElement();
        audio.controls = false;
        audio.hidden = true;
        audio.volume = volume;
        audio.loop = Boolean(loop);
        audio.currentTime = 0;

        const handleError = () => {
          if (!this.isPlaying || token !== this.playToken) return;
          if (option.riddleFallbackBeep) {
            this._startFallbackBeep(volume, loop, token);
          }
        };

        audio.onerror = handleError;
        audio.onended = () => {
          if (token !== this.playToken) return;
          if (!audio.loop) {
            this.isPlaying = false;
            if (onStopped) onStopped();
          }
        };

        if (audio.src !== playableSrc) {
          audio.src = playableSrc;
        }

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err) => {
            // 若在播放啟動期間已呼叫 stop()（例如自動答題送出），忽略 AbortError 並禁止啟動備援蜂鳴
            if (!this.isPlaying || token !== this.playToken || err?.name === 'AbortError') return;
            console.warn(`[${SCRIPT_PREFIX}] Audio playback blocked or failed, trying fallback:`, err);
            if (option.riddleFallbackBeep) {
              this._startFallbackBeep(volume, loop, token);
            }
          });
        }
      });
    }

    _startFallbackBeep(volume, loop, token = this.playToken) {
      this._stopFallbackBeep();
      if (!this.isPlaying || token !== this.playToken) return;
      try {
        this.fallbackCtx ??= AudioRuntime.createContext();
        if (!this.fallbackCtx) return;
        if (this.fallbackCtx.state === 'suspended') {
          this.fallbackCtx.resume().catch(() => {});
        }
        const ctx = this.fallbackCtx;
        const beepOnce = () => {
          if (!this.isPlaying || token !== this.playToken) {
            this._stopFallbackBeep();
            return;
          }
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.setValueAtTime(1174.66, now + 0.16);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(Math.max(0.05, volume * 0.35), now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.4);
        };

        beepOnce();
        if (loop) {
          this.fallbackTimer = setInterval(beepOnce, 1200);
        } else {
          this.fallbackTimer = setTimeout(() => {
            if (token === this.playToken) this.isPlaying = false;
          }, 450);
        }
      } catch (err) {
        console.warn(`[${SCRIPT_PREFIX}] Fallback beep failed:`, err);
      }
    }

    _stopFallbackBeep() {
      if (this.fallbackTimer !== null) {
        clearInterval(this.fallbackTimer);
        clearTimeout(this.fallbackTimer);
        this.fallbackTimer = null;
      }
    }

    _armAutoSilenceOnInteraction(onStopped, token = this.playToken) {
      if (this.silenceAbort) this.silenceAbort.abort();
      const controller = new AbortController();
      this.silenceAbort = controller;

      // 給予短暫緩衝避免警報剛響起就被殘餘事件關閉；若使用者直接點擊答題區塊則立即靜音
      const armedAt = TimeUtils.now() + TIME.RIDDLE_SILENCE_GRACE;
      const onInteract = (ev) => {
        if (!this.isPlaying || token !== this.playToken) return;
        const insideRiddle = Boolean(ev?.target?.closest?.(SELECTORS.RIDDLE_CONTAINER));
        if (!insideRiddle && (TimeUtils.now() < armedAt || !document.hasFocus())) return;
        this.stop();
        if (onStopped) onStopped();
      };

      document.addEventListener('pointerdown', onInteract, { signal: controller.signal, capture: true });
      document.addEventListener('keydown', onInteract, { signal: controller.signal, capture: true });
    }

    stop({ broadcast = false } = {}) {
      this.playToken += 1;
      this.isPlaying = false;
      if (broadcast && this.alarmChannel) {
        try { this.alarmChannel.postMessage({ type: 'stop_alarm' }); } catch { /* ignore */ }
      }
      if (this.silenceAbort) {
        this.silenceAbort.abort();
        this.silenceAbort = null;
      }
      this._stopFallbackBeep();
      if (this.audioEl) {
        try {
          this.audioEl.onerror = null;
          this.audioEl.onended = null;
          this.audioEl.pause();
          this.audioEl.loop = false;
          this.audioEl.currentTime = 0;
        } catch { /* ignore */ }
      }
    }

    destroy() {
      this.stop();
      this._revokeCachedBlobUrl();
      if (this.unlockBinding) {
        this.unlockBinding.dispose();
        this.unlockBinding = null;
      }
      if (this.alarmChannel) {
        try { this.alarmChannel.close(); } catch { /* ignore */ }
        this.alarmChannel = null;
      }
      if (this.fallbackCtx) {
        try { this.fallbackCtx.close(); } catch { /* ignore */ }
        this.fallbackCtx = null;
      }
    }
  }

  // ============================================================================
  // 11. RIDDLEMASTER SERVICE (戰鬥頁面獨立偵測執行緒 + 警報 + 通知 + 自動提交)
  // ============================================================================

  // 小馬圖片點擊 Popup 放大元件（直接搬移既有 <img> 節點＋等尺寸佔位，零額外網路請求）
  class RiddleImagePopup {
    constructor() {
      this.overlay = null;
      this.img = null;
      this.parent = null;
      this.placeholder = null;
      this._onKeyDown = (e) => {
        if (e.key === 'Escape' && this.overlay) {
          e.preventDefault();
          this.close();
        }
      };
    }

    ensureStyle() {
      if (document.getElementById('hv-er-riddle-popup-style')) return;
      const css = loadM3Styles();
      const match = css.match(/\/\*\s*-+\s*Riddlemaster Image Popup[\s\S]*?End Riddlemaster Image Popup\s*-+\s*\*\//);
      if (!match) return;
      const style = document.createElement('style');
      style.id = 'hv-er-riddle-popup-style';
      style.textContent = match[0];
      (document.head || document.documentElement).appendChild(style);
    }

    open(imgEl) {
      if (!imgEl || this.overlay) return;
      this.ensureStyle();
      const rect = imgEl.getBoundingClientRect();
      this.img = imgEl;
      this.parent = imgEl.parentNode;

      const ph = document.createElement('div');
      ph.style.cssText = `display:inline-block;width:${rect.width}px;height:${rect.height}px`;
      this.placeholder = ph;
      this.parent?.replaceChild(ph, imgEl);

      const scrim = document.createElement('div');
      scrim.className = 'hv-riddle-popup-scrim';
      scrim.setAttribute('role', 'dialog');
      scrim.setAttribute('aria-modal', 'true');
      scrim.onclick = () => this.close();

      imgEl.classList.add('hv-riddle-popup-img');
      scrim.appendChild(imgEl);
      this.overlay = scrim;
      document.body.appendChild(scrim);
      window.addEventListener('keydown', this._onKeyDown);
    }

    close() {
      if (!this.overlay) return;
      window.removeEventListener('keydown', this._onKeyDown);
      if (this.img && this.parent) {
        this.img.classList.remove('hv-riddle-popup-img');
        if (this.placeholder?.parentNode === this.parent) {
          this.parent.replaceChild(this.img, this.placeholder);
        } else {
          this.parent.appendChild(this.img);
        }
      }
      this.overlay.remove();
      this.overlay = this.img = this.parent = this.placeholder = null;
    }

    bind(imgEl) {
      if (!imgEl || imgEl.dataset.hvErPopupBound === '1') return;
      this.ensureStyle();
      imgEl.dataset.hvErPopupBound = '1';
      imgEl.title = t('riddlePopup.zoomHint');
      imgEl.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.overlay ? this.close() : this.open(imgEl);
      });
    }
  }

  class RiddleService {
    constructor(storage, getOption, audioAlarm, onStateChange) {
      this.storage = storage;
      this.getOption = getOption;
      this.audioAlarm = audioAlarm;
      this.onStateChange = onStateChange;

      this.heartbeat = null;
      this.imagePopup = new RiddleImagePopup();
      this.riddleActive = false;
      this.riddleSubmitted = false;
      this.submittedSignature = null;
      this.remainingSec = null;
      this.inlineTimingCache = null;
      this.originalTitle = document.title;
      this.watching = false;

      this.activeRecordId = null;
      this.activeSignature = null;
      this.handedOffToPopup = false;
      this.imgCaptureStarted = false;
      this.lastRecordUpdateAt = 0;
      this.boundForms = new WeakSet();
      this.boundCheckboxes = new WeakSet();
      this.boundSubmitButtons = new WeakSet();
      this.eventListeners = new Set();
      this.activeMeta = null;
      this.activeImagePromise = null;
      this._resolvePendingImage = null;
      this.endedEmittedForRecordId = null;
      this._suppressDomSelectionEmit = false;
    }

    onEvent(listener) {
      if (typeof listener !== 'function') return () => {};
      this.eventListeners.add(listener);
      return () => this.eventListeners.delete(listener);
    }

    _emitEvent(payload) {
      for (const listener of this.eventListeners) {
        try {
          listener(payload);
        } catch (err) {
          console.warn(`[${SCRIPT_PREFIX}] Riddle event listener error:`, err);
        }
      }
    }

    getActiveRiddleSnapshot() {
      if (!this.riddleActive || !this.activeMeta) return null;
      const { options, selectedOptions } = this._extractRiddleOptions(document);
      return {
        ...this.activeMeta,
        options: options.length > 0 ? options : this.activeMeta.options,
        selectedOptions,
        remainingSec: this.remainingSec,
        submitted: this.riddleSubmitted,
        imagePromise: this.activeImagePromise,
      };
    }

    setRiddleSelection(selectedValues, source = 'remote') {
      if (!this.riddleActive || this.riddleSubmitted) {
        return { ok: false, reason: 'inactive', selectedOptions: [] };
      }
      const checkboxes = DomFinder.findRiddleCheckboxes(document);
      if (checkboxes.length === 0) {
        return { ok: false, reason: 'no_checkboxes', selectedOptions: [] };
      }
      const targetSet = new Set(
        (Array.isArray(selectedValues) ? selectedValues : [])
          .map((v) => String(v || '').trim().toLowerCase())
          .filter(Boolean)
          .slice(0, LIMITS.MAX_RIDDLE_ANSWERS),
      );

      this._suppressDomSelectionEmit = true;
      try {
        for (const cb of checkboxes) {
          const val = String(cb.value || '').trim().toLowerCase();
          const shouldCheck = targetSet.has(val);
          if (cb.checked !== shouldCheck) {
            cb.checked = shouldCheck;
            cb.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
        try {
          if (typeof unsafeWindow !== 'undefined' && typeof unsafeWindow.check_submit_button === 'function') {
            unsafeWindow.check_submit_button();
          }
        } catch { /* ignore */ }
      } finally {
        this._suppressDomSelectionEmit = false;
      }

      const { options, selectedOptions } = this._extractRiddleOptions(document);
      if (this.activeMeta) {
        this.activeMeta.options = options.length > 0 ? options : this.activeMeta.options;
        this.activeMeta.selectedOptions = selectedOptions;
      }
      if (this.activeRecordId) {
        this.storage.updateRiddleRecord(this.activeRecordId, {
          signature: this.activeSignature,
          options,
          selectedOptions,
        });
        this.lastRecordUpdateAt = TimeUtils.now();
      }
      this._emitEvent({
        type: 'riddle:selection',
        recordId: this.activeRecordId,
        signature: this.activeSignature,
        selectedOptions,
        source,
      });
      return { ok: true, selectedOptions };
    }

    submitRiddleRemote(submitMode = 'telegram') {
      if (!this.riddleActive || this.riddleSubmitted) {
        return { ok: false, reason: 'inactive' };
      }
      const checkboxes = DomFinder.findRiddleCheckboxes(document);
      const checked = checkboxes.filter((cb) => cb.checked);
      if (checked.length === 0 || checked.length > LIMITS.MAX_RIDDLE_ANSWERS) {
        return { ok: false, reason: 'invalid_count', count: checked.length };
      }
      const chosenValues = checked.map((cb) => String(cb.value || '').trim()).filter(Boolean);
      const submitBtn = DomFinder.findRiddleSubmitButton(document);
      this._markRiddleSubmitted(submitMode, chosenValues);
      const submitted = this._submitRiddleForm(submitBtn);
      return { ok: submitted, selectedOptions: chosenValues };
    }

    // 處理彈窗答題完成後的自動關閉與原視窗重整
    handlePopupWindowLifecycle() {
      const option = this.getOption();
      if (PageContext.isFrame()) return true;
      if (!option.riddlePopup || PageContext.hasRiddle()) return true;
      if (!window.opener || window.opener === window.self || window.opener.closed) return true;

      try {
        if (!PageContext.isInBattle(window.opener.document)) return true;
      } catch {
        return true;
      }

      try {
        window.opener.location.href = window.location.href;
      } catch {
        try { window.opener.location.reload(); } catch { /* ignore */ }
      }

      this._tryClosePopup(3, 350);
      return false;
    }

    async _tryClosePopup(attempts, delayMs) {
      for (let i = 0; i < attempts; i += 1) {
        await Utils.sleep(delayMs);
        try {
          window.opener = null;
          window.open('', '_self');
          window.close();
        } catch { /* ignore */ }
        if (window.closed) return;
      }
    }

    // 若剛答完小馬回到戰鬥頁面，清除歷史表單 POST 狀態避免重新整理重複送出
    cleanupPostRiddleHistory() {
      if (PageContext.isInBattle() && !PageContext.hasRiddle() && this.storage.getOnRiddle()) {
        try {
          window.history.replaceState(null, '', window.location.href);
        } catch { /* ignore */ }
        this.storage.setOnRiddle(false);
      }
    }

    // 僅在戰鬥頁面（恆定世界與異世界皆適用）建立獨立執行緒偵測小馬答題
    startWatcherIfBattle() {
      const option = this.getOption();
      if (!option.riddleEnabled || !PageContext.isInBattle()) {
        this.stopWatcher();
        return false;
      }
      if (this.watching) return true;

      this.watching = true;
      this.imagePopup.ensureStyle();

      // 1) 啟動獨立 Web Worker 心跳執行緒（不受主執行緒背景分頁節流影響）
      this.heartbeat = new WorkerHeartbeat(TIME.RIDDLE_WATCH_INTERVAL, () => {
        this._checkDOM();
      });
      this.heartbeat.start();

      // 2) 載入完成後立即執行一次狀態檢查
      this._checkDOM();
      this._emitState();
      return true;
    }

    stopWatcher() {
      this.watching = false;
      if (this.heartbeat) {
        this.heartbeat.stop();
        this.heartbeat = null;
      }
      this.imagePopup.close();
      if (this.riddleActive) {
        this._onRiddleEnded();
      }
      this._emitState();
    }

    _getRiddleSignature(doc = document) {
      try {
        const uw = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
        if (Number.isFinite(Number(uw.end_time))) {
          return `end:${uw.end_time}`;
        }
      } catch { /* ignore */ }
      const inline = this._readInlineScriptTiming(doc);
      if (inline && Number.isFinite(inline.endTime)) {
        return `inline:${inline.endTime}`;
      }
      const img = DomFinder.findRiddleImage(doc);
      return `url:${window.location.href}|img:${this._getImgSrc(img)}`;
    }

    _getImgSrc(imgEl) {
      if (!imgEl) return '';
      return String(imgEl.currentSrc || imgEl.src || imgEl.getAttribute('src') || '').trim();
    }

    _extractRiddleOptions(doc = document) {
      const checkboxes = DomFinder.findRiddleCheckboxes(doc);
      const options = [];
      const selectedOptions = [];

      for (const cb of checkboxes) {
        const value = String(cb.value || '').trim();
        if (!value) continue;

        let label = '';
        if (cb.id) {
          try {
            const escaped = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(cb.id) : cb.id;
            const lbl = doc.querySelector(`label[for="${escaped}"]`);
            if (lbl) label = lbl.textContent?.trim() || '';
          } catch { /* ignore */ }
        }
        if (!label && typeof cb.closest === 'function') {
          const parentLbl = cb.closest('label');
          if (parentLbl) label = parentLbl.textContent?.trim() || '';
        }
        if (!label) {
          label = RIDDLE_PONY_NAMES[value.toLowerCase()] || value;
        }

        options.push({ value, label });
        if (cb.checked) {
          selectedOptions.push(value);
        }
      }

      return { options, selectedOptions };
    }

    _waitForImageLoaded(imgEl, timeoutMs = 8000) {
      if (!imgEl) return Promise.resolve(false);
      if (imgEl.complete && imgEl.naturalWidth > 0) return Promise.resolve(true);
      return new Promise((resolve) => {
        let settled = false;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          imgEl.removeEventListener('load', onLoad);
          imgEl.removeEventListener('error', onError);
          resolve(ok);
        };
        const onLoad = () => finish(imgEl.naturalWidth > 0);
        const onError = () => finish(false);
        const timer = setTimeout(() => finish(Boolean(imgEl.complete && imgEl.naturalWidth > 0)), timeoutMs);
        imgEl.addEventListener('load', onLoad, { once: true });
        imgEl.addEventListener('error', onError, { once: true });
      });
    }

    async _captureImageAsBlobData(imgEl) {
      const imgSrc = this._getImgSrc(imgEl);
      if (!imgSrc) return null;

      // 直接從本地／瀏覽器快取解析原始 Blob（data: / blob: / only-if-cached，零網路請求、不重編碼）
      let blob = await Utils.resolveBlobFromImgUrlLocal(imgSrc);
      if (!blob || blob.size === 0) {
        const loaded = await this._waitForImageLoaded(imgEl, 8000);
        if (loaded) {
          blob = await Utils.resolveBlobFromImgUrlLocal(imgSrc);
        }
      }

      if (!blob || blob.size === 0) return null;

      return {
        imgSrc,
        imgBlob: blob,
        imgMimeType: blob.type || '',
        imgSize: blob.size || 0,
      };
    }

    _settlePendingImage(blob) {
      if (typeof this._resolvePendingImage === 'function') {
        const resolve = this._resolvePendingImage;
        this._resolvePendingImage = null;
        resolve(blob || null);
      }
    }

    async _captureAndSaveImage(imgEl, recordId, signature) {
      if (!imgEl || !recordId) {
        this._settlePendingImage(null);
        return null;
      }
      this.imgCaptureStarted = true;
      try {
        const captured = await this._captureImageAsBlobData(imgEl);
        if (!captured) {
          this._settlePendingImage(null);
          return null;
        }
        this.storage.updateRiddleRecord(recordId, {
          signature,
          imgSrc: captured.imgSrc,
          imgBlob: captured.imgBlob,
          imgMimeType: captured.imgMimeType,
          imgSize: captured.imgSize,
          imgEvicted: false,
        });
        if (this.activeMeta && this.activeMeta.recordId === recordId) {
          this.activeMeta.imgBlob = captured.imgBlob;
          this.activeMeta.imgSrc = captured.imgSrc;
        }
        this.lastRecordUpdateAt = TimeUtils.now();
        this._emitState();
        this._settlePendingImage(captured.imgBlob);
        this._emitEvent({
          type: 'riddle:image',
          recordId,
          signature,
          imgBlob: captured.imgBlob,
          imgMimeType: captured.imgMimeType,
          imgSize: captured.imgSize,
          imgSrc: captured.imgSrc,
        });
        return captured.imgBlob;
      } catch (err) {
        console.warn(`[${SCRIPT_PREFIX}] Failed to capture riddle image blob:`, err);
        this._settlePendingImage(null);
        return null;
      }
    }

    _bindRiddleInteractionListeners(recordId, signature) {
      const updateCheckedSelection = () => {
        if (!recordId || this.riddleSubmitted || this._suppressDomSelectionEmit) return;
        const { options, selectedOptions } = this._extractRiddleOptions(document);
        if (this.activeMeta && this.activeMeta.recordId === recordId) {
          this.activeMeta.options = options.length > 0 ? options : this.activeMeta.options;
          this.activeMeta.selectedOptions = selectedOptions;
        }
        this.storage.updateRiddleRecord(recordId, {
          signature,
          options,
          selectedOptions,
        });
        this.lastRecordUpdateAt = TimeUtils.now();
        this._emitEvent({
          type: 'riddle:selection',
          recordId,
          signature,
          selectedOptions,
          source: 'dom',
        });
      };

      const checkboxes = DomFinder.findRiddleCheckboxes(document);
      for (const cb of checkboxes) {
        if (this.boundCheckboxes.has(cb)) continue;
        this.boundCheckboxes.add(cb);
        cb.addEventListener('change', updateCheckedSelection);
      }

      const handleManualSubmit = () => {
        if (this.riddleSubmitted) return;
        const { selectedOptions } = this._extractRiddleOptions(document);
        this._markRiddleSubmitted('manual', selectedOptions);
      };

      const submitBtn = DomFinder.findRiddleSubmitButton(document);
      if (submitBtn && !this.boundSubmitButtons.has(submitBtn)) {
        this.boundSubmitButtons.add(submitBtn);
        submitBtn.addEventListener('click', handleManualSubmit);
      }

      const riddleForm = DomFinder.findRiddleForm(document);
      if (riddleForm && !this.boundForms.has(riddleForm)) {
        this.boundForms.add(riddleForm);
        riddleForm.addEventListener('submit', handleManualSubmit);
      }
    }

    _markRiddleSubmitted(submitMode = 'manual', selectedOptions = null) {
      if (this.riddleSubmitted) return;
      this.riddleSubmitted = true;
      this.submittedSignature = this._getRiddleSignature(document);

      const finalSelected = Array.isArray(selectedOptions)
        ? selectedOptions
        : this._extractRiddleOptions(document).selectedOptions;

      if (this.activeRecordId) {
        this.storage.updateRiddleRecord(this.activeRecordId, {
          signature: this.activeSignature || this.submittedSignature,
          selectedOptions: finalSelected,
          status: 'submitted',
          submitMode,
          submittedAt: TimeUtils.now(),
        });
        this.lastRecordUpdateAt = TimeUtils.now();
        if (this.endedEmittedForRecordId !== this.activeRecordId) {
          this.endedEmittedForRecordId = this.activeRecordId;
          this._emitEvent({
            type: 'riddle:ended',
            recordId: this.activeRecordId,
            signature: this.activeSignature || this.submittedSignature,
            world: this.activeMeta?.world || (PageContext.isIsekai() ? 'isekai' : 'persistent'),
            worldLabel: this.activeMeta?.worldLabel || (PageContext.isIsekai() ? t('card.worldIsekai') : t('card.worldPersistent')),
            battleType: this.activeMeta?.battleType || BATTLE_TYPES.UNKNOWN,
            battleTypeLabel: this.activeMeta?.battleTypeLabel || t('riddle.battleType.unknown'),
            options: this.activeMeta?.options || [],
            selectedOptions: finalSelected,
            status: 'submitted',
            submitMode,
            time: TimeUtils.now(),
          });
        }
      }

      this.audioAlarm.stop();
      this._emitState();
    }

    /**
     * 取得目前 DOM 的戰鬥與小馬答題快照（集中查詢避免重複觸發 DOM 掃描）。
     * @returns {{ inBattleMain: boolean, riddlePresent: boolean }}
     */
    _getDOMCheckState() {
      const inBattleMain = PageContext.isBattleMainActive();
      const riddlePresent = PageContext.hasRiddle();
      return { inBattleMain, riddlePresent };
    }

    /**
     * 若目前位於戰鬥主畫面，同步戰鬥類型上下文供小馬答題記錄使用。
     * @param {boolean} inBattleMain
     */
    _syncBattleContextIfActive(inBattleMain) {
      if (inBattleMain) {
        BattleContextTracker.syncFromPage(document, window.location);
      }
    }

    /**
     * 確認已返回戰鬥主畫面且無小馬表單時，重置提交鎖定、停止警報並清理 POST 歷史紀錄。
     */
    _handleReturnedToBattle() {
      this.submittedSignature = null;
      if (this.riddleActive || this.audioAlarm.isPlaying) {
        this._onRiddleEnded();
      }
      this.cleanupPostRiddleHistory();
    }

    /**
     * 根據小馬表單是否出現與目前追蹤狀態執行狀態機轉移。
     * @param {boolean} riddlePresent
     */
    _handleRiddleStateTransition(riddlePresent) {
      if (riddlePresent && !this.riddleActive) {
        // 避免剛送出答題等待跳轉回戰鬥畫面期間，重複觸發同一場小馬警報
        const currentSig = this._getRiddleSignature(document);
        if (this.submittedSignature && this.submittedSignature === currentSig) {
          if (this.audioAlarm.isPlaying) this.audioAlarm.stop();
          return;
        }
        this._onRiddleDetected();
        return;
      }

      if (riddlePresent && this.riddleActive) {
        // 已送出答案但頁面尚未切換時，確保警報保持停止
        if (this.riddleSubmitted) {
          if (this.audioAlarm.isPlaying) this.audioAlarm.stop();
          return;
        }
        this._onRiddleTick();
        return;
      }

      if (!riddlePresent && this.riddleActive) {
        this._onRiddleEnded();
      }
    }

    /**
     * 由 WorkerHeartbeat 週期性觸發的 DOM 檢查入口。
     * 依序執行：功能開關檢查 → 讀取 DOM 快照 → 同步戰鬥上下文 → 返回戰鬥清理 / 小馬狀態轉移。
     */
    _checkDOM() {
      if (!this.getOption().riddleEnabled) {
        this.stopWatcher();
        return;
      }

      const { inBattleMain, riddlePresent } = this._getDOMCheckState();
      this._syncBattleContextIfActive(inBattleMain);

      if (inBattleMain && !riddlePresent) {
        this._handleReturnedToBattle();
        return;
      }

      this._handleRiddleStateTransition(riddlePresent);
    }

    _onRiddleDetected() {
      const option = this.getOption();
      const now = TimeUtils.now();
      this.riddleActive = true;
      this.riddleSubmitted = false;
      this.submittedSignature = null;
      this.handedOffToPopup = false;
      this.imgCaptureStarted = false;
      this.originalTitle = document.title;
      this.storage.setOnRiddle(true);

      const signature = this._getRiddleSignature(document);
      const battleCtx = BattleContextTracker.resolveBattleContext(document, window.location);
      const { options, selectedOptions } = this._extractRiddleOptions(document);
      const imgEl = DomFinder.findRiddleImage(document);
      if (imgEl) this.imagePopup.bind(imgEl);
      const imgSrc = this._getImgSrc(imgEl);

      // 若同一場小馬答題已於資料庫中存在（例如獨立彈窗或重整頁面），沿用既有 ID 進行合併更新
      const existing = this.storage.getAllRiddles(now).find(
        (rec) => rec.signature && rec.signature === signature && Math.abs(rec.time - now) <= 5 * TIME.MIN,
      );
      const recordId = existing ? existing.id : `rm_${now}_${Math.random().toString(36).slice(2, 8)}`;
      this.activeRecordId = recordId;
      this.activeSignature = signature;
      this.endedEmittedForRecordId = null;

      const worldLabel = battleCtx.world === 'isekai' ? t('card.worldIsekai') : t('card.worldPersistent');
      this.activeMeta = {
        recordId,
        signature,
        world: battleCtx.world,
        worldLabel,
        battleType: battleCtx.battleType,
        battleTypeLabel: battleCtx.battleTypeLabel,
        battleUrl: battleCtx.battleUrl,
        options,
        selectedOptions,
        imgSrc,
        imgBlob: existing?.imgBlob || null,
        time: existing ? existing.time : now,
      };

      this.storage.upsertRiddleRecord({
        id: recordId,
        time: existing ? existing.time : now,
        signature,
        world: battleCtx.world,
        battleType: battleCtx.battleType,
        battleTypeLabel: battleCtx.battleTypeLabel,
        battleUrl: battleCtx.battleUrl,
        options,
        selectedOptions,
        status: existing?.status || 'pending',
        submitMode: existing?.submitMode || 'pending',
        submittedAt: existing?.submittedAt || 0,
        imgSrc,
        imgBlob: existing?.imgBlob || null,
        imgMimeType: existing?.imgMimeType || '',
        imgSize: existing?.imgSize || 0,
      }, now);
      this.lastRecordUpdateAt = now;

      // 若啟用彈窗答題且目前非彈窗本體，開啟獨立答題視窗（交由彈窗擷取圖片與通知，避免母視窗重複執行）
      if (option.riddlePopup && !window.opener) {
        const popup = window.open(window.location.href, `riddleWindow_${battleCtx.world}`, 'resizable,scrollbars,width=1241,height=707');
        if (popup) {
          this.handedOffToPopup = true;
          this._emitState();
          return;
        }
      }

      this._settlePendingImage(null);
      if (existing?.imgBlob) {
        this.imgCaptureStarted = true;
        this.activeImagePromise = Promise.resolve(existing.imgBlob);
      } else if (imgEl && imgSrc) {
        this.activeImagePromise = this._captureAndSaveImage(imgEl, recordId, signature);
      } else {
        this.activeImagePromise = new Promise((resolve) => {
          this._resolvePendingImage = resolve;
        });
      }
      this.activeMeta.imagePromise = this.activeImagePromise;

      // 綁定選項勾選與手動送出監聽，答題送出瞬間記錄選項、立即停止警報並鎖定本次答題避免重複警報
      this._bindRiddleInteractionListeners(recordId, signature);

      // 若一載入剩餘秒數就已經達到自動提交門檻且可直接送出，先檢查避免無謂重複拉響警報
      const initialRemaining = this.readRiddleRemainingSeconds();
      if (initialRemaining !== null) {
        this.remainingSec = initialRemaining;
        document.title = `${t('riddle.titlePrefix', { sec: initialRemaining })} ${this.originalTitle.replace(/^\[小馬 \d+s\]\s*/, '')}`;
      }

      // 觸發桌面通知
      if (option.riddleNotificationEnabled) {
        this.sendNotification(t('notify.riddle.title'), t('notify.riddle.body'), 30 * TIME.SEC);
      }

      // 觸發隱藏播放器聲音警報
      if (option.riddleAudioEnabled) {
        this.audioAlarm.play({
          loop: option.riddleAudioLoop,
          onStopped: () => this._emitState(),
        });
      }

      // 通知外掛模組（如 hvER_Telegram）小馬答題出現（夾帶 imagePromise 消除圖片競態）
      this._emitEvent({
        type: 'riddle:detected',
        ...this.activeMeta,
        remainingSec: this.remainingSec,
        imagePromise: this.activeImagePromise,
      });

      this._onRiddleTick();
    }

    _onRiddleTick() {
      if (this.riddleSubmitted) {
        if (this.audioAlarm.isPlaying) this.audioAlarm.stop();
        return;
      }

      if (!this.imgCaptureStarted && this.activeRecordId) {
        const imgEl = DomFinder.findRiddleImage(document);
        if (imgEl) this.imagePopup.bind(imgEl);
        if (imgEl && this._getImgSrc(imgEl)) {
          this._captureAndSaveImage(imgEl, this.activeRecordId, this.activeSignature);
        }
      }
      if (this.activeRecordId) {
        this._bindRiddleInteractionListeners(this.activeRecordId, this.activeSignature);
      }

      const remaining = this.readRiddleRemainingSeconds();
      if (remaining !== null) {
        this.remainingSec = remaining;
        document.title = `${t('riddle.titlePrefix', { sec: remaining })} ${this.originalTitle.replace(/^\[小馬 \d+s\]\s*/, '')}`;

        const option = this.getOption();
        if (!this.riddleSubmitted && remaining <= option.riddleAnswerTime) {
          this._handleAutoSubmit();
        }
      }
      this._emitState();
    }

    _onRiddleEnded() {
      const endedRecordId = this.activeRecordId;
      const endedMeta = this.activeMeta;
      const wasHandedOff = this.handedOffToPopup;
      if (!this.riddleSubmitted && !wasHandedOff && endedRecordId) {
        const existing = this.storage.getAllRiddles().find((r) => r.id === endedRecordId);
        if (existing && existing.status === 'pending') {
          this.storage.updateRiddleRecord(endedRecordId, {
            status: 'unsubmitted',
            submitMode: 'unsubmitted',
          });
          this.lastRecordUpdateAt = TimeUtils.now();
        }
        if (this.endedEmittedForRecordId !== endedRecordId) {
          this.endedEmittedForRecordId = endedRecordId;
          this._emitEvent({
            type: 'riddle:ended',
            recordId: endedRecordId,
            signature: endedMeta?.signature || this.activeSignature,
            world: endedMeta?.world || (PageContext.isIsekai() ? 'isekai' : 'persistent'),
            worldLabel: endedMeta?.worldLabel || (PageContext.isIsekai() ? t('card.worldIsekai') : t('card.worldPersistent')),
            battleType: endedMeta?.battleType || BATTLE_TYPES.UNKNOWN,
            battleTypeLabel: endedMeta?.battleTypeLabel || t('riddle.battleType.unknown'),
            options: endedMeta?.options || [],
            selectedOptions: existing?.selectedOptions || endedMeta?.selectedOptions || [],
            status: 'unsubmitted',
            submitMode: 'unsubmitted',
            time: TimeUtils.now(),
          });
        }
      }
      this.riddleActive = false;
      this.riddleSubmitted = false;
      this.handedOffToPopup = false;
      this.imgCaptureStarted = false;
      this._settlePendingImage(null);
      this.activeImagePromise = null;
      this.activeRecordId = null;
      this.activeSignature = null;
      this.activeMeta = null;
      this.remainingSec = null;
      this.inlineTimingCache = null;
      this.imagePopup.close();
      this.audioAlarm.stop();
      if (this.originalTitle) {
        document.title = this.originalTitle;
      }
      this._emitState();
    }

    // 嘗試從頁面內嵌 <script> 解析 end_time 與 time_skew（供動態載入或全域變數封裝時備援）
    _readInlineScriptTiming(doc = document) {
      if (this.inlineTimingCache !== null) return this.inlineTimingCache;
      const scripts = DomFinder.safeQueryAll(doc, 'script');
      for (const sc of scripts) {
        const text = sc.textContent || '';
        const endMatch = text.match(/\bend_time\s*=\s*(\d+)/);
        if (!endMatch) continue;
        const endTime = Number(endMatch[1]);
        const skewMatch = text.match(/\btime_skew\s*=\s*(\d+)\s*-\s*Math\.floor/);
        const timeSkew = skewMatch ? (Number(skewMatch[1]) - Math.floor(Date.now() / 1000)) : 0;
        if (Number.isFinite(endTime)) {
          this.inlineTimingCache = { endTime, timeSkew };
          return this.inlineTimingCache;
        }
      }
      this.inlineTimingCache = false;
      return false;
    }

    // 讀取小馬答題剩餘秒數（四層寬鬆備援：原生變數 -> 內嵌腳本 -> 精靈圖 -> 純文字）
    readRiddleRemainingSeconds(doc = document) {
      // 1) 原生頁面全域計時變數（var end_time, time_skew）
      try {
        const uw = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
        if (Number.isFinite(Number(uw.end_time)) && Number.isFinite(Number(uw.time_skew))) {
          return Math.max(0, Math.ceil(Number(uw.end_time) - Date.now() / 1000 - Number(uw.time_skew)));
        }
      } catch { /* ignore */ }

      // 2) 內嵌腳本計時變數備援
      const inlineTiming = this._readInlineScriptTiming(doc);
      if (inlineTiming) {
        return Math.max(0, Math.ceil(inlineTiming.endTime - Date.now() / 1000 - inlineTiming.timeSkew));
      }

      // 3) 精靈圖數字解析（不限定嚴格 > div > div 巢狀深度）
      const counterEl = DomFinder.findRiddleCounter(doc);
      if (counterEl) {
        const spriteNodes = DomFinder.safeQueryAll(counterEl, SELECTORS.RIDDLE_COUNTER_SPRITES)
          .filter((node) => Boolean(node.style?.backgroundPosition));
        if (spriteNodes.length > 0) {
          let composed = '';
          let valid = true;
          for (const node of spriteNodes) {
            const bgPos = node.style.backgroundPosition || '';
            const match = bgPos.match(/(-?\d+)px\s*$/);
            if (!match) { valid = false; break; }
            const digit = Math.round(Math.abs(parseInt(match[1], 10)) / 12);
            if (!Number.isFinite(digit) || digit < 0 || digit > 9) { valid = false; break; }
            composed = `${digit}${composed}`;
          }
          if (valid && composed) {
            const value = Number.parseInt(composed, 10);
            if (Number.isFinite(value)) return value;
          }
        }

        // 4) 純文字數字備援（如 "28" 或 "28s"）
        const textMatch = (counterEl.textContent || '').trim().match(/(\d+)/);
        if (textMatch) {
          const parsed = Number.parseInt(textMatch[1], 10);
          if (Number.isFinite(parsed)) return parsed;
        }
      }

      return null;
    }

    _submitRiddleForm(submitBtn) {
      const form = DomFinder.findRiddleForm(document);
      try {
        if (typeof unsafeWindow !== 'undefined' && typeof unsafeWindow.check_submit_button === 'function') {
          unsafeWindow.check_submit_button();
        }
      } catch { /* ignore */ }

      if (submitBtn) {
        // HV 原生 #riddlesubmit 預設為 disabled="disabled"，必須先解除 disabled 才能透過 click() 送出 riddlesubmit 參數
        submitBtn.disabled = false;
        submitBtn.removeAttribute('disabled');
        submitBtn.click();
        return true;
      }
      if (form && typeof form.submit === 'function') {
        form.submit();
        return true;
      }
      return false;
    }

    _handleAutoSubmit() {
      const option = this.getOption();
      const checkboxes = DomFinder.findRiddleCheckboxes(document);
      const checked = checkboxes.filter((cb) => cb.checked);
      const submitBtn = DomFinder.findRiddleSubmitButton(document);

      // HV 規則：有效選項數為 1 ~ 3 隻（selected_count > 0 && selected_count < 4）
      if (checked.length > 0 && checked.length <= LIMITS.MAX_RIDDLE_ANSWERS) {
        const chosenValues = checked.map((cb) => String(cb.value || '').trim()).filter(Boolean);
        this._markRiddleSubmitted('auto_checked', chosenValues);
        this._submitRiddleForm(submitBtn);
        return;
      }
      if (checked.length > LIMITS.MAX_RIDDLE_ANSWERS) {
        // 使用者誤勾超過 3 隻時不強制提交無效表單
        return;
      }

      const chooseCount = Utils.clamp(option.riddleAnswerChoose || 0, 0, LIMITS.MAX_RIDDLE_ANSWERS);
      const form = DomFinder.findRiddleForm(document);
      const canSubmitDom = Boolean(submitBtn || (form && typeof form.submit === 'function'));
      const submitMode = chooseCount > 0 ? 'auto_random' : 'auto_empty';

      if (canSubmitDom && (chooseCount === 0 || checkboxes.length > 0)) {
        if (chooseCount > 0) {
          // 直接從實際 DOM 選項隨機挑選，避免未來小馬選項 value 更動時比對失敗
          const pickedBoxes = Utils.shuffleArray(checkboxes).slice(0, Math.min(chooseCount, checkboxes.length));
          const pickedValues = pickedBoxes.map((cb) => String(cb.value || '').trim()).filter(Boolean);
          for (const cb of pickedBoxes) {
            cb.checked = true;
          }
          this._markRiddleSubmitted(submitMode, pickedValues);
          for (const cb of pickedBoxes) {
            cb.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } else {
          // 自動勾選數量為 0 時不勾選任何選項，倒計時達到設定值仍強制送出表單
          this._markRiddleSubmitted(submitMode, []);
        }
        if (this._submitRiddleForm(submitBtn)) return;
      }

      // 備援：透過 GM_xmlhttpRequest 送出表單
      if (typeof GM_xmlhttpRequest === 'function') {
        const chosen = chooseCount > 0 ? Utils.shuffleArray(RIDDLE_PONIES).slice(0, chooseCount) : [];
        this._markRiddleSubmitted(submitMode, chosen);
        const body = `riddlesubmit=Submit+Answer${chosen.map((ans) => `&riddleanswer[]=${encodeURIComponent(ans)}`).join('')}`;
        GM_xmlhttpRequest({
          method: 'POST',
          url: window.location.href,
          data: body,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          onload: () => window.location.reload(),
          onerror: () => window.location.reload(),
        });
      } else {
        this._markRiddleSubmitted(submitMode, []);
      }
    }

    sendNotification(title, text, timeoutMs = 5000) {
      const option = this.getOption();
      let iconUrl = '';
      try {
        const imgBase = typeof unsafeWindow !== 'undefined' && unsafeWindow.IMG_URL ? unsafeWindow.IMG_URL : '/y/';
        iconUrl = `${window.location.origin}${imgBase}hentaiverse.png`;
      } catch { /* ignore */ }

      if (typeof GM_notification === 'function') {
        try {
          GM_notification({
            title,
            text,
            image: iconUrl || undefined,
            highlight: Boolean(option.riddleFocusNotification),
            timeout: timeoutMs,
            onclick: () => {
              try { window.focus(); } catch { /* ignore */ }
            },
          });
          return true;
        } catch (err) {
          console.warn(`[${SCRIPT_PREFIX}] GM_notification failed:`, err);
        }
      }

      if (typeof Notification === 'function') {
        if (Notification.permission === 'granted') {
          const n = new Notification(title, { body: text, icon: iconUrl || undefined });
          n.onclick = () => { try { window.focus(); } catch { /* ignore */ } };
          setTimeout(() => n.close(), timeoutMs);
          return true;
        }
        if (Notification.permission !== 'denied') {
          Notification.requestPermission().then((perm) => {
            if (perm === 'granted') {
              const n = new Notification(title, { body: text, icon: iconUrl || undefined });
              setTimeout(() => n.close(), timeoutMs);
            }
          });
        }
      }
      return false;
    }

    getState() {
      return {
        watching: this.watching,
        active: this.riddleActive,
        remainingSec: this.remainingSec,
        alarmPlaying: this.audioAlarm.isPlaying,
        lastRecordUpdateAt: this.lastRecordUpdateAt,
      };
    }

    _emitState() {
      if (this.onStateChange) {
        this.onStateChange(this.getState());
      }
    }
  }

  // ============================================================================
  // 12. FLUTTER + MATERIAL 3 WIDGET LIBRARY (宣告式元件建構器)
  // ============================================================================

  const W = Object.freeze({
    el(tag, props = {}, children = []) {
      const node = document.createElement(tag);
      for (const [k, v] of Object.entries(props || {})) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'className') {
          node.className = v;
        } else if (k === 'text') {
          node.textContent = String(v);
        } else if (k === 'html') {
          node.innerHTML = String(v);
        } else if (k === 'dataset' && typeof v === 'object') {
          for (const [dk, dv] of Object.entries(v)) {
            if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
          }
        } else if (k === 'style' && typeof v === 'object') {
          Object.assign(node.style, v);
        } else if (k.startsWith('on') && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'ref' && typeof v === 'function') {
          v(node);
        } else if (v === true) {
          node.setAttribute(k, '');
        } else {
          node.setAttribute(k, String(v));
        }
      }

      const list = Array.isArray(children) ? children : [children];
      for (const child of list) {
        if (child === null || child === undefined || child === false) continue;
        node.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
      }
      return node;
    },

    Icon(name, size = '') {
      return W.el('span', {
        className: `m3-icon${size ? ` m3-icon--${size}` : ''}`,
        html: ICONS[name] || '',
        'aria-hidden': 'true',
      });
    },

    IconButton({ icon, title, onClick, active = false, danger = false, className = '', ref = null }) {
      return W.el('button', {
        type: 'button',
        className: `m3-icon-btn${active ? ' is-active' : ''}${danger ? ' is-danger' : ''}${className ? ` ${className}` : ''}`,
        title,
        'aria-label': title,
        onClick,
        ref,
      }, [W.Icon(icon)]);
    },

    Button({ label, icon = null, variant = 'filled', small = false, disabled = false, onClick }) {
      return W.el('button', {
        type: 'button',
        className: `m3-btn m3-btn--${variant}${small ? ' m3-btn--sm' : ''}`,
        disabled,
        onClick,
      }, [
        icon ? W.Icon(icon, 'sm') : null,
        W.el('span', { text: label }),
      ]);
    },

    Chip({ label, tone = 'neutral', icon = null }) {
      return W.el('span', { className: `m3-chip m3-chip--${tone}` }, [
        icon ? W.Icon(icon, 'sm') : null,
        W.el('span', { text: label }),
      ]);
    },

    FilterChip({ label, selected = false, onClick }) {
      return W.el('button', {
        type: 'button',
        className: `m3-filter-chip${selected ? ' is-selected' : ''}`,
        text: label,
        onClick,
      });
    },

    SectionHeader(title, subtitle = '') {
      return W.el('div', { className: 'm3-section-header' }, [
        W.el('div', { className: 'm3-section-title', text: title }),
        subtitle ? W.el('div', { className: 'm3-section-subtitle', text: subtitle }) : null,
      ]);
    },

    Card({ children = [], filled = false, padded = false }) {
      return W.el('div', {
        className: `m3-card${filled ? ' m3-card--filled' : ''}${padded ? ' m3-card--padded' : ''}`,
      }, children);
    },

    Callout({ tone = 'info', icon = null, title = '', body = '', linkHref = '', linkText = '' }) {
      return W.el('div', { className: `m3-callout m3-callout--${tone}` }, [
        icon ? W.Icon(icon) : null,
        W.el('div', {}, [
          title ? W.el('div', { className: 'm3-callout-title', text: title }) : null,
          W.el('div', {}, [
            W.el('span', { text: body }),
            linkHref ? W.el('span', { text: ' ' }) : null,
            linkHref ? W.el('a', { href: linkHref, target: '_blank', rel: 'noopener noreferrer', text: linkText }) : null,
          ]),
        ]),
      ]);
    },

    SwitchListTile({ title, subtitle = '', badge = null, checked = false, disabled = false, onChange }) {
      const input = W.el('input', {
        type: 'checkbox',
        onChange: (e) => onChange(Boolean(e.target.checked)),
      });
      input.checked = Boolean(checked);

      return W.el('label', { className: `m3-tile${disabled ? ' is-disabled' : ''}` }, [
        W.el('div', { className: 'm3-tile-text' }, [
          badge
            ? W.el('div', { className: 'm3-tile-title-row' }, [
                W.el('div', { className: 'm3-tile-title', text: title }),
                badge,
              ])
            : W.el('div', { className: 'm3-tile-title', text: title }),
          subtitle ? W.el('div', { className: 'm3-tile-subtitle', text: subtitle }) : null,
        ]),
        W.el('span', { className: 'm3-switch' }, [
          input,
          W.el('span', { className: 'm3-switch-track' }, [
            W.el('span', { className: 'm3-switch-thumb' }),
          ]),
        ]),
      ]);
    },

    NumberFieldTile({ title, subtitle = '', value = 0, min = 0, max = 9999, step = 1, unit = '', disabled = false, onChange }) {
      const input = W.el('input', {
        type: 'number',
        className: 'm3-input m3-input--number',
        min,
        max,
        step,
        value,
        onChange: (e) => {
          const parsed = Utils.clamp(Math.round(Number(e.target.value) || 0), min, max);
          e.target.value = String(parsed);
          onChange(parsed);
        },
      });
      return W.el('div', { className: `m3-tile${disabled ? ' is-disabled' : ''}` }, [
        W.el('div', { className: 'm3-tile-text' }, [
          W.el('div', { className: 'm3-tile-title', text: title }),
          subtitle ? W.el('div', { className: 'm3-tile-subtitle', text: subtitle }) : null,
        ]),
        W.el('div', { className: 'm3-input-wrap' }, [
          input,
          unit ? W.el('span', { className: 'm3-input-unit', text: unit }) : null,
        ]),
      ]);
    },

    TextFieldTile({ title, subtitle = '', value = '', placeholder = '', type = 'text', disabled = false, onChange }) {
      const isPassword = type === 'password';
      const input = W.el('input', {
        type,
        className: `m3-input m3-input--full${isPassword ? ' m3-input--with-toggle' : ''}`,
        value,
        placeholder,
        autocomplete: 'off',
        onChange: (e) => onChange(e.target.value.trim()),
      });

      let fieldNode = input;
      if (isPassword) {
        let revealed = false;
        const eyeBtn = W.IconButton({
          icon: 'eye',
          title: t('app.togglePassword'),
          className: 'm3-input-eye',
          onClick: (e) => {
            e.preventDefault();
            e.stopPropagation();
            revealed = !revealed;
            input.type = revealed ? 'text' : 'password';
            eyeBtn.innerHTML = `<span class="m3-icon m3-icon--sm">${revealed ? ICONS.eyeOff : ICONS.eye}</span>`;
          },
        });
        eyeBtn.innerHTML = `<span class="m3-icon m3-icon--sm">${ICONS.eye}</span>`;
        fieldNode = W.el('div', { className: 'm3-input-field-wrap' }, [input, eyeBtn]);
      }

      return W.el('div', { className: `m3-tile m3-tile--column${disabled ? ' is-disabled' : ''}` }, [
        W.el('div', { className: 'm3-tile-text' }, [
          W.el('div', { className: 'm3-tile-title', text: title }),
          subtitle ? W.el('div', { className: 'm3-tile-subtitle', text: subtitle }) : null,
        ]),
        fieldNode,
      ]);
    },

    SliderTile({ title, subtitle = '', value = 85, min = 0, max = 100, unit = '%', disabled = false, onChange }) {
      let valueLabel = null;
      const slider = W.el('input', {
        type: 'range',
        className: 'm3-slider',
        min,
        max,
        value,
        onInput: (e) => {
          if (valueLabel) valueLabel.textContent = `${e.target.value}${unit}`;
        },
        onChange: (e) => onChange(Utils.clamp(Math.round(Number(e.target.value)), min, max)),
      });
      return W.el('div', { className: `m3-tile m3-tile--column${disabled ? ' is-disabled' : ''}` }, [
        W.el('div', { className: 'm3-tile-text' }, [
          W.el('div', { className: 'm3-tile-title', text: title }),
          subtitle ? W.el('div', { className: 'm3-tile-subtitle', text: subtitle }) : null,
        ]),
        W.el('div', { className: 'm3-slider-row' }, [
          slider,
          W.el('span', {
            className: 'm3-slider-value',
            text: `${value}${unit}`,
            ref: (el) => { valueLabel = el; },
          }),
        ]),
      ]);
    },

    StatCard({ label, value, subtitle = '', tone = 'neutral', small = false }) {
      return W.el('div', { className: 'm3-stat-card', dataset: { tone } }, [
        W.el('div', { className: 'm3-stat-label', text: label }),
        W.el('div', { className: `m3-stat-value${small ? ' m3-stat-value--sm' : ''}`, text: String(value) }),
        subtitle ? W.el('div', { className: 'm3-stat-sub', text: subtitle }) : null,
      ]);
    },
  });

  // ============================================================================
  // 13. FLUTTER + M3 APPLICATION UI (右上角可拖曳卡片 + 獨立三頁式設定面板)
  // ============================================================================

  class MaterialAppUI {
    constructor({ storage, encounterService, riddleService, audioAlarm, getOption, updateOption, resetOption }) {
      this.storage = storage;
      this.encounterService = encounterService;
      this.riddleService = riddleService;
      this.audioAlarm = audioAlarm;
      this.getOption = getOption;
      this.updateOption = updateOption;
      this.resetOption = resetOption;

      this.host = null;
      this.shadow = null;
      this.root = null;
      this.cardEl = null;
      this.scrimEl = null;
      this.pageViewport = null;
      this.navRailEl = null;
      this.navItems = new Map();
      this.navBadges = new Map();
      this.customTabs = new Map();
      this.logsLiveRefs = null;
      this.snackbarEl = null;
      this.snackbarTimer = null;

      this.isOpen = false;
      this.activeTab = 'encounter'; // 'encounter' | 'logs' | 'riddle' | 'riddleLogs'
      this.logDateFilter = 'auto'; // 'auto' | 'all' | 'YYYY-MM-DD'
      this.riddleDayFilter = 'all'; // 'all' | 'YYYY-MM-DD'
      this.riddleTypeFilter = 'all'; // 'all' | BATTLE_TYPES.*
      this.riddleObjectUrls = [];
      this.lightboxEl = null;
      this.lastRiddleRecordUpdateAt = 0;
      this.lastSnap = null;
      this.lastRiddleState = { watching: false, active: false, remainingSec: null, alarmPlaying: false };

      // 浮動卡片動態節點參照
      this.cardRefs = {};
      this.dragState = null;
    }

    mount() {
      if (this.host) return;
      this.host = document.createElement('div');
      this.host.id = 'hv-er-m3-host';
      this.shadow = this.host.attachShadow({ mode: 'open' });

      const styleEl = document.createElement('style');
      styleEl.textContent = loadM3Styles();
      this.shadow.appendChild(styleEl);

      this.root = W.el('div', {
        className: 'm3-root',
        dataset: { theme: this.getOption().themeMode },
      });
      this.shadow.appendChild(this.root);

      this._buildFloatingCard();
      this._buildSettingsDialog();
      this._buildSnackBar();

      (document.body || document.documentElement).appendChild(this.host);
      this._applyCardPosition();
      window.addEventListener('resize', () => this._clampCardToViewport());
      window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (this.lightboxEl) {
          this._closeRiddleLightbox();
          return;
        }
        if (this.isOpen) this.closeDialog();
      });
    }

    // ---------- 右上角整合卡片（設定按鈕 + 倒計時區塊 + 滑鼠拖曳） ----------
    _buildFloatingCard() {
      const pauseBtn = W.IconButton({
        icon: 'pause',
        title: t('card.pause'),
        onClick: (e) => {
          e.stopPropagation();
          const next = !this.storage.getPaused();
          this.storage.setPaused(next);
          this.updateEncounterView(this.encounterService.getSnapshot());
          this.showSnackBar(next ? t('card.status.manual_paused') : t('card.resume'));
        },
        ref: (el) => { this.cardRefs.pauseBtn = el; },
      });

      const muteBtn = W.IconButton({
        icon: 'volumeOff',
        title: t('card.muteAlarm'),
        danger: true,
        onClick: (e) => {
          e.stopPropagation();
          this.audioAlarm.stop({ broadcast: true });
          this.updateRiddleView(this.riddleService.getState());
          this.showSnackBar(t('riddle.audioStopped'));
        },
        ref: (el) => { this.cardRefs.muteBtn = el; },
      });
      muteBtn.style.display = 'none';

      const compactBtn = W.IconButton({
        icon: 'compact',
        title: t('card.compact'),
        onClick: (e) => {
          e.stopPropagation();
          this.setCompactCard(true);
        },
      });

      const settingsBtn = W.IconButton({
        icon: 'settings',
        title: t('card.settings'),
        onClick: (e) => {
          e.stopPropagation();
          this.openDialog();
        },
      });

      this.cardEl = W.el('div', {
        className: `m3-floating-card${this.getOption().compactCard ? ' is-compact' : ''}`,
        title: t('card.dragHint'),
      }, [
        W.el('div', { className: 'm3-card-body' }, [
          W.el('div', { className: 'm3-card-top-row' }, [
            W.el('span', {
              className: 'm3-countdown-time',
              text: '--:--',
              ref: (el) => { this.cardRefs.time = el; },
            }),
            W.el('span', {
              className: 'm3-count-pill',
              text: '0/24',
              ref: (el) => { this.cardRefs.pill = el; },
            }),
          ]),
          W.el('div', { className: 'm3-card-sub-row' }, [
            W.el('span', {
              className: 'm3-status-dot',
              ref: (el) => { this.cardRefs.dot = el; },
            }),
            W.el('span', {
              className: 'm3-status-text',
              text: t('card.status.countdown'),
              ref: (el) => { this.cardRefs.status = el; },
            }),
          ]),
        ]),
        W.el('div', { className: 'm3-card-actions' }, [muteBtn, pauseBtn, compactBtn, settingsBtn]),
      ]);

      this._bindCardDrag();
      this.cardEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.storage.setCardPosition(null);
        this._applyCardPosition();
        this.showSnackBar(t('card.posReset'));
      });
      this.root.appendChild(this.cardEl);
    }

    setCompactCard(compact) {
      const next = Boolean(compact);
      this.updateOption({ compactCard: next });
      if (this.cardEl) {
        this.cardEl.classList.toggle('is-compact', next);
        this._clampCardToViewport();
      }
    }

    _bindCardDrag() {
      const onPointerDown = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        // 點擊按鈕時不啟動拖曳
        if (e.target.closest('button')) return;
        e.preventDefault();

        const rect = this.cardEl.getBoundingClientRect();
        this.dragState = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          originLeft: rect.left,
          originTop: rect.top,
          moved: false,
        };
        try { this.cardEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      };

      const onPointerMove = (e) => {
        if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
        const dx = e.clientX - this.dragState.startX;
        const dy = e.clientY - this.dragState.startY;
        if (!this.dragState.moved && Math.hypot(dx, dy) < LIMITS.DRAG_THRESHOLD_PX) return;

        this.dragState.moved = true;
        this.cardEl.classList.add('is-dragging');
        const nextPos = this._clampCoords(this.dragState.originLeft + dx, this.dragState.originTop + dy);
        this.cardEl.style.left = `${nextPos.x}px`;
        this.cardEl.style.top = `${nextPos.y}px`;
        this.cardEl.style.right = 'auto';
      };

      const finishDrag = (e) => {
        if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
        const wasMoved = this.dragState.moved;
        const pid = this.dragState.pointerId;
        this.dragState = null;
        this.cardEl.classList.remove('is-dragging');
        try {
          if (this.cardEl.hasPointerCapture?.(pid)) this.cardEl.releasePointerCapture(pid);
        } catch { /* ignore */ }
        if (wasMoved) {
          const finalRect = this.cardEl.getBoundingClientRect();
          this.storage.setCardPosition({ x: finalRect.left, y: finalRect.top });
        } else if (e.type === 'pointerup') {
          if (this.cardEl.classList.contains('is-compact')) {
            this.setCompactCard(false);
          } else {
            this.openDialog('logs');
          }
        }
      };

      this.cardEl.addEventListener('pointerdown', onPointerDown);
      this.cardEl.addEventListener('pointermove', onPointerMove);
      this.cardEl.addEventListener('pointerup', finishDrag);
      this.cardEl.addEventListener('pointercancel', finishDrag);
    }

    _clampCoords(x, y) {
      const rect = this.cardEl.getBoundingClientRect();
      const width = rect.width || 240;
      const height = rect.height || 56;
      const pad = LIMITS.VIEWPORT_PADDING_PX;
      return {
        x: Utils.clamp(x, pad, Math.max(pad, window.innerWidth - width - pad)),
        y: Utils.clamp(y, pad, Math.max(pad, window.innerHeight - height - pad)),
      };
    }

    _applyCardPosition() {
      if (!this.cardEl) return;
      const saved = this.storage.getCardPosition();
      if (saved) {
        const clamped = this._clampCoords(saved.x, saved.y);
        this.cardEl.style.left = `${clamped.x}px`;
        this.cardEl.style.top = `${clamped.y}px`;
        this.cardEl.style.right = 'auto';
      } else {
        this.cardEl.style.left = 'auto';
        this.cardEl.style.top = '12px';
        this.cardEl.style.right = '16px';
      }
    }

    _clampCardToViewport() {
      if (!this.cardEl) return;
      const saved = this.storage.getCardPosition();
      if (!saved) return;
      const clamped = this._clampCoords(saved.x, saved.y);
      this.cardEl.style.left = `${clamped.x}px`;
      this.cardEl.style.top = `${clamped.y}px`;
    }

    // ---------- M3 Scaffold 設定對話框（左方 NavigationRail + 獨立頁面） ----------
    _buildSettingsDialog() {
      const destinations = [
        { id: 'encounter', icon: 'swords', label: t('nav.encounter') },
        { id: 'logs', icon: 'history', label: t('nav.logs') },
        { id: 'riddle', icon: 'alarm', label: t('nav.riddle') },
        { id: 'riddleLogs', icon: 'quiz', label: t('nav.riddleLogs') },
      ];

      const railChildren = destinations.map((dest) => {
        const btn = W.el('button', {
          type: 'button',
          className: `m3-nav-item${this.activeTab === dest.id ? ' is-selected' : ''}`,
          onClick: () => this.selectTab(dest.id),
        }, [
          W.el('span', { className: 'm3-nav-pill' }, [W.Icon(dest.icon)]),
          W.el('span', { className: 'm3-nav-label', text: dest.label }),
        ]);
        this.navItems.set(dest.id, btn);
        return btn;
      });

      let themeBtnEl = null;
      const syncThemeBtn = (mode) => {
        if (!themeBtnEl) return;
        const isDark = mode === 'dark';
        themeBtnEl.innerHTML = `<span class="m3-icon">${isDark ? ICONS.sun : ICONS.theme}</span>`;
        themeBtnEl.title = isDark ? t('app.themeLight') : t('app.themeDark');
        themeBtnEl.setAttribute('aria-label', themeBtnEl.title);
      };

      const isDarkInit = this.getOption().themeMode === 'dark';
      const appBar = W.el('div', { className: 'm3-appbar' }, [
        W.el('div', { className: 'm3-appbar-title-group' }, [
          W.el('h2', { className: 'm3-appbar-title', text: t('app.title') }),
          W.el('span', { className: 'm3-appbar-ver', text: t('app.version', { version: SCRIPT_VERSION }) }),
          W.Chip({
            label: PageContext.isIsekai() ? t('card.worldIsekai') : t('card.worldPersistent'),
            tone: PageContext.isIsekai() ? 'warning' : 'success',
          }),
        ]),
        W.el('div', { className: 'm3-appbar-actions' }, [
          W.IconButton({
            icon: isDarkInit ? 'sun' : 'theme',
            title: isDarkInit ? t('app.themeLight') : t('app.themeDark'),
            className: 'm3-icon-btn--theme',
            ref: (el) => { themeBtnEl = el; },
            onClick: () => {
              const nextTheme = this.getOption().themeMode === 'dark' ? 'light' : 'dark';
              this.updateOption({ themeMode: nextTheme });
              this.root.dataset.theme = nextTheme;
              syncThemeBtn(nextTheme);
            },
          }),
          W.IconButton({
            icon: 'reset',
            title: t('app.reset'),
            onClick: () => {
              if (!window.confirm(t('app.resetConfirm'))) return;
              this.resetOption();
              const nextTheme = this.getOption().themeMode;
              this.root.dataset.theme = nextTheme;
              syncThemeBtn(nextTheme);
              this.renderActivePage();
              this.showSnackBar(t('app.resetDone'));
            },
          }),
          W.IconButton({
            icon: 'close',
            title: t('app.close'),
            onClick: () => this.closeDialog(),
          }),
        ]),
      ]);

      this.pageViewport = W.el('div', { className: 'm3-page-viewport' });
      this.navRailEl = W.el('nav', { className: 'm3-nav-rail' }, railChildren);

      const dialog = W.el('div', {
        className: 'm3-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        onClick: (e) => e.stopPropagation(),
      }, [
        appBar,
        W.el('div', { className: 'm3-scaffold-body' }, [
          this.navRailEl,
          this.pageViewport,
        ]),
      ]);

      this.scrimEl = W.el('div', {
        className: 'm3-scrim',
        onClick: () => this.closeDialog(),
      }, [dialog]);

      this.root.appendChild(this.scrimEl);
    }

    _buildSnackBar() {
      this.snackbarEl = W.el('div', { className: 'm3-snackbar', role: 'status' });
      this.root.appendChild(this.snackbarEl);
    }

    showSnackBar(message) {
      if (!this.snackbarEl) return;
      this.snackbarEl.textContent = message;
      this.snackbarEl.classList.add('is-visible');
      if (this.snackbarTimer) clearTimeout(this.snackbarTimer);
      this.snackbarTimer = setTimeout(() => {
        this.snackbarEl.classList.remove('is-visible');
      }, 2600);
    }

    openDialog(tab = null) {
      if (tab) this.activeTab = tab;
      this.isOpen = true;
      this.scrimEl.classList.add('is-open');
      this.selectTab(this.activeTab);
    }

    closeDialog() {
      this._closeRiddleLightbox();
      this.isOpen = false;
      this.scrimEl.classList.remove('is-open');
      this._revokeRiddleObjectUrls();
      if (this.pageViewport) this.pageViewport.innerHTML = '';
    }

    selectTab(tabId) {
      this.activeTab = tabId;
      for (const [id, node] of this.navItems.entries()) {
        node.classList.toggle('is-selected', id === tabId);
      }
      this.renderActivePage({ resetScroll: true });
    }

    setTabBadge(tabId, badge = null) {
      const btn = this.navItems.get(tabId);
      if (!btn) {
        if (badge) this.navBadges.set(tabId, badge);
        else this.navBadges.delete(tabId);
        return;
      }
      const pill = btn.querySelector('.m3-nav-pill');
      if (!pill) return;
      const existing = pill.querySelector('.m3-nav-badge');
      if (existing) existing.remove();
      if (!badge || (!badge.dot && !badge.text)) {
        this.navBadges.delete(tabId);
        return;
      }
      this.navBadges.set(tabId, badge);
      pill.appendChild(W.el('span', {
        className: `m3-nav-badge${badge.dot ? ' m3-nav-badge--dot' : ''}`,
        dataset: { tone: badge.tone || 'primary' },
        text: badge.dot ? '' : String(badge.text),
      }));
    }

    _syncBuiltinBadges(snap = null) {
      const s = snap || this.lastSnap;
      if (s) {
        this.setTabBadge('logs', s.pendingRecord ? { dot: true, tone: 'error' } : null);
      }
      const todayKey = TimeUtils.getLocalDateKey(TimeUtils.now());
      const todayRiddles = this.storage.getAllRiddles().filter((r) => TimeUtils.getLocalDateKey(r.time) === todayKey).length;
      this.setTabBadge('riddleLogs', todayRiddles > 0 ? { text: todayRiddles > 99 ? '99+' : String(todayRiddles), tone: 'primary' } : null);
    }

    registerTab({ id, icon = null, iconSvg = '', label, render }) {
      if (!id || typeof render !== 'function') return false;
      this.customTabs.set(id, { id, icon, iconSvg, label: String(label || id), render });
      if (this.navRailEl && !this.navItems.has(id)) {
        const iconNode = iconSvg
          ? W.el('span', { className: 'm3-icon', html: iconSvg, 'aria-hidden': 'true' })
          : W.Icon(icon || 'settings');
        const btn = W.el('button', {
          type: 'button',
          className: `m3-nav-item${this.activeTab === id ? ' is-selected' : ''}`,
          onClick: () => this.selectTab(id),
        }, [
          W.el('span', { className: 'm3-nav-pill' }, [iconNode]),
          W.el('span', { className: 'm3-nav-label', text: String(label || id) }),
        ]);
        this.navItems.set(id, btn);
        this.navRailEl.appendChild(btn);
        if (this.navBadges.has(id)) {
          this.setTabBadge(id, this.navBadges.get(id));
        }
      }
      if (this.isOpen && this.activeTab === id) {
        this.renderActivePage();
      }
      return true;
    }

    refreshTab(id) {
      if (this.isOpen && this.activeTab === id) {
        this.renderActivePage();
      }
    }

    renderActivePage({ resetScroll = false, animate = resetScroll } = {}) {
      if (!this.pageViewport) return;
      const prevScrollTop = resetScroll ? 0 : this.pageViewport.scrollTop;
      this.pageViewport.dataset.noAnim = animate ? '0' : '1';
      this.logsLiveRefs = null;
      this._revokeRiddleObjectUrls();
      this.pageViewport.innerHTML = '';
      if (this.activeTab === 'encounter') {
        this._renderEncounterSettingsPage();
      } else if (this.activeTab === 'logs') {
        this._renderEncounterLogsPage();
      } else if (this.activeTab === 'riddle') {
        this._renderRiddleSettingsPage();
      } else if (this.activeTab === 'riddleLogs') {
        this._renderRiddleLogsPage();
      } else if (this.customTabs.has(this.activeTab)) {
        const tabDef = this.customTabs.get(this.activeTab);
        try {
          tabDef.render(this.pageViewport, {
            W,
            showSnackBar: (msg) => this.showSnackBar(msg),
            rerender: () => this.renderActivePage(),
          });
        } catch (err) {
          console.error(`[${SCRIPT_PREFIX}] Custom tab "${this.activeTab}" render error:`, err);
        }
      }
      this.pageViewport.scrollTop = prevScrollTop;
    }

    _revokeRiddleObjectUrls() {
      if (!this.riddleObjectUrls || this.riddleObjectUrls.length === 0) return;
      for (const url of this.riddleObjectUrls) {
        try { URL.revokeObjectURL(url); } catch { /* ignore */ }
      }
      this.riddleObjectUrls = [];
    }

    _dataUrlToBlobUrl(dataUrl) {
      const blob = Utils.dataUrlToBlob(dataUrl);
      if (!blob) return '';
      const objUrl = URL.createObjectURL(blob);
      this.riddleObjectUrls.push(objUrl);
      return objUrl;
    }

    destroy() {
      this._closeRiddleLightbox();
      this._revokeRiddleObjectUrls();
    }

    // ---------- 獨立頁面 1：遭遇戰設定 ----------
    _renderEncounterSettingsPage() {
      const opt = this.getOption();
      const snap = this.lastSnap || this.encounterService.getSnapshot();

      const updateAndNotify = (patch) => {
        this.updateOption(patch);
        this.showSnackBar(t('app.saved'));
        this.renderActivePage();
      };

      const children = [];

      if (PageContext.isIsekai()) {
        children.push(W.Callout({
          tone: 'warning',
          icon: 'warning',
          body: t('enc.action.disabledInIsekai'),
        }));
      } else if (PageContext.isInBattle()) {
        children.push(W.Callout({
          tone: 'info',
          icon: 'swords',
          body: t('enc.action.disabledInBattle'),
        }));
      }

      children.push(
        W.SectionHeader(t('enc.section.core'), t('enc.section.coreDesc')),
        W.Card({
          children: [
            W.SwitchListTile({
              title: t('enc.enable.title'),
              subtitle: t('enc.enable.desc'),
              checked: opt.encounter,
              onChange: (val) => updateAndNotify({ encounter: val }),
            }),
            W.SwitchListTile({
              title: t('enc.display.title'),
              subtitle: t('enc.display.desc'),
              checked: opt.encounterDisplay,
              onChange: (val) => updateAndNotify({ encounterDisplay: val }),
            }),
            W.SwitchListTile({
              title: t('enc.quickCheck.title'),
              subtitle: t('enc.quickCheck.desc'),
              checked: opt.encounterQuickCheck,
              onChange: (val) => updateAndNotify({ encounterQuickCheck: val }),
            }),
            W.SwitchListTile({
              title: t('enc.altFirst.title'),
              subtitle: t('enc.altFirst.desc'),
              checked: opt.altBattleFirst,
              onChange: (val) => updateAndNotify({ altBattleFirst: val }),
            }),
          ],
        }),

        W.SectionHeader(t('enc.section.timing')),
        W.Card({
          children: [
            W.NumberFieldTile({
              title: t('enc.onIdleDelay.title'),
              subtitle: t('enc.onIdleDelay.desc'),
              value: opt.onIdleDelay,
              min: 0,
              max: 300,
              unit: t('enc.unit.sec'),
              disabled: !opt.encounter,
              onChange: (val) => updateAndNotify({ onIdleDelay: val }),
            }),
            W.NumberFieldTile({
              title: t('enc.encounterDelay.title'),
              subtitle: t('enc.encounterDelay.desc'),
              value: opt.encounterDelay,
              min: 0,
              max: 300,
              unit: t('enc.unit.sec'),
              disabled: !opt.encounter,
              onChange: (val) => updateAndNotify({ encounterDelay: val }),
            }),
            W.NumberFieldTile({
              title: t('enc.encounterWaitCD.title'),
              subtitle: t('enc.encounterWaitCD.desc'),
              value: opt.encounterWaitCD,
              min: 0,
              max: 1800,
              unit: t('enc.unit.sec'),
              onChange: (val) => updateAndNotify({ encounterWaitCD: val }),
            }),
          ],
        }),

        W.SectionHeader(t('enc.section.advanced')),
        W.Card({
          children: [
            W.SwitchListTile({
              title: t('enc.keepAlive.title'),
              subtitle: t('enc.keepAlive.desc'),
              checked: opt.keepAliveByAudio,
              onChange: (val) => updateAndNotify({ keepAliveByAudio: val }),
            }),
          ],
        }),

        W.el('div', { className: 'm3-row' }, [
          W.Button({
            label: snap.pendingRecord ? t('enc.action.enterPending') : t('enc.action.triggerNow'),
            icon: 'openInNew',
            variant: 'filled',
            disabled: !PageContext.isPersistent() || PageContext.isInBattle(),
            onClick: () => {
              this.closeDialog();
              this.encounterService.triggerNowManual();
            },
          }),
        ]),
      );

      for (const node of children) this.pageViewport.appendChild(node);
    }

    // ---------- 獨立頁面 2：遭遇戰記錄檢視（近 3 日 UTC+0） ----------
    _renderEncounterLogsPage() {
      const snap = this.encounterService.getSnapshot();
      const pendingCount = snap.pendingRecord ? 1 : 0;
      const todayKey = snap.dailySummaries[0]?.dateKey || TimeUtils.getUTCDateKey(snap.now);

      // 若今日尚無紀錄但近 3 日有歷史紀錄，自動切到「全部 3 日」避免畫面空白
      let effectiveFilter = this.logDateFilter;
      if (effectiveFilter === 'auto') {
        effectiveFilter = (snap.records.length === 0 && snap.allRecords.length > 0) ? 'all' : todayKey;
      }

      // 1) 動態漸層 Bento Hero 卡片（整合進度、冷卻、重置與異常狀態）
      const donePct = Utils.clamp((snap.completedCount / LIMITS.MAX_DAILY_ENCOUNTERS) * 100, 0, 100);
      const pendingPct = Utils.clamp((pendingCount / LIMITS.MAX_DAILY_ENCOUNTERS) * 100, 0, 100 - donePct);
      const missedPct = Utils.clamp((snap.missedCount / LIMITS.MAX_DAILY_ENCOUNTERS) * 100, 0, 100 - donePct - pendingPct);

      this.logsLiveRefs = {};
      const heroPills = [
        W.el('span', {
          className: 'm3-hero-pill',
          text: snap.isDailyMax
            ? t('logs.stat.nextEtaMax')
            : `${t('logs.stat.nextEta')} ${TimeUtils.formatDuration(snap.cdMs)}`,
          ref: (el) => { this.logsLiveRefs.nextEtaPill = el; },
        }),
        W.el('span', {
          className: 'm3-hero-pill',
          text: `${t('logs.stat.nextReset')} ${TimeUtils.formatDurationHMS(snap.nextResetMs)}`,
          ref: (el) => { this.logsLiveRefs.nextResetPill = el; },
        }),
      ];
      if (pendingCount > 0) {
        heroPills.push(W.el('span', {
          className: 'm3-hero-pill',
          text: `${t('logs.stat.pending')} ${TimeUtils.formatDuration(snap.pendingExpireRemainMs)}`,
          ref: (el) => { this.logsLiveRefs.pendingPill = el; },
        }));
      }
      if (snap.missedCount > 0) {
        heroPills.push(W.Chip({
          label: `${t('logs.stat.missed')} ${snap.missedCount}`,
          tone: 'error',
        }));
      }
      heroPills.push(W.el('span', {
        className: 'm3-hero-pill',
        text: snap.dawnTime
          ? t('logs.hero.dawnDone', { time: TimeUtils.formatLocalTime(snap.dawnTime) })
          : t('logs.hero.dawnNoneShort'),
      }));

      const heroCard = W.el('div', { className: 'm3-hero-card' }, [
        W.el('div', { className: 'm3-hero-top' }, [
          W.el('div', { className: 'm3-hero-headline' }, [
            W.el('span', { className: 'm3-hero-big-num', text: `${snap.completedCount} / ${LIMITS.MAX_DAILY_ENCOUNTERS}` }),
            W.el('span', { className: 'm3-hero-title', text: `${t('logs.hero.title')} · ${snap.completionRate}%` }),
          ]),
          W.Chip({
            label: snap.isDailyMax
              ? t('card.status.daily_max')
              : (snap.cdMs > 0
                  ? t('logs.hero.nextEta', { time: TimeUtils.formatLocalTime(snap.nextEncounterEtaMs) })
                  : t('logs.hero.nextReady')),
            tone: snap.isDailyMax ? 'warning' : (snap.cdMs > 0 ? 'primary' : 'success'),
          }),
        ]),
        W.el('div', { className: 'm3-progress-track' }, [
          donePct > 0 ? W.el('div', { className: 'm3-progress-seg m3-progress-seg--done', title: t('logs.progress.done', { count: snap.completedCount }), style: { width: `${donePct}%` } }) : null,
          pendingPct > 0 ? W.el('div', { className: 'm3-progress-seg m3-progress-seg--pending', title: t('logs.progress.pending', { count: pendingCount }), style: { width: `${pendingPct}%` } }) : null,
          missedPct > 0 ? W.el('div', { className: 'm3-progress-seg m3-progress-seg--missed', title: t('logs.progress.missed', { count: snap.missedCount }), style: { width: `${missedPct}%` } }) : null,
        ]),
        W.el('div', { className: 'm3-hero-metrics' }, heroPills),
      ]);

      // 2) 近 3 日每日摘要條（點擊單日篩選，再次點擊切換回全部 3 日）
      const dayCards = snap.dailySummaries.map((day) => {
        const isSelected = effectiveFilter === day.dateKey;
        const dDonePct = Utils.clamp((day.completedCount / LIMITS.MAX_DAILY_ENCOUNTERS) * 100, 0, 100);
        const dMissedPct = Utils.clamp((day.missedCount / LIMITS.MAX_DAILY_ENCOUNTERS) * 100, 0, 100 - dDonePct);
        return W.el('button', {
          type: 'button',
          className: `m3-day-card${isSelected ? ' is-selected' : ''}`,
          title: t('logs.day.clickHint'),
          onClick: () => {
            this.logDateFilter = isSelected ? 'all' : day.dateKey;
            this.renderActivePage();
          },
        }, [
          W.el('div', { className: 'm3-day-card-head' }, [
            W.el('span', { className: 'm3-day-card-title', text: `${t(day.labelKey)} (${day.shortDate})` }),
            W.el('span', { className: 'm3-day-card-date', text: `${day.completedCount}/${LIMITS.MAX_DAILY_ENCOUNTERS}` }),
          ]),
          W.el('div', { className: 'm3-day-mini-bar' }, [
            dDonePct > 0 ? W.el('div', { className: 'm3-progress-seg m3-progress-seg--done', title: t('logs.progress.done', { count: day.completedCount }), style: { width: `${dDonePct}%` } }) : null,
            dMissedPct > 0 ? W.el('div', { className: 'm3-progress-seg m3-progress-seg--missed', title: t('logs.progress.missed', { count: day.missedCount }), style: { width: `${dMissedPct}%` } }) : null,
          ]),
          W.el('div', { className: 'm3-day-card-metrics' }, [
            W.el('span', {
              text: day.avgIntervalMs
                ? t('logs.day.avgInterval', { avg: TimeUtils.formatCompactElapsed(day.avgIntervalMs) })
                : t('logs.day.noInterval'),
            }),
            day.missedCount > 0 ? W.el('span', { text: t('logs.day.missed', { missed: day.missedCount }), style: { color: 'var(--md-sys-color-error)', fontWeight: '700' } }) : null,
          ]),
        ]);
      });

      const dayStrip = W.el('div', { className: 'm3-day-strip' }, dayCards);

      // 3) 篩選與精簡工具列
      const filteredRecords = effectiveFilter === 'all'
        ? snap.allRecords
        : snap.allRecords.filter((e) => TimeUtils.getUTCDateKey(e.time) === effectiveFilter);

      const scopeLabel = effectiveFilter === 'all'
        ? t('logs.day.all')
        : (() => {
            const matchedDay = snap.dailySummaries.find((d) => d.dateKey === effectiveFilter);
            return matchedDay ? `${t(matchedDay.labelKey)} (${matchedDay.dateKey})` : effectiveFilter;
          })();

      const toolbar = W.el('div', { className: 'm3-row m3-row--between' }, [
        W.SectionHeader(t('logs.section.list'), t('logs.section.listSub', { scope: scopeLabel, count: filteredRecords.length })),
        W.el('div', { className: 'm3-row' }, [
          effectiveFilter !== 'all'
            ? W.FilterChip({
                label: t('logs.day.all'),
                selected: false,
                onClick: () => {
                  this.logDateFilter = 'all';
                  this.renderActivePage();
                },
              })
            : null,
          W.Button({
            label: t('logs.action.refresh'),
            icon: 'refresh',
            variant: 'tonal',
            small: true,
            onClick: () => {
              this.storage.syncInitialEncounters();
              this.updateEncounterView(this.encounterService.getSnapshot());
              this.renderActivePage();
              this.showSnackBar(t('logs.refreshed'));
            },
          }),
          W.Button({
            label: t('logs.action.clear'),
            icon: 'trash',
            variant: 'danger',
            small: true,
            onClick: () => {
              if (!window.confirm(t('logs.clearConfirm'))) return;
              this.storage.clearEncounters();
              this.updateEncounterView(this.encounterService.getSnapshot());
              this.renderActivePage();
              this.showSnackBar(t('logs.cleared'));
            },
          }),
        ]),
      ]);

      // 依每日觸發順序編號（每日最舊的遭遇戰為 #1）與計算前一場間隔
      const perDayIndexMap = new Map();
      const prevTimeMap = new Map();
      for (const day of snap.dailySummaries) {
        const ascUrls = day.records.filter((r) => Boolean(r.url)).slice().sort((a, b) => a.time - b.time);
        ascUrls.forEach((rec, idx) => {
          const normKey = Utils.normalizeEncounterUrl(rec.url);
          perDayIndexMap.set(normKey, idx + 1);
          if (idx > 0) {
            prevTimeMap.set(normKey, rec.time - ascUrls[idx - 1].time);
          }
        });
      }

      let tableContent;
      if (filteredRecords.length === 0) {
        tableContent = W.el('div', { className: 'm3-empty-state', text: t('logs.empty') });
      } else {
        const rows = filteredRecords.slice(0, LIMITS.MAX_LOG_DISPLAY).map((rec) => {
          const isDawn = !rec.url;
          const isCompleted = !isDawn && Boolean(rec.encountered);
          const isPending = !isDawn && !rec.encountered && (snap.now - rec.time) < TIME.ENCOUNTER_CD;
          const utcDate = TimeUtils.getUTCDateKey(rec.time);
          const utcShort = TimeUtils.getUTCShortDate(rec.time);

          let statusCell;
          if (isPending && !PageContext.isInBattle()) {
            statusCell = W.Button({
              label: t('logs.action.enter'),
              icon: 'openInNew',
              variant: 'filled',
              small: true,
              onClick: () => {
                this.closeDialog();
                this.encounterService.enterRecordUrl(rec.url);
              },
            });
          } else if (isDawn) {
            statusCell = W.Chip({ label: t('logs.status.dawn'), tone: 'neutral' });
          } else if (isCompleted) {
            statusCell = W.Chip({ label: t('logs.status.completed'), tone: 'success' });
          } else if (isPending) {
            statusCell = W.Chip({ label: t('logs.status.pending'), tone: 'primary' });
          } else {
            statusCell = W.Chip({ label: t('logs.status.expired'), tone: 'error' });
          }

          const enterNodes = [];
          if (rec.encountered) {
            enterNodes.push(W.el('span', { text: TimeUtils.formatLocalTime(rec.encountered), title: TimeUtils.formatLocalDateTime(rec.encountered) }));
            const deltaMs = rec.encountered - rec.time;
            if (deltaMs >= 0 && deltaMs < TIME.DAY) {
              enterNodes.push(W.el('span', { className: 'm3-elapsed-tag', text: `+${TimeUtils.formatCompactElapsed(deltaMs)}` }));
            }
          } else {
            enterNodes.push(W.el('span', { text: t('logs.na') }));
          }

          const intervalMs = rec.url ? prevTimeMap.get(Utils.normalizeEncounterUrl(rec.url)) : null;
          const intervalText = intervalMs !== undefined && intervalMs !== null
            ? TimeUtils.formatCompactElapsed(intervalMs)
            : t('logs.na');

          return W.el('tr', {}, [
            W.el('td', { title: utcDate }, [W.Chip({ label: utcShort, tone: utcDate === todayKey ? 'primary' : 'neutral' })]),
            W.el('td', { text: isDawn ? t('logs.type.dawn') : t('logs.type.encounter', { num: perDayIndexMap.get(Utils.normalizeEncounterUrl(rec.url)) || '?' }) }),
            W.el('td', { text: TimeUtils.formatShortLocalDateTime(rec.time), title: TimeUtils.formatUTCTime(rec.time) }),
            W.el('td', {}, enterNodes),
            W.el('td', { text: intervalText }),
            W.el('td', {}, [statusCell]),
          ]);
        });

        tableContent = W.el('div', { className: 'm3-table-wrap' }, [
          W.el('table', { className: 'm3-table' }, [
            W.el('thead', {}, [
              W.el('tr', {}, [
                W.el('th', { text: t('logs.col.utcDate') }),
                W.el('th', { text: t('logs.col.type') }),
                W.el('th', { text: t('logs.col.triggerTime') }),
                W.el('th', { text: t('logs.col.enterTime') }),
                W.el('th', { text: t('logs.col.interval') }),
                W.el('th', { text: t('logs.col.status') }),
              ]),
            ]),
            W.el('tbody', {}, rows),
          ]),
        ]);
      }

      const nodes = [
        heroCard,
        dayStrip,
        toolbar,
        W.Card({ children: [tableContent] }),
      ];
      for (const n of nodes) this.pageViewport.appendChild(n);
    }

    // ---------- 獨立頁面 3：小馬答題（Riddlemaster）設定 ----------
    _renderRiddleSettingsPage() {
      const opt = this.getOption();
      const rState = this.riddleService.getState();

      const updateAndNotify = (patch) => {
        this.updateOption(patch);
        this.showSnackBar(t('app.saved'));
        this.renderActivePage();
      };

      let watcherTone = 'neutral';
      let watcherMsg = t('riddle.watcher.standby');
      if (!opt.riddleEnabled) {
        watcherTone = 'warning';
        watcherMsg = t('riddle.watcher.off');
      } else if (rState.watching) {
        watcherTone = 'success';
        watcherMsg = t('riddle.watcher.active');
      }

      const nodes = [
        W.SectionHeader(t('riddle.section.watcher')),
        W.Card({
          children: [
            W.SwitchListTile({
              title: t('riddle.enable.title'),
              subtitle: t('riddle.enable.desc'),
              badge: W.Chip({ label: watcherMsg, tone: watcherTone }),
              checked: opt.riddleEnabled,
              onChange: (val) => updateAndNotify({ riddleEnabled: val }),
            }),
          ],
        }),

        W.SectionHeader(t('riddle.section.alarm')),
        W.Card({
          children: [
            W.SwitchListTile({
              title: t('riddle.audioEnable.title'),
              subtitle: t('riddle.audioEnable.desc'),
              checked: opt.riddleAudioEnabled,
              disabled: !opt.riddleEnabled,
              onChange: (val) => updateAndNotify({ riddleAudioEnabled: val }),
            }),
            W.TextFieldTile({
              title: t('riddle.audioUrl.title'),
              subtitle: t('riddle.audioUrl.desc'),
              value: opt.riddleAudioUrl,
              placeholder: t('riddle.audioUrl.placeholder'),
              disabled: !opt.riddleEnabled || !opt.riddleAudioEnabled,
              onChange: (val) => {
                if (val && !/^(https?:|data:audio)/i.test(val)) {
                  this.showSnackBar(t('riddle.audioUrlInvalid'));
                  return;
                }
                updateAndNotify({ riddleAudioUrl: val });
              },
            }),
            W.SliderTile({
              title: t('riddle.audioVolume.title'),
              subtitle: t('riddle.audioVolume.desc'),
              value: opt.riddleAudioVolume,
              min: 0,
              max: 100,
              unit: '%',
              disabled: !opt.riddleEnabled || !opt.riddleAudioEnabled,
              onChange: (val) => updateAndNotify({ riddleAudioVolume: val }),
            }),
            W.SwitchListTile({
              title: t('riddle.audioLoop.title'),
              subtitle: t('riddle.audioLoop.desc'),
              checked: opt.riddleAudioLoop,
              disabled: !opt.riddleEnabled || !opt.riddleAudioEnabled,
              onChange: (val) => updateAndNotify({ riddleAudioLoop: val }),
            }),
            W.SwitchListTile({
              title: t('riddle.fallbackBeep.title'),
              subtitle: t('riddle.fallbackBeep.desc'),
              checked: opt.riddleFallbackBeep,
              disabled: !opt.riddleEnabled || !opt.riddleAudioEnabled,
              onChange: (val) => updateAndNotify({ riddleFallbackBeep: val }),
            }),
            W.el('div', { className: 'm3-tile' }, [
              W.el('div', { className: 'm3-row' }, [
                W.Button({
                  label: t('riddle.action.testAudio'),
                  icon: 'play',
                  variant: 'tonal',
                  small: true,
                  disabled: !opt.riddleEnabled,
                  onClick: () => {
                    this.audioAlarm.play({
                      loop: false,
                      cacheToIdb: true,
                      onStopped: () => this.updateRiddleView(this.riddleService.getState()),
                    });
                    this.updateRiddleView(this.riddleService.getState());
                    this.showSnackBar(t('riddle.audioTesting'));
                  },
                }),
                W.Button({
                  label: t('riddle.action.stopAudio'),
                  icon: 'volumeOff',
                  variant: 'outlined',
                  small: true,
                  onClick: () => {
                    this.audioAlarm.stop({ broadcast: true });
                    this.updateRiddleView(this.riddleService.getState());
                    this.showSnackBar(t('riddle.audioStopped'));
                  },
                }),
              ]),
            ]),
          ],
        }),

        W.SectionHeader(t('riddle.section.notify')),
        W.Card({
          children: [
            W.SwitchListTile({
              title: t('riddle.notifyEnable.title'),
              subtitle: t('riddle.notifyEnable.desc'),
              checked: opt.riddleNotificationEnabled,
              disabled: !opt.riddleEnabled,
              onChange: (val) => updateAndNotify({ riddleNotificationEnabled: val }),
            }),
            W.SwitchListTile({
              title: t('riddle.focusNotify.title'),
              subtitle: t('riddle.focusNotify.desc'),
              checked: opt.riddleFocusNotification,
              disabled: !opt.riddleEnabled || !opt.riddleNotificationEnabled,
              onChange: (val) => updateAndNotify({ riddleFocusNotification: val }),
            }),
            W.SwitchListTile({
              title: t('riddle.popup.title'),
              subtitle: t('riddle.popup.desc'),
              checked: opt.riddlePopup,
              disabled: !opt.riddleEnabled,
              onChange: (val) => updateAndNotify({ riddlePopup: val }),
            }),
            W.el('div', { className: 'm3-tile' }, [
              W.el('div', { className: 'm3-row' }, [
                W.Button({
                  label: t('riddle.action.testNotify'),
                  icon: 'alarm',
                  variant: 'tonal',
                  small: true,
                  onClick: () => {
                    this.riddleService.sendNotification(t('notify.test.title'), t('notify.test.body'), 4000);
                    this.showSnackBar(t('riddle.notifySent'));
                  },
                }),
                W.Button({
                  label: t('riddle.action.testPopup'),
                  icon: 'openInNew',
                  variant: 'outlined',
                  small: true,
                  onClick: () => {
                    const testWin = window.open(window.location.href, 'hvErTestPopup', 'width=420,height=320');
                    if (testWin) {
                      setTimeout(() => { try { testWin.close(); } catch { /* ignore */ } }, 300);
                      this.showSnackBar(t('riddle.popupOk'));
                    } else {
                      this.showSnackBar(t('riddle.popupBlocked'));
                    }
                  },
                }),
              ]),
            ]),
          ],
        }),

        W.SectionHeader(t('riddle.section.auto')),
        W.Card({
          children: [
            W.NumberFieldTile({
              title: t('riddle.answerTime.title'),
              subtitle: t('riddle.answerTime.desc'),
              value: opt.riddleAnswerTime,
              min: 0,
              max: 120,
              unit: t('enc.unit.sec'),
              disabled: !opt.riddleEnabled,
              onChange: (val) => updateAndNotify({ riddleAnswerTime: val }),
            }),
            W.NumberFieldTile({
              title: t('riddle.answerChoose.title'),
              subtitle: t('riddle.answerChoose.desc'),
              value: opt.riddleAnswerChoose,
              min: 0,
              max: LIMITS.MAX_RIDDLE_ANSWERS,
              disabled: !opt.riddleEnabled,
              onChange: (val) => updateAndNotify({ riddleAnswerChoose: val }),
            }),
          ],
        }),
      ];

      for (const n of nodes) this.pageViewport.appendChild(n);
    }

    // ---------- 獨立頁面 4：小馬答題記錄瀏覽（3 天內小馬答題資訊 + Blob 預覽） ----------
    _formatRiddleOptionLabel(value, optionsList = []) {
      const val = String(value || '').trim();
      if (!val) return '';
      const matched = Array.isArray(optionsList)
        ? optionsList.find((o) => String(o.value || '').toLowerCase() === val.toLowerCase())
        : null;
      if (matched?.label) return matched.label;
      return RIDDLE_PONY_NAMES[val.toLowerCase()] || val.toUpperCase();
    }

    _getRiddleStatusChip(rec) {
      const mode = rec.submitMode || rec.status;
      if (mode === 'manual') {
        return W.Chip({ label: t('riddleLogs.status.manual'), tone: 'success' });
      }
      if (mode === 'telegram') {
        return W.Chip({ label: t('riddleLogs.status.telegram'), tone: 'success' });
      }
      if (mode === 'auto_checked') {
        return W.Chip({ label: t('riddleLogs.status.auto_checked'), tone: 'primary' });
      }
      if (mode === 'auto_random') {
        return W.Chip({ label: t('riddleLogs.status.auto_random'), tone: 'warning' });
      }
      if (mode === 'auto_empty') {
        return W.Chip({ label: t('riddleLogs.status.auto_empty'), tone: 'warning' });
      }
      if (mode === 'unsubmitted') {
        return W.Chip({ label: t('riddleLogs.status.unsubmitted'), tone: 'error' });
      }
      return W.Chip({ label: t('riddleLogs.status.pending'), tone: 'neutral' });
    }

    _closeRiddleLightbox() {
      if (this.lightboxEl) {
        this.lightboxEl.remove();
        this.lightboxEl = null;
      }
    }

    _openRiddleLightbox(rec, displaySrc) {
      this._closeRiddleLightbox();
      if (!this.root || !displaySrc) return;

      const selectedNodes = rec.selectedOptions.length > 0
        ? rec.selectedOptions.map((val) => W.Chip({
            label: this._formatRiddleOptionLabel(val, rec.options),
            tone: 'primary',
          }))
        : [W.Chip({ label: t('riddleLogs.field.noOption'), tone: 'neutral' })];

      const dialog = W.el('div', {
        className: 'm3-lightbox-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        onClick: (e) => e.stopPropagation(),
      }, [
        W.el('div', { className: 'm3-lightbox-head' }, [
          W.el('div', { className: 'm3-lightbox-title', text: `${t('riddleLogs.lightbox.title')} — ${TimeUtils.formatLocalDateTime(rec.time)}` }),
          W.IconButton({
            icon: 'close',
            title: t('app.close'),
            onClick: () => this._closeRiddleLightbox(),
          }),
        ]),
        W.el('div', { className: 'm3-lightbox-body' }, [
          W.el('img', {
            className: 'm3-lightbox-img',
            src: displaySrc,
            alt: 'Riddlemaster Image',
          }),
          W.el('div', { className: 'm3-lightbox-info' }, [
            W.el('div', { className: 'm3-row' }, [
              W.Chip({ label: rec.battleTypeLabel || t(`riddle.battleType.${rec.battleType}`), tone: 'primary' }),
              W.Chip({
                label: rec.world === 'isekai' ? t('card.worldIsekai') : t('card.worldPersistent'),
                tone: rec.world === 'isekai' ? 'warning' : 'success',
              }),
              this._getRiddleStatusChip(rec),
            ]),
            W.el('div', { className: 'm3-riddle-options' }, [
              W.el('span', { className: 'm3-riddle-field-label', text: `${t('riddleLogs.field.options')}：` }),
              ...selectedNodes,
            ]),
          ]),
        ]),
      ]);

      this.lightboxEl = W.el('div', {
        className: 'm3-lightbox-scrim',
        onClick: () => this._closeRiddleLightbox(),
      }, [dialog]);
      this.root.appendChild(this.lightboxEl);
    }

    _renderRiddleLogsPage() {
      const now = TimeUtils.now();
      const allRiddles = this.storage.getAllRiddles(now);
      const localDays = TimeUtils.getRecentLocalDateKeys(LIMITS.RETENTION_DAYS, now);
      const dayLabelKeys = ['riddleLogs.filter.today', 'riddleLogs.filter.yesterday', 'riddleLogs.filter.dayBefore'];
      const todayKey = localDays[0]?.dateKey || TimeUtils.getLocalDateKey(now);

      // 統計 3 日摘要
      let todayCount = 0;
      let manualCount = 0;
      let autoCount = 0;
      let unsubmittedCount = 0;
      const typeCounts = new Map();

      for (const rec of allRiddles) {
        if (TimeUtils.getLocalDateKey(rec.time) === todayKey) todayCount += 1;
        if (rec.submitMode === 'manual') manualCount += 1;
        else if (rec.submitMode === 'auto_checked' || rec.submitMode === 'auto_random' || rec.submitMode === 'auto_empty') autoCount += 1;
        else unsubmittedCount += 1;

        const bt = rec.battleType || BATTLE_TYPES.UNKNOWN;
        typeCounts.set(bt, (typeCounts.get(bt) || 0) + 1);
      }

      const sortedTypes = Array.from(typeCounts.entries()).sort((a, b) => b[1] - a[1]);
      const topTypeEntry = sortedTypes[0] || null;
      const typeBreakdownText = sortedTypes.length > 0
        ? sortedTypes.slice(0, 3).map(([bt, cnt]) => `${t(`riddle.battleType.${bt}`)} ×${cnt}`).join(' · ')
        : t('riddleLogs.stat.topTypeNone');

      const summaryGrid = W.el('div', { className: 'm3-stats-grid' }, [
        W.StatCard({
          label: t('riddleLogs.stat.total'),
          value: String(allRiddles.length),
          subtitle: t('riddleLogs.stat.totalSub', { today: todayCount }),
          tone: 'primary',
        }),
        W.StatCard({
          label: t('riddleLogs.stat.answered'),
          value: `${manualCount + autoCount} / ${allRiddles.length}`,
          subtitle: t('riddleLogs.stat.answeredSub', { manual: manualCount, auto: autoCount, unsubmitted: unsubmittedCount }),
          tone: 'success',
        }),
        W.StatCard({
          label: t('riddleLogs.stat.topType'),
          value: topTypeEntry ? t(`riddle.battleType.${topTypeEntry[0]}`) : t('logs.na'),
          subtitle: typeBreakdownText,
          tone: topTypeEntry ? 'warning' : 'neutral',
          small: true,
        }),
      ]);

      // 日期篩選（近 3 日本地日期）
      const dayCounts = new Map();
      for (const rec of allRiddles) {
        const dk = TimeUtils.getLocalDateKey(rec.time);
        dayCounts.set(dk, (dayCounts.get(dk) || 0) + 1);
      }

      if (this.riddleDayFilter !== 'all' && !localDays.some((d) => d.dateKey === this.riddleDayFilter)) {
        this.riddleDayFilter = 'all';
      }
      if (this.riddleTypeFilter !== 'all' && !typeCounts.has(this.riddleTypeFilter)) {
        this.riddleTypeFilter = 'all';
      }

      const dayFilterChips = [
        W.FilterChip({
          label: `${t('riddleLogs.filter.allDays')} (${allRiddles.length})`,
          selected: this.riddleDayFilter === 'all',
          onClick: () => {
            this.riddleDayFilter = 'all';
            this.renderActivePage();
          },
        }),
        ...localDays.map((day) => {
          const cnt = dayCounts.get(day.dateKey) || 0;
          return W.FilterChip({
            label: `${t(dayLabelKeys[day.offset] || 'riddleLogs.filter.dayBefore')} ${day.shortDate} (${cnt})`,
            selected: this.riddleDayFilter === day.dateKey,
            onClick: () => {
              this.riddleDayFilter = day.dateKey;
              this.renderActivePage();
            },
          });
        }),
      ];

      // 戰鬥類型篩選
      const typeFilterChips = [
        W.FilterChip({
          label: t('riddleLogs.filter.allTypes'),
          selected: this.riddleTypeFilter === 'all',
          onClick: () => {
            this.riddleTypeFilter = 'all';
            this.renderActivePage();
          },
        }),
        ...sortedTypes.map(([bt, cnt]) => W.FilterChip({
          label: `${t(`riddle.battleType.${bt}`)} (${cnt})`,
          selected: this.riddleTypeFilter === bt,
          onClick: () => {
            this.riddleTypeFilter = bt;
            this.renderActivePage();
          },
        })),
      ];

      const filtered = allRiddles.filter((rec) => {
        if (this.riddleDayFilter !== 'all' && TimeUtils.getLocalDateKey(rec.time) !== this.riddleDayFilter) {
          return false;
        }
        if (this.riddleTypeFilter !== 'all' && rec.battleType !== this.riddleTypeFilter) {
          return false;
        }
        return true;
      });

      const scopeParts = [];
      if (this.riddleDayFilter === 'all') {
        scopeParts.push(t('riddleLogs.filter.allDays'));
      } else {
        const matchedDay = localDays.find((d) => d.dateKey === this.riddleDayFilter);
        scopeParts.push(matchedDay ? `${t(dayLabelKeys[matchedDay.offset])} (${matchedDay.shortDate})` : this.riddleDayFilter);
      }
      if (this.riddleTypeFilter !== 'all') {
        scopeParts.push(t(`riddle.battleType.${this.riddleTypeFilter}`));
      }

      const toolbar = W.el('div', { className: 'm3-row m3-row--between' }, [
        W.SectionHeader(
          t('riddleLogs.section.list'),
          t('riddleLogs.section.listSub', { scope: scopeParts.join(' · '), count: filtered.length }),
        ),
        W.el('div', { className: 'm3-row' }, [
          W.Button({
            label: t('riddleLogs.action.refresh'),
            icon: 'refresh',
            variant: 'tonal',
            small: true,
            onClick: () => {
              this.storage.syncInitialRiddles().then(() => {
                this.renderActivePage();
                this.showSnackBar(t('riddleLogs.refreshed'));
              });
            },
          }),
          W.Button({
            label: t('riddleLogs.action.clear'),
            icon: 'trash',
            variant: 'danger',
            small: true,
            onClick: () => {
              if (!window.confirm(t('riddleLogs.clearConfirm'))) return;
              this.storage.clearRiddles();
              this.renderActivePage();
              this.showSnackBar(t('riddleLogs.cleared'));
            },
          }),
        ]),
      ]);

      let listNode;
      if (filtered.length === 0) {
        listNode = W.Card({
          children: [W.el('div', { className: 'm3-empty-state', text: t('riddleLogs.empty') })],
        });
      } else {
        const cards = filtered.slice(0, LIMITS.MAX_LOG_DISPLAY).map((rec, idx) => {
          let blobUrl = '';
          if (typeof Blob !== 'undefined' && rec.imgBlob instanceof Blob && rec.imgBlob.size > 0) {
            blobUrl = URL.createObjectURL(rec.imgBlob);
            this.riddleObjectUrls.push(blobUrl);
          } else if (typeof rec.imgBlob === 'string' && rec.imgBlob.startsWith('data:')) {
            blobUrl = this._dataUrlToBlobUrl(rec.imgBlob);
          } else if (rec.imgSrc && !rec._blobBackfillTried) {
            // 僅從本地／瀏覽器快取嘗試補存為 Blob，成功後回寫 IndexedDB（零網路請求）
            rec._blobBackfillTried = true;
            this.storage.backfillRiddleBlobFromCache?.(rec.id, rec.imgSrc).then((updated) => {
              if (updated && this.isOpen && this.activeTab === 'riddleLogs' && !this.lightboxEl) {
                this.renderActivePage();
              }
            }).catch(() => {});
          }
          // 嚴禁回退使用 rec.imgSrc，避免再次向 HentaiVerse 伺服器發出請求導致封號
          const displaySrc = blobUrl || '';

          const thumbBtn = displaySrc
            ? W.el('button', {
                type: 'button',
                className: 'm3-riddle-thumb-btn',
                title: t('riddleLogs.field.imgZoom'),
                onClick: () => this._openRiddleLightbox(rec, displaySrc),
              }, [
                W.el('img', {
                  className: 'm3-riddle-thumb-img',
                  src: displaySrc,
                  alt: `Riddlemaster #${idx + 1}`,
                  loading: 'lazy',
                }),
                W.el('span', { className: 'm3-riddle-thumb-badge' }, [
                  W.Icon('zoomIn', 'sm'),
                  W.el('span', { text: t('riddleLogs.field.imgZoom') }),
                ]),
              ])
            : W.el('div', { className: 'm3-riddle-thumb-btn is-empty' }, [
                W.Icon('image', 'lg'),
                W.el('span', { text: t('riddleLogs.field.noImg') }),
              ]);

          const optionChips = rec.selectedOptions.length > 0
            ? rec.selectedOptions.map((val) => W.Chip({
                label: this._formatRiddleOptionLabel(val, rec.options),
                tone: 'primary',
              }))
            : [W.Chip({ label: t('riddleLogs.field.noOption'), tone: 'neutral' })];

          const blobStatusLabel = rec.imgBlob
            ? t('riddleLogs.field.blobStored', { size: TimeUtils.formatBytes(rec.imgSize || rec.imgBlob.size || rec.imgBlob.length || 0) })
            : (rec.imgEvicted ? t('riddleLogs.field.blobEvicted') : '');

          return W.el('div', { className: 'm3-riddle-card' }, [
            thumbBtn,
            W.el('div', { className: 'm3-riddle-meta' }, [
              W.el('div', { className: 'm3-riddle-head' }, [
                W.el('div', { className: 'm3-riddle-time-group' }, [
                  W.el('span', { className: 'm3-riddle-index', text: `#${idx + 1}` }),
                  W.el('span', { className: 'm3-riddle-time', text: TimeUtils.formatLocalDateTime(rec.time) }),
                  W.el('span', { className: 'm3-riddle-ago', text: `(${TimeUtils.formatRelativeAgo(rec.time, now)})` }),
                ]),
                W.el('div', { className: 'm3-row' }, [
                  W.Chip({ label: rec.battleTypeLabel || t(`riddle.battleType.${rec.battleType}`), tone: 'primary' }),
                  W.Chip({
                    label: rec.world === 'isekai' ? t('card.worldIsekai') : t('card.worldPersistent'),
                    tone: rec.world === 'isekai' ? 'warning' : 'success',
                  }),
                  this._getRiddleStatusChip(rec),
                ]),
              ]),
              W.el('div', { className: 'm3-riddle-options' }, [
                W.el('span', { className: 'm3-riddle-field-label', text: `${t('riddleLogs.field.options')}：` }),
                ...optionChips,
              ]),
              W.el('div', { className: 'm3-riddle-foot' }, [
                blobStatusLabel ? W.Chip({ label: blobStatusLabel, tone: rec.imgEvicted ? 'warning' : 'neutral' }) : W.el('span'),
                W.IconButton({
                  icon: 'trash',
                  title: t('riddleLogs.action.deleteOne'),
                  onClick: () => {
                    this.storage.deleteRiddleRecord(rec.id);
                    this.renderActivePage();
                    this.showSnackBar(t('riddleLogs.deletedOne'));
                  },
                }),
              ]),
            ]),
          ]);
        });

        listNode = W.el('div', { className: 'm3-riddle-list' }, cards);
      }

      const nodes = [
        summaryGrid,
        toolbar,
        W.el('div', { className: 'm3-chip-bar' }, dayFilterChips),
        sortedTypes.length > 0 ? W.el('div', { className: 'm3-chip-bar' }, typeFilterChips) : null,
        listNode,
      ].filter(Boolean);

      for (const n of nodes) this.pageViewport.appendChild(n);
    }

    // ---------- 即時更新右上角浮動卡片 ----------
    updateEncounterView(snap) {
      this.lastSnap = snap;
      if (!this.cardEl) return;
      const opt = this.getOption();
      const showCountdown = opt.encounter || opt.encounterDisplay;

      // 若小馬答題正在進行，以小馬優先呈現
      if (this.lastRiddleState.active) {
        this._syncCardRiddlePriority();
        return;
      }

      // 倒數數字
      if (!showCountdown) {
        this.cardRefs.time.textContent = 'OFF';
      } else if (snap.status === ENCOUNTER_STATUS.DELAYING) {
        this.cardRefs.time.textContent = TimeUtils.formatDuration(snap.extraDelayRemainingMs, opt.encounterQuickCheck);
      } else {
        this.cardRefs.time.textContent = TimeUtils.formatDuration(snap.cdMs, opt.encounterQuickCheck);
      }

      // 場次徽章
      let pillText;
      let pillState = 'normal';
      if (!snap.hasDawn) {
        pillText = t('card.counter.noDawn');
      } else if (snap.isDailyMax) {
        pillText = t('card.counter.done', { count: snap.triggeredCount, max: LIMITS.MAX_DAILY_ENCOUNTERS });
        pillState = 'max';
      } else if (snap.pendingRecord) {
        pillText = t('card.counter.normal', { count: snap.triggeredCount, max: LIMITS.MAX_DAILY_ENCOUNTERS });
        pillState = 'pending';
      } else if (snap.missedCount > 0) {
        pillText = t('card.counter.missed', { count: snap.triggeredCount, max: LIMITS.MAX_DAILY_ENCOUNTERS, missed: snap.missedCount });
      } else {
        pillText = t('card.counter.normal', { count: snap.triggeredCount, max: LIMITS.MAX_DAILY_ENCOUNTERS });
      }
      this.cardRefs.pill.textContent = pillText;
      this.cardRefs.pill.dataset.state = pillState;

      // 狀態文字與語意顏色
      let statusText = t(`card.status.${snap.status}`);
      let dotColor = 'success';
      let cardTone = 'default';

      if (snap.status === ENCOUNTER_STATUS.DELAYING) {
        statusText = t('card.status.delaying', { sec: Math.ceil(snap.extraDelayRemainingMs / TIME.SEC) });
        dotColor = 'error';
        cardTone = 'urgent';
      } else if (snap.status === ENCOUNTER_STATUS.IDLE_WAITING) {
        statusText = t('card.status.idle_waiting', { sec: Math.ceil(snap.idleRemainingMs / TIME.SEC) });
        dotColor = 'warning';
      } else if (snap.status === ENCOUNTER_STATUS.BATTLE_PAUSED) {
        dotColor = 'neutral';
      } else if (snap.status === ENCOUNTER_STATUS.ISEKAI_COUNTDOWN) {
        dotColor = 'warning';
        cardTone = 'warning';
      } else if (snap.status === ENCOUNTER_STATUS.MANUAL_PAUSED || snap.status === ENCOUNTER_STATUS.DISABLED) {
        dotColor = 'neutral';
      } else if (snap.status === ENCOUNTER_STATUS.DAILY_MAX) {
        dotColor = 'warning';
      } else if (snap.status === ENCOUNTER_STATUS.PENDING_READY || (showCountdown && snap.cdMs <= snap.waitCDMs)) {
        dotColor = 'error';
        cardTone = 'urgent';
      }

      this.cardRefs.status.textContent = statusText;
      this.cardRefs.dot.dataset.color = dotColor;
      this.cardEl.dataset.tone = cardTone;

      // 暫停按鈕僅於狀態變化時更新 DOM，減少高頻 tick 重繪
      const paused = snap.isPaused;
      if (this._lastPausedState !== paused) {
        this._lastPausedState = paused;
        this.cardRefs.pauseBtn.innerHTML = `<span class="m3-icon">${paused ? ICONS.play : ICONS.pause}</span>`;
        this.cardRefs.pauseBtn.title = paused ? t('card.resume') : t('card.pause');
        this.cardRefs.pauseBtn.classList.toggle('is-active', paused);
      }

      // 提示資訊與導覽角標僅於每秒變化時更新，避免 80ms 精準倒數下重複操作 DOM
      const resetSec = Math.floor(snap.nextResetMs / TIME.SEC);
      const tooltipKey = `${snap.lastEH}|${resetSec}|${Boolean(snap.pendingRecord)}`;
      if (this._lastTooltipKey !== tooltipKey) {
        this._lastTooltipKey = tooltipKey;
        const tooltipLines = [
          t('card.dragHint'),
          t('card.tooltip.lastEH', { time: snap.lastEH ? TimeUtils.formatLocalDateTime(snap.lastEH) : t('logs.stat.never') }),
          t('card.tooltip.utcReset', { remain: TimeUtils.formatDurationHMS(snap.nextResetMs) }),
        ];
        this.cardEl.title = tooltipLines.join('\n');
        this._syncBuiltinBadges(snap);
      }

      // 若目前開啟「遭遇戰記錄」分頁，原地更新 Hero 倒數膠囊文字（不重繪整頁）
      if (this.isOpen && this.activeTab === 'logs' && this.logsLiveRefs) {
        if (this.logsLiveRefs.nextEtaPill) {
          this.logsLiveRefs.nextEtaPill.textContent = snap.isDailyMax
            ? t('logs.stat.nextEtaMax')
            : `${t('logs.stat.nextEta')} ${TimeUtils.formatDuration(snap.cdMs)}`;
        }
        if (this.logsLiveRefs.nextResetPill) {
          this.logsLiveRefs.nextResetPill.textContent = `${t('logs.stat.nextReset')} ${TimeUtils.formatDurationHMS(snap.nextResetMs)}`;
        }
        if (this.logsLiveRefs.pendingPill && snap.pendingRecord) {
          this.logsLiveRefs.pendingPill.textContent = `${t('logs.stat.pending')} ${TimeUtils.formatDuration(snap.pendingExpireRemainMs)}`;
        }
      }
    }

    updateRiddleView(rState) {
      this.lastRiddleState = rState;
      if (!this.cardEl) return;
      this.cardRefs.muteBtn.style.display = rState.alarmPlaying ? 'inline-flex' : 'none';
      this.cardEl.dataset.alarm = rState.alarmPlaying ? '1' : '0';
      if (rState.active) {
        this._syncCardRiddlePriority();
      } else if (this.lastSnap) {
        this.updateEncounterView(this.lastSnap);
      }
      if (rState.lastRecordUpdateAt && rState.lastRecordUpdateAt !== this.lastRiddleRecordUpdateAt) {
        this.lastRiddleRecordUpdateAt = rState.lastRecordUpdateAt;
        this._syncBuiltinBadges();
        if (this.isOpen && (this.activeTab === 'riddleLogs' || this.activeTab === 'riddle') && !this.lightboxEl) {
          this.renderActivePage();
        }
      }
    }

    _syncCardRiddlePriority() {
      const sec = this.lastRiddleState.remainingSec ?? '--';
      this.cardEl.dataset.tone = 'riddle';
      this.cardRefs.dot.dataset.color = 'error';
      this.cardRefs.status.textContent = t('card.status.riddle_active', { sec });
      this.cardRefs.muteBtn.style.display = this.lastRiddleState.alarmPlaying ? 'inline-flex' : 'none';
    }
  }

  // ============================================================================
  // 14. MAINTENANCE HANDLER & APPLICATION BOOTSTRAP
  // ============================================================================

  const handleMaintenancePage = async () => {
    const bodyText = document.body?.innerText || '';
    const blockMatch = bodyText.match(/Blocking requests for (\d+) seconds due to excessive request rate/);
    const durationMs = blockMatch ? (Number(blockMatch[1]) * TIME.SEC + TIME.SEC) : TIME.MAINTENANCE_FALLBACK_WAIT;
    const endAt = TimeUtils.now() + durationMs;

    while (TimeUtils.now() < endAt) {
      const remain = Math.max(0, endAt - TimeUtils.now());
      document.title = t('maintain.title', { remain: TimeUtils.formatDurationHMS(remain) });
      await Utils.sleep(TIME.SEC);
    }
    window.location.reload();
  };

  const bootstrap = () => {
    const hostType = PageContext.getHostType();
    if (hostType === 'unknown') return;

    const storage = new StorageService();
    let option = storage.loadOption();
    // 啟動時立即同步 localStorage 與 Tampermonkey Config（encounter 與 hvER_encounter）並補齊 lastEH
    storage.syncInitialEncounters();
    if (!PageContext.isEH()) {
      storage.syncInitialRiddles().catch(() => {});
    }

    const getOption = () => option;
    const keepAlive = new KeepAliveService();
    const audioAlarm = new AudioAlarmController(getOption, storage);

    let ui = null;
    let encounterService = null;
    let riddleService = null;

    const applyOption = (nextOption) => {
      option = storage.saveOption(nextOption);
      keepAlive.sync(option.keepAliveByAudio);
      if (riddleService) {
        if (option.riddleEnabled && PageContext.isInBattle()) {
          riddleService.startWatcherIfBattle();
        } else {
          riddleService.stopWatcher();
        }
      }
      if (encounterService && ui) {
        ui.updateEncounterView(encounterService.getSnapshot());
      }
    };

    const updateOption = (patch) => applyOption({ ...option, ...patch });
    const resetOption = () => applyOption({ ...DEFAULT_OPTION });

    encounterService = new EncounterService(storage, getOption, (snap) => {
      if (ui) ui.updateEncounterView(snap);
    });

    // 1) E-Hentai 頁面：僅執行遭遇戰捕獲、標記與跳轉，不掛載 HV UI
    if (PageContext.isEH()) {
      encounterService.handleEHPages();
      return;
    }

    // 2) HentaiVerse 維護或頻率封鎖頁
    if (PageContext.isMaintenance()) {
      handleMaintenancePage();
      return;
    }

    // 3) 若處於 iframe 內，戰鬥頁跳出至頂層視窗，其餘忽略
    if (PageContext.isFrame()) {
      if (PageContext.isInBattle()) {
        if (!window.top.location.href.endsWith('?s=Battle')) {
          storage.setLastUrl(window.top.location.href);
        }
        window.top.location.href = window.self.location.href;
      }
      return;
    }

    // 4) 修正主網址協定（比照原腳本相容）
    try {
      if (typeof unsafeWindow !== 'undefined' && typeof unsafeWindow.MAIN_URL === 'string') {
        unsafeWindow.MAIN_URL = window.location.protocol === 'https:'
          ? unsafeWindow.MAIN_URL.replace(/^http:/, 'https:')
          : unsafeWindow.MAIN_URL.replace(/^https:/, 'http:');
      }
    } catch { /* ignore */ }

    // 5) 初始化小馬答題服務並處理彈窗生命週期
    riddleService = new RiddleService(storage, getOption, audioAlarm, (rState) => {
      if (ui) ui.updateRiddleView(rState);
    });
    if (!riddleService.handlePopupWindowLifecycle()) return;

    // 6) 處理 HV 遭遇戰進入與戰鬥結束返回
    if (!encounterService.handleHVEntry()) return;

    // 6.5) 同步當前 HV 頁面所屬戰鬥類型上下文（供小馬答題出現時記錄戰鬥類型）
    BattleContextTracker.syncFromPage(document, window.location);

    // 7) 清除答題後 POST 歷史紀錄
    riddleService.cleanupPostRiddleHistory();

    // 8) 啟動選配靜音保活脈衝
    keepAlive.sync(option.keepAliveByAudio);

    // 9) 掛載 Flutter + Material 3 介面（右上角可拖曳卡片 + 三頁設定面板）
    ui = new MaterialAppUI({
      storage,
      encounterService,
      riddleService,
      audioAlarm,
      getOption,
      updateOption,
      resetOption,
    });
    ui.mount();

    // 9.5) 開放附加模組橋接介面（供 hvER_Telegram.user.js 等外掛掛載第 5 分頁與訂閱小馬事件）
    const pluginBridge = Object.freeze({
      version: SCRIPT_VERSION,
      W,
      ICONS,
      RIDDLE_PONY_NAMES,
      showSnackBar: (msg) => ui.showSnackBar(msg),
      registerTab: (tabDef) => ui.registerTab(tabDef),
      refreshTab: (tabId) => ui.refreshTab(tabId),
      setTabBadge: (tabId, badge) => ui.setTabBadge(tabId, badge),
      onRiddleEvent: (listener) => riddleService.onEvent(listener),
      getActiveRiddle: () => riddleService.getActiveRiddleSnapshot(),
      setRiddleSelection: (values, source = 'remote') => riddleService.setRiddleSelection(values, source),
      submitRiddle: (submitMode = 'telegram') => riddleService.submitRiddleRemote(submitMode),
      getRiddleHistory: () => storage.getAllRiddles(),
      formatRiddleOptionLabel: (value, optionsList = []) => ui._formatRiddleOptionLabel(value, optionsList),
    });
    try {
      const uw = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
      uw.__hvER = pluginBridge;
    } catch { /* ignore */ }
    try {
      document.dispatchEvent(new CustomEvent('hvER:ready', { detail: { version: SCRIPT_VERSION } }));
    } catch { /* ignore */ }

    // 10) 戰鬥頁面（恆定世界或異世界）啟動獨立小馬答題偵測執行緒
    riddleService.startWatcherIfBattle();

    // 11) 啟動遭遇戰倒數與自動觸發排程（異世界僅倒數，戰鬥頁暫停觸發）
    encounterService.startLoop();

    // 12) 跨分頁 / 跨網域同步監聽
    storage.subscribeChanges((changedKey) => {
      if (changedKey === STORAGE_KEYS.OPTION) {
        option = storage.loadOption();
        keepAlive.sync(option.keepAliveByAudio);
        if (ui && ui.root) ui.root.dataset.theme = option.themeMode;
      }
      if (ui) {
        ui.updateEncounterView(encounterService.getSnapshot());
        if (ui.isOpen) {
          if (ui.activeTab === 'logs' && changedKey !== STORAGE_KEYS.RIDDLEMASTER) {
            ui.renderActivePage();
          } else if (
            changedKey === STORAGE_KEYS.RIDDLEMASTER &&
            (ui.activeTab === 'riddleLogs' || ui.activeTab === 'riddle') &&
            !ui.lightboxEl
          ) {
            ui.renderActivePage();
          }
        }
      }
    });

    window.addEventListener('beforeunload', () => {
      encounterService.destroy();
      riddleService.stopWatcher();
      audioAlarm.destroy();
      keepAlive.stop();
      if (ui) ui.destroy();
    });
  };

  try {
    bootstrap();
  } catch (err) {
    console.error(`[${SCRIPT_PREFIX}] Fatal bootstrap error:`, err);
  }
})();
