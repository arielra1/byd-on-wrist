# BYD on Wrist website

Static site for Public Preview v0.5.2. The site contains no scripts, external
assets, analytics, or forms. The source contains only files intended for public
distribution.

## Publish

1. Create a new public GitHub repository named arielra1/byd-on-wrist.
   Initialize it with a README to make the main branch available.
2. Unzip the site package. In the new repository, select **Add file → Upload
   files**, then upload the extracted files and folders to the main branch.
   Include .nojekyll if visible, and keep index.html at the repository root.
   Upload the individual files and directories, not the ZIP archive or its
   enclosing folder. Commit the changes.
3. Open **Settings → Pages**. Set Source to **Deploy from a branch**, select
   **main** and **/(root)**, then save. Once Pages reports a successful
   deployment, open https://arielra1.github.io/byd-on-wrist/ and test each
   navigation link. The policy URL ends in /privacy/.

## Secure Staging Phase 2 preview

The `feature/secure-staging-phase-2` branch contains the English and Spanish
local community forms, community privacy notice drafts and a synthetic
administration view. Run them through the separate secure staging Python
service in the application repository. The forms deliberately refuse to
submit outside localhost. The registration preview is separate from the site's
public pages and the offline Garmin DEMO.

## Secure admin preview

The Phase 3 feature branch contains a private-console interface preview. Open it through the loopback backend at `/community/admin.html` with synthetic fixtures. The static website does not provide admin authentication or a hosted backend.

Phase 3.1 moved the administrative interface into the private application
repository. Public Pages builds should use the reviewed public publishing
branch. The offline community preview retains only the registration and
privacy preview assets.
