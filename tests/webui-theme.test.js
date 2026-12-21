const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const listeners = new Map();
const elements = new Map();
const getElement = (selector) => {
	if (!elements.has(selector)) {
		elements.set(selector, {
			addEventListener: (event, callback) => listeners.set(`${selector}:${event}`, callback),
			append() {},
			checked: selector === '#materialColors',
			scrollHeight: 0,
		scrollTop: 0,
		value: '',
		textContent: '',
	});
	}
	return elements.get(selector);
};
const radios = ['white', 'dark', 'black'].map((value) => ({ value, checked: value === 'dark' }));
getElement('#themeMode').querySelectorAll = () => radios;
const saved = new Map([['dohd-theme', 'black']]);
const context = {
	Date,
	Set,
	document: {
		documentElement: { dataset: {} },
		querySelector: getElement,
	},
	localStorage: {
		getItem: (key) => saved.get(key) || null,
		setItem: (key, value) => saved.set(key, value),
	},
	window: {
		dohdState: { formElements: { url: getElement('#resolverUrl'), timeout: getElement('#timeout') }, statusElements: { daemonStatus: getElement('#daemonStatus'), daemonStatusText: getElement('#daemonStatusText') }, load() {}, save() {}, validate() { return true; } },
		dohdApi: { request: async () => ({}), restartDaemon: async () => {} },
	},
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'module/webroot/js/app.js'), 'utf8'), context);

assert.equal(context.document.documentElement.dataset.theme, 'black');
assert.deepEqual(radios.filter((radio) => radio.checked).map((radio) => radio.value), ['black']);
assert.equal(context.document.documentElement.dataset.materialColors, 'true');
listeners.get('#themeMode:change')({ target: radios[2] });
assert.equal(context.document.documentElement.dataset.theme, 'black');

radios[2].checked = false;
radios[0].checked = true;
listeners.get('#themeMode:change')({ target: radios[0] });
assert.equal(context.document.documentElement.dataset.theme, 'white');
assert.equal(saved.get('dohd-theme'), 'white');

getElement('#materialColors').checked = false;
listeners.get('#materialColors:change')();
assert.equal(context.document.documentElement.dataset.materialColors, 'false');
assert.equal(saved.get('dohd-material-colors'), 'false');

listeners.get('#themeMode:change')({ target: { value: 'invalid' } });
assert.equal(context.document.documentElement.dataset.theme, 'dark');
assert.equal(saved.get('dohd-theme'), 'dark');
assert.deepEqual(radios.filter((radio) => radio.checked).map((radio) => radio.value), ['dark']);

const html = fs.readFileSync(path.join(root, 'module/webroot/index.html'), 'utf8');
assert.match(html, /<h2>Appearance<\/h2>[\s\S]*?<fieldset[^>]*id="themeMode">/);
for (const { value } of radios) {
	assert.ok(html.includes(`type="radio" name="themeMode" value="${value}"`));
}
assert.match(html, /id="materialColors"/);
assert.doesNotMatch(html, /KernelSU module|brand-mark/);
assert.ok(html.indexOf('id="themeMode"') > html.indexOf('id="timeout"'));
const css = fs.readFileSync(path.join(root, 'module/webroot/styles.css'), 'utf8');
const blackTheme = css.match(/:root\[data-theme="black"\]\{([^}]*)\}/)?.[1];
assert.ok(blackTheme);
assert.match(blackTheme, /--surface-c:\s*#000000;/);
assert.match(blackTheme, /--container-c:\s*#0d1117;/);
assert.match(css, /@import url\("https:\/\/mui\.kernelsu\.org\/internal\/colors\.css"\)/);
assert.match(css, /--primary-c:\s*var\(--primary,/);
assert.match(css, /--on-surface-c:\s*var\(--onSurface,/);
assert.match(css, /--surface-c:\s*var\(--background,/);
assert.match(css, /--container-c:\s*var\(--surfaceContainer,/);