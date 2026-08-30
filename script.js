// ============================================================
// GitHub Profile Lookup
// Uses the public GitHub REST API (no auth token required for
// basic lookups; unauthenticated requests are rate-limited to
// 60/hour per IP by GitHub).
// ============================================================

const form = document.getElementById('search-form');
const input = document.getElementById('username-input');
const resultArea = document.getElementById('result-area');

const GITHUB_API = 'https://api.github.com';

// A small map of common language -> color, matching GitHub's own
// linguist palette, used for the language dot next to each repo.
const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  PHP: '#4F5D95',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
};
const DEFAULT_LANG_COLOR = '#6b6b74';

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = input.value.trim();
  if (!username) return;
  searchUser(username);
});

// Quick-try chips (event delegation, since they're re-rendered)
resultArea.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-user]');
  if (!chip) return;
  input.value = chip.dataset.user;
  searchUser(chip.dataset.user);
});

async function searchUser(username) {
  showLoading(username);

  try {
    const profileRes = await fetch(`${GITHUB_API}/users/${encodeURIComponent(username)}`);

    if (profileRes.status === 404) {
      showError(`User not found: "${username}" doesn't exist on GitHub. Check the spelling and try again.`);
      return;
    }

    if (profileRes.status === 403) {
      showError('Rate limit reached. GitHub limits unauthenticated requests per hour — wait a moment and try again.');
      return;
    }

    if (!profileRes.ok) {
      showError(`Something went wrong (status ${profileRes.status}). Please try again.`);
      return;
    }

    const profile = await profileRes.json();

    // Fetch the 5 most recently updated public repos
    const reposRes = await fetch(
      `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?sort=updated&direction=desc&per_page=5`
    );
    const repos = reposRes.ok ? await reposRes.json() : [];

    renderProfile(profile, repos);
  } catch (err) {
    showError('Network error — check your connection and try again.');
  }
}

function showLoading(username) {
  resultArea.innerHTML = `
    <div class="loading">
      <span class="spinner" aria-hidden="true"></span>
      <span>Looking up ${escapeHtml(username)}…</span>
    </div>
  `;
}

function showError(message) {
  resultArea.innerHTML = `
    <div class="error-box">
      <strong>Error:</strong> ${escapeHtml(message)}
    </div>
  `;
}

function renderProfile(profile, repos) {
  const joined = new Date(profile.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  const reposHtml = repos.length
    ? repos.map(repoTemplate).join('')
    : `<p class="repos__empty">No public repositories yet.</p>`;

  resultArea.innerHTML = `
    <article class="profile">
      <div class="profile__main">
        <img class="profile__avatar" src="${profile.avatar_url}" alt="${escapeHtml(profile.login)}'s avatar" width="64" height="64" />
        <div class="profile__identity">
          <p class="profile__name">${escapeHtml(profile.name || profile.login)}</p>
          <a class="profile__login" href="${profile.html_url}" target="_blank" rel="noopener noreferrer">@${escapeHtml(profile.login)}</a>
          ${profile.bio ? `<p class="profile__bio">${escapeHtml(profile.bio)}</p>` : ''}
        </div>
      </div>

      <div class="profile__stats">
        <div class="stat">
          <span class="stat__value">${formatCount(profile.followers)}</span>
          <span class="stat__label">Followers</span>
        </div>
        <div class="stat">
          <span class="stat__value">${formatCount(profile.following)}</span>
          <span class="stat__label">Following</span>
        </div>
        <div class="stat">
          <span class="stat__value">${formatCount(profile.public_repos)}</span>
          <span class="stat__label">Repos</span>
        </div>
      </div>

      ${(profile.location || joined) ? `
        <div class="profile__meta">
          ${profile.location ? `<span>${escapeHtml(profile.location)}</span>` : ''}
          <span>Joined ${joined}</span>
        </div>
      ` : ''}

      <div class="repos">
        <p class="repos__label">Recently updated repositories</p>
        ${reposHtml}
      </div>
    </article>
  `;
}

function repoTemplate(repo) {
  const updated = new Date(repo.updated_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
  const langColor = LANGUAGE_COLORS[repo.language] || DEFAULT_LANG_COLOR;

  return `
    <a class="repo-row" href="${repo.html_url}" target="_blank" rel="noopener noreferrer">
      <div class="repo-row__top">
        <span class="repo-row__name">${escapeHtml(repo.name)}</span>
        <span class="repo-row__stars">★ ${formatCount(repo.stargazers_count)}</span>
      </div>
      ${repo.description ? `<p class="repo-row__desc">${escapeHtml(repo.description)}</p>` : ''}
      <div class="repo-row__foot">
        ${repo.language ? `
          <span class="lang">
            <span class="lang__dot" style="background:${langColor}"></span>
            ${escapeHtml(repo.language)}
          </span>
        ` : ''}
        <span>Updated ${updated}</span>
      </div>
    </a>
  `;
}

function formatCount(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

// Basic HTML-escaping so bios/descriptions from the API can't inject markup
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}
