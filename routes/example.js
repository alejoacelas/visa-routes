// The example case, used by test.mjs and loadable in the interface.
// A small nonprofit in San Francisco: no staff, 501(c)(3) pending, participants pay
// their own way and stay about six months, mixed nationalities.
export const exampleTitle = 'Small San Francisco nonprofit';
export const example = {
  hostForm: 'nonprofitPending',
  hostStaff: 'zero',
  hostPay: 'zero',
  stayMonths: 6,
  selfFunded: 'all',
  homeRule: 'few',
  // About half from Visa Waiver countries; the rest spread over the other groups ticked.
  nationality: { vwpOther: 'half', e3: true, h1b1: true, tn: true, other: true, bondOnly: true, banPartial: true },
};
