# Results and verification

`run42 run --out rc` writes three files:

- `rc.csv`: trajectory samples, with time followed by named component variables.
  Columns use the Modelica names inside each part, such as `capacitor.v` or
  `capacitor.p.v` for the voltage at its positive pin.
- `rc.svg`: a plot of the first six signals over time, overlaid; it says when there are more (the CSV has
  all of them). Use it to see the result; use the CSV and the run record to rely on it.
- `rc.run.json`: the run's model/publication identity, source and library
  fingerprints, actual engine, solver settings, input values, initial inputs,
  omitted connections and execution provenance.

Keep the CSV and the run record together. A plot without its run record loses the information needed to assess
and reproduce it. Changing a source file during execution invalidates the run.

## Values the model leaves to Modelica

Under `class_defaults`, the run record lists every Modelica parameter whose
value comes from its class rather than from your model: the part, the Modelica
name, the class's default (or `null` when an expression in the class decides
it) and the unit. Most are details the SysML part does not expose, such as a
resistor's reference temperature.

When a part declares an attribute for a Modelica parameter but your model gives
it no value, Run42 also prints a warning, because that is usually an omission:

```text
warning: `step.stepTime` has no value; the Modelica class default for `startTime` applies: 0 [s].
```

Give the attribute a value to make the choice explicit. Variable starts that
neither your model nor the class fixes are not listed individually; review the
component's initialization assumptions.

## Verdicts

`run42 verify` writes one record per case:

| Verdict | Meaning |
| --- | --- |
| `pass` | The executed observations satisfied the authored assertions |
| `fail` | They did not |
| `inconclusive` | The case ran but lacked sufficient observations or a check to judge |
| `error` | The case could not be executed; the detail says why |
| `not_run` | No `--driver` selected a case that needs its plant |

Inspect all records and their details; do not infer success merely from an
output file existing. Only `pass` is evidence that a case holds.

For a physical case, the record includes the observed values, units, final time,
composition and engine. Comparisons require matching unit spellings.

### Whole-run assertions in 0.2

**Breaking:** In 0.1.1 Run42 evaluates case assertions at the final time. In 0.2
it checks them at each recorded physical sample and coupling boundary, and
throughout the state-machine trace. The verdict records each assertion's first
failure with its time and observed values. A passing assertion describes the
observations for the run's model and configuration. It provides no evidence
about the signal between observations.

To keep a check at the end of the stimulus, compute and return the standard
SysML `PassIf` verdict. Import `PassIf` and `VerdictKind` from
`VerificationCases`, and place the evaluation action immediately after the
stimulus:

```sysml
action switchOn { accept after 5 [s]; }
then action evaluate {
    out verdict : VerdictKind = PassIf(circuit.capacitorVoltage >= 4.9 [V]);
}
return verdict : VerdictKind = evaluate.verdict;
```

In 0.2 the verdict's `sampling` record gives the number of distinct times checked, the
first and last observation times, the largest interval, and its source.
Physical whole-run checks use 200 grid points by default, plus stimulus
boundaries. Set the grid size with `--trace-points N`.

An authored `SimulationScenario` can set the plant, stop time and output
interval. Select it with `run42 run MODEL --scenario NAME` or
`run42 verify MODEL --scenario NAME`. A physical case with a gap larger than
its authored interval is inconclusive unless an observation already showed a
violation. The records identify model settings and CLI overrides.

Use `run42 verify MODEL --junit FILE` in 0.2 to write JUnit XML alongside the
verdict JSON. The report treats failed checks as failures, inconclusive or
failed executions as errors, and `not_run` cases as skipped.

With `--trace-dir`, each case also writes its recorded signals as CSV and a plot
as SVG; the verdict's evidence names both files with their hashes. It also writes a report plot
(`<case>.report.svg`) for the signals the case limits: the bounds read from the case and the first violation. The
verdict records it as `report_plot` and `report_plot_sha256`.

Sampled coupling records the observation boundaries and the absence of a
continuous crossing-time error bound. See the full
[supported scope](supported-scope.md).
