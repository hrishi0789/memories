// Content data — all copy in one place
export const content = {
  nav: {
    brand: 'MEMORIES',
    links: [
      { label: 'Research', href: '#research' },
      { label: 'About', href: '#about' },
      { label: 'Services', href: '#services' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  hero: {
    eyebrow: 'NEUROSCIENCE RESEARCH',
    headline: ['THE MIND', 'REMEMBERS', 'WHAT THE BODY', 'CANNOT IGNORE.'],
    subline:
      'Stress is not simply a feeling. It is a physiological state that reshapes attention, memory, and the architecture of the mind itself.',
    cta: 'Explore the Research',
  },
  research: {
    eyebrow: 'INSIDE THE MIND',
    headline: 'Stress is not abstract.',
    body: 'It is a measurable, observable cascade of signals — electrical, chemical, structural — that alters the very networks through which we think, remember, and decide.',
    stats: [
      { value: '1 in 3', label: 'adults report chronic stress affecting cognitive function' },
      { value: '~20%', label: 'of the brain is active during high cognitive load' },
      { value: '8 weeks', label: 'of sustained stress can alter prefrontal cortex connectivity' },
    ],
  },
  about: {
    eyebrow: 'OUR APPROACH',
    headline: 'Between biology, experience, and the signals in between.',
    body: 'We explore the space where neuroscience meets lived experience — mapping the patterns stress leaves inside the mind, and the possibilities that emerge when those patterns are understood.',
  },
  services: {
    eyebrow: 'CAPABILITIES',
    headline: 'Precision insight into cognitive states.',
    items: [
      {
        index: '01',
        title: 'STRESS MONITORING',
        body: 'Continuous biomarker analysis to detect early-stage stress responses before they become chronic patterns.',
      },
      {
        index: '02',
        title: 'COGNITIVE INSIGHTS',
        body: 'Mapping attention, working memory, and decision-making under varying cognitive load conditions.',
      },
      {
        index: '03',
        title: 'PERSONALIZED INTERVENTIONS',
        body: 'Evidence-based protocols adapted to individual neurological and physiological profiles.',
      },
      {
        index: '04',
        title: 'BIOMARKER ANALYSIS',
        body: 'Deep analysis of cortisol, HRV, and neural oscillation patterns to understand stress signatures.',
      },
    ],
    sliderLabel: { high: 'HIGH CORTISOL', low: 'LOW CORTISOL' },
    disclaimer:
      'Illustrative visualization of stress states. Not a medical diagnostic tool.',
  },
  uses: {
    eyebrow: 'IMPACT',
    headline: 'What becomes possible when stress is understood.',
    nodes: [
      { index: '01', title: 'EARLY SIGNALS', body: 'Detect stress responses before they manifest as impairment.' },
      { index: '02', title: 'COGNITIVE LOAD', body: 'Quantify mental burden across tasks and environments.' },
      { index: '03', title: 'BEHAVIORAL PATTERNS', body: 'Identify recurring stress-response cycles over time.' },
      { index: '04', title: 'LONG-TERM INSIGHT', body: 'Track neural resilience and recovery across extended periods.' },
    ],
  },
  cta: {
    headline: 'The mind is measurable.',
    subline: 'Understand the signals before they become the story.',
    button: 'Start a Conversation',
  },
}
