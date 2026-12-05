// Transparent data-availability content for sectors that belong to Layer 2 (decision A7).
// Nothing here is data: it states what is NOT loaded, what is planned, and which candidate sources are still to be inventoried.
export const SECTORS = {
  education: {
    title: 'Education',
    status: 'not_loaded',
    summary: 'No education data is loaded in this build. Education intelligence is part of Layer 2 and has not started.',
    availableNow: [
      'County budget totals and recurrent/development expenditure (County dossier → Budget).',
      'The loaded county sources carry no programme or function classification, so education spending cannot be isolated and is not estimated.',
    ],
    planned: [
      'Education function budget and expenditure, national and county, from source-referenced reports.',
      'Enrolment, facilities and staffing from official administrative statistics.',
    ],
    candidateSources: [
      'Ministry of Education administrative data (candidate; not yet inventoried or verified)',
      'Kenya National Bureau of Statistics (candidate; not yet inventoried or verified)',
      'Controller of Budget sector tables (candidate; not yet inventoried or verified)',
    ],
  },
  health: {
    title: 'Health',
    status: 'not_loaded',
    summary: 'No health data is loaded in this build. Health intelligence is part of Layer 2 and has not started.',
    availableNow: [
      'County budget totals and recurrent/development expenditure (County dossier → Budget).',
      'The loaded county sources carry no programme or function classification, so health spending cannot be isolated and is not estimated.',
    ],
    planned: [
      'Health function budget and expenditure, national and county, from source-referenced reports.',
      'Health facilities and capacity from official registers.',
    ],
    candidateSources: [
      'Ministry of Health administrative data and facility registers (candidate; not yet inventoried or verified)',
      'Kenya National Bureau of Statistics (candidate; not yet inventoried or verified)',
      'Controller of Budget sector tables (candidate; not yet inventoried or verified)',
    ],
  },
}
export const SECTOR_NOTE = 'No data is not the same as no services: the absence of figures here says nothing about the sector itself.'
