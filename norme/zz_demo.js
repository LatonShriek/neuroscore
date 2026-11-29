// GENERATO da fogli/zz_demo/ con tools/converti.js: non modificare a mano.
(function (NS) {
const scheda = {
 "id": "demo",
 "nome": "TEST FITTIZIO (solo prova)",
 "autori": "Nessun autore",
 "dominio": "Dimostrazione",
 "fonte": "Numeri inventati per provare la struttura. Nessun valore clinico.",
 "stato": "fittizio",
 "misure": [
  {
   "id": "a",
   "nome": "Misura A (correzione)",
   "trasformazione": "additiva",
   "decimali": 1,
   "min": 0,
   "max": 30,
   "richiede": [
    "eta",
    "scol"
   ],
   "correzioni": [
    {
     "sesso": "*",
     "eta_min": 20,
     "eta_max": 59,
     "scol_min": 0,
     "scol_max": 8,
     "correzione": 1.5
    },
    {
     "sesso": "*",
     "eta_min": 20,
     "eta_max": 59,
     "scol_min": 9,
     "scol_max": 25,
     "correzione": -0.5
    },
    {
     "sesso": "*",
     "eta_min": 60,
     "eta_max": 89,
     "scol_min": 0,
     "scol_max": 8,
     "correzione": 2.5
    },
    {
     "sesso": "*",
     "eta_min": 60,
     "eta_max": 89,
     "scol_min": 9,
     "scol_max": 25,
     "correzione": null
    }
   ],
   "conversioni": [
    {
     "tipo": "Esempio ES",
     "sesso": "*",
     "eta_min": "*",
     "eta_max": "*",
     "scol_min": "*",
     "scol_max": "*",
     "op1": "<",
     "val1": 10,
     "op2": "",
     "val2": null,
     "risultato": "0",
     "interpretazione": "Fascia fittizia bassa",
     "livello": "alterato"
    },
    {
     "tipo": "Esempio ES",
     "sesso": "*",
     "eta_min": "*",
     "eta_max": "*",
     "scol_min": "*",
     "scol_max": "*",
     "op1": ">=",
     "val1": 10,
     "op2": "<",
     "val2": 15,
     "risultato": "1",
     "interpretazione": "Fascia fittizia limite",
     "livello": "limite"
    },
    {
     "tipo": "Esempio ES",
     "sesso": "*",
     "eta_min": "*",
     "eta_max": "*",
     "scol_min": "*",
     "scol_max": "*",
     "op1": ">=",
     "val1": 15,
     "op2": "",
     "val2": null,
     "risultato": "4",
     "interpretazione": "Fascia fittizia alta",
     "livello": "norma"
    }
   ]
  },
  {
   "id": "b",
   "nome": "Misura B (punto z)",
   "trasformazione": "z",
   "decimali": 2,
   "min": 0,
   "max": 100,
   "verso": 1,
   "richiede": [
    "eta"
   ],
   "statistiche": [
    {
     "sesso": "*",
     "eta_min": 20,
     "eta_max": 59,
     "scol_min": "*",
     "scol_max": "*",
     "media": 50,
     "ds": 10
    },
    {
     "sesso": "*",
     "eta_min": 60,
     "eta_max": 89,
     "scol_min": "*",
     "scol_max": "*",
     "media": 45,
     "ds": 10
    }
   ],
   "conversioni": [
    {
     "tipo": "Esempio fascia z",
     "sesso": "*",
     "eta_min": "*",
     "eta_max": "*",
     "scol_min": "*",
     "scol_max": "*",
     "op1": "<",
     "val1": -1,
     "op2": "",
     "val2": null,
     "risultato": "bassa",
     "interpretazione": "Fascia fittizia bassa",
     "livello": "alterato"
    },
    {
     "tipo": "Esempio fascia z",
     "sesso": "*",
     "eta_min": "*",
     "eta_max": "*",
     "scol_min": "*",
     "scol_max": "*",
     "op1": ">=",
     "val1": -1,
     "op2": "",
     "val2": null,
     "risultato": "alta",
     "interpretazione": "Fascia fittizia alta",
     "livello": "norma"
    }
   ]
  },
  {
   "id": "diff",
   "nome": "Differenza A - B (derivata)",
   "trasformazione": "nessuna",
   "decimali": 0,
   "conversioni": []
  },
  {
   "id": "p",
   "nome": "Misura C (prove con pulsanti)",
   "trasformazione": "nessuna",
   "decimali": 1,
   "min": 0,
   "max": 5,
   "prove": {
    "elementi": [
     {
      "id": "1",
      "nome": "1",
      "opzioni": [
       {
        "testo": "0",
        "valore": 0
       },
       {
        "testo": "1",
        "valore": 1
       },
       {
        "testo": "2",
        "valore": 2
       }
      ]
     },
     {
      "id": "2",
      "nome": "2",
      "opzioni": [
       {
        "testo": "errato",
        "valore": 0
       },
       {
        "testo": "corretto",
        "valore": 1
       }
      ]
     },
     {
      "id": "3",
      "nome": "3",
      "opzioni": [
       {
        "testo": "0",
        "valore": 0
       },
       {
        "testo": "0,5",
        "valore": 0.5
       },
       {
        "testo": "1",
        "valore": 1
       },
       {
        "testo": "1,5",
        "valore": 1.5
       },
       {
        "testo": "2",
        "valore": 2
       }
      ]
     }
    ]
   },
   "conversioni": []
  },
  {
   "id": "m",
   "nome": "Misura D (menu)",
   "trasformazione": "nessuna",
   "decimali": 0,
   "opzioni": [
    {
     "testo": "basso",
     "valore": 0
    },
    {
     "testo": "medio",
     "valore": 1
    },
    {
     "testo": "alto",
     "valore": 2
    }
   ],
   "conversioni": []
  }
 ]
};
// Facoltativo: formule e misure derivate. 'scheda' è il test in costruzione.
scheda.misure.find((m) => m.id === 'diff').derivata = { da: ['a', 'b'], calcola: (a, b) => a - b };
NS.core.registro.registra(scheda);
})(globalThis.NS);
