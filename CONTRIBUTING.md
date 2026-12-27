# Contributing

## Propose a liar

Open an issue with the "New liar" template. A good case has four parts:

1. A bug of one or two lines that people really make.
2. A picture that looks right.
3. One number that theory knows: a conserved quantity, an exact solution or a scaling law.
4. A source for that number.

## Send code

A Python case needs `cases/case_N_name.py`, the repaired file in `solutions/` and an instrument in `check.py`. The tests require that the case misses theory by more than twice the tolerance and that the solution passes for three random seeds.

```bash
pip install -e ".[dev]"
ruff check .
pytest -q
node --test tests_web/*.test.mjs
```

Please do not send the solution to an existing case as a pull request: the files in `cases/` are wrong on purpose.
