document.addEventListener('DOMContentLoaded', () => {
	const form = document.getElementById('amort-form');
	const montoInput = document.getElementById('monto_deuda');
	const tasaInput = document.getElementById('tasa_interes');
	const plazoInput = document.getElementById('plazo');
			const tablaBody = document.getElementById('tabla-body');
			const tablaContainer = document.getElementById('tabla-container');
			// asegurar que la tabla esté oculta al inicio (fallback si CSS no aplica)
			if (tablaContainer) tablaContainer.style.display = 'none';
	const resultadoCuota = document.getElementById('resultado-cuota');

	function round(num, decimals = 2) {
		return Math.round((num + Number.EPSILON) * Math.pow(10, decimals)) / Math.pow(10, decimals);
	}

	function calcularCuota(monto, tasaAnual, plazo, frecuencia = 12) {
		let r_anu = Number(tasaAnual);
		if (r_anu > 1) r_anu = r_anu / 100.0;
		const r = r_anu / frecuencia;
		const n = Number(plazo);
		const P = Number(monto);
		if (r === 0) return P / n;
		const cuota = P * r / (1 - Math.pow(1 + r, -n));
		return cuota;
	}

	function generarTabla(monto, tasaAnual, plazo, frecuencia = 12) {
		const tabla = [];
		let cuota = calcularCuota(monto, tasaAnual, plazo, frecuencia);
		let saldo = Number(monto);

		let r_anu = Number(tasaAnual);
		if (r_anu > 1) r_anu = r_anu / 100.0;
		const r = r_anu / frecuencia;

		for (let periodo = 1; periodo <= plazo; periodo++) {
			const interes = saldo * r;
			let amortizacion = cuota - interes;
			if (amortizacion > saldo) {
				amortizacion = saldo;
				cuota = interes + amortizacion;
			}
			saldo = saldo - amortizacion;
			tabla.push({
				periodo: periodo,
				cuota: round(cuota, 2),
				interes: round(interes, 2),
				amortizacion: round(amortizacion, 2),
				saldo: round(Math.max(saldo, 0), 2)
			});
		}

		return tabla;
	}

	function mostrarTabla(tabla) {
			tablaBody.innerHTML = '';
			if (!Array.isArray(tabla) || tabla.length === 0) {
				// ocultar la tabla si no hay resultados
				if (tablaContainer) tablaContainer.style.display = 'none';
				tablaBody.innerHTML = '<tr><td colspan="5">Sin resultados</td></tr>';
				return;
			}
			// mostrar la tabla cuando haya datos
			if (tablaContainer) tablaContainer.style.display = 'block';
		tabla.forEach(r => {
			const tr = document.createElement('tr');
			['periodo', 'cuota', 'interes', 'amortizacion', 'saldo'].forEach(k => {
				const td = document.createElement('td');
				td.textContent = r[k];
				tr.appendChild(td);
			});
			tablaBody.appendChild(tr);
		});
	}

	form.addEventListener('submit', (e) => {
		e.preventDefault();
		const monto = parseFloat(montoInput.value);
		const tasa = parseFloat(tasaInput.value);
		const plazo = parseInt(plazoInput.value, 10);

		if (Number.isNaN(monto) || Number.isNaN(tasa) || Number.isNaN(plazo) || plazo <= 0) {
			alert('Por favor completa los campos correctamente.');
			return;
		}

		// Calcular en cliente
		const cuota = calcularCuota(monto, tasa, plazo, 12);
		resultadoCuota.textContent = 'Cuota periódica: ' + round(cuota, 2);
		const tabla = generarTabla(monto, tasa, plazo, 12);
		mostrarTabla(tabla);
	});
});