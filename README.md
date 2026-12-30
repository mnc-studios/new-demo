# MNC Studios website (demo)

Static site in English and Spanish. No framework and no install needed: open `site/index.html`.

- `site/`: the finished website. Spanish pages are in `site/es/`.
- `site-src/build.py`: page text and structure. `site-src/es.py`: Spanish translations.
- `site/assets/`: styles, behaviour and the animated pictures, edited by hand.

To change text, edit `build.py` and `es.py`, then run `python3 site-src/build.py`.

This is a demo: the contact form does not send messages yet.

The `gh-pages` branch holds only the contents of `site/` and serves the live demo.
