const rows=`What is science?|Science is learning about the world around us.|Learning about our world|Guessing without looking|Memorizing a list|🔎 🌍 📓|Pick something nearby. What do you notice?
Why is it important to test ideas?|Testing helps us learn new things!|To find out what happens|To prove every guess right|To skip observing|💡 🧪 👀|Would ice melt faster here or outside? A test can tell us.
What is the scientific method?|A way to learn by asking questions, making predictions, testing ideas, observing, and drawing conclusions.|Ask, predict, test, observe, conclude|Guess, finish, then test|Choose an answer, then ask|❓ 🧪 📝|Use five fingers. Ask, predict, test, watch, explain.
What is the role of our lungs?|Our lungs help us breathe and bring oxygen into our bodies.|Bring in oxygen|Pump blood|Protect the brain|💨 🫁 ✨|Take a gentle breath. Feel your chest rise.
Where are your ribs?|Our ribs are in our chest and protect our heart and lungs.|In the chest|In the head|In the belly below the waist|🫀 🦴 🫁|Picture a cage around your heart and lungs.
Where is your skull?|Our skull is in our head and protects our brain.|In the head|In the chest|In the back|🪖 🧠 🛡️|Point to your head. Your skull is like a helmet.
What do muscles do?|Muscles help us move.|Help us move|Bring in oxygen|Cover the brain like a helmet|💪 🙋 👋|Bend your elbow. Your muscles pull on bones.
What do bones do?|Bones help us stand, give our bodies shape, and protect important organs.|Support and protect us|Pump our blood|Tell us what we smell|🦴 🧍 🛡️|Stand tall. Think of your skeleton as a strong frame.
What is the role of our heart?|Our heart pumps blood throughout our body.|Pump blood|Take in air|Protect the lungs|🩸 ❤️ 🩸|Make a fist and squeeze like a little pump.
What happens when our heart beats?|Our heart squeezes and pumps blood through our body.|It squeezes and pumps blood|It fills with air|It pushes air into our lungs|🩸 ❤️ 🩸|Squeeze, relax. Squeeze, relax.
How do we stay healthy?|We need to eat well, move, and rest.|Eat well, move, rest|Eat well and skip sleep|Rest and never move|🥗 🏃 🛏️|Name one food, one game, and one way to rest.
Why is the brain important?|The brain helps us think, feel, and control our bodies.|Thinking, feeling and control|Pumping our blood|Holding our bones together|💭 🧠 👋|Think about waving. Now wave!
What are the five senses?|Sight, hearing, smell, taste, and touch.|Sight, hearing, smell, taste, touch|Sight, hearing, breathing, taste, touch|Sight, thinking, smell, taste, touch|👀 👂 👃|Point to eyes, ears, nose, mouth and skin.
Who helped us learn about the sky?|Copernicus and Galileo helped us learn more about the sun, planets, and stars.|Copernicus and Galileo|Columbus and Magellan|David and Solomon|🔭 🪐 ✨|Say the two names slowly. Copernicus. Galileo.
How do we learn about stars?|We look at them with our eyes and special tools like telescopes.|Eyes and telescopes|Scales and rulers|Eyes and thermometers|👀 🔭 ⭐|Picture a telescope pointed at the night sky.
How do discoveries show God's greatness?|When we learn, we see how wonderfully God made everything.|We see the wonder of creation|We make the stars ourselves|We learn there is no order|🌿 🌎 ✨|Think of one wonderful thing God made.
Why do we measure things?|Measuring helps us understand and compare things.|To compare things|To change their size|To make things equal|📏 🍎 🍐|Which fruit is taller? How could you check?
What do we use to measure?|We use rulers, scales, and thermometers to measure.|Rulers, scales, thermometers|Rulers, plates, forks|Scales, napkins, spoons|📏 ⚖️ 🌡️|Say length, weight, temperature as you point.
How do we compare objects?|We can look at how long, heavy, or hot something is.|Check the same feature on both|Check just one object|Compare length with heat|🍎 ⚖️ 🍐|Compare two apples by weight. Use a scale for both.
Why is it important to measure?|It helps us know how big, small, or warm something is.|To know size or warmth|To guess without checking|To make food warmer|🧊 🌡️ 🍲|A thermometer tells us how warm the soup is.
How do we use measurements?|We use them to understand the world better.|To understand what we find|To change what we find|To avoid comparing|📏 🌱 🌻|Measure a plant twice to see how much it grew.
How does God create order in the world?|He made everything with careful planning, and measuring helps us see that.|With careful planning|By hiding every pattern|By making everything identical|🌱 🌻 🌱|Think of the pattern of petals around a flower.
What is a star?|A star is a giant, glowing ball of very hot material that gives off light and heat.|A hot ball giving off light|A rock reflecting light|An icy ball with a tail|✨ ⭐ ✨|Spread your fingers like rays shining out.
What is the sun?|The sun is the closest star to Earth. It gives us light and warmth.|Our closest star|Our closest planet|A moon that glows|☀️ ☀️ 🌍|Imagine feeling sunshine on your face.
What is the moon?|The moon is a rocky object that travels around Earth and reflects light from the sun.|A rock that reflects sunlight|A star that shines by itself|An icy object with a tail|☀️ 🌙 🌍|Like a mirror, the moon sends light back.
What is a supernova?|A supernova is a powerful explosion of a star.|An exploding star|A falling comet|A moon blocking the sun|⭐ 💥 ✨|Open both hands wide like a sudden burst of light.
What is a comet?|A comet is made of ice, dust, and rock. It travels around the sun and can form a glowing tail.|Ice, dust and rock|A star exploding|A moon made of light|🧊 ☄️ ☀️|Trace a long tail in the air.
What is gravity?|Gravity is a force that pulls objects toward one another. Earth's gravity pulls us toward the ground.|A pull between objects|A push away from Earth|Air moving sideways|🌳 🍎 🌎|Lift your hand. Feel the pull as you lower it.
Who is Isaac Newton?|Isaac Newton was a scientist who helped us understand gravity and how objects move.|A scientist who studied motion|A sailor who crossed the Atlantic|A king who built a temple|🍎 📖 🌍|Say Newton, gravity, motion.`
export const science=rows.split('\n').map((line,i)=>{
 const [title,lesson,answer,b,c,pics,action]=line.split('|')
 return {type:'science',number:i+1,title,answer,choices:[answer,b,c],lesson,action,skill:i<3?'Inquiry':i<13?'Body':i<16?'Discovery':i<22?'Measurement':'Space and motion',hint:lesson+' '+action,say:title+' Say it in your own words.',scene:({4:'breath',9:'beat',10:'beat',26:'burst',27:'fly',28:'drop'})[i+1]||'glow',icons:pics.split(' ')}
})
