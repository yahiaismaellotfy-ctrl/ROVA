
require("dotenv").config();

const { Bot, InlineKeyboard } = require("grammy");

const {
  loadStore,
  ensureUser,
  getUser,
  setLanguage,
  getUserSessions,
  getStats
} = require("./store");

const {
  languageKeyboard,
  subscriptionKeyboard,
  mainKeyboard
} = require("./keyboards");

const token = process.env.TELEGRAM_BOT_TOKEN;
const channel = process.env.OFFICIAL_CHANNEL || "@yahia_rova_bot";
const developerId = String(process.env.DEVELOPER_TELEGRAM_ID || "");

if (!token) {
  console.error("Missing TELEGRAM_BOT_TOKEN.");
  process.exit(1);
}

if (!developerId) {
  console.warn("Warning: DEVELOPER_TELEGRAM_ID is not configured.");
}

const bot = new Bot(token);

const copy = {
  ar: {
    welcome: `أهلًا بيك في 𝗥𝗢𝗩𝗔🌠
SMART • FAST • POWERFUL

اختار اللغة للبدء:`,
    subscribe: `🔒 أهلًا بيك في ROVA!

لازم تشترك في قناتنا الرسمية الأول، وبعدها اضغط على زر التحقق.`,
    notMember: `❌ الاشتراك مش ظاهر عندي لسه.

اشترك في القناة الرسمية واضغط تحقق مرة تانية.`,
    verified: "✅ تم التحقق من اشتراكك. أهلًا بيك في ROVA!",
    menu: "🌠 القائمة الرئيسية\nاختار الخدمة اللي محتاجها:",
    connect: `🔗 ربط واتساب

ميزة ربط واتساب بالكود أو QR قيد التطوير.

لم يتم إنشاء أي جلسة واتساب حتى الآن.`,
    sessions: "📱 جلساتك",
    noSessions: "مفيش جلسات واتساب متسجلة على حسابك حاليًا.",
    status: `📊 حالة ROVA

🟢 بوت تيليجرام: يعمل
🟡 محرك واتساب: قيد التجهيز
🟡 قاعدة بيانات الجلسات: لم يتم تفعيلها بعد.`,
    settings: `⚙️ إعدادات ROVA

لتغيير اللغة استخدم الأمر:
/language`,
    support: `🆘 الدعم الفني

تابع قناة ROVA الرسمية للحصول على التحديثات والدعم.`,
    language: "اختار اللغة:",
    back: "⬅️ القائمة الرئيسية",
    developerOnly: "⛔ الأمر ده خاص بالمطور.",
    adminTitle: "🌠 لوحة المطور — ROVA",
    error: "حصل خطأ أثناء تنفيذ الطلب. حاول مرة تانية.",
    sessionCount: "عدد جلساتك المسجلة:"
  },

  en: {
    welcome: `Welcome to 𝗥𝗢𝗩𝗔🌠
SMART • FAST • POWERFUL

Choose your language:`,
    subscribe: `🔒 Welcome to ROVA!

Please subscribe to our official channel, then tap Verify.`,
    notMember: "❌ Your subscription is not visible yet. Join the channel and try again.",
    verified: "✅ Subscription verified. Welcome to ROVA!",
    menu: "🌠 Main menu\nChoose a service:",
    connect: `🔗 WhatsApp connection

Pairing code and QR support are under development.

No WhatsApp session has been created yet.`,
    sessions: "📱 Your sessions",
    noSessions: "You do not have any registered WhatsApp sessions yet.",
    status: `📊 ROVA status

🟢 Telegram bot: Running
🟡 WhatsApp engine: Under development
🟡 Session database: Not enabled yet.`,
    settings: `⚙️ ROVA Settings

Change your language with:
/language`,
    support: "🆘 Support\nFollow the official ROVA channel for updates and support.",
    language: "Choose your language:",
    back: "⬅️ Main menu",
    developerOnly: "⛔ This command is for the developer only.",
    adminTitle: "🌠 ROVA Developer Dashboard",
    error: "An error occurred. Please try again.",
    sessionCount: "Your registered sessions:"
  }
};

function langOf(ctx) {
  return getUser(ctx.from.id)?.language || "ar";
}

async function isSubscribed(ctx) {
  try {
    const member = await ctx.api.getChatMember(
      channel,
      ctx.from.id
    );

    return (
      ["creator", "administrator", "member"].includes(member.status) ||
      (member.status === "restricted" && member.is_member === true)
    );
  } catch (error) {
    console.error(
      "Subscription check failed:",
      error.description || error.message
    );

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

async function requireSubscription(ctx) {
  if (!(await isSubscribed(ctx))) {
    await showGate(ctx);
    return false;
  }

  return true;
}

// START
bot.command("start", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  await ctx.reply(copy.ar.welcome, {
    reply_markup: languageKeyboard()
  });
});

// HELP
bot.command("help", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  if (!(await requireSubscription(ctx))) return;

  const lang = langOf(ctx);

  await showMenu(ctx, `${copy[lang].verified}\n\n`);
});

// LANGUAGE
bot.command("language", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  await ctx.reply(copy[langOf(ctx)].language, {
    reply_markup: languageKeyboard()
  });
});

// CONNECT
bot.command("connect", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  if (!(await requireSubscription(ctx))) return;

  await ctx.reply(copy[langOf(ctx)].connect);
});

// SESSIONS
bot.command("sessions", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  if (!(await requireSubscription(ctx))) return;

  const lang = langOf(ctx);
  const sessions = getUserSessions(ctx.from.id);

  if (!sessions.length) {
    return ctx.reply(copy[lang].noSessions);
  }

  await ctx.reply(
    `${copy[lang].sessions}\n\n${copy[lang].sessionCount} ${sessions.length}\n\nسيتم تفعيل تفاصيل الجلسات عند إضافة محرك واتساب.`
  );
});

// STATUS
bot.command("status", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  if (!(await requireSubscription(ctx))) return;

  await ctx.reply(copy[langOf(ctx)].status);
});

// SETTINGS
bot.command("settings", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  if (!(await requireSubscription(ctx))) return;

  await ctx.reply(copy[langOf(ctx)].settings);
});

// SUPPORT
bot.command("support", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  if (!(await requireSubscription(ctx))) return;

  await ctx.reply(copy[langOf(ctx)].support);
});

// DEVELOPER
bot.command("admin", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  if (!developerId || String(ctx.from.id) !== developerId) {
    return ctx.reply(copy.ar.developerOnly);
  }

  const stats = getStats();

  await ctx.reply(
    `${copy.ar.adminTitle}

👥 المستخدمون: ${stats.users}
📱 الجلسات المسجلة: ${stats.sessions}

🟢 بوت تيليجرام يعمل
🟡 محرك واتساب قيد التطوير`
  );
});

// LANGUAGE BUTTONS
bot.callbackQuery(/^lang:(ar|en)$/, async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  const language = ctx.match[1];

  await ctx.answerCallbackQuery();

  await setLanguage(ctx.from.id, language);

  if (!(await isSubscribed(ctx))) {
    return showGate(ctx);
  }

  await showMenu(ctx, `${copy[language].verified}\n\n`);
});

// SUBSCRIPTION CHECK
bot.callbackQuery("subscription:check", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  await ctx.answerCallbackQuery();

  if (!(await isSubscribed(ctx))) {
    const lang = langOf(ctx);

    return ctx.reply(copy[lang].notMember, {
      reply_markup: subscriptionKeyboard(channel)
    });
  }

  const lang = langOf(ctx);

  await showMenu(ctx, `${copy[lang].verified}\n\n`);
});

// MAIN MENU BUTTONS
bot.callbackQuery(
  /^menu:(connect|sessions|status|settings|support)$/,
  async (ctx) => {
    ensureUser(ctx.from.id, ctx.from);

    await ctx.answerCallbackQuery();

    if (!(await requireSubscription(ctx))) return;

    const lang = langOf(ctx);
    const key = ctx.match[1];

    const message = copy[lang][key];

    const back = new InlineKeyboard().text(
      copy[lang].back,
      "menu:home"
    );

    if (key === "sessions") {
      const sessions = getUserSessions(ctx.from.id);

      if (!sessions.length) {
        return ctx.reply(copy[lang].noSessions, {
          reply_markup: back
        });
      }

      return ctx.reply(
        `${copy[lang].sessions}\n\n${copy[lang].sessionCount} ${sessions.length}`,
        { reply_markup: back }
      );
    }

    await ctx.reply(message, {
      reply_markup: back
    });
  }
);

// BACK TO HOME
bot.callbackQuery("menu:home", async (ctx) => {
  ensureUser(ctx.from.id, ctx.from);

  await ctx.answerCallbackQuery();

  if (!(await requireSubscription(ctx))) return;

  await showMenu(ctx);
});

// ERROR HANDLING
bot.catch((error) => {
  console.error("ROVA bot error:", error.error);
});

// START BOT
(async () => {
  try {
    await loadStore();

    await bot.api.setMyCommands([
      { command: "start", description: "تشغيل ROVA" },
      { command: "help", description: "المساعدة والقائمة الرئيسية" },
      { command: "language", description: "تغيير اللغة" },
      { command: "connect", description: "ربط واتساب" },
      { command: "sessions", description: "جلساتي" },
      { command: "status", description: "حالة الاتصال" },
      { command: "settings", description: "الإعدادات" },
      { command: "support", description: "الدعم الفني" },
      { command: "admin", description: "لوحة المطور" }
    ]);

    await bot.start({
      onStart: (info) => {
        console.log(`ROVA is running as @${info.username}`);
      }
    });

  } catch (error) {
    console.error("ROVA startup failed:", error);
    process.exit(1);
  }
})();
