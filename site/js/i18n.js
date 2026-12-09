// Translation layer: picks the page language, holds every interface string in English and
// Simplified Chinese, and fills static HTML marked with data-i18n attributes.
// Load this script first on every page (before site.js and labels.js).
//
// How the language is chosen (in this order):
//   1. The "hl" URL parameter (?hl=zh-Hans or ?hl=en). It is also saved for next time.
//   2. A choice saved earlier in this browser (localStorage).
//   3. English.
// The browser's own language setting is NOT used, so nobody is switched automatically.
//
// In the HTML:
//   data-i18n="key"            replaces the element's text
//   data-i18n-html="key"       replaces the element's HTML (only for our own strings with links or bold text)
//   data-i18n-attr="attr:key"  replaces attributes, for example "content:meta.home.description"
//                              (several: "aria-label:key1; title:key2")
// English text stays in the HTML as well, so pages still read correctly without JavaScript.
// tools/tests/i18n-tests.html checks that the English text below matches the HTML.

// Every string: "en" is English, "zh-Hans" is Simplified Chinese.
// A "note" is for the translation review list only and is never shown on the site.
// "{name}" placeholders are filled in by the scripts.
const SAC_STRINGS = {
  // ---------- Header and footer (every page) ----------
  "site.wordmark": { en: "SacCompass", "zh-Hans": "沙城指南针", note: "Chinese site name chosen by the owner. Also used in page titles, except the 404 title." },
  "site.skipTo": { en: "Skip to main content", "zh-Hans": "跳到主要内容" },
  "site.menu": { en: "Menu", "zh-Hans": "菜单" },
  "site.mainNavigation": { en: "Main navigation", "zh-Hans": "主导航" },
  "site.languageNavigation": { en: "Language", "zh-Hans": "语言" },
  "site.findHelp": { en: "Find help", "zh-Hans": "寻找帮助" },
  "site.visaBulletin": { en: "Visa Bulletin", "zh-Hans": "排期公告板", note: "Owner's chosen name for the Visa Bulletin, used for the page and inside sentences." },
  "site.about": { en: "About", "zh-Hans": "关于我们" },
  "site.home": { en: "Home", "zh-Hans": "首页" },
  "site.footerNavigation": { en: "Footer", "zh-Hans": "页脚导航" },
  "site.disclaimer": {
    en: "SacCompass provides information only, not legal advice. A listing is not an endorsement, and we cannot promise any provider will accept your case. Always confirm details with the provider.",
    "zh-Hans": "沙城指南针仅提供信息，不提供法律建议。收录某家机构不代表我们推荐它，我们也无法保证任何机构会接受您的案件。请务必直接向服务机构核实详情。",
    note: "Legal disclaimer. Please check the meaning is exactly the same."
  },

  // ---------- Page titles and descriptions (browser tab and search results) ----------
  "meta.home.title": { en: "SacCompass | Immigration help in Sacramento", "zh-Hans": "沙城指南针 | 萨克拉门托移民帮助" },
  "meta.home.description": {
    en: "Compare immigration legal help and citizenship services in Sacramento by services, cost, and who they serve.",
    "zh-Hans": "按服务内容、费用和服务对象，比较萨克拉门托的移民法律帮助和入籍服务。"
  },
  "meta.directory.title": { en: "Find help | SacCompass", "zh-Hans": "寻找帮助 | 沙城指南针" },
  "meta.directory.description": {
    en: "Find immigration legal help and citizenship services in Greater Sacramento.",
    "zh-Hans": "在大萨克拉门托地区寻找移民法律帮助和入籍服务。"
  },
  "meta.provider.title": { en: "Provider | SacCompass", "zh-Hans": "服务机构 | 沙城指南针" },
  "meta.provider.description": { en: "Provider information from SacCompass.", "zh-Hans": "沙城指南针提供的服务机构信息。" },
  "meta.visaBulletin.title": { en: "Visa Bulletin | SacCompass", "zh-Hans": "排期公告板 | 沙城指南针" },
  "meta.visaBulletin.description": {
    en: "This month's Visa Bulletin green card dates, explained in plain language, with a priority date check.",
    "zh-Hans": "用通俗易懂的语言解读本月排期公告板上的绿卡排期，并可查询您的优先日期。"
  },
  "meta.about.title": { en: "About | SacCompass", "zh-Hans": "关于我们 | 沙城指南针" },
  "meta.about.description": {
    en: "About SacCompass: a free, independent directory of immigration legal help in Greater Sacramento. How we list providers, privacy, and how to report a problem.",
    "zh-Hans": "关于沙城指南针：大萨克拉门托地区免费、独立的移民法律帮助名录。介绍我们如何收录服务机构、隐私政策以及如何报告问题。"
  },
  "meta.about.shareTitle": { en: "About SacCompass", "zh-Hans": "关于沙城指南针" },
  "meta.about.shareDescription": {
    en: "A free, independent directory of immigration legal help in Greater Sacramento.",
    "zh-Hans": "大萨克拉门托地区免费、独立的移民法律帮助名录。"
  },
  "meta.notFound.title": { en: "Page not found | SacCompass", "zh-Hans": "没有此页面 | SacCompass", note: "Owner's exact wording: keeps the English site name here." },

  // ---------- Types of help (filters, home page, provider rows) ----------
  "service.Citizenship": { en: "Citizenship", "zh-Hans": "入籍", note: "入籍 = naturalization; 公民身份 is the other common wording." },
  "service.Family": { en: "Family and green cards", "zh-Hans": "亲属移民与绿卡" },
  "service.Asylum": { en: "Asylum and refugees", "zh-Hans": "庇护与难民" },
  "service.DACA": { en: "DACA", "zh-Hans": "DACA（童年入境暂缓遣返）", note: "DACA kept in English with the common Chinese explanation." },
  "service.Removal Defense": { en: "Deportation defense", "zh-Hans": "驱逐出境辩护", note: "Also 递解出境辩护 or 驱逐辩护." },
  "service.Humanitarian Relief": { en: "Humanitarian relief", "zh-Hans": "人道主义救济", note: "Also seen as 人道主义救助 or 人道援助." },
  "service.Work Visas": { en: "Work visas", "zh-Hans": "工作签证与职业移民", note: "Covers H-1B, PERM and employment-based green cards. 职业移民 = employment-based immigration." },

  "serviceDescription.Citizenship": { en: "Becoming a U.S. citizen", "zh-Hans": "成为美国公民" },
  "serviceDescription.Family": { en: "Getting permanent residence through a family member", "zh-Hans": "通过家庭成员获得永久居民身份" },
  "serviceDescription.Asylum": { en: "Protection if you are fleeing persecution", "zh-Hans": "如果您为逃避迫害而离开本国，可寻求保护" },
  "serviceDescription.DACA": { en: "First-time and renewal applications", "zh-Hans": "首次申请和续期申请" },
  "serviceDescription.Removal Defense": { en: "Help if you are in deportation proceedings or detained", "zh-Hans": "如果您正面临驱逐出境程序或被拘留，可在此获得帮助" },
  "serviceDescription.Humanitarian Relief": { en: "Other legal protections, such as for some crime victims", "zh-Hans": "其他法律保护，例如针对某些犯罪受害者的保护" },
  "serviceDescription.Work Visas": { en: "Visas and green cards through a job or employer", "zh-Hans": "通过工作或雇主申请签证和绿卡" },

  // Two kinds of listing. Every provider has helpType "legal" or "community" in providers.json.
  "helpType.legal": { en: "Legal help", "zh-Hans": "法律帮助", note: "Tag on immigration legal help listings (lawyers and DOJ-recognized organizations)." },
  "helpType.community": { en: "Community help", "zh-Hans": "社区服务", note: "Tag on groups that help with things like English classes, counseling, housing or health. They do not give immigration legal advice." },

  // Types of community help. Keys match the community tags in providers.json.
  "communityService.Refugee and newcomer support": { en: "Refugee and newcomer support", "zh-Hans": "难民与新移民支持" },
  "communityService.Education": { en: "Education", "zh-Hans": "教育（英语课程、辅导）", note: "Adds the examples in brackets so 教育 is not read as schools or degrees." },
  "communityService.Health": { en: "Health", "zh-Hans": "医疗健康" },
  "communityService.Mental health": { en: "Mental health", "zh-Hans": "心理健康" },
  "communityService.Family and youth": { en: "Family and youth", "zh-Hans": "家庭与青少年" },
  "communityService.Jobs": { en: "Jobs", "zh-Hans": "就业" },
  "communityService.Housing": { en: "Housing", "zh-Hans": "住房" },
  "communityService.Food": { en: "Food", "zh-Hans": "食物" },
  "communityService.Safety and abuse support": {
    en: "Safety and abuse support",
    "zh-Hans": "家暴与性侵支持",
    note: "Chosen over 安全与受虐支持: 受虐 can read oddly (as in 受虐狂), and 家暴 / 性侵 are the words people search for. If a provider later covers other abuse (for example elder abuse), consider 人身安全与受虐待支持."
  },
  "communityService.Referrals": { en: "Referrals", "zh-Hans": "转介服务" },

  "communityServiceDescription.Refugee and newcomer support": { en: "Settling in after arriving in the U.S.", "zh-Hans": "抵达美国后的安顿与适应" },
  "communityServiceDescription.Education": { en: "English classes, tutoring and school help", "zh-Hans": "英语课程、课业辅导和上学方面的帮助" },
  "communityServiceDescription.Health": { en: "Health care and health coverage such as Medi-Cal", "zh-Hans": "医疗服务和医疗保险，例如 Medi-Cal（加州白卡）", note: "Medi-Cal is often called 加州白卡 in Chinese communities." },
  "communityServiceDescription.Mental health": { en: "Counseling and emotional support", "zh-Hans": "心理咨询和情绪支持" },
  "communityServiceDescription.Family and youth": { en: "Programs for children, young people and families", "zh-Hans": "面向儿童、青少年和家庭的项目" },
  "communityServiceDescription.Jobs": { en: "Finding work and job training", "zh-Hans": "找工作和职业培训" },
  "communityServiceDescription.Housing": { en: "Shelter, renting and housing problems", "zh-Hans": "庇护住所、租房和住房问题" },
  "communityServiceDescription.Food": { en: "Food help such as CalFresh", "zh-Hans": "食物援助，例如 CalFresh（加州食物券）", note: "CalFresh is California's food stamp program, often called 食物券 or 粮食券." },
  "communityServiceDescription.Safety and abuse support": { en: "Help for survivors of domestic violence or sexual assault", "zh-Hans": "为家庭暴力或性侵幸存者提供帮助" },
  "communityServiceDescription.Referrals": { en: "Connecting you with other services", "zh-Hans": "帮您联系其他服务机构" },

  "cost.free": { en: "Free", "zh-Hans": "免费" },
  "cost.low_cost": { en: "Low-cost", "zh-Hans": "低收费" },
  "cost.paid": { en: "Paid", "zh-Hans": "收费" },

  "type.NGO": { en: "Nonprofit organization", "zh-Hans": "非营利组织" },
  "type.Law Firm": { en: "Law firm or private practice", "zh-Hans": "律师事务所或私人执业律师", note: "Private practice = 私人执业律师 (a lawyer working on their own)." },

  "county.Sacramento": { en: "Sacramento County", "zh-Hans": "萨克拉门托县", note: "Also written 沙加缅度县 (common in Cantonese-speaking communities)." },
  "county.Placer": { en: "Placer County", "zh-Hans": "Placer County", note: "Kept in English, as asked. Only Sacramento County is translated." },
  "county.Yolo": { en: "Yolo County", "zh-Hans": "Yolo County", note: "Kept in English, as asked." },
  "county.El Dorado": { en: "El Dorado County", "zh-Hans": "El Dorado County", note: "Kept in English, as asked." },
  "county.Sutter": { en: "Sutter County", "zh-Hans": "Sutter County", note: "Kept in English, as asked." },
  "county.Yuba": { en: "Yuba County", "zh-Hans": "Yuba County", note: "Kept in English, as asked." },
  "county.Nevada": { en: "Nevada County", "zh-Hans": "Nevada County", note: "Kept in English, as asked. California's Nevada County, not the state of Nevada." },

  "credential.licensed_attorney": { en: "Licensed attorney", "zh-Hans": "持牌律师" },
  "credential.doj_recognized_org": { en: "DOJ-recognized organization", "zh-Hans": "美国司法部认可的机构", note: "Official name: DOJ Recognized Organization. Also 司法部认可组织." },
  "credential.community": {
    en: "Community organization (does not give immigration legal advice)",
    "zh-Hans": "社区组织（不提供移民法律建议）",
    note: "Says immigration legal advice: Legal Services of Northern California gives civil legal help (housing, benefits) but not immigration help."
  },

  // Language names as stored in providers.json. Names not listed here are shown in English.
  "language.English": { en: "English", "zh-Hans": "英语" },
  "language.Spanish": { en: "Spanish", "zh-Hans": "西班牙语" },
  "language.Vietnamese": { en: "Vietnamese", "zh-Hans": "越南语" },
  "language.Mandarin": { en: "Mandarin", "zh-Hans": "普通话", note: "Also 国语 or 中文（普通话）." },
  "language.Cantonese": { en: "Cantonese", "zh-Hans": "粤语", note: "Also 广东话." },
  "language.Russian": { en: "Russian", "zh-Hans": "俄语" },
  "language.Farsi": { en: "Farsi", "zh-Hans": "波斯语" },
  "language.Arabic": { en: "Arabic", "zh-Hans": "阿拉伯语" },
  "language.Korean": { en: "Korean", "zh-Hans": "韩语" },
  "language.French": { en: "French", "zh-Hans": "法语" },
  "language.Portuguese": { en: "Portuguese", "zh-Hans": "葡萄牙语" },
  "language.Tagalog": { en: "Tagalog", "zh-Hans": "他加禄语" },
  "language.Japanese": { en: "Japanese", "zh-Hans": "日语" },
  "language.Hindi": { en: "Hindi", "zh-Hans": "印地语" },
  "language.Bengali": { en: "Bengali", "zh-Hans": "孟加拉语" },
  "language.Burmese": { en: "Burmese", "zh-Hans": "缅甸语" },
  "language.Somali": { en: "Somali", "zh-Hans": "索马里语" },
  "language.Urdu": { en: "Urdu", "zh-Hans": "乌尔都语" },
  "language.Punjabi": { en: "Punjabi", "zh-Hans": "旁遮普语" },
  "language.Chinese": { en: "Chinese", "zh-Hans": "中文", note: "The provider says only \"Chinese\", not which dialect." },
  "language.Dari": { en: "Dari", "zh-Hans": "达利语" },
  "language.Pashto": { en: "Pashto", "zh-Hans": "普什图语" },
  "language.Ukrainian": { en: "Ukrainian", "zh-Hans": "乌克兰语" },

  // ---------- Review status tags ----------
  "review.reviewedOn": { en: "Reviewed by SacCompass, {date}", "zh-Hans": "沙城指南针已于 {date} 审核", note: "Spaces around the date follow your example. 审核 could also be 核实." },
  "review.reviewed": { en: "Reviewed by SacCompass", "zh-Hans": "已由沙城指南针审核" },
  "review.unreviewed": { en: "Unreviewed", "zh-Hans": "未审核" },
  "review.unreviewedNote": { en: "Details not yet checked. Confirm with the provider.", "zh-Hans": "信息尚未核实，请向服务机构确认。" },

  // ---------- Shared interface text (directory, home page, provider page) ----------
  "ui.helpsWith": { en: "Helps with", "zh-Hans": "服务内容", note: "Provider is translated as 服务机构 (or 机构 when short) everywhere, because the list mixes nonprofits and law firms." },
  "ui.services": { en: "Services", "zh-Hans": "服务内容", note: "Label on community help rows. Same Chinese as \"Helps with\" on legal rows." },
  "ui.languages": { en: "Languages", "zh-Hans": "语言" },
  "ui.website": { en: "Website", "zh-Hans": "网站" },
  "ui.cost": { en: "Cost", "zh-Hans": "费用" },
  "ui.opensInNewTab": { en: " (opens in a new tab)", "zh-Hans": "（在新标签页打开）", note: "Read aloud by screen readers only." },
  // Result count sentence, for example: Showing 1 to 10 of 34 providers matching "davis", filtered by: Spanish.
  "ui.countOne": { en: "Showing 1 provider", "zh-Hans": "共 1 家服务机构" },
  "ui.countMany": { en: "Showing {total} providers", "zh-Hans": "共 {total} 家服务机构" },
  "ui.countPage": { en: "Showing {from} to {to} of {total} providers", "zh-Hans": "第 {from}–{to} 家，共 {total} 家服务机构", note: "Shown above results, for example 第 1–10 家，共 34 家服务机构." },
  "ui.countNone": { en: "No providers found", "zh-Hans": "未找到服务机构" },
  "ui.countQuery": { en: " matching “{query}”", "zh-Hans": "，搜索“{query}”" },
  "ui.countFilters": { en: ", filtered by: ", "zh-Hans": "，筛选条件：" },
  "ui.listSeparator": { en: ", ", "zh-Hans": "、", note: "Punctuation between items in a list." },
  "ui.sentenceEnd": { en: ".", "zh-Hans": "。", note: "Punctuation at the end of the result count sentence." },
  "ui.loading": { en: "Loading providers…", "zh-Hans": "正在加载服务机构…" },
  "ui.filters": { en: "Filters", "zh-Hans": "筛选" },
  "ui.filtersWithCount": { en: "Filters ({count})", "zh-Hans": "筛选（{count}）" },
  "ui.filteredBy": { en: "Filtered by:", "zh-Hans": "已选条件：" },
  "ui.searchChip": { en: "Search: {query}", "zh-Hans": "搜索：{query}" },
  "ui.removeSuffix": { en: " (remove)", "zh-Hans": "（移除）", note: "Read aloud by screen readers only." },
  "ui.clearAll": { en: "Clear all", "zh-Hans": "全部清除" },
  "ui.showAllLanguages": { en: "Show all languages ({count})", "zh-Hans": "显示全部语言（另有 {count} 种）" },
  "ui.showFewerLanguages": { en: "Show fewer languages", "zh-Hans": "收起语言列表" },
  "ui.previous": { en: "Previous", "zh-Hans": "上一页" },
  "ui.next": { en: "Next", "zh-Hans": "下一页" },
  "ui.seeAllProviders": { en: "See all {total} providers", "zh-Hans": "查看全部 {total} 家服务机构" },
  "ui.noReviewedYet": {
    en: "No providers have been reviewed yet. You can still browse every listing.",
    "zh-Hans": "目前还没有经过审核的服务机构。您仍然可以浏览所有条目。"
  },
  "ui.officePrefix": { en: "Office: ", "zh-Hans": "办公地点：" },
  "ui.costNotListed": { en: "Cost not listed", "zh-Hans": "未列出费用" },
  "ui.moreLanguages": { en: " and {count} more", "zh-Hans": "，另有 {count} 种" },
  "ui.lastChecked": { en: "Last checked {date}", "zh-Hans": "最近核实：{date}" },
  "ui.checkDateNotRecorded": { en: "Check date not recorded", "zh-Hans": "未记录核实日期" },

  // ---------- Home page ----------
  "home.heading": { en: "Find immigration legal help in Greater Sacramento", "zh-Hans": "在大萨克拉门托地区寻找移民法律帮助" },
  "home.lead": {
    en: "Compare local legal help and citizenship services by what they offer, what they cost, and who they serve.",
    "zh-Hans": "按服务内容、费用和服务对象，比较本地的移民法律帮助和入籍服务。"
  },
  "home.searchLabel": { en: "What kind of help are you looking for?", "zh-Hans": "您需要哪方面的帮助？" },
  "home.searchButton": { en: "Search", "zh-Hans": "搜索" },
  "home.startWith": { en: "Or start with:", "zh-Hans": "或从这里开始：" },
  "home.scopeNote": {
    en: "SacCompass covers the seven counties of Greater Sacramento. Most listings so far are in Sacramento County; we add others as we confirm them.",
    "zh-Hans": "沙城指南针覆盖大萨克拉门托地区的七个县。目前大多数条目位于萨克拉门托县；其他县的机构经我们确认后会陆续加入。"
  },
  "home.communitySectionHeading": { en: "Community help", "zh-Hans": "社区服务" },
  "home.communitySectionText": {
    en: "Groups that help with English classes, counseling, safety, housing, health and more. They do not give immigration legal advice.",
    "zh-Hans": "这些团体可以在英语课程、心理咨询、人身安全、住房、医疗健康等方面提供帮助，但不提供移民法律建议。"
  },
  "home.communitySectionLink": { en: "See community help", "zh-Hans": "查看社区服务" },
  "home.communitySectionLinkCount": { en: "See community help ({total})", "zh-Hans": "查看社区服务（{total} 家）" },
  "home.reviewedHeading": { en: "A few providers we have reviewed", "zh-Hans": "部分已审核的服务机构", note: "Three reviewed legal help providers, picked at random on each visit." },
  "home.seeAllProviders": { en: "See all providers", "zh-Hans": "查看全部服务机构" },
  "home.adviceHeading": { en: "Who can give immigration legal advice?", "zh-Hans": "谁可以提供移民法律建议？" },
  "home.attorneysHeading": { en: "Licensed attorneys", "zh-Hans": "持牌律师" },
  "home.attorneysText": {
    en: "Lawyers licensed by a state bar. They can give legal advice and represent you. Most charge fees; some offer low-cost or free help.",
    "zh-Hans": "持有州律师协会执照的律师。他们可以提供法律建议，并代表您处理案件。大多数律师收费，也有一些提供低收费或免费帮助。"
  },
  "home.dojHeading": { en: "DOJ-recognized organizations", "zh-Hans": "美国司法部认可的机构" },
  "home.dojText": {
    en: "Nonprofits approved by the U.S. Department of Justice. Their accredited representatives can give immigration legal advice and represent you, often free or low-cost.",
    "zh-Hans": "经美国司法部批准的非营利组织。这些机构的认证代表可以提供移民法律建议，并代表您处理案件，通常免费或低收费。",
    note: "Accredited representative = 认证代表 (also 获认证代表)."
  },
  "home.communityHeading": { en: "Other community help", "zh-Hans": "其他社区服务" },
  "home.communityText": {
    en: "Some groups help with information, forms, or referrals but cannot give legal advice. They can still be a good first step.",
    "zh-Hans": "有些团体可以提供信息、协助填写表格或帮忙转介，但不能提供法律建议。先找他们了解情况，仍不失为好的第一步。"
  },
  "home.caution": {
    en: "Be careful with notarios and immigration consultants. A notary public is not a lawyer, and no one can guarantee a result.",
    "zh-Hans": "请提防“notario”（公证人）和移民顾问。在美国，公证员（notary public）不是律师，任何人都无法保证案件结果。",
    note: "Notario fraud warning. 公证人/公证员 is explained as notary public; in China a 公证员 is a legal professional, so the point that they are NOT lawyers here matters."
  },
  "home.browseHeading": { en: "Browse by type of help", "zh-Hans": "按帮助类型浏览" },
  "home.browseLegal": { en: "Legal help", "zh-Hans": "法律帮助" },
  "home.browseCommunity": { en: "Community help (does not give immigration legal advice)", "zh-Hans": "社区服务（不提供移民法律建议）" },
  "home.methodHeading": { en: "How we list providers", "zh-Hans": "我们如何收录服务机构" },
  "home.methodText": {
    en: "Each listing shows where its information came from and when we last checked it. Listing a provider is not an endorsement, and we cannot promise that any provider will take your case.",
    "zh-Hans": "每个条目都会注明信息来源和我们最近一次核实的时间。收录某家机构不代表我们推荐它，我们也无法保证任何机构会接受您的案件。"
  },

  // ---------- Directory page ----------
  "directory.heading": { en: "Find immigration help", "zh-Hans": "寻找移民帮助" },
  "directory.locationNote": {
    en: "A listed office location does not confirm a provider's service area, eligibility, or current availability.",
    "zh-Hans": "列出的办公地点并不代表该机构的服务地区、受理条件或目前能否提供服务。"
  },
  "directory.countiesNote": {
    en: "SacCompass covers the seven counties of Greater Sacramento: Sacramento, Placer, Yolo, El Dorado, Sutter, Yuba and Nevada. Counties appear in the filter once a provider there has been added.",
    "zh-Hans": "沙城指南针覆盖大萨克拉门托地区的七个县：萨克拉门托县、Placer County、Yolo County、El Dorado County、Sutter County、Yuba County 和 Nevada County。某个县有服务机构加入名录后，该县才会出现在筛选条件中。",
    note: "Sacramento County in Chinese; the other six in English, as in the county filter."
  },
  "directory.filterPanel": { en: "Provider filters", "zh-Hans": "服务机构筛选条件" },
  "directory.searchLabel": { en: "Search by name, city, service or language", "zh-Hans": "按名称、城市、服务类型或语言搜索" },
  "directory.county": { en: "County", "zh-Hans": "县" },
  "directory.kindOfHelp": { en: "Kind of help", "zh-Hans": "帮助类型" },
  "directory.typeOfLegalHelp": { en: "Type of legal help", "zh-Hans": "法律帮助类型" },
  "directory.typeOfCommunityHelp": { en: "Type of community help", "zh-Hans": "社区服务类型" },
  "directory.costNote": {
    en: "We only show cost for providers we have reviewed, so this filter finds reviewed providers only.",
    "zh-Hans": "我们只显示已审核机构的费用，因此这项筛选只会找到已审核的机构。"
  },
  "directory.language": { en: "Language", "zh-Hans": "语言" },
  "directory.typeOfProvider": { en: "Type of provider", "zh-Hans": "机构类型" },
  "directory.done": { en: "Done", "zh-Hans": "完成" },
  "directory.results": { en: "Provider results", "zh-Hans": "搜索结果" },
  "directory.order": { en: "Listed A to Z. Order does not rank providers.", "zh-Hans": "按英文名称字母顺序（A–Z）排列，顺序不代表排名。" },
  "directory.resultsView": { en: "Results view", "zh-Hans": "结果显示方式" },
  "directory.list": { en: "List", "zh-Hans": "列表" },
  "directory.map": { en: "Map", "zh-Hans": "地图" },
  "directory.mapNote": { en: "The list below has the same information as the map.", "zh-Hans": "下方列表与地图中的信息相同。" },
  "directory.mapLegend": { en: "Map key", "zh-Hans": "图例" },
  "directory.mapLegendGroup": { en: "Number: several providers at one address", "zh-Hans": "数字：同一地址有多家服务机构" },
  "directory.mapLabel": { en: "Map of provider offices", "zh-Hans": "服务机构办公地点地图" },
  "directory.mapFallback": { en: "The map could not be loaded. Use the list below.", "zh-Hans": "地图无法加载，请使用下方列表。" },
  "directory.resetMap": { en: "Reset map view", "zh-Hans": "重置地图视图" },
  "directory.loadError": { en: "We couldn't load the provider list. Please refresh the page.", "zh-Hans": "无法加载服务机构列表，请刷新页面。" },
  "directory.emptyTitle": { en: "No providers match these filters.", "zh-Hans": "没有符合这些筛选条件的服务机构。" },
  "directory.emptyHint": { en: "Try removing a filter or searching by city.", "zh-Hans": "请尝试移除部分筛选条件，或按城市搜索。" },
  "directory.pagination": { en: "Pagination", "zh-Hans": "分页" },

  // Map view (directory page)
  "map.popupNote": {
    en: "Office location only. Contact the provider to confirm services and availability.",
    "zh-Hans": "此处仅显示办公地点。请联系服务机构，确认服务内容及目前能否提供服务。"
  },
  "map.markerTitle": { en: "{name} ({kind})", "zh-Hans": "{name}（{kind}）", note: "Map marker name read by screen readers, for example WEAVE（社区服务）." },
  "map.groupTitle": { en: "{count} providers at this location", "zh-Hans": "此地点有 {count} 家服务机构" },
  "map.wheelHintMac": { en: "Use ⌘ + scroll to zoom the map", "zh-Hans": "按住 ⌘ 键并滚动可缩放地图" },
  "map.wheelHint": { en: "Use Ctrl + scroll to zoom the map", "zh-Hans": "按住 Ctrl 键并滚动可缩放地图" },
  "map.zoomIn": { en: "Zoom in", "zh-Hans": "放大" },
  "map.zoomOut": { en: "Zoom out", "zh-Hans": "缩小" },

  // ---------- Provider page ----------
  "provider.back": { en: "← Back to results", "zh-Hans": "← 返回搜索结果" },
  "provider.loading": { en: "Loading provider…", "zh-Hans": "正在加载服务机构信息…" },
  "provider.originalEnglish": {
    en: "Provider details are shown in the original English.",
    "zh-Hans": "机构详细信息以英文原文显示。",
    note: "Shown only in Chinese mode, above provider details that stay in English."
  },
  "provider.stateBarNote": {
    en: "You can check an attorney's license on the State Bar of California website.",
    "zh-Hans": "您可以在加州律师协会网站上查询律师的执照。"
  },
  "provider.stateBarSearch": { en: "Search the State Bar", "zh-Hans": "前往加州律师协会查询" },
  "provider.dojNote": {
    en: "The U.S. Department of Justice publishes a list of recognized organizations and accredited representatives.",
    "zh-Hans": "美国司法部公布了获认可机构和认证代表的名单。"
  },
  "provider.dojRosterView": { en: "View the DOJ roster", "zh-Hans": "查看美国司法部名单" },
  "provider.communityNote": {
    en: "This organization does not give immigration legal advice.",
    "zh-Hans": "本机构不提供移民法律建议。"
  },
  "provider.legalHelpBefore": { en: "For legal help, see ", "zh-Hans": "如需法律帮助，请查看" },
  "provider.legalHelpLink": { en: "Legal help listings", "zh-Hans": "法律帮助机构列表" },
  "provider.typeNotConfirmed": { en: "Provider type not yet confirmed", "zh-Hans": "机构类型尚未确认" },
  "provider.credentialsNotConfirmed": {
    en: "Credentials not yet confirmed. Before getting legal advice, check that the person is a licensed attorney or an accredited representative at a DOJ-recognized organization.",
    "zh-Hans": "资质尚未确认。在接受法律建议之前，请先确认对方是持牌律师，或是美国司法部认可机构的认证代表。"
  },
  "provider.stateBar": { en: "State Bar of California", "zh-Hans": "加州律师协会" },
  "provider.and": { en: " and ", "zh-Hans": "和" },
  "provider.dojRoster": { en: "DOJ roster", "zh-Hans": "美国司法部名单" },
  "provider.notConfirmed": { en: "Not yet confirmed", "zh-Hans": "尚未确认" },
  "provider.atAGlance": { en: "At a glance", "zh-Hans": "概览" },
  "provider.eligibility": { en: "Who can use this service", "zh-Hans": "服务对象", note: "Eligibility is 服务对象 here and 受理条件 in sentences. Please check you are happy with both." },
  "provider.office": { en: "Office", "zh-Hans": "办公地址" },
  "provider.serviceArea": { en: "Service area", "zh-Hans": "服务地区" },
  "provider.helpOffered": { en: "Help offered", "zh-Hans": "提供的帮助" },
  "provider.servicesNotConfirmed": { en: "Services not yet confirmed.", "zh-Hans": "服务内容尚未确认。" },
  "provider.visitWebsite": { en: "Visit website (opens in a new tab)", "zh-Hans": "访问网站（在新标签页打开）" },
  "provider.noWebsite": { en: "No website listed.", "zh-Hans": "未列出网站。" },
  "provider.checking": { en: "Checking this listing", "zh-Hans": "本条目的核实情况" },
  "provider.lastChecked": { en: "Last checked {date}.", "zh-Hans": "最近核实：{date}。" },
  "provider.noCheckDate": { en: "Check date not recorded.", "zh-Hans": "未记录核实日期。" },
  "provider.notChecked": { en: "This listing has not been checked yet.", "zh-Hans": "此条目尚未核实。" },
  "provider.source": { en: " Source: ", "zh-Hans": "来源：" },
  "provider.disclaimer": {
    en: "Listings are not endorsements. We cannot promise that this provider will take your case. Call or visit the provider to confirm services, cost, eligibility and availability.",
    "zh-Hans": "收录不代表推荐。我们无法保证该机构会接受您的案件。请致电或亲自前往该机构，确认服务内容、费用、受理条件以及目前能否提供服务。",
    note: "Legal disclaimer. Please check the meaning is exactly the same."
  },
  "provider.reportCorrection": { en: "Report a correction", "zh-Hans": "报告信息错误" },
  "provider.correctionSubject": { en: "Correction: {name}", "zh-Hans": "信息更正：{name}", note: "Email subject line you will receive." },
  "provider.notFound": { en: "Provider not found", "zh-Hans": "找不到该服务机构" },
  "provider.notFoundText": { en: "This listing may have been removed or the link may be wrong.", "zh-Hans": "此条目可能已被删除，或链接有误。" },
  "provider.notFoundLink": { en: "Find help in the directory", "zh-Hans": "在名录中寻找帮助" },
  "provider.unavailable": { en: "Provider details unavailable", "zh-Hans": "无法显示服务机构信息" },
  "provider.unavailableText": { en: "We could not load this listing. Please refresh the page.", "zh-Hans": "无法加载此条目，请刷新页面。" },

  // ---------- Visa Bulletin page ----------
  "visaBulletin.heading": { en: "Visa Bulletin: green card dates", "zh-Hans": "排期公告板：绿卡排期" },
  "visaBulletin.lead": {
    en: "Each month the U.S. State Department publishes the dates that decide who can move forward on a family or employment green card. This page shows <span id=\"bulletin-title\">this month's bulletin</span> in plain language.",
    "zh-Hans": "美国国务院每月公布的日期，决定了哪些亲属移民和职业移民绿卡申请人可以进入下一步。本页用通俗易懂的语言介绍<span id=\"bulletin-title\">本月排期公告板</span>。",
    note: "Contains HTML. Keep the <span> tags."
  },
  "visaBulletin.loading": { en: "Loading…", "zh-Hans": "正在加载…" },
  "visaBulletin.checkHeading": { en: "Check your priority date", "zh-Hans": "查询您的优先日期" },
  "visaBulletin.checkHint": {
    en: "Your priority date is on your I-797 receipt notice for the I-130 or I-140 petition, or on your labor certification.",
    "zh-Hans": "您的优先日期印在 I-130 或 I-140 申请的 I-797 收据通知上，或您的劳工证（labor certification）上。",
    note: "Labor certification = 劳工证 (PERM), English kept in brackets."
  },
  "visaBulletin.categoryLabel": { en: "Green card category", "zh-Hans": "绿卡类别" },
  "visaBulletin.countryLabel": {
    en: "Country of chargeability (usually your country of birth)",
    "zh-Hans": "排期所属国家（通常是您的出生国）",
    note: "Country of chargeability has no single standard Chinese term; also 计入国家 or 移民配额国家."
  },
  "visaBulletin.dateLabel": { en: "Priority date", "zh-Hans": "优先日期" },
  "visaBulletin.checkButton": { en: "Check", "zh-Hans": "查询" },
  "visaBulletin.chartsHeading": { en: "This month's dates", "zh-Hans": "本月排期" },
  "visaBulletin.chartNav": { en: "Chart", "zh-Hans": "排期表" },
  "visaBulletin.familyGroup": { en: "Family-sponsored", "zh-Hans": "亲属移民" },
  "visaBulletin.employmentGroup": { en: "Employment-based", "zh-Hans": "职业移民" },
  "visaBulletin.categoryColumn": { en: "Category", "zh-Hans": "类别" },
  "visaBulletin.readHeading": { en: "How to read the dates", "zh-Hans": "如何看懂排期" },
  "visaBulletin.readDate": {
    en: "<strong>A date</strong> is the cutoff. If your priority date is <em>earlier</em> than the date shown, you can move forward this month.",
    "zh-Hans": "表中的<strong>日期</strong>是截止日期。如果您的优先日期<em>早于</em>表中显示的日期，本月就可以进入下一步。",
    note: "Contains HTML. Keep the <strong> and <em> tags."
  },
  "visaBulletin.readCurrent": {
    en: "<strong>Current</strong> means everyone in that category can move forward, whatever their priority date.",
    "zh-Hans": "<strong>无排期</strong>（Current，官方公告中写作 C）表示该类别中的所有人都可以进入下一步，与优先日期无关。",
    note: "Contains HTML. 无排期 is the usual community term for Current."
  },
  "visaBulletin.readUnavailable": {
    en: "<strong>Unavailable</strong> means no visas can be given in that category this month.",
    "zh-Hans": "<strong>暂无名额</strong>（Unavailable，官方公告中写作 U）表示该类别本月不能签发任何签证。",
    note: "Contains HTML."
  },
  "visaBulletin.readCharts": {
    en: "<strong>Final action dates</strong> decide when a green card can actually be approved. <strong>Dates for filing</strong> decide when you may submit your application early. USCIS says each month which chart people inside the U.S. use to file.",
    "zh-Hans": "<strong>最终行动日期（表A）</strong>决定绿卡何时可以真正获批。<strong>递件日期（表B）</strong>决定您何时可以提前递交申请。美国移民局（USCIS）每月会说明在美国境内的申请人应使用哪一张表递交申请。",
    note: "Contains HTML. Chart names: see visaBulletin.chart.* notes."
  },
  "visaBulletin.caution": {
    en: "This page is information, not legal advice. Always confirm with the official bulletin and talk to a licensed attorney or DOJ-accredited representative about your case.",
    "zh-Hans": "本页仅提供信息，不构成法律建议。请务必以官方排期公告板为准，并就您的案件咨询持牌律师或美国司法部认证代表。",
    note: "Legal disclaimer."
  },
  // Chart names: the first is used in labels, the "Inline" form inside sentences.
  "visaBulletin.chart.finalAction": {
    en: "Final action dates",
    "zh-Hans": "最终行动日期（表A）",
    note: "Also 最终审批日期 or 最终裁决日期. Many Chinese readers simply say 表A."
  },
  "visaBulletin.chart.datesForFiling": {
    en: "Dates for filing",
    "zh-Hans": "递件日期（表B）",
    note: "Also 递交申请日期 or 提交申请日期. Many Chinese readers simply say 表B."
  },
  "visaBulletin.chartInline.finalAction": { en: "final action dates", "zh-Hans": "最终行动日期（表A）" },
  "visaBulletin.chartInline.datesForFiling": { en: "dates for filing", "zh-Hans": "递件日期（表B）" },
  "visaBulletin.current": { en: "Current", "zh-Hans": "无排期", note: "Shown in table cells for C." },
  "visaBulletin.unavailable": { en: "Unavailable", "zh-Hans": "暂无名额", note: "Shown in table cells for U." },
  "visaBulletin.titleMonth": { en: "the {month} bulletin", "zh-Hans": "{month}排期公告板" },
  "visaBulletin.source": { en: "Source: ", "zh-Hans": "来源：" },
  "visaBulletin.sourceLink": { en: "U.S. State Department, Visa Bulletin for {month}", "zh-Hans": "美国国务院《{month}排期公告板》" },
  "visaBulletin.entered": { en: ". Entered {date}. ", "zh-Hans": "。录入日期：{date}。" },
  // Shown instead of the English note in visa-bulletin.json, but only while that note says exactly this.
  "visaBulletin.checkNote": {
    en: "Typed from the State Department PDF and cross-checked against two law-firm copies of the same bulletin.",
    "zh-Hans": "根据美国国务院发布的 PDF 录入，并与两家律师事务所转载的同一期排期公告板进行了核对。",
    note: "If the note in data/visa-bulletin.json changes, the English note is shown until this entry is updated."
  },
  "visaBulletin.explainShowing": { en: "Showing {chart}. ", "zh-Hans": "当前显示：{chart}。" },
  "visaBulletin.explainSame": {
    en: "This month, USCIS says applicants inside the U.S. file using this chart. ",
    "zh-Hans": "美国移民局（USCIS）表示，本月在美国境内的申请人使用此表递交申请。"
  },
  "visaBulletin.explainOther": {
    en: "This month, USCIS says applicants inside the U.S. file using the {chart} chart. ",
    "zh-Hans": "美国移民局（USCIS）表示，本月在美国境内的申请人使用{chart}递交申请。"
  },
  "visaBulletin.uscisLink": { en: "USCIS filing chart page", "zh-Hans": "USCIS 递件排期表说明页面" },
  "visaBulletin.checkedOn": { en: " (checked {date}).", "zh-Hans": "（核实日期：{date}）。" },
  "visaBulletin.loadError": {
    en: "We couldn't load the bulletin data. Please refresh the page, or see the official Visa Bulletin at travel.state.gov.",
    "zh-Hans": "无法加载排期公告板数据。请刷新页面，或前往 travel.state.gov 查看官方排期公告板。"
  },
  "visaBulletin.option": { en: "{code}: {label}", "zh-Hans": "{code}：{label}", note: "Category menu item, for example F1：美国公民的未婚成年子女." },
  "visaBulletin.resultCurrent": {
    en: "{chart}: Current. Everyone in this category can move forward this month.",
    "zh-Hans": "{chart}：无排期。该类别中的所有人本月都可以进入下一步。"
  },
  "visaBulletin.resultUnavailable": {
    en: "{chart}: Unavailable. No visas in this category this month.",
    "zh-Hans": "{chart}：暂无名额。该类别本月没有签证名额。"
  },
  "visaBulletin.resultEligible": {
    en: "{chart}: your date is earlier than the cutoff ({cutoff}), so you can move forward this month.",
    "zh-Hans": "{chart}：您的日期早于截止日期（{cutoff}），本月可以进入下一步。"
  },
  "visaBulletin.resultWaiting": {
    en: "{chart}: not yet. The cutoff is {cutoff}, and your date needs to be earlier than that.",
    "zh-Hans": "{chart}：还没有排到。截止日期是 {cutoff}，您的日期需要早于这个日期。"
  },
  "visaBulletin.dateInvalid": {
    en: "Please enter your priority date as a full date: month, day and year.",
    "zh-Hans": "请输入完整的优先日期：年、月、日。"
  },
  "visaBulletin.dateFuture": {
    en: "That date is in the future. A priority date is always in the past. Please check the date on your notice.",
    "zh-Hans": "这个日期还没有到。优先日期一定是过去的日期，请核对您通知书上的日期。"
  },
  "visaBulletin.resultNote": {
    en: "This compares dates only. It cannot tell you whether you qualify. Ask a licensed attorney or DOJ-accredited representative about your case.",
    "zh-Hans": "这里只比较日期，无法判断您是否符合申请条件。请就您的案件咨询持牌律师或美国司法部认证代表。"
  },
  // Countries as the bulletin lists them.
  "visaBulletin.country.all": { en: "All other countries", "zh-Hans": "其他所有国家/地区" },
  "visaBulletin.country.china": { en: "China (mainland-born)", "zh-Hans": "中国大陆出生" },
  "visaBulletin.country.india": { en: "India", "zh-Hans": "印度" },
  "visaBulletin.country.mexico": { en: "Mexico", "zh-Hans": "墨西哥" },
  "visaBulletin.country.philippines": { en: "Philippines", "zh-Hans": "菲律宾" },
  // Green card categories. The codes (F1, EB-1 and so on) are shown separately and never translated.
  "visaBulletin.category.F1": { en: "Unmarried sons and daughters (21+) of U.S. citizens", "zh-Hans": "美国公民的未婚成年子女（21岁及以上）" },
  "visaBulletin.category.F2A": { en: "Spouses and children (under 21) of green card holders", "zh-Hans": "绿卡持有人的配偶及子女（21岁以下）" },
  "visaBulletin.category.F2B": { en: "Unmarried sons and daughters (21+) of green card holders", "zh-Hans": "绿卡持有人的未婚成年子女（21岁及以上）" },
  "visaBulletin.category.F3": { en: "Married sons and daughters of U.S. citizens", "zh-Hans": "美国公民的已婚子女" },
  "visaBulletin.category.F4": { en: "Brothers and sisters of adult U.S. citizens", "zh-Hans": "成年美国公民的兄弟姐妹" },
  "visaBulletin.category.EB1": { en: "Priority workers", "zh-Hans": "优先工作者", note: "Official-style term. Community often explains EB-1 as 杰出人才; not added because the English does not say it." },
  "visaBulletin.category.EB2": { en: "Advanced degrees or exceptional ability", "zh-Hans": "高等学位或特殊才能人士" },
  "visaBulletin.category.EB3": { en: "Skilled workers and professionals", "zh-Hans": "技术工人和专业人士" },
  "visaBulletin.category.EB3-OW": { en: "Other workers", "zh-Hans": "其他工人", note: "Often called 非技术工人 (unskilled workers) in Chinese; kept literal." },
  "visaBulletin.category.EB4": { en: "Certain special immigrants", "zh-Hans": "特定类别的特殊移民" },
  "visaBulletin.category.EB4-RW": { en: "Certain religious workers", "zh-Hans": "特定类别的宗教工作者" },
  "visaBulletin.category.EB5-U": { en: "Investors (unreserved)", "zh-Hans": "投资移民（非预留名额）" },
  "visaBulletin.category.EB5-RURAL": { en: "Investors: rural set-aside", "zh-Hans": "投资移民：农村地区预留名额" },
  "visaBulletin.category.EB5-HU": { en: "Investors: high-unemployment set-aside", "zh-Hans": "投资移民：高失业率地区预留名额" },
  "visaBulletin.category.EB5-INFRA": { en: "Investors: infrastructure set-aside", "zh-Hans": "投资移民：基础设施项目预留名额" },

  // ---------- About page ----------
  "about.heading": { en: "About SacCompass", "zh-Hans": "关于沙城指南针" },
  "about.whatHeading": { en: "What SacCompass is", "zh-Hans": "沙城指南针是什么" },
  "about.whatLead": {
    en: "SacCompass is a free, independent directory of immigration legal help in Greater Sacramento.",
    "zh-Hans": "沙城指南针是大萨克拉门托地区一个免费、独立的移民法律帮助名录。"
  },
  "about.community": {
    en: "It also lists community help groups. They help with things like English classes, counseling, safety, housing and health. They do not give immigration legal advice.",
    "zh-Hans": "名录还收录了提供社区服务的团体。他们可以在英语课程、心理咨询、人身安全、住房和医疗健康等方面提供帮助，但不提供移民法律建议。"
  },
  "about.counties": {
    en: "It covers seven counties: Sacramento, Placer, Yolo, El Dorado, Sutter, Yuba, and Nevada.",
    "zh-Hans": "名录覆盖七个县：萨克拉门托县、Placer County、Yolo County、El Dorado County、Sutter County、Yuba County 和 Nevada County。"
  },
  "about.search": {
    en: "You can search for help by service, cost, language, and county. You can also check this month's Visa Bulletin dates.",
    "zh-Hans": "您可以按服务内容、费用、语言和县来搜索帮助，也可以查看本月排期公告板上的日期。"
  },
  "about.howHeading": { en: "How we list providers", "zh-Hans": "我们如何收录服务机构" },
  "about.howIntro": {
    en: "We check each provider's own website. We also check official sources:",
    "zh-Hans": "我们会查看每家机构自己的网站，也会核对以下官方来源："
  },
  "about.stateBarSource": {
    en: "the <a id=\"link-state-bar\" href=\"https://apps.calbar.ca.gov/attorney/LicenseeSearch/QuickSearch\">State Bar of California attorney search</a>, for licensed attorneys",
    "zh-Hans": "<a id=\"link-state-bar\" href=\"https://apps.calbar.ca.gov/attorney/LicenseeSearch/QuickSearch\">加州律师协会律师查询</a>：用于核实持牌律师",
    note: "Contains HTML. Keep the <a> tag and its id."
  },
  "about.dojSource": {
    en: "the <a id=\"link-doj-roster\" href=\"https://www.justice.gov/eoir/recognition-accreditation-roster-reports\">DOJ EOIR recognition and accreditation roster</a>, for recognized organizations and accredited representatives",
    "zh-Hans": "<a id=\"link-doj-roster\" href=\"https://www.justice.gov/eoir/recognition-accreditation-roster-reports\">美国司法部移民审查执行办公室（EOIR）认可与认证名单</a>：用于核实获认可的机构和认证代表",
    note: "Contains HTML. Keep the <a> tag and its id."
  },
  "about.reviewedMonth": { en: "Reviewed listings show the month we last checked them.", "zh-Hans": "已审核的条目会显示我们最近一次核实的月份。" },
  "about.unreviewed": {
    en: "Some listings are marked \"Unreviewed\". These came from public sources. We have not checked them yet. Please confirm the details with the provider.",
    "zh-Hans": "有些条目标有“未审核”。这些信息来自公开来源，我们尚未核实。请向服务机构确认详情。"
  },
  "about.notEndorsement": {
    en: "A listing is not an endorsement. We cannot promise that any provider will take your case.",
    "zh-Hans": "收录不代表推荐。我们无法保证任何机构会接受您的案件。"
  },
  "about.adviceHeading": { en: "Not legal advice", "zh-Hans": "不构成法律建议" },
  "about.adviceInfo": { en: "SacCompass gives information only. It is not legal advice.", "zh-Hans": "沙城指南针仅提供信息，不构成法律建议。" },
  "about.adviceTalk": {
    en: "For advice about your case, talk to a licensed attorney or a DOJ-accredited representative.",
    "zh-Hans": "如需针对您案件的建议，请咨询持牌律师或美国司法部认证代表。"
  },
  "about.notarioHeading": { en: "Beware of notario fraud", "zh-Hans": "谨防“notario”（公证人）诈骗" },
  "about.notarioText": {
    en: "In the United States, a \"notario\" or notary public is not a lawyer. A notary or immigration consultant cannot give you legal advice. They cannot represent you in immigration court.",
    "zh-Hans": "在美国，“notario”或公证员（notary public）不是律师。公证员或移民顾问不能为您提供法律建议，也不能在移民法庭上代表您。"
  },
  "about.notarioCaution": {
    en: "Be careful with anyone who promises a fast result or asks for cash only.",
    "zh-Hans": "如果有人向您保证很快就能办好，或者只收现金，请务必小心。"
  },
  "about.notarioMore": {
    en: "Read more from the State Bar of California: <a href=\"https://www.calbar.ca.gov/public/concerns-about-attorney/avoid-legal-services-fraud/avoid-fraud-immigration-consultants\">Avoid fraud by immigration consultants</a>.",
    "zh-Hans": "更多信息请参阅加州律师协会的说明：<a href=\"https://www.calbar.ca.gov/public/concerns-about-attorney/avoid-legal-services-fraud/avoid-fraud-immigration-consultants\">谨防移民顾问诈骗</a>（英文）。",
    note: "Contains HTML. Added （英文） because the linked page is in English."
  },
  "about.privacyHeading": { en: "Privacy", "zh-Hans": "隐私" },
  "about.privacyAccount": {
    en: "You do not need an account to use SacCompass. We do not ask for your name or contact details.",
    "zh-Hans": "使用沙城指南针无需注册账号。我们不会询问您的姓名或联系方式。"
  },
  "about.privacyTracking": { en: "The site uses no analytics and no tracking cookies.", "zh-Hans": "本网站不使用任何流量分析工具，也不使用跟踪 Cookie。", note: "Cookie left in English, as is common." },
  "about.privacyLanguage": {
    en: "If you choose a language, your browser remembers it on this device. This choice is not sent to us.",
    "zh-Hans": "如果您选择了语言，浏览器会在本设备上记住您的选择。这项设置不会发送给我们。"
  },
  "about.privacyMap": {
    en: "The directory has a Map view. The map images come from OpenStreetMap. They load only when you open the Map view. When they load, your IP address is shared with OpenStreetMap.",
    "zh-Hans": "名录提供地图视图。地图图片来自 OpenStreetMap，只有在您打开地图视图时才会加载。加载时，您的 IP 地址会提供给 OpenStreetMap。"
  },
  "about.reportHeading": { en: "Report a problem", "zh-Hans": "报告问题" },
  "about.reportAsk": { en: "Did you find wrong or old information? Please tell us.", "zh-Hans": "发现信息有误或已过时？请告诉我们。" },
  "about.contactComingSoon": { en: "Contact details coming soon.", "zh-Hans": "联系方式即将公布。" },
  "about.contactIntro": { en: "Email us at ", "zh-Hans": "请发送电子邮件至 " },
  "about.contactAfter": { en: ". Please include the provider's name and what is wrong.", "zh-Hans": "。请注明服务机构名称以及哪些信息有误。" },

  // ---------- Page not found (404) ----------
  "notFound.heading": { en: "We could not find that page", "zh-Hans": "找不到该页面" },
  "notFound.lead": { en: "The page may have moved, or the address may have a typo.", "zh-Hans": "该页面可能已移动，或网址可能有误。" },
  "notFound.try": { en: "Try one of these pages:", "zh-Hans": "您可以试试以下页面：" },
  "notFound.findHelp": {
    en: "<a href=\"directory.html\">Find help</a>: search for immigration legal help near you",
    "zh-Hans": "<a href=\"directory.html\">寻找帮助</a>：搜索您附近的移民法律帮助",
    note: "Contains HTML."
  },
  "notFound.visaBulletin": {
    en: "<a href=\"visa-bulletin.html\">Visa Bulletin</a>: this month's green card dates",
    "zh-Hans": "<a href=\"visa-bulletin.html\">排期公告板</a>：本月绿卡排期",
    note: "Contains HTML."
  }
};

(function () {
  const SUPPORTED = ["en", "zh-Hans"];
  const STORAGE_KEY = "sacLanguage";

  // Pure: decide the language from a query string and a storage object (either may be missing).
  function detectLanguage(search, storage) {
    const fromUrl = new URLSearchParams(search || "").get("hl");
    if (SUPPORTED.includes(fromUrl)) {
      return fromUrl;
    }
    try {
      const saved = storage ? storage.getItem(STORAGE_KEY) : null;
      if (SUPPORTED.includes(saved)) {
        return saved;
      }
    } catch (error) {
      // Storage can be blocked (private browsing, strict settings). Fall through to English.
    }
    return "en";
  }

  function browserStorage() {
    try {
      return window.localStorage;
    } catch (error) {
      return null;
    }
  }

  const search = typeof window !== "undefined" && window.location ? window.location.search : "";
  const lang = detectLanguage(search, browserStorage());

  // Remember an explicit choice from the URL, so later pages open in the same language.
  if (SUPPORTED.includes(new URLSearchParams(search).get("hl"))) {
    try {
      browserStorage().setItem(STORAGE_KEY, lang);
    } catch (error) {
      // Not saved; links still carry ?hl= so the reader stays in the same language.
    }
  }

  // Fill "{name}" placeholders in a string.
  function fill(template, values) {
    return String(template).replace(/\{(\w+)\}/g, function (match, key) {
      return values && Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match;
    });
  }

  // The string for a key in the current language (or the language given).
  // Missing Chinese falls back to English; an unknown key returns the key itself so it is easy to spot.
  function t(key, values, language) {
    const entry = SAC_STRINGS[key];
    if (!entry) {
      console.warn("SacCompass: no text for key \"" + key + "\".");
      return key;
    }
    const text = entry[language || lang] || entry.en;
    return values ? fill(text, values) : text;
  }

  function has(key) {
    return Object.prototype.hasOwnProperty.call(SAC_STRINGS, key);
  }

  // All strings under a prefix as a plain object: group("cost") gives { free: "Free", ... }.
  // Keeps the dictionary order, which the filters use for their order.
  function group(prefix) {
    const result = {};
    Object.keys(SAC_STRINGS).forEach(function (key) {
      if (key.indexOf(prefix + ".") === 0) {
        result[key.slice(prefix.length + 1)] = t(key);
      }
    });
    return result;
  }

  // A language name from providers.json in the reader's language; unknown names stay as they are.
  function languageName(name, language) {
    return has("language." + name) ? t("language." + name, null, language) : name;
  }

  // Dates. Chinese is written by hand so it is always "2026年12月" and "2026年3月3日".
  function monthYear(year, month, language) {
    if ((language || lang) === "zh-Hans") {
      return year + "年" + month + "月";
    }
    return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
      .format(new Date(Date.UTC(year, month - 1, 1)));
  }

  function fullDate(year, month, day, language) {
    if ((language || lang) === "zh-Hans") {
      return year + "年" + month + "月" + day + "日";
    }
    return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })
      .format(new Date(Date.UTC(year, month - 1, day)));
  }

  // Add ?hl= to an internal link so a Chinese reader stays in Chinese.
  // English links are left alone. Outside links, mailto: and "#..." links are never changed.
  function addLanguageParam(href, language) {
    const target = language || lang;
    if (target === "en" || typeof href !== "string" || href === "" ||
        href.charAt(0) === "#" || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) {
      return href;
    }
    const hashIndex = href.indexOf("#");
    const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
    const withoutHash = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
    const queryIndex = withoutHash.indexOf("?");
    const path = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
    const params = new URLSearchParams(queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "");
    params.set("hl", target);
    // Keep spaces as %20, like the directory's own links.
    return path + "?" + params.toString().replace(/\+/g, "%20") + hash;
  }

  function href(url) {
    return addLanguageParam(url, lang);
  }

  // Add ?hl= to every internal link under root. The header's language links are skipped.
  function localizeLinks(root) {
    if (lang === "en") {
      return;
    }
    (root || document).querySelectorAll("a[href]:not([hreflang])").forEach(function (link) {
      link.setAttribute("href", href(link.getAttribute("href")));
    });
    // A search form (like the home page search) keeps the language with a hidden field.
    (root || document).querySelectorAll("form[action]").forEach(function (form) {
      if (!form.querySelector('input[name="hl"]')) {
        const field = document.createElement("input");
        field.type = "hidden";
        field.name = "hl";
        field.value = lang;
        form.appendChild(field);
      }
    });
  }

  // Replace the text of static elements marked with data-i18n, data-i18n-html and data-i18n-attr.
  function fillPage(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach(function (element) {
      element.textContent = t(element.getAttribute("data-i18n"));
    });
    scope.querySelectorAll("[data-i18n-html]").forEach(function (element) {
      element.innerHTML = t(element.getAttribute("data-i18n-html"));
    });
    scope.querySelectorAll("[data-i18n-attr]").forEach(function (element) {
      element.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        const parts = pair.split(":");
        if (parts.length === 2) {
          element.setAttribute(parts[0].trim(), t(parts[1].trim()));
        }
      });
    });
  }

  window.SacI18n = Object.freeze({
    lang: lang,
    SUPPORTED: SUPPORTED,
    STRINGS: SAC_STRINGS,
    detectLanguage: detectLanguage,
    t: t,
    has: has,
    fill: fill,
    group: group,
    languageName: languageName,
    monthYear: monthYear,
    fullDate: fullDate,
    addLanguageParam: addLanguageParam,
    href: href,
    localizeLinks: localizeLinks,
    fillPage: fillPage
  });

  // Short global names used by the other scripts.
  window.t = t;
  window.fillText = fill;

  // The HTML already holds English, so the page is only rewritten for other languages.
  if (typeof document !== "undefined" && lang !== "en") {
    document.documentElement.lang = lang;
    fillPage(document);
    localizeLinks(document);
  }
})();
