import {science} from './science.js'

// These questions ask Reagan to use the same study concepts in everyday situations.
const scenarios = [
 ['You watch ants carry food back to their nest. What are you doing as a scientist?','Learning about the world','Guessing without watching','Changing what the ants eat'],
 ['You think a bean plant grows better by a window. Why try growing one there?','To see what happens','To make every guess right','To skip checking the plant'],
 ['You think ice will melt faster in the sun. What should you do next?','Test it and watch what happens','Write the result before you test','Put both cubes away'],
 ['You take a deep breath after running. What are your lungs helping you bring in?','Oxygen','Food','Sound'],
 ['Imagine a cage of curved bones around your heart and lungs. Which bones are they?','Ribs','Skull','Finger bones'],
 ['Which part of your skeleton protects your brain like a helmet?','Skull','Ribs','Ankle bones'],
 ['Your elbow bends so you can lift a mixing bowl. What pulls on your bones to make that happen?','Muscles','Your lungs','Your teeth'],
 ['How does your skeleton help when you stand tall?','It supports your body','It pumps your blood','It moves air into your lungs'],
 ['Blood must reach the tips of your fingers. What pushes it around your body?','Your heart','Your ribs','Your stomach'],
 ['Put a hand on your chest. What is your heart doing each time you feel a beat?','Squeezing and pushing blood','Filling up with the air you breathe','Bending your ribs back and forth'],
 ['You have eaten well and played outside. What else helps your body stay healthy?','Getting enough rest','Staying awake all night','Skipping water'],
 ['You decide to wave at a friend, then move your hand. What helps you make that decision and control the movement?','Your brain','Your ribs','Your lungs'],
 ['You can see a cookie, smell it, and taste it. Which two senses are missing from that list?','Hearing and touch','Thinking and breathing','Running and jumping'],
 ['You make a poster about the sun and planets. Which two people helped us learn about the sky?','Copernicus and Galileo','Columbus and Magellan','David and Solomon'],
 ['A star is hard to see with your eyes alone. Which tool helps you see it better?','A telescope','A thermometer','A kitchen scale'],
 ['You look closely at a flower and notice how its petals are arranged. What can discoveries like that help you notice?','How wonderfully God made the world','That plants have no patterns','That we made the flower grow petals'],
 ['Two ribbons look almost the same length. Why measure them?','To find out which is longer','To make them both longer','To change their colors'],
 ['You want to know how hot the soup is. Which tool should you use?','A thermometer','A ruler','A scale'],
 ['You want to see which apple is heavier. What should you check?','The weight of both apples','The length of just one apple','The color of both apples'],
 ['Your soup needs time to cool. What can a temperature reading help you learn?','How warm the soup is','How many carrots are in it','What the bowl weighs'],
 ['You measure a sunflower on Monday and again on Friday. What can those measurements tell you?','How much the plant grew','What color the flower will be','How many bugs visited it'],
 ['You notice the same pattern in several flowers. What can that show about the world God made?','There is order in it','Every flower is exactly the same','Every pattern is hidden'],
 ['Look for something in the sky that makes its own light and heat. What are you looking for?','A star','A rocky moon','An icy comet'],
 ['Sunlight warms your face. What is the sun?','The closest star to Earth','A planet close to Earth','A bright rocky moon'],
 ['The moon looks bright at night. Where does the light we see on it come from?','Light from the sun','Light the moon makes by itself','A fire inside the moon'],
 ['A star explodes with a huge burst of light. What do we call that?','A supernova','A comet','A full moon'],
 ['A ball of ice, dust, and rock travels past the sun and grows a bright tail. What is it?','A comet','A planet','A rocky moon'],
 ['You drop a spoon and it falls to the floor. What pulls it down?','Gravity','Light','A push from below'],
 ['Which scientist helped explain the force that pulls a falling apple toward the ground?','Isaac Newton','Christopher Columbus','King Solomon'],
]

export const sciencePractice = scenarios.map(([title,answer,...otherChoices],index)=>({
  ...science[index],
  title,
  say:title,
  answer,
  choices:[answer,...otherChoices],
  scenario:true,
}))
