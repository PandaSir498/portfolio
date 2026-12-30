window.setupContactForm = () => {
  const submitButton = q('button[type="submit"]', elements.contactForm);
  const statusContainer = elements.formStatus.parentElement;
  let pendingDelivery = null;
  let lastSubmittedAt = 0;
  const cooldownKey = 'portfolio-inquiry-sent-at';
  try { lastSubmittedAt = Number(sessionStorage.getItem(cooldownKey)) || 0; } catch {}
  // Hidden bot trap: no layout, label, focus stop, or accessibility-tree entry.
  const spamField = document.createElement('input');
  Object.assign(spamField, { type: 'text', name: 'website', hidden: true, tabIndex: -1, autocomplete: 'off' });
  spamField.setAttribute('aria-hidden', 'true');
  elements.contactForm.append(spamField);
  const limits = { fname: 120, lname: 120, email: 254, message: 6000 };
  Object.entries(limits).forEach(([id, length]) => { q(`#${id}`, elements.contactForm).maxLength = length; });

  const showFormMessage = (message, success = true) => {
    elements.formStatus.textContent = message;
    elements.formStatus.classList.add('visible');
    elements.formStatus.style.color = success ? 'var(--accent)' : 'var(--accent2)';
  };

  const required = qa('[required]', elements.contactForm);
  function validationError(field) {
    const value = field.value.trim();
    if (!value) return 'Please fill in this field.';
    if (field.id === 'email' && (value.length > limits.email || !field.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
      return 'Please enter a valid email address.';
    }
    if (field.id === 'message') {
      if (value.length < field.minLength) return 'Please use at least ' + field.minLength + ' characters.';
      if (value.length > limits.message) return 'Please keep your project details within 6,000 characters.';
    } else if (field.id === 'fname' || field.id === 'lname') {
      if (value.length > limits[field.id] || /[\u0000-\u001f\u007f]/.test(value)) {
        return 'Please enter a name of 120 characters or fewer.';
      }
    }
    return '';
  }

  function clearStatus() {
    elements.formStatus.classList.remove('visible');
    elements.formStatus.textContent = '';
    if (elements.formStatus.parentElement !== statusContainer) statusContainer.append(elements.formStatus);
  }

  function clearError(field) {
    if (field.getAttribute('aria-describedby') === 'formStatus') clearStatus();
    document.getElementById(field.id + '-hint')?.remove();
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  }

  function validate(field, submitting = false) {
    clearError(field);
    const error = validationError(field);
    if (!error) return true;
    field.setAttribute('aria-invalid', 'true');
    if (submitting) {
      field.after(elements.formStatus);
      showFormMessage(error, false);
      field.setAttribute('aria-describedby', 'formStatus');
      field.focus();
    } else {
      const hint = document.createElement('small');
      hint.id = field.id + '-hint';
      hint.className = 'field-error';
      hint.textContent = error;
      field.after(hint);
      field.setAttribute('aria-describedby', hint.id);
    }
    return false;
  }

  elements.contactForm.addEventListener('submit', event => {
    event.preventDefault();
    if (submitButton.disabled) return;
    if (pendingDelivery) {
      showFormMessage('Your previous submission is still pending. Please email me directly before trying again.', false);
      return;
    }
    clearStatus();
    required.forEach(clearError);
    if (!required.every(field => validate(field, true))) return;

    const firstName = q('#fname', elements.contactForm).value.trim();
    const lastName = q('#lname', elements.contactForm).value.trim();
    const email = q('#email', elements.contactForm).value.trim();
    const service = q('#service', elements.contactForm).value.trim();
    const budget = q('#budget', elements.contactForm).value.trim();
    const message = q('#message', elements.contactForm).value.trim();

    if (spamField.value.trim()) {
      showFormMessage('Unable to send your message right now. Please try again or email me directly.', false);
      return;
    }
    if (Date.now() - lastSubmittedAt < 30000) {
      showFormMessage('Please wait a moment before sending another message, or email me directly.', false);
      return;
    }

    // Send via EmailJS
    // If EmailJS fails, we show the real error in console and a helpful UI message.
    if (navigator.onLine === false || typeof emailjs === 'undefined' || !emailjs || typeof emailjs.send !== 'function') {
      showFormMessage('The contact service is unavailable. Please email me directly instead.', false);
      return;
    }
    const originalButtonMarkup = submitButton.innerHTML;
    const fields = qa('input, textarea, select', elements.contactForm).filter(field => !field.disabled);
    const submittedValues = fields.map(field => field.value);
    elements.contactForm.setAttribute('aria-busy', 'true');
    fields.forEach(field => { field.disabled = true; });
    submitButton.disabled = true;
    submitButton.textContent = 'Sending message…';
    const enableForm = () => {
      elements.contactForm.removeAttribute('aria-busy');
      fields.forEach(field => { field.disabled = false; });
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonMarkup;
    };
    const campaign = { ...campaignAttribution };
    const campaignLines = CAMPAIGN_KEYS.filter(key => campaign[key]).map(key => `${key}: ${campaign[key]}`);
    const enquirySummary = [
      'NEW PROJECT ENQUIRY',
      '',
      `Name: ${firstName} ${lastName}`,
      `Email: ${email}`,
      `Service needed: ${service || 'Not specified'}`,
      `Project budget: ${budget || 'Not specified'}`,
      '',
      'Project details:',
      message,
      ...(campaignLines.length ? ['', 'Campaign attribution:', ...campaignLines] : []),
    ].join('\n');
    // A single send: never retry an uncertain delivery automatically.
    const delivery = Promise.resolve().then(() => emailjs.send(
        'service_qlu3o95',
        'template_ut7g5rl',
        {
          first_name: firstName,
          last_name: lastName,
          email: email,
          service: service || '',
          budget: budget || '',
          ...campaign,
          // The EmailJS template currently displays {{message}}. Including the
          // structured summary here makes every detail visible without relying
          // on optional template variables.
          message: enquirySummary,
        }
      ));
    pendingDelivery = delivery;
    // Allow editing after a timeout, but keep listening for the original result.
    const deliveryTimer = setTimeout(() => {
      enableForm();
      showFormMessage('Delivery could not be confirmed. Please email me directly before trying again.', false);
    }, 20000);
    delivery.then(() => {
      lastSubmittedAt = Date.now();
      try { sessionStorage.setItem(cooldownKey, String(lastSubmittedAt)); } catch {}
      window.dispatchEvent(new CustomEvent('portfolio:inquiry-sent', { detail: { ...campaign } }));
      const changed = fields.some((field, index) => field.value !== submittedValues[index]);
      if (!changed) elements.contactForm.reset();
      showFormMessage(changed ? 'Your earlier message was sent. Your new edits are still here.' : '✓ Message sent successfully!');
    }, error => {
      console.error('EmailJS send error:', error);
      showFormMessage('Unable to send your message right now. Please try again or email me directly.', false);
    }).finally(() => {
      clearTimeout(deliveryTimer);
      pendingDelivery = null;
      enableForm();
    });
  });

  submitButton.disabled = false;
  // Editing another field must not dismiss the submitted field's error.
  const checked = new Set();
  required.forEach(field => {
    field.addEventListener('blur', () => {
      if (field.disabled || field.getAttribute('aria-describedby') === 'formStatus') return;
      checked.add(field);
      validate(field);
    });
  });
  elements.contactForm.addEventListener('input', event => {
    const field = event.target;
    if (elements.formStatus.parentElement === statusContainer && !pendingDelivery) clearStatus();
    if (checked.has(field)) validate(field);
    else if (field.getAttribute('aria-describedby') === 'formStatus') clearError(field);
  }, true);
  elements.contactForm.addEventListener('reset', () => {
    checked.clear();
    required.forEach(clearError);
    clearStatus();
  });
};
