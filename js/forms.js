/*
 * MHE Media forms (contact + newsletter).
 * Replaces the old PHP mailer, which can't run on static hosting.
 *
 * Submissions are delivered by FormSubmit (https://formsubmit.co), a free service.
 * Put the inbox that should receive messages below. The first message sent
 * triggers a one-time "activate" email from FormSubmit to that inbox. Click it once.
 */
var MHE_FORM_EMAIL = "coinvest518@gmail.com"; // inbox that receives form messages
var MHE_FALLBACK_EMAIL = "mhe@mildhighent.com";

(function () {
  function notify(form, text, ok) {
    var out = document.getElementById("form-output-global");
    var html = '<p><span class="icon text-middle mdi ' + (ok ? 'mdi-check' : 'mdi-alert-outline') + ' icon-xxs"></span><span>' + text + '</span></p>';
    if (out) {
      out.innerHTML = html;
      out.classList.add("active");
      setTimeout(function () { out.classList.remove("active"); }, 5000);
    } else {
      alert(text);
    }
  }

  function collect(form) {
    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.name && el.value) data[el.name] = el.value.trim();
    });
    return data;
  }

  document.querySelectorAll("form.js-mhe-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        notify(form, "Please fill in the required fields with a valid e-mail.", false);
        var bad = form.querySelector(":invalid");
        if (bad) bad.focus();
        return;
      }
      var data = collect(form);
      var name = form.getAttribute("data-form-name") || "Website form";
      data._subject = "MHE Media: " + name;
      data._template = "table";
      data._captcha = "false";
      data.page = location.href;

      if (!MHE_FORM_EMAIL) {
        // No inbox set yet: hand the message to the visitor's e-mail app instead.
        var body = Object.keys(data).filter(function (k) { return k.charAt(0) !== "_"; })
          .map(function (k) { return k + ": " + data[k]; }).join("\n");
        location.href = "mailto:" + MHE_FALLBACK_EMAIL + "?subject=" + encodeURIComponent(data._subject) + "&body=" + encodeURIComponent(body);
        return;
      }

      var btn = form.querySelector("button[type=submit]");
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = "Sending..."; }
      fetch("https://formsubmit.co/ajax/" + encodeURIComponent(MHE_FORM_EMAIL), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        var ok = res && (res.success === true || res.success === "true");
        notify(form, ok ? (name === "Newsletter signup" ? "You're subscribed. Welcome to MHE!" : "Thanks! We'll get back to you within 48 hours.")
                        : "Something went wrong. Please try again or e-mail us directly.", ok);
        if (ok) form.reset();
      }).catch(function () {
        notify(form, "Couldn't send right now. Please try again or e-mail us directly.", false);
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || "Send"; }
      });
    });
  });
})();
