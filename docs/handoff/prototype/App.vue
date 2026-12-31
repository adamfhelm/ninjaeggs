<script setup>
import { reactive, ref, computed, watch, nextTick, onMounted } from 'vue'
import NinjaEgg from './components/NinjaEgg.vue'
import { ninjaEggThemes } from './assets/ninja-egg-themes.js'
import { EGGS, PIECES, RANKS, CATS } from './eggs.js'

const props = defineProps({ saved: Object })
const KEY = 'ninjaeggs-prototype-2', OLD = 'ninjaeggs-prototype-1'
const copyOf = o => JSON.parse(JSON.stringify(o))
const fresh = () => ({ v: 2, prog: {}, forks: [], starred: [], log: [], edits: {}, history: [], tips: [], draft: null })
// Progress and forks from the first version carry over; its sample clout doesn't
function upgrade(o) {
  if (!o || o.v === 2) return o
  if (o.v !== 1) return null
  const n = fresh(), sample = ['Fixed a broken step in Prompt judge', 'Hatched Prompt judge', 'Hatched Inbox sorter', 'Three stars on your tips']
  n.log = o.log.filter(l => !sample.includes(l.t)); n.forks = o.forks; n.starred = o.starred; n.prog = { ...o.prog }
  delete n.prog['inbox-sorter']; delete n.prog['prompt-judge']
  const a = n.prog['ask-my-docs']; if (a && a.sprint === 0 && a.step === 2) delete n.prog['ask-my-docs']
  return n
}
const read = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
const s = reactive(upgrade(props.saved) || upgrade(read(KEY)) || upgrade(read(OLD)) || fresh())
watch(s, () => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} }, { deep: true })
window.claude?.hot?.snapshot(() => copyOf(s))

/* ---------- Eggs ---------- */
const all = computed(() => [...s.forks, ...EGGS].map(e => {
  const root = e.root && EGGS.find(x => x.id === e.root)
  const sprints = (e.sprints || root.sprints).map((sp, i) => ({ ...sp, steps: sp.steps.map((st, j) => ({ ...st, text: s.edits[e.id + '/' + i + '/' + j] ?? st.text })) }))
  return { cat: root?.cat, ai: root?.ai, needs: root?.needs, ...e, sprints }
}))
const find = id => all.value.find(e => e.id === id)
const kids = id => all.value.filter(e => e.parent === id)
const progOf = e => s.prog[e.id] || { sprint: 0, step: 0 }
const isHatched = e => { const p = progOf(e); return p.step === 5 && p.sprint === e.sprints.length - 1 }
const mine = e => e.by === 'you'
const hatchedOf = e => e.hatched + (isHatched(e) && !mine(e) ? 1 : 0)
const starsOf = e => e.stars + (s.starred.includes(e.id) ? 1 : 0)
const skin = e => isHatched(e) ? 'golden' : e.theme
const useful = e => kids(e.id).length * 15 + hatchedOf(e) * 5 + starsOf(e)
const todo = computed(() => all.value.filter(e => !isHatched(e)))
const current = computed(() => todo.value.find(e => s.prog[e.id]) || todo.value[0])
const others = computed(() => todo.value.filter(e => e.id !== current.value?.id))

/* ---------- Routes: #create, #new, #wiki, #ninja, #<egg>, #wiki-<egg> ---------- */
const route = ref({ view: 'create' })
function readHash() {
  const h = location.hash.slice(1)
  if (h.startsWith('wiki-') && find(h.slice(5))) route.value = { view: 'page', id: h.slice(5) }
  else if (['new', 'wiki', 'ninja'].includes(h)) route.value = { view: h }
  else route.value = find(h) ? { view: 'build', id: h } : { view: 'create' }
  if (h === 'new') openDraft()
  reset(); editing.value = ''; window.scrollTo(0, 0)
}
const go = h => { if (location.hash === '#' + h) readHash(); else location.hash = h }
const view = computed(() => route.value.view)
const egg = computed(() => route.value.id && find(route.value.id))
const tab = computed(() => ['wiki', 'page'].includes(view.value) ? 'wiki' : view.value === 'ninja' ? 'ninja' : 'create')

/* ---------- Clout and rank ---------- */
const clout = computed(() => s.log.reduce((n, l) => n + l.n, 0))
const made = computed(() => s.forks.length)
const rank = computed(() => { let r = 0; while (RANKS[r + 1] && clout.value >= RANKS[r + 1][1] && made.value >= RANKS[r + 1][2]) r++; return r })
const next = computed(() => RANKS[rank.value + 1])
const eggsShort = computed(() => next.value ? Math.max(0, next.value[2] - made.value) : 0)
const cloutShort = computed(() => next.value ? Math.max(0, next.value[1] - clout.value) : 0)
const count = (n, w) => n + ' ' + w + (n === 1 ? '' : 's')
const nextText = computed(() => {
  if (!next.value) return 'You’ve reached the top rank.'
  const a = []
  if (cloutShort.value) a.push('earn ' + cloutShort.value + ' more clout')
  if (eggsShort.value) a.push('create ' + (eggsShort.value === 1 ? 'an egg of your own' : eggsShort.value + ' more eggs'))
  return `To become ${next.value[0]}, ${a.join(' and ')}.`
})
const toast = ref(''); let toastTimer
function say(t) { toast.value = t; clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.value = '', 5000) }
function earn(t, n, before = rank.value) {
  s.log.unshift({ t, n })
  say(`+${n} clout. ` + (rank.value > before ? `New rank: ${RANKS[rank.value][0]}.` : eggsShort.value && !cloutShort.value ? nextText.value : t + '.'))
}

/* ---------- Hatching ---------- */
const p = computed(() => egg.value && progOf(egg.value))
const sprint = computed(() => egg.value?.sprints[p.value.sprint])
const step = computed(() => sprint.value?.steps[p.value.step])
const hero = ref(null), panel = ref(null)
const pick = ref(-1), text = ref(''), err = ref(''), streak = ref(0), done = ref(false), copied = ref(false)
function reset() { pick.value = -1; text.value = ''; err.value = ''; streak.value = 0; done.value = false; copied.value = false }
const mood = computed(() => p.value?.step === 5 ? 'happy' : ({ quiz: 'thinking', paste: 'thinking', write: 'happy' })[step.value?.check.kind] || 'determined')
function miss(m) { err.value = m; streak.value = 0; hero.value?.shake() }
function submit() {
  const e = egg.value, c = step.value.check, at = p.value.step
  if (['quiz', 'pick'].includes(c.kind) && pick.value < 0) return err.value = 'Pick one first.'
  if (c.kind === 'quiz' && pick.value !== c.a) return miss('Not that one. Read the idea above again and have another go.')
  if (c.kind === 'tick' && !done.value) return err.value = 'Tick the box when it’s true.'
  if (c.kind === 'paste' && !new RegExp(c.re, 'i').test(text.value)) return miss(c.hint)
  if (c.kind === 'write') {
    if (text.value.trim().length < 10) return err.value = 'Write a sentence, so it helps someone.'
    s.tips.unshift({ id: e.id, t: text.value.trim() })
  }
  const before = rank.value, st = streak.value + 1
  s.prog[e.id] = { sprint: p.value.sprint, step: at + 1 }
  reset(); streak.value = st
  if (at === 4 && isHatched(e)) earn('Hatched ' + e.name, 10, before)
  nextTick(() => panel.value?.focus({ preventScroll: true }))
}
function nextSprint() { s.prog[egg.value.id] = { sprint: p.value.sprint + 1, step: 0 }; reset() }
function star() { const i = s.starred.indexOf(egg.value.id); i < 0 ? s.starred.push(egg.value.id) : s.starred.splice(i, 1) }
async function copy(t) { try { await navigator.clipboard.writeText(t); copied.value = true } catch { err.value = 'Copying is blocked here. Select the text instead.' } }
function visitor() {
  const f = s.forks.find(x => x.id === egg.value.id); f.hatched++; f.fresh = 'today'
  earn('Someone hatched ' + f.name, 15)
}

/* ---------- Creating an egg ---------- */
const blankSprint = () => ({ goal: '', steps: PIECES.map(() => ({ name: '', text: '', code: '', check: { kind: 'tick', label: '' } })) })
const blank = () => ({ name: '', about: '', cat: 'Prompting', ai: '', needs: '', theme: 'forest', sprints: [blankSprint()] })
const at = ref(0)
function openDraft() { if (!s.draft) s.draft = blank(); at.value = 0 }
const canMake = computed(() => rank.value > 0)
const filled = st => st.name.trim().length > 1 && st.text.trim().length > 9
const draftPieces = computed(() => s.draft ? s.draft.sprints[at.value].steps.filter(filled).length : 0)
function forkEgg(e) {
  s.draft = { ...blank(), parent: e.id, cat: e.cat, ai: e.ai, needs: e.needs, sprints: copyOf(e.sprints).map(x => ({ ...x, steps: x.steps.map(y => ({ code: '', ...y })) })) }
  go('new')
}
function dropDraft() { const d = s.draft; s.draft = null; go(d?.parent ? 'wiki-' + d.parent : 'create') }
function publish() {
  const d = s.draft
  if (!d.name.trim() || !d.about.trim()) return err.value = 'Give your egg a name and say what people will build.'
  if (d.ai.trim().length < 10) return err.value = 'Say how it uses AI. Every egg has to.'
  const bad = d.sprints.findIndex(x => !x.steps.every(filled))
  if (bad >= 0) { at.value = bad; return err.value = `Every step needs a name and instructions. Check sprint ${bad + 1}.` }
  if (d.parent && JSON.stringify(d.sprints) === JSON.stringify(copyOf(find(d.parent).sprints).map(x => ({ ...x, steps: x.steps.map(y => ({ code: '', ...y })) })))) return err.value = 'Change at least one step, so your fork is something new.'
  const before = rank.value, id = 'egg-' + Date.now(), sprints = copyOf(d.sprints)
  sprints.forEach(x => x.steps.forEach(y => { if (!y.check.label) y.check.label = 'This step is done' }))
  s.forks.unshift({ id, name: d.name.trim(), about: d.about.trim(), cat: d.cat, ai: d.ai.trim(), needs: d.needs.trim(), theme: d.theme, parent: d.parent, by: 'you', level: d.parent ? find(d.parent).level : 'Beginner', mins: d.parent ? find(d.parent).mins : 0, hatched: 0, stars: 0, fresh: 'today', sprints })
  s.prog[id] = { sprint: sprints.length - 1, step: 5 }
  s.draft = null
  earn('Created ' + d.name.trim(), 20, before)
  go('wiki-' + id)
}

/* ---------- Wiki ---------- */
const q = ref(''), sort = ref('useful')
const hits = computed(() => {
  const w = q.value.toLowerCase().split(/\s+/).filter(Boolean)
  return all.value.filter(e => { const t = [e.name, e.about, e.ai, e.by, e.cat].join(' ').toLowerCase(); return w.every(x => t.includes(x)) })
    .sort((a, b) => sort.value === 'name' ? a.name.localeCompare(b.name) : sort.value === 'stars' ? starsOf(b) - starsOf(a) : useful(b) - useful(a))
})
const canEdit = e => isHatched(e)
const editing = ref(''), editText = ref('')
function edit(i, j) { editing.value = i + '/' + j; editText.value = egg.value.sprints[i].steps[j].text }
function saveEdit(i, j) {
  const e = egg.value, st = e.sprints[i].steps[j], t = editText.value.trim()
  editing.value = ''
  if (t.length < 10 || t === st.text) return
  s.edits[e.id + '/' + i + '/' + j] = t
  const first = !mine(e) && !s.history.some(h => h.id === e.id)
  s.history.unshift({ id: e.id, t: `You edited “${st.name}”` })
  first ? earn('Improved ' + e.name, 5) : say('Page updated.')
}
const family = computed(() => {
  let top = egg.value; if (!top) return []
  while (top.parent) top = find(top.parent)
  const out = [], walk = (e, d) => { out.push({ e, d }); kids(e.id).forEach(k => walk(k, d + 1)) }
  walk(top, 0); return out
})
const parent = computed(() => egg.value?.parent && find(egg.value.parent))
function restart() { Object.assign(s, fresh()); go('create'); say('Prototype restarted.') }
onMounted(() => { addEventListener('hashchange', readHash); readHash() })
</script>

<template>
  <header class="top">
    <a class="mark" href="#create">ninjaeggs</a>
    <nav>
      <a href="#create" :aria-current="tab === 'create' ? 'page' : null">Create</a>
      <a href="#wiki" :aria-current="tab === 'wiki' ? 'page' : null">Wiki</a>
    </nav>
    <a class="clout" href="#ninja" :aria-current="tab === 'ninja' ? 'page' : null" aria-label="My ninja"><b>{{ clout }}</b> clout</a>
  </header>

  <!-- Create: hatch the next egg, or write one -->
  <main v-if="view === 'create'">
    <section class="night"><div class="wrap lead">
      <div v-if="current">
        <h1>{{ current.name }}</h1>
        <p>{{ current.about }}</p>
        <p class="quiet">{{ current.first ? 'The first egg, by adam, the first ninja.' : 'By ' + current.by + '.' }} {{ count(current.sprints.length, 'sprint') }} of five steps, about {{ current.mins }} minutes.</p>
        <a class="btn gold" :href="'#' + current.id">{{ s.prog[current.id] ? 'Keep building' : 'Start building' }}</a>
      </div>
      <div v-else><h1>You’ve hatched them all</h1><p>There’s nothing left to learn from here. The next egg is yours to write.</p></div>
      <NinjaEgg v-if="current" :key="current.id" :progress="progOf(current).step" :size="380" :theme="current.theme" expression="determined" />
      <NinjaEgg v-else :progress="5" :size="380" theme="golden" />
    </div></section>
    <section class="wrap body">
      <div class="make">
        <div><h2>Create your own egg</h2>
          <p>{{ canMake ? 'Teach something you’ve built, in sprints of five steps. Every egg has to use AI: a prompt, an API or an agent.' : 'Hatch your first egg to unlock this. It’s free to learn, and you’ll know what a good egg feels like.' }}</p></div>
        <button class="btn gold" :disabled="!canMake" @click="go('new')">{{ s.draft ? 'Continue your draft' : 'Create an egg' }}</button>
      </div>
      <h2 v-if="others.length">More eggs to hatch</h2>
      <ul class="nest">
        <li v-for="e in others" :key="e.id"><a :href="'#' + e.id">
          <div class="pod"><NinjaEgg :progress="s.prog[e.id] ? progOf(e).step : 5" :size="150" :theme="e.theme" :animated="false" aria-hidden="true" /></div>
          <div class="info"><h3>{{ e.name }}</h3><p>{{ e.about }}</p><p class="meta">{{ e.cat }}, {{ e.level.toLowerCase() }}, about {{ e.mins }} min</p><p v-if="s.prog[e.id]" class="ok">In progress</p></div>
        </a></li>
      </ul>
      <p class="quiet">All eggs except “Scaffold a web app” are samples, along with their people and numbers.</p>
    </section>
  </main>

  <!-- Write an egg -->
  <main v-else-if="view === 'new' && s.draft" class="author">
    <section class="night stage">
      <NinjaEgg :key="'draft' + at + (s.draft.parent || '')" :progress="draftPieces" :size="400" :theme="s.draft.theme" expression="determined" />
      <ol class="pips" :aria-label="draftPieces + ' of 5 steps written'"><li v-for="(st, i) in s.draft.sprints[at].steps" :key="i" :class="{ on: filled(st) }">{{ PIECES[i] }}</li></ol>
    </section>
    <section class="panel">
      <h1>{{ s.draft.parent ? 'Fork ' + find(s.draft.parent).name : 'Create an egg' }}</h1>
      <p v-if="!canMake" class="todo">You can draft now. Hatch one egg before you publish.</p>
      <p>{{ s.draft.parent ? 'You start with every step from the original. Change what you did differently.' : 'Each step you write adds a piece to the ninja.' }}</p>
      <form @submit.prevent="publish" @input="err = ''">
        <label for="d-name">Name</label><input id="d-name" v-model="s.draft.name" maxlength="50">
        <label for="d-about">What will people build?</label><textarea id="d-about" rows="2" maxlength="160" v-model="s.draft.about"></textarea>
        <fieldset><legend>How does it use AI?</legend>
          <label v-for="c in CATS" :key="c.id" class="opt" :class="{ on: s.draft.cat === c.id }"><input type="radio" name="cat" :id="'cat-' + c.id" :value="c.id" v-model="s.draft.cat"><span><b>{{ c.id }}</b><br>{{ c.about }}</span></label>
        </fieldset>
        <label for="d-ai">What does the AI do in this egg?</label><input id="d-ai" v-model="s.draft.ai" maxlength="140">
        <label for="d-needs">What do people need before they start?</label><input id="d-needs" v-model="s.draft.needs" maxlength="140">
        <fieldset><legend>Ninja colors</legend><div class="skins">
          <label v-for="t in ['classic','ocean','forest','shadow']" :key="t" :class="{ on: s.draft.theme === t }"><input type="radio" name="skin" :id="'skin-' + t" :value="t" v-model="s.draft.theme"><NinjaEgg :progress="5" :size="60" :theme="t" :animated="false" aria-hidden="true" />{{ ninjaEggThemes[t].label }}</label>
        </div></fieldset>
        <div class="row"><button v-for="(x, i) in s.draft.sprints" :key="i" type="button" class="btn" :class="{ gold: at === i }" @click="at = i">Sprint {{ i + 1 }}</button>
          <button v-if="s.draft.sprints.length < 4" type="button" class="link" @click="s.draft.sprints.push(blankSprint()); at = s.draft.sprints.length - 1">Add a sprint</button>
          <button v-if="s.draft.sprints.length > 1" type="button" class="link" @click="s.draft.sprints.splice(at, 1); at = 0">Remove this sprint</button></div>
        <label for="d-goal">Goal of sprint {{ at + 1 }}</label><input id="d-goal" v-model="s.draft.sprints[at].goal" maxlength="100">
        <fieldset v-for="(st, i) in s.draft.sprints[at].steps" :key="at + '-' + i" class="stepbox">
          <legend>Step {{ i + 1 }} earns the {{ PIECES[i] }}</legend>
          <label :for="'n' + i">Step name</label><input :id="'n' + i" v-model="st.name" maxlength="24">
          <label :for="'t' + i">What to do</label><textarea :id="'t' + i" rows="3" v-model="st.text"></textarea>
          <label :for="'c' + i">Prompt or command to copy (optional)</label><textarea :id="'c' + i" rows="2" v-model="st.code"></textarea>
          <template v-if="st.check.kind === 'tick'"><label :for="'k' + i">They’re done when they can say</label><input :id="'k' + i" v-model="st.check.label" maxlength="100"></template>
        </fieldset>
        <p class="err" role="alert">{{ err }}</p>
        <div class="row"><button class="btn gold" :disabled="!canMake">Publish and earn 20 clout</button><button type="button" class="btn" @click="dropDraft">Discard draft</button></div>
      </form>
    </section>
  </main>

  <!-- Hatch an egg -->
  <main v-else-if="view === 'build' && egg" class="split">
    <section class="night stage">
      <NinjaEgg ref="hero" :key="egg.id + p.sprint" :progress="p.step" :size="420" :theme="skin(egg)" :expression="mood" :streak="streak" />
      <ol class="pips" :aria-label="p.step + ' of 5 steps done'"><li v-for="(st, i) in sprint.steps" :key="i" :class="{ on: i < p.step, now: i === p.step }">{{ st.name }}</li></ol>
    </section>
    <section class="panel" ref="panel" tabindex="-1">
      <a class="back" :href="'#wiki-' + egg.id">{{ egg.name }} on the wiki</a>
      <form v-if="p.step < 5" @submit.prevent="submit">
        <p class="where"><template v-if="egg.sprints.length > 1">Sprint {{ p.sprint + 1 }} of {{ egg.sprints.length }}: </template>{{ sprint.goal }}</p>
        <h1>{{ step.name }}</h1>
        <p v-if="p.step === 0 && egg.needs" class="meta">You’ll need: {{ egg.needs }}.</p>
        <p>{{ step.text }}</p>
        <p v-if="step.link"><a :href="step.link[1]" target="_blank" rel="noopener">{{ step.link[0] }}</a></p>
        <p v-if="step.todo" class="todo">{{ step.todo }}</p>
        <div v-if="step.code" class="prompt"><pre>{{ step.code }}</pre><button type="button" class="btn" @click="copy(step.code)">{{ copied ? 'Copied' : 'Copy' }}</button></div>
        <fieldset v-if="['quiz','pick'].includes(step.check.kind)"><legend>{{ step.check.label }}</legend>
          <label v-for="(o, i) in step.check.opts" :key="o" class="opt" :class="{ on: pick === i }"><input type="radio" name="pick" :id="'pick-' + i" :value="i" v-model="pick" @change="err = ''">{{ o }}</label></fieldset>
        <label v-else-if="step.check.kind === 'tick'" class="opt" :class="{ on: done }"><input type="checkbox" id="built" v-model="done" @change="err = ''">{{ step.check.label }}</label>
        <template v-else><label for="proof">{{ step.check.label }}</label><textarea id="proof" rows="3" v-model="text" @input="err = ''"></textarea>
          <button v-if="step.check.sample" type="button" class="link" @click="text = step.check.sample; err = ''">Use a sample</button></template>
        <p class="err" role="alert">{{ err }}</p>
        <button class="btn gold">Finish step and earn the {{ PIECES[p.step] }}</button>
      </form>
      <div v-else-if="!isHatched(egg)">
        <h1>Sprint {{ p.sprint + 1 }} done</h1><p>Your ninja is whole. The last sprint turns it gold.</p>
        <p class="where">Next: {{ egg.sprints[p.sprint + 1].goal }}</p><button class="btn gold" @click="nextSprint">Start sprint {{ p.sprint + 2 }}</button>
      </div>
      <div v-else>
        <h1>Hatched</h1><p>{{ egg.name }} is yours to change now. You can fix its wiki page, or fork it into something new.</p>
        <p class="where">{{ nextText }}</p>
        <div class="row"><button class="btn gold" @click="forkEgg(egg)">Fork this egg</button><a class="btn" :href="'#wiki-' + egg.id">See its wiki page</a><a class="btn" href="#create">Next egg</a></div>
      </div>
    </section>
  </main>

  <!-- Wiki listing -->
  <main v-else-if="view === 'wiki'" class="wrap">
    <div class="wikihead"><h1>Hatched eggs</h1>
      <p>Everything ninjas have built with AI, with the steps to build it yourself.</p>
      <div class="search"><input id="q" type="search" v-model="q" placeholder="Search eggs, people or techniques" aria-label="Search eggs">
        <select id="sort" v-model="sort" aria-label="Sort by"><option value="useful">Most useful first</option><option value="stars">Most stars first</option><option value="name">A to Z</option></select></div>
    </div>
    <div class="board">
      <section v-for="c in CATS" :key="c.id"><h2>{{ c.id }}</h2><p class="quiet">{{ c.about }}</p>
        <ul><li v-for="e in hits.filter(x => x.cat === c.id)" :key="e.id"><a :href="'#wiki-' + e.id">{{ e.name }}</a>
          <span>{{ e.about }}</span><span>by {{ e.by }}, {{ hatchedOf(e) }} hatched, {{ count(kids(e.id).length, 'fork') }}, {{ count(starsOf(e), 'star') }} <b v-if="e.stale" class="warn">needs a check</b></span></li></ul>
        <p v-if="!hits.some(x => x.cat === c.id)" class="quiet">{{ q ? 'No matches here.' : 'No eggs yet.' }}</p>
      </section>
    </div>
    <p class="quiet" style="padding-block:16px 40px">“Most useful” counts forks first, then hatches, then stars. All eggs except “Scaffold a web app” and yours are samples.</p>
  </main>

  <!-- Wiki page -->
  <main v-else-if="view === 'page' && egg" class="wrap">
    <div class="page">
      <div>
        <a class="back" href="#wiki">All eggs</a>
        <h1>{{ egg.name }}</h1>
        <p>{{ egg.about }}</p>
        <p v-if="egg.stale" class="warn">Last hatched {{ egg.fresh }}. Some steps may be out of date.</p>
        <div class="row">
          <a v-if="!isHatched(egg)" class="btn gold" :href="'#' + egg.id">{{ s.prog[egg.id] ? 'Keep building' : 'Hatch this egg' }}</a>
          <button v-else-if="mine(egg)" class="btn gold" @click="visitor">Simulate someone hatching it</button>
          <button v-else class="btn gold" @click="forkEgg(egg)">Fork this egg</button>
          <button v-if="!mine(egg)" class="btn" :aria-pressed="s.starred.includes(egg.id)" @click="star">{{ s.starred.includes(egg.id) ? 'Starred' : 'Star' }}</button>
        </div>
        <p v-if="!canEdit(egg)" class="quiet">Hatch this egg and you can fork it and edit this page.</p>
        <section v-for="(sp, i) in egg.sprints" :key="i"><h2>{{ sp.goal || 'Sprint ' + (i + 1) }}</h2>
          <ol class="recipe" style="margin-top:16px"><li v-for="(st, j) in sp.steps" :key="j">
            <h3>{{ st.name }}</h3>
            <button v-if="canEdit(egg) && editing !== i + '/' + j" class="link" :aria-label="'Edit ' + st.name" @click="edit(i, j)">Edit</button>
            <form v-if="editing === i + '/' + j" @submit.prevent="saveEdit(i, j)"><textarea id="wikiedit" rows="4" v-model="editText" :aria-label="'Instructions for ' + st.name"></textarea><div class="row"><button class="btn gold">Save</button><button type="button" class="btn" @click="editing = ''">Cancel</button></div></form>
            <p v-else>{{ st.text }}</p>
            <p v-if="st.link"><a :href="st.link[1]" target="_blank" rel="noopener">{{ st.link[0] }}</a></p>
            <p v-if="st.todo" class="todo">{{ st.todo }}</p>
            <div v-if="st.code" class="prompt"><pre>{{ st.code }}</pre></div>
          </li></ol></section>
      </div>
      <aside>
        <div class="pod"><NinjaEgg :progress="5" :size="220" :theme="skin(egg)" /></div>
        <dl class="facts">
          <div><dt>Made by</dt><dd>{{ egg.by }}{{ egg.first ? ', the first ninja' : '' }}</dd></div>
          <div v-if="parent"><dt>Forked from</dt><dd><a :href="'#wiki-' + parent.id">{{ parent.name }}</a></dd></div>
          <div><dt>How it uses AI</dt><dd>{{ egg.cat }}. {{ egg.ai }}</dd></div>
          <div v-if="egg.needs"><dt>You’ll need</dt><dd>{{ egg.needs }}</dd></div>
          <div><dt>So far</dt><dd>{{ hatchedOf(egg) }} hatched, {{ count(starsOf(egg), 'star') }}</dd></div>
          <div v-if="s.tips.some(t => t.id === egg.id)"><dt>Notes from ninjas</dt><dd v-for="(t, i) in s.tips.filter(t => t.id === egg.id)" :key="i">{{ t.t }} (you)</dd></div>
          <div v-if="s.history.some(h => h.id === egg.id)"><dt>Page history</dt><dd v-for="(h, i) in s.history.filter(h => h.id === egg.id)" :key="i">{{ h.t }}</dd></div>
        </dl>
      </aside>
    </div>
    <section class="body"><h2>Family tree</h2>
      <ul class="tree"><li v-for="{ e, d } in family" :key="e.id" :style="{ '--d': d }" :class="{ here: e.id === egg.id, kid: d }"><a :href="'#wiki-' + e.id">
        <NinjaEgg :progress="5" :size="64" :theme="e.theme" :animated="false" aria-hidden="true" /><span><b>{{ e.name }}</b><br>by {{ e.by }}, {{ hatchedOf(e) }} hatched</span></a></li></ul>
    </section>
  </main>

  <!-- Profile -->
  <main v-else-if="view === 'ninja'">
    <section class="night"><div class="wrap lead">
      <div><h1>{{ RANKS[rank][0] }}</h1><p>{{ nextText }}</p>
        <ol class="ranks"><li v-for="([n, min, eggs], i) in RANKS.slice(1)" :key="n" :class="{ on: rank > i }"><span>{{ n }}</span><span><b>{{ min }}</b> <small>clout{{ eggs ? ', ' + count(eggs, 'egg') + ' created' : '' }}</small></span></li></ol>
        <p class="quiet">Learning takes you to Apprentice. After that, you rank up by teaching.</p></div>
      <NinjaEgg :progress="rank" :size="380" theme="classic" expression="determined" />
    </div></section>
    <section class="wrap body two">
      <div><h2>Your clout</h2><p v-if="!s.log.length" class="quiet" style="margin-top:12px">None yet. <a href="#create">Hatch your first egg</a> to earn 10.</p>
        <ul v-else class="log"><li v-for="(l, i) in s.log" :key="i"><span>{{ l.t }}</span><b>+{{ l.n }}</b></li><li class="tot"><span>Total</span><b>{{ clout }}</b></li></ul></div>
      <div><h2>How clout is earned</h2><ul class="log"><li><span>You create an egg or a fork</span><b>+20</b></li><li><span>Someone hatches your egg</span><b>+15</b></li><li><span>You hatch an egg</span><b>+10</b></li><li><span>You improve a wiki page</span><b>+5</b></li><li><span>Someone hatches a fork of your egg</span><b>+5</b></li></ul></div>
    </section>
    <section class="wrap body"><button class="btn" @click="restart">Restart the prototype</button><p class="quiet">Clears your progress and eggs in this browser.</p></section>
  </main>
  <div class="toast" role="status" :class="{ show: toast }">{{ toast }}</div>
</template>

<style>
:root{color-scheme:light;--night:#2b2150;--deep:#1d1639;--lilac:#d9cff5;--bg:#f7f4ff;--card:#fff;--ink:#211a3b;--soft:#5d5479;--line:#d8d0ee;--gold:#ffc93f;--red:#c52a2b}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:500 16px/1.55 'M PLUS Rounded 1c',ui-rounded,'Hiragino Maru Gothic ProN',system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-weight:800;line-height:1.1;margin:0;text-wrap:balance}h1{font-size:clamp(32px,4.6vw,52px)}h2{font-size:26px}h3{font-size:20px}
p{margin:0}ul,ol{list-style:none;margin:0;padding:0}a{color:inherit}b{font-weight:800}
:focus-visible{outline:3px solid var(--red);outline-offset:3px}.night :focus-visible,.top :focus-visible{outline-color:#fff}.panel:focus{outline:0}
.wrap{max-width:1240px;margin:auto;padding-inline:max(5vw,16px)}.night{background:var(--night);color:#fff;overflow:clip}
.top{background:var(--deep);color:#fff;display:flex;align-items:center;gap:8px 20px;padding:6px max(5vw,16px)}
.top a{text-decoration:none;display:flex;align-items:center;min-height:44px}.mark{font-size:22px;font-weight:800}.top nav{display:flex;gap:18px;flex:1}.top [aria-current]{box-shadow:inset 0 -3px var(--gold)}.clout{gap:5px;white-space:nowrap}.clout b{color:var(--gold)}
.lead{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center;gap:32px;padding-block:32px}.lead>div:first-child{display:grid;gap:16px;justify-items:start}.lead>.ninja-egg{justify-self:center}.lead p{max-width:46ch;color:var(--lilac);font-size:17px}
.btn{font:inherit;font-weight:800;min-height:48px;padding:10px 20px;border:2px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}.btn:hover{border-color:var(--ink)}
.gold{background:var(--gold);border-color:var(--gold);color:#2a1b05}.gold:hover{background:#ffd976;border-color:#ffd976}
.quiet,.meta{color:var(--soft);font-size:15px}.lead .quiet{color:var(--lilac);font-size:15px}.body{padding-block:36px;display:grid;gap:20px}.body+.body{padding-top:0;justify-items:start}
.bar,.tools,.row{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center}.bar{justify-content:space-between}
select,input:not([type=radio],[type=checkbox]),textarea{font:inherit;color:var(--ink);background:var(--card);border:2px solid var(--line);border-radius:12px;padding:10px 12px;min-height:44px}
.nest{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:20px}
.nest a{display:grid;grid-template-columns:132px minmax(0,1fr);height:100%;background:var(--card);border-radius:22px;overflow:hidden;text-decoration:none;transition:transform .15s}.nest a:hover{transform:translateY(-3px)}
.pod{background:var(--night);display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;place-items:center;padding:8px}.info{padding:18px;display:grid;gap:7px;align-content:start}
.nums{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px}.ok{font-weight:800;font-size:15px}.warn{color:var(--red);font-weight:700;font-size:15px}
.split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.stage{display:grid;grid-template-columns:minmax(0,420px);place-content:center;justify-items:center;gap:20px;padding:28px 20px;min-height:min(680px,calc(100vh - 56px))}
.pips{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;width:min(420px,100%);text-align:center;font-size:14px;color:var(--lilac)}.pips li{border-top:8px solid #51447f;padding-top:6px}.pips .on{border-color:var(--gold)}.pips .now{color:#fff;font-weight:800;border-color:#fff}
.panel{padding:28px max(5vw,20px) 36px clamp(20px,4vw,56px);display:grid;gap:14px;align-content:center;max-width:700px}.panel form,.panel>div{display:grid;gap:14px;justify-items:start;margin-top:10px}.panel form>*{max-width:100%}.panel form>:is(textarea,input,fieldset,.prompt,.opt){width:100%}
.back{font-size:15px;justify-self:start;padding-block:8px}.where{font-weight:700;color:var(--soft)}
fieldset{border:0;padding:0;margin:0;display:grid;gap:8px}legend{padding:0;margin-bottom:10px;font-weight:700}label{font-weight:700}
.opt{display:flex;align-items:center;gap:12px;min-height:50px;padding:10px 14px;background:var(--card);border:2px solid var(--line);border-radius:14px;cursor:pointer;font-weight:500}.opt.on{border-color:var(--ink)}.opt input{width:20px;height:20px;flex:none;margin:0;accent-color:var(--ink)}
.prompt{background:#e9e2fb;border-radius:14px;padding:16px;display:grid;gap:12px;justify-items:start}
.link{font:inherit;background:none;border:0;padding:8px 0;min-height:44px;text-decoration:underline;color:var(--ink);cursor:pointer}.err{color:var(--red);font-weight:700}.err:empty{display:none}
.skins{display:grid;grid-template-columns:repeat(4,minmax(0,92px));gap:8px}.skins label{position:relative;background:var(--night);color:#fff;border-radius:14px;padding:8px 10px;display:grid;justify-items:center;font-size:14px;cursor:pointer;border:3px solid var(--night)}.skins .on{border-color:var(--gold)}.skins input{position:absolute;opacity:0}.skins label:focus-within{outline:3px solid var(--red);outline-offset:2px}
.tree li{padding-left:calc(var(--d)*44px);position:relative}.tree a{display:inline-flex;align-items:center;gap:12px;text-decoration:none;padding:8px 18px 8px 8px;border-radius:18px;background:var(--card);margin-bottom:10px;border:3px solid transparent}.tree .here a{border-color:var(--gold)}.tree .ninja-egg{background:var(--night);border-radius:12px;flex:none}
.tree .kid::before{content:'';position:absolute;left:calc(var(--d)*44px - 24px);top:-10px;width:24px;height:54px;border:solid var(--soft);border-width:0 0 3px 3px;border-radius:0 0 0 12px;z-index:-1}.tree{isolation:isolate}.tree .kid+.kid::before{top:-70px;height:114px}
.ranks{display:grid;width:min(420px,100%);gap:6px}.ranks li{display:flex;justify-content:space-between;padding:8px 14px;border-radius:12px;background:#3a2f66;color:var(--lilac)}.ranks .on{background:var(--gold);color:#2a1b05}
.two{grid-template-columns:repeat(2,minmax(0,1fr));gap:40px}.log{margin-top:12px}.log li{display:flex;justify-content:space-between;gap:16px;padding:11px 0;border-bottom:2px solid var(--line)}.tot{font-weight:800}
.toast{position:fixed;left:50%;top:64px;z-index:9;transform:translate(-50%,-130px);opacity:0;background:var(--deep);color:#fff;padding:12px 20px;border-radius:14px;font-weight:700;transition:.25s;width:max-content;max-width:calc(100vw - 32px);pointer-events:none}.toast.show{transform:translate(-50%,0);opacity:1}
@media(max-width:800px){.split,.two{grid-template-columns:minmax(0,1fr)}.stage{min-height:0;padding-block:16px;gap:10px}.stage .ninja-egg{max-width:min(100%,38vh)}.panel{padding:20px max(5vw,16px) 32px;max-width:none}}
@media(max-width:620px){.lead{grid-template-columns:minmax(0,1fr);gap:8px;padding-block:20px}.lead>.ninja-egg{order:-1;max-width:min(66vw,34vh)}.top nav{gap:14px}.mark{font-size:19px}.nest a{grid-template-columns:112px minmax(0,1fr)}.top{gap:14px;font-size:15px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
.wikihead{display:grid;gap:14px;padding-top:30px}.search{display:flex;flex-wrap:wrap;gap:12px}.search input{flex:1 1 260px}
.board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px;padding-block:24px 8px}.board h2{font-size:22px;border-bottom:4px solid var(--gold);padding-bottom:8px}.board h2+p{margin:8px 0}
.board li{padding:9px 0;border-bottom:1px solid var(--line);line-height:1.4}.board li a{font-weight:700;color:#3a2aa8;font-size:17px}.board li span{display:block;font-size:14px;color:var(--soft)}.board li .warn{display:inline;font-size:14px;color:var(--red)}
.page{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:44px;padding-block:28px}.page>div{display:grid;gap:16px;align-content:start}.page aside{display:grid;gap:18px;align-content:start}.page aside .pod{border-radius:22px;padding:18px}
.facts{margin:0;display:grid;gap:10px}.facts dt{font-weight:800}.facts dd{margin:0;color:var(--soft)}.recipe{display:grid;gap:20px}.recipe li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 16px;border-top:2px solid var(--line);padding-top:14px}.recipe li>*{grid-column:1/-1}.recipe h3{grid-column:1}.recipe .link{grid-column:2;grid-row:1;padding:0;min-height:44px;margin-top:-10px}.recipe form{display:grid;gap:10px}
pre{margin:0;font:500 15px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;width:100%}.todo{background:#ffe9a8;border-radius:10px;padding:8px 12px;font-weight:700}
.author{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);align-items:start}.author .stage{position:sticky;top:0;min-height:100vh}.author .panel{align-content:start}.stepbox{display:grid;gap:8px;background:var(--card);border-radius:18px;padding:16px;width:100%}.stepbox input,.stepbox textarea{width:100%}.stepbox legend{float:left;font-weight:800;margin:0}.stepbox legend+*{clear:both}
.make{background:var(--night);color:#fff;border-radius:24px;padding:26px;display:flex;flex-wrap:wrap;gap:16px 28px;align-items:center;justify-content:space-between}.make p{color:var(--lilac);max-width:56ch;margin-top:8px}.btn:disabled{opacity:.55;cursor:default}.ranks small{font-size:14px;font-weight:500}
@media(max-width:800px){.board,.page,.author{grid-template-columns:minmax(0,1fr)}.page{gap:24px}.author .stage{position:static;min-height:0}.page aside .pod{display:none}}
</style>