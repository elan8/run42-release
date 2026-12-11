# Run42 user guide

Run42 executes SysML v2 behaviour and simulates assemblies of scalar Modelica
components. `run42 run` writes a trajectory and a reproducible run record;
`run42 verify` evaluates authored assertions against executed observations.

This guide is for **Run42 0.1.1**, a patch release of the first release, for Linux x64 and
Windows x64. Read the [supported scope](supported-scope.md) before interpreting
results. `run42 verify` is a beta command: its limits are listed there too.

- [Installation](installation.md): unpack a complete platform package.
- [Your first simulation](getting-started.md): run a SysML-only RC circuit.
- [Examples](examples.md): electrical, mechanical and firmware-in-the-loop models.
- [Authentication](authentication.md): accounts, API tokens and offline use.
- [Command reference](cli.md): `run`, `verify` and account commands.
- [Results and verification](results.md): trajectories, evidence and verdicts.
- [Troubleshooting](troubleshooting.md): read diagnostics and fix common model mistakes.

A package contains Rumoca 0.11.1, which Run42 runs as a separate process, the
Modelica Standard Library 4.1.0, the SysML v2 standard library and the Elan8
domain library 0.10.0. Keeping the package intact supplies all of them without a
separate checkout. Writing Modelica is an advanced extension path for a component
type absent from the supplied libraries.
