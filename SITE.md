# Shang Liu’s academic homepage

The English and Chinese pages are static and can be opened directly. Both include the same publications, citations and projects. The web pages use local fonts, images and scripts.

## Updating the content

Use Node.js 22 or later. Building the site requires no npm dependencies.

```sh
node scripts/build.mjs
node scripts/check.mjs
```

Edit `scripts/profile.mjs` for the bilingual biography, research highlights, honors, talk, education and experience. Edit `assets/data/content/publications-1.js` or `publications-2.js` to add a paper. Use a unique stable ID, the full title, authors in order and the best public links available. The zero-based `equal` array identifies authors explicitly credited with equal contributions. Keep an arXiv version and its published counterpart in the same entry. Separate journal and conference papers have distinct records.

The `selection` list in `scripts/library.mjs` controls the default view. Only papers and preprints marked `first` or `co-first` are eligible. The first expansion shows all such papers, and the next shows the full archive, including benchmarks and collaborations.

The build generates both HTML files and three SVG covers. The chip illustration is conceptual. Its lettering-free render and the original portrait are static assets. The cover diagrams are illustrative and do not report experimental measurements.

## Checking metrics

The Python scripts use the public Google Scholar profile and the all-time downloads field for an explicit list of six RTLCoder checkpoints. Each retains the last valid snapshot if a request fails or the response is incomplete. The displayed dates use Hong Kong time.

```sh
python -m pip install beautifulsoup4==4.12.3
python scripts/fetch_scholar.py
python scripts/fetch_models.py
node scripts/build.mjs
node scripts/check.mjs
```

The GitHub Actions example in `maintenance/scholar.yml.example` is inactive. It illustrates how to refresh snapshots on a daily schedule. This branch publishes the checked-in HTML files. New or renamed Google Scholar entries produce a warning for manual review. Check the title, contributors, and venue before adding a publication. A title change for the same paper can be recorded as `alternateTitle`.

## Exporting the website

Use an empty destination for a static release.

```sh
node scripts/build.mjs --out ../public-site
```

This copies the public site and license files only. The source files and refresh workflow belong in the source repository. A static export contains a snapshot and can be served as is.

## Primary references

- [Google Scholar](https://scholar.google.com/citations?user=ahEc590AAAAJ)
- [RTLCoder downloads](https://huggingface.co/api/models?author=ishorn5&expand%5B%5D=downloadsAllTime)
- [Lab publication list](https://zhiyaoxie.com/publications/)
- [SiliconBench project citation](https://siliconbench.github.io/)
- [IEEE LAD 2026 fellows and portrait](https://www.iclad.ai/lad26-fellows)
- [LAD 2024 nomination record](https://zhiyaoxie.github.io/files-record/record_RTLCoder.pdf)
- [HKUST ECE Future Leaders PG Seminar Series](https://calendar.hkust.edu.hk/events/department-electronic-computer-engineering-ece-future-leaders-pg-seminar-series-33)
