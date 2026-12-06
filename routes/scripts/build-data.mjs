// Source of truth for the model. Writes ../data/premises.json, ../data/routes.json and
// ../data/sources.json, and fails if a source id is unknown, a quote is not found in its
// saved copy, or a sentence of sourced prose carries no footnote marker (see "footnotes").
// Run: node scripts/build-data.mjs   (--unsourced lists the statements that have no source)
// Saved page text is read as data only.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { locate } from '../app/locate.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(HERE, '../..');
const OUT = path.resolve(HERE, '../data');
const CHECKED = '2026-12-05';
const read = (rel) => fs.readFileSync(path.join(PROJECT, rel), 'utf8');

// ---------------------------------------------------------------- sources

// Sources already checked in visa-options/ are copied by id.
const upstream = {};
{
  const visas = JSON.parse(read('visa-options/data/visas.json'));
  const host = JSON.parse(read('visa-options/data/fpi-host.json'));
  const add = (s) => { if (!upstream[s.id]) upstream[s.id] = s; };
  for (const cell of Object.values(visas.cells)) (cell.sources || []).forEach(add);
  for (const req of host.requirements) (req.sources || []).forEach(add);
}

// Sources added here. Each quote is checked against `file`.
const SCAN = 'visa-options/sponsors/scans/';
const scan = (slug, title, url, quote) => ({ kind: 'sponsor', title, url, quote, file: `${SCAN}${slug}.md` });
const F = {
  cenet: 'cultural-exchange-network-inc', cv: 'cultural-vistas-inc', ciee: 'council-on-international-educational-exchange-inc',
  iie: 'institute-of-international-education-inc', irex: 'international-research-and-exchanges-board-irex',
  aic: 'american-immigration-council-inc', shrm: 'society-for-human-resource-management', intrax: 'intrax-internship-program',
  sg: 'stage-global', pa: 'pan-atlantic-consultants-inc', aifs: 'american-institute-for-foreign-study-intern-program',
  iaa: 'international-arts-and-artists-inc', gravity: 'gravity-international-programs-inc',
};
const own = {
  'visitor-entry-exceptions': { kind: 'law', title: 'Proclamation 10998, section 6: scope and exceptions', url: 'https://www.whitehouse.gov/presidential-actions/2025/12/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states/', quote: 'traveling on a passport issued by a country not so designated', file: 'routes/challenges/eligibility/entry.txt', checked: '2026-12-06' },
  'visitor-existing': { kind: 'guidance', title: 'State Department: using a valid visa with entries remaining', url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/visa-expiration-date.html', quote: 'Multiple uses of a visa must be for the same purpose of travel allowable on the type of visa you have.', file: 'sources/law/visitor-existing.md', checked: '2026-12-06' },
  'visitor-passport': { kind: 'guidance', title: 'State Department: visa-exempt business visitors', url: 'https://travel.state.gov/content/travel/en/us-visas/business.html', quote: 'citizens of Canada and Bermuda generally do not need visas to conduct temporary business', file: 'sources/law/visitor-passport.md', checked: '2026-12-06' },
  'fam-japanese-specialists': { kind: 'guidance', title: 'State Department Foreign Affairs Manual: Japanese language Specialist program numbers', url: 'https://fam.state.gov/FAM/09FAM/09FAM040205.html', file: 'routes/backtest/evidence/fam-specialist.txt', quote: 'Japanese language Specialists under the Laurasian Institute (P-3-05588) and the Institute of International Education (P-3-14039)' },
  // law, from sources/law
  'ciee-scholar-host': { kind: 'sponsor', title: 'CIEE: Research Scholar and Short-Term Scholar host requirements', url: 'https://www.ciee.org/in-the-usa/blog/which-j-1-program-right-me', quote: 'Needs to be an organization with a clear focus on research.', file: 'sources/sponsors/ciee-program-comparison.md' },
  'ciee-research-degree': { kind: 'sponsor', title: 'CIEE: Research Scholar participant requirements', url: 'https://www.ciee.org/in-the-usa/blog/which-j-1-program-right-me', quote: 'at least a bachelor’s degree in their field of research and experience as a researcher in their field', file: 'sources/sponsors/ciee-program-comparison.md' },
  'h1b-exempt-affiliation': { kind: 'law', title: 'DHS final rule, 18 December 2024: written university affiliation', url: 'https://public-inspection.federalregister.gov/2024-29354.pdf#page=454', quote: 'a formal written affiliation agreement with an institution of higher education that establishes an active working relationship', file: 'sources/law/h1b-cap-exemption-2024.md', checked: '2026-12-06' },
  'h1b-exempt-work': { kind: 'law', title: 'DHS final rule, 18 December 2024: qualifying employment at an exempt institution', url: 'https://public-inspection.federalregister.gov/2024-29354.pdf#page=455', quote: 'at least half of their work time performing job duties at a qualifying institution', file: 'sources/law/h1b-cap-exemption-2024.md', checked: '2026-12-06' },
  'cfr62.22f-resources': { kind: 'law', title: '22 CFR 62.22(f)(2)(i) Host organisation obligations: resources', url: 'https://www.ecfr.gov/current/title-22/section-62.22', quote: 'Have sufficient resources, plant, equipment, and trained personnel available to provide the specified training and internship program;', file: 'sources/law/22cfr-62.22.md' },
  'cfr62.22f-supervision': { kind: 'law', title: '22 CFR 62.22(f)(2)(ii) Host organisation obligations: supervision', url: 'https://www.ecfr.gov/current/title-22/section-62.22', quote: 'Provide continuous on-site supervision and mentoring of trainees and interns by experienced and knowledgeable staff;', file: 'sources/law/22cfr-62.22.md' },
  'cfr62.22b-purpose': { kind: 'law', title: '22 CFR 62.22(b)(1)(i) Trainees and interns: purpose', url: 'https://www.ecfr.gov/current/title-22/section-62.22', quote: 'structured and guided work-based training and internship programs', file: 'sources/law/22cfr-62.22.md' },
  // government data, as recorded in our research notes
  'data-b-refusal': { kind: 'guidance', title: 'State: NIV workload by visa category FY2024 (as recorded in research/data-government.md, B2)', url: 'https://travel.state.gov/content/dam/visas/Statistics/Non-Immigrant-Statistics/NIVWorkload/FY%202024NIVWorkloadbyVisaCategory.pdf', quote: 'B-1/B-2 2,497,104 / 8,995,108 (27.8%)', file: 'visa-options/research/data-government.md' },
  'data-esta-denial': { kind: 'guidance', title: 'CBP testimony on ESTA denial rates, May 2022 (as recorded in research/data-government.md, C4)', url: 'https://www.cbp.gov/travel/international-visitors/esta', quote: '0.56% of applications denied in FY2018, 0.80% FY2019, 1.18% FY2020', file: 'visa-options/research/data-government.md' },
  'data-212e-waivers': { kind: 'unverified', title: 'State: 212(e) waiver recommendations (secondary totals in research/data-government.md, A8)', url: 'https://travel.state.gov/content/travel/en/us-visas/study/exchange/waiver-of-the-exchange-visitor.html', quote: 'about 7,300 recommendations in FY2021 and about 7,400 in FY2019, almost all favourable, mostly No Objection Statements', file: 'visa-options/research/data-government.md' },
  'data-skills-list-size': { kind: 'guidance', title: 'Exchange Visitor Skills List 2024 (as recorded in research/data-government.md, A9)', url: 'https://www.federalregister.gov/documents/2024/12/09/2024-28718/public-notice-of-revised-exchange-visitor-skills-list', quote: 'the 44 countries/areas and fields that trigger 212(e) by skills', file: 'visa-options/research/data-government.md' },
  'data-flyers-2025': { kind: 'guidance', title: 'State: BridgeUSA 2025 category flyers (as recorded in research/data-government.md, A1)', url: 'https://j1visa.state.gov/facts-and-figures-2015-2025/', quote: 'Research Scholar: 17,622; California 3,211; China 4,129, South Korea 2,198, India 1,588.', file: 'visa-options/research/data-government.md' },
  'data-sponsor-volumes': { kind: 'guidance', title: 'ICE SEVP: Top 500 sponsors of new exchange visitors 2024 (as recorded in research/data-government.md, A4)', url: 'https://www.ice.gov/doclib/sevis/btn/2024/2024_Top500_ProgramSponorsNewExchangeVisitors.pdf', quote: 'Cultural Exchange Network (CENET) 2,420; Cultural Vistas 2,936', file: 'visa-options/research/data-government.md' },
  'data-open-doors': { kind: 'practitioner', title: 'IIE Open Doors: International Scholars 2024/25 (as recorded in research/data-traces.md, 1.6)', url: 'https://opendoorsdata.org/data/international-scholars/', quote: '75% mainly do research; 78% are in STEM.', file: 'visa-options/research/data-traces.md' },
  'data-open-doors-origin': { kind: 'practitioner', title: 'IIE Open Doors: International Scholars 2024/25, origin (as recorded in research/data-traces.md, 1.6)', url: 'https://opendoorsdata.org/data/international-scholars/', quote: 'China 25,983, India 19,156.', file: 'visa-options/research/data-traces.md' },
  'data-open-doors-length': { kind: 'practitioner', title: 'IIE Open Doors: International Scholars 2024/25, length of stay (as recorded in research/data-traces.md, 1.6)', url: 'https://opendoorsdata.org/data/international-scholars/', quote: '35% of appointments are shorter than 1 year', file: 'visa-options/research/data-traces.md' },
  'list-counts': { kind: 'guidance', title: 'Our J-1 sponsor list built from State lists: counts by category (sponsors/LIST-NOTES.md)', url: 'https://j1visa.state.gov/participants/how-to-apply/sponsor-search/', quote: 'Research Scholar 886, Short-term Scholar 851, Professor 775, Specialist 443, Intern 102, Trainee 102', file: 'visa-options/sponsors/LIST-NOTES.md' },
  'list-umbrella-counts': { kind: 'guidance', title: 'Our J-1 sponsor list: umbrella and unknown-type sponsors by category (sponsors/LIST-NOTES.md)', url: 'https://j1visa.state.gov/participants/how-to-apply/sponsor-search/', quote: 'Intern 78, Trainee 78, Research Scholar 30, Short-term Scholar 30, Specialist 27, Professor 18', file: 'visa-options/sponsors/LIST-NOTES.md' },
  // sponsor scans
  'scan-cenet-site': scan(F.cenet, 'Cenet: FAQ for scholar and specialist programmes (host eligibility)', 'https://www.cenet.org/impact/faqs-bridgeusa-research-scholar-short-term-scholar-professor-specialist-programs', 'Eligible organizations looking to host a J-1 Research Scholar must have a physical site of activity'),
  'scan-cenet-staff': scan(F.cenet, 'Cenet: FAQ for scholar and specialist programmes (resources and staff)', 'https://www.cenet.org/impact/faqs-bridgeusa-research-scholar-short-term-scholar-professor-specialist-programs', "must be able to support J-1 candidates for the entire duration of the program, have sufficient resources and staff to support the program's goals, and must not require excessive remote work or travel."),
  'scan-cenet-private': scan(F.cenet, 'Cenet: FAQ for scholar and specialist programmes (private hosts)', 'https://www.cenet.org/impact/faqs-bridgeusa-research-scholar-short-term-scholar-professor-specialist-programs', 'Research Scholars, Short-Term Scholars, Professors, and Specialists may work across numerous industries in the private sector as well'),
  'scan-cenet-types': scan(F.cenet, 'Cenet: J-1 visa sponsor page (host types)', 'https://www.cenet.org/j1-visa-sponsor', 'Universities + Research Institutions ... Startups + Growing Companies ... Accelerators + Innovation Hubs ... Established Organizations'),
  'scan-cenet-degree': scan(F.cenet, 'Cenet: FAQ for scholar and specialist programmes (degree)', 'https://www.cenet.org/impact/faqs-bridgeusa-research-scholar-short-term-scholar-professor-specialist-programs', 'A degree is not required, though it is recommended.'),
  'scan-cenet-contact': scan(F.cenet, 'Cenet: contact for hosts (scan frontmatter)', 'https://www.cenet.org/j1-visa-sponsor', 'inquiry form at https://www.cenet.org/j1-visa-sponsor'),
  'scan-cv-host': scan(F.cv, 'Cultural Vistas: J-1 Research Scholar (who can host)', 'https://culturalvistas.org/our-programs/j1services/j1-visa-sponsorship-research-scholar', 'U.S.-based companies, research, and academic institutions can host a research scholar if they have a physical U.S. location and the resources to do so.'),
  'scan-cv-supervisor': scan(F.cv, 'Cultural Vistas: host company eligibility requirements for scholars and specialists (PDF)', 'https://www.researcherusa.com/wp-content/uploads/2024/08/HostCompanyEligibilityRequirements.pdf', "identify supervisor of participant that is located at the participant's site of activity"),
  'scan-cv-five': scan(F.cv, 'Cultural Vistas: employer article on staff numbers (scan frontmatter)', 'https://culturalvistas.org/our-programs/j1services', 'we recommend a minimum of five full-time employees'),
  'scan-cv-contact': scan(F.cv, 'Cultural Vistas: contact for hosts (scan frontmatter)', 'https://hostcompanies.culturalvistas.org/', 'host portal https://hostcompanies.culturalvistas.org/'),
  'scan-ciee-ein': scan(F.ciee, 'CIEE: host organisation requirements (scholars, professors, specialists)', 'https://www.ciee.org/partner/employers/host-interns-and-trainees/resources/host-organization-requirements', 'Hold an Employer Identification Number or Federal Tax Identification Number'),
  'scan-ciee-supervision': scan(F.ciee, 'CIEE: host organisation requirements (supervision)', 'https://www.ciee.org/partner/employers/host-interns-and-trainees/resources/host-organization-requirements', 'Offer ongoing supervision and evaluation'),
  'scan-ciee-homeoffice': scan(F.ciee, 'CIEE: host organisation requirements (prohibited hosts)', 'https://www.ciee.org/partner/employers/host-interns-and-trainees/resources/host-organization-requirements', 'home offices generally are prohibited from hosting'),
  'scan-ciee-types': scan(F.ciee, 'CIEE: scholar FAQ (host types)', 'https://www.ciee.org/in-the-usa/research-training/researchers-scholars-professors-specialists/resources/frequently-asked-questions', 'Many different types of companies and institutions can be host organizations.'),
  'scan-ciee-paid': scan(F.ciee, 'CIEE: intern and trainee programmes are paid (scan frontmatter)', 'https://www.ciee.org/partner/employers/host-interns-and-trainees', 'programs are paid'),
  'scan-ciee-contact': scan(F.ciee, 'CIEE: contact for scholar hosts (scan frontmatter)', 'https://www.ciee.org/in-the-usa/research-training/researchers-scholars-professors-specialists/contact-us', 'https://www.ciee.org/in-the-usa/research-training/researchers-scholars-professors-specialists/contact-us'),
  'scan-iie-hosts': scan(F.iie, 'IIE: academic programme sponsorship (host types)', 'https://www.iie.org/services/us-exchange-visitor-sponsorship/academic-program/', 'IIE works with corporations, established businesses, law firms, research institutes, museums, libraries, post-secondary accredited educational institutions and similar types of host organizations'),
  'scan-iie-degree': scan(F.iie, 'IIE: scholar programme fact sheet (qualification)', 'https://www.iie.org/wp-content/uploads/2024/12/IIE-Scholar-Program-Fact-Sheet-Fees-Jan-25.pdf', "The minimum academic qualification for applicants to these programs is a bachelors' level degree and appropriate experience in the field of research"),
  'scan-iie-fees': scan(F.iie, 'IIE: scholar and specialist fees (scan frontmatter)', 'https://www.iie.org/wp-content/uploads/2024/12/IIE-Scholar-Program-Fact-Sheet-Fees-Jan-25.pdf', 'Scholar (paid by host): up to 6 months $1,500; 6-12 months $1,650'),
  'scan-iie-insurance': scan(F.iie, 'IIE: insurance (scan frontmatter)', 'https://www.iie.org/wp-content/uploads/2024/12/IIE-Scholar-Program-Fact-Sheet-Fees-Jan-25.pdf', 'Individual J-compliant insurance $75-$200/month'),
  'scan-iie-contact': scan(F.iie, 'IIE: scholar programme fact sheet (how hosts apply)', 'https://www.iie.org/wp-content/uploads/2024/12/IIE-Scholar-Program-Fact-Sheet-Fees-Jan-25.pdf', 'A representative of the U.S. host organization should contact IIE at jvisasponsorship@iie.org or 212-984-5313 to begin our online application process.'),
  'scan-irex-hosts': scan(F.irex, 'IREX: application process for visiting scholar sponsorship', 'https://www.irex.org/program/application-process-visiting-scholar-visa-sponsorship', 'Even if you are not a sponsor, you can apply to IREX to be a partner host organization. Your organization must demonstrate it has the necessary infrastructure to host and support visiting scholars'),
  'scan-irex-types': scan(F.irex, 'IREX: US research scholar visa sponsorship (host types)', 'https://www.irex.org/project/us-research-scholar-visa-sponsorship', 'IREX partners with established research institutes, companies, nonprofits, colleges, and other institutions that seek to host visiting scholars.'),
  'scan-irex-supervise': scan(F.irex, 'IREX: application process (host supervises)', 'https://www.irex.org/program/application-process-visiting-scholar-visa-sponsorship', "IREX's partner organizations are responsible to physically host and supervise the research"),
  'scan-irex-funding': scan(F.irex, 'IREX: J-1 exchange visitor application form (financial support)', 'https://www.irex.org/sites/default/files/pdf/irex-j1-exchange-visitor-application.pdf', 'Personal Funding U.S.$ per (month/year)'),
  'scan-irex-news': scan(F.irex, 'IREX: 2025 layoffs and grant terminations (scan frontmatter)', 'https://www.irex.org/', 'March 2025: IREX laid off staff in DC after USAID cuts'),
  'scan-irex-contact': scan(F.irex, 'IREX: contact for hosts (scan frontmatter)', 'https://www.irex.org/us-j-1-visa-sponsorship', 'online J-1 Sponsorship Request form at https://www.irex.org/us-j-1-visa-sponsorship'),
  'scan-aic-degree': scan(F.aic, 'American Immigration Council: research scholar eligibility', 'https://www.americanimmigrationcouncil.org/cultural-exchange/', "Applicants must hold a Bachelor's, Master's, or PhD degree and possess a background as a research scholar, professor, scientist, or with similar expertise"),
  'scan-aic-specialist': scan(F.aic, 'American Immigration Council: specialist eligibility (scan frontmatter)', 'https://www.americanimmigrationcouncil.org/cultural-exchange/', 'Specialist: subject-matter expert, any education level'),
  'scan-aic-docs': scan(F.aic, 'American Immigration Council: host organisation page (scholar documentation)', 'https://www.americanimmigrationcouncil.org/host-organization/', 'They must submit comprehensive documentation detailing the proposed research program, including clear objectives, program funding, and program duration'),
  'scan-aic-contact': scan(F.aic, 'American Immigration Council: contact and application (scan frontmatter)', 'https://www.americanimmigrationcouncil.org/application/', 'application https://www.americanimmigrationcouncil.org/application/'),
  'scan-shrm-rd': scan(F.shrm, 'SHRM: J-1 Research Scholar host requirements', 'https://www.shrm.org/business-solutions/j-1-visa-sponsorship/j1-research-scholar', 'Must be engaged in research and development initiatives'),
  'scan-shrm-supervision': scan(F.shrm, 'SHRM: J-1 Specialist host requirements', 'https://www.shrm.org/business-solutions/j-1-visa-sponsorship/j1-specialist', 'Must provide cultural exchange opportunities, supervision and program evaluations'),
  'scan-shrm-degree': scan(F.shrm, 'SHRM: J-1 Research Scholar participant requirements', 'https://www.shrm.org/business-solutions/j-1-visa-sponsorship/j1-research-scholar', "previous publications and/or several years in the specific field along with at least a Bachelor's degree"),
  'scan-shrm-orgs': scan(F.shrm, 'SHRM: J-1 sponsorship marketing PDF (organisations served)', 'https://www.shrm.org/content/dam/en/shrm/business-solutions/j-1-visa-sponsorship/shrm-j-1-visa-sponsorship.pdf', 'Recruitment Partners, Law Firms, Corporations, Non-profit Organizations, Universities'),
  'scan-shrm-new': scan(F.shrm, 'SHRM: scholar and specialist categories added April 2025 (scan frontmatter)', 'https://www.shrm.org/business-solutions/j-1-visa-sponsorship', 'Research Scholar/Short-Term Scholar/Specialist added April 2025'),
  'scan-shrm-contact': scan(F.shrm, 'SHRM: contact for hosts (scan frontmatter)', 'https://www.shrm.org/business-solutions/j-1-visa-sponsorship', 'consultation request on https://www.shrm.org/business-solutions/j-1-visa-sponsorship'),
  'scan-intrax-types': scan(F.intrax, 'Intrax Global Internships: pricing page (host types)', 'https://www.globalinternships.com/how-it-works/pricing', 'We sponsor programs at private companies, universities, nonprofits, government organizations, and medical and research institutions.'),
  'scan-intrax-assess': scan(F.intrax, 'Intrax Global Internships: Research Scholar (host assessment)', 'https://www.globalinternships.com/programs/research-scholar', "Intrax will assess the host organization's suitability for hosting a research scholar including availability of human resources, physical resources, host organization history"),
  'scan-intrax-funding': scan(F.intrax, 'Intrax Global Internships: Research Scholar funding', 'https://www.globalinternships.com/post/j1-research-scholar', 'Applicants must demonstrate that they can financially support themselves for the duration of their J-1 research scholar program.'),
  'scan-intrax-degree': scan(F.intrax, 'Intrax Global Internships: Research Scholar eligibility', 'https://www.globalinternships.com/programs/research-scholar', "minimally the equivalent of a four-year bachelor's/undergraduate degree plus at least three years of professional experience in the proposed research field"),
  'scan-intrax-it': scan(F.intrax, 'Intrax Global Internships: attorneys page (intern and trainee host staff)', 'https://www.globalinternships.com/partners/attorneys', 'At least 5 full-time employees located at the Site of Activity (SOA); but, will consider exceptions based on host company evaluation'),
  'scan-intrax-contact': scan(F.intrax, 'Intrax Global Internships: contact for hosts (scan frontmatter)', 'https://www.globalinternships.com/partners/request-info', 'https://www.globalinternships.com/partners/request-info'),
  'scan-sg-types': scan(F.sg, 'Stage-Global: J-1 Research Scholar (host types)', 'https://www.stage-global.com/program/j-1-research-scholar-visa/', 'Research Scholar programs can take place at private companies, universities, research institutions, nonprofit organizations, and other eligible host organizations.'),
  'scan-sg-staff': scan(F.sg, 'Stage-Global: employers page (research scholar host staff)', 'https://www.stage-global.com/partner/employers/', 'Organization needs at least one full-time employee on location.'),
  'scan-sg-homeoffice': scan(F.sg, 'Stage-Global: employers page (home office)', 'https://www.stage-global.com/partner/employers/', 'Home office not allowed.'),
  'scan-sg-designation': scan(F.sg, 'Stage-Global: designation not confirmed (scan frontmatter)', 'https://www.stage-global.com', 'designation not independently confirmed'),
  'scan-sg-fees': scan(F.sg, 'Stage-Global: fees (scan frontmatter)', 'https://www.stage-global.com/program/j-1-research-scholar-visa/', 'Research Scholar USD 2,950 first year + USD 950 per additional year'),
  'scan-sg-fees-sts': scan(F.sg, 'Stage-Global: Short-term Scholar fee (scan frontmatter)', 'https://www.stage-global.com', 'Short-term Scholar USD 2,500 + SEVIS 220'),
  'scan-sg-insurance': scan(F.sg, 'Stage-Global: insurance (scan frontmatter)', 'https://www.stage-global.com', 'Stage-Global offers plans at USD 89 or 115/month'),
  'scan-sg-contact': scan(F.sg, 'Stage-Global: contact for hosts (scan frontmatter)', 'https://www.stage-global.com/partner/employers/applications/', 'https://www.stage-global.com/partner/employers/applications/'),
  'scan-pa-scholars': scan(F.pa, 'Pan Atlantic Exchanges: Research and Short-Term Scholar page', 'https://www.panatlanticexchanges.org/research--short-term-scholar.html', 'These programs are typically pursued by independent applicants working directly with a U.S. host institution.'),
  'scan-pa-contact': scan(F.pa, 'Pan Atlantic Exchanges: contact for hosts (scan frontmatter)', 'https://www.panatlanticexchanges.org/host-companies.html', 'Become a J-1 Host form on https://www.panatlanticexchanges.org/host-companies.html'),
  'scan-aifs-new': scan(F.aifs, 'AIFS Professional Pathways: new scholar and specialist categories (blog, 29 Oct 2026)', 'https://blog.aifsprofessionalpathways.com/j1-research-scholar-short-term-scholar-specialist/', 'institutions and corporations across sectors may also be eligible to host these J-1 categories, so long as they are actively conducting research activities.'),
  'scan-aifs-capacity': scan(F.aifs, 'AIFS: limited capacity from January 2027 (LinkedIn post by William Gertz)', 'https://www.linkedin.com/posts/william-gertz-b3b82a4_big-news-at-aifs-we-have-just-received-activity-7516514496010498048-OmwM', 'We will have limited capacity of forms starting January'),
  'scan-aifs-residential': scan(F.aifs, 'AIFS Professional Pathways: eligibility (excluded positions)', 'https://www.aifsprofessionalpathways.com/eligibility/', 'Take place in home/ residential offices, retail locations, motels, or fast-food/casual dining sites'),
  'scan-aifs-it': scan(F.aifs, 'AIFS Professional Pathways: FAQ (intern and trainee hosts)', 'https://www.aifsprofessionalpathways.com/faq/', 'A U.S.-registered business for at least one year; At least 4 full-time employees at the training site'),
  'scan-aifs-contact': scan(F.aifs, 'AIFS Professional Pathways: contact for hosts (scan frontmatter)', 'https://www.aifsprofessionalpathways.com/company-form/', 'host request form https://www.aifsprofessionalpathways.com/company-form/'),
  'scan-iaa-dedicated': scan(F.iaa, 'International Arts & Artists: about page', 'https://artsandartists.org/about/', 'making it the only sponsor dedicated to American arts institutions, cultural organizations, and design firms'),
  'scan-iaa-host': scan(F.iaa, 'International Arts & Artists: become a host organisation', 'https://artsandartists.org/cultural-exchange-programs/about-the-j-1-visa/become-a-host-organization/', 'Be a well-established business or organization that has an Employer Identification Number (EIN) and have been operating in the United States for at least two years.'),
  'scan-iaa-supervision': scan(F.iaa, 'International Arts & Artists: become a host organisation (supervision)', 'https://artsandartists.org/cultural-exchange-programs/about-the-j-1-visa/become-a-host-organization/', 'Provide qualified on-site supervision for the exchange visitor at all times during the program hours.'),
  'scan-iaa-unpaid': scan(F.iaa, 'International Arts & Artists: application process (guarantor funds)', 'https://artsandartists.org/cultural-exchange-programs/about-the-j-1-visa/application-process/', 'if your program is unpaid or has a stipend that is less than the cost of living requires, the required amount will be $3000 USD per month.'),
  'scan-iaa-degree': scan(F.iaa, 'International Arts & Artists: scholar eligibility (scan frontmatter)', 'https://artsandartists.org/cultural-exchange-programs/', 'Scholars = at least a degree from outside the U.S.'),
  'scan-iaa-fees': scan(F.iaa, 'International Arts & Artists: programme fees by duration', 'https://artsandartists.org/cultural-exchange-programs/about-the-j-1-visa/application-process/', '4 to 6 months $1250'),
  'scan-iaa-insurance': scan(F.iaa, 'International Arts & Artists: insurance (scan frontmatter)', 'https://artsandartists.org/cultural-exchange-programs/', 'Seven Corners from $71/month'),
  'scan-iaa-contact': scan(F.iaa, 'International Arts & Artists: contact for hosts (scan frontmatter)', 'https://artsandartists.org/cultural-exchange-programs/', 'info@artsandartists.org'),
  'scan-gravity-host': scan(F.gravity, 'Gravity International Programs: host company application (eligibility)', 'http://www.gravityintprog.com/host-company-application', 'Legally registered U.S. business, operational for at least 6 months; Professional office setting (no home-based businesses)'),
  'scan-gravity-fees': scan(F.gravity, 'Gravity International Programs: Specialist fees (scan frontmatter)', 'http://www.gravityintprog.com/', 'Specialist up to 12 months $3,600; up to 6 months $2,600'),
  'scan-gravity-contact': scan(F.gravity, 'Gravity International Programs: host registration (scan frontmatter)', 'http://www.gravityintprog.com/register?host', 'host registration http://www.gravityintprog.com/register?host'),
  // what scholar and specialist sponsors say about host staff, home offices and residences (tallied in MODEL.md)
  'scan-iie-staff': scan(F.iie, 'IIE: host staff minimum (our scan summary)', 'https://www.iie.org/services/us-exchange-visitor-sponsorship/academic-program/', 'Scholars: none stated'),
  'scan-irex-staff': scan(F.irex, 'IREX: host staff minimum (our scan summary)', 'https://www.irex.org/program/application-process-visiting-scholar-visa-sponsorship', 'companies with fewer than 25 full-time employees or under $3M revenue "may require a site visit"'),
  'scan-shrm-staff': scan(F.shrm, 'SHRM: host staff minimum (our scan summary)', 'https://www.shrm.org/business-solutions/j-1-visa-sponsorship', 'none stated; hosts under 25 employees and/or under $3M revenue need a site visit ($200)'),
  'scan-ciee-staff': scan(F.ciee, 'CIEE: host staff minimum (our scan summary)', 'https://www.ciee.org/partner/employers/host-interns-and-trainees/resources/host-organization-requirements', 'none stated; site visit exemption requires more than 25 full-time staff and more than $3M revenue'),
  'scan-iaa-staff': scan(F.iaa, 'International Arts & Artists: host staff minimum (our scan summary)', 'https://artsandartists.org/cultural-exchange-programs/about-the-j-1-visa/become-a-host-organization/', 'none stated (hosts with fewer than 25 employees must submit a full-time staff list)'),
  'scan-pa-staff': scan(F.pa, 'Pan Atlantic Exchanges: host staff minimum (our scan summary)', 'https://www.panatlanticexchanges.org/host-companies.html', 'none stated; site visit if not >25 full-time staff'),
  'scan-intrax-staff': scan(F.intrax, 'Intrax Global Internships: research scholar host staff (our scan summary)', 'https://www.globalinternships.com/programs/research-scholar', 'Research Scholar host page lists no employee minimum.'),
  'scan-cv-staff': scan(F.cv, 'Cultural Vistas: scholar and specialist host staff (our scan summary)', 'https://culturalvistas.org/our-programs/j1services/j1-visa-sponsorship-research-scholar', 'Scholars/Specialists: none stated.'),
  'scan-cv-homeoffice': scan(F.cv, 'Cultural Vistas: excluded intern and trainee hosts (our scan summary)', 'https://culturalvistas.org/our-programs/j1services/j1-visa-sponsorship-intern-trainee', 'Intern/Trainee excludes camps, economy hotels, fast food, bakeries, retail, home offices'),
  'scan-intrax-residence': scan(F.intrax, 'Intrax Global Internships: intern and trainee host office (our scan summary)', 'https://www.globalinternships.com/partners/attorneys', "suitable office (not a supervisor's residence)"),
  'scan-greenheart-residence': scan('greenheart-exchange', 'Greenheart Exchange: intern and trainee host location (our scan summary)', 'https://greenheartexchange.org/', 'suitable location (no personal residences, warehouses, clinical settings, remote access)'),
  'scan-interexchange-homebased': scan('interexchange-inc', 'InterExchange: intern and trainee host setting (our scan summary)', 'https://www.interexchange.org/programs/career-training/', 'office-type setting, no home-based businesses'),
  'scan-aiesec-residential': scan('aiesec-united-states', 'AIESEC United States: intern and trainee training site (our scan summary)', 'https://www.aiesecus.org/host/global-current', 'training site at a commercial address (non-residential facilities)'),
  'scan-cv-count': scan(F.cv, 'Cultural Vistas: Intern/Trainee host requirements (who counts as staff)', 'https://culturalvistas.org/our-programs/j1services/j1-visa-sponsorship-intern-trainee', 'GTDP cannot count contractors, part-time employees, remote employees, or employees that are frequently off-site'),
  'scan-cv-it': scan(F.cv, 'Cultural Vistas: J-1 Intern/Trainee host requirements', 'https://culturalvistas.org/our-programs/j1services/j1-visa-sponsorship-intern-trainee', 'Have been incorporated and in operation for at least one year and have at least five full-time staff at the training location'),
  // added for the per-statement footnotes
  'aic-fee-export': { kind: 'sponsor', title: 'American Immigration Council: J-1 fees (export control screening)', url: 'https://www.americanimmigrationcouncil.org/cultural-exchange/fees/', quote: 'Export Control Screening Fee*** | Research Scholar, Professor, Short-Term Scholars | $150', file: 'sources/sponsors/aic-fees.md' },
  'scan-cenet-aisafety': scan(F.cenet, 'Cenet: how international researchers are shaping AI innovation (placements)', 'https://www.cenet.org/impact/how-international-researchers-are-shaping-the-future-of-ai-innovation', 'Esben K.C. is working in AI safety, including research into model behavior and benchmarks for how AI models may influence users.'),
  'scan-cenet-accredited': scan(F.cenet, 'Cenet: researcher and specialist programme page (host requirements)', 'https://www.cenet.org/programs/researcher-specialist-short-term-scholar-professor-exchange-usa', 'Be an accredited post-secondary institution'),
  // added 6 Dec 2026 from the datasets in routes/datasets and routes/sevis/hosts
  'shrm-inquiry-residential': { kind: 'sponsor', title: 'SHRM: J-1 sponsorship inquiry form (programmes it will not sponsor)', url: 'https://shrm.formstack.com/forms/j1visa', quote: 'Programs at camps or residential facilities, economy hotels, or home offices', file: 'sources/sponsors/shrm-inquiry-form.md', checked: '2026-12-06' },
  'vetting-cenet-change': { kind: 'practitioner', title: 'Our comparison of archived Cenet programme pages (datasets/vetting/wayback-changes.csv)', url: 'https://web.archive.org/web/20260415064954/https://www.cenet.org/programs/researcher-specialist-short-term-scholar-professor-exchange-usa', quote: 'Added to the Researcher/Specialist host requirements', file: 'routes/datasets/vetting/wayback-changes.csv' },
  'data-h1b-small': { kind: 'practitioner', title: 'Our analysis of the USCIS H-1B Employer Data Hub joined to IRS records (datasets/employers/FINDINGS.md)', url: 'https://www.uscis.gov/tools/reports-and-studies/h-1b-employer-data-hub', quote: 'first-time H-1B workers (16%) at matched nonprofits with income under $100,000', file: 'routes/datasets/employers/FINDINGS.md' },
  'data-appeals-small': { kind: 'practitioner', title: 'Our reading of appealed H-1B denials, 2015 to 2026 (datasets/appeals/FINDINGS.md)', url: 'https://www.uscis.gov/administrative-appeals/aao-decisions/aao-non-precedent-decisions', quote: '97 of 102 such decisions were dismissed and none sustained', file: 'routes/datasets/appeals/FINDINGS.md' },
  'scan-ciee-largest': scan(F.ciee, 'CIEE: size (our scan summary)', 'https://www.ciee.org/in-the-usa/research-training/researchers-scholars-professors-specialists', 'CIEE is the largest J-1 sponsor (30,000+ participants a year'),
  'scan-intrax-rs2023': scan(F.intrax, 'Intrax Global Internships: Research Scholar designation', 'https://www.globalinternships.com/programs/research-scholar', 'Intrax has been a U.S. Department of State-designated J-1 Research Scholar sponsor since 2023'),
  'scan-iaa-residency': scan(F.iaa, 'International Arts & Artists: known hosts (our scan summary)', 'https://www.artsandartists.org/', 'Artpace San Antonio (artist residency)'),
  'scan-gravity-designated': scan(F.gravity, 'Gravity International Programs: categories claimed (scan frontmatter)', 'http://www.gravityintprog.com/', 'in Specialist, Training and Intern categories'),
};

const usedSources = new Set();
const src = (...ids) => {
  for (const id of ids) {
    if (!upstream[id] && !own[id]) throw new Error(`Unknown source id: ${id}`);
    usedSources.add(id);
  }
  return ids;
};
const quoteOf = (id) => (own[id] || upstream[id]).quote;

// ---------------------------------------------------------------- premises

const J = 'judgment';
const judged = (reason, ...ids) => ({ basis: J, reason, ...(ids.length ? { sources: src(...ids) } : {}) });
const yesNo = [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }];

// Shares of participants are asked as rough levels, each standing for one share. An exact share
// from 0 to 1 is also accepted.
const levels = [
  { id: 'none', label: 'None', short: 'none', share: 0 },
  { id: 'few', label: 'A few', short: 'a few', share: 0.15 },
  { id: 'half', label: 'About half', short: 'about half', share: 0.5 },
  { id: 'most', label: 'Most', short: 'most', share: 0.85 },
  { id: 'all', label: 'All', short: 'all', share: 1 },
];

const premises = [
  // ---- host
  {
    id: 'hostForm', group: 'host', type: 'categorical',
    question: 'What kind of US legal entity is the host?',
    detail: 'The host is the US organisation where participants spend their time{ours}. Answer for the entity that would sign a sponsor\'s host agreement or, for a work visa, be the employer; a project under a fiscal sponsor answers for the fiscal sponsor{ours}. An IRS letter means the IRS has recognised 501(c)(3), (c)(4) or (c)(6) status{h1b-irs-determination}; a filed application counts as no letter yet{ours}. A separate question asks which cap exemption applies to the job{h1b-cap-exempt-statute,h1b-exempt-work}. J-1 sponsors take companies and nonprofits alike{state-stem} but need a US entity with an EIN{cfr62.22ein,scan-ciee-ein}. Visitor routes ask nothing of the host{ours}.',
    detailSources: src('h1b-irs-determination', 'h1b-cap-exempt-statute', 'state-stem', 'cfr62.22ein', 'scan-ciee-ein'),
    values: [
      { id: 'nonprofitDetermined', label: 'Nonprofit with an IRS letter, university or government body' },
      { id: 'nonprofitPending', label: 'Nonprofit with no IRS letter yet' },
      { id: 'forProfit', label: 'For-profit company' },
      { id: 'none', label: 'No US legal entity' },
    ],
    baseRate: { dist: { nonprofitDetermined: 0.5, nonprofitPending: 0.1, forProfit: 0.3, none: 0.1 }, ...judged('No data on who hosts short research and fellowship stays outside universities. Assumes established nonprofits, universities and companies are most common and one host in ten has no US entity yet.') },
  },
  {
    id: 'hostResearch', group: 'host', type: 'binary',
    question: 'Does the host itself do research?',
    detail: 'Yes if research, scholarship or R&D that the organisation carries out or directs is an important and substantial activity, even if it is not the main one (the H-1B rule calls this a fundamental activity){h1b-fundamental-activity}. Running events, teaching or grant-making alone does not count{ours}. Why it matters: Research Scholars and Short-term Scholars are placed at "research institutions ... or similar types of institutions"{cfr62.4f}; three sponsors require a research-active host{scan-shrm-rd}.',
    detailSources: src('h1b-fundamental-activity', 'cfr62.4f', 'scan-shrm-rd'),
    values: yesNo,
    baseRate: { dist: { yes: 0.6, no: 0.4 }, ...judged('Organisations bringing researchers and fellows mostly do research, but residencies, accelerators and convening organisations often do not.') },
  },
  {
    id: 'capExemption', group: 'host', type: 'categorical',
    question: 'Which H-1B cap exemption applies to this job?',
    detail: 'Choose the first description that fits{ours}. A qualifying institution of higher education need not conduct research{h1b-cap-exempt-statute}. A related nonprofit can qualify through shared ownership or control, operation by the institution, attachment as a member, branch, cooperative or subsidiary, or a formal agreement establishing active collaboration where a fundamental nonprofit activity directly contributes to the education or research mission{h1b-exempt-affiliation,h1b-cap-exempt-statute}. For a nonprofit research organisation, conducting basic or applied research must be a fundamental activity; a government research organisation can also qualify by promoting that research{h1b-fundamental-activity}. For another employer, at least half the job must directly advance higher education, nonprofit research or government research at a qualifying institution; qualifying US telework counts{h1b-exempt-work}. Leave the question unanswered if you have not established which applies{ours}.',
    detailSources: src('h1b-cap-exempt-statute', 'h1b-exempt-affiliation', 'h1b-fundamental-activity', 'h1b-exempt-work'),
    values: [
      { id: 'university', label: 'The employer is a qualifying institution of higher education' },
      { id: 'affiliate', label: 'The employer is a qualifying university-related nonprofit' },
      { id: 'researchOrg', label: 'The employer is a qualifying nonprofit or government research organisation' },
      { id: 'qualifyingWork', label: 'At least half the job advances a qualifying institution’s mission under the employment rule' },
      { id: 'none', label: 'None of these exemptions applies' },
    ],
    baseRate: { dist: { university: 0.05, affiliate: 0.05, researchOrg: 0.15, qualifyingWork: 0.05, none: 0.70 }, ...judged('No frequency data for these hosts. The former model gave an unknown host a 30% chance to clear its legal-form and research gates together (0.5 × 0.6). Preserve that total until the job is described. The split across the four qualifying options is a judgment and has no effect on route priority.') },
  },
  {
    id: 'hostStaff', group: 'host', type: 'categorical',
    question: 'How many full-time employees work at the site?',
    detail: 'Count paid full-time employees based at the site where participants will be{ours}. One sponsor says contractors, part-time employees and remote employees do not count{scan-cv-count}; assume the same for volunteers and founders who are not on payroll{ours}. Why it matters: Intern and Trainee sponsors set minimums of four to six{aic-host-it,scan-cv-it,scan-aifs-it}. For scholars and specialists, eight of the nine sponsors that state a position set no minimum{scan-iie-staff} and one requires an employee on location{scan-sg-staff}. Hosts with fewer than 25 employees usually get a site visit{cfr62.22g4}, which is an up-front cost and changes no route{ours}.',
    detailSources: src('scan-cv-count', 'aic-host-it', 'scan-cv-it', 'scan-aifs-it', 'cfr62.22g4', 'scan-sg-staff', 'scan-iie-staff'),
    values: [
      { id: 'zero', label: 'None' },
      { id: '1to4', label: '1 to 4' },
      { id: '5plus', label: '5 or more' },
    ],
    baseRate: { dist: { zero: 0.15, '1to4': 0.25, '5plus': 0.6 }, ...judged('No data. Assumes most hosts outside universities are small, and about one in seven has no payroll staff.') },
  },
  {
    id: 'hostYears', group: 'host', type: 'threshold', unit: 'years',
    question: 'How long has the host operated in the US?',
    detail: 'Count from when the organisation began operating in the US, not from incorporation alone{ours}. Why it matters: Intern and Trainee sponsors ask for one or two years{scan-cv-it,aic-host-it}; one arts sponsor asks two years for scholars{scan-iaa-host}; another asks six months{scan-gravity-host}; others weigh "host organization history"{scan-intrax-assess}.',
    detailSources: src('aic-host-it', 'scan-cv-it', 'scan-iaa-host', 'scan-gravity-host', 'scan-intrax-assess'),
    exact: { prompt: 'Exact years operating (decimals allowed)', integer: false },
    bands: [
      { id: 'under1', label: 'Under 1 year', lo: 0, hi: 1 },
      { id: '1to2', label: '1 to 2 years', lo: 1, hi: 2 },
      { id: '2plus', label: '2 years or more', lo: 2, hi: 50 },
    ],
    baseRate: { dist: { under1: 0.15, '1to2': 0.15, '2plus': 0.7 }, ...judged('No data. Assumes most hosts are established and about three in ten are under two years old.') },
  },
  {
    id: 'hostWorkplace', group: 'host', type: 'categorical',
    question: 'Where will participants spend their programme time?',
    detail: 'The site is the address a J-1 sponsor lists on the DS-2019 form{cfr62.26h} and may visit{aic-sitevisit}. Choose the last answer if the host has no US site, or if participants would take part remotely for more than 40% of programme time{ours}. Why it matters: every J-1 category ties the visitor to a listed site{cfr62.26h,cfr62.20f}, State accepts at most 40% remote participation{gd2023-01}, sponsors ask for a physical US location{scan-cv-host,scan-gravity-host}, and several exclude home offices{scan-ciee-homeoffice,scan-sg-homeoffice,scan-gravity-host,scan-aifs-residential}. No sponsor publishes whether a house where participants live and work is acceptable{ours}. Visitor and work-visa routes do not depend on the site{ours}.',
    detailSources: src('cfr62.26h', 'cfr62.20f', 'gd2023-01', 'scan-cv-host', 'scan-ciee-homeoffice', 'scan-sg-homeoffice', 'scan-gravity-host', 'scan-aifs-residential'),
    values: [
      { id: 'dedicated', label: 'At a workplace the host controls: office, lab, campus or studio' },
      { id: 'shared', label: 'At a co-working space or inside another organisation' },
      { id: 'residential', label: 'At a house or residential building where participants also live' },
      { id: 'remote', label: 'Mostly away from any host site: remote more than 40% of the time' },
    ],
    baseRate: { dist: { dedicated: 0.55, shared: 0.18, residential: 0.1, remote: 0.17 }, ...judged('No data. Assumes most hosts have their own premises, residential programmes are a small minority, and about one programme in six has no US site or is mostly remote.') },
  },
  {
    id: 'hostSupervisor', group: 'host', type: 'binary',
    question: 'Will a named person at the site supervise each participant?',
    detail: 'A person qualified in the participant\'s field{cfr62.9staff}, based at the site{scan-cv-supervisor}, who meets the participant regularly, signs evaluations{scan-ciee-supervision} and answers to the sponsor{ours}. An employee clearly counts{ours}. Whether an unpaid founder or a senior fellow counts is each sponsor\'s call; answer yes if that person is reliably on site{ours}. Why it matters: the regulation requires continuous on-site supervision for Interns and Trainees{cfr62.22f-supervision}, and scholar and specialist sponsors ask for a supervisor at the site{scan-cv-supervisor,scan-ciee-supervision,scan-irex-supervise}.',
    detailSources: src('cfr62.22f-supervision', 'scan-cv-supervisor', 'scan-ciee-supervision', 'scan-irex-supervise', 'cfr62.9staff'),
    values: yesNo,
    baseRate: { dist: { yes: 0.85, no: 0.15 }, ...judged('Most hosts can name someone; the exceptions are peer-run residencies with nobody senior on site.') },
  },
  {
    id: 'hostPay', group: 'host', type: 'categorical',
    question: 'How much will the host pay each participant?',
    detail: 'Count salary or stipend in cash, as a yearly rate{ours}. Leave out reimbursement of actual travel, lodging and meal costs, and money from anyone else (home employer, fellowship, grant){ours}. Why it matters: a visitor may receive only expenses from a US source{V32,V27}. Work visas need a salary{lca-02}: professional-level pay for TN{tn-10}, and at least the prevailing wage for H-1B, E-3 and H-1B1{h1b-lca-wage}, which is about $100,000 a year for an entry-level computer research scientist in San Francisco{lca-04} and lower in cheaper areas and occupations{ours}.',
    detailSources: src('V32', 'V27', 'tn-10', 'h1b-lca-wage', 'lca-02', 'lca-04'),
    values: [
      { id: 'zero', label: 'Nothing, or expenses only' },
      { id: 'under60k', label: 'Under $60,000 a year' },
      { id: '60to100k', label: '$60,000 to $99,999 a year' },
      { id: '100kplus', label: '$100,000 a year or more' },
    ],
    baseRate: { dist: { zero: 0.35, under60k: 0.3, '60to100k': 0.2, '100kplus': 0.15 }, ...judged('No data. Assumes about a third of programmes pay nothing, a third pay a stipend below a professional salary and a third pay a salary.') },
  },
  {
    id: 'feeBudget', group: 'host', type: 'threshold', unit: 'USD per participant',
    question: 'What is the most that can be spent on fees per participant?',
    detail: 'Count visa, sponsor, legal and insurance fees for one stay, whoever pays them: host, participant or funder{ours}. Leave out wages, living costs and one-off host costs such as a site visit{ours}. For a six-month stay the fees are about $41 on the Visa Waiver Program{esta-fee-fy2027}, $435 on a B visa{V39,vif-statute}, $2,300 to $4,100 through a J-1 sponsor{cv-fees,shrm-fees} and $6,300 or more for an O-1A with a lawyer{o1-attorney-fees}.',
    detailSources: src('esta-fee-fy2027', 'V39', 'vif-statute', 'cv-fees', 'shrm-fees', 'o1-attorney-fees'),
    exact: { prompt: 'Exact cap per participant, in dollars', integer: true },
    bands: [
      { id: 'under600', label: 'Under $600', lo: 0, hi: 600 },
      { id: '600to1999', label: '$600 to $1,999', lo: 600, hi: 2000 },
      { id: '2000to4999', label: '$2,000 to $4,999', lo: 2000, hi: 5000 },
      { id: '5000to9999', label: '$5,000 to $9,999', lo: 5000, hi: 10000 },
      { id: '10000plus', label: '$10,000 or more', lo: 10000, hi: 50000 },
    ],
    baseRate: { dist: { under600: 0.02, '600to1999': 0.05, '2000to4999': 0.28, '5000to9999': 0.35, '10000plus': 0.3 }, ...judged('No data. J-1 fees are about one month of living costs in a US city, so few programmes that fund or recruit for a multi-month stay cannot bear them; about a third cannot bear a lawyer-led petition.') },
  },

  // ---- participants
  {
    // A mix: the groups are a partition of all countries, and the answer is the set of groups expected.
    // The engine turns it into one share per part (see MODEL.md, "Participant mix").
    id: 'nationality', group: 'participants', type: 'mix',
    question: 'Which of these groups of countries do you expect participants from?',
    detail: 'Tick every group you expect at least one participant from{ours}. The groups are the country lists that open or close routes{ban-full-list,ban-partial-list,V42,V07}, and every country is in exactly one of them{ours}. A group left unticked counts as nobody{ours}. The ticked groups share the participants in proportion to how common each is among visiting researchers; say "a few", "about half" or "most" for a group to set its share yourself{ours}. The travel-ban lists are reviewed every 180 days and the bond list can change on 15 days\' notice{?}.',
    detailSources: src('ban-full-list', 'ban-partial-list', 'V42', 'V07'),
    parts: [
      { id: 'vwp', label: 'Citizens of Visa Waiver countries' },
      { id: 'tn', label: 'Citizens of Canada or Mexico' },
      { id: 'e3', label: 'Citizens of Australia' },
      { id: 'h1b1', label: 'Citizens of Chile or Singapore' },
      { id: 'bondOnly', label: 'Citizens of B-visa bond countries' },
      { id: 'banPartial', label: 'Citizens of partial travel-ban countries' },
      { id: 'banFull', label: 'Citizens of full travel-ban countries' },
    ],
    groups: [
      {
        id: 'vwpOther', label: 'Visa Waiver countries', examples: 'most of Europe, the UK, Japan, South Korea, Israel', parts: ['vwp'], effect: 'opens',
        detail: 'The 42 countries whose citizens can visit for up to 90 days without a visa{V07}, except Australia, Chile and Singapore, which have their own rows{ours}: most of Europe, the UK, New Zealand, Japan, South Korea, Taiwan, Israel and Qatar{V07}. Leave out dual nationals of Cuba, Iran, Iraq, North Korea, Sudan or Syria{V13} and people who have travelled to those countries or to Libya, Somalia or Yemen since 2011{?} (Cuba since 2021){V12}; they need a visa{V12,V13}.',
        detailSources: src('V07', 'V12', 'V13'),
        weight: { value: 0.37, ...judged('China and India, which are not Visa Waiver countries{ours}, supply about 39% of the 116,540 international scholars at US universities{data-open-doors-origin}; South Korea, Germany, Japan, France, Italy, the UK and Spain make up much of the rest{?}.', 'data-open-doors-origin') },
      },
      {
        id: 'e3', label: 'Australia', parts: ['vwp', 'e3'], effect: 'opens',
        detail: 'Australian citizens can take the E-3 visa for a paid specialty-occupation job{e3-01}, and can visit on the Visa Waiver Program{V07}.',
        detailSources: src('e3-01', 'V07'),
        weight: { value: 0.02, ...judged('Australia is a small sender of researchers by headcount.') },
      },
      {
        id: 'h1b1', label: 'Chile or Singapore', parts: ['vwp', 'h1b1'], effect: 'opens',
        detail: 'Citizens of Chile and Singapore can take the H-1B1 visa for a paid specialty-occupation job{h1b1-01}, and can visit on the Visa Waiver Program{V07}.',
        detailSources: src('h1b1-01', 'V07'),
        weight: { value: 0.01, ...judged('Chile and Singapore are small senders of researchers.') },
      },
      {
        id: 'tn', label: 'Canada or Mexico', parts: ['tn'], effect: 'opens',
        detail: 'Citizens of Canada and Mexico can take TN status for a paid professional job{?}. Canadians apply at the border with no visa{tn-13}; Mexicans need a visa{tn-14}.',
        detailSources: src('tn-13', 'tn-14'),
        weight: { value: 0.06, ...judged('Canada and Mexico are mid-sized senders of researchers.') },
      },
      {
        id: 'other', label: 'Anywhere else', examples: 'China, India, Brazil, Turkey and every country on no list', parts: [], effect: 'none',
        detail: 'Every country on none of the other lists, including China, India, Brazil, Colombia, the Philippines, Kenya and Pakistan{ours}. Their citizens need a visa for every route{V07} and face no ban or bond{ours}.',
        detailSources: src('V07'),
        weight: { value: 0.45, ...judged('What is left after the other groups{ours}. China and India alone supply about 39% of international scholars at US universities{data-open-doors-origin}.', 'data-open-doors-origin') },
      },
      {
        id: 'bondOnly', label: 'B-visa bond countries', examples: 'such as Bangladesh, Nepal, Ethiopia, Uganda', parts: ['bondOnly'], effect: 'limits',
        detail: 'Some otherwise eligible applicants must post a refundable bond if directed by the consular officer{V42}. Countries that are also on a travel-ban list (such as Nigeria, Venezuela and Tanzania){V44} belong to the ban rows{ours}.',
        detailSources: src('V42', 'V44'),
        weight: { value: 0.04, ...judged('The list is mostly low-volume senders of researchers.') },
      },
      {
        id: 'banPartial', label: 'Partial travel-ban countries', examples: 'such as Nigeria, Venezuela, Cuba, Tanzania', parts: ['banPartial'], effect: 'limits',
        detail: 'Angola, Antigua and Barbuda, Benin, Burundi, Cote d\'Ivoire, Cuba, Dominica, Gabon, The Gambia, Malawi, Mauritania, Nigeria, Senegal, Tanzania, Togo, Tonga, Venezuela, Zambia, Zimbabwe{ban-partial-list}. B and J visas (and F, M) are suspended for them{ban-partial-classes}; O, H, E and TN are not{ban-partial-classes}. Turkmenistan is suspended for immigrant visas only{ban-turkmenistan} and belongs to "anywhere else"{ours}.',
        detailSources: src('ban-partial-list', 'ban-partial-classes', 'ban-turkmenistan'),
        weight: { value: 0.03, ...judged('Nigeria is the main sender of researchers on the list.') },
      },
      {
        id: 'banFull', label: 'Full travel-ban countries', examples: 'such as Iran, Syria, Afghanistan, Sudan', parts: ['banFull'], effect: 'limits',
        detail: 'Afghanistan, Burkina Faso, Burma, Chad, Equatorial Guinea, Eritrea, Haiti, Iran, Laos, Libya, Mali, Niger, Republic of the Congo, Sierra Leone, Somalia, South Sudan, Sudan, Syria, Yemen, and holders of Palestinian Authority travel documents{ban-full-list}. Proclamation 10998 suspends every visa class for them{ban-full-list}. For individual exceptions, check the person’s location and visa on the applicable effective date and any unrestricted second passport{visitor-entry-exceptions}.',
        detailSources: src('ban-full-list', 'visitor-entry-exceptions'),
        weight: { value: 0.02, ...judged('Iran is the only large sender of researchers on the list; the rest send few.') },
      },
    ],
  },
  {
    id: 'visitorReady', group: 'participants', type: 'fraction',
    question: 'How many could seek B visitor admission for this trip without applying for a new visa?',
    detail: 'Count each participant once if they have a usable B visa covering the purpose, valid at entry with an entry remaining{visitor-existing}, or qualify for visa-exempt B admission, as many Canadian and Bermudian citizens do{visitor-passport}. Check entry restrictions individually: the proclamation considers location and visa validity on the applicable effective date and exempts certain dual nationals travelling on an unrestricted passport{visitor-entry-exceptions}. Count only people who clear these document and restriction checks{ours}. ESTA alone belongs to the separate 90-day route{V02}. The officer still decides admission and duration{V21,visitor-existing}.',
    detailSources: src('visitor-existing', 'visitor-passport', 'visitor-entry-exceptions', 'V02', 'V21'),
    baseRate: { mean: 0.15, ...judged('No cohort data on existing visas or exempt passports. Use the questionnaire’s “a few” level until the organiser supplies the actual share.') },
  },
  {
    id: 'degree', group: 'participants', type: 'fraction',
    question: "How many participants hold a bachelor's degree or higher?",
    detail: 'Count a completed bachelor\'s or higher, or the foreign equivalent{ours}. Why it matters: H-1B, E-3, H-1B1 and most TN professions need a degree in the field{h1b-specialty-occupation,tn-01}; most J-1 sponsors ask scholars for at least a bachelor\'s{cv-rs}; the Specialist category has no degree rule{cfr62.26d} but some sponsors want a degree plus five years, or ten years of experience{shrm-specialist}.',
    detailSources: src('h1b-specialty-occupation', 'tn-01', 'cv-rs', 'shrm-specialist', 'cfr62.26d'),
    baseRate: { mean: 0.9, ...judged('Researchers and fellows nearly all hold a degree; the exceptions are self-taught practitioners and current undergraduates.') },
  },
  {
    id: 'priorJ', group: 'participants', type: 'fraction',
    question: 'How many participants were recently in the US on a J visa?',
    detail: 'Count people who were in the US in J status in the last 12 months{cfr62.20d}, or who finished a J-1 Research Scholar or Professor programme in the last 24 months{cfr62.20i2}. J stays of under six months and stays as a Short-term Scholar do not count toward the 12-month bar{?}. Why it matters: these people cannot start as J-1 Research Scholars{cfr62.20d,cfr62.20i2}; they can still come as Specialists or Short-term Scholars{ours}.',
    detailSources: src('cfr62.20d', 'cfr62.20i2'),
    baseRate: { mean: 0.05, ...judged('Recent J-1 stays are uncommon among people applying from abroad.') },
  },
  {
    id: 'homeRule', group: 'participants', type: 'fraction',
    question: 'How many participants would owe two years at home after a J-1 stay?',
    detail: 'A J-1 visitor owes two years in their home country before an H, L or immigrant visa (INA 212(e)) in two cases: the stay is funded, even in part, by the US government or their home government{usc1182e}; or their country lists their field on the Exchange Visitor Skills List{skills2024}. The 2024 list covers 44 countries{data-skills-list-size} and dropped China, India, Brazil and South Korea{fragomen-skills}. Why it matters: it lowers what a J-1 route is worth to participants who intend to stay in the US{ours}. Waivers by no-objection statement are routine{data-212e-waivers}.',
    detailSources: src('usc1182e', 'skills2024', 'fragomen-skills', 'data-skills-list-size', 'data-212e-waivers'),
    baseRate: { mean: 0.2, ...judged('No data for non-university hosts. Assumes about one participant in ten holds government funding and about one in ten is from a country whose Skills List covers their field.') },
  },
  {
    id: 'stayIntent', group: 'participants', type: 'fraction',
    question: 'How many participants intend to stay in the US after the programme?',
    detail: 'Count people who plan to move to another US work visa or a green card{ours}. Why it matters: every route except O-1A and H-1B requires convincing an officer that the person will leave{tsg-214b,usc1101j,o1-dual-intent,h1b-dual-intent}, so these people are refused more often{ours}. For J-1 they are also the ones the two-year home rule would hurt{ours}.',
    detailSources: src('tsg-214b', 'usc1101j', 'o1-dual-intent', 'h1b-dual-intent'),
    baseRate: { mean: 0.3, ...judged('A substantial minority of visiting researchers hope to stay; no data for non-university hosts.') },
  },
  {
    id: 'extraordinary', group: 'participants', type: 'fraction',
    question: 'How many participants could meet the O-1A extraordinary-ability standard?',
    detail: 'The standard is a major international award{?}, or evidence for at least three of eight criteria: lesser national or international awards, membership of associations that require outstanding achievement, published material about the person, judging the work of others, original contributions of major significance, scholarly articles, a critical role at a distinguished organisation, and a high salary{o1-three-of-eight}. USCIS then weighs the evidence as a whole{o1-final-merits}.',
    detailSources: src('o1-three-of-eight', 'o1-final-merits'),
    baseRate: { mean: 0.1, ...judged('Few early- and mid-career researchers meet three criteria with documents in hand.') },
  },
  {
    id: 'selfFunded', group: 'participants', type: 'fraction',
    question: 'How many participants would live only on their own or family money?',
    detail: 'Count participants with no pay from the host and no salary from a home employer, fellowship, grant, scholarship or government funding{ours}. A participant the host pays is not counted{ours}. Why it matters: every J-1 sponsor checks that the visitor has funds for the stay{cfr62.10funds,cenet-funds}, and some refuse visitors funded only by themselves{iie-selffund}. The model uses this answer only when the host pays nothing{ours}.',
    detailSources: src('cfr62.10funds', 'iie-selffund', 'cenet-funds'),
    baseRate: { mean: 0.5, ...judged('No data. Assumes half of the participants in unpaid programmes pay their own way and half bring a grant, fellowship or employer salary.') },
  },

  // ---- programme
  {
    id: 'stayMonths', group: 'programme', type: 'threshold', unit: 'months',
    question: 'How long will each participant stay?',
    detail: 'The intended stay in the US for one participant{ours}. A route that allows a shorter stay is worth the share of the intended stay it covers{ours}. Maximums: 90 days on the Visa Waiver Program{V02}, usually six months on a B visa{V22}, six months as a Short-term Scholar{cfr62.21g}, normally twelve as a Specialist or Intern{cfr62.26i,cfr62.22k}. Confirmed Japanese language Specialist placements under the Laurasian or IIE program numbers below can run up to three years{fam-japanese-specialists}.',
    detailSources: src('V02', 'V22', 'cfr62.21g', 'cfr62.26i', 'cfr62.22k', 'fam-japanese-specialists'),
    exact: { prompt: 'Exact length in months', integer: false },
    bands: [
      { id: 'upTo3', label: 'Up to 3 months', lo: 0.75, hi: 3.5 },
      { id: '4to6', label: '4 to 6 months', lo: 3.5, hi: 6.5 },
      { id: '7to12', label: '7 to 12 months', lo: 6.5, hi: 12.5 },
      { id: 'over12', label: 'Over 12 months', lo: 12.5, hi: 24, openEnded: true },
    ],
    baseRate: { dist: { upTo3: 0.15, '4to6': 0.4, '7to12': 0.35, over12: 0.1 }, ...judged('The tool is built for stays of roughly 3 to 12 months{ours}; 35% of university scholar appointments are under a year{data-open-doors-length}.', 'data-open-doors-length') },
  },
  {
    id: 'workForHost', group: 'programme', type: 'categorical',
    question: 'Will participants do work for the host?',
    detail: 'Work means services that benefit the host, whether paid in money or in kind, such as a free or cheaper room, or board{V60}. Unpaid help counts when something is given in return or when it replaces work the host would otherwise pay for{ours}. Why it matters: visitors may do no work at all{V28}, and help in exchange for room and board counts{V54}. J-1 visitors may be compensated only for activities that are part of their approved programme{cfr62.16,read-househelp-j}. Work visas are the opposite: they exist only for a job with the host{tn-07}.',
    detailSources: src('V28', 'V54', 'V60', 'cfr62.16', 'read-househelp-j', 'tn-07'),
    values: [
      { id: 'none', label: 'No: they pursue their own activity' },
      { id: 'field', label: 'Yes, but only skilled work in their field' },
      { id: 'general', label: 'Yes, including general help: operations, events, admin or chores' },
    ],
    baseRate: { dist: { none: 0.4, field: 0.35, general: 0.25 }, ...judged('No data. Assumes fellowships and residencies split between self-directed stays and stays that contribute to the host, with a quarter asking for general help.') },
  },
  {
    id: 'activity', group: 'programme', type: 'categorical',
    question: 'What will participants mainly do?',
    detail: 'Pick the main activity{ours}. Why it matters: each J-1 category is defined by an activity (Research Scholar: a research project{cfr62.4f}; Short-term Scholar and Specialist: lecturing, consulting, observing and sharing expertise{cfr62.4b,cfr62.26d}; Intern and Trainee: structured training under a plan{cfr62.22b-purpose}). Independent research is a listed activity for visitors{V26}; training and ordinary work are not{V27}.',
    detailSources: src('cfr62.4f', 'cfr62.4b', 'cfr62.26d', 'cfr62.22b-purpose', 'V26'),
    values: [
      { id: 'research', label: 'Research or writing on a defined project' },
      { id: 'expertise', label: 'Share expertise: lecture, advise, demonstrate, collaborate' },
      { id: 'training', label: 'Follow a training or internship plan the host runs' },
      { id: 'otherWork', label: 'Other professional work' },
    ],
    baseRate: { dist: { research: 0.5, expertise: 0.2, training: 0.15, otherWork: 0.15 }, ...judged('75% of scholars at US universities mainly do research{data-open-doors}; hosts outside universities are more mixed{ours}.', 'data-open-doors') },
  },
  {
    id: 'field', group: 'programme', type: 'categorical',
    question: 'What field is the programme in?',
    detail: 'Why it matters: State invites any organisation to host STEM research{state-stem}; one sponsor takes only arts and culture hosts{scan-iaa-dedicated}; TN covers a fixed list of professions{tn-02}, mostly scientific and technical{ours}; O-1A covers sciences, education, business and athletics but not the arts{o1-standard}.',
    detailSources: src('state-stem', 'scan-iaa-dedicated', 'tn-02', 'o1-standard'),
    values: [
      { id: 'stem', label: 'Science, technology, engineering or mathematics, including AI' },
      { id: 'social', label: 'Social sciences, policy, law or humanities' },
      { id: 'arts', label: 'Arts, culture or design' },
      { id: 'business', label: 'Business, management or finance' },
    ],
    baseRate: { dist: { stem: 0.5, social: 0.3, arts: 0.1, business: 0.1 }, ...judged('78% of scholars at US universities are in STEM{data-open-doors}; hosts outside universities include more policy, arts and business programmes{ours}.', 'data-open-doors') },
  },
];

// ---------------------------------------------------------------- rule helpers

const BASIS = new Set(['law', 'guidance', 'sponsor', 'practitioner', 'reading', J]);
const zero = (ids) => Object.fromEntries(ids.map((id) => [id, 0]));
// Hard cut: a stated premise contradicts a sourced rule. `quoteFrom` is the source whose quote is shown.
const hard = (id, premise, cond, basis, quoteFrom, sources, reason, extra = {}) => ({
  id, premise, kind: 'hard',
  ...(Array.isArray(cond) ? { levels: zero(cond) } : { when: cond, factor: 0 }),
  basis, sources: src(...sources), quote: quoteOf(quoteFrom), reason, ...extra,
});
// Soft cut: a probability multiplier per answer. Always a judgment; sources say what it leans on.
const soft = (id, premise, cond, reason, sources = [], extra = {}) => ({
  id, premise, kind: 'soft',
  ...(cond.when ? cond : { levels: cond }),
  basis: J, sources: src(...sources), reason, ...extra,
});
// Allowed outright: a sourced statement removes a default cut.
const allow = (id, premise, overrides, quoteFrom, reason, extra = {}) => ({
  id, premise, kind: 'allow', overrides, basis: 'sponsor', sources: src(quoteFrom), quote: quoteOf(quoteFrom), reason, ...extra,
});
// Participant-share terms.
// Each term is named in the interface by the label of its id (the part after the last dot).
const TERM_LABELS = {
  visitorReady: 'Eligible without a new B visa', needsVisa: 'People who still need a new visa', vwp: 'Visa Waiver citizens only', citizens: 'Eligible citizens only', extraordinary: 'Extraordinary ability only',
  eligible: 'Not eligible as Intern or Trainee', issuance: 'Visas issued', ban: 'Travel-ban citizens', bond: 'Bond-country citizens',
  intent: 'People who intend to stay', '212e': 'Two-year home rule', selfFunded: 'Self-funded participants',
  priorJ: 'Recent J-1 stay', degree: 'No degree', specialist: 'Specialist experience',
};
const term = (id, body, basis, sources, reason, extra = {}) => {
  const label = TERM_LABELS[id.split('.').pop()];
  if (!label) throw new Error(`Term ${id} has no label`);
  return { id, label, ...body, basis, sources: src(...sources), reason, ...extra };
};
const lose = (share, weight, complement) => ({ share, weight, ...(complement ? { complement: true } : {}) });
// A term with `given` applies only when that premise has one of the listed values.
const HOST_PAYS_NOTHING = { premise: 'hostPay', levels: ['zero'] };

// ---------------------------------------------------------------- shared rule sets

const nat = (p) => `nationality.${p}`;
const banBoth = term('ban', { lose: [lose(nat('banFull'), 1), lose(nat('banPartial'), 1)] }, 'law', ['ban-partial-classes', 'ban-full-list', 'ban-partial-list'],
  'Proclamation 10998 suspends this visa for citizens of the full-ban{ban-full-list} and partial-ban countries{ban-partial-classes,ban-partial-list}.');
const banFullOnly = term('ban', { lose: [lose(nat('banFull'), 1)] }, 'law', ['ban-full-covers-work-visas', 'ban-partial-not-h-o'],
  'The full ban covers every visa class{ban-full-covers-work-visas}; the partial ban does not cover this one{ban-partial-not-h-o}.');
const intent = term('intent', { lose: [lose('stayIntent', 0.25)] }, J, ['tsg-214b'],
  'This status needs proof the person will leave{tsg-214b}. Judgment: a quarter of those who plan to stay are refused on top of the usual rate{ours}.');

const ruleSets = {
  jScholar: {
    label: 'Rules shared by J-1 Research Scholar, Short-term Scholar and Specialist',
    rules: [
      hard('j.entity', 'hostForm', ['none'], 'sponsor', 'scan-ciee-ein', ['scan-ciee-ein', 'cfr62.22ein'],
        'A host with no US legal entity has no EIN and cannot sign a sponsor\'s host agreement{ours}. The regulation states the EIN check only for Intern and Trainee hosts{cfr62.22ein}; sponsors apply it to all{scan-ciee-ein}.'),
      hard('j.site.remote', 'hostWorkplace', ['remote'], 'guidance', 'gd2023-01', ['gd2023-01', 'cfr62.26h', 'cfr62.20f', 'scan-cv-host'],
        'The visitor must take part at a site listed on the DS-2019{cfr62.26h,cfr62.20f}, and State accepts at most 40% remote participation{gd2023-01}. A programme with no US site, or mostly remote, meets neither{scan-cv-host}.'),
      soft('j.site', 'hostWorkplace', { residential: 0.5, shared: 0.9 },
        'Three of the thirteen sponsors with their own routes exclude home offices for these categories and carry their own rule{scan-ciee-homeoffice,scan-sg-homeoffice,scan-gravity-host}; none of the others says whether a house where participants live and work is acceptable{ours}, so it is an even bet{ours}. Shared space is a small doubt{ours}.',
        ['scan-ciee-homeoffice', 'scan-sg-homeoffice', 'scan-gravity-host']),
      soft('j.staff', 'hostStaff', { zero: 0.7 },
        'Nine of the thirteen sponsors with their own routes state a position on staff for scholar and specialist hosts: eight set no minimum{scan-iie-staff,scan-irex-staff,scan-shrm-staff,scan-ciee-staff,scan-iaa-staff,scan-pa-staff,scan-intrax-staff,scan-cv-staff} and one requires an employee on location{scan-sg-staff} (it carries its own rule). All of them vet the host\'s resources{?} and most visit hosts under 25 staff{scan-irex-staff,scan-shrm-staff,scan-ciee-staff,scan-pa-staff,aic-sitevisit}, so a host with no employees still has to show who supports the visitor{ours}. 0.7 sits between "no rule" and the one-in-nine that refuses outright plus a discretionary refusal{ours}. One to four employees is no handicap: the site visit is an up-front cost{ours}.',
        ['scan-iie-staff', 'scan-irex-staff', 'scan-shrm-staff', 'scan-ciee-staff', 'scan-iaa-staff', 'scan-pa-staff', 'scan-intrax-staff', 'scan-cv-staff', 'scan-sg-staff', 'aic-sitevisit']),
      soft('j.years', 'hostYears', { under1: 0.8 },
        'Scholar and specialist sponsors state no minimum age for the host{ours}, but a new organisation has less to show in vetting{scan-intrax-assess}.',
        ['scan-intrax-assess']),
      soft('j.supervisor', 'hostSupervisor', { no: 0.3 },
        'Sponsors that publish host terms ask for a supervisor at the site{scan-cv-supervisor,scan-ciee-supervision}; the regulation only requires that people the sponsor relies on be qualified{cfr62.9staff}.',
        ['scan-cv-supervisor', 'scan-ciee-supervision', 'cfr62.9staff']),
      soft('j.work', 'workForHost', { general: 0.5 },
        'Pay in money or in kind is lawful only for activities in the approved programme{cfr62.16,read-househelp-j}. Event organising might be written in; chores are unlikely to be{ours}. Untested with any sponsor{ours}.',
        ['cfr62.16', 'read-househelp-j']),
    ],
    participants: [
      banBoth,
      term('issuance', { scale: 0.89 }, 'guidance', ['niv-fy2024-j1'], 'State refused 11% of J-1 visa applications in FY2024 (all categories and nationalities){niv-fy2024-j1}.'),
      intent,
      term('212e', { lose: [lose(['stayIntent', 'homeRule'], 0.5)] }, J, ['usc1182e', 'data-212e-waivers'],
        'People who want to stay and would owe two years at home (government funding{usc1182e} or a Skills List field{data-skills-list-size}) lose half the value of a J-1 stay{ours}. Half, because waivers by no-objection statement are routine{data-212e-waivers}.'),
      term('selfFunded', { lose: [lose('selfFunded', 0.2)] }, J, ['iie-selffund', 'cenet-funds', 'scan-irex-funding', 'scan-intrax-funding', 'scan-iaa-unpaid', 'cfr62.10funds'],
        'When the host pays nothing, participants without outside funding live on personal money{ours}. Five of the thirteen sponsors with their own routes state a position: four accept such visitors if they show funds{cenet-funds,scan-irex-funding,scan-intrax-funding,scan-iaa-unpaid,cfr62.10funds} and one refuses them{iie-selffund}, so one in five{ours}.', { given: HOST_PAYS_NOTHING }),
    ],
  },
};

// ---------------------------------------------------------------- categories

const visitorRules = (p, workQuote, workSources) => [
  hard(`${p}.work`, 'workForHost', ['field', 'general'], 'guidance', workQuote, workSources,
    `Visitors may not work for the host{${workSources.filter((id) => id !== 'V54').join(',')}}. Help given in exchange for room or board counts as work{V54}.`),
  hard(`${p}.pay`, 'hostPay', ['under60k', '60to100k', '100kplus'], 'guidance', 'V32', ['V32', 'V27'],
    'A US source may give a visitor only an allowance or reimbursement for expenses{V32}. A stipend or salary is pay for employment{V27}. The narrow academic honorarium exception is not modelled{ours}.'),
  soft(`${p}.activity`, 'activity', { expertise: 0.8, training: 0.4, otherWork: 0.3 },
    'Independent research and conferences are listed visitor activities{V26}. Lecturing and consulting fit if unpaid{ours}. Hands-on training and other professional work are close to employment{ours}.',
    ['V26']),
];

const bStay = { value: 6, basis: 'law', sources: src('V22', 'V21'), note: 'Six months is the minimum B-2 admission{V22}. Independent research is a B-1 activity{V26}, where the officer may give less{ours}; the rule allows up to one year{V21}.' };
const categories = {
  esta: {
    label: 'Visa Waiver Program (ESTA)', group: 'visitor',
    maxStayMonths: { value: 3, basis: 'law', sources: src('V02') },
    perVisaCost: { usd: 41, parts: 'ESTA fee $40.62{esta-fee-fy2027}.', basis: 'law', sources: src('esta-fee-fy2027') },
    rules: visitorRules('esta', 'V54', ['V54', 'V28', 'V06']),
    participants: [
      term('vwp', { only: nat('vwp') }, 'guidance', ['V07'], 'Only citizens of the 42 Visa Waiver countries can use it{V07}.'),
      term('issuance', { scale: 0.97 }, J, ['data-esta-denial', 'V17'], 'About 1% of ESTA applications were denied in the last published year{data-esta-denial}; the rest allows for refusal at the border on a stay close to 90 days{V17}.'),
      intent,
    ],
  },
  bAdmission: {
    label: 'B visitor admission without a new visa', group: 'visitor',
    maxStayMonths: bStay,
    perVisaCost: { usd: 0, parts: 'No new visa application fee for a usable visa or a qualifying exempt passport{visitor-existing,visitor-passport}. A land-border I-94 fee can apply and is outside this estimate{i94-land-fee}.', basis: 'guidance', sources: src('visitor-existing', 'visitor-passport', 'i94-land-fee') },
    rules: visitorRules('bAdmission', 'V28', ['V28', 'V54', 'V27']),
    participants: [
      term('visitorReady', { only: 'visitorReady' }, 'guidance', ['visitor-existing', 'visitor-passport', 'visitor-entry-exceptions'], 'Count only people able to seek admission on their existing documents after checking restrictions{visitor-existing,visitor-passport,visitor-entry-exceptions}.'),
      intent,
    ],
  },
  b1b2: {
    label: 'B-1/B-2 visitor visa', group: 'visitor',
    maxStayMonths: bStay,
    perVisaCost: { usd: 435, parts: 'Visa fee $185{V39} plus the $250 visa integrity fee (law{vif-statute}; collection reports conflict{?}).', basis: 'guidance', sources: src('V39', 'vif-statute') },
    rules: visitorRules('b', 'V28', ['V28', 'V54', 'V27']),
    participants: [
      term('needsVisa', { lose: [lose('visitorReady', 1)] }, J, ['visitor-existing', 'visitor-passport'], 'Exclude those already able to seek B admission{visitor-existing,visitor-passport}. For the remaining people the estimate uses the whole cohort’s nationality proportions because the overlap with existing documents is unknown{ours}.'),
      term('ban', { lose: [...banBoth.lose, lose(nat('bondOnly'), 0)] }, 'law', ['ban-full-list', 'ban-partial-classes', 'V42'],
        'The model excludes the full-ban and partial-ban groups{ban-full-list,ban-partial-classes}. A refundable bond can prevent some applicants proceeding{V42}. Set the affected share in this route’s applicant settings if known{ours}.'),
      term('issuance', { scale: 0.72 }, 'guidance', ['data-b-refusal', 'V51'], 'State refused 27.8% of B visa applications worldwide in FY2024{data-b-refusal}; by nationality the rate runs from under 10% to over 60%{V51}.'),
      intent,
    ],
  },
  jResearchScholar: {
    label: 'J-1 Research Scholar', group: 'exchange', inherits: ['jScholar'],
    maxStayMonths: { value: 60, basis: 'law', sources: src('cfr62.20i1') },
    perVisaCost: { usd: 3000, parts: 'Six months: sponsor fee about $1,400{cv-fees} to $2,950{scan-sg-fees}, visa and SEVIS fees $405{V39,sevis-fee}, insurance $360 to $720{cv-ins}, integrity fee $250{vif-statute}.', ...judged('Mid-point of published sponsor fees{cv-fees,shrm-fees}; several sponsors publish none{ours}.', 'cv-fees', 'shrm-fees', 'sevis-fee', 'cv-ins', 'vif-statute') },
    rules: [
      soft('rs.activity', 'activity', { expertise: 0.7, training: 0.3, otherWork: 0.3 },
        'The category is for research, or observing and consulting in connection with a research project{cfr62.4f}.', ['cfr62.4f']),
      soft('rs.host', 'hostResearch', { no: 0.7 },
        'The rule places Research Scholars at research institutions "or similar types of institutions"{cfr62.4f}, and State says a host needs no research division for STEM research{state-stem}. Ten of the thirteen sponsors with their own routes name hosts that are not research organisations (companies, law firms, museums, nonprofits){scan-iie-hosts,scan-cenet-types,scan-ciee-types,scan-intrax-types,scan-sg-types}; CIEE separately requires a research-focused host for its scholar categories{ciee-scholar-host}. The doubt left is whether the project itself reads as research{ours}.',
        ['cfr62.4f', 'state-stem', 'scan-iie-hosts', 'scan-cenet-types', 'scan-ciee-types', 'scan-intrax-types', 'scan-sg-types']),
    ],
    participants: [
      term('priorJ', { lose: [lose('priorJ', 1)] }, 'law', ['cfr62.20d', 'cfr62.20i2'], 'People inside the 12-month or 24-month bar cannot start as Research Scholars{cfr62.20d,cfr62.20i2}.'),
      term('degree', { lose: [lose('degree', 0.7, true)] }, J, ['cv-rs', 'scan-iie-degree', 'scan-cenet-degree'], 'The rule sets no degree{ours}, but most sponsors ask scholars for at least a bachelor\'s{cv-rs,scan-iie-degree,scan-cenet-degree}.'),
    ],
  },
  jShortTermScholar: {
    label: 'J-1 Short-term Scholar', group: 'exchange', inherits: ['jScholar'],
    maxStayMonths: { value: 6, basis: 'law', sources: src('cfr62.21g'), note: 'No extension{cfr62.21g}. The section\'s introduction still says four months{?}.' },
    perVisaCost: { usd: 3000, parts: 'As for Research Scholar{V39,sevis-fee,cv-ins,vif-statute}.', ...judged('Mid-point of published sponsor fees{cv-fees,shrm-fees}.', 'cv-fees', 'shrm-fees', 'sevis-fee', 'cv-ins', 'vif-statute') },
    rules: [
      soft('sts.activity', 'activity', { research: 0.6, training: 0.5, otherWork: 0.3 },
        'The category is for short visits to lecture, observe, consult, train or demonstrate skills{cfr62.4b,cfr62.21a}; a months-long solo project stretches it{ours}.', ['cfr62.4b', 'cfr62.21a']),
      soft('sts.host', 'hostResearch', { no: 0.75 },
        'Short-term Scholars are professors and researchers visiting institutions to lecture, observe or consult{cfr62.4b}, which a host can receive without doing research itself{ours}. Most sponsors name non-research hosts{scan-iie-hosts,scan-ciee-types}; the ones that require research carry their own rule{ours}.', ['cfr62.4b', 'scan-iie-hosts', 'scan-ciee-types']),
    ],
    participants: [
      term('degree', { lose: [lose('degree', 0.7, true)] }, J, ['cv-rs', 'scan-iie-degree'], 'The rule asks for a professor, researcher or person with similar education or accomplishments{cfr62.4b}; most sponsors ask for a bachelor\'s{cv-rs,scan-iie-degree}.'),
    ],
  },
  jSpecialist: {
    label: 'J-1 Specialist', group: 'exchange', inherits: ['jScholar'],
    maxStayMonths: { value: 12, basis: 'law', sources: src('cfr62.26i') },
    perVisaCost: { usd: 3000, parts: 'As for Research Scholar{V39,sevis-fee,cv-ins,vif-statute}.', ...judged('Mid-point of published sponsor fees{cv-fees,shrm-fees}.', 'cv-fees', 'shrm-fees', 'sevis-fee', 'cv-ins', 'vif-statute') },
    rules: [
      soft('sp.activity', 'activity', { research: 0.7, training: 0.4, otherWork: 0.6 },
        'The category is for experts who observe, consult and demonstrate their skills with US colleagues{cfr62.26d,cfr62.26b}. A self-directed project needs to be framed as that exchange{ours}.', ['cfr62.26d', 'cfr62.26b']),
    ],
    participants: [
      term('degree', { lose: [lose('degree', 0.3, true)] }, J, ['cfr62.26d', 'shrm-specialist'], 'The rule asks only for an expert{cfr62.26d}; some sponsors want a degree plus five years, or ten years of experience{shrm-specialist}.'),
    ],
  },
  jInternTrainee: {
    label: 'J-1 Intern / Trainee', group: 'exchange',
    maxStayMonths: { value: 12, basis: 'law', sources: src('cfr62.22k'), note: 'Twelve months for Interns; Trainees may stay eighteen{cfr62.22k}.' },
    perVisaCost: { usd: 2500, parts: 'Six months: sponsor fee about $1,125{cv-it-fees} to $2,600{aic-fees}, visa and SEVIS fees $405{V39,sevis-fee}, insurance $360 to $600{cv-ins}, integrity fee $250{vif-statute}.', ...judged('Mid-point of published sponsor fees{ours}.', 'cv-it-fees', 'aic-fees', 'sevis-fee', 'vif-statute') },
    rules: [
      hard('it.entity', 'hostForm', ['none'], 'law', 'cfr62.22ein', ['cfr62.22ein'], 'The sponsor must record the host\'s EIN{cfr62.22ein}.'),
      soft('it.staff', 'hostStaff', { zero: 0.3, '1to4': 0.3 },
        'Sponsors set minimums of four to six full-time staff at the site{aic-host-it,scan-cv-it,scan-aifs-it,scan-intrax-it}; one considers exceptions{scan-intrax-it}. The regulation requires trained personnel and continuous on-site supervision{cfr62.22f-resources,cfr62.22f-supervision}. Payroll headcount alone cannot settle that question{ours}. The same 0.3 factor is a judgment for both groups below the published minimums{ours}.', ['cfr62.22f-resources', 'cfr62.22f-supervision', 'aic-host-it', 'scan-cv-it', 'scan-aifs-it', 'scan-intrax-it']),
      hard('it.supervisor', 'hostSupervisor', ['no'], 'law', 'cfr62.22f-supervision', ['cfr62.22f-supervision'], 'The host must supervise trainees and interns on site at all times{cfr62.22f-supervision}.'),
      hard('it.site.remote', 'hostWorkplace', ['remote'], 'guidance', 'gd2023-01', ['gd2023-01', 'cfr62.22f-resources'], 'The host must have the plant and equipment for the training{cfr62.22f-resources}, and State accepts at most 40% remote participation{gd2023-01}. A programme with no US site, or mostly remote, meets neither{ours}.'),
      soft('it.site', 'hostWorkplace', { residential: 0.2, shared: 0.8 },
        'At least thirteen of the intern and trainee sponsors we scanned exclude home offices, personal residences or residential facilities{scan-aifs-residential,scan-ciee-homeoffice,scan-cv-homeoffice,scan-intrax-residence,scan-greenheart-residence,scan-interexchange-homebased,scan-aiesec-residential}, and none says it accepts them{ours}.',
        ['scan-aifs-residential', 'scan-ciee-homeoffice', 'scan-cv-homeoffice', 'scan-intrax-residence', 'scan-greenheart-residence', 'scan-interexchange-homebased', 'scan-aiesec-residential']),
      soft('it.years', 'hostYears', { under1: 0.3, '1to2': 0.8 },
        'Sponsors ask hosts for one year in operation{scan-cv-it,scan-aifs-it}, some for two{aic-host-it}.', ['scan-cv-it', 'scan-aifs-it', 'aic-host-it']),
      hard('it.work.general', 'workForHost', ['general'], 'law', 'cfr62.22unskilled', ['cfr62.22unskilled', 'cfr62.22displace'], 'Trainees and interns may not be placed in unskilled or casual labour{cfr62.22unskilled} or fill a labour need{cfr62.22displace}.'),
      soft('it.work.none', 'workForHost', { none: 0.3 },
        'The category is work-based training guided by the host{cfr62.22b-purpose}; a stay where participants only pursue their own activity is hard to write as a training plan{ours}.', ['cfr62.22b-purpose']),
      hard('it.activity.work', 'activity', ['otherWork'], 'law', 'cfr62.22b', ['cfr62.22b'], 'Training and internships may not substitute for ordinary employment{cfr62.22b}.'),
      soft('it.activity', 'activity', { research: 0.4, expertise: 0.2 },
        'The stay must follow a structured training plan{cfr62.22b-purpose,cfr62.22m}. Research can be written as training; an expert sharing knowledge is not a trainee{ours}.', ['cfr62.22b-purpose', 'cfr62.22m']),
      soft('it.pay', 'hostPay', { zero: 0.5 },
        'Several sponsors require the host to pay interns and trainees{scan-ciee-paid}; others allow unpaid placements if the participant shows funds{?}.', ['scan-ciee-paid']),
    ],
    participants: [
      term('eligible', { lose: [lose('degree', 0.5, true)] }, J, ['cfr62.22d3', 'cfr62.22d2'], 'Interns must be students or recent graduates{cfr62.22d3}; Trainees need a degree and a year of work abroad, or five years of work{cfr62.22d2}. Degree holders are counted as eligible{ours}. Of those without a degree, half are assumed to be current students who qualify as Interns{ours}.'),
      banBoth,
      term('issuance', { scale: 0.89 }, 'guidance', ['niv-fy2024-j1'], 'State refused 11% of J-1 visa applications in FY2024 (all categories and nationalities){niv-fy2024-j1}.'),
      intent,
      term('212e', { lose: [lose(['stayIntent', 'homeRule'], 0.5)] }, J, ['usc1182e'],
        'People who want to stay and would owe two years at home{usc1182e} lose half the value of a J-1 stay{ours}.'),
    ],
  },
  o1a: {
    label: 'O-1A extraordinary ability', group: 'petition',
    maxStayMonths: { value: 36, basis: 'law', sources: src('o1-validity') },
    perVisaCost: { usd: 6300, parts: 'I-129 $530{o1-fee-reduced} and asylum fee $300 (small employer){fee-asylum}, visa fee $205{fee-mrv-205}, integrity fee $250{vif-statute}, legal fees from $5,000{o1-attorney-fees}. Premium processing ($2,965){?} not included{ours}.', basis: 'practitioner', sources: src('o1-fee-reduced', 'fee-asylum', 'fee-mrv-205', 'vif-statute', 'o1-attorney-fees') },
    rules: [
      soft('o1.entity', 'hostForm', { none: 0.5 }, 'Only a US employer or US agent can petition{o1-petitioner,o1-agent}; a host with no US entity must find an agent{o1-petitioner}.', ['o1-petitioner', 'o1-agent']),
      soft('o1.work', 'workForHost', { none: 0.5, general: 0.7 },
        'USCIS expects a contract showing an actual position with the petitioner{o1-unpaid-unverified}. A stay with no work for the host must go through an agent{o1-agent} and is untested{ours}. General help falls outside the petitioned work and must be dropped{o1-employer-only}.',
        ['o1-unpaid-unverified', 'o1-agent', 'o1-employer-only']),
      soft('o1.pay', 'hostPay', { zero: 0.5 }, 'O-1 has no prevailing-wage rule{o1-no-prevailing-wage}, but no source confirms an unpaid, self-funded O-1A{o1-unpaid-unverified}.', ['o1-no-prevailing-wage', 'o1-unpaid-unverified']),
      soft('o1.activity', 'activity', { training: 0.3 }, 'O-1 is for work in the field of extraordinary ability{o1-standard}, not for training{ours}.', ['o1-standard']),
      soft('o1.field', 'field', { arts: 0.5 }, 'O-1A does not cover the arts{o1-standard}; artists use O-1B, which has a different standard{?} and was not researched{ours}.', ['o1-standard']),
    ],
    participants: [
      term('extraordinary', { only: 'extraordinary' }, 'law', ['o1-standard', 'o1-three-of-eight'], 'Only people who meet the extraordinary-ability standard qualify{o1-standard,o1-three-of-eight}.'),
      banFullOnly,
      term('issuance', { scale: 0.88 }, 'practitioner', ['o1-approval-fy2025', 'niv-fy2024-o1'], '93.9% of O-1 petitions were approved in FY2025{o1-approval-fy2025} and State then refused about 6% of O-1 visa applications{niv-fy2024-o1}: 0.939 x 0.941{ours}.'),
    ],
  },
  h1bCapExempt: {
    label: 'H-1B cap-exempt', group: 'petition',
    maxStayMonths: { value: 36, basis: 'law', sources: src('h1b-six-years') },
    perVisaCost: { usd: 1415, parts: 'I-129 $460{h1b-fee-i129}, fraud fee $500{h1b-fraud-fee}, visa fee $205{fee-mrv-205}, integrity fee $250{vif-statute}. Legal fees were not researched and are left out{ours}; the $100,000 payment is blocked by courts{h1b-100k-vacated}.', basis: 'guidance', sources: src('h1b-fee-i129', 'h1b-fraud-fee', 'fee-mrv-205', 'vif-statute', 'h1b-100k-vacated') },
    rules: [
      hard('h1b.exemption', 'capExemption', ['none'], 'law', 'h1b-cap-exempt-statute', ['h1b-cap-exempt-statute', 'h1b-exempt-work'],
        'This job needs a qualifying employer or qualifying work at an exempt institution{h1b-cap-exempt-statute,h1b-exempt-work}.'),
      hard('h1b.work', 'workForHost', ['none'], 'law', 'h1b-employer-only', ['h1b-employer-only'], 'H-1B status exists only for employment by the petitioner{h1b-employer-only}.'),
      soft('h1b.workGeneral', 'workForHost', { general: 0.7 }, 'Help outside the petitioned job, or for a room in place of wages, must be dropped{h1b-employer-only,h1b-cash-wage}.', ['h1b-cash-wage', 'h1b-employer-only']),
      hard('h1b.pay0', 'hostPay', ['zero'], 'law', 'h1b-cash-wage', ['h1b-cash-wage', 'h1b-lca-wage'], 'The employer must pay the required wage in cash{h1b-cash-wage,h1b-lca-wage}.'),
      soft('h1b.pay', 'hostPay', { under60k: 0.15, '60to100k': 0.6 },
        'The wage must reach the prevailing wage for the job and area{h1b-lca-wage}: about $100,000 for an entry-level computer research scientist in San Francisco{lca-04}, lower elsewhere{ours}. Under $60,000 rarely meets it for a degree-level job{ours}.', ['lca-04', 'h1b-lca-wage']),
      soft('h1b.staff', 'hostStaff', { zero: 0.85 }, 'USCIS denied 16% of first-time H-1B workers at nonprofits with income under $100,000 in FY2021 to FY2026, against 3% for all employers{data-h1b-small}; that band is 70 employers, so the size of the gap is uncertain{data-h1b-small}. Appealed denials of petitioners with one or two employees or only volunteers were almost all upheld, because nobody was shown to supervise or do the routine work{data-appeals-small}. Income stands in for staff here{ours}.', ['data-h1b-small', 'data-appeals-small']),
      soft('h1b.activity', 'activity', { training: 0.3, expertise: 0.8 }, 'The stay must be a specialty-occupation job{h1b-specialty-occupation}, not training{ours}.', ['h1b-specialty-occupation']),
    ],
    participants: [
      term('degree', { lose: [lose('degree', 1, true)] }, 'law', ['h1b-specialty-occupation'], 'The job must need a bachelor\'s degree in a related field and the person must hold it{h1b-specialty-occupation}.'),
      banFullOnly,
      term('issuance', { scale: 0.94 }, 'practitioner', ['h1b-denial-fy2025', 'niv-fy2024-h1b'], '2.8% of initial H-1B petitions were denied in FY2025{h1b-denial-fy2025} and State refused about 3% of H-1B visa applications{niv-fy2024-h1b}: 0.972 x 0.972{ours}.'),
    ],
  },
  tn: {
    label: 'TN (Canada, Mexico)', group: 'nationality',
    maxStayMonths: { value: 36, basis: 'law', sources: src('tn-19') },
    perVisaCost: { usd: 435, parts: 'Mexicans: visa fee $185{tn-18} plus integrity fee $250{vif-statute}. Canadians pay $50{tn-16} plus $30 at the border{i94-land-fee}.', basis: 'guidance', sources: src('tn-18', 'tn-16', 'i94-land-fee', 'vif-statute') },
    rules: [
      hard('tn.work', 'workForHost', ['none'], 'law', 'tn-07', ['tn-07'], 'TN status rests on prearranged professional work for a US entity{tn-07}.'),
      soft('tn.workGeneral', 'workForHost', { general: 0.7 }, 'Help outside the professional job must be dropped{ours}.', []),
      hard('tn.pay0', 'hostPay', ['zero'], 'guidance', 'tn-10', ['tn-10'], 'The officer checks that the salary shows professional-level employment{tn-10}; an unpaid offer shows none{ours}.'),
      soft('tn.pay', 'hostPay', { under60k: 0.4 }, 'There is no wage floor{tn-10}, but pay well below a professional salary invites refusal{tn-10}.', ['tn-10']),
      soft('tn.field', 'field', { social: 0.6, arts: 0.3, business: 0.7 },
        'TN covers a fixed list of professions{tn-01}, mostly scientific and technical{ours}. Economists and management consultants are listed{tn-02}; research assistants only at universities{tn-03}; few arts professions{ours}.', ['tn-01', 'tn-02', 'tn-03']),
      soft('tn.activity', 'activity', { training: 0.3 }, 'The stay must be a professional job{tn-07}, not training{ours}.', ['tn-07']),
    ],
    participants: [
      term('citizens', { only: nat('tn') }, 'law', ['tn-13', 'tn-14'], 'Only Canadian and Mexican citizens qualify{tn-13,tn-14}.'),
      term('degree', { lose: [lose('degree', 0.9, true)] }, 'law', ['tn-01'], 'Nearly every listed profession needs a bachelor\'s degree{tn-01}.'),
      term('issuance', { scale: 0.7 }, J, ['niv-fy2024-tn'], 'State refused 43% of TN visa applications in FY2024, nearly all Mexican{niv-fy2024-tn}; Canadian border decisions are not published{ours}. 0.7 assumes Canadians fare better{ours}.'),
      intent,
    ],
  },
  e3: {
    label: 'E-3 (Australia)', group: 'nationality',
    maxStayMonths: { value: 24, basis: 'guidance', sources: src('e3-05') },
    perVisaCost: { usd: 565, parts: 'Visa fee $315{e3-08} plus integrity fee $250{vif-statute}.', basis: 'guidance', sources: src('e3-08', 'vif-statute') },
    rules: [
      soft('e3.entity', 'hostForm', { none: 0.2 }, 'The labour condition application is filed by a US employer{?}; a host with no US entity would need one{ours}. No source quoted{ours}.'),
      hard('e3.work', 'workForHost', ['none'], 'guidance', 'e3-02', ['e3-02'], 'E-3 needs a job offer from a US employer backed by a certified labour condition application{e3-02}.'),
      soft('e3.workGeneral', 'workForHost', { general: 0.7 }, 'Help outside the job, or for a room in place of wages, must be dropped{lca-02}.', ['lca-02']),
      hard('e3.pay0', 'hostPay', ['zero'], 'law', 'lca-02', ['lca-02', 'lca-01', 'e3-04'], 'The employer must pay the required wage in cash{lca-02,lca-01,e3-04}.'),
      soft('e3.pay', 'hostPay', { under60k: 0.15, '60to100k': 0.6 },
        'The wage must reach the prevailing wage for the job and area{e3-04}: about $100,000 for an entry-level computer research scientist in San Francisco{lca-04}, lower elsewhere{ours}.', ['lca-04', 'e3-04']),
      soft('e3.activity', 'activity', { training: 0.3, expertise: 0.8 }, 'The stay must be a specialty-occupation job{e3-01}, not training{ours}.', ['e3-01']),
    ],
    participants: [
      term('citizens', { only: nat('e3') }, 'guidance', ['e3-01'], 'Only Australian citizens qualify{e3-01}.'),
      term('degree', { lose: [lose('degree', 1, true)] }, 'guidance', ['e3-01'], 'The job must need a bachelor\'s degree in the field and the person must hold it{e3-01}.'),
      term('issuance', { scale: 0.976 }, 'guidance', ['niv-fy2024-e3-h1b1'], 'State refused 96 E-3 applications against 3,933 issued in FY2024{niv-fy2024-e3-h1b1}.'),
      intent,
    ],
  },
  h1b1: {
    label: 'H-1B1 (Chile, Singapore)', group: 'nationality',
    maxStayMonths: { value: 12, basis: 'guidance', sources: src('h1b1-03'), note: 'Renewable a year at a time{h1b1-03}.' },
    perVisaCost: { usd: 455, parts: 'Visa fee $205{h1b1-06} plus integrity fee $250{vif-statute}.', basis: 'guidance', sources: src('h1b1-06', 'vif-statute') },
    rules: [
      soft('h1b1.entity', 'hostForm', { none: 0.2 }, 'The labour condition application is filed by a US employer{?}; a host with no US entity would need one{ours}. No source quoted{ours}.'),
      hard('h1b1.work', 'workForHost', ['none'], 'guidance', 'h1b1-02', ['h1b1-02'], 'H-1B1 needs a job offer from a US employer backed by a certified labour condition application{h1b1-02}.'),
      soft('h1b1.workGeneral', 'workForHost', { general: 0.7 }, 'Help outside the job, or for a room in place of wages, must be dropped{lca-02}.', ['lca-02']),
      hard('h1b1.pay0', 'hostPay', ['zero'], 'law', 'lca-02', ['lca-02', 'lca-01'], 'The employer must pay the required wage in cash{lca-02,lca-01}.'),
      soft('h1b1.pay', 'hostPay', { under60k: 0.15, '60to100k': 0.6 },
        'The wage must reach the prevailing wage for the job and area{lca-01}: about $100,000 for an entry-level computer research scientist in San Francisco{lca-04}, lower elsewhere{ours}.', ['lca-04', 'lca-01']),
      soft('h1b1.activity', 'activity', { training: 0.3, expertise: 0.8 }, 'The stay must be a specialty-occupation job{h1b1-01}, not training{ours}.', ['h1b1-01']),
    ],
    participants: [
      term('citizens', { only: nat('h1b1') }, 'guidance', ['h1b1-01'], 'Only Chilean and Singaporean citizens qualify{h1b1-01}.'),
      term('degree', { lose: [lose('degree', 1, true)] }, 'guidance', ['h1b1-01'], 'The job must need a bachelor\'s degree in the field and the person must hold it{h1b1-01}.'),
      term('issuance', { scale: 0.934 }, 'guidance', ['niv-fy2024-e3-h1b1'], 'State refused 218 H-1B1 applications against 3,070 issued in FY2024{niv-fy2024-e3-h1b1}.'),
      intent,
    ],
  },
};

// ---------------------------------------------------------------- routes

const RS = 'jResearchScholar', STS = 'jShortTermScholar', SP = 'jSpecialist';
const base = (p, reason, ...ids) => ({ p, ...judged(reason, ...ids) });
const contact = (type, value, note) => ({ type, value, ...(note ? { note } : {}) });
const degreeAll = (id, quoteFrom, reason, appliesTo = [RS, STS]) =>
  term(id, { lose: [lose('degree', 1, true)] }, 'sponsor', [quoteFrom], reason, { overrides: 'degree', appliesTo, quote: quoteOf(quoteFrom) });
const selfFundedOk = (id, quoteFrom, reason) =>
  term(id, { lose: [] }, 'sponsor', [quoteFrom], reason, { overrides: 'selfFunded', allow: true, quote: quoteOf(quoteFrom) });

const categoryRoute = (id, label, group, catId, baseP, effort, extra = {}) => ({
  id, label, kind: 'category', group, categories: [catId], base: baseP, effort, ...extra,
});
const sponsorRoute = (id, label, cats, baseP, effort, extra = {}) => ({
  id, label, kind: 'sponsor', group: 'exchange', categories: cats, base: baseP, effort, ...extra,
});

const routes = [
  // ---- one route per visa category
  categoryRoute('esta', 'Visa Waiver Program (ESTA)', 'visitor', 'esta',
    base(0.9, 'Nobody has to agree: an eligible person applies online{?}. The remaining risk is a border officer treating a stay close to 90 days as living in the US{V17}.', 'V17'),
    { channel: 'self', contacts: [contact('url', 'https://esta.cbp.dhs.gov/', 'Each participant applies for themselves.')] }),
  categoryRoute('bAdmission', 'B visitor admission without a new visa', 'visitor', 'bAdmission',
    base(0.85, 'Use the same assessment of the proposed visit as for a new B visa{ours}. A border officer decides admission and length of stay{visitor-existing,V21}.', 'visitor-existing', 'V21'),
    { channel: 'self', contacts: [contact('url', 'https://travel.state.gov/content/travel/en/us-visas/business.html', 'Check the documents for business visitor admission.')] }),
  categoryRoute('b1b2', 'Apply for a new B-1/B-2 visitor visa', 'visitor', 'b1b2',
    base(0.85, 'Nobody has to agree{ours} and independent research is a listed activity{V26}. The remaining risk is that officers do not accept a months-long residency as a visit{tsg-214b}, or admit for less than the planned stay{ours}.', 'V26', 'tsg-214b'),
    { channel: 'self', contacts: [contact('url', 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html', 'Each participant applies at a consulate.')] }),
  categoryRoute('jResearchScholarOther', 'J-1 Research Scholar through a sponsor not listed here', 'exchange', RS,
    base(0.2, '886 sponsors are designated for the category{list-counts}, but nearly all are universities that sponsor only their own visitors{ours}. About 30 are umbrella or unclassified sponsors{list-umbrella-counts}, and the open ones have their own routes{stem-initiative-list}. What is left is a university partner or a sponsor we did not scan{ours}.', 'list-counts', 'list-umbrella-counts', 'stem-initiative-list'),
    { channel: 'search', contacts: [contact('url', 'https://j1visa.state.gov/participants/how-to-apply/sponsor-search/', 'State\'s sponsor search; the site was down on 5 Dec 2026.')], note: 'No known contact: find a sponsor first.' }),
  categoryRoute('jShortTermScholarOther', 'J-1 Short-term Scholar through a sponsor not listed here', 'exchange', STS,
    base(0.15, '851 sponsors are designated{list-counts}, nearly all universities hosting their own visitors{list-umbrella-counts}; the open umbrella sponsors have their own routes{ours}.', 'list-counts', 'list-umbrella-counts'),
    { channel: 'search', contacts: [contact('url', 'https://j1visa.state.gov/participants/how-to-apply/sponsor-search/', 'State\'s sponsor search; the site was down on 5 Dec 2026.')], note: 'No known contact: find a sponsor first.' }),
  categoryRoute('jSpecialistOther', 'J-1 Specialist through a sponsor not listed here', 'exchange', SP,
    base(0.15, '443 sponsors are designated{list-counts} but only about 1,150 Specialists start a year{j1-flyer-2025-specialist}, mostly through organisations hosting their own visitors{ours}; the open umbrella sponsors have their own routes{ours}.', 'list-counts', 'j1-flyer-2025-specialist'),
    { channel: 'search', contacts: [contact('url', 'https://j1visa.state.gov/participants/how-to-apply/sponsor-search/', 'State\'s sponsor search; the site was down on 5 Dec 2026.')], note: 'No known contact: find a sponsor first.' }),
  categoryRoute('jInternTrainee', 'J-1 Intern / Trainee through any umbrella sponsor', 'exchange', 'jInternTrainee',
    base(0.85, 'About 78 umbrella sponsors take outside hosts through published forms under near-identical rules{list-umbrella-counts}, so a host that meets the staff, site and training-plan rules is routinely accepted{ours}. Not split by sponsor because the outcome turns on the host, not on which sponsor is asked{ours}.', 'list-umbrella-counts'),
    { channel: 'form', contacts: [
      contact('form', 'https://hostcompanies.culturalvistas.org/', 'Cultural Vistas host portal'),
      contact('form', 'https://www.ciee.org/partner/employers/host-interns-and-trainees/contact-us', 'CIEE'),
      contact('form', 'https://www.globalinternships.com/partners/request-info', 'Intrax Global Internships'),
      contact('form', 'https://www.aifsprofessionalpathways.com/company-form/', 'AIFS Professional Pathways'),
    ], sources: src('scan-cv-contact', 'scan-intrax-contact', 'scan-aifs-contact') }),
  categoryRoute('o1a', 'O-1A petition by the host or an agent', 'petition', 'o1a',
    base(0.8, 'No outside sponsor is needed: the host or a US agent files with a lawyer{o1-petitioner}, and about 94% of filed petitions are approved{o1-approval-fy2025}. The doubt is whether the arrangement can be written as a real engagement{ours}.', 'o1-approval-fy2025', 'o1-petitioner'),
    { channel: 'lawyer', contacts: [], note: 'Needs an immigration lawyer\'s view on each person\'s evidence.' }),
  categoryRoute('h1bCapExempt', 'H-1B cap-exempt petition by the host', 'petition', 'h1bCapExempt',
    base(0.75, 'The petitioner must show the job qualifies for the cap exemption{h1b-cap-exempt-statute,h1b-exempt-work} and meets the required wage{h1b-lca-wage}. The remaining uncertainty concerns preparing an approvable petition{ours}.', 'h1b-cap-exempt-statute', 'h1b-exempt-work', 'h1b-lca-wage'),
    { channel: 'lawyer', contacts: [], note: 'Needs an immigration lawyer to confirm the exemption for this employer and job.' }),
  categoryRoute('tn', 'TN for Canadians and Mexicans', 'nationality', 'tn',
    base(0.8, 'No petition or sponsor: the host writes a job letter{?} and the person applies at the border or a consulate{tn-13}. The doubt is fitting the role to a listed profession{ours}.', 'tn-13'),
    { channel: 'self', contacts: [contact('url', 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/tn-usmca-professionals', 'Check the profession list; a lawyer is optional.')] }),
  categoryRoute('e3', 'E-3 for Australians', 'nationality', 'e3',
    base(0.8, 'No petition: the host files a labour condition application, certified in about seven working days{lca-05}, and the person applies at a consulate{e3-03}. Under 4,000 of 10,500 visas are used{niv-fy2024-e3-h1b1}.', 'lca-05', 'e3-03'),
    { channel: 'self', contacts: [contact('url', 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/e-3-specialty-occupation-workers-from-australia', 'Check the wage level for the role; a lawyer is optional.')] }),
  categoryRoute('h1b1', 'H-1B1 for Chileans and Singaporeans', 'nationality', 'h1b1',
    base(0.75, 'Same steps as E-3{h1b1-02}. Chileans received more visas in FY2025 than their 1,400 limit{h1b1-chile-fy2025,h1b1-04}, and whether the limit binds is unresolved{ours}.', 'h1b1-02', 'h1b1-chile-fy2025', 'h1b1-04'),
    { channel: 'self', contacts: [contact('url', 'https://fam.state.gov/fam/09FAM/09FAM040210.html', 'Check the wage level for the role; a lawyer is optional.')] }),

  // ---- J-1 sponsors that take outside hosts for scholar or specialist categories
  sponsorRoute('cenet', 'Cenet (Cultural Exchange Network)', [RS, SP, STS],
    base(0.7, 'Markets these categories to startups, accelerators, companies and nonprofits{scan-cenet-types,scan-cenet-private}, has placed AI-safety researchers{scan-cenet-aisafety}, and has an inquiry form and named contacts{scan-cenet-contact}. In April 2026 its programme page added "accredited post-secondary institution" to the host requirements{scan-cenet-accredited,vetting-cenet-change}. The page also covers Professors and still says the programmes suit businesses, so the line may not apply to scholars and specialists{ours}; until Cenet confirms, this route is scored lower than its marketing suggests{ours}.', 'scan-cenet-types', 'scan-cenet-private', 'scan-cenet-accredited', 'vetting-cenet-change'),
    { channel: 'form', contacts: [contact('form', 'https://www.cenet.org/j1-visa-sponsor'), contact('email', 'research@cenet.org'), contact('email', 'professionalexchanges@cenet.org')], sources: src('scan-cenet-contact') },
    {
      rules: [
        soft('cenet.staff', 'hostStaff', { zero: 0.6 }, 'Cenet asks hosts for "sufficient resources and staff to support the program\'s goals" and states no number{scan-cenet-staff}; with no employees that is harder to show{ours}.', ['scan-cenet-staff'], { overrides: 'j.staff' }),
      ],
      participants: [
        selfFundedOk('cenet.selfFunded', 'cenet-funds', 'Positions need not be paid if the visitor shows $1,500 a month{cenet-funds}.'),
        term('cenet.degree', { lose: [lose('degree', 0.3, true)] }, 'sponsor', ['scan-cenet-degree'], 'A degree is recommended, not required{scan-cenet-degree}.', { overrides: 'degree', appliesTo: [RS, STS], quote: quoteOf('scan-cenet-degree') }),
      ],
    }),
  sponsorRoute('culturalVistas', 'Cultural Vistas', [RS, SP, STS],
    base(0.85, 'The broadest umbrella sponsor scanned{data-sponsor-volumes}: publishes fees and host terms for scholars and specialists at companies and research institutions with a physical US location{scan-cv-host,cv-rs-host}, and has a host portal{scan-cv-contact}.', 'scan-cv-host', 'cv-rs-host', 'data-sponsor-volumes'),
    { channel: 'form', contacts: [contact('form', 'https://hostcompanies.culturalvistas.org/'), contact('email', 'bd@culturalvistas.org')], sources: src('scan-cv-contact') },
    {
      perVisaCost: { usd: 2415, schedule: { tiers: [[3, 1100], [6, 1400], [12, 1700], [24, 2100], [36, 2500], [48, 2900], [60, 3300]], monthly: 60, fixed: 655 }, parts: 'Programme fees rise from $1,100 for up to three months to $3,300 for up to five years{cv-fees}. Basic insurance costs $60 per month{cv-ins}. The estimate counts each started month{ours}, adds $405 for the visa and SEVIS fees{V39,sevis-fee}, and includes the statutory $250 integrity fee{vif-statute}, whose collection is uncertain{?}.', basis: 'sponsor', sources: src('cv-fees', 'cv-ins', 'sevis-fee', 'vif-statute') },
      rules: [
        hard('cv.supervisor', 'hostSupervisor', ['no'], 'sponsor', 'scan-cv-supervisor', ['scan-cv-supervisor'], 'Cultural Vistas requires a supervisor located at the participant\'s site{scan-cv-supervisor}.', { overrides: 'j.supervisor' }),
        soft('cv.staff', 'hostStaff', { zero: 0.5, '1to4': 0.85 }, 'Cultural Vistas states no minimum for scholar and specialist hosts{scan-cv-staff}, but an employer article recommends five full-time employees{scan-cv-five}. A recommendation is not a rule, so fewer than five is a small doubt and none an even bet{ours}.', ['scan-cv-staff', 'scan-cv-five'], { overrides: 'j.staff' }),
        soft('cv.site', 'hostWorkplace', { residential: 0.4, shared: 0.9 }, 'Cultural Vistas asks scholar hosts for a physical US location{scan-cv-host} and excludes home offices for interns and trainees{scan-cv-homeoffice}; it is likely to look at a residential site the same way{ours}.', ['scan-cv-host', 'scan-cv-homeoffice'], { overrides: 'j.site' }),
      ],
      participants: [
        degreeAll('cv.degree', 'cv-rs', 'Scholars need at least a bachelor\'s degree{cv-rs}.'),
      ],
    }),
  sponsorRoute('ciee', 'CIEE', [RS, SP, STS],
    base(0.85, 'The largest J-1 sponsor{scan-ciee-largest}. Sponsors scholars and specialists for any host that pre-arranges the visitor{scan-ciee-types}, names startups, labs, libraries and museums{ciee-hosts}, and has a contact form for scholar hosts{scan-ciee-contact}.', 'scan-ciee-types', 'ciee-hosts'),
    { channel: 'form', contacts: [contact('form', 'https://www.ciee.org/in-the-usa/research-training/researchers-scholars-professors-specialists/contact-us'), contact('email', 'contact@ciee.org')], sources: src('scan-ciee-contact') },
    {
      rules: [
        hard('ciee.scholarHost', 'hostResearch', ['no'], 'sponsor', 'ciee-scholar-host', ['ciee-scholar-host'], 'CIEE requires a research-focused host for both scholar categories{ciee-scholar-host}.', { appliesTo: [RS, STS], overrides: ['rs.host', 'sts.host'] }),
        hard('ciee.supervisor', 'hostSupervisor', ['no'], 'sponsor', 'scan-ciee-supervision', ['scan-ciee-supervision'], 'CIEE requires hosts to offer ongoing supervision and evaluation{scan-ciee-supervision}.', { overrides: 'j.supervisor' }),
        soft('ciee.site', 'hostWorkplace', { residential: 0.35, shared: 0.9 }, 'CIEE says home offices are generally prohibited from hosting{scan-ciee-homeoffice}; a residential programme site is close to that{ours}.', ['scan-ciee-homeoffice'], { overrides: 'j.site' }),
      ],
      participants: [
        degreeAll('ciee.degree', 'ciee-research-degree', 'CIEE requires a relevant degree and research experience{ciee-research-degree}. The questionnaire checks only whether the person holds a degree{ours}.', [RS]),
      ],
    }),
  sponsorRoute('iie', 'IIE (Institute of International Education)', [RS, SP, STS],
    base(0.8, 'Sells sponsorship in these categories to a broad list of host types{scan-iie-hosts}, with the host starting the application by email{scan-iie-contact}. Its wording leans to established organisations{scan-iie-hosts}.', 'scan-iie-hosts', 'scan-iie-contact'),
    { channel: 'email', contacts: [contact('email', 'jvisasponsorship@iie.org'), contact('phone', '212-984-5313')], sources: src('scan-iie-contact') },
    {
      perVisaCost: { usd: 2605, parts: 'Six months: programme fee $1,500 (billed to the host){scan-iie-fees}, visa and SEVIS fees $405{V39,sevis-fee}, insurance from $75 a month{scan-iie-insurance}, integrity fee $250{vif-statute}.', basis: 'sponsor', sources: src('scan-iie-fees', 'scan-iie-insurance', 'sevis-fee', 'vif-statute') },
      participants: [
        term('iie.selfFunded', { lose: [lose('selfFunded', 1)] }, 'sponsor', ['iie-selffund'], 'IIE does not accept scholars or specialists funded only by themselves{iie-selffund}, which is everyone without outside funding when the host pays nothing{ours}.', { overrides: 'selfFunded', given: HOST_PAYS_NOTHING, quote: quoteOf('iie-selffund') }),
        degreeAll('iie.degree', 'scan-iie-degree', 'Scholars need at least a bachelor\'s degree{scan-iie-degree}.'),
      ],
    }),
  sponsorRoute('irex', 'IREX', [RS, STS, SP],
    base(0.8, 'Explicitly invites nonprofits and companies that are neither universities nor sponsors to host scholars{scan-irex-types,scan-irex-hosts}, with an online request form{scan-irex-contact}. It lost grants and staff in 2025{scan-irex-news}, and Specialist appears only on its 2026 hub page{?}.', 'scan-irex-types', 'scan-irex-hosts', 'scan-irex-news'),
    { channel: 'form', contacts: [contact('form', 'https://www.irex.org/us-j-1-visa-sponsorship'), contact('email', 'jvisaexchange@irex.org')], sources: src('scan-irex-contact') },
    {
      rules: [
        hard('irex.supervisor', 'hostSupervisor', ['no'], 'sponsor', 'scan-irex-supervise', ['scan-irex-supervise'], 'IREX holds the host responsible for supervising the research{scan-irex-supervise}.', { overrides: 'j.supervisor' }),
        soft('irex.host', 'hostResearch', { no: 0.4 }, 'IREX frames hosts as organisations involved in research that can show the infrastructure to support scholars{scan-irex-hosts,irex-host}.', ['scan-irex-hosts', 'irex-host'], { overrides: ['rs.host', 'sts.host'] }),
      ],
      participants: [
        selfFundedOk('irex.selfFunded', 'scan-irex-funding', 'The application form lists personal funding as a source of support{scan-irex-funding}.'),
      ],
    }),
  sponsorRoute('aic', 'American Immigration Council', [RS, SP],
    base(0.8, 'Sponsors research scholars and specialists at research institutes, STEM companies and nonprofits{aic-host-scholar}, publishes fees{aic-fees} and has an application form{scan-aic-contact}. Hosts must document the research programme and its funding{scan-aic-docs}.', 'aic-host-scholar', 'scan-aic-docs'),
    { channel: 'form', contacts: [contact('form', 'https://www.americanimmigrationcouncil.org/application/'), contact('form', 'https://www.americanimmigrationcouncil.org/cultural-exchange/contact/')], sources: src('scan-aic-contact') },
    {
      perVisaCost: { usd: 3505, parts: 'Six months: programme fee $1,550{aic-fees}, review fee $550{aic-fees}, export screening $150{aic-fee-export}, visa and SEVIS fees $405{V39,sevis-fee}, insurance $100 a month{aic-ins}, integrity fee $250{vif-statute}.', basis: 'sponsor', sources: src('aic-fees', 'aic-ins', 'sevis-fee', 'vif-statute') },
      participants: [
        degreeAll('aic.degree', 'scan-aic-degree', 'Research scholars need a bachelor\'s degree or higher{scan-aic-degree}.', [RS]),
        term('aic.specialist', { lose: [] }, 'sponsor', ['scan-aic-specialist'], 'Specialists can have any education level{scan-aic-specialist}.', { overrides: 'degree', appliesTo: [SP], allow: true, quote: quoteOf('scan-aic-specialist') }),
      ],
    }),
  sponsorRoute('shrm', 'SHRM', [RS, SP, STS],
    base(0.8, 'Lists nonprofits among the organisations it serves{scan-shrm-orgs}, publishes fees and a 15-day timeline{shrm-fees} and takes consultation requests{scan-shrm-contact}. It has held these three categories only since April 2025{scan-shrm-new}.', 'scan-shrm-orgs', 'scan-shrm-new', 'shrm-fees'),
    { channel: 'form', contacts: [contact('form', 'https://www.shrm.org/business-solutions/j-1-visa-sponsorship'), contact('email', 'EVP@shrm.org')], sources: src('scan-shrm-contact') },
    {
      perVisaCost: { usd: 3365, parts: 'Six months: sponsorship fee $2,110{shrm-fees}, visa and SEVIS fees $405{V39,sevis-fee}, insurance about $100 a month (SHRM\'s price is not published){ours}, integrity fee $250{vif-statute}.', ...judged('Insurance price assumed{ours}; the rest is published{shrm-fees,sevis-fee}.', 'shrm-fees', 'sevis-fee', 'vif-statute') },
      rules: [
        hard('shrm.rd', 'hostResearch', ['no'], 'sponsor', 'scan-shrm-rd', ['scan-shrm-rd'], 'SHRM requires Research Scholar and Short-term Scholar hosts to be engaged in research and development{scan-shrm-rd}. Its Specialist page has no such line{ours}.', { overrides: ['rs.host', 'sts.host'], appliesTo: [RS, STS] }),
        hard('shrm.site', 'hostWorkplace', ['residential'], 'sponsor', 'shrm-inquiry-residential', ['shrm-inquiry-residential'], 'SHRM\'s inquiry form, which offers Research Scholar and Specialist, says it will not sponsor programmes at residential facilities or home offices{shrm-inquiry-residential}.', { overrides: 'j.site' }),
        hard('shrm.supervisor', 'hostSupervisor', ['no'], 'sponsor', 'scan-shrm-supervision', ['scan-shrm-supervision'], 'SHRM requires hosts to provide supervision and programme evaluations{scan-shrm-supervision}.', { overrides: 'j.supervisor' }),
      ],
      participants: [
        degreeAll('shrm.degree', 'scan-shrm-degree', 'Scholars need at least a bachelor\'s degree{scan-shrm-degree}.'),
        term('shrm.specialist', { lose: [lose('degree', 0.5, true)] }, 'sponsor', ['shrm-specialist'], 'Specialists need a degree plus five years of experience, or ten years{shrm-specialist}; people without a degree qualify only on the longer record{shrm-specialist}.', { overrides: 'degree', appliesTo: [SP], quote: quoteOf('shrm-specialist') }),
      ],
    }),
  sponsorRoute('intrax', 'Intrax Global Internships', [RS],
    base(0.85, 'Names nonprofits, startups and research institutions as hosts{scan-intrax-types}, is used to small hosts{?}, and has a request form{scan-intrax-contact}. Research Scholar only, designated since December 2023{scan-intrax-rs2023}.', 'scan-intrax-types'),
    { channel: 'form', contacts: [contact('form', 'https://www.globalinternships.com/partners/request-info'), contact('email', 'info@globalinternships.com')], sources: src('scan-intrax-contact') },
    {
      rules: [
        soft('intrax.staff', 'hostStaff', { zero: 0.6 }, 'Intrax states no minimum for research scholar hosts{scan-intrax-staff} but assesses the "availability of human resources"{scan-intrax-assess}; with no employees that is harder to show{ours}.', ['scan-intrax-assess', 'scan-intrax-staff'], { overrides: 'j.staff' }),
        soft('intrax.site', 'hostWorkplace', { residential: 0.4, shared: 0.9 }, 'Intrax assesses the host\'s physical resources{scan-intrax-assess} and, for interns and trainees, does not accept an office in a supervisor\'s residence{scan-intrax-residence}; it is likely to look at a residential site the same way{ours}.', ['scan-intrax-assess', 'scan-intrax-residence'], { overrides: 'j.site' }),
        soft('intrax.years', 'hostYears', { under1: 0.6 }, 'Intrax weighs "host organization history"{scan-intrax-assess}.', ['scan-intrax-assess'], { overrides: 'j.years' }),
      ],
      participants: [
        selfFundedOk('intrax.selfFunded', 'scan-intrax-funding', 'Scholars may support themselves if they show the funds{scan-intrax-funding}.'),
        degreeAll('intrax.degree', 'scan-intrax-degree', 'Scholars need at least a bachelor\'s degree plus three years in the field{scan-intrax-degree}.', [RS]),
      ],
    }),
  sponsorRoute('stageGlobal', 'Stage-Global', [RS, SP, STS],
    base(0.6, 'Says it sponsors all three categories for hosts including nonprofits and startups{scan-sg-types}, with light host rules{ours} and an application form{scan-sg-contact}. Its designation could not be confirmed against State\'s list{scan-sg-designation}.', 'scan-sg-types', 'scan-sg-designation'),
    { channel: 'form', contacts: [contact('form', 'https://www.stage-global.com/partner/employers/applications/'), contact('email', 'info@stage-global.com')], sources: src('scan-sg-contact') },
    {
      perVisaCost: { usd: 4139, byCategory: { [STS]: 3689 }, parts: 'Six months: fee $2,950{scan-sg-fees} (Short-term Scholar $2,500{scan-sg-fees-sts}), visa and SEVIS fees $405{V39,sevis-fee}, insurance $89 a month{scan-sg-insurance}, integrity fee $250{vif-statute}.', basis: 'sponsor', sources: src('scan-sg-fees', 'scan-sg-fees-sts', 'scan-sg-insurance', 'sevis-fee', 'vif-statute') },
      rules: [
        hard('sg.staff', 'hostStaff', ['zero'], 'sponsor', 'scan-sg-staff', ['scan-sg-staff'], 'Stage-Global requires at least one full-time employee on location for research scholar hosts{scan-sg-staff}.', { overrides: 'j.staff', appliesTo: [RS] }),
        soft('sg.site', 'hostWorkplace', { residential: 0.3, shared: 0.9 }, 'Stage-Global does not allow a home office for research scholars{scan-sg-homeoffice}; a residential programme site is close to that{ours}.', ['scan-sg-homeoffice'], { overrides: 'j.site', appliesTo: [RS] }),
      ],
    }),
  sponsorRoute('panAtlantic', 'Pan Atlantic Exchanges', [RS, STS],
    base(0.6, 'Offers both scholar categories to applicants who bring their own US host{scan-pa-scholars} and has a host form{scan-pa-contact}, but publishes no host criteria, fees or funding rules for them{ours}.', 'scan-pa-scholars'),
    { channel: 'form', contacts: [contact('form', 'https://www.panatlanticexchanges.org/host-companies.html'), contact('phone', '207-871-8622')], sources: src('scan-pa-contact') }),
  sponsorRoute('aifs', 'AIFS Professional Pathways', [RS, SP, STS],
    base(0.4, 'Approved for these categories in October 2026{scan-aifs-new}, starting January 2027 with limited capacity and a waitlist{scan-aifs-capacity}. Host rules, fees and funding rules are not yet published{ours}.', 'scan-aifs-capacity', 'scan-aifs-new'),
    { channel: 'form', contacts: [contact('form', 'https://www.aifsprofessionalpathways.com/company-form/'), contact('email', 'ProfessionalPathways@aifs.com')], sources: src('scan-aifs-contact') },
    {
      rules: [
        soft('aifs.host', 'hostResearch', { no: 0.3 }, 'AIFS says non-academic hosts qualify "so long as they are actively conducting research activities"{scan-aifs-new}.', ['scan-aifs-new'], { overrides: ['rs.host', 'sts.host'], appliesTo: [RS, STS] }),
        soft('aifs.site', 'hostWorkplace', { residential: 0.2, shared: 0.9 }, 'AIFS refuses intern and trainee positions in home or residential offices{scan-aifs-residential} and is likely to apply the same to scholars{ours}.', ['scan-aifs-residential'], { overrides: 'j.site' }),
      ],
    }),
  sponsorRoute('iaa', 'International Arts & Artists', [RS, STS],
    base(0.8, 'The one sponsor dedicated to arts, culture and design hosts{scan-iaa-dedicated}, including artist residencies{scan-iaa-residency}. Publishes host terms and fees{scan-iaa-fees}; contact is by email{scan-iaa-contact}.', 'scan-iaa-dedicated'),
    { channel: 'email', contacts: [contact('email', 'info@artsandartists.org'), contact('phone', '202-338-0680')], sources: src('scan-iaa-contact') },
    {
      perVisaCost: { usd: 2331, parts: 'Six months: programme fee $1,250{scan-iaa-fees}, visa and SEVIS fees $405{V39,sevis-fee}, insurance from $71 a month{scan-iaa-insurance}, integrity fee $250{vif-statute}.', basis: 'sponsor', sources: src('scan-iaa-fees', 'scan-iaa-insurance', 'sevis-fee', 'vif-statute') },
      rules: [
        hard('iaa.field', 'field', ['stem', 'social', 'business'], 'sponsor', 'scan-iaa-dedicated', ['scan-iaa-dedicated'], 'IA&A sponsors only for arts, culture and design hosts{scan-iaa-dedicated}.'),
        hard('iaa.years', 'hostYears', { lt: 2 }, 'sponsor', 'scan-iaa-host', ['scan-iaa-host'], 'IA&A requires two years of operation in the US{scan-iaa-host}.', { overrides: 'j.years' }),
        hard('iaa.supervisor', 'hostSupervisor', ['no'], 'sponsor', 'scan-iaa-supervision', ['scan-iaa-supervision'], 'IA&A requires qualified on-site supervision during programme hours{scan-iaa-supervision}.', { overrides: 'j.supervisor' }),
      ],
      participants: [
        selfFundedOk('iaa.selfFunded', 'scan-iaa-unpaid', 'Unpaid programmes are accepted if a guarantor abroad shows $3,000 a month{scan-iaa-unpaid}.'),
        degreeAll('iaa.degree', 'scan-iaa-degree', 'Scholars need a degree from outside the US{scan-iaa-degree}.'),
      ],
    }),
  sponsorRoute('gravity', 'Gravity International Programs', [SP],
    base(0.65, 'Recently designated for Specialist{scan-gravity-designated}, publishes fees{scan-gravity-fees} and has a host registration form{scan-gravity-contact}. Its host terms are written for businesses and do not mention nonprofits{scan-gravity-host}.', 'scan-gravity-host'),
    { channel: 'form', contacts: [contact('form', 'http://www.gravityintprog.com/register?host')], sources: src('scan-gravity-contact') },
    {
      perVisaCost: { usd: 3705, parts: 'Six months: Specialist fee $2,600{scan-gravity-fees}, visa and SEVIS fees $405{V39,sevis-fee}, insurance about $75 a month (not published){ours}, integrity fee $250{vif-statute}.', ...judged('Insurance price assumed{ours}; the rest is published{scan-gravity-fees,sevis-fee}.', 'scan-gravity-fees', 'sevis-fee', 'vif-statute') },
      rules: [
        soft('gravity.form', 'hostForm', { nonprofitDetermined: 0.7, nonprofitPending: 0.7 }, 'Gravity asks for a "legally registered U.S. business"{scan-gravity-host}; nonprofits are not mentioned{ours}.', ['scan-gravity-host']),
        hard('gravity.years', 'hostYears', { lt: 0.5 }, 'sponsor', 'scan-gravity-host', ['scan-gravity-host'], 'Gravity requires six months of operation{scan-gravity-host}.', { overrides: 'j.years' }),
        soft('gravity.site', 'hostWorkplace', { residential: 0.2, shared: 0.9 }, 'Gravity requires a professional office setting and excludes home-based businesses{scan-gravity-host}.', ['scan-gravity-host'], { overrides: 'j.site' }),
      ],
    }),
];

// ---------------------------------------------------------------- assemble and check

// `action` is the next step shown in the interface.
const effortLevels = {
  self: { label: 'Nothing to ask: the host or participant can act alone', action: 'Act alone', weight: 1 },
  form: { label: 'Published form for hosts', action: 'Send the host form', weight: 1.5 },
  email: { label: 'Named email or phone contact', action: 'Email or call', weight: 2 },
  lawyer: { label: 'Needs a lawyer\'s assessment', action: 'Ask a lawyer', weight: 3 },
  search: { label: 'No known contact: find one first', action: 'Find a sponsor first', weight: 4 },
};

// Short names for the interface: premises and their answers in one or two words, routes without their qualifiers.
const SHORT = {
  hostForm: ['Legal form', { forProfit: 'For-profit', nonprofitDetermined: 'Nonprofit with IRS letter', nonprofitPending: 'Nonprofit, no IRS letter', none: 'No US entity' }],
  hostResearch: ['Host does research'],
  capExemption: ['H-1B cap exemption'],
  hostStaff: ['Staff at the site', { zero: 'None' }],
  hostYears: ['Years operating'],
  hostWorkplace: ['Site', { dedicated: 'Own workplace', shared: 'Shared space', residential: 'Residential', remote: 'Mostly remote' }],
  hostSupervisor: ['On-site supervisor'],
  hostPay: ['Host pay', { zero: 'Nothing', under60k: 'Under $60,000', '60to100k': '$60,000 to $99,999', '100kplus': '$100,000 or more' }],
  feeBudget: ['Fee budget'],
  nationality: ['Nationalities',
    { vwp: 'Visa Waiver citizens', tn: 'Canadians or Mexicans', e3: 'Australians', h1b1: 'Chileans or Singaporeans', bondOnly: 'Bond-country citizens', banPartial: 'Partial-ban citizens', banFull: 'Full-ban citizens' },
    { vwpOther: 'Visa Waiver countries', e3: 'Australia', h1b1: 'Chile or Singapore', tn: 'Canada or Mexico', other: 'Other countries', bondOnly: 'Bond countries', banPartial: 'Partial-ban countries', banFull: 'Full-ban countries' }],
  visitorReady: ['B admission without a new visa'],
  degree: ['Degree holders'],
  priorJ: ['Recent J visa'],
  homeRule: ['Two-year home rule'],
  stayIntent: ['Intend to stay'],
  extraordinary: ['Extraordinary ability'],
  selfFunded: ['Self-funded'],
  stayMonths: ['Length of stay'],
  workForHost: ['Work for the host', { none: 'None', field: 'Skilled work in their field', general: 'Includes general help' }],
  activity: ['Main activity', { research: 'Research', expertise: 'Sharing expertise', training: 'Training', otherWork: 'Other professional work' }],
  field: ['Field', { stem: 'STEM', social: 'Social sciences, policy, humanities', arts: 'Arts', business: 'Business' }],
};
for (const p of premises) {
  const [short, values = {}, groupNames = {}] = SHORT[p.id] || fail(`Premise ${p.id} has no short name`);
  p.short = short;
  for (const x of p.values || p.bands || p.parts || []) {
    if (values[x.id]) x.short = values[x.id];
    else if (p.parts) fail(`Part ${p.id}.${x.id} has no short name`);
  }
  for (const g of p.groups || []) g.short = groupNames[g.id] || fail(`Group ${p.id}.${g.id} has no short name`);
}
const ROUTE_SHORT = {
  esta: 'ESTA', b1b2: 'New B-1/B-2', bAdmission: 'B admission, no new visa', jResearchScholarOther: 'Research Scholar (other sponsors)', jShortTermScholarOther: 'Short-term Scholar (other sponsors)',
  jSpecialistOther: 'Specialist (other sponsors)', jInternTrainee: 'Intern / Trainee', o1a: 'O-1A', h1bCapExempt: 'H-1B cap-exempt', tn: 'TN', e3: 'E-3', h1b1: 'H-1B1',
  cenet: 'Cenet', iie: 'IIE', aic: 'AIC', aifs: 'AIFS', iaa: 'IA&A', gravity: 'Gravity', intrax: 'Intrax', panAtlantic: 'Pan Atlantic',
};
for (const r of routes) r.short = ROUTE_SHORT[r.id] || r.label;

const groups = [
  { id: 'visitor', label: 'Visitor' },
  { id: 'exchange', label: 'Exchange (J-1)' },
  { id: 'petition', label: 'Petition-based work' },
  { id: 'nationality', label: 'Nationality-limited work' },
];

function fail(msg) { throw new Error(msg); }

// Premise checks.
const varType = {};
for (const p of premises) {
  if (p.type === 'mix') {
    for (const part of p.parts) varType[`${p.id}.${part.id}`] = { type: 'fraction' };
    // The groups partition the participants: their weights are the mix assumed when the question is unanswered.
    if (Math.abs(p.groups.reduce((t, g) => t + g.weight.value, 0) - 1) > 1e-9) fail(`Group weights of ${p.id} do not sum to 1`);
    const partIds = new Set(p.parts.map((x) => x.id));
    for (const g of p.groups) for (const id of g.parts) if (!partIds.has(id)) fail(`Group ${p.id}.${g.id} names unknown part ${id}`);
    for (const part of p.parts) if (!p.groups.some((g) => g.parts.includes(part.id))) fail(`Part ${p.id}.${part.id} is in no group`);
  } else varType[p.id] = p;
  const sums = (d) => Math.abs(Object.values(d).reduce((a, b) => a + b, 0) - 1) < 1e-9;
  if (p.baseRate && p.baseRate.dist) {
    if (!sums(p.baseRate.dist)) fail(`Base rates of ${p.id} do not sum to 1`);
    const ids = (p.bands || p.values).map((x) => x.id);
    if (ids.join() !== Object.keys(p.baseRate.dist).join()) fail(`Base rate keys of ${p.id} do not match its values`);
  }
  if (p.bands) p.bands.forEach((b, i) => { if (i && b.lo !== p.bands[i - 1].hi) fail(`Bands of ${p.id} are not contiguous`); });
}

// Rule and term checks.
const usedVars = new Set(['feeBudget', 'stayMonths']);
function checkRule(r, where) {
  const v = varType[r.premise];
  if (!v) fail(`${where}: rule ${r.id} uses unknown premise ${r.premise}`);
  if (v.type === 'fraction') fail(`${where}: rule ${r.id} is on a fraction premise; use a participant term`);
  usedVars.add(r.premise);
  if (!BASIS.has(r.basis)) fail(`${where}: rule ${r.id} has basis ${r.basis}`);
  if (r.levels) {
    const ids = new Set((v.bands || v.values).map((x) => x.id));
    for (const [k, f] of Object.entries(r.levels)) {
      if (!ids.has(k)) fail(`${where}: rule ${r.id} names unknown value ${k} of ${r.premise}`);
      if (r.kind === 'hard' ? f !== 0 : !(f > 0 && f < 1)) fail(`${where}: rule ${r.id} has factor ${f} for a ${r.kind} rule`);
    }
  } else if (r.when) {
    if (v.type !== 'threshold') fail(`${where}: rule ${r.id} compares a non-threshold premise`);
    for (const c of [r.when.lt, r.when.gte].filter((x) => x !== undefined)) {
      const top = v.bands[v.bands.length - 1];
      if (c > top.lo) fail(`${where}: rule ${r.id} threshold ${c} is above the top band of ${r.premise}`);
    }
  } else if (r.kind !== 'allow') fail(`${where}: rule ${r.id} has no condition`);
  if (r.kind === 'hard' && !r.quote) fail(`${where}: hard rule ${r.id} has no quote`);
  if (!r.reason) fail(`${where}: rule ${r.id} has no reason`);
}
function checkTerm(t, where) {
  const ids = t.only ? [t.only] : t.onlyAnyOf ? t.onlyAnyOf : (t.lose || []).flatMap((p) => [].concat(p.share));
  for (const id of ids) {
    if (!varType[id] || varType[id].type !== 'fraction') fail(`${where}: term ${t.id} uses ${id}, which is not a fraction`);
    usedVars.add(id);
  }
  if (t.given) {
    const v = varType[t.given.premise];
    if (!v || v.type === 'fraction') fail(`${where}: term ${t.id} is conditional on ${t.given.premise}, which is not a categorical or threshold premise`);
    const ids = new Set((v.bands || v.values).map((x) => x.id));
    for (const k of t.given.levels) if (!ids.has(k)) fail(`${where}: term ${t.id} names unknown value ${k} of ${t.given.premise}`);
    usedVars.add(t.given.premise);
  }
  if (!BASIS.has(t.basis)) fail(`${where}: term ${t.id} has basis ${t.basis}`);
  if (!t.reason) fail(`${where}: term ${t.id} has no reason`);
}
const idsIn = (catId) => {
  const cat = categories[catId];
  const sets = (cat.inherits || []).map((s) => ruleSets[s]);
  return {
    rules: new Set([...sets.flatMap((s) => s.rules), ...cat.rules].map((r) => r.id)),
    terms: new Set([...sets.flatMap((s) => s.participants), ...cat.participants].map((t) => t.id)),
  };
};
for (const [id, s] of Object.entries(ruleSets)) { s.rules.forEach((r) => checkRule(r, id)); s.participants.forEach((t) => checkTerm(t, id)); }
for (const [id, c] of Object.entries(categories)) { c.rules.forEach((r) => checkRule(r, id)); c.participants.forEach((t) => checkTerm(t, id)); }
const routeIds = new Set();
for (const r of routes) {
  if (routeIds.has(r.id)) fail(`Duplicate route id ${r.id}`);
  routeIds.add(r.id);
  if (!effortLevels[r.effort.channel]) fail(`${r.id}: unknown effort channel`);
  for (const c of r.categories) if (!categories[c]) fail(`${r.id}: unknown category ${c}`);
  for (const [key, check, kind] of [['rules', checkRule, 'rules'], ['participants', checkTerm, 'terms']]) {
    for (const x of r[key] || []) {
      check(x, r.id);
      for (const o of x.overrides ? [].concat(x.overrides) : []) {
        const cats = x.appliesTo || r.categories;
        if (!cats.some((c) => idsIn(c)[kind].has(o))) fail(`${r.id}: ${x.id} overrides ${o}, which no category it applies to has`);
      }
      for (const c of x.appliesTo || []) if (!r.categories.includes(c)) fail(`${r.id}: ${x.id} applies to ${c}, which the route does not use`);
    }
  }
}
for (const id of Object.keys(varType)) if (!usedVars.has(id)) fail(`Premise ${id} is used by no rule or term; drop it`);

// ---------------------------------------------------------------- footnotes
//
// Prose that has sources carries them inline, after the statement each one supports:
//   {id} or {id1,id2}  the source's quote (or its recorded claim) supports the statement before the marker
//   {ours}             the statement is our own judgment, inference, modelling choice, or a finding
//                      that something is absent from what we read
//   {?}                a factual statement that no source here supports
// Every sentence carries at least one marker. The pass below strips the markers, records where
// each sat (`cites`, as offsets into the clean text), and makes the object's source list the
// ids its text cites. A source listed but cited by no statement is an error.
const TEXT_FIELDS = { sources: ['note', 'parts', 'reason'], detailSources: ['detail'] };
const MARK = /\{([^{}]*)\}/g;
const unsourced = [];
const citeErrors = [];
const citeFail = (msg) => citeErrors.push(msg);
function parseMarks(marked, where) {
  for (const s of marked.split(/(?<=[.!?])\s+(?=[A-Z0-9"'$(])/)) if (!/\{[^{}]+\}/.test(s)) citeFail(`${where}: no source marker in "${s}"`);
  let text = '';
  let at = 0;
  let last = 0; // end of the previous marker's statement
  const marks = [];
  for (const m of marked.matchAll(MARK)) {
    text += marked.slice(at, m.index);
    at = m.index + m[0].length;
    const ids = m[1].split(',').map((x) => x.trim());
    const after = /[.,;:]/.test(marked[at] || '') ? 1 : 0; // the footnote number follows the punctuation
    if (ids.includes('?')) {
      const sentence = text.slice(0, -1).search(/[.!?]\s+(?=[^.!?]*$)/); // start of the sentence in progress
      const from = Math.max(last, sentence < 0 ? 0 : sentence + 1);
      unsourced.push({ where, statement: text.slice(from).replace(/^[\s.,;:)]+/, '') });
    }
    if (ids.includes('ours') && ids.length > 1) citeFail(`${where}: {ours} cannot be combined with a source`);
    if (!ids.includes('ours')) marks.push([text.length + after, ids]);
    last = text.length;
  }
  text += marked.slice(at);
  return { text, marks };
}
const citedObjects = new Set();
function citeObject(o, where) {
  if (citedObjects.has(o)) return;
  citedObjects.add(o);
  for (const [listKey, fields] of Object.entries(TEXT_FIELDS)) {
    if (!Array.isArray(o[listKey])) continue;
    const texts = fields.filter((f) => typeof o[f] === 'string');
    if (!texts.length) continue; // sources with no prose: shown after the label
    const listed = o[listKey];
    const cites = {};
    const cited = [];
    for (const f of texts) {
      const { text, marks } = parseMarks(o[f], `${where}.${f}`);
      o[f] = text;
      if (marks.length) cites[f] = marks;
      for (const [, ids] of marks) for (const id of ids) if (id !== '?' && !cited.includes(id)) cited.push(id);
    }
    const quoteSource = o.quote ? listed.find((id) => quoteOf(id) === o.quote) : null;
    if (o.quote && !quoteSource) citeFail(`${where}: the quoted source is not in its source list`);
    if (quoteSource) o.quoteSource = quoteSource;
    for (const id of listed) if (!cited.includes(id) && id !== quoteSource) citeFail(`${where}: ${id} is listed but supports no statement in the text`);
    o[listKey] = src(...cited, ...(quoteSource && !cited.includes(quoteSource) ? [quoteSource] : []));
    if (Object.keys(cites).length) o.cites = cites;
  }
}
function citeAll(o, where) {
  if (Array.isArray(o)) { o.forEach((x, i) => citeAll(x, `${where}/${(x && x.id) || i}`)); return; }
  if (!o || typeof o !== 'object') return;
  citeObject(o, where);
  for (const [k, v] of Object.entries(o)) if (k !== 'cites') citeAll(v, `${where}/${k}`);
}
citeAll(ruleSets, 'ruleSets');
citeAll(categories, 'categories');
citeAll(routes, 'routes');
citeAll(premises, 'premises');
if (citeErrors.length) fail(`Footnotes:\n  ${citeErrors.join('\n  ')}`);

// Source checks: every quote added here must appear in its saved copy.
const squash = (s) => s.replace(/\s+/g, ' ');
const sources = {};

// A source copied from visa-options without a saved copy gets one from the project's own
// sources/ folder when a file there was saved from the same URL and contains the quote.
const sameUrl = (u) => u.replace(/#.*$/, '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').toLowerCase();
const savedByUrl = new Map();
for (const dir of ['sources/law', 'sources/policy', 'sources/sponsors']) {
  for (const name of fs.readdirSync(path.join(PROJECT, dir)).filter((n) => n.endsWith('.md')).sort()) {
    const text = read(`${dir}/${name}`);
    const m = text.slice(0, 2000).match(/^(?:- )?URL:\s*(\S+)/m);
    if (!m) continue;
    const key = sameUrl(m[1]);
    if (!savedByUrl.has(key)) savedByUrl.set(key, []);
    savedByUrl.get(key).push({ file: `${dir}/${name}`, text });
  }
}
// Corrections to sources copied from visa-options, which this folder does not edit.
const CORRECTED = {
  // The quoted sentence is in section 62.12(b)(1)(ii) (verification before issuing a DS-2019), not in 62.10(a)(1).
  'cfr62.10funds': { title: '22 CFR 62.12(b)(1)(ii) Sponsor must verify finances', url: 'https://www.ecfr.gov/current/title-22/section-62.12' },
};
const savedCopy = (s) => {
  const saved = savedByUrl.get(sameUrl(s.url)) || [];
  if (!s.quote) return saved.length ? saved[0].file : null; // a reading of ours: the text it reads
  const pieces = s.quote.split(/\s*(?:\.\.\.|\u2026)\s*/).filter(Boolean);
  const hit = saved.find(({ text }) => pieces.every((q) => locate(text, q)));
  return hit ? hit.file : null;
};
// A quote taken from a sponsor scan is shown on the saved page it came from: the first file under
// sponsors/raw/<slug>/ that contains it, preferring the one saved from the source's URL. A quote
// found on no saved page is in our own scan profile, and the source says so (localFileIs).
const RAW = 'visa-options/sponsors/raw/';
const rawPages = new Map();
const pagesOf = (slug) => {
  if (!rawPages.has(slug)) {
    const dir = path.join(PROJECT, RAW, slug);
    rawPages.set(slug, !fs.existsSync(dir) ? [] : fs.readdirSync(dir).filter((n) => n.endsWith('.md')).sort().map((name) => {
      const text = read(`${RAW}${slug}/${name}`);
      const m = text.slice(0, 600).match(/^(?:- )?(?:URL|Source):\s*(https?:\S+)/m);
      return { file: `${RAW}${slug}/${name}`, text, url: m ? sameUrl(m[1]) : '' };
    }));
  }
  return rawPages.get(slug);
};
const pageWith = (slug, s) => {
  const pieces = s.quote.split(/\s*(?:\.\.\.|\u2026)\s*/).filter(Boolean);
  const hits = pagesOf(slug).filter(({ text }) => pieces.every((q) => locate(text, q)));
  return hits.find((p) => p.url === sameUrl(s.url)) || hits[0] || null;
};
for (const id of [...usedSources].sort()) {
  if (own[id]) {
    const { file, ...rest } = own[id];
    if (!squash(read(file)).includes(squash(rest.quote))) fail(`Quote of ${id} not found in ${file}`);
    sources[id] = { id, ...rest, checked: rest.checked || CHECKED, localFile: file, origin: 'routes' };
    if (file.startsWith(SCAN)) {
      const page = pageWith(file.slice(SCAN.length, -3), rest);
      Object.assign(sources[id], page ? { localFile: page.file, localFileIs: 'page' } : { localFileIs: 'summary' });
    }
  } else {
    const s = { ...upstream[id], ...(CORRECTED[id] || {}) };
    sources[id] = {
      id, kind: s.kind, title: s.title, url: s.url, quote: s.quote, ...(s.note ? { note: s.note } : {}), ...(s.claim ? { claim: s.claim } : {}),
      checked: s.checked, ...(s.localFile ? { localFile: path.posix.normalize(`visa-options/${s.localFile}`) } : {}), origin: 'visa-options',
    };
    if (!s.localFile) {
      const file = savedCopy(s);
      if (file) Object.assign(sources[id], { localFile: file, localFileMatchedBy: 'url and quote' });
    }
  }
}

const premisesOut = {
  meta: {
    checked: CHECKED, generatedBy: 'routes/scripts/build-data.mjs',
    note: 'The premise vocabulary and the questionnaire are the same list. Source ids resolve in sources.json.',
    answerTypes: {
      binary: 'One of the value ids "yes" or "no".',
      categorical: 'One of the value ids.',
      threshold: 'A band id, or an exact number in the stated unit. A band is read as "equally likely anywhere in the band"; the engine lists the premises where an exact number would settle a rule (needsExact).',
      fraction: 'A share of participants: a level id from `levels`, or a number from 0 to 1.',
      mix: 'An object naming the groups expected: { groupId: true } for a group whose share is not stated, or a level id or a number from 0 to 1 for one whose share is. Groups left out count as nobody. The engine derives one share per part (MODEL.md, "Participant mix").',
      several: 'Any answer except a mix may be a list of possible answers: "one of these, not the others".',
      unknown: 'Leave the premise out, or give null or "unknown". The base rate is used: a distribution over values for binary, categorical and threshold premises, a mean for fractions.',
    },
  },
  groups: [
    { id: 'host', label: 'The host organisation' },
    { id: 'participants', label: 'The participants' },
    { id: 'programme', label: 'The programme' },
  ],
  levels,
  premises,
};

const routesOut = {
  meta: {
    checked: CHECKED, generatedBy: 'routes/scripts/build-data.mjs',
    note: 'A route uses one or more categories; it is scored on the category that gives the highest expected value. Category rules and shared rule sets apply to every route that uses the category; a route rule or term with `overrides` replaces the named one. Source ids resolve in sources.json.',
    costPremise: 'feeBudget', stayPremise: 'stayMonths',
    specialistPrograms: [
      { number: 'P-3-05588', sponsor: 'Laurasian', route: 'jSpecialistOther', maxStayMonths: 36 },
      { number: 'P-3-14039', sponsor: 'IIE', route: 'iie', maxStayMonths: 36 },
    ],
    ruleKinds: {
      hard: 'A stated premise contradicts a sourced rule: the route (or that category of it) is blocked. Carries the quoted rule.',
      soft: 'A judgment: the probability is multiplied by the factor for the given answer. Sources say what the judgment leans on.',
      allow: 'A sourced statement that removes a default cut for this route.',
    },
    termKinds: {
      only: 'Share of participants = the named fraction.',
      onlyAnyOf: 'Share = 1 minus the product of (1 - each fraction): people in at least one group, treating groups as independent.',
      lose: 'Share = 1 minus the sum of weight x fraction (a list of fractions is multiplied; complement means 1 - fraction).',
      scale: 'Share is multiplied by a constant, such as a visa issuance rate.',
      given: 'Optional on any term: it applies only when the named premise has one of the listed values; otherwise it leaves the share unchanged. When that premise is unknown the term is weighted by the chance of those values.',
    },
  },
  groups, effortLevels, ruleSets, categories, routes,
};

fs.mkdirSync(OUT, { recursive: true });
const write = (name, obj) => fs.writeFileSync(path.join(OUT, name), `${JSON.stringify(obj, null, 1)}\n`);
write('premises.json', premisesOut);
write('routes.json', routesOut);
write('sources.json', { meta: { checked: CHECKED, generatedBy: 'routes/scripts/build-data.mjs', note: 'Sources with origin "visa-options" are copied from visa-options/data; those with origin "routes" were added here and their quotes checked against localFile. A source with localFileMatchedBy had no saved copy in visa-options; its localFile is the file in sources/ saved from the same URL that contains the quote (paths are relative to the project folder). `unsourced` lists the factual statements in the prose that no source here supports; the interface marks them.' }, unsourced, sources });

const nVars = Object.keys(varType).length;
if (process.argv.includes('--unsourced')) for (const u of unsourced) console.log(`no source  ${u.where}: ${u.statement}`);
console.log(`premises: ${premises.length} (${nVars} variables), categories: ${Object.keys(categories).length}, routes: ${routes.length} (${routes.filter((r) => r.kind === 'sponsor').length} sponsor), sources: ${Object.keys(sources).length}, statements with no source: ${unsourced.length} (--unsourced lists them)`);
