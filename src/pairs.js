// Two ideas that belong together, followed by two plausible mix-ups.
const rows=`🔍 Look closely|🌍 Learn about our world|🎲 Guess without looking|🙈 Ignore the results
🧪 Try an idea|💡 Learn what happens|🏆 Always prove it right|🙈 Skip the results
💭 Make a prediction|🧪 Test and observe|🏁 Finish before testing|🎲 Always keep your guess
🌬️ Help us breathe|🫁 Take in oxygen|🩸 Pump blood|🛡️ Shield the brain
👕 In the chest|🛡️ Guard heart and lungs|🧢 In the head|🧠 Guard the brain
🧢 In the head|🧠 Protect the brain|👕 In the chest|🫁 Protect the lungs
💪 Pull on bones|👋 Help us move|🫁 Take in oxygen|🦴 Form a hard frame
🧍 Give us shape|🛡️ Protect organs|🩸 Pump blood|💭 Make decisions
🫀 Work like a pump|🩸 Move blood around|🌬️ Fill with air|🦴 Give us shape
✊ Squeeze|🩸 Push blood out|🌬️ Blow air out|🫁 Fill with air
🥗 Eat well|🏃 Move and rest|🌙 Skip sleep|🛋️ Never move
💭 Think and feel|👋 Control movement|🫀 Pump blood|🦴 Form a hard shell
👂 Sight and hearing|👃 Smell, taste and touch|🫁 Breathing and seeing|🧠 Thinking, taste and touch
🔭 Galileo|🪐 Copernicus|⛵ Columbus|👑 Solomon
👀 Use our eyes|🔭 Use telescopes|🌡️ Use thermometers|⚖️ Use scales
🌍 See what God made|✨ Notice how wonderful it is|⭐ Make stars ourselves|🙈 Ignore creation
📏 Compare things|💡 Understand them|🪄 Change their size|🟰 Make them equal
📏 Rulers and scales|🌡️ Thermometers|🍽️ Plates and forks|🧻 Napkins
📏 Check both lengths|⚖️ Check both weights|🌡️ Compare heat to length|🍎 Check only one apple
📦 Know how big|🌡️ Know how warm|🪄 Make it bigger|🔥 Make it hotter
🌱 Track how things grow|🌍 Understand our world|🎲 Replace facts with guesses|🪄 Change what we see
🗺️ God plans carefully|📏 Measuring shows order|🎲 Everything is by chance|🟰 Everything is identical
🔥 Very hot ball|✨ Gives off light|🧊 Cold and icy|🪞 Only reflects light
⭐ Our nearest star|☀️ Gives light and warmth|🌍 Our nearest planet|🌙 A rocky moon
🌍 Goes around Earth|🪞 Reflects sunlight|💡 Makes its own light|🧊 Grows an icy tail
⭐ A star|💥 A powerful explosion|🌙 A moon|🌑 A shadow on Earth
🧊 Ice, dust and rock|☄️ Can grow a tail|⭐ A hot star|💥 A star exploding
↘️ Pulls objects together|🌍 Pulls us toward Earth|🎈 Pushes us away|💨 Blows us sideways
🍎 Studied gravity|⚽ Explained motion|⛵ Led the Mayflower voyage|👑 Ruled a kingdom`
export const pairs=rows.split('\n').map(line=>line.split('|').map(s=>({icon:s.split(' ')[0],text:s.slice(s.indexOf(' ')+1)})))
export function pairCorrect(number,selected){
 const key=pairs[number-1].slice(0,2)
 return selected.length===2&&key.every(x=>selected.includes(x.text))
}
