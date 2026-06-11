const baseDados = [
    {"id_entrega": 301, "transportadora": "RotaMax", "regiao": "Sudeste", "prazo_dias": 3, "dias_reais": 7},
    {"id_entrega": 302, "transportadora": "ViaCargo", "regiao": "Sul", "prazo_dias": 5, "dias_reais": 5},
    {"id_entrega": 303, "transportadora": "FlashLog", "regiao": "Nordeste", "prazo_dias": 4, "dias_reais": 9},
    {"id_entrega": 304, "transportadora": "RotaMax", "regiao": "Norte", "prazo_dias": 6, "dias_reais": 4},
    {"id_entrega": 305, "transportadora": "ViaCargo", "regiao": "Centro-Oeste", "prazo_dias": 2, "dias_reais": 6},
    {"id_entrega": 306, "transportadora": "FlashLog", "regiao": "Sul", "prazo_dias": 5, "dias_reais": 12},
    {"id_entrega": 307, "transportadora": "RotaMax", "regiao": "Sul", "prazo_dias": 6, "dias_reais": 9},
    {"id_entrega": 308, "transportadora": "ViaCargo", "regiao": "Sudeste", "prazo_dias": 3, "dias_reais": 4},
    {"id_entrega": 309, "transportadora": "FlashLog", "regiao": "Norte", "prazo_dias": 5, "dias_reais": 5},
    {"id_entrega": 310, "transportadora": "ViaCargo", "regiao": "Nordeste", "prazo_dias": 4, "dias_reais": 8}
];

let chartTransportadora = null;
let chartRegiao = null;

function inicializarDashboard() {
    atualizarDashboard();
}

function atualizarDashboard() {
    const filtroTransportadora = document.getElementById('filtro-transportadora').value;
    const filtroRegiao = document.getElementById('filtro-regiao').value;
    const filtroStatus = document.getElementById('filtro-status').value;

    const dadosFiltrados = baseDados.filter(item => {
        const statusItem = item.dias_reais > item.prazo_dias ? 'Atrasado' : 'No Prazo';

        const matchTransportadora = (filtroTransportadora === 'Todos' || item.transportadora === filtroTransportadora);
        const matchRegiao = (filtroRegiao === 'Todos' || item.regiao === filtroRegiao);
        const matchStatus = (filtroStatus === 'Todos' || statusItem === filtroStatus);

        return matchTransportadora && matchRegiao && matchStatus;
    });

    const total = dadosFiltrados.length;
    const atrasadas = dadosFiltrados.filter(item => item.dias_reais > item.prazo_dias).length;
    const noPrazo = total - atrasadas;
    const taxaAtraso = total > 0 ? ((atrasadas / total) * 100).toFixed(1) : 0;

    document.getElementById('kpi-total').innerText = total;
    document.getElementById('kpi-atrasadas').innerText = atrasadas;
    document.getElementById('kpi-no-prazo').innerText = noPrazo;
    document.getElementById('kpi-taxa').innerText = `${taxaAtraso}%`;

    const tbody = document.querySelector('#tabela-entregas tbody');
    let tbodyHtml = '';

    dadosFiltrados.forEach(item => {
        const desvio = item.dias_reais - item.prazo_dias;
        const status = desvio > 0 ? 'Atrasado' : 'No Prazo';
        const badgeClass = desvio > 0 ? 'badge-perigo' : 'badge-sucesso';
        const classePrioridade = desvio > 3 ? 'class="prioridade-alta"' : '';

        tbodyHtml += `<tr ${classePrioridade}>
            <td><strong>#${item.id_entrega}</strong></td>
            <td>${item.transportadora}</td>
            <td>${item.regiao}</td>
            <td>${item.prazo_dias} dias</td>
            <td>${item.dias_reais} dias</td>
            <td style="font-weight: bold; color: ${desvio > 0 ? 'var(--cor-perigo)' : 'var(--cor-sucesso)'}">
                ${desvio > 0 ? '+' + desvio : desvio}
            </td>
            <td><span class="badge ${badgeClass}">${status}</span></td>
        </tr>`;
    });

    document.querySelector('#tabela-entregas tbody').innerHTML = tbodyHtml;

    const transportadoras = ['RotaMax', 'ViaCargo', 'FlashLog'];
    const totalPorTransp = transportadoras.map(t => baseDados.filter(item => item.transportadora === t).length);
    const atrasosPorTransp = transportadoras.map(t => baseDados.filter(item => item.transportadora === t && item.dias_reais > item.prazo_dias).length);
    const indicesAtrasoTransp = transportadoras.map((t, idx) => totalPorTransp[idx] > 0 ? (atrasosPorTransp[idx] / totalPorTransp[idx] * 100).toFixed(0) : 0);

    renderChartTransportadora(transportadoras, indicesAtrasoTransp);

    const regioes = ['Sudeste', 'Sul', 'Nordeste', 'Norte', 'Centro-Oeste'];
    const regioesAtrasadas = regioes.map(r => dadosFiltrados.filter(item => item.regiao === r && item.dias_reais > item.prazo_dias).length);
    const regioesNoPrazo = regioes.map(r => dadosFiltrados.filter(item => item.regiao === r && item.dias_reais <= item.prazo_dias).length);

    renderChartRegiao(regioes, regioesAtrasadas, regioesNoPrazo);
}

function renderChartTransportadora(labels, dataIndices) {
    if (chartTransportadora) chartTransportadora.destroy();

    const ctx = document.getElementById('chart-transportadora').getContext('2d');
    chartTransportadora = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '% de Entregas com Atraso',
                data: dataIndices,
                backgroundColor: ['#e67e22', '#3498db', '#9b59b6'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, max: 100, title: { display: true, text: 'Porcentagem (%)' } } }
        }
    });
}

function renderChartRegiao(labels, atrasadas, noPrazo) {
    if (chartRegiao) chartRegiao.destroy();

    const ctx = document.getElementById('chart-regiao').getContext('2d');
    chartRegiao = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'No Prazo',
                    data: noPrazo,
                    backgroundColor: '#27ae60'
                },
                {
                    label: 'Atrasada',
                    data: atrasadas,
                    backgroundColor: '#c0392b'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { stacked: true },
                y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1 } }
            }
        }
    });
}

window.onload = inicializarDashboard;
