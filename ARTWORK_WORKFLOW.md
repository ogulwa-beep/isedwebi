# Artwork intake and provenance
Public repository: never upload buyer identities, private addresses, original evidence, children's information or confidential prices.
1. Assign a permanent ID; retain it through title changes. Capture front/back/signature/detail images and original files in restricted storage. Strip GPS/EXIF from public derivatives.
2. Record title, creator, completion date or documented uncertainty, medium/support, dimensions and units, edition, condition, signature, series, description, rights and reference-image permissions.
3. Record creation evidence and SHA-256 hashes of original files, dated custody/ownership events, exhibition history, restoration, certificate ID and signed artist declaration in private register. Record unknowns explicitly; never infer provenance.
4. Review rights, metadata, images, duplicate IDs, availability and price. Only approved public fields enter data/artworks.json; upload web derivatives to images/. Existing legacy entries are pending artist review.
5. Commit changes via GitHub branch and review pull request; deploy same site. Do not edit index.html for each artwork. Retain historical records and backups. Certificate issuance requires artist approval; hashes establish file integrity, not authenticity.
6. Future authenticated intake form: draft -> evidence attached -> review -> approved -> publish; private storage and public export separated. Current MVP uses manual GitHub editing, not an authenticated CMS.
