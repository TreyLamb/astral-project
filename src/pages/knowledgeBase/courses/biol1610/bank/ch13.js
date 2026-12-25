// Biology 2e (OpenStax), chapter 13 Modern Understandings of Inheritance: every Visual Connection, Review and
// Critical Thinking question but one. Visual Connection 2 compares distances on a gene map drawing (Figure
// 13.4) that this bank does not carry, so it is left out (PROJECT.md lists it). Stems and choices are the
// book's words (openstax.org, checked 2026-12-22). Keys were worked out from the chapter text. Explanations and
// the model answers to written questions are written for this tool.
import { bio2e } from './source';

const rq = (section, number) => bio2e(13, section, 'rq', number);
const vc = (section, number) => bio2e(13, section, 'vc', number);
const ct = (section, number) => bio2e(13, section, 'ct', number);

const mc = (id, section, number, topic, stem, choices, correctIndex, explanation, kind = rq) => ({
  id, chapter: 13, topic, stem, choices, correctIndex, explanation, source: kind(section, number),
});
const written = (id, section, number, topic, stem, answer, explanation, kind = ct) => ({
  id, chapter: 13, topic, format: 'written', stem, answer, explanation, source: kind(section, number),
});
const FREQ = ['0', '0.25', '0.50', '0.75'];

export const CH13_LEFT_OUT = ['bio2e-13-vc2'];

export const CH13 = [
  written('bio2e-13-vc1', '13.1', 1, 'Linkage and recombination',
    'In a test cross for two characteristics such as the one shown here, can the predicted frequency of recombinant offspring be 60 percent? Why or why not?',
    'No. The highest recombination frequency is 50 percent, which is what genes that assort independently (unlinked, or very far apart) give. Linked genes always give less than 50 percent.',
    'At 50 percent, recombinant and parental offspring are equally common.', vc),
  mc('bio2e-13-vc3', '13.2', 3, 'Chromosome number disorders',
    'Which of the following statements about nondisjunction is true? (Figure 13.6)',
    ['Nondisjunction only results in gametes with n+1 or n–1 chromosomes.', 'Nondisjunction occurring during meiosis II results in 50 percent normal gametes.', 'Nondisjunction during meiosis I results in 50 percent normal gametes.', 'Nondisjunction always results in four different kinds of gametes.'], 1,
    'If sister chromatids fail to separate in one cell in meiosis II, that cell gives one n+1 and one n–1 gamete, while the other cell divides normally: half the gametes are normal. Nondisjunction in meiosis I makes every gamete abnormal.', vc),
  mc('bio2e-13-rq4', '13.1', 4, 'Sex-linked traits',
    'X-linked recessive traits in humans (or in Drosophila) are observed ________.',
    ['in more males than females', 'in more females than males', 'in males and females equally', 'in different distributions depending on the trait'], 0,
    'A male has one X, so a single recessive allele shows; a female needs two copies.'),
  mc('bio2e-13-rq5', '13.1', 5, 'Linkage and recombination',
    'The first suggestion that chromosomes may physically exchange segments came from the microscopic identification of ________.',
    ['synapsis', 'sister chromatids', 'chiasmata', 'alleles'], 2,
    'Chiasmata, the X-shaped points where homologs cross in meiosis I, were the visible sign of exchange.'),
  mc('bio2e-13-rq6', '13.1', 6, 'Linkage and recombination',
    'Which recombination frequency corresponds to independent assortment and the absence of linkage?',
    FREQ, 2,
    'Unlinked genes give recombinant and parental gametes equally, a recombination frequency of 0.50.'),
  mc('bio2e-13-rq7', '13.1', 7, 'Linkage and recombination',
    'Which recombination frequency corresponds to perfect linkage and violates the law of independent assortment?',
    FREQ, 0,
    'Perfectly linked genes never recombine, so the frequency is 0.'),
  mc('bio2e-13-rq8', '13.2', 8, 'Chromosome structure disorders',
    'Which of the following codes describes position 12 on the long arm of chromosome 13?',
    ['13p12', '13q12', '12p13', '12q13'], 1,
    'Chromosome number first, then the arm (p short, q long), then the band: 13q12.'),
  mc('bio2e-13-rq9', '13.2', 9, 'Chromosome number disorders',
    'In agriculture, polyploid crops (like coffee, strawberries, or bananas) tend to produce ________.',
    ['more uniformity', 'more variety', 'larger yields', 'smaller yields'], 2,
    'Extra chromosome sets often give bigger cells and bigger, more productive plants.'),
  mc('bio2e-13-rq10', '13.2', 10, 'Chromosome structure disorders',
    'Assume a pericentric inversion occurred in one of two homologs prior to meiosis. The other homolog remains normal. During meiosis, what structure—if any—would these homologs assume in order to pair accurately along their lengths?',
    ['V formation', 'cruciform', 'loop', 'pairing would not be possible'], 2,
    'To match genes along the inverted stretch, one homolog twists into a loop. A cruciform (cross) forms with a reciprocal translocation.'),
  mc('bio2e-13-rq11', '13.2', 11, 'Chromosome number disorders',
    'The genotype XXY corresponds to',
    ['Klinefelter syndrome', 'Turner syndrome', 'Triplo-X', 'Jacob syndrome'], 0,
    'XXY is Klinefelter syndrome. Turner is XO, triplo-X is XXX and Jacob syndrome is XYY.'),
  mc('bio2e-13-rq12', '13.2', 12, 'Chromosome number disorders',
    'Abnormalities in the number of X chromosomes tends to have milder phenotypic effects than the same abnormalities in autosomes because of ________.',
    ['deletions', 'nonhomologous recombination', 'synapsis', 'X inactivation'], 3,
    'Cells inactivate every X beyond one (as Barr bodies), so extra X chromosomes are largely silenced.'),
  mc('bio2e-13-rq13', '13.2', 13, 'Chromosome structure disorders',
    'By definition, a pericentric inversion includes the ________.',
    ['centromere', 'chiasma', 'telomere', 'synapse'], 0,
    '"Peri-centric" means around the centromere: the inverted piece includes it. A paracentric inversion lies on one arm, away from it.'),
  written('bio2e-13-ct14', '13.1', 14, 'Chromosomal theory',
    'Explain how the Chromosomal Theory of Inheritance helped to advance our understanding of genetics.',
    'It tied Mendel’s abstract “factors” to real structures: genes sit on chromosomes, and the way chromosomes pair and separate in meiosis explains segregation and independent assortment. That opened up linkage, recombination and gene mapping (genes close together on a chromosome are inherited together), sex-linked inheritance, and explanations of disorders caused by abnormal chromosomes.',
    'Proposed by Sutton and Boveri, and confirmed by Morgan’s fruit fly work.'),
  written('bio2e-13-ct15', '13.2', 15, 'Chromosome number disorders',
    'Using diagrams, illustrate how nondisjunction can result in an aneuploid zygote.',
    'Describe or sketch: in meiosis I a pair of homologs fails to separate, so one daughter cell gets both (n+1) and the other none (n–1); after meiosis II all four gametes are abnormal. (In meiosis II, sister chromatids fail to separate in one cell, giving one n+1 and one n–1 gamete and two normal ones.) An n+1 gamete fertilized by a normal n gamete gives a 2n+1 (trisomic) zygote; an n–1 gamete gives a 2n–1 (monosomic) zygote. Either is aneuploid.',
    'Aneuploidy: one chromosome too many or too few.'),
];
