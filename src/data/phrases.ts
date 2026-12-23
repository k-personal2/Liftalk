/* Liftalk — content data. Edit freely; every page reads only from here. */
export type CategoryId = "lift" | "tech" | "park" | "snow" | "trees" | "safe" | "wipeout" | "hype" | "after" | "break";
export type Level = "Beginner" | "Intermediate";

export interface Category {
  id: CategoryId;
  name: string;
  ja: string;
  color: string;
  ink: "light" | "dark";
  icon: string;
}

export interface Phrase {
  id: number;
  cat: CategoryId;
  level: Level;
  en: string;
  ja: string;
  /** Simplified Chinese (Mandarin). */
  zh: string;
  /** Hanyu Pinyin: one space-separated syllable per Han character in `zh` (tone marks; 一/不 marked as spoken). */
  pinyin: string;
  note: string;
  tags: string[];
  /** Optional: what gives the phrase a page worth its own search result. A phrase with `detail` gets an indexed page
   *  listed in the sitemap; without it the page is noindex and the phrase is searched via its category page.
   *  Too-short details fail the build (see PHRASE_DETAIL_MIN in src/lib/phrases.ts). */
  detail?: PhraseDetail;
}

export interface PhraseDetail {
  /** どこで・誰に・どんなときに言うか、言い方のコツ（2〜3文）。 */
  scene: string;
  /** 前後のやりとりの例。相手（them）とあなた（you）で1往復以上。 */
  dialog: { who: "you" | "them"; en: string; ja: string }[];
  /** 似た言い方と、その違い（任意）。 */
  similar?: { en: string; ja: string; diff: string }[];
}

export const CATEGORIES: Category[] = [
  {"id":"lift","name":"Lift Talk","ja":"リフト・仲間と話す","color":"#FF5A00","ink":"light","icon":"c-lift"},
  {"id":"tech","name":"Technique","ja":"滑りを教える","color":"#0E0E0E","ink":"light","icon":"c-tech"},
  {"id":"park","name":"Park & Terrain","ja":"パーク・地形","color":"#FFD21E","ink":"dark","icon":"c-park"},
  {"id":"snow","name":"Snow & Weather","ja":"雪と天気","color":"#3B8BD9","ink":"light","icon":"c-snow"},
  {"id":"trees","name":"Tree Runs","ja":"ツリーラン・林間","color":"#2F7D4F","ink":"light","icon":"c-trees"},
  {"id":"safe","name":"Safety & Directions","ja":"安全・方向","color":"#E01F1F","ink":"light","icon":"c-safe"},
  {"id":"wipeout","name":"Wipeouts","ja":"転倒・トラブル","color":"#6A4FC9","ink":"light","icon":"c-wipeout"},
  {"id":"hype","name":"Hype & Props","ja":"盛り上がる・褒める","color":"#D6336C","ink":"light","icon":"c-hype"},
  {"id":"after","name":"After Riding","ja":"滑った後","color":"#7A6A56","ink":"light","icon":"c-after"},
  {"id":"break","name":"Food & Breaks","ja":"食事・休憩","color":"#A85F0A","ink":"light","icon":"c-break"}
];

export const PHRASES: Phrase[] = [
  {"id":1,"cat":"safe","level":"Beginner","en":"Look ahead.","ja":"前を見て","zh":"看前面。","pinyin":"kàn qián miàn","note":"初心者と滑るとき、一番よく使う一言。視線を先に置かせる。","tags":["前","視線","look","ahead","safety","初心者"]},
  {"id":2,"cat":"park","level":"Beginner","en":"Keep your board flat.","ja":"板をフラットにして","zh":"板子放平。","pinyin":"bǎn zi fàng píng","note":"初めてBOXに入る人に。エッジを立てさせないための基本。","tags":["ボックス","box","フラット","flat","board","パーク","park"]},
  {"id":3,"cat":"park","level":"Beginner","en":"Don't use your edge.","ja":"エッジを立てないで","zh":"别立刃。","pinyin":"bié lì rèn","note":"BOXやレール上で。短く、強く言い切る。","tags":["ボックス","box","エッジ","edge","rail","パーク"]},
  {"id":4,"cat":"park","level":"Beginner","en":"Ride straight in.","ja":"そのまままっすぐ入って","zh":"直着滑进去。","pinyin":"zhí zhe huá jìn qù","note":"アプローチの指示。斜めに入らせない。","tags":["ボックス","box","まっすぐ","straight","approach","パーク"]},
  {"id":5,"cat":"park","level":"Intermediate","en":"You can hit this wall.","ja":"この壁で飛べるよ","zh":"这面墙可以起跳。","pinyin":"zhè miàn qiáng kě yǐ qǐ tiào","note":"hit = 当てる／飛ぶ。ジャンプ台にも使える。","tags":["壁","wall","hit","jump","パーク","park"]},
  {"id":6,"cat":"snow","level":"Intermediate","en":"There's some powder in the trees.","ja":"林の中にまだパウダーがあるよ","zh":"林子里还有粉雪。","pinyin":"lín zi lǐ hái yǒu fěn xuě","note":"trees = 林間。ツリーランの誘い文句。","tags":["パウダー","powder","林","trees","雪","snow"]},
  {"id":7,"cat":"snow","level":"Intermediate","en":"Yesterday's snow might be firm now.","ja":"昨日降った雪が固くなってるかも","zh":"昨天下的雪现在可能变硬了。","pinyin":"zuó tiān xià de xuě xiàn zài kě néng biàn yìng le","note":"firm = 締まった雪。icy より柔らかい表現。","tags":["雪","snow","固い","firm","powder","パウダー"]},
  {"id":8,"cat":"snow","level":"Beginner","en":"Watch out — icy patch.","ja":"気をつけて、アイスバーン","zh":"小心，有冰面。","pinyin":"xiǎo xīn yǒu bīng miàn","note":"アイスバーンは和製英語。icy patch が通じる。","tags":["アイス","icy","雪","snow","危ない","watch"]},
  {"id":9,"cat":"snow","level":"Intermediate","en":"Visibility is bad up top.","ja":"上は視界が悪いよ","zh":"上面能见度很差。","pinyin":"shàng miàn néng jiàn dù hěn chà","note":"吹雪・ホワイトアウトのとき。","tags":["視界","visibility","吹雪","weather","snow"]},
  {"id":10,"cat":"safe","level":"Beginner","en":"Let's go right from here.","ja":"ここから右に行こう","zh":"从这里往右走吧。","pinyin":"cóng zhè lǐ wǎng yòu zǒu ba","note":"分岐で。left に入れ替えるだけで使える。","tags":["右","right","方向","direction","safety"]},
  {"id":11,"cat":"safe","level":"Beginner","en":"Wait for me at the bottom.","ja":"下で待ってて","zh":"在下面等我。","pinyin":"zài xià miàn děng wǒ","note":"はぐれそうなときの定番。","tags":["待つ","wait","下","bottom","safety"]},
  {"id":12,"cat":"tech","level":"Beginner","en":"Bend your knees more.","ja":"もっと膝を曲げて","zh":"膝盖再弯一点。","pinyin":"xī gài zài wān yì diǎn","note":"一番シンプルな技術アドバイス。","tags":["膝","knees","technique","曲げる","bend"]},
  {"id":13,"cat":"tech","level":"Intermediate","en":"Put your weight on the front foot.","ja":"前足に体重をかけて","zh":"重心放在前脚。","pinyin":"zhòng xīn fàng zài qián jiǎo","note":"ターン導入の説明に。","tags":["体重","weight","前足","front","technique"]},
  {"id":14,"cat":"tech","level":"Intermediate","en":"Look where you want to go.","ja":"行きたい方向を見て","zh":"看你想去的方向。","pinyin":"kàn nǐ xiǎng qù de fāng xiàng","note":"目線でターンが変わることを伝える。","tags":["目線","look","technique","方向"]},
  {"id":15,"cat":"lift","level":"Beginner","en":"Is this your first time in Hokkaido?","ja":"北海道は初めて？","zh":"你是第一次来北海道吗？","pinyin":"nǐ shì dì yī cì lái běi hǎi dào ma","note":"リフトでの最初の一言。","tags":["北海道","hokkaido","初めて","first","lift","リフト"]},
  {"id":16,"cat":"lift","level":"Beginner","en":"Where do you usually ride?","ja":"どこで滑ってるの？","zh":"你平时在哪里滑雪？","pinyin":"nǐ píng shí zài nǎ lǐ huá xuě","note":"ride = 滑る。ski/snowboard どちらでも。","tags":["どこ","where","滑る","ride","lift","リフト"]},
  {"id":17,"cat":"lift","level":"Beginner","en":"Let's meet at the gondola.","ja":"ゴンドラのとこで集合","zh":"在缆车那里集合。","pinyin":"zài lǎn chē nà lǐ jí hé","note":"集合場所を決めるとき。","tags":["ゴンドラ","gondola","集合","meet","lift"]},
  {"id":18,"cat":"after","level":"Beginner","en":"That run was insane.","ja":"今のヤバかった","zh":"刚才那趟太爽了。","pinyin":"gāng cái nà tàng tài shuǎng le","note":"褒めるときの一言。sick / unreal も同じ。","tags":["ヤバい","insane","run","after","最高"]},
  {"id":19,"cat":"after","level":"Beginner","en":"Let's take one more run.","ja":"もう一本行こう","zh":"再滑一趟吧。","pinyin":"zài huá yí tàng ba","note":"one more run = もう一本。","tags":["もう一本","run","again","after"]},
  {"id":20,"cat":"after","level":"Beginner","en":"My legs are done.","ja":"脚がもう限界","zh":"腿已经不行了。","pinyin":"tuǐ yǐ jīng bù xíng le","note":"done = 終わってる。休憩の合図に。","tags":["脚","legs","疲れた","tired","after"]},
  {"id":21,"cat":"lift","level":"Beginner","en":"You ready?","ja":"準備いい？","zh":"准备好了吗？","pinyin":"zhǔn bèi hǎo le ma","note":"滑り出す前の声かけ。Ready? だけでも通じる。","tags":["準備","ready","出発","スタート"]},
  {"id":22,"cat":"lift","level":"Beginner","en":"Let's do this!","ja":"よし、行こう！","zh":"好，冲吧！","pinyin":"hǎo chōng ba","note":"気合いを入れて滑り出すときの決まり文句。","tags":["行こう","気合い","go","start"]},
  {"id":23,"cat":"lift","level":"Intermediate","en":"Who's dropping first?","ja":"誰から滑る？","zh":"谁先滑？","pinyin":"shéi xiān huá","note":"drop (in) = 斜面に滑り込む。順番を決めるときに。","tags":["順番","誰から","drop","first"]},
  {"id":24,"cat":"lift","level":"Beginner","en":"You go first.","ja":"先に行っていいよ","zh":"你先滑吧。","pinyin":"nǐ xiān huá ba","note":"順番を譲るとき。Go ahead. でもOK。","tags":["先に","順番","first","go ahead"]},
  {"id":25,"cat":"lift","level":"Beginner","en":"I'll follow you.","ja":"後ろからついていくよ","zh":"我跟在你后面。","pinyin":"wǒ gēn zài nǐ hòu miàn","note":"初めてのコースで、相手に先導してもらうとき。","tags":["ついていく","後ろ","follow"]},
  {"id":26,"cat":"lift","level":"Intermediate","en":"Follow my line.","ja":"俺のラインについてきて","zh":"跟着我的线路滑。","pinyin":"gēn zhe wǒ de xiàn lù huá","note":"line = 滑るコース取り。案内役になるときに。","tags":["ライン","ついてきて","line","follow"]},
  {"id":27,"cat":"lift","level":"Beginner","en":"Let's take turns.","ja":"順番に行こう","zh":"我们轮流来吧。","pinyin":"wǒ men lún liú lái ba","note":"take turns = 交代でやる。一人ずつ滑る、撮影を交代するときにも。","tags":["順番","交代","turns"]},
  {"id":28,"cat":"lift","level":"Beginner","en":"See you at the bottom.","ja":"下で会おう","zh":"下面见。","pinyin":"xià miàn jiàn","note":"先に滑り出す人が残す一言。bottom = 斜面の下。","tags":["下","集合","待ち合わせ","bottom"]},
  {"id":29,"cat":"lift","level":"Intermediate","en":"Let's regroup down there.","ja":"下で集合しよう","zh":"在下面集合吧。","pinyin":"zài xià miàn jí hé ba","note":"regroup = いったん集まり直す。グループで滑るときの合図。","tags":["集合","下","グループ","regroup"]},
  {"id":30,"cat":"lift","level":"Intermediate","en":"One more lap?","ja":"もう一本行く？","zh":"再来一趟？","pinyin":"zài lái yí tàng","note":"lap = リフトで上がって滑り降りる1周。One more run? と同じ。","tags":["もう一本","lap","run","again"]},
  {"id":31,"cat":"snow","level":"Intermediate","en":"It's dumping!","ja":"めっちゃ雪降ってる！","zh":"雪下得好大！","pinyin":"xuě xià de hǎo dà","note":"dump = 雪がドカッと降ること。大雪の日の第一声。","tags":["大雪","降ってる","dumping","雪","powder"]},
  {"id":32,"cat":"snow","level":"Beginner","en":"It's so deep!","ja":"めちゃくちゃ深い！","zh":"雪好深！","pinyin":"xuě hǎo shēn","note":"パウダーが深い日に。deep = 雪が深い。","tags":["深い","パウダー","deep","powder"]},
  {"id":33,"cat":"snow","level":"Beginner","en":"This snow is insane!","ja":"この雪ヤバい！","zh":"这雪太绝了！","pinyin":"zhè xuě tài jué le","note":"insane = ヤバい（良い意味）。雪質を絶賛するとき。","tags":["ヤバい","雪質","insane"]},
  {"id":34,"cat":"snow","level":"Intermediate","en":"It's bottomless!","ja":"底なしパウダーだ！","zh":"深不见底的粉雪！","pinyin":"shēn bú jiàn dǐ de fěn xuě","note":"板が底に当たらないほど深い、最高のパウダーへの褒め言葉。","tags":["底なし","パウダー","bottomless","powder"]},
  {"id":35,"cat":"snow","level":"Beginner","en":"So fluffy!","ja":"めっちゃフワフワ！","zh":"好蓬松！","pinyin":"hǎo péng sōng","note":"軽くて柔らかい雪に。fluffy = ふわふわ。","tags":["フワフワ","軽い","パウダー","fluffy"]},
  {"id":36,"cat":"snow","level":"Intermediate","en":"It's blower pow!","ja":"超軽いパウダーだ！","zh":"超轻的粉雪！","pinyin":"chāo qīng de fěn xuě","note":"blower pow = 吹けば舞うほど軽いパウダー。pow は powder の略。","tags":["軽い","パウダー","スラング","blower","pow","powder"]},
  {"id":37,"cat":"snow","level":"Beginner","en":"It's a bit heavy.","ja":"ちょっと重い雪だね","zh":"雪有点重。","pinyin":"xuě yǒu diǎn zhòng","note":"水分が多く重たい雪に。湿った雪は wet snow とも言う。","tags":["重い","湿雪","雪質","heavy"]},
  {"id":38,"cat":"snow","level":"Intermediate","en":"It's pretty tracked out.","ja":"かなり荒らされてるね","zh":"已经被滑得很乱了。","pinyin":"yǐ jīng bèi huá de hěn luàn le","note":"tracked out = 新雪にシュプールが入りきった状態。","tags":["荒れてる","新雪","雪質","tracked"]},
  {"id":39,"cat":"snow","level":"Beginner","en":"There's still fresh snow over there.","ja":"あっちにまだ新雪あるよ","zh":"那边还有新雪。","pinyin":"nà biān hái yǒu xīn xuě","note":"fresh snow = 新雪。誰も滑っていない場所を見つけたときに。","tags":["新雪","まだ","パウダー","fresh","powder"]},
  {"id":128,"cat":"snow","level":"Intermediate","en":"Let's go find some untracked snow.","ja":"誰も滑っていない新雪を探しに行こう","zh":"去找没人滑过的新雪吧。","pinyin":"qù zhǎo méi rén huá guo de xīn xuě ba","note":"untracked = まだ誰のシュプールも入っていない雪。tracked out（荒らされた状態）の反対。","tags":["新雪","ノートラック","パウダー","探す","untracked","powder"]},
  {"id":40,"cat":"snow","level":"Intermediate","en":"That was a face shot!","ja":"顔まで雪かぶった！","zh":"雪都扑到脸上了！","pinyin":"xuě dōu pū dào liǎn shang le","note":"face shot = 深雪で舞い上がった雪が顔に当たること。最高のパウダーの証。","tags":["顔","パウダー","スラング","face shot"]},
  {"id":41,"cat":"snow","level":"Intermediate","en":"It's super hard-packed here!","ja":"ここ、雪めっちゃ硬いわ！","zh":"这里的雪压得好硬！","pinyin":"zhè lǐ de xuě yā de hǎo yìng","note":"hard-packed = 圧雪されて硬く締まった雪。","tags":["硬い","圧雪","雪質","hard-packed"]},
  {"id":42,"cat":"snow","level":"Beginner","en":"It's really icy here!","ja":"ここ、めっちゃアイスバーンだ！","zh":"这里全是冰！","pinyin":"zhè lǐ quán shì bīng","note":"アイスバーンは和製英語。icy で伝わる。","tags":["アイス","アイスバーン","硬い","危ない","icy"]},
  {"id":43,"cat":"snow","level":"Intermediate","en":"The snow is rock hard!","ja":"雪がカチカチだ！","zh":"雪硬得像石头！","pinyin":"xuě yìng de xiàng shí tou","note":"rock hard = 石のように硬い。朝イチや冷え込んだ日に。","tags":["カチカチ","硬い","雪質","rock hard"]},
  {"id":44,"cat":"snow","level":"Intermediate","en":"The snow is really crusty.","ja":"雪面がガリガリだね","zh":"雪面结了一层硬壳。","pinyin":"xuě miàn jié le yì céng yìng ké","note":"crusty = 表面が固まってガリガリした雪。crust はその雪面のこと。","tags":["ガリガリ","クラスト","雪質","crusty"]},
  {"id":45,"cat":"park","level":"Beginner","en":"Which line are you taking?","ja":"どのライン行く？","zh":"你走哪条线？","pinyin":"nǐ zǒu nǎ tiáo xiàn","note":"滑り出す前に、お互いのコース取りを確認するとき。","tags":["ライン","どこ","コース","line"]},
  {"id":46,"cat":"safe","level":"Beginner","en":"I'm going left.","ja":"左から行くよ","zh":"我走左边。","pinyin":"wǒ zǒu zuǒ biān","note":"自分の進路を宣言してぶつからないように。right に替えても使える。","tags":["左","方向","left","direction"]},
  {"id":47,"cat":"safe","level":"Beginner","en":"Stay to the right.","ja":"右側をキープして","zh":"靠右边滑。","pinyin":"kào yòu biān huá","note":"stay to the ~ = ~側を保つ。危ない場所を避けさせるときに。","tags":["右","キープ","方向","right","direction"]},
  {"id":48,"cat":"park","level":"Intermediate","en":"That line looks sick!","ja":"あのライン最高そう！","zh":"那条线看起来好棒！","pinyin":"nà tiáo xiàn kàn qǐ lái hǎo bàng","note":"sick = 最高（スラング）。滑りたいラインを見つけたとき。","tags":["ライン","最高","line","sick"]},
  {"id":49,"cat":"park","level":"Intermediate","en":"There's a nice drop over there.","ja":"あそこにいいドロップあるね","zh":"那边有个不错的落差。","pinyin":"nà biān yǒu ge bú cuò de luò chā","note":"drop = 飛び降りられる段差・崖。","tags":["ドロップ","段差","崖","drop"]},
  {"id":50,"cat":"park","level":"Intermediate","en":"Let's hit that ridge.","ja":"あの尾根行こう","zh":"去那条山脊吧。","pinyin":"qù nà tiáo shān jǐ ba","note":"ridge = 尾根。hit = （地形に）行く・当てる。","tags":["尾根","地形","ridge","hit"]},
  {"id":51,"cat":"park","level":"Intermediate","en":"There's a natural kicker.","ja":"天然のキッカーがある","zh":"有个天然跳台。","pinyin":"yǒu ge tiān rán tiào tái","note":"kicker = ジャンプ台。natural = 人工ではない自然地形のもの。","tags":["キッカー","ジャンプ","地形","kicker","jump"]},
  {"id":52,"cat":"safe","level":"Beginner","en":"Watch out for that flat section.","ja":"あの平坦なところ気をつけて","zh":"小心那段平地。","pinyin":"xiǎo xīn nà duàn píng dì","note":"flat = 平らな場所。スノーボードは止まりやすいので先に伝えておく。","tags":["平坦","フラット","注意","flat","watch"]},
  {"id":53,"cat":"park","level":"Intermediate","en":"We can traverse across.","ja":"横移動で行けるね","zh":"可以横切过去。","pinyin":"kě yǐ héng qiē guò qù","note":"traverse = 斜面を横切るように移動すること。","tags":["横移動","トラバース","地形","traverse"]},
  {"id":54,"cat":"park","level":"Intermediate","en":"Let's scope it out first.","ja":"まず下見しよう","zh":"先看看地形吧。","pinyin":"xiān kàn kan dì xíng ba","note":"scope out = 下見する。ドロップやジャンプの前に。","tags":["下見","確認","ジャンプ","scope"]},
  {"id":55,"cat":"safe","level":"Beginner","en":"Don't go that way!","ja":"そっちに行っちゃダメ！","zh":"别往那边去！","pinyin":"bié wǎng nà biān qù","note":"とっさに止めるときの一言。短く強く言う。","tags":["ダメ","方向","危ない","止める","way"]},
  {"id":56,"cat":"safe","level":"Beginner","en":"Not that way!","ja":"そっちじゃない！","zh":"不是那边！","pinyin":"bú shì nà biān","note":"道を間違えそうな仲間に。危険というより「方向が違う」。","tags":["違う","方向","way","direction"]},
  {"id":57,"cat":"safe","level":"Beginner","en":"Don't go that way! It's dangerous!","ja":"そっちは危ないから行くな！","zh":"别去那边！很危险！","pinyin":"bié qù nà biān hěn wēi xiǎn","note":"理由まで伝えたいときに。dangerous = 危険。","tags":["危ない","危険","方向","dangerous","way"]},
  {"id":58,"cat":"park","level":"Intermediate","en":"You gonna hit that?","ja":"あれ飛ぶの？","zh":"你要跳那个吗？","pinyin":"nǐ yào tiào nà ge ma","note":"gonna = going to。ジャンプやドロップに挑戦するか聞くとき。","tags":["飛ぶ","ジャンプ","hit","jump"]},
  {"id":59,"cat":"park","level":"Intermediate","en":"How big is the drop?","ja":"ドロップ何メートルくらい？","zh":"落差有多高？","pinyin":"luò chā yǒu duō gāo","note":"big で高さを聞く。答えは It's about three meters. のように。","tags":["ドロップ","高さ","何メートル","drop"]},
  {"id":60,"cat":"park","level":"Beginner","en":"Check the landing.","ja":"ランディング確認して","zh":"先看看落地区。","pinyin":"xiān kàn kan luò dì qū","note":"landing = 着地点。飛ぶ前に必ず見ておく場所。","tags":["着地","ランディング","確認","ジャンプ","landing"]},
  {"id":61,"cat":"park","level":"Beginner","en":"The landing looks good.","ja":"着地よさそう","zh":"落地区看起来不错。","pinyin":"luò dì qū kàn qǐ lái bú cuò","note":"下見のあとにGOサインを出すとき。","tags":["着地","ランディング","ジャンプ","landing"]},
  {"id":62,"cat":"park","level":"Beginner","en":"You need more speed.","ja":"もっとスピード必要だよ","zh":"速度得再快一点。","pinyin":"sù dù děi zài kuài yì diǎn","note":"飛距離が足りない人へのアドバイス。","tags":["スピード","ジャンプ","アドバイス","speed"]},
  {"id":63,"cat":"park","level":"Intermediate","en":"I came up short.","ja":"飛距離足りなかった","zh":"跳得不够远。","pinyin":"tiào de bú gòu yuǎn","note":"come up short = 届かない。ナックルに落ちたときなど。","tags":["飛距離","足りない","ジャンプ","short"]},
  {"id":64,"cat":"park","level":"Intermediate","en":"I overshot it.","ja":"飛びすぎた","zh":"跳过头了。","pinyin":"tiào guò tóu le","note":"overshoot = 行きすぎる。着地点を越えてフラットに落ちたとき。","tags":["飛びすぎ","ジャンプ","overshoot"]},
  {"id":65,"cat":"park","level":"Intermediate","en":"I stomped it!","ja":"完璧に決まった！","zh":"完美落地！","pinyin":"wán měi luò dì","note":"stomp = 着地をビタッと決める。スラングだが定番の言い方。","tags":["決まった","着地","スラング","stomp"]},
  {"id":66,"cat":"park","level":"Intermediate","en":"I totally bailed.","ja":"完全に失敗した","zh":"我完全失败了。","pinyin":"wǒ wán quán shī bài le","note":"bail = 途中で失敗する・転ぶ。","tags":["失敗","転倒","スラング","bail"]},
  {"id":67,"cat":"park","level":"Beginner","en":"That was huge!","ja":"めっちゃ飛んだな！","zh":"跳得好高！","pinyin":"tiào de hǎo gāo","note":"huge = 大きい。高く・遠く飛んだ仲間に。","tags":["飛んだ","ジャンプ","褒める","huge"]},
  {"id":68,"cat":"park","level":"Beginner","en":"Let's hit that wall.","ja":"あの壁当てよう","zh":"去冲那面墙吧。","pinyin":"qù chōng nà miàn qiáng ba","note":"hit = 地形に当てる。壁を使って遊ぼうという誘い。","tags":["壁","地形","wall","hit"]},
  {"id":69,"cat":"park","level":"Intermediate","en":"There's a nice hip over there.","ja":"あそこにいいヒップがある","zh":"那边有个不错的侧跳台。","pinyin":"nà biān yǒu ge bú cuò de cè tiào tái","note":"hip = 斜め方向に飛び出して着地するジャンプ・地形。","tags":["ヒップ","地形","ジャンプ","hip"]},
  {"id":70,"cat":"park","level":"Intermediate","en":"Look at that pillow!","ja":"あのピロー見て！","zh":"快看那个雪包！","pinyin":"kuài kàn nà ge xuě bāo","note":"pillow = 岩や切り株に雪が積もったクッション状の地形。","tags":["ピロー","地形","パウダー","pillow"]},
  {"id":71,"cat":"park","level":"Intermediate","en":"Let's pop off that lip.","ja":"あのリップで飛ぼう","zh":"从那个边缘跳起来吧。","pinyin":"cóng nà ge biān yuán tiào qǐ lái ba","note":"pop = オーリーで弾く。lip = 地形やジャンプの縁。","tags":["リップ","飛ぶ","ジャンプ","lip","pop"]},
  {"id":72,"cat":"park","level":"Intermediate","en":"That mushroom looks fun.","ja":"あのマッシュ楽しそう","zh":"那个蘑菇雪包看起来好好玩。","pinyin":"nà ge mó gu xuě bāo kàn qǐ lái hǎo hǎo wán","note":"mushroom = きのこ状に雪が積もった地形。マッシュは日本での略し方。","tags":["マッシュ","地形","mushroom"]},
  {"id":73,"cat":"park","level":"Intermediate","en":"I wanna slash that bank.","ja":"あのバンクでスラッシュしたい","zh":"我想在那个坡面上甩雪。","pinyin":"wǒ xiǎng zài nà ge pō miàn shang shuǎi xuě","note":"slash = 雪を巻き上げるターン。bank = 斜めに盛り上がった壁。","tags":["スラッシュ","バンク","地形","slash","bank"]},
  {"id":74,"cat":"park","level":"Intermediate","en":"You can get some air off that.","ja":"あそこから飛べるよ","zh":"那里可以飞起来。","pinyin":"nà lǐ kě yǐ fēi qǐ lái","note":"get air = 空中に飛ぶ。off that = あそこから。","tags":["飛べる","ジャンプ","air","jump"]},
  {"id":75,"cat":"park","level":"Intermediate","en":"That transition is smooth.","ja":"あのつなぎ、滑らかだね","zh":"那段过渡很顺。","pinyin":"nà duàn guò dù hěn shùn","note":"transition = 斜度が切り替わるつなぎ目。トランジとも呼ぶ。","tags":["トランジション","つなぎ","地形","transition"]},
  {"id":76,"cat":"park","level":"Intermediate","en":"I almost caught an edge.","ja":"エッジ引っかけそうになった","zh":"差点卡刃了。","pinyin":"chà diǎn kǎ rèn le","note":"catch an edge = エッジが雪面に引っかかること。逆エッジもこれ。","tags":["エッジ","引っかけ","転倒","edge"]},
  {"id":77,"cat":"park","level":"Intermediate","en":"That was a fun little feature.","ja":"あの地形、ちょっと楽しかったね","zh":"那个小地形挺好玩的。","pinyin":"nà ge xiǎo dì xíng tǐng hǎo wán de","note":"feature = ジャンプや壁など、遊べる地形・アイテム全般。","tags":["地形","楽しい","feature"]},
  {"id":78,"cat":"trees","level":"Beginner","en":"Let's hit the trees.","ja":"ツリーラン行こう","zh":"去滑树林吧。","pinyin":"qù huá shù lín ba","note":"hit the trees = 林に入る。ツリーランの誘い。","tags":["ツリーラン","林","林間","trees"]},
  {"id":79,"cat":"trees","level":"Intermediate","en":"It's pretty tight in there.","ja":"あそこ木の間隔が狭いね","zh":"那里面树挺密的。","pinyin":"nà lǐ miàn shù tǐng mì de","note":"tight = 狭い。木が密な林に。","tags":["狭い","木","林","tight"]},
  {"id":80,"cat":"trees","level":"Beginner","en":"Watch the branches.","ja":"枝に気をつけて","zh":"小心树枝。","pinyin":"xiǎo xīn shù zhī","note":"watch = 気をつける。顔の高さの枝に注意を促す。","tags":["枝","注意","林","branches"]},
  {"id":81,"cat":"trees","level":"Intermediate","en":"There's a nice gap here.","ja":"ここにいい隙間がある","zh":"这里有个不错的空隙。","pinyin":"zhè lǐ yǒu ge bú cuò de kòng xì","note":"gap = 木と木の間の抜けられるスペース。","tags":["隙間","木","林","gap"]},
  {"id":82,"cat":"trees","level":"Beginner","en":"Don't lose sight of me.","ja":"見失わないでね","zh":"别跟丢了。","pinyin":"bié gēn diū le","note":"lose sight of = 見失う。林の中ではぐれないように。","tags":["見失う","はぐれる","林","sight"]},
  {"id":83,"cat":"trees","level":"Beginner","en":"Let's keep some distance.","ja":"少し間隔空けよう","zh":"保持点距离吧。","pinyin":"bǎo chí diǎn jù lí ba","note":"前の人に突っ込まないよう、距離を保つ合図。","tags":["間隔","距離","安全","distance"]},
  {"id":84,"cat":"trees","level":"Intermediate","en":"It's opening up.","ja":"開けてきたね","zh":"视野开阔起来了。","pinyin":"shì yě kāi kuò qǐ lái le","note":"open up = 視界や地形が開ける。林を抜けるあたりで。","tags":["開ける","林","open"]},
  {"id":85,"cat":"trees","level":"Beginner","en":"I got stuck in the deep snow.","ja":"深雪にはまった","zh":"我陷进深雪里了。","pinyin":"wǒ xiàn jìn shēn xuě lǐ le","note":"get stuck = はまって動けなくなる。","tags":["はまった","深雪","パウダー","stuck"]},
  {"id":86,"cat":"trees","level":"Intermediate","en":"I had to hike out.","ja":"歩いて脱出した","zh":"我只好走出来了。","pinyin":"wǒ zhǐ hǎo zǒu chū lái le","note":"hike out = 歩いて抜け出す。平地で止まってしまったときにも。","tags":["歩く","脱出","ハイク","hike"]},
  {"id":87,"cat":"trees","level":"Intermediate","en":"That tree run was sick!","ja":"あのツリーラン最高だった！","zh":"刚才的树林太爽了！","pinyin":"gāng cái de shù lín tài shuǎng le","note":"sick = 最高（スラング）。滑り終わりの感想に。","tags":["ツリーラン","最高","sick","trees"]},
  {"id":88,"cat":"hype","level":"Beginner","en":"That was sick!","ja":"今のヤバかった！","zh":"刚才太牛了！","pinyin":"gāng cái tài niú le","note":"sick = 最高。仲間の滑りを褒める定番。","tags":["ヤバい","褒める","最高","sick"]},
  {"id":89,"cat":"hype","level":"Intermediate","en":"You crushed it!","ja":"めっちゃ決まったね！","zh":"你太强了！","pinyin":"nǐ tài qiáng le","note":"crush it = 完璧にやってのける。","tags":["決まった","褒める","crush"]},
  {"id":90,"cat":"hype","level":"Beginner","en":"Nice line!","ja":"いいラインだった！","zh":"线路选得好！","pinyin":"xiàn lù xuǎn de hǎo","note":"コース取りがうまかった人に。","tags":["ライン","褒める","line"]},
  {"id":91,"cat":"hype","level":"Beginner","en":"That was clean!","ja":"めっちゃきれいに決まった！","zh":"好干净利落！","pinyin":"hǎo gān jìng lì luò","note":"clean = ミスなくきれい。トリックや着地に。","tags":["きれい","褒める","着地","clean"]},
  {"id":92,"cat":"hype","level":"Intermediate","en":"You sent it!","ja":"思いっきり攻めたね！","zh":"你冲得真猛！","pinyin":"nǐ chōng de zhēn měng","note":"send it = 思い切って攻める。大きく飛んだ人へ。","tags":["攻めた","褒める","スラング","send"]},
  {"id":93,"cat":"hype","level":"Intermediate","en":"That was sketchy!","ja":"今の危なっかしかった！","zh":"刚才好险！","pinyin":"gāng cái hǎo xiǎn","note":"sketchy = 危なっかしい。冗談まじりにも使う。","tags":["危ない","スラング","sketchy"]},
  {"id":94,"cat":"hype","level":"Beginner","en":"No way!","ja":"マジかよ！","zh":"不会吧！","pinyin":"bú huì ba","note":"信じられないものを見たときのリアクション。","tags":["マジ","驚き","リアクション","no way"]},
  {"id":95,"cat":"hype","level":"Beginner","en":"Dude, that was insane!","ja":"おい、今のヤバすぎ！","zh":"哥们，刚才太疯狂了！","pinyin":"gē men gāng cái tài fēng kuáng le","note":"dude = おい・お前。仲間内で男女問わず使われる。","tags":["ヤバい","褒める","insane","dude"]},
  {"id":96,"cat":"hype","level":"Beginner","en":"You made it look easy.","ja":"めっちゃ簡単そうにやるね","zh":"你做得好轻松啊。","pinyin":"nǐ zuò de hǎo qīng sōng a","note":"難しいことを軽々やった人への褒め言葉。","tags":["簡単","褒める","easy"]},
  {"id":97,"cat":"hype","level":"Beginner","en":"I wish I got that on camera!","ja":"動画撮っとけばよかった！","zh":"早知道录下来了！","pinyin":"zǎo zhī dào lù xià lái le","note":"撮り逃したときの悔しさに。get ~ on camera = カメラに収める。","tags":["動画","撮影","撮る","camera"]},
  {"id":98,"cat":"wipeout","level":"Beginner","en":"You good?","ja":"大丈夫？","zh":"你没事吧？","pinyin":"nǐ méi shì ba","note":"Are you good? の略。転んだ仲間への第一声。","tags":["大丈夫","転倒","心配","good"]},
  {"id":99,"cat":"wipeout","level":"Beginner","en":"I'm good!","ja":"大丈夫！","zh":"我没事！","pinyin":"wǒ méi shì","note":"聞かれたらまずこれ。All good! も同じ意味。","tags":["大丈夫","返事","good"]},
  {"id":100,"cat":"wipeout","level":"Intermediate","en":"I ate it!","ja":"派手にコケた！","zh":"摔了个大跟头！","pinyin":"shuāi le ge dà gēn tou","note":"eat it = 派手に転ぶ（スラング）。","tags":["転んだ","コケた","転倒","スラング","ate"]},
  {"id":101,"cat":"wipeout","level":"Intermediate","en":"I tomahawked!","ja":"縦回転で転がった！","zh":"我连滚带翻地摔下去了！","pinyin":"wǒ lián gǔn dài fān de shuāi xià qù le","note":"tomahawk = 斜面を縦に転がり落ちる転び方。","tags":["転倒","回転","コケた","tomahawk"]},
  {"id":102,"cat":"wipeout","level":"Beginner","en":"I lost a ski.","ja":"板が片方外れた","zh":"掉了一只雪板。","pinyin":"diào le yì zhī xuě bǎn","note":"スキーで板が外れたとき。lost = なくした・外れた。","tags":["板","外れた","スキー","ski"]},
  {"id":103,"cat":"wipeout","level":"Intermediate","en":"My binding popped off.","ja":"ビンディングが外れた","zh":"固定器脱开了。","pinyin":"gù dìng qì tuō kāi le","note":"pop off = パチンと外れる。","tags":["ビンディング","外れた","binding"]},
  {"id":104,"cat":"wipeout","level":"Beginner","en":"I'm buried!","ja":"雪に埋まった！","zh":"我被雪埋了！","pinyin":"wǒ bèi xuě mái le","note":"buried = 埋まった。深雪で転んで抜け出せないとき。","tags":["埋まった","深雪","パウダー","buried"]},
  {"id":105,"cat":"wipeout","level":"Beginner","en":"Give me a sec.","ja":"ちょっと待って","zh":"等我一下。","pinyin":"děng wǒ yí xià","note":"sec = second（秒）の略。少し待ってほしいとき。","tags":["待って","ちょっと","sec"]},
  {"id":106,"cat":"wipeout","level":"Beginner","en":"My legs are cooked.","ja":"足がもう限界","zh":"腿已经废了。","pinyin":"tuǐ yǐ jīng fèi le","note":"cooked = 疲れ切った（スラング）。dead や done とも言う。","tags":["足","疲れた","限界","cooked","tired"]},
  {"id":107,"cat":"wipeout","level":"Beginner","en":"Let's take a break.","ja":"ちょっと休もう","zh":"休息一下吧。","pinyin":"xiū xi yí xià ba","note":"take a break = 休憩する。","tags":["休憩","休む","break"]},
  {"id":108,"cat":"safe","level":"Beginner","en":"Let's go one at a time.","ja":"一人ずつ行こう","zh":"一个一个来吧。","pinyin":"yí gè yí gè lái ba","note":"危ない斜面では一人ずつ。one at a time = 一度に一人。","tags":["一人ずつ","順番","安全","one at a time"]},
  {"id":109,"cat":"safe","level":"Intermediate","en":"Wait until I'm clear.","ja":"俺が抜けるまで待って","zh":"等我滑开了再走。","pinyin":"děng wǒ huá kāi le zài zǒu","note":"clear = 危ない場所を抜けた状態。","tags":["待って","安全","順番","clear"]},
  {"id":110,"cat":"safe","level":"Beginner","en":"Is everyone here?","ja":"全員いる？","zh":"人都到齐了吗？","pinyin":"rén dōu dào qí le ma","note":"集合したときの人数確認。","tags":["全員","集合","確認","everyone"]},
  {"id":111,"cat":"safe","level":"Beginner","en":"Where's Mike?","ja":"マイクどこ？","zh":"迈克在哪里？","pinyin":"mài kè zài nǎ lǐ","note":"Mike を仲間の名前に替えて。はぐれた人を探すとき。","tags":["どこ","はぐれた","探す","where"]},
  {"id":112,"cat":"safe","level":"Beginner","en":"Stay where you are.","ja":"そこにいて","zh":"待在原地别动。","pinyin":"dāi zài yuán dì bié dòng","note":"はぐれたとき、動き回らないよう伝える。","tags":["そこにいて","待って","はぐれた","stay"]},
  {"id":113,"cat":"safe","level":"Intermediate","en":"Don't drop yet!","ja":"まだ滑り出さないで！","zh":"先别滑下去！","pinyin":"xiān bié huá xià qù","note":"drop = 滑り出す。合図があるまで待たせるとき。","tags":["待って","まだ","安全","drop"]},
  {"id":114,"cat":"safe","level":"Beginner","en":"There's a cliff below.","ja":"下に崖がある","zh":"下面有悬崖。","pinyin":"xià miàn yǒu xuán yá","note":"cliff = 崖。下から見えない段差を伝える大事な一言。","tags":["崖","危ない","下","cliff"]},
  {"id":115,"cat":"safe","level":"Intermediate","en":"That slope looks unstable.","ja":"あの斜面、不安定そう","zh":"那个坡看起来不稳。","pinyin":"nà ge pō kàn qǐ lái bù wěn","note":"unstable = 不安定。雪崩の危険を感じたときに。","tags":["斜面","不安定","雪崩","危険","unstable"]},
  {"id":116,"cat":"safe","level":"Beginner","en":"Let's take the safer line.","ja":"安全なラインにしよう","zh":"走安全一点的线路吧。","pinyin":"zǒu ān quán yì diǎn de xiàn lù ba","note":"safer = より安全な。無理をしない判断を伝えるとき。","tags":["安全","ライン","safer","line"]},
  {"id":117,"cat":"safe","level":"Beginner","en":"Let's head back.","ja":"戻ろう","zh":"回去吧。","pinyin":"huí qù ba","note":"head back = 戻る。天気やコンディションが悪いときに。","tags":["戻る","引き返す","head back"]},
  {"id":118,"cat":"after","level":"Beginner","en":"That was the best run today!","ja":"今日一番の一本だった！","zh":"这是今天最棒的一趟！","pinyin":"zhè shì jīn tiān zuì bàng de yí tàng","note":"run = 一本の滑り。","tags":["一番","最高","best","run"]},
  {"id":119,"cat":"after","level":"Beginner","en":"I'm so stoked!","ja":"めっちゃテンション上がってる！","zh":"我太兴奋了！","pinyin":"wǒ tài xīng fèn le","note":"stoked = 最高に興奮している（スラング）。","tags":["テンション","嬉しい","スラング","stoked"]},
  {"id":120,"cat":"after","level":"Beginner","en":"Let's do that again!","ja":"もう一回行こう！","zh":"再来一次！","pinyin":"zài lái yí cì","note":"同じコースをもう一度滑りたいとき。","tags":["もう一回","もう一本","again"]},
  {"id":121,"cat":"after","level":"Intermediate","en":"That was worth the hike.","ja":"登った甲斐があった","zh":"爬上来值了。","pinyin":"pá shàng lái zhí le","note":"worth = ~する価値がある。hike = 歩いて登ること。","tags":["甲斐","ハイク","worth","hike"]},
  {"id":122,"cat":"after","level":"Beginner","en":"My legs are dead.","ja":"足が完全に終わった","zh":"腿彻底废了。","pinyin":"tuǐ chè dǐ fèi le","note":"dead = もう動かない。cooked や done と同じ意味。","tags":["足","疲れた","限界","dead","tired"]},
  {"id":123,"cat":"after","level":"Beginner","en":"We found some good snow.","ja":"いい雪当てたね","zh":"找到好雪了。","pinyin":"zhǎo dào hǎo xuě le","note":"いいコンディションに当たった日の振り返りに。","tags":["いい雪","雪","パウダー","snow"]},
  {"id":124,"cat":"after","level":"Intermediate","en":"Let's check the footage.","ja":"動画確認しよう","zh":"看看视频吧。","pinyin":"kàn kan shì pín ba","note":"footage = 撮った映像。","tags":["動画","撮影","確認","footage"]},
  {"id":125,"cat":"after","level":"Beginner","en":"Did you get my jump?","ja":"俺のジャンプ撮れた？","zh":"我的跳跃拍到了吗？","pinyin":"wǒ de tiào yuè pāi dào le ma","note":"get = 撮る。撮影してくれた仲間に。","tags":["撮れた","動画","ジャンプ","撮影","jump"]},
  {"id":126,"cat":"after","level":"Beginner","en":"Let's grab a beer later.","ja":"あとでビール飲もう","zh":"晚点去喝啤酒吧。","pinyin":"wǎn diǎn qù hē pí jiǔ ba","note":"grab a beer = 軽く一杯飲む。アフタースキーの誘い。","tags":["ビール","飲む","アフター","beer"]},
  {"id":127,"cat":"after","level":"Beginner","en":"What a day!","ja":"最高の一日だった！","zh":"今天太爽了！","pinyin":"jīn tiān tài shuǎng le","note":"一日の締めくくりに。","tags":["最高","一日","day"]},
  {"id":129,"cat":"tech","level":"Beginner","en":"Keep your upper body relaxed.","ja":"上半身の力を抜いて","zh":"上半身放松。","pinyin":"shàng bàn shēn fàng sōng","note":"力むと板が思うように動かない。relaxed = 力が抜けた状態。","tags":["上半身","力を抜く","リラックス","relaxed","upper body","technique"]},
  {"id":130,"cat":"tech","level":"Beginner","en":"Don't look down at your feet.","ja":"足元を見ないで","zh":"别看脚下。","pinyin":"bié kàn jiǎo xià","note":"初心者は足元を見がち。Look ahead.（前を見て）とセットで使う。","tags":["足元","視線","目線","look down","feet","technique","初心者"]},
  {"id":131,"cat":"tech","level":"Beginner","en":"Keep your eyes on the slope ahead.","ja":"前方の斜面を見て","zh":"眼睛看着前面的雪道。","pinyin":"yǎn jing kàn zhe qián miàn de xuě dào","note":"keep your eyes on ~ = ~から目を離さない。視線を先に置かせる。","tags":["前","視線","目線","斜面","eyes","slope","ahead","technique"]},
  {"id":132,"cat":"tech","level":"Intermediate","en":"Shift your weight slowly.","ja":"ゆっくり重心を移動して","zh":"慢慢移动重心。","pinyin":"màn màn yí dòng zhòng xīn","note":"shift = 移す。ターンの切り替えで急に体重を移さないように。","tags":["重心","体重","移動","weight","shift","technique"]},
  {"id":133,"cat":"tech","level":"Beginner","en":"Don't lean back.","ja":"後ろに体重をかけないで","zh":"别往后坐。","pinyin":"bié wǎng hòu zuò","note":"怖くなると後傾になりやすい。lean back = 後ろにもたれる。","tags":["後傾","体重","lean","back","technique","初心者"]},
  {"id":134,"cat":"tech","level":"Beginner","en":"Keep your knees slightly bent.","ja":"膝を軽く曲げたままにして","zh":"膝盖保持微微弯曲。","pinyin":"xī gài bǎo chí wēi wēi wān qū","note":"slightly = 少しだけ。Bend your knees more. より穏やかな言い方。","tags":["膝","曲げる","knees","bent","bend","technique"]},
  {"id":135,"cat":"tech","level":"Intermediate","en":"Try turning with your whole body.","ja":"体全体を使ってターンしてみて","zh":"试着用整个身体转弯。","pinyin":"shì zhe yòng zhěng gè shēn tǐ zhuǎn wān","note":"足先だけで回そうとしている人に。whole body = 体全体。","tags":["ターン","体全体","turn","whole body","technique"]},
  {"id":136,"cat":"tech","level":"Beginner","en":"Start with a small turn.","ja":"小さくターンすることから始めて","zh":"先从小转弯开始。","pinyin":"xiān cóng xiǎo zhuǎn wān kāi shǐ","note":"start with ~ = ~から始める。いきなり大きく回らせない。","tags":["ターン","小さく","turn","small","start","technique","初心者"]},
  {"id":137,"cat":"tech","level":"Beginner","en":"Take it one step at a time.","ja":"一つずつやっていこう","zh":"一步一步来。","pinyin":"yí bù yí bù lái","note":"焦っている人に。滑り以外の場面でも使える定番表現。","tags":["一つずつ","焦らない","step","technique","初心者"]},
  {"id":138,"cat":"tech","level":"Intermediate","en":"Use your edges to slow down.","ja":"エッジを使ってスピードを落として","zh":"用刃减速。","pinyin":"yòng rèn jiǎn sù","note":"slow down = 減速する。スピードが出すぎて怖がっている人に。","tags":["エッジ","edge","減速","スピード","slow down","technique"]},
  {"id":139,"cat":"tech","level":"Intermediate","en":"Don't rush the turn.","ja":"ターンを急がないで","zh":"转弯别着急。","pinyin":"zhuǎn wān bié zháo jí","note":"rush = 急ぐ。ターンを最後まで丁寧に描かせたいときに。","tags":["ターン","急がない","焦らない","rush","turn","technique"]},
  {"id":140,"cat":"tech","level":"Intermediate","en":"Let the board glide naturally.","ja":"ボードを自然に滑らせて","zh":"让板子自然滑行。","pinyin":"ràng bǎn zi zì rán huá xíng","note":"glide = すーっと滑る。板を無理に操作しすぎる人に。","tags":["ボード","板","滑らせる","glide","board","technique"]},
  {"id":141,"cat":"tech","level":"Intermediate","en":"Keep your shoulders facing downhill.","ja":"肩を斜面の下側に向けて","zh":"肩膀朝向山下。","pinyin":"jiān bǎng cháo xiàng shān xià","note":"downhill = 斜面の下方向。上半身が山側に開く人に。","tags":["肩","向き","斜面","shoulders","downhill","technique"]},
  {"id":142,"cat":"tech","level":"Beginner","en":"Bend your ankles and knees.","ja":"足首と膝を曲げて","zh":"弯曲脚踝和膝盖。","pinyin":"wān qū jiǎo huái hé xī gài","note":"ankle = 足首。膝だけでなく足首も曲げると姿勢が安定する。","tags":["足首","膝","曲げる","ankles","knees","bend","technique"]},
  {"id":143,"cat":"tech","level":"Intermediate","en":"Try putting more pressure on your toes.","ja":"つま先側にもっと体重をかけてみて","zh":"试着把重心多放在脚尖。","pinyin":"shì zhe bǎ zhòng xīn duō fàng zài jiǎo jiān","note":"pressure = 圧・体重。スノーボードのトゥサイドターンの練習に。","tags":["つま先","トゥサイド","体重","toes","toe side","pressure","technique"]},
  {"id":144,"cat":"tech","level":"Intermediate","en":"Now try it on your heels.","ja":"今度はかかと側でやってみて","zh":"现在换脚跟试试。","pinyin":"xiàn zài huàn jiǎo gēn shì shi","note":"つま先側の練習のあとに。heel side = かかと側（ヒールサイド）。","tags":["かかと","ヒールサイド","heels","heel side","technique"]},
  {"id":145,"cat":"tech","level":"Intermediate","en":"Keep your movements smooth.","ja":"動きを滑らかにして","zh":"动作要流畅。","pinyin":"dòng zuò yào liú chàng","note":"smooth = 滑らか。動きがカクカクしている人に。","tags":["動き","滑らか","smooth","movements","technique"]},
  {"id":146,"cat":"tech","level":"Intermediate","en":"Don't fight the slope.","ja":"斜面に逆らわないで","zh":"别跟坡较劲。","pinyin":"bié gēn pō jiào jìn","note":"fight = 抵抗する。斜面に対して体が逃げている人に。","tags":["斜面","逆らう","fight","slope","technique"]},
  {"id":147,"cat":"tech","level":"Beginner","en":"Follow my tracks.","ja":"私の滑った跡についてきて","zh":"跟着我的滑痕走。","pinyin":"gēn zhe wǒ de huá hén zǒu","note":"tracks = 雪面に残る滑った跡。前を滑ってお手本を見せるときに。","tags":["ついてきて","跡","tracks","follow","technique"]},
  {"id":148,"cat":"tech","level":"Beginner","en":"That's it! You're getting the hang of it!","ja":"そうそう！コツをつかんできたね！","zh":"对对！你找到感觉了！","pinyin":"duì duì nǐ zhǎo dào gǎn jué le","note":"get the hang of it = コツをつかむ。できた瞬間に声をかける。","tags":["コツ","そうそう","hang","褒める","technique"]},
  {"id":149,"cat":"hype","level":"Beginner","en":"Great job!","ja":"いいね！よくできた！","zh":"干得好！","pinyin":"gàn de hǎo","note":"褒め言葉の基本。何かがうまくできたらまずこれ。","tags":["褒める","いいね","great","job","praise"]},
  {"id":150,"cat":"hype","level":"Beginner","en":"Well done!","ja":"よくできたね！","zh":"做得好！","pinyin":"zuò de hǎo","note":"Great job! と同じくらい使える定番。","tags":["褒める","よくできた","well done","praise"]},
  {"id":151,"cat":"hype","level":"Beginner","en":"You're doing great!","ja":"すごくいい感じだよ！","zh":"你滑得很好！","pinyin":"nǐ huá de hěn hǎo","note":"練習の途中で励ますときに。進行形で「今いい感じ」を伝える。","tags":["褒める","励ます","いい感じ","great","praise"]},
  {"id":152,"cat":"hype","level":"Beginner","en":"Much better!","ja":"さっきよりずっといいね！","zh":"好多了！","pinyin":"hǎo duō le","note":"前の一本と比べて良くなったときに。much = ずっと。","tags":["褒める","上達","better","praise"]},
  {"id":153,"cat":"hype","level":"Beginner","en":"That's the way!","ja":"その調子！","zh":"就是这样！","pinyin":"jiù shì zhè yàng","note":"正しいやり方ができているときの一言。","tags":["褒める","その調子","way","praise"]},
  {"id":154,"cat":"hype","level":"Beginner","en":"You've got it!","ja":"そう、それだよ！","zh":"你做到了！","pinyin":"nǐ zuò dào le","note":"教えていたことができた瞬間に。got it = できた・わかった。","tags":["褒める","できた","got it","praise"]},
  {"id":155,"cat":"hype","level":"Beginner","en":"You're getting better!","ja":"上達してるね！","zh":"你越来越好了！","pinyin":"nǐ yuè lái yuè hǎo le","note":"get better = 上達する。一日の中での成長を伝えるときに。","tags":["褒める","上達","better","praise"]},
  {"id":156,"cat":"hype","level":"Beginner","en":"Nice turn!","ja":"いいターンだね！","zh":"这个弯转得漂亮！","pinyin":"zhè ge wān zhuǎn de piào liang","note":"Nice ~! で何でも褒められる。Nice jump! / Nice line! など。","tags":["褒める","ターン","turn","nice","praise"]},
  {"id":157,"cat":"hype","level":"Beginner","en":"Smooth riding!","ja":"滑りが滑らかだね！","zh":"滑得真顺！","pinyin":"huá de zhēn shùn","note":"smooth = 滑らか。きれいに滑れている人に。","tags":["褒める","滑らか","smooth","riding","praise"]},
  {"id":158,"cat":"hype","level":"Intermediate","en":"You nailed it!","ja":"完璧にできたね！","zh":"完美！","pinyin":"wán měi","note":"nail it = 完璧に決める。トリックにも練習にも使える。","tags":["褒める","完璧","nailed","praise"]},
  {"id":159,"cat":"hype","level":"Beginner","en":"That was awesome!","ja":"今のすごかったよ！","zh":"刚才太棒了！","pinyin":"gāng cái tài bàng le","note":"awesome = 最高。That was ~! で直前の滑りを褒める。","tags":["褒める","すごい","awesome","praise"]},
  {"id":160,"cat":"hype","level":"Intermediate","en":"Look at you go!","ja":"すごい、滑れてるじゃん！","zh":"看你滑得多好！","pinyin":"kàn nǐ huá de duō hǎo","note":"相手の上達ぶりに驚いたときの決まり文句。","tags":["褒める","滑れてる","look","go","praise"]},
  {"id":161,"cat":"hype","level":"Beginner","en":"See? You can do it!","ja":"ほら、できるじゃない！","zh":"看吧，你能行！","pinyin":"kàn ba nǐ néng xíng","note":"不安がっていた人ができたときに。See? = ほらね。","tags":["褒める","できる","励ます","can do","praise"]},
  {"id":162,"cat":"hype","level":"Beginner","en":"You're a natural!","ja":"センスあるね！","zh":"你很有天赋！","pinyin":"nǐ hěn yǒu tiān fù","note":"natural = 生まれつき才能がある人。初めてなのに上手な人に。","tags":["褒める","センス","才能","natural","praise"]},
  {"id":163,"cat":"hype","level":"Beginner","en":"Don't give up!","ja":"諦めないで！","zh":"别放弃！","pinyin":"bié fàng qì","note":"何度も転んでめげそうな人に。give up = 諦める。","tags":["励ます","諦めない","give up","encourage"]},
  {"id":164,"cat":"hype","level":"Beginner","en":"Keep it up!","ja":"その調子で続けて！","zh":"继续加油！","pinyin":"jì xù jiā yóu","note":"keep it up = 今の良い状態を続ける。","tags":["励ます","その調子","keep it up","encourage"]},
  {"id":165,"cat":"hype","level":"Beginner","en":"You're almost there!","ja":"もう少しだよ！","zh":"就差一点了！","pinyin":"jiù chà yì diǎn le","note":"できるまであと一歩のときにも、下までもう少しのときにも使える。","tags":["励ます","もう少し","almost","encourage"]},
  {"id":166,"cat":"hype","level":"Beginner","en":"No worries, take your time.","ja":"大丈夫、焦らなくていいよ","zh":"没关系，慢慢来。","pinyin":"méi guān xi màn màn lái","note":"take your time = 自分のペースでいい。待たせて焦っている人に。","tags":["励ます","焦らない","大丈夫","take your time","encourage"]},
  {"id":167,"cat":"hype","level":"Beginner","en":"That was brave of you!","ja":"よく挑戦したね！","zh":"你真勇敢！","pinyin":"nǐ zhēn yǒng gǎn","note":"brave = 勇気がある。失敗しても挑戦したこと自体を褒める。","tags":["褒める","挑戦","勇気","brave","praise"]},
  {"id":168,"cat":"break","level":"Beginner","en":"I'm getting hungry.","ja":"お腹が空いてきた","zh":"我有点饿了。","pinyin":"wǒ yǒu diǎn è le","note":"getting ~ = だんだん~になってきた。休憩を切り出すきっかけに。","tags":["お腹","空腹","hungry","food","食事"]},
  {"id":169,"cat":"break","level":"Beginner","en":"Let's grab something to eat.","ja":"何か食べよう","zh":"去吃点东西吧。","pinyin":"qù chī diǎn dōng xi ba","note":"grab = 手早く取る。軽く食べるニュアンス。","tags":["食べる","食事","grab","eat","food"]},
  {"id":170,"cat":"break","level":"Beginner","en":"Let's have lunch.","ja":"お昼ご飯にしよう","zh":"吃午饭吧。","pinyin":"chī wǔ fàn ba","note":"お昼休憩の定番。have lunch = 昼食をとる。","tags":["昼ご飯","ランチ","lunch","食事"]},
  {"id":171,"cat":"break","level":"Beginner","en":"Do you want to get some food?","ja":"何か食べない？","zh":"要不要吃点东西？","pinyin":"yào bu yào chī diǎn dōng xi","note":"相手を誘う言い方。Wanna get some food? とくだけても言う。","tags":["食べる","誘う","food","食事"]},
  {"id":172,"cat":"break","level":"Beginner","en":"I'm starving!","ja":"お腹ペコペコ！","zh":"我饿死了！","pinyin":"wǒ è sǐ le","note":"starving = 死ぬほどお腹が空いた。hungry より強い。","tags":["お腹","空腹","starving","食事"]},
  {"id":173,"cat":"break","level":"Beginner","en":"I need a little rest.","ja":"ちょっと休みたい","zh":"我想休息一下。","pinyin":"wǒ xiǎng xiū xi yí xià","note":"rest = 休息。疲れたことを素直に伝えるときに。","tags":["休憩","休む","rest","break"]},
  {"id":174,"cat":"break","level":"Beginner","en":"Let's warm up inside.","ja":"中で暖まろう","zh":"去里面暖和一下吧。","pinyin":"qù lǐ miàn nuǎn huo yí xià ba","note":"warm up = 体を暖める。寒い日にロッジへ誘うときに。","tags":["暖まる","寒い","ロッジ","warm up","inside","break"]},
  {"id":175,"cat":"break","level":"Beginner","en":"I'm getting cold.","ja":"寒くなってきた","zh":"我开始冷了。","pinyin":"wǒ kāi shǐ lěng le","note":"getting ~ = だんだん~になってきた。","tags":["寒い","cold","break"]},
  {"id":176,"cat":"break","level":"Beginner","en":"My hands are freezing!","ja":"手が凍りそう！","zh":"我的手要冻僵了！","pinyin":"wǒ de shǒu yào dòng jiāng le","note":"freezing = 凍えるほど寒い。手を feet にすれば「足が」。","tags":["寒い","手","freezing","cold","break"]},
  {"id":177,"cat":"break","level":"Beginner","en":"Let's get a hot drink.","ja":"温かい飲み物を飲もう","zh":"喝点热的吧。","pinyin":"hē diǎn rè de ba","note":"hot drink = 温かい飲み物。ココアやコーヒーなど。","tags":["飲み物","温かい","hot drink","drink","break"]},
  {"id":178,"cat":"break","level":"Beginner","en":"How about some coffee?","ja":"コーヒーでもどう？","zh":"来杯咖啡怎么样？","pinyin":"lái bēi kā fēi zěn me yàng","note":"How about ~? = ~はどう？と提案する言い方。","tags":["コーヒー","飲み物","coffee","drink","break"]},
  {"id":179,"cat":"break","level":"Beginner","en":"Let's sit down for a bit.","ja":"ちょっと座ろう","zh":"坐一下吧。","pinyin":"zuò yí xià ba","note":"for a bit = 少しの間。","tags":["座る","休憩","sit down","break"]},
  {"id":180,"cat":"break","level":"Beginner","en":"My legs are getting tired.","ja":"足が疲れてきた","zh":"腿开始累了。","pinyin":"tuǐ kāi shǐ lèi le","note":"My legs are done. ほど限界ではないときに。","tags":["足","脚","疲れた","tired","legs","break"]},
  {"id":181,"cat":"break","level":"Beginner","en":"I'm exhausted!","ja":"もうヘトヘト！","zh":"累死我了！","pinyin":"lèi sǐ wǒ le","note":"exhausted = 疲れ切った。tired より強い。","tags":["疲れた","ヘトヘト","exhausted","tired","break"]},
  {"id":182,"cat":"break","level":"Beginner","en":"I'm ready to go again.","ja":"また滑る準備できたよ","zh":"我可以继续滑了。","pinyin":"wǒ kě yǐ jì xù huá le","note":"休憩明けに。ready to ~ = ~する準備ができた。","tags":["準備","再開","ready","again","break"]},
  {"id":183,"cat":"break","level":"Beginner","en":"What time should we meet?","ja":"何時に待ち合わせる？","zh":"我们几点集合？","pinyin":"wǒ men jǐ diǎn jí hé","note":"別行動する前に。meet = 待ち合わせる。","tags":["待ち合わせ","集合","時間","meet","time","break"]},
  {"id":184,"cat":"break","level":"Beginner","en":"I'll meet you at the lift.","ja":"リフトのところで合流しよう","zh":"在缆车那里会合吧。","pinyin":"zài lǎn chē nà lǐ huì hé ba","note":"lift を gondola や lodge に替えても使える。","tags":["合流","集合","リフト","meet","lift","break"]},
  {"id":185,"cat":"break","level":"Intermediate","en":"Let's call it a day.","ja":"今日はもう終わりにしよう","zh":"今天就到这里吧。","pinyin":"jīn tiān jiù dào zhè lǐ ba","note":"call it a day = その日の活動を切り上げる。滑り納めの合図に。","tags":["終わり","帰る","call it a day","break"]}
];

export const QUICK_CHIPS = ["前を見て","powder","ボックス","lift","膝"];
