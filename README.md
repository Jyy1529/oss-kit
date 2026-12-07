# oss-kit

A small static web app that helps you start or tidy an open-source repository. It runs entirely in the browser: no account, no server-side app, and no API key.

## What you can do

- **License.** Choose MIT, Apache-2.0, or GPL-3.0, type a year and a copyright holder, then copy or download a complete `LICENSE` file.
- **README.** Fill in a project name, description, features, and install/run commands. Copy the markdown, or download `README.md`.
- **Checklist.** Tick README, LICENSE, CONTRIBUTING, CODE_OF_CONDUCT, and `.gitignore`. Each row has a short note on why that file matters. Ticks stay in this browser only.

The texts in `licenses/` are the official MIT, Apache-2.0, and GPL-3.0 texts from the [SPDX License List](https://spdx.org/licenses/). The app fills in the copyright notice you type. For GPL-3.0, that notice is placed above the license and the license text itself is not changed.

## Run it locally

Open `index.html` in a browser.

Or, from this folder, start a one-line static server:

```bash
python3 -m http.server 8080
```

Then visit [http://localhost:8080](http://localhost:8080).

There is no install step. Nothing you type is sent anywhere.

## Tests

The license and README helpers have a few tests. Node.js 18 or newer is enough; there are no packages to install.

```bash
node --test tests/*.test.js
```

## License

MIT. See [LICENSE](LICENSE).

The page uses [Fraunces](https://github.com/undercasetype/Fraunces) (The Fraunces Project Authors) and [Source Sans 3](https://github.com/adobe-fonts/source-sans) (Adobe), both under the SIL Open Font License. The license texts are in `fonts/`.

Built during MLH Global Hack Week: Open Source Week.
