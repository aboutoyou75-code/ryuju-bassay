(() => {
  const form = document.querySelector("[data-consult-chat]");
  if (!form) return;

  const query = form.querySelector("input");
  const output = form.querySelector("[data-consult-answer]");
  const line = form.querySelector("[data-consult-line]");
  const answers = [
    [/空き家|空家|相続|実家|遠方|立ち会|立会|立合/, "空き家の庭木整理", "遠方からも写真で相談できます。立ち会いの要否と作業後の確認方法は現場ごとに相談します。空き家の庭木整理の掲載目安は150,000円〜です。", "nara-vacant-house-yard-clearing/"],
    [/高木|大木|特殊|ロープ|重機|倒す場所|カーポート|屋根|危険木|枯れ木|傾い|電線/, "高木・危険木の伐採", "高木は50,000円〜、危険木・特殊伐採は80,000円〜が掲載目安です。屋根や電線の近くの木、重機が入りにくい現場も、写真で状況を伺います。", "nara-dangerous-tree-removal/"],
    [/抜根|切り株|切株|草刈|剪定|枝切|枝を|手入れ/, "剪定・抜根など", "剪定・抜根・草刈りは伐採とあわせてご相談ください。残したい木や、切り株を取ったあとに予定している使い方をお知らせください。", "#services"],
    [/(?<!\d)1本|一本|庭木|植木/, "庭木1本から", "庭木1本からご相談いただけます。庭木伐採は5,000円〜が掲載目安です。搬出・処分は量により別途です。", "nara-garden-tree-removal/"],
    [/竹|山林|裏山|斜面|法面/, "竹林・山林・法面の整理", "竹林・山林・法面は現地見積です。整理したい範囲、残したい木、道路からの入り方をお知らせください。", "nara-bamboo-forest-clearing/"],
    [/料金|値段|費用|相場|金額|いくら|予算|高い|処分|搬出|持ち帰/, "料金と見積もり", "庭木5,000円〜、中木20,000円〜、高木50,000円〜、危険木・特殊伐採80,000円〜が当方の掲載目安です。搬出・処分や税を含む総額は正式見積でご確認ください。", "nara-tree-removal-cost/"],
    [/対応|エリア|どこ|奈良|生駒|天理|橿原|大和郡山|来て/, "対応エリア", "奈良市を中心に奈良県内で対応しています。県外も内容によりご相談可能です。市町村と作業内容をお知らせください。", "#area"],
    [/時間|営業|電話|メール|連絡|いつ返/, "問い合わせの受付", "電話受付は9:00〜17:00ごろ。LINE・メールは24時間受け付けています。返信や作業の時期はご相談内容によります。", "#estimate"],
    [/写真|画像|見積|ライン|line/i, "写真見積で送るもの", "安全な場所から撮れる木全体と周囲の写真、市町村をLINEでお送りください。門や通路が分かる写真もあると、搬出の条件を確認しやすくなります。", "guides/photo-estimate/"],
    [/事例|実績|施工|作業例/, "施工事例", "実際に作業した現場の写真と、建物や斜面などの条件を施工事例ページでご覧いただけます。", "works/"],
  ];

  function appendAnswer(title, message, url) {
    const block = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = title;
    const text = document.createElement("p");
    text.textContent = message;
    const source = document.createElement("a");
    source.href = url;
    source.textContent = "詳しい案内を見る";
    block.append(heading, text, source);
    output.append(block);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = query.value.normalize("NFKC").trim();
    if (!question) return;
    output.replaceChildren();
    line.hidden = false;
    if (/電線.{0,15}(接触|触れ|当た|切れ|垂れ)|(?:接触|触れ|当た).{0,15}電線/.test(question)) {
      line.hidden = true;
      appendAnswer("電線に木が触れている場合", "木や電線に近づかず、先に設備の管理者へ連絡してください。写真を撮るために近づく必要はありません。", "https://www.kansai-td.co.jp/faq/2/utility-poles-and-wires.html");
      return;
    }
    const matches = answers.filter(([pattern]) => pattern.test(question)).slice(0, 2);
    if (!matches.length) {
      appendAnswer("個別に確認します", "この案内では判断できません。市町村と困っていることをLINEでお知らせください。木全体と周囲の写真も、撮れる範囲でお送りください。", "guides/photo-estimate/");
      return;
    }
    for (const [, title, message, url] of matches) appendAnswer(title, message, url);
  });
})();
