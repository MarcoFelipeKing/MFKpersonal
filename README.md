# MFKpersonal

Source for [marcofelipeking.com](https://marcofelipeking.com): a static, single-page site (no build step).

| Path | What it is |
|---|---|
| `index.html` | Page content: hero, about, roles, research, people, contact |
| `style.css` | All styles; colour tokens at the top (light and dark themes) |
| `js/main.js` | Theme toggle, mobile menu, publication rendering, figure viewer, click-to-load videos |
| `data/publications.json` | The publication list shown on the page |
| `images/publications/` | One figure per publication (`<id>.webp`) |
| `images/opt/` | Web-sized copies of photos and logos actually used by the page |

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from disk will not load publications, because browsers block `fetch` from `file://`.

## Adding a publication

1. Add an entry at the top of `publications` in `data/publications.json`. Fields:
   - `id` (e.g. `smith-2027-topic`; also used as the BibTeX key and page anchor `#pub-<id>`)
   - `title`, `authors` (`[{ "name": "King, M-F.", "self": true }, ...]`), `year`, `journal`, `volume`, `issue`, `pages`, `doi` (no `https://doi.org/` prefix)
   - `abstract`, plus `abstractLabel` set to `"Summary"` if the text is not the published abstract
   - Optional: `pdf` (accepted manuscript), `preprint`, `badge` (`"New"` gets the highlight style), `citations`, `openAccess`, `featured`, `tags`
   - `image`, `imageAlt` (describe what the figure shows), `imageCredit` (e.g. `Fig. 2, Smith et al. (2027) · CC BY 4.0`)
2. Save one representative figure as `images/publications/<id>.webp`, about 960 px wide. Elsevier figures are at `https://ars.els-cdn.com/content/image/1-s2.0-<PII>-gr<N>_lrg.jpg`.
3. Update `lastUpdated` at the top of the JSON file, and move the `"New"` badge from the previous paper.
4. Check the DOI resolves: `curl -sI https://doi.org/<doi> | head -1`. Note that the ScienceDirect PII is not the article number.

Only use figures from open-access (CC BY) papers freely. For closed-access papers, check the publisher's author-reuse terms first.
