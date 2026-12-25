# Pandey Adhya | Data Analytics Portfolio

A static, GitHub Pages-ready portfolio built with HTML, CSS and JavaScript. The site uses locally hosted Space Grotesk, Inter and JetBrains Mono fonts. The hero canvas responds to scroll and pointer movement, with a pause control and reduced-motion support.

## Run locally

From the repository root:

~~~sh
python -m http.server 8000
~~~

Open http://localhost:8000. Use a web server for the local FAQ and SQLite WebAssembly files. No API keys or build step are required.

## What is included

- Responsive hero, project cards, skills, journey and contact sections
- A Data Lab with synthetic datasets, before/after cleaning, three real SQLite queries and chart updates
- A keyboard-accessible command palette using Ctrl+K or Command+K
- A local FAQ in faq.json
- A profile-based PDF resume and an Open Graph preview image
- Reproducible Python, Pandas, NumPy, Matplotlib and SQL examples in examples/

SQLite and its WebAssembly module load only when a visitor runs a query. Fonts and dependencies are served locally. Third-party licenses are in assets/.

## Verify

~~~sh
node --check app.js
node --check lab-core.js
node tests/lab.test.cjs
python tests/structure.py
~~~

The SQL tests execute every preset against all three cleaned sample datasets. The structure check validates local references, anchors, FAQ data and responsive breakpoint definitions. Browser-based viewport and Lighthouse checks still need to be run in a browser.

To regenerate the sample chart, install pandas, numpy and matplotlib, then run:

~~~sh
python examples/data_workflow.py
~~~

## Add your verified details

The portfolio deliberately marks two case studies as pending. Replace those cards with the actual problem, dataset source, method, chart or dashboard, insight, business impact and repository URL. Add a verified Power BI dashboard link to the visualization skills card when available.

Add a public contact email in index.html and faq.json. Replace assets/Pandey-Adhya-Resume.pdf with your final resume when you have one. The current PDF is a short profile-based draft using the supplied role, education and tools. Add verified certifications to the journey timeline when available.

## GitHub Pages

Commit the repository contents to the main branch. In GitHub Settings → Pages, select Deploy from a branch, then main and / (root). GitHub Pages serves the site directly from the repository. All local links are relative so the site works under /portfolio/.
