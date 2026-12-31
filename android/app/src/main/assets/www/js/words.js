// The few words a visitor needs to play, in the browser's language. The title, the names of the two views, the
// counters and the privacy card stay English.
// ?lang=ja shows the page in one language, to check it.
const RIGHT_TO_LEFT = ["ar"];
const ENGLISH = {
  hint: "Shake the phone, or drag",
  follow: "Follow me on X",
  update: "Christmas Update!",
  full: "Full screen",
  rotate: "Rotate",
  noSensor: "No motion sensor data. Drag instead.",
  notLoaded: "The model did not load. Reload the page.",
  tooSlow: "Too slow here. Starting again with a lighter picture.",
  stopped: "The graphics stopped. Starting again with a lighter picture.",
  stoppedReload: "The graphics stopped. Reload the page.",
  notStarted: "The graphics did not start. Close the browser fully, then open the page again.",
  next: "Next: ",
  studio: "Studio", thermal: "Thermal", mesh: "Mesh", xray: "X-ray", metal: "Liquid metal",
  bubble: "Soap bubble", jelly: "Jelly", stress: "Stress map", touch: "Touch heat",
};
const TRANSLATIONS = {
  ja: {
    hint: "スマホを振るか、ドラッグしてね",
    follow: "Xでフォロー",
    update: "クリスマス版！",
    full: "全画面",
    rotate: "回転",
    noSensor: "モーションセンサーが使えません。ドラッグしてください。",
    notLoaded: "モデルを読み込めませんでした。ページを再読み込みしてください。",
    tooSlow: "動作が重いようです。軽い表示で再開します。",
    stopped: "描画が止まりました。軽い表示で再開します。",
    stoppedReload: "描画が止まりました。ページを再読み込みしてください。",
    notStarted: "描画を開始できませんでした。ブラウザを完全に閉じてから、もう一度開いてください。",
    next: "次: ",
    studio: "スタジオ", thermal: "サーモ", mesh: "メッシュ", xray: "レントゲン", metal: "液体金属",
    bubble: "シャボン玉", jelly: "ゼリー", stress: "ひずみ", touch: "タッチの熱",
  },
  ko: {
    hint: "폰을 흔들거나 드래그하세요",
    follow: "X에서 팔로우",
    update: "크리스마스 업데이트!",
    full: "전체 화면",
    rotate: "회전",
    noSensor: "모션 센서를 쓸 수 없습니다. 드래그하세요.",
    notLoaded: "모델을 불러오지 못했습니다. 페이지를 새로고침하세요.",
    tooSlow: "화면이 느립니다. 가벼운 화면으로 다시 시작합니다.",
    stopped: "그래픽이 멈췄습니다. 가벼운 화면으로 다시 시작합니다.",
    stoppedReload: "그래픽이 멈췄습니다. 페이지를 새로고침하세요.",
    notStarted: "그래픽을 시작하지 못했습니다. 브라우저를 완전히 닫은 뒤 다시 열어 주세요.",
    next: "다음: ",
    studio: "스튜디오", thermal: "열화상", mesh: "메시", xray: "엑스레이", metal: "액체 금속",
    bubble: "비눗방울", jelly: "젤리", stress: "응력", touch: "터치 열",
  },
  "zh-Hant": {
    hint: "搖晃手機，或拖曳畫面",
    follow: "在 X 追蹤我",
    update: "聖誕更新！",
    full: "全螢幕",
    rotate: "旋轉",
    noSensor: "無法使用動作感應器，請改用拖曳。",
    notLoaded: "模型載入失敗，請重新整理頁面。",
    tooSlow: "執行速度過慢，將以較輕量的畫面重新開始。",
    stopped: "圖形顯示中斷，將以較輕量的畫面重新開始。",
    stoppedReload: "圖形顯示中斷，請重新整理頁面。",
    notStarted: "圖形無法啟動。請完全關閉瀏覽器，再重新開啟頁面。",
    next: "下一個：",
    studio: "攝影棚", thermal: "熱成像", mesh: "網格", xray: "X 光", metal: "液態金屬",
    bubble: "肥皂泡", jelly: "果凍", stress: "應力圖", touch: "觸控熱圖",
  },
  "zh-Hans": {
    hint: "摇晃手机，或拖动画面",
    follow: "在 X 关注我",
    update: "圣诞更新！",
    full: "全屏",
    rotate: "旋转",
    noSensor: "无法使用运动传感器，请改用拖动。",
    notLoaded: "模型加载失败，请刷新页面。",
    tooSlow: "运行速度过慢，将以较轻量的画面重新开始。",
    stopped: "图形显示中断，将以较轻量的画面重新开始。",
    stoppedReload: "图形显示中断，请刷新页面。",
    notStarted: "图形无法启动。请完全关闭浏览器，再重新打开页面。",
    next: "下一个：",
    studio: "摄影棚", thermal: "热成像", mesh: "网格", xray: "X 光", metal: "液态金属",
    bubble: "肥皂泡", jelly: "果冻", stress: "应力图", touch: "触摸热图",
  },
  es: {
    hint: "Agita el teléfono o arrastra",
    follow: "Sígueme en X",
    update: "¡Edición navideña!",
    full: "Maximizar",
    rotate: "Girar",
    noSensor: "Sin datos del sensor de movimiento. Arrastra.",
    notLoaded: "El modelo no se cargó. Recarga la página.",
    tooSlow: "Va demasiado lento. Se reinicia con una imagen más ligera.",
    stopped: "Los gráficos se detuvieron. Se reinicia con una imagen más ligera.",
    stoppedReload: "Los gráficos se detuvieron. Recarga la página.",
    notStarted: "Los gráficos no arrancaron. Cierra el navegador por completo y vuelve a abrir la página.",
    next: "Siguiente: ",
    studio: "Estudio", thermal: "Térmica", mesh: "Malla", xray: "Rayos X", metal: "Metal líquido",
    bubble: "Burbuja", jelly: "Gelatina", stress: "Tensión", touch: "Calor táctil",
  },
  fr: {
    hint: "Secoue le téléphone ou fais glisser",
    follow: "Suis-moi sur X",
    update: "Édition de Noël !",
    full: "Plein écran",
    rotate: "Pivoter",
    noSensor: "Pas de capteur de mouvement. Fais glisser.",
    notLoaded: "Le modèle n'a pas chargé. Recharge la page.",
    tooSlow: "C'est trop lent ici. On recommence en version allégée.",
    stopped: "L'affichage s'est arrêté. On recommence en version allégée.",
    stoppedReload: "L'affichage s'est arrêté. Recharge la page.",
    notStarted: "L'affichage n'a pas démarré. Ferme complètement le navigateur, puis rouvre la page.",
    next: "Suivant : ",
    studio: "Studio", thermal: "Thermique", mesh: "Maillage", xray: "Rayons X", metal: "Métal liquide",
    bubble: "Bulle de savon", jelly: "Gelée", stress: "Contraintes", touch: "Chaleur",
  },
  de: {
    hint: "Schüttle das Handy oder zieh daran",
    follow: "Folg mir auf X",
    update: "Weihnachts-Update!",
    full: "Vollbild",
    rotate: "Drehen",
    noSensor: "Keine Daten vom Bewegungssensor. Zieh stattdessen.",
    notLoaded: "Das Modell wurde nicht geladen. Lade die Seite neu.",
    tooSlow: "Zu langsam hier. Neustart mit einfacherem Bild.",
    stopped: "Die Grafik ist ausgefallen. Neustart mit einfacherem Bild.",
    stoppedReload: "Die Grafik ist ausgefallen. Lade die Seite neu.",
    notStarted: "Die Grafik ist nicht gestartet. Schließe den Browser ganz und öffne die Seite neu.",
    next: "Weiter: ",
    studio: "Studio", thermal: "Wärmebild", mesh: "Gitter", xray: "Röntgen", metal: "Flüssigmetall",
    bubble: "Seifenblase", jelly: "Wackelpudding", stress: "Spannung", touch: "Wärmespuren",
  },
  id: {
    hint: "Goyangkan ponsel atau seret",
    follow: "Ikuti aku di X",
    update: "Edisi Natal!",
    full: "Layar penuh",
    rotate: "Putar",
    noSensor: "Sensor gerak tidak terbaca. Seret saja.",
    notLoaded: "Model gagal dimuat. Muat ulang halaman.",
    tooSlow: "Terlalu lambat. Memulai lagi dengan tampilan lebih ringan.",
    stopped: "Grafik terhenti. Memulai lagi dengan tampilan lebih ringan.",
    stoppedReload: "Grafik terhenti. Muat ulang halaman.",
    notStarted: "Grafik tidak bisa dimulai. Tutup browser sepenuhnya, lalu buka lagi halaman ini.",
    next: "Berikutnya: ",
    studio: "Studio", thermal: "Termal", mesh: "Jaring", xray: "Rontgen", metal: "Logam cair",
    bubble: "Gelembung", jelly: "Jeli", stress: "Tegangan", touch: "Jejak panas",
  },
  ar: {
    hint: "هز الهاتف أو اسحب",
    follow: "تابعني على X",
    update: "تحديث الكريسماس!",
    full: "ملء الشاشة",
    rotate: "تدوير",
    noSensor: "لا توجد بيانات من حساس الحركة. اسحب بدلًا من ذلك.",
    notLoaded: "تعذر تحميل النموذج. أعد تحميل الصفحة.",
    tooSlow: "الأداء بطيء. ستبدأ الصفحة من جديد بعرض أخف.",
    stopped: "توقفت الرسومات. ستبدأ الصفحة من جديد بعرض أخف.",
    stoppedReload: "توقفت الرسومات. أعد تحميل الصفحة.",
    notStarted: "لم تبدأ الرسومات. أغلق المتصفح تمامًا ثم افتح الصفحة من جديد.",
    next: "التالي: ",
    studio: "استوديو", thermal: "حراري", mesh: "شبكة", xray: "أشعة X", metal: "معدن سائل",
    bubble: "فقاعة صابون", jelly: "جيلي", stress: "الإجهاد", touch: "أثر اللمس",
  },
};

// The first of the visitor's languages that the page has. Hong Kong and Taiwan write zh in the other script.
function pick(tags) {
  for (const tag of tags) {
    let locale;
    try {
      locale = new Intl.Locale(tag).maximize();
    } catch {
      continue;
    }
    const name = locale.language === "zh" ? `zh-${locale.script}` : locale.language;
    if (name === "en" || name in TRANSLATIONS) return name;
  }
  return "en";
}

const asked = new URLSearchParams(location.search).get("lang");
export const language = pick(asked ? [asked] : navigator.languages ?? [navigator.language]);
export const words = { ...ENGLISH, ...TRANSLATIONS[language] };

for (const element of document.querySelectorAll("[data-word]")) {
  element.lang = language;
  element.dir = RIGHT_TO_LEFT.includes(language) ? "rtl" : "ltr";
  element.textContent = words[element.dataset.word];
}
