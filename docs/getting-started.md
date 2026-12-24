# Your first simulation

After [installation](installation.md), open a terminal in the unpacked Run42
directory. The commands below assume `run42` is on PATH. Otherwise use
`./run42` on Linux or `./run42.exe` in Windows PowerShell.

```sh
run42 --version
run42 login
run42 run examples/domain-rc-circuit --scenario DomainRc::charge --out rc
```

Paste an Elan8 API token when prompted. Your account needs Run42 access.

The [RC model](../examples/domain-rc-circuit/rc-circuit.sysml) is entirely SysML.
It imports the supplied Elan8 electronics parts: a 5 V voltage source, a
10 kΩ resistor, a 100 µF capacitor and ground. The library binds their physics
to Modelica; you do not write or download a matching Modelica model.

The scenario supplies the circuit, stop time and output interval. The command
writes `rc.csv`, `rc.run.json` and `rc.svg`. Open `rc.svg` to see the first six
signals plotted over time; the CSV has all of them, so plot `capacitor.v` against `t`
there for the voltage on its own. For these component values, the analytic reference is
`v(t) = 5 (1 - exp(-t / 1 s)) V`, about 4.966 V at 5 s. That is the reference
equation, not a substitute for executing the simulation. Numerical results
depend on the recorded solver settings; the default run uses rtol and atol 1e-6.

The run record identifies inputs, model and library fingerprints, engine,
tolerances, initial inputs, omitted connections and the Modelica parameters
left at their class defaults. Keep it with the CSV. See [results](results.md)
before relying on a trajectory.

The first run of a model built from library parts takes longer, because Run42
compiles the Modelica classes with Rumoca. It caches the class interfaces and
the compiled assembly, so a rerun of an unchanged model compiles nothing and says that it loaded the
plant from the cache.

If the model has a mistake, Run42 first prints the problems it found in your
files, with file, line and column, then says what to change. See
[troubleshooting](troubleshooting.md).

For an authored verification example:

```sh
run42 verify examples/electrical --out rc-verdicts.json
```

This example includes its own Modelica classes and checks that the
capacitor reaches at least 4.9 V after 5 s. See [examples](examples.md) for the
distinction and [supported scope](supported-scope.md) for current limits.
