let data = [];
let filteredData = [];
let selectedCurrency = 'USD';
let selectedRow = null;

fetch('data.json')
  .then(res => res.json())
  .then(json => {
    data = json;
    populateRegions();
  });

function populateRegions() {
  const regions = [...new Set(data.map(d => d.Region))];
  const regionSelect = document.getElementById('region');
  regionSelect.innerHTML = '<option value="">Select Region</option>';
  regions.forEach(region => {
    regionSelect.innerHTML += `<option value="${region}">${region}</option>`;
  });

  regionSelect.addEventListener('change', () => {
    const selectedRegion = regionSelect.value;
    filteredData = data.filter(d => d.Region === selectedRegion);
    populateCountries();
  });
}

function populateCountries() {
  const countrySelect = document.getElementById('country');
  countrySelect.innerHTML = '<option value="">Select Country</option>';
  const countries = [...new Set(filteredData.map(d => d.Country))];
  countries.forEach(country => {
    countrySelect.innerHTML += `<option value="${country}">${country}</option>`;
  });

  countrySelect.addEventListener('change', () => {
    const selectedCountry = countrySelect.value;
    selectedRow = filteredData.find(d => d.Country === selectedCountry);
    selectedCurrency = selectedRow.Currency;
    document.getElementById('currency').innerText = selectedCurrency;
    populateDispatchRateTitles();
    populatePricingTitles();
  });
}

function showSection(id) {
  document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.getElementById('billCard').classList.remove('show');
  document.getElementById('billText').innerText = '';
}

function calculateYearly() {
  const levelRaw = document.getElementById('yearlyOptionCatogory').value;
  const backfillRaw = document.getElementById('yearlyOption').value;
  const years = parseInt(document.getElementById('yearCount').value, 10);

  const level = levelRaw.replace(/^yearly/i, '').trim().toUpperCase();
  const backfill = backfillRaw.includes('With') ? 'With Backfill' : 'Without Backfill';

  const searchString = `${level} ${backfill} Yearly Rate`.toLowerCase().replace(/\s+/g, '');
  const label = Object.keys(selectedRow).find(k =>
    k.toLowerCase().replace(/\s+/g, '') === searchString
  );

  if (!label) return showBillCard('No yearly rate found.');

  const rawRate = selectedRow[label];
  const rate = parseFloat(rawRate.replace(/[^\d.,]/g, '').replace(/,/g, '')) || 0;
  const total = rate * years;

  const currencySymbol = getCurrencySymbol(selectedRow['Currency']);
  showBillCard(`Total for ${years} year(s): ${currencySymbol}${formatCurrency(total)}`);
}

function calculateDaily() {
  const type = document.getElementById('dailyOption').value; // Full or Half
  const level = document.getElementById('dailyOptionCatogory').value; // dailyL1
  const levelLabel = level.replace('daily', '').toUpperCase(); // "L1"
  const days = parseInt(document.getElementById('dayCount').value, 10);

  const searchLabel = `${levelLabel} Daily rates ${type === 'Full' ? 'FULLD' : 'HD'}`;
  const key = Object.keys(selectedRow).find(k =>
    k.toLowerCase().includes(searchLabel.toLowerCase())
  );

  if (!key) return showBillCard('No daily rate found.');

  const rate = parseFloat(selectedRow[key].replace(/[^\d.,]/g, '').replace(/,/g, '')) || 0;
  const total = rate * days;

  const currencySymbol = getCurrencySymbol(selectedRow['Currency']);
  showBillCard(`Total for ${days} day(s): ${currencySymbol}${formatCurrency(total)}`);
}

function calculateDispatchPricing() {
  const selected = document.getElementById('dispatchPricingTitle');
  const titleText = selected.options[selected.selectedIndex].text.trim();
  const days = parseInt(document.getElementById('dispatchPricingDays').value, 10);

  const key = Object.keys(selectedRow).find(k =>
    k.toLowerCase().includes('dispatch pricing') &&
    k.toLowerCase().includes(titleText.toLowerCase())
  );

  if (!key) return showBillCard('No dispatch pricing found.');

  const rate = parseFloat(selectedRow[key].replace(/[^\d.,]/g, '').replace(/,/g, '')) || 0;
  const total = rate * days;

  const currencySymbol = getCurrencySymbol(selectedRow['Currency']);
  showBillCard(`Total for ${days} day(s): ${currencySymbol}${formatCurrency(total)}`);
}

function calculateTermRate() {
  const months = parseInt(document.getElementById('termMonths').value, 10);
  const level = document.getElementById('termBasedOptionCatogory').value.replace('term', '').toUpperCase();

  const termType = months < 3 ? 'SP' : 'LP'; // SP = short project, LP = long project
  const searchString = `${level} ${termType} Monthly`.toLowerCase().replace(/\s+/g, '');

  const key = Object.keys(selectedRow).find(k =>
    k.toLowerCase().replace(/\s+/g, '') === searchString
  );

  if (!key) return showBillCard('No term-based rate found.');

  const rate = parseFloat(selectedRow[key].replace(/[^\d.,]/g, '').replace(/,/g, '')) || 0;
  const total = rate * months;

  const currencySymbol = getCurrencySymbol(selectedRow['Currency']);
  showBillCard(`Total for ${months} month(s): ${currencySymbol}${formatCurrency(total)}`);
}

function calculateDispatchRate() {
  const selected = document.getElementById('dispatchRateTitle');
  const titleText = selected.options[selected.selectedIndex].text.trim();
  const days = parseInt(document.getElementById('dispatchRateDays').value, 10);
  const additionalHours = parseFloat(document.getElementById('additionalRate').value) || 0;

  const key = Object.keys(selectedRow).find(k =>
    k.toLowerCase().includes('dispatch rate') &&
    k.toLowerCase().includes(titleText.toLowerCase())
  );

  if (!key) return showBillCard('No dispatch rate found.');

  const baseRate = parseFloat(selectedRow[key].replace(/[^\d.,]/g, '').replace(/,/g, '')) || 0;

  const additionalRateKey = Object.keys(selectedRow).find(k => k.toLowerCase().includes('dr additional hour'));
  const additionalRate = additionalRateKey ? parseFloat(selectedRow[additionalRateKey].replace(/[^0-9.]/g, '')) : 0;

  const total = (baseRate * days) + (additionalRate * additionalHours);

  const currencySymbol = getCurrencySymbol(selectedRow['Currency']);
  showBillCard(`Total for ${days} day(s): ${currencySymbol}${formatCurrency(total)}`);
}

function populateDispatchRateTitles() {
  const select = document.getElementById('dispatchRateTitle');
  select.innerHTML = '';
  Object.keys(selectedRow).forEach(key => {
    if (key.startsWith('Dispatch Rate:')) {
      select.innerHTML += `<option value="${key}">${key.replace('Dispatch Rate:', '').trim()}</option>`;
    }
  });
}

function populatePricingTitles() {
  const select = document.getElementById('dispatchPricingTitle');
  select.innerHTML = '';
  Object.keys(selectedRow).forEach(key => {
    if (key.startsWith('Dispatch Pricing:')) {
      select.innerHTML += `<option value="${key}">${key.replace('Dispatch Pricing:', '').trim()}</option>`;
    }
  });
}

function showBillCard(message) {
  document.getElementById('billText').innerText = message;
  document.getElementById('billCard').classList.add('show');
}

function formatCurrency(num) {
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getCurrencySymbol(currency) {
  const map = {
    euro: '€',
    usd: '$',
    gbp: '£',
    inr: '₹'
  };
  return map[currency?.trim().toLowerCase()] || currency;
}