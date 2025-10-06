const API_BASE = 'http://localhost:3000'; // Local server

async function createPayin() {
	const payload = {
		amount: '100.00',
		currency: 'MXN',
		merchantOperationNumber: 'ORDER-' + Date.now(),
		method: 'BankTransfer',
		customer: {
			name: 'Juan',
			lastName: 'Perez',
			email: 'juan.perez@example.com',
			phone: '5555555555',
		},
		okUrl: 'https://merchant.test/ok',
		errorUrl: 'https://merchant.test/error',
	};
	const res = await fetch(`${API_BASE}/payin`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload),
	});
	const data = await res.json();
	render(data);
	localStorage.setItem('lastOrder', payload.merchantOperationNumber);
}

async function getPayinStatus() {
	const order = localStorage.getItem('lastOrder');
	if (!order) return render({ error: 'No hay ORDER almacenado aún' });
	const res = await fetch(`${API_BASE}/payin/status`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ merchantOperationNumber: order }),
	});
	const data = await res.json();
	render(data);
}

async function createPayout() {
	const payload = {
		country: 'MEX',
		amount: 10000,
		currency: 'MXN',
		orderId: 'R' + Date.now(),
		beneficiary: {
			name: 'Test',
			lastName: 'User',
			email: 'test@example.com',
		},
		destination: {
			bankAccount: {
				bankCode: '002',
				accountType: 1,
				clabe: '002123451234534510',
			},
		},
	};
	const res = await fetch(`${API_BASE}/payout`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload),
	});
	const data = await res.json();
	render(data);
	if (data.id || data.payoutId) {
		localStorage.setItem('lastPayout', data.id || data.payoutId);
	}
}

async function getPayoutStatus() {
	const id = localStorage.getItem('lastPayout') || '73';
	const res = await fetch(`${API_BASE}/payout/${id}`);
	const data = await res.json();
	render(data);
}

function render(obj) {
	document.getElementById('response').textContent = JSON.stringify(
		obj,
		null,
		2
	);
}
