# Upgrade to 0.3

Run42 0.3 simulates plants with its own DiffSol solver. Rumoca still compiles
the Modelica. Firmware wiring uses the controller vocabulary of the Elan8 domain
library 0.12.1. Most models run unchanged; this page lists what to change.

## Physical backend

Run42 compiles each plant once, caches the compiled assembly, and simulates it
natively. The shipped examples, and the reference plants used to qualify this
release, match the 0.2 Rumoca simulation within the documented tolerances.

Structured Modelica array and loop equations are not supported natively yet,
for example in MSL `Polyphase` and `Translational.Sources.Move`. Such a model
fails with a diagnostic that names the construct. Run it with Rumoca's
simulation:

```sh
run42 run model --root MySystem --t-end 5s --physical-backend rumoca --out result
```

Rumoca simulation is deprecated. It remains available during the 0.3 series,
and each command that uses it prints one warning. You can also select it for a
scenario with `@Run42Simulation::PhysicalBackend` or in an execution file with
`"physical_backend": "rumoca"`; see the [CLI reference](cli.md#environment).

## Firmware wiring in the model

Models that carry their firmware wiring in SysML (since 0.2.1) need three
changes:

1. Move `samplePeriod` and the verification case from `@LabWiredFirmware` to a
   new `@SampledController` on the same scenario and controller state.
   `@LabWiredFirmware` now annotates only the scenario and the state.
2. Move each signal's unit from its LabWired mapping to a matching
   `@ControllerInput` (for `@AnalogPadInput`) or `@ControllerOutput` (for
   `@FloatSymbolOutput` and `@RegisterOutput`) on the same scenario and
   feature. Declare every mapped signal, with or without a unit.
3. Write units as references instead of strings: `"K"` becomes `K`, `"rad/s"`
   becomes `rad / s` and `"N.m"` becomes `N * m`. A misspelt unit is now
   reported by name. `@PlantObservation` stays in `Run42Controller` and takes a
   unit reference too.

Before:

```sysml
@LabWiredFirmware about heating, Controller::logic, temperatureTest {
    imagePath = "nominal.elf";
    boardPath = "board.yaml";
    samplePeriod = 0.05 [s];
    peripheralCycles = 16;
}
@AnalogPadInput about heating, heating::blockTemperature {
    padName = "PA0";
    unit = "K";
    millivoltsPerUnit = 10.0;
    offsetMillivolts = -2000.0;
}
```

After:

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

A case still written in the 0.2 form is recorded as not run, or fails with a
diagnostic when you select its scenario. It is never run without its firmware.

Digital pins can now be wired in the model as well, with `@DigitalPinInput`
and `@DigitalPinOutput`; see [examples](examples.md#firmware-wiring-in-the-model).
Execution files keep working unchanged.

## Editors and reports

Use Spec42 and Doc42 versions that bundle the Elan8 domain library 0.12.1, so
the controller vocabulary resolves in the editor and in documents.

## Physical IR files

`run42 ir` uses one physical IR schema for standalone and coupled runs.
Re-import IR v1 files from their Rumoca export.
