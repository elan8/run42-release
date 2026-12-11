# Examples

The [example workspaces](../../examples/README.md) are included in platform packages.

| Workspace | Root | Reference |
| --- | --- | --- |
| `examples/domain-rc-circuit` | `DomainRc::Circuit` | 5 V RC charging, τ = 1 s; SysML only, using supplied library parts |
| `examples/electrical` | `RcCharging::Circuit` | The same RC charging equation using local Modelica classes; authored verification case and Doc42 report |
| `examples/mechanical` | `Oscillator::Oscillator` | 1 kg damped oscillator, x(0) = 0.1 m, ω₀ = 10 rad/s, ζ = 0.2; local Modelica classes |
| `examples/bldc` | `BldcDrive::*` | A brushless DC motor and flywheel under WebAssembly firmware: field-oriented control and block commutation compared on the same load |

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

`examples/bldc` ships with its firmware built for WebAssembly (`foc.wasm`,
`block.wasm`), which is [deprecated](supported-scope.md#deprecated). Each execution file wires one firmware variant to the motor:

```sh
run42 verify examples/bldc --driver examples/bldc/foc.json --out foc-verdicts.json --trace-dir foc-traces
run42 verify examples/bldc --driver examples/bldc/block.json --out block-verdicts.json --trace-dir block-traces
```

Every 100 µs the firmware reads the phase currents and rotor angle and sets the
three duty cycles. The case asserts the speed, its overshoot and the torque
ripple at 0.3 s; block commutation is expected to fail the torque-ripple
requirement. The trace directories hold the recorded signals and a plot. The
`*-elf.json` files run Cortex-M builds of the same firmware on an emulated MCU,
a preview that needs a host from
[run42-extensions](https://github.com/elan8/run42-extensions).
See `examples/bldc/README.md` in the package.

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
