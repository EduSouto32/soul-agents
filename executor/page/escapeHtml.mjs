// Text and data inside a page. Pure functions.
const ENTITIES = Object.freeze({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" });

export const escapeHtml = (text) => String(text).replaceAll(/[&<>"']/g, (character) => ENTITIES[character]);

/** JSON that can go inside a <script>: "<" would let a text close the tag. */
export const jsonForScript = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");
