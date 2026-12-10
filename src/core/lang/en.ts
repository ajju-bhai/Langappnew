import type { IrregularVerb, LangData, MinimalPair } from './types';
import { metaphone } from '../speech/metaphone';

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
/** 0..100 written out ("twenty one", no hyphen, so normalisation treats it as two tokens). */
export const NUMBER_WORDS: string[] = Array.from({ length: 101 }, (_, n) => {
  if (n < 20) return ONES[n]!;
  if (n === 100) return 'one hundred';
  const t = TENS[Math.floor(n / 10)]!;
  return n % 10 === 0 ? t : `${t} ${ONES[n % 10]!}`;
});

const IRREGULAR = `
be was been|beat beat beaten|become became become|begin began begun|bend bent bent|bet bet bet|bite bit bitten|bleed bled bled|blow blew blown|break broke broken|breed bred bred|bring brought brought|build built built|burn burnt burnt|burst burst burst|buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|creep crept crept|cut cut cut|deal dealt dealt|dig dug dug|do did done|draw drew drawn|dream dreamt dreamt|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|flee fled fled|fly flew flown|forbid forbade forbidden|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got got|give gave given|go went gone|grind ground ground|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept|kneel knelt knelt|know knew known|lay laid laid|lead led led|lean leant leant|leap leapt leapt|learn learnt learnt|leave left left|lend lent lent|let let let|lie lay lain|light lit lit|lose lost lost|make made made|mean meant meant|meet met met|mistake mistook mistaken|overcome overcame overcome|pay paid paid|put put put|quit quit quit|read read read|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|seek sought sought|sell sold sold|send sent sent|set set set|sew sewed sewn|shake shook shaken|shine shone shone|shoot shot shot|show showed shown|shrink shrank shrunk|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid|smell smelt smelt|speak spoke spoken|speed sped sped|spell spelt spelt|spend spent spent|spill spilt spilt|spin spun spun|split split split|spoil spoilt spoilt|spread spread spread|spring sprang sprung|stand stood stood|steal stole stolen|stick stuck stuck|sting stung stung|stink stank stunk|strike struck struck|swear swore sworn|sweep swept swept|swim swam swum|swing swung swung|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|thrust thrust thrust|understand understood understood|undo undid undone|upset upset upset|wake woke woken|wear wore worn|weave wove woven|weep wept wept|win won won|wind wound wound|withdraw withdrew withdrawn|write wrote written|awake awoke awoken|bear bore borne|bind bound bound|cling clung clung|fit fit fit|lead led led|overtake overtook overtaken|rebuild rebuilt rebuilt|rewrite rewrote rewritten|slay slew slain|spit spat spat|stride strode stridden|strive strove striven|swell swelled swollen|tread trod trodden|wring wrung wrung|hit hit hit|let let let|shed shed shed|sweat sweat sweat|forecast forecast forecast|broadcast broadcast broadcast|rid rid rid|bid bid bid|foresee foresaw foreseen|outdo outdid outdone|redo redid redone|undergo underwent undergone|uphold upheld upheld|withhold withheld withheld|withstand withstood withstood|arise arose arisen|behold beheld beheld|give gave given|mislead misled misled|partake partook partaken|prove proved proven|shear sheared shorn|shave shaved shaven|slit slit slit|sneak snuck snuck`;

export const IRREGULAR_VERBS: IrregularVerb[] = (() => {
  const seen = new Set<string>();
  const out: IrregularVerb[] = [];
  for (const row of IRREGULAR.trim().split('|')) {
    const [base, past, participle] = row.trim().split(/\s+/);
    if (!base || !past || !participle || seen.has(base)) continue;
    seen.add(base);
    out.push({ base, past, participle });
  }
  return out;
})();

/** Common misspellings -> correct spelling. */
const MISSPELL = `
wich:which|teh:the|recieve:receive|recieved:received|beleive:believe|belive:believe|freind:friend|freinds:friends|wierd:weird|seperate:separate|definately:definitely|definitly:definitely|occured:occurred|occurence:occurrence|untill:until|tommorow:tomorrow|tommorrow:tomorrow|tomorow:tomorrow|alot:a lot|becuase:because|becouse:because|beacuse:because|bcause:because|thier:their|theyre:they're|thats:that's|dont:don't|doesnt:doesn't|didnt:didn't|cant:can't|wont:won't|isnt:isn't|arent:aren't|wasnt:wasn't|werent:weren't|havent:haven't|hasnt:hasn't|couldnt:couldn't|wouldnt:wouldn't|shouldnt:shouldn't|im:I'm|ive:I've|youre:you're|weve:we've|truely:truly|unfortunatly:unfortunately|goverment:government|enviroment:environment|enviornment:environment|enviroments:environments|diffrent:different|diferent:different|interesing:interesting|intresting:interesting|intersting:interesting|beutiful:beautiful|beautifull:beautiful|beatiful:beautiful|bussiness:business|buisness:business|busines:business|comming:coming|writting:writing|runing:running|geting:getting|begining:beginning|beggining:beginning|stoped:stopped|planing:planning|swiming:swimming|siting:sitting|puting:putting|studing:studying|studdy:study|exicted:excited|excitted:excited|exited:excited|sucess:success|succesful:successful|successfull:successful|necesary:necessary|neccessary:necessary|necessery:necessary|accomodation:accommodation|accomodate:accommodate|adress:address|addres:address|apparant:apparent|apparantly:apparently|arguement:argument|athiest:atheist|basicly:basically|basicaly:basically|calender:calendar|catagory:category|cemetary:cemetery|collegue:colleague|colleage:colleague|comitted:committed|commited:committed|concious:conscious|curiousity:curiosity|dissapoint:disappoint|dissapointed:disappointed|embarass:embarrass|embarassed:embarrassed|embarassing:embarrassing|existance:existence|experiance:experience|experiense:experience|familar:familiar|finaly:finally|foriegn:foreign|fourty:forty|gaurd:guard|garantee:guarantee|guarentee:guarantee|happend:happened|harrass:harass|heigth:height|hieght:height|humourous:humorous|immediatly:immediately|imediately:immediately|independant:independent|intelligance:intelligence|knowlege:knowledge|libary:library|liason:liaison|lenght:length|maintainance:maintenance|millenium:millennium|mischievious:mischievous|neccesary:necessary|noticable:noticeable|ocassion:occasion|occassion:occasion|ocasion:occasion|occurrance:occurrence|persistant:persistent|posession:possession|possesion:possession|prefered:preferred|priviledge:privilege|probly:probably|probaly:probably|publically:publicly|realy:really|reccomend:recommend|recomend:recommend|refered:referred|relevent:relevant|religous:religious|remeber:remember|rember:remember|resistence:resistance|responsability:responsibility|rythm:rhythm|sieze:seize|similiar:similar|sincerly:sincerely|speach:speech|strenght:strength|suprise:surprise|surprize:surprise|suprised:surprised|temperture:temperature|tounge:tongue|tyrany:tyranny|underate:underrate|useable:usable|vaccum:vacuum|vegtable:vegetable|vehical:vehicle|visable:visible|wether:whether|whereever:wherever|writen:written|yeild:yield|togther:together|togeather:together|peice:piece|pieces:pieces|freinship:friendship|furthur:further|goodbye:goodbye|grammer:grammar|gramar:grammar|greatful:grateful|hapiness:happiness|happyness:happiness|hospitle:hospital|hopefull:hopeful|importent:important|improtant:important|incidently:incidentally|interupt:interrupt|jewelry:jewellery|lazyness:laziness|lonley:lonely|lisence:licence|miniture:miniature|mispell:misspell|neice:niece|occuring:occurring|oppurtunity:opportunity|oportunity:opportunity|paralel:parallel|pasttime:pastime|percieve:perceive|plesant:pleasant|pronounciation:pronunciation|questionaire:questionnaire|quiet:quiet|reciept:receipt|reccommend:recommend|resturant:restaurant|restaraunt:restaurant|sandwhich:sandwich|scedule:schedule|shedule:schedule|sentance:sentence|sinse:since|skillfull:skilful|sophmore:sophomore|stuborn:stubborn|tecnology:technology|techology:technology|thorogh:thorough|thruout:throughout|tomatos:tomatoes|truley:truly|twelth:twelfth|ultimatly:ultimately|unusal:unusual|vacine:vaccine|wellcome:welcome|wensday:Wednesday|wendsday:Wednesday|febuary:February|tuesday:Tuesday|thursday:Thursday|saterday:Saturday|dissappear:disappear|wating:waiting|loosing:losing|alright:all right|infront:in front|aswell:as well|everytime:every time|incase:in case|nowadys:nowadays|alwys:always|sometimes:sometimes|peaple:people|poeple:people|pepole:people|childern:children|childs:children|mans:men|womans:women|foots:feet|tooths:teeth|mouses:mice|gooses:geese|goed:went|runned:ran|eated:ate|buyed:bought|teached:taught|thinked:thought|speaked:spoke|writed:wrote|breaked:broke|gived:gave|taked:took|maked:made|catched:caught|bringed:brought`;

export const MISSPELLINGS: Record<string, string> = (() => {
  const out: Record<string, string> = {};
  for (const pair of MISSPELL.trim().split('|')) {
    const idx = pair.indexOf(':');
    const wrong = pair.slice(0, idx).trim();
    const right = pair.slice(idx + 1).trim();
    // Entries that map a word to itself (kept out so valid words are never flagged) and ones that are real words are skipped.
    if (!wrong || !right || wrong === right.toLowerCase() || ['im', 'tuesday', 'thursday', 'pieces', 'goodbye', 'quiet', 'sometimes', 'alright', 'jewelry', 'mans', 'tomatos'].includes(wrong)) continue;
    out[wrong] = right;
  }
  return out;
})();

const STOPWORDS = `a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself`.split(/\s+/);

const MINIMAL_PAIRS: MinimalPair[] = [
  { words: ['three', 'tree'], contrast: 'th/t', hint: ['put your tongue between your teeth for "th".', 'touch your tongue behind your top teeth for "t", not between them.'] },
  { words: ['think', 'sink'], contrast: 'th/s', hint: ['put your tongue between your teeth and blow air for "th".', 'keep your tongue behind your teeth for "s".'] },
  { words: ['thank', 'tank'], contrast: 'th/t', hint: ['put your tongue between your teeth for "th".', 'tongue behind your top teeth for "t".'] },
  { words: ['thin', 'fin'], contrast: 'th/f', hint: ['use your tongue, not your lip, for "th".', 'touch your top teeth to your lower lip for "f".'] },
  { words: ['mouth', 'mouse'], contrast: 'th/s', hint: ['finish with your tongue between your teeth.', 'finish with a hiss: your tongue stays behind your teeth.'] },
  { words: ['this', 'dis'], contrast: 'voiced th/d', hint: ['put your tongue between your teeth and hum: "th".', 'tongue behind your top teeth for "d".'] },
  { words: ['they', 'day'], contrast: 'voiced th/d', hint: ['tongue between your teeth, then say "ay".', 'start with a quick tap behind your top teeth for "d".'] },
  { words: ['very', 'berry'], contrast: 'v/b', hint: ['top teeth touch your lower lip for "v": no lip closing.', 'close both lips for "b".'] },
  { words: ['vest', 'west'], contrast: 'v/w', hint: ['top teeth on your lower lip for "v".', 'round your lips for "w": your teeth stay away from your lip.'] },
  { words: ['vine', 'wine'], contrast: 'v/w', hint: ['top teeth on your lower lip for "v".', 'round your lips for "w".'] },
  { words: ['wet', 'vet'], contrast: 'w/v', hint: ['round your lips for "w".', 'top teeth on your lower lip for "v".'] },
  { words: ['right', 'light'], contrast: 'r/l', hint: ['curl your tongue back without touching the roof of your mouth for "r".', 'touch the tip of your tongue to the ridge behind your teeth for "l".'] },
  { words: ['red', 'led'], contrast: 'r/l', hint: ['curl your tongue back for "r".', 'tongue tip touches behind your top teeth for "l".'] },
  { words: ['road', 'load'], contrast: 'r/l', hint: ['curl your tongue back for "r".', 'tongue tip touches behind your top teeth for "l".'] },
  { words: ['rice', 'lice'], contrast: 'r/l', hint: ['curl your tongue back for "r".', 'tongue tip touches behind your top teeth for "l".'] },
  { words: ['ship', 'sheep'], contrast: 'short i/ee', hint: ['keep the vowel short and relaxed: "ih".', 'make the vowel long and smile: "ee".'] },
  { words: ['sit', 'seat'], contrast: 'short i/ee', hint: ['keep the vowel short: "ih".', 'make the vowel long: "ee".'] },
  { words: ['live', 'leave'], contrast: 'short i/ee', hint: ['short vowel: "ih".', 'long vowel: "ee".'] },
  { words: ['bit', 'beat'], contrast: 'short i/ee', hint: ['short vowel: "ih".', 'long vowel: "ee".'] },
  { words: ['full', 'fool'], contrast: 'short u/oo', hint: ['short, relaxed lips for "u".', 'round your lips and say a long "oo".'] },
  { words: ['bad', 'bed'], contrast: 'a/e', hint: ['open your mouth wide for "a".', 'open your mouth less for "e".'] },
  { words: ['cat', 'cut'], contrast: 'a/u', hint: ['open your mouth wide for "a".', 'relax your mouth for "u".'] },
  { words: ['hat', 'hot'], contrast: 'a/o', hint: ['open your mouth wide and smile for "a".', 'round your lips for "o".'] },
  { words: ['pen', 'pan'], contrast: 'e/a', hint: ['open your mouth a little for "e".', 'open your mouth wide for "a".'] },
  { words: ['pull', 'pool'], contrast: 'short u/oo', hint: ['short sound, lips relaxed.', 'long sound, lips rounded.'] },
  { words: ['bag', 'back'], contrast: 'final g/k', hint: ['end with a voiced "g": hum in your throat.', 'end with a quiet "k": no humming.'] },
  { words: ['bed', 'bet'], contrast: 'final d/t', hint: ['end with a voiced "d": hum in your throat.', 'end with a quiet "t": no humming.'] },
  { words: ['pig', 'big'], contrast: 'p/b', hint: ['start with a puff of air for "p".', 'start with your voice humming for "b".'] },
  { words: ['cold', 'gold'], contrast: 'k/g', hint: ['start with a quiet "k".', 'start with a voiced "g".'] },
  { words: ['chair', 'share'], contrast: 'ch/sh', hint: ['start with a short stop for "ch".', 'keep the air flowing for "sh".'] },
  { words: ['cheap', 'sheep'], contrast: 'ch/sh', hint: ['start with a short stop for "ch".', 'keep the air flowing for "sh".'] },
  { words: ['jet', 'yet'], contrast: 'j/y', hint: ['start with a stop and buzz for "j".', 'glide from "ee" for "y".'] },
  { words: ['year', 'ear'], contrast: 'y/none', hint: ['start with a short "y" glide.', 'start straight with the vowel.'] },
  { words: ['hair', 'air'], contrast: 'h/none', hint: ['breathe out a little for "h" first.', 'start straight with the vowel; no "h".'] },
  { words: ['sue', 'zoo'], contrast: 's/z', hint: ['keep your voice quiet for "s".', 'let your voice hum for "z".'] },
];

const WEAK_WORDS: Record<string, string[]> = {
  very: ['extremely', 'really', 'highly'],
  good: ['excellent', 'great', 'beneficial', 'pleasant'],
  nice: ['pleasant', 'lovely', 'kind', 'enjoyable'],
  bad: ['poor', 'harmful', 'terrible', 'unpleasant'],
  thing: ['item', 'object', 'idea', 'aspect'],
  things: ['items', 'objects', 'ideas', 'aspects'],
  got: ['received', 'obtained', 'bought', 'became'],
  'a lot': ['many', 'much', 'plenty of', 'a great deal'],
  big: ['large', 'huge', 'significant', 'major'],
  stuff: ['things', 'belongings', 'material'],
  'a lot of': ['many', 'plenty of', 'a great deal of'],
  really: ['truly', 'genuinely', 'highly'],
  said: ['replied', 'explained', 'mentioned', 'added'],
};

export const en: LangData = {
  code: 'en',
  contractionRules: [
    [/\bwon't\b/g, 'will not'],
    [/\bcan't\b/g, 'can not'],
    [/\bcannot\b/g, 'can not'],
    [/\bshan't\b/g, 'shall not'],
    [/\blet's\b/g, 'let us'],
    [/\bi'm\b/g, 'i am'],
    [/\b(\w+)n't\b/g, '$1 not'],
    [/\b(\w+)'re\b/g, '$1 are'],
    [/\b(\w+)'ve\b/g, '$1 have'],
    [/\b(\w+)'ll\b/g, '$1 will'],
    [/\b(\w+)'d\b/g, '$1 would'],
    [/\b(\w+)'s\b/g, '$1 is'],
  ],
  numberWords: NUMBER_WORDS,
  stopwords: STOPWORDS,
  linkingWords: {
    sequence: ['first', 'firstly', 'second', 'secondly', 'third', 'thirdly', 'next', 'then', 'after that', 'afterwards', 'finally', 'lastly', 'meanwhile', 'eventually', 'to begin with', 'at first', 'in the end', 'later'],
    contrast: ['however', 'although', 'though', 'even though', 'whereas', 'while', 'on the other hand', 'nevertheless', 'in contrast', 'despite', 'in spite of', 'unlike', 'yet', 'on the contrary'],
    addition: ['also', 'moreover', 'furthermore', 'in addition', 'besides', 'additionally', 'as well as', 'what is more', 'not only', 'apart from'],
    cause: ['because', 'since', 'therefore', 'as a result', 'consequently', 'due to', 'thanks to', 'for this reason', 'that is why', 'owing to', 'so that', 'as'],
    conclusion: ['in conclusion', 'to sum up', 'to conclude', 'overall', 'in summary', 'all in all', 'in short', 'to summarise', 'to summarize'],
  },
  irregularVerbs: IRREGULAR_VERBS,
  tenseMarkers: {
    pastAux: ['was', 'were', 'did', 'had'],
    presentAux: ['am', 'is', 'are', 'do', 'does'],
    futureMarkers: ['will', 'shall', 'going to'],
    perfectAux: ['have', 'has'],
    pastTimeWords: ['yesterday', 'ago', 'last', 'earlier', 'once', 'previously'],
    presentTimeWords: ['now', 'today', 'every', 'usually', 'always', 'often', 'sometimes', 'never', 'currently', 'nowadays'],
    futureTimeWords: ['tomorrow', 'soon', 'next', 'later', 'tonight'],
  },
  misspellings: MISSPELLINGS,
  aAnExceptions: {
    an: ['hour', 'hours', 'honest', 'honesty', 'honour', 'honor', 'honourable', 'heir', 'heiress', 'herb'],
    a: ['university', 'universities', 'uniform', 'union', 'unique', 'unit', 'united', 'universe', 'useful', 'user', 'usual', 'usually', 'utensil', 'european', 'euro', 'one', 'once', 'unicorn', 'usage', 'utility', 'ukulele', 'unanimous'],
  },
  minimalPairs: MINIMAL_PAIRS,
  weakWords: WEAK_WORDS,
  formal: {
    slang: ['gonna', 'wanna', 'gotta', 'kinda', 'sorta', 'dunno', 'yeah', 'yep', 'nope', 'okay', 'ok', 'cool', 'awesome', 'guys', 'stuff', 'lol', 'btw', 'asap', 'thx', 'pls', 'u', 'ur', 'kids', 'boss'],
  },
  phonicsHints: {
    a: 'Open your mouth wide and say "a" like in apple.',
    b: 'Press your lips together, then pop them open: b.',
    c: 'Say "k" from the back of your throat, like in cat.',
    d: 'Tap the tip of your tongue behind your top teeth: d.',
    e: 'Open your mouth a little and say "e" like in egg.',
    f: 'Put your top teeth on your lower lip and blow: fff.',
    g: 'Say "g" from the back of your throat, with your voice on.',
    h: 'Breathe out softly, like fogging a mirror: h.',
    i: 'Say a short "i" like in insect.',
    j: 'Start with a stop and let your voice buzz: j.',
    k: 'Say "k" from the back of your throat, with no voice.',
    l: 'Touch the tip of your tongue behind your top teeth: lll.',
    m: 'Press your lips together and hum: mmm.',
    n: 'Put your tongue behind your top teeth and hum through your nose: nnn.',
    o: 'Open your mouth round and say "o" like in octopus.',
    p: 'Press your lips together, then puff: p.',
    q: 'Say "kw": the sound is k plus w.',
    r: 'Curl your tongue back without touching your mouth: rrr.',
    s: 'Keep your teeth close together and push air out: sss.',
    t: 'Tap your tongue behind your top teeth with a small puff: t.',
    u: 'Relax your mouth and say a short "u" like in umbrella.',
    v: 'Put your top teeth on your lower lip and hum: vvv.',
    w: 'Round your lips like a small circle: w.',
    x: 'Say "ks": the sound is k plus s.',
    y: 'Smile and glide up from "ee": y.',
    z: 'Keep your teeth close together and buzz: zzz.',
    sh: 'Round your lips and push air out softly: shhh.',
    ch: 'Start with a stop, then let air out: ch.',
    th: 'Put the tip of your tongue between your teeth and blow: th.',
    ck: 'Say "k" from the back of your throat: ck.',
    ng: 'Hum through your nose with the back of your tongue up: ng.',
    qu: 'Say "kw": round your lips after the k.',
    wh: 'Round your lips and blow a little: wh.',
    ph: 'Top teeth on your lower lip, blow: fff.',
  },
  letters: {
    greeting: ['dear', 'hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'to whom it may concern'],
    formalSalutations: ['dear sir or madam', 'dear sir', 'dear madam', 'to whom it may concern'],
    closingsFormal: ['yours sincerely', 'yours faithfully', 'kind regards', 'best regards', 'yours truly', 'respectfully', 'sincerely'],
    closingsInformal: ['best wishes', 'best', 'love', 'take care', 'see you soon', 'cheers', 'bye for now', 'write soon', 'all the best', 'kind regards', 'regards'],
  },
  phoneticKey: metaphone,
};

export const EN_IRREGULAR_COUNT = IRREGULAR_VERBS.length;
