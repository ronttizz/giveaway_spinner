<!--
  The privacy statement: a short summary, with the full details one click away.
  Uses the native <details> element, so it opens and closes without any
  JavaScript and works with keyboards and screen readers out of the box.
-->
<script lang="ts">
  import { i18n } from '../i18n/i18n.svelte';

  const GITHUB_PRIVACY_URL =
    'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';
</script>

<aside class="privacy" aria-labelledby="privacy-title">
  <h2 id="privacy-title">🔒 {i18n.t.privacyTitle}</h2>
  <p>{i18n.t.privacyBody}</p>
  <details>
    <summary>{i18n.t.privacyMore}</summary>
    <ul>
      {#each i18n.t.privacyPoints as point, i (i)}
        <li>{point}</li>
      {/each}
    </ul>
    <p>
      <a href={GITHUB_PRIVACY_URL} target="_blank" rel="noopener noreferrer">{i18n.t.githubPrivacyLink}</a>
    </p>
  </details>
</aside>

<style>
  .privacy {
    background: var(--surface-ok);
    border-radius: var(--radius);
    padding: 0.75rem 1rem;
  }
  h2 {
    font-size: 1rem;
    margin: 0 0 0.25rem;
  }
  p {
    margin: 0;
    font-size: 0.9rem;
  }
  details {
    margin-top: 0.5rem;
    font-size: 0.9rem;
  }
  summary {
    cursor: pointer;
    font-weight: 600;
  }
  ul {
    margin: 0.5rem 0;
    padding-left: 1.25rem;
  }
  li + li {
    margin-top: 0.35rem;
  }
  a {
    color: inherit;
  }
</style>
