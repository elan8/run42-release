# Controllers in Cadlo

[Cadlo](https://github.com/cadlo-lang/cadlo) is an open-source language for the logic of embedded controllers.
Run42 0.4 can run a controller written in Cadlo beside your plant, against the same verification case you use for
firmware. The algorithm is checked before it exists as firmware, and one model can hold both levels.

Run42 packages include the Cadlo executable (`engines/cadlo`, Cadlo 0.4.1). Run42 starts it as a separate
process and owns the clock: at every period it gives the block the plant's values at that instant, steps it, and
drives the plant with the block's outputs over that period. The controller is ideal. It has no sampling
quantisation, PWM timer or computation time, so the difference between a Cadlo run and a firmware run is what the
firmware adds.

## Run the examples

```sh
run42 verify examples/hotend --scenario Hotend::heatingCadlo --out hotend-cadlo.json
run42 verify examples/bldc --scenario BldcDrive::fieldOrientedCadlo --out foc-cadlo.json --trace-dir foc-cadlo
run42 verify examples/bldc --scenario BldcDrive::blockCommutationCadlo --out block-cadlo.json
```

The hotend's Cadlo controller is `examples/hotend/hotend.cadlo`; the brushless motor's two controllers are in
`examples/bldc/drive.cadlo`. They are the algorithms of the firmware in the same examples. The verdict record
names the level (`prototype`), the Cadlo version and block, and the hashes of the executable and the sources.

For the brushless motor the levels compare as follows. Field-oriented control shows 0.32 % torque ripple ideally
and 4.28 % on firmware, against a 5 % requirement. Six-step commutation fails the requirement at both levels
(7.95 % and 10.47 %), so that ripple belongs to the algorithm, not to the firmware. `examples/bldc/README.md`
explains the differences, and `examples/bldc/reference.py` is a separate implementation of the plant and both
controllers that reproduces the Cadlo results.

## Map a Cadlo block in the model

The mapping sits beside the scenario's other controller metadata. `@CadloController` names the Cadlo source and
the exported block, which is required when the source exports more than one. `@CadloInput` and `@CadloOutput`
connect a signal of the controller interface to a port of the block by the port's name.

```sysml
@SampledController about heatingCadlo, Controller::logic, temperatureTest { samplePeriod = 0.05 [s]; }
@CadloController about heatingCadlo, Controller::logic {
    sourcePath = "hotend.cadlo";
    block = "hotend_controller";
}
@ControllerInput about heatingCadlo, heatingCadlo::blockTemperature { unit = K; }
@CadloInput about heatingCadlo, heatingCadlo::blockTemperature { portName = "temperature"; }
@ControllerOutput about heatingCadlo, Controller::logic::heaterPower { unit = W; }
@CadloOutput about heatingCadlo, Controller::logic::heaterPower { portName = "power"; }
```

An input arrives in the unit of its `@ControllerInput`. `wrap` on `@CadloInput` first reduces the value modulo
that number, for an angle that a sensor reports within one turn.

Before the run, Run42 checks the block against the model: an input the block needs that nothing maps, a mapped
port the block does not have, a unit that differs and a period that differs are refused with a message that names
them. A controller that cannot start, ends, does not answer in time, answers invalidly or refuses a step ends the
run with an error that carries Cadlo's message.

## Write the controller

The source declares the block and exports it with its period:

```cadlo
block def HotendController {
    input temperature: F64 [K]
    output power: F64 [W] = 0.0 [W]

    initial state Heating {
        entry { power = 80.0 [W] }
        if temperature >= 483.45 [K] -> Holding
    }

    state Holding {
        entry { power = 0.0 [W] }
        if temperature <= 482.85 [K] -> Heating
    }
}

export block hotend_controller: HotendController every 50 ms
```

The language, the standard library and the controller protocol are documented in the
[Cadlo repository](https://github.com/cadlo-lang/cadlo). `cadlo test` runs a block's own tests without Run42.

## Which Cadlo

Run42 uses the Cadlo executable in `engines/cadlo`, or the one `RUN42_CADLO` names. It does not search `PATH`.
Run42 needs Cadlo 0.4.1 or later and refuses an older one with its version.

## Limits

- Ports carry numbers and booleans: a flag input is true when the plant value is not zero, and a flag output writes a
  Boolean attribute as `true` or `false` and a numeric attribute as 1 or 0. A block with an enum port cannot be mapped yet.
- Sensor models are not applied to Cadlo inputs.
- The run record's source fingerprint covers the `.cadlo` files beside the source, not its exact imports.
