/** The patterns that say a text holds an absolute user path or text that is not English: shared by the repository gate (guard) and skill check --public. */
// The drive form accepts one or two backslashes (JSON escapes them) or a slash, in any case.
export const USER_PATH =
  /(?:[A-Za-z]:(?:\\{1,2}|\/)[Uu][Ss][Ee][Rr][Ss](?:\\{1,2}|\/)|\/Users\/|\/home\/)(?!<|\.\.\.|\$|example\b|user\b)[A-Za-z0-9._-]+/;
/** Chinese, Japanese and Korean text, radicals, compatibility forms, enclosed letters, the marks around it (U+3000 to U+303F) and the full-width forms. */
export const CJK =
  /[\u2e80-\u2fdf\u3000-\u30ff\u3200-\u33ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef\u{20000}-\u{2fa1f}]/u;
/** Text in a script other than Latin: Greek, Cyrillic, Armenian, Hebrew, Arabic, Indic, Thai, Georgian, Hangul jamo and the like. */
export const OTHER_SCRIPT =
  /[\u0370-\u03ff\u0400-\u052f\u0530-\u058f\u0590-\u05ff\u0600-\u077f\u0780-\u07bf\u0900-\u0dff\u0e00-\u109f\u10a0-\u10ff\u1100-\u11ff\u1200-\u139f\u1780-\u18af\u3100-\u312f\ua000-\ua4cf]/;
/** OTHER_SCRIPT without Greek: in English text Greek letters are symbols (a micro sign, pi, a formula), so skill check leaves them alone. */
export const OTHER_SCRIPT_EXCEPT_GREEK = new RegExp(OTHER_SCRIPT.source.replace("\\u0370-\\u03ff", ""));
