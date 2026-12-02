// Edit this list to add your own days. Images can be relative paths, e.g. images/pet.jpg.
export const days = {
  9: {type:'santa-journey', icon:'✉️', title:'How to reach Santa', text:'From letters to a face-to-face hello, discover ways to reach Santa — and track his journey on Christmas Eve.', entries:[
    {name:'A letter to Himmelpfort', place:'GERMANY', text:'Write to the Weihnachtsmann in Himmelpfort, where his helpers answer Christmas wishes.', address:'An den Weihnachtsmann\nWeihnachtspostfiliale\n16798 Himmelpfort\nGermany', image:'assets/images/day-09-himmelpfort.svg', alt:'Illustration of a snowy post office and a yellow mailbox.', link:'https://www.deutschepost.de/de/w/weihnachtspost/weihnachtsmann-christkind/himmelpfort.html'},
    {name:'A letter to the North Pole', place:'CANADA', text:'Santa has his very own Canadian postal code. Say it out loud: H0H 0H0!', address:'Santa Claus\nNorth Pole H0H 0H0\nCanada', image:'assets/images/day-09-canada.png', alt:'An envelope addressed to Santa Claus at the North Pole, Canada, with the postal code H0H 0H0.', link:'https://www.canadapost-postescanada.ca/cpc/en/our-company/write-letter-to-santa/letters-from-around-the-world.page'},
    {name:'A letter to the Arctic Circle', place:'FINLAND', text:'Santa’s Main Post Office in Rovaniemi receives letters from all over the world.', address:'Santa Claus\nSanta Claus’ Main Post Office\nTähtikuja 1\n96930 Arctic Circle\nFinland', image:'assets/images/day-09-finland.png', alt:'A handwritten letter to Santa with a long shopping link as a Christmas wish.', link:'https://my.posti.fi/en/santa-claus-main-post-office'},
    {name:'Call Santa from a payphone', place:'AUSTRALIA', text:'At Christmas time, pick up a Telstra payphone and dial #46 46 46 for a free interactive call to Santa.', image:'assets/images/day-09-australia-outside.jpg', alt:'A Telstra phone booth with a Call Santa here sign.', secondImage:'assets/images/day-09-australia-inside.jpg', secondAlt:'Inside the phone booth, a payphone and a sign with Santa’s number.', link:'https://www.telstra.com.au/exchange/free-calls-to-santa--how-we-connect-aussie-kids-to-the-north-pol'},
    {name:'Meet Santa in person', place:'ROVANIEMI, FINLAND', text:'For the most direct hello, visit Santa Claus Office in Santa Claus Village. You can meet him there every day of the year!', image:'assets/images/day-09-rovaniemi.png', alt:'Aerial view of Santa Claus Village lit up in the snow in Rovaniemi.', link:'https://santaclausoffice.com/meeting-santa-claus/'},
    {name:'Track Santa’s journey', place:'AROUND THE WORLD', text:'On December 24, follow Santa and his reindeer as they travel around the world with the NORAD Santa Tracker.', image:'assets/images/day-09-norad.png', alt:'Santa and his reindeer flying over a map in the NORAD Santa Tracker.', link:'https://www.noradsanta.org/'}
  ]},
  4: {type:'movies', icon:'🎬', title:'The Christmas movie top 10', text:'Can you name the ten biggest Christmas movies at the worldwide box office? Guess in English or German.'},
  1: {type:'story', icon:'✨', title:'Welcome to our winter calendar', text:'A little corner of joy for our people. Each day, open a door for a small surprise—made even sweeter by the stories and faces we share.', gif: 'assets/images/day-01.gif'},
  2: {type:'poll', icon:'🤔', title:'The Great Debate', rounds:[
    {question:'Is pineapple on pizza good?', choices:['Yes','No'], votes:13618367, percentages:[35,65], verdict:'Pineapple on pizza is not good.'},
    {question:'Pepsi or Coke?', choices:['Pepsi','Coke'], votes:13617721, percentages:[34,66], verdict:'Coke is better.'},
    {question:'What came first, the chicken or the egg?', choices:['Chicken','Egg'], votes:14450506, percentages:[49,51], verdict:'The egg came first.'},
    {question:'iPhone or Android?', choices:['iPhone','Android'], votes:11188357, percentages:[61,39], verdict:'iPhone wins.'},
    {question:'Is Die Hard a Christmas movie?', choices:['Yes','No'], votes:11191851, percentages:[42,58], verdict:'Die Hard is not a Christmas movie.'},
    {question:'Should we get rid of daylight saving?', choices:['Yes','No'], votes:11875773, percentages:[52,48], verdict:'We should get rid of daylight saving.'},
    {question:'Are hot dogs a sandwich?', choices:['Yes','No'], votes:12599991, percentages:[37,63], verdict:'Hot dogs are not a sandwich.'},
    {question:'How would a dog wear pants?', choices:['Like 1','Like 2'], votes:13233928, percentages:[83,17], image:'assets/images/day-02-dog.png', alt:'A dog wearing pants on its hind legs in option 1, and on all four legs in option 2.', verdict:'A dog would wear pants like in 1.'},
    {question:'Sock, shoe, sock, shoe — or sock, sock, shoe, shoe?', choices:['Sock, shoe, sock, shoe','Sock, sock, shoe, shoe'], votes:11199985, percentages:[17,83], verdict:'Sock, sock, shoe, shoe is the correct way.'},
    {question:'Are we living in a simulation?', choices:['Yes','No'], votes:11897429, percentages:[49,51], verdict:'We are not living in a simulation.'},
    {question:'How do you pronounce GIF?', choices:['Gif','Jif'], votes:15808705, percentages:[85,15], verdict:'It’s pronounced gif.'}
  ]},
  8: {type:'tictactoe', icon:'⭕', title:'Tic-tac-toe, with a twist', text:'Challenge the elf or Santa to a game of tic-tac-toe!'},
  6: {type:'stockings', icon:'🧦', title:'A surprise from St. Nicholas', text:'Five stockings hang by the fire. Which one will you choose?'},
  7: {type:'story', icon:'🍪', title:'Vanilla crescent cookies', text:'Grandma Maria’s Vanillekipferln taste like a little piece of Christmas past: a warm kitchen, the scent of vanilla in the air and a plate of freshly baked cookies waiting to be shared. Put the kettle on, take a bite and let the cosiness find its way into your heart.', image:'assets/images/day-07-en.png', imageAlt:'Vanillekipferln: 300 g flour, 125 g powdered sugar, 1 tsp vanilla sugar, 3 egg yolks, 125 g finely ground almonds, 250 g butter or margarine, and 2 packets vanilla sugar. Quickly mix into a smooth dough and refrigerate for about 1 hour. Shape small crescents and place on a baking sheet lined with parchment paper. Bake for 10–12 minutes at 175–190 °C (350–375 °F); the image also lists 160–180 °C (325–350 °F). Coat in vanilla sugar.'},
  3: {type:'hunt', icon:'🔍', title:'Where is our logo?', text:'Our logo is hiding in this winter village. Find all ten and click each one to circle it. Scroll to explore the whole scene.'}
};
// Keep the English days above and add their German translations here.
export const germanDays = {
  9: {title:'So erreichst du den Weihnachtsmann', text:'Vom Brief bis zum persönlichen Hallo: Entdecke Wege, den Weihnachtsmann zu erreichen – und verfolge seine Reise an Heiligabend.', entries:[
    {name:'Ein Brief nach Himmelpfort', place:'DEUTSCHLAND', text:'Schreibe dem Weihnachtsmann nach Himmelpfort, wo seine Helferinnen und Helfer die Weihnachtswünsche beantworten.', alt:'Illustration eines verschneiten Postamts mit gelbem Briefkasten.'},
    {name:'Ein Brief an den Nordpol', place:'KANADA', text:'Der Weihnachtsmann hat seine eigene kanadische Postleitzahl. Sprich sie einmal laut aus: H0H 0H0!', alt:'Ein Briefumschlag an den Weihnachtsmann am Nordpol in Kanada mit der Postleitzahl H0H 0H0.'},
    {name:'Ein Brief an den Polarkreis', place:'FINNLAND', text:'Im Hauptpostamt des Weihnachtsmanns in Rovaniemi kommen Briefe aus aller Welt an.', alt:'Ein handgeschriebener Brief an den Weihnachtsmann mit einem langen Einkaufslink als Weihnachtswunsch.'},
    {name:'Aus der Telefonzelle anrufen', place:'AUSTRALIEN', text:'Zur Weihnachtszeit kannst du an einem Telstra-Telefon #46 46 46 wählen und kostenlos interaktiv mit dem Weihnachtsmann sprechen.', alt:'Eine Telstra-Telefonzelle mit einem Schild „Call Santa here“.', secondAlt:'Das Telefon in der Zelle und ein Schild mit der Nummer des Weihnachtsmanns.'},
    {name:'Den Weihnachtsmann besuchen', place:'ROVANIEMI, FINNLAND', text:'Für das persönlichste Hallo besuche den Weihnachtsmann in seinem Büro im Santa Claus Village. Dort kannst du ihn jeden Tag im Jahr treffen!', alt:'Luftaufnahme des beleuchteten Santa Claus Village im verschneiten Rovaniemi.'},
    {name:'Verfolge die Reise des Weihnachtsmanns', place:'RUND UM DIE WELT', text:'Am 24. Dezember kannst du mit dem NORAD Santa Tracker verfolgen, wie der Weihnachtsmann und seine Rentiere um die Welt reisen.', alt:'Der Weihnachtsmann und seine Rentiere fliegen im NORAD Santa Tracker über eine Weltkarte.'}
  ]},
  4: {title:'Die Weihnachtsfilm-Top 10', text:'Kennst du die zehn erfolgreichsten Weihnachtsfilme nach weltweiten Kinoeinnahmen? Rate auf Deutsch oder Englisch.'},
  1: {title:'Willkommen zu unserem Winterkalender',text:'Ein kleiner Ort voller Freude für uns alle. Öffne jeden Tag ein Türchen und entdecke eine Überraschung – mit Geschichten und Gesichtern aus unserem Team.'},
  2: {title:'Die große Debatte', rounds:[
    {question:'Ist Ananas auf Pizza lecker?', choices:['Ja','Nein'], verdict:'Ananas auf Pizza ist nicht lecker.'},
    {question:'Pepsi oder Cola?', choices:['Pepsi','Coca-Cola'], verdict:'Coca-Cola ist besser.'},
    {question:'Was war zuerst da: das Huhn oder das Ei?', choices:['Das Huhn','Das Ei'], verdict:'Das Ei war zuerst da.'},
    {question:'iPhone oder Android?', choices:['iPhone','Android'], verdict:'Das iPhone gewinnt.'},
    {question:'Ist Stirb langsam ein Weihnachtsfilm?', choices:['Ja','Nein'], verdict:'Stirb langsam ist kein Weihnachtsfilm.'},
    {question:'Sollten wir die Zeitumstellung abschaffen?', choices:['Ja','Nein'], verdict:'Wir sollten die Zeitumstellung abschaffen.'},
    {question:'Ist ein Hotdog ein Sandwich?', choices:['Ja','Nein'], verdict:'Ein Hotdog ist kein Sandwich.'},
    {question:'Wie würde ein Hund eine Hose tragen?', choices:['Wie bei 1','Wie bei 2'], alt:'Ein Hund trägt bei Variante 1 eine Hose an den Hinterbeinen und bei Variante 2 an allen vier Beinen.', verdict:'Ein Hund würde die Hose wie bei 1 tragen.'},
    {question:'Socke, Schuh, Socke, Schuh – oder Socke, Socke, Schuh, Schuh?', choices:['Socke, Schuh, Socke, Schuh','Socke, Socke, Schuh, Schuh'], verdict:'Socke, Socke, Schuh, Schuh ist die richtige Reihenfolge.'},
    {question:'Leben wir in einer Simulation?', choices:['Ja','Nein'], verdict:'Wir leben nicht in einer Simulation.'},
    {question:'Wie sprichst du GIF aus?', choices:['Gif','Jif'], verdict:'Man spricht es „Gif“ aus.'}
  ]},
  8: {title:'Tic-Tac-Toe mit einem Twist', text:'Fordere den Wichtel oder den Weihnachtsmann zu einer Runde Tic-Tac-Toe heraus!'},
  6: {title:'Eine Überraschung vom Nikolaus', text:'Fünf Strümpfe hängen am Kamin. Welchen wählst du?'},
  7: {title:'Vanillekipferln', text:'Oma Marias Vanillekipferln schmecken wie ein kleines Stück Weihnachten von früher: eine warme Küche, Vanilleduft in der Luft und ein Teller frisch gebackener Plätzchen, der darauf wartet, geteilt zu werden. Mach dir eine Tasse Tee, nimm dir ein Kipferl und lass es dir warm ums Herz werden.', image:'assets/images/day-07-de.png', imageAlt:'Vanillekipferln: 300 g Mehl, 125 g feinster Zucker, 1 Päckchen Vanillezucker, 3 Eigelb, 125 g fein geriebene Mandeln, 250 g Butter oder Margarine und 2 Päckchen Vanillezucker. Zutaten schnell zu einem glatten Teig verkneten und eine Stunde im Kühlschrank ruhen lassen. Kleine Hörnchen formen und auf ein gefettetes Backblech setzen. 10–12 Minuten backen: Elektroherd 175–190 °C, Heißluftherd 160–180 °C. Die Kipferln heiß in Vanillezucker wälzen.'},
  3: {title:'Wo ist unser Logo?',text:'Unser Logo hat sich im Winterdorf versteckt. Finde alle zehn und klicke sie an, um sie einzukreisen. Scrolle, um das ganze Bild zu erkunden.'}
};
export const placeholder = {type:'story',icon:'🎁',title:'A little surprise awaits',text:'This is a placeholder for a future story, recipe, gallery or game. Add your own content to the days list in js/days.js.'};
