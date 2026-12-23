# Upgrade to 0.4

Models written for 0.3 run unchanged. Run42 0.4 adds [controllers in Cadlo](cadlo-controllers.md) and changes how
the native solver treats algebraic variables.

## What can change in your results

The native solver now integrates the continuous states alone and solves the algebraic variables inside each
right-hand-side evaluation. In 0.3 the algebraic variables were integrated with the states, and error control on
them made some stiff models fail to finish. Results of models with algebraic variables can differ from 0.3
within the solver tolerances, and a stiff switching model can take longer: the Modelica Standard Library's
`ComplementarySwitchesThermal` over 20 ms takes 0.8 s where it took 0.2 s. A model that did not finish in 0.3,
such as a stepper motor with a chopper, now does.

## What is new

- Cadlo controllers: `@CadloController`, `@CadloInput` and `@CadloOutput`, the bundled `engines/cadlo`, the
  `RUN42_CADLO` variable and the `cadlo-modelica` backend in run records.
- Modelica `sample()` clocks and discrete deadlines run on the native backend.
- A plant parameter that has no value says why, and an incompatible unit says how to fix it.
