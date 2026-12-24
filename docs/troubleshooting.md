# Troubleshooting

Before composing a model, Run42 prints the errors and warnings it finds in your
files, as `file:line:column: severity: message`, the same diagnostics the Spec42
editor shows. Read those lines first: the error that follows usually names their
consequence.

| Symptom | What to check |
| --- | --- |
| Command is not found | Add the unpacked directory to PATH, or run the executable by its full path. In PowerShell use `./run42.exe`. |
| No API token or product access | Run `run42 login`, then `run42 license`. Confirm the account has Run42 access. `ELAN8_TOKEN` overrides saved login. |
| `Import target 'Elan8::…' does not resolve`, and parts do not resolve | The domain library is missing. Restore the complete archive: keep `sysml-stdlib/`, `domain-library/`, `modelica/` and `engines/` beside the executable. |
| `a connection end … does not resolve` | A part or port name in a `connect` is misspelt; the warning above gives its line. |
| `… is a plain number, but the Modelica class needs a quantity in …` | Write the value with a unit, such as `100 [micro * F]`. |
| `… has no value Run42 can use` | The value's expression does not evaluate, usually because a unit or name does not resolve; the warning above names it. SysML writes `[milli * s]`, not `[ms]`. Inside a part with its own feature named like a unit, such as a mass's `m`, write `[SI::m]`. |
| `warning: … has no value; the Modelica class default … applies` | The part declares the attribute but the model leaves it empty. Give it a value. |
| `state … contains the nested state …` | Nested states are not supported yet; flatten them into one level of states. |
| `unresolved: no element named …` followed by `This workspace defines the scenarios: …` | The scenario name is misspelt or missing. Use one of the listed scenarios; `Did you mean …?` names the closest. Abstract base scenarios are not listed. |
| `warning: … is not connected to anything; if the part is meant to be wired in, a connect is missing.` | A Modelica connector that no `connect` reaches. Add the `connect`, or the model describes a different system than you meant. The run record keeps these as `unconnected_connectors`. |
| A case is `not_run` | Pass that case's execution file with another `--driver`. |
| Names become ambiguous | Do not add a second copy of the domain library. Supply extra paths only for project libraries the model needs. |
| Unbound or missing Modelica input | Supply a compatible `--input` or an explicit driver binding. A synthesized zero is not an authored default. |
| A case returns error | Read its diagnostic and evidence. Unsupported execution and missing observations are not failed assertions or successful verification. |
| Engine fails or initialization is inconsistent | Retain the diagnostic, run settings and model. Do not loosen tolerances or invent starts just to obtain a plausible result. |
| The engine is missing | Restore `engines/` from the archive. `RUMOCA`, when set, must name a compatible Rumoca 0.11.1 executable. |
| The first run is slow | Run42 compiles each Modelica class and the assembly on first use and caches them; later runs of an unchanged model compile nothing. |
| `native physical IR: unsupported Rumoca DAE features: structured array or loop equations` | The native solver does not support structured Modelica array and loop equations yet, for example in MSL `Polyphase` or `Translational.Sources.Move`. Run the model with `--physical-backend rumoca`. |

When reporting a problem, include `run42 --version`, the command and settings,
the diagnostic text and a minimal model you can share. Remove tokens and
sensitive model data. Review the [supported scope](supported-scope.md) first.
