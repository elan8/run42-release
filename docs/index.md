# Run your first SysML simulation

Simulate SysML v2 models and verify their requirements with **Run42 0.2.0**.
The package includes the solver and libraries for Linux x64 and Windows x64.
Choose the documentation version that matches your installation.

## Get started

1. [Install Run42](installation.md) for Windows or Linux.
2. [Create an API token and sign in](authentication.md) so Run42 can obtain a license.
3. [Run your first simulation](getting-started.md) from the included RC example.

## Work with your models

- [Examples](examples.md) covers physical, coupled and firmware-driven models.
- [Results and verification](results.md) explains trajectories, verdicts and sampling evidence.
- [Supported scope](supported-scope.md) lists the model features Run42 executes.

## Put it into your workflow

Use the [CLI reference](cli.md) to run simulations and export JUnit results from
verification. If a command fails, start with [troubleshooting](troubleshooting.md).

## Compatibility

| Component | Baseline |
| --- | --- |
| Run42 | 0.2.0 |
| Rumoca | 0.11.1, bundled as a separate executable |
| Modelica Standard Library | 4.1.0, bundled |
| SysML standard library | 2026-04, bundled |
| Elan8 domain library | 0.11.0, bundled |
| Authentication | API token (`ELAN8_TOKEN` or `run42 login`) |
| Platforms | Windows x64 and Linux x64 (glibc 2.35 or later) |

Models and results stay local. Internet access is required to obtain and refresh
licenses and to download the LabWired host on first use. The host can also be
[installed offline](cli.md#extensions-install).

## Upgrade from 0.1.1

Case assertions now apply at every recorded observation. Firmware runs use
LabWired. See the [upgrade guide](verification-0.2.md) for the `PassIf` pattern
and driver migration.
