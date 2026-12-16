# go-web-app

## 7.32.0

### Minor Changes

- f08f41d: Fix links in the Catalogue of Surge services

  - Mark external links with the external link icon
  - Fix the Livelihood services email link

- 36b275a: Prevent removing planned interventions carried over from the approved DREF Application or Operational Update in the DREF final report
- 316d28c: Refresh the Resources page

  - Replace the Surge links with links to learn IFRC information management
  - Remove outdated links and videos, and link the GO Workplan to its latest version
  - Add ECHO, Sida, CRAF'd and the Swedish Red Cross to Funding & Support
  - Rename "GO Resources" to "Resources" in the user menu

- 4d29775: Bring the opened page into view when browsing the Catalogue of Surge services
- e798d8b: Refine the DREF Anticipatory and Response Pillars

  - Show the guidance links beside the introduction text on the Anticipatory and Response Pillars
  - Show the Recent EAPs and Imminent DREF operations tables and maps without logging in
  - Show only approved, active Imminent DREF operations in their table and map
  - Link only Full EAP titles in the Recent EAPs table to their EAP Summary
  - Link Imminent DREF operation titles to their Emergency Page when one exists
  - Keep the DREF Operations year filter to ongoing operations
  - Load historical disasters on an emergency's background only once its country is known

- b2d1587: Correct wording and colours across the app

  - Write "View All" links and budget labels consistently ("Budget (CHF)")
  - Fix misspelt words in the EAP and surge catalogue pages
  - Show rating changes and region highlights in the PER dashboard with the GO status colours

- 845b8d0: Add Staff Health section in Catalogue of Surge services

### Patch Changes

- Updated dependencies [195ea31]
- Updated dependencies [f79162d]
  - @ifrc-go/ui@2.6.0

## 7.31.0

### Minor Changes

- c53cf5e: Require an explicit visibility choice on field reports

  - Stop defaulting new field reports to public visibility
  - Clear the selected visibility when the country changes

## 7.30.0

### Minor Changes

- 0cb38d0: Add the PER Global Summary and Global Performance dashboards to the Preparedness page

  - Show the PER phase of each National Society on a map, with KPIs, assessment types, High Priority Components and PER considerations
  - Filter the Global Summary and export the filtered data to Excel
  - Show the PER cycles and the ratings of the PER areas and components, filtered by region and cycle
  - Replace the embedded Power BI reports with dashboards that load from the PER API, are translated and work with the keyboard

- bd79e0d: Add Malawi Risk Watch to the country risk watch page (staging only)

  - Add the Flood Foresight (JBA) and Parametric Trigger Model (ARC) sources for Malawi, backed by the Malawi Risk Watch GraphQL API
  - Show forecast impact per district and lead time, with a national trigger status and MRCS review for the parametric model
  - Add a Layers panel to shade districts and size bubbles by the forecast or HDX metrics, and to show local units
  - Overlay the JBA forecast raster from Cloud Optimized GeoTIFFs, reading only the visible window
  - Show local units by type with their icons, and their details on click
  - Prefill an early warning field report from a district event
  - Enable the sources with `APP_MALAWI_RISK_WATCH_DOMAIN`; they stay hidden when it is unset

- 1b7a321: Remove expenditure from the Imminent DREF Final Report

  - Remove the expenditure inputs and costs from the final report form
  - Remove the Expenditure column from the final report export and the expenditure from the emergency operation strategy
  - Recalculate the sub-total and total cost from the proposed action budgets in the final report
  - Show proposed action and cost errors on the Operation tab of the DREF application and final report forms

### Patch Changes

- dd7e8a9: Fix the Anticipatory Pillar page after UAT feedback

  - Show only Approved and Project Agreement Signed EAPs in the Recent EAPs table
  - Widen the Anticipatory Pillar introduction text to use the available page width

## 7.30.0-beta.2

### Minor Changes

- 1b7a321: Remove expenditure from the Imminent DREF Final Report

  - Remove the expenditure inputs and costs from the final report form
  - Remove the Expenditure column from the final report export and the expenditure from the emergency operation strategy
  - Recalculate the sub-total and total cost from the proposed action budgets in the final report
  - Show proposed action and cost errors on the Operation tab of the DREF application and final report forms

## 7.30.0-beta.1

### Minor Changes

- 0cb38d0: Add the PER Global Summary and Global Performance dashboards to the Preparedness page

  - Show the PER phase of each National Society on a map, with KPIs, assessment types, High Priority Components and PER considerations
  - Filter the Global Summary and export the filtered data to Excel
  - Show the PER cycles and the ratings of the PER areas and components, filtered by region and cycle
  - Replace the embedded Power BI reports with dashboards that load from the PER API, are translated and work with the keyboard

## 7.30.0-beta.0

### Minor Changes

- bd79e0d: Add Malawi Risk Watch to the country risk watch page

  - Add the Flood Foresight (JBA) and Parametric Trigger Model (ARC) sources for Malawi, backed by the Malawi Risk Watch GraphQL API
  - Show forecast impact per district and lead time, with a national trigger status and MRCS review for the parametric model
  - Add a Layers panel to shade districts and size bubbles by the forecast or HDX metrics, and to show local units
  - Overlay the JBA forecast raster from Cloud Optimized GeoTIFFs, reading only the visible window

## 7.29.0

### Minor Changes

- a4fcbb3: Show custom key figures with their source on the emergency overview page
- ab37f47: Update Imminent DREF Application and Final Report exports

  - Allow page breaks within the Early Actions and Early Response Actions
  - Avoid page break within the activity

- d6858df: Update the EAP registration and forms

  - Make partners involved optional
  - Add the RCRC Climate Centre option to the EAP registration and carry it over to the simplified and full EAP forms
  - Increase the word limit of the selected risks and early actions descriptions in the simplified EAP form from 150 to 500

- 03d158f: Update the lessons learned and start date on the emergency pages

  - Show lessons learned from previous operations in the country for any hazard type
  - Open the Operational Learning page with the emergency's country and hazard type filters applied
  - Use the DREF application's event date as the start date in the emergency overview and timeline

### Patch Changes

- cee1838: Show the default sort column in appeal, emergency, document and deployed personnel tables, and keep rows with equal values in a stable order across pages
- 2e6035b: Users registering with the Other organization type no longer need to provide a justification.
- ac3f76f: Update the indicator bank and Emergency Response Framework links in the DREF forms
- Updated dependencies [367a4aa]
  - @ifrc-go/ui@2.5.0

## 7.29.0-beta.3

### Minor Changes

- 03d158f: Update the lessons learned and start date on the emergency pages

  - Show lessons learned from previous operations in the country for any hazard type
  - Open the Operational Learning page with the emergency's country and hazard type filters applied
  - Use the DREF application's event date as the start date in the emergency overview and timeline

## 7.29.0-beta.2

### Minor Changes

- d6858df: Update the EAP registration and forms

  - Make partners involved optional
  - Add the RCRC Climate Centre option to the EAP registration and carry it over to the simplified and full EAP forms
  - Increase the word limit of the selected risks and early actions descriptions in the simplified EAP form from 150 to 500

## 7.29.0-beta.1

### Patch Changes

- 2e6035b: Users registering with the Other organization type no longer need to provide a justification.

## 7.29.0-beta.0

### Minor Changes

- a4fcbb3: Show custom key figures with their source on the emergency overview page
- ab37f47: Update Imminent DREF Application and Final Report exports

  - Allow page breaks within the Early Actions and Early Response Actions
  - Avoid page break within the activity

### Patch Changes

- cee1838: Show the default sort column in appeal, emergency, document and deployed personnel tables, and keep rows with equal values in a stable order across pages
- ac3f76f: Update the indicator bank and Emergency Response Framework links in the DREF forms
- Updated dependencies [367a4aa]
  - @ifrc-go/ui@2.5.0-beta.0

## 7.28.0

### Minor Changes

- 64d0d1b: Fix crash on the Active DREF table in My Forms when an operational update is not visible to the user
- cb79a21: Allow password reset through email while logged in

  - Let users pick between the old password and an emailed reset link when changing their password
  - Keep the emailed recovery link usable while signed in, and end the session once the password has been changed
  - Ask for the email instead of the email or username on the recover account and resend validation email pages

- 15848c4: Release EAP in production

  - Make forms, navigation and links related to EAP visible

- 8cb7efc: Implement hide field report map and key figures options on the emergency page
- fec4d09: Update layouts and fix issues in Emergency, EAP and DREF

  - Emergency page
    - Improve event timeline scrolling and increase min width occupied for event
    - Show the funded percentage beside the emergency appeal progress bar
  - Simplify the anticipatory pillar layout in DREF landing page
  - Add an EAP feedback link to the EAP account page
  - Propagate the lead timeframe unit to enabling approach early actions in the sEAP form

### Patch Changes

- b265c37: Add Migration considerations (yes/no) to PER Overview form
- Updated dependencies [43d6900]
  - @ifrc-go/ui@2.4.0

## 7.28.0-beta.3

### Minor Changes

- cb79a21: Allow password reset through email while logged in

  - Let users pick between the old password and an emailed reset link when changing their password
  - Keep the emailed recovery link usable while signed in, and end the session once the password has been changed
  - Ask for the email instead of the email or username on the recover account and resend validation email pages

- 15848c4: Release EAP in production

  - Make forms, navigation and links related to EAP visible

### Patch Changes

- b265c37: Add Migration considerations (yes/no) to PER Overview form

## 7.28.0-beta.2

### Minor Changes

- 8cb7efc: Implement hide field report map and key figures options on the emergency page

## 7.28.0-beta.1

### Minor Changes

- fec4d09: Update layouts and fix issues in Emergency, EAP and DREF

  - Emergency page
    - Improve event timeline scrolling and increase min width occupied for event
    - Show the funded percentage beside the emergency appeal progress bar
  - Simplify the anticipatory pillar layout in DREF landing page
  - Add an EAP feedback link to the EAP account page
  - Propagate the lead timeframe unit to enabling approach early actions in the sEAP form

### Patch Changes

- Updated dependencies [43d6900]
  - @ifrc-go/ui@2.4.0-beta.0

## 7.28.0-beta.0

### Minor Changes

- 64d0d1b: Fix crash on the Active DREF table in My Forms when an operational update is not visible to the user

## 7.27.0

### Minor Changes

- 7da14db: Add montandon landing page link to token pages
- 37f4f0e: Revamp emergency pages

  - Update emergency page to include more details according to the appeal type and current stage of the event
  - Rename, restructure and add various new tabs like Emergency Overview, Operation Strategy (DREF), Actions Summary (Field Report), Background
  - Add Operation Strategy tab for the DREF and it's various stages
  - Add Actions Summary for the details from Field Report (only applicable in the Field Report only stage)
  - Update key figures, emergency overview and add Operational Timeline
  - Show AI-generated DREF summaries and lessons learned in different sections
  - Add option to link a DREF application to an emergency

- 3baa90a: Fix page breaks in the EAP Summary export and validate EAP file uploads (Staging only)

  - Start each main section of the EAP Summary export on a new page
  - Show an error for unsupported files and upload only the accepted ones
  - Allow `.xlsx` files in EAP file uploads
  - Disable removing a file while the file input is disabled

- 7cd1e0b: Update Expected Time of Submission in EAP forms (Staging only)

  - Choose the month and year from separate dropdowns
  - Add a Not Sure option to clear the date in the Full EAP form

- 5c14fee: Apply review feedback to EAP forms and exports (Staging only)

  - Add prioritised risks and early actions to the sEAP Risk Analysis tab
  - Require a final review checklist when an EAP moves to technically validated, and offer it for download from the EAP table
  - Fall back to admin 1 areas for countries that have no admin 2 areas, so those EAPs can still record a location in the forms, maps and exports
  - Derive early action activity timeframes from the lead time entered in the earlier sections
  - Show the disaster sub-type input for every disaster type on EAP registration
  - Enter the trigger model lead time as a number
  - Require the source name and stop requiring the source link in full EAP source information
  - Expand the quality criteria guidance, including population movement and MEAL considerations

- bc073d8: Restructure translation strings for the DREF Import Template
- 1a09ccb: Add DREF landing page

  - Add a page for DREF process under Respond
  - Add an anticipatory pillar with imminent DREF and Early Action Protocols tabs, and a response pillar
  - Add the DREF decision tree, accessible from navigation bar and from each pillar
  - Add option to create a new DREF application from the decision tree outcomes and the pillar entry points
  - Add operations and EAP maps and tables, FAQ sections and key DREF resources

- 330c87c: Update Imminent DREF import template

  - Match field wording and order to the online application form
  - Add the Tracking Data and Contacts section
  - Fill in the operation end date on import
  - Fit rows to their content so nothing needs resizing
  - Allow editing only in the Value column

- b8e7c9a: Add notification preferences for email alerts under account settings (Staging only)
- 65527b8: Update EAP forms and exports

  - Add summary, map, strategy and budget sections to the EAP summary export
  - Add an activation checklist to prepositioning and early action activities
  - Add a disaster sub-type to EAP registration
  - Add word limits to long text fields
  - Attach files with captions in form sections
  - Ask for confirmation before discarding planned operation data
  - Update contact sections, labels and descriptions
  - Fix validation errors in the forms

- 16f427e: Fix DREF Imminent Final Report exporting with the old (v1) layout when exported from the Completed DREF table
- a1a4d90: Update DREF import template

  - Extend import template for Imminent DREF
  - Add support for translations in the import template
  - Disable download and import until the reference data is available

- 49d3924: Improve table column size for DREF final report pdf export (Implementation section)
- bafb599: Update Active Operations map

  - Add tooltip for crisis categorisation tab in active operation map
  - Update legend labels

- c32d3f9: Fix the link to stac browser

### Patch Changes

- de16eb8: Add Public Health Analyst role profile to Surge CoS, at /surge/catalogue/health
- Updated dependencies [a7eda50]
- Updated dependencies [5c14fee]
- Updated dependencies [04f549a]
- Updated dependencies [e1f1b42]
- Updated dependencies [7cd1e0b]
  - @ifrc-go/ui@2.3.0

## 7.27.0-beta.6

### Minor Changes

- 330c87c: Update Imminent DREF import template

  - Match field wording and order to the online application form
  - Add the Tracking Data and Contacts section
  - Fill in the operation end date on import
  - Fit rows to their content so nothing needs resizing
  - Allow editing only in the Value column

### Patch Changes

- d7deb77: Address DREF landing page feedback (LPC01-LPC25, LPF01/LPF03)

  - Update DREF Procedures, DREF Guidelines and RBM resource links; Guidelines now points at the public ifrc.org document
  - Hide the Advance Payment Form button until the form URL is published
  - Update the Imminent DREF and EAP text box copy on the Anticipatory Pillar
  - Space the Anticipatory Pillar intro paragraphs and bullet the EAP/sEAP definitions
  - Add the AA Manual link to the decision tree's EAP development outcome (DREFDecisionTree_2026.08.28)
  - Emphasise the leading term of each Characteristics entry, and the section titles inside the process answers
  - Nest the s/EAP submission consequences under their parent step so the development process is no longer misnumbered

## 7.27.0-beta.5

### Minor Changes

- 5c14fee: Apply review feedback to EAP forms and exports

  - Add prioritised risks and early actions to the sEAP Risk Analysis tab
  - Require a final review checklist when an EAP moves to technically validated, and offer it for download from the EAP table
  - Fall back to admin 1 areas for countries that have no admin 2 areas, so those EAPs can still record a location in the forms, maps and exports
  - Derive early action activity timeframes from the lead time entered in the earlier sections
  - Show the disaster sub-type input for every disaster type on EAP registration
  - Enter the trigger model lead time as a number
  - Require the source name and stop requiring the source link in full EAP source information
  - Expand the quality criteria guidance, including population movement and MEAL considerations

### Patch Changes

- Updated dependencies [5c14fee]
  - @ifrc-go/ui@2.3.0-beta.2

## 7.27.0-beta.4

### Minor Changes

- bc073d8: Restructure translation strings for the DREF Import Template

## 7.27.0-beta.3

### Minor Changes

- 37f4f0e: Revamp emergency pages

  - Update emergency page to include more details according to the appeal type and current stage of the event
  - Rename, restructure and add various new tabs like Emergency Overview, Operation Strategy (DREF), Actions Summary (Field Report), Background
  - Add Operation Strategy tab for the DREF and it's various stages
  - Add Actions Summary for the details from Field Report (only applicable in the Field Report only stage)
  - Update key figures, emergency overview and add Operational Timeline
  - Show AI-generated DREF summaries and lessons learned in different sections
  - Add option to link a DREF application to an emergency

- 1a09ccb: Add DREF landing page

  - Add a page for DREF process under Respond
  - Add an anticipatory pillar with imminent DREF and Early Action Protocols tabs, and a response pillar
  - Add the DREF decision tree, accessible from navigation bar and from each pillar
  - Add option to create a new DREF application from the decision tree outcomes and the pillar entry points
  - Add operations and EAP maps and tables, FAQ sections and key DREF resources

- a1a4d90: Update DREF import template

  - Extend import template for Imminent DREF
  - Add support for translations in the import template
  - Disable download and import until the reference data is available

### Patch Changes

- Updated dependencies [04f549a]
- Updated dependencies [e1f1b42]
  - @ifrc-go/ui@2.3.0-beta.1

## 7.27.0-beta.2

### Minor Changes

- 3baa90a: Fix page breaks in the EAP Summary export and validate EAP file uploads

  - Start each main section of the EAP Summary export on a new page
  - Show an error for unsupported files and upload only the accepted ones
  - Allow `.xlsx` files in EAP file uploads
  - Disable removing a file while the file input is disabled

## 7.27.0-beta.1

### Minor Changes

- 7da14db: Add montandon landing page link to token pages
- 7cd1e0b: Update Expected Time of Submission in EAP forms

  - Choose the month and year from separate dropdowns
  - Add a Not Sure option to clear the date in the Full EAP form

- 65527b8: Update EAP forms and exports

  - Add summary, map, strategy and budget sections to the EAP summary export
  - Add an activation checklist to prepositioning and early action activities
  - Add a disaster sub-type to EAP registration
  - Add word limits to long text fields
  - Attach files with captions in form sections
  - Ask for confirmation before discarding planned operation data
  - Update contact sections, labels and descriptions
  - Fix validation errors in the forms

- 16f427e: Fix DREF Imminent Final Report exporting with the old (v1) layout when exported from the Completed DREF table
- 49d3924: Improve table column size for DREF final report pdf export (Implementation section)
- bafb599: Update Active Operations map

  - Add tooltip for crisis categorisation tab in active operation map
  - Update legend labels

- c32d3f9: Fix the link to stac browser

### Patch Changes

- de16eb8: Add Public Health Analyst role profile to Surge CoS, at /surge/catalogue/health
- Updated dependencies [a7eda50]
- Updated dependencies [7cd1e0b]
  - @ifrc-go/ui@2.3.0-beta.0

## 7.27.0-beta.0

### Minor Changes

- b8e7c9a: Add notification preferences for email alerts under account settings

## 7.26.0

### Minor Changes

- 4b0cd41: Update navigation pop-up style
- fd26ab5: Implement EAP (Early Action Protocol) forms & exports (Only available in Staging)

      - Add forms for EAP registration, Simplified EAP & Full EAP
      - Add pdf exports
          - With and without track change for Simplified EAP
          - With and without track change for Full EAP
          - Summary for Full EAP
      - Add EAP Application tab in account > my forms to list and track status of EAP
      - Create a workflow to maintain EAP lifecycle from registration to approval

- 518d2c6: Update Active Operations Map show Crisis Categorization
  - Add a toggle to select between "Appeal Types" and "Crisis Categorization"

### Patch Changes

- c82582c: Surge Catalogue of Services
  - Fix NS list providing WASH M20: /surge/catalogue/wash/msm20-eru
  - Add Service catalogue and Job aids to Digital Surge: /surge/catalogue/digital-systems
- abd1c9c: Fix links in the PDF export
- d056029: Update Catalogue of Surge Services:

  - Change Personnel composition on Water Supply Rehabilitation
  - Fix link of Shelter and Settlements on Shelter

- Updated dependencies [cf73a97]
- Updated dependencies [4b0cd41]
  - @ifrc-go/ui@2.2.0

## 7.26.0-beta.2

### Patch Changes

- c22a7a7: Update Active Operation Map in homepage

  - Display map data based on emergency severity levels
  - Update legend and map to reflect crisis and appeals types

## 7.26.0-beta.1

### Minor Changes

- fd26ab5: Implement Early Action Protocol (EAP) forms & exports

      - Add forms for EAP registration, Simplified EAP & Full EAP
      - Add pdf exports
          - With and without track change for Simplified EAP
          - With and without track change for Full EAP
          - Summary for Full EAP
      - Add EAP Application tab in account > my forms to list and track status of EAP
      - Create a workflow to maintain EAP lifecycle from registration to approval

### Patch Changes

- c82582c: Surge Catalogue of Services
  - Fix NS list providing WASH M20: /surge/catalogue/wash/msm20-eru
  - Add Service catalogue and Job aids to Digital Surge: /surge/catalogue/digital-systems
- abd1c9c: Fix links in the PDF export
- Updated dependencies [cf73a97]
  - @ifrc-go/ui@2.2.0-beta.1

## 7.26.0-beta.0

### Minor Changes

- 4b0cd41: Update navigation pop-up style

### Patch Changes

- Updated dependencies [4b0cd41]
  - @ifrc-go/ui@2.2.0-beta.0

## 7.25.0

### Minor Changes

- 521c1b5: Fix event map being replace by cover image is DREF forms
- fb87ba5: Update DREF Application Forms and Exports

  - Update Proposed Activities behavior in Imminent DREF Application & Final Report forms
    - Make activities optional when budget is Zero for Early Response
  - Update PDF export
    - Remove duplicate display of risk regions
    - Update PGA bank detail description

- 52aefd2: Fix Radio Inputs not allowing to clear the value

### Patch Changes

- 6aa37a7: Use current year in Surge overview Top 5 deployments
- 53774e6: Fix Old DREF Final Reports not being able to update in languages other than English
- 25f062c: Make import template button label translatable in Account > DREF
- 7a9514d: Update Montandon landing page
  - Add 'Getting started' section
  - Enable external links
- e97709b: Update Catalogue of Surge Services

  - Update WASH WSR NS service proveders
  - Update Health ERU MHPSS NS service providers

- 728b388: Update the DREF forms

  - Make forms view-only for approved and finalizing status
  - Add a view-only banner
  - Update language mismatch message title

- 47ab0c0: Remove Swagger API link from Montandon landing page
- 93f1c9b: Add country to account details page and edit form
- 2e50084: Update dref forms

  - Hide view only and language mismatch banner in pending state
  - Enable share functionality on read-only mode
  - Fix UI for old final report form

- becb909: Update Ops. Learning disclaimer to refer specific AI model being used (GPT 4o-mini)
- Updated dependencies [22038c4]
- Updated dependencies [bd93064]
- Updated dependencies [52aefd2]
- Updated dependencies [e619fc8]
  - @ifrc-go/ui@2.1.0

## 7.25.0-beta.9

### Minor Changes

- fb87ba5: Update DREF Application Forms and Exports

  - Update Proposed Activities behavior in Imminent DREF Application & Final Report forms
    - Make activities optional when budget is Zero for Early Response
  - Update PDF export
    - Remove duplicate display of risk regions
    - Update PGA bank detail description

## 7.25.0-beta.8

### Patch Changes

- 2e50084: Update dref forms

  - Hide view only and language mismatch banner in pending state
  - Enable share functionality on read-only mode
  - Fix UI for old final report form

- Updated dependencies [bd93064]
  - @ifrc-go/ui@2.1.0-beta.3

## 7.25.0-beta.7

### Patch Changes

- 728b388: Update the DREF forms

  - Make forms view-only for approved and finalizing status
  - Add a view-only banner
  - Update language mismatch message title

- Updated dependencies [e619fc8]
  - @ifrc-go/ui@2.1.0-beta.2

## 7.25.0-beta.6

### Patch Changes

- 47ab0c0: Remove Swagger API link from Montandon landing page

## 7.25.0-beta.5

### Patch Changes

- 7a9514d: Update Montandon landing page
  - Add 'Getting started' section
  - Enable external links

## 7.25.0-beta.4

### Patch Changes

- 25f062c: Make import template button label translatable in Account > DREF

## 7.25.0-beta.3

### Patch Changes

- 53774e6: Fix Old DREF Final Reports not being able to update in languages other than English

## 7.25.0-beta.2

### Patch Changes

- 6aa37a7: Use current year in Surge overview Top 5 deployments
- Updated dependencies [22038c4]
  - @ifrc-go/ui@2.0.1-beta.1

## 7.25.0-beta.1

### Patch Changes

- e97709b: Update Catalogue of Surge Services

  - Update WASH WSR NS service proveders
  - Update Health ERU MHPSS NS service providers

- 93f1c9b: Add country to account details page and edit form
- becb909: Update Ops. Learning disclaimer to refer specific AI model being used (GPT 4o-mini)

## 7.25.0-beta.0

### Minor Changes

- 521c1b5: Fix event map being replace by cover image is DREF forms
- 52aefd2: Fix Radio Inputs not allowing to clear the value

### Patch Changes

- Updated dependencies [52aefd2]
  - @ifrc-go/ui@2.0.1-beta.0

## 7.24.0

### Minor Changes

- 3fbfeba: Enable editing of DREF forms in all languages

  - Added new FINALIZING DREF status which indicates form is being finalized and the original language content is being translated into english.
  - Added new FINALIZED DREF status which indicates for hase been finalized and the original language has been switched to english.
  - Added new FAILED DREF status which indicates form finalization process has failed.
  - Added final report and operational update confirmation modal.
  - Added view mode for all DREF forms.
  - Integrated finalize API in DREF table.
  - Updated DREF status and publish APIs to support approval workflow.

- 92b4a38: Update Local Units Externally Managed working mechanism

  - Changing a local unit type to "Externally managed" will convert all "Validated" local unit type to "Externally Managed"
  - Changing back from externally managed will convert all local units to "Validated" type
  - Switching to "Externally managed" is disabled if there are "Unvalidated" or "Validation" local units.

- 09e2d2e: Accomodate changes from GO UI revamp

### Patch Changes

- aaf44e1: Local Unit Form Improvements

  - Improved the Local Unit form with location search, new fields, and better field ordering and layout.
  - Updated map zoom behavior for more accurate location selection.
  - Enhanced add, edit, and delete permissions, including organization-based edit access.
  - Refined the import modal with updated file naming and descriptions.

- 6bc2fe6: Update UI to accomodate GO UI changes
- 451a842: Fix Field Report form getting an error in Risk Analysis section
- 44cbd06: Change Additional Resources on /surge/catalogue/wash (WASH)
  Changes on /surge/catalogue/health (Health)
  - Add ERU - MHPSS Officer
  - Remove MHPS Community Outreach Officer and ERU Health facility MHPS Officer
    Change contact names on /surge/catalogue/health/eru-psychosocial-support
- b6f7e91: Remove obsolete links in Montandon landing page
- 9b3121e: Add Risk Management section in Catalogue of Surge services
  Reword unavailablity message in spark dashboard
- fc2c154: Update Catalogue of Surge / Digital Systems
  - Update texts
  - Add redirections from old url
  - Update links
- b0905f1: Position and Keywords filter for all Surge Alerts (/alerts/all)
- 1cd68ee: Renaming IT to Digital Systems, Tools and Information Technology – Surge CoS
- 9957c1d: Update DREF Final Report

  - Remove option to add and remove indicators
  - Update timeframe unit from "months" to days for imminent export

- c1bde25: Add Prepare / Supply Chain / SPARK menu item to navigation
  Remove Programmatic Partnerships menu from navigation
  Change aboutHealthMapping PDF URL in /resources
- Updated dependencies [9957c1d]
- Updated dependencies [6bc2fe6]
- Updated dependencies [92b4a38]
- Updated dependencies [09e2d2e]
  - @ifrc-go/ui@2.0.0

## 7.24.0-beta.5

### Minor Changes

- 92b4a38: Update Local Units Externally Managed working mechanism

  - Changing a local unit type to "Externally managed" will convert all "Validated" local unit type to "Externally Managed"
  - Changing back from externally managed will convert all local units to "Validated" type
  - Switching to "Externally managed" is disabled if there are "Unvalidated" or "Validation" local units.

### Patch Changes

- 44cbd06: Change Additional Resources on /surge/catalogue/wash (WASH)
  Changes on /surge/catalogue/health (Health)
  - Add ERU - MHPSS Officer
  - Remove MHPS Community Outreach Officer and ERU Health facility MHPS Officer
    Change contact names on /surge/catalogue/health/eru-psychosocial-support
- 1cd68ee: Renaming IT to Digital Systems, Tools and Information Technology – Surge CoS
- Updated dependencies [92b4a38]
  - @ifrc-go/ui@2.0.0-beta.3

## 7.24.0-beta.4

### Patch Changes

- aaf44e1: Local Unit Form Improvements

  - Improved the Local Unit form with location search, new fields, and better field ordering and layout.
  - Updated map zoom behavior for more accurate location selection.
  - Enhanced add, edit, and delete permissions, including organization-based edit access.
  - Refined the import modal with updated file naming and descriptions.

## 7.24.0-beta.3

### Patch Changes

- 451a842: Fix Field Report form getting an error in Risk Analysis section
- 9957c1d: Update DREF Final Report

  - Remove option to add and remove indicators
  - Update timeframe unit from "months" to days for imminent export

- Updated dependencies [9957c1d]
  - @ifrc-go/ui@2.0.0-beta.2

## 7.24.0-beta.2

### Patch Changes

- 6bc2fe6: Update UI to accomodate GO UI changes
- Updated dependencies [6bc2fe6]
  - @ifrc-go/ui@2.0.0-beta.1

## 7.24.0-beta.1

### Minor Changes

- 09e2d2e: Accomodate changes from GO UI revamp

### Patch Changes

- 9b3121e: Add Risk Management section in Catalogue of Surge services
  Reword unavailablity message in spark dashboard
- b0905f1: Position and Keywords filter for all Surge Alerts (/alerts/all)
- c1bde25: Add Prepare / Supply Chain / SPARK menu item to navigation
  Remove Programmatic Partnerships menu from navigation
  Change aboutHealthMapping PDF URL in /resources
- Updated dependencies [09e2d2e]
  - @ifrc-go/ui@2.0.0-beta.0

## 7.24.0-beta.0

### Minor Changes

- 3fbfeba: Enable editing of DREF forms in all languages

  - Added new FINALIZING DREF status which indicates form is being finalized and the original language content is being translated into english.
  - Added new FINALIZED DREF status which indicates for hase been finalized and the original language has been switched to english.
  - Added new FAILED DREF status which indicates form finalization process has failed.
  - Added final report and operational update confirmation modal.
  - Added view mode for all DREF forms.
  - Integrated finalize API in DREF table.
  - Updated DREF status and publish APIs to support approval workflow.

## 7.23.0

### Minor Changes

- 1cf2aca: Update DREF export
  - Add scope and scale for Response DREFs

### Patch Changes

- fabcd22: Surge updates
  - Fix the "Catalogue of Surge Services" tab highlight issue
  - CoS – Logistics ERU: Minor textual changes on /surge/catalogue/logistics/eru
  - Operational Timeline Toolbox update (email replacement)
  - Add HR technical competency framework box (and PDF)
- 2a7574a: Fix DREF form list field re-creation issue
- 74d653e: Update Montandon contact information on /montandon-landing page
- 8b06d25: Update Imminent DREF Application export
  - Add missing hazard date and risk section
  - Improve layout of `Proposed Actions` table
- 4299710: A demo to embed a Power BI report which is visible to logged in users only
- 8e2b2d6: AppealType filter to 2 values, landing page Appeals table
  Update goUserAnalytics URL on /resources page
- cc7fa84: Integrate hotjar

## 7.23.0-beta.3

### Patch Changes

- Fix DREF form list field re-creation issue

## 7.23.0-beta.2

### Patch Changes

- 74d653e: Update Montandon contact information on /montandon-landing page
- 4299710: A demo to embed a Power BI report which is visible to logged in users only

## 7.23.0-beta.1

### Patch Changes

- cc7fa84: Integrate hotjar

## 7.23.0-beta.0

### Minor Changes

- 1cf2aca: Update DREF export

  - Add scope and scale for Response DREFs

### Patch Changes

- fabcd22: Surge updates
  - Fix the "Catalogue of Surge Services" tab highlight issue
  - CoS – Logistics ERU: Minor textual changes on /surge/catalogue/logistics/eru
  - Operational Timeline Toolbox update (email replacement)
  - Add HR technical competency framework box (and PDF)
- 8b06d25: Update Imminent DREF Application export

  - Add missing hazard date and risk section
  - Improve layout of `Proposed Actions` table

- 8e2b2d6: AppealType filter to 2 values, landing page Appeals table
  Update goUserAnalytics URL on /resources page

## 7.22.0

### Minor Changes

- 7e470bc: Update Local Units

  - Add option to manage local units externally by types for each country.
    - Externally managed local units cannot be edited or removed from the UI
  - Add option to bulk upload local units
  - Add option to view bulk upload history
  - Update permission in local unit
  - Fix legend and map icon mismatch
  - Add option to show changes while validating a local unit
  - Add an additional validation state to reflect validation of changes

- d710888: Improve overall review workflow of local units

  - Add a separate column for status
  - Rename "Validate" button to "Review"
  - Add accept / reject input in review modal

- aecaaa2: Revert export structure for DREF Imminent Application v1

  - For Response type DREFs exports, update export label to "People Affected" from "People at Risk"

- 7ef5534: Update visible appeal types in Active Operations map
  - Remove `Forecased Based Action` and `International Appeal` options from appeals filter
  - Remove Early Action Protocol Activation from legend

### Patch Changes

- daa659c: Textual changes in Community Case Management of Cholera (CCMC) section of Surge pages
- ee7330c: Fix ordering by Deployed To / Emergency in All Deployed Personnel
  Add 4 new filters:
  - Position
  - Deploying Party
  - Deployed To
  - Emergency
- Updated dependencies [7e470bc]
- Updated dependencies [b52d175]
  - @ifrc-go/ui@1.5.2

## 7.22.0-beta.2

### Minor Changes

- aecaaa2: Revert export structure for DREF Imminent Application v1

  - For Response type DREFs exports, update export label to "People Affected" from "People at Risk"

- 7ef5534: Update visible appeal types in Active Operations map

  - Remove `Forecased Based Action` and `International Appeal` options from appeals filter
  - Remove Early Action Protocol Activation from legend

- Replace `IFRC staff` with `Emergency Response Unit` in field report form

### Patch Changes

- 78f990a: Update local units UI

  - Add icon for externally managed status
  - Relocate status column in local units table
  - Improve overall UI

- daa659c: Textual changes in Community Case Management of Cholera (CCMC) section of Surge pages
- ee7330c: Fix ordering by Deployed To / Emergency in All Deployed Personnel & add 4 new filters:
  - Position
  - Deploying Party
  - Deployed To
  - Emergency

## 7.22.0-beta.1

### Minor Changes

- d710888: Improve overall review workflow of local units

  - Add a separate column for status
  - Rename "Validate" button to "Review"
  - Add accept / reject input in review modal

### Patch Changes

- Updated dependencies [b52d175]
  - @ifrc-go/ui@1.5.2-beta.1

## 7.22.0-beta.0

### Minor Changes

- 7e470bc: Update Local Units

  - Add option to manage local units externally by types for each country.
    - Externally managed local units cannot be edited or removed from the UI
  - Add option to bulk upload local units
  - Add option to view bulk upload history
  - Update permission in local unit
  - Fix legend and map icon mismatch
  - Add option to show changes while validating a local unit
  - Add an additional validation state to reflect validation of changes

### Patch Changes

- Updated dependencies [7e470bc]
  - @ifrc-go/ui@1.5.2-beta.0

## 7.21.0

### Minor Changes

- 039c488: Add Crisis categorization update date

  - Add updated date for crisis categorization in emergency page.
  - Add consent checkbox over situational overview in field report form.

- 3ee9979: Add support for DREF imminent v2 in final report

  - Add a separate route for the old dref final report form
  - Update dref final report to accomodate imminent v2 changes

### Patch Changes

- b949fcd: Fix use of operational timeframe date in imminent final report form
- 84b4802: - Fix calculation of Operation End date in Final report form
  - Fix icon position issue in the implementation table of DREF PDF export
  - Update the label for last update date in the crisis categorization pop-up

## 7.21.0-beta.2

### Patch Changes

- b949fcd: Fix use of operational timeframe date in imminent final report form

## 7.21.0-beta.1

### Patch Changes

- 84b4802: - Fix calculation of Operation End date in Final report form
  - Fix icon position issue in the implementation table of DREF PDF export
  - Update the label for last update date in the crisis categorization pop-up

## 7.21.0-beta.0

### Minor Changes

- 039c488: Add Crisis categorization update date

  - Add updated date for crisis categorization in emergency page.
  - Add consent checkbox over situational overview in field report form.

- 3ee9979: Add support for DREF imminent v2 in final report

  - Add a separate route for the old dref final report form
  - Update dref final report to accomodate imminent v2 changes

## 7.20.2

### Patch Changes

- 8090b9a: Fix other action section visibility condition in DREF export

## 7.20.1

### Patch Changes

- 4418171: Fix DREF form to properly save major coordination mechanism [#1928](https://github.com/IFRCGo/go-web-app/issues/1928)

## 7.20.1-beta.0

### Patch Changes

- 4418171: Fix DREF form to properly save major coordination mechanism [#1928](https://github.com/IFRCGo/go-web-app/issues/1928)

## 7.20.0

### Minor Changes

- 5771a6b: Update DREF application form and export

  - add new field hazard date and location
  - update hazard date as forcasted day of event
  - update the section in dref application export
  - remove Current National Society Actions from the export

## 7.20.0-beta.0

### Minor Changes

- 5771a6b: Update DREF application form and export

  - add new field hazard date and location
  - update hazard date as forcasted day of event
  - update the section in dref application export
  - remove Current National Society Actions from the export

## 7.19.0

### Minor Changes

- 456a145: Fix versioning

### Patch Changes

- 47786f8: Fix the undefined society name issue in surge page [#1899](https://github.com/IFRCGo/go-web-app/issues/1899)

## 7.18.2

### Patch Changes

- e51a80f: Update the action for the DREF Ops update form for imminent.
  - Remove change to response modal in the ops update form for type imminent.
  - Fix the order of the field in operational timeframe tab.
  - Add description text under upload assessment report button in DREF operation update form
- Fix the error while viewing PER process [#1838](https://github.com/IFRCGo/go-web-app/issues/1838).

## 7.18.1

### Patch Changes

- 75bf525: Fix logic to disable ops update for old imminents

## 7.18.0

### Minor Changes

- bfcaecf: Address [Dref imminent Application](https://github.com/IFRCGo/go-web-app/issues/1455)
  - Update logic for creation of dref final report for imminent
  - Update allocatioon form for dref imminent
  - Add Activity input in proposed action for dref type imminent
  - Add proposed actions icons
  - Show proposed actions for existing imminent dref applications
  - Hide unused sections for dref imminent export and preserve proposed actions order
  - Prevent selection of past dates for the `hazard_date` in dref imminent
  - Add auto total population calculation in dref
  - Add a confirmation popup before creating ops. update from imminent dref

### Patch Changes

- ee1bd60: Add proper redirect for Non-sovereign country in the country ongoing emergencies page
- 771d085: Community Based Surveillance updates (Surge CoS Health)
  - Changed page: https://go.ifrc.org/surge/catalogue/health/community-based-surveillance
  - The changes affect team size and some standard components (e.g. kit content)
- Updated dependencies [bfcaecf]
  - @ifrc-go/ui@1.5.1

## 7.17.4

### Patch Changes

- 14a7f2c: Update People assisted field label in the export of Dref final report.

## 7.17.3

### Patch Changes

- fc8b427: Update field label in DrefFinalReport form and export

## 7.17.2

### Patch Changes

- 54df6ff: Update DREF final report form

  - The DREF final report form and export now include a new "Assisted Population" field, replacing the "Targeted Population" field.

## 7.17.1

### Patch Changes

- 215030a: Update DREF forms

  - Move Response strategy description from placeholder to below the input
  - Add DREF allocation field in event details for the Loan type Ops. update form

## 7.17.0

### Minor Changes

- 0b351d1: Address [DREF Superticket 2 bugs](https://github.com/IFRCGo/go-web-app/issues/1784)

  - Update no of images in for "Description of event" from 2 to 4
  - Update descriptions of few fields
  - Replace \* with bullet in description of planned interventions in DREF import
  - Add some of the missing fields to exports
  - Remove warnings for previously removed fields

## 7.16.2

### Patch Changes

- c086629: Update Learn > Resources > Montandon page
  - Update styling of 'API Access' buttons
  - Reword 'Access API' link to 'Access Montandon API'
  - Reword 'Explore Radiant Earth API' to 'Explore data in STAC browser'
- 2ee6a1e: Remove a broken image from Catalogue of Surge Services > Health > ERU Hospital page

## 7.16.1

### Patch Changes

- d561dc4: - Update Montandon landing page - Fix typo in Justin's name and email - Update description
  - Fix position and deploying organisation in ongoing RR deployment table

## 7.16.0

### Minor Changes

- 9dcdd38: Add Montandon landing page

  - Add a basic landing page for Montandon with links and information
  - Add link to Montandon landing page to Learn > Resources menu

## 7.15.0

### Minor Changes

- c26bda4: Implement [ERU Readiness](https://github.com/IFRCGo/go-web-app/issues/1710)

  - Restucture surge page to acommodate ERU
    - Move surge deployment related sections to a new dedicated tab **Active Surge Deployments**
      - Update active deployments to improve scaling of points in the map
      - Add **Active Surge Support per Emergency** section
    - Revamp **Surge Overview** tab
      - Add **Rapid Response Personnel** sub-tab
        - Update existings charts and add new related tables/charts
      - Add **Emergency Response Unit** sub-tab
        - Add section to visualize ERU capacity and readiness
        - Add section to view ongoing ERU deployments
        - Add a form to update ERU Readiness
        - Add option to export ERU Readiness data
  - Update **Respond > Surge/Deployments** menu to include **Active Surge Deployments**

- 9ed8181: Address feedbacks in [DREF superticket feedbacks](https://github.com/IFRCGo/go-web-app/issues/1816)

  - Make end date of operation readonly field in all DREF forms
  - Fix font and spacing issues in the DREF exports (caused by link text overflow)
  - Update styling of Risk and Security Considerations section to match that of Previous Operations
  - Update visibility condition of National Society Actions in Final Report export

### Patch Changes

- Updated dependencies [c26bda4]
  - @ifrc-go/ui@1.5.0

## 7.14.0

### Minor Changes

- 18ccc85:
  - Update styling of vertical NavigationTab
  - Hide register URL in the T&C page for logged in user
  - Update styling of T&C page
    - Make the page responsive
    - Make sidebar sticky
  - Update url for [monty docs](https://github.com/IFRCGo/go-web-app/issues/1418#issuecomment-2422371363)
- 8d3a7bd: Initiate shutdown for 3W
  - Remove "Submit 3W Projects" from the menu Prepare > Global 3W projects
  - Rename "Global 3W Projects" to "Programmatic Partnerships" in Prepare menu
  - Update global 3W page
    - Update title and description for Programmatic Partnerships
    - Remove all the contents related to 3W
  - Replace contents in various places with project shutdown message
    - Regional 3W tab
    - 3W Projects section in Accounts > My Form > 3W
    - Projects tab in Country > Ongoing Activities
    - All Projects page
    - New, edit 3W project form
    - View 3W project page
  - Remove NS Activities section in Country > NS overview > NS Activities page
  - Remove Projects section from search results page

### Patch Changes

- Updated dependencies [18ccc85]
  - @ifrc-go/ui@1.4.0

## 7.13.0

### Minor Changes

- 69fd74f: - Update page title for Emergency to include the name
  - Update page title of Flash update to include the name
  - Fix the user registration link in the Terms & Condition page
- 680c673: Implement [DREF Superticket 2.0](https://github.com/IFRCGo/go-web-app/issues/1695)

### Patch Changes

- fe4b727: - Upgrade pnpm to v10.6.1
  - Cleanup Dockerfile
  - Configure depandabot to track other dependencies updates
  - Upgrade eslint
  - Use workspace protocol to reference workspace packages
- 9f20016: Enable user to edit their position field in [#1647](https://github.com/IFRCGo/go-web-app/issues/1647)
- ef15af1: Add secondary ordering in tables for rows with same date
- Updated dependencies [fe4b727]
  - @ifrc-go/ui@1.3.1

## 7.12.1

### Patch Changes

- Fix nullable type of assessment for NS capacity

## 7.12.0

### Minor Changes

- f766bc7: Add link to IFRC Survey Designer in the tools section under learn menu

### Patch Changes

- 7f51854: - Surge CoS: Health fix
- 3a1cac8: Hide focal point details based on user permissions
- 43d3bf1: - Add Surge CoS Administration section
  - Add Surge CoS Faecal Sludge Management (FSM) section
  - Update Surge CoS IT&T section
  - Update Surge CoS Basecamp section (as OSH)

## 7.11.1

### Patch Changes

- ff426cd: Use current language for field report title generation

## 7.11.0

### Minor Changes

- Field report number generation: Change only when the country or event changes

## 7.10.1

### Patch Changes

- 14567f1: Improved tables by adding default and second-level ordering in [#1633](https://github.com/IFRCGo/go-web-app/issues/1633)

  - Appeal Documents table, `emergencies/{xxx}/reports` page
  - Recent Emergencies in Regions – All Appeals table
  - All Deployed Personnel – Default sorting (filters to be added)
  - Deployed ERUs – Changed filter title
  - Key Documents tables in Countries
  - Response documents
  - Main page – Active Operations table
  - The same `AppealsTable` is used in:
    - Active Operations in Regions
    - Previous Operations in Countries

- 78d25b2:

  - Update on the ERU MHPSS Module in the Catalogue of Services in [#1648](https://github.com/IFRCGo/go-web-app/issues/1648)
  - Update on a PER role profile in [#1648](https://github.com/IFRCGo/go-web-app/issues/1648)
  - Update link to the IM Technical Competency Framework in [#1483](https://github.com/IFRCGo/go-web-app/issues/1483)

- 44623a7: Undo DREF Imminent changes
- b57c453: Show the number of people assisted in the DREF Final Report export in [#1665](https://github.com/IFRCGo/go-web-app/issues/1665)

## 7.10.0

### Minor Changes

- 4f89133: Fix DREF PGA export styling

## 7.9.0

### Minor Changes

- 7927522: Update Imminent DREF Application in [#1455](https://github.com/IFRCGo/go-web-app/issues/1455)

  - Hide sections/fields
  - Rename sections/fields
  - Remove sections/fields
  - Reflect changes in the PDF export

### Patch Changes

- Updated dependencies [4032688]
  - @ifrc-go/ui@1.3.0

## 7.8.1

### Patch Changes

- 9c51dee: Remove `summary` field from field report form
- Update @ifrc-go/ui version

## 7.8.0

### Minor Changes

- 4843cb0: Added Operational Learning 2.0

  - Key Figures Overview in Operational Learning
  - Map View for Operational Learning
  - Learning by Sector Bar Chart
  - Learning by Region Bar Chart
  - Sources Over Time Line Chart
  - Methodology changes for the prioritization step
  - Added an option to regenerate cached summaries
  - Summary post-processing and cleanup
  - Enabled MDR code search in admin

### Patch Changes

- f96e177: Move field report/emergency title generation logic from client to server
- e85fc32: Integrate `crate-ci/typos` for code spell checking
- 4cdea2b: Add redirection logic for `preparedness#operational-learning`
- 9a50443: Add appeal doc type for appeal documents
- 817d56d: Display properly formatted appeal type in search results
- 1159fa4: Redirect obsolete URLs to recent ones
  - redirect `/reports/` to `/field-reports/`
  - redirect `/deployments/` -> `/surge/overview`
- Updated dependencies [4843cb0]
  - @ifrc-go/ui@1.2.3

## 7.7.0

### Minor Changes

- 3258b96: Add local unit validation workflow

### Patch Changes

- Updated dependencies [c5a446f]
  - @ifrc-go/ui@1.2.2

## 7.6.6

### Patch Changes

- 8cdc946: Hide Local unit contact details on the list view for logged in users in [#1485](https://github.com/ifRCGo/go-web-app/issues/1485)
  Update `tinymce-react` plugin to the latest version and enabled additional plugins, including support for lists in [#1481](https://github.com/ifRCGo/go-web-app/issues/1481)
- ecca810: Replace the from-communication-copied text of CoS Health header
- 7cf2514: Prioritize GDACS as the Primary Source for Imminent Risk Watch in [#1547](https://github.com/IFRCGo/go-web-app/issues/1547)
- 8485076: Add Organization type and Learning type filter in Operational learning in [#1469](https://github.com/IFRCGo/go-web-app/issues/1469)
- 766d98d: Auto append https:// for incomplete URLs in [#1505](https://github.com/IFRCGo/go-web-app/issues/1505)

## 7.6.5

### Patch Changes

- 478e73b: Update labels for severity control in Imminent Risk Map
  Update navigation for the events in Imminent Risk Map
  Fix issue displayed when opening a DREF import template
  Fix submission issue when importing a DREF import file
- f82f846: Update Health Section in Catalogue of Surge Services
- ade84aa: Display ICRC Presence
  - Display ICRC presence across partner countries
  - Highlight key operational countries

## 7.6.4

### Patch Changes

- d85f64d: Update Imminent Events

  - Hide WFP ADAM temporarily from list sources
  - Show exposure control for cyclones from GDACS only

## 7.6.3

### Patch Changes

- 7bbf3d2: Update key insights disclaimer text in Ops. Learning
- 0e40681: Update FDRS data in Country / Context and Structure / NS indicators

  - Add separate icon for each field for data year
  - Use separate icon for disaggregation
  - Update descriptions on dref import template (more details on _Missing / to be implemented_ section in https://github.com/IFRCGo/go-web-app/pull/1434#issuecomment-2459034932)

- Updated dependencies [801ec3c]
  - @ifrc-go/ui@1.2.1

## 7.6.2

### Patch Changes

- 4fa6a36: Updated PER terminology and add PER logo in PER PDF export
- 813e93f: Add link to GO UI storybook in resources page
- 20dfeb3: Update DREF import template
  - Update guidance
  - Improve template stylings
  - Update message in error popup when import fails
- 8a18ad8: Add beta tag, URL redirect, and link to old dashboard on Ops Learning

## 7.6.1

### Patch Changes

- 7afaf34: Fix null event in appeal for operational learning

## 7.6.0

### Minor Changes

- Add new Operational Learning Page

  - Add link to Operational Learning page under `Learn` navigation menu
  - Integrate LLM summaries for Operational Learning

## 7.5.3

### Patch Changes

- d7f5f53: Revamp risk imminent events for cyclone
  - Visualize storm position, forecast uncertainty, track line and exposed area differently
  - Add option to toggle visibility of these different layers
  - Add severity legend for exposure
  - Update styling for items in event list
  - Update styling for event details page
- 36a64fa: Integrate multi-select functionality in operational learning filters to allow selection of multiple filter items.
- 894d00c: Add a new 404 page
- 7757e54: Add an option to download excel import template for DREF (Response) which user can fill up and import.
- a8d021d: Update resources page
  - Add a new video for LocalUnits
  - Update ordering of videos
- aea512d: Prevent users from pasting images into rich text field
- fd54657: Add Terms and Conditions page
- bf55ccc: Add Cookie Policy page
- df80c4f: Fix contact details in Field Report being always required when filled once
- 81dc3bd: Added color mapping based on PER Area and Rating across all PER charts
- Updated dependencies [dd92691]
- Updated dependencies [d7f5f53]
- Updated dependencies [fe6a455]
- Updated dependencies [81dc3bd]
  - @ifrc-go/ui@1.2.0

## 7.5.2

### Patch Changes

- 37bba31: Add collaboration guide

## 7.5.1

### Patch Changes

- 2a5e4a1: Add Core Competency Framework link to Resources page in [#1331](https://github.com/IFRCGo/go-web-app/issues/1331)
- 31eaa97: Add Health Mapping Report to Resources page in [#1331](https://github.com/IFRCGo/go-web-app/issues/1331)
- 4192da1: - Local Units popup, view/edit mode improvements in [#1178](https://github.com/IFRCGo/go-web-app/issues/1178)
  - Remove ellipsize heading option in local units map popup
  - Local units title on popup are now clickable that opens up a modal to show details
  - Added an Edit button to the View Mode for users with edit permissions
  - Users will now see a **disabled grey button** when the content is already validated
- 5c7ab88: Display the public visibility field report to public users in [#1743](https://github.com/IFRCGo/go-web-app/issues/1343)

## 7.5.0

### Minor Changes

- 5845699: Clean up Resources page

## 7.4.2

### Patch Changes

- d734e04: - Fix duplication volunteer label in the Field Report details
  - Fix rating visibility in the Country > NS Overview > Strategic priorities page

## 7.4.1

### Patch Changes

- a4f77ab: Fetch and use latest available WorldBank data in [#571](https://github.com/IFRCGo/go-api/issues/2224)
- ebf033a: Update Technical Competencies Link on the Cash page of the Catalogue of Surge Services in [#1290](https://github.com/IFRCGo/go-web-app/issues/1290)
- 18d0dc9: Use `molnix status` to filter surge alerts in [#2208](https://github.com/IFRCGo/go-api/issues/2208)
- b070c66: Check guest user permission for local units
- 72df1f2: Add new drone icon for UAV team in [#1280](https://github.com/IFRCGo/go-web-app/issues/1280)
- 2ff7940: Link version number to release notes on GitHub in [#1004](https://github.com/IFRCGo/go-web-app/issues/1004)
  Updated @ifrc-go/icons to v2.0.1
- Updated dependencies [72df1f2]
  - @ifrc-go/ui@1.1.6

## 7.4.0

### Minor Changes

- b6bd6aa: Implement Guest User Permission in [#1237](https://github.com/IFRCGo/go-web-app/issues/1237)

## 7.3.13

### Patch Changes

- 453a397: - Update Local Unit map, table and form to match the updated design in [#1178](https://github.com/IFRCGo/go-web-app/issues/1178)
  - Add delete button in Local units table and form
  - Use filter prop in container and remove manual stylings
  - Update size of WikiLink to match height of other action items
  - Add error boundary to BaseMap component
- Updated dependencies [453a397]
  - @ifrc-go/ui@1.1.5

## 7.3.12

### Patch Changes

- ba6734e: Show admin labels in maps in different languages, potentially fixing [#1036](https://github.com/IFRCGo/go-web-app/issues/1036)

## 7.3.11

### Patch Changes

- d9491a2: Fix appeals statistics calculation

## 7.3.10

### Patch Changes

- 3508c83: Add missing validations in DREF forms
- 3508c83: Fix region filter in All Appeals table
- 073fa1e: Remove personal detail for focal point in local units table
- b508475: Add June 2024 Catalogue of Surge Services Updates
- 3508c83: Handle countries with no bounding box
- d9491a2: Fix appeals based statistics calculation
- Updated dependencies [073fa1e]
  - @ifrc-go/ui@1.1.4

## 7.3.9

### Patch Changes

- 49f5410: - Reorder CoS list
  - Update texts in CoS strategic partnerships resource mobilisation

## 7.3.8

### Patch Changes

- 478ab69: Hide contact information from IFRC Presence
- 3fbe60f: Hide add/edit local units on production environment
- 90678ed: Show Organization Type properly in Account Details page

## 7.3.7

### Patch Changes

- 909a5e2: Fix Appeals table for Africa Region
- 5a1ae43: Add presentation mode in local units map
- 96120aa: Fix DREF exports margins and use consistent date format
- 8a4f26d: Avoid crash on country pages for countries without bbox

## 7.3.6

### Patch Changes

- 1b4b6df: Add local unit form
- 2631a9f: Add office type and location information for IFRC delegation office
- 2d7a6a5: - Enable ability to start PER in IFRC supported languages
  - Make PER forms `readOnly` in case of language mismatch
- e4bf098: Fix incorrect statistics for past appeals of a country
- Updated dependencies [0ab207d]
- Updated dependencies [66151a7]
  - @ifrc-go/ui@1.1.3

## 7.3.5

### Patch Changes

- 894a762: Fix seasonal risk score in regional and global risk watch

## 7.3.4

### Patch Changes

- d368ada: Fix GNI per capita in country profile overview

## 7.3.3

### Patch Changes

- 73e1966: Update CoS pages as mentioned in #913
- 179a073: Show all head of delegation under IFRC Presence
- 98d6b62: Fix region operation map to apply filter for Africa

## 7.3.2

### Patch Changes

- f83c12b: Show Local name when available and use English name as fallback for local units data

## 7.3.1

### Patch Changes

- 7f0212b: Integrate mapbox street view for local units map
- Updated dependencies [7f0212b]
  - @ifrc-go/ui@1.1.2

## 7.3.0

### Minor Changes

- 0dffd52: Add table view in NS local units

## 7.2.5

### Patch Changes

- 556766e: - Refetch token list after new token is created
  - Update link for terms and conditions for Montandon

## 7.2.4

### Patch Changes

- 30eac3c: Add option to generate API token for Montandon in the user profile

## 7.2.3

### Patch Changes

- Fix crash due to undefined ICRC presence in country page

## 7.2.2

### Patch Changes

- - Update country risk page sources
  - Update CoS pages
- Updated dependencies [a1c0554]
- Updated dependencies [e9552b4]
  - @ifrc-go/ui@1.1.1

## 7.2.1

### Patch Changes

- Remove personal identifiable information for local units

## 7.2.0

### Minor Changes

- 9657d4b: Update country pages with appropriate source links
- 66fa7cf: Show FDRS data retrieval year in NS indicators
- b69e8e5: Update IFRC legal status link
- 300250a: Show latest strategic plan of National Society under Strategic Priorities
- 9657d4b: Add GO Wiki links for country page sections
- b38d9d9: Improve overall styling of country pages
  - Make loading animation consistent across all pages
  - Make empty message consistent
  - Use ChartContainer and update usage of charting hooks
  - Update BaseMap to extend defaultMapOptions (instead of replacing it)
  - Add an option to provide popupClassName in MapPopup
- 80be711: Rename `Supporting Partners` to `Partners`.
  - Update IFRC legal status link.
  - Update the name of the strategic priorities link to indicate that they were created by the National Society.
- 176e01b: Simplify usage of PER question group in PER assessment form
  - Add min widths in account table columns

## 7.1.5

### Patch Changes

- Updated dependencies
  - @ifrc-go/ui@1.0.0
