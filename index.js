require("dotenv").config();

const { Bot, InlineKeyboard } = require("grammy");
const {
  loadStore, ensureUser, getUser, setLanguage, getUserSessions, getStats
} = require("./store");
const {
  languageKeyboard, subscriptionKeyboard, mainKeyboard
} = require("./keyboards");

const token = process.env.TELEGRAM_BOT_TOKEN;
const channel = process.env.OFFICIAL_CHANNEL || "@yahia_rova_bot";

if (!token) {
  console.error("Missing TELEGRAM_BOT_TOKEN. Set it in your private environment.");
  process.exit(1);
}

const bot = new Bot(token);

const copy = {
  ar: {
    welcome: "أهلًا بيك في 𝗥𝗢𝗩𝗔🌠\\nSMART • FAST • POWERFUL\\n\\nاختار اللغة للبدء:",
    subscribe: "🔒 قبل استخدام ROVA، لازم تشترك في قناتنا الرسمية ثم تضغط تحقق من الاشتراك.",
    notMember: "لسه الاشتراك مش ظاهر عندي. اشترك في القناة واضغط تحقق مرة تانية.",
    verified: "✅ تم التحقق من اشتراكك. أهلًا بيك في ROVA!",
    menu: "🌠 القائمة الرئيسية — اختار الخدمة اللي محتاجها:",
    connect: "🔗 ربط واتساب\\n\\nميزة الربط بالكود أو QR هتتضاف في المرحلة التالية. لم يتم إنشاء أي جلسة واتساب حتى الآن.",
    sessions: "📱 جلساتك\\n\\nمفيش جلسات واتساب متسجلة على حسابك حاليًا.",
    status: "📊 حالة الاتصال\\n\\nبوت تيليجرام: يعمل\\nجلسات واتساب: غير مفعّلة في النسخة المبدئية.",
    settings: "⚙️ الإعدادات\\n\\nتقدر تغيّر اللغة من /language.",
    support: "🆘 للدعم الفني، تابع قناة ROVA الرسمية أو تواصل مع المطور.",
    language: "اختار اللغة:"
  },
  en: {
    welcome: "Welcome to 𝗥𝗢𝗩𝗔🌠\\nSMART • FAST • POWERFUL\\n\\nChoose your language:",
    subscribe: "🔒 Subscribe to our official channel, then tap Verify to continue.",
    notMember: "Your subscription is not visible yet. Join the channel and try again.",
    verified: "✅ Subscription verified. Welcome to ROVA!",
    menu: "🌠 Main menu — choose a service:",
    connect: "🔗 WhatsApp linking\\n\\nPairing code and QR support will be added in the next milestone. No WhatsApp session has been created yet.",
    sessions: "📱 Your sessions\\n\\nYou do not have any registered WhatsApp sessions yet.",
    status: "📊 Connection status\\n\\nTelegram bot: running\\nWhatsApp sessions: not enabled in this starter.",
    settings: "⚙️ Settings\\n\\nChange your language with /language.",
    support: "🆘 For support, follow the official ROVA channel or contact the developer.",
    language: "Choose your language:"
  }
};

function langOf(ctx) {
  return getUser(ctx.from.id)?.language || "ar";
}

async function isSubscribed(ctx) {
  try {
    const member = await ctx.api.getChatMember(channel, ctx.from.id);
    return ["creator", "administrator", "member"].includes(member.status)
      || (member.status === "restricted" && member.is_member);
  } catch (error) {
    console.error("Subscription check failed:", error.description || error.message);
    return false;
  }
}

async function showGate(ctx) {
  const lang = langOf(ctx);
  await ctx.reply(copy[lang].subscribe, {
    reply_markup: subscriptionKeyboard(channel)
  });
}

async function showMenu(ctx, prefix = "") {
  const lang = langOf(ctx);
  await ctx.reply(`${prefix}${copy[lang].menu}`, {
    reply_markup: mainKeyboard(lang)
  });
}

bot.command("start", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  await ctx.reply(copy.ar.welcome, { reply_markup: languageKeyboard() });
});

bot.command("help", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  const lang = langOf(ctx);
  if (!(await isSubscribed(ctx))) return showGate(ctx);
  await showMenu(ctx, `${copy[lang].verified}\n\n`);
});

bot.command("language", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  await ctx.reply(copy[langOf(ctx)].language, { reply_markup: languageKeyboard() });
});

bot.command("connect", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  if (!(await isSubscribed(ctx))) return showGate(ctx);
  await ctx.reply(copy[langOf(ctx)].connect);
});

bot.command("sessions", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  if (!(await isSubscribed(ctx))) return showGate(ctx);
  const sessions = getUserSessions(ctx.from.id);
  await ctx.reply(sessions.length ? JSON.stringify(sessions, null, 2) : copy[langOf(ctx)].sessions);
});

bot.command("status", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  if (!(await isSubscribed(ctx))) return showGate(ctx);
  await ctx.reply(copy[langOf(ctx)].status);
});

bot.command("admin", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  if (String(ctx.from.id) !== String(process.env.DEVELOPER_TELEGRAM_ID || "")) {
    return ctx.reply("الأمر ده خاص بالمطور.");
  }
  const stats = getStats();
  await ctx.reply(`ROVA Developer Stats\nUsers: ${stats.users}\nSessions: ${stats.sessions}`);
});

bot.callbackQuery(/^lang:(ar|en)$/, async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  const language = ctx.match[1];
  await setLanguage(ctx.from.id, language);
  await ctx.answerCallbackQuery();
  if (!(await isSubscribed(ctx))) return showGate(ctx);
  await showMenu(ctx, `${copy[language].verified}\n\n`);
});

bot.callbackQuery("subscription:check", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  await ctx.answerCallbackQuery();
  if (!(await isSubscribed(ctx))) {
    return ctx.reply(copy[langOf(ctx)].notMember, {
      reply_markup: subscriptionKeyboard(channel)
    });
  }
  await showMenu(ctx, `${copy[langOf(ctx)].verified}\n\n`);
});

bot.callbackQuery(/^menu:(connect|sessions|status|settings|support)$/, async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  await ctx.answerCallbackQuery();
  if (!(await isSubscribed(ctx))) return showGate(ctx);
  const lang = langOf(ctx);
  const key = ctx.match[1];
  const message = copy[lang][key];
  const back = new InlineKeyboard().text(lang === "en" ? "⬅️ Main menu" : "⬅️ القائمة الرئيسية", "menu:home");
  await ctx.reply(message, { reply_markup: back });
});

bot.callbackQuery("menu:home", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);
  await ctx.answerCallbackQuery();
  if (!(await isSubscribed(ctx))) return showGate(ctx);
  await showMenu(ctx);
});

bot.catch((error) => {
  console.error("ROVA bot error:", error.error);
});

(async () => {
  await loadStore();
  await bot.api.setMyCommands([
    { command: "start", description: "تشغيل ROVA" },
    { command: "help", description: "المساعدة والقائمة الرئيسية" },
    { command: "language", description: "تغيير اللغة" },
    { command: "connect", description: "ربط واتساب" },
    { command: "sessions", description: "جلساتي" },
    { command: "status", description: "حالة الاتصال" },
    { command: "admin", description: "لوحة المطور" }
  ]);
  await bot.start({
    onStart: (info) => console.log(`ROVA is running as @${info.username}`)
  });
})();
