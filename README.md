# Dev Krishna · Engineering portfolio

[Visit the site](https://devkrishna1.github.io/) · [Try the release planner](https://devkrishna1.github.io/#work)

Select changed files to see which services need testing and deployment. The data API and import worker share validation code, while the report service is independent. Documentation changes alone require no deployment.

The [release planner](js/lab.js) evaluates a fixed dependency map in the browser. It does not contact a deployment service or persist selections.

Run `node scripts/build.mjs` to build the static site in `dist/`. The contact service is configured separately.
