# KRM Greater Noida Robotics Portfolio

A responsive, searchable portfolio of the eleven projects in the KRM Greater Noida robotics portfolio PDF. Project pages retain their original overview, working principle, learning objectives, applications, skills, source-page references and project-specific notes.

## Live website

<https://navjotkumar0162002-hue.github.io/krm-greater-noida-robotics/>

Each project card and detail page includes a download link for its individual QR-code PDF. The portfolio-wide QR is available from the home page.

## Preview locally

From this directory, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The site loads `projects.json`, so use a local web server rather than opening `index.html` directly.

## Project QR-code PDFs

After the site has a public HTTPS URL, generate one print-ready QR-code PDF for each project and a portfolio-wide QR PDF:

```sh
swift tools/generate_qr_pdfs.swift --site-url https://OWNER.github.io/REPOSITORY/
```

The command writes 12 PDFs into `qr-pdfs/`. Each project QR code opens that project's own detail page; the portfolio QR opens the home page. Use the final published site URL so printed codes remain valid.
For a test run or a different destination, add `--output-dir /path/to/folder`.

## Publish with GitHub Pages

Publish the contents of this directory on the repository's default branch, then in the repository open **Settings → Pages**, select **Deploy from a branch**, choose the default branch and `/ (root)`, and save. GitHub Pages will provide the public URL to use with the QR-code generator above.

All portfolio text and project photographs are adapted from the supplied KRM Greater Noida PDF. The source PDF itself is not copied into this project.
