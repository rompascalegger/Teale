/* ==========================================================================
   Teale – Pflanzendatenbank / Plant database
   Jede Pflanze: deutscher & englischer Name, lateinischer Name, Familie,
   verwendeter Pflanzenteil, Wirkungen (1–3), Geschmack, Brühtemperatur,
   Verarbeitung und eine genaue Beschreibung in beiden Sprachen.
   Wirkungen beschreiben traditionelle Anwendungen – kein medizinischer Rat.
   ========================================================================== */
'use strict';

const PLANTS = {};
const PLANT_LIST = [];

/**
 * P(id, nameDE, nameEN, latin, family, part, color, tier, effects, tastes, options, descDE, descEN)
 * options: temp (ideal °C), caff, exotic, roast {fx, taste}, ferm [styles], warn {de,en}, grow (s)
 */
function P(id, de, en, lat, fam, part, color, tier, fx, taste, o, dDe, dEn) {
  const p = Object.assign(
    { id, name: { de, en }, lat, fam, part, color, tier, fx, taste,
      temp: 100, caff: false, exotic: false, roast: null, ferm: null, warn: null },
    o || {},
    { desc: { de: dDe, en: dEn } });
  PLANTS[id] = p;
  PLANT_LIST.push(p);
}

/* ======================= Stufe 1 – Großtantes Garten ======================= */

P('pfefferminze', 'Pfefferminze', 'Peppermint', 'Mentha × piperita', 'Lamiaceae', 'leaf', '#4f9d5d', 1,
  { digest: 2, nausea: 2, nose: 2, headache: 1, cramp: 1 }, ['minty'], {},
  'Eine natürliche Kreuzung aus Wasserminze und Grüner Minze, entdeckt um 1696 in England. Die Blätter tragen winzige Drüsenschuppen voller ätherischem Öl mit bis zu 50 % Menthol, das auf der Zunge kühlt, die Atemwege frei wirken lässt und den Magen-Darm-Trakt entkrampft. Kurz vor der Blüte ernten und schonend unter 40 °C trocknen, sonst verfliegt das Menthol.',
  'A natural hybrid of water mint and spearmint, discovered around 1696 in England. The leaves carry tiny glandular scales full of essential oil with up to 50 % menthol, which cools the tongue, makes the airways feel clear and relaxes the gut. Harvest just before flowering and dry gently below 40 °C or the menthol escapes.');

P('kamille', 'Echte Kamille', 'German Chamomile', 'Matricaria chamomilla', 'Asteraceae', 'flower', '#f2d35b', 1,
  { calm: 2, cramp: 2, digest: 1, sleep: 1, throat: 1 }, ['floral', 'honey'], {},
  'Einjähriger Korbblütler mit weißen Zungen- und gelben Röhrenblüten; der Blütenboden ist – anders als bei der Hundskamille – hohl. Das blaue Chamazulen und das Bisabolol im ätherischen Öl wirken entzündungshemmend und krampflösend. Die Köpfchen werden bei voller Blüte gepflückt und luftig im Schatten getrocknet.',
  'An annual daisy with white ray florets and a yellow disc; unlike dog fennel its receptacle is hollow. The blue chamazulene and bisabolol in its essential oil are anti-inflammatory and soothe cramps. The heads are picked in full bloom and dried airily in the shade.');

P('salbei', 'Echter Salbei', 'Common Sage', 'Salvia officinalis', 'Lamiaceae', 'leaf', '#8fa69a', 1,
  { throat: 3, cough: 1, digest: 1 }, ['herbal', 'bitter'], { warn: { de: 'Enthält Thujon – nicht dauerhaft in großen Mengen trinken.', en: 'Contains thujone – do not drink large amounts long-term.' } },
  'Halbstrauch aus dem Mittelmeerraum mit silbrig-filzigen, runzligen Blättern. Gerbstoffe, Rosmarinsäure und ätherisches Öl mit Thujon und Cineol machen ihn zum klassischen Gurgelkraut bei Halsschmerzen und Zahnfleischentzündung. Der Name kommt vom lateinischen „salvare“ – heilen.',
  'A Mediterranean subshrub with silvery, felted, wrinkled leaves. Tannins, rosmarinic acid and an essential oil with thujone and cineole make it the classic gargle for sore throats and gum inflammation. The name comes from Latin "salvare" – to heal.');

P('fenchel', 'Fenchel', 'Fennel', 'Foeniculum vulgare', 'Apiaceae', 'seed', '#b7c46a', 1,
  { digest: 3, cramp: 1, cough: 1 }, ['sweet', 'spicy'], {},
  'Doldenblütler mit fein gefiederten Blättern; verwendet werden die gerippten Spaltfrüchte. Ihr Öl besteht vor allem aus süßlichem Anethol und herbem Fenchon und lindert Blähungen sowie Bauchkrämpfe – daher der Klassiker im Babytee. Die Samen kurz vor dem Aufbrühen im Mörser anstoßen, dann geben sie dreimal so viel Aroma ab.',
  'An umbellifer with feathery leaves; the ribbed split fruits are used. Their oil is mostly sweet anethole and tart fenchone and eases bloating and stomach cramps – hence the classic baby tea. Crush the seeds in a mortar just before brewing and they release far more aroma.');

P('melisse', 'Zitronenmelisse', 'Lemon Balm', 'Melissa officinalis', 'Lamiaceae', 'leaf', '#8cc56a', 1,
  { calm: 3, sleep: 1, digest: 1, mood: 1 }, ['citrus', 'herbal'], {},
  'Buschige Staude mit herzförmigen, gekerbten Blättern, die beim Reiben nach Zitrone duften (Citral, Citronellal). Bienen lieben die kleinen weißen Blüten – „Melissa“ heißt Honigbiene. Sie beruhigt nervöse Unruhe und einen gestressten Magen. Das Aroma ist flüchtig: schnell und schattig trocknen.',
  'A bushy perennial with heart-shaped, toothed leaves that smell of lemon when rubbed (citral, citronellal). Bees love its small white flowers – "melissa" means honeybee. It calms nervous restlessness and a stressed stomach. The aroma is fleeting: dry it quickly in the shade.');

P('linde', 'Lindenblüten', 'Linden Blossom', 'Tilia cordata', 'Malvaceae', 'flower', '#e8dc8a', 1,
  { fever: 2, throat: 1, calm: 1, cough: 1 }, ['floral', 'honey'], {},
  'Die Blütenstände der Winterlinde hängen an einem blassgrünen Hochblatt, das mitgetrocknet wird. Schleimstoffe und Flavonoide machen den honigsüßen Tee zum alten Schwitztee bei fiebrigen Erkältungen. Im Juni an sonnigen Tagen kurz nach dem Aufblühen ernten.',
  'Small-leaved lime flowers hang from a pale green bract, which is dried along with them. Mucilage and flavonoids make the honey-sweet tea an old sweating remedy for feverish colds. Harvest on sunny June days just after the flowers open.');

P('holunderbluete', 'Holunderblüten', 'Elderflower', 'Sambucus nigra', 'Adoxaceae', 'flower', '#f4efd2', 1,
  { fever: 3, nose: 1, immune: 1 }, ['floral', 'sweet'], {},
  'Der Schwarze Holunder trägt im Mai flache, cremeweiße Schirmrispen mit Muskatellerduft. Flavonoide wie Rutin regen das Schwitzen an und helfen so bei Fieber und beginnender Erkältung. Die Dolden ungewaschen abschneiden – der Blütenstaub trägt das Aroma – und kopfüber trocknen.',
  'Black elder bears flat, creamy-white flower umbels with a muscat scent in May. Flavonoids such as rutin promote sweating and so help with fever and an oncoming cold. Cut the umbels unwashed – the pollen carries the flavour – and dry them upside down.');

P('thymian', 'Echter Thymian', 'Common Thyme', 'Thymus vulgaris', 'Lamiaceae', 'herb', '#7d8f5a', 1,
  { cough: 3, nose: 1, immune: 1 }, ['herbal', 'spicy'], {},
  'Niedriger, verholzender Halbstrauch der Garrigue mit winzigen, eingerollten Blättchen. Sein Öl enthält bis zu 60 % Thymol und Carvacrol, die schleimlösend, krampflösend in den Bronchien und antibakteriell wirken – der wichtigste Hustentee Europas. Das blühende Kraut bündeln und hängend trocknen.',
  'A low, woody subshrub of the garrigue with tiny, rolled leaves. Its oil holds up to 60 % thymol and carvacrol, which loosen mucus, relax the bronchi and fight bacteria – Europe\'s most important cough tea. Bundle the flowering herb and hang it to dry.');

P('brennnessel', 'Große Brennnessel', 'Stinging Nettle', 'Urtica dioica', 'Urticaceae', 'leaf', '#3f7a3a', 1,
  { bladder: 2, joints: 2, vitamin: 1 }, ['grassy', 'earthy'], {},
  'Die Brennhaare an Blatt und Stängel brechen bei Berührung ab und spritzen Ameisensäure und Histamin in die Haut. Getrocknet brennen sie nicht mehr. Die Blätter sind reich an Kalium, Eisen und Vitamin C, wirken harntreibend und werden traditionell bei Rheuma getrunken. Junge Triebspitzen im Frühling ernten – mit Handschuhen.',
  'Stinging hairs on leaf and stem snap off at a touch and inject formic acid and histamine. Once dried they no longer sting. The leaves are rich in potassium, iron and vitamin C, are diuretic and are traditionally drunk for rheumatism. Pick young tips in spring – with gloves.');

P('hagebutte', 'Hagebutte', 'Rosehip', 'Rosa canina', 'Rosaceae', 'fruit', '#d4472f', 1,
  { vitamin: 3, immune: 1 }, ['fruity', 'sour'], {},
  'Die leuchtend roten Scheinfrüchte der Hundsrose reifen im Herbst; nach dem ersten Frost werden sie süßer. Ihr Fruchtfleisch enthält bis zu 1250 mg Vitamin C pro 100 g – zehnmal mehr als Zitronen. Die juckenden Härchen um die Nüsschen („Juckpulver“) vor dem Trocknen entfernen.',
  'The bright red false fruits of the dog rose ripen in autumn and grow sweeter after the first frost. Their flesh holds up to 1250 mg vitamin C per 100 g – ten times more than lemons. Remove the itchy hairs around the seeds ("itching powder") before drying.');

P('apfel', 'Apfelstücke', 'Apple Pieces', 'Malus domestica', 'Rosaceae', 'fruit', '#c9a24a', 1,
  { mood: 1, digest: 1 }, ['fruity', 'sweet'], {},
  'Der Kulturapfel stammt vom Asiatischen Wildapfel aus dem Tian-Shan-Gebirge ab. Getrocknete Apfelstücke geben Fruchttees Körper, natürliche Süße und Pektin, das den Darm sanft beruhigt. In dünnen Ringen bei niedriger Hitze dörren, damit sie nicht braun werden.',
  'The domestic apple descends from the wild apple of the Tian Shan mountains. Dried apple pieces give fruit teas body, natural sweetness and pectin, which gently soothes the gut. Dry thin rings at low heat so they do not brown.');

P('ringelblume', 'Ringelblume', 'Pot Marigold', 'Calendula officinalis', 'Asteraceae', 'flower', '#f08a24', 1,
  { throat: 1, immune: 1, digest: 1 }, ['floral', 'herbal'], {},
  'Einjährige Gartenblume mit leuchtend orangen Strahlenblüten und sichelförmig gekrümmten Früchten – daher „Ringel“. Triterpene und Carotinoide wirken entzündungshemmend und wundheilend; im Tee pflegen sie Schleimhäute in Mund und Magen. Die Blütenblätter sind zudem ein beliebter Farbtupfer in Mischungen.',
  'An annual garden flower with bright orange ray florets and sickle-shaped curled fruits. Triterpenes and carotenoids are anti-inflammatory and wound-healing; in tea they care for the mucous membranes of mouth and stomach. The petals are also a favourite splash of colour in blends.');

P('nanaminze', 'Nana-Minze', 'Nana Spearmint', 'Mentha spicata var. crispa', 'Lamiaceae', 'leaf', '#5fb36b', 1,
  { digest: 2, nausea: 1, mood: 1 }, ['minty', 'sweet'], {},
  'Eine Sorte der Grünen Minze mit krausen Blättern und mildem, süßem Aroma. Statt Menthol dominiert Carvon – daher wirkt sie weniger scharf als Pfefferminze. In Marokko wird sie frisch mit Gunpowder-Grüntee und viel Zucker aufgegossen.',
  'A cultivar of spearmint with curly leaves and a mild, sweet aroma. Carvone instead of menthol dominates, so it tastes less sharp than peppermint. In Morocco it is brewed fresh with gunpowder green tea and plenty of sugar.');

P('brombeerblatt', 'Brombeerblätter', 'Blackberry Leaf', 'Rubus fruticosus agg.', 'Rosaceae', 'leaf', '#4b6b3c', 1,
  { digest: 1, throat: 1 }, ['grassy', 'earthy'], {},
  'Die stacheligen Ranken der Brombeere tragen drei- bis fünfzählige, unten filzige Blätter. Ihre Gerbstoffe (bis zu 15 %) ziehen Schleimhäute zusammen und helfen bei leichtem Durchfall. Junge Blätter, kurz angewelkt und fermentiert, ergeben einen schwarzteeähnlichen Haustee.',
  'Thorny blackberry canes bear three- to five-part leaves with felted undersides. Their tannins (up to 15 %) tighten mucous membranes and help with mild diarrhoea. Young leaves, briefly wilted and fermented, make a homely black-tea substitute.');

/* ======================= Stufe 2 – Wiese & Kräuterbeet ======================= */

P('anis', 'Anis', 'Anise', 'Pimpinella anisum', 'Apiaceae', 'seed', '#c9b98a', 2,
  { cough: 2, digest: 2, cramp: 1 }, ['sweet', 'spicy'], {},
  'Einjähriger Doldenblütler aus dem östlichen Mittelmeer mit kleinen, behaarten, birnenförmigen Früchten. Ihr Öl besteht zu 90 % aus Anethol, das schleimlösend in den Bronchien und entblähend im Darm wirkt. Vor dem Aufguss anstoßen.',
  'An annual umbellifer from the eastern Mediterranean with small, hairy, pear-shaped fruits. Their oil is 90 % anethole, which loosens mucus in the bronchi and eases wind in the gut. Crush before brewing.');

P('kuemmel', 'Kümmel', 'Caraway', 'Carum carvi', 'Apiaceae', 'seed', '#8a6f45', 2,
  { digest: 3, cramp: 2 }, ['spicy', 'earthy'], {},
  'Zweijähriger Doldenblütler der Wiesen Mitteleuropas mit sichelförmigen, gerippten Früchten. Carvon und Limonen machen ihn zum stärksten heimischen Mittel gegen Blähungen – deshalb landet er in Kohl und Brot. Die Samen unbedingt im Mörser anstoßen.',
  'A biennial umbellifer of Central European meadows with sickle-shaped, ribbed fruits. Carvone and limonene make it the strongest native remedy against wind – which is why it goes into cabbage and bread. Always crush the seeds in a mortar.');

P('lavendel', 'Echter Lavendel', 'True Lavender', 'Lavandula angustifolia', 'Lamiaceae', 'flower', '#9a7fd1', 2,
  { calm: 3, sleep: 2, headache: 1, mood: 1 }, ['floral'], {},
  'Duftender Halbstrauch der Bergregionen Südfrankreichs mit schmalen, graugrünen Blättern und violetten Blütenähren. Linalool und Linalylacetat wirken angstlösend und schlaffördernd. Die Ähren kurz vor dem vollständigen Aufblühen schneiden. Sparsam dosieren, sonst schmeckt der Tee nach Seife.',
  'A fragrant subshrub of the southern French mountains with narrow grey-green leaves and violet flower spikes. Linalool and linalyl acetate ease anxiety and promote sleep. Cut the spikes just before they fully open. Dose sparingly or the tea tastes of soap.');

P('baldrian', 'Baldrian', 'Valerian', 'Valeriana officinalis', 'Caprifoliaceae', 'root', '#8b6b4a', 2,
  { sleep: 3, calm: 2 }, ['earthy', 'bitter'], {},
  'Hohe Staude feuchter Wiesen mit rosaweißen Trugdolden. Verwendet wird der Wurzelstock, der beim Trocknen den berüchtigten Geruch nach Isovaleriansäure entwickelt – Katzen lieben ihn. Valerensäure verstärkt im Gehirn die beruhigende Wirkung von GABA. Die Wurzeln im Herbst graben, waschen und bei 40 °C trocknen.',
  'A tall perennial of damp meadows with pinkish-white flower clusters. The rootstock is used; when dried it develops the infamous smell of isovaleric acid – cats adore it. Valerenic acid enhances the calming effect of GABA in the brain. Dig the roots in autumn, wash and dry at 40 °C.');

P('hopfen', 'Hopfen', 'Hops', 'Humulus lupulus', 'Cannabaceae', 'flower', '#a9c46c', 2,
  { sleep: 2, calm: 2, digest: 1 }, ['bitter', 'herbal'], {},
  'Rechtswindende Kletterpflanze, deren weibliche Blütenzapfen voller gelber Lupulin-Drüsen sitzen. Die Bitterstoffe Humulon und Lupulon würzen Bier, beruhigen und fördern den Schlaf – Hopfenpflücker galten als auffallend müde. Zapfen bei 50 °C rasch trocknen, sonst werden sie ranzig.',
  'A clockwise-twining climber whose female cones are packed with yellow lupulin glands. The bitter acids humulone and lupulone flavour beer, calm and promote sleep – hop pickers were famously drowsy. Dry the cones quickly at 50 °C or they turn rancid.');

P('spitzwegerich', 'Spitzwegerich', 'Ribwort Plantain', 'Plantago lanceolata', 'Plantaginaceae', 'leaf', '#5d8048', 2,
  { cough: 2, throat: 2 }, ['grassy'], {},
  'Unscheinbare Rosettenpflanze mit lanzettlichen, längsnervigen Blättern, die an jedem Wegrand wächst. Schleimstoffe legen sich schützend auf gereizte Schleimhäute, das Iridoid Aucubin wirkt antibakteriell – ideal bei trockenem Reizhusten. Rasch trocknen, sonst verfärben sich die Blätter schwarz.',
  'An inconspicuous rosette plant with lance-shaped, parallel-veined leaves found on every path. Mucilage coats irritated membranes and the iridoid aucubin is antibacterial – ideal for a dry, tickly cough. Dry quickly or the leaves turn black.');

P('eibisch', 'Eibischwurzel', 'Marshmallow Root', 'Althaea officinalis', 'Malvaceae', 'root', '#efe3c8', 2,
  { throat: 3, cough: 2 }, ['sweet', 'earthy'], { temp: 20 },
  'Samtig behaarte Staude salziger Feuchtwiesen. Die weißliche Wurzel enthält bis zu 20 % Schleimstoffe, die einen Schutzfilm auf Rachen und Magen legen – früher die Grundlage der Marshmallows. Am besten als Kaltauszug: zerkleinerte Wurzel 1–2 Stunden in kaltem Wasser ziehen lassen, da Hitze die Stärke mitlöst.',
  'A velvety perennial of salty wet meadows. The whitish root contains up to 20 % mucilage, which coats throat and stomach with a protective film – once the basis of marshmallows. Best as a cold infusion: steep the chopped root in cold water for 1–2 hours, since heat also dissolves the starch.');

P('malve', 'Wilde Malve', 'Common Mallow', 'Malva sylvestris', 'Malvaceae', 'flower', '#b05ca8', 2,
  { throat: 2, cough: 1 }, ['floral', 'sweet'], {},
  'Purpurrosa Blüten mit dunklen Adern an einer Staude der Wegränder. Ihre Anthocyane färben den Tee tiefblau und mit einem Spritzer Zitrone rosa. Wie beim Eibisch beruhigen Schleimstoffe Hals und Rachen.',
  'Purple-pink flowers with dark veins on a wayside perennial. Their anthocyanins turn the tea deep blue – and pink with a splash of lemon. As with marshmallow, mucilage soothes throat and pharynx.');

P('johanniskraut', 'Johanniskraut', "St John's Wort", 'Hypericum perforatum', 'Hypericaceae', 'herb', '#e8b923', 2,
  { mood: 3, calm: 1 }, ['herbal', 'bitter'], { warn: { de: 'Wechselwirkungen mit vielen Medikamenten (z. B. Pille) und erhöhte Lichtempfindlichkeit.', en: 'Interacts with many medicines (e.g. the pill) and increases sensitivity to light.' } },
  'Blüht um den Johannistag (24. Juni) gelb; gegen das Licht gehalten zeigen die Blätter durchscheinende Öldrüsen – „perforatum“. Zwischen den Fingern zerriebene Blüten färben sich durch Hypericin blutrot. Hyperforin hellt bei leichten depressiven Verstimmungen die Stimmung auf.',
  'Flowers yellow around St John\'s Day (24 June); held to the light the leaves show translucent oil glands – "perforatum". Flowers crushed between the fingers turn blood-red from hypericin. Hyperforin lifts the mood in mild low spirits.');

P('schafgarbe', 'Schafgarbe', 'Yarrow', 'Achillea millefolium', 'Asteraceae', 'herb', '#e7e0d0', 2,
  { digest: 2, cramp: 2, cycle: 1 }, ['bitter', 'herbal'], {},
  'Wiesenpflanze mit fein zerteilten, „tausendblättrigen“ Blättern und weißen Schirmrispen. Achilles soll damit die Wunden seiner Krieger versorgt haben. Bitterstoffe und Chamazulen regen die Verdauung an und lösen Krämpfe im Unterleib.',
  'A meadow plant with finely divided "thousand-leaved" foliage and white flat flower heads. Achilles is said to have treated his soldiers\' wounds with it. Bitter compounds and chamazulene stimulate digestion and relieve abdominal cramps.');

P('frauenmantel', 'Frauenmantel', "Lady's Mantle", 'Alchemilla vulgaris agg.', 'Rosaceae', 'herb', '#9cc27a', 2,
  { cycle: 3, cramp: 1 }, ['herbal', 'grassy'], {},
  'Die rundlich gefalteten Blätter gleichen einem Mantel; morgens sammeln sich in ihrer Mitte Wassertropfen, die Alchemisten für ihre Arbeit nutzten. Gerbstoffe machen das Kraut zum traditionellen „Frauenkraut“ bei Menstruationsbeschwerden.',
  'The rounded pleated leaves resemble a cloak; in the morning water droplets gather at their centre, which alchemists used in their work. Tannins make the herb a traditional "women\'s herb" for menstrual complaints.');

P('himbeerblatt', 'Himbeerblätter', 'Raspberry Leaf', 'Rubus idaeus', 'Rosaceae', 'leaf', '#6a9a55', 2,
  { cycle: 2, cramp: 1, digest: 1 }, ['grassy', 'fruity'], {},
  'Die gefiederten Blätter der Himbeere sind unterseits weißfilzig. Gerbstoffe und Flavonoide sollen die Gebärmuttermuskulatur entspannen; Hebammen empfehlen den Tee traditionell in den letzten Schwangerschaftswochen. Mild und leicht fruchtig – eine gute Basis für Mischungen.',
  'The pinnate raspberry leaves are white-felted underneath. Tannins and flavonoids are said to relax the uterine muscle; midwives traditionally recommend the tea in the last weeks of pregnancy. Mild and lightly fruity – a good base for blends.');

P('erdbeerblatt', 'Walderdbeerblätter', 'Wild Strawberry Leaf', 'Fragaria vesca', 'Rosaceae', 'leaf', '#5f9450', 2,
  { digest: 1, bladder: 1 }, ['grassy', 'fruity'], {},
  'Kleine, dreizählige, gesägte Blätter der Walderdbeere. Ihre Gerbstoffe helfen bei leichten Darmbeschwerden. Fermentiert ergeben sie einen milden Haustee, der früher als Ersatz für Schwarztee diente.',
  'Small, three-part, toothed leaves of the wild strawberry. Their tannins help with mild gut complaints. Fermented they make a gentle household tea that once replaced black tea.');

P('birkenblatt', 'Birkenblätter', 'Birch Leaf', 'Betula pendula', 'Betulaceae', 'leaf', '#9bbd5c', 2,
  { bladder: 3, joints: 1 }, ['grassy', 'herbal'], {},
  'Rautenförmige, doppelt gesägte Blätter der Hängebirke mit weißer Rinde. Flavonoide wie Hyperosid steigern die Harnmenge, ohne die Nieren zu reizen – klassische „Durchspülungstherapie“. Junge Blätter im Mai sammeln.',
  'Diamond-shaped, double-toothed leaves of the silver birch with its white bark. Flavonoids such as hyperoside increase urine flow without irritating the kidneys – the classic "flushing therapy". Gather young leaves in May.');

P('loewenzahn', 'Löwenzahnwurzel', 'Dandelion Root', 'Taraxacum sect. Ruderalia', 'Asteraceae', 'root', '#a0763d', 2,
  { liver: 3, digest: 1, bladder: 1 }, ['bitter', 'earthy'],
  { roast: { fx: { liver: 2, digest: 1, energy: 1 }, taste: ['nutty', 'bitter'] } },
  'Die tiefe Pfahlwurzel enthält weißen Milchsaft mit Bitterstoffen (Taraxacin) und im Herbst bis zu 40 % Inulin. Sie regt Gallenfluss und Verdauung an und ist harntreibend – der französische Name „pissenlit“ verrät es. Geröstet ergibt sie einen nussigen Kaffeeersatz.',
  'The deep taproot contains white latex with bitter compounds (taraxacin) and up to 40 % inulin in autumn. It stimulates bile flow and digestion and is diuretic – the French name "pissenlit" gives it away. Roasted it makes a nutty coffee substitute.');

P('rosmarin', 'Rosmarin', 'Rosemary', 'Salvia rosmarinus', 'Lamiaceae', 'leaf', '#55786a', 2,
  { focus: 2, circ: 2, energy: 1, digest: 1 }, ['herbal', 'resinous'], {},
  'Immergrüner Strauch der Mittelmeerküsten mit nadelartigen, ledrigen Blättern („Tau des Meeres“). Cineol, Kampfer und Rosmarinsäure regen Kreislauf und Konzentration an – schon griechische Studenten trugen Rosmarinkränze beim Lernen. Morgens trinken, nicht abends.',
  'An evergreen shrub of Mediterranean coasts with needle-like, leathery leaves ("dew of the sea"). Cineole, camphor and rosmarinic acid stimulate circulation and concentration – Greek students wore rosemary wreaths while studying. Drink it in the morning, not at night.');

P('schachtelhalm', 'Ackerschachtelhalm', 'Field Horsetail', 'Equisetum arvense', 'Equisetaceae', 'herb', '#7fa35b', 2,
  { bladder: 2, joints: 1 }, ['grassy'], {},
  'Ein lebendes Fossil: Seine Verwandten bildeten im Karbon baumhohe Wälder. Die quirlig verzweigten grünen Sommertriebe enthalten bis zu 10 % Kieselsäure – früher scheuerte man damit Zinn („Zinnkraut“). Leicht harntreibend und traditionell bei Bindegewebsschwäche getrunken.',
  'A living fossil: its relatives formed tree-sized forests in the Carboniferous. The whorled green summer shoots contain up to 10 % silica – once used to scour pewter ("scouring rush"). Mildly diuretic and traditionally drunk for weak connective tissue.');

P('koenigskerze', 'Königskerze', 'Mullein', 'Verbascum densiflorum', 'Scrophulariaceae', 'flower', '#f5d33a', 2,
  { cough: 2, throat: 1 }, ['floral', 'honey'], {},
  'Bis zu zwei Meter hohe, wollig behaarte Kerze mit dichten gelben Blüten, die nur einen Tag geöffnet sind. Schleimstoffe und Saponine lindern Reizhusten. Die Blüten einzeln morgens pflücken und rasch dunkel trocknen, sonst werden sie braun. Den Tee durch ein Tuch abseihen – wegen der feinen Härchen.',
  'A woolly candle up to two metres tall with dense yellow flowers that open for a single day. Mucilage and saponins soothe a tickly cough. Pick the flowers one by one in the morning and dry them fast in the dark or they turn brown. Strain the tea through cloth because of the fine hairs.');

P('schluesselblume', 'Schlüsselblume', 'Cowslip', 'Primula veris', 'Primulaceae', 'flower', '#f2c94c', 2,
  { cough: 2, calm: 1 }, ['floral', 'honey'], {},
  'Frühblüher mit nickenden, dottergelben Blütenglocken, die wie ein Schlüsselbund am Stängel hängen. Saponine aus Blüten und Wurzel verflüssigen festsitzenden Schleim. In der Natur geschützt – nur aus dem eigenen Garten ernten!',
  'An early spring bloomer with nodding yolk-yellow bells that hang from the stem like a bunch of keys. Saponins in flowers and root thin stubborn mucus. Protected in the wild – harvest only from your own garden!');

P('heidelbeere', 'Heidelbeeren', 'Bilberry', 'Vaccinium myrtillus', 'Ericaceae', 'berry', '#3b4a8c', 2,
  { digest: 2 }, ['fruity', 'sweet'], {},
  'Kleiner Zwergstrauch saurer Wälder; anders als bei Kulturheidelbeeren ist auch das Fruchtfleisch blau. Getrocknete Beeren enthalten Gerbstoffe und Anthocyane und sind ein altes Hausmittel gegen Durchfall – frische Beeren wirken dagegen eher abführend.',
  'A dwarf shrub of acidic woodland; unlike cultivated blueberries, the flesh is blue too. Dried berries contain tannins and anthocyanins and are an old remedy for diarrhoea – fresh berries, by contrast, are rather laxative.');

P('holunderbeere', 'Holunderbeeren', 'Elderberry', 'Sambucus nigra', 'Adoxaceae', 'berry', '#2c1f3a', 2,
  { immune: 2, vitamin: 1, fever: 1 }, ['fruity', 'sour'], { warn: { de: 'Roh leicht giftig (Sambunigrin) – immer kochend aufgießen.', en: 'Mildly toxic raw (sambunigrin) – always brew with boiling water.' } },
  'Die schwarzvioletten Beeren des Holunders reifen im September an roten Stielen. Anthocyane und Vitamin C stärken die Abwehr bei Erkältungen. Roh enthalten sie das blausäurehaltige Sambunigrin, das beim Erhitzen zerfällt – daher nur getrocknet und gekocht verwenden.',
  'The black-purple elderberries ripen on red stalks in September. Anthocyanins and vitamin C support the defences during colds. Raw they contain sambunigrin, which releases cyanide and breaks down when heated – so use them only dried and boiled.');

P('weissdorn', 'Weißdorn', 'Hawthorn', 'Crataegus monogyna', 'Rosaceae', 'flower', '#f1e4e6', 2,
  { circ: 3, calm: 1 }, ['floral', 'herbal'], {},
  'Dorniger Heckenstrauch mit weißen, leicht fischig duftenden Blüten im Mai und roten Mehlfrüchten im Herbst. Blätter mit Blüten enthalten oligomere Procyanidine, die den Herzmuskel stärken und die Durchblutung verbessern – das klassische Herzkraut der Volksheilkunde.',
  'A thorny hedge shrub with white, slightly fishy-scented flowers in May and red haws in autumn. Leaves with flowers contain oligomeric procyanidins, which strengthen the heart muscle and improve circulation – the classic heart herb of folk medicine.');

P('goldrute', 'Echte Goldrute', 'European Goldenrod', 'Solidago virgaurea', 'Asteraceae', 'herb', '#e3b52b', 2,
  { bladder: 3 }, ['herbal', 'bitter'], {},
  'Heimische Staude lichter Wälder mit goldgelben Blütentrauben – nicht zu verwechseln mit der eingewanderten Kanadischen Goldrute. Saponine und Phenolglykoside wirken harntreibend, entzündungshemmend und krampflösend auf die Harnwege.',
  'A native perennial of open woods with golden-yellow flower racemes – not to be confused with invasive Canadian goldenrod. Saponins and phenolic glycosides are diuretic, anti-inflammatory and antispasmodic for the urinary tract.');

P('katzenminze', 'Echte Katzenminze', 'Catnip', 'Nepeta cataria', 'Lamiaceae', 'herb', '#9ab08a', 2,
  { calm: 2, sleep: 1, fever: 1 }, ['minty', 'herbal'], {},
  'Graufilzige Minzverwandte, deren Nepetalacton Katzen in Ekstase versetzt. Auf Menschen wirkt sie dagegen mild beruhigend und schweißtreibend – ein alter Kindertee bei Unruhe und Fieber. Achtung: Die Ladenkatze wird dich lieben.',
  'A grey-felted mint relative whose nepetalactone sends cats into ecstasy. On people it acts mildly calming and sweat-inducing – an old children\'s tea for restlessness and fever. Beware: the shop cat will adore you.');

P('oregano', 'Oregano (Dost)', 'Oregano', 'Origanum vulgare', 'Lamiaceae', 'herb', '#7a8b4f', 2,
  { cough: 2, digest: 1, immune: 1 }, ['herbal', 'spicy'], {},
  'Wilder Dost wächst auf mageren, sonnigen Hängen und blüht rosa. Wie der Thymian enthält er Carvacrol und Thymol, wirkt antibakteriell und schleimlösend. Für Tee die blühenden Spitzen schneiden.',
  'Wild marjoram grows on poor, sunny slopes and flowers pink. Like thyme it contains carvacrol and thymol and is antibacterial and expectorant. For tea cut the flowering tips.');

P('majoran', 'Majoran', 'Sweet Marjoram', 'Origanum majorana', 'Lamiaceae', 'herb', '#93a36e', 2,
  { digest: 2, calm: 1, cramp: 1 }, ['herbal', 'sweet'], {},
  'Wärmeliebende, kleinblättrige Verwandte des Oreganos mit süßlich-würzigem Duft – das „Wurstkraut“. Terpinen-4-ol und Sabinenhydrat lösen Blähungen und machen fette Speisen bekömmlich.',
  'A warmth-loving, small-leaved relative of oregano with a sweet, spicy scent – the "sausage herb". Terpinen-4-ol and sabinene hydrate ease wind and make fatty food more digestible.');

P('basilikum', 'Basilikum', 'Sweet Basil', 'Ocimum basilicum', 'Lamiaceae', 'leaf', '#3e9e4a', 2,
  { digest: 1, nausea: 1, mood: 1 }, ['herbal', 'sweet'], {},
  'Einjähriges „Königskraut“ aus dem tropischen Asien mit großen, glänzenden Blättern. Estragol, Linalool und Eugenol wirken verdauungsfördernd und leicht stimmungsaufhellend. Blätter nicht hacken, sondern zupfen – und sehr schonend trocknen.',
  'An annual "royal herb" from tropical Asia with large, glossy leaves. Estragole, linalool and eugenol aid digestion and lift the mood a little. Tear rather than chop the leaves – and dry them very gently.');

P('koriander', 'Koriandersamen', 'Coriander Seed', 'Coriandrum sativum', 'Apiaceae', 'seed', '#c4a26a', 2,
  { digest: 2, cramp: 1 }, ['citrus', 'spicy'], {},
  'Die runden, gerippten Früchte schmecken – anders als das seifig-frische Grün – warm und zitronig nach Linalool. Sie wirken entblähend und appetitanregend. Leicht anrösten und im Mörser zerstoßen.',
  'The round, ribbed fruits taste – unlike the soapy-fresh leaves – warm and lemony of linalool. They ease wind and whet the appetite. Toast lightly and crush in the mortar.');

P('andorn', 'Andorn', 'White Horehound', 'Marrubium vulgare', 'Lamiaceae', 'herb', '#b8c0a8', 2,
  { cough: 2, digest: 1 }, ['bitter', 'herbal'], {},
  'Weißfilzige Lippenblüte trockener Ruderalstellen, Heilpflanze des Jahres 2018. Der Bitterstoff Marrubiin löst Schleim und regt den Gallenfluss an. Früher in Hustenbonbons, heute fast vergessen.',
  'A white-felted mint relative of dry wasteland, German medicinal plant of the year 2018. Its bitter marrubiin loosens mucus and stimulates bile. Once in cough sweets, now almost forgotten.');

P('kiefer', 'Kiefernnadeln', 'Scots Pine Needles', 'Pinus sylvestris', 'Pinaceae', 'leaf', '#4b6a4a', 2,
  { vitamin: 2, cough: 1, nose: 1 }, ['resinous', 'citrus'], {},
  'Die paarweise stehenden, blaugrünen Nadeln der Waldkiefer enthalten viel Vitamin C und ätherische Öle wie α-Pinen. Der Tee schmeckt harzig-zitronig nach Wald und befreit die Atemwege. Junge Maitriebe sind besonders mild.',
  'The paired blue-green needles of the Scots pine are rich in vitamin C and essential oils such as α-pinene. The tea tastes resinous and lemony like a forest and clears the airways. Young May shoots are especially mild.');

P('fichtenspitzen', 'Fichtenspitzen', 'Spruce Tips', 'Picea abies', 'Pinaceae', 'leaf', '#7dbb5a', 2,
  { cough: 2, vitamin: 1 }, ['resinous', 'citrus'], {},
  'Im Mai schieben sich hellgrüne, weiche Triebe aus braunen Hüllen der Fichte. Sie schmecken frisch-zitronig und harzig, enthalten Vitamin C und Harzsäuren und sind die Grundlage für Hustensirup aus Großmutters Küche.',
  'In May soft, bright green shoots push out of brown husks on the Norway spruce. They taste fresh, lemony and resinous, contain vitamin C and resin acids, and are the basis of grandmother\'s cough syrup.');

P('beifuss', 'Beifuß', 'Mugwort', 'Artemisia vulgaris', 'Asteraceae', 'herb', '#8a9a7e', 2,
  { digest: 2, cycle: 1, warm: 1 }, ['bitter', 'herbal'], { warn: { de: 'Nicht in der Schwangerschaft.', en: 'Avoid during pregnancy.' } },
  'Hochwüchsiges Wildkraut mit unterseits silbrigen Blättern und unscheinbaren Rispen. Die Bitterstoffe machen fettes Gänsefleisch bekömmlich; in der Volksheilkunde ist er ein wärmendes Frauenkraut. In der Moxibustion wird er verglüht.',
  'A tall wild herb with silvery-backed leaves and inconspicuous panicles. Its bitters make fatty goose digestible; in folk medicine it is a warming women\'s herb. In moxibustion it is smouldered on the skin.');

P('schwarzejohannisbeere', 'Schwarze Johannisbeerblätter', 'Blackcurrant Leaf', 'Ribes nigrum', 'Grossulariaceae', 'leaf', '#4f7a42', 2,
  { joints: 2, bladder: 1 }, ['fruity', 'grassy'], {},
  'Die handförmig gelappten Blätter duften beim Reiben intensiv nach der Frucht. Procyanidine wirken entzündungshemmend; in Frankreich ist „feuille de cassis“ ein traditioneller Tee bei Gelenkbeschwerden und Rheuma.',
  'The palmately lobed leaves smell intensely of the fruit when rubbed. Procyanidins are anti-inflammatory; in France "feuille de cassis" is a traditional tea for joint pain and rheumatism.');

/* ======================= Stufe 3 – Apotheke & Gewürzhandel ======================= */

P('camellia_s', 'Teestrauch (China)', 'Tea Plant (China type)', 'Camellia sinensis var. sinensis', 'Theaceae', 'leaf', '#2f7a4b', 3,
  { energy: 1, focus: 1 }, ['grassy'], { caff: true, exotic: true, temp: 80, ferm: ['white', 'green', 'oolong', 'black', 'puerh'] },
  'Kleinblättriger, frostfester Teestrauch aus den Bergen Südchinas. Aus derselben Pflanze entstehen alle echten Tees – nur die Verarbeitung entscheidet: Welken, Erhitzen, Rollen und Oxidation verwandeln Catechine in Theaflavine und Thearubigine. Gepflückt werden „zwei Blätter und eine Knospe“. Enthält Koffein (Tein) und L-Theanin.',
  'A small-leaved, frost-hardy tea shrub from the mountains of southern China. All true teas come from this one plant – only processing decides: withering, heating, rolling and oxidation turn catechins into theaflavins and thearubigins. "Two leaves and a bud" are plucked. Contains caffeine and L-theanine.');

P('camellia_a', 'Assam-Teestrauch', 'Assam Tea Plant', 'Camellia sinensis var. assamica', 'Theaceae', 'leaf', '#2a6a3c', 3,
  { energy: 2 }, ['malty'], { caff: true, exotic: true, temp: 95, ferm: ['white', 'green', 'oolong', 'black', 'puerh'] },
  'Großblättrige, baumartig wachsende Varietät aus dem feuchtheißen Brahmaputra-Tal und Yunnan. 1823 von Robert Bruce in Assam entdeckt. Mehr Gerbstoffe und Koffein als der Chinastrauch – ideal für kräftige, malzige Schwarztees und alten Pu-Erh.',
  'A large-leaved, tree-like variety from the hot, humid Brahmaputra valley and Yunnan, found in Assam by Robert Bruce in 1823. More tannins and caffeine than the China bush – ideal for strong, malty black teas and aged pu-erh.');

P('suessholz', 'Süßholzwurzel', 'Liquorice Root', 'Glycyrrhiza glabra', 'Fabaceae', 'root', '#d9b26a', 3,
  { cough: 2, throat: 2, digest: 1 }, ['sweet', 'earthy'], { warn: { de: 'Nicht bei Bluthochdruck und nicht länger als 4–6 Wochen.', en: 'Avoid with high blood pressure and for longer than 4–6 weeks.' } },
  'Schmetterlingsblütler aus Südeuropa und Vorderasien mit tiefen, gelben Wurzelausläufern. Glycyrrhizin ist 50-mal süßer als Zucker, löst Schleim und lindert Magenreizungen. Die Wurzel wird geschält, in Stücke geschnitten und im Mörser zerkleinert.',
  'A legume from southern Europe and western Asia with deep yellow runners. Glycyrrhizin is 50 times sweeter than sugar, loosens mucus and soothes stomach irritation. The root is peeled, cut and crushed in the mortar.');

P('ingwer', 'Ingwer', 'Ginger', 'Zingiber officinale', 'Zingiberaceae', 'root', '#d8b25a', 3,
  { nausea: 3, warm: 3, digest: 1, immune: 1, fever: 1 }, ['spicy', 'citrus'], { exotic: true },
  'Tropische Staude, deren knolliger Wurzelstock (Rhizom) verwendet wird. Scharfe Gingerole wandeln sich beim Trocknen in noch schärfere Shogaole – getrockneter Ingwer wärmt daher stärker als frischer. Wirksam gegen Übelkeit und Reisekrankheit.',
  'A tropical perennial whose knobbly rhizome is used. Pungent gingerols turn into even hotter shogaols on drying – so dried ginger warms more than fresh. Effective against nausea and motion sickness.');

P('zimt', 'Ceylon-Zimt', 'Ceylon Cinnamon', 'Cinnamomum verum', 'Lauraceae', 'bark', '#b4693a', 3,
  { warm: 3, digest: 1, circ: 1 }, ['sweet', 'spicy'], { exotic: true },
  'Die dünne Innenrinde junger Triebe des Ceylon-Zimtbaums rollt sich beim Trocknen zu vielschichtigen, zerbrechlichen Stangen. Zimtaldehyd wärmt und regt die Verdauung an. Ceylon-Zimt enthält – anders als Cassia – kaum Cumarin.',
  'The thin inner bark of young Ceylon cinnamon shoots curls into multi-layered, brittle quills as it dries. Cinnamaldehyde warms and stimulates digestion. Unlike cassia, Ceylon cinnamon contains hardly any coumarin.');

P('kardamom', 'Grüner Kardamom', 'Green Cardamom', 'Elettaria cardamomum', 'Zingiberaceae', 'seed', '#9cb07a', 3,
  { digest: 2, warm: 1, nausea: 1 }, ['spicy', 'citrus'], { exotic: true },
  'Ingwergewächs aus den Westghats Indiens; die grünen, dreikantigen Kapseln werden kurz vor der Reife von Hand gepflückt. Die schwarzen Samen darin duften nach Eukalyptus und Zitrone (Cineol, Terpinylacetat). Drittteuerstes Gewürz der Welt.',
  'A ginger relative from India\'s Western Ghats; the green, three-sided pods are hand-picked shortly before ripening. The black seeds inside smell of eucalyptus and lemon (cineole, terpinyl acetate). The world\'s third most expensive spice.');

P('nelke', 'Gewürznelke', 'Clove', 'Syzygium aromaticum', 'Myrtaceae', 'bud', '#7a3b2a', 3,
  { warm: 2, throat: 1, digest: 1 }, ['spicy', 'sweet'], { exotic: true },
  'Die getrockneten, noch geschlossenen Blütenknospen eines Myrtengewächses von den Molukken. Bis zu 20 % ätherisches Öl, fast nur Eugenol – betäubend, antiseptisch und wärmend. Ein Nelkenkopf auf Wasser gelegt schwimmt senkrecht, wenn er gut ist.',
  'The dried, still-closed flower buds of a myrtle from the Moluccas. Up to 20 % essential oil, almost all eugenol – numbing, antiseptic and warming. A good clove floats upright on water.');

P('sternanis', 'Sternanis', 'Star Anise', 'Illicium verum', 'Schisandraceae', 'fruit', '#7c4a2d', 3,
  { cough: 2, digest: 1, warm: 1 }, ['sweet', 'spicy'], { exotic: true, warn: { de: 'Nicht verwechseln mit dem giftigen Japanischen Sternanis (Illicium anisatum).', en: 'Never confuse with toxic Japanese star anise (Illicium anisatum).' } },
  'Die achtzackigen, holzigen Sammelbalgfrüchte eines immergrünen Baumes aus Südchina und Vietnam. Sie enthalten wie Anis reichlich Anethol und dazu Shikimisäure, den Ausgangsstoff des Grippemittels Tamiflu.',
  'The eight-pointed, woody fruits of an evergreen tree from southern China and Vietnam. Like anise they are rich in anethole, plus shikimic acid – the starting material of the flu drug Tamiflu.');

P('pfeffer', 'Schwarzer Pfeffer', 'Black Pepper', 'Piper nigrum', 'Piperaceae', 'seed', '#3a2e28', 3,
  { warm: 2, digest: 1 }, ['spicy'], { exotic: true },
  'Die unreif geernteten Steinfrüchte einer Kletterpflanze aus Kerala werden in der Sonne schwarz und runzlig. Piperin brennt auf der Zunge, regt die Verdauung an und verbessert die Aufnahme von Curcumin um ein Vielfaches – daher gehört er in jede Goldene Milch.',
  'The unripe drupes of a climbing vine from Kerala turn black and wrinkled in the sun. Piperine burns on the tongue, stimulates digestion and multiplies the absorption of curcumin – which is why it belongs in every golden milk.');

P('hibiskus', 'Hibiskusblüten', 'Roselle Hibiscus', 'Hibiscus sabdariffa', 'Malvaceae', 'flower', '#b3203a', 3,
  { circ: 2, vitamin: 1 }, ['sour', 'fruity'], { exotic: true },
  'Verwendet werden die fleischigen, rubinroten Kelche der Rosellepflanze, die nach der Blüte anschwellen. Fruchtsäuren und Anthocyane färben den Tee leuchtend rot und schmecken angenehm säuerlich. Als „Karkadeh“ in Ägypten und „Agua de Jamaica“ in Mexiko beliebt; senkt leicht den Blutdruck.',
  'The fleshy, ruby-red calyces of the roselle plant, which swell after flowering, are used. Fruit acids and anthocyanins dye the tea bright red and taste pleasantly tart. Loved as "karkadeh" in Egypt and "agua de Jamaica" in Mexico; it lowers blood pressure slightly.');

P('rooibos', 'Rotbusch', 'Rooibos', 'Aspalathus linearis', 'Fabaceae', 'leaf', '#6f8f4a', 3,
  { calm: 1, digest: 1, sleep: 1 }, ['sweet', 'nutty'], { exotic: true, ferm: ['fermented'] },
  'Ginsterartiger Strauch, der nur in den Zederbergen Südafrikas wächst. Die nadelförmigen Blätter werden gehäckselt, angefeuchtet und in Haufen fermentiert – dabei färben sie sich fuchsrot und entwickeln ihr honigsüßes Aroma. Unfermentiert bleibt er grün. Koffeinfrei und reich an Aspalathin.',
  'A broom-like shrub that grows only in South Africa\'s Cederberg mountains. The needle-like leaves are chopped, moistened and fermented in heaps – turning fox-red and developing their honeyed aroma. Unfermented it stays green. Caffeine-free and rich in aspalathin.');

P('honigbusch', 'Honigbusch', 'Honeybush', 'Cyclopia intermedia', 'Fabaceae', 'leaf', '#8a9a4a', 3,
  { calm: 1, cough: 1 }, ['honey', 'sweet'], { exotic: true, ferm: ['fermented'] },
  'Verwandter des Rooibos aus den Bergen der südafrikanischen Kapregion, dessen gelbe Blüten nach Honig duften. Wie Rooibos wird er traditionell bei hoher Hitze fermentiert und ist koffeinfrei. Mangiferin und Hesperidin geben ihm leicht hustenlindernde Eigenschaften.',
  'A rooibos relative from the mountains of South Africa\'s Cape, whose yellow flowers smell of honey. Like rooibos it is traditionally fermented at high heat and is caffeine-free. Mangiferin and hesperidin give it mild cough-soothing properties.');

P('orangenschale', 'Orangenschale', 'Orange Peel', 'Citrus × sinensis', 'Rutaceae', 'peel', '#f08c2a', 3,
  { digest: 1, vitamin: 1, mood: 1 }, ['citrus', 'bitter'], { exotic: true },
  'Die äußere, ölreiche Schalenschicht (Flavedo) der Süßorange. Die winzigen Öldrüsen voller Limonen geben Mischungen Frische, die Bitterstoffe der weißen Schicht (Albedo) regen den Appetit an. In dünnen Streifen schälen und bei niedriger Hitze trocknen.',
  'The outer, oil-rich layer (flavedo) of the sweet orange. Tiny oil glands full of limonene bring freshness to blends, while the bitter white layer (albedo) whets the appetite. Peel in thin strips and dry at low heat.');

P('zitronenschale', 'Zitronenschale', 'Lemon Peel', 'Citrus × limon', 'Rutaceae', 'peel', '#f2d43a', 3,
  { vitamin: 2, digest: 1 }, ['citrus'], { exotic: true },
  'Gelbe Schale unbehandelter Zitronen mit Citral und Limonen. Gibt Kräuter- und Früchtetees eine helle, frische Note. Nur die äußere Schicht abreiben – das Weiße darunter schmeckt bitter.',
  'The yellow zest of untreated lemons, rich in citral and limonene. Gives herbal and fruit teas a bright, fresh note. Grate only the outer layer – the pith beneath is bitter.');

P('bergamotte', 'Bergamotteschale', 'Bergamot Peel', 'Citrus bergamia', 'Rutaceae', 'peel', '#c9d44a', 3,
  { mood: 2, calm: 1 }, ['citrus', 'floral'], { exotic: true },
  'Birnenförmige, grünlich-gelbe Zitrusfrucht, die fast nur an der Küste Kalabriens wächst. Ihr blumig-zitroniges Schalenöl (Linalylacetat, Limonen) ist das Geheimnis des Earl Grey. Die Frucht selbst ist kaum genießbar sauer und bitter.',
  'A pear-shaped, greenish-yellow citrus that grows almost only on the Calabrian coast. Its floral, lemony peel oil (linalyl acetate, limonene) is the secret of Earl Grey. The fruit itself is almost inedibly sour and bitter.');

P('kornblume', 'Kornblume', 'Cornflower', 'Centaurea cyanus', 'Asteraceae', 'flower', '#3a6fd6', 3,
  { mood: 1, calm: 1 }, ['floral'], {},
  'Einst ein Ackerunkraut im Getreide, heute selten geworden. Die tiefblauen Röhrenblüten verdanken ihre Farbe dem Farbstoff Protocyanin. Geschmacklich zurückhaltend, aber eine wunderschöne „Schmuckdroge“ in Earl-Grey-Mischungen.',
  'Once a weed in cornfields, now rare. The deep blue tubular florets owe their colour to the pigment protocyanin. Subtle in taste, but a beautiful decorative ingredient in Earl Grey blends.');

P('rose', 'Rosenblüten', 'Rose Petals', 'Rosa × damascena', 'Rosaceae', 'flower', '#e07a9a', 3,
  { mood: 2, calm: 1 }, ['floral', 'sweet'], {},
  'Die Damaszener-Rose aus dem bulgarischen Rosental liefert das kostbare Rosenöl – für einen Liter braucht es rund drei Tonnen Blüten. Geraniol und Citronellol duften süß und heben die Stimmung. Die Knospen frühmorgens pflücken, bevor die Sonne das Öl verfliegen lässt.',
  'The Damask rose of Bulgaria\'s Rose Valley yields precious rose oil – one litre takes around three tonnes of petals. Geraniol and citronellol smell sweet and lift the mood. Pick the buds early in the morning before the sun drives off the oil.');

P('mariendistel', 'Mariendistel', 'Milk Thistle', 'Silybum marianum', 'Asteraceae', 'seed', '#6b5a48', 3,
  { liver: 3 }, ['nutty', 'bitter'], {},
  'Mächtige Distel mit weiß marmorierten Blättern – der Legende nach Tropfen der Milch Marias. Die harten Früchte enthalten Silymarin, das Leberzellen schützt. Silymarin ist schlecht wasserlöslich: Samen im Mörser fein zerstoßen.',
  'A mighty thistle with white-marbled leaves – by legend, drops of the Virgin Mary\'s milk. The hard fruits contain silymarin, which protects liver cells. Silymarin dissolves poorly in water: grind the seeds finely in the mortar.');

P('artischocke', 'Artischockenblätter', 'Artichoke Leaf', 'Cynara cardunculus var. scolymus', 'Asteraceae', 'leaf', '#7f9a7a', 3,
  { liver: 3, digest: 1 }, ['bitter', 'herbal'], {},
  'Die großen, fiederspaltigen Blätter der Artischocke – nicht die Blütenknospe, die wir essen. Cynarin und Chlorogensäure steigern den Gallenfluss und helfen bei Völlegefühl nach fettem Essen. Sehr bitter, gern mit Minze mischen.',
  'The large, deeply lobed leaves of the artichoke – not the flower bud we eat. Cynarin and chlorogenic acid increase bile flow and help with fullness after rich meals. Very bitter; mix with mint.');

P('enzian', 'Gelber Enzian', 'Great Yellow Gentian', 'Gentiana lutea', 'Gentianaceae', 'root', '#c89a3a', 3,
  { digest: 2, liver: 2 }, ['bitter'], {},
  'Bis zu 60 Jahre alt werdende Alpenstaude mit dicker, gelber Wurzel. Amarogentin ist einer der bittersten bekannten Stoffe – noch in einer Verdünnung von 1 : 58 Millionen schmeckbar. Regt Speichel, Magensaft und Galle an. Geschützt; nur aus Anbau.',
  'An Alpine perennial that can live 60 years, with a thick yellow root. Amarogentin is one of the bitterest substances known – detectable at 1 in 58 million. It stimulates saliva, gastric juice and bile. Protected; use only cultivated roots.');

P('engelwurz', 'Engelwurz', 'Angelica', 'Angelica archangelica', 'Apiaceae', 'root', '#b8a37a', 3,
  { digest: 2, cramp: 1, warm: 1 }, ['bitter', 'spicy'], {},
  'Mannshoher Doldenblütler des Nordens; der Erzengel Raphael soll ihn als Pestmittel offenbart haben. Die aromatische Wurzel enthält Bitterstoffe und Furocumarine, wärmt und löst Völlegefühl. Zutat in Kräuterlikören wie Chartreuse.',
  'A man-high umbellifer of the north; the archangel Raphael is said to have revealed it as a plague remedy. The aromatic root contains bitters and furanocoumarins, warms and relieves fullness. An ingredient of herbal liqueurs such as Chartreuse.');

P('wermut', 'Wermut', 'Wormwood', 'Artemisia absinthium', 'Asteraceae', 'herb', '#a8b4a0', 3,
  { digest: 2, liver: 2 }, ['bitter'], { warn: { de: 'Enthält Thujon – nur kurzzeitig und sparsam.', en: 'Contains thujone – use briefly and sparingly.' } },
  'Silbrig behaarter Halbstrauch und Namensgeber des Absinths. Absinthin ist extrem bitter und regt die Verdauungssäfte an. Schon eine Prise reicht für eine ganze Kanne.',
  'A silvery-haired subshrub and namesake of absinthe. Absinthin is extremely bitter and stimulates the digestive juices. A pinch is enough for a whole pot.');

P('islaendischmoos', 'Isländisches Moos', 'Iceland Moss', 'Cetraria islandica', 'Parmeliaceae', 'herb', '#b6a57a', 3,
  { throat: 3, cough: 1 }, ['bitter', 'earthy'], {},
  'Kein Moos, sondern eine Strauchflechte – eine Symbiose aus Pilz und Alge – der Tundra und Hochgebirge. Die Polysaccharide Lichenin und Isolichenin quellen zu einem Schleim, der den gereizten Rachen umhüllt. In Island wurde sie früher zu Brot verbacken.',
  'Not a moss but a fruticose lichen – a symbiosis of fungus and alga – from tundra and high mountains. The polysaccharides lichenin and isolichenin swell into a mucilage that coats an irritated throat. In Iceland it was once baked into bread.');

P('echinacea', 'Purpur-Sonnenhut', 'Purple Coneflower', 'Echinacea purpurea', 'Asteraceae', 'herb', '#c25a8a', 3,
  { immune: 3 }, ['herbal', 'earthy'], {},
  'Nordamerikanische Präriestaude mit purpurnen, herabhängenden Strahlenblüten und igelartigem Blütenkegel. Alkamide, die auf der Zunge prickeln, und Polysaccharide sollen die Abwehr bei beginnenden Infekten stärken. Von den Ureinwohnern der Plains seit Jahrhunderten genutzt.',
  'A North American prairie perennial with drooping purple rays and a spiny cone. Alkamides that tingle on the tongue and polysaccharides are said to boost the defences at the start of an infection. Used by the Plains peoples for centuries.');

P('maedesuess', 'Mädesüß', 'Meadowsweet', 'Filipendula ulmaria', 'Rosaceae', 'flower', '#f4ecd6', 3,
  { headache: 2, fever: 2, joints: 1 }, ['honey', 'nutty'], {},
  'Cremeweiße, nach Honig und Mandel duftende Blütenrispen an Bachufern. Aus ihren Salicylaten wurde 1897 Acetylsalicylsäure abgeleitet – „Aspirin“ steht für „A-Spiraea“, den alten Gattungsnamen. Lindert Kopfschmerz und Fieber, ohne den Magen zu reizen.',
  'Creamy-white flower panicles smelling of honey and almond on stream banks. Its salicylates inspired acetylsalicylic acid in 1897 – "aspirin" stands for "a-Spiraea", the old genus name. Relieves headache and fever without upsetting the stomach.');

P('weidenrinde', 'Weidenrinde', 'White Willow Bark', 'Salix alba', 'Salicaceae', 'bark', '#9a7a5a', 3,
  { headache: 3, joints: 2, fever: 1 }, ['bitter', 'earthy'], { warn: { de: 'Nicht bei Salicylat-Allergie.', en: 'Avoid with salicylate allergy.' } },
  'Die Rinde zwei- bis dreijähriger Zweige der Silberweide wird im Frühjahr geschält. Salicin wird im Körper zu Salicylsäure umgebaut und lindert Schmerzen, Fieber und Entzündungen – die Urform des Aspirins. Lange kochen lassen.',
  'The bark of two- to three-year-old white willow twigs is peeled in spring. The body converts salicin into salicylic acid, relieving pain, fever and inflammation – the ancestor of aspirin. Simmer for a long time.');

P('passionsblume', 'Passionsblume', 'Passionflower', 'Passiflora incarnata', 'Passifloraceae', 'herb', '#8a6ac2', 3,
  { calm: 3, sleep: 2 }, ['grassy', 'herbal'], { exotic: true },
  'Rankende Staude aus dem Südosten der USA mit spektakulären Blüten, in denen Missionare die Leidenswerkzeuge Christi sahen. Das getrocknete Kraut enthält Flavonoide wie Vitexin und lindert nervöse Unruhe und Einschlafstörungen.',
  'A climbing perennial from the south-eastern USA with spectacular flowers in which missionaries saw the instruments of Christ\'s Passion. The dried herb contains flavonoids such as vitexin and relieves nervous restlessness and trouble falling asleep.');

P('zitronenverbene', 'Zitronenverbene', 'Lemon Verbena', 'Aloysia citrodora', 'Verbenaceae', 'leaf', '#a6c75a', 3,
  { calm: 2, digest: 1, sleep: 1 }, ['citrus', 'sweet'], { exotic: true },
  'Strauch aus Südamerika mit lanzettlichen Blättern, die intensiver nach Zitrone duften als die Frucht selbst (Citral). In Frankreich als „verveine“ der klassische Abendtee nach dem Essen.',
  'A South American shrub with lance-shaped leaves that smell more of lemon than the fruit itself (citral). In France "verveine" is the classic after-dinner evening tea.');

P('zitronengras', 'Zitronengras', 'Lemongrass', 'Cymbopogon citratus', 'Poaceae', 'leaf', '#c2cf6a', 3,
  { digest: 1, calm: 1, fever: 1 }, ['citrus', 'grassy'], { exotic: true },
  'Tropisches Gras, das in dichten Horsten wächst; die Halme duften nach Citral. In Südostasien Würze für Currys und fiebersenkender Hausmitteltee. Die harten Halme in Ringe schneiden, damit sie ihr Aroma abgeben.',
  'A tropical grass growing in dense clumps; its stalks smell of citral. In Southeast Asia a curry spice and a fever-reducing household tea. Slice the tough stalks into rings so they release their aroma.');

P('bockshornklee', 'Bockshornklee', 'Fenugreek', 'Trigonella foenum-graecum', 'Fabaceae', 'seed', '#c9a24f', 3,
  { digest: 1, throat: 1 }, ['nutty', 'sweet'], { roast: { fx: { digest: 1, warm: 1 }, taste: ['nutty', 'sweet'] } },
  'Die harten, kantigen, gelben Samen duften nach Ahornsirup (Sotolon) – man riecht sie im Schweiß, wenn man viel davon isst. Schleimstoffe lindern Reizungen; geröstet wird ihr Geschmack nussig-süß.',
  'The hard, angular yellow seeds smell of maple syrup (sotolone) – you can smell them in your sweat after eating lots. Mucilage soothes irritation; roasted they become nutty and sweet.');

P('wacholder', 'Wacholderbeeren', 'Juniper Berries', 'Juniperus communis', 'Cupressaceae', 'berry', '#3d4a6a', 3,
  { digest: 2, bladder: 1, warm: 1 }, ['resinous', 'spicy'], { warn: { de: 'Nicht bei Nierenerkrankungen und in der Schwangerschaft.', en: 'Avoid with kidney disease and during pregnancy.' } },
  'Die blauschwarz bereiften „Beeren“ sind eigentlich fleischige Zapfen eines Nadelgehölzes und brauchen drei Jahre zur Reife. Ihr harzig-würziges Öl mit α-Pinen gibt Gin seinen Geschmack und regt Verdauung und Nieren an. Vor dem Aufguss anquetschen.',
  'The blue-black frosted "berries" are really fleshy cones of a conifer and take three years to ripen. Their resinous, spicy oil with α-pinene gives gin its flavour and stimulates digestion and kidneys. Crush before brewing.');

P('cranberry', 'Cranberry', 'Cranberry', 'Vaccinium macrocarpon', 'Ericaceae', 'berry', '#b5243a', 3,
  { bladder: 2, vitamin: 1 }, ['sour', 'fruity'], { exotic: true },
  'Großfrüchtige Moosbeere aus den Mooren Nordamerikas, die zur Ernte in gefluteten Feldern an die Oberfläche treibt. A-Typ-Proanthocyanidine erschweren es Bakterien, an der Blasenwand zu haften.',
  'A large-fruited bog berry from North American wetlands that floats to the surface when fields are flooded for harvest. Type-A proanthocyanidins make it harder for bacteria to cling to the bladder wall.');

P('sanddorn', 'Sanddorn', 'Sea Buckthorn', 'Hippophae rhamnoides', 'Elaeagnaceae', 'berry', '#f0962a', 3,
  { vitamin: 3, immune: 2 }, ['sour', 'fruity'], {},
  'Dorniger Strauch der Küstendünen mit dicht an den Zweigen sitzenden, orangen Beeren – die „Zitrone des Nordens“. Bis zu 900 mg Vitamin C pro 100 g, dazu Carotinoide und das seltene Omega-7-Fett. Die Beeren werden mitsamt Zweigen gefroren abgeschüttelt.',
  'A thorny shrub of coastal dunes with orange berries crowded along its branches – the "lemon of the north". Up to 900 mg vitamin C per 100 g plus carotenoids and rare omega-7 fat. The berries are frozen on the branches and shaken off.');

/* ======================= Stufe 4 – Ferne Teegärten ======================= */

P('mate', 'Mate', 'Yerba Mate', 'Ilex paraguariensis', 'Aquifoliaceae', 'leaf', '#7a9a3a', 4,
  { energy: 3, focus: 1, digest: 1 }, ['grassy', 'bitter'], { caff: true, exotic: true, temp: 80, roast: { fx: { energy: 2, digest: 1, warm: 1 }, taste: ['smoky', 'nutty'] } },
  'Stechpalmengewächs der subtropischen Wälder Paraguays, Brasiliens und Argentiniens. Die Blätter werden über Feuer geröstet (Sapecado), getrocknet und monatelang gelagert. Koffein, Theobromin und Chlorogensäure machen munter. Getrunken aus der Kalebasse mit Metallstrohhalm (Bombilla). Geröstet ergibt er „Mate tostado“.',
  'A holly from the subtropical forests of Paraguay, Brazil and Argentina. The leaves are flash-roasted over fire (sapecado), dried and aged for months. Caffeine, theobromine and chlorogenic acid wake you up. Drunk from a gourd through a metal straw (bombilla). Roasted it becomes "mate tostado".');

P('guayusa', 'Guayusa', 'Guayusa', 'Ilex guayusa', 'Aquifoliaceae', 'leaf', '#4f8a3a', 4,
  { energy: 2, focus: 2 }, ['sweet', 'grassy'], { caff: true, exotic: true },
  'Stechpalmenbaum des ecuadorianischen Amazonas. Die Kichwa trinken den Aufguss vor Sonnenaufgang, um Träume zu deuten und wach für die Jagd zu sein. Viel Koffein, aber auch L-Theanin – ruhig-wach statt nervös, mit milder Süße ohne Bitterkeit.',
  'A holly tree of the Ecuadorian Amazon. The Kichwa drink it before dawn to interpret dreams and stay alert for the hunt. Plenty of caffeine but also L-theanine – calmly alert rather than jittery, mildly sweet without bitterness.');

P('tulsi', 'Tulsi (Heiliges Basilikum)', 'Tulsi (Holy Basil)', 'Ocimum tenuiflorum', 'Lamiaceae', 'leaf', '#7a5a8a', 4,
  { calm: 2, immune: 2, focus: 1 }, ['spicy', 'sweet'], { exotic: true },
  'In Indien heilige Pflanze, die vor fast jedem Hindu-Haus im Topf steht. Eugenol gibt ein nelkenartiges Aroma; im Ayurveda gilt Tulsi als Adaptogen, das Körper und Geist hilft, mit Stress umzugehen.',
  'A sacred plant in India, potted in front of almost every Hindu home. Eugenol gives a clove-like aroma; in Ayurveda tulsi is an adaptogen that helps body and mind cope with stress.');

P('kurkuma', 'Kurkuma', 'Turmeric', 'Curcuma longa', 'Zingiberaceae', 'root', '#e8a21a', 4,
  { joints: 2, liver: 2, warm: 1 }, ['earthy', 'spicy'], { exotic: true },
  'Ingwergewächs Südasiens mit leuchtend orangem Rhizom. Curcumin färbt Currys und Mönchsroben, wirkt entzündungshemmend und galletreibend – wird aber nur mit Pfeffer und etwas Fett gut aufgenommen. Die Rhizome werden gekocht, getrocknet und poliert.',
  'A South Asian ginger relative with a bright orange rhizome. Curcumin colours curries and monks\' robes, is anti-inflammatory and promotes bile – but is absorbed well only with pepper and a little fat. The rhizomes are boiled, dried and polished.');

P('lapacho', 'Lapacho', "Pau d'Arco", 'Handroanthus impetiginosus', 'Bignoniaceae', 'bark', '#9a5a3a', 4,
  { immune: 2, joints: 1 }, ['earthy', 'sweet'], { exotic: true },
  'Die Innenrinde des rosa blühenden Lapachobaums aus Südamerika, den die Inka als „Baum des Lebens“ verehrten. Naphthochinone wie Lapachol sollen die Abwehr stärken. Der rötliche Aufguss schmeckt mild nach Vanille und Holz; zehn Minuten köcheln.',
  'The inner bark of South America\'s pink-flowering lapacho tree, revered by the Inca as the "tree of life". Naphthoquinones such as lapachol are said to strengthen the defences. The reddish brew tastes mildly of vanilla and wood; simmer for ten minutes.');

P('moringa', 'Moringa', 'Moringa', 'Moringa oleifera', 'Moringaceae', 'leaf', '#6aa84a', 4,
  { vitamin: 2, energy: 1 }, ['grassy', 'earthy'], { exotic: true },
  'Schnellwüchsiger „Wunderbaum“ vom Fuß des Himalaya mit gefiederten, kleinen Blättchen. Reich an Eisen, Calcium, Vitaminen und Eiweiß – in Afrika gegen Mangelernährung angebaut. Schmeckt grasig-spinatig.',
  'A fast-growing "miracle tree" from the Himalayan foothills with small, feathery leaflets. Rich in iron, calcium, vitamins and protein – grown in Africa to fight malnutrition. Tastes grassy, like spinach.');

P('chrysantheme', 'Chrysanthemenblüten', 'Chrysanthemum', 'Chrysanthemum × morifolium', 'Asteraceae', 'flower', '#f3e08a', 4,
  { fever: 1, headache: 1, calm: 1 }, ['floral', 'honey'], { exotic: true },
  'Kleine gelbe oder weiße Blütenköpfchen der Sorte „Hangbaiju“ aus Zhejiang. In der chinesischen Medizin „kühlend“: bei Hitzegefühl, Kopfschmerz und müden Augen. Die ganzen Blüten entfalten sich im Glas wunderschön.',
  'Small yellow or white flower heads of the "Hangbaiju" variety from Zhejiang. "Cooling" in Chinese medicine: for heat, headache and tired eyes. The whole flowers unfold beautifully in a glass.');

P('jasmin', 'Jasminblüten', 'Jasmine Blossom', 'Jasminum sambac', 'Oleaceae', 'flower', '#fbf6ea', 4,
  { calm: 2, mood: 2 }, ['floral', 'sweet'], { exotic: true, temp: 85 },
  'Arabischer Jasmin öffnet seine weißen Blüten erst am Abend. Für Jasmintee werden sie nachts mehrmals über grünen Tee geschichtet, der den Duft (Benzylacetat, Linalool) aufnimmt. Beruhigt und hebt die Stimmung.',
  'Arabian jasmine opens its white flowers only at dusk. For jasmine tea they are layered over green tea several times at night, which absorbs the scent (benzyl acetate, linalool). Calming and mood-lifting.');

P('osmanthus', 'Duftblüte', 'Osmanthus', 'Osmanthus fragrans', 'Oleaceae', 'flower', '#f3a83a', 4,
  { mood: 2, cough: 1 }, ['floral', 'fruity'], { exotic: true },
  'Winzige, orangegoldene Blüten eines immergrünen Strauchs aus China, die im Herbst nach Aprikose und Pfirsich duften. Klassischer Partner für Oolong und grünen Tee; in der Volksmedizin gegen Husten.',
  'Tiny orange-gold flowers of an evergreen Chinese shrub that smell of apricot and peach in autumn. A classic partner for oolong and green tea; in folk medicine used for coughs.');

P('schmetterlingserbse', 'Schmetterlingserbse', 'Butterfly Pea', 'Clitoria ternatea', 'Fabaceae', 'flower', '#2f4ad6', 4,
  { focus: 1, mood: 1 }, ['earthy', 'floral'], { exotic: true },
  'Rankende Hülsenfrucht Südostasiens mit leuchtend blauen Blüten. Ternatin-Anthocyane färben den Tee tiefblau – und mit einem Spritzer Säure wechselt er zu Violett. In Thailand als „Nam Dok Anchan“ beliebt.',
  'A climbing Southeast Asian legume with brilliant blue flowers. Ternatin anthocyanins dye the tea deep blue – and a splash of acid turns it violet. Popular in Thailand as "nam dok anchan".');

P('gerste', 'Gerste', 'Barley', 'Hordeum vulgare', 'Poaceae', 'grain', '#d6b56a', 4,
  { digest: 1 }, ['grassy'], { roast: { fx: { digest: 1, calm: 1 }, taste: ['nutty', 'malty'] } },
  'Eines der ältesten Getreide der Welt. Dunkel geröstet ergibt sie den japanischen Mugicha bzw. koreanischen Boricha – koffeinfrei, nussig, im Sommer eiskalt getrunken. Ohne Rösten schmeckt der Aufguss fade.',
  'One of the world\'s oldest grains. Roasted dark it makes Japanese mugicha or Korean boricha – caffeine-free, nutty and drunk ice-cold in summer. Unroasted the brew tastes flat.');

P('reis', 'Reis', 'Rice', 'Oryza sativa', 'Poaceae', 'grain', '#f1e6c8', 4,
  { digest: 1 }, ['grassy'], { roast: { fx: { digest: 1, calm: 1 }, taste: ['nutty'] } },
  'Gerösteter Klebreis – manche Körner platzen dabei auf wie Popcorn – gibt dem japanischen Genmaicha seinen Duft nach frischem Brot. Einst das „Tee des Volkes“, weil der Reis den teuren Tee streckte.',
  'Roasted glutinous rice – some grains pop like popcorn – gives Japanese genmaicha its fresh-bread aroma. Once the "people\'s tea", because the rice stretched expensive tea.');

P('buchweizen', 'Tatarischer Buchweizen', 'Tartary Buckwheat', 'Fagopyrum tataricum', 'Polygonaceae', 'grain', '#b08a4a', 4,
  { circ: 1, digest: 1 }, ['nutty'], { roast: { fx: { circ: 2, digest: 1 }, taste: ['nutty', 'sweet'] } },
  'Kein Getreide, sondern ein Knöterichgewächs. Die gerösteten Körner ergeben den japanischen Sobacha mit kräftigem Nussaroma. Besonders reich an Rutin, das die Gefäße stärkt. Koffeinfrei.',
  'Not a grain but a knotweed relative. The roasted kernels make Japanese sobacha with a strong nutty aroma. Especially rich in rutin, which strengthens blood vessels. Caffeine-free.');

P('zichorie', 'Wegwarte (Zichorie)', 'Chicory Root', 'Cichorium intybus', 'Asteraceae', 'root', '#8a6a4a', 4,
  { liver: 2, digest: 2 }, ['bitter', 'earthy'], { roast: { fx: { liver: 1, digest: 2, energy: 1 }, taste: ['nutty', 'bitter', 'malty'] } },
  'Die Wegwarte öffnet ihre himmelblauen Blüten nur morgens. Ihre Wurzel liefert geröstet den „Muckefuck“, den Kaffee der Notzeiten. Inulin nährt die Darmflora, Bitterstoffe regen die Galle an.',
  'Chicory opens its sky-blue flowers only in the morning. Roasted, its root becomes "Muckefuck", the coffee of hard times. Inulin feeds the gut flora, bitters stimulate bile.');

P('kakaoschale', 'Kakaoschalen', 'Cocoa Husks', 'Theobroma cacao', 'Malvaceae', 'peel', '#6a3a22', 4,
  { mood: 2, energy: 1 }, ['sweet', 'nutty'], { exotic: true, caff: true },
  'Die dünnen Samenschalen der gerösteten Kakaobohne, ein Nebenprodukt der Schokoladenherstellung. Der Aufguss duftet nach Schokolade, ist fast kalorienfrei und enthält Theobromin, das sanft anregt und die Stimmung hebt.',
  'The thin seed shells of roasted cocoa beans, a by-product of chocolate making. The brew smells of chocolate, is almost calorie-free and contains theobromine, which gently stimulates and lifts the mood.');

P('cascara', 'Kaffeekirsche (Cascara)', 'Coffee Cherry (Cascara)', 'Coffea arabica', 'Rubiaceae', 'fruit', '#9a2a2a', 4,
  { energy: 2, mood: 1 }, ['fruity', 'sweet'], { exotic: true, caff: true },
  'Die getrocknete Fruchthaut der Kaffeekirsche, die sonst weggeworfen wird. Im Jemen trinkt man sie seit Jahrhunderten als „Qishr“. Schmeckt nach Hagebutte, Rosine und Hibiskus – und enthält etwas Koffein.',
  'The dried skin and pulp of the coffee cherry, usually thrown away. In Yemen it has been drunk for centuries as "qishr". Tastes of rosehip, raisin and hibiscus – and contains some caffeine.');

P('vanille', 'Vanille', 'Vanilla', 'Vanilla planifolia', 'Orchidaceae', 'fruit', '#3a2a1a', 4,
  { mood: 2, calm: 1 }, ['sweet'], { exotic: true },
  'Die Kapselfrucht einer Kletterorchidee aus Mexiko. Jede Blüte blüht nur einen Tag und muss außerhalb Mexikos von Hand bestäubt werden. Erst monatelanges Schwitzen und Trocknen erzeugt das Vanillin. Zweitteuerstes Gewürz der Welt.',
  'The seed pod of a climbing orchid from Mexico. Each flower opens for one day and must be hand-pollinated outside Mexico. Only months of sweating and drying create the vanillin. The world\'s second most expensive spice.');

P('eukalyptus', 'Eukalyptusblätter', 'Eucalyptus Leaf', 'Eucalyptus globulus', 'Myrtaceae', 'leaf', '#7aa3a0', 4,
  { nose: 3, cough: 2 }, ['minty', 'resinous'], { exotic: true },
  'Blaugrüne, sichelförmige Altersblätter des Tasmanischen Blaugummibaums. Bis zu 80 % Cineol (Eukalyptol) im Öl befreien die Nase und lösen zähen Schleim. Koalas fressen fast nur Eukalyptus.',
  'Blue-green, sickle-shaped mature leaves of the Tasmanian blue gum. Oil with up to 80 % cineole (eucalyptol) clears the nose and loosens tough mucus. Koalas eat almost nothing else.');

P('zistrose', 'Zistrose', 'Rockrose', 'Cistus × incanus', 'Cistaceae', 'herb', '#c27a9a', 4,
  { immune: 2, throat: 1 }, ['herbal', 'earthy'], {},
  'Strauch der griechischen Macchia mit zerknitterten rosa Blüten, die nur einen Tag halten. Sehr reich an Polyphenolen, die Viren an der Schleimhaut abfangen sollen. Der Tee schmeckt herb und angenehm würzig.',
  'A shrub of the Greek maquis with crumpled pink flowers that last a single day. Very rich in polyphenols said to intercept viruses at the mucous membranes. The tea tastes tart and pleasantly spicy.');

P('mandarine', 'Mandarinenschale (Chenpi)', 'Tangerine Peel (Chenpi)', 'Citrus reticulata', 'Rutaceae', 'peel', '#e07a2a', 4,
  { digest: 2, cough: 1 }, ['citrus', 'sweet'], { exotic: true },
  'Gereifte Mandarinenschale aus Xinhui ist in China ein Schatz: Je älter, desto wertvoller. Sie regt die Verdauung an, löst Schleim und wird gern mit reifem Pu-Erh in die ausgehöhlte Frucht gefüllt.',
  'Aged tangerine peel from Xinhui is a treasure in China: the older, the more valuable. It aids digestion, loosens phlegm and is often stuffed with ripe pu-erh into the hollowed fruit.');

P('yuzu', 'Yuzu-Schale', 'Yuzu Peel', 'Citrus junos', 'Rutaceae', 'peel', '#e8c83a', 4,
  { vitamin: 2, mood: 1 }, ['citrus', 'floral'], { exotic: true },
  'Frostharte, runzlige Zitrusfrucht aus Ostasien, deren Schale nach Grapefruit, Mandarine und Blüten duftet. Zur Wintersonnenwende nimmt man in Japan ein heißes Yuzu-Bad.',
  'A frost-hardy, knobbly East Asian citrus whose peel smells of grapefruit, mandarin and flowers. In Japan people take a hot yuzu bath on the winter solstice.');

P('lotusblatt', 'Lotusblätter', 'Lotus Leaf', 'Nelumbo nucifera', 'Nelumbonaceae', 'leaf', '#5a9a7a', 4,
  { digest: 1, liver: 1, calm: 1 }, ['grassy', 'earthy'], { exotic: true },
  'Die riesigen, wasserabweisenden Schwimmblätter des Lotus („Lotuseffekt“). In China ein sommerlicher Tee gegen Hitze und schweres Essen. Leicht bitter, mit Aroma nach Teich und Heu.',
  'The giant, water-repellent leaves of the sacred lotus (the "lotus effect"). In China a summer tea against heat and rich food. Slightly bitter, smelling of pond and hay.');

P('teufelskralle', 'Teufelskralle', "Devil's Claw", 'Harpagophytum procumbens', 'Pedaliaceae', 'root', '#8a5a3a', 4,
  { joints: 3, digest: 1 }, ['bitter', 'earthy'], { exotic: true },
  'Kriechende Pflanze der Kalahari mit hakenbewehrten Früchten, die sich in Tierhufen verfangen. Die Speicherknollen enthalten Harpagosid, das bei Gelenk- und Rückenschmerzen eingesetzt wird. Extrem bitter.',
  'A creeping Kalahari plant with hooked fruits that snag on animals\' hooves. Its storage tubers contain harpagoside, used for joint and back pain. Extremely bitter.');

P('goji', 'Gojibeeren', 'Goji Berries', 'Lycium barbarum', 'Solanaceae', 'berry', '#d6402a', 4,
  { vitamin: 1, immune: 1, energy: 1 }, ['sweet', 'fruity'], { exotic: true },
  'Längliche, korallenrote Beeren des Bocksdorns aus Ningxia. In der chinesischen Küche seit 2000 Jahren eine Zutat für Suppen und Tee; reich an Zeaxanthin. Süß-säuerlich wie Rosine und Tomate.',
  'Elongated coral-red berries of the wolfberry from Ningxia. An ingredient in Chinese soups and teas for 2000 years; rich in zeaxanthin. Sweet-sour like raisin and tomato.');

P('aronia', 'Aroniabeeren', 'Black Chokeberry', 'Aronia melanocarpa', 'Rosaceae', 'berry', '#2a1a2a', 4,
  { immune: 2, circ: 1 }, ['sour', 'fruity'], {},
  'Nordamerikanischer Strauch mit schwarzen Beeren, die so herb sind, dass der Mund „zusammenzieht“ (choke). Sie gehören zu den anthocyanreichsten Früchten überhaupt.',
  'A North American shrub with black berries so astringent your mouth puckers (hence "choke"). Among the fruits richest in anthocyanins.');

/* ======================= Stufe 5 – Legendäre Raritäten ======================= */

P('ginseng', 'Ginseng', 'Korean Ginseng', 'Panax ginseng', 'Araliaceae', 'root', '#e6c79a', 5,
  { energy: 2, focus: 2, immune: 1 }, ['earthy', 'bitter'], { exotic: true },
  'Die menschenähnlich verzweigte Wurzel braucht sechs Jahre im Halbschatten koreanischer Bergwälder. Ginsenoside gelten als Adaptogene, die Leistungsfähigkeit und Konzentration steigern. „Panax“ heißt „Allheilmittel“.',
  'The human-shaped forked root needs six years in the half-shade of Korean mountain forests. Ginsenosides are considered adaptogens that boost stamina and concentration. "Panax" means "cure-all".');

P('ashwagandha', 'Ashwagandha', 'Ashwagandha', 'Withania somnifera', 'Solanaceae', 'root', '#c9a27a', 5,
  { calm: 2, sleep: 2, energy: 1 }, ['earthy', 'bitter'], { exotic: true },
  'Nachtschattengewächs trockener Regionen Indiens; der Sanskritname bedeutet „Geruch des Pferdes“. Withanolide gelten im Ayurveda als beruhigendes Adaptogen gegen Stress und Schlafprobleme.',
  'A nightshade of dry Indian regions; the Sanskrit name means "smell of a horse". Withanolides are regarded in Ayurveda as a calming adaptogen for stress and sleep problems.');

P('ginkgo', 'Ginkgoblätter', 'Ginkgo Leaf', 'Ginkgo biloba', 'Ginkgoaceae', 'leaf', '#d6c24a', 5,
  { focus: 2, circ: 2 }, ['grassy', 'bitter'], {},
  'Der einzige Überlebende einer 200 Millionen Jahre alten Pflanzengruppe; sechs Ginkgos überlebten die Atombombe von Hiroshima. Die fächerförmigen Blätter färben sich im Herbst goldgelb. Flavonglykoside und Terpenlactone fördern die Durchblutung des Gehirns.',
  'The sole survivor of a 200-million-year-old plant group; six ginkgos survived the Hiroshima bomb. The fan-shaped leaves turn golden in autumn. Flavone glycosides and terpene lactones boost blood flow to the brain.');

P('safran', 'Safran', 'Saffron', 'Crocus sativus', 'Iridaceae', 'flower', '#d6302a', 5,
  { mood: 3, calm: 1 }, ['floral', 'honey'], { exotic: true },
  'Die drei roten Narbenfäden eines Herbstkrokus werden von Hand gezupft – für ein Kilo braucht es rund 150 000 Blüten. Teuerstes Gewürz der Welt. Crocin färbt goldgelb, Safranal duftet nach Heu und Honig und hebt nachweislich die Stimmung.',
  'The three red stigmas of an autumn crocus are plucked by hand – about 150,000 flowers per kilo. The world\'s most expensive spice. Crocin dyes golden-yellow, safranal smells of hay and honey and measurably lifts the mood.');

P('orangenbluete', 'Orangenblüten', 'Orange Blossom', 'Citrus × aurantium', 'Rutaceae', 'flower', '#fbf3e0', 5,
  { calm: 2, sleep: 1, mood: 1 }, ['floral', 'citrus'], { exotic: true },
  'Die weißen, wachsartigen Blüten der Bitterorange liefern das kostbare Neroliöl und Orangenblütenwasser. Im Nahen Osten ein beruhigender Abendtee; Bräute trugen sie als Symbol der Reinheit.',
  'The white, waxy blossoms of the bitter orange yield precious neroli oil and orange flower water. In the Middle East a calming evening tea; brides wore them as a symbol of purity.');

P('tausendgueldenkraut', 'Tausendgüldenkraut', 'Common Centaury', 'Centaurium erythraea', 'Gentianaceae', 'herb', '#e27aa8', 5,
  { digest: 2, liver: 1 }, ['bitter'], {},
  'Zierliches Enziangewächs mit rosa Sternblüten, die sich nur bei Sonne öffnen. Sein Name spielt auf den unschätzbaren Wert an. Bitterstoffe wie Swertiamarin wecken den Appetit – ein Klassiker vor dem Essen.',
  'A dainty gentian relative with pink star flowers that open only in sunshine. Its name hints at its priceless value ("a thousand guilders"). Bitters such as swertiamarin wake the appetite – a classic before meals.');

P('baerentraube', 'Bärentraubenblätter', 'Bearberry Leaf', 'Arctostaphylos uva-ursi', 'Ericaceae', 'leaf', '#4a6a3a', 5,
  { bladder: 3 }, ['bitter', 'earthy'], { warn: { de: 'Höchstens eine Woche, nicht öfter als fünfmal im Jahr.', en: 'At most one week, no more than five times a year.' } },
  'Immergrüner Zwergstrauch der Heiden, dessen rote Beeren Bären fressen. Die ledrigen Blätter enthalten Arbutin, das im Harn zu antibakteriellem Hydrochinon wird – bei akuter Blasenentzündung. Wirkt nur in basischem Urin.',
  'An evergreen dwarf shrub of heathland whose red berries bears eat. The leathery leaves contain arbutin, which turns into antibacterial hydroquinone in urine – for acute cystitis. Works only in alkaline urine.');
