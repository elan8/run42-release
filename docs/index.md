# Run your first SysML simulation

Simulate SysML v2 models and verify their requirements with **Run42 0.5.0**.
The package includes the solver and libraries for Linux x64 and Windows x64.
Choose the documentation version that matches your installation.

## Get started

1. [Install Run42](installation.md) for Windows or Linux.
2. [Create an API token and sign in](authentication.md) so Run42 can obtain a license.
3. [Run your first simulation](getting-started.md) from the included RC example.

## Work with your models

- [Examples](examples.md) covers physical, coupled and firmware-driven models.
- [Controllers in Cadlo](cadlo-controllers.md) runs a controller written in Cadlo beside the plant, before it exists as firmware.
- [Results and verification](results.md) explains trajectories, verdicts and sampling evidence.
- [Supported scope](supported-scope.md) lists the model features Run42 executes.

## Put it into your workflow

Use the [CLI reference](cli.md) to run simulations and export JUnit results from
verification. If a command fails, start with [troubleshooting](troubleshooting.md).

## Compatibility

| Component | Baseline |
| --- | --- |
| Run42 | 0.5.0 |
| Rumoca | 0.11.1, bundled as a separate executable that compiles Modelica |
| Cadlo | 0.4.1, bundled as a separate executable that runs Cadlo controllers |
| Modelica Standard Library | 4.1.0, bundled |
| SysML standard library | 2026-04, bundled |
| Elan8 domain library | 0.12.1, bundled |
| Authentication | API token (`ELAN8_TOKEN` or `run42 login`) |
| Platforms | Windows x64 and Linux x64 (glibc 2.35 or later) |

Models and results stay local. Internet access is required to obtain and refresh
licenses and to download the LabWired host on first use. The host can also be
[installed offline](cli.md#extensions-install).

## What is new in 0.5

- `run42 run` writes a plot beside its CSV (`<stem>.svg`), and verification writes a report plot that shows the limits
  the case checks and the first violation.
- A complete example to copy: [cart-pole](examples.md#cart-pole-an-unstable-plant-with-a-cadlo-controller), an
  unstable pendulum on a cart with a Cadlo controller and verification cases that must pass and must fail.
- Messages that say what to do: a missing or misspelt scenario lists the ones the workspace defines, and a Modelica
  connector that nothing connects is reported.
- Cadlo controllers can use boolean ports.
- A licence request that cannot reach Elan8 is retried once.

## Upgrade from 0.4

Models written for 0.4 run unchanged. The [0.4.0 guide](0.4.0/index.md) stays available.

## Upgrade from 0.3

Models written for 0.3 run unchanged. See [Upgrade to 0.4](upgrade-0.4.md) for the solver change and the new
[Cadlo controllers](cadlo-controllers.md). The [0.3.1 guide](0.3.1/index.md) stays available.

## Upgrade from 0.2

Run42 0.3 simulates plants with its own solver, and firmware wiring uses the
domain library's controller vocabulary. See [Upgrade to 0.3](upgrade-0.3.md).
Upgrading from 0.1.1? Read the [0.2 upgrade guide](verification-0.2.md) first.
The [0.2.1 guide](0.2.1/index.md) stays available.
