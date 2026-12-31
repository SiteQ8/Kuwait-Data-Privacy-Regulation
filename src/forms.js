// The Word files: the breach notice, the processing record, the privacy policy, the consent form and the request log.
import { docx, writer } from './docx.js';

export const FORMS = ['notice', 'record', 'policy', 'consent', 'requests'];
export const formName = (kind, lang) => `kw-privacy-${kind}-${lang}.docx`;

const T = {
  notice: {
    ar: { title: 'إخطار باختراق بيانات شخصية', foot: 'نموذج مبني على المادة 6 من لائحة حماية خصوصية البيانات، وليس نموذجا صادرا عن الهيئة',
      to: 'إلى الهيئة العامة للاتصالات وتقنية المعلومات', lead: 'نخطركم بحدوث اختراق لبيانات شخصية لدينا، وتفاصيله كما نعرفها وقت كتابة هذا الإخطار، ونوافيكم بما يستجد.',
      rows: ['مقدم الخدمة', 'وقت العلم بالاختراق', 'وقت إرسال الإخطار'], cols: ['البند', 'التفاصيل'],
      body: [['nature', '6-2-1', 'طبيعة الاختراق'], ['data', '6-2-1', 'البيانات المتسربة ومداها'], ['people', '6-2-1', 'الأشخاص المتضررون وعددهم'], ['security', '6-2-1', 'المستويات الأمنية المتضررة'], ['contact', '6-2-2', 'مسؤول حماية البيانات وآلية التواصل معه'], ['effects', '6-2-3', 'النتائج المحتملة'], ['measures', '6-2-3', 'التدابير المتخذة والمقترحة']],
      sign: 'التوقيع', by: ['الاسم والصفة', 'التوقيع', 'التاريخ والوقت'] },
    en: { title: 'Notice of a personal data breach', foot: 'A form based on article 6 of the Data Privacy Protection Regulation. It is not a form of the Authority',
      to: 'To the Communication and Information Technology Regulatory Authority', lead: 'We notify you of a breach of personal data we hold. The details are what we know at the time of writing, and we will send what we learn later.',
      rows: ['Service provider', 'Time we learned of the breach', 'Time this notice was sent'], cols: ['Item', 'Details'],
      body: [['nature', '6-2-1', 'Nature of the breach'], ['data', '6-2-1', 'Data leaked, and how much'], ['people', '6-2-1', 'People affected, and how many'], ['security', '6-2-1', 'Security levels affected'], ['contact', '6-2-2', 'Data protection officer, and how to reach them'], ['effects', '6-2-3', 'Likely results'], ['measures', '6-2-3', 'Measures taken and proposed']],
      sign: 'Signature', by: ['Name and position', 'Signature', 'Date and time'] },
  },
  record: {
    ar: { title: 'سجل نشاط معالجة', foot: 'نموذج مبني على البند 5-4 من لائحة حماية خصوصية البيانات، وليس نموذجا صادرا عن الهيئة', lead: 'صفحة لكل نشاط معالجة، مثل تفعيل الخطوط أو الفوترة أو خدمة العملاء، ويتاح السجل لاطلاع الهيئة عند الطلب (البند 5-5).', cols: ['المعلومة', 'البند', 'تعبأ هنا'],
      body: [['نشاط المعالجة', '', ''], ['مقدم الخدمة وبيانات الاتصال به', '5-4-1', '@'], ['ممثله إن كان خارج الكويت', '5-4-1', ''], ['مسؤول حماية البيانات وبيانات الاتصال به', '5-4-1', ''], ['أغراض المعالجة', '5-4-2', ''], ['الأساس القانوني', '4-2', '☐ موافقة المستخدم  ☐ التزام قانوني  ☐ حماية بيانات المستخدم  ☐ تحديد هوية صاحب البيانات  ☐ موافقة ولي الأمر'], ['فئات أصحاب البيانات', '5-4-3', ''], ['فئات البيانات الشخصية', '5-4-3', ''], ['من تكشف لهم البيانات', '4-5', ''], ['مكان التخزين', '4-7', '☐ داخل الكويت  ☐ خارجها'], ['النقل إلى خارج الكويت، واسم الدولة', '5-4-4', ''], ['مدة الاحتفاظ', '4-2', ''], ['التدابير الأمنية الفنية والتنظيمية', '5-4-5', ''], ['تاريخ آخر تحديث', '', '']] },
    en: { title: 'Record of a processing activity', foot: 'A form based on clause 5-4 of the Data Privacy Protection Regulation. It is not a form of the Authority', lead: 'One page for each processing activity, such as line activation, billing or customer service. The record is made available to the Authority on request (clause 5-5).', cols: ['Information', 'Clause', 'Fill in'],
      body: [['Processing activity', '', ''], ['Service provider and contact details', '5-4-1', '@'], ['Its representative, if it is outside Kuwait', '5-4-1', ''], ['Data protection officer and contact details', '5-4-1', ''], ['Purposes of processing', '5-4-2', ''], ['Legal basis', '4-2', '☐ User consent  ☐ Legal obligation  ☐ Protecting the user’s data  ☐ Identifying the data subject  ☐ Guardian consent'], ['Categories of data subjects', '5-4-3', ''], ['Categories of personal data', '5-4-3', ''], ['Who the data is disclosed to', '4-5', ''], ['Where it is stored', '4-7', '☐ Inside Kuwait  ☐ Outside'], ['Transfer outside Kuwait, and the country', '5-4-4', ''], ['Retention period', '4-2', ''], ['Technical and organisational security measures', '5-4-5', ''], ['Last updated', '', '']] },
  },
  policy: {
    ar: { title: 'سياسة الخصوصية', foot: 'مسودة للمراجعة القانونية قبل النشر', lead: 'أكمل ما بين القوسين، ثم احذف هذا السطر وجدول البنود في آخر الملف قبل النشر، واللائحة تطلب توفير معلومات الخدمة بالعربية والإنجليزية.',
      parts: [
        ['من نحن', '4-3', '@ [العنوان]، وتصلنا بشأن بياناتك على [البريد أو الهاتف].'],
        ['ما نجمعه ولماذا', '2-3، 4-2', 'نجمع [الاسم والرقم المدني ورقم الهاتف وغيرها] لتقديم [الخدمة]، ونستخدمها في [الأغراض]، وأساسنا القانوني في ذلك [موافقتك أو التزام قانوني].'],
        ['بيانات من هم دون 18 سنة', '3-5', 'لا نجمع بيانات من هو دون 18 سنة إلا بموافقة خطية من ولي أمره، ونأخذها عبر [الطريقة].', 'minors'],
        ['كم نحتفظ بها', '4-2، 4-10، 4-13', 'نحتفظ ببياناتك مدة [المدة]، ونزيلها عند انتهاء تعاقدك معنا أو سحب موافقتك أو زوال الحاجة إليها، وقد نبقي ما يلزم لأغراض أمنية ولتنفيذ الأحكام القضائية والمطالبات المالية الناتجة عن عقد الاشتراك.'],
        ['أين نخزنها', '4-7', 'نخزن بياناتك في [مكان التخزين داخل الكويت أو خارجها].'],
        ['نقلها إلى خارج الكويت', '4-9', 'نخطرك قبل نقل بياناتك إلى خارج الكويت، والدول التي ننقل إليها حاليا هي [الدول].', 'abroad'],
        ['من نكشفها له', '4-5', 'نكشف بياناتك لـ [الشركات الزميلة أو المالكة أو الأطراف الثالثة] بغرض [الغرض]، ونخطر الهيئة بذلك، ونبقى نحن المسؤولين عن حمايتها.', 'share'],
        ['التسويق', '4-11', 'لا نكشف بياناتك لطرف ثالث لأغراض تسويقية لا تتعلق بخدمتك إلا بعد موافقتك، ولك سحبها متى شئت عبر [الطريقة].', 'market'],
        ['كيف نحميها', '4-4، 5-1', 'نحمي بياناتك من الوصول غير المصرح به والفقد والتلف بتدابير فنية وتنظيمية منها [التشفير وضبط الصلاحيات والمراقبة].'],
        ['ما تستطيع طلبه', '4-6، 4-8، 4-12', 'تستطيع الاطلاع على بياناتك وتصحيحها مباشرة من [التطبيق أو البوابة]، وأن تطلب إزالتها أو تقييدها أو نقلها، وأن تعترض على معالجتها أو تسحب موافقتك أو تعطل خدمة عبر [الطريقة].'],
        ['الشكاوى', '5-9', 'نستقبل شكواك على مدار الساعة عبر [القناة]، ونرد عليك خلال [المدة].'],
        ['إذا اخترقت بياناتك', '6-3', 'نخطرك عند اختراق بياناتك الشخصية عبر [القناة]، ونبين لك ما حدث وما عليك فعله.'],
      ], refs: 'بنود اللائحة لكل فقرة، للمراجعة الداخلية', cols: ['الفقرة', 'البند'] },
    en: { title: 'Privacy policy', foot: 'A draft for legal review before it is published', lead: 'Complete the text in brackets. Delete this line and the table of clauses at the end before you publish. The regulation asks for the service information in Arabic and English.',
      parts: [
        ['Who we are', '4-3', '@ [address]. Reach us about your data at [email or phone].'],
        ['What we collect and why', '2-3, 4-2', 'We collect [name, civil ID number, phone number and others] to provide [the service]. We use it for [purposes], and our legal basis is [your consent or a legal obligation].'],
        ['People under 18', '3-5', 'We collect the data of anyone under 18 only with the written consent of their guardian, which we take through [method].', 'minors'],
        ['How long we keep it', '4-2, 4-10, 4-13', 'We keep your data for [period]. We remove it when your contract with us ends, when you withdraw your consent, or when it is no longer needed. We may keep what is needed for security purposes, and to carry out court judgments and financial claims that arise from the subscription contract.'],
        ['Where we store it', '4-7', 'We store your data in [place, inside or outside Kuwait].'],
        ['Transfers outside Kuwait', '4-9', 'We notify you before we transfer your data outside Kuwait. The countries we transfer to at present are [countries].', 'abroad'],
        ['Who we disclose it to', '4-5', 'We disclose your data to [affiliates, parent company or third parties] for [purpose]. We notify the Authority when we do, and we stay responsible for protecting it.', 'share'],
        ['Marketing', '4-11', 'We disclose your data to a third party for marketing not related to your service only after you agree, and you can withdraw that at any time through [method].', 'market'],
        ['How we protect it', '4-4, 5-1', 'We protect your data from unauthorised access, loss and damage with technical and organisational measures that include [encryption, access control and monitoring].'],
        ['What you can ask for', '4-6, 4-8, 4-12', 'You can see and correct your data directly in [the app or portal]. You can ask us to remove it, restrict it or transfer it. You can object to its processing, withdraw your consent or disable a service through [method].'],
        ['Complaints', '5-9', 'We take your complaint around the clock through [channel] and answer within [period].'],
        ['If your data is breached', '6-3', 'We notify you through [channel] when your personal data is breached. We tell you what happened and what you should do.'],
      ], refs: 'Clauses behind each section, for internal review', cols: ['Section', 'Clause'] },
  },
  consent: {
    ar: { title: 'موافقة على جمع البيانات ومعالجتها', foot: 'مسودة للمراجعة القانونية قبل الاستخدام', facts: ['مقدم الخدمة', 'الخدمة', 'البيانات المطلوبة', 'الغرض منها وكيف تستخدم'], q: 'أوافق على ما يلي', no: 'البند',
      yes: [['2-2', '☐ جمع بياناتي المذكورة أعلاه ومعالجتها للغرض المبين.'], ['2-2', '☐ اطلعت على شروط الخدمة وسياسة الخصوصية وقبلتها.'], ['4-11', '☐ كشف بياناتي لطرف ثالث لأغراض تسويقية لا تتعلق مباشرة بالخدمة، وهذه الموافقة اختيارية.', 'market'], ['4-9', '☐ أخطرت بأن بياناتي تنقل إلى خارج الكويت، إلى الدولة التالية:', 'abroad']],
      out: 'أستطيع سحب موافقتي في أي وقت عبر [الطريقة]، ويزيل مقدم الخدمة بياناتي بعدها وفق اللائحة.', sign: 'مقدم الطلب', ward: 'ولي الأمر، إذا كان مقدم الطلب دون 18 سنة', by: ['الاسم', 'الرقم المدني', 'التوقيع', 'التاريخ'] },
    en: { title: 'Consent to collect and process data', foot: 'A draft for legal review before it is used', facts: ['Service provider', 'Service', 'Data requested', 'Its purpose and how it is used'], q: 'I agree to the following', no: 'Clause',
      yes: [['2-2', '☐ Collection and processing of my data listed above, for the purpose stated.'], ['2-2', '☐ I have read the service terms and the privacy policy and accept them.'], ['4-11', '☐ Disclosure of my data to a third party for marketing not directly related to the service. This consent is optional.', 'market'], ['4-9', '☐ I have been notified that my data is transferred outside Kuwait, to this country:', 'abroad']],
      out: 'I can withdraw my consent at any time through [method]. The provider then removes my data as the regulation requires.', sign: 'Applicant', ward: 'Guardian, if the applicant is under 18', by: ['Name', 'Civil ID number', 'Signature', 'Date'] },
  },
  requests: {
    ar: { title: 'سجل طلبات أصحاب البيانات وشكاواهم', foot: 'نموذج مبني على البندين 4-8 و5-9 من لائحة حماية خصوصية البيانات', lead: 'الأنواع التي تذكرها اللائحة: وصول، تصحيح، إزالة، تقييد، اعتراض، نقل، سحب موافقة، شكوى.', cols: ['التاريخ والوقت', 'صاحب الطلب', 'النوع', 'المسؤول', 'ما تم', 'تاريخ الإغلاق'] },
    en: { title: 'Log of data subject requests and complaints', foot: 'A form based on clauses 4-8 and 5-9 of the Data Privacy Protection Regulation', lead: 'The types the regulation names are access, correction, removal, restriction, objection, transfer, withdrawal of consent and complaint.', cols: ['Date and time', 'Requested by', 'Type', 'Owner', 'Outcome', 'Date closed'] },
  },
};

export const texts = T;
const said = (list, e, at) => list.filter((x) => !x[at] || e[x[at]] === true);

// a: the assessment. sentAt: the time to print on the notice, already worded.
export function form(kind, a, lang, w = {}) {
  const g = T[kind][lang]; const rtl = lang === 'ar'; const { p, table } = writer(rtl); const e = a.entity; const b = a.breach || {};
  const who = e.name || (rtl ? '[اسم مقدم الخدمة]' : '[name of the provider]');
  let body = p(g.title, { style: 'Title' });
  if (kind === 'notice') {
    body += p(g.to, { bold: true }) + p(g.lead) + table(g.rows.map((r, i) => [r, [e.name, w.known, w.now][i] || '']), [3400, 6100], false)
      + table([[...g.cols, rtl ? 'بند اللائحة' : 'Clause'], ...g.body.map(([k, ref, label]) => [label, b[k] || '', ref])], [2900, 5300, 1300])
      + p(g.sign, { style: 'Heading1' }) + table([g.by, ['', '', '']], [3600, 3100, 2800]);
  } else if (kind === 'record') {
    body += p(g.lead) + table([g.cols, ...g.body.map(([x, ref, y]) => [x, ref, y === '@' ? e.name || '' : y])], [3500, 1100, 4900]);
  } else if (kind === 'policy') {
    const parts = said(g.parts, e, 3);
    body += p(g.lead, { style: 'Note' }) + parts.map(([h, , text]) => p(h, { style: 'Heading1' }) + p(text.replace('@', who))).join('')
      + p(g.refs, { style: 'Heading1' }) + table([g.cols, ...parts.map(([h, ref]) => [h, ref])], [6300, 3200]);
  } else if (kind === 'consent') {
    body += table(g.facts.map((f, i) => [f, i ? '' : e.name || '']), [3400, 6100], false) + table([[g.q, g.no], ...said(g.yes, e, 2).map(([ref, text]) => [text, ref])], [8200, 1300]) + p(g.out)
      + p(g.sign, { style: 'Heading1' }) + table([g.by, ['', '', '', '']], [3300, 2300, 2200, 1700])
      + (e.minors ? p(g.ward, { style: 'Heading1' }) + table([g.by, ['', '', '', '']], [3300, 2300, 2200, 1700]) : '');
  } else body += p(g.lead) + table([g.cols, ...Array.from({ length: 16 }, () => g.cols.map(() => ''))], [1600, 1900, 1300, 1400, 2000, 1300]);
  return docx(body, { rtl, title: g.title, footer: g.foot });
}
