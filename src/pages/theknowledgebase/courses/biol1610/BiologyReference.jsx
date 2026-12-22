// Reference sheet for every Biology 1610 quiz (science course: on by default). A starter; what the
// course actually allows on a sheet is unknown until the syllabus arrives.
const BASES = ['U', 'C', 'A', 'G'];
// The standard genetic code, first base x second base x third base in U, C, A, G order.
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const AMINO = {
  A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile',
  L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val', '*': 'Stop',
};
const PREFIXES = [
  ['kilo (k)', '10³', '1,000'], ['centi (c)', '10⁻²', '0.01'], ['milli (m)', '10⁻³', '0.001'],
  ['micro (µ)', '10⁻⁶', '0.000001'], ['nano (n)', '10⁻⁹', '0.000000001'],
];

export default function BiologyReference() {
  return (
    <div className="bio-ref">
      <h3>The genetic code (mRNA codons)</h3>
      <p className="bio-ref-note">AUG (Met) is the start codon. UAA, UAG and UGA are stop codons.</p>
      <div className="bio-ref-scroll">
        <table className="bio-codons">
          <thead><tr><th>1st</th>{BASES.map((b) => <th key={b}>2nd: {b}</th>)}</tr></thead>
          <tbody>
            {BASES.map((b1, i) => (
              <tr key={b1}>
                <th>{b1}</th>
                {BASES.map((b2, j) => (
                  <td key={b2}>
                    {BASES.map((b3, k) => <div key={b3}>{b1}{b2}{b3} {AMINO[CODE[i * 16 + j * 4 + k]]}</div>)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Metric prefixes</h3>
      <table className="bio-prefixes">
        <tbody>{PREFIXES.map(([p, e, d]) => <tr key={p}><td>{p}</td><td>{e}</td><td>{d}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
