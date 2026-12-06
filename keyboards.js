const { InlineKeyboard } = require("grammy");

function languageKeyboard() {
  return new InlineKeyboard()
    .text("العربية 🇪🇬", "lang:ar")
    .text("English 🇬🇧", "lang:en");
}

function subscriptionKeyboard(channel) {
  return new InlineKeyboard()
    .url("📢 اشترك في قناة ROVA", `https://t.me/${channel.replace(/^@/, "")}`)
    .row()
    .text("✅ تحقق من الاشتراك", "subscription:check");
}

function mainKeyboard(lang = "ar") {
  if (lang === "en") {
    return new InlineKeyboard()
      .text("🔗 Connect WhatsApp", "menu:connect").row()
      .text("📱 My sessions", "menu:sessions")
      .text("📊 Connection status", "menu:status").row()
      .text("⚙️ Settings", "menu:settings")
      .text("🆘 Support", "menu:support");
  }
  return new InlineKeyboard()
    .text("🔗 ربط واتساب", "menu:connect").row()
    .text("📱 جلساتي", "menu:sessions")
    .text("📊 حالة الاتصال", "menu:status").row()
    .text("⚙️ الإعدادات", "menu:settings")
    .text("🆘 الدعم الفني", "menu:support");
}

module.exports = { languageKeyboard, subscriptionKeyboard, mainKeyboard };
