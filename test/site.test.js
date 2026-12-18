import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { setupNavigation } from '../public/site.js';

const html = await readFile(
  new URL('../public/index.html', import.meta.url),
  'utf8',
);

test('all on-page links lead to a unique destination', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of [
    'main',
    'about',
    'academics',
    'student-life',
    'admissions',
  ]) {
    assert.ok(html.includes(`href="#${id}"`));
  }
  for (const [, target] of html.matchAll(/\bhref="#([^"]+)"/g)) {
    assert.ok(ids.includes(target), `Missing destination: ${target}`);
  }
});

test('all page images are local and available', async () => {
  const images = [...html.matchAll(/<img\b[^>]*\bsrc="(\/[^"]+)"/g)];
  assert.ok(images.length >= 4);
  for (const [, path] of images) {
    const file = await readFile(new URL(`../public${path}`, import.meta.url));
    assert.ok(file.length > 0, `Empty image: ${path}`);
  }
});

test('the campus photo tour has a default choice and a matching panel for each radio', async () => {
  const css = await readFile(
    new URL('../public/styles.css', import.meta.url),
    'utf8',
  );
  const choices = [
    ...html.matchAll(/<input\b[^>]*\bname="campus-view"[^>]*>/g),
  ];
  assert.equal(choices.length, 3);
  const defaults = choices.filter(([choice]) => /\schecked\b/.test(choice));
  assert.equal(defaults.length, 1);
  assert.match(defaults[0][0], /aria-controls="photo-campus"/);
  for (const [choice] of choices) {
    const [, id] = choice.match(/\bid="([^"]+)"/);
    const [, panel] = choice.match(/\baria-controls="([^"]+)"/);
    assert.match(html, new RegExp(`<figure\\b[^>]*\\bid="${panel}"`));
    assert.ok(css.includes(`:has(#${id}:checked) #${panel}`));
  }
});

function element(properties = {}) {
  const listeners = new Map();
  return {
    ...properties,
    addEventListener: (type, listener) => listeners.set(type, listener),
    dispatch: (type, event) => listeners.get(type)(event),
  };
}

test('mobile navigation toggles, closes on Escape and link selection, and resets on resize', () => {
  const attributes = new Map();
  let focusReturned = false;
  const button = element({
    setAttribute: (key, value) => attributes.set(key, value),
    getAttribute: (key) => attributes.get(key),
    focus: () => {
      focusReturned = true;
    },
  });
  const nav = element();
  const mobile = element({ matches: true });
  const header = element({ classList: new Set() });

  setupNavigation(button, nav, mobile, header);
  assert.equal(button.hidden, false);
  assert.equal(nav.hidden, true);
  assert.equal(attributes.get('aria-expanded'), 'false');

  button.dispatch('click');
  assert.equal(nav.hidden, false);
  assert.equal(attributes.get('aria-expanded'), 'true');
  header.dispatch('keydown', { key: 'Escape' });
  assert.equal(nav.hidden, true);
  assert.equal(attributes.get('aria-expanded'), 'false');
  assert.equal(focusReturned, true);

  button.dispatch('click');
  nav.dispatch('click', { target: { closest: () => ({}) } });
  assert.equal(nav.hidden, true);

  mobile.matches = false;
  mobile.dispatch('change');
  assert.equal(button.hidden, true);
  assert.equal(nav.hidden, false);
});
