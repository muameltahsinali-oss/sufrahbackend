/**
 * Tawlah Template Props Contract — every Template.jsx in templates/<id>/Template.jsx
 * MUST accept exactly these props. The MenuRenderer guarantees they are
 * normalized and stable.
 *
 * @typedef {Object} MenuShape
 * @property {string|number}   [id]
 * @property {string}          [name]
 * @property {string}          [slug]
 * @property {string|null}     [phone]
 * @property {string|null}     [whatsapp]
 * @property {string|null}     [template]
 * @property {string|null}     [mode]
 * @property {Object}          [settings]
 * @property {string|null}     [created_at]
 *
 * @typedef {Object} MenuItemShape
 * @property {string|number} id
 * @property {string}        name
 * @property {string|null}   [description]
 * @property {string|null}   [contents]
 * @property {number|string} price
 * @property {string|null}   [image]
 * @property {boolean}       [available]
 * @property {Array}         [option_groups]
 *
 * @typedef {Object} CategoryShape
 * @property {string|number}     id
 * @property {string}            name
 * @property {MenuItemShape[]}   items
 *
 * @typedef {Object} SectionEntry
 * @property {string}              id      stable id (hero / banner / categories / footer / featured / banner-xxx / featured-xxx)
 * @property {string}              type    'hero'|'banner'|'featuredItems'|'categories'|'footer'
 * @property {boolean}             enabled
 * @property {Object}              [props]
 *
 * @typedef {Object} NormalizedSettings
 * @property {number}                schemaVersion
 * @property {'IQD'}                 currency
 * @property {string}                primaryColor
 * @property {string}                [secondaryColor]
 * @property {string}                [accentColor]
 * @property {'light'}               colorScheme
 * @property {'on'|'off'}            motion
 * @property {'fade'|'none'}         templateTransition
 * @property {boolean}               sectionHighlight
 * @property {'slow'|'normal'|'fast'} animationSpeed
 * @property {'system'|'inter'|'serif'|'mono'} fontFamily
 * @property {'sm'|'md'|'lg'|'xl'|'2xl'} radius
 * @property {'list'|'grid'}         layout
 * @property {'list'|'grid'|'cardscompact'|'appfeed'|'horizontalrails'} [layoutMode]
 * @property {'tabs'|'allonly'|'nested'|'tabswithall'} [categoryMode]
 * @property {{
 *   enabled?: boolean,
 *   style?: 'floating'|'docked'|'minimal',
 *   items?: Array<{id:string,label:string,target:string,enabled?:boolean}>
 * }} [bottomNav]
 * @property {{
 *   type: 'bottom-nav'|'tabs'|'sidebar'|'floating-dock'|'hidden'
 * }} [experienceNavigation]
 * @property {{
 *   type: 'feed'|'magazine'|'bento'|'marketplace'|'story'|'app'
 * }} [layoutEngine]
 * @property {boolean}               showImages
 * @property {'compact'|'normal'|'spacious'} spacing
 * @property {SectionEntry[]}        sections
 * @property {Array<{id: string, name: string, meta?: {type?: string, icon?: string, navigation?: boolean, visibility?: string, navigationOrder?: number, navigationLabel?: string}, sections: SectionEntry[]}>} [pages]
 * @property {string}                [cover]
 * @property {string}                [logo]
 * @property {Object}                [extras]    template-specific opaque bag
 *
 * @typedef {Object} OrderRuntime
 * @property {boolean}            orderingEnabled
 * @property {Function(string)}   addToCart
 * @property {number}             cartCount
 * @property {number}             cartTotal
 * @property {Array}              cartLines
 * @property {Function(boolean)}  setCheckoutOpen
 * @property {boolean}            customizeOpen
 * @property {Object|null}        customizingItem
 * @property {Function()}         closeCustomize
 *
 * @typedef {Object} BuilderApi
 * @property {boolean} enabled
 * @property {boolean} [sortable]
 * @property {string}  [selectedSectionId]
 * @property {Function(string)} [onSelect]
 * @property {Function(number)} [onRequestAddAt]
 * @property {Function(string, Object)} [updateSectionProps]
 * @property {Function(Object)} [updateSettings]
 *
 * @typedef {Object} TemplateProps
 * @property {MenuShape}          menu
 * @property {CategoryShape[]}    categories
 * @property {NormalizedSettings} settings
 * @property {OrderRuntime}       runtime
 * @property {BuilderApi|undefined} builder
 *
 * @typedef {Object} TemplateRegistryEntry
 * @property {string}                    id
 * @property {'full'|'limited'|'custom'} editingMode
 * @property {'builder'|'brand'|'editorial'|'app'|'story'} experienceType
 * @property {'feed'|'magazine'|'bento'|'marketplace'|'story'|'app'} layoutType
 * @property {{colors: boolean, branding: boolean, typography: boolean, pages: boolean, sections: boolean, layoutEditing: boolean}} capabilities
 * @property {React.ComponentType<TemplateProps>} component
 * @property {'starter'|'growth'}    plan
 * @property {{
 *   nameKey: string,
 *   descKey: string,
 *   tags: string[],
 *   categories: ('all'|'fast-food'|'cafe'|'premium'|'creative')[],
 *   previewSrc: string,
 *   previewAlt?: string,
 *   recommended?: boolean,
 *   targeting?: string,
 *   paletteHint?: string[],
 *   tone?: 'light'|'dark'|'neon'
 * }}                                    meta
 * @property {Partial<NormalizedSettings>} defaultSettings
 * @property {Array<{
 *   kind: 'text'|'textarea'|'color'|'image'|'select'|'items-picker'|'number'|'key-value-list',
 *   path: string,
 *   label: string,
 *   section?: string,
 *   options?: Array<{value: string, label: string}>,
 *   keys?: string[]
 * }>}                                   editableFields
 * @property {string[]}                  [aliases]
 */

export {};
