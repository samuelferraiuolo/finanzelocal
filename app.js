// 1. INIZIALIZZAZIONE 
let datiFinanze = JSON.parse(localStorage.getItem('datiFinanze')) || {
    budgetRimanente: 0,
    speseMese: 0,
    salvadanaioTotale: 0,
    storicoSpese: [] 
};

// 2. AGGIORNAMENTO UI PRINCIPALE
function aggiornaUI() {
    document.getElementById('ui-budget').innerText = `€ ${datiFinanze.budgetRimanente.toFixed(2)}`;
    document.getElementById('ui-spese').innerText = `€ ${datiFinanze.speseMese.toFixed(2)}`;
    document.getElementById('ui-salvadanaio').innerText = `€ ${datiFinanze.salvadanaioTotale.toFixed(2)}`;
    
    renderListaSpese();
}

// 3. GENERAZIONE DELLA LISTA SPESE IN HTML (Ora con bottone Elimina)
function renderListaSpese() {
    const lista = document.getElementById('lista-spese');
    lista.innerHTML = ''; 

    if (datiFinanze.storicoSpese.length === 0) {
        lista.innerHTML = '<li class="py-4 text-center text-slate-400 italic">Nessuna spesa registrata per questo mese.</li>';
        return;
    }

    [...datiFinanze.storicoSpese].reverse().forEach(spesa => {
        const li = document.createElement('li');
        li.className = 'py-3 flex justify-between items-center border-b border-slate-50 last:border-0';
        
        const icona = spesa.tipo === 'fissa' ? '🗓️' : '🛒';
        const badgeCategoria = spesa.tipo === 'giornaliera' ? `<span class="bg-slate-100 text-slate-500 text-[10px] px-2 py-1 rounded-full ml-2 uppercase font-medium tracking-wide">${spesa.categoria}</span>` : '';

        li.innerHTML = `
            <div class="flex items-center">
                <div class="text-xl mr-3">${icona}</div>
                <div>
                    <p class="font-semibold text-slate-700">${spesa.descrizione} ${badgeCategoria}</p>
                    <p class="text-xs text-slate-400">${spesa.data}</p>
                </div>
            </div>
            <div class="flex items-center space-x-3">
                <div class="font-bold text-red-500">
                    - € ${spesa.importo.toFixed(2)}
                </div>
                <button onclick="eliminaSpesa(${spesa.id})" class="text-slate-300 hover:text-red-500 transition cursor-pointer text-lg" title="Elimina Spesa">
                    🗑️
                </button>
            </div>
        `;
        lista.appendChild(li);
    });
}

// 4. FUNZIONE PER ELIMINARE UNA SPESA E RICALCOLARE I FONDI
function eliminaSpesa(idSpesa) {
    // Chiede conferma per evitare click accidentali
    if(confirm("Vuoi annullare questa spesa e ripristinare il budget?")) {
        // Trova l'indice della spesa nell'array
        const index = datiFinanze.storicoSpese.findIndex(spesa => spesa.id === idSpesa);
        
        if (index !== -1) {
            const spesaDaEliminare = datiFinanze.storicoSpese[index];
            
            // Ripristina i soldi nel budget e li toglie dalle spese mensili
            datiFinanze.budgetRimanente += spesaDaEliminare.importo;
            datiFinanze.speseMese -= spesaDaEliminare.importo;
            
            // Rimuove la spesa dallo storico
            datiFinanze.storicoSpese.splice(index, 1);
            
            salvaDati(); // Salva e aggiorna lo schermo
        }
    }
}

// 5. FUNZIONE GLOBALE DI SALVATAGGIO
function salvaDati() {
    localStorage.setItem('datiFinanze', JSON.stringify(datiFinanze));
    aggiornaUI();
}

// 6. MOTORE UNIVERSALE PER AGGIUNGERE QUALSIASI SPESA
function registraSpesa(importo, descrizione, tipo, categoria, data) {
    if (isNaN(importo) || importo <= 0) {
        alert("L'importo deve essere maggiore di zero.");
        return false;
    }

    datiFinanze.budgetRimanente -= importo;
    datiFinanze.speseMese += importo;

    datiFinanze.storicoSpese.push({
        id: Date.now(),
        importo: importo,
        descrizione: descrizione,
        tipo: tipo,
        categoria: categoria,
        data: data
    });

    salvaDati();
    return true;
}

// --- EVENT LISTENERS DEI BOTTONI ---

// STIPENDIO E RESET MENSILE
document.getElementById('btn-stipendio').addEventListener('click', () => {
    const inputStipendio = document.getElementById('input-stipendio');
    const stipendio = parseFloat(inputStipendio.value);

    if (isNaN(stipendio) || stipendio <= 100) {
        alert("Inserisci un importo valido e superiore a 100€.");
        return;
    }

    datiFinanze.salvadanaioTotale += 100;
    datiFinanze.budgetRimanente = stipendio - 100;
    datiFinanze.speseMese = 0;
    datiFinanze.storicoSpese = [];

    salvaDati();
    inputStipendio.value = '';
});

// SPESA GIORNALIERA
document.getElementById('btn-giornaliera').addEventListener('click', () => {
    const importo = parseFloat(document.getElementById('giornaliera-importo').value);
    const selectCategoria = document.getElementById('giornaliera-categoria');
    const categoria = selectCategoria.value; 
    const nomeCategoria = selectCategoria.options[selectCategoria.selectedIndex].text; 
    
    let dataInput = document.getElementById('giornaliera-data').value;
    let dataFormattata = '';

    if(!dataInput) {
        dataFormattata = new Date().toLocaleDateString('it-IT');
    } else {
        const d = new Date(dataInput);
        dataFormattata = d.toLocaleDateString('it-IT');
    }

    if(registraSpesa(importo, nomeCategoria, 'giornaliera', categoria, dataFormattata)) {
        document.getElementById('giornaliera-importo').value = '';
        document.getElementById('giornaliera-data').value = '';
    }
});

// SPESA FISSA
document.getElementById('btn-fissa').addEventListener('click', () => {
    const importo = parseFloat(document.getElementById('fissa-importo').value);
    const descrizione = document.getElementById('fissa-descrizione').value.trim();
    const dataOdierna = new Date().toLocaleDateString('it-IT');

    if (!descrizione) {
        alert("Inserisci un nome o modello per la spesa fissa (es. Assicurazione).");
        return;
    }

    if(registraSpesa(importo, descrizione, 'fissa', 'fissa', dataOdierna)) {
        document.getElementById('fissa-importo').value = '';
        document.getElementById('fissa-descrizione').value = '';
    }
});

// Avvio dell'app al caricamento
aggiornaUI();