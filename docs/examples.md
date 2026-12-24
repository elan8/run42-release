# Examples

The [example workspaces](../examples/README.md) are included in platform packages.

| Workspace | Root | Reference |
| --- | --- | --- |
| `examples/domain-rc-circuit` | `DomainRc::Circuit` | 5 V RC charging, τ = 1 s; SysML only, using supplied library parts |
| `examples/electrical` | `RcCharging::Circuit` | The same RC charging equation using local Modelica classes; authored verification case and Doc42 report |
| `examples/mechanical` | `Oscillator::Oscillator` | 1 kg damped oscillator, x(0) = 0.1 m, ω₀ = 10 rad/s, ζ = 0.2; local Modelica classes |
| `examples/bldc` | `BldcDrive::*` | Cortex-M firmware on LabWired controls a brushless DC motor and flywheel with field-oriented control or block commutation. `BldcDrive::fieldOrientedCadlo` and `BldcDrive::blockCommutationCadlo` run the same case with Cadlo controllers |
| `examples/cart-pole` | `CartPole::*` | An unstable pendulum on a cart, balanced by a Cadlo controller that also swings it up from hanging rest; seven requirements and two controllers that must fail |
| `examples/hotend` | `Hotend::Rig` | Cortex-M firmware on LabWired regulates a 3D-printer hotend assembled from four thermal library components. `Hotend::heatingCadlo` runs the same case with a Cadlo controller |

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

## Cart-pole: an unstable plant with a Cadlo controller

`examples/cart-pole` is a starter to copy. The pole falls if left near upright; a sampled Cadlo controller swings it
up from hanging rest and then balances it. Seven requirements (CP-001 to CP-007) limit the angle, the cart position
and the force. Two controllers must fail, because a check that cannot fail proves nothing: with no force the pole
falls, and the balance law alone cannot swing the pole up. From the unpacked package:

```sh
run42 verify examples/cart-pole --scenario CartPole::recoverCadlo --case CartPole::recoverTest --out recover.json --trace-dir recover
run42 verify examples/cart-pole --scenario CartPole::swingUpCadlo --case CartPole::swingUpTest --out swing-up.json --trace-dir swing-up
run42 verify examples/cart-pole --scenario CartPole::openLoopCadlo --case CartPole::recoverTest --out open-loop.json
run42 verify examples/cart-pole --scenario CartPole::balanceOnlyCadlo --case CartPole::swingUpTest --out balance-only.json
```

The first two commands pass; the last two fail and exit unsuccessfully. `--case` keeps the other verification case
from being reported `not_run`. The trace directories hold the recorded signals, a plot and a report plot with the
limits drawn. The example's `README.md` explains the model and how to change the gains. The verdict files feed a
[Doc42](https://elan8.github.io/doc42-release/) report (`examples/cart-pole/Report.sysml`).

## Firmware in the loop

`examples/bldc` ships with its prebuilt Cortex-M firmware (`foc.elf` and
`block.elf`). The model wires the firmware to the motor with `Run42Controller`
metadata: each scenario selects its firmware and motor and shares the pad and
register mappings. With 0.2.0, use the execution files below.

```sh
run42 verify examples/bldc --scenario BldcDrive::fieldOriented --out foc-verdicts.json --trace-dir foc-traces
run42 verify examples/bldc --scenario BldcDrive::blockCommutation --out block-verdicts.json --trace-dir block-traces
```

The execution files `foc-elf.json` and `block-elf.json` describe the same wiring
and remain available through `--driver`.

Every 100 µs the firmware reads the phase currents and rotor angle and sets the
three duty cycles. The case asserts the speed, its overshoot and the torque
ripple at 0.3 s; block commutation is expected to fail the torque-ripple
requirement. The trace directories hold the recorded signals and a plot.
On Linux and Windows x64, the first firmware run installs the pinned LabWired
host. See [offline installation](cli.md#extensions-install) or the
`examples/bldc/README.md` in the package.

The hotend scenario samples the block temperature every 50 ms for 80 s and
carries the nominal firmware's wiring in the model. The nominal firmware passes
the warm-up, overshoot and settling assertions. The second command selects the
alternate firmware with an execution file. It exits unsuccessfully and records a
transient overshoot even though the block returns to the allowed range before
the run ends.

```sh
run42 verify examples/hotend --scenario Hotend::heating --out nominal.json
run42 verify examples/hotend --scenario Hotend::heating --driver examples/hotend/overshoot.json --out overshoot.json
```

### Firmware wiring in the model

Since 0.3.0, the domain library's `PhysicalModeling` package declares the
controller interface. `@SampledController` names the scenario, the controller
state and the verification case, and sets the sample period. `@ControllerInput`
and `@ControllerOutput` declare each signal the controller reads or drives,
with an optional unit written as a reference such as `unit = K;`.

The `Run42Controller` metadata in the Run42 library then maps that interface
to LabWired. `@LabWiredFirmware` names the scenario and controller state, the
ELF and the board manifest. `@AnalogPadInput` and `@DigitalPinInput` feed a
scenario output to an analog pad or a digital input pin. A digital pin is high
at or above its `threshold`, a quantity such as `1.65 [V]`.
`@FloatSymbolOutput`, `@IntegerSymbolOutput`, `@RegisterOutput` and
`@DigitalPinOutput` read the firmware's results into controller attributes.
`@PlantObservation` binds a controller attribute to a plant variable.

```sysml
@SampledController about heating, Controller::logic, temperatureTest { samplePeriod = 0.05 [s]; }
@LabWiredFirmware about heating, Controller::logic {
    imagePath = "nominal.elf";
    boardPath = "board.yaml";
    peripheralCycles = 16;
}
@ControllerInput about heating, heating::blockTemperature { unit = K; }
@AnalogPadInput about heating, heating::blockTemperature {
    padName = "PA0";
    millivoltsPerUnit = 10.0;
    offsetMillivolts = -2000.0;
}
```

See `examples/hotend/hotend.sysml` in the release package for the complete
model. To see the Run42 metadata in an editor, add the installation's
`run42-library` directory to its library paths. Models written for 0.2 need the
changes in [Upgrade to 0.3](upgrade-0.3.md).

At each control tick the firmware reads its sensors as the plant is at that instant, and its outputs drive the
plant for the rest of the tick, as on a board whose handler samples and writes at the tick. Since 0.3.1 the
firmware's clock and the plant's agree; in 0.3.0 the firmware ran one tick behind, so results of firmware cases
differ slightly between the two.

The same cases also run with the controller written in Cadlo instead of firmware; see
[Controllers in Cadlo](cadlo-controllers.md).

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
