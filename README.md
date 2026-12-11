# Run42

Run42 simulates SysML v2 models and checks authored verification cases against
their observed results. Component physics comes from Modelica libraries;
model execution and result files stay on your machine.

This public repository holds binary releases, examples and the
[user guide](https://elan8.github.io/run42-release/). Run42 is proprietary
software by [Elan8](https://www.elan8.com).

**Run42 0.2.0** is available for Linux x64 and Windows x64 in the
[v0.2.0 release](https://github.com/elan8/run42-release/releases/tag/v0.2.0).
Review the [supported scope](docs/supported-scope.md) and the
[upgrade guide](docs/verification-0.2.md) for the changes to verification and firmware.

Start with [installation](docs/installation.md) and
[your first simulation](docs/getting-started.md). The [examples](examples/README.md)
include electrical and mechanical models with analytic reference equations.
The release packages also include BLDC and hotend firmware examples.
`examples/domain-rc-circuit` uses only SysML parts from the Elan8 domain library
included in every Run42 package.

Run42 requires an Elan8 account with Run42 access, which the Solo subscription
includes, for simulation and verification. Use `run42 login` with an API token;
see [authentication](docs/authentication.md). Help and version reporting require
no token.
