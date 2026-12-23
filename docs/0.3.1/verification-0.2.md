# Upgrading to Run42 0.2

Run42 0.2 changes when verification assertions are evaluated and how firmware
runs. See the [0.1.1 guide](../0.1.1/index.md) if you still use that version.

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

See [results and verification](results.md) for sampling records, authored
observation intervals, traces and JUnit output.

## Move firmware drivers to LabWired

Run42 0.2 removes the WebAssembly guest and Renode backend. Remove a
`"wasm": null` placeholder from a SysML-only driver. For a firmware driver,
supply an `elf` section with a compatible Cortex-M ELF and a LabWired system
manifest. Convert a Renode driver to `labwired` and update its board manifest
and bindings as needed.

Optionally, move the wiring into the model: the `Run42Controller` metadata
lets a `SimulationScenario` carry the firmware, pads and observations, so
`run42 verify MODEL --scenario NAME` needs no execution file. See
[firmware wiring in the model](examples.md#firmware-wiring-in-the-model).

Run42 installs the pinned host on first use on Linux and Windows x64. See
[the firmware examples](examples.md#firmware-in-the-loop) and
[offline host installation](cli.md#extensions-install).
