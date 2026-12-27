# Third-party components

The MIT licence in `LICENSE` covers the Unroll code. These parts keep their own licences, and each licence text sits
next to the files it covers:

| Path | Component | Licence | Licence text |
|---|---|---|---|
| `tap_app/public/fonts/Geist-*.woff2` | [Geist](https://github.com/vercel/geist-font) 1.800, latin and latin-ext subsets | SIL Open Font License 1.1 | `tap_app/public/fonts/OFL.txt` |

The Python package (`pip install -e .`) contains none of these: its wheel holds only the `unroll/` code and `LICENSE`.

## Where the copies come from

- **Geist.** The font files name themselves "Copyright 2024 The Geist Project Authors
  (https://github.com/vercel/geist-font)", version 1.800. `OFL.txt` is the licence file published with that build in
  Google Fonts ([ofl/geist/OFL.txt](https://github.com/google/fonts/blob/main/ofl/geist/OFL.txt)), which carries the
  same copyright line. The Geist repository's own
  [LICENSE.txt](https://github.com/vercel/geist-font/blob/main/LICENSE.txt) is the same licence with the line
  "Copyright (c) 2023 Vercel, in collaboration with basement.studio".
