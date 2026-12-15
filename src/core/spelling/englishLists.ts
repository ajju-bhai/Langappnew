/**
 * Graded English spelling lists for students and adults (British spelling, as in the rest of the app).
 * Each line is `word|example sentence`; the example is shown with the word blanked out, so words that sound
 * alike (their / there) are never ambiguous.
 */

export interface EnglishListDef {
  id: string;
  title: string;
  tip: string;
  /** 1 = first steps, 2 = school years, 3 = tricky words for older students and adults. */
  grade: 1 | 2 | 3;
  lines: string;
}

export const ENGLISH_LISTS: EnglishListDef[] = [
  {
    id: 'magic-e',
    title: 'Magic e',
    tip: 'A silent e at the end makes the vowel say its name: hop becomes hope, kit becomes kite.',
    grade: 1,
    lines: `cake|We made a cake for her birthday.
bike|I ride my bike to school.
hope|I hope it is sunny tomorrow.
cute|The puppy is very cute.
time|What time is it?
plane|The plane landed on time.
smile|She has a big smile.
stone|He threw a stone into the lake.
these|These shoes are new.
shine|The stars shine at night.
flute|She plays the flute in the band.
rope|Hold on to the rope.`,
  },
  {
    id: 'vowel-teams',
    title: 'Vowel teams',
    tip: 'Two vowels can make one sound: ai and ay say a (rain, play), ee and ea say ee (tree, sea), oa says o (boat).',
    grade: 1,
    lines: `rain|Take an umbrella, it might rain.
play|Can you play after school?
tree|A bird sat in the tree.
green|The grass is green.
beach|We went to the beach.
boat|The boat sailed across the bay.
snow|The mountains are covered in snow.
night|Good night, sleep well.
light|Turn on the light, please.
train|The train leaves at nine.
dream|I had a strange dream.
road|Look both ways before you cross the road.`,
  },
  {
    id: 'silent-letters',
    title: 'Silent letters',
    tip: 'Some letters are written but not said: the k in knee, the w in write, the b in lamb, the h in hour.',
    grade: 2,
    lines: `knee|I hurt my knee playing football.
knife|Cut the bread with a knife.
know|I know the answer.
write|Write your name at the top.
wrong|That answer is wrong.
lamb|The lamb stayed close to its mother.
thumb|I cut my thumb on the paper.
climb|We climb the hill every Sunday.
listen|Please listen carefully.
castle|The king lived in a castle.
island|They sailed to a small island.
hour|The film lasts an hour.
honest|Please give me an honest answer.
answer|Do you know the answer?
autumn|Leaves fall in autumn.
ghost|The story was about a ghost.`,
  },
  {
    id: 'double-letters',
    title: 'Double letters',
    tip: 'After a short vowel, one consonant doubles before -ing or -ed: stop, stopping, stopped. Some words just have to be learned: address, necessary.',
    grade: 2,
    lines: `rabbit|The rabbit hopped away.
letter|I wrote a letter to my grandmother.
happen|What will happen next?
stopping|The bus is stopping here.
running|He is running in the race.
swimming|We go swimming on Saturdays.
beginning|This is the beginning of the story.
different|Your bag is different from mine.
tomorrow|See you tomorrow.
address|Write your address on the form.
success|The party was a big success.
suddenly|Suddenly the lights went out.
balloon|The balloon floated into the sky.
committee|The committee meets every month.`,
  },
  {
    id: 'i-before-e',
    title: 'ie or ei',
    tip: 'i before e except after c, when the sound is ee: believe, receive. Watch the rule breakers: weird, their, science.',
    grade: 2,
    lines: `believe|I believe you.
piece|Can I have a piece of cake?
field|Cows were eating grass in the field.
chief|The chief of police spoke to the news.
friend|She is my best friend.
receive|Did you receive my message?
ceiling|There is a spider on the ceiling.
receipt|Keep the receipt in case you return it.
weird|That was a weird dream.
their|The children put on their coats.
science|Science is my favourite subject.
eight|The shop opens at eight.`,
  },
  {
    id: 'sound-alikes',
    title: 'Words that sound alike',
    tip: 'These words sound the same but mean different things. Read the sentence to know which one fits.',
    grade: 2,
    lines: `there|Put the box over there.
their|They washed their hands.
where|Where is my phone?
wear|I wear a jumper when it is cold.
here|Come here, please.
hear|Can you hear the music?
right|Turn right at the corner.
write|Please write neatly.
two|I have two sisters.
too|The tea is too hot.
whole|She ate the whole pizza.
hole|There is a hole in my sock.
weather|The weather is lovely today.
whether|I don't know whether he will come.
through|We walked through the park.
threw|He threw the ball to me.
peace|The two countries signed a peace deal.
break|Let's take a short break.`,
  },
  {
    id: 'endings',
    title: 'Word endings',
    tip: '-tion is the usual ending for the shun sound (station); -sion often follows l, n or s (television). -ful has only one l.',
    grade: 2,
    lines: `station|Meet me at the station.
question|Can I ask a question?
information|You can find more information online.
attention|Please pay attention.
television|We watched the news on television.
decision|It was a hard decision.
famous|She wants to be a famous singer.
dangerous|It is dangerous to swim here.
nervous|I feel nervous before exams.
beautiful|What a beautiful garden.
careful|Be careful on the stairs.
wonderful|We had a wonderful holiday.`,
  },
  {
    id: 'plurals',
    title: 'More than one',
    tip: 'Add -es after s, x, ch and sh (boxes). A consonant and y becomes -ies (babies). Some words change completely: child, children.',
    grade: 2,
    lines: `boxes|We packed the books in boxes.
buses|Two buses came at once.
wishes|Make three wishes.
churches|The town has three churches.
babies|The babies are sleeping.
cities|London and Paris are big cities.
stories|Grandpa tells funny stories.
knives|Put the knives in the drawer.
leaves|The leaves turn brown in autumn.
children|The children are playing outside.
women|Three women won the prize.
teeth|Brush your teeth twice a day.
tomatoes|We grow tomatoes in the garden.
potatoes|I love roast potatoes.`,
  },
  {
    id: 'past-tense',
    title: 'Past tense',
    tip: 'Most verbs add -ed (played). A consonant and y becomes -ied (tried). Many common verbs change: buy, bought.',
    grade: 2,
    lines: `played|We played football yesterday.
tried|I tried my best.
studied|She studied for the test.
carried|He carried the bags upstairs.
stopped|The rain stopped at noon.
planned|We planned a trip to the hills.
bought|I bought a new pen.
taught|My aunt taught me to swim.
thought|I thought you were at home.
caught|The cat caught a mouse.
brought|She brought cake to the party.
wrote|He wrote a long letter.`,
  },
  {
    id: 'often-wrong',
    title: 'Words people often get wrong',
    tip: 'Break a hard word into parts and say each part as it is written: Feb-ru-ary, Wed-nes-day, li-brar-y.',
    grade: 3,
    lines: `because|I stayed in because it was raining.
definitely|I will definitely be there.
separate|Keep the eggs separate from the flour.
necessary|Is it necessary to bring ID?
government|The government announced new rules.
environment|We must protect the environment.
February|My birthday is in February.
Wednesday|The meeting is on Wednesday.
library|I borrowed a book from the library.
surprise|We planned a surprise party.
business|She runs a small business.
calendar|Put the date in your calendar.
grammar|Good grammar makes writing clear.
restaurant|We had dinner at an Indian restaurant.
tomorrow|The shop opens again tomorrow.
until|Wait here until I come back.`,
  },
  {
    id: 'able-ible',
    title: '-able or -ible, -ance or -ence',
    tip: 'If you can take off -able and still have a whole word, it is usually -able (comfort-able). -ible usually follows a part that is not a word (poss-ible).',
    grade: 3,
    lines: `comfortable|This chair is very comfortable.
available|Is this seat available?
reliable|The old car is still reliable.
possible|Is it possible to change my ticket?
visible|The stars are visible tonight.
responsible|Who is responsible for this project?
terrible|The traffic was terrible.
independent|She is very independent.
difference|What is the difference between them?
experience|Do you have any experience?
appearance|He changed his appearance.
existence|Scientists debate the existence of life on Mars.`,
  },
  {
    id: 'work-words',
    title: 'Words for work and study',
    tip: 'These come up in emails and forms. Notice the double letters in accommodation and the -ue at the end of colleague.',
    grade: 3,
    lines: `schedule|Let me check my schedule.
colleague|My colleague will join the call.
accommodation|The price includes accommodation.
occasion|Wear something smart for the occasion.
immediately|Please reply immediately.
opportunity|It is a great opportunity.
recommend|Can you recommend a good hotel?
embarrassed|I was embarrassed by my mistake.
knowledge|She has a deep knowledge of history.
guarantee|The laptop has a two-year guarantee.
pronunciation|Her pronunciation is excellent.
questionnaire|Please fill in the questionnaire.`,
  },
];
