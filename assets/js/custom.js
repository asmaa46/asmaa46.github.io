document.addEventListener('DOMContentLoaded', function () {

  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const clearBtn = document.getElementById('clearBtn');
  const resultBox = document.getElementById('resultBox');
  const formOutput = document.getElementById('formOutput');
  const averageOutput = document.getElementById('averageOutput');

  const fieldNames = ['firstName', 'lastName', 'email', 'phone', 'address', 'rating1', 'rating2', 'rating3'];
  const fields = {};
  const touched = {};
  fieldNames.forEach(function (name) {
    fields[name] = document.getElementById(name);
    touched[name] = false;
  });

  /* ---------- Validation rules (COMPLEMENTARY 1) ---------- */
  const lettersOnly = /^\p{L}+$/u;                    // letters only (also Lithuanian letters)
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phonePattern = /^\+370 6\d{2} \d{5}$/;        // +370 6xx xxxxx
  const ratingPattern = /^(10|[1-9])$/;               // whole number 1-10

  function getError(name) {
    const value = fields[name].value.trim();

    switch (name) {
      case 'firstName':
      case 'lastName': {
        const label = name === 'firstName' ? 'First name' : 'Last name';
        if (value === '') return label + ' is required.';
        if (!lettersOnly.test(value)) return label + ' may contain letters only.';
        return '';
      }
      case 'email':
        if (value === '') return 'Email address is required.';
        if (!emailPattern.test(value)) return 'Enter a valid email, for example name@mail.com.';
        return '';
      case 'phone':
        if (value === '') return 'Phone number is required.';
        if (!phonePattern.test(value)) return 'Use the format +370 6xx xxxxx.';
        return '';
      case 'address':
        if (value === '') return 'Address is required.';
        return '';
      default: // rating1, rating2, rating3
        if (value === '') return 'This rating is required.';
        if (!ratingPattern.test(value)) return 'Enter a whole number from 1 to 10.';
        return '';
    }
  }

  /* Show or hide the error of one field */
  function showFieldError(name) {
    const input = fields[name];
    const errorBox = document.getElementById(name + '-error');
    const message = getError(name);

    input.classList.remove('field-invalid', 'field-valid');
    errorBox.textContent = '';
    input.removeAttribute('aria-invalid');

    if (!touched[name]) return;

    if (message) {
      input.classList.add('field-invalid');
      input.setAttribute('aria-invalid', 'true');
      errorBox.textContent = message;
    } else {
      input.classList.add('field-valid');
    }
  }

  /* MANDATORY 6 + COMPLEMENTARY 1e: submit is enabled only if every field is filled and valid */
  function updateSubmitState() {
    const hasProblem = fieldNames.some(function (name) {
      return getError(name) !== '';
    });
    submitBtn.disabled = hasProblem;
  }

  /* ---------- Phone formatting (COMPLEMENTARY 2) ---------- */
  function formatPhone(raw) {
    let digits = raw.replace(/\D/g, '');              // keep digits only

    if (digits.startsWith('370')) {
      digits = digits.slice(3);                       // country code is added automatically
    } else if (digits.startsWith('8')) {
      digits = digits.slice(1);                       // national prefix 8 6xx xxxxx
    }

    digits = digits.slice(0, 8);                      // limit length: 8 digits after +370
    if (digits.length === 0) return '';

    let result = '+370 ' + digits.slice(0, 3);
    if (digits.length > 3) {
      result += ' ' + digits.slice(3);
    }
    return result;
  }

  /* ---------- Real-time listeners ---------- */
  fieldNames.forEach(function (name) {
    const input = fields[name];

    ['input', 'change'].forEach(function (eventName) {
      input.addEventListener(eventName, function () {
        if (name === 'phone') {
          input.value = formatPhone(input.value);
        }
        touched[name] = true;
        showFieldError(name);
        updateSubmitState();
      });
    });

    input.addEventListener('blur', function () {
      touched[name] = true;
      showFieldError(name);
    });
  });

  /* ---------- Output (MANDATORY 4d and 5) ---------- */
  function addLine(parent, text, className) {
    const line = document.createElement('div');
    line.className = className || 'result-line';
    line.textContent = text;
    parent.appendChild(line);
  }

  function displayData(data) {
    formOutput.textContent = '';
    addLine(formOutput, 'First name: ' + data.firstName);
    addLine(formOutput, 'Last name: ' + data.lastName);
    addLine(formOutput, 'Email: ' + data.email);
    addLine(formOutput, 'Phone number: ' + data.phone);
    addLine(formOutput, 'Address: ' + data.address);
    addLine(formOutput, 'Rating 1: ' + data.rating1);
    addLine(formOutput, 'Rating 2: ' + data.rating2);
    addLine(formOutput, 'Rating 3: ' + data.rating3);
  }

  function displayAverage(data) {
    const average = (data.rating1 + data.rating2 + data.rating3) / 3;
    averageOutput.textContent = data.firstName + ' ' + data.lastName + ': ' + average.toFixed(2);
  }

  /* ---------- Submit (MANDATORY 4) ---------- */
  form.addEventListener('submit', function (event) {
    event.preventDefault();                           // 4a: no page reload

    fieldNames.forEach(function (name) {
      touched[name] = true;
      showFieldError(name);
    });
    if (fieldNames.some(function (name) { return getError(name) !== ''; })) {
      updateSubmitState();
      return;
    }

    // 4b: collect all values in one object
    const formData = {
      firstName: fields.firstName.value.trim(),
      lastName: fields.lastName.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      address: fields.address.value.trim(),
      rating1: Number(fields.rating1.value),
      rating2: Number(fields.rating2.value),
      rating3: Number(fields.rating3.value)
    };

    console.log(formData);                            // 4c: console output
    displayData(formData);                            // 4d: show on the page
    displayAverage(formData);                         // 5: average rating
    resultBox.hidden = false;
  });

  /* ---------- Clear button (COMPLEMENTARY 3) ---------- */
  clearBtn.addEventListener('click', function () {
    form.reset();
    fieldNames.forEach(function (name) {
      touched[name] = false;
      showFieldError(name);
    });
    formOutput.textContent = '';
    averageOutput.textContent = '';
    resultBox.hidden = true;
    updateSubmitState();
  });

  updateSubmitState();                                // button starts disabled
});