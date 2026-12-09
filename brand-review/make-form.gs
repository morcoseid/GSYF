/**
 * GSYF brand review form — run once from https://script.new
 * Creates a Google Form comparing brand version 1 (iota) and version 2 (modern Coptic),
 * with each board as an image, and links responses to a Google Sheet.
 */
function makeBrandForm() {
  var BASE = 'https://raw.githubusercontent.com/morcoseid/gsyf/claude/project-thread-ur1i7r/brand-review/';
  var topics = [
    ['01', 'الغلاف والإحساس العام'], ['05', 'العلامة'], ['06', 'الألوان'], ['07', 'الخطوط'],
    ['08', 'الزخارف'], ['09', 'الخدمة (الهوية الأم)'], ['10', 'اجتماع جامعيين'], ['11', 'الربع قرن +25'],
    ['12', 'ملح الأرض'], ['13', 'الرحلات والمؤتمرات'], ['14', 'أغابي'], ['15', 'الكورال'],
    ['16', 'المسرح'], ['17', 'النشاط الرياضي'], ['18', 'الكأس لمين'], ['19', 'الميديا'],
    ['20', 'السوشيال والواتساب'], ['21', 'المطبوعات']
  ];
  var form = FormApp.create('رأيك في هوية G.S.Y. Family');
  form.setDescription('عندنا شكلين للهوية الجديدة: رقم 1 (فوق في كل صورة) ورقم 2 (تحت). ' +
    'بص على كل صورة وقول أنهي أحلى ولو عندك تعليق اكتبه. التعليقات بتتجمع وبتتعدل على أساسها. شكرًا!');
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.addTextItem().setTitle('اسمك (اختياري)');
  form.addMultipleChoiceItem().setTitle('إنت').setChoiceValues(['خادم', 'جامعيين', 'الربع قرن +25', 'تاني']).setRequired(true);
  topics.forEach(function (t, i) {
    if (i > 0) form.addPageBreakItem().setTitle(t[1]);
    var blob = UrlFetchApp.fetch(BASE + t[0] + '.jpg').getBlob();
    form.addImageItem().setTitle(t[1]).setImage(blob).setWidth(740);
    form.addMultipleChoiceItem().setTitle('أنهي أحلى في «' + t[1] + '»؟')
      .setChoiceValues(['1', '2', 'الاتنين حلوين', 'ولا واحد']).setRequired(true);
    form.addParagraphTextItem().setTitle('تعليق على «' + t[1] + '» (اختياري)');
  });
  form.addPageBreakItem().setTitle('في الآخر');
  form.addMultipleChoiceItem().setTitle('لو هنختار شكل واحد للخدمة كلها، تختار أنهي؟')
    .setChoiceValues(['1', '2']).setRequired(true);
  form.addParagraphTextItem().setTitle('أي حاجة تانية عايز تقولها؟');
  var ss = SpreadsheetApp.create('ردود هوية G.S.Y. Family');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  Logger.log('لينك الفورم للناس: ' + form.getPublishedUrl());
  Logger.log('شيت الردود: ' + ss.getUrl());
}
