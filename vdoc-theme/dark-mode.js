(function () {
	var mode = 'system';
	try {
		var saved = localStorage.getItem('vlang-science-theme');
		if (saved === 'system' || saved === 'light' || saved === 'dark') {
			mode = saved;
		} else {
			var legacy = localStorage.getItem('dark-mode');
			if (legacy === 'true') mode = 'dark';
			else if (legacy === 'false') mode = 'light';
		}
	} catch (e) {}
	var isDark =
		mode === 'dark' ||
		(mode === 'system' &&
			window.matchMedia &&
			window.matchMedia('(prefers-color-scheme: dark)').matches);
	var html = document.documentElement;
	html.dataset.theme = isDark ? 'dark' : 'light';
	html.dataset.themeMode = mode;
	html.style.colorScheme = isDark ? 'dark' : 'light';
	if (isDark) {
		html.classList.add('dark');
	} else {
		html.classList.remove('dark');
	}
})();
