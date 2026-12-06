// Documentation only: JSDoc typedefs for data/products.json and data/industries.json.
// scripts/check_registry.py enforces this shape. Nothing imports this file.

/**
 * @typedef {'ai-first'|'ai-enhanced'|'traditional'} AIClassification
 * @typedef {'planned'|'in-progress'|'complete'} BuildStatus
 * @typedef {'sidebar'|'topnav'|'icon-rail'|'split-map'|'console-dark'|'mobile-frame'|'workspace-tabs'|'consumer-web'} ShellLayout
 * @typedef {'editorial'|'split-hero'|'product-shot'|'metrics-led'|'map-led'|'story'|'enterprise'|'consumer-app'} LandingComposition
 * @typedef {'standard'|'compact'|'display-heavy'|'uppercase-labels'|'tabular-data'|'large-numerals'|'tight-headlines'} TypeStyle
 *   Seven type styles (the spec lists five): two industries have seven products and each product in an industry
 *   needs its own type style. See docs/DECISIONS.md.
 *
 * @typedef {Object} ProductTheme
 * @property {string} primary
 * @property {string} secondary
 * @property {string} accent
 * @property {string} background
 * @property {string} surface
 * @property {string} border
 * @property {string} text
 * @property {string} mutedText
 * @property {string} onPrimary    text colour on primary buttons (chosen for >= 4.5:1)
 * @property {string} primaryInk   primary used as text/links on light surfaces (darkened when primary is too light)
 * @property {'light'|'dark'} mode
 * @property {TypeStyle} typeStyle how Arial is used; the font never changes
 * @property {'none'|'sm'|'md'} radius
 * @property {'compact'|'comfortable'} density
 *
 * @typedef {Object} Product
 * @property {number} id                 1-111
 * @property {string} slug               folder name under /demos
 * @property {string} name               original brand name
 * @property {string} tagline
 * @property {{problem:string, solution:string, outcomes:{label:string,value:string}[]}} story
 * @property {{step:string, viewKey:string}[]} demoTour   3-6 steps
 * @property {string} industry           industry slug
 * @property {string} description        <= 160 chars
 * @property {string} longDescription
 * @property {string[]} keywords
 * @property {AIClassification} aiClassification
 * @property {string[]} aiFeatures
 * @property {string} reference          INTERNAL ONLY: never rendered; removed from dist/ by scripts/build.py
 * @property {ProductTheme} theme
 * @property {{kind:'wordmark'|'monogram'|'symbol+wordmark', text:string, symbol?:string}} brandMark
 * @property {{image?:string, alt:string}} preview
 * @property {boolean} featured
 * @property {{title:string, description:string, icon:string}[]} features
 * @property {string[]} benefits
 * @property {string[]} targetCustomers
 * @property {{composition:LandingComposition, sections:string[]}} landing
 * @property {{shell:ShellLayout, views:{key:string,label:string,icon:string,module:string,description:string}[], heroWorkflow:string, personas?:string[]}} app
 * @property {{mode:'one-click'|'login', demoUser:{name:string,email:string,role:string}}} demo
 * @property {{title:string, columns:string[], rows:string[][]}} sample   seed rows for the landing-page interface preview
 * @property {BuildStatus} buildStatus
 *
 * @typedef {Object} Industry
 * @property {string} slug
 * @property {string} name
 * @property {string} description
 * @property {string} icon     symbol id in assets/icons/industries.svg
 * @property {string} accent
 * @property {'live'|'planned'} status
 */
export {};
