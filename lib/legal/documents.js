import { privacyDocument } from "../../components/legal/content/privacy";
import { termsDocument } from "../../components/legal/content/terms";
import { acceptableUseDocument } from "../../components/legal/content/acceptable-use";
import { cookiesDocument } from "../../components/legal/content/cookies";
import { dataProcessingDocument } from "../../components/legal/content/data-processing";

/**
 * @typedef {Object} LegalLocalized
 * @property {string} ar
 * @property {string} en
 */

/**
 * @typedef {Object} LegalSection
 * @property {string} id
 * @property {LegalLocalized} title
 * @property {LegalLocalized[]} [paragraphs]
 * @property {LegalLocalized[]} [list]
 * @property {LegalSection[]} [subsections]
 */

/**
 * @typedef {Object} LegalDocument
 * @property {string} slug
 * @property {string} path
 * @property {LegalLocalized} title
 * @property {LegalLocalized} shortTitle
 * @property {LegalLocalized} description
 * @property {LegalSection[]} sections
 */

/** @typedef {"privacy" | "terms" | "acceptable-use" | "cookies" | "data-processing"} LegalDocSlug */

/** @type {Record<LegalDocSlug, LegalDocument>} */
export const LEGAL_DOCUMENTS = {
  privacy: privacyDocument,
  terms: termsDocument,
  "acceptable-use": acceptableUseDocument,
  cookies: cookiesDocument,
  "data-processing": dataProcessingDocument,
};

/** @param {LegalDocSlug} slug */
export function getLegalDocument(slug) {
  const doc = LEGAL_DOCUMENTS[slug];
  if (!doc) throw new Error(`Unknown legal document: ${slug}`);
  return doc;
}

export function getAllLegalDocuments() {
  return Object.values(LEGAL_DOCUMENTS);
}
