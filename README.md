# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/upinhuy/fastest-nested-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/upinhuy/fastest-nested-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty **Fastest Nested JSON Flattener to Dotted CSV**
($2, top 3 share $1.00 / $0.60 / $0.40).

`main.ts` (plain JavaScript, Node.js 22, standard library only) reads a JSON
array of objects from `/input/<id>.in` and writes a deterministic CSV table to
`/output/<id>.out`:

- nested plain objects flattened to dotted keys (`a.b.c`); arrays kept as
  compact JSON strings; `null` / missing fields become empty cells;
- every unique column name sorted lexicographically (JavaScript default
  UTF-16 sort), input row order preserved;
- RFC 4180 quoting only where a field holds a comma, quote, LF or CR
  (quotes doubled inside), LF line ends including a trailing LF, no BOM.

Speed comes from doing as little as possible: one `JSON.parse`, one recursive
walk per row into flat name/value pairs, one sort, then one join per line —
no per-cell regex in the output pass, numbers printed with `String(v)`
(identical to `JSON.stringify` for finite numbers), and no extra modules.

Try make.fun with my referral: https://make.fun/r/hv9zk8y5

## License

MIT — see [LICENSE](LICENSE).
