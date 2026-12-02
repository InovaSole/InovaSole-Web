/* ==========================================================================
   InovaSole — contact.js
   Form validation and FormSubmit AJAX delivery.

   Backend contract (must not change):
     endpoint  https://formsubmit.co/ajax/469afa659f72bcad3911eb48faa24648
     fallback  https://formsubmit.co/469afa659f72bcad3911eb48faa24648
     fields    jméno, email, předmět, zpráva
     hidden    _subject, _template=box, _honey, _captcha=false
   ========================================================================== */

import { t, onLangChange } from "./i18n.js";

const ENDPOINT = "https://formsubmit.co/ajax/469afa659f72bcad3911eb48faa24648";
const TIMEOUT_MS = 15000;

const form = document.getElementById("contact-form");
const panel = document.getElementById("form-panel");
const success = document.getElementById("form-success");
const submit = document.getElementById("contact-submit");
const submitLabel = document.getElementById("contact-submit-label");
const spinner = document.getElementById("contact-spinner");
const formError = document.getElementById("form-error");
const subjectHidden = document.getElementById("contact-subject");

if (form && panel && success && submit) {
  let inFlight = false;
  let touched = { name: false, email: false, subject: false, message: false };

  const fields = {
    name: {
      input: document.getElementById("f-jmeno"),
      wrap: document.getElementById("f-jmeno-field"),
      msg: document.getElementById("f-jmeno-msg"),
      requiredKey: "name.required",
      validate: validateName,
    },
    email: {
      input: document.getElementById("f-email"),
      wrap: document.getElementById("f-email-field"),
      msg: document.getElementById("f-email-msg"),
      requiredKey: "email.required",
      validate: validateEmail,
    },
    subject: {
      input: document.getElementById("f-predmet"),
      wrap: document.getElementById("f-predmet-field"),
      msg: document.getElementById("f-predmet-msg"),
      requiredKey: "subject.required",
      validate: validateSubject,
    },
    message: {
      input: document.getElementById("f-zprava"),
      wrap: document.getElementById("f-zprava-field"),
      msg: document.getElementById("f-zprava-msg"),
      requiredKey: "message.required",
      validate: validateMessage,
    },
  };

  /* ------------------------------------------------------------------------
     Validation — same rules as the previous implementation, new messages.
     ------------------------------------------------------------------------ */

  const NAME_CHARS = /^[abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZáčďéěíňóřšťůúýžÁČĎÉĚÍŇÓŘŠŤŮÚÝŽ -]+$/;
  const LOCAL_CHARS = /^(?!.*\.\.)[a-zA-Z0-9._+-]+$/;
  const DOMAIN = /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/;
  const TLD = /^[a-zA-Z]{2,}$/;

  function validateName(value) {
    const name = value.trim();
    if (name === "") return { ok: false, key: null };
    if (name.length > 100) return { ok: false, key: "name.long" };
    if (!NAME_CHARS.test(name)) return { ok: false, key: "name.chars" };
    if (name.includes("  ")) return { ok: false, key: "name.spaces" };

    const words = name.split(" ");
    if (words.length < 2) return { ok: false, key: "name.words.min" };
    if (words.length > 4) return { ok: false, key: "name.words.max" };
    if (words.some((word) => word.length < 2)) return { ok: false, key: "name.word.short" };

    return { ok: true, key: null };
  }

  function validateEmail(value) {
    const email = value.trim();
    if (email === "") return { ok: false, key: null };
    if (email.includes(" ")) return { ok: false, key: "email.spaces" };

    const ats = (email.match(/@/g) || []).length;
    if (ats === 0) return { ok: false, key: "email.noAt" };
    if (ats > 1) return { ok: false, key: "email.manyAt" };

    if (email.length < 6) return { ok: false, key: "email.short" };
    if (email.length > 254) return { ok: false, key: "email.long" };

    const parts = email.split("@");
    if (parts.length !== 2) return { ok: false, key: "email.manyAt" };

    const local = parts[0].trim();
    if (local === "") return { ok: false, key: "email.localEmpty" };
    if (local.startsWith(".") || local.endsWith(".")) return { ok: false, key: "email.localDots" };
    if (!LOCAL_CHARS.test(local)) return { ok: false, key: "email.localChars" };

    const domain = parts[1].trim();
    if (domain === "") return { ok: false, key: "email.domainEmpty" };
    if (!DOMAIN.test(domain)) return { ok: false, key: "email.domainFormat" };

    const tld = domain.split(".").pop();
    if (!TLD.test(tld)) return { ok: false, key: "email.tld" };

    return { ok: true, key: null };
  }

  function validateSubject(value) {
    const subject = value.trim();
    if (subject === "") return { ok: false, key: null };
    if (subject.length < 3) return { ok: false, key: "subject.short" };
    if (subject.length > 120) return { ok: false, key: "subject.long" };
    return { ok: true, key: null };
  }

  function validateMessage(value) {
    const message = value.trim();
    if (message === "") return { ok: false, key: null };
    if (message.length < 15) return { ok: false, key: "message.short" };
    if (message.length > 5000) return { ok: false, key: "message.long" };
    return { ok: true, key: null };
  }

  /* ------------------------------------------------------------------------
     Field UI
     ------------------------------------------------------------------------ */

  function paint(field, result, { showError = true } = {}) {
    const hasValue = field.input.value.trim() !== "";
    const invalid = !result.ok && hasValue;

    field.wrap.classList.toggle("is-valid", result.ok && hasValue);
    field.wrap.classList.toggle("is-invalid", invalid && showError);

    if (invalid && showError && result.key) {
      field.msg.textContent = t(result.key);
      field.input.setAttribute("aria-invalid", "true");
    } else {
      field.msg.textContent = "";
      field.input.removeAttribute("aria-invalid");
    }
  }

  function validateField(field) {
    const result = field.validate(field.input.value);
    paint(field, result);
    return result;
  }

  Object.entries(fields).forEach(([key, field]) => {
    if (!field.input || !field.wrap) return;

    field.input.addEventListener("blur", () => {
      touched[key] = field.input.value.trim() !== "";
      if (touched[key]) validateField(field);
      else {
        field.wrap.classList.remove("is-valid", "is-invalid");
        field.msg.textContent = "";
        field.input.removeAttribute("aria-invalid");
      }
    });

    field.input.addEventListener("input", () => {
      if (touched[key]) validateField(field);
    });
  });

  function clearErrors() {
    formError.textContent = "";
  }

  function setLoading(loading) {
    submit.disabled = loading;
    form.setAttribute("aria-busy", String(loading));
    if (spinner) spinner.hidden = !loading;
    if (submitLabel) {
      submitLabel.textContent = loading ? t("contact.form.sending") : t("contact.form.submit");
    }
  }

  function showError(message) {
    formError.textContent = message;
  }

  function showSuccess() {
    panel.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: false });
  }

  /* ------------------------------------------------------------------------
     Submit
     ------------------------------------------------------------------------ */

  async function send(formData) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
    let response;

    try {
      response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
        signal: controller.signal,
      });
    } catch (error) {
      return { ok: false, key: "form.network" };
    } finally {
      window.clearTimeout(timer);
    }

    if (!response.ok) return { ok: false, key: "form.server" };

    let data = null;
    try {
      const text = await response.text();
      data = text ? JSON.parse(text) : null;
    } catch (error) {
      data = null;
    }

    if (data && (data.success === true || data.success === "true")) return { ok: true };

    return { ok: false, key: "form.server" };
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (inFlight) return;

    clearErrors();

    let firstInvalid = null;
    let valid = true;

    Object.entries(fields).forEach(([key, field]) => {
      if (!field.input) return;
      const result = field.validate(field.input.value);
      let messageKey = result.key;

      if (field.input.value.trim() === "") messageKey = field.requiredKey;
      else if (!result.ok) messageKey = result.key;

      paint(field, result, { showError: Boolean(messageKey) });

      if (messageKey) {
        field.msg.textContent = t(messageKey);
        field.input.setAttribute("aria-invalid", "true");
        valid = false;
        if (!firstInvalid) firstInvalid = field.input;
      }
    });

    if (!valid) {
      // Match the previous behaviour: once a submit has failed, every field
      // re-validates live while the visitor fixes it.
      Object.keys(touched).forEach((key) => {
        touched[key] = true;
      });
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    inFlight = true;
    clearErrors();
    setLoading(true);

    const subject = fields.subject.input.value.trim();
    if (subjectHidden) subjectHidden.value = `Web - formulář: ${subject}`;

    const formData = new FormData(form);

    // DOM work stays outside the request error path: a UI exception must never
    // be reported as a delivery failure.
    const result = await send(formData);

    if (!result.ok) {
      inFlight = false;
      setLoading(false);
      showError(t(result.key || "form.server"));
      return;
    }

    inFlight = false;
    showSuccess();
  });

  /* Switching language clears transient messages so they never mix languages. */
  onLangChange(() => {
    clearErrors();
    const reset = (field) => {
      field.msg.textContent = "";
      field.wrap.classList.remove("is-valid", "is-invalid");
      field.input.removeAttribute("aria-invalid");
    };
    Object.values(fields).forEach((field) => field.input && reset(field));
    if (!inFlight) setLoading(false);
  });
}
