Portfolio duh!

## Local development

Use Node.js 22.17 or a compatible release and npm. Run `npm ci` to install the locked dependencies, then `npm run dev` to start Vite. Open the URL printed in the terminal.

To test the contact form, set `VITE_YOUR_FORM_ID` to the public Formspree form ID in an ignored `.env.local` file. The project links work without this setting.

## Update the portfolio

Edit [src/lib/projects.js](./src/lib/projects.js). The home page and Selected Work both read `webProjects`. Each `live` URL points to an independently deployed site, and `shortcut` supplies the short label under the project name. Projects in `engineeringProjects` appear only in Selected Work.

## Check and deploy

1. Run `npm run lint`, `npm test` and `npm run build`.
2. Run `npm run preview` and check the three shortcuts, the galleries at `/#projects`, and refreshes.
3. In the existing hosting project for `nau80yal.in`, deploy the reviewed portfolio revision with build command `npm run build` and output directory `dist`. Keep the existing form ID and routing settings.
4. Verify the published links at [nau80yal.in](https://nau80yal.in/). Updating a linked app at its existing URL does not require a portfolio deployment.
