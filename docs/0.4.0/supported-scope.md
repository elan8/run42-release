# Supported scope

This statement describes what Run42 0.4 implements. It is not a claim of
general SysML simulation or complete Modelica support. Read each run's recorded
settings, initialization and approximation details.

| Area | Implemented scope |
| --- | --- |
| Physical simulation | Scalar assemblies of explicitly bound Modelica components, compiled by Rumoca and simulated by Run42's DiffSol BDF solver; authored scalar parameters and constant Real inputs. Initial equations, elementary and pure scalar functions, assertions, time events, state zero crossings and discrete updates with `pre()` |
| Component libraries | The Elan8 domain library 0.12.1, whose electrical, thermal, translational, rotational and drivetrain parts are bound to the Modelica Standard Library 4.1.0 or the Elan8 Modelica package; your own Modelica classes as an advanced path |
| Behaviour | SysML state machines with one level of states |
| Firmware in the loop | Cortex-M firmware (ELF) on LabWired's microcontroller models, wired in the model with the domain library's controller interface and `Run42Controller` metadata (analog pads, digital pins, firmware symbols and registers) or with an execution file. On Linux and Windows x64, Run42 installs its pinned LabWired host on first use |
| Controllers in Cadlo | A Cadlo block run beside the plant by the bundled Cadlo executable, mapped in the model with `@CadloController`, `@CadloInput` and `@CadloOutput`. Ideal: no sampling quantisation, timer or computation time. Ports carry numbers: no boolean or enum ports, and sensor models are not applied to Cadlo inputs |
| Coupling | Sampled coupling at discrete events and requested observations; no continuous crossing-time error bound |
| Verification (beta) | Authored assertions evaluated across recorded observations; one execution file per coupled case; physical stimuli can wait and return an explicit end-time verdict |
| Initial values | Authored component-state values (`:=`) become fixed Modelica starts with unit conversion; class initialization applies to other states |
| Evidence | CSV trajectories, JSON run records and per-case verdict records with model and engine provenance, including the parameters left at their class defaults |

The included RC and mass-spring-damper examples have analytic reference
equations, and every release package is checked against them on Linux and
Windows. Passing those examples does not establish that every class in the
Modelica Standard Library or every domain part is supported. Treat a component
not covered by a tested example as an advanced integration requiring its own
reference result. The two older starter models still include local `.mo`
classes; the domain RC model uses only supplied parts.

Current limits:

- Nested (composite) states are reported as unsupported, naming the states.
  Flatten them into one level of states.
- Modelica state events inside the plant are located by the solver, but there
  are no plant-triggered firmware callbacks. A SysML guard on a plant value is
  evaluated at coordination boundaries, so a threshold transition can occur
  after the continuous crossing; give the state a periodic `accept after` to
  sample it.
- The native solver does not support structured Modelica array and loop
  equations yet, such as those in MSL `Polyphase` and
  `Translational.Sources.Move`. Such models fail with a diagnostic; run them
  with `--physical-backend rumoca`, which is deprecated and remains available
  during the 0.3 series.
- No array or non-scalar SysML occurrences or general FMI integration. Fixed-size
  one-dimensional Real parameters, array connectors and element-wise rank-one Real
  inputs of Modelica classes can be bound.
- The `run42 ir` commands are experimental and outside this supported scope.
- Physical verification stimuli only wait. Quantity comparisons currently
  need the Modelica variable's unit spelling.
- Avoid connection-end part names `source` and `target`; those words refer to
  the connection's own ends inside a connection.
- Units resolve as SysML names. Inside a part that has its own feature named
  like a unit, such as a mass's `m`, write the qualified unit: `[SI::m]`.
  Supported SI prefixes and product/quotient powers convert explicitly; this is
  not a general unit-algebra engine.
- Variable starts that neither the model nor the class fixes are not listed
  individually in the run record.

Unsupported models, missing inputs and engine failures produce errors, not
plausible replacement trajectories or passing verdicts. Retain explicit
initialization assumptions and failed, inconclusive or not-run cases when
assessing evidence.
