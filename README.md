# <img src="docs/mark.svg" width="36" height="36" alt="" align="center"> Kuwait Data Privacy Protection Regulation

![A short film of the tool: an invented provider assesses the clauses, the ridges of the print fill in, then it works out its breach deadlines](docs/about/flow-en.gif)

Assess your compliance clause by clause, download the forms, and work out who to notify and by when if a breach happens.

**[Open it](https://siteq8.github.io/Kuwait-Data-Privacy-Regulation/)** | [How it works](https://siteq8.github.io/Kuwait-Data-Privacy-Regulation/about/en/) | [بالعربية](#بالعربية)

The regulation comes from the Communication and Information Technology Regulatory Authority (CITRA), by Decision 26 of 2024. It binds the service providers CITRA licenses in Kuwait, and it repealed the regulation of Decision 42 of 2021. This toolkit has it in Arabic and English.

## What it asks for

| Article | Covers | Clauses |
| --- | --- | --- |
| 2 | What the provider owes the user before the service starts | 3 |
| 3 | A legal basis for processing, guardian consent and proof of consent | 3 |
| 4 | Conditions while the service runs and after it ends | 16 |
| 5 | Security, records and responsibilities | 12 |
| 6 | Notification when a breach occurs | 4 |

34 of the 38 clauses bind every provider. The other four are for those that have users under 18, disclose data to an affiliate or a third party, disclose it for marketing, or transfer it outside Kuwait.

## If a breach happens

| Who to notify | By when | Clause |
| --- | --- | --- |
| CITRA | 24 hours after you learn of it | 6-1 |
| The people whose data it is | The clause sets no number of hours. It is not required if suitable protection was applied to the affected data | 6-3, 6-4 |
| CITRA, users and law enforcement, if the disclosure harmed a large number of users | 72 hours | 4-15 |

The regulation does not say when the 72 hours begin or how many users is a large number, so the tool counts both from the moment you knew.

## What it does

1. **Shows the regulation as a fingerprint.** Each ridge is a clause, and it fills in when you meet it.
2. **Assesses.** Mark each clause as met, partly met, not met or not applicable, with an owner and where the evidence is. Each has its page in the regulation.
3. **Runs the breach clock.** Enter when you learned of the breach to get the deadlines in Kuwait time, and add them to your calendar.
4. **Writes the forms.** Word files in Arabic and English: the breach notice, a privacy policy, a consent form, a processing record and a request log.
5. **Reports.** Print the report, download the register for Excel, or save the assessment as a file.

The score counts a met clause as 1 and a partly met one as half. What you have not assessed counts as not met, and what does not apply is left out.

Everything stays in the browser. There is no account and no tracking.

## Command line

Needs Node 18 or later and installs nothing else.

```
npx github:SiteQ8/Kuwait-Data-Privacy-Regulation breach 2027-01-03T14:30 --large
```

| Command | What it does |
| --- | --- |
| `scope` | How many clauses bind you |
| `list` | The clauses |
| `show 4` | One article, with suggested evidence |
| `init assessment.json --name "..."` | A new assessment file |
| `report assessment.json` | The result and what falls short |
| `breach 2027-01-03T14:30 --out breach.ics` | The deadlines, or a calendar file of them |
| `form policy assessment.json` | A Word file: `notice`, `record`, `policy`, `consent` or `requests` |
| `serve` | The tool on your own computer |

Add `--minors`, `--share`, `--market` or `--abroad` for what applies to you, `--large` or `--protected` for a breach, and `--ar` for Arabic. The page and the command line read the same file.

## MCP server

Read-only, and it answers from the bundled data without opening a connection.

```json
{
  "mcpServers": {
    "kuwait-data-privacy": { "command": "npx", "args": ["-y", "github:SiteQ8/Kuwait-Data-Privacy-Regulation", "mcp"] }
  }
}
```

| Tool | What it returns |
| --- | --- |
| `kwdp_scope` | The clauses that bind a provider |
| `kwdp_article` | One article in full |
| `kwdp_search` | Clauses that match words in Arabic or English |
| `kwdp_breach` | Who to notify and by when |
| `kwdp_report` | Score and open work of a saved assessment |

## Sources

| Source | Used for |
| --- | --- |
| [The regulation](https://www.citra.gov.kw/sites/ar/Lists/CITRALaws/Attachments/18/%D9%84%D8%A7%D8%A6%D8%AD%D8%A9%20%D8%AD%D9%85%D8%A7%D9%8A%D8%A9%20%D8%AE%D8%B5%D9%88%D8%B5%D9%8A%D8%A9%20%D8%A7%D9%84%D8%A8%D9%8A%D8%A7%D9%86%D8%A7%D8%AA.pdf), CITRA, Arabic, version 2.5 | Clauses, numbers and pages |
| [Decision 26 of 2024](https://www.citra.gov.kw/sites/ar/Pages/DecisionsDetails.aspx?id=6), CITRA | Date and repeal of the earlier regulation |
| [Law 37 of 2014](https://www.citra.gov.kw/sites/en/LawofCITRA/Law%20No.%2037-%202014.pdf), CITRA's English translation | Penalties |

The wording of the clauses and their translation are our summary, and the evidence and the forms are our suggestion. Have your legal department review the forms before you use them. CITRA's Arabic text is the reference. See [NOTICE.md](NOTICE.md).

## Change it

The data is in `data/regulation.json` and the page text in `data/ui.json`. After a change:

```
npm run build
npm test
```

## In my textbook

The 24 hours of this regulation are among the notification clocks collected in an appendix of [Cybersecurity in the Gulf](https://cyberingulf.3li.info/).

---

<div dir="rtl">

## بالعربية

![عرض قصير للأداة، يقيم مقدم خدمة مفترض بنود اللائحة فتمتلئ خطوط البصمة، ثم يحسب مهلة الإخطار باختراق](docs/about/flow.gif)

قيم التزامك باللائحة بندا بندا، ونزل نماذجها، واعرف من تخطر ومتى إذا حدث اختراق.

**[افتح الأداة](https://siteq8.github.io/Kuwait-Data-Privacy-Regulation/)** | [شرح الأداة](https://siteq8.github.io/Kuwait-Data-Privacy-Regulation/about/)

أصدرت الهيئة العامة للاتصالات وتقنية المعلومات اللائحة بالقرار 26 لسنة 2024، وهي تلزم مقدمي الخدمة المرخص لهم منها في الكويت، وألغت لائحة القرار 42 لسنة 2021، وتجدها هنا بالعربية والإنجليزية.

### ما تطلبه

| المادة | موضوعها | عدد البنود |
| --- | --- | --- |
| 2 | ما على مقدم الخدمة قبل أن يوفرها | 3 |
| 3 | الأساس القانوني للمعالجة وموافقة ولي الأمر وإثبات الموافقة | 3 |
| 4 | الشروط أثناء الخدمة وبعد انتهائها | 16 |
| 5 | الأمن والسجلات والمسؤوليات | 12 |
| 6 | الإخطار عند حدوث الاختراقات | 4 |

يلزم 34 بندا من أصل 38 كل مقدم خدمة، والأربعة الباقية لمن لديه مستخدمون دون 18 سنة، أو يكشف البيانات لشركة زميلة أو طرف ثالث، أو يكشفها للتسويق، أو ينقلها إلى خارج الكويت.

### إذا حدث اختراق

| من تخطر | متى | البند |
| --- | --- | --- |
| الهيئة | خلال 24 ساعة من علمك به | 6-1 |
| أصحاب البيانات | لا يحدد البند عدد ساعات، ولا يلزم الإخطار إذا كانت على البيانات المتأثرة تدابير حماية مناسبة | 6-3 و6-4 |
| الهيئة والمستخدمون وجهات إنفاذ القانون، إذا تضرر عدد كبير من المستخدمين | خلال 72 ساعة | 4-15 |

لا تحدد اللائحة متى تبدأ مهلة 72 ساعة ولا كم هو العدد الكبير، لذلك تحسب الأداة المهلتين من وقت العلم.

### ما تفعله الأداة

1. **تعرض اللائحة بصمة** كل خط فيها بند يمتلئ حين تطبقه.
2. **تقيم التزامك** وتسجل المسؤول ومكان الدليل، ومع كل بند صفحته في اللائحة.
3. **تحسب مهلة الإخطار** بتوقيت الكويت وتضيفها إلى تقويمك.
4. **تكتب النماذج** بصيغة Word وباللغتين، وهي إخطار الهيئة وسياسة الخصوصية ونموذج الموافقة وسجل المعالجة وسجل الطلبات.
5. **تخرج التقرير** للطباعة والسجل لبرنامج Excel وملف التقييم لتكمله لاحقا.

يحسب المطبق كاملا والمطبق جزئيا نصفا، وما لم تقيمه يحسب غير مطبق، أما ما لا ينطبق فلا يدخل في الحساب.

يبقى كل شيء في متصفحك، فلا حساب ولا تتبع.

### سطر الأوامر وخادم MCP

أضف `--ar` إلى أي أمر من الأوامر أعلاه لتقرأ النتيجة بالعربية، وتجد إعداد خادم MCP وأدواته في القسم الإنجليزي.

### المصادر

البنود وأرقامها وصفحاتها من النسخة العربية 2.5 المنشورة في موقع الهيئة، والجزاءات من ترجمة الهيئة للقانون 37 لسنة 2014، أما الصياغة المختصرة والترجمة والأدلة والنماذج فمن عملنا، فراجع النماذج مع إدارتك القانونية قبل استخدامها، والمرجع هو النص العربي للهيئة.

مهلة 24 ساعة في هذه اللائحة من مهل الإخطار التي جمعتها في ملحق من كتابي [الأمن السيبراني في الخليج العربي](https://cyberingulf.3li.info/).

</div>

---

Made by [Ali AlEnezi](https://3li.info/). MIT licence. Not affiliated with or endorsed by CITRA.
