import BiologyReference from './BiologyReference';

// Course config for the shared runner (quiz/quizDefaults.js). `college` turns HELP ME on, `science` plus a
// Reference turns the reference sheet on. `flags` names only what this course changes from the defaults.
export const BIOL1610 = {
  id: 'biol1610',
  name: 'College Biology I (BIOL 1610), a first-semester majors biology course',
  college: true,
  science: true,
  Reference: BiologyReference,
  home: '/TKB/courses/biol1610',
  flags: {},
};
