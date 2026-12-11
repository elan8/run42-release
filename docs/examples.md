# Examples

The [example workspaces](../examples/README.md) are included in platform packages.

| Workspace | Root | Reference |
| --- | --- | --- |
| `examples/domain-rc-circuit` | `DomainRc::Circuit` | 5 V RC charging, τ = 1 s; SysML only, using supplied library parts |
| `examples/electrical` | `RcCharging::Circuit` | The same RC charging equation using local Modelica classes; authored verification case and Doc42 report |
| `examples/mechanical` | `Oscillator::Oscillator` | 1 kg damped oscillator, x(0) = 0.1 m, ω₀ = 10 rad/s, ζ = 0.2; local Modelica classes |
| `examples/bldc` | `BldcDrive::*` | Cortex-M firmware on LabWired controls a brushless DC motor and flywheel with field-oriented control or block commutation |
| `examples/hotend` | `Hotend::Rig` | Cortex-M firmware on LabWired regulates a 3D-printer hotend assembled from four thermal library components |

```sh
run42 run examples/mechanical --root Oscillator::Oscillator --t-end 3s --out oscillator
run42 verify examples/mechanical --out oscillator-verdicts.json
```

The mechanical reference is
`x(t) = 0.1 exp(-2t) [cos(sqrt(96)t) + 2/sqrt(96) sin(sqrt(96)t)] m`.
Its case checks displacement within ±1 mm at 3 s. Run the model to obtain the
actual values; these equations state references, not prerecorded solver output.

Start new models with library parts as in the domain RC example. A separate
Modelica file is the advanced path for a new component type the supplied library
does not provide. The electrical and mechanical examples retain local physics
while they are migrated to domain-library parts.

## Firmware in the loop

`examples/bldc` ships with its prebuilt Cortex-M firmware (`foc.elf` and
`block.elf`). Each execution file wires one firmware variant to the motor.

```sh
run42 verify examples/bldc --driver examples/bldc/foc-elf.json --out foc-verdicts.json --trace-dir foc-traces
run42 verify examples/bldc --driver examples/bldc/block-elf.json --out block-verdicts.json --trace-dir block-traces
```

Every 100 µs the firmware reads the phase currents and rotor angle and sets the
three duty cycles. The case asserts the speed, its overshoot and the torque
ripple at 0.3 s; block commutation is expected to fail the torque-ripple
requirement. The trace directories hold the recorded signals and a plot.
On Linux and Windows x64, the first firmware run installs the pinned LabWired
host. See [offline installation](cli.md#extensions-install) or the
`examples/bldc/README.md` in the package.

The hotend scenario samples the block temperature every 50 ms for 80 s. The
nominal firmware passes the warm-up, overshoot and settling assertions. The
second command exits unsuccessfully and records a transient overshoot even
though the block returns to the allowed range before the run ends.

```sh
run42 verify examples/hotend --scenario Hotend::heating --driver examples/hotend/nominal.json --out nominal.json
run42 verify examples/hotend --scenario Hotend::heating --driver examples/hotend/overshoot.json --out overshoot.json
```

## Report verification with Doc42

With a Doc42 version supporting Run42 verdict evidence:

```sh
run42 verify examples/electrical --out examples/electrical/verdicts.json
doc42 build examples/electrical --doc RcReports::verificationReport --out report
```

Keep model and evidence together and rerun both commands after model changes.
A missing verdict is `not run`, never a passing result. See the
[Doc42 guide](https://elan8.github.io/doc42-release/) for document installation
and authentication; Doc42 access is separate from Run42 access.
