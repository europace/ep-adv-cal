// Each treat is a seasonal favourite; traditions vary by region and family.
export const snacks = [
 ['🇩🇪','Deutschland','Germany','Lebkuchen','🍪','Würziger, weicher Honigkuchen mit Schokolade oder Zuckerguss.','Soft, spiced honey cakes, often coated in chocolate or icing.'],
 ['🇦🇹','Österreich','Austria','Vanillekipferl','🌙','Zarte Mandelhörnchen mit einer Wolke aus Vanillezucker.','Tender almond crescents dusted with vanilla sugar.'],
 ['🇸🇪','Schweden','Sweden','Pepparkakor','🍪','Dünne, knusprige Kekse mit Ingwer und Zimt.','Thin, crisp biscuits fragrant with ginger and cinnamon.'],
 ['🇫🇮','Finnland','Finland','Joulutorttu','⭐','Sternförmiges Blätterteiggebäck mit Pflaumenmus.','Star-shaped puff pastries filled with plum jam.'],
 ['🇩🇰','Dänemark','Denmark','Æbleskiver','🥞','Luftige Teigbällchen, warm mit Marmelade und Puderzucker.','Fluffy little pancake balls served warm with jam and powdered sugar.'],
 ['🇳🇴','Norwegen','Norway','Krumkake','🧇','Knusprige, hauchdünne Waffelröllchen, manchmal mit Sahne.','Crisp, delicate waffle cones, sometimes filled with cream.'],
 ['🇬🇧','Großbritannien','United Kingdom','Mince pies','🥧','Kleine mürbe Pasteten mit süßer, gewürzter Trockenfruchtfüllung.','Little pastry pies filled with sweet, spiced dried fruit.'],
 ['🇫🇷','Frankreich','France','Bûche de Noël','🍰','Festliche Biskuitrolle mit Creme, geformt wie ein Holzscheit.','A festive cream-filled sponge roll shaped like a log.'],
 ['🇮🇹','Italien','Italy','Panettone','🍞','Luftiger, süßer Festtagskuchen mit kandierten Früchten und Rosinen.','A fluffy festive sweet bread studded with candied fruit and raisins.'],
 ['🇪🇸','Spanien','Spain','Turrón','🍬','Süßer Nougat aus Mandeln und Honig, weich oder knackig.','Almond and honey nougat, enjoyed soft or crunchy.'],
 ['🇵🇹','Portugal','Portugal','Bolo-rei','👑','Ein festlicher Kuchenkranz mit kandierten Früchten und Nüssen.','A festive ring cake topped with candied fruit and nuts.'],
 ['🇳🇱','Niederlande','Netherlands','Kerstkransjes','🍪','Buttrige Weihnachtskekse in Kranzform, oft mit Mandeln oder Zucker.','Buttery Christmas wreath cookies, often topped with almonds or sugar.'],
 ['🇧🇪','Belgien','Belgium','Cougnou','🍞','Weiches, süßes Weihnachtsbrot, manchmal mit Schokolade oder Rosinen.','Soft Christmas bread, sometimes studded with chocolate or raisins.'],
 ['🇨🇭','Schweiz','Switzerland','Mailänderli','✨','Buttrige Ausstechplätzchen mit einem Hauch Zitrone.','Buttery cut-out biscuits with a hint of lemon.'],
 ['🇨🇿','Tschechien','Czechia','Vánočka','🍞','Geflochtenes Weihnachtsbrot mit Rosinen und Mandeln, weich und herrlich buttrig.','Soft, buttery braided Christmas bread studded with raisins and almonds.'],
 ['🇵🇱','Polen','Poland','Pierniki','🍯','Duftende Lebkuchen mit Honig und winterlichen Gewürzen.','Fragrant gingerbread made with honey and warming spices.'],
 ['🇭🇺','Ungarn','Hungary','Bejgli','🥮','Hefeteigrolle mit üppiger Mohn- oder Walnussfüllung.','A festive pastry roll generously filled with poppy seeds or walnuts.'],
 ['🇬🇷','Griechenland','Greece','Melomakarona','🍯','Weiche Gewürzkekse in Honigsirup, bestreut mit Walnüssen.','Soft spiced cookies soaked in honey syrup and sprinkled with walnuts.'],
 ['🇮🇪','Irland','Ireland','Irish porter cake','🍰','Irischer Früchtekuchen mit dunklem Bier und Gewürzen, traditionell auch zu Weihnachten gebacken.','Irish fruit cake made with dark beer and spices, traditionally baked for Christmas.'],
 ['🇺🇸','USA','United States','Peppermint bark','🍫','Knackige Schokolade mit Pfefferminzstückchen – ein beliebter amerikanischer Weihnachtssnack.','Snappy chocolate topped with crunchy peppermint pieces, a popular American Christmas treat.'],
 ['🇲🇽','Mexiko','Mexico','Buñuelos','🍩','Knusprig frittierte Teigscheiben mit Zimt und Zucker.','Crisp fried dough sprinkled generously with cinnamon sugar.'],
 ['🇧🇷','Brasilien','Brazil','Pavê','🍰','Brasilianisches Schichtdessert mit Keksen und Creme, ein beliebter Nachtisch zu Weihnachten.','A Brazilian layered dessert of biscuits and cream, popular at Christmas.'],
 ['🇨🇴','Kolumbien','Colombia','Natilla colombiana','🍮','Cremiger, schnittfester Milchpudding mit Zimt – ein Klassiker bei kolumbianischen Weihnachtsfeiern.','A creamy, sliceable cinnamon milk pudding, shared at Colombian Christmas celebrations.'],
 ['🇵🇭','Philippinen','Philippines','Bibingka','🥥','Warmer Reiskuchen, oft mit Butter und Kokosnuss serviert.','Warm rice cake often served with butter and coconut.']
];

export function shuffledDoorIndexes(count, random=Math.random){
 const order=Array.from({length:count},(_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 return order;
}

// Additional Christmas-season traditions; the number varies by country.
export const moreSnacks = {
 Germany:[['Stollen','Buttriger Früchtekuchen mit Puderzucker – ein Klassiker zum Teilen.','Buttery fruit bread under a snowy coat of sugar, perfect for sharing.'],['Zimtsterne','Saftige Mandelsterne mit Zimt und süßem Baiser.','Chewy almond stars with cinnamon and a sweet meringue top.']],
 Austria:[['Linzer Augen','Mürbe Kekse mit fruchtiger Marmelade in der Mitte.','Buttery sandwich biscuits with a bright jam centre.'],['Kokosbusserl','Kleine Kokosmakronen: außen leicht knusprig, innen weich.','Little coconut macaroons, crisp outside and soft within.']],
 Sweden:[['Lussekatter','Goldene Safranbrötchen, die zur Adventszeit warm duften.','Golden saffron buns that fill Advent kitchens with warmth.'],['Knäck','Kleiner Sahnekaramell mit Mandeln und herrlich zähem Biss.','Little almond caramels with a wonderfully chewy bite.']],
 Finland:[['Piparkakut','Dünne Gewürzkekse, die beim Backen nach Weihnachten duften.','Thin spiced biscuits that fill the kitchen with Christmas aromas.']],
 Denmark:[['Brunkager','Knusprige braune Gewürzkekse mit Mandeln und Zimt.','Crisp brown spice cookies with almonds and cinnamon.'],['Vaniljekranse','Buttrige Vanillekringel mit feinem Mandelaroma.','Buttery vanilla wreath cookies with a delicate almond flavour.']],
 Norway:[['Pepperkaker','Knusprige Gewürzkekse, oft gemeinsam ausgestochen und verziert.','Crisp spiced cookies, often cut and decorated together.'],['Serinakaker','Zarte Butterkekse mit Zucker und gehackten Mandeln.','Tender butter biscuits topped with sugar and chopped almonds.']],
 'United Kingdom':[['Christmas pudding','Reicher Früchtepudding mit Gewürzen, traditionell warm serviert.','Rich, warmly spiced fruit pudding traditionally served warm.']],
 France:[['Papillotes','Glänzend verpackte Schokoladen mit kleinen Überraschungen.','Shiny wrapped chocolates that bring a little festive surprise.']],
 Italy:[['Pandoro','Luftiger goldener Sternkuchen mit Puderzucker.','A fluffy golden star-shaped cake dusted with sugar.'],['Torrone','Honignougat mit knackigen Nüssen für den süßen Festtagsbiss.','Honey nougat packed with crunchy nuts for a festive bite.']],
 Spain:[['Polvorones','Mürbe Mandelgebäcke, die auf der Zunge zergehen.','Crumbly almond sweets that melt in your mouth.'],['Roscón de Reyes','Festlicher Hefekranz mit kandierten Früchten zum Dreikönigstag.','A festive sweet bread ring with candied fruit for Three Kings Day.']],
 Portugal:[['Rabanadas','Goldene Brotscheiben mit Zimt und Zucker – warm besonders lecker.','Golden slices of bread with cinnamon sugar, especially good warm.'],['Sonhos','Luftige frittierte Teigbällchen mit Zucker und Zimt.','Pillowy fried dough balls coated in cinnamon sugar.']],
 Netherlands:[['Kerststol','Festliches Früchtebrot mit einer süßen Mandelpastenfüllung.','Festive fruit bread with a sweet almond paste centre.'],['Kerstkrans','Blätterteigkranz mit Mandelpaste, außen knusprig und innen weich.','A puff pastry wreath with a crisp shell and soft almond filling.']],
 Belgium:[],
 Switzerland:[['Brunsli','Schokoladige Mandelplätzchen mit zartem Gewürzaroma.','Chocolate almond cookies with a delicate hint of spice.'],['Zimtsterne','Weiche Zimt-Mandelsterne mit glänzendem Zuckerguss.','Soft cinnamon-almond stars with a glossy sugar glaze.']],
 Czechia:[['Vanilkové rohlíčky','Zarte Vanillehörnchen mit Nüssen und Puderzucker.','Tender nutty vanilla crescents dusted with sugar.'],['Linecké cukroví','Mürbe Doppelkekse mit einem fruchtigen Marmeladenklecks.','Buttery sandwich cookies with a bright jam filling.']],
 Poland:[['Makowiec','Süße Teigrolle mit reichlich aromatischer Mohnfüllung.','A sweet pastry roll filled generously with aromatic poppy seeds.'],['Kutia','Festliche Süßspeise aus Getreide, Mohn, Honig und Nüssen.','A festive sweet dish of grains, poppy seeds, honey and nuts.']],
 Hungary:[['Szaloncukor','Bunt verpackte Pralinen, die auch den Weihnachtsbaum schmücken.','Colourfully wrapped sweets that also decorate Christmas trees.'],['Mézeskalács','Honiglebkuchen mit Gewürzen, oft liebevoll verziert.','Honey gingerbread with spices, often lovingly decorated.']],
 Greece:[['Kourabiedes','Buttrige Mandelkekse unter einer dicken Schicht Puderzucker.','Buttery almond cookies buried under a snowy layer of sugar.'],['Diples','Knusprige Teigrollen mit Honig und gehackten Walnüssen.','Crisp pastry rolls drizzled with honey and chopped walnuts.']],
 Ireland:[],
 'United States':[],
 Mexico:[['Colación','Bunte Zuckermandeln und kleine Süßigkeiten, die bei Posadas geteilt werden.','Colourful sugar-coated almonds and sweets shared at Christmas posadas.']],
 Brazil:[],
 Colombia:[['Buñuelos colombianos','Goldbraun frittierte Käsebällchen, traditionell zusammen mit Natilla zur Weihnachtszeit serviert.','Golden fried cheese balls, traditionally served with natilla during the Christmas season.']],
 Philippines:[['Puto bumbong','Violetter Klebreis mit Butter, Kokos und Zucker, warm serviert.','Purple sticky rice served warm with butter, coconut and sugar.']]
};
