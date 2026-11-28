const RELEASE_CONFIG = {
  githubOwner: 'taskirancemal-lab',
  githubRepo: 'agent-huddle-download',
  assetName: 'Agent-Huddle-Portable-1.0.0.exe',
  fallbackVersion: '1.0.0'
};

function getExpectedReleasesBase() {
  return `https://github.com/${RELEASE_CONFIG.githubOwner}/${RELEASE_CONFIG.githubRepo}/releases`;
}

function getFallbackDownloadUrl() {
  return `${getExpectedReleasesBase()}/latest/download/${RELEASE_CONFIG.assetName}`;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function applyDownloadLinks(url, version, sizeLabel) {
  const heroBtn = document.getElementById('hero-download-btn');
  const navBtn = document.getElementById('nav-download-btn');
  const footerLink = document.getElementById('footer-releases-link');
  const headerVer = document.getElementById('header-version');
  const metaPill = document.getElementById('release-meta-pill');
  const sizeNote = document.getElementById('release-size-note');

  if (heroBtn) heroBtn.href = url;
  if (navBtn) navBtn.href = url;
  if (footerLink) footerLink.href = getExpectedReleasesBase();
  if (headerVer) headerVer.textContent = `v${version}`;
  if (metaPill) metaPill.textContent = `v${version} · Windows x64 · Portable .exe`;
  if (sizeNote && sizeLabel) {
    sizeNote.textContent = `${sizeLabel} · Single-file executable · No installation required · Windows 10 / 11 (64-bit)`;
  }
}

function initAccentSwitcher() {
  const buttons = document.querySelectorAll('[data-accent-pick]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const accent = btn.getAttribute('data-accent-pick') || 'lime';
      document.documentElement.setAttribute('data-accent', accent);
      buttons.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });
}

async function initReleaseMetadata() {
  const fallbackUrl = getFallbackDownloadUrl();
  applyDownloadLinks(fallbackUrl, RELEASE_CONFIG.fallbackVersion, '');

  const isPlaceholder = RELEASE_CONFIG.githubOwner === 'YOUR_GITHUB_USERNAME';
  const noticeEl = document.getElementById('config-notice');

  if (isPlaceholder) {
    const handlePlaceholderClick = (e) => {
      e.preventDefault();
      if (noticeEl) {
        noticeEl.textContent =
          'To enable the download link, update githubOwner and githubRepo in web/app.js and upload the .exe to GitHub Releases.';
        noticeEl.classList.remove('hidden');
      }
    };
    document.getElementById('hero-download-btn')?.addEventListener('click', handlePlaceholderClick);
    document.getElementById('nav-download-btn')?.addEventListener('click', handlePlaceholderClick);
    return;
  }

  try {
    const apiUrl = `https://api.github.com/repos/${RELEASE_CONFIG.githubOwner}/${RELEASE_CONFIG.githubRepo}/releases/latest`;
    const res = await fetch(apiUrl, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const data = await res.json();
    const version = String(data.tag_name || RELEASE_CONFIG.fallbackVersion).replace(/^v/i, '');
    const exeAsset = Array.isArray(data.assets)
      ? data.assets.find((a) => /\.exe$/i.test(a.name))
      : null;

    if (exeAsset && exeAsset.browser_download_url) {
      applyDownloadLinks(exeAsset.browser_download_url, version, formatBytes(exeAsset.size));
    } else {
      applyDownloadLinks(fallbackUrl, version, '');
    }
  } catch {
    // Fall back silently to the expected GitHub Releases URL
  }
}

initAccentSwitcher();
initReleaseMetadata();
