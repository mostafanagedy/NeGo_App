// Every user-facing string lives here, in both languages. A screen should
// never carry its own English text: if a string is missing from this file it
// stays untranslated, which is exactly what we want to notice.

export type Locale = "en" | "ar";

export const LOCALES: { code: Locale; label: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
];

const en = {
  "common.loading": "Loading…",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.search": "Search",
  "common.back": "Back",
  "common.retry": "Try again",
  "common.somethingWrong": "Something went wrong on our side. Please try again.",
  "common.tryAgainMoment": "That did not work. Please try again in a moment.",

  "nav.home": "Home",
  "nav.feed": "Feed",
  "nav.friends": "Friends",
  "nav.messages": "Messages",
  "nav.alerts": "Alerts",
  "nav.notifications": "Notifications",
  "nav.settings": "Settings",
  "nav.marketplace": "Marketplace",
  "nav.groups": "Groups",
  "nav.events": "Events",
  "nav.gaming": "Gaming",
  "nav.saved": "Saved Posts",
  "nav.me": "Me",

  "auth.welcomeBack": "Welcome Back",
  "auth.signInSubtitle": "Sign in to continue to your social feed",
  "auth.email": "Email Address",
  "auth.password": "Password",
  "auth.signIn": "Sign In",
  "auth.signingIn": "Signing in…",
  "auth.serverStarting": "Server is starting… this can take a minute",
  "auth.showPassword": "Show password",
  "auth.hidePassword": "Hide password",
  "auth.noAccount": "Don't have an account?",
  "auth.createOne": "Create One",
  "auth.badCredentials": "That email and password don't match. Please try again.",

  "register.title": "Create Account",
  "register.subtitle": "Join NeGo and start sharing",
  "register.firstName": "First Name",
  "register.lastName": "Last Name",
  "register.username": "Username",
  "register.confirmPassword": "Confirm Password",
  "register.submit": "Create Account",
  "register.submitting": "Creating account…",
  "register.haveAccount": "Already have an account?",
  "register.signIn": "Sign In",
  "register.passwordMismatch": "Those passwords don't match.",
  "register.shortPassword": "Use at least 6 characters for your password.",

  "settings.title": "Settings",
  "settings.subtitle": "Control your account, privacy, and notifications.",
  "settings.account": "Account",
  "settings.accountDesc": "Manage your personal details and profile information",
  "settings.password": "Password & security",
  "settings.passwordDesc": "Update your password and security preferences",
  "settings.notifications": "Notifications",
  "settings.push": "Push notifications",
  "settings.pushDesc": "Get notified about activity on NeGo.",
  "settings.emailUpdates": "Email updates",
  "settings.emailUpdatesDesc": "Receive weekly news and highlights.",
  "settings.privacy": "Privacy",
  "settings.privateProfile": "Private profile",
  "settings.privateProfileDesc": "Only your friends can see your posts and profile.",
  "settings.appearance": "Appearance",
  "settings.appearanceDesc": "Use the theme control in the header to switch between light and dark mode.",
  "settings.language": "Language",
  "settings.languageDesc": "The language the app speaks, and the direction it reads.",
  "settings.languageDevice": "Following your device",

  "feed.loading": "Loading your feed…",
  "feed.empty": "Nothing here yet. Say hello to start the feed.",
  "feed.composerPlaceholder": "What's on your mind?",
  "feed.composerPlaceholderName": "What's on your mind, {name}?",
  "feed.yourStory": "Your Story",
  "feed.addStory": "Add Story",
  "feed.post": "Post",
  "feed.posting": "Posting…",
  "feed.photo": "Photo",
  "feed.video": "Video",
  "feed.link": "Link",
  "feed.like": "Like",
  "feed.comment": "Comment",
  "feed.share": "Share",
  "feed.save": "Save",
  "feed.saved": "Saved",
  "feed.comments": "Comments",
  "feed.writeComment": "Write a comment…",
  "feed.loadMore": "Load more",

  "profile.notFoundTitle": "No such profile",
  "profile.notFoundBody": "There is no account with that username. The link may be old or mistyped.",
  "profile.backToFeed": "Back to the feed",
} as const;

export type MessageKey = keyof typeof en;

const ar: Record<MessageKey, string> = {
  "common.loading": "جارٍ التحميل…",
  "common.save": "حفظ",
  "common.cancel": "إلغاء",
  "common.delete": "حذف",
  "common.search": "بحث",
  "common.back": "رجوع",
  "common.retry": "حاول مرة أخرى",
  "common.somethingWrong": "حدث خطأ من جهتنا. حاول مرة أخرى.",
  "common.tryAgainMoment": "لم ينجح ذلك. حاول بعد لحظة.",

  "nav.home": "الرئيسية",
  "nav.feed": "المنشورات",
  "nav.friends": "الأصدقاء",
  "nav.messages": "الرسائل",
  "nav.alerts": "التنبيهات",
  "nav.notifications": "الإشعارات",
  "nav.settings": "الإعدادات",
  "nav.marketplace": "السوق",
  "nav.groups": "المجموعات",
  "nav.events": "الفعاليات",
  "nav.gaming": "الألعاب",
  "nav.saved": "المحفوظات",
  "nav.me": "حسابي",

  "auth.welcomeBack": "أهلاً بعودتك",
  "auth.signInSubtitle": "سجّل الدخول للمتابعة إلى منشوراتك",
  "auth.email": "البريد الإلكتروني",
  "auth.password": "كلمة المرور",
  "auth.signIn": "تسجيل الدخول",
  "auth.signingIn": "جارٍ تسجيل الدخول…",
  "auth.serverStarting": "الخادم قيد التشغيل… قد يستغرق دقيقة",
  "auth.showPassword": "إظهار كلمة المرور",
  "auth.hidePassword": "إخفاء كلمة المرور",
  "auth.noAccount": "ليس لديك حساب؟",
  "auth.createOne": "أنشئ حساباً",
  "auth.badCredentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة. حاول مرة أخرى.",

  "register.title": "إنشاء حساب",
  "register.subtitle": "انضم إلى NeGo وابدأ المشاركة",
  "register.firstName": "الاسم الأول",
  "register.lastName": "اسم العائلة",
  "register.username": "اسم المستخدم",
  "register.confirmPassword": "تأكيد كلمة المرور",
  "register.submit": "إنشاء حساب",
  "register.submitting": "جارٍ إنشاء الحساب…",
  "register.haveAccount": "لديك حساب بالفعل؟",
  "register.signIn": "تسجيل الدخول",
  "register.passwordMismatch": "كلمتا المرور غير متطابقتين.",
  "register.shortPassword": "استخدم ٦ أحرف على الأقل لكلمة المرور.",

  "settings.title": "الإعدادات",
  "settings.subtitle": "تحكم في حسابك وخصوصيتك وإشعاراتك.",
  "settings.account": "الحساب",
  "settings.accountDesc": "إدارة بياناتك الشخصية ومعلومات ملفك",
  "settings.password": "كلمة المرور والأمان",
  "settings.passwordDesc": "تحديث كلمة المرور وتفضيلات الأمان",
  "settings.notifications": "الإشعارات",
  "settings.push": "إشعارات الجهاز",
  "settings.pushDesc": "احصل على تنبيه عند وجود نشاط على NeGo.",
  "settings.emailUpdates": "رسائل البريد",
  "settings.emailUpdatesDesc": "استلم الأخبار الأسبوعية وأبرز المستجدات.",
  "settings.privacy": "الخصوصية",
  "settings.privateProfile": "ملف خاص",
  "settings.privateProfileDesc": "أصدقاؤك فقط يرون منشوراتك وملفك.",
  "settings.appearance": "المظهر",
  "settings.appearanceDesc": "استخدم زر المظهر في الأعلى للتبديل بين الفاتح والداكن.",
  "settings.language": "اللغة",
  "settings.languageDesc": "لغة التطبيق واتجاه القراءة.",
  "settings.languageDevice": "يتبع لغة جهازك",

  "feed.loading": "جارٍ تحميل منشوراتك…",
  "feed.empty": "لا يوجد شيء بعد. ابدأ بأول منشور.",
  "feed.composerPlaceholder": "بمَ تفكر؟",
  "feed.composerPlaceholderName": "بمَ تفكر يا {name}؟",
  "feed.yourStory": "قصتك",
  "feed.addStory": "أضف قصة",
  "feed.post": "نشر",
  "feed.posting": "جارٍ النشر…",
  "feed.photo": "صورة",
  "feed.video": "فيديو",
  "feed.link": "رابط",
  "feed.like": "إعجاب",
  "feed.comment": "تعليق",
  "feed.share": "مشاركة",
  "feed.save": "حفظ",
  "feed.saved": "محفوظ",
  "feed.comments": "التعليقات",
  "feed.writeComment": "اكتب تعليقاً…",
  "feed.loadMore": "المزيد",

  "profile.notFoundTitle": "لا يوجد ملف بهذا الاسم",
  "profile.notFoundBody": "لا يوجد حساب باسم المستخدم هذا. قد يكون الرابط قديماً أو به خطأ إملائي.",
  "profile.backToFeed": "العودة إلى المنشورات",
};

export const messages: Record<Locale, Record<MessageKey, string>> = { en, ar };

export const isLocale = (value: string | null | undefined): value is Locale =>
  value === "en" || value === "ar";

export const dirFor = (locale: Locale): "ltr" | "rtl" =>
  locale === "ar" ? "rtl" : "ltr";

export const localeFromDevice = (): Locale => {
  if (typeof navigator === "undefined") return "en";
  const languages = [navigator.language, ...(navigator.languages || [])].filter(Boolean);
  return languages.some((tag) => tag.toLowerCase().startsWith("ar")) ? "ar" : "en";
};

export const translate = (
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string => {
  const table = messages[locale] || messages.en;
  let text = table[key] || messages.en[key] || key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replace(new RegExp(`{${name}}`, "g"), String(value));
    }
  }
  return text;
};
