// The State Department CSV quotes every reporting name, including names containing commas.
export function refusalRates(csv) {
  const entries = csv.trim().split(/\r?\n/).slice(1).map(line => {
    const match = /^"([^"]+)",(\d+\.\d+)$/.exec(line);
    if (!match || Number(match[2]) > 100) throw new Error('Invalid B visa refusal table row');
    return [match[1], Number(match[2])];
  });
  return new Map(entries);
}

export function applicantScenario(text, bondPercent, rates) {
  const lines = text.trim() ? text.trim().split(/\r?\n/) : [];
  let count = 0;
  let expected = 0;
  for (const line of lines) {
    const match = /^(\d+)\s+(.+)$/.exec(line.trim());
    if (!match || !Number.isSafeInteger(+match[1]) || +match[1] < 1) throw new Error('Start each line with a positive whole count, then a reporting name.');
    const country = match[2].trim().toUpperCase();
    const rate = rates.get(country);
    if (rate === undefined) throw new Error('Unknown reporting name: ' + country + '. Use the spelling in the table.');
    if (rate === 0) throw new Error(country + ' has a reported zero that can also mean no adjudications. No estimate is available for this mix.');
    count += +match[1];
    expected += +match[1] * (1 - rate / 100);
  }
  const bond = bondPercent === '' ? null : Number(bondPercent);
  if (bond !== null && (!Number.isFinite(bond) || bond < 0 || bond > 100)) throw new Error('Use a bond percentage from 0 to 100.');
  return { count, issuance: count ? expected / count : null, bond };
}

// Apply the scenario to a freshly loaded model so clearing a field restores its original term.
export function applyApplicantScenario(model, scenario) {
  const variant = model.routes.find(r => r.id === 'b1b2').variants[0];
  variant.terms = structuredClone(variant.terms);
  if (scenario.issuance !== null) {
    const term = variant.terms.find(t => t.id === 'issuance');
    Object.assign(term, { scale: scenario.issuance, cites: undefined, sources: [],
      reason: 'FY2025 adjusted refusal rates weighted by the counts of new B applicants entered below. The resulting issuance estimate is ' +
        (100 * scenario.issuance).toFixed(2) + '%. Admission and eligibility are assessed separately.' });
  }
  if (scenario.bond !== null) {
    const term = variant.terms.find(t => t.id === 'ban');
    term.lose = term.lose.map(part => part.share === 'nationality.bondOnly' ? { ...part, weight: scenario.bond / 100 } : part);
  }
}
