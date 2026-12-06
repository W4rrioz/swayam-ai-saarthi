import type { SkillAssessment } from '../types/app';

export const ASSESSMENT_PASS_PERCENT = 60;

export const SKILL_ASSESSMENTS: SkillAssessment[] = [
  {
    id: 'assess-python-programming',
    slug: 'python',
    title: 'Python Programming Fundamentals',
    category: 'Programming',
    durationMinutes: 10,
    description:
      'Test your grasp of Python variables, collections, loops, functions, and file/error handling. Wrong answers are saved to your Mistakes Notebook.',
    questions: [
      {
        id: 'py-q1',
        question: 'What is the output of `len({1, 2, 2, 3, 3})` in Python?',
        options: ['5', '3', '2', 'TypeError'],
        correctIndex: 1,
        explanation:
          'A Python set stores only unique elements, so `{1, 2, 2, 3, 3}` becomes `{1, 2, 3}`, whose length is 3.',
      },
      {
        id: 'py-q2',
        question: 'Which statement safely opens a CSV file and ensures it closes automatically even if an error occurs?',
        options: [
          'f = open("data.csv")',
          'with open("data.csv", "r") as f:',
          'try open("data.csv"):',
          'import close("data.csv")',
        ],
        correctIndex: 1,
        explanation:
          'The `with` context manager automatically closes the file when the block exits, even if an exception is raised.',
      },
      {
        id: 'py-q3',
        question: 'What does `nums[1:4]` return when `nums = [10, 20, 30, 40, 50]`?',
        options: ['[10, 20, 30, 40]', '[20, 30, 40]', '[20, 30, 40, 50]', '[10, 20, 30]'],
        correctIndex: 1,
        explanation:
          'Python slicing `start:stop` is inclusive of `start` (index 1 → 20) and exclusive of `stop` (index 4 → 50).',
      },
      {
        id: 'py-q4',
        question: 'What is the difference between a list `[1, 2]` and a tuple `(1, 2)` in Python?',
        options: [
          'Tuples cannot store integers',
          'Lists are mutable; tuples are immutable',
          'Lists are faster to hash as dictionary keys',
          'Tuples cannot be indexed',
        ],
        correctIndex: 1,
        explanation:
          'Lists can be modified after creation (mutable), whereas tuples cannot be altered (immutable).',
      },
      {
        id: 'py-q5',
        question: 'If a function has no `return` statement, what does it return by default?',
        options: ['0', 'False', 'None', 'Empty string ""'],
        correctIndex: 2,
        explanation: 'Every Python function without an explicit `return` value returns `None`.',
      },
      {
        id: 'py-q6',
        question: 'Which keyword catches an exception raised inside a `try` block?',
        options: ['catch', 'except', 'error', 'handle'],
        correctIndex: 1,
        explanation: 'Python uses `try ... except` (not `catch`) to handle runtime exceptions.',
      },
    ],
  },
  {
    id: 'assess-prompt-engineering',
    slug: 'prompt-engineering',
    title: 'Prompt Engineering & Generative AI',
    category: 'Artificial Intelligence',
    durationMinutes: 8,
    description:
      'Evaluate your skills in structured prompting, few-shot examples, RAG grounding, and hallucination checks.',
    questions: [
      {
        id: 'pe-q1',
        question: 'What does "few-shot prompting" mean when working with an LLM?',
        options: [
          'Asking the model to keep its reply under 10 words',
          'Including 2–5 input/output examples inside the prompt to demonstrate the desired format',
          'Running the prompt three times and picking the shortest',
          'Training the model weights from scratch',
        ],
        correctIndex: 1,
        explanation:
          'Few-shot prompting provides concrete examples in the prompt so the model mirrors the structure, tone, and logic.',
      },
      {
        id: 'pe-q2',
        question: 'Why is Retrieval-Augmented Generation (RAG) used for domain-specific assistants?',
        options: [
          'To make the model ignore user questions',
          'To ground answers in retrieved, up-to-date documents and reduce made-up facts',
          'To remove the context window limit completely',
          'To eliminate the need for an API key',
        ],
        correctIndex: 1,
        explanation:
          'RAG fetches relevant passages from trusted documents and injects them into the prompt so the model answers from evidence.',
      },
      {
        id: 'pe-q3',
        question: 'Which instruction best reduces ambiguous or inconsistent JSON output from an LLM?',
        options: [
          'Please try to respond nicely',
          'Return valid JSON matching this exact schema and no extra commentary',
          'Write as much detail as possible',
          'Use creative synonyms for keys',
        ],
        correctIndex: 1,
        explanation:
          'Specifying an explicit schema and forbidding prose outside JSON makes downstream parsing reliable.',
      },
      {
        id: 'pe-q4',
        question: 'What happens when a prompt exceeds the model’s context window?',
        options: [
          'The model automatically downloads more RAM',
          'Earlier tokens are truncated or the API rejects the request',
          'Token cost drops to zero',
          'The model switches to offline mode',
        ],
        correctIndex: 1,
        explanation:
          'A context window is a hard token limit for input + output; exceeding it causes truncation or an API error.',
      },
      {
        id: 'pe-q5',
        question: 'When evaluating prompt changes for a student tutor, what is the most reliable check?',
        options: [
          'Testing on one lucky question',
          'Running the updated prompt against a fixed test set with clear scoring criteria',
          'Making the prompt longer regardless of accuracy',
          'Increasing temperature to maximum',
        ],
        correctIndex: 1,
        explanation:
          'A fixed evaluation suite prevents regressions and shows objectively whether prompt edits improved accuracy.',
      },
      {
        id: 'pe-q6',
        question: 'Lowering the sampling `temperature` (e.g., from 1.0 to 0.2) generally makes responses:',
        options: [
          'More deterministic and focused',
          'More random and poetic',
          'Unable to follow instructions',
          'Always shorter than 5 words',
        ],
        correctIndex: 0,
        explanation:
          'Lower temperature sharpens token probabilities toward the highest-confidence answers, ideal for factual or structured tasks.',
      },
    ],
  },
  {
    id: 'assess-javascript-web',
    slug: 'javascript',
    title: 'JavaScript & Modern Web Basics',
    category: 'Programming',
    durationMinutes: 10,
    description:
      'Check your command of ES6+ syntax, DOM events, promises, async/await, and array transformations.',
    questions: [
      {
        id: 'js-q1',
        question: 'What does `Array.prototype.filter()` return?',
        options: [
          'Only the first matching element',
          'A new array containing elements that pass the test function',
          'A boolean indicating if any item matched',
          'The modified original array with items deleted in place',
        ],
        correctIndex: 1,
        explanation:
          '`filter()` does not mutate the original array; it returns a new array of all elements for which the callback returns truthy.',
      },
      {
        id: 'js-q2',
        question: 'Why should you use `===` instead of `==` in JavaScript?',
        options: [
          '`===` compares both value and type without implicit coercion',
          '`===` is only for numbers',
          '`==` throws a syntax error in browsers',
          '`===` converts strings to booleans first',
        ],
        correctIndex: 0,
        explanation:
          'Strict equality (`===`) avoids surprising coercions such as `0 == ""` or `"5" == 5` evaluating to `true`.',
      },
      {
        id: 'js-q3',
        question: 'Inside an `async` function, what does `await fetch(url)` pause?',
        options: [
          'The entire browser tab UI',
          'Execution of that async function until the Promise settles',
          'All network requests on the computer',
          'Only `console.log` statements',
        ],
        correctIndex: 1,
        explanation:
          '`await` suspends only the enclosing `async` function while the event loop keeps the UI responsive.',
      },
      {
        id: 'js-q4',
        question: 'Which method converts a JSON string received from `localStorage` back into a JavaScript object?',
        options: ['JSON.stringify()', 'JSON.parse()', 'Object.fromJSON()', 'String.toObject()'],
        correctIndex: 1,
        explanation: '`JSON.stringify()` serialises to a string; `JSON.parse()` parses a JSON string into a JS value.',
      },
      {
        id: 'js-q5',
        question: 'What is event bubbling in the DOM?',
        options: [
          'An event fires first on the target element and then propagates upward to ancestor elements',
          'CSS animations repeating infinitely',
          'Deleting an element automatically',
          'Loading scripts before HTML',
        ],
        correctIndex: 0,
        explanation:
          'After firing on the innermost target, most DOM events bubble up through parent elements unless `stopPropagation()` is called.',
      },
      {
        id: 'js-q6',
        question: 'What does `const` guarantee in JavaScript?',
        options: [
          'Objects assigned to it can never have properties changed',
          'The variable binding cannot be reassigned',
          'The variable is global',
          'The value is stored on disk',
        ],
        correctIndex: 1,
        explanation:
          '`const` prevents reassigning the variable identifier, though properties inside a `const` object or array can still be mutated.',
      },
    ],
  },
  {
    id: 'assess-uiux-figma',
    slug: 'figma',
    title: 'UI/UX Design & Figma Essentials',
    category: 'Design',
    durationMinutes: 8,
    description:
      'Assess practical interface design judgment: visual hierarchy, auto-layout, accessibility contrast, and mobile ergonomics.',
    questions: [
      {
        id: 'ux-q1',
        question: 'What is the main advantage of using Auto Layout in Figma?',
        options: [
          'It automatically writes backend SQL queries',
          'Frames resize and reflow cleanly when text or child elements change',
          'It converts PNGs into 3D models',
          'It disables responsive design',
        ],
        correctIndex: 1,
        explanation:
          'Auto Layout keeps padding, spacing, and alignment consistent as button labels or card contents grow or translate into other languages.',
      },
      {
        id: 'ux-q2',
        question: 'What is the recommended minimum touch target size for mobile buttons so thumbs can tap comfortably?',
        options: ['16 × 16 px', '24 × 24 px', '44 × 44 px', '120 × 120 px'],
        correctIndex: 2,
        explanation:
          'WCAG / mobile ergonomics guidelines recommend at least 44 × 44 CSS px touch targets to avoid mis-taps.',
      },
      {
        id: 'ux-q3',
        question: 'Under WCAG AA, what minimum colour contrast ratio is required for normal body text?',
        options: ['1.5 : 1', '3.0 : 1', '4.5 : 1', '10 : 1'],
        correctIndex: 2,
        explanation:
          'WCAG 2.1 Level AA requires at least a 4.5:1 contrast ratio for normal text (and 3:1 for large text).',
      },
      {
        id: 'ux-q4',
        question: 'Why use Components and Variants instead of copying and pasting frames?',
        options: [
          'Updating the main component propagates fixes across every screen consistently',
          'Components take up more file memory without benefit',
          'Variants hide layers from developers',
          'Copy-paste automatically links styles',
        ],
        correctIndex: 0,
        explanation:
          'Design systems rely on reusable components and state variants (default, hover, disabled) so changes stay consistent.',
      },
      {
        id: 'ux-q5',
        question: 'Which practice helps a form remain accessible to screen-reader and keyboard users?',
        options: [
          'Using placeholder text alone with no visible label',
          'Associating a clear `<label>` with every input and showing focus rings',
          'Relying only on red border colour with no error text',
          'Disabling Tab navigation',
        ],
        correctIndex: 1,
        explanation:
          'Visible labels, clear error messages, and visible keyboard focus states ensure everyone can understand and navigate forms.',
      },
      {
        id: 'ux-q6',
        question: 'Before jumping to high-fidelity colours, why create a low-fidelity wireframe?',
        options: [
          'To validate information architecture and user flow before spending hours polishing visuals',
          'Because Figma does not support colour in new files',
          'To hide navigation menus',
          'To increase print cost',
        ],
        correctIndex: 0,
        explanation:
          'Wireframes let you test layout, hierarchy, and task flow cheaply before committing to visual styling.',
      },
    ],
  },
  {
    id: 'assess-data-analytics',
    slug: 'data-analytics',
    title: 'Data Analytics: Excel & SQL',
    category: 'Business',
    durationMinutes: 10,
    description:
      'Verify your skills in spreadsheet lookups, pivot summaries, SQL filtering/aggregation, and clean reporting.',
    questions: [
      {
        id: 'da-q1',
        question: 'In Excel, what does `=SUMIFS(C2:C50, A2:A50, "Pune", B2:B50, ">1000")` calculate?',
        options: [
          'Counts rows containing Pune',
          'Sums C2:C50 only for rows where column A is "Pune" AND column B is greater than 1000',
          'Averages all numbers in column C',
          'Finds the maximum value in Pune',
        ],
        correctIndex: 1,
        explanation:
          '`SUMIFS` sums a target range across rows that satisfy all specified criteria simultaneously.',
      },
      {
        id: 'da-q2',
        question: 'In SQL, which clause filters grouped rows AFTER `GROUP BY` has been applied?',
        options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
        correctIndex: 1,
        explanation:
          '`WHERE` filters individual rows before grouping; `HAVING` filters groups created by `GROUP BY` (e.g., `HAVING COUNT(*) > 5`).',
      },
      {
        id: 'da-q3',
        question: 'What does an `INNER JOIN` between `orders` and `customers` return?',
        options: [
          'Only rows that have matching keys in both tables',
          'All rows from `orders` even without a customer',
          'Every possible pair of rows (Cartesian product)',
          'Only unmatched rows',
        ],
        correctIndex: 0,
        explanation:
          '`INNER JOIN` keeps only records where the join condition matches in both tables.',
      },
      {
        id: 'da-q4',
        question: 'Why should you avoid mixing text like `"₹1,200"` with numbers in a spreadsheet column meant for calculations?',
        options: [
          'Text values break `SUM`/`AVERAGE` or require cleaning before arithmetic; use numeric values with currency formatting',
          'Excel deletes rows with ₹ symbols',
          'Spreadsheets cannot display ₹',
          'Pivot tables only work on text',
        ],
        correctIndex: 0,
        explanation:
          'Storing clean numbers and applying currency display formatting preserves accurate calculations and sorting.',
      },
      {
        id: 'da-q5',
        question: 'Which SQL query returns the top 5 highest-priced products?',
        options: [
          'SELECT * FROM products ORDER BY price DESC LIMIT 5;',
          'SELECT * FROM products ORDER BY price ASC LIMIT 5;',
          'SELECT TOP 5 WHERE price;',
          'GROUP BY price LIMIT 5;',
        ],
        correctIndex: 0,
        explanation: '`ORDER BY price DESC` puts highest prices first, and `LIMIT 5` returns the top five.',
      },
      {
        id: 'da-q6',
        question: 'Before building a dashboard, why check for duplicate IDs and missing (`NULL`) values?',
        options: [
          'Duplicates inflate totals and missing values skew averages if left uncleaned',
          'Charts only render odd numbers',
          'SQL cannot sort tables with more than 10 rows',
          'Cleaning data removes column names',
        ],
        correctIndex: 0,
        explanation:
          'Data cleaning prevents double-counting and misleading KPI metrics in stakeholder reports.',
      },
    ],
  },
  {
    id: 'assess-digital-marketing',
    slug: 'marketing',
    title: 'Digital Marketing & SEO',
    category: 'Business',
    durationMinutes: 8,
    description:
      'Test practical knowledge of search intent, on-page SEO, conversion funnels, CTR/ROAS metrics, and content planning.',
    questions: [
      {
        id: 'dm-q1',
        question: 'What is the primary goal of on-page SEO (clear title tags, headings, and helpful content)?',
        options: [
          'Stuffing unrelated keywords in white text',
          'Helping search engines and users clearly understand what the page answers',
          'Buying fake backlinks',
          'Hiding the page from mobile users',
        ],
        correctIndex: 1,
        explanation:
          'Search engines reward pages whose titles, headings, and content directly satisfy the searcher’s intent.',
      },
      {
        id: 'dm-q2',
        question: 'An ad gets 2,000 impressions and 60 clicks. What is its Click-Through Rate (CTR)?',
        options: ['0.3%', '3%', '30%', '6%'],
        correctIndex: 1,
        explanation: 'CTR = (Clicks ÷ Impressions) × 100 = (60 ÷ 2,000) × 100 = 3%.',
      },
      {
        id: 'dm-q3',
        question: 'Why track Cost Per Acquisition (CPA) alongside clicks?',
        options: [
          'Clicks alone do not show whether visitors actually completed a signup or purchase profitably',
          'CPA measures website font size',
          'Impressions are always free',
          'Google requires CPA to open a website',
        ],
        correctIndex: 0,
        explanation:
          'High clicks with zero conversions waste budget; CPA measures how much you spend to earn each real outcome.',
      },
      {
        id: 'dm-q4',
        question: 'Which call-to-action works best on a landing page for a local workshop?',
        options: [
          'Submit',
          'Book your free Saturday seat',
          'Click here maybe',
          'Terms and conditions',
        ],
        correctIndex: 1,
        explanation:
          'Specific, benefit-oriented CTAs tell visitors exactly what happens next and boost conversion.',
      },
      {
        id: 'dm-q5',
        question: 'What does UTM tagging on a campaign link help you measure?',
        options: [
          'Which exact channel, campaign, or post drove the traffic and conversions',
          'Page download speed in kilobytes',
          'Battery life of the user’s phone',
          'Domain registration expiry',
        ],
        correctIndex: 0,
        explanation:
          'UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`) attribute visits cleanly in analytics.',
      },
      {
        id: 'dm-q6',
        question: 'If a page loads slowly on 4G mobile connections, what usually happens to bounce rate?',
        options: [
          'Bounce rate rises because visitors leave before the page finishes loading',
          'Bounce rate drops to zero',
          'Users buy twice as much',
          'Images load without bytes',
        ],
        correctIndex: 0,
        explanation:
          'Mobile users abandon slow pages quickly, hurting both conversions and Core Web Vitals rankings.',
      },
    ],
  },
  {
    id: 'assess-financial-literacy',
    slug: 'finance',
    title: 'Financial Literacy, GST & Budgeting',
    category: 'Business',
    durationMinutes: 8,
    description:
      'Check your everyday money skills: compound interest, emergency funds, credit safety, and GST invoice basics.',
    questions: [
      {
        id: 'fn-q1',
        question: 'Why is an emergency fund (3–6 months of essential expenses) built before risky investing?',
        options: [
          'So unexpected medical or job gaps do not force you to sell investments at a loss or take high-interest loans',
          'Because savings accounts pay 40% annual interest',
          'To avoid paying electricity bills',
          'Because banks forbid investing otherwise',
        ],
        correctIndex: 0,
        explanation:
          'Liquid emergency savings protect you from distress borrowing or cashing out long-term investments during a downturn.',
      },
      {
        id: 'fn-q2',
        question: 'What is the real danger of paying only the "minimum due" on a credit card every month?',
        options: [
          'The remaining balance accrues very high interest (often 30–42% p.a.) and compounds quickly',
          'Your card gets upgraded automatically',
          'Interest drops to 0%',
          'Your bank pays the rest as a bonus',
        ],
        correctIndex: 0,
        explanation:
          'Paying only the minimum avoids a late fee, but revolving balances carry steep monthly interest charges.',
      },
      {
        id: 'fn-q3',
        question: 'A freelancer sells design services worth ₹10,000 with 18% GST. What is the GST amount and total invoice?',
        options: [
          'GST ₹180, Total ₹10,180',
          'GST ₹1,800, Total ₹11,800',
          'GST ₹1,800, Total ₹8,200',
          'GST ₹800, Total ₹10,800',
        ],
        correctIndex: 1,
        explanation: '18% of ₹10,000 = ₹1,800. Total invoice = ₹10,000 + ₹1,800 = ₹11,800.',
      },
      {
        id: 'fn-q4',
        question: 'What does diversification mean in investing?',
        options: [
          'Putting all savings into a single hot stock',
          'Spreading money across different asset types/sectors so one setback does not wipe out everything',
          'Sharing your UPI PIN with friends',
          'Withdrawing cash daily',
        ],
        correctIndex: 1,
        explanation:
          'Diversification reduces single-company or single-sector risk by spreading exposure across uncorrelated assets.',
      },
      {
        id: 'fn-q5',
        question: 'Which is a warning sign of a financial scam?',
        options: [
          'Guaranteed 5% per week returns with pressure to pay a registration fee immediately',
          'SEBI-registered mutual fund disclosure documents',
          'Written offer letter from a verified employer with zero fee',
          'Public bank interest rate table',
        ],
        correctIndex: 0,
        explanation:
          'Guaranteed outsized returns paired with urgency and upfront fees are classic Ponzi/advance-fee red flags.',
      },
      {
        id: 'fn-q6',
        question: 'In a monthly budget, the 50/30/20 rule suggests allocating 20% toward:',
        options: ['Impulse shopping', 'Savings, debt repayment, and investments', 'Rent alone', 'Mobile games'],
        correctIndex: 1,
        explanation:
          '50% Needs, 30% Wants, 20% Savings/Investments/Debt payoff is a simple baseline budgeting framework.',
      },
    ],
  },
  {
    id: 'assess-workplace-communication',
    slug: 'communication',
    title: 'Workplace Communication & Problem Solving',
    category: 'Soft Skills',
    durationMinutes: 8,
    description:
      'Practice crisp professional emails, active listening, root-cause thinking, and stakeholder updates.',
    questions: [
      {
        id: 'cm-q1',
        question: 'Which email subject line is clearest when sending a project status update?',
        options: [
          'Hi',
          'Urgent please read!!',
          'Q2 Inventory App: UI ready for review by Friday 4 PM',
          'Question about stuff',
        ],
        correctIndex: 2,
        explanation:
          'A strong subject line states the project, what changed, and any action or deadline needed.',
      },
      {
        id: 'cm-q2',
        question: 'You realise a task will miss its deadline by two days. What is the most professional response?',
        options: [
          'Wait until after the deadline passes and hope nobody notices',
          'Inform your teammate/manager early with the reason and a revised realistic date',
          'Blame another department without context',
          'Turn off notifications',
        ],
        correctIndex: 1,
        explanation:
          'Early, honest communication lets the team adjust plans and builds trust far better than silent delays.',
      },
      {
        id: 'cm-q3',
        question: 'What is the purpose of the "5 Whys" technique in problem solving?',
        options: [
          'To annoy teammates during meetings',
          'To trace past surface symptoms to the underlying root cause',
          'To skip testing fixes',
          'To write longer reports',
        ],
        correctIndex: 1,
        explanation:
          'Asking "why?" iteratively uncovers systemic causes (like a missing checklist) rather than only patching symptoms.',
      },
      {
        id: 'cm-q4',
        question: 'During a client call, what shows effective active listening?',
        options: [
          'Interrupting with your solution before they finish explaining',
          'Summarising their core requirements in your own words and confirming you understood',
          'Checking social media while muted',
          'Saying "yes" to everything without taking notes',
        ],
        correctIndex: 1,
        explanation:
          'Paraphrasing and confirming key points catches misunderstandings immediately before work begins.',
      },
      {
        id: 'cm-q5',
        question: 'When giving constructive feedback to a peer, which approach works best?',
        options: [
          'Focus on specific observable work and impact, not personal labels',
          'Criticise their personality in a group chat',
          'Give vague comments like "this is bad"',
          'Never mention what is working well',
        ],
        correctIndex: 0,
        explanation:
          'Specific, behaviour-based feedback is actionable and respectful.',
      },
      {
        id: 'cm-q6',
        question: 'What makes a meeting productive before it even ends?',
        options: [
          'Agreeing on clear owners and next-step dates in writing',
          'Inviting 25 extra people',
          'Talking without an agenda',
          'Leaving decisions undefined',
        ],
        correctIndex: 0,
        explanation:
          'Clear action items with an owner and due date turn discussion into execution.',
      },
    ],
  },
  {
    id: 'assess-solar-electrical',
    slug: 'solar-electrical',
    title: 'Electrical Safety & Solar Fundamentals',
    category: 'Skilled Trades',
    durationMinutes: 8,
    description:
      'Test core electrical calculations, earthing & PPE safety, and rooftop solar PV installation concepts.',
    questions: [
      {
        id: 'se-q1',
        question: 'Before touching or servicing any circuit breaker or wiring, what is the first safety step?',
        options: [
          'Isolate power at the main switch, lock/tag out, and verify zero voltage with a tested meter',
          'Wear cotton gloves only while power stays ON',
          'Splash water to cool the panel',
          'Assume the switch label is always right without testing',
        ],
        correctIndex: 0,
        explanation:
          'Always isolate, lock/tag out, and test with a working multimeter ("test before touch") before working on conductors.',
      },
      {
        id: 'se-q2',
        question: 'A solar inverter converts which type of electricity into standard household AC?',
        options: [
          'AC to DC',
          'DC from solar panels to AC',
          'Mechanical energy to steam',
          'High voltage AC to static charge',
        ],
        correctIndex: 1,
        explanation:
          'Solar PV modules generate Direct Current (DC); the inverter converts DC into Alternating Current (AC) for appliances/grid.',
      },
      {
        id: 'se-q3',
        question: 'If four 12 V solar batteries are connected in series, what is the combined voltage?',
        options: ['12 V', '24 V', '48 V', '3 V'],
        correctIndex: 2,
        explanation:
          'In series connection, voltages add up (4 × 12 V = 48 V) while ampere-hour capacity stays the same.',
      },
      {
        id: 'se-q4',
        question: 'What is the primary purpose of an MCB (Miniature Circuit Breaker) in a distribution board?',
        options: [
          'To automatically trip and cut supply during overload or short circuit',
          'To increase electricity bill accuracy',
          'To store energy overnight',
          'To convert single-phase to three-phase',
        ],
        correctIndex: 0,
        explanation:
          'MCBs protect wiring and equipment from fire/damage by tripping when current exceeds safe limits.',
      },
      {
        id: 'se-q5',
        question: 'Why does proper earthing (grounding) matter on a rooftop solar array and metal frame?',
        options: [
          'It provides a safe low-resistance path for fault or lightning currents to prevent electric shock',
          'It makes panels heavier',
          'It blocks sunlight at noon',
          'It replaces DC cables',
        ],
        correctIndex: 0,
        explanation:
          'Earthing prevents exposed metal frames from becoming dangerously live during insulation faults or surges.',
      },
      {
        id: 'se-q6',
        question: 'In India (Northern Hemisphere), fixed rooftop solar panels generally face which direction for maximum annual yield?',
        options: ['Due North', 'Due South', 'Straight down', 'Due West only'],
        correctIndex: 1,
        explanation:
          'In the Northern Hemisphere, the sun tracks across the southern sky, so south-facing panels capture the most sunlight year-round.',
      },
    ],
  },
  {
    id: 'assess-healthcare-firstaid',
    slug: 'healthcare-firstaid',
    title: 'Healthcare & First Aid Essentials',
    category: 'Healthcare',
    durationMinutes: 8,
    description:
      'Check essential patient-care knowledge: hygiene, vital signs, emergency response, and safe first-aid steps.',
    questions: [
      {
        id: 'hf-q1',
        question: 'What is the first thing a responder should check before rushing toward an injured person at an accident scene?',
        options: [
          'Scene safety (traffic, live wires, fire) so you do not become a second victim',
          'Give the person cold water immediately',
          'Move their neck forcefully',
          'Remove their shoes',
        ],
        correctIndex: 0,
        explanation:
          'Always ensure the scene is safe first (DRABC: Danger, Response, Airway, Breathing, Circulation).',
      },
      {
        id: 'hf-q2',
        question: 'For a minor thermal burn on the skin, what is the correct immediate first aid?',
        options: [
          'Apply toothpaste or butter',
          'Cool under clean running tap water for 15–20 minutes',
          'Pop any blisters immediately',
          'Wrap tightly with cotton wool directly on the burn',
        ],
        correctIndex: 1,
        explanation:
          'Cool running water removes heat and limits tissue damage; toothpaste, butter, or ice can worsen injury or cause infection.',
      },
      {
        id: 'hf-q3',
        question: 'What is a normal resting adult pulse rate range?',
        options: ['20–40 beats/min', '60–100 beats/min', '130–160 beats/min', '180–200 beats/min'],
        correctIndex: 1,
        explanation: 'A normal resting adult heart rate typically ranges between 60 and 100 beats per minute.',
      },
      {
        id: 'hf-q4',
        question: 'How do you help control severe external bleeding from a limb wound?',
        options: [
          'Apply firm, direct pressure using a clean cloth or sterile dressing and call emergency help',
          'Wash away clots every 10 seconds without pressure',
          'Apply mud or turmeric powder into a deep wound',
          'Leave it uncovered',
        ],
        correctIndex: 0,
        explanation:
          'Direct continuous pressure with clean dressing helps clotting and limits blood loss while waiting for medical care.',
      },
      {
        id: 'hf-q5',
        question: 'If an unconscious person is breathing normally and has no suspected spine injury, which position keeps their airway open?',
        options: [
          'Flat on their back with chin tucked down',
          'Recovery position (gently placed on their side)',
          'Sitting upright unsupported',
          'Standing up',
        ],
        correctIndex: 1,
        explanation:
          'The lateral recovery position prevents the tongue or fluids from blocking the airway.',
      },
      {
        id: 'hf-q6',
        question: 'Why is strict hand hygiene before and after patient contact critical in healthcare support?',
        options: [
          'It breaks the chain of hospital-acquired and community infections',
          'It only matters in operating theatres',
          'It replaces sterilising instruments',
          'It lowers room temperature',
        ],
        correctIndex: 0,
        explanation:
          'Handwashing with soap or alcohol rub is the single most effective measure to prevent cross-infection.',
      },
    ],
  },
];

export function getAssessmentBySlug(slug: string): SkillAssessment | undefined {
  return SKILL_ASSESSMENTS.find((a) => a.slug === slug || a.id === slug);
}

export function getAssessmentsByCategory(category: string): SkillAssessment[] {
  return SKILL_ASSESSMENTS.filter((a) => a.category === category);
}
