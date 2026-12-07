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
 ['🇨🇿','Tschechien','Czechia','Vánoční cukroví','🍪','Bunte kleine Weihnachtsplätzchen, oft mit Nüssen und Marmelade.','An assortment of little Christmas cookies, often with nuts and jam.'],
 ['🇵🇱','Polen','Poland','Pierniki','🍯','Duftende Lebkuchen mit Honig und winterlichen Gewürzen.','Fragrant gingerbread made with honey and warming spices.'],
 ['🇭🇺','Ungarn','Hungary','Bejgli','🥮','Hefeteigrolle mit üppiger Mohn- oder Walnussfüllung.','A festive pastry roll generously filled with poppy seeds or walnuts.'],
 ['🇬🇷','Griechenland','Greece','Melomakarona','🍯','Weiche Gewürzkekse in Honigsirup, bestreut mit Walnüssen.','Soft spiced cookies soaked in honey syrup and sprinkled with walnuts.'],
 ['🇮🇪','Irland','Ireland','Christmas pudding','🍮','Saftiger Weihnachtsfrüchtepudding mit Gewürzen und Trockenfrüchten.','A rich Christmas pudding packed with dried fruit and warming spices.'],
 ['🇺🇸','USA','United States','Candy canes','🍭','Rot-weiße Zuckerstangen mit erfrischendem Pfefferminzgeschmack.','Red-and-white candy canes with a cool peppermint crunch.'],
 ['🇲🇽','Mexiko','Mexico','Buñuelos','🍩','Knusprig frittierte Teigscheiben mit Zimt und Zucker.','Crisp fried dough sprinkled generously with cinnamon sugar.'],
 ['🇧🇷','Brasilien','Brazil','Rabanada','🍞','Goldbraun gebratene Brotscheiben mit Zimt und Zucker.','Golden fried slices of bread dusted with cinnamon and sugar.'],
 ['🇯🇵','Japan','Japan','Christmas cake','🍰','Luftiger Biskuit mit Sahne und leuchtend roten Erdbeeren.','Fluffy sponge cake layered with cream and bright strawberries.'],
 ['🇵🇭','Philippinen','Philippines','Bibingka','🥥','Warmer Reiskuchen, oft mit Butter und Kokosnuss serviert.','Warm rice cake often served with butter and coconut.']
];

export function shuffledDoorIndexes(count, random=Math.random){
 const order=Array.from({length:count},(_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 return order;
}
