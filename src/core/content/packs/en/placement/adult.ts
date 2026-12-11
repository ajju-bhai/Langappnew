import type { ExerciseDraft, PlacementBank, PlacementItem, Skill } from "../../../types";
import { ex, question } from "../builders";

let k = 2;
const m = (prompt: string, answer: string, distractors: string[], explanation?: string): ExerciseDraft => ex.mcAnswer(prompt, answer, distractors, k++ % (distractors.length + 1), explanation);
const q = (prompt: string, answer: string, distractors: string[]) => question(prompt, answer, distractors, k++ % (distractors.length + 1));

type Row = [skill: Skill, exercise: ExerciseDraft];

function stage(levelCode: string, rows: Row[]): { levelCode: string; items: PlacementItem[] } {
  const tag = levelCode.toLowerCase();
  return {
    levelCode,
    items: rows.map(([skill, e], i) => ({ id: `pl.adult.${tag}.${i + 1}`, levelCode, skill, exercise: { ...e, id: `pl.adult.${tag}.${i + 1}.e` } as PlacementItem["exercise"] })),
  };
}

const a1 = stage("A1", [
  ["grammar", ex.cloze("My brother ___ a teacher in Salem.", "is", ["is", "are", "am"])],
  ["grammar", ex.cloze("We ___ coffee in the morning.", "drink", ["drink", "drinks", "drinking"])],
  ["grammar", m("___ you speak Hindi?", "Can", ["Does", "Are", "Is"])],
  ["grammar", ex.errorSpotting("She have two sisters", 1, "has", "With she, use has.")],
  ["grammar", ex.prepositionChoice("The meeting is ___ Tuesday.", ["on", "at", "in"], "on")],
  ["vocabulary", m("What do you call the people you work with?", "colleagues", ["neighbours", "customers", "passengers"])],
  ["vocabulary", m("Which word is a drink?", "juice", ["bread", "rice", "soup"])],
  ["vocabulary", m("What is the day after Friday?", "Saturday", ["Thursday", "Sunday", "Monday"])],
  ["reading", ex.reading("A short note", "Hi Maya. I'm at the bank. I'll be home at five. There is some rice in the kitchen. Please don't wait for me. Love, Dad", [
    q("Where is Dad?", "At the bank", ["At home", "In the kitchen"]),
    q("What time will he be home?", "At five", ["At four", "At six"]),
  ])],
  ["reading", ex.reading("Opening hours", "The library opens at nine and closes at six from Monday to Friday. On Saturday it closes at one. It is closed on Sunday.", [
    q("When does the library close on Saturday?", "At one", ["At six", "At nine"]),
    q("When is it closed all day?", "On Sunday", ["On Friday", "On Monday"]),
  ])],
  ["listening", ex.listening([{ speaker: "Man", text: "Excuse me, where is the post office?" }, { speaker: "Woman", text: "It's next to the bank, opposite the park." }], [q("Where is the post office?", "Next to the bank", ["Opposite the bank", "Behind the park"])], { rate: 0.85 })],
  ["listening", ex.listening([{ text: "The shop opens at half past nine. A bottle of water costs twenty rupees." }], [q("What time does the shop open?", "9:30", ["9:15", "9:45"]), q("How much is the water?", "20 rupees", ["12 rupees", "200 rupees"])], { rate: 0.85 })],
]);

const a2 = stage("A2", [
  ["grammar", ex.cloze("Last summer we ___ to Kerala by train.", "went", ["went", "go", "goed"])],
  ["grammar", ex.cloze("This laptop is ___ than my old one.", "faster", ["faster", "fast", "more fast"])],
  ["grammar", ex.cloze("I'm tired. I ___ stay at home tonight.", "'m going to", ["'m going to", "go to", "will to"])],
  ["grammar", ex.errorSpotting("He didn't went to the office", 2, "go", "After didn't, use the base verb.")],
  ["grammar", ex.prepositionChoice("We have lived here ___ five years.", ["for", "since", "during"], "for")],
  ["vocabulary", m("A ticket for a journey to a place and back is a ___ ticket.", "return", ["single", "empty", "short"])],
  ["vocabulary", m("Which word means 'to move to a later time'?", "postpone", ["cancel", "confirm", "arrive"])],
  ["vocabulary", ex.synonymMatch([["huge", "very big"], ["tasty", "delicious"], ["quick", "fast"]])],
  ["reading", ex.reading("A message", "Hi Ria, the film starts at eight, not seven. I'll meet you outside the cinema at a quarter to eight. Don't buy popcorn because I'll bring some. See you soon, Jay", [
    q("When does the film start?", "At eight", ["At seven", "At a quarter to eight"]),
    q("Who will bring popcorn?", "Jay", ["Ria", "The cinema"]),
  ])],
  ["reading", ex.reading("Weather report", "Tomorrow will be hot and sunny in the morning, but there will be heavy rain in the evening. Take an umbrella if you go out after six. The temperature will fall on Thursday.", [
    q("What will the weather be like in the evening?", "Rainy", ["Sunny", "Cold"]),
    q("When will it get cooler?", "On Thursday", ["Tomorrow morning", "Tomorrow evening"]),
  ])],
  ["listening", ex.listening([{ speaker: "Clerk", text: "The next train to Coimbatore leaves from platform two at ten past six." }, { speaker: "Man", text: "And what time does it arrive?" }, { speaker: "Clerk", text: "At twenty to eleven." }], [q("Which platform does the train leave from?", "Platform two", ["Platform six", "Platform ten"]), q("When does it arrive?", "10:40", ["10:20", "6:40"])], { rate: 0.9 })],
  ["listening", ex.listening([{ speaker: "Sam", text: "What did you do at the weekend?" }, { speaker: "Lina", text: "On Saturday I cleaned the house, and on Sunday I visited my grandmother. We cooked lunch together." }], [q("What did Lina do on Sunday?", "Visited her grandmother", ["Cleaned the house", "Went shopping"])], { rate: 0.9 })],
]);

const b1 = stage("B1", [
  ["grammar", ex.cloze("I ___ in this company since 2018.", "have worked", ["have worked", "worked", "am working"])],
  ["grammar", ex.cloze("If it rains tomorrow, we ___ the match.", "will cancel", ["will cancel", "would cancel", "cancel"])],
  ["grammar", m("You ___ wear a helmet. It's the law.", "must", ["might", "can", "would"])],
  ["grammar", ex.errorSpotting("The report was wrote by the manager", 3, "written", "The passive uses the past participle: was written.")],
  ["grammar", ex.cloze("The man ___ lives next door is a doctor.", "who", ["who", "which", "whose"])],
  ["vocabulary", m("If a product is damaged, you can ask for a ___.", "refund", ["refuse", "reform", "refer"])],
  ["vocabulary", ex.antonymMatch([["increase", "decrease"], ["accept", "refuse"], ["include", "exclude"]])],
  ["vocabulary", m("Which sentence is most polite?", "Could you possibly check my order?", ["Check my order.", "You must check my order.", "I want you check."])],
  ["reading", ex.reading("Product review", "I bought this blender two months ago. At first it worked well, but last week it stopped working. I contacted the shop and they offered a replacement, but it took ten days to arrive. The new one is fine, so I'm giving three stars: good product, slow service.", [
    q("What was the problem with the shop?", "The replacement was slow.", ["The blender was too expensive.", "They refused to help."]),
    q("Why does the writer give three stars?", "The product is good but the service was slow.", ["The new blender also broke.", "The blender is cheap."]),
  ])],
  ["reading", ex.reading("Notice", "Due to maintenance work, the car park will be closed from 8 a.m. until 1 p.m. on Saturday. Visitors can use the car park behind the library instead. We apologise for any inconvenience.", [
    q("Why is the car park closing?", "For maintenance", ["For an event", "Because it is full"]),
    q("Where can visitors park?", "Behind the library", ["In front of the building", "On Saturday afternoon only"]),
  ])],
  ["listening", ex.listening([{ speaker: "Customer", text: "I ordered a jacket last week, but it hasn't arrived yet." }, { speaker: "Agent", text: "I'm sorry about that. Let me check. It was sent on Monday, so it should arrive by Friday. If it doesn't, we'll send a new one." }], [q("What is the customer's problem?", "The order hasn't arrived.", ["The jacket is too small.", "The jacket is damaged."]), q("What will happen if it doesn't arrive by Friday?", "They will send a new one.", ["They will refund the money.", "Nothing."])], { rate: 1 })],
  ["listening", ex.listening([{ speaker: "Presenter", text: "Next week's workshop on time management has changed. It will now be on Wednesday at two instead of Tuesday morning. The room is the same. Please register online by Monday." }], [q("When is the workshop now?", "Wednesday at two", ["Tuesday morning", "Monday at two"]), q("What must people do by Monday?", "Register online", ["Change rooms", "Send an email"])], { rate: 1 })],
]);

const b2 = stage("B2", [
  ["grammar", ex.cloze("If I ___ more time, I would learn another language.", "had", ["had", "have", "would have"])],
  ["grammar", ex.cloze("By the time we arrived, the film ___.", "had already started", ["had already started", "already started", "was already starting"])],
  ["grammar", ex.cloze("If she ___ the email earlier, she would have replied.", "had seen", ["had seen", "saw", "would see"])],
  ["grammar", ex.errorSpotting("He suggested to go by train", 3, "going", "After suggest, use -ing or that + clause.")],
  ["grammar", m("The new policy, ___ was introduced last year, has reduced costs.", "which", ["that", "who", "what"])],
  ["vocabulary", m("To 'look into' a complaint means to ___ it.", "investigate", ["ignore", "forget", "copy"])],
  ["vocabulary", ex.synonymMatch([["reduce", "cut down"], ["postpone", "put off"], ["tolerate", "put up with"]])],
  ["vocabulary", m("Which word best completes: 'The two reports are ___ different. They reach opposite conclusions.'", "completely", ["slightly", "hardly", "rarely"])],
  ["reading", ex.reading("Remote work", "Many companies now allow staff to work from home. Supporters say this improves productivity and saves commuting time. Critics argue that it weakens team spirit and makes it harder for new employees to learn. A growing number of firms are therefore choosing a hybrid model, with two or three office days a week.", [
    q("What do critics say about remote work?", "It can weaken team spirit.", ["It reduces productivity.", "It increases commuting."]),
    q("What is a hybrid model?", "A mixture of home and office work", ["Working only at home", "Working only in the office"]),
  ])],
  ["reading", ex.reading("Article extract", "Although electric cars are becoming cheaper, many buyers still hesitate. The main concern is not the price but the lack of public charging points in smaller towns. Until this changes, sales are unlikely to rise sharply outside big cities.", [
    q("What is the main concern for buyers?", "Too few charging points", ["The price", "The speed"]),
    q("What does the writer predict?", "Sales will stay low outside big cities.", ["Sales will rise sharply everywhere.", "Cars will become more expensive."])
  ])],
  ["listening", ex.listening([{ speaker: "Manager", text: "I'd like to move the deadline to next Friday. We've had some problems with the data, and I'd rather deliver a good report late than a poor one on time. Do you think the client will accept that?" }, { speaker: "Analyst", text: "I'm fairly sure they will, as long as we tell them today." }], [q("Why does the manager want to move the deadline?", "There are problems with the data.", ["The client asked for it.", "The team is on holiday."]), q("What condition does the analyst mention?", "Telling the client today", ["Working at the weekend", "Reducing the report"])], { rate: 1 })],
  ["listening", ex.listening([{ speaker: "Guide", text: "The museum was built in 1890, but it was almost completely destroyed in a fire in 1952. It was rebuilt using the original plans and reopened ten years later. Today it receives over a million visitors a year." }], [q("What happened in 1952?", "A fire destroyed most of it.", ["It was built.", "It reopened."]), q("How long did the rebuilding take?", "About ten years", ["One year", "Over fifty years"])], { rate: 1 })],
]);

const c1 = stage("C1", [
  ["grammar", ex.cloze("Not only ___ late, but he also forgot the documents.", "did he arrive", ["did he arrive", "he arrived", "he did arrive"])],
  ["grammar", ex.cloze("Had I known about the delay, I ___ earlier.", "would have left", ["would have left", "would leave", "had left"])],
  ["grammar", m("Which sentence is most appropriate for an academic report?", "The results suggest that demand may have fallen.", ["The results show demand fell, no doubt.", "Demand totally crashed, I reckon.", "It looks like the demand is gone."])],
  ["grammar", ex.errorSpotting("Seldom she has seen such a beautiful view", 1, "has she", "After a negative adverb like seldom, invert the subject and the auxiliary: Seldom has she seen.")],
  ["grammar", m("The proposal was criticised, ___ its potential benefits.", "despite", ["despite of", "although", "however"])],
  ["vocabulary", m("A 'tentative' conclusion is one that is ___.", "provisional", ["final", "obvious", "wrong"])],
  ["vocabulary", ex.synonymMatch([["mitigate", "reduce the effect of"], ["ubiquitous", "found everywhere"], ["scrutinise", "examine closely"]])],
  ["vocabulary", m("Which word best fits: 'The minister's remarks were deliberately ___, so that no one could tell her real view.'", "ambiguous", ["explicit", "candid", "emphatic"])],
  ["reading", ex.reading("Opinion column", "It is often assumed that technology saves time. In practice, as tools become faster, expectations rise accordingly; employees are asked to answer messages within minutes, and the time saved is quietly absorbed by additional demands. The paradox, then, is not that technology fails to deliver efficiency, but that organisations convert efficiency into pressure.", [
    q("What is the writer's main point?", "Efficiency often turns into extra pressure.", ["Technology never saves time.", "Employees dislike tools."]),
    q("What does 'absorbed' suggest here?", "Taken up by other demands", ["Lost by accident", "Measured carefully"]),
  ])],
  ["reading", ex.reading("Research summary", "The study found a modest correlation between sleep duration and test performance, but the authors caution against assuming causation. Students who slept longer may also have had more stable routines, which could itself explain the results.", [
    q("What do the authors warn against?", "Assuming sleep causes better results", ["Sleeping less", "Taking tests"]),
    q("What alternative explanation is mentioned?", "Stable routines", ["Easier tests", "Better teachers"]),
  ])],
  ["listening", ex.listening([{ speaker: "Lecturer", text: "It would be misleading to claim that the policy failed outright. While overall emissions did not fall as predicted, there were significant reductions in the transport sector, which suggests the approach works where enforcement is strong." }], [q("What is the lecturer's view?", "The policy partly worked.", ["The policy completely failed.", "The policy was a total success."]), q("Where were emissions reduced?", "In transport", ["In farming", "In housing"])], { rate: 1 })],
  ["listening", ex.listening([{ speaker: "Director", text: "I take your point about the budget, but I'd be reluctant to cut the training programme altogether. Perhaps we could scale it down for a year and review the position once we see the figures." }], [q("What does the director propose?", "Reducing the programme for a year", ["Cutting it completely", "Increasing the budget"]), q("What is the director's attitude to cutting it altogether?", "Reluctant", ["Enthusiastic", "Indifferent"])], { rate: 1 })],
]);

/**
 * Placement bank for the adult course: 12 auto-gradable items per stage (A1-C1), mixing grammar, vocabulary,
 * reading and listening. None of these items repeats a lesson exercise.
 */
export const bank: PlacementBank = { id: "en-adult-placement", track: "adult", stages: [a1, a2, b1, b2, c1] };
