// Plain wording for the vocabularies in paths.json. Short names of conditions and answers come from
// the data (condition.short, option.phrase); this file holds only what the data does not word.

export const ABOUT = {
  host: { title: 'Your organisation', sub: 'The US organisation where visitors spend their time.' },
  programme: { title: 'The programme', sub: 'What visitors do and for how long.' },
  participants: { title: 'The visitors', sub: 'Counted across everyone you expect to host.' },
};

export const GROUP_SHORT = {
  esta: 'ESTA', 'b-existing-visa': 'B visitor, visa in hand', 'b-new-visa': 'B visitor, new visa', 'other-sponsor': 'A sponsor not listed',
  'j1-intern-trainee': 'J-1 Intern / Trainee', o1a: 'O-1A', 'h1b-cap-exempt': 'H-1B cap-exempt', tn: 'TN', e3: 'E-3', h1b1: 'H-1B1',
  cenet: 'Cenet', iie: 'IIE', aic: 'Immigration Council', intrax: 'Intrax', 'pan-atlantic': 'Pan Atlantic', aifs: 'AIFS', iaa: 'Arts & Artists', gravity: 'Gravity',
};

export const CATEGORY = { jResearchScholar: 'Research Scholar', jShortTermScholar: 'Short-term Scholar', jSpecialist: 'Specialist', jInternTrainee: 'Intern / Trainee' };

// The kinds of path, in the order the Paths page shows them.
export const SECTIONS = [
  { id: 'j1', kinds: ['j1-sponsor', 'j1-generic'], title: 'Exchange visa (J-1) through a sponsor',
    sub: 'A sponsor organisation takes on your organisation as a host and issues each visitor’s paperwork. The first two steps are each sponsor’s own decision, and that is where sponsors differ. The consulate and the border are the same for all of them.' },
  { id: 'visitor', kinds: ['visitor'], title: 'Come as a visitor',
    sub: 'No sponsor and no employer. Nobody approves the plan in advance; an officer judges it when the visitor applies or arrives.' },
  { id: 'petition', kinds: ['petition'], title: 'Work visa by petition',
    sub: 'Your organisation, or an agent, files a petition that USCIS decides before the visitor applies for the visa.' },
  { id: 'nationality', kinds: ['nationality'], title: 'Work visa for certain nationalities',
    sub: 'A paid professional job, with no petition. Open only to citizens of the named countries.' },
];

export const GROUP_KIND = { 'j1-sponsor': 'J-1 sponsor', 'j1-generic': 'J-1, no named sponsor', visitor: 'Visitor entry', petition: 'Petition', nationality: 'Work visa by nationality' };

export const STEP_SHORT = {
  'activity-permitted': 'Activity is allowed', authorisation: 'ESTA is granted', 'documents-held': 'Visa already in hand',
  'border-admits': 'Border admits', 'consulate-issues': 'Consulate issues visa', 'sponsor-accepts-host': 'Sponsor accepts host',
  'visitor-qualifies': 'Visitor qualifies', 'host-qualifies': 'Host qualifies', 'uscis-approves': 'USCIS approves', 'officer-approves': 'Officer approves',
};

// A cell's status in plain words. `kind` picks the mark: closes, against, for, said, ask, silent.
export const STATUS = {
  'closed-in-writing': { label: 'Ruled out in writing', kind: 'closes' },
  'obstacle-in-writing': { label: 'Written against, not settled', kind: 'against' },
  'obstacle-in-outcomes': { label: 'Past decisions went against it', kind: 'against' },
  'confirmed-by-reply': { label: 'Confirmed in their reply', kind: 'for' },
  'accepted-in-writing': { label: 'Accepted in writing', kind: 'for' },
  'precedent-exists': { label: 'Done before', kind: 'for' },
  'allowed-by-rules': { label: 'Allowed by the rules', kind: 'ok' },
  'asked-on-form': { label: 'Asked on their form', kind: 'said' },
  'addressed-in-writing': { label: 'Mentioned, no side taken', kind: 'said' },
  silent: { label: 'Nothing written', kind: 'silent' },
  'silent-others-object': { label: 'Nothing written here; others object', kind: 'ask' },
};

export const KIND = {
  closes: 'Ruled out in writing',
  against: 'Something against it',
  ask: 'Nothing written here, but others object',
  said: 'Asked or mentioned, no side taken',
  for: 'In your favour: their own words or record',
  ok: 'Allowed by the rules that bind everyone',
  silent: 'Nothing written',
};

export const EV_TYPE = {
  'written-rule': { label: 'Written rule', meaning: 'A sentence the decider or a regulator published.' },
  'form-question': { label: 'Form question', meaning: 'A question on the decider’s form. It shows the answer is collected, not which answer is accepted.' },
  precedent: { label: 'Past placement', meaning: 'A named host where the sponsor placed a visitor, or a count of such hosts.' },
  'measured-rate': { label: 'Measured rate', meaning: 'A count of decisions.' },
  'refusal-reason': { label: 'Appeal decisions', meaning: 'Reasons given in published appeal decisions. They show why petitions fail, not how often.' },
  reply: { label: 'Their reply', meaning: 'The sponsor’s answer to a question put to it.' },
};

export const DIRECTION = { closes: 'rules this out', against: 'counts against this', neutral: 'takes no side', for: 'a matching past case', allows: 'accepts this' };

export const QUOTE_IS = { verbatim: 'Their words', 'our-summary': 'Our summary of the page, not their words', 'our-note': 'Our note', record: 'From the placement records' };

export const DATE_KIND = { checked: 'Page checked', retrieved: 'Retrieved', document: 'Document dated', 'first-captured': 'First captured', archived: 'Archived copy from', analysis: 'Our analysis,', 'analysis-of-records': 'Our analysis of records,', reply: 'Reply received' };

export const NOTE_LABEL = { 'practitioner report': 'Practitioner report', finding: 'Finding', scope: 'Scope', unsourced: 'Unsourced', 'cost gap': 'Cost gap', gap: 'Gap', unconfirmed: 'Unconfirmed', timing: 'Timing' };

export const CHANNEL = { self: 'Each visitor applies', search: 'Find a sponsor first', form: 'Contact by form', lawyer: 'Needs a lawyer', email: 'Contact by email' };

// The motivating case: a small research nonprofit with no employees, a house where visitors live
// and work, visitors paying their own way, 501(c)(3) pending, stays of about six months.
export const EXAMPLE = { hostForm: 'nonprofitPending', hostResearch: 'yes', hostStaff: 'zero', hostWorkplace: 'residential', hostPay: 'zero', workForHost: 'none', activity: 'research', stayMonths: '4to6', selfFunded: 'all' };

// How readily the organiser knows an answer: the three levels the questions are ordered by.
export const EASE = {
  known: { title: 'What you already know', sub: 'Facts about your organisation as it is today.' },
  decision: { title: 'What you would have to decide or check', sub: 'Choices about the programme that are yours to make.' },
  'depends-on-visitors': { title: 'What depends on who comes', sub: 'Answer for the visitors you expect. Skip what you cannot know yet.' },
};

export const FEE_IS = {
  published: 'Published',
  'published-in-part': 'The sponsor publishes its fee; insurance is assumed',
  'estimated-from-other-sponsors': 'An estimate: this sponsor publishes no fee, so this is the mid-point of what other sponsors charge',
  'practitioner-estimate': 'Government fees are published; legal fees are practitioners’ estimates',
};
