const $ = selector => document.querySelector(selector);
const listen = (selector,handler) => document.querySelectorAll(selector).forEach(button => {
  button.addEventListener('click', () => handler(button));
});
function select(selector, active) {
  document.querySelectorAll(selector).forEach(btn => btn.setAttribute('aria-pressed', btn === active));
}
function swap(image, name) {
  const base = 'assets/images/' + name;
  const width = name === 'home01' ? 1448 : name.startsWith('home') ? 1920 :
    name === 'before04' ? 1066 : /^(?:before|after|view04)/.test(name) ? 1600 : 1200;
  image.dataset.subject = name;
  image.srcset = base + '-720.webp 720w, ' + base + '.webp ' + width + 'w';
  image.src = base + '.webp';
}

// Accumulate travel in one direction so trackpad noise doesn't flip the header.
const nav = $('.nav');
let previous = Math.max(0, scrollY), travel = 0, scheduled = false;
function updateNav() {
  scheduled = false;
  const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
  const distance = y - previous;
  previous = y;
  if (nav.classList.contains('is-open') || y <= nav.offsetHeight) {
    travel = 0;
    nav.classList.remove('is-away');
    return;
  }
  travel = travel * distance < 0 ? distance : travel + distance;
  if (travel >= 26 || travel <= -9) {
    nav.classList.toggle('is-away', travel > 0);
    travel = 0;
  }
}
addEventListener('scroll', () => {
  if (!scheduled) requestAnimationFrame(updateNav);
  scheduled = true;
}, {passive: true});
nav.addEventListener('focusin', () => {
  nav.classList.remove('is-away');
  travel = 0;
});
const canvas = $('#compare');
const range = $('.canvas input');
const before = $('.before'), after = $('.after');
const viewer = $('dialog');
listen('.enlarge', button => {
  const image = button.parentElement === canvas ? (range.value == 100 ? before : after) : button.parentElement.querySelector('img');
  $('dialog img').src = image.src;
  $('dialog img').alt = image.alt;
  viewer.showModal();
});
viewer.addEventListener('click', () => viewer.close());
listen('[data-room]', button => {
  select('[data-room]',button);
  swap($('#room'), button.dataset.room);
  $('#room').alt = button.dataset.alt;
  $('.hero .drawing').src = 'assets/lines/' + button.dataset.drawing + '.svg';
});

function showDetail(button, expand = true) {
  document.querySelectorAll('[data-choice]').forEach(item => {
    const active = item === button && expand;
    item.setAttribute('aria-expanded', active);
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
  select('[data-pin]', expand ? $('[data-pin="' + button.dataset.choice + '"]') : null);
  if (expand && button.dataset.file) {
    const photo = $('.feature-picture img');
    swap(photo, button.dataset.file);
    photo.alt = button.dataset.alt;
  }
}
listen('[data-choice]', button => showDetail(button, button.getAttribute('aria-expanded') !== 'true'));
listen('[data-pin]', pin => showDetail($('[data-choice="' + pin.dataset.pin + '"]')));
if (canvas) {
  const views = {
    1:['Wood cabinets and wall ovens next to the cooktop','Stainless hood above a black cooktop'],
    2:['Wood cabinets with a peninsula','White cabinetry and a new blue island'],
    3:['The sink and wooden cabinets facing the garden','Blue island in front of the window bay'],
    4:['Refrigerator beside a corner cabinet','Double oven and tall cabinets beside the refrigerator']
  };
  function setValue(value){
    const single = canvas.classList.contains('single');
    range.value = value; range.setAttribute('value',value);
    range.setAttribute('aria-valuetext', value + '% before, ' + (100-value) + '% after');
    canvas.style.setProperty('--split', value + '%');
    select('[data-state]', $('[data-state="'+(value==100?100:value==0?0:38)+'"]'));
    before.hidden = single && value == 0;
    after.hidden = single && value == 100;
    $('.handle').style.visibility = value == 0 || value == 100 ? 'hidden' : '';
  }
  range.addEventListener('input',()=> setValue(range.value));
  listen('[data-state]', button => setValue(+button.dataset.state));
  listen('[data-view]', button => {
    select('[data-view]',button);
    const n = +button.dataset.view;
    swap(before, 'before0'+n);
    swap(after, 'after0'+n);
    [before.alt,after.alt]=views[n];
    canvas.classList.toggle('single', n !== 2);
    $('[data-state="38"]').hidden = n !== 2;
    setValue(n === 2 ? 38 : 0);
  });
}
listen('[data-tone-photo]', button => {
  select('[data-tone-photo]',button);
  const photo = $('.statement .picture img');
  swap(photo, button.dataset.tonePhoto);
  photo.alt = button.dataset.alt;
});
