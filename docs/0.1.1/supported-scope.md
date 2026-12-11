# Supported scope

This statement describes what Run42 0.1.1 implements. It is not a claim of
general SysML simulation or complete Modelica support. Read each run's recorded
settings, initialization and approximation details.

| Area | Implemented scope |
| --- | --- |
| Physical simulation | Scalar assemblies of explicitly bound Modelica components; authored scalar parameters and constant Real inputs |
| Component libraries | The Elan8 domain library 0.10.0, whose electrical, translational, rotational and drivetrain parts are bound to the Modelica Standard Library 4.1.0 or the Elan8 Modelica package; your own Modelica classes as an advanced path |
| Behaviour | SysML state machines with one level of states |
| Firmware in the loop | WebAssembly firmware through an execution file, with fuel and memory limits; deprecated, see below. Cortex-M firmware (ELF) on LabWired's model of the microcontroller is a preview: it needs a separately installed host from [run42-extensions](https://github.com/elan8/run42-extensions). LabWired is the only supported emulator; the Renode backend is no longer supported |
| Coupling | Sampled coupling at discrete events and requested observations; no continuous crossing-time error bound |
| Verification (beta) | Authored assertions evaluated on executed observations; one execution file per coupled case; physical stimuli can wait and assertions read final-time values |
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
- No continuous zero-crossing detection or plant-triggered firmware callbacks.
  A guard on a plant value is evaluated at coordination boundaries, so a
  threshold transition can occur after the continuous crossing; give the state a
  periodic `accept after` to sample it.
- No array or non-scalar SysML occurrences, array or non-Real Modelica inputs,
  or general FMI integration.
- Physical verification stimuli only wait. Assertions are checked at the end
  time; quantity comparisons currently need the Modelica variable's unit spelling.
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

## Deprecated

- **WebAssembly firmware.** It keeps working in 0.1.x but gets no new features and
  will be removed. Controller code moves to two paths: firmware run on an emulated
  microcontroller, and a planned way to prototype controllers without installing a
  compiler.
- **The Renode firmware backend.** An execution file that selects `renode` still
  starts, with a warning. Use LabWired, the default.
