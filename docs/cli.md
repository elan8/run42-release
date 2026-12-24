# Command reference

## run

```sh
run42 run MODEL [LIBRARY ...] (--scenario NAME | --root QUALIFIED_PART --t-end DURATION) [OPTIONS]
```

Select a part definition and simulate its bound physical assembly. Additional
paths supply project libraries. The installed Elan8 domain library and the Run42
library (`run42-library`, with the `Run42Controller` metadata for firmware wiring)
are included automatically unless a supplied library already provides them.

| Option | Meaning | Default |
| --- | --- | --- |
| `--scenario` | Qualified or uniquely resolved `SimulationScenario` for the subject, timing, solver and inputs | None |
| `--root` | Qualified or uniquely resolved part-definition name | Scenario subject if selected, otherwise required |
| `--t-end` | End time, for example `5ms` or `3s` | Scenario stop time if selected, otherwise required |
| `--points` | Number of trajectory output points | 200 |
| `--input NAME=VALUE[UNIT]` | Explicit constant scalar input; repeatable | No invented input values |
| `--rtol` | Relative solver tolerance | 1e-6 |
| `--atol` | Absolute solver tolerance | 1e-6 |
| `--out` | Output stem for `.csv`, `.svg` (a plot of the first six signals) and `.run.json` | `run42-out` |
| `--stdlib` | Explicit SysML standard-library directory | Installed library, or `SPEC42_STDLIB_ROOT` |
| `--driver` | Execution file binding a SysML state machine or LabWired firmware to the plant | None |
| `--physical-backend` | `native` (Run42's DiffSol solver) or `rumoca` (deprecated Rumoca simulation). Since 0.3.0 | Scenario metadata, then execution file, then `native` |

```sh
run42 run examples/domain-rc-circuit --scenario DomainRc::charge --out rc
```

Explicit timing, solver tolerance and input options override the authored
values. Run42 reports conflicts and records the source of each setting in
`.run.json`. Authored time-series inputs are currently unsupported.

## verify

```sh
run42 verify MODEL [LIBRARY ...] [--case NAME] [--scenario NAME] [--driver FILE ...] [--out FILE] [--trace-dir DIRECTORY] [--junit FILE]
```

**Beta.** Run authored test cases and evaluate their assertions. The output
defaults to `verdicts.json`.

| Option | Meaning | Default |
| --- | --- | --- |
| `--case` | Qualified name of the one test case to run; the others are not run or reported. Since 0.2.1 | All test cases |
| `--physical-backend` | `native` or `rumoca` for every case in the run. Since 0.3.0 | Scenario metadata, then execution file, then `native` |
| `--driver` | Execution file for one case with its plant, bindings and optional LabWired firmware. Repeat it once per case | None |
| `--scenario` | `SimulationScenario` for the physical cases, including coupled cases. When the scenario carries `@SampledController` and `@LabWiredFirmware` wiring, it also supplies the firmware execution | None |
| `--out` | Where the verdict records are written | `verdicts.json` |
| `--junit` | Write the verdicts to a JUnit XML file as well | None |
| `--trace-dir` | Directory for each case's recorded signals (`<case>.csv`), the inspect plot (`<case>.svg`) and the report plot (`<case>.report.svg`) | None |
| `--trace-points` | Override the output grid for an uncoupled physical case | Scenario output interval if selected, otherwise 200 points |
| `--trace-signal` | Extra plant variable to record, such as `plant.w`; repeatable | None |
| `--stdlib` | Explicit SysML standard-library directory | Installed library |

Without `--driver`, every test case runs against its subject's SysML state
machine. A case whose subject is a physical assembly rather than a state machine
is composed and simulated for the sum of its `accept after` delays, using rtol
1e-9 and atol 1e-11; its stimulus can only wait.

A case coupled to a plant needs an execution file, which names the case, the
plant and how their values are bound. Give `--driver` once per such case to
verify them all in one run, with every verdict in one file:

```sh
run42 verify model --driver warms-up.json --driver holds.json --out verdicts.json
```

Since 0.2.1, a scenario can carry the firmware wiring in the model instead of an execution
file, as `examples/bldc` and `examples/hotend` do:

```sh
run42 verify examples/hotend --scenario Hotend::heating --out nominal.json
```

The verdict records SysML as the source of the execution configuration. Any
`--driver` replaces the authored wiring. With `--case`, an execution file or an
authored scenario must select that case; otherwise the command stops before
running anything.

A case whose firmware wiring is authored in the model is recorded as `not_run`
when no scenario or execution file selects it.

Once any `--driver` is given, a state-machine case that no execution file
selects is recorded as `not_run` instead of running without its plant, and the
command exits unsuccessfully until every case has run. Two execution files cannot
select the same case.

Read the output's verdicts as well as command errors. A case name never selects
a scenario or supplies a passing result. See [results](results.md).

## extensions install

Run42 downloads and verifies the pinned LabWired host on the first firmware
run on Linux or Windows x64. To install it ahead of time, run
`run42 extensions install`. For an offline install or repair, copy the
matching executable from the [extensions release](https://github.com/elan8/run42-extensions/releases)
to the offline machine and run `run42 extensions install --from <host-executable>`.

## Account and information commands

| Command | Purpose |
| --- | --- |
| `run42 login` | Prompt for an API token and obtain access |
| `run42 license` | Display license status without exposing credentials |
| `run42 logout` | Remove saved credentials and cached licenses |
| `run42 --version` | Report the application and compiled-in Rumoca version |
| `run42 --help`, `run42 run --help`, `run42 verify --help` | Display command help |

## Environment

| Variable | Purpose |
| --- | --- |
| `ELAN8_TOKEN` | API token for automation; overrides a saved login |
| `RUMOCA` | Another compatible Rumoca executable instead of the packaged one |
| `RUN42_CACHE_DIR` | Where Run42 caches Modelica class and assembly interfaces and, since 0.3.0, compiled assemblies. Defaults to `~/.cache/run42`, or `%LOCALAPPDATA%\run42` on Windows. Deleting it is always safe |
| `RUN42_JOBS` | Since 0.2.1: how many Modelica class lookups a first run makes at once. Each needs about 1.5 GB for a Modelica Standard Library class. Defaults to at most four, fewer with fewer cores or, on Linux, less available memory. Since 0.3.0 the limit is shared by all `run42` processes using the same cache directory |
| `RUN42_CADLO` | Since 0.4.0: another Cadlo 0.4.1 or later executable instead of the packaged `engines/cadlo`. `PATH` is not searched |
| `RUN42_DATA_DIR` | Override the Run42 data directory for the installed LabWired host |
| `RUN42_ELF_HOST` | Select a local LabWired host executable |

Run42 runs Rumoca as a separate process, with startup and reply timeouts, to
compile the Modelica. Since 0.3.0 Run42 simulates the compiled plant with its
own DiffSol solver. `--physical-backend rumoca` uses Rumoca's simulation
instead: it is deprecated, remains available during the 0.3 series, and prints
one warning per command. A scenario can also choose the backend with
`@Run42Simulation::PhysicalBackend about scenarioName { backend = "rumoca"; }`
from the Run42 library, and an execution file with `"physical_backend"`. The
command-line option wins over the scenario, and the scenario over the file.
The run record, rather than `--version`, identifies the engine a particular
simulation actually used.
