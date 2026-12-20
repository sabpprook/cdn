// ==UserScript==
// @name         [HV] 遭遇戰&小馬答題助手 - Telegram 模組
// @description  將小馬圖片與答題資訊傳送至 Telegram 進行遠端作答
// @version      1.0.2
// @namespace    https://github.com/sabpprook/
// @include      http*://hentaiverse.org/*
// @include      http*://alt.hentaiverse.org/*
// @exclude      http*://*hentaiverse.org/*/y/*
// @exclude      http*://*hentaiverse.org/*/z/*
// @connect      api.telegram.org
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @updateURL    https://raw.githubusercontent.com/sabpprook/cdn/main/HentaiVerse/hvER_Telegram.user.js
// @downloadURL  https://raw.githubusercontent.com/sabpprook/cdn/main/HentaiVerse/hvER_Telegram.user.js
// @run-at       document-end
// ==/UserScript==

(() => {
  'use strict';

  // ============================================================================
  // 1. HOISTED CONSTANTS (提前定義所有常數，避免 TDZ 與異常呼叫)
  // ============================================================================

  const MOD_PREFIX = 'HV-ER-TG';
  const TAB_ID = 'telegram';
  const STORAGE_KEY_CFG = 'hvER_tg_config_v1';
  const STORAGE_KEY_OFFSET = 'hvER_tg_last_update_id_v1';
  const STORAGE_KEY_LAST_POLL = 'hvER_tg_last_poll_at_v1';
  const MAX_SELECTIONS = 3;
  const IMAGE_WAIT_TIMEOUT_MS = 2500;
  const OFFSET_FAST_FORWARD_IDLE_MS = 10 * 60 * 1000;

  const DEFAULT_CONFIG = Object.freeze({
    enabled: false,
    botToken: '',
    chatId: '',
    allowRemoteSubmit: true,
    notifyOnEnd: true,
    silentNotify: false,
    simDurationSec: 60,
  });

  const DEFAULT_PONY_OPTIONS = Object.freeze([
    { value: 'a', label: 'Twilight Sparkle' },
    { value: 'b', label: 'Rainbow Dash' },
    { value: 'c', label: 'Applejack' },
    { value: 'd', label: 'Fluttershy' },
    { value: 'e', label: 'Pinkie Pie' },
    { value: 'f', label: 'Rarity' },
  ]);

  const TELEGRAM_ICON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg>';

  // ============================================================================
  // 2. I18N KEY-VALUE TRANSLATION TABLE (嚴格 Key-Value 對照，依 UI 分頁順序排列)
  // ============================================================================

  const I18N = Object.freeze({
    // 0. 導覽分頁、通用狀態與世界類型
    'nav.telegram': 'Telegram',
    'common.saved': '設定已即時儲存',
    'common.tgSaved': 'Telegram 設定已儲存',
    'common.tokenSaved': 'Bot Token 已儲存',
    'common.chatIdSaved': 'Chat ID 已儲存',
    'common.unitSec': '秒',
    'common.worldPersistent': '恆定世界',
    'common.worldIsekai': '異世界',
    'common.battleUnknown': '一般戰鬥',

    'status.off': '已停用',
    'status.unconfigured': '尚未完成設定',
    'status.liveActive': '實戰答題同步中',
    'status.simActive': '模擬測試中 ({sec}s)',
    'status.standby': '待命中',
    'status.standbyWithBot': '待命中 · {bot}',
    'status.verifiedBot': '已驗證 {bot}',

    // 1. Tab 5 區塊 1：Telegram Bot 設定
    'ui.section.bot': 'Telegram Bot 設定',
    'ui.section.botDesc': '偵測到小馬時傳送圖片與戰鬥資訊至 Telegram，支援非同步勾選作答。',
    'ui.enable.title': '啟用 Telegram 小馬答題同步',
    'ui.enable.desc': '出現小馬時推播並監聽按鈕回覆（需開啟主腳本小馬偵測）。',
    'ui.token.title': 'Bot Token',
    'ui.token.desc': '向 @BotFather 申請的 API Token。',
    'ui.token.placeholder': '123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'ui.chatId.title': '目標 Chat ID',
    'ui.chatId.desc': '接收通知的數字 ID（可先私訊 Bot 後按「自動偵測」）。',
    'ui.chatId.placeholder': '123456789',
    'ui.action.testBot': '測試連線',
    'ui.action.detectChatId': '自動偵測 Chat ID',
    'ui.action.resetTg': '重設設定',
    'ui.resetConfirm': '確定要重設 Telegram 模組設定並清除輪詢紀錄嗎？',
    'ui.resetDone': '已重設 Telegram 設定',

    // 2. Tab 5 區塊 2：同步與作答行為
    'ui.section.behavior': '同步與作答行為',
    'ui.remoteSubmit.title': '允許於 Telegram 直接送出答案',
    'ui.remoteSubmit.desc': '開啟顯示「立即送出」；關閉則僅同步勾選網頁 checkbox。',
    'ui.notifyOnEnd.title': '答題結束後更新 Telegram 訊息',
    'ui.notifyOnEnd.desc': '結束後移除按鈕並更新最終勾選結果。',
    'ui.silentNotify.title': '靜音通知（無提示音）',
    'ui.silentNotify.desc': '傳送訊息時啟用 Telegram 靜音推播（disable_notification）。',

    // 3. Tab 5 區塊 3：模擬測試（隨機樣本與即時同步卡片）
    'ui.section.sim': '模擬測試（隨機樣本）',
    'ui.section.simDesc': '主腳本共有 {total} 筆歷史記錄（含圖片 {blobs} 筆），隨機抽樣 1 筆測試互動。',
    'ui.simDuration.title': '模擬監聽秒數',
    'ui.simDuration.desc': '模擬題目監聽時間（15～60 秒，比照 HV 原生時限）。',
    'ui.action.startSim': '隨機樣本模擬測試',
    'ui.action.stopSim': '結束模擬測試',
    'ui.sim.noSample': '尚無歷史樣本',
    'ui.sim.sampleCount': '可用樣本 {count} 筆',
    'ui.sim.sent': '已抽樣並傳送模擬小馬答題至 Telegram…',
    'ui.sim.submittedSnack': '模擬測試已於 Telegram 送出並更新訊息',
    'ui.sim.endedSnack': '已結束模擬測試並更新 Telegram 訊息',
    'ui.sim.liveCardTitle': '模擬測試即時同步狀態',
    'ui.sim.remain': '剩餘 {sec}s',
    'ui.sim.modePhoto': '已傳送圖片 Blob',
    'ui.sim.modeText': '純文字模式（樣本無圖片）',
    'ui.sim.syncedLabel': 'Telegram 同步勾選：',
    'ui.sim.noneSelected': '尚未勾選（請在 Telegram 點擊按鈕）',

    // 4. Telegram 訊息模版、按鈕與 Callback 回覆
    'msg.title.live': '小馬答題出現',
    'msg.title.sim': '[模擬測試] 小馬答題',
    'msg.title.liveEnded': '✅ 小馬答題已結束',
    'msg.title.simEnded': '✅ [模擬測試] 小馬答題已結束',
    'msg.line.tags': '#{world} #{battleType}',
    'msg.line.remaining': '剩餘時間：約 {sec} 秒',
    'msg.line.result': '結果：{mode}',
    'msg.selected.none': '尚未勾選',
    'msg.btn.checkedPrefix': '✓ ',
    'msg.btn.clear': '清除勾選',
    'msg.btn.submit': '立即送出',
    'msg.btn.simSubmit': '模擬送出',

    'mode.manual': '手動送出',
    'mode.telegram': 'Telegram 送出',
    'mode.auto_checked': '自動送出（已勾選）',
    'mode.auto_random': '自動隨機猜測',
    'mode.auto_empty': '自動空交送出',
    'mode.unsubmitted': '未送出結束',
    'mode.sim_submitted': '模擬送出完成',
    'mode.sim_ended': '模擬測試結束',
    'mode.ended': '已結束',

    'cb.expired': '此題目已結束',
    'cb.checked': '已勾選 {label}',
    'cb.unchecked': '已取消勾選 {label}',
    'cb.maxLimit': '最多只能勾選 {max} 隻小馬',
    'cb.cleared': '已清除全部勾選',
    'cb.submitDisabled': '已關閉遠端送出，僅同步勾選',
    'cb.submitEmpty': '請先勾選至少 1 隻小馬',
    'cb.submitOk': '已送出答案！',
    'cb.submitFail': '無法送出（可能已結束或選項異常）',
    'cb.simSubmitOk': '模擬送出成功！',

    // 5. API 與驗證提示訊息
    'err.noToken': '尚未設定 Bot Token',
    'err.network': '網路連線失敗',
    'err.timeout': '請求逾時',
    'err.sendFailed': '傳送失敗：{err}',
    'err.connectFailed': 'Bot 連線失敗：{err}',
    'err.enterToken': '請先輸入 Bot Token',
    'err.connectSuccess': '連線成功：{bot}',
    'err.needConfig': '請先填寫 Bot Token 與目標 Chat ID',
    'err.liveInProgress': '目前有實戰小馬答題進行中，請稍後再測試',
    'err.noHistory': '主腳本尚無小馬答題記錄可供隨機抽樣',
    'err.detectChatEmpty': '未偵測到對話，請先私訊 Bot 任一訊息後再試',
    'err.detectChatOk': '已自動帶入 Chat ID：{chatId}',
    'err.detectChatFail': '偵測 Chat ID 失敗：{err}',
  });

  // ============================================================================
  // 3. I18N HELPER & STORAGE SERVICE
  // ============================================================================

  // 跨沙盒 Realm 安全 Blob 判斷（避免不同全域環境下 instanceof Blob 誤判）
  const isValidBlob = (val) => Boolean(val && typeof val === 'object' && typeof val.size === 'number' && val.size > 0);

  const t = (key, params = null) => {
    let text = I18N[key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  };

  const loadConfig = () => {
    try {
      const raw = GM_getValue(STORAGE_KEY_CFG, null);
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (parsed && typeof parsed === 'object') {
        return {
          enabled: Boolean(parsed.enabled),
          botToken: String(parsed.botToken || '').trim(),
          chatId: String(parsed.chatId || '').trim(),
          allowRemoteSubmit: parsed.allowRemoteSubmit !== undefined ? Boolean(parsed.allowRemoteSubmit) : true,
          notifyOnEnd: parsed.notifyOnEnd !== undefined ? Boolean(parsed.notifyOnEnd) : true,
          silentNotify: Boolean(parsed.silentNotify),
          simDurationSec: Math.min(60, Math.max(15, Math.round(Number(parsed.simDurationSec) || 60))),
        };
      }
    } catch { /* ignore */ }
    return { ...DEFAULT_CONFIG };
  };

  const saveConfig = (cfg) => {
    const normalized = {
      enabled: Boolean(cfg.enabled),
      botToken: String(cfg.botToken || '').trim(),
      chatId: String(cfg.chatId || '').trim(),
      allowRemoteSubmit: Boolean(cfg.allowRemoteSubmit),
      notifyOnEnd: Boolean(cfg.notifyOnEnd),
      silentNotify: Boolean(cfg.silentNotify),
      simDurationSec: Math.min(60, Math.max(15, Math.round(Number(cfg.simDurationSec) || 60))),
    };
    GM_setValue(STORAGE_KEY_CFG, normalized);
    return normalized;
  };

  const getLastUpdateId = () => {
    const val = Number(GM_getValue(STORAGE_KEY_OFFSET, 0));
    return Number.isFinite(val) && val > 0 ? val : 0;
  };

  const setLastUpdateId = (id) => {
    if (Number.isFinite(id) && id >= 0) {
      GM_setValue(STORAGE_KEY_OFFSET, Math.floor(id));
    }
  };

  const getLastPollAt = () => {
    const val = Number(GM_getValue(STORAGE_KEY_LAST_POLL, 0));
    return Number.isFinite(val) && val > 0 ? val : 0;
  };

  const setLastPollAt = (ts = Date.now()) => {
    if (Number.isFinite(ts) && ts > 0) {
      GM_setValue(STORAGE_KEY_LAST_POLL, Math.floor(ts));
    }
  };

  // ============================================================================
  // 4. TELEGRAM BOT API CLIENT (透過 GM_xmlhttpRequest)
  // ============================================================================

  const tgRequest = ({ token, method, payload = null, formData = null, timeoutMs = 15000, onAbortRef = null }) => new Promise((resolve, reject) => {
    if (!token) {
      reject(new Error(t('err.noToken')));
      return;
    }
    const url = `https://api.telegram.org/bot${encodeURIComponent(token)}/${method}`;
    const opts = {
      method: 'POST',
      url,
      timeout: timeoutMs,
      onload: (res) => {
        try {
          const data = JSON.parse(res.responseText || '{}');
          if (data && data.ok) {
            resolve(data.result);
          } else {
            reject(new Error(data?.description || `HTTP ${res.status}`));
          }
        } catch (err) {
          reject(err);
        }
      },
      onerror: () => reject(new Error(t('err.network'))),
      ontimeout: () => reject(new Error(t('err.timeout'))),
      onabort: () => reject(new Error('ABORTED')),
    };

    if (formData) {
      opts.data = formData;
    } else if (payload) {
      opts.headers = { 'Content-Type': 'application/json' };
      opts.data = JSON.stringify(payload);
    }

    const req = GM_xmlhttpRequest(opts);
    if (typeof onAbortRef === 'function') {
      onAbortRef(req);
    }
  });

  const TelegramAPI = Object.freeze({
    getMe: (token) => tgRequest({ token, method: 'getMe', timeoutMs: 10000 }),

    sendMessage: (token, chatId, text, replyMarkup = null, silent = false) => tgRequest({
      token,
      method: 'sendMessage',
      payload: {
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        ...(silent ? { disable_notification: true } : {}),
        ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
      },
    }),

    sendPhoto: (token, chatId, blob, caption, replyMarkup = null, silent = false) => {
      const fd = new FormData();
      const mime = String(blob?.type || 'image/jpeg').toLowerCase();
      const ext = mime.includes('png') ? 'png' : (mime.includes('gif') ? 'gif' : (mime.includes('webp') ? 'webp' : 'jpg'));
      fd.append('chat_id', String(chatId));
      fd.append('photo', blob, `riddle.${ext}`);
      fd.append('caption', caption);
      fd.append('parse_mode', 'HTML');
      if (silent) {
        fd.append('disable_notification', 'true');
      }
      if (replyMarkup) {
        fd.append('reply_markup', JSON.stringify(replyMarkup));
      }
      return tgRequest({ token, method: 'sendPhoto', formData: fd, timeoutMs: 20000 });
    },

    editMessageCaption: (token, chatId, messageId, caption, replyMarkup = null) => tgRequest({
      token,
      method: 'editMessageCaption',
      payload: {
        chat_id: chatId,
        message_id: messageId,
        caption,
        parse_mode: 'HTML',
        ...(replyMarkup !== null ? { reply_markup: replyMarkup } : {}),
      },
    }),

    editMessageText: (token, chatId, messageId, text, replyMarkup = null) => tgRequest({
      token,
      method: 'editMessageText',
      payload: {
        chat_id: chatId,
        message_id: messageId,
        text,
        parse_mode: 'HTML',
        ...(replyMarkup !== null ? { reply_markup: replyMarkup } : {}),
      },
    }),

    answerCallbackQuery: (token, callbackQueryId, text = '') => tgRequest({
      token,
      method: 'answerCallbackQuery',
      payload: {
        callback_query_id: callbackQueryId,
        ...(text ? { text } : {}),
      },
      timeoutMs: 8000,
    }),

    getUpdates: (token, offset, timeoutSec = 8, onAbortRef = null, allowedUpdates = ['callback_query']) => tgRequest({
      token,
      method: 'getUpdates',
      payload: {
        offset,
        timeout: timeoutSec,
        allowed_updates: allowedUpdates,
      },
      timeoutMs: (timeoutSec + 8) * 1000,
      onAbortRef,
    }),
  });

  // ============================================================================
  // 5. TELEGRAM RIDDLE CONTROLLER (小馬答題同步與模擬測試控制器)
  // ============================================================================

  class TelegramRiddleController {
    constructor(bridge) {
      this.bridge = bridge;
      this.config = loadConfig();
      this.botUsername = '';
      this.lastError = '';

      // 目前進行中的會話（實戰或模擬）
      this.session = null;
      this.pollingActive = false;
      this.activePollReq = null;
      this.editDebounceTimer = null;
      this.simTickTimer = null;
      this.statusChipEl = null;
      this.simRemainChipEl = null;

      this.unsubscribe = this.bridge.onRiddleEvent((ev) => this._handleRiddleEvent(ev));

      // 若附加模組載入時小馬答題已正在進行，立即接手通知
      const active = this.bridge.getActiveRiddle();
      if (active && !active.submitted) {
        this._handleRiddleEvent({ type: 'riddle:detected', ...active });
      }
    }

    isConfigured() {
      return Boolean(this.config.botToken && this.config.chatId);
    }

    updateConfig(patch) {
      this.config = saveConfig({ ...this.config, ...patch });
      this._syncNavBadge();
      this.bridge.refreshTab(TAB_ID);
    }

    _syncNavBadge() {
      if (typeof this.bridge.setTabBadge !== 'function') return;
      if (!this.config.enabled || !this.isConfigured()) {
        this.bridge.setTabBadge(TAB_ID, null);
        return;
      }
      if (this.session && !this.session.isSim) {
        this.bridge.setTabBadge(TAB_ID, { dot: true, tone: 'error' });
      } else if (this.session && this.session.isSim) {
        this.bridge.setTabBadge(TAB_ID, { dot: true, tone: 'primary' });
      } else {
        this.bridge.setTabBadge(TAB_ID, { dot: true, tone: 'success' });
      }
    }

    _normalizeOptions(options) {
      if (Array.isArray(options) && options.length > 0) {
        return options.map((o) => ({
          value: String(o.value || '').trim().toLowerCase(),
          label: String(o.label || this.bridge.formatRiddleOptionLabel(o.value, options) || o.value).trim(),
        })).filter((o) => o.value);
      }
      return DEFAULT_PONY_OPTIONS.map((o) => ({ ...o }));
    }

    _escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    _toHashtag(label) {
      const cleaned = String(label || '')
        .replace(/\s*\([^)]*\)/g, '')
        .replace(/[^\p{L}\p{N}_]+/gu, '')
        .trim();
      return cleaned || t('common.battleUnknown');
    }

    _formatSelectionBlocks(selectedValues, options) {
      if (!Array.isArray(selectedValues) || selectedValues.length === 0) {
        return [this._escapeHtml(t('msg.selected.none'))];
      }
      return selectedValues.map((val) => {
        const label = this.bridge.formatRiddleOptionLabel(val, options);
        return `<pre>${this._escapeHtml(label)}</pre>`;
      });
    }

    _formatSubmitMode(mode) {
      const key = `mode.${mode}`;
      return I18N[key] ? t(key) : (mode || t('mode.ended'));
    }

    _buildCaption(session, endedInfo = null) {
      const lines = [];
      const title = endedInfo
        ? (session.isSim ? t('msg.title.simEnded') : t('msg.title.liveEnded'))
        : (session.isSim ? t('msg.title.sim') : t('msg.title.live'));
      lines.push(this._escapeHtml(title));
      lines.push(this._escapeHtml(t('msg.line.tags', {
        world: this._toHashtag(session.worldLabel),
        battleType: this._toHashtag(session.battleTypeLabel),
      })));

      if (endedInfo) {
        lines.push(this._escapeHtml(t('msg.line.result', { mode: this._formatSubmitMode(endedInfo.submitMode) })));
        lines.push(...this._formatSelectionBlocks(endedInfo.selectedOptions, session.options));
      } else {
        if (Number.isFinite(session.remainingSec)) {
          lines.push(this._escapeHtml(t('msg.line.remaining', { sec: session.remainingSec })));
        }
        lines.push(...this._formatSelectionBlocks(session.selectedOptions, session.options));
      }
      return lines.join('\n');
    }

    _buildInlineKeyboard(session) {
      const selectedSet = new Set(session.selectedOptions.map((v) => String(v).toLowerCase()));
      const rows = [];
      for (let i = 0; i < session.options.length; i += 2) {
        const row = session.options.slice(i, i + 2).map((opt) => {
          const isChecked = selectedSet.has(opt.value);
          return {
            text: `${isChecked ? t('msg.btn.checkedPrefix') : ''}${opt.label}`,
            callback_data: `hver:${session.sessionId}:t:${opt.value}`,
            ...(isChecked ? { style: 'primary' } : {}),
          };
        });
        rows.push(row);
      }
      const actionRow = [
        {
          text: t('msg.btn.clear'),
          callback_data: `hver:${session.sessionId}:clear`,
          style: 'danger',
        },
      ];
      if (this.config.allowRemoteSubmit || session.isSim) {
        actionRow.push({
          text: session.isSim ? t('msg.btn.simSubmit') : t('msg.btn.submit'),
          callback_data: `hver:${session.sessionId}:submit`,
          style: 'success',
        });
      }
      rows.push(actionRow);
      return { inline_keyboard: rows };
    }

    async _ensureOffsetInitialized() {
      const lastId = getLastUpdateId();
      const lastPollAt = getLastPollAt();
      const isIdleExpired = !lastPollAt || (Date.now() - lastPollAt) >= OFFSET_FAST_FORWARD_IDLE_MS;
      if (lastId > 0 && !isIdleExpired) return;
      try {
        const updates = await TelegramAPI.getUpdates(this.config.botToken, -1, 0);
        if (Array.isArray(updates) && updates.length > 0) {
          const maxId = Math.max(...updates.map((u) => Number(u.update_id) || 0));
          if (maxId > lastId) setLastUpdateId(maxId);
        }
        setLastPollAt(Date.now());
      } catch { /* ignore */ }
    }

    _handleRiddleEvent(ev) {
      if (!ev || !ev.type) return;

      if (ev.type === 'riddle:detected') {
        if (!this.config.enabled || !this.isConfigured()) return;
        this._startLiveSession(ev);
        return;
      }

      if (ev.type === 'riddle:image') {
        if (this.session && !this.session.isSim && this.session.recordId === ev.recordId && isValidBlob(ev.imgBlob)) {
          this.session.imgBlob = ev.imgBlob;
        }
        return;
      }

      if (ev.type === 'riddle:selection') {
        if (this.session && !this.session.isSim && this.session.recordId === ev.recordId && ev.source === 'dom') {
          this.session.selectedOptions = Array.isArray(ev.selectedOptions) ? ev.selectedOptions.slice() : [];
          this._scheduleMessageRefresh(this.session);
        }
        return;
      }

      if (ev.type === 'riddle:ended') {
        if (this.session && !this.session.isSim && this.session.recordId === ev.recordId) {
          this._finishSession(this.session, {
            submitMode: ev.submitMode || ev.status || 'unsubmitted',
            selectedOptions: Array.isArray(ev.selectedOptions) ? ev.selectedOptions : this.session.selectedOptions,
          });
        }
      }
    }

    async _startLiveSession(ev) {
      // 若已有同場實戰會話則不重複發送
      if (this.session && !this.session.isSim && this.session.recordId === ev.recordId) return;
      // 若有模擬測試正在跑，先結束模擬以讓位給實戰
      if (this.session && this.session.isSim) {
        await this.stopSimulation(false);
      }

      const session = this._createSession({
        isSim: false,
        recordId: ev.recordId,
        world: ev.world,
        worldLabel: ev.worldLabel || (ev.world === 'isekai' ? t('common.worldIsekai') : t('common.worldPersistent')),
        battleType: ev.battleType,
        battleTypeLabel: ev.battleTypeLabel || t('common.battleUnknown'),
        options: this._normalizeOptions(ev.options),
        selectedOptions: Array.isArray(ev.selectedOptions) ? ev.selectedOptions.slice() : [],
        remainingSec: ev.remainingSec,
        imgBlob: isValidBlob(ev.imgBlob) ? ev.imgBlob : null,
        imagePromise: ev.imagePromise || null,
      });

      this.session = session;
      this.bridge.refreshTab(TAB_ID);

      // 若尚未取得圖片 Blob，透過主腳本提供的 imagePromise 等待本地快取就緒（消除事件先到／晚到競態）
      if (!isValidBlob(session.imgBlob) && session.imagePromise && typeof session.imagePromise.then === 'function') {
        let timer = null;
        const timeoutPromise = new Promise((resolve) => {
          timer = setTimeout(() => resolve(null), IMAGE_WAIT_TIMEOUT_MS);
        });
        const resolvedBlob = await Promise.race([
          Promise.resolve(session.imagePromise).catch(() => null),
          timeoutPromise,
        ]);
        if (timer !== null) clearTimeout(timer);
        if (isValidBlob(resolvedBlob)) {
          session.imgBlob = resolvedBlob;
        }
      }

      if (this.session !== session || session.ended) return;
      await this._dispatchSessionToTelegram(session);
    }

    _createSession(data) {
      const sessionId = `${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 4)}`;
      return {
        ...data,
        sessionId,
        messageId: null,
        isPhoto: false,
        ended: false,
      };
    }

    async _dispatchSessionToTelegram(session) {
      const { botToken, chatId } = this.config;
      await this._ensureOffsetInitialized();
      if (this.session !== session || session.ended) return;

      const caption = this._buildCaption(session);
      const replyMarkup = this._buildInlineKeyboard(session);

      try {
        let result = null;
        if (isValidBlob(session.imgBlob)) {
          result = await TelegramAPI.sendPhoto(botToken, chatId, session.imgBlob, caption, replyMarkup, this.config.silentNotify);
          session.isPhoto = true;
        } else {
          result = await TelegramAPI.sendMessage(botToken, chatId, caption, replyMarkup, this.config.silentNotify);
          session.isPhoto = false;
        }
        session.messageId = result?.message_id || null;
        this.lastError = '';
        this._startPollingLoop(session);
      } catch (err) {
        this.lastError = t('err.sendFailed', { err: err?.message || err });
        console.warn(`[${MOD_PREFIX}] Failed to send riddle to Telegram:`, err);
        if (session.isSim) {
          this.bridge.showSnackBar(this.lastError);
          this._clearSessionState(session);
        }
      }
      this._syncNavBadge();
      this.bridge.refreshTab(TAB_ID);
    }

    _scheduleMessageRefresh(session) {
      if (!session || !session.messageId || session.ended) return;
      if (this.editDebounceTimer) clearTimeout(this.editDebounceTimer);
      this.editDebounceTimer = setTimeout(() => {
        this.editDebounceTimer = null;
        this._updateTelegramMessage(session, null);
      }, 220);
    }

    async _updateTelegramMessage(session, endedInfo = null) {
      if (!session || !session.messageId) return;
      const { botToken, chatId } = this.config;
      const caption = this._buildCaption(session, endedInfo);
      const replyMarkup = endedInfo ? { inline_keyboard: [] } : this._buildInlineKeyboard(session);

      try {
        if (session.isPhoto) {
          await TelegramAPI.editMessageCaption(botToken, chatId, session.messageId, caption, replyMarkup);
        } else {
          await TelegramAPI.editMessageText(botToken, chatId, session.messageId, caption, replyMarkup);
        }
      } catch (err) {
        const msg = String(err?.message || '');
        if (!msg.includes('message is not modified')) {
          console.warn(`[${MOD_PREFIX}] Failed to update Telegram message:`, err);
        }
      }
    }

    _startPollingLoop(session) {
      this._stopPolling();
      this.pollingActive = true;

      const pollOnce = async () => {
        while (this.pollingActive && this.session === session && !session.ended) {
          const offset = getLastUpdateId() + 1;
          try {
            const updates = await TelegramAPI.getUpdates(
              this.config.botToken,
              offset,
              8,
              (req) => { this.activePollReq = req; },
            );
            this.activePollReq = null;
            setLastPollAt(Date.now());
            if (!this.pollingActive || this.session !== session || session.ended) break;

            if (Array.isArray(updates) && updates.length > 0) {
              for (const upd of updates) {
                const uid = Number(upd.update_id) || 0;
                if (uid > getLastUpdateId()) setLastUpdateId(uid);
                if (upd.callback_query) {
                  await this._handleCallbackQuery(session, upd.callback_query);
                }
              }
            }
          } catch (err) {
            this.activePollReq = null;
            if (String(err?.message) === 'ABORTED') break;
            if (!this.pollingActive || this.session !== session || session.ended) break;
            await new Promise((r) => setTimeout(r, 1500));
          }
        }
      };

      pollOnce();
    }

    _stopPolling() {
      this.pollingActive = false;
      if (this.activePollReq && typeof this.activePollReq.abort === 'function') {
        try { this.activePollReq.abort(); } catch { /* ignore */ }
      }
      this.activePollReq = null;
    }

    async _handleCallbackQuery(session, cbq) {
      const data = String(cbq.data || '');
      const fromChatId = String(cbq.message?.chat?.id ?? '');
      if (fromChatId && String(this.config.chatId) !== fromChatId) {
        return;
      }

      const parts = data.split(':');
      if (parts.length < 3 || parts[0] !== 'hver') return;
      const [, targetSessionId, action, value] = parts;
      if (targetSessionId !== session.sessionId) {
        TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, t('cb.expired')).catch(() => {});
        return;
      }

      if (action === 't' && value) {
        const lowerVal = value.toLowerCase();
        const nextSet = new Set(session.selectedOptions.map((v) => String(v).toLowerCase()));
        const label = this.bridge.formatRiddleOptionLabel(lowerVal, session.options);
        let toast = '';

        if (nextSet.has(lowerVal)) {
          nextSet.delete(lowerVal);
          toast = t('cb.unchecked', { label });
        } else {
          if (nextSet.size >= MAX_SELECTIONS) {
            TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, t('cb.maxLimit', { max: MAX_SELECTIONS })).catch(() => {});
            return;
          }
          nextSet.add(lowerVal);
          toast = t('cb.checked', { label });
        }

        const nextArr = Array.from(nextSet);
        if (!session.isSim) {
          const syncRes = this.bridge.setRiddleSelection(nextArr, 'remote');
          session.selectedOptions = syncRes.ok ? syncRes.selectedOptions : nextArr;
        } else {
          session.selectedOptions = nextArr;
          this.bridge.refreshTab(TAB_ID);
        }

        TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, toast).catch(() => {});
        this._scheduleMessageRefresh(session);
        return;
      }

      if (action === 'clear') {
        if (!session.isSim) {
          const syncRes = this.bridge.setRiddleSelection([], 'remote');
          session.selectedOptions = syncRes.ok ? syncRes.selectedOptions : [];
        } else {
          session.selectedOptions = [];
          this.bridge.refreshTab(TAB_ID);
        }
        TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, t('cb.cleared')).catch(() => {});
        this._scheduleMessageRefresh(session);
        return;
      }

      if (action === 'submit') {
        if (!session.isSim && !this.config.allowRemoteSubmit) {
          TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, t('cb.submitDisabled')).catch(() => {});
          return;
        }
        if (session.selectedOptions.length === 0) {
          TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, t('cb.submitEmpty')).catch(() => {});
          return;
        }

        if (session.isSim) {
          TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, t('cb.simSubmitOk')).catch(() => {});
          await this._finishSession(session, {
            submitMode: 'sim_submitted',
            selectedOptions: session.selectedOptions.slice(),
          });
          this.bridge.showSnackBar(t('ui.sim.submittedSnack'));
          return;
        }

        const res = this.bridge.submitRiddle('telegram');
        if (res.ok) {
          TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, t('cb.submitOk')).catch(() => {});
        } else {
          TelegramAPI.answerCallbackQuery(this.config.botToken, cbq.id, t('cb.submitFail')).catch(() => {});
        }
      }
    }

    async _finishSession(session, endedInfo) {
      if (!session || session.ended) return;
      session.ended = true;
      this._stopPolling();
      if (this.editDebounceTimer) {
        clearTimeout(this.editDebounceTimer);
        this.editDebounceTimer = null;
      }
      if (this.simTickTimer) {
        clearInterval(this.simTickTimer);
        this.simTickTimer = null;
      }
      if (this.config.notifyOnEnd || session.isSim) {
        await this._updateTelegramMessage(session, endedInfo);
      }
      this._clearSessionState(session);
    }

    _clearSessionState(session) {
      if (this.session === session) {
        this.session = null;
      }
      this._syncNavBadge();
      this.bridge.refreshTab(TAB_ID);
    }

    async detectChatId() {
      if (!this.config.botToken) {
        this.bridge.showSnackBar(t('err.enterToken'));
        return;
      }
      try {
        const updates = await TelegramAPI.getUpdates(
          this.config.botToken,
          0,
          0,
          null,
          ['message', 'my_chat_member', 'channel_post'],
        );
        let detected = '';
        if (Array.isArray(updates) && updates.length > 0) {
          for (let i = updates.length - 1; i >= 0; i -= 1) {
            const u = updates[i];
            const chat = u?.message?.chat || u?.my_chat_member?.chat || u?.channel_post?.chat;
            if (chat && chat.id !== undefined && chat.id !== null) {
              detected = String(chat.id);
              break;
            }
          }
          const maxId = Math.max(...updates.map((u) => Number(u.update_id) || 0));
          if (maxId > getLastUpdateId()) setLastUpdateId(maxId);
        }
        if (!detected) {
          this.bridge.showSnackBar(t('err.detectChatEmpty'));
          return;
        }
        this.lastError = '';
        this.updateConfig({ chatId: detected });
        this.bridge.showSnackBar(t('err.detectChatOk', { chatId: detected }));
      } catch (err) {
        this.lastError = t('err.detectChatFail', { err: err?.message || err });
        this.bridge.showSnackBar(this.lastError);
        this.bridge.refreshTab(TAB_ID);
      }
    }

    async resetConfig() {
      if (!window.confirm(t('ui.resetConfirm'))) return;
      if (this.session && this.session.isSim) {
        await this.stopSimulation(false);
      }
      this.botUsername = '';
      this.lastError = '';
      setLastUpdateId(0);
      this.config = saveConfig({ ...DEFAULT_CONFIG });
      this._syncNavBadge();
      this.bridge.refreshTab(TAB_ID);
      this.bridge.showSnackBar(t('ui.resetDone'));
    }

    async testBotConnection() {
      if (!this.config.botToken) {
        this.bridge.showSnackBar(t('err.enterToken'));
        return;
      }
      try {
        const me = await TelegramAPI.getMe(this.config.botToken);
        this.botUsername = me?.username ? `@${me.username}` : (me?.first_name || 'OK');
        this.lastError = '';
        this.bridge.showSnackBar(t('err.connectSuccess', { bot: this.botUsername }));
      } catch (err) {
        this.botUsername = '';
        this.lastError = t('err.connectFailed', { err: err?.message || err });
        this.bridge.showSnackBar(this.lastError);
      }
      this.bridge.refreshTab(TAB_ID);
    }

    async startSimulationTest() {
      if (!this.isConfigured()) {
        this.bridge.showSnackBar(t('err.needConfig'));
        return;
      }
      if (this.session && !this.session.isSim) {
        this.bridge.showSnackBar(t('err.liveInProgress'));
        return;
      }
      if (this.session && this.session.isSim) {
        await this.stopSimulation(true);
        return;
      }

      const history = this.bridge.getRiddleHistory() || [];
      const withBlob = history.filter((r) => isValidBlob(r.imgBlob));
      const pool = withBlob.length > 0 ? withBlob : history;

      if (pool.length === 0) {
        this.bridge.showSnackBar(t('err.noHistory'));
        return;
      }

      const sample = pool[Math.floor(Math.random() * pool.length)];
      const simSec = this.config.simDurationSec;

      const session = this._createSession({
        isSim: true,
        recordId: sample.id,
        world: sample.world || 'persistent',
        worldLabel: sample.world === 'isekai' ? t('common.worldIsekai') : t('common.worldPersistent'),
        battleType: sample.battleType || 'unknown',
        battleTypeLabel: sample.battleTypeLabel || t('common.battleUnknown'),
        options: this._normalizeOptions(sample.options),
        selectedOptions: [],
        remainingSec: simSec,
        imgBlob: isValidBlob(sample.imgBlob) ? sample.imgBlob : null,
        sampleTime: sample.time,
      });

      this.session = session;
      this.bridge.showSnackBar(t('ui.sim.sent'));
      await this._dispatchSessionToTelegram(session);

      if (this.session !== session || session.ended) return;

      this.simTickTimer = setInterval(() => {
        if (this.session !== session || session.ended) {
          clearInterval(this.simTickTimer);
          this.simTickTimer = null;
          return;
        }
        session.remainingSec = Math.max(0, (session.remainingSec || 0) - 1);
        this._updateSimCountdownDom(session.remainingSec);
        if (session.remainingSec <= 0) {
          this.stopSimulation(true);
        }
      }, 1000);
    }

    async stopSimulation(updateMessage = true) {
      if (!this.session || !this.session.isSim) return;
      const simSession = this.session;
      if (updateMessage) {
        await this._finishSession(simSession, {
          submitMode: 'sim_ended',
          selectedOptions: simSession.selectedOptions.slice(),
        });
        this.bridge.showSnackBar(t('ui.sim.endedSnack'));
      } else {
        simSession.ended = true;
        this._stopPolling();
        if (this.simTickTimer) {
          clearInterval(this.simTickTimer);
          this.simTickTimer = null;
        }
        this._clearSessionState(simSession);
      }
    }

    destroy() {
      this._stopPolling();
      if (this.editDebounceTimer) clearTimeout(this.editDebounceTimer);
      if (this.simTickTimer) clearInterval(this.simTickTimer);
      if (typeof this.unsubscribe === 'function') this.unsubscribe();
    }

    // ==========================================================================
    // 6. FLUTTER + M3 SETTINGS TAB UI (掛載於 hvER.user.js 左側第 5 分頁)
    // ==========================================================================

    _updateSimCountdownDom(sec) {
      if (this.simRemainChipEl?.isConnected) {
        const target = this.simRemainChipEl.lastElementChild || this.simRemainChipEl;
        target.textContent = t('ui.sim.remain', { sec });
      }
      if (this.statusChipEl?.isConnected && this.config.enabled && this.isConfigured() && this.session?.isSim) {
        const target = this.statusChipEl.lastElementChild || this.statusChipEl;
        target.textContent = t('status.simActive', { sec });
      }
    }

    renderTab(viewport, { W }) {
      this.statusChipEl = null;
      this.simRemainChipEl = null;
      const cfg = this.config;
      const history = this.bridge.getRiddleHistory() || [];
      const blobCount = history.filter((r) => isValidBlob(r.imgBlob)).length;

      let statusLabel = t('status.off');
      let statusTone = 'neutral';
      if (cfg.enabled) {
        if (!this.isConfigured()) {
          statusLabel = t('status.unconfigured');
          statusTone = 'warning';
        } else if (this.session && !this.session.isSim) {
          statusLabel = t('status.liveActive');
          statusTone = 'error';
        } else if (this.session && this.session.isSim) {
          statusLabel = t('status.simActive', { sec: this.session.remainingSec });
          statusTone = 'primary';
        } else {
          statusLabel = this.botUsername ? t('status.standbyWithBot', { bot: this.botUsername }) : t('status.standby');
          statusTone = 'success';
        }
      }

      const nodes = [];

      if (this.lastError) {
        nodes.push(W.Callout({
          tone: 'error',
          icon: 'warning',
          body: this.lastError,
        }));
      }

      nodes.push(
        W.SectionHeader(t('ui.section.bot'), t('ui.section.botDesc')),
        W.Card({
          children: [
            W.SwitchListTile({
              title: t('ui.enable.title'),
              subtitle: t('ui.enable.desc'),
              badge: (this.statusChipEl = W.Chip({ label: statusLabel, tone: statusTone })),
              checked: cfg.enabled,
              onChange: (val) => {
                this.updateConfig({ enabled: val });
                this.bridge.showSnackBar(t('common.tgSaved'));
              },
            }),
            W.TextFieldTile({
              title: t('ui.token.title'),
              subtitle: t('ui.token.desc'),
              value: cfg.botToken,
              placeholder: t('ui.token.placeholder'),
              type: 'password',
              onChange: (val) => {
                this.botUsername = '';
                this.updateConfig({ botToken: val });
                this.bridge.showSnackBar(t('common.tokenSaved'));
              },
            }),
            W.TextFieldTile({
              title: t('ui.chatId.title'),
              subtitle: t('ui.chatId.desc'),
              value: cfg.chatId,
              placeholder: t('ui.chatId.placeholder'),
              onChange: (val) => {
                this.updateConfig({ chatId: val });
                this.bridge.showSnackBar(t('common.chatIdSaved'));
              },
            }),
            W.el('div', { className: 'm3-tile' }, [
              W.el('div', { className: 'm3-row' }, [
                W.Button({
                  label: t('ui.action.testBot'),
                  icon: 'refresh',
                  variant: 'tonal',
                  small: true,
                  disabled: !cfg.botToken,
                  onClick: () => this.testBotConnection(),
                }),
                W.Button({
                  label: t('ui.action.detectChatId'),
                  icon: 'zoomIn',
                  variant: 'outlined',
                  small: true,
                  disabled: !cfg.botToken,
                  onClick: () => this.detectChatId(),
                }),
                W.Button({
                  label: t('ui.action.resetTg'),
                  icon: 'reset',
                  variant: 'danger',
                  small: true,
                  onClick: () => this.resetConfig(),
                }),
                this.botUsername
                  ? W.Chip({ label: t('status.verifiedBot', { bot: this.botUsername }), tone: 'success' })
                  : null,
              ]),
            ]),
          ],
        }),

        W.SectionHeader(t('ui.section.behavior')),
        W.Card({
          children: [
            W.SwitchListTile({
              title: t('ui.remoteSubmit.title'),
              subtitle: t('ui.remoteSubmit.desc'),
              checked: cfg.allowRemoteSubmit,
              onChange: (val) => {
                this.updateConfig({ allowRemoteSubmit: val });
                this.bridge.showSnackBar(t('common.saved'));
              },
            }),
            W.SwitchListTile({
              title: t('ui.notifyOnEnd.title'),
              subtitle: t('ui.notifyOnEnd.desc'),
              checked: cfg.notifyOnEnd,
              onChange: (val) => {
                this.updateConfig({ notifyOnEnd: val });
                this.bridge.showSnackBar(t('common.saved'));
              },
            }),
            W.SwitchListTile({
              title: t('ui.silentNotify.title'),
              subtitle: t('ui.silentNotify.desc'),
              checked: cfg.silentNotify,
              onChange: (val) => {
                this.updateConfig({ silentNotify: val });
                this.bridge.showSnackBar(t('common.saved'));
              },
            }),
          ],
        }),

        W.SectionHeader(t('ui.section.sim'), t('ui.section.simDesc', { total: history.length, blobs: blobCount })),
        W.Card({
          children: [
            W.NumberFieldTile({
              title: t('ui.simDuration.title'),
              subtitle: t('ui.simDuration.desc'),
              value: cfg.simDurationSec,
              min: 15,
              max: 60,
              unit: t('common.unitSec'),
              onChange: (val) => {
                this.updateConfig({ simDurationSec: val });
                this.bridge.showSnackBar(t('common.saved'));
              },
            }),
            W.el('div', { className: 'm3-tile' }, [
              W.el('div', { className: 'm3-row' }, [
                W.Button({
                  label: this.session?.isSim ? t('ui.action.stopSim') : t('ui.action.startSim'),
                  icon: this.session?.isSim ? 'close' : 'play',
                  variant: this.session?.isSim ? 'danger' : 'filled',
                  small: true,
                  disabled: !this.isConfigured() || (history.length === 0 && !this.session?.isSim),
                  onClick: () => this.startSimulationTest(),
                }),
                history.length === 0
                  ? W.Chip({ label: t('ui.sim.noSample'), tone: 'neutral' })
                  : W.Chip({ label: t('ui.sim.sampleCount', { count: history.length }), tone: 'primary' }),
              ]),
            ]),
          ],
        }),
      );

      // 模擬測試進行中：即時顯示同步狀態卡片
      if (this.session && this.session.isSim) {
        const sim = this.session;
        const selectedChips = sim.selectedOptions.length > 0
          ? sim.selectedOptions.map((val) => W.Chip({
              label: this.bridge.formatRiddleOptionLabel(val, sim.options),
              tone: 'primary',
            }))
          : [W.Chip({ label: t('ui.sim.noneSelected'), tone: 'neutral' })];

        nodes.push(
          W.Card({
            children: [
              W.el('div', { className: 'm3-tile m3-tile--column' }, [
                W.el('div', { className: 'm3-row m3-row--between' }, [
                  W.el('div', { className: 'm3-tile-title', text: t('ui.sim.liveCardTitle') }),
                  (this.simRemainChipEl = W.Chip({ label: t('ui.sim.remain', { sec: sim.remainingSec }), tone: 'warning' })),
                ]),
                W.el('div', { className: 'm3-row' }, [
                  W.Chip({ label: sim.worldLabel, tone: sim.world === 'isekai' ? 'warning' : 'success' }),
                  W.Chip({ label: sim.battleTypeLabel, tone: 'primary' }),
                  W.Chip({ label: sim.isPhoto ? t('ui.sim.modePhoto') : t('ui.sim.modeText'), tone: 'neutral' }),
                ]),
                W.el('div', { className: 'm3-riddle-options' }, [
                  W.el('span', { className: 'm3-riddle-field-label', text: t('ui.sim.syncedLabel') }),
                  ...selectedChips,
                ]),
              ]),
            ],
          }),
        );
      }

      for (const n of nodes) viewport.appendChild(n);
    }
  }

  // ============================================================================
  // 7. APPLICATION BOOTSTRAP (掛載至主腳本 hvER.user.js)
  // ============================================================================

  let attached = false;
  let controller = null;
  let retryTimer = null;

  const attachToMain = () => {
    if (attached) return;
    const uw = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const bridge = uw.__hvER;
    if (!bridge || typeof bridge.registerTab !== 'function') return;

    attached = true;
    if (retryTimer !== null) {
      clearInterval(retryTimer);
      retryTimer = null;
    }
    controller = new TelegramRiddleController(bridge);
    bridge.registerTab({
      id: TAB_ID,
      iconSvg: TELEGRAM_ICON_SVG,
      label: t('nav.telegram'),
      render: (viewport, ctx) => controller.renderTab(viewport, ctx),
    });
    controller._syncNavBadge();

    window.addEventListener('beforeunload', () => {
      if (controller) controller.destroy();
    });
  };

  attachToMain();
  if (!attached) {
    document.addEventListener('hvER:ready', attachToMain, { once: true });
    // 備援輪詢（防止事件已觸發但 unsafeWindow 尚未同步的邊界情況）
    let retries = 0;
    retryTimer = setInterval(() => {
      attachToMain();
      retries += 1;
      if (attached || retries >= 20) {
        clearInterval(retryTimer);
        retryTimer = null;
      }
    }, 300);
  }
})();
