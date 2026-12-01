/**
 * Feedback links.
 *
 * The popup offers "Report a bug", "Suggest a feature" and "Email" links.
 * There is no backend: bug reports and suggestions open a pre-filled GitHub
 * issue, and email opens the user's mail client. Nothing is sent until the
 * user submits it themselves.
 *
 * The pre-filled body carries only the extension version and the browser's
 * user agent, which is what a bug report most often lacks. Followed teams,
 * players and settings are deliberately left out: they stay in the browser.
 */
(function (root) {
  'use strict';

  const HTA = (root.HTA = root.HTA || {});

  const REPO_URL = 'https://github.com/realizedgamingtools/HLTVPlayerAndMatchTracker';
  const CONTACT_EMAIL = 'realizedextensions@gmail.com';

  const KINDS = {
    bug: {
      label: 'bug',
      titlePrefix: 'Bug: ',
      body: [
        '**What happened?**',
        '',
        '',
        '**What did you expect to happen?**',
        '',
        '',
        '**Steps to reproduce** (an HLTV link helps)',
        '1. ',
        ''
      ]
    },
    feature: {
      label: 'enhancement',
      titlePrefix: 'Idea: ',
      body: [
        '**What would you like the extension to do?**',
        '',
        '',
        '**Why would it help you?**',
        ''
      ]
    }
  };

  function diagnostics(env) {
    const lines = [];
    if (env && env.version) lines.push(`- Extension version: ${env.version}`);
    if (env && env.userAgent) lines.push(`- Browser: ${env.userAgent}`);
    if (lines.length === 0) return [];
    return ['---', ...lines];
  }

  /**
   * A GitHub "new issue" URL pre-filled for one kind of feedback.
   * `env` is `{ version, userAgent }`, either of which may be missing.
   */
  function issueUrl(kind, env) {
    const spec = KINDS[kind];
    if (!spec) throw new Error(`unknown feedback kind: ${kind}`);
    const params = new URLSearchParams({
      title: spec.titlePrefix,
      labels: spec.label,
      body: [...spec.body, ...diagnostics(env)].join('\n')
    });
    return `${REPO_URL}/issues/new?${params.toString()}`;
  }

  /** A mailto: link for people without a GitHub account. */
  function mailtoUrl(env) {
    const version = env && env.version ? ` v${env.version}` : '';
    const subject = `Player & Match Tracker for HLTV${version}: feedback`;
    const body = ['', '', ...diagnostics(env)].join('\n');
    // encodeURIComponent, not URLSearchParams: mail clients expect %20, not +.
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  HTA.feedback = { REPO_URL, CONTACT_EMAIL, issueUrl, mailtoUrl };
})(typeof globalThis !== 'undefined' ? globalThis : self);
