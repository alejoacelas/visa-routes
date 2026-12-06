// The example case, used by test.mjs and loadable in the interface.
// A small nonprofit in San Francisco: no staff, 501(c)(3) pending, participants pay
// their own way and stay about six months, mixed nationalities.
export const exampleTitle = 'Small San Francisco nonprofit';
export const example = {
  hostForm: 'nonprofitPending',
  hostStaff: 0,
  hostPay: 0,
  stayMonths: 6,
  outsideFunding: 0,
  nationality: { banFull: 0, banPartial: 0.05, bondOnly: 0.1, vwp: 0.5, tn: 0.1, e3: 0.05, h1b1: 0.03, skillsList: 0.2 },
};
