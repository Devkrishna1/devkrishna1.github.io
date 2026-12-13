(() => {
  'use strict';
  const byId = id => document.getElementById(id);

  // The dependencies here are explicit; nothing is deployed or fetched.
  const services = [
    { name: 'Data API', uses: ['api', 'shared'] },
    { name: 'Import worker', uses: ['import', 'shared'] },
    { name: 'Report service', uses: ['reports'] }
  ];
  function plan() {
    const changes = new Set(Array.from(document.querySelectorAll('.file-list input:checked'), el => el.value));
    const list = byId('service-plan');
    list.replaceChildren();
    let affected = 0;
    for (const service of services) {
      const direct = service.uses.some(key => key !== 'shared' && changes.has(key));
      const validation = service.uses.includes('shared') && changes.has('shared');
      const deploy = direct || validation;
      if (deploy) affected++;
      const row = document.createElement('div');
      const name = document.createElement('strong');
      const action = document.createElement('span');
      const reason = document.createElement('small');
      name.textContent = service.name;
      action.textContent = deploy ? 'Test & deploy' : 'Skip';
      action.className = deploy ? 'ok' : 'skipped';
      reason.textContent = direct && validation ? 'Service code and shared validation changed.'
        : direct ? 'Service code changed.' : validation ? 'Uses the shared validation module.' : 'No relevant changes.';
      row.append(name, action, reason);
      list.append(row);
    }
    const hint = changes.has('shared') ? 'The data API and import worker share validation code. The report service only needs a release if its own code changes.'
      : changes.has('docs') ? 'Documentation changes don’t require a service release.'
      : 'Select shared/validation.py to see how one file can affect two services.';
    byId('release-result').textContent = affected + ' of 3 services selected. ' + hint;
  }
  document.querySelector('.file-list').addEventListener('change', plan);
  plan();
  byId('lab').hidden = false;
})();
