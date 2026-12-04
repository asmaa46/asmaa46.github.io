document.addEventListener('DOMContentLoaded', function () {

function removePreloader() {
  const preloader = document.getElementById('preloader');
  if (preloader) preloader.remove();
}
window.addEventListener('load', removePreloader);
setTimeout(removePreloader, 4000);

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

  const lettersOnly = /^\p{L}+$/u;                  
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phonePattern = /^\+370 6\d{2} \d{5}$/;      
  const ratingPattern = /^(10|[1-9])$/;              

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
      default: 
        if (value === '') return 'This rating is required.';
        if (!ratingPattern.test(value)) return 'Enter a whole number from 1 to 10.';
        return '';
    }
  }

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

  function updateSubmitState() {
    const hasProblem = fieldNames.some(function (name) {
      return getError(name) !== '';
    });
    submitBtn.disabled = hasProblem;
  }

  function formatPhone(raw) {
    let digits = raw.replace(/\D/g, '');           

    if (digits.startsWith('370')) {
      digits = digits.slice(3);                 
    } else if (digits.startsWith('8')) {
      digits = digits.slice(1);                    
    }

    digits = digits.slice(0, 8);                    
    if (digits.length === 0) return '';

    let result = '+370 ' + digits.slice(0, 3);
    if (digits.length > 3) {
      result += ' ' + digits.slice(3);
    }
    return result;
  }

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

    console.log(formData);                           
    displayData(formData);                            
    displayAverage(formData);                        
    resultBox.hidden = false;
  });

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

  updateSubmitState();                              
});

   LW12 - Interactive skill progress module

document.addEventListener('DOMContentLoaded', function () {

  const board = document.getElementById('skillBoard');
  if (!board) return;

  /* ---------- Data ---------- */
  const STATUSES = ['Planned', 'In Progress', 'Completed'];
  const STORAGE_KEY = 'cvSkillBoardData';

  // Level and rank table (same as in LW10)
  const LEVELS = [
    { level: 1, min: 0,   rank: 'Beginner' },
    { level: 2, min: 50,  rank: 'Trainee' },
    { level: 3, min: 150, rank: 'Specialist' },
    { level: 4, min: 300, rank: 'Professional' }
  ];

  const LIST_IDS = {
    'Planned': 'list-planned',
    'In Progress': 'list-progress',
    'Completed': 'list-completed'
  };
  const COUNT_IDS = {
    'Planned': 'count-planned',
    'In Progress': 'count-progress',
    'Completed': 'count-completed'
  };
  const BADGE_CLASSES = {
    'Planned': 'status-planned',
    'In Progress': 'status-progress',
    'Completed': 'status-completed'
  };

  function getDefaultSkills() {
    return [
      { id: 1, name: 'Digital Signal Processing', status: 'Planned',     xp: 40 },
      { id: 2, name: 'JavaScript',                status: 'Planned',     xp: 30 },
      { id: 3, name: 'PCB Design in KiCad',       status: 'In Progress', xp: 70 },
      { id: 4, name: 'Embedded Systems',          status: 'In Progress', xp: 80 },
      { id: 5, name: 'C++ Programming',           status: 'Completed',   xp: 60 },
      { id: 6, name: 'Python',                    status: 'Completed',   xp: 50 },
      { id: 7, name: 'MATLAB',                    status: 'Completed',   xp: 40 },
      { id: 8, name: 'HTML and CSS',              status: 'Completed',   xp: 30 }
    ];
  }

Local Storage 
  function saveSkills() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
    } catch (error) {
      console.warn('Could not save skills to Local Storage.', error);
    }
  }

  function loadSkills() {
    const defaults = getDefaultSkills();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const isValid =
          Array.isArray(parsed) &&
          parsed.length === defaults.length &&
          parsed.every(function (item) {
            return item &&
              typeof item.name === 'string' &&
              typeof item.xp === 'number' &&
              STATUSES.includes(item.status);
          });
        if (isValid) return parsed;
      }
    } catch (error) {
      console.warn('Could not read skills from Local Storage.', error);
    }
    return defaults;                                  // no saved data: use initial states
  }

  let skills = loadSkills();

  /* ---------- Calculations ---------- */
 
  function getTotalXp() {
    return skills.reduce(function (sum, skill) {
      return skill.status === 'Completed' ? sum + skill.xp : sum;
    }, 0);
  }

  function getLevelInfo(xp) {
    let current = LEVELS[0];
    LEVELS.forEach(function (item) {
      if (xp >= item.min) current = item;
    });

    const next = LEVELS[current.level] || null;      
    let progress = 100;                               
    if (next) {
      progress = ((xp - current.min) / (next.min - current.min)) * 100;
    }
    return { level: current.level, rank: current.rank, next: next, progress: progress };
  }

  function createSkillCard(skill) {
    const card = document.createElement('article');
    card.className = 'skill-card';
    card.dataset.id = skill.id;

    const title = document.createElement('h4');
    title.textContent = skill.name;

    const meta = document.createElement('div');
    meta.className = 'skill-meta';

    const badge = document.createElement('span');
    badge.className = 'skill-status ' + BADGE_CLASSES[skill.status];
    badge.textContent = skill.status;

    const xp = document.createElement('span');
    xp.className = 'skill-xp';
    xp.textContent = '+' + skill.xp + ' XP';

    meta.appendChild(badge);
    meta.appendChild(xp);

    const select = document.createElement('select');
    select.className = 'status-select';
    select.setAttribute('aria-label', 'Change status of ' + skill.name);
    STATUSES.forEach(function (status) {
      const option = document.createElement('option');
      option.value = status;
      option.textContent = status;
      if (status === skill.status) option.selected = true;
      select.appendChild(option);
    });

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(select);
    return card;
  }

  function renderSkillCards() {
    STATUSES.forEach(function (status) {
      const list = document.getElementById(LIST_IDS[status]);
      const count = document.getElementById(COUNT_IDS[status]);
      const skillsInStatus = skills.filter(function (skill) {
        return skill.status === status;
      });

      list.textContent = '';
      skillsInStatus.forEach(function (skill) {
        list.appendChild(createSkillCard(skill));
      });

      if (skillsInStatus.length === 0) {
        const note = document.createElement('p');
        note.className = 'empty-note';
        note.textContent = 'No skills here yet.';
        list.appendChild(note);
      }
      count.textContent = skillsInStatus.length;
    });
  }

  function updateProgressInfo() {
    const xp = getTotalXp();
    const info = getLevelInfo(xp);
    const percent = Math.round(info.progress);

    document.getElementById('xpTotal').textContent = xp;
    document.getElementById('xpLevel').textContent = info.level;
    document.getElementById('xpRank').textContent = info.rank;

    document.getElementById('xpBarFill').style.width = percent + '%';
    document.getElementById('xpBar').setAttribute('aria-valuenow', percent);

    const text = document.getElementById('xpBarText');
    if (info.next) {
      text.textContent = xp + ' XP - ' + (info.next.min - xp) +
        ' XP to Level ' + info.next.level + ' (' + info.next.rank + ')';
    } else {
      text.textContent = xp + ' XP - maximum level reached';
    }
  }

  function updateStatistics() {
    const total = skills.length;
    const completed = skills.filter(function (skill) {
      return skill.status === 'Completed';
    }).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statCompleted').textContent = completed;
    document.getElementById('statPercent').textContent = percent + '%';
  }

  function updateAll() {
    renderSkillCards();
    updateProgressInfo();
    updateStatistics();
  }

  function changeSkillStatus(id, newStatus) {
    const skill = skills.find(function (item) { return item.id === id; });
    if (!skill || !STATUSES.includes(newStatus)) return;

    skill.status = newStatus;
    saveSkills();                                    
    updateAll();                                    
    const moved = board.querySelector('.skill-card[data-id="' + id + '"] .status-select');
    if (moved) moved.focus();
  }
  board.addEventListener('change', function (event) {
    const select = event.target.closest('.status-select');
    if (!select) return;
    const card = select.closest('.skill-card');
    changeSkillStatus(Number(card.dataset.id), select.value);
  });

  updateAll();
});