/* Interface language: English or Georgian (ქართული).
   Every string is keyed by its English text, so anything without a translation shows in English.
   A key may carry a context after "|" ("For|audience") when one English word needs two translations.
   The prompts OpenPrompt writes stay in English: that is the language AI models understand best. */
(function (root) {
  'use strict';

  const KA = {
    // sidebar
    'History': 'ისტორია',
    'New prompt': 'ახალი პრომპტი',
    'New prompt (Ctrl+N)': 'ახალი პრომპტი (Ctrl+N)',
    'Recent': 'ისტორია',
    'Your prompts show up here.': 'შენი პრომპტები აქ გამოჩნდება.',
    'Update available': 'ხელმისაწვდომია განახლება',
    'Later': 'მოგვიანებით',
    'Update': 'განახლება',
    'Helper AI: a free model on your own computer that polishes prompts and translates Georgian':
      'დამხმარე AI: უფასო მოდელი შენს კომპიუტერზე, რომელიც პრომპტებს ხვეწს და ქართულს თარგმნის',
    'Helper AI': 'დამხმარე AI',
    'Off': 'გამორთულია',
    'Support OpenPrompt (www.kisa.ge/donate/zhg15pbjbz)': 'OpenPrompt-ის მხარდაჭერა (www.kisa.ge/donate/zhg15pbjbz)',
    'Donate me': 'მხარდაჭერა',
    'Settings (Ctrl+,)': 'პარამეტრები (Ctrl+,)',
    'Settings': 'პარამეტრები',
    'Minimize': 'ჩაკეცვა',
    'Maximize': 'გადიდება',
    'Restore': 'აღდგენა',
    'Close': 'დახურვა',

    // writing a prompt
    'What should the AI do?': 'რა უნდა გააკეთოს AI-მ?',
    "Write it the way you'd say it. OpenPrompt turns it into a prompt the model understands.":
      'დაწერე ისე, როგორც იტყოდი. OpenPrompt ამას ისეთ პრომპტად აქცევს, რომელსაც მოდელი კარგად გაიგებს.',
    "Replying to an AI's message": 'პასუხი AI-ის შეტყობინებაზე',
    'Change the pasted message': 'ჩასმული შეტყობინების შეცვლა',
    'Edit': 'შეცვლა',
    'Stop replying': 'პასუხის გაუქმება',
    "The AI's message": 'AI-ის შეტყობინება',
    "Paste the AI's whole message here. OpenPrompt finds its questions.":
      'ჩასვი აქ AI-ის მთლიანი შეტყობინება. OpenPrompt მასში კითხვებს იპოვის.',
    'Include its message in the prompt, for a new chat or a different AI':
      'მისი შეტყობინებაც ჩაიწეროს პრომპტში (ახალი ჩატისთვის ან სხვა AI-სთვის)',
    'Your request': 'შენი მოთხოვნა',
    'Describe what you want, in English or Georgian. Typos are fine.':
      'აღწერე, რა გინდა, ქართულად ან ინგლისურად. შეცდომები არაფერს უშლის.',
    'For': 'ვისთვის',
    "The AI you're writing this prompt for (Ctrl+K)": 'AI, რომლისთვისაც ამ პრომპტს წერ (Ctrl+K)',
    'Kind of AI': 'AI-ის ტიპი',
    'AI models': 'AI მოდელები',
    'Which version of this AI you use. Top models get a leaner prompt, fast ones get step-by-step instructions.':
      'ამ AI-ის რომელ ვერსიას იყენებ. ძლიერ მოდელებს უფრო მოკლე პრომპტი ეძლევა, სწრაფებს კი ნაბიჯ-ნაბიჯ ინსტრუქციები.',
    'How detailed the prompt should be': 'რამდენად დეტალური იყოს პრომპტი',
    'Options': 'ოფციები',
    'Mark missing info': 'გამოტოვებულის მონიშვნა',
    'Add [fill in] placeholders for important gaps': 'მნიშვნელოვანი ხარვეზები [fill in]-ით მოინიშნება',
    'Add [fill in] placeholders for important gaps.': 'მნიშვნელოვანი ხარვეზები [fill in]-ით მოინიშნება.',
    'Ask me questions first': 'ჯერ კითხვები დამისვას',
    'Tell the AI to ask before it starts': 'AI დაწყებამდე დაგისვამს კითხვებს',
    'Tell the AI to ask before it starts.': 'AI დაწყებამდე დაგისვამს კითხვებს.',
    'Reply to an AI: paste its message, then write your answers': 'უპასუხე AI-ს: ჩასვი მისი შეტყობინება, მერე დაწერე შენი პასუხები',
    'Reply': 'პასუხი',
    'Your prompt': 'შენი პრომპტი',
    'Draft': 'მონახაზი',
    'Improved': 'გაუმჯობესებული',
    'Improve this prompt with your helper AI (Ctrl+Shift+Enter)': 'პრომპტის გაუმჯობესება დამხმარე AI-ით (Ctrl+Shift+Enter)',
    'Improve with AI': 'AI-ით გაუმჯობესება',
    'Copy (Ctrl+Enter)': 'კოპირება (Ctrl+Enter)',
    'Copy': 'კოპირება',
    'Copied': 'დაკოპირდა',
    'Lean': 'მოკლე',
    'Balanced': 'საშუალო',
    'Thorough': 'დეტალური',
    'Just the essentials': 'მხოლოდ მთავარი',
    'Adds context and a quality bar': 'ემატება კონტექსტი და ხარისხის მოთხოვნები',
    'Adds steps and a full checklist': 'ემატება ნაბიჯები და სრული შესამოწმებელი სია',
    'Chat': 'ჩატი',
    'Coding agents': 'კოდის აგენტები',
    'Image': 'სურათი',
    'Video': 'ვიდეო',
    'Leaner prompt': 'მოკლე პრომპტი',
    'Step by step': 'ნაბიჯ-ნაბიჯ',

    // what OpenPrompt understood
    'Role': 'როლი',
    'For|audience': 'აუდიტორია',
    'Tone': 'ტონი',
    'Length': 'სიგრძე',
    'Amount': 'რაოდენობა',
    'Time': 'დრო',
    'Format': 'ფორმატი',
    'Stack': 'სტეკი',
    'Language': 'ენა',
    'Goal': 'მიზანი',
    'found': 'ნაპოვნია',
    '1 rule': '1 წესი',
    '{n} rules': '{n} წესი',
    'Fixed': 'გასწორდა',
    'Translation': 'თარგმანი',
    'Coding': 'კოდი',
    'Summary': 'შეჯამება',
    'Rewrite / edit': 'გადაწერა / რედაქტირება',
    'Email / message': 'წერილი / შეტყობინება',
    'Writing': 'ტექსტი',
    'Plan': 'გეგმა',
    'Brainstorm': 'იდეები',
    'Analysis': 'ანალიზი',
    'Explanation': 'ახსნა',
    'Data': 'მონაცემები',
    'General': 'ზოგადი',
    'This looks like a message from an AI.': 'ეს AI-ის შეტყობინებას ჰგავს.',
    'Reply to it': 'პასუხის დაწერა',
    'This looks like an image request.': 'ეს სურათის მოთხოვნას ჰგავს.',
    'This looks like a video request.': 'ეს ვიდეოს მოთხოვნას ჰგავს.',
    'Use {name}': 'გამოიყენე {name}',
    'It asked': 'მისი კითხვა',
    'It asked {n} questions': 'მან {n} კითხვა დასვა',
    "It didn't ask anything. Write what you want it to do next.": 'კითხვა არ დაუსვამს. დაწერე, რა უნდა გააკეთოს შემდეგ.',
    'Then write your answer here.': 'მერე აქ დაწერე შენი პასუხი.',
    'Answer by number (1. … 2. …) and add anything else you want.': 'უპასუხე ნომრებით (1. … 2. …) და დაამატე, რაც კიდევ გინდა.',
    'Your answer, and anything else you want.': 'შენი პასუხი და ყველაფერი, რაც კიდევ გინდა.',
    'What should it do next?': 'რა უნდა გააკეთოს შემდეგ?',
    '{a} of {q} answered': '{q}-დან {a} პასუხგაცემულია',
    '1 question': '1 კითხვა',
    '{n} questions': '{n} კითხვა',
    'answered together': 'ერთად პასუხგაცემული',
    '1 more request': 'კიდევ 1 მოთხოვნა',
    '{n} more requests': 'კიდევ {n} მოთხოვნა',

    // the finished prompt
    'Prompt for {name}': 'პრომპტი {name}-სთვის',
    'Reply for {name}': 'პასუხი {name}-სთვის',
    '{model} is thinking…': '{model} ფიქრობს…',
    'Improving with {model}…': '{model} აუმჯობესებს…',
    'Improved by {model}': 'გააუმჯობესა: {model}',
    'Instant draft': 'სწრაფი მონახაზი',
    'Stop': 'შეჩერება',
    'Improve again': 'ხელახლა გაუმჯობესება',
    'Improve with {model}': '{model}-ით გაუმჯობესება',
    '{model}, your helper AI, rewrites this draft to make it even better (Ctrl+Shift+Enter)':
      '{model}, შენი დამხმარე AI, ამ მონახაზს გადაწერს და კიდევ უფრო გააუმჯობესებს (Ctrl+Shift+Enter)',
    'Set up a free helper AI, like Gemma on your own computer, to polish prompts even further':
      'დააყენე უფასო დამხმარე AI (მაგალითად Gemma შენს კომპიუტერზე), რომ პრომპტები კიდევ უფრო დაიხვეწოს',
    'Add missing info': 'დაამატე გამოტოვებული',
    'Audience': 'აუდიტორია',
    'Context': 'კონტექსტი',
    'Text': 'ტექსტი',
    'Timeframe': 'ვადა',
    'Count': 'რაოდენობა',
    'Style': 'სტილი',
    'Aspect': 'პროპორცია',
    'Duration': 'ხანგრძლივობა',
    'Who is this for?': 'ვისთვისაა?',
    'What tone or style?': 'რა ტონი ან სტილი?',
    'How long should it be?': 'რა სიგრძის უნდა იყოს?',
    'What should this achieve?': 'რას უნდა მიაღწიოს?',
    'Which language or framework?': 'რომელი ენა ან ფრეიმვორკი?',
    'Paste the relevant code or error message': 'ჩასვი შესაბამისი კოდი ან შეცდომის ტექსტი',
    'Paste the text to work on': 'ჩასვი ტექსტი, რომელზეც უნდა იმუშაოს',
    'Into which language?': 'რომელ ენაზე?',
    'Over what timeframe?': 'რა ვადაში?',
    'How many?': 'რამდენი?',
    'Visual style, e.g. photorealistic, watercolor, 3D render': 'ვიზუალური სტილი, მაგ. ფოტორეალისტური, აკვარელი, 3D რენდერი',
    'Shape: square, wide, or tall?': 'ფორმა: კვადრატი, განიერი თუ მაღალი?',
    'How many seconds?': 'რამდენი წამი?',
    '{a} → {b} words': '{a} → {b} სიტყვა',
    'Reply to an AI': 'პასუხი AI-ს',
    'Reply: ': 'პასუხი: ',

    // version notes in the version menu
    'Most capable, reasons before answering': 'ყველაზე ძლიერი, პასუხამდე ფიქრობს',
    'Balance of smarts and speed': 'ჭკუისა და სისწრაფის ბალანსი',
    'Fastest, for simple tasks': 'ყველაზე სწრაფი, მარტივი ამოცანებისთვის',
    'Most capable, for the hardest work': 'ყველაზე ძლიერი, ურთულესი სამუშაოსთვის',
    'Smartest for everyday complex work': 'ყველაზე ჭკვიანი ყოველდღიური რთული სამუშაოსთვის',
    'Fast and capable': 'სწრაფი და ძლიერი',
    'Strongest reasoning': 'ყველაზე ძლიერი მსჯელობა',
    'Frontier smarts, faster': 'უმაღლესი დონე, უფრო სწრაფად',
    'Fastest, for everyday tasks': 'ყველაზე სწრაფი, ყოველდღიური ამოცანებისთვის',
    'Most capable': 'ყველაზე ძლიერი',
    'Most capable, thinks first': 'ყველაზე ძლიერი, ჯერ ფიქრობს',
    'Fast and cheap': 'სწრაფი და იაფი',
    'Detailed visual work': 'დეტალური ვიზუალური სამუშაო',
    'Fast iteration': 'სწრაფი ვარიაციები',
    'Newest, up to 8K': 'უახლესი, 8K-მდე',
    'Detailed, up to 4K': 'დეტალური, 4K-მდე',
    'Stable all-rounder': 'სტაბილური და უნივერსალური',
    'Fastest and cheapest': 'ყველაზე სწრაფი და იაფი',
    'Most powerful': 'ყველაზე მძლავრი',
    'Lighter, runs on more PCs': 'მსუბუქი, მეტ კომპიუტერზე ეშვება',
    'Fastest, 4 steps': 'ყველაზე სწრაფი, 4 ნაბიჯი',
    'Newest, up to 4K': 'უახლესი, 4K-მდე',
    'Fast, open weights': 'სწრაფი, ღია წონებით',
    'Proven all-rounder': 'გამოცდილი და უნივერსალური',
    'Precise edits': 'ზუსტი რედაქტირება',
    'Style presets and negative prompts': 'სტილის შაბლონები და ნეგატიური პრომპტები',
    'Best quality, with sound': 'საუკეთესო ხარისხი, ხმით',
    'Faster and cheaper': 'უფრო სწრაფი და იაფი',
    'Up to 15 seconds, with sound': '15 წამამდე, ხმით',
    'Best quality': 'საუკეთესო ხარისხი',
    'Fastest, image to video': 'ყველაზე სწრაფი, სურათიდან ვიდეო',
    'Newest, with sound': 'უახლესი, ხმით',
    'Multi-shot scenes': 'მრავალკადრიანი სცენები',
    'Quick, playful clips': 'სწრაფი, მხიარული კლიპები',
    '5 to 15 seconds, with sound': '5-დან 15 წამამდე, ხმით',

    // helper AI
    '{model} · ready': '{model} · მზადაა',
    'Connecting to {host}…': 'უკავშირდება {host}-ს…',
    "Can't reach {host} · retrying": '{host} მიუწვდომელია · ისევ ცდის',
    "Can't reach it right now": 'ახლა მიუწვდომელია',
    'Off · free to set up': 'გამორთულია · უფასოდ ყენდება',
    'The helper AI returned an empty answer. Try again or pick another helper model.':
      'დამხმარე AI-მ ცარიელი პასუხი დააბრუნა. სცადე ხელახლა ან აირჩიე სხვა დამხმარე მოდელი.',
    'This computer': 'ეს კომპიუტერი',
    'Other computer': 'სხვა კომპიუტერი',
    'Other': 'სხვა',
    'Which computer runs it': 'რომელ კომპიუტერზე მუშაობს',
    'Which computer runs the helper AI': 'რომელ კომპიუტერზე მუშაობს დამხმარე AI',
    'Set up both, then switch between them at the bottom left or with Ctrl+Shift+H.': 'დააყენე ორივე და გადართე ქვემოთ მარცხნივ ან Ctrl+Shift+H-ით.',
    'Run the helper AI on: {name} (Ctrl+Shift+H switches)': 'დამხმარე AI იმუშავებს აქ: {name} (გადართვა: Ctrl+Shift+H)',
    'Open LM Studio or Ollama': 'გახსენი LM Studio ან Ollama',
    'Its name': 'მისი სახელი',
    'shown on the switch': 'გადამრთველზე გამოჩნდება',
    'Leave empty to find it automatically': 'ცარიელს თუ დატოვებ, თვითონ იპოვის',
    "Enter the other computer's address, or its SSH login below.": 'შეიყვანე სხვა კომპიუტერის მისამართი ან ქვემოთ მისი SSH ლოგინი.',
    'Server address': 'სერვერის მისამართი',
    'Connect': 'დაკავშირება',
    'API key': 'API გასაღები',
    'optional, only if your server asks for one': 'არასავალდებულო, მხოლოდ თუ სერვერი ითხოვს',
    'Leave empty for Ollama and LM Studio': 'Ollama-სა და LM Studio-სთვის ცარიელი დატოვე',
    'Helper model': 'დამხმარე მოდელი',
    'Connect to a server first': 'ჯერ სერვერს დაუკავშირდი',
    "Don't have a local AI yet? It's free": 'ჯერ არ გაქვს ლოკალური AI? უფასოა',
    "The model runs on your own computer, so it's free and your text stays with you. Without one, OpenPrompt still writes prompts with its own rules.":
      'მოდელი შენსავე კომპიუტერზე მუშაობს, ამიტომ უფასოა და შენი ტექსტი შენთან რჩება. მის გარეშეც OpenPrompt პრომპტებს საკუთარი წესებით წერს.',
    'The server only accepts its own computer (SSH tunnel)': 'სერვერი მხოლოდ საკუთარ კომპიუტერს უშვებს (SSH გვირაბი)',
    'For servers like LM Studio Bionic. OpenPrompt opens a private, encrypted tunnel to that computer and keeps it open while the app runs. That computer needs Remote Login (SSH) turned on.':
      'LM Studio Bionic-ის მსგავსი სერვერებისთვის. OpenPrompt იმ კომპიუტერამდე პირად, დაშიფრულ გვირაბს ხსნის და სანამ აპი ჩართულია, ღიად ინახავს. იმ კომპიუტერზე ჩართული უნდა იყოს Remote Login (SSH).',
    'SSH login': 'SSH ლოგინი',
    'Server port': 'სერვერის პორტი',
    'Connecting to another computer, like a Mac mini': 'სხვა კომპიუტერთან დაკავშირება, მაგალითად Mac mini-სთან',
    'Away from home, a private network app like Tailscale lets this computer reach it safely.':
      'სახლის გარეთ Tailscale-ის მსგავსი პირადი ქსელის აპი ამ კომპიუტერს მასთან უსაფრთხოდ დააკავშირებს.',
    'Turn off': 'გამორთვა',
    'Cancel': 'გაუქმება',
    'Save': 'შენახვა',
    'Connected. 1 model available.': 'დაკავშირებულია. ხელმისაწვდომია 1 მოდელი.',
    'Connected. {n} models available.': 'დაკავშირებულია. ხელმისაწვდომია {n} მოდელი.',
    'Opening the tunnel…': 'გვირაბი იხსნება…',
    'Tunnel open.': 'გვირაბი ღიაა.',
    'The tunnel is closed.': 'გვირაბი დახურულია.',
    'Opening a tunnel to {login}…': 'იხსნება გვირაბი {login}-მდე…',
    "Couldn't open a tunnel to {login}.": 'გვირაბი {login}-მდე ვერ გაიხსნა.',
    'Looking on this computer…': 'ვეძებ ამ კომპიუტერზე…',
    'Found a server on this computer with 1 model.': 'ამ კომპიუტერზე ნაპოვნია სერვერი 1 მოდელით.',
    'Found a server on this computer with {n} models.': 'ამ კომპიუტერზე ნაპოვნია სერვერი {n} მოდელით.',
    'No local AI found on this computer. Start one (see below) and press Connect.':
      'ამ კომპიუტერზე ლოკალური AI ვერ მოიძებნა. ჩართე (იხილე ქვემოთ) და დააჭირე „დაკავშირებას“.',
    'Connecting…': 'უკავშირდება…',
    'Connected, but the server has no models loaded.': 'დაკავშირებულია, მაგრამ სერვერზე არცერთი მოდელი არ არის ჩატვირთული.',

    // Georgian → English
    'ქართული → English': 'ქართული → ინგლისური',
    'Set up helper AI': 'დამხმარე AI-ის დაყენება',
    'Translating Georgian needs the helper AI, a free model on your own computer like Gemma.':
      'ქართულის სათარგმნად დამხმარე AI გჭირდება: უფასო მოდელი შენს კომპიუტერზე, მაგალითად Gemma.',
    'Try again': 'ხელახლა ცდა',
    'Translation failed.': 'თარგმნა ვერ მოხერხდა.',
    'Translated by {model}': 'თარგმნა: {model}',
    'Translating with {model}…': '{model} თარგმნის…',
    'The helper AI returned an empty translation.': 'დამხმარე AI-მ ცარიელი თარგმანი დააბრუნა.',
    'Translation stopped.': 'თარგმნა შეწყდა.',

    // updates
    'OpenPrompt {version} is ready to install.': 'OpenPrompt {version} მზადაა დასაყენებლად.',
    'Updating to {version}': 'ახლდება {version}-მდე',
    'Downloading…': 'იტვირთება…',
    'Downloading… {percent}%': 'იტვირთება… {percent}%',
    "Couldn't update": 'განახლება ვერ მოხერხდა',
    'Downloaded and verified. Test copies stop here.': 'ჩამოიტვირთა და შემოწმდა. სატესტო ასლი აქ ჩერდება.',
    'Installing. OpenPrompt will reopen.': 'ყენდება. OpenPrompt თავიდან გაიხსნება.',

    // settings
    'Settings sections': 'პარამეტრების განყოფილებები',
    'Visual': 'გარეგნობა',
    'About': 'შესახებ',
    'Close settings': 'პარამეტრების დახურვა',
    'Interface language': 'ინტერფეისის ენა',
    'The prompts it writes stay in English, the language AI models understand best.':
      'მზა პრომპტები ინგლისურად რჩება: ამ ენას AI მოდელები ყველაზე კარგად იგებენ.',
    'Prompts': 'პრომპტები',
    'How prompts are written. The same choices are in the bar under the text box.':
      'როგორ იწერება პრომპტები. იგივე არჩევანი ტექსტის ველის ქვემოთაცაა.',
    'Detail': 'დეტალურობა',
    'Start a new prompt after copying': 'კოპირების შემდეგ ახალი პრომპტის დაწყება',
    'The text box clears once the prompt is copied.': 'პრომპტის დაკოპირებისას ტექსტის ველი გასუფთავდება.',
    'Recents': 'ისტორია',
    'Save my prompts in Recents': 'პრომპტების შენახვა ისტორიაში',
    "When off, new prompts aren't saved. The ones already there stay until you clear them.":
      'გამორთვისას ახალი პრომპტები აღარ შეინახება. უკვე შენახულები დარჩება, სანამ არ გაასუფთავებ.',
    "Delete them all? This can't be undone.": 'წავშალო ყველა? ამას ვეღარ დააბრუნებ.',
    'Delete': 'წაშლა',
    'Clear Recents': 'ისტორიის გასუფთავება',
    'No saved prompts': 'შენახული პრომპტი არ არის',
    '1 saved prompt': '1 შენახული პრომპტი',
    '{n} saved prompts': '{n} შენახული პრომპტი',
    'Theme': 'თემა',
    'Mode': 'რეჟიმი',
    'System': 'სისტემური',
    'Light': 'ღია',
    'Dark': 'მუქი',
    'Accent colour': 'აქცენტის ფერი',
    'Used for the main buttons and switches.': 'მთავარი ღილაკებისა და გადამრთველების ფერი.',
    'Neutral': 'ნეიტრალური',
    'Blue': 'ლურჯი',
    'Green': 'მწვანე',
    'Violet': 'იისფერი',
    'Rose': 'ვარდისფერი',
    'Amber': 'ქარვისფერი',
    'Display': 'ეკრანი',
    'Text size': 'ტექსტის ზომა',
    'Prompt font': 'პრომპტის შრიფტი',
    'How the finished prompt is shown.': 'როგორ გამოჩნდება მზა პრომპტი.',
    'Monospace': 'თანაბარი სიგანის',
    'Regular': 'ჩვეულებრივი',
    'Reduce motion': 'ანიმაციის შემცირება',
    "Fewer animations. Windows' own setting is always respected.": 'ნაკლები ანიმაცია. Windows-ის საკუთარი პარამეტრი ყოველთვის გაითვალისწინება.',
    'While you type': 'აკრეფისას',
    'Highlight what OpenPrompt understood': 'იმის მონიშვნა, რაც OpenPrompt-მა გაიგო',
    'Audience, tone, length, format and rules get a soft colour.': 'აუდიტორია, ტონი, სიგრძე, ფორმატი და წესები ღია ფერით მოინიშნება.',
    'Mark typos and filler words': 'შეცდომებისა და ზედმეტი სიტყვების მონიშვნა',
    'Typos get a wavy underline, filler is struck through.': 'შეცდომას ტალღოვანი ხაზი გაესმება, ზედმეტი სიტყვა გადაიხაზება.',
    'Turns what you write into clear prompts for ChatGPT, Claude, Gemini, coding agents, image and video models. Free and open source (MIT license), made by nightforge-apps.':
      'რასაც წერ, მკაფიო პრომპტად აქცევს ChatGPT-ის, Claude-ის, Gemini-ის, კოდის აგენტების, სურათისა და ვიდეოს მოდელებისთვის. უფასო და ღია კოდის (MIT ლიცენზია), შექმნილია nightforge-apps-ის მიერ.',
    'Version {version}': 'ვერსია {version}',
    'GitHub page': 'GitHub გვერდი',
    'Updates': 'განახლებები',
    'Check for updates automatically': 'განახლებების ავტომატური შემოწმება',
    'When OpenPrompt starts and twice a day. Only GitHub is contacted, and nothing about you or your prompts is sent.':
      'OpenPrompt-ის გახსნისას და დღეში ორჯერ. მხოლოდ GitHub-ს უკავშირდება და შენზე ან შენს პრომპტებზე არაფერი იგზავნება.',
    'Check whether a newer version is out.': 'შეამოწმე, გამოვიდა თუ არა ახალი ვერსია.',
    'Check now': 'შემოწმება',
    'Checking…': 'მოწმდება…',
    'An update is being installed.': 'განახლება ყენდება.',
    'OpenPrompt {version} is available. Click Update at the bottom left.': 'ხელმისაწვდომია OpenPrompt {version}. დააჭირე „განახლებას“ ქვედა მარცხენა კუთხეში.',
    'You have the newest version.': 'გაქვს უახლესი ვერსია.',

    // messages from the app itself (src-tauri/src)
    '{who} refused the login key.': '{who}-მა ლოგინის გასაღები არ მიიღო.',
    'Remote Login (SSH) is off on {host}.': '{host}-ზე Remote Login (SSH) გამორთულია.',
    '{host} is not reachable on the network.': '{host} ქსელში მიუწვდომელია.',
    'Port {port} on this computer is busy.': 'ამ კომპიუტერზე პორტი {port} დაკავებულია.',
    'The tunnel closed.': 'გვირაბი დაიხურა.',
    'SSH is not installed on this computer.': 'ამ კომპიუტერზე SSH არ არის დაყენებული.',
    'Write the login as name@address, for example me@192.168.0.20.': 'ლოგინი ასე დაწერე: სახელი@მისამართი, მაგალითად me@192.168.0.20.',
    'No answer from {url}. Check the address, and that the server accepts connections from other devices.':
      '{url} არ პასუხობს. შეამოწმე მისამართი და ისიც, უშვებს თუ არა სერვერი სხვა მოწყობილობებს.',
    "Couldn't reach {url}. Is Ollama or LM Studio running there?": '{url} მიუწვდომელია. იქ ჩართულია Ollama ან LM Studio?',
    'No server address.': 'სერვერის მისამართი არ არის მითითებული.',
    'The server needs an API key (or the key is wrong).': 'სერვერს API გასაღები სჭირდება (ან გასაღები არასწორია).',
    'The server answered with HTTP {status}.': 'სერვერმა HTTP {status} დააბრუნა.',
    'The server answered with HTTP {status}. {body}': 'სერვერმა HTTP {status} დააბრუნა. {body}',
    "Couldn't reach GitHub. Check the internet connection and try again.": 'GitHub მიუწვდომელია. შეამოწმე ინტერნეტი და სცადე ხელახლა.',
    "The download didn't pass the safety check, so it wasn't installed.": 'ჩამოტვირთულმა ფაილმა უსაფრთხოების შემოწმება ვერ გაიარა, ამიტომ არ დაყენებულა.',
    'Check for updates first.': 'ჯერ განახლებები შეამოწმე.',
    'Unknown link.': 'უცნობი ბმული.',
    "Couldn't open {url}: {error}": '{url} ვერ გაიხსნა: {error}',
  };

  // Paragraphs with links and code in them are translated whole: <p data-i18n="key"> in index.html.
  const KA_HTML = {
    helperLede: 'OpenPrompt პრომპტებს თავად, მყისიერად წერს. დამხმარე AI არის უფასო მოდელი, რომელიც შენსავე კომპიუტერზე მუშაობს, მაგალითად Gemma LM Studio-ში ან Ollama-ში. ის პრომპტებს კიდევ უფრო ხვეწს და ქართულს თარგმნის. ეს არ არის ის AI, რომლისთვისაც პრომპტს წერ: იმას <b>ვისთვის</b> მენიუში ირჩევ. შენი ტექსტი მხოლოდ ქვემოთ მითითებულ სერვერზე მიდის.',
    getLmStudio: '<b>LM Studio</b> (ყველაზე მარტივი): დააყენე <code>lmstudio.ai</code>-დან, მოძებნე <b>Gemma</b> და ჩამოტვირთე შენი კომპიუტერისთვის შესაფერისი ზომა (4B-ს დაახლოებით 8 GB მეხსიერება სჭირდება, 12B-ს დაახლოებით 16 GB). გახსენი მისი Developer ჩანართი და ჩართე სერვერი. მერე ზემოთ მისამართი ცარიელი დატოვე და დააჭირე <b>დაკავშირებას</b>.',
    getOllama: '<b>Ollama:</b> დააყენე <code>ollama.com</code>-დან, გაუშვი <code>ollama pull gemma3</code>, მერე მისამართი ცარიელი დატოვე და დააჭირე <b>დაკავშირებას</b>.',
    otherOllama: '<b>Ollama:</b> იმ კომპიუტერზე გაუშვი <code>launchctl setenv OLLAMA_HOST 0.0.0.0</code> (Mac) და Ollama თავიდან ჩართე. მისი მისამართია <code>http://&lt;მისი IP&gt;:11434</code>.',
    otherLmStudio: '<b>LM Studio:</b> გახსენი Developer ჩანართი და ჩართე Serve on Local Network. მისი მისამართია <code>http://&lt;მისი IP&gt;:1234</code>.',
    otherServers: '<b>სხვა სერვერები</b> (Open WebUI, BionicGPT, LiteLLM და მსგავსი): ჩასვი სრული API მისამართი, მაგალითად <code>http://&lt;მისი IP&gt;:3000/api</code> ან <code>…/v1</code>, და დაამატე API გასაღები, რომელსაც ის მოგცემს.',
    recentsWhere: 'ინახება ფაილში <code>.openprompt\\state.json</code>, შენი მომხმარებლის საქაღალდეში. ამ კომპიუტერიდან არაფერი იგზავნება.',
  };

  const LANGUAGES = { en: 'English', ka: 'ქართული' };
  let lang = 'en';

  const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m)) : text);
  function t(text, vars) {
    const hit = lang === 'ka' ? KA[text] : undefined;
    return fill(hit !== undefined ? hit : text.split('|')[0], vars);
  }
  // "1 saved prompt" / "{n} saved prompts"
  const plural = (n, one, many, vars) => t(n === 1 ? one : many, { n, ...vars });

  // Messages that come back from the app's Rust side, like "Couldn't reach http://…. Is Ollama…": the exact
  // text first, then the keys with {…} in them.
  let patterns = null;
  function tMsg(msg) {
    if (lang !== 'ka' || typeof msg !== 'string' || !msg) return msg;
    if (KA[msg] !== undefined) return KA[msg];
    if (!patterns) {
      patterns = Object.keys(KA).filter((k) => k.includes('{')).sort((a, b) => b.length - a.length).map((k) => {
        const names = [];
        const source = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{(\w+)\\\}/g, (m, name) => { names.push(name); return '(.+?)'; });
        return { k, names, re: new RegExp(`^${source}$`, 's') };
      });
    }
    for (const p of patterns) {
      const m = msg.match(p.re);
      if (m) return fill(KA[p.k], Object.fromEntries(p.names.map((name, i) => [name, m[i + 1]])));
    }
    return msg;
  }

  // The page's own text. Georgian text already on the page maps back to its English key, so switching
  // back and forth needs no record of what was there before.
  const BACK = new Map(Object.entries(KA).map(([en, ka]) => [ka, en]));
  const swap = (value) => {
    const core = value.trim().replace(/\s+/g, ' ');
    if (!core) return value;
    const en = BACK.get(core) || core;
    const out = lang === 'ka' && KA[en] !== undefined ? KA[en] : en;
    return out === core ? value : value.match(/^\s*/)[0] + out + value.match(/\s*$/)[0];
  };
  // Filled in by renderer.js with what the person wrote (Recents, the prompt, highlights): never translated here.
  const SKIP = '#historyList, #mirror, #output, #found, #translate, #replySummary, #gaps, #suggest, .model-grid, .dd-list, code, textarea, script, style, svg, [data-i18n]';
  const html = new Map(); // element -> its English HTML
  function translatePage() {
    document.documentElement.lang = lang;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 3) { const v = swap(n.data); if (v !== n.data) n.data = v; }
    }
    for (const e of document.querySelectorAll('[title], [aria-label], [placeholder]')) {
      if (e.parentElement && e.parentElement.closest(SKIP)) continue;
      for (const a of ['title', 'aria-label', 'placeholder']) {
        const v = e.getAttribute(a);
        if (v) { const out = swap(v); if (out !== v) e.setAttribute(a, out); }
      }
    }
    for (const e of document.querySelectorAll('[data-i18n]')) {
      if (!html.has(e)) html.set(e, e.innerHTML);
      const ka = KA_HTML[e.dataset.i18n];
      e.innerHTML = lang === 'ka' && ka ? ka : html.get(e);
    }
  }

  function setLanguage(next) {
    lang = Object.hasOwn(LANGUAGES, next) ? next : 'en';
    return lang;
  }
  // Georgian when Windows is set to Georgian, otherwise English, until the person picks one in Settings.
  const systemLanguage = () => ((navigator.languages || [navigator.language]).some((l) => /^ka\b/i.test(l || '')) ? 'ka' : 'en');

  root.OpenPromptI18n = { t, plural, tMsg, translatePage, setLanguage, systemLanguage, language: () => lang, LANGUAGES };
})(typeof window !== 'undefined' ? window : globalThis);
