import { bandAtLeast, GRADE_BANDS, type GradeBand } from '../lib/settings'

// Explore subjects: short read-aloud lessons, then tap-to-answer questions.
// In every question the FIRST choice is the right one. The app shuffles choices before showing them.
export interface QuizQuestion { q: string; choices: string[]; explain: string }
export interface Quiz { title: string; teach: string; questions: QuizQuestion[] }
export interface Subject {
  id: string
  name: string
  emoji: string
  grades: string
  minBand: GradeBand
  color: string
  blurb: string
  quizzes: Partial<Record<GradeBand, Quiz[]>>
}

export const SUBJECTS: Subject[] = [
  {
    id: 'social', name: 'Social studies', emoji: '🗺️', grades: 'Grades K-12', minBand: 'K-2', color: '#2c8c5a',
    blurb: 'People, places, maps and the past',
    quizzes: {
      'K-2': [{
        title: 'Maps and communities',
        teach: 'A map is a picture of a place from above. A community is a place where people live, work and help each other. Community helpers keep us safe and healthy.',
        questions: [
          { q: 'What does a map show?', choices: ['A place, seen from above', 'What the weather will be', 'How old someone is'], explain: 'A map is a picture of a place, like looking down from a bird or a drone.' },
          { q: 'Who puts out fires?', choices: ['Firefighters', 'Mail carriers', 'Bakers'], explain: 'Firefighters are community helpers who put out fires and rescue people.' },
          { q: 'On a compass rose, what does N stand for?', choices: ['North', 'Next', 'Near'], explain: 'N is north. The others are east, south and west.' },
          { q: 'Which one is a need, not a want?', choices: ['Food', 'A video game', 'A toy car'], explain: 'Needs are things we must have to live: food, water, shelter and clothes.' },
          { q: 'What is a rule?', choices: ['A guide for how to act', 'A kind of snack', 'A type of map'], explain: 'Rules help keep everyone safe and fair, at home, at school and in games.' },
          { q: 'Which of these is a holiday in the United States?', choices: ['Independence Day', 'Pancake Tuesday Night', 'Sock Day'], explain: 'Independence Day, on July 4th, celebrates the start of the United States in 1776.' },
        ],
      }],
      '3-5': [{
        title: 'Regions, resources and history',
        teach: 'Earth has seven continents and five oceans. Natural resources are things from nature that people use, like water, trees and soil. History is the story of what happened in the past.',
        questions: [
          { q: 'How many continents are there?', choices: ['7', '5', '10'], explain: 'The seven continents are Africa, Antarctica, Asia, Australia, Europe, North America and South America.' },
          { q: 'Which ocean is the largest?', choices: ['Pacific', 'Atlantic', 'Arctic'], explain: 'The Pacific Ocean is the biggest and deepest ocean on Earth.' },
          { q: 'Which is a natural resource?', choices: ['Trees', 'Plastic toys', 'Cars'], explain: 'Trees come from nature. People use them for wood, paper and clean air.' },
          { q: 'What is a primary source?', choices: ['Something made by a person who was there', 'A textbook written much later', 'A guess about the past'], explain: 'Letters, diaries and photos from the time are primary sources.' },
          { q: 'Trading goods and services is part of what?', choices: ['The economy', 'The weather', 'The food chain'], explain: 'The economy is how people make, buy, sell and trade things.' },
          { q: 'On a map, what does the key, or legend, tell you?', choices: ['What the symbols mean', 'Who made the map', 'How old the map is'], explain: 'The key explains symbols, like a tent for a campsite or a blue line for a river.' },
        ],
      }],
      '6-8': [{
        title: 'Ancient worlds to the United States',
        teach: 'Early civilizations grew up near rivers, because rivers gave water, food and trade routes. Much later, the 13 American colonies declared independence from Great Britain in 1776.',
        questions: [
          { q: 'Why did early civilizations grow near rivers?', choices: ['Water for farming, drinking and travel', 'Rivers kept them warm', 'Mountains were too crowded'], explain: 'Rivers like the Nile, Tigris and Euphrates made farming and trade possible.' },
          { q: 'Ancient Egypt grew up along which river?', choices: ['The Nile', 'The Amazon', 'The Mississippi'], explain: 'The Nile flooded each year and left rich soil for crops.' },
          { q: 'What year was the Declaration of Independence signed?', choices: ['1776', '1492', '1865'], explain: 'It was adopted on July 4th, 1776.' },
          { q: 'What is a democracy?', choices: ['Government where the people hold power', 'Rule by one king', 'A country with no laws'], explain: 'Demo means people and cracy means rule, so democracy is rule by the people.' },
          { q: 'Lines of latitude measure distance from what?', choices: ['The equator', 'The North Pole only', 'The ocean floor'], explain: 'Latitude lines run east to west and measure how far north or south of the equator a place is.' },
          { q: 'What was the Silk Road?', choices: ['Trade routes linking Asia and Europe', 'A road made of silk', 'A river in Rome'], explain: 'Merchants traded silk, spices, ideas and inventions along these routes.' },
        ],
      }],
      '9-12': [{
        title: 'World and US history',
        teach: 'History asks causes and effects. Why did something happen, and what changed because of it? Historians compare sources and look for bias, which is a one-sided point of view.',
        questions: [
          { q: 'What is bias in a source?', choices: ['A one-sided point of view', 'A list of dates', 'A kind of map'], explain: 'Every source has a point of view. Checking for bias helps you judge how much to trust it.' },
          { q: 'The Industrial Revolution was a shift from hand tools to what?', choices: ['Machines and factories', 'Farming by hand', 'Online shopping'], explain: 'Starting in Britain in the late 1700s, factories and machines changed how goods were made.' },
          { q: 'Which amendment ended slavery in the United States?', choices: ['The 13th', 'The 1st', 'The 19th'], explain: 'The 13th Amendment was ratified in 1865.' },
          { q: 'The Cold War was mainly a rivalry between which two countries?', choices: ['The United States and the Soviet Union', 'France and Spain', 'Japan and Brazil'], explain: 'From about 1947 to 1991, the two superpowers competed without fighting a direct war.' },
          { q: 'What does supply and demand explain?', choices: ['How prices are set', 'How laws are made', 'How rivers form'], explain: 'When many people want something and there is little of it, the price usually goes up.' },
          { q: 'The civil rights movement of the 1950s and 1960s worked for what?', choices: ['Equal rights for Black Americans', 'Lower taxes on tea', 'A new national flag'], explain: 'Leaders like Martin Luther King Jr. and Rosa Parks fought to end segregation and protect voting rights.' },
        ],
      }],
    },
  },
  {
    id: 'science', name: 'Science', emoji: '🔬', grades: 'Grades K-12', minBand: 'K-2', color: '#1f8a9e',
    blurb: 'How the world works: life, Earth, space and energy',
    quizzes: {
      'K-2': [{
        title: 'Living things and weather',
        teach: 'Living things grow, need food and water, and have babies. Plants need sunlight, water and air. Weather is what the sky and air are like each day.',
        questions: [
          { q: 'What do plants need to grow?', choices: ['Sunlight, water and air', 'Candy and juice', 'Only darkness'], explain: 'Plants use sunlight, water and air to make their own food.' },
          { q: 'Which one is a living thing?', choices: ['A frog', 'A rock', 'A cloud'], explain: 'A frog eats, grows and has babies. Rocks and clouds do not.' },
          { q: 'What do we call water falling from clouds?', choices: ['Rain', 'Wind', 'Sand'], explain: 'Rain, snow, sleet and hail are all water falling from clouds.' },
          { q: 'A caterpillar grows up to become what?', choices: ['A butterfly', 'A spider', 'A bird'], explain: 'A caterpillar makes a chrysalis and changes into a butterfly. That change is called metamorphosis.' },
          { q: 'Which sense do you use to hear?', choices: ['Hearing, with your ears', 'Taste, with your tongue', 'Smell, with your nose'], explain: 'Your ears catch sounds so your brain can hear them.' },
          { q: 'Where does the Sun go at night?', choices: ['Earth turns, so our side faces away from it', 'It turns off', 'It hides behind the Moon'], explain: 'Earth spins once a day. When our side faces away from the Sun, it is night.' },
        ],
      }],
      '3-5': [{
        title: 'Matter, energy and ecosystems',
        teach: 'Matter is anything that takes up space. It can be a solid, a liquid or a gas. In an ecosystem, energy flows from the Sun to plants, then to animals that eat them.',
        questions: [
          { q: 'Ice melting into water is a change from what to what?', choices: ['Solid to liquid', 'Gas to solid', 'Liquid to gas'], explain: 'Heat makes ice, a solid, melt into water, a liquid.' },
          { q: 'In a food chain, what are plants called?', choices: ['Producers', 'Consumers', 'Decomposers'], explain: 'Plants produce their own food from sunlight, so they are producers.' },
          { q: 'What force pulls things down toward Earth?', choices: ['Gravity', 'Magnetism', 'Friction'], explain: 'Gravity pulls everything toward Earth. It is why a ball falls when you drop it.' },
          { q: 'Which planet is closest to the Sun?', choices: ['Mercury', 'Mars', 'Neptune'], explain: 'The order starts Mercury, Venus, Earth, Mars.' },
          { q: 'What do decomposers, like mushrooms and worms, do?', choices: ['Break down dead things into soil', 'Make food from sunlight', 'Hunt other animals'], explain: 'Decomposers recycle dead plants and animals back into the soil.' },
          { q: 'What happens when water vapor cools in the sky?', choices: ['It forms clouds', 'It turns into sand', 'It disappears forever'], explain: 'Cooling vapor condenses into tiny drops, and clouds form. That is part of the water cycle.' },
        ],
      }],
      '6-8': [{
        title: 'Cells, forces and Earth',
        teach: 'All living things are made of cells. Forces are pushes and pulls. Newton said an object stays still or keeps moving unless a force acts on it. Earth\'s outer layer is broken into plates that move.',
        questions: [
          { q: 'What is the basic unit of life?', choices: ['The cell', 'The atom', 'The organ'], explain: 'Every living thing is made of one or more cells.' },
          { q: 'Which part of a plant cell makes food from sunlight?', choices: ['Chloroplast', 'Nucleus', 'Cell wall'], explain: 'Chloroplasts do photosynthesis, turning light, water and carbon dioxide into sugar.' },
          { q: 'A wrestler pushes on a mat, and the mat pushes back. Which law is this?', choices: ['Newton\'s third law: equal and opposite reactions', 'Newton\'s first law: inertia', 'The law of gravity'], explain: 'For every action, there is an equal and opposite reaction.' },
          { q: 'What causes most earthquakes?', choices: ['Tectonic plates moving', 'The Moon\'s light', 'Strong winds'], explain: 'Plates grind, push and pull apart, and the ground shakes.' },
          { q: 'What is the chemical formula for water?', choices: ['H₂O', 'CO₂', 'O₂'], explain: 'Each water molecule has two hydrogen atoms and one oxygen atom.' },
          { q: 'In the scientific method, what comes after asking a question?', choices: ['Making a hypothesis', 'Writing the conclusion', 'Sharing the results'], explain: 'A hypothesis is a testable guess. Then you test it with an experiment.' },
        ],
      }],
      '9-12': [{
        title: 'Biology, chemistry and physics',
        teach: 'DNA holds the instructions for living things. Atoms combine into molecules through chemical bonds. In physics, force equals mass times acceleration.',
        questions: [
          { q: 'What does DNA do?', choices: ['Stores genetic instructions', 'Carries oxygen in blood', 'Digests food'], explain: 'DNA is a code that tells cells which proteins to make.' },
          { q: 'Newton\'s second law says force equals what?', choices: ['Mass times acceleration', 'Speed times time', 'Mass divided by volume'], explain: 'F = m × a. Push a heavier object and you need more force for the same speed-up.' },
          { q: 'What is the center of an atom called?', choices: ['The nucleus', 'The electron', 'The shell'], explain: 'The nucleus holds protons and neutrons. Electrons move around it.' },
          { q: 'A solution with a pH of 2 is what?', choices: ['Acidic', 'Basic', 'Neutral'], explain: 'Below 7 is acidic, 7 is neutral, and above 7 is basic.' },
          { q: 'What is natural selection?', choices: ['Living things with helpful traits survive and reproduce more', 'Animals choose their own color', 'Plants pick where to grow'], explain: 'Over many generations, helpful traits become more common. Darwin described this idea.' },
          { q: 'Energy cannot be created or destroyed. What can it do?', choices: ['Change from one form to another', 'Disappear', 'Multiply by itself'], explain: 'That is the law of conservation of energy. For example, food energy becomes motion.' },
        ],
      }],
    },
  },
  {
    id: 'arts', name: 'Arts and music', emoji: '🎨', grades: 'Grades K-12', minBand: 'K-2', color: '#c2417a',
    blurb: 'Color, rhythm, sound and making things',
    quizzes: {
      'K-2': [{
        title: 'Colors and beats',
        teach: 'The primary colors are red, yellow and blue. Mix them to make new colors. In music, the beat is the steady pulse you can clap or stomp to.',
        questions: [
          { q: 'What do you get when you mix red and yellow?', choices: ['Orange', 'Green', 'Purple'], explain: 'Red plus yellow makes orange.' },
          { q: 'What do you get when you mix blue and yellow?', choices: ['Green', 'Orange', 'Brown'], explain: 'Blue plus yellow makes green.' },
          { q: 'Which one is a primary color?', choices: ['Blue', 'Pink', 'Gray'], explain: 'Red, yellow and blue are the primary colors.' },
          { q: 'What is the beat in music?', choices: ['The steady pulse you can clap to', 'The words of the song', 'How loud it is'], explain: 'Try it: clap along to a song and you are clapping the beat.' },
          { q: 'Which instrument do you hit to play?', choices: ['A drum', 'A flute', 'A trumpet'], explain: 'Drums are percussion instruments. You hit or shake them.' },
          { q: 'Loud and soft in music is called what?', choices: ['Dynamics', 'Colors', 'Shapes'], explain: 'Dynamics is how loud or soft music is.' },
        ],
      }],
      '3-5': [{
        title: 'Elements of art and music',
        teach: 'Artists use line, shape, color, texture and space. Musicians use rhythm, melody and tempo. Tempo is how fast or slow the music goes.',
        questions: [
          { q: 'What is texture in art?', choices: ['How something feels or looks like it feels', 'How big it is', 'Who made it'], explain: 'Texture can be rough, smooth, bumpy or soft.' },
          { q: 'What is tempo?', choices: ['How fast or slow music is', 'How high a note is', 'The name of a song'], explain: 'A fast tempo can feel exciting. A slow tempo can feel calm.' },
          { q: 'A melody is what?', choices: ['A tune of notes, one after another', 'Only drum beats', 'The silence between songs'], explain: 'The melody is the part of a song you can hum.' },
          { q: 'Colors opposite each other on the color wheel are called what?', choices: ['Complementary colors', 'Primary colors', 'Warm colors'], explain: 'Red and green, blue and orange, yellow and purple are complementary. They pop next to each other.' },
          { q: 'Which are warm colors?', choices: ['Red, orange and yellow', 'Blue, green and purple', 'Black and white'], explain: 'Warm colors remind us of fire and sunshine.' },
          { q: 'How many lines are on a music staff?', choices: ['5', '3', '8'], explain: 'Notes sit on the five lines and four spaces of the staff.' },
        ],
      }],
      '6-8': [{
        title: 'Design and composition',
        teach: 'Composition is how an artist arranges things in a picture. Musicians build chords from three or more notes played together. Every culture has its own art and music traditions.',
        questions: [
          { q: 'What is the rule of thirds?', choices: ['Placing key things along lines that split the picture into thirds', 'Using only three colors', 'Drawing three of everything'], explain: 'Picture a tic-tac-toe grid. Putting the subject on the lines often looks more interesting.' },
          { q: 'What is a chord?', choices: ['Three or more notes played together', 'One long note', 'A type of drum'], explain: 'Chords give music its harmony.' },
          { q: 'In a drawing, a vanishing point helps show what?', choices: ['Depth, or how far away things are', 'The time of day', 'The artist\'s name'], explain: 'Lines that meet at a vanishing point make a flat picture look 3D. That is called perspective.' },
          { q: 'In 4/4 time, how many beats are in each measure?', choices: ['4', '2', '8'], explain: 'The top number tells how many beats each measure has.' },
          { q: 'What is negative space?', choices: ['The empty space around and between objects', 'A sad painting', 'Dark colors only'], explain: 'Artists use negative space to make the subject stand out.' },
          { q: 'Which family does the violin belong to?', choices: ['Strings', 'Brass', 'Woodwinds'], explain: 'Violins, violas, cellos and basses are all string instruments.' },
        ],
      }],
      '9-12': [{
        title: 'Art history and music theory',
        teach: 'Art movements are groups of artists with shared ideas, like the Renaissance, Impressionism and Pop Art. In music theory, a major scale has a bright sound and a minor scale often sounds darker.',
        questions: [
          { q: 'Which movement focused on light and quick brushstrokes?', choices: ['Impressionism', 'Cubism', 'Pop Art'], explain: 'Impressionists like Claude Monet painted outside to catch changing light.' },
          { q: 'Who painted the Mona Lisa during the Renaissance?', choices: ['Leonardo da Vinci', 'Vincent van Gogh', 'Andy Warhol'], explain: 'Leonardo da Vinci was a painter, inventor and scientist.' },
          { q: 'Compared to a major key, a minor key often sounds how?', choices: ['Darker or sadder', 'Always faster', 'Always louder'], explain: 'Composers use minor keys to create a serious or emotional mood.' },
          { q: 'Pop Art, like Andy Warhol\'s soup cans, used images from where?', choices: ['Everyday ads and products', 'Ancient myths only', 'Science textbooks'], explain: 'Pop Art turned popular culture into fine art.' },
          { q: 'In music, what is syncopation?', choices: ['Accenting off-beats for a surprising rhythm', 'Playing everything at once', 'A very slow tempo'], explain: 'Syncopation is a big part of jazz, funk and hip-hop.' },
          { q: 'What is a motif in art or music?', choices: ['A repeated idea or pattern', 'The last note', 'The frame of a painting'], explain: 'Think of the famous four-note opening of Beethoven\'s Fifth Symphony.' },
        ],
      }],
    },
  },
  {
    id: 'coding', name: 'Coding', emoji: '💻', grades: 'Grades 3-12', minBand: '3-5', color: '#3b4bc4',
    blurb: 'Think like a programmer: steps, loops and logic',
    quizzes: {
      '3-5': [{
        title: 'Algorithms and loops',
        teach: 'An algorithm is a list of steps in order. A loop repeats steps. A bug is a mistake in the code, and debugging means finding and fixing it.',
        questions: [
          { q: 'What is an algorithm?', choices: ['A list of steps in order', 'A kind of computer', 'A video game'], explain: 'A recipe is an algorithm. So is the way you tie your shoes.' },
          { q: 'A robot does "step forward" 4 times. What is the easiest way to code it?', choices: ['A loop: repeat 4 times, step forward', 'Write 40 lines', 'Turn the robot off'], explain: 'Loops save time by repeating steps.' },
          { q: 'What is a bug?', choices: ['A mistake in the code', 'A fast computer', 'A finished program'], explain: 'Every coder makes bugs. Fixing them is called debugging.' },
          { q: 'If it is raining, take an umbrella. What kind of code is this?', choices: ['A conditional, or if-then', 'A loop', 'A variable'], explain: 'Conditionals let code make choices.' },
          { q: 'A robot faces north and turns right. Which way does it face now?', choices: ['East', 'West', 'South'], explain: 'Turning right from north points you east.' },
          { q: 'Why does order matter in code?', choices: ['The computer does steps exactly in order', 'It does not matter', 'Computers pick the best order'], explain: 'Putting on shoes before socks would not work. Code is the same.' },
        ],
      }],
      '6-8': [{
        title: 'Variables and logic',
        teach: 'A variable is a named box that holds a value, like score = 10. Logic words AND, OR and NOT combine true and false. Functions are reusable blocks of code.',
        questions: [
          { q: 'score = 5, then score = score + 3. What is score?', choices: ['8', '5', '53'], explain: 'Take the old value, 5, add 3, and store 8 back in the box.' },
          { q: 'true AND false equals what?', choices: ['false', 'true', 'maybe'], explain: 'AND is true only when both sides are true.' },
          { q: 'true OR false equals what?', choices: ['true', 'false', 'error'], explain: 'OR is true when at least one side is true.' },
          { q: 'What is a function?', choices: ['A named block of code you can reuse', 'A type of bug', 'A computer screen'], explain: 'Write it once, then call it whenever you need it.' },
          { q: 'A loop runs "for i from 1 to 5". How many times does it run?', choices: ['5', '4', '6'], explain: 'It runs for i = 1, 2, 3, 4 and 5.' },
          { q: 'What does the computer do with: if (age >= 13) show "Teen"? Age is 13.', choices: ['Shows "Teen"', 'Shows nothing', 'Crashes'], explain: '>= means greater than or equal to, and 13 equals 13.' },
        ],
      }],
      '9-12': [{
        title: 'Data structures and problem solving',
        teach: 'An array, or list, holds many values in order. Most languages count from 0, so the first item is at index 0. Big problems are solved by breaking them into smaller ones.',
        questions: [
          { q: 'list = ["a", "b", "c"]. What is list[0]?', choices: ['"a"', '"b"', '"c"'], explain: 'Indexes start at 0, so list[0] is the first item.' },
          { q: 'Breaking a big problem into smaller parts is called what?', choices: ['Decomposition', 'Compilation', 'Encryption'], explain: 'Small pieces are easier to code, test and fix.' },
          { q: 'What does a function that calls itself use?', choices: ['Recursion', 'Iteration only', 'A database'], explain: 'Recursion is when a function calls itself on a smaller version of the problem.' },
          { q: 'Which search is faster on a long sorted list?', choices: ['Binary search, which halves the list each step', 'Checking every item one by one', 'Guessing at random'], explain: 'Binary search finds an item in about 20 steps even in a list of a million.' },
          { q: 'Why do coders use version control like Git?', choices: ['To track changes and undo mistakes', 'To make code run faster', 'To hide code from teammates'], explain: 'Version control keeps a history of every change.' },
          { q: 'What is a strong password habit?', choices: ['Use a long, unique passphrase for each account', 'Use your name and birthday', 'Use the same password everywhere'], explain: 'A password manager helps you keep long, unique passwords.' },
        ],
      }],
    },
  },
  {
    id: 'life', name: 'Life skills', emoji: '🧭', grades: 'Grades 6-12', minBand: '6-8', color: '#b0701d',
    blurb: 'Money, health, cooking and getting things done',
    quizzes: {
      '6-8': [{
        title: 'Money and everyday skills',
        teach: 'A budget is a plan for your money. Needs come before wants. Saving a little at a time adds up. Good habits like sleep, water and movement help your brain focus.',
        questions: [
          { q: 'What is a budget?', choices: ['A plan for spending and saving money', 'A type of bank', 'A shopping cart'], explain: 'A budget helps you make sure you have enough for what matters.' },
          { q: 'You save $5 a week. How much after 10 weeks?', choices: ['$50', '$15', '$5'], explain: '5 × 10 = 50. Small amounts add up.' },
          { q: 'About how many hours of sleep do most teens need?', choices: ['8 to 10 hours', '4 to 5 hours', '12 to 14 hours'], explain: 'Sleep helps memory, mood and focus.' },
          { q: 'Before cooking, what should you always do?', choices: ['Wash your hands', 'Turn off the lights', 'Skip reading the recipe'], explain: 'Clean hands keep germs out of food.' },
          { q: 'Someone online you do not know asks for your address. What should you do?', choices: ['Do not share it, and tell a trusted adult', 'Share it if they seem nice', 'Post it publicly'], explain: 'Keep personal info private online. A trusted adult can help.' },
          { q: 'Which is a need?', choices: ['A warm coat in winter', 'The newest phone', 'Designer sneakers'], explain: 'Needs keep you safe and healthy. Wants are nice extras.' },
        ],
      }],
      '9-12': [{
        title: 'Money, work and independence',
        teach: 'Interest is money paid for using money. When you save, interest can grow your money. When you borrow on a credit card, interest makes things cost more. A resume lists your skills and experience for a job.',
        questions: [
          { q: 'You put $100 in savings that pays 5% a year. About how much after one year?', choices: ['$105', '$150', '$95'], explain: '5% of 100 is 5, so you would have about $105.' },
          { q: 'Why can credit card debt be risky?', choices: ['Unpaid balances grow with high interest', 'Cards expire every day', 'Banks never charge interest'], explain: 'Paying the full balance each month avoids interest.' },
          { q: 'What is a resume?', choices: ['A short summary of your skills and experience', 'A bank statement', 'A school report card only'], explain: 'Employers use it to decide who to interview.' },
          { q: 'What does gross pay mean?', choices: ['Pay before taxes and deductions', 'Pay after taxes', 'A bonus'], explain: 'Net pay is what lands in your account after taxes.' },
          { q: 'What is a good first step when you disagree with someone?', choices: ['Listen and repeat back what you heard', 'Raise your voice', 'Walk away forever'], explain: 'Showing you understand calms things down and helps solve the problem.' },
          { q: 'What is an emergency fund?', choices: ['Savings set aside for surprise costs', 'Money for vacations', 'A loan from a friend'], explain: 'Many experts suggest saving a few months of expenses over time.' },
        ],
      }],
    },
  },
  {
    id: 'focus', name: 'Focus and study skills', emoji: '🎯', grades: 'Grades 6-12', minBand: '6-8', color: '#e0632b',
    blurb: 'Aim your hyperfocus: plan, study and remember',
    quizzes: {
      '6-8': [{
        title: 'Your focus toolkit',
        teach: 'ADHD brains can hyperfocus: lock in deep on something interesting. The trick is aiming it. Break big tasks into small steps, work in short sprints with breaks, and clear distractions before you start.',
        questions: [
          { q: 'You have a big project. What is a great first step?', choices: ['Break it into small steps', 'Wait until the night before', 'Do everything at once'], explain: 'Small steps feel doable and give you quick wins.' },
          { q: 'What is a focus sprint?', choices: ['Working hard for a short, set time, then a break', 'Running around the house', 'Studying all night'], explain: 'Try 15 to 25 minutes on, then a 5 minute movement break.' },
          { q: 'Where should your phone be while you study?', choices: ['Out of reach or out of the room', 'In your hand', 'On loud'], explain: 'Even a silent phone nearby pulls attention away.' },
          { q: 'Which helps you remember more?', choices: ['Quizzing yourself', 'Reading the same page five times', 'Highlighting every word'], explain: 'Testing yourself, called retrieval practice, makes memories stronger.' },
          { q: 'Hyperfocus is like a superpower when you do what?', choices: ['Aim it at a goal you chose', 'Ignore it', 'Use it only for games'], explain: 'Pick the target, set a timer, and let your focus do the work.' },
          { q: 'You feel stuck and frustrated. What helps?', choices: ['Take a short break, then try one tiny step', 'Give up on the whole thing', 'Stay frustrated and keep staring'], explain: 'A reset and a tiny next step can get you moving again.' },
        ],
      }],
      '9-12': [{
        title: 'Study like a pro',
        teach: 'Spaced practice means studying a little over several days instead of cramming. Active recall means pulling answers from memory. A planner or calendar holds your deadlines so your brain does not have to.',
        questions: [
          { q: 'Which is better for a test next week?', choices: ['Study 20 minutes a day for several days', 'Cram for 3 hours the night before', 'Skip it and hope'], explain: 'Spacing practice out helps you remember for much longer.' },
          { q: 'What is active recall?', choices: ['Pulling answers from memory, like with flashcards', 'Re-reading notes', 'Copying the textbook'], explain: 'It feels harder, and that is why it works.' },
          { q: 'What does "chunking" a reading assignment mean?', choices: ['Reading one section, then summarizing it before moving on', 'Skipping to the end', 'Reading it all at top speed'], explain: 'Small chunks keep your focus and help you understand more.' },
          { q: 'Why write deadlines in a planner or phone calendar?', choices: ['So your brain does not have to hold them', 'Teachers require pretty planners', 'It makes homework disappear'], explain: 'An outside system frees your working memory for the actual work.' },
          { q: 'Which accommodation might a 504 plan or IEP include?', choices: ['Extended time on tests', 'No classes ever', 'Extra homework'], explain: 'Accommodations level the playing field. Talk with your family and school about what helps you.' },
          { q: 'What is "body doubling"?', choices: ['Working alongside someone else to stay on task', 'Copying a friend\'s homework', 'Doing two jobs at once'], explain: 'Many people with ADHD focus better with someone else working nearby.' },
        ],
      }],
    },
  },
  {
    id: 'civics', name: 'Civics', emoji: '🏛️', grades: 'Grades 9-12', minBand: '9-12', color: '#5b6b8c',
    blurb: 'How government works and how you can take part',
    quizzes: {
      '9-12': [{
        title: 'Government and your rights',
        teach: 'The US Constitution sets up three branches of government. Congress makes laws, the President carries them out, and the courts interpret them. Checks and balances stop any one branch from getting too much power.',
        questions: [
          { q: 'Which branch makes federal laws?', choices: ['Legislative, or Congress', 'Executive, the President', 'Judicial, the courts'], explain: 'Congress is made up of the Senate and the House of Representatives.' },
          { q: 'The first ten amendments to the Constitution are called what?', choices: ['The Bill of Rights', 'The Declaration of Independence', 'The Articles of Confederation'], explain: 'They protect rights like free speech, religion and a fair trial.' },
          { q: 'Which amendment protects freedom of speech?', choices: ['The 1st', 'The 5th', 'The 10th'], explain: 'The First Amendment protects speech, religion, press, assembly and petition.' },
          { q: 'How old must a US citizen be to vote in federal elections?', choices: ['18', '16', '21'], explain: 'The 26th Amendment set the voting age at 18 in 1971.' },
          { q: 'What is an example of checks and balances?', choices: ['The President can veto a bill Congress passed', 'Congress picks the President\'s lunch', 'Courts write new taxes'], explain: 'Congress can override a veto with a two-thirds vote, which is another check.' },
          { q: 'How many senators does each state have?', choices: ['2', 'It depends on population', '10'], explain: 'Every state has 2 senators. In the House, bigger states get more representatives.' },
        ],
      }],
    },
  },
]

export const subjectsFor = (band: GradeBand) => SUBJECTS.filter(s => bandAtLeast(band, s.minBand))

// Quizzes for this band. If a band has none yet, use the closest lower band that does.
export function quizzesFor(subject: Subject, band: GradeBand): Quiz[] {
  for (let i = GRADE_BANDS.indexOf(band); i >= 0; i--) {
    const q = subject.quizzes[GRADE_BANDS[i]]
    if (q?.length) return q
  }
  return []
}

export function shuffled<T>(arr: readonly T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
