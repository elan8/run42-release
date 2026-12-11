# Whole-run verification in Run42 0.2

This preview describes the upcoming 0.2 release. For the available 0.1.1 release, see [Results and verification](results.md).

## Assertions apply at every observed instant

Run42 0.1.1 evaluates verification assertions at the final time. In 0.2, a case-owned `assert constraint` must hold at initialization and each later observation. That includes physical trajectory samples, coupling boundaries, and settled states after discrete actions and transitions. A check fails when Run42 observes a violation, even if the condition holds again at the end. The verdict records the first violation's time and the values read by the assertion.

A passing assertion describes the recorded observations for the model and configuration that ran. A continuous signal may cross a limit between samples.

## Check a value at the end of the stimulus

Use a sequenced evaluation action that computes a `PassIf` verdict, then return that verdict from the case. Import `PassIf` and `VerdictKind` from `VerificationCases`.

```sysml
action switchOn { accept after 5 [s]; }
then action evaluate {
    out verdict : VerdictKind = PassIf(circuit.capacitorVoltage >= 4.9 [V]);
}
return verdict : VerdictKind = evaluate.verdict;
```

For a deadline, latch the event in the model and check the latch at the deadline. To check a limit during a window, guard the assertion with the observed time so the limit applies during that window.

## Read the sampling evidence

The verdict's `sampling` record gives the number of distinct times checked, the first and last observation times, the largest observed interval, and how the requested interval was selected. Choose an observation interval that can capture the transients that matter to the requirement.

Select an authored `SimulationScenario` with `run42 verify MODEL --scenario NAME`. An authored `outputInterval` sets the largest permissible gap for a passing whole-run verdict. Missing coverage makes the case inconclusive when no violation was observed. An observed violation still fails the case. For an uncoupled physical case, `--trace-points N` requests a grid size. Without an authored interval or a CLI override, Run42 uses 200 grid points plus stimulus boundaries.

Use `--trace-dir DIR` to record case signals and plots. Use `--junit FILE` to export a CI report alongside the verdict JSON. A failed assertion becomes a failure, an inconclusive case or execution error becomes an error, and `not_run` becomes skipped.
