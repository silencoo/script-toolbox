"use strict";

const messages = {
  en: {
    discard: "Discard", show: "Show value", hide: "Hide value", caps: "Caps Lock is on.",
    required: "Enter a value.", badName: "Enter a name without slashes.", badUrl: "Enter an HTTP or HTTPS URL.",
    day: "Switch to light mode", night: "Switch to dark mode",
    choose: "Use {name} for automatic updates", invalidInterval: "Use 1m to 30d, for example 6h.",

    accessToken: "Access token", logIn: "Log in", logOut: "Log out", loggingIn: "Logging in…",
    subscriptions: "Subscriptions", settings: "Settings", checkingService: "Checking Mihomo…",
    running: "Mihomo running", stopped: "Mihomo offline", unknownService: "Mihomo unavailable",
    refresh: "Refresh", retry: "Retry", addSubscription: "Add subscription",
    editSubscription: "Edit subscription", loadingSubscriptions: "Loading subscriptions…",
    noSubscriptions: "No subscriptions yet",
    automaticUpdates: "Automatic updates", change: "Edit schedule", recentResults: "Recent activity", noResults: "No updates yet.",
    enableAutomatic: "Enable automatic updates", updateInterval: "Update interval", saveSchedule: "Save schedule",
    intervalHelp: "For example: 30m, 6h, or 1d. Between 1 minute and 30 days.", appearance: "Appearance",
    theme: "Theme", system: "System", light: "Light", dark: "Dark", language: "Language", session: "Session",
    close: "Close", name: "Name", subscriptionUrl: "Subscription URL",
    urlHelp: "Use a URL that returns a complete Clash/Mihomo YAML configuration.",
    editUrlHelp: "Leave blank to keep the saved URL, or enter a replacement.",
    downloadOptions: "Download options", userAgent: "User-Agent", downloadProxy: "Download proxy (optional)",
    removeDownloadProxy: "Remove saved download proxy", cancel: "Cancel", saveOnly: "Save only", saveAndApply: "Save & apply",
    deleteSubscription: "Delete subscription", delete: "Delete", apply: "Apply", validate: "Validate",
    editNamed: "Edit {name}",
    removeDescription: "Delete “{name}” from subscriptions? The running Mihomo configuration stays in place.",
    neverUpdated: "Not applied yet", lastUpdated: "Last applied {date}", noRecord: "Not checked", validated: "Validation passed",
    updated: "Updated", unchanged: "Already up to date", failed: "Failed", restored: "Restored", rolledBack: "Failed · rolled back",
    every: "Every {interval}", disabled: "Disabled", autoSource: "Selected: {name}", noSelected: "No subscription selected.",
    nextUpdate: "Next update: {date}", selectionHelp: "Updates apply to “{name}”.", selectionNeeded: "Select a subscription before enabling automatic updates.",
    applying: "Updating “{name}”…", validating: "Validating “{name}”…", applied: "Update completed for “{name}”.",
    validationPassed: "Validation passed for “{name}”.", operationFailed: "Could not complete the operation for “{name}”.",
    saved: "Subscription saved.", removed: "Subscription deleted.", selectionSaved: "Selected for automatic updates.",
    scheduleSaved: "Update schedule saved.", networkError: "Cannot reach the console. Check the connection and try again.",
    expired: "Your session has expired. Log in again.", savePending: "Saving…", requestFailed: "The request failed. Try again.",
  },
  zh: {
    discard: "放弃更改", show: "显示内容", hide: "隐藏内容", caps: "大写锁定已开启。",
    required: "请填写此项。", badName: "名称不能包含斜杠。", badUrl: "请输入 HTTP 或 HTTPS 地址。",
    day: "切换到浅色模式", night: "切换到深色模式",
    choose: "使用“{name}”自动更新", invalidInterval: "请输入 1m 至 30d 的时间间隔，例如 6h。",

    accessToken: "访问令牌", logIn: "登录", logOut: "退出登录", loggingIn: "正在登录…",
    subscriptions: "订阅", settings: "设置", checkingService: "正在检查 Mihomo…",
    running: "Mihomo 运行中", stopped: "Mihomo 未运行", unknownService: "Mihomo 状态不可用",
    refresh: "刷新", retry: "重试", addSubscription: "添加订阅",
    editSubscription: "编辑订阅", loadingSubscriptions: "正在加载订阅…",
    noSubscriptions: "暂无订阅",
    automaticUpdates: "自动更新", change: "修改计划", recentResults: "最近结果", noResults: "暂无更新记录。",
    enableAutomatic: "启用自动更新", updateInterval: "更新间隔", saveSchedule: "保存计划",
    intervalHelp: "例如：30m、6h 或 1d。支持 1 分钟至 30 天。", appearance: "外观",
    theme: "主题", system: "跟随系统", light: "浅色", dark: "深色", language: "语言", session: "会话",
    close: "关闭", name: "名称", subscriptionUrl: "订阅地址",
    urlHelp: "请使用返回完整 Clash/Mihomo YAML 配置的订阅地址。", editUrlHelp: "留空保留已保存的地址，或输入新地址替换。",
    downloadOptions: "下载选项", userAgent: "User-Agent", downloadProxy: "下载代理（可选）",
    removeDownloadProxy: "移除已保存的下载代理", cancel: "取消", saveOnly: "仅保存", saveAndApply: "保存并应用",
    deleteSubscription: "删除订阅", delete: "删除", apply: "应用", validate: "校验",
    editNamed: "编辑 {name}",
    removeDescription: "从订阅列表删除“{name}”？正在运行的 Mihomo 配置仍会保留。",
    neverUpdated: "尚未应用", lastUpdated: "上次应用 {date}", noRecord: "尚未检查", validated: "校验通过",
    updated: "更新成功", unchanged: "已是最新", failed: "失败", restored: "已恢复", rolledBack: "失败 · 已回滚",
    every: "每 {interval}", disabled: "已停用", autoSource: "当前订阅：{name}", noSelected: "尚未选择订阅。",
    nextUpdate: "下次更新：{date}", selectionHelp: "自动更新将应用“{name}”。", selectionNeeded: "启用自动更新前，请先选择一个订阅。",
    applying: "正在更新“{name}”…", validating: "正在校验“{name}”…", applied: "“{name}”更新完成。",
    validationPassed: "“{name}”校验通过。", operationFailed: "“{name}”操作未能完成。",
    saved: "订阅已保存。", removed: "订阅已删除。", selectionSaved: "已选择自动更新订阅。",
    scheduleSaved: "更新计划已保存。", networkError: "无法连接控制台，请检查连接后重试。",
    expired: "会话已过期，请重新登录。", savePending: "正在保存…", requestFailed: "请求失败，请重试。",
  },
};

const $ = (selector) => document.querySelector(selector);
let locale = preference("language", "en");
let theme = preference("theme", "system");
if (!messages[locale]) locale = "en";
if (!["system", "light", "dark"].includes(theme)) theme = "system";
let csrf = null;
let state = null;
let pollTimer;
let fetchController;
let stateVersion = 0;
let renderedSubscriptions = "";
let editing = null;
let removing = null;
let scheduleDirty = false;
let mutationPending = false;
let toastTimer;
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

function preference(key, fallback) {
  try { return localStorage.getItem(`mihomo-console-${key}`) || fallback; } catch { return fallback; }
}
function savePreference(key, value) {
  try { localStorage.setItem(`mihomo-console-${key}`, value); } catch { /* Preferences remain usable in memory. */ }
}
function t(key, values = {}) {
  return (messages[locale][key] || messages.en[key] || key).replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ""));
}
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#i-${name}`);
  svg.append(use);
  return svg;
}
function date(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en", { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit", hourCycle:"h23" }).format(new Date(value));
}
function setError(selector, message) {
  const target = $(selector);
  target.textContent = message || "";
  target.hidden = !message;
}
function pageError(message, actionFailed = false) {
  $("#page-error").dataset.persistent = String(actionFailed);
  $("#retry").hidden = actionFailed;
  $("#dismiss").hidden = !actionFailed;
  $("#page-error-text").textContent = message || "";
  $("#page-error").hidden = !message;
}
function toast(message) {
  clearTimeout(toastTimer);
  if (!$("#operation-notice").hidden) return;
  $("#toast").textContent = message;
  $("#toast").hidden = false;
  toastTimer = setTimeout(() => { $("#toast").hidden = true; }, 5000);
}
$("#toast").addEventListener("pointerenter", () => clearTimeout(toastTimer));
$("#toast").addEventListener("pointerleave", () => {
  toastTimer = setTimeout(() => { $("#toast").hidden = true; }, 5000);
});
function applyTheme() {
  document.documentElement.dataset.theme = theme === "system" ? (systemTheme.matches ? "dark" : "light") : theme;
  $(`#theme input[value="${theme}"]`).checked = true;
  const dark = document.documentElement.dataset.theme === "dark";
  const toggle = $("#switch-theme");
  toggle.setAttribute("aria-label", t(dark ? "day" : "night"));
  toggle.replaceChildren(icon(dark ? "sun" : "moon"));
  toggle.hidden = false;
}
function translate() {
  document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
  document.querySelectorAll("[data-i18n-label]").forEach((node) => { node.setAttribute("aria-label", t(node.dataset.i18nLabel)); });
  $(`#language input[value="${locale}"]`).checked = true;
  applyTheme();
  for (const eye of document.querySelectorAll(".secret button")) {
    eye.setAttribute("aria-label", t(eye.getAttribute("aria-pressed") === "true" ? "hide" : "show"));
  }
  if (state) { renderedSubscriptions = ""; render(); }
}

async function api(path, data, options = {}) {
  let response;
  try {
    response = await fetch(`/api/${path}`, {
      method: data === undefined ? "GET" : "POST", credentials: "same-origin", cache: "no-store",
      headers: data === undefined ? {} : { "Content-Type": "application/json", "X-CSRF-Token": csrf || "" },
      body: data === undefined ? undefined : JSON.stringify(data), signal: options.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(t("networkError"));
  }
  let result;
  try { result = await response.json(); } catch { throw new Error(t("requestFailed")); }
  if (!response.ok) {
    const error = new Error(result.error || t("requestFailed"));
    error.status = response.status;
    if (response.status === 401 && !["login", "session"].includes(path)) showLogin(t("expired"));
    throw error;
  }
  return result;
}

function showLogin(message = "") {
  csrf = null;
  state = null;
  scheduleDirty = false;
  clearTimeout(pollTimer);
  fetchController?.abort();
  stateVersion += 1;
  renderedSubscriptions = historyKey = "";
  lastJob = null;
  resetFields($("#login-form"));
  document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
  $("#subscription-form").reset();
  resetFields($("#schedule-form"));
  setError("#schedule-error", "");
  $("#subscription-list").replaceChildren();
  $("#history-list").replaceChildren();
  $("#toast").hidden = true;
  $("#operation-notice").hidden = true;
  document.body.prepend($("#switch-theme"));
  $("#app-view").hidden = true;
  $("#login-view").hidden = false;
  $("#access-token").value = "";
  $("#access-token").setAttribute("aria-invalid", message ? "true" : "false");
  setError("#login-error", message);
  $("#access-token").focus();
}
function showApp() {
  $("#login-view").hidden = true;
  $("#settings").before($("#switch-theme"));
  $("#app-view").hidden = false;
  $("#settings").disabled = true;
  for (const el of ["#add-subscription", "#count", ".schedule-summary", ".recent-activity"]) $(el).hidden = true;
  $("#service-state").classList.remove("running");
  $("#service-state span:last-child").textContent = t("checkingService");
  pageError("");
  $("#access-token").value = "";
  $("#loading").hidden = false;
  $("#empty").hidden = true;
  showPage("subscriptions");
  refresh();
}
function showPage(page, focus = false) {
  const settings = page === "settings";
  $("#subscriptions-panel").hidden = settings;
  $("#settings-panel").hidden = !settings;
  $("#settings").hidden = settings;
  if (focus) $(settings ? "#back" : "#settings").focus();
}
function busy() { return mutationPending || Boolean(state?.jobs.some((job) => job.status === "running")); }

async function refresh() {
  if (!csrf) return;
  clearTimeout(pollTimer);
  fetchController?.abort();
  fetchController = new AbortController();
  const version = ++stateVersion;
  $("#refresh").setAttribute("aria-busy", "true");
  try {
    const next = await api("state", undefined, { signal: fetchController.signal });
    if (version !== stateVersion || !csrf) return;
    state = next;
    $("#loading").hidden = true;
    if ($("#page-error").dataset.persistent !== "true") pageError("");
    render();
  } catch (error) {
    if (error.name !== "AbortError" && csrf && version === stateVersion) {
      $("#loading").hidden = true;
      pageError(error.message);
    }
  } finally {
    if (version === stateVersion) $("#refresh").removeAttribute("aria-busy");
    if (csrf && version === stateVersion) pollTimer = setTimeout(refresh, busy() ? 1500 : 15000);
  }
}

function actionButton(label, action, className = "button", iconName) {
  const button = element("button", className);
  button.type = "button";
  if (iconName) button.append(icon(iconName));
  if (label) button.append(element("span", "", label));
  button.disabled = busy();
  button.addEventListener("click", action);
  return button;
}

function renderSubscriptions() {
  const signature = JSON.stringify([state.subscriptions, locale]);
  if (signature === renderedSubscriptions) {
    for (const control of document.querySelectorAll("#subscription-list button, #subscription-list input")) {
      control.disabled = busy();
    }
    return;
  }

  renderedSubscriptions = signature;
  const count = state.subscriptions.length;
  $("#empty").hidden = count > 0;
  $("#count").textContent = count;
  $("#count").hidden = $("#add-subscription").hidden = $(".schedule-summary").hidden = !count;
  const list = $("#subscription-list");
  const focused = document.activeElement;
  const row = focused.closest(".subscription-card");
  const index = row ? [...row.querySelectorAll("input,button")].indexOf(focused) : -1;
  const previousName = row?.querySelector(".subscription-name").textContent;
  const cards = state.subscriptions.map((subscription) => {
    const { name, selected, last_success, last_result, last_error } = subscription;
    const card = element("article", selected ? "subscription-card selected" : "subscription-card");
    const identity = element("label", "subscription-identity");
    const radio = element("input");
    radio.type = "radio";
    radio.name = "source";
    radio.checked = selected;
    radio.disabled = busy();
    radio.setAttribute("aria-label", t("choose", { name }));
    radio.addEventListener("change", async () => {
      await perform(name, "select");
      const controls = document.querySelectorAll(".subscription-identity input");
      controls.forEach((control, i) => {
        control.checked = state.subscriptions[i].selected;
        if (state.subscriptions[i].name === name && document.activeElement === document.body) {
          control.focus({preventScroll:true});
        }
      });
    });
    const title = element("span");
    title.append(element("strong", "subscription-name", name), element("span", "subscription-source", subscription.source));
    identity.append(radio, title);
    const result = element("div", "subscription-result");
    result.append(element("strong", last_result === "failed" ? "failed" : "", t(last_result === "no-record" ? "noRecord" : last_result)),
      element("span", "", last_success ? t("lastUpdated", { date: date(last_success) }) : t("neverUpdated")));
    const actions = element("div", "subscription-actions");
    const edit = actionButton("", () => openSubscription(subscription), "icon-button", "edit");
    edit.setAttribute("aria-label", t("editNamed", { name }));
    const remove = actionButton("", () => openRemove(subscription), "icon-button delete-action", "trash");
    remove.setAttribute("aria-label", t("deleteSubscription") + " · " + name);
    actions.append(actionButton(t("apply"), () => perform(name, "update"), "button apply-button"),
      actionButton(t("validate"), () => perform(name, "validate")), edit, remove);
    card.append(identity, result, actions);
    if (last_error) card.append(element("p", "subscription-error", last_error));
    return card;
  });
  list.replaceChildren(...cards);
  if (index >= 0) {
    const current = cards.find(card => card.querySelector(".subscription-name").textContent === previousName);
    const target = current?.querySelectorAll("input,button")[index];
    if (target && !target.disabled) target.focus({preventScroll:true});
    else $("#refresh").focus({preventScroll:true});
  }
}

let historyKey = "";
function renderHistory() {
  const key = JSON.stringify([locale, state.history, state.subscriptions.length]);
  if (historyKey === key) return;
  historyKey = key;
  $(".recent-activity").hidden = !state.history.length && !state.subscriptions.length;
  $("#no-history").hidden = state.history.length > 0;
  const list = $("#history-list");
  list.replaceChildren();
  let previous;
  for (const entry of state.history) {
    const when = new Date(entry.finished_at);
    const valid = entry.finished_at && !isNaN(when);
    const day = valid ? when.toLocaleDateString(locale, {dateStyle:"medium"}) : "—";
    if (day !== previous) list.append(element("li", "history-day", day));
    previous = day;
    const row = element("li");
    const details = element("details");
    const line = element("summary");
    const time = valid ? when.toLocaleTimeString(locale, {hourCycle:"h23"}) : "—";
    line.append(element("time", "", time),
      element("span", entry.status === "failed" ? "failed" : "", t(entry.rolled_back ? "rolledBack" : entry.status)),
      element("span", "history-name", entry.name),
      element("span", "duration", entry.duration_seconds == null ? "—" : entry.duration_seconds + " s"));
    details.append(line, element("p", "", entry.error || [entry.name, date(entry.finished_at), entry.duration_seconds != null ? entry.duration_seconds + " s" : ""].filter(Boolean).join(" · ")));
    row.append(details);
    list.append(row);
  }
}

let lastJob;
function renderJob(job) {
  const notice = $("#operation-notice");
  const running = job?.status === "running";
  notice.hidden = !running;
  if (running) {
    $("#toast").hidden = true;
    if (lastJob !== job.id) notice.textContent = t(job.action === "validate" ? "validating" : "applying", { name: job.name });
  } else if (job && lastJob === job.id) {
    if (job.status === "failed") pageError(t("operationFailed", {name:job.name}) + " " + (job.error || ""), true);
    else toast(t(job.action === "validate" ? "validationPassed" : "applied", {name:job.name}));
  }
  lastJob = running ? job.id : null;
}

function render() {
  const running = state.service === "active";
  $("#service-state").classList.toggle("running", running);
  $("#service-state span:last-child").textContent = t(running ? "running" : state.service === "unknown" ? "unknownService" : "stopped");
  renderSubscriptions();
  $("#settings").disabled = false;
  $("#add-subscription").disabled = busy();
  $("#empty-add").disabled = busy();
  $("#schedule-form button[type=submit]").disabled = busy();
  $("#schedule-summary").textContent = t(state.schedule.enabled ? "every" : "disabled", { interval: state.schedule.interval });
  $("#schedule-source").textContent = state.active ? t("autoSource", { name: state.active }) : t("noSelected");
  const next = state.schedule.next_update;
  $("#schedule-next").textContent = state.schedule.enabled && next
    ? t("nextUpdate", {date: isNaN(Date.parse(next)) ? next : date(next)}) : "";
  $("#schedule-selected").textContent = state.active ? t("selectionHelp", { name: state.active }) : t("selectionNeeded");
  $(".save-bar").hidden = !scheduleDirty;
  if (!scheduleDirty) {
    $("#schedule-enabled").checked = state.schedule.enabled;
    $("#schedule-interval").value = state.schedule.interval;
  }
  renderJob(state.jobs[0]);
  renderHistory();
}

async function perform(name, action) {
  if (busy()) return;
  mutationPending = true;
  if (state) render();
  try {
    const result = await api("subscriptions/action", { name, action });
    if (result.job && state) { state.jobs.unshift(result.job); renderJob(result.job); }
    if (action === "select") toast(t("selectionSaved"));
    if (action === "remove") toast(t("removed"));
  } catch (error) { if (csrf) pageError(error.message, true); }
  finally { mutationPending = false; if (csrf) await refresh(); }
}

function openSubscription(subscription = null) {
  if (busy()) return;
  editing = subscription;
  const form = $("#subscription-form");
  form.reset();
  resetFields(form);
  setError("#subscription-error", "");
  $("#subscription-dialog-title").textContent = t(subscription ? "editSubscription" : "addSubscription");
  $("#subscription-name").value = subscription?.name || "";
  $("#subscription-name").readOnly = Boolean(subscription);
  $("#subscription-url").required = !subscription;
  $("#url-help").textContent = t(subscription ? "editUrlHelp" : "urlHelp");
  $("#user-agent").value = subscription?.user_agent || "clash.meta";
  $("#clear-proxy-field").hidden = !subscription?.has_download_proxy;
  $("#subscription-dialog details").open = false;
  $("#subscription-dialog").showModal();
  $(subscription ? "#subscription-url" : "#subscription-name").focus();
}
function openRemove(subscription) {
  removing = subscription;
  setError("#remove-error", "");
  $("#remove-description").textContent = t("removeDescription", { name: subscription.name });
  $("#remove-dialog").showModal();
  $("#remove-dialog .button.dialog-close").focus();
}
function pendingForm(form, pending) {
  form.dataset.pending = String(pending);
  form.querySelectorAll("button, input").forEach((control) => { control.disabled = pending; });
}

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (form.dataset.pending === "true") return;
  pendingForm(form, true);
  $("#login-form .primary").textContent = t("loggingIn");
  setError("#login-error", "");
  try {
    const result = await api("login", { token: $("#access-token").value });
    csrf = result.csrf;
    showApp();
  } catch (error) {
    setError("#login-error", error.message);
    $("#access-token").setAttribute("aria-invalid", "true");
  } finally {
    pendingForm(form, false);
    $("#login-form .primary").textContent = t("logIn");
    if (!csrf) $("#access-token").focus();
  }
});
$("#subscription-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (form.dataset.pending === "true" || busy()) return;
  const data = { name: $("#subscription-name").value.trim(), editing: Boolean(editing), user_agent: $("#user-agent").value.trim() || "clash.meta" };
  const url = $("#subscription-url").value.trim();
  const proxy = $("#download-proxy").value.trim();
  if (url || !editing) data.url = url;
  if (proxy || !editing || $("#clear-proxy").checked) data.download_proxy = proxy;
  const apply = event.submitter?.value !== "only";
  pendingForm(form, true);
  mutationPending = true;
  setError("#subscription-error", "");
  let saved = false;
  try {
    await api("subscriptions", data);
    saved = true;
    $("#subscription-dialog").close();
    form.reset();
    toast(t("saved"));
    if (apply) {
      const result = await api("subscriptions/action", { name: data.name, action: "update" });
      if (state) { state.jobs.unshift(result.job); renderJob(result.job); }
    }
  } catch (error) {
    if (csrf) { if (saved) pageError(error.message, true); else setError("#subscription-error", error.message); }
  } finally {
    pendingForm(form, false);
    mutationPending = false;
    if (csrf) await refresh();
  }
});
$("#remove-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (form.dataset.pending === "true" || busy()) return;
  pendingForm(form, true);
  mutationPending = true;
  try {
    await api("subscriptions/action", { name: removing.name, action: "remove" });
    $("#remove-dialog").close();
    toast(t("removed"));
  } catch (error) { if (csrf) setError("#remove-error", error.message); }
  finally { pendingForm(form, false); mutationPending = false; if (csrf) await refresh(); }
});
function scheduleChanged() {
  scheduleDirty = $("#schedule-enabled").checked !== state.schedule.enabled ||
    $("#schedule-interval").value !== state.schedule.interval;
  $(".save-bar").hidden = !scheduleDirty;
}
$("#schedule-form").addEventListener("input", scheduleChanged);
$("#discard").addEventListener("click", () => {
  scheduleDirty = false;
  resetFields($("#schedule-form"));
  setError("#schedule-error", "");
  render();
});
$("#schedule-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy()) return;
  if (!scheduleDirty) return;
  pendingForm(event.currentTarget, true);
  mutationPending = true;
  setError("#schedule-error", "");
  try {
    await api("schedule", { interval: $("#schedule-interval").value.trim(), enabled: $("#schedule-enabled").checked });
    scheduleDirty = false;
    toast(t("scheduleSaved"));
  } catch (error) { if (csrf) setError("#schedule-error", error.message); }
  finally { mutationPending = false; pendingForm($("#schedule-form"), false); if (csrf) await refresh(); }
});

$("#add-subscription").addEventListener("click", () => openSubscription());
$("#empty-add").addEventListener("click", () => openSubscription());
$("#dismiss").addEventListener("click", () => pageError(""));
$("#settings").addEventListener("click", () => showPage("settings", true));
$("#back").addEventListener("click", () => showPage("subscriptions", true));
$("#refresh").addEventListener("click", refresh);
$("#retry").addEventListener("click", refresh);
$("#change-schedule").addEventListener("click", () => { showPage("settings"); $("#schedule-interval").focus(); });
document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("cancel", (event) => { if (dialog.querySelector("form").dataset.pending === "true") event.preventDefault(); });
  dialog.addEventListener("close", () => {
    if (dialog.id === "subscription-dialog") {
      $("#subscription-url").value = "";
      $("#download-proxy").value = "";
    }
  });
});
$("#switch-theme").addEventListener("click", () => {
  theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  savePreference("theme", theme);
  applyTheme();
});
$("#theme").addEventListener("change", (event) => { theme = event.target.value; savePreference("theme", theme); applyTheme(); });
systemTheme.addEventListener("change", applyTheme);
$("#language").addEventListener("change", (event) => { locale = event.target.value; savePreference("language", locale); translate(); });
$("#logout").addEventListener("click", async () => {
  const button = $("#logout");
  button.disabled = true;
  try { await api("logout", {}); scheduleDirty = false; showLogin(); }
  catch (error) { if (csrf) pageError(error.message, true); }
  finally { button.disabled = false; }
});
function validateField(field) {
  const value = field.value.trim();
  let error = field.required && !value ? "required" : "";
  if (field.id === "subscription-name" && value.includes("/")) error = "badName";
  if (["subscription-url", "download-proxy"].includes(field.id) && value) {
    if (!/^https?:\/\/\S+$/i.test(value) || !URL.canParse(value)) error = "badUrl";
  }
  if (field.id === "schedule-interval") {
    const match = /^([1-9]\d{0,7})([mhd])$/.exec(value.toLowerCase());
    if (!match || Number(match[1]) * {m:1,h:60,d:1440}[match[2]] > 43200) error = "invalidInterval";
  }
  field.setAttribute("aria-invalid", String(Boolean(error)));
  setError("#" + field.id + "-error", error ? t(error) : "");
  return !error;
}
function resetFields(form) {
  for (const field of form.querySelectorAll("[data-validate]")) {
    field.removeAttribute("aria-invalid");
    setError("#" + field.id + "-error", "");
  }
  for (const secret of form.querySelectorAll(".secret")) {
    secret.querySelector("input").type = "password";
    const eye = secret.querySelector("button");
    eye.setAttribute("aria-pressed", "false");
    eye.setAttribute("aria-label", t("show"));
  }
}
function addReveal(field) {
  const wrap = element("div", "secret");
  field.before(wrap);
  const eye = element("button", "icon-button");
  eye.type = "button";
  eye.setAttribute("aria-label", t("show"));
  eye.setAttribute("aria-pressed", "false");
  eye.append(icon("eye"));
  eye.addEventListener("click", () => {
    const reveal = field.type === "password";
    field.type = reveal ? "text" : "password";
    eye.setAttribute("aria-pressed", String(reveal));
    eye.setAttribute("aria-label", t(reveal ? "hide" : "show"));
  });
  wrap.append(field, eye);
}
for (const field of document.querySelectorAll('input[type="text"],input[type="password"]')) {
  const error = element("p", "field-error");
  error.id = field.id + "-error";
  error.setAttribute("role", "alert");
  error.hidden = true;
  field.dataset.validate = "";
  field.setAttribute("aria-describedby", [field.getAttribute("aria-describedby"), error.id].filter(Boolean).join(" "));
  field.after(error);
  if (field.type === "password") addReveal(field);
  field.addEventListener("blur", () => { if (!field.disabled) validateField(field); });
  field.addEventListener("input", () => {
    if (field.id === "access-token") setError("#login-error", "");
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
  });
}
const caps = element("p", "field-help");
caps.hidden = true;
$("#access-token").closest(".secret").after(caps);
$("#access-token").addEventListener("keyup", event => {
  caps.textContent = t("caps");
  caps.hidden = !event.getModifierState("CapsLock");
});
$("#access-token").addEventListener("blur", () => { caps.hidden = true; });
document.addEventListener("submit", event => {
  const invalid = [...event.target.querySelectorAll("[data-validate]")].filter(field => !validateField(field));
  if (!invalid.length) return;
  event.preventDefault();
  event.stopPropagation();
  const field = invalid[0];
  if (field.closest("details")) field.closest("details").open = true;
  field.focus();
}, true);
window.addEventListener("beforeunload", event => {
  if (scheduleDirty || busy()) {
    event.preventDefault();
    event.returnValue = "";
  }
});

// A manual top-layer hint also works inside modal dialogs.
const hint = $("#hint");
let hintTimer, hintOwner, warmUntil = 0;
function hideHint() {
  clearTimeout(hintTimer);
  if (hint.matches(":popover-open")) {
    hint.hidePopover();
    warmUntil = performance.now() + 400;
  }
  hintOwner = null;
}
function requestHint(event) {
  if (event.type === "pointerover" && event.pointerType === "touch") return;
  const target = event.target.closest(".icon-button, #add-subscription, .subscription-identity, .subscription-source, .subscription-name");
  if (!target || target.disabled || target === hintOwner) return;
  if (event.type === "focusin" && !event.target.matches(":focus-visible")) return;
  if (target.id === "add-subscription" && !matchMedia("(max-width:540px)").matches) return;
  hideHint();
  const clipped = target.scrollWidth > target.clientWidth;
  const label = target.getAttribute("aria-label") || target.closest("label")?.querySelector("input")?.getAttribute("aria-label");
  hintOwner = target;
  hintTimer = setTimeout(() => {
    if (!target.isConnected || !target.getClientRects().length) return;
    hint.textContent = clipped && !target.matches("button") ? target.textContent : label || target.textContent;
    (target.closest("dialog") || document.body).append(hint);
    hint.showPopover();
    const r = target.getBoundingClientRect();
    const x = r.left + (r.width - hint.offsetWidth) / 2;
    hint.style.left = Math.max(8, Math.min(x, innerWidth - hint.offsetWidth - 12)) + "px";
    hint.style.top = (r.bottom + hint.offsetHeight + 16 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - hint.offsetHeight - 8)) + "px";
  }, event.type === "focusin" || performance.now() < warmUntil ? 0 : 500);
}
document.addEventListener("pointerover", requestHint);
document.addEventListener("focusin", requestHint);
document.addEventListener("pointerout", event => {
  if (hintOwner && !hintOwner.contains(event.relatedTarget)) hideHint();
});
for (const event of ["focusout","pointerdown","scroll","resize","keydown","close"]) window.addEventListener(event, hideHint, true);

document.addEventListener("visibilitychange", hideHint);
window.addEventListener("pageshow", (event) => { if (event.persisted) location.reload(); });
translate();
(async () => {
  try { const result = await api("session"); csrf = result.csrf; showApp(); }
  catch (error) { showLogin(error.status === 401 ? "" : error.message); }
})();
