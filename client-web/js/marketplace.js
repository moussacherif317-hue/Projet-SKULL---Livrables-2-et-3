if (!getToken() || !getUser()) location.replace('login.html');

const message = document.getElementById('message');
const skinsEl = document.getElementById('skins');
const purchaseEl = document.getElementById('purchase');
const purchaseForm = document.getElementById('purchase-form');
let pending = null; // { skin, challengeId }

document.getElementById('cancel-btn').addEventListener('click', closePurchase);
purchaseForm.addEventListener('submit', submitPurchase);

loadSkins();

// GET /skins (market-service) -> [{ id, name, price, owned }]
async function loadSkins() {
  try {
    const skins = await apiRequest(CONFIG.MARKET_SERVICE_URL, '/skins');
    skinsEl.innerHTML = '';
    skins.forEach((s) => {
      const div = document.createElement('div');
      div.className = 'skin' + (s.owned ? ' owned' : '');
      const title = document.createElement('strong');
      title.textContent = s.name;
      const btn = document.createElement('button');
      btn.className = 'small';
      btn.textContent = s.owned ? 'Possédée' : 'Acheter';
      btn.disabled = !!s.owned;
      btn.addEventListener('click', () => startPurchase(s));
      div.append(title, document.createElement('br'), btn);
      skinsEl.appendChild(div);
    });
  } catch (err) {
    if (err.status === 401 || err.status === 403) { clearSession(); location.replace('login.html'); return; }
    showMessage(message, err.status === 404
      ? 'Route GET /skins non disponible sur market-service (voir CLIENT-ROUTES.md).'
      : err.message);
  }
}

// GET /skins/{id}/challenge -> { challengeId, expression }
async function startPurchase(skin) {
  try {
    const challenge = await apiRequest(CONFIG.MARKET_SERVICE_URL, `/skins/${skin.id}/challenge`);
    pending = { skin, challengeId: challenge.challengeId };
    document.getElementById('purchase-name').textContent = skin.name;
    document.getElementById('challenge-text').textContent = `Résolvez : ${challenge.expression}`;
    document.getElementById('answer').value = '';
    purchaseEl.hidden = false;
  } catch (err) {
    showMessage(message, err.message);
  }
}

// POST /skins/{id}/buy  body : { challengeId, answer }
async function submitPurchase(event) {
  event.preventDefault();
  if (!pending) return;
  const answer = parseInt(document.getElementById('answer').value, 10);
  try {
    await apiRequest(CONFIG.MARKET_SERVICE_URL, `/skins/${pending.skin.id}/buy`, {
      method: 'POST',
      body: JSON.stringify({ challengeId: pending.challengeId, answer }),
    });
    showMessage(message, `« ${pending.skin.name} » achetée.`, 'success');
    closePurchase();
    loadSkins();
  } catch (err) {
    showMessage(message, err.message);
  }
}

function closePurchase() {
  pending = null;
  purchaseEl.hidden = true;
}
