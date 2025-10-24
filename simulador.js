// Matrizes de transição
const P_moagem = {
    'Fina': { 'Fina': 0.85, 'Média': 0.10, 'Grossa': 0.05 },
    'Média': { 'Fina': 0.15, 'Média': 0.70, 'Grossa': 0.15 },
    'Grossa': { 'Fina': 0.05, 'Média': 0.20, 'Grossa': 0.75 }
};

const P_flotacao = {
    'Fina': {
        'Alta Recuperação': { 'Alta Recuperação': 0.90, 'Média Recuperação': 0.10, 'Baixa Recuperação': 0.00 },
        'Média Recuperação': { 'Alta Recuperação': 0.20, 'Média Recuperação': 0.75, 'Baixa Recuperação': 0.05 },
        'Baixa Recuperação': { 'Alta Recuperação': 0.00, 'Média Recuperação': 0.30, 'Baixa Recuperação': 0.70 }
    },
    'Média': {
        'Alta Recuperação': { 'Alta Recuperação': 0.60, 'Média Recuperação': 0.30, 'Baixa Recuperação': 0.10 },
        'Média Recuperação': { 'Alta Recuperação': 0.10, 'Média Recuperação': 0.80, 'Baixa Recuperação': 0.10 },
        'Baixa Recuperação': { 'Alta Recuperação': 0.05, 'Média Recuperação': 0.40, 'Baixa Recuperação': 0.55 }
    },
    'Grossa': {
        'Alta Recuperação': { 'Alta Recuperação': 0.10, 'Média Recuperação': 0.40, 'Baixa Recuperação': 0.50 },
        'Média Recuperação': { 'Alta Recuperação': 0.05, 'Média Recuperação': 0.60, 'Baixa Recuperação': 0.35 },
        'Baixa Recuperação': { 'Alta Recuperação': 0.00, 'Média Recuperação': 0.25, 'Baixa Recuperação': 0.75 }
    }
};

// Mapas para converter estados em números para o gráfico
const mapaMoagem = { "Fina": 1, "Média": 2, "Grossa": 3 };
const mapaFlotacao = { "Baixa Recuperação": 1, "Média Recuperação": 2, "Alta Recuperação": 3 };

let chartEvolucao;
let chartDonut;

// Função para sortear próximo estado
function getProximoEstado(matriz, estadoAtual) {
    const probabilidades = matriz[estadoAtual];
    const sorteio = Math.random();
    let acumulada = 0;
    for (const estado in probabilidades) {
        acumulada += probabilidades[estado];
        if (sorteio <= acumulada) return estado;
    }
}

// Função para sortear estado inicial com base nas probabilidades do usuário
function sortearEstadoInicial() {
    const pFina = parseInt(document.getElementById('probFina').value) || 0;
    const pMedia = parseInt(document.getElementById('probMedia').value) || 0;
    const pGrossa = parseInt(document.getElementById('probGrossa').value) || 0;
    const total = pFina + pMedia + pGrossa;

    if (total !== 100) {
        document.getElementById('avisoProb').textContent = "⚠️ A soma deve ser 100%";
        return null;
    } else {
        document.getElementById('avisoProb').textContent = "";
    }

    const r = Math.random() * 100;
    if (r < pFina) return "Fina";
    else if (r < pFina + pMedia) return "Média";
    else return "Grossa";
}

// Função principal de execução da simulação
function executarSimulacao() {
    const numDias = parseInt(document.getElementById('numDias').value);
    let estadoMoagem = sortearEstadoInicial();
    if (!estadoMoagem) return;

    let estadoFlotacao = 'Alta Recuperação';
    const historico = [];

    for (let dia = 1; dia <= numDias; dia++) {
        estadoMoagem = getProximoEstado(P_moagem, estadoMoagem);
        estadoFlotacao = getProximoEstado(P_flotacao[estadoMoagem], estadoFlotacao);
        historico.push({ dia, moagem: estadoMoagem, flotacao: estadoFlotacao });
    }

    exibirResultados(numDias, historico);
}

function Simular() {
    // Esconde o card de resultados e mostra o de controle
    document.getElementById('resultadosBox').style.display = 'none';
	document.getElementById('controleBox').style.display = 'block';}

// Função para exibir os resultados na UI
function exibirResultados(numDias, historico) {
    // Esconde o card de controle e mostra o de resultados
    document.getElementById('controleBox').style.display = 'none';
    document.getElementById('resultadosBox').style.display = 'block';

    // Calcula as métricas de Moagem e Flotação
    const totalMoagem = historico.length;
    const contagemMoagem = { Fina: 0, Média: 0, Grossa: 0 };
    historico.forEach(h => contagemMoagem[h.moagem]++);


    // Atualiza os dados do gráfico de linha
    const dias = historico.map(h => h.dia);
    const serieMoagem = historico.map(h => mapaMoagem[h.moagem]);
    const serieFlotacao = historico.map(h => mapaFlotacao[h.flotacao]);

    atualizarGraficoLinha(dias, serieMoagem, serieFlotacao);

    // Preenche a tabela
	        document.getElementById('diasSimulados').textContent = historico.length;
    const tabelaHistorico = document.getElementById('historicoTabela');
    tabelaHistorico.innerHTML = '';
    historico.forEach(linha => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${linha.dia}</td><td>${linha.moagem}</td><td>${linha.flotacao}</td>`;
        tabelaHistorico.appendChild(tr);
    });

}

// Função para criar/atualizar o gráfico de linha
function atualizarGraficoLinha(dias, serieMoagem, serieFlotacao) {
    const ctx = document.getElementById('chartEvolucao').getContext('2d');
    if (chartEvolucao) chartEvolucao.destroy();

    chartEvolucao = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dias,
            datasets: [
                {
                    label: 'Moagem (1=Fina, 2=Média, 3=Grossa)',
                    data: serieMoagem,
                    borderColor: '#2196f3',
                    backgroundColor: 'rgba(33,150,243,0.2)',
                    tension: 0.2,
                    fill: true
                },
                {
                    label: 'Flotação (1=Baixa, 2=Média, 3=Alta)',
                    data: serieFlotacao,
                    borderColor: '#4caf50',
                    backgroundColor: 'rgba(76,175,80,0.2)',
                    tension: 0.2,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'bottom' }
            },
            scales: {
                y: {
                    min: 1,
                    max: 3,
                    ticks: {
                        stepSize: 1,
                        callback: function(value) {
                            if (value === 1) return "Fina / Baixa";
                            if (value === 2) return "Média";
                            if (value === 3) return "Grossa / Alta";
                        }
                    }
                }
            }
        }
    });
}