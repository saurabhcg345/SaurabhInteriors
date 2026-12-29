# Saurabh Interiors V1.0

A static interior design studio demonstration set in Ravet, Pune. All projects, services, prices and testimonials are fictional. No real appointments, transactions or enquiries are processed.

![Chrome desktop homepage at 1440 pixels](docs/home.png)

[View the 375 px mobile capture](docs/mobile.png) · [QA report](AUDIT.md) · [Asset inventory](IMAGE_CREDITS.md)

## Run locally

From D:\work\SaurabhInteriors run

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Visit [the homepage](http://127.0.0.1:8000/). Stop with Ctrl+C. A static HTTP origin is required for ES modules and JSON fetch. Opening the HTML through file URLs will fail. No build, server-side application, paid service or runtime dependency is required.

## Architecture

Twelve HTML5 documents share CSS and vanilla JavaScript modules. Each page navigation loads a new document.

|Document|Purpose|
|---|---|
|index.html|Hero carousel, room collections, featured briefs, process and testimonials|
|about.html|Studio philosophy and approach|
|services.html|Ten services with deliverables and consultation links|
|portfolio.html|Search, category, style, location, budget, sorting and nine designs per page|
|living-rooms.html, bedrooms.html, kitchens.html, offices.html|Room catalogues and conceptual before/after controls|
|project.html?id=SI001|Detail view with keyboard gallery, finishes, related briefs and enquiry link|
|favourites.html|LocalStorage collection with tab synchronization and confirmed clearing|
|cost-estimator.html|Itemized allowance, contingency, print/PDF and consultation handoff|
|contact.html|Validated email draft with an India-local minimum date|

- assets/js/config.js holds brand information, room names and illustrative INR rates. Update the demonstration address only after verifying a real recipient and reviewing privacy requirements.
- assets/js/main.js provides shared navigation, footer, collections, comparison, filtering and project interactions. Filter state is encoded in the URL. For example, open portfolio.html?location=Ravet&sort=Budget.
- assets/js/forms.js calculates estimates and builds drafts. Package multipliers apply once to base area costs and selected room allowances. Optional finishes use total area once each. Custom allowance is added before 10% contingency. Property type is descriptive. See Rates and assumptions for values. Estimates are unverified and non-binding.
- assets/data/projects.json stores SI001–SI060, with 15 entries per category, ten Pune/PCMC locations and eight styles. Each includes area, duration in weeks, INR budget, narrative, palette, materials, features, featured status and local gallery filenames. Images recur across concepts.
- assets/css/style.css contains responsive, reduced-motion and print rules. assets/images contains all runtime images.

## Testing

Run the consolidated suite from the project root.

```powershell
python tests/test_website.py
```

Python 3.10+ runs static checks. For a fresh QA environment install the optional local tools below. Node enables syntax checks. Playwright uses installed Chrome and Edge and checks for additional managed browsers.

```powershell
python -m pip install playwright --target .qa
npm.cmd install --prefix .qa --no-audit --no-fund --ignore-scripts axe-core
```

The suite starts a temporary loopback server under /SaurabhInteriors/, runs browser checks with isolated profiles, prints results and exits nonzero on failures. Review skipped dependencies separately. The draft test intercepts the email link before an application can open. Local QA files are ignored.

## GitHub Pages after approval

1. Review the site and confirm approval for publication. Prepare a repository named SaurabhInteriors.
2. Include the twelve HTML files, assets, tests, documentation and .gitignore at the repository root. Exclude .qa, private files and local logs.
3. After publication is authorized, push the reviewed files and select the publishing branch and root folder in Settings → Pages.
4. Check the repository subpath /SaurabhInteriors/ and a project deep link. Confirm images, filters, printing and draft behaviour on the hosted origin. No custom domain or build action is needed.

## Limits

The site needs JavaScript, modern browser features and HTTP. Favourites belong to the current browser and origin. With storage blocked, changes may only persist for the current page. The demonstration recipient studio@example.invalid cannot receive mail. Use sample data only. Opening drafts requires a configured mail application. Contact data enters that application when the visitor chooses to prepare the draft. Estimate links include property type, package, area and total. Free-text customization notes stay on the estimate page. Browser print output and email link length limits vary. Generated visuals are illustrative and may differ from specifications. Automated tests do not establish full accessibility or production performance.

## Release and privacy checks

The public site needs only the twelve top-level HTML documents and the assets directory. Keep local dependencies, environment files and generated logs out of the published tree. The documentation and synthetic tests can stay in the repository. Check the actual publishing source before release because ignore rules cannot remove previously tracked files. The local development server serves the workspace directory, so bind it to loopback only.

The consolidated runner uses an exact, case-sensitive file list under /SaurabhInteriors/ and serves its test-only axe script there. It checks request methods and paths, compares the runtime inventory, and looks for contact data in browser state and outgoing requests during draft generation. The suite intercepts the draft before mail handoff. No real addresses or phone numbers are required.

Each page sets a no-referrer policy, limits scripts and resources to the same origin and blocks native form posts and GET submissions. Inline style declarations support the palette and interactive comparisons. Keep the JSON and JavaScript configuration under editorial control. The demo asks the browser to disable form autocomplete. Browser history can still include portfolio searches and shared estimate parameters. Use fictional inputs and avoid sensitive details. LocalStorage is shared by pages on the same origin, including sibling project sites. Do not store private data in favourites.
