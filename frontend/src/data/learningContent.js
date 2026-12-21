// ============================================================================
// APTITUDEX - COMPLETE SYLLABUS, LESSONS, FORMULAS, COMPANY GUIDES & LEGAL
// ============================================================================

export const FULL_SYLLABUS = [
  {
    id: 'quant',
    name: 'Quantitative Aptitude',
    shortName: 'Quantitative',
    description: 'Arithmetic, algebra, geometry, probability, and speed-calculation techniques.',
    topics: [
      { id: 'number-system', name: 'Number System', subtopics: ['Integers', 'Divisibility', 'Remainders', 'HCF & LCM'] },
      { id: 'simplification', name: 'Simplification', subtopics: ['BODMAS', 'Fractions', 'Decimals', 'Approximation'] },
      { id: 'percentages', name: 'Percentages', subtopics: ['Percentage Change', 'Successive Percentage', 'Population & Depreciation'] },
      { id: 'ratio-proportion', name: 'Ratio & Proportion', subtopics: ['Direct Proportion', 'Inverse Proportion', 'Compound Ratio'] },
      { id: 'averages', name: 'Averages', subtopics: ['Simple Average', 'Weighted Average', 'Replacement'] },
      { id: 'ages', name: 'Problems on Ages', subtopics: ['Present Ages', 'Past Ratios', 'Future Ratios'] },
      { id: 'profit-loss', name: 'Profit & Loss', subtopics: ['Profit & Loss %', 'Discount & Marked Price', 'Dishonest Dealer'] },
      { id: 'simple-interest', name: 'Simple Interest', subtopics: ['Principal & Rate', 'Installments'] },
      { id: 'compound-interest', name: 'Compound Interest', subtopics: ['Annual Compounding', 'Half-Yearly & Quarterly', 'CI - SI Difference'] },
      { id: 'time-work', name: 'Time & Work', subtopics: ['Work Efficiency', 'Combined Work', 'Alternating Days'] },
      { id: 'pipes-cisterns', name: 'Pipes & Cisterns', subtopics: ['Inlet & Outlet', 'Leakage Problems'] },
      { id: 'speed-distance', name: 'Speed, Time & Distance', subtopics: ['Relative Speed', 'Trains & Platforms', 'Average Speed'] },
      { id: 'boats-streams', name: 'Boats & Streams', subtopics: ['Upstream', 'Downstream', 'Still Water Speed'] },
      { id: 'mixtures', name: 'Mixtures & Alligation', subtopics: ['Alligation Rule', 'Repeated Replacement'] },
      { id: 'partnership', name: 'Partnership', subtopics: ['Capital × Time Ratio', 'Working vs Sleeping Partner'] },
      { id: 'permutation', name: 'Permutation & Combination', subtopics: ['Arrangements', 'Selections', 'Circular Permutations'] },
      { id: 'probability', name: 'Probability', subtopics: ['Coins & Dice', 'Cards & Balls', 'Conditional Probability'] },
      { id: 'mensuration', name: 'Mensuration', subtopics: ['2D Area & Perimeter', '3D Surface Area & Volume'] },
      { id: 'geometry', name: 'Geometry', subtopics: ['Lines & Angles', 'Triangles', 'Circles'] },
      { id: 'algebra', name: 'Algebra', subtopics: ['Linear Equations', 'Quadratic Equations', 'Identities'] },
      { id: 'surds-indices', name: 'Surds & Indices', subtopics: ['Laws of Exponents', 'Logarithms'] },
      { id: 'clocks-calendars', name: 'Clocks & Calendars', subtopics: ['Angle Between Hands', 'Odd Days'] },
      { id: 'races-games', name: 'Races & Games', subtopics: ['Head Start', 'Dead Heat'] },
      { id: 'data-sufficiency-q', name: 'Data Sufficiency', subtopics: ['Two-Statement Evaluation'] },
      { id: 'number-series-q', name: 'Number Series', subtopics: ['AP / GP', 'Missing & Wrong Term'] },
    ],
  },
  {
    id: 'logical',
    name: 'Logical Reasoning',
    shortName: 'Logical',
    description: 'Deduction, arrangements, patterns, and analytical reasoning.',
    topics: [
      { id: 'number-series-l', name: 'Number Series', subtopics: ['Differences', 'Squares & Cubes', 'Alternating Series'] },
      { id: 'alphabet-series', name: 'Alphabet Series', subtopics: ['Letter Shifts', 'Alphanumeric Patterns'] },
      { id: 'coding-decoding', name: 'Coding & Decoding', subtopics: ['Letter Shifting', 'Substitution', 'Symbol Coding'] },
      { id: 'blood-relations', name: 'Blood Relations', subtopics: ['Family Tree', 'Pointing & Coded Relations'] },
      { id: 'direction-sense', name: 'Direction Sense', subtopics: ['8-Point Compass', 'Pythagoras Distance', 'Shadow Problems'] },
      { id: 'seating', name: 'Seating Arrangements', subtopics: ['Linear Rows', 'Circular Facing In/Out'] },
      { id: 'puzzles', name: 'Puzzles', subtopics: ['Floor Puzzles', 'Box & Scheduling'] },
      { id: 'syllogisms', name: 'Syllogisms', subtopics: ['Venn Approach', 'Possibility Cases'] },
      { id: 'venn-diagrams', name: 'Venn Diagrams', subtopics: ['2-Set & 3-Set Overlapping'] },
      { id: 'analogies', name: 'Analogies', subtopics: ['Word & Number Pairs'] },
      { id: 'classification', name: 'Classification', subtopics: ['Odd One Out'] },
      { id: 'ranking', name: 'Ranking & Ordering', subtopics: ['Top/Bottom Position', 'Interchange'] },
      { id: 'statement-assumption', name: 'Statement & Assumption', subtopics: ['Implicit Assumptions'] },
      { id: 'statement-conclusion', name: 'Statement & Conclusion', subtopics: ['Direct Deductions'] },
      { id: 'statement-argument', name: 'Statement & Argument', subtopics: ['Strong vs Weak Arguments'] },
      { id: 'cause-effect', name: 'Cause & Effect', subtopics: ['Independent vs Common Cause'] },
      { id: 'course-action', name: 'Course of Action', subtopics: ['Practical Remedies'] },
      { id: 'input-output', name: 'Input & Output', subtopics: ['Machine Step Sorting'] },
    ],
  },
  {
    id: 'verbal',
    name: 'Verbal Ability & English',
    shortName: 'Verbal',
    description: 'Grammar, vocabulary, comprehension, and critical reasoning.',
    topics: [
      { id: 'grammar', name: 'Grammar & Tenses', subtopics: ['Parts of Speech', 'Present/Past/Future', 'Articles & Prepositions'] },
      { id: 'sva', name: 'Subject-Verb Agreement', subtopics: ['Neither/Nor', 'Collective Nouns'] },
      { id: 'synonyms-antonyms', name: 'Synonyms & Antonyms', subtopics: ['Root Words', 'Contextual Meaning'] },
      { id: 'idioms', name: 'Idioms & Phrases', subtopics: ['Common Business & Exam Idioms'] },
      { id: 'one-word', name: 'One Word Substitution', subtopics: ['Single-Word Replacements'] },
      { id: 'error-spotting', name: 'Error Spotting', subtopics: ['Modifiers', 'Parallelism', 'Pronouns'] },
      { id: 'sentence-correction', name: 'Sentence Correction', subtopics: ['Conciseness', 'Active/Passive Voice'] },
      { id: 'para-jumbles', name: 'Para Jumbles', subtopics: ['Opening/Closing Links', 'Pronoun Antecedents'] },
      { id: 'reading-comp', name: 'Reading Comprehension', subtopics: ['Main Idea', 'Inference', 'Tone'] },
      { id: 'cloze-test', name: 'Cloze Test', subtopics: ['Contextual Fill-in-the-Blanks'] },
      { id: 'speech', name: 'Direct & Indirect Speech', subtopics: ['Reporting Verbs & Tense Shifts'] },
      { id: 'critical-reasoning', name: 'Critical Reasoning', subtopics: ['Strengthen / Weaken', 'Assumptions'] },
    ],
  },
  {
    id: 'di',
    name: 'Data Interpretation',
    shortName: 'Data Interpretation',
    description: 'Tables, bar/line/pie charts, caselets, and rapid percentage comparisons.',
    topics: [
      { id: 'table-di', name: 'Table-Based Interpretation', subtopics: ['Totals, Averages & Growth %'] },
      { id: 'bar-line-di', name: 'Bar & Line Graphs', subtopics: ['Trend Analysis', 'Year-on-Year Change'] },
      { id: 'pie-di', name: 'Pie Charts', subtopics: ['Degree-to-Percentage Conversion'] },
      { id: 'caselet-di', name: 'Caselet Interpretation', subtopics: ['Paragraph-to-Table Extraction'] },
      { id: 'missing-di', name: 'Missing Data Interpretation', subtopics: ['Back-Calculation from Totals'] },
    ],
  },
  {
    id: 'non-verbal',
    name: 'Non-Verbal & Abstract Reasoning',
    shortName: 'Non-Verbal',
    description: 'Visual patterns, mirror/water images, paper folding, cubes, and spatial logic.',
    topics: [
      { id: 'figure-series', name: 'Figure Series & Rotation', subtopics: ['Clockwise/Anticlockwise Steps'] },
      { id: 'mirror-water', name: 'Mirror & Water Images', subtopics: ['Horizontal & Vertical Reflections'] },
      { id: 'paper-folding', name: 'Paper Folding & Cutting', subtopics: ['Symmetry Unfolding'] },
      { id: 'cubes-dice', name: 'Cubes & Dice', subtopics: ['Opposite Faces', 'Painted Cube Cuts'] },
      { id: 'counting-figures', name: 'Counting Figures', subtopics: ['Triangles, Squares & Embedded Shapes'] },
    ],
  },
];

export const LESSONS_CATALOG = [
  {
    id: 'lesson-time-work',
    category: 'Quantitative Aptitude',
    topic: 'Time & Work',
    title: 'Time, Work & Efficiency Mastery',
    estimatedMinutes: 8,
    difficulty: 'Easy → Medium',
    videoUrl: 'https://www.youtube.com/embed/KE7tQf9spPg',
    summary:
      'Use the LCM Total Work method instead of fractions to solve combined work, leaving early, and efficiency problems in under 30 seconds.',
    intro:
      'In campus placement tests (TCS, Wipro, Infosys), Time & Work questions test how fast you convert days into daily work rates. Instead of adding fractions like 1/12 + 1/16, assume Total Work = LCM(days).',
    formulas: [
      'Work = Rate × Time',
      'If A finishes in x days, 1 day work = 1/x',
      'Combined days for A & B = (x × y) / (x + y)',
      'M1 × D1 × H1 / W1 = M2 × D2 × H2 / W2',
    ],
    shortcuts: [
      'LCM Method: Pick LCM of all given days as Total Units of Work so every rate is a clean integer.',
      'Efficiency Ratio: Time taken is inversely proportional to efficiency (Ratio 3:2 in efficiency → 2:3 in days).',
    ],
    solvedExample: {
      question:
        'A can finish a job in 12 days and B in 16 days. They work together for 4 days and A leaves. How many more days will B take?',
      steps: [
        'Let Total Work = LCM(12, 16) = 48 units.',
        'A’s rate = 48 / 12 = 4 units/day; B’s rate = 48 / 16 = 3 units/day.',
        'Together in 4 days: 4 × (4 + 3) = 28 units completed.',
        'Remaining work = 48 - 28 = 20 units.',
        'Days for B alone = 20 / 3 = 6.67 days.',
      ],
      altMethod: 'Fraction method: 4 × (1/12 + 1/16) = 7/12 done; 5/12 left; (5/12)/(1/16) = 20/3 = 6.67 days.',
    },
    commonMistakes: [
      'Forgetting to subtract the work already done before dividing by B’s rate.',
      'Confusing "total days" with "more days required after A leaves".',
    ],
    tryThis: {
      prompt: 'A does a job in 10 days and B in 15 days. Working together, how many days will they take?',
      options: ['5 days', '6 days', '7.5 days', '8 days'],
      correctIndex: 1,
      explanation: 'LCM(10, 15) = 30 units. Rates: 3 + 2 = 5 units/day. Days = 30 / 5 = 6 days.',
    },
  },
  {
    id: 'lesson-speed-trains',
    category: 'Quantitative Aptitude',
    topic: 'Speed, Time & Distance',
    title: 'Relative Speed & Train Crossing',
    estimatedMinutes: 7,
    difficulty: 'Easy',
    videoUrl: 'https://www.youtube.com/embed/79tN2f7N1bE',
    summary:
      'Master km/h ↔ m/s conversions (5/18 and 18/5) and relative speed rules for trains crossing poles, platforms, and other trains.',
    intro:
      'Almost every placement drive includes a train or relative speed question. The #1 rule is unit consistency: always convert km/h to m/s when lengths are in meters and times are in seconds.',
    formulas: [
      'km/h × (5/18) = m/s',
      'm/s × (18/5) = km/h',
      'Pole/Person crossing distance = Length of train',
      'Platform/Bridge crossing distance = Length of train + Length of platform',
      'Relative speed: Opposite direction = S1 + S2; Same direction = |S1 - S2|',
    ],
    shortcuts: [
      '18 km/h = 5 m/s, 36 km/h = 10 m/s, 54 km/h = 15 m/s, 72 km/h = 20 m/s.',
      'Average speed for equal distances at speeds a & b = 2ab / (a + b).',
    ],
    solvedExample: {
      question: 'A 240 m train crosses a pole in 24 s. How long will it take to cross a 650 m platform?',
      steps: [
        'Speed = 240 / 24 = 10 m/s.',
        'Total distance for platform = 240 + 650 = 890 m.',
        'Time = 890 / 10 = 89 seconds.',
      ],
      altMethod: 'Extra 650 m takes 650 / 10 = 65 s. Total = 24 + 65 = 89 seconds.',
    },
    commonMistakes: [
      'Adding 650 m without adding the train’s own 240 m length.',
      'Multiplying by 18/5 instead of 5/18 when converting km/h to m/s.',
    ],
    tryThis: {
      prompt: 'Convert 72 km/h into m/s:',
      options: ['15 m/s', '18 m/s', '20 m/s', '24 m/s'],
      correctIndex: 2,
      explanation: '72 × (5/18) = 4 × 5 = 20 m/s.',
    },
  },
  {
    id: 'lesson-percentages',
    category: 'Quantitative Aptitude',
    topic: 'Percentages & Profit/Loss',
    title: 'Percentages, Successive Change & Profit/Loss',
    estimatedMinutes: 9,
    difficulty: 'Easy → Medium',
    videoUrl: '',
    summary:
      'Use fraction equivalents (12.5% = 1/8, 16.67% = 1/6) and the a + b + ab/100 formula to solve markup-discount and profit-loss questions effortlessly.',
    intro:
      'Percentages power Profit & Loss, Compound Interest, and Data Interpretation. Memorizing fraction equivalents turns long decimal multiplications into instant mental division.',
    formulas: [
      'Successive % change = a + b + (ab / 100)',
      'Profit % = ((SP - CP) / CP) × 100',
      'Discount % = ((MP - SP) / MP) × 100',
      'Markup + Discount net % = m - d - (m × d / 100)',
    ],
    shortcuts: [
      'If price rises by 25% (1/4), reduce consumption by 1/(4+1) = 1/5 = 20% to keep expenditure constant.',
      'When two items are sold at the same SP, one at +x% and one at -x%, there is always a net loss of (x² / 100)%.',
    ],
    solvedExample: {
      question: 'A shopkeeper marks goods 25% above CP and gives 12% discount. Find net profit %.',
      steps: [
        'Use a + b + ab/100 with a = +25, b = -12.',
        'Net % = 25 - 12 + (25 × -12)/100 = 13 - 3 = +10% profit.',
      ],
      altMethod: 'Assume CP = 100 → MP = 125 → SP = 125 × 0.88 = 110 → 10% profit.',
    },
    commonMistakes: [
      'Calculating discount on Cost Price instead of Marked Price.',
      'Assuming +20% followed by -20% gives 0% change (it actually gives -4%).',
    ],
    tryThis: {
      prompt: 'A price increases by 20% and then decreases by 20%. What is the net change?',
      options: ['0% change', '4% increase', '4% decrease', '2% decrease'],
      correctIndex: 2,
      explanation: '+20 - 20 - (20×20)/100 = -4% (4% decrease).',
    },
  },
  {
    id: 'lesson-syllogisms',
    category: 'Logical Reasoning',
    topic: 'Syllogisms & Blood Relations',
    title: 'Syllogisms & Family Trees',
    estimatedMinutes: 7,
    difficulty: 'Medium',
    videoUrl: '',
    summary:
      'Draw minimal Venn diagrams for "All", "Some", and "No" statements, and test possibility cases without falling for converse traps.',
    intro:
      'Syllogisms test pure deductive validity—never use real-world knowledge; trust only what the given statements force to be true in every possible diagram.',
    formulas: [
      'All A are B ⇒ Some A are B & Some B are A (NOT "All B are A")',
      'No A is B ⇒ No B is A',
      'Either-Or pair: Complementary pair (Some + No, or All + Some Not) with same subject & predicate when both are individually false.',
    ],
    shortcuts: [
      'If a conclusion is false in even ONE valid Venn diagram, it does NOT definitely follow.',
      'For Blood Relations, draw + for male, - for female, = for marriage, and vertical lines for parent → child.',
    ],
    solvedExample: {
      question: 'Statements: All coders are logical. Some logical are writers. Conclusion: Some coders are writers.',
      steps: [
        'Coders circle sits inside Logical circle.',
        'Writers overlaps Logical, but does not have to touch Coders.',
        'Since a valid diagram exists with no overlap between Coders and Writers, the conclusion does NOT follow.',
      ],
      altMethod: 'Check if "Some coders are writers" is a possibility: yes as a possibility, no as a definite conclusion.',
    },
    commonMistakes: [
      'Assuming "Some A are B" implies "Some A are not B".',
      'Assuming "All A are B" means "All B are A".',
    ],
    tryThis: {
      prompt: 'Pointing to a photo, a woman says: "He is the only son of my grandfather\'s only son." Who is he?',
      options: ['Cousin', 'Brother', 'Father', 'Uncle'],
      correctIndex: 1,
      explanation: 'Grandfather\'s only son = her father. Her father\'s only son = her brother.',
    },
  },
  {
    id: 'lesson-verbal-grammar',
    category: 'Verbal Ability & English',
    topic: 'Sentence Correction & Vocabulary',
    title: 'Subject-Verb Agreement & High-Yield Grammar',
    estimatedMinutes: 6,
    difficulty: 'Easy → Medium',
    videoUrl: '',
    summary:
      'Spot grammar errors fast by checking the core subject-verb pair, neither/nor proximity rules, and parallel structure.',
    intro:
      'Verbal sections in TCS, Accenture, and Infosys heavily reward knowing 6 core grammar rules—especially Subject-Verb Agreement and tense consistency.',
    formulas: [
      'Neither A nor B / Either A or B → Verb agrees with B (the nearer subject).',
      'A as well as B / A along with B → Verb agrees with A (the first subject).',
      'Each / Every / Everyone / Neither of → Always takes a singular verb.',
    ],
    shortcuts: [
      'Cross out prepositional phrases ("of the students", "in the office") to isolate the true subject.',
      'Check if items in a list share the same grammatical form (Parallelism).',
    ],
    solvedExample: {
      question: 'Spot the correct form: "Neither the manager nor the employees (was/were) informed."',
      steps: [
        'With "neither...nor", look at the subject closest to the verb: "employees" (plural).',
        'Therefore, use the plural verb "were".',
      ],
      altMethod: 'Flip test: "the employees were informed" sounds natural and grammatically sound.',
    },
    commonMistakes: [
      'Matching the verb to "manager" instead of "employees".',
      'Using plural verbs after "Each of the boys".',
    ],
    tryThis: {
      prompt: 'Choose the correct verb: "Each of the candidates ____ required to carry an ID."',
      options: ['are', 'were', 'is', 'have'],
      correctIndex: 2,
      explanation: '"Each" is always singular, so "is" is correct.',
    },
  },
  {
    id: 'lesson-di-charts',
    category: 'Data Interpretation',
    topic: 'Tables, Pie & Bar Charts',
    title: 'Rapid Percentage & Pie-Chart Interpretation',
    estimatedMinutes: 7,
    difficulty: 'Medium',
    videoUrl: '',
    summary:
      'Calculate percentage growth, ratios, and pie-chart angles (1% = 3.6°) using smart approximation instead of exact long division.',
    intro:
      'Data Interpretation sets give 4–5 questions from a single table or chart. Rounding numbers to 3 significant figures lets you pick the exact option 3x faster.',
    formulas: [
      '% Change = ((New - Old) / Old) × 100',
      'Pie Chart: 100% = 360° ⇒ 1% = 3.6° and 10% = 36°',
      'Percentage Points vs % Growth: 20% to 25% is +5 percentage points, but +25% relative growth!',
    ],
    shortcuts: [
      'Find 10% (move decimal 1 left) and 1% (move decimal 2 left) to estimate any percentage mentally.',
      'Compare fractions a/b vs c/d by cross-multiplying a×d vs c×b.',
    ],
    solvedExample: {
      question: 'A company’s revenue grew from ₹400 Cr to ₹520 Cr. Find the percentage growth.',
      steps: [
        'Increase = 520 - 400 = 120 Cr.',
        'Growth % = (120 / 400) × 100 = 30%.',
      ],
      altMethod: '10% of 400 = 40; 120 = 3 × 40 = 30%.',
    },
    commonMistakes: [
      'Dividing by the new value instead of the base (old) value.',
      'Confusing degrees (°) with percentages (%) in pie charts.',
    ],
    tryThis: {
      prompt: 'In a pie chart, a sector represents 25% of total sales. What is its central angle?',
      options: ['45°', '72°', '90°', '108°'],
      correctIndex: 2,
      explanation: '25% of 360° = 90° (or 25 × 3.6° = 90°).',
    },
  },
  {
    id: 'lesson-non-verbal',
    category: 'Non-Verbal & Abstract Reasoning',
    topic: 'Mirror Images, Cubes & Spatial Logic',
    title: 'Mirror/Water Images & Painted Cubes',
    estimatedMinutes: 6,
    difficulty: 'Easy → Medium',
    videoUrl: '',
    summary:
      'Use opposite-face elimination for dice/cubes and left-right vs top-bottom flip rules for mirror and water images.',
    intro:
      'Non-verbal reasoning appears heavily in Accenture, Capgemini, and Cognizant cognitive games. You rarely need to visualize the whole shape—track just one corner or arrow!',
    formulas: [
      'Mirror Image: Left ↔ Right flips; Top & Bottom stay unchanged.',
      'Water Image: Top ↔ Bottom flips; Left & Right stay unchanged.',
      'Cube cut into n×n×n smaller cubes: 3-face painted = 8 (corners); 2-face = 12(n-2); 1-face = 6(n-2)²; 0-face = (n-2)³.',
    ],
    shortcuts: [
      'In dice problems, two faces adjacent to the same face cannot be opposite to it—eliminate 3 options in seconds.',
    ],
    solvedExample: {
      question: 'A painted cube is cut into 27 equal smaller cubes (3×3×3). How many have 0 faces painted?',
      steps: [
        'Here n = 3.',
        '0-face painted = (n - 2)³ = (3 - 2)³ = 1³ = 1 cube (the center cube).',
      ],
      altMethod: 'Total 27 - (8 corners + 12 edges + 6 centers) = 27 - 26 = 1.',
    },
    commonMistakes: [
      'Confusing mirror image (left-right flip) with water image (top-bottom flip).',
    ],
    tryThis: {
      prompt: 'For a 4×4×4 painted cube, how many smaller cubes have 3 faces painted?',
      options: ['4', '8', '12', '24'],
      correctIndex: 1,
      explanation: 'Every cube has 8 corners, so 3-face painted cubes is always 8 (for n ≥ 2).',
    },
  },
];

export const FORMULA_LIBRARY = [
  {
    id: 'f-pct-frac',
    topic: 'Percentages',
    title: 'Percentage ↔ Fraction Equivalents',
    items: [
      '50% = 1/2   |   33.33% = 1/3   |   25% = 1/4   |   20% = 1/5',
      '16.67% = 1/6 |   14.28% = 1/7   |   12.5% = 1/8 |   11.11% = 1/9',
      '10% = 1/10  |   9.09% = 1/11   |   8.33% = 1/12 |   6.25% = 1/16',
    ],
  },
  {
    id: 'f-algebra',
    topic: 'Algebra & Number System',
    title: 'Essential Algebraic Identities',
    items: [
      '(a + b)² = a² + 2ab + b²   |   (a - b)² = a² - 2ab + b²',
      'a² - b² = (a + b)(a - b)',
      '(a + b)³ = a³ + b³ + 3ab(a + b)',
      'a³ + b³ = (a + b)(a² - ab + b²)   |   a³ - b³ = (a - b)(a² + ab + b²)',
      'HCF(a, b) × LCM(a, b) = a × b',
    ],
  },
  {
    id: 'f-divisibility',
    topic: 'Number System',
    title: 'Divisibility Rules (Quick Check)',
    items: [
      'By 3 or 9: Sum of digits is divisible by 3 or 9.',
      'By 4: Last 2 digits divisible by 4.   |   By 8: Last 3 digits divisible by 8.',
      'By 11: |(Sum of odd-place digits) - (Sum of even-place digits)| is 0 or multiple of 11.',
      'Prime check for N: Test divisibility by primes ≤ √N.',
    ],
  },
  {
    id: 'f-squares-cubes',
    topic: 'Mental Math',
    title: 'Key Squares, Cubes & Multiplication Tricks',
    items: [
      'Squares 11–20: 121, 144, 169, 196, 225, 256, 289, 324, 361, 400',
      'Squares 21–25: 441, 484, 529, 576, 625',
      'Cubes 1–10: 1, 8, 27, 64, 125, 216, 343, 512, 729, 1000',
      'Square ending in 5 (e.g. 65²): 6×(6+1) = 42, append 25 → 4225',
    ],
  },
  {
    id: 'f-interest',
    topic: 'Simple & Compound Interest',
    title: 'SI, CI & 2-Year Difference',
    items: [
      'SI = (P × R × T) / 100',
      'CI Amount = P × (1 + R/100)ⁿ',
      '2-Year (CI - SI) = P × (R / 100)²',
      'Rule of 72 (Doubling Time) ≈ 72 / R years',
    ],
  },
  {
    id: 'f-mensuration',
    topic: 'Mensuration & Geometry',
    title: 'Area, Volume & Clocks',
    items: [
      'Circle: Area = πr², Circumference = 2πr',
      'Cylinder: Volume = πr²h, Curved Surface = 2πrh',
      'Cone: Volume = (1/3)πr²h   |   Sphere: Volume = (4/3)πr³',
      'Clock Angle = |30H - 5.5M| degrees',
    ],
  },
];

export const COMPANY_GUIDES = [
  {
    id: 'tcs',
    name: 'TCS NQT',
    pattern: 'Foundation (Numerical + Verbal + Reasoning) + Advanced Quant/Coding',
    duration: '75–90 mins',
    marking: '+1 / 0 or +1 / -0.25 (practice)',
    focusTopics: ['Time & Work', 'Percentages', 'Number System', 'Data Interpretation', 'Reading Comprehension'],
    rounds: ['1. Cognitive NQT', '2. Technical Interview', '3. Managerial & HR'],
  },
  {
    id: 'infosys',
    name: 'Infosys',
    pattern: 'Reasoning Ability + Mathematical Ability + Verbal + Pseudocode + Puzzle',
    duration: '100 mins',
    marking: 'No negative marking in standard round',
    focusTopics: ['Cryptarithmetic', 'Syllogisms', 'Data Sufficiency', 'Puzzles', 'Sentence Correction'],
    rounds: ['1. Online Assessment', '2. Technical + HR Interview'],
  },
  {
    id: 'wipro',
    name: 'Wipro Elite NLTH',
    pattern: 'Aptitude (Quant + Logical + Verbal) + Essay Writing + Coding',
    duration: '128 mins',
    marking: 'Sectional cutoffs apply',
    focusTopics: ['Profit & Loss', 'Speed & Trains', 'Blood Relations', 'Error Spotting'],
    rounds: ['1. Online Assessment', '2. Business Discussion / HR'],
  },
  {
    id: 'accenture',
    name: 'Accenture',
    pattern: 'Cognitive & Technical Assessment + Gamified / Abstract Reasoning',
    duration: '90 mins',
    marking: 'Adaptive / Sectional',
    focusTopics: ['Abstract Reasoning', 'Critical Reasoning', 'Flowcharts', 'Verbal Ability'],
    rounds: ['1. Cognitive + Technical', '2. Coding', '3. Communication & Interview'],
  },
  {
    id: 'cognizant',
    name: 'Cognizant GenC',
    pattern: 'Quantitative + Logical + Verbal + Automata / Coding',
    duration: '80 mins',
    marking: 'Adaptive',
    focusTopics: ['Averages', 'Ratios', 'Seating Arrangements', 'Para Jumbles'],
    rounds: ['1. GenC Aptitude', '2. Technical + HR Interview'],
  },
  {
    id: 'capgemini',
    name: 'Capgemini',
    pattern: 'Technical MCQ + English Communication + Game-Based Aptitude',
    duration: '75 mins',
    marking: 'Elimination per stage',
    focusTopics: ['Gamified Spatial Logic', 'Grammar & Vocabulary', 'Deductive Logic'],
    rounds: ['1. Technical & English', '2. Game-Based Aptitude', '3. Coding & Interview'],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How is AptitudeX different from a regular quiz site?',
    a: 'AptitudeX follows the full Learn → Practice → Test → Improve cycle: concept lessons, interactive formula simulators, untimed practice with instant feedback, +1.0/-0.25 CBT mock tests, and an auto-updating Mistakes & Revision queue.',
  },
  {
    q: 'Can guests browse topics and try practice questions before signing up?',
    a: 'Yes! Guests can explore the Practice Tracks, read lessons & formulas in Learn Hub, and try Quick Practice. Signing in unlocks saved progress, daily streaks, bookmarks, and full mock analytics.',
  },
  {
    q: 'How does the daily streak work?',
    a: 'Completing at least one practice set or mock exam on consecutive calendar days increments your streak. Missing a full day resets the active streak to 0 until your next session (unless you use a Streak Freeze token).',
  },
  {
    q: 'How does the Mistakes Queue clear items?',
    a: 'Any question answered incorrectly in Practice or Mock Tests is added to your Mistakes Queue. It stays there until you re-attempt it and get it right.',
  },
];

export const LEGAL_DOCS = {
  privacy: {
    title: 'Privacy Policy',
    body: 'AptitudeX stores your account profile, practice attempts, bookmarks, and lesson progress solely to personalize your learning analytics and streaks. We never sell student data to third parties.',
  },
  terms: {
    title: 'Terms of Use',
    body: 'All study materials, formulas, and mock tests on AptitudeX are provided for educational and campus placement preparation. Automated scraping or redistribution of the question bank is prohibited.',
  },
  cookies: {
    title: 'Cookie & Storage Policy',
    body: 'AptitudeX uses browser localStorage and session tokens to preserve your sign-in session, theme preference, active test timer resilience, and offline fallback data.',
  },
  disclaimer: {
    title: 'Content & Exam Disclaimer',
    body: 'Company-calibrated mock tests (TCS, Infosys, Wipro, Accenture, Amazon) are modeled after publicly known exam patterns for practice purposes and are not officially affiliated with those companies.',
  },
  accessibility: {
    title: 'Accessibility Statement (WCAG 2.1 AA Target)',
    body: 'AptitudeX supports full keyboard navigation, visible focus outlines, adjustable text size, high-contrast mode, reduced-motion mode, dyslexia-friendly spacing, and mobile-friendly touch targets. Use the Accessibility button in the footer to customize your reading experience.',
  },
  integrity: {
    title: 'Anti-Cheating & Proctoring Policy',
    body: 'Standard practice sessions remain unproctored. Timed mock exams may log tab-switches locally to help learners simulate strict exam discipline. Formal institutional tests require explicit consent prior to any enhanced monitoring.',
  },
  copyright: {
    title: 'Copyright & Content Usage Policy',
    body: 'Original explanations, shortcut sheets, and interactive simulators belong to AptitudeX / KauraHub. Learners may download printable sheets for personal non-commercial exam preparation.',
  },
  moderation: {
    title: 'Community Moderation Policy',
    body: 'Doubt discussions and comments must stay respectful and focused on aptitude learning. Spam, abusive content, or leaked proprietary exam papers are removed by administrators.',
  },
  grievance: {
    title: 'Grievance Officer & Data Requests',
    body: 'For privacy inquiries, data export/deletion requests, copyright notices, or platform grievances, contact Karthik D at +91 8660954976 or support@kaurahub.com (Bengaluru, Karnataka, India). Requests are acknowledged within 48 hours.',
  },
};
