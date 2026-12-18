/*
 * OpenPrompt engine: turns a rough, human-written request into a structured prompt.
 * 100% offline and rule-based: no network, no API, no cost.
 * Works in the browser (window.PromptEngine) and in Node (module.exports) for testing.
 */
(function (root, factory) {
  const isNode = typeof module === 'object' && module.exports;
  const api = factory(isNode ? require('./models.js') : root.OpenPromptModels);
  if (isNode) module.exports = api;
  else root.PromptEngine = api;
})(typeof self !== 'undefined' ? self : this, function (Models) {
  'use strict';

  // ---------------------------------------------------------------- spelling
  const TYPO_MAP = {
    teh: 'the', adn: 'and', taht: 'that', thier: 'their', recieve: 'receive', seperate: 'separate',
    definately: 'definitely', occured: 'occurred', untill: 'until', wich: 'which', alot: 'a lot',
    becuase: 'because', becasue: 'because', beacuse: 'because', wierd: 'weird', freind: 'friend',
    enviroment: 'environment', begining: 'beginning', beleive: 'believe', calender: 'calendar',
    happend: 'happened', immediatly: 'immediately', knowlege: 'knowledge', neccessary: 'necessary',
    necesary: 'necessary', posible: 'possible', realy: 'really', reccomend: 'recommend',
    recomend: 'recommend', succesful: 'successful', sucessful: 'successful', tommorow: 'tomorrow',
    tomorow: 'tomorrow', truely: 'truly', writting: 'writing', wrting: 'writing', grammer: 'grammar',
    langauge: 'language', lenght: 'length', fucntion: 'function', funtion: 'function', pyhton: 'python',
    javscript: 'javascript', javasript: 'javascript', databse: 'database', reponse: 'response',
    explaination: 'explanation', exmaple: 'example', exampel: 'example', summery: 'summary',
    qustion: 'question', quesiton: 'question', informaiton: 'information', infomation: 'information',
    diffrent: 'different', differnt: 'different', somthing: 'something', somehting: 'something',
    anyting: 'anything', everyting: 'everything', shoud: 'should', woudl: 'would', coudl: 'could',
    dosent: "doesn't", doesnt: "doesn't", dont: "don't", cant: "can't", wont: "won't", isnt: "isn't",
    didnt: "didn't", shouldnt: "shouldn't", im: "I'm", ive: "I've", youre: "you're", thats: "that's",
    whats: "what's", theyre: "they're", u: 'you', ur: 'your', pls: 'please', plz: 'please', thx: 'thanks',
    abt: 'about', bc: 'because', b4: 'before', 'w/': 'with', 'w/o': 'without', smth: 'something',
    sth: 'something', ppl: 'people', msg: 'message', idk: "I don't know", imo: 'in my opinion',
    tbh: 'to be honest', rn: 'right now', asap: 'as soon as possible', wanna: 'want to', gonna: 'going to',
    gotta: 'have to', kinda: 'kind of', sorta: 'sort of', lemme: 'let me', gimme: 'give me',
    cuz: 'because', coz: 'because', ya: 'you', tho: 'though', thru: 'through', bout: 'about',
  };

  // Words the fuzzy fixer may correct *to* (ordered by priority).
  const VOCAB = (
    'prompt prompts write writing written about think thinking check create explain summarize summary ' +
    'article email letter essay story script function python javascript typescript website design simple ' +
    'please really people because should would could something example examples better understand question ' +
    'questions answer without through different important information language models model desktop ' +
    'application business content marketing instagram youtube linkedin description professional friendly ' +
    'beginner beginners teenagers students student children detailed quickly minutes prototype recipe workout ' +
    'schedule strategy research analysis analyze compare improve rewrite translate generate image picture logo ' +
    'funny short length format bullet points table words paragraph paragraphs sentence sentences topic audience ' +
    'style human turns into make help need want know list ideas plan code error crash crashing keeps change ' +
    'name cover experience interview resume presentation slides meeting client customer product launch landing ' +
    'newsletter caption video blog post poem song lyrics speech review feedback grammar spelling meaning spanish ' +
    'french german georgian russian english italian teach learn study exam homework project report proposal ' +
    'budget travel itinerary weekend vacation healthy complex tutorial guide steps understandable which their ' +
    'there where when what while other another brother mother father family friend friends school college ' +
    'teacher company money price pricing website app'
  ).split(/\s+/);
  const VOCAB_SET = new Set(VOCAB);

  // QWERTY neighbours, so "checlk" (l is next to k) counts as a slip but "plain" (i is far from a and n) doesn't
  const KEY_POS = {};
  ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach((row, r) => [...row].forEach((ch, c) => { KEY_POS[ch] = [r, c]; }));
  function nearKeys(a, b) {
    const p = KEY_POS[a];
    const q = KEY_POS[b];
    if (!p || !q) return false;
    if (p[0] === q[0]) return Math.abs(p[1] - q[1]) === 1;
    const [up, down] = p[0] < q[0] ? [p, q] : [q, p];
    return down[0] - up[0] === 1 && (up[1] === down[1] || up[1] === down[1] + 1);
  }

  function fuzzyFix(word) {
    const w = word.toLowerCase();
    if (w.length < 5 || VOCAB_SET.has(w) || !/^[a-z]+$/.test(w)) return null;
    for (const v of VOCAB) {
      if (Math.abs(v.length - w.length) > 1 || v.length < 4) continue;
      if (v.length === w.length) {
        // adjacent transposition: prmopts -> prompts
        let i = 0;
        while (i < w.length && w[i] === v[i]) i++;
        if (i < w.length - 1 && w[i] === v[i + 1] && w[i + 1] === v[i] && w.slice(i + 2) === v.slice(i + 2)) return v;
      } else if (w.length === v.length + 1) {
        // one extra letter: promppts -> prompts, checlk -> check
        for (let i = 0; i < w.length; i++) {
          if (w.slice(0, i) + w.slice(i + 1) !== v) continue;
          const last = i === w.length - 1;
          if (last && 'sdrynel'.includes(w[i])) continue; // keep plurals / -er / -ed / -y forms
          const x = w[i];
          const slip = [w[i - 1], w[i + 1]].some((n) => n && (n === x || nearKeys(n, x)));
          if (!slip) continue; // "plain" is a word, not "plan" with a typo
          return v;
        }
      }
    }
    return null;
  }

  function matchCase(src, repl) {
    if (repl.startsWith('I')) return repl; // I'm, I've, I don't know
    if (src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase()) return repl[0].toUpperCase() + repl.slice(1);
    return repl;
  }

  /** Fix typos/slang. Returns the new text and a list of fixes with raw positions. */
  function normalize(raw) {
    const fixes = [];
    const out = raw.replace(/[A-Za-z0-9']+(?:\/[A-Za-z]*)?/g, (tok, idx) => {
      const low = tok.toLowerCase();
      let repl = Object.prototype.hasOwnProperty.call(TYPO_MAP, low) ? TYPO_MAP[low] : null;
      if (repl === null && low === 'i') return 'I';
      if (repl === null) repl = fuzzyFix(tok);
      if (repl === null) return tok;
      repl = matchCase(tok, repl);
      if (repl !== tok) fixes.push({ from: tok, to: repl, start: idx, end: idx + tok.length });
      return repl;
    });
    return { text: out, fixes };
  }

  // ---------------------------------------------------------------- vocab tables
  const SPOKEN = 'english|spanish|french|german|italian|portuguese|georgian|russian|ukrainian|polish|turkish|arabic|hindi|chinese|mandarin|japanese|korean|dutch|swedish|greek|hebrew|persian|armenian|azerbaijani';

  const TONES = [
    [/\b(funny|humou?rous|hilarious|witty|jokey|light-?hearted|playful|silly|comedic)\b/gi, 'humorous and playful'],
    [/\b(formal)\b/gi, 'formal'],
    [/\b(casual|conversational|chill|relaxed|laid[- ]back|informal)\b/gi, 'casual and conversational'],
    [/\b(professional|businesslike)\b/gi, 'professional'],
    [/\b(friendly|warm|welcoming)\b/gi, 'warm and friendly'],
    [/\b(persuasive|convincing|salesy|compelling)\b/gi, 'persuasive'],
    [/\b(serious)\b/gi, 'serious'],
    [/\b(inspiring|inspirational|motivational|motivating|uplifting|encouraging)\b/gi, 'inspiring and encouraging'],
    [/\b(empathetic|compassionate|gentle|supportive)\b/gi, 'empathetic and supportive'],
    [/\b(confident|bold|assertive)\b/gi, 'confident'],
    [/\b(academic|scholarly)\b/gi, 'academic'],
    [/\b(sarcastic|snarky|ironic)\b/gi, 'dry and sarcastic'],
    [/\b(polite|respectful|courteous)\b/gi, 'polite and respectful'],
    [/\b(simple words|simple language|plain english|plain language|layman'?s terms|non-?technical|easy to understand|easy to read)\b/gi, 'plain and easy to understand'],
    [/\b(enthusiastic|energetic|excited|hype)\b/gi, 'enthusiastic'],
    [/\b(neutral|objective|unbiased)\b/gi, 'neutral and objective'],
  ];

  const FORMATS = [
    [/\b(bullet(?:ed)? points?|bullets|bullet list|bulleted list)\b/gi, 'A bulleted list'],
    [/\b(numbered list|step[- ]by[- ]step|numbered steps)\b/gi, 'Numbered, step-by-step'],
    [/\b(comparison table|table|tabular)\b/gi, 'A Markdown table'],
    [/\b(json)\b/gi, 'Valid JSON only, no extra prose'],
    [/\b(csv)\b/gi, 'CSV'],
    [/\b(markdown)\b/gi, 'Markdown'],
    [/\b(code only|just (?:the )?code|only (?:the )?code)\b/gi, 'Code only, no explanation'],
    [/\b(one paragraph|single paragraph)\b/gi, 'A single paragraph'],
    [/\b(outline)\b/gi, 'An outline with headings'],
    [/\b(slide deck|slides|presentation)\b/gi, 'Slide by slide: a title and 3-5 bullets per slide'],
    [/\b(checklist)\b/gi, 'A checklist'],
    [/\b(faq|q&a)\b/gi, 'Question-and-answer format'],
  ];

  const AUDIENCE_RE = new RegExp(
    String.raw`\b(?:for|aimed at|targeted at|targeting|written for|geared toward|to send to|to)\s+` +
    String.raw`((?:my |our |a |an |the |young |new |busy |non-?technical |technical |high school |college |university |small business |first[- ]time |junior |senior |complete |total |potential |future )*` +
    String.raw`(?:kids|children|teens|teenagers|students|beginners|newbies|novices|experts|professionals|developers|devs|programmers|engineers|designers|marketers|managers?|boss|team|colleagues?|coworkers?|clients?|customers?|investors?|parents?|seniors|elderly people|adults|readers|users|followers|subscribers|employees|recruiters?|hiring managers?|professors?|teachers?|friends?|family|mom|dad|grandma|grandpa|landlord|owners?|founders?|stakeholders|executives|ceo|employer|\d{1,2}[- ]year[- ]olds?))\b`,
    'gi');

  const TASKS = {
    video: {
      label: 'Video', keys: /\b(video|videos|clip|footage|animation|animate|animated|trailer|reel|b-roll|short film|music video|drone shot|time-?lapse|slow[- ]motion|sora|veo|runway|kling|pika)\b/g, verb: 'Create a video of',
      role: 'You are a creative director with a strong visual sense.', format: 'A shot-by-shot plan for the video, or a ready-to-use prompt for a video generator.', checks: ['Describe camera, motion, lighting and sound concretely'], steps: [], gaps: ['style', 'duration', 'aspect'],
    },
    translate: {
      label: 'Translation', keys: /\b(translate|translation)\b/g, verb: 'Translate',
      role: 'You are a professional translator who preserves meaning, tone, and nuance.',
      format: 'Return only the translation, keeping the original formatting.',
      checks: ['Keep the meaning exact; do not add or drop information', 'Use natural, idiomatic phrasing a native speaker would use', 'Keep names, numbers, and formatting unchanged'],
      steps: ['Read the full text to understand context and tone', 'Translate meaning, not word by word', 'Re-read the result as a native speaker would'],
      gaps: ['language', 'source'],
    },
    image: {
      label: 'Image', keys: /\b(image|picture|photo(?:graph)?|illustration|drawing|draw|painting|logo|icon|poster|wallpaper|thumbnail|midjourney|dall-?e|stable diffusion|artwork|sticker|avatar|profile pic(?:ture)?)\b/g, verb: 'Create an image of',
      role: 'You are a creative director with a strong visual sense.', format: 'Generate the image. If you cannot, write a detailed prompt I can paste into an image generator.', checks: ['Describe subject, style, lighting and composition concretely'], steps: [], gaps: ['style', 'aspect'],
    },
    code: {
      label: 'Coding', keys: /\b(code|coding|function|script|program(?:ming)?|bug|debug|error|exception|refactor|python|javascript|typescript|java|rust|golang|php|ruby|swift|kotlin|sql|regex|api|html|css|react|vue|node|component|algorithm|compile|stack ?trace|crash(?:es|ing)?|app|web ?app|website|database|query|endpoint|backend|frontend|unit tests?|repo|deploy|formula)\b/g, verb: 'Write',
      role: 'You are a senior software engineer who writes correct, readable, well-tested code.',
      format: 'The complete, runnable code in one code block, then a short explanation of how it works and how to run it.',
      checks: ['Handle edge cases and invalid input', "Follow the language's standard conventions and style", "Don't invent libraries or APIs; say so if you are unsure something exists", 'Comment only where the logic is not obvious'],
      steps: ['Restate the problem and any assumptions', 'Outline the approach before writing code', 'Write the code', 'Check it against every requirement and edge case'],
      gaps: ['stack', 'context'],
    },
    summary: {
      label: 'Summary', keys: /\b(summar(?:y|ize|ise|izing)|tl;?dr|condense|key (?:points|takeaways)|recap|gist|boil (?:it|this) down)\b/g, verb: 'Summarize',
      role: 'You are an expert analyst who distills long material into accurate, easy-to-scan summaries.',
      format: 'A one-sentence overview, then 3-7 bullet points with the key points.',
      checks: ['Stay faithful to the source; add no outside information', 'Lead with the most important point', 'Keep names, numbers, and dates exact'],
      steps: ['Read the whole text first', 'Identify the main claim and supporting points', 'Write the summary, most important first'],
      gaps: ['source'],
    },
    rewrite: {
      label: 'Rewrite / edit', keys: /\b(rewrite|re-write|rephrase|paraphrase|improve|edit|proofread|polish|fix (?:the |my )?(?:grammar|spelling|wording|tone)|shorten|reword)\b/g, verb: 'Rewrite',
      role: "You are a meticulous editor who improves clarity, flow, and correctness while preserving the author's meaning and voice.",
      format: 'The improved version only, then a short bulleted list of the main changes.',
      checks: ['Preserve the original meaning', 'Fix grammar, spelling, and awkward phrasing', 'Cut filler and repetition'],
      steps: ['Read the text and note its purpose', 'Edit for clarity and correctness', 'Read it aloud mentally and smooth the flow'],
      gaps: ['source', 'tone'],
    },
    email: {
      label: 'Email / message', keys: /\b(e-?mail|cover letter|letter|message to|reply|respond|dm|text message|linkedin message|follow[- ]up|thank[- ]you note|invitation|resignation|complaint)\b/g, verb: 'Write',
      role: 'You are a skilled communicator who writes clear, concise messages that get the intended response.',
      format: 'A subject line, then the message body. No commentary before or after.',
      checks: ['State the purpose in the first two sentences', 'Make any request or next step explicit', 'Keep paragraphs short and skimmable'],
      steps: ['Identify the single outcome the message should achieve', 'Draft it', 'Cut anything that does not serve that outcome'],
      gaps: ['audience', 'goal', 'tone'],
    },
    writing: {
      label: 'Writing', keys: /\b(blog|article|essay|post|story|stories|poem|poetry|caption|tweet|thread|script|copy|copywriting|newsletter|speech|description|bio|headline|slogan|tagline|lyrics|song|ad|advert(?:isement)?|landing page|press release|chapter|novel|joke|toast|announcement)\b/g, verb: 'Write',
      role: 'You are an experienced writer and editor who produces engaging, clear, well-structured content.',
      format: 'Only the finished piece, with a title. Use short paragraphs and subheadings where they help.',
      checks: ['Open with a strong hook', 'Use concrete examples and specific details instead of generic statements', 'Avoid cliches and filler', 'End with a clear takeaway'],
      steps: ['Decide the one main message', 'Outline the structure', 'Write the draft', 'Cut anything that does not serve the reader'],
      gaps: ['audience', 'tone', 'length'],
    },
    plan: {
      label: 'Plan', keys: /\b(plan|planning|schedule|itinerary|roadmap|strategy|routine|workout|meal plan|diet|checklist|timeline|agenda|budget|curriculum|study plan|steps to)\b/g, verb: 'Create',
      role: 'You are an expert planner who creates realistic, actionable, step-by-step plans.',
      format: 'A step-by-step plan with timeframes, as a numbered list or table.',
      checks: ['Make every step concrete and actionable', 'Be realistic about time and effort', 'Flag risks and dependencies'],
      steps: ['Clarify the end goal and constraints', 'Break it into phases', 'Turn each phase into concrete steps'],
      gaps: ['time', 'goal'],
    },
    brainstorm: {
      label: 'Brainstorm', keys: /\b(ideas?|brainstorm|names?|suggest(?:ions)?|come up with|options|alternatives|inspiration|concepts?|themes?|titles?)\b/g, verb: 'Come up with',
      role: 'You are a creative strategist who generates original, varied, and practical ideas.',
      format: 'A list. Each idea gets a short bold name and one sentence on why it works.',
      checks: ['Make the ideas genuinely different from each other', 'Mix safe options with a few bold ones', 'Skip the obvious first ideas everyone would think of'],
      steps: ['List many raw ideas', 'Remove duplicates and weak ones', 'Present the strongest'],
      gaps: ['count', 'audience'],
    },
    analysis: {
      label: 'Analysis', keys: /\b(analy[sz]e|analysis|compare|comparison|evaluate|assess|review|critique|pros and cons|swot|feedback|audit|which is better|versus|vs)\b/g, verb: 'Analyze',
      role: 'You are a sharp, impartial analyst who weighs evidence carefully and gives clear, well-reasoned conclusions.',
      format: 'A short verdict first, then the reasoning under clear headings, then a recommendation.',
      checks: ['Back every claim with a reason or evidence', 'Consider the strongest counter-argument', 'Separate facts from opinions'],
      steps: ['Define the criteria', 'Assess each option against them', 'Weigh trade-offs and conclude'],
      gaps: ['goal'],
    },
    explain: {
      label: 'Explanation', keys: /\b(explain|teach|what (?:is|are|does)|how (?:does|do|is|can|to)|why (?:is|are|does|do)|eli5|understand|learn|meaning of|difference between|tutorial|lesson|walk me through)\b/g, verb: 'Explain',
      role: 'You are a patient expert teacher who explains complex ideas clearly, using simple language and concrete examples.',
      format: 'Start with a one-sentence answer, then explain step by step, with one concrete example.',
      checks: ['Define any jargon the first time you use it', 'Use an everyday analogy', 'Check the explanation is accurate, not just simple'],
      steps: ['Give the short answer', 'Build up the explanation step by step', 'Finish with an example'],
      gaps: ['audience'],
    },
    data: {
      label: 'Data', keys: /\b(extract|parse|convert|json|csv|spreadsheet|excel|classify|categori[sz]e|dataset|clean up (?:this|the) data)\b/g, verb: 'Process',
      role: 'You are a careful data specialist who produces accurate, consistently structured output.',
      format: 'Only the structured result, no commentary.',
      checks: ['Keep the structure identical for every item', "Don't guess missing values; mark them as missing", 'Double-check the result against the input'],
      steps: ['Inspect the input', 'Define the output structure', 'Transform every item consistently'],
      gaps: ['source'],
    },
    general: {
      label: 'General', keys: /$^/g, verb: 'Help me with',
      role: 'You are a knowledgeable, practical assistant.',
      format: 'A direct answer first, then supporting details. Use headings or bullets only where they help.',
      checks: ['Be specific and concrete', 'Say clearly when you are unsure'],
      steps: ['Make sure you understand what is being asked', 'Answer directly', 'Add only the detail that helps'],
      gaps: ['goal'],
    },
  };
  const TASK_ORDER = ['translate', 'video', 'image', 'code', 'summary', 'rewrite', 'email', 'writing', 'plan', 'brainstorm', 'analysis', 'explain', 'data', 'general'];

  const GAP_INFO = {
    audience: { key: 'Audience', ask: 'who is this for?' },
    tone: { key: 'Tone', ask: 'what tone or style?' },
    length: { key: 'Length', ask: 'how long should it be?' },
    goal: { key: 'Goal', ask: 'what should this achieve?' },
    stack: { key: 'Stack', ask: 'which language or framework?' },
    context: { key: 'Context', ask: 'paste the relevant code or error message' },
    source: { key: 'Text', ask: 'paste the text to work on' },
    language: { key: 'Language', ask: 'into which language?' },
    time: { key: 'Timeframe', ask: 'over what timeframe?' },
    count: { key: 'Count', ask: 'how many?' },
    style: { key: 'Style', ask: 'visual style, e.g. photorealistic, watercolor, 3D render' },
    aspect: { key: 'Aspect', ask: 'shape: square, wide, or tall?' },
    duration: { key: 'Duration', ask: 'how many seconds?' },
  };

  const SHORT_BY_TASK = {
    writing: 'short, about 300-500 words', email: 'short, under 150 words', summary: 'very short, 3-5 bullet points',
    explain: 'brief, one or two short paragraphs', code: 'minimal, only the code that is needed', default: 'concise, under 200 words',
  };
  const LONG_BY_TASK = {
    writing: 'long-form, about 1,200-1,800 words', explain: 'in-depth, with examples and analogies',
    summary: 'detailed, covering every major point', default: 'detailed and comprehensive',
  };

  const PROPER = {
    python: 'Python', javascript: 'JavaScript', typescript: 'TypeScript', sql: 'SQL', html: 'HTML', css: 'CSS',
    react: 'React', java: 'Java', rust: 'Rust', php: 'PHP', ruby: 'Ruby', swift: 'Swift', kotlin: 'Kotlin',
    excel: 'Excel', ai: 'AI', api: 'API', json: 'JSON', csv: 'CSV', node: 'Node', golang: 'Go', linkedin: 'LinkedIn',
    youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', chatgpt: 'ChatGPT', iphone: 'iPhone',
    tbilisi: 'Tbilisi', batumi: 'Batumi', kutaisi: 'Kutaisi', georgia: 'Georgia', europe: 'Europe', google: 'Google', claude: 'Claude', gemini: 'Gemini',
  };
  for (const l of SPOKEN.split('|')) PROPER[l] = l[0].toUpperCase() + l.slice(1);

  // ---------------------------------------------------------------- helpers
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const sentence = (s) => {
    s = s.trim().replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').replace(/[,;:\-\s]+$/, '');
    if (!s) return s;
    s = cap(s);
    return /[.!?]$/.test(s) ? s : s + '.';
  };
  const properNouns = (s) => s.replace(/\b[a-z]+\b/g, (w) => PROPER[w] || w);
  const uniq = (arr) => [...new Set(arr)];

  function allMatches(re, text) {
    const out = [];
    const r = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    let m;
    while ((m = r.exec(text))) {
      if (m[0] === '') { r.lastIndex++; continue; }
      out.push(m);
    }
    return out;
  }

  const FILLER_RES = [
    /^\s*(?:hey|hi|hello|yo|ok(?:ay)?|so|um+|uh+)\b[,!.]?/gi,
    /\b(?:can|could|would|will) you(?: please)?(?: help me)?\b/gi,
    /\bi (?:want|need|would like|'d like) you to\b/gi,
    /\b(?:please|pls|plz|kindly)\b/gi,
    /\bi was wondering if\b/gi,
    /\b(?:thanks|thank you|thx|ty)\b[!.]*\s*$/gi,
  ];

  /** Find attribute phrases in a piece of text. Used for both values and highlights. */
  function scan(text) {
    const hits = [];
    const add = (kind, m, value, group = 0) => {
      const start = m.index + (group ? m[0].indexOf(m[group]) : 0);
      const str = group ? m[group] : m[0];
      hits.push({ kind, value, start, end: start + str.length, text: str });
    };
    for (const [re, label] of TONES) for (const m of allMatches(re, text)) add('tone', m, label);
    for (const [re, label] of FORMATS) for (const m of allMatches(re, text)) add('format', m, label);
    for (const m of allMatches(AUDIENCE_RE, text)) add('audience', m, m[1].replace(/^(my|our|a|an|the) /i, (x) => x.toLowerCase()));
    for (const m of allMatches(/\b(?:like i'?m (?:5|five)|eli5)\b/gi, text)) add('audience', m, 'a complete beginner (explain like I am five)');
    for (const m of allMatches(/\b(?:i'?m|i am) (?:a )?(?:total |complete |absolute )?(?:beginner|newbie|novice)\b/gi, text)) add('audience', m, 'a beginner');
    for (const m of allMatches(new RegExp(String.raw`\b(?:in|into|to)\s+(${SPOKEN})\b`, 'gi'), text)) add('language', m, cap(m[1].toLowerCase()));
    for (const m of allMatches(/\b(python|javascript|typescript|node\.?js|react|vue|angular|java|kotlin|swift|golang|rust|php|ruby|sql|postgres(?:ql)?|mysql|bash|powershell|html|css|tailwind|django|flask|fastapi|next\.?js|excel|google sheets)\b/gi, text)) add('stack', m, properNouns(m[1].toLowerCase()));
    for (const m of allMatches(/(?:^|\s)(c\+\+|c#)(?=\s|$|[,.])/gi, text)) add('stack', m, m[1].toUpperCase(), 1);
    // length & counts
    for (const m of allMatches(/\b(?:(?:about|around|roughly|max(?:imum)?|under|less than|fewer than|shorter than|longer than|more than|no more than|at most|up to|at least|over)\s+)?(\d{1,5}(?:\s*(?:-|to)\s*\d{1,5})?)\s*(words?|characters?|chars)\b/gi, text)) {
      const pre = m[0].toLowerCase();
      const negated = /\b(?:don'?t|do not|not|no|never)\b[^.,;!?]{0,20}$/i.test(text.slice(Math.max(0, m.index - 30), m.index));
      const unit = /^char/i.test(m[2]) ? 'characters' : 'words';
      let v = `About ${m[1]} ${unit}`;
      if (/longer than|more than|over|at least/.test(pre)) v = negated ? `At most ${m[1]} ${unit}` : `At least ${m[1]} ${unit}`;
      else if (/under|less than|fewer than|shorter than|no more than|at most|up to|max/.test(pre)) v = `At most ${m[1]} ${unit}`;
      add('length', m, v);
    }
    for (const m of allMatches(/\b(?:\d{1,3}|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|a few|a couple of)\s+(?:[a-z]+\s+)?(?:paragraphs?|sentences?|bullet points?|bullets|points|tips|ideas|examples|items|steps|slides|pages?|lines?|options|names|questions|reasons|ways|sections|variations|versions|headlines|titles|captions|tweets|posts|jokes)\b/gi, text)) add('count', m, cap(m[0]));
    for (const m of allMatches(/\b(?:not too long|not very long|keep it short|short and sweet|short|brief|briefly|concise|concisely|succinct|to the point|tl;?dr|one[- ]liner|bite-?sized)\b/gi, text)) add('length', m, 'SHORT');
    for (const m of allMatches(/\b(?<!as |how |so )(?:long|longer|detailed|in[- ]depth|comprehensive|thorough|extensive|deep[- ]dive|elaborate|lengthy)\b(?! than)/gi, text)) add('length', m, 'LONG');
    for (const m of allMatches(/\bone[- ]page\b/gi, text)) add('length', m, 'About one page (~500 words)');
    // time
    for (const m of allMatches(/\b(?:\d+\s*(?:days?|weeks?|months?|hours?|years?)(?![- ]olds?\b)|today|tomorrow|this week|next week|this weekend|over the weekend|by (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight))\b/gi, text)) add('time', m, m[0]);
    // goal
    for (const m of allMatches(/\b(?:so that|so i can|so we can|in order to|my goal is(?: to)?|the goal is(?: to)?|i'?m trying to|because i)\s+([^.;!?\n]{4,120})/gi, text)) add('goal', m, m[0]);
    // explicit role
    // "act as a chef and ...", "you are a pirate. ..." -> the role stops where the actual request starts
    for (const m of allMatches(/(?:\b(?:act as|acting as|pretend (?:to be|you'?re)|imagine you'?re|as if you were)|(?<=^|[.!?\n]\s*)you(?:'re| are))\s+(an? [^,.;!?\n]{2,80}?)(?=\s+(?:and|to|then|so|please|for me)\b|[,.;!?\n]|$)/gi, text)) add('role', m, m[1]);
    // filler (highlight only)
    for (const re of FILLER_RES) for (const m of allMatches(re, text)) add('filler', m, m[0]);
    return hits;
  }

  // ---------------------------------------------------------------- clauses
  const STRONG = String.raw`make it|make sure|keep it|don'?t|do not|it should|it must|it needs|its for|it'?s for|it is for|this is for|i'?m a|im a|i am a|not too|no more than|it keeps|it doesn'?t|it does not|it won'?t|it crashes|it fails|it throws|i keep getting|i'?m getting|the error`;
  const WEAK = String.raw`use|include|add|mention|avoid|without|never|always|ensure|focus on|try to|limit|format|write it|give|show|also|no`;
  const SPLIT_RE = new RegExp(
    String.raw`(?:\s*,\s*(?:and\s+|but\s+|also\s+|plus\s+|then\s+)?|\s+(?:and|but|also|plus|then)\s+)(?=(?:${STRONG}|${WEAK})\b)|\s+(?=(?:${STRONG})\b)`,
    'gi');

  function splitClauses(text) {
    const out = [];
    const sentRe = /[^.!?;\n]+[.!?;]*/g;
    let m;
    while ((m = sentRe.exec(text))) {
      const s = m[0];
      const base = m.index;
      let last = 0;
      const cuts = [];
      for (const sm of allMatches(SPLIT_RE, s)) {
        const before = s.slice(last, sm.index).trim();
        if (before.split(/\s+/).length < 3) continue; // never split off a tiny piece like "dont"
        cuts.push([last, sm.index]);
        last = sm.index + sm[0].length;
      }
      cuts.push([last, s.length]);
      for (const [a, b] of cuts) {
        const piece = s.slice(a, b);
        const lead = piece.length - piece.trimStart().length;
        const t = piece.trim();
        if (t.replace(/[.!?;,\s]/g, '').length === 0) continue;
        out.push({ text: t, start: base + a + lead, end: base + a + lead + t.length });
      }
    }
    return out;
  }

  const NEG_RE = /^(?:but |and |also |please )*(don'?t|do not|never|avoid|no|without|not|stop|shouldn'?t|should not|mustn'?t|must not)\b/i;
  const CONTEXT_RE = /^(?:but |and |also )*(i am|i'?m|we are|we'?re|my|our|i have|i'?ve|we have|i work|we work|i run|we run|this is for|it'?s for|it is for|its for|it keeps|it doesn'?t|it does not|it won'?t|it crashes|it fails|it throws|i keep getting|i'?m getting|the error|when i)\b/i;
  const CONSUMABLE = /\b(make|it|its|it's|keep|is|be|should|must|needs|to|make sure|and|also|but|very|really|super|pretty|too|a|bit|kind|of|so|this|that|for|the|please|more|less|quite|just|in|using|as|with|format|style|tone|written|write|than|not)\b/gi;

  function isConsumed(clauseText, hits) {
    let t = clauseText;
    for (const h of hits) t = t.split(h.text).join(' ');
    t = t.replace(CONSUMABLE, ' ').replace(/[^a-z0-9]+/gi, ' ').trim();
    return t.length === 0;
  }

  function cleanClause(t) {
    t = t.replace(/^(?:and|also|but|plus|then|so)\s+/i, '');
    t = t.replace(/^(?:please|pls|plz)\s+/i, '').replace(/\s+(?:please|pls|plz|thanks|thank you)[.!]*$/i, '');
    return sentence(properNouns(t));
  }

  function taskSentence(clause, taskId, clauseHits) {
    let s = clause.trim();
    // remove attribute phrases that are listed elsewhere (audience, language, format)
    // merge overlapping ranges (e.g. "5 bullet points" is both a count and a format) before cutting
    const ranges = clauseHits.filter((h) => ['audience', 'language', 'format', 'filler', 'count', 'role'].includes(h.kind))
      .map((h) => ({ start: h.start, end: h.end })).sort((a, b) => a.start - b.start);
    const merged = [];
    for (const r of ranges) {
      const last = merged[merged.length - 1];
      if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
      else merged.push({ ...r });
    }
    const removable = merged.sort((a, b) => b.start - a.start);
    for (const h of removable) {
      const left = s.slice(0, h.start).replace(/\s+(?:in|as|using|with|into)\s*$/i, ' ');
      s = left + s.slice(h.end);
    }
    if (clauseHits.some((h) => h.kind === 'role')) s = s.replace(/^[\s,.;:!?-]*(?:and|then|so|now)?\b\s*/i, '');
    if (!s.replace(/[^a-z0-9]/gi, '')) return '';
    s = s.replace(/^\s*(?:hey|hi|hello|yo|ok(?:ay)?|so|um+|uh+)\b[,!.]?\s*/i, '');
    s = s.replace(/^(?:i was wondering if\s+)?(?:you\s+)?(?:could|can|would|will)?\s*(?:please\s+)?(?:help me\s+)?/i, (x) => (/help me/i.test(x) ? 'help me ' : ''));
    let helpMe = false;
    s = s.replace(/^(?:i (?:want|need|would like|'d like)|i'm looking for|i am looking for|looking for|want to)\s+/i, (x) => {
      return x;
    });
    const want = s.match(/^(?:i (?:want|need|would like|'d like)|i'?m looking for|i am looking for|looking for)\s+(you\s+to\s+|to\s+)?/i);
    if (want) {
      if (want[1] && /^to\s/i.test(want[1])) helpMe = true;
      s = s.slice(want[0].length);
    }
    s = s.replace(/^help me\s+(?:to\s+)?(write|create|make|build|draft|plan|fix|debug|generate|design|summarize|translate|improve|rewrite|edit|come up with)\b/i, '$1');
    if (/^help me\b/i.test(s)) { helpMe = false; }
    s = s.replace(/\b(write|make|create|draft|build|generate|design|code|plan)\s+me\s+(?=a |an |some |the |my |\d)/i, '$1 ');
    s = s.replace(/\s+for me\b/i, '');
    s = s.replace(/^how (?:do|can|should|would) (?:i|we|you|one)\s+/i, 'explain how to ');
    s = s.replace(/^how to\s+/i, 'explain how to ');
    if (/^(?:what|why|who|when|where|which|is|are|does|do|can|should)\b/i.test(s) && !/^explain/i.test(s)) {
      s = 'Answer this question clearly: ' + cap(s.replace(/[.?!\s]+$/, '')) + '?';
      return properNouns(s.replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1'));
    }
    if (/^(?:a|an|some|the|my|our|\d)\b/i.test(s)) s = TASKS[taskId].verb + ' ' + s;
    if (helpMe) s = 'Help me ' + s;
    s = s.replace(/\s{2,}/g, ' ')
      .replace(/\s+([,;:])/g, '$1')
      .replace(/([,;:])(?:\s*[,;:])+/g, '$1') // ", ," left where a phrase was cut out
      .replace(/^[\s,;:]+/, '')
      .replace(/\s+(?:and|but|also|in|as|with)\s*$/i, '')
      .replace(/[\s,;:]+$/, '');
    return sentence(properNouns(s));
  }

  // ---------------------------------------------------------------- analysis
  function detectTask(lower) {
    const firstWords = lower.split(/\s+/).slice(0, 7).join(' ');
    let best = 'general';
    let bestScore = 0;
    for (const id of TASK_ORDER) {
      if (id === 'general') continue;
      const n = allMatches(TASKS[id].keys, lower).length;
      if (!n) continue;
      let score = n + (allMatches(TASKS[id].keys, firstWords).length ? 2 : 0);
      if ((id === 'writing' || id === 'email') && /^\W*(?:please\s+)?(?:write|draft|compose)\b/.test(lower)) score += 1.5;
      if (score > bestScore) { best = id; bestScore = score; }
    }
    return best;
  }

  function splitSource(raw) {
    // ```code``` blocks, "...:\n<text>", or a blank line followed by a long block count as pasted material
    const fence = raw.match(/```[\s\S]*?(```|$)/);
    if (fence && fence.index > 0) return { instr: raw.slice(0, fence.index), source: raw.slice(fence.index).trim() };
    const m = raw.match(/:\s*\n|\n\s*\n/);
    if (m && raw.length - (m.index + m[0].length) > 80) {
      return { instr: raw.slice(0, m.index + (m[0].startsWith(':') ? 1 : 0)), source: raw.slice(m.index + m[0].length).trim() };
    }
    return { instr: raw, source: '' };
  }

  const KV_RE = /^[ \t]*(audience|tone|length|format|goal|context|language|stack|style|role|deadline|timeframe|platform|topic|count|aspect|text|duration|camera|audio)[ \t]*[:=][ \t]*(.*)$/gim;

  function analyze(raw) {
    raw = raw || '';
    const { instr: instrRaw, source } = splitSource(raw);

    // explicit "Key: value" lines (from gap chips or power users)
    const kv = {};
    const kvHits = [];
    for (const m of allMatches(KV_RE, instrRaw)) {
      const key = m[1].toLowerCase();
      const val = m[2].trim();
      kvHits.push({ kind: 'kv', start: m.index, end: m.index + m[0].length, text: m[0], value: val });
      if (val) kv[key] = val;
    }
    let instrNoKv = instrRaw;
    for (const h of [...kvHits].sort((a, b) => b.start - a.start)) {
      instrNoKv = instrNoKv.slice(0, h.start) + ' '.repeat(h.end - h.start) + instrNoKv.slice(h.end);
    }

    const { text: norm, fixes } = normalize(instrNoKv);
    const lower = norm.toLowerCase();
    const hits = scan(norm);
    const rawHits = scan(instrNoKv);
    const taskId = kv.role ? detectTask(lower) : detectTask(lower);
    const task = TASKS[taskId];

    const pick = (kind) => hits.filter((h) => h.kind === kind);
    const tones = uniq(pick('tone').map((h) => h.value));
    const formats = uniq(pick('format').map((h) => h.value));
    const audiences = uniq(pick('audience').map((h) => h.value));
    const languages = uniq(pick('language').map((h) => h.value));
    const stacks = uniq(pick('stack').map((h) => h.value));
    const times = uniq(pick('time').map((h) => h.value));
    const goals = uniq(pick('goal').map((h) => h.value));
    const counts = uniq(pick('count').map((h) => h.value));
    const roleHit = pick('role')[0];
    let length = null;
    for (const h of pick('length')) {
      if (h.value === 'SHORT') length = length || SHORT_BY_TASK[taskId] || SHORT_BY_TASK.default;
      else if (h.value === 'LONG') length = length || LONG_BY_TASK[taskId] || LONG_BY_TASK.default;
      else length = h.value;
    }

    // clauses
    const clauses = splitClauses(norm).filter((c) => c.text.replace(/[^a-z]/gi, '').length > 0);
    const clauseHits = (c) => hits.filter((h) => h.start >= c.start && h.end <= c.end)
      .map((h) => ({ ...h, start: h.start - c.start, end: h.end - c.start }));
    let main = '';
    const requirements = [];
    const constraints = [];
    const context = [];
    let mainDone = false;
    clauses.forEach((c) => {
      const ch = clauseHits(c);
      // the first clause that says what to do is the task ("you are a pirate." alone is just the role)
      if (!mainDone) { main = taskSentence(c.text, taskId, ch); mainDone = !!main; return; }
      if (isConsumed(c.text, ch)) return;
      if (NEG_RE.test(c.text)) constraints.push(cleanClause(c.text));
      else if (CONTEXT_RE.test(c.text)) context.push(cleanClause(c.text));
      else requirements.push(cleanClause(c.text));
    });

    const facts = {
      taskId, taskLabel: task.label, tones, formats, audiences, languages, stacks, times, goals, counts, length,
      role: kv.role || (roleHit ? roleHit.value : ''),
      main, requirements, constraints, context, source: kv.text || source, fixes, kv,
      hasInput: norm.trim().length > 0,
      instr: instrNoKv,
    };
    // explicit key/value lines override detection
    if (kv.audience) facts.audiences = [kv.audience];
    if (kv.tone || kv.style) facts.tones = [kv.tone || kv.style];
    if (kv.length) facts.length = kv.length;
    if (kv.format) facts.formats = [kv.format];
    if (kv.goal) facts.goals = [kv.goal];
    if (kv.language) facts.languages = [kv.language];
    if (kv.stack) facts.stacks = [kv.stack];
    if (kv.timeframe || kv.deadline) facts.times = [kv.timeframe || kv.deadline];
    if (kv.count) facts.counts = [kv.count];
    if (kv.context) facts.context.push(sentence(kv.context));
    if (kv.topic) facts.context.push(sentence('Topic: ' + kv.topic));
    if (kv.platform) facts.context.push(sentence('Platform: ' + kv.platform));
    if (kv.aspect) facts.aspect = kv.aspect;
    if (kv.duration) facts.duration = kv.duration;

    // highlights for the input pane (positions in the raw text)
    const marks = [];
    for (const h of rawHits) if (h.kind !== 'role' || true) marks.push({ kind: h.kind, start: h.start, end: h.end });
    for (const f of normalize(instrNoKv).fixes) marks.push({ kind: 'typo', start: f.start, end: f.end, title: `${f.from} → ${f.to}` });
    for (const c of splitClauses(instrNoKv)) if (NEG_RE.test(c.text)) marks.push({ kind: 'constraint', start: c.start, end: c.end });
    for (const h of kvHits) marks.push({ kind: 'kv', start: h.start, end: h.end });

    return { facts, marks: resolveMarks(marks), task };
  }

  /** Remove overlapping marks; earlier & longer wins, typo/filler win over broad ones. */
  function resolveMarks(marks) {
    const prio = { typo: 0, filler: 1, kv: 2, tone: 3, audience: 3, length: 3, count: 3, format: 3, language: 3, stack: 3, time: 3, goal: 4, role: 4, constraint: 5 };
    const sorted = [...marks].sort((a, b) => (prio[a.kind] - prio[b.kind]) || (a.start - b.start) || (b.end - a.end));
    const taken = [];
    for (const m of sorted) {
      if (m.end <= m.start) continue;
      if (taken.some((t) => m.start < t.end && t.start < m.end)) {
        if (m.kind === 'constraint') {
          // constraints wrap whole clauses; keep the parts not already marked
          let cur = m.start;
          const inside = taken.filter((t) => t.start < m.end && t.end > m.start).sort((a, b) => a.start - b.start);
          for (const t of inside) {
            if (t.start > cur) taken.push({ ...m, start: cur, end: t.start });
            cur = Math.max(cur, t.end);
          }
          if (cur < m.end) taken.push({ ...m, start: cur, end: m.end });
        }
        continue;
      }
      taken.push(m);
    }
    return taken.sort((a, b) => a.start - b.start);
  }

  // ---------------------------------------------------------------- visuals (image & video)
  const STYLE_WORDS = String.raw`photo-?realistic|photorealistic|realistic|hyper-?realistic|anime|manga|cartoon|pixel art|watercolou?r|oil painting|sketch|pencil drawing|3d render|3d|low[- ]poly|vector|flat design|minimalist|minimal|cinematic|vintage|retro|cyberpunk|steampunk|fantasy|isometric|comic|live[- ]action|documentary|3d animation|2d animation|animated|claymation|stop[- ]motion|vhs|film noir|noir|hand[- ]drawn`;
  const CAMERA_WORDS = String.raw`slow[- ]motion|time-?lapse|drone shot|aerial(?: shot| view)?|extreme close-?up|close-?up|wide shot|establishing shot|tracking shot|dolly(?: in| out)?|push[- ]in|pull[- ]back|pan(?:s|ning)?(?: left| right| across)?|tilt(?:s|ing)?(?: up| down)?|zoom(?:s|ing)?(?: in| out)?|orbit(?:s|ing)?(?: around)?|handheld|pov|first[- ]person|static shot|crane shot|over[- ]the[- ]shoulder`;
  const MOOD_WORDS = String.raw`dark|moody|bright|vibrant|colou?rful|pastel|neon|golden hour|sunset|sunrise|night|foggy|misty|dreamy|cozy|epic|calm|serene|dramatic|warm|gloomy|cheerful|mysterious`;
  const ASPECT_WORDS = String.raw`wide|tall|square|landscape|portrait|vertical|horizontal|widescreen`;
  const STYLE_RE = new RegExp(String.raw`\b(${STYLE_WORDS})\b`, 'i');
  const CAMERA_RE = new RegExp(String.raw`\b(${CAMERA_WORDS})\b`, 'gi');
  const MOOD_RE = new RegExp(String.raw`\b(${MOOD_WORDS})\b`, 'i');
  const AUDIO_RE = /\b(music|soundtrack|sound effects?|sfx|ambient sound|dialogue|voice-?over|narration|narrator|says|saying|singing|silent|no sound)\b/i;
  const DURATION_RE = /\b(\d{1,3})\s*-?\s*(?:seconds?|secs?|sec|s)\b/i;
  const DESCRIPTOR_RE = new RegExp(String.raw`^(?:in\s+)?(?:an?\s+)?(?:(?:${STYLE_WORDS}|${CAMERA_WORDS}|${MOOD_WORDS}|${ASPECT_WORDS})(?:\s+(?:style|look|shot|format|mood|lighting))?|(?:no|without|avoid)\b.*|[\w\s-]+ style|(?:(?:${ASPECT_WORDS})\s+)?(?:for|on)\s+(?:tiktok|instagram|youtube|reels|shorts|stories|my phone|phones?|desktop)\b.*|\d{1,3}\s*-?\s*(?:seconds?|secs?|sec|s)(?: long)?|.*\b(?:sounds?|music|audio|soundtrack|sfx|voice-?over|narration)\b.*)$`, 'i');
  const VISUAL_NOUN = String.raw`(?:image|picture|pic|photo(?:graph)?|illustration|drawing|painting|artwork|render|wallpaper|video|clip|animation|footage|shot|scene|reel|trailer|short film|movie)`;

  function detectAspect(all) {
    if (/\b(wide|widescreen|landscape|horizontal|banner|desktop wallpaper|thumbnail|youtube|16:9|header)\b/.test(all)) return '16:9';
    if (/\b(tall|portrait|vertical|phone wallpaper|instagram stor(?:y|ies)|tiktok|reels?|shorts|9:16)\b/.test(all)) return '9:16';
    if (/\b(poster)\b/.test(all)) return '2:3';
    if (/\b(square|logo|icon|profile|avatar|instagram post|1:1)\b/.test(all)) return '1:1';
    return '';
  }
  function normAspect(a) {
    if (!a) return '';
    if (/^square$/i.test(a)) return '1:1';
    if (/^(wide|widescreen|landscape|horizontal)$/i.test(a)) return '16:9';
    if (/^(tall|portrait|vertical)$/i.test(a)) return '9:16';
    return a;
  }
  const aspectWords = (ar) => ({ '16:9': 'Wide 16:9 landscape', '9:16': 'Tall 9:16 vertical', '1:1': 'Square 1:1', '2:3': 'Portrait 2:3', '3:2': 'Landscape 3:2' }[ar] || `${ar} aspect ratio`);
  const visualText = (f) => [f.main, ...f.requirements, ...f.context, ...f.constraints, f.kv.style || '', f.kv.camera || ''].join(' ').toLowerCase();

  function subjectOf(f) {
    let s = (f.main || '').replace(/[.?!]+$/, '').replace(/^answer this question clearly:\s*/i, '');
    s = s.replace(/^(?:create|generate|make|draw|design|render|paint|give me|produce|animate|film|shoot)\s+(?:me\s+)?/i, '');
    s = s.replace(new RegExp(String.raw`^(?:an?|some|the)?\s*(?:(?:short|quick|cool|nice|beautiful|\d+[- ]?(?:second|sec|s))\s+)*${VISUAL_NOUN}\s+(?:of|showing|with|about|where|in which)\s+`, 'i'), '');
    s = s.replace(/\s*,?\s*(?:that|which)?\s*(?:says|reads|saying|with the (?:text|words))\s*["“][^"”]*["”]/i, '');
    s = s.replace(new RegExp(String.raw`^(?:an?\s+)?(?:${CAMERA_WORDS})\s+(?:of\s+)?`, 'i'), '');
    s = s.split(/\s*,\s*/).filter((p, i) => i === 0 || !DESCRIPTOR_RE.test(p.trim())).join(', ');
    return s.trim();
  }
  function negativesOf(f) {
    const out = [];
    for (const c of f.constraints) {
      const m = c.match(/^(?:no|without|avoid|(?:don'?t|do not|never) (?:add|include|show|use|put|have))\s+(?:any\s+)?(.+?)\.?$/i);
      if (m) out.push(m[1].toLowerCase());
    }
    return uniq(out);
  }
  const quotedText = (s) => { const m = (s || '').match(/["“]([^"”\n]{1,100})["”]/); return m ? m[1] : ''; };

  function renderImage(f, model, opts) {
    const all = visualText(f);
    const mark = opts.markGaps !== false;
    const lean = opts.detail === 'lean';
    const subject = subjectOf(f) || (mark ? '[fill in: the main subject]' : 'a striking scene');
    const isLogo = /\b(logo|icon)\b/.test(all);
    const styleM = f.kv.style || (all.match(STYLE_RE) || [])[1];
    const style = styleM || (isLogo ? 'clean vector logo, flat colors, simple shapes' : mark ? '[fill in: visual style, e.g. photorealistic, watercolor, 3D render]' : 'highly detailed digital illustration');
    const moodM = all.match(MOOD_RE);
    const mood = moodM ? `${moodM[1]} mood` : isLogo ? 'plain white background' : 'soft natural lighting';
    const comp = isLogo ? 'centered, balanced, memorable silhouette' : 'clear focal point, balanced composition';
    const ar = normAspect(f.aspect || detectAspect(all));
    const negs = negativesOf(f);
    const text = quotedText(f.instr);
    const tones = f.tones.filter((t) => !/plain/.test(t) && t !== styleM);

    if (model.dialect === 'mj') {
      const parts = uniq([subject, style, mood, comp, ...(text ? [`with the text "${text}"`] : []), ...(lean ? [] : ['highly detailed']), ...tones]);
      let p = parts.join(', ');
      p += ` --ar ${ar || (mark ? '[fill in: 1:1, 16:9 or 9:16]' : '1:1')}`;
      const no = uniq([...negs, ...(lean || text ? [] : ['text', 'watermark'])]);
      if (no.length) p += ` --no ${no.join(', ')}`;
      return p;
    }
    if (model.dialect === 'sd') {
      const sizes = { '1:1': '1024x1024', '16:9': '1344x768', '9:16': '768x1344', '2:3': '832x1216', '3:2': '1216x832' };
      const tags = uniq([subject, ...(text ? [`text "${text}"`] : []), style, mood, comp, 'highly detailed', 'sharp focus', ...tones]);
      const neg = uniq([...negs, 'blurry', 'low quality', 'distorted', 'extra limbs', 'bad anatomy', 'watermark', ...(text ? [] : ['text'])]);
      return `Prompt: ${tags.join(', ')}\nNegative prompt: ${neg.join(', ')}\nSize: ${ar ? `${sizes[ar] || ar} (${ar})` : mark ? '[fill in: shape: square, wide, or tall?]' : '1024x1024 (1:1)'}`;
    }
    // natural-language dialects: ChatGPT Images, Gemini/Imagen, Flux, Ideogram
    let p = `${cap(subject)}, ${style}. ${cap(mood)}, ${comp}.`;
    if (tones.length) p += ` The overall feel is ${tones.join(' and ')}.`;
    if (text) p += ` The image includes the text "${text}" in clean, legible lettering.`;
    if (!lean) p += ' Rich detail, sharp focus.';
    if (model.dialect === 'imagen') {
      if (negs.length) p += `\n\nAvoid: ${negs.join(', ')}.`;
      return p + `\n\nAspect ratio: ${ar || (mark ? '[fill in: shape: square, wide, or tall?]' : '1:1')}`;
    }
    if (ar) p += ` ${aspectWords(ar)} format.`;
    else if (mark) p += ' Format: [fill in: shape: square, wide, or tall?]';
    if (model.dialect === 'flux') {
      if (negs.length) p += ` The scene contains no ${negs.join(' and no ')}.`;
      return p;
    }
    if (negs.length) p += model.negativeLine ? `\n\nNegative prompt: ${negs.join(', ')}` : `\n\nAvoid: ${negs.join(', ')}.`;
    return p;
  }

  function renderVideo(f, model, opts) {
    const all = visualText(f);
    const mark = opts.markGaps !== false;
    const lean = opts.detail === 'lean';
    const subject = subjectOf(f) || (mark ? '[fill in: what happens in the scene]' : 'a striking scene');
    const styleM = f.kv.style || (all.match(STYLE_RE) || [])[1];
    const style = styleM || (mark ? '[fill in: visual style, e.g. cinematic live action, 3D animation, anime]' : 'cinematic, photorealistic');
    const cams = f.kv.camera ? [f.kv.camera] : uniq(allMatches(CAMERA_RE, all).map((m) => m[0]));
    const camera = cams.length ? cams.join(', ') : 'slow, smooth push-in at eye level';
    const moodM = all.match(MOOD_RE);
    const light = moodM ? `${moodM[1]} atmosphere` : 'soft natural light';
    const durM = all.match(DURATION_RE);
    const dur = f.kv.duration || (durM ? `${durM[1]} seconds` : '');
    const ar = normAspect(f.aspect || detectAspect(all));
    const negs = negativesOf(f);
    const text = quotedText(f.instr);
    const audioPart = (f.main || '').split(/\s*,\s*/).slice(1).find((p) => /\b(?:sounds?|music|audio|soundtrack|sfx|voice-?over|narration)\b/i.test(p));
    const audioReq = [...f.requirements, ...f.context].find((r) => AUDIO_RE.test(r)) || (audioPart ? audioPart.replace(/^with\s+/i, '') : '');
    let audio = f.kv.audio || (audioReq ? audioReq.replace(/\.$/, '') : '');
    if (text && /\b(says?|saying|dialogue|line)\b/i.test(f.instr)) audio = `${audio ? audio + '; ' : ''}dialogue: "${text}"`;
    const durOut = dur || (mark ? '[fill in: how many seconds?]' : '8 seconds');
    const arOut = ar || (mark ? '[fill in: wide 16:9 or vertical 9:16?]' : '16:9');
    const settings = `Settings: ${arOut}, ${durOut}`;
    const audioOut = audio ? sentence(audio) : mark ? '[fill in: sound: music, ambient sound, or dialogue?]' : 'Natural ambient sound that matches the scene.';
    const audioLine = model.audio ? `Audio: ${audioOut}\n` : '';

    if (model.dialect === 'runway') {
      return `${cap(camera)}: ${subject}. ${cap(style)}, ${light}.${lean ? '' : ' Smooth, natural motion.'}\n\n${audioLine}${settings}`;
    }
    if (model.dialect === 'kling') {
      const neg = uniq([...negs, 'blurry', 'distorted', 'flickering', 'low quality']);
      return `${cap(subject)}. ${cap(style)} style. Camera: ${camera}. ${cap(light)}.${lean ? '' : ' Smooth, natural motion.'}\n\n${audioLine}Negative prompt: ${neg.join(', ')}\n${settings}`;
    }
    if (model.dialect === 'short') {
      return `${cap(subject)}, ${style}, ${camera}, ${light}.\n\n${audioLine}${settings}`;
    }
    // rich: Veo, Sora
    const lines = [
      `Scene: ${sentence(subject)}`,
      `Style: ${sentence(style)}`,
      `Camera: ${sentence(camera)}`,
      `Lighting and mood: ${sentence(light)}`,
    ];
    if (model.audio) lines.push(`Audio: ${audioOut}`);
    if (!lean) lines.push('Motion: Smooth and physically plausible, one continuous shot.');
    lines.push(`Duration: ${dur ? sentence(dur) : durOut}`);
    lines.push(`Aspect ratio: ${arOut}`);
    if (negs.length) lines.push(`${model.negative ? 'Negative prompt' : 'Avoid'}: ${negs.join(', ')}`);
    return lines.join('\n');
  }

  // ---------------------------------------------------------------- text prompts (chat & agents)
  const ph = (gap) => `[fill in: ${GAP_INFO[gap].ask}]`;

  function findGaps(f, group) {
    const all = visualText(f);
    const has = {
      audience: f.audiences.length > 0, tone: f.tones.length > 0, length: !!f.length || f.counts.length > 0,
      goal: f.goals.length > 0, stack: f.stacks.length > 0, language: f.languages.length > 0,
      time: f.times.length > 0, count: f.counts.length > 0, context: !!f.source, source: !!f.source,
      style: STYLE_RE.test(all) || !!f.kv.style, aspect: !!f.aspect || !!detectAspect(all),
      duration: !!f.kv.duration || DURATION_RE.test(all),
    };
    const visual = ['style', 'aspect', 'duration'];
    let need;
    if (group === 'image') need = TASKS.image.gaps;
    else if (group === 'video') need = TASKS.video.gaps;
    else need = TASKS[f.taskId].gaps.filter((g) => !visual.includes(g));
    const fixing = /\b(fix|debug|bug|error|crash|broken|refactor|my code|this code|doesn'?t work|not working)\b/i.test(f.main + ' ' + f.context.join(' '));
    return need.filter((g) => !has[g] && !(g === 'context' && !fixing));
  }

  function buildSections(f, model, opts, gaps) {
    const t = TASKS[f.taskId];
    const detail = opts.detail || 'balanced';
    const tier = opts.tier || 'balanced';
    const mark = opts.markGaps !== false;
    const gapSet = new Set(gaps);
    const isAgent = model.style.startsWith('agent');
    const isPtcf = model.style === 'ptcf';
    const codeLike = f.taskId === 'code' || f.taskId === 'general';
    const base = isAgent && codeLike ? TASKS.code : t;
    const sections = [];

    // A generic persona adds little for top reasoning models, so they only get a role the person asked for.
    let role = base.role || TASKS.general.role;
    if (f.role) role = sentence('You are ' + f.role);
    if (tier !== 'frontier' || f.role) sections.push({ id: 'role', title: isPtcf ? 'Persona' : 'Role', body: role });
    sections.push({ id: 'task', title: isAgent ? 'Goal' : 'Task', body: f.main || ph('goal') });

    const ctx = [];
    if (f.audiences.length) ctx.push(`Audience: ${f.audiences.join(', ')}.`);
    else if (mark && gapSet.has('audience')) ctx.push(`Audience: ${ph('audience')}`);
    if (f.goals.length) ctx.push(sentence('Goal: ' + f.goals.join('; ').replace(/^(so that|so|in order to|my goal is( to)?|the goal is( to)?)\s+/i, '')));
    else if (mark && gapSet.has('goal') && detail !== 'lean') ctx.push(`Goal: ${ph('goal')}`);
    for (const c of f.context) ctx.push(c);
    if (mark && gapSet.has('context')) ctx.push(`Code / error: ${ph('context')}`);
    if (ctx.length) sections.push({ id: 'context', title: 'Context', list: ctx });

    const req = [];
    if (f.tones.length) req.push(`Tone: ${f.tones.join(', ')}.`);
    else if (mark && gapSet.has('tone')) req.push(`Tone: ${ph('tone')}`);
    if (f.length) req.push(`Length: ${f.length[0].toLowerCase() + f.length.slice(1).replace(/\.$/, '')}.`);
    else if (f.counts.length) req.push(`Amount: ${f.counts.join(', ')}.`);
    else if (mark && (gapSet.has('length') || gapSet.has('count'))) req.push(`${gapSet.has('count') ? 'Amount' : 'Length'}: ${ph(gapSet.has('count') ? 'count' : 'length')}`);
    if (f.length && f.counts.length) req.push(`Amount: ${f.counts.join(', ')}.`);
    if (f.stacks.length) req.push(`Use ${f.stacks.join(', ')}.`);
    else if (mark && gapSet.has('stack')) req.push(`Language / framework: ${ph('stack')}`);
    if (f.languages.length) req.push(f.taskId === 'translate' ? `Translate into ${f.languages.join(', ')}.` : `Write the response in ${f.languages.join(', ')}.`);
    else if (mark && gapSet.has('language')) req.push(`Target language: ${ph('language')}`);
    if (f.times.length) req.push(`Timeframe: ${f.times.join(', ')}.`);
    else if (mark && gapSet.has('time')) req.push(`Timeframe: ${ph('time')}`);
    for (const r of f.requirements) req.push(r);
    for (const r of model.extra || []) req.push(r);
    if (req.length) sections.push({ id: 'requirements', title: 'Requirements', list: req });

    if (f.constraints.length) sections.push({ id: 'constraints', title: 'Constraints', list: f.constraints });

    // How much to steer depends on the model: top reasoning models plan for themselves and do worse when
    // micromanaged; small fast models do better with explicit numbered steps.
    if (isAgent && detail !== 'lean') {
      if (model.agent === 'antigravity') {
        sections.push({ id: 'plan', title: 'Plan', body: 'Start with an implementation plan I can review before you change any code. Then work through it step by step.' });
      } else if (tier === 'frontier') {
        sections.push({ id: 'plan', title: 'Approach', body: 'Work on your own: read what you need, then make the change. Check in only before something that is hard to undo, or if the request could reasonably mean two different things.' });
      } else if (tier === 'fast') {
        sections.push({ id: 'plan', title: 'Steps', numbered: true, list: ['Read the files involved and say in one line what you will change.', 'Make the change in small steps.', 'Run the code or tests after each step.', 'If something fails twice, stop and tell me what you tried.'] });
      } else {
        sections.push({ id: 'plan', title: 'Plan', body: 'Explore the relevant files first, then outline your plan as a short task list before writing code.' });
      }
    } else if (base.steps.length && tier !== 'frontier' && (detail === 'thorough' || (tier === 'fast' && detail !== 'lean'))) {
      sections.push({ id: 'approach', title: tier === 'fast' ? 'Steps' : 'Approach', list: base.steps.map((x) => sentence(x)), numbered: true });
    }
    if (detail !== 'lean') {
      const checks = detail === 'thorough' ? base.checks : base.checks.slice(0, 2);
      const title = isAgent ? 'Acceptance criteria' : tier === 'frontier' ? 'What a great result looks like' : 'Quality bar';
      if (checks.length) sections.push({ id: 'quality', title, list: checks.map((c) => sentence(c)) });
    }
    if (isAgent && detail !== 'lean') {
      sections.push({ id: 'verify', title: 'Verification', body: model.agent === 'antigravity'
        ? 'Run the result and check every acceptance criterion. If there is a UI, verify it in the browser. Finish with a short walkthrough of what changed.'
        : 'Run the code or tests and confirm every acceptance criterion before you finish. Then summarize what you changed and how you verified it.' });
    }

    let fmt = f.formats.length ? f.formats.map((x) => sentence(x)).join(' ') : base.format;
    if (isAgent && codeLike && !f.formats.length) fmt = 'Working changes in the project, plus a short summary of what you changed and how you verified it.';
    sections.push({ id: 'format', title: isAgent ? 'Deliverable' : isPtcf ? 'Format' : 'Output format', body: fmt });

    if (f.source) sections.push({ id: 'input', title: 'Input', source: f.source });
    else if (mark && gapSet.has('source')) sections.push({ id: 'input', title: 'Input', body: ph('source') });

    // Small models lose track of requirements stated early on, so repeat the key ones at the very end.
    if (tier === 'fast' && detail !== 'lean' && !isAgent) {
      const recap = [...req, ...f.constraints].filter((x) => !x.includes('[fill in')).slice(0, 5);
      recap.push('The answer follows the output format above.');
      sections.push({ id: 'final', title: 'Final check', list: recap });
    }

    if (opts.askFirst) {
      const examples = gaps.filter((g) => GAP_INFO[g]).slice(0, 3).map((g) => GAP_INFO[g].ask.replace(/\?$/, ''));
      const ex = examples.length ? ` (for example: ${examples.join('; ')})` : '';
      sections.push({ id: 'before', title: 'Before you begin', body: `Ask me up to 3 short questions about anything important that is missing or unclear${ex}. Wait for my answers, then complete the task.` });
    } else if (detail !== 'lean' && !mark) {
      sections.push({ id: 'before', title: 'Assumptions', body: 'If anything important is missing, make a sensible assumption and state it in one line before your answer.' });
    }
    return sections;
  }

  function renderMarkdown(sections) {
    return sections.map((s) => {
      let body;
      if (s.source !== undefined) body = '"""\n' + s.source + '\n"""';
      else if (s.list) body = s.list.map((x, i) => (s.numbered ? `${i + 1}. ` : '- ') + x).join('\n');
      else body = s.body;
      return `## ${s.title}\n${body}`;
    }).join('\n\n');
  }

  function renderXml(sections) {
    return sections.map((s) => {
      const tag = s.title.toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');
      let body;
      if (s.source !== undefined) body = s.source;
      else if (s.list) body = s.list.map((x, i) => (s.numbered ? `${i + 1}. ` : '- ') + x).join('\n');
      else body = s.body;
      return `<${tag}>\n${body}\n</${tag}>`;
    }).join('\n\n');
  }

  /**
   * Main entry point.
   * opts: { model: model id from models.js, version: version id (optional), detail: 'lean'|'balanced'|'thorough', askFirst: bool, markGaps: bool }
   */
  function refine(raw, opts = {}) {
    const picked = Models.resolve(Models.byId(opts.model) || Models.byId('chatgpt'), opts.version);
    const { model, version, tier } = picked;
    opts = { ...opts, tier };
    const a = analyze(raw);
    const f = a.facts;
    if (!f.hasInput) return { prompt: '', facts: f, marks: a.marks, gaps: [], model, version, tier, suggest: null };
    const gaps = findGaps(f, model.group);
    let prompt;
    if (model.group === 'image') prompt = renderImage(f, model, opts);
    else if (model.group === 'video') prompt = renderVideo(f, model, opts);
    else {
      const sections = buildSections(f, model, opts, gaps);
      prompt = model.style.endsWith('xml') ? renderXml(sections) : renderMarkdown(sections);
    }
    const suggest = (f.taskId === 'image' || f.taskId === 'video') && model.group !== f.taskId ? f.taskId : null;
    return { prompt, facts: f, marks: a.marks, gaps, model, version, tier, suggest };
  }

  // ---------------------------------------------------------------- replies to an AI's message
  // The person pastes an AI's whole message (sometimes with their own question above it), then writes their
  // answers and what they want next. reply() finds what the AI asked and builds a clear reply to send back.

  // "ChatGPT said:", "You said:", "Assistant:" lines, as copying a whole chat gives them
  const SAID_LINE = /^[ \t]*(you|i|me|user|chatgpt|claude|gemini|copilot|grok|deepseek|perplexity|assistant|ai|model)(?:[ \t]+said)?[ \t]*:[ \t]*$/i;
  const LIST_MARK = /^\s*(?:[-*•]|\d{1,2}[.)]|[A-Ha-h][.)]|\([A-Ha-h1-9]\))\s+/;
  const OFFER_RE = /^(?:(?:let me know|tell me) (?:if|whether|which|what|how|when)|if you(?:'d| would)? (?:like|prefer|want)|if you want|i can also|i could also|want me to|shall i|should i)\b/i;
  const RHETORIC_NEXT = /^(?:because|that'?s because|the answer|short answer|simple:|in short)\b/i;
  const ADDRESSED = /\b(?:you|your|prefer|should i|shall i|would you|do you|want|which)\b/i;
  const stripMd = (s) => s.replace(/\*\*|__|`/g, '').replace(/^\s*(?:#{1,6}\s+|>\s*)/, '').replace(/\s+/g, ' ').trim();
  const dropCode = (s) => s.replace(/```[\s\S]*?(?:```|$)/g, '\n'); // questions inside code don't count

  /** The AI's last message, and the person's question above it when the paste has one. */
  function splitConversation(message) {
    const lines = String(message || '').replace(/\r/g, '').split('\n');
    const labels = [];
    lines.forEach((l, i) => { const m = l.match(SAID_LINE); if (m) labels.push({ i, user: /^(?:you|i|me|user)$/i.test(m[1]) }); });
    const lastAi = labels.filter((l) => !l.user).pop();
    if (!lastAi) return { body: lines.join('\n').trim(), asked: '' };
    const end = labels.find((l) => l.i > lastAi.i);
    const body = lines.slice(lastAi.i + 1, end ? end.i : lines.length).join('\n').trim();
    const userBefore = labels.filter((l) => l.user && l.i < lastAi.i).pop();
    const asked = userBefore ? stripMd(lines.slice(userBefore.i + 1, lastAi.i).join(' ')) : '';
    return { body, asked };
  }

  function findQuestions(body) {
    const lines = dropCode(body).split('\n');
    const filled = lines.map((l, i) => (l.trim() ? i : -1)).filter((i) => i >= 0);
    if (!filled.length) return { questions: [], asked: '' };
    const tailFrom = filled[Math.floor(filled.length * 0.6)];
    let found = [];
    lines.forEach((line, i) => {
      if (!line.trim() || /^\s*#{1,6}\s/.test(line)) return; // a heading like "## Why does this happen?" isn't asking you
      const parts = stripMd(line.replace(LIST_MARK, '')).split(/(?<=[.!?])\s+(?=["“(]?[A-Z0-9])/);
      parts.forEach((p, j) => {
        let t = p.replace(/^[-–—:\s]+/, '').trim();
        t = cap(t.replace(/^(?:and|so|also|but|or|plus|then)\s+(?=\S)/i, '')); // "And is it a WordPress site?"
        if (t.length < 6) return;
        const asks = /\?["”)]*$/.test(t);
        const offers = !asks && i >= tailFrom && OFFER_RE.test(t);
        if (!asks && !offers) return;
        if (asks && j + 1 < parts.length && RHETORIC_NEXT.test(parts[j + 1])) return; // "Why? Because…"
        // a line that is only this question (or a list item) is meant for you; one inside an explanation may not be
        const whole = parts.length === 1 || LIST_MARK.test(line);
        found.push({ text: t.length > 260 ? t.slice(0, 257).trimEnd() + '…' : t, line: i, tail: i >= tailFrom, whole });
      });
    });
    // the person's own question, pasted above the AI's answer: "how do I…?" then a longer reply
    let asked = '';
    if (found.length && found[0].line === filled[0] && filled.length >= 4 && !found.some((q) => q.line === filled[1])) {
      asked = found.shift().text;
    }
    // when the AI asks things at the end, questions earlier in its explanation count only if they ask you
    if (found.some((q) => q.tail)) found = found.filter((q) => q.tail || q.whole || ADDRESSED.test(q.text));
    const seen = new Set();
    found = found.filter((q) => { const k = q.text.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
    return { questions: found.slice(-12).map((q) => q.text), asked };
  }

  // Options it offered: "Option A: …", "**Approach 2** — …", or a short numbered or lettered list
  const OPTION_HEAD = /^\s*(?:[-*•]\s*)?(?:#{1,6}\s*)?(?:\*\*|__)?\s*(?:option|approach|choice|plan|path)\s+([A-Ha-h]|[1-9])\b\s*(?:\*\*|__)?\s*[:.)\-–—]?\s*(.*)$/i;
  function optionTitle(rest) {
    let s = rest.trim();
    const bold = s.match(/^\*\*(.+?)\*\*/); // "**Use Redis** — fast" -> "Use Redis"
    s = bold ? bold[1] : s.replace(/\*\*/g, '');
    s = s.split(/\s+[—–-]\s+|:\s|\.\s|\s\(/)[0].replace(/[*_`]/g, '').replace(/[.:]+$/, '').trim();
    return s.length > 70 ? s.slice(0, 67).trimEnd() + '…' : s;
  }
  function findOptions(body) {
    const lines = dropCode(body).split('\n');
    const named = [];
    for (const line of lines) {
      const m = line.match(OPTION_HEAD);
      if (m && m[2].trim() && !named.some((o) => o.key === m[1].toUpperCase())) named.push({ key: m[1].toUpperCase(), title: optionTitle(m[2]) });
    }
    if (named.length >= 2) return named;
    let block = [];
    let best = [];
    for (const line of lines) {
      const m = line.match(/^\s*(\d{1,2}|[A-Ha-h])[.)]\s+(.*)$/);
      if (m) block.push({ key: m[1].toUpperCase(), title: optionTitle(m[2]) });
      else if (line.trim() && !/^\s{2,}/.test(line)) { if (block.length >= 2) best = block; block = []; }
    }
    if (block.length >= 2) best = block;
    return best.length <= 8 ? best : [];
  }

  const ORDINAL = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, '1st': 1, '2nd': 2, '3rd': 3, '4th': 4, '5th': 5, last: -1 };
  const CHOOSES = /\b(?:option|approach|choice|prefer|which|choose|pick|go with|or)\b/i;
  /** "option b", "the second one", or just "2" when the question was a choice -> that option */
  function optionRef(answer, options, question) {
    if (!options.length) return null;
    const t = answer.toLowerCase();
    let m = t.match(/\b(?:option|approach|choice|plan|path|number|#)\s*([a-h1-9])\b/);
    if (!m && CHOOSES.test(question || '')) m = t.match(/^\s*([a-h1-9])\s*[.)!]?\s*$/);
    let idx = -1;
    if (m) idx = options.findIndex((o) => o.key.toLowerCase() === m[1]);
    else if (t.split(/\s+/).length <= 6 || /\b(?:go with|pick|choose|prefer|option|approach|one)\b/.test(t)) {
      m = t.match(/\b(?:the\s+)?(first|second|third|fourth|fifth|last|1st|2nd|3rd|4th|5th)(?:\s+(?:one|option|approach|choice))?\b/);
      if (m) idx = ORDINAL[m[1]] === -1 ? options.length - 1 : ORDINAL[m[1]] - 1;
    }
    if (!m || idx < 0 || idx >= options.length) return null;
    const o = options[idx];
    return { match: m[0].trim(), label: `option ${o.key}${o.title ? ` (${o.title})` : ''}` };
  }

  const YES_WORDS = String.raw`y|ya|yes|yeah|yea|yep|yup|sure|ok|okay|k|of course|definitely|absolutely|please|please do|go ahead|do it|sounds good|correct|right|exactly|that works|perfect`;
  const NO_WORDS = String.raw`n|no|nope|nah|no thanks|no thank you|thanks|not now|not needed|skip(?: it)?|don'?t|leave it|not really`;
  const YES_RE = new RegExp(String.raw`^(?:(?:${YES_WORDS})[\s,.!]*){1,3}$`, 'i'); // "yeah sure", "yes please!"
  const NO_RE = new RegExp(String.raw`^(?:n|no|nope|nah)\b[\s,.!]*(?:(?:${NO_WORDS})[\s,.!]*){0,2}$|^(?:${NO_WORDS})[\s,.!]*$`, 'i');
  const EXTRA_RE = /^(?:also|and also|plus|additionally|btw|by the way|oh and|one more thing|another thing|p\.?s\.?)\b[,:]?\s*/i;

  function tidyAnswer(a, options, question) {
    let s = a.trim().replace(/^[-*•]\s*/, '').replace(/[,;]+$/, '');
    if (!s) return '';
    if (YES_RE.test(s)) return 'Yes.';
    if (NO_RE.test(s)) return 'No.';
    s = normalize(s).text;
    const ref = optionRef(s, options, question);
    if (ref) s = s.replace(ref.match, ref.label);
    return sentence(properNouns(s));
  }
  const tidyLine = (s) => sentence(properNouns(normalize(s.replace(EXTRA_RE, '').trim()).text));

  /** Split off "also …" requests that ride along with an answer. */
  function splitExtras(text) {
    const bits = text.split(/(?<=[.!?])\s+|\n+|,\s*(?=(?:and\s+)?also\b|plus\b|btw\b)/i).map((b) => b.trim()).filter(Boolean);
    const main = [];
    const extra = [];
    for (const b of bits) (EXTRA_RE.test(b) && (main.length || bits.length > 1) ? extra : main).push(b);
    return { main: main.join(' '), extra };
  }

  /** "1. react 2) yes", or lines starting "1 …", "2 …" -> answers by number */
  function numberedAnswers(text, count) {
    const tries = [
      /(^|\n)[ \t]*(?:q(?:uestion)?\s*)?(\d{1,2})(?:[ \t]*[.):\-–][ \t]*|[ \t]+(?=\S))|[ \t,;]+(?:q(?:uestion)?\s*)?(\d{1,2})[ \t]*[.):\-–][ \t]+/gi,
      /(^|\s)(\d)\s+(?=\S)/g, // "1 react 2 yes": only when it gives exactly one answer per question
    ];
    for (const [k, re] of tries.entries()) {
      const marks = [];
      let m;
      while ((m = re.exec(text))) {
        const n = Number(m[2] || m[3]);
        if (n !== marks.length + 1) continue;
        if (n === 1 && text.slice(0, m.index).trim()) continue;
        marks.push({ n, at: m.index, end: m.index + m[0].length });
      }
      if (marks.length < 2 || (k === 1 && marks.length !== count)) continue;
      return marks.map((mk, i) => ({ n: mk.n, text: text.slice(mk.end, i + 1 < marks.length ? marks[i + 1].at : text.length).trim() }));
    }
    return null;
  }

  function parseAnswer(answer, questions, options) {
    const text = answer.replace(/\r/g, '').trim();
    const Q = questions.length;
    const answers = new Array(Q).fill('');
    const extras = [];
    if (!Q) return { answers, extras, mapped: true, follow: text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean) };
    const take = (i, raw) => { const s = splitExtras(raw); answers[i] = tidyAnswer(s.main, options, questions[i]); extras.push(...s.extra); };
    const num = numberedAnswers(text, Q);
    if (num) {
      for (const p of num) { if (p.n <= Q) take(p.n - 1, p.text); else extras.push(p.text); }
      return { answers, extras, mapped: true };
    }
    if (Q === 1) { take(0, text); return { answers, extras, mapped: true }; }
    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const core = lines.filter((l) => !EXTRA_RE.test(l));
    // one line per question, in order; a few short lines for more questions answer the first ones
    if (core.length === Q || (core.length >= 2 && core.length < Q && core.every((l) => l.split(/\s+/).length <= 8))) {
      core.forEach((l, i) => take(i, l));
      extras.push(...lines.filter((l) => EXTRA_RE.test(l)));
      return { answers, extras, mapped: true };
    }
    // "react, yes" -> one short answer per question, in order. From an "also …" on, the rest is one extra request.
    const bits = [];
    const extraBits = [];
    for (const line of lines) {
      if (EXTRA_RE.test(line)) { extraBits.push(line); continue; }
      const parts = line.split(/\s*[,;]\s*/).map((x) => x.trim()).filter(Boolean);
      const k = parts.findIndex((x) => EXTRA_RE.test(x));
      if (k >= 0) { bits.push(...parts.slice(0, k)); extraBits.push(parts.slice(k).join(', ')); } else bits.push(...parts);
    }
    if (bits.length === Q && bits.every((x) => x.split(/\s+/).length <= 8)) {
      bits.forEach((x, i) => { answers[i] = tidyAnswer(x, options, questions[i]); });
      extras.push(...extraBits);
      return { answers, extras, mapped: true };
    }
    // can't tell which answer goes with which question: keep the person's words together, the AI will match them
    return { answers, extras, mapped: false, free: text.split(/\n+/).map((l) => tidyLine(l)).join('\n') };
  }

  const REVISE_RE = /^(?:make|shorten|lengthen|rewrite|reword|change|fix|remove|delete|drop|add|replace|use|keep|translate|simplify|expand|cut|turn|redo|update|format|put|move|split|merge|rename)\b/i;

  function renderReply(r, model, opts) {
    const xml = /xml/.test(model.style);
    const agent = model.group === 'agent';
    const lean = opts.detail === 'lean';
    const include = !!opts.include;
    const its = include ? 'its' : 'your';
    const out = [];
    let prefix = '';
    if (include) {
      const head = ['Below is the last message from an AI assistant I was working with. Continue from where it left off, using my reply after it.'];
      if (r.asked) head.push(`My question to it was: ${r.asked}`);
      head.push(xml ? `<previous_message>\n${r.body}\n</previous_message>` : `Its message:\n"""\n${r.body}\n"""`);
      prefix = head.join('\n\n') + '\n\n';
    }
    const Q = r.questions.length;
    const unanswered = opts.markGaps !== false ? '[fill in: your answer]' : 'Use your best judgment.';
    if (Q === 1 && r.mapped) {
      out.push(`${include ? 'It' : 'You'} asked: ${r.questions[0]}\nMy answer: ${r.answers[0] || unanswered}`);
    } else if (Q && r.mapped) {
      out.push(`Answers to ${its} questions:\n` +
        r.questions.map((q, i) => (lean ? `${i + 1}. ${q} ${r.answers[i] || unanswered}` : `${i + 1}. ${q}\n   ${r.answers[i] || unanswered}`)).join('\n'));
    } else if (Q) {
      out.push(`${include ? 'Its' : 'Your'} questions:\n${r.questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`);
      out.push(`My answers:\n${r.free}`);
    } else if (r.follow.length) {
      const items = r.follow.map(tidyLine);
      const revise = REVISE_RE.test(normalize(r.follow[0]).text.replace(EXTRA_RE, ''));
      const lead = include ? 'What I want now:' : revise ? `Please update ${its} last answer:` : `Following up on ${its} last answer:`;
      out.push(items.length === 1 ? `${lead}\n${items[0]}` : `${lead}\n${items.map((s) => `- ${s}`).join('\n')}`);
      if (revise && !lean) out.push('Keep everything else as it was.');
    }
    if (r.extras.length) out.push(`Also:\n${r.extras.map((e) => `- ${tidyLine(e)}`).join('\n')}`);
    if (!lean && Q) out.push(agent ? 'Go ahead and continue the work with these answers.' : 'Continue with these answers in mind.');
    if (!lean && opts.tier === 'fast') out.push("Apply every answer and request above, and don't change anything I didn't ask about.");
    if (opts.detail === 'thorough') out.push('Before you reply, check that you followed every answer and request above.');
    if (opts.askFirst) out.push('If anything is still unclear, ask me before you continue.');
    return { prefix, prompt: prefix + out.join('\n\n') };
  }

  /**
   * Reply to an AI's message. `message` is what the AI wrote (pasted whole), `answer` is what the person
   * wants to say. opts: model, version, detail, markGaps, askFirst, include (quote their message, for a new chat).
   */
  function reply(message, answer, opts = {}) {
    const { model, version, tier } = Models.resolve(Models.byId(opts.model) || Models.byId('chatgpt'), opts.version);
    const convo = splitConversation(message);
    const found = findQuestions(convo.body);
    const options = findOptions(convo.body);
    const firstLine = (l) => { const t = stripMd(l.replace(LIST_MARK, '')); return t.length > 2 && t !== found.asked; };
    const excerpt = stripMd((dropCode(convo.body).split('\n').find(firstLine) || '').replace(LIST_MARK, ''));
    const info = { questions: found.questions, options, excerpt: excerpt.length > 160 ? excerpt.slice(0, 157).trimEnd() + '…' : excerpt, answered: 0, extras: 0, mapped: true };
    const base = { facts: null, marks: [], gaps: [], model, version, tier, suggest: null, reply: info, prefix: '', prompt: '' };
    if (!String(answer || '').trim() || !convo.body) return base;
    const parsed = parseAnswer(answer, found.questions, options);
    const r = { ...parsed, questions: found.questions, body: convo.body, asked: convo.asked || found.asked };
    const { prefix, prompt } = renderReply(r, model, { ...opts, tier });
    info.answered = parsed.mapped ? parsed.answers.filter(Boolean).length : 0;
    info.extras = parsed.extras.length;
    info.mapped = parsed.mapped;
    return { ...base, prefix, prompt };
  }

  /** Does pasted text read like an AI's answer rather than a request? (Only used to offer replying to it.) */
  function looksLikeAiReply(text) {
    const t = String(text || '').trim();
    if (t.split(/\s+/).length < 25) return false;
    let score = 0;
    if (t.split('\n').some((l) => SAID_LINE.test(l))) score += 3;
    const voice = [/\b(?:would you like|do you want|want me to|shall i|should i)\b/i, /\blet me know\b/i, /\bhere(?:'s| is| are)\b/i,
      /\b(?:i can (?:also )?(?:help|build|write|draft|make|create|do)|i(?:'ve| have) (?:found|made|updated|added|written)|i found|i'?d (?:recommend|suggest)|i recommend|i suggest)\b/i,
      /\b(?:great question|happy to help|hope this helps|feel free to|you can (?:use|try|copy))\b/i, /\b(?:a (?:few|couple of) questions|before i (?:start|write|begin))\b/i];
    const hits = voice.filter((re) => re.test(t)).length;
    if (hits) score += hits > 1 ? 3 : 2;
    if (/^\s*#{1,3}\s|\*\*[^*\n]+\*\*/m.test(t)) score += 1;
    if (/^\s*(?:[-*•]|\d+\.)\s+/m.test(t)) score += 1;
    if (/[?!]\s*$/.test(t)) score += 1;
    if (/^(?:i|i'm|im|my|we|please|can you|could you|write|make|create|build|help)\b/i.test(t)) score -= 2; // reads like a request
    return score >= 3;
  }

  return { refine, reply, looksLikeAiReply, analyze, normalize, GAP_INFO, TASKS };
});
