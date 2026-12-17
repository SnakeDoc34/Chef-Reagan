import {mix} from './questions'
const lessons={
 Mayflower:'Picture a flower on the sail. The Pilgrims rode the Mayflower.',
 'Religious freedom':'The Pilgrims wanted to worship God freely. That is religious freedom.',
 Squanto:'Picture Squanto showing the Pilgrims how to plant corn.',
 'The harvest':'Gathering ripe crops is the harvest. They gave thanks for that food.',
 Atlantic:'Trace a path from Europe to America. The water between them is the Atlantic.',
 1492:'In fourteen ninety-two, Columbus sailed the ocean blue.',
 Asia:'Asia was his goal. The Americas were where he landed.',
 'The Americas':'He hoped for Asia, but his ships reached islands in the Americas.',
 Niña:'Say the three together. Niña, Pinta, Santa María.',
 Tradition:'A family meal you repeat each Christmas can be a tradition.',
 Saul:'Say the kings in order. Saul first, then David, then Solomon.',
 David:'Picture David with his sheep and his sling. He trusted God against Goliath.',
 Wisdom:'Solomon wanted to make good choices for his people. He asked for wisdom.',
 Solomon:'David’s son Solomon built the Temple in Jerusalem.',
 Bethlehem:'Picture the manger in the little town of Bethlehem.',
 'A manger':'A manger holds food for animals. Mary used one as a bed for Jesus.',
 Shepherds:'Think of the sheep in the fields. The angels spoke to the shepherds.',
 'A star':'The wise men looked up and followed a star to Jesus.',
 'With gladness':'A joyful heart is glad. Serve the Lord with gladness!',
 'With thanksgiving':'Imagine walking through the gates and saying thank you to God.',
 Forever:'God’s love has no last day. It lasts forever.',
 'The Lord':'The Lord made us. We are his sheep and he cares for us.',
 Temperature:'Hot or cold? A thermometer tells us the temperature.',
 'It rises':'As the soup warms, the liquid in the thermometer expands and rises.',
 'It falls':'As the soup cools, the liquid takes up less space and falls.',
 Heavier:'Imagine an apple and a feather. The heavier apple pulls its side down.',
 Equal:'Neither side dips. Equal weights keep the balance level.',
 'Observe and ask':'Look closely and ask a question. Then make your guess.',
 'A smart guess':'A hypothesis is a smart guess you can test.',
 'An experiment':'Try something and watch what happens. That test is an experiment.',
 'What happened':'Tell what you saw, even if it was different from your guess.',
 Gravity:'Drop a ball. Gravity pulls it down toward Earth.',
 'Isaac Newton':'Picture Isaac Newton wondering why an apple falls down.',
 Star:'The Sun is our closest star. It makes its own light.',
 Earth:'The Moon is Earth’s traveling buddy. It goes around Earth.',
 'Earth spins':'Earth spins. Your side faces the Sun by day and turns away at night.',
 circle:'Trace a round edge with no corners.',triangle:'Count three straight sides.',square:'Four equal sides and four square corners.',rectangle:'Find four square corners and two longer sides.',hexagon:'Count six straight sides.',sphere:'A ball is round in every direction.',cube:'A die has six square faces.',cylinder:'A can has two flat circles and a curved side.',cone:'Look for a round top and one point.'
}
export function coach(q){
 if(q.skill)return q.hint
 const a=q.answer
 if(q.word)return q.hint+' Say the word with me. '+q.word+'.'
 if(q.cut)return 'Clap twice. '+q.hint+'. Cut where you paused.'
 if(q.type==='phonics'){
 if(a.length>2)return q.hint+'. Say it with me. '+a+'.'
 const rule={ce:'Listen for the last sound in ice.',ge:'Listen for the last sound in cage.',ph:'These two letters make the first sound in fish.',wh:'Think of the start of whale.',ng:'Hear the humming ending of sing.',nk:'Listen for the little k at the end of pink.'}
 return (rule[a]||'After one short vowel, double the last letter here.')+' '+q.hint+'.'
 }
 if(q.line)return 'Start on the left. Touch one cupcake per count. Stop at '+a+'.'
 if(a==='The Sun')return q.title.includes('warmth')?'Feel sunshine on your face. The Sun gives us heat and light.':'Earth takes a whole year to go around the Sun.'
 if(lessons[a])return lessons[a]+(q.title.startsWith('Name')?' That is a '+a+'.':'')
 if(q.title.includes('10'))return 'Start at '+q.title.split(' ')[0]+'. Count up to ten on your fingers. You need '+a+' more.'
 return q.title.includes('−')?'Start at nine. Count back three. Eight, seven, six.':'Start at five. Count up four. Six, seven, eight, nine.'
}
export function retry(q){
 let choices=mix(q.choices)
 if(q.line||q.cut)choices=q.choices
 else if(choices.indexOf(q.answer)===q.choices.indexOf(q.answer))choices.push(choices.shift())
 return {...q,choices,review:true}
}
