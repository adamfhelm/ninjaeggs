// Every sprint has five steps, one per ninja piece.
// A step: { name, text, link?, code?, check: { kind: quiz | tick | paste | pick | write, ... } }
export const PIECES = ['shell', 'body', 'face', 'hood', 'headband']
// Name, clout needed, eggs you must have created
export const RANKS = [['Unhatched', 0, 0], ['Rookie', 10, 0], ['Apprentice', 30, 0], ['Warrior', 60, 1], ['Shinobi', 150, 3], ['Master Ninja', 400, 6]]
export const CATS = [
  { id: 'Prompting', about: 'Tell an AI what to build' },
  { id: 'API', about: 'Call a model from your own code' },
  { id: 'Agent', about: 'Give an AI a job and the tools to do it' },
]

const docs1 = {
  goal: 'Answer questions from your own files',
  learn: { text: 'A model only knows what is in its training and its prompt. To answer from your files, you find the passages that match the question and put them in the prompt. That is retrieval.', q: 'Your bot gives a confident answer that is not in your files. What do you check first?', opts: ['Which passages were retrieved', 'The colour of the chat window', 'Whether the files are in alphabetical order'], a: 0 },
  build: { text: 'Give this prompt to your AI coding tool, then run what it makes.', code: 'Build a small command-line app that answers questions about the text files in ./docs. Split each file into passages of about 200 words, embed them, and retrieve the 4 closest to my question. Pass only those to the model. Print the passages used above the answer.' },
  test: { text: 'Ask something only your files can answer. Paste the output, including the file name it used.', rule: /\.(md|txt|pdf|docx?|html)\b/i, hint: 'No file name in that output. Print the passages above the answer and try again.', sample: 'Passages: handbook.md (2), leave.md (1)\nAnswer: You can carry over five days of leave into the new year.' },
  tweak: { text: 'Change one thing and see whether answers improve.', opts: ['Shorter passages', 'Retrieve 8 passages, not 4', 'Overlap the passages'] },
  share: { text: 'Leave one tip for the next ninja. What tripped you up?', sample: 'Strip page headers first, or every passage looks the same.' },
}
const docs2 = {
  goal: 'Make every answer cite its source',
  learn: { text: 'Citations let a reader check the answer. Number the passages, ask for the number after each claim, and give the model a way to say the answer is not there.', q: 'Nothing retrieved answers the question. What should the bot do?', opts: ['Give its best guess', 'Cite the closest passage anyway', 'Say the files do not cover it'], a: 2 },
  build: { text: 'Give this prompt to your AI coding tool.', code: 'Number each retrieved passage. Tell the model to put the passage number in square brackets after every claim, and to reply "Not in these files" when no passage answers. After the answer, list each cited number with its file name.' },
  test: { text: 'Paste one answer that has a citation in square brackets.', rule: /\[\d+\]/, hint: 'I can’t see a citation like [1]. Check that the passages are numbered in the prompt.', sample: 'You can carry over five days of leave [2].\n\n[2] leave.md' },
  tweak: { text: 'Make the citations more useful.', opts: ['Quote the exact line', 'Link to the file', 'Flag claims with no citation'] },
  share: { text: 'What would you tell someone starting this sprint?', sample: 'Ask it something your files don’t cover. That test found my worst bug.' },
}
const voice = {
  goal: 'Talk to your files, hands free',
  learn: { text: 'Voice adds two steps around the bot you already have: speech to text going in, and text to speech coming out. Spoken answers need to be much shorter than written ones.', q: 'What makes a spoken answer easy to follow?', opts: ['One or two short sentences', 'A bulleted list', 'Every citation read in full'], a: 0 },
  build: { text: 'Give this prompt to your AI coding tool.', code: 'Add a push-to-talk mode to my document bot. Transcribe my speech, run the existing question flow, and read the answer aloud. Limit spoken answers to 40 words and show the citations on screen.' },
  test: { text: 'Paste a transcript with a line starting “You:” and one starting “Bot:”.', rule: /you:[\s\S]*bot:/i, hint: 'I need both sides of the conversation: “You:” and “Bot:”.', sample: 'You: How much leave carries over?\nBot: Five days. The source is on your screen.' },
  tweak: { text: 'Make it feel more natural.', opts: ['Let me interrupt', 'Repeat the question back', 'Add a wake word'] },
  share: { text: 'Leave one tip for the next ninja.', sample: 'Test it in a noisy room before you trust the transcript.' },
}
const inbox = {
  goal: 'Sort messages into labels you choose',
  learn: { text: 'Models are good at sorting text when the labels are clear and the output has a fixed shape. Ask for JSON, and list the only labels allowed.', q: 'The model keeps inventing new labels. What helps most?', opts: ['A longer greeting', 'A fixed list, plus an “other” label', 'Sending every email twice'], a: 1 },
  build: { text: 'Give this prompt to your AI coding tool.', code: 'Write a script that reads messages.csv and labels each message as urgent, reply, read or other. Ask the model for JSON with "label" and "reason". Reject any label outside the list and retry once.' },
  test: { text: 'Paste one result as JSON.', rule: /"label"\s*:/, hint: 'That needs a "label" field. Ask for JSON only.', sample: '{"label": "urgent", "reason": "The client needs a reply by noon."}' },
  tweak: { text: 'Change one thing.', opts: ['Add three examples', 'Add a confidence score', 'Use your own labels'] },
  share: { text: 'Leave one tip for the next ninja.', sample: 'Write a one-line definition for each label.' },
}
const judge = {
  goal: 'Score a prompt instead of guessing',
  learn: { text: 'An eval is a set of inputs with a way to mark the outputs. It tells you whether a prompt change helped, or only felt better.', q: 'You changed the prompt and one answer looks nicer. What next?', opts: ['Ship it', 'Run the whole test set again', 'Delete the old prompt'], a: 1 },
  build: { text: 'Give this prompt to your AI coding tool.', code: 'Create an eval runner. Read cases.json, a list of inputs and what a good answer must include. Run prompt A and prompt B on every case, mark each pass or fail, and print both totals.' },
  test: { text: 'Paste the totals for both prompts, such as 14/20.', rule: /\d+\s*\/\s*\d+[\s\S]*\d+\s*\/\s*\d+/, hint: 'I need two scores, one for each prompt.', sample: 'Prompt A: 14/20\nPrompt B: 17/20' },
  tweak: { text: 'Make the test harder to fool.', opts: ['Add five awkward cases', 'Run each case three times', 'Hide which prompt is which'] },
  share: { text: 'Leave one tip for the next ninja.', sample: 'Use real failures as your cases.' },
}
const tools = {
  goal: 'Let a model call your own function',
  learn: { text: 'You describe a function, and the model replies with the arguments it wants. Your code runs the function and sends the result back. The model never runs anything itself.', q: 'Who decides whether the function really runs?', opts: ['The model', 'Your code', 'The person reading the answer'], a: 1 },
  build: { text: 'Give this prompt to your AI coding tool.', code: 'Build a chat script with one tool, get_order(order_id), that reads from orders.json. Log each tool call with its arguments. If the order does not exist, return a clear error so the model can explain it.' },
  test: { text: 'Paste a log line that shows the function being called.', rule: /get_order\s*\(/, hint: 'I can’t see get_order( in there. Log the call before you run it.', sample: 'call: get_order("A-1042")\nresult: shipped on Tuesday' },
  tweak: { text: 'Change one thing.', opts: ['Add a second tool', 'Ask before it runs', 'Limit it to three calls'] },
  share: { text: 'Leave one tip for the next ninja.', sample: 'Good error messages matter more than good descriptions.' },
}
const steps = s => ({ goal: s.goal, steps: [
  { name: 'Learn', text: s.learn.text, check: { kind: 'quiz', label: s.learn.q, opts: s.learn.opts, a: s.learn.a } },
  { name: 'Build', text: s.build.text, code: s.build.code, check: { kind: 'tick', label: 'I built it, and it runs' } },
  { name: 'Test', text: 'Try it on something real.', check: { kind: 'paste', label: s.test.text, re: s.test.rule.source, hint: s.test.hint, sample: s.test.sample } },
  { name: 'Tweak', text: s.tweak.text, check: { kind: 'pick', label: 'Which change will you try?', opts: s.tweak.opts } },
  { name: 'Share', text: 'Your tip goes on the wiki page.', check: { kind: 'write', label: s.share.text, sample: s.share.sample } },
] })

const scaffold = { goal: 'From nothing to your own site, running on your computer', steps: [
  { name: 'Claude', text: 'Create a Claude account. Claude Code, the tool you’ll use to build, needs a paid Claude plan or a Claude Console account that bills by use. The free plan doesn’t include it.', link: ['Sign up at claude.ai', 'https://claude.ai'], check: { kind: 'tick', label: 'I have an account that includes Claude Code' } },
  { name: 'Claude Code', text: 'Open a terminal and run this on a Mac or Linux. In Windows PowerShell, run “irm https://claude.ai/install.ps1 | iex” instead. Then open a new terminal window and run “claude --version”.', code: 'curl -fsSL https://claude.ai/install.sh | bash', link: ['Claude Code quickstart', 'https://code.claude.com/docs/en/quickstart'], check: { kind: 'paste', label: 'Paste what “claude --version” prints.', re: '\\d+\\.\\d+\\.\\d+', hint: 'That doesn’t look like a version number. If the command wasn’t found, open a new terminal window and try again.', sample: '2.1.0 (Claude Code)' } },
  { name: 'VS Code', text: 'Install VS Code. Open Extensions, search for “Claude Code”, check that the publisher is Anthropic, and install it. Open Claude Code in VS Code and sign in.', link: ['Get VS Code', 'https://code.visualstudio.com'], check: { kind: 'tick', label: 'Claude answers me inside VS Code' } },
  { name: 'Template', text: 'Download Adam’s Nuxt template and open the folder in VS Code. Run these in the terminal, then open localhost:3000. You need Node.js installed.', todo: 'Template link still to be added', code: 'npm install\nnpm run dev', check: { kind: 'tick', label: 'The template runs in my browser' } },
  { name: 'Your idea', text: 'Tell Claude what you want to make. Start with this prompt and swap in your own idea.', code: 'Read this project and explain how it is laid out. Then help me turn it into [my idea], for [who it is for]. Plan the pages with me before you write any code, and check that the site still runs after each change.', check: { kind: 'write', label: 'What are you building? This goes on the wiki page.', sample: 'A site where my running club posts routes and picks one each week.' } },
] }

export const EGGS = [
  { id: 'scaffold-a-web-app', name: 'Scaffold a web app', by: 'adam', theme: 'classic', first: true, cat: 'Prompting', ai: 'You describe a website, and Claude Code builds it from a working template.', needs: 'A paid Claude plan or Console account, and a computer', about: 'Set up Claude, start from a Nuxt template, and turn it into your own idea.', level: 'Beginner', mins: 45, hatched: 0, stars: 0, fresh: 'today', sprints: [scaffold] },
  { id: 'inbox-sorter', name: 'Inbox sorter', by: 'priya', theme: 'forest', cat: 'API', ai: 'A script sends each message to a model and gets a label back.', needs: 'A model API key and a file of messages', about: 'Labels messages your way, with a reason for each one.', level: 'Beginner', mins: 40, hatched: 167, stars: 205, fresh: 'today', sprints: [steps(inbox)] },
  { id: 'prompt-judge', name: 'Prompt judge', by: 'ola', theme: 'shadow', cat: 'Prompting', ai: 'Two prompts run on the same cases, so you can see which works better.', needs: 'A model API key and a few test cases', about: 'Puts two prompts through the same test and counts the passes.', level: 'Skilled', mins: 50, hatched: 94, stars: 188, fresh: '5 days ago', sprints: [steps(judge)] },
  { id: 'ask-my-docs', name: 'Ask my docs', by: 'mika', theme: 'shadow', cat: 'API', ai: 'Your files are searched, and a model answers from the matches.', needs: 'A model API key and a folder of text files', about: 'A bot that answers from your files and shows where it looked.', level: 'Skilled', mins: 90, hatched: 212, stars: 340, fresh: 'today', sprints: [steps(docs1), steps(docs2)] },
  { id: 'docs-out-loud', name: 'Docs, out loud', by: 'tomas', parent: 'ask-my-docs', theme: 'ocean', cat: 'API', ai: 'Speech goes in, the document bot answers, and speech comes out.', needs: 'Ask my docs, hatched, and a microphone', about: 'Ask my docs with push-to-talk and short spoken answers.', level: 'Skilled', mins: 60, hatched: 38, stars: 91, fresh: '2 days ago', sprints: [steps(voice)] },
  { id: 'first-tool-call', name: 'First tool call', by: 'mika', theme: 'ocean', cat: 'Agent', ai: 'The model decides when to use a function you wrote.', needs: 'A model API key', about: 'A chat that can look things up with a function you wrote.', level: 'Skilled', mins: 45, hatched: 73, stars: 260, fresh: '48 days ago', stale: true, sprints: [steps(tools)] },
]
